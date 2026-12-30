import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Globe,
  KeyRound,
  Loader2,
  LogOut,
  Monitor,
  Moon,
  Palette,
  Sun,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { getCommonTimezones } from '@/lib/constants';
import { validatePassword } from '@/lib/validation';
import type { ThemePreference } from '@/types/database';

export function SettingsPage() {
  const { user, profile, timezone, updateProfile, sendPasswordReset, updatePassword, signOut } =
    useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const timezones = useMemo(() => getCommonTimezones(), []);

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [selectedTimezone, setSelectedTimezone] = useState(timezone);
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name ?? (user?.user_metadata?.full_name as string | undefined) ?? '');
    setSelectedTimezone(timezone);
  }, [profile, user, timezone]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    const { error } = await updateProfile({
      full_name: fullName.trim(),
      timezone: selectedTimezone,
      theme_preference: theme,
    });
    setSavingProfile(false);

    if (error) {
      showToast({
        title: 'Could not save profile',
        description: error,
        variant: 'error',
      });
      return;
    }

    showToast({
      title: 'Settings saved',
      description: 'Your profile and time zone have been updated.',
      variant: 'success',
    });
  };

  const handleThemeSelect = async (next: ThemePreference) => {
    setTheme(next);
    const { error } = await updateProfile({ theme_preference: next });
    if (error) {
      showToast({
        title: 'Theme updated locally',
        description: 'Could not sync theme preference to your profile yet.',
        variant: 'info',
      });
    } else {
      showToast({
        title: `Theme set to ${next}`,
        variant: 'success',
      });
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validatePassword(newPassword);
    if (err) {
      setPasswordError(err);
      return;
    }

    setSavingPassword(true);
    setPasswordError(null);
    const { error } = await updatePassword(newPassword);
    setSavingPassword(false);

    if (error) {
      setPasswordError(error);
      return;
    }

    setNewPassword('');
    showToast({
      title: 'Password updated',
      description: 'Your password has been changed successfully.',
      variant: 'success',
    });
  };

  const handleSendResetLink = async () => {
    if (!user?.email) return;
    setSendingReset(true);
    const { error } = await sendPasswordReset(user.email);
    setSendingReset(false);

    if (error) {
      showToast({
        title: 'Could not send reset email',
        description: error,
        variant: 'error',
      });
      return;
    }

    showToast({
      title: 'Reset email sent',
      description: `Check ${user.email} for the password reset link.`,
      variant: 'success',
    });
  };

  const handleLogout = async () => {
    setSigningOut(true);
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="animate-fade-in max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your profile, appearance, time zone, and account security.
        </p>
      </div>

      {/* Profile & Time Zone */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <User className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Profile &amp; Time Zone
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Streaks and daily resets follow your configured time zone.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label
              htmlFor="settings-email"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Email address
            </label>
            <input
              id="settings-email"
              type="email"
              disabled
              value={user?.email ?? ''}
              className="block min-h-[44px] w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400"
            />
          </div>

          <div>
            <label
              htmlFor="settings-name"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Full name
            </label>
            <input
              id="settings-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
              className="block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="settings-timezone"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              <Globe className="h-4 w-4 text-slate-400" aria-hidden="true" />
              Time zone
            </label>
            <select
              id="settings-timezone"
              value={selectedTimezone}
              onChange={(e) => setSelectedTimezone(e.target.value)}
              className="block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
            >
              {timezones.map((tz) => (
                <option key={tz} value={tz}>
                  {tz.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              {savingProfile && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {savingProfile ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </form>
      </section>

      {/* Theme Preference */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
            <Palette className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Appearance
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose your preferred color theme.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {(
            [
              { value: 'light', label: 'Light', icon: Sun },
              { value: 'dark', label: 'Dark', icon: Moon },
              { value: 'system', label: 'System', icon: Monitor },
            ] as const
          ).map(({ value, label, icon: Icon }) => {
            const active = theme === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => void handleThemeSelect(value)}
                aria-pressed={active}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-xl border text-sm font-semibold transition-all ${
                  active
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-500 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Password Reset */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Password &amp; Security
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Update your password directly or request a reset link by email.
            </p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="settings-new-password"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              New password
            </label>
            <input
              id="settings-new-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (passwordError) setPasswordError(null);
              }}
              placeholder="At least 8 characters"
              className="block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
            />
            {passwordError && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {passwordError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => void handleSendResetLink()}
              disabled={sendingReset}
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700 disabled:opacity-60 dark:text-indigo-400"
            >
              {sendingReset ? 'Sending email...' : 'Send password reset email instead'}
            </button>
            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-indigo-600 dark:hover:bg-indigo-700"
            >
              {savingPassword && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Update password
            </button>
          </div>
        </form>
      </section>

      {/* Sign out */}
      <section className="flex flex-col gap-4 rounded-2xl border border-rose-200/80 bg-rose-50/40 p-6 sm:flex-row sm:items-center sm:justify-between dark:border-rose-900/50 dark:bg-rose-950/20">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Sign out
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            End your current session on this device.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={signingOut}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {signingOut ? 'Signing out...' : 'Log out'}
        </button>
      </section>
    </div>
  );
}
