import { RD10_CHAPTERS, chaptersForClass } from "./syllabus";
import type { Chapter } from "./types";

// Get section percentage plan (Manish order 20 Dec 2026):
// Teaching me add kiya topic Get me khud aayega. Teacher har topic ka %
// aur us chapter ke andar Basic/Moderate/Advance/Olympiad ka % khud dega.
// Manish order: pehle CHAPTER wala, topic/sub-topic % baad me — isliye
// yahan sirf chapter match hota hai, sub-topic par sawal seemit nahi hote.
// Kuch fixed nahi, 0% matlab woh hissa nahi aayega.

export type LevelKey = "basic" | "moderate" | "advance" | "olympiad";
export const LEVEL_KEYS: LevelKey[] = ["basic", "moderate", "advance", "olympiad"];
export const LEVEL_PRESET: Record<LevelKey, string> = {
  basic: "basic", moderate: "medium", advance: "advance", olympiad: "olympiad",
};

export interface TopicMatch {
  chapter: Chapter;
  matchedName: string;
}

const norm = (s: string) =>
  s.toLowerCase()
    .replace(/co-?ordinate/g, "coordinate")
    .replace(/[^a-z0-9\u0900-\u097f ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w))
    .join(" ");

const tokens = (s: string) => new Set(norm(s).split(" ").filter(Boolean));

// Teacher ke likhe naam ke aam roop -> kitab wala naam.
const ALIASES: Record<string, string> = {
  polynomial: "Polynomials",
  trigonometry: "Trigonometric Ratios",
  trig: "Trigonometric Ratios",
  "coordinate geometry": "Co-ordinate Geometry",
  ap: "Arithmetic Progressions",
  "arithmetic progression": "Arithmetic Progressions",
  "linear equation": "Pair of Linear Equations in Two Variables",
  "quadratic equation": "Quadratic Equations",
  "real number": "Real Numbers",
  circle: "Circles",
  triangle: "Triangles",
  statistic: "Statistics",
  "height and distance": "Heights and Distances",
  "surface area and volume": "Surface Areas and Volumes",
  "area related to circle": "Areas Related to Circles",
};

function score(teacher: string, candidate: string): number {
  const a = norm(teacher), b = norm(candidate);
  if (!a || !b) return 0;
  if (a === b) return 100;
  if (a.includes(b) || b.includes(a)) return 90;
  const ta = tokens(teacher), tb = tokens(candidate);
  const hit = [...ta].filter((w) => tb.has(w)).length;
  if (!hit) return 0;
  const contain = hit / Math.min(ta.size, tb.size);
  const jaccard = hit / new Set([...ta, ...tb]).size;
  // Saare chhote naam ke shabd mil jayein to pakka match; warna aadhe se
  // zyada milna chahiye — galat chapter ke sawal chup-chaap kabhi nahi.
  return contain === 1 ? 85 : jaccard >= 0.5 ? 70 + jaccard * 10 : 0;
}

export function chaptersOfClass(cls: number): Chapter[] {
  return cls === 10 ? RD10_CHAPTERS : chaptersForClass(cls);
}

/** Teacher ke chapter naam ko usi class ke chapter se milao (chapter-only). */
export function matchTeachingTopic(cls: number, name: string): TopicMatch | null {
  const chapters = chaptersOfClass(cls);
  const alias = ALIASES[norm(name)];
  const probe = alias ?? name;
  let best: { s: number; m: TopicMatch } | null = null;
  for (const chapter of chapters) {
    for (const cand of [chapter.nameEn, chapter.nameHi]) {
      const s = score(probe, cand);
      if (s && (!best || s > best.s)) best = { s, m: { chapter, matchedName: chapter.nameEn } };
    }
  }
  // Sirf chapter match — topic/sub-topic wala change Manish baad me
  // karwayega, tab tak naam chapter se na mile to imaandaar message.
  return best && best.s >= 70 ? best.m : null;
}

/** Percentage -> sawal ginti, largest remainder. Total bilkul utna hi. */
export function allocate(total: number, percents: number[]): number[] {
  const exact = percents.map((p) => (Math.max(0, p) / 100) * total);
  const out = exact.map((x) => Math.floor(x));
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = exact
    .map((x, i) => ({ i, frac: x - Math.floor(x), p: percents[i] }))
    .filter((x) => x.p > 0)
    .sort((a, b) => b.frac - a.frac || b.p - a.p);
  let k = 0;
  while (left > 0 && order.length) { out[order[k % order.length].i]++; left--; k++; }
  return out;
}
