import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildCompletedLogSet,
  calculateHabitStats,
  calculateOverallStats,
  getTodayKey,
} from '@/lib/streaks';
import { supabase } from '@/lib/supabase';
import type { Habit, HabitLog } from '@/types/database';
import type { HabitFormValues, HabitStats, OverallStats } from '@/types/habits';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface HabitsContextValue {
  habits: Habit[];
  activeHabits: Habit[];
  archivedHabits: Habit[];
  logs: HabitLog[];
  completedLogsByHabit: Map<string, Set<string>>;
  habitStatsMap: Map<string, HabitStats>;
  overallStats: OverallStats;
  loading: boolean;
  error: string | null;
  todayKey: string;
  refreshData: () => Promise<void>;
  createHabit: (values: HabitFormValues) => Promise<{ error: string | null; habit?: Habit }>;
  updateHabit: (id: string, values: HabitFormValues) => Promise<{ error: string | null }>;
  deleteHabit: (id: string) => Promise<{ error: string | null }>;
  toggleArchiveHabit: (id: string, archived: boolean) => Promise<{ error: string | null }>;
  toggleHabitCompletion: (habitId: string, dateKey?: string) => Promise<void>;
}

const HabitsContext = createContext<HabitsContextValue | undefined>(undefined);

export function HabitsProvider({ children }: { children: React.ReactNode }) {
  const { user, timezone, isConfigured } = useAuth();
  const { showToast } = useToast();

  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const todayKey = getTodayKey(timezone);

  const fetchData = useCallback(async () => {
    if (!user || !isConfigured) {
      setHabits([]);
      setLogs([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [habitsRes, logsRes] = await Promise.all([
        supabase
          .from('habits')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('habit_logs')
          .select('*')
          .eq('user_id', user.id)
          .order('completed_date', { ascending: false }),
      ]);

      if (habitsRes.error) throw habitsRes.error;
      if (logsRes.error) throw logsRes.error;

      setHabits(habitsRes.data ?? []);
      setLogs(logsRes.data ?? []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load habits from Supabase.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [user, isConfigured]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const activeHabits = useMemo(() => habits.filter((h) => !h.is_archived), [habits]);
  const archivedHabits = useMemo(() => habits.filter((h) => h.is_archived), [habits]);

  const completedLogsByHabit = useMemo(() => buildCompletedLogSet(logs), [logs]);

  const habitStatsMap = useMemo(() => {
    const map = new Map<string, HabitStats>();
    for (const habit of habits) {
      const completedDates = completedLogsByHabit.get(habit.id) ?? new Set<string>();
      map.set(habit.id, calculateHabitStats(habit, completedDates, timezone));
    }
    return map;
  }, [habits, completedLogsByHabit, timezone]);

  const overallStats = useMemo(
    () => calculateOverallStats(habits, logs, timezone),
    [habits, logs, timezone]
  );

  const createHabit = useCallback(
    async (values: HabitFormValues) => {
      if (!user) return { error: 'You must be signed in to create a habit.' };

      const scheduledDays =
        values.frequency === 'daily'
          ? [0, 1, 2, 3, 4, 5, 6]
          : [...new Set(values.scheduled_days)].sort((a, b) => a - b);

      const { data, error: insertError } = await supabase
        .from('habits')
        .insert({
          user_id: user.id,
          name: values.name.trim(),
          description: values.description.trim(),
          category: values.category,
          icon: values.icon,
          color: values.color,
          frequency: values.frequency,
          scheduled_days: scheduledDays,
          reminder_time: values.reminder_time || null,
          is_archived: false,
        })
        .select()
        .single();

      if (insertError) {
        return { error: insertError.message };
      }

      setHabits((prev) => [data, ...prev]);
      showToast({
        title: 'Habit created',
        description: `"${data.name}" has been added to your routine.`,
        variant: 'success',
      });
      return { error: null, habit: data };
    },
    [user, showToast]
  );

  const updateHabit = useCallback(
    async (id: string, values: HabitFormValues) => {
      if (!user) return { error: 'You must be signed in to update a habit.' };

      const scheduledDays =
        values.frequency === 'daily'
          ? [0, 1, 2, 3, 4, 5, 6]
          : [...new Set(values.scheduled_days)].sort((a, b) => a - b);

      const { data, error: updateError } = await supabase
        .from('habits')
        .update({
          name: values.name.trim(),
          description: values.description.trim(),
          category: values.category,
          icon: values.icon,
          color: values.color,
          frequency: values.frequency,
          scheduled_days: scheduledDays,
          reminder_time: values.reminder_time || null,
        })
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (updateError) {
        return { error: updateError.message };
      }

      setHabits((prev) => prev.map((h) => (h.id === id ? data : h)));
      showToast({
        title: 'Habit updated',
        description: `Saved changes to "${data.name}".`,
        variant: 'success',
      });
      return { error: null };
    },
    [user, showToast]
  );

  const deleteHabit = useCallback(
    async (id: string) => {
      if (!user) return { error: 'You must be signed in to delete a habit.' };

      const target = habits.find((h) => h.id === id);
      const { error: deleteError } = await supabase
        .from('habits')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (deleteError) {
        return { error: deleteError.message };
      }

      setHabits((prev) => prev.filter((h) => h.id !== id));
      setLogs((prev) => prev.filter((l) => l.habit_id !== id));
      showToast({
        title: 'Habit deleted',
        description: target ? `"${target.name}" was permanently removed.` : undefined,
        variant: 'info',
      });
      return { error: null };
    },
    [user, habits, showToast]
  );

  const toggleArchiveHabit = useCallback(
    async (id: string, archived: boolean) => {
      if (!user) return { error: 'You must be signed in.' };

      const { data, error: archiveError } = await supabase
        .from('habits')
        .update({ is_archived: archived })
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (archiveError) {
        return { error: archiveError.message };
      }

      setHabits((prev) => prev.map((h) => (h.id === id ? data : h)));
      showToast({
        title: archived ? 'Habit archived' : 'Habit restored',
        description: archived
          ? `"${data.name}" moved to archived habits.`
          : `"${data.name}" is active again.`,
        variant: 'success',
      });
      return { error: null };
    },
    [user, showToast]
  );

  const toggleHabitCompletion = useCallback(
    async (habitId: string, dateKey?: string) => {
      if (!user) return;
      const targetDate = dateKey ?? todayKey;
      const existing = logs.find(
        (l) => l.habit_id === habitId && l.completed_date === targetDate
      );
      const nextCompleted = !(existing?.is_completed ?? false);
      const previousLogs = logs;

      // Optimistic UI update so dashboard, streaks & charts react immediately
      if (existing) {
        setLogs((prev) =>
          prev.map((l) =>
            l.id === existing.id ? { ...l, is_completed: nextCompleted } : l
          )
        );
      } else {
        const tempLog: HabitLog = {
          id: `temp-${habitId}-${targetDate}`,
          habit_id: habitId,
          user_id: user.id,
          completed_date: targetDate,
          is_completed: true,
          created_at: new Date().toISOString(),
        };
        setLogs((prev) => [tempLog, ...prev]);
      }

      try {
        // Upsert respects the UNIQUE (habit_id, completed_date) constraint
        const { data, error: upsertError } = await supabase
          .from('habit_logs')
          .upsert(
            {
              habit_id: habitId,
              user_id: user.id,
              completed_date: targetDate,
              is_completed: nextCompleted,
            },
            { onConflict: 'habit_id,completed_date' }
          )
          .select()
          .single();

        if (upsertError) throw upsertError;

        setLogs((prev) => {
          const withoutCurrent = prev.filter(
            (l) => !(l.habit_id === habitId && l.completed_date === targetDate)
          );
          return [data, ...withoutCurrent];
        });

        const habitName = habits.find((h) => h.id === habitId)?.name ?? 'Habit';
        showToast({
          title: nextCompleted ? `${habitName} completed!` : `Completion undone`,
          description:
            targetDate === todayKey
              ? nextCompleted
                ? 'Keep the momentum going.'
                : 'Marked as incomplete for today.'
              : `Updated record for ${targetDate}.`,
          variant: nextCompleted ? 'success' : 'info',
        });
      } catch (err) {
        setLogs(previousLogs);
        showToast({
          title: 'Could not update habit',
          description:
            err instanceof Error ? err.message : 'Please try again.',
          variant: 'error',
        });
      }
    },
    [user, todayKey, logs, habits, showToast]
  );

  const value = useMemo(
    () => ({
      habits,
      activeHabits,
      archivedHabits,
      logs,
      completedLogsByHabit,
      habitStatsMap,
      overallStats,
      loading,
      error,
      todayKey,
      refreshData: fetchData,
      createHabit,
      updateHabit,
      deleteHabit,
      toggleArchiveHabit,
      toggleHabitCompletion,
    }),
    [
      habits,
      activeHabits,
      archivedHabits,
      logs,
      completedLogsByHabit,
      habitStatsMap,
      overallStats,
      loading,
      error,
      todayKey,
      fetchData,
      createHabit,
      updateHabit,
      deleteHabit,
      toggleArchiveHabit,
      toggleHabitCompletion,
    ]
  );

  return <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>;
}

export function useHabits() {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error('useHabits must be used within HabitsProvider');
  return ctx;
}
