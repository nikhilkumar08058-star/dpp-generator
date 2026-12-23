// Duplicate detection: exact / normalized fingerprint / structural / semantic (token-cosine).
// In production, semantic check also uses pgvector embeddings (supabase/schema.sql:
// questions.embedding + match_questions RPC). This in-app version is the offline fallback.
// Honest limit: no system catches every semantically-equivalent question — borderline
// matches are quarantined for teacher review instead of being auto-approved.
export function normalize(text: string): string {
  return text.toLowerCase().replace(/[०-९]/g, (d) => String("०१२३४५६७८९".indexOf(d)))
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}
export function fingerprint(text: string): string {
  const n = normalize(text); let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < n.length; i++) { h1 = Math.imul(h1 ^ n.charCodeAt(i), 0x01000193); h2 = Math.imul(h2 + n.charCodeAt(i), 31); }
  return `fp_${(h1 >>> 0).toString(16)}_${(h2 >>> 0).toString(16)}_${n.length}`;
}
/** Structural key: same template shape with numbers abstracted — catches "same sawal, number badla". */
const NAME_WORDS = ["राम","श्याम","सीता","गीता","राधा","कृष्ण","अर्जुन","मीरा","रमेश","सुनीता","अमित","पूजा","विकास","नेहा","सुरेश","काजल","रोहित","अंजली","मोहन","गीता","काजल","संजय","नेहा","अकबरनगर","चौक","हाट","बाज़ार","मैदान","मेड़","अड्डे","मेले","आँगन","दुकान","ramesh","sunita","amit","pooja","vikas","neha","suresh","kajal","rohit","anjali","mohan","geeta"];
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
// Faltu chipki baatein (Manish 21 Dec, sawal 20): jagah ("मंदिर के
// पास —"), label ("उल्टा सवाल:") aur generic hidayat ("सोचकर हल
// कीजिए", "तरीका भी लिखिए") pattern change nahi hai — ye sawal ko
// bhatkati hain. Sawal saaf, book jaisa rahega. Asli soch wala hissa
// (kyun, galti pakdo, kathan jaanch) nahi hat-ta.
const FALTU_HIDAYAT = [
  "सोचकर उत्तर दीजिए, तरीका भी लिखिए।",
  "सोचकर उत्तर दीजिए।", "सोचकर हल कीजिए।",
  "पूरा हल लिखिए।", "चरण-दर-चरण हल कीजिए।",
  "उत्तर की जाँच भी कीजिए।", "तरीका भी लिखिए।",
  "सूत्र भी लिखिए।",
];
export function stripFaltu(text: string): string {
  let t = (text ?? "").trim();
  for (const ctx of CONTEXT_PREFIXES) {
    if (t.startsWith(ctx)) {
      t = t.slice(ctx.length).replace(/^\s*[—–-]\s*/, "");
      break;
    }
  }
  t = t.replace(/^उल्टा सवाल:\s*/, "");
  for (const h of FALTU_HIDAYAT) t = t.split(h).join(" ");
  // Faltu hidayat wala vaakya/clause hatao (Manish 21 Dec: sirf
  // question ki language aur kya nikaalna hai). Asli "kyun" wala
  // sawal bachega — woh soch ka angle hai, hidayat nahi.
  const faltu = /सोचकर|तरीका भी लिखिए|पूरा हल|चरण-दर-चरण|उत्तर की जाँच|कारण लिखिए|कारण सहित|समझाइए|एक पंक्ति में|सूत्र भी लिखिए|आकृति बनाकर|पढ़कर बताइए|भी लिखिए|भी बताइए|सिर्फ़ हिसाब नहीं/;
  const parts = t.split(/(?<=[।?])\s+/);
  const kept: string[] = [];
  for (const part of parts) {
    if (!faltu.test(part)) { kept.push(part); continue; }
    const cut = part.split(/\s*[—–]\s*|\s*,\s*(?=[^,]*भी लिखिए)/)[0].trim();
    if (cut && !faltu.test(cut) && /[।?]$/.test(cut)) kept.push(cut);
    else if (cut && !faltu.test(cut) && cut.length > 12) kept.push(cut + "।");
  }
  if (kept.length) t = kept.join(" ");
  return t.replace(/[ \t]+/g, " ").replace(/\n\s+/g, "\n").trim();
}
// Ganit ke nishan shabd me badlo, warna "# # # ka maan" jaise saare
// expression ek pattern lagte hain (guna-bhaga-jod-ghata alag soch hai).
function opWords(text: string): string {
  return text.replace(/×/g, " गुणा ").replace(/÷/g, " भाग ")
    .replace(/\+/g, " जोड़ ").replace(/[−-]/g, " घटा ")
    .replace(/=/g, " बराबर ").replace(/²/g, " वर्ग ").replace(/³/g, " घन ")
    .replace(/√/g, " मूल ").replace(/%/g, " प्रतिशत ").replace(/\//g, " बटा ");
}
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
  let shape = normalize(opWords(t)).replace(/\d+/g, "#");
  for (const phrase of INSTRUCTION_PHRASES)
    shape = shape.split(normalize(phrase)).join(" ");
  for (const w of NAME_WORDS) shape = shape.split(w).join("नाम");
  shape = shape.replace(/\s+/g, " ").trim();
  if (shapeCache.size > 10000) shapeCache.clear();
  shapeCache.set(text, shape);
  return shape;
}
/** Topic-free pattern identity — sub-topic badal jaye tab bhi wahi pattern. */
const patternKeyCache = new Map<string, string>();
export function patternKey(text: string): string {
  // Cache (Batch B point 10): generation me har koshish par poore
  // paper ke pattern dobara fingerprint hote the — Test 100 dheema
  // padta tha. Pehchan hu-ba-hu wahi, sirf dobara hisaab band.
  const hit = patternKeyCache.get(text);
  if (hit !== undefined) return hit;
  const key = fingerprint(patternShape(text));
  if (patternKeyCache.size > 10000) patternKeyCache.clear();
  patternKeyCache.set(text, key);
  return key;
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
  const words = normalize(opWords(text)).replace(/\d+/g, "#").split(" ").filter((w) => w.length > 1);
  for (const w of words) m.set(w, (m.get(w) ?? 0) + 1);
  // Shabd-kram bhi gino: "jod guna" aur "guna jod" alag soch hai,
  // sirf shabd-thaila dono ko ek bana deta tha.
  for (let i = 0; i + 1 < words.length; i++) {
    const bg = words[i] + "|" + words[i + 1];
    m.set(bg, (m.get(bg) ?? 0) + 1);
  }
  if (tokenCache.size > 10000) tokenCache.clear();
  tokenCache.set(text, m);
  return m;
}
const normCache = new Map<string, number>();
function vectorNorm(text: string, v: Map<string, number>): number {
  const hit = normCache.get(text);
  if (hit !== undefined) return hit;
  let n = 0;
  v.forEach((x) => { n += x * x; });
  const norm = Math.sqrt(n);
  if (normCache.size > 10000) normCache.clear();
  normCache.set(text, norm);
  return norm;
}
export function semanticSimilarity(a: string, b: string): number {
  const va = tokenVector(a), vb = tokenVector(b);
  const na = vectorNorm(a, va), nb = vectorNorm(b, vb);
  if (!na || !nb) return 0;
  // Chhote vector par ghumo — bada bank ho tab bhi jaanch tez rahe.
  const [small, big] = va.size <= vb.size ? [va, vb] : [vb, va];
  let dot = 0;
  small.forEach((v, k) => { dot += v * (big.get(k) ?? 0); });
  return dot / (na * nb);
}
/**
 * Ek hi DPP ke andar near-duplicate jaanch (Manish pakka niyam 21 Dec):
 * sirf number/naam/jagah/hidayat badla sawal wahi pattern hai — ek DPP
 * me ek pattern ek hi baar, dusra sawal alag angle/concept ka aayega.
 * Shape ek ho, ya shape ki shabd-milan bahut zyada (chhota shabd-badlav
 * wala copy-paste) ho, to near-duplicate. Alag angle wala roop
 * (kathan-jaanch, galti-pakdo, ulta, kyun) isse nahi rukta.
 */
// Variant wrapper (lib/variant.ts) sawal ke aage/peeche chipka hota hai.
// Wrapper badal dena naya concept nahi hai: "घन का कुल पृष्ठ क्षेत्रफल"
// + इकाई-wala wrapper do baar aaye (sawal 3 aur 8, Manish 21 Dec —
// bas jagah/number/hidayat badli thi) to woh ek hi concept+angle hai.
// Isliye pehchan do hisso me hai: core concept (wrapper hata kar asli
// sawal) + angle (kaun-sa wrapper/soch). Ek DPP me ek concept+angle
// ek hi baar; dusra sawal alag concept ya sach-much alag angle ka hoga.
const WRAPPER_SUFFIX_MARKERS = [
  "\nअतिरिक्त भाग:", "\nभाग (ख):", "\nसाथ में \"क्यों\"",
  "\nएक शर्त और जोड़िए:", "\nइसके बाद इसी नियम से",
  "\nसाथ में यह भी लिखिए:",
];
const ANGLE_MARKERS: [string, string][] = [
  ["उत्तर किस इकाई में आएगा", "unit-reason"],
  ["कथन की जाँच कीजिए", "statement"],
  ["गलती पकड़िए: एक विद्यार्थी ने नीचे के सवाल का उत्तर", "mistake"],
  ["गलती पकड़िए: एक विद्यार्थी ने शर्त पढ़े बिना", "wrong-method"],
  ["पहले बिना पूरा हिसाब किए", "estimate"],
  ["प्रश्न-कार्ड पढ़िए", "table"],
  ["पहले जानकारी छाँटिए", "info-sort"],
  ["सही तरीका चुनिए", "method-choice"],
  ["पहले दो कदम की योजना", "plan"],
  ["अपना उत्तर", "unit-change"],
  ["उल्टा चलकर जाँच", "reverse"],
  ["साथ में \"क्यों\"", "why"],
  ["एक शर्त और जोड़िए", "condition"],
  ["इसी नियम से अपना एक नया उदाहरण", "own-example"],
];
/** Wrapper hata kar asli (core) sawal ka shape — concept ki pehchan. */
export function coreShape(text: string): string {
  let t = text;
  const sawalAt = t.lastIndexOf("\nसवाल: ");
  if (sawalAt >= 0) t = t.slice(sawalAt + "\nसवाल: ".length);
  for (const marker of WRAPPER_SUFFIX_MARKERS) {
    const at = t.indexOf(marker);
    if (at >= 0) t = t.slice(0, at);
  }
  return patternShape(t);
}
const conceptCache = new Map<string, string>();
export function conceptKey(text: string): string {
  const hit = conceptCache.get(text);
  if (hit) return hit;
  const key = fingerprint(coreShape(text));
  if (conceptCache.size > 10000) conceptCache.clear();
  conceptCache.set(text, key);
  return key;
}
/** Soch ka angle: kaun-sa wrapper/soch laga hai, warna seedha sawal. */
export function angleOf(text: string): string {
  for (const [marker, angle] of ANGLE_MARKERS)
    if (text.includes(marker)) return angle;
  return "direct";
}
export function conceptAngleKey(text: string): string {
  return `${conceptKey(text)}::${angleOf(text)}`;
}
export function isNearDuplicate(aText: string, bText: string): boolean {
  if (patternKey(aText) === patternKey(bText)) return true;
  // Ek concept + ek angle = ek hi sawal, chahe shabd/hidayat badle hon.
  if (conceptAngleKey(aText) === conceptAngleKey(bText)) return true;
  if (semanticSimilarity(patternShape(aText), patternShape(bText)) >= 0.92) return true;
  // Core concept lagbhag ek jaisa aur angle bhi wahi (AI sawal ke
  // shabd thode badle hon tab bhi) — copy-paste hi hai.
  return angleOf(aText) === angleOf(bText)
    && semanticSimilarity(coreShape(aText), coreShape(bText)) >= 0.94;
}
export function hasNearDuplicate(
  text: string,
  others: { textHi: string }[],
): boolean {
  // Kharab bank record (textHi gayab) poori jaanch na roke (Batch 2).
  const clean = others.filter((q) => q && typeof q.textHi === "string" && q.textHi);
  if (!text || !clean.length) return false;
  const pk = patternKey(text);
  const ck = conceptAngleKey(text);
  for (const q of clean) {
    if (patternKey(q.textHi) === pk) return true;
    if (conceptAngleKey(q.textHi) === ck) return true;
  }
  const shapeA = patternShape(text), coreA = coreShape(text);
  const tokensA = tokenVector(shapeA);
  for (const q of clean) {
    // Lambai bahut alag ho to shape-milan 0.92 tak ja hi nahi sakta —
    // mehengi semantic jaanch chhod do (generation tez, Batch 2).
    const shapeB = patternShape(q.textHi);
    const la = shapeA.length, lb = shapeB.length;
    if (Math.min(la, lb) / Math.max(la, lb) < 0.55) continue;
    // Shabd-milan hi kam ho to cosine 0.92 tak ja hi nahi sakta —
    // pehle sasta token-milan, phir hi bhaari hisaab (Batch B
    // point 10: byaaj wale chapter me har koshish poore paper se
    // semantic milan karti thi, Test 100 13 second leta tha).
    const tokensB = tokenVector(shapeB);
    let common = 0;
    const [small, big] = tokensA.size <= tokensB.size
      ? [tokensA, tokensB] : [tokensB, tokensA];
    small.forEach((_v, k) => { if (big.has(k)) common++; });
    if (common / Math.max(1, Math.min(tokensA.size, tokensB.size)) < 0.72)
      continue;
    if (semanticSimilarity(shapeA, shapeB) >= 0.92)
      return true;
    if (angleOf(text) === angleOf(q.textHi)
      && semanticSimilarity(coreA, coreShape(q.textHi)) >= 0.94)
      return true;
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

/**
 * Sawal ka TYPE (23 Dec, CL03 asal case): ek hi type ke sawal
 * (jaise scale par naapna) shabd badal-badal kar 4 baar aa gaye,
 * kitab ke baaki type gayab rahe. Type pehchan concept + poochhne
 * ke dhang se hoti hai — Hindi-English dono, sab classes.
 * Ek paper me ek type ki seema typeCapOf se lagegi; dusre type
 * khatm ho jayein tabhi seema dheeli hogi (chayan wala rasta).
 */
export function questionTypeOf(q: {
  textHi?: string; textEn?: string;
  figure?: { kind?: string } | null;
}): string {
  const t = `${q.textHi ?? ""} ${q.textEn ?? ""}`;
  const fig = q.figure?.kind ?? "";
  if (/खाली जगह|रिक्त स्थान|fill in the blank/i.test(t)) return "fill-blank";
  if (/में क्या अंतर|अंतर (लिखिए|बताइए)|difference between|distinguish between/i.test(t))
    return "difference";
  if (fig === "ruler" || /स्केल|पैमाना|\bscale\b|\bruler\b/i.test(t))
    return "scale-measure";
  if (/सभी रेखाखंडों के नाम|रेखाखंडों के नाम लिखिए|name all the line segments|name the line segments/i.test(t))
    return "name-segments";
  if (/कुल कितने रेखाखंड|how many line segments/i.test(t)) return "count-segments";
  if (/कौन-सी है|कौन सा है|which of these is|identify/i.test(t)
    && /किरण|रेखाखंड|रेखा|बिंदु|\bray\b|line segment|\bline\b|\bpoint\b/i.test(t))
    return "identify";
  if (/पक्का सिरा|दोनों सिरे|fixed end|two ends|starting point/i.test(t)
    && /किरण|रेखाखंड|\bray\b|segment/i.test(t)) return "ends";
  if (/सममिति|symmetry/i.test(t)) return "symmetry";
  if (/परिमाप|perimeter/i.test(t)) return "perimeter";
  if (/क्षेत्रफल|\barea\b/i.test(t)) return "area";
  if (/आयतन|volume/i.test(t)) return "volume";
  if (/पृष्ठीय|surface area/i.test(t)) return "surface-area";
  if (/कोण|angle|protractor|चाँदा/i.test(t)) return "angle";
  if (/त्रिज्या|व्यास|radius|diameter/i.test(t)) return "circle-measure";
  // Aam type: figure kind + poochhne ka dhang.
  const ask = /कितना|कितनी|कितने|how (much|many)|find|calculate|निकालिए/i.test(t)
    ? "find" : /लिखिए|write|name/i.test(t) ? "write"
    : /क्यों|why|explain|समझाइए/i.test(t) ? "why" : "ask";
  return `${fig || "text"}:${ask}`;
}

/** Ek type ek paper me zyada se zyada kitni baar (23 Dec). */
export const typeCapOf = (total: number): number =>
  total <= 10 ? 2 : total <= 30 ? 3 : Math.max(3, Math.ceil(total / 10));
