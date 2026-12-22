import { NextResponse } from "next/server";
import { APP_VERSION } from "@/lib/version";

// Hamesha taaza jawab: phone par atka purana page isse version mila kar
// pehchanta hai ki naya roop aa gaya hai, aur khud taaza khul jata hai.
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      ok: true, app: "DPP Generator", version: APP_VERSION,
      supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
      gemini: Boolean(process.env.GEMINI_API_KEY),
      sympy: Boolean(process.env.SYMPY_SERVICE_URL),
      mode: process.env.NEXT_PUBLIC_SUPABASE_URL ? "production" : "demo",
    },
    { headers: { "Cache-Control": "no-store, must-revalidate" } },
  );
}
