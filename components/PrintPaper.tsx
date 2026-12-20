import { useEffect, useState } from "react";
import type { Question } from "@/lib/types";
import { extractLogoColor, NAVY } from "@/lib/logoColor";
import { answerKeyHeading, answerKeyLayout, answerText, effectiveLogoUrl, footerName, headerInstituteName, headerParts, watermarkText, type PaperOptions } from "@/lib/pdf";
// Print-ready paper + separate answer key. Manish template (20 Dec):
// header white, logo naam ke bagal halka, saari jaankari line ke upar,
// chapter ek baar bada, watermark me halka institute naam.
// Header English; sawal teacher ki bhasha me.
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
  const nameSize = nameText.length > 30 ? 20 : nameText.length > 22 ? 23 : 27;
  const { prominent, small } = headerParts(title, answerKey,
    { ...options, questionCount: questions.length });
  // Answer Key plain paper (Manish 20 Dec): sirf pehchan line, phir
  // MCQ = number + sahi option, subjective = number + jawab.
  // Na sawal, na hal, na logo/watermark/footer sajawat.
  if (answerKey) {
    // Answer Key hamesha ek page (Manish fixed condition): column/font
    // jawab ki sankhya aur lambai se khud adjust — 100 jawab bhi ek page.
    const layout = answerKeyLayout(questions);
    const rows = Math.ceil(questions.length / layout.columns);
    return (
      <div className="print-paper print-area relative mx-auto max-w-3xl rounded-xl border bg-white p-6">
        <div style={{ fontSize: 16, fontWeight: 700, color: "#000" }}>{answerKeyHeading(title, options)}</div>
        <div style={{ height: 1, background: "#999", margin: "8px 0 14px" }} />
        <div style={{ display: "flex", gap: 20, fontSize: layout.font, lineHeight: 1.35 }}>
          {Array.from({ length: layout.columns }, (_, c) => (
            <div key={c} style={{ flex: 1, minWidth: 0 }}>
              {questions.slice(c * rows, (c + 1) * rows).map((q, r) => (
                <p key={q.id} style={{ marginBottom: layout.gap, overflowWrap: "break-word" }}>
                  <strong>{c * rows + r + 1}.</strong> {answerText(q)}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="print-paper print-area relative mx-auto max-w-3xl rounded-xl border bg-white p-6">
      {/* Watermark: institute naam ka text, ekdum halka (logo nahi). */}
      <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <div style={{ transform: "rotate(-30deg)", fontSize: 52, fontWeight: 900, letterSpacing: 2, color: "rgba(30,64,120,0.055)", whiteSpace: "nowrap" }}>
          {watermarkText(options)}
        </div>
      </div>
      {/* Saari jaankari header ke upar; line ke neeche seedha sawal. */}
      <div style={{ textAlign: "center", background: "#ffffff" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
          {logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="" style={{ height: 54, width: 54, objectFit: "contain", opacity: 0.20, flex: "none" }} />
          )}
          <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", padding: "2px 0" }}>
            <span style={{ color: nameColor, fontSize: nameSize, fontWeight: 700, letterSpacing: 1, lineHeight: 1.3 }}>
              {nameText}
            </span>
          </div>
        </div>
        <div style={{ fontSize: 17, fontWeight: 600, color: "#1e3a5f", marginTop: 6, lineHeight: 1.25 }}>{prominent}</div>
        <p style={{ color: "#334155", fontSize: 14, fontWeight: 600, marginTop: 4 }}>{small.join(" · ")}</p>
        {isTest && !answerKey && (
          <>
            <div className="mt-2 flex justify-between font-bold">
              <span>Maximum Marks: {options.testMarks ?? ""}</span>
              <span>Time: {options.testMinutes ?? ""} minutes</span>
            </div>
            <p className="mt-1 text-left">Name: ______________________ &nbsp;&nbsp; Class: {options.classNo ?? "______"} &nbsp;&nbsp; Roll No.: ______</p>
          </>
        )}
        <div className="print-rule" style={{ margin: "10px 0 16px", height: 1, background: "rgba(47,111,208,0.25)" }} />
      </div>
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
        </div>
      ))}
      <div style={{ marginTop: 28, textAlign: "center", fontSize: 11, letterSpacing: 1.5,
        color: "rgba(30,64,120,0.22)", fontWeight: 400 }}>
        {footerName(options)} &nbsp;·&nbsp; Page 1
      </div>
    </div>
  );
}
