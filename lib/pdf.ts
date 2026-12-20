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

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Teacher ki set ki date paper par saaf: 2026-12-20 -> 20-12-2026.
// Khaali/galat date par kuch nahi — date Ren kabhi apne se nahi bharta.
export const formatPaperDate = (d?: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((d ?? "").trim());
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
};

const PAGE_W = 794; // A4 at 96dpi
const PAGE_H = 1123;
const PAD = 52;
const CONTENT_H = PAGE_H - PAD * 2;

export interface PaperOptions {
  language?: "hi" | "en"; paperType?: "dpp" | "test";
  testMarks?: number; testMinutes?: number; targetPages?: number;
  paperDate?: string; // teacher set date (YYYY-MM-DD), khaali = nahi chhapegi
  logoDataUrl?: string; watermark?: string; instituteName?: string;
  // Logo se nikala mukhya rang (andar hi bharte hain); na ho to navy.
  instituteColor?: string;
  classNo?: number; chapterLabel?: string; levelLabel?: string; questionCount?: number;
  // Numbering: DPP No. + ongoing chapter number / Test No. (sirf session).
  paperNumber?: number; chapterName?: string; chapterNumber?: number;
  sessionName?: string; // teacher ka set session naam; khaali = nahi chhapega
  questionGap?: number; // andar ka layout hisaab (page fit ke liye)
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
// Chapter DPP number hamesha dikhe: purane paper me chapterNumber
// record na ho (Teaching me Ongoing nahi tha) to main DPP number hi
// chapter number ke roop me aaye — badi line kabhi khaali na rahe.
export const chapterDppNumber = (opts: PaperOptions = {}): number =>
  opts.chapterNumber || opts.paperNumber || 1;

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
  if (answerKey) return `<div style="position:absolute;left:${PAD}px;right:${PAD}px;bottom:24px;text-align:right;font-size:11px;color:#888;">${pageNo}</div>`;
  const label = esc(footerName(opts));
  return `<div style="position:absolute;left:${PAD}px;right:${PAD}px;bottom:24px;display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:1.5px;color:rgba(30,64,120,0.22);font-weight:400;">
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
    opts.classNo ? `Class ${opts.classNo}` : "", "Subject: Maths",
    opts.sessionName?.trim() ? `Session: ${opts.sessionName.trim()}` : "",
    opts.levelLabel ? `Level: ${opts.levelLabel}` : "",
    opts.questionCount ? `${opts.questionCount} Questions` : "",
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
    opts.classNo ? `Class ${opts.classNo}` : "",
    formatPaperDate(opts.paperDate) ? `Date: ${formatPaperDate(opts.paperDate)}` : "",
  ].filter(Boolean);
  return parts.join(" · ");
}

// Answer Key HAMESHA ek hi page (Manish 20 Dec fixed condition):
// 100 sawal hon tab bhi. Column/font jawab ki lambai dekh kar
// khud adjust hota hai — chhote jawab zyada column bade font me,
// lambe jawab kam column chhote font me, par page ek hi.
export interface AnswerKeyLayout { columns: number; font: number; gap: number; }
export const answerText = (q: Question): string => {
  const idx = q.type === "mcq" && q.options ? q.options.indexOf(q.answer) : -1;
  return q.type === "mcq" && idx >= 0 ? `(${"abcd"[idx]})` : q.answer;
};
const AK_CONTENT_W = PAGE_W - PAD * 2; // 690px
const AK_AVAILABLE_H = CONTENT_H - 36 - 76; // footer + pehchan line ke baad
function estimateAnswerKeyHeight(questions: Question[], layout: AnswerKeyLayout): number {
  const colGap = 20;
  const colW = (AK_CONTENT_W - colGap * (layout.columns - 1)) / layout.columns;
  const charsPerLine = Math.max(5, Math.floor(colW / (layout.font * 0.55)));
  const rows = Math.ceil(questions.length / layout.columns);
  let maxH = 0;
  for (let c = 0; c < layout.columns; c++) {
    let h = 0;
    for (let r = 0; r < rows; r++) {
      const i = c * rows + r;
      if (i >= questions.length) break;
      const len = `${i + 1}. ${answerText(questions[i])}`.length;
      const lines = Math.max(1, Math.ceil(len / charsPerLine));
      h += lines * layout.font * 1.35 + layout.gap;
    }
    maxH = Math.max(maxH, h);
  }
  return maxH;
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
export function answerKeyLayout(questions: Question[]): AnswerKeyLayout {
  if (!questions.length) return { columns: 1, font: 17, gap: 8 };
  for (const c of answerKeyCandidates())
    if (estimateAnswerKeyHeight(questions, c) <= AK_AVAILABLE_H) return c;
  return { columns: 6, font: 8, gap: 4 };
}
function answerKeyGridHtml(questions: Question[], layout: AnswerKeyLayout): string {
  const rows = Math.ceil(questions.length / layout.columns);
  const cols: string[] = [];
  for (let c = 0; c < layout.columns; c++) {
    const items: string[] = [];
    for (let r = 0; r < rows; r++) {
      const i = c * rows + r;
      if (i >= questions.length) break;
      items.push(`<div style="margin-bottom:${layout.gap}px;overflow-wrap:break-word;"><strong>${i + 1}.</strong> ${esc(answerText(questions[i]))}</div>`);
    }
    cols.push(`<div style="flex:1;min-width:0;">${items.join("")}</div>`);
  }
  return `<div style="display:flex;gap:20px;font-size:${layout.font}px;line-height:1.35;">${cols.join("")}</div>`;
}
function headerHtml(title: string, answerKey: boolean, opts: PaperOptions = {}): string {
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
  // ekdum halka print (footer jaisa) taaki ink kam lage. Upload na
  // ho to Study Point ka default logo apne aap lagega.
  const logoUrl = effectiveLogoUrl(opts);
  const logo = logoUrl
    ? `<img src="${logoUrl}" style="height:54px;width:54px;object-fit:contain;opacity:0.20;flex:none;" />` : "";
  const nameLen = headerInstituteName(opts).length;
  // Ink-friendly (Manish 20 Dec): naam bhi bahut zyada bold/bada nahi.
  const nameSize = nameLen > 30 ? 20 : nameLen > 22 ? 23 : 27;
  const { prominent, small } = headerParts(title, answerKey, opts);
  const meta = isTest && !answerKey
    ? `<div style="display:flex;justify-content:space-between;font-size:14px;font-weight:700;margin-top:8px;">
         <span>Maximum Marks: ${opts.testMarks ?? ""}</span><span>Time: ${opts.testMinutes ?? ""} minutes</span></div>
       <div style="text-align:left;font-size:14px;margin-top:6px;">Name: ______________________ &nbsp;&nbsp; Class: ${opts.classNo ?? "______"} &nbsp;&nbsp; Roll No.: ______</div>`
    : "";
  // Saari jaankari header ke UPAR; patli line ke neeche seedha sawal.
  return `
  <div style="position:relative;text-align:center;background:#ffffff;">
    <div style="display:flex;align-items:center;justify-content:center;gap:14px;">
      ${logo}
      <div style="color:${nameColor};font-size:${nameSize}px;font-weight:700;letter-spacing:1px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:2px 0;">${name}${place}</div>
    </div>
    <div style="font-size:17px;font-weight:600;color:#1e3a5f;margin-top:6px;line-height:1.25;">${esc(prominent)}</div>
    <div style="font-size:14px;font-weight:600;color:#334155;margin-top:4px;">${small.map(esc).join(" &nbsp;·&nbsp; ")}</div>
    ${meta}
    <div style="height:1px;background:rgba(47,111,208,0.25);margin:10px 0 16px;"></div>
  </div>`;
}
function questionHtml(q: Question, i: number, answerKey: boolean, opts: PaperOptions = {}): string {
  // Answer Key (Manish 20 Dec): plain paper, sirf utna hi —
  // MCQ me sawal number + sirf sahi option, subjective me sawal
  // number + uske bagal me jawab. Na sawal, na hal, na kuch aur.
  if (answerKey) {
    const ans = esc(answerText(q));
    return `<div style="margin-bottom:10px;"><strong>${i + 1}.</strong> ${ans}</div>`;
  }
  const options = q.type === "mcq" && q.options
    ? `<div style="margin:4px 0 0 28px;">${q.options.map((o, j) =>
        `<span style="margin-right:28px;">(${"abcd"[j] ?? j + 1}) ${esc(o)}</span>`).join("")}</div>`
    : "";
  const key = "";
  // Marks sirf Test Paper par, har sawal ke saamne dayein taraf.
  const marksTag = opts.paperType === "test" && q.marks
    ? `<span style="white-space:nowrap;font-weight:700;">[${q.marks} ${q.marks === 1 ? "mark" : "marks"}]</span>` : "";
  return `<div style="margin-bottom:${opts.questionGap ?? 18}px;"><div style="display:flex;justify-content:space-between;gap:16px;"><div><strong>${i + 1}.</strong> ${esc(opts.language === "en" && q.textEn ? q.textEn : q.textHi)}</div>${marksTag}</div>${options}${key}</div>`;
}

export interface DppPdfResult { blob: Blob; filename: string; size: number; pages: number; }

// Phone par html2canvas kabhi atak jata tha aur download chupchaap fail
// ho jata tha. Har page par timeout rakho: atke to saaf error mile,
// caller ek baar halke scale par dobara try karega.
function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} me zyada time laga — phone slow hai`)), ms)),
  ]);
}

async function buildOnce(args: {
  title: string;
  questions: Question[];
  answerKey?: boolean;
  filename: string;
} & PaperOptions, scale: number, quality: number): Promise<DppPdfResult> {
  const { title, questions, filename } = args;
  if (!questions.length) throw new Error("No questions in this DPP — PDF not made.");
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
    if (document.fonts?.ready) await document.fonts.ready;

    // 6px safety buffer: rounding/font ka chhota farak page ko A4 se
    // lamba na kare, warna aakhiri sawal kat/stretch hoga.
    const limit = CONTENT_H - 6 - 36; // neeche halke footer ki jagah
    // Teacher ne page ginti set ki hai to font/spacing ke kai hisaab
    // naap kar bilkul utne page wala chuno (padhne layak font 11px se
    // neeche kabhi nahi). Answer Key ki page ginti isse alag hai.
    const target = !answerKey && args.targetPages
      ? Math.round(args.targetPages) : 0;
    type Layout = { font: number; lh: number; gap: number };
    const measure = document.createElement("div");
    measure.style.cssText = `width:${PAGE_W - PAD * 2}px;`;
    stage.appendChild(measure);
    const tryLayout = (layout: Layout) => {
      stage.style.fontSize = `${layout.font}px`;
      stage.style.lineHeight = String(layout.lh);
      // overflow:hidden on every block: bina iske sawal ka margin-bottom
      // wrapper se bahar collapse ho jata tha, offsetHeight har sawal ko
      // chhota batata tha, page asal me A4 se lamba ban jata tha aur
      // bachi hui slice PDF me kheench (stretch) jati thi.
      measure.innerHTML =
        `<div data-block="header" style="overflow:hidden;">${headerHtml(title, answerKey, { ...args, questionCount: questions.length })}</div>` +
        questions.map((q, i) => `<div data-block="q" style="overflow:hidden;">${questionHtml(q, i, answerKey, { ...args, questionGap: layout.gap })}</div>`).join("");
      const heights = (Array.from(measure.children) as HTMLElement[])
        .map((b) => b.offsetHeight);
      const headerH = heights[0] ?? 0;
      const pages: number[][] = []; // question indexes per page
      let current: number[] = [];
      let used = headerH; // first page carries the header
      questions.forEach((_, i) => {
        const h = heights[i + 1] ?? 60;
        if (current.length && used + h > limit) {
          pages.push(current);
          current = [];
          used = 0;
        }
        current.push(i);
        used += h;
      });
      if (current.length || !pages.length) pages.push(current);
      // Ek akela sawal page se lamba ho to asal PDF me woh slices me
      // katega — page ginti me woh bhi gino, andaza galat na ho.
      let effective = 0;
      pages.forEach((pg, p) => {
        const contentH = (p === 0 ? headerH : 0)
          + pg.reduce((sum, qi) => sum + (heights[qi + 1] ?? 60), 0);
        effective += Math.max(1, Math.ceil((contentH + PAD * 2) / PAGE_H));
      });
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
      const base = tryLayout({ font: 17, lh: 1.65, gap: 18 });
      const avail = limit - base.headerH;
      let picked: AnswerKeyLayout | null = null;
      let smallest: { layout: AnswerKeyLayout; h: number } | null = null;
      for (const cand of answerKeyCandidates()) {
        measure.innerHTML = answerKeyGridHtml(questions, cand);
        const h = measure.offsetHeight;
        if (!smallest || h < smallest.h) smallest = { layout: cand, h };
        if (h <= avail) { picked = cand; break; }
      }
      akLayout = picked ?? smallest!.layout;
      if (!picked && smallest!.h > avail) akScale = avail / smallest!.h;
      chosen = { ...base, pages: [questions.map((_, i) => i)] };
    } else if (target > 0) {
      const candidates: ReturnType<typeof tryLayout>[] = [];
      for (let font = 21; font >= 11; font -= 0.5) {
        const lh = font >= 17 ? 1.6 : font >= 14 ? 1.5 : 1.38;
        for (const gap of [60, 44, 34, 26, 20, 16, 12, 9])
          candidates.push(tryLayout({ font, lh, gap }));
      }
      const exact = candidates.filter((c) => c.effective === target);
      if (!exact.length) {
        const minPages = Math.min(...candidates.map((c) => c.effective));
        const maxPages = Math.max(...candidates.map((c) => c.effective));
        throw new Error(minPages > target
          ? `Paper ${target} page me padhne layak fit nahi hoga — kam se kam ${minPages} page chahiye. Page ginti ${minPages} ya usse zyada set karo, ya sawal kam rakho. Zyada page ka paper chup-chaap nahi diya gaya.`
          : `Paper ${target} page ka nahi ban sakta — itne sawal padhne layak bade font me bhi zyada se zyada ${maxPages} page ke honge. Page ginti ${maxPages} ya usse kam set karo.`);
      }
      // Sahi page walon me sabse padhne layak: font 17 ke aas-paas,
      // gap aam 18 ke aas-paas.
      exact.sort((a, b) =>
        (Math.abs(a.layout.font - 17) * 10 + Math.abs(a.layout.gap - 18) * 0.3)
        - (Math.abs(b.layout.font - 17) * 10 + Math.abs(b.layout.gap - 18) * 0.3));
      chosen = exact[0];
    } else {
      chosen = tryLayout({ font: 17, lh: 1.65, gap: 18 });
    }
    const { heights, headerH, pages } = chosen;
    stage.style.fontSize = `${chosen.layout.font}px`;
    stage.style.lineHeight = String(chosen.layout.lh);
    args = { ...args, questionGap: chosen.layout.gap };
    stage.removeChild(measure);

    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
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
        `padding:${PAD}px;box-sizing:border-box;background:#fff;`;
      // Watermark me institute NAAM ka text (logo nahi — Manish 20 Dec),
      // ekdum halka: footer jitna halka, jitna halka possible par dikhe.
      const wmText = watermarkText(args);
      // Answer Key plain paper: watermark bilkul nahi.
      const wm = answerKey ? "" : `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;overflow:hidden;">
             <div style="transform:rotate(-30deg);font-size:52px;font-weight:900;letter-spacing:2px;color:rgba(30,64,120,0.055);white-space:nowrap;">${esc(wmText)}</div></div>`;
      page.style.position = "relative";
      const akBody = answerKey && akLayout
        ? (akScale < 1
          ? `<div style="transform:scale(${akScale});transform-origin:top left;width:${100 / akScale}%;">${answerKeyGridHtml(questions, akLayout)}</div>`
          : answerKeyGridHtml(questions, akLayout))
        : pages[p].map((qi) => questionHtml(questions[qi], qi, answerKey, args)).join("");
      page.innerHTML = wm +
        (p === 0 ? headerHtml(title, answerKey, { ...args, questionCount: questions.length }) : "") +
        akBody +
        footerHtml(p + 1, answerKey, args);
      stage.appendChild(page);
      // Scale 1.5 (pehle 2): phone memory par halka, print ke liye kaafi
      // saaf (~150dpi). Scale 2 par bada canvas phone ko maar deta tha.
      const canvas = await withTimeout(html2canvas(page, {
        scale, backgroundColor: "#ffffff", logging: false,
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
        pdf.addImage(slice.toDataURL("image/jpeg", quality), "JPEG", 0, 0, 210, imgH);
        slice.width = 0; slice.height = 0; // memory turant chhodo
        pdfPage++;
      }
      canvas.width = 0; canvas.height = 0; // memory turant chhodo
    }
    const blob = pdf.output("blob") as Blob;
    if (!blob || blob.size < 1000) throw new Error("PDF khaali bana — dobara try karo");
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
    return await buildOnce(args, 1.5, 0.82);
  } catch (first) {
    try {
      return await buildOnce(args, 1.15, 0.72);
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

export const dppPdfFilename = (title: string, answerKey = false, paperType: "dpp" | "test" = "dpp") =>
  `${paperType === "test" ? (answerKey ? "Test-Paper-Answer-Key" : "Test-Paper") : answerKey ? "DPP-Answer-Key" : "DPP"}-${title.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "Maths"}.pdf`;
