import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import * as Linking from 'expo-linking';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  getAuthRedirectUrl,
  parseAuthCallbackUrl,
} from '../utils/auth-redirect';

const AuthContext = createContext(null);

const formatAuthError = (error) => {
  const message = error?.message || 'Authentication failed. Please try again.';
  const normalized = message.toLowerCase();

  if (normalized.includes('invalid login credentials')) {
    return 'Invalid email or password. Please check your credentials and try again.';
  }

  if (normalized.includes('email not confirmed')) {
    return 'Please confirm your @pucit.edu.pk email address using the link in your inbox before logging in.';
  }

  if (normalized.includes('user already registered')) {
    return 'An account with this email already exists. Please log in instead.';
  }

  if (normalized.includes('rate limit') || normalized.includes('too many requests')) {
    return 'Too many requests. Please wait a moment and try again.';
  }

  if (normalized.includes('network') || normalized.includes('fetch')) {
    return 'Could not connect to the server. Please check your internet connection.';
  }

  return message;
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [isHandlingAuthLink, setIsHandlingAuthLink] = useState(false);
  const [authCallbackError, setAuthCallbackError] = useState('');
  const [authCallbackMessage, setAuthCallbackMessage] = useState('');
  const handledAuthUrlsRef = useRef(new Set());

  const clearAuthCallbackNotice = useCallback(() => {
    setAuthCallbackError('');
    setAuthCallbackMessage('');
  }, []);

  const handleAuthRedirectUrl = useCallback(async (url) => {
    if (!supabase || !url) {
      return;
    }

    const parsed = parseAuthCallbackUrl(url);
    if (!parsed.isAuthCallback) {
      return;
    }

    if (handledAuthUrlsRef.current.has(url)) {
      return;
    }
    handledAuthUrlsRef.current.add(url);

    setIsHandlingAuthLink(true);
    setAuthCallbackError('');
    setAuthCallbackMessage('');

    try {
      if (parsed.error || parsed.errorCode) {
        if (parsed.errorCode === 'otp_expired') {
          setAuthCallbackError(
            'This confirmation link is invalid or has expired. If your email app scanned the link automatically, try logging in with your email and password first.'
          );
          return;
        }

        setAuthCallbackError(
          parsed.errorDescription ||
            'Email confirmation could not be completed. Please try again.'
        );
        return;
      }

      if (parsed.accessToken && parsed.refreshToken) {
        const { data, error } = await supabase.auth.setSession({
          access_token: parsed.accessToken,
          refresh_token: parsed.refreshToken,
        });

        if (error) {
          setAuthCallbackError(formatAuthError(error));
          return;
        }

        if (data?.session) {
          setSession(data.session);
          return;
        }

        setAuthCallbackMessage(
          'Your email has been confirmed. Please log in with your email and password.'
        );
        return;
      }

      if (parsed.code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(
          parsed.code
        );

        if (error) {
          setAuthCallbackError(formatAuthError(error));
          return;
        }

        if (data?.session) {
          setSession(data.session);
          return;
        }

        setAuthCallbackMessage(
          'Your email has been confirmed. Please log in with your email and password.'
        );
      }
    } catch (err) {
      setAuthCallbackError(formatAuthError(err));
    } finally {
      setIsHandlingAuthLink(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      return undefined;
    }

    let isMounted = true;

    const initializeAuth = async () => {
      try {
        const [{ data }, initialUrl] = await Promise.all([
          supabase.auth.getSession(),
          Linking.getInitialURL(),
        ]);

        if (isMounted) {
          setSession(data?.session || null);
        }

        if (initialUrl && isMounted) {
          await handleAuthRedirectUrl(initialUrl);
        }
      } catch {
        if (isMounted) {
          setSession(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (isMounted) {
          setSession(nextSession || null);
        }
      }
    );

    const linkingSubscription = Linking.addEventListener('url', ({ url }) => {
      if (isMounted && url) {
        handleAuthRedirectUrl(url);
      }
    });

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
      linkingSubscription?.remove();
    };
  }, [handleAuthRedirectUrl]);

  const signUp = async ({ fullName, email, password }) => {
    if (!supabase) {
      return {
        error: 'Supabase is not configured. Check your .env file.',
      };
    }

    const normalizedEmail = String(email || '').trim().toLowerCase();
    const trimmedName = String(fullName || '').trim();

    if (!normalizedEmail.endsWith('@pucit.edu.pk')) {
      return {
        error: 'Only @pucit.edu.pk email addresses are allowed.',
      };
    }

    try {
      const emailRedirectTo = getAuthRedirectUrl();
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          emailRedirectTo,
          data: {
            full_name: trimmedName,
          },
        },
      });

      if (error) {
        return { error: formatAuthError(error) };
      }

      if (
        data?.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        return {
          error: 'An account with this email already exists. Please log in instead.',
        };
      }

      if (data?.user && !data?.session) {
        return {
          needsConfirmation: true,
          message:
            'Account created! Please confirm your email from your @pucit.edu.pk inbox before logging in.',
        };
      }

      if (data?.session) {
        setSession(data.session);
      }

      return {
        user: data?.user || null,
        session: data?.session || null,
      };
    } catch (err) {
      return { error: formatAuthError(err) };
    }
  };

  const signIn = async ({ email, password }) => {
    if (!supabase) {
      return {
        error: 'Supabase is not configured. Check your .env file.',
      };
    }

    const normalizedEmail = String(email || '').trim().toLowerCase();

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        return { error: formatAuthError(error) };
      }

      if (!data?.session) {
        return { error: 'Could not start a session. Please try again.' };
      }

      setSession(data.session);

      return {
        user: data.user,
        session: data.session,
      };
    } catch (err) {
      return { error: formatAuthError(err) };
    }
  };

  const signOut = async () => {
    if (!supabase) {
      setSession(null);
      return { error: null };
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        const message = String(error.message || '').toLowerCase();
        if (message.includes('session missing') || message.includes('jwt')) {
          await supabase.auth.signOut({ scope: 'local' });
          setSession(null);
          return { error: null };
        }
        return { error: formatAuthError(error) };
      }
      setSession(null);
      return { error: null };
    } catch (err) {
      return { error: formatAuthError(err) };
    }
  };

  const user = session?.user
    ? {
        id: session.user.id,
        email: session.user.email || '',
        fullName:
          session.user.user_metadata?.full_name ||
          (session.user.email ? session.user.email.split('@')[0] : 'Student'),
      }
    : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isHandlingAuthLink,
        authCallbackError,
        authCallbackMessage,
        clearAuthCallbackNotice,
        isConfigured: isSupabaseConfigured,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
