create extension if not exists "pgcrypto";

create table if not exists themes (
  id text primary key,
  name text not null,
  config jsonb not null,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists vaccine_countries (
  id bigserial primary key,
  name text not null unique,
  anbefalt_alle jsonb not null default '[]'::jsonb,
  anbefalt_mange jsonb not null default '[]'::jsonb,
  individuell_risiko jsonb not null default '[]'::jsonb,
  malaria text,
  spesielle_krav jsonb not null default '[]'::jsonb
);

create table if not exists vaccine_mapper (
  id text primary key,
  display_name text not null,
  aliases jsonb not null default '[]'::jsonb,
  sysvak_codes text[] not null default '{}',
  preparates text[] not null default '{}',
  duration_years integer not null,
  required_doses integer not null,
  is_booster boolean not null default false,
  coverage_rule text not null
);

create table if not exists engine_config (
  id text primary key default 'default',
  offers_yellow_fever boolean not null default true,
  rules jsonb not null default '{}'::jsonb
);

create table if not exists sysvak_patients (
  id bigserial primary key,
  nin text not null unique,
  name text not null,
  birth_date date not null,
  family_group_id text,
  relationship text not null
);

create table if not exists sysvak_vaccinations (
  id bigserial primary key,
  patient_id bigint not null references sysvak_patients(id) on delete cascade,
  sysvak_code text not null,
  preparate text not null,
  dose_number integer not null,
  vaccination_date date not null,
  registering_unit text not null,
  batch_number text not null
);

create table if not exists consultations (
  id uuid primary key default gen_random_uuid(),
  patient_nin text not null,
  patient_name text not null,
  family_members jsonb not null default '[]'::jsonb,
  destinations jsonb not null default '[]'::jsonb,
  travel_form jsonb not null default '{}'::jsonb,
  recommendations jsonb not null default '{}'::jsonb,
  status text not null default 'draft',
  flagged_reasons text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists pharmacies (
  id bigserial primary key,
  name text not null,
  address text not null,
  city text not null,
  available_slots jsonb not null default '[]'::jsonb
);
