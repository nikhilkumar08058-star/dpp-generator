// Thinking-angle templates, chapters 06–10 (Triangles, Coordinate Geometry,
// Trigonometry intro + applications, Circles). Angles used: reverse,
// find-the-mistake, pattern, real-life, why/proof, concept-mixing.
// Every answer is computed in code from the numbers printed in the question.
// Only common-core topicIds from lib/syllabus.ts are used (ch06 area /
// pythagoras and ch07 area are non-core and deliberately avoided).

export interface Draft {
  topicId: string;
  textHi: string;
  textEn: string;
  answer: string;
  solutionHi: string;
  solutionEn: string;
}
export type Template = (r: () => number, d: number) => Draft;

type R = () => number;
const ri = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, arr: readonly T[]): T => arr[Math.floor(r() * arr.length)];
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** Simplified fraction string, e.g. fr(6, 4) = "3/2", fr(6, 3) = "2". */
const fr = (a: number, b: number): string => {
  const g = gcd(a, b) || 1;
  const x = a / g, y = b / g;
  return y === 1 ? String(x) : `${x}/${y}`;
};
const TRIPLES: readonly (readonly [number, number, number])[] = [
  [3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15], [12, 16, 20],
];
const NAMES = ["रमेश", "सुनीता", "अमित", "पूजा", "विकास", "नेहा", "काजल", "रोहित"] as const;
const NAMES_EN = ["Ramesh", "Sunita", "Amit", "Puja", "Vikas", "Neha", "Kajal", "Rohit"] as const;

export const THINKING_EXTRA_B: Record<string, Template[]> = {
  // ---------------------------------------------------------- ch06 Triangles
  ch06: [
    // reverse BPT: small segment given, whole base unknown
    (r, d) => {
      const p = ri(r, 2, 4), q = ri(r, 3, 6 + d), k = ri(r, 2, 5);
      const de = p * k, bc = q * k;
      return { topicId: "ch06-bpt", answer: `${bc} सेमी`,
        textHi: `त्रिभुज ABC में D, AB पर और E, AC पर बिंदु हैं तथा DE ∥ BC है। AD : AB = ${p} : ${q} है और DE = ${de} सेमी है। उल्टा सोचकर BC की लंबाई निकालिए — पहले यह लिखिए कि DE और BC का अनुपात AD : AB के बराबर क्यों होता है।`,
        textEn: `In triangle ABC, D is on AB and E is on AC with DE ∥ BC. AD : AB = ${p} : ${q} and DE = ${de} cm. Working backwards, find BC. First explain why DE : BC equals AD : AB.`,
        solutionHi: `DE ∥ BC होने से △ADE ~ △ABC, इसलिए DE/BC = AD/AB = ${p}/${q}। अतः BC = DE × ${q}/${p} = ${de} × ${q}/${p} = ${bc} सेमी।`,
        solutionEn: `Since DE ∥ BC, △ADE ~ △ABC, so DE/BC = AD/AB = ${p}/${q}. Hence BC = DE × ${q}/${p} = ${de} × ${q}/${p} = ${bc} cm.` };
    },
    // find-the-mistake: AD/DB used instead of AD/AB
    (r, d) => {
      const a = ri(r, 2, 4), b = ri(r, 1, 3), k = ri(r, 2, 4 + d);
      const bc = (a + b) * k, de = a * k, wrong = (a * bc) / b;
      return { topicId: "ch06-bpt", answer: `${de} सेमी`,
        textHi: `त्रिभुज ABC में DE ∥ BC, AD = ${a * k} सेमी, DB = ${b * k} सेमी और BC = ${bc} सेमी है। एक विद्यार्थी ने लिखा: DE/BC = AD/DB, इसलिए DE = ${wrong} सेमी। उसकी गलती कहाँ है? सही DE निकालिए और यह भी बताइए कि ${wrong} सेमी असंभव क्यों है।`,
        textEn: `In triangle ABC, DE ∥ BC, AD = ${a * k} cm, DB = ${b * k} cm and BC = ${bc} cm. A student wrote DE/BC = AD/DB, so DE = ${wrong} cm. Where is the mistake? Find the correct DE and explain why ${wrong} cm is impossible.`,
        solutionHi: `गलती: अनुपात में DB नहीं, पूरी भुजा AB = ${a * k} + ${b * k} = ${(a + b) * k} सेमी आएगी। DE/BC = AD/AB = ${a}/${a + b}, इसलिए DE = ${a}/${a + b} × ${bc} = ${de} सेमी। DE, BC से छोटी होनी चाहिए, इसलिए ${wrong} सेमी असंभव है।`,
        solutionEn: `The mistake: the ratio uses the whole side AB = ${a * k} + ${b * k} = ${(a + b) * k} cm, not DB. DE/BC = AD/AB = ${a}/${a + b}, so DE = ${a}/${a + b} × ${bc} = ${de} cm. DE must be shorter than BC, so ${wrong} cm is impossible.` };
    },
    // pattern: repeated midpoint segments halve each time
    (r) => {
      const base = pick(r, [32, 48, 64, 80, 96]), n = ri(r, 3, 4);
      const seg = base / 2 ** n;
      const seq = [base / 2, base / 4, base / 8].join(", ");
      return { topicId: "ch06-bpt", answer: `${seg} सेमी`,
        textHi: `त्रिभुज ABC में BC = ${base} सेमी है। AB और AC के मध्य-बिंदुओं को जोड़ने से पहला खंड बनता है, फिर उसी तरह छोटे त्रिभुज में मध्य-बिंदु जोड़कर दूसरा, फिर तीसरा खंड बनता है। खंडों की लंबाइयाँ ${seq}, … सेमी का पैटर्न बनाती हैं। पैटर्न समझकर ${n}वाँ खंड कितना लंबा होगा, निकालिए और कारण लिखिए।`,
        textEn: `In triangle ABC, BC = ${base} cm. Joining the midpoints of AB and AC gives a first segment; repeating inside the smaller triangle gives a second, then a third segment. The lengths follow the pattern ${seq}, … cm. Using the pattern, find the length of the ${n}th segment and give the reason.`,
        solutionHi: `मध्य-बिंदुओं को जोड़ने वाला खंड आधार का आधा होता है, इसलिए हर अगला खंड पिछले का आधा है। ${n}वाँ खंड = ${base}/2^${n} = ${seg} सेमी।`,
        solutionEn: `The segment joining two midpoints is half the base, so each new segment is half the previous one. The ${n}th segment = ${base}/2^${n} = ${seg} cm.` };
    },
    // real-life: shadow similarity
    (r, d) => {
      const pole = ri(r, 2, 4), poleShadow = ri(r, 2, 5), treeShadow = poleShadow * ri(r, 3, 5 + d);
      const tree = (pole * treeShadow) / poleShadow;
      return { topicId: "ch06-similar", answer: `${tree} मीटर`,
        textHi: `दोपहर में ${pole} मीटर ऊँचे खंभे की परछाईं ${poleShadow} मीटर पड़ती है। उसी समय पास के पेड़ की परछाईं ${treeShadow} मीटर है। पेड़ की ऊँचाई निकालिए और लिखिए कि दोनों त्रिभुज समरूप क्यों माने गए।`,
        textEn: `At noon a pole ${pole} m tall casts a shadow ${poleShadow} m long. At the same time a nearby tree casts a shadow ${treeShadow} m long. Find the height of the tree and explain why the two triangles are similar.`,
        solutionHi: `सूरज की किरणें समानांतर हैं, इसलिए दोनों त्रिभुजों के कोण बराबर हैं और वे समरूप हैं। ऊँचाई/परछाईं बराबर रहेगा: पेड़ की ऊँचाई = ${pole} × ${treeShadow}/${poleShadow} = ${tree} मीटर।`,
        solutionEn: `The sun's rays are parallel, so both triangles have equal angles and are similar. Height/shadow stays equal: tree height = ${pole} × ${treeShadow}/${poleShadow} = ${tree} m.` };
    },
    // why/proof: two angles are enough for AAA
    (r) => {
      const a = pick(r, [35, 40, 45, 50, 55]), b = pick(r, [60, 65, 70, 75]);
      const c = 180 - a - b;
      return { topicId: "ch06-criteria", answer: `तीसरा कोण ${c}°, त्रिभुज समरूप हैं`,
        textHi: `△ABC में ∠A = ${a}° और ∠B = ${b}° है। △PQR में ∠P = ${a}° और ∠Q = ${b}° है। सिर्फ़ दो-दो कोण बराबर दिए हैं, फिर भी दोनों त्रिभुज समरूप क्यों कहे जा सकते हैं? तीसरा कोण निकालकर कारण सहित सिद्ध कीजिए।`,
        textEn: `In △ABC, ∠A = ${a}° and ∠B = ${b}°. In △PQR, ∠P = ${a}° and ∠Q = ${b}°. Only two pairs of angles are given equal, so why can the triangles still be called similar? Find the third angle and prove it with reasoning.`,
        solutionHi: `त्रिभुज के कोणों का योग 180° होता है, इसलिए तीसरा कोण दोनों में 180° − ${a}° − ${b}° = ${c}° होगा। तीनों कोण बराबर हो गए, अतः AAA प्रतिबंध से △ABC ~ △PQR।`,
        solutionEn: `Angles of a triangle sum to 180°, so the third angle in each is 180° − ${a}° − ${b}° = ${c}°. All three angles match, so by the AAA criterion △ABC ~ △PQR.` };
    },
    // concept-mixing: BPT + midpoint converse
    (r, d) => {
      const half = ri(r, 4, 9 + d), ac = 2 * half;
      return { topicId: "ch06-bpt", answer: `EC = ${half} सेमी, E मध्य-बिंदु है`,
        textHi: `त्रिभुज ABC में D, AB का मध्य-बिंदु है और D से BC के समांतर रेखा AC को E पर काटती है। यदि AC = ${ac} सेमी है, तो EC कितना होगा? यह भी सिद्ध कीजिए कि E, AC का मध्य-बिंदु है — सिर्फ़ उत्तर नहीं, पूरा तर्क लिखिए।`,
        textEn: `In triangle ABC, D is the midpoint of AB and the line through D parallel to BC meets AC at E. If AC = ${ac} cm, what is EC? Also prove that E is the midpoint of AC — write the full argument, not just the answer.`,
        solutionHi: `DE ∥ BC से AD/AB = AE/AC। D मध्य-बिंदु है, इसलिए AD/AB = 1/2, अतः AE = AC/2 = ${half} सेमी और EC = ${ac} − ${half} = ${half} सेमी। AE = EC, इसलिए E भी मध्य-बिंदु है।`,
        solutionEn: `DE ∥ BC gives AD/AB = AE/AC. D is a midpoint, so AD/AB = 1/2, hence AE = AC/2 = ${half} cm and EC = ${ac} − ${half} = ${half} cm. Since AE = EC, E is also a midpoint.` };
    },
    // reverse SSS: perimeter ratio gives scale, find a side of bigger triangle
    (r, d) => {
      const s = ri(r, 2, 4), side = ri(r, 3, 7 + d), per1 = ri(r, 12, 20);
      const per2 = per1 * s, bigSide = side * s;
      return { topicId: "ch06-criteria", answer: `${bigSide} सेमी`,
        textHi: `दो समरूप त्रिभुजों के परिमाप ${per1} सेमी और ${per2} सेमी हैं। छोटे त्रिभुज की एक भुजा ${side} सेमी है। बड़े त्रिभुज की संगत भुजा निकालिए। पहले यह समझाइए कि परिमापों का अनुपात भुजाओं के अनुपात के बराबर क्यों होता है।`,
        textEn: `Two similar triangles have perimeters ${per1} cm and ${per2} cm. One side of the smaller triangle is ${side} cm. Find the corresponding side of the larger triangle. First explain why the ratio of perimeters equals the ratio of corresponding sides.`,
        solutionHi: `हर भुजा एक ही गुणक से बढ़ती है, इसलिए परिमाप भी उसी गुणक से बढ़ता है। गुणक = ${per2}/${per1} = ${s}। संगत भुजा = ${side} × ${s} = ${bigSide} सेमी।`,
        solutionEn: `Every side grows by the same factor, so the perimeter grows by that factor too. Factor = ${per2}/${per1} = ${s}. Corresponding side = ${side} × ${s} = ${bigSide} cm.` };
    },
    // find-the-mistake: wrong correspondence order
    (r) => {
      const k = ri(r, 2, 3), ab = 4 * k, bc = 5 * k, ca = 6 * k, pq = 8 * k;
      const qr = (bc * pq) / ab;
      return { topicId: "ch06-similar", answer: `QR = ${qr} सेमी`,
        textHi: `△ABC ~ △PQR है, जिसमें AB = ${ab} सेमी, BC = ${bc} सेमी, CA = ${ca} सेमी और PQ = ${pq} सेमी है। एक विद्यार्थी ने AB के संगत QR मानकर हल किया। सही संगत भुजाएँ पहचानकर QR निकालिए और बताइए कि समरूपता लिखते समय अक्षरों का क्रम क्यों ज़रूरी है।`,
        textEn: `△ABC ~ △PQR with AB = ${ab} cm, BC = ${bc} cm, CA = ${ca} cm and PQ = ${pq} cm. A student took QR as corresponding to AB. Identify the correct corresponding sides, find QR, and explain why the order of letters matters when writing similarity.`,
        solutionHi: `क्रम के अनुसार A↔P, B↔Q, C↔R, इसलिए AB की संगत PQ है और BC की संगत QR। QR = BC × PQ/AB = ${bc} × ${pq}/${ab} = ${qr} सेमी। क्रम ही बताता है कि कौन-सी भुजा किसके संगत है।`,
        solutionEn: `By the order, A↔P, B↔Q, C↔R, so AB corresponds to PQ and BC corresponds to QR. QR = BC × PQ/AB = ${bc} × ${pq}/${ab} = ${qr} cm. The order itself tells which side corresponds to which.` };
    },
    // real-life: photo enlargement, perimeter scaling (not area)
    (r, d) => {
      const w = ri(r, 4, 8), h = ri(r, 6, 10 + d), s = ri(r, 2, 4);
      const perOld = 2 * (w + h), perNew = perOld * s;
      return { topicId: "ch06-similar", answer: `${w * s} सेमी × ${h * s} सेमी, परिमाप ${perNew} सेमी`,
        textHi: `एक फोटो ${w} सेमी चौड़ी और ${h} सेमी लंबी है। उसे ${s} गुना बड़ा छापा गया, आकार बिल्कुल वही रखा गया। नई फोटो की चौड़ाई-लंबाई और परिमाप निकालिए। साथ में लिखिए कि परिमाप भी ठीक ${s} गुना क्यों हुआ, ${s * s} गुना क्यों नहीं।`,
        textEn: `A photo is ${w} cm wide and ${h} cm long. It is printed ${s} times larger, keeping exactly the same shape. Find the new width, length and perimeter. Also explain why the perimeter became exactly ${s} times, not ${s * s} times.`,
        solutionHi: `समरूप आकृति में हर लंबाई ${s} गुना होती है: चौड़ाई ${w * s} सेमी, लंबाई ${h * s} सेमी। परिमाप लंबाइयों का योग है, इसलिए वह भी ${s} गुना: ${perOld} × ${s} = ${perNew} सेमी। ${s * s} गुना क्षेत्रफल होता है, परिमाप नहीं।`,
        solutionEn: `In a similar figure every length is multiplied by ${s}: width ${w * s} cm, length ${h * s} cm. Perimeter is a sum of lengths, so it also multiplies by ${s}: ${perOld} × ${s} = ${perNew} cm. The ${s * s} factor belongs to area, not perimeter.` };
    },
    // concept check: converse of BPT, decide parallel or not
    (r, d) => {
      const parallel = r() < 0.5;
      const a = ri(r, 2, 5), b = ri(r, 2, 5), k = ri(r, 2, 4 + d);
      const ad = a * k, db = b * k, ae = a * (k + 1), ec = parallel ? b * (k + 1) : b * (k + 1) + ri(r, 1, 3);
      const verdictHi = parallel ? "DE ∥ BC है" : "DE ∥ BC नहीं है";
      const verdictEn = parallel ? "DE is parallel to BC" : "DE is not parallel to BC";
      return { topicId: "ch06-bpt", answer: verdictHi,
        textHi: `त्रिभुज ABC में D, AB पर और E, AC पर इस प्रकार हैं कि AD = ${ad} सेमी, DB = ${db} सेमी, AE = ${ae} सेमी और EC = ${ec} सेमी है। क्या DE ∥ BC है? दोनों अनुपात निकालकर BPT के विलोम से निर्णय कीजिए।`,
        textEn: `In triangle ABC, D is on AB and E is on AC such that AD = ${ad} cm, DB = ${db} cm, AE = ${ae} cm and EC = ${ec} cm. Is DE ∥ BC? Compute both ratios and decide using the converse of the Basic Proportionality Theorem.`,
        solutionHi: `AD/DB = ${ad}/${db} = ${fr(ad, db)} और AE/EC = ${ae}/${ec} = ${fr(ae, ec)}। अनुपात ${parallel ? "बराबर हैं, इसलिए BPT के विलोम से DE ∥ BC है" : "बराबर नहीं हैं, इसलिए DE ∥ BC नहीं है"}।`,
        solutionEn: `AD/DB = ${ad}/${db} = ${fr(ad, db)} and AE/EC = ${ae}/${ec} = ${fr(ae, ec)}. The ratios are ${parallel ? "equal, so by the converse of BPT, DE ∥ BC" : "not equal, so DE is not parallel to BC"}.` };
    },
  ],

  // ------------------------------------------------- ch07 Coordinate Geometry
  ch07: [
    // reverse distance: distance given, unknown coordinate
    (r) => {
      const [dx, dy, dist] = pick(r, TRIPLES);
      const x1 = ri(r, -4, 4), y1 = ri(r, -3, 5), x2 = x1 + dx;
      return { topicId: "ch07-distance", answer: `x = ${x2}`,
        textHi: `बिंदुओं A(${x1}, ${y1}) और B(x, ${y1 + dy}) के बीच की दूरी ${dist} इकाई है और x, ${x1} से बड़ा है। उल्टा सोचकर x का मान निकालिए — दूरी सूत्र में अज्ञात रखकर हल कीजिए।`,
        textEn: `The distance between A(${x1}, ${y1}) and B(x, ${y1 + dy}) is ${dist} units, and x is greater than ${x1}. Working backwards, find x by putting the unknown into the distance formula.`,
        solutionHi: `दूरी² = (x − ${x1})² + ${dy}² = ${dist}², इसलिए (x − ${x1})² = ${dist * dist} − ${dy * dy} = ${dx * dx}। x > ${x1} है, इसलिए x − ${x1} = ${dx}, अर्थात x = ${x2}।`,
        solutionEn: `Distance² = (x − ${x1})² + ${dy}² = ${dist}², so (x − ${x1})² = ${dist * dist} − ${dy * dy} = ${dx * dx}. Since x > ${x1}, x − ${x1} = ${dx}, giving x = ${x2}.` };
    },
    // find-the-mistake: adding differences instead of Pythagoras
    (r) => {
      const [dx, dy, dist] = pick(r, TRIPLES.slice(0, 4));
      const x1 = ri(r, -3, 3), y1 = ri(r, -2, 4);
      return { topicId: "ch07-distance", answer: `${dist} इकाई`,
        textHi: `A(${x1}, ${y1}) और B(${x1 + dx}, ${y1 + dy}) के बीच की दूरी एक विद्यार्थी ने (${dx} + ${dy}) = ${dx + dy} इकाई लिख दी। उसकी गलती समझाइए और सही दूरी निकालिए। यह भी लिखिए कि सीधी दूरी हमेशा ${dx + dy} से कम क्यों होगी।`,
        textEn: `A student wrote the distance between A(${x1}, ${y1}) and B(${x1 + dx}, ${y1 + dy}) as (${dx} + ${dy}) = ${dx + dy} units. Explain the mistake, find the correct distance, and say why the straight-line distance must always be less than ${dx + dy}.`,
        solutionHi: `गलती: ${dx} और ${dy} समकोण त्रिभुज की दो भुजाएँ हैं, दूरी उसका कर्ण है, योग नहीं। दूरी = √(${dx}² + ${dy}²) = √${dx * dx + dy * dy} = ${dist} इकाई। कर्ण हमेशा दोनों भुजाओं के योग से छोटा होता है।`,
        solutionEn: `The mistake: ${dx} and ${dy} are the two legs of a right triangle and the distance is its hypotenuse, not their sum. Distance = √(${dx}² + ${dy}²) = √${dx * dx + dy * dy} = ${dist} units. A hypotenuse is always shorter than the sum of the legs.` };
    },
    // pattern: equally spaced collinear points, predict a later point
    (r, d) => {
      const x0 = ri(r, -5, 2), y0 = ri(r, -4, 3), sx = ri(r, 2, 4), sy = ri(r, 1, 3 + d);
      const n = ri(r, 4, 6);
      const px = x0 + (n - 1) * sx, py = y0 + (n - 1) * sy;
      return { topicId: "ch07-section", answer: `(${px}, ${py})`,
        textHi: `एक सीधी सड़क पर बराबर दूरी पर खंभे लगे हैं। पहले तीन खंभों के निर्देशांक (${x0}, ${y0}), (${x0 + sx}, ${y0 + sy}) और (${x0 + 2 * sx}, ${y0 + 2 * sy}) हैं। पैटर्न पहचानकर ${n}वें खंभे के निर्देशांक निकालिए और बताइए कि हर कदम पर x और y में कितना बदलाव आता है।`,
        textEn: `Poles stand at equal distances along a straight road. The first three poles have coordinates (${x0}, ${y0}), (${x0 + sx}, ${y0 + sy}) and (${x0 + 2 * sx}, ${y0 + 2 * sy}). Spot the pattern and find the coordinates of the ${n}th pole, stating how x and y change at each step.`,
        solutionHi: `हर कदम पर x में ${sx} और y में ${sy} बढ़ता है। ${n}वें खंभे तक ${n - 1} कदम होंगे: x = ${x0} + ${n - 1}×${sx} = ${px}, y = ${y0} + ${n - 1}×${sy} = ${py}। निर्देशांक (${px}, ${py})।`,
        solutionEn: `Each step adds ${sx} to x and ${sy} to y. Reaching the ${n}th pole takes ${n - 1} steps: x = ${x0} + ${n - 1}×${sx} = ${px}, y = ${y0} + ${n - 1}×${sy} = ${py}. Coordinates (${px}, ${py}).` };
    },
    // real-life: which place is closer to school (origin)
    (r) => {
      const [a1, b1, d1] = pick(r, TRIPLES.slice(0, 4));
      const [a2, b2, d2] = pick(r, TRIPLES.slice(3));
      const closerHi = d1 < d2 ? "पहली दुकान" : d1 > d2 ? "दूसरी दुकान" : "दोनों बराबर दूरी पर हैं";
      const closerEn = d1 < d2 ? "the first shop" : d1 > d2 ? "the second shop" : "both at equal distance";
      return { topicId: "ch07-distance", answer: `${closerHi} (${d1} और ${d2} इकाई)`,
        textHi: `नक्शे पर स्कूल मूल-बिंदु (0, 0) पर है। एक दुकान (${a1}, ${b1}) पर और दूसरी दुकान (${a2}, ${b2}) पर है (इकाई = 100 मीटर)। कौन-सी दुकान स्कूल से ज़्यादा पास है? दोनों दूरियाँ निकालकर निर्णय कीजिए।`,
        textEn: `On a map the school is at the origin (0, 0). One shop is at (${a1}, ${b1}) and another at (${a2}, ${b2}), where one unit = 100 m. Which shop is closer to the school? Compute both distances and decide.`,
        solutionHi: `पहली दुकान की दूरी = √(${a1}² + ${b1}²) = ${d1} इकाई। दूसरी की दूरी = √(${a2}² + ${b2}²) = ${d2} इकाई। अतः ${closerHi} पास है।`,
        solutionEn: `Distance of the first shop = √(${a1}² + ${b1}²) = ${d1} units. Distance of the second = √(${a2}² + ${b2}²) = ${d2} units. So ${closerEn} is closer.` };
    },
    // why/proof: midpoint is equidistant from both ends
    (r) => {
      const [dx, dy, dist] = pick(r, [[6, 8, 10], [8, 6, 10], [12, 16, 20], [10, 24, 26]] as const);
      const x1 = ri(r, -4, 2), y1 = ri(r, -3, 3);
      const mx = x1 + dx / 2, my = y1 + dy / 2;
      return { topicId: "ch07-section", answer: `मध्य-बिंदु (${mx}, ${my}), दोनों दूरियाँ ${dist / 2} इकाई`,
        textHi: `A(${x1}, ${y1}) और B(${x1 + dx}, ${y1 + dy}) का मध्य-बिंदु निकालिए। फिर दूरी सूत्र से दिखाइए कि मध्य-बिंदु A और B दोनों से बराबर दूरी पर है। यह जाँच क्यों ज़रूरी है — एक पंक्ति में लिखिए।`,
        textEn: `Find the midpoint of A(${x1}, ${y1}) and B(${x1 + dx}, ${y1 + dy}). Then use the distance formula to show the midpoint is equally far from A and from B. In one line, say why this check matters.`,
        solutionHi: `मध्य-बिंदु = ((${x1} + ${x1 + dx})/2, (${y1} + ${y1 + dy})/2) = (${mx}, ${my})। A से दूरी = √(${dx / 2}² + ${dy / 2}²) = ${dist / 2}, B से भी उतनी ही। जाँच से पता चलता है कि बिंदु सचमुच बीच में है, सिर्फ़ औसत का हिसाब नहीं।`,
        solutionEn: `Midpoint = ((${x1} + ${x1 + dx})/2, (${y1} + ${y1 + dy})/2) = (${mx}, ${my}). Distance to A = √(${dx / 2}² + ${dy / 2}²) = ${dist / 2}, and the same to B. The check confirms the point truly lies halfway, not just that the average was computed.` };
    },
    // concept-mixing: section point, then its distance from origin
    (r) => {
      const m = ri(r, 1, 3), n = ri(r, 1, 3);
      const px = m * ri(r, 2, 4), py = m * ri(r, 2, 4);
      const ax = 0, ay = 0, bx = px * (m + n) / m, by = py * (m + n) / m;
      const dist = Math.hypot(px, py);
      const distStr = Number.isInteger(dist) ? String(dist) : `√${px * px + py * py}`;
      return { topicId: "ch07-section", answer: `P(${px}, ${py}), दूरी ${distStr} इकाई`,
        textHi: `बिंदु P, A(${ax}, ${ay}) और B(${bx}, ${by}) को ${m} : ${n} के अनुपात में अंतः विभाजित करता है। पहले P के निर्देशांक निकालिए, फिर P की मूल-बिंदु से दूरी भी निकालिए।`,
        textEn: `Point P divides A(${ax}, ${ay}) and B(${bx}, ${by}) internally in the ratio ${m} : ${n}. First find the coordinates of P, then find the distance of P from the origin.`,
        solutionHi: `विभाजन सूत्र से P = ((${m}×${bx} + ${n}×${ax})/${m + n}, (${m}×${by} + ${n}×${ay})/${m + n}) = (${px}, ${py})। मूल-बिंदु से दूरी = √(${px}² + ${py}²) = ${distStr} इकाई।`,
        solutionEn: `By the section formula, P = ((${m}×${bx} + ${n}×${ax})/${m + n}, (${m}×${by} + ${n}×${ay})/${m + n}) = (${px}, ${py}). Distance from the origin = √(${px}² + ${py}²) = ${distStr} units.` };
    },
    // reverse section: midpoint and one end given, find other end
    (r, d) => {
      const ax = ri(r, -6, 4), ay = ri(r, -5, 5), mx = ri(r, -2, 6 + d), my = ri(r, -2, 6);
      const bx = 2 * mx - ax, by = 2 * my - ay;
      return { topicId: "ch07-section", answer: `B(${bx}, ${by})`,
        textHi: `रेखाखंड AB का मध्य-बिंदु M(${mx}, ${my}) है और A(${ax}, ${ay}) है। उल्टा सोचकर B के निर्देशांक निकालिए। साथ में लिखिए कि मध्य-बिंदु सूत्र को उल्टा चलाने पर 2 से गुणा क्यों करना पड़ा।`,
        textEn: `The midpoint of segment AB is M(${mx}, ${my}) and A is (${ax}, ${ay}). Working backwards, find the coordinates of B. Also explain why reversing the midpoint formula requires multiplying by 2.`,
        solutionHi: `(${ax} + x)/2 = ${mx} ⇒ x = 2×${mx} − ${ax} = ${bx}। इसी तरह y = 2×${my} − ${ay} = ${by}। औसत में 2 से भाग था, इसलिए उल्टा करने पर 2 से गुणा करना पड़ा। B(${bx}, ${by})।`,
        solutionEn: `(${ax} + x)/2 = ${mx} gives x = 2×${mx} − ${ax} = ${bx}. Similarly y = 2×${my} − ${ay} = ${by}. The average divided by 2, so reversing it multiplies by 2. B(${bx}, ${by}).` };
    },
    // find-the-mistake: ratio order swapped in section formula
    (r) => {
      const m = ri(r, 2, 4), n = 1;
      const ax = ri(r, -2, 2), ay = ri(r, -2, 2);
      const stepX = ri(r, 2, 4), stepY = ri(r, 1, 3);
      const bx = ax + stepX * (m + n), by = ay + stepY * (m + n);
      const px = ax + stepX * m, py = ay + stepY * m;
      const wx = ax + stepX * n, wy = ay + stepY * n;
      return { topicId: "ch07-section", answer: `P(${px}, ${py})`,
        textHi: `P, A(${ax}, ${ay}) और B(${bx}, ${by}) को ${m} : ${n} में अंतः विभाजित करता है। एक विद्यार्थी ने अनुपात उल्टा लगाकर P(${wx}, ${wy}) निकाल दिया। गलती समझाइए, सही P निकालिए, और बताइए कि P, A के पास होना चाहिए या B के — क्यों?`,
        textEn: `P divides A(${ax}, ${ay}) and B(${bx}, ${by}) internally in the ratio ${m} : ${n}. A student swapped the ratio and got P(${wx}, ${wy}). Explain the mistake, find the correct P, and say whether P should lie closer to A or to B, and why.`,
        solutionHi: `AP : PB = ${m} : ${n} है, इसलिए P, B के ज़्यादा पास होगा और सूत्र में B के निर्देशांक के साथ ${m} गुणा होगा। P = ((${m}×${bx} + ${n}×${ax})/${m + n}, (${m}×${by} + ${n}×${ay})/${m + n}) = (${px}, ${py})। विद्यार्थी ने गुणक उल्टा लगा दिया था।`,
        solutionEn: `AP : PB = ${m} : ${n}, so P lies closer to B and B's coordinates get multiplied by ${m} in the formula. P = ((${m}×${bx} + ${n}×${ax})/${m + n}, (${m}×${by} + ${n}×${ay})/${m + n}) = (${px}, ${py}). The student had swapped the multipliers.` };
    },
    // pattern/concept: which points lie on a circle centred at origin
    (r) => {
      const [a, b, rad] = pick(r, TRIPLES.slice(0, 5));
      const off = rad + ri(r, 1, 3);
      return { topicId: "ch07-distance", answer: `(${a}, ${b}) और (−${b}, ${a}) वृत्त पर हैं`,
        textHi: `मूल-बिंदु को केंद्र मानकर त्रिज्या ${rad} इकाई का वृत्त खींचा गया है। बिंदुओं (${a}, ${b}), (−${b}, ${a}) और (${off}, 0) में से कौन-से बिंदु इस वृत्त पर स्थित हैं? हर बिंदु की मूल-बिंदु से दूरी निकालकर निर्णय कीजिए।`,
        textEn: `A circle is drawn with centre at the origin and radius ${rad} units. Which of the points (${a}, ${b}), (−${b}, ${a}) and (${off}, 0) lie on this circle? Decide by computing each point's distance from the origin.`,
        solutionHi: `(${a}, ${b}) की दूरी = √(${a}² + ${b}²) = ${rad}, (−${b}, ${a}) की दूरी भी √(${b}² + ${a}²) = ${rad} — दोनों वृत्त पर हैं। (${off}, 0) की दूरी ${off} ≠ ${rad}, इसलिए वह वृत्त पर नहीं है।`,
        solutionEn: `Distance of (${a}, ${b}) = √(${a}² + ${b}²) = ${rad}, and of (−${b}, ${a}) is √(${b}² + ${a}²) = ${rad} — both lie on the circle. The distance of (${off}, 0) is ${off} ≠ ${rad}, so it does not.` };
    },
    // concept-mixing: trisection points of a segment
    (r, d) => {
      const ax = ri(r, -3, 3), ay = ri(r, -3, 3);
      const sx = ri(r, 2, 4 + d), sy = ri(r, 1, 4);
      const bx = ax + 3 * sx, by = ay + 3 * sy;
      return { topicId: "ch07-section", answer: `(${ax + sx}, ${ay + sy}) और (${ax + 2 * sx}, ${ay + 2 * sy})`,
        textHi: `रेखाखंड A(${ax}, ${ay}) से B(${bx}, ${by}) तक को तीन बराबर भागों में बाँटने वाले दोनों बिंदुओं के निर्देशांक निकालिए। हर बिंदु के लिए विभाजन-अनुपात क्या होगा, यह भी लिखिए।`,
        textEn: `Find the coordinates of the two points that divide the segment from A(${ax}, ${ay}) to B(${bx}, ${by}) into three equal parts. Also state the division ratio for each point.`,
        solutionHi: `पहला बिंदु 1 : 2 में बाँटता है: ((${ax}×2 + ${bx})/3, (${ay}×2 + ${by})/3) = (${ax + sx}, ${ay + sy})। दूसरा बिंदु 2 : 1 में बाँटता है: (${ax + 2 * sx}, ${ay + 2 * sy})।`,
        solutionEn: `The first point divides in the ratio 1 : 2: ((${ax}×2 + ${bx})/3, (${ay}×2 + ${by})/3) = (${ax + sx}, ${ay + sy}). The second divides in the ratio 2 : 1: (${ax + 2 * sx}, ${ay + 2 * sy}).` };
    },
  ],

  // ------------------------------------------- ch08 Introduction to Trigonometry
  ch08: [
    // reverse: sin given, recover cos and tan
    (r) => {
      const [p, q, h] = pick(r, TRIPLES);
      const swap = r() < 0.5;
      const opp = swap ? q : p, adj = swap ? p : q;
      return { topicId: "ch08-ratios", answer: `cos A = ${fr(adj, h)}, tan A = ${fr(opp, adj)}`,
        textHi: `न्यून कोण A के लिए sin A = ${fr(opp, h)} दिया है। बिना त्रिभुज की भुजाएँ मापे cos A और tan A निकालिए। पहले यह लिखिए कि sin A से लंब और कर्ण का कौन-सा अनुपात पता चलता है।`,
        textEn: `For an acute angle A, sin A = ${fr(opp, h)} is given. Without measuring any sides, find cos A and tan A. First state what ratio of perpendicular to hypotenuse sin A tells you.`,
        solutionHi: `sin A = लंब/कर्ण = ${opp}/${h} मान सकते हैं। आधार = √(${h}² − ${opp}²) = ${adj}। इसलिए cos A = आधार/कर्ण = ${fr(adj, h)} और tan A = लंब/आधार = ${fr(opp, adj)}।`,
        solutionEn: `We may take perpendicular/hypotenuse = ${opp}/${h}. Base = √(${h}² − ${opp}²) = ${adj}. Hence cos A = base/hypotenuse = ${fr(adj, h)} and tan A = perpendicular/base = ${fr(opp, adj)}.` };
    },
    // find-the-mistake: tan inverted
    (r) => {
      const [p, q] = pick(r, [[3, 4], [5, 12], [8, 15], [7, 24]] as const);
      return { topicId: "ch08-ratios", answer: `tan A = ${fr(p, q)}`,
        textHi: `समकोण त्रिभुज में कोण A के सामने की भुजा (लंब) ${p} सेमी और A से लगी भुजा (आधार) ${q} सेमी है। एक विद्यार्थी ने tan A = ${fr(q, p)} लिख दिया। उसकी गलती बताइए, सही tan A निकालिए, और याद रखने का आसान तरीका भी लिखिए।`,
        textEn: `In a right triangle, the side opposite angle A (perpendicular) is ${p} cm and the side adjacent to A (base) is ${q} cm. A student wrote tan A = ${fr(q, p)}. Point out the mistake, find the correct tan A, and give an easy way to remember it.`,
        solutionHi: `गलती: tan में लंब ऊपर और आधार नीचे आता है, विद्यार्थी ने उल्टा कर दिया। tan A = लंब/आधार = ${p}/${q} = ${fr(p, q)}। याद रखें — tan = लंब/आधार, कोण के सामने वाली भुजा हमेशा ऊपर।`,
        solutionEn: `The mistake: in tan, the perpendicular goes on top and the base below; the student inverted it. tan A = perpendicular/base = ${p}/${q} = ${fr(p, q)}. Remember — tan = perpendicular/base, the side opposite the angle always on top.` };
    },
    // pattern: sin² of complementary standard angles sums to 1
    (r) => {
      const ang = pick(r, [30, 45, 60]);
      const comp = 90 - ang;
      return { topicId: "ch08-standard", answer: "1",
        textHi: `मानक कोणों के मान याद करके sin²${ang}° + sin²${comp}° का मान निकालिए। फिर पैटर्न देखकर बताइए — sin²10° + sin²80° का मान बिना कैलकुलेटर के क्या होगा और क्यों?`,
        textEn: `Using the standard angle values, find sin²${ang}° + sin²${comp}°. Then, spotting the pattern, state the value of sin²10° + sin²80° without a calculator, and explain why.`,
        solutionHi: `sin²${ang}° + sin²${comp}° = 1 आता है, क्योंकि sin${comp}° = cos${ang}° और sin²θ + cos²θ = 1। उसी कारण sin²10° + sin²80° = sin²10° + cos²10° = 1।`,
        solutionEn: `sin²${ang}° + sin²${comp}° = 1, because sin${comp}° = cos${ang}° and sin²θ + cos²θ = 1. For the same reason sin²10° + sin²80° = sin²10° + cos²10° = 1.` };
    },
    // real-life: ladder at 60°, foot distance from wall
    (r, d) => {
      const lad = 2 * ri(r, 3, 6 + d), foot = lad / 2;
      const ni = ri(r, 0, NAMES.length - 1);
      return { topicId: "ch08-standard", answer: `${foot} मीटर`,
        textHi: `${NAMES[ni]} ने ${lad} मीटर लंबी सीढ़ी दीवार से 60° का कोण बनाते हुए लगाई। सीढ़ी का निचला सिरा दीवार से कितनी दूर है? कौन-सा त्रिकोणमितीय अनुपात लगेगा, यह चुनकर कारण सहित हल कीजिए।`,
        textEn: `${NAMES_EN[ni]} leans a ladder ${lad} m long against a wall so that it makes an angle of 60° with the ground. How far is the foot of the ladder from the wall? Choose the correct trigonometric ratio and solve with reasoning.`,
        solutionHi: `यहाँ कर्ण (सीढ़ी) ज्ञात है और आधार (दीवार से दूरी) चाहिए, इसलिए cos 60° लगेगा। cos 60° = आधार/${lad} = 1/2, अतः आधार = ${lad}/2 = ${foot} मीटर।`,
        solutionEn: `The hypotenuse (ladder) is known and the base (distance from the wall) is needed, so cos 60° applies. cos 60° = base/${lad} = 1/2, hence base = ${lad}/2 = ${foot} m.` };
    },
    // why/proof: sec² − tan² = 1 from sin² + cos² = 1
    (r) => {
      const [p, q, h] = pick(r, TRIPLES.slice(0, 5));
      return { topicId: "ch08-identities", answer: "1",
        textHi: `यदि sin θ = ${fr(p, h)} है, तो sec²θ − tan²θ का मान निकालिए। साथ में यह भी दिखाइए कि यह सर्वसमिका sin²θ + cos²θ = 1 से कैसे निकलती है — रटने के बजाय कारण लिखिए।`,
        textEn: `If sin θ = ${fr(p, h)}, find the value of sec²θ − tan²θ. Also show how this identity comes from sin²θ + cos²θ = 1 — give the reason instead of just quoting it.`,
        solutionHi: `cos θ = ${fr(q, h)}, इसलिए sec θ = ${fr(h, q)} और tan θ = ${fr(p, q)}। sec²θ − tan²θ = ${fr(h * h, q * q)} − ${fr(p * p, q * q)} = 1। कारण: sin²θ + cos²θ = 1 को cos²θ से भाग देने पर tan²θ + 1 = sec²θ मिलता है।`,
        solutionEn: `cos θ = ${fr(q, h)}, so sec θ = ${fr(h, q)} and tan θ = ${fr(p, q)}. sec²θ − tan²θ = ${fr(h * h, q * q)} − ${fr(p * p, q * q)} = 1. Reason: dividing sin²θ + cos²θ = 1 by cos²θ gives tan²θ + 1 = sec²θ.` };
    },
    // concept-mixing: complementary angles inside an expression
    (r) => {
      const a = pick(r, [20, 25, 35, 40, 50, 65]);
      const b = 90 - a;
      return { topicId: "ch08-identities", answer: "1",
        textHi: `बिना मान निकाले sin²${a}° + sin²${b}° का मान ज्ञात कीजिए। ध्यान दीजिए कि ${a}° + ${b}° = 90° है — इस बात का उपयोग करके पूरा तर्क लिखिए।`,
        textEn: `Without finding individual values, evaluate sin²${a}° + sin²${b}°. Notice that ${a}° + ${b}° = 90° — use this fact and write the full argument.`,
        solutionHi: `${b}° = 90° − ${a}°, इसलिए sin${b}° = sin(90° − ${a}°) = cos${a}°। अतः व्यंजक = sin²${a}° + cos²${a}° = 1।`,
        solutionEn: `${b}° = 90° − ${a}°, so sin${b}° = sin(90° − ${a}°) = cos${a}°. Hence the expression = sin²${a}° + cos²${a}° = 1.` };
    },
    // reverse: tan given, recover sin and cos
    (r) => {
      const [p, q, h] = pick(r, TRIPLES);
      return { topicId: "ch08-ratios", answer: `sin A = ${fr(p, h)}, cos A = ${fr(q, h)}`,
        textHi: `न्यून कोण A के लिए tan A = ${fr(p, q)} है। उल्टा सोचकर sin A और cos A निकालिए — पहले लंब और आधार का अनुपात लिखिए, फिर कर्ण निकालकर आगे बढ़िए।`,
        textEn: `For an acute angle A, tan A = ${fr(p, q)}. Working backwards, find sin A and cos A — first write the ratio of perpendicular to base, then find the hypotenuse and continue.`,
        solutionHi: `tan A = लंब/आधार = ${p}/${q}, इसलिए लंब = ${p}k, आधार = ${q}k मान सकते हैं। कर्ण = √(${p}² + ${q}²)k = ${h}k। अतः sin A = ${fr(p, h)} और cos A = ${fr(q, h)}।`,
        solutionEn: `tan A = perpendicular/base = ${p}/${q}, so take perpendicular = ${p}k and base = ${q}k. Hypotenuse = √(${p}² + ${q}²)k = ${h}k. Hence sin A = ${fr(p, h)} and cos A = ${fr(q, h)}.` };
    },
    // find-the-mistake: (sin + cos)² expanded wrongly
    (r) => {
      const ang = pick(r, [30, 45, 60]);
      const vals: Record<number, [string, string, string]> = {
        30: ["1/2", "√3/2", "1 + √3/2"],
        45: ["1/√2", "1/√2", "2"],
        60: ["√3/2", "1/2", "1 + √3/2"],
      };
      const [s, c, total] = vals[ang];
      return { topicId: "ch08-standard", answer: total,
        textHi: `एक विद्यार्थी कहता है: (sin ${ang}° + cos ${ang}°)² = sin²${ang}° + cos²${ang}° = 1। उसकी गलती कहाँ है? सही मान निकालिए — (a + b)² के विस्तार में कौन-सा पद वह भूल गया?`,
        textEn: `A student claims: (sin ${ang}° + cos ${ang}°)² = sin²${ang}° + cos²${ang}° = 1. Where is the mistake? Find the correct value — which term of the (a + b)² expansion did the student forget?`,
        solutionHi: `गलती: (a + b)² = a² + 2ab + b² होता है, बीच का पद 2ab छूट गया। sin ${ang}° = ${s}, cos ${ang}° = ${c}, इसलिए मान = 1 + 2×${s}×${c} = ${total}।`,
        solutionEn: `The mistake: (a + b)² = a² + 2ab + b², and the middle term 2ab was dropped. sin ${ang}° = ${s} and cos ${ang}° = ${c}, so the value = 1 + 2×${s}×${c} = ${total}.` };
    },
    // pattern: tan of complementary angles multiply to 1
    (r) => {
      const a = pick(r, [15, 25, 35, 40]);
      const b = 90 - a;
      return { topicId: "ch08-identities", answer: "1",
        textHi: `tan ${a}° × tan ${b}° का मान बिना कैलकुलेटर के निकालिए। पैटर्न पहचानिए — ${a}° और ${b}° पूरक कोण हैं। यही बात tan 30° × tan 60° से जाँचकर भी दिखाइए।`,
        textEn: `Find tan ${a}° × tan ${b}° without a calculator. Spot the pattern — ${a}° and ${b}° are complementary angles. Also verify the same fact using tan 30° × tan 60°.`,
        solutionHi: `tan ${b}° = tan(90° − ${a}°) = cot ${a}° = 1/tan ${a}°, इसलिए गुणनफल = 1। जाँच: tan 30° × tan 60° = (1/√3) × √3 = 1 ✓।`,
        solutionEn: `tan ${b}° = tan(90° − ${a}°) = cot ${a}° = 1/tan ${a}°, so the product = 1. Check: tan 30° × tan 60° = (1/√3) × √3 = 1 ✓.` };
    },
    // real-life: kite string at 30°, height of kite
    (r, d) => {
      const len = 2 * ri(r, 15, 30 + d * 5), height = len / 2;
      const ni = ri(r, 0, NAMES.length - 1);
      return { topicId: "ch08-standard", answer: `${height} मीटर`,
        textHi: `${NAMES[ni]} की पतंग की डोर ${len} मीटर लंबी है और डोर ज़मीन से 30° का कोण बनाती है (डोर सीधी तनी मानिए)। पतंग ज़मीन से कितनी ऊँचाई पर है? अनुपात चुनने का कारण लिखकर हल कीजिए।`,
        textEn: `${NAMES_EN[ni]}'s kite string is ${len} m long and makes an angle of 30° with the ground (assume the string is straight and taut). How high is the kite above the ground? Solve, explaining your choice of ratio.`,
        solutionHi: `डोर कर्ण है और ऊँचाई लंब है, इसलिए sin 30° लगेगा। sin 30° = ऊँचाई/${len} = 1/2, अतः ऊँचाई = ${len}/2 = ${height} मीटर।`,
        solutionEn: `The string is the hypotenuse and the height is the perpendicular, so sin 30° applies. sin 30° = height/${len} = 1/2, hence height = ${len}/2 = ${height} m.` };
    },
  ],

  // --------------------------------------------- ch09 Heights and Distances
  ch09: [
    // reverse: height and angle given, distance unknown
    (r, d) => {
      const h = 3 * ri(r, 4, 10 + d);
      return { topicId: "ch09-height-distance", answer: `${h / 3}√3 मीटर`,
        textHi: `एक मीनार ${h} मीटर ऊँची है। ज़मीन के किसी बिंदु से मीनार के शिखर का उन्नयन कोण 60° है। उल्टा सोचकर वह बिंदु मीनार के पाद से कितनी दूर है, निकालिए।`,
        textEn: `A tower is ${h} m high. From a point on the ground, the angle of elevation of the top of the tower is 60°. Working backwards, find how far that point is from the foot of the tower.`,
        solutionHi: `tan 60° = ऊँचाई/दूरी, अर्थात √3 = ${h}/दूरी। इसलिए दूरी = ${h}/√3 = ${h / 3}√3 मीटर।`,
        solutionEn: `tan 60° = height/distance, so √3 = ${h}/distance. Hence distance = ${h}/√3 = ${h / 3}√3 m.` };
    },
    // find-the-mistake: tan inverted in height problem
    (r) => {
      const dist = 10 * ri(r, 2, 5);
      return { topicId: "ch09-height-distance", answer: `${dist}√3 मीटर`,
        textHi: `मीनार के पाद से ${dist} मीटर दूर खड़े व्यक्ति को शिखर का उन्नयन कोण 60° दिखता है। एक विद्यार्थी ने ऊँचाई = ${dist}/√3 मीटर निकाल दी। उसकी गलती बताइए और सही ऊँचाई निकालिए। यह भी सोचिए — 60° पर ऊँचाई दूरी से ज़्यादा होनी चाहिए या कम?`,
        textEn: `A person standing ${dist} m from the foot of a tower sees the angle of elevation of its top as 60°. A student calculated the height as ${dist}/√3 m. Point out the mistake and find the correct height. Also think — at 60°, should the height be more or less than the distance?`,
        solutionHi: `गलती: tan 60° = ऊँचाई/दूरी होता है, विद्यार्थी ने उल्टा भाग दिया। ऊँचाई = दूरी × tan 60° = ${dist} × √3 = ${dist}√3 मीटर। tan 60° = √3 > 1 है, इसलिए ऊँचाई दूरी से ज़्यादा होगी।`,
        solutionEn: `The mistake: tan 60° = height/distance; the student divided the wrong way. Height = distance × tan 60° = ${dist} × √3 = ${dist}√3 m. Since tan 60° = √3 > 1, the height must exceed the distance.` };
    },
    // pattern: same distance, angles 30/45/60, predict heights
    (r, d) => {
      const dist = 10 * ri(r, 2, 4 + d);
      return { topicId: "ch09-height-distance", answer: `${dist}/√3, ${dist} और ${dist}√3 मीटर`,
        textHi: `एक ही बिंदु से, जो मीनार के पाद से ${dist} मीटर दूर है, यदि उन्नयन कोण क्रमशः 30°, 45° और 60° होता तो मीनार की ऊँचाई कितनी-कितनी होती? तीनों निकालकर पैटर्न लिखिए — कोण बढ़ने पर ऊँचाई कैसे बदलती है, और 45° पर ऊँचाई दूरी के बराबर क्यों आती है?`,
        textEn: `From a point ${dist} m from the foot of a tower, what would the height of the tower be if the angle of elevation were 30°, 45° and 60° respectively? Compute all three, describe the pattern of how height changes as the angle grows, and explain why at 45° the height equals the distance.`,
        solutionHi: `ऊँचाई = ${dist} × tan(कोण)। 30° पर ${dist}/√3 मीटर, 45° पर ${dist} मीटर, 60° पर ${dist}√3 मीटर। कोण बढ़ने से tan बढ़ता है, इसलिए ऊँचाई बढ़ती है। tan 45° = 1 है, इसलिए 45° पर ऊँचाई = दूरी।`,
        solutionEn: `Height = ${dist} × tan(angle). At 30° it is ${dist}/√3 m, at 45° it is ${dist} m, at 60° it is ${dist}√3 m. As the angle grows, tan grows, so the height grows. Since tan 45° = 1, at 45° the height equals the distance.` };
    },
    // real-life: walking towards tower, angle 30° -> 60°, distance moved
    (r, d) => {
      const h = 10 * ri(r, 3, 6 + d);
      return { topicId: "ch09-height-distance", answer: `2×${h}/√3 मीटर`,
        textHi: `एक व्यक्ति मीनार की ओर सीधा चलता है। पहले स्थान से शिखर का उन्नयन कोण 30° था, कुछ चलने के बाद 60° हो गया। यदि मीनार ${h} मीटर ऊँची है, तो व्यक्ति कितनी दूरी चला? दोनों स्थानों की मीनार से दूरी अलग-अलग निकालकर हल कीजिए।`,
        textEn: `A person walks straight towards a tower. From the first position the angle of elevation of the top is 30°, and after walking some distance it becomes 60°. If the tower is ${h} m high, how far did the person walk? Solve by finding the distance from the tower at both positions.`,
        solutionHi: `पहली दूरी = ${h}/tan 30° = ${h}√3 मीटर। दूसरी दूरी = ${h}/tan 60° = ${h}/√3 मीटर। चला गया फ़ासला = ${h}√3 − ${h}/√3 = ${h}×2/√3 मीटर।`,
        solutionEn: `First distance = ${h}/tan 30° = ${h}√3 m. Second distance = ${h}/tan 60° = ${h}/√3 m. Distance walked = ${h}√3 − ${h}/√3 = ${h}×2/√3 m.` };
    },
    // why/proof: angle of depression equals angle of elevation
    (r, d) => {
      const h = 10 * ri(r, 2, 5 + d);
      return { topicId: "ch09-height-distance", answer: `${h} मीटर`,
        textHi: `${h} मीटर ऊँची इमारत की छत से ज़मीन पर खड़ी कार का अवनमन कोण 45° है। कार इमारत के पाद से कितनी दूर है? पहले सिद्ध कीजिए कि अवनमन कोण, कार से छत के उन्नयन कोण के बराबर क्यों होता है।`,
        textEn: `From the roof of a building ${h} m high, the angle of depression of a car on the ground is 45°. How far is the car from the foot of the building? First prove why the angle of depression equals the angle of elevation of the roof as seen from the car.`,
        solutionHi: `छत से खींची क्षैतिज रेखा ज़मीन के समांतर है, इसलिए एकांतर अंतः कोण बराबर होते हैं — अवनमन कोण = उन्नयन कोण = 45°। tan 45° = ${h}/दूरी = 1, अतः दूरी = ${h} मीटर।`,
        solutionEn: `The horizontal line from the roof is parallel to the ground, so alternate interior angles are equal — angle of depression = angle of elevation = 45°. tan 45° = ${h}/distance = 1, so distance = ${h} m.` };
    },
    // concept-mixing: building + flagpole, two angles from same point
    (r, d) => {
      const dist = 10 * ri(r, 2, 4 + d);
      return { topicId: "ch09-height-distance", answer: `${dist}(√3 − 1) मीटर`,
        textHi: `एक इमारत के ऊपर झंडा-स्तंभ लगा है। इमारत के पाद से ${dist} मीटर दूर बिंदु से इमारत की छत का उन्नयन कोण 45° और झंडा-स्तंभ के शिखर का उन्नयन कोण 60° है। झंडा-स्तंभ की लंबाई निकालिए — पहले छत तक की ऊँचाई, फिर शिखर तक की, फिर अंतर।`,
        textEn: `A flagpole stands on top of a building. From a point ${dist} m from the foot of the building, the angle of elevation of the roof is 45° and of the top of the flagpole is 60°. Find the length of the flagpole — first the height up to the roof, then up to the top, then the difference.`,
        solutionHi: `छत तक ऊँचाई = ${dist} × tan 45° = ${dist} मीटर। शिखर तक ऊँचाई = ${dist} × tan 60° = ${dist}√3 मीटर। झंडा-स्तंभ = ${dist}√3 − ${dist} = ${dist}(√3 − 1) मीटर।`,
        solutionEn: `Height up to the roof = ${dist} × tan 45° = ${dist} m. Height up to the top = ${dist} × tan 60° = ${dist}√3 m. Flagpole = ${dist}√3 − ${dist} = ${dist}(√3 − 1) m.` };
    },
    // reverse: shadow lengthens as sun drops, find height from shadow difference
    (r, d) => {
      const diff = 10 * ri(r, 2, 5 + d);
      return { topicId: "ch09-height-distance", answer: `${diff}×√3/2 मीटर`,
        textHi: `एक खंभे की परछाईं सुबह सूर्य के 60° उन्नयन पर छोटी थी और बाद में 30° उन्नयन पर ${diff} मीटर लंबी हो गई। खंभे की ऊँचाई निकालिए। संकेत: दोनों परछाइयों को ऊँचाई के रूप में लिखकर अंतर लीजिए।`,
        textEn: `The shadow of a pole was short when the sun's elevation was 60°, and later, at an elevation of 30°, the shadow became ${diff} m longer. Find the height of the pole. Hint: write both shadows in terms of the height and take the difference.`,
        solutionHi: `ऊँचाई h मानिए। 60° पर परछाईं = h/√3, 30° पर परछाईं = h√3। अंतर = h√3 − h/√3 = 2h/√3 = ${diff}, इसलिए h = ${diff}×√3/2 मीटर।`,
        solutionEn: `Let the height be h. At 60° the shadow is h/√3; at 30° it is h√3. Difference = h√3 − h/√3 = 2h/√3 = ${diff}, so h = ${diff}×√3/2 m.` };
    },
    // find-the-mistake: forgetting observer's eye height
    (r, d) => {
      const eye = pick(r, [1.5, 1.6, 1.7, 1.8]);
      const dist = 10 * ri(r, 2, 4 + d);
      return { topicId: "ch09-height-distance", answer: `${dist} + ${eye} = ${dist + eye} मीटर`,
        textHi: `${eye} मीटर ऊँचा व्यक्ति एक पेड़ से ${dist} मीटर दूर खड़ा है और पेड़ के शिखर का उन्नयन कोण 45° देखता है। एक विद्यार्थी ने पेड़ की ऊँचाई ${dist} मीटर लिख दी। क्या छूट गया? सही ऊँचाई निकालिए।`,
        textEn: `A person ${eye} m tall stands ${dist} m from a tree and sees the angle of elevation of the top of the tree as 45°. A student wrote the height of the tree as ${dist} m. What was missed? Find the correct height.`,
        solutionHi: `छूट गया: कोण आँख से मापा गया है, ज़मीन से नहीं। आँख से ऊपर का भाग = ${dist} × tan 45° = ${dist} मीटर। पूरी ऊँचाई = ${dist} + ${eye} = ${dist + eye} मीटर।`,
        solutionEn: `What was missed: the angle is measured from the eye, not from the ground. Height above eye level = ${dist} × tan 45° = ${dist} m. Total height = ${dist} + ${eye} = ${dist + eye} m.` };
    },
    // real-life: width of river from bridge, angle of depression
    (r, d) => {
      const h = 5 * ri(r, 2, 6 + d);
      return { topicId: "ch09-height-distance", answer: `${h}√3 मीटर`,
        textHi: `नदी के ऊपर बने पुल के एक सिरे से, जो पानी की सतह से ${h} मीटर ऊँचा है, दूसरे किनारे का अवनमन कोण 30° है। नदी की चौड़ाई निकालिए। चित्र मन में बनाकर बताइए कि कौन-सी भुजा लंब है और कौन-सी आधार।`,
        textEn: `From one end of a bridge over a river, ${h} m above the water surface, the angle of depression of the opposite bank is 30°. Find the width of the river. Picture the diagram and state which side is the perpendicular and which is the base.`,
        solutionHi: `पुल की ऊँचाई लंब (${h} मीटर) है और नदी की चौड़ाई आधार है। tan 30° = ${h}/चौड़ाई, अर्थात 1/√3 = ${h}/चौड़ाई, इसलिए चौड़ाई = ${h}√3 मीटर।`,
        solutionEn: `The bridge height is the perpendicular (${h} m) and the river width is the base. tan 30° = ${h}/width, so 1/√3 = ${h}/width, giving width = ${h}√3 m.` };
    },
    // concept-mixing: two towers facing each other / complementary angles
    (r, d) => {
      const h = 10 * ri(r, 3, 6 + d);
      return { topicId: "ch09-height-distance", answer: `दूरी ${h}/√3 मीटर, उन्नयन कोण 60°`,
        textHi: `${h} मीटर ऊँची मीनार के शिखर से ज़मीन पर स्थित बिंदु का अवनमन कोण 60° है, और उसी बिंदु से मीनार के शिखर का उन्नयन कोण भी मापा गया। बिंदु मीनार के पाद से कितनी दूर है, और उन्नयन कोण कितना होगा? दोनों कोणों का संबंध समझाकर हल कीजिए।`,
        textEn: `From the top of a tower ${h} m high, the angle of depression of a point on the ground is 60°, and from that same point the angle of elevation of the top of the tower is also measured. How far is the point from the foot of the tower, and what is the angle of elevation? Solve by explaining the relation between the two angles.`,
        solutionHi: `अवनमन कोण = उन्नयन कोण = 60° (एकांतर कोण)। tan 60° = ${h}/दूरी, इसलिए दूरी = ${h}/√3 मीटर।`,
        solutionEn: `Angle of depression = angle of elevation = 60° (alternate angles). tan 60° = ${h}/distance, so distance = ${h}/√3 m.` };
    },
  ],

  // ------------------------------------------------------------- ch10 Circles
  ch10: [
    // reverse: OP and radius given, tangent length unknown
    (r) => {
      const [rad, tan, op] = pick(r, TRIPLES);
      return { topicId: "ch10-tangent", answer: `${tan} सेमी`,
        textHi: `वृत्त के केंद्र O से बाह्य बिंदु P की दूरी OP = ${op} सेमी है और वृत्त की त्रिज्या ${rad} सेमी है। P से खींची स्पर्श रेखा की लंबाई निकालिए। पहले लिखिए कि स्पर्श-बिंदु पर त्रिज्या और स्पर्श रेखा के बीच कोण कितना होता है और क्यों यह जानकारी ज़रूरी है।`,
        textEn: `The distance from the centre O of a circle to an external point P is OP = ${op} cm and the radius of the circle is ${rad} cm. Find the length of the tangent drawn from P. First state the angle between the radius and the tangent at the point of contact, and why this fact is needed.`,
        solutionHi: `स्पर्श-बिंदु पर त्रिज्या ⊥ स्पर्श रेखा, इसलिए समकोण त्रिभुज बनता है जिसमें OP कर्ण है। स्पर्श रेखा = √(OP² − त्रिज्या²) = √(${op}² − ${rad}²) = √${op * op - rad * rad} = ${tan} सेमी।`,
        solutionEn: `The radius is perpendicular to the tangent at the point of contact, forming a right triangle with OP as hypotenuse. Tangent length = √(OP² − radius²) = √(${op}² − ${rad}²) = √${op * op - rad * rad} = ${tan} cm.` };
    },
    // find-the-mistake: tangent length = OP − radius
    (r) => {
      const [rad, tan, op] = pick(r, TRIPLES.slice(0, 5));
      return { topicId: "ch10-tangent", answer: `${tan} सेमी`,
        textHi: `त्रिज्या ${rad} सेमी वाले वृत्त के केंद्र से ${op} सेमी दूर बिंदु P से स्पर्श रेखा खींची गई। एक विद्यार्थी ने स्पर्श रेखा की लंबाई ${op} − ${rad} = ${op - rad} सेमी लिख दी। उसकी गलती समझाइए और सही लंबाई निकालिए।`,
        textEn: `A tangent is drawn from a point P, ${op} cm from the centre of a circle of radius ${rad} cm. A student wrote the length of the tangent as ${op} − ${rad} = ${op - rad} cm. Explain the mistake and find the correct length.`,
        solutionHi: `गलती: स्पर्श रेखा, OP का बचा हुआ हिस्सा नहीं है; त्रिज्या, स्पर्श रेखा और OP समकोण त्रिभुज बनाते हैं। सही लंबाई = √(${op}² − ${rad}²) = ${tan} सेमी। घटाव तभी होता जब तीनों एक ही रेखा पर होते।`,
        solutionEn: `The mistake: the tangent is not the leftover part of OP; the radius, tangent and OP form a right triangle. Correct length = √(${op}² − ${rad}²) = ${tan} cm. Subtraction would apply only if all three lay on one line.` };
    },
    // pattern: tangent lengths for scaled triples
    (r) => {
      const k = ri(r, 1, 3);
      const seq = [4 * k, 8 * k, 12 * k].join(", ");
      const fourth = 16 * k;
      return { topicId: "ch10-two-tangents", answer: `${fourth} सेमी`,
        textHi: `तीन वृत्तों की त्रिज्याएँ ${3 * k}, ${6 * k} और ${9 * k} सेमी हैं। हर वृत्त के केंद्र से क्रमशः ${5 * k}, ${10 * k} और ${15 * k} सेमी दूर बिंदु से स्पर्श रेखा खींचने पर लंबाइयाँ ${seq} सेमी आईं। पैटर्न पहचानकर बताइए — त्रिज्या ${12 * k} सेमी वाले वृत्त के केंद्र से ${20 * k} सेमी दूर बिंदु से स्पर्श रेखा कितनी लंबी होगी? कारण भी लिखिए, सिर्फ़ पैटर्न नहीं।`,
        textEn: `Three circles have radii ${3 * k}, ${6 * k} and ${9 * k} cm. Tangents drawn from points ${5 * k}, ${10 * k} and ${15 * k} cm from their centres respectively have lengths ${seq} cm. Spot the pattern and find the tangent length from a point ${20 * k} cm from the centre of a circle of radius ${12 * k} cm. Give the reason too, not just the pattern.`,
        solutionHi: `स्पर्श रेखा = √(दूरी² − त्रिज्या²)। त्रिज्या और दूरी दोनों एक ही गुणक से बढ़ रहे हैं, इसलिए स्पर्श रेखा भी उसी गुणक से बढ़ती है: ${fourth} सेमी। जाँच: √((${20 * k})² − (${12 * k})²) = √${400 * k * k - 144 * k * k} = ${fourth} सेमी।`,
        solutionEn: `Tangent length = √(distance² − radius²). Radius and distance scale by the same factor, so the tangent length scales by that factor too: ${fourth} cm. Check: √((${20 * k})² − (${12 * k})²) = √${400 * k * k - 144 * k * k} = ${fourth} cm.` };
    },
    // real-life: rope from a point to a circular well / tangent length
    (r, d) => {
      const [rad, tan, op] = pick(r, [[6, 8, 10], [9, 12, 15], [12, 16, 20], [5, 12, 13]] as const);
      const ni = ri(r, 0, NAMES.length - 1);
      return { topicId: "ch10-tangent", answer: `${tan} मीटर`,
        textHi: `गोल कुएँ की त्रिज्या ${rad} मीटर है। ${NAMES[ni]} कुएँ के केंद्र से ${op} मीटर दूर खड़ा होकर कुएँ के किनारे को छूती हुई सीधी रस्सी तानता है। रस्सी की लंबाई कितनी होगी? चित्र का तर्क लिखकर हल कीजिए — रस्सी स्पर्श रेखा क्यों है?`,
        textEn: `A circular well has radius ${rad} m. ${NAMES_EN[ni]} stands ${op} m from the centre of the well and stretches a straight rope that just touches the edge of the well. How long is the rope? Solve with the reasoning of the figure — why is the rope a tangent?`,
        solutionHi: `रस्सी कुएँ को सिर्फ़ एक बिंदु पर छूती है, इसलिए वह स्पर्श रेखा है और त्रिज्या उस पर लंब है। रस्सी = √(${op}² − ${rad}²) = √${op * op - rad * rad} = ${tan} मीटर।`,
        solutionEn: `The rope touches the well at exactly one point, so it is a tangent and the radius to that point is perpendicular to it. Rope length = √(${op}² − ${rad}²) = √${op * op - rad * rad} = ${tan} m.` };
    },
    // why/proof: two tangents equal + angle between them supplementary
    (r) => {
      const central = pick(r, [70, 80, 90, 100, 110, 120]);
      const between = 180 - central;
      return { topicId: "ch10-two-tangents", answer: `${between}°`,
        textHi: `बाह्य बिंदु P से वृत्त पर PA और PB दो स्पर्श रेखाएँ हैं, O केंद्र है। यदि ∠AOB = ${central}° है, तो ∠APB कितना होगा? साथ में यह भी समझाइए कि PA = PB क्यों होता है — दोनों समकोण त्रिभुजों की सर्वांगसमता से तर्क दीजिए।`,
        textEn: `PA and PB are two tangents from an external point P to a circle with centre O. If ∠AOB = ${central}°, what is ∠APB? Also explain why PA = PB, arguing from the congruence of the two right triangles.`,
        solutionHi: `OA ⊥ PA और OB ⊥ PB, इसलिए ∠OAP = ∠OBP = 90°। चतुर्भुज OAPB के कोणों का योग 360° है, अतः ∠APB = 360° − 90° − 90° − ${central}° = ${between}°। △OAP और △OBP में OA = OB, OP उभयनिष्ठ और समकोण बराबर हैं, इसलिए त्रिभुज सर्वांगसम हैं और PA = PB।`,
        solutionEn: `OA ⊥ PA and OB ⊥ PB, so ∠OAP = ∠OBP = 90°. The angles of quadrilateral OAPB sum to 360°, hence ∠APB = 360° − 90° − 90° − ${central}° = ${between}°. In △OAP and △OBP, OA = OB, OP is common and the right angles are equal, so the triangles are congruent and PA = PB.` };
    },
    // concept-mixing: circumscribed quadrilateral, opposite sides sums equal
    (r, d) => {
      const a = ri(r, 5, 9 + d), b = ri(r, 6, 11), c = ri(r, 7, 12);
      const dd = a + c - b;
      return { topicId: "ch10-two-tangents", answer: `${dd} सेमी`,
        textHi: `एक चतुर्भुज किसी वृत्त के परिगत है (चारों भुजाएँ वृत्त को स्पर्श करती हैं)। उसकी तीन क्रमागत भुजाएँ ${a} सेमी, ${b} सेमी और ${c} सेमी हैं। चौथी भुजा निकालिए। पहले यह सिद्ध कीजिए कि परिगत चतुर्भुज की सम्मुख भुजाओं के योग बराबर क्यों होते हैं।`,
        textEn: `A quadrilateral circumscribes a circle (all four sides touch the circle). Three consecutive sides are ${a} cm, ${b} cm and ${c} cm. Find the fourth side. First prove why the sums of opposite sides of a circumscribed quadrilateral are equal.`,
        solutionHi: `एक ही बाह्य बिंदु से खींची दो स्पर्श रेखाएँ बराबर होती हैं; चारों शीर्षों पर यह लगाने से सम्मुख भुजाओं के योग बराबर निकलते हैं। अतः ${a} + ${c} = ${b} + चौथी भुजा, चौथी भुजा = ${a + c} − ${b} = ${dd} सेमी।`,
        solutionEn: `Two tangents from the same external point are equal; applying this at all four vertices shows the sums of opposite sides are equal. Hence ${a} + ${c} = ${b} + fourth side, so the fourth side = ${a + c} − ${b} = ${dd} cm.` };
    },
    // reverse: tangent length and radius given, OP unknown
    (r) => {
      const [rad, tan, op] = pick(r, TRIPLES);
      return { topicId: "ch10-tangent", answer: `${op} सेमी`,
        textHi: `बाह्य बिंदु P से खींची स्पर्श रेखा की लंबाई ${tan} सेमी है और वृत्त की त्रिज्या ${rad} सेमी है। उल्टा सोचकर केंद्र O से P की दूरी OP निकालिए।`,
        textEn: `The tangent drawn from an external point P is ${tan} cm long and the radius of the circle is ${rad} cm. Working backwards, find the distance OP from the centre O to P.`,
        solutionHi: `त्रिज्या ⊥ स्पर्श रेखा, इसलिए OP कर्ण है: OP² = ${rad}² + ${tan}² = ${rad * rad + tan * tan}, अतः OP = ${op} सेमी।`,
        solutionEn: `The radius is perpendicular to the tangent, so OP is the hypotenuse: OP² = ${rad}² + ${tan}² = ${rad * rad + tan * tan}, hence OP = ${op} cm.` };
    },
    // find-the-mistake: angle between tangents taken equal to central angle
    (r) => {
      const central = pick(r, [60, 80, 100, 120]);
      const between = 180 - central;
      return { topicId: "ch10-two-tangents", answer: `${between}°`,
        textHi: `बाह्य बिंदु P से खींची दो स्पर्श रेखाओं के स्पर्श-बिंदु A और B हैं, O केंद्र है और ∠AOB = ${central}° है। एक विद्यार्थी ने ∠APB भी ${central}° लिख दिया। उसकी गलती बताइए और सही ∠APB निकालिए।`,
        textEn: `The points of contact of two tangents from an external point P are A and B, O is the centre, and ∠AOB = ${central}°. A student wrote ∠APB = ${central}° as well. Point out the mistake and find the correct ∠APB.`,
        solutionHi: `गलती: ∠APB और ∠AOB बराबर नहीं, संपूरक होते हैं, क्योंकि ∠OAP = ∠OBP = 90° और चतुर्भुज के कोणों का योग 360° है। ∠APB = 180° − ${central}° = ${between}°।`,
        solutionEn: `The mistake: ∠APB and ∠AOB are not equal but supplementary, because ∠OAP = ∠OBP = 90° and the quadrilateral's angles sum to 360°. ∠APB = 180° − ${central}° = ${between}°.` };
    },
    // concept-mixing: incircle tangent lengths in a triangle
    (r, d) => {
      const x = ri(r, 3, 7 + d), y = ri(r, 4, 8), z = ri(r, 5, 9);
      const a = y + z, b = z + x, c = x + y;
      return { topicId: "ch10-two-tangents", answer: `${x} सेमी`,
        textHi: `त्रिभुज की भुजाएँ ${a} सेमी, ${b} सेमी और ${c} सेमी हैं और उसके अंदर एक वृत्त तीनों भुजाओं को स्पर्श करता है। एक शीर्ष से, जिसके सामने की भुजा ${a} सेमी है, स्पर्श-बिंदु तक की दूरी निकालिए। संकेत: एक ही शीर्ष से दो स्पर्श रेखाएँ बराबर होती हैं — तीन अज्ञात मानकर हल कीजिए।`,
        textEn: `A triangle has sides ${a} cm, ${b} cm and ${c} cm, and a circle inside it touches all three sides. Find the distance from the vertex opposite the side of length ${a} cm to a point of contact. Hint: the two tangents from one vertex are equal — set up three unknowns and solve.`,
        solutionHi: `तीनों शीर्षों से स्पर्श-दूरियाँ x, y, z मानिए। तब y + z = ${a}, z + x = ${b}, x + y = ${c}। तीनों जोड़ने पर x + y + z = ${x + y + z}, इसलिए x = ${x + y + z} − ${a} = ${x} सेमी।`,
        solutionEn: `Let the tangent lengths from the three vertices be x, y, z. Then y + z = ${a}, z + x = ${b}, x + y = ${c}. Adding gives x + y + z = ${x + y + z}, so x = ${x + y + z} − ${a} = ${x} cm.` };
    },
    // concept-mixing: chord of outer circle tangent to inner concentric circle
    (r) => {
      const [inner, half, outer] = pick(r, TRIPLES.slice(0, 5));
      const chord = 2 * half;
      return { topicId: "ch10-tangent", answer: `${chord} सेमी`,
        textHi: `दो संकेंद्रीय वृत्तों की त्रिज्याएँ ${outer} सेमी और ${inner} सेमी हैं। बड़े वृत्त की एक जीवा छोटे वृत्त को स्पर्श करती है। जीवा की लंबाई निकालिए — पहले बताइए कि केंद्र से जीवा पर लंब, जीवा को क्यों समद्विभाजित करता है और उसकी लंबाई कितनी है।`,
        textEn: `Two concentric circles have radii ${outer} cm and ${inner} cm. A chord of the larger circle touches the smaller circle. Find the length of the chord — first explain why the perpendicular from the centre bisects the chord, and state its length.`,
        solutionHi: `जीवा छोटे वृत्त की स्पर्श रेखा है, इसलिए केंद्र से स्पर्श-बिंदु तक की रेखा (लंबाई ${inner} सेमी) जीवा पर लंब है, और केंद्र से जीवा पर लंब जीवा को समद्विभाजित करता है। आधी जीवा = √(${outer}² − ${inner}²) = ${half} सेमी, अतः पूरी जीवा = ${chord} सेमी।`,
        solutionEn: `The chord is a tangent to the smaller circle, so the line from the centre to the point of contact (length ${inner} cm) is perpendicular to the chord, and a perpendicular from the centre bisects a chord. Half the chord = √(${outer}² − ${inner}²) = ${half} cm, so the whole chord = ${chord} cm.` };
    },
  ],
};
