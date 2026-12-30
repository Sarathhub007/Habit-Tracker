import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Flame,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { ConsistencyDonutChart } from '@/components/charts/ConsistencyDonutChart';
import { MonthlyTrendChart } from '@/components/charts/MonthlyTrendChart';
import { WeeklyBarChart } from '@/components/charts/WeeklyBarChart';
import { YearlyHeatmap } from '@/components/charts/YearlyHeatmap';
import { EmptyState } from '@/components/ui/EmptyState';
import { HabitIcon } from '@/components/ui/HabitIcon';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { StatCard } from '@/components/ui/StatCard';
import { useAuth } from '@/context/AuthContext';
import { useHabits } from '@/context/HabitsContext';
import {
  buildMonthlyProgressData,
  buildWeeklyProgressData,
  buildYearlyHeatmapData,
} from '@/lib/streaks';

export function StatisticsPage() {
  const { timezone } = useAuth();
  const { activeHabits, logs, habitStatsMap, overallStats, todayKey, loading } =
    useHabits();

  const currentYear = Number(todayKey.slice(0, 4));
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const weeklyData = useMemo(
    () => buildWeeklyProgressData(activeHabits, logs, timezone),
    [activeHabits, logs, timezone]
  );

  const monthlyData = useMemo(
    () => buildMonthlyProgressData(activeHabits, logs, timezone, selectedYear),
    [activeHabits, logs, timezone, selectedYear]
  );

  const heatmapData = useMemo(
    () => buildYearlyHeatmapData(activeHabits, logs, timezone, 365),
    [activeHabits, logs, timezone]
  );

  const rankedHabits = useMemo(() => {
    return activeHabits
      .map((habit) => ({ habit, stats: habitStatsMap.get(habit.id)! }))
      .filter((item) => Boolean(item.stats))
      .sort((a, b) => b.stats.consistencyRate - a.stats.consistencyRate);
  }, [activeHabits, habitStatsMap]);

  if (loading) {
    return <LoadingScreen label="Calculating your statistics..." />;
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Statistics &amp; Graphs
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Visualize your real Supabase completion data, streaks, and long-term trends.
        </p>
      </div>

      {activeHabits.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No analytics data yet"
          description="Create habits and complete them daily to unlock weekly charts, monthly trends, and your yearly heatmap."
          action={
            <Link
              to="/habits"
              className="inline-flex min-h-[42px] items-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Go to My Habits
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Consistency"
              value={`${overallStats.overallConsistencyRate}%`}
              sublabel="Scheduled completion rate"
              icon={TrendingUp}
              accentClass="text-emerald-600 dark:text-emerald-400"
              iconBgClass="bg-emerald-50 dark:bg-emerald-500/15"
            />
            <StatCard
              label="Current Streak"
              value={`${overallStats.currentStreak}d`}
              sublabel="Active consecutive days"
              icon={Flame}
              accentClass="text-orange-600 dark:text-orange-400"
              iconBgClass="bg-orange-50 dark:bg-orange-500/15"
            />
            <StatCard
              label="Longest Streak"
              value={`${overallStats.longestStreak}d`}
              sublabel="All-time best streak"
              icon={Trophy}
              accentClass="text-amber-600 dark:text-amber-400"
              iconBgClass="bg-amber-50 dark:bg-amber-500/15"
            />
            <StatCard
              label="Total Completions"
              value={overallStats.totalCompletedOccurrences}
              sublabel={`of ${overallStats.totalScheduledOccurrences} scheduled`}
              icon={Target}
              accentClass="text-indigo-600 dark:text-indigo-400"
              iconBgClass="bg-indigo-50 dark:bg-indigo-500/15"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Weekly Completion Bar Chart */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Weekly Completion
              </h2>
              <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                Completed habits per day this week (Mon–Sun)
              </p>
              <WeeklyBarChart data={weeklyData} todayKey={todayKey} height={260} />
            </section>

            {/* Consistency Donut Chart */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Habit Consistency
              </h2>
              <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
                Completed vs missed scheduled occurrences
              </p>
              <ConsistencyDonutChart
                completed={overallStats.totalCompletedOccurrences}
                missed={overallStats.totalMissedOccurrences}
                height={230}
              />
            </section>
          </div>

          {/* Monthly Completion Graph */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Monthly Completion Trend
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Average completion percentage for each month in {selectedYear}
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-slate-200 p-0.5 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setSelectedYear((y) => y - 1)}
                  aria-label="Previous year"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="min-w-[48px] text-center text-xs font-semibold tabular-nums">
                  {selectedYear}
                </span>
                <button
                  type="button"
                  disabled={selectedYear >= currentYear}
                  onClick={() => setSelectedYear((y) => y + 1)}
                  aria-label="Next year"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <MonthlyTrendChart data={monthlyData} height={270} />
          </section>

          {/* Yearly Activity Heatmap */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Yearly Activity Heatmap
            </h2>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              Daily habit completion intensity across the past 365 days
            </p>
            <YearlyHeatmap data={heatmapData} />
          </section>

          {/* Individual Habit Breakdown */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
              Individual Habit Performance
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
                    <th className="py-3 pr-4">Habit</th>
                    <th className="px-3 py-3">Current Streak</th>
                    <th className="px-3 py-3">Longest Streak</th>
                    <th className="px-3 py-3">Completed</th>
                    <th className="py-3 pl-3 text-right">Consistency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {rankedHabits.map(({ habit, stats }) => (
                    <tr
                      key={habit.id}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-3 pr-4">
                        <Link
                          to={`/habits/${habit.id}`}
                          className="flex items-center gap-3 font-medium text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                        >
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                            style={{ backgroundColor: habit.color }}
                          >
                            <HabitIcon name={habit.icon} className="h-4 w-4" />
                          </span>
                          <span className="truncate">{habit.name}</span>
                        </Link>
                      </td>
                      <td className="px-3 py-3 font-semibold text-orange-600 tabular-nums dark:text-orange-400">
                        {stats.currentStreak}d
                      </td>
                      <td className="px-3 py-3 font-medium tabular-nums">
                        {stats.longestStreak}d
                      </td>
                      <td className="px-3 py-3 text-slate-600 tabular-nums dark:text-slate-300">
                        {stats.totalCompletedDays} days
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <div className="hidden h-2 w-20 overflow-hidden rounded-full bg-slate-100 sm:block dark:bg-slate-800">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${stats.consistencyRate}%`,
                                backgroundColor: habit.color,
                              }}
                            />
                          </div>
                          <span className="min-w-[38px] font-bold tabular-nums">
                            {stats.consistencyRate}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
