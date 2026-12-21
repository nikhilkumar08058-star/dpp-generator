-- DPP Generator — PERMISSION SYSTEM (Manish order, 20 Dec 2026)
-- Run ONCE in Supabase SQL Editor (project darvacyjgrbmfvqcteqk), AFTER
-- schema.sql + schema_patch_auth.sql + fix_questions_grant.sql.
-- Safe to re-run.
--
-- Rules:
--   * Teacher = sirf founder allow-list email (Manish/Aniket Sir account).
--     Signup par teacher banna BAND hai — naya account hamesha student.
--   * Student tabhi andar aayega jab teacher permission de:
--       (a) teacher ka diya JOIN CODE daale, ya
--       (b) teacher website ke "Students" hisse se Approve kare.
--     Bina permission student ko published DPP bhi nahi dikhega.
--   * Guest (bina login) ko database se kuch nahi milta (anon policies band).
--   * Answer key sirf teacher ko (questions table teacher-only hi rahegi).

-- 1) profiles.status: pending / approved / blocked -------------------------
alter table public.profiles
  add column if not exists status text not null default 'pending'
  check (status in ('pending', 'approved', 'blocked'));

-- Founder teacher hamesha approved; baaki sab student pending se shuru
-- (teacher approve karega ya join code dega — purane student bhi).
update public.profiles p
set role = 'teacher', status = 'approved'
from auth.users u
where p.id = u.id
  and lower(u.email) in ('manishsir1221@gmail.com', 'nikhilkumar08058@gmail.com', 'studypointakbarnagar2023@gmail.com');

update public.profiles p
set role = 'student'
from auth.users u
where p.id = u.id
  and lower(u.email) not in ('manishsir1221@gmail.com', 'nikhilkumar08058@gmail.com', 'studypointakbarnagar2023@gmail.com')
  and p.role = 'teacher';

-- 2) Join code setting (teacher hi dekhe/badle) ----------------------------
create table if not exists public.app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
alter table public.app_settings enable row level security;
drop policy if exists "teacher settings" on public.app_settings;
create policy "teacher settings" on public.app_settings
  for all to authenticated
  using (public.is_teacher()) with check (public.is_teacher());
grant select, insert, update, delete on public.app_settings to authenticated;

insert into public.app_settings (key, value)
values ('join_code', 'SP-' || upper(substr(md5(random()::text), 1, 6)))
on conflict (key) do nothing;

-- 3) Helpers ---------------------------------------------------------------
create or replace function public.is_approved_student()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles
                 where id = auth.uid() and role = 'student' and status = 'approved');
$$;
create or replace function public.can_see_published()
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_teacher() or public.is_approved_student();
$$;
grant execute on function public.is_approved_student() to authenticated;
grant execute on function public.can_see_published() to authenticated;

-- 4) Signup: hamesha student + pending (teacher sirf founder email) --------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_role public.user_role := 'student';
  v_status text := 'pending';
  v_name text := coalesce(new.raw_user_meta_data->>'display_name', '');
begin
  if lower(new.email) in ('manishsir1221@gmail.com', 'nikhilkumar08058@gmail.com', 'studypointakbarnagar2023@gmail.com') then
    v_role := 'teacher'; v_status := 'approved';
  end if;
  insert into public.profiles (id, role, display_name, status)
  values (new.id, v_role, v_name, v_status)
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

-- 5) Join code se permission (student khud code daale) ---------------------
create or replace function public.redeem_join_code(p_code text)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_code text; v_ok boolean;
begin
  if auth.uid() is null then raise exception 'login zaroori hai'; end if;
  select value into v_code from public.app_settings where key = 'join_code';
  v_ok := v_code is not null
      and upper(trim(coalesce(p_code, ''))) = upper(trim(v_code));
  if v_ok then
    update public.profiles set status = 'approved'
    where id = auth.uid() and role = 'student' and status <> 'blocked';
    return found;
  end if;
  return false;
end;
$$;
revoke all on function public.redeem_join_code(text) from public, anon;
grant execute on function public.redeem_join_code(text) to authenticated;

-- 6) Teacher approve / block kare ------------------------------------------
create or replace function public.set_student_status(p_profile uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'sirf teacher permission de sakta hai'; end if;
  if p_status not in ('pending', 'approved', 'blocked') then
    raise exception 'galat status';
  end if;
  update public.profiles set status = p_status
  where id = p_profile and role = 'student';
end;
$$;
revoke all on function public.set_student_status(uuid, text) from public, anon;
grant execute on function public.set_student_status(uuid, text) to authenticated;

-- Teacher join code dekhe / badle
create or replace function public.get_join_code()
returns text language plpgsql security definer set search_path = public as $$
declare v_code text;
begin
  if not public.is_teacher() then raise exception 'sirf teacher'; end if;
  select value into v_code from public.app_settings where key = 'join_code';
  return v_code;
end;
$$;
create or replace function public.set_join_code(p_code text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'sirf teacher'; end if;
  if char_length(trim(coalesce(p_code, ''))) < 4 then
    raise exception 'join code kam se kam 4 akshar ka rakho';
  end if;
  insert into public.app_settings (key, value)
  values ('join_code', upper(trim(p_code)))
  on conflict (key) do update set value = excluded.value, updated_at = now();
end;
$$;
revoke all on function public.get_join_code() from public, anon;
revoke all on function public.set_join_code(text) from public, anon;
grant execute on function public.get_join_code() to authenticated;
grant execute on function public.set_join_code(text) to authenticated;

-- 7) RLS kaso: published DPP sirf teacher + approved student ---------------
drop policy if exists "student published dpps" on public.dpps;
create policy "student published dpps" on public.dpps
  for select to authenticated
  using (published and public.can_see_published());

drop policy if exists "student dpp questions" on public.dpp_questions;
create policy "student dpp questions" on public.dpp_questions
  for select to authenticated
  using (public.can_see_published() and exists (
    select 1 from public.dpps d where d.id = dpp_id and d.published));

drop policy if exists "progress readable" on public.teaching_progress;
create policy "progress readable" on public.teaching_progress
  for select to authenticated
  using (public.can_see_published());

-- Attempts: apna record sirf approved student; teacher sab dekhe (purani policy)
drop policy if exists "own attempts" on public.attempts;
create policy "own attempts" on public.attempts
  for all to authenticated
  using (public.is_approved_student() and exists (
    select 1 from public.students s where s.id = student_id and s.profile_id = auth.uid()))
  with check (public.is_approved_student() and exists (
    select 1 from public.students s where s.id = student_id and s.profile_id = auth.uid()));

-- Guest (anon) ko syllabus/record kuch nahi: purani open policies band karo
drop policy if exists "syllabus readable" on public.chapters;
create policy "syllabus readable" on public.chapters
  for select to authenticated using (public.can_see_published());
drop policy if exists "topics readable" on public.topics;
create policy "topics readable" on public.topics
  for select to authenticated using (public.can_see_published());

-- student_questions view: answer kabhi nahi + sirf approved student/teacher
create or replace view public.student_questions as
  select q.id, q.chapter_id, q.topic_id, q.qtype, q.difficulty,
         q.text_hi, q.text_en, q.options
  from public.questions q
  join public.dpp_questions dq on dq.question_id = q.id
  join public.dpps d on d.id = dq.dpp_id
  where d.published and public.can_see_published();
grant select on public.student_questions to authenticated;
revoke select on public.student_questions from anon;

-- 8) submit_attempt: sirf approved student ---------------------------------
create or replace function public.submit_attempt(
  p_dpp_id uuid, p_question_id uuid, p_given text
)
returns table (correct boolean, answer text, solution_hi text)
language plpgsql security definer set search_path = public as $$
declare
  v_student uuid; v_answer text; v_solution text; v_correct boolean;
begin
  if auth.uid() is null then raise exception 'login zaroori hai'; end if;
  if not public.is_approved_student() then
    raise exception 'teacher ki permission baki hai';
  end if;
  select s.id into v_student from public.students s where s.profile_id = auth.uid();
  if v_student is null then raise exception 'student record nahi mila'; end if;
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
                correct = excluded.correct, attempted_at = now();
  return query select v_correct, v_answer, v_solution;
end;
$$;
revoke all on function public.submit_attempt(uuid, uuid, text) from public, anon;
grant execute on function public.submit_attempt(uuid, uuid, text) to authenticated;
