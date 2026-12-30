-- Run this once in your Supabase project's SQL Editor to enable multi-device Sanctuary Sync.
-- Row Level Security (RLS) restricts every row to the authenticated user's own UUID.

create table if not exists public.user_sanctuary (
  user_id uuid primary key references auth.users (id) on delete cascade,
  gyannverse_storage jsonb,
  check_ins jsonb,
  spark_note text,
  updated_at timestamptz not null default now()
);

alter table public.user_sanctuary enable row level security;

create policy "Users can view their own sanctuary"
  on public.user_sanctuary
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their own sanctuary"
  on public.user_sanctuary
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own sanctuary"
  on public.user_sanctuary
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
