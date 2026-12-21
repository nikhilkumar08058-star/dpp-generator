-- DPP Generator — auth patch. Run ONCE in Supabase SQL Editor AFTER schema.sql
-- (project darvacyjgrbmfvqcteqk already has schema+seed; this adds only the
-- missing auth pieces). Safe to re-run: policies/triggers are dropped first.
--
-- Why: base schema had profiles/students SELECT policies only, so the browser
-- could not create a profile/student row, and students had no safe way to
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
