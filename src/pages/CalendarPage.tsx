import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  startOfMonth,
  subMonths,
} from 'date-fns';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { HabitIcon } from '@/components/ui/HabitIcon';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useHabits } from '@/context/HabitsContext';
import {
  formatDateKey,
  formatDisplayDate,
  isHabitScheduledOnDate,
  parseDateKey,
} from '@/lib/streaks';

export function CalendarPage() {
  const {
    activeHabits,
    completedLogsByHabit,
    todayKey,
    loading,
    toggleHabitCompletion,
  } = useHabits();

  const [currentMonth, setCurrentMonth] = useState<Date>(() => parseDateKey(todayKey));
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);

  const monthDays = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return {
      leadingBlanks: getDay(start),
      days: eachDayOfInterval({ start, end }),
    };
  }, [currentMonth]);

  const selectedDayDetails = useMemo(() => {
    const scheduled = activeHabits.filter((h) =>
      isHabitScheduledOnDate(h, selectedDateKey)
    );
    const unscheduled = activeHabits.filter(
      (h) => !isHabitScheduledOnDate(h, selectedDateKey)
    );
    const completedCount = scheduled.filter((h) =>
      completedLogsByHabit.get(h.id)?.has(selectedDateKey)
    ).length;

    return { scheduled, unscheduled, completedCount };
  }, [activeHabits, completedLogsByHabit, selectedDateKey]);

  const isSelectedFuture = selectedDateKey > todayKey;

  if (loading) {
    return <LoadingScreen label="Loading calendar history..." />;
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Calendar View
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review past days, inspect completion colors, and update historical logs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCurrentMonth(parseDateKey(todayKey));
            setSelectedDateKey(todayKey);
          }}
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Today
        </button>
      </div>

      {activeHabits.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No habits to display yet"
          description="Add habits to visualize your monthly progress on the calendar."
          action={
            <Link
              to="/habits"
              className="inline-flex min-h-[42px] items-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Create a habit
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Monthly Grid */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {format(currentMonth, 'MMMM yyyy')}
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
                  aria-label="Previous month"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
                  aria-label="Next month"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mb-2 grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-400 dark:text-slate-500">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: monthDays.leadingBlanks }).map((_, i) => (
                <div key={`blank-${i}`} aria-hidden="true" />
              ))}

              {monthDays.days.map((day) => {
                const dateKey = formatDateKey(day);
                const isSelected = dateKey === selectedDateKey;
                const isToday = dateKey === todayKey;
                const isFuture = dateKey > todayKey;

                const scheduledHabits = activeHabits.filter((h) =>
                  isHabitScheduledOnDate(h, dateKey)
                );
                const completedHabits = scheduledHabits.filter((h) =>
                  completedLogsByHabit.get(h.id)?.has(dateKey)
                );
                const extraCompleted = activeHabits.filter(
                  (h) =>
                    !isHabitScheduledOnDate(h, dateKey) &&
                    completedLogsByHabit.get(h.id)?.has(dateKey)
                );
                const allCompletedDots = [...completedHabits, ...extraCompleted];

                const rate =
                  scheduledHabits.length > 0
                    ? Math.round((completedHabits.length / scheduledHabits.length) * 100)
                    : 0;

                const toneClass = isFuture
                  ? 'bg-slate-50/60 text-slate-300 border-slate-100 dark:bg-slate-800/20 dark:text-slate-600 dark:border-slate-800/50'
                  : completedHabits.length === 0 && extraCompleted.length === 0
                    ? 'bg-white text-slate-700 border-slate-200/80 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800'
                    : rate >= 100
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-700/70'
                      : rate >= 50
                        ? 'bg-indigo-50 text-indigo-900 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-200 dark:border-indigo-700/60'
                        : 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-700/60';

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => setSelectedDateKey(dateKey)}
                    className={`flex min-h-[64px] flex-col items-start justify-between rounded-xl border p-2 text-left transition-all hover:border-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:min-h-[78px] ${toneClass} ${
                      isSelected
                        ? 'ring-2 ring-indigo-600 ring-offset-2 dark:ring-indigo-400 dark:ring-offset-slate-900'
                        : isToday
                          ? 'ring-1 ring-indigo-400'
                          : ''
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          isToday
                            ? 'rounded-md bg-indigo-600 px-1.5 py-0.5 text-[11px] text-white'
                            : ''
                        }`}
                      >
                        {format(day, 'd')}
                      </span>
                      {!isFuture && scheduledHabits.length > 0 && (
                        <span className="hidden text-[10px] font-medium opacity-70 tabular-nums sm:inline">
                          {completedHabits.length}/{scheduledHabits.length}
                        </span>
                      )}
                    </div>

                    {allCompletedDots.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {allCompletedDots.slice(0, 5).map((h) => (
                          <span
                            key={h.id}
                            style={{ backgroundColor: h.color }}
                            className="h-2 w-2 rounded-full"
                            aria-hidden="true"
                          />
                        ))}
                        {allCompletedDots.length > 5 && (
                          <span className="text-[9px] font-bold opacity-75">
                            +{allCompletedDots.length - 5}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded border border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/60" />
                100% done
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded border border-indigo-200 bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-950/50" />
                50–99% done
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded border border-amber-200 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/50" />
                Partial progress
              </span>
            </div>
          </section>

          {/* Selected Day Panel */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {formatDisplayDate(selectedDateKey, 'EEEE, MMM d, yyyy')}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {isSelectedFuture
                ? 'Upcoming scheduled habits (cannot be marked complete yet).'
                : `${selectedDayDetails.completedCount} of ${selectedDayDetails.scheduled.length} scheduled habits completed.`}
            </p>

            <div className="mt-4 space-y-2.5">
              {selectedDayDetails.scheduled.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                  No habits scheduled for this day.
                </p>
              ) : (
                selectedDayDetails.scheduled.map((habit) => {
                  const checked =
                    completedLogsByHabit.get(habit.id)?.has(selectedDateKey) ?? false;
                  return (
                    <div
                      key={habit.id}
                      className="flex items-center gap-3 rounded-xl border border-slate-200/80 p-3 dark:border-slate-800"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={isSelectedFuture}
                        onChange={() => void toggleHabitCompletion(habit.id, selectedDateKey)}
                        aria-label={`Toggle ${habit.name} on ${selectedDateKey}`}
                        className="habit-checkbox"
                        style={{ '--checkbox-color': habit.color } as React.CSSProperties}
                      />
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                        style={{ backgroundColor: habit.color }}
                      >
                        <HabitIcon name={habit.icon} className="h-4 w-4" />
                      </span>
                      <Link
                        to={`/habits/${habit.id}`}
                        className={`min-w-0 flex-1 truncate text-sm font-medium ${
                          checked
                            ? 'text-slate-400 line-through'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {habit.name}
                      </Link>
                    </div>
                  );
                })
              )}
            </div>

            {selectedDayDetails.unscheduled.length > 0 && !isSelectedFuture && (
              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="mb-2.5 text-xs font-semibold tracking-wide text-slate-400 uppercase dark:text-slate-500">
                  Rest day habits
                </p>
                <div className="space-y-2">
                  {selectedDayDetails.unscheduled.map((habit) => {
                    const checked =
                      completedLogsByHabit.get(habit.id)?.has(selectedDateKey) ?? false;
                    return (
                      <div
                        key={habit.id}
                        className="flex items-center gap-3 rounded-xl border border-dashed border-slate-200 p-2.5 dark:border-slate-800"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            void toggleHabitCompletion(habit.id, selectedDateKey)
                          }
                          aria-label={`Toggle ${habit.name} on ${selectedDateKey}`}
                          className="habit-checkbox"
                          style={{ '--checkbox-color': habit.color } as React.CSSProperties}
                        />
                        <span className="truncate text-sm text-slate-600 dark:text-slate-400">
                          {habit.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
