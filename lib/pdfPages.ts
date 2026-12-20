// PDF upload (Manish order 20 Dec 2026 — "ye sabse zaroori hai"):
// Teacher poore chapter/topic ka PDF de, AI use padh kar hybrid niyam se
// sawal bank me jode. PDF ke page yahi browser me photo (JPEG) me badle
// jate hain — scanned PDF bhi chalega, bada PDF bhi server ki body
// seema me atke nahi, aur page photo feedback bucket me team tak bhi
// ja sakte hain (AI fail ho to team wahi dekh kar sawal jodegi).

export const PDF_MAX_PAGES = 20;
export const PDF_MAX_BYTES = 25 * 1024 * 1024; // 25 MB

export interface PdfPages {
  pageCount: number; // PDF me kul page
  dataUrls: string[]; // pehle PDF_MAX_PAGES page ki photo
  blobs: Blob[];
  truncated: boolean; // page seema se zyada the
}

export async function renderPdfPages(file: File): Promise<PdfPages> {
  const pdfjs = await import("pdfjs-dist");
  // Worker CDN se (bundler me daalne par build bigadta hai; PDF bhejne
  // ke liye internet chahiye hi, isliye ye raasta sahi hai).
  pdfjs.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.2.67/pdf.worker.min.mjs";
  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  const pageCount = doc.numPages;
  const take = Math.min(pageCount, PDF_MAX_PAGES);
  const dataUrls: string[] = [];
  const blobs: Blob[] = [];
  for (let i = 1; i <= take; i++) {
    const page = await doc.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const scale = Math.min(2, 1100 / base.width);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const cx = canvas.getContext("2d");
    if (!cx) throw new Error("canvas nahi mila");
    cx.fillStyle = "#FFFFFF";
    cx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: cx, viewport }).promise;
    dataUrls.push(canvas.toDataURL("image/jpeg", 0.78));
    blobs.push(await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("page photo bani nahi"))),
        "image/jpeg", 0.78)));
  }
  await doc.destroy();
  return { pageCount, dataUrls, blobs, truncated: pageCount > PDF_MAX_PAGES };
}
