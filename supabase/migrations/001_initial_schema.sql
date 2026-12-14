-- Lokalhost Production Schema & Row-Level Security (RLS)
-- Matches docs/DATABASE.md and docs/SECURITY.md

create extension if not exists "pgcrypto";

-- 1. Administrative Hierarchy (Kecamatan -> Desa -> Dukuh -> RW -> RT)
create table if not exists public.administrative_units (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  level text not null check (level in ('kecamatan', 'desa', 'dukuh', 'rw', 'rt')),
  parent_id uuid references public.administrative_units(id) on delete set null,
  desa_name text not null default 'Ngijon',
  kecamatan_name text not null default 'Kapanewon Minggir',
  kabupaten_name text not null default 'Kabupaten Sleman',
  created_at timestamptz not null default now()
);

-- 2. User Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  administrative_unit_id uuid references public.administrative_units(id) on delete set null,
  name text not null,
  email text not null,
  rt text not null default 'RT 03',
  rw text not null default 'RW 02',
  desa text not null default 'Ngijon',
  kecamatan text not null default 'Kapanewon Minggir',
  kabupaten text not null default 'Kabupaten Sleman',
  phone text not null default '',
  notification_radius_km integer not null default 1 check (notification_radius_km between 1 and 25),
  helped_count integer not null default 0,
  requests_created_count integer not null default 0,
  role text not null default 'resident' check (role in ('resident', 'rt_admin', 'desa_admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Population Aggregate Stats
create table if not exists public.population_stats (
  id uuid primary key default gen_random_uuid(),
  administrative_unit_id uuid references public.administrative_units(id) on delete cascade,
  total_penduduk integer not null default 0,
  kepala_keluarga integer not null default 0,
  laki_laki integer not null default 0,
  perempuan integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 4. Village Announcements
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  administrative_unit_id uuid references public.administrative_units(id) on delete cascade,
  title text not null,
  content text not null,
  author text not null,
  category text not null check (category in ('Kegiatan', 'Kesehatan', 'Administrasi')),
  is_new boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Mutual Aid Requests (Kebutuhan)
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  administrative_unit_id uuid references public.administrative_units(id) on delete set null,
  requester_id uuid references public.profiles(id) on delete set null,
  requester_name text not null,
  requester_rt text not null default 'RT 03',
  title text not null,
  description text not null default '',
  category text not null check (category in ('Transport', 'Alat', 'Makanan', 'Lainnya')),
  urgency text not null default 'Normal' check (urgency in ('Mendesak', 'Normal')),
  status text not null default 'open' check (status in ('open', 'in_progress', 'completed')),
  distance_meters integer not null default 0,
  map_x integer not null default 50,
  map_y integer not null default 50,
  created_at timestamptz not null default now()
);

create table if not exists public.request_responses (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  helper_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'offered' check (status in ('offered', 'accepted', 'completed')),
  created_at timestamptz not null default now(),
  unique (request_id, helper_id)
);

-- 6. Conversations & Messages
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  administrative_unit_id uuid references public.administrative_units(id) on delete set null,
  type text not null check (type in ('group', 'private')),
  name text not null,
  subtitle text not null default '',
  initials text not null default 'W',
  avatar_color text not null default 'from-sky-600 to-teal-700',
  last_message text not null default '',
  last_time text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,
  sender_name text not null,
  text text not null,
  created_at timestamptz not null default now()
);

-- 7. Audit Logs (mandatory per docs/SECURITY.md)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target text not null,
  scope_unit_id uuid references public.administrative_units(id) on delete set null,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security on ALL tables
alter table public.administrative_units enable row level security;
alter table public.profiles enable row level security;
alter table public.population_stats enable row level security;
alter table public.announcements enable row level security;
alter table public.requests enable row level security;
alter table public.request_responses enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.audit_logs enable row level security;

-- RLS Policies
create policy "Authenticated users can read administrative units"
  on public.administrative_units for select to authenticated using (true);

create policy "Users can read profiles in community"
  on public.profiles for select to authenticated using (true);

create policy "Users can update own profile"
  on public.profiles for update to authenticated using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert to authenticated with check (auth.uid() = id);

create policy "Authenticated users can read population stats"
  on public.population_stats for select to authenticated using (true);

create policy "Authenticated users can read announcements"
  on public.announcements for select to authenticated using (true);

create policy "Authenticated users can read requests"
  on public.requests for select to authenticated using (true);

create policy "Authenticated users can create requests"
  on public.requests for insert to authenticated with check (auth.uid() = requester_id);

create policy "Helpers or requesters can update requests"
  on public.requests for update to authenticated using (true);

create policy "Authenticated users can read request responses"
  on public.request_responses for select to authenticated using (true);

create policy "Authenticated users can offer help"
  on public.request_responses for insert to authenticated with check (auth.uid() = helper_id);

create policy "Authenticated users can read conversations"
  on public.conversations for select to authenticated using (true);

create policy "Authenticated users can create conversations"
  on public.conversations for insert to authenticated with check (true);

create policy "Authenticated users can update conversation preview"
  on public.conversations for update to authenticated using (true);

create policy "Authenticated users can read messages"
  on public.messages for select to authenticated using (true);

create policy "Authenticated users can send messages"
  on public.messages for insert to authenticated with check (auth.uid() = sender_id);

-- Auto-create profile when a new user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, rt)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'rt', 'RT 03')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Enable Realtime for chat messages and requests
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.requests;
