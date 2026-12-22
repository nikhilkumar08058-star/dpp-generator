// Class 3-9 bank gehra (Batch 2, Problem 8/10): pehle ek chapter me
// sirf 10-14 alag pattern the, isliye 30 ka DPP adhoora reh jata tha
// aur Advance/Olympiad hisse khaali pad jate the. Yahan har skill ke
// naye apne-bane template hain (book se copy nahi) — seedha, do-charan,
// ulta, galti-pakdo, andaza aur kathan-jaanch angle ke saath.
// Level ka asal farak: Basic = seedha ek charan, Moderate = do charan,
// Advance = ulta/do-hissa, Olympiad = galti/kathan/kyun wala angle.
import type { Difficulty } from "./types";
import type { FigureSpec } from "./figure";

export interface DeepDraft {
  topicId: string; textHi: string; textEn: string;
  answer: string; solutionHi: string; solutionEn?: string;
  figure?: FigureSpec;
}
type R = () => number;
export type DeepTemplate = (r: R, d: Difficulty) => DeepDraft;
const ri = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, a: T[]) => a[Math.floor(r() * a.length)];
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const frac = (n: number, d: number) => {
  const g = gcd(Math.abs(n), Math.abs(d)) || 1;
  return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`;
};
const SUPD: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³",
  "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const sup = (n: number) => [...String(n)].map((c) => SUPD[c] ?? c).join("");
const NAMES = ["रमेश", "सुनीता", "अमित", "पूजा", "विकास", "नेहा", "काजल", "रोहित"];

/** Level ke hisaab se dusra hissa: Advance/Olympiad me do-hissa sawal,
 *  jawab dono hisso ka; Basic/Moderate me ek hissa. */
const two = (d: Difficulty, hi1: string, en1: string, ans1: string,
  hi2: string, en2: string, ans2: string) => d >= 3
  ? { textHi: `${hi1} ${hi2}`, textEn: `${en1} ${en2}`,
      answer: `${ans1}, ${ans2}` }
  : { textHi: hi1, textEn: en1, answer: ans1 };


/** Patterns ke apne sawal (Batch B point 13): Patterns chune to
 *  sirf pattern wale sawal — Symmetry ke sawal is pool me hain
 *  hi nahi. Number pattern, aakriti pattern, teeli (matchstick)
 *  pattern — sab class 3-6 ke level par, jawab hisaab se pakka. */
export function patternSkillTemplates(
  topicId: string, cls: number,
): DeepTemplate[] {
  const m = cls <= 3 ? 1 : cls <= 5 ? 2 : 3;
  return [
    (r, d) => { const start = ri(r, 2, 15 * m), step = ri(r, 2, 6 + d);
      const seq = [0, 1, 2, 3].map((i) => start + i * step);
      return { topicId, answer: String(start + 4 * step),
        textHi: `Pattern देखिए: ${seq.join(", ")}, … अगली संख्या कितनी होगी?`,
        textEn: `Look at the pattern: ${seq.join(", ")}, … What is the next number?`,
        solutionHi: `हर बार ${step} बढ़ रहा है। अगली संख्या ${seq[3]} + ${step} = ${start + 4 * step}।` }; },
    (r, d) => { const start = ri(r, 30, 60 * m), step = ri(r, 3, 9);
      const seq = [0, 1, 2, 3].map((i) => start - i * step);
      return { topicId, answer: String(start - 4 * step),
        textHi: `Pattern देखिए: ${seq.join(", ")}, … अगली संख्या कितनी होगी?`,
        textEn: `Look at the pattern: ${seq.join(", ")}, … What is the next number?`,
        solutionHi: `हर बार ${step} घट रहा है। अगली संख्या ${seq[3]} − ${step} = ${start - 4 * step}।` }; },
    (r, d) => { const start = ri(r, 2, 6), k = pick(r, [2, 3]);
      const seq = [0, 1, 2, 3].map((i) => start * k ** i);
      return { topicId, answer: String(start * k ** 4),
        textHi: `Pattern देखिए: ${seq.join(", ")}, … अगली संख्या कितनी होगी?`,
        textEn: `Look at the pattern: ${seq.join(", ")}, … What is the next number?`,
        solutionHi: `हर बार ${k} गुना हो रहा है। अगली संख्या ${seq[3]} × ${k} = ${start * k ** 4}।` }; },
    (r, d) => { const n = ri(r, 3, 6 + d);
      const seq = [n, n + 1, n + 2, n + 3].map((x) => x * x);
      return { topicId, answer: String((n + 4) * (n + 4)),
        textHi: `Pattern देखिए: ${seq.join(", ")}, … अगली संख्या कितनी होगी?`,
        textEn: `Look at the pattern: ${seq.join(", ")}, … What is the next number?`,
        solutionHi: `ये वर्ग संख्याएँ हैं: ${n}², ${n + 1}², ${n + 2}², ${n + 3}²। अगली ${n + 4}² = ${(n + 4) * (n + 4)}।` }; },
    (r, d) => { const start = ri(r, 2, 12 * m), step = ri(r, 3, 8);
      const seq = [start, start + step, start + 2 * step, start + 3 * step];
      return { topicId, answer: String(seq[2]),
        textHi: `Pattern में एक संख्या गायब है: ${seq[0]}, ${seq[1]}, ?, ${seq[3]}। गायब संख्या कितनी है?`,
        textEn: `One number is missing in the pattern: ${seq[0]}, ${seq[1]}, ?, ${seq[3]}. What is it?`,
        solutionHi: `हर बार ${step} बढ़ रहा है, इसलिए गायब संख्या ${seq[1]} + ${step} = ${seq[2]}।` }; },
    (r, d) => { const a = ri(r, 2, 9), b = a + ri(r, 2, 6);
      const seq = [a, b, a, b, a];
      return { topicId, answer: String(b),
        textHi: `Pattern देखिए: ${seq.join(", ")}, … अगली संख्या कितनी होगी?`,
        textEn: `Look at the pattern: ${seq.join(", ")}, … What is the next number?`,
        solutionHi: `${a} और ${b} बारी-बारी से आ रहे हैं। ${a} के बाद ${b} आएगा।` }; },
    (r, d) => { const shapes = pick(r, [
        ["गोला", "वर्ग", "त्रिभुज"], ["तारा", "चाँद", "गोला"],
        ["वर्ग", "गोला", "गोला"], ["त्रिभुज", "त्रिभुज", "वर्ग"]] as const);
      const en: Record<string, string> = { "गोला": "circle", "वर्ग": "square",
        "त्रिभुज": "triangle", "तारा": "star", "चाँद": "moon" };
      const shown = [...shapes, ...shapes].join(", ");
      const shownEn = [...shapes, ...shapes].map((x) => en[x]).join(", ");
      return { topicId, answer: shapes[0],
        textHi: `आकृतियों का pattern देखिए: ${shown}, … अगली आकृति कौन-सी होगी?`,
        textEn: `Look at the shape pattern: ${shownEn}, … What is the next shape?`,
        solutionHi: `${shapes.join(", ")} का क्रम दोहराया जा रहा है, इसलिए अगली आकृति ${shapes[0]} होगी।` }; },
    (r, d) => { const per = ri(r, 3, 6), figures = ri(r, 4, 8 + d);
      // Teeli pattern: har nayi aakriti me per teeliyan badhti hain,
      // pehli me per+1 (jaise varg jodne par 4, 7, 10...).
      const sticks = (n: number) => per * n + 1;
      return { topicId, answer: String(sticks(figures)),
        textHi: `तीलियों से pattern बनाया गया है। पहली आकृति में ${sticks(1)} तीलियाँ, दूसरी में ${sticks(2)} और तीसरी में ${sticks(3)} तीलियाँ लगीं। ${figures}वीं आकृति में कितनी तीलियाँ लगेंगी?`,
        textEn: `A pattern is made with matchsticks. Figure 1 uses ${sticks(1)} sticks, figure 2 uses ${sticks(2)} and figure 3 uses ${sticks(3)}. How many sticks will figure ${figures} use?`,
        solutionHi: `हर नई आकृति में ${per} तीलियाँ बढ़ती हैं। ${figures}वीं आकृति में ${per} × ${figures} + 1 = ${sticks(figures)} तीलियाँ लगेंगी।` }; },
    (r, d) => { const start = ri(r, 1, 10), inc = ri(r, 2, 5);
      // Badhti badhat: +inc, +(inc+1), +(inc+2)...
      const seq = [start, start + inc, start + 2 * inc + 1, start + 3 * inc + 3];
      const next = seq[3] + inc + 3;
      return { topicId, answer: String(next),
        textHi: `Pattern देखिए: ${seq.join(", ")}, … अगली संख्या कितनी होगी?`,
        textEn: `Look at the pattern: ${seq.join(", ")}, … What is the next number?`,
        solutionHi: `बढ़त हर बार एक बढ़ रही है: +${inc}, +${inc + 1}, +${inc + 2}। अगली बढ़त +${inc + 3}, इसलिए अगली संख्या ${seq[3]} + ${inc + 3} = ${next}।` }; },
    (r, d) => { const odd = pick(r, [true, false]);
      const start = odd ? pick(r, [1, 3, 5, 7]) : pick(r, [2, 4, 6, 8]);
      const seq = [0, 1, 2, 3].map((i) => start + 2 * i);
      return { topicId, answer: String(start + 8),
        textHi: `Pattern देखिए: ${seq.join(", ")}, … अगली संख्या कितनी होगी? ये संख्याएँ ${odd ? "विषम" : "सम"} क्यों कहलाती हैं?`,
        textEn: `Look at the pattern: ${seq.join(", ")}, … What is the next number?`,
        solutionHi: `हर बार 2 बढ़ रहा है, अगली संख्या ${seq[3]} + 2 = ${start + 8}। ये ${odd ? "विषम" : "सम"} संख्याएँ हैं।` }; },
    (r, d) => { const tiles = ri(r, 3, 6), rows = ri(r, 4, 9);
      const perRow = tiles + 2;
      return { topicId, answer: String(perRow * rows),
        textHi: `फ़र्श के pattern में हर पंक्ति में ${tiles} नीली और 2 सफ़ेद टाइलें हैं। ऐसी ${rows} पंक्तियों में कुल कितनी टाइलें लगेंगी?`,
        textEn: `In a floor pattern, each row has ${tiles} blue and 2 white tiles. How many tiles are needed for ${rows} such rows?`,
        solutionHi: `एक पंक्ति में ${tiles} + 2 = ${perRow} टाइलें। ${rows} पंक्तियों में ${perRow} × ${rows} = ${perRow * rows} टाइलें।` }; },
    (r, d) => { const start = ri(r, 3, 12), step = ri(r, 2, 7), n = ri(r, 6, 10);
      const nth = start + (n - 1) * step;
      return { topicId, answer: String(nth),
        textHi: `Pattern ${start}, ${start + step}, ${start + 2 * step}, … में ${n}वीं संख्या कितनी होगी?`,
        textEn: `In the pattern ${start}, ${start + step}, ${start + 2 * step}, … what is the ${n}th number?`,
        solutionHi: `हर बार ${step} बढ़ता है। ${n}वीं संख्या = ${start} + ${n - 1} × ${step} = ${nth}।` }; },
  ];
}

export function deepSkillTemplates(
  skill: string, topicId: string, cls: number,
): DeepTemplate[] {
  const m = cls <= 5 ? 1 : cls <= 7 ? 2 : 3;
  const T: Record<string, DeepTemplate[]> = {
    place: [
      (r, d) => { const n = ri(r, 210 * m, 980 * m), h = Math.floor(n / 100);
        return { topicId, ...two(d,
          `संख्या ${n} में सैकड़े वाले अंक का स्थानीय मान कितना है?`,
          `Place value of the hundreds digit in ${n}?`, String(h * 100),
          `और संख्या में से वह स्थानीय मान घटाने पर कितना बचेगा?`,
          `What remains after subtracting it from the number?`, String(n - h * 100)),
          solutionHi: `सैकड़े का अंक ${h}, स्थानीय मान ${h * 100}। ${n} − ${h * 100} = ${n - h * 100}।` }; },
      (r, d) => { const a = ri(r, 320 * m, 890 * m), b = a + ri(r, 15, 90);
        return { topicId, answer: `${b}, ${b - a}`,
          textHi: `${a} और ${b} में बड़ी संख्या कौन-सी है और दोनों का अंतर कितना है?`,
          textEn: `Which is bigger, ${a} or ${b}, and what is their difference?`,
          solutionHi: `${b} > ${a}, अंतर ${b} − ${a} = ${b - a}।` }; },
      (r, d) => { const n = ri(r, 150 * m, 960 * m);
        const rev = Number(String(n).split("").reverse().join(""));
        return { topicId, ...two(d,
          `संख्या ${n} के अंकों को उलटकर बनने वाली संख्या कितनी है?`,
          `Number formed by reversing the digits of ${n}?`, String(rev),
          `दोनों संख्याओं का योग भी निकालिए।`,
          `Also find the sum of the two numbers.`, String(n + rev)),
          solutionHi: `उलटी संख्या ${rev}, योग ${n} + ${rev} = ${n + rev}।` }; },
      (r, d) => { const ds = pick(r, [[2, 5, 8], [3, 7, 1], [4, 9, 6], [8, 3, 5], [6, 1, 9], [7, 2, 4]]);
        const s = [...ds].sort((x, y) => x - y);
        const small = s[0] * 100 + s[1] * 10 + s[2];
        const big = s[2] * 100 + s[1] * 10 + s[0];
        return { topicId, answer: d >= 3 ? `${small}, ${big}` : String(small),
          textHi: d >= 3
            ? `अंकों ${ds[0]}, ${ds[1]} और ${ds[2]} से बनने वाली सबसे छोटी और सबसे बड़ी तीन-अंकों की संख्या लिखिए।`
            : `अंकों ${ds[0]}, ${ds[1]} और ${ds[2]} से बनने वाली सबसे छोटी तीन-अंकों की संख्या लिखिए।`,
          textEn: `Smallest${d >= 3 ? " and largest" : ""} 3-digit number from ${ds.join(", ")}?`,
          solutionHi: `छोटी संख्या के लिए अंक बढ़ते क्रम में: ${small}। बड़ी संख्या ${big}।` }; },
      (r, d) => { const n = ri(r, 240 * m, 970 * m);
        const rounded = Math.round(n / 100) * 100;
        return { topicId, ...two(d,
          `संख्या ${n} को निकटतम सैकड़े तक पूर्णांकित कीजिए।`,
          `Round ${n} to the nearest hundred.`, String(rounded),
          `पूर्णांकित संख्या असली संख्या से कितनी अलग है?`,
          `How far is it from the actual number?`, String(Math.abs(rounded - n))),
          solutionHi: `${n} का निकटतम सैकड़ा ${rounded}, अंतर ${Math.abs(rounded - n)}।` }; },
      (r, d) => { const h = ri(r, 2, 9), t = ri(r, 1, 9), o = ri(r, 0, 9);
        const n = h * 100 + t * 10 + o;
        return { topicId, answer: String(h + t + o),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने संख्या ${n} के अंकों का योग ${h * t + o} लिखा। सही योग कितना है?`,
          textEn: `A student wrote the digit sum of ${n} as ${h * t + o}. Correct sum?`,
          solutionHi: `अंकों का योग जोड़ से होता है: ${h} + ${t} + ${o} = ${h + t + o}। गुणा करना गलती है।` }; },
      (r, d) => { const n = ri(r, 400 * m, 950 * m), k = ri(r, 2, 9) * 10;
        return { topicId, answer: String(n + k),
          textHi: `संख्या ${n} में दहाई वाले स्थान पर ${k / 10} जोड़ने से नई संख्या कितनी बनेगी?`,
          textEn: `Add ${k / 10} tens to ${n}. New number?`,
          solutionHi: `${k / 10} दहाई = ${k}, नई संख्या ${n} + ${k} = ${n + k}।` }; },
      (r, d) => { const a = ri(r, 120 * m, 700 * m), step = pick(r, [25, 50, 75, 125]);
        return { topicId, answer: String(a + step * 3),
          textHi: `पैटर्न देखिए: ${a}, ${a + step}, ${a + step * 2}, … अगली संख्या कितनी होगी?`,
          textEn: `Pattern ${a}, ${a + step}, ${a + step * 2}, … Next number?`,
          solutionHi: `हर बार ${step} बढ़ रहा है, अगली संख्या ${a + step * 2} + ${step} = ${a + step * 3}।` }; },
      (r, d) => { const n = ri(r, 300 * m, 900 * m);
        return { topicId, answer: n % 2 === 0 ? "सम" : "विषम",
          textHi: `कथन की जाँच कीजिए: "संख्या ${n} ${n % 2 === 0 ? "विषम" : "सम"} है।" सही कथन क्या है — सम या विषम?`,
          textEn: `Is ${n} even or odd?`,
          solutionHi: `इकाई का अंक ${n % 10} है, इसलिए संख्या ${n % 2 === 0 ? "सम" : "विषम"} है।` }; },
      (r, d) => { const n = 100 * ri(r, 2, 9 * m);
        return { topicId, ...two(d,
          `संख्या ${n} से ठीक पहले वाली संख्या कितनी है?`,
          `Number just before ${n}?`, String(n - 1),
          `और ठीक बाद वाली संख्या भी लिखिए।`,
          `Also write the number just after it.`, String(n + 1)),
          solutionHi: `पहले वाली ${n} − 1 = ${n - 1}, बाद वाली ${n} + 1 = ${n + 1}।` }; },
      (r, d) => { const a = ri(r, 5, 9), b = ri(r, 0, 4);
        const n = a * 100 + b * 10 + ri(r, 0, 9);
        return { topicId, answer: String(a - b),
          textHi: `संख्या ${n} में सैकड़े वाले अंक और दहाई वाले अंक का अंतर कितना है?`,
          textEn: `Difference between hundreds and tens digits of ${n}?`,
          solutionHi: `सैकड़े का अंक ${a}, दहाई का ${b}, अंतर ${a} − ${b} = ${a - b}।` }; },
      (r, d) => { const n = ri(r, 210 * m, 880 * m), add = ri(r, 30, 120);
        return { topicId, answer: String(n),
          textHi: `उल्टा सवाल: किसी संख्या में ${add} जोड़ने पर ${n + add} मिलता है। वह संख्या कितनी है?`,
          textEn: `Adding ${add} to a number gives ${n + add}. The number?`,
          solutionHi: `संख्या = ${n + add} − ${add} = ${n}।` }; },
    ],
    addsub: [
      (r, d) => { const a = ri(r, 180 * m, 750 * m), b = ri(r, 90 * m, 420 * m), name = pick(r, NAMES), extra = ri(r, 20, 90);
        return { topicId, ...two(d,
          `${name} के पास ${a} रुपये थे। उसने ${b} रुपये की किताब खरीदी। कितने रुपये बचे?`,
          `${name === "रमेश" ? "Ramesh" : "A student"} had ₹${a}, spent ₹${b}. Money left?`, String(a - b),
          `बचे रुपयों में ${extra} रुपये और मिल जाएँ तो कुल कितने होंगे, यह भी निकालिए।`,
          `Also add ₹${extra} to the remainder.`, String(a - b + extra)),
          solutionHi: `बचे = ${a} − ${b} = ${a - b} रुपये।` }; },
      (r, d) => { const s = ri(r, 400 * m, 900 * m), a = ri(r, 120 * m, 300 * m);
        return { topicId, answer: String(s - a),
          textHi: `दो संख्याओं का योग ${s} है। एक संख्या ${a} है, दूसरी संख्या कितनी है?`,
          textEn: `Sum of two numbers is ${s}, one is ${a}. The other?`,
          solutionHi: `दूसरी = ${s} − ${a} = ${s - a}।` }; },
      (r, d) => { const a = ri(r, 150 * m, 600 * m), b = ri(r, 80 * m, 350 * m), c = ri(r, 40 * m, 200 * m);
        return { topicId, answer: String(a + b - c),
          textHi: `${a} और ${b} के योग में से ${c} घटाने पर कितना बचेगा?`,
          textEn: `Subtract ${c} from the sum of ${a} and ${b}.`,
          solutionHi: `योग ${a + b}, घटाने पर ${a + b} − ${c} = ${a + b - c}।` }; },
      (r, d) => { const a = ri(r, 260 * m, 820 * m), b = ri(r, 110 * m, 390 * m);
        const est = Math.round(a / 100) * 100 + Math.round(b / 100) * 100;
        return { topicId, answer: d >= 3 ? `${est}, ${a + b}` : String(a + b),
          textHi: d >= 3
            ? `${a} + ${b} का निकटतम सैकड़े तक अनुमान लगाइए और फिर सही योग भी निकालिए।`
            : `${a} + ${b} का योग निकालिए।`,
          textEn: d >= 3 ? `Estimate ${a} + ${b} to nearest hundred, then exact sum.` : `Sum ${a} + ${b}?`,
          solutionHi: `अनुमान ${est}, सही योग ${a} + ${b} = ${a + b}।` }; },
      (r, d) => { const a = ri(r, 300 * m, 800 * m), b = ri(r, 120 * m, 280 * m);
        return { topicId, answer: String(a - b),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${a} − ${b} = ${a - b + 100} लिखा। सही उत्तर कितना है?`,
          textEn: `A student wrote ${a} − ${b} = ${a - b + 100}. Correct answer?`,
          solutionHi: `सही घटाव ${a} − ${b} = ${a - b}। उधार लेते समय सैकड़े की गलती हुई है।` }; },
      (r, d) => { const x = ri(r, 90 * m, 450 * m), s = ri(r, 200 * m, 700 * m);
        return { topicId, answer: String(x),
          textHi: `किस संख्या में ${s} जोड़ने पर ${x + s} मिलता है?`,
          textEn: `What number plus ${s} gives ${x + s}?`,
          solutionHi: `संख्या = ${x + s} − ${s} = ${x}।` }; },
      (r, d) => { const total = ri(r, 500 * m, 950 * m), a = ri(r, 150 * m, 350 * m), b = ri(r, 100 * m, 250 * m);
        return { topicId, answer: String(total - a - b),
          textHi: `एक दुकान में ${total} कॉपियाँ थीं। पहले दिन ${a} और दूसरे दिन ${b} कॉपियाँ बिकीं। कितनी कॉपियाँ बचीं?`,
          textEn: `${total} notebooks, sold ${a} then ${b}. Left?`,
          solutionHi: `बिकीं ${a} + ${b} = ${a + b}, बचीं ${total} − ${a + b} = ${total - a - b}।` }; },
      (r, d) => { const a = ri(r, 200 * m, 650 * m), b = ri(r, 150 * m, 500 * m);
        return { topicId, ...two(d,
          `${a} + ${b} का मान कितना है?`, `Value of ${a} + ${b}?`, String(a + b),
          `${b} + ${a} का मान भी निकालिए।`, `Also find ${b} + ${a}.`, String(a + b)),
          solutionHi: `दोनों का योग ${a + b} है — जोड़ का क्रम बदलने से योग नहीं बदलता।` }; },
      (r, d) => { const a = ri(r, 400 * m, 900 * m), b = ri(r, 150 * m, 380 * m);
        return { topicId, answer: String(b),
          textHi: `${a} में से कितना घटाने पर ${a - b} बचेगा?`,
          textEn: `What should be subtracted from ${a} to get ${a - b}?`,
          solutionHi: `घटाई जाने वाली संख्या = ${a} − ${a - b} = ${b}।` }; },
      (r, d) => { const a = ri(r, 130 * m, 520 * m), b = ri(r, 90 * m, 310 * m), c = ri(r, 60 * m, 240 * m);
        return { topicId, answer: String(a + b + c),
          textHi: `तीन कक्षाओं में क्रमशः ${a}, ${b} और ${c} विद्यार्थी हैं। कुल विद्यार्थी कितने हैं?`,
          textEn: `Three classes have ${a}, ${b}, ${c} students. Total?`,
          solutionHi: `कुल = ${a} + ${b} + ${c} = ${a + b + c}।` }; },
      (r, d) => { const a = ri(r, 500 * m, 980 * m), b = ri(r, 200 * m, 450 * m);
        return { topicId, answer: a - b > b ? "हाँ" : "नहीं",
          textHi: `कथन की जाँच कीजिए: "${a} में से ${b} घटाने पर बची संख्या ${b} से बड़ी है।" कथन सही है या गलत — हाँ या नहीं में उत्तर दीजिए।`,
          textEn: `Is ${a} − ${b} greater than ${b}? Yes or no.`,
          solutionHi: `${a} − ${b} = ${a - b}, जो ${b} से ${a - b > b ? "बड़ा" : "बड़ा नहीं"} है।` }; },
      (r, d) => { const start = ri(r, 300 * m, 700 * m), up = ri(r, 80, 200), down = ri(r, 30, 70);
        return { topicId, answer: String(start + up - down),
          textHi: `एक टंकी में ${start} लीटर पानी था। ${up} लीटर और डाला गया, फिर ${down} लीटर निकाला गया। अब कितना पानी है?`,
          textEn: `Tank had ${start} L, added ${up} L, removed ${down} L. Now?`,
          solutionHi: `${start} + ${up} − ${down} = ${start + up - down} लीटर।` }; },
    ],
    mul: [
      (r, d) => { const a = ri(r, 12, 45 * m), b = ri(r, 3, 9);
        return { topicId, ...two(d,
          `एक टोकरी में ${a} आम हैं। ऐसी ${b} टोकरियों में कुल कितने आम हैं?`,
          `${b} baskets with ${a} mangoes each. Total?`, String(a * b),
          `एक टोकरी और आ जाए तो कुल आम कितने होंगे?`,
          `Total with one more basket?`, String(a * (b + 1))),
          solutionHi: `कुल = ${a} × ${b} = ${a * b} आम। एक टोकरी और: ${a * (b + 1)}।` }; },
      (r, d) => { const a = ri(r, 6, 25 * m), b = ri(r, 3, 9);
        return { topicId, answer: String(b),
          textHi: `किसी संख्या को ${a} से गुणा करने पर ${a * b} मिला। वह संख्या कितनी है?`,
          textEn: `A number times ${a} gives ${a * b}. The number?`,
          solutionHi: `संख्या = ${a * b} ÷ ${a} = ${b}।` }; },
      (r, d) => { const a = ri(r, 15, 60 * m), b = ri(r, 4, 12);
        return { topicId, answer: String(a * b),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${a} × ${b} = ${a * b - a} लिखा। सही गुणनफल कितना है?`,
          textEn: `A student wrote ${a} × ${b} = ${a * b - a}. Correct product?`,
          solutionHi: `सही गुणनफल ${a} × ${b} = ${a * b}। विद्यार्थी ने एक बार ${a} कम जोड़ा है।` }; },
      (r, d) => { const a = ri(r, 8, 40 * m);
        return { topicId, ...two(d,
          `${a} × 25 का मान निकालिए।`, `Value of ${a} × 25?`, String(a * 25),
          `${a} × 50 का मान भी निकालिए।`, `Also find ${a} × 50.`, String(a * 50)),
          solutionHi: `${a} × 25 = ${a * 25}, ${a} × 50 उसका दोगुना ${a * 50}।` }; },
      (r, d) => { const a = ri(r, 4, 15), b = ri(r, 5, 20 * m), c = ri(r, 2, 8);
        return { topicId, answer: String(a * (b + c)),
          textHi: `${a} × (${b} + ${c}) का मान कितना है?`,
          textEn: `Value of ${a} × (${b} + ${c})?`,
          solutionHi: `पहले कोष्ठक: ${b} + ${c} = ${b + c}, फिर ${a} × ${b + c} = ${a * (b + c)}।` }; },
      (r, d) => { const rows = ri(r, 4, 14), per = ri(r, 6, 18 * m);
        return { topicId, answer: String(rows * per),
          textHi: `एक पंक्ति में ${per} कुर्सियाँ हैं। ऐसी ${rows} पंक्तियों में कुल कितनी कुर्सियाँ हैं?`,
          textEn: `${rows} rows of ${per} chairs. Total chairs?`,
          solutionHi: `कुल = ${rows} × ${per} = ${rows * per} कुर्सियाँ।` }; },
      (r, d) => { const a = ri(r, 6, 30 * m);
        return { topicId, answer: String(a * (a + 1)),
          textHi: `${a} और उससे ठीक अगली संख्या का गुणनफल कितना है?`,
          textEn: `Product of ${a} and the next number?`,
          solutionHi: `अगली संख्या ${a + 1}, गुणनफल ${a} × ${a + 1} = ${a * (a + 1)}।` }; },
      (r, d) => { const a = ri(r, 13, 95 * m);
        return { topicId, ...two(d,
          `${a} × 100 का मान निकालिए।`, `Value of ${a} × 100?`, String(a * 100),
          `${a} × 10 का मान भी निकालिए।`, `Also find ${a} × 10.`, String(a * 10)),
          solutionHi: `100 से गुणा पर अंत में दो शून्य: ${a * 100}। 10 से गुणा: ${a * 10}।` }; },
      (r, d) => { const a = ri(r, 3, 9), b = ri(r, 3, 8), c = ri(r, 2, 6 * m);
        return { topicId, answer: String(a * b * c),
          textHi: `${a} × ${b} × ${c} का मान कितना है?`,
          textEn: `Value of ${a} × ${b} × ${c}?`,
          solutionHi: `${a} × ${b} = ${a * b}, फिर × ${c} = ${a * b * c}।` }; },
      (r, d) => { const per = ri(r, 15, 80 * m), n = ri(r, 4, 15);
        return { topicId, answer: String(per * n),
          textHi: `एक किताब का दाम ${per} रुपये है। ${n} किताबों का कुल दाम कितना होगा?`,
          textEn: `One book costs ₹${per}. Cost of ${n} books?`,
          solutionHi: `कुल दाम = ${per} × ${n} = ${per * n} रुपये।` }; },
      (r, d) => { const a = ri(r, 11, 60 * m), b = ri(r, 3, 9);
        const est = Math.round(a / 10) * 10 * b;
        return { topicId, answer: d >= 3 ? `${est}, ${a * b}` : String(a * b),
          textHi: d >= 3
            ? `${a} × ${b} का अनुमान लगाइए और फिर सही गुणनफल भी निकालिए।`
            : `${a} × ${b} का गुणनफल निकालिए।`,
          textEn: d >= 3 ? `Estimate then find ${a} × ${b}.` : `Product ${a} × ${b}?`,
          solutionHi: `अनुमान ${est}, सही गुणनफल ${a * b}।` }; },
      (r, d) => { const a = ri(r, 4, 20 * m), b = ri(r, 3, 12);
        return { topicId, answer: String(a * b),
          textHi: `कथन की जाँच कीजिए: "${a} का ${b} गुना और ${b} का ${a} गुना बराबर होते हैं।" वह बराबर मान कितना है?`,
          textEn: `${a} times ${b} equals ${b} times ${a}. That value?`,
          solutionHi: `दोनों ${a} × ${b} = ${a * b} हैं।` }; },
    ],
    div: [
      (r, d) => { const b = ri(r, 3, 12), q = ri(r, 11, 55 * m), a = b * q;
        return { topicId, ...two(d,
          `${a} मिठाइयाँ ${b} बच्चों में बराबर बाँटनी हैं। हर बच्चे को कितनी मिठाइयाँ मिलेंगी?`,
          `${a} sweets shared equally among ${b} children. Each gets?`, String(q),
          `कुल मिठाइयाँ दोगुनी हो जाएँ तो हर बच्चे को कितनी मिलेंगी?`,
          `Each share if sweets are doubled?`, String(q * 2)),
          solutionHi: `हर बच्चे को ${a} ÷ ${b} = ${q} मिठाइयाँ। दोगुनी पर ${q * 2}।` }; },
      (r, d) => { const b = ri(r, 4, 15), q = ri(r, 10, 50 * m), rem = ri(r, 1, b - 1), a = b * q + rem;
        return { topicId, answer: `${q} शेष ${rem}`,
          textHi: `${a} ÷ ${b} करने पर भागफल और शेषफल कितना आएगा?`,
          textEn: `Quotient and remainder when ${a} is divided by ${b}?`,
          solutionHi: `${b} × ${q} = ${b * q}, शेष ${a} − ${b * q} = ${rem}। भागफल ${q}, शेषफल ${rem}।` }; },
      (r, d) => { const n = ri(r, 4, 15), price = ri(r, 8, 60 * m);
        return { topicId, answer: String(price),
          textHi: `${n} किताबों का कुल दाम ${n * price} रुपये है। एक किताब का दाम कितना है?`,
          textEn: `${n} books cost ₹${n * price}. Price of one book?`,
          solutionHi: `एक किताब = ${n * price} ÷ ${n} = ${price} रुपये।` }; },
      (r, d) => { const b = ri(r, 3, 12), q = ri(r, 12, 60 * m);
        return { topicId, answer: String(b * q),
          textHi: `किसी संख्या को ${b} से भाग देने पर भागफल ${q} आया और शेषफल शून्य रहा। वह संख्या कितनी है?`,
          textEn: `A number divided by ${b} gives quotient ${q}, remainder 0. The number?`,
          solutionHi: `संख्या = ${b} × ${q} = ${b * q}।` }; },
      (r, d) => { const b = ri(r, 4, 15), q = ri(r, 10, 50 * m), rem = ri(r, 1, b - 1), a = b * q + rem;
        return { topicId, answer: String(b - rem),
          textHi: `${a} में सबसे छोटी कौन-सी संख्या जोड़ने पर वह ${b} से पूरी-पूरी बँट जाएगी?`,
          textEn: `Smallest number to add to ${a} so it divides exactly by ${b}?`,
          solutionHi: `${a} ÷ ${b} में शेष ${rem} बचता है, इसलिए ${b} − ${rem} = ${b - rem} जोड़ना होगा।` }; },
      (r, d) => { const per = ri(r, 4, 12), groups = ri(r, 6, 30 * m);
        return { topicId, answer: String(groups),
          textHi: `${per * groups} पेंसिलों के ${per}-${per} के कितने बंडल बनेंगे?`,
          textEn: `How many bundles of ${per} from ${per * groups} pencils?`,
          solutionHi: `बंडल = ${per * groups} ÷ ${per} = ${groups}।` }; },
      (r, d) => { const b = ri(r, 3, 12), q = ri(r, 11, 55 * m);
        return { topicId, answer: String(q),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${b * q} ÷ ${b} = ${q + 10} लिखा। सही भागफल कितना है?`,
          textEn: `A student wrote ${b * q} ÷ ${b} = ${q + 10}. Correct quotient?`,
          solutionHi: `जाँच: ${b} × ${q} = ${b * q}, इसलिए भागफल ${q} है।` }; },
      (r, d) => { const q = ri(r, 25, 90 * m), a = q * 10;
        return { topicId, ...two(d,
          `${a} ÷ 10 का मान कितना है?`, `Value of ${a} ÷ 10?`, String(q),
          `${a * 10} ÷ 100 का मान भी निकालिए।`, `Also find ${a * 10} ÷ 100.`, String(q)),
          solutionHi: `10 से भाग पर अंत का शून्य हटता है: ${q}। ${a * 10} ÷ 100 = ${q}।` }; },
      (r, d) => { const b = ri(r, 4, 15), q = ri(r, 10, 50 * m), rem = ri(r, 1, b - 1), a = b * q + rem;
        return { topicId, answer: String(rem),
          textHi: `${a} ÷ ${b} में शेषफल कितना आएगा?`,
          textEn: `Remainder when ${a} is divided by ${b}?`,
          solutionHi: `${b} × ${q} = ${b * q}, शेष ${a} − ${b * q} = ${rem}।` }; },
      (r, d) => { const total = ri(r, 6, 20) * ri(r, 5, 30 * m), days = pick(r, [5, 6, 10, 12]);
        const per = Math.round(total / days);
        return { topicId, answer: String(per * days),
          textHi: `एक विद्यार्थी रोज़ ${per} पृष्ठ पढ़ता है। ${days} दिन में वह कुल कितने पृष्ठ पढ़ेगा?`,
          textEn: `Reading ${per} pages daily, pages in ${days} days?`,
          solutionHi: `कुल = ${per} × ${days} = ${per * days} पृष्ठ।` }; },
      (r, d) => { const b = ri(r, 3, 12), q = ri(r, 9, 45 * m);
        return { topicId, answer: String(b),
          textHi: `${b * q} ÷ ? = ${q} में ? का मान कितना है?`,
          textEn: `In ${b * q} ÷ ? = ${q}, what is ??`,
          solutionHi: `? = ${b * q} ÷ ${q} = ${b}।` }; },
      (r, d) => { const a = ri(r, 8, 30 * m), b = ri(r, 3, 9);
        return { topicId, answer: String(a),
          textHi: `कथन की जाँच कीजिए: "${a * b} को ${b} से भाग देने पर ${a} मिलता है, क्योंकि ${b} × ${a} = ${a * b}।" भागफल कितना है?`,
          textEn: `Quotient of ${a * b} ÷ ${b}?`,
          solutionHi: `भाग गुणा का उल्टा है: ${a * b} ÷ ${b} = ${a}।` }; },
    ],
    muldiv: [
      (r, d) => { const a = ri(r, 24, 90 * m), b = ri(r, 6, 15);
        return { topicId, answer: String(a * b),
          textHi: `एक कक्षा में ${a} बच्चे हैं, हर बच्चे को ${b} पेंसिल चाहिए। कुल कितनी पेंसिल चाहिए?`,
          textEn: `${a} children, ${b} pencils each. Total pencils?`,
          solutionHi: `कुल = ${a} × ${b} = ${a * b} पेंसिल।` }; },
      (r, d) => { const b = ri(r, 6, 18), q = 2 * ri(r, 8, 35 * m), a = b * q;
        return { topicId, ...two(d,
          `${a} रुपये ${b} दोस्तों में बराबर बाँटे गए। हर दोस्त को कितने रुपये मिले?`,
          `₹${a} shared equally among ${b} friends. Each gets?`, String(q),
          `दोस्तों की संख्या दोगुनी हो जाए तो हर दोस्त को कितने मिलेंगे, यह भी निकालिए।`,
          `Each share if friends are doubled?`, String(q / 2)),
          solutionHi: `हर दोस्त को ${a} ÷ ${b} = ${q} रुपये।` }; },
      (r, d) => { const a = ri(r, 8, 30), b = ri(r, 3, 9), c = ri(r, 2, 6);
        return { topicId, answer: String(a * b + c),
          textHi: `${a} × ${b} + ${c} का मान निकालिए।`,
          textEn: `Value of ${a} × ${b} + ${c}?`,
          solutionHi: `पहले गुणा: ${a} × ${b} = ${a * b}, फिर + ${c} = ${a * b + c}।` }; },
      (r, d) => { const a = ri(r, 8, 40 * m), b = ri(r, 3, 9), c = ri(r, 5, 30);
        return { topicId, answer: String(a * b - c),
          textHi: `${a} × ${b} − ${c} का मान कितना है?`,
          textEn: `Value of ${a} × ${b} − ${c}?`,
          solutionHi: `${a} × ${b} = ${a * b}, घटाने पर ${a * b - c}।` }; },
      (r, d) => { const a = ri(r, 6, 30 * m), b = ri(r, 4, 25 * m), c = ri(r, 3, 9);
        return { topicId, answer: String((a + b) * c),
          textHi: `(${a} + ${b}) × ${c} का मान कितना है?`,
          textEn: `Value of (${a} + ${b}) × ${c}?`,
          solutionHi: `कोष्ठक पहले: ${a + b} × ${c} = ${(a + b) * c}।` }; },
      (r, d) => { const b = ri(r, 3, 12), q = ri(r, 9, 45 * m), c = ri(r, 6, 40 * m);
        return { topicId, answer: String(q + c),
          textHi: `${b * q} ÷ ${b} + ${c} का मान कितना है?`,
          textEn: `Value of ${b * q} ÷ ${b} + ${c}?`,
          solutionHi: `पहले भाग: ${q}, फिर + ${c} = ${q + c}।` }; },
      (r, d) => { const c = ri(r, 3, 9), k = ri(r, 4, 20 * m), a = c * k, b = ri(r, 3, 8);
        return { topicId, answer: String(k * b),
          textHi: `${a} × ${b} ÷ ${c} का मान कितना है?`,
          textEn: `Value of ${a} × ${b} ÷ ${c}?`,
          solutionHi: `${a} ÷ ${c} = ${k}, फिर × ${b} = ${k * b}।` }; },
      (r, d) => { const b = ri(r, 3, 12), q = ri(r, 8, 40 * m), c = ri(r, 3, 9);
        return { topicId, answer: String(q * c),
          textHi: `${b * q} ÷ ${b} × ${c} का मान कितना है?`,
          textEn: `Value of ${b * q} ÷ ${b} × ${c}?`,
          solutionHi: `भाग पहले: ${q}, फिर × ${c} = ${q * c}।` }; },
      (r, d) => { const a = ri(r, 15, 70 * m), b = ri(r, 4, 12), c = ri(r, 3, 9);
        return { topicId, answer: String(a + b * c),
          textHi: `${a} + ${b} × ${c} का मान कितना है?`,
          textEn: `Value of ${a} + ${b} × ${c}?`,
          solutionHi: `गुणा पहले: ${b} × ${c} = ${b * c}, योग ${a + b * c}।` }; },
      (r, d) => { const c = ri(r, 3, 12), q = ri(r, 8, 40 * m), b = ri(r, 5, 35 * m), a = b + c * q;
        return { topicId, answer: String(q),
          textHi: `(${a} − ${b}) ÷ ${c} का मान कितना है?`,
          textEn: `Value of (${a} − ${b}) ÷ ${c}?`,
          solutionHi: `कोष्ठक: ${a - b} ÷ ${c} = ${q}।` }; },
      (r, d) => { const a = ri(r, 12, 50 * m), b = ri(r, 3, 9), c = ri(r, 2, 7);
        return { topicId, answer: String(a * b + a * c),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${a} × (${b} + ${c}) = ${a * b + c} लिखा। सही मान कितना है?`,
          textEn: `A student wrote ${a} × (${b} + ${c}) = ${a * b + c}. Correct value?`,
          solutionHi: `दोनों पदों से गुणा होगा: ${a}×${b} + ${a}×${c} = ${a * b + a * c}।` }; },
      (r, d) => { const per = ri(r, 20, 90 * m), n = ri(r, 5, 16), extra = ri(r, 3, 9);
        return { topicId, answer: String(per * n + extra * per),
          textHi: `एक दर्जन से ${extra} अधिक किताबें खरीदी गईं, हर किताब ${per} रुपये की है। कुल दाम कितना हुआ?`,
          textEn: `${12 + extra} books at ₹${per} each. Total cost?`,
          solutionHi: `किताबें ${12 + extra}, कुल दाम ${per} × ${12 + extra} = ${per * (12 + extra)} रुपये।` }; },
    ],
    factor: [
      (r, d) => { const g = ri(r, 3, 12), a = g * ri(r, 4, 12), b = g * ri(r, 5, 15), h = gcd(a, b);
        return { topicId, ...two(d,
          `${a} और ${b} का HCF निकालिए।`, `HCF of ${a} and ${b}?`, String(h),
          `दोनों का LCM भी निकालिए।`, `Also find their LCM.`, String((a * b) / h)),
          solutionHi: `HCF = ${h}, LCM = ${a}×${b}÷${h} = ${(a * b) / h}।` }; },
      (r, d) => { const a = pick(r, [6, 8, 9, 12, 15]), b = pick(r, [8, 10, 12, 15, 20]);
        const l = (a * b) / gcd(a, b);
        return { topicId, answer: String(l),
          textHi: `${a} और ${b} का LCM निकालिए।`,
          textEn: `LCM of ${a} and ${b}?`,
          solutionHi: `सबसे छोटा उभयनिष्ठ गुणज ${l} है।` }; },
      (r, d) => { const n = pick(r, [24, 30, 36, 40, 48, 60]);
        const f = Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0);
        return { topicId, answer: f.join(", "),
          textHi: `${n} के सभी गुणनखंड लिखिए।`,
          textEn: `All factors of ${n}?`,
          solutionHi: `${n} के गुणनखंड: ${f.join(", ")}।` }; },
      (r, d) => { const n = pick(r, [24, 30, 36, 40, 48, 60, 72]);
        const c = Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0).length;
        return { topicId, answer: String(c),
          textHi: `संख्या ${n} के कुल कितने गुणनखंड हैं?`,
          textEn: `How many factors does ${n} have?`,
          solutionHi: `गुणनखंड गिनने पर कुल ${c} आते हैं।` }; },
      (r, d) => { const p = pick(r, [[49, 7], [77, 7], [85, 5], [91, 7], [95, 5], [87, 3], [51, 3], [57, 3]]);
        return { topicId, answer: String(p[1]),
          textHi: `संख्या ${p[0]} का सबसे छोटा अभाज्य गुणनखंड कितना है?`,
          textEn: `Smallest prime factor of ${p[0]}?`,
          solutionHi: `${p[0]} = ${p[1]} × ${p[0] / p[1]}, सबसे छोटा अभाज्य गुणनखंड ${p[1]}।` }; },
      (r, d) => { const a = ri(r, 4, 15 * m), b = ri(r, 5, 12);
        return { topicId, answer: String(a * b),
          textHi: `${a} का ${b}वाँ गुणज कितना है?`,
          textEn: `${b}th multiple of ${a}?`,
          solutionHi: `${a} × ${b} = ${a * b}।` }; },
      (r, d) => { const a = ri(r, 4, 15), k = ri(r, 6, 30 * m), rem = ri(r, 1, a - 1), n = a * k + rem;
        return { topicId, answer: String(a * (k + 1)),
          textHi: `${n} के बाद आने वाला ${a} का पहला गुणज कितना है?`,
          textEn: `First multiple of ${a} after ${n}?`,
          solutionHi: `${a} × ${k} = ${a * k} छोटा है, अगला गुणज ${a * (k + 1)}।` }; },
      (r, d) => { const p = pick(r, [[10, 20, 4], [20, 30, 2], [30, 40, 2], [40, 50, 3], [50, 60, 2]]);
        return { topicId, answer: String(p[2]),
          textHi: `${p[0]} और ${p[1]} के बीच कुल कितनी अभाज्य संख्याएँ हैं?`,
          textEn: `How many prime numbers between ${p[0]} and ${p[1]}?`,
          solutionHi: `बीच की अभाज्य संख्याएँ गिनने पर ${p[2]} आती हैं।` }; },
      (r, d) => { const g = ri(r, 4, 14), a = g * ri(r, 3, 9), b = g * ri(r, 4, 11), h = gcd(a, b);
        return { topicId, answer: String(h),
          textHi: `${a} आम और ${b} केले बराबर-बराबर टोकरियों में रखने हैं, कोई फल बचे नहीं। सबसे ज़्यादा कितनी टोकरियाँ बनेंगी?`,
          textEn: `${a} mangoes and ${b} bananas packed equally, none left. Maximum baskets?`,
          solutionHi: `टोकरियाँ दोनों का HCF = ${h}।` }; },
      (r, d) => { const a = pick(r, [4, 6, 8, 9, 12]), b = pick(r, [6, 8, 12, 18]);
        const l = (a * b) / gcd(a, b);
        return { topicId, answer: String(l),
          textHi: `दो घंटियाँ क्रमशः हर ${a} मिनट और हर ${b} मिनट पर बजती हैं। दोनों एक साथ बजने के बाद फिर कितने मिनट बाद एक साथ बजेंगी?`,
          textEn: `Bells ring every ${a} and ${b} minutes. Together again after how many minutes?`,
          solutionHi: `LCM(${a}, ${b}) = ${l} मिनट बाद।` }; },
      (r, d) => { const n = pick(r, [36, 48, 45, 50, 60, 42, 27]);
        const half = n % 2 === 0 ? n / 2 : (n % 3 === 0 ? n / 3 : n / 5);
        return { topicId, answer: String(half),
          textHi: `संख्या ${n} का स्वयं से छोटा सबसे बड़ा गुणनखंड कितना है?`,
          textEn: `Largest factor of ${n} smaller than itself?`,
          solutionHi: `सबसे छोटा अभाज्य गुणनखंड से भाग देने पर ${half} मिलता है।` }; },
      (r, d) => { const n = ri(r, 3, 12) * pick(r, [6, 10, 15]);
        return { topicId, answer: n % 3 === 0 && n % 5 === 0 ? "दोनों से" : n % 3 === 0 ? "3 से" : "5 से",
          textHi: `संख्या ${n} किससे पूरी-पूरी बँटती है — 3 से, 5 से या दोनों से?`,
          textEn: `Is ${n} divisible by 3, by 5, or by both?`,
          solutionHi: `अंकों का योग और इकाई का अंक देखकर: ${n} ${n % 3 === 0 ? "3 से बँटती है" : "3 से नहीं बँटती"}, ${n % 5 === 0 ? "5 से बँटती है" : "5 से नहीं बँटती"}।` }; },
    ],
    frac: [
      (r, d) => { const den = pick(r, [4, 5, 8, 10]), num = ri(r, 1, den - 1), whole = den * ri(r, 3, 12 * m);
        return { topicId, ...two(d,
          `${whole} का ${num}/${den} कितना होगा?`, `${num}/${den} of ${whole}?`,
          String((whole * num) / den),
          `शेष भाग कितना बचेगा, यह भी निकालिए।`, `Also find the remaining part.`,
          String(whole - (whole * num) / den)),
          solutionHi: `${whole} ÷ ${den} × ${num} = ${(whole * num) / den}, शेष ${whole - (whole * num) / den}।` }; },
      (r, d) => { const den = pick(r, [5, 6, 8, 9, 12]), a = ri(r, 1, den - 2), b = ri(r, 1, den - a - 1);
        return { topicId, answer: frac(a + b, den),
          textHi: `${a}/${den} + ${b}/${den} जोड़िए और सबसे सरल रूप में लिखिए।`,
          textEn: `Add ${a}/${den} + ${b}/${den} in simplest form.`,
          solutionHi: `हर एक है: (${a}+${b})/${den} = ${frac(a + b, den)}।` }; },
      (r, d) => { const den = pick(r, [4, 6, 8, 12]), num = ri(r, 1, den - 1);
        return { topicId, answer: `${num * 2}/${den * 2}`,
          textHi: `${num}/${den} के बराबर एक और भिन्न बनाइए जिसका हर दोगुना हो।`,
          textEn: `Equivalent fraction of ${num}/${den} with double denominator?`,
          solutionHi: `अंश और हर दोनों दोगुने: ${num * 2}/${den * 2}।` }; },
      (r, d) => { const den = pick(r, [5, 6, 8, 9, 12]), a = ri(r, 3, den - 1), b = ri(r, 1, a - 1);
        return { topicId, answer: frac(a - b, den),
          textHi: `${a}/${den} − ${b}/${den} का मान सबसे सरल रूप में निकालिए।`,
          textEn: `Value of ${a}/${den} − ${b}/${den} in simplest form?`,
          solutionHi: `(${a}−${b})/${den} = ${frac(a - b, den)}।` }; },
      (r, d) => { const den = pick(r, [3, 4, 5, 6, 8]), a = ri(r, 1, den - 1), k = ri(r, 2, 6);
        return { topicId, answer: String(a * k),
          textHi: `${a}/${den} = ?/${den * k} में ? का मान कितना है?`,
          textEn: `In ${a}/${den} = ?/${den * k}, what is ??`,
          solutionHi: `हर ${k} गुना हुआ, अंश भी ${k} गुना: ${a * k}।` }; },
      (r, d) => { const den = pick(r, [4, 5, 6, 8, 9]), a = ri(r, 1, den - 1), k = ri(r, 2, 7);
        return { topicId, answer: frac(a, den),
          textHi: `भिन्न ${a * k}/${den * k} का सबसे सरल रूप क्या है?`,
          textEn: `Simplest form of ${a * k}/${den * k}?`,
          solutionHi: `अंश और हर को ${k} से भाग देने पर ${frac(a, den)}।` }; },
      (r, d) => { const den = pick(r, [4, 5, 6, 8, 10]), a = ri(r, 1, den - 1);
        return { topicId, answer: frac(den - a, den),
          textHi: `1 − ${a}/${den} का मान सबसे सरल रूप में कितना है?`,
          textEn: `Value of 1 − ${a}/${den} in simplest form?`,
          solutionHi: `1 = ${den}/${den}, घटाने पर ${frac(den - a, den)}।` }; },
      (r, d) => { const den = pick(r, [3, 4, 5, 6, 8]), a = ri(r, 2, den), unit = ri(r, 4, 15 * m);
        return { topicId, answer: String(unit * den),
          textHi: `किस संख्या का ${a}/${den} भाग ${unit * a} है?`,
          textEn: `${a}/${den} of which number is ${unit * a}?`,
          solutionHi: `एक भाग ${unit}, पूरी संख्या ${unit} × ${den} = ${unit * den}।` }; },
      (r, d) => { const d1 = pick(r, [2, 3, 4, 5]), a = ri(r, 1, d1 - 1), d2 = pick(r, [3, 4, 5, 6]), b = ri(r, 1, d2 - 1);
        return { topicId, answer: frac(a * b, d1 * d2),
          textHi: `${a}/${d1} × ${b}/${d2} का मान सबसे सरल रूप में निकालिए।`,
          textEn: `Value of ${a}/${d1} × ${b}/${d2} in simplest form?`,
          solutionHi: `अंश×अंश, हर×हर: ${a * b}/${d1 * d2} = ${frac(a * b, d1 * d2)}।` }; },
      (r, d) => { const den = pick(r, [3, 4, 5, 6, 8]), w = ri(r, 1, 6 * m), a = ri(r, 1, den - 1);
        return { topicId, answer: `${w} ${frac(a, den)}`,
          textHi: `विषम भिन्न ${w * den + a}/${den} को मिश्रित भिन्न में बदलिए।`,
          textEn: `Convert ${w * den + a}/${den} to a mixed fraction.`,
          solutionHi: `${w * den + a} ÷ ${den} = ${w} शेष ${a}, मिश्रित भिन्न ${w} ${frac(a, den)}।` }; },
      (r, d) => { const den = pick(r, [6, 8, 9, 12]), a = ri(r, 2, den - 2), b = a + ri(r, 1, den - a - 1);
        return { topicId, answer: `${b}/${den}`,
          textHi: `${a}/${den} और ${b}/${den} में कौन-सी भिन्न बड़ी है?`,
          textEn: `Which is bigger, ${a}/${den} or ${b}/${den}?`,
          solutionHi: `हर एक है, अंश बड़ा तो भिन्न बड़ी: ${b}/${den}।` }; },
      (r, d) => { const den = pick(r, [4, 5, 8]), a = ri(r, 1, den - 1), whole = den * ri(r, 4, 10 * m);
        return { topicId, answer: String((whole * a) / den),
          textHi: `एक रस्सी ${whole} मीटर लंबी है। उसका ${a}/${den} भाग काट लिया गया। कटा हुआ भाग कितने मीटर है?`,
          textEn: `Rope ${whole} m, ${a}/${den} part cut off. Length cut?`,
          solutionHi: `${whole} × ${a}/${den} = ${(whole * a) / den} मीटर।`,
          figure: { kind: "fraction-bar", values: [a, den] } }; },
    ],
    decimal: [
      (r, d) => { const a = ri(r, 45, 95 * m), b = ri(r, 12, 40), x = a / 10, y = b / 10;
        return { topicId, answer: String(Math.round((x - y) * 10) / 10),
          textHi: `${x} में से ${y} घटाइए।`,
          textEn: `Subtract ${y} from ${x}.`,
          solutionHi: `दशमलव बिंदु के नीचे बिंदु रखकर घटाएँ: ${Math.round((x - y) * 10) / 10}।` }; },
      (r, d) => { const a = ri(r, 12, 90 * m), b = ri(r, 5, 60 * m), x = a / 10, y = b / 10;
        return { topicId, ...two(d,
          `${x} + ${y} जोड़िए।`, `Add ${x} + ${y}.`,
          String(Math.round((x + y) * 10) / 10),
          `दोनों का अंतर भी निकालिए।`, `Also find their difference.`,
          String(Math.round(Math.abs(x - y) * 10) / 10)),
          solutionHi: `योग ${Math.round((x + y) * 10) / 10}, अंतर ${Math.round(Math.abs(x - y) * 10) / 10}।` }; },
      (r, d) => { const a = ri(r, 15, 80 * m), b = ri(r, 3, 9);
        return { topicId, answer: String((a * b) / 10),
          textHi: `${a / 10} × ${b} का मान निकालिए।`,
          textEn: `Value of ${a / 10} × ${b}?`,
          solutionHi: `${a} × ${b} = ${a * b}, दशमलव एक स्थान: ${(a * b) / 10}।` }; },
      (r, d) => { const t = ri(r, 1, 9);
        return { topicId, answer: frac(t, 10),
          textHi: `दशमलव संख्या 0.${t} को भिन्न के सबसे सरल रूप में लिखिए।`,
          textEn: `Write 0.${t} as a fraction in simplest form.`,
          solutionHi: `0.${t} = ${t}/10 = ${frac(t, 10)}।` }; },
      (r, d) => { const den = pick(r, [2, 4, 5, 10, 20, 25, 50]), a = ri(r, 1, den - 1);
        return { topicId, answer: String(Math.round((a / den) * 100) / 100),
          textHi: `भिन्न ${a}/${den} को दशमलव संख्या में लिखिए।`,
          textEn: `Write ${a}/${den} as a decimal.`,
          solutionHi: `${a} ÷ ${den} = ${Math.round((a / den) * 100) / 100}।` }; },
      (r, d) => { const a = ri(r, 12, 60 * m), b = ri(r, 11, 50);
        return { topicId, answer: String((a * b) / 100),
          textHi: `${a / 10} × ${b / 10} का मान कितना है?`,
          textEn: `Value of ${a / 10} × ${b / 10}?`,
          solutionHi: `${a} × ${b} = ${a * b}, दशमलव दो स्थान: ${(a * b) / 100}।` }; },
      (r, d) => { const a = ri(r, 15, 80 * m), b = ri(r, 3, 9);
        return { topicId, answer: String(a / 10),
          textHi: `${(a * b) / 10} ÷ ${b} का मान कितना है?`,
          textEn: `Value of ${(a * b) / 10} ÷ ${b}?`,
          solutionHi: `${a * b} ÷ ${b} = ${a}, दशमलव एक स्थान: ${a / 10}।` }; },
      (r, d) => { const w = ri(r, 3, 60 * m), t = ri(r, 0, 9), x = (w * 10 + t) / 10;
        return { topicId, answer: String(Math.round(x)),
          textHi: `संख्या ${x} को निकटतम पूर्ण संख्या तक पूर्णांकित कीजिए।`,
          textEn: `Round ${x} to the nearest whole number.`,
          solutionHi: `दशमलव भाग 0.${t} है, निकटतम पूर्ण संख्या ${Math.round(x)}।` }; },
      (r, d) => { const a = ri(r, 25, 90 * m), b = ri(r, 15, 70 * m);
        return { topicId, answer: String(b / 10),
          textHi: `${a / 10} + ? = ${(a + b) / 10} में ? का मान कितना है?`,
          textEn: `In ${a / 10} + ? = ${(a + b) / 10}, what is ??`,
          solutionHi: `? = ${(a + b) / 10} − ${a / 10} = ${b / 10}।` }; },
      (r, d) => { const w = ri(r, 1, 30 * m), t = ri(r, 2, 9), x = (w * 10 + t) / 10, y = (w * 100 + (t - 1) * 10 + 9) / 100;
        return { topicId, answer: String(x),
          textHi: `${x} और ${y} में कौन-सी संख्या बड़ी है?`,
          textEn: `Which is bigger, ${x} or ${y}?`,
          solutionHi: `दशांश स्थान पर ${t} > ${t - 1}, इसलिए ${x} बड़ी है।` }; },
      (r, d) => { const a = ri(r, 25, 90 * m), b = ri(r, 15, 60), x = a / 2, y = b / 2;
        return { topicId, answer: String(x + y),
          textHi: `एक दुकान से ${x} रुपये की कॉपी और ${y} रुपये की पेंसिल खरीदी गई। कुल कितने रुपये लगे?`,
          textEn: `Notebook ₹${x} and pencil ₹${y}. Total cost?`,
          solutionHi: `कुल = ${x} + ${y} = ${x + y} रुपये।` }; },
      (r, d) => { const w = ri(r, 3, 40 * m), t = ri(r, 1, 9), h = ri(r, 1, 9);
        return { topicId, answer: String(t),
          textHi: `संख्या ${w}.${t}${h} में दशमलव के ठीक बाद वाला अंक किस स्थान पर है और वह अंक कितना है?`,
          textEn: `Digit just after the decimal point in ${w}.${t}${h}?`,
          solutionHi: `दशमलव के ठीक बाद दशांश स्थान होता है, अंक ${t} है।` }; },
    ],
    measure: [
      (r, d) => { const km = ri(r, 2, 15 * m), met = ri(r, 100, 900);
        return { topicId, ...two(d,
          `${km} किलोमीटर ${met} मीटर को केवल मीटर में बदलिए।`,
          `Convert ${km} km ${met} m to metres.`, String(km * 1000 + met),
          `इसे मीटर में लिखने पर किलोमीटर वाला भाग कितने मीटर का हुआ?`,
          `How many metres is the kilometre part?`, String(km * 1000)),
          solutionHi: `${km} किमी = ${km * 1000} मीटर, कुल ${km * 1000 + met} मीटर।` }; },
      (r, d) => { const kg = ri(r, 2, 20 * m), g = ri(r, 100, 900);
        return { topicId, answer: String(kg * 1000 + g),
          textHi: `${kg} किलोग्राम ${g} ग्राम = कितने ग्राम?`,
          textEn: `${kg} kg ${g} g = how many grams?`,
          solutionHi: `${kg} किग्रा = ${kg * 1000} ग्राम, कुल ${kg * 1000 + g} ग्राम।` }; },
      (r, d) => { const a = ri(r, 3, 9 * m), b = ri(r, 10, 90), c = ri(r, 95, 180);
        return { topicId, answer: String(a * 100 + b - c),
          textHi: `${a} मीटर ${b} सेंटीमीटर में से ${c} सेंटीमीटर घटाने पर कितने सेंटीमीटर बचेंगे?`,
          textEn: `Subtract ${c} cm from ${a} m ${b} cm. Answer in cm.`,
          solutionHi: `${a} मीटर ${b} सेमी = ${a * 100 + b} सेमी, घटाने पर ${a * 100 + b - c} सेमी।` }; },
      (r, d) => { const a = ri(r, 2, 8 * m), b = ri(r, 600, 900), c = ri(r, 200, 500);
        return { topicId, answer: String(a * 1000 + b + c),
          textHi: `${a} लीटर ${b} मिलीलीटर में ${c} मिलीलीटर जोड़ने पर कुल कितने मिलीलीटर होंगे?`,
          textEn: `Add ${c} ml to ${a} L ${b} ml. Total in ml?`,
          solutionHi: `${a} लीटर = ${a * 1000} मिली, कुल ${a * 1000 + b + c} मिलीलीटर।` }; },
      (r, d) => { const a = ri(r, 2, 6 * m), b = ri(r, 10, 55);
        return { topicId, ...two(d,
          `${a} घंटे ${b} मिनट = कितने मिनट?`,
          `${a} hours ${b} minutes = how many minutes?`, String(a * 60 + b),
          `केवल घंटों वाला भाग कितने मिनट का है?`,
          `Minutes in the hours part only?`, String(a * 60)),
          solutionHi: `${a} घंटे = ${a * 60} मिनट, कुल ${a * 60 + b} मिनट।` }; },
      (r, d) => { const h = ri(r, 1, 10), min = pick(r, [20, 30, 40, 50]), add = pick(r, [25, 35, 45]);
        const nh = h + Math.floor((min + add) / 60), nm = (min + add) % 60;
        return { topicId, answer: `${nh}:${nm < 10 ? "0" : ""}${nm}`,
          textHi: `घड़ी में ${h}:${min} बजे हैं। ${add} मिनट बाद समय कितना होगा?`,
          textEn: `Time is ${h}:${min}. Time after ${add} minutes?`,
          solutionHi: `${min} + ${add} = ${min + add} मिनट, समय ${nh}:${nm < 10 ? "0" : ""}${nm}।`,
          figure: { kind: "clock", values: [h, min] } }; },
      (r, d) => { const p = pick(r, [15, 20, 25, 30, 40, 50]), n = ri(r, 4, 12 * m);
        return { topicId, answer: String(n),
          textHi: `${p * n} सेंटीमीटर लंबे तार के ${p} सेंटीमीटर के कितने टुकड़े बनेंगे?`,
          textEn: `Wire ${p * n} cm cut into ${p} cm pieces. How many pieces?`,
          solutionHi: `टुकड़े = ${p * n} ÷ ${p} = ${n}।` }; },
      (r, d) => { const per = pick(r, [200, 250, 400, 500]), n = ri(r, 4, 12 * m);
        return { topicId, answer: String(per),
          textHi: `${per * n} ग्राम को ${n} बराबर भागों में बाँटने पर हर भाग कितने ग्राम का होगा?`,
          textEn: `${per * n} g divided into ${n} equal parts. Each part?`,
          solutionHi: `हर भाग = ${per * n} ÷ ${n} = ${per} ग्राम।` }; },
      (r, d) => { const t = ri(r, 80, 200 * m), s = ri(r, 30, t - 20), p = pick(r, [25, 50, 75]);
        return { topicId, answer: String((t - s) * 100 - p),
          textHi: `${t} रुपये में से ${s} रुपये ${p} पैसे घटाने पर कितने पैसे बचेंगे?`,
          textEn: `Subtract ₹${s} ${p} paise from ₹${t}. Answer in paise.`,
          solutionHi: `${t} रुपये = ${t * 100} पैसे, घटाने पर ${(t - s) * 100 - p} पैसे।` }; },
      (r, d) => { const cm = ri(r, 150, 480 * m);
        return { topicId, answer: `${Math.floor(cm / 100)} मीटर ${cm % 100} सेमी`,
          textHi: `${cm} सेंटीमीटर को मीटर और सेंटीमीटर में लिखिए।`,
          textEn: `Write ${cm} cm in metres and centimetres.`,
          solutionHi: `${cm} ÷ 100 = ${Math.floor(cm / 100)} मीटर शेष ${cm % 100} सेमी।` }; },
      (r, d) => { const a = ri(r, 3, 12 * m), b = ri(r, 200, 800);
        return { topicId, answer: String(a * 1000 - b),
          textHi: `${a} किलोग्राम में से ${b} ग्राम घटाने पर कितने ग्राम बचेंगे?`,
          textEn: `Subtract ${b} g from ${a} kg. Answer in grams.`,
          solutionHi: `${a} किग्रा = ${a * 1000} ग्राम, बचेंगे ${a * 1000 - b} ग्राम।` }; },
      (r, d) => { const days = ri(r, 2, 9), hrs = ri(r, 3, 20);
        return { topicId, answer: String(days * 24 + hrs),
          textHi: `${days} दिन ${hrs} घंटे में कुल कितने घंटे होते हैं?`,
          textEn: `Total hours in ${days} days ${hrs} hours?`,
          solutionHi: `${days} दिन = ${days * 24} घंटे, कुल ${days * 24 + hrs} घंटे।` }; },
    ],
    shape: [
      (r, d) => { const s = ri(r, 4, 25 * m);
        return { topicId, ...two(d,
          `${s} सेमी भुजा वाले वर्ग का परिमाप कितना होगा?`,
          `Perimeter of a square of side ${s} cm?`, String(4 * s),
          `उस वर्ग का क्षेत्रफल भी निकालिए।`,
          `Also find its area.`, String(s * s)),
          solutionHi: `परिमाप = 4 × ${s} = ${4 * s} सेमी, क्षेत्रफल = ${s} × ${s} = ${s * s} वर्ग सेमी।`,
          figure: { kind: "square", labels: ["A", "B", "C", "D", `${s} सेमी`] } }; },
      (r, d) => { const n = pick(r, [3, 4, 5, 6, 8]);
        const names: Record<number, string> = { 3: "त्रिभुज", 4: "चतुर्भुज", 5: "पंचभुज", 6: "षट्भुज", 8: "अष्टभुज" };
        return { topicId, answer: names[n],
          textHi: `जिस बंद आकृति की ${n} भुजाएँ हों, उसे क्या कहते हैं?`,
          textEn: `Name of a closed figure with ${n} sides?`,
          solutionHi: `${n} भुजाओं वाली आकृति ${names[n]} कहलाती है।` }; },
      (r, d) => { const l = ri(r, 6, 30 * m), w = ri(r, 4, l - 2);
        return { topicId, ...two(d,
          `${l} सेमी लंबाई और ${w} सेमी चौड़ाई वाले आयत का परिमाप निकालिए।`,
          `Perimeter of rectangle ${l} cm by ${w} cm?`, String(2 * (l + w)),
          `उस आयत का क्षेत्रफल भी निकालिए।`,
          `Also find its area.`, String(l * w)),
          solutionHi: `परिमाप = 2(${l}+${w}) = ${2 * (l + w)} सेमी, क्षेत्रफल = ${l * w} वर्ग सेमी।`,
          figure: { kind: "rectangle", labels: ["A", "B", "C", "D", `${l} सेमी`, `${w} सेमी`] } }; },
      (r, d) => { const a = ri(r, 5, 18 * m), b = ri(r, 6, 20 * m), c = Math.abs(a - b) + ri(r, 2, Math.min(a, b));
        return { topicId, answer: `${a + b + c}, ${Math.max(a, b, c)} सेमी`,
          textHi: `एक त्रिभुज की भुजाएँ ${a} सेमी, ${b} सेमी और ${c} सेमी हैं। त्रिभुज का परिमाप निकालिए और सबसे लंबी भुजा भी बताइए।`,
          textEn: `Triangle sides ${a}, ${b}, ${c} cm. Perimeter and longest side?`,
          solutionHi: `परिमाप = ${a}+${b}+${c} = ${a + b + c} सेमी, सबसे लंबी भुजा ${Math.max(a, b, c)} सेमी।`,
          figure: { kind: "triangle", labels: ["A", "B", "C", `${a} सेमी`, `${b} सेमी`, `${c} सेमी`] } }; },
      (r, d) => { const s = ri(r, 5, 30 * m);
        return { topicId, answer: String(s),
          textHi: `एक वर्ग का परिमाप ${4 * s} सेमी है। उसकी एक भुजा कितनी लंबी है?`,
          textEn: `Square perimeter ${4 * s} cm. Side length?`,
          solutionHi: `भुजा = ${4 * s} ÷ 4 = ${s} सेमी।` }; },
      (r, d) => { const l = ri(r, 8, 30 * m), w = ri(r, 4, l - 3);
        return { topicId, answer: String(w),
          textHi: `एक आयत का क्षेत्रफल ${l * w} वर्ग सेमी और लंबाई ${l} सेमी है। चौड़ाई कितनी है?`,
          textEn: `Rectangle area ${l * w} cm², length ${l} cm. Width?`,
          solutionHi: `चौड़ाई = ${l * w} ÷ ${l} = ${w} सेमी।` }; },
      (r, d) => { const n = pick(r, [5, 6, 7, 8, 9, 10]);
        return { topicId, answer: String(n - 2),
          textHi: `${n} भुजाओं वाले बहुभुज में एक शीर्ष से कितने त्रिभुज बनाए जा सकते हैं?`,
          textEn: `Triangles formed from one vertex of a ${n}-sided polygon?`,
          solutionHi: `त्रिभुजों की संख्या = भुजाएँ − 2 = ${n - 2}।` }; },
      (r, d) => { const s = ri(r, 4, 20 * m), k = pick(r, [2, 3]);
        return { topicId, answer: String(k * k),
          textHi: `एक वर्ग की भुजा ${s} सेमी से ${k} गुनी कर दी जाए तो क्षेत्रफल कितने गुना हो जाएगा?`,
          textEn: `Square side made ${k} times. Area multiplier?`,
          solutionHi: `क्षेत्रफल में भुजा का वर्ग आता है, इसलिए ${k}² = ${k * k} गुना।` }; },
      (r, d) => { const a = ri(r, 30, 80), b = ri(r, 30, 160 - a);
        return { topicId, answer: String(180 - a - b),
          textHi: `एक त्रिभुज के दो कोण ${a}° और ${b}° हैं। तीसरा कोण कितना है?`,
          textEn: `Triangle angles ${a}° and ${b}°. Third angle?`,
          solutionHi: `तीनों कोणों का योग 180°, तीसरा = 180 − ${a} − ${b} = ${180 - a - b}°।`,
          figure: { kind: "triangle", labels: ["A", "B", "C", `${a}°`, `${b}°`] } }; },
      (r, d) => { const p = ri(r, 6, 24 * m), q = ri(r, 4, 18 * m);
        return { topicId, answer: String(2 * (p + q)),
          textHi: `एक बगीचा ${p} मीटर लंबा और ${q} मीटर चौड़ा है। उसके चारों ओर बाड़ लगाने के लिए कितने मीटर तार चाहिए?`,
          textEn: `Garden ${p} m by ${q} m. Fencing wire needed?`,
          solutionHi: `तार = परिमाप = 2(${p}+${q}) = ${2 * (p + q)} मीटर।` }; },
      (r, d) => { const s = ri(r, 3, 15 * m);
        return { topicId, answer: String(4 * s),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${s} सेमी भुजा वाले वर्ग का परिमाप ${s * s} सेमी लिखा। सही परिमाप कितना है?`,
          textEn: `A student wrote perimeter of square side ${s} cm as ${s * s} cm. Correct perimeter?`,
          solutionHi: `परिमाप = 4 × भुजा = ${4 * s} सेमी। ${s * s} क्षेत्रफल है, परिमाप नहीं।` }; },
      (r, d) => { const rows = ri(r, 3, 8), cols = ri(r, 4, 10);
        return { topicId, answer: String(rows * cols),
          textHi: `आकृति में ${rows} पंक्तियों और ${cols} स्तंभों की जाली बनी है। कुल कितने छोटे वर्ग हैं?`,
          textEn: `Grid of ${rows} rows and ${cols} columns. Total small squares?`,
          solutionHi: `छोटे वर्ग = ${rows} × ${cols} = ${rows * cols}।`,
          figure: { kind: "grid", values: [cols, rows] } }; },
    ],
    data: [
      (r, d) => { const a = ri(r, 8, 40 * m), b = a + ri(r, 3, 25), c = ri(r, 6, 35 * m);
        return { topicId, ...two(d,
          `तीन दिनों में क्रमशः ${a}, ${b} और ${c} किताबें बिकीं। कुल कितनी किताबें बिकीं?`,
          `Books sold on three days: ${a}, ${b}, ${c}. Total?`, String(a + b + c),
          `सबसे अधिक और सबसे कम बिक्री का अंतर भी निकालिए।`,
          `Difference between highest and lowest sales?`,
          String(Math.max(a, b, c) - Math.min(a, b, c))),
          solutionHi: `कुल = ${a}+${b}+${c} = ${a + b + c}, अंतर ${Math.max(a, b, c) - Math.min(a, b, c)}।`,
          figure: { kind: "bar-graph", values: [a, b, c], labels: ["पहला", "दूसरा", "तीसरा"] } }; },
      (r, d) => { const vals = [ri(r, 4, 20), ri(r, 4, 20), ri(r, 4, 20), ri(r, 4, 20)];
        const avg = vals.reduce((s, v) => s + v, 0) / 4;
        return { topicId, answer: String(avg),
          textHi: `चार विद्यार्थियों के अंक ${vals.join(", ")} हैं। औसत अंक कितने हैं?`,
          textEn: `Marks ${vals.join(", ")}. Average?`,
          solutionHi: `योग ${vals.reduce((s, v) => s + v, 0)}, औसत = योग ÷ 4 = ${avg}।` }; },
      (r, d) => { const a = ri(r, 10, 50 * m), b = ri(r, 10, 50 * m), c = ri(r, 10, 50 * m);
        return { topicId, answer: String(Math.max(a, b, c) - Math.min(a, b, c)),
          textHi: `आँकड़ों ${a}, ${b}, ${c} का परास (सबसे बड़े और सबसे छोटे का अंतर) कितना है?`,
          textEn: `Range of data ${a}, ${b}, ${c}?`,
          solutionHi: `परास = ${Math.max(a, b, c)} − ${Math.min(a, b, c)} = ${Math.max(a, b, c) - Math.min(a, b, c)}।` }; },
      (r, d) => { const vals = [3, 5, 5, 7, 5, 9, 5].map((v) => v + ri(r, 0, 3) * 0);
        return { topicId, answer: "5",
          textHi: `आँकड़ों ${vals.join(", ")} का बहुलक कितना है?`,
          textEn: `Mode of data ${vals.join(", ")}?`,
          solutionHi: `5 सबसे अधिक बार आया है, बहुलक 5 है।` }; },
      (r, d) => { const a = ri(r, 5, 30 * m), b = a + ri(r, 4, 20), c = b + ri(r, 4, 20);
        return { topicId, answer: String(b),
          textHi: `आँकड़ों ${a}, ${c}, ${b} की माध्यिका कितनी है?`,
          textEn: `Median of ${a}, ${c}, ${b}?`,
          solutionHi: `क्रम में रखने पर बीच का मान ${b} है।` }; },
      (r, d) => { const total = ri(r, 30, 80 * m), part = ri(r, 8, total - 10);
        return { topicId, answer: String(total - part),
          textHi: `एक कक्षा में ${total} विद्यार्थी हैं, जिनमें ${part} लड़कियाँ हैं। लड़के कितने हैं?`,
          textEn: `Class of ${total}, ${part} girls. How many boys?`,
          solutionHi: `लड़के = ${total} − ${part} = ${total - part}।` }; },
      (r, d) => { const k = pick(r, [2, 5, 10]), h = ri(r, 3, 12 * m);
        return { topicId, answer: String(k * h),
          textHi: `चित्र-आलेख (पिक्टोग्राफ) में 1 चित्र = ${k} विद्यार्थी है। एक पंक्ति में ${h} चित्र हैं। उस पंक्ति में कितने विद्यार्थी हैं?`,
          textEn: `Pictograph: 1 picture = ${k} students, row has ${h} pictures. Students?`,
          solutionHi: `विद्यार्थी = ${h} × ${k} = ${k * h}।` }; },
      (r, d) => { const a = 4 * ri(r, 3, 12 * m), b = 4 * ri(r, 3, 12 * m), c = 4 * ri(r, 3, 12 * m), e = 4 * ri(r, 3, 12 * m);
        return { topicId, answer: String((a + b + c + e) / 4),
          textHi: `बार ग्राफ़ में चार बारों के मान ${a}, ${b}, ${c} और ${e} हैं। इनका औसत मान कितना है?`,
          textEn: `Bar values ${a}, ${b}, ${c}, ${e}. Average?`,
          solutionHi: `योग ${a + b + c + e}, औसत ${(a + b + c + e) / 4}।`,
          figure: { kind: "bar-graph", values: [a, b, c, e] } }; },
      (r, d) => { const marks = ri(r, 35, 95), total = 100;
        return { topicId, answer: String(total - marks),
          textHi: `एक विद्यार्थी को 100 में से ${marks} अंक मिले। पूरे अंक से वह कितने अंक पीछे रहा?`,
          textEn: `Scored ${marks} out of 100. Marks short of full?`,
          solutionHi: `पीछे = 100 − ${marks} = ${total - marks} अंक।` }; },
      (r, d) => { const a = ri(r, 12, 60 * m), b = ri(r, 12, 60 * m);
        return { topicId, answer: String(a + b),
          textHi: `तालिका में दो समूहों की संख्या ${a} और ${b} दी है। दोनों समूहों की कुल संख्या कितनी है?`,
          textEn: `Two groups have ${a} and ${b}. Total?`,
          solutionHi: `कुल = ${a} + ${b} = ${a + b}।` }; },
      (r, d) => { const vals = [ri(r, 6, 30), ri(r, 6, 30), ri(r, 6, 30)];
        const sorted = [...vals].sort((x, y) => x - y);
        return { topicId, ...two(d,
          `आँकड़ों ${vals.join(", ")} में सबसे बड़ा मान कितना है?`,
          `Largest value in ${vals.join(", ")}?`, String(sorted[2]),
          `सबसे छोटा मान भी बताइए।`, `Also give the smallest value.`, String(sorted[0])),
          solutionHi: `सबसे बड़ा ${sorted[2]}, सबसे छोटा ${sorted[0]}।` }; },
      (r, d) => { const per = pick(r, [5, 10, 20]), n = ri(r, 4, 15 * m);
        return { topicId, answer: String(per * n),
          textHi: `मिलान-चिह्न (टैली) तालिका में एक समूह के ${n} मिलान-चिह्न हैं और हर चिह्न ${per} को दर्शाता है। समूह का मान कितना है?`,
          textEn: `Tally: ${n} marks, each worth ${per}. Value?`,
          solutionHi: `मान = ${n} × ${per} = ${per * n}।` }; },
    ],
    angle: [
      (r, d) => { const a = pick(r, [100, 110, 120, 130, 140]);
        return { topicId, answer: String(180 - a),
          textHi: `आकृति में O वृत्त का केंद्र है तथा चाप BCD द्वारा केंद्र पर अंतरित कोण का मान आकृति में दिया गया है। BC को बिंदु P तक बढ़ाया गया है। ∠DCP का मान ज्ञात कीजिए।`,
          textEn: `In the figure, O is the centre and the angle subtended by arc BCD at the centre is marked. BC is produced to P. Find angle DCP.`,
          solutionHi: `प्रतिवर्ती कोण ${a}° है, इसलिए ∠BAD = ${a / 2}° और ∠BCD = 180° − ${a / 2}° = ${180 - a / 2}°। ∠DCP = 180° − ${180 - a / 2}° = ${180 - a}°।`,
          figure: { kind: "geometry-figure",
            geo: "O(50,54) A(50,92) B(17,62) C(38,18) D(83,62) P(88,4); circle O r34; seg A-B; seg A-D; seg B-O; seg D-O; seg B-C; seg C-D; arrow C-P; reflex angle B O D " + a + "°" } }; },
      (r, d) => {
        return { topicId, answer: "PQRS समांतर चतुर्भुज है",
          textHi: `आकृति में ABCD एक चतुर्भुज है जिसमें P, Q, R और S क्रमशः भुजाओं AB, BC, CD तथा DA के मध्यबिंदु हैं। सिद्ध कीजिए कि PQRS एक समांतर चतुर्भुज है।`,
          textEn: `In the figure, P, Q, R and S are the midpoints of sides AB, BC, CD and DA of quadrilateral ABCD. Prove that PQRS is a parallelogram.`,
          solutionHi: `मध्यबिंदु प्रमेय से PQ ∥ AC और PQ = ½AC; इसी तरह SR ∥ AC और SR = ½AC। इसलिए PQ ∥ SR और PQ = SR, अतः PQRS समांतर चतुर्भुज है।`,
          figure: { kind: "geometry-figure",
            geo: "A(14,14) B(88,14) C(72,86) D(16,86); mid P A B; mid Q B C; mid R C D; mid S D A; seg A-B; seg B-C; seg C-D; seg D-A; seg P-Q; seg Q-R; seg R-S; seg S-P" } }; },
      (r, d) => { const a = pick(r, [50, 60, 70, 80, 100, 110, 120]);
        return { topicId, answer: String(180 - a),
          textHi: `आकृति में समांतर चतुर्भुज ABCD का एक कोण आकृति में दिया गया है। उसके आसन्न कोण का मान ज्ञात कीजिए।`,
          textEn: `In the figure, one angle of parallelogram ABCD is marked. Find the adjacent angle.`,
          solutionHi: `समांतर चतुर्भुज के आसन्न कोण संपूरक होते हैं: 180° − ${a}° = ${180 - a}°।`,
          figure: { kind: "parallelogram", labels: ["A", "B", "C", "D", "", `${a}°`] } }; },
      (r, d) => { const p = pick(r, [6, 8, 10, 12]), q = pick(r, [8, 12, 16]);
        return { topicId, answer: String(p * q / 2),
          textHi: `आकृति में समचतुर्भुज के दोनों विकर्णों के नाप आकृति में दिए गए हैं। समचतुर्भुज का क्षेत्रफल ज्ञात कीजिए।`,
          textEn: `In the figure, both diagonals of the rhombus are marked. Find its area.`,
          solutionHi: `क्षेत्रफल = ½ × विकर्णों का गुणनफल = ½ × ${p} × ${q} = ${p * q / 2} वर्ग सेमी।`,
          figure: { kind: "rhombus", labels: ["A", "B", "C", "D", `${p} सेमी`, `${q} सेमी`] } }; },
      (r, d) => { const p = pick(r, [6, 10, 12]), q = pick(r, [8, 14, 16]);
        return { topicId, answer: String(p * q / 2),
          textHi: `आकृति में पतंग-आकार चतुर्भुज के विकर्णों के नाप आकृति में दिए गए हैं। उसका क्षेत्रफल ज्ञात कीजिए।`,
          textEn: `In the figure, the diagonals of the kite are marked. Find its area.`,
          solutionHi: `क्षेत्रफल = ½ × ${p} × ${q} = ${p * q / 2} वर्ग सेमी।`,
          figure: { kind: "kite", labels: ["A", "B", "C", "D", `${p} सेमी`, `${q} सेमी`] } }; },
      (r, d) => { const a = pick(r, [30, 40, 50, 60, 70, 80]);
        return { topicId, ...two(d,
          `${a}° के पूरक कोण का मान कितना है?`,
          `Complement of ${a}°?`, String(90 - a),
          `उसी कोण का संपूरक कोण भी निकालिए।`,
          `Also find its supplement.`, String(180 - a)),
          solutionHi: `पूरक = 90 − ${a} = ${90 - a}°, संपूरक = 180 − ${a} = ${180 - a}°।`,
          figure: { kind: "angle", values: [a], labels: [`${a}°`] } }; },
      (r, d) => { const a = pick(r, [35, 45, 55, 65, 75, 85, 95, 110, 125]);
        return { topicId, answer: a < 90 ? "न्यून कोण" : a === 90 ? "समकोण" : "अधिक कोण",
          textHi: `${a}° का कोण किस प्रकार का है — न्यून, समकोण या अधिक कोण?`,
          textEn: `Type of angle ${a}° — acute, right or obtuse?`,
          solutionHi: `${a}° ${a < 90 ? "90° से छोटा है, न्यून कोण" : "90° से बड़ा है, अधिक कोण"}।`,
          figure: { kind: "angle", values: [a], labels: [`${a}°`] } }; },
      (r, d) => { const a = ri(r, 25, 140);
        return { topicId, answer: String(180 - a),
          textHi: `एक सरल रेखा पर बने दो आसन्न कोणों में एक ${a}° है। दूसरा कोण कितना है?`,
          textEn: `Adjacent angles on a straight line, one is ${a}°. The other?`,
          solutionHi: `दोनों का योग 180°, दूसरा = ${180 - a}°।`,
          figure: { kind: "parallel-lines", labels: [`${a}°`] } }; },
      (r, d) => { const a = ri(r, 30, 150);
        return { topicId, answer: String(a),
          textHi: `दो प्रतिच्छेदी रेखाओं से बना एक कोण ${a}° है। उसका शीर्षाभिमुख कोण कितना होगा?`,
          textEn: `Intersecting lines make an angle of ${a}°. Vertically opposite angle?`,
          solutionHi: `शीर्षाभिमुख कोण बराबर होते हैं: ${a}°।` }; },
      (r, d) => { const a = ri(r, 20, 80), b = ri(r, 20, 150 - a);
        return { topicId, answer: String(180 - a - b),
          textHi: `त्रिभुज के दो कोण ${a}° और ${b}° हैं। तीसरा कोण निकालिए।`,
          textEn: `Triangle angles ${a}° and ${b}°. Third angle?`,
          solutionHi: `तीसरा = 180 − ${a} − ${b} = ${180 - a - b}°।`,
          figure: { kind: "triangle", labels: ["A", "B", "C", `${a}°`, `${b}°`] } }; },
      (r, d) => { const n = pick(r, [5, 6, 8, 9, 10, 12]);
        return { topicId, answer: String((n - 2) * 180),
          textHi: `${n} भुजाओं वाले बहुभुज के अंतःकोणों का योग कितना होता है?`,
          textEn: `Sum of interior angles of a ${n}-sided polygon?`,
          solutionHi: `योग = (${n} − 2) × 180° = ${(n - 2) * 180}°।` }; },
      (r, d) => { const n = pick(r, [5, 6, 8, 9, 10, 12]);
        return { topicId, answer: String(360 / n),
          textHi: `नियमित ${n}-भुज के प्रत्येक बाह्य कोण का मान कितना है?`,
          textEn: `Each exterior angle of a regular ${n}-gon?`,
          solutionHi: `बाह्य कोणों का योग 360°, प्रत्येक = 360 ÷ ${n} = ${360 / n}°।` }; },
      (r, d) => { const a = pick(r, [40, 50, 60, 70, 80]);
        return { topicId, answer: String(90 - a),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${a}° का पूरक कोण ${180 - a}° लिखा। सही पूरक कोण कितना है?`,
          textEn: `A student wrote complement of ${a}° as ${180 - a}°. Correct complement?`,
          solutionHi: `पूरक कोणों का योग 90° होता है: 90 − ${a} = ${90 - a}°। ${180 - a}° संपूरक है।` }; },
      (r, d) => { const a = ri(r, 30, 120);
        return { topicId, ...two(d,
          `समांतर रेखाओं को एक तिर्यक रेखा काटती है और एक संगत कोण ${a}° है। दूसरा संगत कोण कितना होगा?`,
          `Parallel lines cut by transversal, one corresponding angle ${a}°. The other?`,
          String(a),
          `उसका आसन्न संपूरक कोण भी निकालिए।`,
          `Also find its supplementary adjacent angle.`, String(180 - a)),
          solutionHi: `संगत कोण बराबर: ${a}°, संपूरक ${180 - a}°।`,
          figure: { kind: "parallel-lines", labels: [`${a}°`] } }; },
      (r, d) => { const a = pick(r, [30, 45, 60, 90]);
        return { topicId, answer: String(a / 2),
          textHi: `${a}° के कोण का समद्विभाजक उसे कितने-कितने डिग्री के दो कोणों में बाँटेगा?`,
          textEn: `Angle bisector splits ${a}° into two angles of how many degrees each?`,
          solutionHi: `प्रत्येक = ${a} ÷ 2 = ${a / 2}°।`,
          figure: { kind: "angle", values: [a], labels: [`${a}°`] } }; },
      (r, d) => { const a = ri(r, 35, 85);
        return { topicId, answer: String(2 * a),
          textHi: `एक त्रिभुज का एक बाह्य कोण उसके दो अंतः सम्मुख कोणों के योग के बराबर होता है। यदि दोनों अंतः कोण ${a}° और ${a}° हों तो बाह्य कोण कितना होगा?`,
          textEn: `Exterior angle with interior opposite angles ${a}° and ${a}°?`,
          solutionHi: `बाह्य कोण = ${a} + ${a} = ${2 * a}°।` }; },
      (r, d) => { const a = pick(r, [90, 180, 270, 360]);
        return { topicId, answer: String(a / 90),
          textHi: `${a}° में कितने समकोण होते हैं?`,
          textEn: `How many right angles in ${a}°?`,
          solutionHi: `${a} ÷ 90 = ${a / 90} समकोण।` }; },
    ],
    area: [
      (r, d) => { const t = pick(r, [[13, 10, 60], [17, 16, 120], [25, 14, 168], [10, 12, 48], [20, 24, 192]]);
        const pieces = pick(r, [8, 10, 12]);
        return { topicId, answer: String(pieces / 2 * t[2]),
          textHi: `आकृति में दो प्रकार के कागज़ों के ${pieces} बराबर त्रिभुजाकार टुकड़ों को सिलकर एक हाथ पंखा बनाया गया है। प्रत्येक टुकड़े की भुजाओं के नाप आकृति में दिए गए हैं। हाथ पंखे में प्रयुक्त प्रत्येक प्रकार के टुकड़ों का कुल क्षेत्रफल ज्ञात कीजिए।`,
          textEn: `In the figure, a hand fan is made by stitching ${pieces} equal triangular pieces of two types of paper. The sides of each piece are marked. Find the total area of each type of piece used.`,
          solutionHi: `एक त्रिभुज का क्षेत्रफल हीरोन सूत्र से ${t[2]} वर्ग सेमी है। हर प्रकार के ${pieces / 2} टुकड़े हैं, इसलिए प्रत्येक प्रकार का क्षेत्रफल = ${pieces / 2} × ${t[2]} = ${pieces / 2 * t[2]} वर्ग सेमी।`,
          figure: { kind: "hand-fan", values: [pieces], labels: [`${t[0]} सेमी`, `${t[1]} सेमी`] } }; },
      (r, d) => { const l = ri(r, 8, 35 * m), w = ri(r, 5, l - 2);
        return { topicId, ...two(d,
          `${l} सेमी लंबाई और ${w} सेमी चौड़ाई वाले आयत का क्षेत्रफल निकालिए।`,
          `Area of rectangle ${l} cm by ${w} cm?`, String(l * w),
          `उसका परिमाप भी निकालिए।`, `Also find its perimeter.`, String(2 * (l + w))),
          solutionHi: `क्षेत्रफल = ${l} × ${w} = ${l * w} वर्ग सेमी, परिमाप ${2 * (l + w)} सेमी।`,
          figure: { kind: "rectangle", labels: ["A", "B", "C", "D", `${l} सेमी`, `${w} सेमी`] } }; },
      (r, d) => { const s = ri(r, 5, 30 * m);
        return { topicId, answer: String(s * s),
          textHi: `${s} सेमी भुजा वाले वर्ग का क्षेत्रफल कितना है?`,
          textEn: `Area of square of side ${s} cm?`,
          solutionHi: `क्षेत्रफल = ${s} × ${s} = ${s * s} वर्ग सेमी।`,
          figure: { kind: "square", labels: ["A", "B", "C", "D", `${s} सेमी`] } }; },
      (r, d) => { const base = 2 * ri(r, 4, 20 * m), h = ri(r, 5, 25 * m);
        return { topicId, answer: String((base * h) / 2),
          textHi: `आधार ${base} सेमी और ऊँचाई ${h} सेमी वाले त्रिभुज का क्षेत्रफल निकालिए।`,
          textEn: `Area of triangle with base ${base} cm, height ${h} cm?`,
          solutionHi: `क्षेत्रफल = ½ × ${base} × ${h} = ${(base * h) / 2} वर्ग सेमी।`,
          figure: { kind: "triangle", labels: ["A", "B", "C", "", "", `${base} सेमी`] } }; },
      (r, d) => { const base = ri(r, 8, 35 * m), h = ri(r, 5, 25 * m);
        return { topicId, answer: String(base * h),
          textHi: `आधार ${base} सेमी और ऊँचाई ${h} सेमी वाले समांतर चतुर्भुज का क्षेत्रफल कितना है?`,
          textEn: `Area of parallelogram base ${base} cm, height ${h} cm?`,
          solutionHi: `क्षेत्रफल = आधार × ऊँचाई = ${base * h} वर्ग सेमी।` }; },
      (r, d) => { const a = 2 * ri(r, 4, 15 * m), b = a + 2 * ri(r, 1, 8), h = ri(r, 4, 20 * m);
        return { topicId, answer: String(((a + b) / 2) * h),
          textHi: `समलंब की समांतर भुजाएँ ${a} सेमी और ${b} सेमी हैं और उनके बीच की दूरी ${h} सेमी है। क्षेत्रफल निकालिए।`,
          textEn: `Trapezium parallel sides ${a}, ${b} cm, distance ${h} cm. Area?`,
          solutionHi: `क्षेत्रफल = ½(${a}+${b}) × ${h} = ${((a + b) / 2) * h} वर्ग सेमी।`,
          figure: { kind: "trapezium", labels: [`${a} सेमी`, `${b} सेमी`, `${h} सेमी`] } }; },
      (r, d) => { const rad = pick(r, [7, 14, 21]);
        return { topicId, ...two(d,
          `त्रिज्या ${rad} सेमी वाले वृत्त की परिधि निकालिए (π = 22/7)।`,
          `Circumference of circle radius ${rad} cm (π = 22/7)?`, String(2 * (22 / 7) * rad),
          `उसका व्यास भी बताइए।`, `Also give its diameter.`, String(2 * rad)),
          solutionHi: `परिधि = 2 × (22/7) × ${rad} = ${2 * (22 / 7) * rad} सेमी, व्यास ${2 * rad} सेमी।`,
          figure: { kind: "circle", labels: ["O", `${rad} सेमी`] } }; },
      (r, d) => { const rad = pick(r, [7, 14]);
        return { topicId, answer: String((22 / 7) * rad * rad),
          textHi: `त्रिज्या ${rad} सेमी वाले वृत्त का क्षेत्रफल निकालिए (π = 22/7)।`,
          textEn: `Area of circle radius ${rad} cm (π = 22/7)?`,
          solutionHi: `क्षेत्रफल = (22/7) × ${rad}² = ${(22 / 7) * rad * rad} वर्ग सेमी।`,
          figure: { kind: "circle", labels: ["O", `${rad} सेमी`] } }; },
      (r, d) => { const l = ri(r, 10, 40 * m), w = ri(r, 6, l - 3), rate = pick(r, [5, 10, 20]);
        return { topicId, answer: String(l * w * rate),
          textHi: `${l} मीटर लंबे और ${w} मीटर चौड़े कमरे के फर्श पर ${rate} रुपये प्रति वर्ग मीटर की दर से टाइल लगाने का खर्च कितना होगा?`,
          textEn: `Floor ${l} m by ${w} m, tiles ₹${rate} per m². Total cost?`,
          solutionHi: `क्षेत्रफल ${l * w} वर्ग मीटर, खर्च ${l * w} × ${rate} = ${l * w * rate} रुपये।` }; },
      (r, d) => { const s = ri(r, 6, 25 * m), path = ri(r, 1, 3);
        return { topicId, answer: String((s + 2 * path) * (s + 2 * path) - s * s),
          textHi: `${s} मीटर भुजा वाले वर्गाकार बगीचे के चारों ओर ${path} मीटर चौड़ा रास्ता है। रास्ते का क्षेत्रफल कितना है?`,
          textEn: `Square garden side ${s} m with ${path} m path around. Area of path?`,
          solutionHi: `बाहरी वर्ग ${(s + 2 * path) ** 2}, बगीचा ${s * s}, रास्ता ${(s + 2 * path) ** 2 - s * s} वर्ग मीटर।` }; },
      (r, d) => { const l = ri(r, 9, 35 * m), w = ri(r, 5, l - 2);
        return { topicId, answer: String(l),
          textHi: `एक आयत का क्षेत्रफल ${l * w} वर्ग सेमी और चौड़ाई ${w} सेमी है। लंबाई कितनी है?`,
          textEn: `Rectangle area ${l * w} cm², width ${w} cm. Length?`,
          solutionHi: `लंबाई = ${l * w} ÷ ${w} = ${l} सेमी।` }; },
      (r, d) => { const side = pick(r, [6, 10, 14, 20]);
        const area = Math.round((Math.sqrt(3) / 4) * side * side * 100) / 100;
        return { topicId, answer: String(area),
          textHi: `भुजा ${side} सेमी वाले समबाहु त्रिभुज का क्षेत्रफल निकालिए (√3 = 1.732)।`,
          textEn: `Area of equilateral triangle side ${side} cm (√3 = 1.732)?`,
          solutionHi: `क्षेत्रफल = (√3/4) × ${side}² ≈ ${area} वर्ग सेमी।` }; },
      (r, d) => { const a = ri(r, 6, 20 * m), b = ri(r, 5, 18 * m);
        return { topicId, answer: String(a * b),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${a} सेमी × ${b} सेमी आयत का क्षेत्रफल ${2 * (a + b)} वर्ग सेमी लिखा। सही क्षेत्रफल कितना है?`,
          textEn: `A student wrote area of ${a} by ${b} rectangle as ${2 * (a + b)} cm². Correct area?`,
          solutionHi: `क्षेत्रफल = लंबाई × चौड़ाई = ${a * b} वर्ग सेमी। ${2 * (a + b)} परिमाप है।` }; },
    ],
    integer: [
      (r, d) => { const a = ri(r, 5, 40 * m), b = ri(r, 5, 40 * m);
        return { topicId, ...two(d,
          `(-${a}) + ${b} का मान कितना है?`, `Value of (-${a}) + ${b}?`, String(b - a),
          `${a} + (-${b}) का मान भी निकालिए।`, `Also find ${a} + (-${b}).`, String(a - b)),
          solutionHi: `(-${a}) + ${b} = ${b - a}, ${a} + (-${b}) = ${a - b}।`,
          figure: { kind: "number-line", values: [-a, 0, b] } }; },
      (r, d) => { const a = ri(r, 8, 50 * m), b = ri(r, 5, 40 * m);
        return { topicId, answer: String(-a - b),
          textHi: `(-${a}) - ${b} का मान निकालिए।`,
          textEn: `Value of (-${a}) - ${b}?`,
          solutionHi: `(-${a}) - ${b} = -(${a}+${b}) = ${-a - b}।` }; },
      (r, d) => { const a = ri(r, 3, 15 * m), b = ri(r, 3, 12);
        return { topicId, answer: String(-a * b),
          textHi: `(-${a}) × ${b} का मान कितना है?`,
          textEn: `Value of (-${a}) × ${b}?`,
          solutionHi: `ऋण × धन = ऋण: -${a * b}।` }; },
      (r, d) => { const a = ri(r, 3, 15 * m), b = ri(r, 3, 12);
        return { topicId, answer: String(a * b),
          textHi: `(-${a}) × (-${b}) का मान कितना है?`,
          textEn: `Value of (-${a}) × (-${b})?`,
          solutionHi: `ऋण × ऋण = धन: ${a * b}।` }; },
      (r, d) => { const b = ri(r, 3, 12), q = ri(r, 4, 20 * m);
        return { topicId, answer: String(-q),
          textHi: `(-${b * q}) ÷ ${b} का मान कितना है?`,
          textEn: `Value of (-${b * q}) ÷ ${b}?`,
          solutionHi: `${b * q} ÷ ${b} = ${q}, चिह्न ऋण: -${q}।` }; },
      (r, d) => { const a = ri(r, 10, 60 * m), b = ri(r, 5, 40 * m);
        return { topicId, answer: String(-a + b),
          textHi: `तापमान -${a}°C था, फिर ${b}°C बढ़ गया। अब तापमान कितना है?`,
          textEn: `Temperature -${a}°C rises by ${b}°C. Now?`,
          solutionHi: `-${a} + ${b} = ${-a + b}°C।` }; },
      (r, d) => { const a = ri(r, 5, 50 * m), b = ri(r, 5, 50 * m);
        return { topicId, answer: a > b ? `-${b}` : `-${a}`,
          textHi: `-${a} और -${b} में कौन-सी संख्या बड़ी है?`,
          textEn: `Which is bigger, -${a} or -${b}?`,
          solutionHi: `संख्या रेखा पर दाईं ओर वाली बड़ी होती है: -${Math.min(a, b)}।`,
          figure: { kind: "number-line", values: [-a, -b, 0] } }; },
      (r, d) => { const a = ri(r, 6, 40 * m);
        return { topicId, ...two(d,
          `-${a} का योज्य प्रतिलोम कितना है?`,
          `Additive inverse of -${a}?`, String(a),
          `${a} का योज्य प्रतिलोम भी लिखिए।`,
          `Additive inverse of ${a}?`, String(-a)),
          solutionHi: `योज्य प्रतिलोम चिह्न बदलकर मिलता है: ${a} और -${a}।` }; },
      (r, d) => { const a = ri(r, 8, 45 * m), b = ri(r, 5, 35 * m);
        return { topicId, answer: String(a + b),
          textHi: `${a} - (-${b}) का मान कितना है?`,
          textEn: `Value of ${a} - (-${b})?`,
          solutionHi: `ऋण घटाना धन जोड़ने जैसा है: ${a} + ${b} = ${a + b}।` }; },
      (r, d) => { const a = ri(r, 4, 20 * m), b = ri(r, 3, 15), c = ri(r, 5, 30);
        return { topicId, answer: String(-a * b + c),
          textHi: `(-${a}) × ${b} + ${c} का मान निकालिए।`,
          textEn: `Value of (-${a}) × ${b} + ${c}?`,
          solutionHi: `गुणा पहले: -${a * b} + ${c} = ${-a * b + c}।` }; },
      (r, d) => { const a = ri(r, 10, 70 * m), b = ri(r, 5, 50 * m);
        return { topicId, answer: String(a - b),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${a} - ${b} का उत्तर -${Math.abs(a - b)} लिखा जबकि ${a} > ${b} है। सही उत्तर कितना है?`,
          textEn: `Correct value of ${a} - ${b}?`,
          solutionHi: `बड़ी संख्या में से छोटी घटाने पर धनात्मक उत्तर आता है: ${a - b}।` }; },
      (r, d) => { const start = -ri(r, 5, 30), step = ri(r, 3, 12);
        return { topicId, answer: String(start + step * 3),
          textHi: `पैटर्न देखिए: ${start}, ${start + step}, ${start + step * 2}, … अगली संख्या कितनी होगी?`,
          textEn: `Pattern ${start}, ${start + step}, ${start + step * 2}, … Next?`,
          solutionHi: `हर बार ${step} बढ़ रहा है, अगली संख्या ${start + step * 3}।` }; },
    ],
    rational: [
      (r, d) => { const den = pick(r, [4, 5, 6, 8, 10]), a = ri(r, 1, den - 1), b = ri(r, 1, den - 1);
        return { topicId, answer: frac(a + b, den),
          textHi: `${a}/${den} + ${b}/${den} का मान सबसे सरल रूप में निकालिए।`,
          textEn: `Value of ${a}/${den} + ${b}/${den} in simplest form?`,
          solutionHi: `हर एक: (${a}+${b})/${den} = ${frac(a + b, den)}।` }; },
      (r, d) => { const d1 = pick(r, [2, 3, 4]), a = ri(r, 1, d1 - 1), d2 = pick(r, [3, 5, 6]), b = ri(r, 1, d2 - 1);
        const l = (d1 * d2) / gcd(d1, d2);
        return { topicId, answer: frac(a * (l / d1) + b * (l / d2), l),
          textHi: `${a}/${d1} + ${b}/${d2} का मान सबसे सरल रूप में निकालिए।`,
          textEn: `Value of ${a}/${d1} + ${b}/${d2} in simplest form?`,
          solutionHi: `हर ${l} बनाकर जोड़ने पर ${frac(a * (l / d1) + b * (l / d2), l)}।` }; },
      (r, d) => { const den = pick(r, [5, 6, 8, 9, 12]), a = ri(r, 3, den - 1), b = ri(r, 1, a - 1);
        return { topicId, answer: frac(a - b, den),
          textHi: `${a}/${den} − ${b}/${den} का मान सबसे सरल रूप में निकालिए।`,
          textEn: `Value of ${a}/${den} − ${b}/${den} in simplest form?`,
          solutionHi: `(${a}−${b})/${den} = ${frac(a - b, den)}।` }; },
      (r, d) => { const d1 = pick(r, [2, 3, 4, 5]), a = ri(r, 1, d1 - 1), d2 = pick(r, [3, 4, 5, 6]), b = ri(r, 1, d2 - 1);
        return { topicId, ...two(d,
          `${a}/${d1} × ${b}/${d2} का मान सबसे सरल रूप में निकालिए।`,
          `Value of ${a}/${d1} × ${b}/${d2} in simplest form?`, frac(a * b, d1 * d2),
          `${a}/${d1} का व्युत्क्रम भी लिखिए।`,
          `Also write the reciprocal of ${a}/${d1}.`, `${d1}/${a}`),
          solutionHi: `गुणनफल ${frac(a * b, d1 * d2)}, व्युत्क्रम ${d1}/${a}।` }; },
      (r, d) => { const d1 = pick(r, [2, 3, 4]), a = ri(r, 1, d1 - 1), d2 = pick(r, [3, 4, 5]), b = ri(r, 1, d2 - 1);
        return { topicId, answer: frac(a * d2, d1 * b),
          textHi: `${a}/${d1} ÷ ${b}/${d2} का मान सबसे सरल रूप में निकालिए।`,
          textEn: `Value of ${a}/${d1} ÷ ${b}/${d2} in simplest form?`,
          solutionHi: `भाग = व्युत्क्रम से गुणा: ${a}/${d1} × ${d2}/${b} = ${frac(a * d2, d1 * b)}।` }; },
      (r, d) => { const den = pick(r, [4, 5, 6, 8]), a = ri(r, 1, den - 1), k = ri(r, 2, 6);
        return { topicId, answer: frac(a, den),
          textHi: `परिमेय संख्या ${a * k}/${den * k} का मानक रूप क्या है?`,
          textEn: `Standard form of ${a * k}/${den * k}?`,
          solutionHi: `अंश और हर का HCF ${k} है, मानक रूप ${frac(a, den)}।` }; },
      (r, d) => { const den = pick(r, [3, 4, 5, 6, 8]), a = ri(r, 1, den - 1);
        return { topicId, ...two(d,
          `-${a}/${den} का योज्य प्रतिलोम कितना है?`,
          `Additive inverse of -${a}/${den}?`, `${a}/${den}`,
          `उसी संख्या का गुणन प्रतिलोम भी लिखिए।`,
          `Also write its multiplicative inverse.`, `-${den}/${a}`),
          solutionHi: `योज्य प्रतिलोम ${a}/${den}, गुणन प्रतिलोम -${den}/${a}।` }; },
      (r, d) => { const den = pick(r, [5, 6, 8, 10]), a = ri(r, 1, den - 2), b = a + 1;
        return { topicId, answer: `${b}/${den}`,
          textHi: `${a}/${den} और ${b}/${den} में कौन-सी परिमेय संख्या बड़ी है?`,
          textEn: `Which is bigger, ${a}/${den} or ${b}/${den}?`,
          solutionHi: `हर एक है, अंश बड़ा तो संख्या बड़ी: ${b}/${den}।` }; },
      (r, d) => { const den = pick(r, [4, 5, 8, 10]), a = ri(r, 1, den - 1);
        return { topicId, answer: String(Math.round((a / den) * 1000) / 1000),
          textHi: `परिमेय संख्या ${a}/${den} को दशमलव रूप में लिखिए।`,
          textEn: `Write ${a}/${den} in decimal form.`,
          solutionHi: `${a} ÷ ${den} = ${Math.round((a / den) * 1000) / 1000}।` }; },
      (r, d) => { const den = pick(r, [3, 4, 6]), a = ri(r, 1, den - 1), b = ri(r, 1, den - 1);
        return { topicId, answer: frac(a * b, den * den),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${a}/${den} × ${b}/${den} = ${a * b}/${den} लिखा। सही गुणनफल कितना है?`,
          textEn: `Correct product of ${a}/${den} × ${b}/${den}?`,
          solutionHi: `हर का भी गुणा होता है: ${a * b}/${den * den} = ${frac(a * b, den * den)}।` }; },
      (r, d) => { const a = ri(r, 2, 9), b = ri(r, 3, 12);
        return { topicId, answer: frac(a, b),
          textHi: `कथन की जाँच कीजिए: "हर परिमेय संख्या को p/q के रूप में लिखा जा सकता है जहाँ q ≠ 0।" संख्या ${a}/${b} का सबसे सरल रूप लिखिए।`,
          textEn: `Simplest form of ${a}/${b}?`,
          solutionHi: `HCF से भाग देने पर ${frac(a, b)}।` }; },
      (r, d) => { const den = pick(r, [6, 8, 9, 12]), a = ri(r, 2, den - 2);
        return { topicId, answer: `${a + 1}/${den}`,
          textHi: `${a}/${den} और ${a + 2}/${den} के बीच की एक परिमेय संख्या लिखिए जिसका हर ${den} ही हो।`,
          textEn: `A rational number between ${a}/${den} and ${a + 2}/${den} with denominator ${den}?`,
          solutionHi: `बीच की संख्या ${a + 1}/${den} है।` }; },
    ],
    algebra: [
      (r, d) => { const a = ri(r, 2, 9), b = ri(r, 3, 15 * m), x = ri(r, 2, 10);
        return { topicId, answer: String(a * x + b),
          textHi: `x = ${x} हो तो ${a}x + ${b} का मान कितना होगा?`,
          textEn: `Value of ${a}x + ${b} when x = ${x}?`,
          solutionHi: `${a} × ${x} + ${b} = ${a * x + b}।` }; },
      (r, d) => { const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 3, 20 * m);
        return { topicId, answer: `${a + b}x + ${c}`,
          textHi: `${a}x + ${b}x + ${c} को सरल कीजिए।`,
          textEn: `Simplify ${a}x + ${b}x + ${c}.`,
          solutionHi: `सजातीय पद जोड़ें: (${a}+${b})x + ${c} = ${a + b}x + ${c}।` }; },
      (r, d) => { const a = ri(r, 3, 12), b = ri(r, 2, a - 1), c = ri(r, 3, 25 * m);
        return { topicId, answer: `${a - b}x + ${c}`,
          textHi: `${a}x − ${b}x + ${c} को सरल कीजिए।`,
          textEn: `Simplify ${a}x − ${b}x + ${c}.`,
          solutionHi: `(${a}−${b})x + ${c} = ${a - b}x + ${c}।` }; },
      (r, d) => { const a = ri(r, 2, 9), b = ri(r, 3, 15);
        return { topicId, ...two(d,
          `${a}(x + ${b}) का विस्तार कीजिए।`,
          `Expand ${a}(x + ${b}).`, `${a}x + ${a * b}`,
          `x = 1 पर इसका मान भी निकालिए।`,
          `Also find its value at x = 1.`, String(a + a * b)),
          solutionHi: `विस्तार ${a}x + ${a * b}, x = 1 पर मान ${a + a * b}।` }; },
      (r, d) => { const a = ri(r, 2, 8), b = ri(r, 2, 8);
        return { topicId, answer: `x² + ${a + b}x + ${a * b}`,
          textHi: `(x + ${a})(x + ${b}) का विस्तार कीजिए।`,
          textEn: `Expand (x + ${a})(x + ${b}).`,
          solutionHi: `x² + (${a}+${b})x + ${a}×${b} = x² + ${a + b}x + ${a * b}।` }; },
      (r, d) => { const a = ri(r, 2, 12);
        return { topicId, answer: `x² + ${2 * a}x + ${a * a}`,
          textHi: `(x + ${a})² का विस्तार कीजिए।`,
          textEn: `Expand (x + ${a})².`,
          solutionHi: `(x+${a})² = x² + 2×${a}x + ${a}² = x² + ${2 * a}x + ${a * a}।` }; },
      (r, d) => { const a = ri(r, 2, 12);
        return { topicId, answer: `x² − ${a * a}`,
          textHi: `(x + ${a})(x − ${a}) का मान सरल रूप में लिखिए।`,
          textEn: `Simplify (x + ${a})(x − ${a}).`,
          solutionHi: `a² − b² सर्वसमिका से x² − ${a * a}।` }; },
      (r, d) => { const a = ri(r, 3, 15), b = ri(r, 2, 12), x = ri(r, 2, 8);
        return { topicId, answer: String(a * x * x + b * x),
          textHi: `x = ${x} हो तो ${a}x² + ${b}x का मान कितना होगा?`,
          textEn: `Value of ${a}x² + ${b}x when x = ${x}?`,
          solutionHi: `${a} × ${x * x} + ${b} × ${x} = ${a * x * x + b * x}।` }; },
      (r, d) => { const a = ri(r, 2, 9), b = ri(r, 3, 15);
        return { topicId, answer: String(a),
          textHi: `व्यंजक ${a}x² + ${b}x + ${ri(r, 1, 20)} में x² का गुणांक कितना है?`,
          textEn: `Coefficient of x² in ${a}x² + ${b}x + c?`,
          solutionHi: `x² के साथ गुणा होने वाली संख्या ${a} है।` }; },
      (r, d) => { const a = ri(r, 3, 12), b = ri(r, 2, 10);
        return { topicId, answer: `${a + b}x`,
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${a}x + ${b}x = ${a * b}x² लिखा। सही योग क्या है?`,
          textEn: `Correct sum of ${a}x + ${b}x?`,
          solutionHi: `सजातीय पद जुड़ते हैं: (${a}+${b})x = ${a + b}x। घात नहीं बढ़ती।` }; },
      (r, d) => { const n = ri(r, 3, 20 * m);
        return { topicId, answer: `${2 * n + 1}`,
          textHi: `किसी संख्या x का दोगुना करके 1 जोड़ने पर व्यंजक 2x + 1 बनता है। x = ${n} हो तो मान कितना होगा?`,
          textEn: `Value of 2x + 1 when x = ${n}?`,
          solutionHi: `2 × ${n} + 1 = ${2 * n + 1}।` }; },
      (r, d) => { const a = ri(r, 2, 10), b = ri(r, 3, 15), c = ri(r, 2, 10), e = ri(r, 3, 15);
        return { topicId, answer: `${a + c}x + ${b + e}`,
          textHi: `(${a}x + ${b}) + (${c}x + ${e}) को सरल कीजिए।`,
          textEn: `Simplify (${a}x + ${b}) + (${c}x + ${e}).`,
          solutionHi: `x वाले पद और अचर पद अलग-अलग जोड़ें: ${a + c}x + ${b + e}।` }; },
    ],
    equation: [
      (r, d) => { const x = ri(r, 3, 30 * m), a = ri(r, 5, 40 * m);
        return { topicId, answer: String(x),
          textHi: `समीकरण x + ${a} = ${x + a} को हल कीजिए।`,
          textEn: `Solve x + ${a} = ${x + a}.`,
          solutionHi: `दोनों ओर से ${a} घटाएँ: x = ${x}।` }; },
      (r, d) => { const x = ri(r, 3, 25 * m), a = ri(r, 2, 12);
        return { topicId, ...two(d,
          `समीकरण ${a}x = ${a * x} को हल कीजिए।`,
          `Solve ${a}x = ${a * x}.`, String(x),
          `हल की जाँच के लिए ${a}x का मान भी लिखिए।`,
          `Check: value of ${a}x at the solution?`, String(a * x)),
          solutionHi: `x = ${a * x} ÷ ${a} = ${x}, जाँच ${a} × ${x} = ${a * x}।` }; },
      (r, d) => { const x = ri(r, 2, 20 * m), a = ri(r, 2, 9), b = ri(r, 3, 30 * m);
        return { topicId, answer: String(x),
          textHi: `समीकरण ${a}x + ${b} = ${a * x + b} को हल कीजिए।`,
          textEn: `Solve ${a}x + ${b} = ${a * x + b}.`,
          solutionHi: `${a}x = ${a * x}, इसलिए x = ${x}।` }; },
      (r, d) => { const x = ri(r, 5, 40 * m), a = ri(r, 3, 25 * m);
        return { topicId, answer: String(x),
          textHi: `समीकरण x − ${a} = ${x - a} को हल कीजिए।`,
          textEn: `Solve x − ${a} = ${x - a}.`,
          solutionHi: `दोनों ओर ${a} जोड़ें: x = ${x}।` }; },
      (r, d) => { const x = ri(r, 4, 30 * m), a = ri(r, 2, 9), b = ri(r, 2, 20 * m);
        return { topicId, answer: String(x),
          textHi: `समीकरण ${a}(x + ${b}) = ${a * (x + b)} को हल कीजिए।`,
          textEn: `Solve ${a}(x + ${b}) = ${a * (x + b)}.`,
          solutionHi: `x + ${b} = ${x + b}, इसलिए x = ${x}।` }; },
      (r, d) => { const x = ri(r, 6, 35 * m), a = ri(r, 2, 8);
        return { topicId, answer: String(x),
          textHi: `एक संख्या का ${a} गुना ${a * x} है। वह संख्या कितनी है?`,
          textEn: `${a} times a number is ${a * x}. The number?`,
          solutionHi: `संख्या = ${a * x} ÷ ${a} = ${x}।` }; },
      (r, d) => { const x = ri(r, 8, 40 * m), diff = ri(r, 3, 20);
        return { topicId, answer: `${x}, ${x + diff}`,
          textHi: `दो संख्याओं का योग ${2 * x + diff} है और अंतर ${diff} है। दोनों संख्याएँ निकालिए।`,
          textEn: `Two numbers sum to ${2 * x + diff}, difference ${diff}. Find both.`,
          solutionHi: `छोटी संख्या (${2 * x + diff} − ${diff}) ÷ 2 = ${x}, बड़ी ${x + diff}।` }; },
      (r, d) => { const age = ri(r, 8, 25), k = pick(r, [2, 3]);
        return { topicId, answer: String(age),
          textHi: `पिता की आयु पुत्र की आयु की ${k} गुनी है और दोनों की आयु का योग ${age * (k + 1)} वर्ष है। पुत्र की आयु कितनी है?`,
          textEn: `Father is ${k} times son's age, sum ${age * (k + 1)}. Son's age?`,
          solutionHi: `पुत्र x, पिता ${k}x, योग ${k + 1}x = ${age * (k + 1)}, x = ${age} वर्ष।` }; },
      (r, d) => { const x = ri(r, 3, 25 * m), a = ri(r, 2, 10), b = ri(r, 2, 9);
        return { topicId, answer: String(x),
          textHi: `समीकरण ${a}x + ${b * x} = ${(a + b) * x} को हल कीजिए।`,
          textEn: `Solve ${a}x + ${b * x} = ${(a + b) * x}.`,
          solutionHi: `${a + b}x = ${(a + b) * x}, x = ${x}।` }; },
      (r, d) => { const x = ri(r, 4, 30 * m), a = ri(r, 3, 20 * m);
        return { topicId, answer: String(x),
          textHi: `गलती पकड़िए: समीकरण x + ${a} = ${x + a} का हल एक विद्यार्थी ने ${x + 2 * a} लिखा। सही हल कितना है?`,
          textEn: `Correct solution of x + ${a} = ${x + a}?`,
          solutionHi: `${a} दूसरी ओर जाने पर घटता है: x = ${x + a} − ${a} = ${x}।` }; },
      (r, d) => { const x = 2 * ri(r, 3, 20 * m);
        return { topicId, ...two(d,
          `समीकरण x/2 = ${x / 2} को हल कीजिए।`,
          `Solve x/2 = ${x / 2}.`, String(x),
          `x का आधा मान भी लिखिए।`, `Half of x?`, String(x / 2)),
          solutionHi: `x = ${x / 2} × 2 = ${x}, आधा ${x / 2}।` }; },
      (r, d) => { const per = ri(r, 15, 80 * m), n = ri(r, 4, 15);
        return { topicId, answer: String(n),
          textHi: `एक किताब ${per} रुपये की है। कुल ${per * n} रुपये में कितनी किताबें आएँगी?`,
          textEn: `Book costs ₹${per}. Books for ₹${per * n}?`,
          solutionHi: `किताबें = ${per * n} ÷ ${per} = ${n}।` }; },
    ],
    ratio: [
      (r, d) => { const o = pick(r, [[2, 3], [3, 4], [4, 5], [3, 5], [5, 6]]), k = ri(r, 3, 15 * m);
        return { topicId, answer: `${o[0]}:${o[1]}`,
          textHi: `${o[0] * k} और ${o[1] * k} का अनुपात सबसे सरल रूप में लिखिए।`,
          textEn: `Ratio ${o[0] * k} : ${o[1] * k} in simplest form?`,
          solutionHi: `दोनों को ${k} से भाग देने पर ${o[0]}:${o[1]}।` }; },
      (r, d) => { const o = pick(r, [[2, 3], [3, 5], [4, 7], [5, 8]]), k = ri(r, 4, 20 * m);
        const total = (o[0] + o[1]) * k;
        return { topicId, answer: `${o[0] * k}, ${o[1] * k}`,
          textHi: `${total} रुपये को ${o[0]}:${o[1]} के अनुपात में बाँटिए। दोनों हिस्से कितने-कितने होंगे?`,
          textEn: `Divide ₹${total} in ratio ${o[0]}:${o[1]}. Both parts?`,
          solutionHi: `कुल भाग ${o[0] + o[1]}, एक भाग ${k} रुपये, हिस्से ${o[0] * k} और ${o[1] * k} रुपये।` }; },
      (r, d) => { const n = ri(r, 4, 15), per = ri(r, 20, 90 * m);
        return { topicId, ...two(d,
          `${n} किताबों का दाम ${n * per} रुपये है। एक किताब का दाम कितना है?`,
          `${n} books cost ₹${n * per}. Price of one?`, String(per),
          `${n + 5} किताबों का दाम भी निकालिए।`,
          `Cost of ${n + 5} books?`, String(per * (n + 5))),
          solutionHi: `एक किताब ${per} रुपये, ${n + 5} किताबें ${per * (n + 5)} रुपये।` }; },
      (r, d) => { const workers = ri(r, 4, 15), days = ri(r, 6, 30 * m);
        const total = workers * days, w2 = workers * 2;
        return { topicId, answer: String(total / w2),
          textHi: `${workers} मजदूर एक काम ${days} दिन में पूरा करते हैं। ${w2} मजदूर वही काम कितने दिन में करेंगे?`,
          textEn: `${workers} workers finish in ${days} days. Days for ${w2} workers?`,
          solutionHi: `कुल मजदूर-दिन ${total}, ${w2} मजदूरों को ${total / w2} दिन लगेंगे।` }; },
      (r, d) => { const a = ri(r, 3, 12), b = ri(r, 3, 12), k = ri(r, 4, 15 * m);
        return { topicId, answer: String(b * k),
          textHi: `दो संख्याओं का अनुपात ${a}:${b} है और पहली संख्या ${a * k} है। दूसरी संख्या कितनी है?`,
          textEn: `Ratio ${a}:${b}, first number ${a * k}. Second number?`,
          solutionHi: `एक भाग ${k}, दूसरी संख्या ${b} × ${k} = ${b * k}।` }; },
      (r, d) => { const speed = pick(r, [30, 40, 50, 60]), hrs = ri(r, 2, 9);
        return { topicId, answer: String(speed * hrs),
          textHi: `एक गाड़ी ${speed} किमी प्रति घंटे की चाल से चलती है। ${hrs} घंटे में वह कितनी दूरी तय करेगी?`,
          textEn: `Vehicle at ${speed} km/h for ${hrs} hours. Distance?`,
          solutionHi: `दूरी = चाल × समय = ${speed} × ${hrs} = ${speed * hrs} किमी।` }; },
      (r, d) => { const dist = pick(r, [120, 180, 240, 300]), hrs = pick(r, [3, 4, 5, 6]);
        return { topicId, answer: String(dist / hrs),
          textHi: `एक गाड़ी ${dist} किमी दूरी ${hrs} घंटे में तय करती है। उसकी चाल कितनी है?`,
          textEn: `${dist} km in ${hrs} hours. Speed?`,
          solutionHi: `चाल = ${dist} ÷ ${hrs} = ${dist / hrs} किमी प्रति घंटा।` }; },
      (r, d) => { const o = pick(r, [[3, 4], [5, 7], [2, 5], [4, 9]]), k = ri(r, 3, 12 * m);
        return { topicId, answer: String(o[0] * k),
          textHi: `एक कक्षा में लड़के और लड़कियों का अनुपात ${o[0]}:${o[1]} है। लड़कियाँ ${o[1] * k} हैं तो लड़के कितने हैं?`,
          textEn: `Boys:girls = ${o[0]}:${o[1]}, girls ${o[1] * k}. Boys?`,
          solutionHi: `एक भाग ${k}, लड़के ${o[0]} × ${k} = ${o[0] * k}।` }; },
      (r, d) => { const a = ri(r, 4, 20 * m), b = ri(r, 4, 20 * m);
        const g = gcd(a, b);
        return { topicId, answer: `${a / g}:${b / g}`,
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${a} और ${b} का अनुपात ${b}:${a} लिखा। सही अनुपात सबसे सरल रूप में क्या है?`,
          textEn: `Correct simplest ratio of ${a} to ${b}?`,
          solutionHi: `क्रम वही रहे जो पूछा गया: ${a}:${b} = ${a / g}:${b / g}।` }; },
      (r, d) => { const mapCm = ri(r, 2, 12), scaleKm = pick(r, [5, 10, 20]);
        return { topicId, answer: String(mapCm * scaleKm),
          textHi: `मानचित्र में 1 सेमी = ${scaleKm} किमी है। मानचित्र पर दो स्थानों की दूरी ${mapCm} सेमी है। असली दूरी कितनी है?`,
          textEn: `Map scale 1 cm = ${scaleKm} km, map distance ${mapCm} cm. Actual distance?`,
          solutionHi: `असली दूरी = ${mapCm} × ${scaleKm} = ${mapCm * scaleKm} किमी।` }; },
      (r, d) => { const a = ri(r, 5, 25 * m), b = ri(r, 5, 25 * m);
        return { topicId, ...two(d,
          `दो संख्याएँ ${a} और ${b} हैं। उनका योग कितना है?`,
          `Sum of ${a} and ${b}?`, String(a + b),
          `उनका अनुपात सबसे सरल रूप में भी लिखिए।`,
          `Their ratio in simplest form?`, `${a / gcd(a, b)}:${b / gcd(a, b)}`),
          solutionHi: `योग ${a + b}, अनुपात ${a / gcd(a, b)}:${b / gcd(a, b)}।` }; },
      (r, d) => { const perDay = ri(r, 20, 90 * m), days = ri(r, 5, 20);
        return { topicId, answer: String(perDay * days),
          textHi: `एक मजदूर की रोज़ की मजदूरी ${perDay} रुपये है। ${days} दिन की मजदूरी कितनी होगी?`,
          textEn: `Daily wage ₹${perDay}. Wage for ${days} days?`,
          solutionHi: `मजदूरी = ${perDay} × ${days} = ${perDay * days} रुपये।` }; },
    ],
    percent: [
      (r, d) => { const p = pick(r, [10, 20, 25, 40, 50, 75]), whole = 20 * ri(r, 3, 25 * m);
        return { topicId, ...two(d,
          `${whole} का ${p}% कितना होगा?`, `${p}% of ${whole}?`,
          String((whole * p) / 100),
          `शेष कितना बचेगा, यह भी निकालिए।`, `Also find the remainder.`,
          String(whole - (whole * p) / 100)),
          solutionHi: `${whole} × ${p}/100 = ${(whole * p) / 100}, शेष ${whole - (whole * p) / 100}।` }; },
      (r, d) => { const cp = 100 * ri(r, 2, 20 * m), p = pick(r, [10, 20, 25, 50]);
        const sp = cp + (cp * p) / 100;
        return { topicId, answer: String(sp),
          textHi: `एक वस्तु ${cp} रुपये में खरीदी गई और ${p}% लाभ पर बेची गई। विक्रय मूल्य कितना है?`,
          textEn: `Bought for ₹${cp}, sold at ${p}% profit. Selling price?`,
          solutionHi: `लाभ ${(cp * p) / 100} रुपये, विक्रय मूल्य ${sp} रुपये।` }; },
      (r, d) => { const cp = 100 * ri(r, 2, 20 * m), p = pick(r, [10, 20, 25, 40]);
        const sp = cp - (cp * p) / 100;
        return { topicId, answer: String(sp),
          textHi: `एक वस्तु ${cp} रुपये में खरीदी गई और ${p}% हानि पर बेची गई। विक्रय मूल्य कितना है?`,
          textEn: `Bought for ₹${cp}, sold at ${p}% loss. Selling price?`,
          solutionHi: `हानि ${(cp * p) / 100} रुपये, विक्रय मूल्य ${sp} रुपये।` }; },
      (r, d) => { const cp = 100 * ri(r, 2, 15 * m), profit = pick(r, [50, 100, 150, 200, 250]);
        return { topicId, answer: String((profit / cp) * 100),
          textHi: `एक वस्तु ${cp} रुपये में खरीदकर ${cp + profit} रुपये में बेची गई। लाभ प्रतिशत कितना है?`,
          textEn: `Bought ₹${cp}, sold ₹${cp + profit}. Profit percent?`,
          solutionHi: `लाभ ${profit} रुपये, प्रतिशत = ${profit}/${cp} × 100 = ${(profit / cp) * 100}%।` }; },
      (r, d) => { const marked = 100 * ri(r, 3, 25 * m), p = pick(r, [10, 20, 25, 30, 40]);
        return { topicId, answer: String(marked - (marked * p) / 100),
          textHi: `एक वस्तु का अंकित मूल्य ${marked} रुपये है, उस पर ${p}% छूट है। ग्राहक को कितने रुपये देने होंगे?`,
          textEn: `Marked price ₹${marked}, ${p}% discount. Price to pay?`,
          solutionHi: `छूट ${(marked * p) / 100} रुपये, देय मूल्य ${marked - (marked * p) / 100} रुपये।` }; },
      (r, d) => { const total = 50 * ri(r, 4, 20 * m), p = pick(r, [20, 30, 40, 60, 80]);
        return { topicId, answer: String((total * p) / 100),
          textHi: `एक कक्षा में ${total} विद्यार्थी हैं, जिनमें ${p}% लड़कियाँ हैं। लड़कियाँ कितनी हैं?`,
          textEn: `Class of ${total}, ${p}% girls. How many girls?`,
          solutionHi: `लड़कियाँ = ${total} × ${p}/100 = ${(total * p) / 100}।` }; },
      (r, d) => { const part = pick(r, [15, 25, 35, 45, 60, 75]);
        return { topicId, answer: String(part),
          textHi: `100 में से ${part} अंक मिले। अंक प्रतिशत कितना है?`,
          textEn: `${part} marks out of 100. Percentage?`,
          solutionHi: `प्रतिशत = ${part}/100 × 100 = ${part}%।` }; },
      (r, d) => { const old = 100 * ri(r, 2, 15 * m), p = pick(r, [10, 20, 25, 50]);
        return { topicId, answer: String(old + (old * p) / 100),
          textHi: `एक शहर की जनसंख्या ${old} थी, एक वर्ष में ${p}% बढ़ गई। अब जनसंख्या कितनी है?`,
          textEn: `Population ${old} increases by ${p}%. New population?`,
          solutionHi: `वृद्धि ${(old * p) / 100}, नई जनसंख्या ${old + (old * p) / 100}।` }; },
      (r, d) => { const fracN = pick(r, [[1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [1, 10, 10]]);
        return { topicId, answer: String(fracN[2]),
          textHi: `भिन्न ${fracN[0]}/${fracN[1]} को प्रतिशत में बदलिए।`,
          textEn: `Convert ${fracN[0]}/${fracN[1]} to percent.`,
          solutionHi: `${fracN[0]}/${fracN[1]} × 100 = ${fracN[2]}%।` }; },
      (r, d) => { const cp = 100 * ri(r, 3, 20 * m), p = pick(r, [10, 20, 25]);
        return { topicId, answer: String((cp * p) / 100),
          textHi: `गलती पकड़िए: ${cp} रुपये की वस्तु पर ${p}% लाभ का अर्थ एक विद्यार्थी ने ${p} रुपये लाभ समझा। सही लाभ कितने रुपये है?`,
          textEn: `${p}% profit on ₹${cp} means how many rupees profit?`,
          solutionHi: `लाभ = ${cp} × ${p}/100 = ${(cp * p) / 100} रुपये, केवल ${p} रुपये नहीं।` }; },
      (r, d) => { const whole = 20 * ri(r, 5, 30 * m), part = (whole / 20) * ri(r, 1, 19);
        return { topicId, answer: String((part / whole) * 100),
          textHi: `${whole} का कितने प्रतिशत ${part} है?`,
          textEn: `What percent of ${whole} is ${part}?`,
          solutionHi: `${part}/${whole} × 100 = ${(part / whole) * 100}%।` }; },
      (r, d) => { const salary = 1000 * ri(r, 5, 40 * m), p = pick(r, [10, 20, 25, 30]);
        return { topicId, ...two(d,
          `मासिक वेतन ${salary} रुपये है, उसमें ${p}% वृद्धि हुई। वृद्धि कितने रुपये की है?`,
          `Salary ₹${salary} increases by ${p}%. Increase in rupees?`,
          String((salary * p) / 100),
          `नया वेतन भी निकालिए।`, `Also find the new salary.`,
          String(salary + (salary * p) / 100)),
          solutionHi: `वृद्धि ${(salary * p) / 100} रुपये, नया वेतन ${salary + (salary * p) / 100} रुपये।` }; },
    ],
    interest: [
      (r, d) => { const p = 1000 * ri(r, 1, 20 * m), rate = pick(r, [5, 8, 10, 12]), t = ri(r, 1, 5);
        const si = (p * rate * t) / 100;
        return { topicId, ...two(d,
          `${p} रुपये पर ${rate}% वार्षिक दर से ${t} वर्ष का साधारण ब्याज कितना होगा?`,
          `Simple interest on ₹${p} at ${rate}% for ${t} years?`, String(si),
          `मिश्रधन भी निकालिए।`, `Also find the amount.`, String(p + si)),
          solutionHi: `ब्याज = ${p}×${rate}×${t}/100 = ${si} रुपये, मिश्रधन ${p + si} रुपये।` }; },
      (r, d) => { const p = 1000 * ri(r, 1, 15 * m), rate = pick(r, [5, 10, 20]), t = ri(r, 1, 4);
        const amount = Math.round(p * Math.pow(1 + rate / 100, t));
        return { topicId, answer: String(amount),
          textHi: `${p} रुपये पर ${rate}% वार्षिक चक्रवृद्धि ब्याज से ${t} वर्ष बाद मिश्रधन कितना होगा?`,
          textEn: `Amount on ₹${p} at ${rate}% compound interest for ${t} years?`,
          solutionHi: `मिश्रधन = ${p} × (1 + ${rate}/100)^${t} = ${amount} रुपये।` }; },
      (r, d) => { const p = 1000 * ri(r, 1, 20 * m), rate = pick(r, [5, 8, 10, 15]);
        return { topicId, answer: String((p * rate) / 100),
          textHi: `${p} रुपये पर ${rate}% वार्षिक दर से एक वर्ष का साधारण ब्याज कितना है?`,
          textEn: `One year simple interest on ₹${p} at ${rate}%?`,
          solutionHi: `ब्याज = ${p} × ${rate}/100 = ${(p * rate) / 100} रुपये।` }; },
      (r, d) => { const si = 100 * ri(r, 2, 30 * m), rate = pick(r, [5, 10, 20]), t = ri(r, 1, 5);
        const p = (si * 100) / (rate * t);
        return { topicId, answer: String(p),
          textHi: `किस मूलधन पर ${rate}% वार्षिक दर से ${t} वर्ष में साधारण ब्याज ${si} रुपये होगा?`,
          textEn: `Principal for SI ₹${si} at ${rate}% in ${t} years?`,
          solutionHi: `मूलधन = ${si}×100/(${rate}×${t}) = ${p} रुपये।` }; },
      (r, d) => { const p = 1000 * ri(r, 1, 15 * m), t = ri(r, 1, 5), rate = pick(r, [4, 5, 8, 10, 12]);
        const si = (p * rate * t) / 100;
        return { topicId, answer: String(rate),
          textHi: `${p} रुपये पर ${t} वर्ष में साधारण ब्याज ${si} रुपये मिला। ब्याज की वार्षिक दर कितनी है?`,
          textEn: `SI ₹${si} on ₹${p} in ${t} years. Rate percent?`,
          solutionHi: `दर = ${si}×100/(${p}×${t}) = ${rate}%।` }; },
      (r, d) => { const p = 1000 * ri(r, 1, 15 * m), rate = pick(r, [5, 10, 20]), t = ri(r, 2, 6);
        const si = (p * rate * t) / 100;
        return { topicId, answer: String(t),
          textHi: `${p} रुपये पर ${rate}% वार्षिक दर से साधारण ब्याज ${si} रुपये कितने वर्ष में होगा?`,
          textEn: `Time for SI ₹${si} on ₹${p} at ${rate}%?`,
          solutionHi: `समय = ${si}×100/(${p}×${rate}) = ${t} वर्ष।` }; },
      (r, d) => { const p = 1000 * ri(r, 1, 10 * m), rate = pick(r, [10, 20]);
        const ci = Math.round(p * Math.pow(1 + rate / 100, 2)) - p;
        const si = (p * rate * 2) / 100;
        return { topicId, answer: String(ci - si),
          textHi: `${p} रुपये पर ${rate}% वार्षिक दर से 2 वर्ष के चक्रवृद्धि और साधारण ब्याज का अंतर कितना है?`,
          textEn: `Difference between CI and SI on ₹${p} at ${rate}% for 2 years?`,
          solutionHi: `चक्रवृद्धि ब्याज ${ci}, साधारण ${si}, अंतर ${ci - si} रुपये।` }; },
      (r, d) => { const p = 500 * ri(r, 2, 30 * m), rate = pick(r, [6, 8, 10, 12]), t = ri(r, 1, 4);
        return { topicId, answer: String(p + (p * rate * t) / 100),
          textHi: `${p} रुपये ${rate}% वार्षिक साधारण ब्याज पर ${t} वर्ष के लिए जमा किए गए। अवधि के अंत में कुल कितने रुपये मिलेंगे?`,
          textEn: `₹${p} at ${rate}% SI for ${t} years. Total received?`,
          solutionHi: `ब्याज ${(p * rate * t) / 100} रुपये, कुल ${p + (p * rate * t) / 100} रुपये।` }; },
      (r, d) => { const p = 1000 * ri(r, 2, 20 * m), rate = pick(r, [5, 10]);
        return { topicId, answer: String((p * rate * 2) / 100),
          textHi: `गलती पकड़िए: ${p} रुपये पर ${rate}% दर से 2 वर्ष का साधारण ब्याज एक विद्यार्थी ने केवल एक वर्ष का ब्याज लिख दिया। सही ब्याज कितना है?`,
          textEn: `Correct SI on ₹${p} at ${rate}% for 2 years?`,
          solutionHi: `ब्याज = ${p}×${rate}×2/100 = ${(p * rate * 2) / 100} रुपये।` }; },
      (r, d) => { const p = 1000 * ri(r, 1, 12 * m), rate = pick(r, [5, 10, 20]);
        const amount = Math.round(p * (1 + rate / 100));
        return { topicId, ...two(d,
          `${p} रुपये पर ${rate}% वार्षिक चक्रवृद्धि ब्याज से एक वर्ष बाद मिश्रधन कितना होगा?`,
          `Amount on ₹${p} at ${rate}% CI after 1 year?`, String(amount),
          `ब्याज कितना मिला, यह भी निकालिए।`,
          `Interest earned?`, String(amount - p)),
          solutionHi: `मिश्रधन ${amount} रुपये, ब्याज ${amount - p} रुपये।` }; },
      (r, d) => { const p = 100 * ri(r, 5, 50 * m), rate = pick(r, [8, 10, 12, 15]), t = ri(r, 1, 3);
        return { topicId, answer: String((p * rate * t) / 100),
          textHi: `एक किसान ने ${p} रुपये ${rate}% वार्षिक साधारण ब्याज पर ${t} वर्ष के लिए उधार लिए। उसे कुल कितना ब्याज देना होगा?`,
          textEn: `Farmer borrows ₹${p} at ${rate}% SI for ${t} years. Interest?`,
          solutionHi: `ब्याज = ${p}×${rate}×${t}/100 = ${(p * rate * t) / 100} रुपये।` }; },
      (r, d) => { const p = 1000 * ri(r, 1, 20 * m), rate = pick(r, [5, 10, 20]);
        return { topicId, answer: String(100 / rate),
          textHi: `${rate}% वार्षिक साधारण ब्याज की दर से कोई धन कितने वर्ष में दोगुना हो जाएगा?`,
          textEn: `Time to double money at ${rate}% simple interest?`,
          solutionHi: `ब्याज मूलधन के बराबर चाहिए: समय = 100/${rate} = ${100 / rate} वर्ष।` }; },
    ],
    triangle: [
      (r, d) => { const a = ri(r, 5, 14 * m), b = ri(r, 4, 2 * a - 2);
        return { topicId, answer: String(2 * a + b),
          textHi: `आकृति में समद्विबाहु त्रिभुज ABC की बराबर भुजाओं और आधार के नाप आकृति में दिए गए हैं। त्रिभुज का परिमाप ज्ञात कीजिए।`,
          textEn: `In the figure, the equal sides and base of isosceles triangle ABC are marked. Find its perimeter.`,
          solutionHi: `परिमाप = ${a} + ${a} + ${b} = ${2 * a + b} सेमी।`,
          figure: { kind: "isosceles-triangle", labels: ["A", "B", "C", `${a} सेमी`, `${a} सेमी`, `${b} सेमी`] } }; },
      (r, d) => { const s = ri(r, 4, 16 * m);
        return { topicId, answer: String(3 * s),
          textHi: `आकृति में समबाहु त्रिभुज की भुजा का नाप आकृति में दिया गया है। उसका परिमाप ज्ञात कीजिए।`,
          textEn: `In the figure, the side of the equilateral triangle is marked. Find its perimeter.`,
          solutionHi: `परिमाप = 3 × ${s} = ${3 * s} सेमी।`,
          figure: { kind: "equilateral-triangle", labels: ["A", "B", "C", `${s} सेमी`, `${s} सेमी`, `${s} सेमी`] } }; },
      (r, d) => { const k = ri(r, 2, 4), a = ri(r, 3, 8), b = a * k, c = ri(r, 4, 9);
        return { topicId, answer: String(c * k),
          textHi: `आकृति में दो समरूप त्रिभुज ABC और PQR दिखाए गए हैं। आकृति में दिए नापों से QR की लंबाई ज्ञात कीजिए।`,
          textEn: `In the figure, two similar triangles ABC and PQR are shown. Using the marked lengths, find QR.`,
          solutionHi: `समरूप त्रिभुजों में भुजाएँ समान अनुपात में होती हैं: ${b} ÷ ${a} = ${k} गुना, इसलिए QR = ${c} × ${k} = ${c * k} सेमी।`,
          figure: { kind: "similar-triangles", labels: [`${a} सेमी`, `${b} सेमी`, `${c} सेमी`, "?"] } }; },
      (r, d) => { const h = pick(r, [10, 15, 20, 25, 30]);
        return { topicId, answer: String(h),
          textHi: `आकृति में मीनार AB के पाद B से बिंदु C तक की दूरी और उन्नयन कोण आकृति में दिए गए हैं। मीनार की ऊँचाई ज्ञात कीजिए।`,
          textEn: `In the figure, the distance from the foot B of tower AB to point C and the angle of elevation are marked. Find the height of the tower.`,
          solutionHi: `tan 45° = ऊँचाई ÷ दूरी = 1, इसलिए ऊँचाई = दूरी = ${h} मीटर।`,
          figure: { kind: "height-distance", values: [45], labels: ["?", `${h} मीटर`, "45°", "मीनार"] } }; },
      (r, d) => { const a = ri(r, 25, 85), b = ri(r, 25, 150 - a);
        return { topicId, ...two(d,
          `त्रिभुज के दो कोण ${a}° और ${b}° हैं। तीसरा कोण कितना है?`,
          `Triangle angles ${a}° and ${b}°. Third angle?`, String(180 - a - b),
          `तीनों कोणों का योग भी लिखिए।`, `Sum of all three angles?`, "180"),
          solutionHi: `तीसरा कोण = 180 − ${a} − ${b} = ${180 - a - b}°, योग 180°।`,
          figure: { kind: "triangle", labels: ["A", "B", "C", `${a}°`, `${b}°`] } }; },
      (r, d) => { const t = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25]]);
        const k = ri(r, 1, m);
        return { topicId, answer: String(t[2] * k),
          textHi: `समकोण त्रिभुज की दो भुजाएँ ${t[0] * k} सेमी और ${t[1] * k} सेमी हैं। कर्ण कितना लंबा है?`,
          textEn: `Right triangle legs ${t[0] * k}, ${t[1] * k} cm. Hypotenuse?`,
          solutionHi: `कर्ण = √(${t[0] * k}² + ${t[1] * k}²) = ${t[2] * k} सेमी।`,
          figure: { kind: "right-triangle", labels: ["A", "B", "C", `${t[0] * k} सेमी`, `${t[1] * k} सेमी`] } }; },
      (r, d) => { const t = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]);
        const k = ri(r, 1, m);
        return { topicId, answer: String(t[1] * k),
          textHi: `समकोण त्रिभुज का कर्ण ${t[2] * k} सेमी और एक भुजा ${t[0] * k} सेमी है। दूसरी भुजा निकालिए।`,
          textEn: `Hypotenuse ${t[2] * k} cm, one leg ${t[0] * k} cm. Other leg?`,
          solutionHi: `दूसरी भुजा = √(${t[2] * k}² − ${t[0] * k}²) = ${t[1] * k} सेमी।`,
          figure: { kind: "right-triangle", labels: ["A", "B", "C", `${t[0] * k} सेमी`, "", `${t[2] * k} सेमी`] } }; },
      (r, d) => { const a = ri(r, 6, 25 * m), b = ri(r, 6, 25 * m), c = Math.abs(a - b) + ri(r, 2, Math.min(a, b));
        return { topicId, answer: String(a + b + c),
          textHi: `त्रिभुज की भुजाएँ ${a} सेमी, ${b} सेमी और ${c} सेमी हैं। परिमाप निकालिए।`,
          textEn: `Triangle sides ${a}, ${b}, ${c} cm. Perimeter?`,
          solutionHi: `परिमाप = ${a}+${b}+${c} = ${a + b + c} सेमी।`,
          figure: { kind: "triangle", labels: ["A", "B", "C", `${a} सेमी`, `${b} सेमी`, `${c} सेमी`] } }; },
      (r, d) => { const base = 2 * ri(r, 4, 20 * m), h = ri(r, 5, 25 * m);
        return { topicId, answer: String((base * h) / 2),
          textHi: `आधार ${base} सेमी और ऊँचाई ${h} सेमी वाले त्रिभुज का क्षेत्रफल निकालिए।`,
          textEn: `Area of triangle base ${base} cm, height ${h} cm?`,
          solutionHi: `क्षेत्रफल = ½ × ${base} × ${h} = ${(base * h) / 2} वर्ग सेमी।` }; },
      (r, d) => { const a = ri(r, 30, 80), b = ri(r, 30, 80);
        return { topicId, answer: String(a + b),
          textHi: `त्रिभुज का एक बाह्य कोण उसके दो अंतः सम्मुख कोणों ${a}° और ${b}° के योग के बराबर है। बाह्य कोण कितना है?`,
          textEn: `Exterior angle with interior opposite angles ${a}° and ${b}°?`,
          solutionHi: `बाह्य कोण = ${a} + ${b} = ${a + b}°।` }; },
      (r, d) => { const side = ri(r, 5, 30 * m);
        return { topicId, ...two(d,
          `समबाहु त्रिभुज की एक भुजा ${side} सेमी है। परिमाप कितना है?`,
          `Equilateral triangle side ${side} cm. Perimeter?`, String(3 * side),
          `उसका प्रत्येक कोण भी बताइए।`, `Each angle?`, "60"),
          solutionHi: `परिमाप = 3 × ${side} = ${3 * side} सेमी, प्रत्येक कोण 60°।`,
          figure: { kind: "triangle", labels: ["A", "B", "C", `${side} सेमी`, `${side} सेमी`, `${side} सेमी`] } }; },
      (r, d) => { const a = ri(r, 5, 20 * m), b = ri(r, 5, 20 * m);
        return { topicId, answer: String(2 * a + b),
          textHi: `समद्विबाहु त्रिभुज की बराबर भुजाएँ ${a} सेमी-सेमी और आधार ${b} सेमी है। परिमाप निकालिए।`,
          textEn: `Isosceles triangle equal sides ${a} cm, base ${b} cm. Perimeter?`,
          solutionHi: `परिमाप = ${a} + ${a} + ${b} = ${2 * a + b} सेमी।` }; },
      (r, d) => { const a = pick(r, [40, 50, 60, 70]), b = pick(r, [40, 50, 60]);
        return { topicId, answer: String(180 - a - b),
          textHi: `गलती पकड़िए: त्रिभुज के दो कोण ${a}° और ${b}° हैं, एक विद्यार्थी ने तीसरा कोण ${180 - a}° लिखा। सही तीसरा कोण कितना है?`,
          textEn: `Triangle angles ${a}° and ${b}°. Correct third angle?`,
          solutionHi: `दोनों कोण घटेंगे: 180 − ${a} − ${b} = ${180 - a - b}°।` }; },
      (r, d) => { const a = ri(r, 4, 15 * m), b = a + ri(r, 2, 10);
        return { topicId, answer: "हाँ",
          textHi: `त्रिभुज की दो भुजाएँ ${a} सेमी और ${b} सेमी हैं। तीसरी भुजा ${b - a} सेमी से बड़ी होनी चाहिए — यह कथन सही है या गलत?`,
          textEn: `Triangle sides ${a}, ${b} cm. Must third side exceed ${b - a} cm?`,
          solutionHi: `दो भुजाओं का अंतर तीसरी भुजा से छोटा होता है, इसलिए तीसरी भुजा ${b - a} सेमी से बड़ी होगी।` }; },
      (r, d) => { const h = ri(r, 6, 30 * m), base = 2 * ri(r, 4, 18 * m);
        return { topicId, answer: String(base),
          textHi: `त्रिभुज का क्षेत्रफल ${(base * h) / 2} वर्ग सेमी और ऊँचाई ${h} सेमी है। आधार कितना है?`,
          textEn: `Triangle area ${(base * h) / 2} cm², height ${h} cm. Base?`,
          solutionHi: `आधार = 2 × क्षेत्रफल ÷ ऊँचाई = ${base} सेमी।` }; },
      (r, d) => { const a = ri(r, 35, 75);
        return { topicId, answer: String(180 - 2 * a),
          textHi: `समद्विबाहु त्रिभुज के आधार कोण ${a}°- ${a}° हैं। शीर्ष कोण कितना है?`,
          textEn: `Isosceles triangle base angles ${a}° each. Vertex angle?`,
          solutionHi: `शीर्ष कोण = 180 − 2×${a} = ${180 - 2 * a}°।` }; },
    ],
    circle: [
      (r, d) => { const a = pick(r, [110, 120, 130, 140]);
        return { topicId, answer: String((180 - a) / 2),
          textHi: `आकृति में ABCD एक चक्रीय चतुर्भुज है, जिसमें भुजा AB उस वृत्त का व्यास है जो बिंदुओं A, B, C तथा D से होकर जाता है। ∠ADC का मान आकृति में दिया गया है। ∠BAC का मान ज्ञात कीजिए।`,
          textEn: `In the figure, ABCD is a cyclic quadrilateral and AB is the diameter. Angle ADC is marked. Find angle BAC.`,
          solutionHi: `∠ABC = 180° − ${a}° = ${180 - a}°। व्यास पर बना कोण समकोण है, ∠ACB = 90°, इसलिए ∠BAC = 90° − ${180 - a}° = ${(180 - a) / 2}°।`,
          figure: { kind: "geometry-figure",
            geo: "O(50,46) A(14,46) B(86,46) C(68,80) D(28,76); circle O r36; seg A-B; seg A-D; seg D-C; seg C-B; seg A-C; angle A D C " + a + "°" } }; },
      (r, d) => { const t = pick(r, [[5, 3, 4], [10, 6, 8], [13, 5, 12], [17, 8, 15]]);
        return { topicId, answer: String(2 * t[2]),
          textHi: `आकृति में वृत्त की जीवा AB और त्रिज्या के नाप आकृति में दिए गए हैं। केंद्र O से जीवा पर लंब की लंबाई से जीवा AB की लंबाई ज्ञात कीजिए।`,
          textEn: `In the figure, chord AB and the radius are marked. Find the length of chord AB.`,
          solutionHi: `केंद्र से जीवा पर लंब जीवा को समद्विभाजित करता है। आधा भाग = √(${t[0]}² − ${t[1]}²) = ${t[2]} सेमी, जीवा = 2 × ${t[2]} = ${2 * t[2]} सेमी।`,
          figure: { kind: "circle-chord", labels: ["?", `${t[0]} सेमी`, `${t[1]} सेमी`] } }; },
      (r, d) => { const t = pick(r, [[5, 12, 13], [6, 8, 10], [9, 12, 15], [7, 24, 25]]);
        return { topicId, answer: String(t[1]),
          textHi: `आकृति में बाहरी बिंदु P से वृत्त पर स्पर्श रेखा PA खींची गई है। त्रिज्या और OP के नाप आकृति में दिए गए हैं। PA की लंबाई ज्ञात कीजिए।`,
          textEn: `In the figure, PA is a tangent from external point P. The radius and OP are marked. Find PA.`,
          solutionHi: `स्पर्श बिंदु पर त्रिज्या स्पर्श रेखा पर लंब होती है। PA = √(${t[2]}² − ${t[0]}²) = ${t[1]} सेमी।`,
          figure: { kind: "circle-tangent", labels: ["?", `${t[0]} सेमी`, "", `${t[2]} सेमी`] } }; },
      (r, d) => { const a = pick(r, [40, 50, 60, 70, 80, 100, 120]);
        return { topicId, answer: String(a / 2),
          textHi: `आकृति में वृत्त के केंद्र O पर बना कोण और परिधि पर बिंदु C दिखाए गए हैं। केंद्रीय कोण का नाप आकृति में दिया गया है। ∠ACB ज्ञात कीजिए।`,
          textEn: `In the figure, the central angle at O is marked and C is on the circle. Find angle ACB.`,
          solutionHi: `परिधि पर बना कोण केंद्रीय कोण का आधा होता है: ${a}° ÷ 2 = ${a / 2}°।`,
          figure: { kind: "circle-angle", labels: [`${a}°`, "?"] } }; },
      (r, d) => { const rad = pick(r, [7, 14, 21]), a = pick(r, [90, 60, 45]);
        const area = (a / 360) * (22 / 7) * rad * rad;
        return { topicId, answer: String(Math.round(area * 100) / 100),
          textHi: `आकृति में त्रिज्यखंड की त्रिज्या और कोण के नाप आकृति में दिए गए हैं। त्रिज्यखंड का क्षेत्रफल ज्ञात कीजिए (π = 22/7)।`,
          textEn: `In the figure, the radius and angle of the sector are marked. Find its area (π = 22/7).`,
          solutionHi: `क्षेत्रफल = (${a}°/360°) × π × ${rad}² = ${Math.round(area * 100) / 100} वर्ग सेमी।`,
          figure: { kind: "circle-sector", labels: [`${rad} सेमी`, `${a}°`] } }; },
      (r, d) => { const rad = pick(r, [7, 14, 21, 28]);
        return { topicId, ...two(d,
          `त्रिज्या ${rad} सेमी वाले वृत्त का व्यास कितना है?`,
          `Diameter of circle radius ${rad} cm?`, String(2 * rad),
          `उसकी परिधि भी निकालिए (π = 22/7)।`,
          `Also find circumference (π = 22/7).`, String(2 * (22 / 7) * rad)),
          solutionHi: `व्यास = 2 × ${rad} = ${2 * rad} सेमी, परिधि ${2 * (22 / 7) * rad} सेमी।`,
          figure: { kind: "circle", labels: ["O", `${rad} सेमी`] } }; },
      (r, d) => { const dia = pick(r, [14, 28, 42]);
        return { topicId, answer: String(dia / 2),
          textHi: `एक वृत्त का व्यास ${dia} सेमी है। त्रिज्या कितनी है?`,
          textEn: `Circle diameter ${dia} cm. Radius?`,
          solutionHi: `त्रिज्या = व्यास ÷ 2 = ${dia / 2} सेमी।`,
          figure: { kind: "circle", labels: ["O", `${dia} सेमी`] } }; },
      (r, d) => { const rad = pick(r, [7, 14, 21]);
        return { topicId, answer: String((22 / 7) * rad * rad),
          textHi: `त्रिज्या ${rad} सेमी वाले वृत्त का क्षेत्रफल निकालिए (π = 22/7)।`,
          textEn: `Area of circle radius ${rad} cm (π = 22/7)?`,
          solutionHi: `क्षेत्रफल = (22/7) × ${rad}² = ${(22 / 7) * rad * rad} वर्ग सेमी।`,
          figure: { kind: "circle", labels: ["O", `${rad} सेमी`] } }; },
      (r, d) => { const rad = pick(r, [7, 14]);
        const circ = 2 * (22 / 7) * rad;
        return { topicId, answer: String(rad),
          textHi: `एक वृत्त की परिधि ${circ} सेमी है। त्रिज्या कितनी है? (π = 22/7)`,
          textEn: `Circumference ${circ} cm. Radius (π = 22/7)?`,
          solutionHi: `त्रिज्या = ${circ} ÷ (2 × 22/7) = ${rad} सेमी।` }; },
      (r, d) => { const rad = pick(r, [7, 14, 21]);
        return { topicId, answer: String((22 / 7) * rad),
          textHi: `त्रिज्या ${rad} सेमी वाले अर्धवृत्त के वक्र भाग की लंबाई कितनी है? (π = 22/7)`,
          textEn: `Curved length of semicircle radius ${rad} cm (π = 22/7)?`,
          solutionHi: `वक्र लंबाई = π × त्रिज्या = ${(22 / 7) * rad} सेमी।`,
          figure: { kind: "semicircle", labels: ["O", `${rad} सेमी`] } }; },
      (r, d) => { const rad = pick(r, [7, 14]), angle = pick(r, [90, 180, 60, 120]);
        const arc = Math.round(((angle / 360) * 2 * (22 / 7) * rad) * 100) / 100;
        return { topicId, answer: String(arc),
          textHi: `त्रिज्या ${rad} सेमी वाले वृत्त में ${angle}° के चाप की लंबाई निकालिए (π = 22/7)।`,
          textEn: `Arc length for ${angle}° in circle radius ${rad} cm (π = 22/7)?`,
          solutionHi: `चाप = (${angle}/360) × 2 × (22/7) × ${rad} = ${arc} सेमी।`,
          figure: { kind: "circle", labels: ["O", `${rad} सेमी`] } }; },
      (r, d) => { const rad = pick(r, [7, 14]), k = pick(r, [2, 3]);
        return { topicId, answer: String(k * k),
          textHi: `एक वृत्त की त्रिज्या ${k} गुनी कर दी जाए तो क्षेत्रफल कितने गुना हो जाएगा?`,
          textEn: `Circle radius made ${k} times. Area multiplier?`,
          solutionHi: `क्षेत्रफल में त्रिज्या का वर्ग आता है: ${k}² = ${k * k} गुना।` }; },
      (r, d) => { const wheel = pick(r, [35, 70]), rounds = ri(r, 10, 60 * m);
        const dist = Math.round(2 * (22 / 7) * wheel * rounds) / 100;
        return { topicId, answer: String(dist),
          textHi: `एक पहिए की त्रिज्या ${wheel} सेमी है। ${rounds} चक्कर में पहिया कितने मीटर दूरी तय करेगा? (π = 22/7)`,
          textEn: `Wheel radius ${wheel} cm, ${rounds} rounds. Distance in metres (π = 22/7)?`,
          solutionHi: `एक चक्कर = ${2 * (22 / 7) * wheel} सेमी, ${rounds} चक्कर = ${dist} मीटर।` }; },
      (r, d) => { const rad = pick(r, [7, 14, 21]);
        return { topicId, answer: String(2 * (22 / 7) * rad),
          textHi: `गलती पकड़िए: त्रिज्या ${rad} सेमी वाले वृत्त की परिधि एक विद्यार्थी ने ${(22 / 7) * rad} सेमी लिखी। सही परिधि कितनी है? (π = 22/7)`,
          textEn: `Correct circumference of circle radius ${rad} cm (π = 22/7)?`,
          solutionHi: `परिधि = 2πr = ${2 * (22 / 7) * rad} सेमी। विद्यार्थी 2 से गुणा करना भूल गया।` }; },
      (r, d) => { const rad = ri(r, 5, 30 * m);
        return { topicId, ...two(d,
          `वृत्त के केंद्र से परिधि तक की दूरी ${rad} सेमी है। यह दूरी क्या कहलाती है और कितनी है?`,
          `Distance from centre to circumference is ${rad} cm. Its name and value?`,
          `त्रिज्या, ${rad} सेमी`,
          `व्यास कितना होगा?`, `Diameter?`, String(2 * rad)),
          solutionHi: `केंद्र से परिधि की दूरी त्रिज्या है: ${rad} सेमी, व्यास ${2 * rad} सेमी।`,
          figure: { kind: "circle", labels: ["O", `${rad} सेमी`] } }; },
      (r, d) => { const a = ri(r, 40, 140);
        return { topicId, answer: String(a / 2),
          textHi: `वृत्त के केंद्र पर बना कोण ${a}° है। उसी चाप द्वारा परिधि पर बना कोण कितना होगा?`,
          textEn: `Central angle ${a}°. Angle on circumference by same arc?`,
          solutionHi: `परिधि का कोण केंद्र कोण का आधा: ${a / 2}°।` }; },
      (r, d) => { const rad = pick(r, [7, 14]);
        return { topicId, answer: String(((22 / 7) * rad * rad) / 2),
          textHi: `त्रिज्या ${rad} सेमी वाले अर्धवृत्त का क्षेत्रफल निकालिए (π = 22/7)।`,
          textEn: `Area of semicircle radius ${rad} cm (π = 22/7)?`,
          solutionHi: `क्षेत्रफल = ½ × (22/7) × ${rad}² = ${((22 / 7) * rad * rad) / 2} वर्ग सेमी।`,
          figure: { kind: "semicircle", labels: ["O", `${rad} सेमी`] } }; },
    ],
    solid: [
      (r, d) => { const a = pick(r, [7, 14, 21]);
        const ratio = "3 : 1";
        return { topicId, answer: ratio,
          textHi: `आकृति में घन के अंदर एक बेलन और बेलन के अंदर एक शंकु रखा है। घन की कोर का नाप आकृति में दिया गया है। बेलन और शंकु के आयतनों का अनुपात ज्ञात कीजिए।`,
          textEn: `In the figure, a cylinder is inside a cube and a cone is inside the cylinder. The edge of the cube is marked. Find the ratio of the volumes of the cylinder and the cone.`,
          solutionHi: `कोर ${a} सेमी है, इसलिए त्रिज्या ${a / 2} सेमी और तीनों की ऊँचाई ${a} सेमी है। बेलन का आयतन : शंकु का आयतन = πr²h : ⅓πr²h = 3 : 1।`,
          figure: { kind: "cube-cylinder-cone", labels: [`${a} सेमी`, `${a / 2} सेमी`] } }; },
      (r, d) => { const rad = pick(r, [3.5, 7, 10.5, 14]);
        const vol = Math.round((22 / 7) * rad * rad * 2 * rad * 100) / 100;
        return { topicId, answer: String(vol),
          textHi: `आकृति में एक बेलन के अंदर एक गोला ठीक समाहित है। गोले की त्रिज्या का नाप आकृति में दिया गया है। बेलन का आयतन ज्ञात कीजिए (π = 22/7)।`,
          textEn: `In the figure, a sphere fits exactly inside a cylinder. The radius is marked. Find the volume of the cylinder (π = 22/7).`,
          solutionHi: `बेलन की त्रिज्या ${rad} सेमी और ऊँचाई 2 × ${rad} = ${2 * rad} सेमी है। आयतन = πr²h = ${vol} घन सेमी।`,
          figure: { kind: "sphere-in-cylinder", labels: [`${rad} सेमी`] } }; },
      (r, d) => { const t = pick(r, [[3.5, 4.2], [7, 8.4], [10.5, 12.6]]);
        const vol = Math.round((2 / 3) * (22 / 7) * (t[1] ** 3 - t[0] ** 3) * 100) / 100;
        return { topicId, answer: String(vol),
          textHi: `आकृति में एक खोखला अर्धगोलीय बर्तन दिखाया गया है। अंदर और बाहर की त्रिज्याओं के नाप आकृति में दिए गए हैं। बर्तन की धातु का आयतन ज्ञात कीजिए (π = 22/7)।`,
          textEn: `In the figure, a hollow hemispherical bowl is shown. The inner and outer radii are marked. Find the volume of metal (π = 22/7).`,
          solutionHi: `धातु का आयतन = ⅔π(R³ − r³) = ⅔ × 22/7 × (${t[1]}³ − ${t[0]}³) = ${vol} घन सेमी।`,
          figure: { kind: "hollow-hemisphere-bowl", labels: [`${t[0]} सेमी`, `${t[1]} सेमी`] } }; },
      (r, d) => { const t = pick(r, [[3.5, 7], [7, 10], [4.2, 6], [10.5, 14]]);
        const vol = Math.round((22 / 7) * t[0] * t[0] * (t[1] + 2 * t[0] / 3) * 100) / 100;
        return { topicId, answer: String(vol),
          textHi: `आकृति में एक टंकी ऊपर बेलन और नीचे अर्धगोले से मिलकर बनी है। त्रिज्या और बेलन की ऊँचाई के नाप आकृति में दिए गए हैं। टंकी का कुल आयतन ज्ञात कीजिए (π = 22/7)।`,
          textEn: `In the figure, a tank is made of a cylinder on top of a hemisphere. The radius and cylinder height are marked. Find the total volume (π = 22/7).`,
          solutionHi: `कुल आयतन = πr²h + ⅔πr³ = ${vol} घन सेमी।`,
          figure: { kind: "cylinder-hemisphere", labels: [`${t[0]} सेमी`, `${t[1]} सेमी`] } }; },
      (r, d) => { const t = pick(r, [[3.5, 8.5], [4.2, 10.2], [7, 16], [3, 9], [6, 15]]);
        const rad = t[0], total = t[1], h = Math.round((total - rad) * 10) / 10;
        const vol = Math.round((1 / 3) * (22 / 7) * rad * rad * (h + 2 * rad) * 100) / 100;
        return { topicId, answer: String(vol),
          textHi: `आकृति में एक ठोस ऊपर शंकु और नीचे अर्धगोले से मिलकर बना है। त्रिज्या और कुल ऊँचाई के नाप आकृति में दिए गए हैं। ठोस का आयतन ज्ञात कीजिए (π = 22/7)।`,
          textEn: `In the figure, a solid is made of a cone on top of a hemisphere. The radius and total height are marked. Find its volume (π = 22/7).`,
          solutionHi: `शंकु की ऊँचाई = ${total} − ${rad} = ${h} सेमी। आयतन = ⅓πr²(${h} + 2×${rad}) = ${vol} घन सेमी।`,
          figure: { kind: "cone-hemisphere", labels: [`${rad} सेमी`, `${total} सेमी`] } }; },
      (r, d) => { const s = ri(r, 3, 20 * m);
        return { topicId, ...two(d,
          `${s} सेमी भुजा वाले घन का आयतन निकालिए।`,
          `Volume of cube side ${s} cm?`, String(s * s * s),
          `उसका कुल पृष्ठ क्षेत्रफल भी निकालिए।`,
          `Also find total surface area.`, String(6 * s * s)),
          solutionHi: `आयतन = ${s}³ = ${s * s * s} घन सेमी, कुल पृष्ठ = 6 × ${s}² = ${6 * s * s} वर्ग सेमी।`,
          figure: { kind: "cube", labels: [`${s} सेमी`] } }; },
      (r, d) => { const l = ri(r, 5, 25 * m), w = ri(r, 4, 20 * m), h = ri(r, 3, 18 * m);
        return { topicId, answer: String(l * w * h),
          textHi: `${l} सेमी लंबे, ${w} सेमी चौड़े और ${h} सेमी ऊँचे घनाभ का आयतन निकालिए।`,
          textEn: `Volume of cuboid ${l} by ${w} by ${h} cm?`,
          solutionHi: `आयतन = ${l} × ${w} × ${h} = ${l * w * h} घन सेमी।`,
          figure: { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${w} सेमी`] } }; },
      (r, d) => { const L = pick(r, [14, 16, 18, 20, 24, 25]), a = pick(r, [2, 3, 4]),
          b = pick(r, [4, 5, 6, 7]), c = pick(r, [6, 8, 9, 10]), e = pick(r, [2, 3, 4]);
        const vol = L * (a * (b + e) + c * e);
        return { topicId, answer: String(vol),
          textHi: `आकृति में दो घनाभाकार टुकड़ों से बनी L-आकार की ठोस आकृति दिखाई गई है। फलक ABCDEFA के सभी कोण समकोण हैं और नाप आकृति में दिए गए हैं। इस ठोस का आयतन ज्ञात कीजिए।`,
          textEn: `The figure shows an L-shaped solid made of two cuboid pieces. All angles of face ABCDEFA are right angles and the measurements are given in the figure. Find the volume of the solid.`,
          solutionHi: `खड़ा टुकड़ा = ${L} × ${a} × (${b}+${e}) = ${L * a * (b + e)} घन सेमी। लेटा टुकड़ा = ${L} × ${c} × ${e} = ${L * c * e} घन सेमी। कुल आयतन = ${vol} घन सेमी।`,
          figure: { kind: "l-shaped-solid",
            labels: [`${L} सेमी`, `${a} सेमी`, `${b} सेमी`, `${c} सेमी`, `${e} सेमी`],
            values: [L, a, b, c, e] } }; },
      (r, d) => { const w = pick(r, [40, 50, 60, 80, 100]), h = pick(r, [10, 12, 15, 20]),
          dep = pick(r, [20, 25, 30]);
        const vol = w * dep * h * 6;
        return { topicId, answer: String(vol),
          textHi: `आकृति में तीन सीढ़ियों वाली सीढ़ी दिखाई गई है। नाप आकृति में दिए गए हैं। सीढ़ी बनाने में लगे ठोस का आयतन ज्ञात कीजिए।`,
          textEn: `The figure shows a staircase with three steps. Measurements are given in the figure. Find the volume of the solid used to make it.`,
          solutionHi: `तीनों सीढ़ियों की ऊँचाई ${h}, ${2 * h}, ${3 * h} सेमी है। आयतन = ${w} × ${dep} × (${h}+${2 * h}+${3 * h}) = ${vol} घन सेमी।`,
          figure: { kind: "stairs",
            labels: [`${w} सेमी`, `${h} सेमी`, `${dep} सेमी`],
            values: [w, h, dep] } }; },
      (r, d) => { const s = ri(r, 3, 18 * m);
        return { topicId, answer: String(6 * s * s),
          textHi: `${s} सेमी भुजा वाले घन का कुल पृष्ठ क्षेत्रफल कितना है?`,
          textEn: `Total surface area of cube side ${s} cm?`,
          solutionHi: `कुल पृष्ठ = 6 × ${s}² = ${6 * s * s} वर्ग सेमी।`,
          figure: { kind: "cube", labels: [`${s} सेमी`] } }; },
      (r, d) => { const l = ri(r, 6, 25 * m), w = ri(r, 4, 20 * m), h = ri(r, 3, 15 * m);
        return { topicId, answer: String(2 * (l * w + w * h + h * l)),
          textHi: `${l} सेमी लंबे, ${w} सेमी चौड़े और ${h} सेमी ऊँचे घनाभ का कुल पृष्ठ क्षेत्रफल निकालिए।`,
          textEn: `Total surface area of cuboid ${l} by ${w} by ${h} cm?`,
          solutionHi: `कुल पृष्ठ = 2(${l}×${w} + ${w}×${h} + ${h}×${l}) = ${2 * (l * w + w * h + h * l)} वर्ग सेमी।`,
          figure: { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${w} सेमी`] } }; },
      (r, d) => { const s = ri(r, 3, 15 * m);
        return { topicId, answer: String(s),
          textHi: `एक घन का आयतन ${s * s * s} घन सेमी है। उसकी भुजा कितनी लंबी है?`,
          textEn: `Cube volume ${s * s * s} cm³. Side length?`,
          solutionHi: `भुजा = घनमूल(${s * s * s}) = ${s} सेमी।` }; },
      (r, d) => { const l = ri(r, 8, 30 * m), w = ri(r, 5, 20 * m), h = ri(r, 2, 10 * m);
        return { topicId, answer: String(l * w * h * 1000),
          textHi: `एक टंकी ${l} मीटर लंबी, ${w} मीटर चौड़ी और ${h} मीटर ऊँची है। उसमें कितने लीटर पानी आएगा?`,
          textEn: `Tank ${l} m by ${w} m by ${h} m. Litres of water?`,
          solutionHi: `आयतन ${l * w * h} घन मीटर = ${l * w * h * 1000} लीटर।` }; },
      (r, d) => { const s = ri(r, 2, 8), n = ri(r, 2, 5);
        return { topicId, answer: String(n * s),
          textHi: `${s} सेमी भुजा वाले ${n * n * n} घनों को पिघलाकर एक बड़ा घन बनाया गया। बड़े घन की भुजा कितनी लंबी है?`,
          textEn: `${n * n * n} cubes of side ${s} cm melted into one cube. New side?`,
          solutionHi: `आयतन ${n * n * n} × ${s}³, भुजा = ${n} × ${s} = ${n * s} सेमी।` }; },
      (r, d) => { const l = ri(r, 6, 20 * m), w = ri(r, 5, 15 * m), h = ri(r, 4, 12 * m);
        return { topicId, answer: String(l * w + 2 * h * (l + w)),
          textHi: `${l} सेमी लंबे, ${w} सेमी चौड़े और ${h} सेमी ऊँचे ऊपर से खुले डिब्बे को बनाने में कितनी शीट लगेगी?`,
          textEn: `Open box ${l} by ${w} by ${h} cm. Sheet area needed?`,
          solutionHi: `शीट = तल + चार दीवारें = ${l * w} + ${2 * h * (l + w)} = ${l * w + 2 * h * (l + w)} वर्ग सेमी।` }; },
      (r, d) => { const o = pick(r, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]);
        return { topicId, answer: `${o[0] ** 3}:${o[1] ** 3}`,
          textHi: `दो घनों की भुजाओं का अनुपात ${o[0]}:${o[1]} है। उनके आयतनों का अनुपात कितना होगा?`,
          textEn: `Cube sides ratio ${o[0]}:${o[1]}. Volume ratio?`,
          solutionHi: `आयतन भुजा के घन के अनुपात में: ${o[0] ** 3}:${o[1] ** 3}।` }; },
      (r, d) => { const s = ri(r, 3, 15 * m), k = ri(r, 1, 4);
        return { topicId, answer: String((s + k) ** 3 - s ** 3),
          textHi: `एक घन की भुजा ${s} सेमी से बढ़ाकर ${s + k} सेमी कर दी गई। आयतन में कितनी वृद्धि हुई?`,
          textEn: `Cube side increased from ${s} to ${s + k} cm. Volume increase?`,
          solutionHi: `नया आयतन ${(s + k) ** 3}, पुराना ${s ** 3}, वृद्धि ${(s + k) ** 3 - s ** 3} घन सेमी।` }; },
      (r, d) => { const l = ri(r, 4, 15 * m), w = ri(r, 3, 12 * m), h = ri(r, 2, 10 * m);
        return { topicId, answer: String(4 * (l + w + h)),
          textHi: `${l} सेमी लंबे, ${w} सेमी चौड़े और ${h} सेमी ऊँचे घनाभ की सभी कोरौं की लंबाइयों का योग कितना है?`,
          textEn: `Sum of all edge lengths of cuboid ${l} by ${w} by ${h} cm?`,
          solutionHi: `योग = 4(${l}+${w}+${h}) = ${4 * (l + w + h)} सेमी।` }; },
      (r, d) => { const s = ri(r, 3, 15 * m);
        return { topicId, answer: String(6 * s * s),
          textHi: `एक घन का आयतन ${s * s * s} घन सेमी है। उसका कुल पृष्ठ क्षेत्रफल कितना है?`,
          textEn: `Cube volume ${s * s * s} cm³. Total surface area?`,
          solutionHi: `भुजा ${s} सेमी, कुल पृष्ठ 6 × ${s}² = ${6 * s * s} वर्ग सेमी।` }; },
    ],
    symmetry: [
      (r, d) => { const n = pick(r, [1, 2, 3, 4]);
        return { topicId, answer: String(n),
          textHi: `आकृति में दिखाई गई आकृति पर सममिति रेखाएँ खींची गई हैं। आकृति में कितनी सममिति रेखाएँ दिखाई गई हैं?`,
          textEn: `Lines of symmetry are drawn on the shape in the figure. How many are shown?`,
          solutionHi: `आकृति में ${n} सममिति रेखा${n > 1 ? "एँ" : ""} खींची गई है।`,
          figure: { kind: "symmetry-shape", values: [n] } }; },
      (r, d) => { const n = pick(r, [3, 4, 5, 6, 8]);
        const names: Record<number, string> = { 3: "समबाहु त्रिभुज", 4: "वर्ग", 5: "नियमित पंचभुज", 6: "नियमित षट्भुज", 8: "नियमित अष्टभुज" };
        return { topicId, answer: String(n),
          textHi: `${names[n]} में कितनी सममिति रेखाएँ होती हैं?`,
          textEn: `Lines of symmetry in a regular ${n}-gon?`,
          solutionHi: `नियमित बहुभुज में भुजाओं के बराबर सममिति रेखाएँ होती हैं: ${n}।` }; },
      (r, d) => { const shape = pick(r, [["आयत", 2, "rectangle"], ["वर्ग", 4, "square"], ["समबाहु त्रिभुज", 3, "triangle"], ["समद्विबाहु त्रिभुज", 1, "triangle"]] as const);
        return { topicId, answer: String(shape[1]),
          textHi: `आकृति में दिखाए गए ${shape[0]} में कितनी सममिति रेखाएँ होती हैं?`,
          textEn: `Lines of symmetry in the ${shape[0]} shown in the figure?`,
          solutionHi: `${shape[0]} में ${shape[1]} सममिति रेखाएँ होती हैं।`,
          figure: { kind: shape[2], labels: ["A", "B", "C", "D"] } }; },
      (r, d) => { const letter = pick(r, [["A", 1], ["H", 2], ["O", "अनंत"], ["B", 1], ["E", 1]]);
        return { topicId, answer: String(letter[1]),
          textHi: `अंग्रेज़ी अक्षर ${letter[0]} में कितनी सममिति रेखाएँ होती हैं?`,
          textEn: `Lines of symmetry in letter ${letter[0]}?`,
          solutionHi: `अक्षर ${letter[0]} में ${letter[1]} सममिति रेखा होती है।` }; },
      (r, d) => { const n = pick(r, [4, 5, 6, 8, 9, 10]);
        return { topicId, answer: String(360 / n),
          textHi: `नियमित ${n}-भुज का घूर्णन सममिति कोण कितना होता है?`,
          textEn: `Rotation symmetry angle of regular ${n}-gon?`,
          solutionHi: `कोण = 360 ÷ ${n} = ${360 / n}°।` }; },
      (r, d) => { const a = ri(r, 3, 20 * m), b = ri(r, 3, 20 * m);
        return { topicId, answer: String(2 * (a + b)),
          textHi: `एक आयत की लंबाई ${a} सेमी और चौड़ाई ${b} सेमी है। उसका परिमाप निकालिए।`,
          textEn: `Rectangle ${a} cm by ${b} cm. Perimeter?`,
          solutionHi: `परिमाप = 2(${a}+${b}) = ${2 * (a + b)} सेमी।`,
          figure: { kind: "rectangle", labels: ["A", "B", "C", "D", `${a} सेमी`, `${b} सेमी`] } }; },
      (r, d) => { const n = pick(r, [5, 6, 7, 8]);
        return { topicId, ...two(d,
          `नियमित ${n}-भुज में सममिति रेखाएँ कितनी होती हैं?`,
          `Lines of symmetry in regular ${n}-gon?`, String(n),
          `उसके अंतःकोणों का योग भी निकालिए।`,
          `Sum of interior angles?`, String((n - 2) * 180)),
          solutionHi: `सममिति रेखाएँ ${n}, अंतःकोण योग ${(n - 2) * 180}°।` }; },
      (r, d) => { const s = ri(r, 4, 20 * m);
        return { topicId, answer: String(4 * s),
          textHi: `वर्ग की भुजा ${s} सेमी है। परिमाप कितना है?`,
          textEn: `Square side ${s} cm. Perimeter?`,
          solutionHi: `परिमाप = 4 × ${s} = ${4 * s} सेमी।`,
          figure: { kind: "square", labels: ["A", "B", "C", "D", `${s} सेमी`] } }; },
      (r, d) => { const a = pick(r, [30, 45, 60, 90, 120]);
        return { topicId, answer: String(360 / a),
          textHi: `एक आकृति ${a}° घुमाने पर अपने जैसा ही दिखता है। पूरे चक्कर में वह कितनी बार अपने जैसा दिखेगा?`,
          textEn: `Shape looks same after ${a}° rotation. Times in full turn?`,
          solutionHi: `360 ÷ ${a} = ${360 / a} बार।` }; },
      (r, d) => { const shape = pick(r, [["वृत्त", "अनंत"], ["वर्ग", "4"], ["आयत", "2"]]);
        return { topicId, answer: String(shape[1]),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने कहा कि ${shape[0]} में कोई सममिति रेखा नहीं होती। सही संख्या कितनी है?`,
          textEn: `Correct number of lines of symmetry?`,
          solutionHi: `${shape[0]} में ${shape[1]} सममिति रेखाएँ होती हैं।` }; },
      (r, d) => { const n = pick(r, [3, 4, 6]);
        return { topicId, answer: String(n),
          textHi: `एक नियमित आकृति में ${n} सममिति रेखाएँ हैं। उसकी भुजाएँ कितनी होंगी?`,
          textEn: `Regular figure with ${n} lines of symmetry. Number of sides?`,
          solutionHi: `नियमित आकृति में भुजाएँ सममिति रेखाओं के बराबर: ${n}।` }; },
      (r, d) => { const a = ri(r, 5, 25 * m), b = ri(r, 4, 20 * m);
        return { topicId, answer: String(a * b),
          textHi: `${a} सेमी लंबाई और ${b} सेमी चौड़ाई वाले आयत का क्षेत्रफल निकालिए।`,
          textEn: `Area of rectangle ${a} cm by ${b} cm?`,
          solutionHi: `क्षेत्रफल = ${a} × ${b} = ${a * b} वर्ग सेमी।` }; },
      (r, d) => { const letter = pick(r, ["M", "T", "U", "V", "W", "Y"]);
        return { topicId, answer: "1",
          textHi: `अंग्रेज़ी अक्षर ${letter} में ऊर्ध्वाधर सममिति रेखा कितनी होती है?`,
          textEn: `Vertical lines of symmetry in letter ${letter}?`,
          solutionHi: `अक्षर ${letter} बीच से मोड़ने पर मिलता है: 1 ऊर्ध्वाधर रेखा।` }; },
    ],
    coord: [
      (r, d) => { const t = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
        const x1 = ri(r, 1, 4), y1 = ri(r, 1, 4);
        return { topicId, answer: String(t[2]),
          textHi: `आकृति में निर्देशांक तल पर बिंदु A और B दिखाए गए हैं। दोनों बिंदुओं के बीच की दूरी ज्ञात कीजिए।`,
          textEn: `In the figure, points A and B are shown on the coordinate plane. Find the distance between them.`,
          solutionHi: `दूरी = √(${t[0]}² + ${t[1]}²) = ${t[2]} इकाई।`,
          figure: { kind: "coordinate-distance", values: [x1, y1, x1 + t[0], y1 + t[1]], labels: [`A(${x1},${y1})`, `B(${x1 + t[0]},${y1 + t[1]})`, "?"] } }; },
      (r, d) => { const x = ri(r, 2, 9), y = ri(r, 2, 9);
        return { topicId, answer: `x=${x}, y=${y}`,
          textHi: `बिंदु (${x}, ${y}) में x-निर्देशांक और y-निर्देशांक कौन से हैं?`,
          textEn: `x and y coordinates of point (${x}, ${y})?`,
          solutionHi: `पहला x-निर्देशांक ${x}, दूसरा y-निर्देशांक ${y}।`,
          figure: { kind: "graph", values: [0, 0, x, y], labels: ["y", "x"] } }; },
      (r, d) => { const x = ri(r, 2, 9), y = ri(r, 2, 9);
        const quad = pick(r, [[x, y, "प्रथम"], [-x, y, "द्वितीय"], [-x, -y, "तृतीय"], [x, -y, "चतुर्थ"]]);
        return { topicId, answer: `${quad[2]} चतुर्थांश`,
          textHi: `बिंदु (${quad[0]}, ${quad[1]}) किस चतुर्थांश में है?`,
          textEn: `Quadrant of point (${quad[0]}, ${quad[1]})?`,
          solutionHi: `चिह्न देखकर बिंदु ${quad[2]} चतुर्थांश में है।` }; },
      (r, d) => { const x = ri(r, 3, 12);
        return { topicId, answer: String(x),
          textHi: `बिंदु (${x}, 0) मूल बिंदु से कितनी दूरी पर है?`,
          textEn: `Distance of point (${x}, 0) from origin?`,
          solutionHi: `x-अक्ष पर दूरी x-निर्देशांक के बराबर: ${x} इकाई।` }; },
      (r, d) => { const x1 = ri(r, 1, 6), dx = ri(r, 3, 9), y = ri(r, 2, 9);
        return { topicId, answer: String(dx),
          textHi: `बिंदुओं (${x1}, ${y}) और (${x1 + dx}, ${y}) के बीच की दूरी कितनी है?`,
          textEn: `Distance between (${x1}, ${y}) and (${x1 + dx}, ${y})?`,
          solutionHi: `y एक है, दूरी = ${x1 + dx} − ${x1} = ${dx} इकाई।` }; },
      (r, d) => { const t = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
        return { topicId, answer: String(t[2]),
          textHi: `बिंदु (${t[0]}, ${t[1]}) की मूल बिंदु से दूरी कितनी है?`,
          textEn: `Distance of (${t[0]}, ${t[1]}) from origin?`,
          solutionHi: `दूरी = √(${t[0]}² + ${t[1]}²) = ${t[2]} इकाई।`,
          figure: { kind: "graph", values: [0, 0, t[0], t[1]], labels: ["y", "x"] } }; },
      (r, d) => { const a = ri(r, 2, 10), b = ri(r, 2, 10);
        return { topicId, answer: `(${(a + b) / 2}, ${(a + b) / 2})`,
          textHi: `बिंदुओं (${a}, ${b}) और (${b}, ${a}) का मध्य बिंदु निकालिए।`,
          textEn: `Midpoint of (${a}, ${b}) and (${b}, ${a})?`,
          solutionHi: `मध्य बिंदु = ((${a}+${b})/2, (${b}+${a})/2) = (${(a + b) / 2}, ${(a + b) / 2})।` }; },
      (r, d) => { const k = ri(r, 2, 9), x = ri(r, 3, 15 * m);
        return { topicId, answer: String(x),
          textHi: `रेखा y = ${k}x पर एक बिंदु का y-निर्देशांक ${k * x} है। उस बिंदु का x-निर्देशांक कितना है?`,
          textEn: `On line y = ${k}x, a point has y = ${k * x}. Its x?`,
          solutionHi: `x = ${k * x} ÷ ${k} = ${x}।` }; },
      (r, d) => { const x = ri(r, 2, 10), y = ri(r, 2, 10);
        return { topicId, ...two(d,
          `बिंदु (${x}, ${y}) का x-अक्ष में प्रतिबिंब कौन-सा बिंदु होगा?`,
          `Reflection of (${x}, ${y}) in x-axis?`, `(${x}, -${y})`,
          `y-अक्ष में प्रतिबिंब भी लिखिए।`,
          `Reflection in y-axis?`, `(-${x}, ${y})`),
          solutionHi: `x-अक्ष में y का चिह्न बदलता है: (${x}, -${y})। y-अक्ष में x का: (-${x}, ${y})।` }; },
      (r, d) => { const a = ri(r, 2, 9), b = ri(r, 2, 9);
        return { topicId, answer: `(${a}, ${b})`,
          textHi: `गलती पकड़िए: बिंदु (${a}, ${b}) को एक विद्यार्थी ने (${b}, ${a}) पढ़ा। सही बिंदु कौन-सा है?`,
          textEn: `Correct reading of the point with x=${a}, y=${b}?`,
          solutionHi: `पहले x फिर y लिखा जाता है: (${a}, ${b})।` }; },
      (r, d) => { const x = ri(r, 3, 15);
        return { topicId, answer: "x-अक्ष",
          textHi: `बिंदु (${x}, 0) किस अक्ष पर स्थित है?`,
          textEn: `Point (${x}, 0) lies on which axis?`,
          solutionHi: `y-निर्देशांक शून्य है, बिंदु x-अक्ष पर है।` }; },
      (r, d) => { const y = ri(r, 3, 15);
        return { topicId, answer: "y-अक्ष",
          textHi: `बिंदु (0, ${y}) किस अक्ष पर स्थित है?`,
          textEn: `Point (0, ${y}) lies on which axis?`,
          solutionHi: `x-निर्देशांक शून्य है, बिंदु y-अक्ष पर है।` }; },
      (r, d) => { const a = ri(r, 2, 8), b = ri(r, 2, 8);
        return { topicId, answer: String(a + b),
          textHi: `बिंदु (${a}, ${b}) के निर्देशांकों का योग कितना है?`,
          textEn: `Sum of coordinates of (${a}, ${b})?`,
          solutionHi: `योग = ${a} + ${b} = ${a + b}।` }; },
    ],
    graph: [
      (r, d) => { const x = ri(r, 2, 9), y = ri(r, 2, 9);
        return { topicId, answer: `x=${x}, y=${y}`,
          textHi: `ग्राफ़ में बिंदु (${x}, ${y}) दिखाया गया है। उसके निर्देशांक लिखिए।`,
          textEn: `Coordinates of point (${x}, ${y}) on the graph?`,
          solutionHi: `x-निर्देशांक ${x}, y-निर्देशांक ${y}।`,
          figure: { kind: "graph", values: [0, 0, x, y], labels: ["y", "x"] } }; },
      (r, d) => { const a = ri(r, 5, 20 * m), b = a + ri(r, 5, 15);
        return { topicId, answer: String(b - a),
          textHi: `बार ग्राफ़ में सोमवार को ${a} और मंगलवार को ${b} किताबें बिकी दिखाई दीं। मंगलवार को कितनी किताबें अधिक बिकीं?`,
          textEn: `Bar graph: Monday ${a}, Tuesday ${b} books. How many more on Tuesday?`,
          solutionHi: `अधिक = ${b} − ${a} = ${b - a} किताबें।`,
          figure: { kind: "bar-graph", values: [a, b], labels: ["सोम", "मंगल"] } }; },
      (r, d) => { const k = pick(r, [2, 5, 10, 20]), h = ri(r, 3, 12 * m);
        return { topicId, answer: String(k * h),
          textHi: `बार ग्राफ़ में 1 इकाई = ${k} है। एक बार की ऊँचाई ${h} इकाई है। उस बार का मान कितना है?`,
          textEn: `Bar graph scale 1 unit = ${k}, bar height ${h} units. Value?`,
          solutionHi: `मान = ${h} × ${k} = ${k * h}।` }; },
      (r, d) => { const a = ri(r, 6, 30 * m), b = ri(r, 6, 30 * m), c = ri(r, 6, 30 * m);
        return { topicId, answer: String(a + b + c),
          textHi: `बार ग्राफ़ में तीन बारों के मान ${a}, ${b} और ${c} हैं। तीनों का कुल मान कितना है?`,
          textEn: `Bar values ${a}, ${b}, ${c}. Total?`,
          solutionHi: `कुल = ${a}+${b}+${c} = ${a + b + c}।`,
          figure: { kind: "bar-graph", values: [a, b, c] } }; },
      (r, d) => { const a = 4 * ri(r, 3, 12 * m), b = 4 * ri(r, 3, 12 * m), c = 4 * ri(r, 3, 12 * m), e = 4 * ri(r, 3, 12 * m);
        return { topicId, answer: String((a + b + c + e) / 4),
          textHi: `बार ग्राफ़ में चार बारों के मान ${a}, ${b}, ${c} और ${e} हैं। औसत मान कितना है?`,
          textEn: `Bar values ${a}, ${b}, ${c}, ${e}. Average?`,
          solutionHi: `औसत = (${a}+${b}+${c}+${e}) ÷ 4 = ${(a + b + c + e) / 4}।`,
          figure: { kind: "bar-graph", values: [a, b, c, e] } }; },
      (r, d) => { const o = pick(r, [[2, 3], [3, 5], [4, 5], [3, 4], [5, 6]]), k = ri(r, 2, 9);
        return { topicId, answer: `${o[0]}:${o[1]}`,
          textHi: `बार ग्राफ़ में दो बारों के मान ${o[0] * k} और ${o[1] * k} हैं। पहले और दूसरे बार के मानों का अनुपात सबसे सरल रूप में लिखिए।`,
          textEn: `Bar values ${o[0] * k} and ${o[1] * k}. Ratio in simplest form?`,
          solutionHi: `अनुपात ${o[0] * k}:${o[1] * k} = ${o[0]}:${o[1]}।` }; },
      (r, d) => { const x1 = ri(r, 1, 5), dx = ri(r, 2, 6), s = ri(r, 2, 9), y1 = ri(r, 3, 20);
        const x2 = x1 + dx, y2 = y1 + s * dx;
        return { topicId, answer: String(s),
          textHi: `रेखा ग्राफ़ के दो बिंदु (${x1}, ${y1}) और (${x2}, ${y2}) हैं। x की 1 इकाई वृद्धि पर y में कितनी वृद्धि होती है?`,
          textEn: `Line graph points (${x1}, ${y1}) and (${x2}, ${y2}). Rise in y per unit x?`,
          solutionHi: `y वृद्धि ${y2 - y1}, x वृद्धि ${dx}, प्रति इकाई ${s}।`,
          figure: { kind: "graph", values: [x1, y1, x2, y2], labels: ["y", "x"] } }; },
      (r, d) => { const lo = 10 * ri(r, 0, 5), w = pick(r, [10, 20, 30]);
        return { topicId, answer: String(lo + w / 2),
          textHi: `आयतचित्र (हिस्टोग्राम) में एक वर्ग अंतराल ${lo}–${lo + w} है। इस वर्ग का मध्य बिंदु कितना है?`,
          textEn: `Histogram class ${lo}–${lo + w}. Class mark?`,
          solutionHi: `मध्य बिंदु = (${lo} + ${lo + w}) ÷ 2 = ${lo + w / 2}।` }; },
      (r, d) => { const k = ri(r, 2, 9), x = ri(r, 3, 15 * m);
        return { topicId, answer: String(x),
          textHi: `रेखा y = ${k}x के ग्राफ़ पर एक बिंदु का y-निर्देशांक ${k * x} है। x-निर्देशांक कितना है?`,
          textEn: `On graph y = ${k}x, y = ${k * x}. Find x.`,
          solutionHi: `x = ${k * x} ÷ ${k} = ${x}।` }; },
      (r, d) => { const vals = [ri(r, 8, 40), ri(r, 8, 40), ri(r, 8, 40), ri(r, 8, 40)];
        return { topicId, answer: String(Math.max(...vals)),
          textHi: `बार ग्राफ़ में चार बारों के मान ${vals.join(", ")} हैं। सबसे बड़े बार का मान कितना है?`,
          textEn: `Bar values ${vals.join(", ")}. Largest value?`,
          solutionHi: `सबसे बड़ा मान ${Math.max(...vals)} है।`,
          figure: { kind: "bar-graph", values: vals } }; },
      (r, d) => { const a = ri(r, 10, 50 * m), b = ri(r, 10, 50 * m);
        return { topicId, ...two(d,
          `बार ग्राफ़ में दो बारों के मान ${a} और ${b} हैं। दोनों का योग कितना है?`,
          `Bar values ${a} and ${b}. Sum?`, String(a + b),
          `दोनों का अंतर भी निकालिए।`, `Also find difference.`, String(Math.abs(a - b))),
          solutionHi: `योग ${a + b}, अंतर ${Math.abs(a - b)}।`,
          figure: { kind: "bar-graph", values: [a, b] } }; },
      (r, d) => { const start = ri(r, 5, 30), step = ri(r, 2, 9);
        return { topicId, answer: String(start + step * 4),
          textHi: `रेखा ग्राफ़ में मान हर घंटे ${step} बढ़ता है और शुरुआत में ${start} है। 4 घंटे बाद मान कितना होगा?`,
          textEn: `Line graph value starts ${start}, rises ${step} per hour. After 4 hours?`,
          solutionHi: `मान = ${start} + 4 × ${step} = ${start + step * 4}।` }; },
    ],
    prob: [
      (r, d) => { const red = ri(r, 2, 9), blue = ri(r, 2, 9);
        return { topicId, ...two(d,
          `एक थैले में ${red} लाल और ${blue} नीली गेंदें हैं। एक गेंद निकालने पर लाल गेंद आने की प्रायिकता कितनी है?`,
          `Bag has ${red} red, ${blue} blue balls. Probability of red?`,
          frac(red, red + blue),
          `नीली गेंद की प्रायिकता भी निकालिए।`,
          `Probability of blue?`, frac(blue, red + blue)),
          solutionHi: `कुल गेंदें ${red + blue}, लाल की प्रायिकता ${frac(red, red + blue)}, नीली की ${frac(blue, red + blue)}।` }; },
      (r, d) => { const n = pick(r, [2, 3, 4, 6]);
        return { topicId, answer: "1/6",
          textHi: `एक पासे को फेंकने पर ${n} आने की प्रायिकता कितनी है?`,
          textEn: `Probability of getting ${n} on a die?`,
          solutionHi: `कुल परिणाम 6, अनुकूल 1, प्रायिकता 1/6।` }; },
      (r, d) => { const fav = ri(r, 1, 5);
        return { topicId, answer: frac(fav, 6),
          textHi: `पासा फेंकने पर ${fav} से छोटी या बराबर संख्या आने की प्रायिकता कितनी है?`,
          textEn: `Probability of number ≤ ${fav} on a die?`,
          solutionHi: `अनुकूल परिणाम ${fav}, कुल 6, प्रायिकता ${frac(fav, 6)}।` }; },
      (r, d) => { const total = ri(r, 10, 40 * m), fav = ri(r, 2, total - 2);
        return { topicId, answer: frac(fav, total),
          textHi: `${total} पर्चियों में ${fav} पर इनाम लिखा है। एक पर्ची उठाने पर इनाम मिलने की प्रायिकता कितनी है?`,
          textEn: `${fav} of ${total} slips have a prize. Probability of prize?`,
          solutionHi: `प्रायिकता = ${fav}/${total} = ${frac(fav, total)}।` }; },
      (r, d) => { const p = pick(r, [[1, 4], [1, 2], [3, 4], [2, 5], [3, 10]]);
        return { topicId, answer: frac(p[1] - p[0], p[1]),
          textHi: `किसी घटना की प्रायिकता ${p[0]}/${p[1]} है। घटना के न होने की प्रायिकता कितनी है?`,
          textEn: `Event probability ${p[0]}/${p[1]}. Probability it does not happen?`,
          solutionHi: `न होने की प्रायिकता = 1 − ${p[0]}/${p[1]} = ${frac(p[1] - p[0], p[1])}।` }; },
      (r, d) => { const heads = ri(r, 20, 80), total = 100;
        return { topicId, answer: frac(heads, total),
          textHi: `सिक्का ${total} बार उछाला गया और ${heads} बार चित आया। चित आने की प्रायोगिक प्रायिकता कितनी है?`,
          textEn: `Coin tossed ${total} times, heads ${heads} times. Experimental probability?`,
          solutionHi: `प्रायोगिक प्रायिकता = ${heads}/${total} = ${frac(heads, total)}।` }; },
      (r, d) => { const cards = 52, fav = pick(r, [4, 13, 26]);
        const what = fav === 4 ? "इक्का" : fav === 13 ? "पान का पत्ता" : "लाल पत्ता";
        return { topicId, answer: frac(fav, cards),
          textHi: `52 पत्तों की गड्डी से एक पत्ता निकालने पर ${what} आने की प्रायिकता कितनी है?`,
          textEn: `Probability of drawing the named card from 52 cards?`,
          solutionHi: `अनुकूल पत्ते ${fav}, प्रायिकता ${fav}/52 = ${frac(fav, cards)}।` }; },
      (r, d) => { const a = ri(r, 2, 8), b = ri(r, 2, 8);
        return { topicId, answer: frac(a, a + b),
          textHi: `गलती पकड़िए: थैले में ${a} लाल और ${b} नीली गेंदें हैं। एक विद्यार्थी ने लाल गेंद की प्रायिकता ${a}/${b} लिखी। सही प्रायिकता कितनी है?`,
          textEn: `Correct probability of red from ${a} red, ${b} blue balls?`,
          solutionHi: `कुल गेंदें ${a + b} हैं, प्रायिकता ${frac(a, a + b)}। हर में कुल परिणाम आता है।` }; },
      (r, d) => { const n = ri(r, 4, 20);
        return { topicId, answer: frac(1, n),
          textHi: `${n} पर्चियों पर 1 से ${n} तक संख्याएँ लिखी हैं। एक पर्ची उठाने पर ठीक पहले से सोची हुई संख्या आने की प्रायिकता कितनी है?`,
          textEn: `Slips numbered 1 to ${n}. Probability of the guessed number?`,
          solutionHi: `अनुकूल परिणाम 1, कुल ${n}, प्रायिकता 1/${n}।` }; },
      (r, d) => { const even = 3;
        return { topicId, ...two(d,
          `पासा फेंकने पर सम संख्या आने की प्रायिकता कितनी है?`,
          `Probability of an even number on a die?`, frac(even, 6),
          `विषम संख्या की प्रायिकता भी निकालिए।`,
          `Probability of odd?`, frac(3, 6)),
          solutionHi: `सम संख्याएँ 2, 4, 6 — प्रायिकता 1/2। विषम भी 1/2।` }; },
      (r, d) => { const total = ri(r, 20, 60 * m), defective = ri(r, 1, 8);
        return { topicId, answer: frac(total - defective, total),
          textHi: `${total} बल्बों में ${defective} खराब हैं। एक बल्ब चुनने पर उसके सही होने की प्रायिकता कितनी है?`,
          textEn: `${defective} of ${total} bulbs defective. Probability of a good bulb?`,
          solutionHi: `सही बल्ब ${total - defective}, प्रायिकता ${frac(total - defective, total)}।` }; },
      (r, d) => { const p = pick(r, [[1, 3], [2, 7], [3, 8], [5, 12]]);
        return { topicId, answer: "हाँ",
          textHi: `कथन की जाँच कीजिए: "प्रायिकता ${p[0]}/${p[1]} हो सकती है क्योंकि यह 0 और 1 के बीच है।" कथन सही है या गलत — हाँ या नहीं में उत्तर दीजिए।`,
          textEn: `Can probability be ${p[0]}/${p[1]}? Yes or no.`,
          solutionHi: `प्रायिकता हमेशा 0 से 1 के बीच होती है, ${p[0]}/${p[1]} उसी में है।` }; },
    ],
    power: [
      (r, d) => { const a = ri(r, 2, 9), e = ri(r, 2, 4);
        return { topicId, answer: String(a ** e),
          textHi: `${a}${sup(e)} का मान निकालिए।`,
          textEn: `Value of ${a}${sup(e)}?`,
          solutionHi: `${a}${sup(e)} = ${Array(e).fill(a).join(" × ")} = ${a ** e}।` }; },
      (r, d) => { const a = ri(r, 2, 9), e1 = ri(r, 2, 4), e2 = ri(r, 1, 3);
        return { topicId, ...two(d,
          `${a}${sup(e1)} × ${a}${sup(e2)} को घात के रूप में लिखिए।`,
          `Write ${a}${sup(e1)} × ${a}${sup(e2)} as a power.`, `${a}${sup(e1 + e2)}`,
          `उसका मान भी निकालिए।`, `Also find its value.`, String(a ** (e1 + e2))),
          solutionHi: `घात जुड़ती हैं: ${a}${sup(e1 + e2)} = ${a ** (e1 + e2)}।` }; },
      (r, d) => { const a = ri(r, 2, 9), e1 = ri(r, 3, 6), e2 = ri(r, 1, e1 - 1);
        return { topicId, answer: `${a}${sup(e1 - e2)}`,
          textHi: `${a}${sup(e1)} ÷ ${a}${sup(e2)} को घात के रूप में लिखिए।`,
          textEn: `Write ${a}${sup(e1)} ÷ ${a}${sup(e2)} as a power.`,
          solutionHi: `घात घटती हैं: ${a}${sup(e1 - e2)}।` }; },
      (r, d) => { const a = ri(r, 2, 9), e = ri(r, 2, 4);
        return { topicId, answer: String(a ** e),
          textHi: `(${a}${sup(1)})${sup(e)} का मान कितना है?`,
          textEn: `Value of (${a})${sup(e)}?`,
          solutionHi: `घातों का गुणा: ${a}${sup(e)} = ${a ** e}।` }; },
      (r, d) => { const a = ri(r, 2, 20 * m);
        return { topicId, answer: "1",
          textHi: `${a}⁰ का मान कितना होता है?`,
          textEn: `Value of ${a}⁰?`,
          solutionHi: `किसी भी अशून्य संख्या की घात शून्य = 1।` }; },
      (r, d) => { const a = ri(r, 2, 12), e = ri(r, 1, 3);
        return { topicId, answer: frac(1, a ** e),
          textHi: `${a}${sup(-e)} को भिन्न के रूप में लिखिए।`,
          textEn: `Write ${a} to power -${e} as a fraction.`,
          solutionHi: `ऋण घात का अर्थ व्युत्क्रम: 1/${a}${sup(e)} = ${frac(1, a ** e)}।` }; },
      (r, d) => { const n = ri(r, 2, 9), e = ri(r, 3, 6);
        return { topicId, answer: String(n * 10 ** e),
          textHi: `संख्या ${n} × 10${sup(e)} को सामान्य रूप में लिखिए।`,
          textEn: `Write ${n} × 10${sup(e)} in usual form.`,
          solutionHi: `${n} के बाद ${e} शून्य: ${n * 10 ** e}।` }; },
      (r, d) => { const a = ri(r, 2, 9), e = ri(r, 2, 5);
        return { topicId, answer: String(a ** e),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${a}${sup(e)} = ${a * e} लिखा। सही मान कितना है?`,
          textEn: `Correct value of ${a}${sup(e)}?`,
          solutionHi: `घात का अर्थ बार-बार गुणा है: ${a}${sup(e)} = ${a ** e}, ${a} × ${e} नहीं।` }; },
      (r, d) => { const a = pick(r, [2, 3, 5, 10]), e = ri(r, 2, 5);
        return { topicId, ...two(d,
          `${a}${sup(e)} का मान निकालिए।`, `Value of ${a}${sup(e)}?`, String(a ** e),
          `${a}${sup(e + 1)} का मान भी निकालिए।`,
          `Value of ${a}${sup(e + 1)}?`, String(a ** (e + 1))),
          solutionHi: `${a}${sup(e)} = ${a ** e}, अगली घात ${a} गुना: ${a ** (e + 1)}।` }; },
      (r, d) => { const a = ri(r, 2, 9), b = ri(r, 2, 9), e = 2;
        return { topicId, answer: String((a * b) ** e),
          textHi: `(${a} × ${b})² का मान कितना है?`,
          textEn: `Value of (${a} × ${b})²?`,
          solutionHi: `(${a * b})² = ${(a * b) ** 2}।` }; },
      (r, d) => { const big = pick(r, [[3, 4], [2, 10], [5, 3], [10, 3]]);
        return { topicId, answer: String(big[0] ** big[1]),
          textHi: `${big[0]} की घात ${big[1]} का मान निकालिए।`,
          textEn: `Value of ${big[0]} to the power ${big[1]}?`,
          solutionHi: `${big[0]}${sup(big[1])} = ${big[0] ** big[1]}।` }; },
      (r, d) => { const a = ri(r, 2, 15);
        return { topicId, answer: String(a * a),
          textHi: `कथन की जाँच कीजिए: "${a}² का अर्थ ${a} × ${a} है।" ${a}² का मान कितना है?`,
          textEn: `Value of ${a}²?`,
          solutionHi: `${a}² = ${a} × ${a} = ${a * a}।` }; },
    ],
    square: [
      (r, d) => { const a = ri(r, 5, 40 * m);
        return { topicId, ...two(d,
          `${a} का वर्ग कितना है?`, `Square of ${a}?`, String(a * a),
          `${a + 1} का वर्ग भी निकालिए।`, `Square of ${a + 1}?`, String((a + 1) * (a + 1))),
          solutionHi: `${a}² = ${a * a}, ${a + 1}² = ${(a + 1) * (a + 1)}।` }; },
      (r, d) => { const a = ri(r, 4, 30 * m);
        return { topicId, answer: String(a),
          textHi: `${a * a} का वर्गमूल कितना है?`,
          textEn: `Square root of ${a * a}?`,
          solutionHi: `${a} × ${a} = ${a * a}, वर्गमूल ${a}।` }; },
      (r, d) => { const a = ri(r, 6, 35 * m);
        return { topicId, answer: String(a * a + 2 * a + 1),
          textHi: `(${a} + 1)² का मान सर्वसमिका से निकालिए।`,
          textEn: `Value of (${a} + 1)² using identity?`,
          solutionHi: `(${a}+1)² = ${a}² + 2×${a} + 1 = ${a * a + 2 * a + 1}।` }; },
      (r, d) => { const n = pick(r, [49, 64, 81, 100, 121, 144, 169, 196, 225]);
        return { topicId, answer: String(Math.sqrt(n)),
          textHi: `√${n} का मान कितना है?`,
          textEn: `Value of √${n}?`,
          solutionHi: `${Math.sqrt(n)} × ${Math.sqrt(n)} = ${n}, इसलिए √${n} = ${Math.sqrt(n)}।` }; },
      (r, d) => { const a = ri(r, 5, 25 * m), b = ri(r, 3, 20 * m);
        return { topicId, answer: String(a * a + b * b),
          textHi: `${a}² + ${b}² का मान कितना है?`,
          textEn: `Value of ${a}² + ${b}²?`,
          solutionHi: `${a * a} + ${b * b} = ${a * a + b * b}।` }; },
      (r, d) => { const a = pick(r, [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 25]);
        return { topicId, answer: String(a * a),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${a}² = ${a * 2} लिखा। सही मान कितना है?`,
          textEn: `Correct value of ${a}²?`,
          solutionHi: `वर्ग का अर्थ स्वयं से गुणा: ${a} × ${a} = ${a * a}।` }; },
      (r, d) => { const a = ri(r, 10, 60 * m);
        const unit = (a * a) % 10;
        return { topicId, answer: String(unit),
          textHi: `${a}² के इकाई स्थान पर कौन-सा अंक आएगा?`,
          textEn: `Unit digit of ${a}²?`,
          solutionHi: `इकाई अंक ${a % 10} का वर्ग ${(a % 10) ** 2}, इकाई स्थान पर ${unit}।` }; },
      (r, d) => { const a = pick(r, [30, 40, 50, 60, 70, 80, 90]);
        return { topicId, answer: String(a * a),
          textHi: `${a} का वर्ग निकालिए।`,
          textEn: `Square of ${a}?`,
          solutionHi: `${a}² = ${a * a}।` }; },
      (r, d) => { const a = ri(r, 7, 30 * m);
        return { topicId, answer: String(a),
          textHi: `एक वर्ग का क्षेत्रफल ${a * a} वर्ग सेमी है। उसकी भुजा कितनी लंबी है?`,
          textEn: `Square area ${a * a} cm². Side length?`,
          solutionHi: `भुजा = √${a * a} = ${a} सेमी।`,
          figure: { kind: "square", labels: ["A", "B", "C", "D"] } }; },
      (r, d) => { const a = pick(r, [13, 17, 23, 27, 33]);
        return { topicId, answer: String(a * a),
          textHi: `${a}² का मान निकालिए।`,
          textEn: `Value of ${a}²?`,
          solutionHi: `${a} × ${a} = ${a * a}।` }; },
      (r, d) => { const n = pick(r, [50, 90, 130, 170, 210]);
        const lo = Math.floor(Math.sqrt(n));
        return { topicId, answer: `${lo} और ${lo + 1} के बीच`,
          textHi: `√${n} किन दो क्रमागत पूर्णांकों के बीच स्थित है?`,
          textEn: `Between which two consecutive integers does √${n} lie?`,
          solutionHi: `${lo}² = ${lo * lo} और ${lo + 1}² = ${(lo + 1) ** 2}, इसलिए √${n} ${lo} और ${lo + 1} के बीच है।` }; },
      (r, d) => { const a = ri(r, 4, 20 * m), b = ri(r, 3, 15 * m);
        return { topicId, answer: String((a + b) * (a + b)),
          textHi: `(${a} + ${b})² का मान कितना है?`,
          textEn: `Value of (${a} + ${b})²?`,
          solutionHi: `योग ${a + b}, वर्ग ${(a + b) ** 2}।` }; },
    ],
    cube: [
      (r, d) => { const a = ri(r, 3, 20 * m);
        return { topicId, ...two(d,
          `${a} का घन कितना है?`, `Cube of ${a}?`, String(a ** 3),
          `${a} का वर्ग भी निकालिए।`, `Square of ${a}?`, String(a * a)),
          solutionHi: `${a}³ = ${a ** 3}, ${a}² = ${a * a}।` }; },
      (r, d) => { const a = ri(r, 3, 15 * m);
        return { topicId, answer: String(a),
          textHi: `${a ** 3} का घनमूल कितना है?`,
          textEn: `Cube root of ${a ** 3}?`,
          solutionHi: `${a} × ${a} × ${a} = ${a ** 3}, घनमूल ${a}।` }; },
      (r, d) => { const a = pick(r, [8, 27, 64, 125, 216, 343, 512, 729, 1000]);
        return { topicId, answer: String(Math.round(Math.cbrt(a))),
          textHi: `∛${a} का मान कितना है?`,
          textEn: `Value of cube root of ${a}?`,
          solutionHi: `${Math.round(Math.cbrt(a))}³ = ${a}, घनमूल ${Math.round(Math.cbrt(a))}।` }; },
      (r, d) => { const a = ri(r, 4, 18 * m);
        return { topicId, answer: String(a ** 3),
          textHi: `${a} सेमी भुजा वाले घन का आयतन कितना है?`,
          textEn: `Volume of cube side ${a} cm?`,
          solutionHi: `आयतन = ${a}³ = ${a ** 3} घन सेमी।`,
          figure: { kind: "cube", labels: [`${a} सेमी`] } }; },
      (r, d) => { const a = ri(r, 3, 12 * m), b = ri(r, 2, 10 * m);
        return { topicId, answer: String(a ** 3 + b ** 3),
          textHi: `${a}³ + ${b}³ का मान कितना है?`,
          textEn: `Value of ${a}³ + ${b}³?`,
          solutionHi: `${a ** 3} + ${b ** 3} = ${a ** 3 + b ** 3}।` }; },
      (r, d) => { const a = pick(r, [6, 7, 8, 9, 11, 12]);
        return { topicId, answer: String(a ** 3),
          textHi: `गलती पकड़िए: एक विद्यार्थी ने ${a}³ = ${a * 3} लिखा। सही मान कितना है?`,
          textEn: `Correct value of ${a}³?`,
          solutionHi: `घन का अर्थ तीन बार गुणा: ${a} × ${a} × ${a} = ${a ** 3}।` }; },
      (r, d) => { const a = ri(r, 5, 30 * m);
        const unit = (a ** 3) % 10;
        return { topicId, answer: String(unit),
          textHi: `${a}³ के इकाई स्थान पर कौन-सा अंक आएगा?`,
          textEn: `Unit digit of ${a}³?`,
          solutionHi: `इकाई अंक ${a % 10} का घन ${(a % 10) ** 3}, इकाई स्थान पर ${unit}।` }; },
      (r, d) => { const a = pick(r, [10, 20, 30, 40, 50]);
        return { topicId, answer: String(a ** 3),
          textHi: `${a} का घन निकालिए।`,
          textEn: `Cube of ${a}?`,
          solutionHi: `${a}³ = ${a ** 3}।` }; },
      (r, d) => { const a = ri(r, 3, 14 * m);
        return { topicId, answer: String(a),
          textHi: `एक घन का आयतन ${a ** 3} घन सेमी है। उसकी भुजा कितनी लंबी है?`,
          textEn: `Cube volume ${a ** 3} cm³. Side length?`,
          solutionHi: `भुजा = ∛${a ** 3} = ${a} सेमी।` }; },
      (r, d) => { const a = pick(r, [2, 3, 4, 5]);
        return { topicId, answer: String((2 * a) ** 3),
          textHi: `भुजा दोगुनी करने पर घन का आयतन कितने गुना हो जाता है, यदि पुरानी भुजा ${a} सेमी थी तो नया आयतन कितना होगा?`,
          textEn: `Cube side doubled from ${a} cm. New volume?`,
          solutionHi: `नई भुजा ${2 * a} सेमी, आयतन ${(2 * a) ** 3} घन सेमी — आठ गुना।` }; },
      (r, d) => { const n = pick(r, [100, 200, 500, 900]);
        const lo = Math.floor(Math.cbrt(n));
        return { topicId, answer: `${lo} और ${lo + 1} के बीच`,
          textHi: `∛${n} किन दो क्रमागत पूर्णांकों के बीच स्थित है?`,
          textEn: `Between which two consecutive integers does cube root of ${n} lie?`,
          solutionHi: `${lo}³ = ${lo ** 3} और ${lo + 1}³ = ${(lo + 1) ** 3}, इसलिए ∛${n} ${lo} और ${lo + 1} के बीच है।` }; },
      (r, d) => { const a = ri(r, 2, 10), b = ri(r, 2, 8);
        return { topicId, answer: String((a * b) ** 3),
          textHi: `(${a} × ${b})³ का मान कितना है?`,
          textEn: `Value of (${a} × ${b})³?`,
          solutionHi: `(${a * b})³ = ${(a * b) ** 3}।` }; },
    ],
  };
  return [...(T[skill] ?? []), ...deepAngleTemplates(skill, topicId, cls),
    ...deepAngleTemplates2(skill, topicId, cls),
    ...deepAngleTemplates3(skill, topicId, cls),
    ...deepAngleTemplates4(skill, topicId, cls),
    ...deepAngleTemplates5(skill, topicId, cls),
    ...deepExtraTemplates(skill, topicId, cls)];
}

// Angle wale aur template (Batch 2): har skill ke core hisaab par
// galti-pakdo, andaza, tulna, ulta, kathan-jaanch jaise alag angle —
// pattern sach me alag, sirf number/naam badla copy nahi.
interface Core { hi: string; en: string; ans: number; sol: string }
function skillCore(skill: string, r: R, m: number): Core {
  const a = ri(r, 6, 40 * m), b = ri(r, 3, 25 * m);
  switch (skill) {
    case "place": { const n = ri(r, 210 * m, 980 * m);
      const s = String(n).split("").reduce((x, c) => x + Number(c), 0);
      return { hi: `संख्या ${n} के अंकों का योग`, en: `digit sum of ${n}`, ans: s,
        sol: `अंकों का योग ${s} है।` }; }
    case "mul": return { hi: `${a} × ${b}`, en: `${a} × ${b}`, ans: a * b,
      sol: `${a} × ${b} = ${a * b}।` };
    case "div": { const q = ri(r, 6, 40 * m);
      return { hi: `${b * q} ÷ ${b}`, en: `${b * q} ÷ ${b}`, ans: q,
        sol: `${b * q} ÷ ${b} = ${q}।` }; }
    case "muldiv": { const c = ri(r, 2, 9);
      return { hi: `${a} × ${c} + ${b}`, en: `${a} × ${c} + ${b}`, ans: a * c + b,
        sol: `गुणा पहले: ${a * c} + ${b} = ${a * c + b}।` }; }
    case "factor": { const g = ri(r, 3, 12), x = g * ri(r, 3, 9), y = g * ri(r, 4, 11);
      return { hi: `${x} और ${y} का HCF`, en: `HCF of ${x} and ${y}`, ans: gcd(x, y),
        sol: `HCF = ${gcd(x, y)}।` }; }
    case "frac": { const den = pick(r, [4, 5, 8, 10]), num = ri(r, 1, den - 1);
      const whole = den * ri(r, 3, 12 * m);
      return { hi: `${whole} का ${num}/${den} भाग`, en: `${num}/${den} of ${whole}`,
        ans: (whole * num) / den, sol: `${whole} × ${num}/${den} = ${(whole * num) / den}।` }; }
    case "decimal": { const x = ri(r, 15, 90 * m) / 10, y = ri(r, 5, 60 * m) / 10;
      return { hi: `${x} + ${y}`, en: `${x} + ${y}`,
        ans: Math.round((x + y) * 10) / 10, sol: `योग ${Math.round((x + y) * 10) / 10}।` }; }
    case "measure": { const km = ri(r, 2, 15 * m), met = ri(r, 100, 900);
      return { hi: `${km} किलोमीटर ${met} मीटर के कुल मीटर`,
        en: `metres in ${km} km ${met} m`, ans: km * 1000 + met,
        sol: `${km} किमी = ${km * 1000} मीटर, कुल ${km * 1000 + met} मीटर।` }; }
    case "shape": case "area": { const l = ri(r, 6, 30 * m), w = ri(r, 4, 20 * m);
      return { hi: `${l} सेमी × ${w} सेमी आयत का क्षेत्रफल`,
        en: `area of ${l} by ${w} cm rectangle`, ans: l * w,
        sol: `क्षेत्रफल = ${l} × ${w} = ${l * w} वर्ग सेमी।` }; }
    case "data": case "graph": { const vals = [ri(r, 6, 40), ri(r, 6, 40), ri(r, 6, 40)];
      return { hi: `आँकड़ों ${vals.join(", ")} का योग`,
        en: `sum of data ${vals.join(", ")}`, ans: vals.reduce((s, v) => s + v, 0),
        sol: `योग = ${vals.reduce((s, v) => s + v, 0)}।` }; }
    case "angle": case "triangle": { const x = pick(r, [30, 40, 50, 60, 70, 80]);
      return { hi: `${x}° का पूरक कोण`, en: `complement of ${x}°`, ans: 90 - x,
        sol: `पूरक = 90 − ${x} = ${90 - x}°।` }; }
    case "integer": return { hi: `(-${a}) + ${b}`, en: `(-${a}) + ${b}`, ans: b - a,
      sol: `(-${a}) + ${b} = ${b - a}।` };
    case "rational": { const den = pick(r, [4, 5, 8, 10]), num = ri(r, 1, den - 1);
      return { hi: `${num}/${den} का दशमलव मान`, en: `decimal value of ${num}/${den}`,
        ans: Math.round((num / den) * 1000) / 1000,
        sol: `${num} ÷ ${den} = ${Math.round((num / den) * 1000) / 1000}।` }; }
    case "algebra": { const k = ri(r, 2, 9), x = ri(r, 2, 12);
      return { hi: `x = ${x} पर ${k}x + ${b} का मान`,
        en: `value of ${k}x + ${b} at x = ${x}`, ans: k * x + b,
        sol: `${k} × ${x} + ${b} = ${k * x + b}।` }; }
    case "equation": { const x = ri(r, 3, 30 * m), k = ri(r, 2, 9);
      return { hi: `समीकरण ${k}x = ${k * x} का हल`,
        en: `solution of ${k}x = ${k * x}`, ans: x, sol: `x = ${k * x} ÷ ${k} = ${x}।` }; }
    case "ratio": { const o = pick(r, [[2, 3], [3, 5], [4, 7]]), k = ri(r, 4, 20 * m);
      return { hi: `${(o[0] + o[1]) * k} रुपये को ${o[0]}:${o[1]} में बाँटने पर पहला हिस्सा`,
        en: `first part of ₹${(o[0] + o[1]) * k} in ratio ${o[0]}:${o[1]}`,
        ans: o[0] * k, sol: `एक भाग ${k} रुपये, पहला हिस्सा ${o[0] * k} रुपये।` }; }
    case "percent": { const p = pick(r, [10, 20, 25, 40, 50]), whole = 20 * ri(r, 3, 25 * m);
      return { hi: `${whole} का ${p}%`, en: `${p}% of ${whole}`,
        ans: (whole * p) / 100, sol: `${whole} × ${p}/100 = ${(whole * p) / 100}।` }; }
    case "interest": { const p = 1000 * ri(r, 1, 15 * m), rate = pick(r, [5, 8, 10]), t = ri(r, 1, 4);
      return { hi: `${p} रुपये पर ${rate}% से ${t} वर्ष का साधारण ब्याज`,
        en: `SI on ₹${p} at ${rate}% for ${t} years`, ans: (p * rate * t) / 100,
        sol: `ब्याज = ${p}×${rate}×${t}/100 = ${(p * rate * t) / 100} रुपये।` }; }
    case "circle": { const rad = pick(r, [7, 14, 21]);
      return { hi: `त्रिज्या ${rad} सेमी वाले वृत्त की परिधि (π = 22/7)`,
        en: `circumference of circle radius ${rad} cm`, ans: 2 * (22 / 7) * rad,
        sol: `परिधि = 2 × (22/7) × ${rad} = ${2 * (22 / 7) * rad} सेमी।` }; }
    case "solid": case "cube": { const s = ri(r, 3, 15 * m);
      return { hi: `${s} सेमी भुजा वाले घन का आयतन`,
        en: `volume of cube side ${s} cm`, ans: s ** 3,
        sol: `आयतन = ${s}³ = ${s ** 3} घन सेमी।` }; }
    case "pattern": { const start = ri(r, 2, 20 * m), step = ri(r, 2, 9);
      const seq = [0, 1, 2, 3].map((i) => start + i * step);
      return { hi: `pattern ${seq.join(", ")}, … की अगली संख्या`,
        en: `next number in the pattern ${seq.join(", ")}, …`,
        ans: start + 4 * step,
        sol: `हर बार ${step} बढ़ रहा है, अगली संख्या ${seq[3]} + ${step} = ${start + 4 * step} है।` }; }
    case "symmetry": { const n = pick(r, [3, 4, 5, 6, 8]);
      return { hi: `नियमित ${n}-भुज की सममिति रेखाओं की संख्या`,
        en: `lines of symmetry in regular ${n}-gon`, ans: n,
        sol: `सममिति रेखाएँ भुजाओं के बराबर: ${n}।` }; }
    case "coord": { const x = ri(r, 2, 12), y = ri(r, 2, 12);
      return { hi: `बिंदु (${x}, ${y}) के निर्देशांकों का योग`,
        en: `sum of coordinates of (${x}, ${y})`, ans: x + y,
        sol: `योग = ${x} + ${y} = ${x + y}।` }; }
    case "prob": { const red = ri(r, 2, 9), blue = ri(r, 2, 9);
      return { hi: `${red} लाल और ${blue} नीली गेंदों में कुल गेंदों की संख्या`,
        en: `total balls with ${red} red and ${blue} blue`, ans: red + blue,
        sol: `कुल = ${red} + ${blue} = ${red + blue} गेंदें।` }; }
    case "power": { const base = ri(r, 2, 9), e = ri(r, 2, 4);
      return { hi: `${base}${sup(e)} का मान`, en: `value of ${base}${sup(e)}`,
        ans: base ** e, sol: `${base}${sup(e)} = ${base ** e}।` }; }
    case "square": { const s = ri(r, 6, 35 * m);
      return { hi: `${s} का वर्ग`, en: `square of ${s}`, ans: s * s,
        sol: `${s}² = ${s * s}।` }; }
    default: return { hi: `${a} + ${b}`, en: `${a} + ${b}`, ans: a + b,
      sol: `${a} + ${b} = ${a + b}।` };
  }
}

export function deepAngleTemplates(
  skill: string, topicId: string, cls: number,
): DeepTemplate[] {
  const m = cls <= 5 ? 1 : cls <= 7 ? 2 : 3;
  const mk = (make: (c: Core, r: R, d: Difficulty) => Omit<DeepDraft, "topicId">): DeepTemplate =>
    (r, d) => ({ topicId, ...make(skillCore(skill, r, m), r, d) });
  const rd = (x: number) => Math.round(x * 100) / 100;
  return [
    mk((c, r) => { const wrong = rd(c.ans + pick(r, [2, 5, 10]));
      return { answer: String(c.ans),
        textHi: `गलती पकड़िए: एक विद्यार्थी ने ${c.hi} ${wrong} लिखा। सही मान कितना है?`,
        textEn: `A student wrote ${c.en} as ${wrong}. Correct value?`,
        solutionHi: c.sol }; }),
    // Sam/visham sirf poornank maan par; dashamlav maan ho to
    // nikattam poornank poochho (ajeeb sawal band, Batch A).
    mk((c) => Number.isInteger(c.ans)
      ? { answer: `${c.ans}, ${c.ans % 2 === 0 ? "सम" : "विषम"}`,
        textHi: `${c.hi} निकालिए और बताइए कि वह मान सम है या विषम।`,
        textEn: `Find ${c.en} and say whether it is even or odd.`,
        solutionHi: `${c.sol} मान ${c.ans % 2 === 0 ? "सम" : "विषम"} है।` }
      : { answer: `${c.ans}, ${Math.round(c.ans)}`,
        textHi: `${c.hi} निकालिए और बताइए कि वह किस पूर्णांक के सबसे पास है।`,
        textEn: `Find ${c.en} and the whole number it is closest to.`,
        solutionHi: `${c.sol} सबसे पास पूर्णांक ${Math.round(c.ans)} है।` }),
    // Ulta sawal: dusri sankhya kabhi rinatmak nahi banegi
    // (Class 3-5 me -7 jaisi sankhya ghus gayi thi, Batch A).
    mk((c, r) => { const delta = c.ans > 4
        ? Math.min(ri(r, 3, 30), Math.floor(c.ans) - 1) : ri(r, 3, 12);
      const base = rd(c.ans - delta);
      return { answer: String(c.ans),
        textHi: `${c.hi} किसी संख्या से ${delta} अधिक है और वह संख्या ${base} है। ${c.hi} कितना है?`,
        textEn: `${c.en} is ${delta} more than ${base}. Find it.`,
        solutionHi: `${base} + ${delta} = ${c.ans}। ${c.sol}` }; }),
    // Tulna: core maan nikaal kar diye maan se tulna (doguna
    // wala be-matlab dusra hissa band).
    mk((c, r) => { const other = rd(c.ans + pick(r, [-15, -8, 9, 20].filter((x) => c.ans + x > 0)) || c.ans + 9);
      const big = Math.max(c.ans, other);
      return { answer: `${big}, ${rd(Math.abs(c.ans - other))}`,
        textHi: `${c.hi} और संख्या ${other} में कौन-सा मान बड़ा है और दोनों का अंतर कितना है?`,
        textEn: `Which is bigger, ${c.en} or ${other}, and what is the difference?`,
        solutionHi: `${c.sol} बड़ा मान ${big} है, अंतर ${rd(Math.abs(c.ans - other))}।` }; }),
    mk((c, r) => { const est = Math.round(c.ans / 10) * 10;
      return { answer: `${est}, ${c.ans}`,
        textHi: `${c.hi} का निकटतम दहाई तक अनुमान लगाइए और फिर सही मान भी निकालिए।`,
        textEn: `Estimate ${c.en} to nearest ten, then find exact value.`,
        solutionHi: `अनुमान ${est}। ${c.sol}` }; }),
    mk((c) => { const th = Math.max(10, Math.round(c.ans / 10) * 10);
      return { answer: c.ans > th ? "हाँ" : "नहीं",
      textHi: `कथन की जाँच कीजिए: "${c.hi} ${th} से अधिक है।" कथन सही है या गलत — हाँ या नहीं में उत्तर दीजिए।`,
      textEn: `Is ${c.en} more than ${th}? Yes or no.`,
      solutionHi: `${c.sol} मान ${th} से ${c.ans > th ? "अधिक" : "अधिक नहीं"} है।` }; }),
    mk((c, r) => { const add = ri(r, 5, 60);
      return { answer: String(rd(c.ans + add)),
        textHi: `${c.hi} में ${add} जोड़ने पर कितना मिलेगा?`,
        textEn: `Add ${add} to ${c.en}. Result?`,
        solutionHi: `${c.sol} जोड़ने पर ${c.ans} + ${add} = ${rd(c.ans + add)}।` }; }),
    // Nikattam saikda poornaankan (100 se alag wala be-matlab band).
    mk((c) => { const near = Math.round(c.ans / 100) * 100;
      return { answer: `${c.ans}, ${near}`,
        textHi: `${c.hi} निकालिए और उसे निकटतम सैकड़े तक पूर्णांकित भी कीजिए।`,
        textEn: `Find ${c.en} and round it to the nearest hundred.`,
        solutionHi: `${c.sol} निकटतम सैकड़ा ${near} है।` }; }),
  ];
}

// Kuch skill ke pattern ab bhi kam the (bhinn, purnank, parimey,
// samikaran) — unke liye aur alag pattern (Batch 2, Problem 10).
export function deepExtraTemplates(
  skill: string, topicId: string, cls: number,
): DeepTemplate[] {
  const m = cls <= 5 ? 1 : cls <= 7 ? 2 : 3;
  if (skill === "frac") return [
    (r, d) => { const den = pick(r, [6, 8, 9, 12]), a = ri(r, 2, den - 2);
      return { topicId, answer: `${a + 1}/${den}`,
        textHi: `${a}/${den} से ठीक बड़ी वह भिन्न लिखिए जिसका हर ${den} ही हो।`,
        textEn: `Fraction just greater than ${a}/${den} with denominator ${den}?`,
        solutionHi: `अंश एक बढ़ाएँ: ${a + 1}/${den}।` }; },
    (r, d) => { const whole = pick(r, [24, 36, 48, 60]), den = pick(r, [3, 4, 6]);
      return { topicId, answer: String(whole / den),
        textHi: `${whole} विद्यार्थियों का 1/${den} भाग खेल में भाग ले रहा है। कितने विद्यार्थी खेल में हैं?`,
        textEn: `1/${den} of ${whole} students play. How many?`,
        solutionHi: `${whole} ÷ ${den} = ${whole / den} विद्यार्थी।` }; },
    (r, d) => { const den = pick(r, [5, 6, 8, 10]), a = ri(r, 1, den - 1);
      return { topicId, answer: a * 2 < den ? "आधे से छोटी" : a * 2 > den ? "आधे से बड़ी" : "आधे के बराबर",
        textHi: `भिन्न ${a}/${den} आधे से छोटी है, बड़ी है या बराबर?`,
        textEn: `Is ${a}/${den} less than, greater than, or equal to half?`,
        solutionHi: `अंश का दोगुना ${2 * a} और हर ${den} की तुलना से भिन्न आधे से ${a * 2 < den ? "छोटी" : a * 2 > den ? "बड़ी" : "बराबर"} है।` }; },
    (r, d) => { const den = pick(r, [4, 5, 8]), a = ri(r, 1, den - 1), whole = den * ri(r, 5, 15 * m);
      return { topicId, answer: String(whole - (whole * a) / den),
        textHi: `एक किताब में ${whole} पृष्ठ हैं। उसका ${a}/${den} भाग पढ़ लिया गया। कितने पृष्ठ पढ़ने बचे हैं?`,
        textEn: `Book of ${whole} pages, ${a}/${den} read. Pages left?`,
        solutionHi: `पढ़े ${(whole * a) / den} पृष्ठ, बचे ${whole - (whole * a) / den} पृष्ठ।` }; },
    (r, d) => { const den = pick(r, [3, 4, 5, 6]), a = ri(r, 1, den - 1);
      return { topicId, answer: `${den - a}/${den}`,
        textHi: `एक पिज़्ज़ा के ${den} बराबर भागों में से ${a} भाग खा लिए गए। कितना भाग बचा? भिन्न में लिखिए।`,
        textEn: `${a} of ${den} equal pizza parts eaten. Fraction left?`,
        solutionHi: `बचा भाग (${den}−${a})/${den} = ${den - a}/${den}।`,
        figure: { kind: "fraction-bar", values: [den - a, den] } }; },
    (r, d) => { const d1 = pick(r, [2, 3, 4]), a = ri(r, 1, d1 - 1), d2 = pick(r, [5, 6, 8]), b = ri(r, 1, d2 - 1);
      const l = (d1 * d2) / gcd(d1, d2);
      return { topicId, answer: frac(a * (l / d1) + b * (l / d2), l),
        textHi: `${a}/${d1} लीटर और ${b}/${d2} लीटर दूध मिलाने पर कुल कितना दूध होगा? सबसे सरल रूप में लिखिए।`,
        textEn: `Mix ${a}/${d1} L and ${b}/${d2} L milk. Total in simplest form?`,
        solutionHi: `हर ${l} बनाकर जोड़ने पर ${frac(a * (l / d1) + b * (l / d2), l)} लीटर।` }; },
    (r, d) => { const den = pick(r, [6, 8, 9, 12]), a = ri(r, 2, den - 1);
      return { topicId, answer: frac(a, den),
        textHi: `${a} को ${den} से भाग देने पर मिलने वाली भिन्न सबसे सरल रूप में लिखिए।`,
        textEn: `${a} divided by ${den} as a fraction in simplest form?`,
        solutionHi: `${a}/${den} = ${frac(a, den)}।` }; },
    (r, d) => { const den = pick(r, [4, 6, 8]), a = ri(r, 1, den - 1), k = ri(r, 2, 5);
      return { topicId, answer: `${a * k}/${den * k}`,
        textHi: `${a}/${den} के बराबर वह भिन्न लिखिए जिसका अंश ${a * k} हो।`,
        textEn: `Equivalent fraction of ${a}/${den} with numerator ${a * k}?`,
        solutionHi: `अंश ${k} गुना हुआ, हर भी ${k} गुना: ${a * k}/${den * k}।` }; },
  ];
  if (skill === "integer" || skill === "rational") return [
    (r, d) => { const a = ri(r, 10, 60 * m), b = ri(r, 5, 40 * m);
      return { topicId, answer: String(-a + b),
        textHi: `एक खाते में -${a} रुपये का शेष था, फिर ${b} रुपये जमा हुए। अब शेष कितना है?`,
        textEn: `Balance -₹${a}, deposit ₹${b}. New balance?`,
        solutionHi: `-${a} + ${b} = ${-a + b} रुपये।` }; },
    (r, d) => { const a = ri(r, 5, 40 * m), b = ri(r, 5, 40 * m);
      return { topicId, answer: String(Math.abs(a - b)),
        textHi: `संख्या रेखा पर -${a} और -${b} के बीच की दूरी कितनी है?`,
        textEn: `Distance between -${a} and -${b} on number line?`,
        solutionHi: `दूरी = |-${a} − (-${b})| = ${Math.abs(a - b)} इकाई।`,
        figure: { kind: "number-line", values: [-a, -b, 0] } }; },
    (r, d) => { const a = ri(r, 3, 15 * m), b = ri(r, 3, 12), c = ri(r, 2, 10);
      return { topicId, answer: String(-a * (b + c)),
        textHi: `(-${a}) × (${b} + ${c}) का मान निकालिए।`,
        textEn: `Value of (-${a}) × (${b} + ${c})?`,
        solutionHi: `कोष्ठक ${b + c}, गुणनफल -${a * (b + c)}।` }; },
    (r, d) => { const den = pick(r, [4, 5, 6, 8]), a = ri(r, 1, den - 1);
      return { topicId, answer: `-${a}/${den}`,
        textHi: `${a}/${den} का योज्य प्रतिलोम लिखिए।`,
        textEn: `Additive inverse of ${a}/${den}?`,
        solutionHi: `चिह्न बदलने पर -${a}/${den}।` }; },
    (r, d) => { const a = ri(r, 8, 50 * m), b = ri(r, 5, 35 * m);
      return { topicId, ...two(d,
        `(-${a}) - (-${b}) का मान कितना है?`,
        `Value of (-${a}) - (-${b})?`, String(-a + b),
        `(-${b}) - (-${a}) का मान भी निकालिए।`,
        `Value of (-${b}) - (-${a})?`, String(-b + a)),
        solutionHi: `ऋण घटाना धन जोड़ना है: ${-a + b} और ${-b + a}।` }; },
    (r, d) => { const den = pick(r, [3, 4, 5, 6]), a = ri(r, 1, den - 1), whole = den * ri(r, 3, 10 * m);
      return { topicId, answer: String((whole * a) / den),
        textHi: `${whole} का ${a}/${den} भाग कितना होगा?`,
        textEn: `${a}/${den} of ${whole}?`,
        solutionHi: `${whole} × ${a}/${den} = ${(whole * a) / den}।` }; },
    (r, d) => { const a = ri(r, 4, 20 * m), b = ri(r, 3, 15);
      return { topicId, answer: String(-a * b),
        textHi: `तापमान हर घंटे ${a}°C गिरता है। ${b} घंटे में तापमान में कुल कितना परिवर्तन होगा? चिह्न सहित लिखिए।`,
        textEn: `Temperature falls ${a}°C per hour for ${b} hours. Total change with sign?`,
        solutionHi: `परिवर्तन = -${a} × ${b} = -${a * b}°C।` }; },
    (r, d) => { const den = pick(r, [5, 6, 8, 10]), a = ri(r, 1, den - 2), b = a + 1;
      return { topicId, answer: `${a + b}/${den}`,
        textHi: `${a}/${den} और ${b}/${den} का योग सबसे सरल रूप में लिखिए।`,
        textEn: `Sum of ${a}/${den} and ${b}/${den} in simplest form?`,
        solutionHi: `योग (${a}+${b})/${den} = ${frac(a + b, den)}।` }; },
  ];
  if (skill === "equation") return [
    (r, d) => { const x = ri(r, 4, 30 * m), a = ri(r, 2, 9), b = ri(r, 3, 25 * m);
      return { topicId, answer: String(x),
        textHi: `समीकरण ${a}x − ${b} = ${a * x - b} को हल कीजिए।`,
        textEn: `Solve ${a}x − ${b} = ${a * x - b}.`,
        solutionHi: `${a}x = ${a * x}, x = ${x}।` }; },
    (r, d) => { const x = ri(r, 5, 35 * m), a = ri(r, 3, 20 * m);
      return { topicId, answer: String(x),
        textHi: `किसी संख्या में ${a} जोड़ने पर ${x + a} मिलता है। वह संख्या कितनी है?`,
        textEn: `Adding ${a} to a number gives ${x + a}. The number?`,
        solutionHi: `संख्या = ${x + a} − ${a} = ${x}।` }; },
    (r, d) => { const x = ri(r, 4, 25 * m), a = ri(r, 2, 8);
      return { topicId, ...two(d,
        `समीकरण x/${a} = ${x} को हल कीजिए।`,
        `Solve x/${a} = ${x}.`, String(a * x),
        `x का आधा मान भी लिखिए।`, `Half of x?`, String((a * x) / 2)),
        solutionHi: `x = ${x} × ${a} = ${a * x}, आधा ${(a * x) / 2}।` }; },
    (r, d) => { const len = ri(r, 8, 30 * m), wid = ri(r, 5, len - 2);
      return { topicId, answer: String(len),
        textHi: `एक आयत का परिमाप ${2 * (len + wid)} सेमी और चौड़ाई ${wid} सेमी है। लंबाई कितनी है?`,
        textEn: `Rectangle perimeter ${2 * (len + wid)} cm, width ${wid} cm. Length?`,
        solutionHi: `लंबाई + चौड़ाई = ${len + wid}, लंबाई = ${len} सेमी।` }; },
    (r, d) => { const x = ri(r, 3, 20 * m), a = ri(r, 2, 9), b = ri(r, 2, 8);
      return { topicId, answer: String(x),
        textHi: `समीकरण ${a}x + ${b} = ${b}x + ${(a - b) * x + b} को हल कीजिए।`,
        textEn: `Solve ${a}x + ${b} = ${b}x + ${(a - b) * x + b}.`,
        solutionHi: `x वाले पद एक ओर: ${a - b}x = ${(a - b) * x}, x = ${x}।` }; },
    (r, d) => { const per = ri(r, 20, 90 * m), n = ri(r, 4, 15), extra = ri(r, 10, 90);
      return { topicId, answer: String(n),
        textHi: `एक विद्यार्थी ने ${n} कॉपियाँ खरीदीं, हर कॉपी ${per} रुपये की, और ${extra} रुपये किराया दिया। कुल खर्च ${per * n + extra} रुपये हुआ। कॉपियाँ कितनी खरीदीं?`,
        textEn: `Notebooks at ₹${per} each plus ₹${extra} fare, total ₹${per * n + extra}. How many notebooks?`,
        solutionHi: `कॉपियों का खर्च ${per * n} रुपये, संख्या ${per * n} ÷ ${per} = ${n}।` }; },
    (r, d) => { const x = ri(r, 6, 40 * m);
      return { topicId, answer: `${x}, ${x + 1}`,
        textHi: `दो क्रमागत संख्याओं का योग ${2 * x + 1} है। दोनों संख्याएँ निकालिए।`,
        textEn: `Two consecutive numbers sum to ${2 * x + 1}. Find both.`,
        solutionHi: `छोटी संख्या x, बड़ी x+1, योग 2x+1 = ${2 * x + 1}, संख्याएँ ${x} और ${x + 1}।` }; },
    (r, d) => { const x = ri(r, 4, 30 * m), a = ri(r, 2, 10);
      return { topicId, answer: String(x),
        textHi: `किसी संख्या के ${a} गुने में ${a * 2} जोड़ने पर ${a * x + a * 2} मिलता है। वह संख्या कितनी है?`,
        textEn: `${a} times a number plus ${a * 2} equals ${a * x + a * 2}. The number?`,
        solutionHi: `${a}x = ${a * x}, x = ${x}।` }; },
  ];
  return [];
}

// Aur angle pattern (Batch 2, Problem 10): kuch chapter ke pattern
// 30 se kam the, ek chapter se poora DPP nahi ban raha tha.
export function deepAngleTemplates2(
  skill: string, topicId: string, cls: number,
): DeepTemplate[] {
  const m = cls <= 5 ? 1 : cls <= 7 ? 2 : 3;
  const mk = (make: (c: Core, r: R, d: Difficulty) => Omit<DeepDraft, "topicId">): DeepTemplate =>
    (r, d) => ({ topicId, ...make(skillCore(skill, r, m), r, d) });
  const rd = (x: number) => Math.round(x * 100) / 100;
  return [
    // Do maan ka yog: dusra maan hamesha dhanatmak (Batch A).
    mk((c, r) => { const k = c.ans > 20 ? Math.min(25, Math.floor(c.ans / 2)) : ri(r, 4, 15);
      return { answer: String(rd(c.ans + (c.ans + k))),
      textHi: `${c.hi} और उससे ${k} अधिक संख्या का योग कितना होगा?`,
      textEn: `Sum of ${c.en} and the number ${k} more than it?`,
      solutionHi: `${c.sol} योग = ${c.ans} + ${rd(c.ans + k)} = ${rd(c.ans + c.ans + k)}।` }; }),
    // Aadha/tulna wala asal do-charan (tiguna-antar be-matlab band):
    // maan ka aadha nikaalo, phir yog — dashamlav jawab Class 3
    // me checker rokega, baaki class me ye sahi do-charan hai.
    mk((c) => ({ answer: String(rd(c.ans + c.ans / 2)),
      textHi: `${c.hi} और उसके आधे का योग कितना होगा?`,
      textEn: `Sum of ${c.en} and its half?`,
      solutionHi: `${c.sol} आधा ${rd(c.ans / 2)}, योग = ${c.ans} + ${rd(c.ans / 2)} = ${rd(c.ans + c.ans / 2)}।` })),
    mk((c) => ({ answer: `${c.ans}, निकटतम दहाई ${Math.round(c.ans / 10) * 10}`,
      textHi: `${c.hi} निकालिए और उसे निकटतम दहाई तक पूर्णांकित भी कीजिए।`,
      textEn: `Find ${c.en} and round it to the nearest ten.`,
      solutionHi: `${c.sol} निकटतम दहाई ${Math.round(c.ans / 10) * 10} है।` })),
    // Ank-yog jaanch (1000 se antar wala be-matlab band).
    mk((c) => { const whole = Math.abs(Math.round(c.ans));
      const digitSum = String(whole).split("").reduce((x, ch) => x + Number(ch), 0);
      return { answer: `${c.ans}, ${digitSum}`,
      textHi: `${c.hi} निकालिए और उसके निकटतम पूर्णांक के अंकों का योग भी बताइए।`,
      textEn: `Find ${c.en} and the digit sum of its nearest whole number.`,
      solutionHi: `${c.sol} निकटतम पूर्णांक ${whole}, अंकों का योग ${digitSum}।` }; }),
    mk((c) => { const th = Math.max(20, Math.round(c.ans / 10) * 10 + 10);
      return { answer: `${c.ans}, कथन ${c.ans < th ? "सही" : "गलत"}`,
      textHi: `कथन जाँचिए: "${c.hi} ${th} से छोटा है।" सही मान निकालकर बताइए कथन सही है या गलत।`,
      textEn: `Check: "${c.en} is less than ${th}." Find the value and judge.`,
      solutionHi: `${c.sol} मान ${c.ans} है, इसलिए कथन ${c.ans < th ? "सही" : "गलत"} है।` }; }),
    mk((c, r) => { const add = ri(r, 4, 20), sub = ri(r, 2, 9);
      return { answer: String(rd(c.ans + add - sub)),
      textHi: `${c.hi} में ${add} जोड़कर मिले मान में से ${sub} घटाने पर क्या मिलेगा?`,
      textEn: `Add ${add} to ${c.en}, then subtract ${sub}. Result?`,
      solutionHi: `${c.sol} (${c.ans} + ${add}) − ${sub} = ${rd(c.ans + add - sub)}।` }; }),
    // Bhaag-shesh jaanch: poornank maan ko chhoti sankhya se
    // bhaag, bhaagphal aur shesh dono (be-matlab baant band).
    mk((c, r) => { if (Number.isInteger(c.ans) && c.ans > 10) {
        const d = pick(r, [3, 4, 6, 7, 8, 9]);
        return { answer: `${Math.floor(c.ans / d)}, शेष ${c.ans % d}`,
        textHi: `${c.hi} को ${d} से भाग देने पर भागफल और शेष क्या होगा?`,
        textEn: `Divide ${c.en} by ${d}. Quotient and remainder?`,
        solutionHi: `${c.sol} ${c.ans} ÷ ${d} = ${Math.floor(c.ans / d)}, शेष ${c.ans % d}।` }; }
      const add = ri(r, 6, 30);
      return { answer: String(rd(c.ans + add)),
        textHi: `${c.hi} से ${add} अधिक संख्या कितनी होगी?`,
        textEn: `What number is ${add} more than ${c.en}?`,
        solutionHi: `${c.sol} ${c.ans} + ${add} = ${rd(c.ans + add)}।` }; }),
    // Dusre ka uttar kabhi rinatmak nahi (Batch A).
    mk((c, r) => { const k = c.ans > 16 ? 15 : Math.max(2, Math.floor(c.ans / 2));
      return { answer: String(rd(c.ans + (c.ans - k))),
      textHi: `पहले विद्यार्थी का उत्तर ${c.hi} है। दूसरे का उत्तर उससे ${k} कम है। दोनों उत्तरों का योग कितना है?`,
      textEn: `First answer is ${c.en}; second is ${k} less. Sum of both?`,
      solutionHi: `${c.sol} योग = ${c.ans} + ${rd(c.ans - k)} = ${rd(c.ans + c.ans - k)}।` }; }),
  ];
}

// Bank gehra (Batch A, point 1): 50 sawal ek chapter se banein,
// isliye har skill ke aur asal angle — do maan ki tulna/yog/antar,
// vibhajyata jaanch, dayra-andaza, ank ulta galti. Be-matlab
// wrapper nahi, har sawal usi skill ke core hisaab par hai.
// Sab classes ke liye ek hi system.
export function deepAngleTemplates3(
  skill: string, topicId: string, cls: number,
): DeepTemplate[] {
  const m = cls <= 5 ? 1 : cls <= 7 ? 2 : 3;
  const rd = (x: number) => Math.round(x * 100) / 100;
  const mk = (make: (c: Core, r: R, d: Difficulty) => Omit<DeepDraft, "topicId">): DeepTemplate =>
    (r, d) => ({ topicId, ...make(skillCore(skill, r, m), r, d) });
  const mk2 = (make: (a: Core, b: Core, r: R) => Omit<DeepDraft, "topicId">): DeepTemplate =>
    (r) => ({ topicId, ...make(skillCore(skill, r, m), skillCore(skill, r, m), r) });
  return [
    mk2((a, b) => { const big = Math.max(a.ans, b.ans);
      return { answer: `${big}, ${rd(Math.abs(a.ans - b.ans))}`,
        textHi: `${a.hi} और ${b.hi} — इन दोनों मानों में कौन-सा बड़ा है और अंतर कितना है?`,
        textEn: `Which is bigger, ${a.en} or ${b.en}, and what is the difference?`,
        solutionHi: `${a.sol} ${b.sol} बड़ा मान ${big}, अंतर ${rd(Math.abs(a.ans - b.ans))}।` }; }),
    mk2((a, b) => ({ answer: String(rd(a.ans + b.ans)),
      textHi: `${a.hi} और ${b.hi} का योग कितना होगा?`,
      textEn: `Sum of ${a.en} and ${b.en}?`,
      solutionHi: `${a.sol} ${b.sol} योग = ${a.ans} + ${b.ans} = ${rd(a.ans + b.ans)}।` })),
    mk2((a, b) => { const big = Math.max(a.ans, b.ans), small = Math.min(a.ans, b.ans);
      return { answer: String(rd(big - small)),
        textHi: `${a.hi} और ${b.hi} में बड़े मान में से छोटा मान घटाने पर कितना बचेगा?`,
        textEn: `Subtract the smaller from the bigger: ${a.en} and ${b.en}.`,
        solutionHi: `${a.sol} ${b.sol} ${big} − ${small} = ${rd(big - small)}।` }; }),
    // Vibhajyata jaanch: poornank maan 2/3/5 se bat-ta hai kya.
    mk((c, r) => { const d = pick(r, [2, 3, 5]);
      const whole = Math.round(c.ans);
      const yes = Number.isInteger(c.ans) && whole % d === 0;
      return { answer: `${c.ans}, ${yes ? "हाँ" : "नहीं"}`,
        textHi: `${c.hi} निकालिए और बताइए कि वह मान ${d} से पूरी तरह विभाज्य है या नहीं।`,
        textEn: `Find ${c.en}. Is it exactly divisible by ${d}?`,
        solutionHi: `${c.sol} ${yes ? `${whole} ÷ ${d} = ${whole / d}, पूरी तरह विभाज्य है।` : `मान ${d} से पूरी तरह नहीं बँटता।`}` }; }),
    // Dayra-andaza: maan kis dayre me hai, phir sahi maan.
    mk((c) => { const lo = Math.floor(c.ans / 50) * 50;
      return { answer: `${lo} से ${lo + 50} के बीच, ${c.ans}`,
        textHi: `पहले अंदाज़ा लगाइए कि ${c.hi} किस 50 वाले दायरे में आएगा, फिर सही मान निकालिए।`,
        textEn: `Estimate which block of 50 ${c.en} falls in, then find the exact value.`,
        solutionHi: `${c.sol} मान ${lo} से ${lo + 50} के बीच है।` }; }),
    // Galti pakdo dusra roop: ank ulta likha jawab.
    mk((c) => { const whole = Math.abs(Math.round(c.ans));
      const rev = Number(String(whole).split("").reverse().join(""));
      const wrong = rev !== whole ? rev : whole + 9;
      return { answer: String(c.ans),
        textHi: `गलती पकड़िए: एक विद्यार्थी ने ${c.hi} ${wrong} लिख दिया। सही मान कितना है?`,
        textEn: `A student wrote ${c.en} as ${wrong}. Correct value?`,
        solutionHi: c.sol }; }),
    // Kathan jaanch dusra roop: barabar hone ka kathan.
    mk((c, r) => { const claim = rd(c.ans + pick(r, [0, 4, -3].filter((x) => c.ans + x > 0)) || c.ans);
      return { answer: claim === c.ans ? "सही" : "गलत",
        textHi: `कथन जाँचिए: "${c.hi} ठीक ${claim} है।" कथन सही है या गलत?`,
        textEn: `Check: "${c.en} is exactly ${claim}." True or false?`,
        solutionHi: `${c.sol} इसलिए कथन ${claim === c.ans ? "सही" : "गलत"} है।` }; }),
    // Ulta jaanch: maan diya hai, core ka hisaab sahi hai kya —
    // bachcha ulta chal kar jaanche.
    mk((c, r) => { const add = ri(r, 3, 18);
      return { answer: String(rd(c.ans + add)),
        textHi: `${c.hi} से ${add} अधिक संख्या का मान कितना होगा? उल्टा चलकर जाँच भी कीजिए कि अंतर ${add} ही है।`,
        textEn: `Value of the number ${add} more than ${c.en}? Check the difference is ${add}.`,
        solutionHi: `${c.sol} ${c.ans} + ${add} = ${rd(c.ans + add)}, अंतर ${add} है।` }; }),
    // Teen maan me sabse bada (tulna ka gehra roop).
    mk2((a, b) => { const cAns = rd(Math.max(a.ans, b.ans) + 7);
      return { answer: String(cAns),
        textHi: `${a.hi}, ${b.hi} और संख्या ${cAns} — इन तीनों में सबसे बड़ा मान कौन-सा है?`,
        textEn: `Biggest of ${a.en}, ${b.en} and ${cAns}?`,
        solutionHi: `${a.sol} ${b.sol} सबसे बड़ा मान ${cAns} है।` }; }),
    // Yog ka andaza phir sahi (do-charan soch).
    mk2((a, b) => { const sum = rd(a.ans + b.ans);
      const est = Math.round(sum / 10) * 10;
      return { answer: `${est}, ${sum}`,
        textHi: `${a.hi} और ${b.hi} के योग का निकटतम दहाई तक अनुमान लगाइए और फिर सही योग भी निकालिए।`,
        textEn: `Estimate the sum of ${a.en} and ${b.en} to nearest ten, then find the exact sum.`,
        solutionHi: `${a.sol} ${b.sol} योग ${sum}, अनुमान ${est}।` }; }),
  ];
}

// Bank aur gehra (Batch A): kamzor skill (factor, mensuration,
// data) me bhi 50 pattern pure hon — aur asal soch wale angle.
export function deepAngleTemplates4(
  skill: string, topicId: string, cls: number,
): DeepTemplate[] {
  const m = cls <= 5 ? 1 : cls <= 7 ? 2 : 3;
  const rd = (x: number) => Math.round(x * 100) / 100;
  const mk = (make: (c: Core, r: R, d: Difficulty) => Omit<DeepDraft, "topicId">): DeepTemplate =>
    (r, d) => ({ topicId, ...make(skillCore(skill, r, m), r, d) });
  const mk2 = (make: (a: Core, b: Core, r: R) => Omit<DeepDraft, "topicId">): DeepTemplate =>
    (r) => ({ topicId, ...make(skillCore(skill, r, m), skillCore(skill, r, m), r) });
  return [
    mk2((a, b) => { const third = rd(Math.min(a.ans, b.ans) + 5);
      return { answer: String(rd(a.ans + b.ans + third)),
        textHi: `${a.hi}, ${b.hi} और संख्या ${third} — तीनों का कुल योग कितना होगा?`,
        textEn: `Total sum of ${a.en}, ${b.en} and ${third}?`,
        solutionHi: `${a.sol} ${b.sol} कुल योग = ${a.ans} + ${b.ans} + ${third} = ${rd(a.ans + b.ans + third)}।` }; }),
    mk2((a, b) => ({ answer: String(rd((a.ans + b.ans) / 2)),
      textHi: `${a.hi} और ${b.hi} — इन दोनों मानों का औसत कितना होगा?`,
      textEn: `Average of ${a.en} and ${b.en}?`,
      solutionHi: `${a.sol} ${b.sol} औसत = (${a.ans} + ${b.ans}) ÷ 2 = ${rd((a.ans + b.ans) / 2)}।` })),
    mk((c) => { const whole = Math.round(c.ans);
      if (Number.isInteger(c.ans) && whole > 3) {
        let count = 0;
        for (let d = 1; d <= whole; d++) if (whole % d === 0) count++;
        return { answer: `${c.ans}, ${count}`,
          textHi: `${c.hi} निकालिए और बताइए कि उस मान के कुल कितने गुणनखंड हैं।`,
          textEn: `Find ${c.en} and count its factors.`,
          solutionHi: `${c.sol} ${whole} के गुणनखंड कुल ${count} हैं।` }; }
      return { answer: `${c.ans}, ${Math.round(c.ans)}`,
        textHi: `${c.hi} निकालिए और उसका निकटतम पूर्णांक भी बताइए।`,
        textEn: `Find ${c.en} and its nearest whole number.`,
        solutionHi: `${c.sol} निकटतम पूर्णांक ${Math.round(c.ans)} है।` }; }),
    mk((c) => { const even = Number.isInteger(c.ans) && c.ans % 2 === 0;
      return { answer: even ? "सही" : "गलत",
        textHi: `कथन जाँचिए: "${c.hi} एक सम संख्या है।" कथन सही है या गलत?`,
        textEn: `Check: "${c.en} is an even number." True or false?`,
        solutionHi: `${c.sol} इसलिए कथन ${even ? "सही" : "गलत"} है।` }; }),
    mk((c) => { const wrong = rd(c.ans * 2);
      return { answer: String(c.ans),
        textHi: `गलती पकड़िए: एक विद्यार्थी ने ${c.hi} ${wrong} लिखा, जो सही मान का दोगुना है। सही मान कितना है?`,
        textEn: `A student wrote ${c.en} as ${wrong}, double the correct value. Correct value?`,
        solutionHi: c.sol }; }),
    mk((c) => { const lo = Math.floor(c.ans / 100) * 100;
      return { answer: `${lo} से ${lo + 100} के बीच, ${c.ans}`,
        textHi: `पहले अंदाज़ा लगाइए कि ${c.hi} किस 100 वाले दायरे में आएगा, फिर सही मान निकालिए।`,
        textEn: `Estimate which block of 100 ${c.en} falls in, then find the exact value.`,
        solutionHi: `${c.sol} मान ${lo} से ${lo + 100} के बीच है।` }; }),
    mk((c, r) => { const k = ri(r, 4, 25);
      return { answer: String(c.ans),
        textHi: `किसी संख्या में से ${k} घटाने पर ${c.hi} मिलता है। वह संख्या ${c.hi} से कितनी अधिक है और ${c.hi} का मान कितना है?`,
        textEn: `Subtracting ${k} from a number gives ${c.en}. How much more is that number, and what is ${c.en}?`,
        solutionHi: `${c.sol} वह संख्या ${k} अधिक है।` }; }),
    mk((c) => { const whole = Math.abs(Math.round(c.ans));
      const rev = Number(String(whole).split("").reverse().join(""));
      return { answer: `${c.ans}, ${Math.abs(rev - whole)}`,
        textHi: `${c.hi} निकालिए। उसके निकटतम पूर्णांक के अंक उलटने से बनी संख्या और उस पूर्णांक का अंतर कितना है?`,
        textEn: `Find ${c.en}. Difference between its nearest whole number and the number with digits reversed?`,
        solutionHi: `${c.sol} पूर्णांक ${whole}, उलटी संख्या ${rev}, अंतर ${Math.abs(rev - whole)}।` }; }),
    mk2((a, b) => { const sum = rd(a.ans + b.ans);
      const th = Math.round(sum / 10) * 10;
      return { answer: sum > th ? "हाँ" : "नहीं",
        textHi: `कथन जाँचिए: "${a.hi} और ${b.hi} का योग ${th} से अधिक है।" हाँ या नहीं में उत्तर दीजिए।`,
        textEn: `Is the sum of ${a.en} and ${b.en} more than ${th}? Yes or no.`,
        solutionHi: `${a.sol} ${b.sol} योग ${sum} है, ${th} से ${sum > th ? "अधिक" : "अधिक नहीं"}।` }; }),
    mk2((a, b) => { const diff = rd(Math.abs(a.ans - b.ans));
      const est = Math.round(diff / 10) * 10;
      return { answer: `${est}, ${diff}`,
        textHi: `${a.hi} और ${b.hi} के अंतर का निकटतम दहाई तक अनुमान लगाइए और फिर सही अंतर भी निकालिए।`,
        textEn: `Estimate the difference of ${a.en} and ${b.en} to nearest ten, then find the exact difference.`,
        solutionHi: `${a.sol} ${b.sol} अंतर ${diff}, अनुमान ${est}।` }; }),
  ];
}

// Bank gehra aakhiri parat (Batch A): har skill ke 6 aur angle.
export function deepAngleTemplates5(
  skill: string, topicId: string, cls: number,
): DeepTemplate[] {
  const m = cls <= 5 ? 1 : cls <= 7 ? 2 : 3;
  const rd = (x: number) => Math.round(x * 100) / 100;
  const mk = (make: (c: Core, r: R, d: Difficulty) => Omit<DeepDraft, "topicId">): DeepTemplate =>
    (r, d) => ({ topicId, ...make(skillCore(skill, r, m), r, d) });
  const mk2 = (make: (a: Core, b: Core, r: R) => Omit<DeepDraft, "topicId">): DeepTemplate =>
    (r) => ({ topicId, ...make(skillCore(skill, r, m), skillCore(skill, r, m), r) });
  return [
    mk2((a, b) => { const big = Math.max(a.ans, b.ans), small = Math.min(a.ans, b.ans);
      return { answer: `${rd(big + small)}, ${rd(big - small)}`,
        textHi: `${a.hi} और ${b.hi} का योग और अंतर दोनों निकालिए।`,
        textEn: `Find both the sum and the difference of ${a.en} and ${b.en}.`,
        solutionHi: `${a.sol} ${b.sol} योग ${rd(big + small)}, अंतर ${rd(big - small)}।` }; }),
    mk((c, r) => { const k = pick(r, [10, 100]);
      return { answer: String(rd(c.ans + k)),
        textHi: `${c.hi} में ${k} जोड़ने पर नई संख्या कितनी बनेगी? स्थान-मान से सोचिए।`,
        textEn: `Add ${k} to ${c.en}. New value? Think by place value.`,
        solutionHi: `${c.sol} ${c.ans} + ${k} = ${rd(c.ans + k)}।` }; }),
    mk((c) => { const whole = Math.round(c.ans);
      const odd = Number.isInteger(c.ans) && whole % 2 !== 0;
      return { answer: odd ? "सही" : "गलत",
        textHi: `कथन जाँचिए: "${c.hi} एक विषम संख्या है।" कथन सही है या गलत?`,
        textEn: `Check: "${c.en} is an odd number." True or false?`,
        solutionHi: `${c.sol} इसलिए कथन ${odd ? "सही" : "गलत"} है।` }; }),
    mk2((a, b) => { const avg = rd((a.ans + b.ans) / 2);
      const th = Math.round(avg / 10) * 10;
      return { answer: avg > th ? "हाँ" : "नहीं",
        textHi: `कथन जाँचिए: "${a.hi} और ${b.hi} का औसत ${th} से अधिक है।" हाँ या नहीं में उत्तर दीजिए।`,
        textEn: `Is the average of ${a.en} and ${b.en} more than ${th}? Yes or no.`,
        solutionHi: `${a.sol} ${b.sol} औसत ${avg} है।` }; }),
    mk((c, r) => { const wrong = rd(c.ans + pick(r, [1, 3, 11]));
      return { answer: String(c.ans),
        textHi: `गलती पकड़िए: एक विद्यार्थी ने ${c.hi} ${wrong} लिखा। सही मान कितना है?`,
        textEn: `A student wrote ${c.en} as ${wrong}. Correct value?`,
        solutionHi: c.sol }; }),
    mk2((a, b) => { const small = Math.min(a.ans, b.ans);
      return { answer: `${small}, ${rd(Math.abs(a.ans - b.ans))}`,
        textHi: `${a.hi} और ${b.hi} में छोटा मान कौन-सा है और वह बड़े मान से कितना कम है?`,
        textEn: `Smaller of ${a.en} and ${b.en}, and how much less is it?`,
        solutionHi: `${a.sol} ${b.sol} छोटा मान ${small}, अंतर ${rd(Math.abs(a.ans - b.ans))}।` }; }),
  ];
}
