import type { HabitFormValues } from '@/types/habits';

export interface ValidationErrors {
  [key: string]: string;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Email address is required.';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) return 'Please enter a valid email address.';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters long.';
  return null;
}

export function validateHabitForm(values: HabitFormValues): ValidationErrors {
  const errors: ValidationErrors = {};

  const trimmedName = values.name.trim();
  if (!trimmedName) {
    errors.name = 'Habit name is required.';
  } else if (trimmedName.length > 120) {
    errors.name = 'Habit name must be 120 characters or fewer.';
  }

  if (values.description.length > 500) {
    errors.description = 'Description must be 500 characters or fewer.';
  }

  if (values.frequency === 'custom' && values.scheduled_days.length === 0) {
    errors.scheduled_days = 'Select at least one day of the week.';
  }

  if (!/^#[0-9A-Fa-f]{6}$/.test(values.color)) {
    errors.color = 'Please select a valid color.';
  }

  if (values.reminder_time && !/^\d{2}:\d{2}(:\d{2})?$/.test(values.reminder_time)) {
    errors.reminder_time = 'Please enter a valid time.';
  }

  return errors;
}
