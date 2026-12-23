-- DPP Generator — Study Dost chat photo/screenshot. Run ONCE in Supabase
-- SQL Editor (project darvacyjgrbmfvqcteqk), feedback.sql ke BAAD.
-- Safe to re-run.
--
-- Chat me user photo/screenshot bhej sakta hai (ChatGPT jaise). Photo
-- private Storage bucket `feedback-images` me jati hai; feedback table ke
-- summary me uska path likha rehta hai (jaise
-- "Photo: feedback-images/2026-12-19/....jpg").
-- Guest (bina login) sirf UPLOAD kar sakta hai; photo DEKH sirf logged-in
-- teacher (Manish) sakta hai. Photo sirf problem samajhne ke liye hai.

-- Private bucket, max 2 MB (website photo ko compress karke ~1280px JPEG
-- bhejti hai), sirf image type.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('feedback-images', 'feedback-images', false, 2097152,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = 2097152,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Upload: guest (anon) aur logged-in dono, sirf is bucket me.
drop policy if exists "anyone can upload feedback image" on storage.objects;
create policy "anyone can upload feedback image" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'feedback-images');

-- Dekhna: sirf teacher (is_teacher() schema.sql se aata hai).
drop policy if exists "teacher reads feedback image" on storage.objects;
create policy "teacher reads feedback image" on storage.objects
  for select to authenticated
  using (bucket_id = 'feedback-images' and is_teacher());

-- Manish niyam (23 Dec 2026): Teaching PDF/photo file save nahi
-- hogi, sirf shabd-figure bank me rahenge. Purani rakhi file tabhi
-- hatayi jayegi jab sawal-figure pakka nikal chuka ho aur backup
-- le liya gaya ho. Iske liye teacher ko delete ki ijazat:
drop policy if exists "teacher deletes feedback image" on storage.objects;
create policy "teacher deletes feedback image" on storage.objects
  for delete to authenticated
  using (bucket_id = 'feedback-images' and is_teacher());
