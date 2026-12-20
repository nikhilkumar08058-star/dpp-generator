// Thinking-angle templates (set I): chapters ch11–ch15, 60 per chapter.
// Directions rotate: direct, reverse, mistake, pattern, real-life,
// why-proof, two-concept, estimate, table-graph, statement (~6 each/chapter).
// Every answer is computed in code from the numbers printed in the question.
// Where a numeric circle value is needed, pi = 22/7 is stated in the question.
export interface Draft {
  topicId: string;
  textHi: string;
  textEn: string;
  answer: string;
  solutionHi: string;
  solutionEn: string;
  direction?: string;
}
export type Template = (r: () => number, d: number) => Draft;

const ri = (r: () => number, lo: number, hi: number) =>
  lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: () => number, arr: readonly T[]): T =>
  arr[Math.floor(r() * arr.length)];
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const frac = (a: number, b: number) => {
  const g = gcd(a, b) || 1; let x = a / g, y = b / g;
  if (y < 0) { x = -x; y = -y; }
  return y === 1 ? String(x) : `${x}/${y}`;
};
const fmt = (x: number) => {
  const y = Math.round(x * 100) / 100;
  return Number.isInteger(y) ? String(y) : String(y);
};
const mk = (topicId: string, direction: string, answer: string, textHi: string, textEn: string,
  solutionHi: string, solutionEn: string): Draft =>
  ({ topicId, textHi, textEn, answer, solutionHi, solutionEn, direction });
const NAMES: readonly (readonly [string, string])[] = [
  ["रमेश", "Ramesh"], ["सुनीता", "Sunita"], ["अमित", "Amit"], ["पूजा", "Pooja"],
  ["विकास", "Vikas"], ["नेहा", "Neha"], ["सुरेश", "Suresh"], ["काजल", "Kajal"],
  ["रोहित", "Rohit"], ["अंजली", "Anjali"], ["मोहन", "Mohan"], ["गीता", "Geeta"],
  ["दीपक", "Deepak"], ["प्रिया", "Priya"], ["अर्जुन", "Arjun"], ["स्नेहा", "Sneha"],
];
const nm = (r: () => number) => pick(r, NAMES);
const PI = 22 / 7;
const sum = (a: readonly number[]) => a.reduce((s, x) => s + x, 0);
const mean = (a: readonly number[]) => sum(a) / a.length;
const med = (a: readonly number[]) => {
  const s = [...a].sort((x, y) => x - y), n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};
const sorted = (a: readonly number[]) => [...a].sort((x, y) => x - y);
const lst = (a: readonly number[]) => a.join(", ");
const modeOf = (a: readonly number[]) => {
  let best = a[0], bestC = 0;
  for (const x of a) { const c = a.filter((y) => y === x).length; if (c > bestC) { bestC = c; best = x; } }
  return { mode: best, count: bestC };
};
const TRIPLES: readonly (readonly [number, number, number])[] = [
  [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37],
];
const triple = (r: () => number) => {
  const [a, b, c] = pick(r, TRIPLES); const k = ri(r, 1, 14);
  return [a * k, b * k, c * k] as const;
};

export const THINKING_EXTRA_I: Record<string, Template[]> = {
  // ================= ch11 Constructions =================
  ch11: [
    (r) => { const m = ri(r, 2, 9), n = ri(r, 1, 8), u = ri(r, 2, 14), ab = (m + n) * u;
      return mk("ch11-divide", "direct", `${m * u} सेमी और ${n * u} सेमी`,
        `रेखाखंड AB = ${ab} सेमी को बिंदु P अनुपात ${m}:${n} में बाँटता है। AP और PB की लंबाइयाँ निकालिए और जाँचिए कि उनका योग AB है।`,
        `Point P divides segment AB = ${ab} cm in the ratio ${m}:${n}. Find AP and PB and check that their sum is AB.`,
        `कुल भाग ${m + n}, एक भाग = ${ab}÷${m + n} = ${u} सेमी। AP = ${m}×${u} = ${m * u} सेमी, PB = ${n}×${u} = ${n * u} सेमी; योग ${m * u + n * u} = ${ab} सेमी ✓।`,
        `Total parts ${m + n}, one part = ${ab}÷${m + n} = ${u} cm. AP = ${m}×${u} = ${m * u} cm, PB = ${n}×${u} = ${n * u} cm; sum ${m * u + n * u} = ${ab} cm. `); },
    (r) => { const [rad, t, op] = triple(r);
      return mk("ch11-tangents", "reverse", `${rad} सेमी`,
        `बाहरी बिंदु P से स्पर्श रेखा की लंबाई ${t} सेमी और केंद्र O से OP = ${op} सेमी है। वृत्त की त्रिज्या उलटी गणना से निकालिए।`,
        `The tangent from external point P is ${t} cm long and OP = ${op} cm from centre O. Find the radius of the circle by reverse calculation.`,
        `त्रिज्या OA स्पर्श रेखा पर लंब है, इसलिए OA² = OP² − PA² = ${op * op} − ${t * t} = ${rad * rad}, अतः त्रिज्या = ${rad} सेमी।`,
        `Radius OA is perpendicular to the tangent, so OA² = OP² − PA² = ${op * op} − ${t * t} = ${rad * rad}, hence radius = ${rad} cm.`); },
    (r) => { const m = ri(r, 3, 9), n = ri(r, 2, m - 1), u = ri(r, 2, 11), ab = (m + n) * u; const [h, e] = nm(r);
      return mk("ch11-divide", "mistake", `AP = ${m * u} सेमी`,
        `${h} ने AB = ${ab} सेमी को ${m}:${n} में बाँटते समय AP = (${m}/${n})×${ab} = ${fmt(m * ab / n)} सेमी लिखा। यह AB से बड़ा क्यों असंभव है? गलती पकड़कर सही AP निकालिए।`,
        `${e} divided AB = ${ab} cm in ratio ${m}:${n} and wrote AP = (${m}/${n})×${ab} = ${fmt(m * ab / n)} cm. Why is a part bigger than AB impossible? Spot the mistake and find correct AP.`,
        `भाग पूरे से बड़ा नहीं हो सकता। हर में कुल भाग ${m}+${n} = ${m + n} आएगा: AP = (${m}/${m + n})×${ab} = ${m * u} सेमी।`,
        `A part cannot exceed the whole. The denominator must be total parts ${m}+${n} = ${m + n}: AP = (${m}/${m + n})×${ab} = ${m * u} cm.`); },
    (r) => { const k = ri(r, 5, 28);
      return mk("ch11-tangents", "pattern", `त्रिज्या ${3 * k} सेमी, स्पर्श रेखा ${4 * k} सेमी`,
        `तालिका: OP = 5 पर त्रिज्या 3, स्पर्श रेखा 4; OP = 10 पर 6 और 8; OP = 20 पर 12 और 16 (सेमी)। पैटर्न से OP = ${5 * k} सेमी के लिए त्रिज्या और स्पर्श रेखा बताइए तथा कारण लिखिए।`,
        `Table: OP = 5 gives radius 3, tangent 4; OP = 10 gives 6 and 8; OP = 20 gives 12 and 16 (cm). From the pattern give radius and tangent for OP = ${5 * k} cm with reason.`,
        `हर पंक्ति 3-4-5 समकोण त्रिभुज का गुणज है। OP = 5×${k}, इसलिए त्रिज्या = 3×${k} = ${3 * k} सेमी और स्पर्श रेखा = 4×${k} = ${4 * k} सेमी।`,
        `Each row is a multiple of the 3-4-5 right triangle. OP = 5×${k}, so radius = 3×${k} = ${3 * k} cm and tangent = 4×${k} = ${4 * k} cm.`); },
    (r) => { const m = ri(r, 3, 8), n = ri(r, 2, 7), u = ri(r, 3, 15), tot = (m + n) * u;
      return mk("ch11-divide", "real-life", `${m * u} मी और ${n * u} मी, अंतर ${Math.abs(m - n) * u} मी`,
        `एक प्लॉट की सामने की चौड़ाई ${tot} मीटर दो भाइयों में ${m}:${n} अनुपात में बँटनी है। हर भाई की चौड़ाई और दोनों का अंतर निकालिए।`,
        `The front width ${tot} m of a plot is to be shared by two brothers in ratio ${m}:${n}. Find each width and their difference.`,
        `एक भाग = ${tot}÷${m + n} = ${u} मी। चौड़ाइयाँ ${m * u} मी और ${n * u} मी; अंतर = ${Math.abs(m - n) * u} मी।`,
        `One part = ${tot}÷${m + n} = ${u} m. Widths are ${m * u} m and ${n * u} m; difference = ${Math.abs(m - n) * u} m.`); },
    (r) => { const th = 2 * ri(r, 12, 42);
      return mk("ch11-tangents", "why-proof", `∠OAP = 90°, ∠AOP = ${90 - th}°`,
        `P से खींची स्पर्श रेखा PA वृत्त को A पर छूती है और ∠APO = ${th}° है (O केंद्र)। ∠OAP और ∠AOP निकालिए तथा बताइए कि त्रिज्या स्पर्श रेखा पर लंब क्यों होती है।`,
        `Tangent PA from P touches the circle at A and angle APO = ${th}° (O centre). Find angles OAP and AOP and explain why radius is perpendicular to tangent.`,
        `स्पर्श बिंदु पर त्रिज्या स्पर्श रेखा पर लंब होती है, इसलिए ∠OAP = 90°। त्रिभुज OAP में ∠AOP = 180° − 90° − ${th}° = ${90 - th}°।`,
        `Radius to point of contact is perpendicular to tangent, so angle OAP = 90°. In triangle OAP, angle AOP = 180° − 90° − ${th}° = ${90 - th}°.`); },
    (r) => { const m = pick(r, [4, 6, 8, 10]), n = ri(r, 1, 9), u = ri(r, 2, 10), ab = (m + n) * u, ap = m * u;
      return mk("ch11-divide", "two-concept", `${ap / 2} सेमी`,
        `AB = ${ab} सेमी को P अनुपात ${m}:${n} में बाँटता है और M, AP का मध्य-बिंदु है। A से M की दूरी AM दो चरणों में निकालिए।`,
        `P divides AB = ${ab} cm in ratio ${m}:${n} and M is midpoint of AP. Find AM in two steps.`,
        `AP = (${m}/${m + n})×${ab} = ${ap} सेमी। M मध्य-बिंदु है, इसलिए AM = ${ap}÷2 = ${ap / 2} सेमी।`,
        `AP = (${m}/${m + n})×${ab} = ${ap} cm. M is midpoint, so AM = ${ap}÷2 = ${ap / 2} cm.`); },
    (r) => { const rad = ri(r, 4, 18), op = rad + ri(r, 3, 16), sq = op * op - rad * rad, lo = Math.floor(Math.sqrt(sq));
      return mk("ch11-tangents", "estimate", `${lo} और ${lo + 1} सेमी के बीच, लगभग ${fmt(Math.sqrt(sq))} सेमी`,
        `त्रिज्या ${rad} सेमी और OP = ${op} सेमी है। बिना कैलकुलेटर अंदाज़ा लगाइए कि स्पर्श रेखा किन दो क्रमागत पूर्णांकों के बीच है; वर्गों से जाँच दिखाइए।`,
        `Radius is ${rad} cm and OP = ${op} cm. Without calculator estimate between which consecutive integers the tangent lies; show square check.`,
        `स्पर्श रेखा² = ${op}²−${rad}² = ${sq}। ${lo}² = ${lo * lo} < ${sq} < ${(lo + 1) * (lo + 1)} = ${lo + 1}², इसलिए लंबाई ${lo}–${lo + 1} सेमी के बीच, लगभग ${fmt(Math.sqrt(sq))} सेमी।`,
        `Tangent² = ${op}²−${rad}² = ${sq}. ${lo}² = ${lo * lo} < ${sq} < ${(lo + 1) * (lo + 1)} = ${lo + 1}², so length is between ${lo} and ${lo + 1} cm, about ${fmt(Math.sqrt(sq))} cm.`); },
    (r) => { const u = ri(r, 2, 9), p = ri(r, 3, 9), q = p + ri(r, 2, 6), tot = q + ri(r, 2, 8);
      return mk("ch11-divide", "table-graph", `AP:PB = ${frac(p, tot - p).replace("/", ":")}, AQ:QB = ${frac(q, tot - q).replace("/", ":")}`,
        `AB पर A से दूरियों की तालिका: P = ${p * u} सेमी, Q = ${q * u} सेमी, B = ${tot * u} सेमी। तालिका पढ़कर AP:PB और AQ:QB सरल अनुपात में निकालिए।`,
        `Table of distances from A on AB: P = ${p * u} cm, Q = ${q * u} cm, B = ${tot * u} cm. Reading it, find AP:PB and AQ:QB in simplest form.`,
        `PB = ${tot * u}−${p * u} = ${(tot - p) * u}, इसलिए AP:PB = ${p}:${tot - p} = ${frac(p, tot - p).replace("/", ":")}। QB = ${(tot - q) * u}, इसलिए AQ:QB = ${q}:${tot - q} = ${frac(q, tot - q).replace("/", ":")}।`,
        `PB = ${tot * u}−${p * u} = ${(tot - p) * u}, so AP:PB = ${p}:${tot - p} = ${frac(p, tot - p).replace("/", ":")}. QB = ${(tot - q) * u}, so AQ:QB = ${q}:${tot - q} = ${frac(q, tot - q).replace("/", ":")}.`); },
    (r) => { const rad = ri(r, 6, 20), a = rad - ri(r, 1, 5), c = rad + ri(r, 1, 9);
      return mk("ch11-tangents", "statement", `गलत; क्रमशः 0, 1, 2 स्पर्श रेखाएँ`,
        `त्रिज्या ${rad} सेमी के वृत्त में P केंद्र से ${a} सेमी, Q ${rad} सेमी और R ${c} सेमी दूर है। कथन "हर बिंदु से दो स्पर्श रेखाएँ बनती हैं" सही है या गलत? हर बिंदु की संख्या तर्क सहित लिखिए।`,
        `For radius ${rad} cm, P is ${a} cm, Q is ${rad} cm and R is ${c} cm from centre. Is "two tangents from every point" true? Give number for each point with reasoning.`,
        `गलत। P अंदर है (${a} < ${rad}) इसलिए 0, Q वृत्त पर है इसलिए 1, R बाहर है (${c} > ${rad}) इसलिए 2 स्पर्श रेखाएँ।`,
        `False. P is inside (${a} < ${rad}) so 0, Q is on circle so 1, R is outside (${c} > ${rad}) so 2 tangents.`); },
    (r) => { const [rad, t, op] = triple(r);
      return mk("ch11-tangents", "direct", `${t} सेमी`,
        `त्रिज्या ${rad} सेमी वाले वृत्त के केंद्र O से ${op} सेमी दूर बिंदु P से स्पर्श रेखा खींची गई है। उसकी लंबाई पाइथागोरस से निकालिए।`,
        `A tangent is drawn from P, ${op} cm from centre O of a circle of radius ${rad} cm. Find its length by Pythagoras.`,
        `स्पर्श रेखा² = OP²−त्रिज्या² = ${op * op}−${rad * rad} = ${t * t}, इसलिए लंबाई = ${t} सेमी।`,
        `Tangent² = OP²−radius² = ${op * op}−${rad * rad} = ${t * t}, so length = ${t} cm.`); },
    (r) => { const m = ri(r, 1, 7), n = ri(r, 1, 7), u = ri(r, 2, 9), a = ri(r, -12, 8), p = a + m * u, b = a + (m + n) * u;
      return mk("ch11-divide", "reverse", `B = ${b}`,
        `संख्या रेखा पर A = ${a} और P = ${p} है। P, AB को ${m}:${n} में बाँटता है (A और B के बीच)। B की स्थिति उलटी सोच से निकालिए।`,
        `On number line A = ${a} and P = ${p}. P divides AB in ratio ${m}:${n} between A and B. Find position of B by reverse thinking.`,
        `AP = ${p}−(${a}) = ${m * u}; एक भाग = ${m * u}÷${m} = ${u}; PB = ${n * u}; B = ${p}+${n * u} = ${b}।`,
        `AP = ${p}−(${a}) = ${m * u}; one part = ${m * u}÷${m} = ${u}; PB = ${n * u}; B = ${p}+${n * u} = ${b}.`); },
    (r) => { const [rad, t, op] = triple(r); const [h, e] = nm(r);
      return mk("ch11-tangents", "mistake", `${t} सेमी`,
        `${h} ने त्रिज्या ${rad} सेमी, OP = ${op} सेमी के लिए स्पर्श रेखा ${op}+${rad} = ${op + rad} सेमी लिखी। गलती समझाकर सही लंबाई निकालिए।`,
        `${e} wrote tangent as ${op}+${rad} = ${op + rad} cm for radius ${rad} cm, OP = ${op} cm. Explain mistake and find correct length.`,
        `OP कर्ण है, लंबाई जोड़ से नहीं मिलती: √(${op}²−${rad}²) = √${t * t} = ${t} सेमी।`,
        `OP is hypotenuse, length is not a sum: √(${op}²−${rad}²) = √${t * t} = ${t} cm.`); },
    (r) => { const L = 12 * ri(r, 5, 45), k = pick(r, [5, 6, 8, 10, 12].filter((x) => L % x === 0));
      return mk("ch11-divide", "pattern", `${L / k} सेमी; n भागों में ${L}/n सेमी`,
        `तालिका: ${L} सेमी को 2 बराबर भागों में हर भाग ${L / 2} सेमी, 3 में ${fmt(L / 3)} सेमी, 4 में ${L / 4} सेमी। पैटर्न से ${k} बराबर भागों में हर भाग और n भागों का सूत्र लिखिए।`,
        `Table: ${L} cm in 2 equal parts gives ${L / 2} cm each, in 3 gives ${fmt(L / 3)} cm, in 4 gives ${L / 4} cm. From pattern give each part for ${k} parts and formula for n parts.`,
        `हर भाग = कुल÷भागों की संख्या = ${L}÷${k} = ${L / k} सेमी। n भागों में हर भाग = ${L}/n सेमी।`,
        `Each part = total÷number of parts = ${L}÷${k} = ${L / k} cm. For n parts each is ${L}/n cm.`); },
    (r) => { const [rad, t, op] = triple(r);
      return mk("ch11-tangents", "real-life", `हर रस्सी ${t} मी, कुल ${2 * t} मी`,
        `त्रिज्या ${rad} मी की गोल टंकी के केंद्र से ${op} मी दूर बिंदु से टंकी छूती दो रस्सियाँ बाँधनी हैं। हर रस्सी और कुल रस्सी निकालिए; बराबर होने का कारण भी लिखिए।`,
        `Two ropes touching a circular tank of radius ${rad} m are tied from a point ${op} m from its centre. Find each rope and total; also why they are equal.`,
        `हर रस्सी स्पर्श रेखा है: √(${op}²−${rad}²) = ${t} मी। बाहरी बिंदु से दो स्पर्श रेखाएँ बराबर होती हैं, कुल = ${2 * t} मी।`,
        `Each rope is a tangent: √(${op}²−${rad}²) = ${t} m. Tangents from an external point are equal, total = ${2 * t} m.`); },
    (r) => { const p = ri(r, 2, 8), q = ri(r, 2, 9), u = ri(r, 2, 8), v = ri(r, 2, 9);
      return mk("ch11-divide", "why-proof", `EC = ${q * v} सेमी`,
        `त्रिभुज ABC में DE ∥ BC है, D AB पर, E AC पर है। AD = ${p * u} सेमी, DB = ${q * u} सेमी, AE = ${p * v} सेमी। EC निकालिए और समांतर रेखा अनुपात क्यों देती है, कारण लिखिए।`,
        `In triangle ABC, DE ∥ BC, D on AB, E on AC. AD = ${p * u} cm, DB = ${q * u} cm, AE = ${p * v} cm. Find EC and explain why parallel line gives ratio.`,
        `BPT से AD/DB = AE/EC, अर्थात ${p}/${q} = ${p * v}/EC, इसलिए EC = ${q * v} सेमी। समांतर रेखा दो भुजाओं को समान अनुपात में काटती है—यही रचना का आधार है।`,
        `By BPT AD/DB = AE/EC, i.e. ${p}/${q} = ${p * v}/EC, so EC = ${q * v} cm. A parallel line cuts two sides in same ratio—basis of construction.`); },
    (r) => { const th = 2 * ri(r, 14, 58);
      return mk("ch11-tangents", "two-concept", `∠AOB = ${180 - th}°, ∠APO = ${th / 2}°`,
        `दो स्पर्श रेखाओं के बीच कोण ∠APB = ${th}° है (A,B स्पर्श बिंदु, O केंद्र)। ∠AOB और ∠APO निकालिए।`,
        `Angle between two tangents is angle APB = ${th}° (A,B contact points, O centre). Find angles AOB and APO.`,
        `चतुर्भुज OAPB में दो कोण 90° हैं, इसलिए ∠AOB = 180°−${th}° = ${180 - th}°। OP कोण APB का समद्विभाजक है, ∠APO = ${th / 2}°।`,
        `Quadrilateral OAPB has two 90° angles, so angle AOB = 180°−${th}° = ${180 - th}°. OP bisects APB, angle APO = ${th / 2}°.`); },
    (r) => { const m = ri(r, 3, 9), n = ri(r, 2, 8), u = ri(r, 4, 12), a = m * u - 0.3, b = n * u + 0.2;
      return mk("ch11-divide", "estimate", `लगभग ${m}:${n}`,
        `रचना बाद भाग नापने पर ${fmt(a)} सेमी और ${fmt(b)} सेमी मिले, नाप में छोटी गलती संभव है। अंदाज़े से सरल अनुपात बताइए और एक भाग से जाँच कीजिए।`,
        `After construction parts measure ${fmt(a)} cm and ${fmt(b)} cm, with possible small measuring error. Estimate simple ratio and check with one part.`,
        `${fmt(a)}÷${fmt(b)} ≈ ${fmt(a / b)}, जो ${m}/${n} = ${fmt(m / n)} के सबसे पास है। एक भाग लगभग ${u} सेमी लेने पर भाग ${m * u}, ${n * u} सेमी बनते हैं, इसलिए अनुपात लगभग ${m}:${n}।`,
        `${fmt(a)}÷${fmt(b)} ≈ ${fmt(a / b)}, closest to ${m}/${n} = ${fmt(m / n)}. One part about ${u} cm gives ${m * u}, ${n * u} cm, so ratio is about ${m}:${n}.`); },
    (r) => { const rad = ri(r, 3, 12), op = rad + ri(r, 4, 14);
      return mk("ch11-tangents", "table-graph", `क्रम (iii), (ii), (iv), (i)`,
        `त्रिज्या ${rad} सेमी, केंद्र से ${op} सेमी दूर P से स्पर्श रेखाओं के चरण उलटे हैं: (i) P को कटान बिंदुओं से जोड़िए (ii) OP का मध्य-बिंदु M (iii) OP जोड़िए (iv) M केंद्र, MO त्रिज्या का वृत्त। सही क्रम और कटान पर समकोण का कारण लिखिए।`,
        `Steps for tangents from P, ${op} cm from centre, radius ${rad} cm, are jumbled: (i) join P to intersections (ii) midpoint M of OP (iii) join OP (iv) circle centre M radius MO. Give correct order and why angle at intersection is right angle.`,
        `क्रम (iii)→(ii)→(iv)→(i)। कटान A पर ∠OAP अर्धवृत्त का कोण है क्योंकि OP व्यास है, इसलिए 90°, अतः PA स्पर्श रेखा है।`,
        `Order (iii)→(ii)→(iv)→(i). At intersection A, angle OAP is angle in semicircle since OP is diameter, so 90°, hence PA is tangent.`); },
    (r) => { const m = ri(r, 2, 9), n = ri(r, 2, 9), u = ri(r, 2, 12), ab = (m + n) * u;
      return mk("ch11-divide", "statement", `गलत; AP = ${m * u} सेमी`,
        `कथन: "रेखाखंड बाँटने में किरण AX, AB पर लंब ही होनी चाहिए वरना अनुपात बिगड़ेगा।" सही/गलत तर्क दीजिए। AB = ${ab} सेमी को ${m}:${n} में बाँटने पर AP भी निकालिए।`,
        `Statement: "Ray AX must be perpendicular to AB in division construction or ratio fails." True/false with reasoning. Also find AP for AB = ${ab} cm divided ${m}:${n}.`,
        `गलत; किरण कोई न्यून कोण बना सकती है, ज़रूरी है बराबर निशान और समांतर रेखा। AP = (${m}/${m + n})×${ab} = ${m * u} सेमी।`,
        `False; ray may make any acute angle, equal marks and parallel line matter. AP = (${m}/${m + n})×${ab} = ${m * u} cm.`); },
    (r) => { const m = ri(r, 5, 12), n = ri(r, 2, m - 2), u = ri(r, 2, 10), ab = (m - n) * u;
      return mk("ch11-divide", "direct", `PB = ${n * u} सेमी, AP = ${m * u} सेमी`,
        `बिंदु P, AB के बाहर B की ओर है, AP:PB = ${m}:${n} और AB = ${ab} सेमी है। PB और AP निकालिए।`,
        `Point P is outside AB on B side, AP:PB = ${m}:${n} and AB = ${ab} cm. Find PB and AP.`,
        `बाहरी बँटवारे में AB = AP−PB, एक भाग = ${ab}÷(${m}−${n}) = ${u} सेमी। PB = ${n * u} सेमी, AP = ${m * u} सेमी।`,
        `In external division AB = AP−PB, one part = ${ab}÷(${m}−${n}) = ${u} cm. PB = ${n * u} cm, AP = ${m * u} cm.`); },
    (r) => { const [rad, t, op] = triple(r);
      return mk("ch11-tangents", "reverse", `OP = ${op} सेमी`,
        `त्रिज्या ${rad} सेमी और स्पर्श रेखा ${t} सेमी दी है, पर OP नहीं दिया। केंद्र से बाहरी बिंदु की दूरी OP निकालिए।`,
        `Radius ${rad} cm and tangent ${t} cm are given, OP is not. Find distance OP from centre to external point.`,
        `OP कर्ण है: OP = √(${rad}²+${t}²) = √${op * op} = ${op} सेमी।`,
        `OP is hypotenuse: OP = √(${rad}²+${t}²) = √${op * op} = ${op} cm.`); },
    (r) => { const m = ri(r, 5, 12), n = ri(r, 2, m - 2), u = ri(r, 2, 9), ab = (m - n) * u; const [h, e] = nm(r);
      return mk("ch11-divide", "mistake", `PB = ${n * u} सेमी`,
        `P, AB के बाहर है, AP:PB = ${m}:${n}, AB = ${ab} सेमी। ${h} ने PB = (${n}/${m + n})×${ab} लिखा। गलती बताकर सही PB निकालिए।`,
        `P is outside AB, AP:PB = ${m}:${n}, AB = ${ab} cm. ${e} wrote PB = (${n}/${m + n})×${ab}. Point out mistake and find correct PB.`,
        `बाहर होने पर हर में अंतर ${m}−${n} आएगा, योग नहीं। एक भाग = ${ab}÷${m - n} = ${u}, PB = ${n * u} सेमी।`,
        `Outside, denominator is difference ${m}−${n}, not sum. One part = ${ab}÷${m - n} = ${u}, PB = ${n * u} cm.`); },
    (r) => { const L = 32 * ri(r, 2, 14), k = ri(r, 3, 6);
      return mk("ch11-divide", "pattern", `${2 ** k} टुकड़े, हर ${fmt(L / 2 ** k)} सेमी`,
        `${L} सेमी रेखाखंड को हर बार हर टुकड़े को 2 बराबर भागों में बाँटते हुए कुल ${k} चक्र किए गए। अंत में टुकड़ों की संख्या और हर टुकड़े की लंबाई पैटर्न से निकालिए।`,
        `A ${L} cm segment is halved repeatedly, every piece each time, for ${k} rounds. Find final number of pieces and length of each from pattern.`,
        `टुकड़े हर चक्र दोगुने: 2^${k} = ${2 ** k}। हर टुकड़ा = ${L}÷${2 ** k} = ${fmt(L / 2 ** k)} सेमी।`,
        `Pieces double each round: 2^${k} = ${2 ** k}. Each piece = ${L}÷${2 ** k} = ${fmt(L / 2 ** k)} cm.`); },
    (r) => { const m = ri(r, 2, 8), n = ri(r, 2, 8), u = ri(r, 1, 4), scale = pick(r, [4, 5, 8, 10, 12, 20]), map = (m + n) * u;
      return mk("ch11-divide", "real-life", `${m * u * scale} किमी और ${n * u * scale} किमी`,
        `नक्शे पर दो शहरों के बीच ${map} सेमी है, पैमाना 1 सेमी = ${scale} किमी। बीच का कस्बा रेखाखंड को ${m}:${n} में बाँटता है। कस्बे से दोनों शहरों की असली दूरी निकालिए।`,
        `On a map two cities are ${map} cm apart, scale 1 cm = ${scale} km. A town divides segment in ratio ${m}:${n}. Find real distances from town to cities.`,
        `नक्शे पर भाग ${m * u} और ${n * u} सेमी; असली दूरी ${m * u}×${scale} = ${m * u * scale} किमी और ${n * u}×${scale} = ${n * u * scale} किमी।`,
        `Map parts ${m * u} and ${n * u} cm; real distances ${m * u}×${scale} = ${m * u * scale} km and ${n * u}×${scale} = ${n * u * scale} km.`); },
    (r) => { const [rad, t, op] = triple(r);
      return mk("ch11-tangents", "why-proof", `PA = PB = ${t} सेमी`,
        `त्रिज्या ${rad} सेमी, OP = ${op} सेमी, P से स्पर्श रेखाएँ PA, PB हैं। PA निकालिए और RHS सर्वांगसमता से सिद्ध कीजिए कि PB भी उतनी है।`,
        `Radius ${rad} cm, OP = ${op} cm, tangents PA, PB from P. Find PA and prove by RHS congruence PB is same.`,
        `PA = √(${op}²−${rad}²) = ${t} सेमी। △OAP, △OBP में OA=OB, OP उभयनिष्ठ, समकोण बराबर, इसलिए RHS से सर्वांगसम; PB = PA = ${t} सेमी।`,
        `PA = √(${op}²−${rad}²) = ${t} cm. Triangles OAP, OBP have OA=OB, common OP, right angles, so RHS congruent; PB = PA = ${t} cm.`); },
    (r) => { const [rad, t, op] = triple(r); const chord = 2 * rad * t / op;
      return mk("ch11-tangents", "two-concept", `${fmt(chord)} सेमी`,
        `त्रिज्या ${rad} सेमी, OP = ${op} सेमी, स्पर्श रेखा ${t} सेमी है। स्पर्श बिंदुओं को जोड़ने वाली जीवा AB की लंबाई क्षेत्रफल दो तरह लिखकर निकालिए।`,
        `Radius ${rad} cm, OP = ${op} cm, tangent ${t} cm. Find chord AB joining contact points by writing area in two ways.`,
        `क्षेत्रफल OAPB = 2×½×${rad}×${t} = ${rad * t}; दूसरी तरह ½×${op}×AB। बराबर रखने पर AB = ${2 * rad * t}/${op} = ${fmt(chord)} सेमी।`,
        `Area OAPB = 2×½×${rad}×${t} = ${rad * t}; also ½×${op}×AB. Equating, AB = ${2 * rad * t}/${op} = ${fmt(chord)} cm.`); },
    (r) => { const m = ri(r, 2, 9), n = ri(r, 2, 9), u = ri(r, 3, 15), ab = (m + n) * u, ap = m * u;
      return mk("ch11-divide", "estimate", `लगभग ${fmt(ap * 100 / ab)}%`,
        `AB = ${ab} सेमी को ${m}:${n} में बाँटने पर AP, AB का लगभग कितने प्रतिशत है? पहले अंदाज़ा लगाइए कि आधे से कम या ज़्यादा, फिर प्रतिशत निकालिए।`,
        `When AB = ${ab} cm is divided ${m}:${n}, AP is about what percent of AB? First estimate less or more than half, then calculate percent.`,
        `AP = ${ap} सेमी, AB का ${m}/${m + n} भाग। प्रतिशत = ${m}/${m + n}×100 ≈ ${fmt(ap * 100 / ab)}%, जो ${m > n ? "आधे से ज़्यादा" : m < n ? "आधे से कम" : "ठीक आधा"} है।`,
        `AP = ${ap} cm, which is ${m}/${m + n} of AB. Percent = ${m}/${m + n}×100 ≈ ${fmt(ap * 100 / ab)}%, ${m > n ? "more than half" : m < n ? "less than half" : "exactly half"}.`); },
    (r) => { const L = 12 * ri(r, 5, 45);
      return mk("ch11-divide", "table-graph", `${fmt(L / 7)} सेमी`,
        `तालिका: ${L} सेमी पर अनुपात 1:1 में AP = ${L / 2} सेमी, 1:2 में ${fmt(L / 3)} सेमी, 1:3 में ${L / 4} सेमी। पैटर्न पढ़कर 1:6 में AP और नियम लिखिए।`,
        `Table: on ${L} cm, ratio 1:1 gives AP = ${L / 2} cm, 1:2 gives ${fmt(L / 3)} cm, 1:3 gives ${L / 4} cm. Read pattern, give AP for 1:6 and rule.`,
        `1:n में कुल भाग n+1, AP = ${L}/(n+1)। 1:6 में AP = ${L}/7 ≈ ${fmt(L / 7)} सेमी।`,
        `For 1:n total parts n+1, AP = ${L}/(n+1). For 1:6, AP = ${L}/7 ≈ ${fmt(L / 7)} cm.`); },
    (r) => { const th = 2 * ri(r, 12, 42);
      return mk("ch11-tangents", "statement", `गलत; ∠OAB = ${90 - th}°`,
        `कथन: "लंबी स्पर्श रेखा वृत्त को दो बिंदुओं पर काट सकती है।" सही/गलत तर्क दीजिए। A पर स्पर्श रेखा और जीवा AB का कोण ${th}° हो तो ∠OAB निकालिए।`,
        `Statement: "A long tangent can cut circle at two points." True/false with reasoning. If tangent at A makes ${th}° with chord AB, find angle OAB.`,
        `गलत; स्पर्श रेखा ठीक एक बिंदु पर छूती है, दो बिंदुओं वाली छेदक है। OA स्पर्श रेखा पर लंब है, इसलिए ∠OAB = 90°−${th}° = ${90 - th}°।`,
        `False; tangent touches at exactly one point, two-point line is secant. OA is perpendicular to tangent, so angle OAB = 90°−${th}° = ${90 - th}°.`); },
    (r) => { const u = ri(r, 3, 65), ab = 3 * u;
      return mk("ch11-divide", "direct", `${u} सेमी और ${2 * u} सेमी`,
        `AB = ${ab} सेमी के त्रिभाजन बिंदु P, Q हैं (A-P-Q-B क्रम में)। AP, AQ और PQ निकालिए।`,
        `P, Q are trisection points of AB = ${ab} cm in order A-P-Q-B. Find AP, AQ and PQ.`,
        `तीन बराबर भाग, हर भाग ${ab}÷3 = ${u} सेमी। AP = ${u} सेमी, PQ = ${u} सेमी, AQ = ${2 * u} सेमी।`,
        `Three equal parts, each ${ab}÷3 = ${u} cm. AP = ${u} cm, PQ = ${u} cm, AQ = ${2 * u} cm.`); },
    (r) => { const [rad, t, op] = triple(r);
      return mk("ch11-tangents", "reverse", `sin = ${frac(rad, op)}, cos = ${frac(t, op)}`,
        `त्रिज्या ${rad} सेमी, OP = ${op} सेमी, स्पर्श बिंदु A है। कोण APO के sin और cos अनुपात के रूप में निकालिए; पहले PA भी निकालिए।`,
        `Radius ${rad} cm, OP = ${op} cm, contact point A. Find sin and cos of angle APO as ratios; first find PA.`,
        `PA = √(${op}²−${rad}²) = ${t} सेमी। sin(∠APO) = OA/OP = ${frac(rad, op)}, cos(∠APO) = PA/OP = ${frac(t, op)}।`,
        `PA = √(${op}²−${rad}²) = ${t} cm. sin(angle APO) = OA/OP = ${frac(rad, op)}, cos(angle APO) = PA/OP = ${frac(t, op)}.`); },
    (r) => { const [rad, t, op] = triple(r); const [h, e] = nm(r);
      return mk("ch11-tangents", "mistake", `${t} सेमी`,
        `${h} ने त्रिज्या ${rad} सेमी, OP = ${op} सेमी में स्पर्श रेखा √(${op}²−${2 * rad}²) से निकालने की कोशिश की। गलती क्या है? सही लंबाई निकालिए।`,
        `${e} tried tangent as √(${op}²−${2 * rad}²) for radius ${rad} cm, OP = ${op} cm. What is mistake? Find correct length.`,
        `${2 * rad} व्यास है, समकोण त्रिभुज की भुजा त्रिज्या ${rad} है। सही लंबाई √(${op}²−${rad}²) = ${t} सेमी।`,
        `${2 * rad} is diameter; right triangle side is radius ${rad}. Correct length √(${op}²−${rad}²) = ${t} cm.`); },
    (r) => { const m = ri(r, 2, 7), n = ri(r, 2, 7), u = ri(r, 3, 9);
      return mk("ch11-divide", "pattern", `${m * (u + 3)} सेमी और ${n * (u + 3)} सेमी`,
        `अनुपात ${m}:${n} स्थिर है। तालिका: कुल ${(m + n) * u} सेमी पर भाग ${m * u}, ${n * u}; कुल ${(m + n) * (u + 1)} पर ${m * (u + 1)}, ${n * (u + 1)}; कुल ${(m + n) * (u + 2)} पर ${m * (u + 2)}, ${n * (u + 2)}। कुल ${(m + n) * (u + 3)} सेमी पर भाग पैटर्न से बताइए।`,
        `Ratio ${m}:${n} is fixed. Table: total ${(m + n) * u} cm gives parts ${m * u}, ${n * u}; total ${(m + n) * (u + 1)} gives ${m * (u + 1)}, ${n * (u + 1)}; total ${(m + n) * (u + 2)} gives ${m * (u + 2)}, ${n * (u + 2)}. Give parts for total ${(m + n) * (u + 3)} cm from pattern.`,
        `कुल में हर ${m + n} सेमी वृद्धि पर एक भाग 1 सेमी बढ़ता है, भाग ${m} और ${n} सेमी बढ़ते हैं। अगली पंक्ति: ${m * (u + 3)} सेमी और ${n * (u + 3)} सेमी।`,
        `Each ${m + n} cm increase in total raises one part by 1 cm, parts rise by ${m} and ${n} cm. Next row: ${m * (u + 3)} cm and ${n * (u + 3)} cm.`); },
    (r) => { const [rad, t, op] = triple(r); const arc = PI * rad;
      return mk("ch11-tangents", "real-life", `लगभग ${fmt(2 * t + arc)} मी (π = 22/7)`,
        `त्रिज्या ${rad} मी के गोल कुएँ के केंद्र से ${op} मी दूर खंभे से दो रस्सियाँ कुएँ को छूती हुई आती हैं और बीच में आधा घेरा भी रस्सी से बँधा है। कुल रस्सी निकालिए (π = 22/7)।`,
        `From a pole ${op} m from centre of circular well radius ${rad} m, two ropes touch well and rope also goes round half circumference between them. Find total rope (π = 22/7).`,
        `हर स्पर्श रस्सी ${t} मी, दो = ${2 * t} मी। आधा घेरा = π×${rad} ≈ ${fmt(arc)} मी। कुल ≈ ${fmt(2 * t + arc)} मी।`,
        `Each tangent rope ${t} m, two = ${2 * t} m. Half circumference = π×${rad} ≈ ${fmt(arc)} m. Total ≈ ${fmt(2 * t + arc)} m.`); },
    (r) => { const a = ri(r, 2, 8), b = ri(r, 3, 10), u = ri(r, 5, 14), tot = (a + b) * u;
      return mk("ch11-divide", "why-proof", `${a * u} सेमी और ${b * u} सेमी, 1:1 नहीं`,
        `किरण पर निशान बराबर क्यों लगते हैं? यदि निशान ${a} सेमी और ${b} सेमी असमान दूरियों पर हों और समांतर रेखा AB = ${tot} सेमी काटे, तो भाग किस अनुपात में होंगे? क्या 1:1 होगा?`,
        `Why are marks on ray equal? If marks are at unequal ${a} cm and ${b} cm and parallel line cuts AB = ${tot} cm, in what ratio are parts? Is it 1:1?`,
        `समांतर रेखा किरण का अनुपात AB पर उतारती है: ${a}:${b}, भाग ${a * u} और ${b * u} सेमी। 1:1 नहीं; बराबर निशान ही बराबर भाग देते हैं।`,
        `Parallel line transfers ray ratio to AB: ${a}:${b}, parts ${a * u} and ${b * u} cm. Not 1:1; only equal marks give equal parts.`); },
    (r) => { const u = ri(r, 2, 10), p = ri(r, 2, 7), q = p + ri(r, 2, 6), tot = q + ri(r, 2, 7);
      return mk("ch11-divide", "two-concept", `PQ = ${(q - p) * u} सेमी`,
        `AB = ${tot * u} सेमी पर P, A से ${p * u} सेमी और Q, A से ${q * u} सेमी दूर है। PQ निकालिए और AP:PB तथा AQ:QB भी लिखिए।`,
        `On AB = ${tot * u} cm, P is ${p * u} cm from A and Q is ${q * u} cm from A. Find PQ and also AP:PB, AQ:QB.`,
        `PQ = ${q * u}−${p * u} = ${(q - p) * u} सेमी। AP:PB = ${p}:${tot - p}, AQ:QB = ${q}:${tot - q}।`,
        `PQ = ${q * u}−${p * u} = ${(q - p) * u} cm. AP:PB = ${p}:${tot - p}, AQ:QB = ${q}:${tot - q}.`); },
    (r) => { const rad = ri(r, 5, 16), tApprox = ri(r, 8, 30), opApprox = Math.sqrt(rad * rad + tApprox * tApprox);
      return mk("ch11-tangents", "estimate", `लगभग ${fmt(opApprox)} सेमी`,
        `त्रिज्या ${rad} सेमी है और नापी गई स्पर्श रेखा लगभग ${tApprox} सेमी है। OP का अंदाज़ा निकालिए और बताइए कि OP स्पर्श रेखा से बड़ा क्यों होगा।`,
        `Radius is ${rad} cm and measured tangent is about ${tApprox} cm. Estimate OP and say why OP must exceed tangent.`,
        `OP = √(${rad}²+${tApprox}²) = √${rad * rad + tApprox * tApprox} ≈ ${fmt(opApprox)} सेमी। OP कर्ण है, इसलिए हर भुजा से बड़ा है।`,
        `OP = √(${rad}²+${tApprox}²) = √${rad * rad + tApprox * tApprox} ≈ ${fmt(opApprox)} cm. OP is hypotenuse, so longer than each side.`); },
    (r) => { const rad = ri(r, 4, 45), ops = [rad + 2, rad + 4, rad + 6, rad + 8];
      const ts = ops.map((o) => Math.sqrt(o * o - rad * rad));
      return mk("ch11-tangents", "table-graph", `लगभग ${fmt(ts[3])} सेमी`,
        `त्रिज्या ${rad} सेमी स्थिर है। तालिका: OP = ${ops[0]} पर स्पर्श रेखा ≈ ${fmt(ts[0])}, OP = ${ops[1]} पर ≈ ${fmt(ts[1])}, OP = ${ops[2]} पर ≈ ${fmt(ts[2])} सेमी। तालिका का नियम पहचानकर OP = ${ops[3]} पर स्पर्श रेखा निकालिए।`,
        `Radius ${rad} cm fixed. Table: OP = ${ops[0]} tangent ≈ ${fmt(ts[0])}, OP = ${ops[1]} ≈ ${fmt(ts[1])}, OP = ${ops[2]} ≈ ${fmt(ts[2])} cm. Identify rule and find tangent for OP = ${ops[3]}.`,
        `नियम स्पर्श रेखा = √(OP²−${rad}²) है। OP = ${ops[3]} पर √(${ops[3] * ops[3]}−${rad * rad}) = √${ops[3] * ops[3] - rad * rad} ≈ ${fmt(ts[3])} सेमी।`,
        `Rule is tangent = √(OP²−${rad}²). For OP = ${ops[3]}, √(${ops[3] * ops[3]}−${rad * rad}) = √${ops[3] * ops[3] - rad * rad} ≈ ${fmt(ts[3])} cm.`); },
    (r) => { const u = ri(r, 3, 75);
      return mk("ch11-divide", "statement", `सही; AP = PB = ${u} सेमी`,
        `कथन: "AB = ${2 * u} सेमी का मध्य-बिंदु P हो तो AP:PB = 1:1 होता है, और उलटा भी सही है।" जाँचकर तर्क दीजिए तथा AP निकालिए।`,
        `Statement: "If P is midpoint of AB = ${2 * u} cm then AP:PB = 1:1, and converse also holds." Check with reasoning and find AP.`,
        `सही। मध्य-बिंदु पर AP = PB = ${2 * u}÷2 = ${u} सेमी, अनुपात 1:1। उलटा: AP = PB और P, AB पर हो तो P मध्य-बिंदु ही होगा।`,
        `True. At midpoint AP = PB = ${2 * u}÷2 = ${u} cm, ratio 1:1. Converse: AP = PB with P on AB forces P to be midpoint.`); },
    (r) => { const x = ri(r, 3, 18), y = ri(r, 3, 18), z = ri(r, 3, 18), w = ri(r, 3, 18);
      return mk("ch11-tangents", "direct", `AB+CD = ${x + y + z + w} सेमी, BC+DA = ${x + y + z + w} सेमी`,
        `वृत्त के परिगत चतुर्भुज ABCD की भुजाएँ स्पर्श रेखाएँ हैं। शीर्षों से स्पर्श लंबाइयाँ क्रमशः ${x}, ${y}, ${z}, ${w} सेमी हैं (A,B,C,D पर)। AB+CD और BC+DA निकालकर समानता दिखाइए।`,
        `Quadrilateral ABCD circumscribes a circle. Tangent lengths from vertices A,B,C,D are ${x}, ${y}, ${z}, ${w} cm. Find AB+CD and BC+DA and show equality.`,
        `AB = ${x}+${y}, CD = ${z}+${w}, योग = ${x + y + z + w} सेमी। BC = ${y}+${z}, DA = ${w}+${x}, योग भी ${x + y + z + w} सेमी। सम्मुख भुजाओं के योग बराबर हैं।`,
        `AB = ${x}+${y}, CD = ${z}+${w}, sum = ${x + y + z + w} cm. BC = ${y}+${z}, DA = ${w}+${x}, sum also ${x + y + z + w} cm. Opposite side sums are equal.`); },
    (r) => { const m = ri(r, 1, 9), n = ri(r, 1, 9), pct = fmt(m * 100 / (m + n));
      return mk("ch11-divide", "reverse", `${m}:${n}`,
        `बिंदु P, AB को इस तरह बाँटता है कि AP, AB का लगभग ${pct}% है और अनुपात के दोनों पद पूर्णांक हैं जिनका योग ${m + n} है। AP:PB अनुपात उलटी सोच से निकालिए।`,
        `Point P divides AB so AP is about ${pct}% of AB, ratio terms are integers summing to ${m + n}. Find AP:PB by reverse thinking.`,
        `AP का भाग ${m}/${m + n} है क्योंकि ${m}/${m + n}×100 ≈ ${pct}%। शेष भाग ${n}/${m + n}, इसलिए AP:PB = ${m}:${n}।`,
        `AP fraction is ${m}/${m + n} since ${m}/${m + n}×100 ≈ ${pct}%. Remaining fraction ${n}/${m + n}, so AP:PB = ${m}:${n}.`); },
    (r) => { const m = ri(r, 2, 8), n = ri(r, 2, 8), ax = ri(r, -6, 6), bx = ax + (m + n) * ri(r, 1, 4), px = (n * ax + m * bx) / (m + n);
      const [h, e] = nm(r);
      return mk("ch11-divide", "mistake", `P का x = ${fmt(px)}`,
        `A का x = ${ax}, B का x = ${bx}, P, AB को ${m}:${n} में बाँटता है। ${h} ने x = (${m}×${ax}+${n}×${bx})/${m + n} लिखा। भार उलटने की गलती समझाकर सही x निकालिए।`,
        `A has x = ${ax}, B has x = ${bx}, P divides AB in ratio ${m}:${n}. ${e} wrote x = (${m}×${ax}+${n}×${bx})/${m + n}. Explain swapped-weight mistake and find correct x.`,
        `P, A के जितना पास, A का भार उतना ज़्यादा: x = (${n}×${ax}+${m}×${bx})/${m + n} = ${fmt(px)}।`,
        `Closer P is to A, more weight A gets: x = (${n}×${ax}+${m}×${bx})/${m + n} = ${fmt(px)}.`); },
    (r) => { const th = 2 * ri(r, 14, 58);
      return mk("ch11-tangents", "pattern", `∠APB = ${180 - (th + 60)}°`,
        `तालिका: ∠AOB = 90° पर ∠APB = 90°, 110° पर 70°, 130° पर 50°। पैटर्न से ∠AOB = ${th + 60}° पर ∠APB बताइए और नियम लिखिए।`,
        `Table: angle AOB = 90° gives APB = 90°, 110° gives 70°, 130° gives 50°. From pattern give APB when AOB = ${th + 60}° and state rule.`,
        `दोनों का योग 180° रहता है। ∠APB = 180°−${th + 60}° = ${180 - (th + 60)}°।`,
        `Their sum stays 180°. Angle APB = 180°−${th + 60}° = ${180 - (th + 60)}°.`); },
    (r) => { const m = ri(r, 2, 7), n = ri(r, 2, 7), u = ri(r, 4, 15), waste = ri(r, 1, 9), tot = (m + n) * u + waste;
      return mk("ch11-divide", "real-life", `${m * u} सेमी और ${n * u} सेमी, बचा ${waste} सेमी`,
        `${tot} सेमी रिबन में से ${waste} सेमी खराब हिस्सा काटकर बाकी को ${m}:${n} में बाँटना है। दोनों टुकड़े और बचा खराब हिस्सा निकालिए।`,
        `From ${tot} cm ribbon, ${waste} cm damaged part is cut off and rest divided in ratio ${m}:${n}. Find both pieces and leftover damaged part.`,
        `उपयोगी रिबन ${tot}−${waste} = ${(m + n) * u} सेमी, एक भाग ${u} सेमी। टुकड़े ${m * u} और ${n * u} सेमी; खराब बचा ${waste} सेमी।`,
        `Usable ribbon ${tot}−${waste} = ${(m + n) * u} cm, one part ${u} cm. Pieces ${m * u} and ${n * u} cm; damaged leftover ${waste} cm.`); },
    (r) => { const [rad, t, op] = triple(r);
      return mk("ch11-tangents", "why-proof", `${t} सेमी`,
        `सिद्ध करने की सोच लिखिए: त्रिज्या ${rad} सेमी, OP = ${op} सेमी हो तो स्पर्श रेखा √ (OP²−r²) क्यों होती है? मान निकालकर जाँचिए।`,
        `Write proof idea: radius ${rad} cm, OP = ${op} cm, why is tangent √(OP²−r²)? Compute and verify.`,
        `OA ⟂ PA, इसलिए △OAP समकोण है और OP कर्ण। पाइथागोरस: PA² = OP²−OA² = ${op * op}−${rad * rad} = ${t * t}, PA = ${t} सेमी।`,
        `OA ⟂ PA, so triangle OAP is right-angled with hypotenuse OP. Pythagoras: PA² = OP²−OA² = ${op * op}−${rad * rad} = ${t * t}, PA = ${t} cm.`); },
    (r) => { const [rad, t, op] = triple(r);
      return mk("ch11-tangents", "two-concept", `क्षेत्रफल ${rad * t} सेमी², परिमाप ${2 * (rad + t)} सेमी`,
        `त्रिज्या ${rad} सेमी, स्पर्श रेखा ${t} सेमी, OP = ${op} सेमी है। चतुर्भुज OAPB का क्षेत्रफल और परिमाप निकालिए।`,
        `Radius ${rad} cm, tangent ${t} cm, OP = ${op} cm. Find area and perimeter of quadrilateral OAPB.`,
        `क्षेत्रफल = 2×½×${rad}×${t} = ${rad * t} सेमी²। परिमाप = ${rad}+${t}+${t}+${rad} = ${2 * (rad + t)} सेमी (OP अंदर की रेखा है, परिमाप में नहीं)।`,
        `Area = 2×½×${rad}×${t} = ${rad * t} cm². Perimeter = ${rad}+${t}+${t}+${rad} = ${2 * (rad + t)} cm (OP is internal, not in perimeter).`); },
    (r) => { const m = ri(r, 4, 11), n = ri(r, 3, 10), u = ri(r, 3, 9), a = m * u + ri(r, -2, 2), b = n * u + ri(r, -2, 2);
      return mk("ch11-divide", "estimate", `लगभग ${m}:${n}`,
        `दो भाग लगभग ${a} सेमी और ${b} सेमी नापे गए। सबसे पास का सरल पूर्णांक अनुपात अंदाज़े से बताइए, भागफल से जाँच कीजिए।`,
        `Two parts measure about ${a} cm and ${b} cm. Estimate closest simple integer ratio, checking by quotient.`,
        `${a}÷${b} ≈ ${fmt(a / b)} और ${m}/${n} = ${fmt(m / n)} सबसे पास है, इसलिए अनुपात लगभग ${m}:${n}।`,
        `${a}÷${b} ≈ ${fmt(a / b)} and ${m}/${n} = ${fmt(m / n)} is closest, so ratio is about ${m}:${n}.`); },
    (r) => { const k = ri(r, 5, 11), u = ri(r, 2, 7);
      return mk("ch11-divide", "table-graph", `AP = ${3 * u} सेमी`,
        `रचना तालिका: किरण पर ${k} बराबर निशान, हर निशान ${u} सेमी दूर; AB = ${k * u} सेमी को 3:${k - 3} में बाँटना है। तालिका/रचना पढ़कर AP निकालिए और बताइए कि समांतर रेखा किस निशान से जाएगी।`,
        `Construction table: ${k} equal marks on ray, each ${u} cm apart; AB = ${k * u} cm divided 3:${k - 3}. Reading construction, find AP and through which mark parallel line goes.`,
        `कुल भाग ${k}, एक भाग AB का ${u} सेमी। AP = 3×${u} = ${3 * u} सेमी। समांतर रेखा तीसरे निशान से जाएगी।`,
        `Total parts ${k}, one part of AB is ${u} cm. AP = 3×${u} = ${3 * u} cm. Parallel line goes through third mark.`); },
    (r) => { const rad = ri(r, 4, 85);
      return mk("ch11-tangents", "statement", `सही; दूरी ${2 * rad} सेमी`,
        `कथन: "त्रिज्या ${rad} सेमी के वृत्त की दो समांतर स्पर्श रेखाओं के बीच दूरी व्यास के बराबर होती है।" सही/गलत तर्क सहित दूरी निकालिए।`,
        `Statement: "Distance between two parallel tangents of circle radius ${rad} cm equals diameter." True/false with reasoning, find distance.`,
        `सही। दोनों स्पर्श बिंदु व्यास के सिरे होते हैं, दूरी = 2×${rad} = ${2 * rad} सेमी।`,
        `True. Contact points are ends of a diameter, distance = 2×${rad} = ${2 * rad} cm.`); },
    (r) => { const m = ri(r, 1, 8), n = ri(r, 1, 8), ax = ri(r, -10, 10), ay = ri(r, -10, 10), bx = ax + (m + n) * ri(r, -3, 3), by = ay + (m + n) * ri(r, -3, 3);
      const px = (n * ax + m * bx) / (m + n), py = (n * ay + m * by) / (m + n);
      return mk("ch11-divide", "direct", `P(${fmt(px)}, ${fmt(py)})`,
        `A(${ax}, ${ay}) और B(${bx}, ${by}) को P अनुपात ${m}:${n} में बाँटता है। विभाजन सूत्र से P के निर्देशांक निकालिए।`,
        `P divides A(${ax}, ${ay}) and B(${bx}, ${by}) in ratio ${m}:${n}. Find coordinates of P by section formula.`,
        `P = ((${n}×${ax}+${m}×${bx})/${m + n}, (${n}×${ay}+${m}×${by})/${m + n}) = (${fmt(px)}, ${fmt(py)})।`,
        `P = ((${n}×${ax}+${m}×${bx})/${m + n}, (${n}×${ay}+${m}×${by})/${m + n}) = (${fmt(px)}, ${fmt(py)}).`); },
    (r) => { const x = ri(r, 2, 16), y = ri(r, 2, 16), z = ri(r, 2, 16);
      return mk("ch11-tangents", "reverse", `${x} सेमी, ${y} सेमी, ${z} सेमी`,
        `त्रिभुज की भुजाएँ ${x + y}, ${y + z}, ${z + x} सेमी हैं और अंतःवृत्त तीनों भुजाओं को छूता है। हर शीर्ष से स्पर्श लंबाइयाँ उलटी सोच से निकालिए।`,
        `Triangle sides are ${x + y}, ${y + z}, ${z + x} cm and incircle touches all sides. Find tangent lengths from each vertex by reverse thinking.`,
        `शीर्षों से लंबाइयाँ a,b,c मानें: a+b=${x + y}, b+c=${y + z}, c+a=${z + x}। हल करने पर a=${x}, b=${y}, c=${z} सेमी।`,
        `Let vertex lengths be a,b,c: a+b=${x + y}, b+c=${y + z}, c+a=${z + x}. Solving gives a=${x}, b=${y}, c=${z} cm.`); },
    (r) => { const th = 2 * ri(r, 14, 58); const [h, e] = nm(r);
      return mk("ch11-tangents", "mistake", `∠APB = ${180 - th}°`,
        `${h} ने ∠AOB = ${th}° देखकर ∠APB भी ${th}° लिख दिया। गलती बताकर सही ∠APB निकालिए।`,
        `${e} saw angle AOB = ${th}° and wrote angle APB also ${th}°. Point out mistake and find correct APB.`,
        `दोनों संपूरक हैं, बराबर नहीं: ∠APB = 180°−${th}° = ${180 - th}°।`,
        `They are supplementary, not equal: angle APB = 180°−${th}° = ${180 - th}°.`); },
    (r) => { const L = 30 * ri(r, 2, 30);
      return mk("ch11-divide", "pattern", `${fmt(L * 5 / 6)} सेमी`,
        `${L} सेमी पर AP के मान: अनुपात 1:1 में ${L / 2}, 2:1 में ${fmt(L * 2 / 3)}, 3:1 में ${L * 3 / 4}, 4:1 में ${L * 4 / 5} सेमी। पैटर्न से 5:1 में AP और सामान्य नियम लिखिए।`,
        `AP values on ${L} cm: ratio 1:1 gives ${L / 2}, 2:1 gives ${fmt(L * 2 / 3)}, 3:1 gives ${L * 3 / 4}, 4:1 gives ${L * 4 / 5} cm. From pattern give AP for 5:1 and general rule.`,
        `m:1 में AP = ${L}×m/(m+1)। 5:1 में AP = ${L}×5/6 ≈ ${fmt(L * 5 / 6)} सेमी।`,
        `For m:1, AP = ${L}×m/(m+1). For 5:1, AP = ${L}×5/6 ≈ ${fmt(L * 5 / 6)} cm.`); },
    (r) => { const [rad, t, op] = triple(r);
      return mk("ch11-tangents", "real-life", `${t} मी`,
        `गोल बगीचे की त्रिज्या ${rad} मी है। केंद्र से ${op} मी दूर गेट से बगीचे को छूता सीधा रास्ता बनाना है। रास्ते की लंबाई निकालिए और बताइए यह स्पर्श रेखा क्यों है।`,
        `Circular garden radius ${rad} m. A straight path from gate ${op} m from centre touches garden. Find path length and why it is tangent.`,
        `रास्ता वृत्त को एक बिंदु पर छूता है, इसलिए स्पर्श रेखा: √(${op}²−${rad}²) = ${t} मी।`,
        `Path touches circle at one point, so tangent: √(${op}²−${rad}²) = ${t} m.`); },
    (r) => { const m = ri(r, 2, 8), n = ri(r, 2, 8), u = ri(r, 2, 9);
      return mk("ch11-divide", "why-proof", `AP = ${m * u} सेमी, PB = ${n * u} सेमी`,
        `रचना में समांतर रेखा अनुपात क्यों बनाए रखती है? AB = ${(m + n) * u} सेमी, किरण पर ${m + n} बराबर निशान और समांतर रेखा ${m}वें निशान से है। AP, PB निकालकर कारण लिखिए।`,
        `Why does parallel line preserve ratio in construction? AB = ${(m + n) * u} cm, ${m + n} equal marks on ray, parallel through ${m}th mark. Find AP, PB with reason.`,
        `BPT से AP/PB = ${m}/${n}। एक भाग ${u} सेमी, AP = ${m * u} सेमी, PB = ${n * u} सेमी। समांतर रेखा दोनों रेखाओं को समान अनुपात में काटती है।`,
        `By BPT AP/PB = ${m}/${n}. One part ${u} cm, AP = ${m * u} cm, PB = ${n * u} cm. Parallel line cuts both lines in same ratio.`); },
    (r) => { const pa = ri(r, 4, 20), pc = ri(r, 2, pa - 1), pd = pa * pa / pc;
      return mk("ch11-tangents", "two-concept", `PD = ${fmt(pd)} सेमी`,
        `बाहरी बिंदु P से स्पर्श रेखा PA = ${pa} सेमी और छेदक P-C-D है जिसमें PC = ${pc} सेमी (C निकट बिंदु)। स्पर्श-छेदक संबंध से PD निकालिए।`,
        `From external P, tangent PA = ${pa} cm and secant P-C-D with PC = ${pc} cm (C nearer). Find PD by tangent-secant relation.`,
        `PA² = PC×PD, इसलिए PD = ${pa * pa}÷${pc} = ${fmt(pd)} सेमी।`,
        `PA² = PC×PD, so PD = ${pa * pa}÷${pc} = ${fmt(pd)} cm.`); },
    (r) => { const rad = ri(r, 4, 15), op = rad * 2 + ri(r, -2, 3), t = Math.sqrt(Math.max(1, op * op - rad * rad));
      return mk("ch11-tangents", "estimate", `लगभग ${fmt(t)} सेमी, कोण लगभग 30°`,
        `त्रिज्या ${rad} सेमी और OP लगभग ${op} सेमी है, अर्थात OP लगभग त्रिज्या का दोगुना। स्पर्श रेखा और ∠APO का अंदाज़ा निकालिए।`,
        `Radius ${rad} cm and OP about ${op} cm, roughly twice radius. Estimate tangent and angle APO.`,
        `स्पर्श रेखा = √(${op}²−${rad}²) ≈ ${fmt(t)} सेमी। sin(∠APO) = ${rad}/${op} ≈ 1/2, इसलिए कोण लगभग 30°।`,
        `Tangent = √(${op}²−${rad}²) ≈ ${fmt(t)} cm. sin(angle APO) = ${rad}/${op} ≈ 1/2, so angle about 30°.`); },
    (r) => { const rad = ri(r, 3, 65), ops = [rad * 2, rad * 3, rad * 4];
      return mk("ch11-tangents", "table-graph", `sin मान 1/2, 1/3, 1/4; कोण घटता है`,
        `त्रिज्या ${rad} सेमी स्थिर है। तालिका में OP = ${ops[0]}, ${ops[1]}, ${ops[2]} सेमी है। हर स्थिति में sin(∠APO) निकालिए और तालिका से निष्कर्ष लिखिए कि P दूर जाने पर कोण कैसा होता है।`,
        `Radius ${rad} cm fixed. Table OP = ${ops[0]}, ${ops[1]}, ${ops[2]} cm. Find sin(angle APO) each time and conclude how angle changes as P moves away.`,
        `sin = त्रिज्या/OP: ${rad}/${ops[0]} = 1/2, ${rad}/${ops[1]} = 1/3, ${rad}/${ops[2]} = 1/4। P दूर जाने पर sin घटता है, कोण छोटा होता है।`,
        `sin = radius/OP: ${rad}/${ops[0]} = 1/2, ${rad}/${ops[1]} = 1/3, ${rad}/${ops[2]} = 1/4. As P moves away sin decreases, angle gets smaller.`); },
    (r) => { const ab = ri(r, 10, 60);
      return mk("ch11-divide", "statement", `गलत; P अनंत पर होगा`,
        `कथन: "AB = ${ab} सेमी के बाहर ऐसा बिंदु P है कि AP:PB = 1:1 और P, B की ओर है।" सही/गलत तर्क दीजिए।`,
        `Statement: "Outside AB = ${ab} cm there is point P on B side with AP:PB = 1:1." True/false with reasoning.`,
        `गलत। बाहर B की ओर AP = AB+PB > PB, इसलिए AP:PB > 1; 1:1 केवल मध्य-बिंदु पर संभव है।`,
        `False. Outside on B side AP = AB+PB > PB, so AP:PB > 1; 1:1 only at midpoint.`); },
  ],
  // ================= ch12 Areas Related to Circles =================
  ch12: [
    (r) => { const rad = 3.5 * ri(r, 2, 30), th = 15 * ri(r, 2, 18); const a = th / 360 * PI * rad * rad;
      return mk("ch12-sector", "direct", `${fmt(a)} सेमी²`,
        `त्रिज्या ${rad} सेमी और केंद्रीय कोण ${th}° वाले त्रिज्यखंड का क्षेत्रफल निकालिए (π = 22/7)।`,
        `Find area of sector radius ${rad} cm and central angle ${th}° (π = 22/7).`,
        `क्षेत्रफल = (${th}/360)×π×${rad}² = ${fmt(a)} सेमी²।`,
        `Area = (${th}/360)×π×${rad}² = ${fmt(a)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 2, 28), th = 15 * ri(r, 3, 14); const arc = th / 360 * 2 * PI * rad, area = 0.5 * arc * rad;
      return mk("ch12-sector", "reverse", `${rad} सेमी`,
        `त्रिज्यखंड की चाप ${fmt(arc)} सेमी और क्षेत्रफल ${fmt(area)} सेमी² है (π = 22/7)। कोण निकाले बिना त्रिज्या उलटी सोच से निकालिए।`,
        `Sector arc is ${fmt(arc)} cm and area ${fmt(area)} cm² (π = 22/7). Find radius by reverse thinking without finding angle.`,
        `क्षेत्रफल = ½×चाप×त्रिज्या, इसलिए त्रिज्या = 2×${fmt(area)}÷${fmt(arc)} = ${rad} सेमी।`,
        `Area = ½×arc×radius, so radius = 2×${fmt(area)}÷${fmt(arc)} = ${rad} cm.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 28), th = 15 * ri(r, 3, 11); const arc = th / 360 * 2 * PI * rad; const [h, e] = nm(r);
      return mk("ch12-sector", "mistake", `${fmt(arc)} सेमी`,
        `${h} ने त्रिज्या ${rad} सेमी, कोण ${th}° की चाप में r की जगह व्यास ${2 * rad} रखकर ${fmt(2 * arc)} सेमी पाई। गलती कितने गुना है? सही चाप निकालिए (π = 22/7)।`,
        `${e} put diameter ${2 * rad} instead of r for arc radius ${rad} cm angle ${th}°, getting ${fmt(2 * arc)} cm. By what factor wrong? Find correct arc (π = 22/7).`,
        `व्यास = 2r रखने से उत्तर 2 गुना बड़ा हुआ। सही चाप = (${th}/360)×2π×${rad} = ${fmt(arc)} सेमी।`,
        `Using diameter = 2r doubles answer. Correct arc = (${th}/360)×2π×${rad} = ${fmt(arc)} cm.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 28); const a30 = 30 / 360 * PI * rad * rad;
      return mk("ch12-sector", "pattern", `${fmt(5 * a30)} सेमी²`,
        `त्रिज्या ${rad} सेमी तालिका: 30° पर क्षेत्रफल ${fmt(a30)}, 60° पर ${fmt(2 * a30)}, 90° पर ${fmt(3 * a30)} सेमी² (π = 22/7)। पैटर्न से 150° का क्षेत्रफल और नियम लिखिए।`,
        `Radius ${rad} cm table: 30° area ${fmt(a30)}, 60° ${fmt(2 * a30)}, 90° ${fmt(3 * a30)} cm² (π = 22/7). From pattern give 150° area and rule.`,
        `त्रिज्या स्थिर हो तो क्षेत्रफल कोण के समानुपाती है। 150° = 5×30°, क्षेत्रफल = 5×${fmt(a30)} = ${fmt(5 * a30)} सेमी²।`,
        `With radius fixed area is proportional to angle. 150° = 5×30°, area = 5×${fmt(a30)} = ${fmt(5 * a30)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30), th = 15 * ri(r, 3, 10); const tot = PI * rad * rad, eaten = th / 360 * tot;
      return mk("ch12-sector", "real-life", `${fmt(tot - eaten)} सेमी², पूरे का ${frac(360 - th, 360)}`,
        `त्रिज्या ${rad} सेमी पिज़्ज़ा से ${th}° का टुकड़ा खा लिया गया। बचा क्षेत्रफल और पूरे का भाग निकालिए (π = 22/7)।`,
        `A ${th}° slice is eaten from pizza radius ${rad} cm. Find remaining area and fraction of whole (π = 22/7).`,
        `पूरा = π×${rad}² = ${fmt(tot)} सेमी², खाया = ${fmt(eaten)} सेमी², बचा = ${fmt(tot - eaten)} सेमी² = पूरे का ${frac(360 - th, 360)}।`,
        `Whole = π×${rad}² = ${fmt(tot)} cm², eaten = ${fmt(eaten)} cm², remaining = ${fmt(tot - eaten)} cm² = ${frac(360 - th, 360)} of whole.`); },
    (r) => { const [num, den] = pick(r, [[1, 6], [1, 8], [3, 8], [5, 12], [1, 5], [2, 9]] as const); const rad = 3.5 * ri(r, 4, 30); const area = num / den * PI * rad * rad;
      return mk("ch12-sector", "why-proof", `कोण ${fmt(360 * num / den)}°, क्षेत्रफल ${fmt(area)} सेमी²`,
        `त्रिज्यखंड पूरे वृत्त का ${num}/${den} भाग है, त्रिज्या ${rad} सेमी। केंद्रीय कोण और क्षेत्रफल निकालिए तथा सूत्र (θ/360)πr² का कारण लिखिए (π = 22/7)।`,
        `Sector is ${num}/${den} of circle, radius ${rad} cm. Find central angle and area and explain formula (θ/360)πr² (π = 22/7).`,
        `कोण = ${num}/${den}×360° = ${fmt(360 * num / den)}°। क्षेत्रफल = ${num}/${den}×π×${rad}² = ${fmt(area)} सेमी², क्योंकि त्रिज्यखंड वृत्त का उतना ही भाग है जितना कोण 360° का।`,
        `Angle = ${num}/${den}×360° = ${fmt(360 * num / den)}°. Area = ${num}/${den}×π×${rad}² = ${fmt(area)} cm², sector is same fraction of circle as angle of 360°.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 28), th = 15 * ri(r, 3, 14); const arc = th / 360 * 2 * PI * rad, area = th / 360 * PI * rad * rad;
      return mk("ch12-sector", "two-concept", `परिमाप ${fmt(arc + 2 * rad)} सेमी, क्षेत्रफल ${fmt(area)} सेमी²`,
        `त्रिज्या ${rad} सेमी, कोण ${th}° त्रिज्यखंड का परिमाप और क्षेत्रफल दोनों निकालिए (π = 22/7)। परिमाप में दो त्रिज्याएँ क्यों जुड़ती हैं, लिखिए।`,
        `Find perimeter and area of sector radius ${rad} cm angle ${th}° (π = 22/7). Why do two radii add in perimeter?`,
        `चाप = ${fmt(arc)} सेमी, परिमाप = चाप+2×त्रिज्या = ${fmt(arc + 2 * rad)} सेमी। क्षेत्रफल = (${th}/360)π${rad}² = ${fmt(area)} सेमी²। सीमा में चाप और दो सीधी त्रिज्याएँ हैं।`,
        `Arc = ${fmt(arc)} cm, perimeter = arc+2×radius = ${fmt(arc + 2 * rad)} cm. Area = (${th}/360)π${rad}² = ${fmt(area)} cm². Boundary has arc and two straight radii.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30); const exact = PI * rad * rad / 4 - rad * rad / 2, approx = 3 * rad * rad / 4 - rad * rad / 2;
      return mk("ch12-segment", "estimate", `अंदाज़ा ${fmt(approx)} सेमी², सही ${fmt(exact)} सेमी²`,
        `त्रिज्या ${rad} सेमी, 90° लघु वृत्तखंड का क्षेत्रफल पहले π ≈ 3 से अंदाज़िए, फिर π = 22/7 से निकालकर अंतर बताइए।`,
        `Estimate minor segment radius ${rad} cm angle 90° with π ≈ 3, then with π = 22/7 and state difference.`,
        `वृत्तखंड = ¼πr²−½r²। π≈3 से ${fmt(approx)} सेमी², π=22/7 से ${fmt(exact)} सेमी², अंतर ${fmt(exact - approx)} सेमी²।`,
        `Segment = ¼πr²−½r². π≈3 gives ${fmt(approx)} cm², π=22/7 gives ${fmt(exact)} cm², difference ${fmt(exact - approx)} cm².`); },
    (r) => { const u = 3.5 * ri(r, 1, 12); const a = (th: number, rad: number) => th / 360 * PI * rad * rad;
      return mk("ch12-sector", "table-graph", `${fmt(a(120, 2 * u))} सेमी²`,
        `तालिका (π = 22/7): त्रिज्या ${u}, कोण 60° → ${fmt(a(60, u))} सेमी²; त्रिज्या ${2 * u}, कोण 60° → ${fmt(a(60, 2 * u))} सेमी²; त्रिज्या ${2 * u}, कोण 120° → ? खाली जगह और त्रिज्या दोगुनी का असर लिखिए।`,
        `Table (π = 22/7): radius ${u} angle 60° → ${fmt(a(60, u))} cm²; radius ${2 * u} angle 60° → ${fmt(a(60, 2 * u))} cm²; radius ${2 * u} angle 120° → ? Fill blank and effect of doubling radius.`,
        `त्रिज्या दोगुनी → क्षेत्रफल 4 गुना। कोण दोगुना → क्षेत्रफल दोगुना: 2×${fmt(a(60, 2 * u))} = ${fmt(a(120, 2 * u))} सेमी²।`,
        `Doubling radius quadruples area. Doubling angle doubles area: 2×${fmt(a(60, 2 * u))} = ${fmt(a(120, 2 * u))} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30); const circle = PI * rad * rad, minor = circle / 4 - rad * rad / 2, major = circle - minor;
      return mk("ch12-segment", "statement", `गलत; दीर्घ वृत्तखंड ${fmt(major)} सेमी²`,
        `कथन: "90° जीवा के दोनों ओर वृत्तखंड बराबर होते हैं।" त्रिज्या ${rad} सेमी पर जाँचिए (π = 22/7), लघु और दीर्घ वृत्तखंड निकालिए।`,
        `Statement: "Segments on both sides of a 90° chord are equal." Check for radius ${rad} cm (π = 22/7), find minor and major segments.`,
        `गलत। लघु = ¼π${rad}²−½${rad}² = ${fmt(minor)} सेमी²। दीर्घ = वृत्त−लघु = ${fmt(circle)}−${fmt(minor)} = ${fmt(major)} सेमी², बराबर नहीं।`,
        `False. Minor = ¼π${rad}²−½${rad}² = ${fmt(minor)} cm². Major = circle−minor = ${fmt(circle)}−${fmt(minor)} = ${fmt(major)} cm², not equal.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 28); const sector = 60 / 360 * PI * rad * rad, tri = 1.73 / 4 * rad * rad;
      return mk("ch12-segment", "direct", `लगभग ${fmt(sector - tri)} सेमी²`,
        `त्रिज्या ${rad} सेमी, 60° लघु वृत्तखंड का क्षेत्रफल निकालिए (π = 22/7, √3 = 1.73)। त्रिभुज समबाहु क्यों है?`,
        `Find minor segment radius ${rad} cm angle 60° (π = 22/7, √3 = 1.73). Why is triangle equilateral?`,
        `दो त्रिज्याओं के बीच 60°, इसलिए त्रिभुज समबाहु। वृत्तखंड = त्रिज्यखंड−त्रिभुज = ${fmt(sector)}−${fmt(tri)} ≈ ${fmt(sector - tri)} सेमी²।`,
        `Angle between radii 60°, triangle equilateral. Segment = sector−triangle = ${fmt(sector)}−${fmt(tri)} ≈ ${fmt(sector - tri)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 2, 30), th = 15 * ri(r, 3, 14); const arc = th / 360 * 2 * PI * rad;
      return mk("ch12-sector", "reverse", `${th}°`,
        `त्रिज्या ${rad} सेमी त्रिज्यखंड की चाप ${fmt(arc)} सेमी है (π = 22/7)। केंद्रीय कोण उलटी गणना से निकालिए।`,
        `Sector radius ${rad} cm has arc ${fmt(arc)} cm (π = 22/7). Find central angle by reverse calculation.`,
        `चाप = (θ/360)×2π×${rad}, इसलिए θ = ${fmt(arc)}×360÷(2π×${rad}) = ${th}°।`,
        `Arc = (θ/360)×2π×${rad}, so θ = ${fmt(arc)}×360÷(2π×${rad}) = ${th}°.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 28); const sector = PI * rad * rad / 4, tri = rad * rad / 2; const [h, e] = nm(r);
      return mk("ch12-segment", "mistake", `${fmt(sector - tri)} सेमी²`,
        `${h} ने त्रिज्या ${rad} सेमी, 90° वृत्तखंड का क्षेत्रफल केवल त्रिज्यखंड ${fmt(sector)} सेमी² लिख दिया। क्या छूटा? सही क्षेत्रफल निकालिए (π = 22/7)।`,
        `${e} wrote 90° segment radius ${rad} cm area as only sector ${fmt(sector)} cm². What was missed? Find correct area (π = 22/7).`,
        `वृत्तखंड = त्रिज्यखंड−त्रिभुज। त्रिभुज = ½×${rad}×${rad} = ${fmt(tri)} सेमी² छूटा था। सही = ${fmt(sector)}−${fmt(tri)} = ${fmt(sector - tri)} सेमी²।`,
        `Segment = sector−triangle. Triangle = ½×${rad}×${rad} = ${fmt(tri)} cm² was missed. Correct = ${fmt(sector)}−${fmt(tri)} = ${fmt(sector - tri)} cm².`); },
    (r) => { const side = 7 * ri(r, 2, 19); const shaded = side * side - PI * (side / 2) * (side / 2);
      return mk("ch12-combination", "pattern", `${fmt(shaded)} सेमी²`,
        `वर्ग के अंदर सबसे बड़ा वृत्त है। भुजा 14 पर छायांकित (वर्ग−वृत्त) ${fmt(196 - PI * 49)} सेमी², भुजा 28 पर ${fmt(784 - PI * 196)} सेमी² (π = 22/7)। पैटर्न से भुजा ${side} पर छायांकित क्षेत्र और नियम लिखिए।`,
        `Largest circle inside square. Side 14 shaded (square−circle) ${fmt(196 - PI * 49)} cm², side 28 ${fmt(784 - PI * 196)} cm² (π = 22/7). From pattern give shaded for side ${side} and rule.`,
        `भुजा दोगुनी → क्षेत्रफल 4 गुना। भुजा ${side}: वर्ग ${side * side} − वृत्त ${fmt(PI * (side / 2) ** 2)} = ${fmt(shaded)} सेमी²।`,
        `Doubling side quadruples area. Side ${side}: square ${side * side} − circle ${fmt(PI * (side / 2) ** 2)} = ${fmt(shaded)} cm².`); },
    (r) => { const R = 3.5 * ri(r, 4, 30), w = 3.5 * ri(r, 1, 23); const path = PI * ((R + w) ** 2 - R * R); const rate = ri(r, 20, 120);
      return mk("ch12-combination", "real-life", `${fmt(path)} मी², लागत ₹${fmt(path * rate)}`,
        `त्रिज्या ${R} मी गोल बगीचे के चारों ओर ${w} मी चौड़ा रास्ता है। रास्ते का क्षेत्रफल और ₹${rate}/मी² दर से लागत निकालिए (π = 22/7)।`,
        `Path ${w} m wide around circular garden radius ${R} m. Find path area and cost at ₹${rate}/m² (π = 22/7).`,
        `रास्ता = π[(${R}+${w})²−${R}²] = ${fmt(path)} मी²। लागत = ${fmt(path)}×${rate} = ₹${fmt(path * rate)}।`,
        `Path = π[(${R}+${w})²−${R}²] = ${fmt(path)} m². Cost = ${fmt(path)}×${rate} = ₹${fmt(path * rate)}.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30); const minor = PI * rad * rad / 4 - rad * rad / 2, major = PI * rad * rad - minor;
      return mk("ch12-segment", "why-proof", `योग ${fmt(PI * rad * rad)} सेमी²`,
        `त्रिज्या ${rad} सेमी, 90° जीवा के लघु और दीर्घ वृत्तखंडों का योग पूरे वृत्त के बराबर क्यों होता है? दोनों निकालकर दिखाइए (π = 22/7)।`,
        `Radius ${rad} cm, why do minor and major segments of 90° chord sum to whole circle? Compute both (π = 22/7).`,
        `लघु = ${fmt(minor)} सेमी², दीर्घ = ${fmt(major)} सेमी², योग = ${fmt(minor + major)} = π×${rad}² सेमी²। जीवा वृत्त को दो भागों में बाँटती है, इसलिए योग पूरा वृत्त है।`,
        `Minor = ${fmt(minor)} cm², major = ${fmt(major)} cm², sum = ${fmt(minor + major)} = π×${rad}² cm². Chord splits circle into two parts, sum is whole circle.`); },
    (r) => { const R = 3.5 * ri(r, 4, 30), rIn = R / 2; const ring = PI * (R * R - rIn * rIn), inner = PI * rIn * rIn;
      return mk("ch12-combination", "two-concept", `वलय ${fmt(ring)} सेमी², आंतरिक ${fmt(inner)} सेमी²`,
        `बाहरी त्रिज्या ${R} सेमी, आंतरिक त्रिज्या ${rIn} सेमी वाले वलय (ring) और आंतरिक वृत्त का क्षेत्रफल निकालिए। वलय आंतरिक का कितना गुना है? (π = 22/7)`,
        `Find ring area outer radius ${R} cm inner ${rIn} cm and inner circle area. Ring is how many times inner? (π = 22/7)`,
        `वलय = π(${R}²−${rIn}²) = ${fmt(ring)} सेमी²। आंतरिक = π×${rIn}² = ${fmt(inner)} सेमी²। अनुपात = ${fmt(ring / inner)} गुना।`,
        `Ring = π(${R}²−${rIn}²) = ${fmt(ring)} cm². Inner = π×${rIn}² = ${fmt(inner)} cm². Ratio = ${fmt(ring / inner)} times.`); },
    (r) => { const rad = ri(r, 8, 30), th = pick(r, [40, 50, 70, 80, 100, 110, 130]); const area = th / 360 * PI * rad * rad;
      return mk("ch12-sector", "estimate", `लगभग ${fmt(area)} सेमी²`,
        `त्रिज्या लगभग ${rad} सेमी, कोण ${th}° त्रिज्यखंड का क्षेत्रफल अंदाज़े से निकालिए। पहले बताइए यह अर्धवृत्त से कम है या ज़्यादा (π = 22/7)।`,
        `Estimate sector area radius about ${rad} cm angle ${th}°. First say less or more than semicircle (π = 22/7).`,
        `${th}° ${th < 180 ? "<" : ">"} 180°, इसलिए अर्धवृत्त से ${th < 180 ? "कम" : "ज़्यादा"}। क्षेत्रफल ≈ (${th}/360)π×${rad}² ≈ ${fmt(area)} सेमी²।`,
        `${th}° ${th < 180 ? "<" : ">"} 180°, so ${th < 180 ? "less" : "more"} than semicircle. Area ≈ (${th}/360)π×${rad}² ≈ ${fmt(area)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 4, 28); const seg = (th: number) => th === 90 ? PI * rad * rad / 4 - rad * rad / 2 : 120 / 360 * PI * rad * rad - 1.73 / 4 * rad * rad;
      return mk("ch12-segment", "table-graph", `लगभग ${fmt(seg(120))} सेमी²`,
        `त्रिज्या ${rad} सेमी तालिका: 60° वृत्तखंड ≈ ${fmt(60 / 360 * PI * rad * rad - 1.73 / 4 * rad * rad)} सेमी², 90° ≈ ${fmt(seg(90))} सेमी² (π = 22/7, √3 = 1.73)। तालिका बढ़ते क्रम में है; 120° वृत्तखंड निकालकर क्रम जाँचिए।`,
        `Radius ${rad} cm table: 60° segment ≈ ${fmt(60 / 360 * PI * rad * rad - 1.73 / 4 * rad * rad)} cm², 90° ≈ ${fmt(seg(90))} cm² (π = 22/7, √3 = 1.73). Table increasing; compute 120° segment and check order.`,
        `120°: त्रिज्यखंड ${fmt(120 / 360 * PI * rad * rad)} − त्रिभुज (√3/4)${rad}² ≈ ${fmt(1.73 / 4 * rad * rad)} = ${fmt(seg(120))} सेमी², पिछले से बड़ा, क्रम सही।`,
        `120°: sector ${fmt(120 / 360 * PI * rad * rad)} − triangle (√3/4)${rad}² ≈ ${fmt(1.73 / 4 * rad * rad)} = ${fmt(seg(120))} cm², larger than previous, order correct.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 28);
      return mk("ch12-sector", "statement", `गलत; 4 गुना, ${fmt(PI * (2 * rad) ** 2 / 4)} सेमी²`,
        `कथन: "त्रिज्या दोगुनी करने पर 90° त्रिज्यखंड का क्षेत्रफल दोगुना होता है।" त्रिज्या ${rad} सेमी से जाँचिए (π = 22/7)।`,
        `Statement: "Doubling radius doubles 90° sector area." Check with radius ${rad} cm (π = 22/7).`,
        `गलत। पहले क्षेत्रफल ${fmt(PI * rad * rad / 4)} सेमी², त्रिज्या ${2 * rad} पर ${fmt(PI * (2 * rad) ** 2 / 4)} सेमी² = 4 गुना, क्योंकि क्षेत्रफल r² के समानुपाती है।`,
        `False. First area ${fmt(PI * rad * rad / 4)} cm², radius ${2 * rad} gives ${fmt(PI * (2 * rad) ** 2 / 4)} cm² = 4 times, area proportional to r².`); },
    (r) => { const side = 3.5 * ri(r, 4, 30); const shaded = side * side - PI * (side / 2) ** 2;
      return mk("ch12-combination", "direct", `${fmt(shaded)} सेमी²`,
        `भुजा ${side} सेमी वर्ग के अंदर सबसे बड़ा वृत्त बना है। वर्ग के कोनों का छायांकित क्षेत्र निकालिए (π = 22/7)।`,
        `Largest circle inside square side ${side} cm. Find shaded corner area of square (π = 22/7).`,
        `वृत्त त्रिज्या ${side / 2} सेमी। छायांकित = ${side}²−π×${side / 2}² = ${side * side}−${fmt(PI * (side / 2) ** 2)} = ${fmt(shaded)} सेमी²।`,
        `Circle radius ${side / 2} cm. Shaded = ${side}²−π×${side / 2}² = ${side * side}−${fmt(PI * (side / 2) ** 2)} = ${fmt(shaded)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 2, 28), th = 15 * ri(r, 5, 14); const area = th / 360 * PI * rad * rad;
      return mk("ch12-sector", "reverse", `${rad} सेमी`,
        `कोण ${th}° त्रिज्यखंड का क्षेत्रफल ${fmt(area)} सेमी² है (π = 22/7)। त्रिज्या उलटी गणना से निकालिए।`,
        `Sector angle ${th}° area ${fmt(area)} cm² (π = 22/7). Find radius by reverse calculation.`,
        `${fmt(area)} = (${th}/360)πr² से r² = ${rad * rad}, इसलिए r = ${rad} सेमी (धनात्मक)।`,
        `${fmt(area)} = (${th}/360)πr² gives r² = ${rad * rad}, so r = ${rad} cm (positive).`); },
    (r) => { const R = 3.5 * ri(r, 4, 30), w = 3.5 * ri(r, 1, 23); const wrong = PI * w * w, correct = PI * ((R + w) ** 2 - R * R); const [h, e] = nm(r);
      return mk("ch12-combination", "mistake", `${fmt(correct)} मी²`,
        `${h} ने त्रिज्या ${R} मी बगीचे के चारों ओर ${w} मी रास्ते का क्षेत्रफल π×${w}² = ${fmt(wrong)} मी² लिखा। गलती बताकर सही क्षेत्रफल निकालिए (π = 22/7)।`,
        `${e} wrote path area around garden radius ${R} m width ${w} m as π×${w}² = ${fmt(wrong)} m². Explain mistake, find correct area (π = 22/7).`,
        `रास्ता वलय है, छोटा वृत्त नहीं: π[(${R}+${w})²−${R}²] = ${fmt(correct)} मी²।`,
        `Path is ring, not small circle: π[(${R}+${w})²−${R}²] = ${fmt(correct)} m².`); },
    (r) => { const rad = 3.5 * ri(r, 2, 27); const arc = (th: number) => th / 360 * 2 * PI * rad;
      return mk("ch12-sector", "pattern", `${fmt(arc(270))} सेमी`,
        `त्रिज्या ${rad} सेमी चाप तालिका: 90° → ${fmt(arc(90))} सेमी, 180° → ${fmt(arc(180))} सेमी (π = 22/7)। पैटर्न से 270° चाप और नियम लिखिए।`,
        `Radius ${rad} cm arc table: 90° → ${fmt(arc(90))} cm, 180° → ${fmt(arc(180))} cm (π = 22/7). From pattern give 270° arc and rule.`,
        `चाप कोण के समानुपाती है: 270° = 3×90°, चाप = 3×${fmt(arc(90))} = ${fmt(arc(270))} सेमी।`,
        `Arc proportional to angle: 270° = 3×90°, arc = 3×${fmt(arc(90))} = ${fmt(arc(270))} cm.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30), th = 15 * ri(r, 3, 11); const area = th / 360 * PI * rad * rad, arc = th / 360 * 2 * PI * rad, rate = ri(r, 30, 150);
      return mk("ch12-sector", "real-life", `क्षेत्रफल ${fmt(area)} मी², बाड़ ${fmt(arc + 2 * rad)} मी, लागत ₹${fmt((arc + 2 * rad) * rate)}`,
        `त्रिज्या ${rad} मी, कोण ${th}° त्रिज्यखंड आकार के खेत के चारों ओर बाड़ लगानी है, दर ₹${rate}/मी। खेत क्षेत्रफल, बाड़ लंबाई और लागत निकालिए (π = 22/7)।`,
        `Sector field radius ${rad} m angle ${th}° to be fenced at ₹${rate}/m. Find field area, fence length and cost (π = 22/7).`,
        `क्षेत्रफल = (${th}/360)π${rad}² = ${fmt(area)} मी²। बाड़ = चाप+2त्रिज्या = ${fmt(arc)}+${2 * rad} = ${fmt(arc + 2 * rad)} मी। लागत = ₹${fmt((arc + 2 * rad) * rate)}।`,
        `Area = (${th}/360)π${rad}² = ${fmt(area)} m². Fence = arc+2radius = ${fmt(arc)}+${2 * rad} = ${fmt(arc + 2 * rad)} m. Cost = ₹${fmt((arc + 2 * rad) * rate)}.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 28); const sector = 120 / 360 * PI * rad * rad, tri = 1.73 / 4 * rad * rad;
      return mk("ch12-segment", "why-proof", `लगभग ${fmt(sector - tri)} सेमी²`,
        `120° वृत्तखंड में त्रिभुज का क्षेत्रफल (√3/4)r² क्यों आता है, जबकि कोण 120° है? त्रिज्या ${rad} सेमी पर वृत्तखंड निकालिए (π = 22/7, √3 = 1.73)।`,
        `Why does triangle area (√3/4)r² appear in 120° segment though angle is 120°? Compute segment radius ${rad} cm (π = 22/7, √3 = 1.73).`,
        `त्रिभुज क्षेत्रफल ½r²sin120° = ½r²×(√3/2) = (√3/4)r²। वृत्तखंड = ${fmt(sector)}−${fmt(tri)} ≈ ${fmt(sector - tri)} सेमी²।`,
        `Triangle area ½r²sin120° = ½r²×(√3/2) = (√3/4)r². Segment = ${fmt(sector)}−${fmt(tri)} ≈ ${fmt(sector - tri)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30); const semi = PI * rad * rad / 2, rect = 2 * rad * rad;
      return mk("ch12-combination", "two-concept", `कुल ${fmt(semi + rect)} सेमी²`,
        `आकृति में ${2 * rad} सेमी × ${rad} सेमी आयत के ऊपर त्रिज्या ${rad} सेमी अर्धवृत्त जुड़ा है। कुल क्षेत्रफल और परिमाप का सीधा हिस्सा छोड़कर वक्र हिस्सा निकालिए (π = 22/7)।`,
        `Figure has semicircle radius ${rad} cm on rectangle ${2 * rad} cm × ${rad} cm. Find total area and curved part of perimeter (π = 22/7).`,
        `आयत = ${rect} सेमी², अर्धवृत्त = ½π${rad}² = ${fmt(semi)} सेमी², कुल = ${fmt(semi + rect)} सेमी²। वक्र हिस्सा = π×${rad} = ${fmt(PI * rad)} सेमी।`,
        `Rectangle = ${rect} cm², semicircle = ½π${rad}² = ${fmt(semi)} cm², total = ${fmt(semi + rect)} cm². Curved part = π×${rad} = ${fmt(PI * rad)} cm.`); },
    (r) => { const R = ri(r, 15, 40), w = ri(r, 2, 8); const path = PI * ((R + w) ** 2 - R * R), approx = 2 * PI * R * w;
      return mk("ch12-combination", "estimate", `सही ${fmt(path)} मी², सन्निकट ${fmt(approx)} मी²`,
        `त्रिज्या ${R} मी बगीचे के चारों ओर ${w} मी रास्ते का क्षेत्रफल पहले परिधि×चौड़ाई से अंदाज़िए, फिर वलय सूत्र से सही निकालिए (π = 22/7)। अंदाज़ा कम क्यों है?`,
        `Estimate path area width ${w} m around garden radius ${R} m by circumference×width, then exact ring formula (π = 22/7). Why estimate low?`,
        `अंदाज़ा 2π×${R}×${w} = ${fmt(approx)} मी²। सही π[(${R}+${w})²−${R}²] = ${fmt(path)} मी²। बाहरी किनारा लंबा है, इसलिए अंदाज़ा कम है।`,
        `Estimate 2π×${R}×${w} = ${fmt(approx)} m². Exact π[(${R}+${w})²−${R}²] = ${fmt(path)} m². Outer edge longer, estimate low.`); },
    (r) => { const side = 7 * ri(r, 2, 18); const q = PI * (side / 2) ** 2 / 4;
      return mk("ch12-combination", "table-graph", `${fmt(4 * q)} सेमी²`,
        `भुजा ${side} सेमी वर्ग के चारों कोनों पर त्रिज्या ${side / 2} सेमी के चतुर्थांश बने हैं। तालिका: एक चतुर्थांश ${fmt(q)} सेमी² (π = 22/7)। चारों का कुल और वर्ग का बचा क्षेत्रफल निकालिए।`,
        `Square side ${side} cm has quadrants radius ${side / 2} cm at four corners. Table: one quadrant ${fmt(q)} cm² (π = 22/7). Find total of four and remaining square area.`,
        `चार चतुर्थांश = एक पूरा वृत्त = 4×${fmt(q)} = ${fmt(4 * q)} सेमी²। बचा = ${side * side}−${fmt(4 * q)} = ${fmt(side * side - 4 * q)} सेमी²।`,
        `Four quadrants = one full circle = 4×${fmt(q)} = ${fmt(4 * q)} cm². Remaining = ${side * side}−${fmt(4 * q)} = ${fmt(side * side - 4 * q)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30);
      return mk("ch12-combination", "statement", `गलत; वलय ${fmt(PI * ((rad + 7) ** 2 - rad * rad))} सेमी²`,
        `कथन: "वलय की चौड़ाई 7 सेमी स्थिर हो तो क्षेत्रफल त्रिज्या पर निर्भर नहीं करता।" त्रिज्या ${rad} और ${rad + 14} सेमी पर जाँचिए (π = 22/7)।`,
        `Statement: "Ring width fixed 7 cm, area does not depend on radius." Check radii ${rad} and ${rad + 14} cm (π = 22/7).`,
        `गलत। त्रिज्या ${rad} पर वलय ${fmt(PI * ((rad + 7) ** 2 - rad * rad))} सेमी², त्रिज्या ${rad + 14} पर ${fmt(PI * ((rad + 21) ** 2 - (rad + 14) ** 2))} सेमी², बड़ा है।`,
        `False. Radius ${rad} ring ${fmt(PI * ((rad + 7) ** 2 - rad * rad))} cm², radius ${rad + 14} ring ${fmt(PI * ((rad + 21) ** 2 - (rad + 14) ** 2))} cm², larger.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 30); const arc = 90 / 360 * 2 * PI * rad, chord = rad * Math.SQRT2;
      return mk("ch12-segment", "direct", `परिमाप लगभग ${fmt(arc + chord)} सेमी`,
        `त्रिज्या ${rad} सेमी, 90° लघु वृत्तखंड का परिमाप निकालिए (π = 22/7, √2 = 1.41)। जीवा की लंबाई कैसे मिली, लिखिए।`,
        `Find perimeter of minor segment radius ${rad} cm angle 90° (π = 22/7, √2 = 1.41). How is chord obtained?`,
        `चाप = ¼×2π×${rad} = ${fmt(arc)} सेमी। जीवा = √(${rad}²+${rad}²) = ${rad}√2 ≈ ${fmt(chord)} सेमी। परिमाप ≈ ${fmt(arc + chord)} सेमी।`,
        `Arc = ¼×2π×${rad} = ${fmt(arc)} cm. Chord = √(${rad}²+${rad}²) = ${rad}√2 ≈ ${fmt(chord)} cm. Perimeter ≈ ${fmt(arc + chord)} cm.`); },
    (r) => { const R = 3.5 * ri(r, 4, 30), w = 3.5 * ri(r, 1, 23); const path = PI * ((R + w) ** 2 - R * R);
      return mk("ch12-combination", "reverse", `${w} मी`,
        `त्रिज्या ${R} मी बगीचे के चारों ओर रास्ते का क्षेत्रफल ${fmt(path)} मी² है (π = 22/7)। रास्ते की चौड़ाई उलटी गणना से निकालिए।`,
        `Path around garden radius ${R} m has area ${fmt(path)} m² (π = 22/7). Find path width by reverse calculation.`,
        `π[( ${R}+w)²−${R}²] = ${fmt(path)} से (${R}+w)² = ${(R + w) ** 2}, ${R}+w = ${R + w}, w = ${w} मी।`,
        `π[(${R}+w)²−${R}²] = ${fmt(path)} gives (${R}+w)² = ${(R + w) ** 2}, ${R}+w = ${R + w}, w = ${w} m.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 28); const majorArc = 270 / 360 * 2 * PI * rad, minorArc = 90 / 360 * 2 * PI * rad; const [h, e] = nm(r);
      return mk("ch12-sector", "mistake", `${fmt(majorArc)} सेमी`,
        `${h} को 270° दीर्घ त्रिज्यखंड की चाप चाहिए थी, उसने 90° की चाप ${fmt(minorArc)} सेमी लिखी। गलती बताकर सही चाप निकालिए (π = 22/7), त्रिज्या ${rad} सेमी।`,
        `${e} needed arc of 270° major sector radius ${rad} cm but wrote 90° arc ${fmt(minorArc)} cm. Explain mistake, find correct arc (π = 22/7).`,
        `दीर्घ कोण 270° है, 90° नहीं। चाप = (270/360)×2π×${rad} = ${fmt(majorArc)} सेमी, लघु चाप की 3 गुनी।`,
        `Major angle is 270°, not 90°. Arc = (270/360)×2π×${rad} = ${fmt(majorArc)} cm, thrice minor arc.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 28); const seg90 = PI * rad * rad / 4 - rad * rad / 2;
      return mk("ch12-segment", "pattern", `${fmt(2 * seg90)} सेमी²`,
        `त्रिज्या ${rad} सेमी पर एक 90° वृत्तखंड ${fmt(seg90)} सेमी² है (π = 22/7)। पत्ती-आकार दो ऐसे वृत्तखंडों से बना है। पैटर्न/योग से पत्ती का क्षेत्रफल निकालिए।`,
        `Radius ${rad} cm, one 90° segment is ${fmt(seg90)} cm² (π = 22/7). Leaf shape made of two such segments. Find leaf area by pattern/sum.`,
        `पत्ती = 2×वृत्तखंड = 2×${fmt(seg90)} = ${fmt(2 * seg90)} सेमी²।`,
        `Leaf = 2×segment = 2×${fmt(seg90)} = ${fmt(2 * seg90)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 2, 28), mins = pick(r, [10, 15, 20, 30, 45]); const th = mins * 6, area = th / 360 * PI * rad * rad;
      return mk("ch12-sector", "real-life", `${fmt(area)} सेमी², कोण ${th}°`,
        `घड़ी की मिनट सुई लंबाई ${rad} सेमी है। ${mins} मिनट में सुई कितना कोण घूमेगी और कितना क्षेत्रफल बुहार (sweep) करेगी? (π = 22/7)`,
        `Minute hand length ${rad} cm. In ${mins} minutes what angle does it turn and area swept? (π = 22/7)`,
        `मिनट सुई 1 मिनट में 6°, ${mins} मिनट में ${th}°। क्षेत्रफल = (${th}/360)π×${rad}² = ${fmt(area)} सेमी²।`,
        `Minute hand turns 6° per minute, ${th}° in ${mins} minutes. Area = (${th}/360)π×${rad}² = ${fmt(area)} cm².`); },
    (r) => { const side = 3.5 * ri(r, 4, 30); const circle = PI * (side / 2) ** 2;
      return mk("ch12-combination", "why-proof", `वृत्त ${fmt(circle)} सेमी², वर्ग ${side * side} सेमी²`,
        `वर्ग भुजा ${side} सेमी के अंदर बने सबसे बड़े वृत्त का व्यास भुजा के बराबर क्यों होता है? दोनों क्षेत्रफल निकालकर अनुपात लिखिए (π = 22/7)।`,
        `Why is diameter of largest circle inside square side ${side} cm equal to side? Compute both areas and ratio (π = 22/7).`,
        `वृत्त चारों भुजाओं को छूता है, इसलिए व्यास = ${side} सेमी, त्रिज्या ${side / 2}। वृत्त = ${fmt(circle)} सेमी², वर्ग = ${side * side} सेमी², अनुपात ≈ ${fmt(circle / (side * side))}।`,
        `Circle touches all sides, diameter = ${side} cm, radius ${side / 2}. Circle = ${fmt(circle)} cm², square = ${side * side} cm², ratio ≈ ${fmt(circle / (side * side))}.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30); const minor = PI * rad * rad / 4 - rad * rad / 2, sector = PI * rad * rad / 4;
      return mk("ch12-segment", "two-concept", `वृत्तखंड ${fmt(minor)} सेमी², त्रिज्यखंड ${fmt(sector)} सेमी², अंतर ${fmt(sector - minor)} सेमी²`,
        `त्रिज्या ${rad} सेमी, 90° पर त्रिज्यखंड और वृत्तखंड दोनों निकालिए और अंतर किस आकृति का क्षेत्रफल है, बताइए (π = 22/7)।`,
        `Radius ${rad} cm angle 90°, find sector and segment and what shape difference is (π = 22/7).`,
        `त्रिज्यखंड = ${fmt(sector)} सेमी², वृत्तखंड = ${fmt(minor)} सेमी², अंतर ${fmt(sector - minor)} सेमी² दो त्रिज्याओं और जीवा वाले त्रिभुज का क्षेत्रफल है।`,
        `Sector = ${fmt(sector)} cm², segment = ${fmt(minor)} cm², difference ${fmt(sector - minor)} cm² is triangle of two radii and chord.`); },
    (r) => { const rad = ri(r, 9, 32); const semi = PI * rad * rad / 2;
      return mk("ch12-sector", "estimate", `लगभग ${fmt(semi)} सेमी²`,
        `त्रिज्या लगभग ${rad} सेमी अर्धवृत्त का क्षेत्रफल अंदाज़िए। पूरे वृत्त से संबंध लिखिए (π = 22/7)।`,
        `Estimate semicircle area radius about ${rad} cm. Write relation to full circle (π = 22/7).`,
        `अर्धवृत्त = ½πr² ≈ ½×(22/7)×${rad}² ≈ ${fmt(semi)} सेमी², पूरे वृत्त का आधा।`,
        `Semicircle = ½πr² ≈ ½×(22/7)×${rad}² ≈ ${fmt(semi)} cm², half of full circle.`); },
    (r) => { const u = 3.5 * ri(r, 1, 12); const radii = [u, 2 * u, 3 * u]; const areas = radii.map((x) => PI * x * x);
      return mk("ch12-combination", "table-graph", `वलय क्षेत्रफल ${fmt(areas[1] - areas[0])} और ${fmt(areas[2] - areas[1])} सेमी²`,
        `निशाना (target) तालिका: त्रिज्या ${radii[0]} वृत्त ${fmt(areas[0])}, त्रिज्या ${radii[1]} वृत्त ${fmt(areas[1])}, त्रिज्या ${radii[2]} वृत्त ${fmt(areas[2])} सेमी² (π = 22/7)। दोनों वलयों के क्षेत्रफल तालिका से निकालिए।`,
        `Target table: radius ${radii[0]} circle ${fmt(areas[0])}, radius ${radii[1]} ${fmt(areas[1])}, radius ${radii[2]} ${fmt(areas[2])} cm² (π = 22/7). Find both ring areas from table.`,
        `पहला वलय = ${fmt(areas[1])}−${fmt(areas[0])} = ${fmt(areas[1] - areas[0])} सेमी²। दूसरा = ${fmt(areas[2])}−${fmt(areas[1])} = ${fmt(areas[2] - areas[1])} सेमी²।`,
        `First ring = ${fmt(areas[1])}−${fmt(areas[0])} = ${fmt(areas[1] - areas[0])} cm². Second = ${fmt(areas[2])}−${fmt(areas[1])} = ${fmt(areas[2] - areas[1])} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 4, 28);
      return mk("ch12-segment", "statement", `सही; जीवा ${rad} सेमी`,
        `कथन: "60° वृत्तखंड की जीवा त्रिज्या के बराबर होती है।" त्रिज्या ${rad} सेमी पर तर्क सहित जाँचिए।`,
        `Statement: "Chord of 60° segment equals radius." Check with reasoning radius ${rad} cm.`,
        `सही। दो त्रिज्याएँ और जीवा समबाहु त्रिभुज बनाते हैं, इसलिए जीवा = त्रिज्या = ${rad} सेमी।`,
        `True. Two radii and chord form equilateral triangle, chord = radius = ${rad} cm.`); },
    (r) => { const L = 7 * ri(r, 4, 22), W = 3.5 * ri(r, 4, 30); const area = L * W - PI * (W / 2) ** 2;
      return mk("ch12-combination", "direct", `${fmt(area)} सेमी²`,
        `${L} सेमी × ${W} सेमी आयत से व्यास ${W} सेमी का वृत्त काटा गया। बचा क्षेत्रफल निकालिए (π = 22/7)।`,
        `Circle diameter ${W} cm cut from rectangle ${L} cm × ${W} cm. Find remaining area (π = 22/7).`,
        `आयत = ${L * W} सेमी², वृत्त = π×${W / 2}² = ${fmt(PI * (W / 2) ** 2)} सेमी², बचा = ${fmt(area)} सेमी²।`,
        `Rectangle = ${L * W} cm², circle = π×${W / 2}² = ${fmt(PI * (W / 2) ** 2)} cm², remaining = ${fmt(area)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30); const minor = PI * rad * rad / 4 - rad * rad / 2;
      return mk("ch12-segment", "reverse", `${rad} सेमी`,
        `90° लघु वृत्तखंड का क्षेत्रफल ${fmt(minor)} सेमी² है और सूत्र r²(π/4−1/2) है (π = 22/7)। त्रिज्या उलटी गणना से निकालिए।`,
        `90° minor segment area ${fmt(minor)} cm², formula r²(π/4−1/2) (π = 22/7). Find radius by reverse calculation.`,
        `r² = ${fmt(minor)}÷(22/28−1/2) = ${rad * rad}, इसलिए r = ${rad} सेमी।`,
        `r² = ${fmt(minor)}÷(22/28−1/2) = ${rad * rad}, so r = ${rad} cm.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 28); const correct = PI * rad * rad / 2, wrong = PI * rad * rad; const [h, e] = nm(r);
      return mk("ch12-combination", "mistake", `${fmt(correct)} सेमी²`,
        `${h} ने त्रिज्या ${rad} सेमी अर्धवृत्त का क्षेत्रफल πr² = ${fmt(wrong)} सेमी² लिखा। गलती बताकर सही क्षेत्रफल निकालिए (π = 22/7)।`,
        `${e} wrote semicircle radius ${rad} cm area as πr² = ${fmt(wrong)} cm². Explain mistake, find correct area (π = 22/7).`,
        `अर्धवृत्त पूरे का आधा है: ½π×${rad}² = ${fmt(correct)} सेमी²।`,
        `Semicircle is half of full: ½π×${rad}² = ${fmt(correct)} cm².`); },
    (r) => { const ths = [30, 60, 90, 120]; const rad = 3.5 * ri(r, 4, 28);
      return mk("ch12-sector", "pattern", `${fmt(150 / 360 * PI * rad * rad)} सेमी²`,
        `त्रिज्या ${rad} सेमी क्षेत्रफल क्रम: ${ths.map((t) => `${t}°→${fmt(t / 360 * PI * rad * rad)}`).join(", ")} सेमी² (π = 22/7)। अगला 150° मान पैटर्न से बताइए।`,
        `Radius ${rad} cm area sequence: ${ths.map((t) => `${t}°→${fmt(t / 360 * PI * rad * rad)}`).join(", ")} cm² (π = 22/7). Give next 150° value from pattern.`,
        `हर 30° पर ${fmt(30 / 360 * PI * rad * rad)} सेमी² बढ़ता है। 150° पर ${fmt(120 / 360 * PI * rad * rad)}+${fmt(30 / 360 * PI * rad * rad)} = ${fmt(150 / 360 * PI * rad * rad)} सेमी²।`,
        `Every 30° adds ${fmt(30 / 360 * PI * rad * rad)} cm². At 150°: ${fmt(120 / 360 * PI * rad * rad)}+${fmt(30 / 360 * PI * rad * rad)} = ${fmt(150 / 360 * PI * rad * rad)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30), th = 15 * ri(r, 5, 13); const area = th / 360 * PI * rad * rad, rate = ri(r, 25, 140);
      return mk("ch12-sector", "real-life", `₹${fmt(area * rate)}`,
        `कार के वाइपर की लंबाई ${rad} सेमी है और वह ${th}° कोण बुहारता है। साफ़ क्षेत्रफल और ₹${rate}/सेमी² दर से काँच बदलने की लागत निकालिए (π = 22/7)।`,
        `Car wiper length ${rad} cm sweeps ${th}°. Find cleaned area and glass cost at ₹${rate}/cm² (π = 22/7).`,
        `क्षेत्रफल = (${th}/360)π${rad}² = ${fmt(area)} सेमी²। लागत = ${fmt(area)}×${rate} = ₹${fmt(area * rate)}।`,
        `Area = (${th}/360)π${rad}² = ${fmt(area)} cm². Cost = ${fmt(area)}×${rate} = ₹${fmt(area * rate)}.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30);
      return mk("ch12-sector", "why-proof", `चाप ${fmt(PI * rad)} सेमी, क्षेत्रफल ${fmt(PI * rad * rad / 2)} सेमी²`,
        `अर्धवृत्त त्रिज्यखंड का विशेष रूप क्यों है? त्रिज्या ${rad} सेमी पर चाप और क्षेत्रफल निकालकर कोण से संबंध दिखाइए (π = 22/7)।`,
        `Why is semicircle special sector? Radius ${rad} cm, compute arc and area showing angle relation (π = 22/7).`,
        `कोण 180°, चाप = (180/360)×2π${rad} = ${fmt(PI * rad)} सेमी, क्षेत्रफल = (180/360)π${rad}² = ${fmt(PI * rad * rad / 2)} सेमी²।`,
        `Angle 180°, arc = (180/360)×2π${rad} = ${fmt(PI * rad)} cm, area = (180/360)π${rad}² = ${fmt(PI * rad * rad / 2)} cm².`); },
    (r) => { const side = 7 * ri(r, 2, 19); const diag = side * Math.SQRT2, rad = diag / 2, shaded = PI * rad * rad - side * side;
      return mk("ch12-combination", "two-concept", `लगभग ${fmt(shaded)} सेमी²`,
        `भुजा ${side} सेमी वर्ग के चारों शीर्षों से गुजरता वृत्त है। वर्ग के बाहर वृत्त का क्षेत्रफल निकालिए (π = 22/7, √2 = 1.41)।`,
        `Circle passes through vertices of square side ${side} cm. Find circle area outside square (π = 22/7, √2 = 1.41).`,
        `विकर्ण = ${side}√2 ≈ ${fmt(diag)} सेमी = व्यास, त्रिज्या ≈ ${fmt(rad)} सेमी। वृत्त ≈ ${fmt(PI * rad * rad)} सेमी², बाहर = ${fmt(PI * rad * rad)}−${side * side} ≈ ${fmt(shaded)} सेमी²।`,
        `Diagonal = ${side}√2 ≈ ${fmt(diag)} cm = diameter, radius ≈ ${fmt(rad)} cm. Circle ≈ ${fmt(PI * rad * rad)} cm², outside = ${fmt(PI * rad * rad)}−${side * side} ≈ ${fmt(shaded)} cm².`); },
    (r) => { const rad = ri(r, 10, 35), th = pick(r, [35, 55, 75, 95, 115, 135]); const arc = th / 360 * 2 * PI * rad;
      return mk("ch12-sector", "estimate", `लगभग ${fmt(arc)} सेमी`,
        `त्रिज्या लगभग ${rad} सेमी, कोण ${th}° चाप की लंबाई अंदाज़िए। परिधि के किस भाग के बराबर है, लिखिए (π = 22/7)।`,
        `Estimate arc radius about ${rad} cm angle ${th}°. What fraction of circumference is it? (π = 22/7)`,
        `चाप परिधि का ${th}/360 = ${frac(th, 360)} भाग है। लंबाई ≈ (${th}/360)×2π×${rad} ≈ ${fmt(arc)} सेमी।`,
        `Arc is ${th}/360 = ${frac(th, 360)} of circumference. Length ≈ (${th}/360)×2π×${rad} ≈ ${fmt(arc)} cm.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 28); const minor = PI * rad * rad / 4 - rad * rad / 2, major = PI * rad * rad - minor;
      return mk("ch12-segment", "table-graph", `लघु ${fmt(minor)} सेमी², दीर्घ ${fmt(major)} सेमी²`,
        `तालिका में त्रिज्या ${rad} सेमी वृत्त ${fmt(PI * rad * rad)} सेमी² और 90° त्रिज्यखंड ${fmt(PI * rad * rad / 4)} सेमी² है (π = 22/7)। तालिका से लघु और दीर्घ वृत्तखंड निकालिए।`,
        `Table radius ${rad} cm circle ${fmt(PI * rad * rad)} cm² and 90° sector ${fmt(PI * rad * rad / 4)} cm² (π = 22/7). From table find minor and major segments.`,
        `त्रिभुज = ½${rad}² = ${rad * rad / 2} सेमी²। लघु = ${fmt(PI * rad * rad / 4)}−${rad * rad / 2} = ${fmt(minor)} सेमी²। दीर्घ = ${fmt(PI * rad * rad)}−${fmt(minor)} = ${fmt(major)} सेमी²।`,
        `Triangle = ½${rad}² = ${rad * rad / 2} cm². Minor = ${fmt(PI * rad * rad / 4)}−${rad * rad / 2} = ${fmt(minor)} cm². Major = ${fmt(PI * rad * rad)}−${fmt(minor)} = ${fmt(major)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 2, 28);
      return mk("ch12-sector", "statement", `गलत; चाप 2 गुनी, क्षेत्रफल 4 गुना`,
        `कथन: "त्रिज्या दोगुनी, कोण वही, तो चाप और क्षेत्रफल दोनों दोगुने होते हैं।" त्रिज्या ${rad} सेमी, कोण 90° से जाँचिए (π = 22/7)।`,
        `Statement: "Radius doubled, angle same, arc and area both double." Check radius ${rad} cm angle 90° (π = 22/7).`,
        `गलत। चाप ${fmt(PI * rad / 2)} से ${fmt(PI * rad)} सेमी = 2 गुनी। क्षेत्रफल ${fmt(PI * rad * rad / 4)} से ${fmt(PI * rad * rad)} सेमी² = 4 गुना।`,
        `False. Arc ${fmt(PI * rad / 2)} to ${fmt(PI * rad)} cm = 2 times. Area ${fmt(PI * rad * rad / 4)} to ${fmt(PI * rad * rad)} cm² = 4 times.`); },
    (r) => { const R = 3.5 * ri(r, 6, 30), rIn = 3.5 * ri(r, 2, 27); const ring = PI * (R * R - rIn * rIn);
      return mk("ch12-combination", "direct", `${fmt(ring)} सेमी²`,
        `बाहरी त्रिज्या ${R} सेमी, आंतरिक त्रिज्या ${rIn} सेमी वलय का क्षेत्रफल निकालिए (π = 22/7)।`,
        `Find ring area outer radius ${R} cm inner radius ${rIn} cm (π = 22/7).`,
        `वलय = π(${R}²−${rIn}²) = π×${R * R - rIn * rIn} = ${fmt(ring)} सेमी²।`,
        `Ring = π(${R}²−${rIn}²) = π×${R * R - rIn * rIn} = ${fmt(ring)} cm².`); },
    (r) => { const side = 3.5 * ri(r, 4, 30); const shaded = side * side - PI * (side / 2) ** 2;
      return mk("ch12-combination", "reverse", `${side} सेमी`,
        `वर्ग के अंदर सबसे बड़े वृत्त के बाहर छायांकित क्षेत्र ${fmt(shaded)} सेमी² है और छायांकित = भुजा²(1−π/4) है (π = 22/7)। वर्ग की भुजा निकालिए।`,
        `Shaded area outside largest circle in square is ${fmt(shaded)} cm², shaded = side²(1−π/4) (π = 22/7). Find side.`,
        `भुजा² = ${fmt(shaded)}÷(1−22/28) = ${side * side}, भुजा = ${side} सेमी।`,
        `Side² = ${fmt(shaded)}÷(1−22/28) = ${side * side}, side = ${side} cm.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 28); const sector = 60 / 360 * PI * rad * rad, tri = 1.73 / 4 * rad * rad; const [h, e] = nm(r);
      return mk("ch12-segment", "mistake", `लगभग ${fmt(sector - tri)} सेमी²`,
        `${h} ने 60° वृत्तखंड त्रिज्या ${rad} सेमी में त्रिभुज क्षेत्रफल ½×${rad}×${rad} लिया। गलती बताकर सही क्षेत्रफल निकालिए (π = 22/7, √3 = 1.73)।`,
        `${e} took triangle area ½×${rad}×${rad} in 60° segment radius ${rad} cm. Explain mistake, find correct area (π = 22/7, √3 = 1.73).`,
        `½r² केवल 90° पर है। 60° पर त्रिभुज समबाहु, क्षेत्रफल (√3/4)${rad}² ≈ ${fmt(tri)} सेमी²। वृत्तखंड ≈ ${fmt(sector)}−${fmt(tri)} = ${fmt(sector - tri)} सेमी²।`,
        `½r² only for 90°. At 60° triangle equilateral, area (√3/4)${rad}² ≈ ${fmt(tri)} cm². Segment ≈ ${fmt(sector)}−${fmt(tri)} = ${fmt(sector - tri)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 2, 27); const areas = [1, 2, 3, 4].map((k) => PI * (rad * k) ** 2);
      return mk("ch12-combination", "pattern", `${fmt(areas[3] - areas[2])} सेमी²`,
        `वृत्त क्षेत्रफल क्रम त्रिज्या ${rad}, ${2 * rad}, ${3 * rad}, ${4 * rad} पर ${areas.map((a) => fmt(a)).join(", ")} सेमी² है (π = 22/7)। सबसे बाहरी वलय (त्रिज्या ${3 * rad} से ${4 * rad}) का क्षेत्रफल पैटर्न से निकालिए।`,
        `Circle areas radii ${rad}, ${2 * rad}, ${3 * rad}, ${4 * rad} are ${areas.map((a) => fmt(a)).join(", ")} cm² (π = 22/7). Find outermost ring radius ${3 * rad} to ${4 * rad} from pattern.`,
        `वलय = बड़े वृत्त−छोटा वृत्त = ${fmt(areas[3])}−${fmt(areas[2])} = ${fmt(areas[3] - areas[2])} सेमी²।`,
        `Ring = larger−smaller circle = ${fmt(areas[3])}−${fmt(areas[2])} = ${fmt(areas[3] - areas[2])} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30); const leaf = 2 * (PI * rad * rad / 4 - rad * rad / 2), rate = ri(r, 20, 100);
      return mk("ch12-segment", "real-life", `क्षेत्रफल ${fmt(leaf)} सेमी², लागत ₹${fmt(leaf * rate)}`,
        `पत्ती-आकार की सजावट त्रिज्या ${rad} सेमी के दो 90° वृत्तखंडों से बनी है। रंगने का क्षेत्रफल और ₹${rate}/सेमी² लागत निकालिए (π = 22/7)।`,
        `Leaf decoration made of two 90° segments radius ${rad} cm. Find painting area and cost ₹${rate}/cm² (π = 22/7).`,
        `एक वृत्तखंड = ${fmt(PI * rad * rad / 4 - rad * rad / 2)} सेमी², पत्ती = ${fmt(leaf)} सेमी²। लागत = ₹${fmt(leaf * rate)}।`,
        `One segment = ${fmt(PI * rad * rad / 4 - rad * rad / 2)} cm², leaf = ${fmt(leaf)} cm². Cost = ₹${fmt(leaf * rate)}.`); },
    (r) => { const R = 3.5 * ri(r, 4, 30), w = 3.5 * ri(r, 1, 23);
      return mk("ch12-combination", "why-proof", `${fmt(PI * (2 * R * w + w * w))} मी²`,
        `वलय क्षेत्रफल π[(R+w)²−R²] = π(2Rw+w²) क्यों होता है? R = ${R} मी, w = ${w} मी पर दोनों रूपों से मान निकालकर दिखाइए (π = 22/7)।`,
        `Why ring area π[(R+w)²−R²] = π(2Rw+w²)? R = ${R} m, w = ${w} m, compute both forms (π = 22/7).`,
        `(R+w)²−R² = 2Rw+w² बीजगणित से। मान π(2×${R}×${w}+${w}²) = ${fmt(PI * (2 * R * w + w * w))} मी², पहला रूप भी उतना ही।`,
        `(R+w)²−R² = 2Rw+w² by algebra. Value π(2×${R}×${w}+${w}²) = ${fmt(PI * (2 * R * w + w * w))} m², first form same.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 28), th = 15 * ri(r, 3, 11); const arc = th / 360 * 2 * PI * rad, area = th / 360 * PI * rad * rad;
      return mk("ch12-sector", "two-concept", `चाप ${fmt(arc)} सेमी, क्षेत्रफल ${fmt(area)} सेमी², जाँच ${fmt(0.5 * arc * rad)} सेमी²`,
        `त्रिज्या ${rad} सेमी, कोण ${th}° त्रिज्यखंड की चाप और क्षेत्रफल निकालिए, फिर क्षेत्रफल = ½×चाप×त्रिज्या से जाँचिए (π = 22/7)।`,
        `Sector radius ${rad} cm angle ${th}°, find arc and area, verify area = ½×arc×radius (π = 22/7).`,
        `चाप = ${fmt(arc)} सेमी, क्षेत्रफल = ${fmt(area)} सेमी²। जाँच ½×${fmt(arc)}×${rad} = ${fmt(0.5 * arc * rad)} सेमी² ✓।`,
        `Arc = ${fmt(arc)} cm, area = ${fmt(area)} cm². Check ½×${fmt(arc)}×${rad} = ${fmt(0.5 * arc * rad)} cm².`); },
    (r) => { const side = ri(r, 12, 40); const shaded = side * side - PI * (side / 2) ** 2;
      return mk("ch12-combination", "estimate", `लगभग ${fmt(shaded)} सेमी², वर्ग का लगभग ${fmt(shaded * 100 / (side * side))}%`,
        `भुजा लगभग ${side} सेमी वर्ग में सबसे बड़े वृत्त के बाहर कोनों का क्षेत्रफल अंदाज़िए और वर्ग का प्रतिशत बताइए (π = 22/7)।`,
        `Estimate corner area outside largest circle in square side about ${side} cm and percent of square (π = 22/7).`,
        `छायांकित ≈ ${side}²−π×${fmt(side / 2)}² ≈ ${fmt(shaded)} सेमी², वर्ग का लगभग ${fmt(shaded * 100 / (side * side))}%।`,
        `Shaded ≈ ${side}²−π×${fmt(side / 2)}² ≈ ${fmt(shaded)} cm², about ${fmt(shaded * 100 / (side * side))}% of square.`); },
    (r) => { const ths = [60, 90, 120, 180]; const rad = 3.5 * ri(r, 4, 28);
      return mk("ch12-sector", "table-graph", `सबसे बड़ा 180°: ${fmt(PI * rad * rad / 2)} सेमी²`,
        `त्रिज्या ${rad} सेमी तालिका क्षेत्रफल: ${ths.map((t) => `${t}°→${fmt(t / 360 * PI * rad * rad)}`).join(", ")} सेमी² (π = 22/7)। तालिका पढ़कर सबसे बड़ा/छोटा और उनका अनुपात लिखिए।`,
        `Radius ${rad} cm table areas: ${ths.map((t) => `${t}°→${fmt(t / 360 * PI * rad * rad)}`).join(", ")} cm² (π = 22/7). Read table, give largest/smallest and ratio.`,
        `सबसे छोटा 60°: ${fmt(PI * rad * rad / 6)} सेमी², सबसे बड़ा 180°: ${fmt(PI * rad * rad / 2)} सेमी², अनुपात 3:1।`,
        `Smallest 60°: ${fmt(PI * rad * rad / 6)} cm², largest 180°: ${fmt(PI * rad * rad / 2)} cm², ratio 3:1.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30);
      return mk("ch12-segment", "statement", `गलत; लघु ${fmt(PI * rad * rad / 4 - rad * rad / 2)} सेमी² < त्रिज्यखंड ${fmt(PI * rad * rad / 4)} सेमी²`,
        `कथन: "वृत्तखंड हमेशा त्रिज्यखंड से बड़ा होता है।" त्रिज्या ${rad} सेमी, 90° पर जाँचिए (π = 22/7)।`,
        `Statement: "Segment always larger than sector." Check radius ${rad} cm angle 90° (π = 22/7).`,
        `गलत। लघु वृत्तखंड = त्रिज्यखंड−त्रिभुज = ${fmt(PI * rad * rad / 4 - rad * rad / 2)} सेमी², त्रिज्यखंड ${fmt(PI * rad * rad / 4)} सेमी² से छोटा है।`,
        `False. Minor segment = sector−triangle = ${fmt(PI * rad * rad / 4 - rad * rad / 2)} cm², smaller than sector ${fmt(PI * rad * rad / 4)} cm².`); },
  ],
  // ================= ch13 Surface Areas and Volumes =================
  ch13: [
    (r) => { const rad = 3.5 * ri(r, 1, 25), h = ri(r, 5, 40); const v = PI * rad * rad * h + 1 / 3 * PI * rad * rad * h;
      return mk("ch13-combination", "direct", `${fmt(v)} सेमी³`,
        `एक ही त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी वाले बेलन के ऊपर उतनी ही ऊँचाई का शंकु रखा है। कुल आयतन निकालिए (π = 22/7)।`,
        `Cone of height ${h} cm on cylinder radius ${rad} cm height ${h} cm. Find total volume (π = 22/7).`,
        `बेलन = π${rad}²×${h} = ${fmt(PI * rad * rad * h)}, शंकु = ⅓π${rad}²×${h} = ${fmt(PI * rad * rad * h / 3)} सेमी³। कुल = ${fmt(v)} सेमी³।`,
        `Cylinder = π${rad}²×${h} = ${fmt(PI * rad * rad * h)}, cone = ⅓π${rad}²×${h} = ${fmt(PI * rad * rad * h / 3)} cm³. Total = ${fmt(v)} cm³.`); },
    (r) => { const R = pick(r, [6, 9, 12, 15]), n = pick(r, [8, 27, 64]); const small = R / Math.cbrt(n);
      return mk("ch13-conversion", "reverse", `${n} गोले, हर त्रिज्या ${fmt(small)} सेमी`,
        `त्रिज्या ${R} सेमी गोले को पिघलाकर त्रिज्या ${fmt(small)} सेमी के छोटे गोले बनाए गए। कितने गोले बने, आयतन संरक्षण से उलटी गणना कीजिए।`,
        `Sphere radius ${R} cm melted into small spheres radius ${fmt(small)} cm. How many, by volume conservation reverse calculation?`,
        `संख्या = बड़े आयतन÷छोटा आयतन = (${R}/${fmt(small)})³ = ${n}। पिघलाने में आयतन नहीं बदलता।`,
        `Number = large volume÷small volume = (${R}/${fmt(small)})³ = ${n}. Melting conserves volume.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 27), h = ri(r, 6, 36); const correct = 1 / 3 * PI * rad * rad * h, wrong = PI * rad * rad * h; const [hh, e] = nm(r);
      return mk("ch13-combination", "mistake", `${fmt(correct)} सेमी³`,
        `${hh} ने शंकु त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी का आयतन बेलन जैसा πr²h = ${fmt(wrong)} सेमी³ लिखा। गलती बताकर सही आयतन निकालिए (π = 22/7)।`,
        `${e} wrote cone radius ${rad} cm height ${h} cm volume as cylinder πr²h = ${fmt(wrong)} cm³. Explain mistake, find correct volume (π = 22/7).`,
        `शंकु बेलन का एक-तिहाई है: ⅓π×${rad}²×${h} = ${fmt(correct)} सेमी³।`,
        `Cone is one-third of cylinder: ⅓π×${rad}²×${h} = ${fmt(correct)} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 23); const v = (h: number) => PI * rad * rad * h;
      return mk("ch13-combination", "pattern", `${fmt(v(40))} सेमी³`,
        `बेलन त्रिज्या ${rad} सेमी आयतन तालिका: ऊँचाई 10 पर ${fmt(v(10))}, 20 पर ${fmt(v(20))}, 30 पर ${fmt(v(30))} सेमी³ (π = 22/7)। पैटर्न से ऊँचाई 40 का आयतन और नियम लिखिए।`,
        `Cylinder radius ${rad} cm volume table: height 10 gives ${fmt(v(10))}, 20 gives ${fmt(v(20))}, 30 gives ${fmt(v(30))} cm³ (π = 22/7). From pattern give height 40 volume and rule.`,
        `त्रिज्या स्थिर हो तो आयतन ऊँचाई के समानुपाती है। ऊँचाई 40 पर ${fmt(v(40))} सेमी³।`,
        `Radius fixed, volume proportional to height. Height 40 gives ${fmt(v(40))} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 24), h = ri(r, 8, 45); const v = PI * rad * rad * h + 2 / 3 * PI * rad ** 3; const litres = v / 1000;
      return mk("ch13-combination", "real-life", `${fmt(v)} सेमी³ = ${fmt(litres)} लीटर`,
        `टंकी बेलन त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी के ऊपर अर्धगोला ढक्कन है। कुल धारिता सेमी³ और लीटर में निकालिए (π = 22/7, 1000 सेमी³ = 1 लीटर)।`,
        `Tank cylinder radius ${rad} cm height ${h} cm with hemispherical top. Find capacity in cm³ and litres (π = 22/7, 1000 cm³ = 1 litre).`,
        `बेलन ${fmt(PI * rad * rad * h)} + अर्धगोला ⅔π${rad}³ = ${fmt(2 / 3 * PI * rad ** 3)} सेमी³। कुल ${fmt(v)} सेमी³ = ${fmt(litres)} लीटर।`,
        `Cylinder ${fmt(PI * rad * rad * h)} + hemisphere ⅔π${rad}³ = ${fmt(2 / 3 * PI * rad ** 3)} cm³. Total ${fmt(v)} cm³ = ${fmt(litres)} litres.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 25);
      return mk("ch13-combination", "why-proof", `शंकु ${fmt(PI * rad ** 3 / 3)} सेमी³, अर्धगोला ${fmt(2 * PI * rad ** 3 / 3)} सेमी³, बेलन ${fmt(PI * rad ** 3)} सेमी³`,
        `एक ही त्रिज्या ${rad} सेमी और ऊँचाई त्रिज्या के बराबर वाले शंकु, अर्धगोले, बेलन के आयतनों का अनुपात 1:2:3 क्यों है? मान निकालकर दिखाइए (π = 22/7)।`,
        `Why are volumes of cone, hemisphere, cylinder same radius ${rad} cm height equal radius in ratio 1:2:3? Compute values (π = 22/7).`,
        `शंकु ⅓πr³ = ${fmt(PI * rad ** 3 / 3)}, अर्धगोला ⅔πr³ = ${fmt(2 * PI * rad ** 3 / 3)}, बेलन πr³ = ${fmt(PI * rad ** 3)} सेमी³। अनुपात 1:2:3 है।`,
        `Cone ⅓πr³ = ${fmt(PI * rad ** 3 / 3)}, hemisphere ⅔πr³ = ${fmt(2 * PI * rad ** 3 / 3)}, cylinder πr³ = ${fmt(PI * rad ** 3)} cm³. Ratio 1:2:3.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 24), h = ri(r, 6, 40); const v = PI * rad * rad * h + 2 / 3 * PI * rad ** 3, sa = 2 * PI * rad * h + 2 * PI * rad * rad + PI * rad * rad;
      return mk("ch13-combination", "two-concept", `आयतन ${fmt(v)} सेमी³, बाहरी पृष्ठ ${fmt(sa)} सेमी²`,
        `खिलौना बेलन त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी और ऊपर अर्धगोला है, नीचे बंद है। आयतन और बाहरी पृष्ठ क्षेत्रफल निकालिए (π = 22/7)।`,
        `Toy cylinder radius ${rad} cm height ${h} cm with hemisphere on top, closed bottom. Find volume and outer surface area (π = 22/7).`,
        `आयतन = π${rad}²${h}+⅔π${rad}³ = ${fmt(v)} सेमी³। पृष्ठ = बेलन वक्र ${fmt(2 * PI * rad * h)} + अर्धगोला वक्र ${fmt(2 * PI * rad * rad)} + तल ${fmt(PI * rad * rad)} = ${fmt(sa)} सेमी²।`,
        `Volume = π${rad}²${h}+⅔π${rad}³ = ${fmt(v)} cm³. Surface = cylinder curved ${fmt(2 * PI * rad * h)} + hemisphere curved ${fmt(2 * PI * rad * rad)} + base ${fmt(PI * rad * rad)} = ${fmt(sa)} cm².`); },
    (r) => { const rad = ri(r, 4, 18); const exact = 4 / 3 * PI * rad ** 3, approx = 4 * rad ** 3;
      return mk("ch13-conversion", "estimate", `अंदाज़ा ${fmt(approx)} सेमी³, सही ${fmt(exact)} सेमी³`,
        `त्रिज्या ${rad} सेमी गोले का आयतन π ≈ 3 लेकर अंदाज़िए, फिर π = 22/7 से निकालकर अंतर बताइए।`,
        `Estimate sphere radius ${rad} cm volume with π ≈ 3, then π = 22/7 and difference.`,
        `π≈3 से 4/3×3×${rad}³ = ${fmt(approx)} सेमी³। π=22/7 से ${fmt(exact)} सेमी³, अंतर ${fmt(exact - approx)} सेमी³।`,
        `π≈3 gives 4/3×3×${rad}³ = ${fmt(approx)} cm³. π=22/7 gives ${fmt(exact)} cm³, difference ${fmt(exact - approx)} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 27); const v = (h: number) => 1 / 3 * PI * rad * rad * h;
      return mk("ch13-combination", "table-graph", `${fmt(v(36))} सेमी³`,
        `शंकु त्रिज्या ${rad} सेमी तालिका: ऊँचाई 12 पर आयतन ${fmt(v(12))}, 24 पर ${fmt(v(24))} सेमी³ (π = 22/7)। तालिका पढ़कर ऊँचाई 36 का आयतन निकालिए।`,
        `Cone radius ${rad} cm table: height 12 volume ${fmt(v(12))}, 24 volume ${fmt(v(24))} cm³ (π = 22/7). Read table, volume height 36.`,
        `आयतन ऊँचाई के समानुपाती है, 36 = 3×12, आयतन = 3×${fmt(v(12))} = ${fmt(v(36))} सेमी³।`,
        `Volume proportional to height, 36 = 3×12, volume = 3×${fmt(v(12))} = ${fmt(v(36))} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 25);
      return mk("ch13-combination", "statement", `गलत; 8 गुना, ${fmt(4 / 3 * PI * (2 * rad) ** 3)} सेमी³`,
        `कथन: "गोले की त्रिज्या दोगुनी करने पर आयतन दोगुना होता है।" त्रिज्या ${rad} सेमी से जाँचिए (π = 22/7)।`,
        `Statement: "Doubling sphere radius doubles volume." Check radius ${rad} cm (π = 22/7).`,
        `गलत। पहले ${fmt(4 / 3 * PI * rad ** 3)} सेमी³, त्रिज्या ${2 * rad} पर ${fmt(4 / 3 * PI * (2 * rad) ** 3)} सेमी³ = 8 गुना, आयतन r³ के समानुपाती है।`,
        `False. First ${fmt(4 / 3 * PI * rad ** 3)} cm³, radius ${2 * rad} gives ${fmt(4 / 3 * PI * (2 * rad) ** 3)} cm³ = 8 times, volume proportional to r³.`); },
    (r) => { const a = ri(r, 4, 24), n = pick(r, [8, 27, 64]); const smallSide = a / Math.cbrt(n);
      return mk("ch13-conversion", "direct", `${n} घन, हर भुजा ${fmt(smallSide)} सेमी`,
        `भुजा ${a} सेमी घन को पिघलाकर भुजा ${fmt(smallSide)} सेमी के छोटे घन बनाए गए। संख्या निकालिए।`,
        `Cube side ${a} cm melted into small cubes side ${fmt(smallSide)} cm. Find number.`,
        `संख्या = (${a}/${fmt(smallSide)})³ = ${n}। आयतन संरक्षित रहता है।`,
        `Number = (${a}/${fmt(smallSide)})³ = ${n}. Volume conserved.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 24), h = ri(r, 6, 42); const v = PI * rad * rad * h + 1 / 3 * PI * rad * rad * h;
      return mk("ch13-combination", "reverse", `${h} सेमी`,
        `बेलन+शंकु (त्रिज्या ${rad} सेमी, दोनों ऊँचाई बराबर h) कुल आयतन ${fmt(v)} सेमी³ है (π = 22/7)। h उलटी गणना से निकालिए।`,
        `Cylinder+cone radius ${rad} cm both height h total volume ${fmt(v)} cm³ (π = 22/7). Find h by reverse calculation.`,
        `कुल = π${rad}²h+⅓π${rad}²h = 4/3π${rad}²h = ${fmt(v)}, इसलिए h = ${h} सेमी।`,
        `Total = π${rad}²h+⅓π${rad}²h = 4/3π${rad}²h = ${fmt(v)}, so h = ${h} cm.`); },
    (r) => { const R = pick(r, [8, 12, 16]), small = R / 2; const [hh, e] = nm(r);
      return mk("ch13-conversion", "mistake", `8 गोले`,
        `${hh} ने कहा त्रिज्या ${R} सेमी गोले से त्रिज्या ${small} सेमी के 2 गोले बनेंगे क्योंकि त्रिज्या आधी है। गलती बताकर सही संख्या निकालिए।`,
        `${e} said sphere radius ${R} cm makes 2 spheres radius ${small} cm because radius half. Explain mistake, find correct number.`,
        `आयतन त्रिज्या के घन के समानुपाती है: संख्या = (${R}/${small})³ = 8, 2 नहीं।`,
        `Volume proportional to cube of radius: number = (${R}/${small})³ = 8, not 2.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 23); const sa = (k: number) => 4 * PI * (rad * k) ** 2;
      return mk("ch13-combination", "pattern", `${fmt(sa(4))} सेमी²`,
        `गोला पृष्ठ तालिका त्रिज्या ${rad} पर ${fmt(sa(1))}, ${2 * rad} पर ${fmt(sa(2))}, ${3 * rad} पर ${fmt(sa(3))} सेमी² (π = 22/7)। पैटर्न से त्रिज्या ${4 * rad} का पृष्ठ निकालिए।`,
        `Sphere surface table radius ${rad} gives ${fmt(sa(1))}, ${2 * rad} gives ${fmt(sa(2))}, ${3 * rad} gives ${fmt(sa(3))} cm² (π = 22/7). From pattern radius ${4 * rad} surface.`,
        `पृष्ठ r² के समानुपाती है: गुणक 1,4,9, अगला 16। पृष्ठ = 16×${fmt(sa(1))} = ${fmt(sa(4))} सेमी²।`,
        `Surface proportional to r²: factors 1,4,9, next 16. Surface = 16×${fmt(sa(1))} = ${fmt(sa(4))} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 1, 23), h = ri(r, 10, 50); const v = 1 / 3 * PI * rad * rad * h + 2 / 3 * PI * rad ** 3;
      return mk("ch13-combination", "real-life", `${fmt(v)} सेमी³`,
        `आइसक्रीम शंकु त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी के ऊपर अर्धगोला स्कूप है। कुल आइसक्रीम आयतन निकालिए (π = 22/7)।`,
        `Ice-cream cone radius ${rad} cm height ${h} cm with hemispherical scoop. Find total ice-cream volume (π = 22/7).`,
        `शंकु ${fmt(PI * rad * rad * h / 3)} + अर्धगोला ${fmt(2 * PI * rad ** 3 / 3)} = ${fmt(v)} सेमी³।`,
        `Cone ${fmt(PI * rad * rad * h / 3)} + hemisphere ${fmt(2 * PI * rad ** 3 / 3)} = ${fmt(v)} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 25), h = ri(r, 6, 36);
      return mk("ch13-conversion", "why-proof", `${fmt(PI * rad * rad * h)} सेमी³ दोनों`,
        `बेलन त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी का पानी उसी त्रिज्या के शंकु में डालने पर शंकु की ऊँचाई 3 गुनी क्यों चाहिए? आयतन निकालकर समझाइए (π = 22/7)।`,
        `Why cone same radius ${rad} cm needs height 3 times cylinder height ${h} cm to hold its water? Compute volume explain (π = 22/7).`,
        `बेलन आयतन π${rad}²×${h} = ${fmt(PI * rad * rad * h)} सेमी³। शंकु ⅓π${rad}²H बराबर रखने पर H = 3×${h} = ${3 * h} सेमी, क्योंकि ⅓ गुणक भरना है।`,
        `Cylinder volume π${rad}²×${h} = ${fmt(PI * rad * rad * h)} cm³. Cone ⅓π${rad}²H equal gives H = 3×${h} = ${3 * h} cm, to compensate ⅓ factor.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 24), h = ri(r, 8, 44); const l = Math.sqrt(rad * rad + h * h); const v = PI * rad * rad * h + 1 / 3 * PI * rad * rad * h, canvas = 2 * PI * rad * h + PI * rad * l;
      return mk("ch13-combination", "two-concept", `आयतन ${fmt(v)} सेमी³, कैनवास लगभग ${fmt(canvas)} सेमी²`,
        `तंबू बेलन त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी और ऊपर शंकु ऊँचाई ${h} सेमी है, तल खुला है। आयतन और कैनवास क्षेत्रफल निकालिए (π = 22/7)।`,
        `Tent cylinder radius ${rad} cm height ${h} cm cone height ${h} cm on top, open base. Find volume and canvas area (π = 22/7).`,
        `आयतन = π${rad}²${h}+⅓π${rad}²${h} = ${fmt(v)} सेमी³। शंकु तिर्यक ऊँचाई √(${rad}²+${h}²) ≈ ${fmt(l)} सेमी। कैनवास = 2π${rad}${h}+π${rad}×${fmt(l)} ≈ ${fmt(canvas)} सेमी²।`,
        `Volume = π${rad}²${h}+⅓π${rad}²${h} = ${fmt(v)} cm³. Cone slant √(${rad}²+${h}²) ≈ ${fmt(l)} cm. Canvas = 2π${rad}${h}+π${rad}×${fmt(l)} ≈ ${fmt(canvas)} cm².`); },
    (r) => { const a = ri(r, 6, 30), b = ri(r, 4, 24), c = ri(r, 3, 18); const v = a * b * c;
      return mk("ch13-conversion", "estimate", `${v} सेमी³`,
        `घनाभ ${a}×${b}×${c} सेमी धातु पिघलाकर गोला बनाया गया। गोले का आयतन अंदाज़े/संरक्षण से बताइए, त्रिज्या निकाले बिना।`,
        `Cuboid ${a}×${b}×${c} cm metal melted into sphere. Give sphere volume by conservation, without radius.`,
        `पिघलाने में आयतन वही रहता है: ${a}×${b}×${c} = ${v} सेमी³।`,
        `Melting keeps volume: ${a}×${b}×${c} = ${v} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 23); const v = (h: number) => PI * rad * rad * h + 2 / 3 * PI * rad ** 3;
      return mk("ch13-combination", "table-graph", `${fmt(v(30))} सेमी³`,
        `टंकी बेलन त्रिज्या ${rad} सेमी + अर्धगोला तालिका: बेलन ऊँचाई 10 पर कुल ${fmt(v(10))}, 20 पर ${fmt(v(20))} सेमी³ (π = 22/7)। ऊँचाई 30 पर कुल तालिका से निकालिए।`,
        `Tank cylinder radius ${rad} cm + hemisphere table: cylinder height 10 total ${fmt(v(10))}, 20 total ${fmt(v(20))} cm³ (π = 22/7). Height 30 total from table.`,
        `हर 10 सेमी ऊँचाई पर बेलन आयतन ${fmt(PI * rad * rad * 10)} सेमी³ बढ़ता है। कुल = ${fmt(v(20))}+${fmt(PI * rad * rad * 10)} = ${fmt(v(30))} सेमी³।`,
        `Each 10 cm height adds cylinder volume ${fmt(PI * rad * rad * 10)} cm³. Total = ${fmt(v(20))}+${fmt(PI * rad * rad * 10)} = ${fmt(v(30))} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 25);
      return mk("ch13-combination", "statement", `गलत; अर्धगोला ${fmt(2 * PI * rad ** 3 / 3)} सेमी³, शंकु ${fmt(PI * rad ** 3 / 3)} सेमी³`,
        `कथन: "त्रिज्या ${rad} सेमी अर्धगोले और ऊँचाई त्रिज्या बराबर शंकु का आयतन बराबर है।" जाँचिए (π = 22/7)।`,
        `Statement: "Hemisphere radius ${rad} cm and cone height equal radius have equal volume." Check (π = 22/7).`,
        `गलत। अर्धगोला ⅔π${rad}³ = ${fmt(2 * PI * rad ** 3 / 3)} सेमी³, शंकु ⅓π${rad}³ = ${fmt(PI * rad ** 3 / 3)} सेमी³, अर्धगोला दोगुना है।`,
        `False. Hemisphere ⅔π${rad}³ = ${fmt(2 * PI * rad ** 3 / 3)} cm³, cone ⅓π${rad}³ = ${fmt(PI * rad ** 3 / 3)} cm³, hemisphere double.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 24), h = ri(r, 5, 38); const v = 4 / 3 * PI * rad ** 3 + PI * rad * rad * h;
      return mk("ch13-combination", "direct", `${fmt(v)} सेमी³`,
        `कैप्सूल बेलन त्रिज्या ${rad} सेमी लंबाई ${h} सेमी के दोनों सिरों पर अर्धगोले हैं। कुल आयतन निकालिए (π = 22/7)।`,
        `Capsule cylinder radius ${rad} cm length ${h} cm with hemispheres both ends. Find total volume (π = 22/7).`,
        `दो अर्धगोले = एक गोला 4/3π${rad}³ = ${fmt(4 / 3 * PI * rad ** 3)}। बेलन ${fmt(PI * rad * rad * h)}। कुल ${fmt(v)} सेमी³।`,
        `Two hemispheres = sphere 4/3π${rad}³ = ${fmt(4 / 3 * PI * rad ** 3)}. Cylinder ${fmt(PI * rad * rad * h)}. Total ${fmt(v)} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 25), h = ri(r, 6, 40); const v = 1 / 3 * PI * rad * rad * h;
      return mk("ch13-conversion", "reverse", `${h} सेमी`,
        `शंकु त्रिज्या ${rad} सेमी आयतन ${fmt(v)} सेमी³ है (π = 22/7)। ऊँचाई उलटी गणना से निकालिए।`,
        `Cone radius ${rad} cm volume ${fmt(v)} cm³ (π = 22/7). Find height by reverse calculation.`,
        `⅓π${rad}²h = ${fmt(v)} से h = 3×${fmt(v)}÷(π${rad}²) = ${h} सेमी।`,
        `⅓π${rad}²h = ${fmt(v)} gives h = 3×${fmt(v)}÷(π${rad}²) = ${h} cm.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 27), h = ri(r, 6, 36); const correct = 2 * PI * rad * h, wrong = 2 * PI * rad * (rad + h); const [hh, e] = nm(r);
      return mk("ch13-combination", "mistake", `${fmt(correct)} सेमी²`,
        `${hh} ने खुले बेलन त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी के वक्र पृष्ठ में तल भी जोड़कर ${fmt(wrong)} सेमी² लिखा। गलती बताकर वक्र पृष्ठ निकालिए (π = 22/7)।`,
        `${e} added bases to curved surface open cylinder radius ${rad} cm height ${h} cm getting ${fmt(wrong)} cm². Explain mistake, find curved surface (π = 22/7).`,
        `वक्र पृष्ठ केवल 2πrh = 2π×${rad}×${h} = ${fmt(correct)} सेमी², तल नहीं जुड़ते।`,
        `Curved surface only 2πrh = 2π×${rad}×${h} = ${fmt(correct)} cm², bases not added.`); },
    (r) => { const a = ri(r, 2, 18); const v = (k: number) => (a * k) ** 3;
      return mk("ch13-conversion", "pattern", `${v(4)} सेमी³`,
        `घन आयतन तालिका भुजा ${a} पर ${v(1)}, ${2 * a} पर ${v(2)}, ${3 * a} पर ${v(3)} सेमी³। पैटर्न से भुजा ${4 * a} का आयतन और नियम लिखिए।`,
        `Cube volume table side ${a} gives ${v(1)}, ${2 * a} gives ${v(2)}, ${3 * a} gives ${v(3)} cm³. From pattern side ${4 * a} volume and rule.`,
        `आयतन भुजा के घन के समानुपाती है: (${4 * a})³ = ${v(4)} सेमी³।`,
        `Volume proportional to cube of side: (${4 * a})³ = ${v(4)} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 28), h = ri(r, 10, 60); const v = PI * rad * rad * h, rate = ri(r, 2, 20);
      return mk("ch13-combination", "real-life", `${fmt(v / 1000)} लीटर, लागत ₹${fmt(v / 1000 * rate)}`,
        `बेलनाकार टंकी त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी पानी से भरी है। लीटर में पानी और ₹${rate}/लीटर लागत निकालिए (π = 22/7)।`,
        `Cylindrical tank radius ${rad} cm height ${h} cm full of water. Find litres and cost ₹${rate}/litre (π = 22/7).`,
        `आयतन π${rad}²×${h} = ${fmt(v)} सेमी³ = ${fmt(v / 1000)} लीटर। लागत ₹${fmt(v / 1000 * rate)}।`,
        `Volume π${rad}²×${h} = ${fmt(v)} cm³ = ${fmt(v / 1000)} litres. Cost ₹${fmt(v / 1000 * rate)}.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 25);
      return mk("ch13-combination", "why-proof", `कुल पृष्ठ ${fmt(3 * PI * rad * rad)} सेमी²`,
        `अर्धगोले त्रिज्या ${rad} सेमी का कुल पृष्ठ 3πr² क्यों होता है, 2πr² क्यों नहीं? मान निकालकर समझाइए (π = 22/7)।`,
        `Why hemisphere radius ${rad} cm total surface 3πr² not 2πr²? Compute explain (π = 22/7).`,
        `वक्र पृष्ठ 2π${rad}² = ${fmt(2 * PI * rad * rad)} और समतल तल π${rad}² = ${fmt(PI * rad * rad)} सेमी²। कुल ${fmt(3 * PI * rad * rad)} सेमी²।`,
        `Curved 2π${rad}² = ${fmt(2 * PI * rad * rad)} plus flat base π${rad}² = ${fmt(PI * rad * rad)} cm². Total ${fmt(3 * PI * rad * rad)} cm².`); },
    (r) => { const R = 3.5 * ri(r, 2, 28), h = ri(r, 8, 42); const v = 4 / 3 * PI * R ** 3, cylH = v / (PI * R * R);
      return mk("ch13-conversion", "two-concept", `बेलन ऊँचाई ${fmt(cylH)} सेमी`,
        `गोला त्रिज्या ${R} सेमी पिघलाकर उसी त्रिज्या का बेलन बनाया गया। बेलन ऊँचाई निकालिए और बताइए यह त्रिज्या का कितना गुना है (π = 22/7)।`,
        `Sphere radius ${R} cm melted into cylinder same radius. Find cylinder height and multiple of radius (π = 22/7).`,
        `गोला आयतन 4/3π${R}³ = ${fmt(v)} सेमी³। बेलन π${R}²H बराबर रखने पर H = 4${R}/3 = ${fmt(cylH)} सेमी, त्रिज्या का 4/3 गुना।`,
        `Sphere volume 4/3π${R}³ = ${fmt(v)} cm³. Cylinder π${R}²H equal gives H = 4${R}/3 = ${fmt(cylH)} cm, 4/3 times radius.`); },
    (r) => { const rad = ri(r, 5, 20), h = ri(r, 8, 45); const v = PI * rad * rad * h, approx = 3 * rad * rad * h;
      return mk("ch13-combination", "estimate", `अंदाज़ा ${fmt(approx)} सेमी³, सही ${fmt(v)} सेमी³`,
        `बेलन त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी आयतन π ≈ 3 से अंदाज़िए, फिर π = 22/7 से सही निकालिए।`,
        `Estimate cylinder radius ${rad} cm height ${h} cm volume π ≈ 3, then exact π = 22/7.`,
        `अंदाज़ा 3×${rad}²×${h} = ${fmt(approx)} सेमी³। सही π${rad}²${h} = ${fmt(v)} सेमी³।`,
        `Estimate 3×${rad}²×${h} = ${fmt(approx)} cm³. Exact π${rad}²${h} = ${fmt(v)} cm³.`); },
    (r) => { const coins = ri(r, 20, 120), rad = pick(r, [1.4, 2.1, 3.5]), thick = pick(r, [0.2, 0.5]);
      const v = coins * PI * rad * rad * thick, h = coins * thick;
      return mk("ch13-conversion", "table-graph", `ऊँचाई ${fmt(h)} सेमी, आयतन ${fmt(v)} सेमी³`,
        `तालिका: एक सिक्का त्रिज्या ${rad} सेमी मोटाई ${thick} सेमी। ${coins} सिक्कों का ढेर बेलन बनता है। तालिका/गणना से ढेर ऊँचाई और आयतन निकालिए (π = 22/7)।`,
        `Table: one coin radius ${rad} cm thickness ${thick} cm. Stack of ${coins} coins forms cylinder. Find stack height and volume (π = 22/7).`,
        `ऊँचाई = ${coins}×${thick} = ${fmt(h)} सेमी। आयतन = π${rad}²×${fmt(h)} = ${fmt(v)} सेमी³।`,
        `Height = ${coins}×${thick} = ${fmt(h)} cm. Volume = π${rad}²×${fmt(h)} = ${fmt(v)} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 25), h = ri(r, 6, 36);
      return mk("ch13-combination", "statement", `गलत; शंकु ${fmt(PI * rad * rad * h / 3)} सेमी³, बेलन ${fmt(PI * rad * rad * h)} सेमी³`,
        `कथन: "एक ही त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी शंकु और बेलन का आयतन बराबर है।" जाँचिए (π = 22/7)।`,
        `Statement: "Cone and cylinder same radius ${rad} cm height ${h} cm equal volume." Check (π = 22/7).`,
        `गलत। शंकु ⅓π${rad}²${h} = ${fmt(PI * rad * rad * h / 3)} सेमी³, बेलन π${rad}²${h} = ${fmt(PI * rad * rad * h)} सेमी³, शंकु एक-तिहाई है।`,
        `False. Cone ⅓π${rad}²${h} = ${fmt(PI * rad * rad * h / 3)} cm³, cylinder π${rad}²${h} = ${fmt(PI * rad * rad * h)} cm³, cone one-third.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 24), h = ri(r, 6, 40); const sa = 2 * PI * rad * h + 2 * PI * rad * rad;
      return mk("ch13-combination", "direct", `${fmt(sa)} सेमी²`,
        `बंद बेलन त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी का कुल पृष्ठ क्षेत्रफल निकालिए (π = 22/7)।`,
        `Find total surface area closed cylinder radius ${rad} cm height ${h} cm (π = 22/7).`,
        `कुल पृष्ठ = 2π${rad}(${rad}+${h}) = ${fmt(sa)} सेमी²।`,
        `Total surface = 2π${rad}(${rad}+${h}) = ${fmt(sa)} cm².`); },
    (r) => { const R = pick(r, [6, 9, 12, 18]), wireR = pick(r, [0.5, 1, 1.5]); const length = (4 / 3 * PI * R ** 3) / (PI * wireR * wireR);
      return mk("ch13-conversion", "reverse", `${fmt(length)} सेमी`,
        `गोला त्रिज्या ${R} सेमी पिघलाकर त्रिज्या ${wireR} सेमी तार बनाया गया। तार लंबाई आयतन संरक्षण से निकालिए (π = 22/7)।`,
        `Sphere radius ${R} cm melted into wire radius ${wireR} cm. Find wire length by volume conservation (π = 22/7).`,
        `तार बेलन है: π×${wireR}²×L = 4/3π×${R}³, L = ${fmt(length)} सेमी।`,
        `Wire is cylinder: π×${wireR}²×L = 4/3π×${R}³, L = ${fmt(length)} cm.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 27); const correct = 4 * PI * rad * rad, wrong = 2 * PI * rad * rad; const [hh, e] = nm(r);
      return mk("ch13-combination", "mistake", `${fmt(correct)} सेमी²`,
        `${hh} ने गोला त्रिज्या ${rad} सेमी पृष्ठ 2πr² = ${fmt(wrong)} सेमी² लिखा। गलती बताकर सही पृष्ठ निकालिए (π = 22/7)।`,
        `${e} wrote sphere radius ${rad} cm surface 2πr² = ${fmt(wrong)} cm². Explain mistake, correct surface (π = 22/7).`,
        `2πr² अर्धगोले का वक्र पृष्ठ है। गोला पृष्ठ 4π${rad}² = ${fmt(correct)} सेमी²।`,
        `2πr² is hemisphere curved surface. Sphere surface 4π${rad}² = ${fmt(correct)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 1, 23); const v = (h: number) => 1 / 3 * PI * rad * rad * h + 2 / 3 * PI * rad ** 3;
      return mk("ch13-combination", "pattern", `${fmt(v(45))} सेमी³`,
        `आइसक्रीम शंकु त्रिज्या ${rad} सेमी + अर्धगोला तालिका: शंकु ऊँचाई 15 पर कुल ${fmt(v(15))}, 30 पर ${fmt(v(30))} सेमी³ (π = 22/7)। पैटर्न से ऊँचाई 45 कुल निकालिए।`,
        `Ice-cream cone radius ${rad} cm + hemisphere table: cone height 15 total ${fmt(v(15))}, 30 total ${fmt(v(30))} cm³ (π = 22/7). Pattern height 45 total.`,
        `हर 15 सेमी ऊँचाई पर शंकु आयतन ${fmt(PI * rad * rad * 15 / 3)} सेमी³ बढ़ता है। कुल = ${fmt(v(30))}+${fmt(PI * rad * rad * 5)} = ${fmt(v(45))} सेमी³।`,
        `Each 15 cm height adds cone volume ${fmt(PI * rad * rad * 15 / 3)} cm³. Total = ${fmt(v(30))}+${fmt(PI * rad * rad * 5)} = ${fmt(v(45))} cm³.`); },
    (r) => { const a = ri(r, 8, 30), b = ri(r, 6, 24), c = ri(r, 4, 20), rate = ri(r, 5, 60); const sa = 2 * (a * b + b * c + c * a);
      return mk("ch13-combination", "real-life", `पृष्ठ ${sa} सेमी², लागत ₹${sa * rate}`,
        `घनाभ डिब्बा ${a}×${b}×${c} सेमी बाहर से रंगना है, दर ₹${rate}/सेमी²। पृष्ठ क्षेत्रफल और लागत निकालिए।`,
        `Cuboid box ${a}×${b}×${c} cm painted outside at ₹${rate}/cm². Find surface area and cost.`,
        `पृष्ठ = 2(${a}×${b}+${b}×${c}+${c}×${a}) = ${sa} सेमी²। लागत = ${sa}×${rate} = ₹${sa * rate}।`,
        `Surface = 2(${a}×${b}+${b}×${c}+${c}×${a}) = ${sa} cm². Cost = ${sa}×${rate} = ₹${sa * rate}.`); },
    (r) => { const R = pick(r, [6, 9, 12, 15]), n = pick(r, [8, 27]);
      return mk("ch13-conversion", "why-proof", `${n} गोले`,
        `त्रिज्या ${R} सेमी गोले से त्रिज्या ${fmt(R / Math.cbrt(n))} सेमी के ${n} गोले क्यों बनते हैं, ${Math.cbrt(n)} क्यों नहीं? आयतन अनुपात से समझाइए।`,
        `Why sphere radius ${R} cm makes ${n} spheres radius ${fmt(R / Math.cbrt(n))} cm, not ${Math.cbrt(n)}? Explain volume ratio.`,
        `त्रिज्या अनुपात ${Math.cbrt(n)}:1 है, आयतन अनुपात घन ${n}:1 होता है। इसलिए संख्या ${n} है।`,
        `Radius ratio ${Math.cbrt(n)}:1, volume ratio cube ${n}:1. Hence number ${n}.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 24), h = ri(r, 6, 38); const v = PI * rad * rad * h, sa = 2 * PI * rad * (rad + h);
      return mk("ch13-combination", "two-concept", `आयतन ${fmt(v)} सेमी³, कुल पृष्ठ ${fmt(sa)} सेमी²`,
        `बंद बेलन त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी का आयतन और कुल पृष्ठ दोनों निकालिए, इकाइयों का अंतर लिखिए (π = 22/7)।`,
        `Closed cylinder radius ${rad} cm height ${h} cm, find volume and total surface, note units difference (π = 22/7).`,
        `आयतन π${rad}²${h} = ${fmt(v)} सेमी³ (घन इकाई)। पृष्ठ 2π${rad}(${rad}+${h}) = ${fmt(sa)} सेमी² (वर्ग इकाई)।`,
        `Volume π${rad}²${h} = ${fmt(v)} cm³ (cubic unit). Surface 2π${rad}(${rad}+${h}) = ${fmt(sa)} cm² (square unit).`); },
    (r) => { const rad = ri(r, 4, 16), h = ri(r, 6, 36); const v = PI * rad * rad * h / 3, approx = rad * rad * h;
      return mk("ch13-combination", "estimate", `अंदाज़ा ${fmt(approx)} सेमी³, सही ${fmt(v)} सेमी³`,
        `शंकु त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी आयतन π ≈ 3 से अंदाज़िए, फिर π = 22/7 से सही निकालिए।`,
        `Estimate cone radius ${rad} cm height ${h} cm volume π ≈ 3, then exact π = 22/7.`,
        `अंदाज़ा ⅓×3×${rad}²×${h} = ${fmt(approx)} सेमी³। सही ⅓π${rad}²${h} = ${fmt(v)} सेमी³।`,
        `Estimate ⅓×3×${rad}²×${h} = ${fmt(approx)} cm³. Exact ⅓π${rad}²${h} = ${fmt(v)} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 23); const sa = (h: number) => 2 * PI * rad * h;
      return mk("ch13-combination", "table-graph", `${fmt(sa(40))} सेमी²`,
        `बेलन वक्र पृष्ठ त्रिज्या ${rad} सेमी तालिका: ऊँचाई 10 पर ${fmt(sa(10))}, 20 पर ${fmt(sa(20))}, 30 पर ${fmt(sa(30))} सेमी² (π = 22/7)। ऊँचाई 40 मान तालिका से निकालिए।`,
        `Cylinder curved surface radius ${rad} cm table: height 10 gives ${fmt(sa(10))}, 20 gives ${fmt(sa(20))}, 30 gives ${fmt(sa(30))} cm² (π = 22/7). Height 40 from table.`,
        `वक्र पृष्ठ ऊँचाई के समानुपाती है, हर 10 पर ${fmt(sa(10))} बढ़ता है। ऊँचाई 40 पर ${fmt(sa(40))} सेमी²।`,
        `Curved surface proportional to height, each 10 adds ${fmt(sa(10))}. Height 40 gives ${fmt(sa(40))} cm².`); },
    (r) => { const a = ri(r, 4, 20);
      return mk("ch13-conversion", "statement", `गलत; आयतन 8 गुना, पृष्ठ 4 गुना`,
        `कथन: "घन भुजा ${a} सेमी दोगुनी करने पर आयतन और पृष्ठ दोनों दोगुने होते हैं।" जाँचिए।`,
        `Statement: "Doubling cube side ${a} cm doubles volume and surface." Check.`,
        `गलत। आयतन ${a ** 3} से ${(2 * a) ** 3} सेमी³ = 8 गुना। पृष्ठ ${6 * a * a} से ${6 * (2 * a) ** 2} सेमी² = 4 गुना।`,
        `False. Volume ${a ** 3} to ${(2 * a) ** 3} cm³ = 8 times. Surface ${6 * a * a} to ${6 * (2 * a) ** 2} cm² = 4 times.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 24), h = ri(r, 8, 42); const v = 2 / 3 * PI * rad ** 3 + 1 / 3 * PI * rad * rad * h;
      return mk("ch13-combination", "direct", `${fmt(v)} सेमी³`,
        `खिलौना अर्धगोला त्रिज्या ${rad} सेमी के ऊपर शंकु ऊँचाई ${h} सेमी है। कुल आयतन निकालिए (π = 22/7)।`,
        `Toy hemisphere radius ${rad} cm with cone height ${h} cm on top. Find total volume (π = 22/7).`,
        `अर्धगोला ${fmt(2 * PI * rad ** 3 / 3)} + शंकु ${fmt(PI * rad * rad * h / 3)} = ${fmt(v)} सेमी³।`,
        `Hemisphere ${fmt(2 * PI * rad ** 3 / 3)} + cone ${fmt(PI * rad * rad * h / 3)} = ${fmt(v)} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 25), h = ri(r, 6, 44); const v = PI * rad * rad * h;
      return mk("ch13-conversion", "reverse", `${h} सेमी`,
        `बेलन त्रिज्या ${rad} सेमी आयतन ${fmt(v)} सेमी³ है (π = 22/7)। ऊँचाई उलटी गणना से निकालिए।`,
        `Cylinder radius ${rad} cm volume ${fmt(v)} cm³ (π = 22/7). Find height reverse.`,
        `π${rad}²h = ${fmt(v)}, h = ${fmt(v)}÷(π${rad}²) = ${h} सेमी।`,
        `π${rad}²h = ${fmt(v)}, h = ${fmt(v)}÷(π${rad}²) = ${h} cm.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 27), h = ri(r, 6, 36); const l = Math.sqrt(rad * rad + h * h), correct = PI * rad * l, wrong = PI * rad * h; const [hh, e] = nm(r);
      return mk("ch13-combination", "mistake", `लगभग ${fmt(correct)} सेमी²`,
        `${hh} ने शंकु त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी वक्र पृष्ठ πrh = ${fmt(wrong)} सेमी² लिखा। गलती बताकर सही वक्र पृष्ठ निकालिए (π = 22/7)।`,
        `${e} wrote cone radius ${rad} cm height ${h} cm curved surface πrh = ${fmt(wrong)} cm². Explain mistake, correct curved surface (π = 22/7).`,
        `वक्र पृष्ठ πrl है, l तिर्यक ऊँचाई √(${rad}²+${h}²) ≈ ${fmt(l)} सेमी। सही π×${rad}×${fmt(l)} ≈ ${fmt(correct)} सेमी²।`,
        `Curved surface πrl, slant l √(${rad}²+${h}²) ≈ ${fmt(l)} cm. Correct π×${rad}×${fmt(l)} ≈ ${fmt(correct)} cm².`); },
    (r) => { const R = ri(r, 4, 30); const v = (k: number) => 4 / 3 * PI * (R * k) ** 3;
      return mk("ch13-conversion", "pattern", `${fmt(v(3))} सेमी³`,
        `गोला आयतन त्रिज्या ${R} पर ${fmt(v(1))}, ${2 * R} पर ${fmt(v(2))} सेमी³ (π = 22/7)। पैटर्न से त्रिज्या ${3 * R} आयतन निकालिए।`,
        `Sphere volume radius ${R} gives ${fmt(v(1))}, ${2 * R} gives ${fmt(v(2))} cm³ (π = 22/7). Pattern radius ${3 * R} volume.`,
        `आयतन r³ समानुपाती: त्रिज्या 3 गुनी → आयतन 27 गुना = 27×${fmt(v(1))} = ${fmt(v(3))} सेमी³।`,
        `Volume proportional r³: radius 3 times → volume 27 times = 27×${fmt(v(1))} = ${fmt(v(3))} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 4, 30), h = ri(r, 20, 80); const canvas = 2 * PI * rad * h + PI * rad * Math.sqrt(rad * rad + h * h), rate = ri(r, 10, 90);
      return mk("ch13-combination", "real-life", `कैनवास लगभग ${fmt(canvas)} सेमी², लागत ₹${fmt(canvas * rate)}`,
        `तंबू बेलन त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी, शंकु ऊँचाई ${h} सेमी, तल खुला। कैनवास क्षेत्रफल और ₹${rate}/सेमी² लागत निकालिए (π = 22/7)।`,
        `Tent cylinder radius ${rad} cm height ${h} cm cone height ${h} cm open base. Canvas area and cost ₹${rate}/cm² (π = 22/7).`,
        `कैनवास = 2π${rad}${h}+π${rad}√(${rad}²+${h}²) ≈ ${fmt(canvas)} सेमी²। लागत ₹${fmt(canvas * rate)}।`,
        `Canvas = 2π${rad}${h}+π${rad}√(${rad}²+${h}²) ≈ ${fmt(canvas)} cm². Cost ₹${fmt(canvas * rate)}.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 25), h = ri(r, 6, 36);
      return mk("ch13-combination", "why-proof", `बेलन ${fmt(PI * rad * rad * h)} सेमी³, शंकु ${fmt(PI * rad * rad * h / 3)} सेमी³`,
        `एक ही आधार त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी बेलन में शंकु का पानी 3 बार क्यों भरता है? आयतन निकालकर समझाइए (π = 22/7)।`,
        `Why cone water fills cylinder same base radius ${rad} cm height ${h} cm in 3 pours? Compute volumes explain (π = 22/7).`,
        `बेलन π${rad}²${h} = ${fmt(PI * rad * rad * h)} सेमी³, शंकु ⅓π${rad}²${h} = ${fmt(PI * rad * rad * h / 3)} सेमी³। अनुपात 3:1, इसलिए 3 बार।`,
        `Cylinder π${rad}²${h} = ${fmt(PI * rad * rad * h)} cm³, cone ⅓π${rad}²${h} = ${fmt(PI * rad * rad * h / 3)} cm³. Ratio 3:1, hence 3 pours.`); },
    (r) => { const a = ri(r, 18, 30), rad = 3.5 * ri(r, 1, 23), h = ri(r, 4, 12); const v = a ** 3 - PI * rad * rad * h;
      return mk("ch13-combination", "two-concept", `${fmt(v)} सेमी³`,
        `घन भुजा ${a} सेमी से बेलनाकार छेद त्रिज्या ${rad} सेमी गहराई ${h} सेमी निकाला गया। बचा आयतन निकालिए (π = 22/7)।`,
        `Cylindrical hole radius ${rad} cm depth ${h} cm removed from cube side ${a} cm. Remaining volume (π = 22/7).`,
        `घन ${a ** 3} − बेलन π${rad}²${h} = ${a ** 3}−${fmt(PI * rad * rad * h)} = ${fmt(v)} सेमी³।`,
        `Cube ${a ** 3} − cylinder π${rad}²${h} = ${a ** 3}−${fmt(PI * rad * rad * h)} = ${fmt(v)} cm³.`); },
    (r) => { const rad = ri(r, 5, 18); const exact = 2 * PI * rad ** 3 / 3, approx = 2 * rad ** 3;
      return mk("ch13-combination", "estimate", `अंदाज़ा ${fmt(approx)} सेमी³, सही ${fmt(exact)} सेमी³`,
        `अर्धगोला त्रिज्या ${rad} सेमी आयतन π ≈ 3 से अंदाज़िए, फिर π = 22/7 से सही निकालिए।`,
        `Estimate hemisphere radius ${rad} cm volume π ≈ 3, then exact π = 22/7.`,
        `अंदाज़ा ⅔×3×${rad}³ = ${fmt(approx)} सेमी³। सही ⅔π${rad}³ = ${fmt(exact)} सेमी³।`,
        `Estimate ⅔×3×${rad}³ = ${fmt(approx)} cm³. Exact ⅔π${rad}³ = ${fmt(exact)} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 23); const v = (h: number) => PI * rad * rad * h + 1 / 3 * PI * rad * rad * h;
      return mk("ch13-combination", "table-graph", `${fmt(v(45))} सेमी³`,
        `बेलन+शंकु त्रिज्या ${rad} सेमी तालिका ऊँचाई 15 पर कुल ${fmt(v(15))}, 30 पर ${fmt(v(30))} सेमी³ (π = 22/7)। ऊँचाई 45 कुल तालिका से निकालिए।`,
        `Cylinder+cone radius ${rad} cm table height 15 total ${fmt(v(15))}, 30 total ${fmt(v(30))} cm³ (π = 22/7). Height 45 total from table.`,
        `कुल ऊँचाई समानुपाती है: 45 = 3×15, कुल = 3×${fmt(v(15))} = ${fmt(v(45))} सेमी³।`,
        `Total proportional height: 45 = 3×15, total = 3×${fmt(v(15))} = ${fmt(v(45))} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 25), h = ri(r, 6, 36);
      return mk("ch13-conversion", "statement", `गलत; आयतन वही ${fmt(PI * rad * rad * h)} सेमी³`,
        `कथन: "बेलन त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी धातु पिघलाकर शंकु बनाने पर आयतन घट जाता है।" सही/गलत तर्क दीजिए (π = 22/7)।`,
        `Statement: "Melting cylinder radius ${rad} cm height ${h} cm into cone reduces volume." True/false reasoning (π = 22/7).`,
        `गलत। पिघलाने में आयतन संरक्षित: बेलन π${rad}²${h} = ${fmt(PI * rad * rad * h)} सेमी³, शंकु का आयतन भी उतना ही होगा, आकार बदलेगा।`,
        `False. Melting conserves volume: cylinder π${rad}²${h} = ${fmt(PI * rad * rad * h)} cm³, cone volume same, shape changes.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 24), h = ri(r, 6, 40); const sa = 2 * PI * rad * h + 2 * PI * rad * rad + PI * rad * rad;
      return mk("ch13-combination", "direct", `${fmt(sa)} सेमी²`,
        `बेलन त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी ऊपर अर्धगोला, नीचे बंद, बाहरी पृष्ठ निकालिए (π = 22/7)।`,
        `Cylinder radius ${rad} cm height ${h} cm hemisphere top closed bottom, outer surface (π = 22/7).`,
        `पृष्ठ = बेलन वक्र ${fmt(2 * PI * rad * h)} + अर्धगोला वक्र ${fmt(2 * PI * rad * rad)} + तल ${fmt(PI * rad * rad)} = ${fmt(sa)} सेमी²।`,
        `Surface = cylinder curved ${fmt(2 * PI * rad * h)} + hemisphere curved ${fmt(2 * PI * rad * rad)} + base ${fmt(PI * rad * rad)} = ${fmt(sa)} cm².`); },
    (r) => { const a = ri(r, 6, 30), b = ri(r, 4, 24), c = ri(r, 3, 18); const v = a * b * c, side = Math.cbrt(v);
      return mk("ch13-conversion", "reverse", `लगभग ${fmt(side)} सेमी`,
        `घनाभ ${a}×${b}×${c} सेमी पिघलाकर घन बनाया गया। घन भुजा उलटी गणना से निकालिए।`,
        `Cuboid ${a}×${b}×${c} cm melted into cube. Find cube side reverse.`,
        `आयतन ${v} सेमी³, भुजा = ∛${v} ≈ ${fmt(side)} सेमी।`,
        `Volume ${v} cm³, side = ∛${v} ≈ ${fmt(side)} cm.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 27), h = ri(r, 6, 36); const correct = 2 * PI * rad * (rad + h), wrong = 2 * PI * rad * h; const [hh, e] = nm(r);
      return mk("ch13-combination", "mistake", `${fmt(correct)} सेमी²`,
        `${hh} ने बंद बेलन त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी कुल पृष्ठ केवल वक्र ${fmt(wrong)} सेमी² लिखा। क्या छूटा? सही कुल पृष्ठ निकालिए (π = 22/7)।`,
        `${e} wrote closed cylinder radius ${rad} cm height ${h} cm total surface only curved ${fmt(wrong)} cm². What missed? Correct total (π = 22/7).`,
        `दो तल 2π${rad}² = ${fmt(2 * PI * rad * rad)} सेमी² छूटे। कुल = ${fmt(wrong)}+${fmt(2 * PI * rad * rad)} = ${fmt(correct)} सेमी²।`,
        `Two bases 2π${rad}² = ${fmt(2 * PI * rad * rad)} cm² missed. Total = ${fmt(wrong)}+${fmt(2 * PI * rad * rad)} = ${fmt(correct)} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 1, 23); const v = (h: number) => 2 / 3 * PI * rad ** 3 + PI * rad * rad * h;
      return mk("ch13-combination", "pattern", `${fmt(v(40))} सेमी³`,
        `कैप्सूल-जैसी टंकी त्रिज्या ${rad} सेमी अर्धगोला+बेलन तालिका: बेलन ऊँचाई 10 कुल ${fmt(v(10))}, 20 कुल ${fmt(v(20))}, 30 कुल ${fmt(v(30))} सेमी³ (π = 22/7)। ऊँचाई 40 कुल पैटर्न से निकालिए।`,
        `Hemisphere+cylinder radius ${rad} cm table: cylinder height 10 total ${fmt(v(10))}, 20 total ${fmt(v(20))}, 30 total ${fmt(v(30))} cm³ (π = 22/7). Height 40 pattern.`,
        `हर 10 ऊँचाई पर ${fmt(PI * rad * rad * 10)} सेमी³ बढ़ता है। कुल = ${fmt(v(30))}+${fmt(PI * rad * rad * 10)} = ${fmt(v(40))} सेमी³।`,
        `Each 10 height adds ${fmt(PI * rad * rad * 10)} cm³. Total = ${fmt(v(30))}+${fmt(PI * rad * rad * 10)} = ${fmt(v(40))} cm³.`); },
    (r) => { const rad = 3.5 * ri(r, 2, 28), h = ri(r, 12, 60); const v = 1 / 3 * PI * rad * rad * h, bags = Math.ceil(v / 1000);
      return mk("ch13-combination", "real-life", `${fmt(v)} सेमी³, लगभग ${bags} थैले (1 लीटर वाले)`,
        `शंकु आकार रेत ढेर त्रिज्या ${rad} सेमी ऊँचाई ${h} सेमी है। आयतन और 1 लीटर थैलों की संख्या अंदाज़े से निकालिए (π = 22/7)।`,
        `Conical sand heap radius ${rad} cm height ${h} cm. Volume and number of 1-litre bags estimate (π = 22/7).`,
        `आयतन ⅓π${rad}²${h} = ${fmt(v)} सेमी³ = ${fmt(v / 1000)} लीटर, लगभग ${bags} थैले।`,
        `Volume ⅓π${rad}²${h} = ${fmt(v)} cm³ = ${fmt(v / 1000)} litres, about ${bags} bags.`); },
    (r) => { const R = 3 * ri(r, 2, 20), small = R / 3;
      return mk("ch13-conversion", "why-proof", `27 गोले`,
        `त्रिज्या ${R} सेमी गोले से त्रिज्या ${small} सेमी के कितने गोले बनेंगे और घन नियम क्यों लगेगा, समझाइए।`,
        `Sphere radius ${R} cm into spheres radius ${small} cm, how many and why cube rule? Explain.`,
        `त्रिज्या अनुपात 3:1, आयतन अनुपात 27:1, इसलिए 27 गोले। आयतन त्रिज्या घन समानुपाती है।`,
        `Radius ratio 3:1, volume ratio 27:1, hence 27 spheres. Volume proportional cube radius.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 24), h = ri(r, 6, 40); const v = 1 / 3 * PI * rad * rad * h + 2 / 3 * PI * rad ** 3, sa = PI * rad * Math.sqrt(rad * rad + h * h) + 2 * PI * rad * rad;
      return mk("ch13-combination", "two-concept", `आयतन ${fmt(v)} सेमी³, वक्र पृष्ठ लगभग ${fmt(sa)} सेमी²`,
        `शंकु ऊँचाई ${h} सेमी + अर्धगोला त्रिज्या ${rad} सेमी खिलौने का आयतन और वक्र पृष्ठ निकालिए (π = 22/7)।`,
        `Cone height ${h} cm + hemisphere radius ${rad} cm toy volume and curved surface (π = 22/7).`,
        `आयतन शंकु ${fmt(PI * rad * rad * h / 3)}+अर्धगोला ${fmt(2 * PI * rad ** 3 / 3)} = ${fmt(v)} सेमी³। वक्र पृष्ठ शंकु π${rad}√(${rad}²+${h}²)+अर्धगोला 2π${rad}² ≈ ${fmt(sa)} सेमी²।`,
        `Volume cone ${fmt(PI * rad * rad * h / 3)}+hemisphere ${fmt(2 * PI * rad ** 3 / 3)} = ${fmt(v)} cm³. Curved cone π${rad}√(${rad}²+${h}²)+hemisphere 2π${rad}² ≈ ${fmt(sa)} cm².`); },
    (r) => { const a = ri(r, 8, 32), b = ri(r, 6, 26), c = ri(r, 4, 22); const v = a * b * c;
      return mk("ch13-conversion", "estimate", `${v} सेमी³, लगभग ${fmt(v / 1000)} लीटर`,
        `घनाभ टंकी ${a}×${b}×${c} सेमी धारिता सेमी³ और लीटर अंदाज़े से निकालिए।`,
        `Cuboid tank ${a}×${b}×${c} cm capacity cm³ and litres estimate.`,
        `आयतन ${a}×${b}×${c} = ${v} सेमी³ = ${fmt(v / 1000)} लीटर।`,
        `Volume ${a}×${b}×${c} = ${v} cm³ = ${fmt(v / 1000)} litres.`); },
    (r) => { const rad = 3.5 * ri(r, 1, 23); const sa = (h: number) => 2 * PI * rad * (rad + h);
      return mk("ch13-combination", "table-graph", `${fmt(sa(50))} सेमी²`,
        `बंद बेलन त्रिज्या ${rad} सेमी कुल पृष्ठ तालिका ऊँचाई 10 पर ${fmt(sa(10))}, 30 पर ${fmt(sa(30))} सेमी² (π = 22/7)। ऊँचाई 50 मान तालिका नियम से निकालिए।`,
        `Closed cylinder radius ${rad} cm total surface table height 10 gives ${fmt(sa(10))}, 30 gives ${fmt(sa(30))} cm² (π = 22/7). Height 50 by table rule.`,
        `हर 20 ऊँचाई पर वक्र पृष्ठ ${fmt(2 * PI * rad * 20)} सेमी² बढ़ता है, तल स्थिर। मान = ${fmt(sa(30))}+${fmt(2 * PI * rad * 20)} = ${fmt(sa(50))} सेमी²।`,
        `Each 20 height adds curved ${fmt(2 * PI * rad * 20)} cm², bases fixed. Value = ${fmt(sa(30))}+${fmt(2 * PI * rad * 20)} = ${fmt(sa(50))} cm².`); },
    (r) => { const rad = 3.5 * ri(r, 1, 25);
      return mk("ch13-combination", "statement", `सही; दोनों ${fmt(2 * PI * rad * rad)} सेमी²`,
        `कथन: "अर्धगोला त्रिज्या ${rad} सेमी वक्र पृष्ठ बेलन त्रिज्या ${rad} सेमी ऊँचाई ${rad} सेमी वक्र पृष्ठ के बराबर है।" जाँचिए (π = 22/7)।`,
        `Statement: "Hemisphere radius ${rad} cm curved surface equals cylinder radius ${rad} cm height ${rad} cm curved surface." Check (π = 22/7).`,
        `सही। अर्धगोला 2π${rad}² = ${fmt(2 * PI * rad * rad)} सेमी², बेलन 2π${rad}×${rad} = ${fmt(2 * PI * rad * rad)} सेमी²।`,
        `True. Hemisphere 2π${rad}² = ${fmt(2 * PI * rad * rad)} cm², cylinder 2π${rad}×${rad} = ${fmt(2 * PI * rad * rad)} cm².`); },
  ],
  // ================= ch14 Statistics =================
  ch14: [
    (r) => { const n = pick(r, [5, 6, 7, 8, 10]), base = ri(r, 8, 60), step = ri(r, 2, 9); const a = Array.from({ length: n }, (_, i) => base + step * i + ri(r, 0, 4));
      return mk("ch14-mean", "direct", `${fmt(mean(a))}`,
        `अंक हैं: ${lst(a)}। इनका माध्य निकालिए, योग और संख्या अलग लिखिए।`,
        `Marks are: ${lst(a)}. Find mean, writing sum and count separately.`,
        `योग = ${sum(a)}, संख्या = ${n}, माध्य = ${sum(a)}÷${n} = ${fmt(mean(a))}।`,
        `Sum = ${sum(a)}, count = ${n}, mean = ${sum(a)}÷${n} = ${fmt(mean(a))}.`); },
    (r) => { const n = pick(r, [5, 6, 8, 10]), m = ri(r, 12, 85);
      return mk("ch14-mean", "reverse", `योग ${n * m}`,
        `${n} विद्यार्थियों के अंकों का माध्य ${m} है। कुल योग उलटी गणना से निकालिए।`,
        `Mean marks of ${n} students is ${m}. Find total sum by reverse calculation.`,
        `योग = माध्य×संख्या = ${m}×${n} = ${n * m}।`,
        `Sum = mean×count = ${m}×${n} = ${n * m}.`); },
    (r) => { const n = pick(r, [5, 6, 7, 8]), base = ri(r, 10, 55); const a = Array.from({ length: n }, (_, i) => base + i * ri(r, 2, 7)); const [h, e] = nm(r);
      return mk("ch14-mean", "mistake", `${fmt(mean(a))}`,
        `${h} ने आँकड़ों ${lst(a)} का माध्य योग ${sum(a)} को ${n - 1} से भाग देकर ${fmt(sum(a) / (n - 1))} लिखा। गलती बताकर सही माध्य निकालिए।`,
        `${e} divided sum ${sum(a)} of data ${lst(a)} by ${n - 1} getting mean ${fmt(sum(a) / (n - 1))}. Explain mistake, correct mean.`,
        `आँकड़े ${n} हैं, हर ${n} होगा ${n - 1} नहीं। माध्य = ${sum(a)}÷${n} = ${fmt(mean(a))}।`,
        `There are ${n} values, denominator ${n} not ${n - 1}. Mean = ${sum(a)}÷${n} = ${fmt(mean(a))}.`); },
    (r) => { const a0 = ri(r, 3, 30), d = ri(r, 2, 9); const seq = [0, 1, 2, 3, 4].map((i) => a0 + d * i);
      return mk("ch14-mean", "pattern", `${a0 + 2 * d}`,
        `क्रम ${lst(seq)} समांतर क्रम है। पैटर्न पहचानकर माध्य बिना पूरा योग किए निकालिए और कारण लिखिए।`,
        `Sequence ${lst(seq)} is arithmetic. Recognise pattern, find mean without full sum, give reason.`,
        `समांतर क्रम में माध्य बीच वाला पद होता है: ${seq[2]}। जाँच योग ${sum(seq)}÷5 = ${mean(seq)}।`,
        `In arithmetic sequence mean is middle term: ${seq[2]}. Check sum ${sum(seq)}÷5 = ${mean(seq)}.`); },
    (r) => { const n = 7, base = ri(r, 15, 80); const a = Array.from({ length: n }, () => base + ri(r, -12, 18));
      return mk("ch14-mean", "real-life", `${fmt(mean(a))} रन`,
        `क्रिकेटर के 7 मैचों के रन: ${lst(a)}। औसत रन निकालिए और बताइए औसत से ऊपर कितने मैच हैं।`,
        `Cricketer runs in 7 matches: ${lst(a)}. Find average runs and how many matches above average.`,
        `योग ${sum(a)}, औसत = ${sum(a)}÷7 = ${fmt(mean(a))} रन। औसत से ऊपर ${a.filter((x) => x > mean(a)).length} मैच हैं।`,
        `Sum ${sum(a)}, average = ${sum(a)}÷7 = ${fmt(mean(a))} runs. Above average: ${a.filter((x) => x > mean(a)).length} matches.`); },
    (r) => { const n = pick(r, [4, 5, 6]), base = ri(r, 10, 50); const a = Array.from({ length: n }, (_, i) => base + i * ri(r, 1, 8)); const m = mean(a);
      return mk("ch14-mean", "why-proof", `विचलन योग 0, माध्य ${fmt(m)}`,
        `आँकड़े ${lst(a)} के लिए माध्य से विचलनों (x−माध्य) का योग शून्य क्यों होता है? मान निकालकर दिखाइए।`,
        `For data ${lst(a)}, why sum of deviations from mean is zero? Compute show.`,
        `माध्य ${fmt(m)}। विचलन: ${a.map((x) => fmt(x - m)).join(", ")}। योग = ${fmt(sum(a.map((x) => x - m)))} = 0, क्योंकि धनात्मक और ऋणात्मक विचलन संतुलित होते हैं।`,
        `Mean ${fmt(m)}. Deviations: ${a.map((x) => fmt(x - m)).join(", ")}. Sum = ${fmt(sum(a.map((x) => x - m)))} = 0, positive and negative balance.`); },
    (r) => { const n = pick(r, [7, 9, 11]), base = ri(r, 10, 60), step = ri(r, 2, 8); const a = Array.from({ length: n }, (_, i) => base + step * i + ri(r, 0, 3));
      const shuffled = [...a.slice(3), ...a.slice(0, 3)];
      return mk("ch14-median", "two-concept", `माध्य ${fmt(mean(a))}, माध्यिका ${med(a)}`,
        `आँकड़े ${lst(shuffled)} का माध्य और माध्यिका दोनों निकालिए। दोनों में अंतर क्यों हो सकता है, लिखिए।`,
        `Data ${lst(shuffled)}, find mean and median. Why can they differ?`,
        `माध्य = ${sum(a)}÷${n} = ${fmt(mean(a))}। क्रमबद्ध ${lst(sorted(a))}, बीच वाला मान माध्यिका = ${med(a)}। माध्य हर मान से, माध्यिका केवल बीच की स्थिति से प्रभावित होती है।`,
        `Mean = ${sum(a)}÷${n} = ${fmt(mean(a))}. Sorted ${lst(sorted(a))}, middle value median = ${med(a)}. Mean uses every value, median only middle position.`); },
    (r) => { const base = ri(r, 20, 70); const a = Array.from({ length: 8 }, () => base + ri(r, -15, 20));
      return mk("ch14-mean", "estimate", `लगभग ${fmt(mean(a))}, परास ${Math.min(...a)}–${Math.max(...a)}`,
        `आँकड़े ${lst(a)} देखकर पहले अंदाज़ा लगाइए माध्य किस परास में होगा, फिर सही माध्य निकालिए।`,
        `Data ${lst(a)}, first estimate range of mean, then exact mean.`,
        `माध्य सबसे छोटे ${Math.min(...a)} और सबसे बड़े ${Math.max(...a)} के बीच होगा। सही माध्य = ${sum(a)}÷8 = ${fmt(mean(a))}।`,
        `Mean lies between smallest ${Math.min(...a)} and largest ${Math.max(...a)}. Exact mean = ${sum(a)}÷8 = ${fmt(mean(a))}.`); },
    (r) => { const vals = [ri(r, 5, 15), ri(r, 16, 25), ri(r, 26, 35), ri(r, 36, 50)]; const freq = [ri(r, 2, 9), ri(r, 3, 12), ri(r, 2, 10), ri(r, 1, 8)];
      const N = sum(freq), S = sum(vals.map((v, i) => v * freq[i]));
      return mk("ch14-mean", "table-graph", `${fmt(S / N)}`,
        `बारंबारता तालिका: मान ${lst(vals)}; बारंबारता ${lst(freq)}। तालिका पढ़कर माध्य निकालिए।`,
        `Frequency table: values ${lst(vals)}; frequencies ${lst(freq)}. Read table find mean.`,
        `Σfx = ${vals.map((v, i) => `${v}×${freq[i]}`).join("+")} = ${S}, Σf = ${N}, माध्य = ${S}÷${N} = ${fmt(S / N)}।`,
        `Σfx = ${vals.map((v, i) => `${v}×${freq[i]}`).join("+")} = ${S}, Σf = ${N}, mean = ${S}÷${N} = ${fmt(S / N)}.`); },
    (r) => { const base = ri(r, 20, 60); const a = Array.from({ length: 6 }, (_, i) => base + i * ri(r, 2, 6));
      return mk("ch14-mean", "statement", `गलत; नया माध्य ${fmt(mean(a) + 5)}`,
        `कथन: "आँकड़ों ${lst(a)} के हर मान में 5 जोड़ने पर माध्य वही रहता है।" जाँचिए।`,
        `Statement: "Adding 5 to every value of ${lst(a)} keeps mean same." Check.`,
        `गलत। पुराना माध्य ${fmt(mean(a))}, हर मान +5 से योग ${6 * 5} बढ़ता है, नया माध्य ${fmt(mean(a) + 5)} = पुराना+5।`,
        `False. Old mean ${fmt(mean(a))}, each +5 raises sum by ${30}, new mean ${fmt(mean(a) + 5)} = old+5.`); },
    (r) => { const mode = ri(r, 8, 60), k = ri(r, 3, 5); const mult = ri(r, 1, 3); const others = [-13, -7, 4, 9, 17, 25].map((o) => mode + o * mult);
      const a = [...Array(k).fill(mode), ...others.slice(0, 5)];
      return mk("ch14-mode", "direct", `बहुलक ${mode}, बारंबारता ${k}`,
        `आँकड़े: ${lst(a)}। बहुलक और उसकी बारंबारता निकालिए।`,
        `Data: ${lst(a)}. Find mode and its frequency.`,
        `${mode} सबसे अधिक ${k} बार आया है, इसलिए बहुलक ${mode} है।`,
        `${mode} occurs most often ${k} times, mode is ${mode}.`); },
    (r) => { const mode = ri(r, 10, 70), other = mode + ri(r, 5, 20), fOther = ri(r, 2, 5), fMode = fOther + ri(r, 1, 4);
      return mk("ch14-mode", "reverse", `${fMode} बार`,
        `आँकड़ों में ${other} कुल ${fOther} बार आया है और बहुलक ${mode} है, जिसकी बारंबारता ${other} से ${fMode - fOther} अधिक है। ${mode} कितनी बार आया, उलटी सोच से निकालिए।`,
        `In data ${other} occurs ${fOther} times and mode is ${mode}, frequency ${fMode - fOther} more than ${other}. How many times ${mode}, reverse thinking?`,
        `बहुलक बारंबारता = ${fOther}+${fMode - fOther} = ${fMode} बार।`,
        `Mode frequency = ${fOther}+${fMode - fOther} = ${fMode} times.`); },
    (r) => { const mode = ri(r, 8, 40), big = mode + ri(r, 25, 60); const a = [mode, mode, mode, big, mode + 3, mode + 7, mode + 11]; const [h, e] = nm(r);
      return mk("ch14-mode", "mistake", `बहुलक ${mode}`,
        `${h} ने आँकड़ों ${lst(a)} का बहुलक सबसे बड़ा मान ${big} लिखा। गलती बताकर सही बहुलक निकालिए।`,
        `${e} wrote mode of ${lst(a)} as largest value ${big}. Explain mistake, correct mode.`,
        `बहुलक सबसे अधिक बार आने वाला मान है, सबसे बड़ा नहीं। ${mode} तीन बार आया है, बहुलक ${mode} है।`,
        `Mode is most frequent value, not largest. ${mode} occurs three times, mode ${mode}.`); },
    (r) => { const x = ri(r, 6, 40);
      return mk("ch14-mode", "pattern", `बहुलक ${x + 10}`,
        `पैटर्न आँकड़े: ${x}, ${x + 10}, ${x + 10}, ${x + 20}, ${x + 10}, ${x + 30}। बहुलक पहचानिए और बताइए हर मान में ${ri(r, 2, 9)} जोड़ने पर बहुलक कैसे बदलेगा।`,
        `Pattern data: ${x}, ${x + 10}, ${x + 10}, ${x + 20}, ${x + 10}, ${x + 30}. Identify mode and how adding a constant to every value changes mode.`,
        `${x + 10} तीन बार आया है, बहुलक ${x + 10}। हर मान में स्थिर संख्या जोड़ने पर बहुलक में भी उतना ही जुड़ता है।`,
        `${x + 10} occurs three times, mode ${x + 10}. Adding constant to every value adds same to mode.`); },
    (r) => { const size = ri(r, 5, 13), k = ri(r, 4, 9); const a = [...Array(k).fill(size), size - 1, size + 1, size + 2, size - 1];
      return mk("ch14-mode", "real-life", `बहुलक आकार ${size}, ${k} जोड़े`,
        `जूता दुकान बिक्री आकार: ${lst(a)}। सबसे अधिक बिकने वाला आकार और उसकी संख्या निकालिए, दुकानदार को सलाह दीजिए।`,
        `Shoe shop sales sizes: ${lst(a)}. Find best-selling size and count, advise shopkeeper.`,
        `आकार ${size} सबसे अधिक ${k} बार बिका, बहुलक ${size}। दुकानदार को यह आकार सबसे अधिक रखना चाहिए।`,
        `Size ${size} sold most ${k} times, mode ${size}. Shopkeeper should stock this size most.`); },
    (r) => { const mode = ri(r, 10, 60); const a = [mode, mode, mode + 4, mode + 9, mode, mode + 15];
      return mk("ch14-mode", "why-proof", `बहुलक ${mode}, माध्य ${fmt(mean(a))}`,
        `आँकड़े ${lst(a)} में बहुलक माध्य से अलग क्यों हो सकता है? दोनों निकालकर कारण लिखिए।`,
        `Data ${lst(a)}, why mode can differ from mean? Compute both explain.`,
        `बहुलक ${mode} (3 बार)। माध्य = ${sum(a)}÷6 = ${fmt(mean(a))}। बहुलक केवल बारंबारता देखता है, माध्य सभी मानों का संतुलन है।`,
        `Mode ${mode} (3 times). Mean = ${sum(a)}÷6 = ${fmt(mean(a))}. Mode sees frequency only, mean balances all values.`); },
    (r) => { const mode = ri(r, 12, 55); const a = [mode - 8, mode, mode, mode + 3, mode + 7, mode, mode + 12];
      return mk("ch14-mode", "two-concept", `बहुलक ${mode}, माध्यिका ${med(a)}`,
        `आँकड़े ${lst(a)} का बहुलक और माध्यिका दोनों निकालिए।`,
        `Data ${lst(a)}, find mode and median.`,
        `बहुलक ${mode} (3 बार)। क्रमबद्ध ${lst(sorted(a))}, बीच वाला मान माध्यिका ${med(a)}।`,
        `Mode ${mode} (3 times). Sorted ${lst(sorted(a))}, middle value median ${med(a)}.`); },
    (r) => { const l = pick(r, [10, 20, 30, 40]), h = pick(r, [5, 10]), f1 = ri(r, 12, 28), f0 = ri(r, 4, f1 - 3), f2 = ri(r, 4, f1 - 3);
      const mode = l + (f1 - f0) / (2 * f1 - f0 - f2) * h;
      return mk("ch14-mode", "estimate", `लगभग ${fmt(mode)}`,
        `बहुलक वर्ग ${l}–${l + h} है, f1 = ${f1}, f0 = ${f0}, f2 = ${f2}, h = ${h}। समूहित बहुलक का अंदाज़ा सूत्र से निकालिए।`,
        `Modal class ${l}–${l + h}, f1 = ${f1}, f0 = ${f0}, f2 = ${f2}, h = ${h}. Estimate grouped mode by formula.`,
        `बहुलक = ${l}+(${f1}−${f0})/(2×${f1}−${f0}−${f2})×${h} ≈ ${fmt(mode)}।`,
        `Mode = ${l}+(${f1}−${f0})/(2×${f1}−${f0}−${f2})×${h} ≈ ${fmt(mode)}.`); },
    (r) => { const vals = [ri(r, 4, 12), ri(r, 13, 22), ri(r, 23, 34), ri(r, 35, 48)]; const freq = [ri(r, 2, 7), ri(r, 11, 18), ri(r, 3, 9), ri(r, 1, 6)];
      return mk("ch14-mode", "table-graph", `बहुलक ${vals[1]}, बारंबारता ${freq[1]}`,
        `तालिका मान: ${lst(vals)}; बारंबारता: ${lst(freq)}। तालिका पढ़कर बहुलक निकालिए।`,
        `Table values: ${lst(vals)}; frequencies: ${lst(freq)}. Read table find mode.`,
        `सबसे अधिक बारंबारता ${freq[1]} मान ${vals[1]} की है, बहुलक ${vals[1]}।`,
        `Highest frequency ${freq[1]} is value ${vals[1]}, mode ${vals[1]}.`); },
    (r) => { const x = ri(r, 10, 50), y = x + ri(r, 5, 20); const a = [x, x, y, y, x + 2, y + 3];
      return mk("ch14-mode", "statement", `गलत; दो बहुलक ${x} और ${y}`,
        `कथन: "आँकड़ों ${lst(a)} का एक ही बहुलक है।" जाँचिए और बहुलक लिखिए।`,
        `Statement: "Data ${lst(a)} has only one mode." Check give modes.`,
        `गलत। ${x} और ${y} दोनों 2-2 बार आए हैं, इसलिए दो बहुलक ${x} और ${y} हैं (द्विबहुलक)।`,
        `False. ${x} and ${y} both occur twice, two modes ${x} and ${y} (bimodal).`); },
    (r) => { const n = pick(r, [7, 9, 11, 13]), base = ri(r, 8, 55), step = ri(r, 2, 8); const a = Array.from({ length: n }, (_, i) => base + step * i + ri(r, 0, 3));
      const sh = [...a.slice(2), ...a.slice(0, 2)];
      return mk("ch14-median", "direct", `${med(a)}`,
        `आँकड़े ${lst(sh)} की माध्यिका निकालिए। पहले क्रमबद्ध करना क्यों ज़रूरी है, लिखिए।`,
        `Data ${lst(sh)}, find median. Why sorting first necessary?`,
        `क्रमबद्ध ${lst(sorted(a))}। ${n} मानों में बीच वाला ${(n + 1) / 2}वाँ मान ${med(a)} है। बिना क्रम के बीच वाला मान गलत हो सकता है।`,
        `Sorted ${lst(sorted(a))}. Middle ${(n + 1) / 2}th of ${n} values is ${med(a)}. Without sorting middle value can be wrong.`); },
    (r) => { const medVal = ri(r, 20, 80), a = [medVal - 15, medVal - 7, medVal, medVal + 6, medVal + 14];
      return mk("ch14-median", "reverse", `बीच वाला मान ${medVal}`,
        `5 क्रमबद्ध आँकड़ों की माध्यिका ${medVal} है और आँकड़े ${lst(a)} हैं। कौन-सा मान माध्यिका है और उससे छोटे/बड़े कितने मान हैं, उलटी सोच से बताइए।`,
        `Median of 5 sorted values is ${medVal}, data ${lst(a)}. Which value is median and how many smaller/larger, reverse thinking?`,
        `बीच वाला तीसरा मान ${medVal} माध्यिका है; 2 मान छोटे, 2 मान बड़े हैं।`,
        `Middle third value ${medVal} is median; 2 smaller, 2 larger.`); },
    (r) => { const base = ri(r, 10, 50); const a = [base + 30, base, base + 10, base + 50, base + 20]; const [h, e] = nm(r);
      return mk("ch14-median", "mistake", `${med(a)}`,
        `${h} ने आँकड़ों ${lst(a)} की माध्यिका बीच वाला मान ${a[2]} लिखा बिना क्रमबद्ध किए। गलती बताकर सही माध्यिका निकालिए।`,
        `${e} wrote median of ${lst(a)} as middle value ${a[2]} without sorting. Explain mistake correct median.`,
        `पहले क्रमबद्ध: ${lst(sorted(a))}। बीच वाला मान ${med(a)} है, ${a[2]} नहीं।`,
        `Sort first: ${lst(sorted(a))}. Middle value ${med(a)}, not ${a[2]}.`); },
    (r) => { const n = 2 * ri(r, 4, 30) + 1;
      return mk("ch14-median", "pattern", `${(n + 1) / 2}`,
        `पहली ${n} प्राकृतिक संख्याओं 1 से ${n} की माध्यिका पैटर्न से निकालिए और नियम लिखिए।`,
        `Median of first ${n} natural numbers 1 to ${n} by pattern, state rule.`,
        `विषम संख्या में माध्यिका बीच वाली संख्या (${n}+1)/2 = ${(n + 1) / 2} है।`,
        `Odd count median middle number (${n}+1)/2 = ${(n + 1) / 2}.`); },
    (r) => { const base = ri(r, 140, 165); const a = Array.from({ length: 9 }, (_, i) => base + i * ri(r, 1, 4));
      const sh = [...a.slice(4), ...a.slice(0, 4)];
      return mk("ch14-median", "real-life", `${med(a)} सेमी`,
        `9 विद्यार्थियों की ऊँचाई सेमी में: ${lst(sh)}। माध्यिका ऊँचाई निकालिए और अर्थ लिखिए।`,
        `Heights cm of 9 students: ${lst(sh)}. Find median height and meaning.`,
        `क्रमबद्ध ${lst(sorted(a))}, माध्यिका ${med(a)} सेमी। आधे विद्यार्थी इससे छोटे/बराबर और आधे बड़े/बराबर हैं।`,
        `Sorted ${lst(sorted(a))}, median ${med(a)} cm. Half students at or below, half at or above.`); },
    (r) => { const base = ri(r, 10, 60); const a = [base, base + 5, base + 10, base + 15, base + 200];
      return mk("ch14-median", "why-proof", `माध्यिका ${med(a)}, माध्य ${fmt(mean(a))}`,
        `आँकड़े ${lst(a)} में एक बहुत बड़ा मान ${base + 200} है। माध्यिका माध्य से कम प्रभावित क्यों होती है? दोनों निकालिए।`,
        `Data ${lst(a)} has very large value ${base + 200}. Why median less affected than mean? Compute both.`,
        `माध्यिका बीच वाला ${med(a)} है। माध्य = ${sum(a)}÷5 = ${fmt(mean(a))}, बड़ा मान योग बढ़ाकर माध्य खींच लेता है, माध्यिका स्थिति पर निर्भर है।`,
        `Median middle ${med(a)}. Mean = ${sum(a)}÷5 = ${fmt(mean(a))}, large value pulls mean, median depends on position.`); },
    (r) => { const n = pick(r, [6, 8, 10]), base = ri(r, 12, 60), step = ri(r, 2, 9); const a = Array.from({ length: n }, (_, i) => base + step * i);
      return mk("ch14-median", "two-concept", `माध्यिका ${fmt(med(a))}, माध्य ${fmt(mean(a))}`,
        `सम संख्या आँकड़े ${lst(a)} की माध्यिका और माध्य निकालिए। सम संख्या में माध्यिका कैसे ली जाती है?`,
        `Even count data ${lst(a)}, find median and mean. How median taken for even count?`,
        `बीच के दो मान ${a[n / 2 - 1]}, ${a[n / 2]} का औसत माध्यिका = ${fmt(med(a))}। माध्य = ${sum(a)}÷${n} = ${fmt(mean(a))}।`,
        `Average of middle two ${a[n / 2 - 1]}, ${a[n / 2]} median = ${fmt(med(a))}. Mean = ${sum(a)}÷${n} = ${fmt(mean(a))}.`); },
    (r) => { const l = pick(r, [10, 20, 30]), h = pick(r, [5, 10]), N = pick(r, [40, 50, 60]), cf = ri(r, 8, N / 2 - 6); const f = Math.ceil(N / 2 - cf) + ri(r, 2, 12);
      const median = l + (N / 2 - cf) / f * h;
      return mk("ch14-median", "estimate", `लगभग ${fmt(median)}`,
        `माध्यिका वर्ग ${l}–${l + h}, N = ${N}, उससे पहले संचयी बारंबारता ${cf}, वर्ग बारंबारता ${f}, h = ${h}। समूहित माध्यिका अंदाज़े से निकालिए।`,
        `Median class ${l}–${l + h}, N = ${N}, cumulative before ${cf}, class frequency ${f}, h = ${h}. Estimate grouped median.`,
        `माध्यिका = ${l}+(${N}/2−${cf})/${f}×${h} ≈ ${fmt(median)}।`,
        `Median = ${l}+(${N}/2−${cf})/${f}×${h} ≈ ${fmt(median)}.`); },
    (r) => { const classes = ["0–10", "10–20", "20–30", "30–40"]; const freq = [ri(r, 3, 8), ri(r, 5, 10), ri(r, 12, 20), ri(r, 4, 9)]; const N = sum(freq);
      let cf = 0, medClass = classes[3]; for (let i = 0; i < 4; i++) { cf += freq[i]; if (cf >= N / 2) { medClass = classes[i]; break; } }
      return mk("ch14-median", "table-graph", `माध्यिका वर्ग ${medClass}, N = ${N}`,
        `तालिका वर्ग ${classes.join(", ")}; बारंबारता ${lst(freq)}। संचयी बारंबारता बनाकर माध्यिका वर्ग पहचानिए।`,
        `Table classes ${classes.join(", ")}; frequencies ${lst(freq)}. Make cumulative frequency identify median class.`,
        `N = ${N}, N/2 = ${fmt(N / 2)}। संचयी बारंबारताएँ ${freq.map((_, i) => sum(freq.slice(0, i + 1))).join(", ")}। N/2 जिस वर्ग में आता है वह ${medClass} है।`,
        `N = ${N}, N/2 = ${fmt(N / 2)}. Cumulative frequencies ${freq.map((_, i) => sum(freq.slice(0, i + 1))).join(", ")}. Class containing N/2 is ${medClass}.`); },
    (r) => { const base = ri(r, 15, 60); const a = [base, base + 4, base + 9, base + 14, base + 20];
      return mk("ch14-median", "statement", `गलत; माध्यिका ${med(a)}, माध्य ${fmt(mean(a))}`,
        `कथन: "आँकड़ों ${lst(a)} की माध्यिका और माध्य हमेशा बराबर होते हैं।" जाँचिए।`,
        `Statement: "Median and mean of ${lst(a)} always equal." Check.`,
        `गलत। माध्यिका ${med(a)}, माध्य ${fmt(mean(a))}, बराबर नहीं हैं।`,
        `False. Median ${med(a)}, mean ${fmt(mean(a))}, not equal.`); },
    (r) => { const n1 = pick(r, [10, 15, 20, 25]), n2 = pick(r, [10, 15, 20, 30]), m1 = ri(r, 40, 75), m2 = ri(r, 40, 80);
      const combined = (n1 * m1 + n2 * m2) / (n1 + n2);
      return mk("ch14-mean", "direct", `${fmt(combined)}`,
        `एक समूह ${n1} विद्यार्थी माध्य ${m1}, दूसरा ${n2} विद्यार्थी माध्य ${m2}। संयुक्त माध्य निकालिए।`,
        `Group ${n1} students mean ${m1}, other ${n2} students mean ${m2}. Combined mean.`,
        `संयुक्त माध्य = (${n1}×${m1}+${n2}×${m2})÷(${n1}+${n2}) = ${fmt(combined)}।`,
        `Combined mean = (${n1}×${m1}+${n2}×${m2})÷(${n1}+${n2}) = ${fmt(combined)}.`); },
    (r) => { const n = pick(r, [5, 6, 8, 10]), target = ri(r, 50, 90), known = Array.from({ length: n - 1 }, () => target + ri(r, -18, 12)); const missing = n * target - sum(known);
      return mk("ch14-mean", "reverse", `${missing}`,
        `${n - 1} अंकों ${lst(known)} के साथ एक और अंक जोड़ने पर ${n} अंकों का माध्य ${target} होना चाहिए। वह अंक उलटी गणना से निकालिए।`,
        `With ${n - 1} marks ${lst(known)}, one more mark makes mean of ${n} marks ${target}. Find that mark reverse.`,
        `कुल योग चाहिए ${n}×${target} = ${n * target}। ज्ञात योग ${sum(known)}, आवश्यक अंक = ${n * target}−${sum(known)} = ${missing}।`,
        `Total needed ${n}×${target} = ${n * target}. Known sum ${sum(known)}, required mark = ${n * target}−${sum(known)} = ${missing}.`); },
    (r) => { const n1 = ri(r, 10, 30), n2 = ri(r, 10, 30), m1 = ri(r, 35, 70), m2 = m1 + ri(r, 10, 25); const [h, e] = nm(r);
      const combined = (n1 * m1 + n2 * m2) / (n1 + n2);
      return mk("ch14-mean", "mistake", `${fmt(combined)}`,
        `${h} ने समूहों (${n1} विद्यार्थी माध्य ${m1}) और (${n2} विद्यार्थी माध्य ${m2}) का संयुक्त माध्य (${m1}+${m2})/2 = ${fmt((m1 + m2) / 2)} लिखा। गलती बताकर सही संयुक्त माध्य निकालिए।`,
        `${e} wrote combined mean of groups (${n1} students mean ${m1}) and (${n2} students mean ${m2}) as (${m1}+${m2})/2 = ${fmt((m1 + m2) / 2)}. Explain mistake correct combined mean.`,
        `समूह आकार अलग हैं, भार देना होगा: (${n1}×${m1}+${n2}×${m2})÷${n1 + n2} = ${fmt(combined)}।`,
        `Group sizes differ, weight them: (${n1}×${m1}+${n2}×${m2})÷${n1 + n2} = ${fmt(combined)}.`); },
    (r) => { const a0 = ri(r, 5, 40), d = ri(r, 2, 8); const seq = Array.from({ length: 6 }, (_, i) => a0 + d * i);
      return mk("ch14-median", "pattern", `${fmt(med(seq))}`,
        `समांतर क्रम ${lst(seq)} की माध्यिका पैटर्न से निकालिए। सम संख्या में नियम लिखिए।`,
        `Arithmetic sequence ${lst(seq)} median by pattern. Rule for even count.`,
        `बीच के दो पद ${seq[2]}, ${seq[3]} का औसत = ${fmt(med(seq))}, जो क्रम के केंद्र के बराबर है।`,
        `Average middle terms ${seq[2]}, ${seq[3]} = ${fmt(med(seq))}, centre of sequence.`); },
    (r) => { const days = 7, base = ri(r, 18, 38); const a = Array.from({ length: days }, () => base + ri(r, -6, 8));
      return mk("ch14-mean", "real-life", `${fmt(mean(a))}°C`,
        `7 दिनों का तापमान °C: ${lst(a)}। औसत तापमान निकालिए और सबसे गर्म दिन से अंतर बताइए।`,
        `Temperature °C 7 days: ${lst(a)}. Average temperature and difference from hottest day.`,
        `औसत = ${sum(a)}÷7 = ${fmt(mean(a))}°C। सबसे गर्म ${Math.max(...a)}°C, अंतर ${fmt(Math.max(...a) - mean(a))}°C।`,
        `Average = ${sum(a)}÷7 = ${fmt(mean(a))}°C. Hottest ${Math.max(...a)}°C, difference ${fmt(Math.max(...a) - mean(a))}°C.`); },
    (r) => { const mode = ri(r, 15, 60); const a = [mode, mode, mode, mode + 6, mode + 12, mode + 20];
      return mk("ch14-mode", "why-proof", `बहुलक ${mode} ही रहेगा`,
        `आँकड़े ${lst(a)} में सबसे बड़ा मान हटाने पर बहुलक क्यों नहीं बदलेगा? बहुलक निकालकर समझाइए।`,
        `Data ${lst(a)}, removing largest value why mode unchanged? Compute mode explain.`,
        `बहुलक ${mode} तीन बार है। सबसे बड़ा ${mode + 20} एक बार है, हटाने से ${mode} की बारंबारता नहीं घटती, बहुलक ${mode} रहता है।`,
        `Mode ${mode} three times. Largest ${mode + 20} once, removing does not reduce ${mode} frequency, mode stays ${mode}.`); },
    (r) => { const mode = ri(r, 20, 65); const a = [mode - 10, mode, mode, mode + 5, mode + 30];
      return mk("ch14-mode", "two-concept", `माध्य ${fmt(mean(a))}, बहुलक ${mode}, माध्यिका ${med(a)}`,
        `आँकड़े ${lst(a)} के माध्य, बहुलक, माध्यिका तीनों निकालकर क्रम लिखिए।`,
        `Data ${lst(a)}, find mean, mode, median and order them.`,
        `माध्य ${fmt(mean(a))}, बहुलक ${mode}, माध्यिका ${med(a)}। बड़ा मान माध्य को ऊपर खींचता है।`,
        `Mean ${fmt(mean(a))}, mode ${mode}, median ${med(a)}. Large value pulls mean up.`); },
    (r) => { const base = ri(r, 25, 70); const a = Array.from({ length: 10 }, () => base + ri(r, -20, 25));
      return mk("ch14-median", "estimate", `माध्यिका ${fmt(med(a))}`,
        `आँकड़े ${lst(a)} की माध्यिका पहले अंदाज़िए कि वह किसके आसपास होगी, फिर क्रमबद्ध करके सही निकालिए।`,
        `Data ${lst(a)}, estimate median around what, then sort exact.`,
        `क्रमबद्ध ${lst(sorted(a))}। बीच के दो मानों का औसत माध्यिका = ${fmt(med(a))}।`,
        `Sorted ${lst(sorted(a))}. Average middle two median = ${fmt(med(a))}.`); },
    (r) => { const vals = [10, 20, 30, 40, 50]; const freq = [ri(r, 2, 8), ri(r, 12, 20), ri(r, 3, 9), ri(r, 2, 7), ri(r, 1, 5)];
      const N = sum(freq), S = sum(vals.map((v, i) => v * freq[i]));
      return mk("ch14-mean", "table-graph", `माध्य ${fmt(S / N)}, बहुलक 20`,
        `तालिका मान ${lst(vals)}, बारंबारता ${lst(freq)}। तालिका से माध्य और बहुलक दोनों निकालिए।`,
        `Table values ${lst(vals)}, frequencies ${lst(freq)}. From table mean and mode.`,
        `Σfx = ${S}, Σf = ${N}, माध्य = ${fmt(S / N)}। सबसे अधिक बारंबारता ${freq[1]} मान 20 की है, बहुलक 20।`,
        `Σfx = ${S}, Σf = ${N}, mean = ${fmt(S / N)}. Highest frequency ${freq[1]} value 20, mode 20.`); },
    (r) => { const x = ri(r, 12, 55); const a = [x, x + 3, x + 6, x + 9, x + 12];
      return mk("ch14-mode", "statement", `कोई बहुलक नहीं`,
        `कथन: "आँकड़ों ${lst(a)} का बहुलक सबसे छोटा मान है।" जाँचिए।`,
        `Statement: "Mode of ${lst(a)} is smallest value." Check.`,
        `गलत। हर मान एक-एक बार आया है, कोई बहुलक नहीं है।`,
        `False. Every value occurs once, no mode.`); },
    (r) => { const l = pick(r, [0, 10, 20, 30]), h = 10, f1 = ri(r, 14, 30), f0 = ri(r, 5, f1 - 4), f2 = ri(r, 5, f1 - 4);
      const mode = l + (f1 - f0) / (2 * f1 - f0 - f2) * h;
      return mk("ch14-mode", "direct", `लगभग ${fmt(mode)}`,
        `बहुलक वर्ग ${l}–${l + h}, f1 = ${f1}, f0 = ${f0}, f2 = ${f2}। समूहित बहुलक सूत्र से निकालिए।`,
        `Modal class ${l}–${l + h}, f1 = ${f1}, f0 = ${f0}, f2 = ${f2}. Grouped mode formula.`,
        `बहुलक = ${l}+(${f1}−${f0})/(2×${f1}−${f0}−${f2})×${h} ≈ ${fmt(mode)}।`,
        `Mode = ${l}+(${f1}−${f0})/(2×${f1}−${f0}−${f2})×${h} ≈ ${fmt(mode)}.`); },
    (r) => { const medVal = ri(r, 25, 85); const a = [medVal - 20, medVal - 10, medVal, medVal + 8, medVal + 18, medVal + 30];
      return mk("ch14-median", "reverse", `तीसरा और चौथा मान ${medVal}, ${medVal + 8}`,
        `6 क्रमबद्ध आँकड़ों ${lst(a)} की माध्यिका ${fmt(med(a))} है। बीच के दो मान कौन से हैं, उलटी सोच से पहचानिए।`,
        `Median of 6 sorted data ${lst(a)} is ${fmt(med(a))}. Which are middle two values, reverse identification?`,
        `सम संख्या में तीसरे और चौथे मान का औसत माध्यिका है: (${medVal}+${medVal + 8})/2 = ${fmt(med(a))}।`,
        `Even count average third and fourth: (${medVal}+${medVal + 8})/2 = ${fmt(med(a))}.`); },
    (r) => { const l = 20, h = 10, f1 = ri(r, 26, 38), f0 = ri(r, 5, 12), f2 = ri(r, 5, 12); const [hh, e] = nm(r);
      const correct = l + (f1 - f0) / (2 * f1 - f0 - f2) * h, wrong = l + (f1 - f0) / (f1 - f0 - f2) * h;
      return mk("ch14-mode", "mistake", `लगभग ${fmt(correct)}`,
        `${hh} ने बहुलक वर्ग 20–30, f1 = ${f1}, f0 = ${f0}, f2 = ${f2} में हर (f1−f0−f2) लेकर ${fmt(wrong)} लिखा। गलती बताकर सही बहुलक निकालिए।`,
        `${e} used denominator (f1−f0−f2) for modal class 20–30 f1 = ${f1} f0 = ${f0} f2 = ${f2} getting ${fmt(wrong)}. Explain mistake correct mode.`,
        `सही हर 2f1−f0−f2 है। बहुलक = 20+(${f1}−${f0})/(2×${f1}−${f0}−${f2})×10 ≈ ${fmt(correct)}।`,
        `Correct denominator 2f1−f0−f2. Mode = 20+(${f1}−${f0})/(2×${f1}−${f0}−${f2})×10 ≈ ${fmt(correct)}.`); },
    (r) => { const a0 = ri(r, 4, 35), d = ri(r, 3, 10); const seq = Array.from({ length: 7 }, (_, i) => a0 + d * i);
      return mk("ch14-mean", "pattern", `${mean(seq)}`,
        `क्रम ${lst(seq)} का माध्य पैटर्न से निकालिए, पहला और अंतिम पद का औसत लेकर जाँचिए।`,
        `Sequence ${lst(seq)} mean by pattern, check average first and last.`,
        `समांतर क्रम माध्य = (पहला+अंतिम)/2 = (${seq[0]}+${seq[6]})/2 = ${mean(seq)}।`,
        `Arithmetic mean = (first+last)/2 = (${seq[0]}+${seq[6]})/2 = ${mean(seq)}.`); },
    (r) => { const base = ri(r, 300, 900); const a = Array.from({ length: 6 }, () => base + ri(r, -150, 250));
      return mk("ch14-median", "real-life", `₹${fmt(med(a))}`,
        `6 मजदूरों की दैनिक मजदूरी ₹: ${lst(a)}। माध्यिका मजदूरी निकालिए, माध्य से तुलना कीजिए।`,
        `Daily wages ₹ of 6 workers: ${lst(a)}. Median wage compare mean.`,
        `क्रमबद्ध ${lst(sorted(a))}, माध्यिका ₹${fmt(med(a))}। माध्य ₹${fmt(mean(a))} है।`,
        `Sorted ${lst(sorted(a))}, median ₹${fmt(med(a))}. Mean ₹${fmt(mean(a))}.`); },
    (r) => { const n = pick(r, [5, 6, 8, 10]), m = ri(r, 20, 80), extra = ri(r, 5, 40);
      return mk("ch14-mean", "why-proof", `नया माध्य ${fmt(m + extra / (n + 1))}`,
        `${n} आँकड़ों का माध्य ${m} है। एक नया मान ${m + extra} जोड़ने पर माध्य क्यों बढ़ेगा और कितना होगा, कारण सहित निकालिए।`,
        `Mean of ${n} values is ${m}. Adding new value ${m + extra}, why mean rises and by how much?`,
        `नया मान माध्य से ${extra} अधिक है, अतिरिक्त ${n + 1} मानों में बँटता है। नया माध्य = ${m}+${extra}/${n + 1} ≈ ${fmt(m + extra / (n + 1))}।`,
        `New value ${extra} above mean, excess shared among ${n + 1} values. New mean = ${m}+${extra}/${n + 1} ≈ ${fmt(m + extra / (n + 1))}.`); },
    (r) => { const mode = ri(r, 18, 70); const a = [mode - 12, mode, mode, mode + 4, mode + 9, mode + 25];
      return mk("ch14-mode", "two-concept", `बहुलक ${mode}, माध्य ${fmt(mean(a))}`,
        `आँकड़े ${lst(a)} का बहुलक और माध्य निकालकर बताइए कौन बड़ा है और क्यों।`,
        `Data ${lst(a)}, mode and mean, which larger why?`,
        `बहुलक ${mode}, माध्य = ${sum(a)}÷6 = ${fmt(mean(a))}। ${mean(a) > mode ? "माध्य बड़ा है क्योंकि बड़े मान योग बढ़ाते हैं" : "बहुलक बड़ा/बराबर है"}।`,
        `Mode ${mode}, mean = ${sum(a)}÷6 = ${fmt(mean(a))}. ${mean(a) > mode ? "Mean larger because large values raise sum" : "Mode larger/equal"}.`); },
    (r) => { const l = pick(r, [20, 30, 40]), h = 10, f1 = ri(r, 16, 32), f0 = ri(r, 6, f1 - 5), f2 = ri(r, 6, f1 - 5);
      const mode = l + (f1 - f0) / (2 * f1 - f0 - f2) * h;
      return mk("ch14-mode", "estimate", `बहुलक वर्ग ${l}–${l + h} में, लगभग ${fmt(mode)}`,
        `वर्ग बारंबारताएँ: ${l - h}–${l}: ${f0}, ${l}–${l + h}: ${f1}, ${l + h}–${l + 2 * h}: ${f2}। बहुलक वर्ग पहचानकर बहुलक अंदाज़िए।`,
        `Class frequencies: ${l - h}–${l}: ${f0}, ${l}–${l + h}: ${f1}, ${l + h}–${l + 2 * h}: ${f2}. Identify modal class estimate mode.`,
        `सबसे अधिक बारंबारता ${f1} वर्ग ${l}–${l + h} में है। बहुलक ≈ ${l}+(${f1}−${f0})/(2×${f1}−${f0}−${f2})×${h} ≈ ${fmt(mode)}।`,
        `Highest frequency ${f1} in class ${l}–${l + h}. Mode ≈ ${l}+(${f1}−${f0})/(2×${f1}−${f0}−${f2})×${h} ≈ ${fmt(mode)}.`); },
    (r) => { const classes = ["0–20", "20–40", "40–60", "60–80", "80–100"]; const freq = [ri(r, 2, 7), ri(r, 6, 12), ri(r, 14, 24), ri(r, 5, 11), ri(r, 2, 6)];
      return mk("ch14-mode", "table-graph", `बहुलक वर्ग 40–60`,
        `अंक तालिका वर्ग ${classes.join(", ")}; बारंबारता ${lst(freq)}। तालिका पढ़कर बहुलक वर्ग और कारण लिखिए।`,
        `Marks table classes ${classes.join(", ")}; frequencies ${lst(freq)}. Read table modal class reason.`,
        `सबसे अधिक बारंबारता ${freq[2]} वर्ग 40–60 में है, इसलिए बहुलक वर्ग 40–60 है।`,
        `Highest frequency ${freq[2]} in class 40–60, modal class 40–60.`); },
    (r) => { const base = ri(r, 20, 65); const a = [base, base + 5, base + 10, base + 15, base + 20];
      return mk("ch14-median", "statement", `सही; माध्यिका ${med(a)}, माध्य ${fmt(mean(a))}`,
        `कथन: "सममित आँकड़ों ${lst(a)} में माध्य और माध्यिका बराबर हो सकते हैं।" जाँचिए।`,
        `Statement: "In symmetric data ${lst(a)} mean and median can be equal." Check.`,
        `सही। माध्यिका ${med(a)}, माध्य ${sum(a)}÷5 = ${fmt(mean(a))}, दोनों बराबर हैं क्योंकि आँकड़े केंद्र के आसपास सममित हैं।`,
        `True. Median ${med(a)}, mean ${sum(a)}÷5 = ${fmt(mean(a))}, equal because data symmetric around centre.`); },
    (r) => { const l = pick(r, [10, 20, 30, 40]), h = pick(r, [5, 10]), N = pick(r, [50, 60, 80]), cf = ri(r, 10, N / 2 - 8); const f = Math.ceil(N / 2 - cf) + ri(r, 2, 12);
      const median = l + (N / 2 - cf) / f * h;
      return mk("ch14-median", "direct", `लगभग ${fmt(median)}`,
        `माध्यिका वर्ग ${l}–${l + h}, N = ${N}, cf = ${cf}, f = ${f}, h = ${h}। समूहित माध्यिका सूत्र से निकालिए।`,
        `Median class ${l}–${l + h}, N = ${N}, cf = ${cf}, f = ${f}, h = ${h}. Grouped median formula.`,
        `माध्यिका = ${l}+(${N}/2−${cf})/${f}×${h} ≈ ${fmt(median)}।`,
        `Median = ${l}+(${N}/2−${cf})/${f}×${h} ≈ ${fmt(median)}.`); },
    (r) => { const n = pick(r, [6, 8, 10, 12]), assumed = pick(r, [30, 40, 50]), devSum = ri(r, -40, 60);
      const meanVal = assumed + devSum / n;
      return mk("ch14-mean", "reverse", `माध्य ${fmt(meanVal)}`,
        `कल्पित माध्य ${assumed}, विचलनों का योग ${devSum}, संख्या ${n} है। असली माध्य उलटी/कल्पित विधि से निकालिए।`,
        `Assumed mean ${assumed}, sum deviations ${devSum}, count ${n}. Actual mean by assumed method.`,
        `माध्य = कल्पित माध्य + विचलन योग/संख्या = ${assumed}+${devSum}/${n} = ${fmt(meanVal)}।`,
        `Mean = assumed mean + deviation sum/count = ${assumed}+${devSum}/${n} = ${fmt(meanVal)}.`); },
    (r) => { const N = pick(r, [40, 50, 60]), l = 20, h = 10, cf = ri(r, 8, N / 2 - 6); const f = Math.ceil(N / 2 - cf) + ri(r, 2, 12); const [hh, e] = nm(r);
      const correct = l + (N / 2 - cf) / f * h, wrong = l + (N - cf) / f * h;
      return mk("ch14-median", "mistake", `लगभग ${fmt(correct)}`,
        `${hh} ने माध्यिका वर्ग 20–30, N = ${N}, cf = ${cf}, f = ${f} में N/2 की जगह N लेकर ${fmt(wrong)} लिखा। गलती बताकर सही माध्यिका निकालिए।`,
        `${e} used N instead of N/2 for median class 20–30 N = ${N} cf = ${cf} f = ${f} getting ${fmt(wrong)}. Explain mistake correct median.`,
        `माध्यिका स्थिति N/2 = ${N / 2} है। माध्यिका = 20+(${N / 2}−${cf})/${f}×10 ≈ ${fmt(correct)}।`,
        `Median position N/2 = ${N / 2}. Median = 20+(${N / 2}−${cf})/${f}×10 ≈ ${fmt(correct)}.`); },
    (r) => { const x = ri(r, 8, 45);
      return mk("ch14-mode", "pattern", `बहुलक ${x + 5}`,
        `पैटर्न: ${x}, ${x + 5}, ${x + 5}, ${x + 5}, ${x + 10}, ${x + 15}। बहुलक और उसकी बारंबारता पैटर्न से बताइए।`,
        `Pattern: ${x}, ${x + 5}, ${x + 5}, ${x + 5}, ${x + 10}, ${x + 15}. Mode and frequency from pattern.`,
        `${x + 5} तीन बार आया है, बहुलक ${x + 5}, बारंबारता 3।`,
        `${x + 5} occurs three times, mode ${x + 5}, frequency 3.`); },
    (r) => { const base = ri(r, 5, 40); const a = Array.from({ length: 12 }, () => base + ri(r, 0, 60));
      return mk("ch14-mean", "real-life", `${fmt(mean(a))} मिमी`,
        `12 महीनों की वर्षा मिमी: ${lst(a)}। औसत मासिक वर्षा और कुल वर्षा निकालिए।`,
        `Rainfall mm 12 months: ${lst(a)}. Average monthly and total rainfall.`,
        `कुल = ${sum(a)} मिमी, औसत = ${sum(a)}÷12 = ${fmt(mean(a))} मिमी।`,
        `Total = ${sum(a)} mm, average = ${sum(a)}÷12 = ${fmt(mean(a))} mm.`); },
    (r) => { const base = ri(r, 20, 70); const a = [base, base + 6, base + 12, base + 18, base + 24];
      return mk("ch14-median", "why-proof", `माध्यिका ${med(a)} ही रहेगी`,
        `आँकड़े ${lst(a)} के सबसे बड़े मान को और बड़ा करने पर माध्यिका क्यों नहीं बदलेगी? माध्यिका निकालकर समझाइए।`,
        `Data ${lst(a)}, making largest value even larger why median unchanged? Compute median explain.`,
        `माध्यिका बीच वाला ${med(a)} है। सबसे बड़ा मान क्रम में अंत में रहता है, बीच की स्थिति नहीं बदलती।`,
        `Median middle ${med(a)}. Largest stays at end in order, middle position unchanged.`); },
    (r) => { const n = pick(r, [5, 6, 8]), m = ri(r, 30, 85), remove = m + ri(r, 5, 30);
      const newMean = (n * m - remove) / (n - 1);
      return mk("ch14-mean", "two-concept", `नया माध्य ${fmt(newMean)}`,
        `${n} आँकड़ों का माध्य ${m} है। एक मान ${remove} हटाने पर नया माध्य निकालिए।`,
        `Mean of ${n} values ${m}. Removing one value ${remove}, new mean.`,
        `पुराना योग ${n * m}, नया योग ${n * m}−${remove} = ${n * m - remove}, संख्या ${n - 1}, नया माध्य = ${fmt(newMean)}।`,
        `Old sum ${n * m}, new sum ${n * m}−${remove} = ${n * m - remove}, count ${n - 1}, new mean = ${fmt(newMean)}.`); },
    (r) => { const base = ri(r, 30, 80); const a = Array.from({ length: 9 }, () => base + ri(r, -18, 22));
      return mk("ch14-mean", "estimate", `माध्य ${fmt(mean(a))}, माध्यिका ${med(a)}`,
        `आँकड़े ${lst(a)} के माध्य और माध्यिका का अंदाज़ा लगाकर फिर सही मान निकालिए, कौन बड़ा है बताइए।`,
        `Data ${lst(a)}, estimate mean and median then exact, which larger?`,
        `माध्य = ${sum(a)}÷9 = ${fmt(mean(a))}। क्रमबद्ध ${lst(sorted(a))}, माध्यिका ${med(a)}। ${mean(a) > med(a) ? "माध्य बड़ा" : mean(a) < med(a) ? "माध्यिका बड़ी" : "बराबर"} है।`,
        `Mean = ${sum(a)}÷9 = ${fmt(mean(a))}. Sorted ${lst(sorted(a))}, median ${med(a)}. ${mean(a) > med(a) ? "Mean larger" : mean(a) < med(a) ? "Median larger" : "Equal"}.`); },
    (r) => { const classes = ["0–10", "10–20", "20–30", "30–40"]; const freq = [ri(r, 3, 9), ri(r, 12, 22), ri(r, 5, 11), ri(r, 2, 8)]; const N = sum(freq);
      let cf = 0, medClass = classes[3]; for (let i = 0; i < 4; i++) { cf += freq[i]; if (cf >= N / 2) { medClass = classes[i]; break; } }
      return mk("ch14-median", "table-graph", `बहुलक वर्ग 10–20, माध्यिका वर्ग ${medClass}`,
        `तालिका वर्ग ${classes.join(", ")}; बारंबारता ${lst(freq)}। बहुलक वर्ग और माध्यिका वर्ग तालिका से पहचानिए।`,
        `Table classes ${classes.join(", ")}; frequencies ${lst(freq)}. Identify modal and median classes from table.`,
        `सबसे अधिक बारंबारता ${freq[1]} वर्ग 10–20 में, बहुलक वर्ग 10–20। N = ${N}, N/2 = ${fmt(N / 2)}, संचयी से माध्यिका वर्ग ${medClass}।`,
        `Highest frequency ${freq[1]} class 10–20, modal class 10–20. N = ${N}, N/2 = ${fmt(N / 2)}, cumulative median class ${medClass}.`); },
    (r) => { const mode = ri(r, 15, 65); const a = [mode, mode, mode + 8, mode + 16, mode + 24];
      return mk("ch14-mode", "statement", `गलत; बहुलक ${mode}, माध्य ${fmt(mean(a))}`,
        `कथन: "बहुलक हमेशा माध्य से बड़ा होता है।" आँकड़ों ${lst(a)} से जाँचिए।`,
        `Statement: "Mode always larger than mean." Check data ${lst(a)}.`,
        `गलत। बहुलक ${mode}, माध्य ${fmt(mean(a))}, बहुलक छोटा है।`,
        `False. Mode ${mode}, mean ${fmt(mean(a))}, mode smaller.`); },
  ],
  // ================= ch15 Probability =================
  ch15: [
    (r) => { const k = ri(r, 1, 6); const [h, e] = nm(r);
      return mk("ch15-theoretical", "direct", frac(k, 6),
        `${h} ने एक पासा फेंका। ${k} से छोटी या बराबर संख्या आने की प्रायिकता निकालिए, अनुकूल परिणाम लिखिए।`,
        `${e} throws a die. Probability of number less than or equal to ${k}, list favourable outcomes.`,
        `अनुकूल परिणाम 1 से ${k} तक ${k} हैं, कुल 6। प्रायिकता = ${k}/6 = ${frac(k, 6)}।`,
        `Favourable outcomes 1 to ${k} are ${k}, total 6. Probability = ${k}/6 = ${frac(k, 6)}.`); },
    (r) => { const tot = pick(r, [20, 24, 30, 36, 40, 48, 50, 60]), fav = ri(r, 3, tot - 3);
      return mk("ch15-theoretical", "reverse", `${fav} अनुकूल परिणाम`,
        `कुल ${tot} परिणामों में किसी घटना की प्रायिकता ${frac(fav, tot)} है। अनुकूल परिणामों की संख्या उलटी गणना से निकालिए।`,
        `Total ${tot} outcomes, event probability ${frac(fav, tot)}. Find favourable outcomes reverse.`,
        `अनुकूल = प्रायिकता×कुल = ${frac(fav, tot)}×${tot} = ${fav}।`,
        `Favourable = probability×total = ${frac(fav, tot)}×${tot} = ${fav}.`); },
    (r) => { const red = ri(r, 3, 18), blue = ri(r, 3, 18); const [h, e] = nm(r);
      return mk("ch15-theoretical", "mistake", frac(red, red + blue),
        `थैले में ${red} लाल और ${blue} नीली गेंदें हैं। ${h} ने लाल की प्रायिकता ${red}/${blue} लिखी। गलती बताकर सही प्रायिकता निकालिए।`,
        `Bag has ${red} red and ${blue} blue balls. ${e} wrote red probability ${red}/${blue}. Explain mistake correct probability.`,
        `हर में कुल गेंदें ${red}+${blue} = ${red + blue} होंगी, केवल नीली नहीं। प्रायिकता = ${red}/${red + blue} = ${frac(red, red + blue)}।`,
        `Denominator total balls ${red}+${blue} = ${red + blue}, not only blue. Probability = ${red}/${red + blue} = ${frac(red, red + blue)}.`); },
    (r) => { const tot = ri(r, 8, 70);
      return mk("ch15-theoretical", "pattern", `प्रायिकताएँ 1/${tot}, 2/${tot}, 3/${tot}, अगली 4/${tot} = ${frac(4, tot)}`,
        `कुल ${tot} परिणामों में अनुकूल 1, 2, 3 होने पर प्रायिकता क्रमशः 1/${tot}, 2/${tot}, 3/${tot} है। पैटर्न से अनुकूल 4 की प्रायिकता और नियम लिखिए।`,
        `Total ${tot} outcomes, favourable 1,2,3 probabilities 1/${tot}, 2/${tot}, 3/${tot}. Pattern favourable 4 probability and rule.`,
        `प्रायिकता = अनुकूल/कुल, अनुकूल बढ़ने पर उसी अनुपात में बढ़ती है। 4/${tot} = ${frac(4, tot)}।`,
        `Probability = favourable/total, rises in same proportion. 4/${tot} = ${frac(4, tot)}.`); },
    (r) => { const red = ri(r, 2, 15), blue = ri(r, 2, 15), green = ri(r, 2, 12), tot = red + blue + green, trials = tot * ri(r, 2, 8);
      return mk("ch15-theoretical", "real-life", `प्रायिकता ${frac(red, tot)}, अपेक्षित ${trials * red / tot} बार`,
        `मेले के खेल में थैले में ${red} लाल, ${blue} नीली, ${green} हरी गेंदें हैं। लाल निकालने पर इनाम है। प्रायिकता और ${trials} बार खेलने पर अपेक्षित जीत निकालिए।`,
        `Fair game bag ${red} red, ${blue} blue, ${green} green balls. Prize for red. Probability and expected wins in ${trials} plays.`,
        `कुल ${tot}, प्रायिकता = ${red}/${tot} = ${frac(red, tot)}। अपेक्षित जीत = ${trials}×${frac(red, tot)} = ${trials * red / tot} बार।`,
        `Total ${tot}, probability = ${red}/${tot} = ${frac(red, tot)}. Expected wins = ${trials}×${frac(red, tot)} = ${trials * red / tot}.`); },
    (r) => { const fav = ri(r, 2, 18), tot = fav + ri(r, 3, 20);
      return mk("ch15-theoretical", "why-proof", `P(घटना) = ${frac(fav, tot)}, P(नहीं) = ${frac(tot - fav, tot)}, योग 1`,
        `कुल ${tot} परिणामों में घटना के अनुकूल ${fav} हैं। घटना और उसकी पूरक घटना की प्रायिकताओं का योग 1 क्यों होता है? दोनों निकालिए।`,
        `Total ${tot} outcomes favourable ${fav}. Why event and complement probabilities sum to 1? Compute both.`,
        `P = ${fav}/${tot} = ${frac(fav, tot)}, पूरक अनुकूल ${tot - fav}, P(नहीं) = ${frac(tot - fav, tot)}। योग (${fav}+${tot - fav})/${tot} = 1, क्योंकि हर परिणाम या घटना में है या पूरक में।`,
        `P = ${fav}/${tot} = ${frac(fav, tot)}, complement favourable ${tot - fav}, P(not) = ${frac(tot - fav, tot)}. Sum (${fav}+${tot - fav})/${tot} = 1, every outcome in event or complement.`); },
    (r) => { const red = ri(r, 2, 14), blue = ri(r, 2, 14), green = ri(r, 2, 14), tot = red + blue + green;
      return mk("ch15-theoretical", "two-concept", frac(red + blue, tot),
        `थैले में ${red} लाल, ${blue} नीली, ${green} हरी गेंदें हैं। लाल या नीली गेंद की प्रायिकता निकालिए, दोनों घटनाएँ एक साथ क्यों नहीं हो सकतीं लिखिए।`,
        `Bag ${red} red, ${blue} blue, ${green} green balls. Probability red or blue, why cannot both happen together?`,
        `एक गेंद एक ही रंग की होगी, घटनाएँ परस्पर अपवर्जी हैं। अनुकूल ${red}+${blue} = ${red + blue}, कुल ${tot}, प्रायिकता ${frac(red + blue, tot)}।`,
        `One ball one colour, mutually exclusive. Favourable ${red}+${blue} = ${red + blue}, total ${tot}, probability ${frac(red + blue, tot)}.`); },
    (r) => { const fav = ri(r, 3, 27), tot = fav + ri(r, 4, 30); const pct = fav * 100 / tot;
      return mk("ch15-theoretical", "estimate", `लगभग ${fmt(pct)}%, ${pct > 50 ? "आधे से ज़्यादा" : pct < 50 ? "आधे से कम" : "ठीक आधा"}`,
        `घटना प्रायिकता ${fav}/${tot} है। प्रतिशत में अंदाज़िए और बताइए आधे से कम, बराबर या ज़्यादा है।`,
        `Event probability ${fav}/${tot}. Estimate percent and less, equal or more than half.`,
        `${fav}/${tot}×100 ≈ ${fmt(pct)}%, इसलिए ${pct > 50 ? "आधे से ज़्यादा" : pct < 50 ? "आधे से कम" : "ठीक आधा"}।`,
        `${fav}/${tot}×100 ≈ ${fmt(pct)}%, so ${pct > 50 ? "more than half" : pct < 50 ? "less than half" : "exactly half"}.`); },
    (r) => { const fav = ri(r, 4, 28), notFav = ri(r, 4, 28), tot = fav + notFav;
      return mk("ch15-theoretical", "table-graph", `P = ${frac(fav, tot)}, पूरक ${frac(notFav, tot)}`,
        `तालिका: घटना अनुकूल ${fav}, प्रतिकूल ${notFav}। तालिका पढ़कर कुल परिणाम, घटना और पूरक प्रायिकता निकालिए।`,
        `Table: favourable ${fav}, unfavourable ${notFav}. Read table total outcomes, event and complement probability.`,
        `कुल ${fav}+${notFav} = ${tot}। P = ${fav}/${tot} = ${frac(fav, tot)}, पूरक = ${notFav}/${tot} = ${frac(notFav, tot)}।`,
        `Total ${fav}+${notFav} = ${tot}. P = ${fav}/${tot} = ${frac(fav, tot)}, complement = ${notFav}/${tot} = ${frac(notFav, tot)}.`); },
    (r) => { const fav = ri(r, 3, 20), tot = fav + ri(r, 2, 20);
      return mk("ch15-theoretical", "statement", `गलत; प्रायिकता ${frac(fav, tot)} ≤ 1`,
        `कथन: "प्रायिकता ${tot}/${fav} हो सकती है क्योंकि अनुकूल कुल से बड़े हो सकते हैं।" सही/गलत तर्क दीजिए, सही प्रायिकता ${fav} अनुकूल ${tot} कुल पर निकालिए।`,
        `Statement: "Probability can be ${tot}/${fav} because favourable can exceed total." True/false, correct probability ${fav} favourable ${tot} total.`,
        `गलत। अनुकूल कुल का भाग है, प्रायिकता 0 से 1 के बीच होती है। सही = ${fav}/${tot} = ${frac(fav, tot)}।`,
        `False. Favourable part of total, probability between 0 and 1. Correct = ${fav}/${tot} = ${frac(fav, tot)}.`); },
    (r) => { const s = ri(r, 2, 12); const fav = 6 - Math.abs(s - 7);
      return mk("ch15-theoretical", "direct", frac(fav, 36),
        `दो पासे फेंके गए। योग ${s} आने की प्रायिकता निकालिए, अनुकूल जोड़ियाँ गिनिए।`,
        `Two dice thrown. Probability sum ${s}, count favourable pairs.`,
        `योग ${s} की जोड़ियाँ ${fav} हैं, कुल परिणाम 36। प्रायिकता = ${fav}/36 = ${frac(fav, 36)}।`,
        `Pairs sum ${s} are ${fav}, total outcomes 36. Probability = ${fav}/36 = ${frac(fav, 36)}.`); },
    (r) => { const tot = pick(r, [36, 52, 60, 100]), fav = ri(r, 4, tot - 4);
      return mk("ch15-theoretical", "reverse", `${tot - fav} प्रतिकूल परिणाम`,
        `कुल ${tot} परिणाम, घटना प्रायिकता ${frac(fav, tot)} है। प्रतिकूल परिणामों की संख्या उलटी गणना से निकालिए।`,
        `Total ${tot} outcomes event probability ${frac(fav, tot)}. Unfavourable outcomes reverse.`,
        `अनुकूल ${fav}, प्रतिकूल = ${tot}−${fav} = ${tot - fav}।`,
        `Favourable ${fav}, unfavourable = ${tot}−${fav} = ${tot - fav}.`); },
    (r) => { const [h, e] = nm(r);
      return mk("ch15-theoretical", "mistake", `1/4`,
        `${h} ने दो सिक्कों में दोनों चित की प्रायिकता 1/3 लिखी क्योंकि परिणाम HH, HT, TT तीन प्रकार हैं। गलती बताकर सही प्रायिकता निकालिए।`,
        `${e} wrote both heads probability 1/3 for two coins because outcomes HH, HT, TT three types. Explain mistake correct probability.`,
        `HT और TH अलग परिणाम हैं, कुल 4 समसंभाव्य परिणाम HH, HT, TH, TT। दोनों चित केवल 1 परिणाम है, प्रायिकता 1/4।`,
        `HT and TH distinct, total 4 equally likely HH, HT, TH, TT. Both heads 1, probability 1/4.`); },
    (r) => { const [h, e] = nm(r); const sums = [2, 3, 4, 5, 6, 7]; const favs = sums.map((s) => 6 - Math.abs(s - 7));
      return mk("ch15-theoretical", "pattern", `योग 8 पर ${frac(5, 36)}, योग 12 पर ${frac(1, 36)}`,
        `${h} की दो पासों योग तालिका: ${sums.map((s, i) => `${s}→${favs[i]}/36`).join(", ")}। पैटर्न से योग 8 और 12 की प्रायिकता बताइए।`,
        `${e}'s two dice sum table: ${sums.map((s, i) => `${s}→${favs[i]}/36`).join(", ")}. Pattern sum 8 and 12 probabilities.`,
        `अनुकूल संख्या 7 तक बढ़कर फिर घटती है: योग 8 पर 5/36, योग 12 पर केवल (6,6) इसलिए 1/36।`,
        `Favourable count rises to 7 then falls: sum 8 gives 5/36, sum 12 only (6,6) so 1/36.`); },
    (r) => { const fav = pick(r, [4, 13, 26]); const labelHi = fav === 4 ? "इक्का" : fav === 13 ? "एक ही रंग (suit) का पत्ता" : "लाल पत्ता";
      const labelEn = fav === 4 ? "ace" : fav === 13 ? "card of one suit" : "red card";
      return mk("ch15-theoretical", "real-life", frac(fav, 52),
        `ताश की गड्डी 52 पत्तों से एक पत्ता निकाला गया। ${labelHi} आने की प्रायिकता निकालिए।`,
        `One card from pack 52. Probability of ${labelEn}.`,
        `अनुकूल पत्ते ${fav}, कुल 52, प्रायिकता = ${fav}/52 = ${frac(fav, 52)}।`,
        `Favourable cards ${fav}, total 52, probability = ${fav}/52 = ${frac(fav, 52)}.`); },
    (r) => { const n = 5 * ri(r, 3, 36); const fav = Math.floor(n / 5);
      return mk("ch15-theoretical", "why-proof", frac(fav, n),
        `1 से ${n} तक संख्या चुनी गई। 5 का गुणज आने की प्रायिकता निकालिए और अनुकूल गिनती का कारण लिखिए।`,
        `Number chosen 1 to ${n}. Probability multiple of 5, explain favourable count.`,
        `5 के गुणज 5,10,...,${fav * 5} कुल ${fav} हैं। प्रायिकता = ${fav}/${n} = ${frac(fav, n)}।`,
        `Multiples of 5 are 5,10,...,${fav * 5} total ${fav}. Probability = ${fav}/${n} = ${frac(fav, n)}.`); },
    (r) => { const red = ri(r, 3, 16), blue = ri(r, 3, 16), tot = red + blue;
      return mk("ch15-theoretical", "two-concept", `लाल ${frac(red, tot)}, नीली ${frac(blue, tot)}, योग 1`,
        `थैले में ${red} लाल ${blue} नीली गेंदें हैं। लाल और नीली दोनों प्रायिकताएँ निकालकर योग जाँचिए।`,
        `Bag ${red} red ${blue} blue balls. Both probabilities sum check.`,
        `कुल ${tot}। लाल ${red}/${tot} = ${frac(red, tot)}, नीली ${blue}/${tot} = ${frac(blue, tot)}, योग 1।`,
        `Total ${tot}. Red ${red}/${tot} = ${frac(red, tot)}, blue ${blue}/${tot} = ${frac(blue, tot)}, sum 1.`); },
    (r) => { const trials = 60 * ri(r, 1, 25);
      return mk("ch15-theoretical", "estimate", `लगभग ${trials / 6} बार`,
        `पासा ${trials} बार फेंकने पर 6 आने की अपेक्षित संख्या अंदाज़िए। क्या ठीक उतनी ही बार आएगा, कारण लिखिए।`,
        `Die thrown ${trials} times, expected number of sixes estimate. Will it be exactly that, reason?`,
        `P(6) = 1/6, अपेक्षित = ${trials}×1/6 = ${trials / 6} बार। ठीक उतना निश्चित नहीं, यह औसत अपेक्षा है।`,
        `P(6) = 1/6, expected = ${trials}×1/6 = ${trials / 6}. Not guaranteed exact, average expectation.`); },
    (r) => { const heads = ri(r, 30, 70), tot = 100;
      return mk("ch15-theoretical", "table-graph", `प्रायोगिक ${frac(heads, tot)}, सैद्धांतिक 1/2`,
        `तालिका: सिक्का 100 बार उछाला, चित ${heads} बार, पट ${tot - heads} बार। प्रायोगिक प्रायिकता और सैद्धांतिक प्रायिकता तुलना कीजिए।`,
        `Table coin tossed 100 times heads ${heads} tails ${tot - heads}. Experimental vs theoretical probability compare.`,
        `प्रायोगिक = ${heads}/100 = ${frac(heads, tot)}। सैद्धांतिक = 1/2। अंतर संयोग से हो सकता है।`,
        `Experimental = ${heads}/100 = ${frac(heads, tot)}. Theoretical = 1/2. Difference can be chance.`); },
    (r) => { const k = ri(r, 2, 6);
      return mk("ch15-theoretical", "statement", `गलत; प्रायिकता ${frac(7 - k, 6)}`,
        `कथन: "पासे पर ${k} या उससे बड़ी संख्या की प्रायिकता ${k}/6 है।" जाँचिए।`,
        `Statement: "Die number ${k} or larger probability ${k}/6." Check.`,
        `गलत। अनुकूल संख्याएँ ${k} से 6 तक ${7 - k} हैं, प्रायिकता ${7 - k}/6 = ${frac(7 - k, 6)}।`,
        `False. Favourable numbers ${k} to 6 are ${7 - k}, probability ${7 - k}/6 = ${frac(7 - k, 6)}.`); },
    (r) => { const n = ri(r, 2, 9); const tot = 2 ** n;
      return mk("ch15-theoretical", "direct", frac(1, tot),
        `${n} सिक्के एक साथ उछाले गए। सभी चित आने की प्रायिकता निकालिए।`,
        `${n} coins tossed together. Probability all heads.`,
        `कुल परिणाम 2^${n} = ${tot}, सभी चित केवल 1 परिणाम, प्रायिकता ${frac(1, tot)}।`,
        `Total outcomes 2^${n} = ${tot}, all heads only 1, probability ${frac(1, tot)}.`); },
    (r) => { const fav = ri(r, 3, 20), tot = fav + ri(r, 5, 25), comp = tot - fav;
      return mk("ch15-theoretical", "reverse", `P(घटना) = ${frac(fav, tot)}`,
        `पूरक घटना प्रायिकता ${frac(comp, tot)} है, कुल परिणाम ${tot}। घटना प्रायिकता और अनुकूल संख्या उलटी सोच से निकालिए।`,
        `Complement probability ${frac(comp, tot)}, total ${tot}. Event probability and favourable reverse.`,
        `P(घटना) = 1−${frac(comp, tot)} = ${frac(fav, tot)}। अनुकूल = ${fav}।`,
        `P(event) = 1−${frac(comp, tot)} = ${frac(fav, tot)}. Favourable = ${fav}.`); },
    (r) => { const [h, e] = nm(r);
      return mk("ch15-theoretical", "mistake", `12/52 = 3/13`,
        `${h} ने ताश में चेहरा पत्ता (गुलाम, बेगम, बादशाह) प्रायिकता 3/52 लिखी। गलती बताकर सही प्रायिकता निकालिए।`,
        `${e} wrote face card (jack, queen, king) probability 3/52. Explain mistake correct probability.`,
        `हर रंग में 3 चेहरा पत्ते, 4 रंगों में कुल 12। प्रायिकता 12/52 = 3/13।`,
        `3 face cards per suit, 4 suits total 12. Probability 12/52 = 3/13.`); },
    (r) => { const n = 2 * ri(r, 5, 70); const fav = Math.floor(n / 2);
      return mk("ch15-theoretical", "pattern", `1/2`,
        `1 से ${n} तक सम संख्या प्रायिकता पैटर्न से निकालिए। n बदलने पर भी 1/2 क्यों रहती है जब n सम है?`,
        `Even number 1 to ${n} probability by pattern. Why stays 1/2 when n even?`,
        `सम संख्याएँ ${fav}, कुल ${n}, प्रायिकता ${fav}/${n} = 1/2। आधे परिणाम सम होते हैं।`,
        `Even numbers ${fav}, total ${n}, probability ${fav}/${n} = 1/2. Half outcomes even.`); },
    (r) => { const sectors = pick(r, [6, 8, 10, 12, 16, 20]), fav = ri(r, 1, sectors - 1);
      return mk("ch15-theoretical", "real-life", frac(fav, sectors),
        `घूमने वाले पहिए में ${sectors} बराबर खाने हैं, ${fav} खानों पर इनाम है। इनाम की प्रायिकता निकालिए।`,
        `Spinner ${sectors} equal sectors, ${fav} prize sectors. Prize probability.`,
        `अनुकूल खाने ${fav}, कुल ${sectors}, प्रायिकता ${fav}/${sectors} = ${frac(fav, sectors)}।`,
        `Favourable sectors ${fav}, total ${sectors}, probability ${fav}/${sectors} = ${frac(fav, sectors)}.`); },
    (r) => { const [h, e] = nm(r); const fav = 6;
      return mk("ch15-theoretical", "why-proof", `1/6`,
        `${h} के दो पासों में दोनों संख्याएँ बराबर (द्विक) आने की प्रायिकता निकालिए और अनुकूल जोड़ियाँ लिखकर कारण दीजिए।`,
        `${e}'s two dice both numbers equal (doublet) probability, list favourable pairs reason.`,
        `द्विक जोड़ियाँ (1,1),(2,2),(3,3),(4,4),(5,5),(6,6) कुल ${fav}। कुल परिणाम 36, प्रायिकता 6/36 = 1/6।`,
        `Doublets (1,1),(2,2),(3,3),(4,4),(5,5),(6,6) total ${fav}. Total outcomes 36, probability 6/36 = 1/6.`); },
    (r) => { const a = ri(r, 2, 12), b = ri(r, 2, 12), c = ri(r, 2, 12), tot = a + b + c;
      return mk("ch15-theoretical", "two-concept", frac(a + c, tot),
        `थैले में ${a} सफेद, ${b} काली, ${c} लाल गेंदें हैं। सफेद या लाल की प्रायिकता पूरक सोच से भी निकालिए।`,
        `Bag ${a} white, ${b} black, ${c} red balls. White or red probability also by complement.`,
        `अनुकूल ${a}+${c} = ${a + c}, कुल ${tot}, प्रायिकता ${frac(a + c, tot)}। पूरक काली ${frac(b, tot)}, 1−वह भी ${frac(a + c, tot)}।`,
        `Favourable ${a}+${c} = ${a + c}, total ${tot}, probability ${frac(a + c, tot)}. Complement black ${frac(b, tot)}, 1 minus that same.`); },
    (r) => { const fav = ri(r, 1, 45), tot = 52; const pct = fav * 100 / tot;
      return mk("ch15-theoretical", "estimate", `लगभग ${fmt(pct)}%`,
        `ताश में अनुकूल पत्ते ${fav} हैं, कुल 52। प्रायिकता प्रतिशत अंदाज़िए।`,
        `Cards favourable ${fav}, total 52. Estimate probability percent.`,
        `प्रायिकता ${fav}/52 = ${frac(fav, tot)}, प्रतिशत ${fav}/52×100 ≈ ${fmt(pct)}%।`,
        `Probability ${fav}/52 = ${frac(fav, tot)}, percent ${fav}/52×100 ≈ ${fmt(pct)}%.`); },
    (r) => { const vals = [1, 2, 3, 4, 5, 6]; const freq = vals.map(() => ri(r, 5, 25)); const tot = sum(freq);
      return mk("ch15-theoretical", "table-graph", `प्रायोगिक P(6) = ${frac(freq[5], tot)}`,
        `पासा प्रयोग तालिका संख्या 1–6 बारंबारता: ${lst(freq)}। तालिका से कुल प्रयोग और 6 की प्रायोगिक प्रायिकता निकालिए।`,
        `Die experiment table numbers 1–6 frequencies: ${lst(freq)}. Total trials and experimental P(6) from table.`,
        `कुल ${tot} प्रयोग, 6 आया ${freq[5]} बार, प्रायोगिक प्रायिकता ${freq[5]}/${tot} = ${frac(freq[5], tot)}।`,
        `Total ${tot} trials, 6 occurred ${freq[5]} times, experimental probability ${freq[5]}/${tot} = ${frac(freq[5], tot)}.`); },
    (r) => { const n = pick(r, [20, 40, 50]);
      return mk("ch15-theoretical", "statement", `गलत; प्रायिकता ${frac(Math.floor(n / 3), n)}`,
        `कथन: "1 से ${n} तक 3 का गुणज प्रायिकता 1/3 ठीक-ठीक है।" जाँचिए।`,
        `Statement: "Multiple of 3 from 1 to ${n} probability exactly 1/3." Check.`,
        `गलत, जब ${n} 3 से विभाज्य नहीं। गुणज ${Math.floor(n / 3)} हैं, प्रायिकता ${Math.floor(n / 3)}/${n} = ${frac(Math.floor(n / 3), n)}, 1/3 के पास पर बराबर नहीं।`,
        `False when ${n} not divisible by 3. Multiples ${Math.floor(n / 3)}, probability ${Math.floor(n / 3)}/${n} = ${frac(Math.floor(n / 3), n)}, near 1/3 not equal.`); },
    (r) => { const word = pick(r, [["MATHEMATICS", 11, 4], ["PROBABILITY", 11, 4], ["STATISTICS", 10, 3], ["GEOMETRY", 8, 3]] as const);
      return mk("ch15-theoretical", "direct", frac(word[2], word[1]),
        `शब्द ${word[0]} के अक्षरों में से एक अक्षर चुना गया। स्वर (vowel) आने की प्रायिकता निकालिए।`,
        `One letter chosen from word ${word[0]}. Probability vowel.`,
        `कुल अक्षर ${word[1]}, स्वर ${word[2]}, प्रायिकता ${word[2]}/${word[1]} = ${frac(word[2], word[1])}।`,
        `Total letters ${word[1]}, vowels ${word[2]}, probability ${word[2]}/${word[1]} = ${frac(word[2], word[1])}.`); },
    (r) => { const tot = pick(r, [24, 36, 48, 60, 72]), pct = pick(r, [25, 50, 75]); const fav = tot * pct / 100;
      return mk("ch15-theoretical", "reverse", `${fav} अनुकूल परिणाम`,
        `घटना प्रायिकता ${pct}% है, कुल परिणाम ${tot}। अनुकूल परिणाम उलटी गणना से निकालिए।`,
        `Event probability ${pct}%, total outcomes ${tot}. Favourable outcomes reverse.`,
        `अनुकूल = ${pct}/100×${tot} = ${fav}।`,
        `Favourable = ${pct}/100×${tot} = ${fav}.`); },
    (r) => { const [h, e] = nm(r); const n = pick(r, [30, 40, 50, 60]);
      return mk("ch15-theoretical", "mistake", frac(Math.floor(Math.sqrt(n)), n),
        `${h} ने 1 से ${n} तक वर्ग संख्या प्रायिकता ${n}/${Math.floor(Math.sqrt(n))} लिखी। गलती बताकर सही प्रायिकता निकालिए।`,
        `${e} wrote square number 1 to ${n} probability ${n}/${Math.floor(Math.sqrt(n))}. Explain mistake correct probability.`,
        `अनुकूल वर्ग संख्याएँ ${Math.floor(Math.sqrt(n))} हैं, कुल ${n}। प्रायिकता ${Math.floor(Math.sqrt(n))}/${n} = ${frac(Math.floor(Math.sqrt(n)), n)}, उलटा नहीं।`,
        `Favourable squares ${Math.floor(Math.sqrt(n))}, total ${n}. Probability ${Math.floor(Math.sqrt(n))}/${n} = ${frac(Math.floor(Math.sqrt(n)), n)}, not inverted.`); },
    (r) => { const [h, e] = nm(r); const coins = [1, 2, 3, 4];
      return mk("ch15-theoretical", "pattern", `1/32`,
        `${h} की सभी चित प्रायिकता तालिका: 1 सिक्का 1/2, 2 सिक्के 1/4, 3 सिक्के 1/8, 4 सिक्के 1/16। पैटर्न से 5 सिक्कों की प्रायिकता बताइए।`,
        `${e}'s all heads probability table: 1 coin 1/2, 2 coins 1/4, 3 coins 1/8, 4 coins 1/16. Pattern 5 coins probability.`,
        `हर सिक्का प्रायिकता आधी करता है: 5 सिक्कों पर 1/2^5 = 1/32।`,
        `Each coin halves probability: 5 coins 1/2^5 = 1/32.`); },
    (r) => { const boys = ri(r, 12, 35), girls = ri(r, 12, 35), tot = boys + girls;
      return mk("ch15-theoretical", "real-life", frac(girls, tot),
        `कक्षा में ${boys} लड़के और ${girls} लड़कियाँ हैं। यादृच्छिक चुना विद्यार्थी लड़की होने की प्रायिकता निकालिए।`,
        `Class ${boys} boys ${girls} girls. Random student girl probability.`,
        `कुल ${tot}, अनुकूल ${girls}, प्रायिकता ${girls}/${tot} = ${frac(girls, tot)}।`,
        `Total ${tot}, favourable ${girls}, probability ${girls}/${tot} = ${frac(girls, tot)}.`); },
    (r) => { const n = pick(r, [20, 25, 30, 40, 50]); const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47].filter((p) => p <= n).length;
      return mk("ch15-theoretical", "why-proof", frac(primes, n),
        `1 से ${n} तक अभाज्य संख्या चुनने की प्रायिकता निकालिए। 1 अभाज्य क्यों नहीं गिना जाएगा, लिखिए।`,
        `Prime number 1 to ${n} probability. Why 1 not counted prime?`,
        `अभाज्य संख्याएँ ${primes} हैं, 1 अभाज्य नहीं है क्योंकि उसके केवल एक गुणनखंड है। प्रायिकता ${primes}/${n} = ${frac(primes, n)}।`,
        `Primes are ${primes}, 1 is not prime because only one factor. Probability ${primes}/${n} = ${frac(primes, n)}.`); },
    (r) => { const red = ri(r, 3, 15), blue = ri(r, 3, 15), tot = red + blue;
      return mk("ch15-theoretical", "two-concept", `P(लाल नहीं) = ${frac(blue, tot)}`,
        `थैले में ${red} लाल ${blue} नीली गेंदें हैं। लाल नहीं आने की प्रायिकता दो तरीकों से निकालिए।`,
        `Bag ${red} red ${blue} blue balls. Probability not red two ways.`,
        `लाल नहीं अर्थात नीली: ${blue}/${tot} = ${frac(blue, tot)}। पूरक: 1−${frac(red, tot)} = ${frac(blue, tot)}।`,
        `Not red means blue: ${blue}/${tot} = ${frac(blue, tot)}. Complement: 1−${frac(red, tot)} = ${frac(blue, tot)}.`); },
    (r) => { const trials = pick(r, [200, 400, 600, 800, 1000]);
      return mk("ch15-theoretical", "estimate", `लगभग ${trials / 2} बार`,
        `सिक्का ${trials} बार उछालने पर चित अपेक्षित संख्या अंदाज़िए। प्रयोग बढ़ने पर अनुपात 1/2 के पास क्यों जाता है?`,
        `Coin tossed ${trials} times expected heads estimate. Why ratio approaches 1/2 as trials increase?`,
        `अपेक्षित चित = ${trials}×1/2 = ${trials / 2}। अधिक प्रयोगों में संयोग का असर अनुपात में घटता है, प्रायोगिक प्रायिकता सैद्धांतिक के पास जाती है।`,
        `Expected heads = ${trials}×1/2 = ${trials / 2}. More trials reduce chance effect on ratio, experimental approaches theoretical.`); },
    (r) => { const fav = ri(r, 5, 35), tot = 50;
      return mk("ch15-theoretical", "table-graph", `${frac(fav, tot)} = ${fav * 2}%`,
        `तालिका में 50 प्रयोगों में घटना ${fav} बार हुई। प्रायोगिक प्रायिकता भिन्न और प्रतिशत में निकालिए।`,
        `Table event occurred ${fav} times in 50 trials. Experimental probability fraction and percent.`,
        `प्रायिकता ${fav}/50 = ${frac(fav, tot)}, प्रतिशत ${fav * 2}%।`,
        `Probability ${fav}/50 = ${frac(fav, tot)}, percent ${fav * 2}%.`); },
    (r) => { const fav = ri(r, 2, 18), tot = fav + ri(r, 3, 22);
      return mk("ch15-theoretical", "statement", `सही; P = ${frac(fav, tot)}`,
        `कथन: "प्रायिकता हमेशा 0 और 1 के बीच या बराबर होती है।" ${fav} अनुकूल ${tot} कुल उदाहरण से जाँचिए।`,
        `Statement: "Probability always between 0 and 1 inclusive." Check example ${fav} favourable ${tot} total.`,
        `सही। P = ${fav}/${tot} = ${frac(fav, tot)}, जो 0 से बड़ा और 1 से छोटा है। असंभव घटना 0, निश्चित घटना 1 होती है।`,
        `True. P = ${fav}/${tot} = ${frac(fav, tot)}, greater than 0 less than 1. Impossible event 0, certain event 1.`); },
    (r) => { const fav = pick(r, [12, 4, 26, 13]); const hi = fav === 12 ? "चेहरा पत्ता" : fav === 4 ? "बादशाह" : fav === 26 ? "काला पत्ता" : "पान का पत्ता";
      const en = fav === 12 ? "face card" : fav === 4 ? "king" : fav === 26 ? "black card" : "heart";
      return mk("ch15-theoretical", "direct", frac(fav, 52),
        `52 पत्तों से एक पत्ता निकाला गया। ${hi} आने की प्रायिकता निकालिए।`,
        `One card from 52. Probability of ${en}.`,
        `अनुकूल ${fav}, कुल 52, प्रायिकता ${fav}/52 = ${frac(fav, 52)}।`,
        `Favourable ${fav}, total 52, probability ${fav}/52 = ${frac(fav, 52)}.`); },
    (r) => { const red = ri(r, 4, 20), blue = ri(r, 4, 20), tot = red + blue;
      return mk("ch15-theoretical", "reverse", `कुल ${tot} गेंदें`,
        `थैले में ${red} लाल गेंदें हैं और लाल प्रायिकता ${frac(red, tot)} है। कुल गेंदें और नीली गेंदें उलटी गणना से निकालिए, बाकी नीली हैं।`,
        `Bag ${red} red balls red probability ${frac(red, tot)}. Total balls and blue balls reverse, rest blue.`,
        `कुल = ${red}÷${frac(red, tot)} = ${tot}। नीली = ${tot}−${red} = ${blue}।`,
        `Total = ${red}÷${frac(red, tot)} = ${tot}. Blue = ${tot}−${red} = ${blue}.`); },
    (r) => { const [h, e] = nm(r);
      return mk("ch15-theoretical", "mistake", `3/6 = 1/2`,
        `${h} ने पासे पर अभाज्य संख्या प्रायिकता 2/6 लिखी, केवल 3 और 5 गिने। गलती बताकर सही प्रायिकता निकालिए।`,
        `${e} wrote prime on die probability 2/6 counting only 3 and 5. Explain mistake correct probability.`,
        `अभाज्य संख्याएँ 2,3,5 हैं, 2 भी अभाज्य है। अनुकूल 3, प्रायिकता 3/6 = 1/2।`,
        `Primes are 2,3,5, 2 also prime. Favourable 3, probability 3/6 = 1/2.`); },
    (r) => { const n = 3 * ri(r, 4, 45); const fav = Math.floor(n / 3);
      return mk("ch15-theoretical", "pattern", `1/3`,
        `1 से ${n} तक 3 के गुणज प्रायिकता पैटर्न से निकालिए। ${n} के 3 से विभाज्य होने का असर लिखिए।`,
        `Multiple of 3 from 1 to ${n} probability pattern. Effect of ${n} divisible by 3.`,
        `गुणज ${fav}, कुल ${n}, प्रायिकता ${fav}/${n} = 1/3। हर तीन संख्याओं में एक गुणज होता है।`,
        `Multiples ${fav}, total ${n}, probability ${fav}/${n} = 1/3. One in every three numbers multiple.`); },
    (r) => { const days = pick(r, [30, 31]); const fav = days === 30 ? 4 : 7;
      return mk("ch15-theoretical", "real-life", frac(fav, 12),
        `साल के 12 महीनों में से एक महीना चुना गया। ${days} दिनों वाला महीना होने की प्रायिकता निकालिए।`,
        `One month chosen from 12 months. Probability month has ${days} days.`,
        `${days} दिनों वाले महीने ${fav} हैं, कुल 12, प्रायिकता ${fav}/12 = ${frac(fav, 12)}।`,
        `Months with ${days} days are ${fav}, total 12, probability ${fav}/12 = ${frac(fav, 12)}.`); },
    (r) => { const [h, e] = nm(r); const fav = 2;
      return mk("ch15-theoretical", "why-proof", `2/7`,
        `${h} पूछता है: अधिवर्ष में 53 रविवार होने की प्रायिकता निकालिए। अतिरिक्त 2 दिनों के जोड़े गिनकर कारण दीजिए।`,
        `${e} asks: leap year 53 Sundays probability. Count extra 2 day pairs reason.`,
        `366 दिन = 52 सप्ताह + 2 दिन। अतिरिक्त जोड़े 7 संभव: (रवि,सोम)...(शनि,रवि), रविवार वाले ${fav} जोड़े। प्रायिकता 2/7।`,
        `366 days = 52 weeks + 2 days. Extra pairs 7 possible, Sunday pairs ${fav}. Probability 2/7.`); },
    (r) => { const a = ri(r, 2, 14), b = ri(r, 2, 14), tot = a + b + ri(r, 2, 10);
      return mk("ch15-theoretical", "two-concept", `P(A या B) = ${frac(a + b, tot)}`,
        `परस्पर अपवर्जी घटनाएँ A अनुकूल ${a}, B अनुकूल ${b}, कुल परिणाम ${tot} हैं। P(A या B) निकालिए।`,
        `Mutually exclusive events A favourable ${a}, B favourable ${b}, total ${tot}. P(A or B).`,
        `अपवर्जी होने पर प्रायिकताएँ जुड़ती हैं: ${a}/${tot}+${b}/${tot} = ${a + b}/${tot} = ${frac(a + b, tot)}।`,
        `Mutually exclusive probabilities add: ${a}/${tot}+${b}/${tot} = ${a + b}/${tot} = ${frac(a + b, tot)}.`); },
    (r) => { const fav = ri(r, 4, 30), tot = fav + ri(r, 5, 35); const odds = frac(fav, tot - fav);
      return mk("ch15-theoretical", "estimate", `प्रायिकता ${frac(fav, tot)}, अनुकूल:प्रतिकूल ${odds.replace("/", ":")}`,
        `घटना अनुकूल ${fav}, कुल ${tot} है। प्रायिकता और अनुकूल:प्रतिकूल अनुपात निकालिए, अंतर समझाइए।`,
        `Event favourable ${fav}, total ${tot}. Probability and favourable:unfavourable ratio, explain difference.`,
        `प्रायिकता ${fav}/${tot} = ${frac(fav, tot)}। प्रतिकूल ${tot - fav}, अनुपात ${fav}:${tot - fav} = ${odds.replace("/", ":")}। प्रायिकता हर में कुल, अनुपात में प्रतिकूल होता है।`,
        `Probability ${fav}/${tot} = ${frac(fav, tot)}. Unfavourable ${tot - fav}, ratio ${fav}:${tot - fav} = ${odds.replace("/", ":")}. Probability denominator total, ratio unfavourable.`); },
    (r) => { const red = ri(r, 5, 25), blue = ri(r, 5, 25), green = ri(r, 5, 25), tot = red + blue + green;
      return mk("ch15-theoretical", "table-graph", `लाल ${frac(red, tot)}, नीली ${frac(blue, tot)}, हरी ${frac(green, tot)}`,
        `तालिका गेंदें लाल ${red}, नीली ${blue}, हरी ${green}। हर रंग की प्रायिकता तालिका से निकालकर योग जाँचिए।`,
        `Table balls red ${red}, blue ${blue}, green ${green}. Each colour probability sum check.`,
        `कुल ${tot}। लाल ${frac(red, tot)}, नीली ${frac(blue, tot)}, हरी ${frac(green, tot)}, योग 1।`,
        `Total ${tot}. Red ${frac(red, tot)}, blue ${frac(blue, tot)}, green ${frac(green, tot)}, sum 1.`); },
    (r) => { const fav = ri(r, 3, 20), tot = fav + ri(r, 4, 24);
      return mk("ch15-theoretical", "statement", `गलत; पूरक ${frac(tot - fav, tot)}`,
        `कथन: "घटना प्रायिकता ${frac(fav, tot)} हो तो पूरक भी उतनी ही होती है।" जाँचिए।`,
        `Statement: "Event probability ${frac(fav, tot)} complement same." Check.`,
        `गलत। पूरक = 1−${frac(fav, tot)} = ${frac(tot - fav, tot)}, बराबर तभी जब प्रायिकता 1/2 हो।`,
        `False. Complement = 1−${frac(fav, tot)} = ${frac(tot - fav, tot)}, equal only when probability 1/2.`); },
    (r) => { const n = 4 * ri(r, 3, 45); const fav = Math.floor(n / 4);
      return mk("ch15-theoretical", "direct", frac(fav, n),
        `1 से ${n} तक संख्या चुनी गई। 4 का गुणज होने की प्रायिकता निकालिए।`,
        `Number 1 to ${n} chosen. Probability multiple of 4.`,
        `4 के गुणज ${fav} हैं, कुल ${n}, प्रायिकता ${fav}/${n} = ${frac(fav, n)}।`,
        `Multiples of 4 are ${fav}, total ${n}, probability ${fav}/${n} = ${frac(fav, n)}.`); },
    (r) => { const tot = pick(r, [40, 50, 60, 80, 100]), fav = ri(r, 5, tot - 5);
      return mk("ch15-theoretical", "reverse", `${fav} अनुकूल, ${tot - fav} प्रतिकूल`,
        `कुल ${tot} परिणाम, प्रायिकता ${frac(fav, tot)} दी है। अनुकूल और प्रतिकूल संख्या उलटी गणना से निकालिए।`,
        `Total ${tot} outcomes probability ${frac(fav, tot)}. Favourable and unfavourable reverse.`,
        `अनुकूल = ${frac(fav, tot)}×${tot} = ${fav}, प्रतिकूल = ${tot}−${fav} = ${tot - fav}।`,
        `Favourable = ${frac(fav, tot)}×${tot} = ${fav}, unfavourable = ${tot}−${fav} = ${tot - fav}.`); },
    (r) => { const [h, e] = nm(r); const red = ri(r, 3, 16), blue = ri(r, 3, 16), tot = red + blue;
      return mk("ch15-theoretical", "mistake", frac(blue, tot),
        `थैले में ${red} लाल ${blue} नीली गेंदें हैं। ${h} ने नीली नहीं की प्रायिकता ${frac(blue, tot)} लिखी। गलती बताकर नीली की सही प्रायिकता और नीली नहीं की प्रायिकता निकालिए।`,
        `Bag ${red} red ${blue} blue balls. ${e} wrote not blue probability ${frac(blue, tot)}. Explain mistake, correct blue and not blue probabilities.`,
        `नीली प्रायिकता ${blue}/${tot} = ${frac(blue, tot)} है। नीली नहीं अर्थात लाल ${red}/${tot} = ${frac(red, tot)}। दोनों उलट गए थे।`,
        `Blue probability ${blue}/${tot} = ${frac(blue, tot)}. Not blue means red ${red}/${tot} = ${frac(red, tot)}. They were swapped.`); },
    (r) => { const [h, e] = nm(r); const favs = [1, 2, 3, 4, 5, 6];
      return mk("ch15-theoretical", "pattern", `योग 7 सबसे अधिक संभावित, 6/36 = 1/6`,
        `${h} के दो पासों योग अनुकूल संख्या क्रम योग 2 से 12 तक: 1,2,3,4,5,6,5,4,3,2,1। सबसे संभावित योग और उसकी प्रायिकता पैटर्न से बताइए।`,
        `${e}'s two dice sum favourable counts sums 2 to 12: 1,2,3,4,5,6,5,4,3,2,1. Most likely sum and probability pattern.`,
        `सबसे अधिक अनुकूल 6 योग 7 पर हैं, प्रायिकता 6/36 = 1/6।`,
        `Maximum favourable 6 at sum 7, probability 6/36 = 1/6.`); },
    (r) => { const totalStudents = ri(r, 24, 60), present = ri(r, 15, totalStudents - 2);
      return mk("ch15-theoretical", "real-life", frac(present, totalStudents),
        `कक्षा ${totalStudents} विद्यार्थियों में ${present} उपस्थित हैं। यादृच्छिक चुना विद्यार्थी उपस्थित होने की प्रायिकता निकालिए।`,
        `Class ${totalStudents} students ${present} present. Random student present probability.`,
        `अनुकूल ${present}, कुल ${totalStudents}, प्रायिकता ${present}/${totalStudents} = ${frac(present, totalStudents)}।`,
        `Favourable ${present}, total ${totalStudents}, probability ${present}/${totalStudents} = ${frac(present, totalStudents)}.`); },
    (r) => { const fav = ri(r, 2, 16), tot = fav + ri(r, 4, 24);
      return mk("ch15-theoretical", "why-proof", `P = ${frac(fav, tot)}`,
        `समसंभाव्य परिणामों में प्रायिकता अनुकूल/कुल क्यों होती है? ${fav} अनुकूल ${tot} कुल उदाहरण से समझाकर मान निकालिए।`,
        `Why probability favourable/total for equally likely outcomes? Example ${fav} favourable ${tot} total explain compute.`,
        `हर परिणाम समान संभावना रखता है, घटना ${fav} परिणामों में होती है कुल ${tot} में से। P = ${fav}/${tot} = ${frac(fav, tot)}।`,
        `Each outcome equally likely, event occurs in ${fav} of ${tot} outcomes. P = ${fav}/${tot} = ${frac(fav, tot)}.`); },
    (r) => { const red = ri(r, 3, 18), blue = ri(r, 3, 18), tot = red + blue;
      return mk("ch15-theoretical", "two-concept", `P(लाल) ${frac(red, tot)}, अपेक्षित ${fmt(100 * red / tot)} बार`,
        `थैले में ${red} लाल ${blue} नीली गेंदें, हर बार गेंद वापस रखकर 100 बार निकाला गया। लाल प्रायिकता और अपेक्षित संख्या निकालिए।`,
        `Bag ${red} red ${blue} blue balls, drawn 100 times with replacement. Red probability expected count.`,
        `P(लाल) = ${red}/${tot} = ${frac(red, tot)}। अपेक्षित = 100×${frac(red, tot)} ≈ ${fmt(100 * red / tot)} बार।`,
        `P(red) = ${red}/${tot} = ${frac(red, tot)}. Expected = 100×${frac(red, tot)} ≈ ${fmt(100 * red / tot)}.`); },
    (r) => { const fav = ri(r, 6, 36), tot = 36;
      return mk("ch15-theoretical", "estimate", `${frac(fav, tot)}, लगभग ${fmt(fav * 100 / tot)}%`,
        `दो पासों घटना अनुकूल परिणाम ${fav} हैं, कुल 36। प्रायिकता और प्रतिशत अंदाज़िए।`,
        `Two dice event favourable ${fav}, total 36. Probability and percent estimate.`,
        `प्रायिकता ${fav}/36 = ${frac(fav, tot)}, प्रतिशत ≈ ${fmt(fav * 100 / tot)}%।`,
        `Probability ${fav}/36 = ${frac(fav, tot)}, percent ≈ ${fmt(fav * 100 / tot)}%.`); },
    (r) => { const a = ri(r, 4, 24), b = ri(r, 4, 24), c = ri(r, 4, 24), tot = a + b + c;
      return mk("ch15-theoretical", "table-graph", `P(A) ${frac(a, tot)}, P(B) ${frac(b, tot)}, P(C) ${frac(c, tot)}`,
        `तालिका परिणाम A ${a} बार, B ${b} बार, C ${c} बार। हर घटना प्रायोगिक प्रायिकता तालिका से निकालिए।`,
        `Table outcomes A ${a} times, B ${b}, C ${c}. Each experimental probability from table.`,
        `कुल ${tot}। P(A) = ${frac(a, tot)}, P(B) = ${frac(b, tot)}, P(C) = ${frac(c, tot)}, योग 1।`,
        `Total ${tot}. P(A) = ${frac(a, tot)}, P(B) = ${frac(b, tot)}, P(C) = ${frac(c, tot)}, sum 1.`); },
    (r) => { const fav = ri(r, 2, 15), tot = fav + ri(r, 5, 25);
      return mk("ch15-theoretical", "statement", `गलत; P = ${frac(fav, tot)} < 1`,
        `कथन: "अनुकूल परिणाम होने से घटना निश्चित हो जाती है।" ${fav} अनुकूल ${tot} कुल उदाहरण से जाँचिए।`,
        `Statement: "Having favourable outcomes makes event certain." Check ${fav} favourable ${tot} total example.`,
        `गलत। निश्चित तभी जब अनुकूल = कुल। यहाँ P = ${fav}/${tot} = ${frac(fav, tot)} < 1, घटना संभव है निश्चित नहीं।`,
        `False. Certain only favourable = total. Here P = ${fav}/${tot} = ${frac(fav, tot)} < 1, possible not certain.`); },
  ],
};
