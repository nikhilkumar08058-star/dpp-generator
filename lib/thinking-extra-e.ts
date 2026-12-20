// Thinking-angle templates (set E): chapters ch06–ch10.
// Angles rotate: reverse, galti-pakdo, pattern, asli-zindagi, kyon-proof,
// do-concept, andaza/estimate, table/graph/diagram padho, statement
// sahi-galat tark ke saath. Every answer is computed in code.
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
  const g = gcd(a, b) || 1; const x = a / g, y = b / g;
  return y === 1 ? String(x) : `${x}/${y}`;
};
const ap = (x: number, n = 2) => x.toFixed(n);
const NAMES: readonly (readonly [string, string])[] = [
  ["रमेश", "Ramesh"], ["सुनीता", "Sunita"], ["अमित", "Amit"], ["पूजा", "Pooja"],
  ["विकास", "Vikas"], ["नेहा", "Neha"], ["सुरेश", "Suresh"], ["काजल", "Kajal"],
  ["रोहित", "Rohit"], ["अंजली", "Anjali"], ["मोहन", "Mohan"], ["गीता", "Geeta"],
];
const D = (topicId: string, direction: string, answer: string, textHi: string, textEn: string,
  solutionHi: string, solutionEn: string): Draft =>
  ({ topicId, textHi, textEn, answer, solutionHi, solutionEn, direction });
const TRIPLES: readonly (readonly [number, number, number])[] = [
  [3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15],
];

export const THINKING_EXTRA_E: Record<string, Template[]> = {
  // ================= ch06 Triangles =================
  ch06: [
    // reverse: area ratio -> side ratio
    (r) => {
      const [p, q] = pick(r, [[2, 3], [3, 2], [3, 4], [4, 5], [5, 3]] as const);
      const base = ri(r, 2, 6), small = q * base, large = p * base;
      return D("ch06-similar", "reverse", `${large} सेमी, परिमाप अनुपात ${p}:${q}`,
        `दो समरूप त्रिभुजों के क्षेत्रफलों का अनुपात ${p * p}:${q * q} है। छोटे त्रिभुज की एक भुजा ${small} सेमी है। बड़े त्रिभुज की संगत भुजा और परिमापों का अनुपात निकालिए। परिमाप अनुपात ${p * p}:${q * q} क्यों नहीं है, यह भी लिखिए।`,
        `The areas of two similar triangles are in the ratio ${p * p}:${q * q}. One side of the smaller triangle is ${small} cm. Find the corresponding side of the larger triangle and the ratio of their perimeters. Also explain why the perimeter ratio is not ${p * p}:${q * q}.`,
        `क्षेत्रफल अनुपात भुजा अनुपात का वर्ग होता है, इसलिए भुजा अनुपात ${p}:${q} है। संगत भुजा = ${small} × ${p}/${q} = ${large} सेमी। परिमाप लंबाई है, इसलिए उसका अनुपात भी ${p}:${q} है, वर्ग वाला नहीं।`,
        `The area ratio is the square of the side ratio, so the side ratio is ${p}:${q}. The corresponding side is ${small} × ${p}/${q} = ${large} cm. Perimeter is a length, so its ratio is also ${p}:${q}, not the squared ratio.`);
    },
    // galti-pakdo: area scaling taken as linear
    (r) => {
      const k = ri(r, 2, 4), b = ri(r, 4, 9), h = ri(r, 3, 8);
      const area = (b * h) / 2, big = k * k * area;
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch06-similar", "mistake", `${big} वर्ग सेमी`,
        `एक त्रिभुज का आधार ${b} सेमी, ऊँचाई ${h} सेमी है। उसके समरूप त्रिभुज की हर भुजा ${k} गुनी है। ${nHi} कहता है क्षेत्रफल भी ${k} गुना होगा। गलती पकड़िए और सही क्षेत्रफल निकालिए।`,
        `A triangle has base ${b} cm and height ${h} cm. Every side of a triangle similar to it is ${k} times as long. ${nEn} says its area will also be ${k} times as much. Spot the mistake and find the correct area.`,
        `आधार और ऊँचाई दोनों ${k} गुने होते हैं, इसलिए क्षेत्रफल ${k}² = ${k * k} गुना होता है। छोटा क्षेत्रफल ${area} वर्ग सेमी है, इसलिए बड़ा क्षेत्रफल ${k * k} × ${area} = ${big} वर्ग सेमी है।`,
        `Both the base and the height become ${k} times as long, so the area becomes ${k}² = ${k * k} times as much. The smaller area is ${area} cm², so the larger area is ${k * k} × ${area} = ${big} cm².`);
    },
    // pattern: repeated midpoint segments
    (r) => {
      const L = pick(r, [32, 48, 64, 80]);
      const seq = [L / 2, L / 4, L / 8];
      return D("ch06-bpt", "pattern", `${L / 16} सेमी`,
        `त्रिभुज ABC में BC = ${L} सेमी है। भुजाओं के मध्य-बिंदुओं को जोड़ने से BC के समांतर खंड ${seq[0]} सेमी, फिर उसी तरह ${seq[1]} सेमी, फिर ${seq[2]} सेमी मिलते हैं। अगला खंड कितना होगा? हर बार आधा क्यों होता है, कारण लिखिए।`,
        `In triangle ABC, BC = ${L} cm. Joining midpoints gives a segment parallel to BC of length ${seq[0]} cm, then similarly ${seq[1]} cm, then ${seq[2]} cm. How long is the next segment? Explain why it halves each time.`,
        `मध्य-बिंदुओं को जोड़ने वाला खंड तीसरी भुजा का आधा होता है। इसलिए अगला खंड ${seq[2]} ÷ 2 = ${L / 16} सेमी होगा।`,
        `The segment joining two midpoints is half the third side. So the next segment is ${seq[2]} ÷ 2 = ${L / 16} cm.`);
    },
    // asli-zindagi: shadow of a tree
    (r) => {
      const pole = ri(r, 2, 5), ratio = ri(r, 2, 5), poleShadow = ri(r, 2, 6);
      const treeShadow = poleShadow * ratio, tree = pole * ratio;
      return D("ch06-similar", "real-life", `${tree} मीटर`,
        `धूप में ${pole} मीटर ऊँचे खंभे की परछाईं ${poleShadow} मीटर है। उसी समय पेड़ की परछाईं ${treeShadow} मीटर है। पेड़ की ऊँचाई निकालिए और बताइए कि दोनों त्रिभुज समरूप क्यों हैं।`,
        `In sunlight, a pole ${pole} m high casts a shadow ${poleShadow} m long. At the same time a tree casts a shadow ${treeShadow} m long. Find the height of the tree and explain why the two triangles are similar.`,
        `सूरज की किरणें समांतर हैं, इसलिए ऊँचाई और परछाईं के कोण बराबर हैं; दोनों समकोण त्रिभुज समरूप हैं। पेड़ की ऊँचाई = ${pole} × ${treeShadow}/${poleShadow} = ${tree} मीटर।`,
        `The sun's rays are parallel, so the angles with the shadows are equal; the two right triangles are similar. The tree's height is ${pole} × ${treeShadow}/${poleShadow} = ${tree} m.`);
    },
    // kyon-proof: converse of BPT
    (r) => {
      const a = ri(r, 2, 6), b = ri(r, 2, 6), k = ri(r, 2, 4);
      const AD = a * k, DB = b * k, AE = a * (k + 1), EC = b * (k + 1);
      return D("ch06-bpt", "why-proof", `DE ∥ BC`,
        `त्रिभुज ABC में D, AB पर और E, AC पर है। AD = ${AD}, DB = ${DB}, AE = ${AE}, EC = ${EC} सेमी है। सिद्ध कीजिए कि DE ∥ BC है। आपने आधारभूत आनुपातिकता प्रमेय का कौन-सा रूप इस्तेमाल किया?`,
        `In triangle ABC, D is on AB and E is on AC, with AD = ${AD}, DB = ${DB}, AE = ${AE} and EC = ${EC} cm. Prove that DE ∥ BC. Which form of the Basic Proportionality Theorem did you use?`,
        `AD/DB = ${AD}/${DB} = ${frac(a, b)} और AE/EC = ${AE}/${EC} = ${frac(a, b)}। दोनों अनुपात बराबर हैं, इसलिए BPT के विलोम से DE ∥ BC है।`,
        `AD/DB = ${AD}/${DB} = ${frac(a, b)} and AE/EC = ${AE}/${EC} = ${frac(a, b)}. The ratios are equal, so by the converse of the BPT, DE ∥ BC.`);
    },
    // do-concept: similarity + Pythagoras
    (r) => {
      const [a, b, c] = pick(r, TRIPLES), k = ri(r, 2, 4);
      return D("ch06-similar", "two-concept", `कर्ण ${c * k} सेमी, परिमाप ${(a + b + c) * k} सेमी`,
        `एक समकोण त्रिभुज की लंब भुजाएँ ${a} सेमी और ${b} सेमी हैं। उसके समरूप त्रिभुज की हर भुजा ${k} गुनी है। बड़े त्रिभुज का कर्ण और परिमाप निकालिए।`,
        `The legs of a right triangle are ${a} cm and ${b} cm. Every side of a triangle similar to it is ${k} times as long. Find the hypotenuse and perimeter of the larger triangle.`,
        `छोटा कर्ण √(${a}² + ${b}²) = ${c} सेमी है। समरूपता से बड़ा कर्ण ${k} × ${c} = ${c * k} सेमी और परिमाप ${k} × (${a} + ${b} + ${c}) = ${(a + b + c) * k} सेमी है।`,
        `The smaller hypotenuse is √(${a}² + ${b}²) = ${c} cm. By similarity the larger hypotenuse is ${k} × ${c} = ${c * k} cm and its perimeter is ${k} × (${a} + ${b} + ${c}) = ${(a + b + c) * k} cm.`);
    },
    // andaza: photo scale with measurement error
    (r) => {
      const cm = ri(r, 6, 14), per = pick(r, [2, 3, 4, 5]);
      const h = cm * per, lo = (cm - 0.5) * per, hi = (cm + 0.5) * per;
      return D("ch06-similar", "estimate", `लगभग ${h} मीटर (${lo}–${hi} मीटर)`,
        `फ़ोटो में इमारत ${cm} सेमी ऊँची दिखती है और पैमाना है 1 सेमी = ${per} मीटर। इमारत की ऊँचाई का अंदाज़ा लगाइए। अगर नाप में आधा सेमी की गलती हो सकती है, तो असली ऊँचाई किस सीमा में होगी?`,
        `In a photograph a building appears ${cm} cm tall and the scale is 1 cm = ${per} m. Estimate the building's height. If the measurement could be off by half a centimetre, within what range does the true height lie?`,
        `अंदाज़ा ${cm} × ${per} = ${h} मीटर है। आधा सेमी की गलती असली नाप में ${per / 2} मीटर की गलती बनती है, इसलिए ऊँचाई ${lo} से ${hi} मीटर के बीच है।`,
        `The estimate is ${cm} × ${per} = ${h} m. An error of half a centimetre becomes ${per / 2} m in real size, so the height lies between ${lo} m and ${hi} m.`);
    },
    // table padho: corresponding sides
    (r) => {
      const k = ri(r, 2, 4), a = ri(r, 3, 7), b = ri(r, 4, 9), c = ri(r, 5, 10);
      return D("ch06-criteria", "table-graph", `x = ${c * k} सेमी, अनुपात 1:${k}`,
        `तालिका पढ़िए — त्रिभुज PQR की भुजाएँ ${a}, ${b}, ${c} सेमी और त्रिभुज XYZ की संगत भुजाएँ ${a * k}, ${b * k}, x सेमी हैं। x निकालिए और बताइए कि किस समरूपता कसौटी से दोनों समरूप हैं।`,
        `Read the table: the sides of triangle PQR are ${a}, ${b}, ${c} cm and the corresponding sides of triangle XYZ are ${a * k}, ${b * k}, x cm. Find x and state by which similarity criterion the triangles are similar.`,
        `पहली दो संगत भुजाओं का अनुपात 1:${k} है, इसलिए x = ${k} × ${c} = ${c * k} सेमी। तीनों संगत भुजाएँ समान अनुपात में हैं, इसलिए SSS समरूपता कसौटी लागू होती है।`,
        `The first two pairs of corresponding sides are in the ratio 1:${k}, so x = ${k} × ${c} = ${c * k} cm. All three pairs are in the same ratio, so the SSS similarity criterion applies.`);
    },
    // statement sahi-galat: equilateral vs isosceles
    (r) => {
      const [a1, a2] = pick(r, [[50, 70], [40, 65], [55, 75]] as const);
      const t1 = 180 - 2 * a1, t2 = 180 - 2 * a2;
      return D("ch06-criteria", "statement", `पहला सही, दूसरा गलत`,
        `कथन जाँचिए — (i) सभी समबाहु त्रिभुज आपस में समरूप होते हैं। (ii) सभी समद्विबाहु त्रिभुज आपस में समरूप होते हैं। हर कथन सही या गलत लिखिए और दूसरे के लिए कोणों वाला एक उल्टा उदाहरण दीजिए।`,
        `Check the statements: (i) All equilateral triangles are similar to each other. (ii) All isosceles triangles are similar to each other. Mark each true or false, and give a counterexample with angles for the second.`,
        `(i) सही है, क्योंकि हर समबाहु त्रिभुज के कोण 60°, 60°, 60° होते हैं। (ii) गलत है — कोण ${a1}°, ${a1}°, ${t1}° वाला समद्विबाहु त्रिभुज कोण ${a2}°, ${a2}°, ${t2}° वाले के समरूप नहीं है, क्योंकि संगत कोण बराबर नहीं हैं।`,
        `(i) is true, since every equilateral triangle has angles 60°, 60°, 60°. (ii) is false: an isosceles triangle with angles ${a1}°, ${a1}°, ${t1}° is not similar to one with angles ${a2}°, ${a2}°, ${t2}°, because corresponding angles are not equal.`);
    },
    // reverse: perimeter ratio -> side
    (r) => {
      const [p, q] = pick(r, [[3, 5], [2, 5], [4, 7], [5, 8]] as const);
      const unit = ri(r, 4, 9), side = q * unit, big = p * unit;
      return D("ch06-similar", "reverse", `${big} सेमी`,
        `दो समरूप त्रिभुजों के परिमाप ${p * unit * 3} सेमी और ${q * unit * 3} सेमी हैं (बड़ा पहले)। छोटे त्रिभुज की एक भुजा ${side} सेमी है। बड़े त्रिभुज की संगत भुजा निकालिए।`,
        `The perimeters of two similar triangles are ${p * unit * 3} cm and ${q * unit * 3} cm (larger first). One side of the smaller triangle is ${side} cm. Find the corresponding side of the larger triangle.`,
        `परिमाप अनुपात ${p}:${q} ही भुजा अनुपात है। संगत भुजा = ${side} × ${p}/${q} = ${big} सेमी।`,
        `The perimeter ratio ${p}:${q} is also the side ratio. The corresponding side is ${side} × ${p}/${q} = ${big} cm.`);
    },
    // galti-pakdo: correspondence order
    (r) => {
      const k = ri(r, 2, 3), ab = ri(r, 4, 8), bc = ab + ri(r, 2, 5), ca = bc + ri(r, 1, 4);
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch06-criteria", "mistake", `EF = ${bc * k} सेमी`,
        `△ABC ~ △DEF है, AB = ${ab}, BC = ${bc}, CA = ${ca} सेमी और DE = ${ab * k} सेमी है। ${nHi} ने EF निकालने के लिए AB को EF से जोड़ा। सही संगत भुजा पहचानकर EF निकालिए और क्रम का नियम लिखिए।`,
        `△ABC ~ △DEF, with AB = ${ab}, BC = ${bc}, CA = ${ca} cm and DE = ${ab * k} cm. ${nEn} paired AB with EF to find EF. Identify the correct corresponding side, find EF, and state the rule about the order of letters.`,
        `क्रम ABC ↔ DEF है, इसलिए AB ↔ DE और BC ↔ EF। अनुपात ${k} है, इसलिए EF = ${k} × BC = ${k} × ${bc} = ${bc * k} सेमी। समरूपता लिखते समय अक्षरों का क्रम ही संगति बताता है।`,
        `The order is ABC ↔ DEF, so AB ↔ DE and BC ↔ EF. The ratio is ${k}, so EF = ${k} × BC = ${k} × ${bc} = ${bc * k} cm. In a similarity statement, the order of the letters itself tells the correspondence.`);
    },
    // pattern: areas for scale 1,2,3,4
    (r) => {
      const A = pick(r, [5, 6, 8, 10, 12]);
      return D("ch06-similar", "pattern", `${16 * A} वर्ग सेमी`,
        `एक त्रिभुज का क्षेत्रफल ${A} वर्ग सेमी है। उसके समरूप त्रिभुजों की भुजाएँ 2 गुनी, 3 गुनी होने पर क्षेत्रफल ${4 * A} और ${9 * A} वर्ग सेमी होते हैं। भुजाएँ 4 गुनी हों तो क्षेत्रफल कितना होगा? पैटर्न का नियम लिखिए।`,
        `A triangle has area ${A} cm². When the sides of similar triangles are 2 times and 3 times as long, the areas are ${4 * A} cm² and ${9 * A} cm². What is the area when the sides are 4 times as long? State the rule behind the pattern.`,
        `क्षेत्रफल भुजा-गुणक के वर्ग से बढ़ता है: 1, 4, 9, फिर 16 गुना। इसलिए क्षेत्रफल 16 × ${A} = ${16 * A} वर्ग सेमी होगा।`,
        `Area grows by the square of the side factor: 1, 4, 9, then 16 times. So the area will be 16 × ${A} = ${16 * A} cm².`);
    },
    // asli-zindagi: model bridge, length and paint area
    (r) => {
      const n = pick(r, [50, 100, 200]), len = ri(r, 3, 9), paint = ri(r, 2, 6);
      return D("ch06-similar", "real-life", `लंबाई ${len * n} सेमी, रंग-क्षेत्रफल ${paint * n * n} वर्ग सेमी`,
        `पुल का मॉडल 1:${n} पैमाने पर बना है। मॉडल की लंबाई ${len} सेमी है और उस पर रंग करने का क्षेत्रफल ${paint} वर्ग सेमी है। असली पुल की लंबाई और रंग-क्षेत्रफल निकालिए। दोनों में गुणक अलग क्यों है?`,
        `A model of a bridge is built to scale 1:${n}. The model is ${len} cm long and its painted area is ${paint} cm². Find the length and painted area of the real bridge. Why are the two multipliers different?`,
        `लंबाई ${n} गुनी है: ${len * n} सेमी। क्षेत्रफल ${n}² = ${n * n} गुना है: ${paint} × ${n * n} = ${paint * n * n} वर्ग सेमी। लंबाई एक दिशा में बढ़ती है, क्षेत्रफल दो दिशाओं में।`,
        `Length is multiplied by ${n}: ${len * n} cm. Area is multiplied by ${n}² = ${n * n}: ${paint} × ${n * n} = ${paint * n * n} cm². Length grows in one direction, area in two.`);
    },
    // kyon-proof: two angles are enough
    (r) => {
      const A = ri(r, 35, 70), B = ri(r, 40, 75);
      const C = 180 - A - B;
      return D("ch06-criteria", "why-proof", `तीसरा कोण ${C}°, AA कसौटी`,
        `△ABC में ∠A = ${A}°, ∠B = ${B}° और △PQR में ∠P = ${A}°, ∠Q = ${B}° है। तीसरा कोण निकाले बिना भी समरूपता क्यों सिद्ध हो जाती है? तीसरा कोण निकालकर जाँच भी कीजिए।`,
        `In △ABC, ∠A = ${A}° and ∠B = ${B}°; in △PQR, ∠P = ${A}° and ∠Q = ${B}°. Why is similarity proved even without finding the third angle? Also find the third angle to check.`,
        `दो संगत कोण बराबर होते ही AA कसौटी से त्रिभुज समरूप हैं; तीसरा कोण अपने आप बराबर होगा क्योंकि कोणों का योग 180° है। तीसरा कोण 180° − ${A}° − ${B}° = ${C}° है, दोनों में यही आएगा।`,
        `Two pairs of equal corresponding angles give similarity by the AA criterion; the third angles are automatically equal since angles sum to 180°. The third angle is 180° − ${A}° − ${B}° = ${C}° in both triangles.`);
    },
    // do-concept: midpoint theorem + perimeter
    (r) => {
      const a = ri(r, 4, 9) * 2, b = ri(r, 5, 10) * 2, c = ri(r, 6, 11) * 2;
      const per = a + b + c;
      return D("ch06-bpt", "two-concept", `DE = ${c / 2} सेमी, छोटा परिमाप ${per / 2} सेमी`,
        `△ABC की भुजाएँ AB = ${a}, AC = ${b}, BC = ${c} सेमी हैं। D और E, AB व AC के मध्य-बिंदु हैं। DE की लंबाई और △ADE का परिमाप निकालिए।`,
        `Triangle ABC has sides AB = ${a}, AC = ${b} and BC = ${c} cm. D and E are the midpoints of AB and AC. Find DE and the perimeter of △ADE.`,
        `मध्य-बिंदु प्रमेय से DE = BC/2 = ${c / 2} सेमी। △ADE की हर भुजा संगत भुजा की आधी है, इसलिए परिमाप भी आधा है: ${per} ÷ 2 = ${per / 2} सेमी।`,
        `By the midpoint theorem DE = BC/2 = ${c / 2} cm. Every side of △ADE is half the corresponding side, so its perimeter is also half: ${per} ÷ 2 = ${per / 2} cm.`);
    },
    // andaza: missing side from approximate ratio
    (r) => {
      const ratio = pick(r, [1.5, 2.5, 0.5]), side = ri(r, 6, 16);
      const est = ratio * side;
      return D("ch06-similar", "estimate", `लगभग ${est} सेमी`,
        `दो समरूप त्रिभुजों की संगत भुजाएँ नापने पर अनुपात लगभग ${ratio} आया। छोटे त्रिभुज की एक भुजा ${side} सेमी है, पर बड़े की संगत भुजा नापी नहीं जा सकी। उसका अंदाज़ा लगाइए और बताइए कि उत्तर में 'लगभग' क्यों लिखना चाहिए।`,
        `Measuring corresponding sides of two similar triangles gives a ratio of about ${ratio}. One side of the smaller triangle is ${side} cm, but the corresponding side of the larger one could not be measured. Estimate it, and explain why the answer should say "approximately".`,
        `अंदाज़ा ${ratio} × ${side} = ${est} सेमी है। अनुपात नाप से आया है, जिसमें छोटी गलती हो सकती है, इसलिए उत्तर लगभग ${est} सेमी लिखना सही है।`,
        `The estimate is ${ratio} × ${side} = ${est} cm. The ratio came from measurement, which may carry a small error, so the answer is rightly stated as approximately ${est} cm.`);
    },
    // diagram padho: DE parallel BC, find BC
    (r) => {
      const AD = ri(r, 2, 6), DB = ri(r, 2, 6), DE = ri(r, 3, 9);
      const BC = (DE * (AD + DB)) / AD;
      return D("ch06-bpt", "table-graph", `BC = ${frac(DE * (AD + DB), AD)} सेमी`,
        `आकृति का वर्णन पढ़िए — △ABC में D, AB पर है, E, AC पर है और DE ∥ BC है। AD = ${AD} सेमी, DB = ${DB} सेमी, DE = ${DE} सेमी है। BC निकालिए।`,
        `Read the description of the figure: in △ABC, D is on AB, E is on AC and DE ∥ BC. AD = ${AD} cm, DB = ${DB} cm and DE = ${DE} cm. Find BC.`,
        `DE ∥ BC से △ADE ~ △ABC, इसलिए DE/BC = AD/AB = ${AD}/${AD + DB}। अतः BC = ${DE} × ${AD + DB}/${AD} = ${frac(DE * (AD + DB), AD)} सेमी।`,
        `Since DE ∥ BC, △ADE ~ △ABC, so DE/BC = AD/AB = ${AD}/${AD + DB}. Hence BC = ${DE} × ${AD + DB}/${AD} = ${frac(DE * (AD + DB), AD)} cm.`);
    },
    // statement/kasauti: RHS similarity
    (r) => {
      const [a, b, c] = pick(r, TRIPLES), k = ri(r, 2, 3);
      return D("ch06-criteria", "statement", `समरूप हैं, दूसरी भुजा ${b * k} सेमी`,
        `एक समकोण त्रिभुज का कर्ण ${c} सेमी और एक भुजा ${a} सेमी है। दूसरे समकोण त्रिभुज का कर्ण ${c * k} सेमी और संगत भुजा ${a * k} सेमी है। क्या दोनों समरूप हैं? दूसरी भुजा निकालकर कसौटी का नाम लिखिए।`,
        `A right triangle has hypotenuse ${c} cm and one leg ${a} cm. Another right triangle has hypotenuse ${c * k} cm and corresponding leg ${a * k} cm. Are they similar? Find the other leg and name the criterion.`,
        `पहली दूसरी भुजा √(${c}² − ${a}²) = ${b} सेमी, दूसरी √(${c * k}² − ${a * k}²) = ${b * k} सेमी है। तीनों भुजाओं का अनुपात 1:${k} है, इसलिए SSS (समकोण में RHS) कसौटी से समरूप हैं।`,
        `The other legs are √(${c}² − ${a}²) = ${b} cm and √(${c * k}² − ${a * k}²) = ${b * k} cm. All sides are in the ratio 1:${k}, so they are similar by SSS (the RHS form for right triangles).`);
    },
    // reverse: areas given, side from area ratio
    (r) => {
      const [p, q] = pick(r, [[2, 3], [3, 4], [4, 5], [3, 5]] as const);
      const unit = ri(r, 3, 8), A1 = p * p * unit, A2 = q * q * unit;
      const side = q * ri(r, 2, 5), big = (side * p) / q;
      return D("ch06-similar", "reverse", `${big} सेमी`,
        `दो समरूप त्रिभुजों के क्षेत्रफल ${A1} वर्ग सेमी और ${A2} वर्ग सेमी हैं। छोटे त्रिभुज की एक भुजा ${side} सेमी है। बड़े त्रिभुज की संगत भुजा निकालिए। पहले क्षेत्रफल अनुपात को सरल करना क्यों ज़रूरी है?`,
        `Two similar triangles have areas ${A1} cm² and ${A2} cm². One side of the smaller triangle is ${side} cm. Find the corresponding side of the larger triangle. Why must the area ratio be simplified first?`,
        `क्षेत्रफल अनुपात ${A1}:${A2} = ${p * p}:${q * q} है, इसलिए भुजा अनुपात ${p}:${q} है। संगत भुजा = ${side} × ${p}/${q} = ${big} सेमी। सरल किए बिना वर्गमूल वाला अनुपात साफ़ नहीं दिखता।`,
        `The area ratio ${A1}:${A2} simplifies to ${p * p}:${q * q}, so the side ratio is ${p}:${q}. The corresponding side is ${side} × ${p}/${q} = ${big} cm. Without simplifying, the square-root relation is not visible.`);
    },
    // galti-pakdo: BPT fraction mixing
    (r) => {
      const AD = ri(r, 2, 5), DB = AD + ri(r, 1, 4), AE = AD * ri(r, 2, 3);
      const EC = (DB * AE) / AD, wrong = (AE * (AD + DB)) / AD;
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch06-bpt", "mistake", `EC = ${EC} सेमी`,
        `△ABC में DE ∥ BC, AD = ${AD}, DB = ${DB}, AE = ${AE} सेमी है। ${nHi} ने AD/AB = AE/EC लिखकर EC = ${wrong} सेमी पाया। गलती पकड़िए और सही EC निकालिए।`,
        `In △ABC, DE ∥ BC, AD = ${AD}, DB = ${DB} and AE = ${AE} cm. ${nEn} wrote AD/AB = AE/EC and got EC = ${wrong} cm. Spot the mistake and find the correct EC.`,
        `सही संबंध AD/DB = AE/EC है (पूरी भुजा से तुलना हो तो AD/AB = AE/AC)। इसलिए EC = AE × DB/AD = ${AE} × ${DB}/${AD} = ${EC} सेमी। ${nHi} ने पूरी भुजा और टुकड़े को मिला दिया।`,
        `The correct relation is AD/DB = AE/EC (or, comparing with whole sides, AD/AB = AE/AC). So EC = AE × DB/AD = ${AE} × ${DB}/${AD} = ${EC} cm. ${nEn} mixed a whole side with a part.`);
    },
    // asli-zindagi: river width by similar triangles
    (r) => {
      const AD = ri(r, 2, 5), DB = ri(r, 3, 8), DE = ri(r, 4, 9);
      const BC = (DE * (AD + DB)) / AD;
      return D("ch06-similar", "real-life", `${frac(DE * (AD + DB), AD)} मीटर`,
        `नदी की चौड़ाई नापने के लिए किनारे पर △ABC बनाया गया, जहाँ BC नदी की चौड़ाई है। AB पर बिंदु D से DE ∥ BC खींचा गया। AD = ${AD} मीटर, AB = ${AD + DB} मीटर, DE = ${DE} मीटर नापा गया। नदी की चौड़ाई निकालिए।`,
        `To measure a river's width, triangle ABC is marked on the bank, where BC is the width. From point D on AB, DE is drawn parallel to BC. Measurements give AD = ${AD} m, AB = ${AD + DB} m and DE = ${DE} m. Find the width of the river.`,
        `DE ∥ BC से △ADE ~ △ABC, इसलिए DE/BC = AD/AB = ${AD}/${AD + DB}। अतः BC = ${DE} × ${AD + DB}/${AD} = ${frac(DE * (AD + DB), AD)} मीटर।`,
        `Since DE ∥ BC, △ADE ~ △ABC, so DE/BC = AD/AB = ${AD}/${AD + DB}. Hence BC = ${DE} × ${AD + DB}/${AD} = ${frac(DE * (AD + DB), AD)} m.`);
    },
    // do-concept: SSS + perimeter + area ratio
    (r) => {
      const k = ri(r, 2, 4), a = ri(r, 3, 6), b = a + ri(r, 1, 4), c = b + ri(r, 1, 3);
      const per = (a + b + c) * k;
      return D("ch06-criteria", "two-concept", `परिमाप ${per} सेमी, क्षेत्रफल अनुपात 1:${k * k}`,
        `एक त्रिभुज की भुजाएँ ${a}, ${b}, ${c} सेमी और दूसरे की ${a * k}, ${b * k}, ${c * k} सेमी हैं। समरूपता की कसौटी बताइए, बड़े त्रिभुज का परिमाप और क्षेत्रफलों का अनुपात निकालिए।`,
        `One triangle has sides ${a}, ${b}, ${c} cm and another has sides ${a * k}, ${b * k}, ${c * k} cm. Name the similarity criterion, and find the perimeter of the larger triangle and the ratio of their areas.`,
        `हर संगत भुजा का अनुपात 1:${k} है, इसलिए SSS कसौटी से समरूप हैं। बड़ा परिमाप ${k} × (${a} + ${b} + ${c}) = ${per} सेमी और क्षेत्रफल अनुपात 1:${k}² = 1:${k * k} है।`,
        `Every pair of corresponding sides is in the ratio 1:${k}, so they are similar by SSS. The larger perimeter is ${k} × (${a} + ${b} + ${c}) = ${per} cm and the area ratio is 1:${k}² = 1:${k * k}.`);
    },
  ],
  // ================= ch07 Coordinate Geometry =================
  ch07: [
    // reverse: distance + dx -> dy
    (r) => {
      const [a, b, c] = pick(r, TRIPLES), x = ri(r, -5, 5), y = ri(r, -5, 5);
      return D("ch07-distance", "reverse", `|y₂ − ${y}| = ${b}`,
        `बिंदु P(${x}, ${y}) से बिंदु Q(${x + a}, y₂) की दूरी ${c} इकाई है। y₂ के संभव मान निकालिए। दो उत्तर क्यों आते हैं, कारण लिखिए।`,
        `The distance from P(${x}, ${y}) to Q(${x + a}, y₂) is ${c} units. Find the possible values of y₂. Explain why there are two answers.`,
        `दूरी सूत्र से ${a}² + (y₂ − ${y})² = ${c}², इसलिए (y₂ − ${y})² = ${c * c - a * a} = ${b}²। अतः y₂ = ${y + b} या ${y - b} — Q, P के ऊपर भी हो सकता है और नीचे भी, दूरी दोनों में वही रहती है।`,
        `By the distance formula ${a}² + (y₂ − ${y})² = ${c}², so (y₂ − ${y})² = ${c * c - a * a} = ${b}². Hence y₂ = ${y + b} or ${y - b}: Q can lie above or below P with the same distance.`);
    },
    // galti-pakdo: adding coordinates in distance formula
    (r) => {
      const [a, b, c] = pick(r, TRIPLES), x = ri(r, 1, 6), y = ri(r, 1, 6);
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch07-distance", "mistake", `${c} इकाई`,
        `A(${x}, ${y}) और B(${x + a}, ${y + b}) की दूरी निकालते समय ${nHi} ने √[(x₂ + x₁)² + (y₂ + y₁)²] लिखा। गलती पकड़िए और सही दूरी निकालिए।`,
        `While finding the distance between A(${x}, ${y}) and B(${x + a}, ${y + b}), ${nEn} wrote √[(x₂ + x₁)² + (y₂ + y₁)²]. Spot the mistake and find the correct distance.`,
        `सूत्र में निर्देशांकों का अंतर आता है, योग नहीं: दूरी = √[(${a})² + (${b})²] = √${a * a + b * b} = ${c} इकाई। अंतर ही बताता है कि एक बिंदु से दूसरे तक कितना चलना है।`,
        `The formula uses differences of coordinates, not sums: distance = √[(${a})² + (${b})²] = √${a * a + b * b} = ${c} units. The differences tell how far one must move from one point to the other.`);
    },
    // pattern: points on a line from origin
    (r) => {
      const [a, b, c] = pick(r, TRIPLES.slice(0, 4));
      return D("ch07-distance", "pattern", `(${4 * a}, ${4 * b}), दूरी ${4 * c} इकाई`,
        `बिंदुओं का क्रम देखिए — (0, 0), (${a}, ${b}), (${2 * a}, ${2 * b}), (${3 * a}, ${3 * b}), … अगला बिंदु लिखिए और मूल बिंदु से उसकी दूरी निकालिए। दूरी का पैटर्न भी लिखिए।`,
        `Look at the sequence of points (0, 0), (${a}, ${b}), (${2 * a}, ${2 * b}), (${3 * a}, ${3 * b}), … Write the next point and find its distance from the origin. Also state the pattern in the distances.`,
        `हर बार (${a}, ${b}) जुड़ता है, इसलिए अगला बिंदु (${4 * a}, ${4 * b}) है। मूल बिंदु से दूरियाँ ${c}, ${2 * c}, ${3 * c}, … हैं, इसलिए अगली दूरी ${4 * c} इकाई है।`,
        `Each step adds (${a}, ${b}), so the next point is (${4 * a}, ${4 * b}). The distances from the origin are ${c}, ${2 * c}, ${3 * c}, …, so the next distance is ${4 * c} units.`);
    },
    // asli-zindagi: map grid distance
    (r) => {
      const [a, b, c] = pick(r, TRIPLES), scale = pick(r, [100, 200, 500]);
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch07-distance", "real-life", `${c * scale} मीटर`,
        `नक्शे पर ${nHi} का घर (2, 3) और स्कूल (${2 + a}, ${3 + b}) पर है। नक्शे की 1 इकाई = ${scale} मीटर है। घर से स्कूल की सीधी दूरी मीटर में निकालिए।`,
        `On a map, ${nEn}'s home is at (2, 3) and the school is at (${2 + a}, ${3 + b}). One unit on the map equals ${scale} m. Find the straight-line distance from home to school in metres.`,
        `नक्शे पर दूरी √(${a}² + ${b}²) = ${c} इकाई है। असली दूरी ${c} × ${scale} = ${c * scale} मीटर है।`,
        `The distance on the map is √(${a}² + ${b}²) = ${c} units. The real distance is ${c} × ${scale} = ${c * scale} m.`);
    },
    // kyon-proof: midpoint equidistant
    (r) => {
      const [a, b, c] = pick(r, [[6, 8, 10], [9, 12, 15], [5, 12, 13]] as const);
      const x = ri(r, -4, 4), y = ri(r, -4, 4);
      return D("ch07-section", "why-proof", `M(${x + a / 2}, ${y + b / 2}), AM = BM = ${c / 2}`,
        `A(${x}, ${y}) और B(${x + a}, ${y + b}) का मध्य-बिंदु M निकालिए। दूरी सूत्र से दिखाइए कि AM = BM = AB/2 है।`,
        `Find the midpoint M of A(${x}, ${y}) and B(${x + a}, ${y + b}). Using the distance formula, show that AM = BM = AB/2.`,
        `M = ((${x} + ${x + a})/2, (${y} + ${y + b})/2) = (${x + a / 2}, ${y + b / 2})। AB = √(${a}² + ${b}²) = ${c}। AM = √(${a / 2}² + ${b / 2}²) = ${c / 2} और BM भी ${c / 2} है, यानी AB/2।`,
        `M = ((${x} + ${x + a})/2, (${y} + ${y + b})/2) = (${x + a / 2}, ${y + b / 2}). AB = √(${a}² + ${b}²) = ${c}. AM = √(${a / 2}² + ${b / 2}²) = ${c / 2}, and BM is also ${c / 2}, which is AB/2.`);
    },
    // do-concept: section point + distance from origin
    (r) => {
      const [m, n] = pick(r, [[1, 2], [2, 1], [3, 2], [2, 3]] as const);
      const [u, v, w] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13]] as const);
      const Bx = (m + n) * u, By = (m + n) * v, Px = m * u, Py = m * v;
      return D("ch07-section", "two-concept", `P(${Px}, ${Py}), OP = ${m * w} इकाई`,
        `बिंदु P, A(0, 0) और B(${Bx}, ${By}) को जोड़ने वाले खंड को ${m}:${n} के अनुपात में आंतरिक रूप से बाँटता है। P के निर्देशांक और मूल बिंदु से P की दूरी निकालिए।`,
        `Point P divides the segment joining A(0, 0) and B(${Bx}, ${By}) internally in the ratio ${m}:${n}. Find the coordinates of P and its distance from the origin.`,
        `विभाजन सूत्र से P = (${m}×${Bx}/${m + n}, ${m}×${By}/${m + n}) = (${Px}, ${Py})। OP = √(${Px}² + ${Py}²) = ${m * w} इकाई।`,
        `By the section formula P = (${m}×${Bx}/${m + n}, ${m}×${By}/${m + n}) = (${Px}, ${Py}). Then OP = √(${Px}² + ${Py}²) = ${m * w} units.`);
    },
    // andaza: estimate a square-root distance
    (r) => {
      const [a, b] = pick(r, [[5, 7], [6, 9], [8, 11], [7, 10]] as const);
      const s = a * a + b * b, lo = Math.floor(Math.sqrt(s));
      return D("ch07-distance", "estimate", `${lo} और ${lo + 1} के बीच, लगभग ${ap(Math.sqrt(s), 1)} इकाई`,
        `बिंदुओं (0, 0) और (${a}, ${b}) की दूरी √${s} है। कैलकुलेटर बिना बताइए कि यह किन दो क्रमागत पूर्णांकों के बीच है और लगभग कितनी है।`,
        `The distance between (0, 0) and (${a}, ${b}) is √${s}. Without a calculator, state between which two consecutive integers it lies and give an approximate value.`,
        `${lo}² = ${lo * lo} और ${lo + 1}² = ${(lo + 1) * (lo + 1)} है, और ${s} इनके बीच है। इसलिए दूरी ${lo} और ${lo + 1} के बीच, लगभग ${ap(Math.sqrt(s), 1)} इकाई है।`,
        `${lo}² = ${lo * lo} and ${lo + 1}² = ${(lo + 1) * (lo + 1)}, and ${s} lies between them. So the distance is between ${lo} and ${lo + 1}, approximately ${ap(Math.sqrt(s), 1)} units.`);
    },
    // table padho: distances from origin
    (r) => {
      const [a, b, c] = pick(r, TRIPLES);
      const k = ri(r, 2, 3);
      return D("ch07-distance", "table-graph", `R सबसे दूर (${c * k} इकाई), P और Q बराबर दूर`,
        `तालिका पढ़िए — P(${a}, ${b}), Q(${b}, ${a}), R(${a * k}, ${b * k})। मूल बिंदु से हर बिंदु की दूरी निकालिए। कौन-सा बिंदु सबसे दूर है और कौन-से दो बराबर दूर हैं?`,
        `Read the table: P(${a}, ${b}), Q(${b}, ${a}), R(${a * k}, ${b * k}). Find each point's distance from the origin. Which point is farthest, and which two are equally far?`,
        `OP = √(${a}² + ${b}²) = ${c}, OQ = √(${b}² + ${a}²) = ${c}, OR = ${k} × ${c} = ${c * k} इकाई। R सबसे दूर है; P और Q बराबर दूर हैं क्योंकि निर्देशांक उलटने से वर्गों का योग नहीं बदलता।`,
        `OP = √(${a}² + ${b}²) = ${c}, OQ = √(${b}² + ${a}²) = ${c}, OR = ${k} × ${c} = ${c * k} units. R is farthest; P and Q are equally far because swapping coordinates does not change the sum of squares.`);
    },
    // statement sahi-galat: distance symmetry and zero
    (r) => {
      const [a, b, c] = pick(r, TRIPLES), x = ri(r, -3, 5), y = ri(r, -3, 5);
      return D("ch07-distance", "statement", `पहला सही, दूसरा गलत; PQ = ${c}`,
        `P(${x}, ${y}) और Q(${x + a}, ${y + b}) के लिए कथन जाँचिए — (i) PQ = QP। (ii) PQ = 0 हो सकता है जबकि P और Q अलग बिंदु हैं। तर्क के साथ सही-गलत लिखिए और PQ निकालिए।`,
        `For P(${x}, ${y}) and Q(${x + a}, ${y + b}), check: (i) PQ = QP. (ii) PQ can be 0 even though P and Q are different points. Mark each true or false with reasoning, and find PQ.`,
        `PQ = √(${a}² + ${b}²) = ${c}। (i) सही है, क्योंकि अंतरों के वर्ग क्रम बदलने से नहीं बदलते। (ii) गलत है — दूरी शून्य तभी होती है जब दोनों अंतर शून्य हों, यानी बिंदु एक ही हों।`,
        `PQ = √(${a}² + ${b}²) = ${c}. (i) is true, since squares of differences do not change when the order is swapped. (ii) is false: distance is zero only when both differences are zero, that is, when the points coincide.`);
    },
    // reverse: section point -> endpoint
    (r) => {
      const [m, n] = pick(r, [[1, 2], [2, 3], [3, 1], [1, 3]] as const);
      const Ax = ri(r, -4, 4), Ay = ri(r, -4, 4);
      const stepX = ri(r, 2, 5), stepY = ri(r, -4, 4) || 2;
      const Px = Ax + m * stepX, Py = Ay + m * stepY;
      const Bx = Ax + (m + n) * stepX, By = Ay + (m + n) * stepY;
      return D("ch07-section", "reverse", `B(${Bx}, ${By})`,
        `बिंदु P(${Px}, ${Py}), A(${Ax}, ${Ay}) और B को जोड़ने वाले खंड को ${m}:${n} में बाँटता है। B के निर्देशांक निकालिए।`,
        `Point P(${Px}, ${Py}) divides the segment joining A(${Ax}, ${Ay}) and B in the ratio ${m}:${n}. Find the coordinates of B.`,
        `A से P तक का कदम (${m * stepX}, ${m * stepY}) है, जो पूरे खंड का ${m}/${m + n} भाग है। पूरा कदम (${(m + n) * stepX}, ${(m + n) * stepY}) होगा, इसलिए B = (${Bx}, ${By})।`,
        `The step from A to P is (${m * stepX}, ${m * stepY}), which is ${m}/${m + n} of the whole segment. The full step is (${(m + n) * stepX}, ${(m + n) * stepY}), so B = (${Bx}, ${By}).`);
    },
    // galti-pakdo: m and n swapped in section formula
    (r) => {
      const [m, n] = pick(r, [[1, 3], [2, 5], [3, 4]] as const);
      const u = ri(r, 2, 4), v = ri(r, 1, 4);
      const Bx = (m + n) * u, By = (m + n) * v;
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch07-section", "mistake", `P(${m * u}, ${m * v})`,
        `P, A(0, 0) और B(${Bx}, ${By}) को ${m}:${n} में बाँटता है। ${nHi} ने P = (${n * u}, ${n * v}) लिखा। गलती पकड़िए — अनुपात का कौन-सा भाग किस सिरे के साथ जाता है? सही P निकालिए।`,
        `P divides A(0, 0) and B(${Bx}, ${By}) in the ratio ${m}:${n}. ${nEn} wrote P = (${n * u}, ${n * v}). Spot the mistake: which part of the ratio goes with which end? Find the correct P.`,
        `P, A से ${m} भाग और B से ${n} भाग दूर है, इसलिए P, A के ${m}/${m + n} रास्ते पर है: P = (${m * u}, ${m * v})। ${nHi} ने अनुपात उलट दिया, जिससे बिंदु B की ओर चला गया।`,
        `P is ${m} parts from A and ${n} parts from B, so P lies ${m}/${m + n} of the way from A: P = (${m * u}, ${m * v}). ${nEn} reversed the ratio, pushing the point towards B.`);
    },
    // pattern: equal division points
    (r) => {
      const parts = pick(r, [4, 5, 6]), u = ri(r, 2, 4), v = ri(r, 1, 3);
      const Bx = parts * u, By = parts * v;
      return D("ch07-section", "pattern", `(${2 * u}, ${2 * v}), (${3 * u}, ${3 * v})`,
        `खंड A(0, 0) से B(${Bx}, ${By}) को ${parts} बराबर भागों में बाँटा गया है। पहला विभाजन बिंदु (${u}, ${v}) है। दूसरा और तीसरा विभाजन बिंदु लिखिए और पैटर्न समझाइए।`,
        `The segment from A(0, 0) to B(${Bx}, ${By}) is divided into ${parts} equal parts. The first division point is (${u}, ${v}). Write the second and third division points and explain the pattern.`,
        `हर भाग में निर्देशांक (${u}, ${v}) बढ़ते हैं। इसलिए दूसरा बिंदु (${2 * u}, ${2 * v}) और तीसरा (${3 * u}, ${3 * v}) है।`,
        `Each part adds (${u}, ${v}) to the coordinates. So the second point is (${2 * u}, ${2 * v}) and the third is (${3 * u}, ${3 * v}).`);
    },
    // asli-zindagi: meeting point midway
    (r) => {
      const [a, b, c] = pick(r, [[6, 8, 10], [9, 12, 15], [12, 16, 20]] as const);
      const x = ri(r, 0, 6), y = ri(r, 0, 6);
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch07-section", "real-life", `मिलन बिंदु (${x + a / 2}, ${y + b / 2}), हर एक ${c / 2} इकाई चलेगा`,
        `नक्शे पर ${nHi} का घर (${x}, ${y}) और दोस्त का घर (${x + a}, ${y + b}) है। दोनों ठीक बीच में मिलना चाहते हैं। मिलन बिंदु के निर्देशांक और हर एक को कितनी दूरी चलनी है, निकालिए।`,
        `On a map, ${nEn}'s home is at (${x}, ${y}) and a friend's home is at (${x + a}, ${y + b}). They want to meet exactly halfway. Find the coordinates of the meeting point and how far each must walk.`,
        `मध्य-बिंदु ((${x} + ${x + a})/2, (${y} + ${y + b})/2) = (${x + a / 2}, ${y + b / 2}) है। घरों के बीच दूरी √(${a}² + ${b}²) = ${c} इकाई है, इसलिए हर एक ${c / 2} इकाई चलेगा।`,
        `The midpoint is ((${x} + ${x + a})/2, (${y} + ${y + b})/2) = (${x + a / 2}, ${y + b / 2}). The homes are √(${a}² + ${b}²) = ${c} units apart, so each walks ${c / 2} units.`);
    },
    // kyon-proof: collinearity by distances
    (r) => {
      const [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13]] as const);
      const x = ri(r, -3, 3), y = ri(r, -3, 3);
      return D("ch07-distance", "why-proof", `संरेख हैं, AP + PB = AB = ${2 * c}`,
        `A(${x}, ${y}), P(${x + a}, ${y + b}), B(${x + 2 * a}, ${y + 2 * b}) के लिए दूरियाँ निकालकर सिद्ध कीजिए कि तीनों बिंदु संरेख हैं और P, A व B के बीच है।`,
        `For A(${x}, ${y}), P(${x + a}, ${y + b}) and B(${x + 2 * a}, ${y + 2 * b}), compute the distances to prove the three points are collinear and P lies between A and B.`,
        `AP = √(${a}² + ${b}²) = ${c}, PB = ${c} और AB = √(${2 * a}² + ${2 * b}²) = ${2 * c}। AP + PB = AB है, इसलिए P खंड AB पर है — तीनों संरेख हैं।`,
        `AP = √(${a}² + ${b}²) = ${c}, PB = ${c} and AB = √(${2 * a}² + ${2 * b}²) = ${2 * c}. Since AP + PB = AB, P lies on segment AB — the three points are collinear.`);
    },
    // do-concept: right-isosceles verification
    (r) => {
      const a = ri(r, 4, 10), x = ri(r, -3, 4), y = ri(r, -3, 4);
      return D("ch07-distance", "two-concept", `समकोण समद्विबाहु, कर्ण ${a}√2`,
        `A(${x}, ${y}), B(${x + a}, ${y}), C(${x}, ${y + a}) किस प्रकार का त्रिभुज बनाते हैं? तीनों भुजाओं की लंबाई निकालकर सिद्ध कीजिए।`,
        `What type of triangle do A(${x}, ${y}), B(${x + a}, ${y}) and C(${x}, ${y + a}) form? Prove it by finding all three side lengths.`,
        `AB = ${a}, AC = ${a} और BC = √(${a}² + ${a}²) = ${a}√2। AB = AC और AB² + AC² = BC² है, इसलिए त्रिभुज समकोण समद्विबाहु है, समकोण A पर है।`,
        `AB = ${a}, AC = ${a} and BC = √(${a}² + ${a}²) = ${a}√2. Since AB = AC and AB² + AC² = BC², the triangle is right-angled and isosceles, with the right angle at A.`);
    },
    // andaza: which point is nearer the origin
    (r) => {
      const [a, b] = pick(r, [[7, 7], [8, 6], [9, 5]] as const);
      const c = a + ri(r, 2, 4);
      const d1 = a * a + b * b, d2 = c * c;
      const nearer = d1 < d2 ? `P(${a}, ${b})` : `Q(${c}, 0)`;
      return D("ch07-distance", "estimate", `${nearer} निकट है`,
        `मूल बिंदु के निकट कौन है — P(${a}, ${b}) या Q(${c}, 0)? वर्गमूल निकाले बिना, दूरियों के वर्गों की तुलना करके उत्तर दीजिए।`,
        `Which point is nearer the origin, P(${a}, ${b}) or Q(${c}, 0)? Answer by comparing the squares of the distances, without extracting square roots.`,
        `OP² = ${a}² + ${b}² = ${d1} और OQ² = ${c}² = ${d2}। ${d1 < d2 ? `${d1} < ${d2}` : `${d2} < ${d1}`} है, इसलिए ${nearer} मूल बिंदु के निकट है। वर्गों की तुलना ही काफी है क्योंकि दूरियाँ धनात्मक हैं।`,
        `OP² = ${a}² + ${b}² = ${d1} and OQ² = ${c}² = ${d2}. Since ${d1 < d2 ? `${d1} < ${d2}` : `${d2} < ${d1}`}, ${nearer} is nearer the origin. Comparing squares is enough because distances are positive.`);
    },
    // graph padho: reflections
    (r) => {
      const x = ri(r, 2, 8), y = ri(r, 2, 8);
      return D("ch07-distance", "table-graph", `P′(${x}, ${-y}), Q′(${-x}, ${y}), P′Q′ = ${2 * Math.hypot(x, y) % 1 === 0 ? 2 * Math.hypot(x, y) : `2√${x * x + y * y}`}`,
        `बिंदु P(${x}, ${y}) का x-अक्ष में प्रतिबिंब P′ और y-अक्ष में प्रतिबिंब Q′ लिखिए। P′Q′ की दूरी निकालिए।`,
        `Write P′, the reflection of P(${x}, ${y}) in the x-axis, and Q′, its reflection in the y-axis. Find the distance P′Q′.`,
        `x-अक्ष में प्रतिबिंब से y का चिह्न बदलता है: P′(${x}, ${-y})। y-अक्ष में x का चिह्न बदलता है: Q′(${-x}, ${y})। P′Q′ = √(${2 * x}² + ${2 * y}²) = 2√${x * x + y * y} इकाई।`,
        `Reflection in the x-axis changes the sign of y: P′(${x}, ${-y}). Reflection in the y-axis changes the sign of x: Q′(${-x}, ${y}). Then P′Q′ = √(${2 * x}² + ${2 * y}²) = 2√${x * x + y * y} units.`);
    },
    // statement sahi-galat: midpoint lies on segment
    (r) => {
      const x = ri(r, -8, -2), y = ri(r, 2, 8), a = ri(r, 3, 7) * 2, b = ri(r, 2, 6) * 2;
      return D("ch07-section", "statement", `कथन सही है, M(${x + a / 2}, ${y - b / 2})`,
        `कथन जाँचिए — "किसी खंड का मध्य-बिंदु हमेशा उसी खंड पर होता है, चाहे सिरे किसी भी चतुर्थांश में हों।" A(${x}, ${y}) और B(${x + a}, ${y - b}) के लिए मध्य-बिंदु निकालकर तर्क दीजिए।`,
        `Check the statement: "The midpoint of a segment always lies on the segment itself, whichever quadrants the endpoints are in." Find the midpoint for A(${x}, ${y}) and B(${x + a}, ${y - b}) and give your reasoning.`,
        `M = ((${x} + ${x + a})/2, (${y} + ${y - b})/2) = (${x + a / 2}, ${y - b / 2})। मध्य-बिंदु दोनों सिरों का औसत है, इसलिए वह खंड के ठीक बीच में पड़ता है — कथन सही है।`,
        `M = ((${x} + ${x + a})/2, (${y} + ${y - b})/2) = (${x + a / 2}, ${y - b / 2}). The midpoint is the average of the endpoints, so it falls exactly in the middle of the segment — the statement is true.`);
    },
    // reverse: midpoint + one endpoint
    (r) => {
      const Mx = ri(r, -4, 6), My = ri(r, -4, 6), dx = ri(r, 2, 7), dy = ri(r, -6, 6) || 3;
      return D("ch07-section", "reverse", `B(${Mx + dx}, ${My + dy})`,
        `खंड AB का मध्य-बिंदु M(${Mx}, ${My}) है और A(${Mx - dx}, ${My - dy}) है। B के निर्देशांक निकालिए और जाँचकर दिखाइए।`,
        `The midpoint of segment AB is M(${Mx}, ${My}) and A is (${Mx - dx}, ${My - dy}). Find the coordinates of B and verify your answer.`,
        `B = (2×${Mx} − ${Mx - dx}, 2×${My} − ${My - dy}) = (${Mx + dx}, ${My + dy})। जाँच: A और B का औसत ((${Mx - dx} + ${Mx + dx})/2, (${My - dy} + ${My + dy})/2) = (${Mx}, ${My}) ✓।`,
        `B = (2×${Mx} − ${Mx - dx}, 2×${My} − ${My - dy}) = (${Mx + dx}, ${My + dy}). Check: the average of A and B is ((${Mx - dx} + ${Mx + dx})/2, (${My - dy} + ${My + dy})/2) = (${Mx}, ${My}). ✓`);
    },
    // galti-pakdo: midpoint with negative coordinates
    (r) => {
      const x = ri(r, -9, -4), y = ri(r, -8, -3), a = ri(r, 2, 6) * 2, b = ri(r, 2, 6) * 2;
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch07-section", "mistake", `M(${x + a / 2}, ${y + b / 2})`,
        `A(${x}, ${y}) और B(${x + a}, ${y + b}) का मध्य-बिंदु निकालते समय ${nHi} ने निर्देशांकों को घटाकर आधा किया। सही मध्य-बिंदु निकालिए और समझाइए कि ऋणात्मक निर्देशांकों पर भी जोड़ ही क्यों होता है।`,
        `While finding the midpoint of A(${x}, ${y}) and B(${x + a}, ${y + b}), ${nEn} subtracted the coordinates and halved. Find the correct midpoint and explain why addition is used even with negative coordinates.`,
        `मध्य-बिंदु औसत होता है: M = ((${x} + ${x + a})/2, (${y} + ${y + b})/2) = (${x + a / 2}, ${y + b / 2})। औसत का नियम चिह्न नहीं देखता — ऋणात्मक संख्याएँ भी उसी तरह जुड़ती हैं।`,
        `The midpoint is an average: M = ((${x} + ${x + a})/2, (${y} + ${y + b})/2) = (${x + a / 2}, ${y + b / 2}). The averaging rule does not care about signs; negative numbers add in the same way.`);
    },
    // asli-zindagi: straight road vs grid route
    (r) => {
      const [a, b, c] = pick(r, TRIPLES);
      return D("ch07-distance", "real-life", `सीधा रास्ता ${c} इकाई, ग्रिड रास्ता ${a + b} इकाई, बचत ${a + b - c} इकाई`,
        `शहर की सड़कें ग्रिड जैसी हैं। घर (0, 0) से दुकान (${a}, ${b}) तक सड़कों से चलने पर पहले ${a} इकाई पूरब, फिर ${b} इकाई उत्तर चलना पड़ता है। सीधी दूरी कितनी है और सीधे रास्ते से कितनी बचत होगी?`,
        `A city's roads form a grid. From home (0, 0) to a shop at (${a}, ${b}), walking along roads means going ${a} units east then ${b} units north. What is the straight-line distance, and how much would a straight path save?`,
        `ग्रिड रास्ता ${a} + ${b} = ${a + b} इकाई है। सीधी दूरी √(${a}² + ${b}²) = ${c} इकाई है। बचत ${a + b} − ${c} = ${a + b - c} इकाई होगी।`,
        `The grid route is ${a} + ${b} = ${a + b} units. The straight-line distance is √(${a}² + ${b}²) = ${c} units. The saving would be ${a + b} − ${c} = ${a + b - c} units.`);
    },
    // do-concept: trisection points + distance
    (r) => {
      const [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13]] as const);
      const x = ri(r, -3, 4), y = ri(r, -3, 4);
      return D("ch07-section", "two-concept", `P(${x + a}, ${y + b}), Q(${x + 2 * a}, ${y + 2 * b}), PQ = ${c}`,
        `A(${x}, ${y}) और B(${x + 3 * a}, ${y + 3 * b}) को जोड़ने वाले खंड के त्रिभाजन बिंदु P और Q निकालिए। PQ की दूरी भी निकालिए।`,
        `Find the trisection points P and Q of the segment joining A(${x}, ${y}) and B(${x + 3 * a}, ${y + 3 * b}). Also find the distance PQ.`,
        `कुल कदम (${3 * a}, ${3 * b}) का एक-तिहाई (${a}, ${b}) है। इसलिए P(${x + a}, ${y + b}) और Q(${x + 2 * a}, ${y + 2 * b}) हैं। PQ = √(${a}² + ${b}²) = ${c} इकाई, जो AB का एक-तिहाई है।`,
        `One-third of the total step (${3 * a}, ${3 * b}) is (${a}, ${b}). So P(${x + a}, ${y + b}) and Q(${x + 2 * a}, ${y + 2 * b}). Then PQ = √(${a}² + ${b}²) = ${c} units, one-third of AB.`);
    },
  ],
  // ================= ch08 Trigonometry =================
  ch08: [
    // reverse: sin given -> cos, tan
    (r) => {
      const [a, b, c] = pick(r, TRIPLES);
      return D("ch08-ratios", "reverse", `cos θ = ${frac(b, c)}, tan θ = ${frac(a, b)}`,
        `न्यून कोण θ के लिए sin θ = ${frac(a, c)} है। त्रिभुज बनाए बिना cos θ और tan θ निकालिए। आपने कौन-सी सर्वसमिका इस्तेमाल की?`,
        `For an acute angle θ, sin θ = ${frac(a, c)}. Without drawing a triangle, find cos θ and tan θ. Which identity did you use?`,
        `sin²θ + cos²θ = 1 से cos²θ = 1 − ${a * a}/${c * c} = ${b * b}/${c * c}, इसलिए cos θ = ${frac(b, c)} (न्यून कोण में धनात्मक)। tan θ = sin θ/cos θ = ${frac(a, b)}।`,
        `From sin²θ + cos²θ = 1, cos²θ = 1 − ${a * a}/${c * c} = ${b * b}/${c * c}, so cos θ = ${frac(b, c)} (positive for an acute angle). Then tan θ = sin θ/cos θ = ${frac(a, b)}.`);
    },
    // galti-pakdo: sin and cos swapped
    (r) => {
      const [a, b, c] = pick(r, TRIPLES);
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch08-ratios", "mistake", `sin θ = ${frac(a, c)}, cos θ = ${frac(b, c)}`,
        `समकोण त्रिभुज में कोण θ के सामने की भुजा ${a} सेमी, पास वाली भुजा ${b} सेमी और कर्ण ${c} सेमी है। ${nHi} ने sin θ = ${frac(b, c)} लिखा। गलती पकड़िए और sin θ, cos θ सही लिखिए।`,
        `In a right triangle, the side opposite angle θ is ${a} cm, the adjacent side is ${b} cm and the hypotenuse is ${c} cm. ${nEn} wrote sin θ = ${frac(b, c)}. Spot the mistake and write sin θ and cos θ correctly.`,
        `sin θ = सामने वाली भुजा/कर्ण = ${frac(a, c)} होता है; ${nHi} ने पास वाली भुजा ले ली, जो cos θ = ${frac(b, c)} देती है। कोण बदलते ही 'सामने' और 'पास' वाली भुजाएँ बदल जाती हैं।`,
        `sin θ = opposite/hypotenuse = ${frac(a, c)}; ${nEn} took the adjacent side, which gives cos θ = ${frac(b, c)}. The "opposite" and "adjacent" sides swap when the angle changes.`);
    },
    // pattern: standard angle table trend
    (r) => {
      const ang = pick(r, [50, 55, 65, 70, 75]);
      return D("ch08-standard", "pattern", `sin ${ang}° , √3/2 और 1 के बीच है`,
        `तालिका का पैटर्न देखिए — sin 0° = 0, sin 30° = 1/2, sin 45° = 1/√2, sin 60° = √3/2, sin 90° = 1। बिना कैलकुलेटर बताइए कि sin ${ang}° किन दो मानों के बीच होगा और cos ${ang}° के बारे में क्या कह सकते हैं।`,
        `Look at the pattern: sin 0° = 0, sin 30° = 1/2, sin 45° = 1/√2, sin 60° = √3/2, sin 90° = 1. Without a calculator, state between which two values sin ${ang}° lies, and what you can say about cos ${ang}°.`,
        `कोण बढ़ने पर sin बढ़ता है, इसलिए sin ${ang}° , sin 60° = √3/2 और sin 90° = 1 के बीच है। cos उल्टा घटता है, इसलिए cos ${ang}° , cos 60° = 1/2 से छोटा है।`,
        `Sine increases as the angle grows, so sin ${ang}° lies between sin 60° = √3/2 and sin 90° = 1. Cosine decreases instead, so cos ${ang}° is smaller than cos 60° = 1/2.`);
    },
    // asli-zindagi: ramp slope
    (r) => {
      const [a, b, c] = pick(r, TRIPLES), k = ri(r, 10, 30);
      return D("ch08-ratios", "real-life", `tan θ = ${frac(a, b)}, ढलान ${ap((a / b) * 100, 1)}%`,
        `एक रैंप ${a * k} सेमी ऊँचा उठता है और उसकी क्षैतिज लंबाई ${b * k} सेमी है। रैंप के कोण θ के लिए tan θ निकालिए और ढलान प्रतिशत में लिखिए। रैंप की तिरछी लंबाई भी निकालिए।`,
        `A ramp rises ${a * k} cm over a horizontal length of ${b * k} cm. For the ramp's angle θ, find tan θ and write the slope as a percentage. Also find the slanted length of the ramp.`,
        `tan θ = ऊँचाई/क्षैतिज लंबाई = ${a * k}/${b * k} = ${frac(a, b)}, इसलिए ढलान ${ap((a / b) * 100, 1)}% है। तिरछी लंबाई √(${a * k}² + ${b * k}²) = ${c * k} सेमी है।`,
        `tan θ = rise/horizontal length = ${a * k}/${b * k} = ${frac(a, b)}, so the slope is ${ap((a / b) * 100, 1)}%. The slanted length is √(${a * k}² + ${b * k}²) = ${c * k} cm.`);
    },
    // kyon-proof: sin^2 + cos^2 = 1 from Pythagoras
    (r) => {
      const [a, b, c] = pick(r, TRIPLES);
      return D("ch08-identities", "why-proof", `sin²θ + cos²θ = 1`,
        `समकोण त्रिभुज की भुजाएँ ${a}, ${b}, ${c} लेकर दिखाइए कि sin²θ + cos²θ = 1 क्यों होता है। फिर यही बात किसी भी न्यून कोण θ के लिए पाइथागोरस प्रमेय से सिद्ध कीजिए।`,
        `Using a right triangle with sides ${a}, ${b}, ${c}, show why sin²θ + cos²θ = 1. Then prove the same for any acute angle θ using the Pythagoras theorem.`,
        `यहाँ sin θ = ${frac(a, c)}, cos θ = ${frac(b, c)}, इसलिए sin²θ + cos²θ = (${a * a} + ${b * b})/${c * c} = 1। सामान्यतः sin θ = लंब/कर्ण, cos θ = आधार/कर्ण, और लंब² + आधार² = कर्ण² है; कर्ण² से भाग देने पर sin²θ + cos²θ = 1 मिलता है।`,
        `Here sin θ = ${frac(a, c)} and cos θ = ${frac(b, c)}, so sin²θ + cos²θ = (${a * a} + ${b * b})/${c * c} = 1. In general sin θ = perpendicular/hypotenuse and cos θ = base/hypotenuse, and perpendicular² + base² = hypotenuse²; dividing by hypotenuse² gives sin²θ + cos²θ = 1.`);
    },
    // do-concept: complementary angles + standard value
    (r) => {
      const A = pick(r, [20, 25, 35, 40, 55]);
      return D("ch08-identities", "two-concept", `1`,
        `मान निकालिए — sin ${90 - A}°/cos ${A}° − tan 45° + cos ${90 - A}°/sin ${A}°। हर पद को पूरक कोण के नियम से सरल कीजिए।`,
        `Evaluate sin ${90 - A}°/cos ${A}° − tan 45° + cos ${90 - A}°/sin ${A}°. Simplify each term using the complementary-angle rule.`,
        `sin ${90 - A}° = cos ${A}° और cos ${90 - A}° = sin ${A}° है, इसलिए पहला और तीसरा पद 1 और 1 हैं। tan 45° = 1 है। कुल मान 1 − 1 + 1 = 1 है।`,
        `sin ${90 - A}° = cos ${A}° and cos ${90 - A}° = sin ${A}°, so the first and third terms are 1 and 1. tan 45° = 1. The total is 1 − 1 + 1 = 1.`);
    },
    // andaza: compare sin and cos beyond 45
    (r) => {
      const A = pick(r, [50, 55, 60, 65, 70]);
      return D("ch08-standard", "estimate", `sin ${A}° > cos ${A}°`,
        `कैलकुलेटर बिना बताइए कि sin ${A}° और cos ${A}° में कौन बड़ा है। अंदाज़े का तर्क 45° से तुलना करके लिखिए।`,
        `Without a calculator, say which is larger, sin ${A}° or cos ${A}°. Give your reasoning by comparing with 45°.`,
        `${A}° > 45° है। 45° पर sin = cos होता है; उससे बड़े कोण पर sin बढ़ता और cos घटता है, इसलिए sin ${A}° > cos ${A}° है।`,
        `${A}° is greater than 45°. At 45°, sin = cos; beyond that sine increases and cosine decreases, so sin ${A}° > cos ${A}°.`);
    },
    // table padho: missing standard values
    (r) => {
      const k = ri(r, 2, 5);
      return D("ch08-standard", "table-graph", `${k} × (1/2 + 1/√2 + √3)`,
        `मानक कोणों की तालिका से खाली मान भरकर व्यंजक का मान निकालिए — ${k} × (sin 30° + cos 45° + tan 60°)। हर मान अलग-अलग लिखिए।`,
        `Fill in the missing standard values from the table and evaluate ${k} × (sin 30° + cos 45° + tan 60°). Write each value separately.`,
        `sin 30° = 1/2, cos 45° = 1/√2, tan 60° = √3 है। इसलिए व्यंजक ${k} × (1/2 + 1/√2 + √3) ≈ ${ap(k * (0.5 + 1 / Math.SQRT2 + Math.sqrt(3)))} है।`,
        `sin 30° = 1/2, cos 45° = 1/√2 and tan 60° = √3. So the expression is ${k} × (1/2 + 1/√2 + √3) ≈ ${ap(k * (0.5 + 1 / Math.SQRT2 + Math.sqrt(3)))}.`);
    },
    // statement sahi-galat: sin cannot exceed 1, tan can
    (r) => {
      const v = pick(r, [1.2, 1.5, 2]);
      return D("ch08-ratios", "statement", `पहला असंभव, दूसरा संभव`,
        `कथन जाँचिए — (i) किसी न्यून कोण के लिए sin θ = ${v} हो सकता है। (ii) किसी न्यून कोण के लिए tan θ = ${v} हो सकता है। भुजाओं के अर्थ से तर्क दीजिए।`,
        `Check the statements: (i) sin θ can equal ${v} for an acute angle. (ii) tan θ can equal ${v} for an acute angle. Reason using the meaning in terms of sides.`,
        `(i) असंभव है: sin θ = लंब/कर्ण और कर्ण सबसे लंबी भुजा है, इसलिए sin θ ≤ 1। (ii) संभव है: tan θ = लंब/आधार है और लंब आधार से बड़ा हो सकता है, जैसे tan 60° = √3 ≈ 1.73।`,
        `(i) is impossible: sin θ = perpendicular/hypotenuse and the hypotenuse is the longest side, so sin θ ≤ 1. (ii) is possible: tan θ = perpendicular/base and the perpendicular can exceed the base, as tan 60° = √3 ≈ 1.73 shows.`);
    },
    // reverse: tan given -> sin, cos
    (r) => {
      const [a, b, c] = pick(r, TRIPLES);
      return D("ch08-ratios", "reverse", `sin θ = ${frac(a, c)}, cos θ = ${frac(b, c)}`,
        `न्यून कोण θ के लिए tan θ = ${frac(a, b)} है। sin θ और cos θ निकालिए। भुजाओं वाला तरीका और सर्वसमिका वाला तरीका, दोनों में से एक चुनकर कारण लिखिए।`,
        `For an acute angle θ, tan θ = ${frac(a, b)}. Find sin θ and cos θ. Choose either the sides method or the identity method and explain your choice.`,
        `tan θ = लंब/आधार = ${a}/${b} मानने पर कर्ण √(${a}² + ${b}²) = ${c} है। इसलिए sin θ = ${frac(a, c)} और cos θ = ${frac(b, c)}।`,
        `Taking perpendicular/base = ${a}/${b} gives hypotenuse √(${a}² + ${b}²) = ${c}. Hence sin θ = ${frac(a, c)} and cos θ = ${frac(b, c)}.`);
    },
    // galti-pakdo: (sin+cos)^2 expanded wrongly
    (r) => {
      const [nHi, nEn] = pick(r, NAMES);
      const val = 1 + Math.sqrt(3) / 2;
      return D("ch08-identities", "mistake", `1 + √3/2 ≈ ${ap(val)}`,
        `${nHi} ने (sin 30° + cos 30°)² = sin²30° + cos²30° = 1 लिखा। गलती पकड़िए और सही मान निकालिए।`,
        `${nEn} wrote (sin 30° + cos 30°)² = sin²30° + cos²30° = 1. Spot the mistake and find the correct value.`,
        `(x + y)² = x² + 2xy + y² होता है; बीच वाला पद छूट गया। सही मान sin²30° + cos²30° + 2 sin 30° cos 30° = 1 + 2×(1/2)×(√3/2) = 1 + √3/2 ≈ ${ap(val)} है।`,
        `(x + y)² = x² + 2xy + y²; the middle term was dropped. The correct value is sin²30° + cos²30° + 2 sin 30° cos 30° = 1 + 2×(1/2)×(√3/2) = 1 + √3/2 ≈ ${ap(val)}.`);
    },
    // pattern: three identities all give 1
    (r) => {
      const A = pick(r, [25, 35, 40, 50, 65]);
      return D("ch08-identities", "pattern", `तीनों का मान 1, योग 3`,
        `पैटर्न देखिए — sin²30° + cos²30° = 1, sec²45° − tan²45° = 1, cosec²60° − cot²60° = 1। अब sin²${A}° + cos²${A}°, sec²${A}° − tan²${A}° और cosec²${A}° − cot²${A}° का योग बिना मान निकाले बताइए।`,
        `Notice the pattern: sin²30° + cos²30° = 1, sec²45° − tan²45° = 1, cosec²60° − cot²60° = 1. Now give the sum of sin²${A}° + cos²${A}°, sec²${A}° − tan²${A}° and cosec²${A}° − cot²${A}° without computing any values.`,
        `तीनों सर्वसमिकाएँ हर न्यून कोण के लिए 1 देती हैं, इसलिए ${A}° पर भी हर व्यंजक 1 है और योग 3 है। कोण का मान जानना ज़रूरी ही नहीं था।`,
        `All three identities equal 1 for every acute angle, so at ${A}° each expression is 1 and the sum is 3. The value of the angle was never needed.`);
    },
    // asli-zindagi: kite string
    (r) => {
      const L = pick(r, [40, 60, 80, 100]);
      return D("ch08-ratios", "real-life", `ऊँचाई ${L / 2}√3 मीटर, क्षैतिज दूरी ${L / 2} मीटर`,
        `पतंग की डोर ${L} मीटर लंबी है और ज़मीन से 60° का कोण बनाती है। पतंग की ऊँचाई और उड़ाने वाले से उसकी क्षैतिज दूरी निकालिए।`,
        `A kite string is ${L} m long and makes an angle of 60° with the ground. Find the height of the kite and its horizontal distance from the person flying it.`,
        `ऊँचाई = ${L} × sin 60° = ${L} × √3/2 = ${L / 2}√3 मीटर। क्षैतिज दूरी = ${L} × cos 60° = ${L} × 1/2 = ${L / 2} मीटर।`,
        `Height = ${L} × sin 60° = ${L} × √3/2 = ${L / 2}√3 m. Horizontal distance = ${L} × cos 60° = ${L} × 1/2 = ${L / 2} m.`);
    },
    // kyon-proof: cosec^2 = 1 + cot^2
    (r) => {
      return D("ch08-identities", "why-proof", `cosec²θ = 1 + cot²θ; θ = 30° पर 4 = 1 + 3`,
        `sin²θ + cos²θ = 1 से शुरू करके सिद्ध कीजिए कि cosec²θ = 1 + cot²θ। फिर θ = 30° रखकर जाँच कीजिए।`,
        `Starting from sin²θ + cos²θ = 1, prove that cosec²θ = 1 + cot²θ. Then check it with θ = 30°.`,
        `दोनों पक्षों को sin²θ से भाग देने पर 1 + cot²θ = cosec²θ मिलता है। θ = 30° पर cosec 30° = 2, इसलिए बायाँ पक्ष 4 है; cot 30° = √3, इसलिए दायाँ पक्ष 1 + 3 = 4 है ✓।`,
        `Dividing both sides by sin²θ gives 1 + cot²θ = cosec²θ. At θ = 30°, cosec 30° = 2 so the left side is 4; cot 30° = √3 so the right side is 1 + 3 = 4. ✓`);
    },
    // do-concept: identity + standard angle simplify
    (r) => {
      const A = pick(r, [30, 45, 60]), k = ri(r, 2, 6);
      return D("ch08-identities", "two-concept", `${k + 1}`,
        `सरल कीजिए — ${k}(sec²${A}° − tan²${A}°) + sin 90°। पहले सर्वसमिका, फिर मानक मान का प्रयोग लिखिए।`,
        `Simplify ${k}(sec²${A}° − tan²${A}°) + sin 90°. Show first the identity step, then the standard value.`,
        `sec²${A}° − tan²${A}° = 1 (सर्वसमिका) और sin 90° = 1 है। इसलिए मान ${k} × 1 + 1 = ${k + 1} है।`,
        `sec²${A}° − tan²${A}° = 1 by the identity, and sin 90° = 1. So the value is ${k} × 1 + 1 = ${k + 1}.`);
    },
    // andaza: tan below 45
    (r) => {
      const A = pick(r, [20, 25, 35, 40]);
      return D("ch08-standard", "estimate", `tan ${A}° < 1 और sin ${A}° < cos ${A}°`,
        `कैलकुलेटर बिना बताइए — tan ${A}° , 1 से बड़ा है या छोटा? sin ${A}° और cos ${A}° में कौन बड़ा है? तर्क लिखिए।`,
        `Without a calculator: is tan ${A}° greater or smaller than 1? Which is larger, sin ${A}° or cos ${A}°? Give your reasoning.`,
        `${A}° < 45° है और tan 45° = 1, tan बढ़ता है, इसलिए tan ${A}° < 1। 45° से छोटे कोण पर sin < cos होता है, इसलिए sin ${A}° < cos ${A}° है।`,
        `${A}° < 45° and tan 45° = 1 with tan increasing, so tan ${A}° < 1. Below 45°, sine is smaller than cosine, so sin ${A}° < cos ${A}°.`);
    },
    // diagram padho: all ratios from labelled triangle
    (r) => {
      const [a, b, c] = pick(r, TRIPLES), k = ri(r, 2, 4);
      return D("ch08-ratios", "table-graph", `sin θ = ${frac(a, c)}, cos θ = ${frac(b, c)}, tan θ = ${frac(a, b)}`,
        `आकृति का वर्णन पढ़िए — समकोण त्रिभुज में कोण θ के सामने की भुजा ${a * k} सेमी, पास वाली भुजा ${b * k} सेमी है। कर्ण निकालकर sin θ, cos θ, tan θ लिखिए। भुजाएँ ${k} गुनी होने से अनुपात क्यों नहीं बदले?`,
        `Read the figure description: in a right triangle, the side opposite angle θ is ${a * k} cm and the adjacent side is ${b * k} cm. Find the hypotenuse and write sin θ, cos θ and tan θ. Why do the ratios not change when the sides are scaled by ${k}?`,
        `कर्ण √(${a * k}² + ${b * k}²) = ${c * k} सेमी है। sin θ = ${a * k}/${c * k} = ${frac(a, c)}, cos θ = ${frac(b, c)}, tan θ = ${frac(a, b)}। अंश और हर दोनों में ${k} कट जाता है, इसलिए अनुपात कोण पर निर्भर है, आकार पर नहीं।`,
        `The hypotenuse is √(${a * k}² + ${b * k}²) = ${c * k} cm. sin θ = ${a * k}/${c * k} = ${frac(a, c)}, cos θ = ${frac(b, c)}, tan θ = ${frac(a, b)}. The factor ${k} cancels, so ratios depend on the angle, not the size.`);
    },
    // statement sahi-galat: sin A = cos A
    (r) => {
      return D("ch08-identities", "statement", `A = 45°`,
        `कथन जाँचिए — "न्यून कोण A के लिए sin A = cos A हो तो A = 45° ही होगा।" तर्क दीजिए और बताइए कि A = 30° पर यह क्यों नहीं होता।`,
        `Check the statement: "For an acute angle A, if sin A = cos A then A must be 45°." Give your reasoning and explain why it fails at A = 30°.`,
        `cos A = sin(90° − A) है, इसलिए sin A = sin(90° − A) से A = 90° − A, अर्थात A = 45°। A = 30° पर sin 30° = 1/2 और cos 30° = √3/2 बराबर नहीं हैं।`,
        `cos A = sin(90° − A), so sin A = sin(90° − A) gives A = 90° − A, that is A = 45°. At A = 30°, sin 30° = 1/2 and cos 30° = √3/2 are not equal.`);
    },
    // reverse: cos given -> sin, tan, sec
    (r) => {
      const [a, b, c] = pick(r, TRIPLES);
      return D("ch08-ratios", "reverse", `sin θ = ${frac(a, c)}, tan θ = ${frac(a, b)}, sec θ = ${frac(c, b)}`,
        `न्यून कोण θ के लिए cos θ = ${frac(b, c)} है। sin θ, tan θ और sec θ निकालिए।`,
        `For an acute angle θ, cos θ = ${frac(b, c)}. Find sin θ, tan θ and sec θ.`,
        `आधार ${b}, कर्ण ${c} मानने पर लंब √(${c}² − ${b}²) = ${a} है। इसलिए sin θ = ${frac(a, c)}, tan θ = ${frac(a, b)} और sec θ = 1/cos θ = ${frac(c, b)}।`,
        `Taking base ${b} and hypotenuse ${c}, the perpendicular is √(${c}² − ${b}²) = ${a}. Hence sin θ = ${frac(a, c)}, tan θ = ${frac(a, b)} and sec θ = 1/cos θ = ${frac(c, b)}.`);
    },
    // galti-pakdo: sin 2A = 2 sin A
    (r) => {
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch08-standard", "mistake", `sin 60° = √3/2 ≈ ${ap(Math.sqrt(3) / 2)}, 2 sin 30° = 1`,
        `${nHi} कहता है sin 60° = 2 × sin 30° होगा, क्योंकि कोण दोगुना है। मानक मानों से जाँचकर गलती समझाइए।`,
        `${nEn} says sin 60° should equal 2 × sin 30° because the angle is doubled. Check with standard values and explain the mistake.`,
        `sin 60° = √3/2 ≈ ${ap(Math.sqrt(3) / 2)} है, जबकि 2 × sin 30° = 2 × 1/2 = 1 है। दोनों बराबर नहीं हैं — sin कोण के साथ सीधी रेखा की तरह नहीं बढ़ता; वह 1 से ऊपर जा ही नहीं सकता।`,
        `sin 60° = √3/2 ≈ ${ap(Math.sqrt(3) / 2)}, while 2 × sin 30° = 2 × 1/2 = 1. They are not equal: sine does not grow in a straight line with the angle, and it can never exceed 1.`);
    },
    // asli-zindagi: road slope percent
    (r) => {
      const rise = ri(r, 3, 9), run = rise + ri(r, 20, 60);
      return D("ch08-ratios", "real-life", `tan θ = ${frac(rise, run)}, ढलान ${ap((rise / run) * 100, 1)}%, θ < 45°`,
        `सड़क ${run} मीटर क्षैतिज दूरी में ${rise} मीटर ऊपर उठती है। सड़क के कोण θ के लिए tan θ और ढलान प्रतिशत निकालिए। θ, 45° से छोटा क्यों है?`,
        `A road rises ${rise} m over a horizontal distance of ${run} m. For the road's angle θ, find tan θ and the slope as a percentage. Why is θ smaller than 45°?`,
        `tan θ = ${rise}/${run} = ${frac(rise, run)}, ढलान ${ap((rise / run) * 100, 1)}% है। tan θ < 1 = tan 45° है, इसलिए θ < 45° है — उठान क्षैतिज दूरी से बहुत कम है।`,
        `tan θ = ${rise}/${run} = ${frac(rise, run)}, a slope of ${ap((rise / run) * 100, 1)}%. Since tan θ < 1 = tan 45°, θ < 45°: the rise is much smaller than the horizontal distance.`);
    },
    // do-concept: prove (1-sin^2)(1+tan^2)=1
    (r) => {
      return D("ch08-identities", "two-concept", `1`,
        `सिद्ध कीजिए कि (1 − sin²θ)(1 + tan²θ) = 1। हर चरण में इस्तेमाल हुई सर्वसमिका का नाम लिखिए और θ = 45° पर जाँच कीजिए।`,
        `Prove that (1 − sin²θ)(1 + tan²θ) = 1. Name the identity used at each step and check with θ = 45°.`,
        `1 − sin²θ = cos²θ (पहली सर्वसमिका) और 1 + tan²θ = sec²θ (दूसरी सर्वसमिका)। गुणनफल cos²θ × sec²θ = cos²θ × 1/cos²θ = 1। θ = 45° पर (1 − 1/2)(1 + 1) = 1 ✓।`,
        `1 − sin²θ = cos²θ (first identity) and 1 + tan²θ = sec²θ (second identity). The product is cos²θ × sec²θ = cos²θ × 1/cos²θ = 1. At θ = 45°: (1 − 1/2)(1 + 1) = 1. ✓`);
    },
  ],
  // ================= ch09 Heights and Distances =================
  ch09: [
    // reverse: height + angle -> distance
    (r) => {
      const h = pick(r, [20, 30, 40, 50, 60]);
      const [ang, dist, distVal] = pick(r, [
        [45, `${h}`, h], [30, `${h}√3`, h * Math.sqrt(3)], [60, `${h}/√3`, h / Math.sqrt(3)],
      ] as const);
      return D("ch09-height-distance", "reverse", `${dist} मीटर ≈ ${ap(distVal, 1)} मीटर`,
        `एक मीनार ${h} मीटर ऊँची है। ज़मीन के किसी बिंदु से उसके शिखर का उन्नयन कोण ${ang}° है। बिंदु की मीनार के पाद से दूरी निकालिए।`,
        `A tower is ${h} m high. From a point on the ground, the angle of elevation of its top is ${ang}°. Find the distance of the point from the foot of the tower.`,
        `tan ${ang}° = ऊँचाई/दूरी = ${h}/दूरी, इसलिए दूरी = ${h}/tan ${ang}° = ${dist} मीटर ≈ ${ap(distVal, 1)} मीटर।`,
        `tan ${ang}° = height/distance = ${h}/distance, so distance = ${h}/tan ${ang}° = ${dist} m ≈ ${ap(distVal, 1)} m.`);
    },
    // galti-pakdo: depression measured from vertical
    (r) => {
      const h = pick(r, [30, 40, 60]);
      const d = h * Math.sqrt(3);
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch09-height-distance", "mistake", `अवनमन कोण 30°`,
        `${h} मीटर ऊँची इमारत से नाव की क्षैतिज दूरी लगभग ${ap(d, 1)} मीटर है। ${nHi} ने अवनमन कोण 60° लिखा, क्योंकि उसने कोण ऊर्ध्वाधर रेखा से नापा। सही अवनमन कोण निकालिए और परिभाषा लिखिए।`,
        `From a building ${h} m high, a boat is at a horizontal distance of about ${ap(d, 1)} m. ${nEn} wrote the angle of depression as 60°, measuring from the vertical. Find the correct angle of depression and state its definition.`,
        `अवनमन कोण क्षैतिज रेखा से नीचे की ओर नापा जाता है। tan(अवनमन) = ${h}/${ap(d, 1)} = 1/√3, इसलिए अवनमन कोण 30° है। ऊर्ध्वाधर से नापा कोण इसका पूरक 60° है, वह अवनमन कोण नहीं है।`,
        `The angle of depression is measured downwards from the horizontal. tan(depression) = ${h}/${ap(d, 1)} = 1/√3, so the angle of depression is 30°. The angle from the vertical, 60°, is its complement, not the angle of depression.`);
    },
    // pattern: shadow distances at 60, 45, 30
    (r) => {
      const h = pick(r, [10, 20, 30, 40]);
      return D("ch09-height-distance", "pattern", `${h}/√3, ${h}, ${h}√3 मीटर`,
        `${h} मीटर ऊँचे खंभे के शिखर का उन्नयन कोण अलग-अलग समय पर 60°, 45°, 30° नापा गया। हर बार प्रेक्षक की पाद से दूरी निकालिए और पैटर्न लिखिए — कोण घटने पर दूरी कैसे बदलती है?`,
        `The angle of elevation of the top of a pole ${h} m high is measured as 60°, 45° and 30° at different times. Find the observer's distance from the foot each time and state the pattern: how does the distance change as the angle decreases?`,
        `दूरी = ${h}/tan(कोण)। 60° पर ${h}/√3 मीटर, 45° पर ${h} मीटर, 30° पर ${h}√3 मीटर। कोण घटने पर tan घटता है, इसलिए दूरी बढ़ती है — हर चरण में √3 गुनी।`,
        `Distance = ${h}/tan(angle). At 60° it is ${h}/√3 m, at 45° it is ${h} m, at 30° it is ${h}√3 m. As the angle decreases, tan decreases, so the distance grows — by a factor of √3 at each step.`);
    },
    // asli-zindagi: building from its shadow
    (r) => {
      const s = pick(r, [15, 20, 25, 30, 40]);
      const [ang, hExpr, hVal] = pick(r, [
        [45, `${s}`, s], [30, `${s}/√3`, s / Math.sqrt(3)], [60, `${s}√3`, s * Math.sqrt(3)],
      ] as const);
      return D("ch09-height-distance", "real-life", `${hExpr} मीटर ≈ ${ap(hVal, 1)} मीटर`,
        `इमारत की परछाईं ${s} मीटर लंबी है और सूर्य का उन्नयन कोण ${ang}° है। इमारत की ऊँचाई निकालिए।`,
        `A building casts a shadow ${s} m long and the sun's angle of elevation is ${ang}°. Find the height of the building.`,
        `tan ${ang}° = ऊँचाई/परछाईं = ऊँचाई/${s}, इसलिए ऊँचाई = ${s} × tan ${ang}° = ${hExpr} मीटर ≈ ${ap(hVal, 1)} मीटर।`,
        `tan ${ang}° = height/shadow = height/${s}, so height = ${s} × tan ${ang}° = ${hExpr} m ≈ ${ap(hVal, 1)} m.`);
    },
    // kyon-proof: depression equals elevation
    (r) => {
      const ang = pick(r, [25, 30, 35, 40, 50]);
      return D("ch09-height-distance", "why-proof", `दोनों कोण ${ang}° हैं`,
        `मीनार के शिखर से ज़मीन के बिंदु का अवनमन कोण ${ang}° है। सिद्ध कीजिए कि उस बिंदु से शिखर का उन्नयन कोण भी ${ang}° ही होगा।`,
        `The angle of depression of a point on the ground from the top of a tower is ${ang}°. Prove that the angle of elevation of the top from that point is also ${ang}°.`,
        `शिखर से खींची क्षैतिज रेखा और ज़मीन समांतर हैं, और दृष्टि रेखा तिर्यक रेखा है। एकांतर अंतःकोण बराबर होते हैं, इसलिए उन्नयन कोण = अवनमन कोण = ${ang}°।`,
        `The horizontal line through the top and the ground are parallel, and the line of sight is a transversal. Alternate interior angles are equal, so the angle of elevation equals the angle of depression, ${ang}°.`);
    },
    // do-concept: two observers on opposite sides
    (r) => {
      const h = pick(r, [20, 30, 40, 50]);
      const total = h + h * Math.sqrt(3);
      return D("ch09-height-distance", "two-concept", `${h}(1 + √3) मीटर ≈ ${ap(total, 1)} मीटर`,
        `${h} मीटर ऊँची मीनार के दोनों ओर दो प्रेक्षक खड़े हैं। एक ओर उन्नयन कोण 45° और दूसरी ओर 30° है। दोनों प्रेक्षकों के बीच की दूरी निकालिए।`,
        `Two observers stand on opposite sides of a tower ${h} m high. The angles of elevation are 45° on one side and 30° on the other. Find the distance between the two observers.`,
        `45° वाली ओर दूरी ${h}/tan 45° = ${h} मीटर, 30° वाली ओर ${h}/tan 30° = ${h}√3 मीटर है। कुल दूरी ${h} + ${h}√3 = ${h}(1 + √3) ≈ ${ap(total, 1)} मीटर है।`,
        `On the 45° side the distance is ${h}/tan 45° = ${h} m; on the 30° side it is ${h}/tan 30° = ${h}√3 m. The total distance is ${h} + ${h}√3 = ${h}(1 + √3) ≈ ${ap(total, 1)} m.`);
    },
    // andaza: estimate tree height from approximate tan
    (r) => {
      const d = pick(r, [20, 25, 40, 50]);
      const t = pick(r, [0.6, 0.8, 1.2]);
      const h = d * t, lo = d * (t - 0.05), hi = d * (t + 0.05);
      return D("ch09-height-distance", "estimate", `लगभग ${ap(h, 1)} मीटर (${ap(lo, 1)}–${ap(hi, 1)} मीटर)`,
        `पेड़ से ${d} मीटर दूर खड़े होकर शिखर का उन्नयन कोण नापा गया, जिसका tan लगभग ${t} है। पेड़ की ऊँचाई का अंदाज़ा लगाइए। tan में 0.05 तक की गलती हो तो ऊँचाई किस सीमा में होगी?`,
        `Standing ${d} m from a tree, the angle of elevation of its top is measured, with tan approximately ${t}. Estimate the height of the tree. If tan could be off by 0.05, within what range does the height lie?`,
        `ऊँचाई ≈ ${d} × ${t} = ${ap(h, 1)} मीटर। tan की 0.05 गलती ऊँचाई में ${d} × 0.05 = ${ap(d * 0.05, 1)} मीटर की गलती बनती है, इसलिए ऊँचाई ${ap(lo, 1)} से ${ap(hi, 1)} मीटर के बीच है।`,
        `Height ≈ ${d} × ${t} = ${ap(h, 1)} m. An error of 0.05 in tan becomes ${d} × 0.05 = ${ap(d * 0.05, 1)} m in height, so the height lies between ${ap(lo, 1)} m and ${ap(hi, 1)} m.`);
    },
    // table padho: height-distance-angle rows
    (r) => {
      const h = pick(r, [12, 18, 24, 30]);
      return D("ch09-height-distance", "table-graph", `तीसरी पंक्ति में कोण 60°`,
        `तालिका पढ़िए — मीनार की ऊँचाई ${h} मीटर है। पंक्ति 1: दूरी ${h} मीटर, कोण 45°। पंक्ति 2: दूरी ${h}√3 मीटर, कोण 30°। पंक्ति 3: दूरी ${h}/√3 मीटर, कोण ?। खाली कोण निकालिए और तालिका का नियम लिखिए।`,
        `Read the table: a tower is ${h} m high. Row 1: distance ${h} m, angle 45°. Row 2: distance ${h}√3 m, angle 30°. Row 3: distance ${h}/√3 m, angle ?. Find the missing angle and state the rule behind the table.`,
        `tan(कोण) = ${h}/दूरी है। पंक्ति 3 में tan = ${h}/(${h}/√3) = √3, इसलिए कोण 60° है। नियम: दूरी घटने पर tan बढ़ता है, इसलिए कोण बढ़ता है।`,
        `tan(angle) = ${h}/distance. In row 3, tan = ${h}/(${h}/√3) = √3, so the angle is 60°. The rule: as distance decreases, tan increases, so the angle increases.`);
    },
    // statement sahi-galat: taller tower, bigger angle?
    (r) => {
      const h1 = pick(r, [40, 50, 60]), d1 = h1 * 2, h2 = h1 / 2, d2 = h2;
      return D("ch09-height-distance", "statement", `कथन गलत है`,
        `कथन जाँचिए — "ऊँची मीनार का उन्नयन कोण हमेशा बड़ा होता है।" मीनार A: ऊँचाई ${h1} मीटर, दूरी ${d1} मीटर। मीनार B: ऊँचाई ${h2} मीटर, दूरी ${d2} मीटर। दोनों के tan निकालकर तर्क दीजिए।`,
        `Check the statement: "A taller tower always has a larger angle of elevation." Tower A: height ${h1} m, distance ${d1} m. Tower B: height ${h2} m, distance ${d2} m. Compute both values of tan and give your reasoning.`,
        `A के लिए tan = ${h1}/${d1} = 1/2, B के लिए tan = ${h2}/${d2} = 1 है। छोटी मीनार B का कोण बड़ा है, क्योंकि कोण सिर्फ़ ऊँचाई पर नहीं, ऊँचाई और दूरी के अनुपात पर निर्भर है। कथन गलत है।`,
        `For A, tan = ${h1}/${d1} = 1/2; for B, tan = ${h2}/${d2} = 1. The shorter tower B has the larger angle, because the angle depends on the ratio of height to distance, not height alone. The statement is false.`);
    },
    // reverse: depression between buildings -> distance
    (r) => {
      const H = pick(r, [50, 60, 70, 80]), h = H - pick(r, [20, 30, 40]);
      const diff = H - h;
      const [ang, dist, distVal] = pick(r, [
        [45, `${diff}`, diff], [30, `${diff}√3`, diff * Math.sqrt(3)],
      ] as const);
      return D("ch09-height-distance", "reverse", `${dist} मीटर ≈ ${ap(distVal, 1)} मीटर`,
        `${H} मीटर ऊँची इमारत की छत से सामने वाली ${h} मीटर ऊँची इमारत की छत का अवनमन कोण ${ang}° है। दोनों इमारतों के बीच की दूरी निकालिए।`,
        `From the roof of a building ${H} m high, the angle of depression of the roof of a building ${h} m high opposite it is ${ang}°. Find the distance between the two buildings.`,
        `छतों की ऊँचाई का अंतर ${H} − ${h} = ${diff} मीटर है। tan ${ang}° = ${diff}/दूरी, इसलिए दूरी = ${diff}/tan ${ang}° = ${dist} मीटर ≈ ${ap(distVal, 1)} मीटर।`,
        `The difference in roof heights is ${H} − ${h} = ${diff} m. tan ${ang}° = ${diff}/distance, so distance = ${diff}/tan ${ang}° = ${dist} m ≈ ${ap(distVal, 1)} m.`);
    },
    // galti-pakdo: sin used instead of tan
    (r) => {
      const h = pick(r, [20, 30, 40, 50]);
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch09-height-distance", "mistake", `दूरी ${h}√3 मीटर, दृष्टि रेखा ${2 * h} मीटर`,
        `${h} मीटर ऊँची मीनार के शिखर का उन्नयन कोण 30° है। ${nHi} ने दूरी = ${h}/sin 30° = ${2 * h} मीटर लिखी। गलती पकड़िए — ${2 * h} मीटर असल में क्या है? सही दूरी निकालिए।`,
        `The angle of elevation of the top of a tower ${h} m high is 30°. ${nEn} wrote distance = ${h}/sin 30° = ${2 * h} m. Spot the mistake: what is ${2 * h} m actually? Find the correct distance.`,
        `sin में कर्ण आता है, इसलिए ${h}/sin 30° = ${2 * h} मीटर दृष्टि रेखा (कर्ण) है, ज़मीन की दूरी नहीं। दूरी के लिए tan चाहिए: दूरी = ${h}/tan 30° = ${h}√3 मीटर।`,
        `Sine involves the hypotenuse, so ${h}/sin 30° = ${2 * h} m is the line of sight (hypotenuse), not the ground distance. For the distance we need tan: distance = ${h}/tan 30° = ${h}√3 m.`);
    },
    // pattern: walking towards tower, angle 30 to 45
    (r) => {
      const h = pick(r, [20, 30, 40, 60]);
      const walked = h * Math.sqrt(3) - h;
      return D("ch09-height-distance", "pattern", `${h}(√3 − 1) मीटर ≈ ${ap(walked, 1)} मीटर`,
        `एक व्यक्ति ${h} मीटर ऊँची मीनार की ओर चलता है। पहले उन्नयन कोण 30° था, कुछ चलने के बाद 45° हो गया। वह कितनी दूरी चला?`,
        `A person walks towards a tower ${h} m high. The angle of elevation was first 30°, and after walking some distance it became 45°. How far did the person walk?`,
        `पहली दूरी ${h}/tan 30° = ${h}√3 मीटर, दूसरी ${h}/tan 45° = ${h} मीटर है। चली गई दूरी ${h}√3 − ${h} = ${h}(√3 − 1) ≈ ${ap(walked, 1)} मीटर है।`,
        `The first distance is ${h}/tan 30° = ${h}√3 m and the second is ${h}/tan 45° = ${h} m. The distance walked is ${h}√3 − ${h} = ${h}(√3 − 1) ≈ ${ap(walked, 1)} m.`);
    },
    // asli-zindagi: kite height in this chapter's language
    (r) => {
      const L = pick(r, [50, 80, 100, 120]);
      return D("ch09-height-distance", "real-life", `ऊँचाई ${L / 2}√3 मीटर ≈ ${ap((L / 2) * Math.sqrt(3), 1)} मीटर`,
        `पतंग की डोर ${L} मीटर है और ज़मीन से 60° का कोण बनाती है। डोर को सीधी रेखा मानकर पतंग की ऊँचाई निकालिए। यह उन्नयन कोण का सवाल क्यों है?`,
        `A kite string is ${L} m long and makes 60° with the ground. Treating the string as a straight line, find the height of the kite. Why is this an angle-of-elevation problem?`,
        `डोर दृष्टि रेखा है और 60° उन्नयन कोण है। ऊँचाई = ${L} × sin 60° = ${L / 2}√3 ≈ ${ap((L / 2) * Math.sqrt(3), 1)} मीटर।`,
        `The string is the line of sight and 60° is the angle of elevation. Height = ${L} × sin 60° = ${L / 2}√3 ≈ ${ap((L / 2) * Math.sqrt(3), 1)} m.`);
    },
    // kyon-proof: eye height must be added
    (r) => {
      const eye = pick(r, [1.5, 1.6, 1.7]), d = pick(r, [20, 30, 40]);
      return D("ch09-height-distance", "why-proof", `कुल ऊँचाई ${ap(eye + d, 1)} मीटर`,
        `एक व्यक्ति की आँख ज़मीन से ${eye} मीटर ऊपर है। वह ${d} मीटर दूर खड़े होकर इमारत के शिखर का उन्नयन कोण 45° नापता है। इमारत की कुल ऊँचाई निकालिए और समझाइए कि आँख की ऊँचाई क्यों जोड़नी पड़ती है।`,
        `A person's eye is ${eye} m above the ground. Standing ${d} m away, they measure the angle of elevation of a building's top as 45°. Find the total height of the building and explain why the eye height must be added.`,
        `आँख से शिखर तक की ऊँचाई ${d} × tan 45° = ${d} मीटर है। उन्नयन कोण आँख से नापा जाता है, ज़मीन से नहीं, इसलिए कुल ऊँचाई ${d} + ${eye} = ${ap(eye + d, 1)} मीटर है।`,
        `The height from eye level to the top is ${d} × tan 45° = ${d} m. The angle of elevation is measured from the eye, not the ground, so the total height is ${d} + ${eye} = ${ap(eye + d, 1)} m.`);
    },
    // do-concept: two boats from a cliff
    (r) => {
      const h = pick(r, [30, 40, 50, 60]);
      const gap = h * Math.sqrt(3) - h;
      return D("ch09-height-distance", "two-concept", `${h}(√3 − 1) मीटर ≈ ${ap(gap, 1)} मीटर`,
        `${h} मीटर ऊँची चट्टान से एक ही दिशा में दो नावों के अवनमन कोण 45° और 30° हैं। दोनों नावों के बीच की दूरी निकालिए।`,
        `From a cliff ${h} m high, the angles of depression of two boats in the same direction are 45° and 30°. Find the distance between the two boats.`,
        `45° वाली नाव की दूरी ${h}/tan 45° = ${h} मीटर, 30° वाली की ${h}/tan 30° = ${h}√3 मीटर है। बीच की दूरी ${h}√3 − ${h} = ${h}(√3 − 1) ≈ ${ap(gap, 1)} मीटर है।`,
        `The boat at 45° is ${h}/tan 45° = ${h} m away and the one at 30° is ${h}/tan 30° = ${h}√3 m away. The distance between them is ${h}√3 − ${h} = ${h}(√3 − 1) ≈ ${ap(gap, 1)} m.`);
    },
    // andaza: angle between 30 and 45 from ratio
    (r) => {
      const h = pick(r, [24, 30, 36, 40]), d = h + pick(r, [6, 10, 14]);
      return D("ch09-height-distance", "estimate", `कोण 30° और 45° के बीच है`,
        `मीनार ${h} मीटर ऊँची है और प्रेक्षक पाद से ${d} मीटर दूर है। बिना कैलकुलेटर बताइए कि उन्नयन कोण 30° से छोटा, 30°–45° के बीच, या 45° से बड़ा — कौन-सा है? तर्क लिखिए।`,
        `A tower is ${h} m high and the observer is ${d} m from its foot. Without a calculator, say whether the angle of elevation is below 30°, between 30° and 45°, or above 45°. Give your reasoning.`,
        `tan(कोण) = ${h}/${d} = ${frac(h, d)} ≈ ${ap(h / d)} है। tan 30° ≈ 0.58 और tan 45° = 1 है, और ${ap(h / d)} इनके बीच है, इसलिए कोण 30° और 45° के बीच है।`,
        `tan(angle) = ${h}/${d} = ${frac(h, d)} ≈ ${ap(h / d)}. Since tan 30° ≈ 0.58 and tan 45° = 1, and ${ap(h / d)} lies between them, the angle is between 30° and 45°.`);
    },
    // diagram padho: labelled tower triangle
    (r) => {
      const d = pick(r, [30, 40, 50, 60]);
      return D("ch09-height-distance", "table-graph", `AB = ${d}/√3 मीटर, AC = ${2 * d}/√3 मीटर`,
        `आकृति का वर्णन पढ़िए — AB मीनार है (A शिखर, B पाद), C ज़मीन पर प्रेक्षक है, BC = ${d} मीटर और ∠ACB = 30° है। AB और दृष्टि रेखा AC निकालिए।`,
        `Read the figure description: AB is a tower (A the top, B the foot), C is an observer on the ground, BC = ${d} m and ∠ACB = 30°. Find AB and the line of sight AC.`,
        `tan 30° = AB/${d}, इसलिए AB = ${d}/√3 मीटर। cos 30° = ${d}/AC, इसलिए AC = ${d}/(√3/2) = ${2 * d}/√3 मीटर।`,
        `tan 30° = AB/${d}, so AB = ${d}/√3 m. cos 30° = ${d}/AC, so AC = ${d}/(√3/2) = ${2 * d}/√3 m.`);
    },
    // statement sahi-galat: approaching increases angle
    (r) => {
      const h = pick(r, [20, 30, 40]);
      return D("ch09-height-distance", "statement", `कथन सही है`,
        `कथन जाँचिए — "${h} मीटर ऊँची मीनार की ओर बढ़ने पर उन्नयन कोण हमेशा बढ़ता है।" tan के सूत्र से तर्क दीजिए और दो दूरियों पर उदाहरण भी दीजिए।`,
        `Check the statement: "Walking towards a tower ${h} m high, the angle of elevation always increases." Reason using the tan formula and give an example at two distances.`,
        `tan(कोण) = ${h}/दूरी है। दूरी घटने पर यह भिन्न बढ़ती है, इसलिए कोण बढ़ता है। उदाहरण: दूरी ${h}√3 मीटर पर कोण 30°, दूरी ${h} मीटर पर कोण 45° है। कथन सही है।`,
        `tan(angle) = ${h}/distance. As the distance decreases this fraction increases, so the angle increases. For example, at distance ${h}√3 m the angle is 30°, and at ${h} m it is 45°. The statement is true.`);
    },
    // reverse: identify the angle from height and distance
    (r) => {
      const d = pick(r, [15, 20, 25, 30]);
      const [hExpr, ang] = pick(r, [
        [`${d}`, 45], [`${d}√3`, 60], [`${d}/√3`, 30],
      ] as const);
      return D("ch09-height-distance", "reverse", `उन्नयन कोण ${ang}°`,
        `मीनार की ऊँचाई ${hExpr} मीटर है और प्रेक्षक पाद से ${d} मीटर दूर है। उन्नयन कोण निकालिए।`,
        `A tower is ${hExpr} m high and the observer is ${d} m from its foot. Find the angle of elevation.`,
        `tan(कोण) = ऊँचाई/दूरी = ${hExpr}/${d} = tan ${ang}°, इसलिए उन्नयन कोण ${ang}° है।`,
        `tan(angle) = height/distance = ${hExpr}/${d} = tan ${ang}°, so the angle of elevation is ${ang}°.`);
    },
    // galti-pakdo: forgetting eye height
    (r) => {
      const eye = pick(r, [1.5, 1.6, 1.8]), d = pick(r, [25, 35, 45]);
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch09-height-distance", "mistake", `सही ऊँचाई ${ap(d + eye, 1)} मीटर, गलती ${eye} मीटर`,
        `${nHi} ने ${d} मीटर दूर से इमारत के शिखर का उन्नयन कोण 45° नापा और ऊँचाई ${d} मीटर लिख दी। उसकी आँख ज़मीन से ${eye} मीटर ऊपर है। गलती पकड़िए और सही ऊँचाई निकालिए।`,
        `${nEn} measured the angle of elevation of a building's top as 45° from ${d} m away and wrote the height as ${d} m. Their eye is ${eye} m above the ground. Spot the mistake and find the correct height.`,
        `${d} × tan 45° = ${d} मीटर आँख के स्तर से ऊपर की ऊँचाई है। कुल ऊँचाई ${d} + ${eye} = ${ap(d + eye, 1)} मीटर है; गलती ठीक आँख की ऊँचाई ${eye} मीटर की है।`,
        `${d} × tan 45° = ${d} m is the height above eye level. The total height is ${d} + ${eye} = ${ap(d + eye, 1)} m; the error is exactly the eye height, ${eye} m.`);
    },
    // asli-zindagi: lighthouse and approaching ship
    (r) => {
      const h = pick(r, [40, 50, 60, 75]), v = pick(r, [10, 15, 20, 25]);
      const dist = h * Math.sqrt(3), time = dist / v;
      return D("ch09-height-distance", "real-life", `दूरी ${h}√3 मीटर ≈ ${ap(dist, 1)} मीटर, समय ≈ ${ap(time, 1)} मिनट`,
        `${h} मीटर ऊँचे प्रकाश-स्तंभ से जहाज़ का अवनमन कोण 30° है। जहाज़ ${v} मीटर प्रति मिनट की चाल से सीधे स्तंभ की ओर आ रहा है। जहाज़ की दूरी और पहुँचने का समय निकालिए।`,
        `From a lighthouse ${h} m high, the angle of depression of a ship is 30°. The ship is sailing straight towards the lighthouse at ${v} m per minute. Find the ship's distance and the time it will take to arrive.`,
        `दूरी = ${h}/tan 30° = ${h}√3 ≈ ${ap(dist, 1)} मीटर। समय = दूरी/चाल = ${ap(dist, 1)}/${v} ≈ ${ap(time, 1)} मिनट।`,
        `Distance = ${h}/tan 30° = ${h}√3 ≈ ${ap(dist, 1)} m. Time = distance/speed = ${ap(dist, 1)}/${v} ≈ ${ap(time, 1)} minutes.`);
    },
    // do-concept: two towers, elevation and depression
    (r) => {
      const d = pick(r, [20, 30, 40]), h = pick(r, [15, 25, 35]);
      const H = h + d;
      return D("ch09-height-distance", "two-concept", `ऊँची मीनार ${H} मीटर, tan(अवनमन) = ${frac(H, d)}`,
        `दो मीनारों के बीच दूरी ${d} मीटर है। छोटी मीनार ${h} मीटर ऊँची है। छोटी मीनार के शिखर से ऊँची मीनार के शिखर का उन्नयन कोण 45° है। ऊँची मीनार की ऊँचाई निकालिए। फिर ऊँची मीनार के शिखर से छोटी मीनार के पाद के अवनमन कोण का tan लिखिए।`,
        `Two towers are ${d} m apart. The shorter tower is ${h} m high. From its top, the angle of elevation of the taller tower's top is 45°. Find the height of the taller tower. Then write tan of the angle of depression of the shorter tower's foot from the taller tower's top.`,
        `शिखरों की ऊँचाई का अंतर ${d} × tan 45° = ${d} मीटर है, इसलिए ऊँची मीनार ${h} + ${d} = ${H} मीटर है। अवनमन के लिए tan = ${H}/${d} = ${frac(H, d)} है।`,
        `The difference in top heights is ${d} × tan 45° = ${d} m, so the taller tower is ${h} + ${d} = ${H} m high. For the depression, tan = ${H}/${d} = ${frac(H, d)}.`);
    },
  ],
  // ================= ch10 Circles =================
  ch10: [
    // reverse: radius + OP -> tangent length
    (r) => {
      const [rad, tan, op] = pick(r, TRIPLES);
      return D("ch10-tangent", "reverse", `स्पर्श रेखा ${tan} सेमी`,
        `वृत्त की त्रिज्या ${rad} सेमी है। बाहरी बिंदु P केंद्र O से ${op} सेमी दूर है। P से खींची स्पर्श रेखा की लंबाई निकालिए। समकोण कहाँ बनता है, यह भी लिखिए।`,
        `A circle has radius ${rad} cm. An external point P is ${op} cm from the centre O. Find the length of the tangent drawn from P. Also state where the right angle is formed.`,
        `स्पर्श बिंदु T पर OT ⊥ PT होता है, इसलिए PT = √(OP² − OT²) = √(${op}² − ${rad}²) = ${tan} सेमी। समकोण स्पर्श बिंदु T पर बनता है।`,
        `At the point of contact T, OT ⊥ PT, so PT = √(OP² − OT²) = √(${op}² − ${rad}²) = ${tan} cm. The right angle is at the point of contact T.`);
    },
    // galti-pakdo: right angle at wrong point
    (r) => {
      const [rad, tan, op] = pick(r, TRIPLES);
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch10-tangent", "mistake", `∠OTP = 90°, PT = ${tan} सेमी`,
        `केंद्र O, बाहरी बिंदु P और स्पर्श बिंदु T है, OT = ${rad} सेमी, OP = ${op} सेमी। ${nHi} कहता है ∠OPT = 90° है। गलती पकड़िए, सही समकोण बताइए और PT निकालिए।`,
        `O is the centre, P an external point and T the point of contact, with OT = ${rad} cm and OP = ${op} cm. ${nEn} says ∠OPT = 90°. Spot the mistake, state the correct right angle, and find PT.`,
        `त्रिज्या स्पर्श रेखा पर स्पर्श बिंदु पर लंब होती है, इसलिए ∠OTP = 90° है, P पर नहीं। PT = √(${op}² − ${rad}²) = ${tan} सेमी।`,
        `The radius is perpendicular to the tangent at the point of contact, so ∠OTP = 90°, not the angle at P. PT = √(${op}² − ${rad}²) = ${tan} cm.`);
    },
    // pattern: scaled tangent triangles
    (r) => {
      const [rad, tan, op] = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10]] as const);
      return D("ch10-tangent", "pattern", `त्रिज्या ${4 * rad}, स्पर्श रेखा ${4 * tan}, OP ${4 * op} सेमी`,
        `पैटर्न देखिए — (त्रिज्या, स्पर्श रेखा, OP) = (${rad}, ${tan}, ${op}), (${2 * rad}, ${2 * tan}, ${2 * op}), (${3 * rad}, ${3 * tan}, ${3 * op}) सेमी। अगली तिकड़ी लिखिए और बताइए कि पैटर्न क्यों चलता है।`,
        `Look at the pattern (radius, tangent, OP) = (${rad}, ${tan}, ${op}), (${2 * rad}, ${2 * tan}, ${2 * op}), (${3 * rad}, ${3 * tan}, ${3 * op}) cm. Write the next triple and explain why the pattern works.`,
        `अगली तिकड़ी (${4 * rad}, ${4 * tan}, ${4 * op}) सेमी है। हर बार समकोण त्रिभुज समरूप रहता है — भुजाएँ एक ही गुणक से बढ़ती हैं और पाइथागोरस संबंध बना रहता है।`,
        `The next triple is (${4 * rad}, ${4 * tan}, ${4 * op}) cm. The right triangle stays similar each time: all sides scale by the same factor and the Pythagoras relation is preserved.`);
    },
    // asli-zindagi: rope tangent to a circular well
    (r) => {
      const [rad, tan, op] = pick(r, TRIPLES), k = ri(r, 2, 5);
      return D("ch10-tangent", "real-life", `रस्सी ${tan * k} मीटर`,
        `गोल कुएँ की त्रिज्या ${rad * k} मीटर है। कुएँ के केंद्र से ${op * k} मीटर दूर खड़े व्यक्ति से कुएँ के किनारे को छूती हुई सीधी रस्सी बाँधी गई है, जो किनारे को सिर्फ़ एक बिंदु पर छूती है। रस्सी की लंबाई निकालिए।`,
        `A circular well has radius ${rad * k} m. A straight rope is tied from a person standing ${op * k} m from the centre of the well, touching the rim at exactly one point. Find the length of the rope.`,
        `रस्सी स्पर्श रेखा है, इसलिए केंद्र से स्पर्श बिंदु तक की त्रिज्या उस पर लंब है। रस्सी = √(${op * k}² − ${rad * k}²) = ${tan * k} मीटर।`,
        `The rope is a tangent, so the radius to the point of contact is perpendicular to it. Rope length = √(${op * k}² − ${rad * k}²) = ${tan * k} m.`);
    },
    // kyon-proof: tangent perpendicular, shortest distance
    (r) => {
      const rad = ri(r, 4, 10);
      return D("ch10-tangent", "why-proof", `∠OTQ = 90°`,
        `वृत्त की त्रिज्या ${rad} सेमी है, T स्पर्श बिंदु है और स्पर्श रेखा पर T से अलग कोई बिंदु Q है। सिद्ध कीजिए कि OT स्पर्श रेखा पर लंब है। संकेत: OQ और OT में कौन बड़ा है?`,
        `A circle has radius ${rad} cm, T is the point of contact, and Q is any other point on the tangent. Prove that OT is perpendicular to the tangent. Hint: which is larger, OQ or OT?`,
        `Q वृत्त के बाहर है, इसलिए OQ > OT = ${rad} सेमी। T स्पर्श रेखा का वह बिंदु है जो O से सबसे निकट है, और किसी रेखा से सबसे छोटी दूरी लंब दूरी होती है। इसलिए OT ⊥ स्पर्श रेखा, अर्थात ∠OTQ = 90°।`,
        `Q lies outside the circle, so OQ > OT = ${rad} cm. T is the point on the tangent nearest to O, and the shortest distance from a point to a line is the perpendicular distance. Hence OT is perpendicular to the tangent, so ∠OTQ = 90°.`);
    },
    // do-concept: angle between tangents + quadrilateral
    (r) => {
      const aob = pick(r, [80, 90, 100, 110, 120, 130]);
      return D("ch10-two-tangents", "two-concept", `∠APB = ${180 - aob}°`,
        `बाहरी बिंदु P से वृत्त पर PA और PB दो स्पर्श रेखाएँ हैं, A और B स्पर्श बिंदु हैं। ∠AOB = ${aob}° है। ∠APB निकालिए। आपने किस चतुर्भुज के कोणों का योग इस्तेमाल किया?`,
        `From an external point P, PA and PB are tangents to a circle with points of contact A and B. ∠AOB = ${aob}°. Find ∠APB. Which quadrilateral's angle sum did you use?`,
        `OA ⊥ PA और OB ⊥ PB है, इसलिए चतुर्भुज OAPB में दो कोण 90° के हैं। कोणों का योग 360° है, इसलिए ∠APB = 360° − 90° − 90° − ${aob}° = ${180 - aob}°।`,
        `OA ⊥ PA and OB ⊥ PB, so quadrilateral OAPB has two angles of 90°. Its angles sum to 360°, so ∠APB = 360° − 90° − 90° − ${aob}° = ${180 - aob}°.`);
    },
    // andaza: approximate tangent length
    (r) => {
      const [rad, op] = pick(r, [[5, 9], [6, 11], [7, 12], [8, 14]] as const);
      const s = op * op - rad * rad, lo = Math.floor(Math.sqrt(s));
      return D("ch10-tangent", "estimate", `${lo} और ${lo + 1} सेमी के बीच, लगभग ${ap(Math.sqrt(s), 1)} सेमी`,
        `वृत्त की त्रिज्या ${rad} सेमी है और बाहरी बिंदु केंद्र से ${op} सेमी दूर है। स्पर्श रेखा की लंबाई √${s} सेमी है। कैलकुलेटर बिना बताइए कि यह किन दो क्रमागत पूर्णांकों के बीच है।`,
        `A circle has radius ${rad} cm and an external point is ${op} cm from the centre. The tangent length is √${s} cm. Without a calculator, state between which two consecutive integers it lies.`,
        `स्पर्श रेखा = √(${op}² − ${rad}²) = √${s}। ${lo}² = ${lo * lo} और ${lo + 1}² = ${(lo + 1) * (lo + 1)} है, इसलिए लंबाई ${lo} और ${lo + 1} सेमी के बीच, लगभग ${ap(Math.sqrt(s), 1)} सेमी है।`,
        `Tangent length = √(${op}² − ${rad}²) = √${s}. Since ${lo}² = ${lo * lo} and ${lo + 1}² = ${(lo + 1) * (lo + 1)}, the length lies between ${lo} cm and ${lo + 1} cm, approximately ${ap(Math.sqrt(s), 1)} cm.`);
    },
    // table padho: radius-tangent-OP triples
    (r) => {
      const [r1, t1, o1] = pick(r, TRIPLES);
      const [r2, t2, o2] = pick(r, TRIPLES.filter((t) => t[0] !== r1));
      return D("ch10-tangent", "table-graph", `पहली पंक्ति OP = ${o1}, दूसरी पंक्ति स्पर्श रेखा = ${t2} सेमी`,
        `तालिका पढ़िए — पंक्ति 1: त्रिज्या ${r1} सेमी, स्पर्श रेखा ${t1} सेमी, OP = ?। पंक्ति 2: त्रिज्या ${r2} सेमी, स्पर्श रेखा ?, OP = ${o2} सेमी। खाली मान निकालिए।`,
        `Read the table: Row 1: radius ${r1} cm, tangent ${t1} cm, OP = ?. Row 2: radius ${r2} cm, tangent ?, OP = ${o2} cm. Find the missing values.`,
        `हर पंक्ति में OP² = त्रिज्या² + स्पर्श रेखा² है। पंक्ति 1: OP = √(${r1}² + ${t1}²) = ${o1} सेमी। पंक्ति 2: स्पर्श रेखा = √(${o2}² − ${r2}²) = ${t2} सेमी।`,
        `In each row OP² = radius² + tangent². Row 1: OP = √(${r1}² + ${t1}²) = ${o1} cm. Row 2: tangent = √(${o2}² − ${r2}²) = ${t2} cm.`);
    },
    // statement sahi-galat: tangent vs secant
    (r) => {
      const rad = ri(r, 5, 12);
      return D("ch10-tangent", "statement", `पहला सही, दूसरा गलत`,
        `त्रिज्या ${rad} सेमी वाले वृत्त के लिए कथन जाँचिए — (i) स्पर्श रेखा वृत्त को ठीक एक बिंदु पर मिलती है। (ii) केंद्र से होकर जाने वाली हर रेखा स्पर्श रेखा होती है। तर्क दीजिए।`,
        `For a circle of radius ${rad} cm, check: (i) A tangent meets the circle at exactly one point. (ii) Every line through the centre is a tangent. Give your reasoning.`,
        `(i) सही है — यही स्पर्श रेखा की परिभाषा है; दूसरा बिंदु मिलते ही वह छेदक रेखा बन जाएगी। (ii) गलत है — केंद्र से जाने वाली रेखा वृत्त को दो बिंदुओं पर काटती है, इसलिए वह छेदक है, स्पर्श रेखा नहीं।`,
        `(i) is true: that is the definition of a tangent; a second common point would make it a secant. (ii) is false: a line through the centre cuts the circle at two points, so it is a secant, not a tangent.`);
    },
    // reverse: tangent + radius -> OP
    (r) => {
      const [rad, tan, op] = pick(r, TRIPLES), k = ri(r, 2, 3);
      return D("ch10-tangent", "reverse", `OP = ${op * k} सेमी`,
        `बाहरी बिंदु P से खींची स्पर्श रेखा ${tan * k} सेमी लंबी है और वृत्त की त्रिज्या ${rad * k} सेमी है। P की केंद्र से दूरी निकालिए।`,
        `The tangent drawn from an external point P is ${tan * k} cm long and the radius of the circle is ${rad * k} cm. Find the distance of P from the centre.`,
        `OP कर्ण है: OP = √(त्रिज्या² + स्पर्श रेखा²) = √(${rad * k}² + ${tan * k}²) = ${op * k} सेमी।`,
        `OP is the hypotenuse: OP = √(radius² + tangent²) = √(${rad * k}² + ${tan * k}²) = ${op * k} cm.`);
    },
    // galti-pakdo: two tangents claimed unequal
    (r) => {
      const [rad, tan, op] = pick(r, TRIPLES);
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch10-two-tangents", "mistake", `PA = PB = ${tan} सेमी`,
        `बाहरी बिंदु P से PA और PB स्पर्श रेखाएँ हैं। त्रिज्या ${rad} सेमी, OP = ${op} सेमी है। ${nHi} कहता है ऊपर वाली स्पर्श रेखा लंबी होगी। PA और PB निकालकर गलती समझाइए।`,
        `PA and PB are tangents from an external point P. The radius is ${rad} cm and OP = ${op} cm. ${nEn} says the upper tangent will be longer. Compute PA and PB and explain the mistake.`,
        `दोनों समकोण त्रिभुजों में कर्ण OP = ${op} और एक भुजा त्रिज्या ${rad} उभयनिष्ठ है, इसलिए PA = PB = √(${op}² − ${rad}²) = ${tan} सेमी। एक ही बाहरी बिंदु से स्पर्श रेखाएँ हमेशा बराबर होती हैं।`,
        `Both right triangles share hypotenuse OP = ${op} and a leg equal to the radius ${rad}, so PA = PB = √(${op}² − ${rad}²) = ${tan} cm. Tangents from the same external point are always equal.`);
    },
    // pattern: angle APB as AOB grows
    (r) => {
      const start = pick(r, [70, 80, 90]);
      return D("ch10-two-tangents", "pattern", `∠APB = ${180 - (start + 30)}°`,
        `पैटर्न देखिए — ∠AOB = ${start}° पर ∠APB = ${180 - start}°, ∠AOB = ${start + 10}° पर ∠APB = ${170 - start}°, ∠AOB = ${start + 20}° पर ∠APB = ${160 - start}°। ∠AOB = ${start + 30}° पर ∠APB कितना होगा? नियम लिखिए।`,
        `Look at the pattern: when ∠AOB = ${start}°, ∠APB = ${180 - start}°; when ∠AOB = ${start + 10}°, ∠APB = ${170 - start}°; when ∠AOB = ${start + 20}°, ∠APB = ${160 - start}°. What is ∠APB when ∠AOB = ${start + 30}°? State the rule.`,
        `∠AOB + ∠APB = 180° हमेशा रहता है, इसलिए ∠APB = 180° − ${start + 30}° = ${180 - (start + 30)}°। एक कोण जितना बढ़ता है, दूसरा उतना ही घटता है।`,
        `∠AOB + ∠APB = 180° always, so ∠APB = 180° − ${start + 30}° = ${180 - (start + 30)}°. As one angle grows, the other shrinks by the same amount.`);
    },
    // asli-zindagi: horizon distance (tangent to Earth)
    (r) => {
      const h = pick(r, [2, 8, 18, 32]);
      const dist = Math.sqrt(2 * 6400 * h + h * h);
      return D("ch10-tangent", "real-life", `लगभग ${ap(dist, 0)} किमी`,
        `पृथ्वी को त्रिज्या 6400 किमी का गोला मानिए। समुद्र तल से ${h} किमी ऊँचाई पर खड़े प्रेक्षक की दृष्टि रेखा पृथ्वी को स्पर्श करती है। क्षितिज की दूरी (स्पर्श रेखा की लंबाई) का अंदाज़ा लगाइए।`,
        `Treat the Earth as a sphere of radius 6400 km. An observer ${h} km above sea level has a line of sight tangent to the Earth. Estimate the distance to the horizon (the tangent length).`,
        `स्पर्श रेखा = √((6400 + ${h})² − 6400²) = √(2 × 6400 × ${h} + ${h}²) ≈ ${ap(dist, 0)} किमी। ऊँचाई छोटी होने पर दूरी लगभग √(2 × त्रिज्या × ऊँचाई) होती है।`,
        `Tangent length = √((6400 + ${h})² − 6400²) = √(2 × 6400 × ${h} + ${h}²) ≈ ${ap(dist, 0)} km. For small heights the distance is approximately √(2 × radius × height).`);
    },
    // kyon-proof: PA = PB by RHS congruence
    (r) => {
      const rad = ri(r, 4, 9);
      return D("ch10-two-tangents", "why-proof", `PA = PB`,
        `त्रिज्या ${rad} सेमी वाले वृत्त पर बाहरी बिंदु P से PA, PB स्पर्श रेखाएँ हैं। RHS सर्वांगसमता से सिद्ध कीजिए कि PA = PB। हर बराबर भाग का कारण लिखिए।`,
        `PA and PB are tangents from an external point P to a circle of radius ${rad} cm. Prove by RHS congruence that PA = PB, giving a reason for each equal part.`,
        `△OAP और △OBP में ∠OAP = ∠OBP = 90° (त्रिज्या ⊥ स्पर्श रेखा), OP उभयनिष्ठ कर्ण है और OA = OB = ${rad} सेमी (त्रिज्याएँ)। RHS से दोनों त्रिभुज सर्वांगसम हैं, इसलिए PA = PB।`,
        `In △OAP and △OBP, ∠OAP = ∠OBP = 90° (radius perpendicular to tangent), OP is the common hypotenuse, and OA = OB = ${rad} cm (radii). By RHS the triangles are congruent, so PA = PB.`);
    },
    // do-concept: circumscribed triangle tangent lengths
    (r) => {
      const x = ri(r, 3, 8), y = ri(r, 4, 9), z = ri(r, 5, 10);
      return D("ch10-two-tangents", "two-concept", `भुजाएँ ${x + y}, ${y + z}, ${z + x} सेमी, परिमाप ${2 * (x + y + z)} सेमी`,
        `एक त्रिभुज किसी वृत्त के परिगत है। तीनों शीर्षों से स्पर्श रेखाओं की लंबाइयाँ ${x}, ${y}, ${z} सेमी हैं। त्रिभुज की भुजाएँ और परिमाप निकालिए।`,
        `A triangle circumscribes a circle. The tangent lengths from its three vertices are ${x}, ${y} and ${z} cm. Find the sides and perimeter of the triangle.`,
        `हर भुजा दो स्पर्श लंबाइयों का योग है: ${x} + ${y} = ${x + y}, ${y} + ${z} = ${y + z}, ${z} + ${x} = ${z + x} सेमी। परिमाप 2(${x} + ${y} + ${z}) = ${2 * (x + y + z)} सेमी है।`,
        `Each side is the sum of two tangent lengths: ${x} + ${y} = ${x + y}, ${y} + ${z} = ${y + z}, ${z} + ${x} = ${z + x} cm. The perimeter is 2(${x} + ${y} + ${z}) = ${2 * (x + y + z)} cm.`);
    },
    // andaza: line vs circle by centre distance
    (r) => {
      const rad = ri(r, 6, 12), d = rad + pick(r, [-2, 0, 3]);
      const kind = d < rad ? "छेदक रेखा (दो बिंदुओं पर काटेगी)" : d === rad ? "स्पर्श रेखा" : "वृत्त को नहीं मिलेगी";
      const kindEn = d < rad ? "a secant (cuts at two points)" : d === rad ? "a tangent" : "missing the circle entirely";
      return D("ch10-tangent", "estimate", `रेखा ${kind} है`,
        `वृत्त की त्रिज्या ${rad} सेमी है। एक रेखा की केंद्र से लंब दूरी ${d} सेमी नापी गई। बिना आकृति बनाए बताइए कि रेखा स्पर्श रेखा है, छेदक है, या वृत्त को मिलती ही नहीं। नियम लिखिए।`,
        `A circle has radius ${rad} cm. The perpendicular distance of a line from the centre is measured as ${d} cm. Without drawing, say whether the line is a tangent, a secant, or misses the circle. State the rule.`,
        `नियम: केंद्र से दूरी त्रिज्या से कम हो तो छेदक, बराबर हो तो स्पर्श रेखा, ज़्यादा हो तो रेखा वृत्त को नहीं मिलती। यहाँ दूरी ${d} और त्रिज्या ${rad} है, इसलिए रेखा ${kind} है।`,
        `The rule: distance less than the radius means a secant, equal means a tangent, greater means the line misses the circle. Here the distance is ${d} and the radius is ${rad}, so the line is ${kindEn}.`);
    },
    // diagram padho: OP bisects angles
    (r) => {
      const apb = pick(r, [40, 50, 60, 70, 80]);
      return D("ch10-two-tangents", "table-graph", `∠APO = ${apb / 2}°, ∠AOB = ${180 - apb}°`,
        `आकृति का वर्णन पढ़िए — P से PA, PB स्पर्श रेखाएँ हैं और OP रेखा खींची है। ∠APB = ${apb}° है। ∠APO और ∠AOB निकालिए। OP कोणों को आधा क्यों करता है?`,
        `Read the figure description: PA and PB are tangents from P, and line OP is drawn. ∠APB = ${apb}°. Find ∠APO and ∠AOB. Why does OP bisect the angles?`,
        `△OAP ≅ △OBP होने से OP, ∠APB और ∠AOB दोनों को समद्विभाजित करता है। ∠APO = ${apb}°/2 = ${apb / 2}° और ∠AOB = 180° − ${apb}° = ${180 - apb}°।`,
        `Since △OAP ≅ △OBP, OP bisects both ∠APB and ∠AOB. ∠APO = ${apb}°/2 = ${apb / 2}° and ∠AOB = 180° − ${apb}° = ${180 - apb}°.`);
    },
    // statement sahi-galat: tangents at ends of diameter
    (r) => {
      const rad = ri(r, 4, 11);
      return D("ch10-tangent", "statement", `कथन सही है, रेखाएँ समांतर हैं`,
        `कथन जाँचिए — "त्रिज्या ${rad} सेमी वाले वृत्त के व्यास के दोनों सिरों पर खींची स्पर्श रेखाएँ आपस में समांतर होती हैं।" तर्क दीजिए।`,
        `Check the statement: "The tangents at the two ends of a diameter of a circle of radius ${rad} cm are parallel to each other." Give your reasoning.`,
        `दोनों स्पर्श रेखाएँ व्यास पर लंब हैं, क्योंकि त्रिज्या स्पर्श रेखा पर लंब होती है और दोनों त्रिज्याएँ एक ही रेखा (व्यास) पर हैं। एक ही रेखा पर लंब दो रेखाएँ समांतर होती हैं — कथन सही है।`,
        `Both tangents are perpendicular to the diameter, since the radius is perpendicular to the tangent and both radii lie on the same line (the diameter). Two lines perpendicular to the same line are parallel — the statement is true.`);
    },
    // reverse: angle APO -> APB and AOB
    (r) => {
      const apo = pick(r, [20, 25, 30, 35, 40]);
      return D("ch10-two-tangents", "reverse", `∠APB = ${2 * apo}°, ∠AOB = ${180 - 2 * apo}°`,
        `बाहरी बिंदु P से PA, PB स्पर्श रेखाएँ हैं और ∠APO = ${apo}° है, जहाँ O केंद्र है। ∠APB और ∠AOB निकालिए।`,
        `PA and PB are tangents from an external point P, and ∠APO = ${apo}°, where O is the centre. Find ∠APB and ∠AOB.`,
        `OP, ∠APB को समद्विभाजित करता है, इसलिए ∠APB = 2 × ${apo}° = ${2 * apo}°। ∠AOB = 180° − ∠APB = ${180 - 2 * apo}°।`,
        `OP bisects ∠APB, so ∠APB = 2 × ${apo}° = ${2 * apo}°. Then ∠AOB = 180° − ∠APB = ${180 - 2 * apo}°.`);
    },
    // galti-pakdo: APO taken as whole APB
    (r) => {
      const apo = pick(r, [22, 27, 32, 37]);
      const [nHi, nEn] = pick(r, NAMES);
      return D("ch10-two-tangents", "mistake", `∠APB = ${2 * apo}°`,
        `PA, PB स्पर्श रेखाएँ हैं और ∠APO = ${apo}° है। ${nHi} ने ∠APB = ${apo}° लिख दिया। गलती पकड़िए और सही ∠APB निकालिए।`,
        `PA and PB are tangents and ∠APO = ${apo}°. ${nEn} wrote ∠APB = ${apo}°. Spot the mistake and find the correct ∠APB.`,
        `∠APO, ∠APB का आधा है, क्योंकि OP कोण को समद्विभाजित करता है। इसलिए ∠APB = 2 × ${apo}° = ${2 * apo}° है।`,
        `∠APO is half of ∠APB, because OP bisects the angle. So ∠APB = 2 × ${apo}° = ${2 * apo}°.`);
    },
    // asli-zindagi: two paths around circular park
    (r) => {
      const [rad, tan, op] = pick(r, TRIPLES), chord = ri(r, 6, 14);
      return D("ch10-two-tangents", "real-life", `कुल ${2 * tan + chord} मीटर`,
        `गोल पार्क की त्रिज्या ${rad} मीटर है। पार्क के बाहर बिंदु P केंद्र से ${op} मीटर दूर है। P से पार्क को छूते हुए दो सीधे रास्ते PA और PB बने हैं, और A से B तक सीधा रास्ता ${chord} मीटर है। P से A, फिर B, फिर वापस P तक चलने की कुल दूरी निकालिए।`,
        `A circular park has radius ${rad} m. Point P outside the park is ${op} m from the centre. Two straight paths PA and PB touch the park, and the straight path from A to B is ${chord} m. Find the total distance walking from P to A, then to B, then back to P.`,
        `PA = PB = √(${op}² − ${rad}²) = ${tan} मीटर। कुल दूरी ${tan} + ${chord} + ${tan} = ${2 * tan + chord} मीटर है।`,
        `PA = PB = √(${op}² − ${rad}²) = ${tan} m. The total distance is ${tan} + ${chord} + ${tan} = ${2 * tan + chord} m.`);
    },
    // do-concept: circumscribed quadrilateral opposite sums
    (r) => {
      const w = ri(r, 2, 7), x = ri(r, 3, 8), y = ri(r, 4, 9), z = ri(r, 5, 10);
      return D("ch10-two-tangents", "two-concept", `भुजाएँ ${w + x}, ${x + y}, ${y + z}, ${z + w} सेमी; सम्मुख योग दोनों ${w + x + y + z} सेमी`,
        `एक चतुर्भुज किसी वृत्त के परिगत है। चारों शीर्षों से स्पर्श लंबाइयाँ क्रम से ${w}, ${x}, ${y}, ${z} सेमी हैं। चारों भुजाएँ निकालिए और दिखाइए कि सम्मुख भुजाओं के योग बराबर हैं।`,
        `A quadrilateral circumscribes a circle. The tangent lengths from its four vertices, in order, are ${w}, ${x}, ${y} and ${z} cm. Find all four sides and show that the sums of opposite sides are equal.`,
        `भुजाएँ ${w} + ${x} = ${w + x}, ${x} + ${y} = ${x + y}, ${y} + ${z} = ${y + z}, ${z} + ${w} = ${z + w} सेमी हैं। सम्मुख योग (${w + x}) + (${y + z}) = ${w + x + y + z} और (${x + y}) + (${z + w}) = ${w + x + y + z} सेमी, बराबर हैं।`,
        `The sides are ${w} + ${x} = ${w + x}, ${x} + ${y} = ${x + y}, ${y} + ${z} = ${y + z} and ${z} + ${w} = ${z + w} cm. The opposite sums are (${w + x}) + (${y + z}) = ${w + x + y + z} and (${x + y}) + (${z + w}) = ${w + x + y + z} cm, which are equal.`);
    },
  ],
};
