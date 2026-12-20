// Thinking-angle templates (set F): chapters ch11–ch15, 26 per chapter.
// Angles rotate: reverse, galti-pakdo (find-the-mistake), pattern,
// asli-zindagi (real-life), kyon-proof (why/proof), do-concept (mixing),
// andaza (estimate), table/graph padho, statement sahi-galat with reasoning.
// ch11 is Constructions (Bihar Board explicit chapter). Every answer is
// computed in code from the numbers printed in the question.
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
/** Round to 2 decimals and print without trailing zeros. */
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
];
const nm = (r: () => number) => pick(r, NAMES);
const PI = 22 / 7;

export const THINKING_EXTRA_F: Record<string, Template[]> = {
  // ================= ch11 Constructions (रचना) =================
  ch11: [
    // reverse: bigger part + ratio -> smaller part and whole
    (r) => {
      const [m, n] = pick(r, [[3, 2], [5, 3], [7, 4], [5, 2], [4, 3]] as const);
      const u = ri(r, 2, 6), big = m * u, small = n * u, tot = big + small;
      return mk("ch11-divide", "reverse", `${small} सेमी, कुल ${tot} सेमी`,
        `रचना में एक रेखाखंड AB को बिंदु P अनुपात ${m}:${n} में बाँटता है। बड़ा भाग AP = ${big} सेमी है। छोटा भाग PB और पूरा रेखाखंड AB निकालिए।`,
        `In a construction, point P divides segment AB in the ratio ${m}:${n}. The larger part AP = ${big} cm. Find the smaller part PB and the whole segment AB.`,
        `अनुपात का एक भाग = ${big} ÷ ${m} = ${u} सेमी। PB = ${n} × ${u} = ${small} सेमी और AB = ${big} + ${small} = ${tot} सेमी।`,
        `One part of the ratio = ${big} ÷ ${m} = ${u} cm. So PB = ${n} × ${u} = ${small} cm and AB = ${big} + ${small} = ${tot} cm.`);
    },
    // galti-pakdo: AP = (m/n)AB instead of m/(m+n)
    (r) => {
      const [m, n] = pick(r, [[3, 2], [5, 3], [7, 5], [4, 3]] as const);
      const u = ri(r, 2, 5), ab = (m + n) * u, ap = m * u;
      const [h, e] = nm(r);
      return mk("ch11-divide", "mistake", `AP = ${ap} सेमी`,
        `${h} को AB = ${ab} सेमी को ${m}:${n} में बाँटना था। उसने AP = (${m}/${n}) × ${ab} = ${fmt((m / n) * ab)} सेमी लिख दिया, जो AB से भी बड़ा है। गलती पकड़िए और सही AP निकालिए।`,
        `${e} had to divide AB = ${ab} cm in the ratio ${m}:${n}. The written answer was AP = (${m}/${n}) × ${ab} = ${fmt((m / n) * ab)} cm, which is even bigger than AB. Spot the mistake and find the correct AP.`,
        `हर में ${n} नहीं, कुल भाग ${m}+${n} = ${m + n} आएगा, क्योंकि AP पूरे AB का ${m}/${m + n} भाग है। AP = (${m}/${m + n}) × ${ab} = ${ap} सेमी।`,
        `The denominator must be the total number of parts ${m}+${n} = ${m + n}, not ${n}, because AP is ${m}/${m + n} of the whole AB. AP = (${m}/${m + n}) × ${ab} = ${ap} cm.`);
    },
    // pattern: equal division table
    (r) => {
      const L = 60, k = pick(r, [5, 6, 10, 12]);
      return mk("ch11-divide", "pattern", `${L / k} सेमी`,
        `तालिका पढ़िए: ${L} सेमी के रेखाखंड को 2 बराबर भागों में बाँटने पर हर भाग 30 सेमी, 3 भागों में 20 सेमी, 4 भागों में 15 सेमी मिलता है। पैटर्न पहचानकर बताइए कि ${k} बराबर भागों में हर भाग कितना होगा, और n भागों के लिए सूत्र लिखिए।`,
        `Read the table: dividing a ${L} cm segment into 2 equal parts gives 30 cm each, into 3 parts gives 20 cm each, into 4 parts gives 15 cm each. Recognise the pattern and state the length of each part for ${k} equal parts, and write the formula for n parts.`,
        `हर भाग = कुल लंबाई ÷ भागों की संख्या। ${k} भागों में हर भाग = ${L} ÷ ${k} = ${L / k} सेमी। n भागों के लिए हर भाग = ${L}/n सेमी।`,
        `Each part = total length ÷ number of parts. For ${k} parts each part = ${L} ÷ ${k} = ${L / k} cm. For n parts each part = ${L}/n cm.`);
    },
    // asli-zindagi: plot frontage divided in ratio
    (r) => {
      const [m, n] = pick(r, [[3, 2], [5, 4], [7, 5], [4, 3]] as const);
      const u = ri(r, 3, 7), tot = (m + n) * u;
      return mk("ch11-divide", "real-life", `${m * u} मी और ${n * u} मी`,
        `एक प्लॉट का सामने वाला हिस्सा ${tot} मीटर है। दो भाइयों में यह ${m}:${n} के अनुपात में बँटना है। रचना की सोच से बताइए कि हर भाई को कितनी चौड़ाई मिलेगी और दोनों की चौड़ाई में कितना अंतर होगा।`,
        `The front side of a plot is ${tot} m. It is to be shared between two brothers in the ratio ${m}:${n}. Using the construction idea, state how much width each brother gets and the difference between their widths.`,
        `कुल भाग ${m + n}, एक भाग = ${tot} ÷ ${m + n} = ${u} मी। चौड़ाइयाँ ${m}×${u} = ${m * u} मी और ${n}×${u} = ${n * u} मी; अंतर = ${Math.abs(m - n) * u} मी।`,
        `Total parts ${m + n}, so one part = ${tot} ÷ ${m + n} = ${u} m. The widths are ${m}×${u} = ${m * u} m and ${n}×${u} = ${n * u} m; the difference is ${Math.abs(m - n) * u} m.`);
    },
    // kyon-proof: BPT in a triangle
    (r) => {
      const [p, q] = pick(r, [[2, 3], [3, 4], [2, 5], [4, 5]] as const);
      const u = ri(r, 2, 4), v = ri(r, 2, 4);
      return mk("ch11-divide", "why-proof", `EC = ${q * v} सेमी`,
        `त्रिभुज ABC में D, AB पर और E, AC पर है तथा DE ∥ BC है। AD = ${p * u} सेमी, DB = ${q * u} सेमी और AE = ${p * v} सेमी है। EC निकालिए और कारण लिखिए कि रचना में समांतर रेखाएँ अनुपात क्यों देती हैं।`,
        `In triangle ABC, D is on AB, E is on AC and DE ∥ BC. AD = ${p * u} cm, DB = ${q * u} cm and AE = ${p * v} cm. Find EC and explain why parallel lines give a ratio in the construction.`,
        `आधारभूत समानुपातिकता (BPT) से AD/DB = AE/EC, यानी ${p}/${q} = ${p * v}/EC, इसलिए EC = ${q * v} सेमी। समांतर रेखा त्रिभुज की दो भुजाओं को एक ही अनुपात में काटती है — यही रचना का आधार है।`,
        `By the Basic Proportionality Theorem, AD/DB = AE/EC, i.e. ${p}/${q} = ${p * v}/EC, so EC = ${q * v} cm. A line parallel to one side cuts the other two sides in the same ratio — this is the basis of the construction.`);
    },
    // do-concept: division + midpoint of a part
    (r) => {
      const [m, n] = pick(r, [[4, 3], [6, 5], [4, 5], [6, 7]] as const);
      const u = ri(r, 2, 4), ab = (m + n) * u, ap = m * u;
      return mk("ch11-divide", "two-concept", `${fmt(ap / 2)} सेमी`,
        `AB = ${ab} सेमी को P अनुपात ${m}:${n} में बाँटता है। AP के मध्य-बिंदु M की A से दूरी AM निकालिए। दो चरण अलग-अलग लिखिए।`,
        `P divides AB = ${ab} cm in the ratio ${m}:${n}. M is the midpoint of AP. Find AM, the distance of M from A, writing the two steps separately.`,
        `पहला चरण: AP = (${m}/${m + n}) × ${ab} = ${ap} सेमी। दूसरा चरण: M मध्य-बिंदु है, इसलिए AM = AP/2 = ${fmt(ap / 2)} सेमी।`,
        `Step 1: AP = (${m}/${m + n}) × ${ab} = ${ap} cm. Step 2: M is the midpoint, so AM = AP/2 = ${fmt(ap / 2)} cm.`);
    },
    // andaza: measured parts -> nearest simple ratio
    (r) => {
      const [m, n] = pick(r, [[3, 2], [5, 3], [7, 4], [5, 2]] as const);
      const u = ri(r, 4, 7);
      const a = m * u - 0.3, b = n * u + 0.2;
      return mk("ch11-divide", "estimate", `लगभग ${m}:${n}`,
        `रचना के बाद नापने पर दो भाग ${fmt(a)} सेमी और ${fmt(b)} सेमी मिले (नाप में थोड़ी गलती हो सकती है)। अंदाज़ा लगाकर बताइए कि रचना किस सरल अनुपात में की गई होगी, और जाँच के लिए दोनों भागों को उस अनुपात के एक भाग से भाग दीजिए।`,
        `After a construction, the two parts measure ${fmt(a)} cm and ${fmt(b)} cm (measurement may have a small error). Estimate the simple ratio in which the division was probably made, and check by dividing both parts by one part of that ratio.`,
        `${fmt(a)} ÷ ${fmt(b)} ≈ ${fmt(a / b)}, और ${m}/${n} = ${fmt(m / n)} इसके सबसे पास है। एक भाग ≈ ${u} सेमी मानने पर भाग लगभग ${m * u} और ${n * u} सेमी बनते हैं, नाप के बहुत पास। अतः अनुपात लगभग ${m}:${n} है।`,
        `${fmt(a)} ÷ ${fmt(b)} ≈ ${fmt(a / b)}, and ${m}/${n} = ${fmt(m / n)} is closest to this. Taking one part as about ${u} cm gives parts of about ${m * u} cm and ${n * u} cm, very close to the measurements. So the ratio is approximately ${m}:${n}.`);
    },
    // table/graph padho: positions along segment
    (r) => {
      const u = ri(r, 1, 3);
      return mk("ch11-divide", "table-graph", `AP:PB = 5:7, AQ:QB = 3:1`,
        `एक रेखाखंड AB पर A से दूरी की तालिका है: A = 0, एक निशान = ${2 * u} सेमी, P = ${5 * u} सेमी, Q = ${9 * u} सेमी, B = ${12 * u} सेमी। तालिका पढ़कर AP:PB और AQ:QB अनुपात निकालिए।`,
        `A table of distances from A along segment AB is: A = 0, a mark = ${2 * u} cm, P = ${5 * u} cm, Q = ${9 * u} cm, B = ${12 * u} cm. Reading the table, find the ratios AP:PB and AQ:QB.`,
        `AP = ${5 * u}, PB = ${12 * u} − ${5 * u} = ${7 * u}, इसलिए AP:PB = 5:7। AQ = ${9 * u}, QB = ${3 * u}, इसलिए AQ:QB = 9:3 = 3:1।`,
        `AP = ${5 * u} and PB = ${12 * u} − ${5 * u} = ${7 * u}, so AP:PB = 5:7. AQ = ${9 * u} and QB = ${3 * u}, so AQ:QB = 9:3 = 3:1.`);
    },
    // statement sahi-galat: ray must be perpendicular?
    (r) => {
      const [m, n] = pick(r, [[3, 4], [2, 5], [5, 6]] as const);
      const u = ri(r, 2, 5), ab = (m + n) * u;
      return mk("ch11-divide", "statement", `गलत; AP = ${m * u} सेमी`,
        `कथन: "रेखाखंड बाँटने की रचना में किरण AX, AB पर लंब (90°) ही होनी चाहिए, वरना अनुपात बिगड़ जाएगा।" यह सही है या गलत? तर्क दीजिए। साथ में AB = ${ab} सेमी को ${m}:${n} में बाँटने पर AP भी निकालिए।`,
        `Statement: "In the construction for dividing a segment, the ray AX must be perpendicular (90°) to AB, otherwise the ratio will go wrong." Is this true or false? Give reasoning. Also find AP when AB = ${ab} cm is divided in the ratio ${m}:${n}.`,
        `गलत। किरण कोई भी न्यून कोण बना सकती है; ज़रूरी शर्त किरण पर बराबर दूरियों के निशान और समांतर रेखा है, कोण नहीं। AP = (${m}/${m + n}) × ${ab} = ${m * u} सेमी।`,
        `False. The ray may make any acute angle; what matters is equal marks on the ray and the parallel line, not the angle. AP = (${m}/${m + n}) × ${ab} = ${m * u} cm.`);
    },
    // reverse tangent: angle ratio from r and OP
    (r) => {
      const k = ri(r, 1, 4), rad = 3 * k, t = 4 * k, op = 5 * k;
      return mk("ch11-tangents", "reverse", `स्पर्श रेखा ${t} सेमी, sin(∠APO) = ${frac(rad, op)}`,
        `केंद्र O, त्रिज्या ${rad} सेमी वाले वृत्त के बाहर बिंदु P है और OP = ${op} सेमी है। P से खींची स्पर्श रेखा की लंबाई निकालिए। साथ में कोण APO (A स्पर्श बिंदु) के लिए sin का मान अनुपात के रूप में लिखिए।`,
        `P is a point outside a circle with centre O and radius ${rad} cm, and OP = ${op} cm. Find the length of the tangent from P. Also write sin of angle APO (A is the point of contact) as a ratio.`,
        `OA ⟂ PA, इसलिए PA = √(OP² − OA²) = √(${op * op} − ${rad * rad}) = ${t} सेमी। समकोण त्रिभुज OAP में sin(∠APO) = सम्मुख/कर्ण = OA/OP = ${frac(rad, op)}।`,
        `OA ⟂ PA, so PA = √(OP² − OA²) = √(${op * op} − ${rad * rad}) = ${t} cm. In right triangle OAP, sin(∠APO) = opposite/hypotenuse = OA/OP = ${frac(rad, op)}.`);
    },
    // galti-pakdo: tangent = OP + r
    (r) => {
      const [rad, t, op] = pick(r, [[5, 12, 13], [6, 8, 10], [9, 12, 15], [8, 15, 17]] as const);
      const [h, e] = nm(r);
      return mk("ch11-tangents", "mistake", `${t} सेमी`,
        `${h} ने त्रिज्या ${rad} सेमी और OP = ${op} सेमी के लिए स्पर्श रेखा की लंबाई ${op} + ${rad} = ${op + rad} सेमी लिख दी। गलती समझाइए और सही लंबाई निकालिए।`,
        `${e} wrote the tangent length as ${op} + ${rad} = ${op + rad} cm for radius ${rad} cm and OP = ${op} cm. Explain the mistake and find the correct length.`,
        `स्पर्श रेखा, त्रिज्या और OP एक समकोण त्रिभुज बनाते हैं जिसमें OP कर्ण है, इसलिए लंबाई जोड़कर नहीं, पाइथागोरस से मिलेगी: √(${op}² − ${rad}²) = √${op * op - rad * rad} = ${t} सेमी।`,
        `The tangent, radius and OP form a right triangle with OP as hypotenuse, so the length comes from Pythagoras, not by adding: √(${op}² − ${rad}²) = √${op * op - rad * rad} = ${t} cm.`);
    },
    // pattern: scaled 3-4-5 tangent triples
    (r) => {
      const k = ri(r, 4, 7);
      return mk("ch11-tangents", "pattern", `त्रिज्या ${3 * k} सेमी, स्पर्श रेखा ${4 * k} सेमी`,
        `तालिका देखिए: OP = 5 सेमी पर त्रिज्या 3 और स्पर्श रेखा 4; OP = 10 पर त्रिज्या 6 और स्पर्श रेखा 8; OP = 15 पर त्रिज्या 9 और स्पर्श रेखा 12 (सब सेमी में)। पैटर्न से OP = ${5 * k} सेमी के लिए त्रिज्या और स्पर्श रेखा बताइए, और पैटर्न का कारण लिखिए।`,
        `Look at the table: for OP = 5 cm, radius 3 and tangent 4; for OP = 10, radius 6 and tangent 8; for OP = 15, radius 9 and tangent 12 (all in cm). Using the pattern, give the radius and tangent for OP = ${5 * k} cm, and explain the pattern.`,
        `हर पंक्ति 3-4-5 समकोण त्रिभुज का गुणज है। OP = ${5 * k} = 5×${k}, इसलिए त्रिज्या = 3×${k} = ${3 * k} सेमी और स्पर्श रेखा = 4×${k} = ${4 * k} सेमी।`,
        `Each row is a multiple of the 3-4-5 right triangle. OP = ${5 * k} = 5×${k}, so the radius is 3×${k} = ${3 * k} cm and the tangent is 4×${k} = ${4 * k} cm.`);
    },
    // asli-zindagi: two ropes to a circular tank
    (r) => {
      const [rad, t, op] = pick(r, [[6, 8, 10], [5, 12, 13], [9, 12, 15]] as const);
      return mk("ch11-tangents", "real-life", `हर रस्सी ${t} मी, कुल ${2 * t} मी`,
        `एक गोल टंकी (त्रिज्या ${rad} मी) के केंद्र से ${op} मी दूर खड़े बिंदु P से टंकी को छूती हुई दो रस्सियाँ दोनों ओर बाँधनी हैं। हर रस्सी की लंबाई और कुल रस्सी निकालिए। दोनों बराबर क्यों होंगी, यह भी लिखिए।`,
        `Two ropes are to be tied from a point P, ${op} m from the centre of a circular tank of radius ${rad} m, touching the tank on the two sides. Find the length of each rope and the total rope needed. Also state why the two are equal.`,
        `हर रस्सी एक स्पर्श रेखा है: लंबाई = √(${op}² − ${rad}²) = ${t} मी। बाहरी बिंदु से खींची दो स्पर्श रेखाएँ बराबर होती हैं, इसलिए कुल रस्सी = 2 × ${t} = ${2 * t} मी।`,
        `Each rope is a tangent: length = √(${op}² − ${rad}²) = ${t} m. The two tangents from an external point are equal, so the total rope is 2 × ${t} = ${2 * t} m.`);
    },
    // kyon-proof: equal tangents by RHS
    (r) => {
      const [rad, t, op] = pick(r, [[5, 12, 13], [8, 15, 17], [7, 24, 25]] as const);
      return mk("ch11-tangents", "why-proof", `PA = PB = ${t} सेमी`,
        `वृत्त की त्रिज्या ${rad} सेमी, OP = ${op} सेमी है और P से दो स्पर्श रेखाएँ PA, PB हैं। पहले PA निकालिए, फिर सिद्ध कीजिए कि PB भी उतनी ही होगी — सर्वांगसमता की कौन-सी कसौटी लगेगी, यह साफ़ लिखिए।`,
        `A circle has radius ${rad} cm, OP = ${op} cm, and PA, PB are the two tangents from P. First find PA, then prove PB is the same — state clearly which congruence criterion applies.`,
        `PA = √(${op}² − ${rad}²) = ${t} सेमी। △OAP और △OBP में OA = OB (त्रिज्याएँ), OP उभयनिष्ठ, ∠OAP = ∠OBP = 90°, इसलिए RHS से सर्वांगसम हैं। अतः PB = PA = ${t} सेमी।`,
        `PA = √(${op}² − ${rad}²) = ${t} cm. In triangles OAP and OBP, OA = OB (radii), OP is common, and ∠OAP = ∠OBP = 90°, so they are congruent by RHS. Hence PB = PA = ${t} cm.`);
    },
    // do-concept: angle between tangents + centre angle
    (r) => {
      const th = pick(r, [50, 60, 70, 80, 40]);
      return mk("ch11-tangents", "two-concept", `∠AOB = ${180 - th}°, ∠APO = ${th / 2}°`,
        `बाहरी बिंदु P से खींची दो स्पर्श रेखाओं के बीच का कोण ∠APB = ${th}° है (A, B स्पर्श बिंदु, O केंद्र)। ∠AOB और ∠APO निकालिए।`,
        `The angle between the two tangents from an external point P is ∠APB = ${th}° (A, B are points of contact, O is the centre). Find ∠AOB and ∠APO.`,
        `चतुर्भुज OAPB में ∠OAP = ∠OBP = 90°, इसलिए ∠AOB = 360° − 90° − 90° − ${th}° = ${180 - th}°। OP कोण APB को समद्विभाजित करता है, इसलिए ∠APO = ${th}°/2 = ${th / 2}°।`,
        `In quadrilateral OAPB, ∠OAP = ∠OBP = 90°, so ∠AOB = 360° − 90° − 90° − ${th}° = ${180 - th}°. OP bisects angle APB, so ∠APO = ${th}°/2 = ${th / 2}°.`);
    },
    // andaza: tangent length between integers
    (r) => {
      const [rad, op] = pick(r, [[7, 12], [6, 11], [9, 14], [5, 9]] as const);
      const sq = op * op - rad * rad, lo = Math.floor(Math.sqrt(sq));
      return mk("ch11-tangents", "estimate", `${lo} और ${lo + 1} सेमी के बीच, लगभग ${fmt(Math.sqrt(sq))} सेमी`,
        `त्रिज्या ${rad} सेमी और OP = ${op} सेमी है। बिना कैलकुलेटर के अंदाज़ा लगाइए कि स्पर्श रेखा की लंबाई किन दो क्रमागत पूर्णांकों के बीच है। वर्गों से जाँच करके दिखाइए।`,
        `The radius is ${rad} cm and OP = ${op} cm. Without a calculator, estimate between which two consecutive integers the tangent length lies. Show the check using squares.`,
        `स्पर्श रेखा² = ${op}² − ${rad}² = ${sq}। ${lo}² = ${lo * lo} और ${lo + 1}² = ${(lo + 1) * (lo + 1)}, तथा ${lo * lo} < ${sq} < ${(lo + 1) * (lo + 1)}, इसलिए लंबाई ${lo} और ${lo + 1} सेमी के बीच है, लगभग ${fmt(Math.sqrt(sq))} सेमी।`,
        `Tangent² = ${op}² − ${rad}² = ${sq}. Since ${lo}² = ${lo * lo} and ${lo + 1}² = ${(lo + 1) * (lo + 1)}, and ${lo * lo} < ${sq} < ${(lo + 1) * (lo + 1)}, the length lies between ${lo} and ${lo + 1} cm, about ${fmt(Math.sqrt(sq))} cm.`);
    },
    // table/graph padho: construction steps order
    (r) => {
      const rad = ri(r, 3, 6), op = rad + ri(r, 3, 6);
      return mk("ch11-tangents", "table-graph", `क्रम: (iii), (ii), (iv), (i)`,
        `त्रिज्या ${rad} सेमी के वृत्त पर केंद्र से ${op} सेमी दूर बिंदु P से स्पर्श रेखाएँ खींचने के चरण उलटे-पुलटे दिए हैं: (i) P को कटान बिंदुओं से जोड़िए, (ii) OP का मध्य-बिंदु M लीजिए, (iii) OP जोड़िए, (iv) M को केंद्र मानकर MO त्रिज्या का वृत्त खींचिए। सही क्रम लिखिए और बताइए कि कटान बिंदु पर कोण समकोण क्यों बनता है।`,
        `The steps for drawing tangents from a point P, ${op} cm from the centre of a circle of radius ${rad} cm, are jumbled: (i) join P to the intersection points, (ii) take the midpoint M of OP, (iii) join OP, (iv) draw a circle with centre M and radius MO. Write the correct order and explain why the angle at an intersection point is a right angle.`,
        `सही क्रम: (iii) OP जोड़िए, (ii) मध्य-बिंदु M, (iv) M केंद्र से वृत्त, (i) P को कटान बिंदुओं से जोड़िए। कटान बिंदु A पर ∠OAP अर्धवृत्त का कोण है (OP व्यास है), इसलिए 90° — यही स्पर्श रेखा की पहचान है।`,
        `Correct order: (iii) join OP, (ii) midpoint M, (iv) circle with centre M, (i) join P to the intersection points. At an intersection point A, ∠OAP is an angle in a semicircle (OP is the diameter), so it is 90° — exactly what makes PA a tangent.`);
    },
    // statement sahi-galat: number of tangents by position
    (r) => {
      const rad = ri(r, 5, 9);
      return mk("ch11-tangents", "statement", `0, 1, 2 स्पर्श रेखाएँ`,
        `त्रिज्या ${rad} सेमी के वृत्त के लिए तीन बिंदु हैं: P केंद्र से ${rad - 2} सेमी, Q केंद्र से ${rad} सेमी और R केंद्र से ${rad + 3} सेमी दूर। कथन "हर बिंदु से दो स्पर्श रेखाएँ खींची जा सकती हैं" सही है या गलत? हर बिंदु से स्पर्श रेखाओं की संख्या तर्क सहित लिखिए।`,
        `For a circle of radius ${rad} cm there are three points: P is ${rad - 2} cm from the centre, Q is ${rad} cm, and R is ${rad + 3} cm. Is the statement "two tangents can be drawn from every point" true or false? Give the number of tangents from each point with reasoning.`,
        `गलत। P वृत्त के अंदर है (${rad - 2} < ${rad}), इसलिए 0 स्पर्श रेखा। Q वृत्त पर है, इसलिए ठीक 1। R बाहर है (${rad + 3} > ${rad}), इसलिए 2।`,
        `False. P is inside the circle (${rad - 2} < ${rad}), so 0 tangents. Q is on the circle, so exactly 1. R is outside (${rad + 3} > ${rad}), so 2.`);
    },
    // reverse coordinate division: find B
    (r) => {
      const [m, n] = pick(r, [[2, 3], [3, 4], [1, 2], [3, 2]] as const);
      const u = ri(r, 2, 4), a = ri(r, -5, 3), p = a + m * u, b = a + (m + n) * u;
      return mk("ch11-divide", "reverse", `B = ${b}`,
        `संख्या रेखा पर A = ${a} है। बिंदु P = ${p}, रेखाखंड AB को अनुपात ${m}:${n} में बाँटता है (P, A और B के बीच है)। B की स्थिति निकालिए।`,
        `On a number line, A = ${a}. Point P = ${p} divides segment AB in the ratio ${m}:${n} (P is between A and B). Find the position of B.`,
        `AP = ${p} − (${a}) = ${m * u}। अनुपात ${m}:${n} से एक भाग = ${m * u} ÷ ${m} = ${u}, इसलिए PB = ${n * u} और B = ${p} + ${n * u} = ${b}।`,
        `AP = ${p} − (${a}) = ${m * u}. From the ratio ${m}:${n}, one part = ${m * u} ÷ ${m} = ${u}, so PB = ${n * u} and B = ${p} + ${n * u} = ${b}.`);
    },
    // galti-pakdo: external division
    (r) => {
      const [m, n] = pick(r, [[5, 2], [7, 3], [5, 3], [8, 3]] as const);
      const u = ri(r, 2, 4), ab = (m - n) * u, pb = n * u, ap = m * u;
      const [h, e] = nm(r);
      return mk("ch11-divide", "mistake", `PB = ${pb} सेमी`,
        `बिंदु P रेखाखंड AB के बाहर, B की ओर है और AP:PB = ${m}:${n} है। AB = ${ab} सेमी है। ${h} ने PB = (${n}/${m + n}) × ${ab} लिखा। गलती बताइए और सही PB निकालिए।`,
        `Point P lies outside segment AB, on the side of B, with AP:PB = ${m}:${n}. AB = ${ab} cm. ${e} wrote PB = (${n}/${m + n}) × ${ab}. Point out the mistake and find the correct PB.`,
        `P बाहर है, इसलिए AB = AP − PB, योग नहीं। एक भाग = ${ab} ÷ (${m} − ${n}) = ${u} सेमी, PB = ${n} × ${u} = ${pb} सेमी (और AP = ${ap} सेमी, जाँच: ${ap} − ${pb} = ${ab} ✓)।`,
        `P is outside, so AB = AP − PB, not the sum. One part = ${ab} ÷ (${m} − ${n}) = ${u} cm, so PB = ${n} × ${u} = ${pb} cm (and AP = ${ap} cm; check ${ap} − ${pb} = ${ab}).`);
    },
    // pattern: successive bisection
    (r) => {
      const L = pick(r, [64, 96, 80]), k = ri(r, 3, 5);
      return mk("ch11-divide", "pattern", `${2 ** k} टुकड़े, हर टुकड़ा ${fmt(L / 2 ** k)} सेमी`,
        `${L} सेमी के रेखाखंड को पहले 2 बराबर भागों में, फिर हर भाग को फिर 2 बराबर भागों में, इस तरह कुल ${k} बार बाँटा गया। अंत में कितने टुकड़े होंगे और हर टुकड़ा कितना लंबा होगा? पैटर्न सूत्र के साथ लिखिए।`,
        `A segment of ${L} cm is divided into 2 equal parts, then each part again into 2 equal parts, and so on, ${k} times in all. How many pieces will there be at the end and how long is each piece? Write the pattern as a formula.`,
        `हर बार टुकड़े दोगुने होते हैं: ${k} बार में 2^${k} = ${2 ** k} टुकड़े। हर टुकड़ा = ${L} ÷ ${2 ** k} = ${fmt(L / 2 ** k)} सेमी।`,
        `The number of pieces doubles each time: after ${k} rounds there are 2^${k} = ${2 ** k} pieces. Each piece is ${L} ÷ ${2 ** k} = ${fmt(L / 2 ** k)} cm.`);
    },
    // asli-zindagi: map scale division
    (r) => {
      const [m, n] = pick(r, [[3, 2], [5, 3], [7, 3]] as const);
      const u = ri(r, 1, 2), map = (m + n) * u, scale = pick(r, [5, 10, 20]);
      return mk("ch11-divide", "real-life", `${m * u * scale} किमी और ${n * u * scale} किमी`,
        `नक्शे पर दो शहरों के बीच रेखाखंड ${map} सेमी है और पैमाना है 1 सेमी = ${scale} किमी। बीच का एक कस्बा इस रेखाखंड को ${m}:${n} में बाँटता है। कस्बे से दोनों शहरों की असली दूरियाँ निकालिए।`,
        `On a map, the segment between two cities is ${map} cm and the scale is 1 cm = ${scale} km. A town in between divides this segment in the ratio ${m}:${n}. Find the real distances from the town to the two cities.`,
        `नक्शे पर भाग: ${m * u} सेमी और ${n * u} सेमी। असली दूरियाँ: ${m * u} × ${scale} = ${m * u * scale} किमी और ${n * u} × ${scale} = ${n * u * scale} किमी।`,
        `On the map the parts are ${m * u} cm and ${n * u} cm. The real distances are ${m * u} × ${scale} = ${m * u * scale} km and ${n * u} × ${scale} = ${n * u * scale} km.`);
    },
    // kyon-proof: unequal marks counterexample
    (r) => {
      const [a, b] = pick(r, [[2, 3], [3, 5], [2, 5]] as const);
      const u = ri(r, 6, 10), tot = (a + b) * u;
      return mk("ch11-divide", "why-proof", `${a * u} सेमी और ${b * u} सेमी, 1:1 नहीं`,
        `रचना में किरण पर निशान बराबर दूरी पर क्यों लगाए जाते हैं? उदाहरण से समझाइए: यदि किरण पर दो निशान ${a} सेमी और ${b} सेमी की असमान दूरियों पर हों और समांतर रेखा AB = ${tot} सेमी को काटे, तो भाग किस अनुपात में बँटेंगे? क्या यह 1:1 होगा?`,
        `Why are the marks on the ray made at equal distances in the construction? Explain with an example: if two marks on the ray are at unequal distances ${a} cm and ${b} cm, and the parallel line cuts AB = ${tot} cm, in what ratio will AB be divided? Will it be 1:1?`,
        `समांतर रेखा किरण के अनुपात को AB पर उतार देती है, इसलिए AB भी ${a}:${b} में बँटेगा: भाग ${a * u} सेमी और ${b * u} सेमी। यह 1:1 नहीं है — बराबर निशान ही बराबर भाग देते हैं।`,
        `The parallel line transfers the ratio from the ray onto AB, so AB is also divided in the ratio ${a}:${b}: parts ${a * u} cm and ${b * u} cm. This is not 1:1 — only equal marks give equal parts.`);
    },
    // do-concept: chord of contact length
    (r) => {
      const [rad, t, op] = pick(r, [[6, 8, 10], [5, 12, 13], [9, 12, 15], [12, 16, 20]] as const);
      const chord = (2 * rad * t) / op;
      return mk("ch11-tangents", "two-concept", `${fmt(chord)} सेमी`,
        `त्रिज्या ${rad} सेमी, OP = ${op} सेमी है और P से स्पर्श रेखाएँ PA, PB हैं (स्पर्श रेखा की लंबाई ${t} सेमी)। स्पर्श बिंदुओं को जोड़ने वाली जीवा AB की लंबाई निकालिए। संकेत: चतुर्भुज OAPB का क्षेत्रफल दो तरह से लिखिए।`,
        `The radius is ${rad} cm, OP = ${op} cm, and PA, PB are tangents from P (tangent length ${t} cm). Find the length of the chord AB joining the points of contact. Hint: write the area of quadrilateral OAPB in two ways.`,
        `क्षेत्रफल OAPB = 2 × (½ × ${rad} × ${t}) = ${rad * t}। दूसरी तरह = ½ × OP × AB = ½ × ${op} × AB। बराबर रखने पर AB = ${2 * rad * t}/${op} = ${fmt(chord)} सेमी।`,
        `Area of OAPB = 2 × (½ × ${rad} × ${t}) = ${rad * t}. Also it equals ½ × OP × AB = ½ × ${op} × AB. Equating, AB = ${2 * rad * t}/${op} = ${fmt(chord)} cm.`);
    },
    // table/graph padho: division point positions for 1:n
    (r) => {
      const L = pick(r, [60, 120]);
      return mk("ch11-divide", "table-graph", `${L / 6} सेमी`,
        `ग्राफ़/तालिका में ${L} सेमी के रेखाखंड पर A से बिंदु P की दूरी दी है: अनुपात 1:1 पर ${L / 2} सेमी, 1:2 पर ${L / 3} सेमी, 1:3 पर ${L / 4} सेमी। पैटर्न पढ़कर अनुपात 1:5 पर AP निकालिए और पैटर्न का नियम लिखिए।`,
        `A table gives the distance AP from A on a ${L} cm segment: ratio 1:1 gives ${L / 2} cm, 1:2 gives ${L / 3} cm, 1:3 gives ${L / 4} cm. Reading the pattern, find AP for the ratio 1:5 and state the rule of the pattern.`,
        `अनुपात 1:n पर AP = ${L}/(n+1) सेमी है, क्योंकि कुल भाग n+1 होते हैं। 1:5 पर AP = ${L}/6 = ${L / 6} सेमी।`,
        `For the ratio 1:n, AP = ${L}/(n+1) cm, because there are n+1 parts in total. For 1:5, AP = ${L}/6 = ${L / 6} cm.`);
    },
    // statement sahi-galat: tangent meets circle twice / angle with chord
    (r) => {
      const th = pick(r, [35, 40, 55, 65]);
      return mk("ch11-tangents", "statement", `गलत; ∠OAB = ${90 - th}°`,
        `कथन: "स्पर्श रेखा लंबी हो तो वृत्त को दो बिंदुओं पर काट सकती है।" सही या गलत, तर्क दीजिए। साथ ही, A पर स्पर्श रेखा और जीवा AB के बीच कोण ${th}° हो तो ∠OAB निकालिए (O केंद्र)।`,
        `Statement: "If a tangent is long enough, it can cut the circle at two points." True or false? Give reasoning. Also, if the angle between the tangent at A and chord AB is ${th}°, find ∠OAB (O is the centre).`,
        `गलत — स्पर्श रेखा वृत्त को ठीक एक बिंदु पर छूती है, लंबाई से यह नहीं बदलता; दो बिंदुओं पर काटने वाली रेखा छेदक (secant) कहलाती है। त्रिज्या OA स्पर्श रेखा पर लंब है, इसलिए ∠OAB = 90° − ${th}° = ${90 - th}°।`,
        `False — a tangent touches the circle at exactly one point, however long it is drawn; a line cutting at two points is a secant. Radius OA is perpendicular to the tangent, so ∠OAB = 90° − ${th}° = ${90 - th}°.`);
    },
  ],
  // ================= ch12 Areas Related to Circles =================
  ch12: [
    // reverse: arc + sector area -> radius
    (r) => {
      const rad = pick(r, [7, 14, 21]), th = pick(r, [60, 90, 120]);
      const arc = (th / 360) * 2 * PI * rad, area = 0.5 * arc * rad;
      return mk("ch12-sector", "reverse", `${rad} सेमी`,
        `एक त्रिज्यखंड की चाप की लंबाई ${fmt(arc)} सेमी और क्षेत्रफल ${fmt(area)} सेमी² है (π = 22/7)। त्रिज्या उलटी सोच से निकालिए — क्षेत्रफल और चाप का संबंध इस्तेमाल कीजिए, कोण मत निकालिए।`,
        `A sector has arc length ${fmt(arc)} cm and area ${fmt(area)} cm² (π = 22/7). Find the radius by reverse thinking — use the relation between area and arc, without finding the angle.`,
        `त्रिज्यखंड का क्षेत्रफल = ½ × चाप × त्रिज्या, इसलिए त्रिज्या = 2 × क्षेत्रफल ÷ चाप = 2 × ${fmt(area)} ÷ ${fmt(arc)} = ${rad} सेमी।`,
        `Area of a sector = ½ × arc × radius, so radius = 2 × area ÷ arc = 2 × ${fmt(area)} ÷ ${fmt(arc)} = ${rad} cm.`);
    },
    // mistake: diameter used as radius in arc formula
    (r) => {
      const rad = pick(r, [7, 14]), th = pick(r, [90, 60, 120]);
      const arc = (th / 360) * 2 * PI * rad;
      const [h, e] = nm(r);
      return mk("ch12-sector", "mistake", `${fmt(arc)} सेमी`,
        `${h} ने त्रिज्या ${rad} सेमी, कोण ${th}° वाले त्रिज्यखंड की चाप निकालते समय सूत्र में r की जगह व्यास ${2 * rad} रख दिया और चाप ${fmt(2 * arc)} सेमी पाई। गलती का असर कितना गुना है? सही चाप निकालिए (π = 22/7)।`,
        `${e} put the diameter ${2 * rad} in place of r while finding the arc of a sector of radius ${rad} cm and angle ${th}°, getting an arc of ${fmt(2 * arc)} cm. By what factor is the answer wrong? Find the correct arc (π = 22/7).`,
        `चाप = (θ/360°) × 2πr में r त्रिज्या है। व्यास = 2r रखने से उत्तर ठीक 2 गुना बड़ा हो गया। सही चाप = (${th}/360) × 2 × (22/7) × ${rad} = ${fmt(arc)} सेमी।`,
        `In arc = (θ/360°) × 2πr, r is the radius. Putting diameter = 2r makes the answer exactly 2 times too big. Correct arc = (${th}/360) × 2 × (22/7) × ${rad} = ${fmt(arc)} cm.`);
    },
    // pattern: sector area vs angle table
    (r) => {
      const rad = pick(r, [7, 14]);
      const a30 = (30 / 360) * PI * rad * rad;
      return mk("ch12-sector", "pattern", `${fmt(5 * a30)} सेमी²`,
        `त्रिज्या ${rad} सेमी के त्रिज्यखंडों की तालिका है: कोण 30° पर क्षेत्रफल ${fmt(a30)} सेमी², 60° पर ${fmt(2 * a30)} सेमी², 90° पर ${fmt(3 * a30)} सेमी² (π = 22/7)। पैटर्न से 150° वाले त्रिज्यखंड का क्षेत्रफल बताइए और नियम लिखिए।`,
        `A table for sectors of radius ${rad} cm gives: angle 30° area ${fmt(a30)} cm², 60° area ${fmt(2 * a30)} cm², 90° area ${fmt(3 * a30)} cm² (π = 22/7). Using the pattern, give the area for a 150° sector and state the rule.`,
        `त्रिज्या स्थिर हो तो क्षेत्रफल कोण के समानुपाती होता है: हर 30° पर ${fmt(a30)} सेमी² बढ़ता है। 150° = 5 × 30°, इसलिए क्षेत्रफल = 5 × ${fmt(a30)} = ${fmt(5 * a30)} सेमी²।`,
        `With radius fixed, area is proportional to the angle: every 30° adds ${fmt(a30)} cm². 150° = 5 × 30°, so the area is 5 × ${fmt(a30)} = ${fmt(5 * a30)} cm².`);
    },
    // real-life: pizza slice eaten, remaining
    (r) => {
      const rad = pick(r, [14, 21]), th = pick(r, [60, 90, 45]);
      const total = PI * rad * rad, eaten = (th / 360) * total;
      return mk("ch12-sector", "real-life", `${fmt(total - eaten)} सेमी²`,
        `त्रिज्या ${rad} सेमी के गोल पिज़्ज़ा में से ${th}° कोण वाला एक टुकड़ा खा लिया गया। बचा हुआ पिज़्ज़ा कितने क्षेत्रफल का है और यह पूरे पिज़्ज़ा का कौन-सा भाग है? (π = 22/7)`,
        `A slice of angle ${th}° is eaten from a round pizza of radius ${rad} cm. What is the area of the remaining pizza, and what fraction of the whole pizza is it? (π = 22/7)`,
        `पूरा क्षेत्रफल = πr² = ${fmt(total)} सेमी²। खाया गया टुकड़ा = (${th}/360) × ${fmt(total)} = ${fmt(eaten)} सेमी²। बचा = ${fmt(total)} − ${fmt(eaten)} = ${fmt(total - eaten)} सेमी², यानी पूरे का ${frac(360 - th, 360)} भाग।`,
        `Whole area = πr² = ${fmt(total)} cm². The eaten slice = (${th}/360) × ${fmt(total)} = ${fmt(eaten)} cm². Remaining = ${fmt(total)} − ${fmt(eaten)} = ${fmt(total - eaten)} cm², which is ${frac(360 - th, 360)} of the whole.`);
    },
    // why-proof: sector as fraction of circle
    (r) => {
      const [num, den] = pick(r, [[1, 6], [1, 8], [3, 8], [5, 12]] as const);
      const rad = pick(r, [14, 21]);
      const area = (num / den) * PI * rad * rad;
      return mk("ch12-sector", "why-proof", `कोण ${(360 * num) / den}°, क्षेत्रफल ${fmt(area)} सेमी²`,
        `एक त्रिज्यखंड पूरे वृत्त का ${num}/${den} भाग है और त्रिज्या ${rad} सेमी है। उसका केंद्रीय कोण और क्षेत्रफल निकालिए, और कारण लिखिए कि त्रिज्यखंड का सूत्र (θ/360°)πr² क्यों होता है। (π = 22/7)`,
        `A sector is ${num}/${den} of the whole circle and its radius is ${rad} cm. Find its central angle and area, and explain why the sector formula is (θ/360°)πr². (π = 22/7)`,
        `कोण = (${num}/${den}) × 360° = ${(360 * num) / den}°। क्षेत्रफल = (${num}/${den}) × π × ${rad}² = ${fmt(area)} सेमी²। कारण: त्रिज्यखंड वृत्त का उतना ही भाग है जितना कोण पूरे 360° का, इसलिए क्षेत्रफल भी उसी अनुपात में लिया जाता है।`,
        `Angle = (${num}/${den}) × 360° = ${(360 * num) / den}°. Area = (${num}/${den}) × π × ${rad}² = ${fmt(area)} cm². Reason: the sector is the same fraction of the circle as its angle is of 360°, so its area is taken in that same proportion.`);
    },
    // two-concept: segment 60 degrees (sector - equilateral triangle)
    (r) => {
      const rad = pick(r, [7, 14]);
      const sector = (60 / 360) * PI * rad * rad;
      const tri = (1.73 / 4) * rad * rad;
      return mk("ch12-segment", "two-concept", `लगभग ${fmt(sector - tri)} सेमी²`,
        `त्रिज्या ${rad} सेमी के वृत्त में 60° के केंद्रीय कोण वाला लघु वृत्तखंड है। उसका क्षेत्रफल निकालिए (π = 22/7, √3 = 1.73)। यह भी बताइए कि यहाँ त्रिभुज समबाहु क्यों बनता है।`,
        `In a circle of radius ${rad} cm there is a minor segment with central angle 60°. Find its area (π = 22/7, √3 = 1.73). Also state why the triangle here is equilateral.`,
        `दो त्रिज्याएँ और जीवा: जीवा के सामने 60° है और दोनों भुजाएँ त्रिज्या हैं, इसलिए त्रिभुज समबाहु है। वृत्तखंड = त्रिज्यखंड − त्रिभुज = ${fmt(sector)} − (√3/4)${rad}² ≈ ${fmt(sector)} − ${fmt(tri)} = ${fmt(sector - tri)} सेमी²।`,
        `The two radii and the chord form a triangle with two sides equal to the radius and included angle 60°, so it is equilateral. Segment = sector − triangle = ${fmt(sector)} − (√3/4)${rad}² ≈ ${fmt(sector)} − ${fmt(tri)} = ${fmt(sector - tri)} cm².`);
    },
    // estimate: segment with pi approx 3 vs 22/7
    (r) => {
      const rad = pick(r, [14, 21]);
      const exact = (PI * rad * rad) / 4 - (rad * rad) / 2;
      const approx = (3 * rad * rad) / 4 - (rad * rad) / 2;
      return mk("ch12-segment", "estimate", `अंदाज़ा ${fmt(approx)} सेमी², सही ${fmt(exact)} सेमी²`,
        `त्रिज्या ${rad} सेमी, कोण 90° के लघु वृत्तखंड का क्षेत्रफल पहले π ≈ 3 लेकर अंदाज़े से निकालिए, फिर π = 22/7 से सही मान निकालकर अंतर बताइए।`,
        `Estimate the area of a minor segment of radius ${rad} cm and angle 90° taking π ≈ 3, then find the value with π = 22/7 and state the difference.`,
        `वृत्तखंड = ¼πr² − ½r²। π ≈ 3 से: ${fmt((3 * rad * rad) / 4)} − ${fmt((rad * rad) / 2)} = ${fmt(approx)} सेमी²। π = 22/7 से: ${fmt((PI * rad * rad) / 4)} − ${fmt((rad * rad) / 2)} = ${fmt(exact)} सेमी²। अंतर ${fmt(exact - approx)} सेमी² है।`,
        `Segment = ¼πr² − ½r². With π ≈ 3: ${fmt((3 * rad * rad) / 4)} − ${fmt((rad * rad) / 2)} = ${fmt(approx)} cm². With π = 22/7: ${fmt((PI * rad * rad) / 4)} − ${fmt((rad * rad) / 2)} = ${fmt(exact)} cm². The difference is ${fmt(exact - approx)} cm².`);
    },
    // table-graph: sector table missing entry
    (r) => {
      const rad = 7;
      const a = (th: number, rr: number) => (th / 360) * PI * rr * rr;
      return mk("ch12-sector", "table-graph", `${fmt(a(120, 14))} सेमी²`,
        `तालिका पढ़िए (π = 22/7): त्रिज्या 7 सेमी, कोण 60° → क्षेत्रफल ${fmt(a(60, 7))} सेमी²; त्रिज्या 14 सेमी, कोण 60° → ${fmt(a(60, 14))} सेमी²; त्रिज्या 14 सेमी, कोण 120° → ? तालिका के पैटर्न से खाली जगह भरिए और बताइए कि त्रिज्या दोगुनी करने पर क्षेत्रफल कितना गुना हुआ।`,
        `Read the table (π = 22/7): radius 7 cm, angle 60° → area ${fmt(a(60, 7))} cm²; radius 14 cm, angle 60° → ${fmt(a(60, 14))} cm²; radius 14 cm, angle 120° → ? Fill the blank from the pattern and state by what factor the area grew when the radius doubled.`,
        `त्रिज्या दोगुनी → क्षेत्रफल 4 गुना (${fmt(a(60, 7))} से ${fmt(a(60, 14))})। कोण दोगुना → क्षेत्रफल दोगुना, इसलिए खाली जगह = 2 × ${fmt(a(60, 14))} = ${fmt(a(120, 14))} सेमी²।`,
        `Doubling the radius makes the area 4 times (${fmt(a(60, 7))} to ${fmt(a(60, 14))}). Doubling the angle doubles the area, so the blank is 2 × ${fmt(a(60, 14))} = ${fmt(a(120, 14))} cm².`);
    },
    // statement: major segment vs minor
    (r) => {
      const rad = pick(r, [14, 21]);
      const circle = PI * rad * rad, minor = circle / 4 - (rad * rad) / 2;
      const major = circle - minor;
      return mk("ch12-segment", "statement", `गलत; दीर्घ वृत्तखंड ${fmt(major)} सेमी²`,
        `त्रिज्या ${rad} सेमी के वृत्त में 90° का लघु वृत्तखंड है। कथन: "दीर्घ वृत्तखंड का क्षेत्रफल लघु वृत्तखंड का ठीक 3 गुना होगा, क्योंकि कोण 270° है जो 90° का 3 गुना है।" सही या गलत? गणना से तर्क दीजिए (π = 22/7)।`,
        `In a circle of radius ${rad} cm there is a minor segment of 90°. Statement: "The major segment's area will be exactly 3 times the minor segment's, because its angle 270° is 3 times 90°." True or false? Argue with calculation (π = 22/7).`,
        `गलत। कोण का अनुपात त्रिज्यखंडों पर लागू होता है, वृत्तखंडों पर नहीं, क्योंकि त्रिभुज का भाग जुड़ता-घटता है। लघु वृत्तखंड = ${fmt(minor)} सेमी², दीर्घ = वृत्त − लघु = ${fmt(circle)} − ${fmt(minor)} = ${fmt(major)} सेमी², जो 3 गुना (${fmt(3 * minor)}) नहीं है।`,
        `False. The angle ratio applies to sectors, not segments, because the triangular part is subtracted in one and added in the other. Minor segment = ${fmt(minor)} cm², major = circle − minor = ${fmt(circle)} − ${fmt(minor)} = ${fmt(major)} cm², which is not 3 times (${fmt(3 * minor)}).`);
    },
    // reverse: annulus area + inner radius -> width
    (r) => {
      const inner = pick(r, [14, 21, 28]), w = pick(r, [7, 14]);
      const outer = inner + w, area = PI * (outer * outer - inner * inner);
      return mk("ch12-combination", "reverse", `बाहरी त्रिज्या ${outer} मी, चौड़ाई ${w} मी`,
        `एक गोल पार्क की त्रिज्या ${inner} मी है। उसके चारों ओर बने रास्ते का क्षेत्रफल ${fmt(area)} मी² है (π = 22/7)। उलटी सोच से रास्ते की बाहरी त्रिज्या और चौड़ाई निकालिए।`,
        `A circular park has radius ${inner} m. The path around it has area ${fmt(area)} m² (π = 22/7). By reverse thinking, find the outer radius and the width of the path.`,
        `रास्ता = π(R² − r²), इसलिए R² = r² + क्षेत्रफल/π = ${inner * inner} + ${fmt(area / PI)} = ${outer * outer}, R = ${outer} मी। चौड़ाई = ${outer} − ${inner} = ${w} मी।`,
        `Path area = π(R² − r²), so R² = r² + area/π = ${inner * inner} + ${fmt(area / PI)} = ${outer * outer}, giving R = ${outer} m. Width = ${outer} − ${inner} = ${w} m.`);
    },
    // mistake: four quarter circles
    (r) => {
      const rad = pick(r, [7, 14]);
      const side = 2 * rad, shaded = PI * rad * rad;
      const [h, e] = nm(r);
      return mk("ch12-combination", "mistake", `छायांकित ${fmt(shaded)} सेमी²`,
        `भुजा ${side} सेमी के वर्ग के चारों कोनों पर त्रिज्या ${rad} सेमी के चार चतुर्थांश वृत्त छायांकित हैं। ${h} ने छायांकित क्षेत्रफल 4 × π × ${rad}² = ${fmt(4 * shaded)} सेमी² लिखा। गलती पकड़िए और सही छायांकित तथा अछायांकित क्षेत्रफल निकालिए (π = 22/7)।`,
        `Four quarter-circles of radius ${rad} cm at the corners of a square of side ${side} cm are shaded. ${e} wrote the shaded area as 4 × π × ${rad}² = ${fmt(4 * shaded)} cm². Spot the mistake and find the correct shaded and unshaded areas (π = 22/7).`,
        `हर आकृति पूरा वृत्त नहीं, चतुर्थांश है। चार चतुर्थांश मिलकर एक पूरा वृत्त बनाते हैं: छायांकित = π × ${rad}² = ${fmt(shaded)} सेमी²। अछायांकित = वर्ग − छायांकित = ${side * side} − ${fmt(shaded)} = ${fmt(side * side - shaded)} सेमी²।`,
        `Each shape is a quarter-circle, not a full circle. Four quarters make one full circle: shaded = π × ${rad}² = ${fmt(shaded)} cm². Unshaded = square − shaded = ${side * side} − ${fmt(shaded)} = ${fmt(side * side - shaded)} cm².`);
    },
    // pattern: concentric circles area ratios
    (r) => {
      const rad = pick(r, [7, 14]);
      const ring = PI * (9 * rad * rad - 4 * rad * rad);
      return mk("ch12-combination", "pattern", `अनुपात 1:4:9, वलय ${fmt(ring)} सेमी²`,
        `तीन संकेंद्रीय वृत्तों की त्रिज्याएँ ${rad}, ${2 * rad} और ${3 * rad} सेमी हैं। उनके क्षेत्रफलों का अनुपात पैटर्न से लिखिए। फिर ${2 * rad} और ${3 * rad} त्रिज्या वाले वृत्तों के बीच के वलय का क्षेत्रफल निकालिए (π = 22/7)।`,
        `Three concentric circles have radii ${rad}, ${2 * rad} and ${3 * rad} cm. Write the ratio of their areas from the pattern. Then find the area of the ring between the circles of radii ${2 * rad} and ${3 * rad} cm (π = 22/7).`,
        `क्षेत्रफल त्रिज्या के वर्ग के अनुपात में होते हैं: 1²:2²:3² = 1:4:9। वलय = π(${3 * rad}² − ${2 * rad}²) = 5π × ${rad}² = ${fmt(ring)} सेमी²।`,
        `Areas are in the ratio of the squares of radii: 1²:2²:3² = 1:4:9. The ring area = π(${3 * rad}² − ${2 * rad}²) = 5π × ${rad}² = ${fmt(ring)} cm².`);
    },
    // real-life: path paving cost
    (r) => {
      const rad = pick(r, [21, 28]), w = pick(r, [3.5, 7]);
      const area = PI * ((rad + w) ** 2 - rad * rad), rate = pick(r, [10, 20, 25]);
      return mk("ch12-combination", "real-life", `₹${fmt(area * rate)}`,
        `त्रिज्या ${rad} मी के गोल मैदान के चारों ओर ${fmt(w)} मी चौड़ा रास्ता बनाना है। फ़र्श का खर्च ₹${rate} प्रति मी² है। कुल खर्च निकालिए (π = 22/7)।`,
        `A path ${fmt(w)} m wide is to be built around a circular ground of radius ${rad} m. Paving costs ₹${rate} per m². Find the total cost (π = 22/7).`,
        `रास्ते का क्षेत्रफल = π[(${rad + w})² − ${rad}²] = ${fmt(area)} मी²। खर्च = ${fmt(area)} × ${rate} = ₹${fmt(area * rate)}।`,
        `Path area = π[(${rad + w})² − ${rad}²] = ${fmt(area)} m². Cost = ${fmt(area)} × ${rate} = ₹${fmt(area * rate)}.`);
    },
    // why-proof: arc fraction -> angle
    (r) => {
      const rad = pick(r, [14, 21]), den = pick(r, [4, 5, 6, 8]);
      const circ = 2 * PI * rad, arc = circ / den;
      return mk("ch12-sector", "why-proof", `कोण ${360 / den}°`,
        `त्रिज्या ${rad} सेमी के वृत्त की एक चाप की लंबाई ${fmt(arc)} सेमी है (π = 22/7)। केंद्रीय कोण निकालिए और कारण लिखिए कि चाप का अनुपात ही कोण का अनुपात क्यों होता है।`,
        `An arc of a circle of radius ${rad} cm has length ${fmt(arc)} cm (π = 22/7). Find the central angle and explain why the ratio of the arc equals the ratio of the angle.`,
        `परिधि = 2πr = ${fmt(circ)} सेमी। चाप परिधि का ${fmt(arc)}/${fmt(circ)} = 1/${den} भाग है, इसलिए कोण भी 360° का 1/${den} भाग = ${360 / den}° है। चाप की लंबाई कोण के समानुपाती होती है, इसलिए अनुपात बराबर रहते हैं।`,
        `Circumference = 2πr = ${fmt(circ)} cm. The arc is ${fmt(arc)}/${fmt(circ)} = 1/${den} of the circumference, so the angle is 1/${den} of 360°, i.e. ${360 / den}°. Arc length is proportional to the angle, so the ratios are equal.`);
    },
    // two-concept: rectangle + semicircle area and perimeter
    (r) => {
      const b = pick(r, [14, 28]), l = pick(r, [20, 30, 40]);
      const area = l * b + 0.5 * PI * (b / 2) ** 2;
      const per = 2 * l + b + PI * (b / 2);
      return mk("ch12-combination", "two-concept", `क्षेत्रफल ${fmt(area)} सेमी², परिमाप ${fmt(per)} सेमी`,
        `एक आकृति ${l} सेमी × ${b} सेमी के आयत के ऊपर, चौड़ाई वाली भुजा पर बना अर्धवृत्त जोड़कर बनी है। आकृति का क्षेत्रफल और परिमाप दोनों निकालिए (π = 22/7)। परिमाप में कौन-सी भुजा नहीं गिनी जाएगी, यह भी लिखिए।`,
        `A figure is made by joining a semicircle on the width side of a ${l} cm × ${b} cm rectangle. Find both the area and the perimeter of the figure (π = 22/7). Also state which side is not counted in the perimeter.`,
        `क्षेत्रफल = आयत + अर्धवृत्त = ${l * b} + ½π(${b / 2})² = ${fmt(area)} सेमी²। परिमाप = ${l} + ${l} + ${b} + π(${b / 2}) = ${fmt(per)} सेमी। बीच वाली साझा भुजा (व्यास) बाहरी सीमा नहीं है, इसलिए परिमाप में नहीं गिनी जाएगी।`,
        `Area = rectangle + semicircle = ${l * b} + ½π(${b / 2})² = ${fmt(area)} cm². Perimeter = ${l} + ${l} + ${b} + π(${b / 2}) = ${fmt(per)} cm. The shared side (the diameter) is not part of the outer boundary, so it is not counted in the perimeter.`);
    },
    // estimate: circumference pi approx 3 error
    (r) => {
      const rad = pick(r, [35, 70, 14]);
      const exact = 2 * PI * rad, approx = 6 * rad;
      return mk("ch12-sector", "estimate", `अंदाज़ा ${approx} सेमी, सही ${fmt(exact)} सेमी, कमी ${fmt(exact - approx)} सेमी`,
        `त्रिज्या ${rad} सेमी के पहिए की परिधि का अंदाज़ा π ≈ 3 से लगाइए, फिर π = 22/7 से सही मान निकालिए। अंदाज़ा कितना कम रह गया और यह कमी क्यों आई?`,
        `Estimate the circumference of a wheel of radius ${rad} cm using π ≈ 3, then find the value with π = 22/7. How much short is the estimate, and why?`,
        `अंदाज़ा = 2 × 3 × ${rad} = ${approx} सेमी। सही = 2 × (22/7) × ${rad} = ${fmt(exact)} सेमी। कमी ${fmt(exact - approx)} सेमी है, क्योंकि π का असली मान 3 से बड़ा (लगभग 3.14) है।`,
        `Estimate = 2 × 3 × ${rad} = ${approx} cm. Correct value = 2 × (22/7) × ${rad} = ${fmt(exact)} cm. The estimate is ${fmt(exact - approx)} cm short because the true value of π is greater than 3 (about 3.14).`);
    },
    // table-graph: minute hand angle/area table
    (r) => {
      const rad = pick(r, [7, 14]), mins = pick(r, [20, 25, 40]);
      const th = 6 * mins, area = (th / 360) * PI * rad * rad;
      return mk("ch12-sector", "table-graph", `कोण ${th}°, क्षेत्रफल ${fmt(area)} सेमी²`,
        `घड़ी की मिनट की सुई ${rad} सेमी लंबी है। तालिका: 10 मिनट में सुई 60°, 15 मिनट में 90° घूमती है। पैटर्न पढ़कर बताइए कि ${mins} मिनट में सुई कितना कोण घूमेगी और कितना क्षेत्रफल तय करेगी (π = 22/7)।`,
        `The minute hand of a clock is ${rad} cm long. A table shows: in 10 minutes it turns 60°, in 15 minutes 90°. Reading the pattern, state the angle turned in ${mins} minutes and the area swept (π = 22/7).`,
        `सुई हर मिनट 6° घूमती है, इसलिए ${mins} मिनट में कोण = ${mins} × 6° = ${th}°। क्षेत्रफल = (${th}/360) × π × ${rad}² = ${fmt(area)} सेमी²।`,
        `The hand turns 6° per minute, so in ${mins} minutes the angle is ${mins} × 6° = ${th}°. Area swept = (${th}/360) × π × ${rad}² = ${fmt(area)} cm².`);
    },
    // statement: major sector formula still works
    (r) => {
      const rad = pick(r, [14, 21]);
      const major = (270 / 360) * PI * rad * rad, minor = (90 / 360) * PI * rad * rad;
      return mk("ch12-sector", "statement", `गलत; दीर्घ त्रिज्यखंड ${fmt(major)} सेमी²`,
        `कथन: "त्रिज्यखंड का सूत्र (θ/360°)πr² सिर्फ़ θ < 180° के लिए है; 270° वाले दीर्घ त्रिज्यखंड पर यह नहीं लगेगा।" त्रिज्या ${rad} सेमी लेकर गणना से सही या गलत बताइए (π = 22/7)।`,
        `Statement: "The sector formula (θ/360°)πr² works only for θ < 180°; it will not apply to a major sector of 270°." Taking radius ${rad} cm, decide true or false with calculation (π = 22/7).`,
        `गलत। सूत्र हर कोण पर काम करता है: 270° का क्षेत्रफल = (270/360)π(${rad})² = ${fmt(major)} सेमी²। जाँच: 90° का ${fmt(minor)} + 270° का ${fmt(major)} = ${fmt(minor + major)} = पूरे वृत्त का क्षेत्रफल ✓।`,
        `False. The formula works for every angle: area for 270° = (270/360)π(${rad})² = ${fmt(major)} cm². Check: 90° part ${fmt(minor)} + 270° part ${fmt(major)} = ${fmt(minor + major)} = area of the whole circle. ✓`);
    },
    // reverse: chord + distance from centre -> radius, sagitta
    (r) => {
      const [half, dist, rad] = pick(r, [[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]] as const);
      return mk("ch12-segment", "reverse", `त्रिज्या ${rad} सेमी, वृत्तखंड की ऊँचाई ${rad - dist} सेमी`,
        `एक जीवा की लंबाई ${2 * half} सेमी है और केंद्र से जीवा की दूरी ${dist} सेमी है। उलटी सोच (पाइथागोरस) से वृत्त की त्रिज्या और लघु वृत्तखंड की ऊँचाई (जीवा से चाप तक की सबसे बड़ी दूरी) निकालिए।`,
        `A chord is ${2 * half} cm long and its distance from the centre is ${dist} cm. By reverse thinking (Pythagoras), find the radius of the circle and the height of the minor segment (the greatest distance from the chord to the arc).`,
        `केंद्र से जीवा पर लंब जीवा को समद्विभाजित करता है, इसलिए आधा भाग ${half} सेमी। त्रिज्या = √(${half}² + ${dist}²) = ${rad} सेमी। वृत्तखंड की ऊँचाई = त्रिज्या − दूरी = ${rad} − ${dist} = ${rad - dist} सेमी।`,
        `The perpendicular from the centre bisects the chord, so half the chord is ${half} cm. Radius = √(${half}² + ${dist}²) = ${rad} cm. Segment height = radius − distance = ${rad} − ${dist} = ${rad - dist} cm.`);
    },
    // mistake: segment = sector + triangle
    (r) => {
      const rad = pick(r, [14, 21]);
      const sector = (PI * rad * rad) / 4, tri = (rad * rad) / 2;
      const [h, e] = nm(r);
      return mk("ch12-segment", "mistake", `${fmt(sector - tri)} सेमी²`,
        `त्रिज्या ${rad} सेमी, कोण 90° के लघु वृत्तखंड के लिए ${h} ने क्षेत्रफल = त्रिज्यखंड + त्रिभुज = ${fmt(sector)} + ${fmt(tri)} = ${fmt(sector + tri)} सेमी² लिखा। आकृति की सोच से गलती समझाइए और सही क्षेत्रफल निकालिए (π = 22/7)।`,
        `For a minor segment of radius ${rad} cm and angle 90°, ${e} wrote area = sector + triangle = ${fmt(sector)} + ${fmt(tri)} = ${fmt(sector + tri)} cm². Explain the mistake by thinking about the figure and find the correct area (π = 22/7).`,
        `लघु वृत्तखंड त्रिज्यखंड के अंदर का वह भाग है जो त्रिभुज के बाहर रहता है, इसलिए त्रिभुज घटेगा, जुड़ेगा नहीं। सही क्षेत्रफल = ${fmt(sector)} − ${fmt(tri)} = ${fmt(sector - tri)} सेमी²।`,
        `The minor segment is the part of the sector that lies outside the triangle, so the triangle is subtracted, not added. Correct area = ${fmt(sector)} − ${fmt(tri)} = ${fmt(sector - tri)} cm².`);
    },
    // pattern: splitting diameter into semicircles
    (r) => {
      const D = 28, big = 0.5 * PI * (D / 2) ** 2;
      return mk("ch12-combination", "pattern", `${fmt(big / 4)} सेमी²`,
        `व्यास ${D} सेमी के अर्धवृत्त का क्षेत्रफल ${fmt(big)} सेमी² है (π = 22/7)। व्यास को 2 बराबर भागों में बाँटकर बने दो छोटे अर्धवृत्तों का कुल क्षेत्रफल ${fmt(big / 2)} सेमी² और 3 भागों में बाँटने पर कुल ${fmt(big / 3)} सेमी² मिलता है। पैटर्न से 4 भागों में बाँटने पर कुल क्षेत्रफल बताइए और नियम लिखिए।`,
        `A semicircle of diameter ${D} cm has area ${fmt(big)} cm² (π = 22/7). Splitting the diameter into 2 equal parts, the two small semicircles together have area ${fmt(big / 2)} cm²; splitting into 3 parts, the total is ${fmt(big / 3)} cm². Using the pattern, give the total area for 4 parts and state the rule.`,
        `n भागों में हर अर्धवृत्त की त्रिज्या 1/n गुना होती है, क्षेत्रफल 1/n² गुना, और n अर्धवृत्तों का कुल = बड़े का 1/n। 4 भागों पर कुल = ${fmt(big)}/4 = ${fmt(big / 4)} सेमी²।`,
        `With n parts, each semicircle has radius 1/n times, area 1/n² times, and n of them total 1/n of the big one. For 4 parts the total is ${fmt(big)}/4 = ${fmt(big / 4)} cm².`);
    },
    // real-life: sprinkler sector + arc fence
    (r) => {
      const rad = pick(r, [14, 21]), th = pick(r, [90, 120, 60]);
      const area = (th / 360) * PI * rad * rad, arc = (th / 360) * 2 * PI * rad;
      return mk("ch12-sector", "real-life", `क्षेत्रफल ${fmt(area)} मी², चाप ${fmt(arc)} मी`,
        `एक फव्वारा ${rad} मी दूर तक पानी फेंकता है और ${th}° के कोण में घूमता है। गीला होने वाला क्षेत्रफल और उस क्षेत्र की घुमावदार सीमा (चाप) की लंबाई निकालिए (π = 22/7)।`,
        `A sprinkler throws water up to ${rad} m and rotates through an angle of ${th}°. Find the area that gets wet and the length of the curved boundary (arc) of that region (π = 22/7).`,
        `गीला क्षेत्र एक त्रिज्यखंड है: क्षेत्रफल = (${th}/360) × π × ${rad}² = ${fmt(area)} मी²। चाप = (${th}/360) × 2π × ${rad} = ${fmt(arc)} मी।`,
        `The wet region is a sector: area = (${th}/360) × π × ${rad}² = ${fmt(area)} m². Arc = (${th}/360) × 2π × ${rad} = ${fmt(arc)} m.`);
    },
    // why-proof: minor + major segment = circle (120 degrees)
    (r) => {
      const rad = pick(r, [14, 21]);
      const sector = (120 / 360) * PI * rad * rad;
      const tri = (1.73 / 4) * rad * rad;
      const minor = sector - tri, circle = PI * rad * rad;
      return mk("ch12-segment", "why-proof", `लघु ≈ ${fmt(minor)} सेमी², दीर्घ ≈ ${fmt(circle - minor)} सेमी²`,
        `त्रिज्या ${rad} सेमी की एक जीवा वृत्त को 120° वाले लघु वृत्तखंड और दीर्घ वृत्तखंड में बाँटती है। दोनों के क्षेत्रफल निकालिए (π = 22/7, √3 = 1.73) और दिखाइए कि उनका योग पूरे वृत्त के क्षेत्रफल के बराबर है। यह हमेशा क्यों सच होगा?`,
        `A chord of a circle of radius ${rad} cm divides it into a minor segment of 120° and a major segment. Find both areas (π = 22/7, √3 = 1.73) and show their sum equals the area of the whole circle. Why will this always be true?`,
        `लघु वृत्तखंड = त्रिज्यखंड − त्रिभुज = ${fmt(sector)} − ${fmt(tri)} ≈ ${fmt(minor)} सेमी²। दीर्घ = वृत्त − लघु = ${fmt(circle)} − ${fmt(minor)} ≈ ${fmt(circle - minor)} सेमी²। योग = ${fmt(circle)} सेमी² = वृत्त का क्षेत्रफल, क्योंकि दोनों वृत्तखंड मिलकर पूरा वृत्त बनाते हैं, कोई भाग दो बार नहीं आता।`,
        `Minor segment = sector − triangle = ${fmt(sector)} − ${fmt(tri)} ≈ ${fmt(minor)} cm². Major = circle − minor = ${fmt(circle)} − ${fmt(minor)} ≈ ${fmt(circle - minor)} cm². The sum is ${fmt(circle)} cm², the area of the circle, because the two segments together make the whole circle with no overlap.`);
    },
    // two-concept: rectangle with two circles, shaded outside
    (r) => {
      const rad = pick(r, [7, 14]);
      const rect = 4 * rad * 2 * rad, circles = 2 * PI * rad * rad;
      return mk("ch12-combination", "two-concept", `${fmt(rect - circles)} सेमी²`,
        `${4 * rad} सेमी × ${2 * rad} सेमी के आयत के अंदर त्रिज्या ${rad} सेमी के दो वृत्त एक-दूसरे को और भुजाओं को छूते हुए बने हैं। वृत्तों के बाहर का छायांकित क्षेत्रफल निकालिए (π = 22/7)।`,
        `Inside a ${4 * rad} cm × ${2 * rad} cm rectangle, two circles of radius ${rad} cm touch each other and the sides. Find the shaded area outside the circles (π = 22/7).`,
        `छायांकित = आयत − दो वृत्त = ${rect} − 2 × π × ${rad}² = ${rect} − ${fmt(circles)} = ${fmt(rect - circles)} सेमी²।`,
        `Shaded = rectangle − two circles = ${rect} − 2 × π × ${rad}² = ${rect} − ${fmt(circles)} = ${fmt(rect - circles)} cm².`);
    },
    // estimate/graph: sector area-angle graph slope -> radius
    (r) => {
      const rad = pick(r, [14, 21]);
      const a90 = (90 / 360) * PI * rad * rad;
      return mk("ch12-sector", "estimate", `त्रिज्या लगभग ${rad} सेमी`,
        `किसी त्रिज्यखंड के लिए कोण–क्षेत्रफल ग्राफ़ पर बिंदु हैं: 90° पर ${fmt(a90)} सेमी² और 180° पर ${fmt(2 * a90)} सेमी²। ग्राफ़ पढ़कर अंदाज़ा लगाइए कि 360° (पूरा वृत्त) पर क्षेत्रफल कितना होगा और त्रिज्या लगभग कितनी है (π = 22/7)।`,
        `On an angle–area graph for a sector, the points are: 90° → ${fmt(a90)} cm² and 180° → ${fmt(2 * a90)} cm². Reading the graph, estimate the area at 360° (the whole circle) and the approximate radius (π = 22/7).`,
        `क्षेत्रफल कोण के समानुपाती है, इसलिए 360° पर क्षेत्रफल = 4 × ${fmt(a90)} = ${fmt(4 * a90)} सेमी²। πr² = ${fmt(4 * a90)} से r² = ${fmt(4 * a90)} × 7/22 = ${rad * rad}, इसलिए r ≈ ${rad} सेमी।`,
        `Area is proportional to angle, so at 360° the area is 4 × ${fmt(a90)} = ${fmt(4 * a90)} cm². From πr² = ${fmt(4 * a90)}, r² = ${fmt(4 * a90)} × 7/22 = ${rad * rad}, so r ≈ ${rad} cm.`);
    },
    // statement: doubling radius doubles sector area?
    (r) => {
      const rad = pick(r, [7, 14]), th = pick(r, [60, 90]);
      const a1 = (th / 360) * PI * rad * rad, a2 = (th / 360) * PI * (2 * rad) ** 2;
      return mk("ch12-sector", "statement", `गलत; 4 गुना, ${fmt(a2)} सेमी²`,
        `कथन: "त्रिज्यखंड की त्रिज्या दोगुनी करने से क्षेत्रफल भी दोगुना हो जाता है।" कोण ${th}°, त्रिज्या ${rad} सेमी से शुरू करके गणना से सही या गलत बताइए (π = 22/7)।`,
        `Statement: "Doubling the radius of a sector doubles its area." Starting with angle ${th}° and radius ${rad} cm, decide true or false with calculation (π = 22/7).`,
        `गलत। क्षेत्रफल में r² आता है, इसलिए त्रिज्या दोगुनी → क्षेत्रफल 4 गुना। पहले ${fmt(a1)} सेमी², त्रिज्या ${2 * rad} सेमी पर ${fmt(a2)} सेमी² = 4 × ${fmt(a1)}।`,
        `False. The area contains r², so doubling the radius makes the area 4 times. It goes from ${fmt(a1)} cm² to ${fmt(a2)} cm² at radius ${2 * rad} cm, which is 4 × ${fmt(a1)}.`);
    },
  ],
  // ================= ch13 Surface Areas and Volumes =================
  ch13: [
    // reverse: cylinder + hemisphere volume -> cylinder height
    (r) => {
      const rad = pick(r, [3, 6]), h = ri(r, 5, 12);
      const volPi = rad * rad * h + (2 / 3) * rad ** 3;
      return mk("ch13-combination", "reverse", `${h} सेमी`,
        `एक ठोस बेलन के ऊपर उसी त्रिज्या का अर्धगोला रखकर बना है। त्रिज्या ${rad} सेमी है और कुल आयतन ${fmt(volPi)}π सेमी³ है। उलटी सोच से बेलन की ऊँचाई निकालिए।`,
        `A solid is made of a cylinder with a hemisphere of the same radius on top. The radius is ${rad} cm and the total volume is ${fmt(volPi)}π cm³. By reverse thinking, find the height of the cylinder.`,
        `अर्धगोले का आयतन = (2/3)π(${rad})³ = ${fmt((2 / 3) * rad ** 3)}π। बेलन का आयतन = ${fmt(volPi)}π − ${fmt((2 / 3) * rad ** 3)}π = ${rad * rad * h}π = π(${rad})²h, इसलिए h = ${h} सेमी।`,
        `Hemisphere volume = (2/3)π(${rad})³ = ${fmt((2 / 3) * rad ** 3)}π. Cylinder volume = ${fmt(volPi)}π − ${fmt((2 / 3) * rad ** 3)}π = ${rad * rad * h}π = π(${rad})²h, so h = ${h} cm.`);
    },
    // mistake: adding full TSAs of joined solids
    (r) => {
      const rad = 7, h = pick(r, [10, 14, 20]);
      const correct = 2 * PI * rad * h + 2 * PI * rad * rad + PI * rad * rad;
      const wrong = (2 * PI * rad * h + 2 * PI * rad * rad) + 3 * PI * rad * rad;
      const [hn, en] = nm(r);
      return mk("ch13-combination", "mistake", `${fmt(correct)} सेमी²`,
        `त्रिज्या ${rad} सेमी, ऊँचाई ${h} सेमी के बेलन पर उसी त्रिज्या का अर्धगोला रखा है। ${hn} ने कुल पृष्ठीय क्षेत्रफल = बेलन का पूरा TSA + अर्धगोले का पूरा TSA = ${fmt(wrong)} सेमी² लिखा। गलती समझाइए और सही क्षेत्रफल निकालिए (π = 22/7, नीचे का आधार भी गिनिए)।`,
        `A hemisphere of radius ${rad} cm sits on a cylinder of radius ${rad} cm and height ${h} cm. ${en} wrote total surface area = full TSA of cylinder + full TSA of hemisphere = ${fmt(wrong)} cm². Explain the mistake and find the correct area (π = 22/7, count the bottom base too).`,
        `जुड़ा हुआ वृत्ताकार भाग बाहर से दिखता ही नहीं, इसलिए वह दोनों में गिनना गलत है। सही क्षेत्रफल = बेलन का वक्र पृष्ठ + अर्धगोले का वक्र पृष्ठ + नीचे का आधार = 2π(${rad})(${h}) + 2π(${rad})² + π(${rad})² = ${fmt(correct)} सेमी²।`,
        `The joined circular face is not exposed at all, so counting it in both solids is wrong. Correct area = CSA of cylinder + CSA of hemisphere + bottom base = 2π(${rad})(${h}) + 2π(${rad})² + π(${rad})² = ${fmt(correct)} cm².`);
    },
    // pattern: sphere volume scaling
    (r) => {
      const rad = pick(r, [2, 3]);
      const v = (x: number) => (4 / 3) * x ** 3;
      return mk("ch13-conversion", "pattern", `${fmt(v(4 * rad))}π सेमी³, 64 गुना`,
        `गोले के आयतन की तालिका (π के गुणांक में): त्रिज्या ${rad} सेमी → ${fmt(v(rad))}π, त्रिज्या ${2 * rad} सेमी → ${fmt(v(2 * rad))}π, त्रिज्या ${3 * rad} सेमी → ${fmt(v(3 * rad))}π सेमी³। पैटर्न से त्रिज्या ${4 * rad} सेमी के गोले का आयतन बताइए और बताइए कि यह पहले गोले का कितना गुना है।`,
        `A table of sphere volumes (as multiples of π): radius ${rad} cm → ${fmt(v(rad))}π, radius ${2 * rad} cm → ${fmt(v(2 * rad))}π, radius ${3 * rad} cm → ${fmt(v(3 * rad))}π cm³. Using the pattern, give the volume for radius ${4 * rad} cm and how many times the first sphere it is.`,
        `आयतन त्रिज्या के घन के अनुपात में बढ़ता है: 1³:2³:3³:4³ = 1:8:27:64। त्रिज्या ${4 * rad} पर आयतन = 64 × ${fmt(v(rad))}π = ${fmt(v(4 * rad))}π सेमी³, पहले का 64 गुना।`,
        `Volume grows in the ratio of the cubes of radii: 1³:2³:3³:4³ = 1:8:27:64. For radius ${4 * rad} the volume is 64 × ${fmt(v(rad))}π = ${fmt(v(4 * rad))}π cm³, 64 times the first.`);
    },
    // real-life: tent canvas cylinder + cone
    (r) => {
      const rad = pick(r, [7, 14]), h = pick(r, [3, 5, 10]), slant = pick(r, [10, 15, 25]);
      const area = 2 * PI * rad * h + PI * rad * slant;
      return mk("ch13-combination", "real-life", `${fmt(area)} मी²`,
        `एक तंबू नीचे बेलनाकार (त्रिज्या ${rad} मी, ऊँचाई ${h} मी) और ऊपर शंक्वाकार (तिर्यक ऊँचाई ${slant} मी) है। फ़र्श छोड़कर तंबू बनाने में कितना कपड़ा लगेगा? (π = 22/7)`,
        `A tent is cylindrical at the bottom (radius ${rad} m, height ${h} m) and conical on top (slant height ${slant} m). How much canvas is needed to make the tent, excluding the floor? (π = 22/7)`,
        `कपड़ा = बेलन का वक्र पृष्ठ + शंकु का वक्र पृष्ठ = 2π(${rad})(${h}) + π(${rad})(${slant}) = ${fmt(2 * PI * rad * h)} + ${fmt(PI * rad * slant)} = ${fmt(area)} मी²। फ़र्श और जुड़ा वृत्त नहीं गिना गया।`,
        `Canvas = CSA of cylinder + CSA of cone = 2π(${rad})(${h}) + π(${rad})(${slant}) = ${fmt(2 * PI * rad * h)} + ${fmt(PI * rad * slant)} = ${fmt(area)} m². The floor and the joined circle are not counted.`);
    },
    // why-proof: melting keeps volume, surface area grows
    (r) => {
      const R = pick(r, [6, 10, 14]);
      const small = R / 2;
      return mk("ch13-conversion", "why-proof", `आयतन वही, पृष्ठीय क्षेत्रफल 2 गुना`,
        `त्रिज्या ${R} सेमी के गोले को पिघलाकर त्रिज्या ${small} सेमी के छोटे गोले बनाए गए। कितने छोटे गोले बनेंगे? कुल पृष्ठीय क्षेत्रफल पहले से कितना गुना होगा? कारण लिखिए कि आयतन वही रहते हुए क्षेत्रफल क्यों बदल गया।`,
        `A sphere of radius ${R} cm is melted into small spheres of radius ${small} cm. How many small spheres are formed? By what factor does the total surface area change? Explain why the area changes while the volume stays the same.`,
        `संख्या = (${R}/${small})³ = 8। पहले क्षेत्रफल = 4π(${R})² = ${4 * R * R}π। अब कुल = 8 × 4π(${small})² = ${8 * 4 * small * small}π, यानी 2 गुना। पिघलने पर पदार्थ (आयतन) वही रहता है, पर नई सतहें बन जाती हैं, इसलिए क्षेत्रफल बढ़ जाता है।`,
        `Number = (${R}/${small})³ = 8. Original area = 4π(${R})² = ${4 * R * R}π. Now total = 8 × 4π(${small})² = ${8 * 4 * small * small}π, i.e. 2 times. On melting the material (volume) stays the same, but new surfaces are created, so the area increases.`);
    },
    // two-concept: cone on hemisphere, height + volume
    (r) => {
      const rad = pick(r, [3, 6]), h = ri(r, 4, 10);
      const volPi = (1 / 3) * rad * rad * h + (2 / 3) * rad ** 3;
      return mk("ch13-combination", "two-concept", `ऊँचाई ${h + rad} सेमी, आयतन ${fmt(volPi)}π सेमी³`,
        `त्रिज्या ${rad} सेमी के अर्धगोले पर उसी आधार का शंकु रखा है, शंकु की ऊँचाई ${h} सेमी है। बने ठोस की कुल ऊँचाई और कुल आयतन निकालिए।`,
        `A cone of height ${h} cm stands on a hemisphere of radius ${rad} cm with the same base. Find the total height and total volume of the solid.`,
        `कुल ऊँचाई = शंकु की ऊँचाई + त्रिज्या = ${h} + ${rad} = ${h + rad} सेमी। आयतन = (1/3)π(${rad})²(${h}) + (2/3)π(${rad})³ = ${fmt((1 / 3) * rad * rad * h)}π + ${fmt((2 / 3) * rad ** 3)}π = ${fmt(volPi)}π सेमी³।`,
        `Total height = cone height + radius = ${h} + ${rad} = ${h + rad} cm. Volume = (1/3)π(${rad})²(${h}) + (2/3)π(${rad})³ = ${fmt((1 / 3) * rad * rad * h)}π + ${fmt((2 / 3) * rad ** 3)}π = ${fmt(volPi)}π cm³.`);
    },
    // estimate: tank capacity in litres
    (r) => {
      const rad = pick(r, [0.7, 1.4]), h = pick(r, [1, 2, 2.5]);
      const vol = PI * rad * rad * h, litres = vol * 1000;
      return mk("ch13-combination", "estimate", `लगभग ${fmt(litres)} लीटर`,
        `एक बेलनाकार टंकी की त्रिज्या ${fmt(rad)} मी और ऊँचाई ${fmt(h)} मी है। अंदाज़ा लगाइए कि उसमें लगभग कितने लीटर पानी आएगा (π = 22/7, 1 मी³ = 1000 लीटर)।`,
        `A cylindrical tank has radius ${fmt(rad)} m and height ${fmt(h)} m. Estimate about how many litres of water it holds (π = 22/7, 1 m³ = 1000 litres).`,
        `आयतन = πr²h = (22/7) × ${fmt(rad)}² × ${fmt(h)} ≈ ${fmt(vol)} मी³। लीटर में = ${fmt(vol)} × 1000 ≈ ${fmt(litres)} लीटर।`,
        `Volume = πr²h = (22/7) × ${fmt(rad)}² × ${fmt(h)} ≈ ${fmt(vol)} m³. In litres this is ${fmt(vol)} × 1000 ≈ ${fmt(litres)} litres.`);
    },
    // table-graph: cylinder volume vs height
    (r) => {
      const rad = pick(r, [7, 14]);
      const per = PI * rad * rad;
      const h = pick(r, [5, 8, 12]);
      return mk("ch13-combination", "table-graph", `${fmt(per * h)} सेमी³`,
        `त्रिज्या ${rad} सेमी के बेलन की तालिका है: ऊँचाई 1 सेमी → आयतन ${fmt(per)} सेमी³, ऊँचाई 2 सेमी → ${fmt(2 * per)} सेमी³, ऊँचाई 3 सेमी → ${fmt(3 * per)} सेमी³ (π = 22/7)। तालिका पढ़कर ऊँचाई ${h} सेमी का आयतन बताइए और नियम लिखिए।`,
        `A table for a cylinder of radius ${rad} cm gives: height 1 cm → volume ${fmt(per)} cm³, height 2 cm → ${fmt(2 * per)} cm³, height 3 cm → ${fmt(3 * per)} cm³ (π = 22/7). Reading the table, give the volume for height ${h} cm and state the rule.`,
        `त्रिज्या स्थिर हो तो आयतन ऊँचाई के समानुपाती है; हर 1 सेमी ऊँचाई पर ${fmt(per)} सेमी³ (आधार का क्षेत्रफल) जुड़ता है। ऊँचाई ${h} सेमी पर आयतन = ${h} × ${fmt(per)} = ${fmt(per * h)} सेमी³।`,
        `With radius fixed, volume is proportional to height; each 1 cm of height adds ${fmt(per)} cm³ (the base area). For height ${h} cm the volume is ${h} × ${fmt(per)} = ${fmt(per * h)} cm³.`);
    },
    // statement: cone vs cylinder same base height volume
    (r) => {
      const rad = pick(r, [3, 6]), h = ri(r, 6, 12);
      const cyl = rad * rad * h, cone = cyl / 3;
      return mk("ch13-combination", "statement", `गलत; शंकु ${fmt(cone)}π, बेलन ${fmt(cyl)}π सेमी³`,
        `कथन: "एक ही आधार (त्रिज्या ${rad} सेमी) और एक ही ऊँचाई (${h} सेमी) वाले शंकु और बेलन का आयतन बराबर होता है, क्योंकि आधार और ऊँचाई दोनों बराबर हैं।" गणना से सही या गलत बताइए।`,
        `Statement: "A cone and a cylinder with the same base (radius ${rad} cm) and same height (${h} cm) have equal volumes, because base and height are both equal." Decide true or false with calculation.`,
        `गलत। बेलन का आयतन = π(${rad})²(${h}) = ${fmt(cyl)}π सेमी³, शंकु का = (1/3)π(${rad})²(${h}) = ${fmt(cone)}π सेमी³। शंकु बेलन का ठीक एक-तिहाई है — आकार का गुणांक भी मायने रखता है।`,
        `False. Cylinder volume = π(${rad})²(${h}) = ${fmt(cyl)}π cm³, cone volume = (1/3)π(${rad})²(${h}) = ${fmt(cone)}π cm³. The cone is exactly one-third of the cylinder — the shape's coefficient also matters.`);
    },
    // reverse: sphere melted into cones, count
    (r) => {
      const [R, rad, h] = pick(r, [[6, 3, 8], [6, 4, 9], [9, 3, 12], [12, 6, 8]] as const);
      const count = (4 * R ** 3) / (rad * rad * h);
      return mk("ch13-conversion", "reverse", `${fmt(count)} शंकु`,
        `त्रिज्या ${R} सेमी के गोले को पिघलाकर आधार त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी के शंकु बनाए गए। कितने शंकु बनेंगे? आयतन बराबर रखकर उलटी सोच से निकालिए।`,
        `A sphere of radius ${R} cm is melted into cones of base radius ${rad} cm and height ${h} cm. How many cones are formed? Find it by reverse thinking, keeping the volume equal.`,
        `गोले का आयतन = (4/3)π(${R})³ = ${fmt((4 / 3) * R ** 3)}π। एक शंकु = (1/3)π(${rad})²(${h}) = ${fmt((rad * rad * h) / 3)}π। संख्या = ${fmt((4 / 3) * R ** 3)} ÷ ${fmt((rad * rad * h) / 3)} = ${fmt(count)}।`,
        `Sphere volume = (4/3)π(${R})³ = ${fmt((4 / 3) * R ** 3)}π. One cone = (1/3)π(${rad})²(${h}) = ${fmt((rad * rad * h) / 3)}π. Number = ${fmt((4 / 3) * R ** 3)} ÷ ${fmt((rad * rad * h) / 3)} = ${fmt(count)}.`);
    },
    // mistake: dividing radii instead of volumes
    (r) => {
      const k = pick(r, [3, 4, 5]), small = pick(r, [2, 3]);
      const big = k * small;
      const [hn, en] = nm(r);
      return mk("ch13-conversion", "mistake", `${k ** 3} गोले`,
        `त्रिज्या ${big} सेमी के गोले से त्रिज्या ${small} सेमी के कितने गोले बनेंगे? ${hn} ने ${big} ÷ ${small} = ${k} लिख दिया। गलती समझाइए और सही संख्या निकालिए।`,
        `How many spheres of radius ${small} cm can be made from a sphere of radius ${big} cm? ${en} wrote ${big} ÷ ${small} = ${k}. Explain the mistake and find the correct number.`,
        `त्रिज्याएँ नहीं, आयतन बँटते हैं और आयतन में त्रिज्या का घन आता है। संख्या = (${big}/${small})³ = ${k}³ = ${k ** 3} गोले।`,
        `Volumes divide, not radii, and volume involves the cube of the radius. Number = (${big}/${small})³ = ${k}³ = ${k ** 3} spheres.`);
    },
    // pattern: stacking equal cylinders
    (r) => {
      const rad = pick(r, [7, 14]), h = pick(r, [2, 5]);
      const one = PI * rad * rad * h, n = ri(r, 5, 9);
      return mk("ch13-combination", "pattern", `${fmt(n * one)} सेमी³`,
        `त्रिज्या ${rad} सेमी, ऊँचाई ${h} सेमी के एक बेलन का आयतन ${fmt(one)} सेमी³ है (π = 22/7)। ऐसे बेलन एक के ऊपर एक रखने पर 2 का आयतन ${fmt(2 * one)}, 3 का ${fmt(3 * one)} सेमी³ होता है। पैटर्न से ${n} बेलनों का कुल आयतन और कुल ऊँचाई बताइए।`,
        `One cylinder of radius ${rad} cm and height ${h} cm has volume ${fmt(one)} cm³ (π = 22/7). Stacking such cylinders, 2 have volume ${fmt(2 * one)} and 3 have ${fmt(3 * one)} cm³. Using the pattern, give the total volume and total height of ${n} cylinders.`,
        `आयतन हर बेलन पर ${fmt(one)} सेमी³ बढ़ता है, इसलिए ${n} बेलनों का आयतन = ${n} × ${fmt(one)} = ${fmt(n * one)} सेमी³। कुल ऊँचाई = ${n} × ${h} = ${n * h} सेमी।`,
        `The volume increases by ${fmt(one)} cm³ per cylinder, so ${n} cylinders have volume ${n} × ${fmt(one)} = ${fmt(n * one)} cm³. Total height = ${n} × ${h} = ${n * h} cm.`);
    },
    // real-life: ice cream cone + hemisphere
    (r) => {
      const rad = pick(r, [3, 6]), h = ri(r, 6, 12);
      const volPi = (1 / 3) * rad * rad * h + (2 / 3) * rad ** 3;
      return mk("ch13-combination", "real-life", `${fmt(volPi)}π सेमी³`,
        `आइसक्रीम का कोन शंकु आकार का है (आधार त्रिज्या ${rad} सेमी, ऊँचाई ${h} सेमी) और ऊपर उसी त्रिज्या का अर्धगोला आइसक्रीम है। कुल आइसक्रीम का आयतन निकालिए।`,
        `An ice-cream cone is conical (base radius ${rad} cm, height ${h} cm) with a hemisphere of ice cream of the same radius on top. Find the total volume of ice cream.`,
        `कुल आयतन = शंकु + अर्धगोला = (1/3)π(${rad})²(${h}) + (2/3)π(${rad})³ = ${fmt((1 / 3) * rad * rad * h)}π + ${fmt((2 / 3) * rad ** 3)}π = ${fmt(volPi)}π सेमी³।`,
        `Total volume = cone + hemisphere = (1/3)π(${rad})²(${h}) + (2/3)π(${rad})³ = ${fmt((1 / 3) * rad * rad * h)}π + ${fmt((2 / 3) * rad ** 3)}π = ${fmt(volPi)}π cm³.`);
    },
    // why-proof: hollow pipe volume as difference
    (r) => {
      const inner = pick(r, [3, 5, 7]), thick = pick(r, [1, 2]), L = pick(r, [10, 20]);
      const outer = inner + thick;
      const volPi = (outer * outer - inner * inner) * L;
      return mk("ch13-combination", "why-proof", `${fmt(volPi)}π सेमी³`,
        `एक खोखले बेलनाकार पाइप की अंदर की त्रिज्या ${inner} सेमी, दीवार की मोटाई ${thick} सेमी और लंबाई ${L} सेमी है। धातु का आयतन निकालिए और कारण लिखिए कि सूत्र π(R² − r²)L क्यों होता है।`,
        `A hollow cylindrical pipe has inner radius ${inner} cm, wall thickness ${thick} cm and length ${L} cm. Find the volume of metal and explain why the formula is π(R² − r²)L.`,
        `बाहरी त्रिज्या R = ${inner} + ${thick} = ${outer} सेमी। धातु = बाहरी बेलन − अंदर का खाली बेलन = π(${outer})²(${L}) − π(${inner})²(${L}) = π(${outer * outer} − ${inner * inner})(${L}) = ${fmt(volPi)}π सेमी³। घटाव इसलिए, क्योंकि बीच का भाग खाली है, धातु नहीं।`,
        `Outer radius R = ${inner} + ${thick} = ${outer} cm. Metal = outer cylinder − inner empty cylinder = π(${outer})²(${L}) − π(${inner})²(${L}) = π(${outer * outer} − ${inner * inner})(${L}) = ${fmt(volPi)}π cm³. The subtraction is because the middle part is hollow, not metal.`);
    },
    // two-concept: cuboid + half cylinder shed
    (r) => {
      const b = pick(r, [14, 28]), l = pick(r, [20, 30]), h = pick(r, [5, 10]);
      const vol = l * b * h + 0.5 * PI * (b / 2) ** 2 * l;
      return mk("ch13-combination", "two-concept", `${fmt(vol)} मी³`,
        `एक गोदाम नीचे घनाभ आकार का है (${l} मी लंबा, ${b} मी चौड़ा, ${h} मी ऊँचा) और छत अर्धबेलन आकार की है जिसका व्यास चौड़ाई के बराबर है। गोदाम का कुल आयतन निकालिए (π = 22/7)।`,
        `A shed is a cuboid at the bottom (${l} m long, ${b} m wide, ${h} m high) with a half-cylinder roof whose diameter equals the width. Find the total volume of the shed (π = 22/7).`,
        `आयतन = घनाभ + अर्धबेलन = ${l}×${b}×${h} + ½π(${b / 2})²(${l}) = ${l * b * h} + ${fmt(0.5 * PI * (b / 2) ** 2 * l)} = ${fmt(vol)} मी³।`,
        `Volume = cuboid + half-cylinder = ${l}×${b}×${h} + ½π(${b / 2})²(${l}) = ${l * b * h} + ${fmt(0.5 * PI * (b / 2) ** 2 * l)} = ${fmt(vol)} m³.`);
    },
    // estimate: sphere volume between bounds
    (r) => {
      const rad = pick(r, [7, 10, 14]);
      const lo = (4 / 3) * 3 * rad ** 3, hi = (4 / 3) * 3.2 * rad ** 3;
      const exact = (4 / 3) * PI * rad ** 3;
      return mk("ch13-conversion", "estimate", `${fmt(lo)} और ${fmt(hi)} सेमी³ के बीच, लगभग ${fmt(exact)} सेमी³`,
        `त्रिज्या ${rad} सेमी के गोले का आयतन बिना सही π लिए अंदाज़े से दो सीमाओं के बीच बताइए: π को 3 से बड़ा और 3.2 से छोटा मानकर। फिर π = 22/7 से मान निकालकर जाँचिए कि वह सीमाओं के अंदर है।`,
        `Estimate the volume of a sphere of radius ${rad} cm between two bounds, taking π greater than 3 and less than 3.2. Then compute with π = 22/7 and check it lies inside the bounds.`,
        `आयतन = (4/3)π(${rad})³। π = 3 पर ${fmt(lo)} और π = 3.2 पर ${fmt(hi)} सेमी³, इसलिए आयतन इनके बीच है। π = 22/7 से आयतन ≈ ${fmt(exact)} सेमी³, जो सच में सीमाओं के अंदर है ✓।`,
        `Volume = (4/3)π(${rad})³. With π = 3 it is ${fmt(lo)} and with π = 3.2 it is ${fmt(hi)} cm³, so the volume lies between these. With π = 22/7 the volume is about ${fmt(exact)} cm³, indeed inside the bounds. ✓`);
    },
    // table-graph: small spheres count table
    (r) => {
      const k = pick(r, [5, 6]);
      return mk("ch13-conversion", "table-graph", `${k ** 3} गोले`,
        `तालिका पढ़िए: बड़े गोले की त्रिज्या छोटे की 2 गुनी हो तो 8 छोटे गोले, 3 गुनी हो तो 27, 4 गुनी हो तो 64 बनते हैं। पैटर्न से बताइए कि त्रिज्या ${k} गुनी होने पर कितने छोटे गोले बनेंगे, और नियम लिखिए।`,
        `Read the table: if the big sphere's radius is 2 times the small one's, 8 small spheres form; 3 times gives 27; 4 times gives 64. Using the pattern, how many form when the radius is ${k} times? State the rule.`,
        `संख्या त्रिज्या-अनुपात का घन होती है: 2³ = 8, 3³ = 27, 4³ = 64। इसलिए ${k} गुनी त्रिज्या पर ${k}³ = ${k ** 3} छोटे गोले बनेंगे।`,
        `The number is the cube of the radius ratio: 2³ = 8, 3³ = 27, 4³ = 64. So for ${k} times the radius, ${k}³ = ${k ** 3} small spheres form.`);
    },
    // statement: doubling cone height vs radius
    (r) => {
      const rad = pick(r, [3, 6]), h = ri(r, 5, 10);
      const v = (1 / 3) * rad * rad * h;
      return mk("ch13-combination", "statement", `गलत; ऊँचाई दोगुनी → 2 गुना, त्रिज्या दोगुनी → 4 गुना`,
        `कथन: "शंकु की ऊँचाई दोगुनी करो या त्रिज्या दोगुनी करो, आयतन दोनों में एक जैसा बढ़ेगा।" त्रिज्या ${rad} सेमी, ऊँचाई ${h} सेमी का शंकु लेकर गणना से सही या गलत बताइए।`,
        `Statement: "Whether you double a cone's height or double its radius, the volume increases by the same factor." Taking a cone of radius ${rad} cm and height ${h} cm, decide true or false with calculation.`,
        `गलत। मूल आयतन = ${fmt(v)}π सेमी³। ऊँचाई दोगुनी → आयतन 2 गुना (${fmt(2 * v)}π), क्योंकि h एक बार आता है। त्रिज्या दोगुनी → आयतन 4 गुना (${fmt(4 * v)}π), क्योंकि r² आता है।`,
        `False. Original volume = ${fmt(v)}π cm³. Doubling the height doubles the volume (${fmt(2 * v)}π), because h appears once. Doubling the radius makes it 4 times (${fmt(4 * v)}π), because r² appears.`);
    },
    // reverse: hollow pipe metal volume -> length
    (r) => {
      const inner = pick(r, [3, 5]), outer = inner + pick(r, [1, 2]);
      const L = pick(r, [10, 15, 20]);
      const volPi = (outer * outer - inner * inner) * L;
      return mk("ch13-combination", "reverse", `${L} सेमी`,
        `एक खोखले पाइप की बाहरी त्रिज्या ${outer} सेमी, अंदर की त्रिज्या ${inner} सेमी है और धातु का आयतन ${fmt(volPi)}π सेमी³ है। उलटी सोच से पाइप की लंबाई निकालिए।`,
        `A hollow pipe has outer radius ${outer} cm, inner radius ${inner} cm, and the metal volume is ${fmt(volPi)}π cm³. By reverse thinking, find the length of the pipe.`,
        `धातु का आयतन = π(R² − r²)L = π(${outer * outer} − ${inner * inner})L = ${outer * outer - inner * inner}πL। ${outer * outer - inner * inner}πL = ${fmt(volPi)}π से L = ${fmt(volPi)} ÷ ${outer * outer - inner * inner} = ${L} सेमी।`,
        `Metal volume = π(R² − r²)L = π(${outer * outer} − ${inner * inner})L = ${outer * outer - inner * inner}πL. From ${outer * outer - inner * inner}πL = ${fmt(volPi)}π, L = ${fmt(volPi)} ÷ ${outer * outer - inner * inner} = ${L} cm.`);
    },
    // mistake: open cylinder includes top lid
    (r) => {
      const rad = 7, h = pick(r, [10, 20, 14]);
      const correct = 2 * PI * rad * h + PI * rad * rad;
      const wrong = 2 * PI * rad * h + 2 * PI * rad * rad;
      const [hn, en] = nm(r);
      return mk("ch13-combination", "mistake", `${fmt(correct)} सेमी²`,
        `ऊपर से खुली बेलनाकार बाल्टी की त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी है। ${hn} ने धातु का क्षेत्रफल पूरे TSA के सूत्र से ${fmt(wrong)} सेमी² निकाला। गलती बताइए और सही क्षेत्रफल निकालिए (π = 22/7)।`,
        `An open-topped cylindrical bucket has radius ${rad} cm and height ${h} cm. ${en} found the metal area using the full TSA formula as ${fmt(wrong)} cm². Point out the mistake and find the correct area (π = 22/7).`,
        `बाल्टी ऊपर से खुली है, इसलिए ऊपर का वृत्त है ही नहीं — TSA का एक आधार ज़्यादा गिन लिया गया। सही क्षेत्रफल = वक्र पृष्ठ + नीचे का आधार = 2π(${rad})(${h}) + π(${rad})² = ${fmt(correct)} सेमी²।`,
        `The bucket is open at the top, so there is no top circle — the TSA formula counted one base too many. Correct area = CSA + bottom base = 2π(${rad})(${h}) + π(${rad})² = ${fmt(correct)} cm².`);
    },
    // pattern: cone volume vs height linear
    (r) => {
      const rad = pick(r, [3, 6]);
      const per = (1 / 3) * rad * rad, h = ri(r, 7, 12);
      return mk("ch13-combination", "pattern", `${fmt(per * h)}π सेमी³`,
        `आधार त्रिज्या ${rad} सेमी के शंकु की तालिका है: ऊँचाई 3 सेमी → आयतन ${fmt(per * 3)}π, ऊँचाई 6 सेमी → ${fmt(per * 6)}π सेमी³। पैटर्न से ऊँचाई ${h} सेमी के शंकु का आयतन बताइए।`,
        `A table for a cone of base radius ${rad} cm gives: height 3 cm → volume ${fmt(per * 3)}π, height 6 cm → ${fmt(per * 6)}π cm³. Using the pattern, give the volume for height ${h} cm.`,
        `त्रिज्या स्थिर हो तो आयतन ऊँचाई के समानुपाती है; हर 1 सेमी ऊँचाई पर ${fmt(per)}π सेमी³। ऊँचाई ${h} सेमी पर आयतन = ${h} × ${fmt(per)}π = ${fmt(per * h)}π सेमी³।`,
        `With radius fixed, volume is proportional to height; each 1 cm of height adds ${fmt(per)}π cm³. For height ${h} cm the volume is ${h} × ${fmt(per)}π = ${fmt(per * h)}π cm³.`);
    },
    // real-life: well earth embankment
    (r) => {
      const rad = 7, outer = 14, depth = pick(r, [6, 9, 12]);
      const vol = PI * rad * rad * depth;
      const ringArea = PI * (outer * outer - rad * rad);
      const height = vol / ringArea;
      return mk("ch13-conversion", "real-life", `${fmt(height)} मी`,
        `त्रिज्या ${rad} मी का कुआँ ${depth} मी गहरा खोदा गया। निकली मिट्टी कुएँ के चारों ओर ${outer} मी बाहरी त्रिज्या वाले वलय पर बराबर फैलाई गई। मिट्टी की परत की ऊँचाई निकालिए (π = 22/7)।`,
        `A well of radius ${rad} m is dug ${depth} m deep. The earth taken out is spread evenly on a ring around the well with outer radius ${outer} m. Find the height of the earth layer (π = 22/7).`,
        `मिट्टी का आयतन = π(${rad})²(${depth}) = ${fmt(vol)} मी³। वलय का क्षेत्रफल = π(${outer}² − ${rad}²) = ${fmt(ringArea)} मी²। ऊँचाई = आयतन ÷ क्षेत्रफल = ${fmt(vol)} ÷ ${fmt(ringArea)} = ${fmt(height)} मी।`,
        `Volume of earth = π(${rad})²(${depth}) = ${fmt(vol)} m³. Ring area = π(${outer}² − ${rad}²) = ${fmt(ringArea)} m². Height = volume ÷ area = ${fmt(vol)} ÷ ${fmt(ringArea)} = ${fmt(height)} m.`);
    },
    // why-proof: joined face excluded cone+cylinder SA
    (r) => {
      const rad = 7, h = pick(r, [10, 14]), slant = pick(r, [15, 25]);
      const sa = 2 * PI * rad * h + PI * rad * slant + PI * rad * rad;
      return mk("ch13-combination", "why-proof", `${fmt(sa)} सेमी²`,
        `त्रिज्या ${rad} सेमी, ऊँचाई ${h} सेमी के बेलन पर तिर्यक ऊँचाई ${slant} सेमी का शंकु रखा है। कुल पृष्ठीय क्षेत्रफल निकालिए (π = 22/7, नीचे का आधार गिनिए) और कारण लिखिए कि जुड़ा वृत्त क्षेत्रफल में क्यों नहीं आता।`,
        `A cone of slant height ${slant} cm stands on a cylinder of radius ${rad} cm and height ${h} cm. Find the total surface area (π = 22/7, count the bottom base) and explain why the joined circle does not appear in the area.`,
        `क्षेत्रफल = बेलन का वक्र पृष्ठ + शंकु का वक्र पृष्ठ + आधार = 2π(${rad})(${h}) + π(${rad})(${slant}) + π(${rad})² = ${fmt(sa)} सेमी²। जुड़ा वृत्त ठोस के अंदर है, बाहर की सतह नहीं, इसलिए नहीं गिना जाता।`,
        `Area = CSA of cylinder + CSA of cone + base = 2π(${rad})(${h}) + π(${rad})(${slant}) + π(${rad})² = ${fmt(sa)} cm². The joined circle is inside the solid, not part of the outer surface, so it is not counted.`);
    },
    // two-concept: cylinder melted into sphere radius
    (r) => {
      const [rc, h, R] = pick(r, [[6, 8, 6], [3, 16, 6], [6, 1, 3], [12, 2, 6]] as const);
      return mk("ch13-conversion", "two-concept", `त्रिज्या ${R} सेमी`,
        `आधार त्रिज्या ${rc} सेमी और ऊँचाई ${h} सेमी के ठोस बेलन को पिघलाकर एक गोला बनाया गया। गोले की त्रिज्या निकालिए।`,
        `A solid cylinder of base radius ${rc} cm and height ${h} cm is melted into a sphere. Find the radius of the sphere.`,
        `आयतन बराबर: (4/3)πR³ = π(${rc})²(${h}) = ${rc * rc * h}π। इसलिए R³ = ${rc * rc * h} × 3/4 = ${R ** 3}, R = ${R} सेमी।`,
        `Volumes are equal: (4/3)πR³ = π(${rc})²(${h}) = ${rc * rc * h}π. Hence R³ = ${rc * rc * h} × 3/4 = ${R ** 3}, so R = ${R} cm.`);
    },
    // estimate/graph: volume-height graph slope -> radius
    (r) => {
      const rad = pick(r, [7, 14]);
      const per = PI * rad * rad;
      return mk("ch13-combination", "estimate", `त्रिज्या लगभग ${rad} सेमी`,
        `एक बेलन के ऊँचाई–आयतन ग्राफ़ पर बिंदु हैं: ऊँचाई 2 सेमी पर आयतन ${fmt(2 * per)} सेमी³, ऊँचाई 4 सेमी पर ${fmt(4 * per)} सेमी³ (π = 22/7)। ग्राफ़ पढ़कर आधार का क्षेत्रफल और त्रिज्या का अंदाज़ा लगाइए।`,
        `On a height–volume graph for a cylinder, the points are: height 2 cm → volume ${fmt(2 * per)} cm³, height 4 cm → ${fmt(4 * per)} cm³ (π = 22/7). Reading the graph, estimate the base area and the radius.`,
        `हर 1 सेमी ऊँचाई पर आयतन ${fmt(per)} सेमी³ बढ़ता है, यही आधार का क्षेत्रफल है: πr² = ${fmt(per)}। r² = ${fmt(per)} × 7/22 = ${rad * rad}, इसलिए r ≈ ${rad} सेमी।`,
        `Each 1 cm of height adds ${fmt(per)} cm³ of volume, which is the base area: πr² = ${fmt(per)}. Then r² = ${fmt(per)} × 7/22 = ${rad * rad}, so r ≈ ${rad} cm.`);
    },
    // statement: volume additive, surface area not (two cubes)
    (r) => {
      const a = pick(r, [4, 5, 10]);
      return mk("ch13-combination", "statement", `गलत; आयतन ${2 * a ** 3} सेमी³, क्षेत्रफल ${10 * a * a} सेमी²`,
        `कथन: "दो ठोस जोड़ने पर आयतन भी जुड़ता है और पृष्ठीय क्षेत्रफल भी जुड़ता है।" भुजा ${a} सेमी के दो घन फलक से फलक जोड़कर गणना से सही या गलत बताइए।`,
        `Statement: "When two solids are joined, both the volume and the surface area add up." Test this by joining two cubes of side ${a} cm face to face, with calculation.`,
        `गलत। आयतन जुड़ता है: 2 × ${a}³ = ${2 * a ** 3} सेमी³। पर क्षेत्रफल: अलग-अलग कुल 2 × 6 × ${a}² = ${12 * a * a} सेमी², जुड़ने पर दो फलक छिप जाते हैं, इसलिए क्षेत्रफल = ${12 * a * a} − 2 × ${a * a} = ${10 * a * a} सेमी²।`,
        `False. Volume adds: 2 × ${a}³ = ${2 * a ** 3} cm³. But surface area: separately the total is 2 × 6 × ${a}² = ${12 * a * a} cm²; on joining, two faces are hidden, so the area is ${12 * a * a} − 2 × ${a * a} = ${10 * a * a} cm².`);
    },
  ],
  // ================= ch14 Statistics =================
  ch14: [
    // reverse mean: missing observation
    (r) => {
      const n = pick(r, [5, 6, 8, 10]);
      const mean = ri(r, 20, 60), missing = ri(r, 10, 80);
      const sumKnown = n * mean - missing;
      return mk("ch14-mean", "reverse", `${missing}`,
        `${n} संख्याओं का माध्य ${mean} है। उनमें से ${n - 1} संख्याओं का योग ${sumKnown} है। उलटी सोच से बची हुई संख्या निकालिए।`,
        `The mean of ${n} numbers is ${mean}. The sum of ${n - 1} of them is ${sumKnown}. By reverse thinking, find the remaining number.`,
        `कुल योग = माध्य × संख्या = ${mean} × ${n} = ${n * mean}। बची संख्या = ${n * mean} − ${sumKnown} = ${missing}।`,
        `Total sum = mean × count = ${mean} × ${n} = ${n * mean}. Remaining number = ${n * mean} − ${sumKnown} = ${missing}.`);
    },
    // mistake: lower limits instead of class marks
    (r) => {
      const f = pick(r, [[4, 6, 10], [5, 8, 7], [3, 9, 8], [6, 10, 4]] as const);
      const N = f[0] + f[1] + f[2];
      const wrong = (0 * f[0] + 10 * f[1] + 20 * f[2]) / N;
      const correct = (5 * f[0] + 15 * f[1] + 25 * f[2]) / N;
      const [hn, en] = nm(r);
      return mk("ch14-mean", "mistake", `सही माध्य ${fmt(correct)}`,
        `वर्ग 0–10, 10–20, 20–30 की बारंबारताएँ क्रमशः ${f[0]}, ${f[1]}, ${f[2]} हैं। ${hn} ने वर्ग चिह्नों की जगह निचली सीमाएँ 0, 10, 20 लेकर माध्य ${fmt(wrong)} निकाला। गलती समझाइए और सही माध्य निकालिए।`,
        `Classes 0–10, 10–20, 20–30 have frequencies ${f[0]}, ${f[1]}, ${f[2]} respectively. ${en} took the lower limits 0, 10, 20 instead of class marks and got mean ${fmt(wrong)}. Explain the mistake and find the correct mean.`,
        `हर वर्ग के आँकड़ों का प्रतिनिधि वर्ग चिह्न (मध्य मान) 5, 15, 25 है, निचली सीमा नहीं। सही माध्य = (5×${f[0]} + 15×${f[1]} + 25×${f[2]}) ÷ ${N} = ${fmt(correct)}। निचली सीमा लेने से माध्य ठीक 5 कम आ गया।`,
        `Each class is represented by its class mark (midpoint) 5, 15, 25, not its lower limit. Correct mean = (5×${f[0]} + 15×${f[1]} + 25×${f[2]}) ÷ ${N} = ${fmt(correct)}. Using lower limits made the mean exactly 5 too small.`);
    },
    // pattern: AP data, mean = median = middle term
    (r) => {
      const a = ri(r, 3, 12), d = ri(r, 2, 6);
      const terms = [0, 1, 2, 3, 4, 5, 6].map((i) => a + i * d);
      return mk("ch14-mean", "pattern", `माध्य = माध्यिका = ${terms[3]}`,
        `आँकड़े हैं: ${terms.join(", ")}। बिना पूरा योग किए पैटर्न से माध्य और माध्यिका बताइए। पैटर्न क्यों काम करता है, यह भी लिखिए।`,
        `The data are: ${terms.join(", ")}. Without adding everything, use the pattern to give the mean and the median. Also explain why the pattern works.`,
        `आँकड़े समान अंतर ${d} से बढ़ रहे हैं, इसलिए बीच वाला पद ${terms[3]} ही माध्यिका है। जोड़े (${terms[0]}, ${terms[6]}), (${terms[1]}, ${terms[5]}), (${terms[2]}, ${terms[4]}) का औसत भी ${terms[3]} है, इसलिए माध्य भी ${terms[3]} है।`,
        `The data increase by the same difference ${d}, so the middle term ${terms[3]} is the median. The pairs (${terms[0]}, ${terms[6]}), (${terms[1]}, ${terms[5]}), (${terms[2]}, ${terms[4]}) also average to ${terms[3]}, so the mean is also ${terms[3]}.`);
    },
    // real-life: marks needed in next test for target average
    (r) => {
      const n = pick(r, [4, 5]), avg = pick(r, [60, 65, 70]);
      const target = avg + pick(r, [2, 3, 4]);
      const need = target * (n + 1) - avg * n;
      const [hn, en] = nm(r);
      return mk("ch14-mean", "real-life", `${need} अंक`,
        `${hn} के ${n} टेस्टों का औसत ${avg} अंक है। अगले टेस्ट के बाद कुल ${n + 1} टेस्टों का औसत ${target} करना है। अगले टेस्ट में कितने अंक चाहिए? क्या यह संभव है, यह भी बताइए (पूर्णांक 100)।`,
        `${en}'s average in ${n} tests is ${avg} marks. After the next test, the average of all ${n + 1} tests must become ${target}. How many marks are needed in the next test? Also state whether this is possible (full marks 100).`,
        `अभी का योग = ${n} × ${avg} = ${n * avg}। चाहिए कुल योग = ${n + 1} × ${target} = ${target * (n + 1)}। अगले टेस्ट में चाहिए ${target * (n + 1)} − ${n * avg} = ${need} अंक, जो 100 से ${need <= 100 ? "कम है, इसलिए संभव है" : "ज़्यादा है, इसलिए संभव नहीं"}।`,
        `Current total = ${n} × ${avg} = ${n * avg}. Required total = ${n + 1} × ${target} = ${target * (n + 1)}. Marks needed in the next test = ${target * (n + 1)} − ${n * avg} = ${need}, which is ${need <= 100 ? "within 100, so it is possible" : "more than 100, so it is not possible"}.`);
    },
    // why-proof: assumed mean choice does not change mean
    (r) => {
      const A = pick(r, [25, 35, 45]);
      const devs = pick(r, [[-10, -5, 0, 5, 15], [-15, -5, 5, 10, 10], [-10, 0, 5, 5, 10]] as const);
      const data = devs.map((x) => A + x);
      const sumDev = devs.reduce((s: number, x: number) => s + x, 0);
      const mean = A + sumDev / devs.length;
      return mk("ch14-mean", "why-proof", `माध्य ${fmt(mean)}`,
        `आँकड़े ${data.join(", ")} का माध्य कल्पित माध्य ${A} लेकर निकालिए। फिर समझाइए कि कल्पित माध्य कुछ और लेने पर भी उत्तर वही क्यों आएगा।`,
        `Find the mean of the data ${data.join(", ")} taking assumed mean ${A}. Then explain why taking a different assumed mean would still give the same answer.`,
        `विचलन: ${devs.join(", ")}, योग = ${sumDev}। माध्य = ${A} + ${sumDev}/${devs.length} = ${fmt(mean)}। कल्पित माध्य बदलने पर हर विचलन उतना ही उल्टी दिशा में बदलता है, इसलिए A + (विचलनों का औसत) हमेशा वही रहता है — कल्पित माध्य सिर्फ़ गणना आसान करता है।`,
        `Deviations: ${devs.join(", ")}, sum = ${sumDev}. Mean = ${A} + ${sumDev}/${devs.length} = ${fmt(mean)}. If the assumed mean changes, every deviation changes by the opposite amount, so A + (average of deviations) always stays the same — the assumed mean only makes calculation easier.`);
    },
    // two-concept: mean vs median in skewed data
    (r) => {
      const base = pick(r, [[10, 12, 14, 16, 18], [20, 22, 24, 26, 28], [5, 7, 9, 11, 13]] as const);
      const big = base[4] + pick(r, [50, 70, 90]);
      const data = [...base, big];
      const mean = data.reduce((s, x) => s + x, 0) / data.length;
      const median = (data[2] + data[3]) / 2;
      return mk("ch14-median", "two-concept", `माध्य ${fmt(mean)}, माध्यिका ${fmt(median)}`,
        `आँकड़े ${data.join(", ")} का माध्य और माध्यिका दोनों निकालिए। कौन-सा मान आँकड़ों के "बीच" को बेहतर दिखाता है और क्यों?`,
        `Find both the mean and the median of the data ${data.join(", ")}. Which value better represents the "middle" of the data, and why?`,
        `माध्य = ${data.reduce((s, x) => s + x, 0)} ÷ ${data.length} = ${fmt(mean)}। माध्यिका = बीच के दो मानों का औसत = (${data[2]} + ${data[3]})/2 = ${fmt(median)}। बड़ा मान ${big} माध्य को खींच लेता है, इसलिए यहाँ माध्यिका बीच को बेहतर दिखाती है।`,
        `Mean = ${data.reduce((s, x) => s + x, 0)} ÷ ${data.length} = ${fmt(mean)}. Median = average of the two middle values = (${data[2]} + ${data[3]})/2 = ${fmt(median)}. The large value ${big} pulls the mean up, so the median better represents the middle here.`);
    },
    // estimate: grouped mean between bounds
    (r) => {
      const f = pick(r, [[6, 10, 4], [5, 12, 3], [8, 8, 4]] as const);
      const N = f[0] + f[1] + f[2];
      const lo = (0 * f[0] + 10 * f[1] + 20 * f[2]) / N;
      const hi = (10 * f[0] + 20 * f[1] + 30 * f[2]) / N;
      const mid = (5 * f[0] + 15 * f[1] + 25 * f[2]) / N;
      return mk("ch14-mean", "estimate", `${fmt(lo)} और ${fmt(hi)} के बीच, अंदाज़ा ${fmt(mid)}`,
        `वर्ग 0–10, 10–20, 20–30 की बारंबारताएँ ${f[0]}, ${f[1]}, ${f[2]} हैं। असली (अवर्गीकृत) माध्य किन दो सीमाओं के बीच ज़रूर होगा? वर्ग चिह्नों से अंदाज़ा भी लगाइए।`,
        `Classes 0–10, 10–20, 20–30 have frequencies ${f[0]}, ${f[1]}, ${f[2]}. Between which two bounds must the true (ungrouped) mean lie? Also estimate it using class marks.`,
        `सबसे छोटा संभव माध्य निचली सीमाओं से = ${fmt(lo)}, सबसे बड़ा ऊपरी सीमाओं से = ${fmt(hi)}। असली माध्य इनके बीच होगा। वर्ग चिह्नों (5, 15, 25) से अंदाज़ा = ${fmt(mid)}, जो ठीक बीच में है।`,
        `The smallest possible mean uses lower limits: ${fmt(lo)}; the largest uses upper limits: ${fmt(hi)}. The true mean lies between them. Using class marks (5, 15, 25) the estimate is ${fmt(mid)}, exactly in the middle.`);
    },
    // table-graph: cumulative frequency, missing frequency + median class
    (r) => {
      const f = pick(r, [[5, 8, 12, 7, 3], [4, 9, 11, 6, 5], [6, 7, 13, 8, 1]] as const);
      const cum = [f[0], f[0] + f[1], f[0] + f[1] + f[2], f[0] + f[1] + f[2] + f[3], f.reduce((s, x) => s + x, 0)];
      const N = cum[4];
      return mk("ch14-median", "table-graph", `लुप्त बारंबारता ${f[2]}, माध्यिका वर्ग 20–30`,
        `संचयी बारंबारता तालिका पढ़िए: वर्ग 0–10 → ${cum[0]}, 10–20 → ${cum[1]}, 20–30 → ${cum[2]}, 30–40 → ${cum[3]}, 40–50 → ${cum[4]}। वर्ग 20–30 की बारंबारता और माध्यिका वर्ग निकालिए।`,
        `Read the cumulative frequency table: class 0–10 → ${cum[0]}, 10–20 → ${cum[1]}, 20–30 → ${cum[2]}, 30–40 → ${cum[3]}, 40–50 → ${cum[4]}. Find the frequency of class 20–30 and the median class.`,
        `बारंबारता = संचयी का अंतर = ${cum[2]} − ${cum[1]} = ${f[2]}। कुल N = ${N}, N/2 = ${fmt(N / 2)}। संचयी बारंबारता ${fmt(N / 2)} को पहली बार वर्ग 20–30 में पार करती है (${cum[1]} से ${cum[2]}), इसलिए माध्यिका वर्ग 20–30 है।`,
        `Frequency = difference of cumulative frequencies = ${cum[2]} − ${cum[1]} = ${f[2]}. Total N = ${N}, N/2 = ${fmt(N / 2)}. The cumulative frequency first crosses ${fmt(N / 2)} in class 20–30 (from ${cum[1]} to ${cum[2]}), so the median class is 20–30.`);
    },
    // statement: mode is always unique?
    (r) => {
      const a = ri(r, 3, 9), b = a + ri(r, 4, 8);
      const data = [a, a, a, b, b, b, b + 5];
      return mk("ch14-mode", "statement", `गलत; बहुलक ${a} और ${b} दोनों`,
        `कथन: "किसी भी आँकड़ों का बहुलक हमेशा एक ही होता है।" आँकड़े ${data.join(", ")} लेकर गणना से सही या गलत बताइए।`,
        `Statement: "The mode of any data is always unique." Test this with the data ${data.join(", ")}, with calculation.`,
        `गलत। ${a} तीन बार और ${b} भी तीन बार आया है — सबसे ज़्यादा बारंबारता दोनों की बराबर है, इसलिए बहुलक दो हैं: ${a} और ${b}। ऐसे आँकड़े द्विबहुलकी कहलाते हैं।`,
        `False. ${a} occurs three times and ${b} also occurs three times — both have the highest frequency, so there are two modes: ${a} and ${b}. Such data are called bimodal.`);
    },
    // reverse mode: missing modal frequency
    (r) => {
      const [l, h, f0, f1, f2] = pick(r, [[20, 10, 8, 14, 10], [30, 10, 10, 18, 12], [10, 5, 6, 12, 8]] as const);
      const mode = l + ((f1 - f0) / (2 * f1 - f0 - f2)) * h;
      return mk("ch14-mode", "reverse", `f₁ = ${f1}`,
        `बहुलक वर्ग ${l}–${l + h} है, उससे पहले वर्ग की बारंबारता f₀ = ${f0}, बाद वाले की f₂ = ${f2} है, और बहुलक ${fmt(mode)} दिया है। उलटी सोच से बहुलक वर्ग की बारंबारता f₁ निकालिए।`,
        `The modal class is ${l}–${l + h}, the frequency before it is f₀ = ${f0}, after it f₂ = ${f2}, and the mode is given as ${fmt(mode)}. By reverse thinking, find the modal class frequency f₁.`,
        `बहुलक = l + [(f₁−f₀)/(2f₁−f₀−f₂)]h से ${fmt(mode)} = ${l} + [(f₁−${f0})/(2f₁−${f0 + f2})]×${h}। हल करने पर f₁ = ${f1} मिलता है। जाँच: (${f1}−${f0})/(2×${f1}−${f0 + f2}) × ${h} = ${fmt(mode - l)}, और ${l} + ${fmt(mode - l)} = ${fmt(mode)} ✓।`,
        `From mode = l + [(f₁−f₀)/(2f₁−f₀−f₂)]h, ${fmt(mode)} = ${l} + [(f₁−${f0})/(2f₁−${f0 + f2})]×${h}. Solving gives f₁ = ${f1}. Check: (${f1}−${f0})/(2×${f1}−${f0 + f2}) × ${h} = ${fmt(mode - l)}, and ${l} + ${fmt(mode - l)} = ${fmt(mode)}. ✓`);
    },
    // mistake: cf of median class instead of preceding class
    (r) => {
      const f = pick(r, [[5, 8, 12, 7], [6, 9, 14, 9], [4, 7, 11, 6]] as const);
      const N = f.reduce((s, x) => s + x, 0);
      const cfBefore = f[0] + f[1];
      const median = 20 + ((N / 2 - cfBefore) / f[2]) * 10;
      const wrong = 20 + ((N / 2 - (cfBefore + f[2])) / f[2]) * 10;
      const [hn, en] = nm(r);
      return mk("ch14-median", "mistake", `सही माध्यिका ${fmt(median)}`,
        `वर्ग 0–10, 10–20, 20–30, 30–40 की बारंबारताएँ ${f.join(", ")} हैं। ${hn} ने माध्यिका सूत्र में cf की जगह माध्यिका वर्ग की संचयी बारंबारता ${cfBefore + f[2]} रखकर माध्यिका ${fmt(wrong)} पाई। गलती समझाइए और सही माध्यिका निकालिए।`,
        `Classes 0–10, 10–20, 20–30, 30–40 have frequencies ${f.join(", ")}. ${en} put the cumulative frequency of the median class, ${cfBefore + f[2]}, in place of cf in the median formula and got median ${fmt(wrong)}. Explain the mistake and find the correct median.`,
        `cf माध्यिका वर्ग से पहले वाले वर्ग की संचयी बारंबारता होती है, यानी ${cfBefore}, न कि ${cfBefore + f[2]}। N = ${N}, माध्यिका वर्ग 20–30। माध्यिका = 20 + [(${fmt(N / 2)} − ${cfBefore})/${f[2]}] × 10 = ${fmt(median)}।`,
        `cf is the cumulative frequency of the class before the median class, i.e. ${cfBefore}, not ${cfBefore + f[2]}. N = ${N} and the median class is 20–30. Median = 20 + [(${fmt(N / 2)} − ${cfBefore})/${f[2]}] × 10 = ${fmt(median)}.`);
    },
    // pattern: adding constant shifts mean/median/mode
    (r) => {
      const c = pick(r, [5, 10, -3, 7]);
      const data = pick(r, [[4, 6, 6, 8, 11], [10, 12, 12, 15, 16], [3, 5, 5, 7, 10]] as const);
      const mean = data.reduce((s, x) => s + x, 0) / data.length;
      const median = data[2], mode = data[1];
      return mk("ch14-mean", "pattern", `माध्य ${fmt(mean + c)}, माध्यिका ${median + c}, बहुलक ${mode + c}`,
        `आँकड़े ${data.join(", ")} का माध्य ${fmt(mean)}, माध्यिका ${median} और बहुलक ${mode} है। हर आँकड़े में ${Math.abs(c)} ${c >= 0 ? "जोड़" : "घटा"} दिया जाए तो नए माध्य, माध्यिका और बहुलक पैटर्न से बताइए। परास (range) का क्या होगा?`,
        `The data ${data.join(", ")} have mean ${fmt(mean)}, median ${median} and mode ${mode}. If ${Math.abs(c)} is ${c >= 0 ? "added to" : "subtracted from"} every observation, give the new mean, median and mode from the pattern. What happens to the range?`,
        `हर मान ${c} से खिसकता है, इसलिए माध्य, माध्यिका, बहुलक भी ${c} से खिसकते हैं: माध्य ${fmt(mean + c)}, माध्यिका ${median + c}, बहुलक ${mode + c}। परास नहीं बदलता, क्योंकि सबसे बड़ा और सबसे छोटा दोनों उतना ही खिसकते हैं: परास ${data[4] - data[0]} ही रहता है।`,
        `Every value shifts by ${c}, so the mean, median and mode also shift by ${c}: mean ${fmt(mean + c)}, median ${median + c}, mode ${mode + c}. The range does not change, because the largest and smallest both shift equally: the range stays ${data[4] - data[0]}.`);
    },
    // real-life: median salary, middle person
    (r) => {
      const start = pick(r, [8000, 10000, 12000]), step = pick(r, [1000, 2000]);
      const sal = [0, 1, 2, 3, 4, 5, 6].map((i) => start + i * step);
      return mk("ch14-median", "real-life", `₹${sal[3]}`,
        `एक दुकान के 7 कर्मचारियों की मासिक तनख्वाह (₹ में) है: ${sal.join(", ")}। माध्यिका तनख्वाह निकालिए और बताइए कि माध्यिका वाले कर्मचारी से कितने कर्मचारी कम और कितने ज़्यादा कमाते हैं।`,
        `The monthly salaries (in ₹) of 7 employees of a shop are: ${sal.join(", ")}. Find the median salary and state how many employees earn less and how many earn more than the median employee.`,
        `आँकड़े पहले से क्रम में हैं। 7 मानों में माध्यिका चौथा मान है: ₹${sal[3]}। इससे 3 कर्मचारी कम और 3 कर्मचारी ज़्यादा कमाते हैं — माध्यिका ठीक बीच का व्यक्ति है।`,
        `The data are already in order. For 7 values the median is the 4th value: ₹${sal[3]}. Three employees earn less and three earn more — the median is exactly the middle person.`);
    },
    // why-proof: median resists outlier
    (r) => {
      const data = pick(r, [[12, 14, 15, 16, 18], [20, 22, 24, 26, 28], [8, 10, 11, 12, 14]] as const);
      const big = data[4] * pick(r, [5, 10]);
      const meanBefore = data.reduce((s, x) => s + x, 0) / 5;
      const meanAfter = (data.reduce((s, x) => s + x, 0) + big) / 6;
      const medianAfter = (data[2] + data[3]) / 2;
      return mk("ch14-median", "why-proof", `माध्य ${fmt(meanBefore)} से ${fmt(meanAfter)}, माध्यिका ${fmt(medianAfter)}`,
        `आँकड़े ${data.join(", ")} में एक बहुत बड़ा मान ${big} जोड़ दिया गया। नया माध्य और नई माध्यिका निकालिए और कारण लिखिए कि माध्यिका इतनी कम क्यों बदली।`,
        `A very large value ${big} is added to the data ${data.join(", ")}. Find the new mean and new median, and explain why the median changed so little.`,
        `नया माध्य = (${data.reduce((s, x) => s + x, 0)} + ${big})/6 = ${fmt(meanAfter)} (पहले ${fmt(meanBefore)})। नई माध्यिका बीच के दो मानों का औसत = (${data[2]} + ${data[3]})/2 = ${fmt(medianAfter)}। माध्यिका सिर्फ़ क्रम में बीच की स्थिति देखती है, मान कितना बड़ा है यह नहीं, इसलिए बड़ा मान उसे खींच नहीं पाता।`,
        `New mean = (${data.reduce((s, x) => s + x, 0)} + ${big})/6 = ${fmt(meanAfter)} (before ${fmt(meanBefore)}). New median = average of the two middle values = (${data[2]} + ${data[3]})/2 = ${fmt(medianAfter)}. The median only looks at the middle position in order, not at how large a value is, so the large value cannot pull it.`);
    },
    // two-concept: combined mean of two groups
    (r) => {
      const [n1, m1, n2, m2] = pick(r, [[20, 60, 30, 70], [15, 50, 25, 66], [40, 55, 10, 75]] as const);
      const combined = (n1 * m1 + n2 * m2) / (n1 + n2);
      return mk("ch14-mean", "two-concept", `${fmt(combined)}`,
        `एक कक्षा के ${n1} विद्यार्थियों का औसत अंक ${m1} और दूसरी कक्षा के ${n2} विद्यार्थियों का औसत ${m2} है। दोनों कक्षाओं का मिला हुआ औसत निकालिए। यह (${m1} + ${m2})/2 क्यों नहीं है, यह भी समझाइए।`,
        `One class of ${n1} students has average marks ${m1} and another class of ${n2} students has average ${m2}. Find the combined average of both classes. Also explain why it is not (${m1} + ${m2})/2.`,
        `कुल अंक = ${n1}×${m1} + ${n2}×${m2} = ${n1 * m1 + n2 * m2}। मिला औसत = ${n1 * m1 + n2 * m2} ÷ ${n1 + n2} = ${fmt(combined)}। यह साधारण औसत नहीं है क्योंकि दोनों कक्षाओं में विद्यार्थियों की संख्या बराबर नहीं है — बड़ी कक्षा का औसत ज़्यादा भारी पड़ता है।`,
        `Total marks = ${n1}×${m1} + ${n2}×${m2} = ${n1 * m1 + n2 * m2}. Combined average = ${n1 * m1 + n2 * m2} ÷ ${n1 + n2} = ${fmt(combined)}. It is not the simple average because the classes have unequal numbers of students — the larger class's average carries more weight.`);
    },
    // estimate: histogram bars -> modal class and mode estimate
    (r) => {
      const f = pick(r, [[4, 9, 14, 8, 3], [5, 11, 16, 9, 4], [3, 8, 13, 10, 2]] as const);
      const mode = 20 + ((f[2] - f[1]) / (2 * f[2] - f[1] - f[3])) * 10;
      return mk("ch14-mode", "estimate", `बहुलक वर्ग 20–30, बहुलक लगभग ${fmt(mode)}`,
        `आयतचित्र (histogram) में वर्गों 0–10, 10–20, 20–30, 30–40, 40–50 के स्तंभों की ऊँचाइयाँ क्रमशः ${f.join(", ")} हैं। ग्राफ़ पढ़कर बहुलक वर्ग पहचानिए और बहुलक का अंदाज़ा सूत्र से लगाइए।`,
        `In a histogram, the bar heights for classes 0–10, 10–20, 20–30, 30–40, 40–50 are ${f.join(", ")} respectively. Reading the graph, identify the modal class and estimate the mode using the formula.`,
        `सबसे ऊँचा स्तंभ वर्ग 20–30 का है (ऊँचाई ${f[2]}), यही बहुलक वर्ग है। बहुलक = 20 + [(${f[2]}−${f[1]})/(2×${f[2]}−${f[1]}−${f[3]})] × 10 ≈ ${fmt(mode)}।`,
        `The tallest bar is for class 20–30 (height ${f[2]}), so that is the modal class. Mode = 20 + [(${f[2]}−${f[1]})/(2×${f[2]}−${f[1]}−${f[3]})] × 10 ≈ ${fmt(mode)}.`);
    },
    // table-graph: step-deviation table missing term
    (r) => {
      const A = pick(r, [25, 35]), h = 10;
      const rows = pick(r, [[[4, -2], [6, -1], [10, 0], [5, 1]], [[5, -2], [8, -1], [12, 0], [7, 1]]] as const);
      const N = rows.reduce((s, x) => s + x[0], 0);
      const terms = rows.map(([fi, ui]) => fi * ui);
      const sum = terms.reduce((s, x) => s + x, 0);
      const mean = A + (h * sum) / N;
      return mk("ch14-mean", "table-graph", `लुप्त पद ${terms[3]}, माध्य ${fmt(mean)}`,
        `पद-विचलन तालिका में कल्पित माध्य A = ${A}, वर्ग आकार h = ${h} है। वर्गों की बारंबारताएँ ${rows.map((x) => x[0]).join(", ")} और u के मान ${rows.map((x) => x[1]).join(", ")} हैं। fᵢuᵢ के पद ${terms[0]}, ${terms[1]}, ${terms[2]}, ? हैं। लुप्त पद और माध्य निकालिए।`,
        `In a step-deviation table, assumed mean A = ${A} and class size h = ${h}. The frequencies are ${rows.map((x) => x[0]).join(", ")} and the u values are ${rows.map((x) => x[1]).join(", ")}. The fᵢuᵢ terms are ${terms[0]}, ${terms[1]}, ${terms[2]}, ?. Find the missing term and the mean.`,
        `लुप्त पद = ${rows[3][0]} × ${rows[3][1]} = ${terms[3]}। Σfᵢuᵢ = ${sum}, N = ${N}। माध्य = A + h(Σfᵢuᵢ/N) = ${A} + ${h}×(${sum}/${N}) = ${fmt(mean)}।`,
        `Missing term = ${rows[3][0]} × ${rows[3][1]} = ${terms[3]}. Σfᵢuᵢ = ${sum} and N = ${N}. Mean = A + h(Σfᵢuᵢ/N) = ${A} + ${h}×(${sum}/${N}) = ${fmt(mean)}.`);
    },
    // statement: grouped median is exact?
    (r) => {
      const f = pick(r, [[5, 8, 12, 7], [4, 10, 14, 6]] as const);
      const N = f.reduce((s, x) => s + x, 0);
      const median = 20 + ((N / 2 - (f[0] + f[1])) / f[2]) * 10;
      return mk("ch14-median", "statement", `गलत; यह अनुमान है, लगभग ${fmt(median)}`,
        `वर्ग 0–10, 10–20, 20–30, 30–40 की बारंबारताएँ ${f.join(", ")} हैं और सूत्र से माध्यिका ${fmt(median)} आई। कथन: "यह ${fmt(median)} किसी असली आँकड़े का ठीक-ठीक मान है।" सही या गलत? तर्क दीजिए।`,
        `Classes 0–10, 10–20, 20–30, 30–40 have frequencies ${f.join(", ")} and the formula gives median ${fmt(median)}. Statement: "This ${fmt(median)} is exactly the value of some actual observation." True or false? Give reasoning.`,
        `गलत। वर्गीकृत आँकड़ों में असली मान खो जाते हैं; सूत्र मानता है कि माध्यिका वर्ग के आँकड़े वर्ग में बराबर फैले हैं। इसलिए ${fmt(median)} एक अच्छा अनुमान है, किसी असली आँकड़े का पक्का मान नहीं।`,
        `False. In grouped data the actual values are lost; the formula assumes the observations in the median class are spread evenly across the class. So ${fmt(median)} is a good estimate, not certainly the value of an actual observation.`);
    },
    // reverse median: missing middle observation (even n)
    (r) => {
      const a = ri(r, 5, 15);
      const x = a + 15;
      const median = ((a + 9) + x) / 2;
      return mk("ch14-median", "reverse", `x = ${x}`,
        `क्रम में लगे 6 आँकड़े ${a}, ${a + 4}, ${a + 9}, x, ${a + 22}, ${a + 30} हैं (x, ${a + 9} और ${a + 22} के बीच है)। यदि माध्यिका ${fmt(median)} है तो उलटी सोच से x निकालिए।`,
        `The 6 ordered observations are ${a}, ${a + 4}, ${a + 9}, x, ${a + 22}, ${a + 30} (x lies between ${a + 9} and ${a + 22}). If the median is ${fmt(median)}, find x by reverse thinking.`,
        `6 मानों में माध्यिका बीच के दो मानों (${a + 9} और x) का औसत होती है: (${a + 9} + x)/2 = ${fmt(median)}। इसलिए x = 2×${fmt(median)} − ${a + 9} = ${x}।`,
        `For 6 values the median is the average of the two middle values (${a + 9} and x): (${a + 9} + x)/2 = ${fmt(median)}. Hence x = 2×${fmt(median)} − ${a + 9} = ${x}.`);
    },
    // mistake: mode denominator sign
    (r) => {
      const [l, h, f0, f1, f2] = pick(r, [[20, 10, 8, 14, 10], [30, 10, 12, 20, 14], [10, 10, 6, 16, 8]] as const);
      const correct = l + ((f1 - f0) / (2 * f1 - f0 - f2)) * h;
      const wrong = l + ((f1 - f0) / (f1 - f0 - f2)) * h;
      const [hn, en] = nm(r);
      return mk("ch14-mode", "mistake", `सही बहुलक ${fmt(correct)}`,
        `बहुलक वर्ग ${l}–${l + h}, f₀ = ${f0}, f₁ = ${f1}, f₂ = ${f2} है। ${hn} ने हर में (f₁ − f₀ − f₂) लिखकर बहुलक ${fmt(wrong)} पाया, जो बहुलक वर्ग के बाहर चला गया। गलती पकड़िए और सही बहुलक निकालिए।`,
        `The modal class is ${l}–${l + h} with f₀ = ${f0}, f₁ = ${f1}, f₂ = ${f2}. ${en} wrote the denominator as (f₁ − f₀ − f₂) and got mode ${fmt(wrong)}, outside the modal class. Spot the mistake and find the correct mode.`,
        `सही हर (2f₁ − f₀ − f₂) है, (f₁ − f₀ − f₂) नहीं — f₁ दो बार आता है। बहुलक = ${l} + [(${f1}−${f0})/(2×${f1}−${f0}−${f2})] × ${h} = ${fmt(correct)}, जो बहुलक वर्ग के अंदर है ✓।`,
        `The correct denominator is (2f₁ − f₀ − f₂), not (f₁ − f₀ − f₂) — f₁ appears twice. Mode = ${l} + [(${f1}−${f0})/(2×${f1}−${f0}−${f2})] × ${h} = ${fmt(correct)}, which lies inside the modal class. ✓`);
    },
    // pattern: cumulative frequencies -> frequencies, modal class
    (r) => {
      const cum = pick(r, [[4, 13, 28, 36, 40], [5, 14, 30, 38, 42], [3, 11, 25, 33, 36]] as const);
      const f = cum.map((c, i) => (i === 0 ? c : c - cum[i - 1]));
      const modalIdx = f.indexOf(Math.max(...f));
      const classes = ["0–10", "10–20", "20–30", "30–40", "40–50"];
      return mk("ch14-mode", "pattern", `बारंबारताएँ ${f.join(", ")}; बहुलक वर्ग ${classes[modalIdx]}`,
        `संचयी बारंबारताएँ क्रमशः ${cum.join(", ")} हैं (वर्ग 0–10 से 40–50 तक)। पैटर्न (अंतर) से हर वर्ग की बारंबारता निकालिए और बहुलक वर्ग बताइए।`,
        `The cumulative frequencies are ${cum.join(", ")} respectively (classes 0–10 to 40–50). Using the pattern of differences, find each class frequency and state the modal class.`,
        `बारंबारता = संचयी का अंतर: ${f.join(", ")}। सबसे बड़ी बारंबारता ${Math.max(...f)} वर्ग ${classes[modalIdx]} की है, इसलिए बहुलक वर्ग ${classes[modalIdx]} है।`,
        `Frequency = difference of cumulative frequencies: ${f.join(", ")}. The largest frequency, ${Math.max(...f)}, belongs to class ${classes[modalIdx]}, so the modal class is ${classes[modalIdx]}.`);
    },
    // real-life: rainfall mean and remaining days
    (r) => {
      const days = pick(r, [5, 6]), avg = pick(r, [12, 15, 20]);
      const totalWeek = avg * days + pick(r, [10, 20, 30]);
      const rest = totalWeek - avg * days;
      return mk("ch14-mean", "real-life", `${rest} मिमी`,
        `पहले ${days} दिनों की औसत वर्षा ${avg} मिमी प्रतिदिन रही। पूरे सप्ताह (7 दिन) की कुल वर्षा ${totalWeek} मिमी दर्ज हुई। बचे हुए ${7 - days} दिनों में कुल कितनी वर्षा हुई?`,
        `The average rainfall in the first ${days} days was ${avg} mm per day. The total rainfall for the whole week (7 days) was recorded as ${totalWeek} mm. How much rain fell in total in the remaining ${7 - days} days?`,
        `पहले ${days} दिनों की कुल वर्षा = ${days} × ${avg} = ${avg * days} मिमी। बचे दिनों की वर्षा = ${totalWeek} − ${avg * days} = ${rest} मिमी।`,
        `Rainfall in the first ${days} days = ${days} × ${avg} = ${avg * days} mm. Rainfall in the remaining days = ${totalWeek} − ${avg * days} = ${rest} mm.`);
    },
    // why-proof: unequal class widths, frequency density
    (r) => {
      const [f1, f2] = pick(r, [[18, 30], [16, 28], [20, 34]] as const);
      const d1 = f1 / 10, d2 = f2 / 20;
      return mk("ch14-mode", "why-proof", `बहुलक वर्ग 10–20 (घनत्व ${fmt(d1)} > ${fmt(d2)})`,
        `वर्ग 10–20 (चौड़ाई 10) की बारंबारता ${f1} और वर्ग 20–40 (चौड़ाई 20) की बारंबारता ${f2} है। सिर्फ़ बारंबारता देखकर बहुलक वर्ग 20–40 कहना क्यों गलत होगा? बारंबारता घनत्व से सही बहुलक वर्ग बताइए।`,
        `Class 10–20 (width 10) has frequency ${f1} and class 20–40 (width 20) has frequency ${f2}. Why would it be wrong to call 20–40 the modal class just by looking at frequency? Use frequency density to give the correct modal class.`,
        `चौड़ा वर्ग स्वाभाविक रूप से ज़्यादा आँकड़े समेटता है, इसलिए तुलना प्रति इकाई चौड़ाई पर होनी चाहिए। घनत्व: 10–20 का ${f1}/10 = ${fmt(d1)}, 20–40 का ${f2}/20 = ${fmt(d2)}। घनत्व ज़्यादा 10–20 का है, इसलिए बहुलक वर्ग 10–20 है। इसीलिए बहुलक/माध्यिका सूत्रों में वर्ग चौड़ाई बराबर रखी जाती है।`,
        `A wider class naturally collects more observations, so comparison must be per unit width. Densities: 10–20 has ${f1}/10 = ${fmt(d1)}, 20–40 has ${f2}/20 = ${fmt(d2)}. The density is higher for 10–20, so it is the modal class. This is why equal class widths are used in the mode/median formulas.`);
    },
    // two-concept: empirical relation, find mean
    (r) => {
      const median = pick(r, [30, 40, 50]), mode = median - pick(r, [4, 6, 10]);
      const mean = (3 * median - mode) / 2;
      return mk("ch14-mode", "two-concept", `माध्य लगभग ${fmt(mean)}`,
        `किसी आँकड़ों का बहुलक ${mode} और माध्यिका ${median} है। आनुभविक संबंध (बहुलक = 3×माध्यिका − 2×माध्य) से माध्य का अनुमान लगाइए। यह संबंध ठीक-ठीक नियम क्यों नहीं है, एक पंक्ति में लिखिए।`,
        `Data have mode ${mode} and median ${median}. Using the empirical relation (Mode = 3×Median − 2×Mean), estimate the mean. In one line, state why this relation is not an exact rule.`,
        `${mode} = 3×${median} − 2×माध्य, इसलिए माध्य = (3×${median} − ${mode})/2 = ${fmt(mean)}। यह संबंध मध्यम रूप से विषम आँकड़ों पर देखा गया अनुभव है, हर आँकड़ों पर ठीक-ठीक लागू नहीं होता।`,
        `${mode} = 3×${median} − 2×Mean, so Mean = (3×${median} − ${mode})/2 = ${fmt(mean)}. This relation is an empirical observation for moderately skewed data, not exact for all data.`);
    },
    // estimate/graph: ogive points -> median estimate
    (r) => {
      const pts = pick(r, [[[10, 5], [20, 13], [30, 25], [40, 32]], [[10, 4], [20, 12], [30, 24], [40, 30]]] as const);
      const N = pts[3][1], half = N / 2;
      const median = 20 + ((half - pts[1][1]) / (pts[2][1] - pts[1][1])) * 10;
      return mk("ch14-median", "estimate", `माध्यिका लगभग ${fmt(median)}`,
        `संचयी बारंबारता ग्राफ़ (ogive) पर बिंदु हैं: ${pts.map(([x, y]) => `(${x}, ${y})`).join(", ")}। ग्राफ़ पढ़कर माध्यिका का अंदाज़ा लगाइए: पहले N/2 निकालिए, फिर बताइए कि वह किन दो बिंदुओं के बीच पड़ता है।`,
        `Points on a cumulative frequency graph (ogive) are: ${pts.map(([x, y]) => `(${x}, ${y})`).join(", ")}. Reading the graph, estimate the median: first find N/2, then state between which two points it falls.`,
        `N = ${N}, N/2 = ${fmt(half)}। यह संचयी बारंबारता ${pts[1][1]} और ${pts[2][1]} के बीच है, यानी x = 20 और 30 के बीच। समानुपात से माध्यिका ≈ 20 + [(${fmt(half)}−${pts[1][1]})/(${pts[2][1]}−${pts[1][1]})] × 10 ≈ ${fmt(median)}।`,
        `N = ${N}, N/2 = ${fmt(half)}. This lies between cumulative frequencies ${pts[1][1]} and ${pts[2][1]}, i.e. between x = 20 and 30. By proportion, median ≈ 20 + [(${fmt(half)}−${pts[1][1]})/(${pts[2][1]}−${pts[1][1]})] × 10 ≈ ${fmt(median)}.`);
    },
    // statement: outlier changes mode?
    (r) => {
      const data = pick(r, [[6, 8, 8, 9, 10], [12, 14, 14, 15, 16], [4, 7, 7, 9, 11]] as const);
      const big = data[4] + pick(r, [40, 60]);
      const meanBefore = data.reduce((s, x) => s + x, 0) / 5;
      const meanAfter = (data.reduce((s, x) => s + x, 0) + big) / 6;
      return mk("ch14-mode", "statement", `गलत; बहुलक ${data[1]} ही रहता है, माध्य ${fmt(meanBefore)} से ${fmt(meanAfter)}`,
        `कथन: "आँकड़ों में एक बहुत बड़ा मान जोड़ने से बहुलक भी बदल जाता है।" आँकड़े ${data.join(", ")} में ${big} जोड़कर गणना से सही या गलत बताइए। माध्य पर क्या असर पड़ा, यह भी लिखिए।`,
        `Statement: "Adding one very large value to data also changes the mode." Test this by adding ${big} to the data ${data.join(", ")}, with calculation. Also state the effect on the mean.`,
        `गलत। बहुलक सबसे ज़्यादा बार आने वाला मान है: ${data[1]} दो बार आया है, ${big} एक बार, इसलिए बहुलक ${data[1]} ही रहता है। माध्य ज़रूर बदलता है: ${fmt(meanBefore)} से बढ़कर ${fmt(meanAfter)} हो जाता है।`,
        `False. The mode is the most frequent value: ${data[1]} occurs twice and ${big} once, so the mode stays ${data[1]}. The mean does change: it rises from ${fmt(meanBefore)} to ${fmt(meanAfter)}.`);
    },
  ],
  // ================= ch15 Probability =================
  ch15: [
    // reverse: favourable + probability -> total outcomes
    (r) => {
      const [fav, den] = pick(r, [[6, 5], [9, 4], [12, 5], [8, 3]] as const);
      const num = pick(r, [2, 3]);
      const total = (fav * den) / num;
      return mk("ch15-theoretical", "reverse", `कुल ${fmt(total)} परिणाम`,
        `किसी घटना के अनुकूल परिणाम ${fav} हैं और उसकी प्रायिकता ${num}/${den} है। उलटी सोच से कुल संभव परिणामों की संख्या निकालिए।`,
        `An event has ${fav} favourable outcomes and its probability is ${num}/${den}. By reverse thinking, find the total number of possible outcomes.`,
        `प्रायिकता = अनुकूल ÷ कुल, इसलिए कुल = अनुकूल ÷ प्रायिकता = ${fav} ÷ (${num}/${den}) = ${fav} × ${den}/${num} = ${fmt(total)}।`,
        `Probability = favourable ÷ total, so total = favourable ÷ probability = ${fav} ÷ (${num}/${den}) = ${fav} × ${den}/${num} = ${fmt(total)}.`);
    },
    // mistake: unequal spinner sectors treated as equally likely
    (r) => {
      const redAngle = pick(r, [180, 240, 120]);
      const [hn, en] = nm(r);
      return mk("ch15-theoretical", "mistake", `P(लाल) = ${frac(redAngle, 360)}`,
        `एक घूमने वाले पहिए (spinner) में लाल भाग का कोण ${redAngle}° और नीले भाग का कोण ${360 - redAngle}° है। ${hn} ने कहा — "दो रंग हैं, इसलिए P(लाल) = 1/2।" गलती समझाइए और सही प्रायिकता निकालिए।`,
        `In a spinner, the red sector has angle ${redAngle}° and the blue sector ${360 - redAngle}°. ${en} said: "There are two colours, so P(red) = 1/2." Explain the mistake and find the correct probability.`,
        `दो रंग होना बराबर संभावना नहीं देता; संभावना भाग के आकार (कोण) पर निर्भर है। P(लाल) = ${redAngle}°/360° = ${frac(redAngle, 360)}। 1/2 तभी होता जब दोनों भाग बराबर (180°-180°) होते।`,
        `Having two colours does not make them equally likely; probability depends on the size (angle) of the sector. P(red) = ${redAngle}°/360° = ${frac(redAngle, 360)}. It would be 1/2 only if both sectors were equal (180° each).`);
    },
    // pattern: die greater than k table
    (r) => {
      const k = pick(r, [4, 5]);
      return mk("ch15-theoretical", "pattern", `P(${k} से बड़ा) = ${frac(6 - k, 6)}`,
        `पासे के लिए तालिका है: P(1 से बड़ा) = 5/6, P(2 से बड़ा) = 4/6, P(3 से बड़ा) = 3/6। पैटर्न से P(${k} से बड़ा) बताइए और नियम लिखिए।`,
        `For a die, a table gives: P(greater than 1) = 5/6, P(greater than 2) = 4/6, P(greater than 3) = 3/6. Using the pattern, give P(greater than ${k}) and state the rule.`,
        `k से बड़े अंक (6 − k) होते हैं, इसलिए P(k से बड़ा) = (6−k)/6। k = ${k} पर अनुकूल अंक ${6 - k} हैं, प्रायिकता = ${frac(6 - k, 6)}।`,
        `There are (6 − k) numbers greater than k, so P(greater than k) = (6−k)/6. For k = ${k} there are ${6 - k} favourable numbers, giving probability ${frac(6 - k, 6)}.`);
    },
    // real-life: bag marbles, colour and not colour
    (r) => {
      const red = ri(r, 3, 8), blue = ri(r, 2, 7), green = ri(r, 1, 5);
      const total = red + blue + green;
      return mk("ch15-theoretical", "real-life", `P(लाल) = ${frac(red, total)}, P(लाल नहीं) = ${frac(total - red, total)}`,
        `एक थैले में ${red} लाल, ${blue} नीली और ${green} हरी गोलियाँ हैं। बिना देखे एक गोली निकाली जाती है। P(लाल) और P(लाल नहीं) निकालिए और दिखाइए कि दोनों का योग 1 है।`,
        `A bag contains ${red} red, ${blue} blue and ${green} green marbles. One marble is drawn at random. Find P(red) and P(not red), and show that their sum is 1.`,
        `कुल गोलियाँ = ${total}। P(लाल) = ${red}/${total} = ${frac(red, total)}। P(लाल नहीं) = ${total - red}/${total} = ${frac(total - red, total)}। योग = ${frac(red, total)} + ${frac(total - red, total)} = 1 ✓।`,
        `Total marbles = ${total}. P(red) = ${red}/${total} = ${frac(red, total)}. P(not red) = ${total - red}/${total} = ${frac(total - red, total)}. Sum = ${frac(red, total)} + ${frac(total - red, total)} = 1. ✓`);
    },
    // why-proof: theoretical vs experimental, expected heads
    (r) => {
      const n = pick(r, [100, 200, 50]);
      const got = n / 2 + pick(r, [-6, 4, 8, -3]);
      return mk("ch15-theoretical", "why-proof", `अपेक्षित लगभग ${n / 2} बार`,
        `एक सिक्का ${n} बार उछाला गया और चित ${got} बार आया। सैद्धांतिक प्रायिकता के हिसाब से चित लगभग कितनी बार आना चाहिए था? ठीक उतनी बार न आना क्या सैद्धांतिक प्रायिकता को गलत साबित करता है? कारण लिखिए।`,
        `A coin is tossed ${n} times and heads comes up ${got} times. According to theoretical probability, about how many heads should be expected? Does not getting exactly that number disprove the theoretical probability? Explain.`,
        `P(चित) = 1/2, इसलिए अपेक्षित संख्या ≈ ${n} × 1/2 = ${n / 2}। ${got} आना इसे गलत नहीं करता — सैद्धांतिक प्रायिकता लंबे समय का औसत बताती है, हर बार की गारंटी नहीं। उछालों की संख्या बढ़ने पर अनुपात 1/2 के पास आता जाता है।`,
        `P(heads) = 1/2, so the expected number is about ${n} × 1/2 = ${n / 2}. Getting ${got} does not disprove it — theoretical probability describes the long-run average, not a guarantee for each set of tosses. As tosses increase, the proportion comes closer to 1/2.`);
    },
    // two-concept: red face card from a deck
    (r) => {
      const which = pick(r, ["red-face", "black-king", "red-ace"] as const);
      const fav = which === "red-face" ? 6 : 2;
      const labelHi = which === "red-face" ? "लाल तस्वीर वाला पत्ता (गुलाम, बेगम, बादशाह)" : which === "black-king" ? "काला बादशाह" : "लाल इक्का";
      const labelEn = which === "red-face" ? "a red face card (jack, queen, king)" : which === "black-king" ? "a black king" : "a red ace";
      return mk("ch15-theoretical", "two-concept", `${frac(fav, 52)}`,
        `52 पत्तों की अच्छी तरह फेंटी गड्डी से एक पत्ता निकाला जाता है। ${labelHi} आने की प्रायिकता निकालिए। अनुकूल पत्ते गिनकर दिखाइए।`,
        `One card is drawn from a well-shuffled deck of 52 cards. Find the probability of getting ${labelEn}. Show the count of favourable cards.`,
        `अनुकूल पत्ते ${fav} हैं, कुल 52। प्रायिकता = ${fav}/52 = ${frac(fav, 52)}।`,
        `There are ${fav} favourable cards out of 52. Probability = ${fav}/52 = ${frac(fav, 52)}.`);
    },
    // estimate: expected number in many trials
    (r) => {
      const [num, den] = pick(r, [[1, 6], [1, 4], [2, 5], [3, 10]] as const);
      const trials = den * pick(r, [20, 50, 100]);
      return mk("ch15-theoretical", "estimate", `लगभग ${(trials * num) / den} बार`,
        `किसी घटना की प्रायिकता ${num}/${den} है। प्रयोग ${trials} बार दोहराया जाए तो घटना लगभग कितनी बार घटने का अंदाज़ा है? यह संख्या पक्की क्यों नहीं है?`,
        `An event has probability ${num}/${den}. If the experiment is repeated ${trials} times, about how many times is the event expected to occur? Why is this number not certain?`,
        `अपेक्षित संख्या ≈ ${trials} × ${num}/${den} = ${(trials * num) / den} बार। यह अंदाज़ा है, पक्का नहीं, क्योंकि हर प्रयोग का परिणाम संयोग पर है; संख्या इसके आस-पास रहेगी।`,
        `Expected number ≈ ${trials} × ${num}/${den} = ${(trials * num) / den} times. This is an estimate, not certain, because each trial depends on chance; the count will be near this value.`);
    },
    // table-graph: probability distribution missing entry
    (r) => {
      const [a, b] = pick(r, [[1, 2], [2, 3], [1, 3]] as const);
      const den = pick(r, [10, 12, 20]);
      const pa = a, pb = b, pc = den - a - b;
      return mk("ch15-theoretical", "table-graph", `P(C) = ${frac(pc, den)}, P(A या B) = ${frac(a + b, den)}`,
        `तालिका में तीन परस्पर अपवर्जी घटनाओं की प्रायिकताएँ हैं: P(A) = ${frac(pa, den)}, P(B) = ${frac(pb, den)}, P(C) = ?। तालिका पढ़कर P(C) और P(A या B) निकालिए।`,
        `A table gives probabilities of three mutually exclusive events: P(A) = ${frac(pa, den)}, P(B) = ${frac(pb, den)}, P(C) = ?. Reading the table, find P(C) and P(A or B).`,
        `सभी प्रायिकताओं का योग 1 होता है, इसलिए P(C) = 1 − ${frac(pa, den)} − ${frac(pb, den)} = ${frac(pc, den)}। P(A या B) = ${frac(pa, den)} + ${frac(pb, den)} = ${frac(a + b, den)}।`,
        `All probabilities sum to 1, so P(C) = 1 − ${frac(pa, den)} − ${frac(pb, den)} = ${frac(pc, den)}. P(A or B) = ${frac(pa, den)} + ${frac(pb, den)} = ${frac(a + b, den)}.`);
    },
    // statement: which are valid probabilities
    (r) => {
      const [num, den] = pick(r, [[7, 6], [5, 4], [9, 8]] as const);
      return mk("ch15-theoretical", "statement", `${num}/${den} और −1/5 असंभव हैं`,
        `कथन: "प्रायिकता ${num}/${den} भी हो सकती है और −1/5 भी, क्योंकि ये भिन्न हैं।" सही या गलत? प्रायिकता की सीमाएँ तर्क सहित लिखिए।`,
        `Statement: "A probability can be ${num}/${den} and also −1/5, because these are fractions." True or false? State the bounds of probability with reasoning.`,
        `गलत। प्रायिकता = अनुकूल ÷ कुल, और अनुकूल संख्या कुल से ज़्यादा या ऋणात्मक नहीं हो सकती, इसलिए 0 ≤ P ≤ 1 हमेशा। ${num}/${den} > 1 और −1/5 < 0, दोनों असंभव हैं।`,
        `False. Probability = favourable ÷ total, and the favourable count can be neither more than the total nor negative, so 0 ≤ P ≤ 1 always. ${num}/${den} > 1 and −1/5 < 0 are both impossible.`);
    },
    // reverse: remove balls to reach target probability
    (r) => {
      const blue = pick(r, [6, 8, 10]);
      const finalRed = blue / 2;
      const remove = pick(r, [2, 4, 6]);
      const initialRed = finalRed + remove;
      return mk("ch15-theoretical", "reverse", `${remove} लाल गोलियाँ निकालनी होंगी`,
        `थैले में ${initialRed} लाल और ${blue} नीली गोलियाँ हैं। कितनी लाल गोलियाँ निकाल दी जाएँ कि लाल गोली आने की प्रायिकता 1/3 हो जाए? उलटी सोच से निकालिए।`,
        `A bag has ${initialRed} red and ${blue} blue marbles. How many red marbles should be removed so that the probability of drawing a red marble becomes 1/3? Find it by reverse thinking.`,
        `मान लीजिए x लाल गोलियाँ निकालीं। तब (${initialRed} − x)/(${initialRed + blue} − x) = 1/3। हल करने पर x = ${remove}। जाँच: बची लाल ${finalRed}, कुल ${finalRed + blue}, प्रायिकता ${finalRed}/${finalRed + blue} = 1/3 ✓।`,
        `Suppose x red marbles are removed. Then (${initialRed} − x)/(${initialRed + blue} − x) = 1/3. Solving gives x = ${remove}. Check: red left ${finalRed}, total ${finalRed + blue}, probability ${finalRed}/${finalRed + blue} = 1/3. ✓`);
    },
    // mistake: counting 1 as composite
    (r) => {
      const [hn, en] = nm(r);
      return mk("ch15-theoretical", "mistake", `P(भाज्य) = 1/3`,
        `पासा फेंकने पर ${hn} ने भाज्य (composite) अंक 1, 4, 6 गिनकर P(भाज्य) = 3/6 = 1/2 लिखा। गलती पकड़िए और सही प्रायिकता निकालिए। 1 को क्या कहते हैं, यह भी लिखिए।`,
        `On throwing a die, ${en} counted composite numbers as 1, 4, 6 and wrote P(composite) = 3/6 = 1/2. Spot the mistake and find the correct probability. Also state what 1 is called.`,
        `1 न अभाज्य है न भाज्य। भाज्य अंक सिर्फ़ 4 और 6 हैं, इसलिए P(भाज्य) = 2/6 = 1/3।`,
        `1 is neither prime nor composite. The composite numbers are only 4 and 6, so P(composite) = 2/6 = 1/3.`);
    },
    // pattern: two dice sum symmetry
    (r) => {
      const s = pick(r, [8, 9, 10]);
      const count = 13 - s;
      return mk("ch15-theoretical", "pattern", `P(योग ${s}) = ${frac(count, 36)}`,
        `दो पासों के योग की तालिका है: योग 7 के 6 तरीके, योग 8 के 5 तरीके, योग 9 के 4 तरीके (कुल 36 परिणाम)। पैटर्न से योग ${s} के तरीकों की संख्या और उसकी प्रायिकता बताइए। योग 7 सबसे संभावित क्यों है?`,
        `A table for the sum of two dice gives: sum 7 has 6 ways, sum 8 has 5 ways, sum 9 has 4 ways (36 outcomes in all). Using the pattern, give the number of ways and probability for sum ${s}. Why is sum 7 the most likely?`,
        `योग 7 के बाद हर अगले योग के तरीके 1 घटते हैं। योग ${s} के तरीके = ${count}, प्रायिकता = ${count}/36 = ${frac(count, 36)}। योग 7 के तरीके सबसे ज़्यादा (6) हैं, इसलिए वही सबसे संभावित है।`,
        `After sum 7, each next sum has one fewer way. Sum ${s} has ${count} ways, probability ${count}/36 = ${frac(count, 36)}. Sum 7 has the most ways (6), so it is the most likely.`);
    },
    // real-life: selecting a student
    (r) => {
      const girls = ri(r, 12, 25), boys = ri(r, 12, 25);
      const total = girls + boys;
      return mk("ch15-theoretical", "real-life", `P(लड़की) = ${frac(girls, total)}`,
        `एक कक्षा में ${girls} लड़कियाँ और ${boys} लड़के हैं। बिना देखे एक विद्यार्थी चुना जाता है। चुना गया विद्यार्थी लड़की हो, इसकी प्रायिकता निकालिए। लड़का होने की प्रायिकता से तुलना भी कीजिए।`,
        `A class has ${girls} girls and ${boys} boys. One student is chosen at random. Find the probability that the chosen student is a girl. Also compare it with the probability of choosing a boy.`,
        `कुल विद्यार्थी = ${total}। P(लड़की) = ${girls}/${total} = ${frac(girls, total)}। P(लड़का) = ${boys}/${total} = ${frac(boys, total)}। ${girls > boys ? "लड़कियाँ ज़्यादा हैं, इसलिए लड़की चुने जाने की प्रायिकता ज़्यादा है।" : girls < boys ? "लड़के ज़्यादा हैं, इसलिए लड़का चुने जाने की प्रायिकता ज़्यादा है।" : "दोनों बराबर हैं, इसलिए प्रायिकताएँ बराबर हैं।"}`,
        `Total students = ${total}. P(girl) = ${girls}/${total} = ${frac(girls, total)}. P(boy) = ${boys}/${total} = ${frac(boys, total)}. ${girls > boys ? "There are more girls, so choosing a girl is more probable." : girls < boys ? "There are more boys, so choosing a boy is more probable." : "The numbers are equal, so the probabilities are equal."}`);
    },
    // why-proof: ordered outcomes, sum 7 vs 12
    (r) => {
      const s = pick(r, [11, 3, 4]);
      const count = s <= 7 ? s - 1 : 13 - s;
      return mk("ch15-theoretical", "why-proof", `P(योग ${s}) = ${frac(count, 36)}, P(योग 7) = 1/6`,
        `दो पासे फेंकने पर योग ${s} आने की प्रायिकता और योग 7 आने की प्रायिकता निकालिए। कारण लिखिए कि (1,6) और (6,1) अलग-अलग परिणाम क्यों गिने जाते हैं।`,
        `Two dice are thrown. Find the probability of sum ${s} and of sum 7. Explain why (1,6) and (6,1) are counted as separate outcomes.`,
        `कुल परिणाम 6 × 6 = 36। योग ${s} के ${count} तरीके हैं, प्रायिकता ${count}/36 = ${frac(count, 36)}। योग 7 के 6 तरीके हैं, प्रायिकता 6/36 = 1/6। (1,6) और (6,1) अलग हैं क्योंकि पहला पासा और दूसरा पासा अलग-अलग हैं — दोनों ही समान रूप से संभव हैं।`,
        `Total outcomes = 6 × 6 = 36. Sum ${s} has ${count} ways, probability ${count}/36 = ${frac(count, 36)}. Sum 7 has 6 ways, probability 6/36 = 1/6. (1,6) and (6,1) are different because the first die and second die are distinct — both are equally likely.`);
    },
    // two-concept: two draws with replacement
    (r) => {
      const red = pick(r, [3, 4, 5]), blue = pick(r, [2, 3, 5]);
      const total = red + blue;
      return mk("ch15-theoretical", "two-concept", `P(दोनों लाल) = ${frac(red * red, total * total)}`,
        `थैले में ${red} लाल और ${blue} नीली गोलियाँ हैं। एक गोली निकालकर वापस रख दी जाती है, फिर दूसरी निकाली जाती है। दोनों बार लाल आने की प्रायिकता निकालिए। वापस रखने से क्या बदला, यह भी लिखिए।`,
        `A bag has ${red} red and ${blue} blue marbles. One marble is drawn and put back, then another is drawn. Find the probability that both are red. Also state what putting it back changes.`,
        `हर बार P(लाल) = ${red}/${total}। दोनों बार लाल = (${red}/${total}) × (${red}/${total}) = ${frac(red * red, total * total)}। वापस रखने से थैला पहले जैसा हो जाता है, इसलिए दूसरी बार की प्रायिकता नहीं बदलती।`,
        `Each time P(red) = ${red}/${total}. Both red = (${red}/${total}) × (${red}/${total}) = ${frac(red * red, total * total)}. Putting the marble back restores the bag, so the second probability does not change.`);
    },
    // estimate: fair game expected points
    (r) => {
      const win = pick(r, [6, 12, 18]), trials = pick(r, [30, 60]);
      const p = 1 / 6;
      return mk("ch15-theoretical", "estimate", `लगभग ${fmt(trials * p * win)} अंक`,
        `पासे पर 6 आने पर ${win} अंक मिलते हैं, वरना 0। पासा ${trials} बार फेंकने पर कुल अंकों का अंदाज़ा लगाइए। हर फेंक पर औसत अंक कितना है?`,
        `Rolling a 6 on a die gives ${win} points, otherwise 0. Estimate the total points in ${trials} rolls. What is the average points per roll?`,
        `P(6) = 1/6, इसलिए ${trials} फेंकों में 6 लगभग ${trials} × 1/6 = ${trials / 6} बार आएगा। कुल अंक ≈ ${trials / 6} × ${win} = ${fmt(trials * p * win)}। हर फेंक पर औसत = ${win} × 1/6 = ${fmt(win / 6)} अंक।`,
        `P(6) = 1/6, so in ${trials} rolls a 6 is expected about ${trials} × 1/6 = ${trials / 6} times. Total points ≈ ${trials / 6} × ${win} = ${fmt(trials * p * win)}. Average per roll = ${win} × 1/6 = ${fmt(win / 6)} points.`);
    },
    // table-graph: bag composition from probability ratio
    (r) => {
      const [a, b] = pick(r, [[2, 3], [3, 5], [1, 4], [3, 4]] as const);
      const unit = ri(r, 2, 5);
      const total = (a + b) * unit;
      return mk("ch15-theoretical", "table-graph", `लाल ${a * unit}, नीली ${b * unit}`,
        `थैले में सिर्फ़ लाल और नीली गोलियाँ हैं, कुल ${total}। तालिका में P(लाल) = ${frac(a, a + b)} दिया है। तालिका पढ़कर लाल और नीली गोलियों की संख्या निकालिए।`,
        `A bag has only red and blue marbles, ${total} in all. A table gives P(red) = ${frac(a, a + b)}. Reading the table, find the numbers of red and blue marbles.`,
        `P(लाल) = लाल/${total} = ${frac(a, a + b)}, इसलिए लाल = ${total} × ${a}/${a + b} = ${a * unit}। नीली = ${total} − ${a * unit} = ${b * unit}।`,
        `P(red) = red/${total} = ${frac(a, a + b)}, so red = ${total} × ${a}/${a + b} = ${a * unit}. Blue = ${total} − ${a * unit} = ${b * unit}.`);
    },
    // statement: complement probability
    (r) => {
      const [num, den] = pick(r, [[2, 7], [3, 8], [4, 9]] as const);
      const [hn, en] = nm(r);
      return mk("ch15-theoretical", "statement", `गलत; P(नहीं) = ${frac(den - num, den)}`,
        `किसी घटना की प्रायिकता ${num}/${den} है। ${hn} ने कहा — "घटना न घटने की प्रायिकता 1 + ${num}/${den} होगी।" सही या गलत? सही मान तर्क सहित निकालिए।`,
        `An event has probability ${num}/${den}. ${en} said: "The probability of the event not happening will be 1 + ${num}/${den}." True or false? Find the correct value with reasoning.`,
        `गलत — प्रायिकता 1 से बड़ी हो ही नहीं सकती। घटना या तो घटेगी या नहीं, इसलिए P(नहीं) = 1 − ${num}/${den} = ${frac(den - num, den)}।`,
        `False — a probability can never exceed 1. The event either happens or it does not, so P(not) = 1 − ${num}/${den} = ${frac(den - num, den)}.`);
    },
    // reverse: counts from total and probability of one colour
    (r) => {
      const [num, den] = pick(r, [[3, 8], [2, 5], [5, 12], [3, 10]] as const);
      const unit = ri(r, 2, 4);
      const total = den * unit, red = num * unit;
      return mk("ch15-theoretical", "reverse", `लाल ${red}, अन्य ${total - red}`,
        `थैले में कुल ${total} गोलियाँ हैं और लाल गोली आने की प्रायिकता ${num}/${den} है। लाल गोलियों और बाकी गोलियों की संख्या उलटी सोच से निकालिए।`,
        `A bag has ${total} marbles in all and the probability of drawing a red marble is ${num}/${den}. By reverse thinking, find the number of red marbles and of the other marbles.`,
        `लाल/${total} = ${num}/${den}, इसलिए लाल = ${total} × ${num}/${den} = ${red}। बाकी = ${total} − ${red} = ${total - red}।`,
        `Red/${total} = ${num}/${den}, so red = ${total} × ${num}/${den} = ${red}. The others number ${total} − ${red} = ${total - red}.`);
    },
    // mistake: face cards count
    (r) => {
      const [hn, en] = nm(r);
      const which = pick(r, ["face", "king"] as const);
      const fav = which === "face" ? 12 : 4;
      const wrongFav = which === "face" ? 3 : 1;
      const labelHi = which === "face" ? "तस्वीर वाला पत्ता" : "बादशाह";
      const labelEn = which === "face" ? "a face card" : "a king";
      return mk("ch15-theoretical", "mistake", `${frac(fav, 52)}`,
        `52 पत्तों से ${labelHi} आने की प्रायिकता निकालते समय ${hn} ने अनुकूल पत्ते ${wrongFav} गिने। गलती समझाइए और सही प्रायिकता निकालिए।`,
        `While finding the probability of ${labelEn} from 52 cards, ${en} counted ${wrongFav} favourable card(s). Explain the mistake and find the correct probability.`,
        `${hn} ने सिर्फ़ एक रंग/प्रकार गिना, जबकि गड्डी में 4 प्रकार (suit) होते हैं। अनुकूल पत्ते = ${wrongFav} × 4 = ${fav}। प्रायिकता = ${fav}/52 = ${frac(fav, 52)}।`,
        `${en} counted only one suit, but the deck has 4 suits. Favourable cards = ${wrongFav} × 4 = ${fav}. Probability = ${fav}/52 = ${frac(fav, 52)}.`);
    },
    // pattern: first head within three tosses
    (r) => {
      const n = pick(r, [2, 3, 4]);
      const p = 1 - 1 / 2 ** n;
      const terms = Array.from({ length: n }, (_, i) => `1/${2 ** (i + 1)}`).join(" + ");
      return mk("ch15-theoretical", "pattern", `${frac(2 ** n - 1, 2 ** n)}`,
        `सिक्का उछालने पर पहला चित पहली बार में आने की प्रायिकता 1/2, दूसरी बार में पहली बार चित आने की 1/4, तीसरी बार में 1/8 है। पैटर्न से बताइए कि ${n} उछालों के अंदर कम से कम एक चित आने की प्रायिकता कितनी है।`,
        `On tossing a coin, the probability that the first head comes on toss 1 is 1/2, on toss 2 is 1/4, on toss 3 is 1/8. Using the pattern, find the probability of at least one head within ${n} tosses.`,
        `प्रायिकता = ${terms} = ${frac(2 ** n - 1, 2 ** n)}। दूसरी सोच: कोई चित न आए इसकी प्रायिकता (1/2)^${n} = 1/${2 ** n}, इसलिए कम से कम एक चित = 1 − 1/${2 ** n} = ${frac(2 ** n - 1, 2 ** n)}।`,
        `Probability = ${terms} = ${frac(2 ** n - 1, 2 ** n)}. Another way: probability of no head is (1/2)^${n} = 1/${2 ** n}, so at least one head has probability 1 − 1/${2 ** n} = ${frac(2 ** n - 1, 2 ** n)}.`);
    },
    // real-life: choosing between two games
    (r) => {
      const target = pick(r, [5, 6]);
      const pDie = frac(7 - target, 6);
      return mk("ch15-theoretical", "real-life", target === 5 ? `पासे वाला खेल बेहतर है (${pDie} > 1/4)` : `सिक्कों वाला खेल बेहतर है (1/4 > ${pDie})`,
        `दो खेल हैं: खेल A में पासे पर ${target} या उससे बड़ा अंक लाना है, खेल B में दो सिक्कों पर दोनों चित लाने हैं। किस खेल में जीतने की प्रायिकता ज़्यादा है? गणना से बताइए।`,
        `There are two games: in game A you must roll ${target} or more on a die; in game B you must get heads on both of two coins. In which game is the probability of winning higher? Decide with calculation.`,
        `खेल A: अनुकूल अंक ${7 - target} हैं, प्रायिकता = ${7 - target}/6 = ${pDie}। खेल B: परिणाम HH, HT, TH, TT में से 1 अनुकूल, प्रायिकता = 1/4। ${target === 5 ? `${pDie} > 1/4, इसलिए पासे वाला खेल बेहतर है।` : `1/4 > ${pDie}, इसलिए सिक्कों वाला खेल बेहतर है।`}`,
        `Game A: there are ${7 - target} favourable numbers, probability = ${7 - target}/6 = ${pDie}. Game B: 1 favourable outcome out of HH, HT, TH, TT, probability = 1/4. ${target === 5 ? `Since ${pDie} > 1/4, the dice game is better.` : `Since 1/4 > ${pDie}, the coin game is better.`}`);
    },
    // why-proof: spinner probabilities sum to 1
    (r) => {
      const angles = pick(r, [[90, 120, 150], [60, 120, 180], [90, 90, 180]] as const);
      const probs = angles.map((a) => frac(a, 360));
      return mk("ch15-theoretical", "why-proof", `P = ${probs.join(", ")}; योग 1`,
        `एक पहिए के तीन भागों के कोण ${angles[0]}°, ${angles[1]}° और ${angles[2]}° हैं। तीनों भागों पर रुकने की प्रायिकताएँ निकालिए और दिखाइए कि योग 1 है। यह हमेशा क्यों होगा?`,
        `A spinner has three sectors with angles ${angles[0]}°, ${angles[1]}° and ${angles[2]}°. Find the probabilities of stopping on each sector and show that they sum to 1. Why will this always happen?`,
        `प्रायिकताएँ: ${angles[0]}/360 = ${probs[0]}, ${angles[1]}/360 = ${probs[1]}, ${angles[2]}/360 = ${probs[2]}। योग = (${angles[0]}+${angles[1]}+${angles[2]})/360 = 360/360 = 1। हमेशा इसलिए, क्योंकि सारे भाग मिलकर पूरा वृत्त (360°) बनाते हैं — कोई परिणाम छूटता नहीं।`,
        `Probabilities: ${angles[0]}/360 = ${probs[0]}, ${angles[1]}/360 = ${probs[1]}, ${angles[2]}/360 = ${probs[2]}. Sum = (${angles[0]}+${angles[1]}+${angles[2]})/360 = 360/360 = 1. This always happens because the sectors together make the whole circle (360°) — no outcome is left out.`);
    },
    // two-concept: even or prime on a die (overlap)
    (r) => {
      const which = pick(r, ["even-prime", "odd-prime"] as const);
      const fav = which === "even-prime" ? [2, 3, 4, 5, 6] : [1, 2, 3, 5];
      const labelHi = which === "even-prime" ? "सम या अभाज्य" : "विषम या अभाज्य";
      const labelEn = which === "even-prime" ? "even or prime" : "odd or prime";
      return mk("ch15-theoretical", "two-concept", `${frac(fav.length, 6)}`,
        `पासा फेंकने पर अंक ${labelHi} हो, इसकी प्रायिकता निकालिए। ध्यान दीजिए — कोई अंक दोनों में आ सकता है, उसे दो बार मत गिनिए। अनुकूल अंक लिखकर दिखाइए।`,
        `A die is thrown. Find the probability that the number is ${labelEn}. Careful — a number may belong to both groups; do not count it twice. List the favourable numbers.`,
        `अनुकूल अंक: ${fav.join(", ")} — कुल ${fav.length} अंक। प्रायिकता = ${fav.length}/6 = ${frac(fav.length, 6)}। उभयनिष्ठ अंक (${which === "even-prime" ? "जैसे 2, जो सम भी है और अभाज्य भी" : "जैसे 3 और 5, जो विषम भी हैं और अभाज्य भी"}) एक ही बार गिना गया है।`,
        `Favourable numbers: ${fav.join(", ")} — ${fav.length} numbers in all. Probability = ${fav.length}/6 = ${frac(fav.length, 6)}. A common number (${which === "even-prime" ? "such as 2, which is both even and prime" : "such as 3 and 5, which are both odd and prime"}) is counted only once.`);
    },
    // estimate/graph: experimental frequency bar chart vs theoretical
    (r) => {
      const total = 60;
      const six = pick(r, [7, 8, 13, 14]);
      const rest = total - six;
      return mk("ch15-theoretical", "estimate", `प्रायोगिक P(6) = ${frac(six, total)}, सैद्धांतिक 1/6`,
        `पासा ${total} बार फेंकने के स्तंभ-ग्राफ़ में अंक 6 कुल ${six} बार आया (बाकी अंक कुल ${rest} बार)। प्रायोगिक प्रायिकता P(6) निकालिए और सैद्धांतिक प्रायिकता से तुलना कीजिए। अपेक्षित बारंबारता कितनी थी?`,
        `In a bar chart of ${total} die throws, the number 6 appeared ${six} times (the other numbers ${rest} times in total). Find the experimental probability P(6) and compare it with the theoretical probability. What was the expected frequency?`,
        `प्रायोगिक P(6) = ${six}/${total} = ${frac(six, total)}। सैद्धांतिक P(6) = 1/6, अपेक्षित बारंबारता = ${total} × 1/6 = 10। असली ${six} अपेक्षित 10 के पास है — अंतर संयोग का है, पासा खराब होने का सबूत नहीं।`,
        `Experimental P(6) = ${six}/${total} = ${frac(six, total)}. Theoretical P(6) = 1/6, expected frequency = ${total} × 1/6 = 10. The actual ${six} is near the expected 10 — the difference is due to chance, not proof of a biased die.`);
    },
    // statement: probability 0 and 1 meanings
    (r) => {
      const impossible = pick(r, [7, 8, 0]);
      return mk("ch15-theoretical", "statement", `P(${impossible}) = 0, P(7 से छोटा) = 1`,
        `कथन: "प्रायिकता 0 का अर्थ है घटना बहुत मुश्किल है, और प्रायिकता 1 का अर्थ है घटना लगभग पक्की है।" पासे के उदाहरण से सही या गलत बताइए: P(अंक ${impossible}) और P(अंक 7 से छोटा) निकालिए।`,
        `Statement: "Probability 0 means the event is very difficult, and probability 1 means it is almost certain." Test this with a die: find P(number ${impossible}) and P(number less than 7).`,
        `कथन कमज़ोर है — 0 और 1 ठीक-ठीक अर्थ रखते हैं। पासे पर ${impossible} आ ही नहीं सकता, इसलिए P(${impossible}) = 0/6 = 0 (असंभव)। हर अंक 7 से छोटा होता है, इसलिए P(7 से छोटा) = 6/6 = 1 (निश्चित)।`,
        `The statement is too weak — 0 and 1 have exact meanings. ${impossible} can never appear on a die, so P(${impossible}) = 0/6 = 0 (impossible). Every number is less than 7, so P(less than 7) = 6/6 = 1 (certain).`);
    },
  ],
};
