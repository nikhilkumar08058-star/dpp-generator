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
create policy "teacher settings" on public.app_settings
  for all to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

grant select, insert, update, delete on public.app_settings to authenticated;
revoke all on public.app_settings from anon;
