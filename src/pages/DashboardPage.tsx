import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Flame,
  Plus,
  RefreshCw,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { WeeklyBarChart } from '@/components/charts/WeeklyBarChart';
import { HabitChecklistItem } from '@/components/habits/HabitChecklistItem';
import { HabitFormModal } from '@/components/habits/HabitFormModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { StatCard } from '@/components/ui/StatCard';
import { useAuth } from '@/context/AuthContext';
import { useHabits } from '@/context/HabitsContext';
import {
  buildWeeklyProgressData,
  formatDisplayDate,
  getGreeting,
  isHabitScheduledOnDate,
} from '@/lib/streaks';

export function DashboardPage() {
  const { user, profile, timezone } = useAuth();
  const {
    activeHabits,
    logs,
    completedLogsByHabit,
    habitStatsMap,
    overallStats,
    todayKey,
    loading,
    error,
    refreshData,
    createHabit,
    toggleHabitCompletion,
  } = useHabits();

  const [addModalOpen, setAddModalOpen] = useState(false);

  const displayName =
    profile?.full_name?.trim() ||
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    user?.email?.split('@')[0] ||
    'there';

  const greeting = getGreeting(timezone);
  const formattedDate = formatDisplayDate(todayKey, 'EEEE, MMMM d, yyyy');

  const scheduledToday = useMemo(
    () => activeHabits.filter((h) => isHabitScheduledOnDate(h, todayKey)),
    [activeHabits, todayKey]
  );

  const restDayHabits = useMemo(
    () => activeHabits.filter((h) => !isHabitScheduledOnDate(h, todayKey)),
    [activeHabits, todayKey]
  );

  const weeklyData = useMemo(
    () => buildWeeklyProgressData(activeHabits, logs, timezone),
    [activeHabits, logs, timezone]
  );

  if (loading) {
    return <LoadingScreen label="Loading your dashboard..." />;
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-semibold">Unable to load your habits</h2>
            <p className="mt-1 text-sm">{error}</p>
            <button
              type="button"
              onClick={() => void refreshData()}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
            {formattedDate}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {greeting}, {displayName}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {overallStats.scheduledTodayCount === 0
              ? 'No habits scheduled for today yet. Add one to begin building consistency.'
              : overallStats.completedTodayCount === overallStats.scheduledTodayCount
                ? 'Amazing work! You completed every scheduled habit today.'
                : `You have ${
                    overallStats.scheduledTodayCount - overallStats.completedTodayCount
                  } habit${
                    overallStats.scheduledTodayCount - overallStats.completedTodayCount === 1
                      ? ''
                      : 's'
                  } left to complete today.`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Quick Add Habit
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Active Habits"
          value={overallStats.activeHabitsCount}
          sublabel={`${overallStats.scheduledTodayCount} scheduled today`}
          icon={Target}
          accentClass="text-indigo-600 dark:text-indigo-400"
          iconBgClass="bg-indigo-50 dark:bg-indigo-500/15"
        />
        <StatCard
          label="Completed Today"
          value={`${overallStats.completedTodayCount}/${overallStats.scheduledTodayCount}`}
          sublabel="Scheduled habits done"
          icon={CheckCircle2}
          accentClass="text-emerald-600 dark:text-emerald-400"
          iconBgClass="bg-emerald-50 dark:bg-emerald-500/15"
        />
        <StatCard
          label="Daily Progress"
          value={`${overallStats.dailyCompletionPercent}%`}
          icon={TrendingUp}
          accentClass="text-sky-600 dark:text-sky-400"
          iconBgClass="bg-sky-50 dark:bg-sky-500/15"
          footer={
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              role="progressbar"
              aria-valuenow={overallStats.dailyCompletionPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Daily completion percentage"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${overallStats.dailyCompletionPercent}%` }}
              />
            </div>
          }
        />
        <StatCard
          label="Current Streak"
          value={`${overallStats.currentStreak}d`}
          sublabel="Consecutive active days"
          icon={Flame}
          accentClass="text-orange-600 dark:text-orange-400"
          iconBgClass="bg-orange-50 dark:bg-orange-500/15"
        />
        <StatCard
          label="Longest Streak"
          value={`${overallStats.longestStreak}d`}
          sublabel="Personal best run"
          icon={Trophy}
          accentClass="text-amber-600 dark:text-amber-400"
          iconBgClass="bg-amber-50 dark:bg-amber-500/15"
        />
      </div>

      {/* Main Grid: Today's Checklist + Weekly Progress Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Today's Checklist */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Today&apos;s Habits
            </h2>
            <Link
              to="/habits"
              className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              Manage all
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {activeHabits.length === 0 ? (
            <EmptyState
              icon={Target}
              title="No habits yet"
              description="Create your first daily habit to start tracking streaks and seeing your progress come alive."
              action={
                <button
                  type="button"
                  onClick={() => setAddModalOpen(true)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Create your first habit
                </button>
              }
            />
          ) : scheduledToday.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="Rest day today"
              description="None of your active habits are scheduled for today. Unscheduled days never break your streaks."
            />
          ) : (
            <div className="space-y-2.5">
              {scheduledToday.map((habit) => {
                const stats = habitStatsMap.get(habit.id)!;
                const checked = completedLogsByHabit.get(habit.id)?.has(todayKey) ?? false;
                return (
                  <HabitChecklistItem
                    key={habit.id}
                    habit={habit}
                    stats={stats}
                    checked={checked}
                    onToggle={() => void toggleHabitCompletion(habit.id, todayKey)}
                  />
                );
              })}
            </div>
          )}

          {restDayHabits.length > 0 && (
            <div className="pt-2">
              <p className="mb-2.5 text-xs font-semibold tracking-wide text-slate-400 uppercase dark:text-slate-500">
                Not scheduled today ({restDayHabits.length})
              </p>
              <div className="space-y-2">
                {restDayHabits.map((habit) => {
                  const stats = habitStatsMap.get(habit.id)!;
                  const checked = completedLogsByHabit.get(habit.id)?.has(todayKey) ?? false;
                  return (
                    <HabitChecklistItem
                      key={habit.id}
                      habit={habit}
                      stats={stats}
                      checked={checked}
                      showRestDayBadge
                      onToggle={() => void toggleHabitCompletion(habit.id, todayKey)}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Weekly Progress Chart Card */}
        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Weekly Progress
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Habits completed each day this week
                </p>
              </div>
              <Link
                to="/statistics"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                Full stats
              </Link>
            </div>

            <WeeklyBarChart data={weeklyData} todayKey={todayKey} height={260} />

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Overall consistency
                </p>
                <p className="mt-0.5 text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                  {overallStats.overallConsistencyRate}%
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  This week total
                </p>
                <p className="mt-0.5 text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                  {weeklyData.reduce((acc, d) => acc + d.completed, 0)} done
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <HabitFormModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSubmit={createHabit}
      />
    </div>
  );
}
