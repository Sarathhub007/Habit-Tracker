import type { HabitCategory } from '@/types/database';

export const HABIT_CATEGORIES: HabitCategory[] = [
  'Health',
  'Fitness',
  'Learning',
  'Productivity',
  'Personal Development',
  'Mindfulness',
  'Other',
];

export const CATEGORY_DEFAULT_COLORS: Record<HabitCategory, string> = {
  Health: '#10b981',
  Fitness: '#f97316',
  Learning: '#3b82f6',
  Productivity: '#6366f1',
  'Personal Development': '#a855f7',
  Mindfulness: '#14b8a6',
  Other: '#64748b',
};

export const HABIT_COLORS = [
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Teal', value: '#14b8a6' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Lime', value: '#84cc16' },
  { name: 'Slate', value: '#64748b' },
] as const;

export const HABIT_ICON_KEYS = [
  'target',
  'book-open',
  'code-2',
  'dumbbell',
  'droplets',
  'brain',
  'sun',
  'moon',
  'heart-pulse',
  'laptop',
  'pen-tool',
  'music',
  'coffee',
  'utensils',
  'footprints',
  'clock',
  'flame',
  'sparkles',
  'award',
  'check-circle-2',
] as const;

export type HabitIconKey = (typeof HABIT_ICON_KEYS)[number];

export const WEEKDAYS = [
  { value: 0, short: 'Sun', label: 'Sunday' },
  { value: 1, short: 'Mon', label: 'Monday' },
  { value: 2, short: 'Tue', label: 'Tuesday' },
  { value: 3, short: 'Wed', label: 'Wednesday' },
  { value: 4, short: 'Thu', label: 'Thursday' },
  { value: 5, short: 'Fri', label: 'Friday' },
  { value: 6, short: 'Sat', label: 'Saturday' },
] as const;

export const HABIT_TEMPLATES = [
  {
    name: 'Read for 20 minutes',
    description: 'Build daily focus with a short reading session.',
    category: 'Learning' as HabitCategory,
    icon: 'book-open',
    color: '#3b82f6',
  },
  {
    name: 'Practice DSA',
    description: 'Solve at least one data structures & algorithms problem.',
    category: 'Learning' as HabitCategory,
    icon: 'code-2',
    color: '#6366f1',
  },
  {
    name: 'Exercise',
    description: '30 minutes of strength, cardio, or mobility training.',
    category: 'Fitness' as HabitCategory,
    icon: 'dumbbell',
    color: '#f97316',
  },
  {
    name: 'Drink enough water',
    description: 'Stay hydrated with 8 glasses of water throughout the day.',
    category: 'Health' as HabitCategory,
    icon: 'droplets',
    color: '#06b6d4',
  },
  {
    name: 'Meditate',
    description: '10 minutes of mindful breathing and calm focus.',
    category: 'Mindfulness' as HabitCategory,
    icon: 'brain',
    color: '#14b8a6',
  },
  {
    name: 'Learn a new technology',
    description: 'Spend focused time studying a new tool or concept.',
    category: 'Personal Development' as HabitCategory,
    icon: 'laptop',
    color: '#8b5cf6',
  },
] as const;

export function getCommonTimezones(): string[] {
  const detected = getBrowserTimezone();
  const base = [
    'UTC',
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'America/Toronto',
    'America/Sao_Paulo',
    'Europe/London',
    'Europe/Berlin',
    'Europe/Paris',
    'Europe/Madrid',
    'Europe/Rome',
    'Europe/Amsterdam',
    'Asia/Dubai',
    'Asia/Kolkata',
    'Asia/Singapore',
    'Asia/Shanghai',
    'Asia/Tokyo',
    'Asia/Seoul',
    'Australia/Sydney',
    'Pacific/Auckland',
  ];

  try {
    const intlWithSupported = Intl as typeof Intl & {
      supportedValuesOf?: (key: string) => string[];
    };
    if (typeof intlWithSupported.supportedValuesOf === 'function') {
      const supported = intlWithSupported.supportedValuesOf('timeZone');
      return Array.from(new Set([detected, ...supported]));
    }
  } catch {
    // Fallback to curated list below
  }

  return Array.from(new Set([detected, ...base]));
}

export function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}
