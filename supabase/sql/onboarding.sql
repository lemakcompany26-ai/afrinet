-- AFRINET onboarding answers.
-- Run this in the AFRINET project's SQL Editor only.

create table if not exists public.onboarding_responses (
  user_id uuid primary key references auth.users(id) on delete cascade,
  pre_registration jsonb not null default '{}'::jsonb,
  responses jsonb not null default '{}'::jsonb,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.onboarding_responses enable row level security;

drop policy if exists "Users can read own onboarding" 
  on public.onboarding_responses;

create policy "Users can read own onboarding"
  on public.onboarding_responses
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create own onboarding"
  on public.onboarding_responses;

create policy "Users can create own onboarding"
  on public.onboarding_responses
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own onboarding"
  on public.onboarding_responses;

create policy "Users can update own onboarding"
  on public.onboarding_responses
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update
  on public.onboarding_responses to authenticated;

revoke all on public.onboarding_responses from anon;

-- The Data API requires explicit grants on newer projects.
