// Teacher ki banayi nayi class (Manish order 20 Dec 2026):
// Class 3-10 system me pehle se hain. Teacher khud naam likh kar
// (jaise "Class 11", "Class 12", "Olympiad Batch") poori nayi class
// bana sake — Teaching chapter/sub-topic, photo/PDF sawal-bank, Get
// percentage, DPP/Test numbering, session record sab us class ke alag,
// baaki class se mix nahi. Isliye har nayi class ko andar ek alag
// number (101, 102, ...) milta hai; paper/screen par teacher ka likha
// naam hi dikhta hai, andar wala number kabhi nahi.
export interface CustomClass {
  id: number; // andar ki pehchan (101 se shuru), paper par nahi chhapta
  name: string; // teacher ka likha naam, waisa hi chhapega
  createdAt: string;
}

export const CUSTOM_CLASSES_KEY = "dpp-custom-classes-v1";
export const STANDARD_CLASSES = [3, 4, 5, 6, 7, 8, 9, 10];
export const FIRST_CUSTOM_CLASS_ID = 101;

interface CustomClassStore { nextId: number; classes: CustomClass[] }

const cleanName = (name: string) => name.trim().replace(/\s+/g, " ");
const nameKey = (name: string) => cleanName(name).toLowerCase();

export function loadCustomClasses(): CustomClass[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CLASSES_KEY);
    if (!raw) return [];
    const x = JSON.parse(raw) as Partial<CustomClassStore> | CustomClass[];
    const list = Array.isArray(x) ? x : x.classes;
    if (!Array.isArray(list)) return [];
    return list.filter((c) => c && Number.isInteger(c.id)
      && c.id >= FIRST_CUSTOM_CLASS_ID && typeof c.name === "string" && c.name.trim())
      .map((c) => ({ id: c.id, name: cleanName(c.name),
        createdAt: typeof c.createdAt === "string" ? c.createdAt : "" }));
  } catch { return []; }
}

function loadStore(): CustomClassStore {
  const classes = loadCustomClasses();
  let nextId = Math.max(FIRST_CUSTOM_CLASS_ID,
    ...classes.map((c) => c.id + 1));
  try {
    const raw = localStorage.getItem(CUSTOM_CLASSES_KEY);
    const x = raw ? JSON.parse(raw) : null;
    if (x && !Array.isArray(x) && Number.isInteger(x.nextId))
      nextId = Math.max(nextId, x.nextId);
  } catch { /* nextId classes se nikal aayega */ }
  return { nextId, classes };
}

function saveStore(store: CustomClassStore) {
  try { localStorage.setItem(CUSTOM_CLASSES_KEY, JSON.stringify(store)); }
  catch { /* quota — class is device par nahi bachegi */ }
}

export const isCustomClassId = (cls: number) => cls >= FIRST_CUSTOM_CLASS_ID;

/** Teacher ki banayi class ka asal class number naam se:
 *  "MJ 05" = Class 5, "MJ 07" = Class 7 (Batch 2, Problem 13) —
 *  inme dusri class ke chapter/sawal kabhi nahi ghusenge.
 *  Naam me class number na mile to undefined (aam custom class). */
export function baseClassOfCustomName(name?: string): number | undefined {
  const clean = (name ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  const mj = clean.match(/^mj\s*0?(\d{1,2})\b/);
  if (mj) { const n = Number(mj[1]); return n >= 3 && n <= 10 ? n : undefined; }
  const cls = clean.match(/^class\s*0?(\d{1,2})\b/);
  if (cls) { const n = Number(cls[1]); return n >= 3 && n <= 10 ? n : undefined; }
  return undefined;
}
export const isStandardClassId = (cls: number) => STANDARD_CLASSES.includes(cls);

/** Paper/screen par dikhne wala naam: nayi class ka teacher-wala naam,
 *  baaki ke liye "Class N". */
export function classDisplayName(cls: number, custom: CustomClass[] = []): string {
  const found = custom.find((c) => c.id === cls);
  return found ? found.name : `Class ${cls}`;
}

/** Naam chalega ya nahi — khaali, bahut lamba, ya pehle se maujood
 *  class (3-10 ya banayi hui) ka naam dobara nahi. */
export function customClassNameError(name: string, custom: CustomClass[]): string {
  const clean = cleanName(name);
  if (!clean) return "empty";
  if (clean.length > 40) return "long";
  const m = /^(?:class\s*)?(\d{1,2})$/i.exec(clean);
  if (m && isStandardClassId(Number(m[1]))) return "exists";
  if (custom.some((c) => nameKey(c.name) === nameKey(clean))) return "exists";
  return "";
}

export function createCustomClass(name: string): CustomClass | null {
  const store = loadStore();
  if (customClassNameError(name, store.classes)) return null;
  const created: CustomClass = { id: store.nextId, name: cleanName(name),
    createdAt: new Date().toISOString() };
  saveStore({ nextId: store.nextId + 1, classes: [...store.classes, created] });
  // Save fail ho jaye (browser storage full) to "class taiyaar hai"
  // jhooth mat bolo — reload par class gayab ho jayegi.
  return loadCustomClasses().some((c) => c.id === created.id) ? created : null;
}

/** Class hatao — sirf list se naam mitega; us class ka record
 *  (Teaching/bank/paper) page wala hissa saaf karta hai. Andar wala
 *  number dobara istemal nahi hoga (nextId aage hi badhega), taaki
 *  purana record nayi class me galti se na ghus jaye. */
export function deleteCustomClass(id: number): CustomClass[] {
  const store = loadStore();
  const classes = store.classes.filter((c) => c.id !== id);
  saveStore({ nextId: store.nextId, classes });
  return classes;
}
