// Duplicate detection: exact / normalized fingerprint / structural / semantic (token-cosine).
// In production, semantic check also uses pgvector embeddings (supabase/schema.sql:
// questions.embedding + match_questions RPC). This in-app version is the offline fallback.
// Honest limit: no system catches every semantically-equivalent question — borderline
// matches are quarantined for teacher review instead of being auto-approved.
export function normalize(text: string): string {
  return text.toLowerCase().replace(/[०-९]/g, (d) => String("०१२३४५६७८९".indexOf(d)))
    .replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}
export function fingerprint(text: string): string {
  const n = normalize(text); let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < n.length; i++) { h1 = Math.imul(h1 ^ n.charCodeAt(i), 0x01000193); h2 = Math.imul(h2 + n.charCodeAt(i), 31); }
  return `fp_${(h1 >>> 0).toString(16)}_${(h2 >>> 0).toString(16)}_${n.length}`;
}
/** Structural key: same template shape with numbers abstracted — catches "same sawal, number badla". */
const NAME_WORDS = ["रमेश","सुनीता","अमित","पूजा","विकास","नेहा","सुरेश","काजल","रोहित","अंजली","मोहन","गीता","काजल","संजय","नेहा","अकबरनगर","चौक","हाट","बाज़ार","मैदान","मेड़","अड्डे","मेले","आँगन","दुकान","ramesh","sunita","amit","pooja","vikas","neha","suresh","kajal","rohit","anjali","mohan","geeta"];
// Kahani wali jagah jo sawal ke aage chipki hoti hai (classes.ts CTX aur
// template wale roop). Jagah badal dena naya angle nahi hai — Manish
// 21 Dec: "पुस्तकालय में — 24 सेमी भुजा वाले घन…" aur "मंदिर के पास —
// 25 सेमी भुजा वाले घन…" ekdum copy-paste hai, sirf jagah/number badla.
const CONTEXT_PREFIXES = [
  "स्कूल के मेले में", "स्कूल के मैदान में खेलते हुए", "स्कूल के मैदान में",
  "हाट-बाज़ार में", "हाट बाज़ार में", "खेत की मेड़ पर", "बस अड्डे पर",
  "बस अड्डे में", "आँगन में खेलते हुए", "दुकान पर", "पुस्तकालय में",
  "मैदान में", "गाँव की चौपाल पर", "रेलवे स्टेशन पर", "मंदिर के पास",
  "नदी किनारे", "अकबरनगर चौक पर", "मेले में",
];
// Aakhir me chipki hidayat — ye badal dena bhi naya sawal nahi banata.
const INSTRUCTION_PHRASES = [
  "पूरा हल लिखिए", "सोचकर उत्तर दीजिए तरीका भी लिखिए",
  "चरण दर चरण हल कीजिए", "उत्तर की जाँच भी कीजिए",
  "सूत्र भी लिखिए", "पूरा कारण लिखकर हल कीजिए",
  "कारण सहित बताइए", "कारण भी लिखिए", "तरीका भी लिखिए",
  "हल लिखिए", "जाँच भी कीजिए",
];
const shapeCache = new Map<string, string>();
/**
 * Pattern shape: jagah-kahani, aakhiri hidayat, number, naam — sab hata
 * kar sawal ka asli dhaancha. Do sawal ka shape ek = wahi pattern,
 * chahe jagah/number/naam kuch bhi badla ho.
 */
export function patternShape(text: string): string {
  const hit = shapeCache.get(text);
  if (hit !== undefined) return hit;
  let t = text.trim();
  for (const ctx of CONTEXT_PREFIXES) {
    if (t.startsWith(ctx)) {
      t = t.slice(ctx.length).replace(/^\s*[—–-]\s*/, "");
      break;
    }
  }
  let shape = normalize(t).replace(/\d+/g, "#");
  for (const phrase of INSTRUCTION_PHRASES)
    shape = shape.split(normalize(phrase)).join(" ");
  for (const w of NAME_WORDS) shape = shape.split(w).join("नाम");
  shape = shape.replace(/\s+/g, " ").trim();
  if (shapeCache.size > 10000) shapeCache.clear();
  shapeCache.set(text, shape);
  return shape;
}
/** Topic-free pattern identity — sub-topic badal jaye tab bhi wahi pattern. */
export function patternKey(text: string): string {
  return fingerprint(patternShape(text));
}
export function structuralKey(text: string, topicId: string): string {
  // Pattern identity: numbers AND names/places abstracted — same sawal with
  // a new name/number is the SAME pattern (family), not a new angle.
  return `${topicId}::${patternKey(text)}`;
}
// Cache only: identical vectors/scores, just not recomputed for every pair.
// Without this, generation slows quadratically as the year bank grows
// (every candidate re-tokenised every bank question). Checks are unchanged.
const tokenCache = new Map<string, Map<string, number>>();
const numsCache = new Map<string, string>();
function tokenVector(text: string): Map<string, number> {
  const hit = tokenCache.get(text);
  if (hit) return hit;
  const m = new Map<string, number>();
  for (const w of normalize(text).replace(/\d+/g, "#").split(" ")) if (w.length > 1) m.set(w, (m.get(w) ?? 0) + 1);
  if (tokenCache.size > 10000) tokenCache.clear();
  tokenCache.set(text, m);
  return m;
}
export function semanticSimilarity(a: string, b: string): number {
  const va = tokenVector(a), vb = tokenVector(b);
  let dot = 0, na = 0, nb = 0;
  va.forEach((v, k) => { na += v * v; dot += v * (vb.get(k) ?? 0); });
  vb.forEach((v) => { nb += v * v; });
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}
/**
 * Ek hi DPP ke andar near-duplicate jaanch (Manish pakka niyam 21 Dec):
 * sirf number/naam/jagah/hidayat badla sawal wahi pattern hai — ek DPP
 * me ek pattern ek hi baar, dusra sawal alag angle/concept ka aayega.
 * Shape ek ho, ya shape ki shabd-milan bahut zyada (chhota shabd-badlav
 * wala copy-paste) ho, to near-duplicate. Alag angle wala roop
 * (kathan-jaanch, galti-pakdo, ulta, kyun) isse nahi rukta.
 */
export function isNearDuplicate(aText: string, bText: string): boolean {
  if (patternKey(aText) === patternKey(bText)) return true;
  return semanticSimilarity(patternShape(aText), patternShape(bText)) >= 0.92;
}
export function hasNearDuplicate(
  text: string,
  others: { textHi: string }[],
): boolean {
  const key = patternKey(text);
  const shape = patternShape(text);
  for (const q of others) {
    if (patternKey(q.textHi) === key) return true;
    if (semanticSimilarity(shape, patternShape(q.textHi)) >= 0.92) return true;
  }
  return false;
}
export interface DuplicateVerdict { level: "none" | "exact" | "structural" | "semantic" | "borderline"; matchId?: string; score: number }
export function checkDuplicate(
  candidate: { textHi: string; topicId: string },
  bank: { id: string; textHi: string; topicId: string; fingerprint: string; structuralKey: string }[],
): DuplicateVerdict {
  const fp = fingerprint(candidate.textHi), sk = structuralKey(candidate.textHi, candidate.topicId);
  let best: DuplicateVerdict = { level: "none", score: 0 };
  const nums = (s: string) => {
    const hit = numsCache.get(s);
    if (hit !== undefined) return hit;
    const v = (normalize(s).match(/\d+/g) ?? []).join(",");
    if (numsCache.size > 10000) numsCache.clear();
    numsCache.set(s, v);
    return v;
  };
  const na = nums(candidate.textHi);
  for (const q of bank) {
    if (q.fingerprint === fp) return { level: "exact", matchId: q.id, score: 1 };
    // Same shape AND same numbers = structural duplicate. Same shape, different
    // numbers/context = practice variant; semantic score below decides borderline.
    if (q.structuralKey === sk && nums(q.textHi) === na) return { level: "structural", matchId: q.id, score: 0.97 };
  }
  // Semantic scan with early exit: any score >= 0.90 already fails validation
  // (semantic/borderline both quarantine), so scanning the whole year bank
  // for a "best" score only made generation slower as the bank grew.
  const va = tokenVector(candidate.textHi);
  let normA = 0; va.forEach((v) => { normA += v * v; });
  for (const q of bank) {
    const vb = tokenVector(q.textHi);
    let dot = 0, normB = 0;
    vb.forEach((v) => { normB += v * v; });
    va.forEach((v, k) => { dot += v * (vb.get(k) ?? 0); });
    let s = normA && normB ? dot / Math.sqrt(normA * normB) : 0;
    // Same template, different numbers = practice variant, not a duplicate.
    // Exact/structural checks above already catch same-number repeats.
    const nb = nums(q.textHi);
    if (na && nb && na !== nb) s *= 0.85;
    if (s >= 0.96) return { level: "semantic", matchId: q.id, score: s };
    if (s >= 0.90) return { level: "borderline", matchId: q.id, score: s };
    if (s > best.score) best = { level: "none", matchId: q.id, score: s };
  }
  return best;
}
