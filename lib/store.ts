import type { Attempt, Dpp, ProgressStatus, Question, ScheduleJob, Student } from "./types";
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
    // Older/slim saves may lack validation detail — restore a safe default
    // so bank/history screens never crash on a missing field.
    parsed.bank = (parsed.bank ?? []).map((q) => ({
      ...q,
      validation: q.validation?.checks ? q.validation
        : { passed: q.status !== "quarantined", checks: [], checkedAt: q.createdAt ?? "" },
      usedInDppIds: q.usedInDppIds ?? [],
    }));
    parsed.dpps = parsed.dpps ?? [];
    return parsed;
  } catch { return emptyState; }
}
export function saveState(s: AppState) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); return; } catch { /* quota: retry slim */ }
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
  } catch { /* storage full/blocked — login saves permanently in Supabase */ }
}
export const uid = (p: string) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
