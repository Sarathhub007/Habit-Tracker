import React, { useEffect, useId, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { HabitIcon } from '@/components/ui/HabitIcon';
import {
  CATEGORY_DEFAULT_COLORS,
  HABIT_CATEGORIES,
  HABIT_COLORS,
  HABIT_ICON_KEYS,
  HABIT_TEMPLATES,
  WEEKDAYS,
} from '@/lib/constants';
import { validateHabitForm, type ValidationErrors } from '@/lib/validation';
import type { Habit, HabitCategory } from '@/types/database';
import type { HabitFormValues } from '@/types/habits';

interface HabitFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: HabitFormValues) => Promise<{ error: string | null }>;
  editingHabit?: Habit | null;
}

const DEFAULT_VALUES: HabitFormValues = {
  name: '',
  description: '',
  category: 'Health',
  icon: 'target',
  color: '#6366f1',
  frequency: 'daily',
  scheduled_days: [0, 1, 2, 3, 4, 5, 6],
  reminder_time: '',
};

export function HabitFormModal({
  open,
  onClose,
  onSubmit,
  editingHabit = null,
}: HabitFormModalProps) {
  const formId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState<HabitFormValues>(DEFAULT_VALUES);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setSubmitError(null);
    if (editingHabit) {
      setValues({
        name: editingHabit.name,
        description: editingHabit.description ?? '',
        category: editingHabit.category,
        icon: editingHabit.icon,
        color: editingHabit.color,
        frequency: editingHabit.frequency,
        scheduled_days: editingHabit.scheduled_days ?? [0, 1, 2, 3, 4, 5, 6],
        reminder_time: editingHabit.reminder_time
          ? editingHabit.reminder_time.slice(0, 5)
          : '',
      });
    } else {
      setValues(DEFAULT_VALUES);
    }
  }, [open, editingHabit]);

  const updateField = <K extends keyof HabitFormValues>(
    field: K,
    value: HabitFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
  };

  const applyTemplate = (tpl: (typeof HABIT_TEMPLATES)[number]) => {
    setValues({
      name: tpl.name,
      description: tpl.description,
      category: tpl.category,
      icon: tpl.icon,
      color: tpl.color,
      frequency: 'daily',
      scheduled_days: [0, 1, 2, 3, 4, 5, 6],
      reminder_time: '',
    });
    setErrors({});
    nameRef.current?.focus();
  };

  const toggleWeekday = (dayValue: number) => {
    const exists = values.scheduled_days.includes(dayValue);
    const next = exists
      ? values.scheduled_days.filter((d) => d !== dayValue)
      : [...values.scheduled_days, dayValue].sort((a, b) => a - b);
    updateField('scheduled_days', next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateHabitForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (validationErrors.name) nameRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    const result = await onSubmit(values);
    setSubmitting(false);

    if (result.error) {
      setSubmitError(result.error);
      return;
    }
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={editingHabit ? 'Edit habit' : 'Create a new habit'}
      description={
        editingHabit
          ? 'Update your habit details, schedule, and appearance.'
          : 'Define a clear, repeatable habit you want to build.'
      }
      maxWidthClass="max-w-xl"
    >
      {!editingHabit && (
        <div className="mb-5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
            Quick templates
          </div>
          <div className="flex flex-wrap gap-1.5">
            {HABIT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.name}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-500/60 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
              >
                <HabitIcon name={tpl.icon} className="h-3.5 w-3.5" />
                {tpl.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {submitError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
          >
            {submitError}
          </div>
        )}

        <div>
          <label
            htmlFor={`${formId}-name`}
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Habit name <span className="text-rose-500" aria-hidden="true">*</span>
          </label>
          <input
            ref={nameRef}
            id={`${formId}-name`}
            name="name"
            type="text"
            required
            autoFocus
            maxLength={120}
            value={values.name}
            onChange={(e) => updateField('name', e.target.value)}
            onBlur={() => {
              const e = validateHabitForm(values);
              if (e.name) setErrors((prev) => ({ ...prev, name: e.name }));
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${formId}-name-err` : undefined}
            placeholder="e.g., Read for 20 minutes"
            className="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:placeholder:text-slate-500"
          />
          {errors.name && (
            <p id={`${formId}-name-err`} className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${formId}-desc`}
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Description <span className="text-xs font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id={`${formId}-desc`}
            name="description"
            rows={2}
            maxLength={500}
            value={values.description}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder="Add a short note or goal for this habit..."
            className="block w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${formId}-category`}
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Category
            </label>
            <select
              id={`${formId}-category`}
              name="category"
              value={values.category}
              onChange={(e) => {
                const nextCat = e.target.value as HabitCategory;
                updateField('category', nextCat);
                if (!editingHabit) {
                  updateField('color', CATEGORY_DEFAULT_COLORS[nextCat]);
                }
              }}
              className="block min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
            >
              {HABIT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`${formId}-reminder`}
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Reminder time <span className="text-xs font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id={`${formId}-reminder`}
              name="reminder_time"
              type="time"
              value={values.reminder_time}
              onChange={(e) => updateField('reminder_time', e.target.value)}
              className="block min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
            />
          </div>
        </div>

        <fieldset className="space-y-2.5">
          <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Frequency
          </legend>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { value: 'daily', label: 'Every day' },
                { value: 'custom', label: 'Specific weekdays' },
              ] as const
            ).map((opt) => {
              const selected = values.frequency === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex min-h-[42px] cursor-pointer items-center justify-center rounded-xl border text-sm font-medium transition-colors ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/15 dark:text-indigo-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <input
                    type="radio"
                    name={`${formId}-frequency`}
                    value={opt.value}
                    checked={selected}
                    onChange={() => {
                      updateField('frequency', opt.value);
                      if (opt.value === 'daily') {
                        updateField('scheduled_days', [0, 1, 2, 3, 4, 5, 6]);
                      } else if (values.scheduled_days.length === 7) {
                        updateField('scheduled_days', [1, 2, 3, 4, 5]);
                      }
                    }}
                    className="visually-hidden"
                  />
                  {opt.label}
                </label>
              );
            })}
          </div>

          {values.frequency === 'custom' && (
            <div className="pt-1">
              <div className="grid grid-cols-7 gap-1.5">
                {WEEKDAYS.map((day) => {
                  const active = values.scheduled_days.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleWeekday(day.value)}
                      aria-pressed={active}
                      aria-label={day.label}
                      className={`flex h-10 items-center justify-center rounded-lg border text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                        active
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {day.short}
                    </button>
                  );
                })}
              </div>
              {errors.scheduled_days && (
                <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                  {errors.scheduled_days}
                </p>
              )}
            </div>
          )}
        </fieldset>

        <div>
          <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Color
          </span>
          <div className="flex flex-wrap gap-2">
            {HABIT_COLORS.map((c) => {
              const active = values.color.toLowerCase() === c.value.toLowerCase();
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => updateField('color', c.value)}
                  aria-label={`Select ${c.name} color`}
                  aria-pressed={active}
                  style={{ backgroundColor: c.value }}
                  className={`h-8 w-8 rounded-full transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                    active ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900' : ''
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Icon
          </span>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {HABIT_ICON_KEYS.map((iconKey) => {
              const active = values.icon === iconKey;
              return (
                <button
                  key={iconKey}
                  type="button"
                  onClick={() => updateField('icon', iconKey)}
                  aria-label={`Select ${iconKey} icon`}
                  aria-pressed={active}
                  style={
                    active
                      ? { backgroundColor: values.color, borderColor: values.color }
                      : undefined
                  }
                  className={`flex h-10 w-full items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                    active
                      ? 'text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  <HabitIcon name={iconKey} className="h-4 w-4" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60"
          >
            {submitting
              ? editingHabit
                ? 'Saving...'
                : 'Creating...'
              : editingHabit
                ? 'Save changes'
                : 'Create habit'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
