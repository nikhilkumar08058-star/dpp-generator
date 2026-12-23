import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Question } from "@/lib/types";
import { extractLogoColor, NAVY } from "@/lib/logoColor";
import { mathSegments } from "@/lib/mathText";
import { applyFigureRule, figureSvg } from "@/lib/figure";
import { stripFigureAnswer } from "@/lib/questionQuality";
import { englishOptions, hasUsableEnglishText, optionsStacked } from "@/lib/mcqOptions";
import { answerKeyCandidates, answerKeyGridHtml, answerKeyHeading, answerKeyLayout, answerText, cleanOptionText, cleanQuestionText, hindiPaperText, effectiveLogoUrl, footerName, headerInstituteName, headerMetrics, headerParts, paperClassName, DEFAULT_LAYOUT, PAGE_SIZE, paginateHeights, effectivePageCount, layoutCandidates, layoutScore, balancedLayoutCandidates, balancedLayoutScore, headerHtml, questionHtml, watermarkText, WATERMARK_STYLE, type PaperLayout, type PaperOptions } from "@/lib/pdf";
// Preview PDF jaisa (Batch B point 15): A4 sheet par wahi page
// tootna dikhe jo PDF me hoga. Naap PDF wale HTML se hota hai
// (headerHtml/questionHtml), page baantna bhi wahi shared logic
// (paginateHeights) — preview aur PDF alag nahi ho sakte.
// Header English; sawal teacher ki bhasha me.
function MathText({ text }: { text: string }) {
  return <>{mathSegments(text).map((seg, i) => seg.kind === "normal"
    ? <span key={i}>{seg.text}</span>
    : seg.kind === "fraction"
      ? <span key={i} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "middle", textAlign: "center", margin: "0 3px" }}>
          <span style={{ display: "block", fontSize: "0.75em", lineHeight: 1.2, padding: "0 5px 3px", borderBottom: "1.5px solid #000" }}>{seg.text}</span>
          <span style={{ display: "block", fontSize: "0.75em", lineHeight: 1.2, padding: "2px 5px 0" }}>{seg.den}</span>
        </span>
      : seg.kind === "sup"
        ? <sup key={i} style={{ fontSize: "0.72em" }}>{seg.text}</sup>
        : <sub key={i} style={{ fontSize: "0.72em" }}>{seg.text}</sub>)}</>;
}

// PDF jaisa naap: chhupe div me wahi HTML jo PDF banata hai,
// wahi font/chaudai — unchai bilkul PDF wali milegi.
function measurePaper(
  title: string, questions: Question[], answerKey: boolean,
  options: PaperOptions,
): { layout: PaperLayout; pages: number[][] } {
  const stage = document.createElement("div");
  stage.style.cssText =
    `position:fixed;left:-10000px;top:0;width:${PAGE_SIZE.w}px;background:#fff;color:#000;` +
    `font-family:'Noto Sans Devanagari','Nirmala UI',system-ui,sans-serif;`;
  document.body.appendChild(stage);
  try {
    const measure = document.createElement("div");
    measure.style.cssText = `width:${PAGE_SIZE.w - PAGE_SIZE.pad * 2}px;`;
    stage.appendChild(measure);
    const headerCache = new Map<number, number>();
    const questionCache = new Map<string, number[]>();
    const tryLayout = (layout: PaperLayout) => {
      stage.style.fontSize = `${layout.font}px`;
      stage.style.lineHeight = String(layout.lh);
      let headerH = headerCache.get(layout.headerScale);
      if (headerH === undefined) {
        measure.innerHTML =
          `<div style="overflow:hidden;">${headerHtml(title, answerKey, { ...options, headerScale: layout.headerScale })}</div>`;
        headerH = (measure.children[0] as HTMLElement)?.offsetHeight ?? 0;
        headerCache.set(layout.headerScale, headerH);
      }
      const qKey = `${layout.font}|${layout.lh}`;
      let qContent = questionCache.get(qKey);
      if (!qContent) {
        measure.innerHTML = questions.map((q, i) =>
          `<div style="overflow:hidden;">${questionHtml(q, i, answerKey, { ...options, questionGap: 0 })}</div>`).join("");
        qContent = (Array.from(measure.children) as HTMLElement[])
          .map((b) => b.offsetHeight);
        questionCache.set(qKey, qContent);
      }
      const qHeights = qContent.map((h) => h + layout.gap);
      const pages = paginateHeights(headerH, qHeights);
      const effective = effectivePageCount(pages, headerH, qHeights);
      return { layout, pages, effective, headerH, qHeights };
    };
    const target = !answerKey && options.targetPages
      ? Math.round(options.targetPages) : 0;
    if (target > 0) {
      const all = layoutCandidates().map(tryLayout);
      const exact = all.filter((c) => c.effective === target)
        .sort((a, b) => layoutScore(a.layout) - layoutScore(b.layout));
      if (exact.length) return exact[0];
      // Exact fit na mile to PDF bhi wahi kahega; preview me sabse
      // paas wala layout dikhao taaki teacher ko page tootna dikhe.
      all.sort((a, b) =>
        Math.abs(a.effective - target) - Math.abs(b.effective - target)
        || layoutScore(a.layout) - layoutScore(b.layout));
      return all[0];
    }
    // Preview bhi PDF wala balanced layout (23 Dec): aakhiri
    // page aadha khaali na dikhe, page tootna PDF jaisa hi rahe.
    const base = tryLayout(DEFAULT_LAYOUT);
    const cands = balancedLayoutCandidates().map(tryLayout)
      .filter((c) => c.effective <= base.effective);
    cands.sort((a, b) =>
      balancedLayoutScore(a.pages, a.headerH, a.qHeights, a.layout)
      - balancedLayoutScore(b.pages, b.headerH, b.qHeights, b.layout));
    return cands[0] ?? base;
  } finally {
    stage.remove();
  }
}

export function PrintPaper({ title, questions, answerKey = false, options = {} }: {
  title: string; questions: Question[]; answerKey?: boolean; options?: PaperOptions;
}) {
  const isTest = options.paperType === "test";
  const en = options.language === "en";
  const [logoColor, setLogoColor] = useState<string | null>(null);
  const logoUrl = effectiveLogoUrl(options);
  useEffect(() => {
    let live = true;
    if (logoUrl) {
      extractLogoColor(logoUrl).then((c) => { if (live) setLogoColor(c); });
    } else setLogoColor(null);
    return () => { live = false; };
  }, [logoUrl]);
  const nameColor = options.instituteColor || logoColor || NAVY;
  const nameText = headerInstituteName(options);
  const { prominent, small } = headerParts(title, answerKey, options);

  // Container chaudai se sheet scale (phone par chhota, bada
  // screen par poora A4).
  const wrapRef = useRef<HTMLDivElement>(null);
  const [wrapW, setWrapW] = useState(0);
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setWrapW(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = wrapW > 0 ? Math.min(1, wrapW / PAGE_SIZE.w) : 0.5;

  // Page baantna PDF wale naap se. Sawal/options badlein tabhi
  // dobara naapo.
  const measureKey = useMemo(() => JSON.stringify([
    title, answerKey, options.language, options.paperType,
    options.targetPages, options.testMarks, options.testMinutes,
    options.paperDate, options.instituteName, options.className,
    options.chapterLabel, options.paperNumber, options.sessionName,
    questions.map((q) => [q.id, q.textHi, q.textEn, q.type, q.marks,
      q.options?.join("|"), q.figure?.kind]),
  ]), [title, answerKey, options, questions]);
  const [measured, setMeasured] = useState<{
    layout: PaperLayout; pages: number[][];
  } | null>(null);
  useLayoutEffect(() => {
    if (answerKey || !questions.length) { setMeasured(null); return; }
    let live = true;
    const run = () => {
      if (!live) return;
      try {
        setMeasured(measurePaper(title, questions, answerKey,
          { ...options, instituteColor: nameColor }));
      } catch { setMeasured(null); }
    };
    // Font load hone ke baad naapo, warna unchai galat milegi.
    if (document.fonts?.ready) document.fonts.ready.then(run);
    else run();
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measureKey, nameColor]);

  // Answer Key preview asal naap se (Batch B point 11): pehle
  // sirf andaza (estimate) tha, lambe jawab sheet ke neeche kat
  // jate the — PDF sahi tha kyunki woh DOM naap kar scale karta
  // hai. Ab preview bhi wahi naap/scale karega, jawab katega nahi.
  const [akMeasured, setAkMeasured] = useState<{
    layout: { columns: number; font: number; gap: number }; scale: number;
  } | null>(null);
  useLayoutEffect(() => {
    if (!answerKey || !questions.length) { setAkMeasured(null); return; }
    let live = true;
    const run = () => {
      if (!live) return;
      try {
        const stage = document.createElement("div");
        stage.style.cssText =
          `position:fixed;left:-10000px;top:0;width:${PAGE_SIZE.w - PAGE_SIZE.pad * 2}px;` +
          `background:#fff;color:#000;font-family:'Noto Sans Devanagari','Nirmala UI',system-ui,sans-serif;`;
        document.body.appendChild(stage);
        try {
          stage.innerHTML = headerHtml(title, true, options);
          const headerH = stage.offsetHeight;
          const avail = PAGE_SIZE.contentLimit - headerH;
          let picked: { columns: number; font: number; gap: number } | null = null;
          let smallest: { layout: { columns: number; font: number; gap: number }; h: number } | null = null;
          for (const cand of answerKeyCandidates()) {
            stage.innerHTML = answerKeyGridHtml(questions, cand, en, isTest);
            const h = stage.offsetHeight;
            if (!smallest || h < smallest.h) smallest = { layout: cand, h };
            if (h <= avail) { picked = cand; break; }
          }
          const chosen = picked ?? smallest!.layout;
          const akScale = !picked && smallest!.h > avail
            ? avail / smallest!.h : 1;
          if (live) setAkMeasured({ layout: chosen, scale: akScale });
        } finally { stage.remove(); }
      } catch { if (live) setAkMeasured(null); }
    };
    if (document.fonts?.ready) document.fonts.ready.then(run);
    else run();
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measureKey]);

  const layout = measured?.layout ?? DEFAULT_LAYOUT;
  const pages = measured?.pages
    ?? [questions.map((_, i) => i)];
  const hm = headerMetrics({ ...options, headerScale: layout.headerScale });

  const headerBlock = (
    <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,auto) minmax(0,1fr)", alignItems: "center" }}>
        <div style={{ justifySelf: "end", paddingRight: hm.gap, display: "flex" }}>
          {logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="" style={{ height: hm.logo, width: hm.logo, objectFit: "contain", opacity: 0.20, flex: "none" }} />
          )}
        </div>
        <div style={{ overflow: "visible", whiteSpace: "normal", overflowWrap: "break-word", padding: `${hm.namePadTop}px 6px ${hm.namePadBottom}px`, textAlign: "center" }}>
          <span style={{ color: nameColor, fontSize: hm.nameSize, fontWeight: 700, letterSpacing: 0.5, lineHeight: hm.nameLineHeight }}>
            {nameText}
          </span>
        </div>
        <div />
      </div>
      <div style={{ fontSize: hm.prominentSize, fontWeight: 600, color: "#1e3a5f", marginTop: hm.prominentMargin, lineHeight: 1.25 }}>{prominent}</div>
      <p style={{ color: "#334155", fontSize: hm.smallSize, fontWeight: 400, marginTop: hm.smallMargin }}>{small.join(" · ")}</p>
      {isTest && (
        <>
          <div className="flex justify-between font-bold" style={{ marginTop: hm.metaMargin, fontSize: hm.metaSize }}>
            <span>Maximum Marks: {options.testMarks ?? ""}</span>
            <span>Time: {options.testMinutes ?? ""} minutes</span>
          </div>
          <p className="text-left" style={{ marginTop: Math.max(2, hm.metaMargin - 2), fontSize: hm.metaSize }}>Name: ______________________ &nbsp;&nbsp; Class: {paperClassName(options) || "______"} &nbsp;&nbsp; Roll No.: ______</p>
        </>
      )}
      <div className="print-rule" style={{ margin: `${hm.ruleMarginTop}px 0 ${hm.ruleMarginBottom}px`, height: 1, background: "rgba(47,111,208,0.25)" }} />
    </div>
  );

  const questionBlock = (rawQ: Question, i: number) => {
    // Aakhiri darwaza (Manish 22 Dec raat, sawal 18): purana bank/
    // History sawal ho tab bhi bina-zaroorat figure preview me
    // nahi dikhegi, "आकृति में" wali baat bhi saaf hogi.
    const q = applyFigureRule(stripFigureAnswer(rawQ));
    return (
    <div key={q.id} className="print-q" style={{ position: "relative", zIndex: 1, breakInside: "avoid", pageBreakInside: "avoid", marginBottom: layout.gap }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
        <p><strong>{i + 1}.</strong> <MathText text={en ? (hasUsableEnglishText(q.textEn) ? cleanQuestionText(q.textEn) : "Question is being translated into English…") : hindiPaperText(cleanQuestionText(q.textHi))} /></p>
        {isTest && q.marks ? <span style={{ whiteSpace: "nowrap", fontWeight: 700 }}>
          [{q.marks} {q.marks === 1 ? "mark" : "marks"}]</span> : null}
      </div>
      {q.figure && <div dangerouslySetInnerHTML={{ __html: figureSvg(q.figure, en ? "en" : "hi") }} />}
      {q.type === "mcq" && (en ? englishOptions(q) : q.options) && (() => {
        const opts = (en ? englishOptions(q)! : q.options!)
          .map((o) => en ? cleanOptionText(o) : hindiPaperText(cleanOptionText(o)));
        return optionsStacked(opts)
          ? <div className="ml-6" style={{ marginTop: 4 }}>{opts.map((o, j) => (
              <div key={j} style={{ margin: "2px 0", paddingLeft: 34, textIndent: -34 }}>
                ({"abcd"[j] ?? j + 1})&nbsp;&nbsp;<MathText text={o} />
              </div>))}</div>
          : <p className="ml-6" style={{ marginTop: 4 }}>{opts.map((o, j) => <span key={j} className="mr-6">({"abcd"[j] ?? j + 1}) <MathText text={o} /></span>)}</p>;
      })()}
      {q.type === "mcq" && en && !englishOptions(q) && (
        <p className="ml-6">Options are being translated into English…</p>
      )}
    </div>
    );
  };

  // Answer Key hamesha ek A4 page.
  if (answerKey) {
    const akLayout = akMeasured?.layout ?? answerKeyLayout(questions, en, isTest);
    const akScale = akMeasured?.scale ?? 1;
    const rows = Math.ceil(questions.length / akLayout.columns);
    return (
      <div ref={wrapRef}>
        <Sheet scale={scale}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#000" }}>{answerKeyHeading(title, options)}</div>
          <div style={{ height: 1, background: "#999", margin: "8px 0 14px" }} />
          <div style={{ display: "flex", gap: 20, fontSize: akLayout.font, lineHeight: 1.35,
            ...(akScale < 1 ? { transform: `scale(${akScale})`,
              transformOrigin: "top left", width: `${100 / akScale}%` } : {}) }}>
            {Array.from({ length: akLayout.columns }, (_, c) => (
              <div key={c} style={{ flex: 1, minWidth: 0 }}>
                {questions.slice(c * rows, (c + 1) * rows).map((q, r) => (
                  <p key={q.id} style={{ marginBottom: akLayout.gap, overflowWrap: "break-word" }}>
                    <strong>{c * rows + r + 1}.</strong> <MathText text={answerText(q, en)} />
                    {isTest && q.marks ? <span style={{ whiteSpace: "nowrap", fontWeight: 700 }}>
                      {" "}[{q.marks} {q.marks === 1 ? "mark" : "marks"}]</span> : null}
                  </p>
                ))}
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: PAGE_SIZE.pad, right: PAGE_SIZE.pad, bottom: PAGE_SIZE.footerBottom, textAlign: "right", fontSize: 11, color: "#888" }}>1</div>
        </Sheet>
      </div>
    );
  }

  return (
    <div ref={wrapRef}>
      {pages.map((pageQs, p) => (
        <Sheet key={p} scale={scale}>
          <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
            <div style={{ transform: "rotate(-30deg)", fontSize: WATERMARK_STYLE.fontSize, fontWeight: WATERMARK_STYLE.fontWeight, letterSpacing: WATERMARK_STYLE.letterSpacing, color: WATERMARK_STYLE.color, whiteSpace: "nowrap" }}>
              {watermarkText(options)}
            </div>
          </div>
          <div style={{ fontSize: layout.font, lineHeight: layout.lh, position: "relative" }}>
            {p === 0 && headerBlock}
            {pageQs.map((qi) => questionBlock(questions[qi], qi))}
          </div>
          {/* Footer PDF jaisa: naam beech me, Page N dayein. */}
          <div style={{ position: "absolute", left: PAGE_SIZE.pad, right: PAGE_SIZE.pad, bottom: PAGE_SIZE.footerBottom, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, letterSpacing: 1.5, color: "#8fa5c4", fontWeight: 400 }}>
            <span style={{ flex: 1 }} />
            <span>{footerName(options)}</span>
            <span style={{ flex: 1, textAlign: "right" }}>Page {p + 1}</span>
          </div>
        </Sheet>
      ))}
      {measured && pages.length > 1 && (
        <p style={{ textAlign: "center", fontSize: 13, color: "#475569", marginTop: 4 }}>
          {options.uiLang === "en"
            ? `The PDF will have ${pages.length} pages in all — the preview shows the same page breaks.`
            : `PDF ke kul ${pages.length} page honge — preview me wahi page tootna dikh raha hai.`}
        </p>
      )}
    </div>
  );
}

// Ek A4 sheet: asal naap 794x1123, container ke hisaab se scale.
function Sheet({ scale, children }: {
  scale: number; children: React.ReactNode;
}) {
  return (
    <div style={{
      width: PAGE_SIZE.w * scale, height: PAGE_SIZE.h * scale,
      margin: "0 auto 16px", position: "relative",
    }}>
      <div className="print-paper print-area" style={{
        width: PAGE_SIZE.w, height: PAGE_SIZE.h,
        transform: `scale(${scale})`, transformOrigin: "top left",
        position: "absolute", left: 0, top: 0,
        background: "#fff", color: "#000", overflow: "hidden",
        border: "1px solid #e2e8f0", borderRadius: 6,
        padding: `${PAGE_SIZE.padTop}px ${PAGE_SIZE.pad}px ${PAGE_SIZE.padBottom}px`,
        boxSizing: "border-box",
        fontFamily: "'Noto Sans Devanagari','Nirmala UI',system-ui,sans-serif",
        fontSize: 17, lineHeight: 1.65,
      }}>
        {children}
      </div>
    </div>
  );
}
