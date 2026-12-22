import { useEffect, useState } from "react";
import type { Question } from "@/lib/types";
import { extractLogoColor, NAVY } from "@/lib/logoColor";
import { mathSegments } from "@/lib/mathText";
import { figureSvg } from "@/lib/figure";
import { stripFigureAnswer } from "@/lib/questionQuality";
import { englishOptions, hasUsableEnglishText, optionsStacked } from "@/lib/mcqOptions";
import { answerKeyHeading, answerKeyLayout, answerText, cleanOptionText, cleanQuestionText, hindiPaperText, effectiveLogoUrl, footerName, headerInstituteName, headerMetrics, headerParts, paperClassName, PAPER_MARGINS, watermarkText, WATERMARK_STYLE, type PaperOptions } from "@/lib/pdf";
// Print-ready paper + separate answer key. Manish template (20 Dec):
// header white, logo naam ke bagal halka, saari jaankari line ke upar,
// chapter ek baar bada, watermark me halka institute naam.
// Header English; sawal teacher ki bhasha me.
// Power upar chhota (2^5 -> 2 ke upar 5), PDF jaisa hi roop preview me.
function MathText({ text }: { text: string }) {
  return <>{mathSegments(text).map((seg, i) => seg.kind === "normal"
    ? <span key={i}>{seg.text}</span>
    : seg.kind === "fraction"
      ? <span key={i} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "middle", textAlign: "center", margin: "0 3px" }}>
          {/* Bhinn ki line ank se chipki thi, upar wala number kata
              lagta tha (Manish photo 22 Dec) — line ke upar-neeche
              pakki jagah, PDF jaisa hi roop preview me. */}
          <span style={{ display: "block", fontSize: "0.75em", lineHeight: 1.2, padding: "0 5px 3px", borderBottom: "1.5px solid #000" }}>{seg.text}</span>
          <span style={{ display: "block", fontSize: "0.75em", lineHeight: 1.2, padding: "2px 5px 0" }}>{seg.den}</span>
        </span>
      : seg.kind === "sup"
        ? <sup key={i} style={{ fontSize: "0.72em" }}>{seg.text}</sup>
        : <sub key={i} style={{ fontSize: "0.72em" }}>{seg.text}</sub>)}</>;
}
export function PrintPaper({ title, questions, answerKey = false, options = {} }: {
  title: string; questions: Question[]; answerKey?: boolean; options?: PaperOptions;
}) {
  const isTest = options.paperType === "test";
  const en = options.language === "en";
  // Logo ka mukhya rang — naam usi rang me; na mile to navy.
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
  // Page ginti set ho to header bhi sikude (pdf.ts headerMetrics).
  const hm = headerMetrics(options);
  const { prominent, small } = headerParts(title, answerKey, options);
  // Answer Key plain paper (Manish 20 Dec): sirf pehchan line, phir
  // MCQ = number + sahi option, subjective = number + jawab.
  // Na sawal, na hal, na logo/watermark/footer sajawat.
  if (answerKey) {
    // Answer Key hamesha ek page (Manish fixed condition): column/font
    // jawab ki sankhya aur lambai se khud adjust — 100 jawab bhi ek page.
    const layout = answerKeyLayout(questions);
    const rows = Math.ceil(questions.length / layout.columns);
    return (
      <div className="print-paper print-area relative mx-auto max-w-3xl rounded-xl border bg-white p-6" style={{ paddingTop: PAPER_MARGINS.top, paddingBottom: PAPER_MARGINS.bottom }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#000" }}>{answerKeyHeading(title, options)}</div>
        <div style={{ height: 1, background: "#999", margin: "8px 0 14px" }} />
        <div style={{ display: "flex", gap: 20, fontSize: layout.font, lineHeight: 1.35 }}>
          {Array.from({ length: layout.columns }, (_, c) => (
            <div key={c} style={{ flex: 1, minWidth: 0 }}>
              {questions.slice(c * rows, (c + 1) * rows).map((q, r) => (
                <p key={q.id} style={{ marginBottom: layout.gap, overflowWrap: "break-word" }}>
                  <strong>{c * rows + r + 1}.</strong> <MathText text={answerText(q, en)} />
                  {isTest && q.marks ? <span style={{ whiteSpace: "nowrap", fontWeight: 700 }}>
                    {" "}[{q.marks} {q.marks === 1 ? "mark" : "marks"}]</span> : null}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="print-paper print-area relative mx-auto max-w-3xl rounded-xl border bg-white p-6" style={{ paddingTop: PAPER_MARGINS.top, paddingBottom: PAPER_MARGINS.bottom }}>
      {/* Watermark: institute naam ka text, ekdum halka (logo nahi). */}
      <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <div style={{ transform: "rotate(-30deg)", fontSize: WATERMARK_STYLE.fontSize, fontWeight: WATERMARK_STYLE.fontWeight, letterSpacing: WATERMARK_STYLE.letterSpacing, color: WATERMARK_STYLE.color, whiteSpace: "nowrap" }}>
          {watermarkText(options)}
        </div>
      </div>
      {/* Saari jaankari header ke upar; line ke neeche seedha sawal. */}
      <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
        {/* Naam bilkul centre: grid 1fr/auto/1fr, logo bagal me
            balanced — logo ke karan naam right nahi khisakta. */}
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,auto) minmax(0,1fr)", alignItems: "center" }}>
          <div style={{ justifySelf: "end", paddingRight: hm.gap, display: "flex" }}>
            {logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt="" style={{ height: hm.logo, width: hm.logo, objectFit: "contain", opacity: 0.20, flex: "none" }} />
            )}
          </div>
          {/* Naam kabhi kata nahi: overflow hidden/ellipsis nahi,
              tang phone screen par naam dusri line me aa jayega
              par poora dikhega, centre me rahega. */}
          <div style={{ overflow: "visible", whiteSpace: "normal", overflowWrap: "break-word", padding: `${hm.namePadTop}px 6px ${hm.namePadBottom}px`, textAlign: "center" }}>
            <span style={{ color: nameColor, fontSize: hm.nameSize, fontWeight: 700, letterSpacing: 0.5, lineHeight: hm.nameLineHeight }}>
              {nameText}
            </span>
          </div>
          <div />
        </div>
        <div style={{ fontSize: hm.prominentSize, fontWeight: 600, color: "#1e3a5f", marginTop: hm.prominentMargin, lineHeight: 1.25 }}>{prominent}</div>
        <p style={{ color: "#334155", fontSize: hm.smallSize, fontWeight: 400, marginTop: hm.smallMargin }}>{small.join(" · ")}</p>
        {isTest && !answerKey && (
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
      {questions.map((q, i) => (
        <div key={q.id} className="print-q" style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
            <p><strong>{i + 1}.</strong> <MathText text={en ? (hasUsableEnglishText(q.textEn) ? cleanQuestionText(q.textEn) : "Question is being translated into English…") : hindiPaperText(cleanQuestionText(q.textHi))} /></p>
            {isTest && q.marks ? <span style={{ whiteSpace: "nowrap", fontWeight: 700 }}>
              [{q.marks} {q.marks === 1 ? "mark" : "marks"}]</span> : null}
          </div>
          {q.figure && <div dangerouslySetInnerHTML={{ __html: figureSvg(stripFigureAnswer(q).figure, en ? "en" : "hi") }} />}
          {q.type === "mcq" && (en ? englishOptions(q) : q.options) && (() => {
            const opts = (en ? englishOptions(q)! : q.options!)
              .map((o) => en ? cleanOptionText(o) : hindiPaperText(cleanOptionText(o)));
            // Lambe options ek ke neeche ek (Manish photo 22 Dec,
            // sawal 6) — preview PDF jaisa hi, har option apni line,
            // line toote to wahi option ke neeche.
            return optionsStacked(opts)
              ? <div className="ml-6">{opts.map((o, j) => (
                  <div key={j} style={{ margin: "2px 0", paddingLeft: 34, textIndent: -34 }}>
                    ({"abcd"[j] ?? j + 1})&nbsp;&nbsp;<MathText text={o} />
                  </div>))}</div>
              : <p className="ml-6">{opts.map((o, j) => <span key={j} className="mr-6">({"abcd"[j] ?? j + 1}) <MathText text={o} /></span>)}</p>;
          })()}
          {q.type === "mcq" && en && !englishOptions(q) && (
            <p className="ml-6">Options are being translated into English…</p>
          )}
        </div>
      ))}
      <div style={{ marginTop: 12, textAlign: "center", fontSize: 11, letterSpacing: 1.5,
        color: "#8fa5c4", fontWeight: 400 }}>
        {/* Preview me page number nahi (Batch 4, Problem 27): PDF
            kitne page ka hoga ye PDF bante hi pata chalta hai.
            Hamesha "Page 1" likhna jhooth tha jab PDF 2-3 page ka
            banta tha. Asli page number PDF me chhapta hai. */}
        {footerName(options)}
      </div>
    </div>
  );
}
