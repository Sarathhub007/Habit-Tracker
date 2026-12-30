import { useMemo } from 'react';
import {
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  startOfMonth,
} from 'date-fns';
import {
  formatDateKey,
  isHabitScheduledOnDate,
  parseDateKey,
} from '@/lib/streaks';
import type { Habit } from '@/types/database';

interface HabitMiniCalendarProps {
  habit: Habit;
  completedDates: Set<string>;
  monthDate: Date;
  todayKey: string;
  onToggleDate: (dateKey: string) => void;
}

export function HabitMiniCalendar({
  habit,
  completedDates,
  monthDate,
  todayKey,
  onToggleDate,
}: HabitMiniCalendarProps) {
  const days = useMemo(() => {
    const start = startOfMonth(monthDate);
    const end = endOfMonth(monthDate);
    const leadingBlanks = getDay(start);
    return {
      leadingBlanks,
      list: eachDayOfInterval({ start, end }),
    };
  }, [monthDate]);

  return (
    <div>
      <div className="mb-2 grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-400 dark:text-slate-500">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: days.leadingBlanks }).map((_, i) => (
          <div key={`blank-${i}`} aria-hidden="true" />
        ))}
        {days.list.map((day) => {
          const dateKey = formatDateKey(day);
          const isCompleted = completedDates.has(dateKey);
          const isScheduled = isHabitScheduledOnDate(habit, dateKey);
          const isToday = dateKey === todayKey;
          const isFuture = dateKey > todayKey;

          return (
            <button
              key={dateKey}
              type="button"
              disabled={isFuture}
              onClick={() => onToggleDate(dateKey)}
              title={`${format(parseDateKey(dateKey), 'MMM d, yyyy')} — ${
                isCompleted
                  ? 'Completed (click to undo)'
                  : isFuture
                    ? 'Future date'
                    : isScheduled
                      ? 'Scheduled (click to complete)'
                      : 'Rest day (click to log anyway)'
              }`}
              style={
                isCompleted
                  ? { backgroundColor: habit.color, borderColor: habit.color }
                  : undefined
              }
              className={`flex aspect-square items-center justify-center rounded-xl border text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                isCompleted
                  ? 'text-white shadow-sm hover:opacity-90'
                  : isFuture
                    ? 'cursor-not-allowed border-transparent bg-slate-50 text-slate-300 dark:bg-slate-800/30 dark:text-slate-600'
                    : isScheduled
                      ? 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-indigo-500'
                      : 'border-dashed border-slate-200 bg-slate-50/70 text-slate-400 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500'
              } ${isToday ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900' : ''}`}
            >
              {format(day, 'd')}
            </button>
          );
        })}
      </div>
    </div>
  );
}
