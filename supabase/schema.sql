-- =============================================================================
-- PRO CAREER 26 — BANCO ONLINE MULTIPLAYER (SUPABASE)
-- Cole este SQL no SQL Editor do Supabase e clique em "Run"
-- =============================================================================

create extension if not exists "uuid-ossp";

-- Remove tabela antiga caso exista com restrições antigas
drop table if exists public.career_history cascade;
drop table if exists public.career_investments cascade;
drop table if exists public.career_assets cascade;
drop table if exists public.career_sponsors cascade;
drop table if exists public.career_slots cascade;

-- TABELA PRINCIPAL DE CARREIRAS & MULTIPLAYER ONLINE
create table public.career_slots (
  id text primary key,
  user_id text not null,
  owner_name text not null default 'Jogador',
  slot_number integer not null check (slot_number in (1, 2, 3)),
  first_name text not null,
  last_name text not null,
  age integer not null default 17,
  current_year integer not null default 2026,
  current_month integer not null default 1,
  nationality text not null default 'br',
  club_id text not null,
  position text not null,
  overall integer not null default 66,
  balance bigint not null default 3500,
  monthly_salary integer not null default 5000,
  contract_years_left integer not null default 2,
  is_starter boolean not null default false,
  called_to_national_team boolean not null default false,
  followers integer not null default 650,
  attributes jsonb not null default '{}'::jsonb,
  appearance_3d jsonb not null default '{}'::jsonb,
  season_stats jsonb not null default '{}'::jsonb,
  career_totals jsonb not null default '{}'::jsonb,
  recent_event_ids jsonb not null default '[]'::jsonb,
  event_feed jsonb not null default '[]'::jsonb,
  league_table jsonb not null default '[]'::jsonb,
  net_worth_history jsonb not null default '[]'::jsonb,
  full_slot_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slot_number)
);

-- Ativa Row Level Security (RLS) permitindo leitura e sincronização Multiplayer Online
alter table public.career_slots enable row level security;

create policy "Multiplayer online read and sync career_slots"
  on public.career_slots
  for all
  to anon, authenticated
  using (true)
  with check (true);
