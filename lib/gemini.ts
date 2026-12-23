// Optional Gemini integration point. No key => app uses built-in template generator.
// Server-side only: GEMINI_API_KEY must never reach the browser (no NEXT_PUBLIC_ prefix).
// Gemini output is NEVER trusted directly — it goes through lib/validation.ts and
// duplicate checks exactly like template questions; failures are quarantined.
import { geminiModels } from "./geminiModels";
import { fetchWithTimeout } from "./aiGuard";

export interface GeminiDraft { textHi: string; textEn: string; answer: string; solutionHi: string; solutionEn?: string }
export async function generateWithGemini(prompt: string): Promise<GeminiDraft[] | null> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;
  let lastStatus = 0;
  const deadline = Date.now() + 90_000;
  for (const model of geminiModels()) {
    if (Date.now() > deadline - 5_000) break;
    try {
      const res = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        { method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.7 } }) },
        Math.min(45_000, Math.max(5_000, deadline - Date.now())),
      );
      if (!res.ok) { lastStatus = res.status; continue; }
      const data = await res.json().catch(() => null);
      const text = (data?.candidates?.[0]?.content?.parts ?? [])
        .map((p: { text?: string }) => p?.text ?? "").join("") || "[]";
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch { /* agla model try karo */ }
  }
  throw new Error(`Gemini API error ${lastStatus || "no_model"}`);
}
export function geminiPrompt(chapterHi: string, topicHi: string, count: number, difficulty: number, classNo = 10): string {
  return `Sabse pehli aur permanent primary shart: pehle class samjho — ye paper Class ${classNo} ke bachche ke liye hai. Har sawal usi class ke level par bane: usi class ke concept par IIT foundation / Olympiad / tricky soch wala sawal, concept wahi, har sawal ka angle alag. Class ko dekhte hue student-friendly ho — bachche ki soch build up karni hai, darana nahi. Upar ki class ka topic/bhasha/kathinai bilkul nahi. Dusre chapter/sub-topic ke sawal kabhi nahi, digit badla rata sawal kabhi nahi, na-mumkin vikalp kabhi nahi.
Class ${classNo} Maths (Hindi medium). Chapter: ${chapterHi}, Topic: ${topicHi}.
Difficulty level ${difficulty}/5. Create ${count} ORIGINAL solve-with-pen questions in simple spoken Hindi
(human teacher style, Bihar daily-life contexts, deep thinking not long calculation, never copy any book).
Book (RD Sharma) jaisa saaf aur seedha sawal: concept wahi, har sawal ka angle alag, har sawal me chhoti trick
chhupi taaki bachche ki soch dhire-dhire bane. Bhasha asaan, student-friendly, sawal chhota (1-3 line),
lamba/ajeebogareeb bilkul nahi, bachcha DPP dekh kar dare nahi. Usi class ke level se upar nahi, upar ki
class jaisa paper nahi. Kathinai dhire-dhire badhe. Level ka naam/tag sawal ke text me kabhi mat likho.
textEn must be a complete question sentence, never a fragment like "Volume of cube side 10 cm." — write "Find the volume of a cube with side 10 cm."
Return ONLY a JSON array: [{"textHi":"...","textEn":"complete English question","answer":"...","solutionHi":"step-by-step Hindi solution","solutionEn":"step-by-step English solution"}]`;
}
