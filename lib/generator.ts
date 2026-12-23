import type { Difficulty, DppConfig, Question } from "./types";
import { CHAPTERS, chapterById } from "./syllabus";
import { conceptKey, fingerprint, hasNearDuplicate, patternKey, questionTypeOf, stripFaltu, structuralKey, typeCapOf } from "./duplicates";
import { validateQuestion } from "./validation";
import { THINKING_EXTRA_A } from "./thinking-extra-a";
import { THINKING_EXTRA_B } from "./thinking-extra-b";
import { THINKING_EXTRA_C } from "./thinking-extra-c";
import { THINKING_EXTRA_D } from "./thinking-extra-d";
import { THINKING_EXTRA_E } from "./thinking-extra-e";
import { THINKING_EXTRA_F } from "./thinking-extra-f";
import { THINKING_EXTRA_G } from "./thinking-extra-g";
import { THINKING_EXTRA_H } from "./thinking-extra-h";
import { THINKING_EXTRA_I } from "./thinking-extra-i";
import { CLASS_TEMPLATES, CLASS_MIX_TEMPLATES, CLASS_CHAPTER_SKILLS } from "./classes";
import { testDeepClass10, testSkillTemplates, testSolidShapeTemplates } from "./testDeep";
import { CLASS10_MIX, allowedSolids } from "./mixTemplates";
import { CLASS10_SUB_TEMPLATES } from "./class10SubTemplates";
import { applyFigureRule, figureNeeded, isLengthyText, type FigureSpec } from "./figure";
import { classifyDirection, directionStats, rotateDirections } from "./direction";
import { makeAnswerDistractors, makeNumericDistractors, mcqOptionsSensible, englishOptions, englishOptionText, hasUsableEnglishText, englishFixApplies, isSubjectiveOnlyQuestion } from "./mcqOptions";
import { cleanDecimalNumbers } from "./mathText";
import { englishMissingPartProblem, questionQualityProblem, stripFigureAnswer } from "./questionQuality";
import { assignTestMarks } from "./marks";
import { baseClassOfCustomName } from "./customClasses";
import { chapterNeedsFigure, class10FigureTemplates, templateLeaksChapter } from "./figureTemplates";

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

interface Draft { topicId: string; textHi: string; textEn: string; answer: string; answerEn?: string; solutionHi: string; solutionEn?: string; direction?: string; figure?: FigureSpec; options?: string[]; optionsEn?: string[] }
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
    (r, d) => { const k = pick(r, [2, 3, 4]); const de = 3 * k, bc = 5 * k;
      return { topicId: "ch06-bpt", answer: `${de} सेमी`,
        textHi: `आकृति में त्रिभुज ABC में DE ∥ BC है तथा AD/DB = 3/2 है। BC का नाप आकृति में दिया गया है। DE की लंबाई ज्ञात कीजिए।`,
        textEn: `In the figure, DE is parallel to BC and AD/DB = 3/2. BC is marked. Find DE.`,
        solutionHi: `△ADE ~ △ABC, AD/AB = 3/5, इसलिए DE = 3/5 × ${bc} = ${de} सेमी।`,
        figure: { kind: "similar-triangles", labels: [`${bc} सेमी`, "DE = ?"] } }; },
    (r, d) => { const k = ri(r, 2, 5), de = 3 * k, bc = 5 * k;
      return { topicId: "ch06-bpt", answer: `${de} सेमी`,
        textHi: `त्रिभुज ABC में DE ∥ BC है, AD/DB = 3/2 और BC = ${bc} सेमी है। DE की लंबाई निकालिए और लिखिए कि कौन-सा प्रमेय लगा और क्यों।`,
        textEn: `DE∥BC, AD/DB=3/2, BC=${bc}. Find DE with theorem name.`,
        solutionHi: `△ADE ~ △ABC (BPT का विलोम/समरूपता), AD/AB = 3/5, इसलिए DE = 3/5 × ${bc} = ${de} सेमी।` }; },
    (r, d) => { const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25]] as const);
      return { topicId: "ch06-criteria", answer: `${c} मीटर`,
        textHi: `एक सीढ़ी दीवार से ${a} मीटर दूर रखी है और दीवार पर ${b} मीटर ऊँचाई तक पहुँचती है। सीढ़ी की लंबाई निकालिए। यह भी बताइए कि बना त्रिभुज किस प्रकार का है।`,
        textEn: `Ladder ${a} m from wall, reaches ${b} m. Length?`,
        solutionHi: `समकोण त्रिभुज में कर्ण² = ${a}² + ${b}² = ${a * a + b * b}, कर्ण = ${c} मीटर।` }; },
  ],
  ch07: [
    (r, d) => { const t = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
      return { topicId: "ch07-distance", answer: String(t[2]),
        textHi: `आकृति में बिंदुओं A और B के निर्देशांक दिए गए हैं। A और B के बीच की दूरी ज्ञात कीजिए।`,
        textEn: `In the figure, coordinates of A and B are marked. Find the distance AB.`,
        solutionHi: `दूरी = √(${t[0]}² + ${t[1]}²) = ${t[2]}।`,
        figure: { kind: "coordinate-distance", labels: [`A(0, 0)`, `B(${t[0]}, ${t[1]})`] } }; },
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
    (r, d) => { const t = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17]]);
      return { topicId: "ch08-ratios", answer: `sinθ=${t[0]}/${t[2]}, cosθ=${t[1]}/${t[2]}, tanθ=${t[0]}/${t[1]}`,
        textHi: `आकृति के समकोण त्रिभुज में लंब और कर्ण के नाप दिए गए हैं। आधार निकालकर sinθ, cosθ और tanθ लिखिए, जहाँ θ आधार के साथ का कोण है।`,
        textEn: `In the right triangle in the figure, perpendicular and hypotenuse are marked. Find the base and sin, cos, tan of the base angle.`,
        solutionHi: `आधार = √(${t[2]}²−${t[0]}²) = ${t[1]}। sinθ = ${t[0]}/${t[2]}, cosθ = ${t[1]}/${t[2]}, tanθ = ${t[0]}/${t[1]}।`,
        figure: { kind: "height-distance", labels: [`${t[0]} सेमी`, "θ"] } }; },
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
    (r, d) => { const h = pick(r, [10, 15, 20, 30]);
      return { topicId: "ch09-height-distance", answer: `${h} मीटर`,
        textHi: `आकृति में मीनार के पाद से दूरी और शिखर का उन्नयन कोण दिया गया है। मीनार की ऊँचाई ज्ञात कीजिए।`,
        textEn: `In the figure, the distance from the foot of the tower and the angle of elevation are marked. Find the height.`,
        solutionHi: `tan45° = ऊँचाई/${h} = 1, इसलिए ऊँचाई = ${h} मीटर।`,
        figure: { kind: "height-distance", labels: [`${h} मीटर`, "45°"] } }; },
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
    (r, d) => { const t = pick(r, [[3, 5, 4], [5, 13, 12], [6, 10, 8], [8, 17, 15]]);
      return { topicId: "ch10-tangent", answer: `${t[2]} सेमी`,
        textHi: `आकृति में वृत्त की त्रिज्या और केंद्र से बाहरी बिंदु की दूरी के नाप दिए गए हैं। स्पर्श रेखा की लंबाई ज्ञात कीजिए।`,
        textEn: `In the figure, the radius and the distance of the external point from the centre are marked. Find the tangent length.`,
        solutionHi: `त्रिज्या स्पर्श रेखा पर लंब है, लंबाई = √(${t[1]}²−${t[0]}²) = ${t[2]} सेमी।`,
        figure: { kind: "circle-tangent", labels: [`${t[0]} सेमी`, `${t[1]} सेमी`] } }; },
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
    (r, d) => { const t = pick(r, [[7, 90], [14, 60], [21, 120], [7, 180]]);
      const area = round2((t[1] / 360) * (22 / 7) * t[0] * t[0]);
      return { topicId: "ch12-sector", answer: `${area} सेमी²`,
        textHi: `आकृति में त्रिज्यखंड की त्रिज्या और कोण के नाप दिए गए हैं। त्रिज्यखंड का क्षेत्रफल ज्ञात कीजिए (π = 22/7)।`,
        textEn: `In the figure, the radius and angle of the sector are marked. Find its area (π = 22/7).`,
        solutionHi: `क्षेत्रफल = (${t[1]}/360) × (22/7) × ${t[0]}² = ${area} सेमी²।`,
        figure: { kind: "circle-sector", labels: [`${t[0]} सेमी`, `${t[1]}°`] } }; },
    (r, d) => { const rad = pick(r, [7, 14, 21]), ang = pick(r, [60, 90, 120, 180]);
      const area = round2((ang / 360) * (22 / 7) * rad * rad);
      return { topicId: "ch12-sector", answer: `${area} सेमी²`,
        textHi: `त्रिज्या ${rad} सेमी वाले वृत्त के ${ang}° कोण वाले त्रिज्यखंड का क्षेत्रफल निकालिए (π = 22/7)। सूत्र कहाँ से आया, एक पंक्ति में समझाइए।`,
        textEn: `Sector area: r=${rad}, θ=${ang}°.`,
        solutionHi: `क्षेत्रफल = (${ang}/360) × (22/7) × ${rad}² = ${area} सेमी²। पूरे वृत्त का ${ang}/360 भाग है।` }; },
  ],
  ch13: [
    (r, d) => { const t = pick(r, [[3.5, 8.5], [4.2, 10.2], [7, 16]]);
      const vol = Math.round(((22 / 7) * t[0] * t[0] * (t[1] - t[0]) / 3 + (2 / 3) * (22 / 7) * t[0] ** 3) * 100) / 100;
      return { topicId: "ch13-combination", answer: `${vol} सेमी³`,
        textHi: `आकृति में ऊपर शंकु और नीचे अर्धगोले से बना ठोस दिखाया गया है। त्रिज्या और कुल ऊँचाई के नाप आकृति में दिए गए हैं। ठोस का आयतन ज्ञात कीजिए (π = 22/7)।`,
        textEn: `In the figure, a solid made of a cone on a hemisphere is shown. Radius and total height are marked. Find its volume (π = 22/7).`,
        solutionHi: `शंकु की ऊँचाई = ${t[1]} − ${t[0]} = ${Math.round((t[1] - t[0]) * 10) / 10} सेमी। आयतन = ⅓πr²h + ⅔πr³ = ${vol} सेमी³।`,
        figure: { kind: "cone-hemisphere", labels: [`${t[0]} सेमी`, `${t[1]} सेमी`] } }; },
    (r, d) => { const rad = pick(r, [3, 5, 7]), h = pick(r, [10, 14, 20]);
      const vol = round2((22 / 7) * rad * rad * h);
      return { topicId: "ch13-combination", answer: `${vol} सेमी³`,
        textHi: `त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी वाले बेलनाकार डिब्बे में कितना पानी आएगा? आयतन लीटर में भी बदलकर लिखिए (1000 सेमी³ = 1 लीटर)।`,
        textEn: `Volume of cylinder r=${rad}, h=${h}, also in litres.`,
        solutionHi: `आयतन = πr²h = (22/7)×${rad}²×${h} = ${vol} सेमी³ = ${round2(vol / 1000)} लीटर।` }; },
    (r) => { const rad = pick(r, [3, 6, 7, 14]);
      const vol = round2((4 / 3) * (22 / 7) * rad ** 3);
      return { topicId: "ch13-conversion", answer: `${round2((4 * rad) / 3)} सेमी`,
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
      return { topicId: "ch12-sector", answer: "कोण दोगुना → क्षेत्रफल दोगुना; त्रिज्या दोगुनी → क्षेत्रफल चार गुना",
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

// Phase-1 variety expansion (Talk Me user complaint: same pattern, only
// digits changed): 165 new thinking-angle templates across all 15 chapters
// (reverse / find-mistake / pattern / real-life / why / concept-mixing),
// each with a full English version for the language toggle.
// Set G/H/I (Dec 2026, 100-question fix): har chapter me 60 naye pattern,
// bank 100+ alag pattern/chapter, taaki 100 sawal me bhi repeat ~zero rahe.
for (const extra of [THINKING_EXTRA_A, THINKING_EXTRA_B, THINKING_EXTRA_C, THINKING_EXTRA_D, THINKING_EXTRA_E, THINKING_EXTRA_F, THINKING_EXTRA_G, THINKING_EXTRA_H, THINKING_EXTRA_I]) {
  for (const [ch, tpls] of Object.entries(extra)) {
    THINKING_TEMPLATES[ch] = [...(THINKING_TEMPLATES[ch] ?? []), ...(tpls as Template[])];
  }
}

// ---------------------------------------------------------------------------
// Expanded template bank (Dec 2026 QA fix).
// Why: the first bank had only 1-3 templates in Triangles / Trigonometry /
// Circles / Areas / Surface-Volumes, with tiny number ranges, so a 30-question
// DPP ran out of non-repeating questions (QA sweep: 28/60 chapter-levels
// failed). Every template below computes its answer in code from the printed
// numbers, uses wide honest number ranges, and mixes reverse / galti-pakdo /
// pattern / real-life / why-proof / two-concept thinking. Duplicate and
// validation checks are untouched — variants pass because the numbers and
// contexts genuinely differ, never because a check was weakened.
// Topics used are common-core only (see lib/syllabus.ts); Constructions (ch11)
// is deliberately NOT expanded here — it is not in NCERT and stays gated.
// ---------------------------------------------------------------------------
const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [6, 8, 10]];
const frac = (n: number, d: number) => { const g = gcd(Math.abs(n), Math.abs(d)) || 1; return `${n / g}/${d / g}`; };

TEMPLATES.ch06.push(
  // BPT reverse: AE diya hai, EC nikaalna hai
  (r) => { const p = ri(r, 2, 11), q = ri(r, 2, 11), k = ri(r, 2, 7), ae = p * k, ec = q * k;
    return { topicId: "ch06-bpt", answer: `${ec} सेमी`,
      textHi: `त्रिभुज ABC में DE ∥ BC है। AD = ${p} सेमी, DB = ${q} सेमी और AE = ${ae} सेमी है। EC की लंबाई निकालिए। पहले सोचिए — अनुपात AD/DB किसके बराबर होगा और क्यों?`,
      textEn: `DE∥BC, AD=${p}, DB=${q}, AE=${ae}. Find EC (BPT).`,
      solutionHi: `BPT से AD/DB = AE/EC, अर्थात ${p}/${q} = ${ae}/EC, इसलिए EC = ${q} × ${ae} / ${p} = ${ec} सेमी।` }; },
  // BPT galti-pakdo: denominator DB nahi, AB hota hai
  (r) => { const a = ri(r, 2, 10), b = ri(r, 2, 10), m = ri(r, 2, 8), bc = (a + b) * m, de = a * m, n = pick(r, NAMES);
    return { topicId: "ch06-bpt", answer: `${de} सेमी`,
      textHi: `गलती पकड़ो: त्रिभुज ABC में DE ∥ BC, AD = ${a} सेमी, DB = ${b} सेमी, BC = ${bc} सेमी है। ${n} ने DE/BC = AD/DB लिखकर हल किया। उसकी गलती कहाँ है? सही DE निकालकर कारण लिखिए।`,
      textEn: `Find the mistake: DE/BC = AD/DB with AD=${a}, DB=${b}, BC=${bc}. Correct DE?`,
      solutionHi: `समरूपता में अनुपात पूरी भुजा से बनता है: DE/BC = AD/AB = ${a}/${a + b}। इसलिए DE = ${bc} × ${a}/${a + b} = ${de} सेमी। DB लेना ही गलती थी।` }; },
  // Similarity scale: sides + perimeter ratio (two-concept)
  (r) => { const a = ri(r, 3, 15), b = ri(r, 4, 16), k = ri(r, 2, 6);
    return { topicId: "ch06-similar", answer: `${b * k} सेमी, परिमाप अनुपात 1:${k}`,
      textHi: `△ABC ~ △DEF है। AB = ${a} सेमी, DE = ${a * k} सेमी और BC = ${b} सेमी है। EF निकालिए। साथ में बताइए — दोनों त्रिभुजों के परिमापों का अनुपात क्या होगा और वह भुजाओं के अनुपात से क्यों जुड़ा है?`,
      textEn: `△ABC~△DEF, AB=${a}, DE=${a * k}, BC=${b}. Find EF and perimeter ratio.`,
      solutionHi: `भुजाओं का अनुपात AB/DE = 1/${k}, इसलिए EF = ${k} × BC = ${b * k} सेमी। परिमाप भी हर भुजा के साथ ${k} गुना बढ़ता है, अनुपात 1:${k}।` }; },
  // Real-life shadow (similarity in daily life)
  (r) => { const stick = ri(r, 1, 3), s1 = ri(r, 2, 10), k = ri(r, 2, 6), place = pick(r, PLACES), n = pick(r, NAMES);
    return { topicId: "ch06-similar", answer: `${stick * k} मीटर`,
      textHi: `${place} पर ${n} ने ${stick} मीटर की छड़ी खड़ी की, उसकी परछाई ${s1} मीटर बनी। उसी समय पास के पेड़ की परछाई ${s1 * k} मीटर है। पेड़ की ऊँचाई बिना चढ़े कैसे निकालोगे? समरूप त्रिभुज की सोच से हल कीजिए।`,
      textEn: `Stick ${stick} m, shadow ${s1} m; tree shadow ${s1 * k} m. Tree height?`,
      solutionHi: `सूर्य की किरणें समांतर हैं, इसलिए दोनों त्रिभुज समरूप हैं: ऊँचाई/${stick} = ${s1 * k}/${s1} = ${k}, ऊँचाई = ${stick * k} मीटर।` }; },
  // AAA angles: third angle + correspondence
  (r) => { const a = ri(r, 25, 75), b = ri(r, 25, 75), c = 180 - a - b;
    return { topicId: "ch06-criteria", answer: `∠R = ${b}°, दोनों समरूप हैं`,
      textHi: `△ABC में ∠A = ${a}° और ∠B = ${b}° है। △PQR में ∠P = ${a}° और ∠Q = ${c}° है। ∠R निकालिए और बताइए — क्या दोनों त्रिभुज समरूप हैं? कौन-सा प्रतिबंध लगा, कारण सहित लिखिए।`,
      textEn: `Angles ${a}°, ${b}° vs ${a}°, ${c}°. Find third angle; similar? Which criterion?`,
      solutionHi: `∠C = 180° − ${a}° − ${b}° = ${c}° और ∠R = 180° − ${a}° − ${c}° = ${b}°। दो कोण बराबर हैं, इसलिए AAA से दोनों समरूप हैं।` }; },
  // SSS galti: two sides proportional is not enough
  (r) => { const [x, y, z] = pick(r, TRIPLES), k = ri(r, 2, 5), extra = ri(r, 1, 6);
    return { topicId: "ch06-criteria", answer: `समरूप नहीं; तीसरी भुजा ${z * k} सेमी होनी चाहिए`,
      textHi: `गलती पकड़ो: एक त्रिभुज की भुजाएँ ${x}, ${y}, ${z} सेमी हैं, दूसरे की ${x * k}, ${y * k}, ${z * k + extra} सेमी। विद्यार्थी कहता है "दो भुजाएँ समानुपाती हैं, इसलिए समरूप हैं।" सही है या गलत? तीसरी भुजा कितनी होती तो समरूप होते — कारण सहित बताइए।`,
      textEn: `Sides ${x},${y},${z} vs ${x * k},${y * k},${z * k + extra}: similar? What should third side be?`,
      solutionHi: `SSS के लिए तीनों भुजाएँ एक ही अनुपात (1:${k}) में होनी चाहिए। तीसरी भुजा ${z * k} सेमी चाहिए थी, ${z * k + extra} है — इसलिए समरूप नहीं हैं।` }; },
  // SAS similarity with included angle
  (r) => { const p = ri(r, 3, 12), q = ri(r, 4, 13), k = ri(r, 2, 5), s = ri(r, 5, 15), ang = pick(r, [30, 40, 50, 60, 70, 80]);
    return { topicId: "ch06-criteria", answer: `${s} सेमी`,
      textHi: `△ABC और △DEF में ∠A = ∠D = ${ang}°, AB = ${p} सेमी, DE = ${p * k} सेमी, AC = ${q} सेमी, DF = ${q * k} सेमी और EF = ${s * k} सेमी है। BC निकालिए। पहले बताइए — समरूपता का कौन-सा प्रतिबंध यहाँ काम कर रहा है और कोण बीच में होना क्यों ज़रूरी है?`,
      textEn: `SAS similarity, scale 1:${k}, EF=${s * k}. Find BC; why must the angle be included?`,
      solutionHi: `कोण के आसपास की भुजाएँ 1:${k} अनुपात में हैं और बीच का कोण बराबर है, इसलिए SAS से समरूप हैं। BC = EF/${k} = ${s} सेमी।` }; },
  // Midpoint (midline) perimeter
  (r) => { const a = ri(r, 3, 12), b = ri(r, 3, 12), c = ri(r, 4, 13);
    return { topicId: "ch06-bpt", answer: `${a + b + c} सेमी`,
      textHi: `त्रिभुज ABC में D और E क्रमशः AB और AC के मध्य-बिंदु हैं। AB = ${2 * a} सेमी, AC = ${2 * b} सेमी और BC = ${2 * c} सेमी है। त्रिभुज ADE का परिमाप निकालिए और लिखिए कि DE, BC की आधी क्यों होती है।`,
      textEn: `Midpoints D, E; sides ${2 * a}, ${2 * b}, ${2 * c}. Perimeter of ADE? Why is DE half of BC?`,
      solutionHi: `AD = ${a}, AE = ${b} और मध्य-बिंदु प्रमेय से DE = BC/2 = ${c} सेमी। परिमाप = ${a} + ${b} + ${c} = ${a + b + c} सेमी।` }; },
  // Right triangle, honest Pythagorean triples scaled (ladder / kite string)
  (r) => { const [x, y, z] = pick(r, TRIPLES), k = ri(r, 1, 6), n = pick(r, NAMES), place = pick(r, PLACES);
    return { topicId: "ch06-criteria", answer: `${z * k} मीटर`,
      textHi: `${place} पर ${n} की पतंग उड़ रही है। पतंग ठीक सिर के ऊपर नहीं, ${x * k} मीटर आगे है और ज़मीन से ${y * k} मीटर ऊँची है। डोरी की लंबाई निकालिए। बना त्रिभुज किस प्रकार का है — पहचानकर कारण लिखिए।`,
      textEn: `Kite ${x * k} m ahead, ${y * k} m high. String length? Triangle type?`,
      solutionHi: `समकोण त्रिभुज है, इसलिए डोरी² = ${x * k}² + ${y * k}² = ${(x * k) ** 2 + (y * k) ** 2}, डोरी = ${z * k} मीटर।` }; },
  // Pattern: nested similar triangles halving
  (r) => { const t = ri(r, 2, 5), m = ri(r, 3, 12), start = m * 2 ** t;
    return { topicId: "ch06-similar", answer: `${m} सेमी`,
      textHi: `पैटर्न सोचो: ${start} सेमी भुजा वाले त्रिभुज के अंदर मध्य-बिंदु जोड़कर छोटा समरूप त्रिभुज बनाया, फिर उसके अंदर भी, ऐसे कुल ${t} बार किया गया। सबसे छोटे त्रिभुज की वही भुजा कितनी रह जाएगी? हर बार आधी क्यों होती है — सोचकर लिखिए।`,
      textEn: `Nested midpoint triangles ${t} times from side ${start}. Smallest side?`,
      solutionHi: `हर बार भुजा आधी होती है: ${start} → ${start / 2} → … ${t} बार आधा करने पर ${start}/2^${t} = ${m} सेमी।` }; },
  // Two-concept: BPT + perimeter scale
  (r) => { const p = ri(r, 2, 7), q = ri(r, 2, 7), s = ri(r, 3, 10), perAde = s * p, perAbc = s * (p + q);
    return { topicId: "ch06-bpt", answer: `${perAbc} सेमी`,
      textHi: `त्रिभुज ABC में DE ∥ BC है और AD : DB = ${p} : ${q} है। त्रिभुज ADE का परिमाप ${perAde} सेमी है। त्रिभुज ABC का परिमाप निकालिए। सोचिए — परिमाप का अनुपात भुजा के अनुपात से कैसे जुड़ता है?`,
      textEn: `DE∥BC, AD:DB=${p}:${q}, perimeter ADE=${perAde}. Perimeter ABC?`,
      solutionHi: `AD/AB = ${p}/${p + q}, इसलिए परिमापों का अनुपात भी ${p}:${p + q} है। परिमाप ABC = ${perAde} × ${p + q}/${p} = ${perAbc} सेमी।` }; },
  // Reverse similarity: big to small
  (r) => { const a = ri(r, 4, 16), k = ri(r, 2, 7), per = ri(r, 2 * a + 3, 3 * a + 12);
    return { topicId: "ch06-similar", answer: `${a} सेमी, छोटा परिमाप ${per} सेमी`,
      textHi: `उल्टा सवाल: दो समरूप त्रिभुजों में बड़ी त्रिभुज की एक भुजा ${a * k} सेमी और उसका परिमाप ${per * k} सेमी है। भुजाओं का अनुपात (छोटा : बड़ा) 1 : ${k} है। छोटी त्रिभुज की संगत भुजा और उसका परिमाप निकालिए।`,
      textEn: `Reverse scale 1:${k}: big side ${a * k}, big perimeter ${per * k}. Small side/perimeter?`,
      solutionHi: `छोटी भुजा = ${a * k}/${k} = ${a} सेमी और छोटा परिमाप = ${per * k}/${k} = ${per} सेमी, क्योंकि हर लंबाई उसी अनुपात में घटती है।` }; },
);
THINKING_TEMPLATES.ch06.push(
  (r) => { const k = ri(r, 2, 12);
    return { topicId: "ch06-similar", answer: `भुजाओं का अनुपात 1:${k}`,
      textHi: `उल्टा सोचो: दो समरूप त्रिभुजों के क्षेत्रफलों का अनुपात 1 : ${k * k} है। भुजाओं का अनुपात क्या होगा? विद्यार्थी 1 : ${k * k} ही लिख देता है — वह कहाँ चूकता है, कारण सहित समझाइए।`,
      textEn: `Areas ratio 1:${k * k}; side ratio? Where does the student slip?`,
      solutionHi: `क्षेत्रफल भुजा के वर्ग के अनुपात में होता है, इसलिए भुजाओं का अनुपात √1 : √${k * k} = 1 : ${k} है, 1 : ${k * k} नहीं।` }; },
  (r) => { const p = ri(r, 2, 9), q = ri(r, 2, 9);
    return { topicId: "ch06-bpt", answer: "हाँ, DE ∥ BC होगा",
      textHi: `"क्यों" वाला सवाल: त्रिभुज ABC में AD/DB = ${p}/${q} और AE/EC = ${p}/${q} है। क्या DE ∥ BC होगा? अगर दोनों अनुपात अलग-अलग होते तो क्या होता — BPT के विलोम की सोच से कारण लिखिए।`,
      textEn: `AD/DB = AE/EC = ${p}/${q}: is DE∥BC? What if ratios differed?`,
      solutionHi: `हाँ — BPT का विलोम कहता है कि बराबर अनुपात में बाँटने वाली रेखा तीसरी भुजा के समांतर होती है। अनुपात अलग होते तो रेखा तिरछी पड़ती, समांतर नहीं रहती।` }; },
  (r) => { const a = ri(r, 5, 12), b = ri(r, 5, 13), c = ri(r, Math.abs(a - b) + 2, a + b - 2), k = ri(r, 2, 6);
    return { topicId: "ch06-similar", answer: "समरूप हैं, सर्वांगसम नहीं",
      textHi: `सोचकर बताओ: एक त्रिभुज की भुजाएँ ${a}, ${b}, ${c} सेमी और दूसरे की ${a * k}, ${b * k}, ${c * k} सेमी हैं। क्या दोनों सर्वांगसम हैं या सिर्फ़ समरूप? दोनों शब्दों का अंतर इसी उदाहरण से समझाइए।`,
      textEn: `Sides ${a},${b},${c} vs ${a * k},${b * k},${c * k}: congruent or only similar?`,
      solutionHi: `आकार एक है पर आकार (size) ${k} गुना अलग है, इसलिए समरूप हैं, सर्वांगसम नहीं — सर्वांगसम में भुजाएँ बिल्कुल बराबर होती हैं।` }; },
);

TEMPLATES.ch08.push(
  // tan diya hai, sin-cos nikaalo (irrational hypotenuse, honest exact form)
  (r) => { const a = ri(r, 2, 15), b = ri(r, 2, 15), h2 = a * a + b * b;
    return { topicId: "ch08-ratios", answer: `sinθ = ${a}/√${h2}, cosθ = ${b}/√${h2}`,
      textHi: `किसी न्यून कोण θ के लिए tanθ = ${a}/${b} है। समकोण त्रिभुज की कल्पना करके sinθ और cosθ निकालिए। कर्ण पूर्णांक न आए तो घबराइए मत — √ के रूप में सही उत्तर लिखिए और कारण बताइए।`,
      textEn: `tanθ=${a}/${b}; find sinθ, cosθ in exact form.`,
      solutionHi: `लंब = ${a}, आधार = ${b} मानने पर कर्ण = √(${a}² + ${b}²) = √${h2}। इसलिए sinθ = ${a}/√${h2}, cosθ = ${b}/√${h2}।` }; },
  // cos diya hai, sin aur tan
  (r) => { const a = ri(r, 2, 20), c = a + ri(r, 1, 15), rest = c * c - a * a;
    return { topicId: "ch08-ratios", answer: `sinθ = √${rest}/${c}, tanθ = √${rest}/${a}`,
      textHi: `अगर cosθ = ${a}/${c} हो, तो sinθ और tanθ निकालिए। पहले सोचिए — आधार और कर्ण में से कौन-सी भुजा ${a} है और कौन-सी ${c}, और लंब कैसे मिलेगा?`,
      textEn: `cosθ=${a}/${c}; find sinθ and tanθ.`,
      solutionHi: `आधार = ${a}, कर्ण = ${c}, इसलिए लंब = √(${c}² − ${a}²) = √${rest}। sinθ = √${rest}/${c}, tanθ = √${rest}/${a}।` }; },
  // Identity with coefficient (galti-proof: answer is the coefficient)
  (r) => { const a = ri(r, 2, 40), kind = pick(r, ["sin²θ + cos²θ", "sec²θ − tan²θ", "cosec²θ − cot²θ"] as const);
    return { topicId: "ch08-identities", answer: String(a),
      textHi: `बिना θ का मान जाने ${a}(${kind}) का मान निकालिए। सोचिए — कोण कुछ भी हो, उत्तर ${a} ही क्यों आता है? सर्वसमिका का नाम लिखकर कारण दीजिए।`,
      textEn: `Evaluate ${a}(${kind}) without knowing θ; why?`,
      solutionHi: `सर्वसमिका से ${kind} = 1 हर कोण के लिए, इसलिए ${a} × 1 = ${a}।` }; },
  // Standard angles expression
  (r) => { const a = ri(r, 2, 30), b = ri(r, 2, 30), val = (a + b) / 2;
    return { topicId: "ch08-standard", answer: String(val),
      textHi: `${a} sin30° + ${b} cos60° का मान निकालिए। sin30° और cos60° बराबर क्यों होते हैं — पूरक कोण की सोच से एक पंक्ति में कारण भी लिखिए।`,
      textEn: `Evaluate ${a} sin30° + ${b} cos60°; why are they equal?`,
      solutionHi: `sin30° = cos60° = 1/2 (30° और 60° पूरक कोण हैं), इसलिए मान = ${a}/2 + ${b}/2 = ${val}।` }; },
  (r) => { const a = ri(r, 2, 24), b = ri(r, 2, 24), val = round2((3 * a + b) / 4);
    return { topicId: "ch08-standard", answer: String(val),
      textHi: `${a} cos²30° + ${b} sin²30° का मान निकालिए। हर मान कहाँ से आया, मानक कोणों की तालिका की सोच से कदम-दर-कदम लिखिए।`,
      textEn: `Evaluate ${a} cos²30° + ${b} sin²30°.`,
      solutionHi: `cos30° = √3/2, इसलिए cos²30° = 3/4; sin²30° = 1/4। मान = ${a}×3/4 + ${b}×1/4 = ${val}।` }; },
  // Complementary angle reverse
  (r) => { const a = ri(r, 12, 78), x = 90 - a, flip = r() < 0.5;
    return { topicId: "ch08-ratios", answer: `${x}°`,
      textHi: flip
        ? `अगर sin x = cos ${a}° हो और x न्यून कोण हो, तो x निकालिए। सोचिए — sin और cos कब एक-दूसरे के बराबर होते हैं?`
        : `अगर cos x = sin ${a}° हो और x न्यून कोण हो, तो x निकालिए। पूरक कोण वाले संबंध से कारण सहित हल कीजिए।`,
      textEn: `Find acute x with ${flip ? `sin x = cos ${a}°` : `cos x = sin ${a}°`}.`,
      solutionHi: `sin(90° − θ) = cosθ होता है, इसलिए x = 90° − ${a}° = ${x}°।` }; },
  // Galti: sin ulta likh diya, 1 se bada aa gaya
  (r) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 3), n = pick(r, NAMES);
    return { topicId: "ch08-ratios", answer: `sinθ = ${frac(p, h)}`,
      textHi: `गलती पकड़ो: समकोण त्रिभुज में लंब ${p * k} सेमी और कर्ण ${h * k} सेमी है। ${n} ने sinθ = ${h * k}/${p * k} लिखा। यह उत्तर देखते ही गलत क्यों लगना चाहिए? सही sinθ निकालकर कारण लिखिए।`,
      textEn: `Perpendicular ${p * k}, hypotenuse ${h * k}; student wrote sinθ=${h * k}/${p * k}. Mistake?`,
      solutionHi: `sinθ = लंब/कर्ण = ${p * k}/${h * k} = ${frac(p, h)}। कर्ण सबसे लंबी भुजा है, इसलिए sinθ कभी 1 से बड़ा नहीं हो सकता — ${h * k}/${p * k} > 1 ही गलती की पहचान है।` }; },
  // Two-concept: (sin+cos)/(sin-cos) from tan
  (r) => { const a = ri(r, 5, 18), b = ri(r, 2, a - 1);
    return { topicId: "ch08-identities", answer: frac(a + b, a - b),
      textHi: `अगर tanθ = ${a}/${b} हो, तो (sinθ + cosθ)/(sinθ − cosθ) का मान निकालिए। तरकीब सोचिए — अंश और हर दोनों को cosθ से भाग देने पर क्या बनता है?`,
      textEn: `tanθ=${a}/${b}; find (sinθ+cosθ)/(sinθ−cosθ).`,
      solutionHi: `अंश-हर को cosθ से भाग देने पर (tanθ + 1)/(tanθ − 1) = (${a}/${b} + 1)/(${a}/${b} − 1) = ${a + b}/${a - b} = ${frac(a + b, a - b)}।` }; },
  // 1 - sin^2 from cos
  (r) => { const a = ri(r, 2, 18), c = a + ri(r, 1, 14);
    return { topicId: "ch08-identities", answer: frac(a * a, c * c),
      textHi: `अगर cosθ = ${a}/${c} हो, तो 1 − sin²θ का मान निकालिए। पहले सोचिए — 1 − sin²θ किसके बराबर होता है और क्यों?`,
      textEn: `cosθ=${a}/${c}; find 1 − sin²θ and say why.`,
      solutionHi: `सर्वसमिका sin²θ + cos²θ = 1 से 1 − sin²θ = cos²θ = (${a}/${c})² = ${frac(a * a, c * c)}।` }; },
  // sec se tan
  (r) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 3);
    return { topicId: "ch08-ratios", answer: `tanθ = ${frac(p, b)}, cosθ = ${frac(b, h)}`,
      textHi: `किसी कोण θ के लिए secθ = ${h * k}/${b * k} है। cosθ और tanθ निकालिए। सोचिए — secθ किसका उल्टा होता है और त्रिभुज की भुजाएँ कैसे मिलेंगी?`,
      textEn: `secθ=${h * k}/${b * k}; find cosθ and tanθ.`,
      solutionHi: `cosθ = 1/secθ = ${frac(b, h)}। आधार ${b}, कर्ण ${h} मानने पर लंब = ${p}, इसलिए tanθ = ${frac(p, b)}।` }; },
  // Real-life ratio: ramp slope
  (r) => { const rise = ri(r, 2, 12), run = ri(r, 5, 30), place = pick(r, PLACES);
    return { topicId: "ch08-ratios", answer: `tanθ = ${frac(rise, run)}`,
      textHi: `${place} पर बनी ढलान ${run} मीटर आगे जाने पर ${rise} मीटर ऊँची उठती है। ढलान का कोण θ हो तो tanθ निकालिए। सोचिए — ढलान ज़्यादा खड़ी होने पर tanθ बढ़ेगा या घटेगा, क्यों?`,
      textEn: `Ramp rises ${rise} m over ${run} m. tanθ? Steeper means?`,
      solutionHi: `tanθ = लंब/आधार = ${rise}/${run} = ${frac(rise, run)}। ऊँचाई का अनुपात बढ़ने से ढलान खड़ी होती है और tanθ बढ़ता है।` }; },
  // Standard angle reverse with coefficient
  (r) => { const a = ri(r, 3, 25);
    return { topicId: "ch08-standard", answer: "45°",
      textHi: `उल्टा सवाल: ${a} tanθ = ${a} है और θ न्यून कोण है। θ निकालिए। सोचिए — tanθ = 1 किस मानक कोण पर होता है और उस त्रिभुज की भुजाएँ कैसी होती हैं?`,
      textEn: `${a} tanθ = ${a}, θ acute. Find θ; what does the triangle look like?`,
      solutionHi: `tanθ = 1, इसलिए θ = 45°। इस कोण पर लंब = आधार होता है, त्रिभुज समद्विबाहु समकोण बनता है।` }; },
);
THINKING_TEMPLATES.ch08.push(
  (r) => { const a = ri(r, 10, 80);
    return { topicId: "ch08-ratios", answer: `sin${a}° = cos${90 - a}°`,
      textHi: `"क्यों" सोचो: sin${a}° और cos${90 - a}° बराबर क्यों होते हैं? एक ही समकोण त्रिभुज के दो न्यून कोणों की सोच से कारण लिखिए, तालिका देखकर नहीं।`,
      textEn: `Why is sin${a}° = cos${90 - a}°? Explain from one triangle.`,
      solutionHi: `एक न्यून कोण का लंब दूसरे न्यून कोण का आधार बन जाता है, और दोनों कोणों का योग 90° है — इसलिए sin${a}° = cos${90 - a}°।` }; },
  (r) => { const a = ri(r, 2, 16), b = ri(r, 2, 16), n = pick(r, NAMES);
    return { topicId: "ch08-ratios", answer: `tanθ = ${frac(a, b)}`,
      textHi: `गलती पकड़ो: समकोण त्रिभुज में लंब ${a} सेमी, आधार ${b} सेमी है। ${n} ने tanθ = ${b}/${a} लिखा (θ आधार के साथ का कोण है)। उसने क्या उल्टा किया? सही tanθ और cotθ दोनों लिखिए।`,
      textEn: `Perpendicular ${a}, base ${b}; student wrote tanθ=${b}/${a}. Correct tanθ, cotθ?`,
      solutionHi: `tanθ = लंब/आधार = ${frac(a, b)} होता है; ${b}/${a} तो cotθ है। विद्यार्थी ने tan और cot आपस में बदल दिए।` }; },
  (r) => { const h = ri(r, 6, 40), p = ri(r, 2, h - 1);
    return { topicId: "ch08-ratios", answer: `sinθ = ${frac(p, h)}, 1 से छोटा`,
      textHi: `सोचकर बताओ: कर्ण ${h} सेमी और लंब ${p} सेमी वाले समकोण त्रिभुज में sinθ कितना होगा? क्या sinθ कभी 1 से बड़ा हो सकता है — कर्ण की खासियत से कारण दीजिए।`,
      textEn: `Hypotenuse ${h}, perpendicular ${p}: sinθ? Can sinθ exceed 1?`,
      solutionHi: `sinθ = ${p}/${h} = ${frac(p, h)}। कर्ण सबसे लंबी भुजा है, लंब उससे छोटा रहता है, इसलिए sinθ हमेशा 1 से छोटा (या बराबर) रहता है।` }; },
  (r) => { const a = ri(r, 2, 20);
    return { topicId: "ch08-identities", answer: `${a} (वही रहता है)`,
      textHi: `पैटर्न सोचो: θ = 30° पर ${a}(sin²θ + cos²θ) = ${a} आता है। θ = 60° कर दें तो मान बदलेगा या वही रहेगा? हिसाब से पहले सोचकर कारण लिखिए, फिर जाँच कीजिए।`,
      textEn: `${a}(sin²θ+cos²θ) at 30° is ${a}; at 60°? Predict, then check.`,
      solutionHi: `sin²θ + cos²θ हर कोण पर 1 रहता है, इसलिए मान ${a} ही रहेगा — कोण बदलने से सर्वसमिका नहीं बदलती।` }; },
);

TEMPLATES.ch09.push(
  (r) => { const d = ri(r, 8, 80), obj = pick(r, ["मीनार", "पेड़", "मकान", "खंभे"] as const), n = pick(r, NAMES);
    return { topicId: "ch09-height-distance", answer: `${d} मीटर`,
      textHi: `${n} ने ${obj} के पाद से ${d} मीटर दूर खड़े होकर शिखर का उन्नयन कोण 45° मापा है। ${obj} की ऊँचाई निकालिए। आकृति शब्दों में बनाकर बताइए कि tan45° यहाँ क्यों काम आया।`,
      textEn: `Elevation 45° from ${d} m: height of the ${obj}?`,
      solutionHi: `tan45° = ऊँचाई/${d} = 1, इसलिए ऊँचाई = ${d} मीटर।` }; },
  (r) => { const d = ri(r, 5, 60), obj = pick(r, ["मीनार", "चिमनी", "पेड़", "मंदिर"] as const);
    return { topicId: "ch09-height-distance", answer: `${d}√3 मीटर`,
      textHi: `${obj} के पाद से ${d} मीटर दूर बिंदु से शिखर का उन्नयन कोण 60° है। ऊँचाई √3 के रूप में निकालिए और सोचिए — कोण 45° से बड़ा होने पर ऊँचाई दूरी से ज़्यादा क्यों आई?`,
      textEn: `Elevation 60° from ${d} m: height in √3 form; why more than distance?`,
      solutionHi: `tan60° = ऊँचाई/${d} = √3, इसलिए ऊँचाई = ${d}√3 मीटर, जो ${d} से ज़्यादा है क्योंकि tan60° > 1।` }; },
  (r) => { const h = ri(r, 5, 60), obj = pick(r, ["खंभे", "मीनार", "मकान", "पेड़"] as const);
    return { topicId: "ch09-height-distance", answer: `${h}√3 मीटर`,
      textHi: `${h} मीटर ऊँचे ${obj} के शिखर का उन्नयन कोण किसी बिंदु से 30° है। वह बिंदु पाद से कितनी दूर है? √3 के रूप में उत्तर दीजिए और कारण लिखिए कि दूरी ऊँचाई से ज़्यादा क्यों है।`,
      textEn: `Height ${h} m, elevation 30°: distance? Why more than height?`,
      solutionHi: `tan30° = ${h}/दूरी = 1/√3, इसलिए दूरी = ${h}√3 मीटर — tan30° < 1 होने से दूरी ऊँचाई से ज़्यादा है।` }; },
  // Shadow change (two angles, same pole)
  (r) => { const h = ri(r, 4, 40);
    return { topicId: "ch09-height-distance", answer: `${h}(√3 − 1) मीटर`,
      textHi: `${h} मीटर ऊँचे खंभे की परछाई सुबह सूर्य के 30° उन्नयन पर लंबी थी, दोपहर को 45° पर छोटी हो गई। दोनों परछाइयों की लंबाई का अंतर निकालिए। सोचिए — सूर्य ऊपर उठने पर परछाई छोटी क्यों होती है?`,
      textEn: `Pole ${h} m; shadow difference between 30° and 45° sun.`,
      solutionHi: `30° पर परछाई = ${h}√3 मीटर, 45° पर = ${h} मीटर। अंतर = ${h}(√3 − 1) मीटर।` }; },
  // Two points same side
  (r) => { const h = ri(r, 6, 50), n = pick(r, NAMES);
    return { topicId: "ch09-height-distance", answer: `${h}(√3 − 1) मीटर`,
      textHi: `${n} मीनार की ओर सीधा चलता है। एक जगह शिखर का उन्नयन कोण 30° था, आगे बढ़ने पर 45° हो गया। मीनार ${h} मीटर ऊँची है। दोनों जगहों के बीच की दूरी निकालिए — पहले दोनों दूरियाँ अलग-अलग सोचिए।`,
      textEn: `Tower ${h} m; elevation changes 30° to 45° walking towards it. Distance walked?`,
      solutionHi: `45° वाली जगह पाद से ${h} मीटर, 30° वाली ${h}√3 मीटर दूर है। चली गई दूरी = ${h}√3 − ${h} = ${h}(√3 − 1) मीटर।` }; },
  // Opposite sides
  (r) => { const h = ri(r, 6, 45);
    return { topicId: "ch09-height-distance", answer: `${h} + ${h}/√3 मीटर`,
      textHi: `मीनार के दोनों ओर आमने-सामने दो विद्यार्थी खड़े हैं। एक ओर से शिखर का उन्नयन कोण 45° और दूसरी ओर से 60° है। मीनार ${h} मीटर ऊँची है। दोनों विद्यार्थियों के बीच की कुल दूरी निकालिए।`,
      textEn: `Tower ${h} m, elevations 45° and 60° from opposite sides. Distance between observers?`,
      solutionHi: `45° वाली दूरी = ${h} मीटर, 60° वाली = ${h}/√3 मीटर। कुल दूरी = ${h} + ${h}/√3 मीटर।` }; },
  // Kite string
  (r) => { const L = 2 * ri(r, 10, 60), n = pick(r, NAMES);
    return { topicId: "ch09-height-distance", answer: `${L / 2}√3 मीटर`,
      textHi: `${n} की पतंग की डोरी ${L} मीटर लंबी है और ज़मीन से 60° का कोण बनाती है (डोरी सीधी मानी जाए)। पतंग ज़मीन से कितनी ऊँची है? सोचिए — यहाँ tan क्यों नहीं, sin क्यों लगेगा?`,
      textEn: `Kite string ${L} m at 60°: height? Why sin, not tan?`,
      solutionHi: `डोरी कर्ण है, इसलिए sin60° = ऊँचाई/${L} = √3/2, ऊँचाई = ${L / 2}√3 मीटर।` }; },
  // Ladder against wall
  (r) => { const d = ri(r, 3, 15);
    return { topicId: "ch09-height-distance", answer: `सीढ़ी ${2 * d} मीटर, ऊँचाई ${d}√3 मीटर`,
      textHi: `सीढ़ी का निचला सिरा दीवार से ${d} मीटर दूर है और सीढ़ी ज़मीन से 60° का कोण बनाती है। सीढ़ी की लंबाई और वह दीवार पर कितनी ऊँचाई तक पहुँचेगी — दोनों निकालिए।`,
      textEn: `Ladder foot ${d} m from wall, angle 60°: ladder length and reach height?`,
      solutionHi: `cos60° = ${d}/सीढ़ी = 1/2, सीढ़ी = ${2 * d} मीटर। ऊँचाई = ${d} × tan60° = ${d}√3 मीटर।` }; },
  // Depression from cliff
  (r) => { const h = ri(r, 10, 70);
    return { topicId: "ch09-height-distance", answer: `${h}√3 मीटर`,
      textHi: `${h} मीटर ऊँची चट्टान के शिखर से नदी में खड़ी नाव का अवनमन कोण 30° है। नाव चट्टान के पाद से कितनी दूर है? अवनमन कोण और उन्नयन कोण बराबर क्यों माने जाते हैं — कारण भी लिखिए।`,
      textEn: `Cliff ${h} m, depression to boat 30°: distance? Why depression = elevation?`,
      solutionHi: `समांतर रेखाओं के एकांतर कोण बराबर होते हैं, इसलिए नाव से उन्नयन भी 30° है। tan30° = ${h}/दूरी, दूरी = ${h}√3 मीटर।` }; },
  // Eye/platform height added
  (r) => { const p = ri(r, 2, 12), d = ri(r, 10, 60), n = pick(r, NAMES);
    return { topicId: "ch09-height-distance", answer: `${p + d} मीटर`,
      textHi: `${n} ${p} मीटर ऊँचे चबूतरे पर खड़ा होकर सामने के मकान के शिखर का उन्नयन कोण 45° मापता है। चबूतरे से मकान की दूरी ${d} मीटर है। मकान की कुल ऊँचाई निकालिए — चबूतरे की ऊँचाई जोड़ना क्यों ज़रूरी है, सोचकर लिखिए।`,
      textEn: `Platform ${p} m, distance ${d} m, elevation 45°: total building height?`,
      solutionHi: `आँख के स्तर से ऊपर का हिस्सा = ${d} × tan45° = ${d} मीटर। कुल ऊँचाई = ${p} + ${d} = ${p + d} मीटर।` }; },
  // Two buildings depression
  (r) => { const small = ri(r, 5, 25), diff = ri(r, 4, 20), big = small + diff;
    return { topicId: "ch09-height-distance", answer: `${diff} मीटर`,
      textHi: `दो मकान आमने-सामने हैं — एक ${big} मीटर और दूसरा ${small} मीटर ऊँचा। ऊँचे मकान की छत से छोटे मकान की छत का अवनमन कोण 45° है। दोनों मकानों के बीच की दूरी निकालिए। सोचिए — हिसाब में ऊँचाइयों का अंतर ही क्यों आया?`,
      textEn: `Buildings ${big} m and ${small} m, depression 45° between roofs: distance apart?`,
      solutionHi: `छतों के स्तर का अंतर = ${big} − ${small} = ${diff} मीटर। tan45° = ${diff}/दूरी = 1, दूरी = ${diff} मीटर।` }; },
  // Broken tree
  (r) => { const d = ri(r, 4, 30);
    return { topicId: "ch09-height-distance", answer: `${d}√3 मीटर`,
      textHi: `आँधी में पेड़ टूटकर उसका शिखर ज़मीन को पाद से ${d} मीटर दूर छूता है और ज़मीन से 30° का कोण बनाता है। पेड़ की मूल (टूटने से पहले की) ऊँचाई निकालिए — खड़ा हिस्सा और टूटा हिस्सा अलग-अलग सोचिए।`,
      textEn: `Broken tree top touches ground ${d} m away at 30°: original height?`,
      solutionHi: `खड़ा हिस्सा = ${d}/√3 मीटर, टूटा हिस्सा = (2 × ${d})/√3 मीटर। कुल = (3 × ${d})/√3 = ${d}√3 मीटर।` }; },
  // Reverse: angle from height and distance
  (r) => { const h = ri(r, 6, 60), flip = r() < 0.5;
    return { topicId: "ch09-height-distance", answer: flip ? "45°" : "30°",
      textHi: flip
        ? `उल्टा सवाल: ${h} मीटर ऊँची मीनार के पाद से ${h} मीटर दूर खड़े विद्यार्थी को शिखर का उन्नयन कोण कितना दिखेगा? tan के मान से कोण पहचानिए।`
        : `उल्टा सवाल: ${h} मीटर ऊँची मीनार के पाद से ${h}√3 मीटर दूर खड़े विद्यार्थी को शिखर का उन्नयन कोण कितना दिखेगा? tan के मान से कोण पहचानिए।`,
      textEn: `Reverse: height ${h} m, distance ${flip ? h : `${h}√3`} m — elevation angle?`,
      solutionHi: flip
        ? `tan(कोण) = ${h}/${h} = 1, इसलिए कोण = 45°।`
        : `tan(कोण) = ${h}/(${h}√3) = 1/√3, इसलिए कोण = 30°।` }; },
);
THINKING_TEMPLATES.ch09.push(
  (r) => { const h = ri(r, 8, 60), n = pick(r, NAMES);
    return { topicId: "ch09-height-distance", answer: "कोण बढ़ेगा",
      textHi: `असली ज़िंदगी की सोच: ${n} ${h} मीटर ऊँची मीनार की ओर चलते-चलते पाद के बिल्कुल पास पहुँच जाए, तो शिखर का उन्नयन कोण किस ओर जाएगा — 90° की ओर या 0° की ओर? tan की सोच से कारण लिखिए।`,
      textEn: `Walking right up to a ${h} m tower: elevation angle towards 90° or 0°? Why?`,
      solutionHi: `दूरी घटने से tan(कोण) = ${h}/दूरी बढ़ता जाता है, इसलिए कोण 90° की ओर बढ़ेगा — सिर उठाकर सीधा ऊपर देखना पड़ेगा।` }; },
  (r) => { const d = ri(r, 10, 60), n = pick(r, NAMES);
    return { topicId: "ch09-height-distance", answer: `${d} मीटर (tan से)`,
      textHi: `गलती पकड़ो: मीनार के पाद से ${d} मीटर दूर उन्नयन कोण 45° है। ${n} ने ऊँचाई के लिए sin45° = ऊँचाई/${d} लिख दिया। गलती कहाँ है? सही ऊँचाई निकालकर बताइए कि sin कब लगता है और tan कब।`,
      textEn: `Distance ${d} m, 45°; student used sin instead of tan. Mistake and correct height?`,
      solutionHi: `${d} मीटर आधार है, कर्ण नहीं — इसलिए tan45° = ऊँचाई/${d} लगेगा, ऊँचाई = ${d} मीटर। sin तब लगता है जब कर्ण दिया हो।` }; },
  (r) => { const stick = ri(r, 2, 8), s1 = ri(r, 2, 10), k = ri(r, 3, 9), n = pick(r, NAMES);
    return { topicId: "ch09-height-distance", answer: `${stick * k} मीटर`,
      textHi: `दो अध्याय एक साथ: ${n} के पास कोण मापने का यंत्र नहीं है। उसने ${stick} मीटर की छड़ी की परछाई ${s1} मीटर और मीनार की परछाई ${s1 * k} मीटर मापी। मीनार की ऊँचाई निकालिए और बताइए — यह तरीका त्रिकोणमिति से कैसे जुड़ता है?`,
      textEn: `No angle instrument: stick ${stick} m shadow ${s1} m, tower shadow ${s1 * k} m. Height? Link to trig?`,
      solutionHi: `परछाइयों का अनुपात ऊँचाइयों का अनुपात है (समरूप त्रिभुज / एक ही tan): ऊँचाई = ${stick} × ${s1 * k}/${s1} = ${stick * k} मीटर।` }; },
  (r) => { const h = ri(r, 10, 50);
    return { topicId: "ch09-height-distance", answer: "दोपहर को सबसे छोटी",
      textHi: `सोचो: ${h} मीटर ऊँचे खंभे की परछाई दिन भर में सबसे छोटी कब होगी — सुबह, दोपहर या शाम? सूर्य के उन्नयन कोण और tan के संबंध से कारण लिखिए, हिसाब किए बिना।`,
      textEn: `When is a ${h} m pole's shadow shortest? Reason with tan, no calculation.`,
      solutionHi: `दोपहर को सूर्य सबसे ऊपर होता है, उन्नयन कोण सबसे बड़ा, tan सबसे बड़ा — परछाई = ${h}/tan(कोण) सबसे छोटी होगी।` }; },
);

TEMPLATES.ch10.push(
  // Tangent length, triples scaled
  (r) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 7), swap = r() < 0.5, rad = (swap ? b : p) * k, tan = (swap ? p : b) * k;
    return { topicId: "ch10-tangent", answer: `${tan} सेमी`,
      textHi: `वृत्त की त्रिज्या ${rad} सेमी है। केंद्र से ${h * k} सेमी दूर स्थित बिंदु से स्पर्श रेखा खींची गई है। उसकी लंबाई निकालिए। स्पर्श बिंदु पर त्रिज्या और स्पर्श रेखा के बीच का कोण कितना होता है — हल में उसका उपयोग कहाँ हुआ, लिखिए।`,
      textEn: `Radius ${rad}, centre distance ${h * k}: tangent length? Where is the right angle used?`,
      solutionHi: `त्रिज्या स्पर्श रेखा पर लंब (90°) होती है, इसलिए स्पर्श रेखा = √(${h * k}² − ${rad}²) = ${tan} सेमी।` }; },
  // Reverse: tangent + radius -> distance
  (r) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 7);
    return { topicId: "ch10-tangent", answer: `${h * k} सेमी`,
      textHi: `उल्टा सवाल: वृत्त की त्रिज्या ${p * k} सेमी है और बाह्य बिंदु से खींची स्पर्श रेखा ${b * k} सेमी लंबी है। वह बिंदु केंद्र से कितनी दूर है? समकोण त्रिभुज पहचानकर हल कीजिए।`,
      textEn: `Radius ${p * k}, tangent ${b * k}: distance of point from centre?`,
      solutionHi: `केंद्र से दूरी कर्ण है: √(${p * k}² + ${b * k}²) = ${h * k} सेमी।` }; },
  // Angle chase in tangent triangle
  (r) => { const a = ri(r, 20, 70), rad = ri(r, 3, 15);
    return { topicId: "ch10-tangent", answer: `${90 - a}°`,
      textHi: `वृत्त (त्रिज्या ${rad} सेमी) के केंद्र O से बाह्य बिंदु P तक रेखा खींची गई, PA स्पर्श रेखा है। अगर ∠APO = ${a}° हो, तो ∠AOP निकालिए। सोचिए — त्रिभुज OAP में कौन-सा कोण पहले से तय है और क्यों?`,
      textEn: `Tangent PA, radius ${rad}, angle APO=${a}°. Find angle AOP.`,
      solutionHi: `∠OAP = 90° (त्रिज्या ⟂ स्पर्श रेखा), इसलिए ∠AOP = 180° − 90° − ${a}° = ${90 - a}°।` }; },
  // Angle between tangents <-> angle between radii
  (r) => { const a = 2 * ri(r, 20, 70);
    return { topicId: "ch10-two-tangents", answer: `${180 - a}°`,
      textHi: `बाह्य बिंदु से खींची दो स्पर्श रेखाओं के बीच का कोण ${a}° है। दोनों स्पर्श बिंदुओं पर खींची त्रिज्याओं के बीच का कोण निकालिए। चतुर्भुज के कोणों के योग से कारण लिखिए।`,
      textEn: `Angle between tangents ${a}°: angle between radii? Use quadrilateral angle sum.`,
      solutionHi: `चतुर्भुज में दो कोण 90°-90° हैं, इसलिए त्रिज्याओं का कोण = 360° − 90° − 90° − ${a}° = ${180 - a}°।` }; },
  // Perimeter of OAPB
  (r) => { const rad = ri(r, 3, 18), t = ri(r, 4, 25);
    return { topicId: "ch10-two-tangents", answer: `${2 * rad + 2 * t} सेमी`,
      textHi: `वृत्त की त्रिज्या ${rad} सेमी है। बाह्य बिंदु P से दो स्पर्श रेखाएँ PA और PB खींची गईं, PA = ${t} सेमी है। चतुर्भुज OAPB का परिमाप निकालिए। PB अलग से मापे बिना कैसे पता चला — कारण लिखिए।`,
      textEn: `Radius ${rad}, tangent PA=${t}: perimeter of OAPB? Why is PB known?`,
      solutionHi: `एक ही बाह्य बिंदु से स्पर्श रेखाएँ बराबर होती हैं, PB = ${t} सेमी। परिमाप = ${rad} + ${t} + ${rad} + ${t} = ${2 * rad + 2 * t} सेमी।` }; },
  // Circumscribed triangle tangent lengths
  (r) => { const x = ri(r, 2, 12), y = ri(r, 2, 12), z = ri(r, 2, 12);
    return { topicId: "ch10-two-tangents", answer: `परिमाप ${2 * (x + y + z)} सेमी`,
      textHi: `त्रिभुज ABC के अंदर वृत्त तीनों भुजाओं को स्पर्श करता है। शीर्ष A से स्पर्श रेखा की लंबाई ${x} सेमी, B से ${y} सेमी और C से ${z} सेमी है। त्रिभुज का परिमाप निकालिए। हर शीर्ष से दो स्पर्श रेखाएँ बराबर क्यों होती हैं — सोचकर लिखिए।`,
      textEn: `Incircle tangent lengths ${x}, ${y}, ${z}: triangle perimeter?`,
      solutionHi: `भुजाएँ ${x + y}, ${y + z}, ${z + x} सेमी बनती हैं, परिमाप = 2(${x} + ${y} + ${z}) = ${2 * (x + y + z)} सेमी।` }; },
  // Concentric circles: chord tangent to inner circle
  (r) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 6);
    return { topicId: "ch10-tangent", answer: `${2 * b * k} सेमी`,
      textHi: `दो संकेंद्रीय वृत्तों की त्रिज्याएँ ${h * k} सेमी और ${p * k} सेमी हैं। बड़े वृत्त की वह जीवा जो छोटे वृत्त को स्पर्श करती है, उसकी लंबाई निकालिए। सोचिए — केंद्र से जीवा पर लंब क्यों आधा बाँटता है?`,
      textEn: `Concentric radii ${h * k} and ${p * k}: chord of big circle tangent to small?`,
      solutionHi: `स्पर्श बिंदु पर त्रिज्या जीवा पर लंब है, आधी जीवा = √(${h * k}² − ${p * k}²) = ${b * k} सेमी, पूरी जीवा = ${2 * b * k} सेमी।` }; },
  // Parallel tangents distance = diameter, plus circumference (two-concept)
  (r) => { const rad = 7 * ri(r, 1, 6);
    return { topicId: "ch10-tangent", answer: `दूरी ${2 * rad} सेमी, परिधि ${round2(2 * (22 / 7) * rad)} सेमी`,
      textHi: `त्रिज्या ${rad} सेमी वाले वृत्त की दो समांतर स्पर्श रेखाओं के बीच की दूरी निकालिए (π = 22/7 लेकर वृत्त की परिधि भी)। सोचिए — समांतर स्पर्श रेखाएँ व्यास के सिरों पर ही क्यों होती हैं?`,
      textEn: `Radius ${rad}: distance between parallel tangents and circumference (π=22/7)?`,
      solutionHi: `समांतर स्पर्श रेखाएँ व्यास के दोनों सिरों पर होती हैं, दूरी = ${2 * rad} सेमी। परिधि = 2 × (22/7) × ${rad} = ${round2(2 * (22 / 7) * rad)} सेमी।` }; },
  // Tangent length non-triple, decimal answer
  (r) => { const rad = ri(r, 3, 20), dist = rad + ri(r, 2, 25), len = round2(Math.sqrt(dist * dist - rad * rad));
    return { topicId: "ch10-tangent", answer: `${len} सेमी (लगभग)`,
      textHi: `वृत्त की त्रिज्या ${rad} सेमी है और बाह्य बिंदु केंद्र से ${dist} सेमी दूर है। स्पर्श रेखा की लंबाई दशमलव में (लगभग) निकालिए। पहले आकृति सोचिए — समकोण कहाँ बनेगा और कर्ण कौन-सी भुजा है?`,
      textEn: `Radius ${rad}, distance ${dist}: tangent length approx? Which side is hypotenuse?`,
      solutionHi: `स्पर्श रेखा = √(${dist}² − ${rad}²) = √${dist * dist - rad * rad} ≈ ${len} सेमी। केंद्र से दूरी ही कर्ण है।` }; },
  // Wheel on road: tangent + one revolution distance
  (r) => { const rad = 7 * ri(r, 2, 5), rev = ri(r, 3, 20), circ = 2 * (22 / 7) * rad;
    return { topicId: "ch10-tangent", answer: `${round2(circ * rev / 100)} मीटर`,
      textHi: `साइकिल के पहिए की त्रिज्या ${rad} सेमी है। सड़क पहिए को एक बिंदु पर स्पर्श करती है — वहाँ त्रिज्या सड़क से कितना कोण बनाती है? पहिया ${rev} चक्कर लगाए तो साइकिल कितने मीटर आगे बढ़ेगी (π = 22/7)?`,
      textEn: `Wheel radius ${rad} cm, ${rev} revolutions: distance? Angle radius-road?`,
      solutionHi: `स्पर्श बिंदु पर त्रिज्या सड़क पर लंब (90°) होती है। एक चक्कर = परिधि ${round2(circ)} सेमी, ${rev} चक्कर = ${round2(circ * rev / 100)} मीटर।` }; },
);
THINKING_TEMPLATES.ch10.push(
  (r) => { const rad = ri(r, 3, 20), t = ri(r, 4, 30), n = pick(r, NAMES);
    return { topicId: "ch10-two-tangents", answer: `दोनों ${t} सेमी`,
      textHi: `गलती पकड़ो: त्रिज्या ${rad} सेमी वाले वृत्त के बाह्य बिंदु P से PA = ${t} सेमी स्पर्श रेखा है। ${n} कहता है "PB दूसरी ओर है, इसलिए वह PA से लंबी होगी।" सही बात क्या है — सर्वांगसम त्रिभुज की सोच से कारण लिखिए।`,
      textEn: `Radius ${rad}, PA=${t}; student claims PB longer. Correct fact and reason?`,
      solutionHi: `दोनों समकोण त्रिभुजों में कर्ण OP उभयनिष्ठ और त्रिज्या ${rad} बराबर है, इसलिए त्रिभुज सर्वांगसम हैं और PB = PA = ${t} सेमी।` }; },
  (r) => { const rad = ri(r, 4, 25);
    return { topicId: "ch10-tangent", answer: "सिर्फ़ एक स्पर्श रेखा",
      textHi: `"क्यों" सोचो: त्रिज्या ${rad} सेमी वाले वृत्त के किसी बिंदु पर कितनी स्पर्श रेखाएँ खींची जा सकती हैं — एक या कई? त्रिज्या पर लंब रेखा एक ही क्यों होती है, इस सोच से कारण लिखिए।`,
      textEn: `How many tangents at one point of a circle (radius ${rad})? Why only one?`,
      solutionHi: `स्पर्श रेखा त्रिज्या पर लंब होती है और किसी बिंदु से दी गई रेखा पर लंब एक ही खींचा जा सकता है, इसलिए स्पर्श रेखा भी एक ही होगी।` }; },
  (r) => { const a = ri(r, 30, 150);
    return { topicId: "ch10-two-tangents", answer: `${180 - a}°`,
      textHi: `उल्टा सवाल: दो त्रिज्याओं के बीच का कोण ${a}° है (स्पर्श बिंदुओं पर)। बाह्य बिंदु से खींची स्पर्श रेखाओं के बीच का कोण निकालिए। दोनों कोणों का योग हमेशा 180° क्यों रहता है — कारण लिखिए।`,
      textEn: `Angle between radii ${a}°: angle between tangents? Why sum 180°?`,
      solutionHi: `चतुर्भुज के बाकी दो कोण 90°-90° हैं, इसलिए स्पर्श रेखाओं का कोण = 180° − ${a}° = ${180 - a}°।` }; },
  (r) => { const rad = ri(r, 3, 18), extra = ri(r, 2, 20);
    return { topicId: "ch10-tangent", answer: "स्पर्श रेखा लंबी होगी",
      textHi: `सोचकर बताओ: त्रिज्या ${rad} सेमी वाले वृत्त से बाह्य बिंदु को और ${extra} सेमी दूर ले जाएँ तो स्पर्श रेखा की लंबाई बढ़ेगी या घटेगी? पाइथागोरस की सोच से बिना हिसाब किए कारण लिखिए।`,
      textEn: `Point moved ${extra} cm farther from circle radius ${rad}: tangent longer or shorter?`,
      solutionHi: `स्पर्श रेखा² = (केंद्र-दूरी)² − ${rad}²। दूरी बढ़ने से दायाँ पक्ष बढ़ता है, इसलिए स्पर्श रेखा लंबी होगी।` }; },
);

TEMPLATES.ch12.push(
  // Arc length
  (r) => { const rad = 7 * ri(r, 1, 6), ang = pick(r, [30, 45, 60, 90, 120, 135, 150, 180, 210, 240, 270, 300, 330]);
    const arc = round2((ang / 360) * 2 * (22 / 7) * rad);
    return { topicId: "ch12-sector", answer: `${arc} सेमी`,
      textHi: `त्रिज्या ${rad} सेमी वाले वृत्त के ${ang}° कोण वाले त्रिज्यखंड के चाप की लंबाई निकालिए (π = 22/7)। सोचिए — चाप पूरी परिधि का कौन-सा भाग है?`,
      textEn: `Arc length: r=${rad}, θ=${ang}° (π=22/7).`,
      solutionHi: `चाप = (${ang}/360) × 2 × (22/7) × ${rad} = ${arc} सेमी — परिधि का ${ang}/360 भाग।` }; },
  // Sector area, wide radius (π=3.14)
  (r) => { const rad = ri(r, 3, 28), ang = pick(r, [30, 45, 60, 90, 120, 150, 180, 240, 270, 300]);
    const area = round2((ang / 360) * 3.14 * rad * rad), n = pick(r, NAMES);
    return { topicId: "ch12-sector", answer: `${area} सेमी²`,
      textHi: `${n} त्रिज्या ${rad} सेमी वाले गोल कागज़ से ${ang}° का त्रिज्यखंड (पंखे जैसा टुकड़ा) काटता है। उस टुकड़े का क्षेत्रफल निकालिए (π = 3.14)। सूत्र में ${ang}/360 क्यों आया — एक पंक्ति में समझाइए।`,
      textEn: `Sector area r=${rad}, θ=${ang}° (π=3.14); why θ/360?`,
      solutionHi: `क्षेत्रफल = (${ang}/360) × 3.14 × ${rad}² = ${area} सेमी²। पूरा वृत्त 360° का होता है, टुकड़ा उसका ${ang}/360 भाग है।` }; },
  // Segment area 60/90/120
  (r) => { const rad = ri(r, 4, 30), ang = pick(r, [60, 90, 120]);
    const sector = (ang / 360) * 3.14 * rad * rad;
    const tri = ang === 90 ? (rad * rad) / 2 : (1.732 / 4) * rad * rad;
    const seg = round2(sector - tri);
    return { topicId: "ch12-segment", answer: `${seg} सेमी² (लगभग)`,
      textHi: `त्रिज्या ${rad} सेमी वाले वृत्त में ${ang}° कोण वाले वृत्तखंड (segment) का क्षेत्रफल निकालिए (π = 3.14, √3 ≈ 1.732)। सोचिए — वृत्तखंड त्रिज्यखंड से छोटा क्यों होता है, बीच में क्या घटता है?`,
      textEn: `Segment area r=${rad}, θ=${ang}°; why smaller than sector?`,
      solutionHi: `वृत्तखंड = त्रिज्यखंड − त्रिभुज = ${round2(sector)} − ${round2(tri)} ≈ ${seg} सेमी²। त्रिज्याओं और जीवा से बना त्रिभुज घट जाता है।` }; },
  // Annulus (ring)
  (r) => { const inner = ri(r, 3, 20), outer = inner + ri(r, 2, 15);
    const area = round2(3.14 * (outer * outer - inner * inner)), place = pick(r, PLACES);
    return { topicId: "ch12-combination", answer: `${area} सेमी²`,
      textHi: `${place} पर गोल घेरे (ring) की बाहरी त्रिज्या ${outer} सेमी और अंदर की खाली जगह की त्रिज्या ${inner} सेमी है। घेरे के पदार्थ का क्षेत्रफल निकालिए (π = 3.14)। सोचिए — बड़े वृत्त में से क्या घटाना पड़ेगा?`,
      textEn: `Ring outer ${outer}, inner ${inner}: area (π=3.14)?`,
      solutionHi: `क्षेत्रफल = π(${outer}² − ${inner}²) = 3.14 × ${outer * outer - inner * inner} = ${area} सेमी²।` }; },
  // Square minus circle (shaded)
  (r) => { const rad = ri(r, 3, 25), side = 2 * rad;
    const shaded = round2(side * side - 3.14 * rad * rad);
    return { topicId: "ch12-combination", answer: `${shaded} सेमी²`,
      textHi: `${side} सेमी भुजा वाले वर्ग के अंदर ठीक फिट बैठता वृत्त बना है (चारों भुजाओं को छूता है)। वृत्त के बाहर पर वर्ग के अंदर बचे कोनों का कुल क्षेत्रफल निकालिए (π = 3.14)। वृत्त की त्रिज्या भुजा की आधी क्यों है — सोचकर लिखिए।`,
      textEn: `Square side ${side}, inscribed circle: corner area left (π=3.14)?`,
      solutionHi: `त्रिज्या = ${side}/2 = ${rad} सेमी। बचा क्षेत्रफल = ${side}² − 3.14 × ${rad}² = ${shaded} सेमी²।` }; },
  // Wheel revolutions
  (r) => { const rad = 7 * ri(r, 2, 7), rev = ri(r, 20, 200), circ = 2 * (22 / 7) * rad, dist = round2(circ * rev / 100);
    return { topicId: "ch12-sector", answer: `${rev} चक्कर`,
      textHi: `पहिए की त्रिज्या ${rad} सेमी है। वह ${dist} मीटर दूरी तय करता है। पहिए ने कितने चक्कर लगाए (π = 22/7)? सोचिए — एक चक्कर में पहिया कितनी दूरी तय करता है?`,
      textEn: `Wheel radius ${rad} cm covers ${dist} m: revolutions (π=22/7)?`,
      solutionHi: `एक चक्कर = परिधि = 2 × (22/7) × ${rad} = ${round2(circ)} सेमी। चक्कर = ${dist * 100}/${round2(circ)} = ${rev}।` }; },
  // Minute hand sweep
  (r) => { const rad = ri(r, 4, 20), mins = 5 * ri(r, 1, 11), ang = 6 * mins;
    const area = round2((ang / 360) * 3.14 * rad * rad);
    return { topicId: "ch12-sector", answer: `${area} सेमी²`,
      textHi: `घड़ी की मिनट वाली सुई ${rad} सेमी लंबी है। ${mins} मिनट में सुई कितना क्षेत्रफल बुहारती (sweep करती) है (π = 3.14)? पहले सोचिए — ${mins} मिनट में सुई कितने डिग्री घूमेगी?`,
      textEn: `Minute hand ${rad} cm, ${mins} minutes: swept area (π=3.14)?`,
      solutionHi: `मिनट सुई 1 मिनट में 6° घूमती है, ${mins} मिनट में ${ang}°। क्षेत्रफल = (${ang}/360) × 3.14 × ${rad}² = ${area} सेमी²।` }; },
  // Sector perimeter
  (r) => { const rad = 7 * ri(r, 1, 5), ang = pick(r, [60, 90, 120, 180, 270]);
    const arc = round2((ang / 360) * 2 * (22 / 7) * rad);
    return { topicId: "ch12-sector", answer: `${round2(arc + 2 * rad)} सेमी`,
      textHi: `त्रिज्या ${rad} सेमी और कोण ${ang}° वाले त्रिज्यखंड का परिमाप निकालिए (π = 22/7)। सोचिए — परिमाप में चाप के अलावा और कौन-सी दो भुजाएँ जुड़ती हैं?`,
      textEn: `Sector perimeter r=${rad}, θ=${ang}° (π=22/7)?`,
      solutionHi: `चाप = ${arc} सेमी, दो त्रिज्याएँ = ${2 * rad} सेमी। परिमाप = ${arc} + ${2 * rad} = ${round2(arc + 2 * rad)} सेमी।` }; },
  // Grazing cow at corner (quarter circle)
  (r) => { const rope = ri(r, 5, 35), area = round2(0.25 * 3.14 * rope * rope), n = pick(r, NAMES);
    return { topicId: "ch12-sector", answer: `${area} मी²`,
      textHi: `${n} की गाय खेत के कोने पर ${rope} मीटर लंबी रस्सी से बँधी है और खेत के अंदर ही घूम सकती है। गाय कितने क्षेत्रफल की घास खा सकती है (π = 3.14)? कोने पर बँधने से वृत्त का कौन-सा भाग बनता है — सोचकर लिखिए।`,
      textEn: `Cow tied at field corner, rope ${rope} m: grazing area (π=3.14)?`,
      solutionHi: `कोने पर चौथाई वृत्त बनता है: क्षेत्रफल = (90/360) × 3.14 × ${rope}² = ${area} मी²।` }; },
  // Area ratio vs radius ratio
  (r) => { const rad = ri(r, 3, 15), k = ri(r, 2, 6);
    return { topicId: "ch12-combination", answer: `क्षेत्रफल अनुपात 1:${k * k}, परिधि अनुपात 1:${k}`,
      textHi: `दो वृत्तों की त्रिज्याएँ ${rad} सेमी और ${rad * k} सेमी हैं। उनके क्षेत्रफलों का अनुपात और परिधियों का अनुपात निकालिए। दोनों अनुपात अलग क्यों आए — सूत्रों में r और r² की सोच से कारण लिखिए।`,
      textEn: `Radii ${rad} and ${rad * k}: area ratio vs circumference ratio; why different?`,
      solutionHi: `परिधि r के अनुपात में (1:${k}), क्षेत्रफल r² के अनुपात में (1:${k * k}) बढ़ता है।` }; },
  // Reverse: circumference to radius/area
  (r) => { const rad = 7 * ri(r, 1, 8), circ = round2(2 * (22 / 7) * rad), area = round2((22 / 7) * rad * rad);
    return { topicId: "ch12-sector", answer: `त्रिज्या ${rad} सेमी, क्षेत्रफल ${area} सेमी²`,
      textHi: `उल्टा सवाल: किसी वृत्त की परिधि ${circ} सेमी है (π = 22/7)। उसकी त्रिज्या और क्षेत्रफल निकालिए। पहले त्रिज्या क्यों निकालनी पड़ी — सोचकर क्रम लिखिए।`,
      textEn: `Reverse: circumference ${circ} cm (π=22/7); radius and area?`,
      solutionHi: `2 × (22/7) × r = ${circ} से r = ${rad} सेमी। क्षेत्रफल = (22/7) × ${rad}² = ${area} सेमी²।` }; },
);
THINKING_TEMPLATES.ch12.push(
  (r) => { const rad = ri(r, 4, 24), ang = pick(r, [60, 90, 120, 180]), n = pick(r, NAMES);
    const correct = round2((ang / 360) * 3.14 * rad * rad);
    return { topicId: "ch12-sector", answer: `${correct} सेमी²`,
      textHi: `गलती पकड़ो: त्रिज्या ${rad} सेमी, कोण ${ang}° वाले त्रिज्यखंड के लिए ${n} ने सूत्र में r की जगह व्यास ${2 * rad} रख दिया। उत्तर कितना गुना बड़ा आया होगा? सही क्षेत्रफल निकालिए (π = 3.14) और गलती का असर समझाइए।`,
      textEn: `Student used diameter ${2 * rad} instead of radius ${rad} in sector (θ=${ang}°). Correct area? How many times too big?`,
      solutionHi: `सही क्षेत्रफल = (${ang}/360) × 3.14 × ${rad}² = ${correct} सेमी²। व्यास रखने से r² चार गुना हो जाता है, उत्तर 4 गुना बड़ा आता है।` }; },
  (r) => { const rad = ri(r, 5, 30);
    return { topicId: "ch12-segment", answer: "वृत्तखंड छोटा होगा",
      textHi: `सोचो: त्रिज्या ${rad} सेमी वाले वृत्त में एक ही कोण के लिए त्रिज्यखंड और वृत्तखंड में से कौन छोटा होगा और क्यों? आकृति मन में बनाकर अंतर का कारण लिखिए।`,
      textEn: `Same angle, radius ${rad}: sector vs segment, which is smaller and why?`,
      solutionHi: `वृत्तखंड = त्रिज्यखंड − त्रिभुज, इसलिए वृत्तखंड हमेशा छोटा होगा — जीवा और त्रिज्याओं के बीच का त्रिभुज उसमें नहीं आता।` }; },
  (r) => { const rad = ri(r, 3, 20), k = ri(r, 2, 5);
    return { topicId: "ch12-sector", answer: `${k * k} गुना`,
      textHi: `पैटर्न सोचो: त्रिज्या ${rad} सेमी वाले वृत्त की त्रिज्या ${k} गुनी कर दी जाए तो क्षेत्रफल कितना गुना होगा? परिधि कितनी गुनी होगी? दोनों में अंतर क्यों है — कारण लिखिए।`,
      textEn: `Radius ${rad} multiplied by ${k}: area and circumference multipliers; why different?`,
      solutionHi: `क्षेत्रफल में r² आता है, इसलिए ${k * k} गुना; परिधि में सिर्फ़ r, इसलिए ${k} गुना।` }; },
  (r) => { const rad = ri(r, 5, 16);
    return { topicId: "ch12-sector", answer: `${round2(0.5 * 3.14 * rad * rad)} सेमी²`,
      textHi: `असली सोच: ${rad} सेमी त्रिज्या की गोल रोटी को ठीक बीच से काटकर दो बराबर अर्धवृत्त बनाए गए। एक अर्धवृत्त का क्षेत्रफल निकालिए (π = 3.14)। सोचिए — काटने से कुल क्षेत्रफल बदला या वही रहा?`,
      textEn: `Round roti radius ${rad} cut in half: area of one semicircle (π=3.14)? Did total area change?`,
      solutionHi: `एक अर्धवृत्त = (1/2) × 3.14 × ${rad}² = ${round2(0.5 * 3.14 * rad * rad)} सेमी²। काटने से कुल क्षेत्रफल वही रहता है, सिर्फ़ आकार बँटता है।` }; },
);

TEMPLATES.ch13.push(
  // Cuboid volume / TSA
  (r) => { const l = ri(r, 4, 25), b = ri(r, 3, 20), h = ri(r, 3, 18), askVol = r() < 0.5;
    return { topicId: "ch13-combination", answer: askVol ? `${l * b * h} सेमी³` : `${2 * (l * b + b * h + h * l)} सेमी²`,
      textHi: askVol
        ? `${l} सेमी × ${b} सेमी × ${h} सेमी के घनाभाकार डिब्बे में कितनी जगह (आयतन) है? लीटर में भी बदलिए (1000 सेमी³ = 1 लीटर) और सोचिए — आयतन में तीनों भुजाएँ गुणा क्यों होती हैं?`
        : `${l} सेमी × ${b} सेमी × ${h} सेमी के घनाभाकार डिब्बे को बाहर से कागज़ से लपेटना है। कितना कागज़ लगेगा (कुल पृष्ठीय क्षेत्रफल)? फलकों के जोड़ों की सोच से हल कीजिए।`,
      textEn: askVol ? `Cuboid ${l}×${b}×${h}: volume, also litres?` : `Cuboid ${l}×${b}×${h}: total surface area for wrapping?`,
      solutionHi: askVol
        ? `आयतन = ${l} × ${b} × ${h} = ${l * b * h} सेमी³ = ${round2(l * b * h / 1000)} लीटर।`
        : `कुल पृष्ठ = 2(lb + bh + hl) = 2(${l * b} + ${b * h} + ${h * l}) = ${2 * (l * b + b * h + h * l)} सेमी²।` }; },
  // Cylinder CSA/TSA/volume wide
  (r) => { const rad = ri(r, 3, 21), h = ri(r, 4, 30), kind = pick(r, ["csa", "tsa", "vol"] as const);
    const val = kind === "csa" ? round2(2 * 3.14 * rad * h) : kind === "tsa" ? round2(2 * 3.14 * rad * (rad + h)) : round2(3.14 * rad * rad * h);
    const ask = kind === "csa" ? "वक्र पृष्ठीय क्षेत्रफल (सिर्फ़ घुमावदार सतह)" : kind === "tsa" ? "कुल पृष्ठीय क्षेत्रफल (ढक्कन समेत)" : "आयतन";
    return { topicId: "ch13-combination", answer: `${val} ${kind === "vol" ? "सेमी³" : "सेमी²"}`,
      textHi: `त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी वाले बेलन का ${ask} निकालिए (π = 3.14)। सोचिए — ${kind === "vol" ? "आधार का क्षेत्रफल ऊँचाई से गुणा क्यों होता है" : "कौन-सी सतहें गिनी जा रही हैं और कौन-सी नहीं"}, कारण सहित लिखिए।`,
      textEn: `Cylinder r=${rad}, h=${h}: ${kind} (π=3.14)?`,
      solutionHi: kind === "csa" ? `वक्र पृष्ठ = 2πrh = 2 × 3.14 × ${rad} × ${h} = ${val} सेमी²।`
        : kind === "tsa" ? `कुल पृष्ठ = 2πr(r + h) = 2 × 3.14 × ${rad} × ${rad + h} = ${val} सेमी²।`
        : `आयतन = πr²h = 3.14 × ${rad}² × ${h} = ${val} सेमी³।` }; },
  // Cone volume / CSA with slant height triple
  (r) => { const [p, b, hyp] = pick(r, TRIPLES), k = ri(r, 1, 4), rad = p * k, h = b * k, slant = hyp * k, askVol = r() < 0.5;
    const val = askVol ? round2((1 / 3) * 3.14 * rad * rad * h) : round2(3.14 * rad * slant);
    return { topicId: "ch13-combination", answer: `${val} ${askVol ? "सेमी³" : "सेमी²"}`,
      textHi: askVol
        ? `शंकु की त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी है। उसका आयतन निकालिए (π = 3.14)। सोचिए — उसी त्रिज्या-ऊँचाई के बेलन से शंकु का आयतन कितना भाग होता है और क्यों याद रखना आसान है?`
        : `शंकु की त्रिज्या ${rad} सेमी और ऊँचाई ${h} सेमी है। तिर्यक ऊँचाई निकालकर वक्र पृष्ठीय क्षेत्रफल ज्ञात कीजिए (π = 3.14)। तिर्यक ऊँचाई में पाइथागोरस कहाँ लगा — लिखिए।`,
      textEn: askVol ? `Cone r=${rad}, h=${h}: volume (π=3.14)? Relation to cylinder?` : `Cone r=${rad}, h=${h}: slant height and CSA (π=3.14)?`,
      solutionHi: askVol
        ? `आयतन = (1/3)πr²h = (1/3) × 3.14 × ${rad}² × ${h} = ${val} सेमी³ — बेलन का एक-तिहाई।`
        : `तिर्यक ऊँचाई = √(${rad}² + ${h}²) = ${slant} सेमी। वक्र पृष्ठ = πrl = 3.14 × ${rad} × ${slant} = ${val} सेमी²।` }; },
  // Sphere / hemisphere
  (r) => { const rad = ri(r, 3, 21), kind = pick(r, ["sphereVol", "sphereArea", "hemiVol", "hemiTsa"] as const);
    const val = kind === "sphereVol" ? round2((4 / 3) * 3.14 * rad ** 3)
      : kind === "sphereArea" ? round2(4 * 3.14 * rad * rad)
      : kind === "hemiVol" ? round2((2 / 3) * 3.14 * rad ** 3) : round2(3 * 3.14 * rad * rad);
    const ask = { sphereVol: `त्रिज्या ${rad} सेमी के गोले का आयतन`, sphereArea: `त्रिज्या ${rad} सेमी के गोले का पृष्ठीय क्षेत्रफल`,
      hemiVol: `त्रिज्या ${rad} सेमी के अर्धगोले (कटोरे) का आयतन`, hemiTsa: `त्रिज्या ${rad} सेमी के ठोस अर्धगोले का कुल पृष्ठीय क्षेत्रफल` }[kind];
    return { topicId: "ch13-combination", answer: `${val} ${kind.endsWith("Vol") ? "सेमी³" : "सेमी²"}`,
      textHi: `${ask} निकालिए (π = 3.14)। सूत्र याद करने की तरकीब सोचिए — गोले के सूत्र में 4/3 या 4 कहाँ से जुड़ा है, और अर्धगोले में क्या बदलता है?`,
      textEn: `${kind} for radius ${rad} (π=3.14)?`,
      solutionHi: kind === "sphereVol" ? `आयतन = (4/3)πr³ = (4/3) × 3.14 × ${rad}³ = ${val} सेमी³।`
        : kind === "sphereArea" ? `पृष्ठ = 4πr² = 4 × 3.14 × ${rad}² = ${val} सेमी²।`
        : kind === "hemiVol" ? `आयतन = (2/3)πr³ = (2/3) × 3.14 × ${rad}³ = ${val} सेमी³ (गोले का आधा)।`
        : `कुल पृष्ठ = 3πr² = 3 × 3.14 × ${rad}² = ${val} सेमी² (वक्र भाग 2πr² + आधार πr²)।` }; },
  // Capsule: cylinder + two hemispheres volume
  (r) => { const rad = ri(r, 3, 14), h = ri(r, 6, 30);
    const vol = round2(3.14 * rad * rad * h + (4 / 3) * 3.14 * rad ** 3);
    return { topicId: "ch13-combination", answer: `${vol} सेमी³ (लगभग)`,
      textHi: `कैप्सूल जैसी आकृति बेलन के दोनों सिरों पर अर्धगोले जोड़कर बनी है। त्रिज्या ${rad} सेमी और बेलन वाले भाग की लंबाई ${h} सेमी है। कुल आयतन निकालिए (π = 3.14)। सोचिए — दो अर्धगोले मिलकर क्या बन जाते हैं?`,
      textEn: `Capsule r=${rad}, cylinder length ${h}: total volume (π=3.14)?`,
      solutionHi: `दो अर्धगोले = एक गोला। आयतन = πr²h + (4/3)πr³ = 3.14 × ${rad}² × ${h} + (4/3) × 3.14 × ${rad}³ ≈ ${vol} सेमी³।` }; },
  // Tent: cylinder + cone canvas (CSA)
  (r) => { const [p, b, hyp] = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10]] as [number, number, number][]), k = ri(r, 1, 2), rad = p * k, coneH = b * k, slant = hyp * k, cylH = ri(r, 3, 12);
    const canvas = round2(3.14 * rad * slant + 2 * 3.14 * rad * cylH);
    return { topicId: "ch13-combination", answer: `${canvas} मी² (लगभग)`,
      textHi: `तंबू नीचे बेलन (त्रिज्या ${rad} मीटर, ऊँचाई ${cylH} मीटर) और ऊपर शंकु (ऊँचाई ${coneH} मीटर) से बना है। ज़मीन छोड़कर तंबू में कितना कपड़ा लगेगा (π = 3.14)? सोचिए — कौन-सी सतहें कपड़े में गिनी जाएँगी और आधार क्यों नहीं?`,
      textEn: `Tent cylinder r=${rad}, h=${cylH} + cone h=${coneH}: canvas area (π=3.14)?`,
      solutionHi: `शंकु की तिर्यक ऊँचाई = √(${rad}² + ${coneH}²) = ${slant} मीटर। कपड़ा = πrl + 2πrh = 3.14 × ${rad} × ${slant} + 2 × 3.14 × ${rad} × ${cylH} ≈ ${canvas} मी²।` }; },
  // Conversion: sphere melted to cylinder, wide radius
  (r) => { const rad = ri(r, 3, 24), n = pick(r, NAMES);
    return { topicId: "ch13-conversion", answer: `${round2((4 * rad) / 3)} सेमी`,
      textHi: `${n} ने त्रिज्या ${rad} सेमी के गोले को पिघलाकर उतनी ही त्रिज्या का बेलन बनाया है। बेलन की ऊँचाई निकालिए। सोचिए — आयतन बराबर रखने से ऊँचाई त्रिज्या से जुड़ी क्यों आई?`,
      textEn: `Sphere r=${rad} melted into cylinder same radius: height?`,
      solutionHi: `(4/3)πr³ = πr²h से h = 4r/3 = ${round2((4 * rad) / 3)} सेमी।` }; },
  // Small spheres into big sphere
  (r) => { const small = ri(r, 2, 9), k = ri(r, 2, 6), big = small * k;
    return { topicId: "ch13-conversion", answer: `${k ** 3} गोले`,
      textHi: `त्रिज्या ${small} सेमी के कितने छोटे गोले पिघलाने से त्रिज्या ${big} सेमी का एक बड़ा गोला बनेगा? सोचिए — त्रिज्या ${k} गुनी होने पर आयतन ${k} गुना क्यों नहीं, ${k ** 3} गुना होता है?`,
      textEn: `How many spheres r=${small} melt into one r=${big}? Why cube?`,
      solutionHi: `संख्या = बड़े का आयतन / छोटे का आयतन = (${big}/${small})³ = ${k}³ = ${k ** 3}। आयतन में r³ आता है, इसलिए घन लगता है।` }; },
  // Painting cost (cuboid room walls)
  (r) => { const l = ri(r, 4, 15), b = ri(r, 3, 12), h = ri(r, 3, 6), rate = pick(r, [20, 25, 30, 40, 50]);
    const area = 2 * h * (l + b);
    return { topicId: "ch13-combination", answer: `₹${area * rate}`,
      textHi: `${l} मीटर × ${b} मीटर के कमरे की दीवारों की ऊँचाई ${h} मीटर है। चारों दीवारों पर ₹${rate} प्रति मी² की दर से रंग कराने का खर्च निकालिए। सोचिए — फर्श और छत इसमें क्यों नहीं गिने गए?`,
      textEn: `Room ${l}×${b}, wall height ${h}, painting ₹${rate}/m²: cost?`,
      solutionHi: `दीवारों का क्षेत्रफल = 2h(l + b) = 2 × ${h} × ${l + b} = ${area} मी²। खर्च = ${area} × ${rate} = ₹${area * rate}।` }; },
  // Reverse cube
  (r) => { const a = ri(r, 3, 20);
    return { topicId: "ch13-conversion", answer: `भुजा ${a} सेमी, कुल पृष्ठ ${6 * a * a} सेमी²`,
      textHi: `उल्टा सवाल: किसी घन का आयतन ${a ** 3} सेमी³ है। उसकी भुजा और कुल पृष्ठीय क्षेत्रफल निकालिए। सोचिए — आयतन से भुजा निकालने में घनमूल क्यों लेना पड़ा?`,
      textEn: `Reverse: cube volume ${a ** 3}: edge and total surface area?`,
      solutionHi: `भुजा = ∛${a ** 3} = ${a} सेमी। कुल पृष्ठ = 6 × ${a}² = ${6 * a * a} सेमी²।` }; },
  // Open-top cylinder (galti-proof surface)
  (r) => { const rad = ri(r, 3, 18), h = ri(r, 5, 28);
    const area = round2(2 * 3.14 * rad * h + 3.14 * rad * rad), n = pick(r, NAMES);
    return { topicId: "ch13-combination", answer: `${area} सेमी² (लगभग)`,
      textHi: `${n} ने ऊपर से खुला बेलनाकार डिब्बा बनाया है — त्रिज्या ${rad} सेमी, ऊँचाई ${h} सेमी। कितनी चादर लगेगी (π = 3.14)? सोचिए — बंद डिब्बे के सूत्र से यह कितना और क्यों अलग है?`,
      textEn: `Open-top cylinder r=${rad}, h=${h}: sheet needed (π=3.14)? Difference from closed?`,
      solutionHi: `चादर = वक्र पृष्ठ + एक आधार = 2πrh + πr² = 2 × 3.14 × ${rad} × ${h} + 3.14 × ${rad}² ≈ ${area} सेमी²। ऊपर का ढक्कन नहीं है।` }; },
  // Ice-cream: cone + hemisphere
  (r) => { const rad = ri(r, 3, 10), h = ri(r, 6, 18);
    const vol = round2((1 / 3) * 3.14 * rad * rad * h + (2 / 3) * 3.14 * rad ** 3);
    return { topicId: "ch13-combination", answer: `${vol} सेमी³ (लगभग)`,
      textHi: `आइसक्रीम शंकु (त्रिज्या ${rad} सेमी, ऊँचाई ${h} सेमी) के ऊपर अर्धगोला बना है। पूरी आइसक्रीम का आयतन निकालिए (π = 3.14)। दोनों भागों के सूत्र अलग-अलग लिखकर जोड़िए।`,
      textEn: `Ice-cream cone r=${rad}, h=${h} + hemisphere: total volume (π=3.14)?`,
      solutionHi: `आयतन = (1/3)πr²h + (2/3)πr³ = (1/3) × 3.14 × ${rad}² × ${h} + (2/3) × 3.14 × ${rad}³ ≈ ${vol} सेमी³।` }; },
);
THINKING_TEMPLATES.ch13.push(
  (r) => { const rad = ri(r, 3, 20), h = ri(r, 5, 25), n = pick(r, NAMES);
    return { topicId: "ch13-combination", answer: "बेलन का आयतन 3 गुना",
      textHi: `सोचो: त्रिज्या ${rad} सेमी, ऊँचाई ${h} सेमी के शंकु और उतने ही आकार के बेलन में किसका आयतन ज़्यादा होगा और कितना गुना? ${n} का कहना है "दोनों का आधार-ऊँचाई एक है, आयतन भी एक होगा।" उसकी गलती समझाइए।`,
      textEn: `Cone vs cylinder same r=${rad}, h=${h}: volume comparison? Student's mistake?`,
      solutionHi: `शंकु का आयतन (1/3)πr²h और बेलन का πr²h होता है — बेलन का आयतन 3 गुना है। आधार-ऊँचाई एक होने से आयतन एक नहीं होता, आकार भी मायने रखता है।` }; },
  (r) => { const a = ri(r, 3, 15), k = ri(r, 2, 5);
    return { topicId: "ch13-conversion", answer: `पृष्ठ ${k * k} गुना, आयतन ${k ** 3} गुना`,
      textHi: `पैटर्न सोचो: ${a} सेमी भुजा वाले घन की भुजा ${k} गुनी कर दी जाए तो कुल पृष्ठ कितना गुना और आयतन कितना गुना होगा? दोनों में अंतर क्यों है — घात की सोच से कारण लिखिए।`,
      textEn: `Cube edge ${a} multiplied by ${k}: surface and volume multipliers; why different?`,
      solutionHi: `पृष्ठ में भुजा² आता है, इसलिए ${k * k} गुना; आयतन में भुजा³, इसलिए ${k ** 3} गुना।` }; },
  (r) => { const rad = ri(r, 4, 20);
    return { topicId: "ch13-conversion", answer: "आयतन वही, पृष्ठ बदल सकता है",
      textHi: `असली सोच: त्रिज्या ${rad} सेमी के गोले को पिघलाकर बेलन बनाया गया। क्या पृष्ठीय क्षेत्रफल भी वही रहेगा जो गोले का था? आयतन और पृष्ठ में से कौन-सी चीज़ संरक्षित रहती है — कारण सहित बताइए।`,
      textEn: `Sphere r=${rad} melted to cylinder: does surface area stay same? What is conserved?`,
      solutionHi: `पदार्थ वही रहता है इसलिए आयतन संरक्षित है, पर आकार बदलने से पृष्ठीय क्षेत्रफल बदल सकता है — वह संरक्षित नहीं रहता।` }; },
  (r) => { const l = ri(r, 5, 20), b = ri(r, 4, 15), h = ri(r, 3, 12), n = pick(r, NAMES);
    return { topicId: "ch13-combination", answer: `${l * b * h} सेमी³ = ${round2(l * b * h / 1000)} लीटर`,
      textHi: `गलती पकड़ो: ${l} × ${b} × ${h} सेमी के टैंक की धारिता ${n} ने ${l * b * h} लीटर लिख दी। गलती कहाँ है? सही धारिता लीटर में निकालिए और इकाई बदलने का नियम समझाइए।`,
      textEn: `Tank ${l}×${b}×${h} cm; student wrote ${l * b * h} litres. Mistake? Correct litres?`,
      solutionHi: `आयतन = ${l * b * h} सेमी³ है, लीटर नहीं। 1000 सेमी³ = 1 लीटर, इसलिए धारिता = ${round2(l * b * h / 1000)} लीटर।` }; },
);

// Probability (ch15) also expanded: its old bank (~65 variants) could not
// sustain the 5-day chapter plan (5 × 30) without repeats.
TEMPLATES.ch15.push(
  (r) => { const red = ri(r, 2, 18), blue = ri(r, 2, 18), green = ri(r, 2, 18), total = red + blue + green;
    return { topicId: "ch15-theoretical", answer: frac(green, total),
      textHi: `थैले में ${red} लाल, ${blue} नीली और ${green} हरी गेंदें हैं। बिना देखे एक गेंद निकालने पर हरी गेंद आने की प्रायिकता निकालिए। सोचिए — हर में सिर्फ़ हरी गेंदें क्यों नहीं आएँगी?`,
      textEn: `Bag ${red} red, ${blue} blue, ${green} green: P(green)?`,
      solutionHi: `कुल गेंदें = ${total}, हरी = ${green}, इसलिए प्रायिकता = ${green}/${total} = ${frac(green, total)}।` }; },
  (r) => { const total = ri(r, 40, 200), bad = ri(r, 2, 25);
    return { topicId: "ch15-theoretical", answer: frac(total - bad, total),
      textHi: `${total} बल्बों में ${bad} खराब हैं। बिना देखे एक बल्ब उठाने पर वह सही निकलने की प्रायिकता निकालिए। खराब होने की प्रायिकता से इसका संबंध भी लिखिए।`,
      textEn: `${bad} defective of ${total} bulbs: P(good)? Relation with P(defective)?`,
      solutionHi: `सही बल्ब = ${total - bad}, प्रायिकता = ${total - bad}/${total} = ${frac(total - bad, total)}। दोनों प्रायिकताओं का योग 1 होता है।` }; },
  (r) => { const n = 10 * ri(r, 3, 12), k = pick(r, [3, 4, 5, 6, 7, 9]), fav = Math.floor(n / k);
    return { topicId: "ch15-theoretical", answer: frac(fav, n),
      textHi: `1 से ${n} तक की संख्याओं में से एक संख्या बिना देखे चुनी जाती है। वह ${k} का गुणज होने की प्रायिकता निकालिए। अनुकूल संख्याएँ गिनने की तरकीब भी लिखिए — एक-एक गिनना ज़रूरी है क्या?`,
      textEn: `Number 1..${n} chosen: P(multiple of ${k})? Counting trick?`,
      solutionHi: `${k} के गुणज = ${n}/${k} का पूर्णांक भाग = ${fav}। प्रायिकता = ${fav}/${n} = ${frac(fav, n)}।` }; },
  (r) => { const total = ri(r, 6, 24), fav = ri(r, 1, total - 1), n = pick(r, NAMES);
    return { topicId: "ch15-theoretical", answer: frac(fav, total),
      textHi: `${n} के घूमने वाले पहिए (spinner) में कुल ${total} बराबर खाने हैं, जिनमें ${fav} खाने लाल हैं। पहिया घुमाने पर सुई लाल खाने पर रुकने की प्रायिकता निकालिए। खाने बराबर होना क्यों ज़रूरी है — सोचकर लिखिए।`,
      textEn: `Spinner ${total} equal sectors, ${fav} red: P(red)? Why equal sectors matter?`,
      solutionHi: `प्रायिकता = ${fav}/${total} = ${frac(fav, total)}। खाने बराबर हैं तभी हर खाने की संभावना एक जैसी है।` }; },
  (r) => { const coins = ri(r, 2, 8);
    return { topicId: "ch15-theoretical", answer: `1/${2 ** coins}`,
      textHi: `${coins} सिक्के एक साथ उछाले जाते हैं। सभी पर चित (head) आने की प्रायिकता निकालिए। सोचिए — सिक्के बढ़ने पर यह प्रायिकता छोटी क्यों होती जाती है?`,
      textEn: `${coins} coins tossed: P(all heads)? Why does it shrink?`,
      solutionHi: `कुल परिणाम 2^${coins} = ${2 ** coins}, अनुकूल सिर्फ़ 1, प्रायिकता = 1/${2 ** coins}।` }; },
  (r) => { const s = ri(r, 2, 12), fav = 6 - Math.abs(s - 7);
    return { topicId: "ch15-theoretical", answer: frac(fav, 36),
      textHi: `दो पासे एक साथ फेंके जाते हैं। दोनों पर आए अंकों का योग ${s} होने की प्रायिकता निकालिए। अनुकूल जोड़ियाँ गिनकर दिखाइए और बताइए कुल परिणाम 36 क्यों होते हैं।`,
      textEn: `Two dice: P(sum = ${s})? List favourable pairs; why 36 total?`,
      solutionHi: `कुल परिणाम 6 × 6 = 36, योग ${s} वाली जोड़ियाँ ${fav} हैं, प्रायिकता = ${fav}/36 = ${frac(fav, 36)}।` }; },
  (r) => { const removed = ri(r, 1, 20), redLeft = 26 - Math.min(removed, 26);
    return { topicId: "ch15-theoretical", answer: frac(redLeft, 52 - removed),
      textHi: `ताश की गड्डी (52 पत्ते) से ${removed} लाल पत्ते निकालकर अलग रख दिए गए। अब बची गड्डी से एक पत्ता निकालने पर लाल पत्ता आने की प्रायिकता निकालिए। सोचिए — कुल पत्ते और लाल पत्ते दोनों में क्या बदला?`,
      textEn: `${removed} red cards removed from 52: P(red) now?`,
      solutionHi: `बचे पत्ते = ${52 - removed}, बचे लाल = ${redLeft}। प्रायिकता = ${redLeft}/${52 - removed} = ${frac(redLeft, 52 - removed)}।` }; },
);
THINKING_TEMPLATES.ch15.push(
  (r) => { const red = ri(r, 2, 15), blue = ri(r, 2, 15);
    return { topicId: "ch15-theoretical", answer: frac(blue, red + blue),
      textHi: `उल्टा सोचो: थैले में ${red} लाल और ${blue} नीली गेंदें हैं। लाल न आने की प्रायिकता निकालिए। "नहीं" वाले सवाल में पूरक (1 − P) की तरकीब क्यों आसान पड़ती है — समझाइए।`,
      textEn: `${red} red, ${blue} blue: P(not red)? Why is complement easier?`,
      solutionHi: `लाल न आना मतलब नीली आना: प्रायिकता = ${blue}/${red + blue} = ${frac(blue, red + blue)} = 1 − P(लाल)।` }; },
  (r) => { const fav = ri(r, 1, 5);
    return { topicId: "ch15-theoretical", answer: `${fav}/6, हर बार वही`,
      textHi: `सोचो: पासा फेंकने पर ${fav === 1 ? "6" : fav === 2 ? "3 का गुणज" : fav === 3 ? "सम संख्या" : fav === 4 ? "2 से बड़ी संख्या" : "6 से छोटी संख्या"} आने की प्रायिकता निकालिए। अगर पिछले 5 बार वही परिणाम आया हो, तो छठी बार प्रायिकता बदलेगी या वही रहेगी — कारण लिखिए।`,
      textEn: `Dice probability (${fav} favourable); does past streak change it?`,
      solutionHi: `प्रायिकता = ${fav}/6। पासे की कोई याददाश्त नहीं होती, हर फेंक स्वतंत्र है — प्रायिकता वही रहती है।` }; },
);


// Polynomials (ch02) and Quadratic Equations (ch04) also expanded after the
// year-capacity test: they passed a single DPP but ran dry before/at the
// 5-day chapter plan (ch04: 4 full Medium DPPs, ch02: 5 then 22/30).
TEMPLATES.ch01.push(
  (r) => { const b = ri(r, 9, 45), q = ri(r, 4, 18), rem = ri(r, 1, b - 1), a = b * q + rem;
    return { topicId: "ch01-euclid", answer: String(rem),
      textHi: `${a} को ${b} से भाग देने पर शेषफल कितना आएगा?`,
      textEn: `Remainder when ${a} is divided by ${b}?`,
      solutionHi: `${a} = ${b} × ${q} + ${rem}, इसलिए शेषफल ${rem} है।`,
      solutionEn: `${a}=${b}x${q}+${rem}, remainder ${rem}.` }; },
  (r) => { const b = ri(r, 9, 45), q = ri(r, 4, 18), rem = ri(r, 1, b - 1), a = b * q + rem;
    return { topicId: "ch01-euclid", answer: String(a),
      textHi: `किसी संख्या को ${b} से भाग देने पर भागफल ${q} और शेषफल ${rem} आता है। वह संख्या कितनी है?`,
      textEn: `A number divided by ${b} gives quotient ${q} and remainder ${rem}. What is the number?`,
      solutionHi: `संख्या = भाजक × भागफल + शेषफल = ${b} × ${q} + ${rem} = ${a}।`,
      solutionEn: `${b}x${q}+${rem}=${a}.` }; },
  (r) => { const g = ri(r, 4, 20), a = g * ri(r, 5, 13), b = g * ri(r, 3, 10);
    return { topicId: "ch01-euclid", answer: String(gcd(a, b)),
      textHi: `${a} और ${b} का HCF कितना है?`,
      textEn: `HCF of ${a} and ${b}?`,
      solutionHi: `दोनों का सबसे बड़ा उभयनिष्ठ गुणनखंड ${gcd(a, b)} है।`,
      solutionEn: `HCF is ${gcd(a, b)}.` }; },
  (r) => { const b = ri(r, 11, 50), rem = ri(r, 1, b - 1);
    return { topicId: "ch01-euclid", answer: String(b - rem),
      textHi: `एक संख्या को ${b} से भाग देने पर शेषफल ${rem} आता है। उस संख्या में सबसे छोटी कौन-सी संख्या जोड़ने पर वह ${b} से पूरी-पूरी बँट जाएगी?`,
      textEn: `A number leaves remainder ${rem} on division by ${b}. Smallest number to add for exact division?`,
      solutionHi: `शेषफल ${rem} है, इसलिए ${b} − ${rem} = ${b - rem} जोड़ना होगा।`,
      solutionEn: `Add ${b}-${rem}=${b - rem}.` }; },
);
TEMPLATES.ch02.push(
  (r) => { const a = ri(r, -12, 12) || 4, b = ri(r, -12, 12) || -3, s = a + b, p = a * b;
    return { topicId: "ch02-zeros-coeff", answer: `${a}, ${b}`,
      textHi: `द्विघात बहुपद x² − (${s})x + (${p}) के शून्यक गुणनखंड करके निकालिए। फिर जाँचिए — शून्यकों का योग और गुणनफल गुणांकों से कैसे मिलते हैं? चिह्नों पर ध्यान दीजिए।`,
      textEn: `Zeroes of x² − (${s})x + (${p}) by factorisation; verify sum/product signs.`,
      solutionHi: `x² − (${s})x + (${p}) = (x − ${a})(x − ${b}), शून्यक ${a} और ${b}। योग = ${s}, गुणनफल = ${p} — गुणांकों से मेल खाता है।` }; },
  (r) => { const a = ri(r, 2, 9), b = ri(r, -8, 8) || 3, c = ri(r, -10, 10) || 5, x = ri(r, -4, 6) || 2;
    const val = a * x * x + b * x + c;
    return { topicId: "ch02-zeros-meaning", answer: String(val),
      textHi: `बहुपद p(x) = ${a}x² + (${b})x + (${c}) का मान x = ${x} पर निकालिए। सोचिए — अगर यह मान 0 आता तो x = ${x} को बहुपद का क्या कहते और ग्राफ़ पर उसका क्या मतलब होता?`,
      textEn: `Evaluate p(${x}) for p(x)=${a}x²+(${b})x+(${c}); what if it were 0?`,
      solutionHi: `p(${x}) = ${a}×${x * x} + (${b})×${x} + (${c}) = ${val}। मान 0 होता तो ${x} शून्यक होता और ग्राफ़ x-अक्ष को वहाँ काटता।` }; },
  (r) => { const a = ri(r, 2, 11), b = ri(r, 3, 12), s = a + b, p = a * b, n = pick(r, NAMES);
    return { topicId: "ch02-zeros-coeff", answer: `योग ${s}, गुणनफल ${p}`,
      textHi: `गलती पकड़ो: बहुपद x² − ${s}x + ${p} के लिए ${n} ने शून्यकों का योग −${s} लिखा। गलती कहाँ है? सही योग और गुणनफल लिखिए और चिह्न का नियम समझाइए।`,
      textEn: `Polynomial x²−${s}x+${p}; student wrote sum of zeroes −${s}. Mistake?`,
      solutionHi: `योग = −(x का गुणांक)/(x² का गुणांक) = −(−${s})/1 = ${s}, गुणनफल = ${p}। ऋण चिह्न सूत्र में पहले से है, दोबारा नहीं लगाना था।` }; },
  (r) => { const a = ri(r, 2, 10), k = ri(r, 3, 14), c = a * a + k * a;
    return { topicId: "ch02-zeros-meaning", answer: `k = ${-k}`,
      textHi: `उल्टा सवाल: x = ${a} बहुपद x² + kx − ${c} का शून्यक है। k का मान निकालिए। सोचिए — शून्यक का मतलब बहुपद में x = ${a} रखने पर क्या होना चाहिए?`,
      textEn: `Reverse: x=${a} is a zero of x²+kx−${c}. Find k.`,
      solutionHi: `शून्यक पर मान 0 होता है: ${a * a} + ${a}k − ${c} = 0, इसलिए ${a}k = ${c - a * a}, k = ${-k}।` }; },
  (r) => { const a = ri(r, 2, 9), b = ri(r, 2, 9);
    return { topicId: "ch02-zeros-meaning", answer: `शून्यक ${a} और ${-b}`,
      textHi: `बहुपद का ग्राफ़ x-अक्ष को x = ${a} और x = ${-b} पर काटता है। बहुपद के शून्यक लिखिए और एक ऐसा द्विघात बहुपद बनाइए जिसका ग्राफ़ ठीक इन्हीं बिंदुओं पर अक्ष काटे।`,
      textEn: `Graph cuts x-axis at ${a} and ${-b}: zeroes and a polynomial?`,
      solutionHi: `शून्यक ${a} और ${-b} हैं। बहुपद (x − ${a})(x + ${b}) = x² + ${b - a}x − ${a * b} का ग्राफ़ इन्हीं बिंदुओं पर काटेगा।` }; },
);
THINKING_TEMPLATES.ch02.push(
  (r) => { const a = ri(r, 2, 12), b = ri(r, 2, 12);
    return { topicId: "ch02-zeros-coeff", answer: `x² − ${a + b}x + ${a * b}`,
      textHi: `सोचो: शून्यक ${a} और ${b} वाले बहुपद को ${ri(r, 2, 9)} से गुणा कर दें तो शून्यक बदलेंगे या वही रहेंगे? कारण सहित एक बहुपद बनाकर दिखाइए।`,
      textEn: `Zeroes ${a}, ${b}; multiply polynomial by a constant — zeroes change?`,
      solutionHi: `शून्यक वही रहते हैं, क्योंकि गुणा करने से मान 0 वाली जगह नहीं बदलती। उदाहरण: x² − ${a + b}x + ${a * b} और उसका कोई भी गुणज।` }; },
  (r) => { const a = ri(r, 3, 15);
    return { topicId: "ch02-zeros-meaning", answer: "ग्राफ़ x-अक्ष को नहीं काटेगा",
      textHi: `"क्यों" सोचो: बहुपद x² + ${a} का कोई वास्तविक शून्यक क्यों नहीं है? x² हमेशा कैसा होता है, इस सोच से कारण लिखिए और ग्राफ़ की स्थिति बताइए।`,
      textEn: `Why does x²+${a} have no real zero? Graph position?`,
      solutionHi: `x² ≥ 0 हमेशा, इसलिए x² + ${a} ≥ ${a} > 0 — मान कभी 0 नहीं होता, ग्राफ़ x-अक्ष को नहीं काटता।` }; },
);
TEMPLATES.ch04.push(
  (r) => { const a = ri(r, 2, 14), b = ri(r, 3, 15), s = a + b, p = a * b;
    return { topicId: "ch04-factor", answer: `${a}, ${b}`,
      textHi: `समीकरण x² − ${s}x + ${p} = 0 को गुणनखंड विधि से हल कीजिए। हल के बाद जाँचिए — दोनों मूलों का योग और गुणनफल समीकरण के गुणांकों से कैसे जुड़े हैं?`,
      textEn: `Solve x²−${s}x+${p}=0 by factorisation; check sum/product.`,
      solutionHi: `(x − ${a})(x − ${b}) = 0, मूल ${a} और ${b}। योग ${s}, गुणनफल ${p} — गुणांकों से मेल खाता है।` }; },
  (r) => { const a = ri(r, 3, 16), b = ri(r, 2, 12);
    return { topicId: "ch04-word", answer: `${a} मी × ${b} मी`,
      textHi: `आयताकार खेत का परिमाप ${2 * (a + b)} मीटर और क्षेत्रफल ${a * b} मी² है। द्विघात समीकरण बनाकर खेत की लंबाई-चौड़ाई निकालिए। सोचिए — समीकरण के दोनों मूल यहाँ क्या बताते हैं?`,
      textEn: `Rectangle perimeter ${2 * (a + b)}, area ${a * b}: sides via quadratic?`,
      solutionHi: `एक भुजा x मानने पर दूसरी ${a + b} − x, x(${a + b} − x) = ${a * b} से x² − ${a + b}x + ${a * b} = 0, मूल ${a} और ${b} — यही लंबाई-चौड़ाई हैं।` }; },
  (r) => { const a = ri(r, 4, 25), p = a * (a + 1), n = pick(r, NAMES);
    return { topicId: "ch04-word", answer: `${a} और ${a + 1}`,
      textHi: `${n} कहता है — दो क्रमागत धनात्मक पूर्णांकों का गुणनफल ${p} है। द्विघात समीकरण बनाकर दोनों संख्याएँ निकालिए। ऋणात्मक मूल क्यों छोड़ना पड़ेगा — कारण भी लिखिए।`,
      textEn: `Product of two consecutive positive integers is ${p}: find them; why reject negative root?`,
      solutionHi: `x(x + 1) = ${p} से x² + x − ${p} = 0, (x − ${a})(x + ${a + 1}) = 0। धनात्मक मूल ${a}, संख्याएँ ${a} और ${a + 1}।` }; },
  (r) => { const a = ri(r, 2, 15);
    return { topicId: "ch04-discriminant", answer: `k = ${2 * a} या k = ${-2 * a}`,
      textHi: `उल्टा सवाल: समीकरण x² + kx + ${a * a} = 0 के मूल बराबर हों, तो k के मान निकालिए। सोचिए — बराबर मूलों के लिए विविक्तकर कैसा होना चाहिए?`,
      textEn: `Reverse: x²+kx+${a * a}=0 has equal roots: find k.`,
      solutionHi: `बराबर मूलों के लिए D = k² − 4×${a * a} = 0, इसलिए k² = ${4 * a * a}, k = ±${2 * a}।` }; },
  (r) => { const a = ri(r, 2, 8), b = ri(r, -10, 10) || 4, c = ri(r, -12, 12) || -5, d = b * b - 4 * a * c;
    const nature = d > 0 ? "दो भिन्न वास्तविक मूल" : d === 0 ? "दो बराबर वास्तविक मूल" : "कोई वास्तविक मूल नहीं";
    return { topicId: "ch04-discriminant", answer: nature,
      textHi: `समीकरण ${a}x² + (${b})x + (${c}) = 0 के मूलों की प्रकृति विविक्तकर निकालकर बताइए। मूल निकाले बिना प्रकृति कैसे पता चलती है — D के चिह्न से जोड़कर समझाइए।`,
      textEn: `Nature of roots of ${a}x²+(${b})x+(${c})=0 via discriminant?`,
      solutionHi: `D = (${b})² − 4×${a}×(${c}) = ${d}। D ${d > 0 ? "> 0" : d === 0 ? "= 0" : "< 0"} है, इसलिए ${nature}।` }; },
  (r) => { const son = ri(r, 6, 20), diff = ri(r, 20, 35), father = son + diff, prod = son * father;
    return { topicId: "ch04-word", answer: `बेटा ${son} वर्ष, पिता ${father} वर्ष`,
      textHi: `पिता बेटे से ${diff} वर्ष बड़े हैं और दोनों की उम्रों का गुणनफल ${prod} है। द्विघात समीकरण बनाकर दोनों की उम्र निकालिए। ऋणात्मक मूल यहाँ क्यों नहीं चलेगा — कारण भी लिखिए।`,
      textEn: `Father ${diff} years older than son, product of ages ${prod}: ages via quadratic?`,
      solutionHi: `बेटा x मानने पर x(x + ${diff}) = ${prod}, अर्थात x² + ${diff}x − ${prod} = 0, (x − ${son})(x + ${father}) = 0। उम्र धनात्मक होती है, इसलिए बेटा ${son} वर्ष, पिता ${father} वर्ष।` }; },
);
THINKING_TEMPLATES.ch04.push(
  (r) => { const a = ri(r, 2, 13), b = ri(r, 3, 14), n = pick(r, NAMES);
    return { topicId: "ch04-factor", answer: `मूल ${a}, ${b}`,
      textHi: `गलती पकड़ो: (x − ${a})(x − ${b}) = 0 से ${n} ने मूल −${a} और −${b} लिख दिए। गलती कहाँ है? सही मूल लिखिए और मूल रखकर जाँच भी कीजिए।`,
      textEn: `From (x−${a})(x−${b})=0 student wrote roots −${a}, −${b}. Mistake?`,
      solutionHi: `x − ${a} = 0 से x = ${a} आता है, −${a} नहीं। सही मूल ${a} और ${b} हैं; रखने पर दोनों गुणनखंड 0 हो जाते हैं।` }; },
  (r) => { const a = ri(r, 3, 18);
    return { topicId: "ch04-discriminant", answer: "कोई वास्तविक मूल नहीं",
      textHi: `"क्यों" सोचो: समीकरण x² + ${a} = 0 का कोई वास्तविक मूल क्यों नहीं है? विविक्तकर और x² ≥ 0 — दोनों सोचों से कारण लिखिए।`,
      textEn: `Why does x²+${a}=0 have no real root? Two ways.`,
      solutionHi: `D = 0 − 4×${a} < 0, इसलिए वास्तविक मूल नहीं। वैसे भी x² ≥ 0 होने से x² + ${a} कभी 0 नहीं हो सकता।` }; },
  (r) => { const a = ri(r, 2, 12), b = ri(r, 2, 12);
    return { topicId: "ch04-formula", answer: `योग ${a + b}, गुणनफल ${a * b}`,
      textHi: `उल्टा सोचो: किसी द्विघात समीकरण के मूल ${a} और ${b} हैं। मूलों का योग-गुणनफल निकालकर समीकरण वापस बनाइए। सोचिए — समीकरण एक ही बनेगा या उसके गुणज भी चलेंगे?`,
      textEn: `Roots ${a}, ${b}: sum, product, rebuild equation; unique?`,
      solutionHi: `योग = ${a + b}, गुणनफल = ${a * b}, समीकरण x² − ${a + b}x + ${a * b} = 0। इसका कोई भी अचर गुणज भी वही मूल देगा।` }; },
);

// ---------------------------------------------------------------------------
// Urgent Talk Me feedback fix (19 Dec 2026): Coordinate Geometry Advance and
// several single-topic DPPs could not reach 30 in a real (non-fresh) bank.
// Root causes found by matrix test: ch07 had only 3 templates total, and
// ch03-graph / ch03-subst / ch05-word / ch14-mode / ch14-median had ZERO
// templates while ch01-irrational had only 8 variants — yet the topic
// dropdown offers every common-core topic. Templates below fill every
// common-core topic with wide-range, code-computed questions (distance /
// section formula only for ch07 — triangle area stays non-common-core).
// ---------------------------------------------------------------------------
TEMPLATES.ch07.push(
  (r) => { const x = ri(r, -18, 18) || 7, y = ri(r, -18, 18) || -5;
    const d = round2(Math.hypot(x, y));
    return { topicId: "ch07-distance", answer: `${d} इकाई`,
      textHi: `मूलबिंदु O से बिंदु P(${x}, ${y}) की दूरी निकालिए। सोचिए — दूरी हमेशा धनात्मक क्यों आती है, जबकि निर्देशांक ऋणात्मक हो सकते हैं?`,
      textEn: `Distance from origin to P(${x}, ${y}); why always positive?`,
      solutionHi: `OP = √(${x}² + ${y}²) = √${x * x + y * y} ≈ ${d} इकाई। वर्ग करने से चिह्न मिट जाता है, इसलिए दूरी धनात्मक होती है।` }; },
  (r) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 4), x1 = ri(r, -12, 12), y1 = ri(r, -12, 12);
    const flip = r() < 0.5, dx = (flip ? b : p) * k, dy = (flip ? p : b) * k;
    return { topicId: "ch07-distance", answer: `${h * k} इकाई`,
      textHi: `दो खंभे नक्शे पर A(${x1}, ${y1}) और B(${x1 + dx}, ${y1 + dy}) पर हैं (1 इकाई = 1 मीटर)। उनके बीच की सीधी दूरी निकालिए और बताइए कि x-अंतर और y-अंतर में से कौन बड़ा है।`,
      textEn: `Distance between A(${x1},${y1}) and B(${x1 + dx},${y1 + dy}).`,
      solutionHi: `दूरी = √(${dx}² + ${dy}²) = √${dx * dx + dy * dy} = ${h * k} मीटर। बड़ा अंतर ${Math.max(dx, dy)} है।` }; },
  (r) => { const a = ri(r, 2, 15), b = a + ri(r, 2, 12), yy = ri(r, 3, 12), x = (a + b) / 2;
    return { topicId: "ch07-distance", answer: `x = ${x}`,
      textHi: `x-अक्ष पर स्थित बिंदु P(x, 0) बिंदुओं A(${a}, ${yy}) और B(${b}, ${yy}) से समान दूरी पर है। PA = PB रखकर x निकालिए। सोचिए — दोनों बिंदुओं के y-निर्देशांक बराबर होने से हल आसान क्यों हो गया?`,
      textEn: `Point P(x,0) equidistant from A and B with equal y-coordinates; find x.`,
      solutionHi: `PA² = PB² रखने पर (x−${a})² = (x−${b})² (y वाले पद बराबर कटे), हल करने पर x = (${a}+${b})/2 = ${x}।` }; },
  (r) => { const x1 = ri(r, -10, 10), y1 = ri(r, -10, 10), m = ri(r, 1, 5), n = ri(r, 1, 5), dx = (m + n) * ri(r, 1, 4), dy = (m + n) * ri(r, 1, 4);
    const px = x1 + (m * dx) / (m + n), py = y1 + (m * dy) / (m + n);
    return { topicId: "ch07-section", answer: `(${px}, ${py})`,
      textHi: `बिंदु P रेखाखंड A(${x1}, ${y1})B(${x1 + dx}, ${y1 + dy}) को ${m}:${n} के अनुपात में अंदर से बाँटता है। विभाजन सूत्र से P के निर्देशांक निकालिए। सोचिए — सूत्र में m के साथ B का निर्देशांक क्यों आता है, A का क्यों नहीं?`,
      textEn: `P divides A(${x1},${y1})B(${x1 + dx},${y1 + dy}) in ratio ${m}:${n}; coordinates?`,
      solutionHi: `P = ((${m}×${x1 + dx} + ${n}×${x1})/${m + n}, (${m}×${y1 + dy} + ${n}×${y1})/${m + n}) = (${px}, ${py})। P, B के जितना पास, B का भार उतना ज़्यादा।` }; },
  (r) => { const x1 = ri(r, -9, 9), y1 = ri(r, -9, 9), x2 = x1 + 3 * ri(r, 2, 6), y2 = y1 + 3 * ri(r, 2, 6);
    const t1x = x1 + (x2 - x1) / 3, t1y = y1 + (y2 - y1) / 3, t2x = x1 + 2 * (x2 - x1) / 3, t2y = y1 + 2 * (y2 - y1) / 3;
    return { topicId: "ch07-section", answer: `(${t1x}, ${t1y}) और (${t2x}, ${t2y})`,
      textHi: `रेखाखंड A(${x1}, ${y1})B(${x2}, ${y2}) के त्रिभाजन बिंदु (तीन बराबर भाग करने वाले बिंदु) निकालिए। सोचिए — त्रिभाजन बिंदु किन-किन अनुपातों में बाँटते हैं?`,
      textEn: `Trisection points of A(${x1},${y1})B(${x2},${y2}).`,
      solutionHi: `पहला बिंदु 1:2 में बाँटता है: (${t1x}, ${t1y})। दूसरा 2:1 में: (${t2x}, ${t2y})।` }; },
  (r) => { const mx = ri(r, -12, 12), my = ri(r, -12, 12), x1 = ri(r, -15, 15), y1 = ri(r, -15, 15);
    return { topicId: "ch07-section", answer: `(${2 * mx - x1}, ${2 * my - y1})`,
      textHi: `उल्टा सवाल: रेखाखंड का एक सिरा A(${x1}, ${y1}) और मध्य-बिंदु M(${mx}, ${my}) है। दूसरा सिरा B निकालिए। सोचिए — मध्य-बिंदु सूत्र को उल्टा चलाने में क्या बदलता है?`,
      textEn: `Reverse: end A(${x1},${y1}), midpoint M(${mx},${my}); other end B?`,
      solutionHi: `B = (2×${mx} − ${x1}, 2×${my} − ${y1}) = (${2 * mx - x1}, ${2 * my - y1})।` }; },
  (r) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 3);
    return { topicId: "ch07-distance", answer: `समकोण त्रिभुज, कर्ण ${h * k}`,
      textHi: `बिंदु A(0, 0), B(${p * k}, 0) और C(0, ${b * k}) से बना त्रिभुज किस प्रकार का है? तीनों भुजाओं की लंबाई दूरी सूत्र से निकालकर पाइथागोरस से जाँच कीजिए।`,
      textEn: `Triangle A(0,0), B(${p * k},0), C(0,${b * k}): type? Verify with Pythagoras.`,
      solutionHi: `AB = ${p * k}, AC = ${b * k}, BC = √(${p * k}² + ${b * k}²) = ${h * k}। ${p * k}² + ${b * k}² = ${h * k}², इसलिए समकोण त्रिभुज है।` }; },
  (r) => { const x = ri(r, 3, 16), y = ri(r, 3, 16);
    return { topicId: "ch07-section", answer: `(0, ${y})`,
      textHi: `आयत के तीन शीर्ष (0, 0), (${x}, 0) और (${x}, ${y}) हैं। चौथा शीर्ष निकालिए। विकर्णों के मध्य-बिंदु वाली सोच से भी जाँच कीजिए कि दोनों विकर्ण एक ही बिंदु पर काटते हैं।`,
      textEn: `Rectangle vertices (0,0), (${x},0), (${x},${y}): fourth vertex? Check diagonals.`,
      solutionHi: `चौथा शीर्ष (0, ${y}) है। विकर्ण (0,0)–(${x},${y}) और (${x},0)–(0,${y}) दोनों का मध्य-बिंदु (${x / 2}, ${y / 2}) है।` }; },
  (r) => { const rad = pick(r, [5, 10, 13, 17, 25]), [p, b] = pick(r, [[3, 4], [6, 8], [5, 12], [8, 15], [7, 24]] as [number, number][]);
    const on = p * p + b * b === rad * rad;
    return { topicId: "ch07-distance", answer: on ? "वृत्त पर है" : `केंद्र से दूरी ${round2(Math.hypot(p, b))}`,
      textHi: `केंद्र मूलबिंदु और त्रिज्या ${rad} वाले वृत्त के सापेक्ष बिंदु (${p}, ${b}) कहाँ है — वृत्त पर, अंदर या बाहर? दूरी निकालकर कारण सहित बताइए।`,
      textEn: `Point (${p},${b}) vs circle centre origin radius ${rad}: on/inside/outside?`,
      solutionHi: `केंद्र से दूरी = √(${p}² + ${b}²) = ${round2(Math.hypot(p, b))}। त्रिज्या ${rad} से तुलना करने पर बिंदु ${on ? "ठीक वृत्त पर" : Math.hypot(p, b) < rad ? "वृत्त के अंदर" : "वृत्त के बाहर"} है।` }; },
  (r) => { const x = ri(r, -15, 15) || 6, y = ri(r, -15, 15) || -8;
    return { topicId: "ch07-distance", answer: `x-अक्ष से ${Math.abs(y)}, y-अक्ष से ${Math.abs(x)}`,
      textHi: `बिंदु P(${x}, ${y}) की x-अक्ष और y-अक्ष से लंबवत दूरी निकालिए। सोचिए — दूरी में निर्देशांक का चिह्न क्यों नहीं आता?`,
      textEn: `Perpendicular distances of P(${x},${y}) from both axes; why no sign?`,
      solutionHi: `x-अक्ष से दूरी = |y| = ${Math.abs(y)}, y-अक्ष से दूरी = |x| = ${Math.abs(x)}। दूरी लंबाई है, इसलिए निरपेक्ष मान आता है।` }; },
);
THINKING_TEMPLATES.ch07.push(
  (r) => { const x1 = ri(r, -10, 10), y1 = ri(r, -10, 10), dx = ri(r, 3, 14), dy = ri(r, 3, 14), n = pick(r, NAMES);
    const correct = round2(Math.hypot(dx, dy));
    return { topicId: "ch07-distance", answer: `${correct} इकाई`,
      textHi: `गलती पकड़ो: A(${x1}, ${y1}) और B(${x1 + dx}, ${y1 + dy}) की दूरी ${n} ने ${dx} + ${dy} = ${dx + dy} लिख दी। उसकी सोच कहाँ गलत है? सही दूरी निकालिए और बताइए सीधी दूरी टेढ़े रास्ते से छोटी क्यों होती है।`,
      textEn: `Student added dx+dy=${dx + dy} as distance. Mistake? Correct distance?`,
      solutionHi: `उसने क्षैतिज + ऊर्ध्वाधर रास्ता जोड़ा, सीधी दूरी नहीं। सही दूरी = √(${dx}² + ${dy}²) ≈ ${correct}, जो ${dx + dy} से छोटी है — कर्ण दोनों भुजाओं के योग से छोटा होता है।` }; },
  (r) => { const k = ri(r, 2, 6), x = ri(r, 2, 12), y = ri(r, 2, 12);
    return { topicId: "ch07-distance", answer: `दूरी ${k} गुनी`,
      textHi: `पैटर्न सोचो: बिंदुओं (0, 0) और (${x}, ${y}) के दोनों निर्देशांक ${k} गुने कर दिए जाएँ तो उनके बीच की दूरी कितनी गुनी होगी? क्षेत्रफल वाली सोच से यह अलग क्यों है — कारण लिखिए।`,
      textEn: `Coordinates scaled by ${k}: distance multiplier? Why not squared?`,
      solutionHi: `दूरी = √(${x}² + ${y}²) में हर पद ${k}² गुना, वर्गमूल से ${k} गुना। दूरी लंबाई है, क्षेत्रफल नहीं, इसलिए वर्ग नहीं लगता।` }; },
  (r) => { const m = ri(r, 1, 6), n = ri(r, 1, 6);
    return { topicId: "ch07-section", answer: m === n ? "मध्य-बिंदु पर" : m > n ? "B के ज़्यादा पास" : "A के ज़्यादा पास",
      textHi: `सोचो: बिंदु P रेखाखंड AB को ${m}:${n} में बाँटता है। P, A के पास है, B के पास है या ठीक बीच में? बिना निर्देशांक लिए अनुपात की सोच से कारण लिखिए।`,
      textEn: `P divides AB in ratio ${m}:${n}: nearer A, B, or midpoint? Why?`,
      solutionHi: `AP:PB = ${m}:${n} है। ${m === n ? "दोनों बराबर, इसलिए P ठीक मध्य-बिंदु है।" : m > n ? "AP बड़ा है, इसलिए P, B के ज़्यादा पास है।" : "AP छोटा है, इसलिए P, A के ज़्यादा पास है।"}` }; },
  (r) => { const x = ri(r, 2, 14), y = ri(r, 2, 14);
    return { topicId: "ch07-distance", answer: "दूरी वही रहती है",
      textHi: `\"क्यों\" सोचो: बिंदु (${x}, ${y}) को x-अक्ष में परावर्तित करके (${x}, ${-y}) बना दिया गया। मूलबिंदु से दूरी बदलेगी या वही रहेगी? वर्ग की सोच से कारण लिखिए।`,
      textEn: `Reflect (${x},${y}) in x-axis: distance from origin changes? Why?`,
      solutionHi: `दूरी √(${x}² + ${y}²) है; y का चिह्न बदलने से y² वही रहता है, इसलिए दूरी वही रहती है।` }; },
);

// Missing-topic fill: every common-core topic in the dropdown must be able
// to make a full 30-question topic DPP on its own.
TEMPLATES.ch01.push(
  (r) => { const n = pick(r, [6, 8, 10, 12, 14, 15, 18, 20, 21, 22, 24, 26, 27, 28, 30, 32, 33, 35, 38, 39, 40, 42, 44, 45, 48, 50]);
    const lo = Math.floor(Math.sqrt(n));
    return { topicId: "ch01-irrational", answer: `${lo} और ${lo + 1} के बीच, अपरिमेय`,
      textHi: `√${n} किन दो क्रमागत पूर्णांकों के बीच है? वर्गों की तुलना से कारण लिखिए और बताइए कि √${n} परिमेय है या अपरिमेय — ${n} पूर्ण वर्ग है या नहीं, इसी से सोचिए।`,
      textEn: `Between which consecutive integers is √${n}? Rational or irrational?`,
      solutionHi: `${lo}² = ${lo * lo} < ${n} < ${(lo + 1) * (lo + 1)} = ${lo + 1}², इसलिए √${n}, ${lo} और ${lo + 1} के बीच है। ${n} पूर्ण वर्ग नहीं, इसलिए √${n} अपरिमेय है।` }; },
  (r) => { const a = ri(r, 2, 20), p = pick(r, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
    return { topicId: "ch01-irrational", answer: "अपरिमेय",
      textHi: `सोचकर सिद्ध कीजिए: ${a} + √${p} अपरिमेय है। संकेत — अगर यह परिमेय होता तो √${p} के बारे में क्या निकलता? विरोधाभास की सोच लिखिए।`,
      textEn: `Prove ${a} + √${p} is irrational by contradiction.`,
      solutionHi: `अगर ${a} + √${p} परिमेय होता, तो √${p} = (परिमेय − ${a}) भी परिमेय होता, जो गलत है। इसलिए ${a} + √${p} अपरिमेय है।` }; },
  (r) => { const a = ri(r, 2, 15), p = pick(r, [2, 3, 5, 7, 11, 13, 17, 19]);
    return { topicId: "ch01-irrational", answer: `${a * a * p}, परिमेय`,
      textHi: `गणना करके सोचिए: (${a}√${p})² कितना होगा और वह परिमेय है या अपरिमेय? अपरिमेय संख्या का वर्ग परिमेय कैसे हो सकता है — कारण लिखिए।`,
      textEn: `Compute (${a}√${p})²; rational or irrational? Why?`,
      solutionHi: `(${a}√${p})² = ${a * a} × ${p} = ${a * a * p}, जो पूर्णांक है, इसलिए परिमेय। वर्ग करने से वर्गमूल हट जाता है।` }; },
  (r) => { const d = pick(r, ["0.1010010001…", "0.2323323332…", "1.41421356…", "0.5050050005…", "2.718281828…", "0.1234567891011…"]);
    return { topicId: "ch01-irrational", answer: "अपरिमेय — दशमलव न समाप्त, न आवर्ती",
      textHi: `संख्या ${d} परिमेय है या अपरिमेय? दशमलव प्रसार के नियम से कारण लिखिए — समाप्त होने या दोहराने (आवर्ती) में से क्या दिख रहा है?`,
      textEn: `Is ${d} rational or irrational? Use decimal expansion rule.`,
      solutionHi: `दशमलव न समाप्त होता है, न कोई अंक-समूह दोहराता है, इसलिए संख्या अपरिमेय है। परिमेय का दशमलव या समाप्त होता है या आवर्ती।` }; },
);
TEMPLATES.ch03.push(
  (r) => { const x = ri(r, 1, 12), y = ri(r, 1, 12), s = x + y, d = x - y;
    return { topicId: "ch03-graph", answer: `(${x}, ${y}) पर काटती हैं`,
      textHi: `रेखाएँ x + y = ${s} और x − y = ${d} ग्राफ़ पर कहाँ काटेंगी? दोनों के दो-दो बिंदु निकालकर प्रतिच्छेद बिंदु ज्ञात कीजिए और बताइए कि वही बिंदु समीकरण युग्म का हल क्यों है।`,
      textEn: `Where do x+y=${s} and x−y=${d} intersect? Why is that the solution?`,
      solutionHi: `दोनों समीकरण हल करने पर x = ${x}, y = ${y}। प्रतिच्छेद बिंदु (${x}, ${y}) दोनों रेखाओं पर है, इसलिए दोनों समीकरण संतुष्ट होते हैं।` }; },
  (r) => { const a = ri(r, 2, 9), b = ri(r, 2, 9), k = ri(r, 2, 5), c1 = ri(r, 3, 20), c2 = c1 + ri(r, 1, 12);
    return { topicId: "ch03-graph", answer: "समांतर — कोई हल नहीं",
      textHi: `समीकरण युग्म ${a}x + ${b}y = ${c1} और ${k * a}x + ${k * b}y = ${k * c2} की रेखाएँ ग्राफ़ पर कैसी होंगी — काटेंगी, समांतर होंगी या संपाती? गुणांकों के अनुपात से कारण लिखिए।`,
      textEn: `Lines ${a}x+${b}y=${c1} and ${k * a}x+${k * b}y=${k * c2}: intersecting, parallel or coincident?`,
      solutionHi: `x और y के गुणांकों का अनुपात 1/${k} बराबर है, पर अचर पद का अनुपात अलग है, इसलिए रेखाएँ समांतर हैं और कोई हल नहीं है।` }; },
  (r) => { const x = ri(r, 2, 15), y = ri(r, 2, 15), a = ri(r, 2, 6), b = ri(r, 2, 6);
    return { topicId: "ch03-subst", answer: `x=${x}, y=${y}`,
      textHi: `प्रतिस्थापन विधि से हल कीजिए: x = y + ${x - y} और ${a}x + ${b}y = ${a * x + b * y}। सोचिए — पहला समीकरण पहले से x के रूप में क्यों सुविधाजनक है?`,
      textEn: `Solve by substitution: x=y+${x - y}, ${a}x+${b}y=${a * x + b * y}.`,
      solutionHi: `x का मान दूसरे में रखने पर ${a}(y + ${x - y}) + ${b}y = ${a * x + b * y}, हल करने पर y = ${y}, फिर x = ${x}।` }; },
  (r) => { const pen = ri(r, 4, 15), copy = ri(r, 15, 45), a = ri(r, 2, 6), b = ri(r, 1, 5);
    return { topicId: "ch03-subst", answer: `कलम ₹${pen}, कॉपी ₹${copy}`,
      textHi: `एक कॉपी का दाम एक कलम से ₹${copy - pen} ज़्यादा है। ${a} कलम और ${b} कॉपी के कुल ₹${a * pen + b * copy} लगे। प्रतिस्थापन विधि से दोनों के दाम निकालिए।`,
      textEn: `Copy costs ₹${copy - pen} more than pen; ${a} pens + ${b} copies = ₹${a * pen + b * copy}. Prices by substitution?`,
      solutionHi: `कलम x, कॉपी x + ${copy - pen} मानकर ${a}x + ${b}(x + ${copy - pen}) = ${a * pen + b * copy}, हल से x = ${pen}, कॉपी = ₹${copy}।` }; },
);
TEMPLATES.ch05.push(
  (r) => { const first = ri(r, 5, 30), inc = ri(r, 2, 12), rows = ri(r, 8, 25);
    const total = (rows * (2 * first + (rows - 1) * inc)) / 2;
    return { topicId: "ch05-word", answer: `${total} कुर्सियाँ`,
      textHi: `सभा-भवन की पहली पंक्ति में ${first} कुर्सियाँ हैं और हर अगली पंक्ति में ${inc} कुर्सियाँ बढ़ जाती हैं। ${rows} पंक्तियों में कुल कितनी कुर्सियाँ होंगी? श्रेढ़ी पहचानकर हल कीजिए।`,
      textEn: `First row ${first} chairs, each row +${inc}, ${rows} rows: total chairs?`,
      solutionHi: `यह AP है: a=${first}, d=${inc}, n=${rows}। योग = ${rows}/2 × (2×${first} + ${rows - 1}×${inc}) = ${total}।` }; },
  (r) => { const start = ri(r, 100, 900), inc = pick(r, [10, 20, 25, 50, 100]), months = ri(r, 6, 24);
    const total = (months * (2 * start + (months - 1) * inc)) / 2;
    return { topicId: "ch05-word", answer: `₹${total}`,
      textHi: `${pick(r, NAMES)} पहले महीने ₹${start} बचाता है और हर महीने बचत ₹${inc} बढ़ा देता है। ${months} महीनों में कुल बचत कितनी होगी? आख़िरी महीने की बचत भी निकालिए।`,
      textEn: `Saving starts ₹${start}, +₹${inc}/month, ${months} months: total and last month?`,
      solutionHi: `आख़िरी महीना = ${start} + ${months - 1}×${inc} = ₹${start + (months - 1) * inc}। कुल = ${months}/2 × (${start} + ${start + (months - 1) * inc}) = ₹${total}।` }; },
  (r) => { const a = ri(r, 3, 20), d = ri(r, 2, 9), n = ri(r, 10, 30), term = a + (n - 1) * d;
    return { topicId: "ch05-word", answer: `${n} दिन`,
      textHi: `एक पौधा पहले दिन ${a} सेमी ऊँचा है और रोज़ ${d} सेमी बढ़ता है। वह ${term} सेमी ऊँचा कितने दिन में होगा? उल्टा सोचकर दिन निकालिए और जाँच कीजिए।`,
      textEn: `Plant ${a} cm, grows ${d} cm/day: days to reach ${term} cm?`,
      solutionHi: `${a} + (n−1)${d} = ${term} से n−1 = ${n - 1}, इसलिए n = ${n} दिन।` }; },
);
TEMPLATES.ch14.push(
  (r) => { const l = pick(r, [0, 10, 20, 30, 40]), h = pick(r, [5, 10, 20]);
    const f0 = ri(r, 2, 10), f1 = f0 + ri(r, 4, 14), f2 = ri(r, 1, f0 + 2);
    const mode = round2(l + ((f1 - f0) / (2 * f1 - f0 - f2)) * h);
    return { topicId: "ch14-mode", answer: String(mode),
      textHi: `वर्ग ${l}–${l + h} की बारंबारता ${f1} है, उससे पहले वाले वर्ग की ${f0} और बाद वाले की ${f2} है, और यही बहुलक वर्ग है। बहुलक का सूत्र लगाकर मान निकालिए। सोचिए — बहुलक वर्ग के अंदर ही क्यों आता है?`,
      textEn: `Modal class ${l}–${l + h}, f1=${f1}, f0=${f0}, f2=${f2}: mode?`,
      solutionHi: `बहुलक = ${l} + ((${f1}−${f0})/(2×${f1}−${f0}−${f2})) × ${h} = ${mode}। यह बहुलक वर्ग ${l}–${l + h} के अंदर है।` }; },
  (r) => { const l = pick(r, [0, 10, 20, 30]), h = 10, total = pick(r, [40, 50, 60, 80, 100]);
    const cf = Math.floor(total / 2) - ri(r, 3, 12), f = ri(r, 12, 25);
    const median = round2(l + ((total / 2 - cf) / f) * h);
    return { topicId: "ch14-median", answer: String(median),
      textHi: `कुल बारंबारता ${total} है। माध्यिका वर्ग ${l}–${l + h} है, उससे पहले की संचयी बारंबारता ${cf} और माध्यिका वर्ग की बारंबारता ${f} है। माध्यिका का सूत्र लगाकर मान निकालिए। सोचिए — सूत्र में ${total}/2 क्यों आता है?`,
      textEn: `N=${total}, median class ${l}–${l + h}, cf=${cf}, f=${f}: median?`,
      solutionHi: `माध्यिका = ${l} + ((${total}/2 − ${cf})/${f}) × ${h} = ${median}। ${total}/2 बीच वाला स्थान बताता है।` }; },
  (r) => { const vals = [ri(r, 2, 9), ri(r, 3, 10), ri(r, 4, 12), ri(r, 5, 15), ri(r, 6, 18)].sort((a, b) => a - b);
    return { topicId: "ch14-median", answer: String(vals[2]),
      textHi: `पाँच विद्यार्थियों के अंक ${vals.join(", ")} हैं (बढ़ते क्रम में)। माध्यिका निकालिए। सोचिए — माध्यिका निकालने से पहले क्रम में लगाना क्यों ज़रूरी है?`,
      textEn: `Median of ${vals.join(", ")}; why sort first?`,
      solutionHi: `5 मानों में बीच वाला तीसरा मान है: माध्यिका = ${vals[2]}। क्रम बिना बीच का मान गलत निकल सकता है।` }; },
  (r) => { const modeVal = ri(r, 3, 20), times = ri(r, 3, 8), others = [ri(r, 1, 25), ri(r, 1, 25), ri(r, 1, 25)].filter((v) => v !== modeVal);
    const data = [...Array(times).fill(modeVal), ...others];
    return { topicId: "ch14-mode", answer: String(modeVal),
      textHi: `आँकड़े हैं: ${data.join(", ")}। बहुलक निकालिए। सोचिए — सबसे बड़ा मान ही बहुलक क्यों नहीं होता?`,
      textEn: `Mode of ${data.join(", ")}; why isn't the largest value the mode?`,
      solutionHi: `${modeVal} सबसे ज़्यादा (${times} बार) आया है, इसलिए बहुलक = ${modeVal}। बहुलक बारंबारता से तय होता है, आकार से नहीं।` }; },
);

// ---------------------------------------------------------------------------
// ALL-TOPICS free-hand bank (Manish order, 19 Dec 2026 night): a teacher may
// teach ANY topic at ANY time, so every topic in the system — Bihar-book-only
// topics (Euclid, decimal expansions, division algorithm, cross-multiplication,
// completing the square, areas/Pythagoras, triangle area by coordinates,
// Constructions, frustum, ogive) and labelled Enrichment topics — must make a
// full DPP on its own when the teacher explicitly chooses it. Whole-chapter
// DPPs still use common-core (NCERT) topics only, so nothing non-NCERT mixes
// in silently; explicit topic/chapter choice is the teacher's free hand.
// ---------------------------------------------------------------------------
TEMPLATES.ch01.push(
  (r) => { const b = ri(r, 12, 60), q = ri(r, 3, 15), rem = ri(r, 1, b - 1), a = b * q + rem;
    return { topicId: "ch01-euclid", answer: `q = ${q}, r = ${rem}`,
      textHi: `यूक्लिड विभाजन प्रमेयिका से ${a} को ${b} से भाग देने पर भागफल q और शेषफल r निकालिए, अर्थात ${a} = ${b}q + r के रूप में लिखिए। सोचिए — r हमेशा ${b} से छोटा क्यों रखा जाता है?`,
      textEn: `Write ${a} = ${b}q + r (Euclid's division lemma); why is r < ${b}?`,
      solutionHi: `${a} = ${b} × ${q} + ${rem}, इसलिए q = ${q}, r = ${rem}। शेषफल भाजक से छोटा न हो तो एक बार और भाग जा सकता है, इसलिए 0 ≤ r < ${b}।` }; },
  (r) => { const g = ri(r, 4, 25), a = g * ri(r, 5, 14), b = g * ri(r, 3, 11);
    return { topicId: "ch01-euclid", answer: `HCF = ${gcd(a, b)}`,
      textHi: `यूक्लिड विभाजन एल्गोरिथ्म के चरण लिखकर ${a} और ${b} का HCF निकालिए। हर चरण में शेषफल छोटा क्यों होता जाता है — सोचकर कारण भी लिखिए।`,
      textEn: `HCF of ${a} and ${b} by Euclid's algorithm, with steps.`,
      solutionHi: `बड़ी संख्या को छोटी से भाग देकर शेषफल लेते जाएँ; अंतिम अशून्य शेषफल ही HCF है। HCF(${a}, ${b}) = ${gcd(a, b)}। शेषफल हर बार भाजक से छोटा होता है, इसलिए प्रक्रिया रुकती है।` }; },
  (r) => { const d = pick(r, [8, 16, 20, 25, 40, 50, 125, 200]), n = ri(r, 1, d - 1);
    return { topicId: "ch01-decimal", answer: "सांत (terminating) दशमलव",
      textHi: `परिमेय संख्या ${n}/${d} का दशमलव प्रसार सांत होगा या असांत आवर्ती? हर ${d} के अभाज्य गुणनखंड देखकर कारण सहित बताइए, भाग करके नहीं।`,
      textEn: `Is ${n}/${d} terminating or non-terminating repeating? Use prime factors of ${d}.`,
      solutionHi: `${d} के अभाज्य गुणनखंडों में सिर्फ़ 2 और 5 हैं, इसलिए दशमलव प्रसार सांत (terminating) होगा।` }; },
  (r) => { const d = pick(r, [3, 6, 7, 9, 11, 12, 13, 14, 15, 18, 21, 22]), n = ri(r, 1, d - 1);
    return { topicId: "ch01-decimal", answer: "असांत आवर्ती दशमलव",
      textHi: `सोचकर बताइए: ${n}/${d} का दशमलव प्रसार सांत होगा या असांत आवर्ती? हर के अभाज्य गुणनखंडों में 2 और 5 के अलावा कौन-सा अभाज्य आ रहा है — उसी से कारण लिखिए।`,
      textEn: `Is ${n}/${d} terminating? Which prime besides 2 and 5 appears?`,
      solutionHi: `${d} के गुणनखंडों में 2 और 5 के अलावा अन्य अभाज्य है, इसलिए दशमलव प्रसार असांत आवर्ती (दोहराने वाला) होगा।` }; },
  (r) => { const a = ri(r, 2, 9), b = ri(r, 2, 9), m = ri(r, 3, 12), n = a * b * m + ri(r, 1, 9);
    return { topicId: "ch01-enr", answer: `शेषफल ${n % a}, LCM ${(a * b) / gcd(a, b)}`,
      textHi: `[उन्नत/Enrichment] संख्या ${n} को ${a} से भाग देने पर शेषफल निकालिए। फिर सोचिए — अगर कोई संख्या ${a} और ${b} दोनों से पूरी-पूरी बँट जाए तो वह किस सबसे छोटी संख्या से ज़रूर बँटेगी? कारण सहित लिखिए।`,
      textEn: `[Enrichment] Remainder of ${n} upon division by ${a}; common multiple thinking with ${b}.`,
      solutionHi: `${n} = ${a} × ${Math.floor(n / a)} + ${n % a}, शेषफल ${n % a}। दोनों से बँटने वाली संख्या उनके LCM से ज़रूर बँटेगी; LCM(${a}, ${b}) = ${(a * b) / gcd(a, b)}।` }; },
);
TEMPLATES.ch02.push(
  (r) => { const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 1, 12);
    // (x-a)(x^2+bx+c) = x^3 + (b-a)x^2 + (c-ab)x - ac
    return { topicId: "ch02-division", answer: `भागफल x² + ${b}x + ${c}, शेषफल 0`,
      textHi: `बहुपद x³ + ${b - a}x² + ${c - a * b}x − ${a * c} को (x − ${a}) से भाग दीजिए। भागफल और शेषफल निकालिए और बताइए कि शेषफल 0 आने का मतलब क्या है।`,
      textEn: `Divide x³+${b - a}x²+${c - a * b}x−${a * c} by (x−${a}); quotient, remainder, meaning?`,
      solutionHi: `भाग करने पर भागफल x² + ${b}x + ${c} और शेषफल 0 आता है। शेषफल 0 का मतलब है (x − ${a}) बहुपद का गुणनखंड है और x = ${a} उसका शून्यक है।` }; },
  (r) => { const a = ri(r, 2, 12), b = ri(r, 1, 15), c = ri(r, 1, 20), val = a * a + b * a + c;
    return { topicId: "ch02-division", answer: `शेषफल ${val}`,
      textHi: `बहुपद p(x) = x² + ${b}x + ${c} को (x − ${a}) से भाग देने पर शेषफल कितना आएगा? लंबा भाग किए बिना शेषफल प्रमेय से निकालिए और सोचिए — p(${a}) ही शेषफल क्यों होता है?`,
      textEn: `Remainder when x²+${b}x+${c} is divided by (x−${a}), by remainder theorem.`,
      solutionHi: `शेषफल प्रमेय से शेषफल = p(${a}) = ${a * a} + ${b * a} + ${c} = ${val}। भाग में x = ${a} रखने पर भाजक 0 हो जाता है, बचता सिर्फ़ शेषफल है।` }; },
  (r) => { const a = ri(r, 2, 15), k = ri(r, 2, 8);
    return { topicId: "ch02-enr", answer: `p(${a}) = ${k * a * a + a}, p(${a + 1}) − p(${a}) = ${k * (2 * a + 1) + 1}`,
      textHi: `[उन्नत/Enrichment] बहुपद p(x) = ${k}x² + x के लिए p(${a}) और p(${a + 1}) − p(${a}) निकालिए। सोचिए — x एक बढ़ने पर मान कितना बढ़ा, और यह बढ़त x के साथ क्यों बदलती है?`,
      textEn: `[Enrichment] p(x)=${k}x²+x: p(${a}) and p(${a + 1})−p(${a}); why does growth change?`,
      solutionHi: `p(${a}) = ${k * a * a} + ${a} = ${k * a * a + a}। p(${a + 1}) − p(${a}) = ${k}(2×${a} + 1) + 1 = ${k * (2 * a + 1) + 1}। वर्ग वाला पद बढ़त को x के साथ बढ़ाता है।` }; },
);
TEMPLATES.ch03.push(
  (r) => { const x = ri(r, 2, 15), y = ri(r, 2, 15), a1 = ri(r, 2, 6), b1 = ri(r, 1, 5), a2 = ri(r, 1, 5), b2 = ri(r, 2, 6);
    return { topicId: "ch03-cross", answer: `x = ${x}, y = ${y}`,
      textHi: `वज्र-गुणन विधि से हल कीजिए: ${a1}x + ${b1}y = ${a1 * x + b1 * y} और ${a2}x + ${b2}y = ${a2 * x + b2 * y}। सूत्र लिखकर हर कदम दिखाइए और अंत में मान रखकर जाँच भी कीजिए।`,
      textEn: `Solve by cross-multiplication: ${a1}x+${b1}y=${a1 * x + b1 * y}, ${a2}x+${b2}y=${a2 * x + b2 * y}.`,
      solutionHi: `वज्र-गुणन सूत्र लगाने पर x = ${x}, y = ${y} आता है। जाँच: ${a1}×${x} + ${b1}×${y} = ${a1 * x + b1 * y} और ${a2}×${x} + ${b2}×${y} = ${a2 * x + b2 * y} — दोनों सही।` }; },
  (r) => { const y = ri(r, 3, 20), x = y + ri(r, 2, 18), name = pick(r, NAMES);
    return { topicId: "ch03-elim", answer: `${x} और ${y}`,
      textHi: `${name} के पास दो थैलियों में कुल ${x + y} आम हैं और पहली थैली में दूसरी से ${x - y} आम ज़्यादा हैं। विलोपन विधि से निकालिए — हर थैली में कितने आम हैं?`,
      textEn: `Two bags total ${x + y} mangoes, first has ${x - y} more. Counts by elimination?`,
      solutionHi: `पहली a, दूसरी b मानें: a + b = ${x + y} और a − b = ${x - y}। जोड़ने पर 2a = ${2 * x}, a = ${x}; तब b = ${x + y} − ${x} = ${y}।` }; },
  (r) => { const a = ri(r, 4, 18), b = ri(r, 2, 12), k = ri(r, 2, 6);
    return { topicId: "ch03-elim", answer: `x = ${a}, y = ${b}`,
      textHi: `विलोपन विधि से हल कीजिए: x + y = ${a + b} और ${k}x − ${k}y = ${k * (a - b)}। सोचिए — दूसरा समीकरण पहले ${k} से भाग देने पर आसान क्यों हो जाता है?`,
      textEn: `Solve by elimination: x+y=${a + b}, ${k}x−${k}y=${k * (a - b)}.`,
      solutionHi: `दूसरे को ${k} से भाग देने पर x − y = ${a - b}। पहले के साथ जोड़ने पर 2x = ${2 * a}, x = ${a}; तब y = ${a + b} − ${a} = ${b}।` }; },
);
TEMPLATES.ch04.push(
  (r) => { const b = pick(r, [2, 4, 6, 8, 10, 12, 14, 16, 18, 20]), root = ri(r, 3, 15), c = root * root + b * root;
    return { topicId: "ch04-complete-square", answer: `x = ${root} या x = ${-root - b}`,
      textHi: `पूर्ण वर्ग विधि से हल कीजिए: x² + ${b}x − ${c} = 0। हर कदम लिखिए — दोनों ओर कितना जोड़ना पड़ा और क्यों, यह भी समझाइए।`,
      textEn: `Solve x²+${b}x−${c}=0 by completing the square; explain each step.`,
      solutionHi: `दोनों ओर (${b}/2)² = ${(b / 2) ** 2} जोड़ने पर (x + ${b / 2})² = ${c + (b / 2) ** 2} = ${(root + b / 2) ** 2}। इसलिए x + ${b / 2} = ±${root + b / 2}, x = ${root} या ${-root - b}।` }; },
  (r) => { const b = pick(r, [2, 4, 6, 8, 10, 12]), c = ri(r, 5, 40);
    return { topicId: "ch04-complete-square", answer: `(x + ${b / 2})² + ${c - (b / 2) ** 2}`,
      textHi: `व्यंजक x² + ${b}x + ${c} को पूर्ण वर्ग के रूप (x + k)² + m में लिखिए। सोचिए — k का मान ${b} का आधा ही क्यों आता है?`,
      textEn: `Write x²+${b}x+${c} as (x+k)²+m; why is k half of ${b}?`,
      solutionHi: `(x + ${b / 2})² = x² + ${b}x + ${(b / 2) ** 2} होता है, इसलिए x² + ${b}x + ${c} = (x + ${b / 2})² + ${c - (b / 2) ** 2}। बीच वाला पद 2kx है, इसलिए k = ${b}/2।` }; },
  (r) => { const a = ri(r, 2, 14), b = ri(r, 2, 14), k = ri(r, 2, 6);
    return { topicId: "ch04-formula", answer: `x = ${a}, ${b}`,
      textHi: `द्विघाती सूत्र से हल कीजिए: ${k}x² − ${k * (a + b)}x + ${k * a * b} = 0। सोचिए — सूत्र लगाने से पहले ${k} से भाग दे देने पर हिसाब आसान क्यों हो जाता है, पर मूल क्यों नहीं बदलते?`,
      textEn: `Solve ${k}x²−${k * (a + b)}x+${k * a * b}=0 by quadratic formula.`,
      solutionHi: `${k} से भाग देने पर x² − ${a + b}x + ${a * b} = 0। सूत्र से x = [${a + b} ± √(${(a + b) ** 2} − ${4 * a * b})]/2 = [${a + b} ± ${Math.abs(a - b)}]/2, इसलिए x = ${a} या ${b}।` }; },
  (r) => { const a = ri(r, 3, 16), b = ri(r, 2, 16);
    return { topicId: "ch04-formula", answer: `मूल ${a} और ${-b}`,
      textHi: `समीकरण x² + ${b - a}x − ${a * b} = 0 के मूल द्विघाती सूत्र से निकालिए। एक मूल ऋणात्मक क्यों आया — गुणनफल के चिह्न से सोचकर कारण भी लिखिए।`,
      textEn: `Roots of x²+${b - a}x−${a * b}=0 by formula; why is one root negative?`,
      solutionHi: `D = ${b - a}² + ${4 * a * b} = ${(a + b) ** 2}, √D = ${a + b}। x = [${a - b} ± ${a + b}]/2, मूल ${a} और ${-b}। गुणनफल ऋणात्मक है, इसलिए मूल विपरीत चिह्न के हैं।` }; },
);
TEMPLATES.ch05.push(
  (r) => { const n = ri(r, 6, 30), sum = n * n;
    return { topicId: "ch05-enr", answer: String(sum),
      textHi: `[उन्नत/Enrichment] पहले ${n} विषम संख्याओं 1 + 3 + 5 + … का योग बिना एक-एक जोड़े निकालिए। पैटर्न सोचिए — योग किसी वर्ग से क्यों जुड़ता है?`,
      textEn: `[Enrichment] Sum of first ${n} odd numbers; why is it a square?`,
      solutionHi: `यह AP है: a=1, d=2, n=${n}। योग = ${n}/2 × (2 + ${n - 1}×2) = ${n}² = ${sum}। हर नई विषम संख्या वर्ग को अगले वर्ग तक बढ़ाती है।` }; },
  (r) => { const a = ri(r, 3, 20), d = ri(r, 2, 10), n = ri(r, 8, 25);
    const sum = (n * (2 * a + (n - 1) * d)) / 2, name = pick(r, NAMES);
    return { topicId: "ch05-sum", answer: `${sum} पृष्ठ`,
      textHi: `${name} पहले दिन ${a} पृष्ठ पढ़ता है और रोज़ ${d} पृष्ठ ज़्यादा पढ़ता है। ${n} दिनों में कुल कितने पृष्ठ पढ़ेगा? आख़िरी दिन के पृष्ठ भी निकालकर जाँच कीजिए।`,
      textEn: `Reads ${a} pages day 1, +${d}/day, ${n} days: total pages?`,
      solutionHi: `आख़िरी दिन = ${a} + ${n - 1}×${d} = ${a + (n - 1) * d} पृष्ठ। कुल = ${n}/2 × (${a} + ${a + (n - 1) * d}) = ${sum} पृष्ठ।` }; },
  (r) => { const first = ri(r, 10, 60), last = first + ri(r, 20, 90), n = pick(r, [10, 12, 15, 20, 24, 30]);
    const sum = (n * (first + last)) / 2;
    return { topicId: "ch05-sum", answer: String(sum),
      textHi: `किसी समांतर श्रेढ़ी का पहला पद ${first}, आख़िरी पद ${last} और कुल ${n} पद हैं। सभी पदों का योग निकालिए। सोचिए — योग के लिए सार्व अंतर जाने बिना भी काम क्यों चल गया?`,
      textEn: `AP first term ${first}, last ${last}, ${n} terms: sum? Why is d not needed?`,
      solutionHi: `योग = n/2 × (पहला + आख़िरी) = ${n}/2 × ${first + last} = ${sum}। जोड़ी बनाने पर हर जोड़ी का योग पहला+आख़िरी ही रहता है, इसलिए d नहीं चाहिए।` }; },
);
TEMPLATES.ch06.push(
  (r) => { const k = ri(r, 2, 9), area = ri(r, 3, 20);
    return { topicId: "ch06-area", answer: `${area * k * k} सेमी²`,
      textHi: `दो समरूप त्रिभुजों की संगत भुजाओं का अनुपात 1 : ${k} है। छोटे त्रिभुज का क्षेत्रफल ${area} सेमी² है। बड़े त्रिभुज का क्षेत्रफल निकालिए और बताइए कि क्षेत्रफल का अनुपात भुजा के अनुपात का वर्ग क्यों होता है।`,
      textEn: `Similar triangles sides 1:${k}, small area ${area}. Big area? Why squared?`,
      solutionHi: `क्षेत्रफलों का अनुपात = (1/${k})² = 1/${k * k}, इसलिए बड़ा क्षेत्रफल = ${area} × ${k * k} = ${area * k * k} सेमी²। आधार और ऊँचाई दोनों ${k} गुने होते हैं।` }; },
  (r) => { const [x, y, z] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15]] as const), k = ri(r, 2, 8);
    return { topicId: "ch06-pythagoras", answer: `${z * k} मीटर`,
      textHi: `एक खंभे की ऊँचाई ${y * k} मीटर है और उसकी चोटी से बँधी रस्सी ज़मीन पर खंभे से ${x * k} मीटर दूर बँधी है। रस्सी की लंबाई पाइथागोरस प्रमेय से निकालिए। सोचिए — रस्सी खंभे से लंबी क्यों होनी चाहिए?`,
      textEn: `Pole ${y * k} m, rope tied ${x * k} m from base. Rope length by Pythagoras?`,
      solutionHi: `रस्सी कर्ण है: लंबाई² = ${x * k}² + ${y * k}² = ${(z * k) ** 2}, इसलिए रस्सी = ${z * k} मीटर। कर्ण समकोण त्रिभुज की सबसे लंबी भुजा होती है।` }; },
  (r) => { const a = ri(r, 5, 14), b = ri(r, 5, 14); let c = Math.max(a, b) + ri(r, 1, Math.min(a, b) - 1); if (c * c === a * a + b * b) c += 1;
    return { topicId: "ch06-pythagoras", answer: "समकोण त्रिभुज नहीं है",
      textHi: `किसी त्रिभुज की भुजाएँ ${a}, ${b} और ${c} सेमी हैं। क्या यह समकोण त्रिभुज है? पाइथागोरस प्रमेय के विलोम से जाँच करके कारण लिखिए — सबसे लंबी भुजा को कर्ण मानकर सोचना क्यों ज़रूरी है?`,
      textEn: `Sides ${a}, ${b}, ${c}: right triangle? Check by converse of Pythagoras.`,
      solutionHi: `सबसे लंबी भुजा ${c} है। ${a}² + ${b}² = ${a * a + b * b} और ${c}² = ${c * c} — बराबर नहीं हैं, इसलिए त्रिभुज समकोण नहीं है। कर्ण हमेशा सबसे लंबी भुजा होती है।` }; },
);
TEMPLATES.ch07.push(
  (r) => { const x = ri(r, 2, 14), y = ri(r, 2, 14);
    return { topicId: "ch07-area", answer: `${round2((x * y) / 2)} वर्ग इकाई`,
      textHi: `बिंदुओं (0, 0), (${x}, 0) और (0, ${y}) से बने त्रिभुज का क्षेत्रफल निर्देशांक सूत्र से निकालिए। सोचिए — यह त्रिभुज समकोण क्यों है और सूत्र का उत्तर आधार×ऊँचाई/2 से क्यों मिलता है?`,
      textEn: `Area of triangle (0,0), (${x},0), (0,${y}) by coordinate formula.`,
      solutionHi: `क्षेत्रफल = 1/2 |0(0−${y}) + ${x}(${y}−0) + 0(0−0)| = ${x * y}/2 = ${round2((x * y) / 2)} वर्ग इकाई। अक्षों पर भुजाएँ लंबवत हैं, इसलिए आधार×ऊँचाई/2 भी यही देता है।` }; },
  (r) => { const a = ri(r, 1, 10), b = ri(r, 1, 10), dx = ri(r, 2, 9), dy = ri(r, 2, 9);
    const area = round2(Math.abs(a * (b + dy) + (a + dx) * b + (a + 2 * dx) * (b + 2 * dy) - ((a + dx) * (b + 2 * dy) + (a + 2 * dx) * b + a * (b + dy))) / 2);
    return { topicId: "ch07-area", answer: "क्षेत्रफल 0 — तीनों बिंदु संरेख हैं",
      textHi: `बिंदु A(${a}, ${b}), B(${a + dx}, ${b + dy}) और C(${a + 2 * dx}, ${b + 2 * dy}) हैं। त्रिभुज ABC का क्षेत्रफल निकालिए और बताइए कि उत्तर से बिंदुओं की स्थिति के बारे में क्या पता चलता है।`,
      textEn: `Area of A(${a},${b}), B(${a + dx},${b + dy}), C(${a + 2 * dx},${b + 2 * dy}); what does it tell?`,
      solutionHi: `निर्देशांक सूत्र से क्षेत्रफल = ${area} आता है। क्षेत्रफल 0 का मतलब है तीनों बिंदु एक ही रेखा पर हैं (संरेख), त्रिभुज बनता ही नहीं।` }; },
);
TEMPLATES.ch11 = TEMPLATES.ch11 ?? [];
TEMPLATES.ch11.push(
  (r) => { const p = ri(r, 2, 9), q = ri(r, 2, 9), len = ri(r, 5, 14);
    return { topicId: "ch11-divide", answer: `अनुपात ${p}:${q}, भाग ${round2((len * p) / (p + q))} सेमी और ${round2((len * q) / (p + q))} सेमी`,
      textHi: `${len} सेमी लंबे रेखाखंड को ${p} : ${q} के अनुपात में बाँटने की रचना के चरण क्रम से लिखिए। रचना के बाद दोनों भागों की लंबाई हिसाब से भी निकालकर जाँच कीजिए।`,
      textEn: `Construction to divide ${len} cm segment in ratio ${p}:${q}; verify part lengths.`,
      solutionHi: `किरण खींचकर ${p + q} बराबर चाप अंकित करें, अंतिम बिंदु को दूसरे सिरे से जोड़कर समांतर रेखा खींचें — BPT से अनुपात ${p}:${q} मिलेगा। भाग = ${len}×${p}/${p + q} = ${round2((len * p) / (p + q))} सेमी और ${round2((len * q) / (p + q))} सेमी।` }; },
  (r) => { const rad = pick(r, [3, 4, 5, 6, 7, 8]), dist = rad + ri(r, 3, 10);
    const len = round2(Math.sqrt(dist * dist - rad * rad));
    return { topicId: "ch11-tangents", answer: `स्पर्श रेखा ≈ ${len} सेमी`,
      textHi: `त्रिज्या ${rad} सेमी वाले वृत्त के केंद्र से ${dist} सेमी दूर स्थित बाह्य बिंदु से स्पर्श रेखाओं की रचना के चरण लिखिए। स्पर्श रेखा की लंबाई हिसाब से निकालकर रचना की जाँच भी कीजिए।`,
      textEn: `Construction of tangents: radius ${rad} cm, external point ${dist} cm from centre; verify length.`,
      solutionHi: `केंद्र और बाह्य बिंदु जोड़कर उसका मध्य-बिंदु लें, उससे वृत्त खींचकर प्रतिच्छेद बिंदुओं को बाह्य बिंदु से जोड़ें — यही स्पर्श रेखाएँ हैं। लंबाई = √(${dist}² − ${rad}²) ≈ ${len} सेमी।` }; },
  (r) => { const ang = pick(r, [40, 50, 60, 70, 80, 90, 100, 120]);
    return { topicId: "ch11-tangents", answer: `${180 - ang}°`,
      textHi: `वृत्त के बाह्य बिंदु से खींची दो स्पर्श रेखाओं के बीच का कोण ${ang}° है। दोनों स्पर्श बिंदुओं पर त्रिज्याओं के बीच का कोण निकालिए। चतुर्भुज के कोणों के योग से सोचकर कारण लिखिए।`,
      textEn: `Angle between two tangents is ${ang}°. Angle between the two radii?`,
      solutionHi: `स्पर्श बिंदुओं पर त्रिज्या स्पर्श रेखा पर लंब होती है, इसलिए चतुर्भुज में दो कोण 90° के हैं। शेष दो का योग 180°: त्रिज्याओं के बीच का कोण = 180° − ${ang}° = ${180 - ang}°।` }; },
);
TEMPLATES.ch13.push(
  (r) => { const R = pick(r, [7, 14, 21]), rr = pick(r, [3, 7, 10]), h = pick(r, [7, 14, 21]);
    const vol = round2((22 / 7) * (h / 3) * (R * R + R * rr + rr * rr));
    return { topicId: "ch13-frustum", answer: `${vol} सेमी³`,
      textHi: `शंकु के छिन्नक (frustum) की ऊँचाई ${h} सेमी और दोनों वृत्ताकार सिरों की त्रिज्याएँ ${R} सेमी व ${rr} सेमी हैं। उसका आयतन निकालिए (π = 22/7)। सोचिए — यह बेलन और शंकु दोनों से कैसे अलग है?`,
      textEn: `Frustum height ${h}, radii ${R} and ${rr}: volume (π=22/7)?`,
      solutionHi: `आयतन = (1/3)πh(R² + Rr + r²) = (1/3)×(22/7)×${h}×(${R * R} + ${R * rr} + ${rr * rr}) = ${vol} सेमी³। दोनों सिरे अलग-अलग आकार के हैं, इसलिए सूत्र में तीनों पद आते हैं।` }; },
  (r) => { const R = ri(r, 8, 20), rr = ri(r, 2, 7), h = pick(r, [6, 8, 12, 15, 24]);
    const slant = round2(Math.sqrt(h * h + (R - rr) ** 2));
    return { topicId: "ch13-frustum", answer: `तिर्यक ऊँचाई ≈ ${slant} सेमी`,
      textHi: `छिन्नक की ऊँचाई ${h} सेमी, बड़ी त्रिज्या ${R} सेमी और छोटी त्रिज्या ${rr} सेमी है। उसकी तिर्यक ऊँचाई (slant height) निकालिए। सोचिए — सूत्र में (R − r) क्यों आता है, R + r क्यों नहीं?`,
      textEn: `Frustum h=${h}, R=${R}, r=${rr}: slant height? Why (R−r)?`,
      solutionHi: `तिर्यक ऊँचाई = √(h² + (R−r)²) = √(${h * h} + ${(R - rr) ** 2}) ≈ ${slant} सेमी। किनारा अंदर की ओर झुका है, इसलिए क्षैतिज अंतर R − r है।` }; },
);
TEMPLATES.ch14.push(
  (r) => { const f = [ri(r, 3, 12), ri(r, 5, 15), ri(r, 8, 20), ri(r, 4, 14), ri(r, 2, 10)];
    const cf = f.reduce<number[]>((acc, v) => [...acc, (acc[acc.length - 1] ?? 0) + v], []);
    return { topicId: "ch14-ogive", answer: `संचयी बारंबारताएँ ${cf.join(", ")}`,
      textHi: `वर्गों 0–10, 10–20, 20–30, 30–40, 40–50 की बारंबारताएँ क्रमशः ${f.join(", ")} हैं। 'से कम' (less than) संचयी बारंबारता तालिका बनाइए और बताइए कि ogive (संचयी बारंबारता वक्र) पर कौन-कौन से बिंदु अंकित होंगे।`,
      textEn: `Frequencies ${f.join(", ")} for classes 0–50: less-than cumulative table and ogive points?`,
      solutionHi: `संचयी बारंबारताएँ जोड़ते जाने पर ${cf.join(", ")} आती हैं। Ogive पर बिंदु (10, ${cf[0]}), (20, ${cf[1]}), (30, ${cf[2]}), (40, ${cf[3]}), (50, ${cf[4]}) अंकित होंगे।` }; },
  (r) => { const total = pick(r, [40, 50, 60, 80, 100]), below = ri(r, 5, 20);
    return { topicId: "ch14-ogive", answer: `माध्यिका ${total / 2}वीं संचयी बारंबारता पर पढ़ी जाएगी`,
      textHi: `कुल ${total} विद्यार्थियों के अंकों का ogive बनाया गया है। माध्यिका ogive पर किस संचयी बारंबारता के सामने पढ़ी जाएगी? अगर ${below} अंक से कम वाले विद्यार्थी ogive से पढ़ने हों तो तरीका शब्दों में समझाइए।`,
      textEn: `Ogive for ${total} students: at which cumulative frequency is the median read? How to read below-${below} count?`,
      solutionHi: `माध्यिका N/2 = ${total}/2 = ${total / 2} संचयी बारंबारता के सामने x-अक्ष पर पढ़ी जाती है। ${below} अंक पर लंब उठाकर वक्र से मिलाएँ, फिर y-अक्ष पर संचयी बारंबारता पढ़ें — वही ${below} से कम वालों की संख्या है।` }; },
  (r) => { const vals = [ri(r, 4, 15), ri(r, 6, 18), ri(r, 8, 22), ri(r, 10, 26), ri(r, 12, 30)];
    const mean = round2(vals.reduce((a, b) => a + b, 0) / 5);
    return { topicId: "ch14-mean", answer: String(mean),
      textHi: `पाँच दिनों में दुकान पर क्रमशः ${vals.join(", ")} ग्राहक आए। रोज़ के ग्राहकों का माध्य निकालिए। सोचिए — माध्य पूर्णांक न आए तो क्या वह गलत है? कारण सहित लिखिए।`,
      textEn: `Mean of daily customers ${vals.join(", ")}; can a mean be non-integer?`,
      solutionHi: `माध्य = (${vals.join(" + ")})/5 = ${vals.reduce((a, b) => a + b, 0)}/5 = ${mean}। माध्य औसत है, असली गिनती नहीं, इसलिए दशमलव में आना बिल्कुल सही है।` }; },
);
TEMPLATES.ch15.push(
  (r) => { const s = ri(r, 3, 11), fav = 6 - Math.abs(7 - s);
    return { topicId: "ch15-enr", answer: `${fav}/36`,
      textHi: `[उन्नत/Enrichment] दो पासे एक साथ फेंके जाएँ तो योग ${s} आने की प्रायिकता निकालिए। अनुकूल जोड़ियाँ गिनकर दिखाइए और सोचिए — योग 7 सबसे ज़्यादा बार क्यों आता है?`,
      textEn: `[Enrichment] Two dice: P(sum = ${s})? Why is 7 most likely?`,
      solutionHi: `कुल परिणाम 36, योग ${s} की अनुकूल जोड़ियाँ ${fav} हैं, इसलिए प्रायिकता ${fav}/36। योग 7 की 6 जोड़ियाँ बनती हैं, सबसे ज़्यादा, इसलिए वह सबसे संभावित है।` }; },
  (r) => { const red = ri(r, 3, 9), blue = ri(r, 2, 8), total = red + blue;
    return { topicId: "ch15-enr", answer: `${red}/${total} × ${red - 1}/${total - 1}`,
      textHi: `[उन्नत/Enrichment] थैले में ${red} लाल और ${blue} नीली गेंदें हैं। बिना वापस रखे दो गेंदें निकाली जाएँ तो दोनों लाल होने की प्रायिकता निकालिए। सोचिए — दूसरी बार हर में एक कम क्यों हो गया?`,
      textEn: `[Enrichment] ${red} red, ${blue} blue, two drawn without replacement: P(both red)?`,
      solutionHi: `पहली लाल: ${red}/${total}। गेंद वापस नहीं रखी, इसलिए दूसरी लाल: ${red - 1}/${total - 1}। दोनों साथ = ${red}/${total} × ${red - 1}/${total - 1}।` }; },
);
TEMPLATES.ch08.push(
  (r) => { const a = ri(r, 2, 30), b = ri(r, 2, 30), val = round2(a + b / 2);
    return { topicId: "ch08-standard", answer: String(val),
      textHi: `${a} tan45° + ${b} sin30° का मान निकालिए। tan45° = 1 क्यों होता है — समद्विबाहु समकोण त्रिभुज की सोच से कारण भी लिखिए।`,
      textEn: `Evaluate ${a} tan45° + ${b} sin30°; why is tan45° = 1?`,
      solutionHi: `tan45° = 1 (लंब = आधार) और sin30° = 1/2, इसलिए मान = ${a} + ${b}/2 = ${val}।` }; },
  (r) => { const a = ri(r, 2, 24), b = ri(r, 2, 24), val = round2((3 * a) / 4 + b);
    return { topicId: "ch08-standard", answer: String(val),
      textHi: `${a} sin²60° + ${b} cos²0° का मान निकालिए। cos0° = 1 का मतलब त्रिभुज की भाषा में क्या है — सोचकर एक पंक्ति में लिखिए।`,
      textEn: `Evaluate ${a} sin²60° + ${b} cos²0°; what does cos0°=1 mean?`,
      solutionHi: `sin60° = √3/2, इसलिए sin²60° = 3/4; cos0° = 1। मान = ${a}×3/4 + ${b} = ${val}। कोण 0 पर आधार कर्ण के बराबर हो जाता है।` }; },
);
TEMPLATES.ch01.push(
  (r) => { const a = ri(r, 12, 90), b = ri(r, 12, 90);
    return { topicId: "ch01-fta", answer: `HCF ${gcd(a, b)}, LCM ${(a * b) / gcd(a, b)}`,
      textHi: `${a} और ${b} का अभाज्य गुणनखंड करके HCF और LCM दोनों निकालिए। जाँच कीजिए कि HCF × LCM = ${a} × ${b} होता है या नहीं — यह नियम क्यों काम करता है, एक पंक्ति में लिखिए।`,
      textEn: `Prime-factorise ${a} and ${b}; HCF, LCM, and verify HCF×LCM = product.`,
      solutionHi: `अभाज्य गुणनखंड से HCF = ${gcd(a, b)}, LCM = ${(a * b) / gcd(a, b)}। गुणनफल ${gcd(a, b)} × ${(a * b) / gcd(a, b)} = ${a * b} = ${a} × ${b} ✓, क्योंकि हर अभाज्य की घात HCF में छोटी और LCM में बड़ी आती है।` }; },
);
TEMPLATES.ch12.push(
  (r) => { const rad = pick(r, [7, 14, 21]), ang = pick(r, [60, 90, 120]);
    const seg = round2((ang / 360) * (22 / 7) * rad * rad - (rad * rad * Math.sin((ang * Math.PI) / 180)) / 2);
    return { topicId: "ch12-segment", answer: `लगभग ${seg} सेमी²`,
      textHi: `त्रिज्या ${rad} सेमी वाले वृत्त में ${ang}° कोण वाले त्रिज्यखंड से त्रिभुज काटकर वृत्तखंड (segment) बनाया गया। वृत्तखंड का क्षेत्रफल निकालिए (π = 22/7)। सोचिए — segment, sector से छोटा क्यों होता है?`,
      textEn: `Segment area: radius ${rad}, angle ${ang}°. Why smaller than sector?`,
      solutionHi: `वृत्तखंड = त्रिज्यखंड का क्षेत्रफल − त्रिभुज का क्षेत्रफल ≈ ${seg} सेमी²। त्रिभुज का हिस्सा घट जाता है, इसलिए segment sector से छोटा होता है।` }; },
);


TEMPLATES.ch05.push(
  (r) => { const n = ri(r, 6, 40), sum = n * (n + 1);
    return { topicId: "ch05-enr", answer: String(sum),
      textHi: `[उन्नत/Enrichment] पहले ${n} सम संख्याओं 2 + 4 + 6 + … का योग पैटर्न सोचकर निकालिए। विषम संख्याओं के योग से इसका संबंध भी लिखिए।`,
      textEn: `[Enrichment] Sum of first ${n} even numbers; relation with odd-number sum?`,
      solutionHi: `हर पद विषम वाले से 1 ज़्यादा है: योग = ${n}² + ${n} = ${n}×${n + 1} = ${sum}। AP सूत्र से भी यही आता है।` }; },
  (r) => { const a = ri(r, 3, 25), d = ri(r, 2, 12), n = pick(r, [5, 7, 9, 11, 13, 15]);
    const mid = a + ((n - 1) / 2) * d, sum = n * mid;
    return { topicId: "ch05-enr", answer: `योग ${sum}`,
      textHi: `[उन्नत/Enrichment] समांतर श्रेढ़ी का पहला पद ${a}, सार्व अंतर ${d} और कुल ${n} पद हैं। बीच वाले पद की सोच से पूरा योग निकालिए — जोड़ी बनाने पर हर जोड़ी का योग बीच वाले पद से कैसे जुड़ता है?`,
      textEn: `[Enrichment] AP a=${a}, d=${d}, ${n} terms: sum via middle term.`,
      solutionHi: `बीच वाला पद = ${a} + ${(n - 1) / 2}×${d} = ${mid}। हर जोड़ी का योग 2×${mid} है, इसलिए कुल योग = ${n} × ${mid} = ${sum}।` }; },
);
TEMPLATES.ch11.push(
  (r) => { const rad = ri(r, 3, 15), k = ri(r, 2, 9);
    return { topicId: "ch11-tangents", answer: `दोनों स्पर्श रेखाएँ बराबर, प्रत्येक ${k} सेमी की सोच से जाँच`,
      textHi: `त्रिज्या ${rad} सेमी वाले वृत्त के बाह्य बिंदु P से दो स्पर्श रेखाएँ PA और PB खींची गईं। अगर PA = ${k} सेमी हो तो PB कितनी होगी? रचना की सोच और सर्वांगसम त्रिभुजों से कारण लिखिए — नापकर नहीं, तर्क से।`,
      textEn: `Tangents PA, PB from external point, radius ${rad}, PA=${k}. PB? Reason, don't measure.`,
      solutionHi: `△OAP और △OBP सर्वांगसम हैं (कर्ण OP उभयनिष्ठ, OA = OB = ${rad} सेमी, समकोण स्पर्श बिंदु पर), इसलिए PB = PA = ${k} सेमी।` }; },
  (r) => { const d = ri(r, 6, 30), rad = ri(r, 2, d - 2);
    return { topicId: "ch11-tangents", answer: `मध्य-बिंदु केंद्र से ${round2(d / 2)} सेमी पर`,
      textHi: `वृत्त के केंद्र O से ${d} सेमी दूर बिंदु P से स्पर्श रेखाएँ खींचने की रचना में OP का मध्य-बिंदु क्यों लिया जाता है? मध्य-बिंदु O से कितनी दूर होगा और उससे खींचा वृत्त मूल वृत्त को कहाँ काटेगा — कारण सहित लिखिए। त्रिज्या ${rad} सेमी मानिए।`,
      textEn: `Why take midpoint of OP (${d} cm) in tangent construction? Radius ${rad}.`,
      solutionHi: `मध्य-बिंदु O से ${round2(d / 2)} सेमी दूर है। व्यास OP वाला वृत्त मूल वृत्त को स्पर्श बिंदुओं पर काटता है, क्योंकि अर्धवृत्त का कोण समकोण होता है और त्रिज्या स्पर्श रेखा पर लंब पड़ती है।` }; },
);
TEMPLATES.ch15.push(
  (r) => { const fav = pick(r, [1, 2, 3, 4, 5, 6]);
    return { topicId: "ch15-enr", answer: `${fav}/12`,
      textHi: `[उन्नत/Enrichment] एक सिक्का और एक पासा एक साथ उछाले जाएँ। सिक्के पर चित (head) और पासे पर ${fav} या उससे छोटी संख्या आने की प्रायिकता निकालिए। कुल परिणाम गिनकर सोचिए — 6 नहीं, 12 क्यों हुए?`,
      textEn: `[Enrichment] Coin + die: P(head and die ≤ ${fav})? Why 12 outcomes?`,
      solutionHi: `कुल परिणाम 2 × 6 = 12। अनुकूल: चित के साथ 1 से ${fav} तक ${fav} परिणाम। प्रायिकता = ${fav}/12।` }; },
  (r) => { const n = ri(r, 3, 9), total = ri(r, n + 2, n + 12);
    return { topicId: "ch15-enr", answer: `${total - n}/${total}`,
      textHi: `[उन्नत/Enrichment] किसी थैले में कुल ${total} गेंदें हैं, जिनमें ${n} लाल हैं, बाकी नीली। बिना देखे एक गेंद निकाली जाए तो नीली होने की प्रायिकता पूरक घटना (complement) की सोच से निकालिए — सीधे गिनने के अलावा दूसरा तरीका भी लिखिए।`,
      textEn: `[Enrichment] ${n} red of ${total} balls: P(blue) by complement.`,
      solutionHi: `P(लाल) = ${n}/${total}, इसलिए P(नीली) = 1 − ${n}/${total} = ${total - n}/${total}। सीधे गिनने पर भी नीली गेंदें ${total - n} हैं।` }; },
);
TEMPLATES.ch02.push(
  (r) => { const a = ri(r, 2, 16), b = ri(r, 2, 16), k = ri(r, 2, 9);
    return { topicId: "ch02-enr", answer: `शून्यक ${a} और ${b}`,
      textHi: `[उन्नत/Enrichment] बहुपद ${k}(x − ${a})(x − ${b}) के शून्यक निकालिए। सोचिए — बाहर का ${k} शून्यक क्यों नहीं बदलता, और ग्राफ़ पर इसका क्या असर पड़ता है?`,
      textEn: `[Enrichment] Zeroes of ${k}(x−${a})(x−${b}); why doesn't the ${k} matter?`,
      solutionHi: `गुणनफल शून्य तभी होगा जब कोई गुणनखंड शून्य हो: x = ${a} या x = ${b}। ${k} सिर्फ़ ग्राफ़ को खींचता है, x-अक्ष काटने के बिंदु वही रहते हैं।` }; },
  (r) => { const a = ri(r, 2, 14), b = ri(r, 1, 20);
    return { topicId: "ch02-enr", answer: `p(${a}) = ${a * a + b}, p(−${a}) = ${a * a + b}`,
      textHi: `[उन्नत/Enrichment] बहुपद p(x) = x² + ${b} के लिए p(${a}) और p(−${a}) निकालिए। दोनों बराबर क्यों आए — वर्ग की सोच से कारण लिखिए और बताइए कि इस बहुपद का कोई वास्तविक शून्यक क्यों नहीं है।`,
      textEn: `[Enrichment] p(x)=x²+${b}: p(${a}) vs p(−${a}); why no real zero?`,
      solutionHi: `p(${a}) = ${a * a} + ${b} = ${a * a + b} और p(−${a}) भी वही, क्योंकि (−${a})² = ${a}²। x² + ${b} हमेशा धनात्मक है, इसलिए शून्यक नहीं है।` }; },
  (r) => { const a = ri(r, 3, 18), d = ri(r, 2, 10);
    return { topicId: "ch02-enr", answer: `p(${a + d}) − p(${a}) = ${2 * a * d + d * d}`,
      textHi: `[उन्नत/Enrichment] बहुपद p(x) = x² के मान में x को ${a} से ${a + d} करने पर कितनी बढ़त होगी? सोचिए — बढ़त सिर्फ़ ${d} क्यों नहीं है, वर्ग में छिपा अतिरिक्त हिस्सा कहाँ से आया?`,
      textEn: `[Enrichment] Growth of x² from x=${a} to ${a + d}; why more than ${d}?`,
      solutionHi: `p(${a + d}) − p(${a}) = ${a + d}² − ${a}² = ${(a + d) ** 2} − ${a * a} = ${2 * a * d + d * d}। (a+d)² = a² + 2ad + d² में बीच वाला पद ही अतिरिक्त बढ़त है।` }; },
);
TEMPLATES.ch06.push(
  (r) => { const k = ri(r, 2, 9), big = ri(r, 5, 30) * k * k;
    return { topicId: "ch06-area", answer: `${big / (k * k)} सेमी²`,
      textHi: `उल्टा सवाल: दो समरूप त्रिभुजों की भुजाओं का अनुपात 1 : ${k} है और बड़े त्रिभुज का क्षेत्रफल ${big} सेमी² है। छोटे त्रिभुज का क्षेत्रफल निकालिए। सोचिए — ${k} से भाग देंगे या ${k * k} से, क्यों?`,
      textEn: `Reverse: sides 1:${k}, big area ${big}. Small area? Divide by ${k} or ${k * k}?`,
      solutionHi: `क्षेत्रफलों का अनुपात 1 : ${k * k} है, इसलिए छोटा क्षेत्रफल = ${big}/${k * k} = ${big / (k * k)} सेमी²। क्षेत्रफल में वर्ग लगता है, इसलिए ${k * k} से भाग होगा।` }; },
  (r) => { const p = ri(r, 2, 12), q = ri(r, 2, 12), area = ri(r, 4, 25);
    return { topicId: "ch06-area", answer: `${round2((area * q * q) / (p * p))} सेमी²`,
      textHi: `दो समरूप त्रिभुजों की संगत भुजाएँ ${p} सेमी और ${q} सेमी हैं। पहले त्रिभुज का क्षेत्रफल ${area} सेमी² है। दूसरे का क्षेत्रफल निकालिए और अनुपात लिखकर हर कदम का कारण दीजिए।`,
      textEn: `Corresponding sides ${p} and ${q}, first area ${area}. Second area?`,
      solutionHi: `क्षेत्रफलों का अनुपात = (${p}/${q})² = ${p * p}/${q * q}, इसलिए दूसरा क्षेत्रफल = ${area} × ${q * q}/${p * p} = ${round2((area * q * q) / (p * p))} सेमी²।` }; },
  (r) => { const k = ri(r, 3, 15);
    return { topicId: "ch06-area", answer: `क्षेत्रफल अनुपात 1 : ${k * k}`,
      textHi: `सोच वाला सवाल: किसी त्रिभुज की हर भुजा ${k} गुनी करके नया समरूप त्रिभुज बनाया गया। विद्यार्थी कहता है क्षेत्रफल भी ${k} गुना होगा। वह कहाँ गलत है? असली अनुपात निकालकर आधार-ऊँचाई की सोच से समझाइए।`,
      textEn: `Every side ×${k}: area ×${k} or more? Explain with base-height.`,
      solutionHi: `आधार और ऊँचाई दोनों ${k} गुने होते हैं, इसलिए क्षेत्रफल ${k} × ${k} = ${k * k} गुना होगा, अनुपात 1 : ${k * k}। विद्यार्थी ने सिर्फ़ एक भुजा की बढ़त गिनी।` }; },
);
TEMPLATES.ch12.push(
  (r) => { const rad = pick(r, [7, 14, 21, 28]), ang = pick(r, [60, 90, 120, 180]);
    const sector = round2((ang / 360) * (22 / 7) * rad * rad);
    return { topicId: "ch12-segment", answer: `त्रिज्यखंड ${sector} सेमी², वृत्तखंड इससे छोटा`,
      textHi: `त्रिज्या ${rad} सेमी, कोण ${ang}° वाले त्रिज्यखंड का क्षेत्रफल निकालिए। फिर सोचकर बताइए — उसी जीवा से बना वृत्तखंड (segment) इस त्रिज्यखंड से छोटा होगा या बड़ा, और अंतर किस आकृति के क्षेत्रफल के बराबर है?`,
      textEn: `Sector r=${rad}, θ=${ang}°: area? Segment smaller or bigger, difference is what?`,
      solutionHi: `त्रिज्यखंड = (${ang}/360) × (22/7) × ${rad}² = ${sector} सेमी²। वृत्तखंड = त्रिज्यखंड − त्रिभुज, इसलिए छोटा होगा; अंतर त्रिभुज के क्षेत्रफल के बराबर है।` }; },
  (r) => { const rad = ri(r, 5, 30);
    return { topicId: "ch12-segment", answer: `${round2((22 / 7) * rad * rad / 2)} सेमी²`,
      textHi: `त्रिज्या ${rad} सेमी वाले वृत्त में व्यास से बना अर्धवृत्त ही सबसे बड़ा वृत्तखंड है। उसका क्षेत्रफल निकालिए (π = 22/7) और सोचिए — कोण 180° पर त्रिभुज वाला हिस्सा शून्य क्यों हो जाता है?`,
      textEn: `Semicircle segment radius ${rad}: area? Why does triangle part vanish at 180°?`,
      solutionHi: `अर्धवृत्त का क्षेत्रफल = (1/2)πr² = (1/2)×(22/7)×${rad}² = ${round2((22 / 7) * rad * rad / 2)} सेमी²। 180° पर दोनों त्रिज्याएँ एक सीधी रेखा बन जाती हैं, त्रिभुज का क्षेत्रफल शून्य।` }; },
  (r) => { const rad = pick(r, [7, 14, 21]), k = ri(r, 2, 8);
    return { topicId: "ch12-segment", answer: `क्षेत्रफल ${k * k} गुना`,
      textHi: `सोचो: वृत्तखंड की त्रिज्या ${rad} सेमी से बढ़ाकर ${rad * k} सेमी कर दी जाए, कोण वही रहे। वृत्तखंड का क्षेत्रफल कितना गुना होगा? विद्यार्थी ${k} गुना कहता है — वह कहाँ चूकता है, कारण सहित लिखिए।`,
      textEn: `Segment radius ${rad} → ${rad * k}, same angle: area multiplier?`,
      solutionHi: `क्षेत्रफल r² के अनुपात में बढ़ता है, इसलिए ${k}² = ${k * k} गुना होगा, ${k} गुना नहीं। विद्यार्थी ने लंबाई और क्षेत्रफल की बढ़त एक समझ ली।` }; },
);
TEMPLATES.ch13.push(
  (r) => { const rad = pick(r, [3, 6, 9, 12]), h = ri(r, 5, 30);
    const vol = round2((22 / 7) * rad * rad * h);
    return { topicId: "ch13-conversion", answer: `आयतन ${vol} सेमी³ वही रहेगा`,
      textHi: `त्रिज्या ${rad} सेमी, ऊँचाई ${h} सेमी के बेलनाकार ठोस को पिघलाकर गोला बनाया गया। गोले का आयतन कितना होगा? सोचिए — आकार बदलने पर आयतन क्यों नहीं बदलता, और गोले की त्रिज्या निकालने के लिए कौन-सी बराबरी लगेगी?`,
      textEn: `Cylinder r=${rad}, h=${h} melted into sphere: sphere volume? Which equality gives radius?`,
      solutionHi: `बेलन का आयतन = πr²h = ${vol} सेमी³। पिघलाने में पदार्थ वही रहता है, इसलिए गोले का आयतन भी ${vol} सेमी³; त्रिज्या के लिए (4/3)πR³ = ${vol} लगेगा।` }; },
  (r) => { const a = ri(r, 3, 15), n = pick(r, [8, 27, 64]);
    const side = a * Math.cbrt(n);
    return { topicId: "ch13-conversion", answer: `नए घन की भुजा ${side} सेमी`,
      textHi: `भुजा ${a} सेमी वाले ${n} छोटे घनों को पिघलाकर एक बड़ा घन बनाया गया। बड़े घन की भुजा निकालिए। सोचिए — भुजा ${n} गुनी क्यों नहीं हुई, घनमूल कहाँ से आया?`,
      textEn: `${n} cubes side ${a} melted into one cube: new side? Why cube root?`,
      solutionHi: `कुल आयतन = ${n} × ${a}³। बड़े घन की भुजा = ∛(${n} × ${a}³) = ${Math.cbrt(n)} × ${a} = ${side} सेमी। आयतन भुजा के घन के अनुपात में बढ़ता है, इसलिए घनमूल आता है।` }; },
  (r) => { const rad = ri(r, 4, 20), h = ri(r, 6, 30);
    return { topicId: "ch13-conversion", answer: `शंकु की ऊँचाई ${3 * h} सेमी`,
      textHi: `त्रिज्या ${rad} सेमी, ऊँचाई ${h} सेमी के बेलन को पिघलाकर उतनी ही त्रिज्या का शंकु बनाया गया। शंकु की ऊँचाई निकालिए। सोचिए — ऊँचाई ठीक तीन गुनी क्यों आई?`,
      textEn: `Cylinder r=${rad}, h=${h} melted into cone same radius: cone height? Why triple?`,
      solutionHi: `आयतन बराबर: πr²×${h} = (1/3)πr²H, इसलिए H = 3×${h} = ${3 * h} सेमी। शंकु के सूत्र का 1/3 ही ऊँचाई को तीन गुना करता है।` }; },
);
TEMPLATES.ch12.push(
  (r) => { const rad = ri(r, 6, 35), chord = ri(r, 4, rad * 2 - 2);
    return { topicId: "ch12-segment", answer: `जीवा ${chord} सेमी, त्रिज्या ${rad} सेमी`,
      textHi: `वृत्त की त्रिज्या ${rad} सेमी है और एक जीवा ${chord} सेमी लंबी है। सोचकर बताइए — जीवा व्यास से छोटी क्यों होनी चाहिए, और जीवा केंद्र के पास आए तो छोटा वृत्तखंड बड़ा होगा या छोटा? कारण सहित लिखिए।`,
      textEn: `Radius ${rad}, chord ${chord}: why must chord < diameter? Chord nearer centre → segment bigger?`,
      solutionHi: `व्यास सबसे लंबी जीवा है (${2 * rad} सेमी), इसलिए जीवा उससे छोटी होगी। जीवा केंद्र के पास आने पर छोटा वृत्तखंड बढ़ता है, व्यास पर वह अर्धवृत्त बन जाता है।` }; },
  (r) => { const rad = pick(r, [7, 14, 21, 28, 35]), ang = pick(r, [90, 180, 270]);
    const area = round2((ang / 360) * (22 / 7) * rad * rad);
    return { topicId: "ch12-segment", answer: `त्रिज्यखंड ${area} सेमी²`,
      textHi: `पंखे की पत्ती त्रिज्या ${rad} सेमी वाले वृत्त का ${ang}° वाला त्रिज्यखंड है। उसका क्षेत्रफल निकालिए (π = 22/7)। सोचिए — कोण 360° हो जाए तो त्रिज्यखंड क्या बन जाएगा?`,
      textEn: `Fan blade sector r=${rad}, θ=${ang}°: area? At 360° it becomes?`,
      solutionHi: `क्षेत्रफल = (${ang}/360) × (22/7) × ${rad}² = ${area} सेमी²। 360° पर त्रिज्यखंड पूरा वृत्त बन जाता है।` }; },
  (r) => { const rad = ri(r, 8, 40), dist = ri(r, 1, rad - 1);
    const half = round2(Math.sqrt(rad * rad - dist * dist));
    return { topicId: "ch12-segment", answer: `जीवा ≈ ${round2(2 * half)} सेमी`,
      textHi: `त्रिज्या ${rad} सेमी वाले वृत्त में एक जीवा केंद्र से ${dist} सेमी दूर है। जीवा की लंबाई निकालिए। सोचिए — केंद्र से जीवा पर डाला लंब उसे आधा क्यों कर देता है?`,
      textEn: `Chord at distance ${dist} from centre, radius ${rad}: chord length? Why bisected?`,
      solutionHi: `आधी जीवा = √(${rad}² − ${dist}²) ≈ ${half} सेमी, इसलिए जीवा ≈ ${round2(2 * half)} सेमी। केंद्र से डाला लंब समरूप त्रिभुजों के कारण जीवा को समद्विभाजित करता है।` }; },
);
TEMPLATES.ch15.push(
  (r) => { const total = ri(r, 20, 60), fav = ri(r, 3, total - 3);
    return { topicId: "ch15-enr", answer: `${fav}/${total}`,
      textHi: `[उन्नत/Enrichment] कक्षा में ${total} विद्यार्थी हैं, जिनमें ${fav} लड़कियाँ हैं। बिना देखे एक विद्यार्थी चुना जाए तो लड़की होने की प्रायिकता निकालिए। सोचिए — प्रायिकता 0 और 1 के बीच ही क्यों रहती है, इस उदाहरण से समझाइए।`,
      textEn: `[Enrichment] ${fav} girls of ${total} students: P(girl)? Why between 0 and 1?`,
      solutionHi: `प्रायिकता = ${fav}/${total}। अनुकूल परिणाम कुल से ज़्यादा नहीं हो सकते और ऋणात्मक भी नहीं, इसलिए प्रायिकता 0 से 1 के बीच रहती है।` }; },
  (r) => { const a = ri(r, 2, 12), b = ri(r, 2, 12);
    return { topicId: "ch15-enr", answer: `${a * b}/${(a + b) * (a + b - 1)} के क्रम की सोच`,
      textHi: `[उन्नत/Enrichment] थैले में ${a} लाल और ${b} नीली गेंदें हैं। बिना वापस रखे दो गेंदें निकाली जाएँ तो पहली लाल और दूसरी नीली होने की प्रायिकता निकालिए। क्रम बदलने (पहली नीली, दूसरी लाल) से उत्तर क्यों नहीं बदलता — सोचकर लिखिए।`,
      textEn: `[Enrichment] ${a} red, ${b} blue, without replacement: P(red then blue)? Order swap?`,
      solutionHi: `P = ${a}/${a + b} × ${b}/${a + b - 1} = ${a * b}/${(a + b) * (a + b - 1)}। उल्टा क्रम ${b}/${a + b} × ${a}/${a + b - 1} भी वही देता है, गुणनफल क्रम से नहीं बदलता।` }; },
  (r) => { const n = ri(r, 4, 20);
    return { topicId: "ch15-enr", answer: `1/${n}`,
      textHi: `[उन्नत/Enrichment] ${n} पर्चियों पर 1 से ${n} तक संख्याएँ लिखी हैं। एक पर्ची उठाने पर ठीक वही संख्या आने की प्रायिकता जो आपने पहले से सोच रखी है — कितनी है? सोचिए — ${n} बढ़ने पर यह प्रायिकता क्यों घटती है?`,
      textEn: `[Enrichment] Slips 1..${n}: P(exactly the number you guessed)? Why does it shrink as n grows?`,
      solutionHi: `अनुकूल परिणाम सिर्फ़ 1, कुल ${n}, इसलिए प्रायिकता 1/${n}। कुल परिणाम बढ़ने से हर बढ़ता है, प्रायिकता घटती है।` }; },
);
// Enrichment templates (labelled separately, never mixed silently)
TEMPLATES["enrichment"] = [
  (r, d) => { const n = ri(r, 5, 12 + d * 2), sum = (n * (n + 1)) / 2;
    return { topicId: "ch01-enr", answer: String(sum),
      textHi: `[उन्नत/Enrichment] 1 + 2 + 3 + … + ${n} का योग बिना एक-एक जोड़े, जोड़ी बनाने की सोच से निकालिए। तरीका शब्दों में समझाइए।`,
      textEn: `[Enrichment] Sum 1..${n} by pairing.`,
      solutionHi: `पहली+आख़िरी = ${n + 1}, ऐसी ${n}/2 जोड़ियाँ, योग = ${n}×${n + 1}/2 = ${sum}।` }; },
];

// Test Paper gehra bank (Manish 22 Dec): ek akela poora chapter
// 100 sawal tak de sake. Template lib/testDeep me hain, sirf
// generator (server) jodta hai taaki phone wala page halka rahe.
// Sub-topic bandish wahi: Patterns me sirf pattern, Symmetry me
// sirf symmetry, solid chapter me sirf usi aakriti ke sawal.
const TEST_SOLID_WORDS: Record<string, RegExp> = {
  cube: /घन(?!ाभ)/, cuboid: /घनाभ/, cylinder: /बेलन/,
  cone: /शंकु/, sphere: /गोला|अर्धगोला/,
};
const classTestTemplateCache = new Map<string, Template[]>();
function classTestTemplates(chapterId: string): Template[] {
  const hit = classTestTemplateCache.get(chapterId);
  if (hit) return hit;
  const info = CLASS_CHAPTER_SKILLS[chapterId];
  if (!info) { classTestTemplateCache.set(chapterId, []); return []; }
  const out: Template[] = [];
  for (const sub of info.subs) {
    let skill = info.skill;
    if (/pattern/i.test(sub.subName)) skill = "pattern";
    else if (/symmetr|reflection/i.test(sub.subName)) skill = "symmetry";
    let tpls = testSkillTemplates(skill, sub.topicId, info.cls) as Template[];
    if (skill === "solid") {
      const allowed = allowedSolids(info.chapterName, sub.subName);
      if (allowed && allowed.length) {
        // Aakriti ke apne gehre sawal (belan/shanku/gola chapter
        // akela 100 MCQ de sake, pattern dohraav kam ho).
        tpls = [...tpls, ...allowed.flatMap((kind) =>
          testSolidShapeTemplates(kind, sub.topicId, info.cls) as Template[])];
        tpls = tpls.filter((t) => {
          const text = t(rng(999), 3).textHi;
          const shapes = Object.entries(TEST_SOLID_WORDS)
            .filter(([, re]) => re.test(text)).map(([k]) => k);
          return shapes.length > 0
            && shapes.every((k) => (allowed as string[]).includes(k));
        });
      }
    }
    out.push(...tpls);
  }
  classTestTemplateCache.set(chapterId, out);
  return out;
}

export interface GenerateResult {
  questions: Question[]; // validated: approved or quarantined (status tells which)
  insufficient: boolean; message: string;
  // Galat/khaali chapter jaisi pakki galti: DPP bane hi nahi, wajah saaf.
  error?: string;
  quality: { approved: number; uniquePatterns: number; patternRepeats: number;
    duplicatePatternRatio: number; templateBankSize: number; templatesUsed: number;
    directionsUsed: number; adjacentSameDirection: number; directionCounts: Record<string, number> };
}
let counter = 0;
export function generateQuestions(args: {
  chapterIds: string[]; topicIds?: string[]; config: DppConfig;
  bank: Question[]; seed?: number; allowNonCommonCore?: boolean;
  // Isi DPP me pehle se chune gaye sawal (Get ke bank/AI sawal, Home
  // revision hisse ke pehle sawal). Inke saath near-duplicate kabhi
  // nahi aayega — ek pattern ek DPP me ek hi baar (Manish 21 Dec).
  sameDppQuestions?: { textHi: string; figure?: FigureSpec }[];
}): GenerateResult {
  // Kharab bank record se poora Generate na ruke (Batch 2, Problem
  // 20): jis record me textHi/answer hi na ho use chhod do, baaki
  // sawal aaram se banein.
  const bank = (Array.isArray(args.bank) ? args.bank : []).filter((q) =>
    q && typeof q.textHi === "string" && q.textHi.trim()
    && typeof q.answer === "string");
  const r = rng(args.seed ?? Date.now() % 2147483647);
  // Sanitize config: a typed count of 0 / blank / 1000 or a broken
  // distribution must never crash or hang generation (free-hand UI).
  const rawCount = Number(args.config?.count);
  // DPP 50 tak, Test Paper 100 tak (Batch A, point 2) — purana
  // page/API 100 DPP maange to bhi 50 se zyada nahi banega, aur
  // Test Paper ka 100 wala rasta waisa hi chalega.
  const maxCount = args.config?.paperType === "test" ? 100 : 50;
  const count = Number.isFinite(rawCount) ? Math.min(maxCount, Math.max(1, Math.round(rawCount))) : 30;
  const rawDist = args.config?.distribution ?? ({} as DppConfig["distribution"]);
  const distVals = ([1, 2, 3, 4, 5] as Difficulty[]).map((d) => {
    const v = Number(rawDist[d]); return Number.isFinite(v) && v > 0 ? v : 0;
  });
  const distSum = distVals.reduce((a, b) => a + b, 0);
  const distribution = Object.fromEntries(([1, 2, 3, 4, 5] as Difficulty[]).map((d, i) =>
    [d, distSum > 0 ? (distVals[i] / distSum) * 100 : d === 3 ? 100 : 0])) as DppConfig["distribution"];
  const rawMcq = Number(args.config?.mcqCount);
  const mcqTarget = Number.isFinite(rawMcq)
    ? Math.min(count, Math.max(0, Math.round(rawMcq)))
    : (args.config?.includeMcq ? Math.round(count * 0.3) : 0);
  const config: DppConfig = {
    count, distribution, mcqCount: mcqTarget,
    includeMcq: mcqTarget > 0,
    language: args.config?.language === "en" ? "en" : "hi",
    classNo: Number.isFinite(Number(args.config?.classNo))
      ? Number(args.config?.classNo) : undefined,
    paperType: args.config?.paperType === "test" ? "test" : "dpp",
    layer: args.config?.layer === "enrichment" ? "enrichment" : "bihar_board",
    className: typeof args.config?.className === "string"
      ? args.config.className : undefined,
    baseClassNo: Number.isInteger(args.config?.baseClassNo)
      ? args.config.baseClassNo : undefined,
    testSubjectiveMarks: args.config?.testSubjectiveMarks,
    testMarks: args.config?.testMarks,
    testMinutes: args.config?.testMinutes,
  };
  // Galat/khaali chapter par dusre chapter ke sawal BAND (Batch 1,
  // Problem 1): chapter na mile to DPP bane hi nahi, saaf galti dikhe.
  // Pehle khaali/galat chapter par saare DPP chapter utha liye jate the
  // aur teacher ko dusre chapter ke sawal mil jate the.
  const emptyResult = (error: string): GenerateResult => ({
    questions: [], insufficient: true, message: error, error,
    quality: { approved: 0, uniquePatterns: 0, patternRepeats: 0,
      duplicatePatternRatio: 0, templateBankSize: 0, templatesUsed: 0,
      directionsUsed: 0, adjacentSameDirection: 0, directionCounts: {} },
  });
  const askedChapterIds = (Array.isArray(args.chapterIds) ? args.chapterIds : [])
    .filter((id) => typeof id === "string" && id.trim());
  const paperName = config.paperType === "test" ? "Test Paper" : "DPP";
  if (!askedChapterIds.length)
    return emptyResult(`No chapter was chosen — ${paperName} was not made. Choose the chapter first, then Generate.`);
  const chapters = askedChapterIds
    .map(chapterById).filter(Boolean) as NonNullable<ReturnType<typeof chapterById>>[];
  if (chapters.length !== askedChapterIds.length)
    return emptyResult(`This chapter was not found — ${paperName} was not made, and no other chapter's questions were given. Check the chapter name in Teaching (write it like the book, e.g. Real Numbers), or send that chapter's photo/PDF first.`);
  // Class bandish pakki (Batch 2, Problem 13): MJ 05 = Class 5,
  // MJ 07 = Class 7. Galat class ka chapter aaye to DPP nahi banega,
  // dusri class ke sawal chup-chaap nahi diye jayenge.
  const expectedClass = config.classNo !== undefined && config.classNo < 101
    ? config.classNo
    : config.baseClassNo ?? baseClassOfCustomName(config.className);
  if (expectedClass && chapters.some((c) =>
    c.classNo !== undefined && c.classNo !== expectedClass))
    return emptyResult(`This chapter is not a Class ${expectedClass} chapter — ${paperName} was not made, and no other class's questions were given. Choose the right class first.`);
  // Sub-topic bhi pakka: manga gaya sub-topic is chapter ka na ho to
  // poore chapter/dusre sub-topic ke sawal chup-chaap nahi diye jayenge.
  const askedTopicIds = (args.topicIds ?? [])
    .filter((id) => typeof id === "string" && id.trim());
  const topicIds = askedTopicIds.length ? askedTopicIds : undefined;
  if (topicIds && topicIds.some((id) =>
    !chapters.some((c) => c.topics.some((t) => t.id === id))))
    return emptyResult(`This sub-topic was not found in the chosen chapter — ${paperName} was not made, and no other sub-topic's questions were given. Check the sub-topic name in Teaching, or send its photo/PDF first.`);
  // Difficulty slots from distribution (percent -> counts, largest remainder)
  const slots: Difficulty[] = [];
  const remainders: { d: Difficulty; frac: number }[] = [];
  ([1, 2, 3, 4, 5] as Difficulty[]).forEach((d) => {
    const exact = (distribution[d] / 100) * count;
    const n = Math.floor(exact);
    remainders.push({ d, frac: exact - n });
    for (let i = 0; i < n; i++) slots.push(d);
  });
  remainders.sort((a, b) => b.frac - a.frac);
  let ri2 = 0;
  while (slots.length < count) slots.push(remainders[ri2++ % remainders.length].d);
  const out: Question[] = [];
  const workingBank = [...bank];
  let attempts = 0;
  // Pre-build each chapter's eligible pools once (not per attempt):
  //  - explicit topic choice: only that topic, ANY topic works (Bihar-only
  //    and Enrichment included — teacher's free hand, explicitly chosen).
  //  - whole chapter: common-core (NCERT) topics only, nothing mixes silently;
  //    a chapter with no common-core topic (Constructions) uses its own
  //    topics because choosing that chapter is itself explicit.
  //  - enrichment layer: only labelled enrichment topics.
  const pools = new Map<string, { base: Template[]; think: Template[]; mix: Template[] }>();
  // Enrichment topic ke template (ch01-enr aadi): RD Sharma chapter me ye
  // topicMap me nahi hain, isliye pehle ye chup-chaap aam DPP me ghus
  // jate the aur pehle sub-topic ke naam record ho jate the. Enrichment
  // sirf tab, jab teacher ne wahi topic/layer saaf chuna ho.
  const enrichmentTopicIds = new Set(CHAPTERS.flatMap((c) =>
    c.topics.filter((t) => t.layer === "enrichment").map((t) => t.id)));
  for (const chapter of chapters) {
    const chapterHasCore = chapter.topics.some((t) => t.commonCore);
    const tplChapterId = chapter.templateChapterId ?? chapter.id;
    const eligible = (pool: Template[]) => pool.filter((tpl) => {
      // Cross-chapter leak bandish (Batch A point 8): ghadi/time
      // Volume me, paise mensuration me, dusri aakriti ka sawal
      // is chapter me kabhi nahi — pool banne par hi roko, sab
      // raste (base/think/mix/test-deep) par ek saath.
      if (templateLeakCached(tpl, chapter)) return false;
      const tid = templateTopicId(tpl);
      // RD Sharma chapter: template topic purane chapter ka hai; topicMap se
      // RD sub-topic me badal kar eligibility check karo.
      const mappedTid = chapter.topicMap?.[tid] ?? tid;
      const topic = chapter.topics.find((t) => t.id === mappedTid);
      if (/^rd10-/.test(tid) && !topic) return false;
      if (enrichmentTopicIds.has(tid)) {
        if (topicIds) return topicIds.includes(tid);
        return config.layer === "enrichment" && !!topic;
      }
      if (!topic) return chapter.templateChapterId ? !topicIds : false;
      // Chuna hua sub-topic: sirf usi ke template. Jiska seedha template
      // map nahi hai uske liye pool khaali rahega aur imaandaar
      // "sawal kam pade" message aayega — dusre sub-topic ke sawal
      // iske naam par kabhi nahi diye jayenge.
      if (topicIds) return topicIds.includes(mappedTid);
      if (config.layer === "enrichment") return topic.layer === "enrichment";
      return topic.commonCore || !chapterHasCore;
    });
    const classTpls = eligible((CLASS_TEMPLATES[tplChapterId] ?? []) as Template[]);
    // Class 10 ke kam sub-topic ke template (Batch B point 12):
    // base aur think dono pool me, taaki har level par aayein.
    const subTpls = eligible((CLASS10_SUB_TEMPLATES[tplChapterId] ?? []) as Template[]);
    // Test Paper gehra bank (Manish 22 Dec): ek akela poora chapter
    // 100 sawal tak de sake. Ye pool Test Paper me judta hai, aur
    // pura-MCQ DPP me bhi (Batch B point 9): aam DPP pool me
    // MCQ-capable pattern 34-47 hi the, pura-MCQ DPP 50 exact
    // banta hi nahi tha. Aam DPP (aadha MCQ) ka pool purana.
    const testTpls = (config.paperType === "test"
      || (mcqTarget > 0 && mcqTarget >= count))
      ? eligible([...classTestTemplates(chapter.id),
          ...testDeepClass10(tplChapterId)] as Template[])
      : [];
    // Class 10 figure template (Triangles/Constructions/
    // mensuration me figure 0 tha — Batch A point 1).
    const figTpls = eligible(class10FigureTemplates(tplChapterId) as Template[]);
    const basePool = [...eligible(TEMPLATES[tplChapterId] ?? []),
      ...classTpls, ...subTpls, ...testTpls, ...figTpls];
    const thinkPool = [...eligible(THINKING_TEMPLATES[tplChapterId] ?? []),
      ...classTpls, ...subTpls, ...testTpls, ...figTpls];
    const mixPool = eligible([...(CLASS10_MIX[tplChapterId] ?? []),
      ...(CLASS_MIX_TEMPLATES[chapter.id] ?? [])] as Template[]);
    // Test Paper me ek hi pattern ki kai sub-topic copy pool me
    // bheed karti thi (248 template, 49 pattern) — chunav dheema aur
    // naya pattern milna mushkil. Test me pattern se ek copy rakho;
    // sub-topic slice me eligible() pehle hi usi sub-topic tak
    // seemit kar deta hai, bandish nahi toot-ti. DPP pool purana.
    const dedupePattern = (pool: Template[]) => {
      if (config.paperType !== "test") return pool;
      const seen = new Set<string>(); const outPool: Template[] = [];
      for (const t of pool) {
        const k = templatePatternKey(t);
        if (seen.has(k)) continue;
        seen.add(k); outPool.push(t);
      }
      return outPool;
    };
    pools.set(chapter.id, {
      base: dedupePattern(basePool),
      think: dedupePattern(thinkPool),
      // Mixing (Manish 21 Dec): lengthy + figure based sawal.
      mix: dedupePattern(mixPool),
    });
  }
  const usableChapters = chapters.filter((c) => {
    const p = pools.get(c.id); return p && (p.base.length + p.think.length + p.mix.length > 0);
  });
  let mcqMade = 0;
  const usedTemplates = new Set<Template>();
  const templateUse = new Map<Template, number>();
  const patternUse = new Map<string, number>();
  const directionUse = new Map<string, number>();
  let prevDirection = "";
  const allPoolTemplates = new Set<Template>();
  for (const c of usableChapters) { const pp = pools.get(c.id)!;
    for (const t of [...pp.base, ...pp.think, ...pp.mix]) allPoolTemplates.add(t); }
  // Session-history pool fix: purane bank me kaun-sa pattern kitni baar aa
  // chuka hai. Naye pattern wale template pehle chune jate hain, aur jo
  // pattern pehle aa chuka hai woh variant-transform ke saath alag roop me
  // aata hai (sirf number badal kar nahi) — isiliye dusri baar bhi 50/100
  // sawal bante hain, pool khatm hone par refuse nahi hota.
  // Pattern pehchan jagah/naam/number/hidayat hata kar (patternKey) —
  // purane bank ke stored structuralKey par bharosa nahi, text se
  // dobara ginna hai taaki "पुस्तकालय में — 24 सेमी…" aur "मंदिर के
  // पास — 25 सेमी…" ek hi pattern gine jayein.
  const bankPatternCounts = new Map<string, number>();
  for (const q of bank) {
    const k = patternKey(q.textHi);
    bankPatternCounts.set(k, (bankPatternCounts.get(k) ?? 0) + 1);
  }
  const sameDpp = (args.sameDppQuestions ?? []).filter((q) =>
    q && typeof q.textHi === "string" && q.textHi.trim());
  // Hu-ba-hu repeat bandish (Batch A point 6): bank me session
  // ke DPP+Test dono ke use hue sawal aate hain — unhi shabdo
  // wala sawal dobara kabhi nahi banega, chahe paper DPP ho ya
  // Test. Pehle bank sirf pattern-pasand me ginna jata tha,
  // exact wahi sawal Test me phir aa jata tha.
  const bankExactTexts = new Set([
    ...bank.map((q) => fingerprint(q.textHi)),
    ...sameDpp.map((q) => fingerprint(q.textHi)),
  ]);
  const sameDppPatternCounts = new Map<string, number>();
  for (const q of sameDpp) {
    const k = patternKey(q.textHi);
    sameDppPatternCounts.set(k, (sameDppPatternCounts.get(k) ?? 0) + 1);
  }
  // Core concept seema (Manish 21 Dec, sawal 3 aur 8): ek hi core
  // concept (jaise ghan ka kul prishth) wrapper badal-badal kar baar-baar
  // aaye to bachche ko copy-paste hi lagta hai. Ek DPP me ek core
  // concept seema me rahe (pool chhota ho to seema utni hi badi jitni
  // zaroori), aur woh bhi
  // alag-alag angle par — concept+angle joda ek hi baar (duplicates.ts).
  const poolCores = new Set<string>();
  for (const c of usableChapters) { const pp = pools.get(c.id)!;
    for (const t of [...pp.base, ...pp.think, ...pp.mix]) poolCores.add(templateCoreKey(t)); }
  const coreCap = Math.max(3, Math.ceil((count + sameDpp.length) / Math.max(1, poolCores.size)) + 1);
  const coreUse = new Map<string, number>();
  for (const q of sameDpp) {
    const k = conceptKey(q.textHi);
    coreUse.set(k, (coreUse.get(k) ?? 0) + 1);
  }
  // Type seema (23 Dec): ek hi type (scale naapna, kshetraphal)
  // shabd/ank badal kar baar-baar nahi — kitab ke baaki type ko
  // jagah mile. Pool chhota ho to aakhiri koshishon me dheeli.
  const typeUse = new Map<string, number>();
  for (const q of sameDpp) {
    const k = questionTypeOf(q);
    typeUse.set(k, (typeUse.get(k) ?? 0) + 1);
  }
  const typeCap = typeCapOf(count + sameDpp.length);
  // Asli (bina variant) pattern is DPP me kitni baar aa chuka — dusri
  // baar wahi template/copy aaye to variant-transform se alag angle.
  const basePatternUse = new Map<string, number>();
  const bankFresh = (tpls: Template[]) => {
    const fresh = tpls.filter((t) => !bankPatternCounts.has(templatePatternKey(t)));
    return fresh.length ? fresh : tpls;
  };
  // Level hisaab ghuma kar (Batch 2, Problem 8/11): pehle saare
  // Basic, phir Moderate... aise chalne se pattern khatm hote-hote
  // Advance/Olympiad hisse khaali reh jate the. Ab har level ke slot
  // poore DPP me barabar bikhre hain, hisaab teacher ke % ke barabar.
  const slotCounts = new Map<Difficulty, number>();
  for (const d of slots.slice(0, count))
    slotCounts.set(d, (slotCounts.get(d) ?? 0) + 1);
  const slotList: Difficulty[] = [];
  const placedByLevel = new Map<Difficulty, number>();
  while (slotList.length < count) {
    let best: Difficulty = 3, bestDeficit = -Infinity;
    for (const [d, total] of slotCounts) {
      const placed = placedByLevel.get(d) ?? 0;
      if (placed >= total) continue;
      const deficit = (total / count) * (slotList.length + 1) - placed;
      if (deficit > bestDeficit) { bestDeficit = deficit; best = d; }
    }
    slotList.push(best);
    placedByLevel.set(best, (placedByLevel.get(best) ?? 0) + 1);
  }
  // MCQ slot bhi barabar bikhre — hisaab exact, aakhir me majboori nahi.
  const mcqSlots = new Set<number>();
  for (let i = 0; i < mcqTarget; i++)
    mcqSlots.add(Math.floor(((i + 0.5) * count) / Math.max(1, mcqTarget)));
  // Mixing hisaab (Manish 21 Dec): har DPP me kuch figure based aur
  // kuch lengthy sawal pakke aayein, saare nahi. Bank/AI hisse se
  // pehle aa chuke hon (sameDpp) to utne kam chahiye.
  // Figure ka quota BAND (Manish 22 Dec): pehle har DPP me 20%
  // figure pakka rakha tha, isliye jahan figure nahi chahiye wahan
  // bhi figure aa jata tha. Ab figure sirf zaroorat par aayega
  // (applyFigureRule), ginti poori karne ke liye kabhi nahi.
  const lengthyTarget = Math.max(0,
    (count >= 30 ? Math.round(count * 0.25) : count >= 15 ? 4 : count >= 8 ? 2 : 1)
    - sameDpp.filter((q) => isLengthyText(q.textHi)).length);
  // Zaroorat wali figure thodi badhe (Batch C, point 19): pehle
  // figure sirf 1.4% sawalo me aata tha. Ab jin chapter me sach me
  // figure-chahiye wale sawal hain (graph, ghadi, chanda, aakriti
  // me chhupa data) unhe halki pehle-pasand milegi — chhota lakshya
  // (20 sawal me 2, 50 me 4, 100 me 6). Bina-zaroorat figure ka
  // lakshya bilkul nahi hai: pasand sirf unhi template ko milegi
  // jinki figure niyam par khari utarti hai, aur chapter me aisa
  // sawal na ho to figure 0 hi rahega, zabardasti kabhi nahi.
  // Figure quota (Batch A point 1+2): mensuration/geometry
  // chapter me kam se kam chauthai sawal zaroorat-wale figure
  // ke hon — PDF/bank ho ya na ho, chapter ke naam se hi quota
  // lagega. Baaki chapter me purana halka lakshya. Figure
  // template naap-figure-par wale hain (lib/figureTemplates),
  // sajawat quota poora karne kabhi nahi aayegi kyunki pasand
  // sirf templateNeedsFigure walo ko milti hai.
  const figureChapter = chapters.some((c) => chapterNeedsFigure(
    c.nameEn,
    topicIds?.length
      ? c.topics.filter((t) => topicIds.includes(t.id))
          .map((t) => t.nameEn).join(" ")
      : ""));
  const figureTarget = Math.max(0,
    (figureChapter
      ? Math.ceil((count + sameDpp.length) / 4)
      : count >= 80 ? 6 : count >= 40 ? 4 : count >= 20 ? 2 : count >= 10 ? 1 : 0)
    - sameDpp.filter((q) => q.figure && figureNeeded(q)).length);
  let figureMade = 0, lengthyMade = 0;
  // 50 sawal wala rasta (Batch A, point 1): pool ke pattern se
  // zyada sawal maange jayein to level-band dheela — warna band
  // ke bahar ke pattern kabhi chune hi nahi jate the aur DPP
  // 41-45 par ruk jata tha. 30 wala aam rasta pehle jaisa.
  const poolPatternCount = new Set(
    [...allPoolTemplates].map((t) => templatePatternKey(t))).size;
  const bandRelaxed = count > poolPatternCount * 0.65;
  // Bada Test Paper (Manish 22 Dec): ek chapter par 100 sawal ka
  // week-test. Pehle 50 sawal hamesha alag pattern ke; uske baad bhi
  // naya pattern pehle milega, par naya pattern sach me khatm ho
  // jaye to wahi pattern dusri baar alag number ke saath aa sakta
  // hai (board ke 100 MCQ test me ek type ke do sawal aam hain) —
  // teesri baar kabhi nahi, wahi number kabhi nahi, duplicate kabhi
  // nahi. DPP me ye chhoot bilkul nahi hai.
  // Akela sub-topic par 50 wala Test bhi bada hai (Batch A,
  // point 3): us sub-topic ke pattern 50 se kam hon to fresh
  // khatm hone par dusri-baar wala rasta khule, warna paper
  // 47 par ruk kar teacher ko galti dikhti thi. Fresh pattern
  // bacha ho to repeat kabhi nahi (neeche anyFreshPattern).
  const testLarge = config.paperType === "test"
    && (count + sameDpp.length > 40 || count > poolPatternCount);
  // Jo template ek poore slot me har baar fail ho, woh is DPP me
  // dobara har slot ko atkayega nahi (tez, atakna band).
  const globalDead = new Set<Template>();
  // Rakhe gaye sawal ka index (Batch B point 8/10): near-duplicate
  // jaanch har koshish par poora paper dobara na ginne.
  const placedTexts: { textHi: string }[] = [...sameDpp];
  const placedByPattern = new Map<string, { textHi: string }[]>();
  for (const q of sameDpp) {
    const k = patternKey(q.textHi);
    placedByPattern.set(k, [...(placedByPattern.get(k) ?? []), q]);
  }
  const allPoolList = [...allPoolTemplates];
  for (let slotIdx = 0; slotIdx < slotList.length; slotIdx++) {
    const difficulty = slotList[slotIdx];
    // Naya pattern hi nahi bacha to baaki slot bhi nahi bharenge —
    // 2500 koshish ghumakar samay barbaad mat karo. Kam sawal
    // imaandaari se wapas jayenge, bank/AI refill bhar dega.
    const anyFreshPattern = allPoolList.some((t) => {
      const k = templatePatternKey(t);
      return !globalDead.has(t) && !basePatternUse.has(k)
        && !sameDppPatternCounts.has(k);
    });
    if (!anyFreshPattern) {
      // Bade Test Paper me naya pattern khatm ho to dusri baar wala
      // rasta khula rahe (upar testLarge dekho); warna ruk jao.
      const anyRepeatPattern = testLarge && allPoolList.some((t) => {
        const k = templatePatternKey(t);
        return !globalDead.has(t)
          && (basePatternUse.get(k) ?? 0)
            + (sameDppPatternCounts.get(k) ?? 0) < 2;
      });
      if (!anyRepeatPattern) break;
    }
    let placed = false;
    let slotAttempts = 0;
    // Audit 20 Dec deadlock: aakhiri slot me ek hi fresh template bacha ho
    // aur uske jawab se MCQ vikalp na banein (jaise "पंचभुज"), to wahi
    // template 2500 baar try hokar slot khaali reh jata tha — 30 ka DPP
    // 27 par ruk gaya. Jo template is slot me baar-baar fail ho, use is
    // slot ke liye chhod kar dusra template lo.
    const slotDead = new Set<Template>(globalDead);
    const slotFails = new Map<Template, number>();
    const slotHardDead = new Set<Template>();
    // Is slot ke andar used/core/level sab bandha hai — candidate
    // list sirf slotDead badalne par badalti hai. Har koshish par
    // poora pool dobara chhantna Test 100 ko dheema karta tha
    // (Batch B point 10); ab ek slot me ek baar, dead badle to phir.
    const forceAllMcq = mcqTarget > mcqMade
      && mcqTarget - mcqMade >= count - slotIdx;
    const mcqSlotNow = mcqTarget > 0
      && (mcqSlots.has(slotIdx) || forceAllMcq);
    type SlotEntry = { dead: number; think: Template[];
      base: Template[]; mix: Template[]; sweep: Template[];
      lengthy: Template[]; figure: Template[] };
    const slotCache = new Map<string, SlotEntry>();
    let freshChaptersCache: { dead: number;
      list: typeof usableChapters } | null = null;
    while (!placed && slotAttempts < 350 && usableChapters.length) {
      attempts++; slotAttempts++;
      // Chapter jisme naya pattern bacha ho woh pehle. Sirf template
      // unused hona kaafi nahi: ek hi skill ki dusri copy (dusra
      // sub-topic) ka pattern DPP me aa chuka ho to woh fresh nahi
      // hai — use variant-angle se reuse hona chahiye, aakhiri fresh
      // template bankar slot atkana nahi chahiye.
      const isNewPattern = (t: Template) => {
        const k = templatePatternKey(t);
        return !basePatternUse.has(k) && !sameDppPatternCounts.has(k);
      };
      if (!freshChaptersCache || freshChaptersCache.dead !== slotDead.size)
        freshChaptersCache = { dead: slotDead.size,
          list: usableChapters.filter((c) => {
            const pp = pools.get(c.id)!;
            return [...pp.base, ...pp.think, ...pp.mix]
              .some((t) => isNewPattern(t) && !slotDead.has(t)); }) };
      const freshChapters = freshChaptersCache.list;
      const chapter = pick(r, freshChapters.length ? freshChapters : usableChapters);
      const { base: basePool, think: thinkPool } = pools.get(chapter.id)!;
      // Thinking share scales with level: Basic mostly direct, Advance/
      // Olympiad mostly thinking-angle (user complaint: digit-change only).
      const thinkShare = difficulty >= 5 ? 0.95 : difficulty === 4 ? 0.8
        : difficulty === 3 ? 0.6 : difficulty === 2 ? 0.3 : 0.05;
      const candidates = (pool: Template[], levelBand = true) => {
        const aliveAll = pool.filter((t) => !slotDead.has(t));
        // Core seema poori ho chuke template pehle hi chhodo, taaki
        // slot unhi par koshish barbaad na kare. Saare core seema par
        // hon (chhota pool) to seema dheeli — DPP adhoora nahi rukega,
        // par concept+angle joda phir bhi ek hi baar aayega.
        const underCap = aliveAll.filter((t) =>
          (coreUse.get(templateCoreKey(t)) ?? 0) < coreCap);
        const alive = underCap.length ? underCap : aliveAll;
        const fresh = alive.filter((t) => !usedTemplates.has(t) && isNewPattern(t));
        // Naya pattern bacha ho to wahi pehle; warna saare template
        // variant-angle ke liye reuse ke liye khule hain. Bade Test
        // Paper me dusri baar wala template hi chunein, teesri baar
        // wala slot atkayega nahi.
        const repeatPool = testLarge ? alive.filter((t) => {
          const k = templatePatternKey(t);
          return (basePatternUse.get(k) ?? 0)
            + (sameDppPatternCounts.get(k) ?? 0) < 2;
        }) : alive;
        // Bade Test Paper me jab tak kahin bhi naya pattern bacha
        // hai, dohraav wala pool khaali rakho — dusra pool naya
        // pattern dega, copy-paste joda nahi banega.
        const chosen = fresh.length ? bankFresh(fresh)
          : (testLarge && anyFreshPattern ? []
            : repeatPool.length ? repeatPool : alive);
        // Level ka asal farak (Batch 2, Problem 8): Basic me seedha
        // chhota sawal, Advance/Olympiad me lamba/do-charan/soch wala
        // sawal pehle. Pool chhota ho to bandish dheeli — DPP adhoora
        // nahi rukega.
        if (levelBand && !bandRelaxed && chosen.length > 8) {
          const sorted = [...chosen].sort((x, y) =>
            templateLevelScore(x) - templateLevelScore(y));
          // Band sakht (Batch B point 14): Basic sabse halke
          // 40%, Olympiad sabse bhaari 40% — farak asal dikhe.
          // Pool chhota ho to band kam se kam 6 template rakhega,
          // taaki sawal ginti na ghate.
          // Olympiad (5) sabse bhaari 25% se hi, Advance (4) upar
          // ke 50% se — Olympiad Advance se halka kabhi nahi
          // (Batch A, point 7). Basic sabse halke 40% se.
          const share = difficulty === 5 ? 0.25
            : difficulty === 1 ? 0.4
            : difficulty === 4 ? 0.5
            : difficulty === 2 ? 0.55 : 0.6;
          const cut = Math.min(sorted.length,
            Math.max(6, Math.floor(sorted.length * share)));
          const band = difficulty <= 2 ? sorted.slice(0, cut)
            : difficulty >= 4 ? sorted.slice(sorted.length - cut)
            : sorted.slice(Math.floor(sorted.length * 0.2),
                Math.floor(sorted.length * 0.2) + cut);
          if (band.length >= 4) {
            const bandMcq = mcqFirst(band);
            // Pura-MCQ majboori me band ke andar MCQ-capable kam
            // hon to band chauda karo — ginti exact pehle, warna
            // DPP 41-47 par ruk jata tha (Batch B point 9).
            if (bandMcq !== band || !forceAllMcq) return bandMcq;
            return mcqFirst(chosen);
          }
        }
        return mcqFirst(chosen);
      };
      // MCQ slot par MCQ ban sakne wala sawal pehle (Test Paper
      // 22 Dec, ab DPP bhi — Batch B point 9): "karan likhiye"
      // wala sawal MCQ slot kha jata tha, pura-MCQ DPP 50 ki
      // jagah 41-47 par ruk jata tha. English paper me English
      // MCQ-capable hi pehle.
      function mcqFirst(pool: Template[]): Template[] {
        if (!mcqSlotNow) return pool;
        const capable = pool.filter((t) => config.language === "en"
          ? templateMcqCapableEn(t) : templateMcqCapable(t));
        return capable.length >= (testLarge || forceAllMcq ? 1 : 4)
          ? capable : pool;
      }
      const { mix: mixPool } = pools.get(chapter.id)!;
      let entry = slotCache.get(chapter.id);
      if (!entry || entry.dead !== slotDead.size) {
        const think = candidates(thinkPool);
        const base = candidates(basePool);
        const mix = candidates(mixPool, false);
        const sweepAll = [...new Set([...think, ...base, ...mix])];
        // MCQ slot me sweep/lengthy bhi MCQ-capable hi — warna
        // lamba subjective template slot atkaye rakhta tha.
        const sweep = mcqFirst(sweepAll);
        // Figure pool level-band se bahar (Batch A): band ke
        // andar figure template bache hi nahi to quota kabhi
        // poora nahi hota tha. Bade Test me figure pattern
        // dusri baar (alag number) bhi chalega, warna 100 me
        // 25 figure pattern khatm ho jate the.
        const figPoolAll = [...new Set([...basePool, ...thinkPool, ...mixPool])]
          .filter((t) => !slotDead.has(t) && templateNeedsFigure(t)
            && (testLarge
              ? (basePatternUse.get(templatePatternKey(t)) ?? 0)
                  + (sameDppPatternCounts.get(templatePatternKey(t)) ?? 0) < 2
              : isNewPattern(t)));
        entry = { dead: slotDead.size, think, base, mix, sweep,
          lengthy: sweep.filter((t) => templateIsLengthy(t)),
          figure: mcqFirst(figPoolAll) };
        slotCache.set(chapter.id, entry);
      }
      const freshThink = entry.think;
      const freshBase = entry.base;
      const freshMix = entry.mix;
      // Aakhiri slot bache hon aur figure/lengthy hisaab poora na ho
      // to mixing sawal pehle lo; beech me bhi halki sambhavna rakho
      // taaki figure/lengthy poore DPP me bikhre rahein, aakhir me
      // ikatthe na hon.
      const slotsLeftNow = count - slotIdx;
      const needLengthy = lengthyMade < lengthyTarget;
      // Lengthy hisaab sirf mix pool se nahi — base/think ke
      // lambe shabdik template bhi gine jayein, warna naye
      // chhote template pool me bharne par lengthy hisaab
      // adhoora reh jata tha (Batch B).
      const mixLengthy = entry.lengthy;
      let tpl: Template;
      const sweepPool = entry.sweep;
      if (slotAttempts > 80 && sweepPool.length)
        // Random chunav baar-baar wahi fail template utha raha ho
        // to kram se saare fresh template ek-ek karke try karo —
        // slot atkega nahi, bacha pattern milega hi.
        tpl = sweepPool[(slotAttempts * 7) % sweepPool.length];
      else if (figureMade < figureTarget && entry.figure.length
        && slotAttempts < 40
        && (slotsLeftNow <= (figureTarget - figureMade) * 2 + 2
          || r() < (figureChapter ? 0.6 : 0.35)))
        tpl = pick(r, entry.figure);
      else if (needLengthy && mixLengthy.length
        && (slotsLeftNow <= (lengthyTarget - lengthyMade) * 2 + 4 || r() < 0.5))
        tpl = pick(r, mixLengthy);
      else if (freshThink.length && freshBase.length)
        tpl = pick(r, r() < thinkShare ? freshThink : freshBase);
      else if (freshThink.length || freshBase.length)
        tpl = pick(r, freshThink.length ? freshThink : freshBase);
      else if (freshMix.length)
        tpl = pick(r, freshMix);
      else {
        // Bank khatm: sabse kam use hua template (family cap, round-robin)
        const union = [...new Set([...basePool, ...thinkPool, ...mixPool])]
          .filter((t) => !slotDead.has(t));
        if (!union.length) break; // is slot ke saare template fail — agla slot
        const minUse = Math.min(...union.map((t) => templateUse.get(t) ?? 0));
        tpl = pick(r, union.filter((t) => (templateUse.get(t) ?? 0) === minUse));
      }
      let draft = tpl(r, difficulty);
      // Sawal saaf book jaisa: jagah/label/faltu hidayat generation par
      // hi hata do (Manish 21 Dec sawal 20), paper tak pahunche hi nahi.
      // Lambe dashamlav (5.555555555555555, 55.00000000000001) bhi
      // yahi gol karo — sawal, jawab aur hal ek saath saaf hon, taaki
      // MCQ vikalp aur Answer Key ka maan kabhi alag na dikhe
      // (Manish 22 Dec 2026). Bhinn 22/7 waisa hi rahega.
      draft = applyFigureRule(stripFigureAnswer({ ...draft,
        textHi: cleanDecimalNumbers(stripFaltu(draft.textHi)),
        textEn: cleanDecimalNumbers(draft.textEn),
        answer: cleanDecimalNumbers(draft.answer),
        solutionHi: cleanDecimalNumbers(draft.solutionHi),
        ...(draft.solutionEn
          ? { solutionEn: cleanDecimalNumbers(draft.solutionEn) } : {}),
        ...(draft.figure?.labels ? { figure: { ...draft.figure,
          labels: draft.figure.labels.map((l) => cleanDecimalNumbers(l)) } } : {}),
      }));
      // Quality bandish (Batch 2): adhoora sawal, na-mumkin ganit,
      // do-hissa sawal me ek hisse ka jawab — DPP me kabhi nahi.
      if (questionQualityProblem({ ...draft, classNo: expectedClass })
        // English paper me dusra hissa gayab wala sawal nahi
        // (Batch A, point 6) — Hindi paper par asar nahi.
        || (config.language === "en"
          && englishMissingPartProblem(draft.textHi, draft.textEn))) {
        const fails = (slotFails.get(tpl) ?? 0) + 1;
        slotFails.set(tpl, fails);
        if (fails >= 6) slotDead.add(tpl);
        continue;
      }
      // Variant-transform: pattern pehle aa chuka ho (is DPP me template
      // reuse, ya purane session bank me wahi pattern) to chhote sachche
      // badlav se alag karo — puchha gaya hissa, roop, unit, variable/naam.
      const origPatKey = patternKey(draft.textHi);
      const draftCoreKey = conceptKey(draft.textHi);
      if ((coreUse.get(draftCoreKey) ?? 0) >= coreCap
        && !(testLarge && !anyFreshPattern)
        && entry.sweep.some((t) =>
          (coreUse.get(templateCoreKey(t)) ?? 0) < coreCap)) {
        const fails = (slotFails.get(tpl) ?? 0) + 1;
        slotFails.set(tpl, fails);
        if (fails >= 6) slotDead.add(tpl);
        continue;
      }
      // Wrapper-transform band (Manish 21 Dec sawal 20/25): extra
      // bhaag, label ya hidayat jodna pattern change nahi hai. Wahi
      // pattern dobara aaye to sawal rukega (neeche family cap),
      // dusra sawal asli alag pattern ka hi aayega.
      // RD sub-topic par relabel: sawal usi sub-topic ke naam record ho.
      const mappedDraftTopic = chapter.topicMap?.[draft.topicId];
      if (mappedDraftTopic) draft = { ...draft, topicId: mappedDraftTopic };
      else if (!chapter.topics.some((t) => t.id === draft.topicId)) {
        // Sub-topic bandish (Batch 2): dusre sub-topic/chapter ke
        // sawal ko chune hue sub-topic ka naam dekar kabhi nahi
        // diya jayega (jaise Trigonometric Identities ke sawal
        // Ratios chapter me). Aisa template is chapter ke liye band.
        slotDead.add(tpl); slotHardDead.add(tpl);
        continue;
      }
      if (topicIds?.length && !topicIds.includes(draft.topicId)) {
        slotDead.add(tpl); slotHardDead.add(tpl); continue;
      }
      const topic = chapter.topics.find((t) => t.id === draft.topicId);
      if (!topic) { slotDead.add(tpl); slotHardDead.add(tpl); continue; }
      // English fix sirf naye/custom class me (Manish 22 Dec): wahan
      // English select hai to sawal ka English text sach me English
      // ho; purani class me purana bartav hu-ba-hu.
      if (config.language === "en" && englishFixApplies(config.classNo)
        && !hasUsableEnglishText(draft.textEn)) {
        const enFails = (slotFails.get(tpl) ?? 0) + 1;
        slotFails.set(tpl, enFails);
        if (enFails >= 10) slotDead.add(tpl);
        continue;
      }
      // English paper me jawab ka English roop pakka (Batch A
      // point 4): jiska jawab English me na bane woh sawal English
      // paper me nahi aayega — Answer Key me Hindi jawab kabhi nahi.
      if (config.language === "en" && !englishOptionText(draft.answer)) {
        const fails = (slotFails.get(tpl) ?? 0) + 1;
        slotFails.set(tpl, fails);
        if (fails >= 6) slotDead.add(tpl);
        continue;
      }
      // Family cap PAKKA (Manish 21 Dec, sawal 39-40 copy-paste):
      // ek pattern ek DPP me ek hi baar. Sirf number/naam/jagah/
      // hidayat badla sawal kabhi saath nahi aayega — koshish kitni
      // bhi ho jaye, repeat allow nahi. Pattern khatm ho jayein to
      // imaandaar "sawal kam pade" message aayega, copy-paste nahi.
      if (bankExactTexts.has(fingerprint(draft.textHi))) {
        const fails = (slotFails.get(tpl) ?? 0) + 1;
        slotFails.set(tpl, fails);
        if (fails >= 10) slotDead.add(tpl);
        continue;
      }
      const patKey = patternKey(draft.textHi);
      // Bade Test Paper ki dusri-baar chhoot (upar testLarge):
      // wahi pattern ek baar aur, par number alag hon aur sawal
      // hu-ba-hu duplicate na ho. Teesri baar kabhi nahi.
      const patOcc = (patternUse.get(patKey) ?? 0)
        + (sameDppPatternCounts.get(patKey) ?? 0);
      const priorSamePattern = placedByPattern.get(patKey) ?? [];
      const draftNums = (draft.textHi.match(/\d+(?:\.\d+)?/g) ?? []).join(",");
      const repeatAllowed = testLarge && patOcc === 1
        && priorSamePattern.every((q) =>
          q.textHi !== draft.textHi
          && (q.textHi.match(/\d+(?:\.\d+)?/g) ?? []).join(",") !== draftNums);
      if ((patOcc > 0 && !repeatAllowed)
        // Chhota shabd-badlav wala copy-paste bhi ruke (shape milan).
        // Dusri-baar chhoot me sirf usi pattern wale purane sawal se
        // milan chhodo, baaki sab se jaanch pakki rahegi.
        || hasNearDuplicate(draft.textHi, repeatAllowed
          ? placedTexts.filter((q) => patternKey(q.textHi) !== patKey)
          : placedTexts)) {
        // Wahi template is slot me baar-baar copy-paste de raha hai
        // (variant angle khatm) — use chhod kar dusra template lo,
        // slot 2500 koshish tak atka na rahe.
        const fails = (slotFails.get(tpl) ?? 0) + 1;
        slotFails.set(tpl, fails);
        if (fails >= 10) slotDead.add(tpl);
        continue;
      }
      // Direction rotation: lagatar do sawal same direction ke nahi, aur
      // koi ek direction poore DPP par haavi nahi (balance cap).
      const direction = classifyDirection(draft.textHi, draft.textEn, draft.direction);
      // Seedha (direct) book-jaisa sawal aam hai — us par direction
      // seema nahi, warna saaf sawal wala DPP beech me ruk jata hai.
      // Angle ki asal jaanch concept+angle par hai (duplicates.ts).
      if (direction !== "direct" && direction === prevDirection && slotAttempts < 80) { continue; }
      const dirCap = Math.ceil((slotIdx + 1) / 4) + 1;
      if (direction !== "direct" && (directionUse.get(direction) ?? 0) >= dirCap && slotAttempts < 80) { continue; }
      const draftType = questionTypeOf(draft);
      if ((typeUse.get(draftType) ?? 0) >= typeCap && slotAttempts < 200) { continue; }
      // MCQ-ready answer: plain number, or number + short unit ("5 सेमी").
      // Bhinn/anupaat jawab (1/6, 3:4) ko number+ikayi mat samjho —
      // "/6" ikayi ban jata tha aur vikalp bigad jate the, isliye
      // prayikta/bhinn chapter me MCQ kam padte the (Test Paper
      // pehle, ab DPP bhi — Batch B point 9 pura-MCQ DPP 50).
      // Bhinn ke vikalp makeAnswerDistractors sahi banata hai.
      const fracOrRatio = /^-?\d+\s*[/:]\s*\d+$/.test(draft.answer.trim());
      const numMatch = fracOrRatio
        ? null
        : draft.answer.trim().match(/^(-?\d+(?:\.\d+)?)\s*(\S{0,12})$/);
      const numericAnswer = Boolean(numMatch);
      const slotsLeft = count - slotIdx;
      const mcqStillNeeded = mcqTarget - mcqMade;
      // Exact teacher MCQ/subjective split: force MCQ when remaining slots
      // equal remaining MCQ needed; only numeric answers become MCQ (clean
      // options), non-numeric drafts are skipped while MCQ is forced.
      const forceMcq = mcqStillNeeded > 0 && slotsLeft <= mcqStillNeeded;
      // Pure MCQ pakka: har jawab MCQ ban sakta hai — numeric par number
      // wale vikalp, baaki par jawab se bane samajhdari wale vikalp
      // (lib/mcqOptions: na-mumkin vikalp kabhi nahi, sawal 37 wali galti).
      let isMcq = mcqMade < mcqTarget
        && (forceMcq || mcqSlots.has(slotIdx)
          || r() < mcqStillNeeded / Math.max(1, slotsLeft));
      // "Tarika likhiye / karan likhiye / samjhaiye" wala sawal MCQ
      // kabhi nahi (Manish 22 Dec 2026) — woh subjective hisse me
      // jayega. MCQ majboori (force) ho to dusra template lo.
      if (isMcq && isSubjectiveOnlyQuestion(draft.textHi, draft.textEn)) {
        if (forceMcq) {
          const fails = (slotFails.get(tpl) ?? 0) + 1;
          slotFails.set(tpl, fails);
          if (fails >= 6) slotDead.add(tpl);
          continue;
        }
        isMcq = false;
      }
      // Taiyaar vikalp wale template (Class 3 Geometry figure
      // sawal): vikalp sawal ke saath pakke hain, Hindi-English
      // jodi ek saath ghumegi — jawab se andaza vikalp nahi.
      const readyPairs = isMcq && draft.options?.length === 4
        && draft.options.includes(draft.answer)
        ? shuffle(r, draft.options.map((o, i) => ({
            hi: o, en: draft.optionsEn?.[i] })))
        : null;
      const mcqOptions = isMcq ? (readyPairs
        ? readyPairs.map((x) => x.hi)
        : shuffle(r, [draft.answer,
          ...(numMatch ? makeNumericDistractors(Number(numMatch[1]), Math.floor(r() * 1000)).map((x) => numMatch[2] ? `${x} ${numMatch[2]}` : x)
            : makeAnswerDistractors(draft.answer, Math.floor(r() * 1000)))])) : undefined;
      const mcqOptionsEn = isMcq && englishFixApplies(config.classNo)
        ? (readyPairs?.every((x) => x.en)
            ? readyPairs.map((x) => x.en as string)
            : englishOptions({ options: mcqOptions })) : null;
      if (isMcq && config.language === "en" && englishFixApplies(config.classNo)
        && !mcqOptionsEn) {
        // Options Hindi me atke hain aur anuvaad pakka nahi — English
        // paper me ye sawal subjective bane, aadha Hindi MCQ kabhi nahi.
        if (forceMcq) {
          const fails = (slotFails.get(tpl) ?? 0) + 1;
          slotFails.set(tpl, fails);
          if (fails >= 3) slotDead.add(tpl);
          continue;
        }
        isMcq = false;
      }
      if (isMcq && !mcqOptionsSensible(mcqOptions, draft.answer)) {
        // Saaf 4 vikalp nahi bane: MCQ majboori ho to dusra template try
        // karo, warna ye sawal pen-solve bane — bekaar vikalp nahi ghusega.
        // Ye template is slot me dobara mat uthao (deadlock, upar dekho).
        if (forceMcq) {
          const fails = (slotFails.get(tpl) ?? 0) + 1;
          slotFails.set(tpl, fails);
          if (fails >= 3) slotDead.add(tpl);
          continue;
        }
        isMcq = false;
      }
      const base: Omit<Question, "validation" | "status"> = {
        id: `Q-${Date.now().toString(36)}-${++counter}`,
        chapterId: chapter.id, topicId: draft.topicId, layer: topic.layer,
        type: isMcq ? "mcq" : "solve", difficulty, direction,
        textHi: draft.textHi, textEn: draft.textEn, answer: draft.answer,
        // English jawab sawal ke saath hi pakka (Batch A, point 4):
        // Answer Key PDF banne samay anuvaad par nirbhar nahi rahegi.
        answerEn: draft.answerEn ?? englishOptionText(draft.answer) ?? undefined,
        solutionHi: draft.solutionHi, solutionEn: draft.solutionEn, source: "template",
        fingerprint: fingerprint(draft.textHi), structuralKey: structuralKey(draft.textHi, draft.topicId),
        createdAt: new Date().toISOString(), usedInDppIds: [],
        ...(isMcq ? { options: mcqOptions, ...(mcqOptionsEn ? { optionsEn: mcqOptionsEn } : {}) } : {}),
        ...(draft.figure ? { figure: draft.figure } : {}),
      };
      const explicitTopic = Boolean(topicIds?.includes(draft.topicId));
      const noCoreChapter = !chapter.topics.some((t) => t.commonCore);
      const validation = validateQuestion(base, workingBank, {
        allowNonCommonCore: Boolean(args.allowNonCommonCore || explicitTopic || noCoreChapter),
        // Pattern/near-duplicate jaanch upar ho chuki — poore bank ki
        // dobara semantic jaanch generation dheema karti thi.
        duplicateAlreadyChecked: true,
      });
      const q: Question = { ...base, validation, status: validation.passed ? "approved" : "quarantined" };
      if (validation.passed) { out.push(q); workingBank.push(q); usedTemplates.add(tpl); templateUse.set(tpl, (templateUse.get(tpl) ?? 0) + 1); patternUse.set(patKey, (patternUse.get(patKey) ?? 0) + 1); coreUse.set(draftCoreKey, (coreUse.get(draftCoreKey) ?? 0) + 1); basePatternUse.set(origPatKey, (basePatternUse.get(origPatKey) ?? 0) + 1); directionUse.set(direction, (directionUse.get(direction) ?? 0) + 1); typeUse.set(draftType, (typeUse.get(draftType) ?? 0) + 1); prevDirection = direction; if (isMcq) mcqMade++; if (draft.figure && figureNeeded(draft)) figureMade++; if (isLengthyText(draft.textHi)) lengthyMade++; placedTexts.push(q); placedByPattern.set(patKey, [...(placedByPattern.get(patKey) ?? []), q]); placed = true; }
      else {
        // Wahi template baar-baar quarantine ho to is slot me chhod do,
        // warna fresh-template wala deadlock yahan bhi slot khaali rakhega.
        const fails = (slotFails.get(tpl) ?? 0) + 1;
        slotFails.set(tpl, fails);
        if (fails >= 15) slotDead.add(tpl);
        if (out.filter((x) => x.status === 'quarantined').length < 5 && attempts % 23 === 0) { out.push(q); } // few quarantined visible; do not pollute bank checks
      }
    }
    // Ek slot na bhare to uske saare slotDead hamesha ke liye band
    // mat karo (Batch B point 8/9): slot-wajah se fail template
    // agle slot me chal sakta hai. Sirf baar-baar pakka fail
    // (10+) ya galat sub-topic wala hi global band hoga — warna
    // fresh pattern bache hote hue bhi paper chhota ruk jata tha.
    if (!placed) for (const t of slotDead)
      if ((slotFails.get(t) ?? 0) >= 10 || slotHardDead.has(t))
        globalDead.add(t);
  }
  const approvedQs = out.filter((q) => q.status === "approved");
  const approved = approvedQs.length;
  const uniquePatterns = new Set(approvedQs.map((q) => patternKey(q.textHi))).size;
  const patternRepeats = approved - uniquePatterns;
  // Final DPP order: easy->hard bands ke andar direction rotation —
  // lagatar do sawal same direction ke nahi.
  const rotatedApproved = rotateDirections(approvedQs);
  // Test Paper marks vajan se (Batch 2, Problem 14): 5 marks wala
  // lamba/mushkil, 2 marks wala chhota — jab plan ka hisaab is
  // paper ke sawalo se poora mile tabhi (slice hisse me nahi).
  const marksPlan = config.paperType === "test" ? config.testSubjectiveMarks : undefined;
  const orderedApproved = marksPlan
    && marksPlan.two + marksPlan.three + marksPlan.five
      === rotatedApproved.filter((q) => q.type !== "mcq").length
    ? assignTestMarks(rotatedApproved, marksPlan)
    : rotatedApproved;
  const dStats = directionStats(orderedApproved);
  const quality = { approved, uniquePatterns, patternRepeats,
    duplicatePatternRatio: approved ? patternRepeats / approved : 0,
    templateBankSize: allPoolTemplates.size, templatesUsed: usedTemplates.size,
    directionsUsed: dStats.directionsUsed, adjacentSameDirection: dStats.adjacentSame,
    directionCounts: dStats.counts };
  const insufficient = approved < count;
  return { questions: [...orderedApproved, ...out.filter((q) => q.status !== "approved")], insufficient, quality,
    message: insufficient
      ? `Not enough new (non-repeating) questions: needed ${count}, ready ${approved}. Old questions were NOT repeated silently — pick a new chapter/topic or add new patterns.`
      : `${approved} questions ready — all checks passed (syllabus, answer, solution, duplicate). Pattern quality: ${uniquePatterns}/${approved} different patterns, repeat ratio ${Math.round(quality.duplicatePatternRatio * 100)}%.`
        + (mcqMade < mcqTarget
          ? ` Note: only ${mcqMade} of ${mcqTarget} MCQ could be made with clean options in this chapter; the rest are pen-solve.`
          : "") };
}
// Template -> topicId probe, cached: every template's topicId is fixed, so
// probe once with a dummy rng instead of re-running templates per attempt.
const templateTopicCache = new Map<Template, string>();
function templateTopicId(tpl: Template): string {
  let hit = templateTopicCache.get(tpl);
  if (!hit) { hit = tpl(rng(999), 3).topicId; templateTopicCache.set(tpl, hit); }
  return hit;
}
// Template -> structural pattern probe (cached), session-history preference
// ke liye: jo pattern purane bank me hai use peeche rakho, naya pehle lao.
const templatePatternCache = new Map<Template, string>();
function templatePatternKey(tpl: Template): string {
  let hit = templatePatternCache.get(tpl);
  if (!hit) { const d = tpl(rng(999), 3); hit = patternKey(stripFaltu(d.textHi)); templatePatternCache.set(tpl, hit); }
  return hit;
}
const templateCoreCache = new Map<Template, string>();
function templateCoreKey(tpl: Template): string {
  let hit = templateCoreCache.get(tpl);
  if (!hit) { const d = tpl(rng(999), 3); hit = conceptKey(stripFaltu(d.textHi)); templateCoreCache.set(tpl, hit); }
  return hit;
}
function shuffle<T>(r: R, arr: T[]): T[] {
  const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a;
}
export { scale as _scale };

const templateLeakCache = new Map<string, Map<Template, boolean>>();
/** Template is chapter me ghus sakta hai ya cross-chapter leak
 *  hai (Batch A point 8) — probe ek baar, cache pakka. */
function templateLeakCached(
  tpl: Template,
  chapter: { id: string; nameEn: string;
    topics: { id: string; nameEn: string }[];
    topicMap?: Record<string, string> },
): boolean {
  const key = `${chapter.id}`;
  let perChapter = templateLeakCache.get(key);
  if (!perChapter) {
    perChapter = new Map();
    templateLeakCache.set(key, perChapter);
  }
  let hit = perChapter.get(tpl);
  if (hit === undefined) {
    try {
      const d = tpl(rng(999), 3);
      const mappedTid = chapter.topicMap?.[d.topicId] ?? d.topicId;
      const subName = chapter.topics.find((t) => t.id === mappedTid)?.nameEn ?? "";
      hit = templateLeaksChapter(d, chapter.nameEn, subName);
    } catch { hit = false; }
    perChapter.set(tpl, hit);
  }
  return hit;
}

const templateFigureCache = new Map<Template, boolean>();
/** Template ka sawal sach me figure maangta hai ya figure sirf
 *  sajawat hai (point 19)? Probe wahi roop dekhe jo generator
 *  banata hai (stripFaltu ke baad), aur figure niyam se jaanche —
 *  sajawat wali figure ko pehle-pasand kabhi nahi milegi. */
function templateNeedsFigure(tpl: Template): boolean {
  let hit = templateFigureCache.get(tpl);
  if (hit === undefined) {
    const d = tpl(rng(999), 3);
    hit = Boolean(d.figure) && figureNeeded(
      { textHi: stripFaltu(d.textHi), textEn: d.textEn, figure: d.figure });
    templateFigureCache.set(tpl, hit);
  }
  return hit;
}
const templateLengthyCache = new Map<Template, boolean>();
function templateIsLengthy(tpl: Template): boolean {
  let hit = templateLengthyCache.get(tpl);
  if (hit === undefined) { hit = isLengthyText(stripFaltu(tpl(rng(999), 3).textHi)); templateLengthyCache.set(tpl, hit); }
  return hit;
}

// Template MCQ ban sakta hai ya nahi (probe, cached): "karan
// likhiye/samjhaiye" wala sawal MCQ kabhi nahi, lamba jawab bhi
// saaf vikalp nahi deta.
const templateMcqCache = new Map<Template, boolean>();
function templateMcqCapable(tpl: Template): boolean {
  let hit = templateMcqCache.get(tpl);
  if (hit === undefined) {
    const d = tpl(rng(999), 3);
    // Generator sawal par stripFaltu lagata hai — probe bhi wahi
    // roop dekhe, warna capable template subjective gin liya jata tha.
    if (isSubjectiveOnlyQuestion(stripFaltu(d.textHi), d.textEn)
      || d.answer.trim().length > 28) hit = false;
    else {
      // Vikalp sach me ban sakte hain ya nahi — bhinn/anupaat jawab
      // ke vikalp bhinn wale raste se, baaki number/ikayi se.
      const fracOrRatio = /^-?\d+\s*[/:]\s*\d+$/.test(d.answer.trim());
      const num = fracOrRatio ? null
        : d.answer.trim().match(/^(-?\d+(?:\.\d+)?)\s*(\S{0,12})$/);
      const opts = [d.answer, ...(num
        ? makeNumericDistractors(Number(num[1]), 7)
            .map((x) => num[2] ? `${x} ${num[2]}` : x)
        : makeAnswerDistractors(d.answer, 7))];
      hit = mcqOptionsSensible(opts, d.answer);
    }
    templateMcqCache.set(tpl, hit);
  }
  return hit;
}

// English MCQ ban sakta hai ya nahi (probe, cached): English sawal
// + English vikalp dono pakke hon tabhi. Pura-MCQ English DPP 50
// (Batch B point 9) me ye pehchan pehle se ho to chunav unhi
// template par jayega jo sach me English MCQ de sakte hain —
// slot subjective/Hindi-vikalp wale template par atkega nahi.
const templateMcqEnCache = new Map<Template, boolean>();
function templateMcqCapableEn(tpl: Template): boolean {
  let hit = templateMcqEnCache.get(tpl);
  if (hit === undefined) {
    const d = tpl(rng(999), 3);
    if (!hasUsableEnglishText(d.textEn)
      || isSubjectiveOnlyQuestion(stripFaltu(d.textHi), d.textEn)
      || d.answer.trim().length > 28) hit = false;
    else {
      const fracOrRatio = /^-?\d+\s*[/:]\s*\d+$/.test(d.answer.trim());
      const num = fracOrRatio ? null
        : d.answer.trim().match(/^(-?\d+(?:\.\d+)?)\s*(\S{0,12})$/);
      const opts = [d.answer, ...(num
        ? makeNumericDistractors(Number(num[1]), 7)
            .map((x) => num[2] ? `${x} ${num[2]}` : x)
        : makeAnswerDistractors(d.answer, 7))];
      hit = mcqOptionsSensible(opts, d.answer)
        && Boolean(englishOptions({ options: opts }));
    }
    templateMcqEnCache.set(tpl, hit);
  }
  return hit;
}

// Template ka level-vajan: lambai, hal ke charan, figure, soch wala
// angle. Basic me halka, Advance/Olympiad me bhaari sawal pehle.
const templateScoreCache = new Map<Template, number>();
function templateLevelScore(tpl: Template): number {
  let hit = templateScoreCache.get(tpl);
  if (hit === undefined) {
    const d = tpl(rng(999), 4);
    // Level ka asal farak (Batch B point 14): soch wala angle
    // (galti/kathan/anumaan/tulna/ulta/kyon), do-hissa sawal aur
    // lambe hal ko bhaari gino, taaki Basic me seedha halka sawal
    // aur Olympiad me sach me soch wala sawal pehle aaye.
    const thinkAngle = /गलती पकड़|कथन की जाँच|अनुमान|कौन-सा मान बड़ा|उल्टा|सिद्ध|क्यों|दो विद्यार्थियों/.test(d.textHi);
    const twoPart = (d.textHi.match(/\?/g) ?? []).length > 1
      || /और [^।?]{0,40}भी (बताइए|निकालिए)/.test(d.textHi);
    hit = d.textHi.length / 55
      + d.solutionHi.split(/[।\n]/).filter((x) => x.trim()).length * 0.7
      + (d.figure ? 1.5 : 0)
      + (thinkAngle ? 3 : 0)
      + (twoPart ? 1.5 : 0)
      + Math.max(0, (d.textHi.match(/\?/g) ?? []).length - 1) * 1.2;
    templateScoreCache.set(tpl, hit);
  }
  return hit;
}
