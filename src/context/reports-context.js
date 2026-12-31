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

const ReportsContext = createContext(null);

const mapReportRow = (row, currentUserId) => ({
  id: row.id,
  userId: row.user_id,
  ownerName: row.owner_name || 'Student',
  ownerEmail: row.owner_email || '',
  name: row.name,
  category: row.category,
  location: row.location,
  date: formatDisplayDate(row.report_date || row.created_at),
  reportDate: row.report_date,
  type: row.type,
  description: row.description,
  status: row.status,
  createdAt: row.created_at,
  isOwner: Boolean(currentUserId && row.user_id === currentUserId),
});

const formatReportsError = (error, fallbackMessage) => {
  const message = error?.message || fallbackMessage;
  const normalized = message.toLowerCase();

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
        .select('*')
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

      setReports((data || []).map((row) => mapReportRow(row, user.id)));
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
        })
        .select('*')
        .single();

      if (insertError) {
        return {
          error: formatReportsError(
            insertError,
            'Could not submit report. Please try again.'
          ),
        };
      }

      const mapped = mapReportRow(data, user.id);
      setReports((current) => [mapped, ...current]);
      return { report: mapped, error: null };
    } catch (err) {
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
        .select('*')
        .single();

      if (updateError) {
        return {
          error: formatReportsError(
            updateError,
            'Could not update report status. Please try again.'
          ),
        };
      }

      const mapped = mapReportRow(data, user.id);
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
