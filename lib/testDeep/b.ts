// Test Paper ke gehre sawal-template (set B): factor, frac, decimal,
// rational, integer — har skill ke 44 alag dhaanche (kul 220).
// Seedha, ulta (luppt maan), tulna, do-charan, andaza, galti wala
// jawab pehchanna (jawab numeric), kram aur barabar roop — angle
// ghumaye gaye hain, sirf number/naam badalna pattern nahi hai.
// Jawab hamesha chhota numeric hai taaki MCQ ban sake; koi figure
// nahi. Class 3-5 me rinatmak nahi, Class 3 me dashamlav nahi —
// chhoti class par wahi dhaancha dhanatmak/poornank roop me aata hai.
import type { Difficulty } from "../types";

export interface TestDraft {
  topicId: string; textHi: string; textEn: string;
  answer: string; solutionHi: string; solutionEn?: string;
}
type R = () => number;
export type TestTemplate = (r: R, d: Difficulty) => TestDraft;

const ri = (r: R, lo: number, hi: number) =>
  lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, a: readonly T[]): T =>
  a[Math.floor(r() * a.length)];
const gcd = (a: number, b: number): number =>
  b === 0 ? a : gcd(b, a % b);
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
/** Saaf bhinn roop: 6/4 -> "3/2", 8/4 -> "2", har hamesha dhanatmak. */
const fr = (n: number, d: number): string => {
  const s = d < 0 ? -1 : 1;
  const g = gcd(Math.abs(n), Math.abs(d)) || 1;
  return (s * d) / g === 1 ? String((s * n) / g) : `${(s * n) / g}/${(s * d) / g}`;
};
/** Hindi text me rinatmak nishan −, English/jawab me -. */
const rf = (n: number, d: number) => fr(n, d).replace("-", "−");
const hn = (n: number) => String(n).replace("-", "−");
/** Sowaansh (hundredths) se saaf dashamlav: 450 -> "4.5", 405 -> "4.05". */
const dc = (h: number): string => {
  const s = h < 0 ? "-" : "";
  const a = Math.abs(Math.round(h));
  const w = Math.floor(a / 100), f = a % 100;
  return s + w + (f ? "." + String(f).padStart(2, "0").replace(/0$/, "") : "");
};
const factorsOf = (n: number): number[] => {
  const out: number[] = [];
  for (let i = 1; i <= n; i++) if (n % i === 0) out.push(i);
  return out;
};
const isPrime = (n: number): boolean => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};
const NAMES: [string, string][] = [
  ["रमेश", "Ramesh"], ["सुनीता", "Sunita"], ["अमित", "Amit"],
  ["पूजा", "Pooja"], ["विकास", "Vikas"], ["नेहा", "Neha"],
  ["काजल", "Kajal"], ["रोहित", "Rohit"],
];

export function testDeepB(
  skill: string, topicId: string, cls: number,
): TestTemplate[] {
  const neg = cls >= 6;          // rinatmak sirf Class 6 se
  const c3 = cls <= 3;           // Class 3 me dashamlav bilkul nahi
  const M = cls <= 4 ? 1 : cls <= 6 ? 2 : 3; // number ka aakaar
  const sg = (r: R) => (neg && r() < 0.5 ? -1 : 1);
  const nm = (r: R) => pick(r, NAMES);
  const Q = (textHi: string, textEn: string, answer: string | number,
    solutionHi: string): TestDraft =>
    ({ topicId, textHi, textEn, answer: String(answer), solutionHi });
  // Do sah-abhajya gunank p<q ke saath h: a=h*p, b=h*q (HCF pakka h).
  const coprimePair = (r: R, d: Difficulty) => {
    const pairs: [number, number][] = [[2, 3], [3, 4], [2, 5], [3, 5],
      [4, 5], [3, 7], [4, 7], [5, 6], [5, 7], [7, 8], [5, 9], [7, 9]];
    const [p, q] = pairs[ri(r, 0, Math.min(pairs.length - 1, 3 + d * 2))];
    const h = ri(r, 2, 4 + 2 * d + M);
    return { p, q, h, a: h * p, b: h * q, l: h * p * q };
  };

  // ---------- factor: gunankhand / apvartya / HCF-LCM / vibhajyata ----------
  const F: TestTemplate[] = [
    // 1 HCF seedha
    (r, d) => { const { a, b, h, p, q } = coprimePair(r, d);
      return Q(`संख्याओं ${a} और ${b} का महत्तम समापवर्तक (HCF) कितना है?`,
        `What is the highest common factor (HCF) of ${a} and ${b}?`, h,
        `${a} = ${h} × ${p}। ${b} = ${h} × ${q}। दोनों का सबसे बड़ा उभयनिष्ठ गुणनखंड ${h} है।`); },
    // 2 LCM seedha
    (r, d) => { const { a, b, l } = coprimePair(r, d);
      return Q(`संख्याओं ${a} और ${b} का लघुत्तम समापवर्त्य (LCM) कितना है?`,
        `What is the lowest common multiple (LCM) of ${a} and ${b}?`, l,
        `${a} और ${b} का सबसे छोटा उभयनिष्ठ अपवर्त्य ${l} है।`); },
    // 3 HCF aur LCM dono (do hissa)
    (r, d) => { const { a, b, h, l } = coprimePair(r, d);
      return Q(`संख्याओं ${a} और ${b} का HCF और LCM बताइए।`,
        `Find the HCF and LCM of ${a} and ${b}.`, `${h}, ${l}`,
        `HCF = ${h}। LCM = ${l}।`); },
    // 4 ulta: gunaphal + HCF se LCM
    (r, d) => { const { a, b, h, l } = coprimePair(r, d);
      return Q(`दो संख्याओं का गुणनफल ${a * b} है और उनका HCF ${h} है। उनका LCM कितना होगा?`,
        `The product of two numbers is ${a * b} and their HCF is ${h}. What is their LCM?`, l,
        `LCM = ${a * b} ÷ ${h} = ${l}।`); },
    // 5 ulta: HCF, LCM aur ek sankhya se dusri
    (r, d) => { const { a, b, h, l } = coprimePair(r, d);
      return Q(`दो संख्याओं का HCF ${h} और LCM ${l} है। उनमें से एक संख्या ${a} है, तो दूसरी संख्या कितनी है?`,
        `The HCF of two numbers is ${h} and their LCM is ${l}. One number is ${a}. What is the other number?`, b,
        `दूसरी संख्या = ${h} × ${l} ÷ ${a} = ${b}।`); },
    // 6 gunankhandon ki sankhya
    (r, d) => { const n = pick(r, [36, 48, 60, 72, 84, 96, 90, 120].slice(0, 3 + d));
      const f = factorsOf(n);
      return Q(`संख्या ${n} के कुल कितने गुणनखंड हैं?`,
        `How many factors does the number ${n} have in all?`, f.length,
        `${n} के गुणनखंड ${f.join(", ")} हैं। कुल ${f.length} गुणनखंड हैं।`); },
    // 7 gunankhandon ka yog
    (r, d) => { const n = pick(r, [12, 18, 20, 24, 28, 30, 36, 42].slice(0, 3 + d));
      const f = factorsOf(n), s = f.reduce((x, y) => x + y, 0);
      return Q(`संख्या ${n} के सभी गुणनखंडों का योग कितना है?`,
        `What is the sum of all the factors of ${n}?`, s,
        `गुणनखंड ${f.join(", ")} हैं। ${f.join(" + ")} = ${s}।`); },
    // 8 swayam se chhota sabse bada gunankhand
    (r, d) => { const p = pick(r, [2, 3, 5]);
      const k = pick(r, [7, 11, 13, 17, 19, 23].filter((x) => x > p).slice(0, 2 + d)), n = k * p;
      return Q(`संख्या ${n} का स्वयं से छोटा सबसे बड़ा गुणनखंड कितना है?`,
        `What is the largest factor of ${n} that is smaller than ${n} itself?`, k,
        `${n} = ${p} × ${k}। स्वयं से छोटा सबसे बड़ा गुणनखंड ${k} है।`); },
    // 9 X se bada sabse chhota apvartya
    (r, d) => { const k = ri(r, 6, 9 + 2 * d), t = ri(r, 4, 9 + d), x = k * t + ri(r, 1, k - 1);
      return Q(`${x} से बड़ा, ${k} का सबसे छोटा अपवर्त्य कितना है?`,
        `What is the smallest multiple of ${k} that is greater than ${x}?`, k * (t + 1),
        `${k} × ${t + 1} = ${k * (t + 1)}। यह ${x} से बड़ा सबसे छोटा अपवर्त्य है।`); },
    // 10 seema tak ubhayanishth apvartya ginati
    (r, d) => { const a = pick(r, [4, 6, 8, 9]), b = pick(r, [6, 9, 12, 15].filter((x) => x !== a));
      const l = lcm(a, b), lim = l * ri(r, 3, 5 + d) + ri(r, 0, l - 1);
      return Q(`${lim} तक ${a} और ${b} के उभयनिष्ठ अपवर्त्य कुल कितने हैं?`,
        `How many common multiples of ${a} and ${b} are there up to ${lim}?`,
        Math.floor(lim / l),
        `LCM = ${l}। ${lim} तक ${l} के अपवर्त्य ${Math.floor(lim / l)} हैं।`); },
    // 11 9 se vibhajyata: sabse chhota ank
    (r, d) => { const a = ri(r, 2, 9), c = ri(r, 0, 9);
      const need = ((9 - ((a + c) % 9)) % 9);
      return Q(`संख्या ${a}□${c} में □ के स्थान पर सबसे छोटा कौन-सा अंक रखा जाए कि संख्या 9 से पूरी विभाजित हो जाए?`,
        `What is the smallest digit that can replace □ in ${a}□${c} so that the number is exactly divisible by 9?`, need,
        `अंकों का योग 9 का अपवर्त्य होना चाहिए। □ = ${need} रखने पर योग ${a + need + c} होता है।`); },
    // 12 3 se vibhajyata: sabse bada ank
    (r, d) => { const a = ri(r, 2, 9), b = ri(r, 0, 9);
      let need = 9; while ((a + b + need) % 3 !== 0) need--;
      return Q(`संख्या ${a}${b}□ में □ के स्थान पर सबसे बड़ा कौन-सा अंक रखा जाए कि संख्या 3 से पूरी विभाजित हो जाए?`,
        `What is the largest digit that can replace □ in ${a}${b}□ so that the number is exactly divisible by 3?`, need,
        `अंकों का योग 3 का अपवर्त्य होना चाहिए। सबसे बड़ा संभव अंक ${need} है।`); },
    // 13 sheshphal
    (r, d) => { const k = ri(r, 7, 12 + 2 * d), q = ri(r, 11, 30 + 10 * d), rem = ri(r, 1, k - 1);
      const n = k * q + rem;
      return Q(`संख्या ${n} को ${k} से भाग देने पर शेषफल कितना बचेगा?`,
        `What remainder is left when ${n} is divided by ${k}?`, rem,
        `${k} × ${q} = ${k * q}। ${n} − ${k * q} = ${rem}। शेषफल ${rem} है।`); },
    // 14 vibhajya banane ke liye sabse chhoti jod
    (r, d) => { const k = ri(r, 6, 11 + 2 * d), q = ri(r, 9, 25 + 8 * d), rem = ri(r, 1, k - 1);
      const n = k * q + rem;
      return Q(`संख्या ${n} में सबसे छोटी कौन-सी संख्या जोड़ी जाए कि वह ${k} से पूरी विभाजित हो जाए?`,
        `What is the smallest number that should be added to ${n} so that it becomes exactly divisible by ${k}?`, k - rem,
        `${n} को ${k} से भाग देने पर शेषफल ${rem} बचता है। ${k} − ${rem} = ${k - rem} जोड़ना होगा।`); },
    // 15 vibhajya banane ke liye sabse chhoti ghataav
    (r, d) => { const k = ri(r, 6, 11 + 2 * d), q = ri(r, 9, 25 + 8 * d), rem = ri(r, 1, k - 1);
      const n = k * q + rem;
      return Q(`संख्या ${n} में से सबसे छोटी कौन-सी संख्या घटाई जाए कि वह ${k} से पूरी विभाजित हो जाए?`,
        `What is the smallest number that should be subtracted from ${n} so that it becomes exactly divisible by ${k}?`, rem,
        `${n} को ${k} से भाग देने पर शेषफल ${rem} बचता है। ${rem} घटाने पर संख्या विभाजित हो जाएगी।`); },
    // 16 dayre me vibhajya sankhyaon ki ginati
    (r, d) => { const k = pick(r, [6, 7, 8, 9, 11, 12]), lo = ri(r, 20, 60), hi = lo + ri(r, 40, 60 + 20 * d);
      const cnt = Math.floor(hi / k) - Math.ceil(lo / k) + 1;
      return Q(`${lo} से ${hi} तक (दोनों सहित) ${k} से विभाजित होने वाली संख्याएँ कुल कितनी हैं?`,
        `How many numbers from ${lo} to ${hi} (both included) are divisible by ${k}?`, cnt,
        `पहली संख्या ${Math.ceil(lo / k) * k} और आखिरी ${Math.floor(hi / k) * k} है। कुल ${cnt} संख्याएँ हैं।`); },
    // 17 abhajya gunankhandan me ghaat
    (r, d) => { const p = pick(r, [2, 3, 5]), e = ri(r, 2, 3 + (d >= 3 ? 1 : 0));
      const q = p === 2 ? 3 : 2, n = p ** e * q ** ri(r, 1, 2);
      return Q(`संख्या ${n} के अभाज्य गुणनखंडन में ${p} की घात कितनी है?`,
        `In the prime factorisation of ${n}, what is the power of ${p}?`, e,
        `${n} में ${p} कुल ${e} बार आता है, इसलिए घात ${e} है।`); },
    // 18 sah-abhajya chunna
    (r, d) => { const base = pick(r, [15, 21, 25, 35, 14, 27]);
      const good = [8, 11, 13, 16, 17, 19, 22, 26, 29].find((x) => gcd(x, base) === 1 && x % 2 === 1) ?? 11;
      const bads = [6, 10, 14, 20, 24, 28, 30].filter((x) => gcd(x, base) > 1).slice(0, 3);
      const opts = [bads[0], good, bads[1], bads[2]];
      return Q(`संख्याओं ${opts.join(", ")} में से कौन-सी संख्या ${base} के साथ सह-अभाज्य है?`,
        `Which of the numbers ${opts.join(", ")} is co-prime with ${base}?`, good,
        `${base} और ${good} का HCF 1 है, इसलिए ये सह-अभाज्य हैं।`); },
    // 19 agli abhajya sankhya
    (r, d) => { const n = ri(r, 20, 40 + 15 * d); let p = n + 1; while (!isPrime(p)) p++;
      return Q(`${n} के बाद आने वाली सबसे छोटी अभाज्य संख्या कितनी है?`,
        `What is the smallest prime number that comes after ${n}?`, p,
        `${n} के बाद पहली अभाज्य संख्या ${p} है।`); },
    // 20 dayre me abhajya ginati
    (r, d) => { const lo = ri(r, 10, 30), hi = lo + ri(r, 20, 30 + 10 * d);
      let cnt = 0; for (let i = lo; i <= hi; i++) if (isPrime(i)) cnt++;
      return Q(`${lo} से ${hi} तक (दोनों सहित) अभाज्य संख्याएँ कुल कितनी हैं?`,
        `How many prime numbers are there from ${lo} to ${hi} (both included)?`, cnt,
        `इस परास में अभाज्य संख्याएँ कुल ${cnt} हैं।`); },
    // 21 teen sankhyaon ka HCF
    (r, d) => { const h = ri(r, 3, 6 + 2 * d);
      const a = h * pick(r, [4, 6, 8]), b = h * pick(r, [6, 9, 10]), c = h * pick(r, [8, 12, 15]);
      const g = gcd(gcd(a, b), c);
      return Q(`संख्याओं ${a}, ${b} और ${c} का HCF कितना है?`,
        `What is the HCF of ${a}, ${b} and ${c}?`, g,
        `तीनों संख्याओं का सबसे बड़ा उभयनिष्ठ गुणनखंड ${g} है।`); },
    // 22 visham gunankhandon ki ginati
    (r, d) => { const n = pick(r, [36, 48, 60, 72, 90, 120, 144].slice(0, 3 + d));
      const odd = factorsOf(n).filter((x) => x % 2 === 1);
      return Q(`संख्या ${n} के विषम गुणनखंड कुल कितने हैं?`,
        `How many odd factors does ${n} have?`, odd.length,
        `विषम गुणनखंड ${odd.join(", ")} हैं। कुल ${odd.length} हैं।`); },
    // 23 rassi ke tukde (HCF sandarbh)
    (r, d) => { const { a, b, h } = coprimePair(r, d);
      return Q(`${a} मीटर और ${b} मीटर लंबी दो रस्सियों को बराबर लंबाई के सबसे बड़े टुकड़ों में काटा गया। एक टुकड़े की लंबाई कितनी होगी?`,
        `Two ropes ${a} metres and ${b} metres long are cut into equal pieces of the greatest possible length. How long is each piece?`,
        `${h} मीटर`, `टुकड़े की लंबाई ${a} और ${b} का HCF है, अर्थात ${h} मीटर।`); },
    // 24 ghantiyan ek saath (LCM sandarbh)
    (r, d) => { const a = pick(r, [6, 8, 9, 10, 12]), b = pick(r, [8, 9, 12, 15, 18].filter((x) => x !== a));
      const l = lcm(a, b);
      return Q(`दो घड़ियाँ क्रमशः हर ${a} मिनट और हर ${b} मिनट पर बजती हैं। वे एक साथ बजने के बाद फिर कितने मिनट बाद एक साथ बजेंगी?`,
        `Two bells ring every ${a} minutes and every ${b} minutes. After ringing together, after how many minutes will they ring together again?`,
        `${l} मिनट`, `${a} और ${b} का LCM ${l} है, इसलिए ${l} मिनट बाद।`); },
    // 25 sheshphal chhodne wali sabse chhoti sankhya
    (r, d) => { const a = pick(r, [6, 8, 9, 10]), b = pick(r, [8, 9, 12, 15].filter((x) => x !== a));
      const rem = ri(r, 1, Math.min(a, b) - 1), l = lcm(a, b);
      return Q(`वह सबसे छोटी संख्या कितनी है जिसे ${a} और ${b} दोनों से भाग देने पर हर बार शेषफल ${rem} बचे?`,
        `What is the smallest number which leaves remainder ${rem} when divided by both ${a} and ${b}?`, l + rem,
        `${a} और ${b} का LCM ${l} है। ${l} + ${rem} = ${l + rem}।`); },
    // 26 sheshphal chhodkar baantne wali sabse badi sankhya
    (r, d) => { const { p, q } = coprimePair(r, d);
      const h = ri(r, 9, 14 + 2 * d), rem = ri(r, 2, 7);
      const a = h * p + rem, b = h * q + rem;
      return Q(`वह सबसे बड़ी संख्या कितनी है जो ${a} और ${b} दोनों को भाग देने पर हर बार शेषफल ${rem} छोड़े?`,
        `What is the largest number which divides ${a} and ${b} leaving remainder ${rem} each time?`, h,
        `${a} − ${rem} = ${a - rem}। ${b} − ${rem} = ${b - rem}। इनका HCF ${h} है।`); },
    // 27 sabse badi varg tile (HCF sandarbh)
    (r, d) => { const { a, b, h } = coprimePair(r, d);
      const L = a * 3, W = b * 3;
      return Q(`${L} सेमी लंबी और ${W} सेमी चौड़ी आयताकार सतह पर बिना काटे लग सकने वाली सबसे बड़ी वर्गाकार टाइल की भुजा कितनी होगी?`,
        `What is the side of the largest square tile that can fit without cutting on a rectangular surface ${L} cm long and ${W} cm wide?`,
        `${3 * h} सेमी`, `भुजा ${L} और ${W} का HCF है, अर्थात ${3 * h} सेमी।`); },
    // 28 barabar samooh (HCF sandarbh)
    (r, d) => { const { a, b, h } = coprimePair(r, d);
      const boys = a * 2, girls = b * 2;
      return Q(`एक शिविर में ${boys} लड़के और ${girls} लड़कियाँ हैं। हर समूह में लड़कों और लड़कियों की संख्या समान रखते हुए सबसे अधिक कितने समूह बनाए जा सकते हैं?`,
        `A camp has ${boys} boys and ${girls} girls. What is the greatest number of groups that can be made with the same number of boys and girls in each group?`,
        2 * h, `समूहों की संख्या ${boys} और ${girls} का HCF है, अर्थात ${2 * h}।`); },
    // 29 luppt gunankhand
    (r, d) => { const a = ri(r, 7, 12 + 3 * d), k = ri(r, 6, 14 + 4 * d), n = a * k;
      return Q(`${n} = ${a} × □ है, तो □ का मान कितना है?`,
        `If ${n} = ${a} × □, what is the value of □?`, k,
        `□ = ${n} ÷ ${a} = ${k}।`); },
    // 30 dusra sabse bada ubhayanishth gunankhand
    (r, d) => { const { a, b, h } = coprimePair(r, d);
      const f = factorsOf(h), second = f[f.length - 2] ?? 1;
      return Q(`संख्याओं ${a} और ${b} का दूसरा सबसे बड़ा उभयनिष्ठ गुणनखंड कितना है?`,
        `What is the second largest common factor of ${a} and ${b}?`, second,
        `HCF = ${h}। ${h} का स्वयं से छोटा सबसे बड़ा गुणनखंड ${second} है।`); },
    // 31 anupaat + HCF se badi sankhya
    (r, d) => { const { p, q, h, b } = coprimePair(r, d);
      return Q(`दो संख्याएँ ${p} : ${q} के अनुपात में हैं और उनका HCF ${h} है। उनमें से बड़ी संख्या कितनी है?`,
        `Two numbers are in the ratio ${p} : ${q} and their HCF is ${h}. What is the larger number?`, b,
        `बड़ी संख्या = ${q} × ${h} = ${b}।`); },
    // 32 11 se vibhajyata: luppt ank
    (r, d) => { let n = ri(r, 1000, 9000 + 900 * d); n += (11 - (n % 11)) % 11;
      const s = String(n), pos = ri(r, 1, 2);
      const shown = s.slice(0, pos) + "□" + s.slice(pos + 1);
      return Q(`संख्या ${shown} , 11 से पूरी विभाजित होती है। □ के स्थान पर कौन-सा अंक है?`,
        `The number ${shown} is exactly divisible by 11. Which digit is at the place of □?`, s[pos],
        `11 के विभाज्यता नियम से □ का अंक ${s[pos]} है।`); },
    // 33 apvartya kram me luppt pad
    (r, d) => { const k = ri(r, 6, 13 + 2 * d), t = ri(r, 2, 5);
      const seq = [k * t, k * (t + 1), "□", k * (t + 3), k * (t + 4)];
      return Q(`${k} के अपवर्त्यों का क्रम ${seq.join(", ")} है। □ के स्थान पर कौन-सी संख्या आएगी?`,
        `The multiples of ${k} are written in order as ${seq.join(", ")}. Which number will come at the place of □?`,
        k * (t + 2), `हर बार ${k} बढ़ रहा है। □ = ${k * (t + 1)} + ${k} = ${k * (t + 2)}।`); },
    // 34 gunankhand soochi me luppt gunankhand
    (r, d) => { const n = pick(r, [36, 48, 60, 72, 84, 90].slice(0, 3 + d));
      const f = factorsOf(n), idx = ri(r, 2, f.length - 3);
      const shown = f.map((x, i) => (i === idx ? "□" : String(x))).join(", ");
      return Q(`संख्या ${n} के गुणनखंड बढ़ते क्रम में ${shown} हैं। □ के स्थान पर कौन-सा गुणनखंड छूटा है?`,
        `The factors of ${n} in increasing order are ${shown}. Which factor is missing at the place of □?`, f[idx],
        `${n} के पूरे गुणनखंड ${f.join(", ")} हैं। छूटा गुणनखंड ${f[idx]} है।`); },
    // 35 andaza: sabse nikat apvartya
    (r, d) => { const k = ri(r, 7, 13 + 2 * d), t = ri(r, 8, 14 + 3 * d);
      const off = ri(r, 1, Math.floor((k - 1) / 2)), x = k * t + (r() < 0.5 ? off : -off);
      return Q(`संख्या ${x} के सबसे निकट, ${k} का अपवर्त्य कितना है?`,
        `Which multiple of ${k} is nearest to the number ${x}?`, k * t,
        `${k} × ${t} = ${k * t}। यही ${x} के सबसे निकट अपवर्त्य है।`); },
    // 36 galti wala HCF
    (r, d) => { const { a, b, h } = coprimePair(r, d);
      const wrong = h * pick(r, [2, 3]);
      return Q(`एक विद्यार्थी ने ${a} और ${b} का HCF ${wrong} लिखा। सही HCF कितना है?`,
        `A student wrote the HCF of ${a} and ${b} as ${wrong}. What is the correct HCF?`, h,
        `${a} और ${b} का सबसे बड़ा उभयनिष्ठ गुणनखंड ${h} है।`); },
    // 37 galti wala LCM (gunaphal likh diya)
    (r, d) => { const { a, b, l } = coprimePair(r, d);
      return Q(`एक विद्यार्थी ने ${a} और ${b} का LCM ${a * b} लिखा। सही LCM कितना है?`,
        `A student wrote the LCM of ${a} and ${b} as ${a * b}. What is the correct LCM?`, l,
        `${a} और ${b} का सबसे छोटा उभयनिष्ठ अपवर्त्य ${l} है।`); },
    // 38 LCM aur HCF ka antar (tulna)
    (r, d) => { const { a, b, h, l } = coprimePair(r, d);
      return Q(`संख्याओं ${a} और ${b} के LCM और HCF का अंतर कितना है?`,
        `What is the difference between the LCM and HCF of ${a} and ${b}?`, l - h,
        `LCM = ${l}। HCF = ${h}। ${l} − ${h} = ${l - h}।`); },
    // 39 do-charan: yog ko HCF se bhaag
    (r, d) => { const { a, b, h, p, q } = coprimePair(r, d);
      return Q(`संख्याओं ${a} और ${b} के योग को उनके HCF से भाग देने पर भागफल कितना आएगा?`,
        `When the sum of ${a} and ${b} is divided by their HCF, what quotient is obtained?`, p + q,
        `${a} + ${b} = ${a + b}। HCF = ${h}। ${a + b} ÷ ${h} = ${p + q}।`); },
    // 40 sabse badi 2/3-ankiya apvartya
    (r, d) => { const k = ri(r, 13, 19 + 4 * d), lim = cls <= 4 ? 99 : 999;
      const ans = Math.floor(lim / k) * k, digits = cls <= 4 ? "दो" : "तीन";
      const digitsEn = cls <= 4 ? "two" : "three";
      return Q(`${k} का सबसे बड़ा ${digits} अंकों वाला अपवर्त्य कितना है?`,
        `What is the largest ${digitsEn}-digit multiple of ${k}?`, ans,
        `${k} × ${ans / k} = ${ans}। यही सबसे बड़ा ${digits} अंकों वाला अपवर्त्य है।`); },
    // 41 sabse chhoti 2/3-ankiya apvartya
    (r, d) => { const k = ri(r, 13, 19 + 4 * d), lo = cls <= 4 ? 10 : 100;
      const ans = Math.ceil(lo / k) * k, digits = cls <= 4 ? "दो" : "तीन";
      const digitsEn = cls <= 4 ? "two" : "three";
      return Q(`${k} का सबसे छोटा ${digits} अंकों वाला अपवर्त्य कितना है?`,
        `What is the smallest ${digitsEn}-digit multiple of ${k}?`, ans,
        `${k} × ${ans / k} = ${ans}। यही सबसे छोटा ${digits} अंकों वाला अपवर्त्य है।`); },
    // 42 alag abhajya gunankhandon ka yog
    (r, d) => { const ps = pick(r, [[2, 3, 5], [2, 3, 7], [3, 5, 7], [2, 5, 7], [2, 3, 11]]);
      const n = ps[0] ** ri(r, 1, 2) * ps[1] * ps[2];
      const s = ps[0] + ps[1] + ps[2];
      return Q(`संख्या ${n} के अलग-अलग अभाज्य गुणनखंडों का योग कितना है?`,
        `What is the sum of the distinct prime factors of ${n}?`, s,
        `अभाज्य गुणनखंड ${ps.join(", ")} हैं। ${ps.join(" + ")} = ${s}।`); },
    // 43 sabse bada abhajya gunankhand
    (r, d) => { const p = pick(r, [7, 11, 13, 17, 19, 23].slice(0, 3 + d));
      const n = p * pick(r, [4, 6, 8, 9, 12, 16, 18, 20, 24, 30]);
      return Q(`संख्या ${n} का सबसे बड़ा अभाज्य गुणनखंड कितना है?`,
        `What is the largest prime factor of ${n}?`, p,
        `${n} के अभाज्य गुणनखंडों में सबसे बड़ा ${p} है।`); },
    // 44 ubhayanishth gunankhandon ki ginati
    (r, d) => { const { a, b, h } = coprimePair(r, d);
      const cnt = factorsOf(h).length;
      return Q(`संख्याओं ${a} और ${b} के उभयनिष्ठ गुणनखंड कुल कितने हैं?`,
        `How many common factors do ${a} and ${b} have in all?`, cnt,
        `HCF = ${h}। उभयनिष्ठ गुणनखंड ${factorsOf(h).join(", ")} हैं। कुल ${cnt} हैं।`); },
  ];

  // ---------- frac: bhinn ----------
  const dens = c3 ? [2, 3, 4, 6, 8]
    : cls <= 5 ? [2, 3, 4, 5, 6, 7, 8, 9]
    : [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const pf = (r: R): [number, number] => {
    const b = pick(r, dens);
    return [ri(r, 1, b - 1), b];
  };
  const FR: TestTemplate[] = [
    // 1 samaan har jod
    (r, d) => { const b = pick(r, dens), a = ri(r, 1, b - 1), c = ri(r, 1, b - 1);
      return Q(`भिन्नों ${a}/${b} और ${c}/${b} का योग कितना है?`,
        `What is the sum of the fractions ${a}/${b} and ${c}/${b}?`, fr(a + c, b),
        `${a}/${b} + ${c}/${b} = ${fr(a + c, b)}।`); },
    // 2 asamaan har jod
    (r, d) => { const [a, b] = pf(r); let [c, e] = pf(r); if (e === b) e = b + 1;
      return Q(`भिन्नों ${a}/${b} और ${c}/${e} को जोड़ने पर कितना प्राप्त होगा?`,
        `What is obtained by adding the fractions ${a}/${b} and ${c}/${e}?`,
        fr(a * e + c * b, b * e),
        `${a}/${b} + ${c}/${e} = ${fr(a * e + c * b, b * e)}।`); },
    // 3 asamaan har ghataav
    (r, d) => { let [a, b] = pf(r), [c, e] = pf(r);
      if (a * e <= c * b) { const t = [a, b]; a = c; b = e; c = t[0]; e = t[1]; }
      if (a * e === c * b) a += 1;
      return Q(`भिन्न ${a}/${b} में से ${c}/${e} घटाने पर कितना शेष रहेगा?`,
        `What remains when ${c}/${e} is subtracted from the fraction ${a}/${b}?`,
        fr(a * e - c * b, b * e),
        `${a}/${b} − ${c}/${e} = ${fr(a * e - c * b, b * e)}।`); },
    // 4 guna
    (r, d) => { const [a, b] = pf(r), [c, e] = pf(r);
      return Q(`भिन्नों ${a}/${b} और ${c}/${e} का गुणनफल कितना है?`,
        `What is the product of the fractions ${a}/${b} and ${c}/${e}?`,
        fr(a * c, b * e), `${a}/${b} × ${c}/${e} = ${fr(a * c, b * e)}।`); },
    // 5 bhaag
    (r, d) => { const [a, b] = pf(r), [c, e] = pf(r);
      return Q(`भिन्न ${a}/${b} को ${c}/${e} से भाग देने पर भागफल कितना आएगा?`,
        `What quotient is obtained when the fraction ${a}/${b} is divided by ${c}/${e}?`,
        fr(a * e, b * c), `(${a}/${b}) ÷ (${c}/${e}) = ${fr(a * e, b * c)}।`); },
    // 6 raashi ka bhinn bhaag
    (r, d) => { const [a, b] = pf(r), k = ri(r, 3, 8 + 3 * d), total = b * k;
      const [nameHi, nameEn] = nm(r);
      return Q(`${nameHi} के पास ${total} कंचे हैं। उसने अपने कंचों का ${a}/${b} भाग मित्र को दे दिया। उसने कितने कंचे दिए?`,
        `${nameEn} has ${total} marbles. He gave ${a}/${b} of his marbles to a friend. How many marbles did he give?`,
        a * k, `${total} का ${a}/${b} भाग = ${a * k} कंचे।`); },
    // 7 barabar bhinn: luppt ansh
    (r, d) => { const [a, b] = pf(r), k = ri(r, 2, 4 + d);
      return Q(`${a}/${b} = □/${b * k} है, तो □ का मान कितना है?`,
        `If ${a}/${b} = □/${b * k}, what is the value of □?`, a * k,
        `हर ${k} गुना हुआ है, इसलिए अंश भी ${k} गुना होगा। □ = ${a * k}।`); },
    // 8 barabar bhinn: luppt har
    (r, d) => { const [a, b] = pf(r), k = ri(r, 2, 4 + d);
      return Q(`भिन्न ${a}/${b} के बराबर एक भिन्न का अंश ${a * k} है। उस भिन्न का हर कितना होगा?`,
        `A fraction equal to ${a}/${b} has numerator ${a * k}. What will its denominator be?`, b * k,
        `अंश ${k} गुना हुआ है, इसलिए हर भी ${k} गुना होगा। हर ${b * k} होगा।`); },
    // 9 saraltam roop ka ansh
    (r, d) => { const [a, b] = pf(r), k = ri(r, 2, 5 + d);
      const g = gcd(a, b);
      return Q(`भिन्न ${a * k}/${b * k} को सरलतम रूप में लिखने पर अंश कितना होगा?`,
        `When the fraction ${a * k}/${b * k} is written in its simplest form, what will the numerator be?`,
        a / g, `सरलतम रूप ${fr(a, b)} है। अंश ${a / g} है।`); },
    // 10 do bhinnon me badi (tulna)
    (r, d) => { let [a, b] = pf(r), [c, e] = pf(r);
      if (a * e === c * b) a = Math.min(b - 1, a + 1);
      const big = a * e > c * b ? `${a}/${b}` : `${c}/${e}`;
      return Q(`भिन्नों ${a}/${b} और ${c}/${e} में से बड़ी भिन्न कौन-सी है?`,
        `Which is the larger of the fractions ${a}/${b} and ${c}/${e}?`, big,
        `दोनों को समान हर पर लाने से बड़ी भिन्न ${big} मिलती है।`); },
    // 11 teen bhinnon me sabse chhoti
    (r, d) => { const sets: [number, number][][] = [
        [[3, 4], [2, 3], [5, 8]], [[5, 6], [3, 4], [7, 10]],
        [[2, 3], [5, 8], [7, 12]], [[7, 8], [4, 5], [5, 6]],
        [[3, 5], [5, 8], [2, 3]], [[9, 10], [7, 8], [4, 5]]];
      const list = sets[ri(r, 0, Math.min(sets.length - 1, 2 + d))];
      const small = list.reduce((m, x) => (x[0] * m[1] < m[0] * x[1] ? x : m));
      return Q(`भिन्नों ${list.map(([x, y]) => `${x}/${y}`).join(", ")} में सबसे छोटी भिन्न कौन-सी है?`,
        `Which is the smallest of the fractions ${list.map(([x, y]) => `${x}/${y}`).join(", ")}?`,
        `${small[0]}/${small[1]}`,
        `समान हर पर लाने से सबसे छोटी भिन्न ${small[0]}/${small[1]} है।`); },
    // 12 aarohi kram
    (r, d) => { const b = pick(r, [8, 9, 10, 12].filter((x) => !c3 || x <= 8));
      const xs = [ri(r, 1, 3), ri(r, 4, 5), ri(r, 6, b - 1)];
      const list = xs.map((x) => `${x}/${b}`);
      const shuffled = [list[1], list[2], list[0]];
      return Q(`भिन्नों ${shuffled.join(", ")} को आरोही क्रम में लिखिए।`,
        `Write the fractions ${shuffled.join(", ")} in ascending order.`,
        list.join(", "), `आरोही क्रम ${list.join(", ")} है।`); },
    // 13 avarohi kram
    (r, d) => { const b = pick(r, [8, 9, 10, 12].filter((x) => !c3 || x <= 8));
      const xs = [ri(r, 1, 3), ri(r, 4, 5), ri(r, 6, b - 1)];
      const list = xs.map((x) => `${x}/${b}`);
      const shuffled = [list[2], list[0], list[1]];
      return Q(`भिन्नों ${shuffled.join(", ")} को अवरोही क्रम में लिखिए।`,
        `Write the fractions ${shuffled.join(", ")} in descending order.`,
        [...list].reverse().join(", "),
        `अवरोही क्रम ${[...list].reverse().join(", ")} है।`); },
    // 14 mishrit se visham: ansh
    (r, d) => { const [a, b] = pf(r), w = ri(r, 2, 4 + d);
      return Q(`मिश्रित भिन्न ${w} ${a}/${b} को विषम भिन्न में बदलने पर अंश कितना होगा?`,
        `When the mixed fraction ${w} ${a}/${b} is changed into an improper fraction, what will the numerator be?`,
        w * b + a, `${w} × ${b} + ${a} = ${w * b + a}। अंश ${w * b + a} है।`); },
    // 15 visham se mishrit: do hissa
    (r, d) => { const [a, b] = pf(r), w = ri(r, 2, 5 + d), n = w * b + a;
      return Q(`विषम भिन्न ${n}/${b} को मिश्रित भिन्न में बदलने पर पूर्ण भाग और भिन्न भाग बताइए।`,
        `When the improper fraction ${n}/${b} is changed into a mixed fraction, find the whole part and the fraction part.`,
        `${w}, ${fr(a, b)}`,
        `${n} ÷ ${b} से भागफल ${w} और शेष ${a} मिलता है। पूर्ण भाग ${w}, भिन्न भाग ${fr(a, b)} है।`); },
    // 16 vyutkram
    (r, d) => { const [a, b] = pf(r);
      return Q(`भिन्न ${a}/${b} का व्युत्क्रम कितना है?`,
        `What is the reciprocal of the fraction ${a}/${b}?`, fr(b, a),
        `अंश और हर बदलने से व्युत्क्रम ${fr(b, a)} मिलता है।`); },
    // 17 beech wali bhinn ka ansh
    (r, d) => { const D = pick(r, [8, 9, 10, 12].filter((x) => !c3 || x <= 8));
      const x = ri(r, 2, D - 2), k = ri(r, 2, 3);
      const lo = fr(x - 1, D), hi = `${(x + 1) * k}/${D * k}`;
      return Q(`भिन्न □/${D} , ${lo} से बड़ी और ${hi} से छोटी है। □ का मान कितना है?`,
        `The fraction □/${D} is greater than ${lo} and smaller than ${hi}. What is the value of □?`, x,
        `${hi} = ${fr(x + 1, D)}। बीच की भिन्न ${x}/${D} है, इसलिए □ = ${x}।`); },
    // 18 1 me se ghataav (pooraak)
    (r, d) => { const [a, b] = pf(r);
      return Q(`1 में से ${a}/${b} घटाने पर कितना शेष रहेगा?`,
        `What remains when ${a}/${b} is subtracted from 1?`, fr(b - a, b),
        `1 − ${a}/${b} = ${fr(b - a, b)}।`); },
    // 19 yog 1 banane wala luppt pad
    (r, d) => { const [a, b] = pf(r);
      return Q(`भिन्न ${a}/${b} में कितना जोड़ने पर योग 1 हो जाएगा?`,
        `What should be added to the fraction ${a}/${b} so that the sum becomes 1?`, fr(b - a, b),
        `□ = 1 − ${a}/${b} = ${fr(b - a, b)}।`); },
    // 20 luppt gunankhand (guna ulta)
    (r, d) => { const [a, b] = pf(r), [c, e] = pf(r);
      return Q(`${a}/${b} × □ = ${fr(a * c, b * e)} है, तो □ कितना है?`,
        `If ${a}/${b} × □ = ${fr(a * c, b * e)}, what is □?`, fr(c, e),
        `□ = (${fr(a * c, b * e)}) ÷ (${a}/${b}) = ${fr(c, e)}।`); },
    // 21 luppt bhaajya
    (r, d) => { const [a, b] = pf(r), k = ri(r, 2, 5 + d);
      return Q(`किस संख्या को ${a}/${b} से भाग देने पर भागफल ${k} आएगा?`,
        `Which number divided by ${a}/${b} gives the quotient ${k}?`, fr(k * a, b),
        `□ = ${k} × ${a}/${b} = ${fr(k * a, b)}।`); },
    // 22 rassi ke tukde ginati
    (r, d) => { const b = pick(r, dens), a = ri(r, 1, b - 1);
      const cnt = ri(r, 4, 8 + 3 * d), L = (a * cnt) / b;
      const len = Number.isInteger(L) ? String(L) : fr(a * cnt, b);
      return Q(`${len} मीटर लंबी रस्सी से ${a}/${b} मीटर के कितने टुकड़े काटे जा सकते हैं?`,
        `How many pieces of ${a}/${b} metre can be cut from a rope ${len} metres long?`, cnt,
        `(${len}) ÷ (${a}/${b}) = ${cnt}। कुल ${cnt} टुकड़े काटे जा सकते हैं।`); },
    // 23 istemaal ke baad shesh raashi (do-charan)
    (r, d) => { const [a, b] = pf(r), k = ri(r, 3, 7 + 2 * d), total = b * k;
      return Q(`एक बोरी में ${total} किग्रा चावल है। उसका ${a}/${b} भाग बेच दिया गया। बोरी में कितना चावल शेष रहा?`,
        `A sack contains ${total} kg of rice. ${a}/${b} of it was sold. How much rice is left in the sack?`,
        `${(b - a) * k} किग्रा`,
        `बेचा गया चावल ${a * k} किग्रा है। ${total} − ${a * k} = ${(b - a) * k}। शेष ${(b - a) * k} किग्रा है।`); },
    // 24 galti wala jod (ansh-har seedha jod diya)
    (r, d) => { const [a, b] = pf(r); let [c, e] = pf(r); if (e === b) e = b + 1;
      return Q(`एक विद्यार्थी ने ${a}/${b} + ${c}/${e} का उत्तर ${a + c}/${b + e} लिखा। सही उत्तर कितना है?`,
        `A student wrote the answer of ${a}/${b} + ${c}/${e} as ${a + c}/${b + e}. What is the correct answer?`,
        fr(a * e + c * b, b * e),
        `${a}/${b} + ${c}/${e} = ${fr(a * e + c * b, b * e)}।`); },
    // 25 galti wala guna (har jod diya)
    (r, d) => { const [a, b] = pf(r), [c, e] = pf(r);
      return Q(`एक विद्यार्थी ने ${a}/${b} × ${c}/${e} का उत्तर ${a * c}/${b + e} लिखा। सही उत्तर कितना है?`,
        `A student wrote the answer of ${a}/${b} × ${c}/${e} as ${a * c}/${b + e}. What is the correct answer?`,
        fr(a * c, b * e), `${a}/${b} × ${c}/${e} = ${fr(a * c, b * e)}।`); },
    // 26 aadhe se kitni adhik (tulna-antar)
    (r, d) => { const b = pick(r, [4, 6, 8, 10, 12].filter((x) => !c3 || x <= 8));
      const a = ri(r, b / 2 + 1, b - 1);
      return Q(`भिन्न ${a}/${b} , 1/2 से कितनी अधिक है?`,
        `By how much is the fraction ${a}/${b} greater than 1/2?`,
        fr(2 * a - b, 2 * b), `${a}/${b} − 1/2 = ${fr(2 * a - b, 2 * b)}।`); },
    // 27 bhinn ka bhinn raashi par
    (r, d) => { const [a, b] = pf(r), [c, e] = pf(r);
      const k = ri(r, 2, 6 + d), total = b * e * k;
      return Q(`${total} रुपये का ${c}/${e} भाग निकालकर उसका ${a}/${b} भाग खर्च किया गया। कितने रुपये खर्च हुए?`,
        `${c}/${e} of ${total} rupees was taken out and ${a}/${b} of that was spent. How many rupees were spent?`,
        `${a * c * k} रुपये`,
        `${total} का ${c}/${e} भाग ${c * b * k} रुपये है। उसका ${a}/${b} भाग ${a * c * k} रुपये है।`); },
    // 28 anupaat me baant: bada hissa
    (r, d) => { const p = ri(r, 2, 5), q = p + ri(r, 1, 4), k = ri(r, 10, 30 + 10 * d);
      const total = (p + q) * k;
      return Q(`${total} रुपये को ${p} : ${q} के अनुपात में बाँटने पर बड़ा हिस्सा कितना होगा?`,
        `When ${total} rupees is divided in the ratio ${p} : ${q}, what will the larger share be?`,
        `${q * k} रुपये`,
        `कुल भाग ${p + q} हैं। एक भाग ${k} रुपये है। बड़ा हिस्सा ${q} × ${k} = ${q * k} रुपये है।`); },
    // 29 ikai bhinnon ki tulna
    (r, d) => { const b = pick(r, dens); let e = pick(r, dens); if (e === b) e = b + 1;
      const big = b < e ? `1/${b}` : `1/${e}`;
      return Q(`इकाई भिन्नों 1/${b} और 1/${e} में से बड़ी भिन्न कौन-सी है?`,
        `Which is the larger of the unit fractions 1/${b} and 1/${e}?`, big,
        `जिसका हर छोटा होता है वह इकाई भिन्न बड़ी होती है। बड़ी भिन्न ${big} है।`); },
    // 30 kaksha ke vidyarthi (sandarbh)
    (r, d) => { const [a, b] = pf(r), k = ri(r, 3, 6), total = b * k;
      return Q(`एक कक्षा में ${total} विद्यार्थी हैं। उनमें से ${a}/${b} भाग लड़कियाँ हैं। कक्षा में लड़कियाँ कितनी हैं?`,
        `There are ${total} students in a class. ${a}/${b} of them are girls. How many girls are there in the class?`,
        a * k, `${total} का ${a}/${b} भाग = ${a * k}। लड़कियाँ ${a * k} हैं।`); },
    // 31 ulta: saraltam roop + ansh-har yog se ansh
    (r, d) => { let [p, q] = pf(r); const g = gcd(p, q); p /= g; q /= g;
      const k = ri(r, 3, 8 + 3 * d), s = k * (p + q);
      return Q(`एक भिन्न का सरलतम रूप ${p}/${q} है। उसके अंश और हर का योग ${s} है। भिन्न का अंश कितना है?`,
        `The simplest form of a fraction is ${p}/${q}. The sum of its numerator and denominator is ${s}. What is the numerator of the fraction?`,
        p * k, `अंश और हर का अनुपात ${p} : ${q} है। योग ${s} होने से अंश ${p * k} है।`); },
    // 32 do bhinnon ka antar
    (r, d) => { let [a, b] = pf(r), [c, e] = pf(r);
      if (a * e <= c * b) { const t = [a, b]; a = c; b = e; c = t[0]; e = t[1]; }
      if (a * e === c * b) a += 1;
      return Q(`भिन्नों ${a}/${b} और ${c}/${e} का अंतर कितना है?`,
        `What is the difference between the fractions ${a}/${b} and ${c}/${e}?`,
        fr(a * e - c * b, b * e),
        `${a}/${b} − ${c}/${e} = ${fr(a * e - c * b, b * e)}।`); },
    // 33 teen bhinnon ka yog
    (r, d) => { const b = pick(r, [4, 6, 8, 12].filter((x) => !c3 || x <= 8));
      const a = ri(r, 1, 3), c = ri(r, 1, 3), e = ri(r, 1, 3);
      const den2 = b / 2;
      return Q(`तीन भिन्नों ${a}/${b}, ${c}/${den2} और ${e}/${b} का कुल योग कितना है?`,
        `What is the total sum of the three fractions ${a}/${b}, ${c}/${den2} and ${e}/${b}?`,
        fr(a + 2 * c + e, b),
        `${a}/${b} + ${c}/${den2} + ${e}/${b} = ${fr(a + 2 * c + e, b)}।`); },
    // 34 mishrit bhinn ka guna
    (r, d) => { const [a, b] = pf(r), [c, e] = pf(r), w = ri(r, 2, 3 + (d >= 3 ? 1 : 0));
      const n = w * b + a;
      return Q(`मिश्रित भिन्न ${w} ${a}/${b} को ${c}/${e} से गुणा करने पर कितना प्राप्त होगा?`,
        `What is obtained when the mixed fraction ${w} ${a}/${b} is multiplied by ${c}/${e}?`,
        fr(n * c, b * e),
        `${w} ${a}/${b} = ${n}/${b}। ${n}/${b} × ${c}/${e} = ${fr(n * c, b * e)}।`); },
    // 35 poornank me ikai bhinn kitni baar
    (r, d) => { const b = pick(r, dens), n = ri(r, 2, 5 + d);
      return Q(`संख्या ${n} में 1/${b} कितनी बार आता है?`,
        `How many times does 1/${b} come in the number ${n}?`, n * b,
        `${n} ÷ (1/${b}) = ${n * b}। 1/${b} कुल ${n * b} बार आता है।`); },
    // 36 bhinn se pratishat
    (r, d) => { const b = pick(r, c3 ? [2, 4, 5, 10] : [4, 5, 10, 20, 25, 50]);
      const a = ri(r, 1, b - 1), pc = (a * 100) / b;
      return Q(`भिन्न ${a}/${b} को प्रतिशत में बदलने पर कितना प्रतिशत होगा?`,
        `When the fraction ${a}/${b} is changed into percent, what percent will it be?`,
        `${pc}%`, `${a}/${b} × 100 = ${pc}। उत्तर ${pc}% है।`); },
    // 37 sankhya rekha par nishan
    (r, d) => { const b = pick(r, dens.filter((x) => x >= 3));
      let a = ri(r, 2, b - 1); while (gcd(a, b) > 1 && a > 2) a--;
      return Q(`0 से 1 तक की दूरी को ${b} बराबर भागों में बाँटा गया है। ${a}वाँ निशान किस भिन्न को दर्शाता है?`,
        `The distance from 0 to 1 is divided into ${b} equal parts. Which fraction does mark number ${a} show?`,
        fr(a, b), `हर भाग 1/${b} है। ${a}वाँ निशान ${fr(a, b)} को दर्शाता है।`); },
    // 38 khaya gaya bhaag saraltam bhinn me
    (r, d) => { const [a, b] = pf(r), k = ri(r, 2, 4), total = b * k, eaten = a * k;
      return Q(`एक पिज़्ज़ा के ${total} बराबर टुकड़े किए गए। उनमें से ${eaten} टुकड़े खा लिए गए। खाया गया भाग सरलतम भिन्न में कितना है?`,
        `A pizza was cut into ${total} equal pieces. ${eaten} of them were eaten. What fraction was eaten, in simplest form?`,
        fr(a, b), `खाया गया भाग ${eaten}/${total} = ${fr(a, b)} है।`); },
    // 39 do baar istemaal ke baad shesh bhinn
    (r, d) => { const b = pick(r, [6, 8, 9, 10, 12].filter((x) => !c3 || x <= 8));
      const a = ri(r, 1, 3); let c = ri(r, 1, 3); if (a + c >= b) c = 1;
      return Q(`एक रस्सी का ${a}/${b} भाग पहले दिन और ${c}/${b} भाग दूसरे दिन इस्तेमाल हुआ। रस्सी का कितना भाग शेष रहा?`,
        `${a}/${b} of a rope was used on the first day and ${c}/${b} on the second day. What part of the rope is left?`,
        fr(b - a - c, b),
        `इस्तेमाल हुआ भाग ${fr(a + c, b)} है। शेष भाग ${fr(b - a - c, b)} है।`); },
    // 40 bhinn + uska vyutkram
    (r, d) => { const [a, b] = pf(r);
      return Q(`भिन्न ${a}/${b} और उसके व्युत्क्रम का योग कितना है?`,
        `What is the sum of the fraction ${a}/${b} and its reciprocal?`,
        fr(a * a + b * b, a * b),
        `${a}/${b} + ${b}/${a} = ${fr(a * a + b * b, a * b)}।`); },
    // 41 diye har par badi bhinn ka sabse chhota ansh
    (r, d) => { const [a, b] = pf(r), D = pick(r, [8, 9, 10, 12, 15].filter((x) => !c3 || x <= 8));
      const x = Math.floor((a * D) / b) + 1;
      return Q(`हर ${D} वाली सबसे छोटी भिन्न, जो ${a}/${b} से बड़ी हो, उसका अंश कितना है?`,
        `What is the numerator of the smallest fraction with denominator ${D} that is greater than ${a}/${b}?`, x,
        `${a}/${b} से बड़ी, हर ${D} वाली सबसे छोटी भिन्न ${x}/${D} है। अंश ${x} है।`); },
    // 42 abhajya ansh wali sabse badi uchit bhinn
    (r, d) => { const D = pick(r, [10, 12, 14, 15, 16, 18, 20].filter((x) => !c3 || x <= 12));
      let p = D - 1; while (!isPrime(p)) p--;
      return Q(`हर ${D} और अभाज्य अंश वाली सबसे बड़ी उचित भिन्न कौन-सी है?`,
        `What is the largest proper fraction with denominator ${D} and a prime numerator?`,
        `${p}/${D}`, `${D} से छोटी सबसे बड़ी अभाज्य संख्या ${p} है। भिन्न ${p}/${D} है।`); },
    // 43 luppt yog-pad asamaan har
    (r, d) => { const [a, b] = pf(r), [c, e] = pf(r);
      const s = fr(a * e + c * b, b * e);
      return Q(`${a}/${b} + □ = ${s} है, तो □ कितना है?`,
        `If ${a}/${b} + □ = ${s}, what is □?`, fr(c, e),
        `□ = ${s} − ${a}/${b} = ${fr(c, e)}।`); },
    // 44 do bhinnon ka ausat
    (r, d) => { const [a, b] = pf(r), [c, e] = pf(r);
      return Q(`भिन्नों ${a}/${b} और ${c}/${e} का औसत कितना है?`,
        `What is the average of the fractions ${a}/${b} and ${c}/${e}?`,
        fr(a * e + c * b, 2 * b * e),
        `योग ${fr(a * e + c * b, b * e)} है। औसत ${fr(a * e + c * b, 2 * b * e)} है।`); },
  ];

  // ---------- decimal: dashamlav (Class 3 par paise/poornank roop) ----------
  const uHi = c3 ? "पैसे" : "रुपये", uEn = c3 ? "paise" : "rupees";
  const fv = (h: number) => (c3 ? String(h) : dc(h)); // paisa: sowaansh/paise
  const pv = (h: number) => (c3 ? String(Math.floor(h / 100)) : dc(h));
  const pval = (h: number) => (c3 ? Math.floor(h / 100) : h / 100);
  const fmtV = (v: number) => (c3 ? String(Math.round(v)) : dc(Math.round(v * 100)));
  const numsHi = c3 ? "संख्याओं" : "दशमलव संख्याओं";
  const numsEn = c3 ? "numbers" : "decimal numbers";
  const amt = (r: R, d: Difficulty) => ri(r, 125, 475 + 250 * d);
  const DE: TestTemplate[] = [
    // 1 paisa jod
    (r, d) => { const a = amt(r, d), b = amt(r, d);
      return Q(`एक वस्तु का मूल्य ${fv(a)} ${uHi} और दूसरी वस्तु का मूल्य ${fv(b)} ${uHi} है। दोनों वस्तुओं का कुल मूल्य कितना है?`,
        `One article costs ${fv(a)} ${uEn} and another costs ${fv(b)} ${uEn}. What is the total cost of both articles?`,
        `${fv(a + b)} ${uHi}`, `${fv(a)} + ${fv(b)} = ${fv(a + b)}। कुल मूल्य ${fv(a + b)} ${uHi} है।`); },
    // 2 ghataav
    (r, d) => { const b = amt(r, d), a = b + amt(r, d);
      return Q(`${fv(a)} ${uHi} में से ${fv(b)} ${uHi} घटाने पर कितने ${uHi} शेष रहेंगे?`,
        `How many ${uEn} remain when ${fv(b)} ${uEn} is subtracted from ${fv(a)} ${uEn}?`,
        `${fv(a - b)} ${uHi}`, `${fv(a)} − ${fv(b)} = ${fv(a - b)}। शेष ${fv(a - b)} ${uHi} हैं।`); },
    // 3 dashamlav × poornank
    (r, d) => { const h = ri(r, 125, 975), k = ri(r, 3, 6 + d);
      return Q(`${pv(h)} को ${k} से गुणा करने पर गुणनफल कितना होगा?`,
        `What product is obtained when ${pv(h)} is multiplied by ${k}?`,
        fmtV(pval(h) * k), `${pv(h)} × ${k} = ${fmtV(pval(h) * k)}।`); },
    // 4 do dashamlav ka guna
    (r, d) => { const a = ri(r, 12, 89), b = ri(r, 12, 69);
      const x = pv(a * 10), y = pv(b * 10), ans = fmtV(pval(a * 10) * pval(b * 10));
      return Q(`${numsHi} ${x} और ${y} का गुणनफल कितना है?`,
        `What is the product of the ${numsEn} ${x} and ${y}?`, ans,
        `${x} × ${y} = ${ans}।`); },
    // 5 barabar baant (bhaag)
    (r, d) => { const per = amt(r, d), n = ri(r, 3, 6 + d), total = per * n;
      return Q(`${fv(total)} ${uHi} को ${n} विद्यार्थियों में बराबर बाँटा गया। हर विद्यार्थी को कितने ${uHi} मिले?`,
        `${fv(total)} ${uEn} was divided equally among ${n} students. How many ${uEn} did each student get?`,
        `${fv(per)} ${uHi}`, `${fv(total)} ÷ ${n} = ${fv(per)}। हर विद्यार्थी को ${fv(per)} ${uHi} मिले।`); },
    // 6 tukde ginati (dashamlav ÷ dashamlav)
    (r, d) => { const unitHi = c3 ? "सेमी" : "मीटर", unitEn = c3 ? "cm" : "metres";
      const piece = ri(r, 25, 75), cnt = ri(r, 4, 7 + d), total = piece * cnt;
      return Q(`${fv(total)} ${unitHi} लंबी रस्सी से ${fv(piece)} ${unitHi} के कितने टुकड़े काटे जा सकते हैं?`,
        `How many pieces of ${fv(piece)} ${unitEn} can be cut from a rope ${fv(total)} ${unitEn} long?`, cnt,
        `(${fv(total)}) ÷ (${fv(piece)}) = ${cnt}। कुल ${cnt} टुकड़े काटे जा सकते हैं।`); },
    // 7 dashaansh sthan ka ank
    (r, d) => { if (c3) { const n = ri(r, 123, 987);
        return Q(`संख्या ${n} में दहाई स्थान का अंक कितना है?`,
          `What is the digit at the tens place in the number ${n}?`,
          Math.floor(n / 10) % 10, `${n} में दहाई स्थान का अंक ${Math.floor(n / 10) % 10} है।`); }
      const w = ri(r, 2, 9), t = ri(r, 0, 9), h = ri(r, 0, 9);
      return Q(`दशमलव संख्या ${w}.${t}${h} में दशांश स्थान का अंक कितना है?`,
        `What is the digit at the tenths place in the decimal number ${w}.${t}${h}?`, t,
        `दशमलव बिंदु के ठीक दाईं ओर का अंक दशांश स्थान का होता है। अंक ${t} है।`); },
    // 8 shataansh sthan ka ank
    (r, d) => { if (c3) { const n = ri(r, 123, 987);
        return Q(`संख्या ${n} में इकाई स्थान का अंक कितना है?`,
          `What is the digit at the ones place in the number ${n}?`, n % 10,
          `${n} में इकाई स्थान का अंक ${n % 10} है।`); }
      const w = ri(r, 2, 9), t = ri(r, 0, 9), h = ri(r, 0, 9);
      return Q(`दशमलव संख्या ${w}.${t}${h} में शतांश स्थान का अंक कितना है?`,
        `What is the digit at the hundredths place in the decimal number ${w}.${t}${h}?`, h,
        `दशमलव बिंदु के दाईं ओर दूसरा अंक शतांश स्थान का होता है। अंक ${h} है।`); },
    // 9 vistaarit roop me luppt pad
    (r, d) => { if (c3) { const a = ri(r, 2, 9), b = ri(r, 1, 9), c = ri(r, 1, 9);
        const n = a * 100 + b * 10 + c;
        return Q(`${n} = ${a * 100} + □ + ${c} है, तो □ का मान कितना है?`,
          `If ${n} = ${a * 100} + □ + ${c}, what is the value of □?`, b * 10,
          `दहाई स्थान का मान ${b * 10} है, इसलिए □ = ${b * 10}।`); }
      const w = ri(r, 2, 9), t = ri(r, 1, 9), h = ri(r, 1, 9);
      return Q(`${w}.${t}${h} = ${w} + □ + ${dc(h)} है, तो □ का मान कितना है?`,
        `If ${w}.${t}${h} = ${w} + □ + ${dc(h)}, what is the value of □?`, dc(t * 10),
        `दशांश स्थान का मान ${dc(t * 10)} है, इसलिए □ = ${dc(t * 10)}।`); },
    // 10 badi dashamlav sankhya (tulna)
    (r, d) => { const w = ri(r, 2, 7), a = w * 100 + ri(r, 5, 95);
      const b = (w + ri(r, 1, 2)) * 100 + ri(r, 5, 95);
      const first = r() < 0.5;
      const x = first ? a : b, y = first ? b : a;
      return Q(`${numsHi} ${pv(x)} और ${pv(y)} में बड़ी संख्या कौन-सी है?`,
        `Which is the larger of the ${numsEn} ${pv(x)} and ${pv(y)}?`, pv(b),
        `पूर्ण भाग बड़ा होने से ${pv(b)} बड़ी संख्या है।`); },
    // 11 aarohi kram
    (r, d) => { const w = ri(r, 1, 5);
      const xs = [w * 100 + ri(r, 5, 95), (w + 1) * 100 + ri(r, 5, 95),
        (w + 2) * 100 + ri(r, 5, 95)];
      const shuffled = [xs[1], xs[2], xs[0]];
      return Q(`${numsHi} ${shuffled.map(pv).join(", ")} को आरोही क्रम में लिखिए।`,
        `Write the ${numsEn} ${shuffled.map(pv).join(", ")} in ascending order.`,
        xs.map(pv).join(", "), `आरोही क्रम ${xs.map(pv).join(", ")} है।`); },
    // 12 nikatatam poornank tak gol
    (r, d) => { if (c3) { let n = ri(r, 123, 987); if (n % 10 === 5) n += 1;
        const ans = Math.round(n / 10) * 10;
        return Q(`संख्या ${n} को निकटतम दहाई तक गोल करने पर कितनी संख्या मिलेगी?`,
          `What number is obtained when ${n} is rounded to the nearest ten?`, ans,
          `${n} निकटतम दहाई तक गोल करने पर ${ans} होता है।`); }
      const w = ri(r, 2, 19); let f = ri(r, 5, 95); if (f === 50) f += 1;
      const x = dc(w * 100 + f), ans = f > 50 ? w + 1 : w;
      return Q(`दशमलव संख्या ${x} को निकटतम पूर्णांक तक गोल करने पर कितनी संख्या मिलेगी?`,
        `What number is obtained when the decimal number ${x} is rounded to the nearest whole number?`, ans,
        `${x} निकटतम पूर्णांक तक गोल करने पर ${ans} होता है।`); },
    // 13 ek dashamlav sthan tak gol
    (r, d) => { if (c3) { let n = ri(r, 123, 987);
        if (Math.floor(n / 10) % 10 === 5) n += 10;
        const ans = Math.round(n / 100) * 100;
        return Q(`संख्या ${n} को निकटतम सैकड़े तक गोल करने पर कितनी संख्या मिलेगी?`,
          `What number is obtained when ${n} is rounded to the nearest hundred?`, ans,
          `${n} निकटतम सैकड़े तक गोल करने पर ${ans} होता है।`); }
      const w = ri(r, 2, 19), t = ri(r, 0, 9); let h = ri(r, 0, 9);
      if (h === 5) h = 6;
      const x = `${w}.${t}${h}`, ansH = w * 100 + t * 10 + (h > 5 ? 10 : 0);
      return Q(`दशमलव संख्या ${x} को एक दशमलव स्थान तक गोल करने पर कितनी संख्या मिलेगी?`,
        `What number is obtained when the decimal number ${x} is rounded to one decimal place?`,
        dc(ansH), `${x} एक दशमलव स्थान तक गोल करने पर ${dc(ansH)} होता है।`); },
    // 14 rupaye ka bhinn dashamlav/paise me
    (r, d) => { const b = pick(r, [2, 4, 5, 10, 20, 25, 50]), a = ri(r, 1, b - 1);
      const h = (a * 100) / b;
      if (c3) return Q(`1 रुपये का ${a}/${b} भाग कितने पैसे के बराबर है?`,
        `How many paise are equal to ${a}/${b} of 1 rupee?`, h,
        `1 रुपये में 100 पैसे होते हैं। 100 का ${a}/${b} भाग ${h} पैसे है।`);
      return Q(`1 रुपये के ${a}/${b} भाग को दशमलव में लिखने पर कितने रुपये होंगे?`,
        `When ${a}/${b} of 1 rupee is written as a decimal, how many rupees will it be?`,
        dc(h), `${a}/${b} = ${dc(h)}। उत्तर ${dc(h)} रुपये है।`); },
    // 15 dashamlav se bhinn
    (r, d) => { const h = pick(r, [25, 40, 60, 75, 80, 125, 150, 175, 225, 250, 375]);
      if (c3) { const p = pick(r, [25, 40, 50, 60, 75, 80]);
        return Q(`${p} पैसे, 1 रुपये का कौन-सा भिन्न है?`,
          `What fraction of 1 rupee is ${p} paise?`, fr(p, 100),
          `${p} पैसे = ${p}/100 रुपये = ${fr(p, 100)} रुपये।`); }
      return Q(`दशमलव संख्या ${dc(h)} को सरलतम भिन्न में बदलने पर कितनी भिन्न मिलेगी?`,
        `What fraction is obtained when the decimal number ${dc(h)} is changed into a fraction in simplest form?`,
        fr(h, 100), `${dc(h)} = ${h}/100 = ${fr(h, 100)}।`); },
    // 16 luppt yog-pad (paisa)
    (r, d) => { const a = amt(r, d), b = amt(r, d);
      return Q(`${fv(a)} ${uHi} + □ ${uHi} = ${fv(a + b)} ${uHi} है, तो □ का मान कितना है?`,
        `If ${fv(a)} ${uEn} + □ ${uEn} = ${fv(a + b)} ${uEn}, what is the value of □?`, fv(b),
        `□ = ${fv(a + b)} − ${fv(a)} = ${fv(b)}।`); },
    // 17 luppt gunankhand
    (r, d) => { const h = ri(r, 125, 875), k = ri(r, 3, 6 + d);
      return Q(`${pv(h)} × □ = ${fmtV(pval(h) * k)} है, तो □ का मान कितना है?`,
        `If ${pv(h)} × □ = ${fmtV(pval(h) * k)}, what is the value of □?`, k,
        `□ = ${fmtV(pval(h) * k)} ÷ ${pv(h)} = ${k}।`); },
    // 18 100 se guna (bindu khisakna)
    (r, d) => { const h = ri(r, 125, 975);
      if (c3) return Q(`संख्या ${pv(h)} को सौ से गुणा करने पर गुणनफल कितना होगा?`,
        `What product is obtained when the number ${pv(h)} is multiplied by one hundred?`,
        fmtV(pval(h) * 100), `${pv(h)} × 100 = ${fmtV(pval(h) * 100)}।`);
      return Q(`दशमलव बिंदु को दो स्थान दाईं ओर खिसकाने पर संख्या ${pv(h)} कितनी हो जाएगी?`,
        `What will the number ${pv(h)} become when the decimal point is shifted two places to the right?`,
        fmtV(pval(h) * 100), `${pv(h)} × 100 = ${fmtV(pval(h) * 100)}।`); },
    // 19 10 se bhaag (bindu khisakna)
    (r, d) => { if (c3) { const w = ri(r, 12, 98), n = w * 10;
        return Q(`संख्या ${n} का दसवाँ भाग कितना है?`,
          `What is one tenth part of the number ${n}?`, w,
          `${n} ÷ 10 = ${w}। दसवाँ भाग ${w} है।`); }
      const t = ri(r, 12, 98) * 10;
      return Q(`दशमलव संख्या ${dc(t)} का दसवाँ भाग कितना है?`,
        `What is one tenth part of the decimal number ${dc(t)}?`,
        dc(t / 10), `${dc(t)} ÷ 10 = ${dc(t / 10)}। दसवाँ भाग ${dc(t / 10)} है।`); },
    // 20 andaza: gol karke yog
    (r, d) => { if (c3) { const a = ri(r, 123, 876), b = ri(r, 123, 876);
        const ans = Math.round(a / 10) * 10 + Math.round(b / 10) * 10;
        return Q(`संख्याओं ${a} और ${b} को निकटतम दहाई तक गोल करके जोड़ने पर अनुमानित योग कितना होगा?`,
          `What is the estimated sum when ${a} and ${b} are rounded to the nearest ten and added?`, ans,
          `${a} लगभग ${Math.round(a / 10) * 10} और ${b} लगभग ${Math.round(b / 10) * 10} है। अनुमानित योग ${ans} है।`); }
      const a = ri(r, 125, 975), b = ri(r, 125, 975);
      const ans = Math.round(a / 100) + Math.round(b / 100);
      return Q(`दशमलव संख्याओं ${dc(a)} और ${dc(b)} को निकटतम पूर्णांक तक गोल करके जोड़ने पर अनुमानित योग कितना होगा?`,
        `What is the estimated sum when the decimal numbers ${dc(a)} and ${dc(b)} are rounded to the nearest whole number and added?`, ans,
        `${dc(a)} लगभग ${Math.round(a / 100)} और ${dc(b)} लगभग ${Math.round(b / 100)} है। अनुमानित योग ${ans} है।`); },
    // 21 galti wala jod (sthan-mulya)
    (r, d) => { const a = ri(r, 2, 9) * 100 + pick(r, [25, 50, 75]);
      const b = ri(r, 1, 9) * 10 + pick(r, [5, 25, 50]);
      const wrong = a + Math.floor(b / 10);
      return Q(`एक विद्यार्थी ने ${fv(a)} ${uHi} + ${fv(b)} ${uHi} का उत्तर ${fv(wrong)} ${uHi} लिखा। सही उत्तर कितने ${uHi} है?`,
        `A student wrote the answer of ${fv(a)} ${uEn} + ${fv(b)} ${uEn} as ${fv(wrong)} ${uEn}. What is the correct answer in ${uEn}?`,
        `${fv(a + b)} ${uHi}`, `${fv(a)} + ${fv(b)} = ${fv(a + b)}। सही उत्तर ${fv(a + b)} ${uHi} है।`); },
    // 22 kharch ke baad shesh (sandarbh)
    (r, d) => { const [nameHi, nameEn] = nm(r);
      const spent = amt(r, d), total = spent + amt(r, d);
      return Q(`${nameHi} के पास ${fv(total)} ${uHi} थे। उसने ${fv(spent)} ${uHi} खर्च कर दिए। अब उसके पास कितने ${uHi} शेष हैं?`,
        `${nameEn} had ${fv(total)} ${uEn}. He spent ${fv(spent)} ${uEn}. How many ${uEn} are left with him now?`,
        `${fv(total - spent)} ${uHi}`,
        `${fv(total)} − ${fv(spent)} = ${fv(total - spent)}। शेष ${fv(total - spent)} ${uHi} हैं।`); },
    // 23 meter se cm
    (r, d) => { if (c3) { const w = ri(r, 2, 9), c = ri(r, 5, 95);
        return Q(`${w} मीटर ${c} सेमी में कुल कितने सेमी होते हैं?`,
          `How many cm are there in all in ${w} metres ${c} cm?`, w * 100 + c,
          `${w} मीटर = ${w * 100} सेमी। कुल ${w * 100} + ${c} = ${w * 100 + c} सेमी हैं।`); }
      const h = ri(r, 125, 975);
      return Q(`${dc(h)} मीटर में कितने सेमी होते हैं?`,
        `How many cm are there in ${dc(h)} metres?`, `${h} सेमी`,
        `${dc(h)} × 100 = ${h}। उत्तर ${h} सेमी है।`); },
    // 24 kg se gram
    (r, d) => { if (c3) { const w = ri(r, 2, 9), g = ri(r, 50, 950);
        return Q(`${w} किग्रा ${g} ग्राम में कुल कितने ग्राम होते हैं?`,
          `How many grams are there in all in ${w} kg ${g} grams?`, w * 1000 + g,
          `${w} किग्रा = ${w * 1000} ग्राम। कुल ${w * 1000} + ${g} = ${w * 1000 + g} ग्राम हैं।`); }
      const h = ri(r, 125, 875);
      return Q(`${dc(h)} किग्रा में कितने ग्राम होते हैं?`,
        `How many grams are there in ${dc(h)} kg?`, `${h * 10} ग्राम`,
        `${dc(h)} × 1000 = ${h * 10}। उत्तर ${h * 10} ग्राम है।`); },
    // 25 litre se ml
    (r, d) => { if (c3) { const w = ri(r, 2, 9), m = ri(r, 50, 950);
        return Q(`${w} लीटर ${m} मिलीलीटर में कुल कितने मिलीलीटर होते हैं?`,
          `How many millilitres are there in all in ${w} litres ${m} millilitres?`,
          w * 1000 + m,
          `${w} लीटर = ${w * 1000} मिलीलीटर। कुल ${w * 1000} + ${m} = ${w * 1000 + m} मिलीलीटर हैं।`); }
      const h = ri(r, 125, 875);
      return Q(`एक बोतल में ${dc(h)} लीटर दूध है। यह दूध कितने मिलीलीटर के बराबर है?`,
        `A bottle contains ${dc(h)} litres of milk. How many millilitres is this milk equal to?`,
        `${h * 10} मिलीलीटर`, `${dc(h)} × 1000 = ${h * 10}। उत्तर ${h * 10} मिलीलीटर है।`); },
    // 26 aayat ka parimap (dashamlav bhuja)
    (r, d) => { const a = ri(r, 25, 89), b = ri(r, 15, 69);
      const x = pv(a * 10), y = pv(b * 10);
      const per = fmtV(2 * (pval(a * 10) + pval(b * 10)));
      return Q(`एक आयत की लंबाई ${x} मीटर और चौड़ाई ${y} मीटर है। आयत का परिमाप कितना है?`,
        `A rectangle is ${x} metres long and ${y} metres wide. What is the perimeter of the rectangle?`,
        `${per} मीटर`, `परिमाप = 2 × (${x} + ${y}) = ${per} मीटर।`); },
    // 27 aayat ka kshetrafal
    (r, d) => { const a = ri(r, 25, 89), b = ri(r, 15, 69);
      const x = pv(a * 10), y = pv(b * 10);
      const area = fmtV(pval(a * 10) * pval(b * 10));
      return Q(`एक आयताकार कागज़ की लंबाई ${x} मीटर और चौड़ाई ${y} मीटर है। कागज़ का क्षेत्रफल कितना है?`,
        `A rectangular paper is ${x} metres long and ${y} metres wide. What is the area of the paper?`,
        `${area} वर्ग मीटर`, `क्षेत्रफल = ${x} × ${y} = ${area} वर्ग मीटर।`); },
    // 28 teen mulyon ka ausat
    (r, d) => { const avg = ri(r, 275, 475 + 250 * d), off = ri(r, 25, 150);
      const a = avg + off, b = avg - off, c = avg;
      return Q(`तीन वस्तुओं के मूल्य ${fv(a)} ${uHi}, ${fv(b)} ${uHi} और ${fv(c)} ${uHi} हैं। उनका औसत मूल्य कितना है?`,
        `The prices of three articles are ${fv(a)} ${uEn}, ${fv(b)} ${uEn} and ${fv(c)} ${uEn}. What is their average price?`,
        `${fv(avg)} ${uHi}`,
        `कुल मूल्य ${fv(a + b + c)} ${uHi} है। औसत = ${fv(a + b + c)} ÷ 3 = ${fv(avg)} ${uHi}।`); },
    // 29 prati kg mulya
    (r, d) => { const per = amt(r, d), n = ri(r, 3, 6 + d), total = per * n;
      return Q(`${n} किग्रा चीनी का मूल्य ${fv(total)} ${uHi} है। 1 किग्रा चीनी का मूल्य कितना है?`,
        `The price of ${n} kg of sugar is ${fv(total)} ${uEn}. What is the price of 1 kg of sugar?`,
        `${fv(per)} ${uHi}`, `${fv(total)} ÷ ${n} = ${fv(per)}। 1 किग्रा का मूल्य ${fv(per)} ${uHi} है।`); },
    // 30 kai vastuon ka kul mulya
    (r, d) => { const each = amt(r, d), n = ri(r, 4, 9 + d);
      return Q(`एक कॉपी का मूल्य ${fv(each)} ${uHi} है। ऐसी ${n} कॉपियों का कुल मूल्य कितना होगा?`,
        `One notebook costs ${fv(each)} ${uEn}. What will be the total cost of ${n} such notebooks?`,
        `${fv(each * n)} ${uHi}`,
        `${fv(each)} × ${n} = ${fv(each * n)}। कुल मूल्य ${fv(each * n)} ${uHi} होगा।`); },
    // 31 kaatne ke baad shesh lambai
    (r, d) => { const unitHi = c3 ? "सेमी" : "मीटर", unitEn = c3 ? "cm" : "metres";
      const cut = ri(r, 125, 475), total = cut + ri(r, 125, 575);
      return Q(`${fv(total)} ${unitHi} लंबी रस्सी में से ${fv(cut)} ${unitHi} का टुकड़ा काट लिया गया। शेष रस्सी कितनी लंबी है?`,
        `A piece of ${fv(cut)} ${unitEn} was cut from a rope ${fv(total)} ${unitEn} long. How long is the remaining rope?`,
        `${fv(total - cut)} ${unitHi}`,
        `${fv(total)} − ${fv(cut)} = ${fv(total - cut)}। शेष रस्सी ${fv(total - cut)} ${unitHi} है।`); },
    // 32 teen raashiyon ka yog
    (r, d) => { const a = amt(r, d), b = amt(r, d), c = amt(r, d);
      return Q(`तीन थैलियों में क्रमशः ${fv(a)} ${uHi}, ${fv(b)} ${uHi} और ${fv(c)} ${uHi} हैं। तीनों थैलियों में कुल कितने ${uHi} हैं?`,
        `Three bags contain ${fv(a)} ${uEn}, ${fv(b)} ${uEn} and ${fv(c)} ${uEn} respectively. How many ${uEn} are there in all in the three bags?`,
        `${fv(a + b + c)} ${uHi}`,
        `${fv(a)} + ${fv(b)} + ${fv(c)} = ${fv(a + b + c)}। कुल ${fv(a + b + c)} ${uHi} हैं।`); },
    // 33 kitna adhik (tulna-antar)
    (r, d) => { const unitHi = c3 ? "सेमी" : "मीटर", unitEn = c3 ? "cm" : "metres";
      const b = ri(r, 125, 575), a = b + ri(r, 25, 375);
      return Q(`एक छड़ ${fv(a)} ${unitHi} लंबी है और दूसरी छड़ ${fv(b)} ${unitHi} लंबी है। पहली छड़ दूसरी से कितनी अधिक लंबी है?`,
        `One rod is ${fv(a)} ${unitEn} long and another rod is ${fv(b)} ${unitEn} long. By how much is the first rod longer than the second?`,
        `${fv(a - b)} ${unitHi}`,
        `${fv(a)} − ${fv(b)} = ${fv(a - b)}। पहली छड़ ${fv(a - b)} ${unitHi} अधिक लंबी है।`); },
    // 34 beech wali sankhya ka luppt ank
    (r, d) => { if (c3) { const a = ri(r, 2, 8), t = ri(r, 2, 8), c = ri(r, 1, 9);
        const lo = a * 100 + (t - 1) * 10 + 9, hi = a * 100 + (t + 1) * 10 + 1;
        return Q(`संख्या ${a}□${c} , ${lo} से बड़ी और ${hi} से छोटी है। □ का अंक कितना है?`,
          `The number ${a}□${c} is greater than ${lo} and smaller than ${hi}. What is the digit at □?`, t,
          `बीच की संख्या ${a}${t}${c} है, इसलिए □ का अंक ${t} है।`); }
      const w = ri(r, 2, 9), t = ri(r, 2, 8), h = ri(r, 1, 9);
      const lo = dc(w * 100 + (t - 1) * 10 + 9), hi = dc(w * 100 + (t + 1) * 10 + 1);
      return Q(`दशमलव संख्या ${w}.□${h} , ${lo} से बड़ी और ${hi} से छोटी है। □ का अंक कितना है?`,
        `The decimal number ${w}.□${h} is greater than ${lo} and smaller than ${hi}. What is the digit at □?`, t,
        `बीच की संख्या ${w}.${t}${h} है, इसलिए □ का अंक ${t} है।`); },
    // 35 poorn bhaag aur dashamlav bhaag (do hissa)
    (r, d) => { if (c3) { const a = ri(r, 2, 9), b = ri(r, 0, 9), c = ri(r, 1, 9);
        const n = a * 100 + b * 10 + c;
        return Q(`संख्या ${n} का सैकड़ा अंक और इकाई अंक बताइए।`,
          `Find the hundreds digit and the ones digit of the number ${n}.`,
          `${a}, ${c}`, `सैकड़ा अंक ${a} और इकाई अंक ${c} है।`); }
      const w = ri(r, 2, 19), f = ri(r, 15, 95);
      return Q(`दशमलव संख्या ${dc(w * 100 + f)} का पूर्ण भाग और दशमलव भाग बताइए।`,
        `Find the whole part and the decimal part of the decimal number ${dc(w * 100 + f)}.`,
        `${w}, ${dc(f)}`, `पूर्ण भाग ${w} और दशमलव भाग ${dc(f)} है।`); },
    // 36 do sankhyaon ke beech ki sankhya (madhy)
    (r, d) => { if (c3) { const a = ri(r, 12, 60) * 2, b = a + ri(r, 2, 20) * 2;
        return Q(`संख्या रेखा पर ${a} और ${b} के ठीक बीच में कौन-सी संख्या है?`,
          `Which number lies exactly midway between ${a} and ${b} on the number line?`,
          (a + b) / 2, `(${a} + ${b}) ÷ 2 = ${(a + b) / 2}। बीच की संख्या ${(a + b) / 2} है।`); }
      const a = ri(r, 125, 575), b = a + ri(r, 50, 400);
      const mid = (a + b) % 2 === 0 ? (a + b) / 2 : (a + b + 1) / 2;
      const bb = (a + b) % 2 === 0 ? b : b + 1;
      return Q(`संख्या रेखा पर ${dc(a)} और ${dc(bb)} के ठीक बीच में कौन-सी दशमलव संख्या है?`,
        `Which decimal number lies exactly midway between ${dc(a)} and ${dc(bb)} on the number line?`,
        dc(mid), `(${dc(a)} + ${dc(bb)}) ÷ 2 = ${dc(mid)}। बीच की संख्या ${dc(mid)} है।`); },
    // 37 ankon se sabse chhoti dashamlav sankhya
    (r, d) => { const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9], ds: number[] = [];
      while (ds.length < 3) ds.push(pool.splice(ri(r, 0, pool.length - 1), 1)[0]);
      const s = [...ds].sort((x, y) => x - y);
      if (c3) return Q(`अंकों ${ds.join(", ")} से बनने वाली सबसे छोटी तीन अंकों वाली संख्या कितनी है?`,
        `What is the smallest three-digit number that can be formed from the digits ${ds.join(", ")}?`,
        s[0] * 100 + s[1] * 10 + s[2],
        `अंकों को बढ़ते क्रम में रखने से सबसे छोटी संख्या ${s[0] * 100 + s[1] * 10 + s[2]} बनती है।`);
      return Q(`अंकों ${ds.join(", ")} से बनने वाली सबसे छोटी दशमलव संख्या (दो दशमलव स्थान तक) कितनी है?`,
        `What is the smallest decimal number (up to two decimal places) that can be formed from the digits ${ds.join(", ")}?`,
        dc(s[0] * 100 + s[1] * 10 + s[2]),
        `सबसे छोटा अंक पूर्ण भाग में रखने से संख्या ${dc(s[0] * 100 + s[1] * 10 + s[2])} बनती है।`); },
    // 38 ankon se sabse badi dashamlav sankhya
    (r, d) => { const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9], ds: number[] = [];
      while (ds.length < 3) ds.push(pool.splice(ri(r, 0, pool.length - 1), 1)[0]);
      const s = [...ds].sort((x, y) => y - x);
      if (c3) return Q(`अंकों ${ds.join(", ")} से बनने वाली सबसे बड़ी तीन अंकों वाली संख्या कितनी है?`,
        `What is the largest three-digit number that can be formed from the digits ${ds.join(", ")}?`,
        s[0] * 100 + s[1] * 10 + s[2],
        `अंकों को घटते क्रम में रखने से सबसे बड़ी संख्या ${s[0] * 100 + s[1] * 10 + s[2]} बनती है।`);
      return Q(`अंकों ${ds.join(", ")} से बनने वाली सबसे बड़ी दशमलव संख्या (दो दशमलव स्थान तक) कितनी है?`,
        `What is the largest decimal number (up to two decimal places) that can be formed from the digits ${ds.join(", ")}?`,
        dc(s[0] * 100 + s[1] * 10 + s[2]),
        `सबसे बड़ा अंक पूर्ण भाग में रखने से संख्या ${dc(s[0] * 100 + s[1] * 10 + s[2])} बनती है।`); },
    // 39 0.1 se guna / Class 3: 10 se bhaag
    (r, d) => { if (c3) { const w = ri(r, 12, 98), n = w * 10;
        return Q(`${n} को 10 बराबर भागों में बाँटने पर एक भाग कितना होगा?`,
          `When ${n} is divided into 10 equal parts, how much is one part?`, w,
          `${n} ÷ 10 = ${w}। एक भाग ${w} है।`); }
      const t = ri(r, 12, 98) * 10;
      return Q(`दशमलव संख्या ${dc(t)} का 0.1 गुना कितना होगा?`,
        `What is 0.1 times the decimal number ${dc(t)}?`,
        dc(t / 10), `${dc(t)} × 0.1 = ${dc(t / 10)}।`); },
    // 40 0.1 se bhaag / Class 3: 10 se guna
    (r, d) => { if (c3) { const n = ri(r, 12, 98);
        return Q(`संख्या ${n} का दस गुना कितना होगा?`,
          `What is ten times the number ${n}?`, n * 10,
          `${n} × 10 = ${n * 10}।`); }
      const t = ri(r, 12, 98);
      return Q(`किस संख्या का 0.1 गुना ${dc(t * 10)} है?`,
        `0.1 times which number is ${dc(t * 10)}?`, t,
        `${dc(t * 10)} ÷ 0.1 = ${t}। वह संख्या ${t} है।`); },
    // 41 dashamlav raashi ka bhinn bhaag
    (r, d) => { const b = pick(r, [2, 4, 5, 8]), a = ri(r, 1, b - 1);
      const k = ri(r, 25, 75), total = b * k, part = a * k;
      const unitHi = c3 ? "ग्राम" : "किग्रा", unitEn = c3 ? "grams" : "kg";
      return Q(`एक थैली में ${fv(total)} ${unitHi} आटा है। उसका ${a}/${b} भाग इस्तेमाल किया गया। कितना आटा इस्तेमाल हुआ?`,
        `A bag contains ${fv(total)} ${unitEn} of flour. ${a}/${b} of it was used. How much flour was used?`,
        `${fv(part)} ${unitHi}`,
        `${fv(total)} का ${a}/${b} भाग = ${fv(part)} ${unitHi}।`); },
    // 42 1 se antar
    (r, d) => { if (c3) { const n = ri(r, 15, 95);
        return Q(`100 में से ${n} घटाने पर कितना शेष रहेगा?`,
          `What remains when ${n} is subtracted from 100?`, 100 - n,
          `100 − ${n} = ${100 - n}।`); }
      const f = ri(r, 15, 95);
      return Q(`1 में से ${dc(f)} घटाने पर कितना शेष रहेगा?`,
        `What remains when ${dc(f)} is subtracted from 1?`, dc(100 - f),
        `1 − ${dc(f)} = ${dc(100 - f)}।`); },
    // 43 do-charan: kamaya phir kharch
    (r, d) => { const [nameHi, nameEn] = nm(r);
      const start = amt(r, d), earn = amt(r, d);
      const spend = ri(r, 125, start + earn - 125);
      const final = start + earn - spend;
      return Q(`${nameHi} के पास ${fv(start)} ${uHi} थे। उसने ${fv(earn)} ${uHi} और कमाए, फिर ${fv(spend)} ${uHi} खर्च कर दिए। अब उसके पास कितने ${uHi} हैं?`,
        `${nameEn} had ${fv(start)} ${uEn}. He earned ${fv(earn)} ${uEn} more, then spent ${fv(spend)} ${uEn}. How many ${uEn} does he have now?`,
        `${fv(final)} ${uHi}`,
        `${fv(start)} + ${fv(earn)} = ${fv(start + earn)}। ${fv(start + earn)} − ${fv(spend)} = ${fv(final)}। अब ${fv(final)} ${uHi} हैं।`); },
    // 44 luppt ghataane wala pad
    (r, d) => { const c = amt(r, d), b = amt(r, d), a = b + c;
      return Q(`${fv(a)} ${uHi} − □ ${uHi} = ${fv(c)} ${uHi} है, तो □ का मान कितना है?`,
        `If ${fv(a)} ${uEn} − □ ${uEn} = ${fv(c)} ${uEn}, what is the value of □?`, fv(b),
        `□ = ${fv(a)} − ${fv(c)} = ${fv(b)}।`); },
  ];

  // ---------- rational: parimey sankhya (rinatmak sirf Class 6+) ----------
  const rdens = c3 ? [2, 3, 4, 6, 8]
    : cls <= 5 ? [2, 3, 4, 5, 6, 7, 8]
    : [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const rp = (r: R): [number, number] => {
    const b = pick(r, rdens);
    return [sg(r) * ri(r, 1, b - 1), b];
  };
  const CP: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4],
    [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 7], [5, 8], [7, 9], [5, 12]];
  const cp = (r: R): [number, number] =>
    pick(r, CP.filter(([, b]) => b <= (c3 ? 8 : 12)));
  // Rinatmak bhinn bracket me: hisaab ki barabari sahi jaanchi jaye.
  const B = (a: number, b: number) => (a < 0 ? `(${rf(a, b)})` : rf(a, b));
  const BE = (a: number, b: number) => (a < 0 ? `(${fr(a, b)})` : fr(a, b));
  const RA: TestTemplate[] = [
    // 1 jod (chihn sahit)
    (r, d) => { const [a, b] = rp(r); let [c, e] = rp(r); if (e === b) e = b + 1;
      const ans = fr(a * e + c * b, b * e);
      return Q(`परिमेय संख्याओं ${B(a, b)} और ${B(c, e)} का योग कितना है?`,
        `What is the sum of the rational numbers ${BE(a, b)} and ${BE(c, e)}?`, ans,
        `${B(a, b)} + ${B(c, e)} = ${rf(a * e + c * b, b * e)}।`); },
    // 2 ghataav
    (r, d) => { let [a, b] = rp(r), [c, e] = rp(r);
      if (!neg && a * e < c * b) { const t = [a, b]; a = c; b = e; c = t[0]; e = t[1]; }
      const ans = fr(a * e - c * b, b * e);
      return Q(`परिमेय संख्या ${B(a, b)} में से ${B(c, e)} घटाने पर कितना शेष रहेगा?`,
        `What remains when ${BE(c, e)} is subtracted from the rational number ${BE(a, b)}?`, ans,
        `${B(a, b)} − ${B(c, e)} = ${rf(a * e - c * b, b * e)}।`); },
    // 3 guna
    (r, d) => { const [a, b] = rp(r), [c, e] = rp(r);
      return Q(`परिमेय संख्याओं ${B(a, b)} और ${B(c, e)} का गुणनफल कितना है?`,
        `What is the product of the rational numbers ${BE(a, b)} and ${BE(c, e)}?`,
        fr(a * c, b * e), `${B(a, b)} × ${B(c, e)} = ${rf(a * c, b * e)}।`); },
    // 4 bhaag
    (r, d) => { const [a, b] = rp(r), [c, e] = rp(r);
      return Q(`परिमेय संख्या ${B(a, b)} को ${B(c, e)} से भाग देने पर भागफल कितना आएगा?`,
        `What quotient is obtained when the rational number ${BE(a, b)} is divided by ${BE(c, e)}?`,
        fr(a * e, b * c), `(${rf(a, b)}) ÷ (${rf(c, e)}) = ${rf(a * e, b * c)}।`); },
    // 5 vyutkram
    (r, d) => { const [a, b] = cp(r); const s = sg(r);
      return Q(`परिमेय संख्या ${rf(s * a, b)} का व्युत्क्रम कितना है?`,
        `What is the reciprocal of the rational number ${fr(s * a, b)}?`,
        fr(s * b, a), `अंश और हर बदलने से व्युत्क्रम ${rf(s * b, a)} मिलता है।`); },
    // 6 yojya pratilom / chhoti class: 1 ka poorak
    (r, d) => { const [a, b] = cp(r);
      if (!neg) return Q(`परिमेय संख्या ${a}/${b} में कितना जोड़ने पर योग 1 हो जाएगा?`,
        `What should be added to the rational number ${a}/${b} so that the sum becomes 1?`,
        fr(b - a, b), `${a}/${b} + ${fr(b - a, b)} = 1। जोड़ने वाली संख्या ${fr(b - a, b)} है।`);
      const s = sg(r);
      return Q(`परिमेय संख्या ${rf(s * a, b)} का योज्य प्रतिलोम कितना है?`,
        `What is the additive inverse of the rational number ${fr(s * a, b)}?`,
        fr(-s * a, b), `योज्य प्रतिलोम ${rf(-s * a, b)} है, क्योंकि दोनों का योग शून्य होता है।`); },
    // 7 shunya se doori
    (r, d) => { const [a, b] = cp(r); const s = neg ? -1 : 1;
      return Q(`संख्या रेखा पर परिमेय संख्या ${rf(s * a, b)} की शून्य से दूरी कितनी है?`,
        `What is the distance of the rational number ${fr(s * a, b)} from zero on the number line?`,
        fr(a, b), `शून्य से दूरी हमेशा धनात्मक होती है। दूरी ${fr(a, b)} है।`); },
    // 8 manak roop ka ansh
    (r, d) => { const [p, q] = cp(r);
      if (!neg) { const k = ri(r, 2, 5);
        return Q(`परिमेय संख्या ${p * k}/${q * k} को मानक रूप में लिखने पर अंश कितना होगा?`,
          `When the rational number ${p * k}/${q * k} is written in standard form, what will the numerator be?`, p,
          `मानक रूप ${p}/${q} है। अंश ${p} है।`); }
      return Q(`परिमेय संख्या ${p}/−${q} को मानक रूप में लिखने पर अंश कितना होगा?`,
        `When the rational number ${p}/-${q} is written in standard form, what will the numerator be?`, -p,
        `मानक रूप ${rf(-p, q)} है। अंश ${hn(-p)} है।`); },
    // 9 barabar roop: luppt ansh
    (r, d) => { const [a, b] = cp(r); const s = sg(r), k = ri(r, 2, 4 + d);
      return Q(`${rf(s * a, b)} = □/${b * k} है, तो □ का मान कितना है?`,
        `If ${fr(s * a, b)} = □/${b * k}, what is the value of □?`, s * a * k,
        `हर ${k} गुना हुआ है, इसलिए अंश भी ${k} गुना होगा। □ = ${hn(s * a * k)}।`); },
    // 10 badi parimey sankhya (tulna)
    (r, d) => { let [a, b] = rp(r), [c, e] = rp(r);
      if (a * e === c * b) a += 1;
      const big: [number, number] = a * e > c * b ? [a, b] : [c, e];
      return Q(`परिमेय संख्याओं ${B(a, b)} और ${B(c, e)} में से बड़ी संख्या कौन-सी है?`,
        `Which is the larger of the rational numbers ${BE(a, b)} and ${BE(c, e)}?`,
        fr(big[0], big[1]),
        `संख्या रेखा पर दाईं ओर वाली संख्या बड़ी होती है। बड़ी संख्या ${rf(big[0], big[1])} है।`); },
    // 11 aarohi kram
    (r, d) => { const sets: [number, number][][] = [
        [[1, 4], [1, 2], [3, 4]], [[1, 3], [1, 2], [2, 3]],
        [[2, 5], [3, 5], [4, 5]], [[1, 6], [1, 3], [5, 6]]];
      const base = sets[ri(r, 0, sets.length - 1)];
      const list: [number, number][] = base.map(([a, b], i) =>
        [neg && i === 0 ? -a : a, b]);
      const shuffled = [list[1], list[2], list[0]];
      return Q(`परिमेय संख्याओं ${shuffled.map(([a, b]) => B(a, b)).join(", ")} को आरोही क्रम में लिखिए।`,
        `Write the rational numbers ${shuffled.map(([a, b]) => BE(a, b)).join(", ")} in ascending order.`,
        list.map(([a, b]) => fr(a, b)).join(", "),
        `आरोही क्रम ${list.map(([a, b]) => rf(a, b)).join(", ")} है।`); },
    // 12 do parimey sankhyaon ke beech doori
    (r, d) => { const [a, b] = cp(r), [c, e] = cp(r);
      const x: [number, number] = [neg ? -a : a, b];
      const y: [number, number] = [c + e, e]; // 1 se badi
      const ans = fr(y[0] * x[1] - x[0] * y[1], x[1] * y[1]);
      return Q(`संख्या रेखा पर परिमेय संख्याओं ${B(x[0], x[1])} और ${B(y[0], y[1])} के बीच की दूरी कितनी है?`,
        `What is the distance between the rational numbers ${BE(x[0], x[1])} and ${BE(y[0], y[1])} on the number line?`,
        ans, `दूरी = ${rf(y[0], y[1])} − ${B(x[0], x[1])} = ${rf(y[0] * x[1] - x[0] * y[1], x[1] * y[1])}।`); },
    // 13 do ka ausat
    (r, d) => { const [a, b] = rp(r), [c, e] = rp(r);
      return Q(`परिमेय संख्याओं ${B(a, b)} और ${B(c, e)} का औसत कितना है?`,
        `What is the average of the rational numbers ${BE(a, b)} and ${BE(c, e)}?`,
        fr(a * e + c * b, 2 * b * e),
        `योग ${rf(a * e + c * b, b * e)} है। औसत ${rf(a * e + c * b, 2 * b * e)} है।`); },
    // 14 luppt yog-pad
    (r, d) => { const [a, b] = rp(r), [c, e] = rp(r);
      const s = fr(a * e + c * b, b * e);
      return Q(`${B(a, b)} + □ = ${s.replace("-", "−")} है, तो □ कितना है?`,
        `If ${BE(a, b)} + □ = ${s}, what is □?`, fr(c, e),
        `□ = ${B(a * e + c * b, b * e)} − ${B(a, b)} = ${rf(c, e)}।`); },
    // 15 luppt gunankhand
    (r, d) => { const [a, b] = rp(r), [c, e] = rp(r);
      return Q(`${B(a, b)} × □ = ${rf(a * c, b * e)} है, तो □ कितना है?`,
        `If ${BE(a, b)} × □ = ${fr(a * c, b * e)}, what is □?`, fr(c, e),
        `□ = (${rf(a * c, b * e)}) ÷ (${rf(a, b)}) = ${rf(c, e)}।`); },
    // 16 varg
    (r, d) => { const [a, b] = cp(r); const s = sg(r);
      return Q(`परिमेय संख्या ${rf(s * a, b)} का वर्ग कितना है?`,
        `What is the square of the rational number ${fr(s * a, b)}?`,
        fr(a * a, b * b),
        `(${rf(s * a, b)}) × (${rf(s * a, b)}) = ${fr(a * a, b * b)}।`); },
    // 17 ghan
    (r, d) => { const [a, b] = pick(r, [[1, 2], [2, 3], [3, 4], [1, 3], [2, 5]] as [number, number][]);
      const s = sg(r);
      return Q(`परिमेय संख्या ${rf(s * a, b)} का घन कितना है?`,
        `What is the cube of the rational number ${fr(s * a, b)}?`,
        fr(s * a ** 3, b ** 3),
        `(${rf(s * a, b)}) × (${rf(s * a, b)}) × (${rf(s * a, b)}) = ${rf(s * a ** 3, b ** 3)}।`); },
    // 18 bantna niyam wala hisaab
    (r, d) => { const [a, b] = rp(r), [c, e] = cp(r), [f, g] = cp(r);
      const innerN = c * g + f * e, innerD = e * g;
      return Q(`${B(a, b)} × (${c}/${e} + ${f}/${g}) का मान कितना है?`,
        `What is the value of ${BE(a, b)} × (${c}/${e} + ${f}/${g})?`,
        fr(a * innerN, b * innerD),
        `कोष्ठक का मान ${fr(innerN, innerD)} है। ${B(a, b)} × ${fr(innerN, innerD)} = ${rf(a * innerN, b * innerD)}।`); },
    // 19 galti wala chihn / har jod diya
    (r, d) => { const [a, b] = cp(r), [c, e] = cp(r);
      if (!neg) return Q(`एक विद्यार्थी ने ${a}/${b} × ${c}/${e} का उत्तर ${a * c}/${b + e} लिखा। सही उत्तर कितना है?`,
        `A student wrote the answer of ${a}/${b} × ${c}/${e} as ${a * c}/${b + e}. What is the correct answer?`,
        fr(a * c, b * e), `${a}/${b} × ${c}/${e} = ${fr(a * c, b * e)}।`);
      return Q(`एक विद्यार्थी ने (${rf(-a, b)}) × ${c}/${e} का उत्तर ${fr(a * c, b * e)} लिखा। सही उत्तर कितना है?`,
        `A student wrote the answer of (${fr(-a, b)}) × ${c}/${e} as ${fr(a * c, b * e)}. What is the correct answer?`,
        fr(-a * c, b * e),
        `(${rf(-a, b)}) × ${c}/${e} = ${rf(-a * c, b * e)}। चिह्न ऋणात्मक आएगा।`); },
    // 20 kitna adhik
    (r, d) => { const [a, b] = cp(r), [c, e] = cp(r);
      const x: [number, number] = [a + b, b];
      const y: [number, number] = [neg ? -c : c, e];
      return Q(`परिमेय संख्या ${rf(x[0], x[1])} , ${B(y[0], y[1])} से कितनी अधिक है?`,
        `By how much is the rational number ${fr(x[0], x[1])} greater than ${BE(y[0], y[1])}?`,
        fr(x[0] * y[1] - y[0] * x[1], x[1] * y[1]),
        `${rf(x[0], x[1])} − ${B(y[0], y[1])} = ${rf(x[0] * y[1] - y[0] * x[1], x[1] * y[1])}।`); },
    // 21 teen ka yog (samaan har)
    (r, d) => { const D = c3 ? 8 : 12;
      const ns = [ri(r, 1, 7), ri(r, 1, 7), ri(r, 1, 7)]
        .map((n) => (neg && r() < 0.5 ? -n : n));
      const sum = ns[0] + ns[1] + ns[2];
      return Q(`तीन परिमेय संख्याओं ${ns.map((n) => B(n, D)).join(", ")} का कुल योग कितना है?`,
        `What is the total sum of the three rational numbers ${ns.map((n) => BE(n, D)).join(", ")}?`,
        fr(sum, D),
        `${ns.map((n) => B(n, D)).join(" + ")} = ${rf(sum, D)}।`); },
    // 22 beech wali parimey sankhya ka ansh
    (r, d) => { const D = pick(r, [8, 9, 10, 12].filter((x) => !c3 || x <= 8));
      const x = neg ? ri(r, -D + 2, D - 2) : ri(r, 2, D - 2);
      const k = ri(r, 2, 3);
      return Q(`परिमेय संख्या □/${D} , ${rf(x - 1, D)} से बड़ी और ${rf((x + 1) * k, D * k)} से छोटी है। □ का मान कितना है?`,
        `The rational number □/${D} is greater than ${fr(x - 1, D)} and smaller than ${fr((x + 1) * k, D * k)}. What is the value of □?`, x,
        `ऊपरी सीमा ${rf(x + 1, D)} है। बीच की संख्या ${rf(x, D)} है, इसलिए □ = ${hn(x)}।`); },
    // 23 dashamlav se parimey ansh / Class 3: raashi ka bhaag
    (r, d) => { if (c3) { const [a, b] = cp(r), k = ri(r, 3, 8), total = b * k;
        return Q(`${total} का ${a}/${b} भाग कितना है?`,
          `What is ${a}/${b} of ${total}?`, a * k,
          `${total} का ${a}/${b} भाग = ${a * k}।`); }
      const h = pick(r, [25, 40, 60, 75, 80, 125, 150, 175, 225, 375]);
      const g = gcd(h, 100);
      return Q(`दशमलव संख्या ${dc(h)} को परिमेय संख्या p/q के मानक रूप में लिखने पर p का मान कितना होगा?`,
        `When the decimal number ${dc(h)} is written as a rational number p/q in standard form, what will be the value of p?`,
        h / g, `${dc(h)} = ${fr(h, 100)}। इसलिए p = ${h / g}।`); },
    // 24 saraltam roop
    (r, d) => { const [a, b] = cp(r); const s = sg(r), k = ri(r, 2, 5);
      return Q(`परिमेय संख्या ${B(s * a * k, b * k)} को सरलतम रूप में लिखने पर कौन-सी संख्या मिलेगी?`,
        `Which number is obtained when the rational number ${BE(s * a * k, b * k)} is written in simplest form?`,
        fr(s * a, b), `सरलतम रूप ${rf(s * a, b)} है।`); },
    // 25 vyutkram se guna karke jod (do-charan)
    (r, d) => { const [a, b] = cp(r); const s = sg(r);
      const [c, e] = cp(r);
      return Q(`परिमेय संख्या ${rf(s * a, b)} को उसके व्युत्क्रम से गुणा करके उसमें ${c}/${e} जोड़ने पर मान कितना होगा?`,
        `What value is obtained when the rational number ${fr(s * a, b)} is multiplied by its reciprocal and ${c}/${e} is added to the result?`,
        fr(e + c, e),
        `व्युत्क्रम से गुणा करने पर 1 मिलता है। 1 + ${c}/${e} = ${fr(e + c, e)}।`); },
    // 26 yog karke guna (do-charan)
    (r, d) => { const [a, b] = cp(r), [c, e] = cp(r), [f, g] = rp(r);
      const innerN = a * e + c * b, innerD = b * e;
      return Q(`(${a}/${b} + ${c}/${e}) × ${B(f, g)} का मान कितना है?`,
        `What is the value of (${a}/${b} + ${c}/${e}) × ${BE(f, g)}?`,
        fr(innerN * f, innerD * g),
        `कोष्ठक का मान ${fr(innerN, innerD)} है। ${fr(innerN, innerD)} × ${B(f, g)} = ${rf(innerN * f, innerD * g)}।`); },
    // 27 khaata shesh (sandarbh)
    (r, d) => { const [nameHi, nameEn] = nm(r);
      if (!neg) { const start = ri(r, 300, 900), spend = ri(r, 100, start - 100);
        return Q(`${nameHi} के खाते में ${start} रुपये हैं। उसने ${spend} रुपये निकाले। खाते में कितने रुपये शेष रहे?`,
          `${nameEn} has ${start} rupees in his account. He withdrew ${spend} rupees. How many rupees are left in the account?`,
          start - spend, `${start} − ${spend} = ${start - spend}। शेष ${start - spend} रुपये हैं।`); }
      const debt = ri(r, 150, 600), deposit = debt + ri(r, 100, 500);
      return Q(`${nameHi} के खाते का शेष ${hn(-debt)} रुपये है। उसने खाते में ${deposit} रुपये जमा किए। अब खाते का शेष कितना है?`,
        `The balance in ${nameEn}'s account is ${-debt} rupees. He deposited ${deposit} rupees in the account. What is the balance now?`,
        deposit - debt, `(${hn(-debt)}) + ${deposit} = ${deposit - debt}। शेष ${deposit - debt} रुपये है।`); },
    // 28 paani ka star (do-charan sandarbh)
    (r, d) => { const [a, b] = cp(r), [c, e] = cp(r);
      const fall = ri(r, 1, Math.max(1, Math.floor((a * e + c * b) / (b * e) * e) - 1));
      const startN = a * e + c * b, den = b * e;
      const finalN = startN - fall * b;
      return Q(`एक टंकी में पानी का स्तर ${a}/${b} मीटर था। वर्षा से स्तर ${c}/${e} मीटर बढ़ गया, फिर उपयोग से स्तर ${fall}/${e} मीटर घट गया। अब पानी का स्तर कितना है?`,
        `The water level in a tank was ${a}/${b} metre. Rain raised the level by ${c}/${e} metre, then use lowered it by ${fall}/${e} metre. What is the water level now?`,
        `${fr(finalN, den)} मीटर`,
        `${a}/${b} + ${c}/${e} = ${fr(startN, den)}। ${fr(startN, den)} − ${fall}/${e} = ${fr(finalN, den)}। स्तर ${fr(finalN, den)} मीटर है।`); },
    // 29 luppt bhaajya
    (r, d) => { const [a, b] = rp(r), k = ri(r, 2, 5 + d) * sg(r);
      return Q(`किस परिमेय संख्या को ${B(a, b)} से भाग देने पर भागफल ${hn(k)} आएगा?`,
        `Which rational number divided by ${BE(a, b)} gives the quotient ${k}?`, fr(k * a, b),
        `□ = ${k < 0 ? `(${hn(k)})` : k} × ${B(a, b)} = ${rf(k * a, b)}।`); },
    // 30 p + q ka maan
    (r, d) => { const [p, q] = cp(r); const s = sg(r);
      return Q(`परिमेय संख्या ${rf(s * p, q)} को p/q के मानक रूप में लिखने पर p + q का मान कितना होगा?`,
        `When the rational number ${fr(s * p, q)} is written as p/q in standard form, what will be the value of p + q?`,
        s * p + q, `p = ${hn(s * p)} और q = ${q} है। p + q = ${hn(s * p + q)}।`); },
    // 31 diye har par badi sankhya ka sabse chhota ansh
    (r, d) => { const [a, b] = rp(r), D = pick(r, [8, 9, 10, 12, 15].filter((x) => !c3 || x <= 8));
      const x = Math.floor((a * D) / b) + 1;
      return Q(`हर ${D} वाली सबसे छोटी परिमेय संख्या, जो ${B(a, b)} से बड़ी हो, उसका अंश कितना है?`,
        `What is the numerator of the smallest rational number with denominator ${D} that is greater than ${BE(a, b)}?`, x,
        `${B(a, b)} से बड़ी, हर ${D} वाली सबसे छोटी संख्या ${rf(x, D)} है। अंश ${hn(x)} है।`); },
    // 32 diye har wali sankhyaon ki ginati beech me
    (r, d) => { const D = pick(r, [8, 9, 10, 12].filter((x) => !c3 || x <= 8));
      const x = neg ? ri(r, -D, 0) : ri(r, 1, D - 4);
      const k = ri(r, 3, 6);
      return Q(`${rf(x, D)} और ${rf(x + k, D)} के बीच हर ${D} वाली परिमेय संख्याएँ कुल कितनी हैं?`,
        `How many rational numbers with denominator ${D} lie between ${fr(x, D)} and ${fr(x + k, D)}?`,
        k - 1, `बीच के अंश ${hn(x + 1)} से ${hn(x + k - 1)} तक हैं। कुल ${k - 1} संख्याएँ हैं।`); },
    // 33 yog ka vyutkram
    (r, d) => { const [a, b] = cp(r), [c, e] = cp(r);
      const sN = a * e + c * b, sD = b * e;
      return Q(`परिमेय संख्याओं ${a}/${b} और ${c}/${e} के योग का व्युत्क्रम कितना है?`,
        `What is the reciprocal of the sum of the rational numbers ${a}/${b} and ${c}/${e}?`,
        fr(sD, sN), `योग ${fr(sN, sD)} है। उसका व्युत्क्रम ${fr(sD, sN)} है।`); },
    // 34 vyutkramon ka yog
    (r, d) => { const pairs: [[number, number], [number, number]][] = neg
        ? [[[2, 3], [-1, 4]], [[3, 4], [-1, 2]], [[-2, 5], [1, 3]], [[4, 5], [-3, 4]]]
        : [[[2, 3], [1, 4]], [[3, 4], [1, 2]], [[2, 5], [1, 3]], [[4, 5], [3, 4]]];
      const [[a, b], [c, e]] = pairs[ri(r, 0, pairs.length - 1)];
      const r1: [number, number] = [b, a], r2: [number, number] = [c < 0 ? -e : e, Math.abs(c)];
      return Q(`परिमेय संख्याओं ${B(a, b)} और ${B(c, e)} के व्युत्क्रमों का योग कितना है?`,
        `What is the sum of the reciprocals of the rational numbers ${BE(a, b)} and ${BE(c, e)}?`,
        fr(r1[0] * r2[1] + r2[0] * r1[1], r1[1] * r2[1]),
        `व्युत्क्रम ${rf(r1[0], r1[1])} और ${rf(r2[0], r2[1])} हैं। ${B(r1[0], r1[1])} + ${B(r2[0], r2[1])} = ${rf(r1[0] * r2[1] + r2[0] * r1[1], r1[1] * r2[1])}।`); },
    // 35 koshthak wala ghataav
    (r, d) => { const [a, b] = cp(r), [c, e] = cp(r);
      const y: [number, number] = [neg ? -c : c, e];
      const x: [number, number] = [a + b, b];
      return Q(`${rf(x[0], x[1])} − (${rf(y[0], y[1])}) का मान कितना है?`,
        `What is the value of ${fr(x[0], x[1])} − (${fr(y[0], y[1])})?`,
        fr(x[0] * y[1] - y[0] * x[1], x[1] * y[1]),
        `${rf(x[0], x[1])} − (${rf(y[0], y[1])}) = ${rf(x[0] * y[1] - y[0] * x[1], x[1] * y[1])}।`); },
    // 36 teen ka guna
    (r, d) => { const [a, b] = rp(r), [c, e] = rp(r), [f, g] = rp(r);
      return Q(`तीन परिमेय संख्याओं ${B(a, b)}, ${B(c, e)} और ${B(f, g)} को आपस में गुणा करने पर गुणनफल कितना होगा?`,
        `What product is obtained when the three rational numbers ${BE(a, b)}, ${BE(c, e)} and ${BE(f, g)} are multiplied together?`,
        fr(a * c * f, b * e * g),
        `${B(a, b)} × ${B(c, e)} × ${B(f, g)} = ${rf(a * c * f, b * e * g)}।`); },
    // 37 bhaag karke jod (do-charan)
    (r, d) => { const [a, b] = rp(r), [c, e] = cp(r), [f, g] = cp(r);
      const qN = a * e, qD = b * c;
      return Q(`(${rf(a, b)}) ÷ (${c}/${e}) + ${f}/${g} का मान कितना है?`,
        `What is the value of (${fr(a, b)}) ÷ (${c}/${e}) + ${f}/${g}?`,
        fr(qN * g + f * qD, qD * g),
        `भागफल ${rf(qN, qD)} है। ${B(qN, qD)} + ${f}/${g} = ${rf(qN * g + f * qD, qD * g)}।`); },
    // 38 nirapeksh maanon ka yog
    (r, d) => { const [a, b] = cp(r), [c, e] = cp(r);
      const x: [number, number] = [neg ? -a : a, b];
      const y: [number, number] = [neg ? -c : c, e];
      return Q(`परिमेय संख्याओं ${B(x[0], x[1])} और ${B(y[0], y[1])} के निरपेक्ष मानों का योग कितना है?`,
        `What is the sum of the absolute values of the rational numbers ${BE(x[0], x[1])} and ${BE(y[0], y[1])}?`,
        fr(a * e + c * b, b * e),
        `निरपेक्ष मान ${fr(a, b)} और ${fr(c, e)} हैं। ${fr(a, b)} + ${fr(c, e)} = ${fr(a * e + c * b, b * e)}।`); },
    // 39 barabar roop: luppt har
    (r, d) => { const [a, b] = cp(r); const s = sg(r), k = ri(r, 2, 4 + d);
      return Q(`परिमेय संख्या ${rf(s * a, b)} के बराबर एक संख्या का अंश ${hn(s * a * k)} है। उस संख्या का हर कितना होगा?`,
        `A number equal to the rational number ${fr(s * a, b)} has numerator ${s * a * k}. What will its denominator be?`, b * k,
        `अंश ${k} गुना हुआ है, इसलिए हर भी ${k} गुना होगा। हर ${b * k} होगा।`); },
    // 40 vyutkram ka pratilom / vyutkram ka vyutkram
    (r, d) => { const [a, b] = cp(r);
      if (!neg) return Q(`परिमेय संख्या ${a}/${b} के व्युत्क्रम का व्युत्क्रम कितना है?`,
        `What is the reciprocal of the reciprocal of the rational number ${a}/${b}?`,
        fr(a, b), `व्युत्क्रम ${fr(b, a)} है। उसका व्युत्क्रम फिर ${fr(a, b)} है।`);
      const s = sg(r);
      return Q(`परिमेय संख्या ${rf(s * a, b)} के व्युत्क्रम का योज्य प्रतिलोम कितना है?`,
        `What is the additive inverse of the reciprocal of the rational number ${fr(s * a, b)}?`,
        fr(-s * b, a),
        `व्युत्क्रम ${rf(s * b, a)} है। उसका योज्य प्रतिलोम ${rf(-s * b, a)} है।`); },
    // 41 teen ka ausat
    (r, d) => { const D = c3 ? 8 : 12;
      const ns = [ri(r, 1, 7), ri(r, 1, 7), ri(r, 1, 7)]
        .map((n) => (neg && r() < 0.5 ? -n : n));
      const sum = ns[0] + ns[1] + ns[2];
      return Q(`तीन परिमेय संख्याओं ${ns.map((n) => B(n, D)).join(", ")} का औसत कितना है?`,
        `What is the average of the three rational numbers ${ns.map((n) => BE(n, D)).join(", ")}?`,
        fr(sum, 3 * D),
        `योग ${rf(sum, D)} है। औसत ${rf(sum, 3 * D)} है।`); },
    // 42 luppt ghataane wala pad
    (r, d) => { let [a, b] = rp(r), [c, e] = rp(r);
      if (!neg && a * e < c * b) { const t = [a, b]; a = c; b = e; c = t[0]; e = t[1]; }
      const diff = fr(a * e - c * b, b * e);
      return Q(`${B(a, b)} − □ = ${diff.replace("-", "−")} है, तो □ कितना है?`,
        `If ${BE(a, b)} − □ = ${diff}, what is □?`, fr(c, e),
        `□ = ${B(a, b)} − ${B(a * e - c * b, b * e)} = ${rf(c, e)}।`); },
    // 43 shabd roop me luppt yog-pad
    (r, d) => { const [a, b] = rp(r), [c, e] = rp(r);
      const s = fr(a * e + c * b, b * e);
      return Q(`दो परिमेय संख्याओं का योग ${s.replace("-", "−")} है। उनमें से एक संख्या ${B(a, b)} है। दूसरी संख्या कितनी है?`,
        `The sum of two rational numbers is ${s}. One of them is ${BE(a, b)}. What is the other number?`,
        fr(c, e), `दूसरी संख्या = ${B(a * e + c * b, b * e)} − ${B(a, b)} = ${rf(c, e)}।`); },
    // 44 avarohi kram
    (r, d) => { const sets: [number, number][][] = [
        [[1, 5], [2, 5], [4, 5]], [[1, 4], [3, 8], [5, 8]],
        [[2, 7], [3, 7], [6, 7]], [[1, 6], [1, 2], [2, 3]]];
      const base = sets[ri(r, 0, sets.length - 1)];
      const list: [number, number][] = base.map(([a, b], i) =>
        [neg && i === 0 ? -a : a, b]);
      const shuffled = [list[2], list[0], list[1]];
      return Q(`परिमेय संख्याओं ${shuffled.map(([a, b]) => B(a, b)).join(", ")} को अवरोही क्रम में लिखिए।`,
        `Write the rational numbers ${shuffled.map(([a, b]) => BE(a, b)).join(", ")} in descending order.`,
        [...list].reverse().map(([a, b]) => fr(a, b)).join(", "),
        `अवरोही क्रम ${[...list].reverse().map(([a, b]) => rf(a, b)).join(", ")} है।`); },
  ];

  // ---------- integer: poornank (rinatmak sirf Class 6+) ----------
  const ip = (r: R, d: Difficulty, lo = 3) => sg(r) * ri(r, lo, 12 + 6 * d);
  const BI = (n: number) => (n < 0 ? `(${hn(n)})` : String(n));
  const BEI = (n: number) => (n < 0 ? `(${n})` : String(n));
  const IN: TestTemplate[] = [
    // 1 jod
    (r, d) => { const a = ip(r, d), b = ip(r, d);
      return Q(`${BI(a)} + ${BI(b)} का मान कितना है?`,
        `What is the value of ${BEI(a)} + ${BEI(b)}?`, a + b,
        `${BI(a)} + ${BI(b)} = ${hn(a + b)}।`); },
    // 2 ghataav
    (r, d) => { let a = ip(r, d), b = ip(r, d);
      if (!neg && a < b) { const t = a; a = b; b = t; }
      return Q(`${BI(a)} − ${BI(b)} का मान कितना है?`,
        `What is the value of ${BEI(a)} − ${BEI(b)}?`, a - b,
        `${BI(a)} − ${BI(b)} = ${hn(a - b)}।`); },
    // 3 guna
    (r, d) => { const a = ip(r, d, 4), b = ip(r, d, 3);
      return Q(`पूर्णांकों ${BI(a)} और ${BI(b)} का गुणनफल कितना है?`,
        `What is the product of the integers ${BEI(a)} and ${BEI(b)}?`, a * b,
        `${BI(a)} × ${BI(b)} = ${hn(a * b)}।`); },
    // 4 bhaag
    (r, d) => { const b = sg(r) * ri(r, 3, 9 + d), q = ip(r, d, 4), a = b * q;
      return Q(`पूर्णांक ${BI(a)} को ${BI(b)} से भाग देने पर भागफल कितना आएगा?`,
        `What quotient is obtained when the integer ${BEI(a)} is divided by ${BEI(b)}?`, q,
        `${BI(a)} ÷ ${BI(b)} = ${hn(q)}।`); },
    // 5 yojya pratilom / chhoti class: agli sankhya
    (r, d) => { const a = ri(r, 5, 40 + 10 * d);
      if (!neg) return Q(`पूर्णांक ${a} से ठीक अगली संख्या कितनी है?`,
        `What is the number just after the integer ${a}?`, a + 1,
        `${a} के ठीक बाद ${a + 1} आता है।`);
      return Q(`पूर्णांक ${hn(-a)} का योज्य प्रतिलोम कितना है?`,
        `What is the additive inverse of the integer ${-a}?`, a,
        `योज्य प्रतिलोम ${a} है, क्योंकि दोनों का योग शून्य होता है।`); },
    // 6 shunya se doori
    (r, d) => { const a = ri(r, 5, 60 + 10 * d); const n = neg ? -a : a;
      return Q(`संख्या रेखा पर पूर्णांक ${hn(n)} की शून्य से दूरी कितनी है?`,
        `What is the distance of the integer ${n} from zero on the number line?`, a,
        `शून्य से दूरी हमेशा धनात्मक होती है। दूरी ${a} है।`); },
    // 7 poorvavarti
    (r, d) => { const n = neg ? -ri(r, 2, 40 + 10 * d) : ri(r, 5, 60);
      return Q(`पूर्णांक ${hn(n)} का पूर्ववर्ती कितना है?`,
        `What is the predecessor of the integer ${n}?`, n - 1,
        `${hn(n)} से ठीक पहले ${hn(n - 1)} आता है।`); },
    // 8 uttarvarti
    (r, d) => { const n = neg ? -ri(r, 2, 40 + 10 * d) : ri(r, 5, 60);
      return Q(`पूर्णांक ${hn(n)} का उत्तरवर्ती कितना है?`,
        `What is the successor of the integer ${n}?`, n + 1,
        `${hn(n)} के ठीक बाद ${hn(n + 1)} आता है।`); },
    // 9 aarohi kram
    (r, d) => { const base = neg
        ? [-ri(r, 15, 40), -ri(r, 2, 14), ri(r, 2, 30)]
        : [ri(r, 2, 15), ri(r, 16, 35), ri(r, 36, 60)];
      const shuffled = [base[1], base[2], base[0]];
      return Q(`पूर्णांकों ${shuffled.map(hn).join(", ")} को आरोही क्रम में लिखिए।`,
        `Write the integers ${shuffled.join(", ")} in ascending order.`,
        base.join(", "), `आरोही क्रम ${base.map(hn).join(", ")} है।`); },
    // 10 avarohi kram
    (r, d) => { const base = neg
        ? [-ri(r, 20, 45), -ri(r, 2, 19), ri(r, 2, 25), ri(r, 26, 50)]
        : [ri(r, 2, 12), ri(r, 13, 30), ri(r, 31, 55), ri(r, 56, 80)];
      const shuffled = [base[2], base[0], base[3], base[1]];
      return Q(`पूर्णांकों ${shuffled.map(hn).join(", ")} को अवरोही क्रम में लिखिए।`,
        `Write the integers ${shuffled.join(", ")} in descending order.`,
        [...base].reverse().join(", "),
        `अवरोही क्रम ${[...base].reverse().map(hn).join(", ")} है।`); },
    // 11 bada poornank (tulna)
    (r, d) => { let a = ip(r, d), b = ip(r, d); if (a === b) b += 3;
      return Q(`पूर्णांकों ${BI(a)} और ${BI(b)} में से बड़ा पूर्णांक कौन-सा है?`,
        `Which is the larger of the integers ${BEI(a)} and ${BEI(b)}?`,
        Math.max(a, b),
        `संख्या रेखा पर दाईं ओर वाला पूर्णांक बड़ा होता है। बड़ा पूर्णांक ${hn(Math.max(a, b))} है।`); },
    // 12 sankhya rekha par doori
    (r, d) => { const a = neg ? -ri(r, 5, 40) : ri(r, 2, 30);
      const b = a + ri(r, 15, 60);
      return Q(`संख्या रेखा पर पूर्णांकों ${hn(a)} और ${hn(b)} के बीच की दूरी कितनी है?`,
        `What is the distance between the integers ${a} and ${b} on the number line?`,
        b - a, `दूरी = ${hn(b)} − ${BI(a)} = ${b - a}।`); },
    // 13 luppt yog-pad
    (r, d) => { const a = ip(r, d), b = ip(r, d);
      return Q(`${BI(a)} + □ = ${hn(a + b)} है, तो □ का मान कितना है?`,
        `If ${BEI(a)} + □ = ${a + b}, what is the value of □?`, b,
        `□ = ${BI(a + b)} − ${BI(a)} = ${hn(b)}।`); },
    // 14 luppt gunankhand
    (r, d) => { const a = sg(r) * ri(r, 3, 12 + 3 * d), b = ip(r, d, 4);
      return Q(`${BI(a)} × □ = ${hn(a * b)} है, तो □ का मान कितना है?`,
        `If ${BEI(a)} × □ = ${a * b}, what is the value of □?`, b,
        `□ = ${BI(a * b)} ÷ ${BI(a)} = ${hn(b)}।`); },
    // 15 luppt bhaajya
    (r, d) => { const b = sg(r) * ri(r, 3, 9 + d), q = ip(r, d, 4);
      return Q(`□ ÷ ${BI(b)} = ${hn(q)} है, तो □ का मान कितना है?`,
        `If □ ÷ ${BEI(b)} = ${q}, what is the value of □?`, b * q,
        `□ = ${BI(q)} × ${BI(b)} = ${hn(b * q)}।`); },
    // 16 teen ka yog
    (r, d) => { const a = ip(r, d), b = ip(r, d), c = ip(r, d);
      return Q(`तीन पूर्णांकों ${BI(a)}, ${BI(b)} और ${BI(c)} का कुल योग कितना है?`,
        `What is the total sum of the three integers ${BEI(a)}, ${BEI(b)} and ${BEI(c)}?`,
        a + b + c, `${BI(a)} + ${BI(b)} + ${BI(c)} = ${hn(a + b + c)}।`); },
    // 17 teen ka guna (chihn)
    (r, d) => { const a = sg(r) * ri(r, 2, 9), b = sg(r) * ri(r, 2, 9);
      const c = sg(r) * ri(r, 2, 7);
      return Q(`तीन पूर्णांकों ${BI(a)}, ${BI(b)} और ${BI(c)} को आपस में गुणा करने पर गुणनफल कितना होगा?`,
        `What product is obtained when the three integers ${BEI(a)}, ${BEI(b)} and ${BEI(c)} are multiplied together?`,
        a * b * c, `${BI(a)} × ${BI(b)} × ${BI(c)} = ${hn(a * b * c)}।`); },
    // 18 koshthak wala hisaab
    (r, d) => { const a = ip(r, d), b = ip(r, d), c = sg(r) * ri(r, 3, 8 + d);
      return Q(`(${BI(a)} + ${BI(b)}) × ${BI(c)} का मान कितना है?`,
        `What is the value of (${BEI(a)} + ${BEI(b)}) × ${BEI(c)}?`,
        (a + b) * c,
        `कोष्ठक का मान ${hn(a + b)} है। ${BI(a + b)} × ${BI(c)} = ${hn((a + b) * c)}।`); },
    // 19 do gunaphalon ka yog
    (r, d) => { const a = sg(r) * ri(r, 3, 12), b = sg(r) * ri(r, 3, 9);
      const c = sg(r) * ri(r, 3, 12), e = sg(r) * ri(r, 3, 9);
      return Q(`${BI(a)} × ${BI(b)} + ${BI(c)} × ${BI(e)} का मान कितना है?`,
        `What is the value of ${BEI(a)} × ${BEI(b)} + ${BEI(c)} × ${BEI(e)}?`,
        a * b + c * e,
        `${BI(a)} × ${BI(b)} = ${hn(a * b)}। ${BI(c)} × ${BI(e)} = ${hn(c * e)}। योग ${hn(a * b + c * e)} है।`); },
    // 20 galti wala jod
    (r, d) => { if (!neg) { const a = ri(r, 36, 89), b = ri(r, 25, 79);
        return Q(`एक विद्यार्थी ने ${a} + ${b} का उत्तर ${a + b - 10} लिखा। सही उत्तर कितना है?`,
          `A student wrote the answer of ${a} + ${b} as ${a + b - 10}. What is the correct answer?`,
          a + b, `${a} + ${b} = ${a + b}। सही उत्तर ${a + b} है।`); }
      const a = ri(r, 8, 40), b = ri(r, 3, 30);
      return Q(`एक विद्यार्थी ने (${hn(-a)}) + ${b} का उत्तर ${hn(-(a + b))} लिखा। सही उत्तर कितना है?`,
        `A student wrote the answer of (${-a}) + ${b} as ${-(a + b)}. What is the correct answer?`,
        b - a, `(${hn(-a)}) + ${b} = ${hn(b - a)}। सही उत्तर ${hn(b - a)} है।`); },
    // 21 galti wala guna
    (r, d) => { const a = ri(r, 6, 25 + 5 * d), b = ri(r, 4, 15);
      if (!neg) return Q(`एक विद्यार्थी ने ${a} × ${b} का उत्तर ${a * b - a} लिखा। सही उत्तर कितना है?`,
        `A student wrote the answer of ${a} × ${b} as ${a * b - a}. What is the correct answer?`,
        a * b, `${a} × ${b} = ${a * b}। सही उत्तर ${a * b} है।`);
      return Q(`एक विद्यार्थी ने (${hn(-a)}) × ${b} का उत्तर ${a * b} लिखा। सही उत्तर कितना है?`,
        `A student wrote the answer of (${-a}) × ${b} as ${a * b}. What is the correct answer?`,
        -a * b, `(${hn(-a)}) × ${b} = ${hn(-a * b)}। चिह्न ऋणात्मक आएगा।`); },
    // 22 taapmaan (sandarbh)
    (r, d) => { if (!neg) { const start = ri(r, 25, 42), fall = ri(r, 4, 18);
        return Q(`सुबह तापमान ${start} डिग्री था। शाम तक तापमान ${fall} डिग्री घट गया। शाम को तापमान कितना रहा?`,
          `The temperature in the morning was ${start} degrees. By evening it fell by ${fall} degrees. What was the temperature in the evening?`,
          `${start - fall} डिग्री`, `${start} − ${fall} = ${start - fall}। तापमान ${start - fall} डिग्री रहा।`); }
      const a = ri(r, 3, 12), rise = ri(r, 5, 20), final = rise - a;
      return Q(`रात में तापमान शून्य से ${a} डिग्री नीचे था। दिन में तापमान ${rise} डिग्री बढ़ गया। दिन में तापमान कितना रहा?`,
        `At night the temperature was ${a} degrees below zero. During the day it rose by ${rise} degrees. What was the temperature during the day?`,
        `${final} डिग्री`, `(${hn(-a)}) + ${rise} = ${hn(final)}। तापमान ${hn(final)} डिग्री रहा।`); },
    // 23 lift ki manzil (sandarbh)
    (r, d) => { const f = ri(r, 3, 9);
      if (!neg) { const down = ri(r, 1, f - 1);
        return Q(`लिफ्ट ${f}वीं मंज़िल पर है। वह ${down} मंज़िल नीचे गई। अब लिफ्ट किस मंज़िल पर है?`,
          `A lift is on floor ${f}. It went down ${down} floors. On which floor is the lift now?`,
          f - down, `${f} − ${down} = ${f - down}। लिफ्ट ${f - down}वीं मंज़िल पर है।`); }
      const down = f + ri(r, 1, 3);
      return Q(`लिफ्ट ${f}वीं मंज़िल पर है। वह ${down} मंज़िल नीचे गई। अब लिफ्ट किस मंज़िल पर है?`,
        `A lift is on floor ${f}. It went down ${down} floors. On which floor is the lift now?`,
        f - down, `${f} − ${down} = ${hn(f - down)}। ऋणात्मक मंज़िल का अर्थ तहखाना है।`); },
    // 24 laabh-haani kul (sandarbh)
    (r, d) => { const [nameHi, nameEn] = nm(r);
      if (!neg) { const earn = ri(r, 300, 900), spend = ri(r, 100, earn - 100);
        return Q(`${nameHi} ने मेले में ${earn} रुपये कमाए और ${spend} रुपये खर्च किए। उसके पास कितने रुपये बचे?`,
          `${nameEn} earned ${earn} rupees at the fair and spent ${spend} rupees. How many rupees are left with him?`,
          `${earn - spend} रुपये`, `${earn} − ${spend} = ${earn - spend}। ${earn - spend} रुपये बचे।`); }
      const profit = ri(r, 200, 800), loss = profit + ri(r, 100, 600);
      return Q(`एक दुकानदार को पहले दिन ${profit} रुपये का लाभ हुआ और दूसरे दिन ${loss} रुपये की हानि हुई। दो दिनों का कुल परिणाम कितने रुपये रहा?`,
        `A shopkeeper made a profit of ${profit} rupees on the first day and a loss of ${loss} rupees on the second day. What was the overall result of the two days in rupees?`,
        `${profit - loss} रुपये`,
        `${profit} + (${hn(-loss)}) = ${hn(profit - loss)}। कुल परिणाम ${hn(profit - loss)} रुपये रहा।`); },
    // 25 unchai ka antar (sandarbh)
    (r, d) => { if (!neg) { const a = ri(r, 18, 45), b = ri(r, 6, 17);
        return Q(`एक इमारत ${a} मीटर ऊँची है और उसके पास का पेड़ ${b} मीटर ऊँचा है। इमारत पेड़ से कितनी अधिक ऊँची है?`,
          `A building is ${a} metres high and a tree near it is ${b} metres high. By how much is the building higher than the tree?`,
          `${a - b} मीटर`, `${a} − ${b} = ${a - b}। इमारत ${a - b} मीटर अधिक ऊँची है।`); }
      const above = ri(r, 40, 180), below = ri(r, 20, 120);
      return Q(`एक पहाड़ी समुद्र तल से ${above} मीटर ऊपर है और एक खदान समुद्र तल से ${below} मीटर नीचे है। दोनों की ऊँचाई का अंतर कितना है?`,
        `A hill is ${above} metres above sea level and a mine is ${below} metres below sea level. What is the difference in their heights?`,
        `${above + below} मीटर`,
        `${above} − (${hn(-below)}) = ${above + below}। अंतर ${above + below} मीटर है।`); },
    // 26 kramagat poornank yog se badi sankhya (ulta)
    (r, d) => { const n = neg ? ri(r, -20, 30) : ri(r, 5, 40);
      const s = 2 * n + 1;
      return Q(`दो क्रमागत पूर्णांकों का योग ${hn(s)} है। उनमें से बड़ी संख्या कितनी है?`,
        `The sum of two consecutive integers is ${s}. What is the larger of them?`,
        n + 1, `संख्याएँ ${hn(n)} और ${hn(n + 1)} हैं। बड़ी संख्या ${hn(n + 1)} है।`); },
    // 27 kramagat sam sankhya yog se badi (ulta)
    (r, d) => { const n = neg ? ri(r, -12, 25) : ri(r, 4, 30);
      const s = 4 * n + 2;
      return Q(`दो क्रमागत सम पूर्णांकों का योग ${hn(s)} है। उनमें से बड़ी संख्या कितनी है?`,
        `The sum of two consecutive even integers is ${s}. What is the larger of them?`,
        2 * n + 2, `संख्याएँ ${hn(2 * n)} और ${hn(2 * n + 2)} हैं। बड़ी संख्या ${hn(2 * n + 2)} है।`); },
    // 28 gunaphal + ek gunankhand se dusra (ulta)
    (r, d) => { const a = sg(r) * ri(r, 4, 15 + 3 * d), b = ip(r, d, 4);
      return Q(`दो पूर्णांकों का गुणनफल ${hn(a * b)} है। उनमें से एक पूर्णांक ${BI(a)} है। दूसरा पूर्णांक कितना है?`,
        `The product of two integers is ${a * b}. One of them is ${BEI(a)}. What is the other integer?`,
        b, `दूसरा पूर्णांक = ${BI(a * b)} ÷ ${BI(a)} = ${hn(b)}।`); },
    // 29 sheshphal
    (r, d) => { const k = ri(r, 7, 13 + 2 * d), q = ri(r, 11, 35 + 10 * d);
      const rem = ri(r, 1, k - 1), n = k * q + rem;
      return Q(`पूर्णांक ${n} को ${k} से भाग देने पर शेषफल कितना बचेगा?`,
        `What remainder is left when the integer ${n} is divided by ${k}?`, rem,
        `${k} × ${q} = ${k * q}। ${n} − ${k * q} = ${rem}। शेषफल ${rem} है।`); },
    // 30 pehli n sam sankhyaon ka yog
    (r, d) => { const n = ri(r, 6, 12 + 3 * d);
      return Q(`पहली ${n} सम संख्याओं का योग कितना है?`,
        `What is the sum of the first ${n} even numbers?`, n * (n + 1),
        `पहली ${n} सम संख्याओं का योग ${n} × ${n + 1} = ${n * (n + 1)} होता है।`); },
    // 31 dayre ke poornankon ka yog
    (r, d) => { const lo = neg ? -ri(r, 3, 12) : ri(r, 3, 20);
      const hi = lo + ri(r, 8, 16);
      let sum = 0; for (let i = lo; i <= hi; i++) sum += i;
      return Q(`${hn(lo)} से ${hn(hi)} तक (दोनों सहित) सभी पूर्णांकों का योग कितना है?`,
        `What is the sum of all integers from ${lo} to ${hi} (both included)?`, sum,
        `इस परास के पूर्णांकों का योग ${hn(sum)} है।`); },
    // 32 beech ke poornankon ki ginati
    (r, d) => { const lo = neg ? -ri(r, 5, 30) : ri(r, 3, 40);
      const hi = lo + ri(r, 12, 35);
      return Q(`${hn(lo)} और ${hn(hi)} के बीच (दोनों को छोड़कर) पूर्णांक कुल कितने हैं?`,
        `How many integers lie between ${lo} and ${hi} (excluding both)?`,
        hi - lo - 1, `बीच के पूर्णांक ${hn(lo + 1)} से ${hn(hi - 1)} तक हैं। कुल ${hi - lo - 1} हैं।`); },
    // 33 bhinn se badi sabse chhoti poornank
    (r, d) => { const b = pick(r, [3, 4, 5, 6, 7, 8]), w = ri(r, 2, 9 + d);
      const a = ri(r, 1, b - 1), n = w * b + a;
      return Q(`भिन्न ${n}/${b} से बड़ी सबसे छोटी पूर्णांक संख्या कितनी है?`,
        `What is the smallest integer greater than the fraction ${n}/${b}?`, w + 1,
        `${n}/${b} , ${w} और ${w + 1} के बीच है। सबसे छोटी बड़ी पूर्णांक संख्या ${w + 1} है।`); },
    // 34 bhinn se chhoti sabse badi poornank
    (r, d) => { const b = pick(r, [3, 4, 5, 6, 7, 8]), w = ri(r, 2, 9 + d);
      const a = ri(r, 1, b - 1), n = w * b + a;
      return Q(`भिन्न ${n}/${b} से छोटी सबसे बड़ी पूर्णांक संख्या कितनी है?`,
        `What is the largest integer smaller than the fraction ${n}/${b}?`, w,
        `${n}/${b} , ${w} और ${w + 1} के बीच है। सबसे बड़ी छोटी पूर्णांक संख्या ${w} है।`); },
    // 35 antar ka nirapeksh maan
    (r, d) => { const a = ip(r, d), b = a + ri(r, 5, 40);
      return Q(`${BI(a)} − ${BI(b)} के निरपेक्ष मान कितना है?`,
        `What is the absolute value of ${BEI(a)} − ${BEI(b)}?`, b - a,
        `${BI(a)} − ${BI(b)} = ${hn(a - b)}। निरपेक्ष मान ${b - a} है।`); },
    // 36 do antaron ka yog (do-charan)
    (r, d) => { let a = ip(r, d), b = ip(r, d), c = ip(r, d);
      if (!neg && a < c) { const t = a; a = c; c = t; }
      return Q(`दो अंतरों (${BI(a)} − ${BI(b)}) और (${BI(b)} − ${BI(c)}) का योग कितना है?`,
        `What is the sum of the two differences (${BEI(a)} − ${BEI(b)}) and (${BEI(b)} − ${BEI(c)})?`,
        a - c, `बीच वाला पद कट जाता है। मान ${hn(a)} − ${BI(c)} = ${hn(a - c)} है।`); },
    // 37 pratilom ka pratilom / uttarvarti ka uttarvarti
    (r, d) => { const a = ri(r, 5, 50 + 10 * d);
      if (!neg) return Q(`पूर्णांक ${a} के उत्तरवर्ती का उत्तरवर्ती कितना है?`,
        `What is the successor of the successor of the integer ${a}?`, a + 2,
        `उत्तरवर्ती ${a + 1} है। उसका उत्तरवर्ती ${a + 2} है।`);
      return Q(`पूर्णांक ${hn(-a)} के योज्य प्रतिलोम का योज्य प्रतिलोम कितना है?`,
        `What is the additive inverse of the additive inverse of the integer ${-a}?`, -a,
        `योज्य प्रतिलोम ${a} है। उसका योज्य प्रतिलोम फिर ${hn(-a)} है।`); },
    // 38 gunaphal aur yog ka antar (tulna)
    (r, d) => { const a = ri(r, 4, 15 + 3 * d), b = ri(r, 3, 12 + 2 * d);
      return Q(`पूर्णांकों ${a} और ${b} के गुणनफल और योग का अंतर कितना है?`,
        `What is the difference between the product and the sum of the integers ${a} and ${b}?`,
        a * b - (a + b),
        `गुणनफल ${a * b} और योग ${a + b} है। ${a * b} − ${a + b} = ${a * b - (a + b)}।`); },
    // 39 luppt ghataane wala pad
    (r, d) => { let a = ip(r, d), b = ip(r, d);
      if (!neg && a < b) { const t = a; a = b; b = t; }
      return Q(`${BI(a)} − □ = ${hn(a - b)} है, तो □ का मान कितना है?`,
        `If ${BEI(a)} − □ = ${a - b}, what is the value of □?`, b,
        `□ = ${BI(a)} − ${BI(a - b)} = ${hn(b)}।`); },
    // 40 sankhya rekha par chhalaang (do-charan)
    (r, d) => { const start = neg ? -ri(r, 5, 30) : ri(r, 5, 40);
      const right = ri(r, 8, 35);
      const left = neg ? ri(r, 4, 25) : ri(r, 4, Math.min(25, start + right - 1));
      const final = start + right - left;
      return Q(`एक खिलाड़ी संख्या रेखा पर ${hn(start)} से शुरू करता है। वह पहले ${right} कदम दाईं ओर, फिर ${left} कदम बाईं ओर चलता है। वह किस संख्या पर पहुँचेगा?`,
        `A player starts at ${start} on the number line. He moves ${right} steps to the right, then ${left} steps to the left. At which number will he reach?`,
        final, `${BI(start)} + ${right} = ${hn(start + right)}। ${hn(start + right)} − ${left} = ${hn(final)}। वह ${hn(final)} पर पहुँचेगा।`); },
    // 41 andaza: gunaphal nikatatam saikda
    (r, d) => { const a = ri(r, 120, 480) * (neg && r() < 0.5 ? -1 : 1);
      const b = ri(r, 120, 480);
      const ans = Math.round(a / 100) * 100 * (Math.round(b / 100) * 100);
      return Q(`${BI(a)} × ${b} के गुणनफल का निकटतम सैकड़े तक अनुमान कितना होगा?`,
        `What is the estimate of the product ${BEI(a)} × ${b} to the nearest hundred?`, ans,
        `${hn(a)} लगभग ${hn(Math.round(a / 100) * 100)} और ${b} लगभग ${Math.round(b / 100) * 100} है। अनुमानित गुणनफल ${hn(ans)} है।`); },
    // 42 varg
    (r, d) => { const a = ri(r, 6, 15 + 3 * d); const n = neg ? -a : a;
      return Q(`पूर्णांक ${BI(n)} का वर्ग कितना है?`,
        `What is the square of the integer ${BEI(n)}?`, a * a,
        `${BI(n)} × ${BI(n)} = ${a * a}।`); },
    // 43 ghan
    (r, d) => { const a = ri(r, 3, 8 + d); const n = neg ? -a : a;
      return Q(`पूर्णांक ${BI(n)} का घन कितना है?`,
        `What is the cube of the integer ${BEI(n)}?`, n ** 3,
        `${BI(n)} × ${BI(n)} × ${BI(n)} = ${hn(n ** 3)}।`); },
    // 44 pratilom ke saath yog
    (r, d) => { const a = ri(r, 8, 50 + 10 * d), b = ip(r, d);
      if (!neg) return Q(`${a} − ${a} + ${b} का मान कितना है?`,
        `What is the value of ${a} − ${a} + ${b}?`, b,
        `${a} − ${a} = 0। 0 + ${b} = ${b}।`);
      return Q(`${a} + (${hn(-a)}) + ${BI(b)} का मान कितना है?`,
        `What is the value of ${a} + (${-a}) + ${BEI(b)}?`, b,
        `${a} + (${hn(-a)}) = 0। 0 + ${BI(b)} = ${hn(b)}।`); },
  ];

  switch (skill) {
    case "factor": return F;
    case "frac": return FR;
    case "decimal": return DE;
    case "rational": return RA;
    case "integer": return IN;
    default: return [];
  }
}
