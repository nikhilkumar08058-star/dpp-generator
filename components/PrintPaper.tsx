import { useEffect, useState } from "react";
import type { Question } from "@/lib/types";
import { extractLogoColor, NAVY } from "@/lib/logoColor";
import { commonMistake } from "@/lib/mistake";
import { formatPaperDate, paperNumberLabel, type PaperOptions } from "@/lib/pdf";
// Print-ready paper + separate answer key. Saaf header: upar bada
// institute naam (rang logo ke mukhya rang se), neeche chhoti
// Class/Chapter/Level line, logo bada kone me, watermark halka peeche.
// Header English; sawal teacher ki bhasha me.
export function PrintPaper({ title, questions, answerKey = false, options = {} }: {
  title: string; questions: Question[]; answerKey?: boolean; options?: PaperOptions;
}) {
  const isTest = options.paperType === "test";
  const en = options.language === "en";
  // Logo ka mukhya rang — naam usi rang me; na mile to navy.
  const [logoColor, setLogoColor] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    if (options.logoDataUrl) {
      extractLogoColor(options.logoDataUrl).then((c) => { if (live) setLogoColor(c); });
    } else setLogoColor(null);
    return () => { live = false; };
  }, [options.logoDataUrl]);
  const nameColor = options.instituteColor || logoColor || NAVY;
  const nameText = options.instituteName?.trim() || "STUDY POINT";
  const nameSize = nameText.length > 30 ? 23 : nameText.length > 22 ? 27 : 34;
  return (
    <div className="print-paper print-area relative mx-auto max-w-3xl rounded-xl border bg-white p-6">
      {options.watermark?.trim() && (
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <div style={{ transform: "rotate(-30deg)", fontSize: 48, fontWeight: 900, color: "rgba(10,46,110,0.06)", whiteSpace: "nowrap" }}>
            {options.watermark.trim()}
          </div>
        </div>
      )}
      {options.logoDataUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={options.logoDataUrl} alt="Institute logo"
          style={{ position: "absolute", left: 16, top: 16, height: 72, maxWidth: 132, objectFit: "contain" }} />
      )}
      <div style={{ textAlign: "center", minHeight: options.logoDataUrl ? 78 : undefined,
        padding: options.logoDataUrl ? "6px 140px 20px" : "6px 0 2px",
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        <span style={{ color: nameColor, fontSize: nameSize, fontWeight: 900, letterSpacing: 2, lineHeight: 1.3 }}>
          {nameText}
        </span>
        {!options.instituteName?.trim() && (
          <span style={{ color: logoColor || options.instituteColor || "#B8860B", fontSize: 14, fontWeight: 800, letterSpacing: 4 }}> AKBARNAGAR</span>
        )}
      </div>
      <div className="print-rule" style={{ margin: "8px 0 10px",
        background: `linear-gradient(to right, ${nameColor} 65%, #FFD93D 65%)` }} />
      <p className="mb-3 text-center" style={{ color: "#334155", fontSize: 14, fontWeight: 700 }}>
        {[paperNumberLabel(options, answerKey),
          options.sessionName?.trim() ? `Session: ${options.sessionName.trim()}` : "",
          options.classNo ? `Class ${options.classNo}` : "", "Subject: Maths",
          options.chapterLabel ? `Chapter: ${options.chapterLabel}` : title,
          options.levelLabel ? `Level: ${options.levelLabel}` : "",
          `${questions.length} Questions`,
          formatPaperDate(options.paperDate) ? `Date: ${formatPaperDate(options.paperDate)}` : ""].filter(Boolean).join(" · ")}
      </p>
      {isTest && !answerKey && (
        <>
          <div className="mb-2 flex justify-between font-bold">
            <span>Maximum Marks: {options.testMarks ?? ""}</span>
            {formatPaperDate(options.paperDate) && <span>Date: {formatPaperDate(options.paperDate)}</span>}
            <span>Time: {options.testMinutes ?? ""} minutes</span>
          </div>
          <p className="mb-4">Name: ______________________ &nbsp;&nbsp; Class: {options.classNo ?? "______"} &nbsp;&nbsp; Roll No.: ______</p>
        </>
      )}
      {questions.map((q, i) => (
        <div key={q.id} className="print-q">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
            <p><strong>{i + 1}.</strong> {en && q.textEn ? q.textEn : q.textHi}</p>
            {isTest && q.marks ? <span style={{ whiteSpace: "nowrap", fontWeight: 700 }}>
              [{q.marks} {q.marks === 1 ? "mark" : "marks"}]</span> : null}
          </div>
          {q.type === "mcq" && q.options && (
            <p className="ml-6">{q.options.map((o, j) => <span key={j} className="mr-6">{"(abcd)"[j] ?? j + 1} {o}</span>)}</p>
          )}
          {answerKey && (
            <div className="ml-6 mt-1">
              <p><strong>Answer:{q.type === "mcq" && q.options && q.options.indexOf(q.answer) >= 0
                ? ` (${"abcd"[q.options.indexOf(q.answer)]})` : ""}</strong> {q.answer}</p>
              <p>{en && q.solutionEn ? q.solutionEn : q.solutionHi}</p>
              <p style={{ color: "#8a5a00" }}>{commonMistake(q)}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
