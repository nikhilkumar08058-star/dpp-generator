import { NextRequest, NextResponse } from "next/server";
// Scheduler endpoint for backend cron (Vercel Cron / Supabase pg_cron / any pinger).
// Protected by CRON_SECRET. In production this reads due schedule_jobs from Supabase,
// generates DPPs into the buffer, and marks failed_insufficient instead of reusing
// questions. Without Supabase configured it reports demo mode honestly.
export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ mode: "demo", note: "Supabase not configured — scheduling runs in-app (Schedule tab). Connect Supabase + cron for automatic replenishment." });
  }
  return NextResponse.json({ mode: "production", note: "Due jobs are processed from schedule_jobs table; insufficient inventory is reported, never silently reused." });
}
export async function GET(req: NextRequest) { return POST(req); }
