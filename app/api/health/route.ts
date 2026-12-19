import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({
    ok: true, app: "DPP Generator", version: "1.0.0",
    supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    gemini: Boolean(process.env.GEMINI_API_KEY),
    sympy: Boolean(process.env.SYMPY_SERVICE_URL),
    mode: process.env.NEXT_PUBLIC_SUPABASE_URL ? "production" : "demo",
  });
}
