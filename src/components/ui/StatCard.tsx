import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  accentClass?: string;
  iconBgClass?: string;
  footer?: React.ReactNode;
}

export function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  accentClass = 'text-indigo-600 dark:text-indigo-400',
  iconBgClass = 'bg-indigo-50 dark:bg-indigo-500/15',
  footer,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl dark:text-white">
            {value}
          </p>
          {sublabel && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {sublabel}
            </p>
          )}
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBgClass}`}
        >
          <Icon className={`h-5 w-5 ${accentClass}`} aria-hidden="true" />
        </div>
      </div>
      {footer && <div className="mt-4">{footer}</div>}
    </div>
  );
}
