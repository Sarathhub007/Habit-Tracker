import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArchiveRestore,
  BarChart2,
  Clock,
  Flame,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { HabitFormModal } from '@/components/habits/HabitFormModal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { HabitIcon } from '@/components/ui/HabitIcon';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useHabits } from '@/context/HabitsContext';
import { HABIT_CATEGORIES } from '@/lib/constants';
import { getHabitScheduleLabel } from '@/lib/streaks';
import type { Habit, HabitCategory } from '@/types/database';

export function HabitsPage() {
  const {
    activeHabits,
    archivedHabits,
    habitStatsMap,
    loading,
    createHabit,
    updateHabit,
    deleteHabit,
    toggleArchiveHabit,
  } = useHabits();

  const [tab, setTab] = useState<'active' | 'archived'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<HabitCategory | 'All'>('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null);
  const [deleting, setDeleting] = useState(false);

  const sourceList = tab === 'active' ? activeHabits : archivedHabits;

  const filteredHabits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sourceList.filter((habit) => {
      const matchesCat = categoryFilter === 'All' || habit.category === categoryFilter;
      const matchesSearch =
        !q ||
        habit.name.toLowerCase().includes(q) ||
        habit.description.toLowerCase().includes(q) ||
        habit.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [sourceList, searchQuery, categoryFilter]);

  const handleOpenCreate = () => {
    setEditingHabit(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setFormOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!habitToDelete) return;
    setDeleting(true);
    await deleteHabit(habitToDelete.id);
    setDeleting(false);
    setHabitToDelete(null);
  };

  if (loading) {
    return <LoadingScreen label="Loading your habits..." />;
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            My Habits
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create, organize, schedule, or archive your personal habits.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Habit
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div
          className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
          role="tablist"
          aria-label="Habit status filter"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'active'}
            onClick={() => setTab('active')}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
              tab === 'active'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Active ({activeHabits.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'archived'}
            onClick={() => setTab('archived')}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
              tab === 'archived'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Archived ({archivedHabits.length})
          </button>
        </div>

        <search className="flex flex-1 flex-col gap-2.5 sm:max-w-lg sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search habits..."
              aria-label="Search habits"
              className="block min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as HabitCategory | 'All')}
            aria-label="Filter by category"
            className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="All">All categories</option>
            {HABIT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </search>
      </div>

      {/* Habit Cards Grid */}
      {filteredHabits.length === 0 ? (
        <EmptyState
          icon={tab === 'active' ? Plus : Archive}
          title={
            tab === 'active'
              ? sourceList.length === 0
                ? 'Start your first habit'
                : 'No matching habits'
              : 'No archived habits'
          }
          description={
            tab === 'active'
              ? sourceList.length === 0
                ? 'Build a consistent daily routine by adding a habit with a schedule and color.'
                : 'Try adjusting your search query or category filter.'
              : 'Archived habits stay preserved with their full history and can be restored anytime.'
          }
          action={
            tab === 'active' && sourceList.length === 0 ? (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Habit
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredHabits.map((habit) => {
            const stats = habitStatsMap.get(habit.id);
            return (
              <article
                key={habit.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                        style={{ backgroundColor: habit.color }}
                      >
                        <HabitIcon name={habit.icon} className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <Link
                          to={`/habits/${habit.id}`}
                          className="block truncate text-base font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                        >
                          {habit.name}
                        </Link>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {habit.category}
                          </span>
                          <span>{getHabitScheduleLabel(habit)}</span>
                          {habit.reminder_time && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              {habit.reminder_time.slice(0, 5)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {habit.description && (
                    <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                      {habit.description}
                    </p>
                  )}

                  {stats && (
                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                      <div>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Current
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-bold text-orange-600 tabular-nums dark:text-orange-400">
                          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                          {stats.currentStreak}d
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Best
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                          {stats.longestStreak}d
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Consistency
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                          {stats.consistencyRate}%
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <Link
                    to={`/habits/${habit.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/15"
                  >
                    <BarChart2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Analytics
                  </Link>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(habit)}
                      aria-label={`Edit ${habit.name}`}
                      className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleArchiveHabit(habit.id, !habit.is_archived)}
                      aria-label={`${habit.is_archived ? 'Restore' : 'Archive'} ${habit.name}`}
                      title={habit.is_archived ? 'Restore habit' : 'Archive habit'}
                      className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      {habit.is_archived ? (
                        <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Archive className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHabitToDelete(habit)}
                      aria-label={`Delete ${habit.name}`}
                      className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <HabitFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingHabit={editingHabit}
        onSubmit={async (values) =>
          editingHabit ? updateHabit(editingHabit.id, values) : createHabit(values)
        }
      />

      <ConfirmDialog
        open={Boolean(habitToDelete)}
        onClose={() => setHabitToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete habit?"
        description={`This will permanently delete "${habitToDelete?.name ?? ''}" and all of its completion history. This action cannot be undone.`}
        confirmLabel="Delete habit"
        loading={deleting}
        destructive
      />
    </div>
  );
}
