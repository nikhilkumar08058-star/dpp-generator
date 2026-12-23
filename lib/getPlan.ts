import { RD10_CHAPTERS, RD10_SUB_TEMPLATE_TOPICS, chaptersForClass } from "./syllabus";
import type { Chapter } from "./types";
import { baseClassOfCustomName } from "./customClasses";

// Get section percentage plan (Manish order 20 Dec 2026):
// Teaching me add kiya topic Get me khud aayega. Teacher har topic ka %
// aur us chapter ke andar Basic/Moderate/Advance/Olympiad ka % khud dega.
// Chapter ke neeche Teaching wale sub-topic khud aate hain; har sub-topic
// ka % (chapter ke hisse me se) aur uska level % bhi teacher hi dega.
// Kuch fixed nahi, khaali/0% matlab woh hissa nahi aayega.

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
    // Teacher ke haath ki aam spelling galti par DPP rukna nahi chahiye.
    .replace(/airthmetic|arithmatic|arthmetic/g, "arithmetic")
    .replace(/algorithim|algorithem/g, "algorithm")
    .replace(/euclid'?s/g, "euclid")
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
  "basic geometry": "Basic Geometrical Concepts",
  geometry: "Basic Geometrical Concepts",
  // NCERT wala naam "Basic Geometrical Ideas" hai, kitab (RD) wala
  // "Basic Geometrical Concepts" — teacher NCERT naam likhe to
  // chapter mile, atke nahi (23 Dec raat jaanch). Keys norm roop
  // me hain (aakhir ka s norm hata deta hai).
  "basic geometrical idea": "Basic Geometrical Concepts",
  "geometrical idea": "Basic Geometrical Concepts",
  "geometrical concept": "Basic Geometrical Concepts",
  "basic geometric idea": "Basic Geometrical Concepts",
  "basic geometric concept": "Basic Geometrical Concepts",
  "geometrical tool": "Basic Geometrical Tools",
  "basic geometrical tool": "Basic Geometrical Tools",
  "practical geometry": "Basic Geometrical Tools",
  // NCERT ke aam chapter naam -> RD Sharma wala naam (usi class
  // ke andar hi milan hoga, galat class/chapter kabhi nahi).
  "triangle and its propertie": "Properties of Triangles",
  "the triangle and its propertie": "Properties of Triangles",
  "congruence of triangle": "Congruence",
  "simple equation": "Linear Equations in One Variable",
  "exponent and power": "Exponents",
  "perimeter and area": "Mensuration – I",
  "understanding quadrilateral": "Understanding Shapes – II (Quadrilaterals)",
  "introduction to euclid geometry": "Introduction to Euclid's Geometry",
  "euclid geometry": "Introduction to Euclid's Geometry",
  "heron s formula": "Heron's Formula",
  "introduction to trigonometry": "Trigonometric Ratios",
  "application of trigonometry": "Heights and Distances",
  "some application of trigonometry": "Heights and Distances",
  "pair of linear equation in two variable": "Pair of Linear Equations in Two Variables",
  "linear equation in two variable": "Pair of Linear Equations in Two Variables",
  "profit and loss": "Profit and Loss",
  "profit loss": "Profit and Loss",
  // NCERT Class 7 ka "Comparing Quantities" RD Sharma me alag-alag
  // chapter hai; teacher "Comparing Quantity/Proportion" likhe to
  // Proportion wala hissa Ratio and Proportion chapter se milega
  // (MJ 07, Manish 22 Dec — match na milne se DPP AI ke bharose atak
  // jata tha). Khoj phir bhi usi class ke andar rehti hai.
  "comparing quantity proportion": "Ratio and Proportion",
  "comparing quantitie": "Ratio and Proportion",
  "comparing quantity": "Ratio and Proportion",
  patterns: "Shapes and Patterns",
  pattern: "Shapes and Patterns",
  "money unitary method": "Money and Unitary Method",
  money: "Money and Unitary Method",
  "unitary method": "Money and Unitary Method",
  symmetry: "Symmetry and Patterns",
  polygon: "Basic Geometrical Concepts",
  polygons: "Basic Geometrical Concepts",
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
  // Aadha milan (Speed and Distance -> Heights and Distances jaisa)
  // galat chapter de deta tha — ab pakka milan hi chalega, warna
  // chapter teacher ke apne naam se AI/bank se banega.
  return contain === 1 ? 85 : jaccard >= 0.66 ? 70 + jaccard * 10 : 0;
}

export function chaptersOfClass(cls: number): Chapter[] {
  return cls === 10 ? RD10_CHAPTERS : chaptersForClass(cls);
}

/** Teacher ke chapter naam ko usi class ke chapter se milao (chapter-only).
 *  Custom class (MJ 05/MJ 07, id 101+) ka apna syllabus list nahi hai —
 *  pehle match hi nahi milta tha, chapter photo-chapter ban jata tha,
 *  template sawal band ho jate the aur AI fail hote hi DPP generate
 *  nahi hota tha (Manish 22 Dec). Custom class me sab classes ke
 *  chapter me naam milao, taaki wahi chapter ke sawal ban sakein. */
export function matchTeachingTopic(
  cls: number, name: string, className?: string, baseClass?: number,
): TopicMatch | null {
  // MJ 05 = Class 5, MJ 07 = Class 7 pakka (Batch 2): naam me class
  // number ho to sirf usi class ke chapter milenge, dusri class ka
  // ek-naam wala chapter (jaise Fractions) kabhi nahi ghusega.
  const base = cls >= 101
    ? (Number.isInteger(baseClass) ? baseClass : baseClassOfCustomName(className))
    : undefined;
  // Class 11/12 ka ready syllabus list nahi hai — chapter teacher ke
  // apne naam se AI/bank se banega, neeche ki class ka chapter kabhi nahi.
  if (base !== undefined && base > 10) return null;
  const chapters = cls >= 101
    ? base
      ? chaptersOfClass(base)
      : [3, 4, 5, 6, 7, 8, 9, 10].flatMap((c) => chaptersOfClass(c))
    : chaptersOfClass(cls);
  // Teacher chapter/sub-topic ek saath slash se likh sakta hai
  // ("Comparing Quantity/Proportion", "Money/Unitary Method") — poora
  // naam aur slash ke dono hisse, teeno se milan try karo, warna
  // chapter match hi nahi hota aur DPP AI ke bharose atak jata hai.
  const parts = [name, ...name.split(/[/|]/).map((p) => p.trim()).filter(Boolean)];
  const probes = [...new Set(parts.flatMap((p) => {
    const a = ALIASES[norm(p)];
    return a && norm(a) !== norm(p) ? [a, p] : [p];
  }))];
  let best: { s: number; m: TopicMatch } | null = null;
  for (const chapter of chapters) {
    for (const cand of [chapter.nameEn, chapter.nameHi]) {
      const s = Math.max(...probes.map((probe) => score(probe, cand)));
      if (s && (!best || s > best.s)) best = { s, m: { chapter, matchedName: chapter.nameEn } };
    }
  }
  if (best && best.s >= 85) return best.m;
  // Dusra mauka: naam ka chapter is class me na ho to usi vishay ke
  // sabse paas wale chapter se milao (Circle -> Basic Geometry,
  // Class 5 me alag Circles chapter hai hi nahi). Galat class ka
  // chapter tab bhi nahi aayega — khoj isi class ke andar hai.
  const fallback = FALLBACK_ALIASES[norm(name)];
  if (fallback) {
    for (const chapter of chapters) {
      if (score(fallback, chapter.nameEn) >= 85)
        return { chapter, matchedName: chapter.nameEn };
    }
  }
  return best && best.s >= 70 ? best.m : null;
}

const FALLBACK_ALIASES: Record<string, string> = {
  circle: "Basic Geometrical Concepts",
  circles: "Basic Geometrical Concepts",
  "angle polygon circle": "Basic Geometrical Concepts",
  "shape and pattern": "Symmetry and Patterns",
};

export interface SubTopicMatch {
  topicId: string;
  matchedName: string;
  /** Us sub-topic ke apne template sawal bank me hain ya nahi. */
  hasQuestions: boolean;
}

/**
 * Teacher ke sub-topic naam ko usi chapter ke syllabus sub-topic se milao.
 * Naam pakka mile tabhi match — aadha-adhura milan par dusre sub-topic ke
 * sawal iske naam par kabhi nahi diye jayenge, imaandaar message aayega.
 * RD Sharma Class 10 me kuch sub-topic (jaise Centroid) ka seedha template
 * map nahi hai: naam milne par bhi hasQuestions=false rahega.
 */
// Teacher ke likhe sub-topic ke aam naam -> usi chapter ka syllabus
// sub-topic. RD Sharma ke Real Numbers chapter me teacher aksar book ke
// heading likhta hai (Introduction, Divisibility, Euclid's division
// algorithm...) — ye naam seedhe syllabus list me nahi hain, isliye pehle
// Get yahin ruk jata tha aur DPP generate hi nahi hota tha.
const SUB_ALIASES: Record<string, string> = {
  introduction: "Fundamental Theorem of Arithmetic",
  intro: "Fundamental Theorem of Arithmetic",
  divisibility: "Euclid's Division Lemma",
  "euclid division algorithm": "Euclid's Division Lemma",
  "euclid division lemma": "Euclid's Division Lemma",
  "fundamental theorem of arithmetic": "Fundamental Theorem of Arithmetic",
  "the fundamental theorem of arithmetic": "Fundamental Theorem of Arithmetic",
  "some application of the fundamental theorem of arithmetic": "HCF and LCM",
  "application of the fundamental theorem of arithmetic": "HCF and LCM",
  "finding hcf and lcm of positive integer": "HCF and LCM",
  "hcf and lcm of positive integer": "HCF and LCM",
};

/** Is sub-topic ke apne taiyaar template sawal hain kya?
 *  Class 3-9: har sub-topic ke apne skill template hain.
 *  Class 10 RD: topicMap wala purana template YA sub-topic ke
 *  apne template (class10SubTemplates) — dono me se ek ho to
 *  sub-topic akela chalega. Pehle sirf topicMap dekha jata tha,
 *  isliye 11 sub-topic khaali dikhte the (Batch A, point 3). */
export function subTopicHasQuestions(chapter: Chapter, topicId: string): boolean {
  if (!chapter.templateChapterId) return true;
  return Object.values(chapter.topicMap ?? {}).includes(topicId)
    || RD10_SUB_TEMPLATE_TOPICS.has(topicId);
}

export function matchTeachingSubTopic(chapter: Chapter, name: string): SubTopicMatch | null {
  const alias = SUB_ALIASES[norm(name)];
  if (alias) {
    const topic = chapter.topics.find((t) => norm(t.nameEn) === norm(alias));
    if (topic) {
      const hasQuestions = subTopicHasQuestions(chapter, topic.id);
      return { topicId: topic.id, matchedName: topic.nameEn, hasQuestions };
    }
  }
  let best: { s: number; topicId: string; matchedName: string } | null = null;
  let tie = false;
  for (const topic of chapter.topics) {
    const s = Math.max(score(name, topic.nameEn), score(name, topic.nameHi));
    if (!s) continue;
    if (!best || s > best.s) { best = { s, topicId: topic.id, matchedName: topic.nameEn }; tie = false; }
    else if (s === best.s && topic.id !== best.topicId) tie = true;
  }
  // Sub-topic me sakht milan: exact ya poora chhota naam andar ho (85+).
  // Do sub-topic barabar milein to andaza nahi — match nahi mana jayega.
  if (!best || best.s < 85 || tie) return null;
  const hasQuestions = subTopicHasQuestions(chapter, best.topicId);
  return { topicId: best.topicId, matchedName: best.matchedName, hasQuestions };
}


export interface SubTopicChapterMatch {
  chapter: Chapter;
  /** Us chapter ka topicId (Class 3-5 me ek hi main topic), ya
   *  poora chapter chalega to chapter-fallback nishan. */
  topicId: string;
  matchedName: string;
}

export interface ChapterNameSubMatch {
  chapter: Chapter;
  topicId: string;
  matchedName: string; // sub-topic ka naam
  chapterName: string;
}

/** Chapter ke naam par akela sub-topic likha ho to bandish pakki
 *  (error list Batch A, point 1): MJ 05 me teacher ne chapter
 *  "Patterns" akela likha, par poora "Symmetry and Patterns"
 *  chapter chal gaya aur Symmetry ke sawal ghus gaye — ulta bhi.
 *  Niyam sab classes me: likha naam kisi chapter ka poora naam na
 *  ho, par us chapter ke kisi sub-topic ka pakka naam ho, to
 *  sawal sirf usi sub-topic ke aayenge. Poora chapter chahiye to
 *  teacher poora chapter naam likhega ("Symmetry and Patterns").
 *  Sub-topic baantne wala rasta pehle se sahi tha, ye chapter-
 *  naam-akela wala rasta hai. */
export function matchChapterNameAsSubTopic(
  cls: number, name: string, className?: string, baseClass?: number,
): ChapterNameSubMatch | null {
  const match = matchTeachingTopic(cls, name, className, baseClass);
  if (!match) return null;
  const chapter = match.chapter;
  // Poora chapter naam likha hai to poora chapter hi chalega.
  if (norm(name) === norm(chapter.nameEn) || norm(name) === norm(chapter.nameHi))
    return null;
  if (chapter.topics.length < 2) return null;
  const sub = matchTeachingSubTopic(chapter, name);
  if (!sub) return null;
  // Sirf pakka naam-milan: "Patterns"/"Pattern" = Patterns sub-topic.
  // Aadha milan ("Polygon" -> "Curves and Polygons") par bandish
  // nahi lagegi, warna poora chapter chahne wala teacher atkega.
  if (norm(name) !== norm(sub.matchedName)) return null;
  return { chapter, topicId: sub.topicId,
    matchedName: sub.matchedName, chapterName: chapter.nameEn };
}

/** Sub-topic ka naam khud ek chapter ho to wahi chapter chalao.
 *  Manish 22 Dec: MJ 05 me "Basic geometry" chapter ke andar
 *  "Symmetry" sub-topic chuna, par Symmetry us chapter ke syllabus
 *  sub-topic me hai hi nahi — woh Class 5 ka alag chapter hai.
 *  Match null hone se template band ho gaye aur ek bhi sawal nahi
 *  bana. Ab sub-topic naam usi class ke kisi chapter se pakka mile
 *  to sawal usi chapter se banege (dusri class kabhi nahi). */
export function matchSubTopicAsChapter(
  cls: number, chapter: Chapter, subName: string,
  className?: string, baseClass?: number,
): SubTopicChapterMatch | null {
  const m = matchTeachingTopic(cls, subName, className, baseClass);
  if (!m) return null;
  // Sub-topic naam usi chapter se mile (MJ 05 Basic Geometry ke
  // andar Polygon/Circle — dono usi chapter ke hisse hain, alag
  // chapter nahi) to wahi chapter ke sawal chalein. Pehle yahan
  // null milta tha, slice photo-sub ban jata tha aur 100 sawal
  // wala Test Paper template raste par ruk jata tha (22 Dec).
  // Naam dusre chapter se mile to neeche wala rasta waisa hi hai.
  // Naam us chapter ke kisi sub-topic se bhi mile (jaise
  // "Symmetry" chapter ke andar "Symmetry" sub-topic) to wahi
  // sub-topic chalega — Patterns ke sawal Symmetry me nahi
  // ghusenge (Batch B point 13). Na mile to poora chapter.
  const sub = matchTeachingSubTopic(m.chapter, subName);
  const topicId = sub ? sub.topicId
    : m.chapter.topics.length === 1
      ? m.chapter.topics[0].id : `chapter-fallback:${m.chapter.id}`;
  return { chapter: m.chapter, topicId,
    matchedName: sub ? sub.matchedName : m.matchedName };
}

/**
 * Percentage -> sawal ginti, largest remainder. Total bilkul utna hi.
 * minOne=true (Get ka chapter/sub-topic/level hisaab): teacher ne jis
 * hisse me percentage bhara hai use kam se kam 1 sawal milega — chhota
 * slice (jaise Basic 10%) 0 par atak kar DPP nahi rokega, hisaab sabse
 * bade hisse se 1 sawal lekar adjust hoga, total exact rahega.
 * mins array diya jaye to har hisse ko kam se kam utne sawal milenge
 * (chapter/sub-topic ko uske andar ke bhare level jitne, taaki andar
 * ka chhota level slice bhi 0 na pade).
 * Kul sawal kam-se-kam hisaab se kam hon to ye mumkin nahi, tab purana
 * hisaab chalega aur screen imaandaar message degi.
 */
export function allocate(total: number, percents: number[], minOne: boolean | number[] = false): number[] {
  const exact = percents.map((p) => (Math.max(0, p) / 100) * total);
  const out = exact.map((x) => Math.floor(x));
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = exact
    .map((x, i) => ({ i, frac: x - Math.floor(x), p: percents[i] }))
    .filter((x) => x.p > 0)
    .sort((a, b) => b.frac - a.frac || b.p - a.p);
  let k = 0;
  while (left > 0 && order.length) { out[order[k % order.length].i]++; left--; k++; }
  if (minOne) {
    const mins = percents.map((p, i) =>
      p > 0 ? Math.max(1, Array.isArray(minOne) ? Math.floor(minOne[i] ?? 1) : 1) : 0);
    if (total >= mins.reduce((a, b) => a + b, 0)) {
      for (let i = 0; i < percents.length; i++) {
        while (out[i] < mins[i]) {
          // Donor: jis hisse ko uske exact hisse se sabse zyada mila hai
          // aur jo apne kam-se-kam hisse se upar hai — wahan se 1 lo.
          let donor = -1, bestSurplus = -Infinity;
          for (let j = 0; j < percents.length; j++) {
            if (out[j] <= mins[j]) continue;
            const surplus = out[j] - exact[j];
            if (surplus > bestSurplus || (surplus === bestSurplus && donor >= 0 && out[j] > out[donor])) {
              donor = j; bestSurplus = surplus;
            }
          }
          if (donor < 0) break;
          out[donor]--; out[i]++;
        }
      }
    }
  }
  return out;
}
