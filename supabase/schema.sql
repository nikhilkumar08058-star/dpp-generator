-- DPP Generator — Supabase PostgreSQL schema (blueprint v1.0)
-- Run in Supabase SQL Editor AFTER creating project. Then run seed.sql.
-- Security: RLS enabled on every table. Service-role key bypasses RLS — server only, never in browser/chat.
create extension if not exists pgcrypto;
create extension if not exists vector;  -- pgvector: semantic duplicate check

create type user_role as enum ('teacher','student');
create type curriculum_layer as enum ('bihar_board','ncert','enrichment');
create type progress_status as enum ('not_started','in_progress','completed','revision','paused');
create type dpp_type as enum ('topic','revision','mixed');
create type question_type as enum ('solve','mcq','assertion_reason','case_based','find_error','proof');
create type question_status as enum ('generated','approved','used','rejected','quarantined','archived');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'student',
  display_name text not null default '',
  created_at timestamptz not null default now()
);
create table chapters (
  id text primary key, bihar_no int not null, ncert_no int,
  name_hi text not null, name_en text not null, unit text not null, unit_marks int not null
);
create table topics (
  id text primary key, chapter_id text not null references chapters(id),
  name_hi text not null, name_en text not null,
  layer curriculum_layer not null default 'bihar_board',
  common_core boolean not null default true
);
-- Only teacher/admin marks progress; never inferred from dates (blueprint §6).
create table teaching_progress (
  topic_id text primary key references topics(id),
  status progress_status not null default 'not_started',
  updated_by uuid references profiles(id), updated_at timestamptz not null default now()
);
-- Permanent Question Bank: rows are never deleted; lifecycle via status. Usage history retained.
create table questions (
  id uuid primary key default gen_random_uuid(),
  chapter_id text not null references chapters(id),
  topic_id text not null references topics(id),
  layer curriculum_layer not null default 'bihar_board',
  qtype question_type not null default 'solve',
  difficulty int not null check (difficulty between 1 and 5),
  text_hi text not null, text_en text not null default '',
  options jsonb, answer text not null, solution_hi text not null,
  status question_status not null default 'generated',
  source text not null default 'template' check (source in ('template','gemini','manual')),
  fingerprint text not null unique,            -- exact/normalized duplicate guard (DB level)
  structural_key text not null,
  embedding vector(768),                        -- pgvector semantic duplicate check (filled when embedding API configured)
  validation jsonb not null default '{}'::jsonb,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);
create index questions_status_idx on questions(status, chapter_id, difficulty);
create index questions_structural_idx on questions(structural_key);
create index questions_embedding_idx on questions using ivfflat (embedding vector_cosine_ops) with (lists = 100);

create table dpps (
  id uuid primary key default gen_random_uuid(),
  title text not null, dtype dpp_type not null,
  chapter_ids text[] not null default '{}', topic_ids text[] not null default '{}',
  config jsonb not null default '{}'::jsonb,
  scheduled_for date not null default current_date,
  published boolean not null default false,
  created_by uuid references profiles(id), created_at timestamptz not null default now()
);
-- No-repeat enforcement: a question may appear in at most ONE DPP, forever (DB-level safeguard).
create table dpp_questions (
  dpp_id uuid not null references dpps(id),
  question_id uuid not null unique references questions(id),
  position int not null,
  primary key (dpp_id, question_id)
);
create table question_usage (  -- append-only history, never deleted
  id bigint generated always as identity primary key,
  question_id uuid not null references questions(id),
  dpp_id uuid references dpps(id), event text not null,
  created_at timestamptz not null default now()
);
create table students (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id),
  name text not null, join_code text not null unique, created_at timestamptz not null default now()
);
create table attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id),
  dpp_id uuid not null references dpps(id),
  question_id uuid not null references questions(id),
  given_answer text not null, correct boolean not null,
  attempted_at timestamptz not null default now(),
  unique (student_id, dpp_id, question_id)
);
-- Backend-owned scheduling (blueprint §6): jobs live here, run by cron/edge function, not by Muse.
create table schedule_jobs (
  id uuid primary key default gen_random_uuid(),
  days int not null check (days > 0), dtype dpp_type not null,
  chapter_ids text[] not null default '{}', config jsonb not null default '{}'::jsonb,
  status text not null default 'planned'
    check (status in ('planned','generated','failed_insufficient','published')),
  run_at timestamptz not null, note text not null default '',
  created_at timestamptz not null default now()
);
create table audit_log (
  id bigint generated always as identity primary key,
  actor uuid references profiles(id), action text not null, detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Semantic duplicate search (pgvector). Returns nearest questions above threshold.
create or replace function match_questions(query_embedding vector(768), match_threshold float, match_count int)
returns table (id uuid, similarity float) language sql stable as $$
  select q.id, 1 - (q.embedding <=> query_embedding) as similarity
  from questions q
  where q.embedding is not null and 1 - (q.embedding <=> query_embedding) > match_threshold
  order by q.embedding <=> query_embedding limit match_count;
$$;

-- Helpers + Row Level Security (least privilege, blueprint §7)
create or replace function is_teacher() returns boolean language sql stable security definer as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'teacher');
$$;
alter table profiles enable row level security;
alter table chapters enable row level security;
alter table topics enable row level security;
alter table teaching_progress enable row level security;
alter table questions enable row level security;
alter table dpps enable row level security;
alter table dpp_questions enable row level security;
alter table question_usage enable row level security;
alter table students enable row level security;
alter table attempts enable row level security;
alter table schedule_jobs enable row level security;
alter table audit_log enable row level security;

create policy "own profile" on profiles for select using (id = auth.uid() or is_teacher());
create policy "syllabus readable" on chapters for select using (true);
create policy "topics readable" on topics for select using (true);
create policy "progress readable" on teaching_progress for select using (true);
create policy "teacher writes progress" on teaching_progress for all using (is_teacher()) with check (is_teacher());
-- Students never see answer keys / bank / quarantined: only questions inside published DPPs, without answer columns via view below.
create policy "teacher full bank" on questions for all using (is_teacher()) with check (is_teacher());
create policy "teacher dpps" on dpps for all using (is_teacher()) with check (is_teacher());
create policy "student published dpps" on dpps for select using (published);
create policy "teacher dpp questions" on dpp_questions for all using (is_teacher()) with check (is_teacher());
create policy "student dpp questions" on dpp_questions for select
  using (exists (select 1 from dpps d where d.id = dpp_id and d.published));
create policy "teacher usage" on question_usage for select using (is_teacher());
create policy "teacher students" on students for all using (is_teacher()) with check (is_teacher());
create policy "own student row" on students for select using (profile_id = auth.uid());
create policy "teacher attempts" on attempts for select using (is_teacher());
create policy "own attempts" on attempts for all
  using (exists (select 1 from students s where s.id = student_id and s.profile_id = auth.uid()))
  with check (exists (select 1 from students s where s.id = student_id and s.profile_id = auth.uid()));
create policy "teacher jobs" on schedule_jobs for all using (is_teacher()) with check (is_teacher());
create policy "teacher audit" on audit_log for select using (is_teacher());

-- Student-safe view: question text only, NO answer/solution columns.
create view student_questions as
  select q.id, q.chapter_id, q.topic_id, q.qtype, q.difficulty, q.text_hi, q.text_en, q.options
  from questions q join dpp_questions dq on dq.question_id = q.id
  join dpps d on d.id = dq.dpp_id where d.published;

-- ===== Auth patch (same as schema_patch_auth.sql; run that file alone on existing projects) =====
-- check answers without receiving the answer key. This patch adds:
--   1. handle_new_user trigger: profile (+ student row) on signup.
--      Teacher role ONLY for founder allow-list emails; anyone else who asks
--      for teacher at signup stays student until promoted manually:
--        update profiles set role='teacher' where id =
--          (select id from auth.users where email = 'teacher@example.com');
--   2. submit_attempt() RPC: server-side answer checking for students.
--      Returns verdict + answer + solution ONLY after submission.

-- 1) Profile + student row on signup -----------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_role public.user_role := 'student';
  v_name text := coalesce(new.raw_user_meta_data->>'display_name', '');
begin
  -- Founder allow-list: only these emails become teacher automatically.
  if lower(new.email) in ('manishsir1221@gmail.com', 'nikhilkumar08058@gmail.com', 'studypointakbarnagar2023@gmail.com') then
    v_role := 'teacher';
  end if;
  insert into public.profiles (id, role, display_name)
  values (new.id, v_role, v_name)
  on conflict (id) do nothing;
  if v_role = 'student' then
    insert into public.students (profile_id, name, join_code)
    values (new.id,
            case when v_name <> '' then v_name else split_part(new.email, '@', 1) end,
            'STU-' || upper(substr(md5(new.id::text), 1, 8)))
    on conflict (join_code) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles/students for users who signed up before this patch.
insert into public.profiles (id, role, display_name)
select u.id,
       case when lower(u.email) in ('manishsir1221@gmail.com', 'nikhilkumar08058@gmail.com', 'studypointakbarnagar2023@gmail.com')
            then 'teacher'::public.user_role else 'student'::public.user_role end,
       coalesce(u.raw_user_meta_data->>'display_name', '')
from auth.users u
on conflict (id) do nothing;

insert into public.students (profile_id, name, join_code)
select p.id,
       case when p.display_name <> '' then p.display_name else 'विद्यार्थी' end,
       'STU-' || upper(substr(md5(p.id::text), 1, 8))
from public.profiles p
where p.role = 'student'
  and not exists (select 1 from public.students s where s.profile_id = p.id)
on conflict (join_code) do nothing;

-- Let a user update own display name (role changes stay admin/SQL only:
-- the check below pins role to its current value via trigger-free approach —
-- simplest safe rule: no client UPDATE policy on profiles at all, so skip).

-- 2) Server-side answer checking ----------------------------------------------
create or replace function public.submit_attempt(
  p_dpp_id uuid, p_question_id uuid, p_given text
)
returns table (correct boolean, answer text, solution_hi text)
language plpgsql security definer set search_path = public as $$
declare
  v_student uuid;
  v_answer text;
  v_solution text;
  v_correct boolean;
begin
  if auth.uid() is null then
    raise exception 'login zaroori hai';
  end if;
  select s.id into v_student from public.students s where s.profile_id = auth.uid();
  if v_student is null then
    raise exception 'student record nahi mila';
  end if;
  -- Question must belong to a PUBLISHED DPP (students cannot probe the bank).
  select q.answer, q.solution_hi into v_answer, v_solution
  from public.questions q
  join public.dpp_questions dq on dq.question_id = q.id
  join public.dpps d on d.id = dq.dpp_id
  where q.id = p_question_id and dq.dpp_id = p_dpp_id and d.published;
  if v_answer is null then
    raise exception 'ye sawal is published DPP me nahi hai';
  end if;
  v_correct := lower(trim(coalesce(p_given, ''))) = lower(trim(v_answer));
  insert into public.attempts (student_id, dpp_id, question_id, given_answer, correct)
  values (v_student, p_dpp_id, p_question_id, coalesce(p_given, ''), v_correct)
  on conflict (student_id, dpp_id, question_id)
  do update set given_answer = excluded.given_answer,
                correct = excluded.correct,
                attempted_at = now();
  return query select v_correct, v_answer, v_solution;
end;
$$;

revoke all on function public.submit_attempt(uuid, uuid, text) from public, anon;
grant execute on function public.submit_attempt(uuid, uuid, text) to authenticated;

-- NOTE: student_questions intentionally stays a definer-style view (owner
-- rights) filtered to published DPPs with NO answer/solution columns.
-- Do NOT set security_invoker: questions RLS is teacher-only, so students
-- would see zero rows, and loosening that policy would expose answers.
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

-- Study Dost chat photo/screenshot: private Storage bucket, guest upload
-- only, teacher read only. (supabase/feedback_images.sql me bhi hai —
-- purane project par wahi ek baar chalana hai.)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('feedback-images', 'feedback-images', false, 2097152,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = 2097152,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "anyone can upload feedback image" on storage.objects;
create policy "anyone can upload feedback image" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'feedback-images');

drop policy if exists "teacher reads feedback image" on storage.objects;
create policy "teacher reads feedback image" on storage.objects
  for select to authenticated
  using (bucket_id = 'feedback-images' and is_teacher());
