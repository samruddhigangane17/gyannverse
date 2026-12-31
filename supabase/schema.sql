-- YUKTI – The Universe Within You: Complete Supabase PostgreSQL Schema & Row Level Security
-- Run this script once in your Supabase SQL Editor.
-- Every user-owned table isolates rows strictly via Row Level Security (auth.uid() = user_id).

-- 1. User profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  seeker_name text default '',
  guardian_element text check (guardian_element in ('prithvi', 'jal', 'agni', 'vayu', 'akash')),
  preferred_difficulty text not null default 'easy' check (preferred_difficulty in ('easy', 'medium', 'hard')),
  sound_enabled boolean not null default false,
  reduced_motion boolean not null default false,
  untimed_mode boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- 2. Baseline & follow-up assessment results (never overwrite historical assessments)
create table if not exists public.assessment_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  memory_score integer not null check (memory_score >= 0 and memory_score <= 100),
  memory_accuracy integer not null check (memory_accuracy >= 0 and memory_accuracy <= 100),
  focus_score integer not null check (focus_score >= 0 and focus_score <= 100),
  focus_accuracy integer not null check (focus_accuracy >= 0 and focus_accuracy <= 100),
  focus_avg_response_ms integer not null default 0,
  logic_score integer not null check (logic_score >= 0 and logic_score <= 100),
  logic_accuracy integer not null check (logic_accuracy >= 0 and logic_accuracy <= 100),
  emotional_awareness_rating integer check (emotional_awareness_rating between 1 and 5),
  calmness_rating integer check (calmness_rating between 1 and 5),
  focus_self_rating integer check (focus_self_rating between 1 and 5),
  recommended_realm text not null,
  completed_at timestamptz not null default now()
);

alter table public.assessment_results enable row level security;

create policy "Users manage own assessments" on public.assessment_results
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 3. Historical game sessions (append-only performance telemetry)
create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  game_id text not null,
  realm text not null check (realm in ('prithvi', 'jal', 'agni', 'vayu', 'akash')),
  cognitive_skill text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  score integer not null check (score >= 0),
  correct_answers integer,
  total_questions integer,
  accuracy numeric(5,2) check (accuracy >= 0 and accuracy <= 100),
  attempts integer,
  avg_response_time_ms integer,
  duration_seconds integer not null check (duration_seconds >= 0),
  completion_status text not null default 'completed' check (completion_status in ('completed', 'exited')),
  completed_at timestamptz not null default now()
);

alter table public.game_sessions enable row level security;

create policy "Users manage own game sessions" on public.game_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4. Overall user progress & gamification snapshot
create table if not exists public.user_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  xp integer not null default 0 check (xp >= 0),
  crystals integer not null default 0 check (crystals >= 0 and crystals <= 5),
  streak_days integer not null default 0 check (streak_days >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0),
  last_active_date date,
  explored_islands text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.user_progress enable row level security;

create policy "Users manage own progress" on public.user_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 5. Unlocked achievements
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  achievement_id text not null,
  unlocked_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

alter table public.achievements enable row level security;

create policy "Users manage own achievements" on public.achievements
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 6. Daily activity log (prevents double-counting daily quests on local dates)
create table if not exists public.daily_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  activity_date date not null,
  sessions_count integer not null default 0,
  mindfulness_count integer not null default 0,
  daily_quest_completed boolean not null default false,
  unique (user_id, activity_date)
);

alter table public.daily_activity enable row level security;

create policy "Users manage own daily activity" on public.daily_activity
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 7. Mindfulness & breathing sessions (before/after calmness self-report)
create table if not exists public.mindfulness_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  activity_id text not null,
  activity_title text not null,
  duration_seconds integer not null check (duration_seconds >= 30),
  before_calmness integer check (before_calmness between 1 and 5),
  after_calmness integer check (after_calmness between 1 and 5),
  completed_at timestamptz not null default now()
);

alter table public.mindfulness_sessions enable row level security;

create policy "Users manage own mindfulness sessions" on public.mindfulness_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 8. Emotion Ocean reflections (no clinical data; user-isolated)
create table if not exists public.emotional_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  current_emotion text not null,
  intensity integer not null check (intensity between 1 and 5),
  trigger_note text,
  chosen_response text not null,
  after_emotion text not null,
  completed_at timestamptz not null default now()
);

alter table public.emotional_checkins enable row level security;

create policy "Users manage own emotional checkins" on public.emotional_checkins
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Legacy compatibility snapshot table used by Sanctuary backup sync
create table if not exists public.user_sanctuary (
  user_id uuid primary key references auth.users (id) on delete cascade,
  gyannverse_storage jsonb,
  check_ins jsonb,
  spark_note text,
  updated_at timestamptz not null default now()
);

alter table public.user_sanctuary enable row level security;

create policy "Users can view their own sanctuary"
  on public.user_sanctuary for select using (auth.uid() = user_id);
create policy "Users can insert their own sanctuary"
  on public.user_sanctuary for insert with check (auth.uid() = user_id);
create policy "Users can update their own sanctuary"
  on public.user_sanctuary for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
