import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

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

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      return undefined;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (isMounted) {
          setSession(data?.session || null);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setSession(null);
          setIsLoading(false);
        }
      });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (isMounted) {
          setSession(nextSession || null);
        }
      }
    );

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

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
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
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
