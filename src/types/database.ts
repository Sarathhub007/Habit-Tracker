export type HabitCategory =
  | 'Health'
  | 'Fitness'
  | 'Learning'
  | 'Productivity'
  | 'Personal Development'
  | 'Mindfulness'
  | 'Other';

export type HabitFrequency = 'daily' | 'custom';

export type ThemePreference = 'light' | 'dark' | 'system';

export type Profile = {
  id: string;
  full_name: string;
  theme_preference: ThemePreference;
  timezone: string;
  created_at: string;
  updated_at: string;
};

export type Habit = {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category: HabitCategory;
  icon: string;
  color: string;
  frequency: HabitFrequency;
  scheduled_days: number[];
  reminder_time: string | null;
  created_at: string;
  is_archived: boolean;
};

export type HabitLog = {
  id: string;
  habit_id: string;
  user_id: string;
  completed_date: string;
  is_completed: boolean;
  created_at: string;
};

export type HabitInsert = Omit<Habit, 'id' | 'created_at'>;
export type HabitUpdate = Partial<Omit<Habit, 'id' | 'user_id' | 'created_at'>>;

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          full_name?: string;
          theme_preference?: ThemePreference;
          timezone?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string;
          theme_preference?: ThemePreference;
          timezone?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      habits: {
        Row: Habit;
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string;
          category?: HabitCategory;
          icon?: string;
          color?: string;
          frequency?: HabitFrequency;
          scheduled_days?: number[];
          reminder_time?: string | null;
          created_at?: string;
          is_archived?: boolean;
        };
        Update: {
          name?: string;
          description?: string;
          category?: HabitCategory;
          icon?: string;
          color?: string;
          frequency?: HabitFrequency;
          scheduled_days?: number[];
          reminder_time?: string | null;
          is_archived?: boolean;
        };
        Relationships: [];
      };
      habit_logs: {
        Row: HabitLog;
        Insert: {
          id?: string;
          habit_id: string;
          user_id: string;
          completed_date: string;
          is_completed?: boolean;
          created_at?: string;
        };
        Update: {
          is_completed?: boolean;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
