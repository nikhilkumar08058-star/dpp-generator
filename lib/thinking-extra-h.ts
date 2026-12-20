// Thinking-angle templates (set H): chapters ch06–ch10, 60 per chapter.
// Common-core topics only. Directions rotate: direct, reverse, mistake,
// pattern, real-life, why-proof, two-concept, estimate, table-graph, statement.
// Every answer is computed in code from the numbers printed in the question.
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
];
const nm = (r: () => number) => pick(r, NAMES);
const TRIPLES: readonly (readonly [number, number, number])[] = [
  [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25],
  [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61],
];
const trip = (r: () => number) => pick(r, TRIPLES);
const SQ3 = 1.732;

export const THINKING_EXTRA_H: Record<string, Template[]> = {
  // ================= ch06 Triangles =================
  ch06: [
    // 1 direct similar: scaled triple, corresponding side + perimeter
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 14), s = ri(r, 2, 9);
      return mk("ch06-similar", "direct", `संगत भुजा ${a * k * s} सेमी, परिमाप ${(a + b + c) * k * s} सेमी`,
        `△ABC की भुजाएँ ${a * k}, ${b * k}, ${c * k} सेमी हैं। △PQR इससे समरूप है और हर भुजा ${s} गुनी है। सबसे छोटी भुजा की संगत भुजा और △PQR का परिमाप निकालिए।`,
        `Triangle ABC has sides ${a * k}, ${b * k}, ${c * k} cm. Triangle PQR is similar to it with every side ${s} times as long. Find the side corresponding to the shortest side and the perimeter of PQR.`,
        `सबसे छोटी भुजा ${a * k} की संगत भुजा = ${a * k} × ${s} = ${a * k * s} सेमी। परिमाप भी ${s} गुना होगा: ${s} × ${(a + b + c) * k} = ${(a + b + c) * k * s} सेमी।`,
        `The side corresponding to the shortest side ${a * k} is ${a * k} × ${s} = ${a * k * s} cm. The perimeter also scales by ${s}: ${s} × ${(a + b + c) * k} = ${(a + b + c) * k * s} cm.`); },
    // 2 reverse bpt: EC given find AE
    (r) => { const p = ri(r, 2, 9); let q = ri(r, 2, 9); if (q === p) q += 1; const u = ri(r, 2, 12), v = ri(r, 2, 12);
      return mk("ch06-bpt", "reverse", `AE = ${p * v} सेमी`,
        `△ABC में DE ∥ BC है, D भुजा AB पर और E भुजा AC पर है। AD = ${p * u} सेमी, DB = ${q * u} सेमी और EC = ${q * v} सेमी है। उलटी सोच से AE निकालिए।`,
        `In triangle ABC, DE ∥ BC with D on AB and E on AC. AD = ${p * u} cm, DB = ${q * u} cm and EC = ${q * v} cm. Working backwards, find AE.`,
        `BPT से AD/DB = AE/EC, यानी ${p}/${q} = AE/${q * v}। इसलिए AE = ${p}/${q} × ${q * v} = ${p * v} सेमी।`,
        `By BPT, AD/DB = AE/EC, i.e. ${p}/${q} = AE/${q * v}. Hence AE = ${p}/${q} × ${q * v} = ${p * v} cm.`); },
    // 3 mistake criteria: AAA = congruence claim
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20), s = ri(r, 2, 6); const [h, e] = nm(r);
      return mk("ch06-criteria", "mistake", `समरूप हैं, सर्वांगसम नहीं; तीसरी भुजा ${c * k * s} सेमी`,
        `${h} कहता है: "दो त्रिभुजों के तीनों कोण बराबर हैं, इसलिए वे सर्वांगसम हैं।" एक त्रिभुज की भुजाएँ ${a * k}, ${b * k}, ${c * k} सेमी और दूसरे की ${a * k * s}, ${b * k * s} सेमी तथा तीसरी अज्ञात है, कोण बराबर हैं। गलती पकड़िए और तीसरी भुजा निकालिए।`,
        `${e} says: "All three angles of two triangles are equal, so they are congruent." One triangle has sides ${a * k}, ${b * k}, ${c * k} cm; the other has sides ${a * k * s}, ${b * k * s} cm and an unknown third side, with equal angles. Spot the mistake and find the third side.`,
        `AAA से केवल समरूपता मिलती है, सर्वांगसमता नहीं — आकार एक जैसा है, माप ${s} गुना है। तीसरी भुजा = ${c * k} × ${s} = ${c * k * s} सेमी, जो ${c * k} से अलग है।`,
        `AAA gives similarity, not congruence — the shape is the same but the size is ${s} times. The third side is ${c * k} × ${s} = ${c * k * s} cm, different from ${c * k} cm.`); },
    // 4 pattern similar: perimeter vs scale table
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18); const per = (a + b + c) * k; const s = ri(r, 5, 12);
      return mk("ch06-similar", "pattern", `${per * s} सेमी`,
        `तालिका: एक त्रिभुज का परिमाप ${per} सेमी है। समरूप त्रिभुज भुजाएँ 2 गुनी करने पर परिमाप ${2 * per} सेमी, 3 गुनी पर ${3 * per} सेमी, 4 गुनी पर ${4 * per} सेमी होता है। पैटर्न से भुजाएँ ${s} गुनी करने पर परिमाप बताइए और नियम लिखिए।`,
        `Table: a triangle has perimeter ${per} cm. Similar triangles with sides 2 times give perimeter ${2 * per} cm, 3 times give ${3 * per} cm, 4 times give ${4 * per} cm. Using the pattern, give the perimeter when sides are ${s} times, and state the rule.`,
        `परिमाप भुजाओं के गुणक के समानुपाती है: गुणक ${s} पर परिमाप = ${s} × ${per} = ${per * s} सेमी। नियम: परिमापों का अनुपात = भुजाओं का अनुपात।`,
        `Perimeter is proportional to the side multiplier: for multiplier ${s}, perimeter = ${s} × ${per} = ${per * s} cm. Rule: ratio of perimeters = ratio of corresponding sides.`); },
    // 5 real-life similar: tree shadow
    (r) => { const ph = ri(r, 2, 6), ps = ri(r, 3, 9), ts = ps * ri(r, 3, 11);
      return mk("ch06-similar", "real-life", `पेड़ की ऊँचाई ${fmt(ph * ts / ps)} मी`,
        `एक खंभे की ऊँचाई ${ph} मी है और उसी समय उसकी परछाई ${ps} मी है। पास के पेड़ की परछाई ${ts} मी है। समरूप त्रिभुजों की सोच से पेड़ की ऊँचाई निकालिए और बताइए कि त्रिभुज समरूप क्यों हैं।`,
        `A pole is ${ph} m tall and its shadow at the same time is ${ps} m. The shadow of a nearby tree is ${ts} m. Using similar triangles, find the height of the tree and say why the triangles are similar.`,
        `सूर्य की किरणें समांतर हैं, इसलिए दोनों समकोण त्रिभुजों के कोण बराबर हैं (AA)। ऊँचाई/परछाई बराबर: पेड़ = ${ph} × ${ts}/${ps} = ${fmt(ph * ts / ps)} मी।`,
        `Sun rays are parallel, so the two right triangles have equal angles (AA). Height/shadow is the same: tree = ${ph} × ${ts}/${ps} = ${fmt(ph * ts / ps)} m.`); },
    // 6 why-proof criteria: AA third angle
    (r) => { const a1 = ri(r, 25, 70), a2 = ri(r, 25, 70); const a3 = 180 - a1 - a2;
      return mk("ch06-criteria", "why-proof", `तीसरा कोण ${a3}°, त्रिभुज समरूप हैं`,
        `△ABC के कोण ${a1}° और ${a2}° हैं। △PQR के दो कोण भी ${a1}° और ${a2}° हैं। दोनों का तीसरा कोण निकालिए और कारण लिखिए कि AA कसौटी में केवल दो कोण जाँचना क्यों काफी है।`,
        `Triangle ABC has angles ${a1}° and ${a2}°. Triangle PQR also has two angles ${a1}° and ${a2}°. Find the third angle of each and explain why checking only two angles is enough in the AA criterion.`,
        `तीसरा कोण = 180° − ${a1}° − ${a2}° = ${a3}°, दोनों में यही होगा क्योंकि कोणों का योग 180° होता है। इसलिए दो कोण बराबर होते ही तीसरा अपने-आप बराबर हो जाता है और त्रिभुज समरूप हैं।`,
        `The third angle is 180° − ${a1}° − ${a2}° = ${a3}° in both, since angles sum to 180°. So once two angles match, the third automatically matches and the triangles are similar.`); },
    // 7 two-concept bpt midpoint theorem
    (r) => { const bc = ri(r, 6, 30) * 2, ab = ri(r, 5, 25) * 2;
      return mk("ch06-bpt", "two-concept", `DE = ${bc / 2} सेमी, AD = ${ab / 2} सेमी`,
        `△ABC में D और E क्रमशः AB और AC के मध्य-बिंदु हैं। BC = ${bc} सेमी और AB = ${ab} सेमी है। DE और AD निकालिए, और बताइए कि DE, BC के समांतर क्यों है।`,
        `In triangle ABC, D and E are the midpoints of AB and AC. BC = ${bc} cm and AB = ${ab} cm. Find DE and AD, and state why DE is parallel to BC.`,
        `मध्य-बिंदु प्रमेय: DE = BC/2 = ${bc / 2} सेमी और DE ∥ BC, क्योंकि AD/DB = AE/EC = 1 (BPT का विलोम)। AD = AB/2 = ${ab / 2} सेमी।`,
        `Midpoint theorem: DE = BC/2 = ${bc / 2} cm and DE ∥ BC because AD/DB = AE/EC = 1 (converse of BPT). AD = AB/2 = ${ab / 2} cm.`); },
    // 8 estimate similar: measured sides approx scale
    (r) => { const s = ri(r, 3, 8), a = ri(r, 6, 20); const meas = a * s + pick(r, [0.3, -0.4, 0.5]); const b = ri(r, 5, 18);
      return mk("ch06-similar", "estimate", `गुणक लगभग ${s}, दूसरी भुजा लगभग ${b * s} सेमी`,
        `दो समरूप त्रिभुजों में संगत भुजाएँ ${a} सेमी और नाप में ${fmt(meas)} सेमी मिलीं (नाप में छोटी गलती संभव है)। गुणक का अंदाज़ा लगाइए और छोटी भुजा ${b} सेमी की संगत भुजा का अंदाज़ा दीजिए।`,
        `In two similar triangles, corresponding sides are ${a} cm and measured as ${fmt(meas)} cm (small measuring error is possible). Estimate the scale factor and estimate the side corresponding to a side of ${b} cm.`,
        `${fmt(meas)} ÷ ${a} ≈ ${fmt(meas / a)}, जो पूर्णांक ${s} के सबसे पास है। इसलिए गुणक लगभग ${s} और संगत भुजा लगभग ${b} × ${s} = ${b * s} सेमी।`,
        `${fmt(meas)} ÷ ${a} ≈ ${fmt(meas / a)}, closest to the integer ${s}. So the scale factor is about ${s} and the corresponding side is about ${b} × ${s} = ${b * s} cm.`); },
    // 9 table-graph bpt missing EC
    (r) => { const p = ri(r, 2, 8); let q = ri(r, 2, 8); if (q === p) q += 2; const u = ri(r, 2, 10), v = ri(r, 2, 10);
      return mk("ch06-bpt", "table-graph", `EC = ${q * v} सेमी`,
        `तालिका पढ़िए: △ABC में DE ∥ BC है। AD = ${p * u} सेमी, DB = ${q * u} सेमी, AE = ${p * v} सेमी, EC = ? तालिका का अनुपात पहचानकर EC भरिए और अनुपात सरल रूप में लिखिए।`,
        `Read the table: in triangle ABC, DE ∥ BC. AD = ${p * u} cm, DB = ${q * u} cm, AE = ${p * v} cm, EC = ? Recognise the ratio in the table, fill in EC, and write the ratio in simplest form.`,
        `AD/DB = ${p * u}/${q * u} = ${frac(p, q)}। BPT से AE/EC भी यही है, इसलिए EC = ${p * v} ÷ (${frac(p, q)}) = ${q * v} सेमी।`,
        `AD/DB = ${p * u}/${q * u} = ${frac(p, q)}. By BPT, AE/EC is the same, so EC = ${p * v} ÷ (${frac(p, q)}) = ${q * v} cm.`); },
    // 10 statement criteria SSS check
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20), s = ri(r, 2, 7);
      return mk("ch06-criteria", "statement", `सही है; अनुपात ${s}:1`,
        `कथन: "भुजाओं ${a * k}, ${b * k}, ${c * k} सेमी और ${a * k * s}, ${b * k * s}, ${c * k * s} सेमी वाले त्रिभुज समरूप हैं।" सही या गलत? तीनों अनुपात लिखकर जाँचिए और कसौटी का नाम दीजिए।`,
        `Statement: "Triangles with sides ${a * k}, ${b * k}, ${c * k} cm and ${a * k * s}, ${b * k * s}, ${c * k * s} cm are similar." True or false? Check by writing all three ratios and name the criterion.`,
        `सही है। अनुपात: ${a * k * s}/${a * k} = ${s}, ${b * k * s}/${b * k} = ${s}, ${c * k * s}/${c * k} = ${s} — तीनों बराबर, इसलिए SSS समरूपता कसौटी से त्रिभुज समरूप हैं।`,
        `True. The ratios are ${a * k * s}/${a * k} = ${s}, ${b * k * s}/${b * k} = ${s}, ${c * k * s}/${c * k} = ${s} — all equal, so the triangles are similar by the SSS similarity criterion.`); },
    // 11 direct bpt find DB
    (r) => { const p = ri(r, 2, 9); let q = ri(r, 2, 9); if (q === p) q += 1; const u = ri(r, 2, 11), v = ri(r, 2, 11);
      return mk("ch06-bpt", "direct", `DB = ${q * u} सेमी`,
        `△ABC में DE ∥ BC है। AD = ${p * u} सेमी, AE = ${p * v} सेमी और EC = ${q * v} सेमी है। DB निकालिए।`,
        `In triangle ABC, DE ∥ BC. AD = ${p * u} cm, AE = ${p * v} cm and EC = ${q * v} cm. Find DB.`,
        `AE/EC = ${p * v}/${q * v} = ${frac(p, q)}। BPT से AD/DB भी यही है, इसलिए DB = ${p * u} ÷ (${frac(p, q)}) = ${q * u} सेमी।`,
        `AE/EC = ${p * v}/${q * v} = ${frac(p, q)}. By BPT, AD/DB is the same, so DB = ${p * u} ÷ (${frac(p, q)}) = ${q * u} cm.`); },
    // 12 reverse similar area ratio -> scale and side
    (r) => { const s = ri(r, 2, 9), a = ri(r, 4, 18);
      return mk("ch06-similar", "reverse", `गुणक ${s}, संगत भुजा ${a * s} सेमी`,
        `दो समरूप त्रिभुजों के क्षेत्रफलों का अनुपात (बड़ा : छोटा) ${s * s}:1 है। छोटे त्रिभुज की एक भुजा ${a} सेमी है। उलटी सोच से भुजाओं का गुणक और संगत भुजा निकालिए।`,
        `The ratio of areas of two similar triangles (larger : smaller) is ${s * s}:1. A side of the smaller triangle is ${a} cm. Working backwards, find the side multiplier and the corresponding side.`,
        `क्षेत्रफल अनुपात गुणक का वर्ग होता है, इसलिए गुणक = √${s * s} = ${s}। संगत भुजा = ${a} × ${s} = ${a * s} सेमी।`,
        `The area ratio is the square of the multiplier, so the multiplier is √${s * s} = ${s}. The corresponding side is ${a} × ${s} = ${a * s} cm.`); },
    // 13 mistake bpt inverted ratio
    (r) => { const p = ri(r, 2, 7); let q = ri(r, 3, 9); if (q === p) q += 1; const u = ri(r, 2, 9), v = ri(r, 2, 9); const [h, e] = nm(r);
      return mk("ch06-bpt", "mistake", `EC = ${q * v} सेमी`,
        `DE ∥ BC, AD = ${p * u} सेमी, DB = ${q * u} सेमी, AE = ${p * v} सेमी है। ${h} ने EC = AE × AD/DB = ${fmt(p * v * p / q)} सेमी लिखा। गलती बताइए और सही EC निकालिए।`,
        `DE ∥ BC, AD = ${p * u} cm, DB = ${q * u} cm, AE = ${p * v} cm. ${e} wrote EC = AE × AD/DB = ${fmt(p * v * p / q)} cm. Point out the mistake and find the correct EC.`,
        `अनुपात उलट गया है: AD/DB = AE/EC से EC = AE × DB/AD होता है, AD/DB नहीं। EC = ${p * v} × ${q * u}/${p * u} = ${q * v} सेमी।`,
        `The ratio is inverted: from AD/DB = AE/EC we get EC = AE × DB/AD, not AD/DB. So EC = ${p * v} × ${q * u}/${p * u} = ${q * v} cm.`); },
    // 14 pattern criteria scaled triples table
    (r) => { const [a, b, c] = trip(r); const s = ri(r, 5, 12);
      return mk("ch06-criteria", "pattern", `${a * s}, ${b * s}, ${c * s} सेमी`,
        `तालिका: समरूप त्रिभुजों की भुजाएँ (${a}, ${b}, ${c}), (${2 * a}, ${2 * b}, ${2 * c}), (${3 * a}, ${3 * b}, ${3 * c}) सेमी हैं। पैटर्न से गुणक ${s} वाले त्रिभुज की भुजाएँ बताइए और बताइए कि ये सब समरूप क्यों हैं।`,
        `Table: similar triangles have sides (${a}, ${b}, ${c}), (${2 * a}, ${2 * b}, ${2 * c}), (${3 * a}, ${3 * b}, ${3 * c}) cm. Using the pattern, give the sides for multiplier ${s} and say why all of them are similar.`,
        `गुणक ${s} पर भुजाएँ ${a * s}, ${b * s}, ${c * s} सेमी। हर त्रिभुज में भुजाओं का अनुपात ${a}:${b}:${c} ही रहता है, इसलिए SSS से सब समरूप हैं।`,
        `For multiplier ${s} the sides are ${a * s}, ${b * s}, ${c * s} cm. In every triangle the side ratio stays ${a}:${b}:${c}, so by SSS all are similar.`); },
    // 15 real-life similar map plot
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20), sc = pick(r, [10, 20, 25, 50]);
      return mk("ch06-similar", "real-life", `${a * k * sc} मी, ${b * k * sc} मी, ${c * k * sc} मी; बाड़ ${(a + b + c) * k * sc} मी`,
        `नक्शे पर त्रिभुजाकार प्लॉट की भुजाएँ ${a * k}, ${b * k}, ${c * k} सेमी हैं और पैमाना 1 सेमी = ${sc} मी है। असली प्लॉट की भुजाएँ और चारों ओर बाड़ की कुल लंबाई निकालिए।`,
        `On a map, a triangular plot has sides ${a * k}, ${b * k}, ${c * k} cm and the scale is 1 cm = ${sc} m. Find the real sides of the plot and the total length of fencing around it.`,
        `असली भुजाएँ: ${a * k}×${sc} = ${a * k * sc} मी, ${b * k}×${sc} = ${b * k * sc} मी, ${c * k}×${sc} = ${c * k * sc} मी। बाड़ = योग = ${(a + b + c) * k * sc} मी। नक्शा और प्लॉट समरूप हैं, इसलिए अनुपात बना रहता है।`,
        `Real sides: ${a * k}×${sc} = ${a * k * sc} m, ${b * k}×${sc} = ${b * k * sc} m, ${c * k}×${sc} = ${c * k * sc} m. Fencing = sum = ${(a + b + c) * k * sc} m. Map and plot are similar, so ratios are preserved.`); },
    // 16 why-proof bpt parallel ratio reason
    (r) => { const p = ri(r, 2, 8); let q = ri(r, 2, 8); if (q === p) q += 1; const u = ri(r, 2, 10), v = ri(r, 2, 10);
      return mk("ch06-bpt", "why-proof", `EC = ${q * v} सेमी`,
        `△ABC में DE ∥ BC, AD = ${p * u} सेमी, DB = ${q * u} सेमी, AE = ${p * v} सेमी है। EC निकालिए और कारण लिखिए कि समांतर रेखा दोनों भुजाओं को एक ही अनुपात में क्यों काटती है (समरूप त्रिभुज से जोड़कर)।`,
        `In triangle ABC, DE ∥ BC, AD = ${p * u} cm, DB = ${q * u} cm, AE = ${p * v} cm. Find EC and explain why a line parallel to one side cuts the other two sides in the same ratio (link it to similar triangles).`,
        `DE ∥ BC से संगत कोण बराबर हैं, इसलिए △ADE ~ △ABC (AA)। इससे AD/AB = AE/AC मिलता है, जिससे AD/DB = AE/EC बनता है। ${p}/${q} = ${p * v}/EC, इसलिए EC = ${q * v} सेमी।`,
        `DE ∥ BC gives equal corresponding angles, so triangle ADE ~ ABC (AA). Hence AD/AB = AE/AC, which gives AD/DB = AE/EC. So ${p}/${q} = ${p * v}/EC and EC = ${q * v} cm.`); },
    // 17 two-concept similar + Pythagoras
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20), s = ri(r, 2, 8);
      return mk("ch06-similar", "two-concept", `कर्ण ${c * k * s} सेमी`,
        `एक समकोण त्रिभुज की समकोण बनाने वाली भुजाएँ ${a * k} सेमी और ${b * k} सेमी हैं। इससे समरूप बड़े त्रिभुज की भुजाएँ ${s} गुनी हैं। बड़े त्रिभुज का कर्ण दो चरणों में निकालिए।`,
        `A right triangle has legs ${a * k} cm and ${b * k} cm. A larger similar triangle has sides ${s} times as long. Find the hypotenuse of the larger triangle in two steps.`,
        `पहला चरण: छोटे का कर्ण = √(${a * k}² + ${b * k}²) = ${c * k} सेमी। दूसरा चरण: बड़े का कर्ण = ${s} × ${c * k} = ${c * k * s} सेमी।`,
        `Step 1: small hypotenuse = √(${a * k}² + ${b * k}²) = ${c * k} cm. Step 2: large hypotenuse = ${s} × ${c * k} = ${c * k * s} cm.`); },
    // 18 estimate bpt approx ratio
    (r) => { const p = ri(r, 2, 6), q = ri(r, 3, 8), u = ri(r, 4, 9); const ad = p * u + 0.2, db = q * u - 0.3, ae = ri(r, 6, 20);
      return mk("ch06-bpt", "estimate", `अनुपात लगभग ${p}:${q}, EC लगभग ${fmt(ae * q / p)} सेमी`,
        `DE ∥ BC वाले चित्र में नाप से AD ≈ ${fmt(ad)} सेमी, DB ≈ ${fmt(db)} सेमी मिला और AE = ${ae} सेमी है। AD:DB का सरल अनुपात अंदाज़े से बताइए और EC का अंदाज़ा दीजिए।`,
        `In a figure with DE ∥ BC, measurements give AD ≈ ${fmt(ad)} cm, DB ≈ ${fmt(db)} cm and AE = ${ae} cm. Estimate the simple ratio AD:DB and estimate EC.`,
        `${fmt(ad)}:${fmt(db)} लगभग ${p * u}:${q * u} = ${p}:${q} है। BPT से EC ≈ AE × ${q}/${p} = ${ae} × ${q}/${p} ≈ ${fmt(ae * q / p)} सेमी।`,
        `${fmt(ad)}:${fmt(db)} is about ${p * u}:${q * u} = ${p}:${q}. By BPT, EC ≈ AE × ${q}/${p} = ${ae} × ${q}/${p} ≈ ${fmt(ae * q / p)} cm.`); },
    // 19 table-graph similar sides missing
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20), s = ri(r, 2, 8);
      return mk("ch06-similar", "table-graph", `${b * k * s} सेमी`,
        `तालिका पढ़िए: छोटा त्रिभुज — भुजाएँ ${a * k}, ${b * k}, ${c * k} सेमी। बड़ा समरूप त्रिभुज — भुजाएँ ${a * k * s}, ?, ${c * k * s} सेमी। तालिका से गुणक पहचानकर खाली भुजा भरिए।`,
        `Read the table: small triangle sides ${a * k}, ${b * k}, ${c * k} cm. Large similar triangle sides ${a * k * s}, ?, ${c * k * s} cm. Identify the multiplier from the table and fill in the missing side.`,
        `गुणक = ${a * k * s} ÷ ${a * k} = ${s} (जाँच: ${c * k * s} ÷ ${c * k} = ${s})। खाली भुजा = ${b * k} × ${s} = ${b * k * s} सेमी।`,
        `Multiplier = ${a * k * s} ÷ ${a * k} = ${s} (check: ${c * k * s} ÷ ${c * k} = ${s}). Missing side = ${b * k} × ${s} = ${b * k * s} cm.`); },
    // 20 statement equilateral similar + area ratio
    (r) => { const a = ri(r, 3, 15), s = ri(r, 2, 7);
      return mk("ch06-criteria", "statement", `सही है; क्षेत्रफल अनुपात ${s * s}:1`,
        `कथन: "सभी समबाहु त्रिभुज आपस में समरूप होते हैं।" भुजा ${a} सेमी और भुजा ${a * s} सेमी वाले समबाहु त्रिभुजों से जाँचिए: कथन सही है या गलत, और क्षेत्रफलों का अनुपात (बड़ा:छोटा) क्या है?`,
        `Statement: "All equilateral triangles are similar to each other." Check with equilateral triangles of sides ${a} cm and ${a * s} cm: is it true or false, and what is the ratio of areas (larger:smaller)?`,
        `सही है — हर समबाहु त्रिभुज के कोण 60°, 60°, 60° होते हैं, इसलिए AA से समरूप हैं। भुजा अनुपात ${s}:1 है, इसलिए क्षेत्रफल अनुपात ${s}²:1 = ${s * s}:1।`,
        `True — every equilateral triangle has angles 60°, 60°, 60°, so they are similar by AA. The side ratio is ${s}:1, so the area ratio is ${s}²:1 = ${s * s}:1.`); },
    // 21 direct criteria SAS similarity
    (r) => { const p = ri(r, 2, 8), u = ri(r, 2, 9), v = ri(r, 2, 9); const ang = pick(r, [40, 50, 60, 70, 80]);
      return mk("ch06-criteria", "direct", `समरूप हैं; संगत भुजा ${p * v} सेमी`,
        `△ABC में ∠A = ${ang}°, AB = ${u} सेमी, AC = ${v} सेमी है। △PQR में ∠P = ${ang}°, PQ = ${p * u} सेमी, PR = ${p * v} सेमी है। क्या ये समरूप हैं? कसौटी बताइए और AC की संगत भुजा की जाँच लिखिए।`,
        `In triangle ABC, angle A = ${ang}°, AB = ${u} cm, AC = ${v} cm. In triangle PQR, angle P = ${ang}°, PQ = ${p * u} cm, PR = ${p * v} cm. Are they similar? Name the criterion and check the side corresponding to AC.`,
        `∠A = ∠P और उसके आस-पास की भुजाओं का अनुपात PQ/AB = ${p}, PR/AC = ${p * v}/${v} = ${p} बराबर है। इसलिए SAS समरूपता से त्रिभुज समरूप हैं; AC की संगत भुजा PR = ${p * v} सेमी है।`,
        `Angle A = angle P and the sides around it are in the same ratio: PQ/AB = ${p}, PR/AC = ${p * v}/${v} = ${p}. So by SAS similarity they are similar; the side corresponding to AC is PR = ${p * v} cm.`); },
    // 22 reverse bpt whole AB + ratio -> parts
    (r) => { const p = ri(r, 2, 9); let q = ri(r, 2, 9); if (q === p) q += 1; const u = ri(r, 2, 12);
      return mk("ch06-bpt", "reverse", `AD = ${p * u} सेमी, DB = ${q * u} सेमी`,
        `△ABC में DE ∥ BC है और AD:DB = ${p}:${q} है। पूरी भुजा AB = ${(p + q) * u} सेमी है। AD और DB अलग-अलग निकालिए।`,
        `In triangle ABC, DE ∥ BC and AD:DB = ${p}:${q}. The whole side AB = ${(p + q) * u} cm. Find AD and DB separately.`,
        `कुल भाग ${p + q}, एक भाग = ${(p + q) * u} ÷ ${p + q} = ${u} सेमी। AD = ${p} × ${u} = ${p * u} सेमी, DB = ${q} × ${u} = ${q * u} सेमी।`,
        `Total parts ${p + q}, one part = ${(p + q) * u} ÷ ${p + q} = ${u} cm. AD = ${p} × ${u} = ${p * u} cm, DB = ${q} × ${u} = ${q * u} cm.`); },
    // 23 mistake area ratio = scale
    (r) => { const s = ri(r, 2, 9), area = ri(r, 5, 40); const [h, e] = nm(r);
      return mk("ch06-similar", "mistake", `${area * s * s} सेमी²`,
        `छोटे त्रिभुज का क्षेत्रफल ${area} सेमी² है और बड़े समरूप त्रिभुज की भुजाएँ ${s} गुनी हैं। ${h} ने बड़े का क्षेत्रफल ${area * s} सेमी² लिखा। गलती समझाइए और सही क्षेत्रफल निकालिए।`,
        `A small triangle has area ${area} cm² and a larger similar triangle has sides ${s} times as long. ${e} wrote the larger area as ${area * s} cm². Explain the mistake and find the correct area.`,
        `क्षेत्रफल भुजा-अनुपात के वर्ग के अनुपात में बढ़ता है, सीधे ${s} गुना नहीं। सही क्षेत्रफल = ${area} × ${s}² = ${area * s * s} सेमी²।`,
        `Area grows in the ratio of the square of the side ratio, not simply ${s} times. Correct area = ${area} × ${s}² = ${area * s * s} cm².`); },
    // 24 pattern bpt AD steps
    (r) => { const step = ri(r, 2, 7), base = ri(r, 3, 10), n = ri(r, 5, 10);
      return mk("ch06-bpt", "pattern", `EC = ${base + (n - 1) * step} सेमी`,
        `DE ∥ BC वाले चित्रों की श्रृंखला में EC के मान क्रम से ${base}, ${base + step}, ${base + 2 * step}, ${base + 3 * step} सेमी आते हैं (हर बार AD उसी मात्रा में बढ़ता है)। पैटर्न से ${n}वें चित्र में EC बताइए और नियम लिखिए।`,
        `In a series of figures with DE ∥ BC, the values of EC come as ${base}, ${base + step}, ${base + 2 * step}, ${base + 3 * step} cm (AD increases by the same amount each time). Using the pattern, give EC in the ${n}th figure and state the rule.`,
        `हर बार EC में ${step} सेमी जुड़ता है। ${n}वाँ मान = ${base} + (${n} − 1) × ${step} = ${base + (n - 1) * step} सेमी। कारण: BPT में EC, AD के समानुपाती है।`,
        `Each time EC increases by ${step} cm. The ${n}th value is ${base} + (${n} − 1) × ${step} = ${base + (n - 1) * step} cm. Reason: by BPT, EC is proportional to AD.`); },
    // 25 real-life criteria photo enlargement
    (r) => { const w = ri(r, 4, 15), hgt = ri(r, 5, 18), s = ri(r, 2, 6);
      return mk("ch06-criteria", "real-life", `नई ऊँचाई ${hgt * s} सेमी, क्षेत्रफल ${s * s} गुना`,
        `एक फोटो ${w} सेमी चौड़ी और ${hgt} सेमी ऊँची है। इसे बिना काटे ${s} गुना बड़ा छापना है, नई चौड़ाई ${w * s} सेमी रखी गई। नई ऊँचाई कितनी रखनी होगी ताकि फोटो बिगड़े नहीं, और क्षेत्रफल कितना गुना होगा?`,
        `A photo is ${w} cm wide and ${hgt} cm tall. It is to be printed ${s} times bigger without distortion, with new width ${w * s} cm. What must the new height be so the photo is not distorted, and by what factor does the area grow?`,
        `आकार न बिगड़े इसके लिए दोनों माप एक ही अनुपात में बढ़ें (समरूपता): नई ऊँचाई = ${hgt} × ${s} = ${hgt * s} सेमी। क्षेत्रफल ${s}² = ${s * s} गुना होगा।`,
        `To avoid distortion both dimensions must grow in the same ratio (similarity): new height = ${hgt} × ${s} = ${hgt * s} cm. The area grows by ${s}² = ${s * s} times.`); },
    // 26 why-proof perimeter ratio
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20), s = ri(r, 2, 8);
      return mk("ch06-similar", "why-proof", `परिमाप अनुपात ${s}:1`,
        `छोटे त्रिभुज की भुजाएँ ${a * k}, ${b * k}, ${c * k} सेमी और बड़े समरूप त्रिभुज की हर भुजा ${s} गुनी है। दोनों के परिमाप निकालकर दिखाइए कि परिमापों का अनुपात भुजाओं के अनुपात के बराबर क्यों होता है।`,
        `A small triangle has sides ${a * k}, ${b * k}, ${c * k} cm and a larger similar triangle has every side ${s} times as long. Find both perimeters and show why the ratio of perimeters equals the ratio of sides.`,
        `छोटा परिमाप = ${(a + b + c) * k} सेमी। बड़ा परिमाप = ${s}(${a * k} + ${b * k} + ${c * k}) = ${(a + b + c) * k * s} सेमी। हर भुजा से ${s} उभयनिष्ठ निकलता है, इसलिए अनुपात ${s}:1 है।`,
        `Small perimeter = ${(a + b + c) * k} cm. Large perimeter = ${s}(${a * k} + ${b * k} + ${c * k}) = ${(a + b + c) * k * s} cm. The factor ${s} comes out of every side, so the ratio is ${s}:1.`); },
    // 27 two-concept bpt + area ratio small/big
    (r) => { const p = ri(r, 2, 8); let q = ri(r, 2, 8); if (q === p) q += 1; const area = ri(r, 4, 30) * (p + q) * (p + q);
      return mk("ch06-bpt", "two-concept", `△ADE का क्षेत्रफल ${area * p * p / ((p + q) * (p + q))} सेमी²`,
        `△ABC में DE ∥ BC है और AD:DB = ${p}:${q} है। △ABC का क्षेत्रफल ${area} सेमी² है। △ADE का क्षेत्रफल निकालिए। संकेत: पहले AD/AB निकालिए।`,
        `In triangle ABC, DE ∥ BC and AD:DB = ${p}:${q}. The area of triangle ABC is ${area} cm². Find the area of triangle ADE. Hint: first find AD/AB.`,
        `AD/AB = ${p}/${p + q}। △ADE ~ △ABC, इसलिए क्षेत्रफल अनुपात = (${p}/${p + q})² = ${p * p}/${(p + q) * (p + q)}। क्षेत्रफल ADE = ${area} × ${p * p}/${(p + q) * (p + q)} = ${area * p * p / ((p + q) * (p + q))} सेमी²।`,
        `AD/AB = ${p}/${p + q}. Triangle ADE ~ ABC, so the area ratio is (${p}/${p + q})² = ${p * p}/${(p + q) * (p + q)}. Area of ADE = ${area} × ${p * p}/${(p + q) * (p + q)} = ${area * p * p / ((p + q) * (p + q))} cm².`); },
    // 28 estimate building height shadow approx
    (r) => { const ph = ri(r, 2, 5), ps = ri(r, 2, 6), bs = ri(r, 20, 60);
      return mk("ch06-similar", "estimate", `लगभग ${fmt(ph * bs / ps)} मी`,
        `खंभे की ऊँचाई ${ph} मी, परछाई ${ps} मी है। इमारत की परछाई लगभग ${bs} मी नापी गई। इमारत की ऊँचाई का अंदाज़ा दीजिए और बताइए कि उत्तर "लगभग" क्यों कहा जाएगा।`,
        `A pole is ${ph} m tall with shadow ${ps} m. A building's shadow is measured as about ${bs} m. Estimate the building's height and say why the answer is called "approximate".`,
        `ऊँचाई/परछाई = ${ph}/${ps}, इसलिए इमारत ≈ ${bs} × ${ph}/${ps} = ${fmt(ph * bs / ps)} मी। परछाई का नाप लगभग है और ज़मीन पूरी समतल न हो सकती है, इसलिए उत्तर अंदाज़ा है।`,
        `Height/shadow = ${ph}/${ps}, so the building is about ${bs} × ${ph}/${ps} = ${fmt(ph * bs / ps)} m. The shadow measurement is approximate and the ground may not be perfectly level, so the answer is an estimate.`); },
    // 29 table-graph criteria angles table
    (r) => { const a1 = ri(r, 30, 65), a2 = ri(r, 30, 65); const a3 = 180 - a1 - a2;
      return mk("ch06-criteria", "table-graph", `तीसरे कोण ${a3}° और ${a3}°, समरूप हैं`,
        `तालिका: △ABC के कोण ${a1}°, ${a2}°, ? और △PQR के कोण ${a2}°, ${a1}°, ? तालिका पूरी कीजिए और बताइए कि त्रिभुज समरूप हैं या नहीं, कसौटी सहित।`,
        `Table: angles of triangle ABC are ${a1}°, ${a2}°, ? and of triangle PQR are ${a2}°, ${a1}°, ? Complete the table and state whether the triangles are similar, with the criterion.`,
        `तीसरा कोण दोनों में 180° − ${a1}° − ${a2}° = ${a3}° है। दो-दो कोण बराबर हैं (क्रम अलग है, इससे फर्क नहीं पड़ता), इसलिए AA से समरूप हैं।`,
        `The third angle in both is 180° − ${a1}° − ${a2}° = ${a3}°. Two pairs of angles are equal (order does not matter), so they are similar by AA.`); },
    // 30 statement bpt converse check
    (r) => { const p = ri(r, 2, 8); let q = ri(r, 2, 8); if (q === p) q += 1; const u = ri(r, 2, 10), v = ri(r, 2, 10);
      return mk("ch06-bpt", "statement", `हाँ, DE ∥ BC है`,
        `△ABC में D, AB पर और E, AC पर है। AD = ${p * u} सेमी, DB = ${q * u} सेमी, AE = ${p * v} सेमी, EC = ${q * v} सेमी है। कथन: "DE, BC के समांतर है।" सही या गलत? प्रमेय का नाम देकर जाँचिए।`,
        `In triangle ABC, D is on AB and E is on AC. AD = ${p * u} cm, DB = ${q * u} cm, AE = ${p * v} cm, EC = ${q * v} cm. Statement: "DE is parallel to BC." True or false? Check it, naming the theorem.`,
        `सही है। AD/DB = ${frac(p, q)} और AE/EC = ${frac(p, q)} बराबर हैं, इसलिए BPT के विलोम से DE ∥ BC है।`,
        `True. AD/DB = ${frac(p, q)} and AE/EC = ${frac(p, q)} are equal, so by the converse of BPT, DE ∥ BC.`); },
    // 31 direct similar perimeter ratio -> big perimeter
    (r) => { const p = ri(r, 2, 7); let q = ri(r, 3, 9); if (q === p) q += 1; const u = ri(r, 3, 15);
      return mk("ch06-similar", "direct", `बड़ा परिमाप ${q * u} सेमी`,
        `दो समरूप त्रिभुजों की संगत भुजाओं का अनुपात (छोटा : बड़ा) ${p}:${q} है। छोटे त्रिभुज का परिमाप ${p * u} सेमी है। बड़े त्रिभुज का परिमाप निकालिए।`,
        `The ratio of corresponding sides of two similar triangles (smaller : larger) is ${p}:${q}. The smaller triangle has perimeter ${p * u} cm. Find the perimeter of the larger triangle.`,
        `परिमापों का अनुपात भी ${p}:${q} होता है। एक भाग = ${p * u} ÷ ${p} = ${u} सेमी, इसलिए बड़ा परिमाप = ${q} × ${u} = ${q * u} सेमी।`,
        `The ratio of perimeters is also ${p}:${q}. One part = ${p * u} ÷ ${p} = ${u} cm, so the larger perimeter is ${q} × ${u} = ${q * u} cm.`); },
    // 32 reverse criteria SSS big side
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20), s = ri(r, 2, 8);
      return mk("ch06-criteria", "reverse", `भुजाएँ ${a * k * s}, ${b * k * s}, ${c * k * s} सेमी`,
        `एक त्रिभुज की भुजाएँ ${a * k}, ${b * k}, ${c * k} सेमी हैं। इससे समरूप बड़े त्रिभुज की सबसे लंबी भुजा ${c * k * s} सेमी है। बाकी दो भुजाएँ उलटी सोच से निकालिए और कसौटी बताइए।`,
        `A triangle has sides ${a * k}, ${b * k}, ${c * k} cm. A larger similar triangle has longest side ${c * k * s} cm. Working backwards, find the other two sides and name the criterion.`,
        `गुणक = ${c * k * s} ÷ ${c * k} = ${s}। बाकी भुजाएँ ${a * k}×${s} = ${a * k * s} सेमी और ${b * k}×${s} = ${b * k * s} सेमी। तीनों अनुपात बराबर हैं — SSS समरूपता।`,
        `Multiplier = ${c * k * s} ÷ ${c * k} = ${s}. The other sides are ${a * k}×${s} = ${a * k * s} cm and ${b * k}×${s} = ${b * k * s} cm. All three ratios are equal — SSS similarity.`); },
    // 33 mistake criteria SSA claim
    (r) => { const a = ri(r, 5, 14), b = a + ri(r, 2, 8); const [h, e] = nm(r);
      return mk("ch06-criteria", "mistake", `गलत दावा; SSA कसौटी नहीं है`,
        `${h} कहता है: "दो त्रिभुजों में एक कोण और उसके सामने वाली भुजा ${a} सेमी तथा दूसरी भुजा ${b} सेमी बराबर हैं, इसलिए त्रिभुज समरूप हैं।" यह दावा क्यों गलत है? सही कसौटियों के नाम लिखिए।`,
        `${e} says: "In two triangles, one angle, the side opposite it (${a} cm) and another side (${b} cm) are equal, so the triangles are similar." Why is this claim wrong? Name the correct criteria.`,
        `कोण आस-पास की भुजाओं के बीच का नहीं है — यह SSA स्थिति है, जिससे दो अलग त्रिभुज बन सकते हैं, इसलिए समरूपता तय नहीं होती। सही कसौटियाँ: AA, SSS और SAS (बराबर कोण के दोनों ओर की भुजाएँ समानुपाती)।`,
        `The angle is not between the two sides — this is the SSA situation, which can give two different triangles, so similarity is not forced. The correct criteria are AA, SSS and SAS (sides around the equal angle in proportion).`); },
    // 34 pattern area scale squares
    (r) => { const area = ri(r, 3, 25), s = ri(r, 5, 11);
      return mk("ch06-similar", "pattern", `${area * s * s} सेमी²`,
        `तालिका: भुजा-गुणक 1 पर क्षेत्रफल ${area} सेमी², गुणक 2 पर ${4 * area} सेमी², गुणक 3 पर ${9 * area} सेमी², गुणक 4 पर ${16 * area} सेमी²। पैटर्न से गुणक ${s} पर क्षेत्रफल बताइए।`,
        `Table: side multiplier 1 gives area ${area} cm², multiplier 2 gives ${4 * area} cm², multiplier 3 gives ${9 * area} cm², multiplier 4 gives ${16 * area} cm². Using the pattern, give the area for multiplier ${s}.`,
        `क्षेत्रफल गुणक के वर्ग से बढ़ता है: 1, 4, 9, 16... गुणक ${s} पर क्षेत्रफल = ${area} × ${s}² = ${area * s * s} सेमी²।`,
        `Area grows by the square of the multiplier: 1, 4, 9, 16... For multiplier ${s}, area = ${area} × ${s}² = ${area * s * s} cm².`); },
    // 35 real-life bpt river width
    (r) => { const p = ri(r, 2, 6), q = ri(r, 3, 9), u = ri(r, 3, 10), v = ri(r, 4, 12);
      return mk("ch06-bpt", "real-life", `नदी की चौड़ाई से जुड़ी दूरी EC = ${q * v} मी`,
        `नदी किनारे त्रिभुजाकार नाप में DE ∥ BC रखा गया है ताकि नदी पार किए बिना दूरी निकले। AD = ${p * u} मी, DB = ${q * u} मी, AE = ${p * v} मी है। EC निकालिए और बताइए कि समांतर रेखा क्यों रखी गई।`,
        `In a triangular survey by a river, DE is kept parallel to BC so a distance can be found without crossing the river. AD = ${p * u} m, DB = ${q * u} m, AE = ${p * v} m. Find EC and say why the parallel line is used.`,
        `समांतर रेखा BPT से अनुपात बराबर रखती है: AD/DB = AE/EC, यानी ${p}/${q} = ${p * v}/EC, इसलिए EC = ${q * v} मी — बिना नदी पार किए दूरी मिल गई।`,
        `The parallel line keeps ratios equal by BPT: AD/DB = AE/EC, i.e. ${p}/${q} = ${p * v}/EC, so EC = ${q * v} m — the distance is found without crossing the river.`); },
    // 36 why-proof midpoint converse
    (r) => { const ab = ri(r, 4, 20) * 2, ac = ri(r, 4, 20) * 2, bc = ri(r, 5, 25) * 2;
      return mk("ch06-bpt", "why-proof", `DE = ${bc / 2} सेमी और DE ∥ BC`,
        `△ABC में AB = ${ab} सेमी, AC = ${ac} सेमी, BC = ${bc} सेमी है। D, AB का और E, AC का मध्य-बिंदु है। सिद्ध कीजिए कि DE ∥ BC और DE निकालिए।`,
        `In triangle ABC, AB = ${ab} cm, AC = ${ac} cm, BC = ${bc} cm. D and E are midpoints of AB and AC. Prove DE ∥ BC and find DE.`,
        `AD = ${ab / 2}, DB = ${ab / 2} इसलिए AD/DB = 1; इसी तरह AE/EC = 1। अनुपात बराबर हैं, इसलिए BPT के विलोम से DE ∥ BC। मध्य-बिंदु प्रमेय से DE = BC/2 = ${bc / 2} सेमी।`,
        `AD = DB = ${ab / 2}, so AD/DB = 1; similarly AE/EC = 1. The ratios are equal, so by the converse of BPT, DE ∥ BC. By the midpoint theorem, DE = BC/2 = ${bc / 2} cm.`); },
    // 37 two-concept similar angle sum big triangle
    (r) => { const a1 = ri(r, 25, 65), a2 = ri(r, 25, 65), s = ri(r, 2, 7); const a3 = 180 - a1 - a2;
      return mk("ch06-similar", "two-concept", `कोण ${a1}°, ${a2}°, ${a3}°`,
        `छोटे त्रिभुज के दो कोण ${a1}° और ${a2}° हैं। बड़ा त्रिभुज इससे समरूप है और भुजाएँ ${s} गुनी हैं। बड़े त्रिभुज के तीनों कोण निकालिए — भुजा-गुणक कोणों पर क्या असर डालता है, यह भी लिखिए।`,
        `A small triangle has two angles ${a1}° and ${a2}°. A larger triangle is similar to it with sides ${s} times as long. Find all three angles of the larger triangle — also state what the side multiplier does to the angles.`,
        `तीसरा कोण = 180° − ${a1}° − ${a2}° = ${a3}°। समरूपता में कोण बिल्कुल नहीं बदलते, केवल भुजाएँ ${s} गुनी होती हैं। बड़े के कोण: ${a1}°, ${a2}°, ${a3}°।`,
        `The third angle is 180° − ${a1}° − ${a2}° = ${a3}°. In similarity the angles do not change at all; only the sides become ${s} times. Large angles: ${a1}°, ${a2}°, ${a3}°.`); },
    // 38 estimate criteria sqrt side check
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20);
      return mk("ch06-criteria", "estimate", `कर्ण लगभग ${c * k} सेमी, समकोण त्रिभुज है`,
        `एक त्रिभुज की भुजाएँ ${a * k} सेमी और ${b * k} सेमी हैं और तीसरी भुजा नाप में लगभग ${c * k} सेमी मिली। वर्गों से जाँचकर बताइए कि यह समकोण त्रिभुज है या नहीं, और यह भुजाओं ${a}, ${b}, ${c} वाले त्रिभुज से समरूप है या नहीं।`,
        `A triangle has sides ${a * k} cm and ${b * k} cm, and the third side measures about ${c * k} cm. Check with squares whether it is right-angled, and whether it is similar to the triangle with sides ${a}, ${b}, ${c}.`,
        `${a * k}² + ${b * k}² = ${(a * a + b * b) * k * k} और ${c * k}² = ${c * c * k * k} बराबर हैं, इसलिए समकोण त्रिभुज है। भुजाएँ ${a}:${b}:${c} के अनुपात में हैं, इसलिए SSS से समरूप भी है।`,
        `${a * k}² + ${b * k}² = ${(a * a + b * b) * k * k} and ${c * k}² = ${c * c * k * k} are equal, so it is right-angled. The sides are in the ratio ${a}:${b}:${c}, so it is also similar by SSS.`); },
    // 39 table-graph bpt positions along AB
    (r) => { const u = ri(r, 2, 95);
      return mk("ch06-bpt", "table-graph", `AD:DB = 3:5, AE:EC = 3:5, DE ∥ BC`,
        `A से दूरी की तालिका: A = 0, D = ${3 * u} सेमी, B = ${8 * u} सेमी; दूसरी भुजा पर A = 0, E = ${6 * u} सेमी, C = ${16 * u} सेमी। तालिका से AD:DB और AE:EC निकालिए और बताइए कि DE ∥ BC है या नहीं।`,
        `Table of distances from A: A = 0, D = ${3 * u} cm, B = ${8 * u} cm; on the other side A = 0, E = ${6 * u} cm, C = ${16 * u} cm. From the table find AD:DB and AE:EC, and state whether DE ∥ BC.`,
        `AD = ${3 * u}, DB = ${8 * u} − ${3 * u} = ${5 * u}, अनुपात 3:5। AE = ${6 * u}, EC = ${16 * u} − ${6 * u} = ${10 * u}, अनुपात 6:10 = 3:5। बराबर हैं, इसलिए BPT के विलोम से DE ∥ BC।`,
        `AD = ${3 * u}, DB = ${8 * u} − ${3 * u} = ${5 * u}, ratio 3:5. AE = ${6 * u}, EC = ${16 * u} − ${6 * u} = ${10 * u}, ratio 6:10 = 3:5. They are equal, so by the converse of BPT, DE ∥ BC.`); },
    // 40 statement isosceles right similar
    (r) => { const a = ri(r, 3, 16), s = ri(r, 2, 7);
      return mk("ch06-criteria", "statement", `सही है; क्षेत्रफल अनुपात ${s * s}:1`,
        `कथन: "सभी समद्विबाहु समकोण त्रिभुज आपस में समरूप होते हैं।" बराबर भुजा ${a} सेमी और ${a * s} सेमी वाले दो ऐसे त्रिभुजों से जाँचिए और क्षेत्रफलों का अनुपात (बड़ा:छोटा) निकालिए।`,
        `Statement: "All isosceles right triangles are similar to each other." Check with two such triangles with equal sides ${a} cm and ${a * s} cm, and find the ratio of areas (larger:smaller).`,
        `सही है — हर ऐसे त्रिभुज के कोण 90°, 45°, 45° होते हैं, AA से समरूप। भुजा अनुपात ${s}:1, इसलिए क्षेत्रफल अनुपात ${s * s}:1।`,
        `True — every such triangle has angles 90°, 45°, 45°, so they are similar by AA. Side ratio ${s}:1 gives area ratio ${s * s}:1.`); },
    // 41 direct bpt AE
    (r) => { const p = ri(r, 2, 9); let q = ri(r, 2, 9); if (q === p) q += 1; const u = ri(r, 2, 11), v = ri(r, 2, 11);
      return mk("ch06-bpt", "direct", `AE = ${p * v} सेमी`,
        `△ABC में DE ∥ BC, AD = ${p * u} सेमी, DB = ${q * u} सेमी और EC = ${q * v} सेमी है। AE निकालिए और इस्तेमाल हुए प्रमेय का नाम लिखिए।`,
        `In triangle ABC, DE ∥ BC, AD = ${p * u} cm, DB = ${q * u} cm and EC = ${q * v} cm. Find AE and name the theorem used.`,
        `आधारभूत समानुपातिकता प्रमेय (BPT) से AD/DB = AE/EC, यानी ${p}/${q} = AE/${q * v}, इसलिए AE = ${p * v} सेमी।`,
        `By the Basic Proportionality Theorem, AD/DB = AE/EC, i.e. ${p}/${q} = AE/${q * v}, so AE = ${p * v} cm.`); },
    // 42 reverse similar big -> small perimeter
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20), s = ri(r, 2, 8);
      return mk("ch06-similar", "reverse", `छोटा परिमाप ${(a + b + c) * k} सेमी, छोटी भुजा ${a * k} सेमी`,
        `बड़े त्रिभुज की भुजाएँ ${a * k * s}, ${b * k * s}, ${c * k * s} सेमी हैं। छोटा समरूप त्रिभुज इससे ${s} गुना छोटा है (हर भुजा ${s} से भाग)। छोटे का परिमाप और सबसे छोटी भुजा निकालिए।`,
        `A large triangle has sides ${a * k * s}, ${b * k * s}, ${c * k * s} cm. A smaller similar triangle is ${s} times smaller (every side divided by ${s}). Find the smaller perimeter and its shortest side.`,
        `छोटी भुजाएँ: ${a * k}, ${b * k}, ${c * k} सेमी। सबसे छोटी ${a * k} सेमी, परिमाप = ${(a + b + c) * k} सेमी।`,
        `Small sides: ${a * k}, ${b * k}, ${c * k} cm. Shortest side ${a * k} cm, perimeter = ${(a + b + c) * k} cm.`); },
    // 43 mistake bpt AD/AB vs AE/EC mixing
    (r) => { const p = ri(r, 2, 6); let q = ri(r, 3, 8); if (q === p) q += 1; const u = ri(r, 2, 9), v = ri(r, 2, 9); const [h, e] = nm(r);
      return mk("ch06-bpt", "mistake", `EC = ${q * v} सेमी`,
        `DE ∥ BC, AD = ${p * u} सेमी, DB = ${q * u} सेमी, AE = ${p * v} सेमी है। ${h} ने AD/AB = AE/EC रखकर EC = ${fmt(p * v * (p + q) / p)} सेमी पाया। गलती बताइए और सही EC निकालिए।`,
        `DE ∥ BC, AD = ${p * u} cm, DB = ${q * u} cm, AE = ${p * v} cm. ${e} set AD/AB = AE/EC and got EC = ${fmt(p * v * (p + q) / p)} cm. Point out the mistake and find the correct EC.`,
        `AD/AB के साथ AE/AC आता है, AE/EC नहीं; AE/EC के साथ AD/DB आता है। सही: ${p}/${q} = ${p * v}/EC, इसलिए EC = ${q * v} सेमी।`,
        `AD/AB pairs with AE/AC, not AE/EC; AE/EC pairs with AD/DB. Correctly, ${p}/${q} = ${p * v}/EC, so EC = ${q * v} cm.`); },
    // 44 pattern pythagorean triples generation
    (r) => { const m = ri(r, 4, 95);
      return mk("ch06-criteria", "pattern", `भुजाएँ ${m * m - 1}, ${2 * m}, ${m * m + 1}`,
        `पैटर्न देखिए: m = 2 पर त्रिक (3, 4, 5), m = 3 पर (8, 6, 10), m = 4 पर (15, 8, 17) — सूत्र है (m²−1, 2m, m²+1)। m = ${m} के लिए त्रिक बनाइए और वर्गों से जाँचिए कि यह समकोण त्रिभुज है।`,
        `Look at the pattern: m = 2 gives triple (3, 4, 5), m = 3 gives (8, 6, 10), m = 4 gives (15, 8, 17) — the formula is (m²−1, 2m, m²+1). Make the triple for m = ${m} and check with squares that it is right-angled.`,
        `m = ${m}: भुजाएँ ${m * m - 1}, ${2 * m}, ${m * m + 1}। जाँच: ${m * m - 1}² + ${2 * m}² = ${(m * m - 1) * (m * m - 1) + 4 * m * m} और ${m * m + 1}² = ${(m * m + 1) * (m * m + 1)} बराबर हैं, इसलिए समकोण त्रिभुज है।`,
        `For m = ${m}: sides ${m * m - 1}, ${2 * m}, ${m * m + 1}. Check: ${m * m - 1}² + ${2 * m}² = ${(m * m - 1) * (m * m - 1) + 4 * m * m} and ${m * m + 1}² = ${(m * m + 1) * (m * m + 1)} are equal, so it is right-angled.`); },
    // 45 real-life similar two poles shadows
    (r) => { const h1 = ri(r, 3, 9), s1 = ri(r, 2, 8), mult = ri(r, 2, 6); const s2 = s1 * mult;
      return mk("ch06-similar", "real-life", `दूसरे खंभे की ऊँचाई ${h1 * mult} मी`,
        `पहले खंभे की ऊँचाई ${h1} मी और परछाई ${s1} मी है। उसी समय दूसरे खंभे की परछाई ${s2} मी है। दूसरे खंभे की ऊँचाई निकालिए और बताइए कि परछाई कितनी गुनी हुई।`,
        `A first pole is ${h1} m tall with shadow ${s1} m. At the same time, a second pole has shadow ${s2} m. Find the height of the second pole and state how many times longer its shadow is.`,
        `परछाई ${s2} ÷ ${s1} = ${mult} गुनी है। समरूपता से ऊँचाई भी ${mult} गुनी: ${h1} × ${mult} = ${h1 * mult} मी।`,
        `The shadow is ${s2} ÷ ${s1} = ${mult} times longer. By similarity the height is also ${mult} times: ${h1} × ${mult} = ${h1 * mult} m.`); },
    // 46 why-proof AA vertical angles
    (r) => { const ang = ri(r, 30, 75), u = ri(r, 2, 9), s = ri(r, 2, 7);
      return mk("ch06-criteria", "why-proof", `△AOD ~ △COB, अनुपात 1:${s}`,
        `दो रेखाएँ O पर काटती हैं; △AOD और △COB में ∠AOD = ${ang}° है, OA = ${u} सेमी और OC = ${u * s} सेमी है, तथा ∠OAD = ∠OCB दिया है। सिद्ध कीजिए कि त्रिभुज समरूप हैं और OD की संगत भुजा का अनुपात लिखिए।`,
        `Two lines intersect at O; in triangles AOD and COB, angle AOD = ${ang}°, OA = ${u} cm, OC = ${u * s} cm, and angle OAD = angle OCB is given. Prove the triangles are similar and write the ratio for the side corresponding to OD.`,
        `∠AOD और ∠COB शीर्षाभिमुख कोण हैं, दोनों ${ang}°। साथ में ∠OAD = ∠OCB दिया है, इसलिए AA से △AOD ~ △COB। अनुपात OA/OC = 1/${s}, इसलिए OD की संगत भुजा OB, OD की ${s} गुनी होगी।`,
        `Angles AOD and COB are vertically opposite, both ${ang}°. With angle OAD = angle OCB given, the triangles are similar by AA. The ratio OA/OC = 1/${s}, so OB, corresponding to OD, is ${s} times OD.`); },
    // 47 two-concept SAS + perimeter
    (r) => { const u = ri(r, 5, 14), v = ri(r, 5, 14); const w = ri(r, Math.abs(u - v) + 2, u + v - 2), s = ri(r, 2, 6); const ang = pick(r, [45, 60, 75, 90]);
      return mk("ch06-criteria", "two-concept", `बड़ा परिमाप ${(u + v + w) * s} सेमी`,
        `छोटे त्रिभुज में ${ang}° कोण के आस-पास की भुजाएँ ${u} सेमी और ${v} सेमी हैं, तीसरी भुजा ${w} सेमी है। बड़े त्रिभुज में वही कोण ${ang}° है और आस-पास की भुजाएँ ${u * s} सेमी और ${v * s} सेमी हैं। पहले समरूपता की कसौटी बताइए, फिर बड़े का परिमाप निकालिए।`,
        `In a small triangle, the sides around a ${ang}° angle are ${u} cm and ${v} cm, and the third side is ${w} cm. In a larger triangle the same angle is ${ang}° and the sides around it are ${u * s} cm and ${v * s} cm. First name the similarity criterion, then find the larger perimeter.`,
        `कोण बराबर और आस-पास की भुजाएँ ${s} गुनी हैं — SAS समरूपता। तीसरी भुजा भी ${s} गुनी: ${w * s} सेमी। परिमाप = ${s} × (${u} + ${v} + ${w}) = ${(u + v + w) * s} सेमी।`,
        `The angle is equal and the sides around it are ${s} times — SAS similarity. The third side is also ${s} times: ${w * s} cm. Perimeter = ${s} × (${u} + ${v} + ${w}) = ${(u + v + w) * s} cm.`); },
    // 48 estimate scale percent error
    (r) => { const s = ri(r, 3, 8), a = ri(r, 8, 24); const exact = a * s, meas = exact + pick(r, [1, -1, 2]);
      return mk("ch06-similar", "estimate", `गुणक लगभग ${s}, गलती लगभग ${fmt(Math.abs(meas - exact) / exact * 100)}%`,
        `संगत भुजाएँ ${a} सेमी और नाप में ${meas} सेमी मिलीं। गुणक का अंदाज़ा लगाइए और यदि असली गुणक पूर्णांक हो, तो नाप की प्रतिशत गलती का अंदाज़ा दीजिए।`,
        `Corresponding sides are ${a} cm and measured as ${meas} cm. Estimate the multiplier and, if the true multiplier is an integer, estimate the percentage measuring error.`,
        `${meas} ÷ ${a} ≈ ${fmt(meas / a)}, पूर्णांक ${s} के पास है। असली संगत भुजा ${exact} सेमी होगी; गलती ${Math.abs(meas - exact)} सेमी, यानी लगभग ${fmt(Math.abs(meas - exact) / exact * 100)}%।`,
        `${meas} ÷ ${a} ≈ ${fmt(meas / a)}, close to the integer ${s}. The true corresponding side would be ${exact} cm; the error is ${Math.abs(meas - exact)} cm, about ${fmt(Math.abs(meas - exact) / exact * 100)}%.`); },
    // 49 table-graph scale vs area
    (r) => { const area = ri(r, 2, 20), s = ri(r, 5, 10);
      return mk("ch06-similar", "table-graph", `${area * s * s} सेमी²`,
        `ग्राफ़ के बिंदु पढ़िए: भुजा-गुणक 1 → क्षेत्रफल ${area} सेमी², गुणक 2 → ${4 * area} सेमी², गुणक 3 → ${9 * area} सेमी²। ग्राफ़ किस वक्र जैसा बढ़ रहा है? गुणक ${s} पर क्षेत्रफल बताइए।`,
        `Read the graph points: side multiplier 1 → area ${area} cm², multiplier 2 → ${4 * area} cm², multiplier 3 → ${9 * area} cm². What kind of curve is the graph following? Give the area for multiplier ${s}.`,
        `मान ${area}, ${4 * area}, ${9 * area} वर्गों के अनुपात में बढ़ रहे हैं — यह परवलय (y ∝ x²) जैसा वक्र है, सीधी रेखा नहीं। गुणक ${s} पर क्षेत्रफल = ${area} × ${s}² = ${area * s * s} सेमी²।`,
        `The values ${area}, ${4 * area}, ${9 * area} grow like squares — a parabola-like curve (y ∝ x²), not a straight line. For multiplier ${s}, area = ${area} × ${s}² = ${area * s * s} cm².`); },
    // 50 statement DE length ratio
    (r) => { const p = ri(r, 2, 7); let q = ri(r, 2, 7); if (q === p) q += 1; const u = ri(r, 3, 12);
      return mk("ch06-bpt", "statement", `गलत; DE = ${fmt((p + q) * u * p / (p + q))} सेमी`,
        `△ABC में DE ∥ BC, AD:DB = ${p}:${q} और BC = ${(p + q) * u} सेमी है। कथन: "DE = BC का ${p}/${q} भाग है।" सही या गलत? सही DE निकालिए।`,
        `In triangle ABC, DE ∥ BC, AD:DB = ${p}:${q} and BC = ${(p + q) * u} cm. Statement: "DE is ${p}/${q} of BC." True or false? Find the correct DE.`,
        `गलत। DE/BC = AD/AB = ${p}/(${p}+${q}) = ${frac(p, p + q)}, ${p}/${q} नहीं। DE = ${(p + q) * u} × ${frac(p, p + q)} = ${p * u} सेमी।`,
        `False. DE/BC = AD/AB = ${p}/(${p}+${q}) = ${frac(p, p + q)}, not ${p}/${q}. DE = ${(p + q) * u} × ${frac(p, p + q)} = ${p * u} cm.`); },
    // 51 direct criteria AA + ratio side
    (r) => { const a1 = ri(r, 30, 70), a2 = ri(r, 30, 60), u = ri(r, 3, 14), s = ri(r, 2, 8);
      return mk("ch06-criteria", "direct", `संगत भुजा ${u * s} सेमी`,
        `△ABC के कोण ${a1}° और ${a2}° हैं, एक भुजा ${u} सेमी है। △PQR के कोण भी ${a1}° और ${a2}° हैं और संगत भुजाओं का अनुपात (छोटा:बड़ा) 1:${s} है। ${u} सेमी की संगत भुजा निकालिए और कसौटी बताइए।`,
        `Triangle ABC has angles ${a1}° and ${a2}° and a side of ${u} cm. Triangle PQR also has angles ${a1}° and ${a2}°, and corresponding sides are in ratio 1:${s} (smaller:larger). Find the side corresponding to ${u} cm and name the criterion.`,
        `दो कोण बराबर हैं, इसलिए AA से समरूप हैं। संगत भुजा = ${u} × ${s} = ${u * s} सेमी।`,
        `Two angles are equal, so they are similar by AA. The corresponding side is ${u} × ${s} = ${u * s} cm.`); },
    // 52 reverse bpt DE/BC -> DE and AD/AB
    (r) => { const p = ri(r, 2, 8); let q = ri(r, 2, 8); if (q === p) q += 1; const u = ri(r, 3, 14);
      return mk("ch06-bpt", "reverse", `DE = ${p * u} सेमी, AD/AB = ${frac(p, p + q)}`,
        `△ABC में DE ∥ BC और AD:DB = ${p}:${q} है। BC = ${(p + q) * u} सेमी है। DE निकालिए और AD/AB अनुपात सरल रूप में लिखिए।`,
        `In triangle ABC, DE ∥ BC and AD:DB = ${p}:${q}. BC = ${(p + q) * u} cm. Find DE and write the ratio AD/AB in simplest form.`,
        `AD/AB = ${p}/(${p}+${q}) = ${frac(p, p + q)}। DE/BC भी यही है, इसलिए DE = ${(p + q) * u} × ${frac(p, p + q)} = ${p * u} सेमी।`,
        `AD/AB = ${p}/(${p}+${q}) = ${frac(p, p + q)}. DE/BC is the same, so DE = ${(p + q) * u} × ${frac(p, p + q)} = ${p * u} cm.`); },
    // 53 mistake correspondence order
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20), s = ri(r, 2, 7); const [h, e] = nm(r);
      return mk("ch06-similar", "mistake", `सही संगत भुजा ${b * k * s} सेमी`,
        `△ABC ~ △PQR है, भुजाएँ AB = ${a * k}, BC = ${b * k}, CA = ${c * k} सेमी हैं और गुणक ${s} है। ${h} ने BC की संगत भुजा ${a * k * s} सेमी लिखी। गलती बताइए — संगतता क्रम से कैसे पढ़ी जाती है — और सही भुजा निकालिए।`,
        `Triangle ABC ~ PQR, with sides AB = ${a * k}, BC = ${b * k}, CA = ${c * k} cm and multiplier ${s}. ${e} wrote the side corresponding to BC as ${a * k * s} cm. Explain the mistake — how correspondence is read from the order — and find the correct side.`,
        `ABC ~ PQR में A↔P, B↔Q, C↔R है, इसलिए BC की संगत भुजा QR है, PQ नहीं। QR = BC × ${s} = ${b * k} × ${s} = ${b * k * s} सेमी।`,
        `In ABC ~ PQR, A↔P, B↔Q, C↔R, so the side corresponding to BC is QR, not PQ. QR = BC × ${s} = ${b * k} × ${s} = ${b * k * s} cm.`); },
    // 54 pattern successive parallels equal parts
    (r) => { const n = ri(r, 4, 18), u = ri(r, 2, 30); const bc = n * u;
      return mk("ch06-bpt", "pattern", `सबसे छोटी समांतर रेखा ${u} सेमी, क्रम ${u}, ${2 * u}, ${3 * u}...`,
        `△ABC में BC = ${bc} सेमी है। AB को ${n} बराबर भागों में बाँटकर हर बिंदु से BC के समांतर रेखाएँ खींची गईं। A के सबसे पास वाली समांतर रेखा की लंबाई और लंबाइयों का पैटर्न बताइए।`,
        `In triangle ABC, BC = ${bc} cm. AB is divided into ${n} equal parts and lines parallel to BC are drawn through each point. Give the length of the parallel line nearest to A and the pattern of lengths.`,
        `पहली रेखा पर AD/AB = 1/${n}, इसलिए लंबाई = BC/${n} = ${bc}/${n} = ${u} सेमी। आगे की लंबाइयाँ ${2 * u}, ${3 * u}, ... हर बार ${u} सेमी बढ़ती हैं — BPT से अनुपात बराबर कदमों में बढ़ता है।`,
        `For the first line AD/AB = 1/${n}, so its length is BC/${n} = ${bc}/${n} = ${u} cm. The next lengths are ${2 * u}, ${3 * u}, ... increasing by ${u} cm each time — by BPT the ratio grows in equal steps.`); },
    // 55 real-life criteria ramp slope
    (r) => { const rise = ri(r, 1, 4), run = ri(r, 4, 12), s = ri(r, 2, 7);
      return mk("ch06-criteria", "real-life", `बड़ी रैंप: ऊँचाई ${rise * s} मी, लंबाई (आधार) ${run * s} मी`,
        `एक छोटी रैंप ${rise} मी ऊँची और ${run} मी लंबे आधार वाली है। उसी ढलान की बड़ी रैंप का आधार ${run * s} मी रखना है। बड़ी रैंप की ऊँचाई कितनी हो ताकि ढलान वही रहे? समरूपता से समझाइए।`,
        `A small ramp is ${rise} m high with a base of ${run} m. A larger ramp with the same slope is to have base ${run * s} m. What should its height be so the slope stays the same? Explain using similarity.`,
        `ढलान वही रखने का मतलब त्रिभुज समरूप रखना है: आधार ${s} गुना हुआ, इसलिए ऊँचाई भी ${s} गुनी = ${rise} × ${s} = ${rise * s} मी।`,
        `Keeping the same slope means keeping the triangles similar: the base became ${s} times, so the height must also be ${s} times: ${rise} × ${s} = ${rise * s} m.`); },
    // 56 why-proof area ratio square reason
    (r) => { const base = ri(r, 4, 16), hgt = ri(r, 3, 14), s = ri(r, 2, 7);
      return mk("ch06-similar", "why-proof", `क्षेत्रफल अनुपात ${s * s}:1`,
        `एक त्रिभुज का आधार ${base} सेमी और ऊँचाई ${hgt} सेमी है। समरूप बड़े त्रिभुज में आधार और ऊँचाई दोनों ${s} गुने हैं। दोनों क्षेत्रफल निकालकर दिखाइए कि क्षेत्रफल अनुपात गुणक का वर्ग क्यों होता है।`,
        `A triangle has base ${base} cm and height ${hgt} cm. In a larger similar triangle, both base and height are ${s} times as long. Find both areas and show why the area ratio is the square of the multiplier.`,
        `छोटा क्षेत्रफल = ½ × ${base} × ${hgt} = ${fmt(base * hgt / 2)} सेमी²। बड़ा = ½ × ${base * s} × ${hgt * s} = ${fmt(base * hgt * s * s / 2)} सेमी²। आधार से एक ${s} और ऊँचाई से दूसरा ${s} आता है, इसलिए अनुपात ${s}² = ${s * s}:1।`,
        `Small area = ½ × ${base} × ${hgt} = ${fmt(base * hgt / 2)} cm². Large area = ½ × ${base * s} × ${hgt * s} = ${fmt(base * hgt * s * s / 2)} cm². One factor ${s} comes from the base and another from the height, so the ratio is ${s}² = ${s * s}:1.`); },
    // 57 two-concept bpt + Pythagoras right triangle DE
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20);
      return mk("ch06-bpt", "two-concept", `DE = ${fmt(c * k / 2)} सेमी`,
        `समकोण △ABC में ∠A = 90°, AB = ${a * k} सेमी, AC = ${b * k} सेमी है। D और E, AB और AC के मध्य-बिंदु हैं। DE निकालिए — पहले BC, फिर मध्य-बिंदु प्रमेय लगाइए।`,
        `In right triangle ABC, angle A = 90°, AB = ${a * k} cm, AC = ${b * k} cm. D and E are midpoints of AB and AC. Find DE — first find BC, then use the midpoint theorem.`,
        `BC = √(${a * k}² + ${b * k}²) = ${c * k} सेमी। मध्य-बिंदु प्रमेय से DE = BC/2 = ${fmt(c * k / 2)} सेमी।`,
        `BC = √(${a * k}² + ${b * k}²) = ${c * k} cm. By the midpoint theorem, DE = BC/2 = ${fmt(c * k / 2)} cm.`); },
    // 58 estimate bpt simple ratio from measures
    (r) => { const p = ri(r, 2, 5), q = ri(r, 3, 7), u = ri(r, 4, 10); const ad = p * u - 0.2, db = q * u + 0.3, ec = ri(r, 8, 24);
      return mk("ch06-bpt", "estimate", `अनुपात लगभग ${p}:${q}, AE लगभग ${fmt(ec * p / q)} सेमी`,
        `DE ∥ BC वाले चित्र में नाप से AD ≈ ${fmt(ad)} सेमी, DB ≈ ${fmt(db)} सेमी और EC = ${ec} सेमी है। AD:DB का सरल अनुपात अंदाज़े से बताइए और AE का अंदाज़ा दीजिए।`,
        `In a figure with DE ∥ BC, measurements give AD ≈ ${fmt(ad)} cm, DB ≈ ${fmt(db)} cm and EC = ${ec} cm. Estimate the simple ratio AD:DB and estimate AE.`,
        `${fmt(ad)}:${fmt(db)} लगभग ${p * u}:${q * u} = ${p}:${q} है। BPT से AE ≈ EC × ${p}/${q} = ${ec} × ${p}/${q} ≈ ${fmt(ec * p / q)} सेमी।`,
        `${fmt(ad)}:${fmt(db)} is about ${p * u}:${q * u} = ${p}:${q}. By BPT, AE ≈ EC × ${p}/${q} = ${ec} × ${p}/${q} ≈ ${fmt(ec * p / q)} cm.`); },
    // 59 table-graph criteria identify similar pair
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20), s = ri(r, 2, 6);
      return mk("ch06-criteria", "table-graph", `त्रिभुज X और Z समरूप हैं (गुणक ${s})`,
        `तालिका: त्रिभुज X की भुजाएँ ${a * k}, ${b * k}, ${c * k} सेमी; Y की ${a * k + 1}, ${b * k}, ${c * k} सेमी; Z की ${a * k * s}, ${b * k * s}, ${c * k * s} सेमी। कौन-से दो त्रिभुज समरूप हैं? अनुपातों से जाँचिए।`,
        `Table: triangle X has sides ${a * k}, ${b * k}, ${c * k} cm; Y has ${a * k + 1}, ${b * k}, ${c * k} cm; Z has ${a * k * s}, ${b * k * s}, ${c * k * s} cm. Which two triangles are similar? Check using ratios.`,
        `Z की हर भुजा X की ${s} गुनी है, इसलिए X ~ Z (SSS)। Y में एक भुजा ${a * k + 1} है, अनुपात बाकी से नहीं मिलता, इसलिए Y किसी से समरूप नहीं है।`,
        `Every side of Z is ${s} times the side of X, so X ~ Z (SSS). In Y one side is ${a * k + 1}, whose ratio does not match the others, so Y is similar to neither.`); },
    // 60 statement congruence vs similarity perimeter diff
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20), s = ri(r, 2, 6);
      return mk("ch06-similar", "statement", `गलत; परिमापों का अंतर ${(a + b + c) * k * (s - 1)} सेमी`,
        `कथन: "समरूप त्रिभुजों के परिमाप बराबर होते हैं।" भुजाओं ${a * k}, ${b * k}, ${c * k} सेमी वाले त्रिभुज और उसके ${s} गुने समरूप त्रिभुज से जाँचिए और परिमापों का अंतर निकालिए।`,
        `Statement: "Similar triangles have equal perimeters." Check with a triangle of sides ${a * k}, ${b * k}, ${c * k} cm and its similar triangle ${s} times as large, and find the difference of perimeters.`,
        `गलत। परिमाप ${(a + b + c) * k} सेमी और ${(a + b + c) * k * s} सेमी हैं — अनुपात ${s}:1 है, बराबर नहीं। अंतर = ${(a + b + c) * k * s} − ${(a + b + c) * k} = ${(a + b + c) * k * (s - 1)} सेमी। बराबर परिमाप केवल सर्वांगसम त्रिभुजों का होता है।`,
        `False. The perimeters are ${(a + b + c) * k} cm and ${(a + b + c) * k * s} cm — ratio ${s}:1, not equal. Difference = ${(a + b + c) * k * s} − ${(a + b + c) * k} = ${(a + b + c) * k * (s - 1)} cm. Equal perimeters hold only for congruent triangles.`); },
  ],
  // ================= ch07 Coordinate Geometry =================
  ch07: [
    // 1 direct distance triple dx dy
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18), x = ri(r, -9, 9), y = ri(r, -9, 9);
      return mk("ch07-distance", "direct", `${c * k} इकाई`,
        `बिंदुओं A(${x}, ${y}) और B(${x + a * k}, ${y + b * k}) के बीच की दूरी निकालिए। पहले x और y के अंतर अलग-अलग लिखिए।`,
        `Find the distance between A(${x}, ${y}) and B(${x + a * k}, ${y + b * k}). First write the differences in x and y separately.`,
        `x का अंतर = ${a * k}, y का अंतर = ${b * k}। दूरी = √(${a * k}² + ${b * k}²) = √${(a * a + b * b) * k * k} = ${c * k} इकाई।`,
        `Difference in x = ${a * k}, difference in y = ${b * k}. Distance = √(${a * k}² + ${b * k}²) = √${(a * a + b * b) * k * k} = ${c * k} units.`); },
    // 2 reverse midpoint find B
    (r) => { const ax = ri(r, -12, 12), ay = ri(r, -12, 12), mx = ri(r, -8, 14), my = ri(r, -8, 14);
      return mk("ch07-section", "reverse", `B(${2 * mx - ax}, ${2 * my - ay})`,
        `रेखाखंड AB का मध्य-बिंदु M(${mx}, ${my}) है और A(${ax}, ${ay}) है। उलटी सोच से B के निर्देशांक निकालिए।`,
        `The midpoint of segment AB is M(${mx}, ${my}) and A is (${ax}, ${ay}). Working backwards, find the coordinates of B.`,
        `मध्य-बिंदु औसत होता है: (${ax} + x)/2 = ${mx} से x = ${2 * mx - ax}; (${ay} + y)/2 = ${my} से y = ${2 * my - ay}। अतः B(${2 * mx - ax}, ${2 * my - ay})।`,
        `The midpoint is the average: (${ax} + x)/2 = ${mx} gives x = ${2 * mx - ax}; (${ay} + y)/2 = ${my} gives y = ${2 * my - ay}. So B is (${2 * mx - ax}, ${2 * my - ay}).`); },
    // 3 mistake distance no squares
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18); const [h, e] = nm(r);
      return mk("ch07-distance", "mistake", `${c * k} इकाई`,
        `A(0, 0) और B(${a * k}, ${b * k}) के बीच दूरी के लिए ${h} ने √(${a * k} + ${b * k}) लिखा। गलती बताइए और सही दूरी निकालिए।`,
        `For the distance between A(0, 0) and B(${a * k}, ${b * k}), ${e} wrote √(${a * k} + ${b * k}). Point out the mistake and find the correct distance.`,
        `दूरी सूत्र में अंतरों के वर्ग आते हैं, केवल अंतर नहीं। सही दूरी = √(${a * k}² + ${b * k}²) = ${c * k} इकाई।`,
        `The distance formula uses squares of the differences, not the differences themselves. Correct distance = √(${a * k}² + ${b * k}²) = ${c * k} units.`); },
    // 4 pattern distance from origin scaled
    (r) => { const [a, b, c] = trip(r); const s = ri(r, 5, 14);
      return mk("ch07-distance", "pattern", `${c * s} इकाई`,
        `तालिका: मूल बिंदु से (${a}, ${b}) की दूरी ${c}, (${2 * a}, ${2 * b}) की दूरी ${2 * c}, (${3 * a}, ${3 * b}) की दूरी ${3 * c} इकाई है। पैटर्न से (${a * s}, ${b * s}) की मूल बिंदु से दूरी बताइए।`,
        `Table: distance from the origin of (${a}, ${b}) is ${c}, of (${2 * a}, ${2 * b}) is ${2 * c}, of (${3 * a}, ${3 * b}) is ${3 * c} units. Using the pattern, give the distance of (${a * s}, ${b * s}) from the origin.`,
        `निर्देशांक ${s} गुने हुए तो दूरी भी ${s} गुनी: ${c} × ${s} = ${c * s} इकाई। जाँच: √(${a * s}² + ${b * s}²) = ${c * s}।`,
        `When coordinates are multiplied by ${s}, the distance is also multiplied by ${s}: ${c} × ${s} = ${c * s} units. Check: √(${a * s}² + ${b * s}²) = ${c * s}.`); },
    // 5 real-life grid distance home school
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18), x = ri(r, 0, 9), y = ri(r, 0, 9);
      return mk("ch07-distance", "real-life", `सीधी दूरी ${c * k} किमी, सड़क से ${(a + b) * k} किमी`,
        `नक्शे की ग्रिड में घर (${x}, ${y}) पर और स्कूल (${x + a * k}, ${y + b * k}) पर है (1 इकाई = 1 किमी)। सीधी (हवाई) दूरी निकालिए और बताइए कि ग्रिड की सड़कों से चलने पर कितनी दूरी होगी।`,
        `On a map grid, home is at (${x}, ${y}) and school at (${x + a * k}, ${y + b * k}) (1 unit = 1 km). Find the straight-line distance and state the distance if walking along the grid roads.`,
        `सीधी दूरी = √(${a * k}² + ${b * k}²) = ${c * k} किमी। सड़कों से: पहले ${a * k} किमी फिर ${b * k} किमी, कुल ${(a + b) * k} किमी — सीधी दूरी से ज़्यादा, क्योंकि कर्ण सबसे छोटा रास्ता है।`,
        `Straight distance = √(${a * k}² + ${b * k}²) = ${c * k} km. Along roads: ${a * k} km then ${b * k} km, total ${(a + b) * k} km — more than the straight distance, since the hypotenuse is the shortest path.`); },
    // 6 why-proof midpoint average
    (r) => { const ax = ri(r, -10, 10), ay = ri(r, -10, 10), dx = ri(r, 2, 9) * 2, dy = ri(r, 2, 9) * 2;
      return mk("ch07-section", "why-proof", `M(${ax + dx / 2}, ${ay + dy / 2})`,
        `A(${ax}, ${ay}) और B(${ax + dx}, ${ay + dy}) का मध्य-बिंदु निकालिए और कारण लिखिए कि मध्य-बिंदु के निर्देशांक दोनों सिरों के औसत क्यों होते हैं।`,
        `Find the midpoint of A(${ax}, ${ay}) and B(${ax + dx}, ${ay + dy}) and explain why the midpoint coordinates are the averages of the endpoints.`,
        `M = ((${ax} + ${ax + dx})/2, (${ay} + ${ay + dy})/2) = (${ax + dx / 2}, ${ay + dy / 2})। मध्य-बिंदु हर निर्देशांक में ठीक बीच में होता है, और दो संख्याओं के ठीक बीच की संख्या उनका औसत होती है।`,
        `M = ((${ax} + ${ax + dx})/2, (${ay} + ${ay + dy})/2) = (${ax + dx / 2}, ${ay + dy / 2}). The midpoint is exactly halfway in each coordinate, and the number exactly halfway between two numbers is their average.`); },
    // 7 two-concept distance + midpoint
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18) * 2, x = ri(r, -8, 8), y = ri(r, -8, 8);
      return mk("ch07-distance", "two-concept", `दूरी ${c * k} इकाई, मध्य-बिंदु (${x + a * k / 2}, ${y + b * k / 2})`,
        `A(${x}, ${y}) और B(${x + a * k}, ${y + b * k}) के लिए पहले AB की दूरी, फिर AB का मध्य-बिंदु निकालिए।`,
        `For A(${x}, ${y}) and B(${x + a * k}, ${y + b * k}), first find the distance AB, then the midpoint of AB.`,
        `दूरी = √(${a * k}² + ${b * k}²) = ${c * k} इकाई। मध्य-बिंदु = ((${x} + ${x + a * k})/2, (${y} + ${y + b * k})/2) = (${x + a * k / 2}, ${y + b * k / 2})।`,
        `Distance = √(${a * k}² + ${b * k}²) = ${c * k} units. Midpoint = ((${x} + ${x + a * k})/2, (${y} + ${y + b * k})/2) = (${x + a * k / 2}, ${y + b * k / 2}).`); },
    // 8 estimate sqrt distance between integers
    (r) => { const dx = ri(r, 3, 45); let dy = ri(r, 3, 45); if (Number.isInteger(Math.sqrt(dx * dx + dy * dy))) dy += 1; const sq = dx * dx + dy * dy, lo = Math.floor(Math.sqrt(sq));
      return mk("ch07-distance", "estimate", `${lo} और ${lo + 1} इकाई के बीच, लगभग ${fmt(Math.sqrt(sq))}`,
        `A(0, 0) और B(${dx}, ${dy}) की दूरी बिना कैलकुलेटर के किन दो क्रमागत पूर्णांकों के बीच है? वर्गों से जाँचकर अंदाज़ा दीजिए।`,
        `Between which two consecutive integers does the distance between A(0, 0) and B(${dx}, ${dy}) lie, without a calculator? Estimate it, checking with squares.`,
        `दूरी² = ${dx}² + ${dy}² = ${sq}। ${lo}² = ${lo * lo} और ${lo + 1}² = ${(lo + 1) * (lo + 1)}, इसलिए दूरी ${lo} और ${lo + 1} के बीच है, लगभग ${fmt(Math.sqrt(sq))} इकाई।`,
        `Distance² = ${dx}² + ${dy}² = ${sq}. Since ${lo}² = ${lo * lo} and ${lo + 1}² = ${(lo + 1) * (lo + 1)}, the distance lies between ${lo} and ${lo + 1}, about ${fmt(Math.sqrt(sq))} units.`); },
    // 9 table-graph midpoint table missing
    (r) => { const ax = ri(r, -9, 9), ay = ri(r, -9, 9), dx = ri(r, 3, 10) * 2, dy = ri(r, 3, 10) * 2;
      return mk("ch07-section", "table-graph", `M(${ax + dx / 2}, ${ay + dy / 2})`,
        `तालिका पढ़िए: A(${ax}, ${ay}), B(${ax + dx}, ${ay + dy}), मध्य-बिंदु M = ? तालिका के पैटर्न (औसत) से M भरिए और जाँच के लिए AM और MB के x-अंतर बराबर दिखाइए।`,
        `Read the table: A(${ax}, ${ay}), B(${ax + dx}, ${ay + dy}), midpoint M = ? Fill in M using the averaging pattern and check that the x-differences AM and MB are equal.`,
        `M = ((${ax}+${ax + dx})/2, (${ay}+${ay + dy})/2) = (${ax + dx / 2}, ${ay + dy / 2})। x-अंतर: ${ax + dx / 2} − (${ax}) = ${dx / 2} और ${ax + dx} − ${ax + dx / 2} = ${dx / 2}, बराबर ✓।`,
        `M = ((${ax}+${ax + dx})/2, (${ay}+${ay + dy})/2) = (${ax + dx / 2}, ${ay + dy / 2}). x-differences: ${ax + dx / 2} − (${ax}) = ${dx / 2} and ${ax + dx} − ${ax + dx / 2} = ${dx / 2}, equal.`); },
    // 10 statement distance zero / same point
    (r) => { const x = ri(r, -15, 15), y = ri(r, -15, 15);
      return mk("ch07-distance", "statement", `गलत; दूरी 0 है`,
        `कथन: "बिंदुओं (${x}, ${y}) और (${x}, ${y}) के बीच दूरी कुछ न कुछ होगी क्योंकि निर्देशांक शून्य नहीं हैं।" सही या गलत? दूरी निकालकर तर्क दीजिए।`,
        `Statement: "The distance between (${x}, ${y}) and (${x}, ${y}) must be something, since the coordinates are not zero." True or false? Find the distance and give reasoning.`,
        `गलत। दोनों एक ही बिंदु हैं: अंतर 0 और 0 हैं, दूरी = √(0² + 0²) = 0। दूरी निर्देशांकों पर नहीं, उनके अंतर पर निर्भर करती है।`,
        `False. They are the same point: both differences are 0, so distance = √(0² + 0²) = 0. Distance depends on the differences, not on the coordinates themselves.`); },
    // 11 direct section internal ratio point
    (r) => { const m = ri(r, 1, 7); let n = ri(r, 1, 7); if (n === m) n += 1; const ax = ri(r, -8, 8), ay = ri(r, -8, 8), u = ri(r, 1, 6), v = ri(r, 1, 6);
      const bx = ax + (m + n) * u, by = ay + (m + n) * v;
      return mk("ch07-section", "direct", `P(${ax + m * u}, ${ay + m * v})`,
        `बिंदु P, A(${ax}, ${ay}) और B(${bx}, ${by}) को जोड़ने वाले रेखाखंड को अनुपात ${m}:${n} में बाँटता है (P, A के पास वाली ओर)। P के निर्देशांक निकालिए।`,
        `Point P divides the segment joining A(${ax}, ${ay}) and B(${bx}, ${by}) in the ratio ${m}:${n} (P nearer to A side as per the ratio). Find the coordinates of P.`,
        `विभाजन सूत्र: P = ((${m}×${bx} + ${n}×${ax})/${m + n}, (${m}×${by} + ${n}×${ay})/${m + n}) = (${ax + m * u}, ${ay + m * v})।`,
        `Section formula: P = ((${m}×${bx} + ${n}×${ax})/${m + n}, (${m}×${by} + ${n}×${ay})/${m + n}) = (${ax + m * u}, ${ay + m * v}).`); },
    // 12 reverse ratio given dividing point on x
    (r) => { const m = ri(r, 1, 8); let n = ri(r, 1, 8); if (n === m) n += 1; const ax = ri(r, -10, 5), u = ri(r, 2, 7);
      return mk("ch07-section", "reverse", `अनुपात ${m}:${n}`,
        `x-अक्ष पर A(${ax}, 0), P(${ax + m * u}, 0) और B(${ax + (m + n) * u}, 0) हैं। P, AB को किस अनुपात में बाँटता है? दूरियाँ निकालकर बताइए।`,
        `On the x-axis, A(${ax}, 0), P(${ax + m * u}, 0) and B(${ax + (m + n) * u}, 0). In what ratio does P divide AB? Find the distances and state the ratio.`,
        `AP = ${ax + m * u} − (${ax}) = ${m * u}, PB = ${ax + (m + n) * u} − ${ax + m * u} = ${n * u}। अनुपात AP:PB = ${m * u}:${n * u} = ${m}:${n}।`,
        `AP = ${ax + m * u} − (${ax}) = ${m * u}, PB = ${ax + (m + n) * u} − ${ax + m * u} = ${n * u}. Ratio AP:PB = ${m * u}:${n * u} = ${m}:${n}.`); },
    // 13 mistake section formula weights swapped
    (r) => { const m = ri(r, 2, 6); let n = ri(r, 1, 5); if (n === m) n += 1; const ax = ri(r, -6, 6), u = ri(r, 2, 6); const bx = ax + (m + n) * u; const [h, e] = nm(r);
      return mk("ch07-section", "mistake", `P का x = ${ax + m * u}`,
        `A(${ax}, 0) और B(${bx}, 0) को P अनुपात ${m}:${n} में बाँटता है। ${h} ने P का x = (${n}×${bx} + ${m}×${ax})/${m + n} लिखा। गलती बताइए और सही x निकालिए।`,
        `P divides A(${ax}, 0) and B(${bx}, 0) in the ratio ${m}:${n}. ${e} wrote the x-coordinate of P as (${n}×${bx} + ${m}×${ax})/${m + n}. Point out the mistake and find the correct x.`,
        `भार उलटे हैं: P, B के जितना पास है उतना भार B को मिलता है — x = (${m}×${bx} + ${n}×${ax})/${m + n} = ${ax + m * u}। याद रखें: अनुपात का पहला अंक दूसरे सिरे के साथ जाता है।`,
        `The weights are swapped: B gets the weight of how close P is to B — x = (${m}×${bx} + ${n}×${ax})/${m + n} = ${ax + m * u}. Remember: the first number of the ratio goes with the far endpoint.`); },
    // 14 pattern points on line y=x distance
    (r) => { const s = ri(r, 5, 80);
      return mk("ch07-distance", "pattern", `लगभग ${fmt(s * Math.SQRT2)} इकाई`,
        `तालिका: मूल बिंदु से (1, 1) की दूरी √2, (2, 2) की 2√2, (3, 3) की 3√2 इकाई है। पैटर्न से (${s}, ${s}) की दूरी √ के रूप में और लगभग मान में बताइए।`,
        `Table: distance from the origin of (1, 1) is √2, of (2, 2) is 2√2, of (3, 3) is 3√2 units. Using the pattern, give the distance of (${s}, ${s}) in root form and approximately.`,
        `पैटर्न: (t, t) की दूरी t√2 होती है। इसलिए (${s}, ${s}) की दूरी ${s}√2 ≈ ${fmt(s * Math.SQRT2)} इकाई।`,
        `Pattern: distance of (t, t) is t√2. So the distance of (${s}, ${s}) is ${s}√2 ≈ ${fmt(s * Math.SQRT2)} units.`); },
    // 15 real-life section meeting point ratio
    (r) => { const m = ri(r, 1, 5); let n = ri(r, 1, 5); if (n === m) n += 1; const ax = ri(r, 0, 8), ay = ri(r, 0, 8), u = ri(r, 1, 5), v = ri(r, 1, 5);
      return mk("ch07-section", "real-life", `मिलने का बिंदु (${ax + m * u}, ${ay + m * v})`,
        `नक्शे पर एक गाँव A(${ax}, ${ay}) और कस्बा B(${ax + (m + n) * u}, ${ay + (m + n) * v}) है। दोनों के बीच रास्ते पर वह बिंदु कहाँ है जो A से ${m} भाग और B से ${n} भाग दूर है (अनुपात ${m}:${n})?`,
        `On a map, a village is at A(${ax}, ${ay}) and a town at B(${ax + (m + n) * u}, ${ay + (m + n) * v}). Where is the point on the way between them that is ${m} parts from A and ${n} parts from B (ratio ${m}:${n})?`,
        `विभाजन सूत्र से बिंदु = ((${m}×${ax + (m + n) * u} + ${n}×${ax})/${m + n}, (${m}×${ay + (m + n) * v} + ${n}×${ay})/${m + n}) = (${ax + m * u}, ${ay + m * v})।`,
        `By the section formula, the point is ((${m}×${ax + (m + n) * u} + ${n}×${ax})/${m + n}, (${m}×${ay + (m + n) * v} + ${n}×${ay})/${m + n}) = (${ax + m * u}, ${ay + m * v}).`); },
    // 16 why-proof distance formula Pythagoras
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18), x = ri(r, -7, 7), y = ri(r, -7, 7);
      return mk("ch07-distance", "why-proof", `${c * k} इकाई`,
        `A(${x}, ${y}) और B(${x + a * k}, ${y + b * k}) की दूरी निकालिए और कारण लिखिए कि दूरी सूत्र में वर्गों का योग और वर्गमूल क्यों आता है।`,
        `Find the distance between A(${x}, ${y}) and B(${x + a * k}, ${y + b * k}) and explain why the distance formula has a sum of squares and a square root.`,
        `A से क्षैतिज और B से ऊर्ध्वाधर रेखा खींचने पर समकोण त्रिभुज बनता है जिसकी भुजाएँ ${a * k} और ${b * k} हैं और AB कर्ण है। पाइथागोरस से AB = √(${a * k}² + ${b * k}²) = ${c * k} इकाई।`,
        `A horizontal line from A and a vertical line from B form a right triangle with legs ${a * k} and ${b * k} and hypotenuse AB. By Pythagoras, AB = √(${a * k}² + ${b * k}²) = ${c * k} units.`); },
    // 17 two-concept trisection points
    (r) => { const ax = ri(r, -9, 9), ay = ri(r, -9, 9), u = ri(r, 1, 7), v = ri(r, 1, 7);
      return mk("ch07-section", "two-concept", `(${ax + u}, ${ay + v}) और (${ax + 2 * u}, ${ay + 2 * v})`,
        `A(${ax}, ${ay}) और B(${ax + 3 * u}, ${ay + 3 * v}) को जोड़ने वाले रेखाखंड के त्रिभाजन बिंदु (तीन बराबर भाग करने वाले दो बिंदु) निकालिए।`,
        `Find the trisection points (the two points dividing into three equal parts) of the segment joining A(${ax}, ${ay}) and B(${ax + 3 * u}, ${ay + 3 * v}).`,
        `पहला बिंदु अनुपात 1:2 में: (${ax} + ${u}, ${ay} + ${v}) = (${ax + u}, ${ay + v})। दूसरा अनुपात 2:1 में: (${ax + 2 * u}, ${ay + 2 * v})। हर कदम में x में ${u} और y में ${v} जुड़ता है।`,
        `First point in ratio 1:2: (${ax + u}, ${ay + v}). Second in ratio 2:1: (${ax + 2 * u}, ${ay + 2 * v}). Each step adds ${u} to x and ${v} to y.`); },
    // 18 estimate section point approx from map reading
    (r) => { const m = ri(r, 1, 4); let n = ri(r, 1, 4); if (n === m) n += 1; const ax = ri(r, 0, 10), u = ri(r, 2, 6);
      return mk("ch07-section", "estimate", `x लगभग ${ax + m * u}`,
        `नक्शे पर A का x = ${ax} और B का x = ${ax + (m + n) * u} पढ़ा गया। बीच का बिंदु P, AB को ${m}:${n} में बाँटता है। P के x का मान निकालिए और बताइए कि नक्शे से पढ़ा मान लगभग क्यों रहेगा।`,
        `On a map, A's x is read as ${ax} and B's x as ${ax + (m + n) * u}. Point P between them divides AB in the ratio ${m}:${n}. Find P's x and say why a value read from a map remains approximate.`,
        `x = (${m}×${ax + (m + n) * u} + ${n}×${ax})/${m + n} = ${ax + m * u}। नक्शे से निर्देशांक पढ़ने में छोटी गलती होती है, इसलिए असली स्थिति इसके आस-पास होगी।`,
        `x = (${m}×${ax + (m + n) * u} + ${n}×${ax})/${m + n} = ${ax + m * u}. Reading coordinates from a map has small errors, so the true position will be near this.`); },
    // 19 table-graph coordinates distance table
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18), x = ri(r, -6, 6), y = ri(r, -6, 6);
      return mk("ch07-distance", "table-graph", `${c * k} इकाई`,
        `तालिका: P(${x}, ${y}), Q(${x + a * k}, ${y}), R(${x + a * k}, ${y + b * k})। तालिका पढ़कर PQ, QR और PR निकालिए — PR के लिए कौन-सा प्रमेय लगेगा?`,
        `Table: P(${x}, ${y}), Q(${x + a * k}, ${y}), R(${x + a * k}, ${y + b * k}). Reading the table, find PQ, QR and PR — which theorem applies for PR?`,
        `PQ = ${a * k} (केवल x बदला), QR = ${b * k} (केवल y बदला), ∠Q = 90° है। पाइथागोरस से PR = √(${a * k}² + ${b * k}²) = ${c * k} इकाई।`,
        `PQ = ${a * k} (only x changes), QR = ${b * k} (only y changes), and angle Q = 90°. By Pythagoras, PR = √(${a * k}² + ${b * k}²) = ${c * k} units.`); },
    // 20 statement midpoint of diagonal parallelogram
    (r) => { const ax = ri(r, -8, 8), ay = ri(r, -8, 8), u = ri(r, 3, 10), v = ri(r, 3, 10);
      return mk("ch07-section", "statement", `सही है; मध्य-बिंदु (${ax + u}, ${ay + v})`,
        `चतुर्भुज के शीर्ष A(${ax}, ${ay}), B(${ax + 2 * u}, ${ay}), C(${ax + 2 * u}, ${ay + 2 * v}), D(${ax}, ${ay + 2 * v}) हैं। कथन: "दोनों विकर्णों का मध्य-बिंदु एक ही है।" जाँचिए और मध्य-बिंदु लिखिए।`,
        `A quadrilateral has vertices A(${ax}, ${ay}), B(${ax + 2 * u}, ${ay}), C(${ax + 2 * u}, ${ay + 2 * v}), D(${ax}, ${ay + 2 * v}). Statement: "Both diagonals have the same midpoint." Check it and write the midpoint.`,
        `विकर्ण AC का मध्य-बिंदु ((${ax}+${ax + 2 * u})/2, (${ay}+${ay + 2 * v})/2) = (${ax + u}, ${ay + v})। विकर्ण BD का भी ((${ax + 2 * u}+${ax})/2, (${ay}+${ay + 2 * v})/2) = (${ax + u}, ${ay + v})। कथन सही है।`,
        `Midpoint of diagonal AC is ((${ax}+${ax + 2 * u})/2, (${ay}+${ay + 2 * v})/2) = (${ax + u}, ${ay + v}). Midpoint of BD is also (${ax + u}, ${ay + v}). The statement is true.`); },
    // 21 direct distance from origin negative coords
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18);
      return mk("ch07-distance", "direct", `${c * k} इकाई`,
        `बिंदु P(${-a * k}, ${b * k}) की मूल बिंदु O(0, 0) से दूरी निकालिए। ऋणात्मक निर्देशांक से दूरी पर क्या असर पड़ता है, यह भी लिखिए।`,
        `Find the distance of P(${-a * k}, ${b * k}) from the origin O(0, 0). Also state what effect the negative coordinate has on the distance.`,
        `OP = √((${-a * k})² + ${b * k}²) = √(${a * a * k * k} + ${b * b * k * k}) = ${c * k} इकाई। वर्ग करने से ऋण चिह्न खत्म हो जाता है, दूरी हमेशा धनात्मक रहती है।`,
        `OP = √((${-a * k})² + ${b * k}²) = √(${a * a * k * k} + ${b * b * k * k}) = ${c * k} units. Squaring removes the negative sign; distance is always positive.`); },
    // 22 reverse section find B given P and ratio
    (r) => { const m = ri(r, 1, 6); let n = ri(r, 1, 6); if (n === m) n += 1; const ax = ri(r, -8, 8), ay = ri(r, -8, 8), u = ri(r, 1, 6), v = ri(r, 1, 6);
      return mk("ch07-section", "reverse", `B(${ax + (m + n) * u}, ${ay + (m + n) * v})`,
        `P(${ax + m * u}, ${ay + m * v}), A(${ax}, ${ay}) और B को जोड़ने वाले रेखाखंड को अनुपात ${m}:${n} में बाँटता है। B के निर्देशांक उलटी सोच से निकालिए।`,
        `P(${ax + m * u}, ${ay + m * v}) divides the segment joining A(${ax}, ${ay}) and B in the ratio ${m}:${n}. Working backwards, find the coordinates of B.`,
        `A से P तक x में ${m * u} बढ़ा, यह ${m} भाग है, इसलिए एक भाग ${u} और कुल बढ़त ${(m + n) * u}। इसी तरह y में कुल बढ़त ${(m + n) * v}। B = (${ax + (m + n) * u}, ${ay + (m + n) * v})।`,
        `From A to P, x increases by ${m * u}, which is ${m} parts, so one part is ${u} and the total increase is ${(m + n) * u}. Similarly y increases by ${(m + n) * v} in total. B = (${ax + (m + n) * u}, ${ay + (m + n) * v}).`); },
    // 23 mistake midpoint subtract instead of average
    (r) => { const ax = ri(r, 2, 12), ay = ri(r, 2, 12), dx = ri(r, 3, 9) * 2, dy = ri(r, 3, 9) * 2; const [h, e] = nm(r);
      return mk("ch07-section", "mistake", `M(${ax + dx / 2}, ${ay + dy / 2})`,
        `A(${ax}, ${ay}) और B(${ax + dx}, ${ay + dy}) के मध्य-बिंदु के लिए ${h} ने ((${ax + dx}−${ax})/2, (${ay + dy}−${ay})/2) = (${dx / 2}, ${dy / 2}) लिखा। गलती बताइए और सही मध्य-बिंदु निकालिए।`,
        `For the midpoint of A(${ax}, ${ay}) and B(${ax + dx}, ${ay + dy}), ${e} wrote ((${ax + dx}−${ax})/2, (${ay + dy}−${ay})/2) = (${dx / 2}, ${dy / 2}). Point out the mistake and find the correct midpoint.`,
        `मध्य-बिंदु में योग का औसत आता है, अंतर का आधा नहीं — अंतर का आधा केवल A से कितना आगे जाना है, यह बताता है। सही M = ((${ax}+${ax + dx})/2, (${ay}+${ay + dy})/2) = (${ax + dx / 2}, ${ay + dy / 2})।`,
        `The midpoint uses the average of the sum, not half the difference — half the difference only tells how far to move from A. Correct M = ((${ax}+${ax + dx})/2, (${ay}+${ay + dy})/2) = (${ax + dx / 2}, ${ay + dy / 2}).`); },
    // 24 pattern section points equal steps
    (r) => { const n = ri(r, 4, 9), u = ri(r, 1, 6), v = ri(r, 1, 6), ax = ri(r, -6, 6), ay = ri(r, -6, 6);
      return mk("ch07-section", "pattern", `तीसरा बिंदु (${ax + 3 * u}, ${ay + 3 * v})`,
        `A(${ax}, ${ay}) से B(${ax + n * u}, ${ay + n * v}) तक रेखाखंड को ${n} बराबर भागों में बाँटा गया। पहले दो विभाजन बिंदु (${ax + u}, ${ay + v}) और (${ax + 2 * u}, ${ay + 2 * v}) हैं। पैटर्न से तीसरा बिंदु बताइए और नियम लिखिए।`,
        `The segment from A(${ax}, ${ay}) to B(${ax + n * u}, ${ay + n * v}) is divided into ${n} equal parts. The first two division points are (${ax + u}, ${ay + v}) and (${ax + 2 * u}, ${ay + 2 * v}). Using the pattern, give the third point and state the rule.`,
        `हर कदम में x में ${u} और y में ${v} जुड़ता है। तीसरा बिंदु = (${ax + 2 * u} + ${u}, ${ay + 2 * v} + ${v}) = (${ax + 3 * u}, ${ay + 3 * v})।`,
        `Each step adds ${u} to x and ${v} to y. The third point is (${ax + 2 * u} + ${u}, ${ay + 2 * v} + ${v}) = (${ax + 3 * u}, ${ay + 3 * v}).`); },
    // 25 real-life distance two villages via coordinates
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18), x = ri(r, 0, 10), y = ri(r, 0, 10);
      return mk("ch07-distance", "real-life", `${c * k} किमी`,
        `दो गाँव नक्शे पर (${x}, ${y}) और (${x + a * k}, ${y + b * k}) पर हैं, पैमाना 1 इकाई = 1 किमी है। दोनों गाँवों के बीच सीधी दूरी निकालिए।`,
        `Two villages are at (${x}, ${y}) and (${x + a * k}, ${y + b * k}) on a map with scale 1 unit = 1 km. Find the straight-line distance between the villages.`,
        `अंतर: x में ${a * k} किमी, y में ${b * k} किमी। दूरी = √(${a * k}² + ${b * k}²) = ${c * k} किमी।`,
        `Differences: ${a * k} km in x, ${b * k} km in y. Distance = √(${a * k}² + ${b * k}²) = ${c * k} km.`); },
    // 26 why-proof section weights reason
    (r) => { const m = ri(r, 2, 6), n = 1, ax = ri(r, -6, 6), ay = ri(r, -6, 6), u = ri(r, 1, 6), v = ri(r, 1, 6);
      return mk("ch07-section", "why-proof", `P(${ax + m * u}, ${ay + m * v})`,
        `P, A(${ax}, ${ay}) और B(${ax + (m + n) * u}, ${ay + (m + n) * v}) को अनुपात ${m}:${n} में बाँटता है। P निकालिए और कारण लिखिए कि सूत्र में B के निर्देशांक के साथ ${m} क्यों आता है, ${n} क्यों नहीं।`,
        `P divides A(${ax}, ${ay}) and B(${ax + (m + n) * u}, ${ay + (m + n) * v}) in the ratio ${m}:${n}. Find P and explain why ${m}, not ${n}, multiplies B's coordinates in the formula.`,
        `P = (${ax + m * u}, ${ay + m * v})। P, A से ${m} भाग दूर और B से केवल ${n} भाग दूर है, यानी B के पास है — इसलिए B का भार ${m} बड़ा है। पास वाले सिरे का भार बड़ा होता है।`,
        `P = (${ax + m * u}, ${ay + m * v}). P is ${m} parts from A and only ${n} part from B, i.e. close to B — so B's weight ${m} is larger. The nearer endpoint gets the larger weight.`); },
    // 27 two-concept isosceles check distances
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18);
      return mk("ch07-distance", "two-concept", `PA = PB = ${c * k} इकाई, समद्विबाहु है`,
        `A(${-a * k}, 0), B(${a * k}, 0) और P(0, ${b * k}) हैं। PA और PB निकालिए और बताइए कि △PAB समद्विबाहु है या नहीं। AB भी लिखिए।`,
        `A(${-a * k}, 0), B(${a * k}, 0) and P(0, ${b * k}). Find PA and PB and state whether triangle PAB is isosceles. Also write AB.`,
        `PA = √(${a * k}² + ${b * k}²) = ${c * k} इकाई, PB भी उतना ही = ${c * k} इकाई। दो भुजाएँ बराबर हैं, इसलिए समद्विबाहु है। AB = ${2 * a * k} इकाई।`,
        `PA = √(${a * k}² + ${b * k}²) = ${c * k} units, and PB is the same, ${c * k} units. Two sides are equal, so it is isosceles. AB = ${2 * a * k} units.`); },
    // 28 estimate distance approx using 3-4-5 guess
    (r) => { const dx = ri(r, 3, 48), dy = ri(r, 3, 48); const sq = dx * dx + dy * dy;
      return mk("ch07-distance", "estimate", `लगभग ${fmt(Math.sqrt(sq))} इकाई`,
        `A(0, 0) से B(${dx}, ${dy}) की दूरी का अंदाज़ा लगाइए: पहले दूरी² निकालिए, फिर बताइए कि दूरी किस पूर्णांक के सबसे पास है।`,
        `Estimate the distance from A(0, 0) to B(${dx}, ${dy}): first find distance², then state which integer the distance is closest to.`,
        `दूरी² = ${dx}² + ${dy}² = ${sq}, दूरी = √${sq} ≈ ${fmt(Math.sqrt(sq))} इकाई, जो ${Math.round(Math.sqrt(sq))} के सबसे पास है।`,
        `Distance² = ${dx}² + ${dy}² = ${sq}, so distance = √${sq} ≈ ${fmt(Math.sqrt(sq))} units, closest to ${Math.round(Math.sqrt(sq))}.`); },
    // 29 table-graph section ratio table
    (r) => { const ax = ri(r, -8, 8), u = ri(r, 2, 8);
      return mk("ch07-section", "table-graph", `P का x = ${ax + 3 * u}`,
        `तालिका: A का x = ${ax}, B का x = ${ax + 5 * u}। P, AB को 3:2 में बाँटता है। तालिका के कदम (एक भाग = ${u}) से P का x भरिए और जाँचिए कि PB कितने भाग है।`,
        `Table: A's x = ${ax}, B's x = ${ax + 5 * u}. P divides AB in the ratio 3:2. Using the step in the table (one part = ${u}), fill in P's x and check how many parts PB is.`,
        `कुल 5 भाग, एक भाग = ${u}। P का x = ${ax} + 3×${u} = ${ax + 3 * u}। PB = ${ax + 5 * u} − ${ax + 3 * u} = ${2 * u}, यानी 2 भाग ✓।`,
        `Total 5 parts, one part = ${u}. P's x = ${ax} + 3×${u} = ${ax + 3 * u}. PB = ${ax + 5 * u} − ${ax + 3 * u} = ${2 * u}, i.e. 2 parts.`); },
    // 30 statement equidistant from origin
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18);
      return mk("ch07-distance", "statement", `सही है; दोनों दूरी ${c * k} इकाई`,
        `कथन: "बिंदु (${a * k}, ${b * k}) और (${b * k}, ${a * k}) मूल बिंदु से बराबर दूरी पर हैं।" सही या गलत? दोनों दूरियाँ निकालकर जाँचिए।`,
        `Statement: "The points (${a * k}, ${b * k}) and (${b * k}, ${a * k}) are at equal distances from the origin." True or false? Check by finding both distances.`,
        `सही है। पहली दूरी = √(${a * k}² + ${b * k}²) = ${c * k}, दूसरी = √(${b * k}² + ${a * k}²) = ${c * k} इकाई। निर्देशांक आपस में बदलने से वर्गों का योग नहीं बदलता।`,
        `True. First distance = √(${a * k}² + ${b * k}²) = ${c * k}, second = √(${b * k}² + ${a * k}²) = ${c * k} units. Swapping coordinates does not change the sum of squares.`); },
    // 31 direct section midpoint of diagonal endpoints
    (r) => { const ax = ri(r, -12, 12), ay = ri(r, -12, 12), dx = ri(r, 2, 12) * 2, dy = ri(r, 2, 12) * 2;
      return mk("ch07-section", "direct", `(${ax + dx / 2}, ${ay + dy / 2})`,
        `एक विकर्ण के सिरे (${ax}, ${ay}) और (${ax + dx}, ${ay + dy}) हैं। विकर्ण का मध्य-बिंदु निकालिए।`,
        `The endpoints of a diagonal are (${ax}, ${ay}) and (${ax + dx}, ${ay + dy}). Find the midpoint of the diagonal.`,
        `मध्य-बिंदु = ((${ax} + ${ax + dx})/2, (${ay} + ${ay + dy})/2) = (${ax + dx / 2}, ${ay + dy / 2})।`,
        `Midpoint = ((${ax} + ${ax + dx})/2, (${ay} + ${ay + dy})/2) = (${ax + dx / 2}, ${ay + dy / 2}).`); },
    // 32 reverse distance find missing coordinate (triple)
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18), x = ri(r, -8, 8);
      return mk("ch07-distance", "reverse", `y = ${b * k} (या ${-b * k})`,
        `A(${x}, 0) और B(${x + a * k}, y) के बीच दूरी ${c * k} इकाई है। उलटी सोच से y निकालिए — y के कितने मान संभव हैं?`,
        `The distance between A(${x}, 0) and B(${x + a * k}, y) is ${c * k} units. Working backwards, find y — how many values of y are possible?`,
        `दूरी² = ${a * k}² + y² = ${c * k}², इसलिए y² = ${c * c * k * k} − ${a * a * k * k} = ${b * b * k * k}, y = ±${b * k}। दो मान संभव हैं: x-अक्ष के ऊपर और नीचे।`,
        `Distance² = ${a * k}² + y² = ${c * k}², so y² = ${c * c * k * k} − ${a * a * k * k} = ${b * b * k * k}, y = ±${b * k}. Two values are possible: above and below the x-axis.`); },
    // 33 mistake distance subtract coordinates wrong order sign
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18), x = ri(r, 3, 12), y = ri(r, 3, 12); const [h, e] = nm(r);
      return mk("ch07-distance", "mistake", `${c * k} इकाई`,
        `A(${x}, ${y}) और B(${x - a * k}, ${y - b * k}) की दूरी में ${h} को अंतर ऋणात्मक मिले और उसने दूरी ऋणात्मक लिख दी। गलती समझाइए और सही दूरी निकालिए।`,
        `For A(${x}, ${y}) and B(${x - a * k}, ${y - b * k}), ${e} got negative differences and wrote a negative distance. Explain the mistake and find the correct distance.`,
        `अंतर ${-a * k} और ${-b * k} हैं, लेकिन वर्ग करने पर चिह्न खत्म हो जाता है: दूरी = √(${a * k}² + ${b * k}²) = ${c * k} इकाई। दूरी कभी ऋणात्मक नहीं होती।`,
        `The differences are ${-a * k} and ${-b * k}, but squaring removes the sign: distance = √(${a * k}² + ${b * k}²) = ${c * k} units. Distance is never negative.`); },
    // 34 pattern midpoint steps halving
    (r) => { const L = pick(r, [64, 96, 128, 160, 192, 224, 256, 320, 384]), n = ri(r, 3, 7);
      return mk("ch07-section", "pattern", `${fmt(L / 2 ** n)} इकाई`,
        `x-अक्ष पर A(0, 0) और B(${L}, 0) हैं। बार-बार मध्य-बिंदु लेकर A की ओर आधा करते जाएँ: पहले ${L / 2}, फिर ${L / 4}, फिर ${L / 8}... ${n} बार आधा करने पर x कितना होगा?`,
        `On the x-axis, A(0, 0) and B(${L}, 0). Repeatedly take the midpoint towards A: first ${L / 2}, then ${L / 4}, then ${L / 8}... After halving ${n} times, what is x?`,
        `हर बार x आधा होता है: ${n} बार में x = ${L}/2^${n} = ${L}/${2 ** n} = ${fmt(L / 2 ** n)} इकाई।`,
        `Each time x is halved: after ${n} times, x = ${L}/2^${n} = ${L}/${2 ** n} = ${fmt(L / 2 ** n)} units.`); },
    // 35 real-life section bus stop ratio
    (r) => { const m = ri(r, 1, 6); let n = ri(r, 1, 6); if (n === m) n += 1; const ax = ri(r, 0, 9), ay = ri(r, 0, 9), u = ri(r, 1, 5), v = ri(r, 1, 5);
      return mk("ch07-section", "real-life", `बस स्टॉप (${ax + m * u}, ${ay + m * v})`,
        `घर H(${ax}, ${ay}) और स्कूल S(${ax + (m + n) * u}, ${ay + (m + n) * v}) के बीच सीधे रास्ते पर बस स्टॉप इस तरह है कि घर से स्कूल की ओर ${m}:${n} अनुपात में है। बस स्टॉप के निर्देशांक निकालिए।`,
        `On the straight way from home H(${ax}, ${ay}) to school S(${ax + (m + n) * u}, ${ay + (m + n) * v}), a bus stop divides the way in the ratio ${m}:${n} from home. Find the coordinates of the bus stop.`,
        `विभाजन सूत्र: ((${m}×${ax + (m + n) * u} + ${n}×${ax})/${m + n}, (${m}×${ay + (m + n) * v} + ${n}×${ay})/${m + n}) = (${ax + m * u}, ${ay + m * v})।`,
        `Section formula: ((${m}×${ax + (m + n) * u} + ${n}×${ax})/${m + n}, (${m}×${ay + (m + n) * v} + ${n}×${ay})/${m + n}) = (${ax + m * u}, ${ay + m * v}).`); },
    // 36 why-proof collinear distances sum
    (r) => { const u = ri(r, 2, 9), m = ri(r, 2, 7), n = ri(r, 2, 7), ax = ri(r, -9, 9);
      return mk("ch07-distance", "why-proof", `AP + PB = AB = ${(m + n) * u} इकाई, संरेख हैं`,
        `x-अक्ष पर A(${ax}, 0), P(${ax + m * u}, 0), B(${ax + (m + n) * u}, 0) हैं। AP, PB और AB निकालकर दिखाइए कि P, A और B के बीच है और तीनों संरेख हैं।`,
        `On the x-axis, A(${ax}, 0), P(${ax + m * u}, 0), B(${ax + (m + n) * u}, 0). Find AP, PB and AB and show P lies between A and B and the three are collinear.`,
        `AP = ${m * u}, PB = ${n * u}, AB = ${(m + n) * u} इकाई। AP + PB = ${m * u} + ${n * u} = ${(m + n) * u} = AB, इसलिए P बीच में है और तीनों एक ही रेखा पर हैं।`,
        `AP = ${m * u}, PB = ${n * u}, AB = ${(m + n) * u} units. AP + PB = ${m * u} + ${n * u} = ${(m + n) * u} = AB, so P is between A and B and all three are on one line.`); },
    // 37 two-concept point on x-axis equidistant
    (r) => { const d = ri(r, 3, 14), h = ri(r, 2, 12);
      return mk("ch07-distance", "two-concept", `P(0, 0) से दूरी ${fmt(Math.sqrt(d * d + h * h))} इकाई`,
        `A(${-d}, ${h}) और B(${d}, ${h}) हैं। x-अक्ष पर वह बिंदु P बताइए जो A और B से बराबर दूरी पर हो, और वह दूरी निकालिए।`,
        `A(${-d}, ${h}) and B(${d}, ${h}). Give the point P on the x-axis equidistant from A and B, and find that distance.`,
        `सममिति से P मूल बिंदु (0, 0) है, क्योंकि A और B y-अक्ष के दोनों ओर बराबर दूरी पर हैं। PA = √(${d}² + ${h}²) = √${d * d + h * h} ≈ ${fmt(Math.sqrt(d * d + h * h))} इकाई, PB भी उतनी ही।`,
        `By symmetry P is the origin (0, 0), since A and B are equally placed on the two sides of the y-axis. PA = √(${d}² + ${h}²) = √${d * d + h * h} ≈ ${fmt(Math.sqrt(d * d + h * h))} units, and PB is the same.`); },
    // 38 estimate section midpoint approx map
    (r) => { const ax = ri(r, 0, 20), ay = ri(r, 0, 20), dx = ri(r, 5, 25), dy = ri(r, 5, 25);
      return mk("ch07-section", "estimate", `मध्य-बिंदु लगभग (${fmt(ax + dx / 2)}, ${fmt(ay + dy / 2)})`,
        `नक्शे से दो जगहों के निर्देशांक लगभग (${ax}, ${ay}) और (${ax + dx}, ${ay + dy}) पढ़े गए। बीच की जगह (मध्य-बिंदु) का अंदाज़ा दीजिए।`,
        `From a map, two places are read approximately as (${ax}, ${ay}) and (${ax + dx}, ${ay + dy}). Estimate the place midway between them (the midpoint).`,
        `मध्य-बिंदु ≈ ((${ax} + ${ax + dx})/2, (${ay} + ${ay + dy})/2) = (${fmt(ax + dx / 2)}, ${fmt(ay + dy / 2)})। निर्देशांक लगभग पढ़े गए हैं, इसलिए यह भी अंदाज़ा है।`,
        `Midpoint ≈ ((${ax} + ${ax + dx})/2, (${ay} + ${ay + dy})/2) = (${fmt(ax + dx / 2)}, ${fmt(ay + dy / 2)}). The coordinates were read approximately, so this is also an estimate.`); },
    // 39 table-graph distance from origin table
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18);
      return mk("ch07-distance", "table-graph", `सबसे दूर (${a * k}, ${b * k}), दूरी ${c * k} इकाई`,
        `तालिका के बिंदु: (${a}, 0), (0, ${b}), (${a * k}, ${b * k})। हर बिंदु की मूल बिंदु से दूरी निकालकर बताइए कि सबसे दूर कौन-सा है।`,
        `Points in the table: (${a}, 0), (0, ${b}), (${a * k}, ${b * k}). Find each point's distance from the origin and state which is farthest.`,
        `दूरियाँ: ${a}, ${b} और √(${a * k}² + ${b * k}²) = ${c * k} इकाई। सबसे दूर (${a * k}, ${b * k}) है, दूरी ${c * k} इकाई।`,
        `Distances: ${a}, ${b} and √(${a * k}² + ${b * k}²) = ${c * k} units. The farthest is (${a * k}, ${b * k}) at ${c * k} units.`); },
    // 40 statement section ratio 1:1 is midpoint
    (r) => { const ax = ri(r, -10, 10), ay = ri(r, -10, 10), dx = ri(r, 2, 11) * 2, dy = ri(r, 2, 11) * 2;
      return mk("ch07-section", "statement", `सही है; बिंदु (${ax + dx / 2}, ${ay + dy / 2})`,
        `कथन: "अनुपात 1:1 में बाँटने वाला बिंदु ही मध्य-बिंदु होता है।" A(${ax}, ${ay}) और B(${ax + dx}, ${ay + dy}) के लिए विभाजन सूत्र से जाँचिए।`,
        `Statement: "The point dividing in the ratio 1:1 is the midpoint." Check it with the section formula for A(${ax}, ${ay}) and B(${ax + dx}, ${ay + dy}).`,
        `सही है। विभाजन सूत्र में m = n = 1 रखने पर बिंदु = ((${ax + dx} + ${ax})/2, (${ay + dy} + ${ay})/2) = (${ax + dx / 2}, ${ay + dy / 2}), जो मध्य-बिंदु ही है।`,
        `True. Putting m = n = 1 in the section formula gives ((${ax + dx} + ${ax})/2, (${ay + dy} + ${ay})/2) = (${ax + dx / 2}, ${ay + dy / 2}), which is exactly the midpoint.`); },
    // 41 direct distance horizontal/vertical combined perimeter-ish
    (r) => { const w = ri(r, 4, 20), h = ri(r, 3, 18), x = ri(r, -9, 9), y = ri(r, -9, 9);
      return mk("ch07-distance", "direct", `PQ = ${w}, QR = ${h}, PR = ${fmt(Math.sqrt(w * w + h * h))} इकाई`,
        `P(${x}, ${y}), Q(${x + w}, ${y}), R(${x + w}, ${y + h}) हैं। PQ, QR और PR निकालिए।`,
        `P(${x}, ${y}), Q(${x + w}, ${y}), R(${x + w}, ${y + h}). Find PQ, QR and PR.`,
        `PQ = ${w} (क्षैतिज), QR = ${h} (ऊर्ध्वाधर), ∠Q = 90° इसलिए PR = √(${w}² + ${h}²) = √${w * w + h * h} ≈ ${fmt(Math.sqrt(w * w + h * h))} इकाई।`,
        `PQ = ${w} (horizontal), QR = ${h} (vertical), angle Q = 90°, so PR = √(${w}² + ${h}²) = √${w * w + h * h} ≈ ${fmt(Math.sqrt(w * w + h * h))} units.`); },
    // 42 reverse ratio y-axis divides segment (x=0)
    (r) => { const m = ri(r, 1, 7); let n = ri(r, 1, 7); if (n === m) n += 1; const u = ri(r, 2, 8), ay = ri(r, -9, 9), v = ri(r, 1, 6);
      return mk("ch07-section", "reverse", `अनुपात ${m}:${n}, बिंदु (0, ${ay + m * v})`,
        `A(${-m * u}, ${ay}) और B(${n * u}, ${ay + (m + n) * v}) को जोड़ने वाला रेखाखंड y-अक्ष को किस बिंदु पर और किस अनुपात में काटता है?`,
        `At what point and in what ratio does the segment joining A(${-m * u}, ${ay}) and B(${n * u}, ${ay + (m + n) * v}) cut the y-axis?`,
        `y-अक्ष पर x = 0 है। A से x में कुल बढ़त ${(m + n) * u} है और 0 तक बढ़त ${m * u} है, यानी ${m} भाग; बाकी ${n} भाग। अनुपात ${m}:${n}, बिंदु का y = ${ay} + ${m}×${v} = ${ay + m * v}, बिंदु (0, ${ay + m * v})।`,
        `On the y-axis x = 0. Total increase in x from A is ${(m + n) * u} and the increase up to 0 is ${m * u}, i.e. ${m} parts; the rest is ${n} parts. Ratio ${m}:${n}, and y = ${ay} + ${m}×${v} = ${ay + m * v}, point (0, ${ay + m * v}).`); },
    // 43 mistake distance formula add coordinates
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18), x = ri(r, 1, 9), y = ri(r, 1, 9); const [h, e] = nm(r);
      return mk("ch07-distance", "mistake", `${c * k} इकाई`,
        `A(${x}, ${y}) और B(${x + a * k}, ${y + b * k}) की दूरी के लिए ${h} ने √(( ${x + a * k}+${x})² + (${y + b * k}+${y})²) लिखा। गलती बताइए और सही दूरी निकालिए।`,
        `For the distance between A(${x}, ${y}) and B(${x + a * k}, ${y + b * k}), ${e} wrote √(( ${x + a * k}+${x})² + (${y + b * k}+${y})²). Point out the mistake and find the correct distance.`,
        `सूत्र में निर्देशांकों का अंतर आता है, योग नहीं। अंतर ${a * k} और ${b * k} हैं, दूरी = √(${a * k}² + ${b * k}²) = ${c * k} इकाई।`,
        `The formula uses differences of coordinates, not sums. The differences are ${a * k} and ${b * k}, so distance = √(${a * k}² + ${b * k}²) = ${c * k} units.`); },
    // 44 pattern distances along diagonal points
    (r) => { const s = ri(r, 4, 80);
      return mk("ch07-distance", "pattern", `दूरी ${s}√2 ≈ ${fmt(s * Math.SQRT2)} इकाई`,
        `बिंदु (0,0), (1,1), (2,2), (3,3)... एक रेखा पर हैं। पहले बिंदु से (${s}, ${s}) तक की दूरी पैटर्न से बताइए और बताइए कि पास-पास के बिंदुओं के बीच दूरी कितनी है।`,
        `Points (0,0), (1,1), (2,2), (3,3)... lie on a line. Using the pattern, give the distance from the first point to (${s}, ${s}) and state the distance between neighbouring points.`,
        `पास के बिंदुओं के बीच दूरी √(1²+1²) = √2 इकाई है। (${s}, ${s}) तक ${s} कदम हैं, दूरी = ${s}√2 ≈ ${fmt(s * Math.SQRT2)} इकाई।`,
        `Neighbouring points are √(1²+1²) = √2 units apart. Up to (${s}, ${s}) there are ${s} steps, so the distance is ${s}√2 ≈ ${fmt(s * Math.SQRT2)} units.`); },
    // 45 real-life midpoint meeting halfway
    (r) => { const ax = ri(r, 0, 14), ay = ri(r, 0, 14), dx = ri(r, 3, 12) * 2, dy = ri(r, 3, 12) * 2;
      return mk("ch07-section", "real-life", `आधे रास्ते का बिंदु (${ax + dx / 2}, ${ay + dy / 2})`,
        `दो दोस्तों के घर नक्शे पर (${ax}, ${ay}) और (${ax + dx}, ${ay + dy}) पर हैं। वे ठीक आधे रास्ते पर मिलना चाहते हैं। मिलने का बिंदु निकालिए।`,
        `Two friends' homes are at (${ax}, ${ay}) and (${ax + dx}, ${ay + dy}) on a map. They want to meet exactly halfway. Find the meeting point.`,
        `आधा रास्ता = मध्य-बिंदु = ((${ax}+${ax + dx})/2, (${ay}+${ay + dy})/2) = (${ax + dx / 2}, ${ay + dy / 2})।`,
        `Halfway is the midpoint: ((${ax}+${ax + dx})/2, (${ay}+${ay + dy})/2) = (${ax + dx / 2}, ${ay + dy / 2}).`); },
    // 46 why-proof equidistant point on perpendicular bisector idea
    (r) => { const d = ri(r, 3, 13), h = ri(r, 2, 11), t = ri(r, 1, 9);
      return mk("ch07-distance", "why-proof", `PA = PB = ${fmt(Math.sqrt(d * d + (h - t) * (h - t)))} इकाई`,
        `A(${-d}, ${h}) और B(${d}, ${h}) हैं। y-अक्ष पर बिंदु P(0, ${t}) के लिए PA और PB निकालकर दिखाइए कि y-अक्ष का हर बिंदु A और B से बराबर दूरी पर क्यों होता है।`,
        `A(${-d}, ${h}) and B(${d}, ${h}). For P(0, ${t}) on the y-axis, find PA and PB and show why every point of the y-axis is equidistant from A and B.`,
        `PA = √(${d}² + (${h}−${t})²) = √${d * d + (h - t) * (h - t)} ≈ ${fmt(Math.sqrt(d * d + (h - t) * (h - t)))} इकाई। PB में भी x-अंतर ${d} ही है, इसलिए PB भी उतना ही है। A और B y-अक्ष के सममित हैं, इसलिए अक्ष का हर बिंदु दोनों से बराबर दूर है।`,
        `PA = √(${d}² + (${h}−${t})²) = √${d * d + (h - t) * (h - t)} ≈ ${fmt(Math.sqrt(d * d + (h - t) * (h - t)))} units. For PB the x-difference is also ${d}, so PB is the same. A and B are symmetric about the y-axis, so every point of the axis is equidistant from both.`); },
    // 47 two-concept section + distance AP length
    (r) => { const [a, b, c] = trip(r); const m = ri(r, 1, 5); let n = ri(r, 1, 5); if (n === m) n += 1; const k = ri(r, 1, 18);
      const ax = ri(r, -7, 7), ay = ri(r, -7, 7);
      return mk("ch07-section", "two-concept", `P(${ax + a * k * m}, ${ay + b * k * m}), AP = ${c * k * m} इकाई`,
        `A(${ax}, ${ay}) और B(${ax + a * k * (m + n)}, ${ay + b * k * (m + n)}) हैं। P, AB को ${m}:${n} में बाँटता है। P के निर्देशांक और AP की लंबाई निकालिए।`,
        `A(${ax}, ${ay}) and B(${ax + a * k * (m + n)}, ${ay + b * k * (m + n)}). P divides AB in the ratio ${m}:${n}. Find the coordinates of P and the length AP.`,
        `हर भाग में x ${a * k} और y ${b * k} बढ़ता है, इसलिए P = (${ax + a * k * m}, ${ay + b * k * m})। AP = √(${a * k * m}² + ${b * k * m}²) = ${c * k * m} इकाई।`,
        `Each part increases x by ${a * k} and y by ${b * k}, so P = (${ax + a * k * m}, ${ay + b * k * m}). AP = √(${a * k * m}² + ${b * k * m}²) = ${c * k * m} units.`); },
    // 48 estimate distance compare two routes
    (r) => { const dx = ri(r, 4, 52), dy = ri(r, 4, 52); const sq = dx * dx + dy * dy;
      return mk("ch07-distance", "estimate", `सीधी लगभग ${fmt(Math.sqrt(sq))} इकाई, ग्रिड से ${dx + dy} इकाई`,
        `ग्रिड में एक जगह से दूसरी जगह x में ${dx} और y में ${dy} इकाई दूर है। सीधी दूरी का अंदाज़ा दीजिए और ग्रिड की सड़कों वाली दूरी से तुलना कीजिए — कितनी बचत होगी?`,
        `On a grid, one place is ${dx} units in x and ${dy} units in y from another. Estimate the straight distance and compare it with the distance along grid roads — how much is saved?`,
        `सीधी दूरी = √(${dx}² + ${dy}²) = √${sq} ≈ ${fmt(Math.sqrt(sq))} इकाई। सड़कों से ${dx} + ${dy} = ${dx + dy} इकाई। बचत लगभग ${fmt(dx + dy - Math.sqrt(sq))} इकाई।`,
        `Straight distance = √(${dx}² + ${dy}²) = √${sq} ≈ ${fmt(Math.sqrt(sq))} units. Along roads it is ${dx} + ${dy} = ${dx + dy} units. The saving is about ${fmt(dx + dy - Math.sqrt(sq))} units.`); },
    // 49 table-graph section points table complete
    (r) => { const ax = ri(r, -8, 8), ay = ri(r, -8, 8), u = ri(r, 1, 6), v = ri(r, 1, 6);
      return mk("ch07-section", "table-graph", `अनुपात 2:1 वाला बिंदु (${ax + 2 * u}, ${ay + 2 * v})`,
        `तालिका: A(${ax}, ${ay}), अनुपात 1:2 वाला बिंदु (${ax + u}, ${ay + v}), B(${ax + 3 * u}, ${ay + 3 * v})। तालिका से अनुपात 2:1 वाला बिंदु भरिए।`,
        `Table: A(${ax}, ${ay}), the point in ratio 1:2 is (${ax + u}, ${ay + v}), B(${ax + 3 * u}, ${ay + 3 * v}). From the table, fill in the point in ratio 2:1.`,
        `एक भाग का कदम x में ${u}, y में ${v} है। 2 भाग आगे: (${ax} + 2×${u}, ${ay} + 2×${v}) = (${ax + 2 * u}, ${ay + 2 * v})।`,
        `One part steps ${u} in x and ${v} in y. Two parts forward: (${ax} + 2×${u}, ${ay} + 2×${v}) = (${ax + 2 * u}, ${ay + 2 * v}).`); },
    // 50 statement distance symmetric AB=BA
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18), x = ri(r, -8, 8), y = ri(r, -8, 8);
      return mk("ch07-distance", "statement", `सही है; दोनों ${c * k} इकाई`,
        `कथन: "A(${x}, ${y}) से B(${x + a * k}, ${y + b * k}) की दूरी और B से A की दूरी बराबर होती है।" दोनों निकालकर जाँचिए और कारण लिखिए।`,
        `Statement: "The distance from A(${x}, ${y}) to B(${x + a * k}, ${y + b * k}) equals the distance from B to A." Check by finding both and give the reason.`,
        `सही है। A→B अंतर ${a * k}, ${b * k}; B→A अंतर ${-a * k}, ${-b * k}। वर्ग करने पर दोनों बार ${a * a * k * k} + ${b * b * k * k} मिलता है, दूरी ${c * k} इकाई।`,
        `True. A→B differences are ${a * k}, ${b * k}; B→A differences are ${-a * k}, ${-b * k}. Squaring gives ${a * a * k * k} + ${b * b * k * k} both times, distance ${c * k} units.`); },
    // 51 direct section ratio 2:3 style point
    (r) => { const m = ri(r, 2, 8); let n = ri(r, 2, 8); if (n === m) n += 1; const ax = ri(r, -9, 9), ay = ri(r, -9, 9), u = ri(r, 1, 6), v = ri(r, 1, 6);
      return mk("ch07-section", "direct", `(${ax + m * u}, ${ay + m * v})`,
        `बिंदु P, A(${ax}, ${ay}) और B(${ax + (m + n) * u}, ${ay + (m + n) * v}) को अनुपात ${m}:${n} में बाँटता है। विभाजन सूत्र लिखकर P निकालिए।`,
        `Point P divides A(${ax}, ${ay}) and B(${ax + (m + n) * u}, ${ay + (m + n) * v}) in the ratio ${m}:${n}. Write the section formula and find P.`,
        `P = ((${m}×${ax + (m + n) * u} + ${n}×${ax})/${m + n}, (${m}×${ay + (m + n) * v} + ${n}×${ay})/${m + n}) = (${ax + m * u}, ${ay + m * v})।`,
        `P = ((${m}×${ax + (m + n) * u} + ${n}×${ax})/${m + n}, (${m}×${ay + (m + n) * v} + ${n}×${ay})/${m + n}) = (${ax + m * u}, ${ay + m * v}).`); },
    // 52 reverse midpoint find A
    (r) => { const bx = ri(r, -12, 12), by = ri(r, -12, 12), mx = ri(r, -8, 14), my = ri(r, -8, 14);
      return mk("ch07-section", "reverse", `A(${2 * mx - bx}, ${2 * my - by})`,
        `रेखाखंड AB का मध्य-बिंदु (${mx}, ${my}) है और B(${bx}, ${by}) है। A के निर्देशांक निकालिए।`,
        `The midpoint of segment AB is (${mx}, ${my}) and B is (${bx}, ${by}). Find the coordinates of A.`,
        `(x + ${bx})/2 = ${mx} से x = ${2 * mx - bx}; (y + ${by})/2 = ${my} से y = ${2 * my - by}। A(${2 * mx - bx}, ${2 * my - by})।`,
        `(x + ${bx})/2 = ${mx} gives x = ${2 * mx - bx}; (y + ${by})/2 = ${my} gives y = ${2 * my - by}. A is (${2 * mx - bx}, ${2 * my - by}).`); },
    // 53 mistake section ratio order from B
    (r) => { const m = ri(r, 3, 7); let n = ri(r, 1, 4); if (n === m) n += 1; const ax = ri(r, -6, 6), u = ri(r, 2, 6); const [h, e] = nm(r);
      return mk("ch07-section", "mistake", `P का x = ${ax + m * u}`,
        `A(${ax}, 0) और B(${ax + (m + n) * u}, 0) पर P, A से ${m} भाग और B से ${n} भाग दूर है। ${h} ने अनुपात ${n}:${m} लेकर x = ${ax + n * u} लिखा। गलती बताइए और सही x निकालिए।`,
        `On A(${ax}, 0) and B(${ax + (m + n) * u}, 0), P is ${m} parts from A and ${n} parts from B. ${e} took the ratio ${n}:${m} and wrote x = ${ax + n * u}. Point out the mistake and find the correct x.`,
        `अनुपात A से शुरू होता है: AP:PB = ${m}:${n}, उल्टा नहीं। एक भाग ${u} है, इसलिए x = ${ax} + ${m}×${u} = ${ax + m * u}।`,
        `The ratio starts from A: AP:PB = ${m}:${n}, not the reverse. One part is ${u}, so x = ${ax} + ${m}×${u} = ${ax + m * u}.`); },
    // 54 pattern section ratio 1:n approaching B
    (r) => { const ax = ri(r, -6, 6), L = pick(r, [60, 120, 90]), n = pick(r, [5, 9, 11]);
      return mk("ch07-section", "pattern", `P का x = ${fmt(ax + L / (n + 1))}`,
        `x-अक्ष पर A(${ax}, 0), B(${ax + L}, 0) हैं। अनुपात 1:1 पर P का x = ${ax + L / 2}, 1:2 पर ${fmt(ax + L / 3)}, 1:3 पर ${ax + L / 4} है। पैटर्न से अनुपात 1:${n} पर P का x बताइए।`,
        `On the x-axis, A(${ax}, 0), B(${ax + L}, 0). For ratio 1:1, P's x = ${ax + L / 2}; for 1:2, ${fmt(ax + L / 3)}; for 1:3, ${ax + L / 4}. Using the pattern, give P's x for ratio 1:${n}.`,
        `अनुपात 1:k पर P, A से कुल का 1/(k+1) भाग आगे होता है, क्योंकि कुल भाग k+1 हैं। x = ${ax} + ${L}/${n + 1} = ${fmt(ax + L / (n + 1))}।`,
        `For ratio 1:k, P is 1/(k+1) of the way from A, since there are k+1 parts in total. x = ${ax} + ${L}/${n + 1} = ${fmt(ax + L / (n + 1))}.`); },
    // 55 real-life distance ladder foot wall coordinates
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18);
      return mk("ch07-distance", "real-life", `सीढ़ी की लंबाई ${c * k} मी`,
        `दीवार के पास सीढ़ी का निचला सिरा (${a * k}, 0) पर और ऊपरी सिरा (0, ${b * k}) पर है (इकाई = मीटर)। सीढ़ी की लंबाई निर्देशांकों से निकालिए।`,
        `A ladder near a wall has its lower end at (${a * k}, 0) and upper end at (0, ${b * k}) (units in metres). Find the length of the ladder from the coordinates.`,
        `अंतर: x में ${a * k} मी, y में ${b * k} मी। लंबाई = √(${a * k}² + ${b * k}²) = ${c * k} मी।`,
        `Differences: ${a * k} m in x, ${b * k} m in y. Length = √(${a * k}² + ${b * k}²) = ${c * k} m.`); },
    // 56 why-proof midpoint equidistant from endpoints
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18) * 2, x = ri(r, -7, 7), y = ri(r, -7, 7);
      return mk("ch07-section", "why-proof", `MA = MB = ${fmt(c * k / 2)} इकाई`,
        `A(${x}, ${y}) और B(${x + a * k}, ${y + b * k}) का मध्य-बिंदु M है। MA और MB निकालकर दिखाइए कि मध्य-बिंदु दोनों सिरों से बराबर दूरी पर होता है।`,
        `M is the midpoint of A(${x}, ${y}) and B(${x + a * k}, ${y + b * k}). Find MA and MB and show the midpoint is equidistant from both endpoints.`,
        `M = (${x + a * k / 2}, ${y + b * k / 2})। MA = √((${a * k / 2})² + (${b * k / 2})²) = ${fmt(c * k / 2)} इकाई; MB में अंतर भी उतने ही हैं, इसलिए MB = ${fmt(c * k / 2)} इकाई। दोनों बराबर हैं।`,
        `M = (${x + a * k / 2}, ${y + b * k / 2}). MA = √((${a * k / 2})² + (${b * k / 2})²) = ${fmt(c * k / 2)} units; the differences for MB are the same, so MB = ${fmt(c * k / 2)} units. They are equal.`); },
    // 57 two-concept right triangle check via distances
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18), x = ri(r, -7, 7), y = ri(r, -7, 7);
      return mk("ch07-distance", "two-concept", `समकोण त्रिभुज है, कर्ण ${c * k} इकाई`,
        `P(${x}, ${y}), Q(${x + a * k}, ${y}), R(${x}, ${y + b * k}) हैं। तीनों भुजाएँ निकालकर बताइए कि △PQR समकोण है या नहीं, और समकोण किस शीर्ष पर है।`,
        `P(${x}, ${y}), Q(${x + a * k}, ${y}), R(${x}, ${y + b * k}). Find all three sides and state whether triangle PQR is right-angled, and at which vertex.`,
        `PQ = ${a * k}, PR = ${b * k}, QR = √(${a * k}² + ${b * k}²) = ${c * k} इकाई। PQ² + PR² = QR², इसलिए समकोण P पर है (PQ क्षैतिज, PR ऊर्ध्वाधर)।`,
        `PQ = ${a * k}, PR = ${b * k}, QR = √(${a * k}² + ${b * k}²) = ${c * k} units. PQ² + PR² = QR², so the right angle is at P (PQ horizontal, PR vertical).`); },
    // 58 estimate midpoint between towns approx distance
    (r) => { const dx = ri(r, 5, 58), dy = ri(r, 5, 58); const sq = dx * dx + dy * dy;
      return mk("ch07-distance", "estimate", `लगभग ${fmt(Math.sqrt(sq) / 2)} किमी`,
        `दो कस्बों के बीच x में ${dx} किमी और y में ${dy} किमी का अंतर है। एक कस्बे से ठीक बीच के बिंदु तक की दूरी का अंदाज़ा दीजिए।`,
        `Two towns differ by ${dx} km in x and ${dy} km in y. Estimate the distance from one town to the exact midpoint between them.`,
        `पूरी दूरी = √(${dx}² + ${dy}²) = √${sq} ≈ ${fmt(Math.sqrt(sq))} किमी। बीच का बिंदु आधी दूरी पर है: लगभग ${fmt(Math.sqrt(sq) / 2)} किमी।`,
        `Full distance = √(${dx}² + ${dy}²) = √${sq} ≈ ${fmt(Math.sqrt(sq))} km. The midpoint is at half the distance: about ${fmt(Math.sqrt(sq) / 2)} km.`); },
    // 59 table-graph coordinates identify midpoint pair
    (r) => { const ax = ri(r, -8, 8), ay = ri(r, -8, 8), u = ri(r, 2, 8), v = ri(r, 2, 8);
      return mk("ch07-section", "table-graph", `M, A और B का मध्य-बिंदु है`,
        `तालिका: A(${ax}, ${ay}), M(${ax + u}, ${ay + v}), B(${ax + 2 * u}, ${ay + 2 * v}), C(${ax + 3 * u}, ${ay + 3 * v})। तालिका से बताइए कि M किस रेखाखंड का मध्य-बिंदु है और जाँच लिखिए।`,
        `Table: A(${ax}, ${ay}), M(${ax + u}, ${ay + v}), B(${ax + 2 * u}, ${ay + 2 * v}), C(${ax + 3 * u}, ${ay + 3 * v}). From the table, state which segment M is the midpoint of, with a check.`,
        `A और B का औसत = ((${ax}+${ax + 2 * u})/2, (${ay}+${ay + 2 * v})/2) = (${ax + u}, ${ay + v}) = M। इसलिए M, AB का मध्य-बिंदु है, AC का नहीं।`,
        `Average of A and B = ((${ax}+${ax + 2 * u})/2, (${ay}+${ay + 2 * v})/2) = (${ax + u}, ${ay + v}) = M. So M is the midpoint of AB, not of AC.`); },
    // 60 statement section point nearer larger ratio part
    (r) => { const m = ri(r, 3, 8), n = ri(r, 1, 3), ax = ri(r, -7, 7), u = ri(r, 2, 7);
      return mk("ch07-section", "statement", `गलत; P, B के पास है, x = ${ax + m * u}`,
        `A(${ax}, 0), B(${ax + (m + n) * u}, 0) और P, AB को ${m}:${n} में बाँटता है। कथन: "P, A के पास है क्योंकि अनुपात का पहला अंक बड़ा है।" सही या गलत? P का x निकालकर तर्क दीजिए।`,
        `A(${ax}, 0), B(${ax + (m + n) * u}, 0) and P divides AB in the ratio ${m}:${n}. Statement: "P is near A because the first number of the ratio is bigger." True or false? Find P's x and give reasoning.`,
        `गलत। पहला अंक AP की लंबाई बताता है: AP = ${m} भाग, PB = ${n} भाग, इसलिए P, B के पास है। x = ${ax} + ${m}×${u} = ${ax + m * u}।`,
        `False. The first number gives the length AP: AP = ${m} parts, PB = ${n} parts, so P is near B. x = ${ax} + ${m}×${u} = ${ax + m * u}.`); },
  ],
  // ================= ch08 Introduction to Trigonometry =================
  ch08: [
    // 1 direct ratios sin cos tan from triple
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18);
      return mk("ch08-ratios", "direct", `sin A = ${frac(a, c)}, cos A = ${frac(b, c)}, tan A = ${frac(a, b)}`,
        `समकोण त्रिभुज में कोण A के सामने की भुजा ${a * k} सेमी, A से लगी भुजा ${b * k} सेमी और कर्ण ${c * k} सेमी है। sin A, cos A और tan A निकालिए।`,
        `In a right triangle, the side opposite angle A is ${a * k} cm, the side adjacent to A is ${b * k} cm and the hypotenuse is ${c * k} cm. Find sin A, cos A and tan A.`,
        `sin A = सम्मुख/कर्ण = ${a * k}/${c * k} = ${frac(a, c)}; cos A = आसन्न/कर्ण = ${b * k}/${c * k} = ${frac(b, c)}; tan A = सम्मुख/आसन्न = ${a * k}/${b * k} = ${frac(a, b)}।`,
        `sin A = opposite/hypotenuse = ${a * k}/${c * k} = ${frac(a, c)}; cos A = adjacent/hypotenuse = ${b * k}/${c * k} = ${frac(b, c)}; tan A = opposite/adjacent = ${a * k}/${b * k} = ${frac(a, b)}.`); },
    // 2 reverse given sin find cos tan
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 36);
      return mk("ch08-ratios", "reverse", `cos A = ${frac(b, c)}, tan A = ${frac(a, b)}`,
        `किसी न्यून कोण A के लिए sin A = ${a * k}/${c * k} है। उलटी सोच से cos A और tan A निकालिए (त्रिभुज की भुजाएँ मानकर)।`,
        `For an acute angle A, sin A = ${a * k}/${c * k}. Working backwards, find cos A and tan A (by imagining the sides of a triangle).`,
        `सम्मुख = ${a}, कर्ण = ${c} मानें तो आसन्न = √(${c}² − ${a}²) = ${b}। cos A = ${b}/${c} = ${frac(b, c)}, tan A = ${a}/${b} = ${frac(a, b)}।`,
        `Take opposite = ${a}, hypotenuse = ${c}; then adjacent = √(${c}² − ${a}²) = ${b}. cos A = ${b}/${c} = ${frac(b, c)}, tan A = ${a}/${b} = ${frac(a, b)}.`); },
    // 3 mistake sin+cos =1 claim
    (r) => { const [a, b, c] = trip(r); const [h, e] = nm(r);
      return mk("ch08-identities", "mistake", `sin A + cos A = ${frac(a + b, c)}, 1 नहीं`,
        `${h} कहता है: "sin²A + cos²A = 1 है, इसलिए sin A + cos A भी 1 होगा।" sin A = ${frac(a, c)} और cos A = ${frac(b, c)} लेकर जाँचिए और गलती समझाइए।`,
        `${e} says: "Since sin²A + cos²A = 1, sin A + cos A must also be 1." Check with sin A = ${frac(a, c)} and cos A = ${frac(b, c)} and explain the mistake.`,
        `sin A + cos A = ${frac(a, c)} + ${frac(b, c)} = ${frac(a + b, c)} ≠ 1, जबकि वर्गों का योग (${frac(a, c)})² + (${frac(b, c)})² = 1 है। वर्ग हटाकर जोड़ना गलत है।`,
        `sin A + cos A = ${frac(a, c)} + ${frac(b, c)} = ${frac(a + b, c)} ≠ 1, while the sum of squares (${frac(a, c)})² + (${frac(b, c)})² = 1. Removing the squares is wrong.`); },
    // 4 pattern standard sin table
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "pattern", `${fmt(mult / 2)}`,
        `तालिका: sin 0° = 0, sin 30° = 1/2, sin 45° = 1/√2, sin 60° = √3/2, sin 90° = 1। तालिका पढ़कर ${mult} × sin 30° का मान बताइए और बताइए कि कोण बढ़ने पर sin बढ़ता है या घटता है।`,
        `Table: sin 0° = 0, sin 30° = 1/2, sin 45° = 1/√2, sin 60° = √3/2, sin 90° = 1. Reading the table, give ${mult} × sin 30° and state whether sin increases or decreases as the angle increases.`,
        `sin 30° = 1/2, इसलिए ${mult} × 1/2 = ${fmt(mult / 2)}। तालिका में कोण 0° से 90° जाने पर sin 0 से 1 तक बढ़ता है।`,
        `sin 30° = 1/2, so ${mult} × 1/2 = ${fmt(mult / 2)}. In the table, as the angle goes from 0° to 90°, sin increases from 0 to 1.`); },
    // 5 real-life slope tan ramp
    (r) => { const rise = ri(r, 1, 6), run = ri(r, 4, 16);
      return mk("ch08-ratios", "real-life", `tan θ = ${frac(rise, run)}`,
        `एक रैंप ${rise} मी ऊँची उठती है और उसका आधार ${run} मी लंबा है। रैंप के झुकाव कोण θ के लिए tan θ निकालिए और बताइए कि tan का मान छोटा होने का मतलब ढलान के लिए क्या है।`,
        `A ramp rises ${rise} m and its base is ${run} m long. Find tan θ for the angle of inclination θ of the ramp and state what a small value of tan means for the slope.`,
        `tan θ = सम्मुख/आसन्न = ऊँचाई/आधार = ${rise}/${run} = ${frac(rise, run)}। tan छोटा मतलब ऊँचाई आधार की तुलना में कम, यानी ढलान हल्की है।`,
        `tan θ = opposite/adjacent = height/base = ${rise}/${run} = ${frac(rise, run)}. A small tan means the height is small compared with the base, i.e. the slope is gentle.`); },
    // 6 why-proof identity from Pythagoras
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18);
      return mk("ch08-identities", "why-proof", `sin²A + cos²A = 1`,
        `समकोण त्रिभुज की भुजाएँ ${a * k}, ${b * k}, ${c * k} सेमी हैं (कर्ण ${c * k})। sin A और cos A लिखकर दिखाइए कि sin²A + cos²A = 1 क्यों होता है।`,
        `A right triangle has sides ${a * k}, ${b * k}, ${c * k} cm (hypotenuse ${c * k}). Write sin A and cos A and show why sin²A + cos²A = 1.`,
        `sin A = ${frac(a, c)}, cos A = ${frac(b, c)}। वर्गों का योग = (${a}² + ${b}²)/${c}² = ${c * c}/${c * c} = 1, क्योंकि पाइथागोरस से ${a}² + ${b}² = ${c}²। यही सर्वसमिका का कारण है।`,
        `sin A = ${frac(a, c)}, cos A = ${frac(b, c)}. Sum of squares = (${a}² + ${b}²)/${c}² = ${c * c}/${c * c} = 1, because by Pythagoras ${a}² + ${b}² = ${c}². This is the reason for the identity.`); },
    // 7 two-concept complementary + ratio
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 36);
      return mk("ch08-ratios", "two-concept", `sin(90°−A) = ${frac(b, c)}, cos(90°−A) = ${frac(a, c)}`,
        `न्यून कोण A के लिए sin A = ${a * k}/${c * k} और cos A = ${b * k}/${c * k} है। sin(90°−A) और cos(90°−A) निकालिए और पूरक कोण का नियम लिखिए।`,
        `For an acute angle A, sin A = ${a * k}/${c * k} and cos A = ${b * k}/${c * k}. Find sin(90°−A) and cos(90°−A) and state the complementary angle rule.`,
        `पूरक कोण का sin, मूल कोण के cos के बराबर होता है: sin(90°−A) = cos A = ${frac(b, c)}; cos(90°−A) = sin A = ${frac(a, c)}।`,
        `The sine of the complement equals the cosine of the angle: sin(90°−A) = cos A = ${frac(b, c)}; cos(90°−A) = sin A = ${frac(a, c)}.`); },
    // 8 estimate sin approx from sides
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 15);
      return mk("ch08-ratios", "estimate", `sin A ≈ ${fmt(a / c)}`,
        `समकोण त्रिभुज में कोण A के सामने की भुजा ${a * k} सेमी और कर्ण ${c * k} सेमी नापा गया। sin A का दशमलव अंदाज़ा दीजिए और बताइए कि यह 0 और 1 के बीच क्यों है।`,
        `In a right triangle, the side opposite angle A measures ${a * k} cm and the hypotenuse ${c * k} cm. Give a decimal estimate of sin A and say why it lies between 0 and 1.`,
        `sin A = ${a * k}/${c * k} = ${frac(a, c)} ≈ ${fmt(a / c)}। सम्मुख भुजा कर्ण से छोटी होती है, इसलिए अनुपात 0 और 1 के बीच रहता है।`,
        `sin A = ${a * k}/${c * k} = ${frac(a, c)} ≈ ${fmt(a / c)}. The opposite side is shorter than the hypotenuse, so the ratio stays between 0 and 1.`); },
    // 9 table-graph standard cos missing
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "table-graph", `${fmt(mult / 2)}`,
        `तालिका: cos 0° = 1, cos 30° = √3/2, cos 45° = 1/√2, cos 60° = 1/2, cos 90° = 0। तालिका से ${mult} × cos 60° निकालिए और बताइए कि कोण बढ़ने पर cos पर क्या असर पड़ता है।`,
        `Table: cos 0° = 1, cos 30° = √3/2, cos 45° = 1/√2, cos 60° = 1/2, cos 90° = 0. From the table find ${mult} × cos 60° and state what happens to cos as the angle increases.`,
        `cos 60° = 1/2, इसलिए ${mult} × 1/2 = ${fmt(mult / 2)}। कोण 0° से 90° जाने पर cos 1 से 0 तक घटता है — sin के उल्टा।`,
        `cos 60° = 1/2, so ${mult} × 1/2 = ${fmt(mult / 2)}. As the angle goes from 0° to 90°, cos decreases from 1 to 0 — opposite to sin.`); },
    // 10 statement sin greater than 1 impossible
    (r) => { const p = ri(r, 5, 15); let q = ri(r, 2, 9); if (q >= p) q = p - ri(r, 1, 3);
      return mk("ch08-ratios", "statement", `गलत; sin A ≤ 1 होता है`,
        `कथन: "किसी न्यून कोण A के लिए sin A = ${p}/${q} हो सकता है।" सही या गलत? तर्क दीजिए।`,
        `Statement: "For some acute angle A, sin A = ${p}/${q} is possible." True or false? Give reasoning.`,
        `गलत। sin A = सम्मुख/कर्ण है और सम्मुख भुजा कर्ण से छोटी होती है, इसलिए sin A < 1 हमेशा। ${p}/${q} > 1 है, असंभव है।`,
        `False. sin A = opposite/hypotenuse and the opposite side is shorter than the hypotenuse, so sin A < 1 always. ${p}/${q} > 1 is impossible.`); },
    // 11 direct standard expression sin30 cos60 etc
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "direct", `${mult}`,
        `मान निकालिए: ${mult} × (sin²30° + cos²30°)। पहले कोष्ठक का मान सर्वसमिका से बताइए, फिर गुणा कीजिए।`,
        `Evaluate: ${mult} × (sin²30° + cos²30°). First give the bracket value using the identity, then multiply.`,
        `sin²θ + cos²θ = 1 हर कोण के लिए, इसलिए कोष्ठक = 1। उत्तर = ${mult} × 1 = ${mult}।`,
        `sin²θ + cos²θ = 1 for every angle, so the bracket is 1. The answer is ${mult} × 1 = ${mult}.`); },
    // 12 reverse standard angle from sin value
    (r) => { const [val, ang, num] = pick(r, [["1/2", 30, 0.5], ["1/√2", 45, 0.7071], ["√3/2", 60, 0.866], ["1", 90, 1], ["0", 0, 0]] as const); const mult = ri(r, 3, 140);
      return mk("ch08-standard", "reverse", `A = ${ang}°, ${mult} × sin A ≈ ${fmt(mult * num)}`,
        `न्यून या समकोण A के लिए sin A = ${val} है और A, 0° से 90° के बीच है। मानक मानों की तालिका उलटी पढ़कर A निकालिए और ${mult} × sin A का लगभग मान भी दीजिए।`,
        `For an angle A between 0° and 90°, sin A = ${val}. Reading the standard values table backwards, find A and also give an approximate value of ${mult} × sin A.`,
        `मानक तालिका में sin ${ang}° = ${val} है, और 0°–90° में sin हर मान एक ही बार लेता है। इसलिए A = ${ang}° और ${mult} × sin A ≈ ${mult} × ${num} = ${fmt(mult * num)}।`,
        `In the standard table, sin ${ang}° = ${val}, and between 0° and 90° sin takes each value only once. Hence A = ${ang}° and ${mult} × sin A ≈ ${mult} × ${num} = ${fmt(mult * num)}.`); },
    // 13 mistake tan = sin/cos inverted
    (r) => { const [a, b, c] = trip(r); const [h, e] = nm(r);
      return mk("ch08-ratios", "mistake", `tan A = ${frac(a, b)}`,
        `sin A = ${frac(a, c)} और cos A = ${frac(b, c)} है। ${h} ने tan A = cos A/sin A = ${frac(b, a)} लिखा। गलती बताइए और सही tan A निकालिए।`,
        `sin A = ${frac(a, c)} and cos A = ${frac(b, c)}. ${e} wrote tan A = cos A/sin A = ${frac(b, a)}. Point out the mistake and find the correct tan A.`,
        `tan A = sin A/cos A होता है, उल्टा नहीं। tan A = (${frac(a, c)}) ÷ (${frac(b, c)}) = ${frac(a, b)}। ${frac(b, a)} तो cot A है।`,
        `tan A = sin A/cos A, not the reverse. tan A = (${frac(a, c)}) ÷ (${frac(b, c)}) = ${frac(a, b)}. The value ${frac(b, a)} is cot A.`); },
    // 14 pattern tan standard table
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "pattern", `${mult}`,
        `तालिका: tan 0° = 0, tan 30° = 1/√3, tan 45° = 1, tan 60° = √3। तालिका से ${mult} × tan 45° निकालिए और बताइए कि tan 90° तालिका में क्यों नहीं है।`,
        `Table: tan 0° = 0, tan 30° = 1/√3, tan 45° = 1, tan 60° = √3. From the table find ${mult} × tan 45° and say why tan 90° is not in the table.`,
        `${mult} × tan 45° = ${mult} × 1 = ${mult}। tan 90° = sin 90°/cos 90° = 1/0 अपरिभाषित है, इसलिए तालिका में नहीं आता।`,
        `${mult} × tan 45° = ${mult} × 1 = ${mult}. tan 90° = sin 90°/cos 90° = 1/0 is not defined, so it does not appear in the table.`); },
    // 15 real-life ladder sin angle
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18);
      return mk("ch08-ratios", "real-life", `ऊँचाई ${a * k} मी, sin θ = ${frac(a, c)}`,
        `${c * k} मी लंबी सीढ़ी दीवार से लगी है, उसका निचला सिरा दीवार से ${b * k} मी दूर है। सीढ़ी दीवार पर कितनी ऊँचाई तक पहुँचती है, और ज़मीन से बने कोण θ के लिए sin θ क्या है?`,
        `A ladder ${c * k} m long leans against a wall, its foot ${b * k} m from the wall. How high up the wall does it reach, and what is sin θ for the angle θ with the ground?`,
        `ऊँचाई = √(${c * k}² − ${b * k}²) = ${a * k} मी। sin θ = सम्मुख/कर्ण = ऊँचाई/सीढ़ी = ${a * k}/${c * k} = ${frac(a, c)}।`,
        `Height = √(${c * k}² − ${b * k}²) = ${a * k} m. sin θ = opposite/hypotenuse = height/ladder = ${a * k}/${c * k} = ${frac(a, c)}.`); },
    // 16 why-proof sec^2 - tan^2 =1 numeric
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 36);
      return mk("ch08-identities", "why-proof", `sec²A − tan²A = 1`,
        `cos A = ${b * k}/${c * k} और tan A = ${a * k}/${b * k} है। sec A लिखकर दिखाइए कि sec²A − tan²A = 1 होता है, और यह सर्वसमिका कहाँ से आती है।`,
        `cos A = ${b * k}/${c * k} and tan A = ${a * k}/${b * k}. Write sec A and show that sec²A − tan²A = 1, and where this identity comes from.`,
        `sec A = 1/cos A = ${frac(c, b)}। sec²A − tan²A = ${c * c}/${b * b} − ${a * a}/${b * b} = (${c * c} − ${a * a})/${b * b} = ${b * b}/${b * b} = 1। यह sin²A + cos²A = 1 को cos²A से भाग देने से मिलती है।`,
        `sec A = 1/cos A = ${frac(c, b)}. sec²A − tan²A = ${c * c}/${b * b} − ${a * a}/${b * b} = (${c * c} − ${a * a})/${b * b} = ${b * b}/${b * b} = 1. It comes from dividing sin²A + cos²A = 1 by cos²A.`); },
    // 17 two-concept identity evaluate (1-sin^2)
    (r) => { const [a, b, c] = trip(r); const mult = ri(r, 2, 119);
      return mk("ch08-identities", "two-concept", `${frac(mult * b * b, c * c)}`,
        `sin A = ${frac(a, c)} है। ${mult} × (1 − sin²A) का मान निकालिए — पहले 1 − sin²A को cos A से जोड़िए।`,
        `sin A = ${frac(a, c)}. Evaluate ${mult} × (1 − sin²A) — first connect 1 − sin²A with cos A.`,
        `1 − sin²A = cos²A। cos A = ${frac(b, c)}, इसलिए cos²A = ${b * b}/${c * c}। उत्तर = ${mult} × ${b * b}/${c * c} = ${frac(mult * b * b, c * c)}।`,
        `1 − sin²A = cos²A. cos A = ${frac(b, c)}, so cos²A = ${b * b}/${c * c}. The answer is ${mult} × ${b * b}/${c * c} = ${frac(mult * b * b, c * c)}.`); },
    // 18 estimate tan approx slope percent
    (r) => { const rise = ri(r, 1, 9), run = ri(r, 10, 40);
      return mk("ch08-ratios", "estimate", `tan θ ≈ ${fmt(rise / run)}, ढलान लगभग ${fmt(rise / run * 100)}%`,
        `एक सड़क ${run} मी आगे जाने पर ${rise} मी ऊँची उठती है। झुकाव कोण θ के tan का अंदाज़ा और प्रतिशत ढलान बताइए।`,
        `A road rises ${rise} m over a horizontal distance of ${run} m. Estimate tan of the inclination angle θ and give the percentage gradient.`,
        `tan θ = ${rise}/${run} ≈ ${fmt(rise / run)}। प्रतिशत ढलान = tan θ × 100 ≈ ${fmt(rise / run * 100)}%, यानी हर 100 मी पर लगभग ${fmt(rise / run * 100)} मी चढ़ाई।`,
        `tan θ = ${rise}/${run} ≈ ${fmt(rise / run)}. Percentage gradient = tan θ × 100 ≈ ${fmt(rise / run * 100)}%, i.e. a rise of about ${fmt(rise / run * 100)} m per 100 m.`); },
    // 19 table-graph sin cos complementary table
    (r) => { const ang = ri(r, 12, 78);
      return mk("ch08-standard", "table-graph", `sin ${90 - ang}° = cos ${ang}°`,
        `तालिका का पैटर्न: sin 30° = cos 60°, sin 45° = cos 45°, sin 60° = cos 30°। पैटर्न से sin ${90 - ang}° को cos के रूप में लिखिए और नियम बताइए।`,
        `Pattern in the table: sin 30° = cos 60°, sin 45° = cos 45°, sin 60° = cos 30°. Using the pattern, write sin ${90 - ang}° in terms of cos and state the rule.`,
        `sin ${90 - ang}° = cos ${ang}°, क्योंकि ${90 - ang}° + ${ang}° = 90°। नियम: sin(90°−θ) = cos θ — पूरक कोण का sin मूल कोण के cos के बराबर होता है।`,
        `sin ${90 - ang}° = cos ${ang}°, because ${90 - ang}° + ${ang}° = 90°. Rule: sin(90°−θ) = cos θ — the sine of the complement equals the cosine of the angle.`); },
    // 20 statement tan can exceed 1
    (r) => { const [a, b] = pick(r, [[12, 5], [24, 7], [15, 8], [40, 9]] as const); const k = ri(r, 1, 18);
      return mk("ch08-ratios", "statement", `सही है; tan A = ${frac(a, b)} > 1`,
        `कथन: "tan A का मान 1 से बड़ा हो सकता है, जबकि sin A नहीं।" सम्मुख भुजा ${a * k} सेमी और आसन्न भुजा ${b * k} सेमी लेकर जाँचिए और कारण लिखिए।`,
        `Statement: "tan A can be greater than 1, while sin A cannot." Check with opposite side ${a * k} cm and adjacent side ${b * k} cm, and give the reason.`,
        `सही है। tan A = ${a * k}/${b * k} = ${frac(a, b)} > 1, क्योंकि सम्मुख भुजा आसन्न से बड़ी हो सकती है। sin A में हर कर्ण है जो सबसे बड़ी भुजा है, इसलिए sin A ≤ 1।`,
        `True. tan A = ${a * k}/${b * k} = ${frac(a, b)} > 1, because the opposite side can exceed the adjacent side. In sin A the denominator is the hypotenuse, the longest side, so sin A ≤ 1.`); },
    // 21 direct reciprocal ratios cosec sec cot
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18);
      return mk("ch08-ratios", "direct", `cosec A = ${frac(c, a)}, sec A = ${frac(c, b)}, cot A = ${frac(b, a)}`,
        `समकोण त्रिभुज में कोण A के सामने ${a * k} सेमी, लगी हुई भुजा ${b * k} सेमी, कर्ण ${c * k} सेमी है। cosec A, sec A और cot A निकालिए।`,
        `In a right triangle, opposite angle A is ${a * k} cm, adjacent is ${b * k} cm, hypotenuse is ${c * k} cm. Find cosec A, sec A and cot A.`,
        `cosec A = कर्ण/सम्मुख = ${c * k}/${a * k} = ${frac(c, a)}; sec A = कर्ण/आसन्न = ${frac(c, b)}; cot A = आसन्न/सम्मुख = ${frac(b, a)}। ये क्रमशः sin, cos, tan के व्युत्क्रम हैं।`,
        `cosec A = hypotenuse/opposite = ${c * k}/${a * k} = ${frac(c, a)}; sec A = hypotenuse/adjacent = ${frac(c, b)}; cot A = adjacent/opposite = ${frac(b, a)}. These are reciprocals of sin, cos, tan respectively.`); },
    // 22 reverse given tan find sin cos
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 36);
      return mk("ch08-ratios", "reverse", `sin A = ${frac(a, c)}, cos A = ${frac(b, c)}`,
        `tan A = ${a * k}/${b * k} दिया है (A न्यून कोण)। उलटी सोच से sin A और cos A निकालिए।`,
        `tan A = ${a * k}/${b * k} is given (A acute). Working backwards, find sin A and cos A.`,
        `सम्मुख = ${a}, आसन्न = ${b} मानें तो कर्ण = √(${a}² + ${b}²) = ${c}। sin A = ${a}/${c} = ${frac(a, c)}, cos A = ${b}/${c} = ${frac(b, c)}।`,
        `Take opposite = ${a}, adjacent = ${b}; then hypotenuse = √(${a}² + ${b}²) = ${c}. sin A = ${a}/${c} = ${frac(a, c)}, cos A = ${b}/${c} = ${frac(b, c)}.`); },
    // 23 mistake sin30+cos30 =1
    (r) => { const mult = ri(r, 2, 119); const [h, e] = nm(r);
      return mk("ch08-standard", "mistake", `sin 30° + cos 30° = (1+√3)/2 ≈ ${fmt((1 + SQ3) / 2)}`,
        `${h} ने sin 30° + cos 30° = 1 लिखा क्योंकि "sin² + cos² = 1 होता है"। सही मान निकालिए और गलती समझाइए। साथ में ${mult} × sin 30° भी निकालिए।`,
        `${e} wrote sin 30° + cos 30° = 1 because "sin² + cos² = 1". Find the correct value and explain the mistake. Also find ${mult} × sin 30°.`,
        `sin 30° = 1/2, cos 30° = √3/2, योग = (1+√3)/2 ≈ ${fmt((1 + SQ3) / 2)}, 1 नहीं। सर्वसमिका वर्गों के योग पर है, सीधे योग पर नहीं। ${mult} × sin 30° = ${mult} × 1/2 = ${fmt(mult / 2)}।`,
        `sin 30° = 1/2, cos 30° = √3/2, sum = (1+√3)/2 ≈ ${fmt((1 + SQ3) / 2)}, not 1. The identity is about the sum of squares, not the plain sum. ${mult} × sin 30° = ${mult} × 1/2 = ${fmt(mult / 2)}.`); },
    // 24 pattern cosec standard values
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "pattern", `${mult * 2}`,
        `तालिका: sin 30° = 1/2 इसलिए cosec 30° = 2; sin 90° = 1 इसलिए cosec 90° = 1। पैटर्न समझकर ${mult} × cosec 30° निकालिए।`,
        `Table: sin 30° = 1/2 so cosec 30° = 2; sin 90° = 1 so cosec 90° = 1. Understanding the pattern, find ${mult} × cosec 30°.`,
        `cosec, sin का व्युत्क्रम है: cosec 30° = 1/(1/2) = 2। इसलिए ${mult} × 2 = ${mult * 2}।`,
        `cosec is the reciprocal of sin: cosec 30° = 1/(1/2) = 2. Hence ${mult} × 2 = ${mult * 2}.`); },
    // 25 real-life kite string sin
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 20);
      return mk("ch08-ratios", "real-life", `ऊँचाई ${a * k} मी`,
        `पतंग की डोर ${c * k} मी लंबी है और पतंग के ठीक नीचे के बिंदु से डोर पकड़ने वाले की क्षैतिज दूरी ${b * k} मी है। पतंग की ऊँचाई निकालिए और डोर के कोण θ के लिए cos θ लिखिए।`,
        `A kite string is ${c * k} m long and the horizontal distance from the holder to the point below the kite is ${b * k} m. Find the height of the kite and write cos θ for the angle θ of the string.`,
        `ऊँचाई = √(${c * k}² − ${b * k}²) = ${a * k} मी। cos θ = आसन्न/कर्ण = ${b * k}/${c * k} = ${frac(b, c)}।`,
        `Height = √(${c * k}² − ${b * k}²) = ${a * k} m. cos θ = adjacent/hypotenuse = ${b * k}/${c * k} = ${frac(b, c)}.`); },
    // 26 why-proof tan = sin/cos
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 1, 18);
      return mk("ch08-ratios", "why-proof", `tan A = ${frac(a, b)}`,
        `भुजाओं ${a * k} (सम्मुख), ${b * k} (आसन्न), ${c * k} (कर्ण) वाले त्रिभुज में sin A और cos A लिखकर दिखाइए कि sin A/cos A = tan A क्यों होता है।`,
        `In a triangle with sides ${a * k} (opposite), ${b * k} (adjacent), ${c * k} (hypotenuse), write sin A and cos A and show why sin A/cos A = tan A.`,
        `sin A = ${frac(a, c)}, cos A = ${frac(b, c)}। भाग देने पर कर्ण ${c} कट जाता है: (${a}/${c}) ÷ (${b}/${c}) = ${a}/${b} = ${frac(a, b)}, जो सम्मुख/आसन्न = tan A है।`,
        `sin A = ${frac(a, c)}, cos A = ${frac(b, c)}. On dividing, the hypotenuse ${c} cancels: (${a}/${c}) ÷ (${b}/${c}) = ${a}/${b} = ${frac(a, b)}, which is opposite/adjacent = tan A.`); },
    // 27 two-concept standard + identity cosec^2-cot^2
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-identities", "two-concept", `${mult}`,
        `मान निकालिए: ${mult} × (cosec²45° − cot²45°)। पहले सर्वसमिका का नाम बताइए, फिर मान रखिए।`,
        `Evaluate: ${mult} × (cosec²45° − cot²45°). First name the identity, then substitute values.`,
        `सर्वसमिका: cosec²θ − cot²θ = 1 हर θ के लिए। इसलिए कोष्ठक = 1 और उत्तर = ${mult} × 1 = ${mult}। (जाँच: cosec 45° = √2, cot 45° = 1, 2 − 1 = 1 ✓)`,
        `Identity: cosec²θ − cot²θ = 1 for every θ. So the bracket is 1 and the answer is ${mult} × 1 = ${mult}. (Check: cosec 45° = √2, cot 45° = 1, 2 − 1 = 1.)`); },
    // 28 estimate cos approx complementary
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 36);
      return mk("ch08-ratios", "estimate", `cos A ≈ ${fmt(b / c)}, sin A ≈ ${fmt(a / c)}`,
        `sin A = ${a * k}/${c * k} दिया है। cos A का दशमलव अंदाज़ा दीजिए और जाँचिए कि sin²A + cos²A लगभग 1 आता है या नहीं।`,
        `sin A = ${a * k}/${c * k} is given. Give a decimal estimate of cos A and check whether sin²A + cos²A comes to about 1.`,
        `cos A = ${frac(b, c)} ≈ ${fmt(b / c)} और sin A ≈ ${fmt(a / c)}। वर्गों का योग ≈ ${fmt((a / c) ** 2 + (b / c) ** 2)} = 1 ✓ (ठीक-ठीक भिन्नों से भी 1 ही आता है)।`,
        `cos A = ${frac(b, c)} ≈ ${fmt(b / c)} and sin A ≈ ${fmt(a / c)}. Sum of squares ≈ ${fmt((a / c) ** 2 + (b / c) ** 2)} = 1 (exactly 1 with fractions too).`); },
    // 29 table-graph tan values increasing
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "table-graph", `tan 60° = √3 ≈ ${fmt(SQ3)}, ${mult} × tan 60° ≈ ${fmt(mult * SQ3)}`,
        `तालिका: tan 30° ≈ 0.58, tan 45° = 1, tan 60° ≈ 1.73। तालिका पढ़कर बताइए कि कोण बढ़ने पर tan कैसे बढ़ता है, और ${mult} × tan 60° का लगभग मान दीजिए।`,
        `Table: tan 30° ≈ 0.58, tan 45° = 1, tan 60° ≈ 1.73. Reading the table, state how tan grows as the angle increases, and give an approximate value of ${mult} × tan 60°.`,
        `tan 30° से 60° तक तेज़ी से बढ़ता है और 90° की ओर बहुत बड़ा हो जाता है। tan 60° = √3 ≈ ${fmt(SQ3)}, इसलिए ${mult} × tan 60° ≈ ${fmt(mult * SQ3)}।`,
        `tan grows fast from 30° to 60° and becomes very large towards 90°. tan 60° = √3 ≈ ${fmt(SQ3)}, so ${mult} × tan 60° ≈ ${fmt(mult * SQ3)}.`); },
    // 30 statement sin2A = 2sinA false
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "statement", `गलत; sin 60° = √3/2 ≈ ${fmt(SQ3 / 2)}, 2 sin 30° = 1`,
        `कथन: "sin 2A = 2 sin A होता है।" A = 30° लेकर जाँचिए। साथ में ${mult} × sin 60° का लगभग मान भी दीजिए।`,
        `Statement: "sin 2A = 2 sin A." Check with A = 30°. Also give an approximate value of ${mult} × sin 60°.`,
        `गलत। A = 30° पर sin 60° = √3/2 ≈ ${fmt(SQ3 / 2)}, जबकि 2 sin 30° = 2 × 1/2 = 1। दोनों बराबर नहीं हैं। ${mult} × sin 60° ≈ ${mult} × ${fmt(SQ3 / 2)} = ${fmt(mult * SQ3 / 2)}।`,
        `False. For A = 30°, sin 60° = √3/2 ≈ ${fmt(SQ3 / 2)}, while 2 sin 30° = 2 × 1/2 = 1. They are not equal. ${mult} × sin 60° ≈ ${mult} × ${fmt(SQ3 / 2)} = ${fmt(mult * SQ3 / 2)}.`); },
    // 31 direct standard sin60 cos30 product
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "direct", `${fmt(mult * 3 / 4)}`,
        `मान निकालिए: ${mult} × sin 60° × cos 30°। मानक मान रखकर सरल कीजिए।`,
        `Evaluate: ${mult} × sin 60° × cos 30°. Substitute standard values and simplify.`,
        `sin 60° = √3/2 और cos 30° = √3/2, गुणनफल = 3/4। उत्तर = ${mult} × 3/4 = ${fmt(mult * 3 / 4)}।`,
        `sin 60° = √3/2 and cos 30° = √3/2, product = 3/4. The answer is ${mult} × 3/4 = ${fmt(mult * 3 / 4)}.`); },
    // 32 reverse cos value angle
    (r) => { const [val, ang, num] = pick(r, [["1/2", 60, 0.5], ["1/√2", 45, 0.7071], ["√3/2", 30, 0.866], ["0", 90, 0], ["1", 0, 1]] as const); const mult = ri(r, 3, 140);
      return mk("ch08-standard", "reverse", `A = ${ang}°, ${mult} × cos A ≈ ${fmt(mult * num)}`,
        `A, 0° से 90° के बीच है और cos A = ${val} है। मानक तालिका उलटी पढ़कर A निकालिए, बताइए कि cos घटता है इसलिए उत्तर एक ही क्यों है, और ${mult} × cos A का लगभग मान दीजिए।`,
        `A is between 0° and 90° and cos A = ${val}. Reading the standard table backwards, find A, say why the answer is unique since cos decreases, and give an approximate value of ${mult} × cos A.`,
        `तालिका में cos ${ang}° = ${val} है। 0°–90° में cos लगातार घटता है, हर मान एक ही बार आता है, इसलिए A = ${ang}° ही होगा। ${mult} × cos A ≈ ${mult} × ${num} = ${fmt(mult * num)}।`,
        `In the table cos ${ang}° = ${val}. Between 0° and 90° cos decreases steadily, taking each value once, so A = ${ang}° uniquely. ${mult} × cos A ≈ ${mult} × ${num} = ${fmt(mult * num)}.`); },
    // 33 mistake cosec = 1/cos
    (r) => { const [a, b, c] = trip(r); const [h, e] = nm(r);
      return mk("ch08-ratios", "mistake", `cosec A = ${frac(c, a)}, sec A = ${frac(c, b)}`,
        `sin A = ${frac(a, c)} और cos A = ${frac(b, c)} है। ${h} ने cosec A = 1/cos A = ${frac(c, b)} लिखा। गलती बताइए और cosec A तथा sec A सही निकालिए।`,
        `sin A = ${frac(a, c)} and cos A = ${frac(b, c)}. ${e} wrote cosec A = 1/cos A = ${frac(c, b)}. Point out the mistake and find cosec A and sec A correctly.`,
        `cosec, sin का व्युत्क्रम है: cosec A = 1/sin A = ${frac(c, a)}। 1/cos A तो sec A है: sec A = ${frac(c, b)}। नामों की जोड़ी याद रखें: sin–cosec, cos–sec, tan–cot।`,
        `cosec is the reciprocal of sin: cosec A = 1/sin A = ${frac(c, a)}. And 1/cos A is sec A: sec A = ${frac(c, b)}. Remember the pairs: sin–cosec, cos–sec, tan–cot.`); },
    // 34 pattern sin^2 standard sum pairs
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-identities", "pattern", `${mult}`,
        `पैटर्न: sin²30° + sin²60° = 1/4 + 3/4 = 1; sin²45° + sin²45° = 1/2 + 1/2 = 1। पैटर्न से ${mult} × (sin²20° + sin²70°) का मान बताइए।`,
        `Pattern: sin²30° + sin²60° = 1/4 + 3/4 = 1; sin²45° + sin²45° = 1/2 + 1/2 = 1. Using the pattern, give ${mult} × (sin²20° + sin²70°).`,
        `70° = 90° − 20°, इसलिए sin 70° = cos 20°। कोष्ठक = sin²20° + cos²20° = 1। उत्तर = ${mult} × 1 = ${mult}।`,
        `70° = 90° − 20°, so sin 70° = cos 20°. The bracket is sin²20° + cos²20° = 1. The answer is ${mult} × 1 = ${mult}.`); },
    // 35 real-life shadow tan sun angle standard
    (r) => { const h = ri(r, 3, 95);
      return mk("ch08-standard", "real-life", `परछाई ${h} मी`,
        `एक खंभा ${h} मी ऊँचा है। जब सूर्य का उन्नयन कोण 45° हो, तो खंभे की परछाई कितनी लंबी होगी? tan 45° का मान इस्तेमाल कीजिए।`,
        `A pole is ${h} m tall. When the Sun's angle of elevation is 45°, how long is the pole's shadow? Use the value of tan 45°.`,
        `tan 45° = ऊँचाई/परछाई = ${h}/परछाई। tan 45° = 1, इसलिए परछाई = ${h} मी — ऊँचाई के बराबर।`,
        `tan 45° = height/shadow = ${h}/shadow. Since tan 45° = 1, the shadow is ${h} m — equal to the height.`); },
    // 36 why-proof cosec^2 identity derivation numeric
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 36);
      return mk("ch08-identities", "why-proof", `cosec²A − cot²A = 1`,
        `sin A = ${a * k}/${c * k} और cot A = ${b * k}/${a * k} है। cosec A लिखकर दिखाइए कि cosec²A − cot²A = 1 होता है और यह सर्वसमिका किससे बनती है।`,
        `sin A = ${a * k}/${c * k} and cot A = ${b * k}/${a * k}. Write cosec A and show that cosec²A − cot²A = 1, and what this identity comes from.`,
        `cosec A = ${frac(c, a)}। cosec²A − cot²A = ${c * c}/${a * a} − ${b * b}/${a * a} = (${c * c} − ${b * b})/${a * a} = ${a * a}/${a * a} = 1। यह sin²A + cos²A = 1 को sin²A से भाग देने से बनती है।`,
        `cosec A = ${frac(c, a)}. cosec²A − cot²A = ${c * c}/${a * a} − ${b * b}/${a * a} = (${c * c} − ${b * b})/${a * a} = ${a * a}/${a * a} = 1. It comes from dividing sin²A + cos²A = 1 by sin²A.`); },
    // 37 two-concept (sin+cos)^2 given triple
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 36);
      return mk("ch08-identities", "two-concept", `${frac((a + b) * (a + b), c * c)}`,
        `sin A = ${a * k}/${c * k} और cos A = ${b * k}/${c * k} है। (sin A + cos A)² का मान निकालिए और बताइए कि यह 1 से बड़ा क्यों आता है।`,
        `sin A = ${a * k}/${c * k} and cos A = ${b * k}/${c * k}. Find (sin A + cos A)² and say why it comes out greater than 1.`,
        `sin A + cos A = ${frac(a + b, c)}, वर्ग = ${frac((a + b) * (a + b), c * c)}। (x+y)² = x² + y² + 2xy में x²+y² = 1 के ऊपर 2 sin A cos A धनात्मक जुड़ता है, इसलिए मान 1 से बड़ा है।`,
        `sin A + cos A = ${frac(a + b, c)}, squared = ${frac((a + b) * (a + b), c * c)}. In (x+y)² = x² + y² + 2xy, the positive term 2 sin A cos A adds to x²+y² = 1, so the value exceeds 1.`); },
    // 38 estimate angle from tan approx 1
    (r) => { const rise = ri(r, 8, 70); const run = rise + pick(r, [-2, -1, 1, 2, 3]);
      return mk("ch08-ratios", "estimate", `कोण लगभग 45°`,
        `एक ढलान में ऊँचाई ${rise} मी और आधार ${run} मी है, इसलिए tan θ = ${rise}/${run} ≈ ${fmt(rise / run)}। θ का अंदाज़ा लगाइए — किस मानक कोण के पास है?`,
        `On a slope, the height is ${rise} m and base ${run} m, so tan θ = ${rise}/${run} ≈ ${fmt(rise / run)}. Estimate θ — which standard angle is it close to?`,
        `tan θ ≈ ${fmt(rise / run)}, जो 1 के बहुत पास है। tan 45° = 1 होता है, इसलिए θ लगभग 45° है।`,
        `tan θ ≈ ${fmt(rise / run)}, very close to 1. Since tan 45° = 1, θ is approximately 45°.`); },
    // 39 table-graph identity values table
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-identities", "table-graph", `${mult}`,
        `तालिका: θ = 30° पर sec²θ − tan²θ = 1, θ = 45° पर भी 1, θ = 60° पर भी 1। तालिका के पैटर्न से ${mult} × (sec²25° − tan²25°) बताइए।`,
        `Table: at θ = 30°, sec²θ − tan²θ = 1; at θ = 45° also 1; at θ = 60° also 1. From the pattern in the table, give ${mult} × (sec²25° − tan²25°).`,
        `यह सर्वसमिका हर कोण के लिए 1 देती है, 25° के लिए भी। उत्तर = ${mult} × 1 = ${mult}।`,
        `This identity gives 1 for every angle, including 25°. The answer is ${mult} × 1 = ${mult}.`); },
    // 40 statement cos decreasing sin increasing compare
    (r) => { const a1 = ri(r, 10, 35), a2 = a1 + ri(r, 20, 50);
      return mk("ch08-standard", "statement", `sin ${a2}° > sin ${a1}°, cos ${a2}° < cos ${a1}°`,
        `कथन: "कोण बढ़ने पर sin और cos दोनों बढ़ते हैं।" ${a1}° और ${a2}° की तुलना करके जाँचिए — sin और cos में कौन बढ़ा, कौन घटा?`,
        `Statement: "As the angle increases, both sin and cos increase." Check by comparing ${a1}° and ${a2}° — which of sin and cos increased, which decreased?`,
        `गलत। 0°–90° में कोण बढ़ने पर sin बढ़ता है (sin ${a2}° > sin ${a1}°) लेकिन cos घटता है (cos ${a2}° < cos ${a1}°)। दोनों एक साथ नहीं बढ़ते।`,
        `False. Between 0° and 90°, as the angle increases sin increases (sin ${a2}° > sin ${a1}°) but cos decreases (cos ${a2}° < cos ${a1}°). They do not both increase.`); },
    // 41 direct evaluate tan30 tan60 product scaled
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "direct", `${mult}`,
        `मान निकालिए: ${mult} × tan 30° × tan 60°। मानक मान रखिए और √3 का कटना दिखाइए।`,
        `Evaluate: ${mult} × tan 30° × tan 60°. Substitute standard values and show how √3 cancels.`,
        `tan 30° = 1/√3, tan 60° = √3, गुणनफल = 1। उत्तर = ${mult} × 1 = ${mult}। (पूरक कोणों के tan एक-दूसरे के व्युत्क्रम होते हैं।)`,
        `tan 30° = 1/√3, tan 60° = √3, product = 1. The answer is ${mult} × 1 = ${mult}. (Tangents of complementary angles are reciprocals.)`); },
    // 42 reverse given cot find tan sin
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 36);
      return mk("ch08-ratios", "reverse", `tan A = ${frac(a, b)}, sin A = ${frac(a, c)}`,
        `cot A = ${b * k}/${a * k} दिया है (A न्यून कोण)। tan A और sin A उलटी सोच से निकालिए।`,
        `cot A = ${b * k}/${a * k} is given (A acute). Working backwards, find tan A and sin A.`,
        `tan A = 1/cot A = ${frac(a, b)}। आसन्न = ${b}, सम्मुख = ${a} मानें तो कर्ण = ${c}, sin A = ${a}/${c} = ${frac(a, c)}।`,
        `tan A = 1/cot A = ${frac(a, b)}. Taking adjacent = ${b}, opposite = ${a}, hypotenuse = ${c}, so sin A = ${a}/${c} = ${frac(a, c)}.`); },
    // 43 mistake identity (1-tan^2) sign
    (r) => { const [a, b, c] = trip(r); const [h, e] = nm(r);
      return mk("ch08-identities", "mistake", `sec²A = ${frac(c * c, b * b)}`,
        `tan A = ${frac(a, b)} है। ${h} ने sec²A = 1 − tan²A लिखकर ऋणात्मक मान पाया। गलती बताइए और सही sec²A निकालिए।`,
        `tan A = ${frac(a, b)}. ${e} wrote sec²A = 1 − tan²A and got a negative value. Point out the mistake and find the correct sec²A.`,
        `सर्वसमिका sec²A = 1 + tan²A है, ऋण नहीं — वर्ग ऋणात्मक हो ही नहीं सकता। sec²A = 1 + ${a * a}/${b * b} = ${frac(c * c, b * b)}।`,
        `The identity is sec²A = 1 + tan²A, not minus — a square can never be negative. sec²A = 1 + ${a * a}/${b * b} = ${frac(c * c, b * b)}.`); },
    // 44 pattern complementary tan product
    (r) => { const ang = pick(r, [15, 20, 25, 35, 40]); const mult = ri(r, 2, 119);
      return mk("ch08-standard", "pattern", `${mult}`,
        `पैटर्न: tan 30° × tan 60° = 1, tan 45° × tan 45° = 1। पैटर्न से ${mult} × tan ${ang}° × tan ${90 - ang}° का मान बताइए और कारण लिखिए।`,
        `Pattern: tan 30° × tan 60° = 1, tan 45° × tan 45° = 1. Using the pattern, give ${mult} × tan ${ang}° × tan ${90 - ang}° and write the reason.`,
        `${90 - ang}° = 90° − ${ang}°, इसलिए tan ${90 - ang}° = cot ${ang}° = 1/tan ${ang}°। गुणनफल = 1, उत्तर = ${mult}।`,
        `${90 - ang}° = 90° − ${ang}°, so tan ${90 - ang}° = cot ${ang}° = 1/tan ${ang}°. The product is 1, so the answer is ${mult}.`); },
    // 45 real-life roof slope tan standard 30
    (r) => { const run = ri(r, 6, 130);
      return mk("ch08-standard", "real-life", `ऊँचाई लगभग ${fmt(run / SQ3)} मी`,
        `छत की ढलान का कोण 30° है और छत का क्षैतिज आधार ${run} मी है। छत कितनी ऊँची उठती है? tan 30° = 1/√3 ≈ 0.58 इस्तेमाल कीजिए।`,
        `A roof slope makes a 30° angle and the horizontal base of the roof is ${run} m. How high does the roof rise? Use tan 30° = 1/√3 ≈ 0.58.`,
        `tan 30° = ऊँचाई/आधार, इसलिए ऊँचाई = ${run} × tan 30° = ${run}/√3 ≈ ${fmt(run / SQ3)} मी।`,
        `tan 30° = height/base, so height = ${run} × tan 30° = ${run}/√3 ≈ ${fmt(run / SQ3)} m.`); },
    // 46 why-proof complementary tan cot
    (r) => { const ang = ri(r, 12, 78);
      return mk("ch08-ratios", "why-proof", `tan ${90 - ang}° = cot ${ang}°`,
        `समकोण त्रिभुज के दो न्यून कोण ${ang}° और ${90 - ang}° हैं। कारण लिखिए कि tan ${90 - ang}° = cot ${ang}° क्यों होता है (भुजाओं की भूमिका बदलने से समझाइए)।`,
        `The two acute angles of a right triangle are ${ang}° and ${90 - ang}°. Explain why tan ${90 - ang}° = cot ${ang}° (using how the roles of the sides swap).`,
        `${ang}° के सामने वाली भुजा ${90 - ang}° के लिए लगी हुई भुजा बन जाती है, और लगी हुई भुजा सामने वाली बन जाती है। इसलिए tan ${90 - ang}° = ( ${ang}° की आसन्न)/( ${ang}° की सम्मुख) = cot ${ang}°।`,
        `The side opposite ${ang}° becomes the adjacent side for ${90 - ang}°, and the adjacent side becomes the opposite. Hence tan ${90 - ang}° = (adjacent of ${ang}°)/(opposite of ${ang}°) = cot ${ang}°.`); },
    // 47 two-concept simplify (1-cos^2)/sin numeric
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 36);
      return mk("ch08-identities", "two-concept", `${frac(a, c)}`,
        `sin A = ${a * k}/${c * k} है। (1 − cos²A)/sin A का मान निकालिए — पहले अंश को सर्वसमिका से बदलिए।`,
        `sin A = ${a * k}/${c * k}. Evaluate (1 − cos²A)/sin A — first replace the numerator using an identity.`,
        `1 − cos²A = sin²A, इसलिए व्यंजक = sin²A/sin A = sin A = ${frac(a, c)}।`,
        `1 − cos²A = sin²A, so the expression is sin²A/sin A = sin A = ${frac(a, c)}.`); },
    // 48 estimate sin60 approx height
    (r) => { const hyp = ri(r, 10, 170);
      return mk("ch08-standard", "estimate", `लगभग ${fmt(hyp * SQ3 / 2)} मी`,
        `${hyp} मी लंबी रस्सी ज़मीन से 60° कोण पर तनी है। रस्सी के ऊपरी सिरे की ऊँचाई का अंदाज़ा दीजिए (sin 60° ≈ 0.87)।`,
        `A rope ${hyp} m long is stretched at a 60° angle to the ground. Estimate the height of the upper end of the rope (sin 60° ≈ 0.87).`,
        `ऊँचाई = रस्सी × sin 60° = ${hyp} × √3/2 ≈ ${hyp} × 0.87 ≈ ${fmt(hyp * SQ3 / 2)} मी।`,
        `Height = rope × sin 60° = ${hyp} × √3/2 ≈ ${hyp} × 0.87 ≈ ${fmt(hyp * SQ3 / 2)} m.`); },
    // 49 table-graph sec values from cos table
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "table-graph", `${mult * 2}`,
        `तालिका: cos 0° = 1, cos 60° = 1/2, cos 90° = 0। तालिका से sec 60° निकालिए, ${mult} × sec 60° बताइए, और sec 90° क्यों नहीं निकलता यह भी लिखिए।`,
        `Table: cos 0° = 1, cos 60° = 1/2, cos 90° = 0. From the table find sec 60°, give ${mult} × sec 60°, and state why sec 90° cannot be found.`,
        `sec 60° = 1/cos 60° = 1/(1/2) = 2, इसलिए ${mult} × 2 = ${mult * 2}। sec 90° = 1/0 अपरिभाषित है।`,
        `sec 60° = 1/cos 60° = 1/(1/2) = 2, so ${mult} × 2 = ${mult * 2}. sec 90° = 1/0 is not defined.`); },
    // 50 statement sin A = cos A at 45 only
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "statement", `A = 45°, मान ${fmt(mult / Math.SQRT2)}`,
        `कथन: "0°–90° में sin A = cos A केवल एक कोण पर होता है।" वह कोण बताइए, कारण दीजिए, और ${mult} × sin A का मान निकालिए।`,
        `Statement: "Between 0° and 90°, sin A = cos A holds for only one angle." Give that angle, the reason, and evaluate ${mult} × sin A.`,
        `सही है। sin बढ़ता है, cos घटता है, दोनों 45° पर मिलते हैं: sin 45° = cos 45° = 1/√2। ${mult} × sin 45° = ${mult}/√2 ≈ ${fmt(mult / Math.SQRT2)}।`,
        `True. sin increases and cos decreases, and they meet at 45°: sin 45° = cos 45° = 1/√2. ${mult} × sin 45° = ${mult}/√2 ≈ ${fmt(mult / Math.SQRT2)}.`); },
    // 51 direct evaluate cos^2 30 - sin^2 30 scaled
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "direct", `${fmt(mult / 2)}`,
        `मान निकालिए: ${mult} × (cos²30° − sin²30°)। मानक मान रखकर सरल कीजिए।`,
        `Evaluate: ${mult} × (cos²30° − sin²30°). Substitute standard values and simplify.`,
        `cos²30° = 3/4, sin²30° = 1/4, अंतर = 1/2। उत्तर = ${mult} × 1/2 = ${fmt(mult / 2)}।`,
        `cos²30° = 3/4, sin²30° = 1/4, difference = 1/2. The answer is ${mult} × 1/2 = ${fmt(mult / 2)}.`); },
    // 52 reverse given sec find cos tan
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 36);
      return mk("ch08-ratios", "reverse", `cos A = ${frac(b, c)}, tan A = ${frac(a, b)}`,
        `sec A = ${c * k}/${b * k} दिया है (A न्यून कोण)। cos A और tan A निकालिए।`,
        `sec A = ${c * k}/${b * k} is given (A acute). Find cos A and tan A.`,
        `cos A = 1/sec A = ${frac(b, c)}। आसन्न = ${b}, कर्ण = ${c} मानें तो सम्मुख = ${a}, tan A = ${a}/${b} = ${frac(a, b)}।`,
        `cos A = 1/sec A = ${frac(b, c)}. Taking adjacent = ${b}, hypotenuse = ${c}, opposite = ${a}, so tan A = ${a}/${b} = ${frac(a, b)}.`); },
    // 53 mistake sin(A+B) style sin60 = sin30+sin30
    (r) => { const [h, e] = nm(r); const mult = ri(r, 3, 150);
      return mk("ch08-standard", "mistake", `sin 60° = √3/2 ≈ ${fmt(SQ3 / 2)}, ${mult} × cos 60° = ${fmt(mult / 2)}`,
        `${h} ने sin 60° = sin 30° + sin 30° = 1/2 + 1/2 = 1 लिखा। गलती बताइए, sin 60° का सही मान दीजिए और ${mult} × cos 60° भी निकालिए।`,
        `${e} wrote sin 60° = sin 30° + sin 30° = 1/2 + 1/2 = 1. Point out the mistake, give the correct value of sin 60°, and also find ${mult} × cos 60°.`,
        `sin कोणों के योग पर इस तरह नहीं बँटता: sin(x+y) ≠ sin x + sin y। सही मान sin 60° = √3/2 ≈ ${fmt(SQ3 / 2)}, जो 1 से कम है। ${mult} × cos 60° = ${mult} × 1/2 = ${fmt(mult / 2)}।`,
        `sin does not split over a sum of angles like that: sin(x+y) ≠ sin x + sin y. The correct value is sin 60° = √3/2 ≈ ${fmt(SQ3 / 2)}, less than 1. ${mult} × cos 60° = ${mult} × 1/2 = ${fmt(mult / 2)}.`); },
    // 54 pattern sin^2+cos^2 scaled table
    (r) => { const mult = ri(r, 3, 140); const ang = ri(r, 8, 82);
      return mk("ch08-identities", "pattern", `${mult}`,
        `तालिका: ${mult} × (sin²${ang}° + cos²${ang}°) का मान बिना तालिका देखे बताइए — पैटर्न यह है कि हर कोण पर sin²θ + cos²θ = 1 होता है। कारण एक पंक्ति में लिखिए।`,
        `Give ${mult} × (sin²${ang}° + cos²${ang}°) without looking up values — the pattern is that sin²θ + cos²θ = 1 for every angle. Write the reason in one line.`,
        `कोष्ठक = 1 (सर्वसमिका), उत्तर = ${mult}। कारण: सम्मुख² + आसन्न² = कर्ण² को कर्ण² से भाग देने पर यही मिलता है।`,
        `The bracket is 1 (identity), so the answer is ${mult}. Reason: dividing opposite² + adjacent² = hypotenuse² by hypotenuse² gives exactly this.`); },
    // 55 real-life angle of ladder tan compare
    (r) => { const foot = ri(r, 2, 30), hgt = foot * ri(r, 2, 9);
      return mk("ch08-ratios", "real-life", `tan θ = ${frac(hgt, foot)}, θ > 45°`,
        `सीढ़ी का निचला सिरा दीवार से ${foot} मी दूर है और वह दीवार पर ${hgt} मी ऊँचाई तक पहुँचती है। ज़मीन से कोण θ के लिए tan θ निकालिए और बताइए कि θ, 45° से बड़ा है या छोटा।`,
        `A ladder's foot is ${foot} m from a wall and it reaches ${hgt} m up the wall. Find tan θ for the angle θ with the ground and state whether θ is greater or smaller than 45°.`,
        `tan θ = ऊँचाई/दूरी = ${hgt}/${foot} = ${frac(hgt, foot)} > 1 = tan 45°, इसलिए θ > 45° — सीढ़ी काफ़ी खड़ी है।`,
        `tan θ = height/distance = ${hgt}/${foot} = ${frac(hgt, foot)} > 1 = tan 45°, so θ > 45° — the ladder is quite steep.`); },
    // 56 why-proof identity rearranged cos^2 = 1-sin^2 numeric
    (r) => { const [a, b, c] = trip(r); const k = ri(r, 2, 36);
      return mk("ch08-identities", "why-proof", `cos²A = ${frac(b * b, c * c)}`,
        `sin A = ${a * k}/${c * k} है। सर्वसमिका को पुनः व्यवस्थित करके cos²A निकालिए और बताइए कि cos A धनात्मक क्यों लिया जाएगा (A न्यून कोण है)।`,
        `sin A = ${a * k}/${c * k}. Rearrange the identity to find cos²A and state why cos A is taken positive (A is acute).`,
        `cos²A = 1 − sin²A = 1 − ${a * a}/${c * c} = ${frac(b * b, c * c)}। A न्यून कोण है, आसन्न और कर्ण दोनों धनात्मक हैं, इसलिए cos A = ${frac(b, c)} धनात्मक है।`,
        `cos²A = 1 − sin²A = 1 − ${a * a}/${c * c} = ${frac(b * b, c * c)}. A is acute, adjacent and hypotenuse are positive, so cos A = ${frac(b, c)} is positive.`); },
    // 57 two-concept tan * cos = sin numeric
    (r) => { const [a, b, c] = trip(r); const mult = ri(r, 2, 119);
      return mk("ch08-ratios", "two-concept", `${frac(mult * a, c)}`,
        `tan A = ${frac(a, b)} और cos A = ${frac(b, c)} है। ${mult} × tan A × cos A का मान निकालिए और बताइए कि tan A × cos A किसके बराबर होता है।`,
        `tan A = ${frac(a, b)} and cos A = ${frac(b, c)}. Evaluate ${mult} × tan A × cos A and state what tan A × cos A equals.`,
        `tan A × cos A = (sin A/cos A) × cos A = sin A = ${frac(a, c)}। इसलिए उत्तर = ${mult} × ${frac(a, c)} = ${frac(mult * a, c)}।`,
        `tan A × cos A = (sin A/cos A) × cos A = sin A = ${frac(a, c)}. Hence the answer is ${mult} × ${frac(a, c)} = ${frac(mult * a, c)}.`); },
    // 58 estimate cos60 shadow half
    (r) => { const hyp = ri(r, 8, 160);
      return mk("ch08-standard", "estimate", `क्षैतिज दूरी ${fmt(hyp / 2)} मी`,
        `${hyp} मी लंबी रस्सी ज़मीन से 60° कोण पर है। रस्सी के ऊपरी सिरे की क्षैतिज दूरी (आधार) का मान cos 60° से निकालिए।`,
        `A rope ${hyp} m long makes a 60° angle with the ground. Find the horizontal distance (base) of the upper end using cos 60°.`,
        `आधार = रस्सी × cos 60° = ${hyp} × 1/2 = ${fmt(hyp / 2)} मी — रस्सी की ठीक आधी।`,
        `Base = rope × cos 60° = ${hyp} × 1/2 = ${fmt(hyp / 2)} m — exactly half the rope.`); },
    // 59 table-graph compare sin30 cos30 tan30 order
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "table-graph", `sin 30° < tan 30° < cos 30°`,
        `मानक तालिका से sin 30°, cos 30° और tan 30° के मान लिखकर उन्हें छोटे से बड़े क्रम में लगाइए। साथ में ${mult} × tan 30° का लगभग मान दीजिए।`,
        `From the standard table, write sin 30°, cos 30° and tan 30° and arrange them from smallest to largest. Also give an approximate value of ${mult} × tan 30°.`,
        `sin 30° = 0.5, cos 30° ≈ 0.87, tan 30° ≈ 0.58 — क्रम: sin 30° < tan 30° < cos 30°। ${mult} × tan 30° ≈ ${mult} × 0.58 = ${fmt(mult / SQ3)}।`,
        `sin 30° = 0.5, cos 30° ≈ 0.87, tan 30° ≈ 0.58 — order: sin 30° < tan 30° < cos 30°. ${mult} × tan 30° ≈ ${mult} × 0.58 = ${fmt(mult / SQ3)}.`); },
    // 60 statement cot90 / tan0 values
    (r) => { const mult = ri(r, 2, 119);
      return mk("ch08-standard", "statement", `tan 0° = 0, cot 90° = 0, उत्तर 0`,
        `कथन: "tan 0° और cot 90° दोनों शून्य होते हैं।" sin/cos के मानों से जाँचिए और ${mult} × (tan 0° + cot 90°) निकालिए।`,
        `Statement: "tan 0° and cot 90° are both zero." Check using sin/cos values and evaluate ${mult} × (tan 0° + cot 90°).`,
        `सही है। tan 0° = sin 0°/cos 0° = 0/1 = 0; cot 90° = cos 90°/sin 90° = 0/1 = 0। उत्तर = ${mult} × 0 = 0।`,
        `True. tan 0° = sin 0°/cos 0° = 0/1 = 0; cot 90° = cos 90°/sin 90° = 0/1 = 0. The answer is ${mult} × 0 = 0.`); },
  ],
  // ================= ch09 Heights and Distances =================
  ch09: [
    // 1 direct tower height angle45
    (r) => { const d = ri(r, 8, 180);
      return mk("ch09-height-distance", "direct", `ऊँचाई ${d} मी`,
        `एक मीनार के पाद से ${d} मी दूर बिंदु से मीनार के शिखर का उन्नयन कोण 45° है। मीनार की ऊँचाई निकालिए।`,
        `From a point ${d} m from the foot of a tower, the angle of elevation of the top of the tower is 45°. Find the height of the tower.`,
        `tan 45° = ऊँचाई/दूरी = ऊँचाई/${d}। tan 45° = 1, इसलिए ऊँचाई = ${d} मी।`,
        `tan 45° = height/distance = height/${d}. Since tan 45° = 1, the height is ${d} m.`); },
    // 2 reverse distance from height angle60
    (r) => { const h = ri(r, 6, 135);
      return mk("ch09-height-distance", "reverse", `दूरी ${fmt(h / SQ3)} मी (लगभग)`,
        `एक इमारत ${h} मी ऊँची है। ज़मीन के किस बिंदु से शिखर का उन्नयन कोण 60° होगा — वह बिंदु इमारत के पाद से कितनी दूर है? (√3 ≈ 1.732)`,
        `A building is ${h} m tall. From which point on the ground is the angle of elevation of the top 60° — how far is that point from the foot of the building? (√3 ≈ 1.732)`,
        `tan 60° = ${h}/दूरी, इसलिए दूरी = ${h}/tan 60° = ${h}/√3 ≈ ${fmt(h / SQ3)} मी।`,
        `tan 60° = ${h}/distance, so distance = ${h}/tan 60° = ${h}/√3 ≈ ${fmt(h / SQ3)} m.`); },
    // 3 mistake tan inverted height
    (r) => { const d = ri(r, 10, 150); const [h, e] = nm(r);
      return mk("ch09-height-distance", "mistake", `ऊँचाई लगभग ${fmt(d * SQ3)} मी`,
        `मीनार के पाद से ${d} मी दूर से उन्नयन कोण 60° है। ${h} ने ऊँचाई = ${d}/tan 60° = ${fmt(d / SQ3)} मी लिखा। गलती बताइए और सही ऊँचाई निकालिए।`,
        `From ${d} m from the foot of a tower, the angle of elevation is 60°. ${e} wrote height = ${d}/tan 60° = ${fmt(d / SQ3)} m. Point out the mistake and find the correct height.`,
        `tan 60° = ऊँचाई/दूरी है, इसलिए ऊँचाई = दूरी × tan 60° = ${d} × √3 ≈ ${fmt(d * SQ3)} मी। भाग की जगह गुणा होगा — कोण 45° से बड़ा है तो ऊँचाई दूरी से बड़ी होनी चाहिए।`,
        `tan 60° = height/distance, so height = distance × tan 60° = ${d} × √3 ≈ ${fmt(d * SQ3)} m. It is multiplication, not division — with angle above 45°, height must exceed distance.`); },
    // 4 pattern shadow vs angle table
    (r) => { const h = ri(r, 5, 90);
      return mk("ch09-height-distance", "pattern", `45° पर ${h} मी, 60° पर लगभग ${fmt(h / SQ3)} मी`,
        `तालिका: ${h} मी ऊँचे खंभे की परछाई सूर्य कोण 30° पर लगभग ${fmt(h * SQ3)} मी, 45° पर ? मी, 60° पर ? मी। पैटर्न (tan का उल्टा) समझकर खाली जगह भरिए और बताइए कि कोण बढ़ने पर परछाई क्यों घटती है।`,
        `Table: the shadow of a ${h} m pole is about ${fmt(h * SQ3)} m at Sun angle 30°, ? m at 45°, ? m at 60°. Understanding the pattern (reciprocal of tan), fill the blanks and say why the shadow shrinks as the angle grows.`,
        `परछाई = ऊँचाई/tan θ। 45° पर ${h}/1 = ${h} मी; 60° पर ${h}/√3 ≈ ${fmt(h / SQ3)} मी। कोण बढ़ने पर tan बढ़ता है, इसलिए परछाई घटती है।`,
        `Shadow = height/tan θ. At 45°: ${h}/1 = ${h} m; at 60°: ${h}/√3 ≈ ${fmt(h / SQ3)} m. As the angle grows, tan grows, so the shadow shrinks.`); },
    // 5 real-life tree shadow angle30
    (r) => { const s = ri(r, 6, 126);
      return mk("ch09-height-distance", "real-life", `पेड़ लगभग ${fmt(s / SQ3)} मी ऊँचा`,
        `पेड़ की परछाई ${s} मी लंबी है और सूर्य का उन्नयन कोण 30° है। पेड़ की ऊँचाई निकालिए (√3 ≈ 1.732)।`,
        `A tree's shadow is ${s} m long and the Sun's angle of elevation is 30°. Find the height of the tree (√3 ≈ 1.732).`,
        `tan 30° = ऊँचाई/परछाई = ऊँचाई/${s}। ऊँचाई = ${s} × tan 30° = ${s}/√3 ≈ ${fmt(s / SQ3)} मी।`,
        `tan 30° = height/shadow = height/${s}. Height = ${s} × tan 30° = ${s}/√3 ≈ ${fmt(s / SQ3)} m.`); },
    // 6 why-proof depression equals elevation
    (r) => { const h = ri(r, 10, 180), d = h;
      return mk("ch09-height-distance", "why-proof", `अवनमन कोण 45°, दूरी ${d} मी`,
        `${h} मी ऊँची चट्टान से नाव का अवनमन कोण 45° है। नाव चट्टान के पाद से कितनी दूर है? कारण भी लिखिए कि अवनमन कोण, नाव से चट्टान के शिखर के उन्नयन कोण के बराबर क्यों होता है।`,
        `From a cliff ${h} m high, the angle of depression of a boat is 45°. How far is the boat from the foot of the cliff? Also explain why the angle of depression equals the angle of elevation of the cliff top from the boat.`,
        `क्षैतिज रेखाएँ समांतर होती हैं, इसलिए एकांतर कोण बराबर हैं — अवनमन कोण = उन्नयन कोण = 45°। tan 45° = ${h}/दूरी, दूरी = ${d} मी।`,
        `Horizontal lines are parallel, so alternate angles are equal — angle of depression = angle of elevation = 45°. tan 45° = ${h}/distance, so distance = ${d} m.`); },
    // 7 two-concept eye height + tower
    (r) => { const eye = pick(r, [1.5, 1.6, 1.7, 1.8]), d = ri(r, 10, 165);
      return mk("ch09-height-distance", "two-concept", `मीनार ${fmt(d + eye)} मी ऊँची`,
        `एक व्यक्ति की आँख ज़मीन से ${eye} मी ऊपर है। वह मीनार से ${d} मी दूर खड़ा है और शिखर का उन्नयन कोण 45° देखता है। मीनार की कुल ऊँचाई निकालिए।`,
        `A person's eye is ${eye} m above the ground. Standing ${d} m from a tower, the angle of elevation of the top is 45°. Find the total height of the tower.`,
        `आँख के स्तर से ऊपर का भाग: tan 45° = भाग/${d}, भाग = ${d} मी। कुल ऊँचाई = ${d} + ${eye} = ${fmt(d + eye)} मी। आँख की ऊँचाई जोड़ना न भूलें।`,
        `Part above eye level: tan 45° = part/${d}, so part = ${d} m. Total height = ${d} + ${eye} = ${fmt(d + eye)} m. Do not forget to add the eye height.`); },
    // 8 estimate height sqrt3 approx 1.7
    (r) => { const d = ri(r, 10, 180);
      return mk("ch09-height-distance", "estimate", `लगभग ${fmt(d * 1.7)} मी (√3 ≈ 1.7 से), सही लगभग ${fmt(d * SQ3)} मी`,
        `मीनार से ${d} मी दूर से उन्नयन कोण 60° है। √3 ≈ 1.7 लेकर ऊँचाई का जल्दी अंदाज़ा दीजिए, फिर √3 ≈ 1.732 से बेहतर मान बताइए।`,
        `From ${d} m from a tower, the angle of elevation is 60°. Estimate the height quickly taking √3 ≈ 1.7, then give a better value with √3 ≈ 1.732.`,
        `ऊँचाई = ${d} × tan 60° = ${d}√3। अंदाज़ा: ${d} × 1.7 = ${fmt(d * 1.7)} मी। बेहतर: ${d} × 1.732 ≈ ${fmt(d * SQ3)} मी।`,
        `Height = ${d} × tan 60° = ${d}√3. Estimate: ${d} × 1.7 = ${fmt(d * 1.7)} m. Better: ${d} × 1.732 ≈ ${fmt(d * SQ3)} m.`); },
    // 9 table-graph distance height angle45 table
    (r) => { const d = ri(r, 12, 210);
      return mk("ch09-height-distance", "table-graph", `ऊँचाई ${d} मी`,
        `तालिका: उन्नयन कोण 45° पर दूरी 10 मी → ऊँचाई 10 मी; दूरी 20 मी → ऊँचाई 20 मी; दूरी ${d} मी → ऊँचाई ? तालिका का पैटर्न बताकर खाली जगह भरिए।`,
        `Table: at angle of elevation 45°, distance 10 m → height 10 m; distance 20 m → height 20 m; distance ${d} m → height ? State the pattern in the table and fill the blank.`,
        `45° पर tan = 1, इसलिए ऊँचाई हमेशा दूरी के बराबर होती है। दूरी ${d} मी पर ऊँचाई ${d} मी।`,
        `At 45°, tan = 1, so height always equals distance. At distance ${d} m, height is ${d} m.`); },
    // 10 statement angle bigger height bigger same distance
    (r) => { const d = ri(r, 10, 150);
      return mk("ch09-height-distance", "statement", `सही है; ऊँचाइयाँ लगभग ${fmt(d / SQ3)}, ${d}, ${fmt(d * SQ3)} मी`,
        `कथन: "एक ही दूरी ${d} मी से उन्नयन कोण जितना बड़ा, वस्तु उतनी ऊँची।" कोण 30°, 45°, 60° के लिए ऊँचाइयाँ निकालकर जाँचिए।`,
        `Statement: "From the same distance ${d} m, the larger the angle of elevation, the taller the object." Check by finding heights for angles 30°, 45°, 60°.`,
        `सही है। ऊँचाई = ${d} × tan θ: 30° पर ${d}/√3 ≈ ${fmt(d / SQ3)} मी, 45° पर ${d} मी, 60° पर ${d}√3 ≈ ${fmt(d * SQ3)} मी — कोण के साथ बढ़ती है क्योंकि tan बढ़ता है।`,
        `True. Height = ${d} × tan θ: at 30°, ${d}/√3 ≈ ${fmt(d / SQ3)} m; at 45°, ${d} m; at 60°, ${d}√3 ≈ ${fmt(d * SQ3)} m — it grows with the angle because tan grows.`); },
    // 11 direct kite height angle60 string
    (r) => { const s = ri(r, 20, 270);
      return mk("ch09-height-distance", "direct", `ऊँचाई लगभग ${fmt(s * SQ3 / 2)} मी`,
        `पतंग की डोर ${s} मी लंबी है और ज़मीन से 60° कोण बनाती है (डोर सीधी तनी है)। पतंग की ऊँचाई निकालिए। यहाँ sin क्यों लगेगा, tan क्यों नहीं — यह भी लिखिए।`,
        `A kite string is ${s} m long and makes a 60° angle with the ground (string straight and taut). Find the height of the kite. Also state why sin applies here, not tan.`,
        `डोर कर्ण है और ऊँचाई सम्मुख भुजा, इसलिए sin 60° = ऊँचाई/${s}। ऊँचाई = ${s} × √3/2 ≈ ${fmt(s * SQ3 / 2)} मी। tan तब लगता है जब आधार दिया हो, कर्ण नहीं।`,
        `The string is the hypotenuse and height is the opposite side, so sin 60° = height/${s}. Height = ${s} × √3/2 ≈ ${fmt(s * SQ3 / 2)} m. tan applies when the base is given, not the hypotenuse.`); },
    // 12 reverse angle from height = distance
    (r) => { const h = ri(r, 7, 165);
      return mk("ch09-height-distance", "reverse", `उन्नयन कोण 45°`,
        `एक खंभा ${h} मी ऊँचा है और उसके पाद से ${h} मी दूर बिंदु से शिखर देखा जाता है। उन्नयन कोण निकालिए।`,
        `A pole is ${h} m tall and its top is observed from a point ${h} m from its foot. Find the angle of elevation.`,
        `tan θ = ऊँचाई/दूरी = ${h}/${h} = 1, इसलिए θ = 45°।`,
        `tan θ = height/distance = ${h}/${h} = 1, so θ = 45°.`); },
    // 13 mistake eye height forgotten
    (r) => { const eye = pick(r, [1.5, 1.6, 1.8]), d = ri(r, 12, 144); const [h, e] = nm(r);
      return mk("ch09-height-distance", "mistake", `सही ऊँचाई ${fmt(d + eye)} मी`,
        `${h} की आँख ${eye} मी ऊँची है, वह इमारत से ${d} मी दूर से 45° उन्नयन कोण देखता है और इमारत की ऊँचाई ${d} मी लिख देता है। गलती बताइए और सही ऊँचाई निकालिए।`,
        `${e}'s eye is ${eye} m high; from ${d} m from a building the angle of elevation is 45°, and the building height is written as ${d} m. Point out the mistake and find the correct height.`,
        `${d} मी केवल आँख के स्तर से ऊपर का भाग है। कुल ऊँचाई = ${d} + ${eye} = ${fmt(d + eye)} मी। आँख की ऊँचाई जोड़ना छूट गया था।`,
        `${d} m is only the part above eye level. Total height = ${d} + ${eye} = ${fmt(d + eye)} m. The eye height was left out.`); },
    // 14 pattern shadow doubling angle change
    (r) => { const h = ri(r, 6, 108);
      return mk("ch09-height-distance", "pattern", `परछाई ${h} मी से ${fmt(h * SQ3)} मी, अनुपात √3 गुना`,
        `${h} मी ऊँचे खंभे की परछाई सूर्य कोण 45° पर ${h} मी है। कोण घटकर 30° हो जाए तो परछाई कितनी होगी और कितनी गुनी बढ़ेगी?`,
        `The shadow of a ${h} m pole is ${h} m at Sun angle 45°. If the angle decreases to 30°, what will the shadow be and by what factor will it grow?`,
        `30° पर परछाई = ${h}/tan 30° = ${h}√3 ≈ ${fmt(h * SQ3)} मी। अनुपात = ${fmt(h * SQ3)}/${h} = √3 ≈ 1.732 गुना।`,
        `At 30°, shadow = ${h}/tan 30° = ${h}√3 ≈ ${fmt(h * SQ3)} m. The factor is ${fmt(h * SQ3)}/${h} = √3 ≈ 1.732 times.`); },
    // 15 real-life lighthouse ship depression60
    (r) => { const h = ri(r, 18, 225);
      return mk("ch09-height-distance", "real-life", `जहाज़ लगभग ${fmt(h / SQ3)} मी दूर`,
        `प्रकाश-स्तंभ ${h} मी ऊँचा है। उसके शिखर से समुद्र में जहाज़ का अवनमन कोण 60° है। जहाज़ प्रकाश-स्तंभ के पाद से कितनी दूर है? (√3 ≈ 1.732)`,
        `A lighthouse is ${h} m high. From its top, the angle of depression of a ship at sea is 60°. How far is the ship from the foot of the lighthouse? (√3 ≈ 1.732)`,
        `अवनमन कोण = जहाज़ से उन्नयन कोण = 60°। tan 60° = ${h}/दूरी, दूरी = ${h}/√3 ≈ ${fmt(h / SQ3)} मी।`,
        `Angle of depression = angle of elevation from the ship = 60°. tan 60° = ${h}/distance, so distance = ${h}/√3 ≈ ${fmt(h / SQ3)} m.`); },
    // 16 why-proof tan chosen over sin
    (r) => { const d = ri(r, 9, 135);
      return mk("ch09-height-distance", "why-proof", `ऊँचाई लगभग ${fmt(d / SQ3)} मी`,
        `मीनार से ${d} मी दूर से उन्नयन कोण 30° है। ऊँचाई निकालिए और कारण लिखिए कि यहाँ tan का प्रयोग क्यों होता है, sin का क्यों नहीं।`,
        `From ${d} m from a tower, the angle of elevation is 30°. Find the height and explain why tan is used here, not sin.`,
        `दिया गया आधार (दूरी) और चाहिए सम्मुख (ऊँचाई) — इन दोनों को tan जोड़ता है: tan 30° = ऊँचाई/${d}, ऊँचाई = ${d}/√3 ≈ ${fmt(d / SQ3)} मी। sin में कर्ण चाहिए जो दिया नहीं है।`,
        `The given side is the base (distance) and the required side is the opposite (height) — tan connects these two: tan 30° = height/${d}, height = ${d}/√3 ≈ ${fmt(d / SQ3)} m. sin would need the hypotenuse, which is not given.`); },
    // 17 two-concept two towers same point angles
    (r) => { const d = ri(r, 10, 120);
      return mk("ch09-height-distance", "two-concept", `ऊँचाइयों का अंतर लगभग ${fmt(d * SQ3 - d)} मी`,
        `एक बिंदु से ${d} मी दूर दो मीनारें एक ही दिशा में हैं — एक का उन्नयन कोण 45°, दूसरी का 60° है (दोनों का पाद एक ही दूरी पर मानें)। दोनों की ऊँचाइयाँ और उनका अंतर निकालिए।`,
        `Two towers are ${d} m from a point in the same direction — one has angle of elevation 45°, the other 60° (take both feet at the same distance). Find both heights and their difference.`,
        `पहली ऊँचाई = ${d} × tan 45° = ${d} मी। दूसरी = ${d} × tan 60° = ${d}√3 ≈ ${fmt(d * SQ3)} मी। अंतर ≈ ${fmt(d * SQ3 - d)} मी।`,
        `First height = ${d} × tan 45° = ${d} m. Second = ${d} × tan 60° = ${d}√3 ≈ ${fmt(d * SQ3)} m. Difference ≈ ${fmt(d * SQ3 - d)} m.`); },
    // 18 estimate angle approx from height distance ratio
    (r) => { const d = ri(r, 12, 144); const h = Math.round(d * 1.7);
      return mk("ch09-height-distance", "estimate", `कोण लगभग 60°`,
        `एक मीनार लगभग ${h} मी ऊँची है और प्रेक्षक पाद से ${d} मी दूर है। tan θ = ${h}/${d} ≈ ${fmt(h / d)} है। उन्नयन कोण θ का अंदाज़ा लगाइए।`,
        `A tower is about ${h} m tall and the observer is ${d} m from its foot. tan θ = ${h}/${d} ≈ ${fmt(h / d)}. Estimate the angle of elevation θ.`,
        `tan θ ≈ ${fmt(h / d)}, जो √3 ≈ 1.732 के पास है। tan 60° = √3, इसलिए θ लगभग 60° है।`,
        `tan θ ≈ ${fmt(h / d)}, close to √3 ≈ 1.732. Since tan 60° = √3, θ is approximately 60°.`); },
    // 19 table-graph height distance tan60
    (r) => { const d = ri(r, 8, 108);
      return mk("ch09-height-distance", "table-graph", `ऊँचाई लगभग ${fmt(d * SQ3)} मी`,
        `तालिका: उन्नयन कोण 60° पर दूरी 10 मी → ऊँचाई लगभग 17.32 मी; दूरी 20 मी → लगभग 34.64 मी; दूरी ${d} मी → ? तालिका का गुणक पहचानकर ऊँचाई भरिए।`,
        `Table: at angle of elevation 60°, distance 10 m → height about 17.32 m; distance 20 m → about 34.64 m; distance ${d} m → ? Identify the multiplier in the table and fill in the height.`,
        `गुणक √3 ≈ 1.732 है (tan 60°)। ऊँचाई = ${d} × 1.732 ≈ ${fmt(d * SQ3)} मी।`,
        `The multiplier is √3 ≈ 1.732 (tan 60°). Height = ${d} × 1.732 ≈ ${fmt(d * SQ3)} m.`); },
    // 20 statement depression from top equals elevation from boat numeric
    (r) => { const h = ri(r, 12, 180);
      return mk("ch09-height-distance", "statement", `सही है; दूरी लगभग ${fmt(h * SQ3)} मी`,
        `${h} मी ऊँची चट्टान से नाव का अवनमन कोण 30° है। कथन: "नाव से चट्टान के शिखर का उन्नयन कोण भी 30° है।" सही या गलत? नाव की दूरी भी निकालिए।`,
        `From a cliff ${h} m high, the angle of depression of a boat is 30°. Statement: "The angle of elevation of the cliff top from the boat is also 30°." True or false? Also find the boat's distance.`,
        `सही है — दोनों क्षैतिज रेखाएँ समांतर हैं, एकांतर कोण बराबर होते हैं। tan 30° = ${h}/दूरी, दूरी = ${h}√3 ≈ ${fmt(h * SQ3)} मी।`,
        `True — the two horizontal lines are parallel, so alternate angles are equal. tan 30° = ${h}/distance, so distance = ${h}√3 ≈ ${fmt(h * SQ3)} m.`); },
    // 21 direct building height angle30 distance multiple
    (r) => { const d = ri(r, 15, 225);
      return mk("ch09-height-distance", "direct", `ऊँचाई लगभग ${fmt(d / SQ3)} मी`,
        `इमारत के पाद से ${d} मी दूर बिंदु से शिखर का उन्नयन कोण 30° है। इमारत की ऊँचाई निकालिए (√3 ≈ 1.732)।`,
        `From a point ${d} m from the foot of a building, the angle of elevation of the top is 30°. Find the height of the building (√3 ≈ 1.732).`,
        `tan 30° = ऊँचाई/${d}, ऊँचाई = ${d} × 1/√3 ≈ ${fmt(d / SQ3)} मी।`,
        `tan 30° = height/${d}, so height = ${d} × 1/√3 ≈ ${fmt(d / SQ3)} m.`); },
    // 22 reverse shadow length from height angle60
    (r) => { const h = ri(r, 9, 162);
      return mk("ch09-height-distance", "reverse", `परछाई लगभग ${fmt(h / SQ3)} मी`,
        `${h} मी ऊँचे खंभे पर सूर्य का उन्नयन कोण 60° है। खंभे की परछाई कितनी लंबी है?`,
        `The Sun's angle of elevation at a pole ${h} m tall is 60°. How long is the pole's shadow?`,
        `tan 60° = ${h}/परछाई, परछाई = ${h}/√3 ≈ ${fmt(h / SQ3)} मी। कोण बड़ा है इसलिए परछाई ऊँचाई से छोटी है।`,
        `tan 60° = ${h}/shadow, so shadow = ${h}/√3 ≈ ${fmt(h / SQ3)} m. The angle is large, so the shadow is shorter than the height.`); },
    // 23 mistake using sin with base given
    (r) => { const d = ri(r, 10, 132); const [h, e] = nm(r);
      return mk("ch09-height-distance", "mistake", `ऊँचाई ${d} मी`,
        `मीनार से ${d} मी दूर से उन्नयन कोण 45° है। ${h} ने ऊँचाई = ${d} × sin 45° = ${fmt(d / Math.SQRT2)} मी लिखा। गलती बताइए और सही ऊँचाई निकालिए।`,
        `From ${d} m from a tower, the angle of elevation is 45°. ${e} wrote height = ${d} × sin 45° = ${fmt(d / Math.SQRT2)} m. Point out the mistake and find the correct height.`,
        `${d} मी आधार है, कर्ण नहीं — sin कर्ण से जुड़ता है। सही: tan 45° = ऊँचाई/${d}, ऊँचाई = ${d} मी।`,
        `${d} m is the base, not the hypotenuse — sin connects with the hypotenuse. Correctly, tan 45° = height/${d}, so height = ${d} m.`); },
    // 24 pattern heights angles 30 45 60 same distance
    (r) => { const d = ri(r, 10, 120);
      return mk("ch09-height-distance", "pattern", `${fmt(d / SQ3)} मी, ${d} मी, ${fmt(d * SQ3)} मी`,
        `एक ही दूरी ${d} मी से कोण 30°, 45°, 60° पर ऊँचाइयों का पैटर्न लिखिए और बताइए कि 30° और 60° वाली ऊँचाइयों का गुणनफल किसके बराबर आता है।`,
        `Write the pattern of heights at angles 30°, 45°, 60° from the same distance ${d} m, and state what the product of the 30° and 60° heights equals.`,
        `ऊँचाइयाँ: ${d}/√3 ≈ ${fmt(d / SQ3)} मी, ${d} मी, ${d}√3 ≈ ${fmt(d * SQ3)} मी। गुणनफल = (${d}/√3) × (${d}√3) = ${d * d} = दूरी², क्योंकि tan 30° × tan 60° = 1।`,
        `Heights: ${d}/√3 ≈ ${fmt(d / SQ3)} m, ${d} m, ${d}√3 ≈ ${fmt(d * SQ3)} m. Their product is (${d}/√3) × (${d}√3) = ${d * d} = distance², because tan 30° × tan 60° = 1.`); },
    // 25 real-life broken tree top touches ground
    (r) => { const d = ri(r, 6, 90);
      return mk("ch09-height-distance", "real-life", `पेड़ की कुल ऊँचाई लगभग ${fmt(d + d * Math.SQRT2)} मी`,
        `एक पेड़ टूटकर इस तरह गिरा कि उसका शिखर ज़मीन को पाद से ${d} मी दूर छूता है और टूटा भाग ज़मीन से 45° कोण बनाता है। पेड़ की मूल कुल ऊँचाई निकालिए।`,
        `A tree breaks and falls so that its top touches the ground ${d} m from the foot, and the broken part makes a 45° angle with the ground. Find the original total height of the tree.`,
        `खड़ा भाग: tan 45° = खड़ा भाग/${d}, खड़ा भाग = ${d} मी। टूटा भाग कर्ण है: cos 45° = ${d}/टूटा भाग, टूटा भाग = ${d}√2 ≈ ${fmt(d * Math.SQRT2)} मी। कुल ऊँचाई ≈ ${d} + ${fmt(d * Math.SQRT2)} = ${fmt(d + d * Math.SQRT2)} मी।`,
        `Standing part: tan 45° = standing/${d}, so standing = ${d} m. Broken part is the hypotenuse: cos 45° = ${d}/broken, so broken = ${d}√2 ≈ ${fmt(d * Math.SQRT2)} m. Total height ≈ ${d} + ${fmt(d * Math.SQRT2)} = ${fmt(d + d * Math.SQRT2)} m.`); },
    // 26 why-proof observer moves closer angle increases
    (r) => { const h = ri(r, 12, 144);
      return mk("ch09-height-distance", "why-proof", `दूरियाँ ${h} मी और लगभग ${fmt(h / SQ3)} मी`,
        `${h} मी ऊँची मीनार का उन्नयन कोण एक बिंदु से 45° और पास आने पर 60° हो जाता है। दोनों दूरियाँ निकालिए और कारण लिखिए कि पास आने पर कोण क्यों बढ़ता है।`,
        `The angle of elevation of a tower ${h} m tall is 45° from one point and becomes 60° on moving closer. Find both distances and explain why the angle increases on moving closer.`,
        `45° पर दूरी = ${h}/tan 45° = ${h} मी। 60° पर दूरी = ${h}/√3 ≈ ${fmt(h / SQ3)} मी, जो छोटी है। ऊँचाई स्थिर है, दूरी घटने से tan θ = ऊँचाई/दूरी बढ़ता है, इसलिए θ बढ़ता है।`,
        `At 45°, distance = ${h}/tan 45° = ${h} m. At 60°, distance = ${h}/√3 ≈ ${fmt(h / SQ3)} m, which is smaller. Height is fixed; as distance decreases, tan θ = height/distance increases, so θ increases.`); },
    // 27 two-concept building + pole on top
    (r) => { const d = ri(r, 10, 126), pole = ri(r, 2, 8);
      return mk("ch09-height-distance", "two-concept", `इमारत ${d} मी, कुल ${d + pole} मी`,
        `इमारत के पाद से ${d} मी दूर से इमारत के शिखर का उन्नयन कोण 45° है। इमारत पर ${pole} मी ऊँचा झंडा-खंभा है। इमारत की ऊँचाई और झंडे के शिखर की कुल ऊँचाई निकालिए।`,
        `From ${d} m from the foot of a building, the angle of elevation of its top is 45°. There is a flag pole ${pole} m tall on the building. Find the height of the building and the total height of the flag top.`,
        `इमारत = ${d} × tan 45° = ${d} मी। झंडे के शिखर की कुल ऊँचाई = ${d} + ${pole} = ${d + pole} मी।`,
        `Building = ${d} × tan 45° = ${d} m. Total height of the flag top = ${d} + ${pole} = ${d + pole} m.`); },
    // 28 estimate distance from angle approx tan
    (r) => { const h = ri(r, 15, 180);
      return mk("ch09-height-distance", "estimate", `दूरी लगभग ${fmt(h / 0.58)} मी`,
        `${h} मी ऊँची इमारत का उन्नयन कोण लगभग 30° नापा गया (tan 30° ≈ 0.58)। प्रेक्षक की दूरी का अंदाज़ा दीजिए।`,
        `The angle of elevation of a building ${h} m tall is measured as about 30° (tan 30° ≈ 0.58). Estimate the observer's distance.`,
        `tan 30° = ${h}/दूरी, दूरी ≈ ${h}/0.58 ≈ ${fmt(h / 0.58)} मी। कोण लगभग नापा गया है, इसलिए दूरी भी अंदाज़ा है।`,
        `tan 30° = ${h}/distance, so distance ≈ ${h}/0.58 ≈ ${fmt(h / 0.58)} m. The angle was measured approximately, so the distance is also an estimate.`); },
    // 29 table-graph shadow lengths table
    (r) => { const h = ri(r, 8, 120);
      return mk("ch09-height-distance", "table-graph", `30° पर लगभग ${fmt(h * SQ3)} मी`,
        `तालिका: ${h} मी खंभे की परछाई 60° सूर्य कोण पर लगभग ${fmt(h / SQ3)} मी, 45° पर ${h} मी, 30° पर ? मी। तालिका का पैटर्न बताकर खाली जगह भरिए।`,
        `Table: shadow of a ${h} m pole is about ${fmt(h / SQ3)} m at Sun angle 60°, ${h} m at 45°, ? m at 30°. State the pattern in the table and fill the blank.`,
        `परछाई = ${h}/tan θ। 30° पर ${h}/(1/√3) = ${h}√3 ≈ ${fmt(h * SQ3)} मी। कोण घटने पर परछाई बढ़ती है।`,
        `Shadow = ${h}/tan θ. At 30°: ${h}/(1/√3) = ${h}√3 ≈ ${fmt(h * SQ3)} m. As the angle decreases, the shadow grows.`); },
    // 30 statement shadow equal height angle45
    (r) => { const h = ri(r, 5, 135);
      return mk("ch09-height-distance", "statement", `सही है; परछाई ${h} मी`,
        `कथन: "जब परछाई ऊँचाई के बराबर हो, सूर्य का उन्नयन कोण 45° होता है।" ${h} मी ऊँचे खंभे से जाँचिए।`,
        `Statement: "When the shadow equals the height, the Sun's angle of elevation is 45°." Check with a pole ${h} m tall.`,
        `सही है। परछाई = ${h} मी होने पर tan θ = ऊँचाई/परछाई = ${h}/${h} = 1, इसलिए θ = 45°।`,
        `True. When the shadow is ${h} m, tan θ = height/shadow = ${h}/${h} = 1, so θ = 45°.`); },
    // 31 direct cliff boat depression30 distance
    (r) => { const h = ri(r, 15, 210);
      return mk("ch09-height-distance", "direct", `दूरी लगभग ${fmt(h * SQ3)} मी`,
        `${h} मी ऊँची चट्टान के शिखर से नाव का अवनमन कोण 30° है। नाव चट्टान के पाद से कितनी दूर है?`,
        `From the top of a cliff ${h} m high, the angle of depression of a boat is 30°. How far is the boat from the foot of the cliff?`,
        `अवनमन कोण = नाव से उन्नयन कोण = 30°। tan 30° = ${h}/दूरी, दूरी = ${h}√3 ≈ ${fmt(h * SQ3)} मी।`,
        `Angle of depression = angle of elevation from the boat = 30°. tan 30° = ${h}/distance, so distance = ${h}√3 ≈ ${fmt(h * SQ3)} m.`); },
    // 32 reverse height from shadow angle60
    (r) => { const s = ri(r, 5, 105);
      return mk("ch09-height-distance", "reverse", `ऊँचाई लगभग ${fmt(s * SQ3)} मी`,
        `एक खंभे की परछाई ${s} मी है और सूर्य का उन्नयन कोण 60° है। खंभे की ऊँचाई उलटी सोच से निकालिए।`,
        `A pole's shadow is ${s} m and the Sun's angle of elevation is 60°. Working backwards, find the height of the pole.`,
        `tan 60° = ऊँचाई/परछाई = ऊँचाई/${s}, ऊँचाई = ${s} × √3 ≈ ${fmt(s * SQ3)} मी।`,
        `tan 60° = height/shadow = height/${s}, so height = ${s} × √3 ≈ ${fmt(s * SQ3)} m.`); },
    // 33 mistake depression measured from vertical
    (r) => { const h = ri(r, 12, 165); const [nmH, nmE] = nm(r);
      return mk("ch09-height-distance", "mistake", `दूरी लगभग ${fmt(h / SQ3)} मी`,
        `${h} मी ऊँची इमारत से कार का अवनमन कोण 60° है। ${nmH} ने कोण ऊर्ध्वाधर से नापकर दूरी ${fmt(h * SQ3)} मी पाई। गलती बताइए — अवनमन कोण कहाँ से नापा जाता है — और सही दूरी निकालिए।`,
        `From a building ${h} m tall, the angle of depression of a car is 60°. ${nmE} measured the angle from the vertical and got distance ${fmt(h * SQ3)} m. Point out the mistake — from where is the angle of depression measured — and find the correct distance.`,
        `अवनमन कोण क्षैतिज रेखा से नीचे की ओर नापा जाता है, ऊर्ध्वाधर से नहीं। tan 60° = ${h}/दूरी, दूरी = ${h}/√3 ≈ ${fmt(h / SQ3)} मी।`,
        `The angle of depression is measured downwards from the horizontal, not from the vertical. tan 60° = ${h}/distance, so distance = ${h}/√3 ≈ ${fmt(h / SQ3)} m.`); },
    // 34 pattern observer approaching tower angles
    (r) => { const h = ri(r, 12, 126);
      return mk("ch09-height-distance", "pattern", `दूरियाँ लगभग ${fmt(h * SQ3)}, ${h}, ${fmt(h / SQ3)} मी`,
        `${h} मी ऊँची मीनार की ओर बढ़ते प्रेक्षक के उन्नयन कोण क्रम से 30°, 45°, 60° होते हैं। तीनों स्थितियों में मीनार से दूरियाँ निकालकर पैटर्न बताइए।`,
        `An observer walking towards a tower ${h} m tall sees angles of elevation 30°, 45°, 60° in order. Find the distances from the tower in the three positions and state the pattern.`,
        `दूरी = ${h}/tan θ: 30° पर ${h}√3 ≈ ${fmt(h * SQ3)} मी, 45° पर ${h} मी, 60° पर ${h}/√3 ≈ ${fmt(h / SQ3)} मी। कोण बढ़ने पर दूरी घटती जाती है।`,
        `Distance = ${h}/tan θ: at 30°, ${h}√3 ≈ ${fmt(h * SQ3)} m; at 45°, ${h} m; at 60°, ${h}/√3 ≈ ${fmt(h / SQ3)} m. As the angle grows, the distance shrinks.`); },
    // 35 real-life two ships opposite lighthouse
    (r) => { const h = ri(r, 20, 240);
      return mk("ch09-height-distance", "real-life", `जहाज़ों के बीच दूरी लगभग ${fmt(h + h / SQ3)} मी`,
        `${h} मी ऊँचे प्रकाश-स्तंभ के दोनों ओर दो जहाज़ हैं। एक का अवनमन कोण 45°, दूसरे का 60° है। दोनों जहाज़ों के बीच की दूरी निकालिए।`,
        `Two ships are on opposite sides of a lighthouse ${h} m tall. The angles of depression are 45° and 60°. Find the distance between the two ships.`,
        `पहला जहाज़: दूरी = ${h}/tan 45° = ${h} मी। दूसरा: ${h}/tan 60° = ${h}/√3 ≈ ${fmt(h / SQ3)} मी। विपरीत दिशाओं में हैं, इसलिए बीच की दूरी ≈ ${h} + ${fmt(h / SQ3)} = ${fmt(h + h / SQ3)} मी।`,
        `First ship: distance = ${h}/tan 45° = ${h} m. Second: ${h}/tan 60° = ${h}/√3 ≈ ${fmt(h / SQ3)} m. They are on opposite sides, so the distance between them is about ${h} + ${fmt(h / SQ3)} = ${fmt(h + h / SQ3)} m.`); },
    // 36 why-proof height independent of observer eye correction
    (r) => { const d = ri(r, 10, 132), eye = pick(r, [1.5, 1.6, 1.7]);
      return mk("ch09-height-distance", "why-proof", `ऊँचाई लगभग ${fmt(d * SQ3 + eye)} मी`,
        `आँख ${eye} मी ऊँची रखकर ${d} मी दूर से मीनार के शिखर का उन्नयन कोण 60° देखा गया। मीनार की ऊँचाई निकालिए और कारण लिखिए कि आँख की ऊँचाई अंत में क्यों जोड़ी जाती है।`,
        `With eye ${eye} m high, from ${d} m away the angle of elevation of a tower top is 60°. Find the height of the tower and explain why the eye height is added at the end.`,
        `त्रिभुज आँख के स्तर से बनता है: आँख से ऊपर का भाग = ${d} × tan 60° ≈ ${fmt(d * SQ3)} मी। कुल ऊँचाई = ${fmt(d * SQ3)} + ${eye} ≈ ${fmt(d * SQ3 + eye)} मी, क्योंकि त्रिभुज का आधार ज़मीन नहीं, आँख का स्तर है।`,
        `The triangle is formed from eye level: part above the eye = ${d} × tan 60° ≈ ${fmt(d * SQ3)} m. Total height ≈ ${fmt(d * SQ3)} + ${eye} = ${fmt(d * SQ3 + eye)} m, because the base of the triangle is eye level, not the ground.`); },
    // 37 two-concept river width two angles same side
    (r) => { const h = ri(r, 10, 120);
      return mk("ch09-height-distance", "two-concept", `दो बिंदुओं के बीच दूरी लगभग ${fmt(h * SQ3 - h)} मी`,
        `${h} मी ऊँची मीनार के एक ही ओर दो बिंदुओं से शिखर के उन्नयन कोण 30° और 45° हैं। दोनों बिंदुओं के बीच की दूरी निकालिए।`,
        `From two points on the same side of a tower ${h} m tall, the angles of elevation of the top are 30° and 45°. Find the distance between the two points.`,
        `45° वाले बिंदु की दूरी = ${h} मी, 30° वाले की = ${h}√3 ≈ ${fmt(h * SQ3)} मी। बीच की दूरी ≈ ${fmt(h * SQ3)} − ${h} = ${fmt(h * SQ3 - h)} मी।`,
        `Distance of the 45° point is ${h} m; of the 30° point, ${h}√3 ≈ ${fmt(h * SQ3)} m. Distance between them ≈ ${fmt(h * SQ3)} − ${h} = ${fmt(h * SQ3 - h)} m.`); },
    // 38 estimate building height from phone angle approx
    (r) => { const d = ri(r, 15, 195);
      return mk("ch09-height-distance", "estimate", `ऊँचाई लगभग ${d} मी`,
        `फोन से नापा उन्नयन कोण लगभग 45° आया और इमारत से दूरी ${d} मी है। इमारत की ऊँचाई का अंदाज़ा दीजिए और बताइए कि यह ठीक-ठीक क्यों नहीं है।`,
        `A phone measures the angle of elevation as about 45° and the distance from the building is ${d} m. Estimate the height of the building and say why it is not exact.`,
        `ऊँचाई ≈ ${d} × tan 45° = ${d} मी। कोण फोन से लगभग नापा गया है और आँख की ऊँचाई नहीं जोड़ी गई, इसलिए मान अंदाज़ा है।`,
        `Height ≈ ${d} × tan 45° = ${d} m. The angle was measured approximately by phone and eye height was not added, so the value is an estimate.`); },
    // 39 table-graph depression distance table
    (r) => { const h = ri(r, 15, 180);
      return mk("ch09-height-distance", "table-graph", `दूरी लगभग ${fmt(h * SQ3)} मी`,
        `तालिका: ${h} मी ऊँचाई से अवनमन कोण 60° → दूरी लगभग ${fmt(h / SQ3)} मी; 45° → ${h} मी; 30° → ? मी। तालिका से पैटर्न बताकर खाली जगह भरिए।`,
        `Table: from height ${h} m, angle of depression 60° → distance about ${fmt(h / SQ3)} m; 45° → ${h} m; 30° → ? m. State the pattern from the table and fill the blank.`,
        `दूरी = ${h}/tan θ। 30° पर ${h}/(1/√3) = ${h}√3 ≈ ${fmt(h * SQ3)} मी। अवनमन कोण छोटा होने पर वस्तु दूर होती है।`,
        `Distance = ${h}/tan θ. At 30°: ${h}/(1/√3) = ${h}√3 ≈ ${fmt(h * SQ3)} m. A smaller angle of depression means the object is farther.`); },
    // 40 statement angle of elevation max 90
    (r) => { const d = ri(r, 5, 90);
      return mk("ch09-height-distance", "statement", `गलत; कोण 90° से कम रहता है`,
        `कथन: "मीनार के बहुत पास (${d} मी) खड़े होने पर उन्नयन कोण 90° से बड़ा हो सकता है।" सही या गलत? तर्क दीजिए।`,
        `Statement: "Standing very close (${d} m) to a tower, the angle of elevation can exceed 90°." True or false? Give reasoning.`,
        `गलत। उन्नयन कोण क्षैतिज रेखा और दृष्टि रेखा के बीच का कोण है; शिखर हमेशा क्षैतिज से ऊपर और ऊर्ध्वाधर से पहले रहता है, इसलिए कोण 0° और 90° के बीच ही रहता है, पास जाने पर 90° के करीब पहुँचता है पर पार नहीं करता।`,
        `False. The angle of elevation is between the horizontal and the line of sight; the top is always above the horizontal and before the vertical, so the angle stays between 0° and 90°, approaching 90° when very close but never crossing it.`); },
    // 41 direct ladder angle60 foot distance
    (r) => { const s = ri(r, 6, 90);
      return mk("ch09-height-distance", "direct", `निचला सिरा ${fmt(s / 2)} मी दूर, ऊँचाई लगभग ${fmt(s * SQ3 / 2)} मी`,
        `${s} मी लंबी सीढ़ी ज़मीन से 60° कोण बनाती है। सीढ़ी का निचला सिरा दीवार से कितनी दूर है और वह कितनी ऊँचाई तक पहुँचती है?`,
        `A ladder ${s} m long makes a 60° angle with a wall's ground line. How far is its foot from the wall and how high does it reach?`,
        `दूरी = ${s} × cos 60° = ${s} × 1/2 = ${fmt(s / 2)} मी। ऊँचाई = ${s} × sin 60° = ${s}√3/2 ≈ ${fmt(s * SQ3 / 2)} मी।`,
        `Distance = ${s} × cos 60° = ${s} × 1/2 = ${fmt(s / 2)} m. Height = ${s} × sin 60° = ${s}√3/2 ≈ ${fmt(s * SQ3 / 2)} m.`); },
    // 42 reverse string length kite height angle30
    (r) => { const h = ri(r, 12, 180);
      return mk("ch09-height-distance", "reverse", `डोर ${2 * h} मी`,
        `पतंग ${h} मी ऊँचाई पर है और डोर ज़मीन से 30° कोण बनाती है। डोर की लंबाई उलटी सोच से निकालिए।`,
        `A kite is at a height of ${h} m and its string makes a 30° angle with the ground. Working backwards, find the length of the string.`,
        `sin 30° = ऊँचाई/डोर = ${h}/डोर। sin 30° = 1/2, इसलिए डोर = ${h} × 2 = ${2 * h} मी।`,
        `sin 30° = height/string = ${h}/string. Since sin 30° = 1/2, the string is ${h} × 2 = ${2 * h} m.`); },
    // 43 mistake shadow angle swapped 30 vs 60
    (r) => { const h = ri(r, 8, 120); const [nmH, nmE] = nm(r);
      return mk("ch09-height-distance", "mistake", `परछाई लगभग ${fmt(h * SQ3)} मी`,
        `${h} मी ऊँचे खंभे पर सूर्य कोण 30° है। ${nmH} ने परछाई = ${h}/tan 60° = ${fmt(h / SQ3)} मी लिखी। गलती बताइए और सही परछाई निकालिए।`,
        `The Sun angle at a pole ${h} m tall is 30°. ${nmE} wrote shadow = ${h}/tan 60° = ${fmt(h / SQ3)} m. Point out the mistake and find the correct shadow.`,
        `कोण 30° है, 60° नहीं — पूरक कोण ले लिया गया। सही: परछाई = ${h}/tan 30° = ${h}√3 ≈ ${fmt(h * SQ3)} मी। छोटा कोण, लंबी परछाई।`,
        `The angle is 30°, not 60° — the complementary angle was used. Correctly, shadow = ${h}/tan 30° = ${h}√3 ≈ ${fmt(h * SQ3)} m. Small angle, long shadow.`); },
    // 44 pattern height doubling distance angle45
    (r) => { const d = ri(r, 8, 105);
      return mk("ch09-height-distance", "pattern", `ऊँचाई ${2 * d} मी, कोण फिर 45°`,
        `मीनार से ${d} मी दूर से उन्नयन कोण 45° है, इसलिए ऊँचाई ${d} मी है। यदि ऊँचाई और दूरी दोनों दोगुनी कर दी जाएँ तो नया उन्नयन कोण क्या होगा? पैटर्न से बताइए।`,
        `From ${d} m from a tower the angle of elevation is 45°, so the height is ${d} m. If both height and distance are doubled, what is the new angle of elevation? Answer from the pattern.`,
        `नई ऊँचाई ${2 * d} मी, नई दूरी ${2 * d} मी, tan θ = ${2 * d}/${2 * d} = 1, इसलिए θ फिर 45°। अनुपात वही रहने पर कोण नहीं बदलता — समरूप त्रिभुज।`,
        `New height ${2 * d} m, new distance ${2 * d} m, tan θ = ${2 * d}/${2 * d} = 1, so θ is again 45°. If the ratio stays the same, the angle does not change — similar triangles.`); },
    // 45 real-life window top bottom angles
    (r) => { const d = ri(r, 10, 120), win = ri(r, 3, 9);
      return mk("ch09-height-distance", "real-life", `इमारत ${d + win} मी ऊँची`,
        `एक खिड़की ज़मीन से ${win} मी ऊपर है। खिड़की से ${d} मी दूर सामने वाली इमारत के शिखर का उन्नयन कोण 45° है। सामने वाली इमारत की कुल ऊँचाई निकालिए।`,
        `A window is ${win} m above the ground. From the window, the angle of elevation of the top of the opposite building, ${d} m away, is 45°. Find the total height of the opposite building.`,
        `खिड़की के स्तर से ऊपर का भाग = ${d} × tan 45° = ${d} मी। कुल ऊँचाई = ${d} + ${win} = ${d + win} मी।`,
        `Part above window level = ${d} × tan 45° = ${d} m. Total height = ${d} + ${win} = ${d + win} m.`); },
    // 46 why-proof same angle similar triangles heights proportional
    (r) => { const d1 = ri(r, 8, 90), mult = ri(r, 2, 5);
      return mk("ch09-height-distance", "why-proof", `दूसरी ऊँचाई ${d1 * mult} मी`,
        `दो मीनारों का उन्नयन कोण एक ही बिंदु-जैसी स्थिति से 45° है; पहली मीनार से दूरी ${d1} मी और दूसरी से ${d1 * mult} मी है। दूसरी मीनार की ऊँचाई निकालिए और कारण लिखिए कि ऊँचाई दूरी के समानुपाती क्यों है।`,
        `Two towers have angle of elevation 45° from similar positions; distances are ${d1} m and ${d1 * mult} m. Find the height of the second tower and explain why height is proportional to distance.`,
        `45° पर ऊँचाई = दूरी, इसलिए दूसरी ऊँचाई = ${d1 * mult} मी। कारण: कोण बराबर होने से त्रिभुज समरूप हैं, इसलिए ऊँचाई/दूरी = tan 45° स्थिर रहता है।`,
        `At 45°, height = distance, so the second height is ${d1 * mult} m. Reason: equal angles make the triangles similar, so height/distance = tan 45° stays constant.`); },
    // 47 two-concept balloon height + horizontal distance
    (r) => { const s = ri(r, 30, 360);
      return mk("ch09-height-distance", "two-concept", `ऊँचाई लगभग ${fmt(s * SQ3 / 2)} मी, क्षैतिज दूरी ${fmt(s / 2)} मी`,
        `गुब्बारे की रस्सी ${s} मी लंबी है और ज़मीन से 60° कोण बनाती है। गुब्बारे की ऊँचाई और पकड़ने वाले से क्षैतिज दूरी दोनों निकालिए।`,
        `A balloon's rope is ${s} m long and makes a 60° angle with the ground. Find both the height of the balloon and its horizontal distance from the holder.`,
        `ऊँचाई = ${s} × sin 60° ≈ ${fmt(s * SQ3 / 2)} मी। क्षैतिज दूरी = ${s} × cos 60° = ${fmt(s / 2)} मी।`,
        `Height = ${s} × sin 60° ≈ ${fmt(s * SQ3 / 2)} m. Horizontal distance = ${s} × cos 60° = ${fmt(s / 2)} m.`); },
    // 48 estimate tower height from shadow ratio
    (r) => { const s = ri(r, 10, 150);
      return mk("ch09-height-distance", "estimate", `ऊँचाई लगभग ${fmt(s * 0.58)} मी`,
        `मीनार की परछाई ${s} मी नापी गई और सूर्य कोण लगभग 30° है (tan 30° ≈ 0.58)। मीनार की ऊँचाई का अंदाज़ा दीजिए।`,
        `A tower's shadow is measured as ${s} m and the Sun angle is about 30° (tan 30° ≈ 0.58). Estimate the height of the tower.`,
        `ऊँचाई = परछाई × tan 30° ≈ ${s} × 0.58 = ${fmt(s * 0.58)} मी। कोण और परछाई दोनों लगभग हैं, इसलिए उत्तर अंदाज़ा है।`,
        `Height = shadow × tan 30° ≈ ${s} × 0.58 = ${fmt(s * 0.58)} m. Both angle and shadow are approximate, so the answer is an estimate.`); },
    // 49 table-graph angle vs tan height fixed distance
    (r) => { const d = ri(r, 10, 135);
      return mk("ch09-height-distance", "table-graph", `ऊँचाई लगभग ${fmt(d * SQ3)} मी`,
        `तालिका: दूरी ${d} मी स्थिर है; कोण 30° → ऊँचाई लगभग ${fmt(d / SQ3)} मी, 45° → ${d} मी, 60° → ? मी। तालिका पढ़कर खाली जगह भरिए और बताइए कि ऊँचाई कोण के समानुपाती है या नहीं।`,
        `Table: distance is fixed at ${d} m; angle 30° → height about ${fmt(d / SQ3)} m, 45° → ${d} m, 60° → ? m. Reading the table, fill the blank and state whether height is proportional to the angle.`,
        `60° पर ऊँचाई = ${d} × √3 ≈ ${fmt(d * SQ3)} मी। कोण दोगुना (30°→60°) होने पर ऊँचाई तीन गुनी हो गई (${fmt(d / SQ3)} से ${fmt(d * SQ3)}), इसलिए ऊँचाई कोण के समानुपाती नहीं है — tan के समानुपाती है।`,
        `At 60°, height = ${d} × √3 ≈ ${fmt(d * SQ3)} m. Doubling the angle (30°→60°) tripled the height (${fmt(d / SQ3)} to ${fmt(d * SQ3)}), so height is not proportional to the angle — it is proportional to tan.`); },
    // 50 statement nearer point larger angle
    (r) => { const h = ri(r, 10, 132);
      return mk("ch09-height-distance", "statement", `सही है; दूरियाँ ${h} मी और लगभग ${fmt(h * SQ3)} मी`,
        `कथन: "${h} मी ऊँची मीनार के पास वाले बिंदु से उन्नयन कोण बड़ा होता है।" कोण 45° और 30° वाले बिंदुओं की दूरियाँ निकालकर जाँचिए।`,
        `Statement: "From a nearer point to a tower ${h} m tall, the angle of elevation is larger." Check by finding distances of points with angles 45° and 30°.`,
        `सही है। 45° वाले बिंदु की दूरी = ${h} मी, 30° वाले की = ${h}√3 ≈ ${fmt(h * SQ3)} मी। पास वाला बिंदु (${h} मी) बड़ा कोण (45°) देता है।`,
        `True. The 45° point is ${h} m away; the 30° point is ${h}√3 ≈ ${fmt(h * SQ3)} m away. The nearer point (${h} m) gives the larger angle (45°).`); },
    // 51 direct aeroplane height angle30 horizontal
    (r) => { const d = ri(r, 400, 6000);
      return mk("ch09-height-distance", "direct", `ऊँचाई लगभग ${fmt(d / SQ3)} मी`,
        `हवाई जहाज़ का क्षैतिज दूरी प्रेक्षक से ${d} मी है और उन्नयन कोण 30° है। जहाज़ की ऊँचाई निकालिए (√3 ≈ 1.732)।`,
        `An aeroplane's horizontal distance from an observer is ${d} m and the angle of elevation is 30°. Find the height of the plane (√3 ≈ 1.732).`,
        `tan 30° = ऊँचाई/${d}, ऊँचाई = ${d}/√3 ≈ ${fmt(d / SQ3)} मी।`,
        `tan 30° = height/${d}, so height = ${d}/√3 ≈ ${fmt(d / SQ3)} m.`); },
    // 52 reverse distance building angle30 height
    (r) => { const h = ri(r, 12, 198);
      return mk("ch09-height-distance", "reverse", `दूरी लगभग ${fmt(h * SQ3)} मी`,
        `${h} मी ऊँची इमारत का उन्नयन कोण 30° किस दूरी से दिखेगा? उलटी सोच से दूरी निकालिए।`,
        `From what distance will a building ${h} m tall show an angle of elevation of 30°? Working backwards, find the distance.`,
        `tan 30° = ${h}/दूरी, दूरी = ${h}/tan 30° = ${h}√3 ≈ ${fmt(h * SQ3)} मी।`,
        `tan 30° = ${h}/distance, so distance = ${h}/tan 30° = ${h}√3 ≈ ${fmt(h * SQ3)} m.`); },
    // 53 mistake height = distance * sin60 with base
    (r) => { const d = ri(r, 10, 138); const [nmH, nmE] = nm(r);
      return mk("ch09-height-distance", "mistake", `ऊँचाई लगभग ${fmt(d * SQ3)} मी`,
        `मीनार से ${d} मी दूर से उन्नयन कोण 60° है। ${nmH} ने ऊँचाई = ${d} × sin 60° = ${fmt(d * SQ3 / 2)} मी लिखा। गलती बताइए और सही ऊँचाई निकालिए।`,
        `From ${d} m from a tower, the angle of elevation is 60°. ${nmE} wrote height = ${d} × sin 60° = ${fmt(d * SQ3 / 2)} m. Point out the mistake and find the correct height.`,
        `${d} मी आधार है, कर्ण नहीं, इसलिए tan लगेगा: ऊँचाई = ${d} × tan 60° = ${d}√3 ≈ ${fmt(d * SQ3)} मी। sin तब लगता जब तिरछी दूरी (कर्ण) दी हो।`,
        `${d} m is the base, not the hypotenuse, so tan applies: height = ${d} × tan 60° = ${d}√3 ≈ ${fmt(d * SQ3)} m. sin applies when the slant distance (hypotenuse) is given.`); },
    // 54 pattern shadow times of day
    (r) => { const h = ri(r, 7, 105);
      return mk("ch09-height-distance", "pattern", `परछाइयाँ लगभग ${fmt(h * SQ3)}, ${h}, ${fmt(h / SQ3)} मी`,
        `सुबह से दोपहर तक सूर्य कोण 30°, 45°, 60° होता जाता है। ${h} मी खंभे की परछाई तीनों समय निकालकर पैटर्न बताइए।`,
        `From morning to noon the Sun angle goes 30°, 45°, 60°. Find the shadow of a ${h} m pole at the three times and state the pattern.`,
        `परछाई = ${h}/tan θ: 30° पर ${h}√3 ≈ ${fmt(h * SQ3)} मी, 45° पर ${h} मी, 60° पर ${h}/√3 ≈ ${fmt(h / SQ3)} मी। दोपहर की ओर परछाई घटती जाती है।`,
        `Shadow = ${h}/tan θ: at 30°, ${h}√3 ≈ ${fmt(h * SQ3)} m; at 45°, ${h} m; at 60°, ${h}/√3 ≈ ${fmt(h / SQ3)} m. Towards noon the shadow keeps shrinking.`); },
    // 55 real-life hill slope distance along slope
    (r) => { const h = ri(r, 20, 270);
      return mk("ch09-height-distance", "real-life", `ढलान पर दूरी ${2 * h} मी`,
        `एक पहाड़ी ${h} मी ऊँची है और उसकी ढलान ज़मीन से 30° कोण बनाती है। ढलान के साथ-साथ चढ़ने की दूरी कितनी होगी?`,
        `A hill is ${h} m high and its slope makes a 30° angle with the ground. What is the distance to climb along the slope?`,
        `sin 30° = ऊँचाई/ढलान-दूरी = ${h}/दूरी। sin 30° = 1/2, इसलिए ढलान-दूरी = ${2 * h} मी।`,
        `sin 30° = height/slope-distance = ${h}/distance. Since sin 30° = 1/2, the slope distance is ${2 * h} m.`); },
    // 56 why-proof angle of elevation from top of building to pole
    (r) => { const d = ri(r, 10, 120), extra = ri(r, 2, 10);
      return mk("ch09-height-distance", "why-proof", `खंभे की ऊँचाई ${d + extra} मी`,
        `${extra} मी ऊँची छत से ${d} मी दूर खंभे के शिखर का उन्नयन कोण 45° है। खंभे की ऊँचाई निकालिए और बताइए कि त्रिभुज छत के स्तर से क्यों बनता है।`,
        `From a roof ${extra} m high, the angle of elevation of the top of a pole ${d} m away is 45°. Find the height of the pole and state why the triangle is formed from roof level.`,
        `छत के स्तर से ऊपर का भाग = ${d} × tan 45° = ${d} मी। खंभे की ऊँचाई = ${d} + ${extra} = ${d + extra} मी। दृष्टि रेखा छत से शुरू होती है, इसलिए क्षैतिज रेखा छत के स्तर पर खींची जाती है।`,
        `Part above roof level = ${d} × tan 45° = ${d} m. Pole height = ${d} + ${extra} = ${d + extra} m. The line of sight starts at the roof, so the horizontal is drawn at roof level.`); },
    // 57 two-concept cliff height from two depression boats same side
    (r) => { const h = ri(r, 18, 216);
      return mk("ch09-height-distance", "two-concept", `नावों के बीच दूरी लगभग ${fmt(h * SQ3 - h)} मी`,
        `${h} मी ऊँची चट्टान से एक ही दिशा में दो नावों के अवनमन कोण 30° और 45° हैं। नावों के बीच की दूरी निकालिए।`,
        `From a cliff ${h} m high, the angles of depression of two boats in the same direction are 30° and 45°. Find the distance between the boats.`,
        `45° वाली नाव की दूरी = ${h} मी, 30° वाली की = ${h}√3 ≈ ${fmt(h * SQ3)} मी। बीच की दूरी ≈ ${fmt(h * SQ3)} − ${h} = ${fmt(h * SQ3 - h)} मी।`,
        `The 45° boat is ${h} m away; the 30° boat is ${h}√3 ≈ ${fmt(h * SQ3)} m away. Distance between them ≈ ${fmt(h * SQ3)} − ${h} = ${fmt(h * SQ3 - h)} m.`); },
    // 58 estimate height using tan approx 1.73
    (r) => { const d = ri(r, 12, 174);
      return mk("ch09-height-distance", "estimate", `ऊँचाई लगभग ${fmt(d * 1.73)} मी`,
        `मीनार से ${d} मी दूर से उन्नयन कोण 60° है। tan 60° ≈ 1.73 लेकर ऊँचाई का अंदाज़ा दीजिए।`,
        `From ${d} m from a tower, the angle of elevation is 60°. Estimate the height taking tan 60° ≈ 1.73.`,
        `ऊँचाई = ${d} × tan 60° ≈ ${d} × 1.73 = ${fmt(d * 1.73)} मी।`,
        `Height = ${d} × tan 60° ≈ ${d} × 1.73 = ${fmt(d * 1.73)} m.`); },
    // 59 table-graph height vs distance angle30
    (r) => { const d = ri(r, 15, 180);
      return mk("ch09-height-distance", "table-graph", `ऊँचाई लगभग ${fmt(d / SQ3)} मी`,
        `तालिका: कोण 30° पर दूरी 30 मी → ऊँचाई लगभग 17.32 मी; दूरी 60 मी → लगभग 34.64 मी; दूरी ${d} मी → ? तालिका का गुणक बताकर ऊँचाई भरिए।`,
        `Table: at angle 30°, distance 30 m → height about 17.32 m; distance 60 m → about 34.64 m; distance ${d} m → ? State the multiplier in the table and fill in the height.`,
        `गुणक tan 30° = 1/√3 ≈ 0.577 है। ऊँचाई = ${d} × 0.577 ≈ ${fmt(d / SQ3)} मी।`,
        `The multiplier is tan 30° = 1/√3 ≈ 0.577. Height = ${d} × 0.577 ≈ ${fmt(d / SQ3)} m.`); },
    // 60 statement shadow longer than height angle less 45
    (r) => { const h = ri(r, 6, 126);
      return mk("ch09-height-distance", "statement", `सही है; परछाई लगभग ${fmt(h * SQ3)} मी > ${h} मी`,
        `कथन: "सूर्य कोण 45° से छोटा हो तो परछाई ऊँचाई से लंबी होती है।" ${h} मी खंभे और कोण 30° से जाँचिए।`,
        `Statement: "If the Sun angle is less than 45°, the shadow is longer than the height." Check with a pole ${h} m tall and angle 30°.`,
        `सही है। 30° पर परछाई = ${h}/tan 30° = ${h}√3 ≈ ${fmt(h * SQ3)} मी, जो ऊँचाई ${h} मी से लंबी है। tan 30° < 1 होने से भाग देने पर मान बढ़ता है।`,
        `True. At 30°, shadow = ${h}/tan 30° = ${h}√3 ≈ ${fmt(h * SQ3)} m, longer than the height ${h} m. Since tan 30° < 1, dividing by it increases the value.`); },
  ],
  // ================= ch10 Circles (tangents) =================
  ch10: [
    // 1 direct tangent length triple
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-tangent", "direct", `स्पर्श रेखा ${t * k} सेमी`,
        `केंद्र O, त्रिज्या ${rad * k} सेमी वाले वृत्त के बाहर बिंदु P है, OP = ${op * k} सेमी। P से खींची स्पर्श रेखा की लंबाई निकालिए।`,
        `P is outside a circle with centre O and radius ${rad * k} cm, and OP = ${op * k} cm. Find the length of the tangent from P.`,
        `स्पर्श बिंदु A पर OA ⟂ PA, इसलिए PA = √(OP² − OA²) = √(${op * k}² − ${rad * k}²) = ${t * k} सेमी।`,
        `At the point of contact A, OA ⟂ PA, so PA = √(OP² − OA²) = √(${op * k}² − ${rad * k}²) = ${t * k} cm.`); },
    // 2 reverse radius from tangent and OP
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-tangent", "reverse", `त्रिज्या ${rad * k} सेमी`,
        `बाहरी बिंदु P से स्पर्श रेखा की लंबाई ${t * k} सेमी है और OP = ${op * k} सेमी है (O केंद्र)। उलटी सोच से वृत्त की त्रिज्या निकालिए।`,
        `The tangent from an external point P is ${t * k} cm long and OP = ${op * k} cm (O is the centre). Working backwards, find the radius of the circle.`,
        `त्रिज्या² = OP² − स्पर्श² = ${op * k}² − ${t * k}² = ${rad * rad * k * k}, इसलिए त्रिज्या = ${rad * k} सेमी।`,
        `Radius² = OP² − tangent² = ${op * k}² − ${t * k}² = ${rad * rad * k * k}, so the radius is ${rad * k} cm.`); },
    // 3 mistake tangent = OP + r
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18); const [h, e] = nm(r);
      return mk("ch10-tangent", "mistake", `${t * k} सेमी`,
        `त्रिज्या ${rad * k} सेमी और OP = ${op * k} सेमी के लिए ${h} ने स्पर्श रेखा ${(op + rad) * k} सेमी लिखी (OP + त्रिज्या)। गलती समझाइए और सही लंबाई निकालिए।`,
        `For radius ${rad * k} cm and OP = ${op * k} cm, ${e} wrote the tangent as ${(op + rad) * k} cm (OP + radius). Explain the mistake and find the correct length.`,
        `स्पर्श रेखा, त्रिज्या और OP समकोण त्रिभुज बनाते हैं जिसमें OP कर्ण है — लंबाई जोड़कर नहीं, पाइथागोरस से मिलती है: √(${op * k}² − ${rad * k}²) = ${t * k} सेमी।`,
        `The tangent, radius and OP form a right triangle with OP as hypotenuse — the length comes from Pythagoras, not by adding: √(${op * k}² − ${rad * k}²) = ${t * k} cm.`); },
    // 4 pattern tangent triples scaled
    (r) => { const [rad, t, op] = trip(r); const s = ri(r, 5, 14);
      return mk("ch10-tangent", "pattern", `त्रिज्या ${rad * s} सेमी, स्पर्श रेखा ${t * s} सेमी`,
        `तालिका: OP = ${op} सेमी पर त्रिज्या ${rad} और स्पर्श रेखा ${t}; OP = ${2 * op} पर त्रिज्या ${2 * rad} और स्पर्श रेखा ${2 * t}; OP = ${3 * op} पर त्रिज्या ${3 * rad} और स्पर्श रेखा ${3 * t} (सेमी में)। पैटर्न से OP = ${op * s} सेमी के लिए त्रिज्या और स्पर्श रेखा बताइए।`,
        `Table: for OP = ${op} cm, radius ${rad} and tangent ${t}; for OP = ${2 * op}, radius ${2 * rad} and tangent ${2 * t}; for OP = ${3 * op}, radius ${3 * rad} and tangent ${3 * t} (in cm). Using the pattern, give the radius and tangent for OP = ${op * s} cm.`,
        `हर पंक्ति एक ही समकोण त्रिभुज का गुणज है। OP = ${op}×${s}, इसलिए त्रिज्या = ${rad}×${s} = ${rad * s} सेमी और स्पर्श रेखा = ${t}×${s} = ${t * s} सेमी।`,
        `Each row is a multiple of the same right triangle. OP = ${op}×${s}, so radius = ${rad}×${s} = ${rad * s} cm and tangent = ${t}×${s} = ${t * s} cm.`); },
    // 5 real-life two ropes circular tank
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-two-tangents", "real-life", `हर रस्सी ${t * k} मी, कुल ${2 * t * k} मी`,
        `गोल टंकी की त्रिज्या ${rad * k} मी है। केंद्र से ${op * k} मी दूर बिंदु P से टंकी को दोनों ओर छूती दो रस्सियाँ बाँधनी हैं। हर रस्सी की लंबाई और कुल रस्सी निकालिए।`,
        `A circular tank has radius ${rad * k} m. Two ropes are to be tied from a point P, ${op * k} m from the centre, touching the tank on both sides. Find the length of each rope and the total rope.`,
        `हर रस्सी स्पर्श रेखा है: √(${op * k}² − ${rad * k}²) = ${t * k} मी। बाहरी बिंदु से दो स्पर्श रेखाएँ बराबर होती हैं, कुल = 2 × ${t * k} = ${2 * t * k} मी।`,
        `Each rope is a tangent: √(${op * k}² − ${rad * k}²) = ${t * k} m. The two tangents from an external point are equal, so total = 2 × ${t * k} = ${2 * t * k} m.`); },
    // 6 why-proof equal tangents RHS
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-two-tangents", "why-proof", `PA = PB = ${t * k} सेमी`,
        `त्रिज्या ${rad * k} सेमी, OP = ${op * k} सेमी है और P से दो स्पर्श रेखाएँ PA, PB हैं। PA निकालिए और सिद्ध कीजिए कि PB भी उतनी ही है — सर्वांगसमता कसौटी का नाम लिखिए।`,
        `Radius is ${rad * k} cm, OP = ${op * k} cm, and PA, PB are the two tangents from P. Find PA and prove PB is the same — name the congruence criterion.`,
        `PA = √(${op * k}² − ${rad * k}²) = ${t * k} सेमी। △OAP और △OBP में OA = OB, OP उभयनिष्ठ, ∠OAP = ∠OBP = 90°, इसलिए RHS से सर्वांगसम हैं और PB = PA = ${t * k} सेमी।`,
        `PA = √(${op * k}² − ${rad * k}²) = ${t * k} cm. In triangles OAP and OBP, OA = OB, OP is common, and angles OAP = OBP = 90°, so they are congruent by RHS and PB = PA = ${t * k} cm.`); },
    // 7 two-concept angle between tangents + centre angle
    (r) => { const th = 2 * ri(r, 15, 75);
      return mk("ch10-two-tangents", "two-concept", `∠AOB = ${180 - th}°`,
        `बाहरी बिंदु P से दो स्पर्श रेखाओं के बीच का कोण ∠APB = ${th}° है (A, B स्पर्श बिंदु, O केंद्र)। ∠AOB निकालिए।`,
        `The angle between the two tangents from an external point P is angle APB = ${th}° (A, B points of contact, O centre). Find angle AOB.`,
        `चतुर्भुज OAPB में ∠OAP = ∠OBP = 90°, इसलिए ∠AOB = 360° − 90° − 90° − ${th}° = ${180 - th}°। दोनों कोण संपूरक हैं।`,
        `In quadrilateral OAPB, angles OAP = OBP = 90°, so angle AOB = 360° − 90° − 90° − ${th}° = ${180 - th}°. The two angles are supplementary.`); },
    // 8 estimate tangent length between integers
    (r) => { const rad = ri(r, 3, 42); let op = rad + ri(r, 2, 34); if (Number.isInteger(Math.sqrt(op * op - rad * rad))) op += 1; const sq = op * op - rad * rad, lo = Math.floor(Math.sqrt(sq));
      return mk("ch10-tangent", "estimate", `${lo} और ${lo + 1} सेमी के बीच, लगभग ${fmt(Math.sqrt(sq))} सेमी`,
        `त्रिज्या ${rad} सेमी और OP = ${op} सेमी है। स्पर्श रेखा की लंबाई किन दो क्रमागत पूर्णांकों के बीच है? वर्गों से जाँचकर अंदाज़ा दीजिए।`,
        `Radius is ${rad} cm and OP = ${op} cm. Between which two consecutive integers does the tangent length lie? Estimate it, checking with squares.`,
        `स्पर्श² = ${op}² − ${rad}² = ${sq}। ${lo}² = ${lo * lo} < ${sq} < ${(lo + 1) * (lo + 1)} = ${lo + 1}², इसलिए लंबाई ${lo} और ${lo + 1} सेमी के बीच है, लगभग ${fmt(Math.sqrt(sq))} सेमी।`,
        `Tangent² = ${op}² − ${rad}² = ${sq}. Since ${lo}² = ${lo * lo} < ${sq} < ${(lo + 1) * (lo + 1)} = ${lo + 1}², the length lies between ${lo} and ${lo + 1} cm, about ${fmt(Math.sqrt(sq))} cm.`); },
    // 9 table-graph OP radius tangent table
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 2, 20);
      return mk("ch10-tangent", "table-graph", `स्पर्श रेखा ${t * k} सेमी`,
        `तालिका पढ़िए: त्रिज्या ${rad * k} सेमी, OP = ${op * k} सेमी, स्पर्श रेखा = ? तालिका की खाली जगह भरिए और इस्तेमाल हुआ संबंध लिखिए।`,
        `Read the table: radius ${rad * k} cm, OP = ${op * k} cm, tangent = ? Fill the blank in the table and write the relation used.`,
        `स्पर्श² + त्रिज्या² = OP², इसलिए स्पर्श = √(${op * k}² − ${rad * k}²) = ${t * k} सेमी।`,
        `Tangent² + radius² = OP², so tangent = √(${op * k}² − ${rad * k}²) = ${t * k} cm.`); },
    // 10 statement number of tangents by position
    (r) => { const rad = ri(r, 6, 85);
      return mk("ch10-tangent", "statement", `0, 1, 2 स्पर्श रेखाएँ`,
        `त्रिज्या ${rad} सेमी के वृत्त के लिए P केंद्र से ${rad - 3} सेमी, Q केंद्र से ${rad} सेमी और R केंद्र से ${rad + 4} सेमी दूर है। कथन: "हर बिंदु से दो स्पर्श रेखाएँ खींची जा सकती हैं।" सही या गलत? हर बिंदु से संख्या तर्क सहित लिखिए।`,
        `For a circle of radius ${rad} cm, P is ${rad - 3} cm from the centre, Q is ${rad} cm, and R is ${rad + 4} cm. Statement: "Two tangents can be drawn from every point." True or false? Give the number from each point with reasoning.`,
        `गलत। P अंदर है (${rad - 3} < ${rad}) इसलिए 0; Q वृत्त पर है इसलिए ठीक 1; R बाहर है (${rad + 4} > ${rad}) इसलिए 2 स्पर्श रेखाएँ।`,
        `False. P is inside (${rad - 3} < ${rad}), so 0; Q is on the circle, so exactly 1; R is outside (${rad + 4} > ${rad}), so 2 tangents.`); },
    // 11 direct angle tangent radius
    (r) => { const ang = ri(r, 12, 78);
      return mk("ch10-tangent", "direct", `∠OAB = ${90 - ang}°`,
        `A पर स्पर्श रेखा और जीवा AB के बीच का कोण ${ang}° है (O केंद्र)। ∠OAB निकालिए।`,
        `The angle between the tangent at A and chord AB is ${ang}° (O is the centre). Find angle OAB.`,
        `त्रिज्या OA स्पर्श रेखा पर लंब है, इसलिए स्पर्श रेखा के साथ कुल 90° में से ${ang}° जीवा की ओर है। ∠OAB = 90° − ${ang}° = ${90 - ang}°।`,
        `Radius OA is perpendicular to the tangent, so of the total 90° with the tangent, ${ang}° is towards the chord. Angle OAB = 90° − ${ang}° = ${90 - ang}°.`); },
    // 12 reverse OP from radius tangent
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-tangent", "reverse", `OP = ${op * k} सेमी`,
        `वृत्त की त्रिज्या ${rad * k} सेमी है और बाहरी बिंदु P से स्पर्श रेखा ${t * k} सेमी लंबी है। केंद्र O से P की दूरी OP निकालिए।`,
        `A circle has radius ${rad * k} cm and the tangent from an external point P is ${t * k} cm long. Find OP, the distance from centre O to P.`,
        `OP कर्ण है: OP = √(त्रिज्या² + स्पर्श²) = √(${rad * k}² + ${t * k}²) = ${op * k} सेमी।`,
        `OP is the hypotenuse: OP = √(radius² + tangent²) = √(${rad * k}² + ${t * k}²) = ${op * k} cm.`); },
    // 13 mistake tangent length OP - r
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18); const [h, e] = nm(r);
      return mk("ch10-tangent", "mistake", `${t * k} सेमी`,
        `त्रिज्या ${rad * k} सेमी, OP = ${op * k} सेमी के लिए ${h} ने स्पर्श रेखा OP − त्रिज्या = ${(op - rad) * k} सेमी लिखी। गलती बताइए और सही लंबाई निकालिए।`,
        `For radius ${rad * k} cm and OP = ${op * k} cm, ${e} wrote the tangent as OP − radius = ${(op - rad) * k} cm. Point out the mistake and find the correct length.`,
        `लंबाइयाँ सीधे घटती नहीं हैं — वर्ग घटते हैं: स्पर्श = √(OP² − त्रिज्या²) = √(${op * k}² − ${rad * k}²) = ${t * k} सेमी।`,
        `Lengths do not subtract directly — squares do: tangent = √(OP² − radius²) = √(${op * k}² − ${rad * k}²) = ${t * k} cm.`); },
    // 14 pattern angle between tangents vs OP/r
    (r) => { const rad = ri(r, 4, 65);
      return mk("ch10-two-tangents", "pattern", `∠APB = 60°`,
        `पैटर्न: OP = त्रिज्या का दोगुना हो तो ∠APO = 30° मिलता है (sin 30° = त्रिज्या/OP = 1/2)। त्रिज्या ${rad} सेमी और OP = ${2 * rad} सेमी के लिए दोनों स्पर्श रेखाओं के बीच का कोण ∠APB निकालिए।`,
        `Pattern: when OP is twice the radius, angle APO = 30° (sin 30° = radius/OP = 1/2). For radius ${rad} cm and OP = ${2 * rad} cm, find the angle APB between the two tangents.`,
        `OP कोण APB को समद्विभाजित करता है: ∠APB = 2 × ∠APO = 2 × 30° = 60°।`,
        `OP bisects angle APB: angle APB = 2 × angle APO = 2 × 30° = 60°.`); },
    // 15 real-life belt around pulley tangent approx
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-two-tangents", "real-life", `दोनों सीधे भाग कुल ${2 * t * k} सेमी`,
        `एक गोल पुली (त्रिज्या ${rad * k} सेमी) के केंद्र से ${op * k} सेमी दूर बिंदु से दो सीधी पट्टियाँ पुली को छूती हुई जाती हैं। दोनों सीधे भागों की कुल लंबाई निकालिए।`,
        `Two straight belt parts go from a point ${op * k} cm from the centre of a round pulley (radius ${rad * k} cm), touching the pulley. Find the total length of the two straight parts.`,
        `हर सीधा भाग स्पर्श रेखा है: √(${op * k}² − ${rad * k}²) = ${t * k} सेमी। दोनों बराबर हैं, कुल = ${2 * t * k} सेमी।`,
        `Each straight part is a tangent: √(${op * k}² − ${rad * k}²) = ${t * k} cm. Both are equal, total = ${2 * t * k} cm.`); },
    // 16 why-proof radius perpendicular to tangent
    (r) => { const rad = ri(r, 5, 20), extra = ri(r, 2, 9);
      return mk("ch10-tangent", "why-proof", `दूरी ${rad} सेमी, सबसे छोटी`,
        `त्रिज्या ${rad} सेमी के वृत्त के स्पर्श बिंदु A पर स्पर्श रेखा है। स्पर्श रेखा पर A से ${extra} सेमी दूर बिंदु Q की केंद्र O से दूरी के बारे में क्या कह सकते हैं? कारण लिखिए कि OA स्पर्श रेखा पर लंब क्यों है।`,
        `There is a tangent at point A of a circle of radius ${rad} cm. What can be said about the distance from centre O to a point Q on the tangent, ${extra} cm from A? Explain why OA is perpendicular to the tangent.`,
        `OQ = √(OA² + AQ²) = √(${rad * rad} + ${extra * extra}) ≈ ${fmt(Math.sqrt(rad * rad + extra * extra))} सेमी, जो त्रिज्या ${rad} सेमी से बड़ी है। A स्पर्श रेखा का केंद्र से सबसे पास बिंदु है (बाकी सब वृत्त के बाहर हैं), और सबसे छोटी दूरी लंब होती है — इसलिए OA ⟂ स्पर्श रेखा।`,
        `OQ = √(OA² + AQ²) = √(${rad * rad} + ${extra * extra}) ≈ ${fmt(Math.sqrt(rad * rad + extra * extra))} cm, greater than the radius ${rad} cm. A is the closest point of the tangent to the centre (all others lie outside the circle), and the shortest distance is the perpendicular — hence OA is perpendicular to the tangent.`); },
    // 17 two-concept chord of contact length
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-two-tangents", "two-concept", `जीवा AB = ${fmt(2 * rad * t * k / op)} सेमी`,
        `त्रिज्या ${rad * k} सेमी, OP = ${op * k} सेमी है, P से स्पर्श रेखाएँ PA, PB हैं (लंबाई ${t * k} सेमी)। स्पर्श बिंदुओं को जोड़ने वाली जीवा AB की लंबाई निकालिए। संकेत: चतुर्भुज OAPB का क्षेत्रफल दो तरह से लिखिए।`,
        `Radius is ${rad * k} cm, OP = ${op * k} cm, and PA, PB are tangents from P (length ${t * k} cm). Find the length of chord AB joining the points of contact. Hint: write the area of quadrilateral OAPB in two ways.`,
        `क्षेत्रफल OAPB = 2 × ½ × ${rad * k} × ${t * k} = ${rad * t * k * k}। दूसरी तरह = ½ × OP × AB = ½ × ${op * k} × AB। बराबर रखने पर AB = ${2 * rad * t * k}/${op} = ${fmt(2 * rad * t * k / op)} सेमी।`,
        `Area of OAPB = 2 × ½ × ${rad * k} × ${t * k} = ${rad * t * k * k}. Also it equals ½ × OP × AB = ½ × ${op * k} × AB. Equating, AB = ${2 * rad * t * k}/${op} = ${fmt(2 * rad * t * k / op)} cm.`); },
    // 18 estimate tangent approx OP large
    (r) => { const rad = ri(r, 3, 9), op = ri(r, 25, 60); const t = Math.sqrt(op * op - rad * rad);
      return mk("ch10-tangent", "estimate", `लगभग ${fmt(t)} सेमी, OP से थोड़ी छोटी`,
        `त्रिज्या ${rad} सेमी और OP = ${op} सेमी है। स्पर्श रेखा की लंबाई का अंदाज़ा दीजिए और बताइए कि यह OP से कितनी छोटी है।`,
        `Radius is ${rad} cm and OP = ${op} cm. Estimate the tangent length and state how much shorter it is than OP.`,
        `स्पर्श = √(${op}² − ${rad}²) = √${op * op - rad * rad} ≈ ${fmt(t)} सेमी। OP से अंतर लगभग ${fmt(op - t)} सेमी है — त्रिज्या छोटी होने से स्पर्श रेखा OP के बहुत पास है।`,
        `Tangent = √(${op}² − ${rad}²) = √${op * op - rad * rad} ≈ ${fmt(t)} cm. The difference from OP is about ${fmt(op - t)} cm — with a small radius the tangent is very close to OP.`); },
    // 19 table-graph angles OAPB table
    (r) => { const th = 2 * ri(r, 20, 80);
      return mk("ch10-two-tangents", "table-graph", `∠AOB = ${180 - th}°`,
        `तालिका: ∠APB = 40° → ∠AOB = 140°; ∠APB = 90° → ∠AOB = 90°; ∠APB = ${th}° → ∠AOB = ? तालिका का पैटर्न बताकर खाली जगह भरिए।`,
        `Table: angle APB = 40° → angle AOB = 140°; angle APB = 90° → angle AOB = 90°; angle APB = ${th}° → angle AOB = ? State the pattern in the table and fill the blank.`,
        `दोनों कोणों का योग हमेशा 180° है (संपूरक)। ∠AOB = 180° − ${th}° = ${180 - th}°।`,
        `The two angles always sum to 180° (supplementary). Angle AOB = 180° − ${th}° = ${180 - th}°.`); },
    // 20 statement tangent meets circle once
    (r) => { const rad = ri(r, 4, 18), len = ri(r, 20, 80);
      return mk("ch10-tangent", "statement", `गलत; ठीक एक बिंदु`,
        `कथन: "त्रिज्या ${rad} सेमी के वृत्त की स्पर्श रेखा ${len} सेमी लंबी खींची जाए तो वह वृत्त को दो बिंदुओं पर काट सकती है।" सही या गलत? तर्क दीजिए।`,
        `Statement: "If a tangent to a circle of radius ${rad} cm is drawn ${len} cm long, it can cut the circle at two points." True or false? Give reasoning.`,
        `गलत। स्पर्श रेखा वृत्त को ठीक एक बिंदु पर छूती है, कितनी भी लंबी खींची जाए। दो बिंदुओं पर काटने वाली रेखा छेदक कहलाती है, स्पर्श रेखा नहीं।`,
        `False. A tangent touches the circle at exactly one point, however long it is drawn. A line cutting at two points is a secant, not a tangent.`); },
    // 21 direct sin APO ratio
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-two-tangents", "direct", `sin(∠APO) = ${frac(rad, op)}, cos(∠APO) = ${frac(t, op)}`,
        `त्रिज्या ${rad * k} सेमी, OP = ${op * k} सेमी है, A स्पर्श बिंदु है। ∠APO के लिए sin और cos के मान अनुपात में लिखिए।`,
        `Radius is ${rad * k} cm, OP = ${op * k} cm, and A is the point of contact. Write sin and cos of angle APO as ratios.`,
        `समकोण △OAP में sin(∠APO) = OA/OP = ${rad * k}/${op * k} = ${frac(rad, op)}; cos(∠APO) = PA/OP = ${t * k}/${op * k} = ${frac(t, op)}।`,
        `In right triangle OAP, sin(angle APO) = OA/OP = ${rad * k}/${op * k} = ${frac(rad, op)}; cos(angle APO) = PA/OP = ${t * k}/${op * k} = ${frac(t, op)}.`); },
    // 22 reverse angle APB from centre angle
    (r) => { const cen = ri(r, 55, 165);
      return mk("ch10-two-tangents", "reverse", `∠APB = ${180 - cen}°`,
        `दो स्पर्श रेखाओं के स्पर्श बिंदुओं A, B के लिए ∠AOB = ${cen}° है (O केंद्र, P बाहरी बिंदु)। उलटी सोच से ∠APB निकालिए।`,
        `For points of contact A, B of two tangents, angle AOB = ${cen}° (O centre, P external point). Working backwards, find angle APB.`,
        `∠APB + ∠AOB = 180°, इसलिए ∠APB = 180° − ${cen}° = ${180 - cen}°।`,
        `Angle APB + angle AOB = 180°, so angle APB = 180° − ${cen}° = ${180 - cen}°.`); },
    // 23 mistake equal tangents from different points
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18); const [h, e] = nm(r);
      return mk("ch10-two-tangents", "mistake", `गलत; बराबरी एक ही बिंदु से होती है`,
        `${h} कहता है: "वृत्त की सभी स्पर्श रेखाएँ बराबर लंबी होती हैं।" त्रिज्या ${rad * k} सेमी, OP = ${op * k} सेमी पर स्पर्श रेखा ${t * k} सेमी है; यदि P और दूर चला जाए तो क्या होगा? कथन की गलती समझाइए।`,
        `${e} says: "All tangents to a circle have equal length." With radius ${rad * k} cm and OP = ${op * k} cm the tangent is ${t * k} cm; what happens if P moves farther away? Explain the mistake in the statement.`,
        `बराबरी केवल एक ही बाहरी बिंदु से खींची दो स्पर्श रेखाओं में होती है। P दूर जाने पर OP बढ़ता है और स्पर्श रेखा √(OP² − त्रिज्या²) भी बढ़ती है, इसलिए अलग-अलग बिंदुओं से लंबाइयाँ अलग होती हैं।`,
        `Equality holds only for the two tangents from the same external point. If P moves farther, OP grows and the tangent √(OP² − radius²) also grows, so lengths from different points differ.`); },
    // 24 pattern circumscribed triangle tangent lengths
    (r) => { const x = ri(r, 2, 12), y = ri(r, 3, 14), z = ri(r, 4, 16);
      return mk("ch10-two-tangents", "pattern", `परिमाप ${2 * (x + y + z)} सेमी`,
        `वृत्त के परिगत त्रिभुज में तीनों शीर्षों से स्पर्श लंबाइयाँ ${x}, ${y}, ${z} सेमी हैं। त्रिभुज का परिमाप निकालिए और पैटर्न बताइए कि परिमाप इन तीनों के योग का दोगुना क्यों है।`,
        `In a triangle circumscribed about a circle, the tangent lengths from the three vertices are ${x}, ${y}, ${z} cm. Find the perimeter of the triangle and explain the pattern why the perimeter is twice the sum of these three.`,
        `हर भुजा दो स्पर्श लंबाइयों का योग है: ${x + y}, ${y + z}, ${z + x} सेमी। परिमाप = 2(${x} + ${y} + ${z}) = ${2 * (x + y + z)} सेमी, क्योंकि हर स्पर्श लंबाई दो भुजाओं में आती है।`,
        `Each side is the sum of two tangent lengths: ${x + y}, ${y + z}, ${z + x} cm. Perimeter = 2(${x} + ${y} + ${z}) = ${2 * (x + y + z)} cm, because each tangent length appears in two sides.`); },
    // 25 real-life circumscribed quadrilateral fence
    (r) => { const a = ri(r, 6, 18), c = ri(r, 7, 22); const b = ri(r, 5, a + c - 3);
      return mk("ch10-two-tangents", "real-life", `चौथी भुजा ${a + c - b} सेमी`,
        `एक गोल तालाब के चारों ओर चतुर्भुजाकार बाड़ इस तरह है कि चारों भुजाएँ तालाब को स्पर्श करती हैं। तीन भुजाएँ क्रम से ${a}, ${b}, ${c} सेमी (इकाई मानें) हैं। चौथी भुजा निकालिए।`,
        `A quadrilateral fence around a circular pond is such that all four sides touch the pond. Three sides in order are ${a}, ${b}, ${c} units. Find the fourth side.`,
        `परिगत चतुर्भुज में सम्मुख भुजाओं के योग बराबर होते हैं: ${a} + ${c} = ${b} + चौथी भुजा। चौथी भुजा = ${a} + ${c} − ${b} = ${a + c - b} इकाई।`,
        `In a circumscribed quadrilateral, sums of opposite sides are equal: ${a} + ${c} = ${b} + fourth side. Fourth side = ${a} + ${c} − ${b} = ${a + c - b} units.`); },
    // 26 why-proof OP bisects angle APB
    (r) => { const th = 2 * ri(r, 18, 80);
      return mk("ch10-two-tangents", "why-proof", `∠APO = ${th / 2}°`,
        `∠APB = ${th}° है (P बाहरी बिंदु, A, B स्पर्श बिंदु, O केंद्र)। ∠APO निकालिए और कारण लिखिए कि OP कोण APB को समद्विभाजित क्यों करता है।`,
        `Angle APB = ${th}° (P external point, A, B points of contact, O centre). Find angle APO and explain why OP bisects angle APB.`,
        `△OAP ≅ △OBP (RHS), इसलिए संगत कोण ∠APO = ∠BPO बराबर हैं। अतः ∠APO = ${th}°/2 = ${th / 2}°।`,
        `Triangles OAP and OBP are congruent (RHS), so corresponding angles APO and BPO are equal. Hence angle APO = ${th}°/2 = ${th / 2}°.`); },
    // 27 two-concept perimeter quadrilateral OAPB
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-two-tangents", "two-concept", `परिमाप ${2 * (rad + t) * k} सेमी`,
        `त्रिज्या ${rad * k} सेमी, OP = ${op * k} सेमी है और PA, PB स्पर्श रेखाएँ हैं। चतुर्भुज OAPB का परिमाप निकालिए।`,
        `Radius is ${rad * k} cm, OP = ${op * k} cm, and PA, PB are tangents. Find the perimeter of quadrilateral OAPB.`,
        `PA = PB = √(${op * k}² − ${rad * k}²) = ${t * k} सेमी। परिमाप = OA + AP + PB + BO = ${rad * k} + ${t * k} + ${t * k} + ${rad * k} = ${2 * (rad + t) * k} सेमी।`,
        `PA = PB = √(${op * k}² − ${rad * k}²) = ${t * k} cm. Perimeter = OA + AP + PB + BO = ${rad * k} + ${t * k} + ${t * k} + ${rad * k} = ${2 * (rad + t) * k} cm.`); },
    // 28 estimate OP approx tangent given radius small
    (r) => { const rad = ri(r, 2, 8), t = ri(r, 20, 55); const op = Math.sqrt(rad * rad + t * t);
      return mk("ch10-tangent", "estimate", `OP लगभग ${fmt(op)} सेमी`,
        `त्रिज्या ${rad} सेमी और स्पर्श रेखा ${t} सेमी है। OP का अंदाज़ा दीजिए और बताइए कि यह स्पर्श रेखा से कितना बड़ा है।`,
        `Radius is ${rad} cm and the tangent is ${t} cm. Estimate OP and state how much bigger it is than the tangent.`,
        `OP = √(${rad}² + ${t}²) = √${rad * rad + t * t} ≈ ${fmt(op)} सेमी, स्पर्श रेखा से लगभग ${fmt(op - t)} सेमी बड़ा — कर्ण हमेशा सबसे बड़ी भुजा होता है।`,
        `OP = √(${rad}² + ${t}²) = √${rad * rad + t * t} ≈ ${fmt(op)} cm, about ${fmt(op - t)} cm bigger than the tangent — the hypotenuse is always the longest side.`); },
    // 29 table-graph tangent lengths circumscribed triangle sides
    (r) => { const x = ri(r, 2, 11), y = ri(r, 3, 13), z = ri(r, 4, 15);
      return mk("ch10-two-tangents", "table-graph", `भुजाएँ ${x + y}, ${y + z}, ${z + x} सेमी`,
        `तालिका: परिगत त्रिभुज के शीर्षों से स्पर्श लंबाइयाँ ${x}, ${y}, ${z} सेमी हैं। तालिका से त्रिभुज की तीनों भुजाएँ भरिए।`,
        `Table: tangent lengths from the vertices of a circumscribed triangle are ${x}, ${y}, ${z} cm. From the table, fill in the three sides of the triangle.`,
        `हर भुजा उसके दो सिरों की स्पर्श लंबाइयों का योग है: ${x}+${y} = ${x + y}, ${y}+${z} = ${y + z}, ${z}+${x} = ${z + x} सेमी।`,
        `Each side is the sum of the tangent lengths at its two ends: ${x}+${y} = ${x + y}, ${y}+${z} = ${y + z}, ${z}+${x} = ${z + x} cm.`); },
    // 30 statement parallel tangents diameter
    (r) => { const rad = ri(r, 4, 95);
      return mk("ch10-tangent", "statement", `सही है; दूरी ${2 * rad} सेमी`,
        `त्रिज्या ${rad} सेमी के वृत्त की दो समांतर स्पर्श रेखाओं के बीच की दूरी के बारे में कथन है: "यह व्यास के बराबर होती है।" सही या गलत? दूरी निकालकर तर्क दीजिए।`,
        `About the distance between two parallel tangents to a circle of radius ${rad} cm, the statement is: "It equals the diameter." True or false? Find the distance and give reasoning.`,
        `सही है। समांतर स्पर्श रेखाएँ व्यास के दो सिरों पर होती हैं, इसलिए उनके बीच की दूरी = 2 × त्रिज्या = ${2 * rad} सेमी।`,
        `True. Parallel tangents touch at the two ends of a diameter, so the distance between them is 2 × radius = ${2 * rad} cm.`); },
    // 31 direct tangent at endpoints diameter angle
    (r) => { const rad = ri(r, 4, 99);
      return mk("ch10-tangent", "direct", `दोनों स्पर्श रेखाएँ समांतर, दूरी ${2 * rad} सेमी`,
        `त्रिज्या ${rad} सेमी के वृत्त के व्यास के दोनों सिरों पर स्पर्श रेखाएँ खींची गईं। उनके बीच का संबंध और दूरी बताइए।`,
        `Tangents are drawn at the two ends of a diameter of a circle of radius ${rad} cm. State the relation between them and the distance between them.`,
        `दोनों स्पर्श रेखाएँ व्यास पर लंब हैं, इसलिए आपस में समांतर हैं। उनके बीच की दूरी व्यास = 2 × ${rad} = ${2 * rad} सेमी है।`,
        `Both tangents are perpendicular to the diameter, so they are parallel to each other. The distance between them is the diameter, 2 × ${rad} = ${2 * rad} cm.`); },
    // 32 reverse tangent segment from triangle sides
    (r) => { const x = ri(r, 2, 12), y = ri(r, 3, 14), z = ri(r, 4, 16);
      return mk("ch10-two-tangents", "reverse", `स्पर्श लंबाइयाँ ${x}, ${y}, ${z} सेमी`,
        `वृत्त के परिगत त्रिभुज की भुजाएँ ${x + y}, ${y + z}, ${z + x} सेमी हैं। उलटी सोच से तीनों शीर्षों से स्पर्श लंबाइयाँ निकालिए।`,
        `A triangle circumscribed about a circle has sides ${x + y}, ${y + z}, ${z + x} cm. Working backwards, find the tangent lengths from the three vertices.`,
        `स्पर्श लंबाइयों को p, q, s मानें: p+q = ${x + y}, q+s = ${y + z}, s+p = ${z + x}। जोड़ने पर p+q+s = ${x + y + z}। घटाने से p = ${x}, q = ${y}, s = ${z} सेमी।`,
        `Let the tangent lengths be p, q, s: p+q = ${x + y}, q+s = ${y + z}, s+p = ${z + x}. Adding, p+q+s = ${x + y + z}. Subtracting gives p = ${x}, q = ${y}, s = ${z} cm.`); },
    // 33 mistake angle between tangents = centre angle
    (r) => { const th = ri(r, 35, 145); const [h, e] = nm(r);
      return mk("ch10-two-tangents", "mistake", `∠AOB = ${180 - th}°`,
        `∠APB = ${th}° है। ${h} ने ∠AOB भी ${th}° लिख दिया। गलती बताइए और सही ∠AOB निकालिए।`,
        `Angle APB = ${th}°. ${e} wrote angle AOB also as ${th}°. Point out the mistake and find the correct angle AOB.`,
        `दोनों कोण बराबर नहीं, संपूरक होते हैं: ∠AOB = 180° − ∠APB = 180° − ${th}° = ${180 - th}°, क्योंकि चतुर्भुज OAPB के दो कोण 90°-90° हैं।`,
        `The two angles are not equal, they are supplementary: angle AOB = 180° − angle APB = 180° − ${th}° = ${180 - th}°, because two angles of quadrilateral OAPB are 90° each.`); },
    // 34 pattern OP doubling tangent growth
    (r) => { const rad = ri(r, 3, 48), op = rad * 2;
      return mk("ch10-tangent", "pattern", `स्पर्श रेखा लगभग ${fmt(Math.sqrt(op * op - rad * rad))} सेमी`,
        `त्रिज्या ${rad} सेमी स्थिर है। OP = ${rad} सेमी (वृत्त पर) तो स्पर्श रेखा 0; OP = ${op} सेमी हो तो स्पर्श रेखा कितनी होगी? पैटर्न बताइए कि P दूर जाने पर स्पर्श रेखा कैसे बदलती है।`,
        `Radius is fixed at ${rad} cm. When OP = ${rad} cm (on the circle) the tangent is 0; when OP = ${op} cm, what is the tangent? State the pattern of how the tangent changes as P moves away.`,
        `स्पर्श = √(OP² − त्रिज्या²) = √(${op}² − ${rad}²) = √${op * op - rad * rad} ≈ ${fmt(Math.sqrt(op * op - rad * rad))} सेमी। P दूर जाने पर OP बढ़ता है, इसलिए स्पर्श रेखा भी बढ़ती जाती है।`,
        `Tangent = √(OP² − radius²) = √(${op}² − ${rad}²) = √${op * op - rad * rad} ≈ ${fmt(Math.sqrt(op * op - rad * rad))} cm. As P moves away, OP grows, so the tangent also keeps growing.`); },
    // 35 real-life string around circular disc tangent point
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-tangent", "real-life", `सीधा भाग ${t * k} सेमी`,
        `गोल डिस्क की त्रिज्या ${rad * k} सेमी है। केंद्र से ${op * k} सेमी दूर कील से डिस्क को छूती हुई डोरी का सीधा भाग कितना लंबा है?`,
        `A circular disc has radius ${rad * k} cm. From a nail ${op * k} cm from the centre, how long is the straight part of a string touching the disc?`,
        `सीधा भाग स्पर्श रेखा है: √(${op * k}² − ${rad * k}²) = ${t * k} सेमी।`,
        `The straight part is a tangent: √(${op * k}² − ${rad * k}²) = ${t * k} cm.`); },
    // 36 why-proof tangent length positive condition OP>r
    (r) => { const rad = ri(r, 6, 18), diff = ri(r, 2, 7);
      return mk("ch10-tangent", "why-proof", `कोई स्पर्श रेखा नहीं; OP > त्रिज्या ज़रूरी है`,
        `त्रिज्या ${rad} सेमी के वृत्त के केंद्र से बिंदु P की दूरी ${rad - diff} सेमी है। P से स्पर्श रेखा क्यों नहीं खींची जा सकती? सूत्र √(OP² − त्रिज्या²) से भी समझाइए।`,
        `Point P is ${rad - diff} cm from the centre of a circle of radius ${rad} cm. Why can no tangent be drawn from P? Explain also using the formula √(OP² − radius²).`,
        `P वृत्त के अंदर है (${rad - diff} < ${rad}), अंदर के बिंदु से हर रेखा वृत्त को दो बिंदुओं पर काटती है, छूती नहीं। सूत्र में OP² − त्रिज्या² = ${(rad - diff) * (rad - diff)} − ${rad * rad} ऋणात्मक आता है, जिसका वर्गमूल वास्तविक नहीं है — स्पर्श रेखा के लिए OP > त्रिज्या ज़रूरी है।`,
        `P is inside the circle (${rad - diff} < ${rad}); every line from an interior point cuts the circle at two points, it does not touch. In the formula, OP² − radius² = ${(rad - diff) * (rad - diff)} − ${rad * rad} is negative, with no real square root — a tangent needs OP > radius.`); },
    // 37 two-concept area quadrilateral OAPB
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-two-tangents", "two-concept", `क्षेत्रफल ${rad * t * k * k} सेमी²`,
        `त्रिज्या ${rad * k} सेमी, OP = ${op * k} सेमी है, PA और PB स्पर्श रेखाएँ हैं। चतुर्भुज OAPB का क्षेत्रफल निकालिए।`,
        `Radius is ${rad * k} cm, OP = ${op * k} cm, and PA, PB are tangents. Find the area of quadrilateral OAPB.`,
        `PA = ${t * k} सेमी। चतुर्भुज दो सर्वांगसम समकोण त्रिभुजों से बना है: क्षेत्रफल = 2 × ½ × OA × PA = ${rad * k} × ${t * k} = ${rad * t * k * k} सेमी²।`,
        `PA = ${t * k} cm. The quadrilateral is made of two congruent right triangles: area = 2 × ½ × OA × PA = ${rad * k} × ${t * k} = ${rad * t * k * k} cm².`); },
    // 38 estimate angle APO approx sin
    (r) => { const rad = ri(r, 4, 65), op = rad * 2;
      return mk("ch10-two-tangents", "estimate", `∠APO = 30°, ∠APB = 60°`,
        `त्रिज्या ${rad} सेमी और OP = ${op} सेमी है। sin(∠APO) निकालकर कोण का अंदाज़ा लगाइए और दोनों स्पर्श रेखाओं के बीच का कोण बताइए।`,
        `Radius is ${rad} cm and OP = ${op} cm. Find sin(angle APO), estimate the angle, and give the angle between the two tangents.`,
        `sin(∠APO) = त्रिज्या/OP = ${rad}/${op} = 1/2, इसलिए ∠APO = 30°। ∠APB = 2 × 30° = 60°।`,
        `sin(angle APO) = radius/OP = ${rad}/${op} = 1/2, so angle APO = 30°. Angle APB = 2 × 30° = 60°.`); },
    // 39 table-graph circumscribed quadrilateral sides table
    (r) => { const a = ri(r, 5, 19), c = ri(r, 6, 21); const b = ri(r, 4, a + c - 3);
      return mk("ch10-two-tangents", "table-graph", `चौथी भुजा ${a + c - b} इकाई`,
        `तालिका: परिगत चतुर्भुज की भुजाएँ क्रम से ${a}, ${b}, ${c}, ? इकाई हैं। तालिका का नियम (सम्मुख भुजाओं के योग) बताकर खाली जगह भरिए।`,
        `Table: sides of a circumscribed quadrilateral in order are ${a}, ${b}, ${c}, ? units. State the rule in the table (sums of opposite sides) and fill the blank.`,
        `सम्मुख भुजाओं के योग बराबर होते हैं: ${a} + ${c} = ${b} + ? इसलिए ? = ${a + c} − ${b} = ${a + c - b} इकाई।`,
        `Sums of opposite sides are equal: ${a} + ${c} = ${b} + ?, so ? = ${a + c} − ${b} = ${a + c - b} units.`); },
    // 40 statement two tangents from point equal but not from centre
    (r) => { const rad = ri(r, 5, 95);
      return mk("ch10-two-tangents", "statement", `गलत; केंद्र से कोई स्पर्श रेखा नहीं`,
        `कथन: "केंद्र O से भी दो बराबर स्पर्श रेखाएँ खींची जा सकती हैं, त्रिज्या ${rad} सेमी है।" सही या गलत? तर्क दीजिए।`,
        `Statement: "Two equal tangents can also be drawn from the centre O, radius being ${rad} cm." True or false? Give reasoning.`,
        `गलत। केंद्र वृत्त के अंदर है; वहाँ से खींची हर रेखा वृत्त को दो बिंदुओं पर काटती है। स्पर्श रेखाएँ केवल बाहरी बिंदु से बनती हैं, और वहीं दो बराबर होती हैं।`,
        `False. The centre is inside the circle; every line from there cuts the circle at two points. Tangents exist only from an external point, and there the two are equal.`); },
    // 41 direct tangent length angle45 radius
    (r) => { const rad = ri(r, 4, 115);
      return mk("ch10-tangent", "direct", `स्पर्श रेखा ${rad} सेमी, OP लगभग ${fmt(rad * Math.SQRT2)} सेमी`,
        `त्रिज्या ${rad} सेमी है और ∠APO = 45° है (A स्पर्श बिंदु, P बाहरी बिंदु, O केंद्र)। स्पर्श रेखा PA और OP निकालिए।`,
        `Radius is ${rad} cm and angle APO = 45° (A point of contact, P external point, O centre). Find tangent PA and OP.`,
        `समकोण △OAP में ∠AOP भी 45° है, इसलिए PA = OA = ${rad} सेमी। OP = √(${rad}² + ${rad}²) = ${rad}√2 ≈ ${fmt(rad * Math.SQRT2)} सेमी।`,
        `In right triangle OAP, angle AOP is also 45°, so PA = OA = ${rad} cm. OP = √(${rad}² + ${rad}²) = ${rad}√2 ≈ ${fmt(rad * Math.SQRT2)} cm.`); },
    // 42 reverse radius from angle APB 90 and tangent
    (r) => { const t = ri(r, 5, 130);
      return mk("ch10-two-tangents", "reverse", `त्रिज्या ${t} सेमी`,
        `दो स्पर्श रेखाओं के बीच का कोण 90° है और हर स्पर्श रेखा ${t} सेमी लंबी है। वृत्त की त्रिज्या उलटी सोच से निकालिए।`,
        `The angle between two tangents is 90° and each tangent is ${t} cm long. Working backwards, find the radius of the circle.`,
        `∠APB = 90° तो ∠AOB भी 90°, और OA = OB, PA = PB — चतुर्भुज OAPB वर्ग बनता है। इसलिए त्रिज्या = स्पर्श रेखा = ${t} सेमी।`,
        `Angle APB = 90° gives angle AOB = 90° too, and OA = OB, PA = PB — quadrilateral OAPB is a square. Hence radius = tangent = ${t} cm.`); },
    // 43 mistake chord of contact = tangent length
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18); const [h, e] = nm(r);
      return mk("ch10-two-tangents", "mistake", `AB = ${fmt(2 * rad * t * k / op)} सेमी`,
        `त्रिज्या ${rad * k} सेमी, OP = ${op * k} सेमी, स्पर्श रेखा ${t * k} सेमी है। ${h} ने स्पर्श बिंदुओं को जोड़ने वाली जीवा AB भी ${t * k} सेमी लिख दी। गलती बताइए और सही AB निकालिए।`,
        `Radius is ${rad * k} cm, OP = ${op * k} cm, tangent is ${t * k} cm. ${e} wrote chord AB joining the points of contact also as ${t * k} cm. Point out the mistake and find the correct AB.`,
        `जीवा AB स्पर्श रेखा के बराबर नहीं होती। क्षेत्रफल दो तरह से: ½ × OP × AB = OA × PA, इसलिए AB = 2 × ${rad * k} × ${t * k}/${op * k} = ${fmt(2 * rad * t * k / op)} सेमी।`,
        `Chord AB is not equal to the tangent. Area in two ways: ½ × OP × AB = OA × PA, so AB = 2 × ${rad * k} × ${t * k}/${op * k} = ${fmt(2 * rad * t * k / op)} cm.`); },
    // 44 pattern tangent lengths from vertices sum
    (r) => { const x = ri(r, 2, 13), y = ri(r, 3, 15), z = ri(r, 4, 17);
      return mk("ch10-two-tangents", "pattern", `अर्धपरिमाप ${x + y + z} सेमी`,
        `परिगत त्रिभुज की स्पर्श लंबाइयाँ ${x}, ${y}, ${z} सेमी हैं। त्रिभुज का अर्धपरिमाप (परिमाप का आधा) निकालिए और पैटर्न बताइए।`,
        `Tangent lengths of a circumscribed triangle are ${x}, ${y}, ${z} cm. Find the semiperimeter (half the perimeter) of the triangle and state the pattern.`,
        `परिमाप = 2(${x} + ${y} + ${z}), इसलिए अर्धपरिमाप = ${x} + ${y} + ${z} = ${x + y + z} सेमी — तीनों स्पर्श लंबाइयों का योग।`,
        `Perimeter = 2(${x} + ${y} + ${z}), so semiperimeter = ${x} + ${y} + ${z} = ${x + y + z} cm — the sum of the three tangent lengths.`); },
    // 45 real-life two tangents from gate to circular garden
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-two-tangents", "real-life", `हर रास्ता ${t * k} मी`,
        `गोल बगीचे की त्रिज्या ${rad * k} मी है। गेट बगीचे के केंद्र से ${op * k} मी दूर है। गेट से बगीचे को छूते हुए दोनों ओर के सीधे रास्तों की लंबाई निकालिए।`,
        `A circular garden has radius ${rad * k} m. A gate is ${op * k} m from the centre of the garden. Find the length of the straight paths from the gate touching the garden on both sides.`,
        `हर रास्ता स्पर्श रेखा है: √(${op * k}² − ${rad * k}²) = ${t * k} मी। दोनों बराबर हैं।`,
        `Each path is a tangent: √(${op * k}² − ${rad * k}²) = ${t * k} m. Both are equal.`); },
    // 46 why-proof circumscribed quadrilateral opposite sums
    (r) => { const w = ri(r, 2, 10), x = ri(r, 3, 12), y = ri(r, 4, 14), z = ri(r, 5, 16);
      return mk("ch10-two-tangents", "why-proof", `सम्मुख योग दोनों ${w + x + y + z} इकाई`,
        `परिगत चतुर्भुज के चारों शीर्षों से स्पर्श लंबाइयाँ ${w}, ${x}, ${y}, ${z} इकाई हैं। भुजाएँ लिखकर दिखाइए कि सम्मुख भुजाओं के योग बराबर क्यों होते हैं।`,
        `Tangent lengths from the four vertices of a circumscribed quadrilateral are ${w}, ${x}, ${y}, ${z} units. Write the sides and show why sums of opposite sides are equal.`,
        `भुजाएँ: ${w + x}, ${x + y}, ${y + z}, ${z + w}। सम्मुख योग: (${w + x}) + (${y + z}) = ${w + x + y + z} और (${x + y}) + (${z + w}) = ${w + x + y + z} — दोनों में चारों स्पर्श लंबाइयाँ एक-एक बार आती हैं, इसलिए बराबर हैं।`,
        `Sides: ${w + x}, ${x + y}, ${y + z}, ${z + w}. Opposite sums: (${w + x}) + (${y + z}) = ${w + x + y + z} and (${x + y}) + (${z + w}) = ${w + x + y + z} — each contains all four tangent lengths once, so they are equal.`); },
    // 47 two-concept tangent + angle AOP
    (r) => { const rad = ri(r, 4, 95);
      return mk("ch10-two-tangents", "two-concept", `∠AOB = 120°, स्पर्श रेखा लगभग ${fmt(rad * SQ3)} सेमी`,
        `त्रिज्या ${rad} सेमी है और OP = ${2 * rad} सेमी है। ∠AOB और स्पर्श रेखा की लंबाई दोनों निकालिए।`,
        `Radius is ${rad} cm and OP = ${2 * rad} cm. Find both angle AOB and the tangent length.`,
        `sin(∠APO) = ${rad}/${2 * rad} = 1/2, ∠APO = 30°, ∠APB = 60°, इसलिए ∠AOB = 120°। स्पर्श रेखा = √((${2 * rad})² − ${rad}²) = ${rad}√3 ≈ ${fmt(rad * SQ3)} सेमी।`,
        `sin(angle APO) = ${rad}/${2 * rad} = 1/2, so angle APO = 30°, angle APB = 60°, hence angle AOB = 120°. Tangent = √((${2 * rad})² − ${rad}²) = ${rad}√3 ≈ ${fmt(rad * SQ3)} cm.`); },
    // 48 estimate tangent when OP just above radius
    (r) => { const rad = ri(r, 8, 85); const op = rad + 1; const t = Math.sqrt(op * op - rad * rad);
      return mk("ch10-tangent", "estimate", `लगभग ${fmt(t)} सेमी`,
        `त्रिज्या ${rad} सेमी और OP = ${op} सेमी है (P वृत्त के बहुत पास है)। स्पर्श रेखा की लंबाई का अंदाज़ा दीजिए।`,
        `Radius is ${rad} cm and OP = ${op} cm (P is very close to the circle). Estimate the tangent length.`,
        `स्पर्श = √(${op}² − ${rad}²) = √${op * op - rad * rad} ≈ ${fmt(t)} सेमी। P पास होने पर भी स्पर्श रेखा शून्य नहीं होती, क्योंकि वर्गों का अंतर ${op * op - rad * rad} है।`,
        `Tangent = √(${op}² − ${rad}²) = √${op * op - rad * rad} ≈ ${fmt(t)} cm. Even with P close, the tangent is not zero, because the difference of squares is ${op * op - rad * rad}.`); },
    // 49 table-graph radius OP tangent missing radius
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 2, 20);
      return mk("ch10-tangent", "table-graph", `त्रिज्या ${rad * k} सेमी`,
        `तालिका: OP = ${op * k} सेमी, स्पर्श रेखा = ${t * k} सेमी, त्रिज्या = ? तालिका की खाली जगह भरिए।`,
        `Table: OP = ${op * k} cm, tangent = ${t * k} cm, radius = ? Fill the blank in the table.`,
        `त्रिज्या = √(OP² − स्पर्श²) = √(${op * k}² − ${t * k}²) = ${rad * k} सेमी।`,
        `Radius = √(OP² − tangent²) = √(${op * k}² − ${t * k}²) = ${rad * k} cm.`); },
    // 50 statement tangent perpendicular radius at contact only
    (r) => { const rad = ri(r, 4, 18), ang = pick(r, [30, 40, 50, 60]);
      return mk("ch10-tangent", "statement", `गलत; कोण 90° होता है`,
        `कथन: "त्रिज्या ${rad} सेमी के वृत्त में स्पर्श बिंदु पर त्रिज्या और स्पर्श रेखा के बीच का कोण ${ang}° हो सकता है।" सही या गलत? तर्क दीजिए।`,
        `Statement: "In a circle of radius ${rad} cm, the angle between the radius and the tangent at the point of contact can be ${ang}°." True or false? Give reasoning.`,
        `गलत। स्पर्श बिंदु पर त्रिज्या स्पर्श रेखा पर लंब होती है — कोण हमेशा ठीक 90° होता है, त्रिज्या कितनी भी हो।`,
        `False. The radius at the point of contact is perpendicular to the tangent — the angle is always exactly 90°, whatever the radius.`); },
    // 51 direct two tangents perimeter triangle given sides
    (r) => { const x = ri(r, 2, 12), y = ri(r, 3, 14), z = ri(r, 4, 16);
      return mk("ch10-two-tangents", "direct", `परिमाप ${2 * (x + y + z)} सेमी`,
        `वृत्त के परिगत त्रिभुज की भुजाएँ ${x + y}, ${y + z}, ${z + x} सेमी हैं। परिमाप निकालिए और एक शीर्ष से स्पर्श लंबाई भी बताइए।`,
        `A triangle circumscribed about a circle has sides ${x + y}, ${y + z}, ${z + x} cm. Find the perimeter and also give the tangent length from one vertex.`,
        `परिमाप = ${x + y} + ${y + z} + ${z + x} = ${2 * (x + y + z)} सेमी। स्पर्श लंबाइयाँ ${x}, ${y}, ${z} सेमी हैं (जैसे पहला शीर्ष ${x} सेमी)।`,
        `Perimeter = ${x + y} + ${y + z} + ${z + x} = ${2 * (x + y + z)} cm. The tangent lengths are ${x}, ${y}, ${z} cm (for example, ${x} cm from the first vertex).`); },
    // 52 reverse OP from angle APB 60 radius
    (r) => { const rad = ri(r, 4, 99);
      return mk("ch10-two-tangents", "reverse", `OP = ${2 * rad} सेमी`,
        `त्रिज्या ${rad} सेमी है और दो स्पर्श रेखाओं के बीच का कोण 60° है। OP की लंबाई उलटी सोच से निकालिए।`,
        `Radius is ${rad} cm and the angle between the two tangents is 60°. Working backwards, find OP.`,
        `∠APO = 30° और sin 30° = त्रिज्या/OP = ${rad}/OP। sin 30° = 1/2, इसलिए OP = ${rad} × 2 = ${2 * rad} सेमी।`,
        `Angle APO = 30° and sin 30° = radius/OP = ${rad}/OP. Since sin 30° = 1/2, OP = ${rad} × 2 = ${2 * rad} cm.`); },
    // 53 mistake perimeter OAPB includes OP
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18); const [h, e] = nm(r);
      return mk("ch10-two-tangents", "mistake", `परिमाप ${2 * (rad + t) * k} सेमी`,
        `त्रिज्या ${rad * k} सेमी, स्पर्श रेखा ${t * k} सेमी, OP = ${op * k} सेमी है। ${h} ने चतुर्भुज OAPB का परिमाप OA + AP + OP जोड़कर निकाला। गलती बताइए और सही परिमाप निकालिए।`,
        `Radius is ${rad * k} cm, tangent is ${t * k} cm, OP = ${op * k} cm. ${e} found the perimeter of quadrilateral OAPB by adding OA + AP + OP. Point out the mistake and find the correct perimeter.`,
        `OP चतुर्भुज का विकर्ण है, भुजा नहीं। भुजाएँ OA, AP, PB, BO हैं: परिमाप = ${rad * k} + ${t * k} + ${t * k} + ${rad * k} = ${2 * (rad + t) * k} सेमी।`,
        `OP is a diagonal of the quadrilateral, not a side. The sides are OA, AP, PB, BO: perimeter = ${rad * k} + ${t * k} + ${t * k} + ${rad * k} = ${2 * (rad + t) * k} cm.`); },
    // 54 pattern angles APB supplementary pairs
    (r) => { const th = ri(r, 20, 160);
      return mk("ch10-two-tangents", "pattern", `∠AOB = ${180 - th}°`,
        `पैटर्न: ∠APB + ∠AOB = 180° हमेशा। यदि ∠APB = ${th}° हो तो ∠AOB बताइए और पैटर्न का कारण एक पंक्ति में लिखिए।`,
        `Pattern: angle APB + angle AOB = 180° always. If angle APB = ${th}°, give angle AOB and write the reason for the pattern in one line.`,
        `∠AOB = 180° − ${th}° = ${180 - th}°। कारण: चतुर्भुज OAPB में दो कोण 90°-90° हैं, बाकी दो का योग 180° रहता है।`,
        `Angle AOB = 180° − ${th}° = ${180 - th}°. Reason: two angles of quadrilateral OAPB are 90° each, leaving 180° for the other two.`); },
    // 55 real-life tangent from point to circular pond path length
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-tangent", "real-life", `रास्ता ${t * k} मी`,
        `गोल तालाब की त्रिज्या ${rad * k} मी है। तालाब के केंद्र से ${op * k} मी दूर घर से तालाब को छूता सीधा रास्ता कितना लंबा है?`,
        `A circular pond has radius ${rad * k} m. From a house ${op * k} m from the centre of the pond, how long is the straight path touching the pond?`,
        `रास्ता स्पर्श रेखा है: √(${op * k}² − ${rad * k}²) = ${t * k} मी।`,
        `The path is a tangent: √(${op * k}² − ${rad * k}²) = ${t * k} m.`); },
    // 56 why-proof tangent lengths from vertex equal in circumscribed triangle
    (r) => { const x = ri(r, 3, 15), y = ri(r, 4, 16);
      return mk("ch10-two-tangents", "why-proof", `भुजा ${x + y} सेमी`,
        `परिगत त्रिभुज के एक शीर्ष A से दो स्पर्श लंबाइयाँ बराबर होती हैं — कारण लिखिए। यदि A से स्पर्श लंबाई ${x} सेमी और अगले शीर्ष से ${y} सेमी है, तो उनके बीच की भुजा कितनी है?`,
        `The two tangent lengths from a vertex A of a circumscribed triangle are equal — write the reason. If the tangent length from A is ${x} cm and from the next vertex is ${y} cm, what is the side between them?`,
        `एक ही बाहरी बिंदु A से खींची दो स्पर्श रेखाएँ बराबर होती हैं, इसलिए A की दोनों स्पर्श लंबाइयाँ ${x} सेमी हैं। भुजा = ${x} + ${y} = ${x + y} सेमी।`,
        `The two tangents from the same external point A are equal, so both tangent lengths at A are ${x} cm. The side is ${x} + ${y} = ${x + y} cm.`); },
    // 57 two-concept tangent length + sin angle
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 1, 18);
      return mk("ch10-tangent", "two-concept", `स्पर्श रेखा ${t * k} सेमी, sin(∠AOP) = ${frac(t, op)}`,
        `त्रिज्या ${rad * k} सेमी, OP = ${op * k} सेमी है। स्पर्श रेखा की लंबाई और sin(∠AOP) दोनों निकालिए (A स्पर्श बिंदु)।`,
        `Radius is ${rad * k} cm, OP = ${op * k} cm. Find both the tangent length and sin(angle AOP) (A is the point of contact).`,
        `स्पर्श रेखा = √(${op * k}² − ${rad * k}²) = ${t * k} सेमी। sin(∠AOP) = सम्मुख/कर्ण = PA/OP = ${t * k}/${op * k} = ${frac(t, op)}।`,
        `Tangent = √(${op * k}² − ${rad * k}²) = ${t * k} cm. sin(angle AOP) = opposite/hypotenuse = PA/OP = ${t * k}/${op * k} = ${frac(t, op)}.`); },
    // 58 estimate radius from OP tangent approx
    (r) => { const [rad, t, op] = trip(r); const k = ri(r, 2, 20);
      return mk("ch10-tangent", "estimate", `त्रिज्या ${rad * k} सेमी`,
        `OP = ${op * k} सेमी और स्पर्श रेखा ${t * k} सेमी नापी गई। त्रिज्या का मान निकालिए और जाँचिए कि यह OP से छोटी है या नहीं।`,
        `OP is measured as ${op * k} cm and the tangent as ${t * k} cm. Find the radius and check whether it is smaller than OP.`,
        `त्रिज्या = √(${op * k}² − ${t * k}²) = ${rad * k} सेमी, जो OP = ${op * k} सेमी से छोटी है ✓ (कर्ण सबसे बड़ा होता है)।`,
        `Radius = √(${op * k}² − ${t * k}²) = ${rad * k} cm, smaller than OP = ${op * k} cm, as it must be (the hypotenuse is longest).`); },
    // 59 table-graph two tangents angles table missing APO
    (r) => { const th = 2 * ri(r, 20, 80);
      return mk("ch10-two-tangents", "table-graph", `∠APO = ${th / 2}°, ∠AOB = ${180 - th}°`,
        `तालिका: ∠APB = ${th}°, ∠APO = ?, ∠AOB = ? तालिका पूरी कीजिए।`,
        `Table: angle APB = ${th}°, angle APO = ?, angle AOB = ? Complete the table.`,
        `OP कोण को समद्विभाजित करता है: ∠APO = ${th}°/2 = ${th / 2}°। ∠AOB = 180° − ${th}° = ${180 - th}°।`,
        `OP bisects the angle: angle APO = ${th}°/2 = ${th / 2}°. Angle AOB = 180° − ${th}° = ${180 - th}°.`); },
    // 60 statement tangent length zero on circle
    (r) => { const rad = ri(r, 5, 99);
      return mk("ch10-tangent", "statement", `सही है; लंबाई 0, एक ही स्पर्श रेखा`,
        `त्रिज्या ${rad} सेमी के वृत्त पर स्थित बिंदु P के लिए कथन है: "P से स्पर्श रेखा की लंबाई शून्य मानी जा सकती है और स्पर्श रेखा एक ही होती है।" सही या गलत? सूत्र से जाँचिए।`,
        `For a point P on a circle of radius ${rad} cm, the statement is: "The tangent length from P can be taken as zero and there is only one tangent." True or false? Check with the formula.`,
        `सही है। P वृत्त पर है तो OP = त्रिज्या = ${rad} सेमी, स्पर्श लंबाई = √(OP² − त्रिज्या²) = 0। P पर ठीक एक स्पर्श रेखा होती है, जो त्रिज्या पर लंब है।`,
        `True. P on the circle gives OP = radius = ${rad} cm, so tangent length = √(OP² − radius²) = 0. There is exactly one tangent at P, perpendicular to the radius.`); },
  ],
};
