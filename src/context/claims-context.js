import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './auth-context';
import { useReports } from './reports-context';
import { formatDisplayDate } from '../utils/item-helpers';
import {
  getSignedImageUrls,
  removeStorageImage,
  uploadImageToStorage,
} from '../utils/image-helpers';

const ClaimsContext = createContext(null);

const CLAIM_SELECT_FIELDS =
  'id, report_id, report_owner_id, claimant_id, claimant_name, claimant_email, description, status, image_path, created_at, reports(id, name, category, location, report_date, type, status, image_path)';

const mapClaimRow = (row, currentUserId, signedUrls = {}) => ({
  id: row.id,
  reportId: row.report_id,
  reportOwnerId: row.report_owner_id,
  claimantId: row.claimant_id,
  claimantName: row.claimant_name || 'Student',
  claimantEmail: row.claimant_email || '',
  description: row.description,
  status: row.status,
  imagePath: row.image_path || null,
  imageUrl: row.image_path ? signedUrls[row.image_path] || '' : '',
  createdAt: row.created_at,
  date: formatDisplayDate(row.created_at),
  itemName: row.reports?.name || 'Found Item',
  itemCategory: row.reports?.category || 'Other',
  itemLocation: row.reports?.location || 'Campus',
  itemStatus: row.reports?.status || 'Open',
  itemImagePath: row.reports?.image_path || null,
  itemImageUrl: row.reports?.image_path
    ? signedUrls[row.reports.image_path] || ''
    : '',
  isIncoming: Boolean(currentUserId && row.report_owner_id === currentUserId),
  isMine: Boolean(currentUserId && row.claimant_id === currentUserId),
});

const formatClaimsError = (error, fallbackMessage) => {
  const message = error?.message || fallbackMessage;
  const normalized = message.toLowerCase();

  if (error?.code === '23505') {
    return 'You have already submitted a claim request for this item.';
  }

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
    return 'Could not load claim requests. Check your internet connection.';
  }

  return message;
};

export function ClaimsProvider({ children }) {
  const { user } = useAuth();
  const { markReturned } = useReports();
  const [claims, setClaims] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchClaims = useCallback(async () => {
    if (!supabase || !user?.id) {
      setClaims([]);
      setError('');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const { data, error: queryError } = await supabase
        .from('claims')
        .select(CLAIM_SELECT_FIELDS)
        .order('created_at', { ascending: false });

      if (queryError) {
        setError(
          formatClaimsError(
            queryError,
            'Could not load claim requests. Check your internet connection.'
          )
        );
        return;
      }

      const rows = data || [];
      const paths = [];
      rows.forEach((row) => {
        if (row.image_path) {
          paths.push(row.image_path);
        }
        if (row.reports?.image_path) {
          paths.push(row.reports.image_path);
        }
      });

      const signedUrls = await getSignedImageUrls(paths);

      setClaims(
        rows.map((row) => mapClaimRow(row, user.id, signedUrls))
      );
    } catch (err) {
      setError(
        formatClaimsError(
          err,
          'Could not load claim requests. Check your internet connection.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchClaims();
  }, [fetchClaims]);

  const submitClaim = async ({ report, description, image }) => {
    if (!supabase) {
      return { error: 'Supabase is not configured. Check your .env file.' };
    }

    if (!user?.id) {
      return { error: 'Please log in before submitting a claim request.' };
    }

    if (!report?.id || !report?.userId) {
      return { error: 'This report is not available for claims.' };
    }

    if (report.type !== 'Found' || report.status !== 'Open') {
      return { error: 'Claims can only be submitted for open Found reports.' };
    }

    if (report.userId === user.id) {
      return { error: 'You cannot submit a claim for your own report.' };
    }

    const alreadyClaimed = claims.some(
      (claim) => claim.reportId === report.id && claim.claimantId === user.id
    );

    if (alreadyClaimed) {
      return {
        error: 'You have already submitted a claim request for this item.',
      };
    }

    let uploadedImagePath = null;

    if (image) {
      const uploadResult = await uploadImageToStorage({
        folder: 'claims',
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
        .from('claims')
        .insert({
          report_id: report.id,
          report_owner_id: report.userId,
          claimant_id: user.id,
          claimant_name: user.fullName,
          claimant_email: user.email,
          description: String(description).trim(),
          status: 'Pending',
          image_path: uploadedImagePath,
        })
        .select(CLAIM_SELECT_FIELDS)
        .single();

      if (insertError) {
        if (uploadedImagePath) {
          await removeStorageImage(uploadedImagePath);
        }
        return {
          error: formatClaimsError(
            insertError,
            'Could not submit claim request. Please try again.'
          ),
        };
      }

      const pathsToSign = [
        data.image_path,
        data.reports?.image_path,
      ].filter(Boolean);
      const signedUrls = await getSignedImageUrls(pathsToSign);

      const mapped = mapClaimRow(data, user.id, signedUrls);
      setClaims((current) => [mapped, ...current]);
      return { claim: mapped, error: null };
    } catch (err) {
      if (uploadedImagePath) {
        await removeStorageImage(uploadedImagePath);
      }
      return {
        error: formatClaimsError(
          err,
          'Could not submit claim request. Check your internet connection.'
        ),
      };
    }
  };

  const fetchPosterContact = useCallback(
    async (reportId) => {
      if (!supabase || !user?.id || !reportId) {
        return { contact: null, error: '' };
      }

      try {
        const { data, error: rpcError } = await supabase.rpc(
          'get_report_owner_contact',
          { p_report_id: reportId }
        );

        if (rpcError) {
          const message = String(rpcError.message || '').toLowerCase();
          if (
            rpcError.code === '42883' ||
            message.includes('get_report_owner_contact') ||
            message.includes('schema cache')
          ) {
            return {
              contact: null,
              error:
                'Poster contact lookup requires running supabase/migrations/001_images_and_contact_security.sql in Supabase.',
            };
          }
          return {
            contact: null,
            error: 'Could not load poster contact details right now.',
          };
        }

        const row = Array.isArray(data) ? data[0] : data;
        if (!row?.owner_email) {
          return { contact: null, error: '' };
        }

        return {
          contact: {
            reportId: row.report_id,
            ownerName: row.owner_name || 'Item Finder',
            ownerEmail: row.owner_email,
          },
          error: '',
        };
      } catch {
        return {
          contact: null,
          error: 'Could not load poster contact details right now.',
        };
      }
    },
    [user?.id]
  );

  const decideClaim = async (claimId, decision) => {
    if (!supabase || !user?.id) {
      return { error: 'Please log in to review claim requests.' };
    }

    if (decision !== 'Approved' && decision !== 'Rejected') {
      return { error: 'Invalid claim decision.' };
    }

    const targetClaim = claims.find((claim) => claim.id === claimId);
    if (!targetClaim) {
      return { error: 'Claim request not found.' };
    }

    if (!targetClaim.isIncoming) {
      return { error: 'Only the report owner can review this claim.' };
    }

    if (targetClaim.status !== 'Pending') {
      return { error: 'This claim request has already been reviewed.' };
    }

    try {
      const { data, error: updateError } = await supabase
        .from('claims')
        .update({ status: decision })
        .eq('id', claimId)
        .eq('report_owner_id', user.id)
        .eq('status', 'Pending')
        .select(CLAIM_SELECT_FIELDS)
        .single();

      if (updateError) {
        return {
          error: formatClaimsError(
            updateError,
            'Could not update claim request. Please try again.'
          ),
        };
      }

      const signedUrls = {};
      if (targetClaim.imagePath && targetClaim.imageUrl) {
        signedUrls[targetClaim.imagePath] = targetClaim.imageUrl;
      }
      if (targetClaim.itemImagePath && targetClaim.itemImageUrl) {
        signedUrls[targetClaim.itemImagePath] = targetClaim.itemImageUrl;
      }

      const mapped = mapClaimRow(data, user.id, signedUrls);

      if (decision === 'Approved') {
        const warnings = [];

        const { error: rejectOthersError } = await supabase
          .from('claims')
          .update({ status: 'Rejected' })
          .eq('report_id', targetClaim.reportId)
          .eq('report_owner_id', user.id)
          .eq('status', 'Pending')
          .neq('id', claimId);

        if (rejectOthersError) {
          warnings.push(
            'Other pending claims for this item could not be updated automatically.'
          );
        }

        const reportResult = await markReturned(targetClaim.reportId);
        const reportMarkedReturned = !reportResult?.error;
        if (!reportMarkedReturned) {
          warnings.push(
            'The report could not be marked as Returned automatically.'
          );
        }

        setClaims((current) =>
          current.map((claim) => {
            if (claim.id === claimId) {
              return {
                ...mapped,
                itemStatus: reportMarkedReturned ? 'Returned' : claim.itemStatus,
              };
            }
            if (
              !rejectOthersError &&
              claim.reportId === targetClaim.reportId &&
              claim.status === 'Pending'
            ) {
              return {
                ...claim,
                status: 'Rejected',
                itemStatus: reportMarkedReturned ? 'Returned' : claim.itemStatus,
              };
            }
            if (claim.reportId === targetClaim.reportId && reportMarkedReturned) {
              return { ...claim, itemStatus: 'Returned' };
            }
            return claim;
          })
        );

        return {
          claim: mapped,
          error: null,
          warning: warnings.length > 0 ? warnings.join(' ') : '',
        };
      }

      setClaims((current) =>
        current.map((claim) => (claim.id === claimId ? mapped : claim))
      );
      return { claim: mapped, error: null, warning: '' };
    } catch (err) {
      return {
        error: formatClaimsError(
          err,
          'Could not update claim request. Check your internet connection.'
        ),
      };
    }
  };

  return (
    <ClaimsContext.Provider
      value={{
        claims,
        isLoading,
        error,
        refreshClaims: fetchClaims,
        submitClaim,
        fetchPosterContact,
        decideClaim,
      }}
    >
      {children}
    </ClaimsContext.Provider>
  );
}

export function useClaims() {
  const context = useContext(ClaimsContext);

  if (!context) {
    throw new Error('useClaims must be used inside ClaimsProvider');
  }

  return context;
}
