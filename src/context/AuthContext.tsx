import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getBrowserTimezone } from '@/lib/constants';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Profile, ThemePreference } from '@/types/database';
import { useTheme } from './ThemeContext';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  timezone: string;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  updateProfile: (updates: {
    full_name?: string;
    timezone?: string;
    theme_preference?: ThemePreference;
  }) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setTheme } = useTheme();
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const loadProfile = useCallback(
    async (authUser: User) => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .maybeSingle();

        if (error) {
          console.error('Failed to load profile:', error.message);
          return;
        }

        if (data) {
          setProfile(data);
          setTheme(data.theme_preference);
          return;
        }

        // Create profile if trigger did not run (e.g., existing user)
        const fallbackTimezone =
          (authUser.user_metadata?.timezone as string | undefined) ||
          getBrowserTimezone();
        const fallbackName =
          (authUser.user_metadata?.full_name as string | undefined) || '';

        const { data: inserted, error: insertError } = await supabase
          .from('profiles')
          .upsert({
            id: authUser.id,
            full_name: fallbackName,
            timezone: fallbackTimezone,
            theme_preference: 'system',
          })
          .select()
          .single();

        if (!insertError && inserted) {
          setProfile(inserted);
        }
      } catch (err) {
        console.error('Unexpected profile load error:', err);
      }
    },
    [setTheme]
  );

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      if (!mounted) return;
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      if (currentSession?.user) {
        loadProfile(currentSession.user).finally(() => {
          if (mounted) setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        void loadProfile(nextSession.user);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      return {
        error:
          'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your .env file.',
      };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    return { error: error ? error.message : null };
  }, []);

  const signUp = useCallback(
    async (fullName: string, email: string, password: string) => {
      if (!isSupabaseConfigured) {
        return {
          error:
            'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your .env file.',
          needsConfirmation: false,
        };
      }
      const timezone = getBrowserTimezone();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: {
            full_name: fullName.trim(),
            timezone,
          },
        },
      });
      if (error) {
        return { error: error.message, needsConfirmation: false };
      }
      const needsConfirmation = Boolean(data.user && !data.session);
      return { error: null, needsConfirmation };
    },
    []
  );

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setProfile(null);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!isSupabaseConfigured) {
      return {
        error: 'Supabase is not configured.',
      };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error: error ? error.message : null };
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase is not configured.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    return { error: error ? error.message : null };
  }, []);

  const updateProfile = useCallback(
    async (updates: {
      full_name?: string;
      timezone?: string;
      theme_preference?: ThemePreference;
    }) => {
      if (!user) return { error: 'Not authenticated.' };

      const payload = {
        id: user.id,
        full_name: updates.full_name ?? profile?.full_name ?? '',
        timezone: updates.timezone ?? profile?.timezone ?? getBrowserTimezone(),
        theme_preference:
          updates.theme_preference ?? profile?.theme_preference ?? 'system',
      };

      const { data, error } = await supabase
        .from('profiles')
        .upsert(payload)
        .select()
        .single();

      if (error) {
        return { error: error.message };
      }

      setProfile(data);
      if (updates.theme_preference) {
        setTheme(updates.theme_preference);
      }
      return { error: null };
    },
    [user, profile, setTheme]
  );

  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadProfile(user);
    }
  }, [user, loadProfile]);

  const timezone = profile?.timezone || getBrowserTimezone();

  const value = useMemo(
    () => ({
      session,
      user,
      profile,
      timezone,
      loading,
      isConfigured: isSupabaseConfigured,
      signIn,
      signUp,
      signOut,
      sendPasswordReset,
      updatePassword,
      updateProfile,
      refreshProfile,
    }),
    [
      session,
      user,
      profile,
      timezone,
      loading,
      signIn,
      signUp,
      signOut,
      sendPasswordReset,
      updatePassword,
      updateProfile,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
