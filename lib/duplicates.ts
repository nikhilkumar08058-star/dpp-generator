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
const NAME_WORDS = ["रमेश","सुनीता","अमित","पूजा","विकास","नेहा","सुरेश","काजल","रोहित","अंजली","मोहन","गीता","अकबरनगर","चौक","हाट","बाज़ार","मैदान","मेड़","अड्डे","मेले","आँगन","दुकान","ramesh","sunita","amit","pooja","vikas","neha","suresh","kajal","rohit","anjali","mohan","geeta"];
export function structuralKey(text: string, topicId: string): string {
  // Pattern identity: numbers AND names/places abstracted — same sawal with
  // a new name/number is the SAME pattern (family), not a new angle.
  let shape = normalize(text).replace(/\d+/g, "#");
  for (const w of NAME_WORDS) shape = shape.split(w).join("नाम");
  return `${topicId}::${fingerprint(shape)}`;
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
