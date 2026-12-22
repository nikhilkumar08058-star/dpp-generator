import { DEFAULT_CONFIG, type Attempt, type Dpp, type ProgressStatus, type Question, type ScheduleJob, type Student } from "./types";
const DEFAULT_FALLBACK_CONFIG = DEFAULT_CONFIG;
// Local demo store (localStorage). Production persistence = Supabase tables in
// supabase/schema.sql; the shapes here mirror those tables 1:1 so migration is direct.
// Question usage history is NEVER deleted here either — status changes only.
export interface AppState {
  progress: Record<string, ProgressStatus>; // topicId -> status (teacher-only completion)
  bank: Question[]; dpps: Dpp[]; attempts: Attempt[]; students: Student[]; jobs: ScheduleJob[];
}
export const emptyState: AppState = { progress: {}, bank: [], dpps: [], attempts: [], students: [], jobs: [] };
const KEY = "dpp-generator-state-v1";
export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState;
    const parsed = { ...emptyState, ...JSON.parse(raw) } as AppState;
    // Kharab/adhura record page crash na kare (Application error,
    // Manish 22 Dec): jo hissa sahi shape me hai wahi rakho, baaki
    // khaali — sahi record kabhi nahi mitta.
    const arr = <T,>(v: unknown): T[] => Array.isArray(v) ? v as T[] : [];
    parsed.progress = parsed.progress && typeof parsed.progress === "object"
      && !Array.isArray(parsed.progress) ? parsed.progress : {};
    // Older/slim saves may lack validation detail — restore a safe default
    // so bank/history screens never crash on a missing field.
    parsed.bank = arr<Question>(parsed.bank)
      .filter((q) => q && typeof q === "object" && typeof q.id === "string")
      .map((q) => ({
        ...q,
        textHi: q.textHi ?? "", textEn: q.textEn ?? "",
        answer: q.answer ?? "", solutionHi: q.solutionHi ?? "",
        chapterId: q.chapterId ?? "", topicId: q.topicId ?? "",
        validation: q.validation?.checks ? q.validation
          : { passed: q.status !== "quarantined", checks: [], checkedAt: q.createdAt ?? "" },
        usedInDppIds: arr<string>(q.usedInDppIds),
      }));
    parsed.dpps = arr<Dpp>(parsed.dpps)
      .filter((d) => d && typeof d === "object" && typeof d.id === "string")
      .map((d) => ({ ...d, title: d.title ?? "", chapterIds: arr<string>(d.chapterIds),
        topicIds: arr<string>(d.topicIds), questionIds: arr<string>(d.questionIds),
        config: d.config && typeof d.config === "object" ? d.config : { ...DEFAULT_FALLBACK_CONFIG } }));
    parsed.attempts = arr(parsed.attempts);
    parsed.students = arr(parsed.students);
    parsed.jobs = arr(parsed.jobs);
    return parsed;
  } catch { return emptyState; }
}
/** Save fail ho to chup mat raho (Batch 4, Problem 32): caller ko
 *  sach batao, taaki teacher ko saaf pata chale record save nahi hua. */
export function safeSetItem(
  storage: Pick<Storage, "setItem">, key: string, value: string,
): boolean {
  try { storage.setItem(key, value); return true; } catch { return false; }
}

export type SaveStateResult = "full" | "slim" | "failed";
export function saveState(s: AppState): SaveStateResult {
  try { localStorage.setItem(KEY, JSON.stringify(s)); return "full"; }
  catch { /* quota: retry slim */ }
  try {
    // Slim retry: validation check details are the bulkiest part of a year
    // bank. Dropping them keeps questions/DPP history (the record that
    // matters for no-repeat + re-download) instead of losing everything.
    const slim: AppState = {
      ...s,
      bank: s.bank.map((q) => ({
        ...q, textEn: "",
        validation: { passed: q.validation?.passed ?? true, checks: [], checkedAt: q.validation?.checkedAt ?? "" },
      })),
    };
    localStorage.setItem(KEY, JSON.stringify(slim));
    return "slim";
  } catch { return "failed"; }
}
export const uid = (p: string) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
