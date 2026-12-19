import type { Question } from "@/lib/types";
import { commonMistake } from "@/lib/mistake";
// Print-ready DPP paper + separate answer key (founder format, DPP_FORMAT.md).
export function PrintPaper({ title, questions, answerKey = false }: {
  title: string; questions: Question[]; answerKey?: boolean;
}) {
  return (
    <div className="print-paper print-area mx-auto max-w-3xl rounded-xl border bg-white p-6">
      <h1>STUDY POINT</h1>
      <h2>AKBARNAGAR</h2>
      <div className="print-rule" />
      <div className="print-title">{answerKey ? "DPP — Answer Key" : `DPP — ${title}`}</div>
      {questions.map((q, i) => (
        <div key={q.id} className="print-q">
          <p><strong>{i + 1}.</strong> {q.textHi}</p>
          {q.type === "mcq" && q.options && (
            <p className="ml-6">{q.options.map((o, j) => <span key={j} className="mr-6">{"(abcd)"[j] ?? j + 1} {o}</span>)}</p>
          )}
          {answerKey && (
            <div className="ml-6 mt-1">
              <p><strong>Answer:</strong> {q.answer}</p>
              <p>{q.solutionHi}</p>
              <p style={{ color: "#8a5a00" }}>{commonMistake(q)}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
