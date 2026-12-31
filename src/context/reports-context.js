import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './auth-context';
import { formatDisplayDate, toIsoDate } from '../utils/item-helpers';
import {
  getSignedImageUrls,
  removeStorageImage,
  uploadImageToStorage,
} from '../utils/image-helpers';

const ReportsContext = createContext(null);

const REPORT_PUBLIC_COLUMNS =
  'id, user_id, owner_name, name, description, category, location, type, report_date, status, image_path, created_at';

const mapReportRow = (row, currentUserId, imageUrl = '') => ({
  id: row.id,
  userId: row.user_id,
  ownerName: row.owner_name || 'Student',
  name: row.name,
  category: row.category,
  location: row.location,
  date: formatDisplayDate(row.report_date || row.created_at),
  reportDate: row.report_date,
  type: row.type,
  description: row.description,
  status: row.status,
  imagePath: row.image_path || null,
  imageUrl: imageUrl || '',
  createdAt: row.created_at,
  isOwner: Boolean(currentUserId && row.user_id === currentUserId),
});

const formatReportsError = (error, fallbackMessage) => {
  const message = error?.message || fallbackMessage;
  const normalized = message.toLowerCase();

  if (
    error?.code === '42703' ||
    normalized.includes('image_path')
  ) {
    return 'Database migration required: please run supabase/migrations/001_images_and_contact_security.sql in your Supabase SQL Editor.';
  }

  if (
    error?.code === '42P01' ||
    normalized.includes('could not find the table') ||
    normalized.includes('schema cache')
  ) {
    return 'Database tables are not set up yet. Please run supabase/schema.sql in your Supabase SQL Editor.';
  }

  if (normalized.includes('network') || normalized.includes('fetch')) {
    return 'Could not load reports. Check your internet connection.';
  }

  return message;
};

export function ReportsProvider({ children }) {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchReports = useCallback(async () => {
    if (!supabase || !user?.id) {
      setReports([]);
      setError('');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const { data, error: queryError } = await supabase
        .from('reports')
        .select(REPORT_PUBLIC_COLUMNS)
        .order('created_at', { ascending: false });

      if (queryError) {
        setError(
          formatReportsError(
            queryError,
            'Could not load reports. Check your internet connection.'
          )
        );
        return;
      }

      const rows = data || [];
      const imagePaths = rows.map((row) => row.image_path).filter(Boolean);
      const signedUrls = await getSignedImageUrls(imagePaths);

      setReports(
        rows.map((row) =>
          mapReportRow(row, user.id, row.image_path ? signedUrls[row.image_path] : '')
        )
      );
    } catch (err) {
      setError(
        formatReportsError(
          err,
          'Could not load reports. Check your internet connection.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const addReport = async ({
    type,
    name,
    description,
    category,
    location,
    date,
    image,
  }) => {
    if (!supabase) {
      return { error: 'Supabase is not configured. Check your .env file.' };
    }

    if (!user?.id) {
      return { error: 'Please log in before submitting a report.' };
    }

    const isoDate = toIsoDate(date);
    if (!isoDate) {
      return { error: 'Please enter a valid report date.' };
    }

    let uploadedImagePath = null;

    if (image) {
      const uploadResult = await uploadImageToStorage({
        folder: 'reports',
        userId: user.id,
        image,
      });

      if (uploadResult.error) {
        return { error: uploadResult.error };
      }

      uploadedImagePath = uploadResult.path;
    }

    try {
      const { data, error: insertError } = await supabase
        .from('reports')
        .insert({
          user_id: user.id,
          owner_name: user.fullName,
          owner_email: user.email,
          type,
          name: String(name).trim(),
          description: String(description).trim(),
          category,
          location,
          report_date: isoDate,
          status: 'Open',
          image_path: uploadedImagePath,
        })
        .select(REPORT_PUBLIC_COLUMNS)
        .single();

      if (insertError) {
        if (uploadedImagePath) {
          await removeStorageImage(uploadedImagePath);
        }
        return {
          error: formatReportsError(
            insertError,
            'Could not submit report. Please try again.'
          ),
        };
      }

      let signedUrl = '';
      if (data.image_path) {
        const urls = await getSignedImageUrls([data.image_path]);
        signedUrl = urls[data.image_path] || '';
      }

      const mapped = mapReportRow(data, user.id, signedUrl);
      setReports((current) => [mapped, ...current]);
      return { report: mapped, error: null };
    } catch (err) {
      if (uploadedImagePath) {
        await removeStorageImage(uploadedImagePath);
      }
      return {
        error: formatReportsError(
          err,
          'Could not submit report. Check your internet connection.'
        ),
      };
    }
  };

  const markReturned = async (id) => {
    if (!supabase || !user?.id) {
      return { error: 'Please log in to update this report.' };
    }

    try {
      const { data, error: updateError } = await supabase
        .from('reports')
        .update({ status: 'Returned' })
        .eq('id', id)
        .eq('user_id', user.id)
        .select(REPORT_PUBLIC_COLUMNS)
        .single();

      if (updateError) {
        return {
          error: formatReportsError(
            updateError,
            'Could not update report status. Please try again.'
          ),
        };
      }

      const existing = reports.find((item) => item.id === id);
      let signedUrl = existing?.imageUrl || '';
      if (data.image_path && !signedUrl) {
        const urls = await getSignedImageUrls([data.image_path]);
        signedUrl = urls[data.image_path] || '';
      }

      const mapped = mapReportRow(data, user.id, signedUrl);
      setReports((currentReports) =>
        currentReports.map((report) =>
          report.id === id ? mapped : report
        )
      );
      return { report: mapped, error: null };
    } catch (err) {
      return {
        error: formatReportsError(
          err,
          'Could not update report status. Check your internet connection.'
        ),
      };
    }
  };

  const deleteReport = async (id) => {
    if (!supabase || !user?.id) {
      return { error: 'Please log in to delete this report.' };
    }

    const targetReport = reports.find((report) => report.id === id);

    try {
      const { error: deleteError } = await supabase
        .from('reports')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (deleteError) {
        return {
          error: formatReportsError(
            deleteError,
            'Could not delete report. Please try again.'
          ),
        };
      }

      if (targetReport?.imagePath) {
        await removeStorageImage(targetReport.imagePath);
      }

      setReports((currentReports) =>
        currentReports.filter((report) => report.id !== id)
      );
      return { error: null };
    } catch (err) {
      return {
        error: formatReportsError(
          err,
          'Could not delete report. Check your internet connection.'
        ),
      };
    }
  };

  return (
    <ReportsContext.Provider
      value={{
        reports,
        isLoading,
        error,
        refreshReports: fetchReports,
        addReport,
        markReturned,
        deleteReport,
      }}
    >
      {children}
    </ReportsContext.Provider>
  );
}

export function useReports() {
  const context = useContext(ReportsContext);

  if (!context) {
    throw new Error('useReports must be used inside ReportsProvider');
  }

  return context;
}
