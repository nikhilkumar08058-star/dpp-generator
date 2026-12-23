// Hybrid model (Manish order 20 Dec 2026, "okay ab banaiye"):
// DPP hamesha bank se turant bane; Teaching photo peeche AI se padhi jaye,
// AI apne naye sawal banaye (book copy nahi, digit-badal rata nahi —
// concept wahi, har sawal ka angle alag), alag check pass ho tabhi bank
// me jude. AI fail/limit ho to photo feedback se team tak jaati hi hai,
// DPP bank se banta rehta hai — user kabhi ruke nahi.
import { fingerprint, hasNearDuplicate, patternKey, semanticSimilarity, structuralKey } from "./duplicates";
import { DIRECTIONS, type Direction } from "./direction";
import type { Difficulty, Question } from "./types";
import type { LevelKey } from "./getPlan";
import { englishOptionText, isSubjectiveOnlyQuestion, mcqOptionsProblem, repairEnglishAnswer } from "./mcqOptions";
import { cleanDecimalNumbers } from "./mathText";
import { applyFigureRule, sanitizeFigure, type FigureSpec } from "./figure";
import { completeEnglishQuestion, englishMissingPartProblem, figureAnswerLabel, questionQualityProblem, stripFigureAnswer } from "./questionQuality";
import { refillFailPatch, refillSuccessPatch } from "./refillRetry";
import { namesMatch, questionOutOfScope, subNamesMatch } from "./sourceScope";
export { refillBackoffMs, refillDue, REFILL_BACKOFF_HOURS } from "./refillRetry";

export const HYBRID_LEVELS: LevelKey[] = ["basic", "moderate", "advance", "olympiad"];
export const HYBRID_DIFFICULTY: Record<LevelKey, Difficulty> = {
  basic: 1, moderate: 2, advance: 4, olympiad: 5,
};
// Manish ke diye angle — har sawal ek alag angle, lagatar do ek jaise nahi.
export const HYBRID_ANGLES: { key: Direction; hi: string }[] = [
  { key: "direct", hi: "seedha sawal" },
  { key: "reverse", hi: "ulta sawal (jawab diya, sawal/number dhundho)" },
  { key: "mistake", hi: "galti pakdo (hal diya, galti kahan)" },
  { key: "statement", hi: "sahi-galat statement, kyun ke saath" },
  { key: "two-concept", hi: "do concept jod kar" },
  { key: "real-life", hi: "asal zindagi ki kahani (dukaan/khet/paisa/samay)" },
  { key: "table-graph", hi: "table/pattern dekh kar niyam" },
  { key: "pattern", hi: "sabse bada/chhota ya pattern ka agla" },
  { key: "estimate", hi: "bina poora hisaab andaza, phir pakka jawab" },
  { key: "why-proof", hi: "kyun wala sawal (wajah/saboot)" },
];

export interface AiDraft {
  level: LevelKey;
  type: "mcq" | "solve";
  angle: string;
  textHi: string;
  textEn: string;
  options?: string[];
  optionsEn?: string[]; // English paper ke vikalp (AI de to)
  answer: string;
  answerEn?: string; // English Answer Key ke liye pakka jawab
  solutionHi: string;
  solutionEn?: string; // English Answer Key ke liye hal (Batch B)
  subTopic?: string; // poora chapter PDF: AI ne pehchana sub-topic
  figure?: FigureSpec; // figure based sawal: asli figure paper par
}

export const normName = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9\u0900-\u097f ]+/g, " ").replace(/\s+/g, " ").trim();

// Source-figure system sab classes ke liye (Manish 22 Dec latest):
// source/PDF me jo figure type hai, DPP me usi type ki aakriti naap
// ke saath bane — MJ 05, MJ 07 aur purani Class 3-10 sab me.
// Figure sirf wahi jahan sawal ko zaroorat ho, galat figure nahi.
export const isMj05Class = (className?: string) =>
  normName(className ?? "").replace(/ /g, "") === "mj05";
export const MJ05_FIGURE_KINDS = new Set([
  "protractor", "angle", "semicircle", "clock", "ruler",
  "set-square", "compass", "fraction-bar", "grid",
]);
export function gateMj05Figures<T extends {
  textHi: string; textEn?: string; figure?: FigureSpec;
}>(drafts: T[], _className?: string, sourceFigure = false): T[] {
  // Sab classes me source figure chalega — koi class gate nahi.
  // Par photo/PDF mode hone se har figure pakki nahi hoti
  // (Manish 22 Dec raat, sawal 18): source type ki figure tabhi
  // rahegi jab sawal ko sach me chahiye ho; saara data text me
  // ho to sajawat figure hat jayegi, text bhi saaf hoga.
  return drafts.map((d) => applyFigureRule(d, sourceFigure));
}

// Sab classes ki khaas shartein (Manish 22 Dec latest): book ki
// language, usi class ka level, figure zabardasti nahi — source
// figure usi type ka, naap ke saath, sab classes me.
export const MJ05_AI_RULE = `Sab classes wali khaas shartein (pakki):
(क) Book ki language: DPP ke sawal ki language अध्यापक ki di hui book/photo/PDF ke hisaab se rakho — book me jis tarah ki bhasha, shabd aur sawal poochhne ka dhang hai, DPP me waisa hi rakho. Apni taraf se alag bhasha/dhang mat lao.
(ख) Usi class ka level: bachcha jis class ka hai, sawal ka level usi class ke hisaab se rakho — Basic, Moderate, Advance aur Olympiad sab usi class ke hisaab se hon, jaise us class ka Advance/Olympiad hota hai. Upar ki class ka topic, bhasha ya kathinai bilkul nahi. Level dheere-dheere increase karne wala koi naya system nahi hai — level waisa hi rahega jaisa purani classes me hai.
(ग) Figure zabardasti nahi: figure sirf wahan banao jahan sawal figure ke bina bane hi na — kon naapna, aakriti me chhupa hissa, graph/chart padhna — ya source photo/PDF me figure hai. Jahan saara data sawal ke text me hai wahan figure bilkul mat lagao, geometry me bhi nahi. Time and Work, paisa, sankhya jaise sawalo me figure zabardasti bilkul mat lagao — aise sawal bina figure ke, saaf text me banein. Source me jis type ki figure hai, DPP me usi type ki aakriti naap ke saath bane (niyam 18).`;

// Refill (bank bharna) me source photo saath nahi hota — sab
// classes me purane bank sawal ke saath uske figure ka type bhi
// bhejo, taaki peeche bane sawal me bhi waisa hi figure bane.
export function referenceTextsForRefill(
  questions: { textHi: string; figure?: FigureSpec }[],
  className?: string,
): string[] {
  void className;
  return questions.map((q) => q.figure
    ? `${q.textHi} [Figure type: ${q.figure.kind}`
      + `${q.figure.labels?.length ? `, naap/naam: ${q.figure.labels.join(", ")}` : ""}`
      + `${q.figure.values?.length ? `, values: ${q.figure.values.join(", ")}` : ""}`
      + ` — refill me figure chahiye to isi type ki aakriti naap ke saath banao, bina-zaroorat figure mat lagao]`
    : q.textHi);
}

// Bug/underline/ajeeb format wala sawal bank me kabhi nahi (Manish shikayat).
const BAD_FORMAT = /(__|\*\*|```|\$\$|\\frac|\\sqrt|\\times|\\cdot|TODO|lorem|XXX|\[object|undefined|null\])/i;

// Level tag sawal text me kabhi nahi (Manish 20 Dec): AI galti se
// "[उन्नत/Enrichment]" jaisa tag likh de to bank me jaane se pehle hata do.
const LEVEL_TAG = /^\s*[\[(]\s*(उन्नत|enrichment|basic|moderate|advance|olympiad|बेसिक|एडवांस)[^\])]*[\])]\s*/i;
// "उन्नत:" / "Advance level:" jaisa bina-bracket label aur beech me ghusa
// "[Advance]" tag bhi hatao — level andar ki baat hai, sawal me kabhi nahi.
const LEVEL_LABEL = /^\s*(?:उन्नत|enrichment|basic|moderate|advance|advanced|olympiad|बेसिक|मध्यम|एडवांस|ओलंपियाड)(?:\s+level)?\s*[:\-–]\s*/i;
const LEVEL_TAG_ANYWHERE = /\s*[\[(]\s*(?:उन्नत|enrichment|basic|moderate|advance|advanced|olympiad|बेसिक|मध्यम|एडवांस|ओलंपियाड)[^\])]*[\])]/gi;
export const stripLevelTag = (t: string) => t
  .replace(LEVEL_TAG, "").replace(LEVEL_LABEL, "")
  .replace(LEVEL_TAG_ANYWHERE, " ").replace(/[ \t]+/g, " ").trim();

/** AI ka diya English jawab saaf ho to wahi, warna yahin anuvaad —
 *  English Answer Key me Hindi jawab kabhi nahi (Batch A, point 4). */
function answerEnOf(d: Record<string, unknown>, answer: string): string | undefined {
  const raw = typeof d.answerEn === "string"
    ? cleanDecimalNumbers(d.answerEn.trim().slice(0, 300)) : "";
  // Aadha-English/toota jawab ("√2 irrational is") bank me save
  // nahi hoga — sudhre to wahi, na sudhre to Hindi jawab ka
  // saaf anuvaad (Batch B, point 7).
  if (raw && !/[\u0900-\u097f]/.test(raw)) {
    const repaired = repairEnglishAnswer(raw);
    if (repaired) return repaired;
  }
  return englishOptionText(answer) ?? undefined;
}

/** AI ka diya English hal saaf ho to wahi; na ho to khaali —
 *  English key me Hindi hal kabhi nahi jayega, data taiyaar
 *  hone par hi chhapega (Batch B, point 7). */
function solutionEnOf(d: Record<string, unknown>): string | undefined {
  const raw = typeof d.solutionEn === "string"
    ? cleanDecimalNumbers(d.solutionEn.trim().slice(0, 2000)) : "";
  return raw && raw.length >= 8 && !/[\u0900-\u097f]/.test(raw)
    ? raw : undefined;
}

export function cleanDraft(raw: unknown, classNo?: number,
  scope?: string[] | null): AiDraft | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as Record<string, unknown>;
  const s = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const level = HYBRID_LEVELS.includes(d.level as LevelKey) ? (d.level as LevelKey) : null;
  const type = d.type === "mcq" ? "mcq" : d.type === "solve" || d.type === "subjective" ? "solve" : null;
  // Lambe dashamlav (5.555555555555555, 55.00000000000001) AI draft
  // me bhi yahi gol karo — sawal, jawab, hal aur vikalp ek saath
  // saaf hon, Answer Key aur vikalp ka maan alag na dikhe
  // (Manish 22 Dec 2026). Bhinn 22/7 waisa hi rahega.
  const textHi = cleanDecimalNumbers(stripLevelTag(s(d.textHi, 2000))); // lengthy example-type sawal bhi aaye
  // English fragment bank me jaane se pehle poora sawal bane
  // (Batch B, point 12) — record me bhi fragment nahi rahega.
  const textEn = completeEnglishQuestion(
    cleanDecimalNumbers(stripLevelTag(s(d.textEn, 2000))));
  let answer = cleanDecimalNumbers(s(d.answer, 300));
  const solutionHi = cleanDecimalNumbers(s(d.solutionHi, 2000));
  if (!level || !type || textHi.length < 25 || !answer || solutionHi.length < 20) return null;
  // Dayra gate draft saaf hote hi (Batch B, point 4): dayra
  // diya ho to bahar ka AI sawal yahin rukega, checker/paper
  // tak jayega hi nahi — har refill rasta isi se guzarta hai.
  if (scope?.length && questionOutOfScope({ textHi, textEn }, scope))
    return null;
  if (BAD_FORMAT.test(textHi) || BAD_FORMAT.test(answer) || BAD_FORMAT.test(solutionHi)) return null;
  // Quality bandish (Batch 2): adhoora sawal, na-mumkin ganit
  // (na-mumkin tribhuj jaisi shart), do-hissa sawal me ek hisse ka
  // jawab — AI draft bank me kabhi nahi jayega.
  if (englishMissingPartProblem(textHi, textEn)) return null;
  if (questionQualityProblem({ textHi, textEn, answer, solutionHi,
    classNo: Number.isInteger(classNo) && (classNo as number) >= 3
      && (classNo as number) <= 12 ? classNo : undefined,
    figure: sanitizeFigure(d.figure) })) return null;
  // Checker sakht (Batch 3): figure par jawab chhapa draft pass
  // nahi hoga — label hata kar chalana purane bank/template ke
  // liye hai, naye AI draft ko saaf reject karo, top-up se naya aayega.
  if (figureAnswerLabel(sanitizeFigure(d.figure), answer, textHi))
    return null;
  // English roop me Hindi akshar ho to draft reject — English
  // paper me Hindi kabhi nahi (khaali textEn chalega, anuvaad
  // baad me tukdo me banega).
  const textEnRaw = s(d.textEn, 2000);
  if (textEnRaw && /[\u0900-\u097f]/.test(textEnRaw)) return null;
  // textHi Devanagari me hi ho (live test me Roman Hindi aa gaya tha).
  // HCF/LCM jaise chhote English shabd chalenge, poora Roman nahi.
  const deva = (textHi.match(/[\u0900-\u097f]/g) ?? []).length;
  const latin = (textHi.match(/[A-Za-z]/g) ?? []).length;
  if (deva < 15 || latin > deva) return null;
  // Manish 21 Dec: Hindi medium me Roman Hindi bilkul nahi — naam/
  // ikayi (HCF, LCM, sin, cm, x, y) chhod kar 2 se zyada English
  // shabd hon to sawal bank me nahi jayega.
  const ALLOWED = new Set(["hcf", "lcm", "sin", "cos", "tan", "cm", "mm", "km", "kg", "x", "y", "a", "b", "c", "d"]);
  const latinWords = (textHi.match(/[A-Za-z]+/g) ?? [])
    .filter((w) => !ALLOWED.has(w.toLowerCase()));
  if (latinWords.length > 2) return null;
  // "Tarika likhiye / karan likhiye / samjhaiye" wala AI sawal MCQ
  // me kabhi nahi (Manish 22 Dec 2026) — use subjective bana do,
  // vikalp hata do. Jawab akshar (b) me ho to vikalp wala maan
  // jawab ban jayega, taaki Answer Key saaf rahe.
  let effType: "mcq" | "solve" = type;
  if (type === "mcq" && isSubjectiveOnlyQuestion(textHi, textEn)) {
    effType = "solve";
    if (Array.isArray(d.options)) {
      const opts = d.options.map((o) => cleanDecimalNumbers(s(o, 200))).filter(Boolean);
      const stripped = answer.replace(/^\s*\(?\s*[a-dA-D]\s*[).]\s+/, "").trim();
      if (opts.includes(stripped)) answer = stripped;
      else {
        const letter = answer.replace(/[().\s]/g, "").toLowerCase();
        const idx = "abcd".indexOf(letter);
        if (letter.length === 1 && idx >= 0 && opts[idx]) answer = opts[idx];
      }
    }
  }
  let options: string[] | undefined;
  let optionsEn: string[] | undefined;
  if (effType === "mcq") {
    // English vikalp AI de to saaf 4 hon, warna chhod do — English
    // paper me aisa sawal anuvaad/ready-check se hi jayega (22 Dec).
    if (Array.isArray(d.optionsEn)) {
      const oeRaw = d.optionsEn.map((o) => cleanDecimalNumbers(s(o, 200))).filter(Boolean);
      const oe = oeRaw.map((o) => repairEnglishAnswer(o));
      if (oe.length === 4 && oe.every((o) => o !== null)
        && new Set(oe).size === 4
        && (oe as string[]).every((o) => !/[\u0900-\u097f]/.test(o)))
        optionsEn = oe as string[];
    }
    if (!Array.isArray(d.options)) return null;
    options = d.options.map((o) => cleanDecimalNumbers(s(o, 200))).filter(Boolean);
    if (options.length !== 4 || new Set(options).size !== 4) return null;
    if (options.some((o) => BAD_FORMAT.test(o))) return null;
    // Jawab option ke roop me ho, ya (a)/(b) akshar me — dono chalega,
    // par bank me jawab hamesha option wala roop rahega (Answer Key saaf).
    // "(a) 3" jaisa akshar+option roop bhi chalega, akshar hata kar.
    if (!options.includes(answer)) {
      const stripped = answer.replace(/^\s*\(?\s*[a-dA-D]\s*[).]\s+/, "").trim();
      if (options.includes(stripped)) answer = stripped;
    }
    if (!options.includes(answer)) {
      const letter = answer.replace(/[().\s]/g, "").toLowerCase();
      const idx = "abcd".indexOf(letter);
      if (idx < 0 || letter.length !== 1) return null;
      if (mcqOptionsProblem(options, options[idx])) return null;
      return { level, type: effType, angle: s(d.angle, 40), textHi, textEn,
        options, optionsEn, answer: options[idx],
        answerEn: answerEnOf(d, options[idx]), solutionHi,
        solutionEn: solutionEnOf(d), subTopic: s(d.subTopic, 200) || undefined, figure: stripFigureAnswer({ textHi, answer: options[idx], figure: sanitizeFigure(d.figure) }).figure };
    }
  }
  // Na-mumkin vikalp wala AI sawal bank me nahi (sawal 37 wali galti).
  // Gol karne ke baad dohraaya vikalp bhi yahi rukega.
  if (effType === "mcq" && mcqOptionsProblem(options, answer)) return null;
  return { level, type: effType, angle: s(d.angle, 40), textHi, textEn,
    options, optionsEn, answer, answerEn: answerEnOf(d, answer), solutionHi,
    solutionEn: solutionEnOf(d), subTopic: s(d.subTopic, 200) || undefined,
    figure: stripFigureAnswer({ textHi, answer, figure: sanitizeFigure(d.figure) }).figure };
}

export function draftDirection(d: AiDraft): Direction {
  return (DIRECTIONS as string[]).includes(d.angle) ? (d.angle as Direction) : "direct";
}

/**
 * Sakht jaanch: digit-badla rata (same structural shape, number badla ho
 * tab bhi), exact duplicate, aur kareebi semantic duplicate — teeno reject.
 * Bank ke saath-saath isi batch ke pehle sawalo se bhi milan hota hai.
 */
export function isRataOrDuplicate(
  d: AiDraft, topicId: string,
  pool: { textHi: string; topicId: string; fingerprint: string; structuralKey: string }[],
): boolean {
  const fp = fingerprint(d.textHi);
  const sk = structuralKey(d.textHi, topicId);
  const pk = patternKey(d.textHi);
  for (const q of pool) {
    if (q.fingerprint === fp) return true;
    // Same shape = wahi sawal, sirf digit/naam badla — rata, reject.
    if (q.structuralKey === sk) return true;
    // Jagah/naam/number/hidayat badla copy-paste bhi rata hai, sub-topic
    // alag ho tab bhi (Manish 21 Dec, sawal 39-40). Purane bank ke
    // stored key par bharosa nahi — text se pattern dobara ginna hai.
    if (patternKey(q.textHi) === pk) return true;
    if (q.topicId === topicId && semanticSimilarity(d.textHi, q.textHi) >= 0.88) return true;
  }
  // Chhota shabd-badlav wala copy-paste bhi bank me nahi ghusega.
  if (hasNearDuplicate(d.textHi, pool)) return true;
  return false;
}

export interface HybridMeta {
  classNo: number;
  className?: string; // teacher ki banayi class ka naam
  chapterId: string;
  topicId: string;
  chapterName: string; // teacher ka likha naam
  subTopicName: string;
  layer: Question["layer"];
}

/** Check-pass draft ko bank wala Question banao (status approved). */
export function draftToQuestion(d: AiDraft, meta: HybridMeta, n: number): Question {
  return {
    id: `Q-photo-${Date.now().toString(36)}-${n}-${Math.random().toString(36).slice(2, 7)}`,
    chapterId: meta.chapterId, topicId: meta.topicId, layer: meta.layer,
    type: d.type, difficulty: HYBRID_DIFFICULTY[d.level],
    direction: draftDirection(d),
    textHi: d.textHi, textEn: d.textEn, options: d.options, optionsEn: d.optionsEn,
    answer: d.answer,
    answerEn: ((d.answerEn && !/[\u0900-\u097f]/.test(d.answerEn)
      ? repairEnglishAnswer(d.answerEn) : null)
      ?? englishOptionText(d.answer)) ?? undefined,
    solutionHi: d.solutionHi,
    solutionEn: d.solutionEn && !/[\u0900-\u097f]/.test(d.solutionEn)
      ? d.solutionEn : undefined,
    status: "approved", source: "gemini",
    fingerprint: fingerprint(d.textHi),
    structuralKey: structuralKey(d.textHi, meta.topicId),
    validation: { passed: true, checkedAt: new Date().toISOString(), checks: [
      { name: "ai_answer_check", passed: true, detail: "Alag AI check pass" },
      { name: "rata_duplicate_check", passed: true, detail: "Digit-badla/duplicate nahi" },
      { name: "format_check", passed: true, detail: "Saaf format, bug/underline nahi" },
    ] },
    createdAt: new Date().toISOString(), usedInDppIds: [],
    hybridLevel: d.level, hybridClassNo: meta.classNo, hybridClassName: meta.className,
    hybridChapterName: meta.chapterName, hybridSubTopicName: meta.subTopicName,
    ...(d.figure ? { figure: d.figure } : {}),
  };
}

/** Photo record — refill ke liye bacha rahe, dobara photo na bhejni pade. */
export interface PhotoRecord {
  id: string; classNo: number; className?: string;
  chapterName: string; subTopicName: string;
  chapterId: string; topicId: string;
  note: string; photoPath: string; createdAt: string;
  // Source dayra pakka (CL03, Manish 22 Dec raat): page se nikli
  // concept seema aur figure type yahin save rahenge, taaki
  // checker, refill aur DPP chayan — teeno me wahi dayra lage,
  // sirf chapter naam par bharosa na rahe.
  scopeConcepts?: string[];
  figureKinds?: string[];
  sourceHasFigure?: boolean;
  lastRefillTry?: Record<string, number>; // level -> aakhri try ka samay
  refillFails?: Record<string, number>; // level -> lagatar fail ginti
  refillNextTry?: Record<string, number>; // level -> agla try kab
}
const RECORD_KEY = "dpp-hybrid-photo-records-v1";
export function loadPhotoRecords(): PhotoRecord[] {
  try {
    const raw = localStorage.getItem(RECORD_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}
export function savePhotoRecord(rec: PhotoRecord) {
  try {
    const old = loadPhotoRecords();
    // Pehchan asal chapter/sub id par, naam ka chhota antar
    // (Line segment / Line segments) record ko do nahi banayega.
    const same = (r: PhotoRecord) => r.classNo === rec.classNo
      && ((rec.chapterId && r.chapterId === rec.chapterId
          && (r.topicId === rec.topicId
            || subNamesMatch(r.subTopicName, rec.subTopicName)
            || (!r.subTopicName && !rec.subTopicName)))
        || (namesMatch(r.chapterName, rec.chapterName)
          && (subNamesMatch(r.subTopicName, rec.subTopicName)
            || (!r.subTopicName && !rec.subTopicName))));
    const prev = old.find(same);
    if (prev) {
      // Purana dayra/figure type khoye nahi — naya record usi
      // par judega, refill ki fail-ginti bhi bachi rahegi.
      rec = { ...prev, ...rec,
        scopeConcepts: [...new Set([...(prev.scopeConcepts ?? []),
          ...(rec.scopeConcepts ?? [])])],
        figureKinds: [...new Set([...(prev.figureKinds ?? []),
          ...(rec.figureKinds ?? [])])],
        sourceHasFigure: Boolean(prev.sourceHasFigure || rec.sourceHasFigure),
        lastRefillTry: rec.lastRefillTry ?? prev.lastRefillTry,
        refillFails: rec.refillFails ?? prev.refillFails,
        refillNextTry: rec.refillNextTry ?? prev.refillNextTry };
    }
    const list = old.filter((r) => !same(r));
    list.push(rec);
    localStorage.setItem(RECORD_KEY, JSON.stringify(list.slice(-60)));
  } catch { /* quota — record na bache to bhi DPP chalega */ }
}
export function touchRefillTry(recId: string, level: LevelKey, at: number = Date.now()) {
  try {
    const list = loadPhotoRecords().map((r) => r.id === recId
      ? { ...r, lastRefillTry: { ...(r.lastRefillTry ?? {}), [level]: at } } : r);
    localStorage.setItem(RECORD_KEY, JSON.stringify(list));
  } catch { /* ignore */ }
}

/** Refill fail (AI bheed/limit): ginti badhao, agla try badhe hue
 *  samay par (1, 2, 4, 8, phir har 12 ghante) — Manish 21 Dec:
 *  baar-baar try karta rahe, sawal judna kabhi hamesha ke liye na ruke. */
export function markRefillFail(recId: string, levels: LevelKey[], now: number = Date.now()) {
  try {
    const list = loadPhotoRecords().map((r) => r.id === recId
      ? { ...r, ...refillFailPatch(r, levels, now) } : r);
    localStorage.setItem(RECORD_KEY, JSON.stringify(list));
  } catch { /* ignore */ }
}

/** Refill safal: fail-ginti saaf. Bank abhi bhi kam ho to 1 ghante me
 *  phir try, poora bhar jaye to aam 6 ghante ka intezaar. */
export function markRefillSuccess(recId: string, levels: LevelKey[],
  stillLow: LevelKey[] = [], now: number = Date.now()) {
  try {
    const list = loadPhotoRecords().map((r) => r.id === recId
      ? { ...r, ...refillSuccessPatch(r, levels, stillLow, now) } : r);
    localStorage.setItem(RECORD_KEY, JSON.stringify(list));
  } catch { /* ignore */ }
}

/**
 * Poora chapter PDF: AI ke diye sub-topic naam ko teacher ke Teaching
 * sub-topics se milao. Exact/contains match ho to teacher ka hi naam
 * lagega; na mile to "" (chapter level — sawal khoye nahi).
 */
export function resolveSubTopic(aiName: string | undefined, teacherSubs: string[]): string {
  const ai = normName(aiName ?? "");
  if (!ai) return "";
  for (const t of teacherSubs) if (normName(t) === ai) return t;
  for (const t of teacherSubs) {
    const tn = normName(t);
    if (tn && (ai.includes(tn) || tn.includes(ai))) return t;
  }
  // Shabd-milan: aadhe se zyada khaas shabd milein to wahi sub-topic.
  const aiWords = new Set(ai.split(" ").filter((w) => w.length > 2));
  let best = ""; let bestScore = 0;
  for (const t of teacherSubs) {
    const words = normName(t).split(" ").filter((w) => w.length > 2);
    if (!words.length) continue;
    const hit = words.filter((w) => aiWords.has(w)).length / words.length;
    if (hit > bestScore) { bestScore = hit; best = t; }
  }
  return bestScore >= 0.6 ? best : "";
}

/** Class hatane par us class ke photo/PDF record bhi mitein — dusri
 *  class ke record ko haath nahi lagega. */
export function removePhotoRecordsForClass(classNo: number) {
  try {
    const list = loadPhotoRecords().filter((r) => r.classNo !== classNo);
    localStorage.setItem(RECORD_KEY, JSON.stringify(list));
  } catch { /* ignore */ }
}

/** AI ne page padh kar dayra/figure type diya — wahi record me
 *  pakka save karo, taaki refill aur DPP chayan me wahi seema
 *  lage, dobara PDF na bhejna pade (CL03). */
export function saveRecordScope(recId: string, patch: {
  scopeConcepts?: string[]; figureKinds?: string[];
  sourceHasFigure?: boolean;
}) {
  try {
    const list = loadPhotoRecords().map((r) => r.id === recId ? { ...r,
      scopeConcepts: [...new Set([...(r.scopeConcepts ?? []),
        ...(patch.scopeConcepts ?? [])])],
      figureKinds: [...new Set([...(r.figureKinds ?? []),
        ...(patch.figureKinds ?? [])])],
      sourceHasFigure: Boolean(r.sourceHasFigure || patch.sourceHasFigure),
    } : r);
    localStorage.setItem(RECORD_KEY, JSON.stringify(list));
  } catch { /* record na bache to bhi DPP chalega */ }
}
