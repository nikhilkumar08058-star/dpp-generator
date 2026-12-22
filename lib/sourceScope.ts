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
const CONCEPTS: [string, RegExp][] = [
  ["line-segment", /line segment|रेखाखंड/i],
  ["ray", /\bray\b|किरण/i],
  ["point", /\bpoint\b|बिंदु/i],
  ["line", /\bline\b|रेखा(?!खंड)/i],
  ["scale-measure", /\bscale\b|ruler|स्केल|पैमाना|नापकर|नाप कर|measure|measuring/i],
  ["angle", /\bangle|कोण|चाँदा|protractor/i],
  ["triangle", /triangle|त्रिभुज/i],
  ["quadrilateral", /quadrilateral|चतुर्भुज|parallelogram|समांतर चतुर्भुज|rhombus|समचतुर्भुज|trapezium|समलंब|kite|पतंग/i],
  ["polygon-name", /polygon|बहुभुज|closed figure with|बंद आकृति/i],
  ["circle", /circle|वृत्त|circular/i],
  ["radius-diameter", /radius|diameter|त्रिज्या|व्यास/i],
  ["area", /\barea\b|क्षेत्रफल/i],
  ["perimeter", /perimeter|परिमाप|परिधि/i],
  ["volume", /volume|आयतन/i],
  ["surface-area", /surface area|पृष्ठीय क्षेत्रफल|पृष्ठ क्षेत्रफल/i],
  ["square-rectangle", /\bsquare\b|\brectangle\b|वर्ग|आयत/i],
  ["cube-cuboid", /\bcube\b|cuboid|घनाभ|घन(?!ाभ)/i],
  ["cylinder-cone-sphere", /cylinder|cone|sphere|hemisphere|बेलन|शंकु|गोला|अर्धगोला/i],
  ["fraction", /fraction|भिन्न/i],
  ["decimal", /decimal|दशमलव/i],
  ["percent", /percent|प्रतिशत|%/i],
  ["profit-loss", /profit|loss|लाभ|हानि|क्रय मूल्य|विक्रय मूल्य/i],
  ["interest", /interest|ब्याज/i],
  ["ratio-proportion", /ratio|proportion|अनुपात|समानुपात/i],
  ["algebra-equation", /equation|algebra|समीकरण|बीजगणित|चर\b/i],
  ["integer", /integer|पूर्णांक|ऋणात्मक/i],
  ["rational", /rational number|परिमेय/i],
  ["exponent", /exponent|power|घातांक|घात\b/i],
  ["square-root", /square root|वर्गमूल/i],
  ["cube-root", /cube root|घनमूल/i],
  ["hcf-lcm", /\bhcf\b|\blcm\b|महत्तम|लघुत्तम/i],
  ["factor-multiple", /factor|multiple|गुणनखंड|अपवर्त्य|अभाज्य/i],
  ["symmetry", /symmetry|सममिति/i],
  ["pattern", /pattern|पैटर्न/i],
  ["data-graph", /bar graph|pictograph|histogram|बार ग्राफ़|आँकड़े|आंकड़े|data handling/i],
  ["coordinate", /coordinate|निर्देशांक|quadrant|चतुर्थांश/i],
  ["trigonometry", /trigonometry|sin\b|cos\b|tan\b|त्रिकोणमिति|उन्नयन|अवनमन/i],
  ["probability", /probability|प्रायिकता/i],
  ["money", /\bmoney\b|रुपये|रुपया|पैसा|पैसे/i],
  ["time-clock", /\bclock\b|घड़ी|समय|घंटे|मिनट/i],
  ["measurement-unit", /kilometre|kilometer|metre|meter|centimetre|centimeter|किलोमीटर|मीटर|सेमी|किलोग्राम|लीटर|litre|liter/i],
  ["parallel-lines", /parallel|समांतर रेखा/i],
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
      "triangle", "quadrilateral", "square-rectangle"] },
  { trigger: ["circle"], add: ["circle", "radius-diameter", "area", "perimeter"] },
  { trigger: ["triangle"], add: ["triangle", "angle", "area", "perimeter"] },
  { trigger: ["quadrilateral"], add: ["quadrilateral", "angle", "area", "perimeter"] },
  { trigger: ["cube-cuboid"], add: ["cube-cuboid", "volume", "surface-area"] },
  { trigger: ["cylinder-cone-sphere"],
    add: ["cylinder-cone-sphere", "volume", "surface-area", "radius-diameter"] },
  { trigger: ["percent"], add: ["percent", "profit-loss", "interest"] },
  { trigger: ["area", "perimeter"], add: ["area", "perimeter"] },
  { trigger: ["volume", "surface-area"], add: ["volume", "surface-area"] },
  { trigger: ["square-rectangle"], add: ["square-rectangle", "area", "perimeter"] },
  { trigger: ["fraction", "decimal", "percent"],
    add: ["fraction", "decimal", "percent"] },
  { trigger: ["ratio-proportion"], add: ["ratio-proportion", "percent"] },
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

/** Source se dayra: chapter/sub-topic naam + note + pattern +
 *  reference sawal — jo concept mile wahi seema. Sirf aam concept
 *  milein (naap/paisa) to dayra khaali — galat rok nahi lagegi. */
export function sourceScopeOf(texts: (string | undefined | null)[]): string[] {
  const found = conceptsIn(texts).filter((c) => !GENERIC_CONCEPTS.has(c));
  if (!found.length) return [];
  return scopeWithFamilies(found);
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
  const qConcepts = conceptsIn([q.textHi, q.textEn])
    .filter((c) => !GENERIC_CONCEPTS.has(c));
  if (!qConcepts.length) return false;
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
]);
export const scopeHasFigureConcept = (scope: string[]) =>
  scope.some((c) => FIGURE_CONCEPTS.has(c));
