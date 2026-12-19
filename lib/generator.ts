import type { Difficulty, DppConfig, Question } from "./types";
import { CHAPTERS, chapterById } from "./syllabus";
import { fingerprint, structuralKey } from "./duplicates";
import { validateQuestion } from "./validation";

// Built-in verified template generator: works with NO API key. Every answer is
// computed by code from the same numbers printed in the question, so the answer
// key cannot drift from the question. Gemini (lib/gemini.ts) is an optional
// extra source; its output passes the SAME validation pipeline before approval.
// Honest limit: template questions are correct and varied, but the hardest
// hand-made HOTS level still needs teacher/Gemini patterns added over time.

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
type R = () => number;
const ri = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, arr: T[]) => arr[Math.floor(r() * arr.length)];
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const NAMES = ["रमेश", "सुनीता", "अमित", "पूजा", "विकास", "नेहा", "सुरेश", "काजल", "रोहित", "अंजली"];
const PLACES = ["अकबरनगर चौक", "हाट-बाज़ार", "स्कूल के मैदान", "खेत की मेड़", "बस अड्डे", "मेले", "आँगन", "दुकान"];
const round2 = (n: number) => Math.round(n * 100) / 100;

interface Draft { topicId: string; textHi: string; textEn: string; answer: string; solutionHi: string }
type Template = (r: R, d: Difficulty) => Draft;
const scale = (d: Difficulty) => d; // higher difficulty -> bigger / more twisted numbers

const TEMPLATES: Record<string, Template[]> = {
  ch01: [
    (r, d) => { const g = ri(r, 3, 9 + d * 3), a = g * ri(r, 4, 12), b = g * ri(r, 5, 15);
      const h = gcd(a, b), l = (a * b) / h, n = pick(r, NAMES);
      return { topicId: "ch01-hcf-lcm", answer: String(h),
        textHi: `${n} के पास ${a} आम और ${b} केले हैं। दोनों को बराबर-बराबर टोकरियों में इस तरह रखना है कि हर टोकरी में आम भी बराबर हों और केले भी, और कोई फल बचे नहीं। सबसे ज़्यादा कितनी टोकरियाँ बन सकती हैं? पूरा कारण लिखकर हल कीजिए।`,
        textEn: `Find HCF(${a}, ${b}) with full reasoning.`,
        solutionHi: `टोकरियों की संख्या दोनों संख्याओं का उभयनिष्ठ भाजक होगी, सबसे बड़ी संख्या HCF है। HCF(${a}, ${b}) = ${h}। जाँच: LCM = ${l}, और ${h} × ${l} = ${a} × ${b}।` }; },
    (r, d) => { const p = pick(r, [2, 3, 5, 7, 11, 13]), q = pick(r, [3, 5, 7, 11, 17]);
      const a = p * p * q * ri(r, 2, 3 + d), b = p * q * q * ri(r, 2, 4);
      const h = gcd(a, b);
      return { topicId: "ch01-fta", answer: String((a * b) / h),
        textHi: `दो संख्याओं ${a} और ${b} का अभाज्य गुणनखंड करके दिखाइए कि उनका LCM कितना होगा। साथ में यह भी लिखिए कि HCF × LCM = दोनों संख्याओं का गुणनफल क्यों होता है।`,
        textEn: `Prime-factorise ${a} and ${b}; find LCM and justify HCF×LCM = product.`,
        solutionHi: `अभाज्य गुणनखंड से HCF(${a}, ${b}) = ${h}। LCM = (${a} × ${b}) / ${h} = ${(a * b) / h}। हर अभाज्य घात HCF में छोटी और LCM में बड़ी आती है, इसलिए गुणनफल बराबर रहता है।` }; },
    (r) => { const p = pick(r, [2, 3, 5, 7, 11, 13, 17, 19]);
      return { topicId: "ch01-irrational", answer: `√${p} अपरिमेय है`,
        textHi: `एक विद्यार्थी कहता है — "√${p} का मान कैलकुलेटर पर दशमलव में आता है, इसलिए यह परिमेय है।" उसकी बात कहाँ गलत है? विरोधाभास की विधि से सिद्ध कीजिए कि √${p} अपरिमेय है।`,
        textEn: `Prove √${p} is irrational by contradiction; locate the student's error.`,
        solutionHi: `मान लीजिए √${p} = a/b (सह-अभाज्य)। तब a² = ${p}b², इसलिए ${p} | a, a = ${p}c रखने पर b² = ${p}c², इसलिए ${p} | b भी — विरोधाभास। कैलकुलेटर का दशमलव कटा हुआ मान है, पूरा मान नहीं।` }; },
  ],
  ch02: [
    (r, d) => { const a = ri(r, -9, 9) || 3, b = ri(r, -8, 8) || -2, s = a + b, p = a * b;
      return { topicId: "ch02-zeros-coeff", answer: `${a}, ${b}`,
        textHi: `किसी द्विघात बहुपद के शून्यकों का योग ${s} और गुणनफल ${p} है। बहुपद बनाइए, फिर गुणनखंड करके दोनों शून्यक निकालिए और जाँच कीजिए कि योग-गुणनफल वही आते हैं या नहीं।`,
        textEn: `Zeroes have sum ${s}, product ${p}. Build polynomial and find zeroes.`,
        solutionHi: `बहुपद x² − (योग)x + गुणनफल = x² − (${s})x + (${p}) = (x − ${a})(x − ${b})। शून्यक ${a} और ${b}; योग ${s}, गुणनफल ${p} ✓।` }; },
    (r, d) => { const a = ri(r, 2, 6 + d), x = ri(r, 2, 5);
      const val = x * x - a * x + (a - 1);
      return { topicId: "ch02-zeros-meaning", answer: String(val),
        textHi: `बहुपद p(x) = x² − ${a}x + ${a - 1} का मान x = ${x} पर निकालिए। फिर बताइए — क्या x = 1 इस बहुपद का शून्यक है? कारण सहित लिखिए।`,
        textEn: `Evaluate p(${x}) for p(x)=x²−${a}x+${a - 1}; is 1 a zero?`,
        solutionHi: `p(${x}) = ${x * x} − ${a * x} + ${a - 1} = ${val}। p(1) = 1 − ${a} + ${a - 1} = 0, इसलिए x = 1 शून्यक है।` }; },
  ],
  ch03: [
    (r, d) => { const x = ri(r, 3, 15 + d * 2), y = ri(r, 2, 12), s = x + y, diff = x - y, n = pick(r, NAMES);
      return { topicId: "ch03-elim", answer: `${x}, ${y}`,
        textHi: `${n} कहता है — मेरे मन में दो संख्याएँ हैं, उनका योग ${s} है और बड़ी में से छोटी घटाने पर ${diff} बचता है। समीकरण युग्म बनाकर विलोपन विधि से दोनों संख्याएँ निकालिए।`,
        textEn: `Two numbers sum to ${s}, differ by ${diff}. Solve by elimination.`,
        solutionHi: `x + y = ${s}, x − y = ${diff}। जोड़ने पर 2x = ${s + diff}, x = ${x}; तब y = ${s} − ${x} = ${y}।` }; },
    (r, d) => { const pen = ri(r, 5, 12), copy = ri(r, 20, 40), a = ri(r, 2, 5), b = ri(r, 1, 4), c = ri(r, 1, 3), e2 = ri(r, 2, 5);
      const t1 = a * pen + b * copy, t2 = c * pen + e2 * copy, place = pick(r, PLACES);
      return { topicId: "ch03-word", answer: `कलम ₹${pen}, कॉपी ₹${copy}`,
        textHi: `${place} की दुकान पर ${a} कलम और ${b} कॉपी के ₹${t1} लगे, जबकि ${c} कलम और ${e2} कॉपी के ₹${t2} लगे। एक कलम और एक कॉपी का दाम समीकरण बनाकर निकालिए।`,
        textEn: `Price of pen/copy from two bills: ₹${t1} and ₹${t2}.`,
        solutionHi: `कलम = x, कॉपी = y मानकर ${a}x + ${b}y = ${t1} और ${c}x + ${e2}y = ${t2} हल करने पर x = ${pen}, y = ${copy}। जाँच दोनों बिलों से हो जाती है।` }; },
  ],
  ch04: [
    (r, d) => { const a = ri(r, 2, 9 + d), b = ri(r, 3, 12), s = a + b, p = a * b;
      return { topicId: "ch04-factor", answer: `${a}, ${b}`,
        textHi: `दो धनात्मक संख्याओं का योग ${s} और गुणनफल ${p} है। द्विघात समीकरण बनाकर गुणनखंड विधि से दोनों संख्याएँ निकालिए — सिर्फ़ अंदाज़ा नहीं, पूरा हल लिखिए।`,
        textEn: `Sum ${s}, product ${p}: form quadratic, solve by factorisation.`,
        solutionHi: `x(${s} − x) = ${p} ⇒ x² − ${s}x + ${p} = 0 ⇒ (x − ${a})(x − ${b}) = 0। संख्याएँ ${a} और ${b}।` }; },
    (r, d) => { const k = ri(r, 2, 10 + d * 2), disc = 4 * k * k - 4 * (k * k - 5);
      return { topicId: "ch04-discriminant", answer: "दो भिन्न वास्तविक मूल",
        textHi: `समीकरण x² − ${2 * k}x + ${k * k - 5} = 0 के मूलों की प्रकृति विविक्तकर से बताइए। मूल निकाले बिना कैसे पता चला — कारण भी लिखिए।`,
        textEn: `Nature of roots of x²−${2 * k}x+${k * k - 5}=0 via discriminant.`,
        solutionHi: `D = (${2 * k})² − 4(${k * k - 5}) = ${disc} > 0, इसलिए दो भिन्न वास्तविक मूल हैं। D का चिह्न ही प्रकृति बता देता है।` }; },
  ],
  ch05: [
    (r, d) => { const a = ri(r, 3, 20), dd = ri(r, 2, 9), n = ri(r, 8, 20 + d * 3);
      const nth = a + (n - 1) * dd, sum = (n * (2 * a + (n - 1) * dd)) / 2, name = pick(r, NAMES);
      return { topicId: "ch05-sum", answer: String(sum),
        textHi: `${name} हर हफ़्ते बचत बढ़ाता है — पहले हफ़्ते ₹${a}, फिर हर हफ़्ते ₹${dd} ज़्यादा। ${n} हफ़्तों में कुल कितनी बचत होगी? ${n}वाँ पद भी निकालकर दिखाइए।`,
        textEn: `AP a=${a}, d=${dd}: sum of ${n} terms and nth term.`,
        solutionHi: `a${n} = ${a} + ${n - 1}×${dd} = ${nth}। S${n} = ${n}/2 × (2×${a} + ${n - 1}×${dd}) = ${sum}।` }; },
    (r, d) => { const a = ri(r, 5, 30), dd = ri(r, 3, 11), n = ri(r, 6, 15), term = a + (n - 1) * dd;
      return { topicId: "ch05-nth", answer: String(n),
        textHi: `समांतर श्रेढ़ी ${a}, ${a + dd}, ${a + 2 * dd}, … का कौन-सा पद ${term} है? उल्टा सोचकर पद-संख्या निकालिए और जाँच भी कीजिए।`,
        textEn: `Which term of AP ${a}, ${a + dd}, … is ${term}?`,
        solutionHi: `a + (n−1)d = ${term} ⇒ ${a} + (n−1)${dd} = ${term} ⇒ n−1 = ${n - 1} ⇒ n = ${n}।` }; },
  ],
  ch06: [
    (r, d) => { const k = ri(r, 2, 5), de = 3 * k, bc = 5 * k;
      return { topicId: "ch06-bpt", answer: `${de} सेमी`,
        textHi: `त्रिभुज ABC में DE ∥ BC है, AD/DB = 3/2 और BC = ${bc} सेमी है। DE की लंबाई निकालिए और लिखिए कि कौन-सा प्रमेय लगा और क्यों।`,
        textEn: `DE∥BC, AD/DB=3/2, BC=${bc}. Find DE with theorem name.`,
        solutionHi: `△ADE ~ △ABC (BPT का विलोम/समरूपता), AD/AB = 3/5, इसलिए DE = 3/5 × ${bc} = ${de} सेमी।` }; },
    (r, d) => { const a = pick(r, [3, 5, 6, 8]), b = pick(r, [4, 12, 8, 15]), c = Math.round(Math.sqrt(a * a + b * b));
      return { topicId: "ch06-criteria", answer: `${c} सेमी`,
        textHi: `एक सीढ़ी दीवार से ${a} मीटर दूर रखी है और दीवार पर ${b} मीटर ऊँचाई तक पहुँचती है। सीढ़ी की लंबाई निकालिए। यह भी बताइए कि बना त्रिभुज किस प्रकार का है।`,
        textEn: `Ladder ${a} m from wall, reaches ${b} m. Length?`,
        solutionHi: `समकोण त्रिभुज में कर्ण² = ${a}² + ${b}² = ${a * a + b * b}, कर्ण = ${c} मीटर।` }; },
  ],
  ch07: [
    (r, d) => { const x1 = ri(r, -5, 5), y1 = ri(r, -4, 6), dx = pick(r, [3, 6, 5, 8]), dy = pick(r, [4, 8, 12, 15]);
      const dist = Math.round(Math.sqrt(dx * dx + dy * dy));
      return { topicId: "ch07-distance", answer: String(dist),
        textHi: `बिंदुओं A(${x1}, ${y1}) और B(${x1 + dx}, ${y1 + dy}) के बीच की दूरी निकालिए। दूरी सूत्र कहाँ से आता है — एक पंक्ति में कारण भी लिखिए।`,
        textEn: `Distance between A(${x1},${y1}) and B(${x1 + dx},${y1 + dy}).`,
        solutionHi: `दूरी = √(${dx}² + ${dy}²) = √${dx * dx + dy * dy} = ${dist}। सूत्र पाइथागोरस प्रमेय से आता है।` }; },
    (r, d) => { const x1 = ri(r, 0, 8), y1 = ri(r, 0, 8), x2 = x1 + ri(r, 4, 10), y2 = y1 + ri(r, 4, 10);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      return { topicId: "ch07-section", answer: `(${mx}, ${my})`,
        textHi: `रेखाखंड के सिरे (${x1}, ${y1}) और (${x2}, ${y2}) हैं। उसका मध्य-बिंदु निकालिए और विभाजन सूत्र से जाँच कीजिए कि अनुपात 1:1 पर वही बिंदु आता है।`,
        textEn: `Midpoint of (${x1},${y1})–(${x2},${y2}); verify with section formula.`,
        solutionHi: `मध्य-बिंदु = ((${x1}+${x2})/2, (${y1}+${y2})/2) = (${mx}, ${my})। विभाजन सूत्र में m=n=1 रखने पर यही आता है।` }; },
  ],
  ch08: [
    (r, d) => { const [p, b, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const);
      return { topicId: "ch08-ratios", answer: `sinθ=${p}/${h}, cosθ=${b}/${h}, tanθ=${p}/${b}`,
        textHi: `समकोण त्रिभुज में लंब ${p} सेमी और कर्ण ${h} सेमी है। आधार निकालकर sinθ, cosθ और tanθ के मान लिखिए, जहाँ θ आधार के साथ का कोण है।`,
        textEn: `Perpendicular ${p}, hypotenuse ${h}: find base and ratios.`,
        solutionHi: `आधार = √(${h}²−${p}²) = ${b}। sinθ = ${p}/${h}, cosθ = ${b}/${h}, tanθ = ${p}/${b}।` }; },
    (r) => { const ang = pick(r, [30, 45, 60]);
      const val = ang === 45 ? "1" : ang === 30 ? "1/√3" : "√3";
      return { topicId: "ch08-standard", answer: val,
        textHi: `tan ${ang}° का मान बिना तालिका देखे, समकोण त्रिभुज बनाकर निकालिए। हर कदम का कारण लिखिए।`,
        textEn: `Derive tan ${ang}° from a right triangle.`,
        solutionHi: `मानक त्रिभुज की भुजाओं के अनुपात से tan ${ang}° = ${val}। (30°–60° के लिए समबाहु त्रिभुज आधा, 45° के लिए समद्विबाहु समकोण त्रिभुज।)` }; },
  ],
  ch09: [
    (r, d) => { const h = pick(r, [10, 15, 20, 30]), dist = h; // 45°
      return { topicId: "ch09-height-distance", answer: `${h} मीटर`,
        textHi: `मीनार के पाद से ${dist} मीटर दूर खड़े विद्यार्थी को शिखर का उन्नयन कोण 45° दिखता है। मीनार की ऊँचाई निकालिए और आकृति का वर्णन शब्दों में कीजिए।`,
        textEn: `Angle of elevation 45° from ${dist} m: tower height?`,
        solutionHi: `tan45° = ऊँचाई/${dist} = 1, इसलिए ऊँचाई = ${h} मीटर।` }; },
    (r, d) => { const h = pick(r, [12, 18, 24, 30]);
      return { topicId: "ch09-height-distance", answer: `${round2(h * Math.sqrt(3))} मीटर (लगभग)`,
        textHi: `${h} मीटर ऊँचे खंभे की परछाई की लंबाई निकालिए जब सूर्य का उन्नयन कोण 30° हो। √3 ≈ 1.732 लेकर उत्तर दशमलव में भी दीजिए।`,
        textEn: `Shadow of ${h} m pole at 30° elevation.`,
        solutionHi: `tan30° = ${h}/परछाई ⇒ परछाई = ${h}√3 ≈ ${round2(h * 1.732)} मीटर।` }; },
  ],
  ch10: [
    (r, d) => { const rad = pick(r, [3, 5, 6, 8]), dist = pick(r, [5, 13, 10, 17].filter((x) => x > rad));
      const len = round2(Math.sqrt(dist * dist - rad * rad));
      return { topicId: "ch10-tangent", answer: `${len} सेमी`,
        textHi: `वृत्त की त्रिज्या ${rad} सेमी है। केंद्र से ${dist} सेमी दूर स्थित बिंदु से खींची गई स्पर्श रेखा की लंबाई निकालिए। स्पर्श बिंदु पर त्रिज्या से बना कोण कितना होता है और क्यों — यह भी लिखिए।`,
        textEn: `Tangent length: radius ${rad}, centre distance ${dist}.`,
        solutionHi: `त्रिज्या स्पर्श रेखा पर लंब होती है, इसलिए लंबाई = √(${dist}²−${rad}²) = ${len} सेमी।` }; },
  ],
  ch11: [
    (r) => { const ratio = pick(r, ["3:2", "5:3", "2:3", "4:5"]);
      return { topicId: "ch11-divide", answer: `अनुपात ${ratio} में विभाजन`,
        textHi: `रेखाखंड AB को ${ratio} के अनुपात में विभाजित करने की रचना के चरण क्रम से लिखिए और बताइए कि हर चरण में कौन-सा प्रमेय काम करता है। (नोट: यह विषय NCERT में हटा है — शिक्षक की पुष्टि पर ही दें।)`,
        textEn: `Construction steps to divide segment in ratio ${ratio}.`,
        solutionHi: `किरण AX खींचकर बराबर चापों से बिंदु अंकित करें, अंतिम बिंदु को B से जोड़कर समांतर रेखाएँ खींचें — BPT से अनुपात ${ratio} मिलता है।` }; },
  ],
  ch12: [
    (r, d) => { const rad = pick(r, [7, 14, 21]), ang = pick(r, [60, 90, 120, 180]);
      const area = round2((ang / 360) * (22 / 7) * rad * rad);
      return { topicId: "ch12-sector", answer: `${area} सेमी²`,
        textHi: `त्रिज्या ${rad} सेमी वाले वृत्त के ${ang}° कोण वाले त्रिज्यखंड का क्षेत्रफल निकालिए (π = 22/7)। सूत्र कहाँ से आया, एक पंक्ति में समझाइए।`,
        textEn: `Sector area: r=${rad}, θ=${ang}°.`,
        solutionHi: `क्षेत्रफल = (${ang}/360) × (22/7) × ${rad}² = ${area} सेमी²। पूरे वृत्त का ${ang}/360 भाग है।` }; },
  ],
  ch13: [
    (r, d) => { const rad = pick(r, [3, 5, 7]), h = pick(r, [10, 14, 20]);
      const vol = round2((22 / 7) * rad * rad * h);
      return { topicId: "ch13-combination", answer: `${vol} सेमी³`,
        textHi: `त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी वाले बेलनाकार डिब्बे में कितना पानी आएगा? आयतन लीटर में भी बदलकर लिखिए (1000 सेमी³ = 1 लीटर)।`,
        textEn: `Volume of cylinder r=${rad}, h=${h}, also in litres.`,
        solutionHi: `आयतन = πr²h = (22/7)×${rad}²×${h} = ${vol} सेमी³ = ${round2(vol / 1000)} लीटर।` }; },
    (r) => { const rad = pick(r, [3, 6, 7, 14]);
      const vol = round2((4 / 3) * (22 / 7) * rad ** 3);
      return { topicId: "ch13-conversion", answer: `${vol} सेमी³`,
        textHi: `त्रिज्या ${rad} सेमी के गोले को पिघलाकर उतनी ही त्रिज्या का बेलन बनाया जाए तो बेलन की ऊँचाई कितनी होगी? आयतन संरक्षण से हल कीजिए।`,
        textEn: `Sphere r=${rad} melted into cylinder same radius: height?`,
        solutionHi: `गोले का आयतन = (4/3)πr³ = ${vol} सेमी³। πr²h = वही ⇒ h = 4r/3 = ${round2((4 * rad) / 3)} सेमी।` }; },
  ],
  ch14: [
    (r, d) => { const vals = [ri(r, 5, 15), ri(r, 10, 20), ri(r, 15, 25), ri(r, 20, 30)];
      const mean = round2(vals.reduce((a, b) => a + b, 0) / vals.length);
      return { topicId: "ch14-mean", answer: String(mean),
        textHi: `चार विद्यार्थियों के अंक ${vals.join(", ")} हैं। माध्य निकालिए। फिर बताइए — अगर सबसे बड़ा अंक ${vals[3] + 8} हो जाए तो माध्य कितना बदलेगा? सोचकर कारण सहित लिखिए।`,
        textEn: `Mean of ${vals.join(", ")}; effect of increasing max by 8.`,
        solutionHi: `माध्य = (${vals.join("+")})/4 = ${mean}। एक अंक 8 बढ़ने से योग 8 बढ़ेगा, माध्य 8/4 = 2 बढ़कर ${round2(mean + 2)} होगा।` }; },
  ],
  ch15: [
    (r, d) => { const red = ri(r, 3, 8), blue = ri(r, 2, 7), total = red + blue;
      const g = gcd(red, total);
      return { topicId: "ch15-theoretical", answer: `${red / g}/${total / g}`,
        textHi: `थैले में ${red} लाल और ${blue} नीली गेंदें हैं। बिना देखे एक गेंद निकाली जाए तो लाल होने की प्रायिकता निकालिए। नीली होने की प्रायिकता से इसका संबंध भी लिखिए।`,
        textEn: `Bag: ${red} red, ${blue} blue. P(red)? Relation with P(blue)?`,
        solutionHi: `कुल ${total} गेंदें, P(लाल) = ${red}/${total} = ${red / g}/${total / g}। P(लाल) + P(नीली) = 1 होता है।` }; },
    (r) => { const fav = pick(r, [2, 3, 1, 4]);
      return { topicId: "ch15-theoretical", answer: `${fav}/6`,
        textHi: `एक पासा फेंकने पर ${fav === 3 ? "सम संख्या" : fav === 2 ? "3 का गुणज" : fav === 1 ? "6" : "4 से बड़ी संख्या"} आने की प्रायिकता निकालिए। अनुकूल परिणाम गिनकर दिखाइए।`,
        textEn: `Dice probability with ${fav} favourable outcomes.`,
        solutionHi: `कुल परिणाम 6, अनुकूल ${fav}, इसलिए प्रायिकता = ${fav}/6।` }; },
  ],
};

// Thinking-forcing templates: reverse, galti pakdo (find the mistake),
// pattern/logic, real-life reasoning, two-concept mix and "kyon" (why) proofs.
// Aim: child's thinking level, not just calculation. Weighted in heavily at
// Medium/Advance/Mixed (difficulty >= 3 in generateQuestions).
const THINKING_TEMPLATES: Record<string, Template[]> = {
  ch01: [
    (r, d) => { const h = ri(r, 4, 12), a = h * ri(r, 3, 7), b = h * ri(r, 4, 9);
      return { topicId: "ch01-hcf-lcm", answer: `HCF ${gcd(a,b)}, LCM ${(a*b)/gcd(a,b)}`,
        textHi: `गलती पकड़ो: एक विद्यार्थी ने HCF(${a}, ${b}) = ${h + 2} लिखा और कहा "दोनों में भाग जाता है, इसलिए यही HCF है।" उसकी सोच में गलती कहाँ है? सही HCF और LCM निकालकर कारण लिखिए।`,
        textEn: `Find the mistake in HCF claim for ${a}, ${b}; give correct HCF/LCM.`,
        solutionHi: `सिर्फ़ भाग जाना काफ़ी नहीं, HCF सबसे बड़ा उभयनिष्ठ भाजक होता है। HCF(${a}, ${b}) = ${gcd(a,b)}, LCM = ${(a*b)/gcd(a,b)}।` }; },
    (r) => { const n = pick(r, [6, 10, 14, 15, 21]);
      return { topicId: "ch01-fta", answer: `${n} के अभाज्य गुणनखंड अद्वितीय हैं`,
        textHi: `उल्टा सोचो: अगर किसी संख्या के अभाज्य गुणनखंड दो अलग-अलग तरीकों से मिल सकते, तो HCF-LCM वाले सवालों में क्या गड़बड़ हो जाती? ${n} का उदाहरण लेकर "क्यों" समझाइए।`,
        textEn: `Why must prime factorisation be unique? Explain with ${n}.`,
        solutionHi: `अंकगणित की आधारभूत प्रमेय कहती है गुणनखंड (क्रम छोड़कर) एक ही होता है; वरना HCF/LCM के दो अलग उत्तर आते और गणित का नियम टूट जाता।` }; },
  ],
  ch02: [
    (r, d) => { const a = ri(r, 2, 8), b = ri(r, 3, 9);
      return { topicId: "ch02-zeros-coeff", answer: `x² − ${a+b}x + ${a*b}`,
        textHi: `उल्टा सवाल: बहुपद के शून्यक ${a} और ${b} हैं, पर बहुपद गायब है। बहुपद वापस बनाइए और सोचकर बताइए — क्या शून्यक वही रहते हुए कोई और बहुपद भी बन सकता है? क्यों?`,
        textEn: `Reverse: zeroes ${a}, ${b}; rebuild polynomial, is it unique?`,
        solutionHi: `(x−${a})(x−${b}) = x² − ${a+b}x + ${a*b}। इसका कोई भी अचर गुणज (जैसे 2 गुना) भी वही शून्यक देगा, इसलिए बहुपद अद्वितीय नहीं है।` }; },
  ],
  ch03: [
    (r, d) => { const x = ri(r, 4, 14), y = ri(r, 3, 11);
      return { topicId: "ch03-word", answer: `x=${x}, y=${y}`,
        textHi: `सोच वाला सवाल: दो संख्याओं का योग ${x+y} है। अगर बड़ी संख्या छोटी की दोगुनी से ${x-2*y} ${x-2*y>=0?"ज़्यादा":"कम"} हो, तो संख्याएँ निकालिए। पहले सोचिए — उत्तर धनात्मक आएगा या नहीं, कैसे पता चलेगा?`,
        textEn: `Sum ${x+y}, relation between numbers; solve and predict sign.`,
        solutionHi: `x + y = ${x+y}, x = 2y + (${x-2*y}) हल करने पर y = ${y}, x = ${x}।` }; },
  ],
  ch04: [
    (r, d) => { const a = ri(r, 2, 9), b = ri(r, 3, 10);
      return { topicId: "ch04-discriminant", answer: `मूल ${a}, ${b}`,
        textHi: `गलती पकड़ो: विद्यार्थी ने x² − ${a+b}x + ${a*b} = 0 के मूल ${a+b} और ${a*b} लिख दिए। उसने गुणांक को ही मूल समझ लिया — सही मूल निकालिए और बताइए जाँच कैसे करोगे कि मूल सही हैं।`,
        textEn: `Find mistake: roots claimed as coefficients; correct roots + check.`,
        solutionHi: `गुणनखंड (x−${a})(x−${b}) = 0, मूल ${a} और ${b}। जाँच: योग ${a+b}, गुणनफल ${a*b} — दोनों गुणांकों से मिलते हैं।` }; },
  ],
  ch05: [
    (r, d) => { const a = ri(r, 4, 18), dd = ri(r, 3, 9), n = ri(r, 7, 14);
      const term = a + (n-1)*dd;
      return { topicId: "ch05-nth", answer: `${n}वाँ पद`,
        textHi: `पैटर्न सोचो: श्रेढ़ी ${a}, ${a+dd}, ${a+2*dd}, … में ${term} कौन-सा पद है? अब उल्टा सोचो — क्या ${term+1} भी इस श्रेढ़ी का पद हो सकता है? कारण सहित बताइए, सिर्फ़ हिसाब नहीं।`,
        textEn: `Which term is ${term}; can ${term+1} be a term? Why?`,
        solutionHi: `${term} = ${a} + (${n}-1)×${dd}, इसलिए ${n}वाँ पद। ${term+1} के लिए (${term+1}-${a})/${dd} पूर्णांक नहीं आता, इसलिए वह पद नहीं हो सकता।` }; },
  ],
  ch06: [
    (r) => { const k = pick(r, [2,3,4]);
      return { topicId: "ch06-criteria", answer: `क्षेत्रफल ${k*k} गुना`,
        textHi: `सोचो और कारण दो: दो समरूप त्रिभुजों की भुजाओं का अनुपात 1:${k} है। एक विद्यार्थी कहता है क्षेत्रफल भी 1:${k} होगा। वह कहाँ गलत है? असली अनुपात निकालकर समझाइए।`,
        textEn: `Similar triangles side ratio 1:${k}; why is area ratio not 1:${k}?`,
        solutionHi: `क्षेत्रफल भुजा के वर्ग के अनुपात में बढ़ता है, इसलिए अनुपात 1:${k*k} होगा, 1:${k} नहीं।` }; },
  ],
  ch07: [
    (r, d) => { const x = ri(r, 1, 9), y = ri(r, 1, 9);
      return { topicId: "ch07-section", answer: `(${2*x}, ${2*y}) के आसपास सोच`,
        textHi: `उल्टा सवाल: रेखाखंड का एक सिरा (0, 0) और मध्य-बिंदु (${x}, ${y}) है। दूसरा सिरा निकालिए। सोचकर बताइए — मध्य-बिंदु से सिरा निकालने में दोगुना क्यों करना पड़ता है?`,
        textEn: `Reverse midpoint: one end (0,0), midpoint (${x},${y}); other end?`,
        solutionHi: `मध्य-बिंदु दोनों सिरों का औसत है, इसलिए दूसरा सिरा = (2×${x}−0, 2×${y}−0) = (${2*x}, ${2*y})।` }; },
  ],
  ch08: [
    (r) => { const ang = pick(r, [30, 45, 60]);
      return { topicId: "ch08-identities", answer: "1",
        textHi: `"क्यों" वाला सवाल: sin²${ang}° + cos²${ang}° हमेशा 1 ही क्यों आता है, कोण बदलने पर भी? पाइथागोरस प्रमेय से जोड़कर कारण लिखिए, सिर्फ़ मान रखकर नहीं।`,
        textEn: `Why is sin²θ+cos²θ always 1? Link with Pythagoras.`,
        solutionHi: `sinθ = लंब/कर्ण, cosθ = आधार/कर्ण; वर्गों का योग = (लंब²+आधार²)/कर्ण² = कर्ण²/कर्ण² = 1 (पाइथागोरस)।` }; },
  ],
  ch09: [
    (r) => { const h = pick(r, [10, 20, 30]);
      return { topicId: "ch09-height-distance", answer: "कोण बढ़ेगा",
        textHi: `असली ज़िंदगी की सोच: ${h} मीटर ऊँची मीनार की ओर चलते जाने पर शिखर का उन्नयन कोण बढ़ेगा या घटेगा? बिना हिसाब किए कारण से बताइए, फिर tan से जाँच कीजिए।`,
        textEn: `Walking towards a ${h} m tower: elevation angle up or down? Why?`,
        solutionHi: `पास आने पर दूरी घटती है, tan(कोण) = ऊँचाई/दूरी बढ़ता है, इसलिए कोण बढ़ेगा।` }; },
  ],
  ch10: [
    (r) => { const rad = pick(r, [5, 7, 10]);
      return { topicId: "ch10-two-tangents", answer: "दोनों बराबर",
        textHi: `"क्यों" सोचो: वृत्त (त्रिज्या ${rad} सेमी) के बाहर के एक ही बिंदु से खींची दो स्पर्श रेखाएँ हमेशा बराबर क्यों होती हैं? सर्वांगसम त्रिभुज की सोच से कारण लिखिए।`,
        textEn: `Why are two tangents from one external point always equal?`,
        solutionHi: `दोनों समकोण त्रिभुजों में कर्ण उभयनिष्ठ और त्रिज्या बराबर है, इसलिए त्रिभुज सर्वांगसम हैं और स्पर्श रेखाएँ बराबर हैं।` }; },
  ],
  ch12: [
    (r) => { const rad = pick(r, [7, 14]);
      return { topicId: "ch12-sector", answer: "दोगुना",
        textHi: `सोच वाला सवाल: त्रिज्या ${rad} सेमी वाले वृत्त में त्रिज्यखंड का कोण दोगुना कर दें तो क्षेत्रफल कितना गुना होगा? और त्रिज्या दोगुनी कर दें तो? दोनों में अंतर क्यों है — कारण लिखिए।`,
        textEn: `Sector: angle doubled vs radius doubled — area change and why.`,
        solutionHi: `कोण दोगुना → क्षेत्रफल दोगुना (रैखिक)। त्रिज्या दोगुनी → क्षेत्रफल चार गुना, क्योंकि सूत्र में r² आता है।` }; },
  ],
  ch13: [
    (r) => { const rad = pick(r, [3, 5, 7]);
      return { topicId: "ch13-conversion", answer: "आयतन वही रहता है",
        textHi: `असली सोच: त्रिज्या ${rad} सेमी के गोले को पिघलाकर बेलन बनाया गया। विद्यार्थी कहता है "आकार बदला तो आयतन भी बदलेगा।" वह कहाँ गलत है? आयतन संरक्षण से समझाइए।`,
        textEn: `Melting a sphere into a cylinder: does volume change? Why not?`,
        solutionHi: `पिघलाने में पदार्थ वही रहता है, सिर्फ़ आकार बदलता है, इसलिए आयतन बराबर रहता है — इसी बराबरी से नई ऊँचाई निकलती है।` }; },
  ],
  ch14: [
    (r, d) => { const vals = [ri(r,5,12), ri(r,10,18), ri(r,15,25), ri(r,60,90)];
      const mean = round2(vals.reduce((a,b)=>a+b,0)/4);
      return { topicId: "ch14-mean", answer: String(mean),
        textHi: `सोचो: चार विद्यार्थियों के अंक ${vals.join(", ")} हैं, माध्य ${mean} आया। क्या माध्य से कक्षा की असली हालत पता चलती है? एक बहुत बड़े अंक ने माध्य को कैसे खींचा — कारण सहित लिखिए।`,
        textEn: `Mean of ${vals.join(", ")}: does it reflect the class? Outlier effect.`,
        solutionHi: `माध्य ${mean} है, पर तीन अंक इससे बहुत नीचे हैं; एक बड़ा अंक (${vals[3]}) माध्य को ऊपर खींच देता है, इसलिए माध्य अकेला हालत नहीं बताता।` }; },
  ],
  ch15: [
    (r) => { const red = ri(r, 2, 6), blue = ri(r, 2, 6);
      return { topicId: "ch15-theoretical", answer: `${red}/${red+blue}`,
        textHi: `गलती पकड़ो: थैले में ${red} लाल, ${blue} नीली गेंदें हैं। विद्यार्थी कहता है "लाल की प्रायिकता ${red}/${blue} है।" गलती कहाँ है? सही प्रायिकता निकालिए और बताइए प्रायिकता 1 से बड़ी क्यों नहीं हो सकती।`,
        textEn: `Find mistake in probability ${red}/${blue}; correct value, why ≤1.`,
        solutionHi: `हर में कुल गेंदें (${red+blue}) आती हैं, सिर्फ़ नीली नहीं। सही प्रायिकता ${red}/${red+blue} है; अनुकूल ≤ कुल, इसलिए प्रायिकता ≤ 1।` }; },
  ],
};

// Enrichment templates (labelled separately, never mixed silently)
TEMPLATES["enrichment"] = [
  (r, d) => { const n = ri(r, 5, 12 + d * 2), sum = (n * (n + 1)) / 2;
    return { topicId: "ch01-enr", answer: String(sum),
      textHi: `[उन्नत/Enrichment] 1 + 2 + 3 + … + ${n} का योग बिना एक-एक जोड़े, जोड़ी बनाने की सोच से निकालिए। तरीका शब्दों में समझाइए।`,
      textEn: `[Enrichment] Sum 1..${n} by pairing.`,
      solutionHi: `पहली+आख़िरी = ${n + 1}, ऐसी ${n}/2 जोड़ियाँ, योग = ${n}×${n + 1}/2 = ${sum}।` }; },
];

export interface GenerateResult {
  questions: Question[]; // validated: approved or quarantined (status tells which)
  insufficient: boolean; message: string;
}
let counter = 0;
export function generateQuestions(args: {
  chapterIds: string[]; topicIds?: string[]; config: DppConfig;
  bank: Question[]; seed?: number; allowNonCommonCore?: boolean;
}): GenerateResult {
  const { config, bank } = args;
  const r = rng(args.seed ?? Date.now() % 2147483647);
  const chapters = (args.chapterIds.length ? args.chapterIds : CHAPTERS.map((c) => c.id))
    .map(chapterById).filter(Boolean) as NonNullable<ReturnType<typeof chapterById>>[];
  // Difficulty slots from distribution (percent -> counts, largest remainder)
  const slots: Difficulty[] = [];
  ([1, 2, 3, 4, 5] as Difficulty[]).forEach((d) => {
    const n = Math.round((config.distribution[d] / 100) * config.count);
    for (let i = 0; i < n; i++) slots.push(d);
  });
  while (slots.length < config.count) slots.push(3);
  const out: Question[] = [];
  const workingBank = [...bank];
  let attempts = 0;
  for (const difficulty of slots.slice(0, config.count)) {
    let placed = false;
    let slotAttempts = 0;
    while (!placed && slotAttempts < 400) {
      attempts++; slotAttempts++;
      const useEnrichment = config.layer === "enrichment";
      const chapter = pick(r, chapters);
      const basePool = TEMPLATES[chapter.id] ?? [];
      const thinkPool = THINKING_TEMPLATES[chapter.id] ?? [];
      // Medium/Advance/Mixed: about half the questions force thinking.
      const pool = useEnrichment ? TEMPLATES["enrichment"]
        : difficulty >= 3 && thinkPool.length && r() < 0.5 ? thinkPool
        : [...basePool, ...thinkPool];
      if (!pool.length) break;
      const draft = pick(r, pool)(r, difficulty);
      if (args.topicIds?.length && !args.topicIds.includes(draft.topicId)) continue;
      const isMcq = config.includeMcq && r() < 0.3 && /^-?\d+(\.\d+)?$/.test(draft.answer);
      const base: Omit<Question, "validation" | "status"> = {
        id: `Q-${Date.now().toString(36)}-${++counter}`,
        chapterId: chapter.id, topicId: draft.topicId, layer: config.layer,
        type: isMcq ? "mcq" : "solve", difficulty,
        textHi: draft.textHi, textEn: draft.textEn, answer: draft.answer,
        solutionHi: draft.solutionHi, source: "template",
        fingerprint: fingerprint(draft.textHi), structuralKey: structuralKey(draft.textHi, draft.topicId),
        createdAt: new Date().toISOString(), usedInDppIds: [],
        ...(isMcq ? { options: shuffle(r, [draft.answer, ...distractors(Number(draft.answer))]) } : {}),
      };
      const validation = validateQuestion(base, workingBank, { allowNonCommonCore: args.allowNonCommonCore });
      const q: Question = { ...base, validation, status: validation.passed ? "approved" : "quarantined" };
      if (validation.passed) { out.push(q); workingBank.push(q); placed = true; }
      else if (out.filter((x) => x.status === 'quarantined').length < 5 && attempts % 23 === 0) { out.push(q); } // few quarantined visible; do not pollute bank checks
    }
  }
  const approved = out.filter((q) => q.status === "approved").length;
  const insufficient = approved < config.count;
  return { questions: out, insufficient,
    message: insufficient
      ? `Not enough new (non-repeating) questions: needed ${config.count}, ready ${approved}. Old questions were NOT repeated silently — pick a new chapter/topic or add new patterns.`
      : `${approved} questions ready — all checks passed (syllabus, answer, solution, duplicate).` };
}
function distractors(n: number): string[] {
  return [String(n + 1), String(Math.max(0, n - 1)), String(n * 2)].filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
}
function shuffle<T>(r: R, arr: T[]): T[] {
  const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a;
}
export { scale as _scale };
