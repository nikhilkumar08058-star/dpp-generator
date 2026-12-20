// Session (Manish order 20 Dec 2026):
// Teacher session ka naam khud set karega (jaise 2026-27), box khaali
// aayega — Ren apne se kuch nahi bharega. Session reset par poora system
// naya: DPP/Test/chapter number 1 se, sawal repeat wala record saaf
// (naye session me wahi sawal phir aa sakta hai, session ke andar kabhi
// repeat nahi), Teaching ke status saaf. Par Teaching ke chapter/
// sub-topic ke NAAM aur bank ke sawal bache rahenge — dobara add/photo
// bhejne ki zaroorat nahi. Reset saari class par ek saath (ek institute
// session), numbering class-wise alag chalti rahegi.
import type { AppState } from "./store";
import type { Dpp, Question } from "./types";

export const SESSION_KEY = "dpp-session-v1";
export const TEACHING_KEY = "dpp-teaching-my-topics-v1";
export const GET_PLAN_KEY = "dpp-get-percentage-v7";
// Pehle session ka id: purane (bina sessionId wale) paper isi me gine
// jayenge, taaki session option aane se purani numbering na toote.
export const INITIAL_SESSION_ID = "initial";

export interface SessionInfoLocal {
  id: string;
  name: string; // teacher khud likhega; khaali = paper par kuch nahi chhapega
}

export const newSessionId = () =>
  `session-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function loadSession(): SessionInfoLocal {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const x = JSON.parse(raw) as Partial<SessionInfoLocal>;
      if (x && typeof x.id === "string" && x.id)
        return { id: x.id, name: typeof x.name === "string" ? x.name : "" };
    }
  } catch { /* kharab record ho to pehla session */ }
  return { id: INITIAL_SESSION_ID, name: "" };
}

export function saveSession(s: SessionInfoLocal) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch { /* quota */ }
}

/** Ye paper abhi wale session ka hai? Purane bina-id wale paper sirf
 *  pehle session me gine jayenge; reset ke baad woh numbering se bahar. */
export const isCurrentSessionDpp = (d: Dpp, sessionId: string) =>
  d.config.sessionId ? d.config.sessionId === sessionId
    : sessionId === INITIAL_SESSION_ID;

/** Duplicate/no-repeat check ke liye bank ka woh hissa jo abhi wale
 *  session me use ho chuka hai. Purane session ke sawal isme nahi —
 *  naye session me woh phir aa sakte hain. Reject/quarantine hue sawal
 *  hamesha roke rahenge, taaki kharab sawal naye session me bhi na aaye. */
export function currentSessionBank(bank: Question[], dpps: Dpp[], sessionId: string): Question[] {
  const currentIds = new Set(
    dpps.filter((d) => isCurrentSessionDpp(d, sessionId)).map((d) => d.id));
  return bank.filter((q) =>
    q.status === "rejected" || q.status === "quarantined" || q.status === "archived"
    || (q.usedInDppIds ?? []).some((id) => currentIds.has(id))
    // Pehle session me purane used sawal (record me DPP id na bhi ho) roke rahen.
    || (sessionId === INITIAL_SESSION_ID && q.status === "used"));
}

/** Session reset par app record: bank ke sawal bache rahenge, sirf
 *  used/repeat record saaf hoga. Purane paper history me rahenge (apne
 *  session naam ke saath dobara download ho sakenge) par nayi numbering
 *  me nahi gine jayenge. Topic progress, schedule plan aur practice
 *  result naye session ke liye saaf. */
export function resetStateForNewSession(s: AppState): AppState {
  return {
    ...s,
    progress: {},
    attempts: [],
    jobs: [],
    bank: s.bank.map((q) => ({
      ...q,
      status: q.status === "used" ? "approved" as const : q.status,
      usedInDppIds: [],
    })),
  };
}

interface TeachingSub { id: string; name: string; status: string }
interface TeachingTopic { id: string; name: string; status: string; subs: TeachingSub[] }

/** Teaching reset: saari class ke chapter/sub-topic ke naam bache
 *  rahenge, sirf status saaf — sub-topic Not Started, chapter ka koi
 *  status nahi (na Ongoing na Completed) jab tak teacher khud na chune.
 *  Chapter ke option hamesha sirf do: Ongoing / Completed. */
export function resetTeachingStatuses<T extends Record<string, TeachingTopic[]>>(byClass: T): T {
  const out: Record<string, TeachingTopic[]> = {};
  for (const [cls, topics] of Object.entries(byClass ?? {})) {
    out[cls] = (Array.isArray(topics) ? topics : []).map((t) => ({
      ...t,
      status: "not_started",
      subs: (t.subs ?? []).map((sub) => ({ ...sub, status: "not_started" })),
    }));
  }
  return out as T;
}
