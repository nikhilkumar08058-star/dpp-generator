// Source/PDF dayra pakka (Manish 22 Dec raat, CL03 asal case):
// teen page (Point/Line/Line Segment/Ray, Measuring Line
// Segments, Name line segments in figures) diye, DPP me figure 0
// aaya aur square-area, circle-radius, polygon-naam wale sawal
// template pool se ghus gaye. Jaanch me kamzori mili:
//  1. PDF-bandish naam ke exact milan par tiki thi — "Line
//     segment" / "Line segments" jaisa chhota antar bandish
//     tod sakta tha.
//  2. Checker AI ko source page ka dayra dikhta hi nahi tha,
//     sirf chapter naam; refill me asal dayra save nahi hota tha.
//  3. Figure hisaab sirf prompt me tha, code ginti jaanchta
//     nahi tha.
// Is file me teeno ka code wala pakka niyam hai: naam ki pehchan
// chhote antar par na toote, concept seema save ho aur checker/
// refill/chayan teeno me lage, figure ginti code me gini jaye.
// Sab classes, DPP aur Test Paper dono, nayi class bhi.

/** Naam ko pehchan wale roop me lao: chhota-bada akshar, nishan,
 *  ekvachan-bahuvachan (segments->segment, quantities->quantity,
 *  lines->line) — chhota antar pehchan nahi todega. */
export function nameKey(name: string | undefined | null): string {
  return String(name ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => {
      if (/^[a-z]+$/.test(w)) {
        if (w.length > 4 && w.endsWith("ies")) return `${w.slice(0, -3)}y`;
        if (w.length > 4 && /(ses|xes|zes|ches|shes)$/.test(w)) return w.slice(0, -2);
        if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
      }
      return w;
    })
    .join(" ")
    .trim();
}

const STOP = new Set(["the", "of", "and", "in", "a", "an", "to", "for",
  "ka", "ki", "ke", "aur", "me", "mein"]);
function keyTokens(name: string | undefined | null): Set<string> {
  return new Set(nameKey(name).split(" ").filter((w) => w && !STOP.has(w)));
}

/** Do naam ek hi chapter/sub-topic ke hain kya — exact, ya ek
 *  dusre ke andar poora samaya ho ("Line segment" aur
 *  "Measuring Line Segments", "Geometry" aur "Basic Geometry").
 *  Alag vishay (Patterns / Symmetry) kabhi nahi milenge. */
export function namesMatch(a: string | undefined | null,
  b: string | undefined | null): boolean {
  const ka = nameKey(a), kb = nameKey(b);
  if (!ka || !kb) return false;
  if (ka === kb) return true;
  const ta = keyTokens(a), tb = keyTokens(b);
  if (!ta.size || !tb.size) return false;
  const [small, big] = ta.size <= tb.size ? [ta, tb] : [tb, ta];
  // Ek shabd wala chhota naam ("Money") bade naam ke andar ho to
  // wahi chapter parivar hai; par "Geometry" jaisa aam shabd
  // akele dusre bade chapter ko apna nahi banayega jab bade me
  // aur khaas shabd hon — isliye chhota naam kam se kam aadha
  // hissa ho bade ka, ya ek shabd wala khaas naam ho.
  if (![...small].every((w) => big.has(w))) return false;
  if (small.size === 1) {
    const only = [...small][0];
    const generic = new Set(["geometry", "maths", "math", "shapes",
      "shape", "numbers", "number", "jyamiti", "aakriti"]);
    if (generic.has(only) && big.size > 2) return false;
    return true;
  }
  return small.size * 2 >= big.size;
}

// Concept seema: har concept ke Hindi/English nishan. Source page
// se jo concept nikle wahi dayra; sawal me dayre se bahar ka
// khaas concept aaye to woh sawal bahar ka hai.
// Concept shabd Hindi (Devanagari + Roman) aur English dono me
// pakde jayein (Batch B, point 3): pehle "पंचभुज/षट्भुज" jaisa
// Hindi polygon naam list me hi nahi tha, isliye dayre se bahar
// ka polygon-naam sawal CL03 jaise dayre me bhi ghus jata tha.
// Aam niyam: har concept ke teeno roop — English, Devanagari,
// Roman Hindi — ek hi concept id par milein.
const CONCEPTS: [string, RegExp][] = [
  ["line-segment", /line segment|रेखाखंड|rekhakhand/i],
  ["ray", /\bray\b|किरण|\bkiran\b/i],
  ["point", /\bpoint\b|बिंदु|\bbindu\b/i],
  // "संख्या रेखा" number line hai, geometry wali rekha nahi.
  ["line", /\bline\b|(?<!संख्या\s)रेखा(?!खंड)|\brekha\b/i],
  ["number-line", /number line|संख्या रेखा|sankhya rekha/i],
  ["scale-measure", /\bscale\b|ruler|स्केल|पैमाना|नापकर|नाप कर|measure|measuring/i],
  ["angle", /\bangle|कोण|चाँदा|protractor/i],
  ["triangle", /triangle|त्रिभुज|समबाहु|समद्विबाहु|विषमबाहु|tribhuj/i],
  ["quadrilateral", /quadrilateral|चतुर्भुज|parallelogram|समांतर चतुर्भुज|rhombus|समचतुर्भुज|trapezium|trapezoid|समलंब|kite|पतंग|chaturbhuj/i],
  // Polygon ke saare naam: English, Devanagari, Roman — aur
  // "5 भुजाओं वाली बंद आकृति" jaisa varnan bhi.
  ["polygon-name", /polygon|pentagon|hexagon|heptagon|octagon|nonagon|decagon|बहुभुज|पंचभुज|षट्भुज|षटभुज|सप्तभुज|अष्टभुज|नवभुज|दशभुज|bahubhuj|panchbhuj|shatbhuj|saptbhuj|ashtbhuj|navbhuj|dashbhuj|closed figure|बंद आकृति|(?:\d+|पाँच|पांच|छह|छः|सात|आठ|नौ|दस)\s*(?:भुजा|भुजाओं|भुजाएँ|sides?)\s*(?:वाली|वाला|वाले|की|का|with)?\s*(?:बंद\s*)?(?:आकृति|figure)?|कितनी भुजाएँ|how many sides/i],
  ["circle", /circle|वृत्त|circular|अर्धवृत्त|जीवा|स्पर्श रेखा|त्रिज्यखंड|वृत्तखंड|\bvritt\b/i],
  ["radius-diameter", /radius|diameter|त्रिज्या|व्यास|trijya|vyaas/i],
  ["area", /\barea\b|क्षेत्रफल|kshetraphal/i],
  ["perimeter", /perimeter|circumference|परिमाप|परिधि|parimaap|paridhi/i],
  ["volume", /volume|आयतन|aayatan/i],
  ["surface-area", /surface area|पृष्ठीय क्षेत्रफल|पृष्ठ क्षेत्रफल|prishth/i],
  ["square-rectangle", /\bsquare\b|\brectangle\b|वर्ग(?!मूल)|आयत(?!न)|\bvarg\b|\baayat\b/i],
  ["cube-cuboid", /\bcube\b|cuboid|घनाभ|घन(?!ाभ|मूल)|\bghan\b|ghanabh/i],
  ["cylinder-cone-sphere", /cylinder|cone|sphere|hemisphere|frustum|बेलन|शंकु|गोला|अर्धगोला|छिन्नक|belan|shanku|\bgola\b/i],
  ["fraction", /fraction|भिन्न|\bbhinn\b/i],
  ["decimal", /decimal|दशमलव|dashamlav/i],
  ["percent", /percent|प्रतिशत|pratishat|%/i],
  ["profit-loss", /profit|loss|discount|लाभ|हानि|क्रय मूल्य|विक्रय मूल्य|छूट|बट्टा|laabh|haani/i],
  ["interest", /interest|ब्याज|byaaj/i],
  ["ratio-proportion", /ratio|proportion|अनुपात|समानुपात|समानुपाती|anupaat/i],
  ["algebra-equation", /equation|algebra|polynomial|quadratic|समीकरण|बीजगणित|बहुपद|द्विघात|चर\b|samikaran|beejganit/i],
  ["integer", /integer|पूर्णांक|ऋणात्मक|purnank/i],
  ["rational", /rational|irrational|परिमेय|अपरिमेय|parimey/i],
  ["exponent", /exponent|power|घातांक|घात\b|ghatank/i],
  ["square-root", /square root|वर्गमूल|vargmool/i],
  ["cube-root", /cube root|घनमूल|ghanmool/i],
  ["hcf-lcm", /\bhcf\b|\blcm\b|महत्तम|लघुत्तम/i],
  ["factor-multiple", /factor|multiple|prime number|composite number|गुणनखंड|अपवर्त्य|अपवर्तक|गुणज|अभाज्य/i],
  ["symmetry", /symmetry|सममिति|sammiti/i],
  ["pattern", /pattern|पैटर्न/i],
  ["sequence", /arithmetic progression|geometric progression|समांतर श्रेढ़ी|गुणोत्तर श्रेढ़ी|श्रेढ़ी|अनुक्रम/i],
  ["data-graph", /bar graph|pictograph|histogram|statistics|बार ग्राफ़|आँकड़े|आंकड़े|data handling|माध्य|माध्यक|माध्यिका|बहुलक|\bmean\b|\bmedian\b|\bmode\b/i],
  ["coordinate", /coordinate|निर्देशांक|quadrant|चतुर्थांश/i],
  ["trigonometry", /trigonometry|sin\b|cos\b|tan\b|त्रिकोणमिति|उन्नयन|अवनमन/i],
  ["probability", /probability|प्रायिकता|prayikta/i],
  ["money", /\bmoney\b|रुपये|रुपया|पैसा|पैसे/i],
  ["time-clock", /\bclock\b|घड़ी|समय|घंटे|मिनट/i],
  ["measurement-unit", /kilometre|kilometer|metre|meter|centimetre|centimeter|किलोमीटर|मीटर|सेमी|किलोग्राम|लीटर|litre|liter/i],
  ["parallel-lines", /parallel lines?|transversal|समांतर रेखा|तिर्यक रेखा/i],
  ["congruence-similar", /congruent|similar|सर्वांगसम|समरूप/i],
  ["heron", /heron|हीरोन/i],
  ["net-solid", /\bnet\b|जाल|faces|edges|vertices|फलक|कोर|शीर्ष/i],
];
// Aam hisaab wale concept akele bahar ka saboot nahi — segment ki
// lambai jodna-ghatana dayre ke andar hi hai.
const GENERIC_CONCEPTS = new Set(["measurement-unit", "money", "time-clock"]);
// Ek parivar: page me ek aaye to parivar ke baaki bhi dayre me
// (Point/Line/Segment/Ray ek hi page par padhaye jate hain).
const FAMILIES: { trigger: string[]; add: string[] }[] = [
  // Figure me line segment naam wale sawal me tribhuj/chaubhuj
  // aakriti ke roop me aata hai — woh dayre ke andar hai. Par
  // kon/kshetraphal/parimaap usi aakriti par poochha jaye to woh
  // concept alag hai aur dayre se bahar rukega. Isliye ye
  // parivar sirf point/line/segment/ray/scale se khulta hai,
  // tribhuj naam aane se kshetraphal nahi khulega.
  { trigger: ["point", "line", "line-segment", "ray", "scale-measure"],
    add: ["point", "line", "line-segment", "ray", "scale-measure",
      "triangle", "quadrilateral"] },
  { trigger: ["circle"], add: ["circle", "radius-diameter", "area", "perimeter"] },
  { trigger: ["triangle"], add: ["triangle", "angle", "area", "perimeter", "polygon-name"] },
  { trigger: ["quadrilateral"], add: ["quadrilateral", "angle", "area", "perimeter", "polygon-name"] },
  // Polygon-naam wala chapter: tribhuj/chaubhuj/varg/aayat ke
  // naam, bhujayein aur kon usi dayre me hain — kshetraphal
  // apne-aap nahi khulega, woh alag concept hai.
  { trigger: ["polygon-name"], add: ["polygon-name", "triangle",
      "quadrilateral", "square-rectangle", "angle", "net-solid"] },
  { trigger: ["cube-cuboid"], add: ["cube-cuboid", "volume", "surface-area"] },
  { trigger: ["cylinder-cone-sphere"],
    add: ["cylinder-cone-sphere", "volume", "surface-area", "radius-diameter"] },
  { trigger: ["percent"], add: ["percent", "profit-loss", "interest"] },
  { trigger: ["area", "perimeter"], add: ["area", "perimeter"] },
  { trigger: ["volume", "surface-area"], add: ["volume", "surface-area"] },
  { trigger: ["square-rectangle"], add: ["square-rectangle", "area", "perimeter", "polygon-name"] },
  { trigger: ["fraction", "decimal", "percent"],
    add: ["fraction", "decimal", "percent"] },
  { trigger: ["ratio-proportion"], add: ["ratio-proportion", "percent"] },
  { trigger: ["rational"], add: ["rational", "integer", "fraction",
      "decimal", "exponent", "square-root", "number-line"] },
  { trigger: ["exponent"], add: ["exponent", "square-root", "cube-root"] },
  { trigger: ["hcf-lcm"], add: ["hcf-lcm", "factor-multiple"] },
  { trigger: ["number-line"], add: ["number-line", "integer",
      "fraction", "decimal", "rational"] },
  { trigger: ["sequence"], add: ["sequence", "algebra-equation"] },
  // Symmetry me aakriti figure ke roop me aati hai — aayat/varg/
  // tribhuj/vritt ki sammiti rekha dayre ke andar hai.
  { trigger: ["symmetry"], add: ["symmetry", "triangle",
      "quadrilateral", "square-rectangle", "circle", "polygon-name",
      "line", "angle", "parallel-lines"] },
];

export function conceptsIn(texts: (string | undefined | null)[]): string[] {
  const joined = texts.filter(Boolean).join("\n");
  if (!joined.trim()) return [];
  const found = new Set<string>();
  for (const [id, re] of CONCEPTS) if (re.test(joined)) found.add(id);
  return [...found];
}

/** Dayra pakka karo: mile concept + unke parivar. */
export function scopeWithFamilies(concepts: string[]): string[] {
  const original = new Set(concepts);
  const out = new Set(concepts);
  // Sirf asal concept se parivar khulega — jude hue concept se
  // dusra parivar nahi khulega (segment se varg aakriti aayi to
  // kshetraphal apne-aap dayre me nahi ghusega).
  for (const fam of FAMILIES)
    if (fam.trigger.some((c) => original.has(c)))
      fam.add.forEach((c) => out.add(c));
  // Segment-naam wale dayre me tribhuj/chaubhuj sirf aakriti hai
  // — unse kshetraphal/parimaap/kon apne-aap dayre me nahi
  // ghusega, jab tak woh concept asal dayre me saaf na ho.
  const segmentDayra = ["point", "line", "line-segment", "ray"]
    .some((c) => original.has(c));
  if (segmentDayra) {
    for (const c of ["area", "perimeter", "angle", "volume",
      "surface-area", "circle", "radius-diameter", "polygon-name"])
      if (!original.has(c)) out.delete(c);
  }
  return [...out];
}

/** Khaas concept (aam naap/paisa/samay chhod kar). */
export const specificConceptsIn = (
  texts: (string | undefined | null)[],
): string[] => conceptsIn(texts).filter((c) => !GENERIC_CONCEPTS.has(c));

// Aam chapter naam ka dayra (Batch B, point 9): sirf "Geometry"
// naam ho to pehle dayra khaali reh jata tha aur bandish poori
// AI ke bharose thi — bahar ka (bhinn/pratishat/beejganit)
// sawal bhi rukta nahi tha. Ab aam naam par bhi us vishay ka
// chauda par pakka dayra banta hai. Ye dayra sirf tab lagega
// jab koi khaas concept na mile — "Geometry + Line segment"
// me khaas segment dayra hi chalega, chauda dayra use kholega
// nahi (CL03 bandish waisi hi tang rahegi).
const GENERIC_SCOPES: [RegExp, string[]][] = [
  [/geometry|geometrical|ज्यामिति|रेखागणित|jyamiti/i,
    ["point", "line", "line-segment", "ray", "scale-measure",
      "angle", "triangle", "quadrilateral", "polygon-name",
      "circle", "radius-diameter", "area", "perimeter",
      "square-rectangle", "parallel-lines", "congruence-similar",
      "symmetry", "net-solid", "heron"]],
  [/shapes?|आकृति|aakriti/i,
    ["point", "line", "line-segment", "ray", "angle", "triangle",
      "quadrilateral", "polygon-name", "circle", "radius-diameter",
      "square-rectangle", "symmetry", "net-solid", "area",
      "perimeter"]],
  [/mensuration|क्षेत्रमिति/i,
    ["area", "perimeter", "volume", "surface-area", "triangle",
      "quadrilateral", "polygon-name", "circle", "radius-diameter",
      "square-rectangle", "cube-cuboid", "cylinder-cone-sphere",
      "heron", "angle"]],
  [/arithmetic|commercial maths|अंकगणित/i,
    ["fraction", "decimal", "percent", "profit-loss", "interest",
      "ratio-proportion", "hcf-lcm", "factor-multiple", "integer"]],
  [/number system|संख्या पद्धति/i,
    ["integer", "rational", "fraction", "decimal", "exponent",
      "square-root", "cube-root", "hcf-lcm", "factor-multiple",
      "number-line"]],
  [/\bnumbers?\b|संख्या/i,
    ["integer", "rational", "fraction", "decimal", "hcf-lcm",
      "factor-multiple", "number-line", "exponent", "square-root"]],
];
export function genericScopeOf(
  texts: (string | undefined | null)[],
): string[] {
  const joined = texts.filter(Boolean).join("\n");
  for (const [re, scope] of GENERIC_SCOPES)
    if (re.test(joined)) return [...scope];
  return [];
}

/** Source se dayra: chapter/sub-topic naam + note + pattern +
 *  reference sawal — jo concept mile wahi seema. Khaas concept
 *  na mile to aam chapter naam (Geometry/Shapes/Mensuration)
 *  ka chauda dayra; woh bhi na ho to khaali — galat rok nahi. */
export function sourceScopeOf(texts: (string | undefined | null)[]): string[] {
  const found = specificConceptsIn(texts);
  if (!found.length) return genericScopeOf(texts);
  return scopeWithFamilies(found);
}

/**
 * Har raste ka dayra ek jagah tay (Batch B, point 4/9): kami
 * bharne (deficit/last-resort) wale raste me pehle dayra
 * bhejta hi nahi tha jab PDF-backed na ho, aur AI refill sawal
 * bina dayra-check paper me aa jata tha. Kram pakka hai:
 *  1. Save kiya source dayra (PDF/page se) — sabse upar.
 *  2. Chapter/sub-topic naam ka khaas concept.
 *  3. Reference/bank pattern sawalo ka concept (naam aam ho
 *     to asal pattern hi tang dayra hai).
 *  4. Aam chapter naam ka chauda dayra (Geometry jaisa).
 * Koi bhi rasta ho, dayra yahin se bane aur check lage.
 */
export function resolveScope(opts: {
  saved?: string[] | null;
  names?: (string | undefined | null)[];
  referenceTexts?: (string | undefined | null)[];
}): string[] {
  const saved = (opts.saved ?? []).filter(Boolean);
  if (saved.length) return scopeWithFamilies(saved);
  const nameSpecific = specificConceptsIn(opts.names ?? []);
  if (nameSpecific.length) return scopeWithFamilies(nameSpecific);
  const refSpecific = specificConceptsIn(opts.referenceTexts ?? []);
  if (refSpecific.length) return scopeWithFamilies(refSpecific);
  return genericScopeOf(opts.names ?? []);
}

/** Dayre se bahar ke sawal hata do — har raste ka aakhiri gate. */
export function filterByScope<T extends { textHi?: string; textEn?: string }>(
  questions: T[], scope: string[] | undefined | null,
): T[] {
  if (!scope?.length) return questions;
  return questions.filter((q) => !questionOutOfScope(q, scope));
}

/** Sawal dayre se bahar hai kya. Dayra khaali ho to rok nahi
 *  (purana record, dayra save nahi tha — sawal band nahi hoga,
 *  sirf pakke dayre par rok lagegi). */
export function questionOutOfScope(
  q: { textHi?: string; textEn?: string },
  scope: string[] | undefined | null,
): boolean {
  if (!scope?.length) return false;
  const allowed = new Set(scopeWithFamilies(scope));
  let qConcepts = conceptsIn([q.textHi, q.textEn])
    .filter((c) => !GENERIC_CONCEPTS.has(c));
  if (!qConcepts.length) return false;
  // Polygon sirf aakriti ke roop me ho aur sawal uske
  // rekhakhand ginna/naam karna ho ("षट्भुज की भुजाएँ
  // रेखाखंड हैं, कुल कितने रेखाखंड हैं?") to woh segment
  // dayre ke andar hai — tribhuj/chaubhuj aakriti jaisa hi.
  // Par polygon ka naam/bhujayein poochhna ("पंचभुज की कितनी
  // भुजाएँ होती हैं?") segment dayre se bahar hi rukega,
  // kyunki wahan rekhakhand wala concept hai hi nahi.
  if (allowed.has("line-segment") && qConcepts.includes("line-segment")
    && !allowed.has("polygon-name"))
    qConcepts = qConcepts.filter((c) => c !== "polygon-name");
  // Varg/aayat sirf aakriti ke roop me ho aur sawal uske
  // rekhakhand naam/ginna ho to dayre ke andar hai. Par jude
  // vargo se bane aayat ki lambai jaisa sawal (CL03 DPP 3
  // sawal 8) segment dayre se bahar hai — woh varg-aayat ka
  // sawal hai, rekhakhand naam wala nahi (23 Dec).
  if (allowed.has("line-segment") && qConcepts.includes("square-rectangle")
    && !allowed.has("square-rectangle")) {
    const text = `${q.textHi ?? ""} ${q.textEn ?? ""}`;
    const namingOnly = /रेखाखंडों के नाम|सभी रेखाखंड|कुल कितने रेखाखंड|name (all )?the line segments|how many line segments/i.test(text)
      && !/जुड़े|जोड़कर|joined|लंबाई कितनी|length of the (rectangle|square)|भुजा कितनी/i.test(text);
    if (namingOnly)
      qConcepts = qConcepts.filter((c) => c !== "square-rectangle");
  }
  // Sawal ka koi khaas concept dayre me hi nahi — bahar ka sawal.
  // (CL03: square-area, circle-radius, polygon-naam aise hi ruke.)
  return qConcepts.some((c) => !allowed.has(c));
}

/** Source me figure ho to batch/paper me kam se kam chauthai
 *  figure sawal — ginti code me pakki, sirf prompt me nahi. */
export const figureQuotaOf = (total: number) =>
  total > 0 ? Math.ceil(total / 4) : 0;

export function neededFigureCount<T extends {
  textHi?: string; textEn?: string; figure?: unknown;
}>(questions: T[], isNeeded: (q: T) => boolean): number {
  return questions.filter((q) => q.figure && isNeeded(q)).length;
}

/** Sub-topic pehchan zyada sakht: ek shabd wala sub-topic
 *  ("Patterns") dusre bade naam ("Symmetry and Patterns") ke
 *  andar hone se usi ka nahi ho jayega — warna Patterns chune
 *  par Symmetry ke sawal ghusenge. Ekvachan-bahuvachan chalega. */
export function subNamesMatch(a: string | undefined | null,
  b: string | undefined | null): boolean {
  const ka = nameKey(a), kb = nameKey(b);
  if (!ka || !kb) return false;
  if (ka === kb) return true;
  const ta = keyTokens(a), tb = keyTokens(b);
  if (ta.size < 2 || tb.size < 2) return false;
  const [small, big] = ta.size <= tb.size ? [ta, tb] : [tb, ta];
  return [...small].every((w) => big.has(w)) && small.size * 2 >= big.size;
}

/** Kuch concept khud figure wale hain — Symmetry, kon naapna,
 *  scale, graph, segment naam. Aise chapter/sub-topic me source
 *  figure save na ho tab bhi figure hisaab lagega, warna MJ 05
 *  Symmetry jaisa case hoga: percentage diya, figure aaya hi
 *  nahi (Manish 22 Dec raat). */
const FIGURE_CONCEPTS = new Set([
  "symmetry", "angle", "scale-measure", "line-segment", "point",
  "ray", "parallel-lines", "data-graph", "coordinate", "circle",
  "triangle", "quadrilateral", "trigonometry", "net-solid",
  "polygon-name",
]);
export const scopeHasFigureConcept = (scope: string[]) =>
  scope.some((c) => FIGURE_CONCEPTS.has(c));
