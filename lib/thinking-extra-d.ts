// Thinking-angle templates (set D): chapters ch01–ch05, 22 per chapter.
// Angles rotate: reverse, galti-pakdo (find-the-mistake), pattern,
// asli-zindagi (real-life), kyon-proof, do-concept (concept-mixing),
// andaza (estimate), table/graph padho, statement sahi-galat with reasoning.
// Every answer is computed in code from the printed numbers.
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
const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);
const NAMES: readonly (readonly [string, string])[] = [
  ["रमेश", "Ramesh"], ["सुनीता", "Sunita"], ["अमित", "Amit"], ["पूजा", "Pooja"],
  ["विकास", "Vikas"], ["नेहा", "Neha"], ["सुरेश", "Suresh"], ["काजल", "Kajal"],
  ["रोहित", "Rohit"], ["अंजली", "Anjali"], ["मोहन", "Mohan"], ["गीता", "Geeta"],
];
const clampD = (d: number) => Math.max(0, Math.min(3, Math.floor(d || 0)));
/** "+ 5" / "- 5" for printing signed terms. */
const sgn = (n: number) => (n >= 0 ? `+ ${n}` : `- ${-n}`);
/** Fraction in lowest terms, or integer. */
const frac = (a: number, b: number) => {
  const g = gcd(a, b) || 1; const x = a / g, y = b / g;
  return y === 1 ? String(x) : `${x}/${y}`;
};
/** Trim a decimal for printing. */
const fmt = (x: number) => String(Math.round(x * 1000) / 1000);
/** ax² + bx + c with tidy coefficients. */
const poly2 = (a: number, b: number, c: number) => {
  const head = a === 1 ? "x²" : a === -1 ? "-x²" : `${a}x²`;
  const mid = b === 0 ? "" : b === 1 ? " + x" : b === -1 ? " - x" : ` ${sgn(b)}x`;
  const tail = c === 0 ? "" : ` ${sgn(c)}`;
  return head + mid + tail;
};
/** Prime factorisation string, e.g. 60 -> "2^2 × 3 × 5". */
function factorString(n: number): string {
  const parts: string[] = [];
  let x = Math.abs(n);
  for (let p = 2; p * p <= x; p++) {
    if (x % p !== 0) continue;
    let e = 0;
    while (x % p === 0) { x /= p; e++; }
    parts.push(e === 1 ? String(p) : `${p}^${e}`);
  }
  if (x > 1) parts.push(String(x));
  return parts.length ? parts.join(" × ") : "1";
}
const mk = (topicId: string, direction: string, answer: string, textHi: string, textEn: string,
  solutionHi: string, solutionEn: string): Draft =>
  ({ topicId, direction, answer, textHi, textEn, solutionHi, solutionEn });

export const THINKING_EXTRA_D: Record<string, Template[]> = {
  // ================= ch01 Real Numbers =================
  ch01: [
    // reverse: smallest divisor to make a perfect cube
    (r) => {
      const [e2, e3, e5] = pick(r, [[4, 2, 1], [1, 5, 2], [5, 1, 4], [2, 4, 5], [4, 5, 1]] as const);
      const n = 2 ** e2 * 3 ** e3 * 5 ** e5;
      const div = 2 ** (e2 % 3) * 3 ** (e3 % 3) * 5 ** (e5 % 3);
      const root = Math.round(Math.cbrt(n / div));
      return mk("ch01-fta", "reverse", String(div),
        `संख्या ${n} को किस सबसे छोटी प्राकृत संख्या से भाग दें कि भागफल पूर्ण घन (perfect cube) बन जाए? अभाज्य गुणनखंड से कारण बताइए और बने घन का घनमूल भी निकालिए।`,
        `By which smallest natural number should ${n} be divided so that the quotient is a perfect cube? Explain using prime factorisation and also find the cube root of the cube so obtained.`,
        `${n} = 2^${e2} × 3^${e3} × 5^${e5}। पूर्ण घन में हर घात 3 की गुणज होती है, इसलिए बची हुई घातों वाला भाग ${div} हटाना होगा। ${n} ÷ ${div} = ${n / div} = ${root}³, घनमूल ${root}।`,
        `${n} = 2^${e2} × 3^${e3} × 5^${e5}. In a perfect cube every exponent is a multiple of 3, so the leftover part ${div} must be removed. ${n} ÷ ${div} = ${n / div} = ${root}³, whose cube root is ${root}.`);
    },
    // galti-pakdo: "odd, so prime"
    (r) => {
      const [p, q] = pick(r, [[7, 13], [11, 13], [17, 19], [13, 17], [19, 23], [11, 17]] as const);
      const n = p * q;
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch01-fta", "mistake", `${n} = ${p} × ${q}, अभाज्य नहीं`,
        `${nHi} कहता है — "${n} विषम संख्या है और 3, 5 से नहीं कटती, इसलिए ${n} अभाज्य है।" उसकी जाँच अधूरी क्यों है? ${n} का सही अभाज्य गुणनखंड निकालकर दिखाइए।`,
        `${nEn} says: "${n} is odd and is not divisible by 3 or 5, so ${n} is prime." Why is this test incomplete? Find the correct prime factorisation of ${n}.`,
        `अभाज्य होने के लिए √${n} ≈ ${fmt(Math.sqrt(n))} तक के सभी अभाज्यों से जाँच करनी होती है, सिर्फ़ 3 और 5 से नहीं। वास्तव में ${n} = ${p} × ${q}, इसलिए ${n} अभाज्य नहीं है। विषम होना अभाज्य होने की गारंटी नहीं देता।`,
        `To test primality one must check all primes up to √${n} ≈ ${fmt(Math.sqrt(n))}, not just 3 and 5. In fact ${n} = ${p} × ${q}, so ${n} is not prime. Being odd does not guarantee being prime.`);
    },
    // pattern: consecutive numbers are coprime
    (r, d) => {
      const k = ri(r, 12, 30 + clampD(d) * 10);
      return mk("ch01-hcf-lcm", "pattern", `HCF = 1, LCM = ${k * (k + 1)}`,
        `क्रमागत संख्याओं के जोड़े देखिए — (8, 9), (14, 15), (20, 21) — हर जोड़े का HCF 1 आता है। HCF(${k}, ${k + 1}) और LCM(${k}, ${k + 1}) निकालिए और सिद्ध कीजिए कि कोई भी दो क्रमागत संख्याएँ हमेशा सह-अभाज्य होती हैं।`,
        `Look at pairs of consecutive numbers — (8, 9), (14, 15), (20, 21) — the HCF of each pair is 1. Find HCF(${k}, ${k + 1}) and LCM(${k}, ${k + 1}), and prove that any two consecutive numbers are always coprime.`,
        `मान लीजिए d दोनों ${k} और ${k + 1} को बाँटता है; तब d उनके अंतर 1 को भी बाँटेगा, इसलिए d = 1। अतः HCF = 1 और LCM = गुणनफल = ${k} × ${k + 1} = ${k * (k + 1)}। यही तर्क हर क्रमागत जोड़े पर लागू होता है।`,
        `Suppose d divides both ${k} and ${k + 1}; then d also divides their difference 1, so d = 1. Hence HCF = 1 and LCM = product = ${k} × ${k + 1} = ${k * (k + 1)}. The same argument works for every consecutive pair.`);
    },
    // asli-zindagi: stacking books to equal height (LCM)
    (r) => {
      const [a, b] = pick(r, [[6, 8], [8, 12], [9, 12], [10, 15], [12, 16]] as const);
      const l = lcm(a, b);
      return mk("ch01-hcf-lcm", "real-life", `${l} सेमी, ${l / a} और ${l / b} किताबें`,
        `एक प्रकार की किताब ${a} सेमी मोटी है और दूसरी प्रकार की ${b} सेमी मोटी। दोनों प्रकार की अलग-अलग ढेरियाँ बनाकर ऊँचाई बराबर करनी है, कम से कम ऊँचाई पर। वह ऊँचाई कितनी होगी और हर ढेरी में कितनी किताबें लगेंगी?`,
        `One kind of book is ${a} cm thick and another kind is ${b} cm thick. Separate stacks of the two kinds are to be made with equal height, at the smallest possible height. What is that height, and how many books are in each stack?`,
        `बराबर ऊँचाई ${a} और ${b} दोनों की गुणज होगी; सबसे छोटी LCM(${a}, ${b}) = ${l} सेमी। पहली ढेरी में ${l} ÷ ${a} = ${l / a} और दूसरी में ${l} ÷ ${b} = ${l / b} किताबें लगेंगी।`,
        `The equal height must be a multiple of both ${a} and ${b}; the smallest is LCM(${a}, ${b}) = ${l} cm. The first stack needs ${l} ÷ ${a} = ${l / a} books and the second ${l} ÷ ${b} = ${l / b} books.`);
    },
    // kyon-proof: product of two irrationals can be rational
    (r) => {
      const p = pick(r, [2, 3, 5, 7, 11]);
      const a = ri(r, 2, 6);
      return mk("ch01-irrational", "why-proof", `गलत — √${p} × ${a}√${p} = ${a * p}`,
        `कथन जाँचिए — "दो अपरिमेय संख्याओं का गुणनफल हमेशा अपरिमेय होता है।" √${p} और ${a}√${p} का गुणनफल निकालकर कथन सही या गलत बताइए, तर्क के साथ।`,
        `Test the statement: "The product of two irrational numbers is always irrational." Compute the product of √${p} and ${a}√${p} and state, with reasoning, whether the statement is true or false.`,
        `√${p} और ${a}√${p} दोनों अपरिमेय हैं, पर गुणनफल √${p} × ${a}√${p} = ${a} × (√${p})² = ${a} × ${p} = ${a * p}, जो परिमेय है। इसलिए कथन गलत है — एक ही उदाहरण उसे तोड़ देता है।`,
        `Both √${p} and ${a}√${p} are irrational, but their product is √${p} × ${a}√${p} = ${a} × (√${p})² = ${a} × ${p} = ${a * p}, which is rational. So the statement is false — one counterexample is enough to break it.`);
    },
    // do-concept: terminating decimal from denominator form
    (r) => {
      const [num, den, term] = pick(r, [[7, 40, true], [13, 3125, true], [17, 8, true], [11, 30, false], [23, 75, false], [19, 125, true], [29, 48, false]] as const);
      const g = gcd(num, den); const q = den / g;
      return mk("ch01-fta", "two-concept", term ? "सांत दशमलव" : "असांत आवर्ती दशमलव",
        `भिन्न ${num}/${den} का दशमलव प्रसार सांत (terminating) होगा या असांत आवर्ती? बिना भाग दिए, हर के अभाज्य गुणनखंड देखकर निर्णय कीजिए और नियम लिखिए।`,
        `Will the decimal expansion of the fraction ${num}/${den} be terminating or non-terminating repeating? Decide without dividing, by looking at the prime factorisation of the denominator, and state the rule.`,
        `सरलतम रूप में हर ${q} = ${factorString(q)} है। ${term ? `हर में केवल अभाज्य 2 और 5 हैं (2^a × 5^b रूप), इसलिए प्रसार सांत होगा।` : `हर में 2 और 5 के अलावा अन्य अभाज्य गुणनखंड है, इसलिए प्रसार असांत आवर्ती होगा।`} नियम: सरलतम भिन्न का प्रसार तभी सांत होता है जब हर 2^a × 5^b रूप का हो।`,
        `In lowest terms the denominator is ${q} = ${factorString(q)}. ${term ? `It has only the primes 2 and 5 (of the form 2^a × 5^b), so the expansion terminates.` : `It has a prime factor other than 2 and 5, so the expansion is non-terminating repeating.`} Rule: a fraction in lowest terms terminates exactly when its denominator is of the form 2^a × 5^b.`);
    },
    // andaza: locate sqrt(n) between integers, closer to which
    (r) => {
      const k = ri(r, 6, 15);
      const off = ri(r, 1, 2 * k);
      const n = k * k + off;
      const closer = off <= k ? k : k + 1;
      return mk("ch01-irrational", "estimate", `${k} और ${k + 1} के बीच, ${closer} के पास`,
        `बिना कैलकुलेटर के अंदाज़ा लगाइए — √${n} किन दो क्रमागत पूर्णांकों के बीच है और किसके ज़्यादा पास है? वर्गों की तुलना से कारण दीजिए।`,
        `Estimate without a calculator: between which two consecutive integers does √${n} lie, and to which of them is it closer? Give your reason by comparing squares.`,
        `${k}² = ${k * k} < ${n} < ${(k + 1) * (k + 1)} = ${k + 1}², इसलिए ${k} < √${n} < ${k + 1}। बीच का वर्ग (${k}.5)² = ${fmt((k + 0.5) ** 2)} है; ${n} इससे ${n < (k + 0.5) ** 2 ? "छोटा" : "बड़ा"} है, इसलिए √${n} ${closer} के ज़्यादा पास है।`,
        `${k}² = ${k * k} < ${n} < ${(k + 1) * (k + 1)} = ${k + 1}², so ${k} < √${n} < ${k + 1}. The midpoint square is (${k}.5)² = ${fmt((k + 0.5) ** 2)}; since ${n} is ${n < (k + 0.5) ** 2 ? "smaller" : "larger"} than that, √${n} is closer to ${closer}.`);
    },
    // table padho: HCF from exponent table (min exponents)
    (r) => {
      const [a2, a3, a5] = [ri(r, 2, 5), ri(r, 1, 4), ri(r, 0, 3)];
      const [b2, b3, b5] = [ri(r, 1, 4), ri(r, 2, 5), ri(r, 1, 3)];
      const A = 2 ** a2 * 3 ** a3 * 5 ** a5, B = 2 ** b2 * 3 ** b3 * 5 ** b5;
      const h = gcd(A, B), l = lcm(A, B);
      return mk("ch01-hcf-lcm", "table-graph", `HCF = ${h}, LCM = ${l}`,
        `तालिका पढ़िए — संख्या ${A} = 2^${a2} × 3^${a3}${a5 ? ` × 5^${a5}` : ""} और संख्या ${B} = 2^${b2} × 3^${b3} × 5^${b5}। तालिका की घातों से ही HCF और LCM निकालिए: HCF में हर अभाज्य की कौन-सी घात आएगी और LCM में कौन-सी, यह नियम भी लिखिए।`,
        `Read the table: the number ${A} = 2^${a2} × 3^${a3}${a5 ? ` × 5^${a5}` : ""} and the number ${B} = 2^${b2} × 3^${b3} × 5^${b5}. Find the HCF and LCM from these exponents alone, and state which exponent of each prime goes into the HCF and which into the LCM.`,
        `HCF में हर अभाज्य की छोटी घात आती है: 2^${Math.min(a2, b2)} × 3^${Math.min(a3, b3)} × 5^${Math.min(a5, b5)} = ${h}। LCM में बड़ी घात आती है: 2^${Math.max(a2, b2)} × 3^${Math.max(a3, b3)} × 5^${Math.max(a5, b5)} = ${l}।`,
        `The HCF takes the smaller exponent of each prime: 2^${Math.min(a2, b2)} × 3^${Math.min(a3, b3)} × 5^${Math.min(a5, b5)} = ${h}. The LCM takes the larger exponent: 2^${Math.max(a2, b2)} × 3^${Math.max(a3, b3)} × 5^${Math.max(a5, b5)} = ${l}.`);
    },
    // statement sahi-galat: LCM always greater than both
    (r) => {
      const a = ri(r, 4, 12), m = ri(r, 2, 5), b = a * m;
      return mk("ch01-hcf-lcm", "statement", `गलत — LCM(${a}, ${b}) = ${b}`,
        `कथन जाँचिए — "दो संख्याओं का LCM दोनों संख्याओं से हमेशा बड़ा होता है।" ${a} और ${b} का उदाहरण लेकर कथन सही या गलत बताइए और सही नियम लिखिए।`,
        `Test the statement: "The LCM of two numbers is always greater than both numbers." Use the example of ${a} and ${b} to decide whether it is true or false, and write the correct rule.`,
        `${b}, ${a} का गुणज है (${b} = ${a} × ${m}), इसलिए LCM(${a}, ${b}) = ${b} — बड़ी संख्या के बराबर, उससे बड़ा नहीं। कथन गलत है। सही नियम: LCM ≥ बड़ी संख्या, और बराबरी तब होती है जब एक संख्या दूसरी को बाँटे।`,
        `${b} is a multiple of ${a} (${b} = ${a} × ${m}), so LCM(${a}, ${b}) = ${b} — equal to the larger number, not greater. The statement is false. Correct rule: LCM ≥ the larger number, with equality exactly when one number divides the other.`);
    },
    // reverse: HCF + ratio of numbers -> numbers and LCM
    (r, d) => {
      const h = ri(r, 3, 8 + clampD(d) * 2);
      const [u, v] = pick(r, [[3, 5], [4, 7], [5, 8], [3, 8], [5, 7], [4, 9]] as const);
      const a = h * u, b = h * v, l = h * u * v;
      return mk("ch01-hcf-lcm", "reverse", `${a} और ${b}, LCM = ${l}`,
        `दो संख्याओं का HCF ${h} है और उनका अनुपात ${u} : ${v} है। दोनों संख्याएँ और उनका LCM निकालिए। यह भी समझाइए कि अनुपात की संख्याएँ सह-अभाज्य क्यों होनी चाहिए।`,
        `The HCF of two numbers is ${h} and their ratio is ${u} : ${v}. Find both numbers and their LCM. Also explain why the numbers in the ratio must be coprime.`,
        `संख्याएँ ${h} × ${u} = ${a} और ${h} × ${v} = ${b} हैं। LCM = ${h} × ${u} × ${v} = ${l}। अनुपात सरलतम रूप में होता है, इसलिए ${u} और ${v} का कोई उभयनिष्ठ गुणनखंड नहीं बचा — वरना वह HCF में और जुड़ जाता।`,
        `The numbers are ${h} × ${u} = ${a} and ${h} × ${v} = ${b}. Their LCM is ${h} × ${u} × ${v} = ${l}. A ratio is written in lowest terms, so ${u} and ${v} share no common factor — otherwise that factor would belong to the HCF as well.`);
    },
    // galti-pakdo: HCF of three numbers
    (r) => {
      const g = ri(r, 3, 7);
      const [u, v, w] = pick(r, [[4, 6, 9], [6, 10, 15], [8, 12, 18], [9, 12, 20], [10, 15, 25]] as const);
      const a = g * u, b = g * v, c = g * w;
      const h = gcd(gcd(a, b), c), wrong = gcd(a, b);
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch01-hcf-lcm", "mistake", `HCF = ${h}`,
        `${nHi} ने HCF(${a}, ${b}, ${c}) निकालने के लिए सिर्फ़ पहली दो संख्याओं का HCF ${wrong} लिख दिया। गलती कहाँ है? तीनों का सही HCF निकालिए।`,
        `To find HCF(${a}, ${b}, ${c}), ${nEn} wrote only the HCF of the first two numbers, ${wrong}. Where is the mistake? Find the correct HCF of all three.`,
        `HCF को तीनों संख्याओं को बाँटना चाहिए, पर ${wrong}, ${c} को नहीं बाँटता। सही तरीका: HCF(${a}, ${b}, ${c}) = HCF(HCF(${a}, ${b}), ${c}) = HCF(${wrong}, ${c}) = ${h}।`,
        `The HCF must divide all three numbers, but ${wrong} does not divide ${c}. The correct method is HCF(${a}, ${b}, ${c}) = HCF(HCF(${a}, ${b}), ${c}) = HCF(${wrong}, ${c}) = ${h}.`);
    },
    // pattern: trailing zeros from 2s and 5s
    (r) => {
      const a = ri(r, 3, 8), b = ri(r, 2, 7);
      const z = Math.min(a, b);
      return mk("ch01-fta", "pattern", `${z} शून्य`,
        `संख्या 2^${a} × 5^${b} के अंत में कितने शून्य आएँगे? पूरी संख्या लिखे बिना, 10 = 2 × 5 के जोड़े गिनकर बताइए।`,
        `How many zeros will there be at the end of the number 2^${a} × 5^${b}? Answer without writing out the whole number, by counting pairs that make 10 = 2 × 5.`,
        `हर शून्य के लिए एक 2 और एक 5 का जोड़ा चाहिए। जोड़ों की संख्या = min(${a}, ${b}) = ${z}, इसलिए अंत में ${z} शून्य आएँगे। बचे हुए गुणनखंड शून्य नहीं बढ़ाते।`,
        `Each trailing zero needs one pair 2 × 5. The number of pairs is min(${a}, ${b}) = ${z}, so there will be ${z} zeros at the end. The leftover factors add no more zeros.`);
    },
    // asli-zindagi: two buses with offset start
    (r) => {
      const [a, b] = pick(r, [[12, 18], [15, 20], [10, 15], [12, 20], [18, 24]] as const);
      const off = gcd(a, b);
      let T = a;
      while (T < off || (T - off) % b !== 0) T += a;
      return mk("ch01-hcf-lcm", "real-life", `${T} मिनट बाद`,
        `एक बस हर ${a} मिनट में छूटती है और दूसरी बस हर ${b} मिनट में, लेकिन दूसरी बस पहली के ${off} मिनट बाद शुरू होती है। शुरुआत के कितने मिनट बाद दोनों बसें पहली बार एक साथ छूटेंगी?`,
        `One bus leaves every ${a} minutes and another every ${b} minutes, but the second bus starts ${off} minutes after the first. How many minutes after the start will the two buses first leave together?`,
        `पहली बस के समय ${a} के गुणज हैं; दूसरी के समय ${off}, ${off + b}, ${off + 2 * b}, … हैं। दोनों सूचियों में पहला उभयनिष्ठ समय ${T} मिनट है: ${T} = ${T / a} × ${a} और ${T} = ${off} + ${(T - off) / b} × ${b}। इसलिए ${T} मिनट बाद दोनों साथ छूटेंगी।`,
        `The first bus leaves at multiples of ${a}; the second at ${off}, ${off + b}, ${off + 2 * b}, … The first time common to both lists is ${T} minutes: ${T} = ${T / a} × ${a} and ${T} = ${off} + ${(T - off) / b} × ${b}. So they first leave together after ${T} minutes.`);
    },
    // kyon-proof: p | a² => p | a via FTA
    (r) => {
      const p = pick(r, [3, 5, 7, 11, 13]);
      return mk("ch01-fta", "why-proof", `${p} | a अवश्य`,
        `अंकगणित की आधारभूत प्रमेय (FTA) का उपयोग करके समझाइए — यदि अभाज्य संख्या ${p}, a² को बाँटती है, तो ${p}, a को भी क्यों बाँटेगी? a के अभाज्य गुणनखंड में ${p} की घात पर ध्यान दीजिए।`,
        `Using the Fundamental Theorem of Arithmetic, explain why, if the prime ${p} divides a², then ${p} must also divide a. Pay attention to the exponent of ${p} in the prime factorisation of a.`,
        `मान लीजिए a के गुणनखंड में ${p} की घात e है (e = 0 भी हो सकती है)। तब a² में ${p} की घात 2e होगी। ${p} | a² का अर्थ है 2e ≥ 1, इसलिए e ≥ 1 (e पूर्णांक है), अर्थात ${p} a के गुणनखंड में है — ${p} | a।`,
        `Suppose the exponent of ${p} in the factorisation of a is e (possibly e = 0). Then in a² the exponent of ${p} is 2e. The condition ${p} | a² means 2e ≥ 1, so e ≥ 1 since e is an integer; that is, ${p} occurs in a itself, so ${p} | a.`);
    },
    // do-concept: irrational between two rationals
    (r) => {
      const a = ri(r, 2, 6);
      const n = a * a + ri(r, 1, 2 * a);
      return mk("ch01-irrational", "two-concept", `√${n}`,
        `${a} और ${a + 1} के बीच एक अपरिमेय संख्या लिखिए और सिद्ध कीजिए कि वह सच में दोनों के बीच है और अपरिमेय भी है।`,
        `Write an irrational number between ${a} and ${a + 1}, and prove that it really lies between them and is irrational.`,
        `√${n} लीजिए। ${a}² = ${a * a} < ${n} < ${(a + 1) * (a + 1)} = ${a + 1}², इसलिए ${a} < √${n} < ${a + 1}। ${n} पूर्ण वर्ग नहीं है, इसलिए √${n} अपरिमेय है।`,
        `Take √${n}. Since ${a}² = ${a * a} < ${n} < ${(a + 1) * (a + 1)} = ${a + 1}², we get ${a} < √${n} < ${a + 1}. And ${n} is not a perfect square, so √${n} is irrational.`);
    },
    // andaza/count: number of divisors from exponents
    (r) => {
      const [e2, e3, e5] = pick(r, [[3, 2, 1], [4, 1, 2], [2, 3, 1], [5, 2, 0], [3, 3, 2]] as const);
      const n = 2 ** e2 * 3 ** e3 * 5 ** e5;
      const count = (e2 + 1) * (e3 + 1) * (e5 + 1);
      return mk("ch01-fta", "estimate", `${count} भाजक`,
        `संख्या ${n} = 2^${e2} × 3^${e3}${e5 ? ` × 5^${e5}` : ""} के कुल कितने भाजक (divisors) हैं? सारे भाजक लिखे बिना, घातों से गिनती का तरीका समझाकर निकालिए।`,
        `How many divisors in total does the number ${n} = 2^${e2} × 3^${e3}${e5 ? ` × 5^${e5}` : ""} have? Find the count from the exponents, explaining the method, without listing all the divisors.`,
        `हर भाजक में 2 की घात 0 से ${e2} तक (${e2 + 1} विकल्प), 3 की घात 0 से ${e3} तक (${e3 + 1} विकल्प)${e5 ? ` और 5 की घात 0 से ${e5} तक (${e5 + 1} विकल्प)` : ""} हो सकती है। कुल भाजक = ${e2 + 1} × ${e3 + 1}${e5 ? ` × ${e5 + 1}` : ""} = ${count}।`,
        `In any divisor, the exponent of 2 can be 0 to ${e2} (${e2 + 1} choices), the exponent of 3 can be 0 to ${e3} (${e3 + 1} choices)${e5 ? `, and the exponent of 5 can be 0 to ${e5} (${e5 + 1} choices)` : ""}. Total divisors = ${e2 + 1} × ${e3 + 1}${e5 ? ` × ${e5 + 1}` : ""} = ${count}.`);
    },
    // table/factor-tree: missing branch
    (r) => {
      const [p, q, s] = pick(r, [[2, 3, 7], [3, 5, 7], [2, 5, 11], [3, 7, 11], [2, 3, 13]] as const);
      const n = p * q * s, mid = q * s;
      return mk("ch01-fta", "table-graph", `छूटी संख्या ${mid} = ${q} × ${s}`,
        `गुणनखंड वृक्ष (factor tree) में ${n} को पहले ${p} और एक छूटी हुई संख्या में तोड़ा गया, फिर छूटी संख्या को ${q} और ${s} में तोड़ा गया। छूटी संख्या निकालिए और ${n} का अभाज्य गुणनखंड लिखिए। वृक्ष अलग क्रम से तोड़ने पर भी अंतिम अभाज्य वही क्यों रहते हैं?`,
        `In a factor tree, ${n} was first split into ${p} and a missing number, and then the missing number was split into ${q} and ${s}. Find the missing number and write the prime factorisation of ${n}. Why do the final primes stay the same even if the tree is split in a different order?`,
        `छूटी संख्या = ${n} ÷ ${p} = ${mid} = ${q} × ${s}। इसलिए ${n} = ${p} × ${q} × ${s}। FTA कहती है अभाज्य गुणनखंड (क्रम छोड़कर) अद्वितीय होता है, इसलिए तोड़ने का क्रम बदलने से अंतिम अभाज्य नहीं बदलते।`,
        `The missing number is ${n} ÷ ${p} = ${mid} = ${q} × ${s}. Hence ${n} = ${p} × ${q} × ${s}. The Fundamental Theorem of Arithmetic says the prime factorisation is unique apart from order, so changing the order of splitting does not change the final primes.`);
    },
    // statement sahi-galat: sum of two irrationals
    (r) => {
      const p = pick(r, [2, 3, 5, 7]);
      const a = ri(r, 3, 9), b = ri(r, 2, 8);
      return mk("ch01-irrational", "statement", `गलत — योग ${a + b}`,
        `कथन जाँचिए — "दो अपरिमेय संख्याओं का योग हमेशा अपरिमेय होता है।" (${a} + √${p}) और (${b} − √${p}) का योग निकालकर कथन सही या गलत बताइए।`,
        `Test the statement: "The sum of two irrational numbers is always irrational." Compute the sum of (${a} + √${p}) and (${b} − √${p}) and decide whether the statement is true or false.`,
        `दोनों संख्याएँ अपरिमेय हैं, पर योग = (${a} + √${p}) + (${b} − √${p}) = ${a + b}, जो परिमेय है — √${p} कट गया। इसलिए कथन गलत है।`,
        `Both numbers are irrational, but their sum is (${a} + √${p}) + (${b} − √${p}) = ${a + b}, which is rational — the √${p} terms cancel. Hence the statement is false.`);
    },
    // reverse: smallest number with given remainder
    (r) => {
      const [a, b] = pick(r, [[6, 8], [9, 12], [8, 12], [10, 15], [12, 18]] as const);
      const l = lcm(a, b), rem = ri(r, 2, 5);
      return mk("ch01-hcf-lcm", "reverse", String(l + rem),
        `वह सबसे छोटी संख्या निकालिए जिसे ${a} से भाग देने पर भी शेष ${rem} बचे और ${b} से भाग देने पर भी शेष ${rem} बचे। उत्तर की जाँच करके भी दिखाइए।`,
        `Find the smallest number which leaves remainder ${rem} when divided by ${a} and also leaves remainder ${rem} when divided by ${b}. Also verify your answer.`,
        `संख्या − ${rem}, ${a} और ${b} दोनों से पूरी कटेगी, इसलिए सबसे छोटी ऐसी संख्या LCM(${a}, ${b}) + ${rem} = ${l} + ${rem} = ${l + rem}। जाँच: ${l + rem} ÷ ${a} में शेष ${rem} और ${l + rem} ÷ ${b} में भी शेष ${rem} ✓।`,
        `The number minus ${rem} is divisible by both ${a} and ${b}, so the smallest such number is LCM(${a}, ${b}) + ${rem} = ${l} + ${rem} = ${l + rem}. Check: ${l + rem} divided by ${a} leaves remainder ${rem}, and divided by ${b} also leaves remainder ${rem}. ✓`);
    },
    // galti-pakdo: repeating decimal called irrational
    (r) => {
      const dg = ri(r, 1, 8);
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch01-irrational", "mistake", `परिमेय है, ${dg}/9`,
        `${nHi} कहता है — "0.${dg}${dg}${dg}… कभी ख़त्म नहीं होता, इसलिए यह अपरिमेय है।" गलती पकड़िए: इस संख्या को भिन्न p/q के रूप में लिखिए और बताइए कि असांत होना ही अपरिमेय होने के लिए काफ़ी क्यों नहीं है।`,
        `${nEn} says: "0.${dg}${dg}${dg}… never ends, so it is irrational." Spot the mistake: write this number as a fraction p/q and explain why merely being non-terminating is not enough for irrationality.`,
        `x = 0.${dg}${dg}${dg}… मानिए; तब 10x = ${dg}.${dg}${dg}… और 10x − x = ${dg}, इसलिए 9x = ${dg}, x = ${dg}/9 — परिमेय। अपरिमेय के लिए प्रसार असांत और अनावर्ती (non-repeating) दोनों होना चाहिए; यहाँ अंक ${dg} दोहरा रहा है।`,
        `Let x = 0.${dg}${dg}${dg}…; then 10x = ${dg}.${dg}${dg}… and 10x − x = ${dg}, so 9x = ${dg} and x = ${dg}/9 — rational. Irrationality needs the expansion to be non-terminating and non-repeating; here the digit ${dg} repeats.`);
    },
    // pattern: n²-1 for odd n divisible by 8
    (r) => {
      const k = ri(r, 3, 9), n = 2 * k + 1;
      const val = n * n - 1;
      return mk("ch01-fta", "pattern", `${val} = ${factorString(val)}, 8 से विभाज्य`,
        `विषम संख्याओं के लिए n² − 1 देखिए — 3² − 1 = 8, 5² − 1 = 24, 7² − 1 = 48 — हर बार 8 से कटता है। n = ${n} के लिए n² − 1 का अभाज्य गुणनखंड निकालिए और (n − 1)(n + 1) के रूप में लिखकर समझाइए कि विषम n पर यह हमेशा 8 से क्यों कटता है।`,
        `For odd numbers look at n² − 1: 3² − 1 = 8, 5² − 1 = 24, 7² − 1 = 48 — always divisible by 8. For n = ${n}, find the prime factorisation of n² − 1 and, by writing it as (n − 1)(n + 1), explain why it is always divisible by 8 for odd n.`,
        `${n}² − 1 = ${val} = ${factorString(val)}। सामान्यतः n² − 1 = (n − 1)(n + 1); n विषम हो तो n − 1 और n + 1 दोनों सम होते हैं और उनमें से एक 4 का गुणज होता है, इसलिए गुणनफल में 2 × 4 = 8 का गुणनखंड अवश्य आता है।`,
        `${n}² − 1 = ${val} = ${factorString(val)}. In general n² − 1 = (n − 1)(n + 1); when n is odd, both n − 1 and n + 1 are even and one of them is a multiple of 4, so the product certainly contains the factor 2 × 4 = 8.`);
    },
    // asli/do-concept: gear teeth, rotations to realign
    (r) => {
      const [a, b] = pick(r, [[12, 18], [15, 20], [16, 24], [18, 27], [20, 30]] as const);
      const l = lcm(a, b);
      return mk("ch01-hcf-lcm", "two-concept", `${l / a} और ${l / b} चक्कर`,
        `दो गियर आपस में फँसे हैं — एक में ${a} दाँत हैं, दूसरे में ${b} दाँत। निशान लगे दो दाँत शुरुआत में मिले हुए हैं। हर गियर कितने पूरे चक्कर लगाएगा जब वही दो दाँत फिर से मिलेंगे?`,
        `Two gears mesh with each other — one has ${a} teeth and the other has ${b} teeth. Two marked teeth are in contact at the start. How many complete revolutions will each gear make before the same two teeth meet again?`,
        `मिलने तक दोनों गियरों से गुज़रे दाँतों की संख्या बराबर होगी और ${a}, ${b} दोनों की गुणज; सबसे छोटी LCM(${a}, ${b}) = ${l}। पहला गियर ${l} ÷ ${a} = ${l / a} चक्कर और दूसरा ${l} ÷ ${b} = ${l / b} चक्कर लगाएगा।`,
        `By the time they meet again, the number of teeth that have passed is the same for both gears and a multiple of both ${a} and ${b}; the smallest is LCM(${a}, ${b}) = ${l}. The first gear makes ${l} ÷ ${a} = ${l / a} revolutions and the second ${l} ÷ ${b} = ${l / b} revolutions.`);
    },
  ],
  // ================= ch02 Polynomials =================
  ch02: [
    // reverse: sum/product with non-monic leading coefficient
    (r) => {
      const a = ri(r, 2, 5), u = ri(r, -4, 3), v = u + ri(r, 3, 8);
      const s = u + v, p = u * v;
      return mk("ch02-zeros-coeff", "reverse", poly2(a, -a * s, a * p),
        `किसी द्विघात बहुपद में x² का गुणांक ${a} है, शून्यकों का योग ${s} और गुणनफल ${p} है। बहुपद लिखिए और उसके शून्यक भी निकालकर जाँच कीजिए।`,
        `In a quadratic polynomial the coefficient of x² is ${a}, the sum of the zeroes is ${s} and their product is ${p}. Write the polynomial and also find its zeroes to verify.`,
        `बहुपद = ${a}[x² − (योग)x + गुणनफल] = ${a}[${poly2(1, -s, p)}] = ${poly2(a, -a * s, a * p)}। शून्यक ${u} और ${v} हैं: योग ${s}, गुणनफल ${p} ✓। ध्यान दें — योग-गुणनफल वही रहते हैं, सिर्फ़ पूरे बहुपद को ${a} से गुणा किया गया है।`,
        `The polynomial is ${a}[x² − (sum)x + product] = ${a}[${poly2(1, -s, p)}] = ${poly2(a, -a * s, a * p)}. The zeroes are ${u} and ${v}: sum ${s}, product ${p}. ✓ Note the sum and product stay the same; the whole polynomial is just multiplied by ${a}.`);
    },
    // galti-pakdo: "zero" means p(x)=0 for all x
    (r) => {
      const a = ri(r, 2, 7), b = ri(r, 1, 6);
      const val = a * a + b * a;
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch02-zeros-meaning", "mistake", `p(${a}) = ${val} ≠ 0, शून्यक नहीं`,
        `${nHi} कहता है — "p(x) = x² + ${b}x का शून्यक ${a} है, क्योंकि बहुपद में शून्य (0) वाला पद नहीं है।" गलती पकड़िए: p(${a}) निकालिए और शून्यक की सही परिभाषा लिखिए। p(x) के असली शून्यक भी निकालिए।`,
        `${nEn} says: "A zero of p(x) = x² + ${b}x is ${a}, because the polynomial has no zero (constant) term." Spot the mistake: evaluate p(${a}) and write the correct definition of a zero. Also find the actual zeroes of p(x).`,
        `शून्यक वह मान है जिस पर बहुपद का मान शून्य हो। p(${a}) = ${a * a} + ${b * a} = ${val} ≠ 0, इसलिए ${a} शून्यक नहीं है। p(x) = x(x + ${b}), इसलिए असली शून्यक 0 और ${-b} हैं।`,
        `A zero is a value at which the polynomial itself becomes zero. p(${a}) = ${a * a} + ${b * a} = ${val} ≠ 0, so ${a} is not a zero. Since p(x) = x(x + ${b}), the actual zeroes are 0 and ${-b}.`);
    },
    // pattern: symmetric zeroes ±k
    (r) => {
      const k = ri(r, 3, 9);
      return mk("ch02-zeros-coeff", "pattern", `शून्यक ${k}, ${-k}; योग 0`,
        `बहुपदों का क्रम देखिए — x² − 4, x² − 9, x² − 16, … हर बहुपद में x वाला पद गायब है। बहुपद x² − ${k * k} के शून्यक निकालिए और समझाइए कि x का पद गायब होना शून्यकों के योग के बारे में क्या बताता है।`,
        `Look at the sequence of polynomials x² − 4, x² − 9, x² − 16, … In each one the x term is missing. Find the zeroes of x² − ${k * k} and explain what the missing x term tells us about the sum of the zeroes.`,
        `x² − ${k * k} = (x − ${k})(x + ${k}), शून्यक ${k} और ${-k}। योग = ${k} + (${-k}) = 0, और योग = −(x का गुणांक) होता है — इसलिए x का गुणांक 0 है, पद गायब है। शून्यक मूलबिंदु के दोनों ओर बराबर दूरी पर हैं।`,
        `x² − ${k * k} = (x − ${k})(x + ${k}), so the zeroes are ${k} and ${-k}. Their sum is ${k} + (${-k}) = 0, and the sum equals minus the coefficient of x — that is why the coefficient of x is 0 and the term is missing. The zeroes are at equal distances on either side of the origin.`);
    },
    // asli-zindagi: profit break-even, reject negative zero
    (r) => {
      const a = ri(r, 3, 8), b = ri(r, 4, 10);
      const s = b - a, p = -a * b;
      return mk("ch02-zeros-meaning", "real-life", `x = ${a} पर लाभ शून्य (break-even)`,
        `एक दुकानदार x वस्तुएँ बेचने पर लाभ P(x) = ${poly2(1, s, p)} रुपये कमाता है (ऋणात्मक लाभ का अर्थ हानि)। कितनी वस्तुएँ बेचने पर लाभ शून्य होगा? दोनों शून्यक निकालिए और बताइए कि कौन-सा शून्यक दुकान के लिए अर्थ रखता है और क्यों।`,
        `On selling x items, a shopkeeper makes a profit of P(x) = ${poly2(1, s, p)} rupees (negative profit means a loss). For how many items sold is the profit zero? Find both zeroes and state which zero makes sense for the shop, and why.`,
        `P(x) = (x − ${a})(x + ${b}), शून्यक x = ${a} और x = ${-b}। वस्तुओं की संख्या ऋणात्मक नहीं हो सकती, इसलिए अर्थपूर्ण शून्यक x = ${a} है — ${a} वस्तुओं पर न लाभ, न हानि (break-even); इससे ज़्यादा बेचने पर लाभ शुरू होता है।`,
        `P(x) = (x − ${a})(x + ${b}), so the zeroes are x = ${a} and x = ${-b}. The number of items cannot be negative, so the meaningful zero is x = ${a} — at ${a} items there is neither profit nor loss (break-even); beyond that, profit begins.`);
    },
    // kyon-proof: linear polynomial has exactly one zero
    (r) => {
      const a = ri(r, 2, 9), k = ri(r, 2, 8), b = -a * k;
      return mk("ch02-zeros-meaning", "why-proof", `एक ही शून्यक x = ${k}`,
        `रैखिक बहुपद p(x) = ${a}x ${sgn(b)} का शून्यक निकालिए। फिर सामान्य रूप से समझाइए कि ax + b (a ≠ 0) का हमेशा ठीक एक ही शून्यक क्यों होता है — ग्राफ़ की भाषा में भी।`,
        `Find the zero of the linear polynomial p(x) = ${a}x ${sgn(b)}. Then explain in general why ax + b (a ≠ 0) always has exactly one zero — also in the language of graphs.`,
        `${a}x ${sgn(b)} = 0 ⇒ x = ${k}। सामान्यतः ax + b = 0 ⇒ x = −b/a, एक ही मान मिलता है। ग्राफ़ एक तिरछी रेखा है जो x-अक्ष को ठीक एक बार काटती है, इसलिए शून्यक भी ठीक एक।`,
        `${a}x ${sgn(b)} = 0 gives x = ${k}. In general ax + b = 0 gives x = −b/a, a single value. The graph is a slanting line that cuts the x-axis exactly once, so there is exactly one zero.`);
    },
    // do-concept: (alpha-beta)^2 from sum/product
    (r) => {
      const u = ri(r, -5, 2), v = u + ri(r, 3, 9);
      const s = u + v, p = u * v, diff2 = (u - v) ** 2;
      return mk("ch02-zeros-coeff", "two-concept", String(diff2),
        `किसी द्विघात बहुपद के शून्यक α, β हैं, जिनका योग ${s} और गुणनफल ${p} है। शून्यक निकाले बिना (α − β)² का मान निकालिए। कौन-सी सर्वसमिका काम आई, लिखिए।`,
        `The zeroes of a quadratic polynomial are α and β, with sum ${s} and product ${p}. Without finding the zeroes, find the value of (α − β)². Write the identity you used.`,
        `सर्वसमिका (α − β)² = (α + β)² − 4αβ है। मान रखने पर (${s})² − 4(${p}) = ${s * s} ${sgn(-4 * p)} = ${diff2}।`,
        `The identity is (α − β)² = (α + β)² − 4αβ. Substituting gives (${s})² − 4(${p}) = ${s * s} ${sgn(-4 * p)} = ${diff2}.`);
    },
    // andaza: estimate zero from two table values (interpolation)
    (r) => {
      const k = ri(r, 3, 8);
      const c = k * k + ri(r, 1, 2 * k);
      const lo = k * k - c, hi = (k + 1) * (k + 1) - c;
      const est = k + Math.abs(lo) / (Math.abs(lo) + hi);
      return mk("ch02-zeros-meaning", "estimate", `लगभग ${fmt(est)} (${k} और ${k + 1} के बीच)`,
        `बहुपद p(x) = x² − ${c} के लिए तालिका में p(${k}) = ${lo} और p(${k + 1}) = ${hi} दिया है। शून्यक किन पूर्णांकों के बीच है? मानों के आकार देखकर अंदाज़ा लगाइए कि शून्यक किस पूर्णांक के पास है और लगभग कितना है।`,
        `For the polynomial p(x) = x² − ${c}, a table gives p(${k}) = ${lo} and p(${k + 1}) = ${hi}. Between which integers does the zero lie? Looking at the sizes of the values, estimate which integer the zero is near and roughly what it is.`,
        `चिह्न ऋणात्मक से धनात्मक बदलता है, इसलिए शून्यक ${k} और ${k + 1} के बीच है। |p(${k})| = ${Math.abs(lo)} और p(${k + 1}) = ${hi} — शून्य के पास वाला मान ${Math.abs(lo) < hi ? k : k + 1} पर है, इसलिए शून्यक उसी के पास है, लगभग ${fmt(est)} (असली मान √${c} ≈ ${fmt(Math.sqrt(c))})।`,
        `The sign changes from negative to positive, so the zero lies between ${k} and ${k + 1}. Since |p(${k})| = ${Math.abs(lo)} and p(${k + 1}) = ${hi}, the value nearer zero is at x = ${Math.abs(lo) < hi ? k : k + 1}, so the zero is near that integer, approximately ${fmt(est)} (the exact value is √${c} ≈ ${fmt(Math.sqrt(c))}).`);
    },
    // table padho: zeroes from value table
    (r) => {
      const a = ri(r, -3, 1), b = a + ri(r, 3, 6);
      const xs = [a - 1, a, a + 1, b - 1, b, b + 1].filter((x, i, arr) => arr.indexOf(x) === i).sort((x, y) => x - y);
      const row = xs.map((x) => `x = ${x} पर p(x) = ${(x - a) * (x - b)}`).join("; ");
      const rowEn = xs.map((x) => `at x = ${x}, p(x) = ${(x - a) * (x - b)}`).join("; ");
      return mk("ch02-zeros-meaning", "table-graph", `शून्यक ${a} और ${b}`,
        `एक द्विघात बहुपद p(x) की मान-तालिका है — ${row}। तालिका पढ़कर शून्यक बताइए और बहुपद भी लिखिए। तालिका में शून्यक पहचानने का नियम क्या है?`,
        `A value table of a quadratic polynomial p(x) is given: ${rowEn}. Read the table to state the zeroes and also write the polynomial. What is the rule for spotting a zero in such a table?`,
        `जहाँ p(x) = 0 है वही x शून्यक है: x = ${a} और x = ${b} पर मान शून्य है। इसलिए बहुपद (x² का गुणांक 1 मानकर) p(x) = (x − (${a}))(x − (${b})) = ${poly2(1, -(a + b), a * b)}।`,
        `A zero is exactly an x where p(x) = 0: the value is zero at x = ${a} and x = ${b}. So, taking the coefficient of x² as 1, p(x) = (x − (${a}))(x − (${b})) = ${poly2(1, -(a + b), a * b)}.`);
    },
    // statement sahi-galat: both zeroes positive => signs of b, c
    (r) => {
      const u = ri(r, 2, 6), v = u + ri(r, 1, 5);
      const s = u + v, p = u * v;
      return mk("ch02-zeros-coeff", "statement", `b ऋणात्मक, c धनात्मक`,
        `कथन जाँचिए — "यदि ${poly2(1, -s, p)} के दोनों शून्यक धनात्मक हैं, तो x का गुणांक और अचर पद दोनों धनात्मक होंगे।" शून्यक निकालकर कथन सही या गलत बताइए और सही नियम लिखिए।`,
        `Test the statement: "If both zeroes of ${poly2(1, -s, p)} are positive, then the coefficient of x and the constant term will both be positive." Find the zeroes, decide whether the statement is true or false, and write the correct rule.`,
        `शून्यक ${u} और ${v} हैं, दोनों धनात्मक। पर x का गुणांक ${-s} ऋणात्मक है और अचर पद ${p} धनात्मक। कथन गलत है। सही नियम: योग धनात्मक ⇒ −b धनात्मक ⇒ b ऋणात्मक; गुणनफल धनात्मक ⇒ c धनात्मक (जब x² का गुणांक धनात्मक हो)।`,
        `The zeroes are ${u} and ${v}, both positive. But the coefficient of x is ${-s}, which is negative, while the constant term ${p} is positive. The statement is false. Correct rule: positive sum means −b is positive, so b is negative; positive product means c is positive (when the coefficient of x² is positive).`);
    },
    // reverse: fractional zero, integer-coefficient polynomial
    (r) => {
      const [num, den] = pick(r, [[2, 3], [3, 4], [5, 2], [4, 5], [3, 2], [5, 3]] as const);
      const v = ri(r, 2, 7);
      const A = den, B = -(num + den * v), C = num * v;
      return mk("ch02-zeros-coeff", "reverse", poly2(A, B, C),
        `किसी द्विघात बहुपद के शून्यक ${num}/${den} और ${v} हैं। ऐसा बहुपद लिखिए जिसके सभी गुणांक पूर्णांक हों (भिन्न न आए)। आपने भिन्न हटाने के लिए क्या किया, समझाइए।`,
        `The zeroes of a quadratic polynomial are ${num}/${den} and ${v}. Write such a polynomial with all coefficients integers (no fractions). Explain what you did to remove the fraction.`,
        `योग = ${num}/${den} + ${v} = ${frac(num + den * v, den)}, गुणनफल = ${frac(num * v, den)}। बहुपद x² − (${frac(num + den * v, den)})x + ${frac(num * v, den)} को ${den} से गुणा करने पर शून्यक नहीं बदलते और गुणांक पूर्णांक हो जाते हैं: ${poly2(A, B, C)}।`,
        `The sum is ${num}/${den} + ${v} = ${frac(num + den * v, den)} and the product is ${frac(num * v, den)}. Multiplying the polynomial x² − (${frac(num + den * v, den)})x + ${frac(num * v, den)} by ${den} does not change the zeroes and makes the coefficients integers: ${poly2(A, B, C)}.`);
    },
    // galti-pakdo: product formula sign
    (r) => {
      const a = ri(r, 2, 5), u = ri(r, 2, 6), v = ri(r, 3, 8);
      const B = -a * (u + v), C = a * u * v;
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch02-zeros-coeff", "mistake", `गुणनफल = ${u * v}`,
        `बहुपद ${poly2(a, B, C)} के लिए ${nHi} ने शून्यकों का गुणनफल −c/a = ${frac(-C, a)} लिखा। गलती पकड़िए, सही गुणनफल निकालिए और शून्यक निकालकर जाँच भी कीजिए।`,
        `For the polynomial ${poly2(a, B, C)}, ${nEn} wrote the product of the zeroes as −c/a = ${frac(-C, a)}. Spot the mistake, find the correct product, and verify by finding the zeroes.`,
        `गुणनफल का सूत्र c/a है, −c/a नहीं — ऋण चिह्न सिर्फ़ योग के सूत्र −b/a में आता है। सही गुणनफल = ${C}/${a} = ${u * v}। शून्यक ${u} और ${v} हैं, गुणनफल ${u} × ${v} = ${u * v} ✓।`,
        `The product formula is c/a, not −c/a — the minus sign belongs only to the sum formula −b/a. The correct product is ${C}/${a} = ${u * v}. The zeroes are ${u} and ${v}, with product ${u} × ${v} = ${u * v}. ✓`);
    },
    // pattern: zeroes k and 1/k, product 1
    (r) => {
      const k = ri(r, 2, 6);
      return mk("ch02-zeros-coeff", "pattern", `शून्यक ${k} और 1/${k}`,
        `बहुपद ${k}x² − ${k * k + 1}x + ${k} को देखिए — x² का गुणांक और अचर पद बराबर हैं। शून्यक निकालिए और बताइए कि गुणांकों की इस बराबरी से शून्यकों के बारे में क्या पैटर्न बनता है।`,
        `Look at the polynomial ${k}x² − ${k * k + 1}x + ${k} — the coefficient of x² and the constant term are equal. Find the zeroes and state what pattern this equality of coefficients creates among the zeroes.`,
        `गुणनफल = c/a = ${k}/${k} = 1, इसलिए शून्यक एक-दूसरे के व्युत्क्रम हैं। गुणनखंड: (${k}x − 1)(x − ${k}) = ${k}x² − ${k * k + 1}x + ${k}, शून्यक 1/${k} और ${k}। पैटर्न: a = c हो तो शून्यक परस्पर व्युत्क्रम होते हैं।`,
        `The product of zeroes is c/a = ${k}/${k} = 1, so the zeroes are reciprocals of each other. Factorising, (${k}x − 1)(x − ${k}) = ${k}x² − ${k * k + 1}x + ${k}, giving zeroes 1/${k} and ${k}. Pattern: when a = c, the zeroes are mutual reciprocals.`);
    },
    // asli-zindagi: garden area zero meaning (width zero)
    (r) => {
      const w = ri(r, 4, 9), extra = ri(r, 2, 6);
      return mk("ch02-zeros-meaning", "real-life", `शून्यक ${-w}, ${-(w + extra)}; असली चौड़ाई धनात्मक`,
        `एक बगीचे की चौड़ाई (x + ${w}) मीटर और लंबाई (x + ${w + extra}) मीटर है, क्षेत्रफल A(x) = ${poly2(1, 2 * w + extra, w * (w + extra))}। A(x) के शून्यक निकालिए। x का कौन-सा मान बगीचे को "गायब" कर देगा, और असली बगीचे के लिए x पर क्या शर्त है?`,
        `A garden has width (x + ${w}) metres and length (x + ${w + extra}) metres, with area A(x) = ${poly2(1, 2 * w + extra, w * (w + extra))}. Find the zeroes of A(x). Which value of x makes the garden "disappear", and what condition must x satisfy for a real garden?`,
        `A(x) = (x + ${w})(x + ${w + extra}), शून्यक x = ${-w} और x = ${-(w + extra)}। x = ${-w} पर चौड़ाई शून्य हो जाती है — बगीचा गायब। असली बगीचे के लिए चौड़ाई धनात्मक चाहिए: x + ${w} > 0, अर्थात x > ${-w}।`,
        `A(x) = (x + ${w})(x + ${w + extra}), so the zeroes are x = ${-w} and x = ${-(w + extra)}. At x = ${-w} the width becomes zero — the garden disappears. For a real garden the width must be positive: x + ${w} > 0, that is, x > ${-w}.`);
    },
    // kyon-proof: zero at 0 <=> constant term 0
    (r) => {
      const a = ri(r, 2, 6), b = ri(r, 3, 9);
      return mk("ch02-zeros-meaning", "why-proof", `c = 0 होना चाहिए`,
        `बहुपद p(x) = ${a}x² + ${b}x + c का एक शून्यक 0 है। c का मान निकालिए और सामान्य नियम सिद्ध कीजिए — "0 शून्यक है यदि और केवल यदि अचर पद शून्य हो।"`,
        `One zero of the polynomial p(x) = ${a}x² + ${b}x + c is 0. Find the value of c and prove the general rule: "0 is a zero if and only if the constant term is zero."`,
        `p(0) = c होता है, क्योंकि x वाले पद शून्य हो जाते हैं। 0 शून्यक है ⇒ p(0) = 0 ⇒ c = 0। उल्टा, c = 0 हो तो p(0) = 0, अर्थात 0 शून्यक है। इसलिए दोनों बातें एक ही हैं।`,
        `p(0) = c, because the terms containing x vanish. If 0 is a zero then p(0) = 0, so c = 0. Conversely, if c = 0 then p(0) = 0, so 0 is a zero. Hence the two statements are equivalent.`);
    },
    // do-concept: sum equals product, find k
    (r) => {
      const s = ri(r, 4, 11);
      return mk("ch02-zeros-coeff", "two-concept", `k = ${s}`,
        `बहुपद x² − ${s}x + k के शून्यकों का योग उनके गुणनफल के बराबर है। k निकालिए और जाँच के लिए शून्यक भी निकालिए (यदि पूर्णांक आएँ तो)।`,
        `For the polynomial x² − ${s}x + k, the sum of the zeroes equals their product. Find k, and also find the zeroes as a check (if they come out as integers).`,
        `योग = ${s} और गुणनफल = k। बराबर रखने पर k = ${s}। तब बहुपद x² − ${s}x + ${s} है; योग और गुणनफल दोनों ${s} हैं ✓। (शून्यक पूर्णांक होना ज़रूरी नहीं — शर्त सिर्फ़ योग = गुणनफल की है।)`,
        `The sum is ${s} and the product is k. Setting them equal gives k = ${s}. The polynomial is then x² − ${s}x + ${s}, with sum and product both equal to ${s}. ✓ (The zeroes need not be integers — the condition is only that sum equals product.)`);
    },
    // graph padho: opening direction and y-intercept signs
    (r) => {
      const a = -ri(r, 1, 4), u = ri(r, 1, 5), v = u + ri(r, 2, 6);
      const B = -a * (u + v), C = a * u * v;
      return mk("ch02-zeros-meaning", "table-graph", `a ऋणात्मक, c = ${C} ऋणात्मक`,
        `किसी द्विघात बहुपद का ग्राफ़ नीचे की ओर खुलता है और y-अक्ष को ऋणात्मक मान पर काटता है। बहुपद ${poly2(a, B, C)} के लिए जाँचिए कि यह वर्णन सही है या नहीं — a और c के चिह्न ग्राफ़ में कहाँ दिखते हैं, समझाइए। शून्यक भी निकालिए।`,
        `The graph of a quadratic polynomial opens downwards and cuts the y-axis at a negative value. Check whether this description fits the polynomial ${poly2(a, B, C)} — explain where the signs of a and c show up in the graph. Also find the zeroes.`,
        `a = ${a} ऋणात्मक है, इसलिए परवलय नीचे खुलता है। c = p(0) = ${C} ऋणात्मक है, इसलिए ग्राफ़ y-अक्ष को (0, ${C}) पर, मूलबिंदु के नीचे काटता है। शून्यक ${u} और ${v} हैं — ग्राफ़ x-अक्ष को वहीं काटता है। वर्णन सही है।`,
        `a = ${a} is negative, so the parabola opens downwards. c = p(0) = ${C} is negative, so the graph cuts the y-axis at (0, ${C}), below the origin. The zeroes are ${u} and ${v}, where the graph cuts the x-axis. The description is correct.`);
    },
    // table padho: factor test from values
    (r) => {
      const a = ri(r, 2, 6), b = ri(r, 1, 7);
      const c = -(a * a) - b * a;
      const t = a + ri(r, 1, 3);
      const vt = t * t + b * t + c;
      return mk("ch02-zeros-meaning", "table-graph", `(x − ${a}) गुणनखंड है, (x − ${t}) नहीं`,
        `बहुपद p(x) = ${poly2(1, b, c)} के लिए p(${a}) = 0 और p(${t}) = ${vt} दिया है। इन दो मानों से बताइए कि (x − ${a}) और (x − ${t}) में से कौन p(x) का गुणनखंड है और कौन नहीं। नियम लिखिए।`,
        `For the polynomial p(x) = ${poly2(1, b, c)}, it is given that p(${a}) = 0 and p(${t}) = ${vt}. From these two values, state which of (x − ${a}) and (x − ${t}) is a factor of p(x) and which is not. Write the rule.`,
        `नियम: (x − k) गुणनखंड है यदि और केवल यदि p(k) = 0। p(${a}) = 0, इसलिए (x − ${a}) गुणनखंड है। p(${t}) = ${vt} ≠ 0, इसलिए (x − ${t}) गुणनखंड नहीं है।`,
        `Rule: (x − k) is a factor if and only if p(k) = 0. Since p(${a}) = 0, (x − ${a}) is a factor. Since p(${t}) = ${vt} ≠ 0, (x − ${t}) is not a factor.`);
    },
    // statement sahi-galat: x² + positive has real zeroes
    (r) => {
      const c = ri(r, 4, 30);
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch02-zeros-meaning", "statement", `कोई वास्तविक शून्यक नहीं`,
        `${nHi} कहता है — "x² + ${c} के शून्यक √${c} और −√${c} हैं।" जाँचिए: p(√${c}) कितना आता है? सही बात तर्क के साथ लिखिए और ग्राफ़ से भी समझाइए।`,
        `${nEn} says: "The zeroes of x² + ${c} are √${c} and −√${c}." Check: what is p(√${c})? Write the correct statement with reasoning, and also explain it from the graph.`,
        `p(√${c}) = (√${c})² + ${c} = ${2 * c} ≠ 0, इसलिए √${c} शून्यक नहीं है। x² ≥ 0 हमेशा, इसलिए x² + ${c} ≥ ${c} > 0 — मान कभी शून्य नहीं होता, कोई वास्तविक शून्यक नहीं। ग्राफ़ x-अक्ष के पूरी तरह ऊपर रहता है।`,
        `p(√${c}) = (√${c})² + ${c} = ${2 * c} ≠ 0, so √${c} is not a zero. Since x² ≥ 0 always, x² + ${c} ≥ ${c} > 0 — the value is never zero, so there is no real zero. The graph stays entirely above the x-axis.`);
    },
    // reverse: 1/alpha + 1/beta from sum/product
    (r) => {
      const u = ri(r, 2, 6), v = u + ri(r, 1, 6);
      const s = u + v, p = u * v;
      return mk("ch02-zeros-coeff", "reverse", frac(s, p),
        `किसी द्विघात बहुपद के शून्यक α, β का योग ${s} और गुणनफल ${p} है। शून्यक निकाले बिना 1/α + 1/β का मान निकालिए।`,
        `The zeroes α, β of a quadratic polynomial have sum ${s} and product ${p}. Without finding the zeroes, find the value of 1/α + 1/β.`,
        `1/α + 1/β = (α + β)/(αβ) = ${s}/${p} = ${frac(s, p)}। हर को उभयनिष्ठ बनाने से काम योग और गुणनफल पर आ जाता है।`,
        `1/α + 1/β = (α + β)/(αβ) = ${s}/${p} = ${frac(s, p)}. Taking a common denominator reduces everything to the sum and product.`);
    },
    // galti-pakdo: expansion sign in (x-a)(x+b)
    (r) => {
      const a = ri(r, 3, 8), b = ri(r, 2, 7);
      const mid = b - a, c = -a * b;
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch02-zeros-coeff", "mistake", poly2(1, mid, c),
        `${nHi} ने (x − ${a})(x + ${b}) का विस्तार x² + ${a + b}x − ${a * b} लिखा। गलती कहाँ है? सही विस्तार लिखिए और शून्यकों के योग से जाँच कीजिए।`,
        `${nEn} expanded (x − ${a})(x + ${b}) as x² + ${a + b}x − ${a * b}. Where is the mistake? Write the correct expansion and check it using the sum of the zeroes.`,
        `बीच वाला पद x·${b} + (−${a})·x = (${b} − ${a})x = ${mid}x है, (${a} + ${b})x नहीं — चिह्नों का ध्यान रखना था। सही विस्तार ${poly2(1, mid, c)}। शून्यक ${a} और ${-b}, योग ${a - b} = −(${mid}) ✓।`,
        `The middle term is x·${b} + (−${a})·x = (${b} − ${a})x = ${mid}x, not (${a} + ${b})x — the signs matter. The correct expansion is ${poly2(1, mid, c)}. The zeroes are ${a} and ${-b}, with sum ${a - b} = −(${mid}). ✓`);
    },
    // pattern: shifting zeroes by t
    (r) => {
      const u = ri(r, -3, 3), v = u + ri(r, 3, 7), t = ri(r, 2, 5);
      const s = u + v, p = u * v, s2 = s + 2 * t, p2 = (u + t) * (v + t);
      return mk("ch02-zeros-coeff", "pattern", poly2(1, -s2, p2),
        `बहुपद ${poly2(1, -s, p)} के शून्यक α और β हैं। वह बहुपद (x² का गुणांक 1) लिखिए जिसके शून्यक α + ${t} और β + ${t} हों। नए योग और गुणनफल पुराने से कैसे बने, दिखाइए।`,
        `The zeroes of the polynomial ${poly2(1, -s, p)} are α and β. Write the polynomial (with coefficient of x² equal to 1) whose zeroes are α + ${t} and β + ${t}. Show how the new sum and product are built from the old ones.`,
        `पुराना योग ${s}, गुणनफल ${p} (शून्यक ${u}, ${v})। नया योग = ${s} + 2×${t} = ${s2}। नया गुणनफल = (α + ${t})(β + ${t}) = αβ + ${t}(α + β) + ${t * t} = ${p} + ${t * s} + ${t * t} = ${p2}। बहुपद ${poly2(1, -s2, p2)} (शून्यक ${u + t}, ${v + t})।`,
        `The old sum is ${s} and product ${p} (zeroes ${u}, ${v}). The new sum is ${s} + 2×${t} = ${s2}. The new product is (α + ${t})(β + ${t}) = αβ + ${t}(α + β) + ${t * t} = ${p} + ${t * s} + ${t * t} = ${p2}. The polynomial is ${poly2(1, -s2, p2)} (zeroes ${u + t}, ${v + t}).`);
    },
    // do-concept/asli: sides from perimeter and area via zeroes
    (r) => {
      const u = ri(r, 4, 10), v = u + ri(r, 2, 7);
      const per = 2 * (u + v), area = u * v;
      return mk("ch02-zeros-coeff", "two-concept", `${u} सेमी और ${v} सेमी`,
        `एक आयत का परिमाप ${per} सेमी और क्षेत्रफल ${area} सेमी² है। भुजाओं को किसी द्विघात बहुपद के शून्यक मानकर भुजाएँ निकालिए — पहले योग और गुणनफल लिखिए, फिर बहुपद बनाइए।`,
        `A rectangle has perimeter ${per} cm and area ${area} cm². Treating the sides as the zeroes of a quadratic polynomial, find the sides — first write their sum and product, then form the polynomial.`,
        `भुजाओं का योग = परिमाप/2 = ${u + v} और गुणनफल = क्षेत्रफल = ${area}। बहुपद x² − ${u + v}x + ${area} = (x − ${u})(x − ${v}), इसलिए भुजाएँ ${u} सेमी और ${v} सेमी हैं।`,
        `The sum of the sides is perimeter/2 = ${u + v} and their product is the area, ${area}. The polynomial x² − ${u + v}x + ${area} = (x − ${u})(x − ${v}), so the sides are ${u} cm and ${v} cm.`);
    },
  ],
  // ================= ch03 Pair of Linear Equations =================
  ch03: [
    // reverse: solution given, unknown coefficient in one equation
    (r) => {
      const x = ri(r, 2, 7), y = ri(r, 2, 8), b = ri(r, 2, 5);
      const c1 = x + y, c2 = b * y + 3 * x; // k x + b y = c2 with k=3
      return mk("ch03-subst", "reverse", `k = 3`,
        `समीकरण युग्म x + y = ${c1} और kx + ${b}y = ${c2} का हल x = ${x}, y = ${y} है। k का मान निकालिए और प्रतिस्थापन से जाँच कीजिए कि हल दोनों समीकरणों को संतुष्ट करता है।`,
        `The pair of equations x + y = ${c1} and kx + ${b}y = ${c2} has the solution x = ${x}, y = ${y}. Find the value of k and verify by substitution that the solution satisfies both equations.`,
        `हल दूसरे समीकरण में रखने पर k×${x} + ${b}×${y} = ${c2}, अर्थात ${x}k = ${c2 - b * y}, इसलिए k = 3। जाँच: ${x} + ${y} = ${c1} ✓ और 3×${x} + ${b}×${y} = ${c2} ✓।`,
        `Substituting the solution in the second equation gives k×${x} + ${b}×${y} = ${c2}, that is ${x}k = ${c2 - b * y}, so k = 3. Check: ${x} + ${y} = ${c1} and 3×${x} + ${b}×${y} = ${c2}. ✓`);
    },
    // galti-pakdo: parallel lines claimed to meet if extended
    (r) => {
      const a = ri(r, 2, 5), b = ri(r, 2, 6), c1 = ri(r, 3, 9);
      const c2 = 2 * c1 + ri(r, 2, 7);
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch03-graph", "mistake", `कोई हल नहीं (समांतर)`,
        `${nHi} कहता है — "रेखाएँ ${a}x + ${b}y = ${c1} और ${2 * a}x + ${2 * b}y = ${c2} बढ़ाने पर कहीं न कहीं ज़रूर मिलेंगी, इसलिए हल है।" अनुपातों से जाँचकर सही बात लिखिए।`,
        `${nEn} says: "The lines ${a}x + ${b}y = ${c1} and ${2 * a}x + ${2 * b}y = ${c2} will surely meet somewhere if extended, so there is a solution." Check using ratios and write the correct conclusion.`,
        `गुणांकों के अनुपात ${a}/${2 * a} = ${b}/${2 * b} = 1/2 बराबर हैं, पर अचर पदों का अनुपात ${c1}/${c2} ≠ 1/2। इसलिए रेखाएँ समांतर हैं — कितना भी बढ़ाएँ, कभी नहीं मिलेंगी। युग्म का कोई हल नहीं है।`,
        `The coefficient ratios ${a}/${2 * a} = ${b}/${2 * b} = 1/2 are equal, but the constant ratio ${c1}/${c2} ≠ 1/2. Hence the lines are parallel — however far they are extended, they never meet. The pair has no solution.`);
    },
    // pattern: x+y and x-y family shortcut
    (r) => {
      const x = ri(r, 6, 15), y = ri(r, 2, 9);
      const s = x + y, d = x - y;
      return mk("ch03-elim", "pattern", `x = ${x}, y = ${y}`,
        `पैटर्न देखिए — x + y = 10, x − y = 4 का हल x = 7, y = 3 है (योग और अंतर के आधे)। इसी पैटर्न से x + y = ${s}, x − y = ${d} हल कीजिए और पैटर्न का कारण एक पंक्ति में लिखिए।`,
        `Observe the pattern: x + y = 10, x − y = 4 has solution x = 7, y = 3 (halves of the sum and difference). Using this pattern, solve x + y = ${s}, x − y = ${d}, and write the reason for the pattern in one line.`,
        `जोड़ने पर 2x = ${s} + ${d} = ${s + d}, x = ${x}; घटाने पर 2y = ${s} − ${d} = ${s - d}, y = ${y}। कारण: जोड़ने से y और घटाने से x विलोपित हो जाता है, इसलिए x और y क्रमशः (योग + अंतर)/2 और (योग − अंतर)/2 बनते हैं।`,
        `Adding gives 2x = ${s} + ${d} = ${s + d}, so x = ${x}; subtracting gives 2y = ${s} − ${d} = ${s - d}, so y = ${y}. Reason: adding eliminates y and subtracting eliminates x, so x and y become (sum + difference)/2 and (sum − difference)/2 respectively.`);
    },
    // asli-zindagi: tickets adult/child
    (r) => {
      const ad = ri(r, 3, 9), ch = ri(r, 4, 12);
      const pa = pick(r, [50, 60, 80, 100]), pc = pa / 2;
      const tot = ad + ch, money = pa * ad + pc * ch;
      return mk("ch03-word", "real-life", `वयस्क ${ad}, बच्चे ${ch}`,
        `मेले में वयस्क टिकट ₹${pa} और बच्चे का टिकट ₹${pc} है। एक समूह के कुल ${tot} टिकटों पर ₹${money} खर्च हुए। समीकरण युग्म बनाकर वयस्कों और बच्चों की संख्या निकालिए।`,
        `At a fair, an adult ticket costs ₹${pa} and a child's ticket costs ₹${pc}. A group bought ${tot} tickets in all for ₹${money}. Form a pair of equations and find the number of adults and children.`,
        `वयस्क x, बच्चे y: x + y = ${tot} और ${pa}x + ${pc}y = ${money}। पहले को ${pc} से गुणा कर घटाने पर ${pa - pc}x = ${money - pc * tot}, x = ${ad}; तब y = ${tot} − ${ad} = ${ch}।`,
        `Let adults be x and children y: x + y = ${tot} and ${pa}x + ${pc}y = ${money}. Multiplying the first by ${pc} and subtracting gives ${pa - pc}x = ${money - pc * tot}, so x = ${ad}; then y = ${tot} − ${ad} = ${ch}.`);
    },
    // kyon-proof: unique solution condition in ratios
    (r) => {
      const x = ri(r, 2, 8), y = ri(r, 1, 7);
      const c1 = 2 * x + 3 * y, c2 = 3 * x - y;
      return mk("ch03-graph", "why-proof", `x = ${x}, y = ${y} (अद्वितीय हल)`,
        `समीकरण युग्म 2x + 3y = ${c1} और 3x − y = ${c2} का हल अद्वितीय क्यों होगा, यह हल निकालने से पहले अनुपात से बताइए। फिर हल निकालकर जाँच कीजिए।`,
        `Before solving, use ratios to explain why the pair 2x + 3y = ${c1} and 3x − y = ${c2} will have a unique solution. Then find the solution and verify it.`,
        `a₁/a₂ = 2/3 और b₁/b₂ = 3/(−1) = −3; ये बराबर नहीं हैं, इसलिए रेखाएँ समांतर नहीं, एक बिंदु पर काटती हैं — अद्वितीय हल। हल: दूसरे से y = 3x − ${c2}; पहले में रखने पर 2x + 3(3x − ${c2}) = ${c1}, 11x = ${c1 + 3 * c2}, x = ${x}, y = ${y}।`,
        `a₁/a₂ = 2/3 while b₁/b₂ = 3/(−1) = −3; these are not equal, so the lines are not parallel and cut at one point — a unique solution. Solving: from the second, y = 3x − ${c2}; substituting in the first, 2x + 3(3x − ${c2}) = ${c1}, so 11x = ${c1 + 3 * c2}, x = ${x} and y = ${y}.`);
    },
    // do-concept: intersection point, then its distance from origin
    (r) => {
      const [x, y] = pick(r, [[3, 4], [6, 8], [5, 12], [8, 6], [4, 3]] as const);
      const c1 = x + y, c2 = x - y, dist = Math.hypot(x, y);
      return mk("ch03-graph", "two-concept", `(${x}, ${y}), दूरी ${dist}`,
        `रेखाएँ x + y = ${c1} और x − y = ${c2} बिंदु P पर काटती हैं। P के निर्देशांक निकालिए और फिर P की मूलबिंदु से दूरी भी निकालिए।`,
        `The lines x + y = ${c1} and x − y = ${c2} intersect at point P. Find the coordinates of P and then also find the distance of P from the origin.`,
        `जोड़ने पर 2x = ${c1 + c2}, x = ${x}; y = ${c1} − ${x} = ${y}। P = (${x}, ${y})। मूलबिंदु से दूरी = √(${x}² + ${y}²) = √${x * x + y * y} = ${dist} इकाई।`,
        `Adding gives 2x = ${c1 + c2}, so x = ${x}; then y = ${c1} − ${x} = ${y}. So P = (${x}, ${y}). Its distance from the origin is √(${x}² + ${y}²) = √${x * x + y * y} = ${dist} units.`);
    },
    // andaza: estimate intersection from sign/table of difference
    (r) => {
      const x = ri(r, 3, 9), m = ri(r, 2, 4);
      const b1 = ri(r, 2, 8);
      const d2 = b1 - (m - 1) * x;
      const yv = x + b1;
      return mk("ch03-graph", "estimate", `x = ${x} के पास, बिंदु (${x}, ${yv})`,
        `दो रेखाएँ y = x + ${b1} और y = ${m}x ${sgn(d2)} हैं। तालिका में x = ${x - 1} पर पहली रेखा का y दूसरी से ${Math.abs((x - 1 + b1) - (m * (x - 1) + d2))} ${((x - 1 + b1) - (m * (x - 1) + d2)) > 0 ? "अधिक" : "कम"} है और x = ${x + 1} पर स्थिति उलट जाती है। अंदाज़ा लगाइए कि प्रतिच्छेद किस x के पास है, फिर ठीक-ठीक हल निकालिए।`,
        `Two lines are y = x + ${b1} and y = ${m}x ${sgn(d2)}. In a table, at x = ${x - 1} the y-value of the first line is ${Math.abs((x - 1 + b1) - (m * (x - 1) + d2))} ${((x - 1 + b1) - (m * (x - 1) + d2)) > 0 ? "more" : "less"} than the second, and at x = ${x + 1} the situation reverses. Estimate near which x the intersection lies, then find the exact solution.`,
        `अंतर का चिह्न x = ${x - 1} और x = ${x + 1} के बीच बदलता है, इसलिए प्रतिच्छेद बीच में, x = ${x} के पास है। ठीक हल: x + ${b1} = ${m}x ${sgn(d2)} ⇒ ${m - 1}x = ${b1 - d2} ⇒ x = ${x}, y = ${x} + ${b1} = ${yv}।`,
        `The sign of the difference changes between x = ${x - 1} and x = ${x + 1}, so the intersection lies in between, near x = ${x}. Exact solution: x + ${b1} = ${m}x ${sgn(d2)} gives ${m - 1}x = ${b1 - d2}, so x = ${x} and y = ${x} + ${b1} = ${yv}.`);
    },
    // table padho: common row of two tables
    (r) => {
      const x = ri(r, 2, 8), y = ri(r, 3, 10);
      const c1 = x + y, c2 = 2 * x + y;
      const rows1 = [x - 1, x, x + 1].map((t) => `(${t}, ${c1 - t})`).join(", ");
      const rows2 = [x - 1, x, x + 1].map((t) => `(${t}, ${c2 - 2 * t})`).join(", ");
      return mk("ch03-graph", "table-graph", `x = ${x}, y = ${y}`,
        `समीकरण x + y = ${c1} के कुछ हल हैं — ${rows1}। समीकरण 2x + y = ${c2} के कुछ हल हैं — ${rows2}। दोनों तालिकाओं में उभयनिष्ठ हल पढ़कर युग्म का हल बताइए। ग्राफ़ में इसका क्या अर्थ है?`,
        `Some solutions of x + y = ${c1} are ${rows1}. Some solutions of 2x + y = ${c2} are ${rows2}. Read the common solution from the two tables to give the solution of the pair. What does this mean on the graph?`,
        `दोनों तालिकाओं में (${x}, ${y}) उभयनिष्ठ है, इसलिए हल x = ${x}, y = ${y}। ग्राफ़ में यही बिंदु दोनों रेखाओं का प्रतिच्छेद बिंदु है — दोनों रेखाओं पर स्थित एकमात्र बिंदु।`,
        `The pair (${x}, ${y}) is common to both tables, so the solution is x = ${x}, y = ${y}. On the graph this point is the intersection of the two lines — the only point lying on both.`);
    },
    // statement sahi-galat: coincident lines, any x,y works?
    (r) => {
      const a = ri(r, 2, 5), b = ri(r, 2, 6), c = ri(r, 4, 12);
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch03-graph", "statement", `गलत — हल अनंत हैं पर समीकरण मानना होगा`,
        `${nHi} कहता है — "समीकरण ${a}x + ${b}y = ${c} और ${2 * a}x + ${2 * b}y = ${2 * c} संपाती हैं, इसलिए x, y के कोई भी मान हल हैं।" कथन जाँचिए: एक ऐसा (x, y) दीजिए जो हल न हो, और सही बात लिखिए।`,
        `${nEn} says: "The equations ${a}x + ${b}y = ${c} and ${2 * a}x + ${2 * b}y = ${2 * c} are coincident, so any values of x and y are solutions." Test the statement: give one (x, y) that is not a solution, and write the correct statement.`,
        `दूसरा समीकरण पहले का दोगुना है, इसलिए रेखाएँ संपाती हैं और हल अनंत हैं। पर हर (x, y) हल नहीं है — जैसे (0, 0) रखने पर 0 ≠ ${c}। सही बात: रेखा ${a}x + ${b}y = ${c} पर स्थित हर बिंदु हल है, रेखा के बाहर का कोई बिंदु नहीं।`,
        `The second equation is double the first, so the lines are coincident and there are infinitely many solutions. But not every (x, y) is a solution — for example (0, 0) gives 0 ≠ ${c}. Correct statement: every point on the line ${a}x + ${b}y = ${c} is a solution, and no point off the line is.`);
    },
    // reverse: build a pair with given solution, one eq prescribed form
    (r) => {
      const x = ri(r, 2, 9), y = ri(r, 2, 9);
      const c1 = 2 * x - y, c2 = x + 3 * y;
      return mk("ch03-subst", "reverse", `2x − y = ${c1}, x + 3y = ${c2}`,
        `ऐसा समीकरण युग्म बनाइए जिसका हल x = ${x}, y = ${y} हो — पहला समीकरण 2x − y के रूप का और दूसरा x + 3y के रूप का हो। यह भी बताइए कि ऐसे कितने युग्म बन सकते हैं।`,
        `Construct a pair of equations whose solution is x = ${x}, y = ${y}, with the first equation of the form 2x − y and the second of the form x + 3y. Also state how many such pairs can be made.`,
        `हल रखने पर 2×${x} − ${y} = ${c1} और ${x} + 3×${y} = ${c2}। युग्म: 2x − y = ${c1}, x + 3y = ${c2}। गुणांक बदल-बदलकर ऐसे अनंत युग्म बन सकते हैं — बस हर समीकरण में हल रखने पर दायाँ पक्ष उसी के बराबर रखना है, और रेखाएँ समांतर न हों।`,
        `Substituting the solution gives 2×${x} − ${y} = ${c1} and ${x} + 3×${y} = ${c2}. The pair is 2x − y = ${c1}, x + 3y = ${c2}. Infinitely many such pairs can be made by changing the coefficients — the right-hand side just has to match the substituted solution, and the lines must not be parallel.`);
    },
    // galti-pakdo: distributing minus in substitution
    (r) => {
      const x = ri(r, 3, 9), y = ri(r, 2, 8);
      const c1 = x + y, c2 = 3 * x - 2 * y;
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch03-subst", "mistake", `x = ${x}, y = ${y}`,
        `x + y = ${c1} से y = ${c1} − x लेकर ${nHi} ने 3x − 2y = ${c2} में रखा और 3x − 2×${c1} − 2x = ${c2} लिखा। गलती पकड़िए और प्रतिस्थापन विधि से सही हल निकालिए।`,
        `Taking y = ${c1} − x from x + y = ${c1}, ${nEn} substituted into 3x − 2y = ${c2} and wrote 3x − 2×${c1} − 2x = ${c2}. Spot the mistake and find the correct solution by substitution.`,
        `−2y = −2(${c1} − x) = −${2 * c1} + 2x होता है, −${2 * c1} − 2x नहीं — ऋण चिह्न दोनों पदों पर लगता है। सही: 3x − ${2 * c1} + 2x = ${c2} ⇒ 5x = ${c2 + 2 * c1} ⇒ x = ${x}, y = ${c1} − ${x} = ${y}।`,
        `−2y = −2(${c1} − x) = −${2 * c1} + 2x, not −${2 * c1} − 2x — the minus sign applies to both terms. Correctly, 3x − ${2 * c1} + 2x = ${c2}, so 5x = ${c2 + 2 * c1}, x = ${x} and y = ${c1} − ${x} = ${y}.`);
    },
    // pattern: coefficients in AP-like symmetry 2x+3y, 3x+2y
    (r) => {
      const x = ri(r, 3, 10), y = ri(r, 2, 9);
      const c1 = 2 * x + 3 * y, c2 = 3 * x + 2 * y;
      return mk("ch03-elim", "pattern", `x = ${x}, y = ${y}`,
        `युग्म 2x + 3y = ${c1} और 3x + 2y = ${c2} में गुणांक उलटे-सीधे (symmetric) हैं। जोड़ने-घटाने की तरकीब से हल निकालिए — पहले x + y और x − y निकालिए।`,
        `In the pair 2x + 3y = ${c1} and 3x + 2y = ${c2} the coefficients are symmetric (swapped). Solve by the add-and-subtract trick — first find x + y and x − y.`,
        `जोड़ने पर 5x + 5y = ${c1 + c2} ⇒ x + y = ${(c1 + c2) / 5}। घटाने पर x − y = ${c2 - c1}। फिर x = (${(c1 + c2) / 5} + ${c2 - c1})/2 = ${x}, y = ${y}। गुणांक सममित हों तो यह तरकीब सबसे तेज़ है।`,
        `Adding gives 5x + 5y = ${c1 + c2}, so x + y = ${(c1 + c2) / 5}. Subtracting gives x − y = ${c2 - c1}. Then x = (${(c1 + c2) / 5} + ${c2 - c1})/2 = ${x} and y = ${y}. With symmetric coefficients this trick is the fastest route.`);
    },
    // asli-zindagi: fraction numerator/denominator
    (r) => {
      const den = ri(r, 5, 12), num = den - ri(r, 1, 4);
      const s = num + den, d = den - num;
      return mk("ch03-word", "real-life", `${num}/${den}`,
        `एक भिन्न के अंश और हर का योग ${s} है और हर, अंश से ${d} अधिक है। समीकरण युग्म बनाकर भिन्न निकालिए।`,
        `The sum of the numerator and denominator of a fraction is ${s}, and the denominator is ${d} more than the numerator. Form a pair of equations and find the fraction.`,
        `अंश x, हर y: x + y = ${s}, y − x = ${d}। जोड़ने पर 2y = ${s + d}, y = ${den}; x = ${s} − ${den} = ${num}। भिन्न ${num}/${den} है।`,
        `Let the numerator be x and denominator y: x + y = ${s} and y − x = ${d}. Adding gives 2y = ${s + d}, so y = ${den} and x = ${s} − ${den} = ${num}. The fraction is ${num}/${den}.`);
    },
    // kyon-proof: elimination preserves solutions
    (r) => {
      const x = ri(r, 2, 8), y = ri(r, 2, 8);
      const c1 = x + 2 * y, c2 = 3 * x + y;
      return mk("ch03-elim", "why-proof", `x = ${x}, y = ${y}`,
        `विलोपन में हम एक समीकरण को संख्या से गुणा करके दूसरे में जोड़ते-घटाते हैं — हल क्यों नहीं बदलता? युग्म x + 2y = ${c1}, 3x + y = ${c2} पर यह करके दिखाइए और कारण लिखिए।`,
        `In elimination we multiply an equation by a number and add or subtract it from the other — why does the solution not change? Show this on the pair x + 2y = ${c1}, 3x + y = ${c2} and write the reason.`,
        `पहले को 3 से गुणा कर घटाने पर (3x + 6y) − (3x + y) = ${3 * c1} − ${c2}, अर्थात 5y = ${3 * c1 - c2}, y = ${y}; फिर x = ${c1} − 2×${y} = ${x}। कारण: बराबर राशियों को बराबर राशियों में जोड़ने-घटाने से बराबरी बनी रहती है, इसलिए पुराना हल नए समीकरण को भी संतुष्ट करता है और कोई नया हल नहीं बनता।`,
        `Multiplying the first equation by 3 and subtracting gives (3x + 6y) − (3x + y) = ${3 * c1} − ${c2}, that is 5y = ${3 * c1 - c2}, so y = ${y}; then x = ${c1} − 2×${y} = ${x}. Reason: adding or subtracting equal quantities from equal quantities preserves equality, so the old solution still satisfies the new equation and no new solution is created.`);
    },
    // do-concept: sum and product of two numbers (linear + quadratic)
    (r) => {
      const u = ri(r, 3, 9), v = u + ri(r, 2, 8);
      const s = u + v, p = u * v;
      return mk("ch03-word", "two-concept", `${u} और ${v}`,
        `दो संख्याओं का योग ${s} और गुणनफल ${p} है। एक संख्या x मानकर दूसरी को ${s} − x लिखिए, समीकरण बनाकर दोनों संख्याएँ निकालिए। यह युग्म शुद्ध रैखिक क्यों नहीं रहा?`,
        `Two numbers have sum ${s} and product ${p}. Taking one number as x and the other as ${s} − x, form an equation and find both numbers. Why is this pair not purely linear?`,
        `x(${s} − x) = ${p} ⇒ x² − ${s}x + ${p} = 0 ⇒ (x − ${u})(x − ${v}) = 0, इसलिए संख्याएँ ${u} और ${v}। गुणनफल वाली शर्त x² पद लाती है, इसलिए समीकरण द्विघात बन जाता है — योग रैखिक है, गुणनफल नहीं।`,
        `x(${s} − x) = ${p} gives x² − ${s}x + ${p} = 0, that is (x − ${u})(x − ${v}) = 0, so the numbers are ${u} and ${v}. The product condition brings in an x² term, making the equation quadratic — the sum condition is linear, the product condition is not.`);
    },
    // andaza: which is cheaper beyond break-even (estimate then exact)
    (r) => {
      const x = ri(r, 6, 14), d = ri(r, 3, 6);
      const f1 = ri(r, 100, 200), f2 = f1 + d * x;
      return mk("ch03-word", "estimate", `${x} इकाई पर बराबर, उससे आगे दूसरा सस्ता`,
        `योजना A: निश्चित शुल्क ₹${f2}, प्रति इकाई ₹${10}। योजना B: निश्चित शुल्क ₹${f1}, प्रति इकाई ₹${10 + d}। पहले अंदाज़ा लगाइए — बहुत कम उपयोग पर कौन सस्ती, बहुत ज़्यादा उपयोग पर कौन? फिर वह उपयोग निकालिए जहाँ दोनों का खर्च बराबर हो।`,
        `Plan A: fixed charge ₹${f2}, ₹${10} per unit. Plan B: fixed charge ₹${f1}, ₹${10 + d} per unit. First estimate: which is cheaper for very low usage, and which for very high usage? Then find the usage at which both cost the same.`,
        `कम उपयोग पर निश्चित शुल्क भारी पड़ता है — B सस्ती (₹${f1} < ₹${f2})। ज़्यादा उपयोग पर प्रति-इकाई दर भारी पड़ती है — A सस्ती (₹${10} < ₹${10 + d})। बराबरी: ${f2} + ${10}x = ${f1} + ${10 + d}x ⇒ ${d}x = ${f2 - f1} ⇒ x = ${x} इकाई। इससे आगे A सस्ती पड़ेगी।`,
        `For low usage the fixed charge dominates — B is cheaper (₹${f1} < ₹${f2}). For high usage the per-unit rate dominates — A is cheaper (₹${10} < ₹${10 + d}). Equality: ${f2} + ${10}x = ${f1} + ${10 + d}x gives ${d}x = ${f2 - f1}, so x = ${x} units. Beyond that, A is cheaper.`);
    },
    // table-graph: intercepts of two lines, intersection
    (r) => {
      const x = ri(r, 2, 6), y = ri(r, 2, 6);
      const c1 = x + y, c2 = x - y;
      return mk("ch03-graph", "table-graph", `प्रतिच्छेद (${x}, ${y})`,
        `रेखा x + y = ${c1} अक्षों को (${c1}, 0) और (0, ${c1}) पर काटती है; रेखा x − y = ${c2} अक्षों को (${c2}, 0) और (0, ${-c2}) पर काटती है। ग्राफ़ मन में बनाकर बताइए कि रेखाएँ किस चतुर्थांश में काटेंगी, फिर प्रतिच्छेद बिंदु निकालिए।`,
        `The line x + y = ${c1} cuts the axes at (${c1}, 0) and (0, ${c1}); the line x − y = ${c2} cuts them at (${c2}, 0) and (0, ${-c2}). Picturing the graph, state in which quadrant the lines intersect, then find the intersection point.`,
        `पहली रेखा पहले चतुर्थांश में उतरती है, दूसरी चढ़ती है — प्रतिच्छेद पहले चतुर्थांश में होगा (दोनों निर्देशांक धनात्मक)। जोड़ने पर 2x = ${c1 + c2}, x = ${x}, y = ${c1} − ${x} = ${y}। प्रतिच्छेद (${x}, ${y}) ✓।`,
        `The first line falls through the first quadrant and the second rises — they intersect in the first quadrant (both coordinates positive). Adding gives 2x = ${c1 + c2}, so x = ${x} and y = ${c1} − ${x} = ${y}. The intersection is (${x}, ${y}). ✓`);
    },
    // statement sahi-galat: equal x,y ratios => no solution
    (r) => {
      const a = ri(r, 2, 5), b = ri(r, 2, 6), c = ri(r, 3, 10);
      return mk("ch03-graph", "statement", `गलत — संपाती भी हो सकती हैं`,
        `कथन जाँचिए — "यदि a₁/a₂ = b₁/b₂ हो, तो युग्म का कोई हल नहीं होता।" समीकरण ${a}x + ${b}y = ${c} और ${2 * a}x + ${2 * b}y = ${2 * c} का उदाहरण लेकर कथन सही या गलत बताइए और पूरा नियम लिखिए।`,
        `Test the statement: "If a₁/a₂ = b₁/b₂, then the pair has no solution." Use the equations ${a}x + ${b}y = ${c} and ${2 * a}x + ${2 * b}y = ${2 * c} to decide whether it is true or false, and write the complete rule.`,
        `यहाँ a₁/a₂ = b₁/b₂ = 1/2, पर c₁/c₂ भी 1/2 है — रेखाएँ संपाती हैं और हल अनंत हैं। कथन गलत है। पूरा नियम: a₁/a₂ = b₁/b₂ ≠ c₁/c₂ हो तो कोई हल नहीं (समांतर); तीनों अनुपात बराबर हों तो अनंत हल (संपाती)।`,
        `Here a₁/a₂ = b₁/b₂ = 1/2, but c₁/c₂ is also 1/2 — the lines are coincident and there are infinitely many solutions. The statement is false. Complete rule: if a₁/a₂ = b₁/b₂ ≠ c₁/c₂ there is no solution (parallel); if all three ratios are equal there are infinitely many solutions (coincident).`);
    },
    // reverse: ratio x:y and sum
    (r) => {
      const [u, v] = pick(r, [[3, 5], [4, 7], [5, 8], [2, 7], [3, 8]] as const);
      const k = ri(r, 3, 9), x = u * k, y = v * k;
      return mk("ch03-word", "reverse", `x = ${x}, y = ${y}`,
        `x : y = ${u} : ${v} है और x + y = ${x + y}। x और y निकालिए। अनुपात को समीकरण ${v}x − ${u}y = 0 के रूप में लिखकर युग्म की भाषा में भी हल दिखाइए।`,
        `x : y = ${u} : ${v} and x + y = ${x + y}. Find x and y. Also write the ratio as the equation ${v}x − ${u}y = 0 and show the solution in the language of a pair of equations.`,
        `x = ${u}k, y = ${v}k मानिए; योग (${u} + ${v})k = ${x + y} ⇒ k = ${k}। इसलिए x = ${x}, y = ${y}। युग्म के रूप में: x + y = ${x + y} और ${v}x − ${u}y = 0 — जाँच: ${v}×${x} − ${u}×${y} = 0 ✓।`,
        `Write x = ${u}k, y = ${v}k; the sum (${u} + ${v})k = ${x + y} gives k = ${k}. Hence x = ${x} and y = ${y}. As a pair: x + y = ${x + y} and ${v}x − ${u}y = 0 — check: ${v}×${x} − ${u}×${y} = 0. ✓`);
    },
    // galti-pakdo: cross-multiplication sign
    (r) => {
      const x = ri(r, 2, 7), y = ri(r, 2, 7);
      const c1 = x + y, c2 = 2 * x - y;
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch03-elim", "mistake", `x = ${x}, y = ${y}`,
        `x + y = ${c1} और 2x − y = ${c2} को वज्र-गुणन (cross-multiplication) से हल करते समय ${nHi} ने x का हर (denominator) 1×(−1) − 2×1 की जगह 1×1 − 2×1 लिख दिया। सही हर क्या होगा? पूरा हल निकालिए।`,
        `While solving x + y = ${c1} and 2x − y = ${c2} by cross-multiplication, ${nEn} wrote the denominator for x as 1×1 − 2×1 instead of 1×(−1) − 2×1. What is the correct denominator? Find the complete solution.`,
        `समीकरण x + y − ${c1} = 0 और 2x − y − ${c2} = 0 के रूप में हैं; b₂ = −1 है, 1 नहीं। हर = a₁b₂ − a₂b₁ = 1×(−1) − 2×1 = −3। हल सरल विधि से भी: जोड़ने पर 3x = ${c1 + c2}, x = ${x}, y = ${c1} − ${x} = ${y}।`,
        `The equations in standard form are x + y − ${c1} = 0 and 2x − y − ${c2} = 0; b₂ = −1, not 1. The denominator is a₁b₂ − a₂b₁ = 1×(−1) − 2×1 = −3. By the simple method too: adding gives 3x = ${c1 + c2}, so x = ${x} and y = ${c1} − ${x} = ${y}.`);
    },
    // pattern: three equations, one redundant (consistency)
    (r) => {
      const x = ri(r, 2, 8), y = ri(r, 2, 8);
      const c1 = x + y, c2 = x - y, c3 = 2 * x + y;
      return mk("ch03-subst", "pattern", `x = ${x}, y = ${y}; तीसरा भी संतुष्ट`,
        `तीन समीकरण दिए हैं — x + y = ${c1}, x − y = ${c2}, 2x + y = ${c3}। पहले दो से हल निकालिए और जाँचिए कि तीसरा समीकरण भी संतुष्ट होता है या नहीं। यदि तीसरे का दायाँ पक्ष ${c3 + 5} होता, तो क्या होता?`,
        `Three equations are given: x + y = ${c1}, x − y = ${c2}, 2x + y = ${c3}. Solve the first two and check whether the third is also satisfied. What would happen if the right-hand side of the third were ${c3 + 5}?`,
        `पहले दो से x = ${x}, y = ${y}। तीसरे में 2×${x} + ${y} = ${c3} ✓ — संतुष्ट है, तीनों रेखाएँ एक ही बिंदु से जाती हैं। दायाँ पक्ष ${c3 + 5} होता तो तीसरी रेखा उस बिंदु से न जाती और तीनों का कोई उभयनिष्ठ हल न होता।`,
        `From the first two, x = ${x} and y = ${y}. In the third, 2×${x} + ${y} = ${c3} ✓ — it is satisfied; all three lines pass through the same point. If the right-hand side were ${c3 + 5}, the third line would miss that point and the three would have no common solution.`);
    },
    // asli/do-concept: two-digit number digits
    (r) => {
      const tens = ri(r, 3, 8), ones = ri(r, 1, 8);
      const num = 10 * tens + ones, rev = 10 * ones + tens;
      const s = tens + ones, diff = num - rev;
      return mk("ch03-word", "two-concept", `संख्या ${num}`,
        `दो अंकों की एक संख्या के अंकों का योग ${s} है। संख्या में से अंकों को उलटकर बनी संख्या घटाने पर ${diff} मिलता है। समीकरण युग्म बनाकर संख्या निकालिए। (संकेत: संख्या = 10x + y।)`,
        `The sum of the digits of a two-digit number is ${s}. Subtracting the number formed by reversing the digits from the original number gives ${diff}. Form a pair of equations and find the number. (Hint: the number is 10x + y.)`,
        `दहाई अंक x, इकाई y: x + y = ${s} और (10x + y) − (10y + x) = ${diff}, अर्थात 9x − 9y = ${diff}, x − y = ${diff / 9}। हल: x = ${tens}, y = ${ones}। संख्या ${num} है; जाँच: ${num} − ${rev} = ${diff} ✓।`,
        `Let the tens digit be x and units digit y: x + y = ${s} and (10x + y) − (10y + x) = ${diff}, that is 9x − 9y = ${diff}, so x − y = ${diff / 9}. Solving gives x = ${tens}, y = ${ones}. The number is ${num}; check: ${num} − ${rev} = ${diff}. ✓`);
    },
  ],
  // ================= ch04 Quadratic Equations =================
  ch04: [
    // reverse: fractional roots -> integer-coefficient equation
    (r) => {
      const [num, den] = pick(r, [[2, 3], [3, 4], [5, 2], [4, 5], [3, 2]] as const);
      const v = ri(r, 2, 7);
      const A = den, B = -(num + den * v), C = num * v;
      return mk("ch04-factor", "reverse", poly2(A, B, C) + " = 0",
        `किसी द्विघात समीकरण के मूल ${num}/${den} और ${v} हैं। पूर्णांक गुणांकों वाला समीकरण लिखिए और गुणनखंड विधि से मूल निकालकर जाँच कीजिए।`,
        `The roots of a quadratic equation are ${num}/${den} and ${v}. Write the equation with integer coefficients and verify by finding the roots through factorisation.`,
        `समीकरण (${den}x − ${num})(x − ${v}) = 0, अर्थात ${poly2(A, B, C)} = 0। गुणनखंड से ${den}x − ${num} = 0 ⇒ x = ${num}/${den} या x − ${v} = 0 ⇒ x = ${v} ✓।`,
        `The equation is (${den}x − ${num})(x − ${v}) = 0, that is ${poly2(A, B, C)} = 0. By factorisation, ${den}x − ${num} = 0 gives x = ${num}/${den}, or x − ${v} = 0 gives x = ${v}. ✓`);
    },
    // galti-pakdo: completing the square expansion
    (r) => {
      const a = ri(r, 3, 8);
      const c = ri(r, 2, 20);
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch04-formula", "mistake", `(x + ${a})² = ${a * a - c}`,
        `${nHi} ने x² + ${2 * a}x + ${c} = 0 को पूर्ण वर्ग बनाते समय (x + ${a})² = ${c} लिखा। गलती पकड़िए और सही पूर्ण-वर्ग रूप लिखिए।`,
        `While completing the square for x² + ${2 * a}x + ${c} = 0, ${nEn} wrote (x + ${a})² = ${c}. Spot the mistake and write the correct completed-square form.`,
        `(x + ${a})² = x² + ${2 * a}x + ${a * a} होता है — ${a * a} अतिरिक्त जुड़ गया, इसलिए दोनों ओर संतुलन करना होगा: x² + ${2 * a}x + ${c} = (x + ${a})² − ${a * a} + ${c} = 0, अर्थात (x + ${a})² = ${a * a - c}। ${nHi} ने ${a * a} घटाना भूल गया।`,
        `(x + ${a})² = x² + ${2 * a}x + ${a * a} — an extra ${a * a} has been added, so it must be balanced: x² + ${2 * a}x + ${c} = (x + ${a})² − ${a * a} + ${c} = 0, that is (x + ${a})² = ${a * a - c}. ${nEn} forgot to subtract ${a * a}.`);
    },
    // pattern: discriminant of x² - nx + (n-1) type / root 1 always
    (r) => {
      const n = ri(r, 5, 12);
      return mk("ch04-discriminant", "pattern", `मूल 1 और ${n - 1}, D = ${(n - 2) ** 2}`,
        `समीकरणों का क्रम देखिए — x² − 4x + 3 = 0, x² − 5x + 4 = 0, x² − 6x + 5 = 0 — हर बार एक मूल 1 है। समीकरण x² − ${n}x + ${n - 1} = 0 के मूल और विविक्तकर (discriminant) निकालिए और पैटर्न का कारण बताइए।`,
        `Look at the sequence of equations x² − 4x + 3 = 0, x² − 5x + 4 = 0, x² − 6x + 5 = 0 — each time one root is 1. Find the roots and the discriminant of x² − ${n}x + ${n - 1} = 0 and explain the reason for the pattern.`,
        `x = 1 रखने पर 1 − ${n} + ${n - 1} = 0, इसलिए 1 मूल है; गुणनफल ${n - 1} होने से दूसरा मूल ${n - 1}। D = ${n}² − 4(${n - 1}) = ${(n - 2) ** 2} = (${n - 2})²। कारण: गुणांक 1, −${n}, ${n - 1} का योग शून्य है, इसलिए x = 1 हमेशा मूल बनता है।`,
        `Putting x = 1 gives 1 − ${n} + ${n - 1} = 0, so 1 is a root; since the product of roots is ${n - 1}, the other root is ${n - 1}. D = ${n}² − 4(${n - 1}) = ${(n - 2) ** 2} = (${n - 2})². Reason: the coefficients 1, −${n}, ${n - 1} add up to zero, so x = 1 is always a root.`);
    },
    // asli-zindagi: garden with path, width unknown
    (r) => {
      const w = ri(r, 4, 9), extra = ri(r, 3, 8);
      const area = w * (w + extra);
      return mk("ch04-word", "real-life", `चौड़ाई ${w} मी, लंबाई ${w + extra} मी`,
        `एक आयताकार बगीचे की लंबाई उसकी चौड़ाई से ${extra} मीटर अधिक है और क्षेत्रफल ${area} मी² है। द्विघात समीकरण बनाकर चौड़ाई और लंबाई निकालिए। ऋणात्मक मूल क्यों छोड़ा गया, लिखिए।`,
        `The length of a rectangular garden is ${extra} metres more than its width, and its area is ${area} m². Form a quadratic equation and find the width and length. Write why the negative root is rejected.`,
        `चौड़ाई x: x(x + ${extra}) = ${area} ⇒ x² + ${extra}x − ${area} = 0 ⇒ (x − ${w})(x + ${w + extra}) = 0। x = ${w} या x = ${-(w + extra)}। चौड़ाई ऋणात्मक नहीं हो सकती, इसलिए चौड़ाई ${w} मी, लंबाई ${w + extra} मी।`,
        `With width x: x(x + ${extra}) = ${area} gives x² + ${extra}x − ${area} = 0, that is (x − ${w})(x + ${w + extra}) = 0. So x = ${w} or x = ${-(w + extra)}. Width cannot be negative, so the width is ${w} m and the length is ${w + extra} m.`);
    },
    // kyon-proof: D<0 => no real roots
    (r) => {
      const b = ri(r, 2, 8), c = ri(r, 5, 20);
      const D = b * b - 4 * c;
      return mk("ch04-discriminant", "why-proof", `D = ${D} < 0, कोई वास्तविक मूल नहीं`,
        `समीकरण x² + ${b}x + ${c} = 0 का विविक्तकर निकालिए और समझाइए कि D ऋणात्मक होने पर वास्तविक मूल क्यों नहीं हो सकते — सूत्र में √D की भूमिका से।`,
        `Find the discriminant of x² + ${b}x + ${c} = 0 and explain why, when D is negative, there can be no real roots — through the role of √D in the formula.`,
        `D = ${b}² − 4×${c} = ${b * b} − ${4 * c} = ${D} < 0। मूल सूत्र x = (−${b} ± √D)/2 में ऋणात्मक संख्या का वर्गमूल वास्तविक संख्या नहीं होता, इसलिए कोई वास्तविक मूल नहीं। ग्राफ़ x-अक्ष को काटता ही नहीं।`,
        `D = ${b}² − 4×${c} = ${b * b} − ${4 * c} = ${D} < 0. In the formula x = (−${b} ± √D)/2, the square root of a negative number is not a real number, so there are no real roots. The graph never cuts the x-axis.`);
    },
    // do-concept: shift roots by 1, new equation
    (r) => {
      const u = ri(r, -3, 4), v = u + ri(r, 3, 8);
      const s = u + v, p = u * v, s2 = s + 2, p2 = (u + 1) * (v + 1);
      return mk("ch04-factor", "two-concept", poly2(1, -s2, p2) + " = 0",
        `समीकरण ${poly2(1, -s, p)} = 0 के मूल α और β हैं। वह समीकरण लिखिए जिसके मूल α + 1 और β + 1 हों। नए योग-गुणनफल पुराने से कैसे बने, दिखाइए।`,
        `The roots of the equation ${poly2(1, -s, p)} = 0 are α and β. Write the equation whose roots are α + 1 and β + 1. Show how the new sum and product are built from the old ones.`,
        `पुराना योग ${s}, गुणनफल ${p} (मूल ${u}, ${v})। नया योग = ${s} + 2 = ${s2}; नया गुणनफल = (α + 1)(β + 1) = αβ + (α + β) + 1 = ${p} + ${s} + 1 = ${p2}। समीकरण ${poly2(1, -s2, p2)} = 0 (मूल ${u + 1}, ${v + 1})।`,
        `The old sum is ${s} and product ${p} (roots ${u}, ${v}). The new sum is ${s} + 2 = ${s2}; the new product is (α + 1)(β + 1) = αβ + (α + β) + 1 = ${p} + ${s} + 1 = ${p2}. The equation is ${poly2(1, -s2, p2)} = 0 (roots ${u + 1}, ${v + 1}).`);
    },
    // andaza: root between integers by sign of f
    (r) => {
      const k = ri(r, 4, 10), c = k * k + ri(r, 1, 2 * k);
      const flo = k * k - c, fhi = (k + 1) * (k + 1) - c;
      return mk("ch04-formula", "estimate", `${k} और ${k + 1} के बीच, लगभग ${fmt(Math.sqrt(c))}`,
        `समीकरण x² − ${c} = 0 का धनात्मक मूल बिना सूत्र के अंदाज़े से बताइए — किन दो क्रमागत पूर्णांकों के बीच है? f(${k}) और f(${k + 1}) के चिह्नों से कारण दीजिए।`,
        `Estimate the positive root of x² − ${c} = 0 without the formula — between which two consecutive integers does it lie? Give your reason from the signs of f(${k}) and f(${k + 1}).`,
        `f(${k}) = ${k * k} − ${c} = ${flo} (ऋणात्मक) और f(${k + 1}) = ${(k + 1) * (k + 1)} − ${c} = ${fhi} (धनात्मक)। चिह्न बदलता है, इसलिए मूल ${k} और ${k + 1} के बीच है — असली मान √${c} ≈ ${fmt(Math.sqrt(c))}।`,
        `f(${k}) = ${k * k} − ${c} = ${flo} (negative) and f(${k + 1}) = ${(k + 1) * (k + 1)} − ${c} = ${fhi} (positive). The sign changes, so the root lies between ${k} and ${k + 1} — the exact value is √${c} ≈ ${fmt(Math.sqrt(c))}.`);
    },
    // table-graph: sign table locates both roots
    (r) => {
      const u = ri(r, -6, -2), v = ri(r, 2, 7);
      const s = u + v, p = u * v;
      const xs = [u - 1, u, 0, v, v + 1];
      const row = xs.map((x) => `f(${x}) = ${x * x - s * x + p}`).join(", ");
      return mk("ch04-discriminant", "table-graph", `मूल ${u} और ${v}`,
        `f(x) = ${poly2(1, -s, p)} की मान-तालिका है — ${row}। तालिका पढ़कर मूल बताइए और यह भी कि f(x) कहाँ ऋणात्मक है। ग्राफ़ x-अक्ष को किन बिंदुओं पर काटता है?`,
        `A value table of f(x) = ${poly2(1, -s, p)} is given: ${row}. Read the table to state the roots and also where f(x) is negative. At which points does the graph cut the x-axis?`,
        `f(${u}) = 0 और f(${v}) = 0, इसलिए मूल ${u} और ${v} हैं; ग्राफ़ x-अक्ष को (${u}, 0) और (${v}, 0) पर काटता है। दोनों मूलों के बीच (जैसे x = 0 पर f(0) = ${p}) मान ऋणात्मक है, बाहर धनात्मक — ऊपर खुलने वाले परवलय की पहचान यही है।`,
        `f(${u}) = 0 and f(${v}) = 0, so the roots are ${u} and ${v}; the graph cuts the x-axis at (${u}, 0) and (${v}, 0). Between the roots (for example f(0) = ${p}) the value is negative, and outside it is positive — the signature of an upward-opening parabola.`);
    },
    // statement sahi-galat: c<0 => roots of opposite signs
    (r) => {
      const u = ri(r, 2, 7), v = ri(r, 3, 9);
      const s = u - v, p = -u * v;
      return mk("ch04-discriminant", "statement", `सही — मूल ${u} और ${-v}`,
        `कथन जाँचिए — "यदि x² + bx + c = 0 में c ऋणात्मक हो, तो मूल विपरीत चिह्नों के होते हैं।" समीकरण ${poly2(1, -s, p)} = 0 पर जाँचिए और सामान्य तर्क भी लिखिए।`,
        `Test the statement: "If c is negative in x² + bx + c = 0, then the roots are of opposite signs." Check it on the equation ${poly2(1, -s, p)} = 0 and also write the general argument.`,
        `यहाँ c = ${p} ऋणात्मक है; मूल ${u} और ${-v} हैं — विपरीत चिह्न ✓। सामान्य तर्क: मूलों का गुणनफल = c < 0, और गुणनफल ऋणात्मक तभी होता है जब एक मूल धनात्मक और दूसरा ऋणात्मक हो। कथन सही है।`,
        `Here c = ${p} is negative; the roots are ${u} and ${-v} — opposite signs. ✓ General argument: the product of the roots equals c < 0, and a product is negative exactly when one root is positive and the other negative. The statement is true.`);
    },
    // reverse: equal roots, find the root value from b
    (r) => {
      const root = ri(r, 2, 9), a = ri(r, 1, 4);
      const B = -2 * a * root, C = a * root * root;
      return mk("ch04-discriminant", "reverse", `बराबर मूल x = ${root}`,
        `समीकरण ${poly2(a, B, C)} = 0 के मूल बराबर हैं — यह विविक्तकर से जाँचिए और बराबर मूल का मान निकालिए। मूल का मान सीधे −b/(2a) से क्यों मिलता है?`,
        `The roots of ${poly2(a, B, C)} = 0 are equal — verify this from the discriminant and find the value of the equal root. Why is the root given directly by −b/(2a)?`,
        `D = (${B})² − 4×${a}×${C} = ${B * B} − ${4 * a * C} = 0, इसलिए मूल बराबर हैं। सूत्र x = (−b ± √D)/(2a) में √D = 0, इसलिए x = −b/(2a) = ${-B}/${2 * a} = ${root}।`,
        `D = (${B})² − 4×${a}×${C} = ${B * B} − ${4 * a * C} = 0, so the roots are equal. In the formula x = (−b ± √D)/(2a), √D = 0, so x = −b/(2a) = ${-B}/${2 * a} = ${root}.`);
    },
    // galti-pakdo: formula denominator applied only to sqrt term
    (r) => {
      const u = ri(r, 1, 5), v = u + ri(r, 2, 6), a = 2;
      const B = -a * (u + v), C = a * u * v;
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch04-formula", "mistake", `मूल ${u} और ${v}`,
        `${nHi} ने ${poly2(a, B, C)} = 0 पर सूत्र लगाकर x = ${-B} ± √D/${2 * a} लिखा। गलती कहाँ है? सही सूत्र से मूल निकालिए।`,
        `Applying the formula to ${poly2(a, B, C)} = 0, ${nEn} wrote x = ${-B} ± √D/${2 * a}. Where is the mistake? Find the roots with the correct formula.`,
        `हर 2a पूरे अंश (−b ± √D) पर लगता है, सिर्फ़ √D पर नहीं: x = (−b ± √D)/(2a)। यहाँ D = (${B})² − 4×${a}×${C} = ${B * B - 4 * a * C}, √D = ${Math.sqrt(B * B - 4 * a * C)}। x = (${-B} ± ${Math.sqrt(B * B - 4 * a * C)})/${2 * a}, मूल ${u} और ${v}।`,
        `The denominator 2a applies to the whole numerator (−b ± √D), not just to √D: x = (−b ± √D)/(2a). Here D = (${B})² − 4×${a}×${C} = ${B * B - 4 * a * C}, so √D = ${Math.sqrt(B * B - 4 * a * C)}. Then x = (${-B} ± ${Math.sqrt(B * B - 4 * a * C)})/${2 * a}, giving roots ${u} and ${v}.`);
    },
    // pattern: reciprocal roots family
    (r) => {
      const k = ri(r, 2, 6);
      return mk("ch04-factor", "pattern", `मूल ${k} और 1/${k}`,
        `समीकरण ${k}x² − ${k * k + 1}x + ${k} = 0 को देखिए — पहला और अंतिम गुणांक बराबर हैं। मूल निकालिए और पैटर्न लिखिए: ऐसे समीकरण के मूलों में क्या संबंध होता है?`,
        `Look at the equation ${k}x² − ${k * k + 1}x + ${k} = 0 — the first and last coefficients are equal. Find the roots and state the pattern: what relation holds between the roots of such an equation?`,
        `गुणनखंड (${k}x − 1)(x − ${k}) = 0, मूल 1/${k} और ${k}। पैटर्न: a = c होने पर मूलों का गुणनफल c/a = 1, इसलिए मूल परस्पर व्युत्क्रम होते हैं।`,
        `Factorising, (${k}x − 1)(x − ${k}) = 0, so the roots are 1/${k} and ${k}. Pattern: when a = c, the product of the roots is c/a = 1, so the roots are reciprocals of each other.`);
    },
    // asli-zindagi: consecutive integers, sum of squares
    (r) => {
      const n = ri(r, 4, 12);
      const total = n * n + (n + 1) * (n + 1);
      return mk("ch04-word", "real-life", `${n} और ${n + 1}`,
        `दो क्रमागत धनात्मक पूर्णांकों के वर्गों का योग ${total} है। द्विघात समीकरण बनाकर संख्याएँ निकालिए।`,
        `The sum of the squares of two consecutive positive integers is ${total}. Form a quadratic equation and find the numbers.`,
        `संख्याएँ x और x + 1: x² + (x + 1)² = ${total} ⇒ 2x² + 2x + 1 − ${total} = 0 ⇒ x² + x − ${(total - 1) / 2} = 0 ⇒ (x − ${n})(x + ${n + 1}) = 0। धनात्मक मूल x = ${n}, संख्याएँ ${n} और ${n + 1}।`,
        `With numbers x and x + 1: x² + (x + 1)² = ${total} gives 2x² + 2x + 1 − ${total} = 0, that is x² + x − ${(total - 1) / 2} = 0, or (x − ${n})(x + ${n + 1}) = 0. The positive root is x = ${n}, so the numbers are ${n} and ${n + 1}.`);
    },
    // kyon-proof: rational roots need D a perfect square
    (r) => {
      const b = ri(r, 3, 9), c = ri(r, 2, 9);
      const D = b * b - 4 * c;
      const isSq = D >= 0 && Number.isInteger(Math.sqrt(D));
      return mk("ch04-discriminant", "why-proof", `D = ${D}, मूल ${isSq ? "परिमेय" : D > 0 ? "अपरिमेय" : "वास्तविक नहीं"}`,
        `समीकरण x² − ${b}x + ${c} = 0 के मूलों की प्रकृति बताइए — वास्तविक/अवास्तविक, परिमेय/अपरिमेय — और समझाइए कि पूर्णांक गुणांकों पर परिमेय मूल के लिए D का पूर्ण वर्ग होना क्यों ज़रूरी है।`,
        `State the nature of the roots of x² − ${b}x + ${c} = 0 — real or not, rational or irrational — and explain why, with integer coefficients, rational roots require D to be a perfect square.`,
        `D = ${b}² − 4×${c} = ${D}। ${D < 0 ? "D ऋणात्मक है, इसलिए वास्तविक मूल नहीं।" : isSq ? `D = ${Math.sqrt(D)}² पूर्ण वर्ग है, इसलिए मूल परिमेय हैं: (${b} ± ${Math.sqrt(D)})/2।` : `D धनात्मक पर पूर्ण वर्ग नहीं, इसलिए मूल वास्तविक पर अपरिमेय हैं।`} कारण: सूत्र में √D आता है; b, c पूर्णांक हों तो मूल तभी परिमेय होंगे जब √D परिमेय हो, अर्थात D पूर्ण वर्ग हो।`,
        `D = ${b}² − 4×${c} = ${D}. ${D < 0 ? "D is negative, so there are no real roots." : isSq ? `D = ${Math.sqrt(D)}² is a perfect square, so the roots are rational: (${b} ± ${Math.sqrt(D)})/2.` : `D is positive but not a perfect square, so the roots are real but irrational.`} Reason: the formula contains √D; with integer b and c, the roots are rational exactly when √D is rational, that is, when D is a perfect square.`);
    },
    // do-concept: one root given + nature condition finds k
    (r) => {
      const root = ri(r, 2, 7), other = ri(r, 3, 9);
      const s = root + other, k = root * other;
      return mk("ch04-factor", "two-concept", `k = ${k}, दूसरा मूल ${other}`,
        `समीकरण x² − ${s}x + k = 0 का एक मूल ${root} है। k और दूसरा मूल निकालिए — दो तरीकों से: मूल रखकर, और योग-गुणनफल से। दोनों से वही उत्तर क्यों आता है?`,
        `One root of the equation x² − ${s}x + k = 0 is ${root}. Find k and the other root in two ways: by substituting the root, and by sum-and-product. Why do both give the same answer?`,
        `रखने पर ${root * root} − ${s * root} + k = 0 ⇒ k = ${k}। योग से दूसरा मूल = ${s} − ${root} = ${other}; गुणनफल ${root} × ${other} = ${k} = k ✓। दोनों तरीके एक ही संबंध के दो रूप हैं — मूल समीकरण को संतुष्ट करता है और योग-गुणनफल गुणांकों से बंधे हैं।`,
        `Substituting gives ${root * root} − ${s * root} + k = 0, so k = ${k}. From the sum, the other root is ${s} − ${root} = ${other}; the product ${root} × ${other} = ${k} = k. ✓ Both methods are two faces of the same relation — a root satisfies the equation, and sum and product are tied to the coefficients.`);
    },
    // andaza: approximate roots via sqrt(D) estimate
    (r) => {
      const [b, c] = pick(r, [[7, 5], [9, 5], [10, 7], [11, 6], [7, 3], [9, 10], [10, 3]] as const);
      const D = b * b - 4 * c;
      const r1 = (b - Math.sqrt(D)) / 2, r2 = (b + Math.sqrt(D)) / 2;
      const lo = Math.floor(Math.sqrt(D));
      return mk("ch04-formula", "estimate", `मूल लगभग ${fmt(r1)} और ${fmt(r2)}`,
        `समीकरण x² − ${b}x + ${c} = 0 के मूलों का अंदाज़ा लगाइए — पहले D निकालकर √D किन पूर्णांकों के बीच है बताइए, फिर मूलों के लगभग मान दीजिए।`,
        `Estimate the roots of x² − ${b}x + ${c} = 0: first find D and state between which integers √D lies, then give approximate values of the roots.`,
        `D = ${b}² − 4×${c} = ${D}। ${lo}² = ${lo * lo} < ${D} < ${(lo + 1) * (lo + 1)} = ${lo + 1}², इसलिए √D ≈ ${fmt(Math.sqrt(D))}। मूल = (${b} ± ${fmt(Math.sqrt(D))})/2, अर्थात लगभग ${fmt(r1)} और ${fmt(r2)}।`,
        `D = ${b}² − 4×${c} = ${D}. Since ${lo}² = ${lo * lo} < ${D} < ${(lo + 1) * (lo + 1)} = ${lo + 1}², √D ≈ ${fmt(Math.sqrt(D))}. The roots are (${b} ± ${fmt(Math.sqrt(D))})/2, approximately ${fmt(r1)} and ${fmt(r2)}.`);
    },
    // table-graph: axis of symmetry finds other root
    (r) => {
      const u = ri(r, -4, 2), v = u + ri(r, 4, 10);
      const axis = (u + v) / 2;
      return mk("ch04-discriminant", "table-graph", `दूसरा मूल ${v}`,
        `किसी द्विघात फलन का ग्राफ़ x-अक्ष को x = ${u} पर काटता है और उसकी सममिति-अक्ष (axis of symmetry) x = ${fmt(axis)} है। दूसरा मूल निकालिए — सममिति का उपयोग करके, समीकरण बनाए बिना।`,
        `The graph of a quadratic function cuts the x-axis at x = ${u} and its axis of symmetry is x = ${fmt(axis)}. Find the other root using symmetry, without forming the equation.`,
        `मूल सममिति-अक्ष के दोनों ओर बराबर दूरी पर होते हैं। ${u} अक्ष ${fmt(axis)} से ${fmt(axis - u)} इकाई बाईं ओर है, इसलिए दूसरा मूल अक्ष से ${fmt(axis - u)} इकाई दाईं ओर: ${fmt(axis)} + ${fmt(axis - u)} = ${v}।`,
        `The roots lie at equal distances on either side of the axis of symmetry. ${u} is ${fmt(axis - u)} units to the left of the axis x = ${fmt(axis)}, so the other root is ${fmt(axis - u)} units to the right: ${fmt(axis)} + ${fmt(axis - u)} = ${v}.`);
    },
    // statement sahi-galat: sum positive => both roots positive
    (r) => {
      const u = ri(r, 5, 10), v = ri(r, 1, 4);
      const s = u - v, p = -u * v;
      return mk("ch04-discriminant", "statement", `गलत — मूल ${u} और ${-v}`,
        `कथन जाँचिए — "यदि मूलों का योग धनात्मक है, तो दोनों मूल धनात्मक होते हैं।" समीकरण ${poly2(1, -s, p)} = 0 का उदाहरण लेकर कथन सही या गलत बताइए।`,
        `Test the statement: "If the sum of the roots is positive, then both roots are positive." Use the equation ${poly2(1, -s, p)} = 0 as an example to decide whether it is true or false.`,
        `यहाँ योग ${s} धनात्मक है, पर मूल ${u} और ${-v} हैं — एक ऋणात्मक। कथन गलत है। योग का चिह्न सिर्फ़ यह बताता है कि धनात्मक मूल का परिमाण बड़ा है; दोनों धनात्मक होने के लिए गुणनफल भी धनात्मक चाहिए।`,
        `Here the sum ${s} is positive, but the roots are ${u} and ${-v} — one is negative. The statement is false. The sign of the sum only says the positive root has the larger magnitude; for both roots to be positive, the product must also be positive.`);
    },
    // reverse: one root + product -> other root and equation
    (r) => {
      const u = ri(r, 2, 8), v = ri(r, 3, 9);
      const p = u * v, s = u + v;
      return mk("ch04-factor", "reverse", `दूसरा मूल ${v}, समीकरण ${poly2(1, -s, p)} = 0`,
        `किसी द्विघात समीकरण (x² का गुणांक 1) का एक मूल ${u} है और मूलों का गुणनफल ${p} है। दूसरा मूल और पूरा समीकरण निकालिए।`,
        `One root of a quadratic equation (coefficient of x² equal to 1) is ${u} and the product of the roots is ${p}. Find the other root and the complete equation.`,
        `दूसरा मूल = गुणनफल ÷ पहला मूल = ${p} ÷ ${u} = ${v}। योग = ${u} + ${v} = ${s}। समीकरण x² − (योग)x + गुणनफल = ${poly2(1, -s, p)} = 0।`,
        `The other root is product ÷ first root = ${p} ÷ ${u} = ${v}. The sum is ${u} + ${v} = ${s}. The equation is x² − (sum)x + product = ${poly2(1, -s, p)} = 0.`);
    },
    // galti-pakdo: (x-a)(x-b)=k, setting each factor = k
    (r) => {
      const a = ri(r, 2, 6), b = a + ri(r, 2, 5), k = ri(r, 3, 12);
      const s = a + b, c = a * b - k;
      const D = s * s - 4 * c;
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch04-factor", "mistake", `x² − ${s}x + ${c} = 0 बनाकर हल करें`,
        `${nHi} ने (x − ${a})(x − ${b}) = ${k} को हल करने के लिए x − ${a} = ${k} और x − ${b} = ${k} लिख दिया। यह क्यों गलत है? सही तरीका बताइए और समीकरण को मानक रूप में लिखिए।`,
        `To solve (x − ${a})(x − ${b}) = ${k}, ${nEn} wrote x − ${a} = ${k} and x − ${b} = ${k}. Why is this wrong? State the correct method and write the equation in standard form.`,
        `शून्य-गुणनफल नियम सिर्फ़ तब लगता है जब गुणनफल शून्य हो — यहाँ गुणनफल ${k} है, इसलिए कोई गुणनखंड ${k} के बराबर होना ज़रूरी नहीं। सही तरीका: विस्तार करके मानक रूप बनाइए — x² − ${s}x + ${a * b} = ${k}, अर्थात x² − ${s}x + ${c} = 0 — फिर गुणनखंड या सूत्र लगाइए (D = ${D})।`,
        `The zero-product rule applies only when the product is zero — here the product is ${k}, so neither factor need equal ${k}. The correct method is to expand into standard form: x² − ${s}x + ${a * b} = ${k}, that is x² − ${s}x + ${c} = 0 — then factorise or use the formula (D = ${D}).`);
    },
    // pattern: D = (a-b)² for roots a, b
    (r) => {
      const a = ri(r, -3, 4), b = a + ri(r, 3, 9);
      const s = a + b, p = a * b, D = (a - b) ** 2;
      return mk("ch04-discriminant", "pattern", `D = ${D} = (${a} − ${b})²`,
        `समीकरण ${poly2(1, -s, p)} = 0 के मूल ${a} और ${b} हैं। विविक्तकर निकालिए और पैटर्न पहचानिए — D और मूलों के अंतर में क्या संबंध है? कारण भी लिखिए।`,
        `The roots of ${poly2(1, -s, p)} = 0 are ${a} and ${b}. Find the discriminant and spot the pattern — what is the relation between D and the difference of the roots? Write the reason too.`,
        `D = (${-s})² − 4×${p} = ${s * s} ${sgn(-4 * p)} = ${D}। और (α − β)² = (${a} − ${b})² = ${D}। संबंध: D = (α − β)², क्योंकि (α + β)² − 4αβ = (α − β)² और D ठीक यही राशि है (a = 1 पर)।`,
        `D = (${-s})² − 4×${p} = ${s * s} ${sgn(-4 * p)} = ${D}. And (α − β)² = (${a} − ${b})² = ${D}. The relation is D = (α − β)², because (α + β)² − 4αβ = (α − β)² and D is exactly this quantity (when a = 1).`);
    },
    // asli/do-concept: right triangle legs differ, hypotenuse given
    (r) => {
      const [leg, other, hyp] = pick(r, [[6, 8, 10], [9, 12, 15], [5, 12, 13], [8, 15, 17], [12, 16, 20]] as const);
      const diff = Math.abs(other - leg);
      const small = Math.min(leg, other), big = Math.max(leg, other);
      return mk("ch04-word", "two-concept", `भुजाएँ ${small} सेमी और ${big} सेमी`,
        `एक समकोण त्रिभुज का कर्ण ${hyp} सेमी है और दो अन्य भुजाओं का अंतर ${diff} सेमी है। द्विघात समीकरण बनाकर दोनों भुजाएँ निकालिए।`,
        `The hypotenuse of a right-angled triangle is ${hyp} cm and the difference of the other two sides is ${diff} cm. Form a quadratic equation and find both sides.`,
        `छोटी भुजा x, बड़ी x + ${diff}: x² + (x + ${diff})² = ${hyp * hyp} ⇒ 2x² + ${2 * diff}x + ${diff * diff - hyp * hyp} = 0 ⇒ x² + ${diff}x − ${(hyp * hyp - diff * diff) / 2} = 0 ⇒ (x − ${small})(x + ${big}) = 0। धनात्मक मूल x = ${small}; भुजाएँ ${small} सेमी और ${big} सेमी।`,
        `With smaller side x and larger x + ${diff}: x² + (x + ${diff})² = ${hyp * hyp} gives 2x² + ${2 * diff}x + ${diff * diff - hyp * hyp} = 0, that is x² + ${diff}x − ${(hyp * hyp - diff * diff) / 2} = 0, or (x − ${small})(x + ${big}) = 0. The positive root is x = ${small}; the sides are ${small} cm and ${big} cm.`);
    },
  ],
  // ================= ch05 Arithmetic Progressions =================
  ch05: [
    // reverse: a, d, S_n given -> n (quadratic, reject negative)
    (r) => {
      const a = ri(r, 2, 9), d = ri(r, 2, 5), n = ri(r, 8, 16);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      return mk("ch05-sum", "reverse", `n = ${n}`,
        `एक AP का पहला पद ${a} और सार्व अंतर ${d} है। कितने पदों का योग ${S} होगा? समीकरण बनाकर हल कीजिए और ऋणात्मक हल छोड़ने का कारण लिखिए।`,
        `An AP has first term ${a} and common difference ${d}. How many terms must be added to get a sum of ${S}? Form an equation, solve it, and write why the negative solution is rejected.`,
        `Sₙ = n/2[2×${a} + (n − 1)×${d}] = ${S} ⇒ ${d}n² + ${2 * a - d}n − ${2 * S} = 0। हल करने पर n = ${n} या ऋणात्मक मान आता है। पदों की संख्या ऋणात्मक नहीं हो सकती, इसलिए n = ${n}।`,
        `Sₙ = n/2[2×${a} + (n − 1)×${d}] = ${S} gives ${d}n² + ${2 * a - d}n − ${2 * S} = 0. Solving gives n = ${n} or a negative value. The number of terms cannot be negative, so n = ${n}.`);
    },
    // galti-pakdo: S_n using last term but wrong count
    (r) => {
      const a = ri(r, 3, 10), d = ri(r, 2, 6), n = ri(r, 9, 15);
      const last = a + (n - 1) * d, S = (n * (a + last)) / 2;
      const wrong = ((n - 1) * (a + last)) / 2;
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch05-sum", "mistake", `S = ${S}`,
        `AP ${a}, ${a + d}, ${a + 2 * d}, … के पहले ${n} पदों का योग निकालते समय ${nHi} ने S = (${n - 1}/2)(${a} + ${last}) = ${wrong} लिखा। गलती कहाँ है? सही योग निकालिए।`,
        `While finding the sum of the first ${n} terms of the AP ${a}, ${a + d}, ${a + 2 * d}, …, ${nEn} wrote S = (${n - 1}/2)(${a} + ${last}) = ${wrong}. Where is the mistake? Find the correct sum.`,
        `सूत्र Sₙ = n/2 (पहला + अंतिम) में n पदों की संख्या ${n} है, ${n - 1} नहीं — ${n - 1} तो अंतरों की संख्या है। अंतिम पद ${a} + ${n - 1}×${d} = ${last}। सही योग = ${n}/2 × (${a} + ${last}) = ${S}।`,
        `In the formula Sₙ = n/2 (first + last), n is the number of terms, ${n}, not ${n - 1} — ${n - 1} is the number of gaps. The last term is ${a} + ${n - 1}×${d} = ${last}. The correct sum is ${n}/2 × (${a} + ${last}) = ${S}.`);
    },
    // pattern: sum of first n even numbers
    (r) => {
      const n = ri(r, 12, 30);
      const S = n * (n + 1);
      return mk("ch05-sum", "pattern", String(S),
        `पैटर्न देखिए — 2 = 1×2, 2 + 4 = 2×3, 2 + 4 + 6 = 3×4। पहली ${n} सम संख्याओं का योग पैटर्न से भी निकालिए और AP सूत्र से भी, दोनों मिलाकर दिखाइए।`,
        `Observe the pattern: 2 = 1×2, 2 + 4 = 2×3, 2 + 4 + 6 = 3×4. Find the sum of the first ${n} even numbers both from the pattern and from the AP formula, and show they agree.`,
        `पैटर्न से योग = ${n} × ${n + 1} = ${S}। AP से: a = 2, d = 2, S = ${n}/2[4 + ${n - 1}×2] = ${n}/2 × ${2 * n + 2} = ${S} ✓। दोनों मिलते हैं क्योंकि हर सम संख्या विषम संख्याओं के योग (n²) से n अधिक होती है: n² + n = n(n + 1)।`,
        `From the pattern the sum is ${n} × ${n + 1} = ${S}. From the AP formula with a = 2, d = 2: S = ${n}/2[4 + ${n - 1}×2] = ${n}/2 × ${2 * n + 2} = ${S}. ✓ They agree because the even sum exceeds the odd sum n² by n: n² + n = n(n + 1).`);
    },
    // asli-zindagi: savings increasing monthly
    (r) => {
      const a = pick(r, [100, 200, 250, 500]), d = pick(r, [50, 100, 150]);
      const n = ri(r, 10, 18);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch05-word", "real-life", `₹${S}`,
        `${nHi} पहले महीने ₹${a} बचाता है और हर अगले महीने बचत ₹${d} बढ़ा देता है। ${n} महीनों में कुल कितनी बचत होगी? AP बनाकर निकालिए।`,
        `${nEn} saves ₹${a} in the first month and increases the saving by ₹${d} every following month. How much will be saved in total in ${n} months? Solve by forming an AP.`,
        `मासिक बचत AP है: a = ${a}, d = ${d}, n = ${n}। कुल = ${n}/2[2×${a} + ${n - 1}×${d}] = ${n}/2 × ${2 * a + (n - 1) * d} = ₹${S}।`,
        `The monthly savings form an AP with a = ${a}, d = ${d}, n = ${n}. Total = ${n}/2[2×${a} + ${n - 1}×${d}] = ${n}/2 × ${2 * a + (n - 1) * d} = ₹${S}.`);
    },
    // kyon-proof: a_n linear in n <=> AP
    (r) => {
      const p = ri(r, 3, 8), q = ri(r, 1, 9);
      const a1 = p + q, d = p;
      const n = ri(r, 10, 20), an = p * n + q;
      return mk("ch05-nth", "why-proof", `a = ${a1}, d = ${d}, a${n} = ${an}`,
        `किसी अनुक्रम का nवाँ पद aₙ = ${p}n + ${q} है। सिद्ध कीजिए कि यह AP है, पहला पद और सार्व अंतर निकालिए, और ${n}वाँ पद भी निकालिए।`,
        `The nth term of a sequence is aₙ = ${p}n + ${q}. Prove that it is an AP, find the first term and common difference, and also find the ${n}th term.`,
        `aₙ₊₁ − aₙ = [${p}(n + 1) + ${q}] − [${p}n + ${q}] = ${p}, हर n के लिए स्थिर — यही AP की पहचान है। पहला पद a₁ = ${p} + ${q} = ${a1}, सार्व अंतर d = ${d}। a${n} = ${p}×${n} + ${q} = ${an}।`,
        `aₙ₊₁ − aₙ = [${p}(n + 1) + ${q}] − [${p}n + ${q}] = ${p}, constant for every n — exactly the mark of an AP. The first term is a₁ = ${p} + ${q} = ${a1} and the common difference is d = ${d}. Also a${n} = ${p}×${n} + ${q} = ${an}.`);
    },
    // do-concept: middle term of odd-count AP = average
    (r) => {
      const a = ri(r, 3, 12), d = ri(r, 2, 7), m = ri(r, 5, 9);
      const n = 2 * m - 1, mid = a + (m - 1) * d, S = n * mid;
      return mk("ch05-sum", "two-concept", `मध्य पद ${mid}, योग ${S}`,
        `एक AP के ${n} पद हैं, पहला पद ${a} और सार्व अंतर ${d} है। बीच वाला (मध्य) पद निकालिए और फिर सिर्फ़ मध्य पद से पूरा योग निकालिए। यह तरकीब क्यों काम करती है?`,
        `An AP has ${n} terms, first term ${a} and common difference ${d}. Find the middle term and then find the whole sum using only the middle term. Why does this trick work?`,
        `मध्य पद ${m}वाँ है: ${a} + ${m - 1}×${d} = ${mid}। मध्य पद के दोनों ओर के पद जोड़ों में ${2 * mid} बनाते हैं (एक ${d} कम, दूसरा ${d} ज़्यादा), इसलिए औसत = मध्य पद और योग = ${n} × ${mid} = ${S}।`,
        `The middle term is the ${m}th: ${a} + ${m - 1}×${d} = ${mid}. Terms equally placed on either side of the middle pair up to ${2 * mid} (one is ${d} less, the other ${d} more), so the average equals the middle term and the sum is ${n} × ${mid} = ${S}.`);
    },
    // andaza: term exceeding a threshold, estimate then exact
    (r) => {
      const a = ri(r, 5, 15), d = ri(r, 4, 9), k = ri(r, 12, 25);
      const target = a + k * d + ri(r, 1, d - 1);
      const n = k + 2, term = a + (n - 1) * d;
      return mk("ch05-nth", "estimate", `${n}वाँ पद (${term})`,
        `AP ${a}, ${a + d}, ${a + 2 * d}, … का कौन-सा पद पहली बार ${target} से बड़ा होगा? पहले अंदाज़ा लगाइए (लगभग कितने कदम), फिर असमानता से ठीक उत्तर निकालिए।`,
        `Which term of the AP ${a}, ${a + d}, ${a + 2 * d}, … will first exceed ${target}? First estimate roughly how many steps are needed, then find the exact answer with an inequality.`,
        `अंदाज़ा: ${a} से ${target} तक अंतर ${target - a}, हर कदम ${d} — लगभग ${fmt((target - a) / d)} कदम। ठीक: a + (n − 1)d > ${target} ⇒ n − 1 > ${target - a}/${d} = ${frac(target - a, d)} ⇒ n > ${frac(target - a + d, d)}। सबसे छोटा n = ${n}, पद = ${term}।`,
        `Estimate: the gap from ${a} to ${target} is ${target - a}, with steps of ${d} — about ${fmt((target - a) / d)} steps. Exactly: a + (n − 1)d > ${target} gives n − 1 > ${target - a}/${d} = ${frac(target - a, d)}, so n > ${frac(target - a + d, d)}. The smallest such n is ${n}, and that term is ${term}.`);
    },
    // table padho: n vs a_n table, missing + extrapolate
    (r) => {
      const a = ri(r, 4, 12), d = ri(r, 3, 8);
      const t = (n: number) => a + (n - 1) * d;
      const big = ri(r, 15, 25);
      return mk("ch05-nth", "table-graph", `d = ${d}, a${big} = ${t(big)}`,
        `तालिका पढ़िए — n = 1 पर aₙ = ${t(1)}, n = 2 पर ${t(2)}, n = 3 पर ${t(3)}, n = 5 पर ${t(5)}। सार्व अंतर और चौथा पद निकालिए, फिर ${big}वाँ पद भी।`,
        `Read the table: at n = 1, aₙ = ${t(1)}; n = 2, ${t(2)}; n = 3, ${t(3)}; n = 5, ${t(5)}. Find the common difference and the fourth term, then also the ${big}th term.`,
        `लगातार अंतर ${t(2)} − ${t(1)} = ${d} और ${t(3)} − ${t(2)} = ${d}, इसलिए d = ${d}। चौथा पद ${t(3)} + ${d} = ${t(4)} (जाँच: ${t(4)} + ${d} = ${t(5)} ✓)। a${big} = ${a} + ${big - 1}×${d} = ${t(big)}।`,
        `Consecutive differences are ${t(2)} − ${t(1)} = ${d} and ${t(3)} − ${t(2)} = ${d}, so d = ${d}. The fourth term is ${t(3)} + ${d} = ${t(4)} (check: ${t(4)} + ${d} = ${t(5)} ✓). Also a${big} = ${a} + ${big - 1}×${d} = ${t(big)}.`);
    },
    // statement sahi-galat: S_n positive => all terms positive
    (r) => {
      const a = -ri(r, 4, 10), d = ri(r, 3, 6), n = ri(r, 8, 14);
      const last = a + (n - 1) * d, S = (n * (a + last)) / 2;
      return mk("ch05-sum", "statement", `गलत — योग ${S} पर शुरुआती पद ऋणात्मक`,
        `कथन जाँचिए — "यदि AP के पदों का योग धनात्मक है, तो सभी पद धनात्मक होते हैं।" AP ${a}, ${a + d}, ${a + 2 * d}, … के पहले ${n} पदों का योग निकालकर कथन सही या गलत बताइए।`,
        `Test the statement: "If the sum of the terms of an AP is positive, then all the terms are positive." Compute the sum of the first ${n} terms of the AP ${a}, ${a + d}, ${a + 2 * d}, … and decide whether the statement is true or false.`,
        `अंतिम पद ${a} + ${n - 1}×${d} = ${last}। योग = ${n}/2 × (${a} + ${last}) = ${S}, जो धनात्मक है — पर पहला पद ${a} ऋणात्मक है। कथन गलत है: बाद के बड़े धनात्मक पद शुरुआती ऋणात्मक पदों को ढक सकते हैं।`,
        `The last term is ${a} + ${n - 1}×${d} = ${last}. The sum is ${n}/2 × (${a} + ${last}) = ${S}, which is positive — yet the first term ${a} is negative. The statement is false: large positive later terms can outweigh negative early terms.`);
    },
    // reverse: a and S_n given -> d
    (r) => {
      const a = ri(r, 3, 12), d = ri(r, 2, 7), n = ri(r, 8, 15);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      return mk("ch05-sum", "reverse", `d = ${d}`,
        `एक AP का पहला पद ${a} है और पहले ${n} पदों का योग ${S} है। सार्व अंतर निकालिए।`,
        `The first term of an AP is ${a} and the sum of its first ${n} terms is ${S}. Find the common difference.`,
        `Sₙ = n/2[2a + (n − 1)d] ⇒ ${S} = ${n}/2[${2 * a} + ${n - 1}d] ⇒ ${2 * S / n} = ${2 * a} + ${n - 1}d ⇒ ${n - 1}d = ${2 * S / n - 2 * a} ⇒ d = ${d}।`,
        `Sₙ = n/2[2a + (n − 1)d] gives ${S} = ${n}/2[${2 * a} + ${n - 1}d], so ${2 * S / n} = ${2 * a} + ${n - 1}d and ${n - 1}d = ${2 * S / n - 2 * a}, giving d = ${d}.`);
    },
    // galti-pakdo: average = first + last (forgot /2)
    (r) => {
      const a = ri(r, 4, 12), d = ri(r, 3, 8), n = ri(r, 10, 20);
      const last = a + (n - 1) * d, avg = (a + last) / 2, S = n * avg;
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch05-sum", "mistake", `औसत ${fmt(avg)}, योग ${fmt(S)}`,
        `AP ${a}, ${a + d}, … के ${n} पद हैं, अंतिम पद ${last}। ${nHi} ने औसत ${a} + ${last} = ${a + last} लेकर योग ${n} × ${a + last} = ${n * (a + last)} लिखा। गलती पकड़िए और सही योग निकालिए।`,
        `An AP ${a}, ${a + d}, … has ${n} terms with last term ${last}. ${nEn} took the average as ${a} + ${last} = ${a + last} and wrote the sum as ${n} × ${a + last} = ${n * (a + last)}. Spot the mistake and find the correct sum.`,
        `औसत पहला और अंतिम पद का मध्यमान होता है: (${a} + ${last})/2 = ${fmt(avg)}, सिर्फ़ योग नहीं — ${nHi} ने 2 से भाग भूल गया, उत्तर दोगुना आ गया। सही योग = ${n} × ${fmt(avg)} = ${fmt(S)}।`,
        `The average is the mean of the first and last terms, (${a} + ${last})/2 = ${fmt(avg)}, not just their sum — ${nEn} forgot to divide by 2, doubling the answer. The correct sum is ${n} × ${fmt(avg)} = ${fmt(S)}.`);
    },
    // pattern: S_n quadratic in n, read d from coefficient
    (r) => {
      const d = pick(r, [2, 4, 6, 8]), a = ri(r, 3, 10);
      const n = ri(r, 10, 18);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      return mk("ch05-sum", "pattern", `d = ${d}, S${n} = ${S}`,
        `किसी AP के n पदों का योग Sₙ = ${d / 2}n² + ${fmt(a - d / 2)}n है। सार्व अंतर और पहला पद पैटर्न से पढ़िए (Sₙ के गुणांकों से), फिर S${n} निकालिए।`,
        `The sum of n terms of an AP is Sₙ = ${d / 2}n² + ${fmt(a - d / 2)}n. Read off the common difference and first term from the coefficients of Sₙ, then find S${n}.`,
        `Sₙ = (d/2)n² + (a − d/2)n होता है। तुलना से d/2 = ${d / 2} ⇒ d = ${d}, और a − ${d / 2} = ${fmt(a - d / 2)} ⇒ a = ${a}। S${n} = ${d / 2}×${n * n} + ${fmt(a - d / 2)}×${n} = ${S}।`,
        `Sₙ = (d/2)n² + (a − d/2)n. Comparing, d/2 = ${d / 2} gives d = ${d}, and a − ${d / 2} = ${fmt(a - d / 2)} gives a = ${a}. Then S${n} = ${d / 2}×${n * n} + ${fmt(a - d / 2)}×${n} = ${S}.`);
    },
    // asli-zindagi: salary with yearly increment, total earnings
    (r) => {
      const a = pick(r, [12000, 15000, 18000, 20000]), d = pick(r, [500, 800, 1000]);
      const n = ri(r, 8, 15);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch05-word", "real-life", `₹${S}`,
        `${nHi} की मासिक तनख़्वाह ₹${a} से शुरू होती है और हर महीने ₹${d} बढ़ती है। पहले ${n} महीनों में कुल कितनी तनख़्वाह मिलेगी?`,
        `${nEn}'s monthly salary starts at ₹${a} and increases by ₹${d} every month. How much salary in total will be received in the first ${n} months?`,
        `तनख़्वाह AP है: a = ${a}, d = ${d}, n = ${n}। कुल = ${n}/2[2×${a} + ${n - 1}×${d}] = ${n}/2 × ${2 * a + (n - 1) * d} = ₹${S}।`,
        `The salaries form an AP with a = ${a}, d = ${d}, n = ${n}. Total = ${n}/2[2×${a} + ${n - 1}×${d}] = ${n}/2 × ${2 * a + (n - 1) * d} = ₹${S}.`);
    },
    // kyon-proof: pairing proof of sum formula
    (r) => {
      const a = ri(r, 3, 10), d = ri(r, 2, 6), n = pick(r, [10, 12, 14, 16, 20]);
      const last = a + (n - 1) * d, S = (n * (a + last)) / 2;
      return mk("ch05-sum", "why-proof", `S = ${S}`,
        `AP ${a}, ${a + d}, … के पहले ${n} पदों का योग जोड़ों (pairs) में बाँटकर निकालिए — पहला + अंतिम, दूसरा + अंतिम से पहला, … — और समझाइए कि हर जोड़े का योग बराबर क्यों आता है।`,
        `Find the sum of the first ${n} terms of the AP ${a}, ${a + d}, … by splitting into pairs — first + last, second + second-last, and so on — and explain why every pair has the same sum.`,
        `अंतिम पद ${last}। जोड़े: ${a} + ${last} = ${a + last}, ${a + d} + ${last - d} = ${a + last}, … हर जोड़े में एक पद ${d} बढ़ता है तो दूसरा ${d} घटता है, योग स्थिर ${a + last}। जोड़ों की संख्या ${n / 2}, इसलिए योग = ${n / 2} × ${a + last} = ${S}। यही Sₙ = n/2(a + l) का कारण है।`,
        `The last term is ${last}. The pairs are ${a} + ${last} = ${a + last}, ${a + d} + ${last - d} = ${a + last}, … — in each pair one term grows by ${d} while the other shrinks by ${d}, keeping the pair-sum fixed at ${a + last}. There are ${n / 2} pairs, so the sum is ${n / 2} × ${a + last} = ${S}. This is exactly why Sₙ = n/2(a + l).`);
    },
    // do-concept: two APs, when are nth terms equal
    (r) => {
      const a1 = ri(r, 3, 10), d1 = ri(r, 4, 8);
      const n = ri(r, 6, 14), d2 = d1 - ri(r, 1, 3);
      const term = a1 + (n - 1) * d1;
      const a2 = term - (n - 1) * d2;
      return mk("ch05-nth", "two-concept", `${n}वाँ पद, मान ${term}`,
        `पहली AP: ${a1}, ${a1 + d1}, ${a1 + 2 * d1}, … दूसरी AP: ${a2}, ${a2 + d2}, ${a2 + 2 * d2}, … किस पद पर (कौन-सा n) दोनों AP के पद बराबर होंगे? वह पद भी निकालिए।`,
        `First AP: ${a1}, ${a1 + d1}, ${a1 + 2 * d1}, … Second AP: ${a2}, ${a2 + d2}, ${a2 + 2 * d2}, … At which term (what n) will the terms of the two APs be equal? Also find that term.`,
        `बराबरी: ${a1} + (n − 1)×${d1} = ${a2} + (n − 1)×${d2} ⇒ (n − 1)×${d1 - d2} = ${a2 - a1} ⇒ n − 1 = ${n - 1} ⇒ n = ${n}। पद = ${a1} + ${n - 1}×${d1} = ${term}।`,
        `Equality gives ${a1} + (n − 1)×${d1} = ${a2} + (n − 1)×${d2}, so (n − 1)×${d1 - d2} = ${a2 - a1} and n − 1 = ${n - 1}, giving n = ${n}. The term is ${a1} + ${n - 1}×${d1} = ${term}.`);
    },
    // andaza/graph: slope-intercept reading of a_n graph
    (r) => {
      const a = ri(r, 4, 12), d = ri(r, 3, 8);
      const big = ri(r, 20, 30), term = a + (big - 1) * d;
      return mk("ch05-nth", "estimate", `d = ${d}, a${big} = ${term}`,
        `किसी AP के पदों का ग्राफ़ (n के विरुद्ध aₙ) सीधी रेखा है जो (1, ${a}) और (4, ${a + 3 * d}) से जाती है। ग्राफ़ की ढाल (slope) से सार्व अंतर पढ़िए और ${big}वाँ पद निकालिए। रेखा सीधी क्यों होती है?`,
        `The graph of the terms of an AP (aₙ against n) is a straight line passing through (1, ${a}) and (4, ${a + 3 * d}). Read the common difference from the slope of the graph and find the ${big}th term. Why is the graph a straight line?`,
        `ढाल = (${a + 3 * d} − ${a})/(4 − 1) = ${3 * d}/3 = ${d} — यही सार्व अंतर है, क्योंकि हर कदम पर पद ठीक ${d} बढ़ता है, इसलिए बिंदु सीधी रेखा पर पड़ते हैं। a${big} = ${a} + ${big - 1}×${d} = ${term}।`,
        `The slope is (${a + 3 * d} − ${a})/(4 − 1) = ${3 * d}/3 = ${d} — this is the common difference, because the term grows by exactly ${d} at each step, so the points lie on a straight line. Also a${big} = ${a} + ${big - 1}×${d} = ${term}.`);
    },
    // table padho: cumulative sums -> terms
    (r) => {
      const a = ri(r, 3, 10), d = ri(r, 2, 7);
      const S = (n: number) => (n / 2) * (2 * a + (n - 1) * d);
      const k = ri(r, 6, 10);
      const ak = a + (k - 1) * d;
      return mk("ch05-sum", "table-graph", `a${k} = ${ak}, d = ${d}`,
        `किसी AP के आंशिक योगों की तालिका है — S${k - 1} = ${S(k - 1)}, S${k} = ${S(k)}, S${k + 1} = ${S(k + 1)}। तालिका से ${k}वाँ और ${k + 1}वाँ पद निकालिए और सार्व अंतर भी। पद योगों से कैसे निकलता है, नियम लिखिए।`,
        `A table of partial sums of an AP gives S${k - 1} = ${S(k - 1)}, S${k} = ${S(k)}, S${k + 1} = ${S(k + 1)}. From the table, find the ${k}th and ${k + 1}th terms and the common difference. Write the rule for getting a term from the sums.`,
        `नियम: aₙ = Sₙ − Sₙ₋₁। इसलिए a${k} = ${S(k)} − ${S(k - 1)} = ${ak} और a${k + 1} = ${S(k + 1)} − ${S(k)} = ${ak + d}। सार्व अंतर d = ${ak + d} − ${ak} = ${d}।`,
        `Rule: aₙ = Sₙ − Sₙ₋₁. Hence a${k} = ${S(k)} − ${S(k - 1)} = ${ak} and a${k + 1} = ${S(k + 1)} − ${S(k)} = ${ak + d}. The common difference is d = ${ak + d} − ${ak} = ${d}.`);
    },
    // statement sahi-galat: equal terms at two places => d=0
    (r) => {
      const a = ri(r, 5, 15), p = ri(r, 3, 7), q = p + ri(r, 3, 8);
      return mk("ch05-nth", "statement", `सही — d = 0, हर पद ${a}`,
        `कथन जाँचिए — "यदि किसी AP का ${p}वाँ और ${q}वाँ पद दोनों ${a} के बराबर हैं, तो AP के सभी पद ${a} हैं।" तर्क के साथ सही या गलत बताइए।`,
        `Test the statement: "If the ${p}th and ${q}th terms of an AP are both equal to ${a}, then every term of the AP is ${a}." Decide with reasoning whether it is true or false.`,
        `a${q} − a${p} = (${q} − ${p})d होता है। दोनों पद ${a} हैं, इसलिए (${q - p})d = 0 ⇒ d = 0। सार्व अंतर शून्य हो तो हर पद पहले पद के बराबर रहता है — सभी पद ${a}। कथन सही है।`,
        `a${q} − a${p} = (${q} − ${p})d. Both terms equal ${a}, so (${q - p})d = 0 and d = 0. With zero common difference every term equals the first term — all terms are ${a}. The statement is true.`);
    },
    // reverse: last term, d, sum -> n and first term
    (r) => {
      const a = ri(r, 3, 10), d = ri(r, 2, 6), n = ri(r, 9, 16);
      const last = a + (n - 1) * d, S = (n * (a + last)) / 2;
      return mk("ch05-sum", "reverse", `n = ${n}, पहला पद ${a}`,
        `एक AP का अंतिम पद ${last}, सार्व अंतर ${d} और सभी पदों का योग ${S} है। पदों की संख्या और पहला पद निकालिए। (संकेत: AP को उल्टा चलाकर सोचिए।)`,
        `An AP has last term ${last}, common difference ${d}, and sum of all terms ${S}. Find the number of terms and the first term. (Hint: think of running the AP backwards.)`,
        `उल्टी AP का पहला पद ${last} और अंतर −${d} है। योग: S = n/2[2×${last} + (n − 1)(−${d})] = ${S} हल करने पर n = ${n}। पहला पद = ${last} − ${n - 1}×${d} = ${a}।`,
        `The reversed AP has first term ${last} and difference −${d}. The sum equation S = n/2[2×${last} + (n − 1)(−${d})] = ${S} gives n = ${n}. The first term is ${last} − ${n - 1}×${d} = ${a}.`);
    },
    // galti-pakdo: arithmetic means, intervals count
    (r) => {
      const a = ri(r, 4, 12), d = ri(r, 3, 7), m = ri(r, 3, 6);
      const b = a + (m + 1) * d;
      const means = Array.from({ length: m }, (_, i) => a + (i + 1) * d);
      const [nHi, nEn] = pick(r, NAMES);
      return mk("ch05-nth", "mistake", `माध्य ${means.join(", ")}`,
        `${a} और ${b} के बीच ${m} समांतर माध्य (arithmetic means) डालने हैं। ${nHi} ने अंतर (${b} − ${a})/${m} = ${fmt((b - a) / m)} लिया। गलती कहाँ है? सही माध्य निकालिए।`,
        `${m} arithmetic means are to be inserted between ${a} and ${b}. ${nEn} took the difference as (${b} − ${a})/${m} = ${fmt((b - a) / m)}. Where is the mistake? Find the correct means.`,
        `${m} माध्य डालने से कुल ${m + 2} पद और ${m + 1} अंतराल बनते हैं, ${m} नहीं। सही d = (${b} − ${a})/${m + 1} = ${d}। माध्य: ${means.join(", ")}। जाँच: अंतिम माध्य ${means[m - 1]} + ${d} = ${b} ✓।`,
        `Inserting ${m} means creates ${m + 2} terms and ${m + 1} gaps, not ${m}. The correct difference is d = (${b} − ${a})/${m + 1} = ${d}. The means are ${means.join(", ")}. Check: last mean ${means[m - 1]} + ${d} = ${b}. ✓`);
    },
    // pattern: sum of AP with d=... first n multiples
    (r) => {
      const k = ri(r, 3, 9), n = ri(r, 12, 25);
      const S = (k * n * (n + 1)) / 2;
      return mk("ch05-sum", "pattern", String(S),
        `${k} के पहले ${n} गुणजों (${k}, ${2 * k}, ${3 * k}, …) का योग निकालिए। यह योग 1 + 2 + … + ${n} से कैसे जुड़ा है, पैटर्न समझाइए।`,
        `Find the sum of the first ${n} multiples of ${k} (${k}, ${2 * k}, ${3 * k}, …). Explain the pattern connecting this sum with 1 + 2 + … + ${n}.`,
        `हर पद से ${k} उभयनिष्ठ: योग = ${k}(1 + 2 + … + ${n}) = ${k} × ${n}×${n + 1}/2 = ${S}। AP सूत्र से भी: a = ${k}, d = ${k}, S = ${n}/2[${2 * k} + ${n - 1}×${k}] = ${S} ✓।`,
        `Factoring out ${k} from every term: the sum is ${k}(1 + 2 + … + ${n}) = ${k} × ${n}×${n + 1}/2 = ${S}. By the AP formula too, with a = ${k}, d = ${k}: S = ${n}/2[${2 * k} + ${n - 1}×${k}] = ${S}. ✓`);
    },
    // asli/do-concept: production target, months to reach total
    (r) => {
      const a = pick(r, [200, 300, 400, 500]), d = pick(r, [50, 100, 150]);
      const n = ri(r, 10, 16);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      const monthly = a + (n - 1) * d;
      return mk("ch05-word", "two-concept", `${n} महीने, उस महीने ${monthly} इकाई`,
        `एक कारखाना पहले महीने ${a} इकाई बनाता है और हर महीने उत्पादन ${d} इकाई बढ़ाता है। कुल उत्पादन ${S} इकाई कितने महीनों में पूरा होगा? उस महीने का उत्पादन भी निकालिए।`,
        `A factory produces ${a} units in the first month and increases production by ${d} units every month. In how many months will the total production reach ${S} units? Also find that month's production.`,
        `Sₙ = n/2[2×${a} + (n − 1)×${d}] = ${S} हल करने पर n = ${n} (ऋणात्मक हल अस्वीकार्य)। ${n}वें महीने का उत्पादन = ${a} + ${n - 1}×${d} = ${monthly} इकाई।`,
        `Solving Sₙ = n/2[2×${a} + (n − 1)×${d}] = ${S} gives n = ${n} (the negative solution is rejected). Production in the ${n}th month is ${a} + ${n - 1}×${d} = ${monthly} units.`);
    },
  ],
};
