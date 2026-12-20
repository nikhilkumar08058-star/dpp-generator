import type { Question } from "@/lib/types";
import { commonMistake } from "@/lib/mistake";
import type { PaperOptions } from "@/lib/pdf";
// Print-ready paper + separate answer key. Saaf header: ek line institute
// naam, neeche chhoti Class/Chapter/Level line, logo chhota kone me,
// watermark halka peeche. Header English; sawal teacher ki bhasha me.
export function PrintPaper({ title, questions, answerKey = false, options = {} }: {
  title: string; questions: Question[]; answerKey?: boolean; options?: PaperOptions;
}) {
  const isTest = options.paperType === "test";
  const en = options.language === "en";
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
          style={{ position: "absolute", left: 16, top: 16, height: 44, maxWidth: 88, objectFit: "contain" }} />
      )}
      <div style={{ textAlign: "center", padding: "0 92px" }}>
        <span style={{ color: "#0A2E6E", fontSize: 28, fontWeight: 900, letterSpacing: 2, whiteSpace: "nowrap" }}>
          {options.instituteName?.trim() || "STUDY POINT"}
        </span>
        {!options.instituteName?.trim() && (
          <span style={{ color: "#B8860B", fontSize: 13, fontWeight: 800, letterSpacing: 4 }}> AKBARNAGAR</span>
        )}
      </div>
      <div className="print-rule" style={{ margin: "8px 0 10px" }} />
      <p className="mb-3 text-center" style={{ color: "#334155", fontSize: 14, fontWeight: 700 }}>
        {[answerKey ? `${isTest ? "Test Paper" : "DPP"} — Answer Key` : isTest ? "Test Paper" : "DPP",
          options.classNo ? `Class ${options.classNo}` : "", "Maths",
          options.chapterLabel ? `Chapter: ${options.chapterLabel}` : title,
          options.levelLabel ? `Level: ${options.levelLabel}` : "",
          `${questions.length} Questions`].filter(Boolean).join(" · ")}
      </p>
      {isTest && !answerKey && (
        <>
          <div className="mb-2 flex justify-between font-bold">
            <span>Maximum Marks: {options.testMarks ?? 50}</span>
            <span>Time: {options.testMinutes ?? 60} minutes</span>
          </div>
          <p className="mb-4">Name: ______________________ &nbsp;&nbsp; Class: {options.classNo ?? "______"} &nbsp;&nbsp; Roll No.: ______</p>
        </>
      )}
      {questions.map((q, i) => (
        <div key={q.id} className="print-q">
          <p><strong>{i + 1}.</strong> {en && q.textEn ? q.textEn : q.textHi}</p>
          {q.type === "mcq" && q.options && (
            <p className="ml-6">{q.options.map((o, j) => <span key={j} className="mr-6">{"(abcd)"[j] ?? j + 1} {o}</span>)}</p>
          )}
          {answerKey && (
            <div className="ml-6 mt-1">
              <p><strong>Answer:</strong> {q.answer}</p>
              <p>{en && q.solutionEn ? q.solutionEn : q.solutionHi}</p>
              <p style={{ color: "#8a5a00" }}>{commonMistake(q)}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
