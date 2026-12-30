# HabitFlow — Daily Habit Tracker

A modern, responsive full-stack Habit Tracker built with **React + Vite + TypeScript + Tailwind CSS v4 + Supabase (PostgreSQL & Auth) + Recharts + Lucide React + date-fns**.

## Features

- **Authentication (Supabase Auth):** Sign up, sign in, logout, forgot password, reset password, persistent sessions, and protected dashboard routes.
- **Dashboard:** Time-of-day greeting, today's date, KPI cards (active habits, completed today, daily completion %, current overall streak, longest streak), interactive checklist with instant undo, weekly progress bar chart, and Quick Add Habit modal.
- **Habit Management:** Create, edit, archive/restore, and delete habits with descriptions, categories, custom icons, colors, daily or specific weekday schedules, optional reminder times, and starter templates.
- **Timezone-Aware Streak Engine:** Tracks current streak, longest streak, total completed days, and consistency rate using your configured IANA time zone. Rest days never break streaks.
- **Statistics & Graphs (Recharts):** Weekly completion bar chart, monthly completion trend graph (year selector), consistency donut chart, GitHub-style 365-day activity heatmap, and individual habit analytics table.
- **Calendar View:** Monthly color-coded completion grid with click-to-review and toggle historical records.
- **Settings:** Profile name, IANA time zone selector, Light / Dark / System theme switcher, password change/reset email, and logout.
- **Security:** PostgreSQL Row Level Security (RLS) isolates every user's `profiles`, `habits`, and `habit_logs`. Only the public publishable key is used on the frontend.

## Setup Instructions

### 1. Create a Supabase Project & Run Schema

1. Create a new project in [Supabase](https://supabase.com/).
2. Open the **SQL Editor** in your Supabase dashboard.
3. Paste and run the complete SQL script from [`supabase/schema.sql`](./supabase/schema.sql).
   - Creates `profiles`, `habits`, and `habit_logs` tables.
   - Adds the `UNIQUE (habit_id, completed_date)` constraint to prevent duplicates.
   - Enables Row Level Security (RLS) and policies ensuring users only access their own records.
   - Auto-creates a `profiles` row on signup via trigger.

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase project credentials (**never** use the `service_role` key):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

In Supabase **Authentication → URL Configuration**, add your local and deployed URLs to **Redirect URLs**:
- `http://localhost:5173/dashboard`
- `http://localhost:5173/reset-password`
- `https://your-vercel-app.vercel.app/dashboard`
- `https://your-vercel-app.vercel.app/reset-password`

### 3. Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### 4. Verify & Build

```bash
npm run typecheck
npm run build
```

### 5. Deploy to Vercel

1. Push the project folder to a Git repository (GitHub/GitLab/Bitbucket).
2. Import the repository in [Vercel](https://vercel.com/).
3. Vercel automatically detects **Vite** (`npm run build`, output directory `dist`).
4. Add environment variables in **Project Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
5. Deploy! SPA route rewrites and security headers are pre-configured in [`vercel.json`](./vercel.json).

## Folder Structure

```text
Habit-Tracker/
├── supabase/schema.sql        # PostgreSQL tables, constraints, triggers, and RLS policies
├── vercel.json                # SPA rewrite & security headers for Vercel
├── .env.example               # Frontend environment variable template
└── src/
    ├── components/
    │   ├── auth/              # AuthShell layout
    │   ├── charts/            # WeeklyBarChart, MonthlyTrendChart, ConsistencyDonutChart, YearlyHeatmap, HabitMiniCalendar
    │   ├── habits/            # HabitFormModal, HabitChecklistItem
    │   ├── layout/            # AppLayout (sidebar + bottom nav), ProtectedRoute
    │   └── ui/                # Dialog, ConfirmDialog, StatCard, EmptyState, LoadingScreen, HabitIcon
    ├── context/               # AuthContext, HabitsContext, ThemeContext, ToastContext
    ├── lib/                   # supabase.ts, streaks.ts, constants.ts, validation.ts
    ├── pages/                 # Login, Register, Forgot/Reset Password, Dashboard, Habits, HabitDetail, Statistics, Calendar, Settings
    └── types/                 # database.ts, habits.ts
```
