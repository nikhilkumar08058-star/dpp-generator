import { NextResponse } from "next/server";
import { cleanDraft, HYBRID_ANGLES, type AiDraft } from "@/lib/hybrid";
import type { LevelKey } from "@/lib/getPlan";

// Hybrid model server hissa (Manish order 20 Dec 2026):
// Teaching photo -> AI photo padhe -> sab level ke apne naye sawal banaye
// (book copy nahi, digit-badla rata nahi, har sawal ka angle alag) ->
// ALAG check pass me jawab verify ho -> tabhi sawal client bank me judein.
// Ek photo = 2 AI call (banana + check), halka Flash-Lite pehle —
// roz 5-6 DPP / 20 photo free seema ke andar. AI fail/limit ho to
// ok:false jayega; photo feedback se team tak pehle hi pahunchti hai aur
// DPP bank se banta rehta hai — user kabhi ruke nahi.

const IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_B64 = 2_800_000;

interface HybridBody {
  mode?: "photo" | "refill";
  classNo?: number;
  chapterName?: string;
  subTopicName?: string;
  note?: string;
  image?: { mimeType?: string; data?: string };
  levels?: Partial<Record<LevelKey, number>>; // refill: kis level kitne
  avoidTexts?: string[]; // bank ke maujooda sawal (rata/duplicate se bacho)
}

function parseJson(text: string): unknown {
  let t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  const start = Math.min(...["{", "["].map((c) => { const i = t.indexOf(c); return i < 0 ? 1e9 : i; }));
  const end = Math.max(t.lastIndexOf("}"), t.lastIndexOf("]"));
  if (start < 1e9 && end > start) t = t.slice(start, end + 1);
  try { return JSON.parse(t); } catch { return null; }
}

async function geminiJson(prompt: string, image?: { mimeType: string; data: string },
  maxTokens = 9000): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) { console.warn("[hybrid] GEMINI_API_KEY missing"); return null; }
  const models = [...new Set([
    process.env.GEMINI_MODEL?.trim(),
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-2.5-flash",
  ].filter(Boolean) as string[])];
  const parts: Record<string, unknown>[] = [{ text: prompt }];
  if (image) parts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });
  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        { method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            contents: [{ role: "user", parts }],
            generationConfig: {
              responseMimeType: "application/json", temperature: 0.8,
              maxOutputTokens: maxTokens,
              ...(model.startsWith("gemini-2.5") ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
            },
          }) });
      if (!res.ok) {
        console.error(`[hybrid] Gemini ${model} HTTP ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`);
        continue;
      }
      const data = await res.json().catch(() => null);
      const text = (data?.candidates?.[0]?.content?.parts ?? [])
        .map((p: { text?: string }) => p?.text ?? "").join("");
      if (!text) { console.error(`[hybrid] Gemini ${model} empty`); continue; }
      const parsed = parseJson(text);
      if (parsed) return parsed;
      console.error(`[hybrid] Gemini ${model} JSON parse fail`);
    } catch (err) {
      console.error(`[hybrid] Gemini ${model} fail:`, err instanceof Error ? err.message : String(err));
    }
  }
  return null;
}

const ANGLE_LIST = HYBRID_ANGLES.map((a) => `${a.key} (${a.hi})`).join(", ");

function makePrompt(body: HybridBody, want: Record<LevelKey, number>): string {
  const total = Object.values(want).reduce((a, b) => a + b, 0);
  const avoid = (body.avoidTexts ?? []).slice(0, 40)
    .map((t, i) => `${i + 1}. ${String(t).slice(0, 160)}`).join("\n");
  return `Tum ek Maths teacher ke liye DPP (daily practice) ke sawal banane wale ho.
Class ${body.classNo ?? 10}, Chapter: "${body.chapterName ?? ""}"${body.subTopicName ? `, Sub-topic: "${body.subTopicName}"` : ""}.
${body.mode === "photo"
  ? "Saath me class ki photo hai — use padho: kaun sa concept, kis level tak padhaya, sawal ka pattern kaisa hai. Usi concept/pattern par apne naye sawal banao."
  : "Isi chapter/sub-topic ke concept par naye sawal banao (photo pehle aa chuki hai, ye bank bharne ke liye hai)."}
${body.note ? `Teacher ka note: ${body.note}` : ""}

Kul ${total} sawal banao, level hisaab bilkul ye:
- basic: ${want.basic} sawal (neenv, seedha par soch wala)
- moderate: ${want.moderate} sawal (board level)
- advance: ${want.advance} sawal (gehra angle, do concept jude)
- olympiad: ${want.olympiad} sawal (Olympiad/IIT neenv, do-teen concept jude, sabse gehra)
Har level me aadhe MCQ (4 vikalp) aur aadhe subjective (solve-with-pen) rakho.

SAKHT NIYAM:
1. Book/photo ke sawal COPY bilkul nahi. Concept wahi, sawal tumhara apna naya.
2. Sirf digit/number/naam badal kar wahi sawal dobara NAHI — ye rata hai, mana hai. Har sawal ka ANGLE alag ho.
3. Angle sirf inme se chuno, lagatar do sawal ek angle ke na hon: ${ANGLE_LIST}.
4. Bhasha: textHi SIRF Devanagari akshar me simple boli wali Hindi — Roman Hindi (jaise "do sankhyaon ka") bilkul mana hai, aisa sawal reject ho jayega. Bookish shabd nahi (jaise pustak/upgrah nahi). textEn simple English me wahi sawal.
5. Saaf format: koi underline, bold nishan, LaTeX, $ ya ajeeb chinh nahi. Ghaat ko x^2, vargmool ko √ aise likho.
6. Har sawal ka ek hi pakka jawab ho. MCQ ke 4 vikalp alag-alag, jawab unme se ek (answer me vikalp ka poora roop likho, akshar nahi).
7. solutionHi me chhota saaf hal (2-4 line), jawab tak ka raasta.
${avoid ? `\nYe sawal bank me pehle se hain — in jaisa (digit badla bhi) bilkul mat banao:\n${avoid}` : ""}

Jawab sirf is JSON me do, bahar kuch nahi:
{"pattern":"photo/topic se samjha pattern ek line me","questions":[{"level":"basic|moderate|advance|olympiad","type":"mcq|solve","angle":"angle key","textHi":"...","textEn":"...","options":["...","...","...","..."],"answer":"...","solutionHi":"..."}]}
Subjective me options mat do.`;
}

async function verifyDrafts(drafts: AiDraft[]): Promise<AiDraft[]> {
  if (!drafts.length) return [];
  // Chhote batch me check — lambi list par model ka JSON bigadta tha
  // aur saare sawal ruk jate the (live test 20 Dec).
  const passed: AiDraft[] = [];
  for (let i = 0; i < drafts.length; i += 8) {
    const batch = drafts.slice(i, i + 8);
    const list = batch.map((d, j) =>
      `${j + 1}. [${d.type}] ${d.textHi}${d.options ? ` Vikalp: ${d.options.join(" | ")}` : ""} — Diya jawab: ${d.answer}`).join("\n");
    const prompt = `Tum ek sakht Maths checker ho. Har sawal ko KHUD hal karke dekho ki diya jawab sahi hai ya nahi, sawal saaf hai ya nahi, MCQ me ek hi vikalp sahi hai ya nahi. Galat, aadha, ya do jawab wala sawal fail karo.
Sawal:\n${list}\n
Jawab sirf is JSON me do, har sawal ke liye ek entry: {"verdicts":[{"n":1,"pass":true},{"n":2,"pass":false}]}`;
    const parsed = await geminiJson(prompt, undefined, 1500) as
      { verdicts?: Record<string, unknown>[] } | Record<string, unknown>[] | null;
    const verdicts = Array.isArray(parsed) ? parsed : parsed?.verdicts;
    if (!verdicts?.length) {
      console.error("[hybrid] verify batch khaali/parse fail");
      continue; // is batch ke sawal bank me nahi, baaki batch chalega
    }
    const pass = new Set(verdicts
      .filter((v) => v.pass === true || v.correct === true || v.ok === true)
      .map((v) => Number(v.n ?? v.index ?? v.q)));
    batch.forEach((d, j) => { if (pass.has(j + 1)) passed.push(d); });
  }
  return passed;
}

export async function POST(req: Request) {
  let body: HybridBody;
  try { body = await req.json() as HybridBody; } catch {
    return NextResponse.json({ ok: false, reason: "bad_json" });
  }
  const chapterName = String(body.chapterName ?? "").slice(0, 200).trim();
  if (!chapterName) return NextResponse.json({ ok: false, reason: "no_chapter" });
  const image = body.image && IMAGE_MIMES.includes(body.image.mimeType ?? "")
    && typeof body.image.data === "string" && body.image.data.length <= MAX_IMAGE_B64
    && /^[A-Za-z0-9+/=]+$/.test(body.image.data)
    ? { mimeType: body.image.mimeType as string, data: body.image.data } : undefined;
  if (body.mode === "photo" && !image)
    return NextResponse.json({ ok: false, reason: "no_photo" });

  // Ek photo = sab level (4+4+4+4). Refill = jo level kam, utne hi.
  const want: Record<LevelKey, number> = body.mode === "refill"
    ? { basic: 0, moderate: 0, advance: 0, olympiad: 0,
        ...Object.fromEntries(Object.entries(body.levels ?? {})
          .map(([k, v]) => [k, Math.min(8, Math.max(0, Math.round(Number(v) || 0)))])) }
    : { basic: 4, moderate: 4, advance: 4, olympiad: 4 };
  if (!Object.values(want).some((n) => n > 0))
    return NextResponse.json({ ok: false, reason: "nothing_wanted" });

  const made = await geminiJson(makePrompt(body, want), image) as
    { pattern?: string; questions?: unknown[] } | null;
  if (!made?.questions?.length)
    return NextResponse.json({ ok: false, reason: "ai_unavailable" });

  const drafts = made.questions.map(cleanDraft).filter(Boolean) as AiDraft[];
  // Level ginti ka hisaab rakho — zyada aaye to kata, kam aaye to utne hi.
  const capped: AiDraft[] = [];
  const perLevel: Record<string, number> = {};
  for (const d of drafts) {
    perLevel[d.level] = (perLevel[d.level] ?? 0) + 1;
    if (perLevel[d.level] <= want[d.level]) capped.push(d);
  }
  const verified = await verifyDrafts(capped);
  if (!verified.length)
    return NextResponse.json({ ok: false, reason: "check_failed",
      made: capped.length, pattern: String(made.pattern ?? "").slice(0, 300) });
  return NextResponse.json({ ok: true, pattern: String(made.pattern ?? "").slice(0, 300),
    made: capped.length, questions: verified });
}
