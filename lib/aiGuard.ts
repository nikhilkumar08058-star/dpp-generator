// AI suraksha (Batch 3, 22 Dec 2026 audit Problem 19/29/35):
// - Har AI call par samay-seema (timeout) — call kabhi hamesha atke nahi.
// - Bina login AI kharch par seema (rate limit) — DPP bina login wala
//   design waisa hi rahega, par koi bahar wala AI quota khaali nahi
//   kar payega. Seema yaad (memory) me hai: server ke har hisse
//   (instance) ki apni ginti hoti hai, isliye ye pakki deewar nahi,
//   kharch rokne ki pehli parat hai. Asli pakki seema chahiye to
//   database/Redis wali ginti lagegi (paiso wala nahi, par alag kaam).
// - Fail ka asal karan simple bhasha me — quota/bheed/timeout/check
//   fail alag-alag saaf bole jayein, "kuch ruk gaya" nahi.

export type AiReason =
  | "no_key" | "quota" | "busy" | "timeout" | "network"
  | "bad_reply" | "check_failed" | "rate_limited" | "bad_photo"
  | "bad_pdf" | "no_chapter" | "ai_error" | "unknown";

/** HTTP number se asal karan. 429 = aaj ki free seema (quota) khatam,
 *  503/500/502/504 = AI par bheed, baaki = AI galti. */
export function aiReasonFromStatus(status: number): AiReason {
  if (status === 429) return "quota";
  if (status === 503 || status === 500 || status === 502 || status === 504)
    return "busy";
  return "ai_error";
}

const REASON_TEXT: Record<AiReason, { en: string; wa: string }> = {
  no_key: {
    en: "AI is not connected on the server right now",
    wa: "server par AI abhi juda nahi hai" },
  quota: {
    en: "today's free AI limit is over — it will work again after some time",
    wa: "aaj ki muft AI seema khatam ho gayi hai — kuch der baad phir chalega" },
  busy: {
    en: "AI is very busy right now (too many people using it)",
    wa: "AI par abhi bahut bheed hai" },
  timeout: {
    en: "AI took too long and the wait was stopped",
    wa: "AI ne bahut der lagayi, intezaar rok diya gaya" },
  network: {
    en: "internet connection to AI broke in between",
    wa: "AI tak internet beech me toot gaya" },
  bad_reply: {
    en: "AI reply came incomplete/garbled, so it was not used",
    wa: "AI ka jawab adhoora/bigda aaya, isliye use nahi kiya gaya" },
  check_failed: {
    en: "questions were made but stopped in the strict checking (wrong answer / impossible option / figure problem)",
    wa: "sawal bane par sakht jaanch me ruk gaye (galat jawab / na-mumkin vikalp / figure ki galti)" },
  rate_limited: {
    en: "too many AI requests in a short time — wait a little, then try again",
    wa: "thodi der me bahut zyada AI mang ho gayi — thoda ruk kar phir try karo" },
  bad_photo: {
    en: "photo could not be read (too big or wrong type)",
    wa: "photo padhi nahi ja saki (bahut badi ya galat prakar)" },
  bad_pdf: {
    en: "PDF pages could not be read",
    wa: "PDF ke page padhe nahi ja sake" },
  no_chapter: {
    en: "chapter was not chosen",
    wa: "chapter chuna nahi gaya tha" },
  ai_error: {
    en: "AI gave an error",
    wa: "AI ne galti di" },
  unknown: {
    en: "reason could not be found",
    wa: "karan pakda nahi ja saka" },
};

export function aiReasonText(reason: string | undefined, lang: "en" | "wa"): string {
  const r = (reason ?? "unknown") as AiReason;
  return (REASON_TEXT[r] ?? REASON_TEXT.unknown)[lang];
}

/** Samay-seema wala fetch: samay khatam ho to call ruk jayegi,
 *  AbortError aayega. Bahar ka signal diya ho to woh bhi chalega. */
export async function fetchWithTimeout(
  url: string, init: RequestInit, timeoutMs: number,
): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(
    new Error(`AI timeout ${Math.round(timeoutMs / 1000)}s`)), timeoutMs);
  const outer = init.signal;
  const onOuterAbort = () => ctrl.abort(outer?.reason);
  if (outer) {
    if (outer.aborted) ctrl.abort(outer.reason);
    else outer.addEventListener("abort", onOuterAbort, { once: true });
  }
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
    outer?.removeEventListener("abort", onOuterAbort);
  }
}

export const isTimeoutError = (e: unknown): boolean =>
  e instanceof Error
  && (e.name === "AbortError" || /timeout|aborted/i.test(e.message));

// --- Rate limit (bina login AI kharch ki seema) -------------------
// Har kaam ki alag seema: sawal banana mehenga hai, anuvaad halka,
// baat-cheet halki. Teacher ka aam kaam (PDF ke 4 batch, refill,
// 40+ sawal ka anuvaad tukdo me) seema ke andar rahe, par koi
// script ghuma-ghuma kar quota khaali na kar paye.
// Seema pakki (Batch A, point 5): teacher ka asal kaam (photo
// batch, PDF batch, refill, bada English anuvaad tukdo me) seema
// ke andar rahe, par bina-login script ghuma-ghuma kar muft AI
// quota khaali na kar paye. DPP/Test Paper bina login banta
// rahega — seema sirf AI kharch par hai, paper par nahi.
// 24 Dec (Manish screenshot): photo par "too many AI requests"
// har class me aaya. Asal wajah Google quota nahi, HAMARI apni
// seema thi — photo, PDF, peeche wala refill aur paper ki kami
// sab EK hi "hybrid" hisse me gin rahe the (24/10 minute). Teacher
// 2-3 class ke photo/PDF bheje aur peeche refill chale to seema
// bhar jati thi aur asal photo wala kaam ruk jata tha. Ab har
// kaam ka ALAG hissa: peeche wala refill teacher ke photo/PDF ki
// jagah kabhi nahi khayega, aur login wala tay teacher (server
// token jaanch kar pakka karega) ko zyada seema milegi — bahar
// wale bina-login script par sakht seema waisi hi rahegi.
export const AI_RATE_LIMITS: Record<string,
  { perIp: number; global: number; windowMs: number }> = {
  photo: { perIp: 30, global: 150, windowMs: 10 * 60_000 },
  pdf: { perIp: 30, global: 150, windowMs: 10 * 60_000 },
  refill: { perIp: 20, global: 100, windowMs: 10 * 60_000 },
  hybrid: { perIp: 24, global: 120, windowMs: 10 * 60_000 },
  translate: { perIp: 60, global: 240, windowMs: 10 * 60_000 },
  chat: { perIp: 60, global: 240, windowMs: 10 * 60_000 },
  health: { perIp: 6, global: 30, windowMs: 10 * 60_000 },
  generate: { perIp: 30, global: 120, windowMs: 10 * 60_000 },
};
/** Login wala tay teacher: asal kaam ki seema 4 guna (photo/PDF
 *  har class ke liye ek saath bhejna uska roz ka kaam hai). */
export const TEACHER_RATE_MULTIPLIER = 4;

const hits = new Map<string, number[]>();
const inFlight = new Map<string, number>();
export const AI_MAX_IN_FLIGHT_PER_IP = 2;

export function clientIp(req: Request): string {
  const h = req.headers;
  // x-forwarded-for ka pehla hissa bahar wala khud likh sakta hai
  // (seema ghumane ka rasta) — server ka lagaya x-real-ip pehle,
  // warna forwarded list ka aakhiri (proxy ka joda) hissa lo.
  const real = h.get("x-real-ip")?.trim();
  if (real) return real;
  const parts = (h.get("x-forwarded-for") ?? "")
    .split(",").map((x) => x.trim()).filter(Boolean);
  return parts[parts.length - 1] || "unknown";
}

function prune(key: string, now: number, windowMs: number): number[] {
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length) hits.set(key, list); else hits.delete(key);
  return list;
}

/** Seema jaancho aur is mang ko gin lo. Seema paar ho to ok:false
 *  aur kitni der rukna hai woh bhi. now test ke liye diya ja sakta hai. */
export function checkAiRateLimit(
  bucket: string, ip: string, now: number = Date.now(),
  opts: { teacher?: boolean } = {},
): { ok: boolean; retryAfterSec: number } {
  const base = AI_RATE_LIMITS[bucket] ?? AI_RATE_LIMITS.hybrid;
  const cfg = opts.teacher
    ? { ...base, perIp: base.perIp * TEACHER_RATE_MULTIPLIER,
        global: base.global * 2 }
    : base;
  // Yaad bhar na jaye — purani ginti saaf karte raho.
  if (hits.size > 5000) {
    for (const key of [...hits.keys()]) prune(key, now, cfg.windowMs);
  }
  const ipKey = `${bucket}:ip:${ip}${opts.teacher ? ":teacher" : ""}`;
  const globalKey = `${bucket}:global${opts.teacher ? ":teacher" : ""}`;
  const ipHits = prune(ipKey, now, cfg.windowMs);
  const globalHits = prune(globalKey, now, cfg.windowMs);
  const overIp = ipHits.length >= cfg.perIp;
  const overGlobal = globalHits.length >= cfg.global;
  if (overIp || overGlobal) {
    const oldest = Math.min(
      overIp ? ipHits[0] : Infinity,
      overGlobal ? globalHits[0] : Infinity);
    return { ok: false,
      retryAfterSec: Math.max(1,
        Math.ceil((oldest + cfg.windowMs - now) / 1000)) };
  }
  ipHits.push(now); hits.set(ipKey, ipHits);
  globalHits.push(now); hits.set(globalKey, globalHits);
  return { ok: true, retryAfterSec: 0 };
}

/** Ek IP se ek saath zyada AI kaam na chale (parallel quota kharch).
 *  Kaam khatam par releaseAiSlot zaroor bulana hai (finally me). */
export function acquireAiSlot(bucket: string, ip: string,
  maxInFlight: number = AI_MAX_IN_FLIGHT_PER_IP): boolean {
  const key = `${bucket}:flight:${ip}`;
  const n = inFlight.get(key) ?? 0;
  if (n >= maxInFlight) return false;
  inFlight.set(key, n + 1);
  return true;
}
/** Bheed par turant fail nahi — jagah khaali hone ka thoda intezaar
 *  karo (24 Dec). Peeche refill + photo ek saath chale to teesra
 *  kaam "too many requests" se ruk jata tha; ab woh kataar me
 *  ruk kar chalega. Samay khatam ho tabhi mana hoga. */
export async function acquireAiSlotWait(bucket: string, ip: string,
  waitMs = 45_000, maxInFlight: number = AI_MAX_IN_FLIGHT_PER_IP,
): Promise<boolean> {
  const deadline = Date.now() + waitMs;
  for (;;) {
    if (acquireAiSlot(bucket, ip, maxInFlight)) return true;
    if (Date.now() >= deadline) return false;
    await new Promise((r) => setTimeout(r, 700));
  }
}
export function releaseAiSlot(bucket: string, ip: string): void {
  const key = `${bucket}:flight:${ip}`;
  const n = (inFlight.get(key) ?? 1) - 1;
  if (n <= 0) inFlight.delete(key); else inFlight.set(key, n);
}

// --- Anuvaad tukde (Problem 35) -----------------------------------
// Bada English DPP (40+ sawal) ek hi AI call me atakta tha: jawab
// lamba, JSON bigadta, poora anuvaad fail. Ab chhote tukde: ek
// tukda fail ho to sirf wahi dobara, baaki bache rahein.
export function chunkTexts(
  texts: string[], maxItems = 12, maxChars = 3000,
): string[][] {
  const chunks: string[][] = [];
  let cur: string[] = [];
  let chars = 0;
  for (const t of texts) {
    if (cur.length && (cur.length >= maxItems
        || chars + t.length > maxChars)) {
      chunks.push(cur); cur = []; chars = 0;
    }
    cur.push(t); chars += t.length;
  }
  if (cur.length) chunks.push(cur);
  return chunks;
}

// --- Photo/PDF poore sawal (Problem 36) ---------------------------
// Level hisaab: kitne maange, kitne mile, kami kitni — kami sirf
// usi level se dobara maangi jayegi (top-up), aadhe par rukna band.
export function levelShortfall<K extends string>(
  want: Record<K, number>, got: Partial<Record<K, number>>,
): Record<K, number> {
  const out = {} as Record<K, number>;
  for (const k of Object.keys(want) as K[])
    out[k] = Math.max(0, (want[k] ?? 0) - (got[k] ?? 0));
  return out;
}
export const shortfallTotal = (s: Record<string, number>): number =>
  Object.values(s).reduce((a, b) => a + b, 0);

// --- Talk Me bhasha bandish (Problem 33) --------------------------
// Talk Me user ko "Bhai" kabhi nahi bolega (Manish ka niyam), user
// khud bhai bole tab bhi nahi — jawab me aaya to "Boss" kar do.
export function scrubBhai(text: string): string {
  return text
    .replace(/\bbhai\b/gi, "Boss")
    .replace(/भाई(?=[\s,!.।?]|$)/g, "Boss");
}
