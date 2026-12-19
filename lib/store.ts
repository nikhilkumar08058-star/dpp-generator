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
  try { const raw = localStorage.getItem(KEY); return raw ? { ...emptyState, ...JSON.parse(raw) } : emptyState; }
  catch { return emptyState; }
}
export function saveState(s: AppState) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full/blocked */ } }
export const uid = (p: string) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
