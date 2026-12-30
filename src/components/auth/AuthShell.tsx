import React from 'react';
import { AlertTriangle, CheckCircle2, Flame, Moon, Sun, TrendingUp } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  const { isConfigured } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-dvh bg-slate-50 dark:bg-slate-950">
      {/* Left branding panel on large screens */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-12 text-white lg:flex">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
            <Flame className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
          <span className="text-xl font-bold tracking-tight">HabitFlow</span>
        </div>

        <div className="relative max-w-md space-y-6">
          <h2 className="text-4xl leading-tight font-bold tracking-tight">
            Small daily wins compound into lasting change.
          </h2>
          <p className="text-base leading-relaxed text-indigo-100">
            Track your routines with timezone-accurate streaks, monthly calendars,
            and clean productivity graphs backed securely by Supabase.
          </p>

          <ul className="space-y-3.5 pt-2 text-sm text-indigo-50">
            <li className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
              One-click daily tracking with instant undo
            </li>
            <li className="flex items-center gap-3">
              <Flame className="h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
              Schedule-aware streaks that respect rest days
            </li>
            <li className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 shrink-0 text-sky-300" aria-hidden="true" />
              Weekly bars, monthly trends, donut &amp; yearly heatmap
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-indigo-200/80">
          Private by design — protected with PostgreSQL Row Level Security.
        </p>
      </div>

      {/* Right form panel */}
      <div className="relative flex flex-1 flex-col items-center justify-center px-5 py-10 sm:px-8">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
          className="absolute top-5 right-5 rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              HabitFlow
            </span>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-8 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>

            {!isConfigured && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  Supabase keys are not configured yet. Copy{' '}
                  <code className="font-semibold">.env.example</code> to{' '}
                  <code className="font-semibold">.env</code> and add your{' '}
                  <code className="font-semibold">VITE_SUPABASE_URL</code> and{' '}
                  <code className="font-semibold">VITE_SUPABASE_PUBLISHABLE_KEY</code>.
                </p>
              </div>
            )}

            <div className="mt-6">{children}</div>
          </div>

          <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            {footer}
          </div>
        </div>
      </div>
    </div>
  );
}
