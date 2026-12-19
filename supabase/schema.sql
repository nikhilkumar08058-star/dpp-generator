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
