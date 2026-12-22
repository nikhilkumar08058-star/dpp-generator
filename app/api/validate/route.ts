import { NextRequest, NextResponse } from "next/server";
import { validateQuestion } from "@/lib/validation";
import { fetchWithTimeout } from "@/lib/aiGuard";
// POST /api/validate — run full validation pipeline on one candidate question.
// If SYMPY_SERVICE_URL is set, also asks the SymPy service to verify the answer.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const q = body.question;
  if (!q || typeof q.textHi !== "string" || typeof q.answer !== "string"
      || typeof q.solutionHi !== "string" || typeof q.topicId !== "string"
      || typeof q.chapterId !== "string")
    return NextResponse.json({ error: "question with textHi, answer, solutionHi, topicId, chapterId required" }, { status: 400 });
  const report = validateQuestion(
    { layer: "bihar_board", type: "solve", ...q },
    Array.isArray(body.bank) ? body.bank : []);
  let sympy: unknown = null;
  if (process.env.SYMPY_SERVICE_URL && body.expression) {
    try {
      const r = await fetchWithTimeout(`${process.env.SYMPY_SERVICE_URL}/verify`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expression: body.expression, expected: body.question.answer }),
      }, 10_000);
      sympy = await r.json();
    } catch (e) { sympy = { error: String(e) }; }
  }
  return NextResponse.json({ report, sympy });
}
