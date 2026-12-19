import { NextRequest, NextResponse } from "next/server";
import { validateQuestion } from "@/lib/validation";
// POST /api/validate — run full validation pipeline on one candidate question.
// If SYMPY_SERVICE_URL is set, also asks the SymPy service to verify the answer.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (!body.question) return NextResponse.json({ error: "question required" }, { status: 400 });
  const report = validateQuestion(body.question, body.bank ?? []);
  let sympy: unknown = null;
  if (process.env.SYMPY_SERVICE_URL && body.expression) {
    try {
      const r = await fetch(`${process.env.SYMPY_SERVICE_URL}/verify`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expression: body.expression, expected: body.question.answer }),
      });
      sympy = await r.json();
    } catch (e) { sympy = { error: String(e) }; }
  }
  return NextResponse.json({ report, sympy });
}
