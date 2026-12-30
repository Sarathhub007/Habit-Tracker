import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { addMonths, format, subMonths } from 'date-fns';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Pencil,
  Trash2,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { HabitMiniCalendar } from '@/components/charts/HabitMiniCalendar';
import { MonthlyTrendChart } from '@/components/charts/MonthlyTrendChart';
import { WeeklyBarChart } from '@/components/charts/WeeklyBarChart';
import { HabitFormModal } from '@/components/habits/HabitFormModal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { HabitIcon } from '@/components/ui/HabitIcon';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { StatCard } from '@/components/ui/StatCard';
import { useAuth } from '@/context/AuthContext';
import { useHabits } from '@/context/HabitsContext';
import {
  buildMonthlyProgressData,
  buildWeeklyProgressData,
  getHabitScheduleLabel,
  parseDateKey,
} from '@/lib/streaks';

export function HabitDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { timezone } = useAuth();
  const {
    habits,
    logs,
    completedLogsByHabit,
    habitStatsMap,
    todayKey,
    loading,
    updateHabit,
    deleteHabit,
    toggleArchiveHabit,
    toggleHabitCompletion,
  } = useHabits();

  const [calendarMonth, setCalendarMonth] = useState<Date>(() => parseDateKey(todayKey));
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const habit = habits.find((h) => h.id === id);
  const stats = habit ? habitStatsMap.get(habit.id) : undefined;
  const completedDates = habit
    ? completedLogsByHabit.get(habit.id) ?? new Set<string>()
    : new Set<string>();

  const habitLogs = useMemo(
    () => (habit ? logs.filter((l) => l.habit_id === habit.id) : []),
    [habit, logs]
  );

  // Pass a non-archived copy to weekly/monthly builders so analytics still work for archived habits
  const weeklyData = useMemo(() => {
    if (!habit) return [];
    return buildWeeklyProgressData([{ ...habit, is_archived: false }], habitLogs, timezone);
  }, [habit, habitLogs, timezone]);

  const monthlyData = useMemo(() => {
    if (!habit) return [];
    return buildMonthlyProgressData([{ ...habit, is_archived: false }], habitLogs, timezone);
  }, [habit, habitLogs, timezone]);

  if (loading) {
    return <LoadingScreen label="Loading habit analytics..." />;
  }

  if (!habit || !stats) {
    return (
      <EmptyState
        icon={CalendarCheck}
        title="Habit not found"
        description="This habit may have been deleted or belongs to a different account."
        action={
          <Link
            to="/habits"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Back to My Habits
          </Link>
        }
      />
    );
  }

  const handleDelete = async () => {
    setDeleting(true);
    const { error } = await deleteHabit(habit.id);
    setDeleting(false);
    if (!error) {
      navigate('/habits', { replace: true });
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <Link
          to="/habits"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to My Habits
        </Link>
      </div>

      {/* Hero Card */}
      <div className="flex flex-col gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-start gap-4">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
            style={{ backgroundColor: habit.color }}
          >
            <HabitIcon name={habit.icon} className="h-7 w-7" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {habit.name}
              </h1>
              {habit.is_archived && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                  Archived
                </span>
              )}
            </div>
            {habit.description && (
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {habit.description}
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {habit.category}
              </span>
              <span>{getHabitScheduleLabel(habit)}</span>
              {habit.reminder_time && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {habit.reminder_time.slice(0, 5)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void toggleHabitCompletion(habit.id, todayKey)}
            style={
              stats.isCompletedToday
                ? { backgroundColor: '#10b981' }
                : { backgroundColor: habit.color }
            }
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {stats.isCompletedToday ? 'Completed today' : 'Mark complete'}
          </button>
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            aria-label="Edit habit"
            className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => void toggleArchiveHabit(habit.id, !habit.is_archived)}
            aria-label={habit.is_archived ? 'Restore habit' : 'Archive habit'}
            className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {habit.is_archived ? (
              <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Archive className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            aria-label="Delete habit"
            className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-rose-900 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Current Streak"
          value={`${stats.currentStreak}d`}
          sublabel="Scheduled days in a row"
          icon={Flame}
          accentClass="text-orange-600 dark:text-orange-400"
          iconBgClass="bg-orange-50 dark:bg-orange-500/15"
        />
        <StatCard
          label="Longest Streak"
          value={`${stats.longestStreak}d`}
          sublabel="All-time record"
          icon={Trophy}
          accentClass="text-amber-600 dark:text-amber-400"
          iconBgClass="bg-amber-50 dark:bg-amber-500/15"
        />
        <StatCard
          label="Completion Rate"
          value={`${stats.consistencyRate}%`}
          sublabel={`${stats.totalCompletedDays} of ${stats.totalScheduledDays} scheduled`}
          icon={TrendingUp}
          accentClass="text-emerald-600 dark:text-emerald-400"
          iconBgClass="bg-emerald-50 dark:bg-emerald-500/15"
        />
        <StatCard
          label="Total Completed"
          value={stats.totalCompletedDays}
          sublabel={
            stats.lastCompletedDate
              ? `Last: ${format(parseDateKey(stats.lastCompletedDate), 'MMM d, yyyy')}`
              : 'Not completed yet'
          }
          icon={CalendarCheck}
          accentClass="text-indigo-600 dark:text-indigo-400"
          iconBgClass="bg-indigo-50 dark:bg-indigo-500/15"
        />
      </div>

      {/* Charts + Calendar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Weekly Performance
            </h2>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              Completions during the current week
            </p>
            <WeeklyBarChart
              data={weeklyData}
              todayKey={todayKey}
              accentColor={habit.color}
              height={220}
            />
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Monthly Performance
            </h2>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              Completion percentage across {todayKey.slice(0, 4)}
            </p>
            <MonthlyTrendChart
              data={monthlyData}
              accentColor={habit.color}
              height={230}
            />
          </section>
        </div>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Completion Calendar
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any past date to toggle completion
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCalendarMonth((m) => subMonths(m, 1))}
                aria-label="Previous month"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="min-w-[100px] text-center text-xs font-semibold text-slate-700 dark:text-slate-200">
                {format(calendarMonth, 'MMM yyyy')}
              </span>
              <button
                type="button"
                onClick={() => setCalendarMonth((m) => addMonths(m, 1))}
                aria-label="Next month"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <HabitMiniCalendar
            habit={habit}
            completedDates={completedDates}
            monthDate={calendarMonth}
            todayKey={todayKey}
            onToggleDate={(dateKey) => void toggleHabitCompletion(habit.id, dateKey)}
          />
        </section>
      </div>

      <HabitFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        editingHabit={habit}
        onSubmit={(values) => updateHabit(habit.id, values)}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete habit?"
        description={`This will permanently delete "${habit.name}" and all of its historical logs.`}
        confirmLabel="Delete habit"
        loading={deleting}
        destructive
      />
    </div>
  );
}
