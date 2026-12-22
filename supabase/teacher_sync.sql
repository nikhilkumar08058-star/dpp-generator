-- DPP Generator — Teacher login data sync (Manish order 21 Dec 2026)
-- Run ONCE in Supabase SQL Editor if app_settings table/policy is missing.
-- Safe to re-run.
--
-- Sirf ek teacher account sync karega. Database trigger sirf pehle se
-- tay teacher email ko teacher banata hai. Student option nahi hai.
-- Bina login website/DPP khula chalega; login sirf record sync ke liye hai.
-- Teacher record app_settings ki ek teacher-only row me bachta hai:
-- key = 'teacher_sync_v1'. Dusra account use padh/badal nahi sakta.

create table if not exists public.app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;

drop policy if exists "teacher settings" on public.app_settings;
-- Ek teacher pakka (Batch A): record sirf tay teacher email hi
-- padhe/badle — dusra account teacher role par ho tab bhi nahi.
create policy "teacher settings" on public.app_settings
  for all to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', ''))
    = 'studypointakbarnagar2023@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', ''))
    = 'studypointakbarnagar2023@gmail.com');

grant select, insert, update, delete on public.app_settings to authenticated;
revoke all on public.app_settings from anon;

-- Ek teacher niyam (Batch A): sirf studypointakbarnagar2023@gmail.com
-- ko hi teacher role milega. Dusra koi email teacher nahi banega.
alter table public.profiles
  add column if not exists status text not null default 'pending'
  check (status in ('pending', 'approved', 'blocked'));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_role public.user_role := 'student';
  v_status text := 'pending';
  v_name text := coalesce(new.raw_user_meta_data->>'display_name', '');
begin
  if lower(new.email) = 'studypointakbarnagar2023@gmail.com' then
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

-- Agar is email ka account pehle se bana hai to use bhi teacher kar do.
insert into public.profiles (id, role, display_name, status)
select u.id, 'teacher'::public.user_role,
       coalesce(u.raw_user_meta_data->>'display_name', ''), 'approved'
from auth.users u
where lower(u.email) = 'studypointakbarnagar2023@gmail.com'
on conflict (id) do update set role = 'teacher', status = 'approved';
