-- Milestone 1 Polish: Forum Media Uploads, Nested Comment Replies, Saved Posts & Author Delete

alter table public.forum_posts
  add column if not exists image_url text;

alter table public.forum_comments
  add column if not exists parent_id uuid references public.forum_comments(id) on delete cascade;

create table if not exists public.forum_saved_posts (
  post_id uuid not null references public.forum_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

alter table public.forum_saved_posts enable row level security;

create policy "Users can read own saved posts"
  on public.forum_saved_posts for select to authenticated using (auth.uid() = user_id);

create policy "Users can save posts"
  on public.forum_saved_posts for insert to authenticated with check (auth.uid() = user_id);

create policy "Users can unsave posts"
  on public.forum_saved_posts for delete to authenticated using (auth.uid() = user_id);

create policy "Authors can delete own forum posts"
  on public.forum_posts for delete to authenticated using (auth.uid() = author_id);

-- Public bucket for community forum photos
insert into storage.buckets (id, name, public)
values ('forum-media', 'forum-media', true)
on conflict (id) do nothing;

create policy "Anyone can view forum media"
  on storage.objects for select using (bucket_id = 'forum-media');

create policy "Authenticated users can upload forum media"
  on storage.objects for insert to authenticated with check (bucket_id = 'forum-media');
