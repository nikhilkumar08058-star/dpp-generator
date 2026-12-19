// Real .pdf download (not the browser print dialog).
// Why render-to-canvas: Devanagari shaping (matras, conjuncts like क्ष/त्र/ज्ञ)
// must be done by the browser text engine. Embedding a Devanagari font with
// pdf-lib/fontkit was tested and breaks shaping (misplaced ि, missing Latin),
// so each A4 page is laid out as HTML, rendered with html2canvas, and placed
// into a jsPDF file. Works the same on phone and desktop; the downloaded
// file is a normal PDF that can be shared on WhatsApp / printed anywhere.
import type { Question } from "./types";
import { commonMistake } from "./mistake";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const PAGE_W = 794; // A4 at 96dpi
const PAGE_H = 1123;
const PAD = 52;
const CONTENT_H = PAGE_H - PAD * 2;

function headerHtml(title: string, answerKey: boolean): string {
  return `
  <div style="text-align:center;">
    <div style="color:#0A2E6E;font-size:34px;font-weight:900;letter-spacing:2px;line-height:1.1;">STUDY POINT</div>
    <div style="color:#B8860B;font-size:15px;font-weight:700;letter-spacing:9px;margin-top:4px;">AKBARNAGAR</div>
    <div style="height:4px;border-radius:2px;background:linear-gradient(to right,#0A2E6E 65%,#FFD93D 65%);margin:12px 0 16px;"></div>
    <div style="color:#0A2E6E;font-size:20px;font-weight:700;margin-bottom:18px;">${answerKey ? "DPP — Answer Key" : `DPP — ${esc(title)}`}</div>
  </div>`;
}

function questionHtml(q: Question, i: number, answerKey: boolean): string {
  const options = q.type === "mcq" && q.options
    ? `<div style="margin:4px 0 0 28px;">${q.options.map((o, j) =>
        `<span style="margin-right:28px;">(${"abcd"[j] ?? j + 1}) ${esc(o)}</span>`).join("")}</div>`
    : "";
  const key = answerKey
    ? `<div style="margin:4px 0 0 28px;"><div><strong>Answer:</strong> ${esc(q.answer)}</div><div>${esc(q.solutionHi)}</div><div style="color:#8a5a00;">${esc(commonMistake(q))}</div></div>`
    : "";
  return `<div style="margin-bottom:18px;"><div><strong>${i + 1}.</strong> ${esc(q.textHi)}</div>${options}${key}</div>`;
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
}, scale: number, quality: number): Promise<DppPdfResult> {
  const { title, questions, filename } = args;
  if (!questions.length) throw new Error("No questions in this DPP — PDF not made.");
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

    // Measure header + each question, then pack whole questions into pages
    // (a question is never cut across two pages).
    const measure = document.createElement("div");
    measure.style.cssText = `width:${PAGE_W - PAD * 2}px;`;
    // overflow:hidden on every block: bina iske sawal ka margin-bottom
    // wrapper se bahar collapse ho jata tha, offsetHeight har sawal ko
    // 18px chhota batata tha, page asal me A4 se lamba ban jata tha aur
    // bachi hui slice PDF me kheench (stretch) jati thi.
    measure.innerHTML =
      `<div data-block="header" style="overflow:hidden;">${headerHtml(title, answerKey)}</div>` +
      questions.map((q, i) => `<div data-block="q" style="overflow:hidden;">${questionHtml(q, i, answerKey)}</div>`).join("");
    stage.appendChild(measure);
    const blocks = Array.from(measure.children) as HTMLElement[];
    const heights = blocks.map((b) => b.offsetHeight);
    const headerH = heights[0] ?? 0;

    const pages: number[][] = []; // question indexes per page
    let current: number[] = [];
    let used = headerH; // first page carries the header
    // 6px safety buffer: rounding/font ka chhota farak page ko A4 se
    // lamba na kare, warna aakhiri sawal kat/stretch hoga.
    const limit = CONTENT_H - 6;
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
      page.innerHTML =
        (p === 0 ? headerHtml(title, answerKey) : "") +
        pages[p].map((qi) => questionHtml(questions[qi], qi, answerKey)).join("");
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
}): Promise<DppPdfResult> {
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
}): Promise<DppPdfResult> {
  const result = await buildDppPdf(args);
  triggerPdfDownload(result);
  return result;
}

export const dppPdfFilename = (title: string, answerKey = false) =>
  `${answerKey ? "DPP-Answer-Key" : "DPP"}-${title.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "Maths"}.pdf`;
