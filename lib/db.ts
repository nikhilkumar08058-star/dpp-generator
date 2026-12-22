import type { SupabaseClient, User } from "@supabase/supabase-js";
import { supabaseBrowser } from "./supabase";
import type { AppState } from "./store";
import { emptyState } from "./store";
import type {
  Attempt, Difficulty, Dpp, DppConfig, ProgressStatus, Question, QuestionStatus,
  Role, ScheduleJob, Student,
} from "./types";

// ---------------------------------------------------------------------------
// Supabase data layer. Active ONLY when NEXT_PUBLIC_SUPABASE_URL +
// NEXT_PUBLIC_SUPABASE_ANON_KEY are present AND a user is signed in.
// Otherwise the app keeps the local demo (localStorage) untouched.
//
// Security model (supabase/schema.sql + schema_patch_auth.sql):
//  - anon key + RLS everywhere; no secret keys in the browser, ever.
//  - Teacher: full question bank / DPPs / progress / jobs / all attempts.
//  - Student: published DPPs + student_questions view (NO answer/solution
//    columns). Answer checking happens server-side in submit_attempt()
//    (security definer RPC) which returns the verdict + solution only AFTER
//    the student submits. The answer key is never sent to a student client
//    before submission.
//  - No-repeat: questions.fingerprint UNIQUE + dpp_questions.question_id
//    UNIQUE in the database, on top of the in-app duplicate checks.
// ---------------------------------------------------------------------------

export type AccessStatus = "approved" | "pending" | "blocked";
export interface SessionInfo {
  user: User;
  role: Role;
  /** student permission: pending = teacher ne abhi permission nahi di */
  status: AccessStatus;
  displayName: string;
  accessToken: string;
}

export const db = (): SupabaseClient | null => supabaseBrowser();
export const dbConfigured = () => db() !== null;

const err = (e: { message: string } | null) => (e ? new Error(e.message) : null);

// --- Auth -------------------------------------------------------------------

/**
 * Signup = hamesha STUDENT (pending). Teacher account signup se nahi banta —
 * teacher sirf founder allow-list email hai (DB trigger). Student ko andar
 * aane ke liye teacher ki permission chahiye: join code ya teacher approval.
 */
export async function signUp(
  email: string, password: string, displayName: string, joinCode = "",
): Promise<{ needsEmailConfirm: boolean; approved: boolean }> {
  const sb = db(); if (!sb) throw new Error("Supabase configured nahi hai");
  const { data, error } = await sb.auth.signUp({
    email, password,
    options: { data: { display_name: displayName } },
  });
  if (error) throw err(error);
  let approved = false;
  if (data.session && joinCode.trim()) {
    try { approved = await redeemJoinCode(joinCode); } catch { approved = false; }
  }
  return { needsEmailConfirm: !data.session, approved };
}

/** Teacher ka diya join code daalo -> permission mil jayegi (sahi code par). */
export async function redeemJoinCode(code: string): Promise<boolean> {
  const sb = db(); if (!sb) throw new Error("Supabase configured nahi hai");
  const { data, error } = await sb.rpc("redeem_join_code", { p_code: code.trim() });
  if (error) throw err(error);
  return Boolean(data);
}

export interface StudentProfile {
  id: string; displayName: string; status: AccessStatus; createdAt: string;
}
/** Teacher: saare student (pending/approved/blocked) list. */
export async function listStudentProfiles(): Promise<StudentProfile[]> {
  const sb = db(); if (!sb) return [];
  const { data, error } = await sb.from("profiles")
    .select("id, display_name, status, created_at")
    .eq("role", "student").order("created_at", { ascending: true });
  if (error) throw err(error);
  return (data ?? []).map((r) => ({
    id: r.id, displayName: r.display_name || "(naam nahi)",
    status: (r.status ?? "pending") as AccessStatus, createdAt: r.created_at,
  }));
}
export async function setStudentStatus(profileId: string, status: AccessStatus) {
  const sb = db(); if (!sb) return;
  const { error } = await sb.rpc("set_student_status",
    { p_profile: profileId, p_status: status });
  if (error) throw err(error);
}
export async function getJoinCode(): Promise<string> {
  const sb = db(); if (!sb) return "";
  const { data, error } = await sb.rpc("get_join_code");
  if (error) throw err(error);
  return String(data ?? "");
}
export async function setJoinCode(code: string) {
  const sb = db(); if (!sb) return;
  const { error } = await sb.rpc("set_join_code", { p_code: code.trim() });
  if (error) throw err(error);
}

export async function signIn(email: string, password: string): Promise<void> {
  const sb = db(); if (!sb) throw new Error("Supabase configured nahi hai");
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw err(error);
}

export async function signOut(): Promise<void> {
  const sb = db(); if (sb) await sb.auth.signOut();
}

export async function currentSession(): Promise<SessionInfo | null> {
  const sb = db(); if (!sb) return null;
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data: { session: authSession } } = await sb.auth.getSession();
  let role: Role = "student";
  let status: AccessStatus = "pending";
  let displayName = (user.user_metadata?.display_name as string) || "";
  const { data: profile } = await sb
    .from("profiles").select("role, display_name, status").eq("id", user.id).maybeSingle();
  if (profile) {
    role = profile.role as Role;
    status = (profile.status ?? (role === "teacher" ? "approved" : "pending")) as AccessStatus;
    if (profile.display_name && !String(profile.display_name).includes("@")) displayName = profile.display_name;
  }
  // Profile na mile / permission SQL na chala ho: safe default student+pending,
  // kabhi teacher nahi. Teacher hamesha approved mana jayega.
  if (role === "teacher") status = "approved";
  return { user, role, status, displayName, accessToken: authSession?.access_token ?? "" };
}

export function onAuthChange(cb: () => void): () => void {
  const sb = db(); if (!sb) return () => {};
  const { data } = sb.auth.onAuthStateChange(() => cb());
  return () => data.subscription.unsubscribe();
}

// --- Row mapping --------------------------------------------------------------

type Row = Record<string, any>;

const qFromRow = (r: Row, usedIn: string[] = []): Question => ({
  id: r.id, chapterId: r.chapter_id, topicId: r.topic_id, layer: r.layer,
  type: r.qtype, difficulty: r.difficulty as Difficulty,
  textHi: r.text_hi, textEn: r.text_en ?? "",
  options: Array.isArray(r.options) ? r.options : undefined,
  answer: r.answer ?? "", solutionHi: r.solution_hi ?? "",
  status: (r.status ?? "used") as QuestionStatus, source: r.source ?? "template",
  fingerprint: r.fingerprint ?? "", structuralKey: r.structural_key ?? "",
  validation: r.validation?.checks ? r.validation : { passed: true, checks: [], checkedAt: r.created_at ?? "" },
  createdAt: r.created_at ?? new Date().toISOString(), usedInDppIds: usedIn,
});

const qToRow = (q: Question, userId: string): Row => ({
  chapter_id: q.chapterId, topic_id: q.topicId, layer: q.layer, qtype: q.type,
  difficulty: q.difficulty, text_hi: q.textHi, text_en: q.textEn,
  options: q.options ?? null, answer: q.answer, solution_hi: q.solutionHi,
  status: q.status, source: q.source, fingerprint: q.fingerprint,
  structural_key: q.structuralKey, validation: q.validation, created_by: userId,
});

// --- Load whole app state from Supabase (shape mirrors local demo) -----------

export async function loadRemoteState(session: SessionInfo): Promise<AppState> {
  const sb = db(); if (!sb) return emptyState;
  const isTeacher = session.role === "teacher";
  const state: AppState = structuredClone(emptyState);
  // Permission bina student ko kuch nahi: DPP/record load hi nahi hoga.
  if (!isTeacher && session.status !== "approved") return state;

  const progress = await sb.from("teaching_progress").select("topic_id, status");
  if (progress.error) throw err(progress.error);
  for (const r of progress.data ?? []) state.progress[r.topic_id] = r.status as ProgressStatus;

  const dpps = await sb.from("dpps").select("*").order("created_at", { ascending: true });
  if (dpps.error) throw err(dpps.error);
  const links = await sb.from("dpp_questions").select("dpp_id, question_id, position")
    .order("position", { ascending: true });
  if (links.error) throw err(links.error);
  const byDpp = new Map<string, string[]>();
  const usedIn = new Map<string, string[]>();
  for (const l of links.data ?? []) {
    byDpp.set(l.dpp_id, [...(byDpp.get(l.dpp_id) ?? []), l.question_id]);
    usedIn.set(l.question_id, [...(usedIn.get(l.question_id) ?? []), l.dpp_id]);
  }
  state.dpps = (dpps.data ?? []).map((r): Dpp => ({
    id: r.id, title: r.title, type: r.dtype, chapterIds: r.chapter_ids ?? [],
    topicIds: r.topic_ids ?? [], questionIds: byDpp.get(r.id) ?? [],
    scheduledFor: r.scheduled_for, published: r.published,
    createdAt: r.created_at, config: r.config as DppConfig,
  }));

  if (isTeacher) {
    const bank = await sb.from("questions").select("*").order("created_at", { ascending: true });
    if (bank.error) throw err(bank.error);
    state.bank = (bank.data ?? []).map((r) => qFromRow(r, usedIn.get(r.id) ?? []));
    const jobs = await sb.from("schedule_jobs").select("*").order("run_at", { ascending: true });
    if (!jobs.error) state.jobs = (jobs.data ?? []).map((r): ScheduleJob => ({
      id: r.id, days: r.days, type: r.dtype, chapterIds: r.chapter_ids ?? [],
      config: r.config as DppConfig, status: r.status, runAt: r.run_at, note: r.note ?? "",
    }));
    const students = await sb.from("students").select("id, name, join_code");
    if (!students.error) state.students = (students.data ?? []).map(
      (r): Student => ({ id: r.id, name: r.name, joinCode: r.join_code }));
  } else {
    // Student: published questions WITHOUT answers (student_questions view).
    const qs = await sb.from("student_questions").select("*");
    if (qs.error) throw err(qs.error);
    state.bank = (qs.data ?? []).map((r) => qFromRow(r, usedIn.get(r.id) ?? []));
    const me = await sb.from("students").select("id, name, join_code")
      .eq("profile_id", session.user.id).maybeSingle();
    if (me.data) state.students = [{ id: me.data.id, name: me.data.name, joinCode: me.data.join_code }];
  }

  const attempts = await sb.from("attempts").select("*").order("attempted_at", { ascending: true });
  if (!attempts.error) state.attempts = (attempts.data ?? []).map((r): Attempt => ({
    id: r.id, studentId: r.student_id, dppId: r.dpp_id, questionId: r.question_id,
    givenAnswer: r.given_answer, correct: r.correct, attemptedAt: r.attempted_at,
  }));
  return state;
}

// --- Writes (teacher) ----------------------------------------------------------

export async function setProgress(topicId: string, status: ProgressStatus, userId: string) {
  const sb = db(); if (!sb) return;
  const { error } = await sb.from("teaching_progress").upsert(
    { topic_id: topicId, status, updated_by: userId, updated_at: new Date().toISOString() },
    { onConflict: "topic_id" });
  if (error) throw err(error);
}

export async function setQuestionStatus(questionId: string, status: QuestionStatus) {
  const sb = db(); if (!sb) return;
  const { error } = await sb.from("questions").update({ status }).eq("id", questionId);
  if (error) throw err(error);
}

/**
 * Save a freshly generated DPP + its questions.
 * Questions whose fingerprint already exists are skipped (DB-level exact
 * duplicate guard) and excluded from the DPP — never silently reused.
 * Returns the saved DPP (with real DB ids) and the saved questions, or
 * dpp=null when no approved question could be saved (insufficient inventory).
 */
export async function saveGeneratedDpp(args: {
  fresh: Question[]; title: string; type: Dpp["type"]; chapterIds: string[];
  topicIds?: string[]; config: DppConfig; userId: string;
}): Promise<{ dpp: Dpp | null; savedQuestions: Question[]; skippedDuplicates: number }> {
  const sb = db(); if (!sb) throw new Error("Supabase configured nahi hai");
  const approvedLocalIds = new Set(args.fresh.filter((q) => q.status === "approved").map((q) => q.id));

  // Insert all fresh questions (approved + quarantined) into the permanent bank.
  const inserted: Question[] = [];
  let skipped = 0;
  for (const q of args.fresh) {
    const { data, error } = await sb.from("questions")
      .insert(qToRow(q, args.userId)).select("*").single();
    if (error) {
      if ((error as any).code === "23505") { skipped++; continue; } // fingerprint duplicate
      throw err(error);
    }
    inserted.push({ ...qFromRow(data), validation: q.validation });
    // Remember which local approved questions survived, by fingerprint.
    if (approvedLocalIds.has(q.id)) (inserted[inserted.length - 1] as any)._approved = true;
  }
  const approved = inserted.filter((q) => (q as any)._approved);
  if (!approved.length) return { dpp: null, savedQuestions: inserted, skippedDuplicates: skipped };

  const { data: dppRow, error: dppErr } = await sb.from("dpps").insert({
    title: args.title, dtype: args.type, chapter_ids: args.chapterIds, topic_ids: args.topicIds ?? [],
    config: args.config, scheduled_for: new Date().toISOString().slice(0, 10),
    published: false, created_by: args.userId,
  }).select("*").single();
  if (dppErr) throw err(dppErr);

  const linkRows = approved.map((q, i) => ({ dpp_id: dppRow.id, question_id: q.id, position: i + 1 }));
  const { error: linkErr } = await sb.from("dpp_questions").insert(linkRows);
  if (linkErr) throw err(linkErr); // question_id UNIQUE = no-repeat, forever

  // Mark used + append-only usage history (never deleted).
  await sb.from("questions").update({ status: "used" }).in("id", approved.map((q) => q.id));
  await sb.from("question_usage").insert(
    approved.map((q) => ({ question_id: q.id, dpp_id: dppRow.id, event: "used_in_dpp" })));

  const dpp: Dpp = {
    id: dppRow.id, title: dppRow.title, type: dppRow.dtype,
    chapterIds: dppRow.chapter_ids ?? [], topicIds: dppRow.topic_ids ?? args.topicIds ?? [],
    questionIds: approved.map((q) => q.id), scheduledFor: dppRow.scheduled_for,
    published: false, createdAt: dppRow.created_at, config: args.config,
  };
  const savedQuestions = inserted.map((q) => approved.some((a) => a.id === q.id)
    ? { ...q, status: "used" as QuestionStatus, usedInDppIds: [dpp.id] } : q);
  return { dpp, savedQuestions, skippedDuplicates: skipped };
}

export async function setDppPublished(dppId: string, published: boolean) {
  const sb = db(); if (!sb) return;
  const { error } = await sb.from("dpps").update({ published }).eq("id", dppId);
  if (error) throw err(error);
}

export async function saveScheduleJobs(jobs: ScheduleJob[]) {
  const sb = db(); if (!sb) return;
  const { error } = await sb.from("schedule_jobs").insert(jobs.map((j) => ({
    days: j.days, dtype: j.type, chapter_ids: j.chapterIds, config: j.config,
    status: j.status, run_at: j.runAt, note: j.note,
  })));
  if (error) throw err(error);
}

// --- Student practice (server-side checking) -----------------------------------

export interface CheckResult { correct: boolean; answer: string; solutionHi: string }

/**
 * Submit one answer. The submit_attempt RPC (schema patch) checks it against
 * the real answer inside the database, records the attempt, and only then
 * returns verdict + answer + solution. If the patch RPC is missing, this
 * throws a clear Hindi message instead of leaking answers to the client.
 */
export async function submitAttempt(
  dppId: string, questionId: string, givenAnswer: string,
): Promise<CheckResult> {
  const sb = db(); if (!sb) throw new Error("Supabase configured nahi hai");
  const { data, error } = await sb.rpc("submit_attempt", {
    p_dpp_id: dppId, p_question_id: questionId, p_given: givenAnswer,
  });
  if (error) {
    if (/submit_attempt|function/i.test(error.message))
      throw new Error("Answer checking is not connected in the database yet — schema_patch_auth.sql still needs to run.");
    throw err(error);
  }
  const row = Array.isArray(data) ? data[0] : data;
  return { correct: Boolean(row?.correct), answer: row?.answer ?? "", solutionHi: row?.solution_hi ?? "" };
}

// --- Teacher login + data sync (Manish order 21 Dec 2026) -------------------
// Sirf ek teacher account. Database trigger sirf pehle se tay teacher
// email ko teacher banata hai; dusra account sync nahi kar payega aur
// student option bilkul nahi hai. Login na ho to website/DPP pehle jaisa
// khula chalega — sync sirf record ko phone/laptop par ek rakhta hai.
import { isPredeterminedTeacherEmail, parseSnapshot,
  type TeacherSnapshot } from "./teacherSync";

export interface TeacherSession {
  userId: string;
  email: string;
  accessToken: string;
}

const TEACHER_SYNC_KEY = "teacher_sync_v1";

async function teacherProfile(user: User): Promise<TeacherSession | null> {
  // Ek teacher pakka: tay email ke alawa koi account teacher
  // session nahi payega, chahe database me uska role teacher
  // pada ho — record dusra email dekhe/badle, ye band hai.
  if (!isPredeterminedTeacherEmail(user.email)) return null;
  const sb = db(); if (!sb) return null;
  const { data: profile, error } = await sb
    .from("profiles").select("role, status").eq("id", user.id).maybeSingle();
  if (error) throw err(error);
  if (!profile || profile.role !== "teacher") return null;
  const { data: { session } } = await sb.auth.getSession();
  return {
    userId: user.id,
    email: user.email ?? "",
    accessToken: session?.access_token ?? "",
  };
}

export async function currentTeacherSession(): Promise<TeacherSession | null> {
  const sb = db(); if (!sb) return null;
  const { data: { user }, error } = await sb.auth.getUser();
  if (error || !user) return null;
  return teacherProfile(user);
}

export async function signInTeacher(email: string, password: string): Promise<TeacherSession> {
  if (!isPredeterminedTeacherEmail(email))
    throw new Error("Ye teacher account nahi hai. Sirf tay teacher email se login karo.");
  const sb = db(); if (!sb) throw new Error("Login abhi connected nahi hai");
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw err(error);
  const teacher = data.user ? await teacherProfile(data.user) : null;
  if (!teacher) {
    await sb.auth.signOut();
    throw new Error("Ye teacher account nahi hai. Sirf tay teacher email se login karo.");
  }
  return teacher;
}

export async function signUpTeacher(
  email: string,
  password: string,
): Promise<{ teacher: TeacherSession | null; needsEmailConfirm: boolean }> {
  if (!isPredeterminedTeacherEmail(email))
    throw new Error("Ye teacher account nahi bana. Sirf tay teacher email se account banao.");
  const sb = db(); if (!sb) throw new Error("Login abhi connected nahi hai");
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: "Aniket Sir" },
      emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
    },
  });
  if (error) throw err(error);
  if (!data.session || !data.user)
    return { teacher: null, needsEmailConfirm: true };
  const teacher = await teacherProfile(data.user);
  if (!teacher) {
    await sb.auth.signOut();
    throw new Error("Ye teacher account nahi bana. Sirf tay teacher email se account banao.");
  }
  return { teacher, needsEmailConfirm: false };
}

export async function signOutTeacher(): Promise<void> {
  const sb = db();
  if (sb) await sb.auth.signOut();
}

export async function sendTeacherPasswordReset(email: string): Promise<void> {
  if (!isPredeterminedTeacherEmail(email))
    throw new Error("Password badalne ka link sirf tay teacher email par jayega.");
  const sb = db(); if (!sb) throw new Error("Login abhi connected nahi hai");
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
  });
  if (error) throw err(error);
}

export async function updateTeacherPassword(password: string): Promise<TeacherSession> {
  const sb = db(); if (!sb) throw new Error("Login abhi connected nahi hai");
  const { data, error } = await sb.auth.updateUser({ password });
  if (error) throw err(error);
  const teacher = data.user ? await teacherProfile(data.user) : null;
  if (!teacher) {
    await sb.auth.signOut();
    throw new Error("Ye teacher account nahi hai.");
  }
  return teacher;
}

export function onTeacherAuthChange(
  cb: (event: string) => void,
): () => void {
  const sb = db(); if (!sb) return () => {};
  const { data } = sb.auth.onAuthStateChange((event) => cb(event));
  return () => data.subscription.unsubscribe();
}

/** Server par rakha teacher record padho. app_settings teacher-only hai
 *  (RLS), isliye dusra account ise padh/badal nahi sakta. */
export async function fetchTeacherSnapshot(): Promise<TeacherSnapshot | null> {
  const sb = db(); if (!sb) throw new Error("Login abhi connected nahi hai");
  const { data, error } = await sb.from("app_settings")
    .select("value, updated_at").eq("key", TEACHER_SYNC_KEY).maybeSingle();
  if (error) throw err(error);
  if (!data?.value) return null;
  const snapshot = parseSnapshot(data.value);
  if (!snapshot) throw new Error("Server record padha nahi gaya");
  return snapshot;
}

export async function pushTeacherSnapshot(snapshot: TeacherSnapshot): Promise<void> {
  const sb = db(); if (!sb) throw new Error("Login abhi connected nahi hai");
  const { error } = await sb.from("app_settings").upsert({
    key: TEACHER_SYNC_KEY,
    value: JSON.stringify(snapshot),
    updated_at: new Date().toISOString(),
  }, { onConflict: "key" });
  if (error) throw err(error);
}
