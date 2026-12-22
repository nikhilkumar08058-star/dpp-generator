// Class 10 RD Sharma ke woh 21 sub-topic jinke template sawal
// kam the (Batch B point 12, 22 Dec 2026 audit): sub-topic akela
// chunne par 10 sawal bhi nahi bante the. Yahan har sub-topic ke
// apne-bane core hisaab hain (book se copy nahi) aur har core
// par alag soch wale angle — seedha, galti-pakdo, kathan-jaanch,
// anumaan, tulna, do-hissa, kyon — taaki sub-topic akela 30
// sawal de sake aur har sawal ka pattern sach me alag ho.
// Jawab hisaab se pakka, Hindi-English dono poore, figure sirf
// zaroorat par.
//
// Template ka topicId seedha RD sub-topic id hai (rd10-01-t1
// aadi). Generator ki bandish: ye template sirf usi chapter me
// chalega jisme woh sub-topic hai — dusre chapter/sub-topic me
// kabhi nahi ghusega.
import type { Difficulty } from "./types";
import type { FigureSpec } from "./figure";

export interface SubDraft {
  topicId: string; textHi: string; textEn: string;
  answer: string; solutionHi: string; solutionEn?: string;
  figure?: FigureSpec;
}
type R = () => number;
export type SubTemplate = (r: R, d: Difficulty) => SubDraft;
const ri = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, a: readonly T[]) => a[Math.floor(r() * a.length)];
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const NAMES = ["रमेश", "सुनीता", "अमित", "पूजा", "विकास", "नेहा", "काजल", "रोहित"];
const ENAMES = ["Ramesh", "Sunita", "Amit", "Puja", "Vikas", "Neha", "Kajal", "Rohit"];
const namePair = (r: R) => { const i = ri(r, 0, NAMES.length - 1);
  return { hi: NAMES[i], en: ENAMES[i] }; };
const frac = (n: number, d: number) => {
  const g = gcd(Math.abs(n), Math.abs(d)) || 1;
  return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`;
};
const num = (x: number) => String(Math.round(x * 100) / 100);

// Ek core hisaab: sangya-tukda ("247 को 18 से भाग देने पर
// शेषफल") + pakka jawab + hal. Angle is tukde ko alag-alag
// soch se puchhte hain.
interface Core {
  hi: string; en: string;
  ans: number; unit?: string; unitEn?: string;
  sol: string;
  // Sambandhit dusra maan (do-hissa angle ke liye).
  second?: { hi: string; en: string; ans: number; unit?: string };
  figure?: FigureSpec;
}
type CoreFn = (r: R, d: Difficulty) => Core;

const ansText = (c: Core) => c.unit ? `${num(c.ans)} ${c.unit}` : num(c.ans);

// Angle set: har angle asal alag soch hai, sirf shabd-badlav
// nahi. Basic me seedha pehle aata hai (level band), Olympiad
// me galti/kathan/do-hissa (templateLevelScore inhe bhaari
// ginata hai).
function angles(topicId: string, coreFn: CoreFn): SubTemplate[] {
  const mk = (make: (c: Core, r: R, d: Difficulty) =>
    Omit<SubDraft, "topicId"> | null): SubTemplate =>
    (r, d) => {
      for (let i = 0; i < 8; i++) {
        const c = coreFn(r, d);
        const out = make(c, r, d);
        if (out) return { topicId, ...(c.figure ? { figure: c.figure } : {}), ...out };
      }
      const c = coreFn(r, d);
      return { topicId, answer: ansText(c),
        textHi: `${c.hi} कितना होगा?`, textEn: `What is ${c.en}?`,
        solutionHi: c.sol };
    };
  return [
    // Seedha.
    mk((c) => ({ answer: ansText(c),
      textHi: `${c.hi} कितना होगा?`,
      textEn: `What is ${c.en}?`,
      solutionHi: c.sol })),
    // Galti pakdo.
    mk((c, r) => {
      const delta = pick(r, [1, 2, 3, 5, 10].filter((x) =>
        c.ans - x > 0 || x <= 3));
      const wrong = num(c.ans + (r() < 0.5 ? delta : -delta > -c.ans ? -delta : delta));
      if (Number(wrong) === c.ans) return null;
      return { answer: ansText(c),
        textHi: `गलती पकड़िए: एक विद्यार्थी ने ${c.hi} ${wrong}${c.unit ? ` ${c.unit}` : ""} लिखा। सही मान कितना है?`,
        textEn: `Spot the mistake: a student wrote ${c.en} as ${wrong}${c.unitEn ? ` ${c.unitEn}` : ""}. What is the correct value?`,
        solutionHi: c.sol };
    }),
    // Kathan jaanch (haan/nahi).
    mk((c, r) => {
      const yes = r() < 0.5;
      const delta = pick(r, [1, 2, 4, 6, 9]);
      const shown = yes ? c.ans : c.ans + (r() < 0.5 ? delta : -delta);
      if (!yes && shown <= 0) return null;
      return { answer: yes ? "हाँ" : "नहीं",
        textHi: `कथन की जाँच कीजिए: "${c.hi} ${num(shown)}${c.unit ? ` ${c.unit}` : ""} है।" कथन सही है या गलत — हाँ या नहीं में उत्तर दीजिए।`,
        textEn: `Check the statement: "${cap(c.en)} is ${num(shown)}${c.unitEn ? ` ${c.unitEn}` : ""}." Is it correct? Answer yes or no.`,
        solutionHi: `${c.sol} इसलिए कथन ${yes ? "सही" : "गलत"} है।` };
    }),
    // Anumaan pehle, phir sahi maan.
    mk((c, r) => {
      if (Math.abs(c.ans) < 12) return null;
      const th = Math.max(10, Math.round(c.ans / 10) * 10
        + pick(r, [-10, 0, 10]));
      if (th === c.ans) return null;
      const more = c.ans > th;
      return { answer: `${more ? "अधिक" : "कम"}, ${ansText(c)}`,
        textHi: `बिना पूरा हिसाब किए पहले अनुमान लगाइए कि ${c.hi} ${th}${c.unit ? ` ${c.unit}` : ""} से अधिक होगा या कम, फिर सही मान निकालकर जाँचिए।`,
        textEn: `First estimate whether ${c.en} is more or less than ${th}${c.unitEn ? ` ${c.unitEn}` : ""}, then find the exact value and check.`,
        solutionHi: `${c.sol} मान ${th} से ${more ? "अधिक" : "कम"} है।` };
    }),
    // Tulna: dusri sankhya se bada kaun, antar kitna.
    mk((c, r) => {
      if (Math.abs(c.ans) < 8) return null;
      const delta = pick(r, [3, 5, 8, 12, 15]);
      const other = c.ans + (r() < 0.5 ? delta : -delta);
      if (other <= 0) return null;
      const big = Math.max(c.ans, other);
      return { answer: `${num(big)}${c.unit ? ` ${c.unit}` : ""}, ${num(Math.abs(c.ans - other))}${c.unit ? ` ${c.unit}` : ""}`,
        textHi: `${c.hi} और संख्या ${num(other)}${c.unit ? ` ${c.unit}` : ""} में कौन-सा मान बड़ा है और दोनों का अंतर कितना है?`,
        textEn: `Which is bigger, ${c.en} or ${num(other)}${c.unitEn ? ` ${c.unitEn}` : ""}, and what is the difference between them?`,
        solutionHi: `${c.sol} बड़ा मान ${num(big)}${c.unit ? ` ${c.unit}` : ""} है और अंतर ${num(Math.abs(c.ans - other))}${c.unit ? ` ${c.unit}` : ""} है।` };
    }),
    // Do-hissa: core + sambandhit dusra maan (second ho tabhi).
    mk((c) => {
      if (!c.second) return null;
      const s = c.second;
      return { answer: `${ansText(c)}, ${num(s.ans)}${s.unit ? ` ${s.unit}` : ""}`,
        textHi: `${c.hi} निकालिए और ${s.hi} भी बताइए।`,
        textEn: `Find ${c.en} and also ${s.en}.`,
        solutionHi: c.sol };
    }),
    // Do vidyarthi: ek sahi, ek galat — sahi maan pehchano.
    mk((c, r) => {
      const delta = pick(r, [2, 3, 5, 8, 10]);
      const wrong = c.ans + (r() < 0.5 ? delta : -delta);
      if (wrong <= 0) return null;
      const firstRight = r() < 0.5;
      const x = firstRight ? c.ans : wrong, y = firstRight ? wrong : c.ans;
      return { answer: ansText(c),
        textHi: `दो विद्यार्थियों ने ${c.hi} के मान क्रमशः ${num(x)}${c.unit ? ` ${c.unit}` : ""} और ${num(y)}${c.unit ? ` ${c.unit}` : ""} लिखे। सही मान कितना है?`,
        textEn: `Two students wrote ${c.en} as ${num(x)}${c.unitEn ? ` ${c.unitEn}` : ""} and ${num(y)}${c.unitEn ? ` ${c.unitEn}` : ""}. What is the correct value?`,
        solutionHi: c.sol };
    }),
    // Kyon wala hissa (subjective): maan + karan.
    mk((c) => ({ answer: ansText(c),
      textHi: `${c.hi} निकालिए। साथ में यह भी लिखिए कि यह मान किस नियम से तय हुआ और क्यों।`,
      textEn: `Find ${c.en}. Also write which rule decides this value and why.`,
      solutionHi: c.sol })),
  ];
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ----------------------------------------------------------------
// rd10-01-t1 Euclid's Division Lemma (ch01)
// ----------------------------------------------------------------
const EUCLID_CORES: CoreFn[] = [
  // Shesh nikaalna; dusra maan bhagfal.
  (r, d) => { const b = ri(r, 7, 19 + d * 4), q = ri(r, 4, 14 + d * 3);
    const rem = ri(r, 1, b - 1), a = b * q + rem;
    return { hi: `${a} को ${b} से भाग देने पर शेषफल`,
      en: `the remainder when ${a} is divided by ${b}`,
      ans: rem, sol: `${a} = ${b} × ${q} + ${rem}, और 0 ≤ ${rem} < ${b}। इसलिए शेषफल ${rem} और भागफल ${q} है।`,
      second: { hi: "भागफल", en: "the quotient", ans: q } }; },
  // a = bq + r me q.
  (r, d) => { const b = ri(r, 9, 27 + d * 5), q = ri(r, 6, 21 + d * 4);
    const rem = ri(r, 0, b - 1), a = b * q + rem;
    return { hi: `${a} = ${b}q + ${rem} में q का मान`,
      en: `the value of q in ${a} = ${b}q + ${rem}`,
      ans: q, sol: `${a} − ${rem} = ${a - rem} और ${a - rem} ÷ ${b} = ${q}। इसलिए q = ${q} है।` }; },
  // Ulta: bhajak.
  (r, d) => { const b = ri(r, 11, 31 + d * 4), q = ri(r, 5, 16);
    const rem = ri(r, 2, b - 1), a = b * q + rem;
    return { hi: `उस भाजक का मान जिससे ${a} को भाग देने पर भागफल ${q} और शेषफल ${rem} आता है`,
      en: `the divisor when ${a} divided by it gives quotient ${q} and remainder ${rem}`,
      ans: b, sol: `भाजक = (${a} − ${rem}) ÷ ${q} = ${a - rem} ÷ ${q} = ${b}।` }; },
  // Euclid vidhi se HCF; dusra maan LCM.
  (r, d) => { const g = ri(r, 6, 15 + d * 3);
    const x = g * pick(r, [5, 7, 8, 11]), y = g * pick(r, [3, 4, 9, 13]);
    const a = Math.max(x, y), b = Math.min(x, y), h = gcd(a, b);
    const q1 = Math.floor(a / b), r1 = a - b * q1;
    return { hi: `यूक्लिड विभाजन विधि से ${a} और ${b} का HCF`,
      en: `the HCF of ${a} and ${b} by Euclid's division method`,
      ans: h, sol: `पहला चरण: ${a} = ${b} × ${q1} + ${r1}। इसी तरह आगे बढ़ने पर आखिरी अशून्य शेषफल ${h} आता है, इसलिए HCF = ${h} और LCM = ${a} × ${b} ÷ ${h} = ${(a * b) / h} है।`,
      second: { hi: "इनका LCM", en: "their LCM", ans: (a * b) / h } }; },
  // Sabse bada sambhav shesh.
  (r, d) => { const b = ri(r, 17, 49 + d * 8);
    return { hi: `किसी संख्या को ${b} से भाग देने पर सबसे बड़ा संभव शेषफल`,
      en: `the largest possible remainder when a number is divided by ${b}`,
      ans: b - 1, sol: `शेषफल भाजक से छोटा होता है, इसलिए सबसे बड़ा संभव शेषफल ${b} − 1 = ${b - 1} है।` }; },
  // Shabdik: samuh me bache; dusra maan samuh ginti.
  (r, d) => { const per = ri(r, 6, 14 + d * 2), groups = ri(r, 5, 15);
    const left = ri(r, 1, per - 1), total = per * groups + left;
    const n = namePair(r);
    return { hi: `${n.hi} के ${total} कंचों से ${per}-${per} के पूरे समूह बनाने पर बचे कंचों की संख्या`,
      en: `the number of marbles left when ${n.en}'s ${total} marbles are made into full groups of ${per}`,
      ans: left, sol: `${total} = ${per} × ${groups} + ${left}, इसलिए ${groups} पूरे समूह बनेंगे और ${left} कंचे बचेंगे।`,
      second: { hi: "पूरे समूहों की संख्या", en: "the number of full groups", ans: groups } }; },
  // Ulta: bhajya nikaalna.
  (r, d) => { const b = ri(r, 8, 24 + d * 3), q = ri(r, 7, 19);
    const rem = ri(r, 1, b - 1), a = b * q + rem;
    return { hi: `उस भाज्य का मान जिसमें भाजक ${b}, भागफल ${q} और शेषफल ${rem} है`,
      en: `the dividend when the divisor is ${b}, the quotient is ${q} and the remainder is ${rem}`,
      ans: a, sol: `भाज्य = ${b} × ${q} + ${rem} = ${b * q} + ${rem} = ${a}।` }; },
  // Shabdik: pankti me bache.
  (r, d) => { const per = ri(r, 9, 17 + d * 2), rows = ri(r, 6, 18);
    const left = ri(r, 1, per - 1), total = per * rows + left;
    return { hi: `${total} विद्यार्थियों को ${per}-${per} की पंक्तियों में खड़ा करने पर बचे विद्यार्थियों की संख्या`,
      en: `the number of students left over when ${total} students stand in rows of ${per}`,
      ans: left, sol: `${total} = ${per} × ${rows} + ${left}। पूरी पंक्तियाँ ${rows} और बचे विद्यार्थी ${left} हैं।`,
      second: { hi: "पूरी पंक्तियों की संख्या", en: "the number of full rows", ans: rows } }; },
];
const EUCLID_EXTRA: SubTemplate[] = [
  // Sam/visham roop pehchan.
  (r, d) => { const odd = pick(r, [true, false]);
    const q = ri(r, 15, 60 + d * 15), n = odd ? 2 * q + 1 : 2 * q;
    return { topicId: "rd10-01-t1", answer: odd ? "2q + 1" : "2q",
      textHi: `यूक्लिड प्रमेयिका से हर धनात्मक पूर्णांक 2q या 2q + 1 के रूप का होता है। संख्या ${n} किस रूप की है?`,
      textEn: `By Euclid's lemma every positive integer is of the form 2q or 2q + 1. Which form is ${n}?`,
      solutionHi: `${n} = 2 × ${q}${odd ? " + 1" : ""}, इसलिए यह ${odd ? "2q + 1 (विषम)" : "2q (सम)"} रूप की संख्या है।` }; },
  // Teen se bhaag ke roop.
  (r, d) => { const rem = pick(r, [0, 1, 2]);
    const q = ri(r, 12, 55 + d * 12), n = 3 * q + rem;
    const form = rem === 0 ? "3q" : `3q + ${rem}`;
    return { topicId: "rd10-01-t1", answer: form,
      textHi: `संख्या ${n} को 3q, 3q + 1 या 3q + 2 में से किस रूप में लिखा जा सकता है?`,
      textEn: `In which of the forms 3q, 3q + 1 or 3q + 2 can ${n} be written?`,
      solutionHi: `${n} = 3 × ${q}${rem ? ` + ${rem}` : ""}, इसलिए रूप ${form} है।` }; },
  // Fita kaatna (HCF shabdik).
  (r, d) => { const g = ri(r, 7, 16 + d * 2);
    const a = g * pick(r, [6, 8, 10, 12]), b = g * pick(r, [4, 5, 9, 11]);
    const h = gcd(a, b);
    return { topicId: "rd10-01-t1", answer: `${h} सेमी`,
      textHi: `${a} सेमी और ${b} सेमी लंबे दो फीते हैं। दोनों को बराबर लंबाई के सबसे बड़े टुकड़ों में काटना है, कोई हिस्सा बचे नहीं। हर टुकड़ा कितना लंबा होगा?`,
      textEn: `Two ribbons are ${a} cm and ${b} cm long. Both are cut into equal pieces of the greatest possible length with nothing left over. How long is each piece?`,
      solutionHi: `टुकड़े की लंबाई दोनों का HCF है। यूक्लिड विधि से HCF(${a}, ${b}) = ${h}, इसलिए हर टुकड़ा ${h} सेमी लंबा होगा।` }; },
  // Shesh bhajak se bada — galti ki wajah wala roop.
  (r, d) => { const b = ri(r, 9, 21 + d * 3), q = ri(r, 4, 12);
    const rem = ri(r, 1, b - 2), a = b * q + rem;
    return { topicId: "rd10-01-t1", answer: String(rem),
      textHi: `एक विद्यार्थी ने लिखा: ${a} = ${b} × ${q - 1} + ${rem + b}। यूक्लिड प्रमेयिका के अनुसार सही शेषफल कितना होना चाहिए और विद्यार्थी की गलती क्या है?`,
      textEn: `A student wrote ${a} = ${b} × ${q - 1} + ${rem + b}. By Euclid's lemma, what should the correct remainder be, and what is the student's mistake?`,
      solutionHi: `शेषफल भाजक ${b} से छोटा होना चाहिए, पर ${rem + b} बड़ा है — यही गलती है। सही रूप ${a} = ${b} × ${q} + ${rem} है, इसलिए शेषफल ${rem} है।` }; },
];


// ----------------------------------------------------------------
// rd10-01-t5 Decimal Expansions (ch01)
// ----------------------------------------------------------------
const DECIMAL_CORES: CoreFn[] = [
  // Samapt prasaran kitne dashamlav sthan par.
  (r, d) => { const m = ri(r, 1, 4), n = ri(r, 0, 3);
    const den = 2 ** m * 5 ** n, p = pick(r, [1, 3, 7, 9, 11, 13]);
    const places = Math.max(m, n);
    return { hi: `भिन्न ${p}/${den} के दशमलव प्रसार के समाप्त होने तक दशमलव स्थानों की संख्या`,
      en: `the number of decimal places after which the decimal expansion of ${p}/${den} terminates`,
      ans: places, sol: `हर ${den} = 2^${m} × 5^${n} है। दशमलव स्थानों की संख्या max(${m}, ${n}) = ${places} होगी।` }; },
  // Bhinn ka dashamlav maan (samapt wala).
  (r, d) => { const den = pick(r, [4, 5, 8, 10, 20, 25, 40, 50]);
    const p = ri(r, 1, den - 1);
    const g = gcd(p, den); const pp = p / g, dd = den / g;
    const val = Math.round((pp / dd) * 10000) / 10000;
    return { hi: `भिन्न ${pp}/${dd} का दशमलव मान`,
      en: `the decimal value of the fraction ${pp}/${dd}`,
      ans: val, sol: `${pp} ÷ ${dd} = ${val}। हर में केवल 2 और 5 के गुणनखंड हैं, इसलिए प्रसार समाप्त होता है।` }; },
  // Dashamlav se bhinn: har ka maan.
  (r, d) => { const den = pick(r, [8, 16, 20, 25, 40, 50, 125]);
    const p = pick(r, [1, 3, 7, 9, 11, 13, 17, 19]);
    const val = Math.round((p / den) * 10000) / 10000;
    return { hi: `दशमलव संख्या ${val} को सरलतम भिन्न p/q में लिखने पर q का मान`,
      en: `the value of q when the decimal ${val} is written as a fraction p/q in simplest form`,
      ans: den / gcd(p, den), sol: `${val} = ${p}/${den}। सरलतम रूप में हर ${den / gcd(p, den)} है।`,
      second: { hi: "p का मान", en: "the value of p", ans: p / gcd(p, den) } }; },
  // Har me 2 ki ghat.
  (r, d) => { const m = ri(r, 2, 6), n = ri(r, 1, 4);
    const den = 2 ** m * 5 ** n;
    return { hi: `हर ${den} के अभाज्य गुणनखंड में 2 की घात`,
      en: `the power of 2 in the prime factorisation of the denominator ${den}`,
      ans: m, sol: `${den} = 2^${m} × 5^${n}, इसलिए 2 की घात ${m} है।`,
      second: { hi: "5 की घात", en: "the power of 5", ans: n } }; },
  // Samapt hone ke liye har ko kis se guna karein (10^k banane ke liye).
  (r, d) => { const m = ri(r, 1, 4), n = ri(r, 0, m - 1);
    const den = 2 ** m * 5 ** n, mul = 5 ** (m - n);
    return { hi: `भिन्न 1/${den} के हर को 10 की घात बनाने के लिए जिस संख्या से गुणा करना होगा, उसका मान`,
      en: `the number by which the denominator of 1/${den} must be multiplied to make it a power of 10`,
      ans: mul, sol: `${den} = 2^${m} × 5^${n}। 10^${m} बनाने के लिए 5^${m - n} = ${mul} से गुणा करना होगा।` }; },
  // Aavarti prasaran me aavart ank ginti (1/7, 1/13 aadi).
  (r, d) => { const [den, period] = pick(r, [[3, 1], [7, 6], [9, 1], [11, 2], [13, 6], [17, 16], [27, 3], [37, 3]] as const);
    return { hi: `भिन्न 1/${den} के दशमलव प्रसार में दोहराए जाने वाले अंकों की संख्या`,
      en: `the number of repeating digits in the decimal expansion of 1/${den}`,
      ans: period, sol: `हर ${den} में 2 और 5 के अलावा अभाज्य गुणनखंड है, इसलिए प्रसार असमाप्त आवर्ती है और आवर्त में ${period} अंक दोहराए जाते हैं।` }; },
  // Shabdik: 1/x samapt hoga to sthan, warna aavart — sthan ginti wala roop.
  (r, d) => { const m = ri(r, 2, 5), n = ri(r, 1, 4);
    const den = 2 ** m * 5 ** n, places = Math.max(m, n);
    const name = namePair(r);
    return { hi: `${name.hi} ने भिन्न 3/${den} का दशमलव प्रसार लिखा। प्रसार समाप्त होने तक दशमलव के बाद अंकों की संख्या`,
      en: `the number of digits after the decimal point before the expansion of 3/${den} terminates, as written by ${name.en}`,
      ans: places, sol: `हर ${den} = 2^${m} × 5^${n} है, इसलिए प्रसार ${places} दशमलव स्थानों पर समाप्त होगा।` }; },
  // Do bhinn me kaun samapt — sthan wala sankhya roop.
  (r, d) => { const m = ri(r, 1, 3), n = ri(r, 1, 3);
    const den = 2 ** m * 5 ** n;
    return { hi: `भिन्न 7/${den} को दशमलव में बदलने पर दशमलव बिंदु के बाद आए कुल अंकों की संख्या`,
      en: `the total number of digits after the decimal point when 7/${den} is written as a decimal`,
      ans: Math.max(m, n), sol: `हर ${den} = 2^${m} × 5^${n}। दशमलव स्थान max(${m}, ${n}) = ${Math.max(m, n)} होंगे।` }; },
];
const DECIMAL_EXTRA: SubTemplate[] = [
  // Samapt ya asamaapt pehchan.
  (r, d) => { const term = pick(r, [true, false]);
    const den = term ? pick(r, [16, 25, 40, 64, 125, 200])
      : pick(r, [6, 12, 15, 21, 24, 35, 45]);
    const p = pick(r, [1, 3, 7, 11]);
    return { topicId: "rd10-01-t5",
      answer: term ? "समाप्त" : "असमाप्त आवर्ती",
      textHi: `भिन्न ${p}/${den} का दशमलव प्रसार समाप्त होगा या असमाप्त आवर्ती होगा? कारण सहित बताइए।`,
      textEn: `Will the decimal expansion of ${p}/${den} terminate or be non-terminating repeating? Give the reason.`,
      solutionHi: term
        ? `हर ${den} के अभाज्य गुणनखंड केवल 2 और 5 हैं, इसलिए प्रसार समाप्त होगा।`
        : `हर ${den} में 2 और 5 के अलावा अभाज्य गुणनखंड है, इसलिए प्रसार असमाप्त आवर्ती होगा।` }; },
  // Kathan: har me 3 ho to samapt nahi.
  (r, d) => { const den = pick(r, [12, 18, 24, 30, 36, 48]);
    return { topicId: "rd10-01-t5", answer: "नहीं",
      textHi: `कथन की जाँच कीजिए: "भिन्न 5/${den} का दशमलव प्रसार समाप्त होगा।" कथन सही है या गलत — हाँ या नहीं में उत्तर दीजिए।`,
      textEn: `Check the statement: "The decimal expansion of 5/${den} will terminate." Is it correct? Answer yes or no.`,
      solutionHi: `हर ${den} में अभाज्य गुणनखंड 3 भी है, इसलिए प्रसार समाप्त नहीं होगा। कथन गलत है।` }; },
];


// ----------------------------------------------------------------
// rd10-02-t3 Division Algorithm (ch02)
// ----------------------------------------------------------------
const DIVALG_CORES: CoreFn[] = [
  // (x - a) se bhaag par shesh = p(a).
  (r, d) => { const a = ri(r, 2, 6 + d), b = ri(r, -9, 9) || 4, c = ri(r, -12, 12) || 5;
    const rem = a * a + b * a + c;
    return { hi: `बहुपद p(x) = x² ${b >= 0 ? "+" : "−"} ${Math.abs(b)}x ${c >= 0 ? "+" : "−"} ${Math.abs(c)} को (x − ${a}) से भाग देने पर शेषफल`,
      en: `the remainder when the polynomial p(x) = x² ${b >= 0 ? "+" : "−"} ${Math.abs(b)}x ${c >= 0 ? "+" : "−"} ${Math.abs(c)} is divided by (x − ${a})`,
      ans: rem, sol: `शेषफल प्रमेय से शेषफल p(${a}) है। p(${a}) = ${a * a} ${b >= 0 ? "+" : "−"} ${Math.abs(b * a)} ${c >= 0 ? "+" : "−"} ${Math.abs(c)} = ${rem}।` }; },
  // (x + a) se bhaag par shesh = p(-a).
  (r, d) => { const a = ri(r, 2, 7), b = ri(r, 2, 11), c = ri(r, 3, 20);
    const rem = a * a - b * a + c;
    return { hi: `बहुपद x² + ${b}x + ${c} को (x + ${a}) से भाग देने पर शेषफल`,
      en: `the remainder when x² + ${b}x + ${c} is divided by (x + ${a})`,
      ans: rem, sol: `शेषफल p(−${a}) है। p(−${a}) = ${a * a} − ${b * a} + ${c} = ${rem}।` }; },
  // Ghan bahupad ka shesh.
  (r, d) => { const a = ri(r, 1, 4), b = ri(r, -6, 6) || 3, c = ri(r, -8, 8) || -2, e = ri(r, -10, 10) || 6;
    const rem = a ** 3 + b * a * a + c * a + e;
    return { hi: `बहुपद x³ ${b >= 0 ? "+" : "−"} ${Math.abs(b)}x² ${c >= 0 ? "+" : "−"} ${Math.abs(c)}x ${e >= 0 ? "+" : "−"} ${Math.abs(e)} को (x − ${a}) से भाग देने पर शेषफल`,
      en: `the remainder when x³ ${b >= 0 ? "+" : "−"} ${Math.abs(b)}x² ${c >= 0 ? "+" : "−"} ${Math.abs(c)}x ${e >= 0 ? "+" : "−"} ${Math.abs(e)} is divided by (x − ${a})`,
      ans: rem, sol: `शेषफल p(${a}) = ${a ** 3} ${b >= 0 ? "+" : "−"} ${Math.abs(b * a * a)} ${c >= 0 ? "+" : "−"} ${Math.abs(c * a)} ${e >= 0 ? "+" : "−"} ${Math.abs(e)} = ${rem} है।` }; },
  // Shesh shunya hone ke liye k.
  (r, d) => { const a = ri(r, 2, 8), b = ri(r, 2, 10);
    const k = -(a * a + b * a);
    return { hi: `बहुपद x² + ${b}x + k को (x − ${a}) से भाग देने पर शेषफल शून्य हो, इसके लिए k का मान`,
      en: `the value of k for which x² + ${b}x + k leaves remainder zero on division by (x − ${a})`,
      ans: k, sol: `शेषफल p(${a}) = ${a * a} + ${b * a} + k = ${a * a + b * a} + k। यह शून्य हो तो k = ${k}।` }; },
  // Bhagfal ka sthir pad: (x² + bx + c) ÷ (x - a), bhagfal x + (a+b).
  (r, d) => { const a = ri(r, 2, 7), b = ri(r, -8, 9) || 3, c = ri(r, -15, 15) || 7;
    const constTerm = a + b, rem = a * a + b * a + c;
    return { hi: `बहुपद x² ${b >= 0 ? "+" : "−"} ${Math.abs(b)}x ${c >= 0 ? "+" : "−"} ${Math.abs(c)} को (x − ${a}) से भाग देने पर भागफल का अचर पद`,
      en: `the constant term of the quotient when x² ${b >= 0 ? "+" : "−"} ${Math.abs(b)}x ${c >= 0 ? "+" : "−"} ${Math.abs(c)} is divided by (x − ${a})`,
      ans: constTerm, sol: `भाग देने पर भागफल x ${constTerm >= 0 ? "+" : "−"} ${Math.abs(constTerm)} और शेषफल ${rem} आता है। अचर पद ${constTerm} है।`,
      second: { hi: "शेषफल", en: "the remainder", ans: rem } }; },
  // Bhagfal ki ghat.
  (r, d) => { const deg = pick(r, [3, 4, 5]), gdeg = pick(r, [1, 2]);
    return { hi: `घात ${deg} के बहुपद को घात ${gdeg} के बहुपद से भाग देने पर भागफल की घात`,
      en: `the degree of the quotient when a polynomial of degree ${deg} is divided by a polynomial of degree ${gdeg}`,
      ans: deg - gdeg, sol: `भागफल की घात = भाज्य की घात − भाजक की घात = ${deg} − ${gdeg} = ${deg - gdeg}।` }; },
  // p(x) = g(x)q(x) + r me r ka maan (diya gaya roop).
  (r, d) => { const a = ri(r, 2, 6), b = ri(r, 3, 9), rem = ri(r, 1, 15);
    // p(x) = (x-a)(x+b) + rem = x² + (b-a)x + (rem - ab)
    const mid = b - a, c = rem - a * b;
    return { hi: `बहुपद x² ${mid >= 0 ? "+" : "−"} ${Math.abs(mid)}x ${c >= 0 ? "+" : "−"} ${Math.abs(c)} को (x − ${a}) से भाग देने पर शेषफल`,
      en: `the remainder when x² ${mid >= 0 ? "+" : "−"} ${Math.abs(mid)}x ${c >= 0 ? "+" : "−"} ${Math.abs(c)} is divided by (x − ${a})`,
      ans: rem, sol: `p(${a}) = ${a * a} ${mid >= 0 ? "+" : "−"} ${Math.abs(mid * a)} ${c >= 0 ? "+" : "−"} ${Math.abs(c)} = ${rem}। यही शेषफल है।` }; },
  // Shabdik: shesh pramey se gunankhand jaanch, shesh maan.
  (r, d) => { const a = ri(r, 2, 9), b = a + ri(r, 1, 6);
    const c = ri(r, 2, 12);
    // p(x) = (x-a)(x-b) + c, shesh (x-a) par c.
    const mid = -(a + b), con = a * b + c;
    const name = namePair(r);
    return { hi: `${name.hi} ने बहुपद x² − ${a + b}x + ${con} को (x − ${a}) से भाग दिया। शेषफल का मान`,
      en: `the remainder when ${name.en} divides x² − ${a + b}x + ${con} by (x − ${a})`,
      ans: c, sol: `शेषफल p(${a}) = ${a * a} − ${(a + b) * a} + ${con} = ${c} है।` }; },
];
const DIVALG_EXTRA: SubTemplate[] = [
  // Gunankhand hai ya nahi.
  (r, d) => { const a = ri(r, 2, 8), b = ri(r, 2, 9);
    const isFactor = pick(r, [true, false]);
    const con = isFactor ? -a * b : -a * b + ri(r, 2, 9);
    return { topicId: "rd10-02-t3", answer: isFactor ? "हाँ" : "नहीं",
      textHi: `क्या (x − ${a}) बहुपद x² ${b - a >= 0 ? "−" : "+"} ${Math.abs(b - a)}x ${con >= 0 ? "+" : "−"} ${Math.abs(con)} का गुणनखंड है? हाँ या नहीं में उत्तर दीजिए।`,
      textEn: `Is (x − ${a}) a factor of x² ${b - a >= 0 ? "−" : "+"} ${Math.abs(b - a)}x ${con >= 0 ? "+" : "−"} ${Math.abs(con)}? Answer yes or no.`,
      solutionHi: `p(${a}) = ${a * a} ${b - a >= 0 ? "−" : "+"} ${Math.abs((b - a) * a)} ${con >= 0 ? "+" : "−"} ${Math.abs(con)} = ${a * a - (b - a) * a + con}। ${isFactor ? "शेषफल शून्य है, इसलिए गुणनखंड है।" : "शेषफल शून्य नहीं है, इसलिए गुणनखंड नहीं है।"}` }; },
];

// ----------------------------------------------------------------
// rd10-02-t4 Factorisation of Polynomials (ch02)
// ----------------------------------------------------------------
const FACTOR_CORES: CoreFn[] = [
  // x² + bx + c ke bade shunyak.
  (r, d) => { const a = ri(r, 2, 9 + d), b = ri(r, 1, a - 1);
    const mid = -(a + b), con = a * b;
    return { hi: `बहुपद x² − ${a + b}x + ${con} के गुणनखंड करने पर बड़ा शून्यक`,
      en: `the larger zero of x² − ${a + b}x + ${con} after factorisation`,
      ans: a, sol: `x² − ${a + b}x + ${con} = (x − ${a})(x − ${b})। शून्यक ${a} और ${b} हैं, बड़ा ${a} है।`,
      second: { hi: "छोटा शून्यक", en: "the smaller zero", ans: b } }; },
  // x² + bx - c ke shunyak (ek rinatmak).
  (r, d) => { const a = ri(r, 3, 11), b = ri(r, 1, a - 1);
    const mid = a - b, con = -a * b;
    return { hi: `बहुपद x² ${mid >= 0 ? "+" : "−"} ${Math.abs(mid)}x − ${a * b} के गुणनखंड करने पर धनात्मक शून्यक`,
      en: `the positive zero of x² ${mid >= 0 ? "+" : "−"} ${Math.abs(mid)}x − ${a * b} after factorisation`,
      ans: b, sol: `x² ${mid >= 0 ? "+" : "−"} ${Math.abs(mid)}x − ${a * b} = (x + ${a})(x − ${b})। शून्यक −${a} और ${b} हैं, धनात्मक ${b} है।`,
      second: { hi: "ऋणात्मक शून्यक", en: "the negative zero", ans: -a } }; },
  // 2x² + bx + c ka gunankhand, shunyak.
  (r, d) => { const a = ri(r, 2, 8), b = ri(r, 1, 7);
    // (2x - a)(x - b) = 2x² - (a + 2b)x + ab ; shunyak a/2, b
    const mid = a + 2 * b, con = a * b;
    return { hi: `बहुपद 2x² − ${mid}x + ${con} के गुणनखंड करने पर पूर्णांक शून्यक`,
      en: `the integer zero of 2x² − ${mid}x + ${con} after factorisation`,
      ans: b, sol: `2x² − ${mid}x + ${con} = (2x − ${a})(x − ${b})। शून्यक ${frac(a, 2)} और ${b} हैं, पूर्णांक शून्यक ${b} है।` }; },
  // a² - b² roop: x² - k² ke shunyak.
  (r, d) => { const k = ri(r, 4, 15 + d * 2);
    return { hi: `बहुपद x² − ${k * k} के गुणनखंड करने पर धनात्मक शून्यक`,
      en: `the positive zero of x² − ${k * k} after factorisation`,
      ans: k, sol: `x² − ${k * k} = (x − ${k})(x + ${k})। शून्यक ${k} और −${k} हैं।` }; },
  // Samuh banakar: x³ + ax² + bx + ab = (x+a)(x²+b).
  (r, d) => { const a = ri(r, 2, 9), b = pick(r, [4, 9, 16, 25]);
    return { hi: `बहुपद x³ + ${a}x² + ${b}x + ${a * b} के गुणनखंड करने पर वास्तविक शून्यक`,
      en: `the real zero of x³ + ${a}x² + ${b}x + ${a * b} after factorisation`,
      ans: -a, sol: `समूह बनाकर: x²(x + ${a}) + ${b}(x + ${a}) = (x + ${a})(x² + ${b})। वास्तविक शून्यक −${a} है।` }; },
  // k ka maan jisse (x - a) gunankhand ho.
  (r, d) => { const a = ri(r, 2, 7), b = ri(r, 2, 9);
    const k = -(a * a - b * a);
    return { hi: `बहुपद x² − ${b}x + k का एक गुणनखंड (x − ${a}) हो, इसके लिए k का मान`,
      en: `the value of k for which (x − ${a}) is a factor of x² − ${b}x + k`,
      ans: k, sol: `x = ${a} रखने पर ${a * a} − ${b * a} + k = 0, इसलिए k = ${k}।` }; },
  // Gunankhand me sthir pad: (x + a)(x + b) kholne par.
  (r, d) => { const a = ri(r, 3, 12), b = ri(r, 2, 11);
    return { hi: `गुणनखंडों (x + ${a}) और (x + ${b}) को गुणा करने पर बने बहुपद का अचर पद`,
      en: `the constant term of the polynomial formed by multiplying (x + ${a}) and (x + ${b})`,
      ans: a * b, sol: `(x + ${a})(x + ${b}) = x² + ${a + b}x + ${a * b}। अचर पद ${a * b} है।`,
      second: { hi: "x का गुणांक", en: "the coefficient of x", ans: a + b } }; },
  // Madhya pad todna: do sankhyaen jinka yog b, gunanphal c — badi sankhya.
  (r, d) => { const a = ri(r, 4, 13), b = ri(r, 2, a - 1);
    return { hi: `बहुपद x² + ${a + b}x + ${a * b} का मध्य पद तोड़ने के लिए चुनी गई दो संख्याओं में बड़ी संख्या`,
      en: `the larger of the two numbers chosen to split the middle term of x² + ${a + b}x + ${a * b}`,
      ans: a, sol: `दो संख्याएँ ${a} और ${b} हैं: योग ${a + b} और गुणनफल ${a * b}। बड़ी संख्या ${a} है।`,
      second: { hi: "छोटी संख्या", en: "the smaller number", ans: b } }; },
];
const FACTOR_EXTRA: SubTemplate[] = [
  // Poora gunankhand likhna (subjective roop, jawab gunankhand).
  (r, d) => { const a = ri(r, 2, 9), b = ri(r, 1, 8);
    return { topicId: "rd10-02-t4", answer: `(x + ${a})(x + ${b})`,
      textHi: `बहुपद x² + ${a + b}x + ${a * b} के गुणनखंड कीजिए।`,
      textEn: `Factorise the polynomial x² + ${a + b}x + ${a * b}.`,
      solutionHi: `मध्य पद ${a}x + ${b}x तोड़कर: x(x + ${a}) + ${b}(x + ${a}) = (x + ${a})(x + ${b})।` }; },
];


// ----------------------------------------------------------------
// rd10-03-t4 Cross-Multiplication Method (ch03)
// ----------------------------------------------------------------
const CROSS_CORES: CoreFn[] = [
  // Yugm hal, x ka maan; dusra y.
  (r, d) => { const x = ri(r, 7, 18), y = ri(r, 5, 15);
    const a1 = ri(r, 1, 4), b1 = ri(r, 1, 4), a2 = ri(r, 1, 5), b2 = ri(r, 1, 3);
    if (a1 * b2 === a2 * b1) return CROSS_CORES[0](r, d);
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
    return { hi: `समीकरण युग्म ${a1}x + ${b1}y = ${c1} और ${a2}x + ${b2}y = ${c2} को वज्र-गुणन विधि से हल करने पर x का मान`,
      en: `the value of x when the pair ${a1}x + ${b1}y = ${c1} and ${a2}x + ${b2}y = ${c2} is solved by the cross-multiplication method`,
      ans: x, sol: `वज्र-गुणन विधि से x = ${x} और y = ${y} मिलता है। जाँच: ${a1} × ${x} + ${b1} × ${y} = ${c1} और ${a2} × ${x} + ${b2} × ${y} = ${c2}।`,
      second: { hi: "y का मान", en: "the value of y", ans: y } }; },
  // Yugm hal, y ka maan (ghataav wale samikaran).
  (r, d) => { const x = ri(r, 9, 20), y = ri(r, 6, 16);
    const a1 = ri(r, 2, 5), b1 = ri(r, 1, 3), a2 = ri(r, 1, 4), b2 = ri(r, 1, 4);
    if (a1 * b2 === -a2 * b1) return CROSS_CORES[1](r, d);
    const c1 = a1 * x - b1 * y, c2 = a2 * x + b2 * y;
    return { hi: `समीकरण युग्म ${a1}x − ${b1}y = ${c1} और ${a2}x + ${b2}y = ${c2} का हल करने पर y का मान`,
      en: `the value of y in the solution of the pair ${a1}x − ${b1}y = ${c1} and ${a2}x + ${b2}y = ${c2}`,
      ans: y, sol: `वज्र-गुणन विधि से y = ${y} और x = ${x} मिलता है। जाँच दोनों समीकरणों में मान रखकर हो जाती है।`,
      second: { hi: "x का मान", en: "the value of x", ans: x } }; },
  // x + y aur x - y ka maan.
  (r, d) => { const x = ri(r, 10, 22), y = ri(r, 4, x - 1);
    const s = x + y, diff = x - y;
    return { hi: `समीकरण युग्म x + y = ${s} और x − y = ${diff} के हल में x का मान`,
      en: `the value of x in the solution of the pair x + y = ${s} and x − y = ${diff}`,
      ans: x, sol: `वज्र-गुणन या जोड़ने से 2x = ${s + diff}, इसलिए x = ${x} और y = ${y} है।`,
      second: { hi: "y का मान", en: "the value of y", ans: y } }; },
  // Har (denominator) a1b2 - a2b1 ka maan.
  (r, d) => { const a1 = ri(r, 2, 6), b1 = ri(r, 1, 5), a2 = ri(r, 1, 5), b2 = ri(r, 2, 6);
    const den = a1 * b2 - a2 * b1;
    if (den === 0) return CROSS_CORES[3](r, d);
    return { hi: `समीकरणों ${a1}x + ${b1}y = ${ri(r, 5, 20)} और ${a2}x + ${b2}y = ${ri(r, 5, 20)} पर वज्र-गुणन विधि लगाने पर हर a₁b₂ − a₂b₁ का मान`,
      en: `the value of the denominator a₁b₂ − a₂b₁ in the cross-multiplication method for the equations with coefficients ${a1}, ${b1} and ${a2}, ${b2}`,
      ans: den, sol: `a₁b₂ − a₂b₁ = ${a1} × ${b2} − ${a2} × ${b1} = ${a1 * b2} − ${a2 * b1} = ${den}।` }; },
  // Shabdik: do sankhyaen.
  (r, d) => { const x = ri(r, 9, 20), y = ri(r, 5, 14);
    const a = ri(r, 2, 4), b = ri(r, 1, 3);
    const c1 = x + y, c2 = a * x - b * y;
    return { hi: `दो संख्याओं का योग ${c1} है और पहली संख्या के ${a} गुने में से दूसरी के ${b} गुने घटाने पर ${c2} बचता है। पहली संख्या का मान`,
      en: `the first of two numbers whose sum is ${c1} and ${a} times the first minus ${b} times the second is ${c2}`,
      ans: x, sol: `x + y = ${c1} और ${a}x − ${b}y = ${c2} हल करने पर x = ${x}, y = ${y} मिलता है।`,
      second: { hi: "दूसरी संख्या", en: "the second number", ans: y } }; },
  // Shabdik: kalam-copy daam.
  (r, d) => { const pen = ri(r, 5, 15), copy = ri(r, 20, 45);
    const a1 = ri(r, 2, 5), b1 = ri(r, 1, 3), a2 = ri(r, 1, 3), b2 = ri(r, 2, 4);
    if (a1 * b2 === a2 * b1) return CROSS_CORES[5](r, d);
    const t1 = a1 * pen + b1 * copy, t2 = a2 * pen + b2 * copy;
    const name = namePair(r);
    return { hi: `${name.hi} ने ${a1} कलम और ${b1} कॉपी के ₹${t1} दिए, जबकि ${a2} कलम और ${b2} कॉपी के ₹${t2} लगते हैं। एक कलम का दाम`,
      en: `the price of one pen when ${a1} pens and ${b1} notebooks cost ₹${t1} and ${a2} pens and ${b2} notebooks cost ₹${t2}`,
      ans: pen, unit: "रुपये", unitEn: "rupees",
      sol: `कलम = x, कॉपी = y मानकर ${a1}x + ${b1}y = ${t1} और ${a2}x + ${b2}y = ${t2} हल करने पर x = ${pen}, y = ${copy} मिलता है।`,
      second: { hi: "एक कॉपी का दाम", en: "the price of one notebook", ans: copy, unit: "रुपये" } }; },
  // Bhinn roop: x/a + y/b wala saral yugm.
  (r, d) => { const x = ri(r, 8, 18), y = ri(r, 5, 14);
    const s = x + y, diff = x - y;
    return { hi: `समीकरण युग्म x + y = ${s} और x − y = ${diff} के हल में x + 2y का मान`,
      en: `the value of x + 2y in the solution of the pair x + y = ${s} and x − y = ${diff}`,
      ans: x + 2 * y, sol: `हल x = ${x}, y = ${y} है, इसलिए x + 2y = ${x} + ${2 * y} = ${x + 2 * y}।` }; },
  // k ka maan jisse yugm ka ek hi hal ho / na ho — har shunya wala.
  (r, d) => { const a1 = ri(r, 2, 5), b1 = ri(r, 1, 4), k = ri(r, 2, 6);
    // a2 = k*a1? Nahi: yugm a1x + b1y = c, kx + (k*b1/a1)y... saral:
    // dusra samikaran k guna pehla ho to anant hal. k ka maan puchho.
    const c = ri(r, 6, 15);
    return { hi: `समीकरण युग्म ${a1}x + ${b1}y = ${c} और ${k * a1}x + ${k * b1}y = ${k * c} में दूसरे समीकरण का अचर पद`,
      en: `the constant term of the second equation in the pair ${a1}x + ${b1}y = ${c} and ${k * a1}x + ${k * b1}y = ${k * c}`,
      ans: k * c, sol: `दूसरा समीकरण पहले का ${k} गुना है, इसलिए दोनों एक ही रेखा हैं और हल अनंत हैं। अचर पद ${k * c} है।`,
      second: { hi: "दूसरा समीकरण पहले का कितने गुना है, वह संख्या", en: "the multiple of the first equation that gives the second", ans: k } }; },
  // Shabdik: umr wala yugm.
  (r, d) => { const father = ri(r, 38, 55), son = ri(r, 10, 20);
    const s = father + son, diff = father - son;
    return { hi: `पिता और पुत्र की आयु का योग ${s} वर्ष है और अंतर ${diff} वर्ष है। पिता की आयु`,
      en: `the father's age when the sum of the father's and son's ages is ${s} years and the difference is ${diff} years`,
      ans: father, unit: "वर्ष", unitEn: "years",
      sol: `x + y = ${s} और x − y = ${diff} हल करने पर x = ${father}, y = ${son} मिलता है।`,
      second: { hi: "पुत्र की आयु", en: "the son's age", ans: son, unit: "वर्ष" } }; },
  // Bhinn yugm: 1/x + 1/y roop ka saral maan.
  (r, d) => { const x = ri(r, 6, 15), y = ri(r, 4, 12);
    const a = ri(r, 2, 4), b = ri(r, 1, 3);
    const c1 = x + y, c2 = a * x + b * y;
    if (a === b) return CROSS_CORES[9](r, d);
    return { hi: `समीकरण युग्म x + y = ${c1} और ${a}x + ${b}y = ${c2} के हल में xy का मान`,
      en: `the value of xy in the solution of the pair x + y = ${c1} and ${a}x + ${b}y = ${c2}`,
      ans: x * y, sol: `हल x = ${x}, y = ${y} है, इसलिए xy = ${x} × ${y} = ${x * y}।` }; },
];
const CROSS_EXTRA: SubTemplate[] = [
  // Hal ka prakar pehchan.
  (r, d) => { const kind = pick(r, ["unique", "infinite", "none"] as const);
    const a1 = ri(r, 2, 5), b1 = ri(r, 1, 4), c1 = ri(r, 6, 16), k = ri(r, 2, 4);
    const a2 = kind === "unique" ? a1 + 1 : k * a1;
    const b2 = kind === "unique" ? b1 + 2 : k * b1;
    const c2 = kind === "infinite" ? k * c1 : kind === "none" ? k * c1 + 3 : c1 + 5;
    const ans = kind === "unique" ? "एक अद्वितीय हल" : kind === "infinite" ? "अनंत हल" : "कोई हल नहीं";
    return { topicId: "rd10-03-t4", answer: ans,
      textHi: `समीकरण युग्म ${a1}x + ${b1}y = ${c1} और ${a2}x + ${b2}y = ${c2} के हलों की प्रकृति क्या है?`,
      textEn: `What is the nature of solutions of the pair ${a1}x + ${b1}y = ${c1} and ${a2}x + ${b2}y = ${c2}?`,
      solutionHi: kind === "unique"
        ? `a₁/a₂ ≠ b₁/b₂ है, इसलिए एक अद्वितीय हल है।`
        : kind === "infinite"
          ? `a₁/a₂ = b₁/b₂ = c₁/c₂ है, इसलिए अनंत हल हैं।`
          : `a₁/a₂ = b₁/b₂ ≠ c₁/c₂ है, इसलिए कोई हल नहीं है।` }; },
];

// ----------------------------------------------------------------
// rd10-04-t2 Completing the Square (ch04)
// ----------------------------------------------------------------
const COMPLETE_CORES: CoreFn[] = [
  // x² + bx me jodne wali sankhya (b/2)².
  (r, d) => { const half = ri(r, 2, 12), b = 2 * half;
    return { hi: `x² + ${b}x को पूर्ण वर्ग बनाने के लिए जोड़ी जाने वाली संख्या`,
      en: `the number to be added to x² + ${b}x to make it a perfect square`,
      ans: half * half, sol: `x के गुणांक ${b} का आधा ${half} है, उसका वर्ग ${half * half} जोड़ने पर (x + ${half})² बनता है।` }; },
  // x² - bx me jodne wali sankhya.
  (r, d) => { const half = ri(r, 3, 13), b = 2 * half;
    return { hi: `x² − ${b}x को पूर्ण वर्ग बनाने के लिए जोड़ी जाने वाली संख्या`,
      en: `the number to be added to x² − ${b}x to make it a perfect square`,
      ans: half * half, sol: `गुणांक ${b} का आधा ${half}, वर्ग ${half * half}। x² − ${b}x + ${half * half} = (x − ${half})²।` }; },
  // (x + a)² = k² roop se bada mool.
  (r, d) => { const a = ri(r, 2, 9), k = ri(r, 3, 12);
    // x² + 2ax + a² - k² = 0, mool -a+k, -a-k
    const con = a * a - k * k;
    return { hi: `समीकरण x² + ${2 * a}x ${con >= 0 ? "+" : "−"} ${Math.abs(con)} = 0 को पूर्ण वर्ग विधि से हल करने पर बड़ा मूल`,
      en: `the larger root of x² + ${2 * a}x ${con >= 0 ? "+" : "−"} ${Math.abs(con)} = 0 by completing the square`,
      ans: -a + k, sol: `(x + ${a})² = ${k * k}, इसलिए x + ${a} = ±${k}। मूल ${-a + k} और ${-a - k} हैं, बड़ा ${-a + k} है।`,
      second: { hi: "छोटा मूल", en: "the smaller root", ans: -a - k } }; },
  // (x - a)² = k² roop se dhanaatmak mool.
  (r, d) => { const a = ri(r, 3, 10), k = ri(r, 2, a - 1);
    const con = a * a - k * k;
    return { hi: `समीकरण x² − ${2 * a}x + ${con} = 0 का बड़ा मूल`,
      en: `the larger root of x² − ${2 * a}x + ${con} = 0`,
      ans: a + k, sol: `(x − ${a})² = ${k * k}, इसलिए x = ${a} ± ${k}। मूल ${a + k} और ${a - k} हैं।`,
      second: { hi: "छोटा मूल", en: "the smaller root", ans: a - k } }; },
  // 2x² + bx + c ko poorn varg roop me: (x + a)² ka a.
  (r, d) => { const a = ri(r, 2, 8), k = ri(r, 3, 10);
    // 2(x+a)² = 2k² => 2x² + 4ax + 2a² - 2k² = 0
    const con = 2 * a * a - 2 * k * k;
    return { hi: `समीकरण 2x² + ${4 * a}x ${con >= 0 ? "+" : "−"} ${Math.abs(con)} = 0 को पूर्ण वर्ग विधि से हल करने पर बड़ा मूल`,
      en: `the larger root of 2x² + ${4 * a}x ${con >= 0 ? "+" : "−"} ${Math.abs(con)} = 0 by completing the square`,
      ans: -a + k, sol: `2 से भाग देकर (x + ${a})² = ${k * k} मिलता है। मूल ${-a + k} और ${-a - k} हैं।`,
      second: { hi: "छोटा मूल", en: "the smaller root", ans: -a - k } }; },
  // x² + bx + c = (x + a)² + m me m ka maan.
  (r, d) => { const a = ri(r, 2, 10), m = ri(r, 1, 20);
    const b = 2 * a, c = a * a + m;
    return { hi: `बहुपद x² + ${b}x + ${c} को (x + ${a})² + m के रूप में लिखने पर m का मान`,
      en: `the value of m when x² + ${b}x + ${c} is written as (x + ${a})² + m`,
      ans: m, sol: `(x + ${a})² = x² + ${b}x + ${a * a}। ${c} − ${a * a} = ${m}, इसलिए m = ${m}।` }; },
  // Shabdik: varg ki bhuja badhana.
  (r, d) => { const side = ri(r, 5, 15), inc = ri(r, 2, 6);
    const area = (side + inc) ** 2;
    return { hi: `एक वर्ग की भुजा x मीटर है। भुजा ${inc} मीटर बढ़ाने पर क्षेत्रफल ${area} वर्ग मीटर हो जाता है। x का मान`,
      en: `the side x of a square when increasing the side by ${inc} m makes the area ${area} square metres`,
      ans: side, unit: "मीटर", unitEn: "metres",
      sol: `(x + ${inc})² = ${area}, इसलिए x + ${inc} = ${side + inc} और x = ${side} मीटर।` }; },
  // Do moolon ka yog/antar poorn varg roop se.
  (r, d) => { const a = ri(r, 2, 9), k = ri(r, 3, 11);
    const con = a * a - k * k;
    return { hi: `समीकरण x² − ${2 * a}x ${con >= 0 ? "+" : "−"} ${Math.abs(con)} = 0 के दोनों मूलों का अंतर`,
      en: `the difference of the two roots of x² − ${2 * a}x ${con >= 0 ? "+" : "−"} ${Math.abs(con)} = 0`,
      ans: 2 * k, sol: `(x − ${a})² = ${k * k} से मूल ${a + k} और ${a - k} हैं। अंतर ${2 * k} है।`,
      second: { hi: "दोनों मूलों का योग", en: "the sum of the roots", ans: 2 * a } }; },
];
const COMPLETE_EXTRA: SubTemplate[] = [
  // Poorn varg roop likhna.
  (r, d) => { const a = ri(r, 2, 11), m = ri(r, 1, 15);
    const b = 2 * a, c = a * a + m;
    return { topicId: "rd10-04-t2", answer: `(x + ${a})² + ${m}`,
      textHi: `बहुपद x² + ${b}x + ${c} को पूर्ण वर्ग के रूप में लिखिए।`,
      textEn: `Write x² + ${b}x + ${c} in completed-square form.`,
      solutionHi: `x² + ${b}x + ${c} = (x + ${a})² + ${m}, क्योंकि (x + ${a})² = x² + ${b}x + ${a * a} और ${c} − ${a * a} = ${m}।` }; },
];


// ----------------------------------------------------------------
// rd10-06-t3 Area of Triangle (ch07)
// ----------------------------------------------------------------
const AREA_TRI_CORES: CoreFn[] = [
  // Teen bindu se kshetrafal (aadhar x-aksh par).
  (r, d) => { const base = ri(r, 6, 16), h = ri(r, 4, 14), x = ri(r, 1, 8);
    const area = (base * h) / 2;
    return { hi: `बिंदुओं (0, 0), (${base}, 0) और (${x}, ${h}) से बने त्रिभुज का क्षेत्रफल`,
      en: `the area of the triangle with vertices (0, 0), (${base}, 0) and (${x}, ${h})`,
      ans: area, unit: "वर्ग इकाई", unitEn: "square units",
      sol: `आधार ${base} इकाई और ऊँचाई ${h} इकाई है। क्षेत्रफल = (1/2) × ${base} × ${h} = ${area} वर्ग इकाई।` }; },
  // Aam teen bindu, kshetrafal sutra se.
  (r, d) => { const x1 = ri(r, 1, 6), y1 = ri(r, 1, 6);
    const dx = ri(r, 4, 10), dy = ri(r, 3, 9);
    const x2 = x1 + dx, y2 = y1, x3 = x1 + ri(r, 0, dx), y3 = y1 + dy;
    const area = (dx * dy) / 2;
    return { hi: `त्रिभुज के शीर्ष (${x1}, ${y1}), (${x2}, ${y2}) और (${x3}, ${y3}) हैं। त्रिभुज का क्षेत्रफल`,
      en: `the area of the triangle with vertices (${x1}, ${y1}), (${x2}, ${y2}) and (${x3}, ${y3})`,
      ans: area, unit: "वर्ग इकाई", unitEn: "square units",
      sol: `क्षेत्रफल सूत्र से क्षेत्रफल = (1/2)|${x1}(${y2} − ${y3}) + ${x2}(${y3} − ${y1}) + ${x3}(${y1} − ${y2})| = ${area} वर्ग इकाई।` }; },
  // Sanrekh bindu: k ka maan.
  (r, d) => { const x1 = ri(r, 1, 5), y1 = ri(r, 2, 7);
    const dx = pick(r, [2, 3, 4]), dy = pick(r, [1, 2, 3]);
    const x2 = x1 + dx, y2 = y1 + dy, x3 = x1 + 2 * dx, k = y1 + 2 * dy;
    return { hi: `बिंदु (${x1}, ${y1}), (${x2}, ${y2}) और (${x3}, k) संरेख हों, इसके लिए k का मान`,
      en: `the value of k for which the points (${x1}, ${y1}), (${x2}, ${y2}) and (${x3}, k) are collinear`,
      ans: k, sol: `संरेख बिंदुओं से बने त्रिभुज का क्षेत्रफल शून्य होता है। क्षेत्रफल सूत्र से k = ${k} मिलता है।` }; },
  // Kshetrafal diya, unchai nikaalna.
  (r, d) => { const base = pick(r, [8, 10, 12, 14, 16, 20]), h = ri(r, 5, 15);
    const area = (base * h) / 2;
    return { hi: `त्रिभुज के शीर्ष (0, 0), (${base}, 0) और (3, h) हैं और क्षेत्रफल ${area} वर्ग इकाई है। h का मान`,
      en: `the value of h when the triangle with vertices (0, 0), (${base}, 0) and (3, h) has area ${area} square units`,
      ans: h, sol: `क्षेत्रफल = (1/2) × ${base} × h = ${area}, इसलिए h = ${h}।` }; },
  // Chaturbhuj ka kshetrafal (aayat roop bindu).
  (r, d) => { const l = ri(r, 6, 15), w = ri(r, 4, 12);
    return { hi: `बिंदुओं (0, 0), (${l}, 0), (${l}, ${w}) और (0, ${w}) से बने चतुर्भुज का क्षेत्रफल`,
      en: `the area of the quadrilateral with vertices (0, 0), (${l}, 0), (${l}, ${w}) and (0, ${w})`,
      ans: l * w, unit: "वर्ग इकाई", unitEn: "square units",
      sol: `यह ${l} × ${w} का आयत है। क्षेत्रफल = ${l} × ${w} = ${l * w} वर्ग इकाई।` }; },
  // Kshetrafal ka doguna (nirdharak maan).
  (r, d) => { const base = ri(r, 7, 18), h = ri(r, 5, 15);
    return { hi: `बिंदुओं (1, 1), (${1 + base}, 1) और (4, ${1 + h}) से बने त्रिभुज के क्षेत्रफल का दोगुना`,
      en: `twice the area of the triangle with vertices (1, 1), (${1 + base}, 1) and (4, ${1 + h})`,
      ans: base * h, sol: `आधार ${base} और ऊँचाई ${h} है। क्षेत्रफल = ${base * h / 2} वर्ग इकाई, दोगुना ${base * h} है।` }; },
  // Madhya bindu se bane chhote tribhuj ka kshetrafal (chauthai).
  (r, d) => { const base = pick(r, [8, 12, 16, 20]), h = pick(r, [6, 8, 10, 12]);
    const area = (base * h) / 2, small = area / 4;
    return { hi: `त्रिभुज के शीर्ष (0, 0), (${base}, 0) और (0, ${h}) हैं। भुजाओं के मध्य-बिंदुओं को जोड़ने से बने बीच वाले त्रिभुज का क्षेत्रफल`,
      en: `the area of the middle triangle formed by joining the midpoints of the sides of the triangle with vertices (0, 0), (${base}, 0) and (0, ${h})`,
      ans: small, unit: "वर्ग इकाई", unitEn: "square units",
      sol: `पूरे त्रिभुज का क्षेत्रफल ${area} वर्ग इकाई है। मध्य-बिंदुओं वाला त्रिभुज उसका चौथाई होता है: ${small} वर्ग इकाई।` }; },
  // Shabdik: kheth tribhujakar hissa.
  (r, d) => { const base = ri(r, 20, 60), h = ri(r, 15, 45);
    const area = (base * h) / 2;
    return { hi: `एक त्रिभुजाकार खेत का आधार ${base} मीटर और ऊँचाई ${h} मीटर है। खेत का क्षेत्रफल`,
      en: `the area of a triangular field with base ${base} m and height ${h} m`,
      ans: area, unit: "वर्ग मीटर", unitEn: "square metres",
      sol: `क्षेत्रफल = (1/2) × ${base} × ${h} = ${area} वर्ग मीटर।` }; },
];
const AREA_TRI_EXTRA: SubTemplate[] = [
  // Sanrekh jaanch.
  (r, d) => { const collinear = pick(r, [true, false]);
    const x1 = ri(r, 1, 4), y1 = ri(r, 1, 5);
    const dx = pick(r, [2, 3]), dy = pick(r, [1, 2]);
    const x2 = x1 + dx, y2 = y1 + dy, x3 = x1 + 2 * dx;
    const y3 = y1 + 2 * dy + (collinear ? 0 : ri(r, 2, 5));
    return { topicId: "rd10-06-t3", answer: collinear ? "हाँ" : "नहीं",
      textHi: `क्या बिंदु (${x1}, ${y1}), (${x2}, ${y2}) और (${x3}, ${y3}) संरेख हैं? हाँ या नहीं में उत्तर दीजिए।`,
      textEn: `Are the points (${x1}, ${y1}), (${x2}, ${y2}) and (${x3}, ${y3}) collinear? Answer yes or no.`,
      solutionHi: collinear
        ? `इनसे बने त्रिभुज का क्षेत्रफल शून्य आता है, इसलिए बिंदु संरेख हैं।`
        : `इनसे बने त्रिभुज का क्षेत्रफल शून्य नहीं आता, इसलिए बिंदु संरेख नहीं हैं।` }; },
];

// ----------------------------------------------------------------
// rd10-06-t4 Centroid (ch07)
// ----------------------------------------------------------------
const CENTROID_CORES: CoreFn[] = [
  // Kendrak ke nirdeshankon ka yog.
  (r, d) => { const gx = ri(r, 3, 9), gy = ri(r, 3, 9);
    const x1 = ri(r, 0, 6), y1 = ri(r, 0, 6), x2 = ri(r, 4, 12), y2 = ri(r, 0, 6);
    const x3 = 3 * gx - x1 - x2, y3 = 3 * gy - y1 - y2;
    return { hi: `त्रिभुज के शीर्ष (${x1}, ${y1}), (${x2}, ${y2}) और (${x3}, ${y3}) हैं। केंद्रक के निर्देशांकों का योग`,
      en: `the sum of the coordinates of the centroid of the triangle with vertices (${x1}, ${y1}), (${x2}, ${y2}) and (${x3}, ${y3})`,
      ans: gx + gy, sol: `केंद्रक ((${x1} + ${x2} + ${x3})/3, (${y1} + ${y2} + ${y3})/3) = (${gx}, ${gy}) है। योग ${gx + gy} है।`,
      second: { hi: "केंद्रक का x-निर्देशांक", en: "the x-coordinate of the centroid", ans: gx } }; },
  // Kendrak ka x-nirdeshank.
  (r, d) => { const gx = ri(r, 4, 11), gy = ri(r, 2, 8);
    const x1 = ri(r, 0, 8), y1 = ri(r, 1, 7), x2 = ri(r, 2, 10), y2 = ri(r, 0, 6);
    const x3 = 3 * gx - x1 - x2, y3 = 3 * gy - y1 - y2;
    return { hi: `शीर्षों (${x1}, ${y1}), (${x2}, ${y2}) और (${x3}, ${y3}) वाले त्रिभुज के केंद्रक का x-निर्देशांक`,
      en: `the x-coordinate of the centroid of the triangle with vertices (${x1}, ${y1}), (${x2}, ${y2}) and (${x3}, ${y3})`,
      ans: gx, sol: `केंद्रक का x-निर्देशांक (${x1} + ${x2} + ${x3})/3 = ${3 * gx}/3 = ${gx} है।`,
      second: { hi: "केंद्रक का y-निर्देशांक", en: "the y-coordinate of the centroid", ans: gy } }; },
  // Do shirsh + kendrak se teesra shirsh (x).
  (r, d) => { const gx = ri(r, 3, 9), gy = ri(r, 3, 9);
    const x1 = ri(r, 0, 7), y1 = ri(r, 0, 7), x2 = ri(r, 3, 11), y2 = ri(r, 1, 8);
    const x3 = 3 * gx - x1 - x2, y3 = 3 * gy - y1 - y2;
    return { hi: `त्रिभुज के दो शीर्ष (${x1}, ${y1}) और (${x2}, ${y2}) हैं और केंद्रक (${gx}, ${gy}) है। तीसरे शीर्ष का x-निर्देशांक`,
      en: `the x-coordinate of the third vertex of a triangle whose two vertices are (${x1}, ${y1}) and (${x2}, ${y2}) and whose centroid is (${gx}, ${gy})`,
      ans: x3, sol: `तीसरा शीर्ष (3 × ${gx} − ${x1} − ${x2}, 3 × ${gy} − ${y1} − ${y2}) = (${x3}, ${y3}) है।`,
      second: { hi: "तीसरे शीर्ष का y-निर्देशांक", en: "the y-coordinate of the third vertex", ans: y3 } }; },
  // Kendrak mul bindu par: teesra shirsh.
  (r, d) => { const x1 = ri(r, 2, 9), y1 = ri(r, 1, 8), x2 = ri(r, -8, -2), y2 = ri(r, 2, 9);
    const x3 = -x1 - x2, y3 = -y1 - y2;
    return { hi: `त्रिभुज के दो शीर्ष (${x1}, ${y1}) और (${x2}, ${y2}) हैं और केंद्रक मूल बिंदु पर है। तीसरे शीर्ष के निर्देशांकों का योग`,
      en: `the sum of the coordinates of the third vertex of a triangle with vertices (${x1}, ${y1}) and (${x2}, ${y2}) whose centroid is at the origin`,
      ans: x3 + y3, sol: `केंद्रक मूल बिंदु है, इसलिए तीसरा शीर्ष (−${x1} − (${x2}), −${y1} − ${y2}) = (${x3}, ${y3}) है। योग ${x3 + y3} है।` }; },
  // Madhya rekha par kendrak ka anupaat: lambai ke hisse.
  (r, d) => { const unit = ri(r, 3, 9), median = 3 * unit;
    return { hi: `त्रिभुज की एक माध्यिका ${median} सेमी लंबी है। केंद्रक शीर्ष से कितनी दूरी पर होगा, उसका मान`,
      en: `the distance of the centroid from the vertex when a median of the triangle is ${median} cm long`,
      ans: 2 * unit, unit: "सेमी", unitEn: "cm",
      sol: `केंद्रक माध्यिका को 2:1 के अनुपात में बाँटता है। शीर्ष से दूरी (2/3) × ${median} = ${2 * unit} सेमी है।`,
      second: { hi: "केंद्रक से भुजा के मध्य-बिंदु की दूरी", en: "the distance from the centroid to the midpoint of the side", ans: unit, unit: "सेमी" } }; },
  // Kendrak se madhy bindu ki doori di, poori madhya rekha.
  (r, d) => { const unit = ri(r, 4, 12);
    return { hi: `केंद्रक से भुजा के मध्य-बिंदु की दूरी ${unit} सेमी है। पूरी माध्यिका की लंबाई`,
      en: `the length of the whole median when the distance from the centroid to the midpoint of the side is ${unit} cm`,
      ans: 3 * unit, unit: "सेमी", unitEn: "cm",
      sol: `केंद्रक माध्यिका को 2:1 में बाँटता है। छोटा भाग ${unit} सेमी है, इसलिए पूरी माध्यिका 3 × ${unit} = ${3 * unit} सेमी है।` }; },
  // Saral shirsh: (0,0), (a,0), (0,b) ka kendrak yog.
  (r, d) => { const gx = ri(r, 3, 10), gy = ri(r, 2, 9);
    const a = 3 * gx, b = 3 * gy;
    return { hi: `त्रिभुज के शीर्ष (0, 0), (${a}, 0) और (0, ${b}) हैं। केंद्रक के निर्देशांकों का योग`,
      en: `the sum of the coordinates of the centroid of the triangle with vertices (0, 0), (${a}, 0) and (0, ${b})`,
      ans: gx + gy, sol: `केंद्रक ((0 + ${a} + 0)/3, (0 + 0 + ${b})/3) = (${gx}, ${gy}) है। योग ${gx + gy} है।` }; },
  // Kendrak diya, shirshon ke x ka yog.
  (r, d) => { const gx = ri(r, 5, 14), gy = ri(r, 4, 12);
    return { hi: `किसी त्रिभुज का केंद्रक (${gx}, ${gy}) है। तीनों शीर्षों के x-निर्देशांकों का योग`,
      en: `the sum of the x-coordinates of the three vertices of a triangle whose centroid is (${gx}, ${gy})`,
      ans: 3 * gx, sol: `केंद्रक का x-निर्देशांक शीर्षों के x का औसत होता है, इसलिए योग 3 × ${gx} = ${3 * gx} है।`,
      second: { hi: "तीनों शीर्षों के y-निर्देशांकों का योग", en: "the sum of the y-coordinates of the vertices", ans: 3 * gy } }; },
];
const CENTROID_EXTRA: SubTemplate[] = [
  // Kendrak ke nirdeshank likhna.
  (r, d) => { const gx = ri(r, 2, 8), gy = ri(r, 2, 8);
    const x1 = ri(r, 0, 6), y1 = ri(r, 0, 6), x2 = ri(r, 3, 10), y2 = ri(r, 0, 6);
    const x3 = 3 * gx - x1 - x2, y3 = 3 * gy - y1 - y2;
    return { topicId: "rd10-06-t4", answer: `(${gx}, ${gy})`,
      textHi: `त्रिभुज के शीर्ष (${x1}, ${y1}), (${x2}, ${y2}) और (${x3}, ${y3}) हैं। केंद्रक के निर्देशांक ज्ञात कीजिए।`,
      textEn: `Find the coordinates of the centroid of the triangle with vertices (${x1}, ${y1}), (${x2}, ${y2}) and (${x3}, ${y3}).`,
      solutionHi: `केंद्रक ((${x1} + ${x2} + ${x3})/3, (${y1} + ${y2} + ${y3})/3) = (${gx}, ${gy}) है।` }; },
];


// ----------------------------------------------------------------
// rd10-07-t4 Areas of Similar Triangles (ch06)
// ----------------------------------------------------------------
const SIM_AREA_CORES: CoreFn[] = [
  // Bhuja anupaat se kshetrafal anupaat ka ansh.
  (r, d) => { const [p, q] = pick(r, [[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 7]] as const);
    const unit = ri(r, 4, 14), area1 = p * p * unit, area2 = q * q * unit;
    return { hi: `दो समरूप त्रिभुजों की संगत भुजाओं का अनुपात ${p}:${q} है। पहले त्रिभुज का क्षेत्रफल ${area1} वर्ग सेमी है। दूसरे त्रिभुज का क्षेत्रफल`,
      en: `the area of the second of two similar triangles whose corresponding sides are in the ratio ${p}:${q}, when the first has area ${area1} square cm`,
      ans: area2, unit: "वर्ग सेमी", unitEn: "square cm",
      sol: `क्षेत्रफलों का अनुपात भुजाओं के अनुपात का वर्ग होता है: ${p}²:${q}² = ${p * p}:${q * q}। दूसरा क्षेत्रफल ${area2} वर्ग सेमी है।` }; },
  // Ek ka kshetrafal diya, dusre ka.
  (r, d) => { const [p, q] = pick(r, [[2, 3], [3, 4], [3, 5], [4, 5]] as const);
    const unit = ri(r, 5, 15), area1 = p * p * unit, area2 = q * q * unit;
    return { hi: `दो समरूप त्रिभुजों की संगत भुजाओं का अनुपात ${p}:${q} है। छोटे त्रिभुज का क्षेत्रफल ${area1} वर्ग सेमी है। बड़े त्रिभुज का क्षेत्रफल`,
      en: `the area of the larger of two similar triangles with corresponding sides in the ratio ${p}:${q}, when the smaller has area ${area1} square cm`,
      ans: area2, unit: "वर्ग सेमी", unitEn: "square cm",
      sol: `क्षेत्रफलों का अनुपात ${p * p}:${q * q} है। बड़ा क्षेत्रफल = ${area1} × ${q * q}/${p * p} = ${area2} वर्ग सेमी।` }; },
  // Kshetrafal anupaat se bhuja anupaat.
  (r, d) => { const [p, q] = pick(r, [[3, 5], [4, 7], [5, 6], [2, 7], [6, 11]] as const);
    const k = ri(r, 3, 7), side1 = p * k, side2 = q * k;
    return { hi: `दो समरूप त्रिभुजों के क्षेत्रफलों का अनुपात ${p * p}:${q * q} है। पहले त्रिभुज की एक भुजा ${side1} सेमी है। दूसरे त्रिभुज की संगत भुजा`,
      en: `the corresponding side of the second of two similar triangles whose areas are in the ratio ${p * p}:${q * q}, when a side of the first is ${side1} cm`,
      ans: side2, unit: "सेमी", unitEn: "cm",
      sol: `भुजाओं का अनुपात क्षेत्रफल अनुपात का वर्गमूल होता है: √${p * p}:√${q * q} = ${p}:${q}। संगत भुजा ${side2} सेमी है।` }; },
  // Unchai anupaat se kshetrafal.
  (r, d) => { const [p, q] = pick(r, [[2, 3], [3, 4], [4, 5], [5, 8]] as const);
    const unit = ri(r, 6, 16), area1 = p * p * unit;
    return { hi: `दो समरूप त्रिभुजों की संगत ऊँचाइयों का अनुपात ${p}:${q} है। पहले त्रिभुज का क्षेत्रफल ${area1} वर्ग सेमी है। दूसरे त्रिभुज का क्षेत्रफल`,
      en: `the area of the second of two similar triangles whose corresponding altitudes are in the ratio ${p}:${q}, when the first has area ${area1} square cm`,
      ans: q * q * unit, unit: "वर्ग सेमी", unitEn: "square cm",
      sol: `क्षेत्रफलों का अनुपात ऊँचाइयों के अनुपात का वर्ग है: ${p * p}:${q * q}। दूसरा क्षेत्रफल ${q * q * unit} वर्ग सेमी है।` }; },
  // Bhuja di, dusri bhuja kshetrafal se.
  (r, d) => { const [p, q] = pick(r, [[2, 3], [3, 4], [3, 5], [4, 7]] as const);
    const k = ri(r, 2, 6), side1 = p * k, side2 = q * k;
    return { hi: `दो समरूप त्रिभुजों के क्षेत्रफलों का अनुपात ${p * p}:${q * q} है। छोटे त्रिभुज की एक भुजा ${side1} सेमी है। बड़े त्रिभुज की संगत भुजा`,
      en: `the corresponding side of the larger of two similar triangles with areas in the ratio ${p * p}:${q * q}, when a side of the smaller is ${side1} cm`,
      ans: side2, unit: "सेमी", unitEn: "cm",
      sol: `भुजाओं का अनुपात ${p}:${q} है। संगत भुजा = ${side1} × ${q}/${p} = ${side2} सेमी।` }; },
  // DE || BC wala kshetrafal anupaat (ADE : ABC).
  (r, d) => { const [p, q] = pick(r, [[2, 5], [3, 5], [3, 7], [4, 7], [5, 8]] as const);
    const unit = ri(r, 5, 14), areaABC = q * q * unit;
    return { hi: `त्रिभुज ABC में DE ∥ BC है और AD:AB = ${p}:${q} है। त्रिभुज ABC का क्षेत्रफल ${areaABC} वर्ग सेमी है। त्रिभुज ADE का क्षेत्रफल`,
      en: `the area of triangle ADE when DE ∥ BC in triangle ABC, AD:AB = ${p}:${q} and the area of ABC is ${areaABC} square cm`,
      ans: p * p * unit, unit: "वर्ग सेमी", unitEn: "square cm",
      sol: `△ADE ~ △ABC और भुजा अनुपात ${p}:${q} है, इसलिए क्षेत्रफल अनुपात ${p * p}:${q * q} है। ADE का क्षेत्रफल ${p * p * unit} वर्ग सेमी है।` }; },
  // Parimap anupaat kshetrafal se.
  (r, d) => { const [p, q] = pick(r, [[3, 4], [5, 7], [4, 9], [6, 7]] as const);
    const k = ri(r, 3, 8), per1 = p * k;
    return { hi: `दो समरूप त्रिभुजों के क्षेत्रफलों का अनुपात ${p * p}:${q * q} है। छोटे त्रिभुज का परिमाप ${per1} सेमी है। बड़े त्रिभुज का परिमाप`,
      en: `the perimeter of the larger of two similar triangles with areas in the ratio ${p * p}:${q * q}, when the smaller has perimeter ${per1} cm`,
      ans: q * k, unit: "सेमी", unitEn: "cm",
      sol: `परिमापों का अनुपात भुजाओं के अनुपात ${p}:${q} के बराबर होता है। बड़ा परिमाप = ${per1} × ${q}/${p} = ${q * k} सेमी।` }; },
  // Shabdik: photo bada karna.
  (r, d) => { const k = pick(r, [2, 3, 4]);
    const area = ri(r, 12, 60);
    return { hi: `एक त्रिभुजाकार फोटो की हर भुजा ${k} गुनी करके बड़ी फोटो बनाई गई। छोटी फोटो का क्षेत्रफल ${area} वर्ग सेमी है। बड़ी फोटो का क्षेत्रफल`,
      en: `the area of an enlarged triangular photo when every side is made ${k} times and the small photo has area ${area} square cm`,
      ans: area * k * k, unit: "वर्ग सेमी", unitEn: "square cm",
      sol: `भुजाएँ ${k} गुनी होने पर क्षेत्रफल ${k}² = ${k * k} गुना होता है: ${area} × ${k * k} = ${area * k * k} वर्ग सेमी।` }; },
  // Naksha paimana shabdik.
  (r, d) => { const k = pick(r, [10, 20, 25, 50]);
    const mapArea = ri(r, 8, 40);
    return { hi: `एक नक्शे में त्रिभुजाकार प्लॉट का क्षेत्रफल ${mapArea} वर्ग सेमी दिखता है। नक्शे का पैमाना 1 सेमी = ${k} मीटर है। असली प्लॉट का क्षेत्रफल`,
      en: `the actual area of a triangular plot shown as ${mapArea} square cm on a map with scale 1 cm = ${k} m`,
      ans: mapArea * k * k, unit: "वर्ग मीटर", unitEn: "square metres",
      sol: `लंबाइयाँ ${k} गुनी हैं, इसलिए क्षेत्रफल ${k}² = ${k * k} गुना होगा: ${mapArea} × ${k * k} = ${mapArea * k * k} वर्ग मीटर।` }; },
  // Madhya bindu tribhuj ka kshetrafal (chauthai, anupaat se).
  (r, d) => { const unit = ri(r, 6, 20), area = 4 * unit;
    return { hi: `त्रिभुज ABC का क्षेत्रफल ${area} वर्ग सेमी है। भुजाओं के मध्य-बिंदुओं को जोड़ने से बने त्रिभुज का क्षेत्रफल`,
      en: `the area of the triangle formed by joining the midpoints of the sides of triangle ABC whose area is ${area} square cm`,
      ans: unit, unit: "वर्ग सेमी", unitEn: "square cm",
      sol: `मध्य-बिंदुओं वाला त्रिभुज मूल त्रिभुज के समरूप है और भुजा अनुपात 1:2 है, इसलिए क्षेत्रफल चौथाई: ${area} ÷ 4 = ${unit} वर्ग सेमी।` }; },
];
const SIM_AREA_EXTRA: SubTemplate[] = [
  // Kshetrafal anupaat likhna.
  (r, d) => { const [p, q] = pick(r, [[2, 3], [3, 5], [4, 5], [5, 6]] as const);
    return { topicId: "rd10-07-t4", answer: `${p * p}:${q * q}`,
      textHi: `दो समरूप त्रिभुजों की संगत भुजाओं का अनुपात ${p}:${q} है। उनके क्षेत्रफलों का अनुपात ज्ञात कीजिए।`,
      textEn: `The corresponding sides of two similar triangles are in the ratio ${p}:${q}. Find the ratio of their areas.`,
      solutionHi: `क्षेत्रफलों का अनुपात = (${p}/${q})² = ${p * p}:${q * q}।` }; },
];

// ----------------------------------------------------------------
// rd10-07-t5 Pythagoras Theorem (ch06)
// ----------------------------------------------------------------
const PYTH_CORES: CoreFn[] = [
  // Karn nikaalna.
  (r, d) => { const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15], [12, 16, 20], [20, 21, 29]] as const);
    const k = ri(r, 1, 3);
    return { hi: `समकोण त्रिभुज की दो भुजाएँ ${a * k} सेमी और ${b * k} सेमी हैं। कर्ण की लंबाई`,
      en: `the hypotenuse of a right triangle with legs ${a * k} cm and ${b * k} cm`,
      ans: c * k, unit: "सेमी", unitEn: "cm",
      sol: `कर्ण² = ${a * k}² + ${b * k}² = ${(a * k) ** 2 + (b * k) ** 2}, इसलिए कर्ण = ${c * k} सेमी।` }; },
  // Dusri bhuja nikaalna.
  (r, d) => { const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 40, 41], [12, 35, 37]] as const);
    const k = ri(r, 1, 3);
    return { hi: `समकोण त्रिभुज का कर्ण ${c * k} सेमी और एक भुजा ${a * k} सेमी है। दूसरी भुजा की लंबाई`,
      en: `the other leg of a right triangle with hypotenuse ${c * k} cm and one leg ${a * k} cm`,
      ans: b * k, unit: "सेमी", unitEn: "cm",
      sol: `दूसरी भुजा² = ${c * k}² − ${a * k}² = ${(c * k) ** 2 - (a * k) ** 2}, इसलिए भुजा = ${b * k} सेमी।` }; },
  // Seedhi wala shabdik.
  (r, d) => { const [a, b, c] = pick(r, [[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]] as const);
    return { hi: `एक सीढ़ी दीवार से ${a} मीटर दूर रखी है और दीवार पर ${b} मीटर ऊँचाई तक पहुँचती है। सीढ़ी की लंबाई`,
      en: `the length of a ladder placed ${a} m from a wall and reaching ${b} m up the wall`,
      ans: c, unit: "मीटर", unitEn: "metres",
      sol: `सीढ़ी कर्ण है: लंबाई² = ${a}² + ${b}² = ${a * a + b * b}, इसलिए लंबाई = ${c} मीटर।` }; },
  // Aayat ka vikarn.
  (r, d) => { const [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [12, 16, 20]] as const);
    const k = ri(r, 2, 5);
    return { hi: `${a * k} सेमी लंबे और ${b * k} सेमी चौड़े आयत के विकर्ण की लंबाई`,
      en: `the diagonal of a rectangle ${a * k} cm long and ${b * k} cm wide`,
      ans: c * k, unit: "सेमी", unitEn: "cm",
      sol: `विकर्ण² = ${a * k}² + ${b * k}² = ${(a * k) ** 2 + (b * k) ** 2}, इसलिए विकर्ण = ${c * k} सेमी।` }; },
  // Samabahu tribhuj ki unchai ka varg.
  (r, d) => { const side = pick(r, [6, 8, 10, 12, 14, 16, 20]);
    const h2 = side * side - (side / 2) ** 2;
    return { hi: `भुजा ${side} सेमी वाले समबाहु त्रिभुज की ऊँचाई का वर्ग`,
      en: `the square of the altitude of an equilateral triangle of side ${side} cm`,
      ans: h2, sol: `ऊँचाई² = ${side}² − ${side / 2}² = ${side * side} − ${(side / 2) ** 2} = ${h2}।` }; },
  // Do binduon ke beech doori (Pythagoras roop).
  (r, d) => { const [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]] as const);
    const x1 = ri(r, 0, 5), y1 = ri(r, 0, 5);
    return { hi: `बिंदुओं (${x1}, ${y1}) और (${x1 + a}, ${y1 + b}) के बीच की दूरी`,
      en: `the distance between the points (${x1}, ${y1}) and (${x1 + a}, ${y1 + b})`,
      ans: c, unit: "इकाई", unitEn: "units",
      sol: `दूरी² = ${a}² + ${b}² = ${a * a + b * b}, इसलिए दूरी = ${c} इकाई।` }; },
  // Samkon hai ya nahi — sabse badi bhuja ka varg.
  (r, d) => { const [a, b, c] = pick(r, [[5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]] as const);
    return { hi: `त्रिभुज की भुजाएँ ${a} सेमी, ${b} सेमी और ${c} सेमी हैं। सबसे बड़ी भुजा का वर्ग`,
      en: `the square of the longest side of a triangle with sides ${a} cm, ${b} cm and ${c} cm`,
      ans: c * c, sol: `सबसे बड़ी भुजा ${c} सेमी है, उसका वर्ग ${c * c} है। ${a}² + ${b}² = ${a * a + b * b} भी ${c * c} है, इसलिए त्रिभुज समकोण है।`,
      second: { hi: "छोटी दो भुजाओं के वर्गों का योग", en: "the sum of squares of the two shorter sides", ans: a * a + b * b } }; },
  // Varg ka vikarn ka varg.
  (r, d) => { const side = ri(r, 5, 18);
    return { hi: `भुजा ${side} सेमी वाले वर्ग के विकर्ण का वर्ग`,
      en: `the square of the diagonal of a square of side ${side} cm`,
      ans: 2 * side * side, sol: `विकर्ण² = ${side}² + ${side}² = ${2 * side * side}।` }; },
];
const PYTH_EXTRA: SubTemplate[] = [
  // Samkon jaanch.
  (r, d) => { const right = pick(r, [true, false]);
    const [a, b, c] = right
      ? pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [9, 12, 15]] as const)
      : pick(r, [[4, 5, 7], [6, 7, 10], [5, 6, 9], [7, 8, 12]] as const);
    return { topicId: "rd10-07-t5", answer: right ? "हाँ" : "नहीं",
      textHi: `क्या भुजाओं ${a} सेमी, ${b} सेमी और ${c} सेमी वाला त्रिभुज समकोण त्रिभुज है? हाँ या नहीं में उत्तर दीजिए।`,
      textEn: `Is the triangle with sides ${a} cm, ${b} cm and ${c} cm a right triangle? Answer yes or no.`,
      solutionHi: right
        ? `${a}² + ${b}² = ${a * a + b * b} = ${c}², इसलिए त्रिभुज समकोण है।`
        : `${a}² + ${b}² = ${a * a + b * b} और ${c}² = ${c * c}। दोनों बराबर नहीं हैं, इसलिए त्रिभुज समकोण नहीं है।` }; },
];


// ----------------------------------------------------------------
// rd10-08-t2 Theorems on Tangents (ch10)
// ----------------------------------------------------------------
const TANGENT_CORES: CoreFn[] = [
  // Bahya bindu se sparsh rekha ki lambai.
  (r, d) => { const [a, b, c] = pick(r, [[5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15]] as const);
    const k = ri(r, 1, 3);
    return { hi: `वृत्त की त्रिज्या ${a * k} सेमी है और केंद्र से ${c * k} सेमी दूर स्थित बिंदु से खींची गई स्पर्श रेखा की लंबाई`,
      en: `the length of the tangent from a point ${c * k} cm from the centre of a circle of radius ${a * k} cm`,
      ans: b * k, unit: "सेमी", unitEn: "cm",
      sol: `स्पर्श बिंदु पर त्रिज्या स्पर्श रेखा पर लंब होती है। स्पर्श लंबाई² = ${c * k}² − ${a * k}² = ${(c * k) ** 2 - (a * k) ** 2}, इसलिए लंबाई ${b * k} सेमी है।` }; },
  // Kendra se doori nikaalna.
  (r, d) => { const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [20, 21, 29]] as const);
    const k = ri(r, 2, 4);
    return { hi: `वृत्त की त्रिज्या ${a * k} सेमी है और बाहरी बिंदु से स्पर्श रेखा की लंबाई ${b * k} सेमी है। केंद्र से उस बिंदु की दूरी`,
      en: `the distance from the centre to an external point when the radius is ${a * k} cm and the tangent length is ${b * k} cm`,
      ans: c * k, unit: "सेमी", unitEn: "cm",
      sol: `दूरी² = ${a * k}² + ${b * k}² = ${(a * k) ** 2 + (b * k) ** 2}, इसलिए दूरी ${c * k} सेमी है।` }; },
  // Do sparsh rekhaen barabar.
  (r, d) => { const len = ri(r, 9, 28);
    return { hi: `बाहरी बिंदु P से वृत्त पर दो स्पर्श रेखाएँ PA और PB खींची गईं। PA = ${len} सेमी है। PB की लंबाई`,
      en: `the length of PB when two tangents PA and PB are drawn from an external point P and PA = ${len} cm`,
      ans: len, unit: "सेमी", unitEn: "cm",
      sol: `बाहरी बिंदु से खींची गई दो स्पर्श रेखाएँ बराबर होती हैं, इसलिए PB = PA = ${len} सेमी।` }; },
  // Sparsh bindu par kon + dusra kon.
  (r, d) => { const ang = pick(r, [25, 30, 35, 40, 50, 55, 65]);
    return { hi: `वृत्त के केंद्र O से स्पर्श बिंदु T तक त्रिज्या OT है और TP स्पर्श रेखा है। ∠OTP का मान`,
      en: `the measure of angle OTP where OT is the radius to the point of contact T and TP is the tangent`,
      ans: 90, unit: "°", unitEn: "°",
      sol: `स्पर्श बिंदु पर त्रिज्या स्पर्श रेखा पर लंब होती है, इसलिए ∠OTP = 90°।`,
      second: { hi: `${ang}° के पूरक कोण का मान`, en: `the complement of ${ang}°`, ans: 90 - ang, unit: "°" } }; },
  // Jyaa ki lambai kendra se doori se.
  (r, d) => { const [a, b, c] = pick(r, [[5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25]] as const);
    const k = ri(r, 1, 3);
    return { hi: `त्रिज्या ${c * k} सेमी वाले वृत्त में केंद्र से ${a * k} सेमी दूर स्थित जीवा की लंबाई`,
      en: `the length of a chord at a distance of ${a * k} cm from the centre of a circle of radius ${c * k} cm`,
      ans: 2 * b * k, unit: "सेमी", unitEn: "cm",
      sol: `आधी जीवा² = ${c * k}² − ${a * k}² = ${(c * k) ** 2 - (a * k) ** 2}, आधी जीवा ${b * k} सेमी। पूरी जीवा ${2 * b * k} सेमी है।` }; },
  // Parigat chaturbhuj: bhujaon ka sambandh.
  (r, d) => { const ab = ri(r, 8, 16), bc = ri(r, 9, 18), cd = ri(r, 7, 15);
    const da = ab + cd - bc;
    if (da <= 2) return TANGENT_CORES[5](r, d);
    return { hi: `वृत्त के परिगत चतुर्भुज ABCD में AB = ${ab} सेमी, BC = ${bc} सेमी और CD = ${cd} सेमी है। DA की लंबाई`,
      en: `the length of DA in a quadrilateral ABCD circumscribing a circle with AB = ${ab} cm, BC = ${bc} cm and CD = ${cd} cm`,
      ans: da, unit: "सेमी", unitEn: "cm",
      sol: `परिगत चतुर्भुज में सम्मुख भुजाओं का योग बराबर होता है: AB + CD = BC + DA। ${ab} + ${cd} = ${bc} + DA, इसलिए DA = ${da} सेमी।` }; },
  // Do samantar sparsh rekhaon ke beech doori = vyaas.
  (r, d) => { const rad = ri(r, 6, 19);
    return { hi: `त्रिज्या ${rad} सेमी वाले वृत्त की दो समांतर स्पर्श रेखाओं के बीच की दूरी`,
      en: `the distance between two parallel tangents of a circle of radius ${rad} cm`,
      ans: 2 * rad, unit: "सेमी", unitEn: "cm",
      sol: `समांतर स्पर्श रेखाओं के बीच की दूरी व्यास के बराबर होती है: 2 × ${rad} = ${2 * rad} सेमी।` }; },
  // Sparsh rekha aur jyaa ke beech kon (ekantar khand pramey ka saral roop).
  (r, d) => { const ang = pick(r, [35, 40, 45, 50, 55, 60, 70]);
    return { hi: `वृत्त की स्पर्श रेखा और स्पर्श बिंदु से खींची गई जीवा के बीच का कोण ${ang}° है। एकांतर खंड में बने कोण का मान`,
      en: `the angle in the alternate segment when the angle between the tangent and a chord through the point of contact is ${ang}°`,
      ans: ang, unit: "°", unitEn: "°",
      sol: `एकांतर खंड प्रमेय से स्पर्श रेखा और जीवा के बीच का कोण एकांतर खंड के कोण के बराबर होता है: ${ang}°।` }; },
];
const TANGENT_EXTRA: SubTemplate[] = [
  // Sparsh rekhaon ki sankhya.
  (r, d) => { const where = pick(r, ["inside", "on", "outside"] as const);
    const ans = where === "inside" ? "शून्य" : where === "on" ? "एक" : "दो";
    const hiWhere = where === "inside" ? "वृत्त के अंदर स्थित बिंदु" : where === "on" ? "वृत्त पर स्थित बिंदु" : "वृत्त के बाहर स्थित बिंदु";
    const enWhere = where === "inside" ? "a point inside the circle" : where === "on" ? "a point on the circle" : "a point outside the circle";
    return { topicId: "rd10-08-t2", answer: ans,
      textHi: `${hiWhere} से वृत्त पर कितनी स्पर्श रेखाएँ खींची जा सकती हैं?`,
      textEn: `How many tangents can be drawn to a circle from ${enWhere}?`,
      solutionHi: where === "inside"
        ? `अंदर के बिंदु से कोई स्पर्श रेखा नहीं खिंचती, संख्या शून्य है।`
        : where === "on"
          ? `वृत्त के बिंदु पर ठीक एक स्पर्श रेखा होती है।`
          : `बाहरी बिंदु से ठीक दो स्पर्श रेखाएँ खिंचती हैं।` }; },
];


// ----------------------------------------------------------------
// rd10-09-t3 Complementary Angles (ch08)
// ----------------------------------------------------------------
const COMPLEMENT_CORES: CoreFn[] = [
  // Purak kon ka maan.
  (r, d) => { const a = pick(r, [18, 24, 32, 38, 44, 52, 58, 64, 71, 77]);
    return { hi: `${a}° के पूरक कोण का मान`,
      en: `the complement of ${a}°`,
      ans: 90 - a, unit: "°", unitEn: "°",
      sol: `पूरक कोणों का योग 90° होता है, इसलिए पूरक = 90 − ${a} = ${90 - a}°।` }; },
  // sin A = cos B ho to A + B.
  (r, d) => { const a = pick(r, [22, 28, 35, 41, 47, 53, 62, 68]);
    return { hi: `यदि sin ${a}° = cos B हो, तो B का मान`,
      en: `the value of B if sin ${a}° = cos B`,
      ans: 90 - a, unit: "°", unitEn: "°",
      sol: `sin ${a}° = cos(90° − ${a}°) = cos ${90 - a}°, इसलिए B = ${90 - a}°।` }; },
  // tan A = cot B ho to A + B ka maan (90) bade roop me: A diya B.
  (r, d) => { const a = pick(r, [15, 25, 33, 42, 48, 57, 66, 75]);
    return { hi: `यदि tan ${a}° = cot B हो, तो B का मान`,
      en: `the value of B if tan ${a}° = cot B`,
      ans: 90 - a, unit: "°", unitEn: "°",
      sol: `tan ${a}° = cot(90° − ${a}°) = cot ${90 - a}°, इसलिए B = ${90 - a}°।` }; },
  // sin²θ + cos²θ roop purak ke saath: maan 1, bade roop me guna.
  (r, d) => { const a = pick(r, [20, 30, 40, 50, 60, 70]);
    const k = ri(r, 5, 15);
    return { hi: `${k} × (sin²${a}° + sin²${90 - a}°) का मान`,
      en: `the value of ${k} × (sin²${a}° + sin²${90 - a}°)`,
      ans: k, sol: `sin ${90 - a}° = cos ${a}°, इसलिए sin²${a}° + cos²${a}° = 1। मान ${k} × 1 = ${k} है।` }; },
  // tanθ × tan(90-θ) guna roop.
  (r, d) => { const a = pick(r, [25, 35, 45, 55, 65]);
    const k = ri(r, 6, 18);
    return { hi: `${k} × tan ${a}° × tan ${90 - a}° का मान`,
      en: `the value of ${k} × tan ${a}° × tan ${90 - a}°`,
      ans: k, sol: `tan ${90 - a}° = cot ${a}°, इसलिए tan ${a}° × cot ${a}° = 1। मान ${k} है।` }; },
  // sec(90-θ) = cosec θ pehchan, kon maan roop.
  (r, d) => { const a = pick(r, [18, 27, 36, 44, 53, 63, 72]);
    return { hi: `यदि sec ${a}° = cosec B हो, तो B का मान`,
      en: `the value of B if sec ${a}° = cosec B`,
      ans: 90 - a, unit: "°", unitEn: "°",
      sol: `sec ${a}° = cosec(90° − ${a}°) = cosec ${90 - a}°, इसलिए B = ${90 - a}°।` }; },
  // Do purak konon ka antar diya, bada kon.
  (r, d) => { const a = pick(r, [55, 60, 65, 70, 75, 80]);
    const diff = 2 * a - 90;
    return { hi: `दो पूरक कोणों का अंतर ${diff}° है। बड़े कोण का मान`,
      en: `the larger of two complementary angles whose difference is ${diff}°`,
      ans: a, unit: "°", unitEn: "°",
      sol: `माना कोण x और 90 − x हैं। x − (90 − x) = ${diff} से 2x = ${90 + diff}, x = ${a}°।`,
      second: { hi: "छोटे कोण का मान", en: "the smaller angle", ans: 90 - a, unit: "°" } }; },
  // Samkon tribhuj ke nyoon kon purak.
  (r, d) => { const a = pick(r, [28, 34, 39, 46, 51, 59, 67]);
    return { hi: `समकोण त्रिभुज का एक न्यून कोण ${a}° है। दूसरे न्यून कोण का मान`,
      en: `the other acute angle of a right triangle when one acute angle is ${a}°`,
      ans: 90 - a, unit: "°", unitEn: "°",
      sol: `समकोण त्रिभुज के न्यून कोण पूरक होते हैं: 90 − ${a} = ${90 - a}°।` }; },
];
const COMPLEMENT_EXTRA: SubTemplate[] = [
  // Roop badalna.
  (r, d) => { const a = pick(r, [20, 30, 40, 50, 60, 70]);
    return { topicId: "rd10-09-t3", answer: `cos ${90 - a}°`,
      textHi: `sin ${a}° को पूरक कोण के cos के रूप में लिखिए।`,
      textEn: `Write sin ${a}° as the cosine of its complementary angle.`,
      solutionHi: `sin θ = cos(90° − θ), इसलिए sin ${a}° = cos ${90 - a}°।` }; },
];

// ----------------------------------------------------------------
// rd10-10-t2 Proving Identities (ch08)
// ----------------------------------------------------------------
const IDENTITY_CORES: CoreFn[] = [
  // (1 - sin²θ) / cos²θ = 1 roop guna.
  (r, d) => { const k = ri(r, 6, 20);
    return { hi: `${k} × (1 − sin²θ) ÷ cos²θ का मान`,
      en: `the value of ${k} × (1 − sin²θ) ÷ cos²θ`,
      ans: k, sol: `1 − sin²θ = cos²θ, इसलिए भागफल 1 है। मान ${k} × 1 = ${k}।` }; },
  // sec²θ - tan²θ guna roop.
  (r, d) => { const k = ri(r, 7, 25);
    return { hi: `${k} × (sec²θ − tan²θ) का मान`,
      en: `the value of ${k} × (sec²θ − tan²θ)`,
      ans: k, sol: `पहचान sec²θ − tan²θ = 1 है, इसलिए मान ${k} × 1 = ${k}।` }; },
  // cosec²θ - cot²θ guna roop.
  (r, d) => { const k = ri(r, 8, 30);
    return { hi: `${k} × (cosec²θ − cot²θ) का मान`,
      en: `the value of ${k} × (cosec²θ − cot²θ)`,
      ans: k, sol: `पहचान cosec²θ − cot²θ = 1 है, इसलिए मान ${k}।` }; },
  // (1 - cos²θ) / sinθ = sinθ, θ=30 par maan guna.
  (r, d) => { const k = pick(r, [10, 20, 30, 40]);
    return { hi: `θ = 30° पर ${k} × (1 − cos²θ) ÷ sinθ का मान`,
      en: `the value of ${k} × (1 − cos²θ) ÷ sinθ at θ = 30°`,
      ans: k / 2, sol: `(1 − cos²θ) ÷ sinθ = sin²θ ÷ sinθ = sinθ। θ = 30° पर sinθ = 1/2, इसलिए मान ${k} × 1/2 = ${k / 2}।` }; },
  // tanθ × cotθ guna.
  (r, d) => { const k = ri(r, 9, 28);
    return { hi: `${k} × tanθ × cotθ का मान`,
      en: `the value of ${k} × tanθ × cotθ`,
      ans: k, sol: `cotθ = 1/tanθ, इसलिए गुणनफल 1 है। मान ${k}।` }; },
  // (sinθ / cosθ) × cosθ = sinθ, θ=90... nahi, θ=30.
  (r, d) => { const k = pick(r, [12, 16, 20, 24, 32]);
    return { hi: `θ = 30° पर ${k} × (sinθ ÷ cosθ) × cosθ का मान`,
      en: `the value of ${k} × (sinθ ÷ cosθ) × cosθ at θ = 30°`,
      ans: k / 2, sol: `(sinθ ÷ cosθ) × cosθ = sinθ = 1/2। मान ${k} × 1/2 = ${k / 2}।` }; },
  // (1 + tan²θ) cos²θ = 1 guna.
  (r, d) => { const k = ri(r, 11, 35);
    return { hi: `${k} × (1 + tan²θ) × cos²θ का मान`,
      en: `the value of ${k} × (1 + tan²θ) × cos²θ`,
      ans: k, sol: `1 + tan²θ = sec²θ और sec²θ × cos²θ = 1। मान ${k}।` }; },
  // sinθ diya, cos²θ ka maan bhinn roop sankhya me: 25 guna.
  (r, d) => { const [s, c, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17]] as const);
    return { hi: `यदि sinθ = ${s}/${h} हो, तो ${h * h} × cos²θ का मान`,
      en: `the value of ${h * h} × cos²θ if sinθ = ${s}/${h}`,
      ans: c * c, sol: `cos²θ = 1 − sin²θ = 1 − ${s * s}/${h * h} = ${c * c}/${h * h}। ${h * h} से गुणा करने पर ${c * c} मिलता है।` }; },
];
const IDENTITY_EXTRA: SubTemplate[] = [
  // Siddh karna (subjective).
  (r, d) => { const which = pick(r, [0, 1, 2]);
    const forms = [
      { hi: "(1 − sin²θ) ÷ cos²θ = 1", en: "(1 − sin²θ) ÷ cos²θ = 1",
        sol: "बायाँ पक्ष = cos²θ ÷ cos²θ = 1 = दायाँ पक्ष।" },
      { hi: "sec²θ − tan²θ = 1", en: "sec²θ − tan²θ = 1",
        sol: "sec²θ = 1 + tan²θ होता है, इसलिए अंतर 1 है।" },
      { hi: "(sinθ ÷ cosθ) × cotθ = 1", en: "(sinθ ÷ cosθ) × cotθ = 1",
        sol: "sinθ ÷ cosθ = tanθ और tanθ × cotθ = 1।" },
    ];
    const f = forms[which];
    return { topicId: "rd10-10-t2", answer: "सिद्ध हुआ",
      textHi: `सिद्ध कीजिए: ${f.hi}।`,
      textEn: `Prove that ${f.en}.`,
      solutionHi: f.sol }; },
];

// ----------------------------------------------------------------
// rd10-10-t3 Eliminating Theta (ch08)
// ----------------------------------------------------------------
const ELIM_CORES: CoreFn[] = [
  // x = a sinθ, y = a cosθ ho to x² + y².
  (r, d) => { const a = ri(r, 5, 16);
    return { hi: `यदि x = ${a} sinθ और y = ${a} cosθ हो, तो x² + y² का मान`,
      en: `the value of x² + y² if x = ${a} sinθ and y = ${a} cosθ`,
      ans: a * a, sol: `x² + y² = ${a * a}(sin²θ + cos²θ) = ${a * a} × 1 = ${a * a}। θ हट गया।` }; },
  // x = a tanθ, y = a secθ ho to y² - x².
  (r, d) => { const a = ri(r, 4, 15);
    return { hi: `यदि x = ${a} tanθ और y = ${a} secθ हो, तो y² − x² का मान`,
      en: `the value of y² − x² if x = ${a} tanθ and y = ${a} secθ`,
      ans: a * a, sol: `y² − x² = ${a * a}(sec²θ − tan²θ) = ${a * a}।` }; },
  // x = a cotθ, y = a cosecθ ho to y² - x².
  (r, d) => { const a = ri(r, 6, 18);
    return { hi: `यदि x = ${a} cotθ और y = ${a} cosecθ हो, तो y² − x² का मान`,
      en: `the value of y² − x² if x = ${a} cotθ and y = ${a} cosecθ`,
      ans: a * a, sol: `y² − x² = ${a * a}(cosec²θ − cot²θ) = ${a * a}।` }; },
  // sinθ = x/a, cosθ = y/b wale roop se sambandh ka sthir pad.
  (r, d) => { const a = ri(r, 5, 14), b = ri(r, 6, 15);
    return { hi: `यदि x = ${a} sinθ और y = ${b} cosθ हो, तो ${b * b}x² + ${a * a}y² का मान`,
      en: `the value of ${b * b}x² + ${a * a}y² if x = ${a} sinθ and y = ${b} cosθ`,
      ans: a * a * b * b, sol: `sinθ = x/${a} और cosθ = y/${b}। sin²θ + cos²θ = 1 से x²/${a * a} + y²/${b * b} = 1, अर्थात ${b * b}x² + ${a * a}y² = ${a * a * b * b}।` }; },
  // x = a(1 - sinθ)... saral: sinθ + cosθ ka varg roop.
  (r, d) => { const k = ri(r, 8, 24);
    return { hi: `यदि sinθ + cosθ का वर्ग 1 + 2 sinθ cosθ है, तो θ = 45° पर ${k} × sinθ cosθ का मान`,
      en: `the value of ${k} × sinθ cosθ at θ = 45°, given that (sinθ + cosθ)² = 1 + 2 sinθ cosθ`,
      ans: k / 2, sol: `θ = 45° पर sinθ = cosθ = 1/√2, इसलिए sinθ cosθ = 1/2। मान ${k} × 1/2 = ${k / 2}।` }; },
  // x = a secθ, y = b tanθ sambandh sthir.
  (r, d) => { const a = ri(r, 4, 12), b = ri(r, 5, 13);
    return { hi: `यदि x = ${a} secθ और y = ${b} tanθ हो, तो ${b * b}x² − ${a * a}y² का मान`,
      en: `the value of ${b * b}x² − ${a * a}y² if x = ${a} secθ and y = ${b} tanθ`,
      ans: a * a * b * b, sol: `secθ = x/${a}, tanθ = y/${b}। sec²θ − tan²θ = 1 से x²/${a * a} − y²/${b * b} = 1, अर्थात ${b * b}x² − ${a * a}y² = ${a * a * b * b}।` }; },
  // sinθ = a/b diya, cosθ ka har wala maan.
  (r, d) => { const [s, c, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const);
    const k = ri(r, 3, 9);
    return { hi: `यदि sinθ = ${s}/${h} हो, तो ${k * h} × cosθ का मान`,
      en: `the value of ${k * h} × cosθ if sinθ = ${s}/${h}`,
      ans: k * c, sol: `cosθ = √(1 − ${s * s}/${h * h}) = ${c}/${h}। ${k * h} × ${c}/${h} = ${k * c}।` }; },
  // tanθ diya, sec²θ ka maan guna roop.
  (r, d) => { const [s, c, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17]] as const);
    return { hi: `यदि tanθ = ${s}/${c} हो, तो ${c * c} × sec²θ का मान`,
      en: `the value of ${c * c} × sec²θ if tanθ = ${s}/${c}`,
      ans: h * h, sol: `sec²θ = 1 + tan²θ = 1 + ${s * s}/${c * c} = ${h * h}/${c * c}। ${c * c} से गुणा करने पर ${h * h} मिलता है।` }; },
];
const ELIM_EXTRA: SubTemplate[] = [
  // Theta hatakar sambandh likhna.
  (r, d) => { const a = ri(r, 3, 12);
    return { topicId: "rd10-10-t3", answer: `x² + y² = ${a * a}`,
      textHi: `x = ${a} sinθ और y = ${a} cosθ से θ हटाकर x और y में संबंध ज्ञात कीजिए।`,
      textEn: `Eliminate θ from x = ${a} sinθ and y = ${a} cosθ to get a relation between x and y.`,
      solutionHi: `x² + y² = ${a * a}(sin²θ + cos²θ) = ${a * a}। संबंध x² + y² = ${a * a} है।` }; },
];


// ----------------------------------------------------------------
// rd10-11-t1 Angle of Elevation (ch09)
// ----------------------------------------------------------------
const ELEVATION_CORES: CoreFn[] = [
  // Minar unchai, kon 45.
  (r, d) => { const dist = ri(r, 15, 60);
    return { hi: `मीनार के पाद से ${dist} मीटर दूर बिंदु से मीनार के शिखर का उन्नयन कोण 45° है। मीनार की ऊँचाई`,
      en: `the height of a tower when the angle of elevation of its top from a point ${dist} m from its foot is 45°`,
      ans: dist, unit: "मीटर", unitEn: "metres",
      sol: `tan 45° = ऊँचाई/${dist} और tan 45° = 1, इसलिए ऊँचाई = ${dist} मीटर।` }; },
  // Unchai di, doori kon 45.
  (r, d) => { const h = ri(r, 12, 55);
    return { hi: `${h} मीटर ऊँची इमारत के शिखर का उन्नयन कोण किसी बिंदु से 45° है। बिंदु की इमारत के पाद से दूरी`,
      en: `the distance of a point from the foot of a ${h} m building when the angle of elevation of the top is 45°`,
      ans: h, unit: "मीटर", unitEn: "metres",
      sol: `tan 45° = ${h}/दूरी = 1, इसलिए दूरी = ${h} मीटर।` }; },
  // Kon 60, doori di, unchai √3 roop sankhya: unchai = doori × √3, k guna.
  (r, d) => { const dist = ri(r, 10, 40);
    const h = Math.round(dist * 1.732 * 100) / 100;
    return { hi: `खंभे के पाद से ${dist} मीटर दूर बिंदु से खंभे के शिखर का उन्नयन कोण 60° है। खंभे की ऊँचाई (√3 = 1.732 लीजिए)`,
      en: `the height of a pole when the angle of elevation of its top from a point ${dist} m from its foot is 60° (take √3 = 1.732)`,
      ans: h, unit: "मीटर", unitEn: "metres",
      sol: `tan 60° = ऊँचाई/${dist} और tan 60° = √3 ≈ 1.732, इसलिए ऊँचाई ≈ ${dist} × 1.732 = ${h} मीटर।` }; },
  // Kon 30, unchai di, doori.
  (r, d) => { const h = ri(r, 8, 35);
    const dist = Math.round(h * 1.732 * 100) / 100;
    return { hi: `${h} मीटर ऊँचे पेड़ के शिखर का उन्नयन कोण किसी बिंदु से 30° है। बिंदु की पेड़ के पाद से दूरी (√3 = 1.732 लीजिए)`,
      en: `the distance of a point from the foot of a ${h} m tree when the angle of elevation of the top is 30° (take √3 = 1.732)`,
      ans: dist, unit: "मीटर", unitEn: "metres",
      sol: `tan 30° = ${h}/दूरी और tan 30° = 1/√3, इसलिए दूरी = ${h}√3 ≈ ${h} × 1.732 = ${dist} मीटर।` }; },
  // Patang ki dor, kon 60, unchai di.
  (r, d) => { const h = pick(r, [15, 20, 25, 30, 40, 50]);
    const string = Math.round((h / 0.866) * 100) / 100;
    return { hi: `पतंग ज़मीन से ${h} मीटर ऊँचाई पर है और डोर का उन्नयन कोण 60° है। डोर की लंबाई (√3 = 1.732 लीजिए)`,
      en: `the length of the string of a kite at a height of ${h} m when the angle of elevation is 60° (take √3 = 1.732)`,
      ans: string, unit: "मीटर", unitEn: "metres",
      sol: `sin 60° = ${h}/डोर और sin 60° = √3/2 ≈ 0.866, इसलिए डोर ≈ ${h} ÷ 0.866 = ${string} मीटर।` }; },
  // Suraj ka unayan, chhaya lambai.
  (r, d) => { const h = ri(r, 6, 24);
    return { hi: `${h} मीटर ऊँचे खंभे की छाया की लंबाई उसकी ऊँचाई के बराबर है। सूर्य का उन्नयन कोण`,
      en: `the angle of elevation of the sun when the shadow of a ${h} m pole equals its height`,
      ans: 45, unit: "°", unitEn: "°",
      sol: `tan θ = ऊँचाई/छाया = ${h}/${h} = 1, इसलिए θ = 45°।` }; },
  // Do bindu se unchai: paas 45, door wala doori antar.
  (r, d) => { const h = ri(r, 20, 60), extra = ri(r, 10, 40);
    return { hi: `मीनार की ऊँचाई ${h} मीटर है। पाद से ${h} मीटर दूर बिंदु से शिखर का उन्नयन कोण 45° है। उससे ${extra} मीटर और दूर जाने पर पाद से कुल दूरी`,
      en: `the total distance from the foot of a ${h} m tower after moving ${extra} m further from a point ${h} m away where the angle of elevation is 45°`,
      ans: h + extra, unit: "मीटर", unitEn: "metres",
      sol: `कुल दूरी = ${h} + ${extra} = ${h + extra} मीटर।`,
      second: { hi: "मीनार की ऊँचाई", en: "the height of the tower", ans: h, unit: "मीटर" } }; },
  // Seedhi ka kon: lambai aur unchai di, doori.
  (r, d) => { const [a, b, c] = pick(r, [[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]] as const);
    const k = ri(r, 1, 2);
    return { hi: `${c * k} मीटर लंबी सीढ़ी दीवार पर ${b * k} मीटर ऊँचाई तक पहुँचती है। सीढ़ी के पाद की दीवार से दूरी`,
      en: `the distance of the foot of a ${c * k} m ladder from the wall when it reaches ${b * k} m up the wall`,
      ans: a * k, unit: "मीटर", unitEn: "metres",
      sol: `दूरी² = ${c * k}² − ${b * k}² = ${(c * k) ** 2 - (b * k) ** 2}, इसलिए दूरी ${a * k} मीटर है।` }; },
];
const ELEVATION_EXTRA: SubTemplate[] = [
  // Unayan kon ki paribhasha jaanch.
  (r, d) => { const h = ri(r, 10, 40);
    return { topicId: "rd10-11-t1", answer: "हाँ",
      textHi: `कथन की जाँच कीजिए: "${h} मीटर ऊँची इमारत को ज़मीन से देखने पर दृष्टि रेखा क्षैतिज से ऊपर उठती है, इसलिए बना कोण उन्नयन कोण है।" कथन सही है या गलत — हाँ या नहीं में उत्तर दीजिए।`,
      textEn: `Check the statement: "Looking up at a ${h} m building from the ground, the line of sight rises above the horizontal, so the angle formed is an angle of elevation." Is it correct? Answer yes or no.`,
      solutionHi: `दृष्टि रेखा क्षैतिज से ऊपर हो तो कोण उन्नयन कोण कहलाता है। कथन सही है।` }; },
];

// ----------------------------------------------------------------
// rd10-11-t2 Angle of Depression (ch09)
// ----------------------------------------------------------------
const DEPRESSION_CORES: CoreFn[] = [
  // Minar se naav ki doori, kon 45.
  (r, d) => { const h = ri(r, 25, 80);
    return { hi: `${h} मीटर ऊँची मीनार के शिखर से नाव का अवनमन कोण 45° है। नाव की मीनार के पाद से दूरी`,
      en: `the distance of a boat from the foot of a ${h} m tower when the angle of depression of the boat from the top is 45°`,
      ans: h, unit: "मीटर", unitEn: "metres",
      sol: `अवनमन कोण = उन्नयन कोण = 45°। tan 45° = ${h}/दूरी = 1, इसलिए दूरी = ${h} मीटर।` }; },
  // Chattan se jahaz, kon 30.
  (r, d) => { const h = ri(r, 30, 90);
    const dist = Math.round(h * 1.732 * 100) / 100;
    return { hi: `${h} मीटर ऊँची चट्टान के शिखर से जहाज़ का अवनमन कोण 30° है। जहाज़ की चट्टान के पाद से दूरी (√3 = 1.732 लीजिए)`,
      en: `the distance of a ship from the foot of a ${h} m cliff when the angle of depression from the top is 30° (take √3 = 1.732)`,
      ans: dist, unit: "मीटर", unitEn: "metres",
      sol: `tan 30° = ${h}/दूरी, इसलिए दूरी = ${h}√3 ≈ ${h} × 1.732 = ${dist} मीटर।` }; },
  // Hawai jahaz se bindu, kon 60.
  (r, d) => { const h = pick(r, [300, 450, 600, 750, 900, 1200]);
    const dist = Math.round((h / 1.732) * 100) / 100;
    return { hi: `हवाई जहाज़ ${h} मीटर ऊँचाई पर उड़ रहा है। ज़मीन के एक बिंदु का अवनमन कोण 60° है। बिंदु की जहाज़ के ठीक नीचे वाले स्थान से दूरी (√3 = 1.732 लीजिए)`,
      en: `the horizontal distance of a ground point from an aeroplane flying at ${h} m when the angle of depression is 60° (take √3 = 1.732)`,
      ans: dist, unit: "मीटर", unitEn: "metres",
      sol: `tan 60° = ${h}/दूरी, इसलिए दूरी = ${h}/√3 ≈ ${h} ÷ 1.732 = ${dist} मीटर।` }; },
  // Unchai nikaalna, doori aur kon 45.
  (r, d) => { const dist = ri(r, 20, 75);
    return { hi: `इमारत के शिखर से ${dist} मीटर दूर स्थित कार का अवनमन कोण 45° है। इमारत की ऊँचाई`,
      en: `the height of a building when the angle of depression of a car ${dist} m away from the top is 45°`,
      ans: dist, unit: "मीटर", unitEn: "metres",
      sol: `tan 45° = ऊँचाई/${dist} = 1, इसलिए ऊँचाई = ${dist} मीटर।` }; },
  // Do naav, kon 45 aur 30, beech ki doori.
  (r, d) => { const h = pick(r, [30, 40, 50, 60]);
    const d1 = h, d2 = Math.round(h * 1.732 * 100) / 100;
    const between = Math.round((d2 - d1) * 100) / 100;
    return { hi: `${h} मीटर ऊँची मीनार के शिखर से एक ही दिशा में दो नावों के अवनमन कोण 45° और 30° हैं। दोनों नावों के बीच की दूरी (√3 = 1.732 लीजिए)`,
      en: `the distance between two boats in the same direction from a ${h} m tower when their angles of depression are 45° and 30° (take √3 = 1.732)`,
      ans: between, unit: "मीटर", unitEn: "metres",
      sol: `पास वाली नाव ${d1} मीटर और दूर वाली ${h}√3 ≈ ${d2} मीटर दूर है। बीच की दूरी ≈ ${between} मीटर।` }; },
  // Avanaman = unayan sambandh, kon maan.
  (r, d) => { const a = pick(r, [28, 34, 41, 47, 53, 62]);
    return { hi: `मीनार के शिखर से बिंदु का अवनमन कोण ${a}° है। उसी बिंदु से मीनार के शिखर का उन्नयन कोण`,
      en: `the angle of elevation of the top of a tower from a point when the angle of depression of the point from the top is ${a}°`,
      ans: a, unit: "°", unitEn: "°",
      sol: `एकांतर कोण बराबर होते हैं, इसलिए उन्नयन कोण भी ${a}° है।` }; },
  // Pahadi se gaon, kon 60, unchai di.
  (r, d) => { const h = pick(r, [60, 90, 120, 150, 180]);
    const dist = Math.round((h / 1.732) * 100) / 100;
    return { hi: `${h} मीटर ऊँची पहाड़ी के शिखर से गाँव का अवनमन कोण 60° है। गाँव की पहाड़ी के पाद से दूरी (√3 = 1.732 लीजिए)`,
      en: `the distance of a village from the foot of a ${h} m hill when the angle of depression from the top is 60° (take √3 = 1.732)`,
      ans: dist, unit: "मीटर", unitEn: "metres",
      sol: `tan 60° = ${h}/दूरी, इसलिए दूरी = ${h}/√3 ≈ ${dist} मीटर।` }; },
  // Doori di, kon 30, unchai.
  (r, d) => { const dist = pick(r, [60, 90, 120, 150, 180, 210]);
    const h = Math.round((dist / 1.732) * 100) / 100;
    return { hi: `मीनार के शिखर से ${dist} मीटर दूर बिंदु का अवनमन कोण 30° है। मीनार की ऊँचाई (√3 = 1.732 लीजिए)`,
      en: `the height of a tower when the angle of depression of a point ${dist} m away from the top is 30° (take √3 = 1.732)`,
      ans: h, unit: "मीटर", unitEn: "metres",
      sol: `tan 30° = ऊँचाई/${dist}, इसलिए ऊँचाई = ${dist}/√3 ≈ ${h} मीटर।` }; },
];
const DEPRESSION_EXTRA: SubTemplate[] = [
  // Avanaman paribhasha jaanch.
  (r, d) => { const h = ri(r, 20, 60);
    return { topicId: "rd10-11-t2", answer: "हाँ",
      textHi: `कथन की जाँच कीजिए: "${h} मीटर ऊँची मीनार से नीचे नाव को देखने पर दृष्टि रेखा क्षैतिज से नीचे झुकती है, इसलिए बना कोण अवनमन कोण है।" कथन सही है या गलत — हाँ या नहीं में उत्तर दीजिए।`,
      textEn: `Check the statement: "Looking down at a boat from a ${h} m tower, the line of sight goes below the horizontal, so the angle formed is an angle of depression." Is it correct? Answer yes or no.`,
      solutionHi: `दृष्टि रेखा क्षैतिज से नीचे हो तो कोण अवनमन कोण कहलाता है। कथन सही है।` }; },
];


// ----------------------------------------------------------------
// rd10-12-t2 Arc Length (ch12)
// ----------------------------------------------------------------
const ARC_CORES: CoreFn[] = [
  // Trijya + kon se chaap lambai.
  (r, d) => { const rad = pick(r, [7, 14, 21, 28, 35]);
    const ang = pick(r, [30, 45, 60, 90, 120, 180]);
    const len = Math.round(((ang / 360) * 2 * (22 / 7) * rad) * 100) / 100;
    return { hi: `त्रिज्या ${rad} सेमी वाले वृत्त में ${ang}° के केंद्रीय कोण वाले चाप की लंबाई (π = 22/7)`,
      en: `the length of an arc with central angle ${ang}° in a circle of radius ${rad} cm (π = 22/7)`,
      ans: len, unit: "सेमी", unitEn: "cm",
      sol: `चाप लंबाई = (${ang}/360) × 2 × (22/7) × ${rad} = ${len} सेमी।` }; },
  // Chaap lambai di, kon nikaalna.
  (r, d) => { const rad = pick(r, [7, 14, 21]);
    const ang = pick(r, [60, 90, 120, 150, 180]);
    const len = Math.round(((ang / 360) * 2 * (22 / 7) * rad) * 100) / 100;
    return { hi: `त्रिज्या ${rad} सेमी वाले वृत्त में चाप की लंबाई ${len} सेमी है। केंद्रीय कोण का मान (π = 22/7)`,
      en: `the central angle when an arc of a circle of radius ${rad} cm has length ${len} cm (π = 22/7)`,
      ans: ang, unit: "°", unitEn: "°",
      sol: `चाप लंबाई = (θ/360) × 2 × (22/7) × ${rad} = ${len} से θ = ${ang}° मिलता है।` }; },
  // Chaap lambai + kon diya, trijya.
  (r, d) => { const rad = pick(r, [14, 21, 28, 42]);
    const ang = pick(r, [45, 60, 90, 120]);
    const len = Math.round(((ang / 360) * 2 * (22 / 7) * rad) * 100) / 100;
    return { hi: `वृत्त में ${ang}° के केंद्रीय कोण वाले चाप की लंबाई ${len} सेमी है। वृत्त की त्रिज्या (π = 22/7)`,
      en: `the radius of a circle when an arc with central angle ${ang}° has length ${len} cm (π = 22/7)`,
      ans: rad, unit: "सेमी", unitEn: "cm",
      sol: `${len} = (${ang}/360) × 2 × (22/7) × r से r = ${rad} सेमी मिलता है।` }; },
  // Paridhi ka hissa: aadhi/chauthai chaap.
  (r, d) => { const rad = pick(r, [7, 14, 21, 28]);
    const part = pick(r, [2, 3, 4, 6]);
    const len = Math.round((2 * (22 / 7) * rad / part) * 100) / 100;
    return { hi: `त्रिज्या ${rad} सेमी वाले वृत्त की परिधि के ${part}वें भाग के बराबर चाप की लंबाई (π = 22/7)`,
      en: `the length of an arc equal to one-${part}th of the circumference of a circle of radius ${rad} cm (π = 22/7)`,
      ans: len, unit: "सेमी", unitEn: "cm",
      sol: `परिधि = 2 × (22/7) × ${rad} = ${2 * (22 / 7) * rad} सेमी। ${part}वाँ भाग = ${len} सेमी।` }; },
  // Ghadi ki minute sui ki nok ki doori.
  (r, d) => { const len = pick(r, [7, 14, 21]);
    const mins = pick(r, [10, 15, 20, 30, 45]);
    const dist = Math.round(((mins / 60) * 2 * (22 / 7) * len) * 100) / 100;
    return { hi: `घड़ी की मिनट वाली सुई ${len} सेमी लंबी है। ${mins} मिनट में सुई की नोक द्वारा तय की गई दूरी (π = 22/7)`,
      en: `the distance travelled by the tip of a ${len} cm minute hand in ${mins} minutes (π = 22/7)`,
      ans: dist, unit: "सेमी", unitEn: "cm",
      sol: `${mins} मिनट में सुई ${mins * 6}° घूमती है। दूरी = (${mins * 6}/360) × 2 × (22/7) × ${len} = ${dist} सेमी।` }; },
  // Pahiya ghumna: chakkar me doori.
  (r, d) => { const rad = pick(r, [21, 28, 35, 42]);
    const rounds = ri(r, 10, 60);
    const dist = Math.round(rounds * 2 * (22 / 7) * rad) / 100;
    return { hi: `त्रिज्या ${rad} सेमी वाला पहिया ${rounds} चक्कर लगाता है। पहिए द्वारा तय की गई दूरी मीटर में (π = 22/7)`,
      en: `the distance in metres covered by a wheel of radius ${rad} cm in ${rounds} revolutions (π = 22/7)`,
      ans: dist, unit: "मीटर", unitEn: "metres",
      sol: `एक चक्कर में दूरी = परिधि = 2 × (22/7) × ${rad} = ${2 * (22 / 7) * rad} सेमी। ${rounds} चक्कर में ${rounds * 2 * (22 / 7) * rad} सेमी = ${dist} मीटर।` }; },
  // Do chaap ka antar.
  (r, d) => { const rad = pick(r, [14, 21, 28]);
    const a1 = pick(r, [60, 90, 120]), a2 = a1 + pick(r, [30, 60]);
    const diff = Math.round((((a2 - a1) / 360) * 2 * (22 / 7) * rad) * 100) / 100;
    return { hi: `त्रिज्या ${rad} सेमी वाले वृत्त में ${a2}° और ${a1}° के केंद्रीय कोणों वाले चापों की लंबाइयों का अंतर (π = 22/7)`,
      en: `the difference between the lengths of arcs with central angles ${a2}° and ${a1}° in a circle of radius ${rad} cm (π = 22/7)`,
      ans: diff, unit: "सेमी", unitEn: "cm",
      sol: `अंतर = ((${a2} − ${a1})/360) × 2 × (22/7) × ${rad} = ${diff} सेमी।` }; },
  // Shabdik: gol baad ka hissa.
  (r, d) => { const rad = pick(r, [14, 21, 28, 35]);
    const ang = pick(r, [90, 120, 180, 270]);
    const len = Math.round(((ang / 360) * 2 * (22 / 7) * rad) * 100) / 100;
    return { hi: `गोल बगीचे की त्रिज्या ${rad} मीटर है। उसके ${ang}° वाले हिस्से की घुमावदार बाड़ की लंबाई (π = 22/7)`,
      en: `the length of the curved fence of a ${ang}° part of a circular garden of radius ${rad} m (π = 22/7)`,
      ans: len, unit: "मीटर", unitEn: "metres",
      sol: `चाप लंबाई = (${ang}/360) × 2 × (22/7) × ${rad} = ${len} मीटर।` }; },
];
const ARC_EXTRA: SubTemplate[] = [
  // Chaap lambai sutra jaanch.
  (r, d) => { const rad = pick(r, [7, 14, 21]);
    return { topicId: "rd10-12-t2", answer: "हाँ",
      textHi: `कथन की जाँच कीजिए: "त्रिज्या ${rad} सेमी वाले वृत्त में 180° के चाप की लंबाई परिधि की आधी होती है।" कथन सही है या गलत — हाँ या नहीं में उत्तर दीजिए।`,
      textEn: `Check the statement: "In a circle of radius ${rad} cm, the length of a 180° arc is half the circumference." Is it correct? Answer yes or no.`,
      solutionHi: `180° का चाप अर्धवृत्त है, लंबाई परिधि की आधी होती है। कथन सही है।` }; },
];

// ----------------------------------------------------------------
// rd10-13-t3 Frustum of a Cone (ch13)
// ----------------------------------------------------------------
const FRUSTUM_CORES: CoreFn[] = [
  // Aayatan (saaf number: R, r, h aise ki hisaab poornank).
  (r, d) => { const R = pick(r, [14, 21, 28]), rr = pick(r, [7, 14]);
    const h = pick(r, [12, 15, 21, 24]);
    if (rr >= R) return FRUSTUM_CORES[0](r, d);
    const vol = Math.round((1 / 3) * (22 / 7) * h * (R * R + R * rr + rr * rr));
    return { hi: `शंकु के छिन्नक की त्रिज्याएँ ${R} सेमी और ${rr} सेमी तथा ऊँचाई ${h} सेमी है। छिन्नक का आयतन (π = 22/7)`,
      en: `the volume of a frustum of a cone with radii ${R} cm and ${rr} cm and height ${h} cm (π = 22/7)`,
      ans: vol, unit: "घन सेमी", unitEn: "cubic cm",
      sol: `आयतन = (1/3)πh(R² + Rr + r²) = (1/3) × (22/7) × ${h} × (${R * R} + ${R * rr} + ${rr * rr}) = ${vol} घन सेमी।` }; },
  // Tirchhi unchai nikaalna.
  (r, d) => { const [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]] as const);
    const k = ri(r, 1, 3), rr = ri(r, 4, 12), R = rr + a * k, h = b * k;
    return { hi: `शंकु के छिन्नक की त्रिज्याएँ ${R} सेमी और ${rr} सेमी तथा ऊँचाई ${h} सेमी है। छिन्नक की तिर्यक ऊँचाई`,
      en: `the slant height of a frustum with radii ${R} cm and ${rr} cm and height ${h} cm`,
      ans: c * k, unit: "सेमी", unitEn: "cm",
      sol: `तिर्यक ऊँचाई² = h² + (R − r)² = ${h}² + ${a * k}² = ${h * h + (a * k) ** 2}, इसलिए तिर्यक ऊँचाई ${c * k} सेमी है।` }; },
  // Vakra prishth kshetrafal.
  (r, d) => { const [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13]] as const);
    const k = ri(r, 1, 2), rr = pick(r, [7, 14]), R = rr + a * k, h = b * k, l = c * k;
    const area = Math.round((22 / 7) * (R + rr) * l);
    return { hi: `शंकु के छिन्नक की त्रिज्याएँ ${R} सेमी और ${rr} सेमी तथा ऊँचाई ${h} सेमी है। छिन्नक का वक्र पृष्ठ क्षेत्रफल (π = 22/7)`,
      en: `the curved surface area of a frustum with radii ${R} cm and ${rr} cm and height ${h} cm (π = 22/7)`,
      ans: area, unit: "वर्ग सेमी", unitEn: "square cm",
      sol: `तिर्यक ऊँचाई ${l} सेमी है। वक्र पृष्ठ = π(R + r)l = (22/7) × ${R + rr} × ${l} = ${area} वर्ग सेमी।` }; },
  // Unchai tirchhi unchai se.
  (r, d) => { const [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10], [8, 15, 17], [7, 24, 25]] as const);
    const k = ri(r, 1, 2), rr = ri(r, 5, 14), R = rr + a * k, l = c * k;
    return { hi: `शंकु के छिन्नक की त्रिज्याएँ ${R} सेमी और ${rr} सेमी तथा तिर्यक ऊँचाई ${l} सेमी है। छिन्नक की ऊँचाई`,
      en: `the height of a frustum with radii ${R} cm and ${rr} cm and slant height ${l} cm`,
      ans: b * k, unit: "सेमी", unitEn: "cm",
      sol: `ऊँचाई² = l² − (R − r)² = ${l}² − ${a * k}² = ${l * l - (a * k) ** 2}, इसलिए ऊँचाई ${b * k} सेमी है।` }; },
  // Balti ki dhaarata litre me.
  (r, d) => { const R = pick(r, [21, 28]), rr = pick(r, [14, 7]);
    const h = pick(r, [15, 21, 24, 30]);
    if (rr >= R) return FRUSTUM_CORES[4](r, d);
    const vol = Math.round((1 / 3) * (22 / 7) * h * (R * R + R * rr + rr * rr));
    const litres = Math.round(vol / 100) / 10;
    return { hi: `बाल्टी के ऊपरी और निचले सिरों की त्रिज्याएँ ${R} सेमी और ${rr} सेमी तथा ऊँचाई ${h} सेमी है। बाल्टी की धारिता लीटर में (π = 22/7, 1000 घन सेमी = 1 लीटर)`,
      en: `the capacity in litres of a bucket with top and bottom radii ${R} cm and ${rr} cm and height ${h} cm (π = 22/7)`,
      ans: litres, unit: "लीटर", unitEn: "litres",
      sol: `आयतन = (1/3) × (22/7) × ${h} × (${R * R} + ${R * rr} + ${rr * rr}) = ${vol} घन सेमी ≈ ${litres} लीटर।` }; },
  // Kul prishth kshetrafal (band dibba roop).
  (r, d) => { const [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10]] as const);
    const rr = pick(r, [7, 14]), R = rr + a, h = b, l = c;
    const total = Math.round((22 / 7) * (R + rr) * l + (22 / 7) * (R * R + rr * rr));
    return { hi: `बंद छिन्नक के आकार के डिब्बे की त्रिज्याएँ ${R} सेमी और ${rr} सेमी तथा ऊँचाई ${h} सेमी है। डिब्बे का कुल पृष्ठ क्षेत्रफल (π = 22/7)`,
      en: `the total surface area of a closed frustum-shaped box with radii ${R} cm and ${rr} cm and height ${h} cm (π = 22/7)`,
      ans: total, unit: "वर्ग सेमी", unitEn: "square cm",
      sol: `तिर्यक ऊँचाई ${l} सेमी। कुल पृष्ठ = π(R + r)l + π(R² + r²) = ${Math.round((22 / 7) * (R + rr) * l)} + ${Math.round((22 / 7) * (R * R + rr * rr))} = ${total} वर्ग सेमी।` }; },
  // R - r ka maan tirchhi unchai se.
  (r, d) => { const [a, b, c] = pick(r, [[5, 12, 13], [8, 15, 17], [9, 12, 15]] as const);
    const k = ri(r, 1, 2);
    return { hi: `शंकु के छिन्नक की ऊँचाई ${b * k} सेमी और तिर्यक ऊँचाई ${c * k} सेमी है। दोनों त्रिज्याओं का अंतर`,
      en: `the difference of the two radii of a frustum with height ${b * k} cm and slant height ${c * k} cm`,
      ans: a * k, unit: "सेमी", unitEn: "cm",
      sol: `(R − r)² = l² − h² = ${c * k}² − ${b * k}² = ${(c * k) ** 2 - (b * k) ** 2}, इसलिए अंतर ${a * k} सेमी है।` }; },
  // Shabdik: glass ki dhaarata.
  (r, d) => { const R = pick(r, [7, 14]), rr = pick(r, [7]);
    const h = pick(r, [12, 15, 21]);
    if (rr >= R) return FRUSTUM_CORES[7](r, d);
    const vol = Math.round((1 / 3) * (22 / 7) * h * (R * R + R * rr + rr * rr));
    return { hi: `गिलास के ऊपरी सिरे की त्रिज्या ${R} सेमी, निचले सिरे की त्रिज्या ${rr} सेमी और ऊँचाई ${h} सेमी है। गिलास में आने वाले पानी का आयतन (π = 22/7)`,
      en: `the volume of water a glass can hold when its top radius is ${R} cm, bottom radius is ${rr} cm and height is ${h} cm (π = 22/7)`,
      ans: vol, unit: "घन सेमी", unitEn: "cubic cm",
      sol: `आयतन = (1/3)πh(R² + Rr + r²) = (1/3) × (22/7) × ${h} × (${R * R} + ${R * rr} + ${rr * rr}) = ${vol} घन सेमी।` }; },
];
const FRUSTUM_EXTRA: SubTemplate[] = [
  // Chhinnak ki pehchan jaanch.
  (r, d) => { const h = ri(r, 8, 20);
    return { topicId: "rd10-13-t3", answer: "हाँ",
      textHi: `कथन की जाँच कीजिए: "शंकु को आधार के समांतर तल से काटने पर ऊपरी छोटा शंकु हटाने के बाद बचा भाग छिन्नक कहलाता है।" कथन सही है या गलत — हाँ या नहीं में उत्तर दीजिए।`,
      textEn: `Check the statement: "When a cone is cut by a plane parallel to its base, the part left after removing the smaller top cone is called a frustum." Is it correct? Answer yes or no.`,
      solutionHi: `यही छिन्नक की परिभाषा है। कथन सही है।` }; },
];


// ----------------------------------------------------------------
// rd10-14-t4 Cumulative Frequency Graph (ch14)
// ----------------------------------------------------------------
const OGIVE_CORES: CoreFn[] = [
  // Sanchayi baarambarta jodna.
  (r, d) => { const f1 = ri(r, 4, 12), f2 = ri(r, 6, 15), f3 = ri(r, 5, 14);
    return { hi: `वर्गों 0-10, 10-20 और 20-30 की बारंबारताएँ क्रमशः ${f1}, ${f2} और ${f3} हैं। वर्ग 20-30 तक की संचयी बारंबारता`,
      en: `the cumulative frequency up to the class 20-30 when the frequencies of classes 0-10, 10-20 and 20-30 are ${f1}, ${f2} and ${f3}`,
      ans: f1 + f2 + f3, sol: `संचयी बारंबारता = ${f1} + ${f2} + ${f3} = ${f1 + f2 + f3}।` }; },
  // Kul baarambarta sanchayi talika se.
  (r, d) => { const total = pick(r, [40, 50, 60, 80, 100]);
    return { hi: `संचयी बारंबारता वक्र (ओजाइव) का आखिरी बिंदु (${ri(r, 50, 90)}, ${total}) है। कुल बारंबारता`,
      en: `the total frequency when the last point of the ogive is at cumulative frequency ${total}`,
      ans: total, sol: `ओजाइव के आखिरी बिंदु की संचयी बारंबारता ही कुल बारंबारता होती है: ${total}।` }; },
  // Madhyika ke liye N/2 ka maan.
  (r, d) => { const n = pick(r, [40, 50, 60, 70, 80, 90, 100]);
    return { hi: `कुल बारंबारता ${n} वाले आँकड़ों की माध्यिका ओजाइव से निकालने के लिए लिया जाने वाला N/2 का मान`,
      en: `the value of N/2 used to find the median from the ogive when the total frequency is ${n}`,
      ans: n / 2, sol: `माध्यिका के लिए संचयी बारंबारता N/2 = ${n}/2 = ${n / 2} ली जाती है।` }; },
  // Varg ki baarambarta sanchayi antar se.
  (r, d) => { const cf1 = ri(r, 10, 25), f = ri(r, 6, 18), cf2 = cf1 + f;
    return { hi: `वर्ग 30-40 तक की संचयी बारंबारता ${cf2} है और वर्ग 20-30 तक की ${cf1} है। वर्ग 30-40 की बारंबारता`,
      en: `the frequency of class 30-40 when the cumulative frequency up to 30-40 is ${cf2} and up to 20-30 is ${cf1}`,
      ans: f, sol: `वर्ग की बारंबारता = ${cf2} − ${cf1} = ${f}।` }; },
  // Madhyika varg ki nichli seema.
  (r, d) => { const n = pick(r, [50, 60, 80, 100]);
    const cfBefore = n / 2 - ri(r, 3, 9), f = ri(r, 12, 22);
    const lower = pick(r, [20, 30, 40, 50]);
    return { hi: `कुल बारंबारता ${n} है। वर्ग ${lower}-${lower + 10} से पहले की संचयी बारंबारता ${cfBefore} और इस वर्ग की बारंबारता ${f} है। माध्यिका वर्ग की निचली सीमा`,
      en: `the lower limit of the median class when the total frequency is ${n}, the cumulative frequency before class ${lower}-${lower + 10} is ${cfBefore} and its frequency is ${f}`,
      ans: lower, sol: `N/2 = ${n / 2}। संचयी बारंबारता ${cfBefore} से बढ़कर ${cfBefore + f} होती है और ${n / 2} इसी वर्ग में आता है, इसलिए माध्यिका वर्ग ${lower}-${lower + 10} है, निचली सीमा ${lower}।` }; },
  // Ogive se madhyika maan (diya gaya bindu).
  (r, d) => { const median = ri(r, 25, 75);
    const n = pick(r, [40, 60, 80]);
    return { hi: `ओजाइव पर संचयी बारंबारता ${n / 2} के सामने x-निर्देशांक ${median} मिलता है। आँकड़ों की माध्यिका`,
      en: `the median of the data when the ogive gives x-coordinate ${median} at cumulative frequency ${n / 2}`,
      ans: median, sol: `माध्यिका वही x-मान है जहाँ संचयी बारंबारता N/2 = ${n / 2} होती है: ${median}।` }; },
  // "Se kam" sanchayi: diye maan se kam vidyarthi.
  (r, d) => { const cf = ri(r, 12, 45), total = cf + ri(r, 15, 40);
    const mark = pick(r, [30, 40, 50, 60]);
    return { hi: `${total} विद्यार्थियों में से ${mark} से कम अंक पाने वालों की संचयी बारंबारता ${cf} है। ${mark} या उससे अधिक अंक पाने वाले विद्यार्थियों की संख्या`,
      en: `the number of students scoring ${mark} or more when ${cf} out of ${total} students score less than ${mark}`,
      ans: total - cf, sol: `${mark} या अधिक वाले = ${total} − ${cf} = ${total - cf} विद्यार्थी।` }; },
  // Varg chaudai aur sanchayi bindu ka x.
  (r, d) => { const upper = pick(r, [20, 30, 40, 50, 60]);
    const cf = ri(r, 15, 55);
    return { hi: `"से कम" संचयी बारंबारता वक्र पर वर्ग 10-${upper} के लिए बिंदु का x-निर्देशांक, जब संचयी बारंबारता ${cf} है`,
      en: `the x-coordinate of the point for class 10-${upper} on a less-than ogive when the cumulative frequency is ${cf}`,
      ans: upper, sol: `"से कम" ओजाइव में बिंदु ऊपरी सीमा पर बनता है, इसलिए x-निर्देशांक ${upper} है।` }; },
];
const OGIVE_EXTRA: SubTemplate[] = [
  // Ogive ki pehchan.
  (r, d) => { const n = pick(r, [40, 50, 60]);
    return { topicId: "rd10-14-t4", answer: "हाँ",
      textHi: `कथन की जाँच कीजिए: "संचयी बारंबारता वक्र (ओजाइव) से माध्यिका ज्ञात की जा सकती है।" कथन सही है या गलत — हाँ या नहीं में उत्तर दीजिए।`,
      textEn: `Check the statement: "The median can be found from the cumulative frequency curve (ogive)." Is it correct? Answer yes or no.`,
      solutionHi: `ओजाइव पर N/2 संचयी बारंबारता के सामने का x-मान ही माध्यिका होता है। कथन सही है।` }; },
];

// ----------------------------------------------------------------
// rd10-15-t2 Cards, Dice and Coins (ch15)
// Jawab sankhya roop me: anukool parinaam ginti ya guna roop,
// taaki MCQ vikalp saaf banein. Bhinn roop extra me.
// ----------------------------------------------------------------
const CARDS_CORES: CoreFn[] = [
  // Taash me laal patte.
  (r, d) => { const k = pick(r, [2, 4]);
    return { hi: `52 पत्तों की गड्डी से एक पत्ता निकालने पर लाल पत्ता आने की प्रायिकता का ${k * 52} गुना`,
      en: `${k * 52} times the probability of drawing a red card from a pack of 52 cards`,
      ans: k * 26, sol: `लाल पत्ते 26 हैं, प्रायिकता 26/52 = 1/2। ${k * 52} गुना = ${k * 26}।` }; },
  // Ikka aane ke anukool parinaam guna roop.
  (r, d) => { const k = pick(r, [13, 26, 52]);
    return { hi: `52 पत्तों की गड्डी से इक्का निकलने की प्रायिकता का ${k} गुना`,
      en: `${k} times the probability of drawing an ace from a pack of 52 cards`,
      ans: (k / 52) * 4, sol: `इक्के 4 हैं, प्रायिकता 4/52। ${k} गुना = ${(k / 52) * 4}।` }; },
  // Paase par sam sankhya.
  (r, d) => { const k = pick(r, [12, 18, 24, 30]);
    return { hi: `पासा फेंकने पर सम संख्या आने की प्रायिकता का ${k} गुना`,
      en: `${k} times the probability of getting an even number on throwing a die`,
      ans: k / 2, sol: `सम संख्याएँ 2, 4, 6 — कुल 3, प्रायिकता 3/6 = 1/2। ${k} गुना = ${k / 2}।` }; },
  // Paase par 3 se badi sankhya.
  (r, d) => { const k = pick(r, [12, 24, 36]);
    return { hi: `पासा फेंकने पर 3 से बड़ी संख्या आने की प्रायिकता का ${k} गुना`,
      en: `${k} times the probability of getting a number greater than 3 on throwing a die`,
      ans: k / 2, sol: `3 से बड़ी संख्याएँ 4, 5, 6 — कुल 3, प्रायिकता 1/2। ${k} गुना = ${k / 2}।` }; },
  // Do sikke: dono chit.
  (r, d) => { const k = pick(r, [20, 40, 60, 80]);
    return { hi: `दो सिक्के उछालने पर दोनों पर चित आने की प्रायिकता का ${k} गुना`,
      en: `${k} times the probability of getting heads on both coins when two coins are tossed`,
      ans: k / 4, sol: `कुल परिणाम 4, दोनों चित 1, प्रायिकता 1/4। ${k} गुना = ${k / 4}।` }; },
  // Tasveer wale patte (face cards).
  (r, d) => { const k = pick(r, [26, 52]);
    return { hi: `52 पत्तों की गड्डी से तस्वीर वाला पत्ता (गुलाम, बेगम, बादशाह) निकलने की प्रायिकता का ${k} गुना`,
      en: `${k} times the probability of drawing a face card from a pack of 52 cards`,
      ans: (k / 52) * 12, sol: `तस्वीर वाले पत्ते 12 हैं, प्रायिकता 12/52। ${k} गुना = ${(k / 52) * 12}।` }; },
  // Paase par abhajya sankhya.
  (r, d) => { const k = pick(r, [12, 18, 30]);
    return { hi: `पासा फेंकने पर अभाज्य संख्या आने की प्रायिकता का ${k} गुना`,
      en: `${k} times the probability of getting a prime number on throwing a die`,
      ans: k / 2, sol: `अभाज्य संख्याएँ 2, 3, 5 — कुल 3, प्रायिकता 1/2। ${k} गुना = ${k / 2}।` }; },
  // Teen sikke: teeno pat.
  (r, d) => { const k = pick(r, [24, 40, 64, 80]);
    return { hi: `तीन सिक्के उछालने पर तीनों पर पट आने की प्रायिकता का ${k} गुना`,
      en: `${k} times the probability of getting tails on all three coins when three coins are tossed`,
      ans: k / 8, sol: `कुल परिणाम 8, तीनों पट 1, प्रायिकता 1/8। ${k} गुना = ${k / 8}।` }; },
];
const CARDS_EXTRA: SubTemplate[] = [
  // Bhinn roop jawab.
  (r, d) => { const which = pick(r, [0, 1, 2]);
    const forms = [
      { hi: "52 पत्तों की गड्डी से काला पत्ता निकलने की प्रायिकता",
        en: "the probability of drawing a black card from a pack of 52 cards",
        ans: "1/2", sol: "काले पत्ते 26 हैं, प्रायिकता 26/52 = 1/2।" },
      { hi: "पासा फेंकने पर 6 आने की प्रायिकता",
        en: "the probability of getting 6 on throwing a die",
        ans: "1/6", sol: "कुल परिणाम 6, अनुकूल 1, प्रायिकता 1/6।" },
      { hi: "एक सिक्का उछालने पर चित आने की प्रायिकता",
        en: "the probability of getting heads when a coin is tossed",
        ans: "1/2", sol: "कुल परिणाम 2, अनुकूल 1, प्रायिकता 1/2।" },
    ];
    const f = forms[which];
    return { topicId: "rd10-15-t2", answer: f.ans,
      textHi: `${cap(f.hi)} ज्ञात कीजिए।`,
      textEn: `Find ${f.en}.`,
      solutionHi: f.sol }; },
];

// ----------------------------------------------------------------
// rd10-15-t3 Probability Word Problems (ch15)
// ----------------------------------------------------------------
const PROB_WORD_CORES: CoreFn[] = [
  // Thaili me gendein.
  (r, d) => { const red = ri(r, 3, 9), blue = ri(r, 2, 8), green = ri(r, 2, 7);
    const total = red + blue + green;
    return { hi: `थैली में ${red} लाल, ${blue} नीली और ${green} हरी गेंदें हैं। एक गेंद निकालने पर लाल गेंद आने की प्रायिकता का ${total} गुना`,
      en: `${total} times the probability of drawing a red ball from a bag with ${red} red, ${blue} blue and ${green} green balls`,
      ans: red, sol: `कुल गेंदें ${total}, लाल ${red}। प्रायिकता ${red}/${total}, ${total} गुना = ${red}।`,
      second: { hi: "कुल गेंदों की संख्या", en: "the total number of balls", ans: total } }; },
  // Kaksha me ladke-ladkiyaan.
  (r, d) => { const boys = ri(r, 15, 30), girls = ri(r, 12, 28);
    const total = boys + girls;
    return { hi: `कक्षा में ${boys} लड़के और ${girls} लड़कियाँ हैं। यादृच्छिक रूप से चुने गए विद्यार्थी के लड़की होने की प्रायिकता का ${total} गुना`,
      en: `${total} times the probability that a randomly chosen student is a girl in a class of ${boys} boys and ${girls} girls`,
      ans: girls, sol: `कुल विद्यार्थी ${total}, लड़कियाँ ${girls}। प्रायिकता ${girls}/${total}, ${total} गुना = ${girls}।` }; },
  // 1 se N tak sankhya, sam hone ki prayikta guna.
  (r, d) => { const n = pick(r, [20, 30, 40, 50, 60]);
    return { hi: `1 से ${n} तक की संख्याओं में से एक संख्या चुनने पर सम संख्या आने की प्रायिकता का ${n} गुना`,
      en: `${n} times the probability of choosing an even number from 1 to ${n}`,
      ans: n / 2, sol: `सम संख्याएँ ${n / 2} हैं, प्रायिकता ${n / 2}/${n}। ${n} गुना = ${n / 2}।` }; },
  // Lottery ticket.
  (r, d) => { const total = pick(r, [100, 200, 500, 1000]);
    const prizes = pick(r, [5, 10, 20, 25]);
    return { hi: `${total} लॉटरी टिकटों में ${prizes} पर इनाम है। एक टिकट खरीदने पर इनाम मिलने की प्रायिकता का ${total} गुना`,
      en: `${total} times the probability of winning a prize when ${prizes} out of ${total} lottery tickets have prizes`,
      ans: prizes, sol: `प्रायिकता ${prizes}/${total} है, ${total} गुना = ${prizes}।` }; },
  // Dibbe me kharab bulb.
  (r, d) => { const total = pick(r, [20, 24, 30, 40]), bad = ri(r, 2, 8);
    return { hi: `${total} बल्बों में ${bad} खराब हैं। एक बल्ब निकालने पर अच्छे बल्ब की प्रायिकता का ${total} गुना`,
      en: `${total} times the probability of drawing a good bulb when ${bad} out of ${total} bulbs are defective`,
      ans: total - bad, sol: `अच्छे बल्ब ${total - bad} हैं, प्रायिकता ${total - bad}/${total}। ${total} गुना = ${total - bad}।`,
      second: { hi: "अच्छे बल्बों की संख्या", en: "the number of good bulbs", ans: total - bad } }; },
  // Pustak ke panne, varg sankhya.
  (r, d) => { const n = pick(r, [50, 100, 200]);
    const squares = Math.floor(Math.sqrt(n));
    return { hi: `पुस्तक के ${n} पन्नों में से एक पन्ना खोलने पर पन्ना संख्या वर्ग संख्या होने की प्रायिकता का ${n} गुना`,
      en: `${n} times the probability that a randomly opened page of a ${n}-page book has a square number`,
      ans: squares, sol: `1 से ${n} तक वर्ग संख्याएँ ${squares} हैं। प्रायिकता ${squares}/${n}, ${n} गुना = ${squares}।` }; },
  // Thaili me sikke.
  (r, d) => { const a = ri(r, 4, 12), b = ri(r, 3, 10);
    const total = a + b;
    return { hi: `थैली में ${a} एक रुपये के और ${b} पाँच रुपये के सिक्के हैं। एक सिक्का निकालने पर पाँच रुपये का सिक्का आने की प्रायिकता का ${total} गुना`,
      en: `${total} times the probability of drawing a five-rupee coin from a bag with ${a} one-rupee and ${b} five-rupee coins`,
      ans: b, sol: `कुल सिक्के ${total}, पाँच रुपये के ${b}। प्रायिकता ${b}/${total}, ${total} गुना = ${b}।` }; },
  // Janm din wala saral: leap varsh me 53 ravivar — guna roop.
  (r, d) => { const k = pick(r, [14, 28, 42]);
    return { hi: `लीप वर्ष में 53 रविवार होने की प्रायिकता का ${k} गुना`,
      en: `${k} times the probability that a leap year has 53 Sundays`,
      ans: (k / 7) * 2, sol: `लीप वर्ष में 366 दिन = 52 सप्ताह + 2 दिन। 53वाँ रविवार आने की प्रायिकता 2/7। ${k} गुना = ${(k / 7) * 2}।` }; },
];
const PROB_WORD_EXTRA: SubTemplate[] = [
  // Bhinn roop shabdik.
  (r, d) => { const red = ri(r, 2, 8), blue = ri(r, 2, 8);
    const total = red + blue;
    return { topicId: "rd10-15-t3", answer: frac(red, total),
      textHi: `थैली में ${red} लाल और ${blue} नीली गेंदें हैं। एक गेंद निकालने पर लाल गेंद आने की प्रायिकता ज्ञात कीजिए।`,
      textEn: `A bag has ${red} red and ${blue} blue balls. Find the probability of drawing a red ball.`,
      solutionHi: `कुल गेंदें ${total}, लाल ${red}। प्रायिकता = ${red}/${total} = ${frac(red, total)}।` }; },
];

export const CLASS10_SUB_TEMPLATES: Record<string, SubTemplate[]> = {
  ch01: [...EUCLID_CORES.flatMap((c) => angles("rd10-01-t1", c)), ...EUCLID_EXTRA,
    ...DECIMAL_CORES.flatMap((c) => angles("rd10-01-t5", c)), ...DECIMAL_EXTRA],
  ch02: [...DIVALG_CORES.flatMap((c) => angles("rd10-02-t3", c)), ...DIVALG_EXTRA,
    ...FACTOR_CORES.flatMap((c) => angles("rd10-02-t4", c)), ...FACTOR_EXTRA],
  ch03: [...CROSS_CORES.flatMap((c) => angles("rd10-03-t4", c)), ...CROSS_EXTRA],
  ch04: [...COMPLETE_CORES.flatMap((c) => angles("rd10-04-t2", c)), ...COMPLETE_EXTRA],
  ch07: [...AREA_TRI_CORES.flatMap((c) => angles("rd10-06-t3", c)), ...AREA_TRI_EXTRA,
    ...CENTROID_CORES.flatMap((c) => angles("rd10-06-t4", c)), ...CENTROID_EXTRA],
  ch06: [...SIM_AREA_CORES.flatMap((c) => angles("rd10-07-t4", c)), ...SIM_AREA_EXTRA,
    ...PYTH_CORES.flatMap((c) => angles("rd10-07-t5", c)), ...PYTH_EXTRA],
  ch10: [...TANGENT_CORES.flatMap((c) => angles("rd10-08-t2", c)), ...TANGENT_EXTRA],
  ch08: [...COMPLEMENT_CORES.flatMap((c) => angles("rd10-09-t3", c)), ...COMPLEMENT_EXTRA,
    ...IDENTITY_CORES.flatMap((c) => angles("rd10-10-t2", c)), ...IDENTITY_EXTRA,
    ...ELIM_CORES.flatMap((c) => angles("rd10-10-t3", c)), ...ELIM_EXTRA],
  ch09: [...ELEVATION_CORES.flatMap((c) => angles("rd10-11-t1", c)), ...ELEVATION_EXTRA,
    ...DEPRESSION_CORES.flatMap((c) => angles("rd10-11-t2", c)), ...DEPRESSION_EXTRA],
  ch12: [...ARC_CORES.flatMap((c) => angles("rd10-12-t2", c)), ...ARC_EXTRA],
  ch13: [...FRUSTUM_CORES.flatMap((c) => angles("rd10-13-t3", c)), ...FRUSTUM_EXTRA],
  ch14: [...OGIVE_CORES.flatMap((c) => angles("rd10-14-t4", c)), ...OGIVE_EXTRA],
  ch15: [...CARDS_CORES.flatMap((c) => angles("rd10-15-t2", c)), ...CARDS_EXTRA,
    ...PROB_WORD_CORES.flatMap((c) => angles("rd10-15-t3", c)), ...PROB_WORD_EXTRA],
};
