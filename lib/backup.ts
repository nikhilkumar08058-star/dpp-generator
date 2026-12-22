// Data backup (Manish order 21 Dec 2026): teacher ek tap me poora data
// ek file me apne paas bacha sake, aur wahi file wapas chadha kar data
// laa sake. Login ke saath ye dusri suraksha hai — password bhool jaye
// ya account me dikkat aaye to saalo ka PDF bank file se wapas aa jaye.
//
// Backup me wahi record jata hai jo login sync me jata hai: sawal bank,
// DPP history, Teaching chapter/sub-topic, Get percentage plan, session,
// banayi hui class, photo/PDF refill record aur teacher settings.
// Talk Me chat aur feedback queue backup me nahi jati.
//
// Restore par file ka data is device ke data ke SAATH JUDTA hai (merge),
// kuch mitta nahi. File me jo hai woh jeetega (session/settings), aur
// is device par jo extra hai woh bhi bacha rahega.

import {
  applySnapshot, collectSnapshot, mergeSnapshots, parseSnapshot,
  SYNC_KEYS, type StorageLike, type SyncDeletions, type TeacherSnapshot,
} from "./teacherSync";

export const BACKUP_APP = "study-point-dpp";
export const BACKUP_KIND = "teacher-backup";
export const BACKUP_VERSION = 1;
/** Isse badi file backup nahi maani jayegi (galat file rokne ke liye). */
export const BACKUP_MAX_BYTES = 25 * 1024 * 1024;

export interface TeacherBackup {
  app: typeof BACKUP_APP;
  kind: typeof BACKUP_KIND;
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  snapshot: TeacherSnapshot;
}

export interface BackupSummary {
  questions: number;
  dpps: number;
  chapters: number;
  classes: number;
}

export function createBackup(
  storage: StorageLike,
  now: number = Date.now(),
  deletions?: Partial<SyncDeletions>,
): TeacherBackup {
  return {
    app: BACKUP_APP,
    kind: BACKUP_KIND,
    version: BACKUP_VERSION,
    exportedAt: new Date(now).toISOString(),
    snapshot: collectSnapshot(storage, now, deletions),
  };
}

export function backupFileName(now: number = Date.now()): string {
  const d = new Date(now);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `study-point-dpp-backup-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`;
}

/**
 * File ka text padhkar pakka karo ki ye hamari hi backup file hai.
 * Galat/kharab file par null — restore kabhi aadha data nahi chadhayega.
 */
export function parseBackup(text: string): TeacherBackup | null {
  try {
    if (!text || text.length > BACKUP_MAX_BYTES) return null;
    const x = JSON.parse(text);
    if (!x || typeof x !== "object") return null;
    if (x.app !== BACKUP_APP || x.kind !== BACKUP_KIND || x.version !== BACKUP_VERSION)
      return null;
    const snapshot = parseSnapshot(x.snapshot);
    if (!snapshot) return null;
    // Har hisse ka record sahi JSON hona chahiye, warna file kharab hai.
    for (const key of SYNC_KEYS) {
      const raw = snapshot.keys[key];
      if (raw === null || raw === undefined) continue;
      JSON.parse(raw);
    }
    return {
      app: BACKUP_APP,
      kind: BACKUP_KIND,
      version: BACKUP_VERSION,
      exportedAt: typeof x.exportedAt === "string" ? x.exportedAt : "",
      snapshot,
    };
  } catch {
    return null;
  }
}

function parseRaw(raw: string | null | undefined): any {
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function backupSummary(snapshot: TeacherSnapshot): BackupSummary {
  const state = parseRaw(snapshot.keys["dpp-generator-state-v1"]);
  const teaching = parseRaw(snapshot.keys["dpp-teaching-my-topics-v1"]);
  const custom = parseRaw(snapshot.keys["dpp-custom-classes-v1"]);
  const chapters = teaching && typeof teaching === "object"
    ? Object.values(teaching).reduce(
        (n: number, list: any) => n + (Array.isArray(list) ? list.length : 0), 0)
    : 0;
  return {
    questions: Array.isArray(state?.bank) ? state.bank.length : 0,
    dpps: Array.isArray(state?.dpps) ? state.dpps.length : 0,
    chapters,
    classes: Array.isArray(custom?.classes) ? custom.classes.length : 0,
  };
}

/**
 * Backup file ka data is device par wapas lao. File wala record naya
 * maana jayega (session/settings file wale), par is device ka extra
 * bank/chapter/class bhi judkar bacha rahega — kuch mitta nahi.
 * Is device par pehle hataayi cheez agar file me hai to wapas aa jayegi,
 * isliye restore se pehle ke deletion-nishan file wale se badal diye
 * jate hain.
 */
export function restoreBackup(
  storage: StorageLike,
  backup: TeacherBackup,
  current: TeacherSnapshot,
  now: number = Date.now(),
): TeacherSnapshot {
  const incoming: TeacherSnapshot = { ...backup.snapshot, updatedAt: now };
  const base: TeacherSnapshot = { ...current, deletions: incoming.deletions };
  const merged = mergeSnapshots(base, incoming);
  // Purana backup numbering peeche na kare (Batch 4, Problem 32):
  // is device par abhi ka session chal raha ho aur uske paper bane
  // hon, to purani file ka session use ulta nahi karega — numbering
  // abhi wale session se aage badhegi, dohra number nahi banega.
  // Device khaali ho to file wala session hi sahi hai.
  const curSession = parseRaw(current.keys["dpp-session-v1"]);
  const fileSession = parseRaw(backup.snapshot.keys["dpp-session-v1"]);
  const curState = parseRaw(current.keys["dpp-generator-state-v1"]);
  const curDpps = Array.isArray(curState?.dpps) ? curState.dpps : [];
  if (curSession?.id && fileSession?.id && curSession.id !== fileSession.id
      && curDpps.length > 0) {
    merged.keys["dpp-session-v1"] = current.keys["dpp-session-v1"] ?? null;
  }
  const out: TeacherSnapshot = { ...merged, updatedAt: now };
  applySnapshot(storage, out);
  return out;
}
