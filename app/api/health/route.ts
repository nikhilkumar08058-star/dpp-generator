import { NextResponse } from "next/server";
import { APP_VERSION } from "@/lib/version";
import { geminiModels } from "@/lib/geminiModels";
import { checkAiRateLimit, clientIp, fetchWithTimeout } from "@/lib/aiGuard";

// Hamesha taaza jawab: phone par atka purana page isse version mila kar
// pehchanta hai ki naya roop aa gaya hai, aur khud taaza khul jata hai.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// AI jaanch ka jawab 5 minute yaad rakho, taaki baar-baar kholne par
// free limit na kharch ho. Key kabhi jawab me nahi jati — sirf model
// ka naam, HTTP number aur Google ki galti ka chhota saar.
let aiCache: { at: number; body: unknown } | null = null;

function saafGalti(text: string): string {
  return text
    .replace(/AIza[0-9A-Za-z_-]+/g, "[key]")
    .replace(/key=[^&\s"']+/gi, "key=[key]")
    .slice(0, 240);
}

async function aiJaanch() {
  if (aiCache && Date.now() - aiCache.at < 5 * 60_000) return aiCache.body;
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    const body = { aiOk: false, karan: "key_missing", models: [] };
    aiCache = { at: Date.now(), body };
    return body;
  }
  const models = [];
  const deadline = Date.now() + 45_000;
  for (const model of geminiModels()) {
    if (Date.now() > deadline - 3_000) break;
    try {
      const res = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: "Reply with OK" }] }],
            generationConfig: { maxOutputTokens: 16, temperature: 0 },
          }),
        },
        Math.min(15_000, Math.max(3_000, deadline - Date.now())),
      );
      if (res.ok) {
        const data = await res.json().catch(() => null);
        const text = (data?.candidates?.[0]?.content?.parts ?? [])
          .map((p: { text?: string }) => p?.text ?? "").join("").trim();
        models.push({ model, http: res.status, ok: Boolean(text),
          jawab: text.slice(0, 40),
          finishReason: data?.candidates?.[0]?.finishReason ?? "" });
        if (text) break; // ek model chal gaya, baaki par limit mat kharch karo
      } else {
        const errText = await res.text().catch(() => "");
        let code = "";
        let message = errText;
        try {
          const parsed = JSON.parse(errText);
          code = String(parsed?.error?.status ?? parsed?.error?.code ?? "");
          message = String(parsed?.error?.message ?? errText);
        } catch { /* seedha text hi saar hai */ }
        models.push({ model, http: res.status, ok: false, code,
          galti: saafGalti(message) });
      }
    } catch (err) {
      models.push({ model, http: 0, ok: false, code: "network",
        galti: saafGalti(err instanceof Error ? err.message : String(err)) });
    }
  }
  const body = { aiOk: models.some((m) => m.ok), models };
  aiCache = { at: Date.now(), body };
  return body;
}

export async function GET(req: Request) {
  const base = {
    ok: true, app: "DPP Generator", version: APP_VERSION,
    supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    gemini: Boolean(process.env.GEMINI_API_KEY),
    sympy: Boolean(process.env.SYMPY_SERVICE_URL),
    mode: process.env.NEXT_PUBLIC_SUPABASE_URL ? "production" : "demo",
  };
  // AI jaanch par bhi seema — baar-baar khol kar quota na kharch ho.
  const wantAi = new URL(req.url).searchParams.get("ai") === "1";
  const ai = wantAi && checkAiRateLimit("health", clientIp(req)).ok
    ? await aiJaanch()
    : wantAi ? { aiOk: false, karan: "rate_limited", models: [] } : undefined;
  return NextResponse.json(
    ai ? { ...base, ...ai } : base,
    { headers: { "Cache-Control": "no-store, must-revalidate" } },
  );
}
