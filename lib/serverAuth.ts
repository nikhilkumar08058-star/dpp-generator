import type { NextRequest } from "next/server";

// Server-side teacher check for APIs that return answers/solutions
// (e.g. /api/generate). Browser UI chhupana kaafi nahi — koi seedha API
// bula kar answer key nikaal sakta hai, isliye yahan pakka check hai.
//
// Supabase configured ho to: Authorization: Bearer <access_token> zaroori,
// token se user, phir profiles me role=teacher + status=approved.
// Supabase configured na ho (local demo) to allow — production me env set hai.
export async function requireTeacher(
  req: NextRequest,
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return { ok: true }; // local demo, koi login system nahi
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return { ok: false, status: 401, error: "Login zaroori hai — DPP sirf teacher bana sakta hai." };
  try {
    const userRes = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: anon, Authorization: `Bearer ${token}` },
    });
    if (!userRes.ok) return { ok: false, status: 401, error: "Login phir se karo." };
    const user = await userRes.json();
    const profRes = await fetch(
      `${url}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=role,status`,
      { headers: { apikey: anon, Authorization: `Bearer ${token}` } },
    );
    const rows = profRes.ok ? await profRes.json() : [];
    const p = Array.isArray(rows) ? rows[0] : null;
    if (p?.role === "teacher" && (p?.status ?? "approved") === "approved") return { ok: true };
    return { ok: false, status: 403, error: "DPP banana sirf teacher ke liye hai." };
  } catch {
    return { ok: false, status: 503, error: "Login check nahi ho paya — phir try karo." };
  }
}
