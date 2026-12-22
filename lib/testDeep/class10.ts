// Class 10 Test Paper ke gehre sawal-template (RD Sharma level, apne
// sawal — book se copy nahi). Har template apna purana chapter topicId
// rakhta hai (lib/syllabus.ts CHAPTERS); generator topicMap se use RD
// sub-topic me badal deta hai. Jawab numeric/chhota MCQ-able hai —
// karan/siddh/tareeka wala sawal ek bhi nahi, trig identities me bhi
// sirf maan nikaalne wale sawal hain. Figure nahi.
import type { Difficulty } from "../types";

export interface TestDraft {
  topicId: string; textHi: string; textEn: string;
  answer: string; solutionHi: string; solutionEn?: string;
}
type R = () => number;
export type TestTemplate = (r: R, d: Difficulty) => TestDraft;

const ri = (r: R, lo: number, hi: number) =>
  lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, a: T[]): T => a[Math.floor(r() * a.length)];
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** Kata hua bhinn roop: fr(6,4) = "3/2", fr(4,2) = "2". */
const fr = (n: number, d: number): string => {
  const g = gcd(Math.abs(n), Math.abs(d)) || 1;
  const nn = n / g, dd = d / g;
  return dd === 1 ? String(nn) : `${nn}/${dd}`;
};
/** Dashamlav 2 ank tak gol, faltu shunya hata kar. */
const dec = (x: number): string => {
  const v = Math.round(x * 100) / 100;
  return Number.isInteger(v) ? String(v) : String(v);
};
const q = (topicId: string, textHi: string, textEn: string,
  answer: string, solutionHi: string): TestDraft =>
  ({ topicId, textHi, textEn, answer, solutionHi });
/** ax² + bx + c roop, chinh sahi jagah par. */
const poly = (a: number, b: number, c: number): string => {
  const head = a === 1 ? "x²" : a === -1 ? "−x²" : `${a}x²`;
  const mid = b === 0 ? "" : b > 0 ? ` + ${b === 1 ? "" : b}x` : ` − ${b === -1 ? "" : -b}x`;
  const tail = c === 0 ? "" : c > 0 ? ` + ${c}` : ` − ${-c}`;
  return head + mid + tail;
};
/** Samkon tribhuj ki teen bhujayein (lamb, aadhaar, karn). */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13],
  [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [20, 21, 29],
];

// ---------------------------------------------------------------- ch05
// Arithmetic Progressions — 44 template (nth 19, sum 13, word 12).
const CH05: TestTemplate[] = [
  // N1: a, d se nva pad
  (r, d) => { const a = ri(r, 2, 6 + 3 * d), dd = ri(r, 2, 3 + d), n = ri(r, 7, 10 + 3 * d);
    const ans = a + (n - 1) * dd;
    return q("ch05-nth",
      `एक समांतर श्रेढ़ी का पहला पद ${a} और सार्व अंतर ${dd} है। इसका ${n}वाँ पद कितना होगा?`,
      `The first term of an AP is ${a} and its common difference is ${dd}. What is its ${n}th term?`,
      String(ans),
      `nवाँ पद = a + (n−1)d = ${a} + ${n - 1}×${dd} = ${ans}।`); },
  // N2: a, d, antim pad se padon ki sankhya (ulta)
  (r, d) => { const a = ri(r, 3, 9 + 2 * d), dd = ri(r, 2, 3 + d), n = ri(r, 8, 12 + 3 * d);
    const last = a + (n - 1) * dd;
    return q("ch05-nth",
      `एक परिमित समांतर श्रेढ़ी का पहला पद ${a}, सार्व अंतर ${dd} और अंतिम पद ${last} है। इसमें कुल पदों की संख्या कितनी होगी?`,
      `A finite AP has first term ${a}, common difference ${dd} and last term ${last}. How many terms does it have in all?`,
      String(n),
      `अंतिम पद = a + (n−1)d से ${last} = ${a} + (n−1)×${dd}, इसलिए n−1 = ${n - 1} और n = ${n}।`); },
  // N3: do padon se सार्व अंतर
  (r, d) => { const a = ri(r, 2, 8 + 2 * d), dd = ri(r, 2, 4 + d);
    const p = ri(r, 2, 5), gap = ri(r, 3, 6), qq = p + gap;
    const ap = a + (p - 1) * dd, aq = a + (qq - 1) * dd;
    return q("ch05-nth",
      `किसी समांतर श्रेढ़ी का ${p}वाँ पद ${ap} और ${qq}वाँ पद ${aq} है। सार्व अंतर कितना होगा?`,
      `The ${p}th term of an AP is ${ap} and its ${qq}th term is ${aq}. What is the common difference?`,
      String(dd),
      `दोनों पदों का अंतर ${aq} − ${ap} = ${aq - ap} है और यह ${gap} चरणों में बना है, इसलिए d = ${aq - ap}/${gap} = ${dd}।`); },
  // N4: ek pad aur d se aage ka pad
  (r, d) => { const a = ri(r, 2, 7 + 2 * d), dd = ri(r, 2, 4 + d);
    const p = ri(r, 3, 6), gap = ri(r, 4, 8), qq = p + gap;
    const ap = a + (p - 1) * dd, aq = a + (qq - 1) * dd;
    return q("ch05-nth",
      `एक समांतर श्रेढ़ी का ${p}वाँ पद ${ap} है और सार्व अंतर ${dd} है। ${qq}वाँ पद कितना होगा?`,
      `The ${p}th term of an AP is ${ap} and the common difference is ${dd}. What is the ${qq}th term?`,
      String(aq),
      `${p}वें पद से ${qq}वें पद तक ${gap} चरण हैं, इसलिए ${qq}वाँ पद = ${ap} + ${gap}×${dd} = ${aq}।`); },
  // N5: do padon se pehla pad (ulta)
  (r, d) => { const a = ri(r, 2, 9 + 2 * d), dd = ri(r, 2, 3 + d);
    const p = ri(r, 3, 5), qq = p + ri(r, 3, 5);
    const ap = a + (p - 1) * dd, aq = a + (qq - 1) * dd;
    return q("ch05-nth",
      `किसी समांतर श्रेढ़ी का ${p}वाँ पद ${ap} तथा ${qq}वाँ पद ${aq} है। पहला पद कितना होगा?`,
      `The ${p}th term of an AP is ${ap} and the ${qq}th term is ${aq}. What is the first term?`,
      String(a),
      `पहले d = (${aq} − ${ap})/${qq - p} = ${dd}। फिर पहला पद = ${ap} − ${p - 1}×${dd} = ${a}।`); },
  // N6: kaun-sa pad diye maan ke barabar
  (r, d) => { const a = ri(r, 4, 10 + 2 * d), dd = ri(r, 3, 4 + d), n = ri(r, 9, 14 + 3 * d);
    const target = a + (n - 1) * dd;
    return q("ch05-nth",
      `समांतर श्रेढ़ी ${a}, ${a + dd}, ${a + 2 * dd}, … का कौन-सा पद ${target} के बराबर होगा?`,
      `Which term of the AP ${a}, ${a + dd}, ${a + 2 * dd}, … is equal to ${target}?`,
      `${n}वाँ पद`,
      `a + (n−1)d = ${target} से ${a} + (n−1)×${dd} = ${target}, इसलिए n−1 = ${n - 1} और n = ${n}।`); },
  // N7: beech ka pad (visham pad-sankhya)
  (r, d) => { const a = ri(r, 2, 8 + 2 * d), dd = ri(r, 2, 4 + d), k = ri(r, 5, 8 + d);
    const n = 2 * k + 1, mid = a + k * dd;
    return q("ch05-nth",
      `एक समांतर श्रेढ़ी में कुल ${n} पद हैं। पहला पद ${a} और सार्व अंतर ${dd} है। ठीक बीच वाला पद कितना होगा?`,
      `An AP has ${n} terms in all. Its first term is ${a} and common difference is ${dd}. What is the exact middle term?`,
      String(mid),
      `बीच वाला पद ${k + 1}वाँ है, इसलिए उसका मान = ${a} + ${k}×${dd} = ${mid}।`); },
  // N8: antim se kva pad
  (r, d) => { const a = ri(r, 2, 8 + 2 * d), dd = ri(r, 2, 4 + d);
    const n = ri(r, 15, 20 + 3 * d), k = ri(r, 3, 6);
    const ans = a + (n - k) * dd;
    return q("ch05-nth",
      `एक समांतर श्रेढ़ी का पहला पद ${a}, सार्व अंतर ${dd} और कुल पद ${n} हैं। अंतिम पद से गिनने पर ${k}वाँ पद कितना होगा?`,
      `An AP has first term ${a}, common difference ${dd} and ${n} terms in all. Counting from the last term, what is the ${k}th term?`,
      String(ans),
      `अंतिम से ${k}वाँ पद शुरुआत से ${n - k + 1}वाँ पद है, इसलिए मान = ${a} + ${n - k}×${dd} = ${ans}।`); },
  // N9: ghat-ti AP me pehla rinatmak pad
  (r, d) => { const m = ri(r, 2, 3 + d), nf = ri(r, 6, 10 + 2 * d), rem = ri(r, 0, m - 1);
    const a = (nf - 2) * m + rem;
    return q("ch05-nth",
      `समांतर श्रेढ़ी ${a}, ${a - m}, ${a - 2 * m}, … का पहला ऋणात्मक पद कौन-सा होगा?`,
      `Which term of the AP ${a}, ${a - m}, ${a - 2 * m}, … is the first negative term?`,
      `${nf}वाँ पद`,
      `हर पद ${m} घटता है। ${nf - 1}वाँ पद ${rem} है और उसके बाद वाला पद ${rem - m} हो जाता है, इसलिए पहला ऋणात्मक पद ${nf}वाँ है।`); },
  // N10: do AP ke pad kab barabar
  (r, d) => { const a1 = ri(r, 3, 8 + d), d2 = ri(r, 2, 3 + d), d1 = d2 + ri(r, 2, 4);
    const n0 = ri(r, 6, 10 + 2 * d), a2 = a1 + (n0 - 1) * (d1 - d2);
    return q("ch05-nth",
      `पहली समांतर श्रेढ़ी का पहला पद ${a1} और सार्व अंतर ${d1} है। दूसरी समांतर श्रेढ़ी का पहला पद ${a2} और सार्व अंतर ${d2} है। दोनों के कौन-से नंबर वाले पद आपस में बराबर होंगे?`,
      `The first AP has first term ${a1} and common difference ${d1}. The second AP has first term ${a2} and common difference ${d2}. For which term number will the two APs have equal terms?`,
      `${n0}वाँ पद`,
      `बराबरी की शर्त ${a1} + (n−1)×${d1} = ${a2} + (n−1)×${d2} है। हल करने पर n−1 = ${n0 - 1}, इसलिए n = ${n0}।`); },
  // N11: do padon ka yog, a aur d diye
  (r, d) => { const a = ri(r, 2, 8 + 2 * d), dd = ri(r, 2, 4 + d);
    const p = ri(r, 4, 7), qq = p + ri(r, 3, 6);
    const ap = a + (p - 1) * dd, aq = a + (qq - 1) * dd;
    return q("ch05-nth",
      `एक समांतर श्रेढ़ी का पहला पद ${a} और सार्व अंतर ${dd} है। इसके ${p}वें पद तथा ${qq}वें पद का योग कितना होगा?`,
      `An AP has first term ${a} and common difference ${dd}. What is the sum of its ${p}th term and ${qq}th term?`,
      String(ap + aq),
      `${p}वाँ पद = ${a} + ${p - 1}×${dd} = ${ap} और ${qq}वाँ पद = ${a} + ${qq - 1}×${dd} = ${aq}। योग = ${ap} + ${aq} = ${ap + aq}।`); },
  // N12: do padon ka yog diya, d diya, a nikaalo (ulta)
  (r, d) => { const a = ri(r, 3, 10 + 2 * d), dd = ri(r, 2, 4 + d);
    const p = ri(r, 3, 6), qq = p + ri(r, 4, 7);
    const s = 2 * a + (p + qq - 2) * dd;
    return q("ch05-nth",
      `किसी समांतर श्रेढ़ी के ${p}वें पद तथा ${qq}वें पद का योग ${s} है और सार्व अंतर ${dd} है। पहला पद कितना होगा?`,
      `The sum of the ${p}th term and the ${qq}th term of an AP is ${s} and the common difference is ${dd}. What is the first term?`,
      String(a),
      `योग = 2a + (${p} + ${qq} − 2)d होता है, इसलिए 2a = ${s} − ${p + qq - 2}×${dd} = ${2 * a} और a = ${a}।`); },
  // N13: ek pad dusre ka doguna, d diya, a nikaalo
  (r, d) => { const dd = ri(r, 2, 4 + d), qq = ri(r, 2, 4), t = ri(r, 1, 4);
    const p = 2 * qq - 1 + t, a = t * dd;
    return q("ch05-nth",
      `एक समांतर श्रेढ़ी का ${p}वाँ पद उसके ${qq}वें पद का दोगुना है। सार्व अंतर ${dd} है। पहला पद कितना होगा?`,
      `The ${p}th term of an AP is twice its ${qq}th term. The common difference is ${dd}. What is the first term?`,
      String(a),
      `शर्त a + ${p - 1}d = 2(a + ${qq - 1}d) से a = ${t}d मिलता है, इसलिए a = ${t}×${dd} = ${a}।`); },
  // N14: teen sankhyayein AP me, yog aur failaav se sabse chhoti
  (r, d) => { const dd = ri(r, 3, 5 + d), mid = dd + ri(r, 4, 10 + 3 * d);
    return q("ch05-nth",
      `समांतर श्रेढ़ी में तीन संख्याओं का योग ${3 * mid} है। सबसे बड़ी संख्या सबसे छोटी संख्या से ${2 * dd} अधिक है। सबसे छोटी संख्या कितनी होगी?`,
      `Three numbers in an AP have sum ${3 * mid}. The largest number is ${2 * dd} more than the smallest. What is the smallest number?`,
      String(mid - dd),
      `बीच वाली संख्या = ${3 * mid}/3 = ${mid}। बड़ी-छोटी का अंतर सार्व अंतर का दोगुना है, इसलिए सार्व अंतर = ${dd} और सबसे छोटी संख्या = ${mid} − ${dd} = ${mid - dd}।`); },
  // N15: beech me samaantar maadhya, dusra maadhya
  (r, d) => { const a = ri(r, 4, 12 + 3 * d), dd = ri(r, 2, 4 + d), k = ri(r, 3, 5);
    const b = a + (k + 1) * dd;
    return q("ch05-nth",
      `${a} तथा ${b} के बीच ${k} समांतर माध्य रखे गए हैं। इनमें दूसरा माध्य कितना होगा?`,
      `${k} arithmetic means are inserted between ${a} and ${b}. What is the second of these means?`,
      String(a + 2 * dd),
      `कुल ${k + 2} पद बनते हैं और सार्व अंतर = (${b} − ${a})/${k + 1} = ${dd}। दूसरा माध्य = ${a} + 2×${dd} = ${a + 2 * dd}।`); },
  // N16: suchi me gayab pad
  (r, d) => { const a = ri(r, 3, 12 + 3 * d), dd = ri(r, 3, 5 + d);
    return q("ch05-nth",
      `समांतर श्रेढ़ी ${a}, ${a + dd}, ?, ${a + 3 * dd} में प्रश्नचिह्न वाली जगह पर कौन-सी संख्या आएगी?`,
      `In the AP ${a}, ${a + dd}, ?, ${a + 3 * dd}, which number will come in place of the question mark?`,
      String(a + 2 * dd),
      `सार्व अंतर ${dd} है, इसलिए गायब पद = ${a + dd} + ${dd} = ${a + 2 * dd}।`); },
  // N17: pehle teen pad suchi se aage ka pad
  (r, d) => { const a = ri(r, 2, 9 + 2 * d), dd = ri(r, 3, 5 + d), k = ri(r, 9, 13 + 2 * d);
    const ans = a + (k - 1) * dd;
    return q("ch05-nth",
      `समांतर श्रेढ़ी ${a}, ${a + dd}, ${a + 2 * dd}, … का ${k}वाँ पद कितना होगा?`,
      `What is the ${k}th term of the AP ${a}, ${a + dd}, ${a + 2 * dd}, …?`,
      String(ans),
      `सार्व अंतर ${dd} है, इसलिए ${k}वाँ पद = ${a} + ${k - 1}×${dd} = ${ans}।`); },
  // N18: a_n ke sutra se pad ka maan
  (r, d) => { const p = ri(r, 3, 5 + d), qq = ri(r, 1, 9), k = ri(r, 8, 12 + 2 * d);
    const ans = p * k + qq;
    return q("ch05-nth",
      `किसी समांतर श्रेढ़ी के nवें पद का सूत्र aₙ = ${p}n + ${qq} है। इसका ${k}वाँ पद कितना होगा?`,
      `The nth term of an AP is given by aₙ = ${p}n + ${qq}. What is its ${k}th term?`,
      String(ans),
      `n = ${k} रखने पर ${k}वाँ पद = ${p}×${k} + ${qq} = ${ans}।`); },
  // N19: galti wala jawab pehchanna (sahi maan)
  (r, d) => { const a = ri(r, 3, 9 + 2 * d), dd = ri(r, 3, 5 + d), n = ri(r, 8, 12 + 2 * d);
    const ans = a + (n - 1) * dd, wrong = ans + pick(r, [-1, 1]) * ri(r, 2, 9);
    return q("ch05-nth",
      `एक विद्यार्थी ने समांतर श्रेढ़ी ${a}, ${a + dd}, ${a + 2 * dd}, … का ${n}वाँ पद ${wrong} लिखा। सही मान कितना होगा?`,
      `A student wrote the ${n}th term of the AP ${a}, ${a + dd}, ${a + 2 * dd}, … as ${wrong}. What is the correct value?`,
      String(ans),
      `सार्व अंतर ${dd} है, इसलिए ${n}वाँ पद = ${a} + ${n - 1}×${dd} = ${ans}। विद्यार्थी का मान ${wrong} गलत है।`); },
  // S1: a, d, n se yog
  (r, d) => { const a = ri(r, 2, 8 + 2 * d), dd = ri(r, 2, 4 + d), n = ri(r, 8, 12 + 2 * d);
    const s = (n * (2 * a + (n - 1) * dd)) / 2;
    return q("ch05-sum",
      `एक समांतर श्रेढ़ी का पहला पद ${a} और सार्व अंतर ${dd} है। इसके पहले ${n} पदों का योग कितना होगा?`,
      `An AP has first term ${a} and common difference ${dd}. What is the sum of its first ${n} terms?`,
      String(s),
      `योग = n/2 × (2a + (n−1)d) = ${n}/2 × (${2 * a} + ${n - 1}×${dd}) = ${s}।`); },
  // S2: a, l, n se yog
  (r, d) => { const a = ri(r, 3, 10 + 2 * d), dd = ri(r, 2, 4 + d), n = 2 * ri(r, 5, 8 + d);
    const l = a + (n - 1) * dd, s = (n * (a + l)) / 2;
    return q("ch05-sum",
      `एक परिमित समांतर श्रेढ़ी का पहला पद ${a}, अंतिम पद ${l} और कुल पद ${n} हैं। सभी पदों का योग कितना होगा?`,
      `A finite AP has first term ${a}, last term ${l} and ${n} terms in all. What is the sum of all its terms?`,
      String(s),
      `योग = n/2 × (पहला पद + अंतिम पद) = ${n}/2 × (${a} + ${l}) = ${s}।`); },
  // S3: yog diya, a aur d diye, n nikaalo (ulta yog)
  (r, d) => { const a = ri(r, 2, 8 + 2 * d), dd = ri(r, 2, 4 + d), n = ri(r, 8, 12 + 2 * d);
    const s = (n * (2 * a + (n - 1) * dd)) / 2;
    return q("ch05-sum",
      `किसी समांतर श्रेढ़ी का पहला पद ${a} और सार्व अंतर ${dd} है। कितने पदों का योग ${s} होगा?`,
      `An AP has first term ${a} and common difference ${dd}. The sum of how many terms will be ${s}?`,
      `${n} पद`,
      `जाँच: ${n} पदों का योग = ${n}/2 × (${2 * a} + ${n - 1}×${dd}) = ${s}। इसलिए पदों की संख्या ${n} है।`); },
  // S4: S_n ke sutra se pehla pad
  (r, d) => { const p = ri(r, 2, 4 + d), qq = ri(r, 1, 8);
    return q("ch05-sum",
      `किसी समांतर श्रेढ़ी के पहले n पदों का योग Sₙ = ${p}n² + ${qq}n है। पहला पद कितना होगा?`,
      `The sum of the first n terms of an AP is Sₙ = ${p}n² + ${qq}n. What is the first term?`,
      String(p + qq),
      `पहला पद S₁ के बराबर होता है। n = 1 रखने पर S₁ = ${p} + ${qq} = ${p + qq}।`); },
  // S5: do alag yogon se सार्व अंतर
  (r, d) => { const a = ri(r, 2, 8 + 2 * d), dd = ri(r, 2, 4 + d);
    const p = ri(r, 5, 7), qq = p + ri(r, 4, 6);
    const sp = (p * (2 * a + (p - 1) * dd)) / 2, sq = (qq * (2 * a + (qq - 1) * dd)) / 2;
    return q("ch05-sum",
      `किसी समांतर श्रेढ़ी के पहले ${p} पदों का योग ${sp} है और पहले ${qq} पदों का योग ${sq} है। सार्व अंतर कितना होगा?`,
      `The sum of the first ${p} terms of an AP is ${sp} and the sum of its first ${qq} terms is ${sq}. What is the common difference?`,
      String(dd),
      `योग के सूत्र से दो समीकरण बनते हैं: ${p}a + ${(p * (p - 1)) / 2}d = ${sp} तथा ${qq}a + ${(qq * (qq - 1)) / 2}d = ${sq}। हल करने पर d = ${dd} मिलता है।`); },
  // S6: yog se pad (S_n − S_{n-1})
  (r, d) => { const a = ri(r, 2, 8 + 2 * d), dd = ri(r, 2, 4 + d), n = ri(r, 9, 14 + 2 * d);
    const sn = (n * (2 * a + (n - 1) * dd)) / 2;
    const sn1 = ((n - 1) * (2 * a + (n - 2) * dd)) / 2;
    return q("ch05-sum",
      `किसी समांतर श्रेढ़ी के पहले ${n} पदों का योग ${sn} है और पहले ${n - 1} पदों का योग ${sn1} है। ${n}वाँ पद कितना होगा?`,
      `The sum of the first ${n} terms of an AP is ${sn} and the sum of its first ${n - 1} terms is ${sn1}. What is the ${n}th term?`,
      String(sn - sn1),
      `${n}वाँ पद दोनों योगों के अंतर के बराबर होता है, इसलिए ${n}वाँ पद = ${sn} − ${sn1} = ${sn - sn1}।`); },
  // S7: k ke pehle n gunajon ka yog
  (r, d) => { const k = ri(r, 3, 6 + d), n = ri(r, 10, 16 + 3 * d);
    const s = (k * n * (n + 1)) / 2;
    return q("ch05-sum",
      `${k} के पहले ${n} गुणजों का योग कितना होगा?`,
      `What is the sum of the first ${n} multiples of ${k}?`,
      String(s),
      `गुणज ${k}, ${2 * k}, ${3 * k}, … एक समांतर श्रेढ़ी है। योग = ${n}/2 × (${2 * k} + ${n - 1}×${k}) = ${s}।`); },
  // S8: do sankhyaon ke beech k se vibhaajya sankhyaon ka yog
  (r, d) => { const k = ri(r, 4, 7 + d), t = ri(r, 4, 8), c = ri(r, 8, 12 + 2 * d);
    const first = k * t, last = first + (c - 1) * k;
    const lo = first - ri(r, 1, k - 1), hi = last + ri(r, 0, k - 1);
    const s = (c * (first + last)) / 2;
    return q("ch05-sum",
      `${lo} से ${hi} तक की संख्याओं में ${k} से विभाज्य संख्याओं का योग कितना होगा?`,
      `What is the sum of the numbers from ${lo} to ${hi} that are divisible by ${k}?`,
      String(s),
      `ऐसी संख्याएँ ${first} से ${last} तक कुल ${c} हैं। योग = ${c}/2 × (${first} + ${last}) = ${s}।`); },
  // S9: do ankon wali vibhaajya sankhyaon ka yog
  (r, d) => { const k = ri(r, 3, 6 + d);
    let first = k; while (first < 10) first += k;
    let last = 99; while (last % k !== 0) last--;
    const c = (last - first) / k + 1, s = (c * (first + last)) / 2;
    return q("ch05-sum",
      `दो अंकों वाली उन संख्याओं का योग कितना होगा जो ${k} से विभाज्य हैं?`,
      `What is the sum of the two-digit numbers that are divisible by ${k}?`,
      String(s),
      `ऐसी संख्याएँ ${first} से ${last} तक कुल ${c} हैं। योग = ${c}/2 × (${first} + ${last}) = ${s}।`); },
  // S10: pehle n padon ka ausat
  (r, d) => { const a = ri(r, 3, 10 + 2 * d), dd = ri(r, 2, 4 + d), n = ri(r, 9, 15 + 2 * d);
    const l = a + (n - 1) * dd, mean = (a + l) / 2;
    return q("ch05-sum",
      `एक समांतर श्रेढ़ी का पहला पद ${a} और सार्व अंतर ${dd} है। इसके पहले ${n} पदों का औसत कितना होगा?`,
      `An AP has first term ${a} and common difference ${dd}. What is the average of its first ${n} terms?`,
      dec(mean),
      `अंतिम पद = ${a} + ${n - 1}×${dd} = ${l}। औसत = (${a} + ${l})/2 = ${dec(mean)}।`); },
  // S11: yog, a, n diye — d nikaalo (ulta)
  (r, d) => { const a = ri(r, 2, 8 + 2 * d), dd = ri(r, 2, 4 + d), n = ri(r, 8, 12 + 2 * d);
    const s = (n * (2 * a + (n - 1) * dd)) / 2;
    return q("ch05-sum",
      `किसी समांतर श्रेढ़ी के पहले ${n} पदों का योग ${s} है और पहला पद ${a} है। सार्व अंतर कितना होगा?`,
      `The sum of the first ${n} terms of an AP is ${s} and its first term is ${a}. What is the common difference?`,
      String(dd),
      `योग के सूत्र से ${s} = ${n}/2 × (${2 * a} + ${n - 1}d)। हल करने पर d = ${dd} मिलता है।`); },
  // S12: yog, d, n diye — a nikaalo (ulta)
  (r, d) => { const a = ri(r, 3, 10 + 2 * d), dd = ri(r, 2, 4 + d), n = ri(r, 8, 12 + 2 * d);
    const s = (n * (2 * a + (n - 1) * dd)) / 2;
    return q("ch05-sum",
      `किसी समांतर श्रेढ़ी के पहले ${n} पदों का योग ${s} है और सार्व अंतर ${dd} है। पहला पद कितना होगा?`,
      `The sum of the first ${n} terms of an AP is ${s} and its common difference is ${dd}. What is the first term?`,
      String(a),
      `योग के सूत्र से ${s} = ${n}/2 × (2a + ${n - 1}×${dd})। हल करने पर a = ${a} मिलता है।`); },
  // S13: pve se qve pad tak ka yog
  (r, d) => { const a = ri(r, 2, 8 + 2 * d), dd = ri(r, 2, 4 + d);
    const p = ri(r, 4, 7), qq = p + ri(r, 5, 8), c = qq - p + 1;
    const ap = a + (p - 1) * dd, aq = a + (qq - 1) * dd, s = (c * (ap + aq)) / 2;
    return q("ch05-sum",
      `एक समांतर श्रेढ़ी का पहला पद ${a} और सार्व अंतर ${dd} है। इसके ${p}वें पद से ${qq}वें पद तक के सभी पदों का योग कितना होगा?`,
      `An AP has first term ${a} and common difference ${dd}. What is the sum of all terms from its ${p}th term to its ${qq}th term?`,
      String(s),
      `${p}वाँ पद ${ap} और ${qq}वाँ पद ${aq} है, बीच में कुल ${c} पद हैं। योग = ${c}/2 × (${ap} + ${aq}) = ${s}।`); },
  // W1: bachat — kul bachat
  (r, d) => { const a = 100 * ri(r, 3, 6 + d), dd = 50 * ri(r, 1, 3 + d), n = ri(r, 8, 12);
    const s = (n * (2 * a + (n - 1) * dd)) / 2;
    return q("ch05-word",
      `एक व्यक्ति पहले महीने ₹${a} बचाता है और हर अगले महीने बचत ₹${dd} बढ़ा देता है। ${n} महीनों में उसकी कुल बचत कितनी होगी?`,
      `A person saves ₹${a} in the first month and increases the saving by ₹${dd} every next month. What will be the total saving in ${n} months?`,
      `₹${s}`,
      `महीने की बचत समांतर श्रेढ़ी है। कुल बचत = ${n}/2 × (${2 * a} + ${n - 1}×${dd}) = ₹${s}।`); },
  // W2: bachat — lakshya tak mahine (ulta)
  (r, d) => { const a = 100 * ri(r, 2, 5 + d), dd = 100 * ri(r, 1, 2 + d), n = ri(r, 6, 10);
    const s = (n * (2 * a + (n - 1) * dd)) / 2;
    return q("ch05-word",
      `एक विद्यार्थी पहले महीने ₹${a} जमा करता है और हर अगले महीने जमा राशि ₹${dd} बढ़ा देता है। ₹${s} जमा करने में उसे कितने महीने लगेंगे?`,
      `A student deposits ₹${a} in the first month and increases the deposit by ₹${dd} every next month. In how many months will the total deposit reach ₹${s}?`,
      `${n} महीने`,
      `जाँच: ${n} महीनों की कुल जमा = ${n}/2 × (${2 * a} + ${n - 1}×${dd}) = ₹${s}। इसलिए ${n} महीने लगेंगे।`); },
  // W3: seedhi — kul lambaai
  (r, d) => { const a = 5 * ri(r, 5, 8), dd = ri(r, 3, 5 + d), n = ri(r, 10, 15);
    const s = (n * (2 * a + (n - 1) * dd)) / 2;
    return q("ch05-word",
      `एक सीढ़ी में ${n} पायदान हैं। सबसे छोटे पायदान की लंबाई ${a} सेमी है और हर अगला पायदान पिछले से ${dd} सेमी लंबा है। सभी पायदानों की कुल लंबाई कितनी होगी?`,
      `A ladder has ${n} rungs. The shortest rung is ${a} cm long and each next rung is ${dd} cm longer than the previous one. What is the total length of all the rungs?`,
      `${s} सेमी`,
      `पायदानों की लंबाई समांतर श्रेढ़ी है। कुल लंबाई = ${n}/2 × (${2 * a} + ${n - 1}×${dd}) = ${s} सेमी।`); },
  // W4: kist — nvi kist
  (r, d) => { const a = 100 * ri(r, 5, 9 + d), dd = 50 * ri(r, 2, 4 + d), n = ri(r, 8, 12);
    const ans = a + (n - 1) * dd;
    return q("ch05-word",
      `एक सामान की पहली किस्त ₹${a} है और हर अगली किस्त पिछली से ₹${dd} अधिक है। ${n}वीं किस्त कितनी होगी?`,
      `The first instalment for an item is ₹${a} and each next instalment is ₹${dd} more than the previous one. What will be the ${n}th instalment?`,
      `₹${ans}`,
      `किस्तें समांतर श्रेढ़ी में हैं। ${n}वीं किस्त = ${a} + ${n - 1}×${dd} = ₹${ans}।`); },
  // W5: kist — bachi hui raashi
  (r, d) => { const a = 100 * ri(r, 4, 7 + d), dd = 50 * ri(r, 1, 3 + d), n = ri(r, 6, 10);
    const paid = (n * (2 * a + (n - 1) * dd)) / 2, extra = 100 * ri(r, 10, 30);
    const price = paid + extra;
    return q("ch05-word",
      `₹${price} के एक सामान की पहली किस्त ₹${a} है और हर अगली किस्त ₹${dd} बढ़ जाती है। ${n} किस्तें देने के बाद कितनी राशि बची रहेगी?`,
      `For an item priced at ₹${price}, the first instalment is ₹${a} and each next instalment increases by ₹${dd}. After paying ${n} instalments, how much amount will remain?`,
      `₹${extra}`,
      `${n} किस्तों में दी गई राशि = ${n}/2 × (${2 * a} + ${n - 1}×${dd}) = ₹${paid}। बची राशि = ${price} − ${paid} = ₹${extra}।`); },
  // W6: vetan — nve varsh ka vetan
  (r, d) => { const a = 1000 * ri(r, 15, 25 + 3 * d), dd = 500 * ri(r, 1, 3 + d), n = ri(r, 6, 10);
    const ans = a + (n - 1) * dd;
    return q("ch05-word",
      `एक कर्मचारी का पहला मासिक वेतन ₹${a} है और हर साल वेतन में ₹${dd} की वृद्धि होती है। ${n}वें साल उसका मासिक वेतन कितना होगा?`,
      `An employee starts with a monthly salary of ₹${a} and gets an increase of ₹${dd} every year. What will be the monthly salary in the ${n}th year?`,
      `₹${ans}`,
      `वेतन समांतर श्रेढ़ी में बढ़ता है। ${n}वें साल का वेतन = ${a} + ${n - 1}×${dd} = ₹${ans}।`); },
  // W7: vetan — kul kamaai
  (r, d) => { const a = 10000 * ri(r, 18, 30 + 3 * d), dd = 1000 * ri(r, 2, 5 + d), n = ri(r, 5, 8);
    const s = (n * (2 * a + (n - 1) * dd)) / 2;
    return q("ch05-word",
      `एक व्यक्ति की पहले साल की आय ₹${a} है और हर साल आय ₹${dd} बढ़ जाती है। ${n} सालों में उसकी कुल आय कितनी होगी?`,
      `A person's income in the first year is ₹${a} and it increases by ₹${dd} every year. What will be the total income in ${n} years?`,
      `₹${s}`,
      `सालाना आय समांतर श्रेढ़ी है। कुल आय = ${n}/2 × (${2 * a} + ${n - 1}×${dd}) = ₹${s}।`); },
  // W8: pedon ki pankti
  (r, d) => { const a = ri(r, 6, 12 + 2 * d), dd = ri(r, 2, 4 + d), n = ri(r, 9, 14);
    const ans = a + (n - 1) * dd;
    return q("ch05-word",
      `एक बाग में पेड़ों की पहली पंक्ति में ${a} पेड़ हैं और हर अगली पंक्ति में पिछले से ${dd} पेड़ अधिक हैं। ${n}वीं पंक्ति में कितने पेड़ होंगे?`,
      `In a garden, the first row has ${a} trees and each next row has ${dd} more trees than the previous row. How many trees will be there in the ${n}th row?`,
      `${ans} पेड़`,
      `पंक्ति के पेड़ समांतर श्रेढ़ी में हैं। ${n}वीं पंक्ति = ${a} + ${n - 1}×${dd} = ${ans} पेड़।`); },
  // W9: jurmana — kul jurmana
  (r, d) => { const a = 10 * ri(r, 2, 5 + d), dd = 5 * ri(r, 1, 3 + d), n = ri(r, 8, 14);
    const s = (n * (2 * a + (n - 1) * dd)) / 2;
    return q("ch05-word",
      `काम देर से पूरा करने पर पहले दिन का जुर्माना ₹${a} है और हर अगले दिन जुर्माना ₹${dd} बढ़ जाता है। ${n} दिन की देरी पर कुल जुर्माना कितना होगा?`,
      `For delayed work, the fine for the first day is ₹${a} and it increases by ₹${dd} every next day. What will be the total fine for a delay of ${n} days?`,
      `₹${s}`,
      `रोज़ का जुर्माना समांतर श्रेढ़ी है। कुल जुर्माना = ${n}/2 × (${2 * a} + ${n - 1}×${dd}) = ₹${s}।`); },
  // W10: utpaadan — lakshya wala mahina
  (r, d) => { const a = 50 * ri(r, 6, 10 + d), dd = 25 * ri(r, 2, 4 + d), n = ri(r, 7, 11);
    const target = a + (n - 1) * dd;
    return q("ch05-word",
      `एक कारखाना पहले महीने ${a} इकाई बनाता है और हर महीने उत्पादन ${dd} इकाई बढ़ा देता है। किस महीने में उत्पादन ${target} इकाई होगा?`,
      `A factory produces ${a} units in the first month and increases production by ${dd} units every month. In which month will the production be ${target} units?`,
      `${n}वें महीने`,
      `${a} + (n−1)×${dd} = ${target} से n−1 = ${n - 1}, इसलिए उत्पादन ${n}वें महीने में ${target} इकाई होगा।`); },
  // W11: do bachat-kartaon ki tulna
  (r, d) => { const a1 = 100 * ri(r, 3, 5 + d), d1 = 50 * ri(r, 2, 4 + d);
    const a2 = 100 * ri(r, 2, 4 + d), d2 = 50 * ri(r, 1, 2 + d), n = ri(r, 8, 12);
    const s1 = (n * (2 * a1 + (n - 1) * d1)) / 2, s2 = (n * (2 * a2 + (n - 1) * d2)) / 2;
    const diff = Math.abs(s1 - s2);
    return q("ch05-word",
      `पहला व्यक्ति पहले महीने ₹${a1} बचाता है और हर महीने बचत ₹${d1} बढ़ाता है। दूसरा व्यक्ति पहले महीने ₹${a2} बचाता है और हर महीने बचत ₹${d2} बढ़ाता है। ${n} महीनों के बाद दोनों की कुल बचत का अंतर कितना होगा?`,
      `The first person saves ₹${a1} in the first month and increases the saving by ₹${d1} every month. The second person saves ₹${a2} in the first month and increases the saving by ₹${d2} every month. After ${n} months, what will be the difference between their total savings?`,
      `₹${diff}`,
      `पहले की कुल बचत = ${n}/2 × (${2 * a1} + ${n - 1}×${d1}) = ₹${s1}। दूसरे की कुल बचत = ${n}/2 × (${2 * a2} + ${n - 1}×${d2}) = ₹${s2}। अंतर = ₹${diff}।`); },
  // W12: ghat-ti kistein — kul chukaaya
  (r, d) => { const dd = 50 * ri(r, 1, 3 + d), n = ri(r, 6, 10);
    const a = (n + ri(r, 4, 10)) * dd + 100 * ri(r, 5, 10);
    const s = (n * (2 * a - (n - 1) * dd)) / 2;
    return q("ch05-word",
      `एक ऋण की पहली किस्त ₹${a} है और हर अगली किस्त पिछली से ₹${dd} कम होती जाती है। ${n} किस्तों में कुल कितनी राशि चुकाई जाएगी?`,
      `The first instalment of a loan is ₹${a} and each next instalment is ₹${dd} less than the previous one. How much total amount will be paid in ${n} instalments?`,
      `₹${s}`,
      `किस्तें घटती समांतर श्रेढ़ी में हैं। कुल राशि = ${n}/2 × (${2 * a} − ${n - 1}×${dd}) = ₹${s}।`); },
];

// ---------------------------------------------------------------- ch08
// Trigonometry — 36 template (ratios 12, standard 12, identities 12).
// Identities me bhi sirf maan nikaalna hai, siddh karna nahi.
const CH08: TestTemplate[] = [
  // R1: sin se cos
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-ratios",
      `यदि sin A = ${p}/${h} है, तो cos A का मान कितना होगा?`,
      `If sin A = ${p}/${h}, what is the value of cos A?`,
      fr(b, h),
      `cos²A = 1 − sin²A = 1 − ${p * p}/${h * h} = ${b * b}/${h * h}, इसलिए cos A = ${fr(b, h)}।`); },
  // R2: tan se sin
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-ratios",
      `यदि tan A = ${p}/${b} है, तो sin A का मान कितना होगा?`,
      `If tan A = ${p}/${b}, what is the value of sin A?`,
      fr(p, h),
      `tan A = लंब/आधार = ${p}/${b} लेने पर कर्ण ${h} आता है, इसलिए sin A = लंब/कर्ण = ${fr(p, h)}।`); },
  // R3: cos se tan
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-ratios",
      `यदि cos A = ${b}/${h} है, तो tan A का मान कितना होगा?`,
      `If cos A = ${b}/${h}, what is the value of tan A?`,
      fr(p, b),
      `cos A = आधार/कर्ण = ${b}/${h} लेने पर लंब ${p} आता है, इसलिए tan A = लंब/आधार = ${fr(p, b)}।`); },
  // R4: cos se sec
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-ratios",
      `यदि cos A = ${b}/${h} है, तो sec A का मान कितना होगा?`,
      `If cos A = ${b}/${h}, what is the value of sec A?`,
      fr(h, b),
      `sec A, cos A का व्युत्क्रम होता है, इसलिए sec A = ${fr(h, b)}।`); },
  // R5: bhujayein di, sin ka maan
  (r, d) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 1 + d);
    return q("ch08-ratios",
      `एक समकोण त्रिभुज में कोण A के सामने वाली भुजा ${p * k} सेमी और कोण A से लगी भुजा ${b * k} सेमी है। sin A का मान कितना होगा?`,
      `In a right triangle, the side opposite angle A is ${p * k} cm and the side adjacent to angle A is ${b * k} cm. What is the value of sin A?`,
      fr(p, h),
      `कर्ण का वर्ग = ${p * k}² + ${b * k}² = ${(p * k) ** 2 + (b * k) ** 2}, इसलिए कर्ण = ${h * k} सेमी और sin A = ${p * k}/${h * k} = ${fr(p, h)}।`); },
  // R6: karn aur lamb se aadhaar
  (r, d) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 1 + d);
    return q("ch08-ratios",
      `एक समकोण त्रिभुज का कर्ण ${h * k} सेमी और एक भुजा ${p * k} सेमी है। दूसरी भुजा की लंबाई कितनी होगी?`,
      `The hypotenuse of a right triangle is ${h * k} cm and one side is ${p * k} cm. What is the length of the other side?`,
      `${b * k} सेमी`,
      `दूसरी भुजा का वर्ग = ${h * k}² − ${p * k}² = ${(h * k) ** 2 - (p * k) ** 2}, इसलिए दूसरी भुजा = ${b * k} सेमी।`); },
  // R7: tan se (sin+cos)/(sin-cos)
  (r) => { const [p, b, h] = pick(r, TRIPLES.filter((t) => t[0] > t[1]));
    return q("ch08-ratios",
      `यदि tan A = ${p}/${b} है, तो (sin A + cos A)/(sin A − cos A) का मान कितना होगा?`,
      `If tan A = ${p}/${b}, what is the value of (sin A + cos A)/(sin A − cos A)?`,
      fr(p + b, p - b),
      `sin A = ${p}/${h} और cos A = ${b}/${h} है। रखने पर मान = (${p} + ${b})/(${p} − ${b}) = ${fr(p + b, p - b)}।`); },
  // R8: sin se cos^2
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-ratios",
      `यदि sin A = ${p}/${h} है, तो cos²A का मान कितना होगा?`,
      `If sin A = ${p}/${h}, what is the value of cos²A?`,
      fr(b * b, h * h),
      `cos²A = 1 − sin²A = 1 − ${p * p}/${h * h} = ${fr(b * b, h * h)}।`); },
  // R9: sec se tan
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-ratios",
      `यदि sec A = ${h}/${b} है, तो tan A का मान कितना होगा?`,
      `If sec A = ${h}/${b}, what is the value of tan A?`,
      fr(p, b),
      `tan²A का मान sec²A से 1 कम होता है, अर्थात ${h * h}/${b * b} − 1 = ${p * p}/${b * b}। इसलिए tan A = ${fr(p, b)}।`); },
  // R10: cot se cos
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-ratios",
      `यदि cot A = ${b}/${p} है, तो cos A का मान कितना होगा?`,
      `If cot A = ${b}/${p}, what is the value of cos A?`,
      fr(b, h),
      `cot A = आधार/लंब = ${b}/${p} लेने पर कर्ण ${h} आता है, इसलिए cos A = आधार/कर्ण = ${fr(b, h)}।`); },
  // R11: poorak kon — sin A se cos B
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-ratios",
      `दो कोणों A तथा B का योग 90° है। यदि sin A = ${p}/${h} है, तो cos B का मान कितना होगा?`,
      `The sum of two angles A and B is 90°. If sin A = ${p}/${h}, what is the value of cos B?`,
      fr(p, h),
      `B = 90° − A है, इसलिए cos B = cos(90° − A) = sin A = ${fr(p, h)}।`); },
  // R12: sin A = cos A se kon
  (r, d) => { const k = ri(r, 2, 4 + d);
    return q("ch08-ratios",
      `A एक न्यून कोण है और ${k} sin A = ${k} cos A है। कोण A कितने डिग्री का होगा?`,
      `A is an acute angle and ${k} sin A = ${k} cos A. How many degrees is angle A?`,
      "45°",
      `दोनों ओर ${k} से भाग देने पर sin A = cos A मिलता है, इसलिए tan A = 1 और A = 45°।`); },
  // T1: sin30 + cos60 gunank ke saath
  (r, d) => { const a = ri(r, 2, 4 + d), b = ri(r, 2, 4 + d);
    return q("ch08-standard",
      `${a} sin 30° + ${b} cos 60° का मान कितना होगा?`,
      `What is the value of ${a} sin 30° + ${b} cos 60°?`,
      fr(a + b, 2),
      `sin 30° = 1/2 और cos 60° = 1/2 है, इसलिए मान = ${a}/2 + ${b}/2 = ${fr(a + b, 2)}।`); },
  // T2: tan45, sin90, cos0 ka mel
  (r, d) => { const a = ri(r, 3, 5 + d), b = ri(r, 2, 4 + d), c = ri(r, 1, 3);
    return q("ch08-standard",
      `${a} tan 45° + ${b} sin 90° − ${c} cos 0° का मान कितना होगा?`,
      `What is the value of ${a} tan 45° + ${b} sin 90° − ${c} cos 0°?`,
      String(a + b - c),
      `tan 45° = 1, sin 90° = 1 और cos 0° = 1 है, इसलिए मान = ${a} + ${b} − ${c} = ${a + b - c}।`); },
  // T3: sin^2 45 + cos^2 45 gunank ke saath
  (r, d) => { const a = ri(r, 2, 5 + d), b = ri(r, 2, 5 + d);
    return q("ch08-standard",
      `${a} sin²45° + ${b} cos²45° का मान कितना होगा?`,
      `What is the value of ${a} sin²45° + ${b} cos²45°?`,
      fr(a + b, 2),
      `sin²45° = 1/2 और cos²45° = 1/2 है, इसलिए मान = ${a}/2 + ${b}/2 = ${fr(a + b, 2)}।`); },
  // T4: sin60/cos30
  (r, d) => { const a = ri(r, 2, 6 + d);
    return q("ch08-standard",
      `${a} × (sin 60°/cos 30°) का मान कितना होगा?`,
      `What is the value of ${a} × (sin 60°/cos 30°)?`,
      String(a),
      `sin 60° = √3/2 और cos 30° = √3/2 है, इसलिए भागफल 1 आता है और मान = ${a}।`); },
  // T5: tan30 x tan60
  (r, d) => { const a = ri(r, 2, 6 + d);
    return q("ch08-standard",
      `${a} × tan 30° × tan 60° का मान कितना होगा?`,
      `What is the value of ${a} × tan 30° × tan 60°?`,
      String(a),
      `tan 30° = 1/√3 और tan 60° = √3 है, इसलिए गुणनफल 1 आता है और मान = ${a}।`); },
  // T6: sec30 x sin60
  (r, d) => { const a = ri(r, 2, 6 + d);
    return q("ch08-standard",
      `${a} × sec 30° × sin 60° का मान कितना होगा?`,
      `What is the value of ${a} × sec 30° × sin 60°?`,
      String(a),
      `sec 30° = 2/√3 और sin 60° = √3/2 है, इसलिए गुणनफल 1 आता है और मान = ${a}।`); },
  // T7: cosec30 - tan45
  (r, d) => { const a = ri(r, 2, 4 + d), b = ri(r, 1, 3);
    return q("ch08-standard",
      `${a} cosec 30° − ${b} tan 45° का मान कितना होगा?`,
      `What is the value of ${a} cosec 30° − ${b} tan 45°?`,
      String(2 * a - b),
      `cosec 30° = 2 और tan 45° = 1 है, इसलिए मान = ${2 * a} − ${b} = ${2 * a - b}।`); },
  // T8: sin45 x cos45
  (r, d) => { const a = ri(r, 2, 6 + d);
    return q("ch08-standard",
      `${a} × sin 45° × cos 45° का मान कितना होगा?`,
      `What is the value of ${a} × sin 45° × cos 45°?`,
      fr(a, 2),
      `sin 45° = 1/√2 और cos 45° = 1/√2 है, इसलिए गुणनफल 1/2 आता है और मान = ${fr(a, 2)}।`); },
  // T9: sin/cos ke maan se kon
  (r) => { const [fn, val, ang] = pick(r, [
      ["sin", "1/2", 30], ["sin", "√3/2", 60],
      ["cos", "1/2", 60], ["cos", "√3/2", 30]] as [string, string, number][]);
    return q("ch08-standard",
      `θ एक न्यून कोण है और ${fn} θ = ${val} है। θ कितने डिग्री का होगा?`,
      `θ is an acute angle and ${fn} θ = ${val}. How many degrees is θ?`,
      `${ang}°`,
      `मानक कोणों की तालिका से ${fn} ${ang}° = ${val} होता है, इसलिए θ = ${ang}°।`); },
  // T10: tan ke maan se kon
  (r) => { const [val, ang] = pick(r, [
      ["√3", 60], ["1/√3", 30], ["1", 45]] as [string, number][]);
    return q("ch08-standard",
      `θ एक न्यून कोण है और tan θ = ${val} है। θ कितने डिग्री का होगा?`,
      `θ is an acute angle and tan θ = ${val}. How many degrees is θ?`,
      `${ang}°`,
      `मानक कोणों की तालिका से tan ${ang}° = ${val} होता है, इसलिए θ = ${ang}°।`); },
  // T11: cos theta = sin k se theta
  (r) => { const k = pick(r, [20, 25, 35, 40, 50, 55, 65, 70]);
    return q("ch08-standard",
      `θ एक न्यून कोण है और cos θ = sin ${k}° है। θ कितने डिग्री का होगा?`,
      `θ is an acute angle and cos θ = sin ${k}°. How many degrees is θ?`,
      `${90 - k}°`,
      `sin ${k}° = cos(90° − ${k}°) = cos ${90 - k}° है, इसलिए θ = ${90 - k}°।`); },
  // T12: sin(A+B)=1 aur A-B se A
  (r) => { const diff = 2 * ri(r, 5, 20), a = (90 + diff) / 2;
    return q("ch08-standard",
      `दो न्यून कोणों A तथा B के लिए sin(A + B) = 1 है और A − B = ${diff}° है। कोण A कितने डिग्री का होगा?`,
      `For two acute angles A and B, sin(A + B) = 1 and A − B = ${diff}°. How many degrees is angle A?`,
      `${a}°`,
      `sin(A + B) = 1 से A + B = 90° मिलता है। A − B = ${diff}° के साथ जोड़ने पर 2A = ${90 + diff}°, इसलिए A = ${a}°।`); },
  // I1: sin^2+cos^2 gunank ke saath
  (r, d) => { const a = ri(r, 2, 6 + d), b = ri(r, 1, 9);
    return q("ch08-identities",
      `${a}(sin²θ + cos²θ) + ${b} का मान कितना होगा?`,
      `What is the value of ${a}(sin²θ + cos²θ) + ${b}?`,
      String(a + b),
      `sin²θ + cos²θ = 1 होता है, इसलिए मान = ${a} + ${b} = ${a + b}।`); },
  // I2: sec^2-tan^2
  (r, d) => { const a = ri(r, 2, 6 + d), b = ri(r, 1, 9);
    return q("ch08-identities",
      `${a}(sec²θ − tan²θ) + ${b} का मान कितना होगा?`,
      `What is the value of ${a}(sec²θ − tan²θ) + ${b}?`,
      String(a + b),
      `sec²θ − tan²θ = 1 होता है, इसलिए मान = ${a} + ${b} = ${a + b}।`); },
  // I3: cosec^2-cot^2
  (r, d) => { const a = ri(r, 3, 7 + d), b = ri(r, 1, 5);
    return q("ch08-identities",
      `${a}(cosec²θ − cot²θ) − ${b} का मान कितना होगा?`,
      `What is the value of ${a}(cosec²θ − cot²θ) − ${b}?`,
      String(a - b),
      `cosec²θ − cot²θ = 1 होता है, इसलिए मान = ${a} − ${b} = ${a - b}।`); },
  // I4: (1-sin^2)/cos^2
  (r, d) => { const a = ri(r, 2, 7 + d);
    return q("ch08-identities",
      `${a} × (1 − sin²θ)/cos²θ का मान कितना होगा?`,
      `What is the value of ${a} × (1 − sin²θ)/cos²θ?`,
      String(a),
      `1 − sin²θ = cos²θ होता है, इसलिए भागफल 1 आता है और मान = ${a}।`); },
  // I5: tan se sec^2
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-identities",
      `यदि tan θ = ${p}/${b} है, तो sec²θ का मान कितना होगा?`,
      `If tan θ = ${p}/${b}, what is the value of sec²θ?`,
      fr(h * h, b * b),
      `sec²θ = 1 + tan²θ = 1 + ${p * p}/${b * b} = ${fr(h * h, b * b)}।`); },
  // I6: sin se 1+cot^2
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-identities",
      `यदि sin θ = ${p}/${h} है, तो 1 + cot²θ का मान कितना होगा?`,
      `If sin θ = ${p}/${h}, what is the value of 1 + cot²θ?`,
      fr(h * h, p * p),
      `1 + cot²θ = cosec²θ होता है और cosec θ = ${h}/${p} है, इसलिए मान = ${fr(h * h, p * p)}।`); },
  // I7: cos se (1-cos^2)/(1+cos^2)
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-identities",
      `यदि cos θ = ${b}/${h} है, तो (1 − cos²θ)/(1 + cos²θ) का मान कितना होगा?`,
      `If cos θ = ${b}/${h}, what is the value of (1 − cos²θ)/(1 + cos²θ)?`,
      fr(p * p, h * h + b * b),
      `cos²θ = ${b * b}/${h * h} रखने पर अंश ${p * p}/${h * h} और हर ${h * h + b * b}/${h * h} आता है, इसलिए मान = ${fr(p * p, h * h + b * b)}।`); },
  // I8: sin+cos se sin.cos
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-identities",
      `यदि sin θ + cos θ = ${fr(p + b, h)} है, तो sin θ × cos θ का मान कितना होगा?`,
      `If sin θ + cos θ = ${fr(p + b, h)}, what is the value of sin θ × cos θ?`,
      fr(p * b, h * h),
      `वर्ग करने पर sin²θ + cos²θ + 2 sin θ cos θ = ${(p + b) ** 2}/${h * h} मिलता है। sin²θ + cos²θ = 1 है, इसलिए 2 sin θ cos θ = ${2 * p * b}/${h * h} और sin θ cos θ = ${fr(p * b, h * h)}।`); },
  // I9: tan+cot se tan^2+cot^2
  (r) => { const [p, b] = pick(r, TRIPLES);
    const sNum = p * p + b * b, sDen = p * b;
    return q("ch08-identities",
      `यदि tan θ + cot θ = ${fr(sNum, sDen)} है, तो tan²θ + cot²θ का मान कितना होगा?`,
      `If tan θ + cot θ = ${fr(sNum, sDen)}, what is the value of tan²θ + cot²θ?`,
      fr(sNum * sNum - 2 * sDen * sDen, sDen * sDen),
      `tan²θ + cot²θ = (tan θ + cot θ)² − 2 होता है, क्योंकि tan θ × cot θ = 1 है। मान रखने पर उत्तर ${fr(sNum * sNum - 2 * sDen * sDen, sDen * sDen)} आता है।`); },
  // I10: sin+cos se (sin-cos)^2
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-identities",
      `यदि sin θ + cos θ = ${fr(p + b, h)} है, तो (sin θ − cos θ)² का मान कितना होगा?`,
      `If sin θ + cos θ = ${fr(p + b, h)}, what is the value of (sin θ − cos θ)²?`,
      fr((p - b) ** 2, h * h),
      `(sin θ − cos θ)² = 2 − (sin θ + cos θ)² होता है, क्योंकि दोनों का योग 2(sin²θ + cos²θ) = 2 है। मान रखने पर उत्तर ${fr((p - b) ** 2, h * h)} आता है।`); },
  // I11: (1+tan^2)(1-sin^2)
  (r, d) => { const a = ri(r, 2, 7 + d);
    return q("ch08-identities",
      `${a} × (1 + tan²θ) × (1 − sin²θ) का मान कितना होगा?`,
      `What is the value of ${a} × (1 + tan²θ) × (1 − sin²θ)?`,
      String(a),
      `1 + tan²θ = sec²θ और 1 − sin²θ = cos²θ है। sec²θ × cos²θ = 1 होता है, इसलिए मान = ${a}।`); },
  // I12: sec+tan se sec-tan
  (r) => { const [p, b, h] = pick(r, TRIPLES);
    return q("ch08-identities",
      `यदि sec θ + tan θ = ${fr(h + p, b)} है, तो sec θ − tan θ का मान कितना होगा?`,
      `If sec θ + tan θ = ${fr(h + p, b)}, what is the value of sec θ − tan θ?`,
      fr(b, h + p),
      `(sec θ + tan θ)(sec θ − tan θ) = sec²θ − tan²θ = 1 होता है, इसलिए sec θ − tan θ, दिए मान का व्युत्क्रम ${fr(b, h + p)} है।`); },
];

// ---------------------------------------------------------------- ch04
// Quadratic Equations — 20 template.
const CH04: TestTemplate[] = [
  // F1: badi jad (gunankhand roop)
  (r, d) => { const x1 = ri(r, 1, 4 + d), x2 = x1 + ri(r, 2, 6);
    return q("ch04-factor",
      `समीकरण ${poly(1, -(x1 + x2), x1 * x2)} = 0 का बड़ा मूल कितना होगा?`,
      `What is the larger root of the equation ${poly(1, -(x1 + x2), x1 * x2)} = 0?`,
      String(x2),
      `गुणनखंड (x − ${x1})(x − ${x2}) = 0 बनते हैं, इसलिए मूल ${x1} तथा ${x2} हैं और बड़ा मूल ${x2} है।`); },
  // F2: chhoti jad, a>1 aur ek rinatmak jad
  (r, d) => { const a = ri(r, 2, 3 + d), x1 = -ri(r, 1, 4 + d), x2 = ri(r, 2, 6 + d);
    const b = -a * (x1 + x2), c = a * x1 * x2;
    return q("ch04-factor",
      `समीकरण ${poly(a, b, c)} = 0 का छोटा मूल कितना होगा?`,
      `What is the smaller root of the equation ${poly(a, b, c)} = 0?`,
      String(x1),
      `${a} से भाग देने पर समीकरण ${poly(1, x1 + x2 === 0 ? 0 : -(x1 + x2), x1 * x2)} = 0 बनता है, जिसके मूल ${x1} तथा ${x2} हैं। छोटा मूल ${x1} है।`); },
  // F3: ek jad di, dusri jad
  (r, d) => { const x1 = ri(r, 2, 5 + d), x2 = x1 + ri(r, 2, 7);
    return q("ch04-factor",
      `समीकरण ${poly(1, -(x1 + x2), x1 * x2)} = 0 का एक मूल ${x1} है। दूसरा मूल कितना होगा?`,
      `One root of the equation ${poly(1, -(x1 + x2), x1 * x2)} = 0 is ${x1}. What is the other root?`,
      String(x2),
      `मूलों का गुणनफल ${x1 * x2} है, इसलिए दूसरा मूल = ${x1 * x2}/${x1} = ${x2}।`); },
  // F4: jad di, k nikaalo
  (r, d) => { const x1 = ri(r, 2, 5 + d), x2 = ri(r, 1, 6 + d);
    const k = -(x1 + x2), c = x1 * x2;
    return q("ch04-factor",
      `x = ${x1} समीकरण x² + kx + ${c} = 0 का एक मूल है। k का मान कितना होगा?`,
      `x = ${x1} is a root of the equation x² + kx + ${c} = 0. What is the value of k?`,
      String(k),
      `x = ${x1} रखने पर ${x1 * x1} + ${x1}k + ${c} = 0 मिलता है, इसलिए ${x1}k = ${-x1 * x1 - c} और k = ${k}।`); },
  // C1: poorna varg — x²+2bx=c ki badi jad
  (r, d) => { const b = ri(r, 2, 4 + d), x = ri(r, 2, 6 + d), c = x * x + 2 * b * x;
    return q("ch04-complete-square",
      `समीकरण x² + ${2 * b}x = ${c} का बड़ा मूल कितना होगा?`,
      `What is the larger root of the equation x² + ${2 * b}x = ${c}?`,
      String(x),
      `दोनों ओर ${b * b} जोड़ने पर (x + ${b})² = ${c + b * b} बनता है। इसलिए x + ${b} = ${x + b} या x + ${b} = ${-(x + b)}, और बड़ा मूल ${x} है।`); },
  // C2: poorna varg — x²-2bx+c ki chhoti jad
  (r, d) => { const m = ri(r, 1, 4), b = m + ri(r, 2, 5 + d), c = b * b - m * m;
    return q("ch04-complete-square",
      `समीकरण ${poly(1, -2 * b, c)} = 0 का छोटा मूल कितना होगा?`,
      `What is the smaller root of the equation ${poly(1, -2 * b, c)} = 0?`,
      String(b - m),
      `समीकरण (x − ${b})² = ${m * m} के रूप में लिखा जाता है, इसलिए मूल ${b - m} तथा ${b + m} हैं और छोटा मूल ${b - m} है।`); },
  // Fo1: sutra — badi jad dashamlav me
  (r, d) => { const b = ri(r, 1, 5 + d), c = -ri(r, 2, 8 + 2 * d);
    const disc = b * b - 4 * c, root = (-b + Math.sqrt(disc)) / 2;
    return q("ch04-formula",
      `समीकरण ${poly(1, b, c)} = 0 का बड़ा मूल दशमलव के दो अंकों तक कितना होगा?`,
      `What is the larger root of the equation ${poly(1, b, c)} = 0, correct to two decimal places?`,
      dec(root),
      `विविक्तकर = ${disc} है। द्विघाती सूत्र से बड़ा मूल = (−${b} + √${disc})/2 ≈ ${dec(root)}।`); },
  // Fo2: sutra — chhoti jad dashamlav me, a=2
  (r, d) => { const b = ri(r, 5, 8 + d), c = ri(r, 1, 3);
    const disc = b * b - 8 * c, root = (-b - Math.sqrt(disc)) / 4;
    return q("ch04-formula",
      `समीकरण ${poly(2, b, c)} = 0 का छोटा मूल दशमलव के दो अंकों तक कितना होगा?`,
      `What is the smaller root of the equation ${poly(2, b, c)} = 0, correct to two decimal places?`,
      dec(root),
      `विविक्तकर = ${disc} है। द्विघाती सूत्र से छोटा मूल = (−${b} − √${disc})/4 ≈ ${dec(root)}।`); },
  // Fo3: jadon ka antar
  (r, d) => { const b = ri(r, 2, 6 + d), c = -ri(r, 1, 6 + d);
    const disc = b * b - 4 * c, diff = Math.sqrt(disc);
    return q("ch04-formula",
      `समीकरण ${poly(1, b, c)} = 0 के दोनों मूलों का अंतर दशमलव के दो अंकों तक कितना होगा?`,
      `What is the difference between the two roots of the equation ${poly(1, b, c)} = 0, correct to two decimal places?`,
      dec(diff),
      `मूलों का अंतर √विविक्तकर के बराबर होता है। विविक्तकर = ${disc} है, इसलिए अंतर ≈ ${dec(diff)}।`); },
  // Fo4: jadon ke vargon ka yog
  (r, d) => { const x1 = ri(r, 1, 5 + d), x2 = ri(r, 2, 7 + d);
    const s = x1 + x2, p = x1 * x2;
    return q("ch04-formula",
      `समीकरण ${poly(1, -s, p)} = 0 के मूल α तथा β हैं। α² + β² का मान कितना होगा?`,
      `α and β are the roots of the equation ${poly(1, -s, p)} = 0. What is the value of α² + β²?`,
      String(x1 * x1 + x2 * x2),
      `α + β = ${s} और αβ = ${p} है। α² + β² = (α + β)² − 2αβ = ${s * s} − ${2 * p} = ${x1 * x1 + x2 * x2}।`); },
  // Fo5: vyutkramon ka yog
  (r, d) => { const x1 = ri(r, 1, 5 + d), x2 = x1 + ri(r, 1, 6);
    const s = x1 + x2, p = x1 * x2;
    return q("ch04-formula",
      `समीकरण ${poly(1, -s, p)} = 0 के मूल α तथा β हैं। 1/α + 1/β का मान कितना होगा?`,
      `α and β are the roots of the equation ${poly(1, -s, p)} = 0. What is the value of 1/α + 1/β?`,
      fr(s, p),
      `1/α + 1/β = (α + β)/αβ होता है। α + β = ${s} और αβ = ${p} है, इसलिए मान = ${fr(s, p)}।`); },
  // D1: viviktkar ka maan
  (r, d) => { const a = ri(r, 1, 3), b = ri(r, 3, 8 + d), c = ri(r, 1, 6 + d);
    const disc = b * b - 4 * a * c;
    return q("ch04-discriminant",
      `समीकरण ${poly(a, b, c)} = 0 के विविक्तकर का मान कितना होगा?`,
      `What is the value of the discriminant of the equation ${poly(a, b, c)} = 0?`,
      String(disc),
      `विविक्तकर = b² − 4ac होता है। मान रखने पर विविक्तकर = ${disc} आता है।`); },
  // D2: vastavik jadon ki sankhya
  (r, d) => { const kind = ri(r, 0, 2);
    let b = 0, c = 0, count = 0;
    if (kind === 0) { b = ri(r, 1, 3); c = ri(r, 4, 8 + d); count = 0; }
    else if (kind === 1) { const m = ri(r, 2, 5 + d); b = -2 * m; c = m * m; count = 1; }
    else { const x1 = ri(r, 1, 4), x2 = x1 + ri(r, 2, 5); b = -(x1 + x2); c = x1 * x2; count = 2; }
    const disc = b * b - 4 * c;
    return q("ch04-discriminant",
      `समीकरण ${poly(1, b, c)} = 0 के अलग-अलग वास्तविक मूलों की संख्या कितनी होगी?`,
      `How many distinct real roots does the equation ${poly(1, b, c)} = 0 have?`,
      String(count),
      `विविक्तकर = ${disc} है। ${disc < 0 ? "यह ऋणात्मक है, इसलिए कोई वास्तविक मूल नहीं है।" : disc === 0 ? "यह शून्य है, इसलिए दोनों मूल बराबर हैं और अलग-अलग मूल एक ही है।" : "यह धनात्मक है, इसलिए दो अलग-अलग वास्तविक मूल हैं।"}`); },
  // D3: barabar jadon ke liye k
  (r, d) => { const m = ri(r, 2, 6 + d), c = m * m;
    return q("ch04-discriminant",
      `समीकरण x² + kx + ${c} = 0 के मूल बराबर हैं और k धनात्मक है। k का मान कितना होगा?`,
      `The roots of the equation x² + kx + ${c} = 0 are equal and k is positive. What is the value of k?`,
      String(2 * m),
      `बराबर मूलों के लिए विविक्तकर शून्य होता है, इसलिए k² = ${4 * c} और धनात्मक k = ${2 * m}।`); },
  // D4: koi vastavik jad nahi — sabse bada purnank k
  (r, d) => { const c = pick(r, [5, 6, 7, 8, 10, 11, 13, 14, 15, 17, 19, 20, 21, 22, 26, 30]);
    const k = Math.ceil(2 * Math.sqrt(c)) - 1;
    return q("ch04-discriminant",
      `समीकरण x² + kx + ${c} = 0 का कोई वास्तविक मूल न हो, इसके लिए धनात्मक पूर्णांक k का सबसे बड़ा मान कितना होगा?`,
      `What is the largest positive integer value of k for which the equation x² + kx + ${c} = 0 has no real root?`,
      String(k),
      `कोई वास्तविक मूल न होने के लिए k² < ${4 * c} चाहिए। ${k}² = ${k * k} इस शर्त को पूरा करता है और ${k + 1}² = ${(k + 1) ** 2} नहीं करता, इसलिए सबसे बड़ा k = ${k} है।`); },
  // W1: sankhya + vyutkram
  (r, d) => { const n = ri(r, 2, 6 + d);
    return q("ch04-word",
      `एक संख्या और उसके व्युत्क्रम का योग ${fr(n * n + 1, n)} है। वह संख्या 1 से बड़ी है, तो संख्या कितनी होगी?`,
      `The sum of a number and its reciprocal is ${fr(n * n + 1, n)}. The number is greater than 1. What is the number?`,
      String(n),
      `संख्या x मानने पर x + 1/x = ${fr(n * n + 1, n)} से समीकरण ${poly(n, -(n * n + 1), n)} = 0 बनता है, जिसके मूल ${n} तथा ${fr(1, n)} हैं। 1 से बड़ी संख्या ${n} है।`); },
  // W2: kramagat purnankon ka gunanphal
  (r, d) => { const n = ri(r, 6, 14 + 3 * d);
    return q("ch04-word",
      `दो क्रमागत धनात्मक पूर्णांकों का गुणनफल ${n * (n + 1)} है। बड़ा पूर्णांक कितना होगा?`,
      `The product of two consecutive positive integers is ${n * (n + 1)}. What is the larger integer?`,
      String(n + 1),
      `छोटा पूर्णांक x मानने पर x(x + 1) = ${n * (n + 1)} मिलता है, जिससे x = ${n} आता है। बड़ा पूर्णांक ${n + 1} है।`); },
  // W3: aayat — lambaai
  (r, d) => { const w = ri(r, 5, 10 + 2 * d), diff = ri(r, 2, 6), l = w + diff;
    return q("ch04-word",
      `एक आयत की लंबाई उसकी चौड़ाई से ${diff} सेमी अधिक है और क्षेत्रफल ${l * w} वर्ग सेमी है। लंबाई कितनी होगी?`,
      `The length of a rectangle is ${diff} cm more than its breadth and its area is ${l * w} square cm. What is the length?`,
      `${l} सेमी`,
      `चौड़ाई x मानने पर x(x + ${diff}) = ${l * w} मिलता है, जिससे x = ${w} आता है। लंबाई = ${w} + ${diff} = ${l} सेमी।`); },
  // W4: varg ki bhuja badhaane par kshetrafal vriddhi
  (r, d) => { const s = ri(r, 5, 12 + 2 * d), k = ri(r, 2, 5);
    const inc = (s + k) ** 2 - s * s;
    return q("ch04-word",
      `एक वर्ग की भुजा ${k} सेमी बढ़ा देने पर क्षेत्रफल ${inc} वर्ग सेमी बढ़ जाता है। वर्ग की मूल भुजा कितनी होगी?`,
      `When the side of a square is increased by ${k} cm, its area increases by ${inc} square cm. What is the original side of the square?`,
      `${s} सेमी`,
      `मूल भुजा x मानने पर (x + ${k})² − x² = ${inc} मिलता है, अर्थात ${2 * k}x + ${k * k} = ${inc}। हल करने पर x = ${s} सेमी आता है।`); },
  // W5: do sankhyaayein yog-gunanphal se badi
  (r, d) => { const x1 = ri(r, 3, 8 + d), x2 = x1 + ri(r, 3, 9);
    return q("ch04-word",
      `दो धनात्मक संख्याओं का योग ${x1 + x2} है और गुणनफल ${x1 * x2} है। बड़ी संख्या कितनी होगी?`,
      `The sum of two positive numbers is ${x1 + x2} and their product is ${x1 * x2}. What is the larger number?`,
      String(x2),
      `संख्याएँ समीकरण ${poly(1, -(x1 + x2), x1 * x2)} = 0 के मूल हैं, अर्थात ${x1} तथा ${x2}। बड़ी संख्या ${x2} है।`); },
];

// ---------------------------------------------------------------- ch01
// Real Numbers — 10 template.
const CH01: TestTemplate[] = [
  (r, d) => { const g = ri(r, 3, 8 + d), x = pick(r, [4, 6, 8, 9, 10, 12]), y = x + pick(r, [5, 7, 11, 13]);
    const a = g * x, b = g * y, h = gcd(a, b);
    return q("ch01-hcf-lcm",
      `${a} तथा ${b} का HCF कितना होगा?`,
      `What is the HCF of ${a} and ${b}?`,
      String(h),
      `दोनों संख्याओं के अभाज्य गुणनखंडों में उभयनिष्ठ भाग ${h} है, इसलिए HCF = ${h}।`); },
  (r, d) => { const g = ri(r, 2, 6 + d), x = pick(r, [3, 4, 5, 6, 8]), y = x + pick(r, [1, 2, 3, 5]);
    const a = g * x, b = g * y, l = (a * b) / gcd(a, b);
    return q("ch01-hcf-lcm",
      `${a} तथा ${b} का LCM कितना होगा?`,
      `What is the LCM of ${a} and ${b}?`,
      String(l),
      `LCM = दोनों संख्याओं का गुणनफल / HCF = ${a * b}/${gcd(a, b)} = ${l}।`); },
  (r, d) => { const g = ri(r, 3, 7 + d), x = pick(r, [4, 5, 7, 8]), y = x + pick(r, [3, 5, 6]);
    const a = g * x, b = g * y, h = gcd(a, b), l = (a * b) / h;
    return q("ch01-hcf-lcm",
      `दो संख्याओं का HCF ${h} है और LCM ${l} है। एक संख्या ${a} है, तो दूसरी संख्या कितनी होगी?`,
      `The HCF of two numbers is ${h} and their LCM is ${l}. One number is ${a}. What is the other number?`,
      String(b),
      `दूसरी संख्या = HCF × LCM / पहली संख्या = ${h * l}/${a} = ${b}।`); },
  (r, d) => { const e2 = ri(r, 2, 3 + Math.ceil(d / 2)), e3 = ri(r, 1, 3), e5 = ri(r, 1, 2);
    const n = 2 ** e2 * 3 ** e3 * 5 ** e5;
    return q("ch01-fta",
      `संख्या ${n} के अभाज्य गुणनखंड में 2 की घात कितनी होगी?`,
      `In the prime factorisation of the number ${n}, what is the power of 2?`,
      String(e2),
      `${n} = 2^${e2} × 3^${e3} × 5^${e5} है, इसलिए 2 की घात ${e2} है।`); },
  (r, d) => { const a = pick(r, [4, 6, 8, 9]), b = pick(r, [5, 7, 10]), c = pick(r, [3, 6, 12]);
    const l = [a, b, c].reduce((m, v) => (m * v) / gcd(m, v), 1);
    return q("ch01-hcf-lcm",
      `वह सबसे छोटी धनात्मक संख्या कितनी होगी जो ${a}, ${b} तथा ${c} तीनों से विभाज्य हो?`,
      `What is the smallest positive number that is divisible by ${a}, ${b} and ${c}?`,
      String(l),
      `यह संख्या तीनों का LCM है, जो ${l} आता है।`); },
  (r, d) => { const b = ri(r, 7, 15 + 3 * d), qq = ri(r, 4, 9 + d), rem = ri(r, 1, b - 1);
    const a = b * qq + rem;
    return q("ch01-euclid",
      `${a} को ${b} से भाग देने पर शेषफल कितना बचेगा?`,
      `What remainder is left when ${a} is divided by ${b}?`,
      String(rem),
      `${a} = ${b} × ${qq} + ${rem} है, इसलिए शेषफल ${rem} है।`); },
  (r, d) => { const g = ri(r, 3, 8 + d);
    const a = g * pick(r, [6, 10, 14]), b = g * pick(r, [9, 15, 21]), c = g * pick(r, [12, 18, 24]);
    const h = gcd(gcd(a, b), c);
    return q("ch01-hcf-lcm",
      `तीन संख्याओं ${a}, ${b} तथा ${c} का HCF कितना होगा?`,
      `What is the HCF of the three numbers ${a}, ${b} and ${c}?`,
      String(h),
      `तीनों संख्याओं को पूरा-पूरा बाँटने वाली सबसे बड़ी संख्या ${h} है, इसलिए HCF = ${h}।`); },
  (r) => { const [num, den, places] = pick(r, [
      [3, 8, 3], [7, 16, 4], [9, 20, 2], [13, 25, 2],
      [11, 40, 3], [17, 32, 5], [19, 50, 2], [23, 125, 3]] as [number, number, number][]);
    return q("ch01-decimal",
      `भिन्न ${num}/${den} के दशमलव प्रसार में दशमलव बिंदु के बाद कितने अंक आएँगे?`,
      `How many digits will come after the decimal point in the decimal expansion of the fraction ${num}/${den}?`,
      String(places),
      `${num}/${den} = ${(num / den).toFixed(places)} होता है, इसलिए दशमलव बिंदु के बाद ${places} अंक आते हैं।`); },
  (r, d) => { const a = ri(r, 5, 12 + 3 * d), b = ri(r, 2, a - 2);
    return q("ch01-irrational",
      `(√${a} + √${b})(√${a} − √${b}) का मान कितना होगा?`,
      `What is the value of (√${a} + √${b})(√${a} − √${b})?`,
      String(a - b),
      `यह (√${a})² − (√${b})² के बराबर है, अर्थात ${a} − ${b} = ${a - b}।`); },
  (r, d) => { const g = ri(r, 6, 12 + 2 * d), r1 = ri(r, 1, 5), r2 = ri(r, 1, 5);
    const a = g * pick(r, [8, 9, 10]) + r1, b = g * pick(r, [12, 14, 15]) + r2;
    const h = gcd(a - r1, b - r2);
    return q("ch01-euclid",
      `वह सबसे बड़ी संख्या कितनी होगी जिससे ${a} को भाग देने पर शेषफल ${r1} और ${b} को भाग देने पर शेषफल ${r2} बचे?`,
      `What is the largest number which leaves remainder ${r1} on dividing ${a} and remainder ${r2} on dividing ${b}?`,
      String(h),
      `ऐसी संख्या ${a - r1} तथा ${b - r2} दोनों को पूरा बाँटती है। इनका HCF ${h} है, इसलिए सबसे बड़ी संख्या ${h} है।`); },
];

// ---------------------------------------------------------------- ch02
// Polynomials — 10 template.
const CH02: TestTemplate[] = [
  (r, d) => { const a = ri(r, 2, 6 + d), x0 = ri(r, 1, 8 + d), b = -a * x0;
    return q("ch02-zeros-meaning",
      `बहुपद ${a}x − ${a * x0} का शून्यक कितना होगा?`,
      `What is the zero of the polynomial ${a}x − ${a * x0}?`,
      String(x0),
      `${a}x − ${a * x0} = 0 से ${a}x = ${a * x0} मिलता है, इसलिए शून्यक x = ${x0} है।`); },
  (r, d) => { const x1 = ri(r, 1, 6 + d), x2 = ri(r, 2, 8 + d), a = ri(r, 1, 3);
    return q("ch02-zeros-coeff",
      `बहुपद ${poly(a, -a * (x1 + x2), a * x1 * x2)} के शून्यकों का योग कितना होगा?`,
      `What is the sum of the zeroes of the polynomial ${poly(a, -a * (x1 + x2), a * x1 * x2)}?`,
      String(x1 + x2),
      `शून्यकों का योग = −(x का गुणांक)/(x² का गुणांक) = ${x1 + x2} आता है।`); },
  (r, d) => { const x1 = ri(r, 1, 6 + d), x2 = ri(r, 2, 8 + d), a = ri(r, 1, 3);
    return q("ch02-zeros-coeff",
      `बहुपद ${poly(a, -a * (x1 + x2), a * x1 * x2)} के शून्यकों का गुणनफल कितना होगा?`,
      `What is the product of the zeroes of the polynomial ${poly(a, -a * (x1 + x2), a * x1 * x2)}?`,
      String(x1 * x2),
      `शून्यकों का गुणनफल = अचर पद/(x² का गुणांक) = ${x1 * x2} आता है।`); },
  (r, d) => { const x1 = ri(r, 2, 6 + d), x2 = x1 + ri(r, 1, 6);
    return q("ch02-zeros-coeff",
      `बहुपद ${poly(1, -(x1 + x2), x1 * x2)} का एक शून्यक ${x1} है। दूसरा शून्यक कितना होगा?`,
      `One zero of the polynomial ${poly(1, -(x1 + x2), x1 * x2)} is ${x1}. What is the other zero?`,
      String(x2),
      `शून्यकों का गुणनफल ${x1 * x2} है, इसलिए दूसरा शून्यक = ${x1 * x2}/${x1} = ${x2}।`); },
  (r, d) => { const a = ri(r, 1, 3 + d), b = ri(r, 1, 8), c = ri(r, 1, 9), k = ri(r, 2, 5);
    const v = a * k * k + b * k + c;
    return q("ch02-zeros-meaning",
      `बहुपद p(x) = ${poly(a, b, c)} के लिए p(${k}) का मान कितना होगा?`,
      `For the polynomial p(x) = ${poly(a, b, c)}, what is the value of p(${k})?`,
      String(v),
      `x = ${k} रखने पर p(${k}) = ${a * k * k} + ${b * k} + ${c} = ${v} आता है।`); },
  (r, d) => { const a = ri(r, 1, 3), b = ri(r, 1, 7), c = ri(r, 1, 9), k = ri(r, 2, 5 + d);
    const v = a * k * k + b * k + c;
    return q("ch02-division",
      `बहुपद ${poly(a, b, c)} को (x − ${k}) से भाग देने पर शेषफल कितना बचेगा?`,
      `What remainder is left when the polynomial ${poly(a, b, c)} is divided by (x − ${k})?`,
      String(v),
      `शेषफल x = ${k} पर बहुपद के मान के बराबर होता है, जो ${a * k * k} + ${b * k} + ${c} = ${v} है।`); },
  (r, d) => { const m = ri(r, 4, 6 + d), n = ri(r, 1, m - 2);
    return q("ch02-division",
      `घात ${m} वाले बहुपद को घात ${n} वाले बहुपद से भाग देने पर भागफल की घात कितनी होगी?`,
      `A polynomial of degree ${m} is divided by a polynomial of degree ${n}. What will be the degree of the quotient?`,
      String(m - n),
      `भागफल की घात = ${m} − ${n} = ${m - n} होती है।`); },
  (r, d) => { const x1 = ri(r, 1, 6 + d), x2 = ri(r, 2, 8 + d);
    return q("ch02-zeros-coeff",
      `जिस द्विघात बहुपद के शून्यक ${x1} तथा ${x2} हैं और x² का गुणांक 1 है, उसका अचर पद कितना होगा?`,
      `A quadratic polynomial has zeroes ${x1} and ${x2} and the coefficient of x² is 1. What is its constant term?`,
      String(x1 * x2),
      `बहुपद (x − ${x1})(x − ${x2}) है, जिसका अचर पद ${x1} × ${x2} = ${x1 * x2} है।`); },
  (r, d) => { const x1 = ri(r, 1, 5 + d), x2 = ri(r, 2, 7 + d);
    const s = x1 + x2, p = x1 * x2;
    return q("ch02-zeros-coeff",
      `बहुपद ${poly(1, -s, p)} के शून्यक α तथा β हैं। α² + β² का मान कितना होगा?`,
      `α and β are the zeroes of the polynomial ${poly(1, -s, p)}. What is the value of α² + β²?`,
      String(x1 * x1 + x2 * x2),
      `α + β = ${s} और αβ = ${p} है। α² + β² = ${s * s} − ${2 * p} = ${x1 * x1 + x2 * x2}।`); },
  (r, d) => { const x1 = ri(r, 1, 5), x2 = ri(r, 2, 7), x3 = ri(r, 1, 6 + d);
    return q("ch02-zeros-meaning",
      `बहुपद (x − ${x1})(x − ${x2})(x − ${x3}) के सभी शून्यकों का योग कितना होगा?`,
      `What is the sum of all the zeroes of the polynomial (x − ${x1})(x − ${x2})(x − ${x3})?`,
      String(x1 + x2 + x3),
      `शून्यक ${x1}, ${x2} तथा ${x3} हैं। इनका योग = ${x1} + ${x2} + ${x3} = ${x1 + x2 + x3}।`); },
];

// ---------------------------------------------------------------- ch03
// Pair of Linear Equations — 10 template.
const CH03: TestTemplate[] = [
  (r, d) => { const x = ri(r, 2, 8 + d), y = ri(r, 1, 7 + d);
    const a1 = ri(r, 1, 3), b1 = ri(r, 1, 3), a2 = ri(r, 2, 4), b2 = -ri(r, 1, 3);
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
    return q("ch03-elim",
      `समीकरण युग्म ${a1}x + ${b1}y = ${c1} तथा ${a2}x − ${-b2}y = ${c2} में x का मान कितना होगा?`,
      `In the pair of equations ${a1}x + ${b1}y = ${c1} and ${a2}x − ${-b2}y = ${c2}, what is the value of x?`,
      String(x),
      `विलोपन विधि से हल करने पर x = ${x} और y = ${y} मिलता है।`); },
  (r, d) => { const x = ri(r, 1, 7 + d), y = ri(r, 2, 9 + d);
    const a1 = ri(r, 2, 4), b1 = ri(r, 1, 3), a2 = ri(r, 1, 3), b2 = ri(r, 2, 4);
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
    return q("ch03-subst",
      `समीकरण युग्म ${a1}x + ${b1}y = ${c1} तथा ${a2}x + ${b2}y = ${c2} में y का मान कितना होगा?`,
      `In the pair of equations ${a1}x + ${b1}y = ${c1} and ${a2}x + ${b2}y = ${c2}, what is the value of y?`,
      String(y),
      `प्रतिस्थापन विधि से हल करने पर y = ${y} और x = ${x} मिलता है।`); },
  (r, d) => { const m = ri(r, 1, 3), c = ri(r, 1, 6), x = ri(r, 2, 8 + d);
    const y = m * x + c, a = ri(r, 1, 3), b = ri(r, 1, 3), s = a * x + b * y;
    return q("ch03-subst",
      `यदि y = ${m}x + ${c} है और ${a}x + ${b}y = ${s} है, तो x का मान कितना होगा?`,
      `If y = ${m}x + ${c} and ${a}x + ${b}y = ${s}, what is the value of x?`,
      String(x),
      `y का मान रखने पर ${a}x + ${b}(${m}x + ${c}) = ${s} बनता है, जिससे x = ${x} आता है।`); },
  (r, d) => { const x = ri(r, 2, 8 + d), y = ri(r, 1, 8 + d);
    const a1 = ri(r, 1, 3), b1 = a1 + ri(r, 1, 3), a2 = ri(r, 2, 4), b2 = -ri(r, 1, 2);
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
    return q("ch03-elim",
      `समीकरण युग्म ${a1}x + ${b1}y = ${c1} तथा ${a2}x − ${-b2}y = ${c2} के हल में x + y का मान कितना होगा?`,
      `For the solution of the pair of equations ${a1}x + ${b1}y = ${c1} and ${a2}x − ${-b2}y = ${c2}, what is the value of x + y?`,
      String(x + y),
      `हल x = ${x} और y = ${y} है, इसलिए x + y = ${x} + ${y} = ${x + y}।`); },
  (r, d) => { const x = ri(r, 4, 10 + d), y = ri(r, 1, x - 2);
    const a1 = ri(r, 2, 4), b1 = ri(r, 1, 3), a2 = ri(r, 1, 3), b2 = ri(r, 2, 4);
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
    return q("ch03-graph",
      `समीकरण युग्म ${a1}x + ${b1}y = ${c1} तथा ${a2}x + ${b2}y = ${c2} के हल में x − y का मान कितना होगा?`,
      `For the solution of the pair of equations ${a1}x + ${b1}y = ${c1} and ${a2}x + ${b2}y = ${c2}, what is the value of x − y?`,
      String(x - y),
      `हल x = ${x} और y = ${y} है, इसलिए x − y = ${x} − ${y} = ${x - y}।`); },
  (r, d) => { const a = ri(r, 2, 5 + d), b = ri(r, 2, 6), k = ri(r, 2, 4);
    const c1 = ri(r, 5, 12), c2 = k * c1 + ri(r, 3, 9);
    return q("ch03-graph",
      `समीकरणों ${a}x + ${b}y = ${c1} तथा ${a * k}x + ky = ${c2} के आलेख समांतर रेखाएँ हों, तो k का मान कितना होगा?`,
      `The graphs of the equations ${a}x + ${b}y = ${c1} and ${a * k}x + ky = ${c2} are parallel lines. What is the value of k?`,
      String(b * k),
      `समांतर रेखाओं के लिए x और y के गुणांकों का अनुपात बराबर होता है, इसलिए k = ${b} × ${k} = ${b * k}।`); },
  (r, d) => { const a = ri(r, 2, 5 + d), b = ri(r, 2, 6), c = ri(r, 3, 9), k = ri(r, 2, 4);
    return q("ch03-cross",
      `समीकरण युग्म ${a}x + ${b}y = ${c} तथा ${a * k}x + ${b * k}y = k के अनंत हल हों, तो k का मान कितना होगा?`,
      `The pair of equations ${a}x + ${b}y = ${c} and ${a * k}x + ${b * k}y = k has infinitely many solutions. What is the value of k?`,
      String(c * k),
      `अनंत हलों के लिए तीनों अनुपात बराबर होते हैं। दूसरा समीकरण पहले का ${k} गुना है, इसलिए k = ${c} × ${k} = ${c * k}।`); },
  (r, d) => { const son = ri(r, 6, 12 + d), mult = ri(r, 3, 5), father = mult * son;
    return q("ch03-word",
      `पिता की आयु पुत्र की आयु की ${mult} गुनी है। दोनों की आयु का योग ${father + son} वर्ष है। पुत्र की आयु कितनी होगी?`,
      `A father's age is ${mult} times his son's age. The sum of their ages is ${father + son} years. What is the son's age?`,
      `${son} वर्ष`,
      `पुत्र की आयु x मानने पर ${mult}x + x = ${father + son} मिलता है, इसलिए x = ${son} वर्ष।`); },
  (r, d) => { const boat = ri(r, 8, 14 + 2 * d), stream = ri(r, 2, 5);
    return q("ch03-word",
      `एक नाव धारा के अनुकूल ${boat + stream} किमी/घंटा और धारा के प्रतिकूल ${boat - stream} किमी/घंटा की चाल से चलती है। धारा की चाल कितनी होगी?`,
      `A boat moves at ${boat + stream} km/h downstream and ${boat - stream} km/h upstream. What is the speed of the stream?`,
      `${stream} किमी/घंटा`,
      `धारा की चाल = (${boat + stream} − ${boat - stream})/2 = ${stream} किमी/घंटा।`); },
  (r, d) => { const pen = ri(r, 5, 12 + d), copy = pen + ri(r, 10, 25);
    const n1 = ri(r, 2, 4), m1 = ri(r, 1, 3), n2 = 1, m2 = m1 + ri(r, 1, 3);
    const t1 = n1 * pen + m1 * copy, t2 = n2 * pen + m2 * copy;
    return q("ch03-word",
      `${n1} कलमों तथा ${m1} कॉपियों का मूल्य ₹${t1} है। ${n2} कलमों तथा ${m2} कॉपियों का मूल्य ₹${t2} है। एक कलम का मूल्य कितना होगा?`,
      `The cost of ${n1} pens and ${m1} notebooks is ₹${t1}. The cost of ${n2} pens and ${m2} notebooks is ₹${t2}. What is the cost of one pen?`,
      `₹${pen}`,
      `कलम का मूल्य x और कॉपी का मूल्य y मानकर समीकरण हल करने पर x = ${pen} मिलता है, इसलिए एक कलम ₹${pen} की है।`); },
];

// ---------------------------------------------------------------- ch06
// Triangles — 10 template.
const CH06: TestTemplate[] = [
  (r, d) => { const k = ri(r, 2, 4 + d), side = ri(r, 3, 8 + d);
    return q("ch06-similar",
      `दो समरूप त्रिभुजों की संगत भुजाओं का अनुपात 1:${k} है। छोटे त्रिभुज की एक भुजा ${side} सेमी है। बड़े त्रिभुज की संगत भुजा कितनी होगी?`,
      `The ratio of corresponding sides of two similar triangles is 1:${k}. One side of the smaller triangle is ${side} cm. What is the corresponding side of the larger triangle?`,
      `${side * k} सेमी`,
      `संगत भुजा ${k} गुनी होगी, इसलिए लंबाई = ${side} × ${k} = ${side * k} सेमी।`); },
  (r, d) => { const ad = ri(r, 2, 6 + d), db = ri(r, 2, 6), ae = ad * ri(r, 1, 3);
    const ec = (db * ae) / ad;
    return q("ch06-bpt",
      `त्रिभुज ABC में DE, BC के समांतर है। AD = ${ad} सेमी, DB = ${db} सेमी और AE = ${ae} सेमी है। EC की लंबाई कितनी होगी?`,
      `In triangle ABC, DE is parallel to BC. AD = ${ad} cm, DB = ${db} cm and AE = ${ae} cm. What is the length of EC?`,
      `${dec(ec)} सेमी`,
      `आधारभूत समानुपातिकता से AD/DB = AE/EC होता है, इसलिए EC = ${db} × ${ae}/${ad} = ${dec(ec)} सेमी।`); },
  (r, d) => { const db = ri(r, 2, 6 + d), ae = ri(r, 3, 8), ec = ri(r, 2, 6), ad = (db * ae) / ec;
    return q("ch06-bpt",
      `त्रिभुज ABC में DE, BC के समांतर है। DB = ${db} सेमी, AE = ${ae} सेमी और EC = ${ec} सेमी है। AD की लंबाई कितनी होगी?`,
      `In triangle ABC, DE is parallel to BC. DB = ${db} cm, AE = ${ae} cm and EC = ${ec} cm. What is the length of AD?`,
      `${dec(ad)} सेमी`,
      `आधारभूत समानुपातिकता से AD = DB × AE/EC = ${db} × ${ae}/${ec} = ${dec(ad)} सेमी।`); },
  (r, d) => { const k = ri(r, 2, 4 + d), small = ri(r, 5, 15 + 3 * d);
    return q("ch06-area",
      `दो समरूप त्रिभुजों की संगत भुजाओं का अनुपात 1:${k} है। छोटे त्रिभुज का क्षेत्रफल ${small} वर्ग सेमी है। बड़े त्रिभुज का क्षेत्रफल कितना होगा?`,
      `The ratio of corresponding sides of two similar triangles is 1:${k}. The area of the smaller triangle is ${small} square cm. What is the area of the larger triangle?`,
      `${small * k * k} वर्ग सेमी`,
      `क्षेत्रफलों का अनुपात भुजाओं के अनुपात का वर्ग होता है, इसलिए बड़ा क्षेत्रफल = ${small} × ${k * k} = ${small * k * k} वर्ग सेमी।`); },
  (r, d) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 1 + d);
    return q("ch06-pythagoras",
      `एक समकोण त्रिभुज की दो भुजाएँ ${p * k} सेमी तथा ${b * k} सेमी हैं। कर्ण की लंबाई कितनी होगी?`,
      `Two sides of a right triangle are ${p * k} cm and ${b * k} cm. What is the length of the hypotenuse?`,
      `${h * k} सेमी`,
      `कर्ण का वर्ग = ${p * k}² + ${b * k}² = ${(p * k) ** 2 + (b * k) ** 2}, इसलिए कर्ण = ${h * k} सेमी।`); },
  (r, d) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 1 + d);
    return q("ch06-pythagoras",
      `एक समकोण त्रिभुज का कर्ण ${h * k} सेमी है और एक भुजा ${b * k} सेमी है। दूसरी भुजा कितनी होगी?`,
      `The hypotenuse of a right triangle is ${h * k} cm and one side is ${b * k} cm. What is the other side?`,
      `${p * k} सेमी`,
      `दूसरी भुजा का वर्ग = ${h * k}² − ${b * k}² = ${(h * k) ** 2 - (b * k) ** 2}, इसलिए दूसरी भुजा = ${p * k} सेमी।`); },
  (r, d) => { const k = ri(r, 2, 4 + d), per = ri(r, 10, 25 + 5 * d);
    return q("ch06-similar",
      `दो समरूप त्रिभुजों की संगत भुजाओं का अनुपात 1:${k} है। छोटे त्रिभुज का परिमाप ${per} सेमी है। बड़े त्रिभुज का परिमाप कितना होगा?`,
      `The ratio of corresponding sides of two similar triangles is 1:${k}. The perimeter of the smaller triangle is ${per} cm. What is the perimeter of the larger triangle?`,
      `${per * k} सेमी`,
      `परिमापों का अनुपात भुजाओं के अनुपात के बराबर होता है, इसलिए बड़ा परिमाप = ${per} × ${k} = ${per * k} सेमी।`); },
  (r, d) => { const [p, b] = pick(r, [[3, 12], [4, 9], [2, 8], [5, 20], [6, 6], [8, 8], [9, 16], [4, 16]] as [number, number][]);
    const ad = Math.sqrt(p * b);
    return q("ch06-similar",
      `समकोण त्रिभुज ABC में कोण A समकोण है और AD, कर्ण BC पर लंब है। BD = ${p} सेमी तथा DC = ${b} सेमी है। AD की लंबाई कितनी होगी?`,
      `In right triangle ABC, angle A is the right angle and AD is perpendicular to the hypotenuse BC. BD = ${p} cm and DC = ${b} cm. What is the length of AD?`,
      `${dec(ad)} सेमी`,
      `समरूपता से AD² = BD × DC = ${p} × ${b} = ${p * b} होता है, इसलिए AD = ${dec(ad)} सेमी।`); },
  (r, d) => { const a = ri(r, 3, 6), b = a + ri(r, 1, 4), c = b + ri(r, 1, 4), k = ri(r, 2, 3 + d);
    const per = (a + b + c) * k, longest = c * k;
    return q("ch06-criteria",
      `एक त्रिभुज की भुजाओं का अनुपात ${a}:${b}:${c} है और उसका परिमाप ${per} सेमी है। सबसे लंबी भुजा कितनी होगी?`,
      `The sides of a triangle are in the ratio ${a}:${b}:${c} and its perimeter is ${per} cm. What is the longest side?`,
      `${longest} सेमी`,
      `अनुपात का एक भाग = ${per}/${a + b + c} = ${k} सेमी है, इसलिए सबसे लंबी भुजा = ${c} × ${k} = ${longest} सेमी।`); },
  (r, d) => { const angA = pick(r, [35, 40, 45, 50, 55, 60, 65]), angB = pick(r, [30, 45, 55, 60, 70]);
    const angC = 180 - angA - angB;
    return q("ch06-criteria",
      `त्रिभुज ABC, त्रिभुज PQR के समरूप है। कोण A = ${angA}° और कोण B = ${angB}° है। कोण R कितने डिग्री का होगा?`,
      `Triangle ABC is similar to triangle PQR. Angle A = ${angA}° and angle B = ${angB}°. How many degrees is angle R?`,
      `${angC}°`,
      `कोण C = 180° − ${angA}° − ${angB}° = ${angC}° है। समरूपता में कोण R, कोण C के संगत है, इसलिए कोण R = ${angC}°।`); },
];

// ---------------------------------------------------------------- ch07
// Coordinate Geometry — 10 template.
const CH07: TestTemplate[] = [
  (r, d) => { const [p, b, h] = pick(r, TRIPLES), x1 = ri(r, 0, 5), y1 = ri(r, 0, 5);
    return q("ch07-distance",
      `बिंदुओं (${x1}, ${y1}) तथा (${x1 + p}, ${y1 + b}) के बीच की दूरी कितनी होगी?`,
      `What is the distance between the points (${x1}, ${y1}) and (${x1 + p}, ${y1 + b})?`,
      `${h} इकाई`,
      `दूरी का वर्ग = ${p}² + ${b}² = ${p * p + b * b}, इसलिए दूरी = ${h} इकाई।`); },
  (r, d) => { const x1 = ri(r, 1, 9), x2 = x1 + ri(r, 2, 10), y1 = ri(r, 1, 9), y2 = y1 + ri(r, 2, 10);
    return q("ch07-section",
      `बिंदुओं (${x1}, ${y1}) तथा (${x2}, ${y2}) को जोड़ने वाले रेखाखंड के मध्य-बिंदु का x-निर्देशांक कितना होगा?`,
      `What is the x-coordinate of the midpoint of the line segment joining the points (${x1}, ${y1}) and (${x2}, ${y2})?`,
      dec((x1 + x2) / 2),
      `मध्य-बिंदु का x-निर्देशांक = (${x1} + ${x2})/2 = ${dec((x1 + x2) / 2)}।`); },
  (r, d) => { const m = ri(r, 1, 3), n = ri(r, 1, 3), x1 = ri(r, 0, 6), y1 = ri(r, 0, 6);
    const x2 = x1 + (m + n) * ri(r, 1, 3), y2 = y1 + (m + n) * ri(r, 1, 3);
    const px = (m * x2 + n * x1) / (m + n);
    return q("ch07-section",
      `बिंदु P, बिंदुओं (${x1}, ${y1}) तथा (${x2}, ${y2}) को जोड़ने वाले रेखाखंड को ${m}:${n} के अनुपात में अंतः विभाजित करता है। P का x-निर्देशांक कितना होगा?`,
      `Point P divides the line segment joining (${x1}, ${y1}) and (${x2}, ${y2}) internally in the ratio ${m}:${n}. What is the x-coordinate of P?`,
      dec(px),
      `विभाजन सूत्र से P का x-निर्देशांक = (${m} × ${x2} + ${n} × ${x1})/${m + n} = ${dec(px)}।`); },
  (r, d) => { const k = ri(r, 1, 4), x1 = ri(r, 0, 5), step = ri(r, 2, 5);
    const x2 = x1 + (k + 1) * step, px = x1 + k * step, y1 = ri(r, 1, 6), y2 = y1 + (k + 1) * ri(r, 1, 3);
    const py = y1 + ((y2 - y1) * k) / (k + 1);
    return q("ch07-section",
      `बिंदु (${px}, ${dec(py)}) बिंदुओं (${x1}, ${y1}) तथा (${x2}, ${y2}) को जोड़ने वाले रेखाखंड को k:1 के अनुपात में अंतः विभाजित करता है। k का मान कितना होगा?`,
      `The point (${px}, ${dec(py)}) divides the line segment joining (${x1}, ${y1}) and (${x2}, ${y2}) internally in the ratio k:1. What is the value of k?`,
      String(k),
      `x-निर्देशांक से (${px} − ${x1})/(${x2} − ${px}) = ${k * step}/${step} = ${k} मिलता है, इसलिए k = ${k}।`); },
  (r, d) => { const base = 2 * ri(r, 3, 8 + d), height = ri(r, 3, 9 + d), x0 = ri(r, 0, 4), y0 = ri(r, 0, 4);
    const area = (base * height) / 2;
    return q("ch07-area",
      `त्रिभुज के शीर्ष (${x0}, ${y0}), (${x0 + base}, ${y0}) तथा (${x0}, ${y0 + height}) हैं। त्रिभुज का क्षेत्रफल कितना होगा?`,
      `The vertices of a triangle are (${x0}, ${y0}), (${x0 + base}, ${y0}) and (${x0}, ${y0 + height}). What is the area of the triangle?`,
      `${area} वर्ग इकाई`,
      `आधार ${base} इकाई और ऊँचाई ${height} इकाई है, इसलिए क्षेत्रफल = ${base} × ${height}/2 = ${area} वर्ग इकाई।`); },
  (r, d) => { const a = ri(r, 2, 8 + d), b = a + 2 * ri(r, 2, 6), h = ri(r, 3, 9);
    const x = (a + b) / 2;
    return q("ch07-distance",
      `x-अक्ष पर स्थित वह बिंदु जिसका x-निर्देशांक बिंदुओं (${a}, ${h}) तथा (${b}, ${h}) से समान दूरी पर है, उसका x-निर्देशांक कितना होगा?`,
      `A point on the x-axis is at equal distance from the points (${a}, ${h}) and (${b}, ${h}). What is its x-coordinate?`,
      dec(x),
      `दोनों बिंदुओं की ऊँचाई बराबर है, इसलिए समान दूरी वाला बिंदु ठीक बीच में होगा। x-निर्देशांक = (${a} + ${b})/2 = ${dec(x)}।`); },
  (r, d) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 2);
    return q("ch07-distance",
      `बिंदु (${p * k}, ${b * k}) की मूल बिंदु से दूरी कितनी होगी?`,
      `What is the distance of the point (${p * k}, ${b * k}) from the origin?`,
      `${h * k} इकाई`,
      `दूरी का वर्ग = ${p * k}² + ${b * k}² = ${(p * k) ** 2 + (b * k) ** 2}, इसलिए दूरी = ${h * k} इकाई।`); },
  (r, d) => { const ax = ri(r, 0, 5), ay = ri(r, 0, 5), bx = ax + ri(r, 3, 8), by = ay + ri(r, 0, 4);
    const cx = bx + ri(r, 1, 5), cy = by + ri(r, 3, 7), dx = ax + (cx - bx);
    return q("ch07-section",
      `ABCD एक समांतर चतुर्भुज है जिसके शीर्ष A(${ax}, ${ay}), B(${bx}, ${by}) तथा C(${cx}, ${cy}) हैं। शीर्ष D का x-निर्देशांक कितना होगा?`,
      `ABCD is a parallelogram with vertices A(${ax}, ${ay}), B(${bx}, ${by}) and C(${cx}, ${cy}). What is the x-coordinate of vertex D?`,
      String(dx),
      `समांतर चतुर्भुज के विकर्ण एक-दूसरे को समद्विभाजित करते हैं, इसलिए D का x-निर्देशांक = ${ax} + ${cx} − ${bx} = ${dx}।`); },
  (r, d) => { const mx = ri(r, 4, 9), my = ri(r, 4, 9), ax = ri(r, 0, mx - 1), ay = ri(r, 0, my - 1);
    const bx = 2 * mx - ax;
    return q("ch07-section",
      `रेखाखंड AB का मध्य-बिंदु (${mx}, ${my}) है और A के निर्देशांक (${ax}, ${ay}) हैं। B का x-निर्देशांक कितना होगा?`,
      `The midpoint of line segment AB is (${mx}, ${my}) and the coordinates of A are (${ax}, ${ay}). What is the x-coordinate of B?`,
      String(bx),
      `मध्य-बिंदु के x-निर्देशांक से B का x-निर्देशांक = 2 × ${mx} − ${ax} = ${bx}।`); },
  (r, d) => { const x1 = ri(r, 0, 4), y1 = ri(r, 0, 4), stepx = ri(r, 1, 3), stepy = ri(r, 1, 3);
    const kx = x1 + 3 * stepx, ky = y1 + 3 * stepy;
    return q("ch07-area",
      `बिंदु (${x1}, ${y1}), (${x1 + stepx}, ${y1 + stepy}) तथा (k, ${ky}) संरेख हैं। k का मान कितना होगा?`,
      `The points (${x1}, ${y1}), (${x1 + stepx}, ${y1 + stepy}) and (k, ${ky}) are collinear. What is the value of k?`,
      String(kx),
      `पहले दो बिंदुओं से हर चरण में x में ${stepx} और y में ${stepy} की वृद्धि होती है। y = ${ky} तक तीन चरण लगते हैं, इसलिए k = ${x1} + 3 × ${stepx} = ${kx}।`); },
];

// ---------------------------------------------------------------- ch09
// Heights and Distances — 10 template.
const CH09: TestTemplate[] = [
  (r, d) => { const dist = 5 * ri(r, 4, 10 + 2 * d);
    return q("ch09-height-distance",
      `एक मीनार के पाद से ${dist} मीटर दूर स्थित बिंदु से मीनार के शिखर का उन्नयन कोण 45° है। मीनार की ऊँचाई कितनी होगी?`,
      `From a point ${dist} m away from the foot of a tower, the angle of elevation of the top of the tower is 45°. What is the height of the tower?`,
      `${dist} मीटर`,
      `tan 45° = ऊँचाई/${dist} = 1 होता है, इसलिए ऊँचाई = ${dist} मीटर।`); },
  (r, d) => { const dist = 5 * ri(r, 3, 8 + d), h = dist * Math.sqrt(3);
    return q("ch09-height-distance",
      `एक खंभे के पाद से ${dist} मीटर दूर खड़े व्यक्ति को खंभे के शिखर का उन्नयन कोण 60° दिखता है। खंभे की ऊँचाई दशमलव के दो अंकों तक कितनी होगी?`,
      `A person standing ${dist} m away from the foot of a pole sees the angle of elevation of its top as 60°. What is the height of the pole, correct to two decimal places?`,
      `${dec(h)} मीटर`,
      `ऊँचाई = ${dist} × tan 60° = ${dist}√3 ≈ ${dec(h)} मीटर।`); },
  (r, d) => { const shadow = 3 * ri(r, 4, 10 + d), h = shadow / Math.sqrt(3);
    return q("ch09-height-distance",
      `एक पेड़ की छाया ${shadow} मीटर लंबी है और सूर्य का उन्नयन कोण 30° है। पेड़ की ऊँचाई दशमलव के दो अंकों तक कितनी होगी?`,
      `The shadow of a tree is ${shadow} m long and the angle of elevation of the sun is 30°. What is the height of the tree, correct to two decimal places?`,
      `${dec(h)} मीटर`,
      `ऊँचाई = ${shadow} × tan 30° = ${shadow}/√3 ≈ ${dec(h)} मीटर।`); },
  (r, d) => { const h = 10 * ri(r, 3, 6 + d), dist = h / Math.sqrt(3);
    return q("ch09-height-distance",
      `${h} मीटर ऊँची इमारत के शिखर का उन्नयन कोण किसी बिंदु से 60° है। वह बिंदु इमारत के पाद से दशमलव के दो अंकों तक कितनी दूर होगा?`,
      `The angle of elevation of the top of a ${h} m tall building from a point is 60°. How far is the point from the foot of the building, correct to two decimal places?`,
      `${dec(dist)} मीटर`,
      `दूरी = ${h}/tan 60° = ${h}/√3 ≈ ${dec(dist)} मीटर।`); },
  (r, d) => { const h = 5 * ri(r, 4, 10 + d);
    return q("ch09-height-distance",
      `एक पतंग ज़मीन से ${h} मीटर ऊँचाई पर है और डोरी ज़मीन से 30° का कोण बनाती है। डोरी की लंबाई कितनी होगी?`,
      `A kite is at a height of ${h} m above the ground and its string makes an angle of 30° with the ground. What is the length of the string?`,
      `${2 * h} मीटर`,
      `sin 30° = ${h}/डोरी = 1/2 होता है, इसलिए डोरी = ${h} × 2 = ${2 * h} मीटर।`); },
  (r, d) => { const foot = ri(r, 2, 5 + d);
    return q("ch09-height-distance",
      `एक सीढ़ी दीवार से लगी है। सीढ़ी का निचला सिरा दीवार से ${foot} मीटर दूर है और सीढ़ी ज़मीन से 60° का कोण बनाती है। सीढ़ी की लंबाई कितनी होगी?`,
      `A ladder rests against a wall. Its lower end is ${foot} m away from the wall and the ladder makes an angle of 60° with the ground. What is the length of the ladder?`,
      `${2 * foot} मीटर`,
      `cos 60° = ${foot}/सीढ़ी = 1/2 होता है, इसलिए सीढ़ी = ${foot} × 2 = ${2 * foot} मीटर।`); },
  (r, d) => { const h = 10 * ri(r, 4, 9 + d);
    return q("ch09-height-distance",
      `${h} मीटर ऊँची चट्टान के शिखर से एक नाव का अवनमन कोण 45° है। नाव चट्टान के पाद से कितनी दूर होगी?`,
      `From the top of a ${h} m high cliff, the angle of depression of a boat is 45°. How far is the boat from the foot of the cliff?`,
      `${h} मीटर`,
      `अवनमन कोण 45° होने पर दूरी ऊँचाई के बराबर होती है, इसलिए दूरी = ${h} मीटर।`); },
  (r, d) => { const eye = pick(r, [1.5, 1.6, 1.7]), dist = 5 * ri(r, 3, 7 + d);
    const total = eye + dist;
    return q("ch09-height-distance",
      `एक व्यक्ति की आँख ज़मीन से ${eye} मीटर ऊँची है। वह ${dist} मीटर दूर स्थित मीनार के शिखर को 45° उन्नयन कोण पर देखता है। मीनार की कुल ऊँचाई कितनी होगी?`,
      `A person's eye is ${eye} m above the ground. The person sees the top of a tower ${dist} m away at an angle of elevation of 45°. What is the total height of the tower?`,
      `${dec(total)} मीटर`,
      `आँख की ऊँचाई से ऊपर का भाग ${dist} मीटर है, इसलिए कुल ऊँचाई = ${eye} + ${dist} = ${dec(total)} मीटर।`); },
  (r, d) => { const h = 5 * ri(r, 3, 6 + d), diff = h * (Math.sqrt(3) - 1 / Math.sqrt(3));
    return q("ch09-height-distance",
      `एक खंभे की छाया की लंबाई सूर्य के उन्नयन कोण 30° होने पर, कोण 60° होने की तुलना में लगभग ${dec(diff)} मीटर अधिक है। खंभे की ऊँचाई कितनी होगी?`,
      `The shadow of a pole is ${dec(diff)} m longer when the angle of elevation of the sun is 30° than when it is 60°, approximately. What is the height of the pole?`,
      `${h} मीटर`,
      `ऊँचाई h मानने पर छायाओं का अंतर h√3 − h/√3 होता है। दिया अंतर रखने पर h = ${h} मीटर आता है।`); },
  (r) => { const [num, den, ang] = pick(r, [
      [1, 1, 45], [1, 2, 30], [2, 1, 60]] as [number, number, number][]);
    const k = pick(r, [5, 10, 15, 20]);
    return q("ch09-height-distance",
      `एक मीनार की ऊँचाई ${num * k} मीटर है और उसके पाद से ${den * k} मीटर दूर स्थित बिंदु से शिखर का उन्नयन कोण θ है। θ कितने डिग्री का होगा?`,
      `A tower is ${num * k} m high and the angle of elevation of its top from a point ${den * k} m away from its foot is θ. How many degrees is θ?`,
      `${ang}°`,
      `tan θ = ${num * k}/${den * k} = ${fr(num, den)} है, इसलिए θ = ${ang}°।`); },
];

// ---------------------------------------------------------------- ch10
// Circles — 10 template.
const CH10: TestTemplate[] = [
  (r, d) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 1 + d);
    return q("ch10-tangent",
      `एक वृत्त की त्रिज्या ${p * k} सेमी है। केंद्र से ${h * k} सेमी दूर स्थित बिंदु से खींची गई स्पर्श रेखा की लंबाई कितनी होगी?`,
      `The radius of a circle is ${p * k} cm. What is the length of the tangent drawn from a point ${h * k} cm away from the centre?`,
      `${b * k} सेमी`,
      `स्पर्श रेखा की लंबाई का वर्ग = ${h * k}² − ${p * k}² = ${(h * k) ** 2 - (p * k) ** 2}, इसलिए लंबाई = ${b * k} सेमी।`); },
  (r, d) => { const ang = pick(r, [50, 60, 70, 80, 100, 110, 120, 130]);
    return q("ch10-two-tangents",
      `बाह्य बिंदु P से वृत्त पर PA तथा PB दो स्पर्श रेखाएँ हैं। केंद्र O पर कोण AOB = ${ang}° है। कोण APB कितने डिग्री का होगा?`,
      `PA and PB are two tangents from an external point P to a circle. Angle AOB at the centre O is ${ang}°. How many degrees is angle APB?`,
      `${180 - ang}°`,
      `चतुर्भुज OAPB में दो कोण समकोण हैं, इसलिए कोण APB = 180° − ${ang}° = ${180 - ang}°।`); },
  (r, d) => { const ang = pick(r, [35, 40, 45, 50, 55, 65, 70]);
    return q("ch10-tangent",
      `वृत्त के बिंदु A पर स्पर्श रेखा तथा जीवा AB के बीच का कोण ${ang}° है। जीवा AB द्वारा एकांतर खंड में बना कोण कितने डिग्री का होगा?`,
      `The angle between the tangent at point A of a circle and the chord AB is ${ang}°. How many degrees is the angle made by chord AB in the alternate segment?`,
      `${ang}°`,
      `एकांतर खंड के नियम से दोनों कोण बराबर होते हैं, इसलिए कोण = ${ang}°।`); },
  (r, d) => { const rad = ri(r, 4, 9 + d);
    return q("ch10-two-tangents",
      `बाह्य बिंदु P से वृत्त पर खींची गई स्पर्श रेखा PA केंद्र O के साथ कोण APO = 30° बनाती है। वृत्त की त्रिज्या ${rad} सेमी है। OP की लंबाई कितनी होगी?`,
      `The tangent PA drawn from an external point P to a circle makes angle APO = 30° with the centre O. The radius of the circle is ${rad} cm. What is the length of OP?`,
      `${2 * rad} सेमी`,
      `sin 30° = त्रिज्या/OP = 1/2 होता है, इसलिए OP = ${rad} × 2 = ${2 * rad} सेमी।`); },
  (r, d) => { const x = ri(r, 4, 10 + d), add = ri(r, 2, 8);
    return q("ch10-two-tangents",
      `बाह्य बिंदु P से वृत्त पर दो स्पर्श रेखाएँ PA तथा PB हैं। PA = ${x + add} सेमी और PB = (x + ${add}) सेमी है। x का मान कितना होगा?`,
      `PA and PB are two tangents from an external point P to a circle. PA = ${x + add} cm and PB = (x + ${add}) cm. What is the value of x?`,
      String(x),
      `एक ही बाह्य बिंदु से खींची गई स्पर्श रेखाएँ बराबर होती हैं, इसलिए x + ${add} = ${x + add} और x = ${x}।`); },
  (r, d) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 1 + d);
    return q("ch10-tangent",
      `एक वृत्त की त्रिज्या ${h * k} सेमी है। केंद्र से ${p * k} सेमी दूर स्थित जीवा की लंबाई कितनी होगी?`,
      `The radius of a circle is ${h * k} cm. What is the length of a chord at a distance of ${p * k} cm from the centre?`,
      `${2 * b * k} सेमी`,
      `जीवा के आधे भाग का वर्ग = ${h * k}² − ${p * k}² = ${(h * k) ** 2 - (p * k) ** 2}, इसलिए आधा भाग ${b * k} सेमी और जीवा ${2 * b * k} सेमी है।`); },
  (r, d) => { const ang = pick(r, [25, 30, 35, 40, 45, 50, 55]);
    return q("ch10-tangent",
      `वृत्त के बिंदु T पर स्पर्श रेखा TP है और TQ एक जीवा है। कोण PTQ = ${ang}° है। जीवा TQ द्वारा एकांतर खंड में बना कोण कितने डिग्री का होगा?`,
      `TP is a tangent at point T of a circle and TQ is a chord. Angle PTQ = ${ang}°. How many degrees is the angle made by chord TQ in the alternate segment?`,
      `${ang}°`,
      `एकांतर खंड के नियम से वह कोण स्पर्श रेखा तथा जीवा के बीच के कोण के बराबर होता है, इसलिए कोण = ${ang}°।`); },
  (r, d) => { const bc = ri(r, 8, 13 + d), cd = ri(r, 4, 9), da = ri(r, 6, 11);
    const ab = bc + da - cd;
    return q("ch10-two-tangents",
      `चतुर्भुज ABCD एक वृत्त को चारों ओर से स्पर्श करता है। BC = ${bc} सेमी, CD = ${cd} सेमी और DA = ${da} सेमी है। AB की लंबाई कितनी होगी?`,
      `Quadrilateral ABCD circumscribes a circle. BC = ${bc} cm, CD = ${cd} cm and DA = ${da} cm. What is the length of AB?`,
      `${ab} सेमी`,
      `परिगत चतुर्भुज में सम्मुख भुजाओं के योग बराबर होते हैं, इसलिए AB = ${bc} + ${da} − ${cd} = ${ab} सेमी।`); },
  (r, d) => { const x = ri(r, 3, 8 + d), y = ri(r, 4, 9 + d), z = ri(r, 5, 10 + d);
    const a = y + z, b = z + x, c = x + y;
    return q("ch10-tangent",
      `त्रिभुज की भुजाएँ ${a} सेमी, ${b} सेमी तथा ${c} सेमी हैं और त्रिभुज के अंदर एक वृत्त तीनों भुजाओं को स्पर्श करता है। ${a} सेमी वाली भुजा पर स्पर्श बिंदु से एक शीर्ष तक का खंड कितना होगा यदि वह खंड ${b} सेमी वाली भुजा से जुड़ा है?`,
      `The sides of a triangle are ${a} cm, ${b} cm and ${c} cm, and a circle inside the triangle touches all three sides. On the side of length ${a} cm, what is the segment from the point of contact to the vertex that is joined to the side of length ${b} cm?`,
      `${z} सेमी`,
      `स्पर्श खंडों को x, y, z मानने पर भुजाएँ y + z, z + x तथा x + y बनती हैं। हल करने पर माँगा खंड ${z} सेमी आता है।`); },
  (r, d) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 1 + d);
    return q("ch10-two-tangents",
      `एक वृत्त की त्रिज्या ${p * k} सेमी है और बाह्य बिंदु P से स्पर्श रेखा की लंबाई ${b * k} सेमी है। P की केंद्र से दूरी कितनी होगी?`,
      `The radius of a circle is ${p * k} cm and the length of the tangent from an external point P is ${b * k} cm. What is the distance of P from the centre?`,
      `${h * k} सेमी`,
      `दूरी का वर्ग = ${p * k}² + ${b * k}² = ${(p * k) ** 2 + (b * k) ** 2}, इसलिए दूरी = ${h * k} सेमी।`); },
];

// ---------------------------------------------------------------- ch11
// Constructions — 10 template (sirf numeric maan, rachna ke charan nahi).
const CH11: TestTemplate[] = [
  (r, d) => { const m = ri(r, 2, 5), n = ri(r, 1, 4), part = ri(r, 2, 6 + d);
    const total = (m + n) * part, longer = Math.max(m, n) * part;
    return q("ch11-divide",
      `${total} सेमी लंबे रेखाखंड को ${m}:${n} के अनुपात में विभाजित किया गया है। बड़े भाग की लंबाई कितनी होगी?`,
      `A line segment ${total} cm long is divided in the ratio ${m}:${n}. What is the length of the larger part?`,
      `${longer} सेमी`,
      `अनुपात का एक भाग = ${total}/${m + n} = ${part} सेमी है, इसलिए बड़ा भाग = ${Math.max(m, n)} × ${part} = ${longer} सेमी।`); },
  (r, d) => { const [p, b, h] = pick(r, TRIPLES), k = ri(r, 1, 1 + d);
    return q("ch11-tangents",
      `रचना में ${p * k} सेमी त्रिज्या वाले वृत्त के केंद्र से ${h * k} सेमी दूर स्थित बिंदु से स्पर्श रेखा खींची गई है। स्पर्श रेखा की लंबाई कितनी होगी?`,
      `In a construction, a tangent is drawn from a point ${h * k} cm away from the centre of a circle of radius ${p * k} cm. What is the length of the tangent?`,
      `${b * k} सेमी`,
      `स्पर्श रेखा की लंबाई का वर्ग = ${h * k}² − ${p * k}² = ${(h * k) ** 2 - (p * k) ** 2}, इसलिए लंबाई = ${b * k} सेमी।`); },
  (r, d) => { const n = ri(r, 4, 8 + d), part = ri(r, 2, 6);
    return q("ch11-divide",
      `${n * part} सेमी लंबे रेखाखंड को ${n} बराबर भागों में विभाजित किया गया है। प्रत्येक भाग की लंबाई कितनी होगी?`,
      `A line segment ${n * part} cm long is divided into ${n} equal parts. What is the length of each part?`,
      `${part} सेमी`,
      `प्रत्येक भाग = ${n * part}/${n} = ${part} सेमी।`); },
  (r, d) => { const m = ri(r, 2, 4), n = m + ri(r, 1, 3), side = n * ri(r, 2, 5 + d);
    const ans = (side * m) / n;
    return q("ch11-divide",
      `समरूप त्रिभुज की रचना में स्केल गुणक ${m}/${n} रखा गया है। मूल त्रिभुज की एक भुजा ${side} सेमी है। नए त्रिभुज की संगत भुजा कितनी होगी?`,
      `In the construction of a similar triangle, the scale factor is kept as ${m}/${n}. One side of the original triangle is ${side} cm. What is the corresponding side of the new triangle?`,
      `${dec(ans)} सेमी`,
      `नई भुजा = ${side} × ${m}/${n} = ${dec(ans)} सेमी।`); },
  (r) => { const ang = pick(r, [50, 60, 70, 80, 90, 100, 110, 120]);
    return q("ch11-divide",
      `${ang}° के कोण का समद्विभाजक खींचा गया है। बने हुए प्रत्येक कोण का माप कितने डिग्री होगा?`,
      `The bisector of an angle of ${ang}° is drawn. How many degrees will each of the formed angles measure?`,
      `${ang / 2}°`,
      `समद्विभाजक कोण को दो बराबर भागों में बाँटता है, इसलिए प्रत्येक कोण = ${ang}/2 = ${ang / 2}°।`); },
  (r, d) => { const dist = ri(r, 5, 12 + 2 * d);
    return q("ch11-divide",
      `रेखाखंड AB के लंब-समद्विभाजक पर स्थित बिंदु P की A से दूरी ${dist} सेमी है। P की B से दूरी कितनी होगी?`,
      `Point P lies on the perpendicular bisector of line segment AB and its distance from A is ${dist} cm. What is the distance of P from B?`,
      `${dist} सेमी`,
      `लंब-समद्विभाजक का प्रत्येक बिंदु दोनों सिरों से समान दूरी पर होता है, इसलिए दूरी = ${dist} सेमी।`); },
  (r, d) => { const rad = ri(r, 3, 8 + d);
    return q("ch11-tangents",
      `रचना में ${rad} सेमी त्रिज्या वाले वृत्त के केंद्र से ${2 * rad} सेमी दूर स्थित बिंदु से दो स्पर्श रेखाएँ खींची गई हैं। दोनों स्पर्श रेखाओं के बीच का कोण कितने डिग्री का होगा?`,
      `In a construction, two tangents are drawn from a point ${2 * rad} cm away from the centre of a circle of radius ${rad} cm. How many degrees will be the angle between the two tangents?`,
      "60°",
      `केंद्र से दूरी त्रिज्या की दोगुनी है, इसलिए प्रत्येक स्पर्श रेखा केंद्र-रेखा से 30° का कोण बनाती है। दोनों के बीच का कोण 60° होगा।`); },
  (r, d) => { const m = ri(r, 3, 6), n = ri(r, 1, m - 1), part = ri(r, 2, 5 + d);
    const seg = (m - n) * part, ext = n * part;
    return q("ch11-divide",
      `${seg} सेमी लंबे रेखाखंड को बाह्य रूप से ${m}:${n} के अनुपात में विभाजित करने वाला बिंदु निकटतम सिरे से कितनी दूर होगा?`,
      `A point divides a line segment ${seg} cm long externally in the ratio ${m}:${n}. How far will the point be from the nearer end?`,
      `${ext} सेमी`,
      `अनुपात का एक भाग = ${seg}/${m - n} = ${part} सेमी है, इसलिए निकटतम सिरे से दूरी = ${n} × ${part} = ${ext} सेमी।`); },
  (r, d) => { const m = ri(r, 3, 5 + d), n = ri(r, 1, 2), side = n * ri(r, 3, 7);
    const ans = (side * m) / n;
    return q("ch11-divide",
      `बड़े समरूप त्रिभुज की रचना में स्केल गुणक ${m}/${n} है। मूल त्रिभुज की एक भुजा ${side} सेमी है। बड़े त्रिभुज की संगत भुजा कितनी होगी?`,
      `In the construction of a larger similar triangle, the scale factor is ${m}/${n}. One side of the original triangle is ${side} cm. What is the corresponding side of the larger triangle?`,
      `${dec(ans)} सेमी`,
      `बड़ी भुजा = ${side} × ${m}/${n} = ${dec(ans)} सेमी।`); },
  (r) => { const inside = pick(r, [true, false]);
    return q("ch11-tangents",
      inside
        ? `वृत्त के अंदर स्थित एक बिंदु से वृत्त पर कितनी स्पर्श रेखाएँ खींची जा सकती हैं?`
        : `वृत्त के बाहर स्थित एक बिंदु से वृत्त पर कितनी स्पर्श रेखाएँ खींची जा सकती हैं?`,
      inside
        ? `How many tangents can be drawn to a circle from a point inside the circle?`
        : `How many tangents can be drawn to a circle from a point outside the circle?`,
      inside ? "0" : "2",
      inside
        ? `वृत्त के अंदर के बिंदु से जाने वाली हर रेखा वृत्त को दो बिंदुओं पर काटती है, इसलिए स्पर्श रेखाओं की संख्या 0 है।`
        : `बाह्य बिंदु से वृत्त के दोनों ओर एक-एक स्पर्श रेखा खींची जा सकती है, इसलिए संख्या 2 है।`); },
];

// ---------------------------------------------------------------- ch12
// Areas Related to Circles — 10 template (pi = 22/7).
const PI = 22 / 7;
const CH12: TestTemplate[] = [
  (r, d) => { const rad = pick(r, [7, 14, 21]), ang = pick(r, [60, 90, 120, 180]);
    const area = (ang / 360) * PI * rad * rad;
    return q("ch12-sector",
      `${rad} सेमी त्रिज्या वाले वृत्त के ${ang}° कोण वाले त्रिज्यखंड का क्षेत्रफल कितना होगा? (π = 22/7 लीजिए)`,
      `What is the area of a sector of angle ${ang}° of a circle of radius ${rad} cm? (Take π = 22/7)`,
      `${dec(area)} वर्ग सेमी`,
      `त्रिज्यखंड का क्षेत्रफल = (${ang}/360) × (22/7) × ${rad}² = ${dec(area)} वर्ग सेमी।`); },
  (r, d) => { const rad = pick(r, [7, 14, 21, 28]), ang = pick(r, [45, 60, 90, 120]);
    const arc = (ang / 360) * 2 * PI * rad;
    return q("ch12-sector",
      `${rad} सेमी त्रिज्या वाले वृत्त में ${ang}° कोण वाले चाप की लंबाई कितनी होगी? (π = 22/7 लीजिए)`,
      `What is the length of an arc of angle ${ang}° in a circle of radius ${rad} cm? (Take π = 22/7)`,
      `${dec(arc)} सेमी`,
      `चाप की लंबाई = (${ang}/360) × 2 × (22/7) × ${rad} = ${dec(arc)} सेमी।`); },
  (r, d) => { const rad = pick(r, [7, 14, 21]);
    const seg = (90 / 360) * PI * rad * rad - (rad * rad) / 2;
    return q("ch12-segment",
      `${rad} सेमी त्रिज्या वाले वृत्त के 90° कोण वाले वृत्तखंड का क्षेत्रफल दशमलव के दो अंकों तक कितना होगा? (π = 22/7 लीजिए)`,
      `What is the area of a segment of angle 90° of a circle of radius ${rad} cm, correct to two decimal places? (Take π = 22/7)`,
      `${dec(seg)} वर्ग सेमी`,
      `वृत्तखंड = त्रिज्यखंड − त्रिभुज = ${dec((90 / 360) * PI * rad * rad)} − ${(rad * rad) / 2} = ${dec(seg)} वर्ग सेमी।`); },
  (r, d) => { const inner = pick(r, [7, 14, 21]), outer = inner + pick(r, [7, 14]);
    const area = PI * (outer * outer - inner * inner);
    return q("ch12-combination",
      `एक वलय की बाहरी त्रिज्या ${outer} सेमी और आंतरिक त्रिज्या ${inner} सेमी है। वलय का क्षेत्रफल कितना होगा? (π = 22/7 लीजिए)`,
      `The outer radius of a ring is ${outer} cm and its inner radius is ${inner} cm. What is the area of the ring? (Take π = 22/7)`,
      `${dec(area)} वर्ग सेमी`,
      `वलय का क्षेत्रफल = (22/7) × (${outer}² − ${inner}²) = ${dec(area)} वर्ग सेमी।`); },
  (r, d) => { const rad = pick(r, [35, 42, 49]), rev = ri(r, 50, 200);
    const dist = rev * 2 * PI * rad / 100;
    return q("ch12-combination",
      `${rad} सेमी त्रिज्या वाला पहिया ${rev} चक्कर लगाता है। पहिए द्वारा तय की गई दूरी मीटर में कितनी होगी? (π = 22/7 लीजिए)`,
      `A wheel of radius ${rad} cm makes ${rev} revolutions. What distance in metres will the wheel cover? (Take π = 22/7)`,
      `${dec(dist)} मीटर`,
      `एक चक्कर में दूरी परिधि के बराबर होती है। कुल दूरी = ${rev} × 2 × (22/7) × ${rad} सेमी = ${dec(dist)} मीटर।`); },
  (r, d) => { const [rad, ang] = pick(r, [[21, 60], [14, 90], [7, 90], [21, 120], [21, 150]] as [number, number][]);
    const arc = (ang / 360) * 2 * PI * rad;
    return q("ch12-sector",
      `${rad} सेमी त्रिज्या वाले वृत्त के एक चाप की लंबाई ${dec(arc)} सेमी है। चाप द्वारा केंद्र पर बना कोण कितने डिग्री का होगा? (π = 22/7 लीजिए)`,
      `An arc of a circle of radius ${rad} cm has length ${dec(arc)} cm. How many degrees is the angle subtended by the arc at the centre? (Take π = 22/7)`,
      `${ang}°`,
      `चाप की लंबाई के सूत्र से कोण = ${dec(arc)} × 360/(2 × (22/7) × ${rad}) = ${ang}° आता है।`); },
  (r, d) => { const rad = pick(r, [7, 14, 21, 28]);
    const area = (PI * rad * rad) / 4;
    return q("ch12-sector",
      `${rad} सेमी त्रिज्या वाले वृत्त के चतुर्थांश का क्षेत्रफल कितना होगा? (π = 22/7 लीजिए)`,
      `What is the area of a quadrant of a circle of radius ${rad} cm? (Take π = 22/7)`,
      `${dec(area)} वर्ग सेमी`,
      `चतुर्थांश का क्षेत्रफल = (1/4) × (22/7) × ${rad}² = ${dec(area)} वर्ग सेमी।`); },
  (r, d) => { const rad = pick(r, [7, 14, 21]);
    const per = PI * rad + 2 * rad;
    return q("ch12-combination",
      `${rad} सेमी त्रिज्या वाले अर्धवृत्त का परिमाप कितना होगा? (π = 22/7 लीजिए)`,
      `What is the perimeter of a semicircle of radius ${rad} cm? (Take π = 22/7)`,
      `${dec(per)} सेमी`,
      `परिमाप = πr + 2r = ${dec(PI * rad)} + ${2 * rad} = ${dec(per)} सेमी।`); },
  (r, d) => { const side = pick(r, [14, 28]), rad = side / 2;
    const area = side * side - PI * rad * rad;
    return q("ch12-combination",
      `${side} सेमी भुजा वाले वर्ग के अंदर सबसे बड़ा वृत्त बनाया गया है। वर्ग के बचे हुए भाग का क्षेत्रफल कितना होगा? (π = 22/7 लीजिए)`,
      `The largest circle is drawn inside a square of side ${side} cm. What is the area of the remaining part of the square? (Take π = 22/7)`,
      `${dec(area)} वर्ग सेमी`,
      `वृत्त की त्रिज्या ${rad} सेमी है। बचा क्षेत्रफल = ${side * side} − ${dec(PI * rad * rad)} = ${dec(area)} वर्ग सेमी।`); },
  (r, d) => { const rad = pick(r, [7, 14, 21, 28]), circ = 2 * PI * rad;
    return q("ch12-sector",
      `एक वृत्त की परिधि ${dec(circ)} सेमी है। वृत्त की त्रिज्या कितनी होगी? (π = 22/7 लीजिए)`,
      `The circumference of a circle is ${dec(circ)} cm. What is the radius of the circle? (Take π = 22/7)`,
      `${rad} सेमी`,
      `परिधि = 2 × (22/7) × r = ${dec(circ)} से r = ${rad} सेमी आता है।`); },
];

// ---------------------------------------------------------------- ch13
// Surface Areas and Volumes — 10 template (pi = 22/7).
const CH13: TestTemplate[] = [
  (r, d) => { const rad = pick(r, [7, 14]), h = pick(r, [24, 48]);
    const slant = Math.sqrt(rad * rad + h * h);
    const area = PI * rad * slant + 2 * PI * rad * rad;
    return q("ch13-combination",
      `एक ठोस अर्धगोले पर उसी त्रिज्या का शंकु रखा है। त्रिज्या ${rad} सेमी और शंकु की ऊँचाई ${h} सेमी है। ठोस का कुल पृष्ठीय क्षेत्रफल कितना होगा? (π = 22/7 लीजिए)`,
      `A cone is placed on a solid hemisphere of the same radius. The radius is ${rad} cm and the height of the cone is ${h} cm. What is the total surface area of the solid? (Take π = 22/7)`,
      `${dec(area)} वर्ग सेमी`,
      `शंकु की तिर्यक ऊँचाई ${dec(slant)} सेमी है। कुल क्षेत्रफल = πrl + 2πr² = ${dec(area)} वर्ग सेमी।`); },
  (r, d) => { const rad = pick(r, [7, 14]), h = pick(r, [10, 20, 30]);
    const vol = PI * rad * rad * h + (2 / 3) * PI * rad ** 3;
    return q("ch13-combination",
      `${rad} सेमी त्रिज्या और ${h} सेमी ऊँचाई वाले बेलन के ऊपर उसी त्रिज्या का अर्धगोला रखा है। बने ठोस का आयतन कितना होगा? (π = 22/7 लीजिए)`,
      `A hemisphere of the same radius is placed on a cylinder of radius ${rad} cm and height ${h} cm. What is the volume of the solid formed? (Take π = 22/7)`,
      `${dec(vol)} घन सेमी`,
      `आयतन = बेलन का आयतन + अर्धगोले का आयतन = ${dec(PI * rad * rad * h)} + ${dec((2 / 3) * PI * rad ** 3)} = ${dec(vol)} घन सेमी।`); },
  (r, d) => { const n = pick(r, [8, 27, 64]), rad = pick(r, [2, 3, 4]);
    const big = rad * Math.cbrt(n);
    return q("ch13-conversion",
      `${rad} सेमी त्रिज्या वाले ${n} एक जैसे ठोस गोलों को पिघलाकर एक बड़ा गोला बनाया गया है। बड़े गोले की त्रिज्या कितनी होगी?`,
      `${n} identical solid spheres of radius ${rad} cm are melted to form one big sphere. What will be the radius of the big sphere?`,
      `${dec(big)} सेमी`,
      `आयतन बराबर रहता है, इसलिए बड़े गोले की त्रिज्या का घन छोटे की त्रिज्या के घन का ${n} गुना है। त्रिज्या = ${dec(big)} सेमी।`); },
  (r, d) => { const coneVol = 100 * ri(r, 2, 9 + d);
    return q("ch13-conversion",
      `एक शंकु और एक बेलन के आधार की त्रिज्या तथा ऊँचाई बराबर हैं। शंकु का आयतन ${coneVol} घन सेमी है। बेलन का आयतन कितना होगा?`,
      `A cone and a cylinder have equal base radius and height. The volume of the cone is ${coneVol} cubic cm. What is the volume of the cylinder?`,
      `${3 * coneVol} घन सेमी`,
      `समान आधार और ऊँचाई पर बेलन का आयतन शंकु के आयतन का तीन गुना होता है, इसलिए आयतन = ${coneVol} × 3 = ${3 * coneVol} घन सेमी।`); },
  (r, d) => { const [bigR, smallR] = pick(r, [[14, 7], [21, 7], [21, 14]] as [number, number][]), h = pick(r, [10, 20]);
    const vol = (1 / 3) * PI * h * (bigR * bigR + bigR * smallR + smallR * smallR);
    return q("ch13-frustum",
      `शंकु के छिन्नक की दोनों त्रिज्याएँ ${bigR} सेमी तथा ${smallR} सेमी हैं और ऊँचाई ${h} सेमी है। छिन्नक का आयतन कितना होगा? (π = 22/7 लीजिए)`,
      `The two radii of a frustum of a cone are ${bigR} cm and ${smallR} cm and its height is ${h} cm. What is the volume of the frustum? (Take π = 22/7)`,
      `${dec(vol)} घन सेमी`,
      `आयतन = (1/3)πh(R² + Rr + r²) रखने पर ${dec(vol)} घन सेमी आता है।`); },
  (r, d) => { const [p, b, h] = pick(r, [[6, 8, 10], [9, 12, 15], [12, 16, 20]] as [number, number, number][]);
    const smallR = ri(r, 3, 8), bigR = smallR + p;
    return q("ch13-frustum",
      `शंकु के छिन्नक की त्रिज्याएँ ${bigR} सेमी तथा ${smallR} सेमी हैं और ऊँचाई ${b} सेमी है। छिन्नक की तिर्यक ऊँचाई कितनी होगी?`,
      `The radii of a frustum of a cone are ${bigR} cm and ${smallR} cm and its height is ${b} cm. What is the slant height of the frustum?`,
      `${h} सेमी`,
      `तिर्यक ऊँचाई का वर्ग = ${b}² + (${bigR} − ${smallR})² = ${b * b + p * p}, इसलिए तिर्यक ऊँचाई = ${h} सेमी।`); },
  (r, d) => { const rad = pick(r, [7, 14]), h = pick(r, [10, 20]), rate = pick(r, [2, 5]);
    const area = 2 * PI * rad * h + 2 * PI * rad * rad;
    return q("ch13-combination",
      `${rad} सेमी त्रिज्या और ${h} सेमी ऊँचाई वाले बेलन पर अर्धगोला रखा है। बाहरी सतह पर ₹${rate} प्रति वर्ग सेमी की दर से रंग करने का खर्च कितना होगा? (π = 22/7 लीजिए)`,
      `A hemisphere is placed on a cylinder of radius ${rad} cm and height ${h} cm. What will be the cost of painting the outer surface at ₹${rate} per square cm? (Take π = 22/7)`,
      `₹${dec(area * rate)}`,
      `बाहरी क्षेत्रफल = 2πrh + 2πr² = ${dec(area)} वर्ग सेमी। खर्च = ${dec(area)} × ${rate} = ₹${dec(area * rate)}।`); },
  (r, d) => { const rad = pick(r, [3, 6]), wireR = pick(r, [0.5, 1]);
    const len = ((4 / 3) * rad ** 3) / (wireR * wireR);
    return q("ch13-conversion",
      `${rad} सेमी त्रिज्या वाले ठोस गोले को पिघलाकर ${wireR} सेमी त्रिज्या का तार बनाया गया है। तार की लंबाई कितनी होगी?`,
      `A solid sphere of radius ${rad} cm is melted to make a wire of radius ${wireR} cm. What will be the length of the wire?`,
      `${dec(len)} सेमी`,
      `आयतन बराबर रहता है। गोले का आयतन तार के आयतन के बराबर रखने पर लंबाई = ${dec(len)} सेमी आती है।`); },
  (r, d) => { const rad = pick(r, [7, 14]), h = pick(r, [12, 24]);
    const vol = (1 / 3) * PI * rad * rad * h + (2 / 3) * PI * rad ** 3;
    return q("ch13-combination",
      `आइसक्रीम का शंकु ${rad} सेमी त्रिज्या और ${h} सेमी ऊँचाई का है और उसके ऊपर उसी त्रिज्या का अर्धगोला है। आइसक्रीम का कुल आयतन कितना होगा? (π = 22/7 लीजिए)`,
      `An ice-cream cone has radius ${rad} cm and height ${h} cm, with a hemisphere of the same radius on top. What is the total volume of the ice-cream? (Take π = 22/7)`,
      `${dec(vol)} घन सेमी`,
      `कुल आयतन = शंकु का आयतन + अर्धगोले का आयतन = ${dec((1 / 3) * PI * rad * rad * h)} + ${dec((2 / 3) * PI * rad ** 3)} = ${dec(vol)} घन सेमी।`); },
  (r, d) => { const side = ri(r, 3, 8 + d);
    const area = 10 * side * side;
    return q("ch13-combination",
      `${side} सेमी भुजा वाले दो घनों को जोड़कर एक घनाभ बनाया गया है। घनाभ का पृष्ठीय क्षेत्रफल कितना होगा?`,
      `Two cubes of side ${side} cm are joined to form a cuboid. What is the surface area of the cuboid?`,
      `${area} वर्ग सेमी`,
      `घनाभ की विमाएँ ${2 * side} सेमी, ${side} सेमी तथा ${side} सेमी हैं। पृष्ठीय क्षेत्रफल = 10 × ${side}² = ${area} वर्ग सेमी।`); },
];

// ---------------------------------------------------------------- ch14
// Statistics — 10 template.
const CH14: TestTemplate[] = [
  (r, d) => { const f1 = ri(r, 3, 9), f2 = ri(r, 5, 12), f3 = ri(r, 2, 8);
    const mean = (f1 * 5 + f2 * 15 + f3 * 25) / (f1 + f2 + f3);
    return q("ch14-mean",
      `वर्ग 0-10, 10-20 तथा 20-30 की बारंबारताएँ क्रमशः ${f1}, ${f2} तथा ${f3} हैं। आँकड़ों का माध्य दशमलव के दो अंकों तक कितना होगा?`,
      `The frequencies of classes 0-10, 10-20 and 20-30 are ${f1}, ${f2} and ${f3} respectively. What is the mean of the data, correct to two decimal places?`,
      dec(mean),
      `वर्ग-चिह्न 5, 15 तथा 25 हैं। माध्य = (${f1} × 5 + ${f2} × 15 + ${f3} × 25)/${f1 + f2 + f3} ≈ ${dec(mean)}।`); },
  (r, d) => { const l = pick(r, [10, 20, 30, 40]), h = 10;
    const f0 = ri(r, 4, 10), f2 = ri(r, 4, 10), f1 = Math.max(f0, f2) + ri(r, 3, 8);
    const mode = l + ((f1 - f0) / (2 * f1 - f0 - f2)) * h;
    return q("ch14-mode",
      `बहुलक वर्ग की निम्न सीमा ${l} है, वर्ग-माप ${h} है और बारंबारताएँ f1 = ${f1}, f0 = ${f0} तथा f2 = ${f2} हैं। बहुलक दशमलव के दो अंकों तक कितना होगा?`,
      `The lower limit of the modal class is ${l}, the class size is ${h} and the frequencies are f1 = ${f1}, f0 = ${f0} and f2 = ${f2}. What is the mode, correct to two decimal places?`,
      dec(mode),
      `बहुलक = l + ((f1 − f0)/(2f1 − f0 − f2)) × h रखने पर ${dec(mode)} आता है।`); },
  (r, d) => { const l = pick(r, [10, 20, 30, 40]), h = 10;
    const cf = ri(r, 8, 20), f = ri(r, 6, 15), half = cf + ri(r, 1, f - 1);
    const median = l + ((half - cf) / f) * h;
    return q("ch14-median",
      `माध्यिका वर्ग की निम्न सीमा ${l} है, वर्ग-माप ${h} है, उससे पहले की संचयी बारंबारता ${cf} है, वर्ग की बारंबारता ${f} है और कुल बारंबारता का आधा ${half} है। माध्यिका दशमलव के दो अंकों तक कितनी होगी?`,
      `The lower limit of the median class is ${l}, the class size is ${h}, the cumulative frequency before it is ${cf}, the frequency of the class is ${f} and half of the total frequency is ${half}. What is the median, correct to two decimal places?`,
      dec(median),
      `माध्यिका = l + ((n/2 − cf)/f) × h रखने पर ${dec(median)} आता है।`); },
  (r, d) => { const vals = [ri(r, 3, 9), ri(r, 4, 12), ri(r, 5, 14), ri(r, 6, 15)];
    const x = ri(r, 4, 16 + 2 * d), mean = (vals.reduce((s, v) => s + v, 0) + x) / 5;
    return q("ch14-mean",
      `संख्याओं ${vals.join(", ")} तथा x का माध्य ${dec(mean)} है। x का मान कितना होगा?`,
      `The mean of the numbers ${vals.join(", ")} and x is ${dec(mean)}. What is the value of x?`,
      String(x),
      `पाँचों संख्याओं का योग ${dec(mean)} × 5 = ${vals.reduce((s, v) => s + v, 0) + x} है, इसलिए x = ${vals.reduce((s, v) => s + v, 0) + x} − ${vals.reduce((s, v) => s + v, 0)} = ${x}।`); },
  (r, d) => { const f = [ri(r, 3, 9), ri(r, 4, 11), ri(r, 5, 13), ri(r, 2, 8)];
    const cf = f[0] + f[1] + f[2];
    return q("ch14-ogive",
      `वर्गों 0-10, 10-20, 20-30 तथा 30-40 की बारंबारताएँ क्रमशः ${f.join(", ")} हैं। वर्ग 20-30 तक की संचयी बारंबारता कितनी होगी?`,
      `The frequencies of classes 0-10, 10-20, 20-30 and 30-40 are ${f.join(", ")} respectively. What is the cumulative frequency up to class 20-30?`,
      String(cf),
      `संचयी बारंबारता = ${f[0]} + ${f[1]} + ${f[2]} = ${cf}।`); },
  (r, d) => { const a = pick(r, [25, 35, 45]), n = pick(r, [20, 25, 40, 50]);
    const dev = pick(r, [-40, -25, 30, 50, 75]), mean = a + dev / n;
    return q("ch14-mean",
      `कल्पित माध्य ${a} लेने पर विचलनों का योग ${dev} आता है और कुल बारंबारता ${n} है। वास्तविक माध्य कितना होगा?`,
      `Taking the assumed mean as ${a}, the sum of deviations is ${dev} and the total frequency is ${n}. What is the actual mean?`,
      dec(mean),
      `माध्य = कल्पित माध्य + विचलनों का योग/कुल बारंबारता = ${a} + ${dev}/${n} = ${dec(mean)}।`); },
  (r, d) => { const f = [ri(r, 3, 8), ri(r, 4, 10), 0, ri(r, 3, 9)];
    f[2] = Math.max(f[0], f[1], f[3]) + ri(r, 3, 7);
    return q("ch14-mode",
      `वर्गों 0-10, 10-20, 20-30 तथा 30-40 की बारंबारताएँ क्रमशः ${f.join(", ")} हैं। बहुलक वर्ग की निम्न सीमा कितनी होगी?`,
      `The frequencies of classes 0-10, 10-20, 20-30 and 30-40 are ${f.join(", ")} respectively. What is the lower limit of the modal class?`,
      "20",
      `सबसे अधिक बारंबारता ${f[2]} वर्ग 20-30 की है, इसलिए बहुलक वर्ग की निम्न सीमा 20 है।`); },
  (r, d) => { const f1 = ri(r, 3, 6), f2 = ri(r, 4, 7), f3 = ri(r, 16, 24), f4 = ri(r, 6, 12);
    const total = f1 + f2 + f3 + f4;
    return q("ch14-median",
      `वर्गों 0-10, 10-20, 20-30 तथा 30-40 की बारंबारताएँ क्रमशः ${f1}, ${f2}, ${f3} तथा ${f4} हैं। माध्यिका वर्ग की निम्न सीमा कितनी होगी?`,
      `The frequencies of classes 0-10, 10-20, 20-30 and 30-40 are ${f1}, ${f2}, ${f3} and ${f4} respectively. What is the lower limit of the median class?`,
      "20",
      `कुल बारंबारता ${total} है और उसका आधा ${dec(total / 2)} है। संचयी बारंबारता ${f1 + f2} के बाद ${f1 + f2 + f3} हो जाती है, इसलिए माध्यिका वर्ग 20-30 है और निम्न सीमा 20 है।`); },
  (r, d) => { const n = 2 * ri(r, 5, 12 + d) + 1;
    return q("ch14-mean",
      `पहली ${n} प्राकृत संख्याओं का माध्य कितना होगा?`,
      `What is the mean of the first ${n} natural numbers?`,
      String((n + 1) / 2),
      `योग = ${n} × ${n + 1}/2 होता है, इसलिए माध्य = ${n + 1}/2 = ${(n + 1) / 2}।`); },
  (r, d) => { const n1 = pick(r, [10, 20, 30]), n2 = pick(r, [10, 20, 40]);
    const m1 = ri(r, 30, 60), m2 = ri(r, 40, 80);
    const mean = (n1 * m1 + n2 * m2) / (n1 + n2);
    return q("ch14-mean",
      `पहले समूह में ${n1} विद्यार्थियों के अंकों का माध्य ${m1} है और दूसरे समूह में ${n2} विद्यार्थियों के अंकों का माध्य ${m2} है। दोनों समूहों का संयुक्त माध्य दशमलव के दो अंकों तक कितना होगा?`,
      `The mean marks of ${n1} students in the first group is ${m1} and of ${n2} students in the second group is ${m2}. What is the combined mean of both groups, correct to two decimal places?`,
      dec(mean),
      `संयुक्त माध्य = (${n1} × ${m1} + ${n2} × ${m2})/${n1 + n2} ≈ ${dec(mean)}।`); },
];

// ---------------------------------------------------------------- ch15
// Probability — 10 template.
const CH15: TestTemplate[] = [
  (r) => { const kind = pick(r, ["prime", "even", "odd"] as const);
    const count = kind === "prime" ? 3 : 3;
    const hi = kind === "prime" ? "अभाज्य संख्या" : kind === "even" ? "सम संख्या" : "विषम संख्या";
    const en = kind === "prime" ? "a prime number" : kind === "even" ? "an even number" : "an odd number";
    return q("ch15-theoretical",
      `एक पासा फेंकने पर ${hi} आने की प्रायिकता कितनी होगी?`,
      `What is the probability of getting ${en} when a die is thrown?`,
      fr(count, 6),
      `अनुकूल परिणाम ${count} हैं और कुल परिणाम 6 हैं, इसलिए प्रायिकता = ${fr(count, 6)}।`); },
  (r) => { const both = pick(r, [true, false]);
    return q("ch15-theoretical",
      both
        ? `दो सिक्के एक साथ उछालने पर दोनों पर चित आने की प्रायिकता कितनी होगी?`
        : `दो सिक्के एक साथ उछालने पर ठीक एक चित आने की प्रायिकता कितनी होगी?`,
      both
        ? `What is the probability of getting heads on both coins when two coins are tossed together?`
        : `What is the probability of getting exactly one head when two coins are tossed together?`,
      both ? "1/4" : "1/2",
      both
        ? `कुल परिणाम 4 हैं और दोनों चित वाला परिणाम 1 है, इसलिए प्रायिकता = 1/4।`
        : `कुल परिणाम 4 हैं और ठीक एक चित वाले परिणाम 2 हैं, इसलिए प्रायिकता = 2/4 = 1/2।`); },
  (r) => { const kind = pick(r, ["red king", "black queen", "ace"] as const);
    const count = kind === "ace" ? 4 : 2;
    const hi = kind === "red king" ? "लाल बादशाह" : kind === "black queen" ? "काली बेगम" : "इक्का";
    return q("ch15-theoretical",
      `52 पत्तों की गड्डी से एक पत्ता निकालने पर ${hi} आने की प्रायिकता कितनी होगी?`,
      `What is the probability of drawing a ${kind} from a pack of 52 cards?`,
      fr(count, 52),
      `अनुकूल पत्ते ${count} हैं और कुल पत्ते 52 हैं, इसलिए प्रायिकता = ${fr(count, 52)}।`); },
  (r, d) => { const red = ri(r, 3, 8 + d), blue = ri(r, 2, 7), green = ri(r, 1, 6);
    const total = red + blue + green;
    return q("ch15-theoretical",
      `एक थैले में ${red} लाल, ${blue} नीली तथा ${green} हरी गेंदें हैं। एक गेंद निकालने पर उसके लाल होने की प्रायिकता कितनी होगी?`,
      `A bag contains ${red} red, ${blue} blue and ${green} green balls. What is the probability that a ball drawn from it is red?`,
      fr(red, total),
      `कुल गेंदें ${total} हैं और लाल गेंदें ${red} हैं, इसलिए प्रायिकता = ${fr(red, total)}।`); },
  (r, d) => { const total = pick(r, [8, 10, 12, 16, 20]), fav = ri(r, 1, total - 2);
    return q("ch15-theoretical",
      `एक घूमने वाले पहिए पर ${total} बराबर खाने हैं, जिनमें ${fav} खानों पर इनाम लिखा है। पहिया घुमाने पर इनाम वाले खाने पर रुकने की प्रायिकता कितनी होगी?`,
      `A spinning wheel has ${total} equal sectors, of which ${fav} sectors have a prize written on them. What is the probability that the wheel stops on a prize sector?`,
      fr(fav, total),
      `अनुकूल खाने ${fav} हैं और कुल खाने ${total} हैं, इसलिए प्रायिकता = ${fr(fav, total)}।`); },
  (r) => { const k = ri(r, 1, 5), count = 6 - k;
    return q("ch15-theoretical",
      `एक पासा फेंकने पर ${k} से बड़ी संख्या आने की प्रायिकता कितनी होगी?`,
      `What is the probability of getting a number greater than ${k} when a die is thrown?`,
      fr(count, 6),
      `${k} से बड़ी संख्याएँ ${count} हैं और कुल परिणाम 6 हैं, इसलिए प्रायिकता = ${fr(count, 6)}।`); },
  (r) => { const [word, vowels] = pick(r, [
      ["SCHOOL", 2], ["MATHEMATICS", 4], ["BHAGALPUR", 3],
      ["TRIANGLE", 3], ["PROBABILITY", 4]] as [string, number][]);
    return q("ch15-theoretical",
      `शब्द ${word} के अक्षरों में से एक अक्षर चुनने पर उसके स्वर होने की प्रायिकता कितनी होगी?`,
      `A letter is chosen from the letters of the word ${word}. What is the probability that it is a vowel?`,
      fr(vowels, word.length),
      `शब्द में कुल ${word.length} अक्षर हैं और स्वर ${vowels} हैं, इसलिए प्रायिकता = ${fr(vowels, word.length)}।`); },
  (r, d) => { const red = ri(r, 2, 7), other = ri(r, 3, 10 + d), total = red + other;
    return q("ch15-theoretical",
      `एक डिब्बे में ${red} लाल तथा ${other} सफ़ेद गेंदें हैं। एक गेंद निकालने पर उसके लाल न होने की प्रायिकता कितनी होगी?`,
      `A box contains ${red} red and ${other} white balls. What is the probability that a ball drawn from it is not red?`,
      fr(other, total),
      `लाल न होने वाली गेंदें ${other} हैं और कुल गेंदें ${total} हैं, इसलिए प्रायिकता = ${fr(other, total)}।`); },
  (r) => { const sum = pick(r, [5, 6, 7, 8, 9]);
    const count = 6 - Math.abs(7 - sum);
    return q("ch15-theoretical",
      `दो पासे एक साथ फेंकने पर दोनों संख्याओं का योग ${sum} आने की प्रायिकता कितनी होगी?`,
      `What is the probability that the sum of the numbers is ${sum} when two dice are thrown together?`,
      fr(count, 36),
      `कुल परिणाम 36 हैं और योग ${sum} वाले परिणाम ${count} हैं, इसलिए प्रायिकता = ${fr(count, 36)}।`); },
  (r, d) => { const n = pick(r, [20, 30, 40, 50, 60]), k = pick(r, [3, 4, 5, 6]);
    const count = Math.floor(n / k);
    return q("ch15-theoretical",
      `1 से ${n} तक की संख्याओं में से एक संख्या चुनने पर उसके ${k} से विभाज्य होने की प्रायिकता कितनी होगी?`,
      `A number is chosen from the numbers 1 to ${n}. What is the probability that it is divisible by ${k}?`,
      fr(count, n),
      `${k} से विभाज्य संख्याएँ ${count} हैं और कुल संख्याएँ ${n} हैं, इसलिए प्रायिकता = ${fr(count, n)}।`); },
];

// ---------------------------------------------------------------- export
const BY_CHAPTER: Record<string, TestTemplate[]> = {
  ch01: CH01, ch02: CH02, ch03: CH03, ch04: CH04, ch05: CH05,
  ch06: CH06, ch07: CH07, ch08: CH08, ch09: CH09, ch10: CH10,
  ch11: CH11, ch12: CH12, ch13: CH13, ch14: CH14, ch15: CH15,
};

/** templateChapterId (ch01..ch15) ke template; na mile to khaali array. */
export function testDeepClass10(templateChapterId: string): TestTemplate[] {
  return BY_CHAPTER[templateChapterId] ?? [];
}
