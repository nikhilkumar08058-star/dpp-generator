# Capability, Risks & Founder Decisions — DPP Generator

Blueprint §9 (capability assessment) + §11 reporting format. Date: 19 Dec 2026.

## PROJECT STATUS
- Overall status: Production codebase built and build-verified; NOT deployed.
  No accounts created, no money spent, no real student data used.
- Current phase: Phase 3–5 of blueprint workflow (execution plan + build + test).
  Phase 6 (release) waits for founder approval + his Supabase/hosting accounts.
- Verified progress: see COMPLETED.

## COMPLETED (VERIFIED)
- Next.js 14 + TypeScript + Tailwind app, PWA manifest + icons, mobile-first.
- Brand design from Study Point poster: deep navy (#0A2E6E/#0B3D91 gradient),
  gold #FFD93D, white/light background; STUDY POINT white bold + AKBARNAGAR
  letterspaced gold header; all colours in `lib/theme.ts` (board/logo photo pending).
- Teacher/Student roles in UI; Supabase Auth + RLS design in schema (students
  cannot read answer keys/bank — `student_questions` view has no answer columns).
- Bihar Board 15 chapters + topics, NCERT number mapping, enrichment labelled
  separately, non-common-core topics (Euclid, Constructions, frustum, ogive…)
  excluded by default until official BSEB 2027–28 syllabus confirms.
- Teaching progress 5 statuses, teacher-only completion, never date-inferred.
- Topic/Revision/Mixed DPP; custom count (default 30 solve-with-pen Hindi,
  MCQ off by default, optional); 5 difficulty levels with % distribution.
- Permanent Question Bank lifecycle + usage history (never deleted in UI or schema).
- Duplicate checks: exact fingerprint (DB unique), structural, semantic
  (in-app token-cosine; pgvector column + `match_questions` RPC in schema).
  No-repeat enforced in app and DB (`dpp_questions.question_id` UNIQUE).
  Insufficient inventory => clear Hindi message, never silent reuse.
- Validation pipeline: syllabus scope, layer separation, common-core, answer,
  solution, MCQ options, math check, duplicate — auto-approve only if all pass,
  else quarantine for teacher.
- Built-in verified template generator (answers computed by code) — works with
  no API key. Gemini integration point (env var, server-only) with same pipeline.
- SymPy verification service stub (`services/sympy_verify.py`) + in-app check.
- Scheduling 7/30/custom days + on-demand buffer; `/api/schedule` cron endpoint
  protected by CRON_SECRET; production jobs live in `schedule_jobs` table.
- Print paper (STUDY POINT AKBARNAGAR header only, 13pt, A4) + separate answer key.
- Student online practice, instant checking with solutions, chapter analytics,
  weak-chapter flag below 40%.
- Hindi-first UI with English toggle. `.env.example` only — no secrets in code.
- Seed SQL generated from the same syllabus source (15 chapters, 52 topics).

## IN PROGRESS / NOT YET (ASSUMPTION-labelled where relevant)
- Supabase wiring of the UI: schema/RLS/seed ready and client helper present;
  UI currently persists to localStorage (demo mode) until founder creates
  Supabase project and env vars are set. ASSUMPTION: founder will create accounts.
- Student login/join flow in production depends on Supabase Auth setup (README step 3).
- Embedding generation for pgvector column needs an embedding API choice
  (Gemini embeddings or other) — column + RPC ready, filler job not wired.
- PDF export is browser print-to-PDF (A4 CSS). Dedicated server PDF renderer
  can be added later if print quality demands it.

## BLOCKERS
- Founder accounts needed: Supabase (database/auth) + Vercel or Netlify (hosting).
  Why it matters: without them there is no public link and students cannot log
  in from their own phones; demo data lives in one browser.
  What is needed: founder creates free accounts (README steps), sets env vars
  in hosting dashboard. Passwords/keys must never be shared in chat.
- Official BSEB 2027–28 syllabus unconfirmed (common-core rule covers this).

## RISKS
- Template question ceiling: correct/varied but hardest HOTS needs new patterns
  over time. Likelihood high, impact medium. Mitigation: Gemini optional,
  teacher-added patterns, quarantine review.
- Semantic duplicate detection is not perfect (no system is). Mitigation:
  conservative thresholds + quarantine + DB unique fingerprint + no-repeat table.
- Free-tier limits (Supabase/Vercel) may bite at scale; costs must be explained
  and approved before any paid upgrade (blueprint Level 2/3).
- Student personal data: keep minimal, RLS on, no external AI copying.

## FOUNDER DECISIONS NEEDED
1. Create Supabase + hosting accounts and deploy? (README has exact steps.)
2. Gemini key now or later? (App works without it; key may cost money.)
3. Confirm non-common-core topics stay off until BSEB 2027–28 syllabus?
4. Board/logo photo for exact brand colours (theme file ready to update).

## NEXT RECOMMENDED ACTION
Founder creates free Supabase project, runs schema.sql + seed.sql, then deploys
to Vercel with env vars (README steps 1–2). Then teacher account + first real DPP test.
