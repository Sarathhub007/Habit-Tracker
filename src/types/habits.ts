import type { Habit, HabitCategory, HabitFrequency } from './database';

export interface HabitFormValues {
  name: string;
  description: string;
  category: HabitCategory;
  icon: string;
  color: string;
  frequency: HabitFrequency;
  scheduled_days: number[];
  reminder_time: string;
}

export interface HabitStats {
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  totalCompletedDays: number;
  totalScheduledDays: number;
  missedDays: number;
  consistencyRate: number;
  isCompletedToday: boolean;
  isScheduledToday: boolean;
  lastCompletedDate: string | null;
}

export interface OverallStats {
  activeHabitsCount: number;
  scheduledTodayCount: number;
  completedTodayCount: number;
  dailyCompletionPercent: number;
  currentStreak: number;
  longestStreak: number;
  totalCompletedOccurrences: number;
  totalMissedOccurrences: number;
  totalScheduledOccurrences: number;
  overallConsistencyRate: number;
}

export interface DailyProgressPoint {
  date: string;
  label: string;
  fullLabel: string;
  completed: number;
  scheduled: number;
  rate: number;
}

export interface MonthlyProgressPoint {
  month: string;
  label: string;
  completed: number;
  scheduled: number;
  rate: number;
}

export interface HeatmapDay {
  date: string;
  completed: number;
  scheduled: number;
  rate: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface HabitWithStats {
  habit: Habit;
  stats: HabitStats;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info';
}
