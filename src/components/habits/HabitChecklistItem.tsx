import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Clock, Flame } from 'lucide-react';
import { HabitIcon } from '@/components/ui/HabitIcon';
import type { Habit } from '@/types/database';
import type { HabitStats } from '@/types/habits';

interface HabitChecklistItemProps {
  habit: Habit;
  stats: HabitStats;
  checked: boolean;
  onToggle: () => void;
  showRestDayBadge?: boolean;
}

export function HabitChecklistItem({
  habit,
  stats,
  checked,
  onToggle,
  showRestDayBadge = false,
}: HabitChecklistItemProps) {
  const inputId = `habit-check-${habit.id}`;

  return (
    <div
      className={`group flex items-center gap-3 rounded-2xl border p-3.5 transition-all sm:gap-4 sm:p-4 ${
        checked
          ? 'border-emerald-200/80 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20'
          : 'border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
      }`}
    >
      <label
        htmlFor={inputId}
        className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl transition-colors hover:bg-slate-100/80 dark:hover:bg-slate-800/80"
        title={checked ? 'Undo completion' : 'Mark as completed'}
      >
        <input
          id={inputId}
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          aria-label={`Mark ${habit.name} as ${checked ? 'incomplete' : 'completed'}`}
          className="habit-checkbox"
          style={{ '--checkbox-color': habit.color } as React.CSSProperties}
        />
      </label>

      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
        style={{ backgroundColor: habit.color }}
      >
        <HabitIcon name={habit.icon} className="h-5 w-5" />
      </div>

      <Link
        to={`/habits/${habit.id}`}
        className="min-w-0 flex-1 focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
      >
        <div className="flex flex-wrap items-center gap-2">
          <p
            className={`truncate text-sm font-semibold transition-colors sm:text-base ${
              checked
                ? 'text-slate-500 line-through decoration-slate-400 dark:text-slate-400'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {habit.name}
          </p>
          <span className="hidden rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:inline-flex dark:bg-slate-800 dark:text-slate-300">
            {habit.category}
          </span>
          {showRestDayBadge && (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              Rest day
            </span>
          )}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 font-medium text-orange-600 dark:text-orange-400">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            {stats.currentStreak} day{stats.currentStreak === 1 ? '' : 's'}
          </span>
          <span className="tabular-nums">{stats.consistencyRate}% rate</span>
          {habit.reminder_time && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {habit.reminder_time.slice(0, 5)}
            </span>
          )}
        </div>
      </Link>

      <Link
        to={`/habits/${habit.id}`}
        aria-label={`View analytics for ${habit.name}`}
        className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 sm:flex dark:hover:bg-slate-800 dark:hover:text-slate-200"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
