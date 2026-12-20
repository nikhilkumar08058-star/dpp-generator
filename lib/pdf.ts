// Real .pdf download (not the browser print dialog).
// Why render-to-canvas: Devanagari shaping (matras, conjuncts like क्ष/त्र/ज्ञ)
// must be done by the browser text engine. Embedding a Devanagari font with
// pdf-lib/fontkit was tested and breaks shaping (misplaced ि, missing Latin),
// so each A4 page is laid out as HTML, rendered with html2canvas, and placed
// into a jsPDF file. Works the same on phone and desktop; the downloaded
// file is a normal PDF that can be shared on WhatsApp / printed anywhere.
import type { Question } from "./types";
import { commonMistake } from "./mistake";
import { extractLogoColor, NAVY } from "./logoColor";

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

// Paper par number wali pehchan: DPP = "DPP No. 55 · Real Numbers DPP 1",
// Test = sirf "Test No. 1" (chapter wala dusra number bilkul nahi).
export const paperNumberLabel = (opts: PaperOptions = {}, answerKey = false): string => {
  const isTest = opts.paperType === "test";
  const main = opts.paperNumber
    ? `${isTest ? "Test" : "DPP"} No. ${opts.paperNumber}` : "";
  const chapter = !isTest && opts.chapterName && opts.chapterNumber
    ? `${opts.chapterName} DPP ${opts.chapterNumber}` : "";
  const kind = answerKey ? `${isTest ? "Test Paper" : "DPP"} — Answer Key`
    : isTest ? "Test Paper" : "DPP";
  return [main, chapter, kind].filter(Boolean).join(" · ");
};
function headerHtml(title: string, answerKey: boolean, opts: PaperOptions = {}): string {
  const isTest = opts.paperType === "test";
  const custom = opts.instituteName?.trim();
  const name = esc(custom || "STUDY POINT");
  // Naam ka rang logo ke mukhya rang se; logo na ho to purana navy.
  const nameColor = opts.instituteColor || NAVY;
  const place = custom ? "" :
    ` <span style="color:${opts.instituteColor || "#B8860B"};font-size:14px;font-weight:800;letter-spacing:4px;">AKBARNAGAR</span>`;
  // Logo thoda bada (72px), bayein kone me upar.
  const logo = opts.logoDataUrl
    ? `<img src="${opts.logoDataUrl}" style="position:absolute;left:0;top:0;height:72px;max-width:132px;object-fit:contain;" />` : "";
  // Lamba institute naam bhi kata na dikhe — lambai par font chhota.
  const nameLen = (custom || "STUDY POINT").length;
  const nameSize = nameLen > 30 ? 23 : nameLen > 22 ? 27 : 34;
  const smallLine = [paperNumberLabel(opts, answerKey),
    opts.sessionName?.trim() ? `Session: ${esc(opts.sessionName.trim())}` : "",
    opts.classNo ? `Class ${opts.classNo}` : "", "Subject: Maths",
    opts.chapterLabel ? `Chapter: ${esc(opts.chapterLabel)}` : esc(title),
    opts.levelLabel ? `Level: ${esc(opts.levelLabel)}` : "",
    opts.questionCount ? `${opts.questionCount} Questions` : "",
    formatPaperDate(opts.paperDate) ? `Date: ${formatPaperDate(opts.paperDate)}` : ""].filter(Boolean).join(" &nbsp;·&nbsp; ");
  const meta = isTest && !answerKey
    ? `<div style="display:flex;justify-content:space-between;font-size:14px;font-weight:700;margin-bottom:8px;">
         <span>Maximum Marks: ${opts.testMarks ?? ""}</span>${formatPaperDate(opts.paperDate) ? `<span>Date: ${formatPaperDate(opts.paperDate)}</span>` : ""}<span>Time: ${opts.testMinutes ?? ""} minutes</span></div>
       <div style="text-align:left;font-size:14px;margin-bottom:12px;">Name: ______________________ &nbsp;&nbsp; Class: ${opts.classNo ?? "______"} &nbsp;&nbsp; Roll No.: ______</div>`
    : "";
  // Saaf design: ek line institute naam, uske neeche ek chhoti line
  // Class/Chapter/Level. Sawal ki jagah nahi khata.
  return `
  <div style="position:relative;text-align:center;min-height:${opts.logoDataUrl ? 78 : 0}px;">
    ${logo}
    <div style="color:${nameColor};font-size:${nameSize}px;font-weight:900;letter-spacing:2px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:6px ${opts.logoDataUrl ? 140 : 0}px ${opts.logoDataUrl ? 20 : 2}px;">${name}${place}</div>
    <div style="height:3px;border-radius:2px;background:linear-gradient(to right,${nameColor} 65%,#FFD93D 65%);margin:8px 0 10px;"></div>
    <div style="font-size:14px;font-weight:700;color:#334155;margin-bottom:14px;">${smallLine}</div>
    ${meta}
  </div>`;
}
function questionHtml(q: Question, i: number, answerKey: boolean, opts: PaperOptions = {}): string {
  const options = q.type === "mcq" && q.options
    ? `<div style="margin:4px 0 0 28px;">${q.options.map((o, j) =>
        `<span style="margin-right:28px;">(${"abcd"[j] ?? j + 1}) ${esc(o)}</span>`).join("")}</div>`
    : "";
  const correctIdx = q.type === "mcq" && q.options ? q.options.indexOf(q.answer) : -1;
  const key = answerKey
    ? `<div style="margin:4px 0 0 28px;"><div><strong>Answer:${correctIdx >= 0 ? ` (${"abcd"[correctIdx]})` : ""}</strong> ${esc(q.answer)}</div><div>${esc(opts.language === "en" && q.solutionEn ? q.solutionEn : q.solutionHi)}</div><div style="color:#8a5a00;">${esc(commonMistake(q))}</div></div>`
    : "";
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
  if (args.logoDataUrl && !args.instituteColor) {
    args = { ...args, instituteColor: (await extractLogoColor(args.logoDataUrl)) ?? undefined };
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
    const limit = CONTENT_H - 6;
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
    if (target > 0) {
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
      const longPage = pageContentH > limit;
      page.style.cssText =
        `width:${PAGE_W}px;${longPage ? `min-height:${PAGE_H}px;` : `height:${PAGE_H}px;overflow:hidden;`}` +
        `padding:${PAD}px;box-sizing:border-box;background:#fff;`;
      const wm = args.watermark?.trim()
        ? `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;">
             <div style="transform:rotate(-30deg);font-size:48px;font-weight:900;color:rgba(10,46,110,0.06);white-space:nowrap;">${esc(args.watermark.trim())}</div></div>` : "";
      page.style.position = "relative";
      page.innerHTML = wm +
        (p === 0 ? headerHtml(title, answerKey, { ...args, questionCount: questions.length }) : "") +
        pages[p].map((qi) => questionHtml(questions[qi], qi, answerKey, args)).join("");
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
