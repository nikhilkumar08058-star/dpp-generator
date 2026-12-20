// Thinking templates, chapters 11–15 (extra set C).
// Angles: reverse, find-the-mistake, pattern, real-life, why, concept-mix.
// Every answer is computed in code from the numbers printed in the question.
// Notes: ch11 is Bihar-Board-only (constructions); ch13 frustum and ch14 ogive
// are non-core topics used only sparingly (explicit-topic use); ch15 two-event
// items use the enrichment topic and are labelled as enrichment in the text.
// Where a numeric circle value is needed, pi = 22/7 is stated in the question.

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
const pick = <T,>(r: R, arr: T[]): T => arr[Math.floor(r() * arr.length)];
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const frac = (n: number, dn: number): string => {
  const g = gcd(n, dn) || 1;
  const a = n / g, b = dn / g;
  return b === 1 ? `${a}` : `${a}/${b}`;
};
const num = (n: number): string => `${Math.round(n * 100) / 100}`;
const NAMES_HI = ["रमेश", "सुनीता", "अमित", "पूजा", "विकास", "नेहा", "काजल", "रोहित"];
const NAMES_EN = ["Ramesh", "Sunita", "Amit", "Pooja", "Vikas", "Neha", "Kajal", "Rohit"];
const namePair = (r: R): [string, string] => {
  const i = Math.floor(r() * NAMES_HI.length);
  return [NAMES_HI[i], NAMES_EN[i]];
};

export const THINKING_EXTRA_C: Record<string, Template[]> = {
  // ---------------- ch11 Constructions (Bihar-Board only) ----------------
  ch11: [
    // reverse: parts -> whole segment
    (r, d) => {
      const m = ri(r, 2, 5), n = ri(r, 2, 6), k = ri(r, 2, 3 + d);
      const small = Math.min(m, n) * k, total = (m + n) * k;
      const [nh, ne] = namePair(r);
      return { topicId: "ch11-divide", answer: `${total} cm`,
        textHi: `${nh} ने एक रेखाखंड को ${m}:${n} के अनुपात में बाँटा। छोटा भाग ${small} cm निकला। पूरे रेखाखंड की लंबाई निकालिए और रचना के चरण भी लिखिए।`,
        textEn: `${ne} divided a line segment in the ratio ${m}:${n}. The smaller part measured ${small} cm. Find the length of the whole segment and also write the steps of construction.`,
        solutionHi: `अनुपात के कुल भाग ${m + n} हैं। छोटा भाग ${Math.min(m, n)} भाग = ${small} cm, इसलिए 1 भाग = ${k} cm। पूरी लंबाई = ${m + n} × ${k} = ${total} cm। रचना: एक किरण पर ${m + n} बराबर चाप काटकर अंतिम बिंदु को दूसरे सिरे से मिलाइए और समांतर रेखाएँ खींचिए।`,
        solutionEn: `The ratio has ${m + n} parts in total. The smaller part is ${Math.min(m, n)} parts = ${small} cm, so 1 part = ${k} cm. Whole length = ${m + n} × ${k} = ${total} cm. Construction: mark ${m + n} equal arcs on a ray, join the last point to the other end, and draw parallels.` };
    },
    // find-the-mistake: wrong number of arcs
    (r, d) => {
      const m = ri(r, 3, 6), n = ri(r, 2, 5);
      const wrong = Math.max(m, n), right = m + n;
      return { topicId: "ch11-divide", answer: `${right} arcs (not ${wrong})`,
        textHi: `एक विद्यार्थी को रेखाखंड ${m}:${n} के अनुपात में बाँटना था। उसने सहायक किरण पर सिर्फ़ ${wrong} बराबर चाप काटे। उसकी गलती बताइए और सही चापों की संख्या लिखिए।`,
        textEn: `A student had to divide a line segment in the ratio ${m}:${n}. On the auxiliary ray he marked only ${wrong} equal arcs. Point out his mistake and state the correct number of arcs.`,
        solutionHi: `चापों की संख्या अनुपात के दोनों पदों का योग होती है, बड़ा पद नहीं। सही संख्या = ${m} + ${n} = ${right} चाप। फिर ${m}वें बिंदु से समांतर रेखा खींचने पर विभाजन ${m}:${n} में होता है।`,
        solutionEn: `The number of arcs equals the sum of the two terms of the ratio, not the larger term. Correct number = ${m} + ${n} = ${right} arcs. The parallel through the ${m}th point then divides the segment in the ratio ${m}:${n}.` };
    },
    // why: parallel lines work (BPT)
    (r, d) => {
      const m = ri(r, 2, 5), n = ri(r, 3, 7), k = ri(r, 2, 4);
      const total = (m + n) * k, part = m * k;
      return { topicId: "ch11-divide", answer: `${part} cm`,
        textHi: `${total} cm के रेखाखंड को ${m}:${n} में बाँटने की रचना में समांतर रेखाएँ क्यों काम करती हैं? आधारभूत समानुपातिकता प्रमेय (BPT) से कारण लिखिए और पहले भाग की लंबाई भी निकालिए।`,
        textEn: `In the construction for dividing a ${total} cm segment in the ratio ${m}:${n}, why do the parallel lines work? Give the reason using the Basic Proportionality Theorem (BPT) and also find the length of the first part.`,
        solutionHi: `समांतर रेखाएँ किरण और रेखाखंड को समान अनुपात में काटती हैं (BPT), इसलिए किरण पर ${m}:${n} का अनुपात रेखाखंड पर भी उतर आता है। पहला भाग = ${total} × ${m}/${m + n} = ${part} cm।`,
        solutionEn: `Parallel lines cut the ray and the segment in the same ratio (BPT), so the ratio ${m}:${n} on the ray is transferred to the segment. First part = ${total} × ${m}/${m + n} = ${part} cm.` };
    },
    // pattern: equal division
    (r, d) => {
      const parts = pick(r, [4, 5, 6, 8]), each = ri(r, 2, 4 + d);
      const total = parts * each;
      return { topicId: "ch11-divide", answer: `${each} cm each`,
        textHi: `${total} cm लंबी एक रस्सी को बिना स्केल से नापे ${parts} बराबर हिस्सों में बाँटना है। रचना की विधि लिखिए और हर हिस्से की लंबाई निकालिए। अगर हिस्से दोगुने कर दिए जाएँ तो हर हिस्सा कितना होगा?`,
        textEn: `A rope ${total} cm long has to be cut into ${parts} equal parts without measuring with a scale. Describe the construction method, find the length of each part, and state the length of each part if the number of parts is doubled.`,
        solutionHi: `यह ${Array(parts).fill("1").join(":")} अनुपात का विभाजन है — किरण पर ${parts} बराबर चाप काटकर समांतर रेखाएँ खींचिए। हर हिस्सा = ${total}/${parts} = ${each} cm। हिस्से दोगुने (${2 * parts}) हों तो हर हिस्सा आधा, अर्थात ${num(each / 2)} cm होगा।`,
        solutionEn: `This is division in the ratio ${Array(parts).fill("1").join(":")} — mark ${parts} equal arcs on a ray and draw parallels. Each part = ${total}/${parts} = ${each} cm. If the parts are doubled to ${2 * parts}, each part becomes half, i.e. ${num(each / 2)} cm.` };
    },
    // real-life: plot division
    (r, d) => {
      const m = ri(r, 3, 5), n = ri(r, 2, 4), k = ri(r, 4, 6 + d);
      const total = (m + n) * k, big = Math.max(m, n) * k, small = Math.min(m, n) * k;
      return { topicId: "ch11-divide", answer: `${big} m and ${small} m`,
        textHi: `दो भाइयों को ${total} m लंबी ज़मीन की पट्टी ${m}:${n} के अनुपात में बाँटनी है। कागज़ पर रचना करके दिखाने की विधि लिखिए और दोनों हिस्सों की लंबाई निकालिए।`,
        textEn: `Two brothers have to share a strip of land ${total} m long in the ratio ${m}:${n}. Describe how this division is shown by construction on paper and find the length of each share.`,
        solutionHi: `कुल भाग ${m + n}, 1 भाग = ${total}/${m + n} = ${k} m। हिस्से ${m} × ${k} = ${m * k} m और ${n} × ${k} = ${n * k} m हैं। रचना में किरण पर ${m + n} बराबर चाप और ${m}वें बिंदु से समांतर रेखा खींची जाती है।`,
        solutionEn: `Total parts = ${m + n}, so 1 part = ${total}/${m + n} = ${k} m. The shares are ${m} × ${k} = ${m * k} m and ${n} × ${k} = ${n * k} m. In the construction, ${m + n} equal arcs are marked on a ray and a parallel is drawn through the ${m}th point.` };
    },
    // tangent construction: length via Pythagoras triple
    (r, d) => {
      const [rad, tan, op] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]] as [number, number, number][]);
      return { topicId: "ch11-tangents", answer: `${tan} cm`,
        textHi: `${rad} cm त्रिज्या वाले वृत्त के केंद्र O से ${op} cm दूर बिंदु P से स्पर्श रेखाएँ खींचने की रचना के चरण लिखिए। स्पर्श रेखा की लंबाई बिना नापे गणना से निकालकर रचना की जाँच कीजिए।`,
        textEn: `Write the steps to construct tangents from a point P, ${op} cm from the centre O of a circle of radius ${rad} cm. Verify the construction by calculating the length of each tangent without measuring.`,
        solutionHi: `OP का मध्यबिंदु लेकर OP को व्यास मानकर वृत्त खींचिए; वह दिए वृत्त को T और T′ पर काटेगा, PT और PT′ स्पर्श रेखाएँ हैं। OT ⊥ PT, इसलिए PT = √(OP² − OT²) = √(${op * op} − ${rad * rad}) = ${tan} cm।`,
        solutionEn: `Take the midpoint of OP and draw the circle with OP as diameter; it meets the given circle at T and T′, and PT, PT′ are the tangents. Since OT ⊥ PT, PT = √(OP² − OT²) = √(${op * op} − ${rad * rad}) = ${tan} cm.` };
    },
    // reverse: tangent + radius -> distance
    (r, d) => {
      const [rad, tan, op] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [7, 24, 25], [9, 12, 15]] as [number, number, number][]);
      return { topicId: "ch11-tangents", answer: `${op} cm`,
        textHi: `एक वृत्त की त्रिज्या ${rad} cm है। बाह्य बिंदु P से खींची स्पर्श रेखा ${tan} cm लंबी निकली। केंद्र से P की दूरी निकालिए और बताइए कि रचना में OP को व्यास क्यों लिया जाता है।`,
        textEn: `A circle has radius ${rad} cm. A tangent drawn from an external point P measures ${tan} cm. Find the distance of P from the centre and explain why OP is taken as a diameter in the construction.`,
        solutionHi: `स्पर्श बिंदु पर त्रिज्या लंब होती है, इसलिए OP = √(${rad}² + ${tan}²) = √${rad * rad + tan * tan} = ${op} cm। OP व्यास वाले वृत्त पर बना कोण OTP समकोण होता है (अर्धवृत्त का कोण), इसलिए PT सचमुच स्पर्श रेखा बनती है।`,
        solutionEn: `The radius to the point of contact is perpendicular to the tangent, so OP = √(${rad}² + ${tan}²) = √${rad * rad + tan * tan} = ${op} cm. The angle OTP in the circle on diameter OP is a right angle (angle in a semicircle), which is exactly why PT comes out as a tangent.` };
    },
    // find-the-mistake: point inside / on circle
    (r, d) => {
      const rad = ri(r, 4, 8), dist = rad - ri(r, 1, 3);
      return { topicId: "ch11-tangents", answer: `No tangent is possible`,
        textHi: `त्रिज्या ${rad} cm वाले वृत्त के केंद्र से ${dist} cm दूर स्थित बिंदु P से एक विद्यार्थी स्पर्श रेखा खींचने की कोशिश करता है, पर रचना नहीं बनती। कारण समझाइए। P वृत्त पर ही हो तो कितनी स्पर्श रेखाएँ बनेंगी?`,
        textEn: `A student tries to construct a tangent from a point P that is ${dist} cm from the centre of a circle of radius ${rad} cm, but the construction fails. Explain why. If P lies on the circle itself, how many tangents can be drawn?`,
        solutionHi: `P वृत्त के अंदर है (${dist} < ${rad}), अंदर के बिंदु से जाने वाली हर रेखा वृत्त को दो बिंदुओं पर काटती है, इसलिए स्पर्श रेखा संभव नहीं। P वृत्त पर हो तो ठीक एक स्पर्श रेखा बनती है, जो OP पर लंब होती है।`,
        solutionEn: `P lies inside the circle (${dist} < ${rad}); every line through an interior point cuts the circle at two points, so no tangent is possible. If P is on the circle, exactly one tangent can be drawn, perpendicular to OP.` };
    },
    // concept-mix: angle between tangents
    (r, d) => {
      const ang = pick(r, [60, 80, 90, 100, 120]);
      const between = 180 - ang;
      return { topicId: "ch11-tangents", answer: `${between}°`,
        textHi: `वृत्त के बाह्य बिंदु P से दो स्पर्श रेखाएँ PT और PT′ खींची गईं। यदि ∠TOT′ = ${ang}° है (O केंद्र, T व T′ स्पर्श बिंदु), तो दोनों स्पर्श रेखाओं के बीच का कोण निकालिए। रचना के बाद इस कोण की जाँच कैसे करेंगे?`,
        textEn: `Two tangents PT and PT′ are drawn from an external point P to a circle. If ∠TOT′ = ${ang}° (O is the centre, T and T′ are the points of contact), find the angle between the two tangents. How would you check this angle after the construction?`,
        solutionHi: `OT ⊥ PT और OT′ ⊥ PT′, इसलिए चतुर्भुज OTPT′ में ∠TPT′ = 180° − ∠TOT′ = 180° − ${ang}° = ${between}°। जाँच: चाँदे से ∠TPT′ नापकर ${between}° से मिलाइए।`,
        solutionEn: `OT ⊥ PT and OT′ ⊥ PT′, so in quadrilateral OTPT′, ∠TPT′ = 180° − ∠TOT′ = 180° − ${ang}° = ${between}°. Check by measuring ∠TPT′ with a protractor and comparing with ${between}°.` };
    },
    // why: midpoint as 1:1 / equal arcs needed
    (r, d) => {
      const m = ri(r, 2, 4), n = m + ri(r, 1, 3);
      return { topicId: "ch11-divide", answer: `Equal arcs are essential`,
        textHi: `रेखाखंड को ${m}:${n} में बाँटते समय किरण पर चाप बराबर-बराबर काटना क्यों ज़रूरी है? अगर चाप असमान काट दिए जाएँ तो विभाजन पर क्या असर पड़ेगा? मध्यबिंदु की रचना इसी विधि का कौन-सा विशेष मामला है?`,
        textEn: `While dividing a segment in the ratio ${m}:${n}, why must the arcs marked on the ray be equal? What goes wrong if the arcs are unequal? The construction of the midpoint is a special case of this method — which ratio is it?`,
        solutionHi: `BPT अनुपात तभी उतारता है जब किरण के टुकड़े सचमुच ${m}:${n} में हों; असमान चापों से किरण का अनुपात बिगड़ जाएगा और रेखाखंड भी गलत अनुपात में बँटेगा। मध्यबिंदु 1:1 का विशेष मामला है — सिर्फ़ 2 बराबर चाप चाहिए।`,
        solutionEn: `BPT transfers the ratio only if the pieces on the ray really are in the ratio ${m}:${n}; unequal arcs spoil the ratio on the ray, so the segment also gets divided wrongly. The midpoint is the special case 1:1 — only 2 equal arcs are needed.` };
    },
    // real-life tangent: rope around a circular well / equal tangents
    (r, d) => {
      const tan = ri(r, 6, 12 + d * 2);
      return { topicId: "ch11-tangents", answer: `${2 * tan} m`,
        textHi: `एक गोल कुएँ के बाहर एक खूँटे P से कुएँ की दीवार को छूती हुई दो रस्सियाँ बाँधी गई हैं। एक रस्सी ${tan} m लंबी है। दोनों रस्सियों की कुल लंबाई निकालिए और कारण लिखिए कि दूसरी रस्सी नापने की ज़रूरत क्यों नहीं है।`,
        textEn: `Two ropes are tied from a peg P outside a circular well so that each just touches the wall of the well. One rope is ${tan} m long. Find the total length of the two ropes and explain why the second rope does not need to be measured.`,
        solutionHi: `बाह्य बिंदु से वृत्त पर खींची दोनों स्पर्श रेखाएँ बराबर होती हैं, इसलिए दूसरी रस्सी भी ${tan} m है। कुल लंबाई = ${tan} + ${tan} = ${2 * tan} m।`,
        solutionEn: `The two tangents from an external point to a circle are equal in length, so the second rope is also ${tan} m. Total length = ${tan} + ${tan} = ${2 * tan} m.` };
    },
  ],

  // ---------------- ch12 Areas Related to Circles ----------------
  ch12: [
    // reverse: sector area -> angle
    (r, d) => {
      const rad = pick(r, [7, 14, 21]), ang = pick(r, [45, 60, 90, 120, 180]);
      const area = (ang / 360) * (22 / 7) * rad * rad;
      return { topicId: "ch12-sector", answer: `${ang}°`,
        textHi: `त्रिज्या ${rad} cm वाले वृत्त के एक त्रिज्यखंड का क्षेत्रफल ${num(area)} cm² है (π = 22/7 लीजिए)। त्रिज्यखंड का कोण निकालिए।`,
        textEn: `A sector of a circle of radius ${rad} cm has area ${num(area)} cm² (take π = 22/7). Find the angle of the sector.`,
        solutionHi: `क्षेत्रफल = (θ/360) × πr² ⇒ ${num(area)} = (θ/360) × (22/7) × ${rad * rad}। हल करने पर θ = ${ang}°।`,
        solutionEn: `Area = (θ/360) × πr², so ${num(area)} = (θ/360) × (22/7) × ${rad * rad}. Solving gives θ = ${ang}°.` };
    },
    // reverse: arc length -> radius
    (r, d) => {
      const rad = pick(r, [7, 14, 21, 28]), ang = pick(r, [60, 90, 120, 180]);
      const arc = (ang / 360) * 2 * (22 / 7) * rad;
      return { topicId: "ch12-sector", answer: `${rad} cm`,
        textHi: `किसी वृत्त की ${ang}° कोण वाली चाप की लंबाई ${num(arc)} cm है (π = 22/7)। वृत्त की त्रिज्या निकालिए।`,
        textEn: `An arc of a circle subtending ${ang}° at the centre has length ${num(arc)} cm (take π = 22/7). Find the radius of the circle.`,
        solutionHi: `चाप = (θ/360) × 2πr ⇒ ${num(arc)} = (${ang}/360) × 2 × (22/7) × r। हल करने पर r = ${rad} cm।`,
        solutionEn: `Arc length = (θ/360) × 2πr, so ${num(arc)} = (${ang}/360) × 2 × (22/7) × r. Solving gives r = ${rad} cm.` };
    },
    // find-the-mistake: diameter used as radius
    (r, d) => {
      const rad = pick(r, [7, 14]), dia = 2 * rad;
      const wrong = (22 / 7) * dia * dia, right = (22 / 7) * rad * rad;
      return { topicId: "ch12-combination", answer: `${num(right)} cm² (not ${num(wrong)} cm²)`,
        textHi: `व्यास ${dia} cm वाले वृत्त का क्षेत्रफल एक विद्यार्थी ने π × ${dia}² = ${num(wrong)} cm² निकाल दिया (π = 22/7)। गलती बताइए और सही क्षेत्रफल निकालिए। उसका उत्तर सही से कितने गुना बड़ा है?`,
        textEn: `For a circle of diameter ${dia} cm, a student computed the area as π × ${dia}² = ${num(wrong)} cm² (π = 22/7). Point out the mistake, find the correct area, and state how many times too big his answer is.`,
        solutionHi: `सूत्र में त्रिज्या आती है, व्यास नहीं। त्रिज्या = ${dia}/2 = ${rad} cm, क्षेत्रफल = (22/7) × ${rad}² = ${num(right)} cm²। व्यास लेने से उत्तर 2² = 4 गुना बड़ा हो गया।`,
        solutionEn: `The formula uses the radius, not the diameter. Radius = ${dia}/2 = ${rad} cm, so area = (22/7) × ${rad}² = ${num(right)} cm². Using the diameter made the answer 2² = 4 times too big.` };
    },
    // real-life: clock minute hand
    (r, d) => {
      const mins = pick(r, [10, 15, 20, 30]), rad = pick(r, [7, 14]);
      const ang = 6 * mins, area = (ang / 360) * (22 / 7) * rad * rad;
      return { topicId: "ch12-sector", answer: `${num(area)} cm²`,
        textHi: `घड़ी की मिनट वाली सुई ${rad} cm लंबी है। ${mins} मिनट में सुई कितना क्षेत्रफल बुहारती है? (π = 22/7) पहले यह भी लिखिए कि सुई कितने डिग्री घूमती है।`,
        textEn: `The minute hand of a clock is ${rad} cm long. What area does it sweep in ${mins} minutes? (Take π = 22/7.) First state through how many degrees the hand turns.`,
        solutionHi: `मिनट की सुई 60 मिनट में 360° घूमती है, यानी 1 मिनट में 6°। ${mins} मिनट में कोण = ${ang}°। क्षेत्रफल = (${ang}/360) × (22/7) × ${rad}² = ${num(area)} cm²।`,
        solutionEn: `The minute hand turns 360° in 60 minutes, i.e. 6° per minute. In ${mins} minutes the angle is ${ang}°. Area swept = (${ang}/360) × (22/7) × ${rad}² = ${num(area)} cm².` };
    },
    // why: sector formula proportion
    (r, d) => {
      const ang = pick(r, [72, 90, 120, 144]);
      const part = frac(ang, 360);
      return { topicId: "ch12-sector", answer: `${part} of the circle`,
        textHi: `समझाइए कि ${ang}° के त्रिज्यखंड का क्षेत्रफल पूरे वृत्त के क्षेत्रफल का ${part} भाग क्यों होता है। यही सोच चाप की लंबाई पर कैसे लागू होती है?`,
        textEn: `Explain why the area of a sector with angle ${ang}° is ${part} of the area of the whole circle. How does the same idea apply to the length of the arc?`,
        solutionHi: `पूरा वृत्त 360° का होता है, इसलिए ${ang}° वाला हिस्सा पूरे का ${ang}/360 = ${part} है; क्षेत्रफल भी उसी अनुपात में बँटता है। चाप भी परिधि का वही ${part} भाग होती है, इसलिए चाप = (${ang}/360) × 2πr।`,
        solutionEn: `The whole circle is 360°, so a ${ang}° part is ${ang}/360 = ${part} of the whole, and the area splits in the same proportion. The arc is the same fraction ${part} of the circumference, so arc length = (${ang}/360) × 2πr.` };
    },
    // segment 90 degrees
    (r, d) => {
      const rad = pick(r, [7, 14, 21]);
      const sector = 0.25 * (22 / 7) * rad * rad, tri = (rad * rad) / 2;
      const seg = sector - tri;
      return { topicId: "ch12-segment", answer: `${num(seg)} cm²`,
        textHi: `त्रिज्या ${rad} cm वाले वृत्त में केंद्र पर 90° का कोण बनाने वाली जीवा से बने लघु वृत्तखंड का क्षेत्रफल निकालिए (π = 22/7)। यह भी लिखिए कि त्रिभुज का क्षेत्रफल घटाया क्यों जाता है।`,
        textEn: `Find the area of the minor segment of a circle of radius ${rad} cm formed by a chord subtending 90° at the centre (take π = 22/7). Also state why the area of the triangle is subtracted.`,
        solutionHi: `वृत्तखंड = त्रिज्यखंड − त्रिभुज। त्रिज्यखंड = (90/360) × (22/7) × ${rad}² = ${num(sector)} cm²। त्रिभुज = (1/2) × ${rad} × ${rad} = ${num(tri)} cm²। वृत्तखंड = ${num(sector)} − ${num(tri)} = ${num(seg)} cm²। त्रिभुज इसलिए घटता है क्योंकि वह त्रिज्यखंड के अंदर है पर वृत्तखंड के बाहर।`,
        solutionEn: `Segment = sector − triangle. Sector = (90/360) × (22/7) × ${rad}² = ${num(sector)} cm². Triangle = (1/2) × ${rad} × ${rad} = ${num(tri)} cm². Segment = ${num(sector)} − ${num(tri)} = ${num(seg)} cm². The triangle is subtracted because it lies inside the sector but outside the segment.` };
    },
    // combination: circle inscribed in square, shaded corners
    (r, d) => {
      const rad = pick(r, [7, 14]), side = 2 * rad;
      const shaded = side * side - (22 / 7) * rad * rad;
      return { topicId: "ch12-combination", answer: `${num(shaded)} cm²`,
        textHi: `${side} cm भुजा वाले वर्ग के अंदर सबसे बड़ा संभव वृत्त बनाया गया है। वर्ग के चारों कोनों का बचा हुआ (छायांकित) क्षेत्रफल निकालिए (π = 22/7)। वृत्त की त्रिज्या आपने कैसे तय की, यह भी लिखिए।`,
        textEn: `The largest possible circle is drawn inside a square of side ${side} cm. Find the remaining (shaded) area at the four corners of the square (take π = 22/7). Also state how you decided the radius of the circle.`,
        solutionHi: `सबसे बड़े वृत्त का व्यास वर्ग की भुजा के बराबर होता है, त्रिज्या = ${rad} cm। छायांकित = वर्ग − वृत्त = ${side * side} − (22/7) × ${rad}² = ${side * side} − ${num((22 / 7) * rad * rad)} = ${num(shaded)} cm²।`,
        solutionEn: `The diameter of the largest circle equals the side of the square, so the radius is ${rad} cm. Shaded area = square − circle = ${side * side} − (22/7) × ${rad}² = ${side * side} − ${num((22 / 7) * rad * rad)} = ${num(shaded)} cm².` };
    },
    // reverse annulus: path area -> outer radius
    (r, d) => {
      const inner = pick(r, [7, 14, 21]), width = pick(r, [3.5, 7]);
      const outer = inner + width;
      const area = (22 / 7) * (outer * outer - inner * inner);
      return { topicId: "ch12-combination", answer: `${num(outer)} m`,
        textHi: `त्रिज्या ${inner} m वाले गोल बगीचे के चारों ओर बने रास्ते का क्षेत्रफल ${num(area)} m² है (π = 22/7)। रास्ते समेत पूरे घेरे की बाहरी त्रिज्या निकालिए।`,
        textEn: `The path around a circular garden of radius ${inner} m has area ${num(area)} m² (take π = 22/7). Find the outer radius of the whole figure including the path.`,
        solutionHi: `रास्ता = π(R² − ${inner}²) ⇒ ${num(area)} = (22/7)(R² − ${inner * inner})। इससे R² = ${num(outer * outer)}, इसलिए R = ${num(outer)} m।`,
        solutionEn: `Path area = π(R² − ${inner}²), so ${num(area)} = (22/7)(R² − ${inner * inner}). This gives R² = ${num(outer * outer)}, hence R = ${num(outer)} m.` };
    },
    // concept-mix: wire rebent semicircle -> circle
    (r, d) => {
      const rad = pick(r, [7, 14, 21]);
      const wire = (22 / 7) * rad + 2 * rad; // semicircle arc + diameter
      const newRad = wire / (2 * (22 / 7));
      return { topicId: "ch12-combination", answer: `${num(newRad)} cm`,
        textHi: `त्रिज्या ${rad} cm वाले अर्धवृत्त के आकार में मुड़ा तार (चाप + व्यास समेत) खोलकर पूरा वृत्त बनाया गया (π = 22/7)। नए वृत्त की त्रिज्या निकालिए। तार की लंबाई क्यों नहीं बदलती, यह भी लिखिए।`,
        textEn: `A wire bent into the shape of a semicircle of radius ${rad} cm (including the arc and the diameter) is opened out and rebent into a full circle (take π = 22/7). Find the radius of the new circle, and state why the length of the wire does not change.`,
        solutionHi: `तार की लंबाई = πr + 2r = (22/7) × ${rad} + ${2 * rad} = ${num(wire)} cm। यही नए वृत्त की परिधि है: 2πR = ${num(wire)} ⇒ R = ${num(newRad)} cm। तार वही है, सिर्फ़ आकार बदला है, इसलिए लंबाई स्थिर रहती है।`,
        solutionEn: `Wire length = πr + 2r = (22/7) × ${rad} + ${2 * rad} = ${num(wire)} cm. This becomes the circumference of the new circle: 2πR = ${num(wire)}, so R = ${num(newRad)} cm. It is the same wire with only its shape changed, so its length stays fixed.` };
    },
    // pattern: doubling radius
    (r, d) => {
      const rad = pick(r, [7, 14]), ang = pick(r, [60, 90, 120]);
      const a1 = (ang / 360) * (22 / 7) * rad * rad;
      return { topicId: "ch12-sector", answer: `4 times (${num(4 * a1)} cm²)`,
        textHi: `त्रिज्या ${rad} cm और कोण ${ang}° वाले त्रिज्यखंड का क्षेत्रफल ${num(a1)} cm² है (π = 22/7)। कोण वही रखकर त्रिज्या दोगुनी कर दी जाए तो नया क्षेत्रफल बिना पूरा हिसाब किए कितना होगा? कारण लिखिए।`,
        textEn: `A sector of radius ${rad} cm and angle ${ang}° has area ${num(a1)} cm² (π = 22/7). If the radius is doubled keeping the angle the same, what is the new area, without doing the full calculation? Give the reason.`,
        solutionHi: `क्षेत्रफल r² के समानुपाती है। r दोगुना ⇒ r² चार गुना ⇒ क्षेत्रफल भी 4 गुना = ${num(4 * a1)} cm²।`,
        solutionEn: `The area is proportional to r². Doubling r makes r² four times as large, so the area also becomes 4 times, i.e. ${num(4 * a1)} cm².` };
    },
    // real-life wiper: difference of sectors
    (r, d) => {
      const inner = pick(r, [7, 14]), outer = inner + pick(r, [14, 21]), ang = pick(r, [90, 120]);
      const area = (ang / 360) * (22 / 7) * (outer * outer - inner * inner);
      return { topicId: "ch12-sector", answer: `${num(area)} cm²`,
        textHi: `कार के वाइपर की पत्ती केंद्र से ${inner} cm से ${outer} cm तक फैली है और ${ang}° के कोण में घूमती है। पत्ती कितना क्षेत्रफल साफ़ करती है? (π = 22/7)`,
        textEn: `The blade of a car wiper extends from ${inner} cm to ${outer} cm from its pivot and sweeps through an angle of ${ang}°. What area does the blade clean? (Take π = 22/7.)`,
        solutionHi: `साफ़ क्षेत्रफल = बड़े त्रिज्यखंड − छोटा त्रिज्यखंड = (${ang}/360) × (22/7) × (${outer}² − ${inner}²) = ${num(area)} cm²।`,
        solutionEn: `Cleaned area = larger sector − smaller sector = (${ang}/360) × (22/7) × (${outer}² − ${inner}²) = ${num(area)} cm².` };
    },
  ],

  // ---------------- ch13 Surface Areas and Volumes ----------------
  ch13: [
    // reverse: cone+cylinder volume -> height of cone
    (r, d) => {
      const rad = pick(r, [3, 6, 7]), hc = ri(r, 4, 8), hcone = pick(r, [6, 9, 12]);
      const volPi = rad * rad * hc + (rad * rad * hcone) / 3; // volume / pi
      return { topicId: "ch13-combination", answer: `${hcone} cm`,
        textHi: `त्रिज्या ${rad} cm वाले बेलन (ऊँचाई ${hc} cm) के ऊपर उसी त्रिज्या का शंकु रखा है। पूरे ठोस का आयतन ${num(volPi)}π cm³ है। शंकु की ऊँचाई निकालिए।`,
        textEn: `A cone of the same radius sits on top of a cylinder of radius ${rad} cm and height ${hc} cm. The volume of the whole solid is ${num(volPi)}π cm³. Find the height of the cone.`,
        solutionHi: `आयतन = πr²h(बेलन) + (1/3)πr²H(शंकु) ⇒ ${num(volPi)}π = π × ${rad * rad} × ${hc} + (1/3)π × ${rad * rad} × H। हल करने पर H = ${hcone} cm।`,
        solutionEn: `Volume = πr²h (cylinder) + (1/3)πr²H (cone), so ${num(volPi)}π = π × ${rad * rad} × ${hc} + (1/3)π × ${rad * rad} × H. Solving gives H = ${hcone} cm.` };
    },
    // combination TSA: hemisphere + cone, exclude joined face
    (r, d) => {
      const rad = pick(r, [3, 4, 6]), slant = rad + pick(r, [2, 4, 6]);
      const tsaPi = 2 * rad * rad + rad * slant; // TSA / pi
      return { topicId: "ch13-combination", answer: `${tsaPi}π cm²`,
        textHi: `त्रिज्या ${rad} cm वाले अर्धगोले पर उसी त्रिज्या का शंकु (तिर्यक ऊँचाई ${slant} cm) रखा है, जैसे आइसक्रीम का कोन। बाहर से दिखने वाला कुल पृष्ठीय क्षेत्रफल निकालिए। जुड़ा हुआ वृत्ताकार भाग क्यों नहीं गिना जाता?`,
        textEn: `A cone of slant height ${slant} cm sits on a hemisphere of the same radius ${rad} cm, like an ice-cream cone. Find the total surface area visible from outside. Why is the joined circular face not counted?`,
        solutionHi: `बाहरी क्षेत्रफल = अर्धगोले का वक्र पृष्ठ + शंकु का वक्र पृष्ठ = 2πr² + πrl = 2π × ${rad * rad} + π × ${rad} × ${slant} = ${tsaPi}π cm²। जुड़ा भाग अंदर छिपा है, बाहर से दिखता नहीं, इसलिए नहीं गिना जाता।`,
        solutionEn: `Visible area = curved surface of hemisphere + curved surface of cone = 2πr² + πrl = 2π × ${rad * rad} + π × ${rad} × ${slant} = ${tsaPi}π cm². The joined face is hidden inside and not visible from outside, so it is not counted.` };
    },
    // conversion: sphere melted into small spheres
    (r, d) => {
      const small = ri(r, 1, 3), ratio = pick(r, [2, 3, 4]);
      const big = small * ratio, count = ratio ** 3;
      return { topicId: "ch13-conversion", answer: `${count} spheres`,
        textHi: `त्रिज्या ${big} cm वाले धातु के गोले को पिघलाकर त्रिज्या ${small} cm वाले छोटे गोले बनाए गए। कितने छोटे गोले बनेंगे? एक विद्यार्थी ने उत्तर ${ratio} लिखा — उसकी सोच कहाँ गलत है?`,
        textEn: `A metal sphere of radius ${big} cm is melted and recast into small spheres of radius ${small} cm. How many small spheres are formed? A student answered ${ratio} — where is his thinking wrong?`,
        solutionHi: `आयतन बराबर रहता है: संख्या = (${big}/${small})³ = ${ratio}³ = ${count}। विद्यार्थी ने त्रिज्याओं का अनुपात लिया, पर आयतन त्रिज्या के घन के अनुपात में बदलता है।`,
        solutionEn: `Volume is conserved: number = (${big}/${small})³ = ${ratio}³ = ${count}. The student used the ratio of radii, but volume changes with the cube of the radius.` };
    },
    // find-the-mistake: adding full TSAs of joined solids
    (r, d) => {
      const rad = pick(r, [3, 5, 7]);
      const extraPi = 2 * rad * rad; // double-counted joined circle, /pi
      return { topicId: "ch13-combination", answer: `${extraPi}π cm² too much`,
        textHi: `त्रिज्या ${rad} cm वाले बेलन और शंकु को जोड़कर बने ठोस का पृष्ठीय क्षेत्रफल निकालते समय एक विद्यार्थी ने दोनों के पूरे पृष्ठीय क्षेत्रफल जोड़ दिए। उसका उत्तर कितना ज़्यादा आया और क्यों?`,
        textEn: `While finding the surface area of a solid made by joining a cylinder and a cone, each of radius ${rad} cm, a student simply added the total surface areas of the two solids. By how much is his answer too big, and why?`,
        solutionHi: `जुड़ा हुआ वृत्ताकार फलक (क्षेत्रफल π × ${rad}² = ${rad * rad}π cm²) दोनों ठोसों में गिना गया, पर असल में वह अंदर छिपा है। इसलिए उत्तर 2 × ${rad * rad}π = ${extraPi}π cm² ज़्यादा आया।`,
        solutionEn: `The joined circular face (area π × ${rad}² = ${rad * rad}π cm²) was counted in both solids, but in reality it is hidden inside. So the answer is too big by 2 × ${rad * rad}π = ${extraPi}π cm².` };
    },
    // real-life tank capacity in litres
    (r, d) => {
      const rad = pick(r, [7, 14]), h = pick(r, [10, 20]);
      const vol = (22 / 7) * rad * rad * h + (2 / 3) * (22 / 7) * rad ** 3; // cm^3
      const litres = vol / 1000;
      return { topicId: "ch13-combination", answer: `${num(litres)} litres`,
        textHi: `एक टंकी बेलन (त्रिज्या ${rad} cm, ऊँचाई ${h} cm) के नीचे अर्धगोला जोड़कर बनी है। टंकी में कितने लीटर पानी आएगा? (π = 22/7, 1000 cm³ = 1 लीटर)`,
        textEn: `A tank is made of a cylinder of radius ${rad} cm and height ${h} cm with a hemisphere attached below it. How many litres of water can it hold? (Take π = 22/7 and 1000 cm³ = 1 litre.)`,
        solutionHi: `आयतन = πr²h + (2/3)πr³ = (22/7) × ${rad * rad} × ${h} + (2/3) × (22/7) × ${rad ** 3} = ${num(vol)} cm³ = ${num(litres)} लीटर।`,
        solutionEn: `Volume = πr²h + (2/3)πr³ = (22/7) × ${rad * rad} × ${h} + (2/3) × (22/7) × ${rad ** 3} = ${num(vol)} cm³ = ${num(litres)} litres.` };
    },
    // reverse: sphere volume (in pi) -> radius
    (r, d) => {
      const rad = pick(r, [3, 6, 9, 12]);
      const volPi = (4 / 3) * rad ** 3;
      return { topicId: "ch13-conversion", answer: `${rad} cm`,
        textHi: `किसी गोले का आयतन ${num(volPi)}π cm³ है। उसकी त्रिज्या निकालिए और फिर उसका पृष्ठीय क्षेत्रफल भी निकालिए।`,
        textEn: `The volume of a sphere is ${num(volPi)}π cm³. Find its radius, and then also find its surface area.`,
        solutionHi: `(4/3)πr³ = ${num(volPi)}π ⇒ r³ = ${rad ** 3} ⇒ r = ${rad} cm। पृष्ठीय क्षेत्रफल = 4πr² = 4π × ${rad * rad} = ${4 * rad * rad}π cm²।`,
        solutionEn: `(4/3)πr³ = ${num(volPi)}π gives r³ = ${rad ** 3}, so r = ${rad} cm. Surface area = 4πr² = 4π × ${rad * rad} = ${4 * rad * rad}π cm².` };
    },
    // pattern/scaling cone
    (r, d) => {
      const rad = ri(r, 3, 6), h = ri(r, 6, 12);
      const volPi = (rad * rad * h) / 3;
      return { topicId: "ch13-combination", answer: `2 times (${num(2 * volPi)}π cm³)`,
        textHi: `एक शंकु की त्रिज्या ${rad} cm और ऊँचाई ${h} cm है, आयतन ${num(volPi)}π cm³। त्रिज्या दोगुनी और ऊँचाई आधी कर दी जाए तो नया आयतन पुराने का कितने गुना होगा? कारण सहित लिखिए।`,
        textEn: `A cone has radius ${rad} cm, height ${h} cm and volume ${num(volPi)}π cm³. If the radius is doubled and the height is halved, how many times the old volume is the new volume? Give reasons.`,
        solutionHi: `आयतन r²h के समानुपाती है। r दोगुना ⇒ r² चार गुना; h आधा ⇒ कुल 4 × 1/2 = 2 गुना। नया आयतन = ${num(2 * volPi)}π cm³।`,
        solutionEn: `Volume is proportional to r²h. Doubling r makes r² four times; halving h gives a factor of 1/2; overall 4 × 1/2 = 2 times. New volume = ${num(2 * volPi)}π cm³.` };
    },
    // frustum volume (non-core, explicit topic)
    (r, d) => {
      const Rr = pick(r, [6, 9, 12]), rr = Rr / 3, h = pick(r, [6, 9, 12]);
      const volPi = (h / 3) * (Rr * Rr + rr * rr + Rr * rr);
      return { topicId: "ch13-frustum", answer: `${num(volPi)}π cm³`,
        textHi: `एक बाल्टी शंकु के छिन्नक के आकार की है — बड़े सिरे की त्रिज्या ${Rr} cm, छोटे सिरे की ${rr} cm और ऊँचाई ${h} cm। बाल्टी का आयतन निकालिए।`,
        textEn: `A bucket is in the shape of the frustum of a cone, with radius ${Rr} cm at the larger end, ${rr} cm at the smaller end and height ${h} cm. Find the volume of the bucket.`,
        solutionHi: `आयतन = (1/3)πh(R² + r² + Rr) = (1/3)π × ${h} × (${Rr * Rr} + ${rr * rr} + ${Rr * rr}) = ${num(volPi)}π cm³।`,
        solutionEn: `Volume = (1/3)πh(R² + r² + Rr) = (1/3)π × ${h} × (${Rr * Rr} + ${rr * rr} + ${Rr * rr}) = ${num(volPi)}π cm³.` };
    },
    // frustum slant height reverse-ish
    (r, d) => {
      const [diff, h, slant] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13]] as [number, number, number][]);
      const rr = ri(r, 3, 6), Rr = rr + diff;
      return { topicId: "ch13-frustum", answer: `${slant} cm`,
        textHi: `शंकु के छिन्नक की त्रिज्याएँ ${Rr} cm और ${rr} cm हैं और ऊँचाई ${h} cm है। उसकी तिर्यक ऊँचाई निकालिए और समझाइए कि सूत्र में (R − r) क्यों आता है।`,
        textEn: `A frustum of a cone has radii ${Rr} cm and ${rr} cm and height ${h} cm. Find its slant height and explain why (R − r) appears in the formula.`,
        solutionHi: `तिर्यक ऊँचाई l = √(h² + (R − r)²) = √(${h * h} + ${diff}²) = ${slant} cm। (R − r) इसलिए आता है क्योंकि तिर्यक भुजा ऊँचाई के साथ समकोण त्रिभुज बनाती है जिसकी दूसरी भुजा त्रिज्याओं का अंतर है।`,
        solutionEn: `Slant height l = √(h² + (R − r)²) = √(${h * h} + ${diff}²) = ${slant} cm. The term (R − r) appears because the slant side forms a right triangle with the height, whose other side is the difference of the radii.` };
    },
    // conversion cuboid -> cone height
    (r, d) => {
      const rad = pick(r, [3, 6, 7]);
      const hcone = pick(r, [9, 12, 15]);
      const volPi = (rad * rad * hcone) / 3;
      // cuboid volume chosen equal: l*b*h = volPi*pi -> use pi=22/7 numbers instead
      const vol = (22 / 7) * volPi;
      return { topicId: "ch13-conversion", answer: `${hcone} cm`,
        textHi: `आयतन ${num(vol)} cm³ वाली धातु को पिघलाकर त्रिज्या ${rad} cm का शंकु बनाया गया (π = 22/7)। शंकु की ऊँचाई निकालिए। पिघलाने पर आयतन क्यों बराबर रहता है, पृष्ठीय क्षेत्रफल क्यों बदल सकता है?`,
        textEn: `Metal of volume ${num(vol)} cm³ is melted and recast into a cone of radius ${rad} cm (take π = 22/7). Find the height of the cone. Why does the volume stay the same on melting, while the surface area can change?`,
        solutionHi: `(1/3)πr²h = ${num(vol)} ⇒ (1/3) × (22/7) × ${rad * rad} × h = ${num(vol)}, इसलिए h = ${hcone} cm। धातु की मात्रा वही रहती है, इसलिए आयतन बराबर; पर आकार बदलने से बाहरी सतह बदल जाती है।`,
        solutionEn: `(1/3)πr²h = ${num(vol)} gives (1/3) × (22/7) × ${rad * rad} × h = ${num(vol)}, so h = ${hcone} cm. The amount of metal is unchanged, so volume is conserved; but the outer surface changes when the shape changes.` };
    },
    // capsule surface area concept-mix
    (r, d) => {
      const rad = pick(r, [2, 3, 5]), h = ri(r, 6, 12);
      const tsaPi = 2 * rad * h + 4 * rad * rad;
      return { topicId: "ch13-combination", answer: `${tsaPi}π cm²`,
        textHi: `एक कैप्सूल बेलन (त्रिज्या ${rad} cm, ऊँचाई ${h} cm) के दोनों सिरों पर अर्धगोले जोड़कर बना है। उसका कुल पृष्ठीय क्षेत्रफल निकालिए। दोनों अर्धगोले मिलकर क्या बनाते हैं, यह सोचकर हल छोटा कीजिए।`,
        textEn: `A capsule is formed by attaching a hemisphere to each end of a cylinder of radius ${rad} cm and height ${h} cm. Find its total surface area. Shorten the working by noticing what the two hemispheres together make.`,
        solutionHi: `दोनों अर्धगोले मिलकर एक पूरा गोला बनाते हैं। कुल क्षेत्रफल = बेलन का वक्र पृष्ठ + गोले का पृष्ठ = 2πrh + 4πr² = 2π × ${rad} × ${h} + 4π × ${rad * rad} = ${tsaPi}π cm²।`,
        solutionEn: `The two hemispheres together make one complete sphere. Total area = curved surface of cylinder + surface of sphere = 2πrh + 4πr² = 2π × ${rad} × ${h} + 4π × ${rad * rad} = ${tsaPi}π cm².` };
    },
  ],

  // ---------------- ch14 Statistics ----------------
  ch14: [
    // reverse mean: missing frequency
    (r, d) => {
      const x1 = pick(r, [10, 20]), x2 = x1 + 10, x3 = x1 + 20;
      const f1 = ri(r, 3, 6), f3 = ri(r, 3, 6), f2 = ri(r, 4, 9);
      const totalF = f1 + f2 + f3;
      const mean = (f1 * x1 + f2 * x2 + f3 * x3) / totalF;
      return { topicId: "ch14-mean", answer: `f = ${f2}`,
        textHi: `मान ${x1}, ${x2}, ${x3} की बारंबारताएँ क्रमशः ${f1}, f, ${f3} हैं और माध्य ${num(mean)} है। f का मान निकालिए।`,
        textEn: `The values ${x1}, ${x2}, ${x3} have frequencies ${f1}, f, ${f3} respectively, and their mean is ${num(mean)}. Find the value of f.`,
        solutionHi: `माध्य = (${f1}×${x1} + f×${x2} + ${f3}×${x3})/(${f1} + f + ${f3}) = ${num(mean)}। समीकरण हल करने पर f = ${f2}। जाँच: कुल बारंबारता ${totalF}।`,
        solutionEn: `Mean = (${f1}×${x1} + f×${x2} + ${f3}×${x3})/(${f1} + f + ${f3}) = ${num(mean)}. Solving the equation gives f = ${f2}. Check: total frequency is ${totalF}.` };
    },
    // find-the-mistake: assumed mean sign
    (r, d) => {
      const a = pick(r, [25, 35, 45]), dev = pick(r, [-4, -6, 5, 8]);
      const mean = a + dev, wrong = a - dev;
      return { topicId: "ch14-mean", answer: `${mean} (not ${wrong})`,
        textHi: `कल्पित माध्य विधि में कल्पित माध्य ${a} लिया गया और Σfd/Σf = ${dev} आया। एक विद्यार्थी ने माध्य = ${a} − (${dev}) = ${wrong} लिख दिया। गलती बताकर सही माध्य लिखिए।`,
        textEn: `In the assumed-mean method the assumed mean was taken as ${a} and Σfd/Σf came out to be ${dev}. A student wrote mean = ${a} − (${dev}) = ${wrong}. Point out the mistake and write the correct mean.`,
        solutionHi: `सूत्र माध्य = a + Σfd/Σf है, घटाना नहीं है। सही माध्य = ${a} + (${dev}) = ${mean}।`,
        solutionEn: `The formula is mean = a + Σfd/Σf; there is no subtraction. Correct mean = ${a} + (${dev}) = ${mean}.` };
    },
    // why class mark
    (r, d) => {
      const lo = pick(r, [0, 10, 20, 30]), h = pick(r, [10, 20]);
      const mark = lo + h / 2;
      return { topicId: "ch14-mean", answer: `${mark}`,
        textHi: `वर्ग ${lo}–${lo + h} का वर्ग-चिह्न ${mark} क्यों लिया जाता है? अगर वर्ग के सभी मान निचली सीमा ${lo} के पास हों तो माध्य पर क्या असर पड़ेगा?`,
        textEn: `Why is the class mark of the class ${lo}–${lo + h} taken as ${mark}? If all the values in the class actually lie near the lower limit ${lo}, what happens to the calculated mean?`,
        solutionHi: `वर्ग-चिह्न = (${lo} + ${lo + h})/2 = ${mark}, वर्ग का मध्य बिंदु, जो पूरे वर्ग का प्रतिनिधि माना जाता है। अगर असली मान ${lo} के पास हों तो असली माध्य गणना वाले माध्य से कुछ कम होगा — यह वर्गीकृत माध्य का अनुमान होने की कीमत है।`,
        solutionEn: `Class mark = (${lo} + ${lo + h})/2 = ${mark}, the midpoint taken to represent the whole class. If the actual values lie near ${lo}, the true mean will be somewhat lower than the calculated mean — this is the price of the grouped mean being an estimate.` };
    },
    // mode computation with reasoning
    (r, d) => {
      const lo = pick(r, [10, 20, 30]), h = 10;
      const f1 = ri(r, 12, 18), f0 = f1 - ri(r, 3, 6), f2 = f1 - ri(r, 4, 8);
      const mode = lo + ((f1 - f0) / (2 * f1 - f0 - f2)) * h;
      return { topicId: "ch14-mode", answer: `${num(mode)}`,
        textHi: `बहुलक वर्ग ${lo}–${lo + h} है, उसकी बारंबारता ${f1}, पिछले वर्ग की ${f0} और अगले वर्ग की ${f2} है। बहुलक निकालिए और बताइए कि बहुलक वर्ग के मध्य (${lo + 5}) से किस ओर और क्यों खिसका है।`,
        textEn: `The modal class is ${lo}–${lo + h} with frequency ${f1}; the preceding class has frequency ${f0} and the following class has frequency ${f2}. Find the mode and state towards which side of the class midpoint (${lo + 5}) it is shifted, and why.`,
        solutionHi: `बहुलक = ${lo} + [(${f1} − ${f0})/(2×${f1} − ${f0} − ${f2})] × ${h} = ${num(mode)}। ${f0 > f2 ? "पिछले" : "अगले"} वर्ग की बारंबारता ज़्यादा है, इसलिए बहुलक उसी ओर खिसकता है।`,
        solutionEn: `Mode = ${lo} + [(${f1} − ${f0})/(2×${f1} − ${f0} − ${f2})] × ${h} = ${num(mode)}. The ${f0 > f2 ? "preceding" : "following"} class has the larger frequency, so the mode is pulled towards that side.` };
    },
    // median class + computation
    (r, d) => {
      const lo = pick(r, [20, 30, 40]), h = 10;
      const cf = pick(r, [12, 15, 18]), f = pick(r, [10, 12, 15]);
      const extra = pick(r, [8, 10, 12]);
      const N = cf + f + extra;
      const median = lo + ((N / 2 - cf) / f) * h;
      return { topicId: "ch14-median", answer: `${num(median)}`,
        textHi: `कुल बारंबारता ${N} है। वर्ग ${lo}–${lo + h} से पहले की संचयी बारंबारता ${cf} और इस वर्ग की बारंबारता ${f} है। पहले दिखाइए कि यही माध्यिका वर्ग है, फिर माध्यिका निकालिए।`,
        textEn: `The total frequency is ${N}. The cumulative frequency before the class ${lo}–${lo + h} is ${cf} and the frequency of this class is ${f}. First show that this is the median class, then find the median.`,
        solutionHi: `N/2 = ${num(N / 2)}। ${cf} < ${num(N / 2)} ≤ ${cf + f}, इसलिए माध्यिका वर्ग ${lo}–${lo + h} है। माध्यिका = ${lo} + [(${num(N / 2)} − ${cf})/${f}] × ${h} = ${num(median)}।`,
        solutionEn: `N/2 = ${num(N / 2)}. Since ${cf} < ${num(N / 2)} ≤ ${cf + f}, the median class is ${lo}–${lo + h}. Median = ${lo} + [(${num(N / 2)} − ${cf})/${f}] × ${h} = ${num(median)}.` };
    },
    // find-the-mistake: (N+1)/2 for grouped median
    (r, d) => {
      const N = pick(r, [40, 50, 60]);
      return { topicId: "ch14-median", answer: `Use N/2 = ${N / 2}`,
        textHi: `वर्गीकृत आँकड़ों (कुल बारंबारता ${N}) की माध्यिका निकालते समय एक विद्यार्थी ने (${N} + 1)/2वाँ पद खोजा। यह कहाँ गलत है? सही संख्या क्या लेनी चाहिए और क्यों?`,
        textEn: `While finding the median of grouped data with total frequency ${N}, a student looked for the (${N} + 1)/2-th observation. Where is this wrong? What number should be used instead, and why?`,
        solutionHi: `(n+1)/2 वाला नियम अवर्गीकृत आँकड़ों के लिए है। वर्गीकृत आँकड़ों में माध्यिका वर्ग N/2 = ${N / 2} से तय होता है, क्योंकि वर्ग के अंदर मान समान रूप से फैले माने जाते हैं।`,
        solutionEn: `The (n+1)/2 rule belongs to ungrouped data. For grouped data the median class is located using N/2 = ${N / 2}, because values inside a class are assumed to be spread evenly.` };
    },
    // real-life mean vs median outlier
    (r, d) => {
      const base = pick(r, [8, 10, 12]), big = base * pick(r, [6, 8, 10]);
      const vals = [base, base + 1, base + 2, base + 3, big];
      const mean = vals.reduce((s, v) => s + v, 0) / 5;
      const median = base + 2;
      return { topicId: "ch14-median", answer: `Mean ${num(mean)}, median ${median}`,
        textHi: `पाँच दुकानों की एक दिन की बिक्री (हज़ार ₹ में) ${vals.join(", ")} है। माध्य और माध्यिका निकालिए। आम दुकान की बिक्री बताने के लिए कौन-सा माप ज़्यादा सही है और क्यों?`,
        textEn: `The daily sales (in thousand rupees) of five shops are ${vals.join(", ")}. Find the mean and the median. Which measure better represents a typical shop's sales, and why?`,
        solutionHi: `माध्य = (${vals.join(" + ")})/5 = ${num(mean)} हज़ार ₹। क्रम में बीच का मान माध्यिका = ${median} हज़ार ₹। एक बहुत बड़ी बिक्री (${big}) माध्य को ऊपर खींच लेती है, इसलिए आम दुकान के लिए माध्यिका ज़्यादा सही है।`,
        solutionEn: `Mean = (${vals.join(" + ")})/5 = ${num(mean)} thousand rupees. The middle value in order, the median, is ${median} thousand rupees. One very large sale (${big}) pulls the mean up, so the median better represents a typical shop.` };
    },
    // pattern: doubling frequencies
    (r, d) => {
      const mean = pick(r, [24, 32, 45, 56]);
      return { topicId: "ch14-mean", answer: `Mean stays ${mean}`,
        textHi: `किसी बंटन का माध्य ${mean} है। हर वर्ग की बारंबारता दोगुनी कर दी जाए तो नया माध्य कितना होगा? सूत्र से कारण लिखिए। अगर हर मान में 5 जोड़ दिया जाए तो माध्य पर क्या असर होगा?`,
        textEn: `The mean of a distribution is ${mean}. If the frequency of every class is doubled, what is the new mean? Give the reason from the formula. What happens to the mean if 5 is added to every value?`,
        solutionHi: `माध्य = Σfx/Σf; हर f दोगुना होने से अंश और हर दोनों दोगुने हो जाते हैं, माध्य ${mean} ही रहता है। हर मान में 5 जोड़ने से माध्य भी 5 बढ़कर ${mean + 5} हो जाता है।`,
        solutionEn: `Mean = Σfx/Σf; doubling every f doubles both numerator and denominator, so the mean stays ${mean}. Adding 5 to every value increases the mean by 5, to ${mean + 5}.` };
    },
    // ogive reverse: cumulative -> class frequency (non-core, explicit)
    (r, d) => {
      const lo = pick(r, [20, 30, 40]), h = 10;
      const cfBefore = ri(r, 8, 15), f = ri(r, 6, 12);
      const cfAfter = cfBefore + f;
      return { topicId: "ch14-ogive", answer: `${f}`,
        textHi: `संचयी बारंबारता वक्र (ओजाइव) से पढ़ा गया कि ${lo} से कम मानों की संख्या ${cfBefore} और ${lo + h} से कम मानों की संख्या ${cfAfter} है। वर्ग ${lo}–${lo + h} की बारंबारता निकालिए।`,
        textEn: `From a cumulative frequency curve (ogive) it is read that the number of values less than ${lo} is ${cfBefore} and the number less than ${lo + h} is ${cfAfter}. Find the frequency of the class ${lo}–${lo + h}.`,
        solutionHi: `वर्ग की बारंबारता = ऊपरी सीमा तक संचयी − निचली सीमा तक संचयी = ${cfAfter} − ${cfBefore} = ${f}।`,
        solutionEn: `Frequency of the class = cumulative frequency up to the upper limit minus that up to the lower limit = ${cfAfter} − ${cfBefore} = ${f}.` };
    },
    // combined mean reverse
    (r, d) => {
      const n1 = pick(r, [20, 30, 40]), n2 = pick(r, [10, 20, 30]);
      const m1 = pick(r, [50, 60, 70]), m2 = m1 + pick(r, [10, 20]);
      const combined = (n1 * m1 + n2 * m2) / (n1 + n2);
      return { topicId: "ch14-mean", answer: `${num(combined)}`,
        textHi: `एक कक्षा के ${n1} विद्यार्थियों का औसत अंक ${m1} और दूसरी कक्षा के ${n2} विद्यार्थियों का औसत अंक ${m2} है। दोनों कक्षाओं का मिला हुआ औसत निकालिए। एक विद्यार्थी ने (${m1} + ${m2})/2 = ${(m1 + m2) / 2} लिखा — वह कब सही होता?`,
        textEn: `The average marks of ${n1} students in one class is ${m1} and of ${n2} students in another class is ${m2}. Find the combined average of both classes. A student wrote (${m1} + ${m2})/2 = ${(m1 + m2) / 2} — when would that be correct?`,
        solutionHi: `मिला औसत = (${n1}×${m1} + ${n2}×${m2})/(${n1} + ${n2}) = ${num(combined)}। साधारण औसत तभी सही होता जब दोनों कक्षाओं में विद्यार्थियों की संख्या बराबर हो।`,
        solutionEn: `Combined average = (${n1}×${m1} + ${n2}×${m2})/(${n1} + ${n2}) = ${num(combined)}. The simple average of the two averages would be correct only if both classes had the same number of students.` };
    },
    // concept-mix: empirical relation check
    (r, d) => {
      const mean = pick(r, [30, 40, 50]), median = mean + pick(r, [2, 4, 5]);
      const mode = 3 * median - 2 * mean;
      return { topicId: "ch14-mode", answer: `Mode ≈ ${mode}`,
        textHi: `किसी बंटन का माध्य ${mean} और माध्यिका ${median} है। आनुभविक संबंध से बहुलक का अनुमान लगाइए। यह संबंध हर बंटन में ठीक-ठीक क्यों नहीं बैठता?`,
        textEn: `A distribution has mean ${mean} and median ${median}. Estimate the mode using the empirical relation. Why does this relation not hold exactly for every distribution?`,
        solutionHi: `बहुलक ≈ 3 × माध्यिका − 2 × माध्य = 3 × ${median} − 2 × ${mean} = ${mode}। यह केवल मध्यम विषम (moderately skewed) बंटनों के लिए अनुभव से बना अनुमान है, सिद्ध सूत्र नहीं, इसलिए हर बंटन में ठीक नहीं बैठता।`,
        solutionEn: `Mode ≈ 3 × median − 2 × mean = 3 × ${median} − 2 × ${mean} = ${mode}. This is an empirical estimate observed for moderately skewed distributions, not a proved formula, so it does not hold exactly for every distribution.` };
    },
  ],

  // ---------------- ch15 Probability ----------------
  ch15: [
    // reverse: probability -> favourable outcomes
    (r, d) => {
      const total = pick(r, [20, 25, 40, 50]), fav = pick(r, [4, 5, 8, 10]);
      const p = frac(fav, total);
      return { topicId: "ch15-theoretical", answer: `${fav} favourable outcomes`,
        textHi: `किसी प्रयोग में कुल ${total} समान-संभाव्य परिणाम हैं और किसी घटना की प्रायिकता ${p} है। घटना के अनुकूल परिणामों की संख्या निकालिए।`,
        textEn: `An experiment has ${total} equally likely outcomes in total, and the probability of an event is ${p}. Find the number of outcomes favourable to the event.`,
        solutionHi: `P = अनुकूल/कुल ⇒ ${p} = अनुकूल/${total} ⇒ अनुकूल = ${fav}।`,
        solutionEn: `P = favourable/total, so ${p} = favourable/${total}, giving favourable = ${fav}.` };
    },
    // find-the-mistake: 1 is not prime / miscount
    (r, d) => {
      const primes = [2, 3, 5];
      return { topicId: "ch15-theoretical", answer: `1/2`,
        textHi: `पासा फेंकने पर अभाज्य संख्या आने की प्रायिकता एक विद्यार्थी ने 4/6 लिखी, क्योंकि उसने 1, 2, 3, 5 को अभाज्य गिना। गलती बताकर सही प्रायिकता लिखिए।`,
        textEn: `A student wrote the probability of getting a prime number on throwing a die as 4/6, counting 1, 2, 3, 5 as primes. Point out the mistake and write the correct probability.`,
        solutionHi: `1 अभाज्य नहीं होता। अभाज्य परिणाम ${primes.join(", ")} हैं — कुल 3। सही प्रायिकता = 3/6 = 1/2।`,
        solutionEn: `1 is not a prime number. The prime outcomes are ${primes.join(", ")} — 3 in total. Correct probability = 3/6 = 1/2.` };
    },
    // complement real-life bag
    (r, d) => {
      const red = ri(r, 3, 6), blue = ri(r, 2, 5), green = ri(r, 2, 5);
      const total = red + blue + green, notRed = blue + green;
      return { topicId: "ch15-theoretical", answer: frac(notRed, total),
        textHi: `एक थैले में ${red} लाल, ${blue} नीली और ${green} हरी गेंदें हैं। बिना देखे एक गेंद निकाली गई। गेंद के लाल न होने की प्रायिकता निकालिए — दो तरीकों से (सीधे गिनकर और पूरक घटना से)।`,
        textEn: `A bag contains ${red} red, ${blue} blue and ${green} green balls. One ball is drawn at random. Find the probability that the ball is not red, in two ways: by direct counting and by using the complementary event.`,
        solutionHi: `कुल गेंदें ${total}। सीधे: लाल नहीं = ${blue} + ${green} = ${notRed}, प्रायिकता = ${frac(notRed, total)}। पूरक से: 1 − P(लाल) = 1 − ${frac(red, total)} = ${frac(notRed, total)}। दोनों तरीके एक ही उत्तर देते हैं।`,
        solutionEn: `Total balls = ${total}. Directly: not red = ${blue} + ${green} = ${notRed}, probability = ${frac(notRed, total)}. By complement: 1 − P(red) = 1 − ${frac(red, total)} = ${frac(notRed, total)}. Both methods agree.` };
    },
    // pattern: probabilities sum to 1, missing p
    (r, d) => {
      const den = pick(r, [8, 10, 12]);
      const a = ri(r, 1, 3), b = ri(r, 1, 3);
      const rest = den - a - b;
      return { topicId: "ch15-theoretical", answer: frac(rest, den),
        textHi: `किसी प्रयोग के तीन ही संभव परिणाम A, B, C हैं। P(A) = ${frac(a, den)} और P(B) = ${frac(b, den)} है। P(C) निकालिए और कारण लिखिए।`,
        textEn: `An experiment has only three possible outcomes A, B and C. P(A) = ${frac(a, den)} and P(B) = ${frac(b, den)}. Find P(C) and give the reason.`,
        solutionHi: `सभी संभव परिणामों की प्रायिकताओं का योग 1 होता है। P(C) = 1 − ${frac(a, den)} − ${frac(b, den)} = ${frac(rest, den)}।`,
        solutionEn: `The probabilities of all possible outcomes add up to 1. So P(C) = 1 − ${frac(a, den)} − ${frac(b, den)} = ${frac(rest, den)}.` };
    },
    // cards concept
    (r, d) => {
      const kind = pick(r, ["face", "red", "king"] as const);
      const fav = kind === "face" ? 12 : kind === "red" ? 26 : 4;
      const hi = kind === "face" ? "तस्वीर वाला पत्ता (गुलाम, बेगम, बादशाह)" : kind === "red" ? "लाल पत्ता" : "बादशाह";
      const en = kind === "face" ? "a face card (jack, queen or king)" : kind === "red" ? "a red card" : "a king";
      return { topicId: "ch15-theoretical", answer: frac(fav, 52),
        textHi: `52 पत्तों की अच्छी तरह फेंटी गड्डी से एक पत्ता निकाला गया। उसके ${hi} होने की प्रायिकता निकालिए। अनुकूल पत्ते आपने कैसे गिने, यह भी लिखिए।`,
        textEn: `One card is drawn from a well-shuffled pack of 52 cards. Find the probability that it is ${en}. Also state how you counted the favourable cards.`,
        solutionHi: `अनुकूल पत्ते ${fav} हैं, कुल 52। प्रायिकता = ${fav}/52 = ${frac(fav, 52)}।`,
        solutionEn: `There are ${fav} favourable cards out of 52 in total. Probability = ${fav}/52 = ${frac(fav, 52)}.` };
    },
    // enrichment: two dice sum
    (r, d) => {
      const sum = pick(r, [7, 8, 9, 10]);
      const fav = 6 - Math.abs(7 - sum);
      return { topicId: "ch15-enr", answer: frac(fav, 36),
        textHi: `(उन्नत) दो पासे एक साथ फेंके गए। दोनों पर आए अंकों का योग ${sum} होने की प्रायिकता निकालिए। कुल परिणाम 36 क्यों होते हैं, यह भी समझाइए।`,
        textEn: `(Enrichment) Two dice are thrown together. Find the probability that the sum of the numbers on them is ${sum}. Also explain why the total number of outcomes is 36.`,
        solutionHi: `हर पासे के 6 परिणाम, इसलिए कुल 6 × 6 = 36। योग ${sum} वाले जोड़ ${fav} हैं। प्रायिकता = ${fav}/36 = ${frac(fav, 36)}।`,
        solutionEn: `Each die has 6 outcomes, so there are 6 × 6 = 36 outcomes in total. The pairs giving sum ${sum} are ${fav} in number. Probability = ${fav}/36 = ${frac(fav, 36)}.` };
    },
    // enrichment: at least one head, two coins
    (r, d) => {
      const coins = pick(r, [2, 3]);
      const total = 2 ** coins, fav = total - 1;
      return { topicId: "ch15-enr", answer: frac(fav, total),
        textHi: `(उन्नत) ${coins} सिक्के एक साथ उछाले गए। कम-से-कम एक चित (head) आने की प्रायिकता निकालिए। पूरक घटना से हल करना यहाँ आसान क्यों है?`,
        textEn: `(Enrichment) ${coins} coins are tossed together. Find the probability of getting at least one head. Why is the complementary event the easier route here?`,
        solutionHi: `कुल परिणाम 2^${coins} = ${total}। पूरक घटना "एक भी चित नहीं" का सिर्फ़ 1 परिणाम है (सभी पट)। इसलिए प्रायिकता = 1 − 1/${total} = ${frac(fav, total)}।`,
        solutionEn: `Total outcomes = 2^${coins} = ${total}. The complementary event "no head at all" has just 1 outcome (all tails). So the probability is 1 − 1/${total} = ${frac(fav, total)}.` };
    },
    // why theoretical vs experimental
    (r, d) => {
      const tosses = pick(r, [20, 50, 100]);
      const heads = Math.round(tosses * pick(r, [0.4, 0.45, 0.55, 0.6]));
      return { topicId: "ch15-theoretical", answer: `Theoretical 1/2, experimental ${frac(heads, tosses)}`,
        textHi: `एक सिक्का ${tosses} बार उछाला गया और ${heads} बार चित आया। प्रायोगिक प्रायिकता निकालिए। यह सैद्धांतिक प्रायिकता 1/2 से अलग क्यों है — क्या सिक्का खराब है?`,
        textEn: `A coin is tossed ${tosses} times and head appears ${heads} times. Find the experimental probability. Why does it differ from the theoretical probability 1/2 — is the coin defective?`,
        solutionHi: `प्रायोगिक प्रायिकता = ${heads}/${tosses} = ${frac(heads, tosses)}। कम बार उछालने पर उतार-चढ़ाव सामान्य है; उछाल बढ़ने पर प्रायोगिक मान 1/2 के पास आता जाता है। सिर्फ़ इतने से सिक्का खराब नहीं कहा जा सकता।`,
        solutionEn: `Experimental probability = ${heads}/${tosses} = ${frac(heads, tosses)}. With few tosses such fluctuation is normal; as the number of tosses grows, the experimental value comes closer to 1/2. This alone does not prove the coin is defective.` };
    },
    // reverse: add balls to make P = 1/2
    (r, d) => {
      const red = ri(r, 3, 7), blue = red + ri(r, 2, 6);
      const add = blue - red;
      return { topicId: "ch15-theoretical", answer: `${add} red balls`,
        textHi: `एक थैले में ${red} लाल और ${blue} नीली गेंदें हैं। कितनी लाल गेंदें और डाल दी जाएँ कि लाल गेंद निकलने की प्रायिकता ठीक 1/2 हो जाए? समीकरण बनाकर हल कीजिए।`,
        textEn: `A bag contains ${red} red and ${blue} blue balls. How many more red balls must be added so that the probability of drawing a red ball becomes exactly 1/2? Solve by forming an equation.`,
        solutionHi: `x लाल गेंदें डालने पर (${red} + x)/(${red + blue} + x) = 1/2 ⇒ 2(${red} + x) = ${red + blue} + x ⇒ x = ${add}। अर्थात लाल और नीली गेंदें बराबर हो जाएँगी।`,
        solutionEn: `After adding x red balls, (${red} + x)/(${red + blue} + x) = 1/2, so 2(${red} + x) = ${red + blue} + x, giving x = ${add}. In other words, red and blue balls become equal in number.` };
    },
    // spinner angle reverse
    (r, d) => {
      const parts = pick(r, [4, 6, 8, 9, 12]);
      const favParts = ri(r, 1, parts - 1);
      const angle = (favParts / parts) * 360;
      return { topicId: "ch15-theoretical", answer: `${num(angle)}°`,
        textHi: `एक घूमने वाले पहिए (spinner) को ${parts} बराबर भागों में बाँटा गया है, जिनमें ${favParts} भाग लाल हैं। सुई के लाल भाग पर रुकने की प्रायिकता और लाल भागों का कुल कोण निकालिए।`,
        textEn: `A spinner is divided into ${parts} equal parts, of which ${favParts} parts are red. Find the probability that the pointer stops on a red part, and the total angle of the red parts.`,
        solutionHi: `प्रायिकता = ${favParts}/${parts} = ${frac(favParts, parts)}। लाल कोण = (${favParts}/${parts}) × 360° = ${num(angle)}°।`,
        solutionEn: `Probability = ${favParts}/${parts} = ${frac(favParts, parts)}. Red angle = (${favParts}/${parts}) × 360° = ${num(angle)}°.` };
    },
    // enrichment: without replacement two marbles
    (r, d) => {
      const red = ri(r, 3, 5), blue = ri(r, 2, 4);
      const total = red + blue;
      const numFav = red * (red - 1), den = total * (total - 1);
      return { topicId: "ch15-enr", answer: frac(numFav, den),
        textHi: `(उन्नत) थैले में ${red} लाल और ${blue} नीली गेंदें हैं। बिना वापस रखे दो गेंदें एक-एक करके निकाली गईं। दोनों लाल होने की प्रायिकता निकालिए। दूसरी बार कुल गेंदें एक कम क्यों हो जाती हैं?`,
        textEn: `(Enrichment) A bag contains ${red} red and ${blue} blue balls. Two balls are drawn one after another without replacement. Find the probability that both are red. Why does the total number of balls drop by one for the second draw?`,
        solutionHi: `पहली लाल: ${red}/${total}। गेंद वापस नहीं रखी, इसलिए दूसरी बार लाल ${red - 1} और कुल ${total - 1} रह जाती हैं: (${red - 1})/${total - 1}। दोनों लाल = (${red}/${total}) × (${red - 1}/${total - 1}) = ${frac(numFav, den)}।`,
        solutionEn: `First red: ${red}/${total}. The ball is not replaced, so for the second draw ${red - 1} red balls remain out of ${total - 1} in total: (${red - 1})/${total - 1}. Both red = (${red}/${total}) × (${red - 1}/${total - 1}) = ${frac(numFav, den)}.` };
    },
  ],
};
