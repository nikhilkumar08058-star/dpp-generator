-- DPP Generator — Feedback. Run ONCE in Supabase SQL Editor
-- (project darvacyjgrbmfvqcteqk). Safe to re-run.
--
-- Anyone using the website (guest, no login) can SEND feedback.
-- Nobody can READ other people's feedback except a logged-in teacher
-- (Manish), who sees the full list in the website's Feedback section.
-- Feedback never changes the website by itself — Manish approves first.

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null default '' check (char_length(name) <= 100),
  type text not null default 'problem'
    check (type in ('liked', 'problem', 'change')),
  message text not null check (char_length(message) between 1 and 2000),
  page text not null default '' check (char_length(page) <= 100),
  chapter text not null default '' check (char_length(chapter) <= 200),
  level text not null default '' check (char_length(level) <= 50),
  user_agent text not null default '' check (char_length(user_agent) <= 500)
);

alter table public.feedback enable row level security;

-- Send: guest (anon) and logged-in users may INSERT only.
drop policy if exists "anyone can send feedback" on public.feedback;
create policy "anyone can send feedback" on public.feedback
  for insert to anon, authenticated
  with check (true);

-- Read: teacher only (is_teacher() from schema.sql). No anon/student SELECT.
drop policy if exists "teacher reads feedback" on public.feedback;
create policy "teacher reads feedback" on public.feedback
  for select to authenticated
  using (is_teacher());

-- No update/delete policies: feedback record stays as sent.
