-- DPP Generator — ROOT FIX: "permission denied for table questions"
-- Run ONCE in Supabase SQL Editor (project darvacyjgrbmfvqcteqk). Safe to re-run.
--
-- Wajah: schema.sql me RLS policies thi, lekin table-level GRANTs nahi the.
-- Postgres me pehle GRANT chahiye, phir RLS policy row allow karti hai.
-- Bina grant ke logged-in teacher ko bhi "permission denied for table ..."
-- milta tha aur DPP record save ruk jata tha.
--
-- Security barkarar: GRANT sirf darwaza hai, RLS policy hi faisla karti hai
-- kaun si row milegi. questions table par sirf teacher policy hai, isliye
-- student/anon ko answer key kabhi nahi milegi.

grant usage on schema public to anon, authenticated;

-- Syllabus sabko padhne ke liye (RLS: readable policies)
grant select on public.chapters, public.topics, public.teaching_progress
  to anon, authenticated;

-- Logged-in user: table access, row-level faisla RLS policies karengi
grant select on public.profiles to authenticated;
grant select, insert, update, delete on
  public.questions,
  public.dpps,
  public.dpp_questions,
  public.teaching_progress,
  public.students,
  public.attempts,
  public.schedule_jobs
  to authenticated;
grant select, insert on public.question_usage, public.audit_log
  to authenticated;
grant select on public.student_questions to authenticated;

-- Feedback (guest bhej sakta hai, teacher padh sakta hai)
grant insert on public.feedback to anon, authenticated;
grant select on public.feedback to authenticated;

-- Identity sequences (question_usage / audit_log insert ke liye)
grant usage, select on all sequences in schema public to authenticated;

-- Helper function RLS policies me use hota hai
grant execute on function public.is_teacher() to anon, authenticated;

-- Policies pakki karo (agar koi purani run me chhoot gayi ho).
-- Teacher: pura bank/DPP; student: sirf published DPP, answer kabhi nahi.
alter table public.questions enable row level security;
alter table public.dpps enable row level security;
alter table public.dpp_questions enable row level security;
alter table public.question_usage enable row level security;

drop policy if exists "teacher full bank" on public.questions;
create policy "teacher full bank" on public.questions
  for all to authenticated
  using (is_teacher()) with check (is_teacher());

drop policy if exists "teacher dpps" on public.dpps;
create policy "teacher dpps" on public.dpps
  for all to authenticated
  using (is_teacher()) with check (is_teacher());

drop policy if exists "student published dpps" on public.dpps;
create policy "student published dpps" on public.dpps
  for select to authenticated
  using (published);

drop policy if exists "teacher dpp questions" on public.dpp_questions;
create policy "teacher dpp questions" on public.dpp_questions
  for all to authenticated
  using (is_teacher()) with check (is_teacher());

drop policy if exists "student dpp questions" on public.dpp_questions;
create policy "student dpp questions" on public.dpp_questions
  for select to authenticated
  using (exists (select 1 from public.dpps d
                 where d.id = dpp_id and d.published));

-- question_usage: teacher padhe + likhe (pehle sirf select policy thi,
-- insert RLS se ruk sakta tha)
drop policy if exists "teacher usage" on public.question_usage;
create policy "teacher usage" on public.question_usage
  for all to authenticated
  using (is_teacher()) with check (is_teacher());

-- Founder emails hamesha teacher (agar profile student reh gaya ho)
update public.profiles p set role = 'teacher'
from auth.users u
where p.id = u.id
  and lower(u.email) in ('manishsir1221@gmail.com', 'nikhilkumar08058@gmail.com', 'studypointakbarnagar2023@gmail.com');
