// Gemini free-tier model kram — ek jagah, taaki Talk Me, photo/PDF
// sawal banana aur health jaanch teeno ek hi list use karein.
// Halke Flash-Lite pehle (free limit bache), phir bade free model.
// GEMINI_MODEL env set ho to woh sabse pehle try hoga; fail ho to
// baaki list chalegi, kaam rukega nahi.
//
// 24 Dec 2026 asal jaanch: pehla model (3.1-flash-lite) chhote
// "OK" jawab par bhi 15 second me jawab nahi de raha tha, dusra
// (3.5-flash-lite) 2 second me chal gaya. Har AI koshish pehle
// atke model par 45 second kha rahi thi — Test Paper 121 second
// atka aur photo par "connection broke" aaya. Isliye: chalta
// model pehle, atka/fail model kuch der ke liye peeche (cooldown),
// aur jo model ek baar chal jaye woh yaad rahe (server ki yaad me).
const BASE_MODELS = [
  // 24 Dec live jaanch: 3.5-flash-lite chal raha hai (2 sec),
  // 3.1-flash-lite jawab nahi de raha (timeout) — 3.5 pehle.
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-4-hydrogen",
  "gemini-helium",
  "gemini-3-flash-preview",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
];

let lastGoodModel = "";
const cooldownUntil = new Map<string, number>();

/** Model chal gaya — agli baar sabse pehle wahi try hoga. */
export function noteGeminiSuccess(model: string): void {
  lastGoodModel = model;
  cooldownUntil.delete(model);
}

/** Model atka/fail hua — kuch der peeche rakho, taaki har koshish
 *  usi par samay na khaye. Samay khatam ho to khud wapas aayega. */
export function noteGeminiFailure(model: string, cooldownMs = 10 * 60_000): void {
  cooldownUntil.set(model, Date.now() + cooldownMs);
  if (lastGoodModel === model) lastGoodModel = "";
}

export function geminiModels(now: number = Date.now()): string[] {
  const all = [...new Set([
    process.env.GEMINI_MODEL?.trim(),
    ...BASE_MODELS,
  ].filter(Boolean) as string[])];
  const ready = all.filter((m) => (cooldownUntil.get(m) ?? 0) <= now);
  const cooling = all.filter((m) => (cooldownUntil.get(m) ?? 0) > now);
  const ordered = [...ready, ...cooling];
  if (lastGoodModel && ordered.includes(lastGoodModel))
    return [lastGoodModel, ...ordered.filter((m) => m !== lastGoodModel)];
  return ordered;
}
