// Real .pdf download (not the browser print dialog).
// Why render-to-canvas: Devanagari shaping (matras, conjuncts like क्ष/त्र/ज्ञ)
// must be done by the browser text engine. Embedding a Devanagari font with
// pdf-lib/fontkit was tested and breaks shaping (misplaced ि, missing Latin),
// so each A4 page is laid out as HTML, rendered with html2canvas, and placed
// into a jsPDF file. Works the same on phone and desktop; the downloaded
// file is a normal PDF that can be shared on WhatsApp / printed anywhere.
import type { Question } from "./types";
import { extractLogoColor, NAVY } from "./logoColor";
import { DEFAULT_LOGO_DATA_URL } from "./defaultLogo";
import { cleanDecimalNumbers, mathHtml } from "./mathText";
import { stripFaltu } from "./duplicates";
import { applyFigureRule, figureImg } from "./figure";
import { completeEnglishQuestion, stripFigureAnswer } from "./questionQuality";
import { commonMistakeFor } from "./mistake";
import { englishOptions, englishOptionText, hasUsableEnglishText, isSubjectiveOnlyQuestion, optionsStacked, repairEnglishAnswer } from "./mcqOptions";
export { cleanDecimalNumbers, mathHtml, mathPlain, mathSegments, type MathSegment } from "./mathText";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Level andar ki baat hai, paper par KABHI nahi (Manish 20 Dec —
// Advance/Enrichment dekh kar bachcha darega). Kuch purane bank/AI
// sawalo ke text me "[उन्नत/Enrichment]" jaisa tag ghusa hai; paper,
// preview aur PDF — teeno jagah dikhate samay woh tag hata do.
// Asli record nahi badalta, sirf dikhawa saaf hota hai.
const LEVEL_TAG =
  /^\s*[\[(][^\])]*(?:उन्नत|enrichment|basic|moderate|advance|advanced|olympiad|बेसिक|मध्यम|एडवांस|ओलंपियाड)[^\])]*[\])]\s*/i;
export const cleanQuestionText = (s: string): string => {
  let out = s ?? "";
  while (LEVEL_TAG.test(out)) out = out.replace(LEVEL_TAG, "");
  out = out.replace(/^\s*(?:उन्नत|enrichment)\s*[:\-–]\s*/i, "").trimStart();
  // Jagah/label/faltu hidayat paper par nahi (Manish 21 Dec sawal 20) —
  // purane bank sawal bhi saaf book jaise dikhenge.
  // Lambe dashamlav bhi paper par gol chhapein (Manish 22 Dec 2026).
  // English fragment ("Volume of cube side 10 cm.") preview aur
  // PDF dono me poora sawal ban kar chhapega (Batch B, point 12);
  // Hindi text par iska asar nahi.
  return completeEnglishQuestion(cleanDecimalNumbers(stripFaltu(out)));
};
// MCQ option ka saaf roop: letter hamesha (a) (b) (c) (d) alag se
// lagega. Option ke andar pehle se "(a)", "a)" ya akela "(" chipka ho
// (AI/PDF bank sawal) to woh hata do, warna "( (a) ..." jaisa bigda
// roop chhapega. Purane bank sawal bhi display par sudhar jayenge.
export const cleanOptionText = (s: string): string =>
  cleanDecimalNumbers((s ?? "")
    .replace(/^\s*\(\s*[a-dA-D]\s*\)\s*/, "")
    .replace(/^\s*[a-dA-D]\s*[).]\s+/, "")
    .replace(/^\s*\(\s+/, "")
    .trimStart());

// Teacher ki set ki date paper par saaf: 2026-12-20 -> 20-12-2026.
// Khaali/galat date par kuch nahi — date Ren kabhi apne se nahi bharta.
export const formatPaperDate = (d?: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((d ?? "").trim());
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
};

const PAGE_W = 794; // A4 at 96dpi
const PAGE_H = 1123;
const PAD = 52; // dayein-baayein kinara
// Header/footer margin minimum (Manish 21 Dec): upar aur neeche
// sirf 20px (~5.3mm) — aam printer ke kate hue kinare se bahar
// safe, par page me zyada se zyada sawal fit hon. Footer neeche se
// 20px par rahega; uske liye kul 36px jagah (20 kinara + ~14
// footer + 2 saaf gap) chhod kar sawal wahi tak bhare jayenge.
const PAD_TOP = 20;
const PAD_BOTTOM = 20;
const FOOTER_BOTTOM = 20;
const FOOTER_SPACE = 36;
const PAGE_CONTENT_LIMIT = PAGE_H - PAD_TOP - FOOTER_SPACE;
export const PAPER_MARGINS = {
  top: PAD_TOP, bottom: PAD_BOTTOM,
  footerBottom: FOOTER_BOTTOM, footerSpace: FOOTER_SPACE,
  contentLimit: PAGE_CONTENT_LIMIT,
} as const;

// A4 sheet ka poora naap — Preview bhi yahi sheet dikhata hai.
export const PAGE_SIZE = {
  w: PAGE_W, h: PAGE_H, pad: PAD, padTop: PAD_TOP,
  padBottom: PAD_BOTTOM, footerBottom: FOOTER_BOTTOM,
  footerSpace: FOOTER_SPACE, contentLimit: PAGE_CONTENT_LIMIT,
} as const;

export interface PaperLayout {
  font: number; lh: number; gap: number; headerScale: number;
}
export const DEFAULT_LAYOUT: PaperLayout =
  { font: 17, lh: 1.65, gap: 18, headerScale: 1 };

/** Header + sawal unchaiyon se page baanto (PDF aur Preview ek). */
export function paginateHeights(
  headerH: number, qHeights: number[], limit = PAGE_CONTENT_LIMIT,
): number[][] {
  const pages: number[][] = [];
  let current: number[] = [];
  let used = headerH; // pehla page header ke saath
  qHeights.forEach((h, i) => {
    if (current.length && used + h > limit) {
      pages.push(current);
      current = [];
      used = 0;
    }
    current.push(i);
    used += h;
  });
  if (current.length || !pages.length) pages.push(current);
  return pages;
}

/** Asal PDF page ginti (lamba akela sawal slice me katega). */
export function effectivePageCount(
  pages: number[][], headerH: number, qHeights: number[],
): number {
  let effective = 0;
  pages.forEach((pg, p) => {
    const contentH = (p === 0 ? headerH : 0)
      + pg.reduce((sum, qi) => sum + (qHeights[qi] ?? 60), 0);
    effective += Math.max(1,
      Math.ceil((contentH + PAD_TOP + FOOTER_SPACE) / PAGE_H));
  });
  return effective;
}

/** Page ginti set ho to layout khoj ke candidate (PDF/Preview ek). */
export function layoutCandidates(): PaperLayout[] {
  const out: PaperLayout[] = [];
  for (let font = 21; font >= 11; font -= 0.5) {
    const lh = font >= 17 ? 1.6 : font >= 14 ? 1.5 : 1.38;
    for (let gap = 60; gap >= 6; gap -= 2)
      for (const headerScale of [0.9, 0.8, 0.7, 0.6, 0.55])
        out.push({ font, lh, gap, headerScale });
  }
  return out;
}

/**
 * Page aadha khaali na rahe (23 Dec, CL03 DPP 3 page 2 aadha
 * khaali tha): teacher ne page ginti na di ho to font/gap ke
 * kuch hisaab naap kar woh layout chuno jisme aakhiri page
 * sabse zyada bhara ho — page ginti default se zyada kabhi
 * nahi, font padhne layak (15.5 se neeche nahi), sawal aur
 * uski figure hamesha ek hi page par (paginateHeights poora
 * sawal ek block me rakhta hai).
 */
export function balancedLayoutCandidates(): PaperLayout[] {
  const out: PaperLayout[] = [DEFAULT_LAYOUT];
  for (const font of [15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19])
    for (const gap of [10, 14, 18, 22, 26, 30, 36, 42])
      out.push({ font, lh: font >= 17 ? 1.6 : 1.55, gap, headerScale: 1 });
  return out;
}

/** Layout kitna sahi hai: kam page, aakhiri page bhara, font aam. */
export function balancedLayoutScore(
  pages: number[][], headerH: number, qHeights: number[],
  layout: PaperLayout,
): number {
  const last = pages[pages.length - 1] ?? [];
  const lastH = (pages.length === 1 ? headerH : 0)
    + last.reduce((sum, qi) => sum + (qHeights[qi] ?? 60), 0);
  const fill = Math.min(1, lastH / PAGE_CONTENT_LIMIT);
  // Aakhiri page 55% se kam bhara ho to badi keemat; 65-95% sabse sahi.
  const fillCost = fill < 0.55 ? (0.55 - fill) * 400
    : fill > 0.97 ? (fill - 0.97) * 100 : Math.abs(fill - 0.8) * 20;
  return pages.length * 1000 + fillCost
    + Math.abs(layout.font - 17) * 4 + Math.abs(layout.gap - 18) * 0.15;
}

/** Sahi page walon me sabse padhne layak layout ka score. */
export function layoutScore(layout: PaperLayout): number {
  return Math.abs(layout.font - 17) * 10
    + Math.abs(layout.gap - 18) * 0.3
    + (1 - layout.headerScale) * 6;
}

// Hindi medium me Roman/English shabd nahi (Manish 21 Dec printed
// photo: "19 cm bhuja wale ghan ka kul prishth kshetraphal
// nikaaliye" Roman Hindi chhap gaya tha — purane bank ke sawal).
// Dikhate samay aam Roman Hindi/English shabd Devanagari me badal
// do; naam aur ikayi (HCF, LCM, sin, x, y) waisi hi rahegi.
const HINDI_WORDS: Record<string, string> = {
  bhuja: "भुजा", wale: "वाले", wala: "वाला", wali: "वाली",
  ghan: "घन", ghanabh: "घनाभ", kul: "कुल", prishth: "पृष्ठ",
  kshetraphal: "क्षेत्रफल", kshetrafal: "क्षेत्रफल",
  nikaaliye: "निकालिए", nikaliye: "निकालिए", nikaalo: "निकालो",
  aayatan: "आयतन", sutra: "सूत्र", likhiye: "लिखिए", likho: "लिखो",
  lambai: "लंबाई", chaudai: "चौड़ाई", unchai: "ऊँचाई", oonchai: "ऊँचाई",
  trijya: "त्रिज्या", vritt: "वृत्त", tribhuj: "त्रिभुज", kon: "कोण",
  rekha: "रेखा", sankhya: "संख्या", yog: "योग", antar: "अंतर",
  guna: "गुणा", bhaag: "भाग", jod: "जोड़", ghataav: "घटाव",
  parimaap: "परिमाप", ardh: "अर्ध", samantar: "समांतर",
  aayat: "आयत", varg: "वर्ग", semi: "सेमी", meter: "मीटर",
  cm: "सेमी", mm: "मिमी", exact: "पक्का",
  supplementary: "संपूरक", complementary: "पूरक",
  solution: "हल", answer: "उत्तर", question: "सवाल",
  find: "निकालिए", total: "कुल", surface: "पृष्ठ", area: "क्षेत्रफल",
  volume: "आयतन", cube: "घन", cuboid: "घनाभ", side: "भुजा",
  length: "लंबाई", breadth: "चौड़ाई", height: "ऊँचाई",
  radius: "त्रिज्या", diameter: "व्यास", circle: "वृत्त",
  triangle: "त्रिभुज", angle: "कोण", perimeter: "परिमाप",
  ka: "का", ki: "की", ke: "के", me: "में", mein: "में", se: "से",
  par: "पर", hai: "है", hain: "हैं", aur: "और", ko: "को",
  ek: "एक", do: "दो", teen: "तीन", kitna: "कितना", kitni: "कितनी",
  hoga: "होगा", hogi: "होगी", karo: "करो", kijiye: "कीजिए",
  batao: "बताओ", bataiye: "बताइए", samjhao: "समझाओ",
  jaanch: "जाँच", janch: "जाँच", hal: "हल", sawal: "सवाल",
  jawab: "जवाब", bhi: "भी", uttar: "उत्तर", vidyarthi: "विद्यार्थी",
  // Hindi Answer Key ka jawab Hindi me hi (Batch B, point 7):
  // purane bank ka aadha-English jawab ("√2 irrational is")
  // Hindi paper par Hindi ban kar chhapega.
  irrational: "अपरिमेय", rational: "परिमेय", positive: "धनात्मक",
  negative: "ऋणात्मक", equal: "बराबर", is: "है", are: "हैं",
  the: "", of: "का", to: "को", and: "और", or: "या", in: "में",
  on: "पर", with: "के साथ", lines: "रेखाएँ", symmetry: "सममिति",
  mean: "माध्य", median: "माध्यक", mode: "बहुलक",
  maximum: "अधिकतम", minimum: "न्यूनतम", value: "मान",
  simplest: "सरलतम", form: "रूप", ratio: "अनुपात",
  fraction: "भिन्न", equivalent: "तुल्य", denominator: "हर",
  numerator: "अंश", number: "संख्या",
  numbers: "संख्याएँ", real: "वास्तविक", integer: "पूर्णांक",
  integers: "पूर्णांक", prime: "अभाज्य", factor: "गुणनखंड",
  factors: "गुणनखंड", multiple: "गुणज", percent: "प्रतिशत",
  profit: "लाभ", loss: "हानि", interest: "ब्याज",
  equation: "समीकरण", mistake: "गलती",
  common: "आम", decimal: "दशमलव", terminating: "समाप्त होने वाला",
  repeating: "आवर्ती",
};
export const hindiPaperText = (s: string): string =>
  (s ?? "").replace(/[A-Za-z]+/g, (w) => HINDI_WORDS[w.toLowerCase()] ?? w)
    .replace(/[ \t]{2,}/g, " ").replace(/^\s+/, "");

export interface PaperOptions {
  language?: "hi" | "en"; paperType?: "dpp" | "test";
  uiLang?: "en" | "wa"; // screen ki bhasha — galti message usi me (Batch C, point 22)
  testMarks?: number; testMinutes?: number; targetPages?: number;
  paperDate?: string; // teacher set date (YYYY-MM-DD), khaali = nahi chhapegi
  logoDataUrl?: string; watermark?: string; instituteName?: string;
  // Logo se nikala mukhya rang (andar hi bharte hain); na ho to navy.
  instituteColor?: string;
  classNo?: number; chapterLabel?: string;
  className?: string; // teacher ki banayi class ka naam — paper par wahi chhapega
  // Level aur sawal-ginti paper par KABHI nahi (Manish 20 Dec):
  // andar ki baat hai, bachcha Advance dekh kar darega.
  // Numbering: DPP No. + ongoing chapter number / Test No. (sirf session).
  paperNumber?: number; chapterName?: string; chapterNumber?: number;
  sessionName?: string; // teacher ka set session naam; khaali = nahi chhapega
  // Answer Key me hal + aam galti (Batch B, point 7): data
  // taiyaar hai (answerKeyEntries), par default plain key hi
  // rahegi (Manish 20 Dec pakki shart: ek page, sirf jawab).
  // Screen wala hissa chahe to ye on karke detail key banaye;
  // ek page ki seema tab bhi pakki rahegi (font/scale adjust).
  answerKeyDetail?: boolean;
  questionGap?: number; // andar ka layout hisaab (page fit ke liye)
  headerScale?: number; // andar ka layout hisaab: page ginti set ho to
  // header bhi apna space kam kare (Manish 20 Dec, bahut zaroori) —
  // logo/naam/chapter/info line sab proportionally chhote, ink bache.
}


// Study Point ka apna logo website me hi rakha hai (Manish 20 Dec):
// user ne logo upload na kiya ho aur institute Study Point ho to
// yahi default logo naam ke bagal halka chhapega. Dusra institute
// apna logo upload kare to wohi lagega.
export const DEFAULT_LOGO_URL = DEFAULT_LOGO_DATA_URL;
// Naam ka sahi roop: "Study point akbarnagar" likha ho tab bhi paper
// par "Study Point Akbarnagar" hi dikhe (header/footer/watermark).
export const normalizeInstituteName = (name?: string): string => {
  const clean = (name ?? "").trim().replace(/\s+/g, " ");
  const key = clean.toLowerCase().replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
  if (key === "study point akbarnagar" || key === "study point") return "Study Point Akbarnagar";
  return clean;
};
export const isStudyPoint = (opts: PaperOptions = {}): boolean =>
  !opts.instituteName?.trim() || normalizeInstituteName(opts.instituteName) === "Study Point Akbarnagar";
export const effectiveLogoUrl = (opts: PaperOptions = {}): string | undefined =>
  opts.logoDataUrl || (isStudyPoint(opts) ? DEFAULT_LOGO_URL : undefined);
export const headerInstituteName = (opts: PaperOptions = {}): string =>
  normalizeInstituteName(opts.instituteName) || "Study Point Akbarnagar";
export const watermarkText = (opts: PaperOptions = {}): string =>
  normalizeInstituteName(opts.watermark) || footerName(opts);
// Watermark minimum halka, thickness sabse kam (Manish 21 Dec):
// pehle weight 900 mota tha, ink zyada ja raha tha aur sawal par
// bhaari lag raha tha. Ab patla (400) aur ekdum halka rang —
// "Study Point Akbarnagar" dikhe/padha jaye, ink sabse kam lage.
export const WATERMARK_STYLE = {
  fontSize: 50, fontWeight: 400, letterSpacing: 3,
  color: "rgba(96,128,175,0.14)",
} as const;
// Chapter DPP number hamesha dikhe: purane paper me chapterNumber
// record na ho (Teaching me Ongoing nahi tha) to main DPP number hi
// chapter number ke roop me aaye — badi line kabhi khaali na rahe.
export const chapterDppNumber = (opts: PaperOptions = {}): number =>
  opts.chapterNumber || opts.paperNumber || 1;
// Paper par class ka naam: teacher ki banayi class ka likha naam waisa
// hi ("Class 11" / "Olympiad Batch"), baaki ke liye "Class N".
export const paperClassName = (opts: PaperOptions = {}): string =>
  opts.className?.trim() || (opts.classNo ? `Class ${opts.classNo}` : "");

// Paper par number wali pehchan: DPP = "DPP No. 55 · Real Numbers DPP 1",
// Test = sirf "Test No. 1" (chapter wala dusra number bilkul nahi).
export const paperNumberLabel = (opts: PaperOptions = {}, answerKey = false): string => {
  const isTest = opts.paperType === "test";
  const main = opts.paperNumber
    ? `${isTest ? "Test" : "DPP"} No. ${opts.paperNumber}` : "";
  const chapter = !isTest && opts.chapterName
    ? `${opts.chapterName} DPP ${chapterDppNumber(opts)}` : "";
  const kind = answerKey ? `${isTest ? "Test Paper" : "DPP"} — Answer Key`
    : isTest ? "Test Paper" : "DPP";
  return [main, chapter, kind].filter(Boolean).join(" · ");
};
// Footer har page par ekdum halka: institute naam + page number.
// Rang itna halka ki printing ink kam lage, par padha ja sake.
export const footerName = (opts: PaperOptions = {}): string =>
  normalizeInstituteName(opts.instituteName) || "Study Point Akbarnagar";
function footerHtml(pageNo: number, answerKey: boolean, opts: PaperOptions = {}): string {
  // Answer Key plain paper (Manish 20 Dec): koi branding/footer nahi,
  // sirf halka page number.
  if (answerKey) return `<div style="position:absolute;left:${PAD}px;right:${PAD}px;bottom:${FOOTER_BOTTOM}px;text-align:right;font-size:11px;color:#888;">${pageNo}</div>`;
  const label = esc(footerName(opts));
  // Halka par fresh/clear (Manish 21 Dec): rgba wala halka rang print
  // me ghis/chhitra lagta tha — ab pakka halka rang, safed par saaf.
  return `<div style="position:absolute;left:${PAD}px;right:${PAD}px;bottom:${FOOTER_BOTTOM}px;display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:1.5px;color:#8fa5c4;font-weight:400;">
    <span style="flex:1;"></span><span>${label}</span><span style="flex:1;text-align:right;">Page ${pageNo}</span></div>`;
}
// Header ki jaankari ek jagah tay (Manish 20 Dec 17:49): badi line me
// book/syllabus wala chapter naam ("Knowing Our Numbers" jaisa) NAHI
// aayega — sirf TEACHER ne Teaching me jo chapter naam likha hai wahi
// + chapter DPP number. Teacher ka naam na ho to sirf "DPP N".
// Baaki jaankari chhoti line me. Dono header ke UPAR (line se pehle).
export function headerParts(title: string, answerKey: boolean, opts: PaperOptions = {}) {
  const isTest = opts.paperType === "test";
  const chapter = opts.chapterName?.trim() || "";
  const kind = answerKey ? `${isTest ? "Test Paper" : "DPP"} — Answer Key`
    : isTest ? "Test Paper" : "";
  const chapterPart = isTest ? ""
    : chapter ? `${chapter} · DPP ${chapterDppNumber(opts)}`
    : `DPP ${chapterDppNumber(opts)}`;
  const prominent = [chapterPart, kind].filter(Boolean).join(" · ");
  const main = opts.paperNumber
    ? `${isTest ? "Test" : "DPP"} No. ${opts.paperNumber}` : (isTest ? "" : "DPP");
  const small = [main,
    paperClassName(opts), "Subject: Maths",
    opts.sessionName?.trim() ? `Session: ${opts.sessionName.trim()}` : "",
    formatPaperDate(opts.paperDate) ? `Date: ${formatPaperDate(opts.paperDate)}` : "",
  ].filter(Boolean);
  return { prominent, small };
}
// Answer Key ki pehchan wali ek plain line — teacher ko pata chale
// kaun se paper ki key hai. Iske alawa koi sajawat nahi.
export function answerKeyHeading(title: string, opts: PaperOptions = {}): string {
  const isTest = opts.paperType === "test";
  // Sirf teacher ka Teaching wala chapter naam; book naam kabhi nahi.
  const chapter = opts.chapterName?.trim() || "";
  const parts = ["Answer Key",
    opts.paperNumber ? `${isTest ? "Test" : "DPP"} No. ${opts.paperNumber}` : "",
    !isTest && chapter ? `${chapter} DPP ${chapterDppNumber(opts)}` : "",
    paperClassName(opts),
    // Answer Key me session aur kul marks bhi (Batch 2, Problem 17):
    // teacher ko ek nazar me pata chale kaun se session/paper ki key hai.
    opts.sessionName?.trim() ? `Session: ${opts.sessionName.trim()}` : "",
    isTest && opts.testMarks ? `Maximum Marks: ${opts.testMarks}` : "",
    formatPaperDate(opts.paperDate) ? `Date: ${formatPaperDate(opts.paperDate)}` : "",
  ].filter(Boolean);
  return parts.join(" · ");
}

// Answer Key HAMESHA ek hi page (Manish 20 Dec fixed condition):
// 100 sawal hon tab bhi. Column/font jawab ki lambai dekh kar
// khud adjust hota hai — chhote jawab zyada column bade font me,
// lambe jawab kam column chhote font me, par page ek hi.
export interface AnswerKeyLayout { columns: number; font: number; gap: number; }
export const answerText = (q: Question, en = false): string => {
  // Jawab aur option me chhota farak (bada/chhota akshar, aakhir ka
  // full-stop, "(a)" chipka) ho tab bhi sahi option letter mile —
  // Answer Key me MCQ = number + sahi option hi aana chahiye.
  // Lambe dashamlav gol karke milao: jawab 5.555555555555555 aur
  // vikalp 5.56 ek hi maan hai, letter wahi milega (22 Dec 2026).
  const norm = (s: string) => cleanOptionText(s ?? "")
    .toLowerCase().replace(/\s+/g, " ").replace(/[।.]+$/g, "").trim();
  // Tarika/karan/samjhaiye wala purana MCQ paper par subjective
  // chhapega (vikalp nahi), isliye Answer Key me akshar nahi,
  // asal jawab chhapega.
  const subjectiveOnly = isSubjectiveOnlyQuestion(q.textHi, q.textEn);
  const idx = q.type === "mcq" && q.options && !subjectiveOnly
    ? q.options.findIndex((o) => norm(o) === norm(q.answer)) : -1;
  if (q.type === "mcq" && idx >= 0) return `(${"abcd"[idx]})`;
  if (en) {
    // English key ka jawab poora English (Batch B, point 7):
    // save kiya aadha-English jawab ("√2 irrational is") pehle
    // sudhrega, na sudhre to Hindi jawab ka saaf anuvaad, woh
    // bhi na bane to imaandaar "anuvaad ban raha hai" — toota
    // jawab kabhi nahi chhapega.
    const stored = q.answerEn && !/[\u0900-\u097f]/.test(q.answerEn)
      ? repairEnglishAnswer(q.answerEn) : null;
    return cleanDecimalNumbers(stored
      ?? englishOptionText(q.answer)
      ?? "Answer is being translated…");
  }
  // Hindi key ka jawab Hindi me hi — purane bank ka aadha-
  // English jawab Hindi ban kar chhapega, naam/ikayi (HCF, x)
  // waisi hi rahegi.
  return hindiPaperText(cleanDecimalNumbers(q.answer));
};

// Answer Key ka poora data (Batch B, point 7): screen par
// "hal + aam galti" ka vaada hai. Har sawal ke liye jawab,
// hal aur aam galti — teeno paper ki bhasha me — yahan taiyaar
// hai. Default key plain (ek page, sirf jawab — Manish 20 Dec
// pakki shart) rahegi; detail key chahiye to answerKeyDetail
// on karo, ek page ki seema tab bhi pakki (neeche hisaab).
export interface AnswerKeyEntry {
  n: number;
  answer: string;
  solution: string; // khaali = us bhasha ka hal taiyaar nahi
  mistake: string;
  marks?: number;
}
export function answerKeyEntries(
  questions: Question[], en = false, isTest = false,
): AnswerKeyEntry[] {
  return questions.map((q, i) => {
    let solution = "";
    if (en) {
      const stored = q.solutionEn && !/[\u0900-\u097f]/.test(q.solutionEn)
        ? q.solutionEn.trim() : "";
      solution = stored
        || (englishOptionText(q.solutionHi ?? "") ?? "");
    } else {
      solution = hindiPaperText(cleanDecimalNumbers(q.solutionHi ?? ""));
    }
    return {
      n: i + 1,
      answer: answerText(q, en),
      solution: cleanDecimalNumbers(solution),
      mistake: commonMistakeFor(q, en ? "en" : "hi"),
      ...(isTest && q.marks ? { marks: q.marks } : {}),
    };
  });
}
const AK_CONTENT_W = PAGE_W - PAD * 2; // 690px
const AK_AVAILABLE_H = PAGE_CONTENT_LIMIT - 52; // footer + pehchan line ke baad
function estimateAnswerKeyHeight(questions: Question[], layout: AnswerKeyLayout, en = false, isTest = false, detail = false): number {
  const colGap = 20;
  const colW = (AK_CONTENT_W - colGap * (layout.columns - 1)) / layout.columns;
  const charsPerLine = Math.max(5, Math.floor(colW / (layout.font * 0.55)));
  const rows = Math.ceil(questions.length / layout.columns);
  const entries = detail ? answerKeyEntries(questions, en, isTest) : null;
  let maxH = 0;
  for (let c = 0; c < layout.columns; c++) {
    let h = 0;
    for (let r = 0; r < rows; r++) {
      const i = c * rows + r;
      if (i >= questions.length) break;
      const e = entries?.[i];
      const len = e
        ? `${e.n}. ${e.answer}${e.marks ? ` [${e.marks} marks]` : ""} ${e.solution} ${e.mistake}`.length
        : `${i + 1}. ${answerText(questions[i], en)}${isTest && questions[i].marks ? ` [${questions[i].marks} marks]` : ""}`.length;
      const lines = Math.max(1, Math.ceil(len / charsPerLine));
      h += lines * layout.font * 1.35 + layout.gap;
    }
    maxH = Math.max(maxH, h);
  }
  return maxH;
}

/** Detail key (hal + aam galti) ek page me padhne layak
 *  font par fit hogi kya — screen wala hissa vaada isi hisaab
 *  se kare, andaze se nahi. Fit na ho to plain key hi sahi hai,
 *  dusra page kabhi nahi banega. */
export function answerKeyDetailFits(
  questions: Question[], en = false, isTest = false,
): boolean {
  if (!questions.length) return true;
  return answerKeyCandidates().some((c) => c.font >= 9
    && estimateAnswerKeyHeight(questions, c, en, isTest, true)
      <= AK_AVAILABLE_H);
}
// Preference: bada font pehle, par bahut zyada column (tang jagah)
// par halki penalty — lambe jawab ke liye chauda column behtar hai.
export function answerKeyCandidates(): AnswerKeyLayout[] {
  const list: AnswerKeyLayout[] = [];
  for (let font = 17; font >= 8; font -= 0.5)
    for (let columns = 1; columns <= 6; columns++)
      list.push({ columns, font, gap: font >= 14 ? 8 : font >= 11 ? 6 : 4 });
  return list.sort((a, b) =>
    (b.font - Math.max(0, b.columns - 4) * 0.7) - (a.font - Math.max(0, a.columns - 4) * 0.7)
    || a.columns - b.columns);
}
export function answerKeyLayout(questions: Question[], en = false, isTest = false, detail = false): AnswerKeyLayout {
  if (!questions.length) return { columns: 1, font: 17, gap: 8 };
  for (const c of answerKeyCandidates())
    if (estimateAnswerKeyHeight(questions, c, en, isTest, detail) <= AK_AVAILABLE_H) return c;
  return { columns: 6, font: 8, gap: 4 };
}
export function answerKeyGridHtml(questions: Question[], layout: AnswerKeyLayout, en = false, isTest = false, detail = false): string {
  const rows = Math.ceil(questions.length / layout.columns);
  const entries = detail ? answerKeyEntries(questions, en, isTest) : null;
  const cols: string[] = [];
  for (let c = 0; c < layout.columns; c++) {
    const items: string[] = [];
    for (let r = 0; r < rows; r++) {
      const i = c * rows + r;
      if (i >= questions.length) break;
      // Test Paper ki Answer Key me har jawab ke saamne uske marks
      // pakka chhapein; DPP ki key me marks kabhi nahi.
      const mk = isTest && questions[i].marks
        ? ` <span style="white-space:nowrap;font-weight:700;">[${questions[i].marks} ${questions[i].marks === 1 ? "mark" : "marks"}]</span>` : "";
      const e = entries?.[i];
      // Detail key: jawab ke neeche hal, phir aam galti — teeno
      // paper ki bhasha me. Hal taiyaar na ho to woh line nahi
      // chhapegi, galti wali line har sawal par hai.
      const detailHtml = e
        ? `${e.solution ? `<div style="margin:1px 0 0 14px;">${mathHtml(e.solution)}</div>` : ""}`
          + `<div style="margin:1px 0 0 14px;color:#444;">${mathHtml(e.mistake)}</div>`
        : "";
      items.push(`<div style="margin-bottom:${layout.gap}px;overflow-wrap:break-word;"><strong>${i + 1}.</strong> ${mathHtml(answerText(questions[i], en))}${mk}${detailHtml}</div>`);
    }
    cols.push(`<div style="flex:1;min-width:0;">${items.join("")}</div>`);
  }
  return `<div style="display:flex;gap:20px;font-size:${layout.font}px;line-height:1.35;">${cols.join("")}</div>`;
}
// Header ke naap ek jagah (PDF + screen preview dono yahi use karein).
// scale 1 = normal fixed template. Page ginti set ho to scale 1 se kam:
// logo, naam, chapter line, info line, margins sab proportionally
// chhote — par padhne layak minimum se neeche kabhi nahi.
export interface HeaderMetrics {
  scale: number; logo: number; gap: number; nameSize: number;
  nameLineHeight: number; namePadTop: number; namePadBottom: number;
  prominentSize: number; prominentMargin: number;
  smallSize: number; smallMargin: number; ruleMarginTop: number;
  ruleMarginBottom: number; metaSize: number; metaMargin: number;
}
export function headerMetrics(opts: PaperOptions = {}): HeaderMetrics {
  const scale = Math.min(1, Math.max(0.5, opts.headerScale ?? 1));
  const nameLen = headerInstituteName(opts).length;
  const nameBase = nameLen > 30 ? 20 : nameLen > 22 ? 23 : 27;
  const r = (v: number, min: number) => Math.max(min, Math.round(v * scale * 10) / 10);
  // Logo chhota (Manish 21 Dec): header sikuda rahe, sawal ko jagah
  // mile; naam ke bagal halka logo pehchan ke liye kaafi hai.
  const logo = r(42, 24), gap = r(10, 5);
  // Naam KABHI kata nahi (Manish 20 Dec raat): A4 content 690px me
  // dono taraf logo+gap ka balanced hissa chhod kar naam ke liye
  // jagah naapo; lamba naam ho to font khud chhota ho jaye, par
  // poora naam ek line me page ke andar saaf aaye.
  const nameAvail = (PAGE_W - PAD * 2) - 2 * (logo + gap) - 12;
  let nameSize = r(nameBase, 15);
  const estNameW = (size: number) => nameLen * (size * 0.66 + 0.5);
  while (nameSize > 15 && estNameW(nameSize) > nameAvail) nameSize -= 0.5;
  return {
    scale,
    logo, gap,
    nameSize,
    // Descender (y, g) katne se bachao: line-height aur neeche
    // padding kaafi rakho, overflow hidden kabhi nahi.
    // Naam aur chapter line ke beech space minimum (Manish 21 Dec):
    // header line aur upar, page me sawal zyada. Naam kata nahi —
    // line-height aur neeche padding descender (y, g) ke liye kaafi.
    nameLineHeight: 1.4, namePadTop: r(0, 0), namePadBottom: r(6, 3),
    prominentSize: r(17, 12), prominentMargin: r(0, 0),
    smallSize: r(14, 11), smallMargin: r(1, 0),
    ruleMarginTop: r(4, 2), ruleMarginBottom: r(8, 4),
    metaSize: r(14, 11), metaMargin: r(4, 2),
  };
}
export function headerHtml(title: string, answerKey: boolean, opts: PaperOptions = {}): string {
  // Answer Key plain paper hai (Manish 20 Dec): logo/watermark/header
  // sajawat kuch nahi, sirf ek pehchan line, phir seedha jawab.
  if (answerKey) return `<div style="background:#ffffff;">
    <div style="font-size:16px;font-weight:700;color:#000;">${esc(answerKeyHeading(title, opts))}</div>
    <div style="height:1px;background:#999;margin:8px 0 14px;"></div></div>`;
  const isTest = opts.paperType === "test";
  const name = esc(headerInstituteName(opts));
  const nameColor = opts.instituteColor || NAVY;
  const place = "";
  // Manish (20 Dec): logo watermark me NAHI — naam ke bagal me, par
  // naam BILKUL centre me: grid 1fr/auto/1fr se logo ki chaudai ka
  // hisaab ho jata hai, naam right nahi khisakta, header balanced.
  // ekdum halka print (footer jaisa) taaki ink kam lage. Upload na
  // ho to Study Point ka default logo apne aap lagega.
  const logoUrl = effectiveLogoUrl(opts);
  const hm = headerMetrics(opts);
  const logo = logoUrl
    ? `<img src="${logoUrl}" style="height:${hm.logo}px;width:${hm.logo}px;object-fit:contain;opacity:0.20;flex:none;" />` : "";
  const { prominent, small } = headerParts(title, answerKey, opts);
  const meta = isTest && !answerKey
    ? `<div style="display:flex;justify-content:space-between;font-size:${hm.metaSize}px;font-weight:700;margin-top:${hm.metaMargin}px;">
         <span>Maximum Marks: ${opts.testMarks ?? ""}</span><span>Time: ${opts.testMinutes ?? ""} minutes</span></div>
       <div style="text-align:left;font-size:${hm.metaSize}px;margin-top:${Math.max(2, hm.metaMargin - 2)}px;">Name: ______________________ &nbsp;&nbsp; Class: ${esc(paperClassName(opts) || "______")} &nbsp;&nbsp; Roll No.: ______</div>`
    : "";
  // Saari jaankari header ke UPAR; patli line ke neeche seedha sawal.
  return `
  <div style="position:relative;z-index:1;text-align:center;background:transparent;">
    <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,auto) minmax(0,1fr);align-items:center;">
      <div style="justify-self:end;padding-right:${hm.gap}px;display:flex;">${logo}</div>
      <div style="color:${nameColor};font-size:${hm.nameSize}px;font-weight:700;letter-spacing:0.5px;line-height:${hm.nameLineHeight};white-space:normal;overflow:visible;overflow-wrap:break-word;padding:${hm.namePadTop}px 6px ${hm.namePadBottom}px;text-align:center;">${name}${place}</div>
      <div></div>
    </div>
    <div style="font-size:${hm.prominentSize}px;font-weight:600;color:#1e3a5f;margin-top:${hm.prominentMargin}px;line-height:1.25;">${esc(prominent)}</div>
    <div style="font-size:${hm.smallSize}px;font-weight:400;color:#334155;margin-top:${hm.smallMargin}px;">${small.map(esc).join(" &nbsp;·&nbsp; ")}</div>
    ${meta}
    <div style="height:1px;background:rgba(47,111,208,0.25);margin:${hm.ruleMarginTop}px 0 ${hm.ruleMarginBottom}px;"></div>
  </div>`;
}
export function questionHtml(q: Question, i: number, answerKey: boolean, opts: PaperOptions = {}): string {
  // Answer Key (Manish 20 Dec): plain paper, sirf utna hi —
  // MCQ me sawal number + sirf sahi option, subjective me sawal
  // number + uske bagal me jawab. Na sawal, na hal, na kuch aur.
  if (answerKey) {
    const ans = mathHtml(answerText(q, opts.language === "en"));
    const mk = opts.paperType === "test" && q.marks
      ? ` <span style="white-space:nowrap;font-weight:700;">[${q.marks} ${q.marks === 1 ? "mark" : "marks"}]</span>` : "";
    return `<div style="margin-bottom:10px;"><strong>${i + 1}.</strong> ${ans}${mk}</div>`;
  }
  const hi = opts.language !== "en";
  // English paper (sab classes, History purana DPP bhi): Hindi option
  // fallback KABHI nahi (Manish photo 22 Dec MJ 07 sawal 6). English
  // roop na bane to options nahi chhapenge — page pehle AI anuvaad
  // karke optionsEn bhar deta hai, tab PDF banta hai.
  const shownOptions = hi ? q.options : (englishOptions(q) ?? undefined);
  // Lambe options ek ke neeche ek (Manish photo 22 Dec, sawal 6):
  // ek line me behne se (a) (b) (c) (d) ghul jate the. Har option
  // apni line, line toote to wahi option ke neeche (hanging indent).
  // Chhote number wale option pehle jaise ek line me.
  const shownClean = shownOptions?.map((o) =>
    hi ? hindiPaperText(cleanOptionText(o)) : cleanOptionText(o));
  // Tarika/karan/samjhaiye wala sawal paper par subjective hi
  // chhapega — purana DPP/bank MCQ ho tab bhi vikalp nahi
  // chhapenge (Manish 22 Dec 2026).
  const options = q.type === "mcq" && shownClean
    && !isSubjectiveOnlyQuestion(q.textHi, q.textEn)
    ? optionsStacked(shownClean)
      ? `<div style="margin:4px 0 0 28px;">${shownClean.map((o, j) =>
          `<div style="margin:2px 0;padding-left:34px;text-indent:-34px;">(${"abcd"[j] ?? j + 1})&nbsp;&nbsp;${mathHtml(o)}</div>`).join("")}</div>`
      : `<div style="margin:4px 0 0 28px;">${shownClean.map((o, j) =>
          `<span style="margin-right:28px;">(${"abcd"[j] ?? j + 1}) ${mathHtml(o)}</span>`).join("")}</div>`
    : "";
  const key = "";
  // Marks sirf Test Paper par, har sawal ke saamne dayein taraf.
  const marksTag = opts.paperType === "test" && q.marks
    ? `<span style="white-space:nowrap;font-weight:700;">[${q.marks} ${q.marks === 1 ? "mark" : "marks"}]</span>` : "";
  // Figure image ke roop me (inline SVG nahi): html2canvas inline
  // SVG khaali chhod deta tha, PDF me aakriti gayab ho jati thi
  // (Manish 21 Dec photo). Preview jaisa hi figure chhapega.
  // Figure par jawab na chhape aur English paper me Hindi naap na
  // aaye (Batch 2, Problem 5/6) — purana bank record ho tab bhi.
  // Aakhiri darwaza (Manish 22 Dec raat, sawal 18): bina-zaroorat
  // figure PDF me nahi chhapegi, text se "आकृति में" bhi saaf.
  const safeQ = applyFigureRule(stripFigureAnswer(q));
  const fig = safeQ.figure
    ? figureImg(safeQ.figure, opts.language === "en" ? "en" : "hi") : "";
  return `<div style="position:relative;z-index:1;break-inside:avoid;page-break-inside:avoid;margin-bottom:${opts.questionGap ?? 18}px;"><div style="display:flex;justify-content:space-between;gap:16px;"><div><strong>${i + 1}.</strong> ${mathHtml(hi ? hindiPaperText(cleanQuestionText(safeQ.textHi)) : hasUsableEnglishText(safeQ.textEn) ? cleanQuestionText(safeQ.textEn) : "Question is being translated into English…")}</div>${marksTag}</div>${fig}${options}${key}</div>`;
}

export interface DppPdfResult { blob: Blob; filename: string; size: number; pages: number; }

// Phone par html2canvas kabhi atak jata tha aur download chupchaap fail
// ho jata tha. Har page par timeout rakho: atke to saaf error mile,
// caller ek baar halke scale par dobara try karega.
function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} took too long — the phone is slow`)), ms)),
  ]);
}


// Palette PNG (23 Dec raat jaanch): PDF 1.4-1.8 MB aa raha tha.
// Wajah: har page scale 1.6 ki poori rang-birangi (32-bit) PNG
// tasveer hai — Manish ke niyam se JPEG nahi (letter ke peeche
// kala-kala ink aata tha). Ilaaj quality giraye bina: page ke
// rang 256 tak seemit karke palette PNG banao — safed paper par
// kaale akshar, neela/sunehra header, figure ke rang, sab 256
// rango me aa jate hain, print me antar dikhta nahi, file lagbhag
// aadhi ho jati hai (naapa hua prayog: 4 page 242 KB -> 154 KB).
// Encoder fail ho to purana PNG rasta chalega, PDF rukega nahi.
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++)
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

/** RGBA pixels ko 256-rang palette PNG me badlo. Na bane to null. */
export async function encodePalettePng(
  rgba: Uint8ClampedArray, width: number, height: number,
): Promise<Uint8Array | null> {
  try {
    if (typeof CompressionStream === "undefined") return null;
    // Rang ginti: safed paper sabse zyada hai, use alag gin kar
    // baaki rang Map me — phone par bhi tez rahe.
    const counts = new Map<number, number>();
    let white = 0;
    for (let i = 0; i < rgba.length; i += 4) {
      const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
      if (r === 255 && g === 255 && b === 255) { white++; continue; }
      const key = (r << 16) | (g << 8) | b;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    type Col = { r: number; g: number; b: number; n: number };
    let colors: Col[] = [...counts.entries()].map(([key, n]) => ({
      r: (key >> 16) & 255, g: (key >> 8) & 255, b: key & 255, n,
    }));
    if (white) colors.push({ r: 255, g: 255, b: 255, n: white });
    // Median-cut: 256 se zyada rang hon to sabse bade dayre wale
    // hisse ko beech se kaat-te jao, har hisse ka ausat rang palette
    // me jayega. Akshar ke kinare wale halke rang (anti-alias)
    // paas ke rang me ghul jayenge, print saaf rahega.
    let boxes: Col[][] = [colors];
    while (boxes.length < 256) {
      let bi = -1, bRange = -1, bCh: "r" | "g" | "b" = "r";
      boxes.forEach((box, i) => {
        if (box.length < 2) return;
        (["r", "g", "b"] as const).forEach((ch) => {
          let lo = 255, hi = 0;
          for (const c of box) { if (c[ch] < lo) lo = c[ch]; if (c[ch] > hi) hi = c[ch]; }
          if (hi - lo > bRange) { bRange = hi - lo; bi = i; bCh = ch; }
        });
      });
      if (bi < 0 || bRange <= 0) break;
      const box = boxes[bi].sort((x, y) => x[bCh] - y[bCh]);
      const total = box.reduce((s, c) => s + c.n, 0);
      let acc = 0, cut = 1;
      for (let i = 0; i < box.length - 1; i++) {
        acc += box[i].n;
        if (acc >= total / 2) { cut = i + 1; break; }
      }
      boxes.splice(bi, 1, box.slice(0, cut), box.slice(cut));
    }
    const palette: [number, number, number][] = boxes.map((box) => {
      const total = box.reduce((s, c) => s + c.n, 0) || 1;
      return [
        Math.round(box.reduce((s, c) => s + c.r * c.n, 0) / total),
        Math.round(box.reduce((s, c) => s + c.g * c.n, 0) / total),
        Math.round(box.reduce((s, c) => s + c.b * c.n, 0) / total),
      ];
    });
    // Har asal rang ko sabse paas wale palette rang se jodo (cache).
    const nearest = new Map<number, number>();
    const indexOf = (r: number, g: number, b: number): number => {
      const key = (r << 16) | (g << 8) | b;
      let hit = nearest.get(key);
      if (hit !== undefined) return hit;
      let best = 0, bestD = Infinity;
      palette.forEach(([pr, pg, pb], i) => {
        const d = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
        if (d < bestD) { bestD = d; best = i; }
      });
      nearest.set(key, best);
      return best;
    };
    const whiteIndex = indexOf(255, 255, 255);
    // Filter chunaav har pankti par: None/Sub/Up/Paeth me jo sabse
    // chhota dabey wahi — safed jagah aur akshar dono ke liye.
    const raw = new Uint8Array(height * (width + 1));
    let prevRow: Uint8Array | null = null;
    for (let y = 0; y < height; y++) {
      const row = new Uint8Array(width);
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        // Safed paper sabse zyada hai — uska index pehle se pakka,
        // har safed pixel par khoj nahi hogi (phone tez rahe).
        row[x] = rgba[i] === 255 && rgba[i + 1] === 255 && rgba[i + 2] === 255
          ? whiteIndex : indexOf(rgba[i], rgba[i + 1], rgba[i + 2]);
      }
      const cands: [number, Uint8Array][] = [];
      const mk = (type: number, fn: (x: number) => number) => {
        const out = new Uint8Array(width);
        let score = 0;
        for (let x = 0; x < width; x++) {
          out[x] = (row[x] - fn(x)) & 255;
          score += out[x] < 128 ? out[x] : 256 - out[x];
        }
        cands.push([score, out]);
        return type;
      };
      const types = [
        mk(0, () => 0),
        mk(1, (x) => (x > 0 ? row[x - 1] : 0)),
        mk(2, (x) => (prevRow ? prevRow[x] : 0)),
        mk(4, (x) => {
          const a = x > 0 ? row[x - 1] : 0;
          const b = prevRow ? prevRow[x] : 0;
          const c = x > 0 && prevRow ? prevRow[x - 1] : 0;
          const p = a + b - c;
          const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
          return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        }),
      ];
      let bestI = 0;
      cands.forEach((c, i) => { if (c[0] < cands[bestI][0]) bestI = i; });
      raw[y * (width + 1)] = types[bestI];
      raw.set(cands[bestI][1], y * (width + 1) + 1);
      prevRow = row;
    }
    const compressed = new Uint8Array(await new Response(
      new Blob([raw as BlobPart]).stream()
        .pipeThrough(new CompressionStream("deflate")),
    ).arrayBuffer());
    const ihdr = new Uint8Array(13);
    const dv = new DataView(ihdr.buffer);
    dv.setUint32(0, width); dv.setUint32(4, height);
    ihdr[8] = 8; // bit depth
    ihdr[9] = 3; // color type: palette
    const plte = new Uint8Array(palette.length * 3);
    palette.forEach(([r, g, b], i) => {
      plte[i * 3] = r; plte[i * 3 + 1] = g; plte[i * 3 + 2] = b;
    });
    const parts = [
      new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
      pngChunk("IHDR", ihdr),
      pngChunk("PLTE", plte),
      pngChunk("IDAT", compressed),
      pngChunk("IEND", new Uint8Array(0)),
    ];
    const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
    let off = 0;
    for (const p of parts) { out.set(p, off); off += p.length; }
    return out;
  } catch {
    return null;
  }
}

async function buildOnce(args: {
  title: string;
  questions: Question[];
  answerKey?: boolean;
  filename: string;
} & PaperOptions, scale: number, quality: number): Promise<DppPdfResult> {
  const { title, questions, filename } = args;
  if (!questions.length) throw new Error(args.uiLang === "en"
    ? `No questions in this ${args.paperType === "test" ? "Test Paper" : "DPP"} — PDF not made.`
    : `Is ${args.paperType === "test" ? "Test Paper" : "DPP"} me sawal nahi hain — PDF nahi bana.`);
  // Logo ho to uska mukhya rang naam ke liye nikalo (na mile to navy).
  const effLogo = effectiveLogoUrl(args);
  if (effLogo && !args.instituteColor) {
    args = { ...args, instituteColor: (await extractLogoColor(effLogo)) ?? undefined };
  }
  const answerKey = Boolean(args.answerKey);
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  // Off-screen A4-width stage. position:fixed + left:-10000 keeps it out of
  // view without display:none (which would break height measurement).
  const stage = document.createElement("div");
  stage.style.cssText =
    `position:fixed;left:-10000px;top:0;width:${PAGE_W}px;background:#fff;color:#000;` +
    `font-family:'Noto Sans Devanagari','Nirmala UI',system-ui,sans-serif;` +
    `font-size:17px;line-height:1.65;`;
  document.body.appendChild(stage);
  try {
    // Devanagari webfont pakka load ho tabhi naap/render karo —
    // warna Hindi □□□ ya galat naap par chhap sakta hai. Font na
    // aaye (net band) to phone ka apna Hindi font chalega, PDF
    // font ke intezaar me atkega nahi.
    if (document.fonts?.load) {
      await Promise.race([
        Promise.all([
          document.fonts.load("400 17px 'Noto Sans Devanagari'"),
          document.fonts.load("700 17px 'Noto Sans Devanagari'"),
          document.fonts.load("900 17px 'Noto Sans Devanagari'"),
        ]).catch(() => undefined),
        new Promise((res) => setTimeout(res, 4000)),
      ]);
    }
    if (document.fonts?.ready) await document.fonts.ready;

    // 6px safety buffer: rounding/font ka chhota farak page ko A4 se
    // lamba na kare, warna aakhiri sawal kat/stretch hoga.
    const limit = PAGE_CONTENT_LIMIT; // footer ke liye minimum safe jagah
    // Teacher ne page ginti set ki hai to font/spacing ke kai hisaab
    // naap kar bilkul utne page wala chuno (padhne layak font 11px se
    // neeche kabhi nahi). Answer Key ki page ginti isse alag hai.
    const target = !answerKey && args.targetPages
      ? Math.round(args.targetPages) : 0;
    type Layout = { font: number; lh: number; gap: number; headerScale: number };
    const measure = document.createElement("div");
    measure.style.cssText = `width:${PAGE_W - PAD * 2}px;`;
    stage.appendChild(measure);
    // Naap cache: header ki unchai sirf headerScale par, sawal ki
    // sirf font/gap par nirbhar hai — page-fit ke saikdo hisaab me
    // har baar poora DOM naapna phone ko slow kar dega.
    const headerCache = new Map<number, number>();
    const questionCache = new Map<string, number[]>();
    const tryLayout = (layout: Layout) => {
      stage.style.fontSize = `${layout.font}px`;
      stage.style.lineHeight = String(layout.lh);
      // overflow:hidden on every block: bina iske sawal ka margin-bottom
      // wrapper se bahar collapse ho jata tha, offsetHeight har sawal ko
      // chhota batata tha, page asal me A4 se lamba ban jata tha aur
      // bachi hui slice PDF me kheench (stretch) jati thi.
      let headerH = headerCache.get(layout.headerScale);
      if (headerH === undefined) {
        measure.innerHTML =
          `<div data-block="header" style="overflow:hidden;">${headerHtml(title, answerKey, { ...args, headerScale: layout.headerScale })}</div>`;
        headerH = (measure.children[0] as HTMLElement)?.offsetHeight ?? 0;
        headerCache.set(layout.headerScale, headerH);
      }
      // Sawal ki unchai = andar ka content + neeche ka gap (margin).
      // Content sirf font/lh se badalta hai, gap hisaab se jud jata
      // hai — har gap ke liye poora DOM dobara naapne se phone par
      // page-fit me bahut samay lagta tha (Manish 20 Dec raat).
      const qKey = `${layout.font}|${layout.lh}`;
      let qContent = questionCache.get(qKey);
      if (!qContent) {
        measure.innerHTML = questions.map((q, i) =>
          `<div data-block="q" style="overflow:hidden;">${questionHtml(q, i, answerKey, { ...args, questionGap: 0 })}</div>`).join("");
        qContent = (Array.from(measure.children) as HTMLElement[])
          .map((b) => b.offsetHeight);
        questionCache.set(qKey, qContent);
      }
      const qHeights = answerKey ? qContent
        : qContent.map((h) => h + layout.gap);
      const heights = [headerH, ...qHeights];
      const pages = paginateHeights(headerH, qHeights, limit);
      // Ek akela sawal page se lamba ho to asal PDF me woh slices me
      // katega — page ginti me woh bhi gino, andaza galat na ho.
      const effective = effectivePageCount(pages, headerH, qHeights);
      return { layout, heights, headerH, pages, effective };
    };
    let chosen: ReturnType<typeof tryLayout>;
    // Answer Key: hamesha EK page. Candidate column/font asal me
    // naap kar pehla fit wala chuno; koi fit na ho (bahut lambe
    // jawab) to sabse chhota layout scale karke ek page me rakho —
    // jawab kabhi kaata nahi jayega, page dusra nahi banega.
    let akLayout: AnswerKeyLayout | null = null;
    let akScale = 1;
    if (answerKey) {
      const base = tryLayout({ font: 17, lh: 1.65, gap: 18, headerScale: 1 });
      const avail = limit - base.headerH;
      let picked: AnswerKeyLayout | null = null;
      let smallest: { layout: AnswerKeyLayout; h: number } | null = null;
      for (const cand of answerKeyCandidates()) {
        measure.innerHTML = answerKeyGridHtml(questions, cand, args.language === "en", args.paperType === "test", Boolean(args.answerKeyDetail));
        const h = measure.offsetHeight;
        if (!smallest || h < smallest.h) smallest = { layout: cand, h };
        if (h <= avail) { picked = cand; break; }
      }
      akLayout = picked ?? smallest!.layout;
      if (!picked && smallest!.h > avail) akScale = avail / smallest!.h;
      chosen = { ...base, pages: [questions.map((_, i) => i)] };
    } else if (target > 0) {
      const candidates: ReturnType<typeof tryLayout>[] = [];
      // Page ginti set hai to header HAMESHA kuch kam hoga (scale 1
      // kabhi nahi — Manish 20 Dec): halka fit par 0.9, tang fit par
      // 0.55 tak. Header pehle sikude, sawal ka font baad me.
      // Gap ab hisaab se judta hai (DOM naap nahi), isliye gap ke
      // bareek kadam (2px) rakh sakte hain — lambe PDF-bank sawalo
      // par bhi beech wali page ginti (jaise 30 sawal = 3 page)
      // chhootegi nahi, exact fit milega.
      for (const cand of layoutCandidates())
        candidates.push(tryLayout(cand));
      const exact = candidates.filter((c) => c.effective === target);
      if (!exact.length) {
        const minPages = Math.min(...candidates.map((c) => c.effective));
        const maxPages = Math.max(...candidates.map((c) => c.effective));
        const paperName = args.paperType === "test" ? "Test Paper" : "DPP";
        const err = new Error(args.uiLang === "en"
          ? (minPages > target
            ? `The paper will not fit readably in ${target} page(s) — it needs at least ${minPages} pages. Tap the button below and this same ${paperName} will be made in ${minPages} pages; no need to make a new ${paperName}.`
            : `The paper cannot be made in ${target} page(s) — with readable font these questions make at most ${maxPages} pages. Tap the button below and this same ${paperName} will be made in ${maxPages} pages.`)
          : (minPages > target
            ? `Paper ${target} page me padhne layak fit nahi hoga — kam se kam ${minPages} page chahiye. Neeche wala button dabao, yahi ${paperName} ${minPages} page par ban jayega, naya ${paperName} banane ki zaroorat nahi.`
            : `Paper ${target} page ka nahi ban sakta — itne sawal padhne layak bade font me bhi zyada se zyada ${maxPages} page ke honge. Neeche wala button dabao, yahi ${paperName} ${maxPages} page par ban jayega.`));
        // Caller isse sahi page ginti wala button dikhayega; dobara
        // wahi hisaab chalana bekaar hai (noRetry).
        Object.assign(err, { noRetry: true,
          pageFitPages: minPages > target ? minPages : maxPages });
        throw err;
      }
      // Sahi page walon me sabse padhne layak: font 17 ke aas-paas,
      // gap aam 18 ke aas-paas.
      // Header sikudne ki keemat font sikudne se kam rakho: pehle
      // header chhota ho, sawal padhne layak bade rahein.
      const score = (c: ReturnType<typeof tryLayout>) =>
        layoutScore(c.layout);
      exact.sort((a, b) => score(a) - score(b));
      chosen = exact[0];
    } else {
      // Page ginti teacher ne nahi di: aakhiri page aadha khaali
      // na rahe, isliye kuch layout naap kar sabse bhara chuno
      // (23 Dec). Page ginti default se zyada kabhi nahi hogi.
      const base = tryLayout(DEFAULT_LAYOUT);
      const cands = balancedLayoutCandidates().map(tryLayout)
        .filter((c) => c.effective <= base.effective);
      cands.sort((a, b) =>
        balancedLayoutScore(a.pages, a.headerH,
          a.heights.slice(1), a.layout)
        - balancedLayoutScore(b.pages, b.headerH,
          b.heights.slice(1), b.layout));
      chosen = cands[0] ?? base;
    }
    const { heights, headerH, pages } = chosen;
    stage.style.fontSize = `${chosen.layout.font}px`;
    stage.style.lineHeight = String(chosen.layout.lh);
    args = { ...args, questionGap: chosen.layout.gap, headerScale: chosen.layout.headerScale };
    stage.removeChild(measure);

    // compress:true PAKKA (Batch 1, Problem 41): bina iske jsPDF har
    // page ki PNG tasveer ka raw data bhar deta tha — 4 page ka DPP
    // 26 MB, Answer Key 6.5 MB, Test 32 MB (phone/WhatsApp par fail).
    // Compress ke saath wahi PNG, wahi print quality, wahi Devanagari
    // — sirf file halki (naapa hua: 26.1 MB -> 0.43 MB, key 6.5 -> 0.04).
    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
    let pdfPage = 0;
    for (let p = 0; p < pages.length; p++) {
      const page = document.createElement("div");
      // Normal page: exact A4 height. Sirf jab ek akela sawal/answer hi
      // ek page se lamba ho tab page auto-height banta hai aur canvas
      // A4 slices me kat-ta hai (neeche proportional height ke saath,
      // stretch kabhi nahi).
      const pageContentH = (p === 0 ? headerH : 0)
        + pages[p].reduce((sum, qi) => sum + (heights[qi + 1] ?? 60), 0);
      const longPage = !answerKey && pageContentH > limit; // Answer Key hamesha ek page
      page.style.cssText =
        `width:${PAGE_W}px;${longPage ? `min-height:${PAGE_H}px;` : `height:${PAGE_H}px;overflow:hidden;`}` +
        `padding:${PAD_TOP}px ${PAD}px ${PAD_BOTTOM}px;box-sizing:border-box;background:#fff;`;
      // Watermark me institute NAAM ka text (logo nahi — Manish 20 Dec),
      // minimum halka + patla (21 Dec): dikhe par ink sabse kam lage.
      const wmText = watermarkText(args);
      // Answer Key plain paper: watermark bilkul nahi.
      const wm = answerKey ? "" : `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;overflow:hidden;z-index:0;">
             <div style="transform:rotate(-30deg);font-size:${WATERMARK_STYLE.fontSize}px;font-weight:${WATERMARK_STYLE.fontWeight};letter-spacing:${WATERMARK_STYLE.letterSpacing}px;color:${WATERMARK_STYLE.color};white-space:nowrap;">${esc(wmText)}</div></div>`;
      page.style.position = "relative";
      const akBody = answerKey && akLayout
        ? (akScale < 1
          ? `<div style="transform:scale(${akScale});transform-origin:top left;width:${100 / akScale}%;">${answerKeyGridHtml(questions, akLayout, args.language === "en", args.paperType === "test", Boolean(args.answerKeyDetail))}</div>`
          : answerKeyGridHtml(questions, akLayout, args.language === "en", args.paperType === "test", Boolean(args.answerKeyDetail)))
        : pages[p].map((qi) => questionHtml(questions[qi], qi, answerKey, args)).join("");
      page.innerHTML = wm +
        (p === 0 ? headerHtml(title, answerKey, args) : "") +
        akBody +
        footerHtml(p + 1, answerKey, args);
      stage.appendChild(page);
      // Figure/logo image load hone tak ruko, warna canvas par
      // khaali jagah chhapegi (figure gayab wala bug). Data-URI
      // image turant load hoti hai; phir bhi pakka intezaar karo,
      // atke to 5 second baad aage badho, PDF kabhi na atke.
      await Promise.all(Array.from(page.querySelectorAll("img")).map((img) =>
        img.complete && img.naturalWidth > 0 ? Promise.resolve()
          : Promise.race([
              new Promise<void>((res) => {
                img.addEventListener("load", () => res(), { once: true });
                img.addEventListener("error", () => res(), { once: true });
              }),
              new Promise<void>((res) => setTimeout(res, 5000)),
            ])));
      // Scale 1.5 (pehle 2): phone memory par halka, print ke liye kaafi
      // saaf (~150dpi). Scale 2 par bada canvas phone ko maar deta tha.
      const canvas = await withTimeout(html2canvas(page, {
        scale, backgroundColor: "#ffffff", logging: false,
        // Phone ki chhoti screen ke hisaab se layout na sikude:
        // A4 stage (794px) ki chaudai par hi naap/render ho, warna
        // header naam kinare se kata/aspasht aa sakta hai.
        width: PAGE_W, windowWidth: PAGE_W + 240,
        windowHeight: Math.max(PAGE_H, page.offsetHeight),
      }), 30000, "PDF page");
      stage.removeChild(page);
      const chunkH = Math.round(canvas.width * (297 / 210));
      // Canvas rounding se 2-4px ki safed patti bach jati thi jo alag
      // khaali page ban jati thi — itni chhoti bachi slice chhod do.
      for (let y = 0; y < canvas.height - 8; y += chunkH) {
        const slice = document.createElement("canvas");
        slice.width = canvas.width;
        slice.height = Math.min(chunkH, canvas.height - y);
        const ctx = slice.getContext("2d");
        if (!ctx) throw new Error("PDF canvas could not be created.");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, slice.width, slice.height);
        ctx.drawImage(canvas, 0, y, canvas.width, slice.height, 0, 0, canvas.width, slice.height);
        if (pdfPage > 0) pdf.addPage();
        // CRITICAL: height slice ke asal anupaat me rakho. Pehle har
        // slice ko zabardasti 297mm uncha kiya jata tha — chhoti bachi
        // hui slice (2 sawal) poore A4 par kheench jati thi, akshar
        // lambe/distorted dikhte the (Manish ke screenshot wala bug).
        const imgH = Math.min(297, (slice.height / slice.width) * 210);
        // PNG, JPEG nahi (Manish 21 Dec printed photo): JPEG dabne se
        // har letter ke peeche kala-kala background/chhitra ink aata
        // tha, watermark/footer ghis jata tha. PNG me safed paper par
        // letter bilkul saaf-fresh chhapega.
        void quality;
        // Palette PNG pehle (file aadhi, print wahi); na bane to
        // purana poora PNG — PDF kabhi rukega nahi.
        const sliceCtx = slice.getContext("2d");
        const palettePng = sliceCtx
          ? await encodePalettePng(
              sliceCtx.getImageData(0, 0, slice.width, slice.height).data,
              slice.width, slice.height)
          : null;
        if (palettePng && palettePng.length > 100)
          pdf.addImage(palettePng, "PNG", 0, 0, 210, imgH);
        else
          pdf.addImage(slice.toDataURL("image/png"), "PNG", 0, 0, 210, imgH);
        slice.width = 0; slice.height = 0; // memory turant chhodo
        pdfPage++;
      }
      canvas.width = 0; canvas.height = 0; // memory turant chhodo
    }
    const blob = pdf.output("blob") as Blob;
    if (!blob || blob.size < 1000) throw new Error(args.uiLang === "en" ? "The PDF came out empty — please try once more." : "PDF khaali bana — dobara try karo");
    return { blob, filename, size: blob.size, pages: pdfPage };
  } finally {
    stage.remove();
  }
}

// PDF banao; pehli koshish fail/atke to ek baar aur halke scale par
// apne aap dobara try karo. Dono fail hon to error upar jayega —
// chupchaap fail kabhi nahi.
export async function buildDppPdf(args: {
  title: string;
  questions: Question[];
  answerKey?: boolean;
  filename: string;
} & PaperOptions): Promise<DppPdfResult> {
  try {
    // Scale 1.6 (~155dpi) + PNG: print fresh, letter saaf.
    return await buildOnce(args, 1.6, 1);
  } catch (first) {
    // Page-fit ka jawab pakka hai — halke scale par wahi hisaab
    // dobara chalane se sirf samay barbaad hota tha.
    if ((first as { noRetry?: boolean })?.noRetry) throw first;
    try {
      return await buildOnce(args, 1.3, 1);
    } catch {
      throw first instanceof Error ? first : new Error(String(first));
    }
  }
}

// Download pakka trigger karo aur fallback link ke liye URL wapas do:
// auto-download na chale to user usi link ko dabakar PDF le sakta hai.
export function triggerPdfDownload(result: DppPdfResult): string {
  const url = URL.createObjectURL(result.blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = result.filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  return url;
}

export async function downloadDppPdf(args: {
  title: string;
  questions: Question[];
  answerKey?: boolean;
  filename: string;
} & PaperOptions): Promise<DppPdfResult> {
  const result = await buildDppPdf(args);
  triggerPdfDownload(result);
  return result;
}

// File naam me level kabhi nahi (Batch 4, Problem 39): title me
// "(Basic)" / "(Teacher % plan)" jaisa hissa ho to file naam se hata
// do — level andar ki baat hai, students tak jaane wale naam me nahi.
const LEVEL_IN_TITLE = /\((?:[^)]*\b(?:basic|medium|moderate|advance|advanced|mixed|olympiad|teacher\s*%\s*plan)\b[^)]*)\)/gi;
export const dppPdfFilename = (title: string, answerKey = false, paperType: "dpp" | "test" = "dpp") => {
  const clean = title.replace(LEVEL_IN_TITLE, " ")
    .replace(/\b(?:basic|medium|moderate|advance|advanced|mixed|olympiad(?:\/iit)?)\b/gi, " ");
  const slug = clean.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-") || "Maths";
  return `${paperType === "test" ? (answerKey ? "Test-Paper-Answer-Key" : "Test-Paper") : answerKey ? "DPP-Answer-Key" : "DPP"}-${slug}.pdf`;
};
