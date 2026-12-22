// Mixing wale sawal (Manish 21 Dec 2026): DPP standard lage, book
// wale type ke sawal — kuch lengthy (example/case type, 4-6 line),
// kuch figure based (asli figure paper par), kuch tricky, baaki
// pehle wala system. Saare lengthy nahi, Advance/Olympiad sirf
// figure/lengthy based nahi — ye sirf ek type hai mixing me.
// Har sawal ka jawab code se ginna hai, figure ke naap sawal ke
// number se hi milte hain.
import type { Difficulty } from "./types";
import type { FigureSpec } from "./figure";

type R = () => number;
const ri = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, arr: T[]) => arr[Math.floor(r() * arr.length)];
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const round2 = (n: number) => Math.round(n * 100) / 100;
const NAMES = ["रमेश", "सुनीता", "अमित", "पूजा", "विकास", "नेहा", "सुरेश", "काजल"];
const rngProbe: R = () => 0.42;

export interface MixDraft {
  topicId: string; textHi: string; textEn: string; answer: string;
  solutionHi: string; solutionEn?: string; direction?: string;
  figure?: FigureSpec;
}
export type MixTemplate = (r: R, d: Difficulty) => MixDraft;

// Topic-bandish (Manish 21 Dec): jis chapter ka DPP bane, sawal sirf
// usi topic ke hon. "Solid" skill cube/cuboid, cylinder, cone aur
// sphere — chaaron alag chapter me chalta hai, isliye figure/lengthy
// pool chapter ke naam se bandha jayega. Cube-cuboid chapter me
// belan/shanku/gola kabhi nahi ghusega.
export type SolidKind = "cuboid" | "cube" | "cylinder" | "cone" | "sphere";
const SOLID_WORDS: Record<SolidKind, RegExp> = {
  cuboid: /घनाभ|cuboid/i,
  cube: /घन(?!ाभ)|cube/i,
  cylinder: /बेलन|cylinder/i,
  cone: /शंकु|cone/i,
  sphere: /गोल[ाेों]|sphere|hemisphere/i,
};
/** Chapter/sub-topic ke naam se kaun si aakriti chalegi. Naam me koi
 *  aakriti na ho (jaise Visualising Solid Shapes — poora chapter hi
 *  sab aakritiyon ka hai) to null, matlab sab chalegi. */
export function allowedSolids(chapterName: string, subName = ""): SolidKind[] | null {
  // Sub-topic naam aakriti bataye to bandish utni hi tang: "Surface
  // Area of Cuboid" me sirf ghanabh, ghan bhi nahi. Sub-topic naam
  // aakriti na bataye ("Volume") to chapter ke naam se bandish.
  const inSub = (Object.keys(SOLID_WORDS) as SolidKind[])
    .filter((k) => SOLID_WORDS[k].test(subName));
  if (inSub.length) return inSub;
  const found = (Object.keys(SOLID_WORDS) as SolidKind[])
    .filter((k) => SOLID_WORDS[k].test(chapterName));
  return found.length ? found : null;
}
/** Bank/AI sawal is chapter me ghus sakta hai ya nahi. Bandish
 *  Teaching me add kiye chapter se hai: jo aakriti ka chapter add
 *  nahi (belan/shanku/gola padhaya hi nahi, PDF bhi nahi diya),
 *  uska sawal kabhi nahi aayega. Tribhuj jaisa topic teacher ne
 *  add kiya hai to woh apne chapter se aayega, yahan rok nahi hai. */
export function questionFitsChapter(textHi: string, chapterName: string): boolean {
  const allowed = allowedSolids(chapterName);
  if (!allowed) return true;
  return (Object.keys(SOLID_WORDS) as SolidKind[])
    .every((k) => allowed.includes(k) || !SOLID_WORDS[k].test(textHi));
}

/** Class 10 chapter ke mixing sawal (topicId chapter ke asal topic). */
export const CLASS10_MIX: Record<string, MixTemplate[]> = {
  ch01: [
    (r, d) => { const g = ri(r, 6, 12 + d * 2), a = g * ri(r, 8, 14), b = g * ri(r, 9, 16);
      const h = gcd(a, b), l = (a * b) / h, n = pick(r, NAMES);
      return { topicId: "ch01-hcf-lcm", answer: `${h} टोकरियाँ, हर टोकरी में आम ${a / h}, केले ${b / h}`,
        textHi: `${n} के पास ${a} आम और ${b} केले हैं। वह दोनों फलों को ऐसी टोकरियों में बराबर-बराबर रखना चाहता है कि हर टोकरी में आम भी बराबर हों और केले भी बराबर हों, और कोई फल बचे भी नहीं। सबसे ज़्यादा कितनी टोकरियाँ बन सकती हैं? हर टोकरी में आम और केले कितने-कितने आएँगे, यह भी निकालिए और बताइए कि यहाँ HCF क्यों लगा, LCM क्यों नहीं।`,
        textEn: `${a} mangoes and ${b} bananas packed equally with none left. Maximum baskets? Why HCF?`,
        solutionHi: `टोकरियों की संख्या दोनों का उभयनिष्ठ भाजक है, सबसे बड़ी HCF(${a}, ${b}) = ${h}। हर टोकरी में आम ${a / h} और केले ${b / h}। LCM = ${l} यहाँ नहीं लगेगा क्योंकि वह गुणज है, भाजक नहीं।` }; },
    (r) => { const p = pick(r, [2, 3, 5, 7]);
      return { topicId: "ch01-irrational", answer: `√${p} अपरिमेय है`,
        textHi: `एक विद्यार्थी कहता है कि कैलकुलेटर पर √${p} का दशमलव मान आता है, इसलिए √${p} परिमेय संख्या है। उसकी बात में गलती कहाँ है? विरोधाभास की विधि से सिद्ध कीजिए कि √${p} अपरिमेय है, और अंत में यह भी निकालिए कि कैलकुलेटर पर दिखा दशमलव असली मान से किस तरह अलग है।`,
        textEn: `Prove √${p} is irrational by contradiction; locate the calculator error.`,
        solutionHi: `मान लीजिए √${p} = a/b सह-अभाज्य। तब a² = ${p}b², इसलिए ${p} | a; a = ${p}c रखने पर b² = ${p}c², इसलिए ${p} | b भी — विरोधाभास। कैलकुलेटर कटा हुआ दशमलव दिखाता है, पूरा मान नहीं।` }; },
  ],
  ch02: [
    (r, d) => { const a = ri(r, 2, 6 + d), b = ri(r, 3, 8), s = a + b, p = a * b;
      return { topicId: "ch02-zeros-coeff", answer: `${a}, ${b}`,
        textHi: `किसी द्विघात बहुपद के शून्यकों का योग ${s} है और गुणनफल ${p} है। पहले बहुपद बनाइए, फिर गुणनखंड करके दोनों शून्यक निकालिए। अंत में जाँच करके दिखाइए कि निकले शून्यकों का योग और गुणनफल सच में ${s} और ${p} ही आते हैं, और यह भी निकालिए कि शून्यक और गुणांक का संबंध यहाँ कहाँ काम आया।`,
        textEn: `Zeroes sum ${s}, product ${p}. Build polynomial, find zeroes, verify.`,
        solutionHi: `बहुपद x² − ${s}x + ${p} = (x − ${a})(x − ${b})। शून्यक ${a} और ${b}; योग ${s}, गुणनफल ${p} ✓।` }; },
    (r) => { const a = ri(r, 2, 5);
      return { topicId: "ch02-zeros-meaning", answer: `${a}, ${a + 2}`,
        figure: { kind: "graph", labels: ["y", "x"], values: [0, a * (a + 2), a, 0, a + 2, 0] },
        textHi: `आकृति में बहुपद p(x) = x² − ${2 * a + 2}x + ${a * (a + 2)} का ग्राफ़ दिखाया गया है, जो x-अक्ष को दो बिंदुओं पर काटता है। ग्राफ़ और गुणनखंड दोनों से बहुपद के शून्यक निकालिए और बताइए कि ग्राफ़ का x-अक्ष काटना ही शून्यक क्यों कहलाता है।`,
        textEn: `Graph of p(x)=x²−${2 * a + 2}x+${a * (a + 2)} cuts x-axis at two points. Find zeroes.`,
        solutionHi: `x² − ${2 * a + 2}x + ${a * (a + 2)} = (x − ${a})(x − ${a + 2})। शून्यक ${a} और ${a + 2}; इन्हीं x पर p(x) = 0, इसलिए ग्राफ़ वहीं x-अक्ष काटता है।` }; },
  ],
  ch03: [
    (r, d) => { const pen = ri(r, 5, 12), copy = ri(r, 20, 40), a = ri(r, 2, 5), b = ri(r, 1, 4), c = ri(r, 1, 3), e = ri(r, 2, 5);
      const t1 = a * pen + b * copy, t2 = c * pen + e * copy, n = pick(r, NAMES);
      return { topicId: "ch03-word", answer: `कलम ₹${pen}, कॉपी ₹${copy}`,
        textHi: `${n} ने दुकान से ${a} कलम और ${b} कॉपियाँ खरीदीं और कुल ₹${t1} दिए। उसके दोस्त ने उसी दुकान से ${c} कलम और ${e} कॉपियाँ खरीदीं और कुल ₹${t2} दिए। दोनों के बिल देखकर एक कलम और एक कॉपी का दाम अलग-अलग निकालिए। समीकरण युग्म बनाकर हल कीजिए और दोनों बिलों से अपने उत्तर की जाँचिए।`,
        textEn: `Two bills ₹${t1} and ₹${t2} for pens and copies. Find each price and verify.`,
        solutionHi: `कलम x, कॉपी y: ${a}x + ${b}y = ${t1}, ${c}x + ${e}y = ${t2}। हल करने पर x = ${pen}, y = ${copy}। दोनों बिलों में रखने पर सही आता है।` }; },
    (r) => { const x = ri(r, 2, 5), y = ri(r, 3, 7);
      return { topicId: "ch03-graph", answer: `(${x}, ${y})`,
        figure: { kind: "graph", labels: ["y", "x", `(${x},${y})`], values: [0, x + y, x, y, x + y, 0] },
        textHi: `आकृति में दो रेखाएँ x + y = ${x + y} और x − y = ${x - y} का ग्राफ़ दिखाया गया है। दोनों रेखाएँ जिस बिंदु पर काटती हैं, उसके निर्देशांक ग्राफ़ से पढ़िए और फिर समीकरण हल करके भी वही बिंदु निकालकर दिखाइए। यह भी निकालिए कि काटने वाला बिंदु ही दोनों समीकरणों का हल क्यों होता है।`,
        textEn: `Lines x+y=${x + y} and x−y=${x - y} intersect. Read and solve for the point.`,
        solutionHi: `जोड़ने पर 2x = ${2 * x}, x = ${x}; तब y = ${y}। बिंदु (${x}, ${y}) दोनों समीकरणों को संतुष्ट करता है, इसलिए वही हल है।` }; },
  ],
  ch04: [
    (r, d) => { const w = ri(r, 8, 16 + d * 2), l = w + ri(r, 4, 10), area = l * w;
      return { topicId: "ch04-word", answer: `${l} मीटर × ${w} मीटर`,
        figure: { kind: "rectangle", labels: ["A", "B", "C", "D", `${l} मीटर`, `${w} मीटर`] },
        textHi: `आकृति में एक आयताकार खेत दिखाया गया है जिसकी लंबाई उसकी चौड़ाई से ${l - w} मीटर ज़्यादा है और जिसका क्षेत्रफल ${area} वर्ग मीटर है। द्विघात समीकरण बनाकर खेत की लंबाई और चौड़ाई निकालिए। ऋणात्मक मूल क्यों छोड़ा गया, यह कारण भी निकालिए।`,
        textEn: `Rectangular field, length ${l - w} m more than breadth, area ${area} m². Find sides.`,
        solutionHi: `चौड़ाई x मानकर x(x + ${l - w}) = ${area} ⇒ x² + ${l - w}x − ${area} = 0 ⇒ (x − ${w})(x + ${l}) = 0। चौड़ाई ${w} मीटर, लंबाई ${l} मीटर। ऋणात्मक मूल लंबाई नहीं हो सकता।` }; },
    (r) => { const v = ri(r, 10, 20), t = 2;
      return { topicId: "ch04-word", answer: `${v * t - 5 * t * t} मीटर, ज़मीन पर t = ${v / 5} सेकंड पर`,
        textHi: `एक गेंद ${v} मीटर/सेकंड की चाल से ऊपर फेंकी गई। t सेकंड बाद उसकी ऊँचाई h = ${v}t − 5t² मीटर रहती है। गेंद ${t} सेकंड बाद कितनी ऊँचाई पर होगी? गेंद वापस ज़मीन पर कब आएगी, यह भी द्विघात समीकरण हल करके निकालिए और बताइए कि t = 0 वाला मूल क्या बताता है।`,
        textEn: `Ball thrown at ${v} m/s, h=${v}t−5t². Height at ${t}s and when it lands.`,
        solutionHi: `h(${t}) = ${v * t} − ${5 * t * t} = ${v * t - 5 * t * t} मीटर। h = 0 ⇒ t(${v} − 5t) = 0 ⇒ t = 0 या t = ${v / 5} सेकंड। t = 0 फेंकने का क्षण है।` }; },
  ],
  ch05: [
    (r, d) => { const a = ri(r, 100, 300), dd = ri(r, 20, 60), n = ri(r, 10, 16 + d);
      const sum = (n * (2 * a + (n - 1) * dd)) / 2, name = pick(r, NAMES);
      return { topicId: "ch05-word", answer: `₹${sum}, आख़िरी महीना ₹${a + (n - 1) * dd}`,
        textHi: `${name} ने बचत की योजना बनाई — पहले महीने ₹${a} बचाए, फिर हर महीने बचत ₹${dd} बढ़ा दी। इस तरह ${n} महीनों में उसकी कुल बचत कितनी होगी? आख़िरी महीने की बचत भी निकालिए और बताइए कि यह बचत समांतर श्रेढ़ी क्यों बनती है, गुणोत्तर श्रेढ़ी क्यों नहीं।`,
        textEn: `Saving ₹${a} first month, increasing ₹${dd} monthly for ${n} months. Total?`,
        solutionHi: `अंतर हर बार ${dd} स्थिर है, इसलिए AP है। S${n} = ${n}/2 × (2×${a} + ${n - 1}×${dd}) = ₹${sum}। आख़िरी महीना ₹${a + (n - 1) * dd}।` }; },
    (r) => { const rows = ri(r, 12, 20), first = ri(r, 15, 25), dd = 2;
      const sum = (rows * (2 * first + (rows - 1) * dd)) / 2;
      return { topicId: "ch05-sum", answer: `${sum} कुर्सियाँ, आख़िरी पंक्ति ${first + (rows - 1) * dd} कुर्सियाँ`,
        textHi: `एक हॉल में कुर्सियों की ${rows} पंक्तियाँ हैं। पहली पंक्ति में ${first} कुर्सियाँ हैं और हर अगली पंक्ति में पिछली से ${dd} कुर्सियाँ ज़्यादा हैं। हॉल में कुल कितनी कुर्सियाँ हैं? सबसे आख़िरी पंक्ति में कितनी कुर्सियाँ होंगी, यह भी निकालिए और अपने हल की जाँच का एक तरीका लिखिए।`,
        textEn: `${rows} rows, first ${first} chairs, each next ${dd} more. Total chairs?`,
        solutionHi: `आख़िरी पंक्ति = ${first} + ${rows - 1}×${dd} = ${first + (rows - 1) * dd}। कुल = ${rows}/2 × (${first} + ${first + (rows - 1) * dd}) = ${sum} कुर्सियाँ।` }; },
  ],
  ch06: [
    (r) => { const k = ri(r, 2, 5), de = 3 * k, bc = 5 * k;
      return { topicId: "ch06-bpt", answer: `${de} सेमी`,
        figure: { kind: "triangle", labels: ["A", "B", "C", "D", "E", `${bc} सेमी`] },
        textHi: `आकृति में त्रिभुज ABC के अंदर DE ∥ BC खींची गई है, जहाँ D भुजा AB पर और E भुजा AC पर है। AD : DB = 3 : 2 है और BC = ${bc} सेमी है। DE की लंबाई निकालिए और लिखिए कि यहाँ कौन-सा प्रमेय लगा और DE, BC से छोटी क्यों आई।`,
        textEn: `In triangle ABC, DE∥BC, AD:DB=3:2, BC=${bc} cm. Find DE.`,
        solutionHi: `△ADE ~ △ABC, AD/AB = 3/5, इसलिए DE = 3/5 × ${bc} = ${de} सेमी। अनुपात 1 से छोटा है, इसलिए DE < BC।` }; },
    (r) => { const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]] as const);
      const h = ri(r, 3, 6);
      return { topicId: "ch06-pythagoras", answer: `${c} मीटर`,
        figure: { kind: "right-triangle", labels: ["A", "B", "C", `${b} मीटर`, `${a} मीटर`, "?"] },
        textHi: `आकृति में एक सीढ़ी दीवार के सहारे रखी है। सीढ़ी का निचला सिरा दीवार से ${a} मीटर दूर है और ऊपरी सिरा ज़मीन से ${b} मीटर ऊँचाई पर दीवार को छूता है। सीढ़ी की लंबाई निकालिए। अगर सीढ़ी का निचला सिरा दीवार से और दूर खिसका दिया जाए तो ऊपरी सिरा नीचे क्यों आएगा, यह भी ?`,
        textEn: `Ladder ${a} m from wall, touching at ${b} m height. Ladder length?`,
        solutionHi: `समकोण त्रिभुज में कर्ण² = ${a}² + ${b}² = ${a * a + b * b}, कर्ण = ${c} मीटर। निचला सिरा दूर जाने पर आधार बढ़ेगा, कर्ण वही रहने से ऊँचाई घटेगी।` }; },
  ],
  ch07: [
    (r) => { const x = ri(r, 2, 6), y = ri(r, 3, 7);
      return { topicId: "ch07-distance", answer: `${round2(Math.sqrt(x * x + y * y))} इकाई`,
        figure: { kind: "graph", labels: ["y", "x", "A", "B"], values: [0, 0, x, y] },
        textHi: `आकृति में बिंदु A मूल बिंदु पर है और बिंदु B के निर्देशांक (${x}, ${y}) हैं। दोनों बिंदुओं के बीच की दूरी निकालिए। दूरी सूत्र पाइथागोरस प्रमेय से कैसे आता है, यह ? और बताइए कि दूरी कभी ऋणात्मक क्यों नहीं आती।`,
        textEn: `Distance from origin to (${x},${y}); how the formula comes from Pythagoras.`,
        solutionHi: `दूरी = √(${x}² + ${y}²) = √${x * x + y * y} ≈ ${round2(Math.sqrt(x * x + y * y))} इकाई। वर्गों का योग हमेशा धनात्मक है, इसलिए दूरी ऋणात्मक नहीं होती।` }; },
    (r, d) => { const x1 = ri(r, 0, 6), y1 = ri(r, 0, 6), x2 = x1 + ri(r, 4, 10), y2 = y1 + ri(r, 4, 10);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      return { topicId: "ch07-section", answer: `(${mx}, ${my})`,
        textHi: `एक रेखाखंड के सिरे (${x1}, ${y1}) और (${x2}, ${y2}) हैं। उसका मध्य-बिंदु निकालिए। फिर विभाजन सूत्र में अनुपात 1:1 रखकर जाँच कीजिए कि वही बिंदु आता है या नहीं, और बताइए कि मध्य-बिंदु सूत्र विभाजन सूत्र का ही एक रूप क्यों है।`,
        textEn: `Midpoint of (${x1},${y1})–(${x2},${y2}); verify with section formula 1:1.`,
        solutionHi: `मध्य-बिंदु = ((${x1}+${x2})/2, (${y1}+${y2})/2) = (${mx}, ${my})। विभाजन सूत्र में m = n = 1 रखने पर यही आता है।` }; },
  ],
  ch08: [
    (r) => { const [p, b, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const);
      return { topicId: "ch08-ratios", answer: `sinθ=${p}/${h}, cosθ=${b}/${h}, tanθ=${p}/${b}`,
        figure: { kind: "right-triangle", labels: ["A", "B", "C", `${p} सेमी`, `${b} सेमी`, `${h} सेमी`] },
        textHi: `आकृति के समकोण त्रिभुज में लंब ${p} सेमी, आधार ${b} सेमी और कर्ण ${h} सेमी है। आधार के साथ बने कोण θ के लिए sinθ, cosθ और tanθ के मान निकालिए। यह भी जाँचिए कि sin²θ + cos²θ = 1 आता है या नहीं, और बताइए कि यह जाँच हर समकोण त्रिभुज में क्यों सफल होगी।`,
        textEn: `Right triangle ${p}-${b}-${h}. Find sin, cos, tan and verify sin²+cos²=1.`,
        solutionHi: `sinθ = ${p}/${h}, cosθ = ${b}/${h}, tanθ = ${p}/${b}। sin²θ + cos²θ = (${p * p}+${b * b})/${h * h} = 1 ✓, क्योंकि ${p}² + ${b}² = ${h}²।` }; },
    (r) => { const ang = pick(r, [30, 45, 60]);
      const val = ang === 45 ? "1" : ang === 30 ? "1/√3" : "√3";
      return { topicId: "ch08-standard", answer: val,
        textHi: `tan ${ang}° का मान तालिका देखे बिना, उपयुक्त समकोण त्रिभुज बनाकर निकालिए। हर कदम का कारण लिखिए — कौन-सा त्रिभुज चुना, उसकी भुजाओं का अनुपात कैसे मिला, और अंत में tan का मान कैसे आया।`,
        textEn: `Derive tan ${ang}° from a right triangle, step by step.`,
        solutionHi: `मानक त्रिभुज की भुजाओं के अनुपात से tan ${ang}° = ${val}। 30°–60° के लिए समबाहु त्रिभुज को आधा और 45° के लिए समद्विबाहु समकोण त्रिभुज लेते हैं।` }; },
  ],
  ch09: [
    (r) => { const h = pick(r, [10, 15, 20, 30]);
      return { topicId: "ch09-height-distance", answer: `${h} मीटर`,
        figure: { kind: "right-triangle", labels: ["शिखर", "पाद", "विद्यार्थी", "?", `${h} मीटर`, ""] },
        textHi: `आकृति में एक मीनार दिखाई गई है। मीनार के पाद से ${h} मीटर दूर खड़े विद्यार्थी को शिखर का उन्नयन कोण 45° दिखता है। मीनार की ऊँचाई निकालिए। अगर विद्यार्थी मीनार की ओर कुछ कदम बढ़ जाए तो उन्नयन कोण बढ़ेगा या घटेगा, कारण क्या है?`,
        textEn: `Tower seen at 45° from ${h} m away. Height? What if student moves closer?`,
        solutionHi: `tan45° = ऊँचाई/${h} = 1, इसलिए ऊँचाई = ${h} मीटर। पास जाने पर आधार घटेगा, tan बढ़ेगा, इसलिए कोण बढ़ेगा।` }; },
    (r) => { const h = pick(r, [12, 18, 24]);
      return { topicId: "ch09-height-distance", answer: `${round2(h * 1.732)} मीटर (लगभग)`,
        textHi: `${h} मीटर ऊँचे खंभे की परछाई की लंबाई निकालिए जब सूर्य का उन्नयन कोण 30° हो। √3 ≈ 1.732 लेकर उत्तर दशमलव में भी दीजिए। फिर बताइए — दोपहर में जब सूर्य ठीक ऊपर होता है तो परछाई सबसे छोटी क्यों हो जाती है?`,
        textEn: `Shadow of ${h} m pole at 30°. Why is noon shadow shortest?`,
        solutionHi: `tan30° = ${h}/परछाई ⇒ परछाई = ${h}√3 ≈ ${round2(h * 1.732)} मीटर। दोपहर में कोण 90° के पास होता है, tan बहुत बड़ा, इसलिए परछाई सबसे छोटी।` }; },
  ],
  ch10: [
    (r) => { const rad = pick(r, [3, 5, 6, 8]), dist = pick(r, [5, 10, 13, 17].filter((x) => x > rad));
      const len = round2(Math.sqrt(dist * dist - rad * rad));
      return { topicId: "ch10-tangent", answer: `${len} सेमी, कोण 90°`,
        figure: { kind: "circle", labels: ["O", `${rad} सेमी`] },
        textHi: `आकृति में केंद्र O वाले वृत्त की त्रिज्या ${rad} सेमी है। केंद्र से ${dist} सेमी दूर स्थित बाहरी बिंदु से वृत्त पर एक स्पर्श रेखा खींची गई है। स्पर्श रेखा की लंबाई निकालिए। स्पर्श बिंदु पर त्रिज्या स्पर्श रेखा से कितने डिग्री का कोण बनाती है और क्यों, यह भी निकालिए।`,
        textEn: `Circle radius ${rad} cm, external point ${dist} cm from centre. Tangent length?`,
        solutionHi: `त्रिज्या स्पर्श रेखा पर लंब होती है, इसलिए लंबाई = √(${dist}² − ${rad}²) = ${len} सेमी। कोण 90° होता है।` }; },
    (r, d) => { const rad = pick(r, [5, 7, 10]), dist = rad + ri(r, 5, 12);
      const len = round2(Math.sqrt(dist * dist - rad * rad));
      return { topicId: "ch10-two-tangents", answer: `${len} सेमी`,
        textHi: `केंद्र से ${dist} सेमी दूर स्थित बिंदु से त्रिज्या ${rad} सेमी वाले वृत्त पर दो स्पर्श रेखाएँ खींची गई हैं। दोनों स्पर्श रेखाओं की लंबाई निकालिए और सिद्ध कीजिए कि बाहरी बिंदु से खींची गई दोनों स्पर्श रेखाएँ बराबर क्यों होती हैं।`,
        textEn: `Two tangents from a point ${dist} cm from centre, radius ${rad} cm. Length and proof.`,
        solutionHi: `हर स्पर्श रेखा = √(${dist}² − ${rad}²) = ${len} सेमी। दोनों समकोण त्रिभुज RHS से सर्वांगसम हैं, इसलिए स्पर्श रेखाएँ बराबर होती हैं।` }; },
  ],  ch12: [
    (r) => { const rad = pick(r, [7, 14, 21]);
      const area = round2((90 / 360) * (22 / 7) * rad * rad);
      return { topicId: "ch12-sector", answer: `${area} सेमी², चाप ${round2((90 / 360) * 2 * (22 / 7) * rad)} सेमी`,
        figure: { kind: "circle", labels: ["O", `${rad} सेमी`] },
        textHi: `आकृति में केंद्र O और त्रिज्या ${rad} सेमी वाला वृत्त दिखाया गया है। इसके 90° कोण वाले त्रिज्यखंड का क्षेत्रफल निकालिए (π = 22/7)। सूत्र कहाँ से आया — पूरे वृत्त के क्षेत्रफल से जोड़कर ?, और चाप की लंबाई भी निकालिए।`,
        textEn: `Sector of radius ${rad} cm, angle 90°. Area and arc length (pi=22/7).`,
        solutionHi: `क्षेत्रफल = (90/360) × (22/7) × ${rad}² = ${area} सेमी²। चाप = (90/360) × 2 × (22/7) × ${rad} = ${round2((90 / 360) * 2 * (22 / 7) * rad)} सेमी।` }; },
    (r) => { const side = pick(r, [14, 28]);
      const circleArea = round2((22 / 7) * (side / 2) ** 2);
      return { topicId: "ch12-combination", answer: `${round2(side * side - circleArea)} सेमी²`,
        figure: { kind: "square", labels: ["A", "B", "C", "D", `${side} सेमी`, `${side} सेमी`] },
        textHi: `आकृति में ${side} सेमी भुजा वाले वर्ग के अंदर सबसे बड़ा संभव वृत्त बनाया गया है, जो वर्ग की चारों भुजाओं को छूता है। वर्ग के उस भाग का क्षेत्रफल निकालिए जो वृत्त के बाहर रह गया है (π = 22/7)। वृत्त की त्रिज्या वर्ग की भुजा की आधी क्यों हुई, यह भी ?`,
        textEn: `Largest circle inside a square of side ${side} cm. Area of square outside circle?`,
        solutionHi: `त्रिज्या = ${side}/2 = ${side / 2} सेमी। वृत्त का क्षेत्रफल = ${circleArea} सेमी²। बचा भाग = ${side * side} − ${circleArea} = ${round2(side * side - circleArea)} सेमी²।` }; },
    (r) => { const rad = pick(r, [7, 14]);
      const area = round2((22 / 7) * rad * rad);
      return { topicId: "ch12-sector", answer: `${area} सेमी², परिधि ${round2(2 * (22 / 7) * rad)} सेमी, दोगुनी त्रिज्या पर क्षेत्रफल 4 गुना, परिधि 2 गुना`,
        figure: { kind: "circle", labels: ["O", `${rad} सेमी`] },
        textHi: `आकृति में त्रिज्या ${rad} सेमी वाला वृत्त दिखाया गया है। इसका क्षेत्रफल और परिधि दोनों निकालिए (π = 22/7)। त्रिज्या दोगुनी कर दी जाए तो क्षेत्रफल कितने गुना होगा और परिधि कितने गुना, कारण क्या है?`,
        textEn: `Circle radius ${rad} cm. Area and circumference; effect of doubling radius.`,
        solutionHi: `क्षेत्रफल = (22/7) × ${rad}² = ${area} सेमी², परिधि = 2 × (22/7) × ${rad} = ${round2(2 * (22 / 7) * rad)} सेमी। त्रिज्या दोगुनी पर क्षेत्रफल 4 गुना, परिधि 2 गुना।` }; },
    (r) => { const rad = pick(r, [14, 21, 28]);
      const semi = round2((22 / 7) * rad * rad / 2);
      return { topicId: "ch12-segment", answer: `${semi} सेमी²`,
        figure: { kind: "circle", labels: ["O", `${rad} सेमी`] },
        textHi: `आकृति में त्रिज्या ${rad} सेमी वाले वृत्त का अर्धवृत्त भाग दिखाया गया है। अर्धवृत्त का क्षेत्रफल निकालिए (π = 22/7)। अर्धवृत्त का परिमाप निकालते समय व्यास क्यों जोड़ा जाता है, यह भी ?`,
        textEn: `Semicircle radius ${rad} cm. Area; why diameter added in perimeter.`,
        solutionHi: `क्षेत्रफल = ½ × (22/7) × ${rad}² = ${semi} सेमी²। परिमाप में घुमावदार चाप के साथ सीधा व्यास भी सीमा है, इसलिए वह जुड़ता है।` }; },
  ],
  ch13: [
    (r) => { const l = ri(r, 10, 16), b = ri(r, 6, 10), h = ri(r, 4, 8);
      return { topicId: "ch13-combination", answer: `${l * b * h} सेमी³, ${round2(l * b * h / 1000)} लीटर`,
        figure: { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${b} सेमी`] },
        textHi: `आकृति में एक घनाभाकार डिब्बा दिखाया गया है जिसकी लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। डिब्बे का आयतन निकालिए और बताइए कि इसमें कितने लीटर पानी आ सकता है (1000 सेमी³ = 1 लीटर)। डिब्बे के कुल पृष्ठ क्षेत्रफल का सूत्र क्या है?`,
        textEn: `Cuboid ${l}×${b}×${h} cm. Volume, litres, and total surface area formula.`,
        solutionHi: `आयतन = ${l} × ${b} × ${h} = ${l * b * h} सेमी³ = ${round2(l * b * h / 1000)} लीटर। कुल पृष्ठ = 2(lb + bh + hl)।` }; },
    (r) => { const rad = pick(r, [3, 5, 7]), h = pick(r, [10, 14, 20]);
      const vol = round2((22 / 7) * rad * rad * h);
      return { topicId: "ch13-combination", answer: `${vol} सेमी³, ${round2(vol / 1000)} लीटर`,
        figure: { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] },
        textHi: `आकृति में त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी वाला बेलनाकार डिब्बा दिखाया गया है। इसमें कितना पानी आएगा, आयतन निकालकर लीटर में भी बदलिए (π = 22/7, 1000 सेमी³ = 1 लीटर)। बेलन का वक्र पृष्ठ क्षेत्रफल निकालने का सूत्र क्या है?`,
        textEn: `Cylinder radius ${rad} cm, height ${h} cm. Volume in cm³ and litres.`,
        solutionHi: `आयतन = πr²h = (22/7) × ${rad}² × ${h} = ${vol} सेमी³ = ${round2(vol / 1000)} लीटर। वक्र पृष्ठ = 2πrh।` }; },
    (r) => { const a = pick(r, [6, 8, 10, 12]);
      return { topicId: "ch13-conversion", answer: `${a * a * a} सेमी³, कुल पृष्ठ ${6 * a * a} सेमी², दोगुनी भुजा पर आयतन 8 गुना, पृष्ठ 4 गुना`,
        figure: { kind: "cube", labels: [`${a} सेमी`, `${a} सेमी`, `${a} सेमी`] },
        textHi: `आकृति में ${a} सेमी भुजा वाला घन दिखाया गया है। इसका आयतन और कुल पृष्ठ क्षेत्रफल दोनों निकालिए। अगर घन की भुजा दोगुनी कर दी जाए तो आयतन कितने गुना हो जाएगा और पृष्ठ क्षेत्रफल कितने गुना — कारण क्या है?`,
        textEn: `Cube side ${a} cm. Volume, surface area, effect of doubling side.`,
        solutionHi: `आयतन = ${a}³ = ${a * a * a} सेमी³, कुल पृष्ठ = 6 × ${a}² = ${6 * a * a} सेमी²। भुजा दोगुनी पर आयतन 8 गुना, पृष्ठ 4 गुना।` }; },
    (r) => { const rad = pick(r, [3, 6, 7]), h = pick(r, [8, 12, 16]);
      const vol = round2((1 / 3) * (22 / 7) * rad * rad * h);
      return { topicId: "ch13-combination", answer: `${vol} सेमी³, बेलन का एक-तिहाई भाग`,
        figure: { kind: "cone", labels: [`${h} सेमी`, `${rad} सेमी`, ""] },
        textHi: `आकृति में त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी वाला शंकु दिखाया गया है। इसका आयतन निकालिए (π = 22/7)। उतनी ही त्रिज्या और ऊँचाई वाले बेलन से इसका आयतन कितना भाग है, यह भी निकालिए।`,
        textEn: `Cone radius ${rad} cm, height ${h} cm. Volume; fraction of cylinder.`,
        solutionHi: `आयतन = ⅓πr²h = ⅓ × (22/7) × ${rad}² × ${h} = ${vol} सेमी³। यह उसी बेलन के आयतन का एक-तिहाई है।` }; },
    (r) => { const rad = pick(r, [3, 6, 7]);
      const vol = round2((4 / 3) * (22 / 7) * rad ** 3);
      return { topicId: "ch13-conversion", answer: `${vol} सेमी³, बेलन की ऊँचाई ${round2(4 * rad / 3)} सेमी`,
        figure: { kind: "sphere", labels: ["O", `${rad} सेमी`] },
        textHi: `आकृति में त्रिज्या ${rad} सेमी वाला गोला दिखाया गया है। इसका आयतन निकालिए (π = 22/7)। गोले को पिघलाकर उतनी ही त्रिज्या का बेलन बनाया जाए तो बेलन की ऊँचाई कितनी होगी, आयतन संरक्षण से निकालिए।`,
        textEn: `Sphere radius ${rad} cm. Volume; melted into cylinder same radius, height?`,
        solutionHi: `आयतन = (4/3)πr³ = ${vol} सेमी³। πr²h = वही ⇒ h = 4r/3 = ${round2(4 * rad / 3)} सेमी।` }; },
  ],
  ch14: [
    (r) => { const vals = [ri(r, 4, 9), ri(r, 6, 12), ri(r, 5, 10), ri(r, 8, 14)];
      const mean = round2(vals.reduce((x, y) => x + y, 0) / 4);
      return { topicId: "ch14-mean", answer: `${mean}, सबसे ज़्यादा ${Math.max(...vals)}, औसत से ${round2(Math.max(...vals) - mean)} ऊपर`,
        figure: { kind: "bar-graph", labels: ["सोम", "मंगल", "बुध", "गुरु"], values: vals },
        textHi: `आकृति के दंड ग्राफ़ में चार दिनों में बेची गई किताबों की संख्या दिखाई गई है — सोमवार ${vals[0]}, मंगलवार ${vals[1]}, बुधवार ${vals[2]} और गुरुवार ${vals[3]}। चारों दिनों की औसत बिक्री निकालिए। किस दिन बिक्री औसत से सबसे ज़्यादा ऊपर रही और कितनी, यह भी निकालिए।`,
        textEn: `Bar graph of books sold ${vals.join(", ")}. Mean and highest above mean.`,
        solutionHi: `माध्य = (${vals.join(" + ")})/4 = ${mean}। सबसे ज़्यादा ${Math.max(...vals)} है, औसत से ${round2(Math.max(...vals) - mean)} ऊपर।` }; },
    (r, d) => { const vals = [ri(r, 10, 20), ri(r, 15, 25), ri(r, 20, 30), ri(r, 25, 35)];
      const mean = round2(vals.reduce((x, y) => x + y, 0) / 4);
      return { topicId: "ch14-mean", answer: `${mean}, नया माध्य ${round2(mean + 2)}`,
        textHi: `चार विद्यार्थियों के अंक ${vals.join(", ")} हैं। माध्य निकालिए। अगर सबसे बड़ा अंक ${vals[3] + 8} हो जाए तो माध्य कितना बदलेगा? एक अंक बदलने से माध्य उतना ही क्यों नहीं बदलता?`,
        textEn: `Mean of ${vals.join(", ")}; effect of increasing the largest by 8.`,
        solutionHi: `माध्य = ${mean}। एक अंक 8 बढ़ने से योग 8 बढ़ेगा, माध्य 8/4 = 2 बढ़कर ${round2(mean + 2)} होगा।` }; },
  ],
  ch15: [
    (r, d) => { const red = ri(r, 3, 8), blue = ri(r, 2, 7), total = red + blue;
      const g = gcd(red, total);
      return { topicId: "ch15-theoretical", answer: `P(लाल) = ${red / g}/${total / g}, P(नीली) = ${blue / gcd(blue, total)}/${total / gcd(blue, total)}`,
        textHi: `एक थैले में ${red} लाल और ${blue} नीली गेंदें हैं, जो आकार में एक जैसी हैं। बिना देखे एक गेंद निकाली जाए तो लाल गेंद आने की प्रायिकता निकालिए। नीली गेंद की प्रायिकता से इसका संबंध भी निकालिए और बताइए कि दोनों का योग 1 क्यों होता है।`,
        textEn: `Bag with ${red} red and ${blue} blue balls. P(red) and relation with P(blue).`,
        solutionHi: `कुल ${total} गेंदें, P(लाल) = ${red}/${total} = ${red / g}/${total / g}। P(लाल) + P(नीली) = 1, क्योंकि गेंद या तो लाल होगी या नीली।` }; },
    (r) => { const fav = pick(r, [2, 3, 4]);
      return { topicId: "ch15-theoretical", answer: `${fav}/6`,
        textHi: `एक पासा एक बार फेंका गया। ${fav === 3 ? "सम संख्या" : fav === 2 ? "3 का गुणज" : "4 से बड़ी संख्या"} आने की प्रायिकता निकालिए। अनुकूल परिणाम गिनकर दिखाइए और बताइए कि प्रायिकता का मान हमेशा 0 और 1 के बीच ही क्यों रहता है।`,
        textEn: `Die probability with ${fav} favourable outcomes; why probability lies between 0 and 1.`,
        solutionHi: `अनुकूल परिणाम ${fav}, कुल 6, प्रायिकता = ${fav}/6। अनुकूल परिणाम कुल से ज़्यादा नहीं हो सकते, इसलिए प्रायिकता 0 से 1 के बीच रहती है।` }; },
  ],
};

// Geometry chapter me figure sawal aur badhao — ek pattern ek DPP
// me ek hi baar wala niyam hai, isliye alag-alag pattern chahiye.
CLASS10_MIX.ch10.push(
  (r) => { const rad = pick(r, [7, 14, 21]);
    return { topicId: "ch10-tangent", answer: `${2 * rad} सेमी, केंद्र से दूरी ${rad} सेमी`,
      figure: { kind: "circle", labels: ["O", `${rad} सेमी`] },
      textHi: `आकृति में केंद्र O वाले वृत्त की त्रिज्या ${rad} सेमी है। वृत्त का व्यास निकालिए और बताइए कि व्यास वृत्त की सबसे लंबी जीवा क्यों होता है। केंद्र से वृत्त के किसी बिंदु की दूरी हमेशा कितनी रहेगी, यह भी निकालिए।`,
      textEn: `Circle radius ${rad} cm. Diameter? Why longest chord?`,
      solutionHi: `व्यास = 2 × ${rad} = ${2 * rad} सेमी। केंद्र से हर बिंदु की दूरी त्रिज्या ${rad} सेमी रहती है।` }; },
  (r) => { const chord = pick(r, [6, 8, 10, 12, 16]);
    return { topicId: "ch10-tangent", answer: `${chord / 2} सेमी`,
      figure: { kind: "circle", labels: ["O", ""] },
      textHi: `आकृति में वृत्त की एक जीवा ${chord} सेमी लंबी दिखाई गई है। केंद्र O से जीवा पर लंब डाला जाए तो वह जीवा को कितने-कितने भाग में बाँटेगा? कारण क्या है कि लंब जीवा को समद्विभाजित क्यों करता है।`,
      textEn: `Chord ${chord} cm. Perpendicular from centre divides it into?`,
      solutionHi: `केंद्र से जीवा पर लंब जीवा को समद्विभाजित करता है: ${chord} ÷ 2 = ${chord / 2} सेमी और ${chord / 2} सेमी।` }; },
  (r) => { const ang = ri(r, 40, 140);
    return { topicId: "ch10-tangent", answer: `${180 - ang}°`,
      figure: { kind: "circle", labels: ["O", ""] },
      textHi: `आकृति में वृत्त के अंदर एक चक्रीय चतुर्भुज बनाया गया है जिसका एक कोण ${ang}° है। उसका सम्मुख कोण कितना होगा? चक्रीय चतुर्भुज के सम्मुख कोणों का योग 180° क्यों होता है?`,
      textEn: `Cyclic quadrilateral angle ${ang}°. Opposite angle?`,
      solutionHi: `सम्मुख कोण = 180 − ${ang} = ${180 - ang}°।` }; },
  (r) => { const rad = pick(r, [5, 10, 15]);
    return { topicId: "ch10-two-tangents", answer: "90°, दो बिंदुओं पर",
      figure: { kind: "circle", labels: ["O", `${rad} सेमी`] },
      textHi: `आकृति में त्रिज्या ${rad} सेमी वाले वृत्त के एक बिंदु पर स्पर्श रेखा खींची गई है। स्पर्श बिंदु पर त्रिज्या और स्पर्श रेखा के बीच का कोण कितना होता है? अगर यह कोण 90° से छोटा होता तो रेखा वृत्त को कितने बिंदुओं पर काटती?`,
      textEn: `Angle between radius and tangent at point of contact?`,
      solutionHi: `कोण 90° होता है। कोण छोटा होता तो रेखा वृत्त को दो बिंदुओं पर काटती, स्पर्श रेखा नहीं रहती।` }; },
);
CLASS10_MIX.ch06.push(
  (r) => { const a = ri(r, 40, 70), b = ri(r, 40, 70);
    return { topicId: "ch06-similar", answer: `${180 - a - b}°`,
      figure: { kind: "triangle", labels: ["A", "B", "C", `${a}°`, `${b}°`, "?"] },
      textHi: `आकृति के त्रिभुज ABC में कोण A = ${a}° और कोण B = ${b}° दिए गए हैं। तीसरा कोण C कितना होगा? त्रिभुज के तीनों कोणों का योग हमेशा 180° क्यों होता है?`,
      textEn: `Triangle angles ${a}° and ${b}°. Third angle?`,
      solutionHi: `कोण C = 180 − ${a} − ${b} = ${180 - a - b}°।` }; },
  (r) => { const base = ri(r, 6, 14), h = ri(r, 4, 10);
    return { topicId: "ch06-area", answer: `${(base * h) / 2} सेमी²`,
      figure: { kind: "triangle", labels: ["A", "B", "C", "", "", `${base} सेमी`] },
      textHi: `आकृति के त्रिभुज का आधार ${base} सेमी है और उस आधार पर ऊँचाई ${h} सेमी है। त्रिभुज का क्षेत्रफल निकालिए। क्षेत्रफल के सूत्र में आधा (½) क्यों आता है — ?`,
      textEn: `Triangle base ${base} cm, height ${h} cm. Area? Why half?`,
      solutionHi: `क्षेत्रफल = ½ × ${base} × ${h} = ${(base * h) / 2} सेमी²। त्रिभुज उसी आधार-ऊँचाई वाले आयत का आधा होता है।` }; },
  (r) => { const k = ri(r, 2, 4);
    return { topicId: "ch06-similar", answer: `${k * k} गुना`,
      figure: { kind: "triangle", labels: ["A", "B", "C", "", "", ""] },
      textHi: `आकृति के त्रिभुज की हर भुजा ${k} गुनी करके एक समरूप त्रिभुज बनाया गया। नए त्रिभुज का क्षेत्रफल पुराने से कितने गुना होगा? विद्यार्थी ${k} गुना कहता है — वह कहाँ चूकता है, कारण क्या है?`,
      textEn: `Similar triangle sides ${k} times. Area multiplier?`,
      solutionHi: `क्षेत्रफल भुजा के वर्ग के अनुपात में बढ़ता है: ${k}² = ${k * k} गुना।` }; },
);

/** Class 3-9 skill ke mixing sawal — geometry me figure, baaki me
 *  lengthy case type. topicId teacher ke chapter ka hi lagega. */
export function skillMixTemplates(skill: string, topicId: string, cls: number,
  chapterName = "", subName = ""): MixTemplate[] {
  // Sub-topic bandish (Batch B point 13): Patterns sub-topic me
  // symmetry wala figure sawal kabhi nahi, aur ulta bhi.
  if (/pattern/i.test(subName)) skill = "pattern";
  else if (/symmetr|reflection/i.test(subName)) skill = "symmetry";
  const m = cls <= 5 ? 1 : cls <= 7 ? 2 : 3;
  const geo: Record<string, MixTemplate[]> = {
    circle: [
      (r) => { const rad = pick(r, [7, 14, 21]);
        return { topicId, answer: `${2 * rad} सेमी`,
          figure: { kind: "circle", labels: ["O", `${rad} सेमी`] },
          textHi: `आकृति में केंद्र O वाले वृत्त की त्रिज्या ${rad} सेमी दिखाई गई है। वृत्त का व्यास कितना होगा? व्यास त्रिज्या का दोगुना क्यों होता है? और परिधि का सूत्र क्या है?`,
          textEn: `Circle radius ${rad} cm. Diameter? Why double?`,
          solutionHi: `व्यास = 2 × ${rad} = ${2 * rad} सेमी। परिधि = 2πr।` }; },
      (r) => { const dia = pick(r, [14, 28, 42]);
        return { topicId, answer: `${dia / 2} सेमी`,
          figure: { kind: "circle", labels: ["O", `${dia} सेमी`] },
          textHi: `आकृति में वृत्त का व्यास ${dia} सेमी दिया गया है और केंद्र O दिखाया गया है। वृत्त की त्रिज्या निकालिए। अगर व्यास दोगुना कर दिया जाए तो त्रिज्या पर क्या असर पड़ेगा, कारण क्या है?`,
          textEn: `Circle diameter ${dia} cm. Radius?`,
          solutionHi: `त्रिज्या = ${dia} ÷ 2 = ${dia / 2} सेमी। व्यास दोगुना तो त्रिज्या भी दोगुनी।` }; },
      (r) => { const rad = pick(r, [7, 14]);
        return { topicId, answer: `${round2(2 * (22 / 7) * rad)} सेमी`,
          figure: { kind: "circle", labels: ["O", `${rad} सेमी`] },
          textHi: `आकृति में त्रिज्या ${rad} सेमी वाला वृत्त दिखाया गया है। इसकी परिधि निकालिए (π = 22/7)। परिधि और व्यास का अनुपात हमेशा π ही क्यों रहता है?`,
          textEn: `Circle radius ${rad} cm. Circumference (pi=22/7)?`,
          solutionHi: `परिधि = 2 × (22/7) × ${rad} = ${round2(2 * (22 / 7) * rad)} सेमी।` }; },
    ],
    triangle: [
      (r) => { const a = ri(r, 40, 70), b = ri(r, 40, 70);
        return { topicId, answer: `${180 - a - b}°`,
          figure: { kind: "triangle", labels: ["A", "B", "C", `${a}°`, `${b}°`, "?"] },
          textHi: `आकृति के त्रिभुज ABC में कोण A = ${a}° और कोण B = ${b}° दिए गए हैं। तीसरा कोण C कितना होगा? त्रिभुज के तीनों कोणों का योग हमेशा 180° क्यों होता है?`,
          textEn: `Triangle angles ${a}° and ${b}°. Third angle?`,
          solutionHi: `कोण C = 180 − ${a} − ${b} = ${180 - a - b}°।` }; },
      (r) => { const base = ri(r, 6, 14) * m, h = ri(r, 4, 10) * m;
        return { topicId, answer: `${(base * h) / 2} सेमी²`,
          figure: { kind: "triangle", labels: ["A", "B", "C", "", "", `${base} सेमी`] },
          textHi: `आकृति के त्रिभुज का आधार ${base} सेमी है और उस आधार पर ऊँचाई ${h} सेमी है। त्रिभुज का क्षेत्रफल निकालिए। सूत्र में आधा (½) क्यों आता है — ?`,
          textEn: `Triangle base ${base} cm, height ${h} cm. Area?`,
          solutionHi: `क्षेत्रफल = ½ × ${base} × ${h} = ${(base * h) / 2} सेमी²।` }; },
    ],
    shape: [
      (r) => { const l = ri(r, 8, 16) * m, b = ri(r, 5, 10) * m;
        return { topicId, answer: `${2 * (l + b)} सेमी`,
          figure: { kind: "rectangle", labels: ["A", "B", "C", "D", `${l} सेमी`, `${b} सेमी`] },
          textHi: `आकृति में ${l} सेमी लंबा और ${b} सेमी चौड़ा आयत दिखाया गया है। इसका परिमाप निकालिए। परिमाप के सूत्र में 2 से गुणा क्यों किया जाता है?`,
          textEn: `Rectangle ${l}×${b} cm. Perimeter?`,
          solutionHi: `परिमाप = 2 × (${l} + ${b}) = ${2 * (l + b)} सेमी।` }; },
      (r) => { const s = ri(r, 6, 15) * m;
        return { topicId, answer: `${s * s} सेमी², परिमाप ${4 * s} सेमी`,
          figure: { kind: "square", labels: ["A", "B", "C", "D", `${s} सेमी`, `${s} सेमी`] },
          textHi: `आकृति में ${s} सेमी भुजा वाला वर्ग दिखाया गया है। इसका क्षेत्रफल और परिमाप दोनों निकालिए। वर्ग की चारों भुजाएँ बराबर होने से परिमाप का सूत्र 4 × भुजा क्यों बनता है?`,
          textEn: `Square side ${s} cm. Area and perimeter.`,
          solutionHi: `क्षेत्रफल = ${s * s} सेमी², परिमाप = 4 × ${s} = ${4 * s} सेमी।` }; },
    ],
    area: [
      (r) => { const l = ri(r, 10, 20) * m, b = ri(r, 6, 12) * m, rate = pick(r, [20, 30, 50]);
        return { topicId, answer: `₹${l * b * rate}`,
          figure: { kind: "rectangle", labels: ["A", "B", "C", "D", `${l} मीटर`, `${b} मीटर`] },
          textHi: `आकृति में ${l} मीटर लंबा और ${b} मीटर चौड़ा आयताकार फ़र्श दिखाया गया है। इस पर ₹${rate} प्रति वर्ग मीटर की दर से टाइल लगवानी है। पहले फ़र्श का क्षेत्रफल निकालिए, फिर टाइल लगवाने का कुल खर्च निकालिए।`,
          textEn: `Floor ${l}×${b} m, tiling ₹${rate} per m². Total cost?`,
          solutionHi: `क्षेत्रफल = ${l * b} वर्ग मीटर, खर्च = ${l * b} × ${rate} = ₹${l * b * rate}।` }; },
      (r) => { const base = ri(r, 8, 16) * m, h = ri(r, 5, 11) * m;
        return { topicId, answer: `${(base * h) / 2} सेमी²`,
          figure: { kind: "triangle", labels: ["A", "B", "C", "", "", `${base} सेमी`] },
          textHi: `आकृति के त्रिभुजाकार खेत का आधार ${base} सेमी के पैमाने पर ${base} मीटर और ऊँचाई ${h} मीटर है। खेत का क्षेत्रफल निकालिए और बताइए कि त्रिभुज का क्षेत्रफल उसी आधार-ऊँचाई वाले आयत का आधा क्यों होता है।`,
          textEn: `Triangular field base ${base} m, height ${h} m. Area?`,
          solutionHi: `क्षेत्रफल = ½ × ${base} × ${h} = ${(base * h) / 2} वर्ग मीटर।` }; },
    ],
    solid: [
      (r) => { const l = ri(r, 8, 14), b = ri(r, 5, 9), h = ri(r, 3, 7);
        return { topicId, answer: `${l * b * h} सेमी³, छोटे घन ${l * b * h}, कुल पृष्ठ का सूत्र 2(lb + bh + hl)`,
          figure: { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${b} सेमी`] },
          textHi: `आकृति में ${l} सेमी लंबा, ${b} सेमी चौड़ा और ${h} सेमी ऊँचा घनाभ दिखाया गया है। इसका आयतन निकालिए। घनाभ के कुल पृष्ठ क्षेत्रफल का सूत्र क्या है और बताइए कि आयतन और पृष्ठ क्षेत्रफल की इकाई अलग-अलग क्यों होती है। इस घनाभ में 1 सेमी भुजा वाले कितने छोटे घन समाएँगे, यह भी निकालिए।`,
          textEn: `Cuboid ${l}×${b}×${h} cm. Volume and surface area formula.`,
          solutionHi: `आयतन = ${l * b * h} सेमी³। कुल पृष्ठ = 2(lb + bh + hl)।` }; },
      (r) => { const a = pick(r, [5, 6, 8, 10]);
        return { topicId, answer: `${a * a * a} सेमी³, दोगुनी भुजा पर आयतन 8 गुना, एक फलक ${a * a} सेमी², कुल पृष्ठ फलक का 6 गुना`,
          figure: { kind: "cube", labels: [`${a} सेमी`, `${a} सेमी`, `${a} सेमी`] },
          textHi: `आकृति में ${a} सेमी भुजा वाला घन दिखाया गया है। इसका आयतन निकालिए। घन की भुजा दोगुनी कर दी जाए तो आयतन कितने गुना हो जाएगा, कारण क्या है? घन के एक फलक का क्षेत्रफल भी निकालिए और बताइए कि कुल पृष्ठ उससे कितने गुना है।`,
          textEn: `Cube side ${a} cm. Volume? Doubling side effect.`,
          solutionHi: `आयतन = ${a}³ = ${a * a * a} सेमी³। भुजा दोगुनी पर आयतन 8 गुना।` }; },
      (r) => { const rad = pick(r, [3, 5, 7]), h = pick(r, [10, 14, 20]);
        const vol = round2((22 / 7) * rad * rad * h);
        return { topicId, answer: `${vol} सेमी³, ${round2(vol / 1000)} लीटर, आधा भरा हो तो ${round2(vol / 2000)} लीटर, वक्र पृष्ठ का सूत्र 2πrh`,
          figure: { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] },
          textHi: `आकृति में त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी वाला बेलनाकार डिब्बा दिखाया गया है। इसमें कितना पानी आएगा, आयतन निकालकर लीटर में भी बदलिए (π = 22/7, 1000 सेमी³ = 1 लीटर)। डिब्बा आधा भरा हो तो पानी कितने लीटर होगा, यह भी निकालिए और बेलन के वक्र पृष्ठ का सूत्र लिखिए।`,
          textEn: `Cylinder radius ${rad} cm, height ${h} cm. Volume in litres.`,
          solutionHi: `आयतन = (22/7) × ${rad}² × ${h} = ${vol} सेमी³ = ${round2(vol / 1000)} लीटर।` }; },
      (r) => { const rad = pick(r, [3, 6, 7]), h = pick(r, [8, 12, 16]);
        const vol = round2((1 / 3) * (22 / 7) * rad * rad * h);
        return { topicId, answer: `${vol} सेमी³, तिरछी ऊँचाई ${round2(Math.sqrt(rad * rad + h * h))} सेमी, सूत्र √(r² + h²)`,
          figure: { kind: "cone", labels: [`${h} सेमी`, `${rad} सेमी`, ""] },
          textHi: `आकृति में त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी वाला शंकु दिखाया गया है। इसका आयतन निकालिए (π = 22/7)। शंकु की तिरछी ऊँचाई निकालने का सूत्र लिखिए और तिरछी ऊँचाई का मान भी निकालिए। तिरछी ऊँचाई असली ऊँचाई से हमेशा बड़ी क्यों होती है, यह भी ?`,
          textEn: `Cone radius ${rad} cm, height ${h} cm. Volume?`,
          solutionHi: `आयतन = ⅓ × (22/7) × ${rad}² × ${h} = ${vol} सेमी³। तिरछी ऊँचाई = √(${rad}² + ${h}²) = ${round2(Math.sqrt(rad * rad + h * h))} सेमी।` }; },
      (r) => { const rad = pick(r, [3, 6, 7]);
        const vol = round2((4 / 3) * (22 / 7) * rad ** 3);
        return { topicId, answer: `${vol} सेमी³, पृष्ठ क्षेत्रफल का सूत्र 4πr², दोगुनी त्रिज्या पर आयतन 8 गुना, बीच के वृत्त की त्रिज्या ${rad} सेमी`,
          figure: { kind: "sphere", labels: ["O", `${rad} सेमी`] },
          textHi: `आकृति में त्रिज्या ${rad} सेमी वाला गोला दिखाया गया है। इसका आयतन निकालिए (π = 22/7)। गोले का पृष्ठ क्षेत्रफल निकालने का सूत्र क्या है और बताइए कि त्रिज्या दोगुनी करने पर आयतन कितने गुना होगा। गोले को ठीक बीच से काटने पर बने वृत्त की त्रिज्या कितनी होगी, यह भी निकालिए।`,
          textEn: `Sphere radius ${rad} cm. Volume?`,
          solutionHi: `आयतन = (4/3) × (22/7) × ${rad}³ = ${vol} सेमी³। त्रिज्या दोगुनी पर आयतन 8 गुना।` }; },
      (r) => { const l = ri(r, 6, 12), b = ri(r, 4, 8), h = ri(r, 3, 6);
        const tsa = 2 * (l * b + b * h + h * l);
        return { topicId, answer: `${tsa} सेमी², आयतन ${l * b * h} सेमी³`,
          figure: { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${b} सेमी`] },
          textHi: `आकृति में ${l} सेमी लंबा, ${b} सेमी चौड़ा और ${h} सेमी ऊँचा घनाभ दिखाया गया है। इसका कुल पृष्ठ क्षेत्रफल निकालिए। घनाभ के आमने-सामने वाले फलक बराबर क्यों होते हैं और सूत्र में 2 से गुणा क्यों आता है? इस घनाभ का आयतन भी निकालिए।`,
          textEn: `Cuboid ${l}×${b}×${h} cm. Total surface area and volume.`,
          solutionHi: `कुल पृष्ठ = 2(${l * b} + ${b * h} + ${h * l}) = ${tsa} सेमी²। आयतन = ${l * b * h} सेमी³।` }; },
      (r) => { const a = pick(r, [4, 5, 6, 7, 9]);
        return { topicId, answer: `${6 * a * a} सेमी², सभी कोरौं का योग ${12 * a} सेमी, कोर 12, आधी भुजा पर कुल पृष्ठ ${round2(6 * a * a / 4)} सेमी²`,
          figure: { kind: "cube", labels: [`${a} सेमी`, `${a} सेमी`, `${a} सेमी`] },
          textHi: `आकृति में ${a} सेमी भुजा वाला घन दिखाया गया है। इसका कुल पृष्ठ क्षेत्रफल निकालिए। घन की सभी कोरौं की लंबाइयों का योग भी निकालिए और बताइए कि घन में कोर कितनी होती हैं। भुजा आधी कर दी जाए तो कुल पृष्ठ कितना रह जाएगा?`,
          textEn: `Cube side ${a} cm. Total surface area and edge sum.`,
          solutionHi: `कुल पृष्ठ = 6 × ${a}² = ${6 * a * a} सेमी²। 12 कोर, योग = ${12 * a} सेमी।` }; },
      (r) => { const rad = pick(r, [7, 14]), h = pick(r, [10, 20, 25]);
        const csa = round2(2 * (22 / 7) * rad * h);
        return { topicId, answer: `${csa} सेमी², कुल पृष्ठ वक्र पृष्ठ से ${round2(2 * (22 / 7) * rad * rad)} सेमी² ज़्यादा`,
          figure: { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] },
          textHi: `आकृति में त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी वाला बेलन दिखाया गया है। इसका वक्र पृष्ठ क्षेत्रफल निकालिए (π = 22/7)। बेलन का कुल पृष्ठ क्षेत्रफल वक्र पृष्ठ से कितना ज़्यादा होगा, यह भी निकालिए और बताइए कि अंतर कहाँ से आता है।`,
          textEn: `Cylinder radius ${rad} cm, height ${h} cm. Curved surface area.`,
          solutionHi: `वक्र पृष्ठ = 2 × (22/7) × ${rad} × ${h} = ${csa} सेमी²। कुल पृष्ठ में दोनों वृत्ताकार सिरे और जुड़ते हैं।` }; },
      (r) => { const o = pick(r, [{ rad: 3, h: 4 }, { rad: 6, h: 8 }, { rad: 5, h: 12 }, { rad: 7, h: 24 }]);
        const slant = Math.sqrt(o.rad * o.rad + o.h * o.h);
        const csa = round2((22 / 7) * o.rad * slant);
        return { topicId, answer: `${csa} सेमी², तिरछी ऊँचाई ${slant} सेमी`,
          figure: { kind: "cone", labels: [`${o.h} सेमी`, `${o.rad} सेमी`, ""] },
          textHi: `आकृति में त्रिज्या ${o.rad} सेमी और ऊँचाई ${o.h} सेमी वाला शंकु दिखाया गया है। पहले तिरछी ऊँचाई निकालिए, फिर वक्र पृष्ठ क्षेत्रफल निकालिए (π = 22/7)। वक्र पृष्ठ के सूत्र में असली ऊँचाई की जगह तिरछी ऊँचाई क्यों आती है?`,
          textEn: `Cone radius ${o.rad} cm, height ${o.h} cm. Curved surface area.`,
          solutionHi: `तिरछी ऊँचाई = √(${o.rad}² + ${o.h}²) = ${slant} सेमी। वक्र पृष्ठ = (22/7) × ${o.rad} × ${slant} = ${csa} सेमी²।` }; },
      (r) => { const rad = pick(r, [7, 14, 21]);
        const sa = round2(4 * (22 / 7) * rad * rad);
        return { topicId, answer: `${sa} सेमी², व्यास ${2 * rad} सेमी, आधी त्रिज्या पर पृष्ठ ${round2(sa / 4)} सेमी²`,
          figure: { kind: "sphere", labels: ["O", `${rad} सेमी`] },
          textHi: `आकृति में त्रिज्या ${rad} सेमी वाला गोला दिखाया गया है। इसका पृष्ठ क्षेत्रफल निकालिए (π = 22/7)। गोले का व्यास कितना होगा और त्रिज्या आधी करने पर पृष्ठ क्षेत्रफल कितना रह जाएगा, कारण के साथ निकालिए।`,
          textEn: `Sphere radius ${rad} cm. Surface area.`,
          solutionHi: `पृष्ठ क्षेत्रफल = 4 × (22/7) × ${rad}² = ${sa} सेमी²। व्यास = ${2 * rad} सेमी।` }; },
      // Lengthy case type, har aakriti ke apne (topic-bandish ke baad
      // bhi har chapter me lengthy mixing rahe).
      (r) => { const rad = pick(r, [7, 14]), h = ri(r, 10, 20);
        const v = round2((22 / 7) * rad * rad * h / 1000);
        return { topicId, answer: `${v} लीटर, आयतन ${round2(v * 1000)} घन सेमी, रोज़ आधा खर्च पर टंकी कभी पूरी खाली नहीं होगी`,
          figure: { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] },
          textHi: `आकृति में एक बेलनाकार टंकी दिखाई गई है जिसकी त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी है। टंकी पूरी भरी हुई है। पहले टंकी का आयतन घन सेमी में निकालिए, फिर उसे लीटर में बदलिए (π = 22/7, 1000 घन सेमी = 1 लीटर)। अगर रोज़ आधा पानी खर्च हो जाए तो टंकी कितने दिन चलेगी, यह भी निकालिए और बताइए कि आयतन के सूत्र में त्रिज्या का वर्ग क्यों आता है।`,
          textEn: `Cylindrical tank radius ${rad} cm, height ${h} cm. Volume in litres.`,
          solutionHi: `आयतन = (22/7) × ${rad}² × ${h} घन सेमी = ${v} लीटर।` }; },
      (r) => { const rad = pick(r, [7, 14]), h = ri(r, 12, 24);
        const v = round2((1 / 3) * (22 / 7) * rad * rad * h);
        return { topicId, answer: `${v} सेमी³, आधा भरा हो तो ${round2(v / 2)} सेमी³, तिरछी ऊँचाई का सूत्र √(r² + h²)`,
          figure: { kind: "cone", labels: [`${h} सेमी`, `${rad} सेमी`, ""] },
          textHi: `आकृति में शंकु के आकार का एक बर्तन दिखाया गया है जिसकी त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी है। बर्तन में कितना पानी आएगा, आयतन निकालकर बताइए (π = 22/7)। बर्तन आधा भरा हो तो पानी का आयतन कितना होगा, यह भी निकालिए और शंकु की तिरछी ऊँचाई निकालने का सूत्र लिखकर बताइए कि वह असली ऊँचाई से बड़ी क्यों होती है।`,
          textEn: `Conical vessel radius ${rad} cm, height ${h} cm. Volume.`,
          solutionHi: `आयतन = (1/3) × (22/7) × ${rad}² × ${h} = ${v} सेमी³।` }; },
      (r) => { const rad = pick(r, [7, 14]);
        const v = round2((4 / 3) * (22 / 7) * rad ** 3);
        return { topicId, answer: `${v} सेमी³, बीच के वृत्त की त्रिज्या ${rad} सेमी, क्षेत्रफल ${round2((22 / 7) * rad * rad)} सेमी²`,
          figure: { kind: "sphere", labels: ["O", `${rad} सेमी`] },
          textHi: `आकृति में त्रिज्या ${rad} सेमी वाला गोला दिखाया गया है। गोले का आयतन निकालिए (π = 22/7)। गोले को ठीक बीच से काटने पर बने वृत्त की त्रिज्या और क्षेत्रफल भी निकालिए और बताइए कि त्रिज्या दोगुनी करने पर आयतन आठ गुना क्यों हो जाता है, जबकि पृष्ठ क्षेत्रफल केवल चार गुना होता है।`,
          textEn: `Sphere radius ${rad} cm. Volume and great circle.`,
          solutionHi: `आयतन = (4/3) × (22/7) × ${rad}³ = ${v} सेमी³।` }; },
      (r) => { const l = ri(r, 8, 14), b = ri(r, 5, 9), h = ri(r, 3, 7);
        return { topicId, answer: `${l * b * h} सेमी³, छोटे घन ${l * b * h}, आधा भरा हो तो खाली जगह ${round2(l * b * h / 2)} सेमी³`,
          figure: { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${b} सेमी`] },
          textHi: `आकृति में ${l} सेमी लंबा, ${b} सेमी चौड़ा और ${h} सेमी ऊँचा घनाभ के आकार का डिब्बा दिखाया गया है। डिब्बे का आयतन निकालिए। डिब्बे में 1 सेमी भुजा वाले कितने छोटे घन समाएँगे, यह भी निकालिए और बताइए कि आयतन और कुल पृष्ठ क्षेत्रफल की इकाई अलग-अलग क्यों होती है। डिब्बा आधा भरा हो तो खाली जगह का आयतन कितना होगा?`,
          textEn: `Cuboid box ${l}×${b}×${h} cm. Volume and small cubes.`,
          solutionHi: `आयतन = ${l} × ${b} × ${h} = ${l * b * h} सेमी³।` }; },
      // Har aakriti ke aur lengthy case (Batch 2): ek-aakriti chapter
      // me bhi lengthy mixing pakka aaye.
      (r) => { const rad = pick(r, [7, 14]), h = ri(r, 15, 30);
        const csa = round2(2 * (22 / 7) * rad * h);
        return { topicId, answer: `${csa} सेमी², कुल पृष्ठ ${round2(csa + 2 * (22 / 7) * rad * rad)} सेमी²`,
          figure: { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] },
          textHi: `आकृति में एक बेलनाकार खंभे की त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी दिखाई गई है। खंभे की घुमावदार सतह पर रंग करना है, ऊपर-नीचे के गोल सिरों पर रंग नहीं करना है। रंग करने वाली सतह का क्षेत्रफल निकालिए (π = 22/7)। अगर दोनों गोल सिरों पर भी रंग करना पड़े तो कुल क्षेत्रफल कितना होगा, यह भी निकालिए और बताइए कि दोनों में अंतर कहाँ से आया।`,
          textEn: `Cylindrical pillar radius ${rad} cm, height ${h} cm. Paint curved surface; total if ends painted too.`,
          solutionHi: `वक्र पृष्ठ = 2 × (22/7) × ${rad} × ${h} = ${csa} सेमी²। दोनों सिरे जोड़ने पर कुल ${round2(csa + 2 * (22 / 7) * rad * rad)} सेमी²।` }; },
      (r) => { const rad = pick(r, [7, 14]), h = ri(r, 20, 40);
        const v = round2((22 / 7) * rad * rad * h / 1000);
        return { topicId, answer: `${v} लीटर, आधा भरा हो तो ${round2(v / 2)} लीटर`,
          figure: { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] },
          textHi: `आकृति में पानी की एक बेलनाकार बोतल दिखाई गई है जिसकी त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी है। बोतल पूरी भरकर रखी गई है। बोतल में कितने लीटर पानी है, आयतन निकालकर बताइए (π = 22/7, 1000 घन सेमी = 1 लीटर)। बोतल आधी खाली कर दी जाए तो उसमें कितना पानी बचेगा, यह भी निकालिए और बताइए कि ऊँचाई आधी होने पर आयतन भी आधा क्यों हो जाता है।`,
          textEn: `Cylindrical bottle radius ${rad} cm, height ${h} cm. Litres full and half.`,
          solutionHi: `आयतन = (22/7) × ${rad}² × ${h} घन सेमी = ${v} लीटर। आधा = ${round2(v / 2)} लीटर।` }; },
      (r) => { const rad = pick(r, [7, 14]), h = ri(r, 12, 24);
        const v = round2((1 / 3) * (22 / 7) * rad * rad * h);
        return { topicId, answer: `${v} सेमी³, तिरछी ऊँचाई ${round2(Math.sqrt(rad * rad + h * h))} सेमी`,
          figure: { kind: "cone", labels: [`${h} सेमी`, `${rad} सेमी`, ""] },
          textHi: `आकृति में शंकु के आकार की एक टोपी दिखाई गई है जिसकी त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी है। टोपी के अंदर कितनी जगह है, आयतन निकालकर बताइए (π = 22/7)। टोपी की तिरछी ऊँचाई भी निकालिए और बताइए कि कपड़ा काटते समय असली ऊँचाई की जगह तिरछी ऊँचाई क्यों काम आती है।`,
          textEn: `Conical cap radius ${rad} cm, height ${h} cm. Volume and slant height.`,
          solutionHi: `आयतन = (1/3) × (22/7) × ${rad}² × ${h} = ${v} सेमी³। तिरछी ऊँचाई = √(${rad}² + ${h}²) = ${round2(Math.sqrt(rad * rad + h * h))} सेमी।` }; },
      (r) => { const rad = pick(r, [7, 14]);
        const sa = round2(4 * (22 / 7) * rad * rad);
        return { topicId, answer: `${sa} सेमी², व्यास ${2 * rad} सेमी`,
          figure: { kind: "sphere", labels: ["O", `${rad} सेमी`] },
          textHi: `आकृति में त्रिज्या ${rad} सेमी वाली एक गोल गेंद दिखाई गई है। गेंद की पूरी सतह पर रंग करना है। रंग करने वाली सतह का क्षेत्रफल निकालिए (π = 22/7)। गेंद का व्यास भी निकालिए और बताइए कि त्रिज्या दोगुनी कर देने पर सतह का क्षेत्रफल चार गुना क्यों हो जाता है, दोगुना क्यों नहीं।`,
          textEn: `Ball radius ${rad} cm. Surface area to paint and diameter.`,
          solutionHi: `पृष्ठ क्षेत्रफल = 4 × (22/7) × ${rad}² = ${sa} सेमी²। व्यास = ${2 * rad} सेमी।` }; },
      (r) => { const l = ri(r, 10, 18), b = ri(r, 6, 12), h = ri(r, 4, 9);
        const tsa = 2 * (l * b + b * h + h * l);
        return { topicId, answer: `${tsa} सेमी², आयतन ${l * b * h} सेमी³`,
          figure: { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${b} सेमी`] },
          textHi: `आकृति में घनाभ के आकार का एक डिब्बा दिखाया गया है जिसकी लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। डिब्बे को बाहर से कागज़ से लपेटना है। लपेटने में कितना कागज़ लगेगा, कुल पृष्ठ क्षेत्रफल निकालकर बताइए। डिब्बे का आयतन भी निकालिए और बताइए कि कागज़ का हिसाब क्षेत्रफल से और सामान रखने का हिसाब आयतन से क्यों लगता है।`,
          textEn: `Cuboid box ${l}×${b}×${h} cm. Paper to wrap it and its volume.`,
          solutionHi: `कुल पृष्ठ = 2(${l * b} + ${b * h} + ${h * l}) = ${tsa} सेमी²। आयतन = ${l * b * h} सेमी³।` }; },
      (r) => { const a = pick(r, [5, 6, 8, 10]);
        return { topicId, answer: `${a * a * a} सेमी³, कुल पृष्ठ ${6 * a * a} सेमी², दोगुनी भुजा पर आयतन 8 गुना, पृष्ठ 4 गुना`,
          figure: { kind: "cube", labels: [`${a} सेमी`, `${a} सेमी`, `${a} सेमी`] },
          textHi: `आकृति में ${a} सेमी भुजा वाला घन दिखाया गया है। घन का आयतन और कुल पृष्ठ क्षेत्रफल दोनों निकालिए। घन की भुजा दोगुनी कर दी जाए तो आयतन और कुल पृष्ठ क्षेत्रफल कितने-कितने गुना हो जाएँगे, कारण के साथ निकालिए और बताइए कि दोनों के गुना अलग-अलग क्यों आते हैं।`,
          textEn: `Cube side ${a} cm. Volume, surface area, doubling effect.`,
          solutionHi: `आयतन = ${a}³ = ${a * a * a} सेमी³, कुल पृष्ठ = 6 × ${a}² = ${6 * a * a} सेमी²।` }; },
    ],
    cube: [
      (r) => { const a = pick(r, [4, 5, 6, 8, 10]);
        return { topicId, answer: `${6 * a * a} सेमी²`,
          figure: { kind: "cube", labels: [`${a} सेमी`, `${a} सेमी`, `${a} सेमी`] },
          textHi: `आकृति में ${a} सेमी भुजा वाला घन दिखाया गया है। इसका कुल पृष्ठ क्षेत्रफल निकालिए। सूत्र में 6 से गुणा क्यों किया जाता है — घन के ?`,
          textEn: `Cube side ${a} cm. Total surface area?`,
          solutionHi: `कुल पृष्ठ = 6 × ${a}² = ${6 * a * a} सेमी²। घन के 6 फलक होते हैं।` }; },
    ],
    angle: [
      (r) => { const a = ri(r, 30, 80);
        return { topicId, answer: `${a}°`,
          figure: { kind: "parallel-lines", labels: [`${a}°`, "?", ""] },
          textHi: `आकृति में दो समांतर रेखाओं को एक तिर्यक रेखा काट रही है और एक संगत कोण ${a}° दिया गया है। दूसरा संगत कोण कितना होगा? संगत कोण बराबर क्यों होते हैं?`,
          textEn: `Parallel lines, corresponding angle ${a}°. Other angle?`,
          solutionHi: `संगत कोण बराबर होते हैं, दूसरा कोण भी ${a}° होगा।` }; },
      (r) => { const a = ri(r, 40, 130);
        return { topicId, answer: `${180 - a}°`,
          textHi: `दो कोण संपूरक हैं और उनमें से एक कोण ${a}° है। दूसरा कोण कितना होगा? संपूरक और पूरक कोण में क्या अंतर है, दोनों के योग लिखकर ?`,
          textEn: `Supplementary angles, one ${a}°. Other?`,
          solutionHi: `दूसरा कोण = 180 − ${a} = ${180 - a}°। पूरक कोणों का योग 90° होता है।` }; },
    ],
    coord: [
      (r) => { const x = ri(r, 2, 6), y = ri(r, 2, 7);
        return { topicId, answer: `(${x}, ${y})`,
          figure: { kind: "graph", labels: ["y", "x", `(${x},${y})`], values: [0, 0, x, y] },
          textHi: `आकृति के ग्राफ़ में एक बिंदु दिखाया गया है जो मूल बिंदु से ${x} इकाई दाईं ओर और ${y} इकाई ऊपर है। उस बिंदु के निर्देशांक लिखिए। निर्देशांक में पहले x और फिर y क्यों लिखा जाता है?`,
          textEn: `Point ${x} right and ${y} up from origin. Coordinates?`,
          solutionHi: `निर्देशांक (${x}, ${y}) हैं।` }; },
    ],
    graph: [
      (r) => { const vals = [ri(r, 3, 8), ri(r, 5, 11), ri(r, 4, 9), ri(r, 6, 12)];
        const mean = round2(vals.reduce((x, y) => x + y, 0) / 4);
        return { topicId, answer: `${mean}, सबसे ज़्यादा ${Math.max(...vals)}`,
          figure: { kind: "bar-graph", labels: ["सोम", "मंगल", "बुध", "गुरु"], values: vals },
          textHi: `आकृति के दंड ग्राफ़ में चार दिनों की बिक्री दिखाई गई है — ${vals.join(", ")}। चारों दिनों की औसत बिक्री निकालिए और बताइए कि सबसे ज़्यादा बिक्री किस दिन हुई।`,
          textEn: `Bar graph values ${vals.join(", ")}. Mean and maximum.`,
          solutionHi: `औसत = (${vals.join(" + ")})/4 = ${mean}। सबसे ज़्यादा ${Math.max(...vals)} है।` }; },
    ],
    data: [
      (r) => { const vals = [ri(r, 8, 15), ri(r, 10, 18), ri(r, 12, 20), ri(r, 14, 22)];
        const mean = round2(vals.reduce((x, y) => x + y, 0) / 4);
        return { topicId, answer: `${mean}, औसत से ऊपर: ${vals.filter((v) => v > mean).join(", ") || "कोई नहीं"}`,
          figure: { kind: "bar-graph", labels: ["A", "B", "C", "D"], values: vals },
          textHi: `आकृति के दंड ग्राफ़ में चार विद्यार्थियों के अंक दिखाए गए हैं — ${vals.join(", ")}। चारों का औसत अंक निकालिए। औसत से ऊपर अंक किस-किस के हैं, यह भी निकालिए।`,
          textEn: `Bar graph marks ${vals.join(", ")}. Mean.`,
          solutionHi: `औसत = (${vals.join(" + ")})/4 = ${mean}।` }; },
    ],
    symmetry: [
      (r) => { const s = ri(r, 6, 14) * m;
        return { topicId, answer: `4, परिमाप ${4 * s} सेमी`,
          figure: { kind: "square", labels: ["A", "B", "C", "D", `${s} सेमी`, ""] },
          textHi: `आकृति में ${s} सेमी भुजा वाला वर्ग दिखाया गया है। वर्ग में कुल कितनी सममिति रेखाएँ होती हैं? वे कहाँ-कहाँ से जाती हैं, शब्दों में बताइए और वर्ग का परिमाप भी निकालिए।`,
          textEn: `Square side ${s} cm. Lines of symmetry and perimeter.`,
          solutionHi: `4 सममिति रेखाएँ — दोनों विकर्ण और भुजाओं के मध्य बिंदुओं को जोड़ने वाली दो रेखाएँ। परिमाप = ${4 * s} सेमी।` }; },
    ],
  };
  if (geo[skill]) {
    // Topic-bandish: solid pool chapter ki aakriti se bandha rahe.
    if (skill === "solid") {
      const allowed = allowedSolids(chapterName, subName);
      if (allowed) return geo.solid.filter((t) => {
        const kind = t(rngProbe, 3).figure?.kind;
        return !!kind && allowed.includes(kind as SolidKind);
      });
    }
    return geo[skill];
  }
  const lengthy: Record<string, MixTemplate[]> = {
    // Patterns ka lengthy sawal (Batch B point 13) — symmetry
    // wala figure sawal Patterns me kabhi nahi ghusega.
    pattern: [(r) => { const start = ri(r, 3, 9), step = ri(r, 2, 6), n = ri(r, 7, 12);
      const nth = start + (n - 1) * step;
      const seq = [0, 1, 2, 3].map((i) => start + i * step).join(", ");
      return { topicId, answer: `${nth}`,
        textHi: `एक बगीचे में फूलों की क्यारियाँ pattern में लगाई गई हैं। पहली क्यारी में ${start} फूल, दूसरी में ${start + step}, तीसरी में ${start + 2 * step} और चौथी में ${start + 3 * step} फूल हैं, यानी क्रम ${seq}, … चल रहा है। इसी pattern से ${n}वीं क्यारी में कितने फूल होंगे? पहले यह निकालिए कि हर क्यारी में कितने फूल बढ़ रहे हैं, फिर ${n}वीं क्यारी तक की बढ़त जोड़कर उत्तर निकालिए और बताइए कि pattern का नियम शब्दों में क्या है।`,
        textEn: `Flower beds follow the pattern ${seq}, … How many flowers will bed ${n} have?`,
        solutionHi: `हर क्यारी में ${step} फूल बढ़ते हैं। ${n}वीं क्यारी = ${start} + ${n - 1} × ${step} = ${nth} फूल।` }; }],
    frac: [(r) => { const den = pick(r, [4, 5, 8]), num = ri(r, 1, den - 1), whole = den * ri(r, 6, 15) * m;
      return { topicId, answer: `खर्च ${whole * num / den} रुपये, बचत ${whole - whole * num / den} रुपये`,
        textHi: `${pick(r, NAMES)} के पास ${whole} रुपये थे। उसने अपने रुपयों का ${num}/${den} भाग किताबों पर खर्च किया और बचे हुए रुपये बचत में रख दिए। किताबों पर कितने रुपये खर्च हुए और बचत में कितने रुपये गए, दोनों निकालिए। पहले एक भाग निकालकर फिर ${num} भाग लेने का तरीका भी निकालिए।`,
        textEn: `Rs ${whole}, spent ${num}/${den} on books. Spent and saved?`,
        solutionHi: `खर्च = ${whole * num / den} रुपये, बचत = ${whole - whole * num / den} रुपये।` }; }],
    percent: [(r) => { const price = pick(r, [400, 500, 800, 1000]) * m, off = pick(r, [10, 20, 25]);
      return { topicId, answer: `₹${price - price * off / 100}, छूट ₹${price * off / 100}`,
        textHi: `एक दुकान पर ₹${price} की जैकेट पर ${off}% की छूट मिल रही है। छूट के बाद जैकेट कितने रुपये में मिलेगी? छूट की रकम अलग से निकालकर दिखाइए और बताइए कि प्रतिशत का मतलब हर 100 पर कितना होता है।`,
        textEn: `Jacket ₹${price} with ${off}% discount. Final price?`,
        solutionHi: `छूट = ₹${price * off / 100}, दाम = ₹${price - price * off / 100}।` }; }],
    interest: [(r) => { const p = pick(r, [2000, 5000, 10000]) * m, rate = pick(r, [5, 8, 10]), yrs = ri(r, 2, 4);
      const si = p * rate * yrs / 100;
      return { topicId, answer: `₹${p + si}, ब्याज ₹${si}`,
        textHi: `${pick(r, NAMES)} ने बैंक में ₹${p} जमा किए, जिस पर ${rate}% वार्षिक साधारण ब्याज मिलता है। ${yrs} साल बाद उसे कुल कितनी रकम मिलेगी? ब्याज अलग से निकालकर दिखाइए और बताइए कि साधारण ब्याज में हर साल ब्याज एक जैसा क्यों रहता है।`,
        textEn: `₹${p} at ${rate}% simple interest for ${yrs} years. Total?`,
        solutionHi: `ब्याज = ₹${si}, कुल = ₹${p + si}।` }; }],
    ratio: [(r) => { const a = ri(r, 2, 5), b = ri(r, 3, 7), unit = ri(r, 50, 150) * m, total = (a + b) * unit;
      return { topicId, answer: `₹${a * unit} और ₹${b * unit}`,
        textHi: `₹${total} दो दोस्तों में ${a} : ${b} के अनुपात में बाँटने हैं। हर दोस्त को कितने रुपये मिलेंगे? अनुपात के कुल भाग निकालकर एक भाग की रकम पहले निकालिए, फिर दोनों के हिस्से लिखिए और जोड़कर जाँचिए।`,
        textEn: `₹${total} in ratio ${a}:${b}. Each share?`,
        solutionHi: `एक भाग = ₹${unit}, हिस्से ₹${a * unit} और ₹${b * unit}।` }; }],
    algebra: [(r) => { const x = ri(r, 4, 12) * m, a = ri(r, 2, 6), b = ri(r, 3, 15);
      return { topicId, answer: String(x),
        textHi: `एक संख्या को ${a} से गुणा करके उसमें ${b} जोड़ने पर ${a * x + b} मिलता है। वह संख्या कितनी है? संख्या को x मानकर समीकरण बनाइए, हल कीजिए और उत्तर को समीकरण में रखकर जाँचिए।`,
        textEn: `Number times ${a} plus ${b} equals ${a * x + b}. Find it.`,
        solutionHi: `${a}x + ${b} = ${a * x + b} ⇒ x = ${x}।` }; }],
    equation: [(r) => { const x = ri(r, 5, 15) * m, a = ri(r, 2, 5), b = ri(r, 4, 20);
      return { topicId, answer: String(x),
        textHi: `${pick(r, NAMES)} की उम्र के ${a} गुने में ${b} जोड़ने पर ${a * x + b} आता है। उसकी उम्र कितनी है? समीकरण बनाकर हल कीजिए और बताइए कि समीकरण के दोनों ओर एक जैसा काम क्यों किया जाता है।`,
        textEn: `${a} times age plus ${b} equals ${a * x + b}. Age?`,
        solutionHi: `${a}x + ${b} = ${a * x + b} ⇒ x = ${x} साल।` }; }],
    measure: [(r) => { const km = ri(r, 2, 9) * m, met = ri(r, 200, 800);
      return { topicId, answer: `${km * 1000 + met} मीटर`,
        textHi: `एक विद्यार्थी के घर से स्कूल ${km} किलोमीटर ${met} मीटर दूर है। यह दूरी केवल मीटर में कितनी होगी? किलोमीटर को मीटर में बदलने का नियम लिखिए और बताइए कि 1 किलोमीटर में 1000 मीटर ही क्यों होते हैं, 100 क्यों नहीं।`,
        textEn: `Distance ${km} km ${met} m in metres.`,
        solutionHi: `${km} × 1000 + ${met} = ${km * 1000 + met} मीटर।` }; }],
    prob: [(r) => { const red = ri(r, 2, 7), blue = ri(r, 2, 7), total = red + blue, g = gcd(red, total);
      return { topicId, answer: `${red / g}/${total / g}`,
        textHi: `एक थैली में ${red} लाल और ${blue} नीली गेंदें हैं। बिना देखे एक गेंद निकाली जाए तो लाल गेंद आने की प्रायिकता कितनी है? अनुकूल और कुल परिणाम अलग-अलग लिखकर दिखाइए और बताइए कि प्रायिकता 1 से बड़ी क्यों नहीं हो सकती।`,
        textEn: `${red} red, ${blue} blue balls. P(red)?`,
        solutionHi: `प्रायिकता = ${red}/${total} = ${red / g}/${total / g}।` }; }],
  };
  if (lengthy[skill]) return lengthy[skill];
  return [
    (r) => { const rows = ri(r, 6, 12) * m, per = ri(r, 8, 20), extra = ri(r, 3, 15);
      return { topicId, answer: `${rows * per + extra}`,
        textHi: `एक हॉल में कुर्सियों की ${rows} पंक्तियाँ हैं और हर पंक्ति में ${per} कुर्सियाँ रखी हैं। हॉल के एक कोने में ${extra} कुर्सियाँ और रखी हैं। हॉल में कुल कितनी कुर्सियाँ हैं? पहले गुणा करके पंक्तियों वाली कुर्सियाँ निकालिए, फिर कोने वाली जोड़िए, और बताइए कि पहले गुणा क्यों किया, जोड़ क्यों नहीं।`,
        textEn: `${rows} rows of ${per} chairs plus ${extra}. Total?`,
        solutionHi: `${rows} × ${per} + ${extra} = ${rows * per + extra} कुर्सियाँ।` }; },
    (r) => { const each = ri(r, 20, 60) * m, groups = ri(r, 4, 9);
      return { topicId, answer: `${each * groups}`,
        textHi: `${pick(r, NAMES)} हर दिन ${each} रुपये बचाता है। वह ${groups} दिनों तक रोज़ इतनी ही बचत करता है। ${groups} दिनों में उसकी कुल बचत कितनी होगी? बार-बार जोड़ने की जगह गुणा क्यों आसान है, यह भी ? और अपने उत्तर की जाँच का तरीका लिखिए।`,
        textEn: `Saving ₹${each} daily for ${groups} days. Total?`,
        solutionHi: `कुल बचत = ${each} × ${groups} = ₹${each * groups}।` }; },
  ];
}

// Class 3-9 geometry me figure pattern aur — ek DPP me kuch figure
// pakke aayein, pattern repeat bhi na ho.
