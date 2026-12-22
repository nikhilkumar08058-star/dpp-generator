// Teacher login sync (Manish order 21 Dec 2026):
// Login kabhi DPP roke nahi. Bina login website pehle jaisi chalegi aur
// record is device me rahega. Teacher login kare to wahi record server
// par chadh jayega, taaki phone/laptop dono par ek hi bank/record mile
// aur phone badalne/browser saaf hone par saalo ka PDF bank na ude.
//
// Sync me sirf teacher ka kaam wala record jata hai: sawal bank, DPP
// history, Teaching chapter/sub-topic, Get percentage plan, session,
// teacher ki banayi class, photo/PDF refill record aur teacher settings.
// Talk Me chat aur feedback queue sync nahi hoti.

// Ek teacher niyam (Batch A, point 4): sirf ye ek pehle se tay
// teacher email hi record dekhega/badlega. Dusra koi email —
// chahe uska purana account ho — login/sync me nahi aayega.
// Bina login DPP/Test Paper pehle jaisa chalega.
export const PREDETERMINED_TEACHER_EMAIL =
  "studypointakbarnagar2023@gmail.com";
export const isPredeterminedTeacherEmail = (email?: string | null) =>
  (email ?? "").trim().toLowerCase() === PREDETERMINED_TEACHER_EMAIL;

export const SYNC_KEYS = [
  "dpp-generator-state-v1",
  "dpp-teaching-my-topics-v1",
  "dpp-get-percentage-v7",
  "dpp-session-v1",
  "dpp-custom-classes-v1",
  "dpp-hybrid-photo-records-v1",
  "dpp-teacher-settings",
] as const;

export type SyncKey = (typeof SYNC_KEYS)[number];

export interface SyncDeletions {
  topics: string[];
  subs: string[];
  classes: number[];
  questions: string[];
  dpps: string[];
  photoRecords: string[];
}

export interface TeacherSnapshot {
  version: 1;
  updatedAt: number;
  keys: Partial<Record<SyncKey, string | null>>;
  deletions?: Partial<SyncDeletions>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const emptyDeletions = (): SyncDeletions => ({
  topics: [], subs: [], classes: [], questions: [], dpps: [], photoRecords: [],
});

export function collectSnapshot(
  storage: StorageLike,
  updatedAt: number,
  deletions?: Partial<SyncDeletions>,
): TeacherSnapshot {
  const keys: TeacherSnapshot["keys"] = {};
  for (const key of SYNC_KEYS) keys[key] = storage.getItem(key);
  return { version: 1, updatedAt, keys, deletions: normalizeDeletions(deletions) };
}

export function applySnapshot(storage: StorageLike, snapshot: TeacherSnapshot): void {
  // Aadha record chadh kar chup-chaap "ho gaya" kabhi nahi (Batch 4,
  // Problem 31/32): har hissa try karo, koi fail ho to caller ko batao
  // taaki woh sync/restore ko safal na bole.
  const failed: string[] = [];
  for (const key of SYNC_KEYS) {
    const value = snapshot.keys[key];
    try {
      if (typeof value === "string") storage.setItem(key, value);
      else if (value === null) storage.removeItem(key);
    } catch { failed.push(key); }
  }
  if (failed.length)
    throw new Error(`Record ke kuch hisse save nahi hue: ${failed.join(", ")}`);
}

/** Chhota pakka hash — record badla ya nahi, ye pehchanne ke liye. */
export function snapshotHash(snapshot: Pick<TeacherSnapshot, "keys" | "deletions">): string {
  // Bade record par poora JSON ek aur badi string bana kar phone
  // atkaya karta tha (Batch C, point 17) — har hissa seedha ginno,
  // dusri copy mat banao. Nishan wahi kaam karega: record badla
  // to hash badlega.
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  let total = 0;
  const feed = (text: string) => {
    total += text.length;
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 + c, 0x85ebca6b) >>> 0;
    }
  };
  for (const key of SYNC_KEYS) {
    feed(key);
    feed(snapshot.keys[key] ?? "");
  }
  feed(JSON.stringify(normalizeDeletions(snapshot.deletions)));
  return `${total}-${h1.toString(36)}-${h2.toString(36)}`;
}

export function parseSnapshot(value: unknown): TeacherSnapshot | null {
  try {
    const x = typeof value === "string" ? JSON.parse(value) : value;
    if (!x || typeof x !== "object" || x.version !== 1 || !x.keys || typeof x.keys !== "object")
      return null;
    const keys: TeacherSnapshot["keys"] = {};
    for (const key of SYNC_KEYS) {
      const v = (x.keys as Record<string, unknown>)[key];
      keys[key] = typeof v === "string" ? v : null;
    }
    return {
      version: 1,
      updatedAt: Number.isFinite(x.updatedAt) ? Number(x.updatedAt) : 0,
      keys,
      deletions: normalizeDeletions(x.deletions),
    };
  } catch {
    return null;
  }
}

function normalizeDeletions(input?: Partial<SyncDeletions> | null): SyncDeletions {
  const out = emptyDeletions();
  if (!input || typeof input !== "object") return out;
  for (const key of ["topics", "subs", "questions", "dpps", "photoRecords"] as const) {
    const list = input[key];
    if (Array.isArray(list)) out[key] = [...new Set(list.filter((v) => typeof v === "string" && v))];
  }
  if (Array.isArray(input.classes))
    out.classes = [...new Set(input.classes.filter((v) => Number.isInteger(v)))];
  return out;
}

function mergeDeletions(a?: Partial<SyncDeletions>, b?: Partial<SyncDeletions>): SyncDeletions {
  const x = normalizeDeletions(a);
  const y = normalizeDeletions(b);
  return {
    topics: [...new Set([...x.topics, ...y.topics])],
    subs: [...new Set([...x.subs, ...y.subs])],
    classes: [...new Set([...x.classes, ...y.classes])],
    questions: [...new Set([...x.questions, ...y.questions])],
    dpps: [...new Set([...x.dpps, ...y.dpps])],
    photoRecords: [...new Set([...x.photoRecords, ...y.photoRecords])],
  };
}

type AnyRecord = Record<string, any>;

const parseJson = (raw: string | null | undefined): any => {
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
};
const stringify = (value: unknown): string => JSON.stringify(value);
const isRecord = (v: unknown): v is AnyRecord =>
  Boolean(v) && typeof v === "object" && !Array.isArray(v);
const norm = (v: unknown) => String(v ?? "").trim().replace(/\s+/g, " ").toLowerCase();

function mergeById<T extends AnyRecord>(
  older: T[] | undefined,
  newer: T[] | undefined,
  idOf: (item: T) => string,
  mergeItem?: (oldItem: T, newItem: T) => T,
): T[] {
  const out = new Map<string, T>();
  for (const item of Array.isArray(older) ? older : []) {
    if (!isRecord(item)) continue;
    const id = idOf(item);
    if (id) out.set(id, item);
  }
  for (const item of Array.isArray(newer) ? newer : []) {
    if (!isRecord(item)) continue;
    const id = idOf(item);
    if (!id) continue;
    const prev = out.get(id);
    out.set(id, prev && mergeItem ? mergeItem(prev, item) : item);
  }
  return [...out.values()];
}

function mergeState(olderRaw: string | null | undefined, newerRaw: string | null | undefined,
  deletions: SyncDeletions, sessionChanged: boolean): string | null {
  const older = parseJson(olderRaw);
  const newer = parseJson(newerRaw);
  if (!isRecord(older) && !isRecord(newer)) return newerRaw ?? olderRaw ?? null;
  if (!isRecord(older)) return newerRaw ?? null;
  if (!isRecord(newer)) return olderRaw ?? null;

  const deletedQuestions = new Set(deletions.questions);
  const deletedDpps = new Set(deletions.dpps);
  const bank = mergeById(older.bank, newer.bank, (q) => String(q.id ?? ""), (oldQ, newQ) => {
    const stickyBad = ["rejected", "quarantined", "archived"].includes(oldQ.status)
      ? oldQ.status
      : ["rejected", "quarantined", "archived"].includes(newQ.status) ? newQ.status : null;
    return {
      ...oldQ,
      ...newQ,
      status: stickyBad ?? newQ.status ?? oldQ.status,
      // Session reset ke baad purana used-record wapas nahi aana chahiye.
      usedInDppIds: sessionChanged
        ? (Array.isArray(newQ.usedInDppIds) ? newQ.usedInDppIds : [])
        : [...new Set([
            ...(Array.isArray(oldQ.usedInDppIds) ? oldQ.usedInDppIds : []),
            ...(Array.isArray(newQ.usedInDppIds) ? newQ.usedInDppIds : []),
          ])],
    };
  }).filter((q) => !deletedQuestions.has(String(q.id)));

  const dpps = mergeById(older.dpps, newer.dpps, (d) => String(d.id ?? ""))
    .filter((d) => !deletedDpps.has(String(d.id)))
    .sort((a, b) => String(a.createdAt ?? "").localeCompare(String(b.createdAt ?? "")));

  return stringify({
    ...older,
    ...newer,
    progress: { ...(isRecord(older.progress) ? older.progress : {}),
      ...(isRecord(newer.progress) ? newer.progress : {}) },
    bank,
    dpps,
    attempts: mergeById(older.attempts, newer.attempts, (a) => String(a.id ?? "")),
    students: mergeById(older.students, newer.students, (s) => String(s.id ?? "")),
    jobs: mergeById(older.jobs, newer.jobs, (j) => String(j.id ?? "")),
  });
}

function mergeTeaching(olderRaw: string | null | undefined, newerRaw: string | null | undefined,
  deletions: SyncDeletions): string | null {
  const older = parseJson(olderRaw);
  const newer = parseJson(newerRaw);
  if (!isRecord(older) && !isRecord(newer)) return newerRaw ?? olderRaw ?? null;
  if (!isRecord(older)) return newerRaw ?? null;
  if (!isRecord(newer)) return olderRaw ?? null;

  const deletedTopics = new Set(deletions.topics);
  const deletedSubs = new Set(deletions.subs);
  const out: Record<string, any[]> = {};
  const classKeys = new Set([...Object.keys(older), ...Object.keys(newer)]);
  // Chapter pehchan: pehle id, phir naam (Batch C, point 17).
  // Naam sudhara ho to id wahi rehti hai — purane naam wala chapter
  // dusre device se dohra bankar wapas nahi aayega. Ek hi chapter
  // do device par alag id se add ho to naam se ek ho jayega.
  const mergeNamed = (olderList: any, newerList: any,
      mergeItem: (oldItem: AnyRecord, newItem: AnyRecord) => AnyRecord) => {
    const result: AnyRecord[] = [];
    const usedOlder = new Set<number>();
    const olderArr = (Array.isArray(olderList) ? olderList : [])
      .filter(isRecord);
    for (const item of (Array.isArray(newerList) ? newerList : [])
        .filter(isRecord)) {
      let idx = olderArr.findIndex((o, i) => !usedOlder.has(i)
        && item.id && String(o.id ?? "") === String(item.id));
      if (idx < 0) idx = olderArr.findIndex((o, i) => !usedOlder.has(i)
        && norm(o.name) && norm(o.name) === norm(item.name));
      if (idx >= 0) {
        usedOlder.add(idx);
        result.push(mergeItem(olderArr[idx], item));
      } else result.push(item);
    }
    olderArr.forEach((o, i) => { if (!usedOlder.has(i)) result.push(o); });
    return result;
  };
  for (const cls of classKeys) {
    const topics = mergeNamed(older[cls], newer[cls],
      (oldT, newT) => ({
        ...oldT,
        ...newT,
        subs: mergeNamed(oldT.subs, newT.subs,
          (oldS, newS) => ({ ...oldS, ...newS }))
          .filter((s) => !deletedSubs.has(String(s.id))),
      }),
    ).filter((t) => !deletedTopics.has(String(t.id)));
    if (topics.length) out[cls] = topics;
  }
  return stringify(out);
}

function mergeCustomClasses(olderRaw: string | null | undefined,
  newerRaw: string | null | undefined, deletions: SyncDeletions): string | null {
  const read = (raw: string | null | undefined) => {
    const x = parseJson(raw);
    if (Array.isArray(x)) return { nextId: 101, classes: x };
    if (isRecord(x)) return {
      nextId: Number.isInteger(x.nextId) ? x.nextId : 101,
      classes: Array.isArray(x.classes) ? x.classes : [],
    };
    return null;
  };
  const older = read(olderRaw);
  const newer = read(newerRaw);
  if (!older && !newer) return newerRaw ?? olderRaw ?? null;
  if (!older) return newerRaw ?? null;
  if (!newer) return olderRaw ?? null;

  const deleted = new Set(deletions.classes);
  // Naam ek ho to ek hi class. Id takraye par naya wala id bachega;
  // purani class ko naya khaali id milega taaki class khoye nahi.
  const byName = new Map<string, AnyRecord>();
  for (const c of [...older.classes, ...newer.classes]) {
    if (!isRecord(c) || !Number.isInteger(c.id) || !String(c.name ?? "").trim()) continue;
    if (deleted.has(c.id) && newer.classes.some((n: any) => n?.id === c.id && norm(n.name) === norm(c.name)))
      continue;
    byName.set(norm(c.name), c);
  }
  const usedIds = new Set<number>();
  let nextId = Math.max(older.nextId, newer.nextId, 101,
    ...[...byName.values()].map((c) => Number(c.id) + 1));
  const classes = [...byName.values()].map((c) => {
    let id = Number(c.id);
    if (usedIds.has(id)) id = nextId++;
    usedIds.add(id);
    return { ...c, id };
  }).filter((c) => !deleted.has(c.id)
    || newer.classes.some((n: any) => n?.id === c.id));
  nextId = Math.max(nextId, ...classes.map((c) => c.id + 1), 101);
  return stringify({ nextId, classes });
}

function mergeGetPlan(olderRaw: string | null | undefined,
  newerRaw: string | null | undefined): string | null {
  const older = parseJson(olderRaw);
  const newer = parseJson(newerRaw);
  if (!isRecord(older) && !isRecord(newer)) return newerRaw ?? olderRaw ?? null;
  if (!isRecord(older)) return newerRaw ?? null;
  if (!isRecord(newer)) return olderRaw ?? null;
  // Din-niyam (Batch C, point 15): chapter % aaj ka command hai.
  // Do device ke din alag hon to sirf naye din wala plan bachega —
  // kal ka % sync se aaj ke box me wapas nahi ghusega. Ek taraf
  // din-nishan ho aur dusri taraf na ho (purana version) to bhi
  // nishan wala hi chalega. Dono bina nishan hon to purana merge
  // (screen par woh khaali hi khulega, din-nishan nahi hai).
  const dayOf = (x: AnyRecord) =>
    typeof x.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x.day) ? x.day : null;
  const olderDay = dayOf(older), newerDay = dayOf(newer);
  if (olderDay || newerDay) {
    if (olderDay && newerDay && olderDay !== newerDay)
      return stringify(olderDay > newerDay ? older : newer);
    if (!olderDay) return stringify(newer);
    if (!newerDay) return stringify(older);
  }
  // Do device par alag chapter ka % bhara ho to ek ka kaam dusre se
  // ude nahi (Batch 4, Problem 31): class ke andar chapter-wise jodo,
  // takraav par naya wala jeetega.
  const byClass: Record<string, any> = {};
  const classKeys = new Set([
    ...Object.keys(isRecord(older.byClass) ? older.byClass : {}),
    ...Object.keys(isRecord(newer.byClass) ? newer.byClass : {}),
  ]);
  for (const cls of classKeys) {
    const o = isRecord(older.byClass?.[cls]) ? older.byClass[cls] : {};
    const n = isRecord(newer.byClass?.[cls]) ? newer.byClass[cls] : {};
    byClass[cls] = { ...o, ...n };
  }
  return stringify({ ...older, ...newer, byClass,
    ...(newerDay ?? olderDay ? { day: newerDay ?? olderDay } : {}) });
}

function mergePhotoRecords(olderRaw: string | null | undefined,
  newerRaw: string | null | undefined, deletions: SyncDeletions): string | null {
  const older = parseJson(olderRaw);
  const newer = parseJson(newerRaw);
  if (!Array.isArray(older) && !Array.isArray(newer)) return newerRaw ?? olderRaw ?? null;
  const deleted = new Set(deletions.photoRecords);
  const records = mergeById(
    Array.isArray(older) ? older : [],
    Array.isArray(newer) ? newer : [],
    // Ek hi chapter/sub-topic ki alag photo/PDF alag record hai —
    // sync merge me woh ek me ghul kar gayab na ho (Batch A,
    // point 5). Wahi photo (wahi path) do device par ho to ek hi
    // record rahega.
    (r) => `${r.classNo}|${norm(r.chapterName)}|${norm(r.subTopicName)}|${r.photoPath || r.id || ""}`,
    (oldR, newR) => ({
      ...oldR,
      ...newR,
      lastRefillTry: { ...(isRecord(oldR.lastRefillTry) ? oldR.lastRefillTry : {}),
        ...(isRecord(newR.lastRefillTry) ? newR.lastRefillTry : {}) },
      // Refill retry hisaab sync me khoye nahi (Manish 21 Dec).
      refillFails: { ...(isRecord(oldR.refillFails) ? oldR.refillFails : {}),
        ...(isRecord(newR.refillFails) ? newR.refillFails : {}) },
      refillNextTry: { ...(isRecord(oldR.refillNextTry) ? oldR.refillNextTry : {}),
        ...(isRecord(newR.refillNextTry) ? newR.refillNextTry : {}) },
    }),
  ).filter((r) => !deleted.has(String(r.id)));
  return stringify(records.slice(-60));
}

function mergeSettings(olderRaw: string | null | undefined,
  newerRaw: string | null | undefined): string | null {
  const older = parseJson(olderRaw);
  const newer = parseJson(newerRaw);
  if (!isRecord(older) && !isRecord(newer)) return newerRaw ?? olderRaw ?? null;
  if (!isRecord(older)) return newerRaw ?? null;
  if (!isRecord(newer)) return olderRaw ?? null;
  const merged = { ...older, ...newer };
  // Logo ek device par ho aur dusre par khaali ho to logo khoye nahi.
  if (!merged.logoDataUrl && older.logoDataUrl) merged.logoDataUrl = older.logoDataUrl;
  if (!merged.watermark && older.watermark) merged.watermark = older.watermark;
  if (!merged.instituteName && older.instituteName) merged.instituteName = older.instituteName;
  if (!merged.uiLang && older.uiLang) merged.uiLang = older.uiLang;
  if (!merged.paperType && older.paperType) merged.paperType = older.paperType;
  return stringify(merged);
}


function customClassList(raw: string | null | undefined): AnyRecord[] {
  const x = parseJson(raw);
  const list = Array.isArray(x) ? x : Array.isArray(x?.classes) ? x.classes : [];
  return list.filter((c: any) => isRecord(c) && Number.isInteger(c.id) && String(c.name ?? "").trim());
}

function remapClassIds(snapshot: TeacherSnapshot, map: Map<number, number>): TeacherSnapshot {
  if (!map.size) return snapshot;
  const keys = { ...snapshot.keys };
  const remapObjectKeys = (raw: string | null | undefined) => {
    const x = parseJson(raw);
    if (!isRecord(x)) return raw ?? null;
    const out: AnyRecord = {};
    for (const [key, value] of Object.entries(x)) {
      const id = Number(key);
      out[String(map.get(id) ?? key)] = value;
    }
    return stringify(out);
  };
  keys["dpp-teaching-my-topics-v1"] = remapObjectKeys(keys["dpp-teaching-my-topics-v1"]);

  const plan = parseJson(keys["dpp-get-percentage-v7"]);
  if (isRecord(plan) && isRecord(plan.byClass)) {
    const byClass: AnyRecord = {};
    for (const [key, value] of Object.entries(plan.byClass))
      byClass[String(map.get(Number(key)) ?? key)] = value;
    keys["dpp-get-percentage-v7"] = stringify({ ...plan, byClass });
  }

  const state = parseJson(keys["dpp-generator-state-v1"]);
  if (isRecord(state)) {
    if (Array.isArray(state.bank))
      state.bank = state.bank.map((q: any) => isRecord(q) && map.has(q.hybridClassNo)
        ? { ...q, hybridClassNo: map.get(q.hybridClassNo) } : q);
    if (Array.isArray(state.dpps))
      state.dpps = state.dpps.map((d: any) => isRecord(d) && isRecord(d.config) && map.has(d.config.classNo)
        ? { ...d, config: { ...d.config, classNo: map.get(d.config.classNo) } } : d);
    if (Array.isArray(state.jobs))
      state.jobs = state.jobs.map((j: any) => isRecord(j) && isRecord(j.config) && map.has(j.config.classNo)
        ? { ...j, config: { ...j.config, classNo: map.get(j.config.classNo) } } : j);
    keys["dpp-generator-state-v1"] = stringify(state);
  }

  const photos = parseJson(keys["dpp-hybrid-photo-records-v1"]);
  if (Array.isArray(photos))
    keys["dpp-hybrid-photo-records-v1"] = stringify(photos.map((r: any) =>
      isRecord(r) && map.has(r.classNo) ? { ...r, classNo: map.get(r.classNo) } : r));

  const settings = parseJson(keys["dpp-teacher-settings"]);
  if (isRecord(settings) && map.has(settings.builderClass))
    keys["dpp-teacher-settings"] = stringify({ ...settings, builderClass: map.get(settings.builderClass) });

  const customRaw = parseJson(keys["dpp-custom-classes-v1"]);
  const classes = customClassList(keys["dpp-custom-classes-v1"])
    .map((c) => ({ ...c, id: map.get(c.id) ?? c.id }));
  const nextId = Math.max(101,
    Number.isInteger(customRaw?.nextId) ? customRaw.nextId : 101,
    ...classes.map((c) => c.id + 1));
  keys["dpp-custom-classes-v1"] = stringify({ nextId, classes });
  return { ...snapshot, keys };
}

function alignCustomClassIds(older: TeacherSnapshot, newer: TeacherSnapshot): TeacherSnapshot {
  const olderClasses = customClassList(older.keys["dpp-custom-classes-v1"]);
  const newerClasses = customClassList(newer.keys["dpp-custom-classes-v1"]);
  if (!olderClasses.length || !newerClasses.length) return older;
  const newerByName = new Map(newerClasses.map((c) => [norm(c.name), c]));
  const newerById = new Map(newerClasses.map((c) => [c.id, c]));
  let nextId = Math.max(101, ...olderClasses.map((c) => c.id + 1),
    ...newerClasses.map((c) => c.id + 1));
  const map = new Map<number, number>();
  for (const c of olderClasses) {
    const sameName = newerByName.get(norm(c.name));
    if (sameName && sameName.id !== c.id) map.set(c.id, sameName.id);
    else if (!sameName && newerById.has(c.id)) map.set(c.id, nextId++);
  }
  return remapClassIds(older, map);
}


/** Jo cheez is record me maujood hai, uska deletion-nishan hata do.
 *  Undo/wapas-add ke baad purana nishan use phir na mitaye. */
function stripPresentDeletions(
  input: Partial<SyncDeletions> | undefined, snapshot: TeacherSnapshot,
): SyncDeletions {
  const out = normalizeDeletions(input);
  const ids = (raw: string | null | undefined, pick: (x: any) => string[]) => {
    const x = parseJson(raw);
    return new Set(x ? pick(x) : []);
  };
  const topicIds = ids(snapshot.keys["dpp-teaching-my-topics-v1"], (x) =>
    Object.values(isRecord(x) ? x : {}).flatMap((list: any) =>
      Array.isArray(list) ? list.map((t: any) => String(t?.id ?? "")) : []));
  const subIds = ids(snapshot.keys["dpp-teaching-my-topics-v1"], (x) =>
    Object.values(isRecord(x) ? x : {}).flatMap((list: any) =>
      Array.isArray(list) ? list.flatMap((t: any) =>
        Array.isArray(t?.subs) ? t.subs.map((sub: any) => String(sub?.id ?? "")) : []) : []));
  // Bada bank baar-baar parse na ho (point 17) — ek baar padho.
  const stateOnce = parseJson(snapshot.keys["dpp-generator-state-v1"]);
  const stateIds = (field: string) => new Set<string>(
    Array.isArray(stateOnce?.[field])
      ? stateOnce[field].map((item: any) => String(item?.id ?? "")) : []);
  const photoIds = ids(snapshot.keys["dpp-hybrid-photo-records-v1"], (x) =>
    Array.isArray(x) ? x.map((r: any) => String(r?.id ?? "")) : []);
  const classRaw = parseJson(snapshot.keys["dpp-custom-classes-v1"]);
  const classList = Array.isArray(classRaw) ? classRaw
    : Array.isArray(classRaw?.classes) ? classRaw.classes : [];
  const classIds = new Set<number>(
    classList.map((c: any) => Number(c?.id)).filter(Number.isInteger));
  out.topics = out.topics.filter((id) => !topicIds.has(id));
  out.subs = out.subs.filter((id) => !subIds.has(id));
  out.questions = out.questions.filter((id) => !stateIds("bank").has(id));
  out.dpps = out.dpps.filter((id) => !stateIds("dpps").has(id));
  out.photoRecords = out.photoRecords.filter((id) => !photoIds.has(id));
  out.classes = out.classes.filter((id) => !classIds.has(id));
  return out;
}

/**
 * Do device ke record ko bina khoye jodo. Bank, DPP history, Teaching
 * naam/sub-topic, custom class aur photo record dono taraf se bachte
 * hain. Status/session/settings jaise takraav me naya record jeetega,
 * isliye session reset ke baad purana status/used-record wapas nahi aayega.
 */
export function mergeSnapshots(a: TeacherSnapshot, b: TeacherSnapshot): TeacherSnapshot {
  const newer = a.updatedAt > b.updatedAt ? a : b;
  const older = alignCustomClassIds(newer === a ? b : a, newer);
  // Undo race (Batch 4, Problem 25/31): teacher ne cheez wapas layi
  // par purana deletion-nishan abhi sync me gaya, to naya record me
  // maujood cheez kabhi nahi mitegi — nishan wahi chalega jo naye
  // record me sach me gayab hai.
  const deletions = stripPresentDeletions(
    mergeDeletions(older.deletions, newer.deletions), newer);
  const olderSession = parseJson(older.keys["dpp-session-v1"]);
  const newerSession = parseJson(newer.keys["dpp-session-v1"]);
  const sessionChanged = Boolean(
    isRecord(olderSession) && isRecord(newerSession)
    && olderSession.id && newerSession.id && olderSession.id !== newerSession.id,
  );

  const keys: TeacherSnapshot["keys"] = {};
  for (const key of SYNC_KEYS) {
    const oldRaw = older.keys[key] ?? null;
    const newRaw = newer.keys[key] ?? null;
    if (key === "dpp-generator-state-v1")
      keys[key] = mergeState(oldRaw, newRaw, deletions, sessionChanged);
    else if (key === "dpp-teaching-my-topics-v1")
      keys[key] = mergeTeaching(oldRaw, newRaw, deletions);
    else if (key === "dpp-custom-classes-v1")
      keys[key] = mergeCustomClasses(oldRaw, newRaw, deletions);
    else if (key === "dpp-get-percentage-v7")
      keys[key] = mergeGetPlan(oldRaw, newRaw);
    else if (key === "dpp-hybrid-photo-records-v1")
      keys[key] = mergePhotoRecords(oldRaw, newRaw, deletions);
    else if (key === "dpp-teacher-settings")
      keys[key] = mergeSettings(oldRaw, newRaw);
    else
      keys[key] = newRaw ?? oldRaw;
  }
  return {
    version: 1,
    updatedAt: Math.max(a.updatedAt, b.updatedAt),
    keys,
    deletions,
  };
}

/** Local record me kuch hata ho to uska nishan rakho, taaki dusre
 *  device se woh cheez sync par wapas na aa jaye. */
export function deletionsFromChange(
  before: TeacherSnapshot,
  after: TeacherSnapshot,
): SyncDeletions {
  const out = normalizeDeletions(after.deletions);
  const ids = (raw: string | null | undefined, pick: (x: any) => string[]) => {
    const x = parseJson(raw);
    return new Set(x ? pick(x) : []);
  };
  const diff = (oldIds: Set<string>, newIds: Set<string>) =>
    [...oldIds].filter((id) => id && !newIds.has(id));

  const topicIds = (raw: string | null | undefined) => ids(raw, (x) =>
    Object.values(isRecord(x) ? x : {}).flatMap((list: any) =>
      Array.isArray(list) ? list.map((t: any) => String(t?.id ?? "")) : []));
  const subIds = (raw: string | null | undefined) => ids(raw, (x) =>
    Object.values(isRecord(x) ? x : {}).flatMap((list: any) =>
      Array.isArray(list) ? list.flatMap((t: any) =>
        Array.isArray(t?.subs) ? t.subs.map((s: any) => String(s?.id ?? "")) : []) : []));
  out.topics = [...new Set([...out.topics,
    ...diff(topicIds(before.keys["dpp-teaching-my-topics-v1"]),
      topicIds(after.keys["dpp-teaching-my-topics-v1"]))])];
  out.subs = [...new Set([...out.subs,
    ...diff(subIds(before.keys["dpp-teaching-my-topics-v1"]),
      subIds(after.keys["dpp-teaching-my-topics-v1"]))])];

  const classIds = (raw: string | null | undefined) => {
    const x = parseJson(raw);
    const list = Array.isArray(x) ? x : Array.isArray(x?.classes) ? x.classes : [];
    return new Set<number>(list.map((c: any) => Number(c?.id)).filter(Number.isInteger));
  };
  const beforeClasses = classIds(before.keys["dpp-custom-classes-v1"]);
  const afterClasses = classIds(after.keys["dpp-custom-classes-v1"]);
  out.classes = [...new Set([...out.classes,
    ...[...beforeClasses].filter((id) => !afterClasses.has(id))])];

  const stateCache = new Map<string, any>();
  const stateIds = (raw: string | null | undefined, field: string) => {
    const cacheKey = raw ?? "";
    if (!stateCache.has(cacheKey)) stateCache.set(cacheKey, parseJson(raw));
    const x = stateCache.get(cacheKey);
    return new Set<string>(Array.isArray(x?.[field])
      ? x[field].map((item: any) => String(item?.id ?? "")) : []);
  };
  out.questions = [...new Set([...out.questions,
    ...diff(stateIds(before.keys["dpp-generator-state-v1"], "bank"),
      stateIds(after.keys["dpp-generator-state-v1"], "bank"))])];
  out.dpps = [...new Set([...out.dpps,
    ...diff(stateIds(before.keys["dpp-generator-state-v1"], "dpps"),
      stateIds(after.keys["dpp-generator-state-v1"], "dpps"))])];

  const photoIds = (raw: string | null | undefined) => ids(raw, (x) =>
    Array.isArray(x) ? x.map((r: any) => String(r?.id ?? "")) : []);
  out.photoRecords = [...new Set([...out.photoRecords,
    ...diff(photoIds(before.keys["dpp-hybrid-photo-records-v1"]),
      photoIds(after.keys["dpp-hybrid-photo-records-v1"]))])];

  // Undo / wapas add ki hui cheez ka purana deletion-nishan hata do
  // (Batch 4, Problem 25/31): warna sync usi cheez ko phir mita dega
  // jo teacher ne abhi wapas layi hai.
  return stripPresentDeletions(out, after);
}

export function snapshotHasData(snapshot: TeacherSnapshot): boolean {
  return SYNC_KEYS.some((key) => {
    const raw = snapshot.keys[key];
    if (!raw) return false;
    const x = parseJson(raw);
    if (Array.isArray(x)) return x.length > 0;
    if (isRecord(x)) {
      if (key === "dpp-generator-state-v1")
        return Boolean((x.bank?.length ?? 0) || (x.dpps?.length ?? 0));
      if (key === "dpp-teaching-my-topics-v1")
        return Object.values(x).some((list: any) => Array.isArray(list) && list.length > 0);
      if (key === "dpp-custom-classes-v1")
        return Boolean(x.classes?.length);
      return Object.keys(x).length > 0;
    }
    return raw.trim().length > 2;
  });
}
