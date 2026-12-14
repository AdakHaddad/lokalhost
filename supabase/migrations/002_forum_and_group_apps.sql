-- Milestone 1: Community Forum (Local Reddit) + Developer Group Apps (Polls & Extensions)

-- 1. Forum Posts
create table if not exists public.forum_posts (
  id uuid primary key default gen_random_uuid(),
  administrative_unit_id uuid references public.administrative_units(id) on delete set null,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  author_rt text not null default 'RT 03',
  flair text not null default 'Tanya Warga' check (flair in ('Aspirasi RT', 'UMKM', 'Keamanan', 'Tanya Warga', 'Kegiatan')),
  title text not null,
  body text not null default '',
  upvotes integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.forum_post_votes (
  post_id uuid not null references public.forum_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 2. Forum Comments
create table if not exists public.forum_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.forum_posts(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  author_rt text not null default 'RT 03',
  body text not null,
  created_at timestamptz not null default now()
);

-- 3. Developer Group Apps Registry & Installations
create table if not exists public.group_apps (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null,
  developer_name text not null default 'Lokalhost Core',
  widget_type text not null default 'poll' check (widget_type in ('poll', 'checklist', 'webhook')),
  webhook_url text,
  scopes text[] not null default array['read:group', 'write:widgets'],
  is_first_party boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.group_app_installations (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.group_apps(id) on delete cascade,
  administrative_unit_id uuid references public.administrative_units(id) on delete cascade,
  enabled boolean not null default true,
  installed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (app_id, administrative_unit_id)
);

-- 4. Polls attached to Forum Posts (powered by the 'polls' Group App)
create table if not exists public.forum_polls (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.forum_posts(id) on delete cascade,
  question text not null,
  options jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.forum_poll_votes (
  poll_id uuid not null references public.forum_polls(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  option_id text not null,
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);

-- Enable Row-Level Security
alter table public.forum_posts enable row level security;
alter table public.forum_post_votes enable row level security;
alter table public.forum_comments enable row level security;
alter table public.group_apps enable row level security;
alter table public.group_app_installations enable row level security;
alter table public.forum_polls enable row level security;
alter table public.forum_poll_votes enable row level security;

-- RLS Policies
create policy "Authenticated users can read forum posts"
  on public.forum_posts for select to authenticated using (true);

create policy "Authenticated users can create forum posts"
  on public.forum_posts for insert to authenticated with check (auth.uid() = author_id);

create policy "Authenticated users can read post votes"
  on public.forum_post_votes for select to authenticated using (true);

create policy "Authenticated users can toggle own post vote"
  on public.forum_post_votes for insert to authenticated with check (auth.uid() = user_id);

create policy "Authenticated users can delete own post vote"
  on public.forum_post_votes for delete to authenticated using (auth.uid() = user_id);

create policy "Authenticated users can read forum comments"
  on public.forum_comments for select to authenticated using (true);

create policy "Authenticated users can create forum comments"
  on public.forum_comments for insert to authenticated with check (auth.uid() = author_id);

create policy "Authenticated users can read group apps"
  on public.group_apps for select to authenticated using (true);

create policy "Authenticated developers can register group apps"
  on public.group_apps for insert to authenticated with check (auth.uid() = created_by);

create policy "Authenticated users can read group app installations"
  on public.group_app_installations for select to authenticated using (true);

create policy "Authenticated users can manage group app installations"
  on public.group_app_installations for all to authenticated using (true);

create policy "Authenticated users can read forum polls"
  on public.forum_polls for select to authenticated using (true);

create policy "Authenticated users can create forum polls"
  on public.forum_polls for insert to authenticated with check (true);

create policy "Authenticated users can read poll votes"
  on public.forum_poll_votes for select to authenticated using (true);

create policy "Authenticated users can cast own poll vote"
  on public.forum_poll_votes for insert to authenticated with check (auth.uid() = user_id);

-- Seed starter first-party Group Apps
insert into public.group_apps (slug, name, description, developer_name, widget_type, scopes, is_first_party)
values
  ('polls', 'Polling Musyawarah', 'Buat jajak pendapat warga langsung di dalam postingan forum.', 'Lokalhost Core', 'poll', array['read:group', 'write:widgets'], true),
  ('ronda', 'Jadwal Ronda', 'Pantau jadwal giliran ronda malam warga per RT.', 'Lokalhost Core', 'checklist', array['read:group', 'write:widgets'], true)
on conflict (slug) do nothing;

alter publication supabase_realtime add table public.forum_posts;
alter publication supabase_realtime add table public.forum_comments;
alter publication supabase_realtime add table public.forum_poll_votes;
