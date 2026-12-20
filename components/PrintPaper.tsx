import type { Question } from "@/lib/types";
import { commonMistake } from "@/lib/mistake";
import type { PaperOptions } from "@/lib/pdf";
// Print-ready paper + separate answer key. DPP header unchanged (founder
// format); Test Paper mode adds marks/time/name header. Header/template
// stays English; question language follows teacher choice.
export function PrintPaper({ title, questions, answerKey = false, options = {} }: {
  title: string; questions: Question[]; answerKey?: boolean; options?: PaperOptions;
}) {
  const isTest = options.paperType === "test";
  const en = options.language === "en";
  return (
    <div className="print-paper print-area relative mx-auto max-w-3xl rounded-xl border bg-white p-6">
      {options.watermark?.trim() && (
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <div style={{ transform: "rotate(-30deg)", fontSize: 54, fontWeight: 900, color: "rgba(10,46,110,0.08)", whiteSpace: "nowrap" }}>
            {options.watermark.trim()}
          </div>
        </div>
      )}
      {options.logoDataUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={options.logoDataUrl} alt="Institute logo" className="mx-auto mb-1 max-h-16 object-contain" />
      )}
      <h1>{options.instituteName?.trim() || "STUDY POINT"}</h1>
      <h2>AKBARNAGAR</h2>
      <div className="print-rule" />
      <div className="print-title">{answerKey ? `${isTest ? "Test Paper" : "DPP"} — Answer Key` : `${isTest ? "Test Paper" : "DPP"} — ${title}`}</div>
      {isTest && !answerKey && (
        <>
          <div className="mb-2 flex justify-between font-bold">
            <span>Maximum Marks: {options.testMarks ?? 50}</span>
            <span>Time: {options.testMinutes ?? 60} minutes</span>
          </div>
          <p className="mb-4">Name: ______________________ &nbsp;&nbsp; Class: ______ &nbsp;&nbsp; Roll No.: ______</p>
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
