// Optional Gemini integration point. No key => app uses built-in template generator.
// Server-side only: GEMINI_API_KEY must never reach the browser (no NEXT_PUBLIC_ prefix).
// Gemini output is NEVER trusted directly — it goes through lib/validation.ts and
// duplicate checks exactly like template questions; failures are quarantined.
export interface GeminiDraft { textHi: string; textEn: string; answer: string; solutionHi: string }
export async function generateWithGemini(prompt: string): Promise<GeminiDraft[] | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.7 } }) },
  );
  if (!res.ok) throw new Error(`Gemini API error ${res.status}`);
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]";
  const parsed = JSON.parse(text);
  return Array.isArray(parsed) ? parsed : null;
}
export function geminiPrompt(chapterHi: string, topicHi: string, count: number, difficulty: number): string {
  return `Class 10 Maths (Bihar Board, Hindi medium). Chapter: ${chapterHi}, Topic: ${topicHi}.
Difficulty level ${difficulty}/5. Create ${count} ORIGINAL solve-with-pen questions in simple spoken Hindi
(human teacher style, Bihar daily-life contexts, deep thinking not long calculation, never copy any book).
Return ONLY a JSON array: [{"textHi":"...","textEn":"...","answer":"...","solutionHi":"step-by-step Hindi solution"}]`;
}
