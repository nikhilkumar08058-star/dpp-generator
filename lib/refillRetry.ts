// Hybrid refill retry (Manish order 21 Dec 2026): AI bheed (503/429)
// ki wajah se fail ho to sawal bank me judna hamesha ke liye kabhi na
// ruke. Pehla fail -> 1 ghante baad try, phir bhi bheed ho to samay
// badha-badha kar (2, 4, 8, phir har 12 ghante) baar-baar try, jab tak
// sawal ban na jayein. Safal hote hi fail-ginti saaf. DPP bank se
// turant banta rahega — ye sirf peeche bank bharne ka niyam hai,
// teacher ko kabhi rukawat nahi.
import type { LevelKey } from "./getPlan";

export const REFILL_BACKOFF_HOURS = [1, 2, 4, 8, 12];
export const REFILL_NORMAL_GAP_MS = 6 * 3600 * 1000; // safal refill ke baad aam intezaar

/** Fail-ginti ke hisaab se agla intezaar: 1, 2, 4, 8, phir har 12 ghante. */
export function refillBackoffMs(fails: number): number {
  const idx = Math.min(Math.max(Math.floor(fails) || 1, 1), REFILL_BACKOFF_HOURS.length) - 1;
  return REFILL_BACKOFF_HOURS[idx] * 3600 * 1000;
}

export interface RefillRetryState {
  lastRefillTry?: Record<string, number>; // level -> aakhri try ka samay
  refillFails?: Record<string, number>; // level -> lagatar fail ginti
  refillNextTry?: Record<string, number>; // level -> agla try kab (samay)
}

/** Is level ka refill abhi try karna hai kya? Purane record (jisme
 *  nextTry nahi hai) par pehle wala 6 ghante ka niyam chalega. */
export function refillDue(state: RefillRetryState, level: LevelKey, now: number = Date.now()): boolean {
  const next = state.refillNextTry?.[level];
  if (typeof next === "number" && next > 0) return now >= next;
  const last = state.lastRefillTry?.[level] ?? 0;
  return !last || now - last > REFILL_NORMAL_GAP_MS;
}

/** Fail ke baad ka patch: ginti badhao, agla try badhe hue samay par. */
export function refillFailPatch(
  state: RefillRetryState, levels: LevelKey[], now: number = Date.now(),
): Required<RefillRetryState> {
  const refillFails = { ...(state.refillFails ?? {}) };
  const refillNextTry = { ...(state.refillNextTry ?? {}) };
  const lastRefillTry = { ...(state.lastRefillTry ?? {}) };
  for (const lv of levels) {
    const fails = (refillFails[lv] ?? 0) + 1;
    refillFails[lv] = fails;
    refillNextTry[lv] = now + refillBackoffMs(fails);
    lastRefillTry[lv] = now;
  }
  return { refillFails, refillNextTry, lastRefillTry };
}

/** Safal refill ke baad ka patch: fail-ginti saaf. Bank abhi bhi kam
 *  ho (adhura bhara) to 1 ghante me phir try, poora bhar jaye to aam
 *  6 ghante ka intezaar — sawal judna kabhi hamesha ke liye nahi rukega. */
export function refillSuccessPatch(
  state: RefillRetryState, levels: LevelKey[], stillLow: LevelKey[] = [],
  now: number = Date.now(),
): Required<RefillRetryState> {
  const refillFails = { ...(state.refillFails ?? {}) };
  const refillNextTry = { ...(state.refillNextTry ?? {}) };
  const lastRefillTry = { ...(state.lastRefillTry ?? {}) };
  for (const lv of levels) {
    delete refillFails[lv];
    refillNextTry[lv] = now + (stillLow.includes(lv) ? 3600 * 1000 : REFILL_NORMAL_GAP_MS);
    lastRefillTry[lv] = now;
  }
  return { refillFails, refillNextTry, lastRefillTry };
}
