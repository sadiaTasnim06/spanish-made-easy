-- One row per scene, so a learner can leave in the middle and come back to the same reply.
-- Apply this after 0006_scenarios.sql. Then run `npm run seed`.
-- The learner can read and write only their own scene progress. There is no delete.

create table public.scenes (
  id text primary key,
  situation_id text not null references public.situations (id),
  title text not null,
  sort_order integer not null,
  constraint scenes_id_slug check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint scenes_order_unique unique (situation_id, sort_order),
  constraint scenes_order_positive check (sort_order >= 0)
);

create table public.scene_replies (
  id text primary key,
  scene_id text not null references public.scenes (id),
  speaker text not null,
  line text not null,
  line_english text not null,
  prompt text not null,
  accepted_answers jsonb not null,
  tokens jsonb not null,
  new_word_ids jsonb not null,
  repair boolean not null default false,
  unknown_word_id text references public.words (id),
  grammar_note text,
  sort_order integer not null,
  constraint scene_replies_id_slug check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint scene_replies_order_unique unique (scene_id, sort_order),
  constraint scene_replies_order_positive check (sort_order >= 0)
);

create table public.user_scene_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  scene_id text not null references public.scenes (id),
  reply_index integer not null default 0,
  correct_count integer not null default 0,
  total_count integer not null,
  finished boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, scene_id),
  constraint user_scene_progress_counts check (
    reply_index >= 0
    and reply_index <= total_count
    and correct_count >= 0
    and correct_count <= total_count
    and total_count >= 1
  )
);

alter table public.scenes enable row level security;
alter table public.scene_replies enable row level security;
alter table public.user_scene_progress enable row level security;

create policy scenes_select on public.scenes
  for select to authenticated using (true);
create policy scene_replies_select on public.scene_replies
  for select to authenticated using (true);
create policy user_scene_progress_select on public.user_scene_progress
  for select to authenticated using (auth.uid() = user_id);
create policy user_scene_progress_insert on public.user_scene_progress
  for insert to authenticated with check (auth.uid() = user_id);
create policy user_scene_progress_update on public.user_scene_progress
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

revoke all on public.scenes from anon, authenticated;
revoke all on public.scene_replies from anon, authenticated;
revoke all on public.user_scene_progress from anon, authenticated;
grant select on public.scenes to authenticated;
grant select on public.scene_replies to authenticated;
grant select, insert, update on public.user_scene_progress to authenticated;
