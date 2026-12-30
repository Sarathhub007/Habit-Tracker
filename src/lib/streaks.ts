import { addDays, format, startOfWeek, subDays } from 'date-fns';
import type { Habit, HabitLog } from '@/types/database';
import type {
  DailyProgressPoint,
  HabitStats,
  HeatmapDay,
  MonthlyProgressPoint,
  OverallStats,
} from '@/types/habits';

/**
 * Formats any Date or ISO timestamp into a YYYY-MM-DD calendar date key
 * in the user's configured IANA time zone.
 */
export function toDateKey(input: Date | string, timeZone: string): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    return format(new Date(), 'yyyy-MM-dd');
  }

  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = formatter.formatToParts(date);
    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;
    if (year && month && day) {
      return `${year}-${month}-${day}`;
    }
  } catch {
    // Invalid timeZone fallback
  }

  return format(date, 'yyyy-MM-dd');
}

export function getTodayKey(timeZone: string): string {
  return toDateKey(new Date(), timeZone);
}

/**
 * Parses YYYY-MM-DD into a noon local Date so DST shifts cannot change the date.
 */
export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function formatDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function addDaysToKey(dateKey: string, amount: number): string {
  return formatDateKey(addDays(parseDateKey(dateKey), amount));
}

export function getDayOfWeekFromKey(dateKey: string): number {
  return parseDateKey(dateKey).getDay();
}

export function getGreeting(timeZone: string): string {
  try {
    const hourStr = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: 'numeric',
      hour12: false,
    }).format(new Date());
    const hour = Number.parseInt(hourStr, 10) % 24;
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  } catch {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }
}

export function formatDisplayDate(dateKey: string, pattern = 'EEEE, MMMM d, yyyy'): string {
  return format(parseDateKey(dateKey), pattern);
}

export function isHabitScheduledOnDate(habit: Habit, dateKey: string): boolean {
  if (habit.frequency === 'daily') return true;
  const day = getDayOfWeekFromKey(dateKey);
  return habit.scheduled_days.includes(day);
}

export function getHabitScheduleLabel(habit: Habit): string {
  if (habit.frequency === 'daily' || habit.scheduled_days.length === 7) {
    return 'Every day';
  }
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const sorted = [...habit.scheduled_days].sort((a, b) => a - b);
  if (sorted.length === 5 && sorted.every((d, i) => d === i + 1)) {
    return 'Weekdays';
  }
  if (sorted.length === 2 && sorted[0] === 0 && sorted[1] === 6) {
    return 'Weekends';
  }
  return sorted.map((d) => dayNames[d]).join(', ');
}

export function buildCompletedLogSet(logs: HabitLog[]): Map<string, Set<string>> {
  const byHabit = new Map<string, Set<string>>();
  for (const log of logs) {
    if (!log.is_completed) continue;
    let set = byHabit.get(log.habit_id);
    if (!set) {
      set = new Set<string>();
      byHabit.set(log.habit_id, set);
    }
    set.add(log.completed_date);
  }
  return byHabit;
}

export function getHabitStartDateKey(
  habit: Habit,
  completedDates: Set<string>,
  timeZone: string
): string {
  let earliest = toDateKey(habit.created_at, timeZone);
  for (const dateKey of completedDates) {
    if (dateKey < earliest) {
      earliest = dateKey;
    }
  }
  return earliest;
}

/**
 * Calculates accurate streak statistics for a single habit using the user's
 * local calendar date and respecting scheduled days.
 *
 * Rules:
 * - Unscheduled days never break or increment a streak.
 * - Completing a habit on a scheduled day increments the streak.
 * - Missing a past scheduled day breaks the current streak.
 * - Today being incomplete does not break an active streak until the day ends.
 */
export function calculateHabitStats(
  habit: Habit,
  completedDates: Set<string>,
  timeZone: string
): HabitStats {
  const todayKey = getTodayKey(timeZone);
  const isScheduledToday = isHabitScheduledOnDate(habit, todayKey);
  const isCompletedToday = completedDates.has(todayKey);

  // Earliest date to consider (habit creation date, or earlier if backfilled)
  const startKey = getHabitStartDateKey(habit, completedDates, timeZone);
  const totalCompletedDays = completedDates.size;

  let lastCompletedDate: string | null = null;
  for (const dateKey of completedDates) {
    if (dateKey <= todayKey && (!lastCompletedDate || dateKey > lastCompletedDate)) {
      lastCompletedDate = dateKey;
    }
  }

  // Forward pass from startKey -> todayKey for longest streak & scheduled totals
  let longestStreak = 0;
  let runningStreak = 0;
  let totalScheduledDays = 0;
  let completedScheduledDays = 0;

  let cursor = startKey;
  while (cursor <= todayKey) {
    if (isHabitScheduledOnDate(habit, cursor)) {
      totalScheduledDays += 1;
      if (completedDates.has(cursor)) {
        completedScheduledDays += 1;
        runningStreak += 1;
        if (runningStreak > longestStreak) {
          longestStreak = runningStreak;
        }
      } else if (cursor < todayKey) {
        runningStreak = 0;
      }
    }
    cursor = addDaysToKey(cursor, 1);
  }

  // Backward pass from todayKey -> startKey for current streak
  let currentStreak = 0;
  cursor = todayKey;
  while (cursor >= startKey) {
    const scheduled = isHabitScheduledOnDate(habit, cursor);
    if (!scheduled) {
      cursor = addDaysToKey(cursor, -1);
      continue;
    }

    if (completedDates.has(cursor)) {
      currentStreak += 1;
      cursor = addDaysToKey(cursor, -1);
    } else if (cursor === todayKey) {
      // Allow user until end of today to complete today's habit without losing streak
      cursor = addDaysToKey(cursor, -1);
    } else {
      break;
    }
  }

  // If the user has a habit created today that's completed, missed = 0
  const missedPastOrUncompleted = Math.max(
    0,
    totalScheduledDays - completedScheduledDays
  );

  const consistencyRate =
    totalScheduledDays > 0
      ? Math.round((completedScheduledDays / totalScheduledDays) * 100)
      : 0;

  return {
    habitId: habit.id,
    currentStreak,
    longestStreak,
    totalCompletedDays,
    totalScheduledDays,
    missedDays: missedPastOrUncompleted,
    consistencyRate: Math.min(100, Math.max(0, consistencyRate)),
    isCompletedToday,
    isScheduledToday,
    lastCompletedDate,
  };
}

/**
 * Calculates aggregate dashboard metrics and overall user streak across active habits.
 * Overall streak counts consecutive days with at least one completed scheduled habit,
 * skipping days where no active habits were scheduled.
 */
export function calculateOverallStats(
  habits: Habit[],
  logs: HabitLog[],
  timeZone: string
): OverallStats {
  const activeHabits = habits.filter((h) => !h.is_archived);
  const completedMap = buildCompletedLogSet(logs);
  const todayKey = getTodayKey(timeZone);

  const scheduledTodayHabits = activeHabits.filter((h) =>
    isHabitScheduledOnDate(h, todayKey)
  );
  const completedTodayCount = scheduledTodayHabits.filter((h) =>
    completedMap.get(h.id)?.has(todayKey)
  ).length;
  const dailyCompletionPercent =
    scheduledTodayHabits.length > 0
      ? Math.round((completedTodayCount / scheduledTodayHabits.length) * 100)
      : 0;

  let totalCompletedOccurrences = 0;
  let totalScheduledOccurrences = 0;
  let earliestStart = todayKey;

  for (const habit of activeHabits) {
    const completedSet = completedMap.get(habit.id) ?? new Set<string>();
    const stats = calculateHabitStats(habit, completedSet, timeZone);
    totalScheduledOccurrences += stats.totalScheduledDays;
    totalCompletedOccurrences += Math.min(stats.totalCompletedDays, stats.totalScheduledDays);
    const startKey = getHabitStartDateKey(habit, completedSet, timeZone);
    if (startKey < earliestStart) {
      earliestStart = startKey;
    }
  }

  let overallLongestStreak = 0;
  let overallCurrentStreak = 0;

  if (activeHabits.length > 0) {
    let running = 0;
    let cursor = earliestStart;
    while (cursor <= todayKey) {
      const scheduledHabits = activeHabits.filter((h) => {
        const startKey = getHabitStartDateKey(
          h,
          completedMap.get(h.id) ?? new Set<string>(),
          timeZone
        );
        return startKey <= cursor && isHabitScheduledOnDate(h, cursor);
      });

      if (scheduledHabits.length > 0) {
        const anyCompleted = scheduledHabits.some((h) =>
          completedMap.get(h.id)?.has(cursor)
        );
        if (anyCompleted) {
          running += 1;
          if (running > overallLongestStreak) {
            overallLongestStreak = running;
          }
        } else if (cursor < todayKey) {
          running = 0;
        }
      }
      cursor = addDaysToKey(cursor, 1);
    }

    cursor = todayKey;
    while (cursor >= earliestStart) {
      const scheduledHabits = activeHabits.filter((h) => {
        const startKey = getHabitStartDateKey(
          h,
          completedMap.get(h.id) ?? new Set<string>(),
          timeZone
        );
        return startKey <= cursor && isHabitScheduledOnDate(h, cursor);
      });

      if (scheduledHabits.length === 0) {
        cursor = addDaysToKey(cursor, -1);
        continue;
      }

      const anyCompleted = scheduledHabits.some((h) =>
        completedMap.get(h.id)?.has(cursor)
      );
      if (anyCompleted) {
        overallCurrentStreak += 1;
        cursor = addDaysToKey(cursor, -1);
      } else if (cursor === todayKey) {
        cursor = addDaysToKey(cursor, -1);
      } else {
        break;
      }
    }
  }

  const totalMissedOccurrences = Math.max(
    0,
    totalScheduledOccurrences - totalCompletedOccurrences
  );
  const overallConsistencyRate =
    totalScheduledOccurrences > 0
      ? Math.round((totalCompletedOccurrences / totalScheduledOccurrences) * 100)
      : 0;

  return {
    activeHabitsCount: activeHabits.length,
    scheduledTodayCount: scheduledTodayHabits.length,
    completedTodayCount,
    dailyCompletionPercent,
    currentStreak: overallCurrentStreak,
    longestStreak: overallLongestStreak,
    totalCompletedOccurrences,
    totalMissedOccurrences,
    totalScheduledOccurrences,
    overallConsistencyRate,
  };
}

/**
 * Returns daily completion counts for the current week (Mon-Sun).
 */
export function buildWeeklyProgressData(
  habits: Habit[],
  logs: HabitLog[],
  timeZone: string
): DailyProgressPoint[] {
  const activeHabits = habits.filter((h) => !h.is_archived);
  const completedMap = buildCompletedLogSet(logs);
  const todayDate = parseDateKey(getTodayKey(timeZone));
  const weekStart = startOfWeek(todayDate, { weekStartsOn: 1 });

  return Array.from({ length: 7 }, (_, i) => {
    const dayDate = addDays(weekStart, i);
    const dateKey = formatDateKey(dayDate);

    const scheduledHabits = activeHabits.filter((h) =>
      isHabitScheduledOnDate(h, dateKey)
    );
    const completed = scheduledHabits.filter((h) =>
      completedMap.get(h.id)?.has(dateKey)
    ).length;
    const scheduled = scheduledHabits.length;

    return {
      date: dateKey,
      label: format(dayDate, 'EEE'),
      fullLabel: format(dayDate, 'EEE, MMM d'),
      completed,
      scheduled,
      rate: scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0,
    };
  });
}

/**
 * Returns completion percentages for each month of the current year (or specified year).
 */
export function buildMonthlyProgressData(
  habits: Habit[],
  logs: HabitLog[],
  timeZone: string,
  year?: number
): MonthlyProgressPoint[] {
  const activeHabits = habits.filter((h) => !h.is_archived);
  const completedMap = buildCompletedLogSet(logs);
  const todayKey = getTodayKey(timeZone);
  const targetYear = year ?? Number(todayKey.slice(0, 4));
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  return monthNames.map((label, monthIndex) => {
    const monthStr = String(monthIndex + 1).padStart(2, '0');
    const monthStartKey = `${targetYear}-${monthStr}-01`;
    const daysInMonth = new Date(targetYear, monthIndex + 1, 0).getDate();
    const monthEndKey = `${targetYear}-${monthStr}-${String(daysInMonth).padStart(2, '0')}`;
    const effectiveEndKey = monthEndKey > todayKey ? todayKey : monthEndKey;

    let completed = 0;
    let scheduled = 0;

    if (monthStartKey <= todayKey) {
      let cursor = monthStartKey;
      while (cursor <= effectiveEndKey) {
        for (const habit of activeHabits) {
          const habitCompletedSet = completedMap.get(habit.id) ?? new Set<string>();
          const startKey = getHabitStartDateKey(habit, habitCompletedSet, timeZone);
          if (startKey <= cursor && isHabitScheduledOnDate(habit, cursor)) {
            scheduled += 1;
            if (habitCompletedSet.has(cursor)) {
              completed += 1;
            }
          }
        }
        cursor = addDaysToKey(cursor, 1);
      }
    }

    return {
      month: `${targetYear}-${monthStr}`,
      label,
      completed,
      scheduled,
      rate: scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0,
    };
  });
}

/**
 * Generates GitHub-style daily heatmap data for the trailing 365 days.
 */
export function buildYearlyHeatmapData(
  habits: Habit[],
  logs: HabitLog[],
  timeZone: string,
  days = 365
): HeatmapDay[] {
  const activeHabits = habits.filter((h) => !h.is_archived);
  const completedMap = buildCompletedLogSet(logs);
  const todayDate = parseDateKey(getTodayKey(timeZone));
  const startDate = subDays(todayDate, days - 1);

  const result: HeatmapDay[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(startDate, i);
    const dateKey = formatDateKey(date);

    let completed = 0;
    let scheduled = 0;

    for (const habit of activeHabits) {
      const set = completedMap.get(habit.id) ?? new Set<string>();
      const habitStart = getHabitStartDateKey(habit, set, timeZone);
      const isComp = set.has(dateKey);
      const isSched = habitStart <= dateKey && isHabitScheduledOnDate(habit, dateKey);

      if (isSched) scheduled += 1;
      if (isComp) completed += 1;
    }

    const rate = scheduled > 0 ? Math.round((completed / scheduled) * 100) : completed > 0 ? 100 : 0;

    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (completed > 0) {
      if (rate >= 100) level = 4;
      else if (rate >= 70) level = 3;
      else if (rate >= 40) level = 2;
      else level = 1;
    }

    result.push({
      date: dateKey,
      completed,
      scheduled,
      rate,
      level,
    });
  }

  return result;
}
