// Thinking-angle templates (set G): chapters ch01–ch05, 60 per chapter.
// Angles rotate: direct, reverse, mistake, pattern, real-life, why-proof,
// two-concept, estimate, table-graph, statement (6 of each per chapter).
// Every answer is computed in code from the numbers printed in the question.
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
const lcm2 = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);
const frac = (a: number, b: number) => {
  const g = gcd(a, b) || 1; let x = a / g, y = b / g;
  if (y < 0) { x = -x; y = -y; }
  return y === 1 ? String(x) : `${x}/${y}`;
};
/** Round to 2 decimals and print without trailing zeros. */
const fmt = (x: number) => {
  const y = Math.round(x * 100) / 100;
  return Object.is(y, -0) ? "0" : String(y);
};
const mk = (topicId: string, direction: string, answer: string, textHi: string, textEn: string,
  solutionHi: string, solutionEn: string): Draft =>
  ({ topicId, textHi, textEn, answer, solutionHi, solutionEn, direction });
const NAMES: readonly (readonly [string, string])[] = [
  ["रमेश", "Ramesh"], ["सुनीता", "Sunita"], ["अमित", "Amit"], ["पूजा", "Pooja"],
  ["विकास", "Vikas"], ["नेहा", "Neha"], ["सुरेश", "Suresh"], ["काजल", "Kajal"],
  ["रोहित", "Rohit"], ["अंजली", "Anjali"], ["मोहन", "Mohan"], ["गीता", "Geeta"],
];
const nm = (r: () => number) => pick(r, NAMES);
/** Signed tail like "+ 5" / "− 5" (never "+ -5"). */
const sgn = (x: number) => (x < 0 ? `− ${-x}` : `+ ${x}`);
/** ax² + bx + c with clean signs; coefficients assumed non-zero unless noted. */
const poly2 = (a: number, b: number, c: number) => {
  const head = a === 1 ? "x²" : a === -1 ? "−x²" : `${a}x²`;
  const mid = b === 0 ? "" : ` ${b < 0 ? "−" : "+"} ${Math.abs(b) === 1 ? "x" : `${Math.abs(b)}x`}`;
  const tail = c === 0 ? "" : ` ${c < 0 ? "−" : "+"} ${Math.abs(c)}`;
  return head + mid + tail;
};
/** ax + b with clean signs. */
const lin = (a: number, b: number) => {
  const head = a === 1 ? "x" : a === -1 ? "−x" : `${a}x`;
  return b === 0 ? head : `${head} ${b < 0 ? "−" : "+"} ${Math.abs(b)}`;
};
/** ax + by = c with clean signs and unit coefficients. */
const eq2 = (a: number, b: number, c: number) => {
  const tx = a === 1 ? "x" : a === -1 ? "−x" : `${a}x`;
  const ty = Math.abs(b) === 1 ? "y" : `${Math.abs(b)}y`;
  return `${tx} ${b < 0 ? "−" : "+"} ${ty} = ${c}`;
};
/** Coprime pairs (x, y), x < y. */
const COP: readonly (readonly [number, number])[] = [
  [2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7], [4, 7], [5, 6],
  [5, 7], [5, 8], [7, 8], [3, 8], [5, 9], [7, 9], [8, 9], [4, 9], [7, 10],
  [9, 10], [5, 11], [7, 11], [9, 11], [11, 12], [8, 11], [9, 13], [11, 13],
];
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];

export const THINKING_EXTRA_G: Record<string, Template[]> = {
  // ================= ch01 Real Numbers =================
  ch01: [
    // ---- direct ----
    (r) => {
      const a = ri(r, 2, 6), b = ri(r, 1, 5), c = ri(r, 1, 4);
      const n = 2 ** a * 3 ** b * 5 ** c;
      return mk("ch01-fta", "direct", `कुल ${a + b + c}, अलग-अलग 3`,
        `संख्या ${n} का अभाज्य गुणनखंडन 2^${a} × 3^${b} × 5^${c} है। बताइए कि इसमें अभाज्य गुणनखंड कुल कितने हैं (दोहराव सहित) और अलग-अलग अभाज्य संख्याएँ कितनी हैं।`,
        `The prime factorisation of ${n} is 2^${a} × 3^${b} × 5^${c}. State how many prime factors it has in total (counting repeats) and how many distinct primes appear.`,
        `घातों का योग कुल गुणनखंड देता है: ${a} + ${b} + ${c} = ${a + b + c}। अलग-अलग अभाज्य संख्याएँ 2, 3 और 5 हैं, यानी कुल 3।`,
        `The sum of the exponents counts all prime factors: ${a} + ${b} + ${c} = ${a + b + c}. The distinct primes are 2, 3 and 5, so there are 3 of them.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 28);
      const A = h * x, B = h * y, L = h * x * y;
      return mk("ch01-hcf-lcm", "direct", `HCF = ${h}, LCM = ${L}`,
        `दो संख्याएँ ${A} और ${B} हैं। अभाज्य गुणनखंडन की सोच से दोनों का HCF और LCM निकालिए, और जाँचिए कि HCF × LCM दोनों संख्याओं के गुणनफल के बराबर है या नहीं।`,
        `Two numbers are ${A} and ${B}. Using prime factorisation thinking, find their HCF and LCM, and check whether HCF × LCM equals the product of the two numbers.`,
        `${A} = ${h} × ${x} और ${B} = ${h} × ${y}, जहाँ ${x} और ${y} सह-अभाज्य हैं। HCF = ${h}, LCM = ${h} × ${x} × ${y} = ${L}। जाँच: ${h} × ${L} = ${h * L} = ${A} × ${B}।`,
        `${A} = ${h} × ${x} and ${B} = ${h} × ${y}, where ${x} and ${y} are coprime. HCF = ${h} and LCM = ${h} × ${x} × ${y} = ${L}. Check: ${h} × ${L} = ${h * L} = ${A} × ${B}.`);
    },
    (r) => {
      const n = ri(r, 14, 60);
      let e = 0; for (let p = 2; p <= n; p *= 2) e += Math.floor(n / p);
      return mk("ch01-fta", "direct", `घात ${e}`,
        `${n}! (1 से ${n} तक की सभी संख्याओं का गुणनफल) के अभाज्य गुणनखंडन में अभाज्य संख्या 2 की घात कितनी होगी? हर चरण में भागफल लिखकर निकालिए।`,
        `In the prime factorisation of ${n}! (the product of all numbers from 1 to ${n}), what is the exponent of the prime 2? Compute it writing each quotient step.`,
        `घात = ⌊${n}/2⌋ + ⌊${n}/4⌋ + ⌊${n}/8⌋ + … = ${e}। हर पद उन संख्याओं को गिनता है जो 2, 4, 8… से विभाज्य हैं, इसलिए कुल घात ${e} है।`,
        `The exponent is ⌊${n}/2⌋ + ⌊${n}/4⌋ + ⌊${n}/8⌋ + … = ${e}. Each term counts the numbers divisible by 2, 4, 8 and so on, so the total exponent is ${e}.`);
    },
    (r) => {
      const k = ri(r, 4, 25); const m = k * k + ri(r, 1, 2 * k);
      return mk("ch01-irrational", "direct", `अपरिमेय; ${k} और ${k + 1} के बीच`,
        `√${m} परिमेय है या अपरिमेय? कारण दीजिए और बताइए कि यह किन दो क्रमागत पूर्णांकों के बीच स्थित है।`,
        `Is √${m} rational or irrational? Give a reason and state between which two consecutive integers it lies.`,
        `${k}² = ${k * k} < ${m} < ${(k + 1) * (k + 1)} = ${k + 1}², इसलिए ${m} पूर्ण वर्ग नहीं है और √${m} अपरिमेय है। यह ${k} और ${k + 1} के बीच है।`,
        `${k}² = ${k * k} < ${m} < ${(k + 1) * (k + 1)} = ${k + 1}², so ${m} is not a perfect square and √${m} is irrational. It lies between ${k} and ${k + 1}.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 2, 9);
      const A = 2 * a, B = 3 * b, C = 5 * c, L = lcm2(lcm2(A, B), C);
      return mk("ch01-hcf-lcm", "direct", `LCM = ${L}`,
        `तीन संख्याओं ${A}, ${B} और ${C} का LCM निकालिए। तरीका ऐसा लिखिए कि हर अभाज्य संख्या की सबसे बड़ी घात साफ़ दिखे।`,
        `Find the LCM of the three numbers ${A}, ${B} and ${C}. Write the method so that the highest power of every prime is clearly visible.`,
        `LCM के लिए हर अभाज्य की सबसे बड़ी घात ली जाती है। ${A}, ${B}, ${C} की घातें मिलाकर LCM = ${L} मिलता है, और यह तीनों से विभाज्य सबसे छोटी धनात्मक संख्या है।`,
        `For the LCM we take the highest power of every prime. Combining the powers in ${A}, ${B} and ${C} gives LCM = ${L}, the smallest positive number divisible by all three.`);
    },
    (r) => {
      const a = pick(r, [1, 3, 5]), b = pick(r, [0, 2, 4]), c = pick(r, [1, 3]);
      const n = 2 ** a * 3 ** b * 7 ** c, mult = 2 * 7;
      return mk("ch01-fta", "direct", `${mult} से गुणा; नया वर्ग ${n * mult}`,
        `संख्या ${n} = 2^${a} × 3^${b} × 7^${c} को सबसे छोटी किस धनात्मक संख्या से गुणा करें कि गुणनफल पूर्ण वर्ग बन जाए? वह पूर्ण वर्ग भी लिखिए।`,
        `By what smallest positive number should ${n} = 2^${a} × 3^${b} × 7^${c} be multiplied so that the product becomes a perfect square? Also write that perfect square.`,
        `पूर्ण वर्ग में हर घात सम होती है। 2 और 7 की घातें विषम हैं, इसलिए ${mult} से गुणा करना होगा। नया गुणनफल ${n} × ${mult} = ${n * mult} = ${Math.sqrt(n * mult)}² है।`,
        `In a perfect square every exponent is even. The exponents of 2 and 7 are odd, so we must multiply by ${mult}. The product is ${n} × ${mult} = ${n * mult} = ${Math.sqrt(n * mult)}².`);
    },
    // ---- reverse ----
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 24);
      const A = h * x, B = h * y, L = h * x * y;
      return mk("ch01-hcf-lcm", "reverse", `दूसरी संख्या ${B}`,
        `दो संख्याओं का HCF ${h} और LCM ${L} है। एक संख्या ${A} है। दूसरी संख्या निकालिए और बताइए कि आपने कौन-सा संबंध उल्टा चलाया।`,
        `The HCF of two numbers is ${h} and their LCM is ${L}. One number is ${A}. Find the other number and state which relation you used in reverse.`,
        `HCF × LCM = दोनों संख्याओं का गुणनफल, इसलिए दूसरी संख्या = (${h} × ${L}) ÷ ${A} = ${B}। यही संबंध उल्टा चलाया गया है।`,
        `HCF × LCM equals the product of the two numbers, so the other number is (${h} × ${L}) ÷ ${A} = ${B}. This is the relation used in reverse.`);
    },
    (r) => {
      const a = ri(r, 1, 5), b = ri(r, 1, 4), c = ri(r, 1, 3);
      const n = 2 ** a * 3 ** b * 11 ** c, div = (a + 1) * (b + 1) * (c + 1);
      return mk("ch01-fta", "reverse", `संख्या ${n}, भाजक ${div}`,
        `किसी संख्या के अभाज्य गुणनखंडन में 2 की घात ${a}, 3 की घात ${b} और 11 की घात ${c} है, और कोई अन्य अभाज्य नहीं है। वह संख्या बनाइए और उसके कुल भाजकों (1 और स्वयं सहित) की संख्या निकालिए।`,
        `In the prime factorisation of a number, the exponent of 2 is ${a}, of 3 is ${b} and of 11 is ${c}, with no other primes. Build the number and find its total number of divisors (including 1 and itself).`,
        `संख्या = 2^${a} × 3^${b} × 11^${c} = ${n}। भाजकों की संख्या = (${a}+1)(${b}+1)(${c}+1) = ${div}, क्योंकि हर अभाज्य की घात 0 से उसकी घात तक चुनी जा सकती है।`,
        `The number is 2^${a} × 3^${b} × 11^${c} = ${n}. The number of divisors is (${a}+1)(${b}+1)(${c}+1) = ${div}, since each prime's exponent can be chosen from 0 up to its power.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 4, 30);
      return mk("ch01-hcf-lcm", "reverse", `${h * x} और ${h * y}; योग ${h * (x + y)}`,
        `दो संख्याओं का HCF ${h} है। HCF से भाग देने पर भागफल ${x} और ${y} मिलते हैं। दोनों संख्याएँ और उनका योग निकालिए। भागफल सह-अभाज्य क्यों होने चाहिए, यह भी लिखिए।`,
        `The HCF of two numbers is ${h}. Dividing by the HCF gives quotients ${x} and ${y}. Find the two numbers and their sum. Also write why the quotients must be coprime.`,
        `संख्याएँ ${h} × ${x} = ${h * x} और ${h} × ${y} = ${h * y} हैं; योग ${h * (x + y)} है। यदि भागफलों का कोई उभयनिष्ठ गुणनखंड होता, तो वह HCF में शामिल हो जाता, इसलिए भागफल सह-अभाज्य होते हैं।`,
        `The numbers are ${h} × ${x} = ${h * x} and ${h} × ${y} = ${h * y}; their sum is ${h * (x + y)}. If the quotients shared a factor it would belong to the HCF, so the quotients are coprime.`);
    },
    (r) => {
      const p = pick(r, [3, 5, 7, 11]); const a = ri(r, 2, 5), b = ri(r, 2, 6);
      const n = p ** a * 2 ** b;
      return mk("ch01-fta", "reverse", `2 की घात ${b}`,
        `संख्या ${n} के गुणनखंडन में ${p} की घात ${a} है और बाकी हिस्सा केवल 2 की घात है। ${n} को ${p}^${a} से भाग देकर 2 की घात निकालिए, बिना पूरी संख्या का गुणनखंडन किए।`,
        `In the factorisation of ${n}, the exponent of ${p} is ${a} and the remaining part is a power of 2 only. Divide ${n} by ${p}^${a} to find the exponent of 2, without factorising the whole number.`,
        `${p}^${a} = ${p ** a} और ${n} ÷ ${p ** a} = ${2 ** b} = 2^${b}। अतः 2 की घात ${b} है।`,
        `${p}^${a} = ${p ** a} and ${n} ÷ ${p ** a} = ${2 ** b} = 2^${b}. Hence the exponent of 2 is ${b}.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 26); const L = h * x * y;
      return mk("ch01-hcf-lcm", "reverse", `${h * x} और ${h * y}`,
        `दो संख्याओं का अनुपात ${x}:${y} है, उनका HCF ${h} और LCM ${L} है। दोनों संख्याएँ निकालिए और दिखाइए कि दिया गया LCM आपकी संख्याओं से मेल खाता है।`,
        `Two numbers are in the ratio ${x}:${y}, their HCF is ${h} and their LCM is ${L}. Find the two numbers and show that the given LCM matches your numbers.`,
        `अनुपात के भाग सह-अभाज्य हैं, इसलिए संख्याएँ ${h}×${x} = ${h * x} और ${h}×${y} = ${h * y} हैं। इनका LCM = ${h}×${x}×${y} = ${L}, जो दिया गया है।`,
        `The ratio parts are coprime, so the numbers are ${h}×${x} = ${h * x} and ${h}×${y} = ${h * y}. Their LCM is ${h}×${x}×${y} = ${L}, as given.`);
    },
    (r) => {
      const k = ri(r, 6, 40); const m = k * k + ri(r, 1, 2 * k);
      return mk("ch01-irrational", "reverse", `n = ${k}`,
        `एक पूर्णांक n के लिए n² < ${m} < (n+1)² है। n निकालिए और इससे √${m} के बारे में दो बातें लिखिए — वह किसके बीच है और परिमेय है या अपरिमेय।`,
        `For an integer n, n² < ${m} < (n+1)². Find n and from it write two facts about √${m} — between what it lies, and whether it is rational or irrational.`,
        `${k}² = ${k * k} < ${m} < ${(k + 1) * (k + 1)} = ${k + 1}², इसलिए n = ${k}। अतः ${k} < √${m} < ${k + 1} और ${m} पूर्ण वर्ग न होने से √${m} अपरिमेय है।`,
        `${k}² = ${k * k} < ${m} < ${(k + 1) * (k + 1)} = ${k + 1}², so n = ${k}. Hence ${k} < √${m} < ${k + 1}, and since ${m} is not a perfect square, √${m} is irrational.`);
    },
    // ---- mistake ----
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 20);
      const A = h * x, B = h * y; const [nh, ne] = nm(r);
      return mk("ch01-hcf-lcm", "mistake", `HCF = ${h}, LCM = ${h * x * y}`,
        `${nh} ने ${A} और ${B} का HCF ${A * B} लिख दिया, क्योंकि "HCF मतलब गुणा"। गलती पकड़िए और सही HCF व LCM दोनों निकालिए।`,
        `${ne} wrote the HCF of ${A} and ${B} as ${A * B}, saying "HCF means multiply". Spot the mistake and find the correct HCF and LCM.`,
        `HCF सबसे बड़ा उभयनिष्ठ भाजक है, जो छोटी संख्या ${A} से बड़ा हो ही नहीं सकता। ${A} = ${h}×${x}, ${B} = ${h}×${y} से HCF = ${h} और LCM = ${h * x * y} है।`,
        `The HCF is the greatest common divisor and can never exceed the smaller number ${A}. From ${A} = ${h}×${x} and ${B} = ${h}×${y}, HCF = ${h} and LCM = ${h * x * y}.`);
    },
    (r) => {
      const p = pick(r, [2, 3, 5, 7, 11, 13]); const approx = fmt(Math.sqrt(p));
      const [nh, ne] = nm(r);
      return mk("ch01-irrational", "mistake", `√${p} अपरिमेय है`,
        `${nh} कहता है: "√${p} ≈ ${approx} है और यह दशमलव ख़त्म हो जाता है, इसलिए √${p} परिमेय है।" इस तर्क की गलती समझाइए और सही निष्कर्ष लिखिए।`,
        `${ne} says: "√${p} ≈ ${approx} and this decimal terminates, so √${p} is rational." Explain the flaw in this argument and write the correct conclusion.`,
        `${approx} केवल सन्निकट मान है, बराबर नहीं — ${approx}² ठीक ${p} नहीं होता। ${p} अभाज्य है, पूर्ण वर्ग नहीं, इसलिए √${p} अपरिमेय है और उसका दशमलव न ख़त्म होता है, न दोहराता है।`,
        `${approx} is only an approximation, not equal — ${approx}² is not exactly ${p}. Since ${p} is prime, not a perfect square, √${p} is irrational and its decimal neither terminates nor repeats.`);
    },
    (r) => {
      const a = ri(r, 1, 4), b = ri(r, 1, 3);
      const n = 2 ** a * 9 * 5 ** b; const [nh, ne] = nm(r);
      return mk("ch01-fta", "mistake", `${n} = 2^${a} × 3² × 5^${b}`,
        `${nh} ने ${n} का गुणनखंडन 2^${a} × 9 × 5^${b} लिखकर कहा कि काम पूरा हो गया। इसमें क्या अधूरा है? सही अभाज्य गुणनखंडन लिखिए।`,
        `${ne} factorised ${n} as 2^${a} × 9 × 5^${b} and said the work was complete. What is incomplete? Write the correct prime factorisation.`,
        `9 अभाज्य नहीं है; 9 = 3²। इसलिए सही अभाज्य गुणनखंडन ${n} = 2^${a} × 3² × 5^${b} है, जिसमें हर गुणनखंड अभाज्य है।`,
        `9 is not prime; 9 = 3². So the correct prime factorisation is ${n} = 2^${a} × 3² × 5^${b}, where every factor is prime.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 4, 22);
      const A = h * x, B = h * y, L = h * x * y; const [nh, ne] = nm(r);
      return mk("ch01-hcf-lcm", "mistake", `LCM = ${L}`,
        `${nh} ने ${A} और ${B} का LCM ${h} लिखा, जो दोनों संख्याओं से छोटा है। यह असंभव क्यों है? सही LCM निकालिए।`,
        `${ne} wrote the LCM of ${A} and ${B} as ${h}, which is smaller than both numbers. Why is that impossible? Find the correct LCM.`,
        `LCM दोनों संख्याओं का गुणज होता है, इसलिए वह बड़ी संख्या ${B} से छोटा नहीं हो सकता; ${h} असल में HCF है। सही LCM = ${h} × ${x} × ${y} = ${L} है।`,
        `The LCM is a multiple of both numbers, so it cannot be smaller than the larger number ${B}; ${h} is actually the HCF. The correct LCM is ${h} × ${x} × ${y} = ${L}.`);
    },
    (r) => {
      const n = ri(r, 26, 90);
      let e5 = 0; for (let p = 5; p <= n; p *= 5) e5 += Math.floor(n / p);
      const wrong = Math.floor(n / 10); const [nh, ne] = nm(r);
      return mk("ch01-fta", "mistake", `${e5} शून्य`,
        `${nh} ने ${n}! के अंत के शून्यों की संख्या केवल 10 के गुणज गिनकर ${wrong} लिखी। गलती समझाइए और सही संख्या निकालिए।`,
        `${ne} counted the trailing zeros of ${n}! as ${wrong} by counting only multiples of 10. Explain the mistake and find the correct count.`,
        `शून्य 2×5 के जोड़ों से बनता है और 2 प्रचुर हैं, इसलिए 5 की घात गिननी है: ⌊${n}/5⌋ + ⌊${n}/25⌋ + … = ${e5}। 15, 25 जैसी संख्याएँ भी 5 देती हैं, सिर्फ़ 10 के गुणज नहीं।`,
        `Each zero needs a pair 2×5 and 2s are plentiful, so count the exponent of 5: ⌊${n}/5⌋ + ⌊${n}/25⌋ + … = ${e5}. Numbers like 15 and 25 also supply 5s, not only multiples of 10.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 18);
      const A = h * x, B = h * y; const [nh, ne] = nm(r);
      return mk("ch01-hcf-lcm", "mistake", `HCF = ${h}`,
        `${nh} का दावा है कि ${A} और ${B} का HCF ${B} है, क्योंकि ${B} बड़ी संख्या है। दावा गलत क्यों है, यह भाजक की परिभाषा से दिखाइए और सही HCF निकालिए।`,
        `${ne} claims the HCF of ${A} and ${B} is ${B} because ${B} is the bigger number. Show from the definition of a divisor why this is wrong, and find the correct HCF.`,
        `HCF को ${A} को भी भाग देना चाहिए, पर ${B} > ${A} होने से ${B}, ${A} को भाग नहीं दे सकता। ${A} = ${h}×${x} और ${B} = ${h}×${y} (${x}, ${y} सह-अभाज्य) से HCF = ${h} है।`,
        `The HCF must also divide ${A}, but ${B} > ${A} cannot divide ${A}. From ${A} = ${h}×${x} and ${B} = ${h}×${y} with ${x}, ${y} coprime, the HCF is ${h}.`);
    },
    // ---- pattern ----
    (r) => {
      const p = pick(r, [2, 3, 5, 7]); const k = ri(r, 5, 9);
      return mk("ch01-fta", "pattern", `${p}^${k} = ${p ** k}, घात ${k}`,
        `पैटर्न देखिए: ${p}^1 = ${p}, ${p}^2 = ${p * p}, ${p}^3 = ${p ** 3}, ${p}^4 = ${p ** 4}। हर चरण में क्या बदलता है, यह लिखकर ${p}^${k} का मान और उसके गुणनखंडन में ${p} की घात बताइए।`,
        `Look at the pattern: ${p}^1 = ${p}, ${p}^2 = ${p * p}, ${p}^3 = ${p ** 3}, ${p}^4 = ${p ** 4}. Write what changes at each step, then give ${p}^${k} and the exponent of ${p} in its factorisation.`,
        `हर चरण में एक और ${p} से गुणा होता है, इसलिए घात एक-एक बढ़ती है। ${p}^${k} = ${p ** k} और इसमें ${p} की घात ठीक ${k} है, कोई अन्य अभाज्य नहीं।`,
        `Each step multiplies by one more ${p}, so the exponent grows by one. ${p}^${k} = ${p ** k} and the exponent of ${p} in it is exactly ${k}, with no other prime.`);
    },
    (r) => {
      const n = ri(r, 40, 400);
      return mk("ch01-hcf-lcm", "pattern", `HCF = 1, LCM = ${n * (n + 1)}`,
        `पैटर्न जाँचिए: HCF(8, 9) = 1, HCF(14, 15) = 1, HCF(20, 21) = 1। इस पैटर्न से HCF(${n}, ${n + 1}) और LCM(${n}, ${n + 1}) निकालिए और कारण दीजिए।`,
        `Check the pattern: HCF(8, 9) = 1, HCF(14, 15) = 1, HCF(20, 21) = 1. Using it, find HCF(${n}, ${n + 1}) and LCM(${n}, ${n + 1}) with a reason.`,
        `क्रमागत संख्याओं का कोई उभयनिष्ठ भाजक उनके अंतर 1 को भी भाग देगा, इसलिए HCF(${n}, ${n + 1}) = 1। तब LCM = गुणनफल = ${n} × ${n + 1} = ${n * (n + 1)}।`,
        `Any common divisor of consecutive numbers divides their difference 1, so HCF(${n}, ${n + 1}) = 1. Then the LCM is the product ${n} × ${n + 1} = ${n * (n + 1)}.`);
    },
    (r) => {
      const p = pick(r, [2, 3, 5, 11]); const a = ri(r, 6, 12);
      return mk("ch01-fta", "pattern", `${a + 1} भाजक`,
        `तालिका का पैटर्न पढ़िए: ${p}^1 के भाजक 2, ${p}^2 के भाजक 3, ${p}^3 के भाजक 4 हैं। पैटर्न से ${p}^${a} के भाजकों की संख्या बताइए और वे भाजक किस रूप के होंगे, यह भी लिखिए।`,
        `Read the pattern: ${p}^1 has 2 divisors, ${p}^2 has 3 divisors, ${p}^3 has 4 divisors. Using the pattern, state the number of divisors of ${p}^${a} and the form those divisors take.`,
        `भाजक 1, ${p}, ${p}², …, ${p}^${a} हैं — घात 0 से ${a} तक कुल ${a + 1} चुनाव। अतः ${p}^${a} के भाजक ${a + 1} हैं।`,
        `The divisors are 1, ${p}, ${p}², …, ${p}^${a} — exponents from 0 to ${a}, giving ${a + 1} choices. So ${p}^${a} has ${a + 1} divisors.`);
    },
    (r) => {
      const k = pick(r, [6, 7, 8, 9, 10]);
      let L = 1; for (let i = 2; i <= k; i++) L = lcm2(L, i);
      return mk("ch01-hcf-lcm", "pattern", `LCM = ${L}`,
        `क्रम देखिए: LCM(1,2) = 2, LCM(1,2,3) = 6, LCM(1,…,4) = 12, LCM(1,…,5) = 60। इसी सोच से 1 से ${k} तक की सभी संख्याओं का LCM निकालिए और बताइए कि किस चरण में मान नहीं बढ़ता और क्यों।`,
        `Observe: LCM(1,2) = 2, LCM(1,2,3) = 6, LCM(1,…,4) = 12, LCM(1,…,5) = 60. With the same thinking, find the LCM of all numbers from 1 to ${k}, and state at which step the value does not increase and why.`,
        `हर अभाज्य की सबसे बड़ी घात रखने पर LCM(1,…,${k}) = ${L} मिलता है। जब नई संख्या पुराने LCM को पहले से भाग देती है (जैसे 6, 60 को), तो मान नहीं बढ़ता।`,
        `Keeping the highest power of each prime gives LCM(1,…,${k}) = ${L}. When the new number already divides the old LCM (as 6 divides 60), the value does not increase.`);
    },
    (r) => {
      const n = ri(r, 15, 80);
      return mk("ch01-irrational", "pattern", `अंतर ${2 * n + 1}`,
        `वर्गों का पैटर्न देखिए: 5² − 4² = 9, 6² − 5² = 11, 7² − 6² = 13। पैटर्न का सूत्र लिखकर (${n + 1})² − ${n}² निकालिए, और बताइए कि इससे √${n * n + 1} किसके ठीक ऊपर स्थित है।`,
        `Look at the pattern of squares: 5² − 4² = 9, 6² − 5² = 11, 7² − 6² = 13. Write the formula of the pattern, find (${n + 1})² − ${n}², and state just above which integer √${n * n + 1} lies.`,
        `(n+1)² − n² = 2n + 1 होता है, इसलिए (${n + 1})² − ${n}² = ${2 * n + 1}। चूँकि ${n}² < ${n * n + 1} < (${n + 1})², √${n * n + 1} ठीक ${n} के ऊपर है।`,
        `(n+1)² − n² = 2n + 1, so (${n + 1})² − ${n}² = ${2 * n + 1}. Since ${n}² < ${n * n + 1} < (${n + 1})², √${n * n + 1} lies just above ${n}.`);
    },
    (r) => {
      const n = pick(r, [30, 40, 50, 60, 70, 80, 90, 100]);
      let e5 = 0; for (let p = 5; p <= n; p *= 5) e5 += Math.floor(n / p);
      return mk("ch01-fta", "pattern", `${e5} शून्य`,
        `तालिका पढ़िए: 10! में अंत के शून्य 2, 20! में 4, 25! में 6 हैं। पैटर्न के पीछे का कारण लिखकर ${n}! के अंत के शून्यों की संख्या निकालिए।`,
        `Read the table: 10! has 2 trailing zeros, 20! has 4, and 25! has 6. Write the reason behind the pattern and find the trailing zeros of ${n}!.`,
        `शून्य 5 की घात के बराबर होते हैं, क्योंकि 2 पर्याप्त हैं। ${n}! में 5 की घात = ⌊${n}/5⌋ + ⌊${n}/25⌋ + … = ${e5}, इसलिए अंत में ${e5} शून्य हैं। 25 पर छलाँग इसलिए आती है कि 25 दो बार 5 देता है।`,
        `The zeros equal the exponent of 5, since 2s are plentiful. In ${n}! the exponent of 5 is ⌊${n}/5⌋ + ⌊${n}/25⌋ + … = ${e5}, so there are ${e5} trailing zeros. The jump at 25 happens because 25 supplies two 5s.`);
    },
    // ---- real-life ----
    (r) => {
      const [x, y] = pick(r, COP); const u = ri(r, 2, 9);
      const A = u * x, B = u * y, L = u * x * y, T = L * ri(r, 2, 5);
      return mk("ch01-hcf-lcm", "real-life", `${L} मिनट बाद; ${T / L} बार`,
        `दो घंटियाँ हर ${A} मिनट और हर ${B} मिनट पर बजती हैं और अभी साथ बजी हैं। कितने मिनट बाद वे फिर साथ बजेंगी? अगले ${T} मिनटों में वे साथ कितनी बार बजेंगी (अभी वाली बार छोड़कर)?`,
        `Two bells ring every ${A} minutes and every ${B} minutes and have just rung together. After how many minutes will they ring together again? In the next ${T} minutes, how many times will they ring together (not counting now)?`,
        `साथ बजने का अंतराल LCM(${A}, ${B}) = ${L} मिनट है। ${T} ÷ ${L} = ${T / L}, इसलिए अगले ${T} मिनटों में वे ${T / L} बार साथ बजेंगी।`,
        `The gap between joint rings is LCM(${A}, ${B}) = ${L} minutes. Since ${T} ÷ ${L} = ${T / L}, they ring together ${T / L} times in the next ${T} minutes.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 4, 30);
      const L = h * x, W = h * y;
      return mk("ch01-hcf-lcm", "real-life", `टाइल ${h} सेमी, कुल ${x * y} टाइलें`,
        `${L} सेमी × ${W} सेमी के फर्श पर बिना काटे सबसे बड़ी वर्गाकार टाइलें लगानी हैं। टाइल की भुजा और कुल टाइलों की संख्या निकालिए।`,
        `The largest square tiles, without cutting, are to cover a floor of ${L} cm × ${W} cm. Find the side of a tile and the total number of tiles.`,
        `टाइल की भुजा दोनों मापों का HCF है: HCF(${L}, ${W}) = ${h} सेमी। लंबाई में ${x} और चौड़ाई में ${y} टाइलें लगेंगी, कुल ${x} × ${y} = ${x * y} टाइलें।`,
        `The tile side is the HCF of the two measures: HCF(${L}, ${W}) = ${h} cm. There will be ${x} tiles along the length and ${y} along the width, ${x} × ${y} = ${x * y} tiles in all.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 25);
      const A = h * x, B = h * y;
      return mk("ch01-hcf-lcm", "real-life", `हर टुकड़ा ${h} मी, कुल ${x + y} टुकड़े`,
        `${A} मीटर और ${B} मीटर लंबी दो रस्सियों को बराबर लंबाई के सबसे लंबे टुकड़ों में काटना है, कुछ बचे नहीं। हर टुकड़े की लंबाई और कुल टुकड़ों की संख्या निकालिए।`,
        `Two ropes of ${A} m and ${B} m are to be cut into equal pieces of the greatest possible length with nothing left over. Find the length of each piece and the total number of pieces.`,
        `टुकड़े की लंबाई HCF(${A}, ${B}) = ${h} मीटर है। पहली रस्सी से ${x} और दूसरी से ${y} टुकड़े मिलेंगे, कुल ${x + y} टुकड़े।`,
        `The piece length is HCF(${A}, ${B}) = ${h} m. The first rope gives ${x} pieces and the second ${y} pieces, ${x + y} pieces in total.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 20);
      const A = h * x, B = h * y;
      return mk("ch01-hcf-lcm", "real-life", `${h} समूह; हर समूह में ${x} लड़के, ${y} लड़कियाँ`,
        `कक्षा में ${A} लड़के और ${B} लड़कियाँ हैं। ऐसे सबसे ज़्यादा समूह बनाने हैं कि हर समूह में लड़कों की संख्या बराबर हो, लड़कियों की संख्या भी बराबर हो, और कोई बचे नहीं। समूहों की संख्या और हर समूह की बनावट निकालिए।`,
        `A class has ${A} boys and ${B} girls. Form the maximum number of groups so that every group has the same number of boys and the same number of girls, with nobody left out. Find the number of groups and the make-up of each group.`,
        `समूहों की संख्या HCF(${A}, ${B}) = ${h} है। हर समूह में ${A}÷${h} = ${x} लड़के और ${B}÷${h} = ${y} लड़कियाँ होंगी।`,
        `The number of groups is HCF(${A}, ${B}) = ${h}. Each group has ${A}÷${h} = ${x} boys and ${B}÷${h} = ${y} girls.`);
    },
    (r) => {
      const [x, y] = pick(r, [[3, 4], [4, 5], [3, 5], [5, 6], [4, 7]] as const);
      const u = ri(r, 3, 8); const A = u * x, B = u * y, L = u * x * y;
      const hr = ri(r, 6, 11);
      return mk("ch01-hcf-lcm", "real-life", `${L} मिनट बाद, ${hr + Math.floor(L / 60)}:${String(L % 60).padStart(2, "0")} बजे`,
        `एक अड्डे से बसें हर ${A} मिनट और हर ${B} मिनट पर छूटती हैं। सुबह ${hr}:00 बजे दोनों साथ छूटीं। अगली बार दोनों साथ कब छूटेंगी — कितने मिनट बाद और किस समय?`,
        `Buses leave a stand every ${A} minutes and every ${B} minutes. At ${hr}:00 in the morning both left together. When will both leave together next — after how many minutes and at what time?`,
        `अंतराल LCM(${A}, ${B}) = ${L} मिनट है, यानी ${Math.floor(L / 60)} घंटा ${L % 60} मिनट। इसलिए अगली साथ वाली बस ${hr + Math.floor(L / 60)}:${String(L % 60).padStart(2, "0")} बजे छूटेगी।`,
        `The gap is LCM(${A}, ${B}) = ${L} minutes, i.e. ${Math.floor(L / 60)} hour(s) ${L % 60} minutes. So the next joint departure is at ${hr + Math.floor(L / 60)}:${String(L % 60).padStart(2, "0")}.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const u = ri(r, 2, 12);
      const A = u * x, B = u * y, L = u * x * y;
      return mk("ch01-hcf-lcm", "real-life", `${L} मिठाइयाँ; ${y} और ${x} पैकेट`,
        `मिठाइयाँ ${A}-${A} के पैकेटों में भी ठीक बँटनी चाहिए और ${B}-${B} के पैकेटों में भी, कुछ बचे नहीं। मिठाइयों की सबसे छोटी संख्या निकालिए और बताइए कि हर आकार के कितने पैकेट बनेंगे।`,
        `Sweets must pack exactly in packets of ${A} and also exactly in packets of ${B}, with none left over. Find the smallest number of sweets and how many packets of each size that makes.`,
        `संख्या दोनों का गुणज होगी, सबसे छोटी LCM(${A}, ${B}) = ${L} है। ${A} वाले पैकेट ${L}÷${A} = ${y} और ${B} वाले पैकेट ${L}÷${B} = ${x} बनेंगे।`,
        `The number must be a common multiple; the smallest is LCM(${A}, ${B}) = ${L}. That makes ${L}÷${A} = ${y} packets of ${A} and ${L}÷${B} = ${x} packets of ${B}.`);
    },
    // ---- why-proof ----
    (r) => {
      const p = pick(r, [2, 3, 5, 7, 11, 13, 17, 19]);
      return mk("ch01-irrational", "why-proof", `√${p} अपरिमेय है`,
        `√${p} को अपरिमेय सिद्ध करने का मुख्य चरण लिखिए: मान लीजिए √${p} = a/b है, जहाँ a, b सह-अभाज्य हैं। a² = ${p}b² से विरोधाभास तक के तर्क को क्रम से समझाइए।`,
        `Write the key step in proving √${p} irrational: suppose √${p} = a/b with a, b coprime. Explain in order the argument from a² = ${p}b² to the contradiction.`,
        `a² = ${p}b² से ${p}, a² को भाग देता है, और ${p} अभाज्य है इसलिए ${p}, a को भी भाग देता है। a = ${p}c रखने पर b² = ${p}c² मिलता है, जिससे ${p}, b को भी भाग देता है। यह a, b के सह-अभाज्य होने के विरुद्ध है, इसलिए √${p} अपरिमेय है।`,
        `From a² = ${p}b², ${p} divides a², and since ${p} is prime it divides a. Writing a = ${p}c gives b² = ${p}c², so ${p} divides b too. This contradicts a, b being coprime, hence √${p} is irrational.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 24);
      const A = h * x, B = h * y;
      return mk("ch01-hcf-lcm", "why-proof", `योग ${A + B}, अंतर ${B - A}, दोनों ${h} से विभाज्य`,
        `${A} और ${B} का HCF ${h} है। दिखाइए कि ${h} इनके योग और अंतर को भी भाग देता है, और सामान्य कारण लिखिए कि HCF योग-अंतर को क्यों भाग देता है।`,
        `The HCF of ${A} and ${B} is ${h}. Show that ${h} also divides their sum and difference, and write the general reason why an HCF divides the sum and difference.`,
        `योग ${A} + ${B} = ${A + B} = ${h} × ${x + y} और अंतर ${B} − ${A} = ${B - A} = ${h} × ${y - x}, दोनों ${h} के गुणज हैं। सामान्यतः यदि h, a और b दोनों को भाग दे, तो h, a+b और a−b को भी भाग देता है।`,
        `The sum ${A} + ${B} = ${A + B} = ${h} × ${x + y} and the difference ${B} − ${A} = ${B - A} = ${h} × ${y - x} are both multiples of ${h}. In general, if h divides both a and b, it divides a+b and a−b.`);
    },
    (r) => {
      const a1 = ri(r, 1, 4), a2 = ri(r, 1, 4), b1 = ri(r, 1, 3), b2 = ri(r, 1, 3);
      const A = 2 ** a1 * 3 ** b1, B = 2 ** a2 * 3 ** b2;
      const H = 2 ** Math.min(a1, a2) * 3 ** Math.min(b1, b2);
      const L = 2 ** Math.max(a1, a2) * 3 ** Math.max(b1, b2);
      return mk("ch01-hcf-lcm", "why-proof", `HCF = ${H}, LCM = ${L}`,
        `A = 2^${a1} × 3^${b1} = ${A} और B = 2^${a2} × 3^${b2} = ${B} हैं। घातों की छोटी-बड़ी चुनकर HCF और LCM निकालिए, और समझाइए कि HCF × LCM = A × B क्यों होता है।`,
        `A = 2^${a1} × 3^${b1} = ${A} and B = 2^${a2} × 3^${b2} = ${B}. Choose the smaller and larger exponents to find the HCF and LCM, and explain why HCF × LCM = A × B.`,
        `HCF में छोटी घातें: ${H}। LCM में बड़ी घातें: ${L}। हर अभाज्य के लिए छोटी + बड़ी घात = दोनों घातों का योग, इसलिए HCF × LCM की हर घात A × B की घात के बराबर है: ${H} × ${L} = ${A} × ${B} = ${A * B}।`,
        `The HCF takes smaller exponents: ${H}. The LCM takes larger exponents: ${L}. For each prime, smaller + larger = sum of the two exponents, so every exponent in HCF × LCM matches A × B: ${H} × ${L} = ${A} × ${B} = ${A * B}.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const k = ri(r, 2, 15);
      const A = x * k, B = y * k;
      return mk("ch01-hcf-lcm", "why-proof", `HCF(${x}, ${y}) = 1, LCM = ${x * y}`,
        `${A} और ${B} को उनके HCF ${k} से भाग देने पर ${x} और ${y} मिलते हैं। सिद्ध कीजिए कि ${x} और ${y} सह-अभाज्य हैं और उनका LCM निकालिए।`,
        `Dividing ${A} and ${B} by their HCF ${k} gives ${x} and ${y}. Prove that ${x} and ${y} are coprime and find their LCM.`,
        `यदि ${x} और ${y} का उभयनिष्ठ भाजक d > 1 होता, तो ${k}d भी ${A} और ${B} का उभयनिष्ठ भाजक होता, जो HCF ${k} से बड़ा है — असंभव। अतः HCF(${x}, ${y}) = 1 और LCM = ${x} × ${y} = ${x * y}।`,
        `If ${x} and ${y} had a common divisor d > 1, then ${k}d would divide both ${A} and ${B} and exceed the HCF ${k} — impossible. Hence HCF(${x}, ${y}) = 1 and LCM = ${x} × ${y} = ${x * y}.`);
    },
    (r) => {
      const a = ri(r, 2, 5), b = ri(r, 1, 4);
      const n = 2 ** a * 3 ** b;
      return mk("ch01-fta", "why-proof", `3 की घात ${b}`,
        `संख्या ${n} का एक गुणनखंडन 2^${a} × 3^? है, जहाँ ? छिपा है। अंकगणित के मूल प्रमेय (गुणनखंडन की अद्वितीयता) का उपयोग करके ? निकालिए और बताइए कि कोई दूसरा अभाज्य गुणनखंडन क्यों नहीं हो सकता।`,
        `One factorisation of ${n} is 2^${a} × 3^?, with ? hidden. Using the Fundamental Theorem of Arithmetic (uniqueness of factorisation), find ? and state why no different prime factorisation is possible.`,
        `${n} ÷ 2^${a} = ${n / 2 ** a} = 3^${b}, इसलिए ? = ${b}। मूल प्रमेय कहता है कि हर संख्या का अभाज्य गुणनखंडन क्रम छोड़कर एक ही होता है, इसलिए घातें बदल नहीं सकतीं।`,
        `${n} ÷ 2^${a} = ${n / 2 ** a} = 3^${b}, so ? = ${b}. The Fundamental Theorem says the prime factorisation of a number is unique apart from order, so the exponents cannot change.`);
    },
    (r) => {
      const p = pick(r, [2, 3, 5, 7, 11]); const q = ri(r, 2, 20);
      return mk("ch01-irrational", "why-proof", `${q} + √${p} अपरिमेय है`,
        `सिद्ध कीजिए कि ${q} + √${p} अपरिमेय है। तर्क इस प्रकार शुरू कीजिए: यदि ${q} + √${p} परिमेय होता, तो √${p} के बारे में क्या निकलता?`,
        `Prove that ${q} + √${p} is irrational. Start the argument this way: if ${q} + √${p} were rational, what would follow about √${p}?`,
        `यदि ${q} + √${p} = r परिमेय होता, तो √${p} = r − ${q} भी परिमेय होता, क्योंकि परिमेय संख्याओं का अंतर परिमेय है। पर √${p} अपरिमेय है, इसलिए ${q} + √${p} अपरिमेय है।`,
        `If ${q} + √${p} = r were rational, then √${p} = r − ${q} would be rational, since a difference of rationals is rational. But √${p} is irrational, so ${q} + √${p} is irrational.`);
    },
    // ---- two-concept ----
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 22);
      const A = h * x, B = h * y, L = h * x * y;
      return mk("ch01-hcf-lcm", "two-concept", `दूसरी ${B}, अंतर ${B - A}`,
        `दो संख्याओं का HCF ${h}, LCM ${L} और एक संख्या ${A} है। दूसरी संख्या और दोनों का अंतर निकालिए। अंत में जाँचिए कि आपकी दोनों संख्याओं का HCF सच में ${h} है।`,
        `Two numbers have HCF ${h}, LCM ${L}, and one number is ${A}. Find the other number and the difference of the two. Finally check that the HCF of your two numbers really is ${h}.`,
        `दूसरी संख्या = (${h} × ${L}) ÷ ${A} = ${B}; अंतर = ${B} − ${A} = ${B - A}। जाँच: ${A} = ${h}×${x}, ${B} = ${h}×${y} और ${x}, ${y} सह-अभाज्य हैं, इसलिए HCF = ${h}।`,
        `The other number is (${h} × ${L}) ÷ ${A} = ${B}; the difference is ${B} − ${A} = ${B - A}. Check: ${A} = ${h}×${x}, ${B} = ${h}×${y} with ${x}, ${y} coprime, so the HCF is ${h}.`);
    },
    (r) => {
      const a = pick(r, [1, 2, 4, 5]), b = pick(r, [1, 2, 4]);
      const n = 2 ** a * 5 ** b;
      const need = (3 - (a % 3)) % 3, needB = (3 - (b % 3)) % 3;
      const mult = 2 ** need * 5 ** needB;
      return mk("ch01-fta", "two-concept", `${mult} से गुणा; घनमूल ${Math.cbrt(n * mult)}`,
        `संख्या ${n} = 2^${a} × 5^${b} को सबसे छोटी किस संख्या से गुणा करें कि गुणनफल पूर्ण घन बन जाए? बने हुए घन का घनमूल भी निकालिए।`,
        `By what smallest number should ${n} = 2^${a} × 5^${b} be multiplied so that the product is a perfect cube? Also find the cube root of the resulting cube.`,
        `पूर्ण घन में हर घात 3 की गुणज होती है। 2 की घात ${a} को ${need} और बढ़ाना है, 5 की घात ${b} को ${needB} और, इसलिए गुणक ${mult} है। गुणनफल ${n * mult} = ${Math.cbrt(n * mult)}³, घनमूल ${Math.cbrt(n * mult)}।`,
        `In a perfect cube every exponent is a multiple of 3. The exponent of 2 needs ${need} more and that of 5 needs ${needB} more, so the multiplier is ${mult}. The product is ${n * mult} = ${Math.cbrt(n * mult)}³, with cube root ${Math.cbrt(n * mult)}.`);
    },
    (r) => {
      const a = ri(r, 5, 40); let b = ri(r, 2, 30); if (b === a) b += 1;
      return mk("ch01-irrational", "two-concept", `${a - b}, परिमेय`,
        `(√${a} + √${b})(√${a} − √${b}) का मान निकालिए और बताइए कि परिणाम परिमेय है या अपरिमेय, जबकि दोनों गुणनखंडों में वर्गमूल हैं। कारण भी लिखिए।`,
        `Evaluate (√${a} + √${b})(√${a} − √${b}) and state whether the result is rational or irrational, even though both factors contain square roots. Give the reason too.`,
        `(x+y)(x−y) = x² − y² से मान = ${a} − ${b} = ${a - b}, जो पूर्णांक है, इसलिए परिमेय है। वर्गमूल वर्ग करने पर ख़त्म हो जाते हैं।`,
        `By (x+y)(x−y) = x² − y² the value is ${a} − ${b} = ${a - b}, an integer, hence rational. The square roots disappear on squaring.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 6, 30);
      const r1 = ri(r, 1, h - 1), r2 = ri(r, 1, h - 1);
      const A = h * x + r1, B = h * y + r2;
      return mk("ch01-hcf-lcm", "two-concept", `${h}`,
        `सबसे बड़ी वह संख्या निकालिए जो ${A} को भाग देने पर शेषफल ${r1} और ${B} को भाग देने पर शेषफल ${r2} दे। तरीका समझाइए कि शेषफल घटाने से HCF क्यों आता है।`,
        `Find the largest number which leaves remainder ${r1} on dividing ${A} and remainder ${r2} on dividing ${B}. Explain why subtracting the remainders leads to an HCF.`,
        `वह संख्या ${A} − ${r1} = ${A - r1} और ${B} − ${r2} = ${B - r2} दोनों को ठीक भाग देगी, इसलिए सबसे बड़ी संख्या HCF(${A - r1}, ${B - r2}) = ${h} है। शेषफल घटाने से ठीक विभाज्यता की स्थिति बन जाती है।`,
        `That number divides ${A} − ${r1} = ${A - r1} and ${B} − ${r2} = ${B - r2} exactly, so the largest such number is HCF(${A - r1}, ${B - r2}) = ${h}. Subtracting remainders creates exact divisibility.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 2, 18);
      const A = h * x, B = h * y, L = h * x * y;
      return mk("ch01-hcf-lcm", "two-concept", `LCM = ${L}; ${L} ÷ ${A} = ${y}, ${L} ÷ ${B} = ${x}`,
        `${A} और ${B} का LCM निकालिए। फिर दिखाइए कि LCM को ${A} से भाग देने पर ${B} का सह-अभाज्य भाग और ${B} से भाग देने पर ${A} का सह-अभाज्य भाग क्यों मिलता है।`,
        `Find the LCM of ${A} and ${B}. Then show why dividing the LCM by ${A} gives the coprime part of ${B}, and dividing by ${B} gives the coprime part of ${A}.`,
        `LCM = ${h} × ${x} × ${y} = ${L}। ${L} ÷ ${A} = ${y} और ${L} ÷ ${B} = ${x}, क्योंकि LCM में HCF ${h} के साथ दोनों सह-अभाज्य भाग ${x} और ${y} होते हैं; एक संख्या से भाग देने पर दूसरा भाग बचता है।`,
        `LCM = ${h} × ${x} × ${y} = ${L}. Then ${L} ÷ ${A} = ${y} and ${L} ÷ ${B} = ${x}, because the LCM contains the HCF ${h} together with both coprime parts ${x} and ${y}; dividing by one number leaves the other part.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 26);
      const A = h * x, B = h * y;
      return mk("ch01-hcf-lcm", "two-concept", `${x} और ${y}, सह-अभाज्य`,
        `${A} और ${B} को उनके HCF से भाग देकर सरल कीजिए। मिले भागफलों का HCF निकालकर दिखाइए कि वे सह-अभाज्य हैं, और भिन्न ${A}/${B} का सरलतम रूप लिखिए।`,
        `Divide ${A} and ${B} by their HCF to simplify them. Find the HCF of the resulting quotients to show they are coprime, and write the fraction ${A}/${B} in simplest form.`,
        `HCF = ${h}, भागफल ${x} और ${y} हैं। HCF(${x}, ${y}) = 1, इसलिए वे सह-अभाज्य हैं और ${A}/${B} का सरलतम रूप ${x}/${y} है।`,
        `The HCF is ${h} and the quotients are ${x} and ${y}. Since HCF(${x}, ${y}) = 1 they are coprime, and the simplest form of ${A}/${B} is ${x}/${y}.`);
    },
    // ---- estimate ----
    (r) => {
      const k = ri(r, 5, 30); const m = k * k + ri(r, 1, 2 * k);
      const nearer = m - k * k <= (k + 1) * (k + 1) - m ? k : k + 1;
      return mk("ch01-irrational", "estimate", `${k} और ${k + 1} के बीच, ${nearer} के पास`,
        `बिना कैलकुलेटर के अंदाज़ा लगाइए: √${m} किन दो क्रमागत पूर्णांकों के बीच है और किसके ज़्यादा पास है? वर्गों की तुलना से जाँच दिखाइए।`,
        `Estimate without a calculator: between which two consecutive integers does √${m} lie, and to which is it closer? Show the check by comparing squares.`,
        `${k}² = ${k * k} < ${m} < ${(k + 1) * (k + 1)} = ${k + 1}², इसलिए √${m}, ${k} और ${k + 1} के बीच है। ${m} दोनों वर्गों में से ${nearer}² के पास है, इसलिए √${m} भी ${nearer} के पास है।`,
        `${k}² = ${k * k} < ${m} < ${(k + 1) * (k + 1)} = ${k + 1}², so √${m} lies between ${k} and ${k + 1}. Since ${m} is nearer to ${nearer}², √${m} is nearer to ${nearer}.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 24);
      const A = h * x, B = h * y;
      return mk("ch01-hcf-lcm", "estimate", `HCF ≤ ${A}; असली HCF ${h}`,
        `${A} और ${B} का HCF निकालने से पहले अंदाज़ा लगाइए: HCF किस संख्या से बड़ा हो ही नहीं सकता और क्यों? फिर असली HCF निकालकर अंदाज़े से तुलना कीजिए।`,
        `Before computing the HCF of ${A} and ${B}, estimate: which number can the HCF never exceed, and why? Then find the actual HCF and compare with the estimate.`,
        `HCF छोटी संख्या ${A} का भाजक है, इसलिए HCF ≤ ${A}। असली HCF = ${h} है, जो इस सीमा के अंदर है।`,
        `The HCF divides the smaller number ${A}, so HCF ≤ ${A}. The actual HCF is ${h}, within this bound.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 20);
      const A = h * x, B = h * y, L = h * x * y;
      return mk("ch01-hcf-lcm", "estimate", `${B} ≤ LCM ≤ ${A * B}; असली LCM ${L}`,
        `${A} और ${B} के LCM के लिए पहले सीमा का अंदाज़ा लगाइए: LCM कम-से-कम कितना और ज़्यादा-से-ज़्यादा कितना हो सकता है? फिर असली LCM निकालिए।`,
        `First estimate bounds for the LCM of ${A} and ${B}: at least how much and at most how much can it be? Then find the actual LCM.`,
        `LCM बड़ी संख्या का गुणज है, इसलिए LCM ≥ ${B}; और गुणनफल ${A}×${B} = ${A * B} भी एक उभयनिष्ठ गुणज है, इसलिए LCM ≤ ${A * B}। असली LCM = ${L} है।`,
        `The LCM is a multiple of the larger number, so LCM ≥ ${B}; and the product ${A}×${B} = ${A * B} is a common multiple, so LCM ≤ ${A * B}. The actual LCM is ${L}.`);
    },
    (r) => {
      const a = pick(r, [10, 20, 30, 40, 50, 60]);
      return mk("ch01-fta", "estimate", `लगभग 1 के बाद ${Math.round(a * 0.301)} शून्य (2^${a} ≈ ${fmt(2 ** a / 10 ** Math.floor(Math.log10(2 ** a)))} × 10^${Math.floor(Math.log10(2 ** a))})`,
        `दिया है 2^10 = 1024 ≈ 1000। इसी अंदाज़े से 2^${a} के आकार का अंदाज़ा लगाइए — वह लगभग 10 की किस घात के बराबर है? तरीका लिखिए।`,
        `Given 2^10 = 1024 ≈ 1000, use this estimate to judge the size of 2^${a} — about which power of 10 is it? Write the method.`,
        `2^${a} = (2^10)^${a / 10} ≈ (10³)^${a / 10} = 10^${3 * a / 10}। असली मान 2^${a} = ${2 ** a} है, जो इस अंदाज़े के पास है क्योंकि 1024, 1000 से थोड़ा ही बड़ा है।`,
        `2^${a} = (2^10)^${a / 10} ≈ (10³)^${a / 10} = 10^${3 * a / 10}. The exact value 2^${a} = ${2 ** a} is close to this estimate since 1024 is only slightly above 1000.`);
    },
    (r) => {
      const k = ri(r, 3, 20); const m = k * k + ri(r, 1, 2 * k);
      const approx = Math.round(Math.sqrt(m) * 10) / 10;
      return mk("ch01-irrational", "estimate", `लगभग ${fmt(approx)}`,
        `√${m} का एक दशमलव स्थान तक अंदाज़ा लगाइए। अपने अंदाज़े का वर्ग करके दिखाइए कि वह ${m} के कितना पास है।`,
        `Estimate √${m} to one decimal place. Square your estimate to show how close it is to ${m}.`,
        `${k}² = ${k * k} < ${m} < ${(k + 1) * (k + 1)} = ${k + 1}²। दशमलव जाँचने पर √${m} ≈ ${fmt(approx)} मिलता है, और ${fmt(approx)}² = ${fmt(approx * approx)}, जो ${m} के बहुत पास है।`,
        `${k}² = ${k * k} < ${m} < ${(k + 1) * (k + 1)} = ${k + 1}². Checking decimals gives √${m} ≈ ${fmt(approx)}, and ${fmt(approx)}² = ${fmt(approx * approx)}, very close to ${m}.`);
    },
    (r) => {
      const n = ri(r, 20, 80);
      let e = 0; for (let p = 2; p <= n; p *= 2) e += Math.floor(n / p);
      return mk("ch01-fta", "estimate", `घात ${e}, जो ${n} से छोटी है`,
        `अंदाज़ा लगाइए: ${n}! में 2 की घात ${n} से बड़ी होगी या छोटी? कारण देकर फिर असली घात निकालिए।`,
        `Estimate: will the exponent of 2 in ${n}! be larger or smaller than ${n}? Give a reason, then compute the actual exponent.`,
        `घात = ⌊${n}/2⌋ + ⌊${n}/4⌋ + … < ${n}/2 + ${n}/4 + … = ${n}, इसलिए घात ${n} से छोटी होगी। असली घात ${e} है।`,
        `The exponent is ⌊${n}/2⌋ + ⌊${n}/4⌋ + … < ${n}/2 + ${n}/4 + … = ${n}, so it is smaller than ${n}. The actual exponent is ${e}.`);
    },
    // ---- table-graph ----
    (r) => {
      const a = ri(r, 1, 5), b = ri(r, 1, 4), c = ri(r, 1, 3);
      const n = 2 ** a * 3 ** b * 7 ** c;
      return mk("ch01-fta", "table-graph", `संख्या ${n}`,
        `तालिका पढ़िए — किसी संख्या में अभाज्य 2 की घात ${a}, अभाज्य 3 की घात ${b} और अभाज्य 7 की घात ${c} है, अन्य कोई अभाज्य नहीं। तालिका से संख्या बनाइए और बताइए कि वह 2, 3, 7 में से किनसे विभाज्य है।`,
        `Read the table — in a number, the exponent of prime 2 is ${a}, of prime 3 is ${b} and of prime 7 is ${c}, with no other primes. Build the number from the table and state which of 2, 3, 7 divide it.`,
        `संख्या = 2^${a} × 3^${b} × 7^${c} = ${n}। तीनों घातें धनात्मक हैं, इसलिए संख्या 2, 3 और 7 तीनों से विभाज्य है।`,
        `The number is 2^${a} × 3^${b} × 7^${c} = ${n}. All three exponents are positive, so the number is divisible by 2, 3 and 7.`);
    },
    (r) => {
      const [x, y] = pick(r, [[2, 3], [3, 4], [2, 5], [3, 5]] as const);
      const u = ri(r, 3, 10); const A = u * x, B = u * y, L = u * x * y;
      return mk("ch01-hcf-lcm", "table-graph", `${L} मिनट पर`,
        `समय-तालिका पढ़िए: पहली घंटी ${A}, ${2 * A}, ${3 * A}, … मिनट पर और दूसरी घंटी ${B}, ${2 * B}, ${3 * B}, … मिनट पर बजती है। दोनों सूचियों को आगे बढ़ाकर पहला उभयनिष्ठ समय निकालिए।`,
        `Read the timetable: the first bell rings at ${A}, ${2 * A}, ${3 * A}, … minutes and the second at ${B}, ${2 * B}, ${3 * B}, … minutes. Extend both lists to find the first common time.`,
        `पहली सूची ${A} के गुणज और दूसरी ${B} के गुणज हैं। पहला उभयनिष्ठ गुणज LCM(${A}, ${B}) = ${L} है, इसलिए दोनों ${L} मिनट पर साथ बजेंगी।`,
        `The first list is multiples of ${A} and the second multiples of ${B}. The first common multiple is LCM(${A}, ${B}) = ${L}, so both ring together at ${L} minutes.`);
    },
    (r) => {
      const k = ri(r, 4, 25); const m = k * k + ri(r, 1, 2 * k);
      const lo = Math.floor(Math.sqrt(m) * 10) / 10, hi = lo + 0.1;
      const best = Math.abs(lo * lo - m) <= Math.abs(hi * hi - m) ? lo : hi;
      return mk("ch01-irrational", "table-graph", `${fmt(best)} बेहतर है`,
        `√${m} के दो अंदाज़े तालिका में दिए हैं: ${fmt(lo)} और ${fmt(hi)}। दोनों का वर्ग करके बताइए कि कौन-सा अंदाज़ा √${m} के ज़्यादा पास है।`,
        `Two estimates of √${m} are given in a table: ${fmt(lo)} and ${fmt(hi)}. Square both and state which estimate is closer to √${m}.`,
        `${fmt(lo)}² = ${fmt(lo * lo)} और ${fmt(hi)}² = ${fmt(hi * hi)}। इनमें से जो ${m} के पास है वही बेहतर अंदाज़ा है: ${fmt(best)}।`,
        `${fmt(lo)}² = ${fmt(lo * lo)} and ${fmt(hi)}² = ${fmt(hi * hi)}. Whichever is nearer to ${m} is the better estimate: ${fmt(best)}.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 20);
      const A = h * x, B = h * y;
      return mk("ch01-hcf-lcm", "table-graph", `HCF = ${h}`,
        `विभाज्यता तालिका पढ़िए: ${A} के भाजक ${h} और ${x} से बनते हैं, ${B} के भाजक ${h} और ${y} से। तालिका की जानकारी से HCF(${A}, ${B}) निकालिए और कारण लिखिए कि ${x} या ${y} HCF में क्यों नहीं आएगा।`,
        `Read the divisibility table: the divisors of ${A} are built from ${h} and ${x}, and those of ${B} from ${h} and ${y}. From the table find HCF(${A}, ${B}) and explain why ${x} or ${y} cannot appear in the HCF.`,
        `${A} = ${h}×${x} और ${B} = ${h}×${y}, जहाँ ${x}, ${y} सह-अभाज्य हैं। उभयनिष्ठ हिस्सा केवल ${h} है, इसलिए HCF = ${h}। ${x} केवल पहली और ${y} केवल दूसरी संख्या में है।`,
        `${A} = ${h}×${x} and ${B} = ${h}×${y} with ${x}, ${y} coprime. The common part is only ${h}, so HCF = ${h}. ${x} occurs only in the first number and ${y} only in the second.`);
    },
    (r) => {
      const p = pick(r, [3, 5, 7]); const a = ri(r, 2, 4), b = ri(r, 2, 4);
      const n = 2 ** a * p ** b;
      return mk("ch01-fta", "table-graph", `छिपा गुणनखंड ${p ** b}, ${p} की घात ${b}`,
        `गुणनखंड-वृक्ष में संख्या ${n} पहले 2^${a} और एक छिपे गुणनखंड में टूटती है, और छिपा गुणनखंड केवल अभाज्य ${p} की घात है। छिपा गुणनखंड और ${p} की घात निकालिए।`,
        `In a factor tree, the number ${n} first splits into 2^${a} and a hidden factor, and the hidden factor is a power of the prime ${p} only. Find the hidden factor and the exponent of ${p}.`,
        `छिपा गुणनखंड = ${n} ÷ 2^${a} = ${p ** b} = ${p}^${b}, इसलिए ${p} की घात ${b} है। पूरा गुणनखंडन ${n} = 2^${a} × ${p}^${b} है।`,
        `The hidden factor is ${n} ÷ 2^${a} = ${p ** b} = ${p}^${b}, so the exponent of ${p} is ${b}. The full factorisation is ${n} = 2^${a} × ${p}^${b}.`);
    },
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 22);
      const A = h * x, B = h * y, L = h * x * y;
      return mk("ch01-hcf-lcm", "table-graph", `LCM = ${L}`,
        `तालिका की एक पंक्ति में संख्याएँ ${A} और ${B}, HCF ${h} दिया है, पर LCM वाला खाना खाली है। बिना गुणनखंडन किए, तालिका के संबंध से खाली खाना भरिए और तरीका लिखिए।`,
        `In one row of a table the numbers are ${A} and ${B} with HCF ${h}, but the LCM cell is blank. Without factorising, fill the blank cell using the table's relation and write the method.`,
        `HCF × LCM = संख्याओं का गुणनफल, इसलिए LCM = (${A} × ${B}) ÷ ${h} = ${L}। यही संबंध खाली खाना भरता है।`,
        `HCF × LCM equals the product of the numbers, so LCM = (${A} × ${B}) ÷ ${h} = ${L}. This relation fills the blank cell.`);
    },
    // ---- statement ----
    (r) => {
      const [x, y] = pick(r, COP); const h = ri(r, 3, 24);
      const A = h * x, B = h * y, L = h * x * y;
      return mk("ch01-hcf-lcm", "statement", `सही है; ${L} ÷ ${h} = ${x * y}`,
        `कथन: "दो संख्याओं का HCF हमेशा उनके LCM को भाग देता है।" ${A} और ${B} के उदाहरण से जाँचिए और सामान्य कारण दीजिए कि कथन सही है या गलत।`,
        `Statement: "The HCF of two numbers always divides their LCM." Test it with ${A} and ${B} and give a general reason whether the statement is true or false.`,
        `सही है। यहाँ HCF = ${h}, LCM = ${L} और ${L} ÷ ${h} = ${x * y} पूर्णांक है। सामान्यतः LCM = HCF × (सह-अभाज्य भागों का गुणनफल), इसलिए HCF, LCM का भाजक है।`,
        `True. Here HCF = ${h}, LCM = ${L} and ${L} ÷ ${h} = ${x * y} is an integer. In general LCM = HCF × (product of the coprime parts), so the HCF divides the LCM.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 2, 9);
      const A = 2 * a, B = 2 * b, C = 2 * c;
      const H = gcd(gcd(A, B), C), L = lcm2(lcm2(A, B), C);
      return mk("ch01-hcf-lcm", "statement", `गलत; HCF×LCM = ${H * L}, गुणनफल = ${A * B * C}`,
        `कथन: "तीन संख्याओं के लिए भी HCF × LCM = तीनों संख्याओं का गुणनफल होता है।" संख्याओं ${A}, ${B}, ${C} से जाँचकर कथन सही या गलत बताइए।`,
        `Statement: "For three numbers too, HCF × LCM equals the product of the three numbers." Test it with ${A}, ${B}, ${C} and state whether it is true or false.`,
        `गलत। HCF(${A}, ${B}, ${C}) = ${H} और LCM = ${L}, इसलिए HCF × LCM = ${H * L}, जबकि गुणनफल ${A}×${B}×${C} = ${A * B * C} है। यह संबंध केवल दो संख्याओं के लिए है।`,
        `False. HCF(${A}, ${B}, ${C}) = ${H} and LCM = ${L}, so HCF × LCM = ${H * L}, while the product ${A}×${B}×${C} = ${A * B * C}. The relation holds only for two numbers.`);
    },
    (r) => {
      const [x, y] = pick(r, [[4, 9], [8, 9], [4, 15], [9, 10], [8, 15], [6, 35]] as const);
      const k = ri(r, 1, 6);
      return mk("ch01-hcf-lcm", "statement", `गलत; HCF(${x}, ${y}) = 1 पर दोनों अभाज्य नहीं`,
        `कथन: "यदि दो संख्याएँ सह-अभाज्य हैं तो दोनों अभाज्य होंगी।" संख्याओं ${x} और ${y} (और चाहें तो इनके ${k} गुने) से जाँचकर कथन का निर्णय कीजिए।`,
        `Statement: "If two numbers are coprime, both must be prime." Test it with ${x} and ${y} (and if you like their ${k}-multiples) and decide the statement.`,
        `गलत। HCF(${x}, ${y}) = 1 है, इसलिए वे सह-अभाज्य हैं, पर ${x} और ${y} में से कम-से-कम एक भाज्य है। सह-अभाज्य का अर्थ केवल उभयनिष्ठ भाजक 1 होना है।`,
        `False. HCF(${x}, ${y}) = 1, so they are coprime, yet at least one of ${x} and ${y} is composite. Coprime only means the only common divisor is 1.`);
    },
    (r) => {
      const k = ri(r, 4, 30);
      return mk("ch01-irrational", "statement", `गलत; √${k * k} = ${k}`,
        `कथन: "किसी भाज्य संख्या का वर्गमूल हमेशा अपरिमेय होता है।" संख्या ${k * k} से जाँचकर कथन सही या गलत बताइए और सही शर्त लिखिए।`,
        `Statement: "The square root of a composite number is always irrational." Test it with ${k * k}, decide the statement, and write the correct condition.`,
        `गलत। ${k * k} भाज्य है पर √${k * k} = ${k} परिमेय है। सही शर्त यह है: √n अपरिमेय होता है जब n पूर्ण वर्ग न हो।`,
        `False. ${k * k} is composite but √${k * k} = ${k} is rational. The correct condition is: √n is irrational when n is not a perfect square.`);
    },
    (r) => {
      const p = pick(r, PRIMES); let q = pick(r, PRIMES); if (q === p) q = p === 2 ? 3 : 2;
      return mk("ch01-hcf-lcm", "statement", `सही है; LCM = ${p * q}`,
        `कथन: "दो अलग-अलग अभाज्य संख्याओं का LCM उनका गुणनफल होता है।" अभाज्य संख्याओं ${p} और ${q} से जाँचिए और सामान्य कारण दीजिए।`,
        `Statement: "The LCM of two distinct primes is their product." Test it with the primes ${p} and ${q} and give a general reason.`,
        `सही है। ${p} और ${q} का कोई उभयनिष्ठ भाजक 1 के अलावा नहीं, इसलिए HCF = 1 और LCM = ${p} × ${q} = ${p * q}। सामान्यतः सह-अभाज्य संख्याओं का LCM गुणनफल होता है।`,
        `True. ${p} and ${q} share no divisor except 1, so HCF = 1 and LCM = ${p} × ${q} = ${p * q}. In general, the LCM of coprime numbers is their product.`);
    },
    (r) => {
      const a = pick(r, [2,3,5,6,7,8,10,11,12,13,14,15,17,18,19,20,21,22,23,24,26,27,28,29,30,31,33,34,35,37,38,39,40]);
      return mk("ch01-irrational", "statement", `गलत; √${a} × √${a} = ${a}`,
        `कथन: "दो अपरिमेय संख्याओं का गुणनफल हमेशा अपरिमेय होता है।" √${a} × √${a} से जाँचकर कथन का निर्णय कीजिए।`,
        `Statement: "The product of two irrational numbers is always irrational." Test it with √${a} × √${a} and decide the statement.`,
        `गलत। √${a} अपरिमेय है, क्योंकि ${a} पूर्ण वर्ग नहीं है, पर √${a} × √${a} = ${a} परिमेय है। अतः दो अपरिमेयों का गुणनफल परिमेय भी हो सकता है।`,
        `False. √${a} is irrational because ${a} is not a perfect square, but √${a} × √${a} = ${a} is rational. So a product of two irrationals can be rational.`);
    },
  ],
  // ================= ch02 Polynomials =================
  ch02: [
    // ---- direct ----
    (r) => {
      const a = ri(r, -12, 12) || 3; let b = ri(r, -12, 12) || -4; if (b === a) b += 3;
      return mk("ch02-zeros-meaning", "direct", `शून्यक ${a} और ${b}`,
        `बहुपद p(x) = ${poly2(1, -(a + b), a * b)} के शून्यक निकालिए। गुणनखंड करके दिखाइए कि हर शून्यक पर p(x) का मान शून्य क्यों होता है।`,
        `Find the zeroes of the polynomial p(x) = ${poly2(1, -(a + b), a * b)}. Factorise it and show why p(x) is zero at each zero.`,
        `p(x) = (x ${sgn(-a)})(x ${sgn(-b)})। गुणनफल शून्य तभी होता है जब कोई गुणनखंड शून्य हो, इसलिए x = ${a} या x = ${b}। यही दोनों शून्यक हैं।`,
        `p(x) = (x ${sgn(-a)})(x ${sgn(-b)}). A product is zero only when a factor is zero, so x = ${a} or x = ${b}. These are the two zeroes.`);
    },
    (r) => {
      const A = ri(r, 2, 9), a = ri(r, -9, 9) || 2; let b = ri(r, -9, 9) || -3; if (b === a) b -= 2;
      const B = -A * (a + b), C = A * a * b;
      return mk("ch02-zeros-coeff", "direct", `योग ${a + b}, गुणनफल ${a * b}`,
        `बहुपद p(x) = ${poly2(A, B, C)} के शून्यकों का योग और गुणनफल गुणांकों से निकालिए, बिना शून्यक अलग-अलग निकाले। सूत्र भी लिखिए।`,
        `Find the sum and product of the zeroes of p(x) = ${poly2(A, B, C)} from the coefficients, without finding the zeroes separately. Write the formulas too.`,
        `ax² + bx + c के लिए योग = −b/a और गुणनफल = c/a। यहाँ योग = ${-B}/${A} = ${a + b} और गुणनफल = ${C}/${A} = ${a * b}।`,
        `For ax² + bx + c, the sum is −b/a and the product is c/a. Here the sum is ${-B}/${A} = ${a + b} and the product is ${C}/${A} = ${a * b}.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, -15, 15) || 4, c = ri(r, -20, 20) || 5, k = ri(r, -6, 8);
      const v = a * k * k + b * k + c;
      return mk("ch02-zeros-meaning", "direct", `p(${k}) = ${v}`,
        `p(x) = ${poly2(a, b, c)} है। p(${k}) का मान निकालिए और बताइए कि ${k} इस बहुपद का शून्यक है या नहीं, कारण सहित।`,
        `p(x) = ${poly2(a, b, c)}. Find the value of p(${k}) and state, with a reason, whether ${k} is a zero of this polynomial.`,
        `p(${k}) = ${a}×(${k})² ${sgn(b)}×(${k}) ${sgn(c)} = ${v}। शून्यक वह मान है जहाँ बहुपद शून्य हो; ${v === 0 ? "मान शून्य है, इसलिए यह शून्यक है" : `मान ${v} ≠ 0 है, इसलिए ${k} शून्यक नहीं है`}।`,
        `p(${k}) = ${a}×(${k})² ${sgn(b)}×(${k}) ${sgn(c)} = ${v}. A zero is where the polynomial equals zero; ${v === 0 ? "the value is zero, so it is a zero" : `the value ${v} ≠ 0, so ${k} is not a zero`}.`);
    },
    (r) => {
      const a = ri(r, 2, 12); let b = ri(r, 2, 12); if (b === a) b += 2;
      return mk("ch02-zeros-meaning", "direct", `शून्यक 0, ${a}, ${-b}`,
        `त्रिघात बहुपद p(x) = x³ ${sgn(b - a)}x² ${sgn(-a * b)}x के सभी शून्यक निकालिए। पहले उभयनिष्ठ गुणनखंड बाहर निकालिए।`,
        `Find all the zeroes of the cubic polynomial p(x) = x³ ${sgn(b - a)}x² ${sgn(-a * b)}x. First take out the common factor.`,
        `p(x) = x(x ${sgn(-a)})(x ${sgn(b)})। हर गुणनखंड को शून्य रखने पर शून्यक 0, ${a} और ${-b} मिलते हैं — त्रिघात के अधिकतम तीन शून्यक होते हैं।`,
        `p(x) = x(x ${sgn(-a)})(x ${sgn(b)}). Setting each factor to zero gives the zeroes 0, ${a} and ${-b} — a cubic has at most three zeroes.`);
    },
    (r) => {
      const a = ri(r, 2, 15), b = ri(r, -20, 20) || 6, c = ri(r, -30, 30) || 7;
      return mk("ch02-zeros-meaning", "direct", `घात 2, अग्रगुणांक ${a}, p(0) = ${c}`,
        `बहुपद p(x) = ${c} ${sgn(b)}x ${sgn(a)}x² के पद उलटे क्रम में लिखे हैं। इसकी घात, अग्रगुणांक (x की सबसे बड़ी घात का गुणांक) और p(0) निकालिए।`,
        `The terms of p(x) = ${c} ${sgn(b)}x ${sgn(a)}x² are written in reverse order. Find its degree, its leading coefficient, and p(0).`,
        `सबसे बड़ी घात x² है, इसलिए घात 2 और अग्रगुणांक ${a} है। p(0) में x वाले पद शून्य हो जाते हैं, केवल अचर पद बचता है: p(0) = ${c}।`,
        `The highest power is x², so the degree is 2 and the leading coefficient is ${a}. In p(0) the x terms vanish and only the constant remains: p(0) = ${c}.`);
    },
    (r) => {
      const a = ri(r, -10, 10) || 4, b = ri(r, 2, 12), t = ri(r, 3, 40);
      const B = b - a, C = -a * b + t;
      return mk("ch02-zeros-meaning", "direct", `p(${a}) = ${t}, शून्यक नहीं`,
        `p(x) = ${poly2(1, B, C)} है। जाँचिए कि x = ${a} इसका शून्यक है या नहीं। यदि नहीं, तो p(${a}) का सही मान लिखिए।`,
        `p(x) = ${poly2(1, B, C)}. Check whether x = ${a} is a zero of it. If not, write the correct value of p(${a}).`,
        `p(${a}) = ${a * a} ${sgn(B)}×(${a}) ${sgn(C)} = ${t} ≠ 0, इसलिए ${a} शून्यक नहीं है। शून्यक के लिए मान ठीक शून्य होना चाहिए।`,
        `p(${a}) = ${a * a} ${sgn(B)}×(${a}) ${sgn(C)} = ${t} ≠ 0, so ${a} is not a zero. For a zero the value must be exactly zero.`);
    },
    // ---- reverse ----
    (r) => {
      const a = ri(r, -14, 14) || 5; let b = ri(r, -14, 14) || -6; if (b === a) b += 4;
      return mk("ch02-zeros-coeff", "reverse", `p(x) = ${poly2(1, -(a + b), a * b)}`,
        `एक द्विघात बहुपद के शून्यक ${a} और ${b} हैं और x² का गुणांक 1 है। वह बहुपद बनाइए और अपने बनाए बहुपद में दोनों शून्यक रखकर जाँचिए।`,
        `A quadratic polynomial has zeroes ${a} and ${b} and the coefficient of x² is 1. Build the polynomial and check it by substituting both zeroes.`,
        `p(x) = (x ${sgn(-a)})(x ${sgn(-b)}) = ${poly2(1, -(a + b), a * b)}। x = ${a} या ${b} रखने पर एक गुणनखंड शून्य होता है, इसलिए p(x) = 0 — जाँच पूरी।`,
        `p(x) = (x ${sgn(-a)})(x ${sgn(-b)}) = ${poly2(1, -(a + b), a * b)}. Putting x = ${a} or ${b} makes a factor zero, so p(x) = 0 — the check works.`);
    },
    (r) => {
      const a = ri(r, -12, 12) || 3; let b = ri(r, -12, 12) || 7; if (b === a) b -= 5;
      return mk("ch02-zeros-coeff", "reverse", `p(x) = ${poly2(1, -(a + b), a * b)}`,
        `द्विघात बहुपद के शून्यकों का योग ${a + b} और गुणनफल ${a * b} है। x² का गुणांक 1 मानकर बहुपद लिखिए और बताइए कि मध्य पद का चिह्न योग से उल्टा क्यों आता है।`,
        `The sum of the zeroes of a quadratic is ${a + b} and their product is ${a * b}. Taking the coefficient of x² as 1, write the polynomial and explain why the middle term has the opposite sign to the sum.`,
        `बहुपद x² − (योग)x + गुणनफल होता है: p(x) = ${poly2(1, -(a + b), a * b)}। मध्य गुणांक −(योग) है क्योंकि योग = −b/a, इसलिए b = −योग।`,
        `The polynomial is x² − (sum)x + product: p(x) = ${poly2(1, -(a + b), a * b)}. The middle coefficient is −(sum) because sum = −b/a, so b = −sum.`);
    },
    (r) => {
      const a = ri(r, -15, 15) || 6; let b = ri(r, -15, 15) || -8; if (b === a) b += 2;
      return mk("ch02-zeros-coeff", "reverse", `दूसरा शून्यक ${b}, अचर पद ${a * b}`,
        `द्विघात बहुपद (x² का गुणांक 1) का एक शून्यक ${a} है और शून्यकों का योग ${a + b} है। दूसरा शून्यक और बहुपद का अचर पद निकालिए।`,
        `One zero of a quadratic (coefficient of x² is 1) is ${a} and the sum of the zeroes is ${a + b}. Find the other zero and the constant term of the polynomial.`,
        `दूसरा शून्यक = योग − पहला = ${a + b} − (${a}) = ${b}। अचर पद = शून्यकों का गुणनफल = ${a} × ${b} = ${a * b}।`,
        `The other zero is sum − first = ${a + b} − (${a}) = ${b}. The constant term equals the product of the zeroes, ${a} × ${b} = ${a * b}.`);
    },
    (r) => {
      const b = ri(r, -12, 12) || 5, k = ri(r, -6, 9), c = ri(r, -25, 25) || 9;
      const v = k * k + b * k + c;
      return mk("ch02-zeros-meaning", "reverse", `c = ${c}`,
        `p(x) = x² ${sgn(b)}x + c है और p(${k}) = ${v} दिया है। अचर पद c निकालिए। फिर बताइए कि ${k} शून्यक होता तो p(${k}) कितना होता।`,
        `p(x) = x² ${sgn(b)}x + c and p(${k}) = ${v} is given. Find the constant c. Then state what p(${k}) would be if ${k} were a zero.`,
        `p(${k}) = ${k * k} ${sgn(b * k)} + c = ${v}, इसलिए c = ${v} − (${k * k + b * k}) = ${c}। यदि ${k} शून्यक होता तो p(${k}) = 0 होता।`,
        `p(${k}) = ${k * k} ${sgn(b * k)} + c = ${v}, so c = ${v} − (${k * k + b * k}) = ${c}. If ${k} were a zero, p(${k}) would be 0.`);
    },
    (r) => {
      const A = ri(r, 2, 8), a = ri(r, -10, 10) || 4; let b = ri(r, -10, 10) || -5; if (b === a) b += 3;
      return mk("ch02-zeros-coeff", "reverse", `p(x) = ${poly2(A, -A * (a + b), A * a * b)}`,
        `किसी द्विघात बहुपद का आलेख x-अक्ष को x = ${a} और x = ${b} पर काटता है, और x² का गुणांक ${A} है। बहुपद बनाइए। आलेख के कटान-बिंदुओं से शून्यक कैसे पढ़े जाते हैं, यह भी लिखिए।`,
        `The graph of a quadratic cuts the x-axis at x = ${a} and x = ${b}, and the coefficient of x² is ${A}. Build the polynomial. Also write how zeroes are read from the graph's intersection points.`,
        `शून्यक ${a} और ${b} हैं, इसलिए p(x) = ${A}(x ${sgn(-a)})(x ${sgn(-b)}) = ${poly2(A, -A * (a + b), A * a * b)}। जहाँ आलेख x-अक्ष को काटता है वहाँ y = 0, वही x-मान शून्यक है।`,
        `The zeroes are ${a} and ${b}, so p(x) = ${A}(x ${sgn(-a)})(x ${sgn(-b)}) = ${poly2(A, -A * (a + b), A * a * b)}. Where the graph meets the x-axis, y = 0, and that x-value is a zero.`);
    },
    (r) => {
      const a = pick(r, [-12, -9, -8, -6, -4, -3, -2, 2, 3, 4, 5, 6, 8, 9, 10, 12]);
      const b = ri(r, -12, 12) || 7;
      return mk("ch02-zeros-coeff", "reverse", `दूसरा शून्यक ${b}, योग ${a + b}`,
        `द्विघात बहुपद के शून्यकों का गुणनफल ${a * b} है और एक शून्यक ${a} है। दूसरा शून्यक और शून्यकों का योग निकालिए।`,
        `The product of the zeroes of a quadratic is ${a * b} and one zero is ${a}. Find the other zero and the sum of the zeroes.`,
        `दूसरा शून्यक = गुणनफल ÷ पहला = ${a * b} ÷ ${a} = ${b}। योग = ${a} + ${b} = ${a + b}।`,
        `The other zero is product ÷ first = ${a * b} ÷ ${a} = ${b}. The sum is ${a} + ${b} = ${a + b}.`);
    },
    // ---- mistake ----
    (r) => {
      const A = ri(r, 2, 9), a = ri(r, 2, 12), b = ri(r, 2, 12);
      const B = -A * (a + b), C = A * a * b; const [nh, ne] = nm(r);
      return mk("ch02-zeros-coeff", "mistake", `योग ${a + b} (धनात्मक)`,
        `${nh} ने p(x) = ${poly2(A, B, C)} के शून्यकों का योग b/a = ${frac(B, A)} लिखा। गलती पकड़िए और सही योग निकालिए। चिह्न की जाँच शून्यकों के चिह्न से भी कीजिए।`,
        `${ne} wrote the sum of the zeroes of p(x) = ${poly2(A, B, C)} as b/a = ${frac(B, A)}. Spot the mistake and find the correct sum. Also check the sign from the signs of the zeroes.`,
        `योग का सूत्र −b/a है, b/a नहीं। सही योग = ${-B}/${A} = ${a + b}। शून्यक ${a} और ${b} दोनों धनात्मक हैं, इसलिए योग धनात्मक होना ही चाहिए — यही चिह्न-जाँच है।`,
        `The formula for the sum is −b/a, not b/a. The correct sum is ${-B}/${A} = ${a + b}. Both zeroes ${a} and ${b} are positive, so the sum must be positive — that is the sign check.`);
    },
    (r) => {
      const a = ri(r, 2, 12), b = ri(r, 2, 12);
      const [nh, ne] = nm(r);
      return mk("ch02-zeros-coeff", "mistake", `गुणनफल ${a * b}`,
        `${nh} ने p(x) = ${poly2(1, a + b, a * b)} के शून्यकों का गुणनफल −c/a = ${-a * b} लिखा। गलती समझाइए और सही गुणनफल निकालिए।`,
        `${ne} wrote the product of the zeroes of p(x) = ${poly2(1, a + b, a * b)} as −c/a = ${-a * b}. Explain the mistake and find the correct product.`,
        `ऋण चिह्न केवल योग के सूत्र −b/a में है; गुणनफल = c/a = ${a * b}। सच में शून्यक ${-a} और ${-b} हैं, जिनका गुणनफल धनात्मक ${a * b} है।`,
        `The minus sign belongs only to the sum formula −b/a; the product is c/a = ${a * b}. Indeed the zeroes are ${-a} and ${-b}, whose product is the positive ${a * b}.`);
    },
    (r) => {
      const a = ri(r, 3, 15), b = ri(r, 2, 12); const [nh, ne] = nm(r);
      return mk("ch02-zeros-meaning", "mistake", `शून्यक ${a} और ${-b}; p(0) = ${-a * b}`,
        `${nh} कहता है: "p(x) = ${poly2(1, b - a, -a * b)} का शून्यक p(0) है, क्योंकि शून्यक मतलब x = 0 रखना।" गलती समझाइए, सही शून्यक और p(0) दोनों निकालिए।`,
        `${ne} says: "The zero of p(x) = ${poly2(1, b - a, -a * b)} is p(0), because zero means putting x = 0." Explain the mistake and find both the correct zeroes and p(0).`,
        `शून्यक वह x-मान है जहाँ p(x) = 0 हो, x = 0 रखना नहीं। p(x) = (x − ${a})(x + ${b}), इसलिए शून्यक ${a} और ${-b} हैं। p(0) = ${-a * b} केवल अचर पद है।`,
        `A zero is an x-value where p(x) = 0, not the act of putting x = 0. Here p(x) = (x − ${a})(x + ${b}), so the zeroes are ${a} and ${-b}. p(0) = ${-a * b} is just the constant term.`);
    },
    (r) => {
      const a = ri(r, 2, 12), b = ri(r, -15, 15) || 4, c = ri(r, -20, 20) || 6;
      const [nh, ne] = nm(r);
      return mk("ch02-zeros-meaning", "mistake", `घात 2 है`,
        `${nh} ने p(x) = ${poly2(a, b, c)} की घात 3 लिखी, क्योंकि "तीन पद हैं"। गलती पकड़िए और सही घात कारण सहित लिखिए।`,
        `${ne} wrote the degree of p(x) = ${poly2(a, b, c)} as 3 because "there are three terms". Spot the mistake and write the correct degree with a reason.`,
        `घात पदों की संख्या नहीं, x की सबसे बड़ी घात है। यहाँ सबसे बड़ी घात x² है, इसलिए घात 2 है — पद तीन होने से घात नहीं बढ़ती।`,
        `The degree is not the number of terms but the highest power of x. Here the highest power is x², so the degree is 2 — having three terms does not raise the degree.`);
    },
    (r) => {
      const a = ri(r, 3, 18), b = ri(r, 2, 15); const [nh, ne] = nm(r);
      return mk("ch02-zeros-meaning", "mistake", `शून्यक ${-a} और ${b}`,
        `p(x) = (x + ${a})(x − ${b}) के शून्यक ${nh} ने ${a} और ${-b} लिखे। गलती पकड़िए और सही शून्यक निकालिए। हर गुणनखंड को शून्य रखकर दिखाइए।`,
        `${ne} wrote the zeroes of p(x) = (x + ${a})(x − ${b}) as ${a} and ${-b}. Spot the mistake and find the correct zeroes, setting each factor to zero.`,
        `x + ${a} = 0 से x = ${-a} और x − ${b} = 0 से x = ${b}। गुणनखंड (x + ${a}) का शून्यक ${-a} है, ${a} नहीं — चिह्न उलट जाता है।`,
        `x + ${a} = 0 gives x = ${-a} and x − ${b} = 0 gives x = ${b}. The zero of the factor (x + ${a}) is ${-a}, not ${a} — the sign flips.`);
    },
    (r) => {
      const a = ri(r, 2, 12), b = ri(r, 2, 12); const [nh, ne] = nm(r);
      return mk("ch02-zeros-coeff", "mistake", `p(x) = ${poly2(1, -(a + b), a * b)}`,
        `शून्यक ${a} और ${b} वाला बहुपद ${nh} ने ${poly2(1, a + b, a * b)} बनाया। जाँच करके गलती दिखाइए और सही बहुपद लिखिए।`,
        `For zeroes ${a} and ${b}, ${ne} built the polynomial ${poly2(1, a + b, a * b)}. Show the mistake by checking and write the correct polynomial.`,
        `x = ${a} रखने पर ${nh} के बहुपद का मान ${a * a + (a + b) * a + a * b} ≠ 0 है, इसलिए ${a} उसका शून्यक नहीं। सही बहुपद (x − ${a})(x − ${b}) = ${poly2(1, -(a + b), a * b)} है — मध्य पद में ऋण चिह्न आएगा।`,
        `Putting x = ${a} in that polynomial gives ${a * a + (a + b) * a + a * b} ≠ 0, so ${a} is not its zero. The correct polynomial is (x − ${a})(x − ${b}) = ${poly2(1, -(a + b), a * b)} — the middle term takes a minus sign.`);
    },
    // ---- pattern ----
    (r) => {
      const k = ri(r, 6, 25);
      return mk("ch02-zeros-meaning", "pattern", `शून्यक ${k} और ${k + 1}`,
        `पैटर्न देखिए: x² − 3x + 2 के शून्यक 1, 2; x² − 5x + 6 के शून्यक 2, 3; x² − 7x + 12 के शून्यक 3, 4 हैं। पैटर्न से ${poly2(1, -(2 * k + 1), k * (k + 1))} के शून्यक बताइए और कारण लिखिए।`,
        `See the pattern: x² − 3x + 2 has zeroes 1, 2; x² − 5x + 6 has zeroes 2, 3; x² − 7x + 12 has zeroes 3, 4. Using the pattern, give the zeroes of ${poly2(1, -(2 * k + 1), k * (k + 1))} with a reason.`,
        `हर बार शून्यक क्रमागत संख्याएँ हैं जिनका योग मध्य गुणांक का ऋण और गुणनफल अचर पद है। यहाँ योग ${2 * k + 1} और गुणनफल ${k * (k + 1)} है, इसलिए शून्यक ${k} और ${k + 1} हैं।`,
        `Each time the zeroes are consecutive numbers whose sum is the negative of the middle coefficient and whose product is the constant. Here the sum is ${2 * k + 1} and product ${k * (k + 1)}, so the zeroes are ${k} and ${k + 1}.`);
    },
    (r) => {
      const k = ri(r, 5, 20);
      return mk("ch02-zeros-meaning", "pattern", `p(${k}) = ${k * k}, अंतर ${2 * k + 1}`,
        `p(x) = x² के मानों का पैटर्न देखिए: p(1) = 1, p(2) = 4, p(3) = 9, p(4) = 16 — क्रमागत मानों के अंतर 3, 5, 7 हैं। पैटर्न से p(${k}) और p(${k + 1}) − p(${k}) निकालिए।`,
        `Look at the values of p(x) = x²: p(1) = 1, p(2) = 4, p(3) = 9, p(4) = 16 — successive differences are 3, 5, 7. Using the pattern, find p(${k}) and p(${k + 1}) − p(${k}).`,
        `अंतर हर बार 2 बढ़ता है क्योंकि (n+1)² − n² = 2n + 1। p(${k}) = ${k * k} और p(${k + 1}) − p(${k}) = 2×${k} + 1 = ${2 * k + 1}।`,
        `The difference grows by 2 each time since (n+1)² − n² = 2n + 1. p(${k}) = ${k * k} and p(${k + 1}) − p(${k}) = 2×${k} + 1 = ${2 * k + 1}.`);
    },
    (r) => {
      const k = ri(r, 4, 18);
      return mk("ch02-zeros-coeff", "pattern", `शून्यक ${k}, ${-k}; योग 0, गुणनफल ${-k * k}`,
        `पैटर्न जाँचिए: (x−1)(x+1) = x²−1, (x−2)(x+2) = x²−4, (x−3)(x+3) = x²−9। इसी से x² − ${k * k} के शून्यक, उनका योग और गुणनफल निकालिए।`,
        `Check the pattern: (x−1)(x+1) = x²−1, (x−2)(x+2) = x²−4, (x−3)(x+3) = x²−9. From it, find the zeroes of x² − ${k * k}, their sum and their product.`,
        `x² − ${k * k} = (x − ${k})(x + ${k}), शून्यक ${k} और ${-k} हैं। योग ${k} + (${-k}) = 0 और गुणनफल ${-k * k} है — मध्य पद न होना योग शून्य बताता है।`,
        `x² − ${k * k} = (x − ${k})(x + ${k}), so the zeroes are ${k} and ${-k}. Their sum is 0 and product ${-k * k} — the missing middle term signals a zero sum.`);
    },
    (r) => {
      const a = ri(r, 2, 12), t = ri(r, 2, 9);
      return mk("ch02-zeros-coeff", "pattern", `योग ${2 * a + t}`,
        `शून्यक ${a} और ${a + t} वाले बहुपद का मध्य गुणांक ${-(2 * a + t)} है। पैटर्न समझाइए: यदि दूसरा शून्यक ${t} और बढ़ जाए तो योग और मध्य गुणांक कैसे बदलेंगे? नए मान लिखिए।`,
        `A polynomial with zeroes ${a} and ${a + t} has middle coefficient ${-(2 * a + t)}. Explain the pattern: if the second zero increases by ${t} more, how do the sum and middle coefficient change? Write the new values.`,
        `योग ${a} + ${a + t} = ${2 * a + t} है और मध्य गुणांक इसका ऋण है। दूसरा शून्यक ${a + 2 * t} होने पर योग ${2 * a + 2 * t} और मध्य गुणांक ${-(2 * a + 2 * t)} होगा — योग जितना बढ़ता है, मध्य गुणांक उतना ही घटता है।`,
        `The sum is ${a} + ${a + t} = ${2 * a + t} and the middle coefficient is its negative. If the second zero becomes ${a + 2 * t}, the sum is ${2 * a + 2 * t} and the middle coefficient ${-(2 * a + 2 * t)} — as the sum grows, the middle coefficient falls by the same amount.`);
    },
    (r) => {
      const k = ri(r, 3, 15);
      return mk("ch02-zeros-meaning", "pattern", `शून्यक ${k}, ${k + 2}, ${k + 4}`,
        `त्रिघात पैटर्न देखिए: (x−1)(x−3)(x−5) के शून्यक 1, 3, 5 हैं — हर अगला 2 ज़्यादा। इसी बनावट से (x − ${k})(x − ${k + 2})(x − ${k + 4}) के शून्यक और उनका योग निकालिए।`,
        `See the cubic pattern: (x−1)(x−3)(x−5) has zeroes 1, 3, 5 — each next is 2 more. With the same structure, find the zeroes of (x − ${k})(x − ${k + 2})(x − ${k + 4}) and their sum.`,
        `हर गुणनखंड एक शून्यक देता है: ${k}, ${k + 2} और ${k + 4}। योग = ${k} + ${k + 2} + ${k + 4} = ${3 * k + 6}।`,
        `Each factor gives one zero: ${k}, ${k + 2} and ${k + 4}. Their sum is ${k} + ${k + 2} + ${k + 4} = ${3 * k + 6}.`);
    },
    (r) => {
      const a = ri(r, 2, 10), s = ri(r, 2, 6);
      return mk("ch02-zeros-coeff", "pattern", `नया योग ${s * (2 * a + 1)}, नया गुणनफल ${s * s * a * (a + 1)}`,
        `शून्यक ${a} और ${a + 1} हैं। यदि दोनों शून्यकों को ${s} से गुणा कर दिया जाए, तो नए शून्यकों का योग और गुणनफल पुराने से किस गुणक से बदलेंगे? मान निकालकर दिखाइए।`,
        `The zeroes are ${a} and ${a + 1}. If both zeroes are multiplied by ${s}, by what factors do the new sum and product change compared with the old? Compute the values to show it.`,
        `पुराना योग ${2 * a + 1}, गुणनफल ${a * (a + 1)}। नए शून्यक ${s * a} और ${s * (a + 1)}: योग ${s * (2 * a + 1)} (${s} गुना) और गुणनफल ${s * s * a * (a + 1)} (${s * s} गुना)। योग एक बार और गुणनफल दो बार गुणक लेता है।`,
        `The old sum is ${2 * a + 1} and product ${a * (a + 1)}. The new zeroes are ${s * a} and ${s * (a + 1)}: sum ${s * (2 * a + 1)} (${s} times) and product ${s * s * a * (a + 1)} (${s * s} times). The sum takes the factor once, the product twice.`);
    },
    // ---- real-life ----
    (r) => {
      const T = ri(r, 4, 20), v = ri(r, 5, 30);
      return mk("ch02-zeros-meaning", "real-life", `t = 0 और t = ${T} सेकंड`,
        `ऊपर फेंकी गेंद की ऊँचाई h(t) = ${v}t(${T} − t) मीटर है, जहाँ t सेकंड में समय है और गेंद ${T} सेकंड पर ज़मीन पर लौटती है। h(t) = 0 के हल निकालिए और हर हल का अर्थ लिखिए।`,
        `The height of a thrown ball is h(t) = ${v}t(${T} − t) metres, where t is time in seconds and the ball returns to the ground at ${T} seconds. Solve h(t) = 0 and write the meaning of each solution.`,
        `h(t) = 0 से t = 0 या t = ${T}। t = 0 फेंकने का क्षण है (ऊँचाई शून्य) और t = ${T} ज़मीन पर लौटने का क्षण है। बीच में ऊँचाई धनात्मक रहती है।`,
        `h(t) = 0 gives t = 0 or t = ${T}. t = 0 is the moment of throwing (height zero) and t = ${T} is the moment it lands. In between, the height stays positive.`);
    },
    (r) => {
      const a = ri(r, 2, 15), b = ri(r, 2, 15);
      return mk("ch02-zeros-meaning", "real-life", `x = ${a} (ऋणात्मक शून्यक ${-b} अस्वीकृत)`,
        `एक आयत की भुजाएँ (x − ${a}) मीटर और (x + ${b}) मीटर हैं, इसलिए क्षेत्रफल A(x) = ${poly2(1, b - a, -a * b)} है। A(x) के शून्यक निकालिए और बताइए कि असली आयत के लिए x का कौन-सा मान अर्थ रखता है और क्यों।`,
        `A rectangle has sides (x − ${a}) m and (x + ${b}) m, so its area is A(x) = ${poly2(1, b - a, -a * b)}. Find the zeroes of A(x) and state which x-value makes sense for a real rectangle, and why.`,
        `A(x) = (x − ${a})(x + ${b}), शून्यक ${a} और ${-b} हैं। भुजा x − ${a} धनात्मक होनी चाहिए, इसलिए x > ${a} अर्थ रखता है; ऋणात्मक शून्यक ${-b} असली भुजा नहीं दे सकता।`,
        `A(x) = (x − ${a})(x + ${b}), with zeroes ${a} and ${-b}. The side x − ${a} must be positive, so x > ${a} makes sense; the negative zero ${-b} cannot give a real side.`);
    },
    (r) => {
      const a = ri(r, 20, 200), b = ri(r, 20, 200);
      return mk("ch02-zeros-meaning", "real-life", `${a} और ${b} इकाई पर लाभ शून्य`,
        `किसी वस्तु की x इकाई बेचने पर लाभ P(x) = −(x − ${a})(x − ${b}) रुपये है। लाभ शून्य कब होता है, और किन x मानों के बीच लाभ धनात्मक रहेगा? कारण लिखिए।`,
        `The profit on selling x units of an item is P(x) = −(x − ${a})(x − ${b}) rupees. When is the profit zero, and between which x-values is the profit positive? Give a reason.`,
        `P(x) = 0 से x = ${a} या x = ${b} — ये ब्रेक-ईवन बिंदु हैं। दोनों शून्यकों के बीच (x − ${a}) और (x − ${b}) के चिह्न विपरीत होते हैं, ऋण चिह्न के साथ गुणनफल धनात्मक बनता है, इसलिए ${Math.min(a, b)} < x < ${Math.max(a, b)} पर लाभ धनात्मक है।`,
        `P(x) = 0 gives x = ${a} or x = ${b} — the break-even points. Between the zeroes, (x − ${a}) and (x − ${b}) have opposite signs, and with the minus sign the product is positive, so profit is positive for ${Math.min(a, b)} < x < ${Math.max(a, b)}.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, -10, 10) || 3, c = ri(r, 5, 40), t = ri(r, 2, 8);
      const v = -a * t * t + b * t + c;
      return mk("ch02-zeros-meaning", "real-life", `${v} मीटर`,
        `किसी वस्तु की ऊँचाई h(t) = ${poly2(-a, b, c)} मीटर है, जहाँ t सेकंड है। t = ${t} पर ऊँचाई निकालिए और बताइए कि यह मान शून्यक क्यों नहीं कहलाएगा।`,
        `The height of an object is h(t) = ${poly2(-a, b, c)} metres, where t is in seconds. Find the height at t = ${t} and state why this value is not called a zero.`,
        `h(${t}) = ${-a}×${t * t} ${sgn(b)}×${t} ${sgn(c)} = ${v} मीटर। शून्यक वह t है जहाँ ऊँचाई शून्य हो; यहाँ ऊँचाई ${v} है, इसलिए ${t} शून्यक नहीं है।`,
        `h(${t}) = ${-a}×${t * t} ${sgn(b)}×${t} ${sgn(c)} = ${v} metres. A zero is a t where the height is zero; here the height is ${v}, so ${t} is not a zero.`);
    },
    (r) => {
      const a = ri(r, 3, 20), b = ri(r, 3, 20), x = ri(r, 2, 15);
      const area = (x + a) * (x + b);
      return mk("ch02-zeros-meaning", "real-life", `क्षेत्रफल ${area} वर्ग मी; शून्यक ${-a}, ${-b} अर्थहीन`,
        `बगीचे की लंबाई (x + ${a}) मीटर और चौड़ाई (x + ${b}) मीटर है। x = ${x} पर क्षेत्रफल निकालिए। क्षेत्रफल-बहुपद के शून्यक भी निकालिए और बताइए कि वे बगीचे के लिए अर्थ क्यों नहीं रखते।`,
        `A garden has length (x + ${a}) m and width (x + ${b}) m. Find the area when x = ${x}. Also find the zeroes of the area polynomial and state why they are meaningless for the garden.`,
        `x = ${x} पर भुजाएँ ${x + a} और ${x + b} मीटर, क्षेत्रफल ${area} वर्ग मीटर। बहुपद (x + ${a})(x + ${b}) के शून्यक ${-a} और ${-b} हैं, पर ऋणात्मक लंबाई संभव नहीं, इसलिए वे अर्थहीन हैं।`,
        `At x = ${x} the sides are ${x + a} m and ${x + b} m, area ${area} square metres. The polynomial (x + ${a})(x + ${b}) has zeroes ${-a} and ${-b}, but negative lengths are impossible, so they are meaningless.`);
    },
    (r) => {
      const T = pick(r, [4, 6, 8, 10, 12, 14, 16, 18, 20]);
      return mk("ch02-zeros-coeff", "real-life", `सबसे ऊँचा बिंदु t = ${T / 2} सेकंड पर`,
        `गेंद की ऊँचाई h(t) = t(${T} − t) है, इसलिए वह t = 0 और t = ${T} पर ज़मीन पर है। शून्यकों के योग की सोच से बताइए कि गेंद सबसे ऊँची किस समय होगी, और उस समय ऊँचाई निकालिए।`,
        `A ball's height is h(t) = t(${T} − t), so it is on the ground at t = 0 and t = ${T}. Using the sum-of-zeroes idea, state when the ball is highest, and find the height then.`,
        `आलेख दोनों शून्यकों के ठीक बीच में सबसे ऊँचा होता है: t = (0 + ${T})/2 = ${T / 2} सेकंड। ऊँचाई h(${T / 2}) = ${T / 2} × ${T / 2} = ${T * T / 4} इकाई।`,
        `The graph peaks exactly midway between the zeroes: t = (0 + ${T})/2 = ${T / 2} seconds. The height is h(${T / 2}) = ${T / 2} × ${T / 2} = ${T * T / 4} units.`);
    },
    // ---- why-proof ----
    (r) => {
      const a = ri(r, -12, 12) || 5, b = ri(r, -12, 12) || -4;
      return mk("ch02-zeros-meaning", "why-proof", `(${a}, 0) और (${b}, 0) पर कटता है`,
        `p(x) = (x ${sgn(-a)})(x ${sgn(-b)}) का आलेख x-अक्ष को किन बिंदुओं पर काटेगा? कारण समझाइए कि शून्यक और x-अक्ष के कटान-बिंदु एक ही बात क्यों हैं।`,
        `At which points does the graph of p(x) = (x ${sgn(-a)})(x ${sgn(-b)}) meet the x-axis? Explain why zeroes and x-axis intersection points are the same thing.`,
        `शून्यक ${a} और ${b} हैं। आलेख पर बिंदु (x, p(x)) होता है; x-अक्ष पर p(x) = 0, इसलिए कटान-बिंदु (${a}, 0) और (${b}, 0) हैं। शून्यक वही x है जहाँ ऊँचाई शून्य हो।`,
        `The zeroes are ${a} and ${b}. A graph point is (x, p(x)); on the x-axis p(x) = 0, so the intersection points are (${a}, 0) and (${b}, 0). A zero is exactly an x where the height is zero.`);
    },
    (r) => {
      const a = ri(r, -10, 10) || 3; let b = ri(r, -10, 10) || 8; if (b === a) b += 2;
      return mk("ch02-zeros-coeff", "why-proof", `योग ${a + b} = −(${-(a + b)})`,
        `(x ${sgn(-a)})(x ${sgn(-b)}) का विस्तार करके दिखाइए कि शून्यकों का योग मध्य गुणांक का ऋण क्यों होता है। अपने विस्तार में ${a} और ${b} के योग को अलग से चिह्नित कीजिए।`,
        `Expand (x ${sgn(-a)})(x ${sgn(-b)}) and show why the sum of the zeroes is the negative of the middle coefficient. Mark the sum of ${a} and ${b} separately in your expansion.`,
        `(x ${sgn(-a)})(x ${sgn(-b)}) = x² − (${a} + ${b})x + ${a * b} = ${poly2(1, -(a + b), a * b)}। मध्य गुणांक −(${a + b}) है, इसलिए योग = −(मध्य गुणांक) = ${a + b}। यही कारण है कि सूत्र में ऋण चिह्न आता है।`,
        `(x ${sgn(-a)})(x ${sgn(-b)}) = x² − (${a} + ${b})x + ${a * b} = ${poly2(1, -(a + b), a * b)}. The middle coefficient is −(${a + b}), so the sum equals its negative, ${a + b}. That is why the formula carries a minus sign.`);
    },
    (r) => {
      const a = ri(r, 2, 15), c = ri(r, 1, 30);
      return mk("ch02-zeros-meaning", "why-proof", `अधिकतम 2 शून्यक`,
        `p(x) = ${poly2(a, 0, c)} के कितने वास्तविक शून्यक हैं? आलेख की सोच से समझाइए कि द्विघात बहुपद के दो से ज़्यादा शून्यक क्यों नहीं हो सकते।`,
        `How many real zeroes does p(x) = ${poly2(a, 0, c)} have? Using graph thinking, explain why a quadratic cannot have more than two zeroes.`,
        `${a}x² + ${c} हमेशा धनात्मक है (x² ≥ 0), इसलिए कोई वास्तविक शून्यक नहीं। द्विघात का आलेख परवलय है, जो x-अक्ष को अधिकतम दो बिंदुओं पर काट सकता है, इसलिए शून्यक अधिकतम दो होते हैं।`,
        `${a}x² + ${c} is always positive since x² ≥ 0, so there is no real zero. A quadratic's graph is a parabola, which meets the x-axis in at most two points, so there are at most two zeroes.`);
    },
    (r) => {
      const a = ri(r, -10, 10) || 4, b = ri(r, -12, 12) || 6;
      return mk("ch02-zeros-meaning", "why-proof", `(x ${sgn(-a)}) गुणनखंड है`,
        `p(x) = ${poly2(1, -(a + b), a * b)} के लिए p(${a}) निकालिए। इससे गुणनखंड प्रमेय की बात समझाइए: p(${a}) = 0 होने से (x ${sgn(-a)}) के बारे में क्या निष्कर्ष निकलता है?`,
        `For p(x) = ${poly2(1, -(a + b), a * b)}, find p(${a}). Use it to explain the factor theorem: what follows about (x ${sgn(-a)}) from p(${a}) = 0?`,
        `p(${a}) = ${a * a} ${sgn(-(a + b))}×(${a}) ${sgn(a * b)} = 0। गुणनखंड प्रमेय कहता है कि p(${a}) = 0 तभी होता है जब (x ${sgn(-a)}) बहुपद का गुणनखंड हो — सच में p(x) = (x ${sgn(-a)})(x ${sgn(-b)})।`,
        `p(${a}) = ${a * a} ${sgn(-(a + b))}×(${a}) ${sgn(a * b)} = 0. The factor theorem says p(${a}) = 0 exactly when (x ${sgn(-a)}) is a factor — indeed p(x) = (x ${sgn(-a)})(x ${sgn(-b)}).`);
    },
    (r) => {
      const A = ri(r, 2, 8), a = ri(r, -9, 9) || 2; let b = ri(r, -9, 9) || -7; if (b === a) b += 3;
      return mk("ch02-zeros-coeff", "why-proof", `गुणनफल ${a * b} = ${A * a * b}/${A}`,
        `${A}(x ${sgn(-a)})(x ${sgn(-b)}) का विस्तार करके दिखाइए कि शून्यकों का गुणनफल c/a क्यों होता है, जहाँ c अचर पद और a, x² का गुणांक है।`,
        `Expand ${A}(x ${sgn(-a)})(x ${sgn(-b)}) and show why the product of the zeroes is c/a, where c is the constant term and a is the coefficient of x².`,
        `विस्तार ${poly2(A, -A * (a + b), A * a * b)} है। अचर पद ${A} × ${a} × ${b} = ${A * a * b} है, इसलिए c/a = ${A * a * b}/${A} = ${a * b}, जो शून्यकों ${a} और ${b} का गुणनफल है।`,
        `The expansion is ${poly2(A, -A * (a + b), A * a * b)}. The constant term is ${A} × ${a} × ${b} = ${A * a * b}, so c/a = ${A * a * b}/${A} = ${a * b}, the product of the zeroes ${a} and ${b}.`);
    },
    (r) => {
      const a = ri(r, -12, 12) || 6;
      return mk("ch02-zeros-meaning", "why-proof", `x = ${a} पर छूता है, काटता नहीं`,
        `p(x) = (x ${sgn(-a)})² का आलेख x = ${a} पर x-अक्ष को काटता है या केवल छूता है? ${a} के दोनों ओर p(x) के चिह्न से कारण दीजिए।`,
        `Does the graph of p(x) = (x ${sgn(-a)})² cross the x-axis at x = ${a} or only touch it? Give a reason using the sign of p(x) on both sides of ${a}.`,
        `वर्ग हमेशा ऋणेतर होता है: x ≠ ${a} पर p(x) > 0 दोनों ओर, और p(${a}) = 0। इसलिए आलेख अक्ष को छूकर लौट आता है, काटता नहीं। यह दोहरा शून्यक है।`,
        `A square is never negative: p(x) > 0 on both sides of ${a}, and p(${a}) = 0. So the graph touches the axis and turns back; it does not cross. This is a repeated zero.`);
    },
    // ---- two-concept ----
    (r) => {
      const a = ri(r, -12, 12) || 4; let b = ri(r, -12, 12) || -9; if (b === a) b += 5;
      return mk("ch02-zeros-coeff", "two-concept", `योग ${a + b}, गुणनफल ${a * b} — दोनों मेल खाते हैं`,
        `p(x) = ${poly2(1, -(a + b), a * b)} के शून्यक गुणनखंड से निकालिए, फिर गुणांकों के सूत्र से योग और गुणनफल निकालकर दोनों उत्तरों का मेल दिखाइए।`,
        `Find the zeroes of p(x) = ${poly2(1, -(a + b), a * b)} by factorising, then find the sum and product from the coefficient formulas and show the two answers agree.`,
        `गुणनखंड से शून्यक ${a} और ${b}: योग ${a + b}, गुणनफल ${a * b}। सूत्र से योग = −(${-(a + b)})/1 = ${a + b} और गुणनफल = ${a * b}/1 = ${a * b}। दोनों मेल खाते हैं।`,
        `Factorising gives zeroes ${a} and ${b}: sum ${a + b}, product ${a * b}. The formulas give sum = −(${-(a + b)})/1 = ${a + b} and product = ${a * b}/1 = ${a * b}. They agree.`);
    },
    (r) => {
      const A = ri(r, 2, 9), a = ri(r, -10, 10) || 3; let b = ri(r, -10, 10) || 6; if (b === a) b -= 4;
      return mk("ch02-zeros-coeff", "two-concept", `p(x) = ${poly2(A, -A * (a + b), A * a * b)}, p(0) = ${A * a * b}`,
        `शून्यक ${a} और ${b} वाला वह द्विघात बनाइए जिसका x² गुणांक ${A} हो। फिर p(0) निकालिए और बताइए कि p(0) शून्यकों के गुणनफल से कैसे जुड़ा है।`,
        `Build the quadratic with zeroes ${a} and ${b} whose x² coefficient is ${A}. Then find p(0) and state how p(0) is related to the product of the zeroes.`,
        `p(x) = ${A}(x ${sgn(-a)})(x ${sgn(-b)}) = ${poly2(A, -A * (a + b), A * a * b)}। p(0) = अचर पद = ${A * a * b} = ${A} × (शून्यकों का गुणनफल ${a * b})।`,
        `p(x) = ${A}(x ${sgn(-a)})(x ${sgn(-b)}) = ${poly2(A, -A * (a + b), A * a * b)}. p(0) is the constant term ${A * a * b}, which is ${A} times the product of the zeroes ${a * b}.`);
    },
    (r) => {
      const a = pick(r, [-10, -8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8, 10]);
      const b = ri(r, -12, 12) || 7;
      return mk("ch02-zeros-coeff", "two-concept", `दूसरा शून्यक ${b}; p(x) = ${poly2(1, -(a + b), a * b)}`,
        `एक शून्यक ${a} है और शून्यकों का गुणनफल ${a * b} है (x² का गुणांक 1)। दूसरा शून्यक निकालकर पूरा बहुपद बनाइए।`,
        `One zero is ${a} and the product of the zeroes is ${a * b} (coefficient of x² is 1). Find the other zero and build the full polynomial.`,
        `दूसरा शून्यक = ${a * b} ÷ ${a} = ${b}। बहुपद (x ${sgn(-a)})(x ${sgn(-b)}) = ${poly2(1, -(a + b), a * b)} है।`,
        `The other zero is ${a * b} ÷ ${a} = ${b}. The polynomial is (x ${sgn(-a)})(x ${sgn(-b)}) = ${poly2(1, -(a + b), a * b)}.`);
    },
    (r) => {
      const a = ri(r, -9, 9) || 4; let b = ri(r, -9, 9) || -6; if (b === a) b += 3;
      if (b === -a) b += 2; const B = -(a + b), C0 = a * b;
      return mk("ch02-zeros-coeff", "two-concept", `k = ${C0}, दूसरा शून्यक ${b}`,
        `p(x) = x² ${sgn(B)}x + k का एक शून्यक ${a} है। k निकालिए, फिर दूसरा शून्यक भी निकालिए।`,
        `One zero of p(x) = x² ${sgn(B)}x + k is ${a}. Find k, and then find the other zero as well.`,
        `p(${a}) = 0 से ${a * a} ${sgn(B * a)} + k = 0, इसलिए k = ${C0}। शून्यकों का योग ${a + b} है, इसलिए दूसरा शून्यक ${a + b} − (${a}) = ${b}।`,
        `p(${a}) = 0 gives ${a * a} ${sgn(B * a)} + k = 0, so k = ${C0}. The sum of the zeroes is ${a + b}, so the other zero is ${a + b} − (${a}) = ${b}.`);
    },
    (r) => {
      const a = pick(r, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8]);
      let b = pick(r, [-8, -5, -4, -2, 2, 4, 5, 8, 10]); if (b === a) b = -b;
      return mk("ch02-zeros-coeff", "two-concept", `योग ${frac(a + b, a * b)}, गुणनफल ${frac(1, a * b)}`,
        `एक द्विघात के शून्यक ${a} और ${b} हैं। उस द्विघात के शून्यकों का योग और गुणनफल निकालिए जिसके शून्यक इनके व्युत्क्रम 1/${a} और 1/${b} हों।`,
        `A quadratic has zeroes ${a} and ${b}. Find the sum and product of the zeroes of the quadratic whose zeroes are their reciprocals 1/${a} and 1/${b}.`,
        `नया योग = 1/${a} + 1/${b} = (${a} + ${b})/(${a * b}) = ${frac(a + b, a * b)}। नया गुणनफल = 1/(${a}×${b}) = ${frac(1, a * b)}। व्युत्क्रम लेने पर योग और गुणनफल आपस में बदल-से जाते हैं।`,
        `The new sum is 1/${a} + 1/${b} = (${a} + ${b})/(${a * b}) = ${frac(a + b, a * b)}. The new product is 1/(${a}×${b}) = ${frac(1, a * b)}. Taking reciprocals swaps the roles of sum and product.`);
    },
    (r) => {
      const a = ri(r, -10, 10) || 2; let b = ri(r, -10, 10) || 7; if (b === a) b += 4;
      const t = ri(r, 2, 9);
      return mk("ch02-zeros-coeff", "two-concept", `नए शून्यक ${a + t}, ${b + t}; योग ${a + b + 2 * t}`,
        `शून्यक ${a} और ${b} हैं। दोनों शून्यकों में ${t} जोड़ने पर नए शून्यक, उनका योग और गुणनफल निकालिए। योग में बदलाव का पैटर्न भी लिखिए।`,
        `The zeroes are ${a} and ${b}. Adding ${t} to both zeroes, find the new zeroes, their sum and their product. Also write the pattern of change in the sum.`,
        `नए शून्यक ${a + t} और ${b + t} हैं। योग = ${a + b + 2 * t} (पुराने योग ${a + b} से ${2 * t} ज़्यादा, क्योंकि हर शून्यक ${t} बढ़ा) और गुणनफल = ${a + t} × ${b + t} = ${(a + t) * (b + t)}।`,
        `The new zeroes are ${a + t} and ${b + t}. The sum is ${a + b + 2 * t} (${2 * t} more than the old sum ${a + b}, since each zero grew by ${t}) and the product is ${a + t} × ${b + t} = ${(a + t) * (b + t)}.`);
    },
    // ---- estimate ----
    (r) => {
      const a = ri(r, 2, 15); const u = a - 1, v = a + 1;
      const pu = u * u - a * a - 1, pv = v * v - a * a - 1;
      return mk("ch02-zeros-meaning", "estimate", `${u} और ${v} के बीच एक शून्यक`,
        `p(x) = x² − ${a * a + 1} के लिए p(${u}) = ${pu} और p(${v}) = ${pv} है। चिह्न-परिवर्तन से अंदाज़ा लगाइए कि ${u} और ${v} के बीच शून्यक है या नहीं, और क्यों।`,
        `For p(x) = x² − ${a * a + 1}, p(${u}) = ${pu} and p(${v}) = ${pv}. From the sign change, estimate whether there is a zero between ${u} and ${v}, and why.`,
        `p(${u}) = ${pu} ऋणात्मक और p(${v}) = ${pv} धनात्मक है। आलेख सतत है, इसलिए ${u} से ${v} जाते हुए वह x-अक्ष को काटेगा — बीच में एक शून्यक है (असल में √${a * a + 1})।`,
        `p(${u}) = ${pu} is negative and p(${v}) = ${pv} is positive. The graph is continuous, so going from ${u} to ${v} it must cross the x-axis — there is a zero in between (in fact √${a * a + 1}).`);
    },
    (r) => {
      const k = ri(r, 4, 25); const c = k * k + ri(r, 1, 2 * k);
      return mk("ch02-zeros-meaning", "estimate", `शून्यक लगभग ±${fmt(Math.sqrt(c))}`,
        `p(x) = x² − ${c} के शून्यकों का अंदाज़ा लगाइए: धनात्मक शून्यक किन दो क्रमागत पूर्णांकों के बीच है? ऋणात्मक शून्यक के बारे में भी लिखिए।`,
        `Estimate the zeroes of p(x) = x² − ${c}: between which two consecutive integers is the positive zero? Also write about the negative zero.`,
        `शून्यक ±√${c} हैं। ${k}² = ${k * k} < ${c} < ${(k + 1) * (k + 1)} = ${k + 1}², इसलिए धनात्मक शून्यक ${k} और ${k + 1} के बीच (लगभग ${fmt(Math.sqrt(c))}) और ऋणात्मक शून्यक ${-(k + 1)} और ${-k} के बीच है।`,
        `The zeroes are ±√${c}. Since ${k}² = ${k * k} < ${c} < ${(k + 1) * (k + 1)} = ${k + 1}², the positive zero is between ${k} and ${k + 1} (about ${fmt(Math.sqrt(c))}) and the negative zero is between ${-(k + 1)} and ${-k}.`);
    },
    (r) => {
      const a = ri(r, 3, 20);
      return mk("ch02-zeros-meaning", "estimate", `x = ${a} के पास, ${a - 1} और ${a + 1} के बीच`,
        `तालिका में p(${a - 1}) ऋणात्मक, p(${a}) = 0 के बहुत पास छोटा धनात्मक और p(${a + 1}) बड़ा धनात्मक है, जहाँ p(x) = x² − ${a * a}। शून्यक की स्थिति का अंदाज़ा लगाइए और असली शून्यक से तुलना कीजिए।`,
        `In a table, p(${a - 1}) is negative, p(${a}) is a small positive near 0, and p(${a + 1}) is large positive, where p(x) = x² − ${a * a}. Estimate the position of the zero and compare with the actual zero.`,
        `चिह्न ${a - 1} और ${a} के बीच बदलता है, इसलिए शून्यक वहीं है, ${a} के पास। असली शून्यक ठीक ${a} है, क्योंकि p(${a}) = ${a * a} − ${a * a} = 0 — तालिका का "छोटा धनात्मक" नाप की गलती होगी।`,
        `The sign changes between ${a - 1} and ${a}, so the zero is there, near ${a}. The actual zero is exactly ${a}, since p(${a}) = ${a * a} − ${a * a} = 0 — the table's "small positive" must be a measurement error.`);
    },
    (r) => {
      const A = ri(r, 2, 9), B = ri(r, 10, 60), C = ri(r, 5, 50);
      return mk("ch02-zeros-coeff", "estimate", `योग ${frac(-B, A)}, गुणनफल ${frac(C, A)}`,
        `p(x) = ${poly2(A, B, C)} के शून्यक निकाले बिना अंदाज़ा लगाइए: शून्यकों का योग धनात्मक होगा या ऋणात्मक, और गुणनफल का चिह्न क्या होगा? मान भी निकालिए।`,
        `Without finding the zeroes of p(x) = ${poly2(A, B, C)}, estimate: will the sum of the zeroes be positive or negative, and what is the sign of the product? Compute the values too.`,
        `योग = −b/a = ${frac(-B, A)} ऋणात्मक है और गुणनफल = c/a = ${frac(C, A)} धनात्मक है। गुणनफल धनात्मक और योग ऋणात्मक होने से दोनों शून्यक (यदि वास्तविक हों) ऋणात्मक होंगे।`,
        `The sum is −b/a = ${frac(-B, A)}, negative, and the product is c/a = ${frac(C, A)}, positive. A positive product with a negative sum means both zeroes (if real) are negative.`);
    },
    (r) => {
      const a = ri(r, 2, 8), b = ri(r, -20, 20) || 5, c = ri(r, -30, 30) || 7;
      const X = pick(r, [50, 100, 200, 500]);
      const v = a * X * X + b * X + c;
      return mk("ch02-zeros-meaning", "estimate", `धनात्मक, लगभग ${a * X * X}`,
        `p(x) = ${poly2(a, b, c)} के लिए x = ${X} पर p(x) के चिह्न और आकार का अंदाज़ा लगाइए, बिना पूरा हिसाब किए। कौन-सा पद हावी रहेगा और क्यों?`,
        `For p(x) = ${poly2(a, b, c)}, estimate the sign and size of p(${X}) without full calculation. Which term dominates and why?`,
        `बड़े x पर ${a}x² पद हावी रहता है: ${a}×${X}² = ${a * X * X}, जबकि बाकी पद इसके मुकाबले छोटे हैं। इसलिए p(${X}) धनात्मक और लगभग ${a * X * X} है (असल मान ${v})।`,
        `For large x the term ${a}x² dominates: ${a}×${X}² = ${a * X * X}, while the other terms are comparatively small. So p(${X}) is positive and about ${a * X * X} (exact value ${v}).`);
    },
    (r) => {
      const a = ri(r, 5, 30);
      return mk("ch02-zeros-meaning", "estimate", `शून्यक ${a} के पास, ${a - 1} और ${a + 1} के बीच`,
        `p(x) = x² − ${a * a + 2 * a} के धनात्मक शून्यक का अंदाज़ा लगाइए। ${a}² और ${a + 1}² से तुलना करके बताइए कि शून्यक किस पूर्णांक के ज़्यादा पास है।`,
        `Estimate the positive zero of p(x) = x² − ${a * a + 2 * a}. Compare with ${a}² and ${a + 1}² to state which integer the zero is closer to.`,
        `${a}² = ${a * a} < ${a * a + 2 * a} < ${(a + 1) * (a + 1)} = ${a + 1}², इसलिए शून्यक ${a} और ${a + 1} के बीच है। ${a * a + 2 * a} , ${a + 1}² = ${a * a + 2 * a + 1} से केवल 1 कम है, इसलिए शून्यक ${a + 1} के बहुत पास है।`,
        `${a}² = ${a * a} < ${a * a + 2 * a} < ${(a + 1) * (a + 1)} = ${a + 1}², so the zero is between ${a} and ${a + 1}. Since ${a * a + 2 * a} is only 1 less than ${a + 1}² = ${a * a + 2 * a + 1}, the zero is very close to ${a + 1}.`);
    },
    // ---- table-graph ----
    (r) => {
      const a = ri(r, -8, 8) || 3; let b = ri(r, -8, 8) || -5; if (b === a) b += 4;
      const vals = [a - 1, a, a + 1].map((x) => (x - a) * (x - b));
      return mk("ch02-zeros-meaning", "table-graph", `x = ${a} शून्यक है`,
        `तालिका पढ़िए: x = ${a - 1} पर p(x) = ${vals[0]}, x = ${a} पर p(x) = ${vals[1]}, x = ${a + 1} पर p(x) = ${vals[2]}। तालिका से एक शून्यक पहचानिए और बताइए कि दूसरा शून्यक तालिका से क्यों नहीं दिख रहा।`,
        `Read the table: at x = ${a - 1}, p(x) = ${vals[0]}; at x = ${a}, p(x) = ${vals[1]}; at x = ${a + 1}, p(x) = ${vals[2]}. Identify one zero from the table and state why the other zero does not show in the table.`,
        `x = ${a} पर p(x) = 0 है, इसलिए ${a} शून्यक है। दूसरा शून्यक ${b} तालिका के x-मानों में है ही नहीं, इसलिए वह तालिका में नहीं दिखता — तालिका केवल दिए गए बिंदुओं की जानकारी देती है।`,
        `At x = ${a}, p(x) = 0, so ${a} is a zero. The other zero ${b} is not among the table's x-values, so it does not appear — a table only gives information at the listed points.`);
    },
    (r) => {
      const a = ri(r, -12, 12) || 5; let b = ri(r, -12, 12) || -7; if (b === a) b += 3;
      return mk("ch02-zeros-coeff", "table-graph", `शून्यक ${a}, ${b}; योग ${a + b}`,
        `आलेख x-अक्ष को (${a}, 0) और (${b}, 0) पर काटता है और ऊपर की ओर खुलता है। शून्यक और उनका योग आलेख से पढ़िए, और बताइए कि x² का गुणांक धनात्मक क्यों है।`,
        `A graph cuts the x-axis at (${a}, 0) and (${b}, 0) and opens upward. Read the zeroes and their sum from the graph, and state why the coefficient of x² is positive.`,
        `कटान-बिंदुओं के x-निर्देशांक ही शून्यक हैं: ${a} और ${b}, योग ${a + b}। ऊपर खुलने वाले परवलय में x² का गुणांक धनात्मक होता है।`,
        `The x-coordinates of the intersection points are the zeroes: ${a} and ${b}, with sum ${a + b}. For an upward-opening parabola the coefficient of x² is positive.`);
    },
    (r) => {
      const a = ri(r, 2, 8), b = ri(r, -10, 10) || 4, c = ri(r, -15, 15) || 6;
      const v0 = c, v1 = a + b + c, v2 = 4 * a + 2 * b + c;
      return mk("ch02-zeros-meaning", "table-graph", `p(0) = ${c}, दूसरा अंतर ${2 * a}`,
        `तालिका में p(0) = ${v0}, p(1) = ${v1}, p(2) = ${v2} है, जहाँ p(x) = ${poly2(a, b, c)}। तालिका से p(0) पढ़िए, क्रमागत अंतर निकालिए और दिखाइए कि दूसरा अंतर स्थिर है — यह द्विघात की पहचान क्यों है?`,
        `A table gives p(0) = ${v0}, p(1) = ${v1}, p(2) = ${v2}, where p(x) = ${poly2(a, b, c)}. Read p(0) from the table, find the successive differences, and show the second difference is constant — why is that the mark of a quadratic?`,
        `p(0) = ${c} (अचर पद)। अंतर: ${v1} − ${v0} = ${v1 - v0} और ${v2} − ${v1} = ${v2 - v1}; दूसरा अंतर ${2 * a} है। द्विघात में दूसरा अंतर हमेशा 2a स्थिर रहता है, रैखिक में पहला अंतर स्थिर होता है।`,
        `p(0) = ${c}, the constant term. Differences: ${v1} − ${v0} = ${v1 - v0} and ${v2} − ${v1} = ${v2 - v1}; the second difference is ${2 * a}. For a quadratic the second difference is constantly 2a, while for a linear polynomial the first difference is constant.`);
    },
    (r) => {
      const a = ri(r, -10, 10) || 4; let b = ri(r, -10, 10) || -6; if (b === a) b += 5;
      return mk("ch02-zeros-meaning", "table-graph", `शून्यक ${a} (दोहरा) और ${b}`,
        `आलेख x = ${a} पर x-अक्ष को छूकर लौट आता है और x = ${b} पर उसे काटता है। बहुपद के शून्यक लिखिए और बताइए कि छूने वाला बिंदु दोहरा शून्यक क्यों कहलाता है।`,
        `A graph touches the x-axis at x = ${a} and turns back, and crosses it at x = ${b}. Write the zeroes of the polynomial and explain why the touching point is called a repeated zero.`,
        `शून्यक ${a} और ${b} हैं। छूने पर चिह्न नहीं बदलता, जो (x ${sgn(-a)})² जैसे वर्ग गुणनखंड से होता है — इसलिए ${a} दोहरा शून्यक है, जबकि ${b} पर चिह्न बदलता है।`,
        `The zeroes are ${a} and ${b}. At a touch the sign does not change, which comes from a squared factor like (x ${sgn(-a)})² — so ${a} is a repeated zero, while the sign changes at ${b}.`);
    },
    (r) => {
      const a = ri(r, 3, 15), b = ri(r, 3, 15);
      return mk("ch02-zeros-meaning", "table-graph", `${a} और ${b} के बीच ऋणात्मक`,
        `p(x) = (x − ${a})(x − ${b}) के चिह्न की तालिका बनाइए: x < ${Math.min(a, b)}, दोनों शून्यकों के बीच, और x > ${Math.max(a, b)} पर p(x) का चिह्न क्या होगा? हर हिस्से का कारण गुणनखंडों के चिह्न से दीजिए।`,
        `Make a sign table for p(x) = (x − ${a})(x − ${b}): what is the sign of p(x) for x < ${Math.min(a, b)}, between the two zeroes, and for x > ${Math.max(a, b)}? Justify each part from the signs of the factors.`,
        `दोनों शून्यकों से छोटे x पर दोनों गुणनखंड ऋणात्मक, गुणनफल धनात्मक। बीच में एक धनात्मक, एक ऋणात्मक, गुणनफल ऋणात्मक। दोनों से बड़े x पर दोनों धनात्मक, गुणनफल धनात्मक।`,
        `Below both zeroes both factors are negative, so the product is positive. Between them one factor is positive and the other negative, so the product is negative. Above both, both factors are positive and the product is positive.`);
    },
    (r) => {
      const a = ri(r, 2, 15), b = ri(r, 2, 15);
      const lo = Math.min(a, b), hi = Math.max(a, b);
      return mk("ch02-zeros-meaning", "table-graph", `${lo} < x < ${hi} पर धनात्मक`,
        `नीचे की ओर खुलने वाला परवलय x-अक्ष को x = ${a} और x = ${b} पर काटता है। आलेख पढ़कर बताइए कि बहुपद किन x मानों पर धनात्मक और किन पर ऋणात्मक है।`,
        `A downward-opening parabola cuts the x-axis at x = ${a} and x = ${b}. Reading the graph, state for which x-values the polynomial is positive and for which negative.`,
        `नीचे खुलने पर आलेख दोनों कटानों के बीच अक्ष के ऊपर रहता है: ${lo} < x < ${hi} पर धनात्मक, और बाहर (x < ${lo} या x > ${hi}) ऋणात्मक। शून्यकों पर मान शून्य है।`,
        `Opening downward, the graph stays above the axis between the intercepts: positive for ${lo} < x < ${hi}, and negative outside (x < ${lo} or x > ${hi}). At the zeroes the value is zero.`);
    },
    // ---- statement ----
    (r) => {
      const c = ri(r, 1, 50);
      return mk("ch02-zeros-meaning", "statement", `गलत; x² + ${c} का कोई वास्तविक शून्यक नहीं`,
        `कथन: "हर द्विघात बहुपद के दो वास्तविक शून्यक होते हैं।" p(x) = x² + ${c} से जाँचकर कथन का निर्णय कीजिए और सही बात लिखिए।`,
        `Statement: "Every quadratic polynomial has two real zeroes." Test it with p(x) = x² + ${c}, decide the statement, and write the correct fact.`,
        `गलत। x² + ${c} ≥ ${c} > 0 हमेशा, इसलिए इसका कोई वास्तविक शून्यक नहीं और आलेख x-अक्ष को नहीं काटता। सही बात: द्विघात के अधिकतम दो वास्तविक शून्यक होते हैं, शून्य भी हो सकते हैं।`,
        `False. x² + ${c} ≥ ${c} > 0 always, so it has no real zero and its graph never meets the x-axis. The correct fact: a quadratic has at most two real zeroes, possibly none.`);
    },
    (r) => {
      const k = ri(r, 2, 20);
      return mk("ch02-zeros-meaning", "statement", `सही है; हर x शून्यक है`,
        `कथन: "शून्य बहुपद p(x) = 0 का हर वास्तविक संख्या शून्यक होती है।" x = ${k} और x = ${-k} रखकर जाँचिए और कथन का निर्णय कीजिए। इसकी घात के बारे में क्या कहा जाता है?`,
        `Statement: "Every real number is a zero of the zero polynomial p(x) = 0." Test with x = ${k} and x = ${-k} and decide the statement. What is said about its degree?`,
        `सही है। p(${k}) = 0 और p(${-k}) = 0, बल्कि हर x पर मान 0 है, इसलिए हर संख्या शून्यक है। शून्य बहुपद की घात अपरिभाषित मानी जाती है।`,
        `True. p(${k}) = 0 and p(${-k}) = 0; in fact the value is 0 for every x, so every number is a zero. The degree of the zero polynomial is taken as not defined.`);
    },
    (r) => {
      const a = ri(r, 2, 12), b = ri(r, 2, 12);
      return mk("ch02-zeros-coeff", "statement", `गलत; योग ${a + b} है`,
        `कथन: "शून्यकों का योग b/a होता है।" p(x) = ${poly2(1, -(a + b), a * b)} से जाँचकर कथन का निर्णय कीजिए और सही सूत्र लिखिए।`,
        `Statement: "The sum of the zeroes is b/a." Test it with p(x) = ${poly2(1, -(a + b), a * b)}, decide the statement, and write the correct formula.`,
        `गलत। यहाँ b/a = ${-(a + b)}, पर शून्यक ${a} और ${b} का योग ${a + b} है। सही सूत्र योग = −b/a है।`,
        `False. Here b/a = ${-(a + b)}, but the zeroes ${a} and ${b} sum to ${a + b}. The correct formula is sum = −b/a.`);
    },
    (r) => {
      const a = ri(r, -12, 12) || 5, b = ri(r, -12, 12) || -3;
      return mk("ch02-zeros-meaning", "statement", `सही है`,
        `कथन: "यदि p(${a}) = 0 है तो (x ${sgn(-a)}) बहुपद का गुणनखंड होता है।" p(x) = ${poly2(1, -(a + b), a * b)} से जाँचिए और कथन का सामान्य कारण दीजिए।`,
        `Statement: "If p(${a}) = 0 then (x ${sgn(-a)}) is a factor of the polynomial." Test it with p(x) = ${poly2(1, -(a + b), a * b)} and give the general reason for the statement.`,
        `सही है। p(${a}) = 0 है और सच में p(x) = (x ${sgn(-a)})(x ${sgn(-b)})। सामान्यतः भाग देने पर शेषफल p(${a}) होता है; शेषफल शून्य हो तो भाजक गुणनखंड बन जाता है — यही गुणनखंड प्रमेय है।`,
        `True. p(${a}) = 0 and indeed p(x) = (x ${sgn(-a)})(x ${sgn(-b)}). In general the remainder on dividing by (x ${sgn(-a)}) is p(${a}); if the remainder is zero the divisor is a factor — this is the factor theorem.`);
    },
    (r) => {
      const a = ri(r, -10, 10) || 3, b = ri(r, 2, 12), c = ri(r, 2, 12);
      return mk("ch02-zeros-meaning", "statement", `सही है; एक शून्यक ${a} है`,
        `कथन: "हर त्रिघात बहुपद का कम-से-कम एक वास्तविक शून्यक होता है।" p(x) = (x ${sgn(-a)})(x² + ${b}x + ${b * b + c}) के उदाहरण और आलेख की सोच से कथन का निर्णय कीजिए।`,
        `Statement: "Every cubic polynomial has at least one real zero." Decide the statement using the example p(x) = (x ${sgn(-a)})(x² + ${b}x + ${b * b + c}) and graph thinking.`,
        `सही है। उदाहरण में x = ${a} शून्यक है। सामान्यतः त्रिघात का आलेख एक सिरे पर नीचे और दूसरे पर ऊपर जाता है, इसलिए बीच में x-अक्ष को काटना ही पड़ता है — कम-से-कम एक वास्तविक शून्यक मिलता है।`,
        `True. In the example x = ${a} is a zero. In general a cubic graph goes down at one end and up at the other, so it must cross the x-axis in between — at least one real zero exists.`);
    },
    (r) => {
      const a = ri(r, 2, 15), b = ri(r, 2, 15);
      return mk("ch02-zeros-coeff", "statement", `सही है; गुणनफल ${-a * b} ऋणात्मक`,
        `कथन: "यदि शून्यकों का गुणनफल ऋणात्मक है तो शून्यक विपरीत चिह्नों के होते हैं।" p(x) = ${poly2(1, b - a, -a * b)} से जाँचिए और सामान्य कारण दीजिए।`,
        `Statement: "If the product of the zeroes is negative, the zeroes have opposite signs." Test it with p(x) = ${poly2(1, b - a, -a * b)} and give a general reason.`,
        `सही है। यहाँ शून्यक ${a} और ${-b} हैं, गुणनफल ${-a * b} ऋणात्मक और चिह्न विपरीत हैं। दो संख्याओं का गुणनफल ऋणात्मक तभी होता है जब एक धनात्मक और दूसरी ऋणात्मक हो।`,
        `True. Here the zeroes are ${a} and ${-b}, with product ${-a * b} negative and opposite signs. A product of two numbers is negative exactly when one is positive and the other negative.`);
    },
  ],
  // ================= ch03 Pair of Linear Equations =================
  ch03: [
    // ---- direct ----
    (r) => {
      const x = ri(r, -9, 12), y = ri(r, -9, 12);
      const a1 = ri(r, 2, 7), b1 = ri(r, 2, 7), a2 = ri(r, 2, 7), b2 = -ri(r, 2, 7);
      const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
      return mk("ch03-elim", "direct", `x = ${x}, y = ${y}`,
        `विलोपन विधि से हल कीजिए: ${eq2(a1, b1, c1)} और ${eq2(a2, b2, c2)}। पहले बताइए कि y को हटाने के लिए समीकरणों को किन संख्याओं से गुणा करेंगे।`,
        `Solve by elimination: ${eq2(a1, b1, c1)} and ${eq2(a2, b2, c2)}. First state by what numbers you will multiply the equations to eliminate y.`,
        `y के गुणांक ${b1} और ${b2} हैं; पहले समीकरण को ${-b2} और दूसरे को ${b1} से गुणा करके जोड़ने पर y हट जाता है और x = ${x} मिलता है। किसी एक समीकरण में रखने पर y = ${y}।`,
        `The y-coefficients are ${b1} and ${b2}; multiplying the first equation by ${-b2} and the second by ${b1} and adding eliminates y, giving x = ${x}. Substituting in either equation gives y = ${y}.`);
    },
    (r) => {
      const x = ri(r, -8, 12), m = ri(r, 2, 6), c = ri(r, -10, 15);
      const y = m * x + c, a = ri(r, 2, 8), b = ri(r, 2, 8), d = a * x + b * y;
      return mk("ch03-subst", "direct", `x = ${x}, y = ${y}`,
        `प्रतिस्थापन विधि से हल कीजिए: y = ${lin(m, c)} और ${eq2(a, b, d)}। प्रतिस्थापन के बाद बनी एक-चर समीकरण भी लिखिए।`,
        `Solve by substitution: y = ${lin(m, c)} and ${eq2(a, b, d)}. Also write the one-variable equation formed after substitution.`,
        `y का मान रखने पर ${a}x + ${b}(${lin(m, c)}) = ${d}, यानी ${a + b * m}x = ${d - b * c}, इसलिए x = ${x}। तब y = ${m}×${x} ${sgn(c)} = ${y}।`,
        `Substituting y gives ${a}x + ${b}(${lin(m, c)}) = ${d}, i.e. ${a + b * m}x = ${d - b * c}, so x = ${x}. Then y = ${m}×${x} ${sgn(c)} = ${y}.`);
    },
    (r) => {
      const a = pick(r, [2, 3, 4, 5, 6]), b = pick(r, [2, 3, 4, 5, 6, 7]);
      const k = ri(r, 2, 12), c = a * b * k;
      return mk("ch03-graph", "direct", `x-अंतःखंड ${b * k}, y-अंतःखंड ${a * k}`,
        `रेखा ${eq2(a, b, c)} के x-अंतःखंड और y-अंतःखंड निकालिए — अर्थात आलेख अक्षों को किन बिंदुओं पर काटता है।`,
        `Find the x-intercept and y-intercept of the line ${eq2(a, b, c)} — that is, where its graph cuts the axes.`,
        `y = 0 रखने पर ${a}x = ${c}, x = ${b * k} — बिंदु (${b * k}, 0)। x = 0 रखने पर ${b}y = ${c}, y = ${a * k} — बिंदु (0, ${a * k})।`,
        `Putting y = 0 gives ${a}x = ${c}, x = ${b * k} — the point (${b * k}, 0). Putting x = 0 gives ${b}y = ${c}, y = ${a * k} — the point (0, ${a * k}).`);
    },
    (r) => {
      const x = ri(r, -10, 15), y = ri(r, -10, 15);
      const a1 = ri(r, 2, 8), b1 = ri(r, 2, 8), a2 = ri(r, 2, 8), b2 = ri(r, 2, 8);
      const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y + ri(r, 3, 20);
      return mk("ch03-graph", "direct", `केवल पहली समीकरण संतुष्ट होती है`,
        `जाँचिए कि बिंदु (${x}, ${y}) समीकरणों ${eq2(a1, b1, c1)} और ${eq2(a2, b2, c2)} में से किन्हें संतुष्ट करता है। क्या यह युग्म का हल है? कारण दीजिए।`,
        `Check which of the equations ${eq2(a1, b1, c1)} and ${eq2(a2, b2, c2)} the point (${x}, ${y}) satisfies. Is it a solution of the pair? Give a reason.`,
        `पहली में बायाँ पक्ष ${a1}×${x} + ${b1}×${y} = ${c1} है — संतुष्ट। दूसरी में बायाँ पक्ष ${a2 * x + b2 * y} ≠ ${c2} — संतुष्ट नहीं। हल को दोनों समीकरण संतुष्ट करने होते हैं, इसलिए यह हल नहीं है।`,
        `In the first, the left side is ${a1}×${x} + ${b1}×${y} = ${c1} — satisfied. In the second it is ${a2 * x + b2 * y} ≠ ${c2} — not satisfied. A solution must satisfy both equations, so this is not a solution.`);
    },
    (r) => {
      const x = ri(r, 5, 40), y = ri(r, 2, 35);
      return mk("ch03-elim", "direct", `x = ${x}, y = ${y}`,
        `हल कीजिए: x + y = ${x + y} और x − y = ${x - y}। जोड़ने और घटाने दोनों चरण दिखाइए।`,
        `Solve: x + y = ${x + y} and x − y = ${x - y}. Show both the adding and subtracting steps.`,
        `जोड़ने पर 2x = ${2 * x}, x = ${x}। घटाने पर 2y = ${2 * y}, y = ${y}। जाँच: ${x} + ${y} = ${x + y} और ${x} − ${y} = ${x - y}।`,
        `Adding gives 2x = ${2 * x}, so x = ${x}. Subtracting gives 2y = ${2 * y}, so y = ${y}. Check: ${x} + ${y} = ${x + y} and ${x} − ${y} = ${x - y}.`);
    },
    (r) => {
      const a1 = ri(r, 2, 9), b1 = ri(r, 2, 9), k = ri(r, 2, 6);
      const a2 = a1 * k, b2 = b1 * k, c1 = ri(r, 5, 40), c2 = c1 * k + ri(r, 2, 15);
      return mk("ch03-graph", "direct", `कोई हल नहीं (समांतर रेखाएँ)`,
        `समीकरणों ${eq2(a1, b1, c1)} और ${eq2(a2, b2, c2)} के हल की प्रकृति अनुपातों से बताइए — अद्वितीय हल, कोई हल नहीं, या अनंत हल?`,
        `State the nature of solutions of ${eq2(a1, b1, c1)} and ${eq2(a2, b2, c2)} using ratios — unique solution, no solution, or infinitely many?`,
        `a₁/a₂ = ${a1}/${a2} = 1/${k} और b₁/b₂ = 1/${k} बराबर हैं, पर c₁/c₂ = ${c1}/${c2} इससे अलग है। रेखाएँ समांतर हैं, इसलिए कोई हल नहीं है।`,
        `a₁/a₂ = ${a1}/${a2} = 1/${k} and b₁/b₂ = 1/${k} are equal, but c₁/c₂ = ${c1}/${c2} differs. The lines are parallel, so there is no solution.`);
    },
    // ---- reverse ----
    (r) => {
      const x = pick(r, [-8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8, 10]);
      const y = ri(r, -10, 15), k = ri(r, 2, 12), b = ri(r, 2, 9);
      const c = k * x + b * y;
      return mk("ch03-subst", "reverse", `k = ${k}`,
        `समीकरण kx + ${b}y = ${c} का एक हल x = ${x}, y = ${y} है। k निकालिए और बताइए कि हल रखने से समीकरण k में एक-चर समीकरण क्यों बन जाती है।`,
        `One solution of the equation kx + ${b}y = ${c} is x = ${x}, y = ${y}. Find k and explain why substituting the solution turns it into a one-variable equation in k.`,
        `हल रखने पर k×${x} + ${b}×${y} = ${c}, यानी ${x}k = ${c - b * y}, इसलिए k = ${k}। x, y ज्ञात संख्याएँ बन जाते हैं, अज्ञात केवल k रहता है।`,
        `Substituting gives k×${x} + ${b}×${y} = ${c}, i.e. ${x}k = ${c - b * y}, so k = ${k}. The x and y become known numbers, leaving k as the only unknown.`);
    },
    (r) => {
      const x = ri(r, -10, 15), y = ri(r, -10, 15);
      const a = ri(r, 2, 9), b = ri(r, 2, 9), c = a * x + b * y;
      return mk("ch03-elim", "reverse", `${eq2(a, b, c)}`,
        `एक रैखिक समीकरण में x का गुणांक ${a} और y का गुणांक ${b} है, और उसका एक हल (${x}, ${y}) है। समीकरण का अचर पद निकालकर पूरी समीकरण लिखिए।`,
        `A linear equation has x-coefficient ${a}, y-coefficient ${b}, and one solution (${x}, ${y}). Find its constant term and write the full equation.`,
        `अचर पद = ${a}×${x} + ${b}×${y} = ${c}। समीकरण ${eq2(a, b, c)} है, और (${x}, ${y}) रखने पर दोनों पक्ष बराबर होते हैं।`,
        `The constant term is ${a}×${x} + ${b}×${y} = ${c}. The equation is ${eq2(a, b, c)}, and substituting (${x}, ${y}) makes both sides equal.`);
    },
    (r) => {
      const p = ri(r, 3, 30), q = ri(r, 3, 30);
      return mk("ch03-graph", "reverse", `x/${p} + y/${q} = 1, अर्थात ${eq2(q, p, p * q)}`,
        `एक रेखा x-अक्ष को (${p}, 0) और y-अक्ष को (0, ${q}) पर काटती है। रेखा की समीकरण अंतःखंड रूप में और सामान्य रूप में लिखिए।`,
        `A line cuts the x-axis at (${p}, 0) and the y-axis at (0, ${q}). Write the equation of the line in intercept form and in general form.`,
        `अंतःखंड रूप x/${p} + y/${q} = 1 है। ${p * q} से गुणा करने पर सामान्य रूप ${eq2(q, p, p * q)} मिलता है। दोनों बिंदु रखने पर जाँच हो जाती है।`,
        `The intercept form is x/${p} + y/${q} = 1. Multiplying by ${p * q} gives the general form ${eq2(q, p, p * q)}. Both points satisfy it, which checks the answer.`);
    },
    (r) => {
      const a1 = ri(r, 2, 9), b1 = ri(r, 2, 9), k = ri(r, 2, 7);
      const c1 = ri(r, 4, 35), c2 = ri(r, 4, 60);
      return mk("ch03-graph", "reverse", `k = ${b1 * k}`,
        `रेखाएँ ${eq2(a1, b1, c1)} और ${eq2(a1 * k, 0, c2).replace("+ 0y", "+ ky")} समांतर हैं। k निकालिए — समांतर होने की अनुपात-शर्त उल्टी चलाइए।`,
        `The lines ${eq2(a1, b1, c1)} and ${eq2(a1 * k, 0, c2).replace("+ 0y", "+ ky")} are parallel. Find k by running the ratio condition for parallel lines in reverse.`,
        `समांतर रेखाओं के लिए a₁/a₂ = b₁/b₂: ${a1}/${a1 * k} = ${b1}/k, यानी 1/${k} = ${b1}/k, इसलिए k = ${b1 * k}।`,
        `For parallel lines a₁/a₂ = b₁/b₂: ${a1}/${a1 * k} = ${b1}/k, i.e. 1/${k} = ${b1}/k, so k = ${b1 * k}.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 4, 40), k = ri(r, 2, 8);
      return mk("ch03-graph", "reverse", `k = ${k}, m = ${c * k}`,
        `समीकरण ${eq2(a, b, c)} और ${eq2(a * k, b * k, 0).replace("= 0", "= m")} संपाती (एक ही रेखा) हैं, जहाँ दूसरी समीकरण ${a * k}x + ${b * k}y = m के रूप की है और गुणक k है। k और m निकालिए।`,
        `The equations ${eq2(a, b, c)} and ${a * k}x + ${b * k}y = m are coincident (the same line), where the second is obtained with multiplier k. Find k and m.`,
        `x के गुणांकों से गुणक k = ${a * k}/${a} = ${k}। संपाती होने के लिए अचर पद भी उसी गुणक से बढ़ेगा: m = ${k} × ${c} = ${c * k}।`,
        `From the x-coefficients the multiplier is k = ${a * k}/${a} = ${k}. For coincidence the constant must scale by the same factor: m = ${k} × ${c} = ${c * k}.`);
    },
    (r) => {
      const x = ri(r, 20, 80), y = ri(r, 2, 19);
      return mk("ch03-word", "reverse", `संख्याएँ ${x} और ${y}`,
        `दो संख्याओं का योग ${x + y} और अंतर ${x - y} दिया है (बड़ी संख्या पहले)। संख्याएँ निकालिए और बताइए कि योग-अंतर से संख्याएँ निकालने का छोटा सूत्र क्या बनता है।`,
        `The sum of two numbers is ${x + y} and their difference is ${x - y} (larger first). Find the numbers and state the short formula for getting numbers from sum and difference.`,
        `बड़ी संख्या = (योग + अंतर)/2 = (${x + y} + ${x - y})/2 = ${x}। छोटी संख्या = (योग − अंतर)/2 = ${y}।`,
        `The larger number is (sum + difference)/2 = (${x + y} + ${x - y})/2 = ${x}. The smaller is (sum − difference)/2 = ${y}.`);
    },
    // ---- mistake ----
    (r) => {
      const x = ri(r, 2, 15), y = ri(r, 2, 15);
      const a = ri(r, 2, 7), b = ri(r, 2, 7);
      const c1 = a * x + b * y, c2 = a * x - b * y;
      const [nh, ne] = nm(r);
      return mk("ch03-elim", "mistake", `x = ${x}, y = ${y}`,
        `${nh} ने ${eq2(a, b, c1)} और ${eq2(a, -b, c2)} को घटाकर y हटाने की कोशिश की और गलत उत्तर पाया। गलती बताइए — जोड़ना चाहिए या घटाना — और सही हल निकालिए।`,
        `${ne} subtracted ${eq2(a, b, c1)} and ${eq2(a, -b, c2)} to eliminate y and got a wrong answer. State the mistake — should they be added or subtracted — and find the correct solution.`,
        `y के गुणांक ${b} और ${-b} विपरीत चिह्नों के हैं, इसलिए जोड़ने पर y हटता है, घटाने पर दोगुना हो जाता है। जोड़ने पर ${2 * a}x = ${c1 + c2}, x = ${x}, फिर y = ${y}।`,
        `The y-coefficients ${b} and ${-b} have opposite signs, so adding eliminates y while subtracting doubles it. Adding gives ${2 * a}x = ${c1 + c2}, x = ${x}, and then y = ${y}.`);
    },
    (r) => {
      const x = ri(r, 2, 15), m = ri(r, 2, 6), c = ri(r, 3, 20);
      const y = m * x - c, a = ri(r, 2, 8), b = ri(r, 2, 8), d = a * x + b * y;
      const [nh, ne] = nm(r);
      return mk("ch03-subst", "mistake", `x = ${x}, y = ${y}`,
        `y = ${m}x − ${c} को ${eq2(a, b, d)} में रखते हुए ${nh} ने ${a}x + ${b}×${m}x − ${c} = ${d} लिखा। कोष्ठक की गलती पकड़िए और सही हल निकालिए।`,
        `Substituting y = ${m}x − ${c} into ${eq2(a, b, d)}, ${ne} wrote ${a}x + ${b}×${m}x − ${c} = ${d}. Spot the bracket mistake and find the correct solution.`,
        `${b} पूरे (${m}x − ${c}) से गुणा होगा: ${b}(${m}x − ${c}) = ${b * m}x − ${b * c}, केवल ${c} नहीं घटेगा। सही समीकरण ${a + b * m}x = ${d + b * c} से x = ${x}, y = ${y}।`,
        `${b} multiplies the whole (${m}x − ${c}): ${b}(${m}x − ${c}) = ${b * m}x − ${b * c}; it is not just ${c} subtracted. The correct equation ${a + b * m}x = ${d + b * c} gives x = ${x}, y = ${y}.`);
    },
    (r) => {
      const a1 = ri(r, 2, 8), b1 = ri(r, 2, 8), k = ri(r, 2, 6);
      const a2 = a1 * k, b2 = b1 * k + ri(r, 1, 5);
      const c1 = ri(r, 5, 40), c2 = ri(r, 5, 60);
      const [nh, ne] = nm(r);
      return mk("ch03-graph", "mistake", `अद्वितीय हल है`,
        `${nh} ने ${eq2(a1, b1, c1)} और ${eq2(a2, b2, c2)} को समांतर कहा, क्योंकि a₁/a₂ और b₁/b₂ "लगभग बराबर" लगे। अनुपात ठीक-ठीक निकालकर गलती दिखाइए और हल की प्रकृति बताइए।`,
        `${ne} called ${eq2(a1, b1, c1)} and ${eq2(a2, b2, c2)} parallel because a₁/a₂ and b₁/b₂ looked "almost equal". Compute the ratios exactly, show the mistake, and state the nature of the solution.`,
        `a₁/a₂ = ${a1}/${a2} = ${frac(a1, a2)} और b₁/b₂ = ${b1}/${b2} = ${frac(b1, b2)} — बराबर नहीं हैं। "लगभग बराबर" समांतर नहीं होता; अनुपात अलग हैं, इसलिए अद्वितीय हल है।`,
        `a₁/a₂ = ${a1}/${a2} = ${frac(a1, a2)} and b₁/b₂ = ${b1}/${b2} = ${frac(b1, b2)} — not equal. "Almost equal" is not parallel; the ratios differ, so there is a unique solution.`);
    },
    (r) => {
      const a = pick(r, [2, 3, 4, 5]), b = pick(r, [3, 4, 5, 6, 7]);
      const k = ri(r, 2, 10), c = a * b * k;
      const [nh, ne] = nm(r);
      return mk("ch03-graph", "mistake", `x-अंतःखंड ${b * k}, y-अंतःखंड ${a * k}`,
        `रेखा ${eq2(a, b, c)} के अंतःखंड ${nh} ने x-अंतःखंड ${a * k} और y-अंतःखंड ${b * k} लिखे — उलटे। गलती समझाइए और सही अंतःखंड निकालिए।`,
        `For the line ${eq2(a, b, c)}, ${ne} wrote x-intercept ${a * k} and y-intercept ${b * k} — swapped. Explain the mistake and find the correct intercepts.`,
        `x-अंतःखंड के लिए y = 0 रखते हैं: ${a}x = ${c} से x = ${b * k}। y-अंतःखंड के लिए x = 0: ${b}y = ${c} से y = ${a * k}। जिस चर को शून्य रखा, अंतःखंड दूसरे अक्ष पर मिलता है।`,
        `For the x-intercept put y = 0: ${a}x = ${c} gives x = ${b * k}. For the y-intercept put x = 0: ${b}y = ${c} gives y = ${a * k}. The intercept lies on the axis of the variable you did not set to zero.`);
    },
    (r) => {
      const x = ri(r, 2, 15), y = ri(r, 2, 15);
      const a1 = ri(r, 2, 7), b1 = ri(r, 2, 7), a2 = ri(r, 2, 7), b2 = ri(r, 2, 7);
      const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
      const [nh, ne] = nm(r);
      return mk("ch03-elim", "mistake", `हल (${x}, ${y}) है, (${x + 1}, ${y}) नहीं`,
        `${nh} ने उत्तर (${x + 1}, ${y}) केवल पहली समीकरण ${eq2(a1, b1, c1)} में रखकर जाँचा और सही मान लिया, जबकि युग्म की दूसरी समीकरण ${eq2(a2, b2, c2)} है। दिखाइए कि उत्तर गलत है और सही हल निकालिए।`,
        `${ne} checked the answer (${x + 1}, ${y}) only in the first equation ${eq2(a1, b1, c1)} and accepted it, while the pair's second equation is ${eq2(a2, b2, c2)}. Show the answer is wrong and find the correct solution.`,
        `(${x + 1}, ${y}) पहली समीकरण में भी ${a1 * (x + 1) + b1 * y} देता है, ${c1} नहीं — जाँच ही गलत हुई। सही हल (${x}, ${y}) है, जो दोनों समीकरणों को संतुष्ट करता है। हल की जाँच हमेशा दोनों समीकरणों में करनी चाहिए।`,
        `(${x + 1}, ${y}) gives ${a1 * (x + 1) + b1 * y} even in the first equation, not ${c1} — the check itself was wrong. The correct solution is (${x}, ${y}), satisfying both equations. A solution must always be checked in both.`);
    },
    (r) => {
      const x = ri(r, 2, 12), y = ri(r, 2, 12);
      const a = ri(r, 2, 7), b = ri(r, 2, 7), c = a * x + b * y, k = ri(r, 2, 6);
      const [nh, ne] = nm(r);
      return mk("ch03-elim", "mistake", `${eq2(a * k, b * k, c * k)}`,
        `विलोपन में ${nh} ने समीकरण ${eq2(a, b, c)} को ${k} से गुणा करते हुए केवल बायाँ पक्ष गुणा किया: ${a * k}x + ${b * k}y = ${c}। गलती समझाइए और सही गुणित समीकरण लिखिए।`,
        `During elimination, ${ne} multiplied the equation ${eq2(a, b, c)} by ${k} but multiplied only the left side: ${a * k}x + ${b * k}y = ${c}. Explain the mistake and write the correctly multiplied equation.`,
        `समीकरण के दोनों पक्षों को एक ही संख्या से गुणा करना होता है, वरना बराबरी टूट जाती है। सही रूप ${eq2(a * k, b * k, c * k)} है, जिसका हल वही (${x}, ${y}) रहता है।`,
        `Both sides of an equation must be multiplied by the same number, otherwise equality breaks. The correct form is ${eq2(a * k, b * k, c * k)}, which keeps the same solution (${x}, ${y}).`);
    },
    // ---- pattern ----
    (r) => {
      const s = ri(r, 10, 60);
      return mk("ch03-graph", "pattern", `(${s}, 0) से (0, ${s}) तक, योग हमेशा ${s}`,
        `x + y = ${s} के हल तालिका में हैं: (${s}, 0), (${s - 1}, 1), (${s - 2}, 2), …। पैटर्न बताइए — x एक घटने पर y कैसे बदलता है — और x = 0 पर हल लिखिए।`,
        `Solutions of x + y = ${s} are tabulated: (${s}, 0), (${s - 1}, 1), (${s - 2}, 2), …. State the pattern — how y changes when x decreases by one — and write the solution at x = 0.`,
        `x एक घटता है तो y एक बढ़ता है, ताकि योग ${s} बना रहे। x = 0 पर y = ${s}, हल (0, ${s}) — यही y-अंतःखंड है।`,
        `When x decreases by one, y increases by one, keeping the sum ${s}. At x = 0, y = ${s}, giving the solution (0, ${s}) — the y-intercept.`);
    },
    (r) => {
      const a = ri(r, 2, 8), b = ri(r, 2, 8), c = ri(r, 6, 40), t = ri(r, 2, 9);
      return mk("ch03-graph", "pattern", `समांतर रेखाएँ, अंतःखंड ${frac(c + t, a)} और ${frac(c + t, b)}`,
        `रेखाएँ ${eq2(a, b, c)} और ${eq2(a, b, c + t)} देखिए — केवल अचर पद बदला है। पैटर्न समझाइए: ये रेखाएँ आपस में कैसी हैं और दूसरी रेखा के अंतःखंड क्या हैं?`,
        `Look at the lines ${eq2(a, b, c)} and ${eq2(a, b, c + t)} — only the constant changed. Explain the pattern: how are these lines related, and what are the intercepts of the second line?`,
        `x और y के गुणांक समान हैं, इसलिए ढाल समान है — रेखाएँ समांतर हैं, केवल खिसकी हुई हैं। दूसरी रेखा के अंतःखंड x = ${frac(c + t, a)} और y = ${frac(c + t, b)} हैं।`,
        `The x and y coefficients are the same, so the slopes are equal — the lines are parallel, merely shifted. The second line's intercepts are x = ${frac(c + t, a)} and y = ${frac(c + t, b)}.`);
    },
    (r) => {
      const x = ri(r, 3, 20), y = ri(r, 3, 20), d = ri(r, 2, 15);
      return mk("ch03-elim", "pattern", `x = ${x + d}, y = ${y + d}`,
        `युग्म x + y = ${x + y}, x − y = ${x - y} का हल (${x}, ${y}) है। यदि योग ${2 * d} बढ़ा दिया जाए और अंतर वही रहे, तो नया हल पैटर्न से बताइए और कारण दीजिए।`,
        `The pair x + y = ${x + y}, x − y = ${x - y} has solution (${x}, ${y}). If the sum is increased by ${2 * d} while the difference stays the same, give the new solution from the pattern with a reason.`,
        `x = (योग + अंतर)/2 है; योग ${2 * d} बढ़ने से x, ${d} बढ़ता है। अंतर वही रहने के लिए y भी उतना ही, ${d}, बढ़ेगा: नया x = ${x + d}, नया y = ${y + d}।`,
        `x = (sum + difference)/2; increasing the sum by ${2 * d} raises x by ${d}. Computing both from sum and difference: the new x is ${x + d} and the new y is ${y + d}.`);
    },
    (r) => {
      const m = ri(r, 2, 8), c = ri(r, -10, 20), x0 = ri(r, 3, 15);
      return mk("ch03-graph", "pattern", `y = ${m * x0 + c}`,
        `रेखा y = ${lin(m, c)} पर बिंदुओं की तालिका है: x = 0 पर y = ${c}, x = 1 पर y = ${m + c}, x = 2 पर y = ${2 * m + c}। पैटर्न से x = ${x0} पर y निकालिए और बताइए कि हर चरण में y कितना बढ़ता है।`,
        `A table of points on the line y = ${lin(m, c)} gives: at x = 0, y = ${c}; at x = 1, y = ${m + c}; at x = 2, y = ${2 * m + c}. From the pattern find y at x = ${x0} and state how much y grows at each step.`,
        `हर चरण में y, ${m} बढ़ता है — यही रेखा की ढाल है। x = ${x0} पर y = ${c} + ${m}×${x0} = ${m * x0 + c}।`,
        `At each step y grows by ${m} — this is the slope of the line. At x = ${x0}, y = ${c} + ${m}×${x0} = ${m * x0 + c}.`);
    },
    (r) => {
      const s = ri(r, 20, 90), d = ri(r, 2, 18);
      const x = (s + d) / 2, y = (s - d) / 2;
      return mk("ch03-elim", "pattern", `x = ${fmt(x)}, y = ${fmt(y)}`,
        `पैटर्न जाँचिए: x + y और x − y दिए हों तो x दोनों का औसत होता है। x + y = ${s} और x − y = ${d} के लिए x और y निकालिए, और बताइए कि हल पूर्णांक कब होगा।`,
        `Check the pattern: given x + y and x − y, x is their average. For x + y = ${s} and x − y = ${d}, find x and y, and state when the solution will be in integers.`,
        `x = (${s} + ${d})/2 = ${fmt(x)} और y = (${s} − ${d})/2 = ${fmt(y)}। हल पूर्णांक तभी होगा जब योग और अंतर दोनों सम हों या दोनों विषम, ताकि उनका योग सम बने।`,
        `x = (${s} + ${d})/2 = ${fmt(x)} and y = (${s} − ${d})/2 = ${fmt(y)}. The solution is integral exactly when the sum and difference are both even or both odd, so their total is even.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 5, 45), k = ri(r, 3, 9);
      return mk("ch03-graph", "pattern", `संपाती, अनंत हल`,
        `पैटर्न देखिए: ${eq2(a, b, c)} को 2 से गुणा करने पर वही रेखा मिलती है। इसी से ${eq2(a, b, c)} और ${eq2(a * k, b * k, c * k)} के हल की प्रकृति बताइए और कारण दीजिए।`,
        `See the pattern: multiplying ${eq2(a, b, c)} by 2 gives the same line. From this, state the nature of solutions of ${eq2(a, b, c)} and ${eq2(a * k, b * k, c * k)} with a reason.`,
        `दूसरी समीकरण पहली की ${k} गुनी है — तीनों अनुपात बराबर हैं। दोनों एक ही रेखा हैं (संपाती), इसलिए रेखा का हर बिंदु हल है: अनंत हल।`,
        `The second equation is ${k} times the first — all three ratios are equal. Both are the same line (coincident), so every point of the line is a solution: infinitely many solutions.`);
    },
    // ---- real-life / word ----
    (r) => {
      const p = ri(r, 15, 90), q = ri(r, 10, 80);
      const a1 = ri(r, 2, 6), b1 = ri(r, 2, 6), a2 = ri(r, 2, 6), b2 = ri(r, 2, 6);
      if (a1 * b2 === a2 * b1) return mk("ch03-word", "real-life", `कलम ₹${p}, कॉपी ₹${q}`,
        `${a1} कलम और ${b1} कॉपियों का मूल्य ₹${a1 * p + b1 * q} है। एक कलम का मूल्य ₹${p} दिया हो तो एक कॉपी का मूल्य निकालिए और समीकरण बनाकर दिखाइए।`,
        `${a1} pens and ${b1} notebooks cost ₹${a1 * p + b1 * q}. If one pen costs ₹${p}, find the cost of one notebook, forming an equation.`,
        `कॉपी का मूल्य y मानने पर ${a1}×${p} + ${b1}y = ${a1 * p + b1 * q}, इसलिए ${b1}y = ${b1 * q} और y = ₹${q}।`,
        `Letting a notebook cost y, ${a1}×${p} + ${b1}y = ${a1 * p + b1 * q}, so ${b1}y = ${b1 * q} and y = ₹${q}.`);
      return mk("ch03-word", "real-life", `कलम ₹${p}, कॉपी ₹${q}`,
        `${a1} कलम और ${b1} कॉपियों का मूल्य ₹${a1 * p + b1 * q} है, जबकि ${a2} कलम और ${b2} कॉपियों का मूल्य ₹${a2 * p + b2 * q} है। एक कलम और एक कॉपी का मूल्य निकालिए।`,
        `${a1} pens and ${b1} notebooks cost ₹${a1 * p + b1 * q}, while ${a2} pens and ${b2} notebooks cost ₹${a2 * p + b2 * q}. Find the cost of one pen and one notebook.`,
        `कलम x और कॉपी y मानने पर ${eq2(a1, b1, a1 * p + b1 * q)} और ${eq2(a2, b2, a2 * p + b2 * q)}। विलोपन से x = ₹${p} और y = ₹${q} मिलता है, जो दोनों बिलों को संतुष्ट करता है।`,
        `Letting a pen cost x and a notebook y gives ${eq2(a1, b1, a1 * p + b1 * q)} and ${eq2(a2, b2, a2 * p + b2 * q)}. Elimination gives x = ₹${p} and y = ₹${q}, satisfying both bills.`);
    },
    (r) => {
      const son = ri(r, 5, 18), mult = ri(r, 3, 6), yrs = ri(r, 5, 25);
      const father = son * mult;
      return mk("ch03-word", "real-life", `पिता ${father} वर्ष, पुत्र ${son} वर्ष`,
        `पिता की वर्तमान आयु पुत्र की आयु की ${mult} गुनी है। ${yrs} वर्ष बाद पिता की आयु पुत्र की आयु से ${father + yrs - (son + yrs)} वर्ष अधिक होगी। दोनों की वर्तमान आयु समीकरण बनाकर निकालिए।`,
        `A father's present age is ${mult} times his son's age. After ${yrs} years the father will be ${father + yrs - (son + yrs)} years older than the son. Form equations and find their present ages.`,
        `पुत्र की आयु x और पिता की y मानने पर y = ${mult}x और आयु-अंतर हमेशा ${father - son} रहता है। y − x = ${father - son} और y = ${mult}x से x = ${son}, y = ${father}। आयु-अंतर समय के साथ नहीं बदलता।`,
        `Let the son's age be x and the father's y. Then y = ${mult}x and the age difference stays ${father - son} always. From y − x = ${father - son} and y = ${mult}x, x = ${son} and y = ${father}. The age difference never changes with time.`);
    },
    (r) => {
      const W = ri(r, 5, 35), d = ri(r, 2, 30), L = W + d;
      return mk("ch03-word", "real-life", `लंबाई ${L} मी, चौड़ाई ${W} मी`,
        `एक आयत का परिमाप ${2 * (L + W)} मीटर है और लंबाई चौड़ाई से ${d} मीटर अधिक है। लंबाई और चौड़ाई समीकरण-युग्म बनाकर निकालिए।`,
        `A rectangle has perimeter ${2 * (L + W)} m and its length is ${d} m more than its width. Form a pair of equations and find the length and width.`,
        `लंबाई x, चौड़ाई y मानने पर x + y = ${L + W} और x − y = ${d}। जोड़ने पर 2x = ${2 * L}, x = ${L} मीटर; y = ${W} मीटर।`,
        `Let length be x and width y. Then x + y = ${L + W} and x − y = ${d}. Adding, 2x = ${2 * L}, so x = ${L} m and y = ${W} m.`);
    },
    (r) => {
      const adult = ri(r, 20, 80), child = ri(r, 10, 60);
      const p = ri(r, 80, 300), q = ri(r, 40, 200);
      const n1 = adult + child, rev = adult * p + child * q;
      return mk("ch03-word", "real-life", `वयस्क ${adult}, बच्चे ${child}`,
        `एक शो में कुल ${n1} टिकट बिके। वयस्क टिकट ₹${p} और बच्चा टिकट ₹${q} है, कुल आय ₹${rev} हुई। वयस्कों और बच्चों की संख्या निकालिए।`,
        `A total of ${n1} tickets were sold for a show. An adult ticket costs ₹${p} and a child ticket ₹${q}, and total income was ₹${rev}. Find the numbers of adults and children.`,
        `वयस्क x, बच्चे y मानने पर x + y = ${n1} और ${p}x + ${q}y = ${rev}। पहली समीकरण को ${q} से गुणा करके घटाने पर x = ${adult}, फिर y = ${child}।`,
        `Let adults be x and children y. Then x + y = ${n1} and ${p}x + ${q}y = ${rev}. Multiplying the first by ${q} and subtracting gives x = ${adult}, then y = ${child}.`);
    },
    (r) => {
      const boat = ri(r, 8, 30), stream = ri(r, 2, 7);
      return mk("ch03-word", "real-life", `नाव ${boat} किमी/घंटा, धारा ${stream} किमी/घंटा`,
        `एक नाव धारा के अनुकूल ${boat + stream} किमी/घंटा और धारा के प्रतिकूल ${boat - stream} किमी/घंटा चलती है। शांत जल में नाव की चाल और धारा की चाल समीकरण बनाकर निकालिए।`,
        `A boat travels ${boat + stream} km/h downstream and ${boat - stream} km/h upstream. Form equations and find the speed of the boat in still water and the speed of the stream.`,
        `नाव की चाल x और धारा y मानने पर x + y = ${boat + stream}, x − y = ${boat - stream}। जोड़ने पर x = ${boat} किमी/घंटा, घटाने पर y = ${stream} किमी/घंटा।`,
        `Let the boat's speed be x and the stream's y. Then x + y = ${boat + stream} and x − y = ${boat - stream}. Adding gives x = ${boat} km/h and subtracting gives y = ${stream} km/h.`);
    },
    (r) => {
      const num = ri(r, 2, 30), den = num + ri(r, 2, 25), k = ri(r, 2, 9);
      return mk("ch03-word", "real-life", `भिन्न ${num}/${den}`,
        `एक भिन्न के अंश और हर का योग ${num + den} है, और हर अंश से ${den - num} अधिक है। भिन्न निकालिए। साथ में बताइए कि अंश-हर में ${k} जोड़ने पर नई भिन्न क्या होगी।`,
        `The numerator and denominator of a fraction sum to ${num + den}, and the denominator exceeds the numerator by ${den - num}. Find the fraction. Also state the new fraction when ${k} is added to both numerator and denominator.`,
        `अंश x, हर y मानने पर x + y = ${num + den}, y − x = ${den - num}। हल x = ${num}, y = ${den}, भिन्न ${num}/${den}। ${k} जोड़ने पर नई भिन्न ${num + k}/${den + k} होगी।`,
        `Let the numerator be x and denominator y. Then x + y = ${num + den} and y − x = ${den - num}. Solving, x = ${num}, y = ${den}, so the fraction is ${num}/${den}. Adding ${k} to both gives ${num + k}/${den + k}.`);
    },
    // ---- why-proof ----
    (r) => {
      const x = ri(r, -8, 15), y = ri(r, -8, 15);
      const a1 = ri(r, 2, 7), b1 = ri(r, 2, 7), a2 = ri(r, 2, 7), b2 = ri(r, 2, 7);
      const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
      return mk("ch03-elim", "why-proof", `योग-समीकरण भी (${x}, ${y}) से संतुष्ट`,
        `समझाइए कि विलोपन में दो समीकरणों को जोड़ने से हल क्यों नहीं बदलता। ${eq2(a1, b1, c1)} और ${eq2(a2, b2, c2)} के हल (${x}, ${y}) से जाँचकर दिखाइए कि योग-समीकरण भी उसी से संतुष्ट होती है।`,
        `Explain why adding two equations in elimination does not change the solution. Using the solution (${x}, ${y}) of ${eq2(a1, b1, c1)} and ${eq2(a2, b2, c2)}, show the sum-equation is also satisfied by it.`,
        `यदि दोनों समीकरण सत्य हैं तो उनके बाएँ पक्षों का योग दाएँ पक्षों के योग के बराबर होगा — बराबर राशियों को जोड़ने से बराबरी बनी रहती है। योग-समीकरण ${eq2(a1 + a2, b1 + b2, c1 + c2)} में (${x}, ${y}) रखने पर बायाँ पक्ष ${c1 + c2} आता है।`,
        `If both equations are true, the sum of their left sides equals the sum of their right sides — adding equal quantities preserves equality. Substituting (${x}, ${y}) in the sum-equation ${eq2(a1 + a2, b1 + b2, c1 + c2)} gives ${c1 + c2} on the left.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), k = ri(r, 2, 6);
      const c1 = ri(r, 5, 40), c2 = c1 * k + ri(r, 3, 20);
      return mk("ch03-graph", "why-proof", `कोई उभयनिष्ठ बिंदु नहीं`,
        `रेखाएँ ${eq2(a, b, c1)} और ${eq2(a * k, b * k, c2)} समांतर क्यों हैं और इनका कोई हल क्यों नहीं है? ढाल और अंतःखंड की भाषा में कारण दीजिए।`,
        `Why are the lines ${eq2(a, b, c1)} and ${eq2(a * k, b * k, c2)} parallel, and why do they have no solution? Give the reason in terms of slope and intercept.`,
        `दूसरी रेखा के x, y गुणांक पहली के ${k} गुने हैं, इसलिए ढाल समान है; पर अचर पद ${k} गुना नहीं है, इसलिए रेखा खिसकी हुई है — समांतर, कभी नहीं मिलती। उभयनिष्ठ बिंदु न होने से कोई हल नहीं।`,
        `The x and y coefficients of the second line are ${k} times those of the first, so the slopes are equal; but the constant is not ${k} times, so the line is shifted — parallel, never meeting. With no common point, there is no solution.`);
    },
    (r) => {
      const x = ri(r, -10, 15), y = ri(r, -10, 15);
      const a1 = ri(r, 2, 7), b1 = ri(r, 2, 7), a2 = ri(r, 2, 7), b2 = -ri(r, 2, 7);
      const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
      return mk("ch03-graph", "why-proof", `कटान-बिंदु (${x}, ${y})`,
        `आलेखीय विधि में दो रेखाओं का कटान-बिंदु ही हल क्यों होता है? ${eq2(a1, b1, c1)} और ${eq2(a2, b2, c2)} के उदाहरण से समझाइए।`,
        `In the graphical method, why is the intersection point of the two lines the solution? Explain with the example ${eq2(a1, b1, c1)} and ${eq2(a2, b2, c2)}.`,
        `पहली रेखा का हर बिंदु पहली समीकरण संतुष्ट करता है, दूसरी रेखा का हर बिंदु दूसरी। कटान-बिंदु दोनों रेखाओं पर है, इसलिए दोनों समीकरण संतुष्ट करता है — यहाँ वह बिंदु (${x}, ${y}) है।`,
        `Every point of the first line satisfies the first equation and every point of the second line satisfies the second. The intersection point lies on both lines, so it satisfies both equations — here that point is (${x}, ${y}).`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 5, 45), k = ri(r, 2, 8);
      return mk("ch03-graph", "why-proof", `अनंत हल`,
        `${eq2(a, b, c)} और ${eq2(a * k, b * k, c * k)} के अनंत हल क्यों हैं? दो अलग-अलग हल बनाकर दिखाइए।`,
        `Why do ${eq2(a, b, c)} and ${eq2(a * k, b * k, c * k)} have infinitely many solutions? Show this by constructing two different solutions.`,
        `दूसरी समीकरण पहली की ${k} गुनी है — एक ही रेखा। x = 0 पर y = ${frac(c, b)} और y = 0 पर x = ${frac(c, a)} दो अलग हल हैं; रेखा का हर बिंदु हल है, इसलिए अनंत हल हैं।`,
        `The second equation is ${k} times the first — the same line. x = 0 gives y = ${frac(c, b)} and y = 0 gives x = ${frac(c, a)}, two different solutions; every point of the line is a solution, so there are infinitely many.`);
    },
    (r) => {
      const x = ri(r, 2, 15), m = ri(r, 2, 7), c = ri(r, -10, 20);
      const y = m * x + c, a = ri(r, 2, 8), b = ri(r, 2, 8), d = a * x + b * y;
      return mk("ch03-subst", "why-proof", `x = ${x}, y = ${y}`,
        `प्रतिस्थापन विधि क्यों काम करती है — y = ${lin(m, c)} को ${eq2(a, b, d)} में रखना वैध क्यों है? हल निकालकर कारण लिखिए।`,
        `Why does substitution work — why is it valid to put y = ${lin(m, c)} into ${eq2(a, b, d)}? Find the solution and write the reason.`,
        `पहली समीकरण कहती है कि y और ${lin(m, c)} बराबर राशियाँ हैं; बराबर राशि की जगह दूसरी बराबर राशि रखना वैध है। रखने पर x = ${x} और y = ${y} मिलता है।`,
        `The first equation says y and ${lin(m, c)} are equal quantities; replacing a quantity by an equal one is valid. Substituting gives x = ${x} and y = ${y}.`);
    },
    (r) => {
      const a1 = ri(r, 2, 9), b1 = ri(r, 2, 9), a2 = ri(r, 2, 9), b2 = ri(r, 2, 9);
      const det = a1 * b2 - a2 * b1; const dc1 = ri(r, 5, 40), dc2 = ri(r, 5, 40);
      return mk("ch03-elim", "why-proof", det === 0 ? `a₁b₂ − a₂b₁ = 0, अद्वितीय हल नहीं` : `a₁b₂ − a₂b₁ = ${det} ≠ 0, अद्वितीय हल`,
        `युग्म ${eq2(a1, b1, dc1)} और ${eq2(a2, b2, dc2)} के लिए a₁b₂ − a₂b₁ निकालिए और बताइए कि इससे हल की प्रकृति कैसे तय होती है।`,
        `For the pair ${eq2(a1, b1, dc1)} and ${eq2(a2, b2, dc2)}, compute a₁b₂ − a₂b₁ and state how it decides the nature of the solution.`,
        `a₁b₂ − a₂b₁ = ${a1}×${b2} − ${a2}×${b1} = ${det}। ${det === 0 ? "यह शून्य है, इसलिए अनुपात a₁/a₂ = b₁/b₂ हैं और अद्वितीय हल नहीं है।" : "यह शून्य नहीं है, इसलिए a₁/a₂ ≠ b₁/b₂, रेखाएँ काटती हैं और अद्वितीय हल है।"}`,
        `a₁b₂ − a₂b₁ = ${a1}×${b2} − ${a2}×${b1} = ${det}. ${det === 0 ? "It is zero, so a₁/a₂ = b₁/b₂ and there is no unique solution." : "It is non-zero, so a₁/a₂ ≠ b₁/b₂, the lines intersect and there is a unique solution."}`);
    },
    // ---- two-concept ----
    (r) => {
      const x = ri(r, 3, 20), y = ri(r, 3, 20);
      return mk("ch03-elim", "two-concept", `x = ${x}, y = ${y}; xy = ${x * y}`,
        `x + y = ${x + y} और x − y = ${x - y} हल कीजिए, फिर xy का मान निकालिए। यह भी दिखाइए कि (x+y)² − (x−y)² = 4xy से वही मान आता है।`,
        `Solve x + y = ${x + y} and x − y = ${x - y}, then find xy. Also show that (x+y)² − (x−y)² = 4xy gives the same value.`,
        `हल x = ${x}, y = ${y}, इसलिए xy = ${x * y}। जाँच: (${x + y})² − (${x - y})² = ${(x + y) ** 2 - (x - y) ** 2} = 4 × ${x * y}।`,
        `The solution is x = ${x}, y = ${y}, so xy = ${x * y}. Check: (${x + y})² − (${x - y})² = ${(x + y) ** 2 - (x - y) ** 2} = 4 × ${x * y}.`);
    },
    (r) => {
      const x = pick(r, [3, 4, 5, 6, 8, 9, 12]), y = pick(r, [4, 3, 12, 8, 6, 12, 5]);
      return mk("ch03-graph", "two-concept", `दूरी ${fmt(Math.sqrt(x * x + y * y))}`,
        `रेखाओं x + y = ${x + y} और x − y = ${x - y} का कटान-बिंदु निकालिए। फिर उस बिंदु की मूलबिंदु (0, 0) से दूरी निकालिए।`,
        `Find the intersection point of the lines x + y = ${x + y} and x − y = ${x - y}. Then find the distance of that point from the origin (0, 0).`,
        `कटान-बिंदु (${x}, ${y}) है। मूलबिंदु से दूरी = √(${x}² + ${y}²) = √${x * x + y * y} = ${fmt(Math.sqrt(x * x + y * y))}।`,
        `The intersection point is (${x}, ${y}). Its distance from the origin is √(${x}² + ${y}²) = √${x * x + y * y} = ${fmt(Math.sqrt(x * x + y * y))}.`);
    },
    (r) => {
      const a1 = ri(r, 2, 8), b1 = ri(r, 2, 8), a2 = ri(r, 2, 8);
      const x = ri(r, 2, 12), y = ri(r, 2, 12);
      const c1 = a1 * x + b1 * y;
      let b2 = ri(r, 2, 8); if (a1 * b2 === a2 * b1) b2 += 1;
      const c2 = a2 * x + b2 * y;
      return mk("ch03-elim", "two-concept", `अद्वितीय हल (${x}, ${y})`,
        `पहले अनुपातों से बताइए कि ${eq2(a1, b1, c1)} और ${eq2(a2, b2, c2)} का अद्वितीय हल है या नहीं। फिर हल निकालकर जाँचिए।`,
        `First use ratios to state whether ${eq2(a1, b1, c1)} and ${eq2(a2, b2, c2)} have a unique solution. Then find the solution and check it.`,
        `a₁/a₂ = ${frac(a1, a2)} और b₁/b₂ = ${frac(b1, b2)} अलग हैं, इसलिए अद्वितीय हल है। विलोपन से x = ${x}, y = ${y}, जो दोनों समीकरणों को संतुष्ट करता है।`,
        `a₁/a₂ = ${frac(a1, a2)} and b₁/b₂ = ${frac(b1, b2)} differ, so there is a unique solution. Elimination gives x = ${x}, y = ${y}, satisfying both equations.`);
    },
    (r) => {
      const a = pick(r, [2, 3, 4, 5, 6]), b = pick(r, [2, 3, 4, 5, 6, 7]);
      const k = ri(r, 2, 10), c = a * b * k;
      return mk("ch03-graph", "two-concept", `क्षेत्रफल ${fmt((b * k) * (a * k) / 2)} वर्ग इकाई`,
        `रेखा ${eq2(a, b, c)} और दोनों अक्षों से बने त्रिभुज के शीर्ष लिखिए और उसका क्षेत्रफल निकालिए।`,
        `Write the vertices of the triangle formed by the line ${eq2(a, b, c)} and the two axes, and find its area.`,
        `शीर्ष (0, 0), (${b * k}, 0) और (0, ${a * k}) हैं — अंतःखंडों से। क्षेत्रफल = ½ × ${b * k} × ${a * k} = ${fmt((b * k) * (a * k) / 2)} वर्ग इकाई।`,
        `The vertices are (0, 0), (${b * k}, 0) and (0, ${a * k}), from the intercepts. The area is ½ × ${b * k} × ${a * k} = ${fmt((b * k) * (a * k) / 2)} square units.`);
    },
    (r) => {
      const x = ri(r, -10, 15), y = ri(r, -10, 15);
      const a = ri(r, 2, 8), b = ri(r, 2, 8), c = a * x + b * y, t = ri(r, 3, 30);
      return mk("ch03-graph", "two-concept", `${eq2(a, b, c + t)}`,
        `बिंदु (${x}, ${y}) रेखा ${eq2(a, b, c)} पर है। इस रेखा के समांतर एक दूसरी रेखा की समीकरण लिखिए, जिसका अचर पद ${t} अधिक हो। समांतर होने का कारण भी दीजिए।`,
        `The point (${x}, ${y}) lies on the line ${eq2(a, b, c)}. Write the equation of another line through a shifted position, parallel to this line, with constant term ${t} more. Give the reason it is parallel.`,
        `x, y के गुणांक वही रखने से ढाल वही रहती है: ${eq2(a, b, c + t)}। अचर पद बदलने से रेखा खिसकती है, झुकाव नहीं बदलता — इसलिए समांतर है।`,
        `Keeping the x and y coefficients the same keeps the slope the same: ${eq2(a, b, c + t)}. Changing the constant shifts the line without changing its tilt — hence parallel.`);
    },
    (r) => {
      const p = ri(r, 20, 120), q = ri(r, 15, 100);
      const a1 = ri(r, 2, 5), b1 = ri(r, 2, 5);
      let a2 = ri(r, 2, 5), b2 = ri(r, 2, 5);
      if (a1 * b2 === a2 * b1) { a2 += 1; }
      return mk("ch03-word", "two-concept", `x = ₹${p}, y = ₹${q}`,
        `दो वस्तुओं के मूल्य x और y रुपये हैं: ${eq2(a1, b1, a1 * p + b1 * q)} और ${eq2(a2, b2, a2 * p + b2 * q)}। हल निकालिए और आलेखीय अर्थ लिखिए कि कटान-बिंदु क्या बताता है।`,
        `The prices of two items are x and y rupees: ${eq2(a1, b1, a1 * p + b1 * q)} and ${eq2(a2, b2, a2 * p + b2 * q)}. Find the solution and write the graphical meaning of the intersection point.`,
        `विलोपन से x = ₹${p}, y = ₹${q}। आलेख में दोनों रेखाएँ (${p}, ${q}) पर काटती हैं — वही मूल्य-युग्म दोनों बिलों को एक साथ संतुष्ट करता है।`,
        `Elimination gives x = ₹${p}, y = ₹${q}. Graphically the two lines intersect at (${p}, ${q}) — the one price pair satisfying both bills together.`);
    },
    // ---- estimate ----
    (r) => {
      const x = ri(r, 3, 20), y = ri(r, 3, 20);
      return mk("ch03-graph", "estimate", `x लगभग ${x}, y लगभग ${y}`,
        `आलेख पर दो रेखाएँ ग्रिड के बिंदु (${x}, ${y}) के पास काटती दिखती हैं, जहाँ समीकरण x + y = ${x + y} और x − y = ${x - y} हैं। अंदाज़े को ठीक हल से जाँचिए।`,
        `On a graph, two lines appear to intersect near the grid point (${x}, ${y}), where the equations are x + y = ${x + y} and x − y = ${x - y}. Check the estimate against the exact solution.`,
        `(${x}, ${y}) रखने पर ${x} + ${y} = ${x + y} और ${x} − ${y} = ${x - y} — दोनों ठीक हैं, इसलिए अंदाज़ा ही ठीक हल है: x = ${x}, y = ${y}।`,
        `Substituting (${x}, ${y}) gives ${x} + ${y} = ${x + y} and ${x} − ${y} = ${x - y} — both exact, so the estimate is the exact solution: x = ${x}, y = ${y}.`);
    },
    (r) => {
      const s = ri(r, 30, 120), d = ri(r, 4, 40);
      const x = (s + d) / 2;
      return mk("ch03-elim", "estimate", `x = ${fmt(x)}, ${s / 2} से बड़ा`,
        `x + y = ${s} और x − y = ${d} है, जहाँ d धनात्मक है। हल किए बिना अंदाज़ा लगाइए: x, ${s / 2} से बड़ा होगा या छोटा? फिर x निकालकर जाँचिए।`,
        `x + y = ${s} and x − y = ${d}, where the difference is positive. Without solving fully, estimate: will x be larger or smaller than ${s / 2}? Then compute x to check.`,
        `x − y धनात्मक है, इसलिए x > y; योग ${s} का आधा ${s / 2} दोनों के बीच होगा, इसलिए x > ${s / 2}। असल में x = (${s} + ${d})/2 = ${fmt(x)}।`,
        `x − y is positive, so x > y; half the sum, ${s / 2}, lies between them, so x > ${s / 2}. In fact x = (${s} + ${d})/2 = ${fmt(x)}.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 10, 80);
      return mk("ch03-graph", "estimate", `दोनों अंतःखंड धनात्मक`,
        `रेखा ${eq2(a, b, c)} के अंतःखंडों के चिह्न का अंदाज़ा लगाइए, बिना पूरा हिसाब किए। फिर अंतःखंड निकालकर जाँचिए।`,
        `Estimate the signs of the intercepts of the line ${eq2(a, b, c)} without full calculation. Then compute the intercepts to check.`,
        `सभी गुणांक और अचर पद धनात्मक हैं, इसलिए x-अंतःखंड ${frac(c, a)} और y-अंतःखंड ${frac(c, b)} दोनों धनात्मक हैं — रेखा पहले चतुर्थांश में अक्षों को काटती है।`,
        `All coefficients and the constant are positive, so the x-intercept ${frac(c, a)} and y-intercept ${frac(c, b)} are both positive — the line cuts the axes in the first quadrant.`);
    },
    (r) => {
      const a = pick(r, [2, 3, 4, 5, 6, 7]), b = pick(r, [2, 3, 4, 5, 6, 7]);
      const x = ri(r, 2, 15), y = ri(r, 2, 15);
      const c1 = a * x + b * y, c2 = x - y;
      return mk("ch03-elim", "estimate", `x = ${x}, y = ${y}`,
        `युग्म ${eq2(a, b, c1)} और x − y = ${c2} का हल पूर्णांक होने का अंदाज़ा है। x = y ${sgn(c2)} रखकर हल निकालिए और अंदाज़ा जाँचिए।`,
        `The pair ${eq2(a, b, c1)} and x − y = ${c2} is estimated to have an integer solution. Put x = y ${sgn(c2)}, solve, and check the estimate.`,
        `x = y ${sgn(c2)} रखने पर ${a}(y ${sgn(c2)}) + ${b}y = ${c1}, यानी ${a + b}y = ${c1 - a * c2}, y = ${y} और x = ${x}। हल सच में पूर्णांक है।`,
        `Putting x = y ${sgn(c2)} gives ${a}(y ${sgn(c2)}) + ${b}y = ${c1}, i.e. ${a + b}y = ${c1 - a * c2}, so y = ${y} and x = ${x}. The solution is indeed integral.`);
    },
    (r) => {
      const x = ri(r, 2, 20), y = -ri(r, 2, 20);
      return mk("ch03-graph", "estimate", `चतुर्थ चतुर्थांश (${x}, ${y})`,
        `रेखाओं x + y = ${x + y} और x − y = ${x - y} का कटान-बिंदु किस चतुर्थांश में होगा, हल किए बिना चिह्नों से अंदाज़ा लगाइए। फिर हल निकालिए।`,
        `In which quadrant will the intersection of the lines x + y = ${x + y} and x − y = ${x - y} lie? Estimate from signs without solving, then solve.`,
        `x = (${x + y} + ${x - y})/2 = ${x} धनात्मक और y = (${x + y} − ${x - y})/2 = ${y} ऋणात्मक है। बिंदु (${x}, ${y}) चतुर्थ चतुर्थांश में है।`,
        `x = (${x + y} + ${x - y})/2 = ${x} is positive and y = (${x + y} − ${x - y})/2 = ${y} is negative. The point (${x}, ${y}) is in the fourth quadrant.`);
    },
    (r) => {
      const m = ri(r, 2, 9), c = ri(r, -15, 25), x0 = ri(r, 20, 90);
      const y = m * x0 + c;
      return mk("ch03-graph", "estimate", `y लगभग ${m * x0}, असली ${y}`,
        `रेखा y = ${lin(m, c)} पर x = ${x0} के लिए y का अंदाज़ा लगाइए — कौन-सा पद हावी है? फिर असली y निकालकर अंदाज़े की गलती बताइए।`,
        `On the line y = ${lin(m, c)}, estimate y at x = ${x0} — which term dominates? Then compute the exact y and state the error of the estimate.`,
        `${m}x पद हावी है: y ≈ ${m}×${x0} = ${m * x0}। असली y = ${m * x0} ${sgn(c)} = ${y}, इसलिए अंदाज़े की गलती ठीक अचर पद ${c} के बराबर है।`,
        `The term ${m}x dominates: y ≈ ${m}×${x0} = ${m * x0}. The exact y is ${m * x0} ${sgn(c)} = ${y}, so the estimate's error is exactly the constant term ${c}.`);
    },
    // ---- table-graph ----
    (r) => {
      const x = ri(r, 2, 18), y = ri(r, 2, 18);
      return mk("ch03-graph", "table-graph", `हल (${x}, ${y})`,
        `तालिका पढ़िए: पहली रेखा पर बिंदु (${x - 1}, ${y + 1}), (${x}, ${y}), (${x + 1}, ${y - 1}) हैं और दूसरी रेखा पर (${x - 1}, ${y - 1}), (${x}, ${y}), (${x + 1}, ${y + 1}) हैं। उभयनिष्ठ बिंदु से युग्म का हल निकालिए।`,
        `Read the table: the first line has points (${x - 1}, ${y + 1}), (${x}, ${y}), (${x + 1}, ${y - 1}) and the second line has (${x - 1}, ${y - 1}), (${x}, ${y}), (${x + 1}, ${y + 1}). From the common point, find the solution of the pair.`,
        `दोनों तालिकाओं में उभयनिष्ठ बिंदु (${x}, ${y}) है — वही कटान-बिंदु और युग्म का हल है।`,
        `The common point in both tables is (${x}, ${y}) — that is the intersection point and the solution of the pair.`);
    },
    (r) => {
      const p = ri(r, 3, 30), q = ri(r, 3, 30);
      return mk("ch03-graph", "table-graph", `${eq2(q, p, p * q)}`,
        `आलेख x-अक्ष को (${p}, 0) और y-अक्ष को (0, ${q}) पर काटता है। आलेख पढ़कर रेखा की समीकरण लिखिए और एक और बिंदु बताइए जो रेखा पर होगा।`,
        `A graph cuts the x-axis at (${p}, 0) and the y-axis at (0, ${q}). Reading the graph, write the equation of the line and give one more point on it.`,
        `अंतःखंड रूप x/${p} + y/${q} = 1, सामान्य रूप ${eq2(q, p, p * q)}। मध्य-बिंदु (${fmt(p / 2)}, ${fmt(q / 2)}) भी रेखा पर है, क्योंकि वह दोनों अंतःखंडों का औसत है।`,
        `The intercept form is x/${p} + y/${q} = 1, general form ${eq2(q, p, p * q)}. The midpoint (${fmt(p / 2)}, ${fmt(q / 2)}) also lies on the line, being the average of the intercepts.`);
    },
    (r) => {
      const x = ri(r, 3, 25), m1 = ri(r, 2, 7), m2 = ri(r, 2, 7);
      const c1 = ri(r, -10, 20);
      const y = m1 * x + c1, c2 = y - m2 * x;
      return mk("ch03-graph", "table-graph", `x = ${x} पर दोनों बराबर, मान ${y}`,
        `दो रेखाएँ y = ${lin(m1, c1)} और y = ${lin(m2, c2)} हैं। तालिका में x = ${x} पर दोनों का मान बराबर दिखता है। वह मान निकालिए और बताइए कि यह युग्म का हल क्यों है।`,
        `Two lines are y = ${lin(m1, c1)} and y = ${lin(m2, c2)}. In a table, at x = ${x} both values appear equal. Find that value and state why it gives the solution of the pair.`,
        `x = ${x} पर पहली रेखा y = ${m1}×${x} ${sgn(c1)} = ${y} और दूसरी भी y = ${y} देती है। समान x पर समान y का अर्थ है कटान-बिंदु (${x}, ${y}), जो युग्म का हल है।`,
        `At x = ${x} the first line gives y = ${m1}×${x} ${sgn(c1)} = ${y} and the second also gives y = ${y}. Equal y at the same x means the intersection point (${x}, ${y}), the solution of the pair.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), k = ri(r, 2, 7);
      const c1 = ri(r, 5, 45), c2 = c1 * k + ri(r, 2, 25);
      return mk("ch03-graph", "table-graph", `समांतर, कोई हल नहीं`,
        `आलेख में रेखाएँ ${eq2(a, b, c1)} और ${eq2(a * k, b * k, c2)} कभी नहीं मिलतीं। आलेख की इस जानकारी को अनुपातों से जाँचिए और हल की प्रकृति लिखिए।`,
        `In a graph, the lines ${eq2(a, b, c1)} and ${eq2(a * k, b * k, c2)} never meet. Verify this graphical information with ratios and write the nature of the solution.`,
        `a₁/a₂ = b₁/b₂ = 1/${k} पर c₁/c₂ = ${frac(c1, c2)} अलग है। रेखाएँ समांतर हैं, इसलिए कोई हल नहीं — आलेख की बात सही है।`,
        `a₁/a₂ = b₁/b₂ = 1/${k} but c₁/c₂ = ${frac(c1, c2)} differs. The lines are parallel, so there is no solution — the graph is right.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), x = ri(r, -8, 15), y = ri(r, -8, 15);
      const c = a * x + b * y;
      return mk("ch03-subst", "table-graph", `y = ${y}`,
        `तालिका में रेखा ${eq2(a, b, c)} के लिए x = ${x} पर y का खाना खाली है। खाली खाना भरिए और तरीका लिखिए।`,
        `In a table for the line ${eq2(a, b, c)}, the y-cell at x = ${x} is blank. Fill the blank cell and write the method.`,
        `x = ${x} रखने पर ${a}×${x} + ${b}y = ${c}, यानी ${b}y = ${c - a * x}, इसलिए y = ${y}। तालिका का हर बिंदु समीकरण संतुष्ट करता है।`,
        `Putting x = ${x} gives ${a}×${x} + ${b}y = ${c}, i.e. ${b}y = ${c - a * x}, so y = ${y}. Every point in the table satisfies the equation.`);
    },
    (r) => {
      const x1 = ri(r, -10, 5), m = ri(r, 2, 8), c = ri(r, -15, 25);
      const y1 = m * x1 + c, x2 = x1 + ri(r, 2, 10), y2 = m * x2 + c;
      return mk("ch03-graph", "table-graph", `ढाल ${m}, समीकरण y = ${lin(m, c)}`,
        `रेखा पर दो बिंदु (${x1}, ${y1}) और (${x2}, ${y2}) दिए हैं। ढाल निकालिए और रेखा की समीकरण y = mx + c रूप में लिखिए।`,
        `Two points (${x1}, ${y1}) and (${x2}, ${y2}) lie on a line. Find the slope and write the equation of the line in the form y = mx + c.`,
        `ढाल = (${y2} − ${y1})/(${x2} − ${x1}) = ${y2 - y1}/${x2 - x1} = ${m}। समीकरण y = ${lin(m, c)} है; दोनों बिंदु रखने पर जाँच हो जाती है।`,
        `The slope is (${y2} − ${y1})/(${x2} − ${x1}) = ${y2 - y1}/${x2 - x1} = ${m}. The equation is y = ${lin(m, c)}; both points satisfy it, which checks the answer.`);
    },
    // ---- statement ----
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), k = ri(r, 2, 6);
      const c1 = ri(r, 5, 40), c2 = c1 * k + ri(r, 2, 20);
      return mk("ch03-graph", "statement", `सही है`,
        `कथन: "समांतर रेखाओं के युग्म का कोई हल नहीं होता।" ${eq2(a, b, c1)} और ${eq2(a * k, b * k, c2)} के उदाहरण से जाँचिए और सामान्य कारण दीजिए।`,
        `Statement: "A pair of parallel lines has no solution." Test it with ${eq2(a, b, c1)} and ${eq2(a * k, b * k, c2)} and give a general reason.`,
        `सही है। ये रेखाएँ समांतर हैं (a₁/a₂ = b₁/b₂ ≠ c₁/c₂) और कभी नहीं मिलतीं। हल उभयनिष्ठ बिंदु होता है; उभयनिष्ठ बिंदु न हो तो कोई हल नहीं।`,
        `True. These lines are parallel (a₁/a₂ = b₁/b₂ ≠ c₁/c₂) and never meet. A solution is a common point; with no common point there is no solution.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 5, 45), k = ri(r, 2, 8);
      return mk("ch03-graph", "statement", `सही है; अनंत हल`,
        `कथन: "संपाती रेखाओं के अनंत हल होते हैं।" ${eq2(a, b, c)} और ${eq2(a * k, b * k, c * k)} से जाँचिए और कारण दीजिए।`,
        `Statement: "Coincident lines have infinitely many solutions." Test it with ${eq2(a, b, c)} and ${eq2(a * k, b * k, c * k)} and give a reason.`,
        `सही है। दूसरी समीकरण पहली की ${k} गुनी है — एक ही रेखा। रेखा का हर बिंदु दोनों समीकरण संतुष्ट करता है, इसलिए अनंत हल हैं।`,
        `True. The second equation is ${k} times the first — the same line. Every point of the line satisfies both equations, so there are infinitely many solutions.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 5, 45), k = ri(r, 2, 8);
      return mk("ch03-graph", "statement", `गलत; ये संपाती हैं`,
        `कथन: "यदि a₁/a₂ = b₁/b₂ है तो रेखाएँ हमेशा समांतर होती हैं।" ${eq2(a, b, c)} और ${eq2(a * k, b * k, c * k)} से जाँचकर कथन का निर्णय कीजिए।`,
        `Statement: "If a₁/a₂ = b₁/b₂ then the lines are always parallel." Test it with ${eq2(a, b, c)} and ${eq2(a * k, b * k, c * k)} and decide the statement.`,
        `गलत। यहाँ a₁/a₂ = b₁/b₂ = c₁/c₂ = 1/${k} है, इसलिए रेखाएँ संपाती हैं, समांतर नहीं। समांतर के लिए c₁/c₂ का अलग होना भी ज़रूरी है।`,
        `False. Here a₁/a₂ = b₁/b₂ = c₁/c₂ = 1/${k}, so the lines are coincident, not parallel. For parallel lines the ratio c₁/c₂ must also differ.`);
    },
    (r) => {
      const s = ri(r, 10, 60), t = ri(r, 3, 30);
      return mk("ch03-elim", "statement", `गलत; कोई हल नहीं`,
        `कथन: "हर रैखिक समीकरण-युग्म का हल होता है।" युग्म x + y = ${s} और x + y = ${s + t} से जाँचकर कथन का निर्णय कीजिए।`,
        `Statement: "Every pair of linear equations has a solution." Test it with the pair x + y = ${s} and x + y = ${s + t} and decide the statement.`,
        `गलत। x + y एक साथ ${s} और ${s + t} दोनों नहीं हो सकता। रेखाएँ समांतर हैं, इसलिए कोई हल नहीं है।`,
        `False. x + y cannot equal both ${s} and ${s + t} at once. The lines are parallel, so there is no solution.`);
    },
    (r) => {
      const x = ri(r, -10, 15), y = ri(r, -10, 15);
      const a1 = ri(r, 2, 7), b1 = ri(r, 2, 7), a2 = ri(r, 2, 7), b2 = ri(r, 2, 7);
      const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
      return mk("ch03-graph", "statement", `सही है`,
        `कथन: "युग्म का हल दोनों रेखाओं पर स्थित होता है।" ${eq2(a1, b1, c1)} और ${eq2(a2, b2, c2)} के हल (${x}, ${y}) से जाँचिए और सामान्य कारण दीजिए।`,
        `Statement: "The solution of a pair lies on both lines." Test it with the solution (${x}, ${y}) of ${eq2(a1, b1, c1)} and ${eq2(a2, b2, c2)} and give a general reason.`,
        `सही है। (${x}, ${y}) दोनों समीकरण संतुष्ट करता है, और समीकरण संतुष्ट करने वाला बिंदु ही उस रेखा पर होता है। इसलिए हल दोनों रेखाओं का उभयनिष्ठ बिंदु है।`,
        `True. (${x}, ${y}) satisfies both equations, and a point satisfying an equation lies on its line. Hence the solution is the common point of the two lines.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 5, 45);
      return mk("ch03-elim", "statement", `गलत; 0 = 0 बन जाता है`,
        `कथन: "समीकरण ${eq2(a, b, c)} को 0 से गुणा करने पर भी वही हल मिलते हैं।" गुणा करके जाँचिए और कथन का निर्णय कीजिए।`,
        `Statement: "Multiplying the equation ${eq2(a, b, c)} by 0 still gives the same solutions." Multiply and test, and decide the statement.`,
        `गलत। 0 से गुणा करने पर 0 = 0 मिलता है, जो हर (x, y) के लिए सत्य है — जानकारी ही ख़त्म हो जाती है। समीकरण को केवल शून्येतर संख्या से गुणा करना वैध है।`,
        `False. Multiplying by 0 gives 0 = 0, true for every (x, y) — all information is lost. An equation may only be multiplied by a non-zero number.`);
    },
  ],
  // ================= ch04 Quadratic Equations =================
  ch04: [
    // ---- direct ----
    (r) => {
      const a = ri(r, -15, 15) || 4; let b = ri(r, -15, 15) || -6; if (b === a) b += 3;
      return mk("ch04-factor", "direct", `x = ${a}, x = ${b}`,
        `गुणनखंड विधि से हल कीजिए: ${poly2(1, -(a + b), a * b)} = 0। मध्य पद को तोड़ने के दो हिस्से भी लिखिए।`,
        `Solve by factorisation: ${poly2(1, -(a + b), a * b)} = 0. Also write the two parts into which you split the middle term.`,
        `मध्य पद ${-(a + b)}x को ${-a}x और ${-b}x में तोड़ने पर (x ${sgn(-a)})(x ${sgn(-b)}) = 0 मिलता है। इसलिए x = ${a} या x = ${b}।`,
        `Splitting the middle term ${-(a + b)}x into ${-a}x and ${-b}x gives (x ${sgn(-a)})(x ${sgn(-b)}) = 0. Hence x = ${a} or x = ${b}.`);
    },
    (r) => {
      const b = ri(r, -12, 12) || 4; const c = ri(r, 2, 30);
      const D = b * b + 4 * c;
      return mk("ch04-formula", "direct", `x = (${-b} ± √${D})/2`,
        `द्विघात सूत्र से हल कीजिए: ${poly2(1, b, -c)} = 0। विविक्तकर निकालकर सूत्र में मान रखिए।`,
        `Solve by the quadratic formula: ${poly2(1, b, -c)} = 0. Compute the discriminant and substitute into the formula.`,
        `विविक्तकर D = ${b}² − 4×1×(${ -c}) = ${D}। सूत्र x = (−b ± √D)/2a से x = (${-b} ± √${D})/2।`,
        `The discriminant is D = ${b}² − 4×1×(${ -c}) = ${D}. By x = (−b ± √D)/2a, x = (${-b} ± √${D})/2.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, -20, 20) || 6, c = ri(r, -30, 30) || 8;
      const D = b * b - 4 * a * c;
      const nature = D > 0 ? "दो भिन्न वास्तविक मूल" : D === 0 ? "दो बराबर वास्तविक मूल" : "कोई वास्तविक मूल नहीं";
      const natureEn = D > 0 ? "two distinct real roots" : D === 0 ? "two equal real roots" : "no real roots";
      return mk("ch04-discriminant", "direct", `D = ${D}; ${nature}`,
        `समीकरण ${poly2(a, b, c)} = 0 का विविक्तकर निकालिए और मूलों की प्रकृति बताइए, मूल निकाले बिना।`,
        `Compute the discriminant of ${poly2(a, b, c)} = 0 and state the nature of its roots, without finding the roots.`,
        `D = b² − 4ac = ${b}² − 4×${a}×${c} = ${D}। D ${D > 0 ? "> 0" : D === 0 ? "= 0" : "< 0"} है, इसलिए ${nature} हैं।`,
        `D = b² − 4ac = ${b}² − 4×${a}×${c} = ${D}. Since D ${D > 0 ? "> 0" : D === 0 ? "= 0" : "< 0"}, there are ${natureEn}.`);
    },
    (r) => {
      const a = ri(r, -18, 18) || 7;
      return mk("ch04-factor", "direct", `x = ${a} (दोहरा मूल)`,
        `हल कीजिए: ${poly2(1, -2 * a, a * a)} = 0। बताइए कि मूल दोहरा क्यों कहलाता है और विविक्तकर कितना है।`,
        `Solve: ${poly2(1, -2 * a, a * a)} = 0. State why the root is called repeated and what the discriminant is.`,
        `बायाँ पक्ष (x ${sgn(-a)})² है, इसलिए x = ${a} दोनों बार मिलता है — दोहरा मूल। विविक्तकर D = ${(-2 * a) ** 2} − 4×${a * a} = 0 है।`,
        `The left side is (x ${sgn(-a)})², so x = ${a} occurs twice — a repeated root. The discriminant is D = ${(-2 * a) ** 2} − 4×${a * a} = 0.`);
    },
    (r) => {
      const A = pick(r, [2, 3, 4, 5, 6]), p = ri(r, -15, 15) || 3;
      const C = pick(r, [2, 3, 4, 5]), q = ri(r, -15, 15) || -4;
      const a = A * C, b = -(A * q + C * p), c = p * q;
      return mk("ch04-factor", "direct", `x = ${frac(p, A)}, x = ${frac(q, C)}`,
        `गुणनखंड विधि से हल कीजिए: ${poly2(a, b, c)} = 0। मूल भिन्न रूप में आ सकते हैं; गुणनखंड साफ़ लिखिए।`,
        `Solve by factorisation: ${poly2(a, b, c)} = 0. The roots may be fractions; write the factors clearly.`,
        `${poly2(a, b, c)} = (${A}x ${sgn(-p)})(${C}x ${sgn(-q)})। हर गुणनखंड शून्य रखने पर x = ${frac(p, A)} या x = ${frac(q, C)}।`,
        `${poly2(a, b, c)} = (${A}x ${sgn(-p)})(${C}x ${sgn(-q)}). Setting each factor to zero gives x = ${frac(p, A)} or x = ${frac(q, C)}.`);
    },
    (r) => {
      const A = ri(r, 2, 9), a = ri(r, -12, 12) || 3; let b = ri(r, -12, 12) || 8; if (b === a) b -= 4;
      const B = -A * (a + b), C = A * a * b, D = B * B - 4 * A * C;
      return mk("ch04-discriminant", "direct", `योग ${a + b}, गुणनफल ${a * b}, D = ${D} > 0`,
        `समीकरण ${poly2(A, B, C)} = 0 के मूलों का योग, गुणनफल और विविक्तकर का चिह्न निकालिए। तीनों जानकारी से मूलों के बारे में क्या पता चलता है?`,
        `For the equation ${poly2(A, B, C)} = 0, find the sum and product of the roots and the sign of the discriminant. What do the three together tell about the roots?`,
        `योग = −b/a = ${a + b}, गुणनफल = c/a = ${a * b}, D = ${D} > 0। इसलिए दो भिन्न वास्तविक मूल हैं, जिनका योग ${a + b} और गुणनफल ${a * b} है (मूल ${a} और ${b})।`,
        `The sum is −b/a = ${a + b}, the product is c/a = ${a * b}, and D = ${D} > 0. So there are two distinct real roots with sum ${a + b} and product ${a * b} (the roots are ${a} and ${b}).`);
    },
    // ---- reverse ----
    (r) => {
      const a = ri(r, -15, 15) || 5; let b = ri(r, -15, 15) || -7; if (b === a) b += 4;
      return mk("ch04-factor", "reverse", `${poly2(1, -(a + b), a * b)} = 0`,
        `एक द्विघात समीकरण के मूल ${a} और ${b} हैं (x² का गुणांक 1)। समीकरण बनाइए और दोनों मूल रखकर जाँचिए।`,
        `A quadratic equation has roots ${a} and ${b} (coefficient of x² is 1). Build the equation and check by substituting both roots.`,
        `समीकरण (x ${sgn(-a)})(x ${sgn(-b)}) = 0, अर्थात ${poly2(1, -(a + b), a * b)} = 0। x = ${a} या ${b} रखने पर एक गुणनखंड शून्य होता है।`,
        `The equation is (x ${sgn(-a)})(x ${sgn(-b)}) = 0, i.e. ${poly2(1, -(a + b), a * b)} = 0. Putting x = ${a} or ${b} makes a factor zero.`);
    },
    (r) => {
      const a = ri(r, -12, 12) || 3; let b = ri(r, -12, 12) || 9; if (b === a) b -= 5;
      return mk("ch04-formula", "reverse", `${poly2(1, -(a + b), a * b)} = 0`,
        `मूलों का योग ${a + b} और गुणनफल ${a * b} है। x² का गुणांक 1 मानकर समीकरण लिखिए और मूल भी निकालिए।`,
        `The sum of the roots is ${a + b} and their product is ${a * b}. Taking the coefficient of x² as 1, write the equation and also find the roots.`,
        `समीकरण x² − (योग)x + गुणनफल = 0, अर्थात ${poly2(1, -(a + b), a * b)} = 0। गुणनखंड से मूल ${a} और ${b} मिलते हैं।`,
        `The equation is x² − (sum)x + product = 0, i.e. ${poly2(1, -(a + b), a * b)} = 0. Factorising gives the roots ${a} and ${b}.`);
    },
    (r) => {
      const a = ri(r, -12, 12) || 6; let b = ri(r, -12, 12) || -8; if (b === a) b += 3;
      if (b === -a) b += 2; const B = -(a + b), k = a * b;
      return mk("ch04-factor", "reverse", `k = ${k}, दूसरा मूल ${b}`,
        `समीकरण x² ${sgn(B)}x + k = 0 का एक मूल ${a} है। k और दूसरा मूल निकालिए।`,
        `One root of the equation x² ${sgn(B)}x + k = 0 is ${a}. Find k and the other root.`,
        `x = ${a} रखने पर ${a * a} ${sgn(B * a)} + k = 0, इसलिए k = ${k}। मूलों का योग ${a + b} है, इसलिए दूसरा मूल ${a + b} − (${a}) = ${b}।`,
        `Putting x = ${a} gives ${a * a} ${sgn(B * a)} + k = 0, so k = ${k}. The sum of the roots is ${a + b}, so the other root is ${a + b} − (${a}) = ${b}.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, -24, 24) || 12;
      const k = (b * b) / (4 * a);
      return mk("ch04-discriminant", "reverse", `k = ${fmt(k)}`,
        `समीकरण ${a}x² ${sgn(b)}x + k = 0 के मूल बराबर हैं। विविक्तकर शून्य रखकर k निकालिए।`,
        `The equation ${a}x² ${sgn(b)}x + k = 0 has equal roots. Set the discriminant to zero and find k.`,
        `बराबर मूलों के लिए D = b² − 4ak = 0: ${b}² − 4×${a}×k = 0, इसलिए k = ${b * b}/${4 * a} = ${fmt(k)}।`,
        `For equal roots D = b² − 4ak = 0: ${b}² − 4×${a}×k = 0, so k = ${b * b}/${4 * a} = ${fmt(k)}.`);
    },
    (r) => {
      const a = pick(r, [-8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8]);
      let b = pick(r, [-10, -5, -4, -2, 2, 4, 5, 10]); if (b === a) b = -b;
      return mk("ch04-formula", "reverse", `योग ${frac(a + b, a * b)}, गुणनफल ${frac(1, a * b)}`,
        `एक समीकरण के मूल ${a} और ${b} हैं। उस समीकरण के मूलों का योग और गुणनफल निकालिए जिसके मूल इनके व्युत्क्रम हों।`,
        `An equation has roots ${a} and ${b}. Find the sum and product of the roots of the equation whose roots are their reciprocals.`,
        `व्युत्क्रम मूल 1/${a} और 1/${b} हैं। योग = (${a} + ${b})/(${a * b}) = ${frac(a + b, a * b)} और गुणनफल = 1/(${a * b}) = ${frac(1, a * b)}।`,
        `The reciprocal roots are 1/${a} and 1/${b}. Their sum is (${a} + ${b})/(${a * b}) = ${frac(a + b, a * b)} and product 1/(${a * b}) = ${frac(1, a * b)}.`);
    },
    (r) => {
      const a = ri(r, -15, 15) || 4; let b = ri(r, -15, 15) || 11; if (b === a) b -= 6;
      return mk("ch04-factor", "reverse", `दूसरा मूल ${b}; ${poly2(1, -(a + b), a * b)} = 0`,
        `मूलों का योग ${a + b} है और एक मूल ${a} है। दूसरा मूल निकालकर पूरी समीकरण (x² का गुणांक 1) बनाइए।`,
        `The sum of the roots is ${a + b} and one root is ${a}. Find the other root and build the full equation (coefficient of x² is 1).`,
        `दूसरा मूल = ${a + b} − (${a}) = ${b}। समीकरण (x ${sgn(-a)})(x ${sgn(-b)}) = 0, अर्थात ${poly2(1, -(a + b), a * b)} = 0।`,
        `The other root is ${a + b} − (${a}) = ${b}. The equation is (x ${sgn(-a)})(x ${sgn(-b)}) = 0, i.e. ${poly2(1, -(a + b), a * b)} = 0.`);
    },
    // ---- mistake ----
    (r) => {
      const b = ri(r, 3, 15), c = ri(r, 2, 30);
      const D = b * b + 4 * c; const [nh, ne] = nm(r);
      return mk("ch04-formula", "mistake", `x = (${-b} ± √${D})/2`,
        `${poly2(1, b, -c)} = 0 को सूत्र से हल करते हुए ${nh} ने x = (${b} ± √${D})/2 लिखा। गलती पकड़िए और सही मूल लिखिए।`,
        `Solving ${poly2(1, b, -c)} = 0 by the formula, ${ne} wrote x = (${b} ± √${D})/2. Spot the mistake and write the correct roots.`,
        `सूत्र में −b आता है, b नहीं। b = ${b} है, इसलिए x = (${-b} ± √${D})/2। मूलों का योग ${-b} होना चाहिए, ${b} नहीं — यही चिह्न-जाँच है।`,
        `The formula uses −b, not b. Here b = ${b}, so x = (${-b} ± √${D})/2. The sum of the roots must be ${-b}, not ${b} — that is the sign check.`);
    },
    (r) => {
      const a = ri(r, 2, 8), b = ri(r, 3, 18), c = ri(r, 2, 25);
      const D = b * b - 4 * a * c, wrong = b * b + 4 * a * c;
      const [nh, ne] = nm(r);
      return mk("ch04-discriminant", "mistake", `D = ${D}`,
        `${nh} ने ${poly2(a, b, c)} = 0 का विविक्तकर b² + 4ac = ${wrong} निकाला। गलती समझाइए और सही विविक्तकर व मूलों की प्रकृति लिखिए।`,
        `${ne} computed the discriminant of ${poly2(a, b, c)} = 0 as b² + 4ac = ${wrong}. Explain the mistake and write the correct discriminant and nature of roots.`,
        `विविक्तकर D = b² − 4ac होता है, जमा नहीं। सही D = ${b}² − 4×${a}×${c} = ${D}, इसलिए मूल ${D > 0 ? "दो भिन्न वास्तविक" : D === 0 ? "बराबर वास्तविक" : "वास्तविक नहीं"} हैं।`,
        `The discriminant is D = b² − 4ac, not plus. The correct D is ${b}² − 4×${a}×${c} = ${D}, so the roots are ${D > 0 ? "two distinct real roots" : D === 0 ? "equal real roots" : "not real"}.`);
    },
    (r) => {
      const a = ri(r, 3, 18), b = ri(r, 3, 18); const [nh, ne] = nm(r);
      return mk("ch04-factor", "mistake", `x = ${-a}, x = ${b}`,
        `(x + ${a})(x − ${b}) = 0 के मूल ${nh} ने x = ${a} और x = ${-b} लिखे। गलती पकड़िए और सही मूल निकालिए।`,
        `For (x + ${a})(x − ${b}) = 0, ${ne} wrote the roots as x = ${a} and x = ${-b}. Spot the mistake and find the correct roots.`,
        `x + ${a} = 0 से x = ${-a} और x − ${b} = 0 से x = ${b}। गुणनखंड में चिह्न जो है, मूल में उल्टा आता है।`,
        `x + ${a} = 0 gives x = ${-a} and x − ${b} = 0 gives x = ${b}. The sign in the factor flips in the root.`);
    },
    (r) => {
      const a = ri(r, 3, 25); const [nh, ne] = nm(r);
      return mk("ch04-factor", "mistake", `x = 0 और x = ${a}`,
        `समीकरण x² − ${a}x = 0 को ${nh} ने दोनों ओर x से भाग देकर केवल x = ${a} हल लिखा। कौन-सा मूल छूट गया और भाग देना खतरनाक क्यों है? सही हल लिखिए।`,
        `${ne} divided both sides of x² − ${a}x = 0 by x and wrote only x = ${a}. Which root was lost, and why is dividing dangerous? Write the correct solution.`,
        `x से भाग देने पर x = 0 वाला हल छूट जाता है, क्योंकि 0 से भाग वैध नहीं। गुणनखंड x(x − ${a}) = 0 से मूल x = 0 और x = ${a} दोनों मिलते हैं।`,
        `Dividing by x loses the solution x = 0, since division by zero is invalid. Factorising as x(x − ${a}) = 0 gives both roots x = 0 and x = ${a}.`);
    },
    (r) => {
      const k = ri(r, 3, 15), b = ri(r, -12, 12) || 4;
      const D = 4 * k * k;
      const [nh, ne] = nm(r);
      return mk("ch04-formula", "mistake", `√${D} = ${2 * k}`,
        `सूत्र में विविक्तकर ${D} आया और ${nh} ने √${D} = ${k} लिख दिया। गलती पकड़िए और सही मान कारण सहित लिखिए।`,
        `The discriminant in the formula came out as ${D} and ${ne} wrote √${D} = ${k}. Spot the mistake and write the correct value with a reason.`,
        `${k}² = ${k * k}, ${D} नहीं। √${D} = √(4×${k * k}) = 2×${k} = ${2 * k}, क्योंकि ${2 * k}² = ${D}।`,
        `${k}² = ${k * k}, not ${D}. √${D} = √(4×${k * k}) = 2×${k} = ${2 * k}, since ${2 * k}² = ${D}.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 4, 24);
      const k = (b * b) / (4 * a); const [nh, ne] = nm(r);
      return mk("ch04-discriminant", "mistake", `k = ${fmt(k)}`,
        `${a}x² + ${b}x + k = 0 के बराबर मूलों के लिए ${nh} ने k = −${fmt(k)} लिखा। चिह्न की गलती समझाइए और सही k निकालिए।`,
        `For equal roots of ${a}x² + ${b}x + k = 0, ${ne} wrote k = −${fmt(k)}. Explain the sign mistake and find the correct k.`,
        `D = ${b}² − 4×${a}k = 0 से 4×${a}k = ${b * b}, इसलिए k धनात्मक ${fmt(k)} है। ऋण चिह्न पक्ष बदलते समय छूट गया होगा।`,
        `D = ${b}² − 4×${a}k = 0 gives 4×${a}k = ${b * b}, so k is the positive ${fmt(k)}. The minus sign must have been dropped while transposing.`);
    },
    // ---- pattern ----
    (r) => {
      const k = ri(r, 6, 30);
      return mk("ch04-factor", "pattern", `मूल ${k} और ${k + 1}`,
        `पैटर्न देखिए: x² − 3x + 2 = 0 के मूल 1, 2; x² − 5x + 6 = 0 के मूल 2, 3; x² − 7x + 12 = 0 के मूल 3, 4 हैं। पैटर्न से ${poly2(1, -(2 * k + 1), k * (k + 1))} = 0 के मूल बताइए।`,
        `See the pattern: x² − 3x + 2 = 0 has roots 1, 2; x² − 5x + 6 = 0 has roots 2, 3; x² − 7x + 12 = 0 has roots 3, 4. Using the pattern, give the roots of ${poly2(1, -(2 * k + 1), k * (k + 1))} = 0.`,
        `मूल क्रमागत संख्याएँ हैं जिनका योग ${2 * k + 1} और गुणनफल ${k * (k + 1)} है: मूल ${k} और ${k + 1}। जाँच: (x − ${k})(x − ${k + 1}) का विस्तार वही समीकरण देता है।`,
        `The roots are consecutive numbers with sum ${2 * k + 1} and product ${k * (k + 1)}: the roots are ${k} and ${k + 1}. Check: expanding (x − ${k})(x − ${k + 1}) gives the same equation.`);
    },
    (r) => {
      const k = ri(r, 4, 20);
      return mk("ch04-discriminant", "pattern", `D = ${4 * k * k}, मूल परिमेय`,
        `तालिका का पैटर्न पढ़िए: विविक्तकर 4, 16, 36, 64 होने पर √D क्रमशः 2, 4, 6, 8 आता है। यदि किसी समीकरण का विविक्तकर ${4 * k * k} हो, तो √D और मूलों की प्रकृति (परिमेय/अपरिमेय) बताइए।`,
        `Read the table pattern: when the discriminant is 4, 16, 36, 64, √D is 2, 4, 6, 8 respectively. If an equation has discriminant ${4 * k * k}, give √D and the nature of the roots (rational/irrational).`,
        `√${4 * k * k} = ${2 * k}, पूर्णांक है। पूर्णांक गुणांकों वाली समीकरण में D पूर्ण वर्ग हो तो मूल परिमेय होते हैं, क्योंकि सूत्र में केवल पूर्णांक और √D आता है।`,
        `√${4 * k * k} = ${2 * k}, an integer. For an equation with integer coefficients, if D is a perfect square the roots are rational, since the formula involves only integers and √D.`);
    },
    (r) => {
      const a = ri(r, -15, 15) || 5, c = ri(r, 2, 20);
      return mk("ch04-factor", "pattern", `x = ${a} ± √${c}`,
        `पैटर्न देखिए: (x − 3)² = 5 के हल x = 3 ± √5 हैं। इसी बनावट से (x ${sgn(-a)})² = ${c} के हल निकालिए और बताइए कि ± क्यों आता है।`,
        `See the pattern: (x − 3)² = 5 has solutions x = 3 ± √5. With the same structure, solve (x ${sgn(-a)})² = ${c} and state why the ± appears.`,
        `वर्गमूल लेने पर x ${sgn(-a)} = ±√${c}, इसलिए x = ${a} ± √${c}। ± इसलिए आता है कि धनात्मक और ऋणात्मक दोनों संख्याओं का वर्ग ${c} होता है।`,
        `Taking square roots, x ${sgn(-a)} = ±√${c}, so x = ${a} ± √${c}. The ± appears because both a positive and a negative number square to ${c}.`);
    },
    (r) => {
      const a = ri(r, 2, 12), b = ri(r, 2, 12), s = ri(r, 2, 7);
      return mk("ch04-formula", "pattern", `नया योग ${s * (a + b)}, नया गुणनफल ${s * s * a * b}`,
        `मूल ${a} और ${b} हैं। दोनों मूलों को ${s} से गुणा करने पर नए योग और गुणनफल में क्या पैटर्न आता है? मान निकालकर दिखाइए।`,
        `The roots are ${a} and ${b}. When both roots are multiplied by ${s}, what pattern appears in the new sum and product? Compute the values to show it.`,
        `नए मूल ${s * a} और ${s * b}: योग ${s * (a + b)} (${s} गुना) और गुणनफल ${s * s * a * b} (${s * s} गुना)। योग में गुणक एक बार, गुणनफल में दो बार आता है।`,
        `The new roots are ${s * a} and ${s * b}: sum ${s * (a + b)} (${s} times) and product ${s * s * a * b} (${s * s} times). The factor appears once in the sum and twice in the product.`);
    },
    (r) => {
      const k = ri(r, 4, 30);
      return mk("ch04-factor", "pattern", `मूल ${k} और ${-k}, योग 0`,
        `पैटर्न जाँचिए: x² − 9 = 0 के मूल 3, −3; x² − 25 = 0 के मूल 5, −5 हैं। इसी से x² − ${k * k} = 0 के मूल और उनका योग निकालिए। मध्य पद न होने का अर्थ भी लिखिए।`,
        `Check the pattern: x² − 9 = 0 has roots 3, −3; x² − 25 = 0 has roots 5, −5. From this, find the roots of x² − ${k * k} = 0 and their sum. Also write what the missing middle term means.`,
        `मूल ${k} और ${-k} हैं, योग 0। मध्य पद का गुणांक −(योग) होता है; वह शून्य है, इसलिए मध्य पद गायब है।`,
        `The roots are ${k} and ${-k}, with sum 0. The middle coefficient is −(sum); it is zero, so the middle term is missing.`);
    },
    (r) => {
      const k = ri(r, 3, 20);
      const a = 2 * k, b = 2 * k + 2;
      return mk("ch04-factor", "pattern", `मूल ${a} और ${b}`,
        `क्रमागत सम संख्याओं का पैटर्न देखिए: मूल 2, 4 वाली समीकरण x² − 6x + 8 = 0 है; मूल 4, 6 वाली x² − 10x + 24 = 0 है। पैटर्न से ${poly2(1, -(a + b), a * b)} = 0 के मूल बताइए।`,
        `See the pattern of consecutive even numbers: roots 2, 4 give x² − 6x + 8 = 0; roots 4, 6 give x² − 10x + 24 = 0. Using the pattern, give the roots of ${poly2(1, -(a + b), a * b)} = 0.`,
        `योग ${a + b} और गुणनफल ${a * b} वाली क्रमागत सम संख्याएँ ${a} और ${b} हैं। यही मूल हैं; गुणनखंड (x − ${a})(x − ${b}) से जाँच हो जाती है।`,
        `The consecutive even numbers with sum ${a + b} and product ${a * b} are ${a} and ${b}. These are the roots, checked by the factors (x − ${a})(x − ${b}).`);
    },
    // ---- real-life / word ----
    (r) => {
      const W = ri(r, 4, 30), d = ri(r, 2, 20), L = W + d;
      return mk("ch04-word", "real-life", `चौड़ाई ${W} मी, लंबाई ${L} मी`,
        `एक आयत का क्षेत्रफल ${L * W} वर्ग मीटर है और लंबाई चौड़ाई से ${d} मीटर अधिक है। चौड़ाई x मानकर द्विघात समीकरण बनाइए और भुजाएँ निकालिए। ऋणात्मक मूल क्यों छोड़ा, यह भी लिखिए।`,
        `A rectangle has area ${L * W} square metres and its length is ${d} m more than its width. Taking the width as x, form a quadratic equation and find the sides. Also write why the negative root is rejected.`,
        `x(x + ${d}) = ${L * W}, अर्थात ${poly2(1, d, -L * W)} = 0। गुणनखंड (x − ${W})(x + ${L}) = 0 से x = ${W} या ${-L}। चौड़ाई ऋणात्मक नहीं हो सकती, इसलिए चौड़ाई ${W} मी और लंबाई ${L} मी।`,
        `x(x + ${d}) = ${L * W}, i.e. ${poly2(1, d, -L * W)} = 0. Factorising, (x − ${W})(x + ${L}) = 0 gives x = ${W} or ${-L}. Width cannot be negative, so the width is ${W} m and length ${L} m.`);
    },
    (r) => {
      const a = ri(r, 3, 30); let b = ri(r, 3, 30); if (b === a) b += 4;
      return mk("ch04-word", "real-life", `संख्याएँ ${a} और ${b}`,
        `दो संख्याओं का योग ${a + b} और गुणनफल ${a * b} है। एक संख्या x मानकर द्विघात समीकरण बनाइए और दोनों संख्याएँ निकालिए।`,
        `Two numbers have sum ${a + b} and product ${a * b}. Taking one number as x, form a quadratic equation and find both numbers.`,
        `दूसरी संख्या ${a + b} − x है, इसलिए x(${a + b} − x) = ${a * b}, अर्थात ${poly2(1, -(a + b), a * b)} = 0। मूल ${a} और ${b} हैं — यही दो संख्याएँ हैं।`,
        `The other number is ${a + b} − x, so x(${a + b} − x) = ${a * b}, i.e. ${poly2(1, -(a + b), a * b)} = 0. The roots are ${a} and ${b} — the two numbers.`);
    },
    (r) => {
      const age = ri(r, 6, 40), t = ri(r, 3, 20);
      const prod = age * (age + t);
      return mk("ch04-word", "real-life", `वर्तमान आयु ${age} वर्ष`,
        `एक व्यक्ति की वर्तमान आयु और ${t} वर्ष बाद की आयु का गुणनफल ${prod} है। वर्तमान आयु x मानकर समीकरण बनाइए और आयु निकालिए।`,
        `The product of a person's present age and their age after ${t} years is ${prod}. Taking the present age as x, form an equation and find the age.`,
        `x(x + ${t}) = ${prod}, अर्थात ${poly2(1, t, -prod)} = 0। गुणनखंड (x − ${age})(x + ${age + t}) = 0 से x = ${age} (ऋणात्मक मूल अस्वीकृत)। वर्तमान आयु ${age} वर्ष है।`,
        `x(x + ${t}) = ${prod}, i.e. ${poly2(1, t, -prod)} = 0. Factorising, (x − ${age})(x + ${age + t}) = 0 gives x = ${age} (negative root rejected). The present age is ${age} years.`);
    },
    (r) => {
      const v = pick(r, [20, 30, 40, 60]), dv = pick(r, [5, 10, 20]);
      const dist = (v * (v + dv) / dv) * ri(r, 1, 3);
      const t1 = dist / v, t2 = dist / (v + dv);
      return mk("ch04-word", "real-life", `चाल ${v} किमी/घंटा`,
        `एक गाड़ी ${dist} किमी की यात्रा ${v} किमी/घंटा की चाल से तय करती है। यदि चाल ${dv} किमी/घंटा अधिक होती तो समय ${fmt(t1 - t2)} घंटा कम लगता। चाल x मानकर समीकरण की बनावट लिखिए और दिखाइए कि x = ${v} उसे संतुष्ट करता है।`,
        `A vehicle covers ${dist} km at ${v} km/h. If the speed were ${dv} km/h more, the time would be ${fmt(t1 - t2)} hours less. Taking the speed as x, write the structure of the equation and show that x = ${v} satisfies it.`,
        `समीकरण ${dist}/x − ${dist}/(x + ${dv}) = ${fmt(t1 - t2)} है, जो सरल करने पर द्विघात बनती है। x = ${v} रखने पर ${dist}/${v} − ${dist}/${v + dv} = ${fmt(t1)} − ${fmt(t2)} = ${fmt(t1 - t2)} — संतुष्ट। चाल ${v} किमी/घंटा है।`,
        `The equation is ${dist}/x − ${dist}/(x + ${dv}) = ${fmt(t1 - t2)}, which simplifies to a quadratic. Putting x = ${v} gives ${dist}/${v} − ${dist}/${v + dv} = ${fmt(t1)} − ${fmt(t2)} = ${fmt(t1 - t2)} — satisfied. The speed is ${v} km/h.`);
    },
    (r) => {
      const [p, q, h] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]] as const);
      const s = ri(r, 1, 6);
      const a = p * s, b = q * s, hyp = h * s;
      return mk("ch04-word", "real-life", `भुजाएँ ${a} सेमी और ${b} सेमी`,
        `समकोण त्रिभुज का कर्ण ${hyp} सेमी है और एक भुजा दूसरी से ${b - a} सेमी लंबी है। छोटी भुजा x मानकर द्विघात समीकरण बनाइए और भुजाएँ निकालिए।`,
        `A right triangle has hypotenuse ${hyp} cm and one leg ${b - a} cm longer than the other. Taking the shorter leg as x, form a quadratic equation and find the legs.`,
        `x² + (x + ${b - a})² = ${hyp}², अर्थात ${poly2(2, 2 * (b - a), (b - a) ** 2 - hyp * hyp)} = 0। हल x = ${a} (ऋणात्मक मूल अस्वीकृत), इसलिए भुजाएँ ${a} सेमी और ${b} सेमी हैं।`,
        `x² + (x + ${b - a})² = ${hyp}², i.e. ${poly2(2, 2 * (b - a), (b - a) ** 2 - hyp * hyp)} = 0. The solution is x = ${a} (negative root rejected), so the legs are ${a} cm and ${b} cm.`);
    },
    (r) => {
      const n = ri(r, 5, 40);
      return mk("ch04-word", "real-life", `संख्याएँ ${n} और ${n + 1}`,
        `दो क्रमागत धनात्मक पूर्णांकों का गुणनफल ${n * (n + 1)} है। छोटी संख्या x मानकर समीकरण बनाइए और संख्याएँ निकालिए।`,
        `The product of two consecutive positive integers is ${n * (n + 1)}. Taking the smaller number as x, form an equation and find the numbers.`,
        `x(x + 1) = ${n * (n + 1)}, अर्थात ${poly2(1, 1, -n * (n + 1))} = 0। गुणनखंड (x − ${n})(x + ${n + 1}) = 0 से x = ${n}; संख्याएँ ${n} और ${n + 1} हैं।`,
        `x(x + 1) = ${n * (n + 1)}, i.e. ${poly2(1, 1, -n * (n + 1))} = 0. Factorising, (x − ${n})(x + ${n + 1}) = 0 gives x = ${n}; the numbers are ${n} and ${n + 1}.`);
    },
    // ---- why-proof ----
    (r) => {
      const b = pick(r, [4, 6, 8, 10, 12, 14]), c = ri(r, 2, 40);
      const half = b / 2;
      return mk("ch04-formula", "why-proof", `(x + ${half})² = ${half * half + c}`,
        `पूर्ण वर्ग बनाकर दिखाइए: ${poly2(1, b, -c)} = 0 को (x + ${half})² के रूप में कैसे लिखा जाता है? यह चरण द्विघात सूत्र की नींव क्यों है?`,
        `By completing the square, show how ${poly2(1, b, -c)} = 0 is written in the form (x + ${half})². Why is this step the foundation of the quadratic formula?`,
        `x² + ${b}x = (x + ${half})² − ${half * half}, इसलिए समीकरण (x + ${half})² = ${half * half + c} बनती है। वर्गमूल लेने से हल मिलता है — सामान्य रूप में यही प्रक्रिया द्विघात सूत्र देती है।`,
        `x² + ${b}x = (x + ${half})² − ${half * half}, so the equation becomes (x + ${half})² = ${half * half + c}. Taking square roots gives the solution — done in general, this process yields the quadratic formula.`);
    },
    (r) => {
      const a = ri(r, -12, 12) || 3; let b = ri(r, -12, 12) || 9; if (b === a) b -= 5;
      const D = (a - b) ** 2;
      return mk("ch04-discriminant", "why-proof", `D = ${D} > 0, दो कटान-बिंदु`,
        `समीकरण ${poly2(1, -(a + b), a * b)} = 0 का विविक्तकर धनात्मक है। आलेख की भाषा में समझाइए कि D > 0 होने से दो भिन्न वास्तविक मूल क्यों मिलते हैं।`,
        `The discriminant of ${poly2(1, -(a + b), a * b)} = 0 is positive. Explain in graph language why D > 0 gives two distinct real roots.`,
        `D = ${(a + b) ** 2} − 4×${a * b} = ${D} > 0, इसलिए सूत्र में √D वास्तविक और शून्येतर है, जिससे ± से दो अलग मान मिलते हैं: ${a} और ${b}। आलेख x-अक्ष को दो बिंदुओं पर काटता है।`,
        `D = ${(a + b) ** 2} − 4×${a * b} = ${D} > 0, so √D in the formula is real and non-zero, giving two different values from ±: ${a} and ${b}. The graph cuts the x-axis at two points.`);
    },
    (r) => {
      const a = ri(r, 2, 9), c = ri(r, 2, 40);
      return mk("ch04-discriminant", "why-proof", `कोई वास्तविक मूल नहीं`,
        `समीकरण ${a}x² + ${c} = 0 का कोई वास्तविक मूल क्यों नहीं है? विविक्तकर और वर्ग के चिह्न, दोनों से कारण दीजिए।`,
        `Why does the equation ${a}x² + ${c} = 0 have no real root? Give reasons from both the discriminant and the sign of a square.`,
        `D = 0 − 4×${a}×${c} = ${-4 * a * c} < 0, इसलिए सूत्र में ऋणात्मक संख्या का वर्गमूल आता है — वास्तविक मूल नहीं। सीधे भी: ${a}x² ≥ 0, इसलिए ${a}x² + ${c} ≥ ${c} > 0, कभी शून्य नहीं।`,
        `D = 0 − 4×${a}×${c} = ${-4 * a * c} < 0, so the formula needs the square root of a negative number — no real roots. Directly too: ${a}x² ≥ 0, so ${a}x² + ${c} ≥ ${c} > 0, never zero.`);
    },
    (r) => {
      const a = ri(r, -15, 15) || 6;
      return mk("ch04-discriminant", "why-proof", `शीर्ष (${a}, 0) पर छूता है`,
        `y = ${poly2(1, -2 * a, a * a)} का आलेख x-अक्ष को छूता है, काटता नहीं। विविक्तकर और वर्ग-रूप से कारण दीजिए।`,
        `The graph of y = ${poly2(1, -2 * a, a * a)} touches the x-axis but does not cross it. Give reasons from the discriminant and the square form.`,
        `y = (x ${sgn(-a)})² ≥ 0 हमेशा, और x = ${a} पर y = 0। इसलिए आलेख (${a}, 0) पर छूकर लौटता है। विविक्तकर D = 0 है, जो बराबर मूलों की पहचान है।`,
        `y = (x ${sgn(-a)})² ≥ 0 always, and y = 0 at x = ${a}. So the graph touches at (${a}, 0) and turns back. The discriminant D = 0, the mark of equal roots.`);
    },
    (r) => {
      const a = ri(r, 3, 20), b = ri(r, 3, 20);
      return mk("ch04-formula", "why-proof", `मूल ${a} और ${-b}, विपरीत चिह्न`,
        `समीकरण ${poly2(1, b - a, -a * b)} = 0 में अचर पद ऋणात्मक है। मूल निकाले बिना बताइए कि मूलों के चिह्न कैसे होंगे, फिर मूल निकालकर जाँचिए।`,
        `In the equation ${poly2(1, b - a, -a * b)} = 0 the constant term is negative. Without finding the roots, state what their signs will be, then find the roots to check.`,
        `मूलों का गुणनफल c/a = ${-a * b} ऋणात्मक है, इसलिए मूल विपरीत चिह्नों के होंगे। गुणनखंड (x − ${a})(x + ${b}) = 0 से मूल ${a} और ${-b} हैं — जाँच पूरी।`,
        `The product of the roots is c/a = ${-a * b}, negative, so the roots have opposite signs. Factorising, (x − ${a})(x + ${b}) = 0 gives roots ${a} and ${-b} — the check works.`);
    },
    (r) => {
      const a = ri(r, -15, 15) || 4; let b = ri(r, -15, 15) || -9; if (b === a) b += 6;
      return mk("ch04-factor", "why-proof", `x = ${a} या x = ${b}`,
        `गुणनखंड विधि की नींव समझाइए: (x ${sgn(-a)})(x ${sgn(-b)}) = 0 से x = ${a} या x = ${b} क्यों निकलता है? "शून्य-गुणनफल गुण" का नाम लेकर कारण लिखिए।`,
        `Explain the foundation of factorisation: why does (x ${sgn(-a)})(x ${sgn(-b)}) = 0 give x = ${a} or x = ${b}? Name the zero-product property in your reason.`,
        `शून्य-गुणनफल गुण कहता है: दो संख्याओं का गुणनफल शून्य हो तो कम-से-कम एक संख्या शून्य होती है। इसलिए x ${sgn(-a)} = 0 या x ${sgn(-b)} = 0, अर्थात x = ${a} या x = ${b}।`,
        `The zero-product property says: if a product of two numbers is zero, at least one of them is zero. Hence x ${sgn(-a)} = 0 or x ${sgn(-b)} = 0, i.e. x = ${a} or x = ${b}.`);
    },
    // ---- two-concept ----
    (r) => {
      const A = ri(r, 2, 9), a = ri(r, -12, 12) || 3; let b = ri(r, -12, 12) || 10; if (b === a) b -= 4;
      const B = -A * (a + b), C = A * a * b;
      return mk("ch04-factor", "two-concept", `मूल ${a}, ${b}; योग ${a + b}, गुणनफल ${a * b}`,
        `${poly2(A, B, C)} = 0 के मूल गुणनखंड से निकालिए, फिर गुणांकों से योग-गुणनफल निकालकर मेल दिखाइए।`,
        `Find the roots of ${poly2(A, B, C)} = 0 by factorisation, then find the sum and product from the coefficients and show they match.`,
        `${A} उभयनिष्ठ लेने पर ${A}(x ${sgn(-a)})(x ${sgn(-b)}) = 0, मूल ${a} और ${b}। गुणांकों से योग = ${-B}/${A} = ${a + b} और गुणनफल = ${C}/${A} = ${a * b} — मेल खाता है।`,
        `Taking out ${A}, ${A}(x ${sgn(-a)})(x ${sgn(-b)}) = 0, roots ${a} and ${b}. From coefficients, sum = ${-B}/${A} = ${a + b} and product = ${C}/${A} = ${a * b} — they match.`);
    },
    (r) => {
      const a = ri(r, 2, 8), root = ri(r, -15, 15) || 5;
      const b = -2 * a * root, k = a * root * root;
      return mk("ch04-discriminant", "two-concept", `k = ${k}, मूल ${root}`,
        `समीकरण ${a}x² ${sgn(b)}x + k = 0 के मूल बराबर हैं। k और वह बराबर मूल, दोनों निकालिए।`,
        `The equation ${a}x² ${sgn(b)}x + k = 0 has equal roots. Find both k and that equal root.`,
        `D = ${b}² − 4×${a}k = 0 से k = ${k}। बराबर मूल x = −b/2a = ${-b}/${2 * a} = ${root}। जाँच: ${a}(x ${sgn(-root)})² का विस्तार यही समीकरण है।`,
        `D = ${b}² − 4×${a}k = 0 gives k = ${k}. The equal root is x = −b/2a = ${-b}/${2 * a} = ${root}. Check: expanding ${a}(x ${sgn(-root)})² gives this equation.`);
    },
    (r) => {
      const a = ri(r, -12, 12) || 2; let b = ri(r, -12, 12) || 8; if (b === a) b += 5;
      const t = ri(r, 2, 10);
      return mk("ch04-formula", "two-concept", `नए मूल ${a + t}, ${b + t}; समीकरण ${poly2(1, -(a + b + 2 * t), (a + t) * (b + t))} = 0`,
        `मूल ${a} और ${b} हैं। दोनों मूलों में ${t} जोड़ने पर नई समीकरण (x² का गुणांक 1) बनाइए और योग में बदलाव बताइए।`,
        `The roots are ${a} and ${b}. Adding ${t} to both roots, build the new equation (coefficient of x² is 1) and state the change in the sum.`,
        `नए मूल ${a + t} और ${b + t}: योग ${a + b + 2 * t} (पुराने से ${2 * t} अधिक), गुणनफल ${(a + t) * (b + t)}। समीकरण ${poly2(1, -(a + b + 2 * t), (a + t) * (b + t))} = 0।`,
        `The new roots are ${a + t} and ${b + t}: sum ${a + b + 2 * t} (${2 * t} more than before), product ${(a + t) * (b + t)}. The equation is ${poly2(1, -(a + b + 2 * t), (a + t) * (b + t))} = 0.`);
    },
    (r) => {
      const a = ri(r, -12, 12) || 3; let b = ri(r, -12, 12) || 7; if (b === a) b -= 6;
      const S = a + b, P = a * b;
      return mk("ch04-formula", "two-concept", `α² + β² = ${a * a + b * b}`,
        `समीकरण ${poly2(1, -S, P)} = 0 के मूल α और β हैं। मूल निकाले बिना α² + β² निकालिए — (α+β)² के विस्तार का उपयोग कीजिए।`,
        `The roots of ${poly2(1, -S, P)} = 0 are α and β. Without finding the roots, compute α² + β² using the expansion of (α+β)².`,
        `α+β = ${S} और αβ = ${P}। α² + β² = (α+β)² − 2αβ = ${S}² − 2×${P} = ${a * a + b * b}।`,
        `α+β = ${S} and αβ = ${P}. Then α² + β² = (α+β)² − 2αβ = ${S}² − 2×${P} = ${a * a + b * b}.`);
    },
    (r) => {
      const a = pick(r, [-9, -6, -5, -3, -2, 2, 3, 5, 6, 9]);
      let b = pick(r, [-10, -5, -4, -2, 2, 4, 5, 10]); if (b === a) b = -b;
      return mk("ch04-formula", "two-concept", `1/α + 1/β = ${frac(a + b, a * b)}`,
        `मूल α = ${a} और β = ${b} हैं। 1/α + 1/β का मान योग-गुणनफल के रूप में निकालिए: पहले α+β और αβ लिखिए, फिर भिन्न सरल कीजिए।`,
        `The roots are α = ${a} and β = ${b}. Compute 1/α + 1/β in terms of sum and product: first write α+β and αβ, then simplify the fraction.`,
        `α+β = ${a + b}, αβ = ${a * b}। 1/α + 1/β = (α+β)/αβ = ${a + b}/${a * b} = ${frac(a + b, a * b)}।`,
        `α+β = ${a + b} and αβ = ${a * b}. Then 1/α + 1/β = (α+β)/αβ = ${a + b}/${a * b} = ${frac(a + b, a * b)}.`);
    },
    (r) => {
      const b = ri(r, -14, 14) || 6, c = ri(r, 2, 35);
      const D = b * b + 4 * c;
      return mk("ch04-discriminant", "two-concept", `D = ${D} > 0; मूल (${-b} ± √${D})/2`,
        `समीकरण ${poly2(1, b, -c)} = 0 के लिए पहले विविक्तकर से मूलों की प्रकृति बताइए, फिर सूत्र से मूल लिखिए। दोनों चरणों का संबंध भी लिखिए।`,
        `For the equation ${poly2(1, b, -c)} = 0, first state the nature of the roots from the discriminant, then write the roots by the formula. Also write how the two steps are related.`,
        `D = ${b}² + 4×${c} = ${D} > 0, इसलिए दो भिन्न वास्तविक मूल हैं। सूत्र से मूल (${-b} ± √${D})/2 हैं — D का धनात्मक होना ही √D को वास्तविक बनाता है।`,
        `D = ${b}² + 4×${c} = ${D} > 0, so there are two distinct real roots. By the formula they are (${-b} ± √${D})/2 — the positivity of D is exactly what makes √D real.`);
    },
    // ---- estimate ----
    (r) => {
      const k = ri(r, 4, 25), c = k * k + ri(r, 1, 2 * k);
      return mk("ch04-formula", "estimate", `धनात्मक मूल ${k} और ${k + 1} के बीच`,
        `समीकरण x² − ${c} = 0 के धनात्मक मूल का अंदाज़ा लगाइए: वह किन दो क्रमागत पूर्णांकों के बीच है? वर्गों से जाँच दिखाइए।`,
        `Estimate the positive root of x² − ${c} = 0: between which two consecutive integers does it lie? Show the check with squares.`,
        `मूल √${c} है। ${k}² = ${k * k} < ${c} < ${(k + 1) * (k + 1)} = ${k + 1}², इसलिए धनात्मक मूल ${k} और ${k + 1} के बीच है, लगभग ${fmt(Math.sqrt(c))}।`,
        `The root is √${c}. Since ${k}² = ${k * k} < ${c} < ${(k + 1) * (k + 1)} = ${k + 1}², the positive root lies between ${k} and ${k + 1}, about ${fmt(Math.sqrt(c))}.`);
    },
    (r) => {
      const b = ri(r, 2, 14), c = ri(r, 2, 40);
      const D = b * b + 4 * c, root = (-b + Math.sqrt(D)) / 2;
      return mk("ch04-formula", "estimate", `बड़ा मूल लगभग ${fmt(root)}`,
        `समीकरण ${poly2(1, b, -c)} = 0 के बड़े मूल का एक दशमलव स्थान तक अंदाज़ा लगाइए। विविक्तकर का वर्गमूल अंदाज़े से निकालिए।`,
        `Estimate the larger root of ${poly2(1, b, -c)} = 0 to one decimal place. Estimate the square root of the discriminant.`,
        `D = ${b}² + 4×${c} = ${D}, √${D} ≈ ${fmt(Math.sqrt(D))}। बड़ा मूल = (${-b} + ${fmt(Math.sqrt(D))})/2 ≈ ${fmt(root)}।`,
        `D = ${b}² + 4×${c} = ${D} and √${D} ≈ ${fmt(Math.sqrt(D))}. The larger root is (${-b} + ${fmt(Math.sqrt(D))})/2 ≈ ${fmt(root)}.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 15, 40), c = ri(r, 2, 20);
      const D = b * b - 4 * a * c;
      return mk("ch04-discriminant", "estimate", `D = ${D} > 0, दो वास्तविक मूल`,
        `समीकरण ${poly2(a, b, c)} = 0 में b² और 4ac के आकार की तुलना करके मूलों की प्रकृति का अंदाज़ा लगाइए, फिर D निकालकर जाँचिए।`,
        `In the equation ${poly2(a, b, c)} = 0, compare the sizes of b² and 4ac to estimate the nature of the roots, then compute D to check.`,
        `b² = ${b * b} और 4ac = ${4 * a * c}; b² बड़ा है, इसलिए D धनात्मक होगा। असल में D = ${b * b} − ${4 * a * c} = ${D} > 0, दो भिन्न वास्तविक मूल हैं।`,
        `b² = ${b * b} and 4ac = ${4 * a * c}; b² is larger, so D will be positive. In fact D = ${b * b} − ${4 * a * c} = ${D} > 0, giving two distinct real roots.`);
    },
    (r) => {
      const S = ri(r, 10, 60), P = ri(r, 5, 80);
      return mk("ch04-formula", "estimate", `योग ${S} धनात्मक, गुणनफल ${P} धनात्मक — दोनों मूल धनात्मक (यदि वास्तविक हों)`,
        `मूलों का योग ${S} और गुणनफल ${P} है। मूल निकाले बिना उनके चिह्नों का अंदाज़ा लगाइए और कारण दीजिए।`,
        `The sum of the roots is ${S} and their product is ${P}. Without finding the roots, estimate their signs and give a reason.`,
        `गुणनफल धनात्मक है, इसलिए मूल एक ही चिह्न के हैं; योग धनात्मक है, इसलिए दोनों धनात्मक हैं (यदि वास्तविक हों)। ऋणात्मक होते तो योग ऋणात्मक होता।`,
        `The product is positive, so the roots have the same sign; the sum is positive, so both are positive (if real). If both were negative, the sum would be negative.`);
    },
    (r) => {
      const a = ri(r, -15, 15) || 6, c = ri(r, 2, 50);
      return mk("ch04-discriminant", "estimate", `न्यूनतम मान ${c} है x = ${a} पर`,
        `y = (x ${sgn(-a)})² + ${c} का न्यूनतम मान और वह x निकालिए जहाँ वह मिलता है। इससे समीकरण (x ${sgn(-a)})² + ${c} = 0 के मूलों के बारे में क्या निष्कर्ष निकलता है?`,
        `Find the minimum value of y = (x ${sgn(-a)})² + ${c} and the x where it occurs. What does this imply about the roots of (x ${sgn(-a)})² + ${c} = 0?`,
        `वर्ग ऋणेतर है, इसलिए y ≥ ${c}, न्यूनतम ${c} x = ${a} पर। y कभी शून्य नहीं होता, इसलिए समीकरण का कोई वास्तविक मूल नहीं है।`,
        `A square is non-negative, so y ≥ ${c}, with minimum ${c} at x = ${a}. Since y is never zero, the equation has no real root.`);
    },
    (r) => {
      const a = ri(r, 5, 30);
      const pu = (a - 1) ** 2 - a * a - 2 * a, pv = (a + 1) ** 2 - a * a - 2 * a;
      return mk("ch04-formula", "estimate", `${a} और ${a + 1} के बीच मूल`,
        `p(x) = x² − ${a * a + 2 * a} के लिए p(${a}) = ${a * a - a * a - 2 * a} और p(${a + 1}) = ${pv} है। चिह्न-परिवर्तन से मूल की स्थिति का अंदाज़ा लगाइए।`,
        `For p(x) = x² − ${a * a + 2 * a}, p(${a}) = ${-2 * a} and p(${a + 1}) = ${pv}. From the sign change, estimate the position of a root.`,
        `p(${a}) = ${-2 * a} ऋणात्मक और p(${a + 1}) = ${pv} धनात्मक है, इसलिए ${a} और ${a + 1} के बीच एक मूल है — आलेख वहाँ x-अक्ष काटता है।`,
        `p(${a}) = ${-2 * a} is negative and p(${a + 1}) = ${pv} is positive, so there is a root between ${a} and ${a + 1} — the graph crosses the x-axis there.`);
    },
    // ---- table-graph ----
    (r) => {
      const a = ri(r, 3, 20);
      const vals = [a - 1, a, a + 1].map((x) => x * x - a * a);
      return mk("ch04-factor", "table-graph", `x = ${a} मूल है`,
        `तालिका पढ़िए: x = ${a - 1} पर p(x) = ${vals[0]}, x = ${a} पर p(x) = ${vals[1]}, x = ${a + 1} पर p(x) = ${vals[2]}, जहाँ p(x) = x² − ${a * a}। तालिका से एक मूल पहचानिए और दूसरा मूल बताइए।`,
        `Read the table: at x = ${a - 1}, p(x) = ${vals[0]}; at x = ${a}, p(x) = ${vals[1]}; at x = ${a + 1}, p(x) = ${vals[2]}, where p(x) = x² − ${a * a}. Identify one root from the table and give the other root.`,
        `x = ${a} पर p(x) = 0 है, इसलिए ${a} मूल है। समीकरण x² = ${a * a} का दूसरा मूल ${-a} है, जो तालिका के x-मानों में नहीं है।`,
        `At x = ${a}, p(x) = 0, so ${a} is a root. The other root of x² = ${a * a} is ${-a}, which is not among the table's x-values.`);
    },
    (r) => {
      const a = ri(r, -15, 15) || 4; let b = ri(r, -15, 15) || -8; if (b === a) b += 5;
      return mk("ch04-discriminant", "table-graph", `मूल ${a}, ${b}; योग ${a + b}`,
        `परवलय x-अक्ष को (${a}, 0) और (${b}, 0) पर काटता है। मूल और उनका योग आलेख से पढ़िए, और विविक्तकर के चिह्न के बारे में निष्कर्ष लिखिए।`,
        `A parabola cuts the x-axis at (${a}, 0) and (${b}, 0). Read the roots and their sum from the graph, and write a conclusion about the sign of the discriminant.`,
        `मूल ${a} और ${b} हैं, योग ${a + b}। दो अलग कटान-बिंदु हैं, इसलिए विविक्तकर धनात्मक है (D > 0)।`,
        `The roots are ${a} and ${b}, with sum ${a + b}. There are two distinct intersection points, so the discriminant is positive (D > 0).`);
    },
    (r) => {
      const a = ri(r, -18, 18) || 7;
      return mk("ch04-discriminant", "table-graph", `बराबर मूल ${a}, D = 0`,
        `आलेख x-अक्ष को केवल (${a}, 0) पर छूता है। मूलों की प्रकृति और विविक्तकर के बारे में निष्कर्ष लिखिए, और ऐसी समीकरण का एक उदाहरण दीजिए।`,
        `A graph touches the x-axis only at (${a}, 0). Write conclusions about the nature of the roots and the discriminant, and give an example of such an equation.`,
        `एक ही कटान-बिंदु छूने के रूप में है, इसलिए मूल बराबर हैं: दोनों ${a}, और D = 0। उदाहरण: (x ${sgn(-a)})² = 0, अर्थात ${poly2(1, -2 * a, a * a)} = 0।`,
        `There is a single touching point, so the roots are equal: both ${a}, and D = 0. Example: (x ${sgn(-a)})² = 0, i.e. ${poly2(1, -2 * a, a * a)} = 0.`);
    },
    (r) => {
      const a = ri(r, 2, 9), c = ri(r, 3, 60);
      return mk("ch04-discriminant", "table-graph", `D < 0, कोई वास्तविक मूल नहीं`,
        `आलेख पूरी तरह x-अक्ष के ऊपर है और उसे कभी नहीं काटता, जैसे y = ${a}x² + ${c}। विविक्तकर के चिह्न और मूलों के बारे में निष्कर्ष लिखिए।`,
        `A graph lies entirely above the x-axis and never cuts it, like y = ${a}x² + ${c}. Write conclusions about the sign of the discriminant and the roots.`,
        `कटान-बिंदु नहीं है, इसलिए कोई वास्तविक मूल नहीं और D < 0। यहाँ D = −4×${a}×${c} = ${-4 * a * c} < 0, और y ≥ ${c} > 0 हमेशा।`,
        `There is no intersection point, so there are no real roots and D < 0. Here D = −4×${a}×${c} = ${-4 * a * c} < 0, and y ≥ ${c} > 0 always.`);
    },
    (r) => {
      const a = ri(r, -12, 12) || 5, c = ri(r, -30, 30) || 8;
      const vals = [a - 1, a, a + 1].map((x) => (x - a) ** 2 + c);
      return mk("ch04-discriminant", "table-graph", `न्यूनतम ${c} है x = ${a} पर`,
        `तालिका में y = (x ${sgn(-a)})² ${sgn(c)} के मान हैं: x = ${a - 1} पर ${vals[0]}, x = ${a} पर ${vals[1]}, x = ${a + 1} पर ${vals[2]}। तालिका से न्यूनतम मान और शीर्ष का x पढ़िए।`,
        `A table gives values of y = (x ${sgn(-a)})² ${sgn(c)}: at x = ${a - 1}, ${vals[0]}; at x = ${a}, ${vals[1]}; at x = ${a + 1}, ${vals[2]}. Read the minimum value and the vertex x from the table.`,
        `मान दोनों ओर ${vals[0]} और बीच में ${vals[1]} है — न्यूनतम ${c} है, x = ${a} पर। यही परवलय का शीर्ष (${a}, ${c}) है।`,
        `The values are ${vals[0]} on both sides and ${vals[1]} in the middle — the minimum is ${c}, at x = ${a}. This is the vertex (${a}, ${c}) of the parabola.`);
    },
    (r) => {
      const a = ri(r, 3, 20), b = ri(r, 3, 20);
      const lo = Math.min(a, b), hi = Math.max(a, b);
      return mk("ch04-factor", "table-graph", `${lo} < x < ${hi} पर ऋणात्मक`,
        `p(x) = (x − ${a})(x − ${b}) के चिह्न की तालिका बनाइए: दोनों मूलों के बीच और बाहर p(x) का चिह्न क्या है? गुणनखंडों के चिह्न से कारण दीजिए।`,
        `Make a sign table for p(x) = (x − ${a})(x − ${b}): what is the sign of p(x) between the roots and outside them? Justify from the signs of the factors.`,
        `मूलों के बीच एक गुणनखंड धनात्मक और दूसरा ऋणात्मक है, इसलिए p(x) ऋणात्मक (${lo} < x < ${hi})। बाहर दोनों गुणनखंड एक ही चिह्न के हैं, इसलिए p(x) धनात्मक।`,
        `Between the roots one factor is positive and the other negative, so p(x) is negative (${lo} < x < ${hi}). Outside, both factors have the same sign, so p(x) is positive.`);
    },
    // ---- statement ----
    (r) => {
      const c = ri(r, 2, 60);
      return mk("ch04-discriminant", "statement", `गलत; x² + ${c} = 0 का कोई वास्तविक मूल नहीं`,
        `कथन: "हर द्विघात समीकरण के दो वास्तविक मूल होते हैं।" x² + ${c} = 0 से जाँचकर कथन का निर्णय कीजिए और सही बात लिखिए।`,
        `Statement: "Every quadratic equation has two real roots." Test it with x² + ${c} = 0, decide the statement, and write the correct fact.`,
        `गलत। x² + ${c} ≥ ${c} > 0, इसलिए कोई वास्तविक मूल नहीं; D = ${-4 * c} < 0। सही बात: अधिकतम दो वास्तविक मूल होते हैं, शून्य भी हो सकते हैं।`,
        `False. x² + ${c} ≥ ${c} > 0, so there is no real root; D = ${-4 * c} < 0. The correct fact: there are at most two real roots, possibly none.`);
    },
    (r) => {
      const a = ri(r, 2, 15), b = ri(r, 2, 15);
      const D = (a - b) ** 2;
      return mk("ch04-discriminant", "statement", `सही है; D = ${D} पूर्ण वर्ग है`,
        `कथन: "पूर्णांक गुणांकों वाली द्विघात समीकरण का विविक्तकर पूर्ण वर्ग हो तो मूल परिमेय होते हैं।" ${poly2(1, -(a + b), a * b)} = 0 से जाँचिए और सामान्य कारण दीजिए।`,
        `Statement: "If the discriminant of a quadratic with integer coefficients is a perfect square, the roots are rational." Test it with ${poly2(1, -(a + b), a * b)} = 0 and give a general reason.`,
        `सही है। यहाँ D = ${D} = ${Math.abs(a - b)}², √D पूर्णांक है, इसलिए सूत्र से मूल ${a} और ${b} परिमेय (पूर्णांक) मिलते हैं। सामान्यतः सूत्र में केवल पूर्णांक और √D आता है।`,
        `True. Here D = ${D} = ${Math.abs(a - b)}², so √D is an integer and the formula gives rational (integer) roots ${a} and ${b}. In general the formula involves only integers and √D.`);
    },
    (r) => {
      const a = ri(r, 2, 15), b = ri(r, 2, 15);
      return mk("ch04-formula", "statement", `गलत; योग ${a + b} है`,
        `कथन: "मूलों का योग b/a होता है।" ${poly2(1, -(a + b), a * b)} = 0 से जाँचकर कथन का निर्णय कीजिए और सही सूत्र लिखिए।`,
        `Statement: "The sum of the roots is b/a." Test it with ${poly2(1, -(a + b), a * b)} = 0, decide the statement, and write the correct formula.`,
        `गलत। यहाँ b/a = ${-(a + b)}, पर मूल ${a} और ${b} का योग ${a + b} है। सही सूत्र योग = −b/a है।`,
        `False. Here b/a = ${-(a + b)}, but the roots ${a} and ${b} sum to ${a + b}. The correct formula is sum = −b/a.`);
    },
    (r) => {
      const a = ri(r, 3, 20), b = ri(r, 3, 20);
      return mk("ch04-formula", "statement", `सही है`,
        `कथन: "मूलों का गुणनफल ऋणात्मक हो तो मूल विपरीत चिह्नों के होते हैं।" ${poly2(1, b - a, -a * b)} = 0 से जाँचिए और सामान्य कारण दीजिए।`,
        `Statement: "If the product of the roots is negative, the roots have opposite signs." Test it with ${poly2(1, b - a, -a * b)} = 0 and give a general reason.`,
        `सही है। यहाँ गुणनफल ${-a * b} ऋणात्मक है और मूल ${a} व ${-b} विपरीत चिह्नों के हैं। दो संख्याओं का गुणनफल ऋणात्मक तभी होता है जब चिह्न विपरीत हों।`,
        `True. Here the product ${-a * b} is negative and the roots ${a} and ${-b} have opposite signs. A product of two numbers is negative exactly when the signs are opposite.`);
    },
    (r) => {
      const a = ri(r, -18, 18) || 8;
      return mk("ch04-discriminant", "statement", `सही है; D = 0`,
        `कथन: "मूल बराबर हों तो विविक्तकर शून्य होता है।" ${poly2(1, -2 * a, a * a)} = 0 से जाँचिए और सूत्र से सामान्य कारण दीजिए।`,
        `Statement: "If the roots are equal, the discriminant is zero." Test it with ${poly2(1, -2 * a, a * a)} = 0 and give a general reason from the formula.`,
        `सही है। यहाँ मूल दोनों ${a} हैं और D = ${(-2 * a) ** 2} − 4×${a * a} = 0। सूत्र में मूल (−b ± √D)/2a हैं; बराबर होने के लिए √D = 0, अर्थात D = 0 चाहिए।`,
        `True. Here both roots are ${a} and D = ${(-2 * a) ** 2} − 4×${a * a} = 0. In the formula the roots are (−b ± √D)/2a; for them to be equal we need √D = 0, i.e. D = 0.`);
    },
    (r) => {
      const c = ri(r, 2, 40);
      const k = Math.floor(Math.sqrt(c));
      const cc = k * k === c ? c + 1 : c;
      return mk("ch04-formula", "statement", `गलत; मूल ±√${cc} अपरिमेय हैं`,
        `कथन: "पूर्णांक गुणांकों वाली द्विघात समीकरण के मूल हमेशा पूर्णांक होते हैं।" x² − ${cc} = 0 से जाँचकर कथन का निर्णय कीजिए।`,
        `Statement: "The roots of a quadratic with integer coefficients are always integers." Test it with x² − ${cc} = 0 and decide the statement.`,
        `गलत। मूल ±√${cc} हैं और ${cc} पूर्ण वर्ग नहीं है, इसलिए मूल अपरिमेय हैं, पूर्णांक तो दूर। गुणांक पूर्णांक होने से मूल पूर्णांक होना ज़रूरी नहीं।`,
        `False. The roots are ±√${cc} and ${cc} is not a perfect square, so the roots are irrational, let alone integers. Integer coefficients do not force integer roots.`);
    },
  ],
  // ================= ch05 Arithmetic Progressions =================
  ch05: [
    // ---- direct ----
    (r) => {
      const a = ri(r, -20, 60), d = ri(r, 2, 15), n = ri(r, 8, 40);
      const an = a + (n - 1) * d;
      return mk("ch05-nth", "direct", `a${n} = ${an}`,
        `AP का पहला पद ${a} और सार्व अंतर ${d} है। ${n}वाँ पद निकालिए। सूत्र में (n−1) क्यों आता है, एक पंक्ति में समझाइए।`,
        `An AP has first term ${a} and common difference ${d}. Find the ${n}th term. Explain in one line why (n−1) appears in the formula.`,
        `a_n = a + (n−1)d = ${a} + ${n - 1}×${d} = ${an}। पहले पद से ${n}वें पद तक ${n - 1} छलाँगें लगती हैं, इसलिए (n−1) आता है।`,
        `a_n = a + (n−1)d = ${a} + ${n - 1}×${d} = ${an}. There are ${n - 1} jumps from the first term to the ${n}th, hence the (n−1).`);
    },
    (r) => {
      const a = ri(r, 2, 60), d = ri(r, 2, 15), n = ri(r, 8, 40);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      return mk("ch05-sum", "direct", `S${n} = ${fmt(S)}`,
        `AP का पहला पद ${a}, सार्व अंतर ${d} है। पहले ${n} पदों का योग निकालिए।`,
        `An AP has first term ${a} and common difference ${d}. Find the sum of the first ${n} terms.`,
        `S_n = n/2[2a + (n−1)d] = ${n}/2 × [${2 * a} + ${n - 1}×${d}] = ${fmt(S)}।`,
        `S_n = n/2[2a + (n−1)d] = ${n}/2 × [${2 * a} + ${n - 1}×${d}] = ${fmt(S)}.`);
    },
    (r) => {
      const a = ri(r, -30, 50), d = ri(r, -12, 12) || 5;
      const terms = [0, 1, 2, 3].map((i) => a + i * d);
      return mk("ch05-nth", "direct", `d = ${d}, अगला पद ${a + 4 * d}`,
        `AP के पहले चार पद ${terms.join(", ")} हैं। सार्व अंतर और पाँचवाँ पद निकालिए।`,
        `The first four terms of an AP are ${terms.join(", ")}. Find the common difference and the fifth term.`,
        `सार्व अंतर d = ${terms[1]} − ${terms[0]} = ${d} (हर जोड़ी में यही अंतर है)। पाँचवाँ पद = ${terms[3]} + ${d} = ${a + 4 * d}।`,
        `The common difference is d = ${terms[1]} − ${terms[0]} = ${d} (the same for every pair). The fifth term is ${terms[3]} + ${d} = ${a + 4 * d}.`);
    },
    (r) => {
      const a = ri(r, 2, 50), l = a + ri(r, 20, 200), n = ri(r, 6, 30);
      const S = (n / 2) * (a + l);
      return mk("ch05-sum", "direct", `योग ${fmt(S)}`,
        `AP का पहला पद ${a}, अंतिम पद ${l} और पदों की संख्या ${n} है। सभी पदों का योग निकालिए — वह सूत्र उपयोग कीजिए जिसमें d की ज़रूरत नहीं पड़ती।`,
        `An AP has first term ${a}, last term ${l} and ${n} terms. Find the sum of all terms, using the formula that does not need d.`,
        `योग = n/2 × (पहला + अंतिम) = ${n}/2 × (${a} + ${l}) = ${fmt(S)}। पहला-अंतिम, दूसरा-दूसरा-अंतिम आदि जोड़ियाँ बराबर योग देती हैं।`,
        `The sum is n/2 × (first + last) = ${n}/2 × (${a} + ${l}) = ${fmt(S)}. Pairs like first-last and second-second-last all have the same sum.`);
    },
    (r) => {
      const a = ri(r, -40, 40), d = -ri(r, 2, 12), n = ri(r, 6, 30);
      const an = a + (n - 1) * d;
      return mk("ch05-nth", "direct", `a${n} = ${an}`,
        `AP का पहला पद ${a} और सार्व अंतर ${d} (ऋणात्मक) है। ${n}वाँ पद निकालिए और बताइए कि पद घटते क्यों जा रहे हैं।`,
        `An AP has first term ${a} and common difference ${d} (negative). Find the ${n}th term and state why the terms keep decreasing.`,
        `a_${n} = ${a} + ${n - 1}×(${d}) = ${an}। d ऋणात्मक है, इसलिए हर अगला पद पिछले से ${-d} कम होता है।`,
        `a_${n} = ${a} + ${n - 1}×(${d}) = ${an}. Since d is negative, each term is ${-d} less than the previous one.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), n = pick(r, [10, 12, 15, 20, 25, 30]);
      const S = (n / 2) * (2 * a + (n - 1) * d), an = a + (n - 1) * d;
      return mk("ch05-sum", "direct", `अंतिम पद ${an}, योग ${fmt(S)}`,
        `AP ${a}, ${a + d}, ${a + 2 * d}, … के पहले ${n} पदों का अंतिम पद और योग, दोनों निकालिए।`,
        `For the AP ${a}, ${a + d}, ${a + 2 * d}, …, find both the last of the first ${n} terms and their sum.`,
        `अंतिम पद a_${n} = ${a} + ${n - 1}×${d} = ${an}। योग = ${n}/2 × (${a} + ${an}) = ${fmt(S)}।`,
        `The last term is a_${n} = ${a} + ${n - 1}×${d} = ${an}. The sum is ${n}/2 × (${a} + ${an}) = ${fmt(S)}.`);
    },
    // ---- reverse ----
    (r) => {
      const a = ri(r, 2, 50), d = ri(r, 2, 15), n = ri(r, 8, 40);
      const an = a + (n - 1) * d;
      return mk("ch05-nth", "reverse", `n = ${n}`,
        `AP का पहला पद ${a}, सार्व अंतर ${d} है। कौन-सा पद ${an} है — अर्थात ${an} कितवाँ पद है?`,
        `An AP has first term ${a} and common difference ${d}. Which term is ${an} — that is, ${an} is the how-many-th term?`,
        `${a} + (n−1)×${d} = ${an} से (n−1) = (${an} − ${a})/${d} = ${n - 1}, इसलिए n = ${n}। ${an}, ${n}वाँ पद है।`,
        `${a} + (n−1)×${d} = ${an} gives (n−1) = (${an} − ${a})/${d} = ${n - 1}, so n = ${n}. ${an} is the ${n}th term.`);
    },
    (r) => {
      const d = ri(r, 2, 15), n = ri(r, 8, 35), a = ri(r, -20, 60);
      const an = a + (n - 1) * d;
      return mk("ch05-nth", "reverse", `पहला पद ${a}`,
        `AP का सार्व अंतर ${d} है और ${n}वाँ पद ${an} है। पहला पद निकालिए — सूत्र उल्टा चलाइए।`,
        `An AP has common difference ${d} and its ${n}th term is ${an}. Find the first term by running the formula in reverse.`,
        `a + ${n - 1}×${d} = ${an} से a = ${an} − ${(n - 1) * d} = ${a}।`,
        `a + ${n - 1}×${d} = ${an} gives a = ${an} − ${(n - 1) * d} = ${a}.`);
    },
    (r) => {
      const a = ri(r, 2, 50), d = ri(r, 2, 15), m = ri(r, 4, 15), n = m + ri(r, 3, 15);
      const am = a + (m - 1) * d, an = a + (n - 1) * d;
      return mk("ch05-nth", "reverse", `d = ${d}, a = ${a}`,
        `AP का ${m}वाँ पद ${am} और ${n}वाँ पद ${an} है। सार्व अंतर और पहला पद निकालिए।`,
        `The ${m}th term of an AP is ${am} and the ${n}th term is ${an}. Find the common difference and the first term.`,
        `दोनों पदों का अंतर ${an} − ${am} = ${an - am} है और पदों की दूरी ${n - m} छलाँगें है, इसलिए d = ${an - am}/${n - m} = ${d}। फिर a = ${am} − ${m - 1}×${d} = ${a}।`,
        `The difference of the terms is ${an} − ${am} = ${an - am} over ${n - m} jumps, so d = ${an - am}/${n - m} = ${d}. Then a = ${am} − ${m - 1}×${d} = ${a}.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), n = pick(r, [10, 12, 15, 20, 24, 30]);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      return mk("ch05-sum", "reverse", `n = ${n}`,
        `AP का पहला पद ${a}, सार्व अंतर ${d} है और कुछ पदों का योग ${fmt(S)} है। कितने पदों का योग है यह?`,
        `An AP has first term ${a}, common difference ${d}, and the sum of some terms is ${fmt(S)}. How many terms are summed?`,
        `S_n = n/2 × [${2 * a} + (n−1)×${d}] = ${fmt(S)} हल करने पर n = ${n} मिलता है (ऋणात्मक हल अस्वीकृत)। जाँच: पहले ${n} पदों का योग सच में ${fmt(S)} है।`,
        `Solving S_n = n/2 × [${2 * a} + (n−1)×${d}] = ${fmt(S)} gives n = ${n} (negative solution rejected). Check: the first ${n} terms indeed sum to ${fmt(S)}.`);
    },
    (r) => {
      const a = ri(r, 2, 60), l = a + ri(r, 30, 240), n = ri(r, 6, 30);
      const S = (n / 2) * (a + l);
      return mk("ch05-sum", "reverse", `अंतिम पद ${l}`,
        `AP के ${n} पदों का योग ${fmt(S)} है और पहला पद ${a} है। अंतिम पद निकालिए।`,
        `The sum of ${n} terms of an AP is ${fmt(S)} and the first term is ${a}. Find the last term.`,
        `योग = ${n}/2 × (${a} + अंतिम) = ${fmt(S)} से ${a} + अंतिम = ${a + l}, इसलिए अंतिम पद = ${l}।`,
        `Sum = ${n}/2 × (${a} + last) = ${fmt(S)} gives ${a} + last = ${a + l}, so the last term is ${l}.`);
    },
    (r) => {
      const a = ri(r, 5, 60), d = ri(r, 3, 18), n = ri(r, 10, 45);
      const an = a + (n - 1) * d;
      return mk("ch05-nth", "reverse", `${n} पद`,
        `AP ${a}, ${a + d}, ${a + 2 * d}, …, ${an} में कुल कितने पद हैं? अंतिम पद से पीछे की ओर सोचकर निकालिए।`,
        `How many terms are there in the AP ${a}, ${a + d}, ${a + 2 * d}, …, ${an}? Work backwards from the last term.`,
        `पदों की संख्या = (अंतिम − पहला)/d + 1 = (${an} − ${a})/${d} + 1 = ${n - 1} + 1 = ${n}। +1 इसलिए, क्योंकि पहला पद भी गिना जाता है।`,
        `The number of terms is (last − first)/d + 1 = (${an} − ${a})/${d} + 1 = ${n - 1} + 1 = ${n}. The +1 counts the first term itself.`);
    },
    // ---- mistake ----
    (r) => {
      const a = ri(r, 2, 50), d = ri(r, 2, 15), n = ri(r, 8, 35);
      const an = a + (n - 1) * d, wrong = a + n * d;
      const [nh, ne] = nm(r);
      return mk("ch05-nth", "mistake", `a${n} = ${an}`,
        `${nh} ने पहला पद ${a}, d = ${d} वाली AP का ${n}वाँ पद a + nd = ${wrong} निकाला। गलती पकड़िए और सही पद निकालिए।`,
        `${ne} found the ${n}th term of the AP with first term ${a} and d = ${d} as a + nd = ${wrong}. Spot the mistake and find the correct term.`,
        `सूत्र a + (n−1)d है, a + nd नहीं — पहले पद तक कोई छलाँग नहीं लगती। सही पद ${a} + ${n - 1}×${d} = ${an} है।`,
        `The formula is a + (n−1)d, not a + nd — reaching the first term takes no jumps. The correct term is ${a} + ${n - 1}×${d} = ${an}.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), n = pick(r, [10, 12, 15, 20, 30]);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      const wrong = n * (2 * a + (n - 1) * d);
      const [nh, ne] = nm(r);
      return mk("ch05-sum", "mistake", `S${n} = ${fmt(S)}`,
        `${nh} ने पहले पद ${a}, d = ${d} वाली AP के ${n} पदों का योग n[2a + (n−1)d] = ${wrong} निकाला। गलती पकड़िए और सही योग निकालिए।`,
        `${ne} computed the sum of ${n} terms of the AP with first term ${a} and d = ${d} as n[2a + (n−1)d] = ${wrong}. Spot the mistake and find the correct sum.`,
        `सूत्र में n/2 आता है, n नहीं — जोड़ियाँ बनाने पर हर जोड़ी दो बार गिनी जाती है। सही योग = ${n}/2 × [${2 * a} + ${n - 1}×${d}] = ${fmt(S)}।`,
        `The formula has n/2, not n — pairing terms counts each pair twice. The correct sum is ${n}/2 × [${2 * a} + ${n - 1}×${d}] = ${fmt(S)}.`);
    },
    (r) => {
      const a = ri(r, 5, 60), d = ri(r, 3, 15);
      const [nh, ne] = nm(r);
      return mk("ch05-nth", "mistake", `d = ${d}`,
        `AP ${a}, ${a + d}, ${a + 2 * d}, … का सार्व अंतर ${nh} ने ${a + d} लिखा — दूसरा पद ही उठा लिया। गलती समझाइए और सही d निकालिए।`,
        `For the AP ${a}, ${a + d}, ${a + 2 * d}, …, ${ne} wrote the common difference as ${a + d} — just copying the second term. Explain the mistake and find the correct d.`,
        `सार्व अंतर क्रमागत पदों का अंतर है, कोई पद नहीं: d = ${a + d} − ${a} = ${d}।`,
        `The common difference is the difference of consecutive terms, not a term itself: d = ${a + d} − ${a} = ${d}.`);
    },
    (r) => {
      const a = ri(r, 10, 80), d = ri(r, 2, 12), n = ri(r, 8, 30);
      const an = a + (n - 1) * d;
      const [nh, ne] = nm(r);
      return mk("ch05-nth", "mistake", `${n} पद`,
        `AP ${a}, ${a + d}, …, ${an} में पदों की संख्या ${nh} ने (${an} − ${a})/${d} = ${n - 1} लिखी। एक पद क्यों छूट गया? सही संख्या निकालिए।`,
        `${ne} wrote the number of terms in the AP ${a}, ${a + d}, …, ${an} as (${an} − ${a})/${d} = ${n - 1}. Why is one term missing? Find the correct count.`,
        `(${an} − ${a})/${d} = ${n - 1} छलाँगों की संख्या है, पदों की नहीं। पद = छलाँगें + 1 = ${n}।`,
        `(${an} − ${a})/${d} = ${n - 1} counts the jumps, not the terms. Terms = jumps + 1 = ${n}.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), n = pick(r, [9, 11, 15, 21, 25]);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      const mid = a + ((n - 1) / 2) * d;
      const [nh, ne] = nm(r);
      return mk("ch05-sum", "mistake", `योग ${fmt(S)}`,
        `${nh} कहता है कि ${n} पदों (पहला ${a}, d = ${d}) का योग मध्य पद × ${n} नहीं हो सकता, क्योंकि "योग का सूत्र अलग है"। मध्य पद निकालकर दिखाइए कि बात सही है या गलत।`,
        `${ne} says the sum of ${n} terms (first ${a}, d = ${d}) cannot be middle term × ${n} because "the sum formula is different". Compute the middle term and show whether this is right or wrong.`,
        `विषम संख्या के पदों में मध्य पद औसत होता है: मध्य पद = ${mid}, और ${mid} × ${n} = ${fmt(S)}, जो सूत्र से मिले योग के बराबर है। ${nh} की बात गलत है — दोनों तरीके एक ही हैं।`,
        `With an odd number of terms the middle term is the average: the middle term is ${mid}, and ${mid} × ${n} = ${fmt(S)}, equal to the formula's sum. The claim is wrong — both methods agree.`);
    },
    (r) => {
      const a = ri(r, 20, 90), d = -ri(r, 2, 10), n = ri(r, 6, 25);
      const an = a + (n - 1) * d;
      const [nh, ne] = nm(r);
      return mk("ch05-nth", "mistake", `a${n} = ${an}`,
        `पहला पद ${a} और d = ${d} वाली AP का ${n}वाँ पद ${nh} ने ${a + (n - 1) * (-d)} निकाला — d का चिह्न छोड़ दिया। गलती का असर समझाइए और सही पद निकालिए।`,
        `For the AP with first term ${a} and d = ${d}, ${ne} found the ${n}th term as ${a + (n - 1) * (-d)} — dropping the sign of d. Explain the effect of the mistake and find the correct term.`,
        `d ऋणात्मक है, पद घटते हैं, बढ़ते नहीं। सही पद ${a} + ${n - 1}×(${d}) = ${an} है, जबकि चिह्न छोड़ने से पद बढ़ता हुआ गलत मान मिलता है।`,
        `d is negative, so terms decrease, not increase. The correct term is ${a} + ${n - 1}×(${d}) = ${an}, while dropping the sign gives a wrongly increasing value.`);
    },
    // ---- pattern ----
    (r) => {
      const d = ri(r, 3, 15), k = ri(r, 6, 25);
      return mk("ch05-nth", "pattern", `${k}वाँ पद ${k * d}`,
        `पैटर्न देखिए: ${d}, ${2 * d}, ${3 * d}, ${4 * d}, … के पद ${d} के गुणज हैं। पैटर्न से ${k}वाँ पद बताइए और nवाँ पद सूत्र के रूप में लिखिए।`,
        `See the pattern: the terms ${d}, ${2 * d}, ${3 * d}, ${4 * d}, … are multiples of ${d}. From the pattern, give the ${k}th term and write the nth term as a formula.`,
        `हर पद अपनी स्थिति × ${d} है: ${k}वाँ पद ${k}×${d} = ${k * d} और nवाँ पद ${d}n। यहाँ a = d है, इसलिए a + (n−1)d = ${d}n बन जाता है।`,
        `Each term is its position times ${d}: the ${k}th term is ${k}×${d} = ${k * d} and the nth term is ${d}n. Here a = d, so a + (n−1)d simplifies to ${d}n.`);
    },
    (r) => {
      const n = pick(r, [10, 15, 20, 25, 30, 40, 50]);
      const S = (n * (n + 1)) / 2;
      return mk("ch05-sum", "pattern", `योग ${S}`,
        `पैटर्न जाँचिए: 1+2+…+10 = 55, 1+2+…+20 = 210। जोड़ियाँ बनाने की सोच से 1 से ${n} तक का योग निकालिए।`,
        `Check the pattern: 1+2+…+10 = 55 and 1+2+…+20 = 210. Using the pairing idea, find the sum from 1 to ${n}.`,
        `पहला-अंतिम जोड़ी का योग ${n + 1} है और ऐसी ${n}/2 जोड़ियाँ हैं। योग = ${n}/2 × ${n + 1} = ${S}।`,
        `Each first-last pair sums to ${n + 1} and there are ${n}/2 such pairs. The sum is ${n}/2 × ${n + 1} = ${S}.`);
    },
    (r) => {
      const a = ri(r, 2, 30), d = ri(r, 2, 10), k = ri(r, 5, 20);
      return mk("ch05-sum", "pattern", `S${k} = ${fmt((k / 2) * (2 * a + (k - 1) * d))}`,
        `AP ${a}, ${a + d}, ${a + 2 * d}, … के आंशिक योगों का पैटर्न देखिए: S₁ = ${a}, S₂ = ${2 * a + d}, S₃ = ${3 * a + 3 * d}। हर बार कितना जुड़ता है, यह लिखकर S_${k} निकालिए।`,
        `Look at the partial sums of the AP ${a}, ${a + d}, ${a + 2 * d}, …: S₁ = ${a}, S₂ = ${2 * a + d}, S₃ = ${3 * a + 3 * d}. Write what is added each time and find S_${k}.`,
        `हर बार अगला पद जुड़ता है, जो ${d} बढ़ता जाता है। सूत्र से S_${k} = ${k}/2 × [${2 * a} + ${k - 1}×${d}] = ${fmt((k / 2) * (2 * a + (k - 1) * d))}।`,
        `Each time the next term is added, growing by ${d}. By the formula S_${k} = ${k}/2 × [${2 * a} + ${k - 1}×${d}] = ${fmt((k / 2) * (2 * a + (k - 1) * d))}.`);
    },
    (r) => {
      const a = ri(r, 5, 50), d = ri(r, 2, 12), n = ri(r, 8, 30);
      const an = a + (n - 1) * d, a2n = a + (2 * n - 1) * d;
      return mk("ch05-nth", "pattern", `a${2 * n} = ${a2n}`,
        `AP का पहला पद ${a}, d = ${d} है और ${n}वाँ पद ${an} है। पैटर्न समझाइए: ${2 * n}वाँ पद ${n}वें पद से कितना अधिक होगा? मान निकालिए।`,
        `An AP has first term ${a}, d = ${d}, and its ${n}th term is ${an}. Explain the pattern: how much more is the ${2 * n}th term than the ${n}th? Compute the value.`,
        `${n}वें से ${2 * n}वें पद तक ${n} छलाँगें हैं, हर छलाँग ${d} की, इसलिए वृद्धि ${n}×${d} = ${n * d}। a_${2 * n} = ${an} + ${n * d} = ${a2n}।`,
        `From the ${n}th to the ${2 * n}th term there are ${n} jumps of ${d}, an increase of ${n}×${d} = ${n * d}. So a_${2 * n} = ${an} + ${n * d} = ${a2n}.`);
    },
    (r) => {
      const k = pick(r, [8, 10, 12, 15, 20, 25]);
      const S = k * k;
      return mk("ch05-sum", "pattern", `योग ${S}`,
        `विषम संख्याओं का पैटर्न देखिए: 1 = 1, 1+3 = 4, 1+3+5 = 9, 1+3+5+7 = 16। पैटर्न से पहली ${k} विषम संख्याओं का योग बताइए और कारण दीजिए।`,
        `See the pattern of odd numbers: 1 = 1, 1+3 = 4, 1+3+5 = 9, 1+3+5+7 = 16. From the pattern, give the sum of the first ${k} odd numbers with a reason.`,
        `योग हर बार वर्ग बनता है: ${k} विषम संख्याओं का योग ${k}² = ${S}। AP सूत्र से भी: ${k}/2 × [2 + ${k - 1}×2] = ${S}।`,
        `The sum is always a square: the first ${k} odd numbers sum to ${k}² = ${S}. The AP formula agrees: ${k}/2 × [2 + ${k - 1}×2] = ${S}.`);
    },
    (r) => {
      const a = ri(r, 3, 40), d = ri(r, 2, 12), t = ri(r, 2, 9);
      return mk("ch05-nth", "pattern", `नया d = ${d + t}`,
        `AP ${a}, ${a + d}, ${a + 2 * d}, … के हर पद में उसकी स्थिति के ${t} गुने जोड़ दिए जाएँ (पहले में ${t}, दूसरे में ${2 * t}, …)। नई श्रेणी AP रहेगी या नहीं? नया सार्व अंतर निकालिए।`,
        `To each term of the AP ${a}, ${a + d}, ${a + 2 * d}, … add ${t} times its position (add ${t} to the first, ${2 * t} to the second, …). Does the new sequence remain an AP? Find the new common difference.`,
        `नए पद ${a + t}, ${a + d + 2 * t}, ${a + 2 * d + 3 * t}, … हैं। क्रमागत अंतर हर बार ${d + t} है, इसलिए नई श्रेणी भी AP है, सार्व अंतर ${d + t}।`,
        `The new terms are ${a + t}, ${a + d + 2 * t}, ${a + 2 * d + 3 * t}, …. The consecutive difference is always ${d + t}, so the new sequence is also an AP with common difference ${d + t}.`);
    },
    // ---- real-life / word ----
    (r) => {
      const a = ri(r, 100, 1000), d = ri(r, 50, 500), n = ri(r, 6, 24);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      return mk("ch05-word", "real-life", `कुल बचत ₹${fmt(S)}`,
        `एक व्यक्ति पहले महीने ₹${a} बचाता है और हर महीने बचत ₹${d} बढ़ा देता है। ${n} महीनों में कुल बचत निकालिए।`,
        `A person saves ₹${a} in the first month and increases the saving by ₹${d} every month. Find the total saving in ${n} months.`,
        `मासिक बचत AP है: a = ${a}, d = ${d}। कुल = ${n}/2 × [${2 * a} + ${n - 1}×${d}] = ₹${fmt(S)}।`,
        `The monthly savings form an AP with a = ${a}, d = ${d}. The total is ${n}/2 × [${2 * a} + ${n - 1}×${d}] = ₹${fmt(S)}.`);
    },
    (r) => {
      const a = ri(r, 10, 40), d = ri(r, 2, 8), n = ri(r, 8, 30);
      const an = a + (n - 1) * d, S = (n / 2) * (a + an);
      return mk("ch05-word", "real-life", `अंतिम पंक्ति ${an} सीटें, कुल ${fmt(S)} सीटें`,
        `एक हॉल की पहली पंक्ति में ${a} सीटें हैं और हर अगली पंक्ति में ${d} सीटें अधिक हैं। ${n} पंक्तियों में अंतिम पंक्ति की सीटें और कुल सीटें निकालिए।`,
        `The first row of a hall has ${a} seats and each next row has ${d} more seats. For ${n} rows, find the seats in the last row and the total seats.`,
        `अंतिम पंक्ति: ${a} + ${n - 1}×${d} = ${an} सीटें। कुल = ${n}/2 × (${a} + ${an}) = ${fmt(S)} सीटें।`,
        `The last row has ${a} + ${n - 1}×${d} = ${an} seats. The total is ${n}/2 × (${a} + ${an}) = ${fmt(S)} seats.`);
    },
    (r) => {
      const n = pick(r, [10, 12, 15, 20, 24]);
      const d = ri(r, 50, 400);
      const a = ri(r, 500, 3000);
      const total = (n / 2) * (2 * a + (n - 1) * d);
      return mk("ch05-word", "real-life", `पहली किस्त ₹${fmt(a)}`,
        `₹${total} का ऋण ${n} मासिक किस्तों में चुकाना है, हर किस्त पिछली से ₹${d} अधिक है। पहली किस्त निकालिए।`,
        `A loan of ₹${total} is to be repaid in ${n} monthly instalments, each ₹${d} more than the previous. Find the first instalment.`,
        `योग = ${n}/2 × [2a + ${n - 1}×${d}] = ${total} से 2a = ${2 * total / n} − ${(n - 1) * d}, इसलिए पहली किस्त a = ₹${fmt(a)}।`,
        `Sum = ${n}/2 × [2a + ${n - 1}×${d}] = ${total} gives 2a = ${2 * total / n} − ${(n - 1) * d}, so the first instalment is a = ₹${fmt(a)}.`);
    },
    (r) => {
      const a = ri(r, 5, 30), d = ri(r, 2, 9), n = ri(r, 7, 25);
      const an = a + (n - 1) * d, S = (n / 2) * (a + an);
      return mk("ch05-word", "real-life", `कुल ${fmt(S)} ईंटें`,
        `ईंटों के ढेर की सबसे ऊपर की परत में ${a} ईंटें हैं और हर नीचे की परत में ${d} ईंटें अधिक हैं। ${n} परतों में कुल ईंटें निकालिए।`,
        `The top layer of a stack of bricks has ${a} bricks and each lower layer has ${d} more bricks. Find the total bricks in ${n} layers.`,
        `अंतिम परत में ${a} + ${n - 1}×${d} = ${an} ईंटें। कुल = ${n}/2 × (${a} + ${an}) = ${fmt(S)} ईंटें।`,
        `The last layer has ${a} + ${n - 1}×${d} = ${an} bricks. The total is ${n}/2 × (${a} + ${an}) = ${fmt(S)} bricks.`);
    },
    (r) => {
      const a = ri(r, 200, 900), d = ri(r, 20, 150), target = a + ri(r, 5, 20) * d;
      const n = (target - a) / d + 1;
      return mk("ch05-word", "real-life", `${n}वें महीने में`,
        `एक कर्मचारी का मासिक वेतन ₹${a} से शुरू होकर हर महीने ₹${d} बढ़ता है। किस महीने में वेतन ₹${target} होगा?`,
        `An employee's monthly salary starts at ₹${a} and increases by ₹${d} every month. In which month will the salary be ₹${target}?`,
        `${a} + (n−1)×${d} = ${target} से n−1 = (${target} − ${a})/${d} = ${n - 1}, इसलिए ${n}वें महीने में वेतन ₹${target} होगा।`,
        `${a} + (n−1)×${d} = ${target} gives n−1 = (${target} − ${a})/${d} = ${n - 1}, so the salary reaches ₹${target} in the ${n}th month.`);
    },
    (r) => {
      const a = ri(r, 3, 20), d = ri(r, 1, 6), n = ri(r, 10, 40);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      return mk("ch05-word", "real-life", `कुल ${fmt(S)} किमी`,
        `एक धावक पहले दिन ${a} किमी दौड़ता है और हर दिन दूरी ${d} किमी बढ़ा देता है। ${n} दिनों में कुल दूरी निकालिए।`,
        `A runner runs ${a} km on the first day and increases the distance by ${d} km every day. Find the total distance in ${n} days.`,
        `दैनिक दूरी AP है: कुल = ${n}/2 × [${2 * a} + ${n - 1}×${d}] = ${fmt(S)} किमी।`,
        `The daily distances form an AP: the total is ${n}/2 × [${2 * a} + ${n - 1}×${d}] = ${fmt(S)} km.`);
    },
    // ---- why-proof ----
    (r) => {
      const a = ri(r, 3, 50), d = ri(r, 2, 14), n = pick(r, [10, 12, 16, 20, 24, 30]);
      const l = a + (n - 1) * d, S = (n / 2) * (a + l);
      return mk("ch05-sum", "why-proof", `हर जोड़ी का योग ${a + l}, कुल ${fmt(S)}`,
        `योग सूत्र की जोड़ियों वाली सोच समझाइए: AP ${a}, ${a + d}, …, ${l} (${n} पद) में पहला-अंतिम और दूसरा-दूसरा-अंतिम जोड़ियों का योग बराबर क्यों होता है? इससे कुल योग निकालिए।`,
        `Explain the pairing idea behind the sum formula: in the AP ${a}, ${a + d}, …, ${l} (${n} terms), why do the first-last and second-second-last pairs have equal sums? Use it to find the total.`,
        `दूसरा पद ${d} अधिक और दूसरा-अंतिम पद ${d} कम है, इसलिए जोड़ी का योग वही ${a} + ${l} = ${a + l} रहता है। ${n}/2 जोड़ियों से कुल योग = ${n}/2 × ${a + l} = ${fmt(S)}।`,
        `The second term is ${d} more and the second-last is ${d} less, so the pair sum stays ${a} + ${l} = ${a + l}. With ${n}/2 pairs, the total is ${n}/2 × ${a + l} = ${fmt(S)}.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), n = ri(r, 7, 30);
      const an = a + (n - 1) * d;
      return mk("ch05-nth", "why-proof", `a${n} = ${an}`,
        `सूत्र a_n = a + (n−1)d में (n−1) क्यों आता है, n क्यों नहीं? a = ${a}, d = ${d} के लिए पहले तीन पद लिखकर समझाइए और a_${n} निकालिए।`,
        `Why does the formula a_n = a + (n−1)d have (n−1) and not n? Explain by writing the first three terms for a = ${a}, d = ${d}, and find a_${n}.`,
        `पद हैं ${a}, ${a + d}, ${a + 2 * d}: दूसरे पद में d एक बार, तीसरे में दो बार जुड़ा है — पद-संख्या से एक कम बार। इसलिए a_${n} = ${a} + ${n - 1}×${d} = ${an}।`,
        `The terms are ${a}, ${a + d}, ${a + 2 * d}: d is added once in the second term and twice in the third — one less than the term number. Hence a_${n} = ${a} + ${n - 1}×${d} = ${an}.`);
    },
    (r) => {
      const a = ri(r, 3, 50), d = ri(r, 2, 14), n = pick(r, [9, 11, 15, 19, 25]);
      const mid = a + ((n - 1) / 2) * d, S = n * mid;
      return mk("ch05-sum", "why-proof", `मध्य पद ${mid}, योग ${S}`,
        `${n} पदों वाली AP (पहला पद ${a}, d = ${d}) में मध्य पद ही सभी पदों का औसत क्यों होता है? मध्य पद और योग निकालिए।`,
        `In an AP with ${n} terms (first term ${a}, d = ${d}), why is the middle term the average of all terms? Find the middle term and the sum.`,
        `मध्य पद के दोनों ओर के पद जोड़ियों में बराबर योग देते हैं, इसलिए औसत मध्य पद के बराबर है। मध्य पद = ${a} + ${(n - 1) / 2}×${d} = ${mid}, योग = ${n} × ${mid} = ${S}।`,
        `Terms equidistant from the middle pair up to equal sums, so the average equals the middle term. The middle term is ${a} + ${(n - 1) / 2}×${d} = ${mid}, and the sum is ${n} × ${mid} = ${S}.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), m = ri(r, 4, 14), n = m + ri(r, 3, 14);
      const am = a + (m - 1) * d, an = a + (n - 1) * d;
      return mk("ch05-nth", "why-proof", `d = ${d}`,
        `सिद्ध कीजिए कि AP के दो पदों के अंतर को उनकी स्थितियों के अंतर से भाग देने पर d मिलता है। ${m}वाँ पद ${am} और ${n}वाँ पद ${an} लेकर दिखाइए।`,
        `Prove that dividing the difference of two terms of an AP by the difference of their positions gives d. Show it with the ${m}th term ${am} and the ${n}th term ${an}.`,
        `a_${n} − a_${m} = (${n} − ${m})d होता है, क्योंकि बीच में ${n - m} छलाँगें हैं। यहाँ (${an} − ${am})/(${n} − ${m}) = ${an - am}/${n - m} = ${d} = d।`,
        `a_${n} − a_${m} = (${n} − ${m})d, since there are ${n - m} jumps between them. Here (${an} − ${am})/(${n} − ${m}) = ${an - am}/${n - m} = ${d} = d.`);
    },
    (r) => {
      const a = ri(r, 5, 60), d = ri(r, 2, 14), k = ri(r, 2, 9);
      return mk("ch05-nth", "why-proof", `नया d = ${k * d}`,
        `AP ${a}, ${a + d}, ${a + 2 * d}, … के हर पद को ${k} से गुणा करने पर नई श्रेणी AP क्यों रहती है? नया सार्व अंतर निकालिए।`,
        `Why does multiplying every term of the AP ${a}, ${a + d}, ${a + 2 * d}, … by ${k} keep it an AP? Find the new common difference.`,
        `नए पद ${k * a}, ${k * (a + d)}, ${k * (a + 2 * d)}, … हैं। क्रमागत अंतर हर बार ${k}×${d} = ${k * d} है — स्थिर है, इसलिए नई श्रेणी AP है।`,
        `The new terms are ${k * a}, ${k * (a + d)}, ${k * (a + 2 * d)}, …. The consecutive difference is always ${k}×${d} = ${k * d} — constant, so the new sequence is an AP.`);
    },
    (r) => {
      const a = ri(r, 3, 50), d = ri(r, 2, 14), n = ri(r, 8, 30);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      const Sm1 = ((n - 1) / 2) * (2 * a + (n - 2) * d);
      const an = a + (n - 1) * d;
      return mk("ch05-sum", "why-proof", `a${n} = S${n} − S${n - 1} = ${an}`,
        `दिखाइए कि a_n = S_n − S_(n−1) होता है। a = ${a}, d = ${d}, n = ${n} के लिए S_${n} और S_${n - 1} निकालकर जाँचिए।`,
        `Show that a_n = S_n − S_(n−1). Verify it for a = ${a}, d = ${d}, n = ${n} by computing S_${n} and S_${n - 1}.`,
        `S_${n} में पहले ${n} पद और S_${n - 1} में पहले ${n - 1} पद हैं; अंतर केवल ${n}वाँ पद है। S_${n} = ${fmt(S)}, S_${n - 1} = ${fmt(Sm1)}, अंतर ${fmt(S - Sm1)} = a_${n}।`,
        `S_${n} contains the first ${n} terms and S_${n - 1} the first ${n - 1}; their difference is just the ${n}th term. S_${n} = ${fmt(S)} and S_${n - 1} = ${fmt(Sm1)}, difference ${fmt(S - Sm1)} = a_${n}.`);
    },
    // ---- two-concept ----
    (r) => {
      const a = ri(r, 2, 50), d = ri(r, 2, 14), n = ri(r, 8, 35);
      const an = a + (n - 1) * d, S = (n / 2) * (a + an);
      return mk("ch05-sum", "two-concept", `a${n} = ${an}, S${n} = ${fmt(S)}`,
        `AP का पहला पद ${a}, d = ${d} है। ${n}वाँ पद और पहले ${n} पदों का योग, दोनों निकालिए — योग के लिए पहला-अंतिम वाला सूत्र उपयोग कीजिए।`,
        `An AP has first term ${a} and d = ${d}. Find both the ${n}th term and the sum of the first ${n} terms, using the first-last formula for the sum.`,
        `a_${n} = ${a} + ${n - 1}×${d} = ${an}। योग = ${n}/2 × (${a} + ${an}) = ${fmt(S)}।`,
        `a_${n} = ${a} + ${n - 1}×${d} = ${an}. The sum is ${n}/2 × (${a} + ${an}) = ${fmt(S)}.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), m = ri(r, 5, 18), n = m + ri(r, 4, 18);
      const Sm = (m / 2) * (2 * a + (m - 1) * d), Sn = (n / 2) * (2 * a + (n - 1) * d);
      return mk("ch05-sum", "two-concept", `बीच के पदों का योग ${fmt(Sn - Sm)}`,
        `AP का पहला पद ${a}, d = ${d} है। (${m + 1})वें से ${n}वें पद तक का योग निकालिए — दो आंशिक योगों के अंतर से।`,
        `An AP has first term ${a} and d = ${d}. Find the sum of the terms from the ${m + 1}th to the ${n}th, using the difference of two partial sums.`,
        `S_${n} = ${fmt(Sn)} और S_${m} = ${fmt(Sm)}। बीच के पदों का योग = S_${n} − S_${m} = ${fmt(Sn - Sm)}।`,
        `S_${n} = ${fmt(Sn)} and S_${m} = ${fmt(Sm)}. The sum of the in-between terms is S_${n} − S_${m} = ${fmt(Sn - Sm)}.`);
    },
    (r) => {
      const a = ri(r, 2, 50), d = ri(r, 2, 14), n = pick(r, [9, 11, 15, 21, 25]);
      const mid = a + ((n - 1) / 2) * d, S = n * mid;
      return mk("ch05-sum", "two-concept", `मध्य पद ${mid}, योग ${S}`,
        `${n} पदों वाली AP का पहला पद ${a} और d = ${d} है। मध्य पद निकालिए और उससे कुल योग निकालिए।`,
        `An AP with ${n} terms has first term ${a} and d = ${d}. Find the middle term and use it to find the total sum.`,
        `मध्य पद ${((n + 1) / 2)}वाँ पद है: ${a} + ${(n - 1) / 2}×${d} = ${mid}। योग = ${n} × मध्य पद = ${S}।`,
        `The middle term is the ${(n + 1) / 2}th term: ${a} + ${(n - 1) / 2}×${d} = ${mid}. The sum is ${n} × middle term = ${S}.`);
    },
    (r) => {
      const x = ri(r, 5, 60), d = ri(r, 2, 15);
      return mk("ch05-nth", "two-concept", `मध्य पद ${x}, d = ${d}`,
        `तीन क्रमागत AP पद ${x - d}, ${x}, ${x + d} हैं। दिखाइए कि मध्य पद दोनों सिरों के औसत के बराबर है, और अगला पद लिखिए।`,
        `Three consecutive AP terms are ${x - d}, ${x}, ${x + d}. Show that the middle term equals the average of the two ends, and write the next term.`,
        `सिरों का औसत = (${x - d} + ${x + d})/2 = ${x}, जो मध्य पद है। अगला पद ${x + d} + ${d} = ${x + 2 * d} है। AP में हर पद अपने पड़ोसियों का औसत होता है।`,
        `The average of the ends is (${x - d} + ${x + d})/2 = ${x}, the middle term. The next term is ${x + d} + ${d} = ${x + 2 * d}. In an AP every term is the average of its neighbours.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), n = ri(r, 8, 30);
      const an = a + (n - 1) * d;
      const Srev = (n / 2) * (an + a);
      return mk("ch05-sum", "two-concept", `योग ${fmt(Srev)}, वही रहता है`,
        `AP ${a}, ${a + d}, …, ${an} (${n} पद) को उल्टा लिखने पर योग बदलता है या नहीं? उल्टी AP का पहला पद और d लिखकर योग निकालिए।`,
        `Does reversing the AP ${a}, ${a + d}, …, ${an} (${n} terms) change the sum? Write the first term and d of the reversed AP and compute its sum.`,
        `उल्टी AP का पहला पद ${an} और d = ${-d} है। योग = ${n}/2 × (${an} + ${a}) = ${fmt(Srev)} — वही, क्योंकि पद वही हैं, केवल क्रम बदला है।`,
        `The reversed AP has first term ${an} and d = ${-d}. Its sum is ${n}/2 × (${an} + ${a}) = ${fmt(Srev)} — the same, since the terms are the same, only reordered.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), n = ri(r, 8, 30);
      const an = a + (n - 1) * d, avg = (a + an) / 2, S = n * avg;
      return mk("ch05-sum", "two-concept", `औसत ${fmt(avg)}, योग ${fmt(S)}`,
        `AP का पहला पद ${a}, d = ${d}, पद ${n} हैं। सभी पदों का औसत निकालिए और उससे योग निकालिए। औसत पहला-अंतिम के औसत के बराबर क्यों है?`,
        `An AP has first term ${a}, d = ${d} and ${n} terms. Find the average of all terms and use it to find the sum. Why does the average equal the average of first and last?`,
        `अंतिम पद ${an} है। औसत = (${a} + ${an})/2 = ${fmt(avg)}, क्योंकि जोड़ियों का योग स्थिर है। योग = ${n} × ${fmt(avg)} = ${fmt(S)}।`,
        `The last term is ${an}. The average is (${a} + ${an})/2 = ${fmt(avg)}, since pair sums are constant. The sum is ${n} × ${fmt(avg)} = ${fmt(S)}.`);
    },
    // ---- estimate ----
    (r) => {
      const a = ri(r, 5, 60), d = ri(r, 3, 15), target = a + ri(r, 10, 40) * d + ri(r, 1, d - 1);
      const n = Math.floor((target - a) / d) + 2;
      const an = a + (n - 1) * d, prev = an - d;
      return mk("ch05-nth", "estimate", `${n}वाँ पद ${an} पहला है जो ${target} से बड़ा है`,
        `AP का पहला पद ${a}, d = ${d} है। अंदाज़ा लगाकर बताइए कि कौन-सा पद पहली बार ${target} से बड़ा होगा। आस-पास के दो पदों से जाँचिए।`,
        `An AP has first term ${a} and d = ${d}. Estimate which term first exceeds ${target}. Check with the two neighbouring terms.`,
        `(${target} − ${a})/${d} ≈ ${fmt((target - a) / d)} छलाँगें चाहिए। ${n - 1}वाँ पद ${prev} है (≤ ${target}) और ${n}वाँ पद ${an} है (> ${target}), इसलिए ${n}वाँ पद पहला बड़ा पद है।`,
        `About (${target} − ${a})/${d} ≈ ${fmt((target - a) / d)} jumps are needed. The ${n - 1}th term is ${prev} (≤ ${target}) and the ${n}th term is ${an} (> ${target}), so the ${n}th term is the first to exceed it.`);
    },
    (r) => {
      const a = ri(r, 10, 90), d = ri(r, 2, 15), n = pick(r, [20, 25, 30, 40, 50]);
      const an = a + (n - 1) * d, S = (n / 2) * (a + an);
      return mk("ch05-sum", "estimate", `योग ${fmt(S)}, औसत ${fmt((a + an) / 2)}`,
        `AP का पहला पद ${a}, d = ${d}, पद ${n} हैं। औसत के अंदाज़े से योग का आकार बताइए, फिर ठीक योग निकालिए।`,
        `An AP has first term ${a}, d = ${d} and ${n} terms. Estimate the size of the sum using the average, then compute the exact sum.`,
        `अंतिम पद ${an} है, औसत लगभग (${a} + ${an})/2 = ${fmt((a + an) / 2)}। योग ≈ ${n} × ${fmt((a + an) / 2)} = ${fmt(S)} — यह अंदाज़ा ठीक मान ही है, क्योंकि AP में औसत ठीक पहला-अंतिम का औसत होता है।`,
        `The last term is ${an}, so the average is about (${a} + ${an})/2 = ${fmt((a + an) / 2)}. The sum is about ${n} × ${fmt((a + an) / 2)} = ${fmt(S)} — and this estimate is exact, since in an AP the average is exactly the average of first and last.`);
    },
    (r) => {
      const a = ri(r, 30, 120), d = -ri(r, 2, 9);
      const n = Math.floor(a / -d) + 2;
      const an = a + (n - 1) * d, prev = an - d;
      return mk("ch05-nth", "estimate", `${n}वाँ पद ${an} पहला ऋणात्मक है`,
        `AP का पहला पद ${a} और d = ${d} है। कौन-सा पद पहली बार ऋणात्मक होगा? अंदाज़ा लगाकर आस-पास के पदों से जाँचिए।`,
        `An AP has first term ${a} and d = ${d}. Which term first becomes negative? Estimate and check with neighbouring terms.`,
        `हर पद ${-d} घटता है; ${a}/${-d} ≈ ${fmt(a / -d)} छलाँगों में पद शून्य के पास पहुँचेगा। ${n - 1}वाँ पद ${prev} है (ऋणात्मक नहीं) और ${n}वाँ पद ${an} ऋणात्मक है — यही पहला ऋणात्मक पद है।`,
        `Each term drops by ${-d}; after about ${a}/${-d} ≈ ${fmt(a / -d)} jumps the term nears zero. The ${n - 1}th term is ${prev} (not negative) and the ${n}th term is ${an}, negative — the first negative term.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), n = ri(r, 15, 45);
      const an = a + (n - 1) * d;
      return mk("ch05-nth", "estimate", `a${n} = ${an}, लगभग ${n * d} के आकार का`,
        `पहला पद ${a}, d = ${d} वाली AP के ${n}वें पद के आकार का अंदाज़ा लगाइए — वह लगभग किस संख्या के पास होगा? फिर ठीक मान निकालिए।`,
        `Estimate the size of the ${n}th term of the AP with first term ${a} and d = ${d} — near which number will it lie? Then compute the exact value.`,
        `a_n ≈ a + nd के आकार का है, लगभग ${a} + ${n}×${d} = ${a + n * d} के पास। ठीक मान a_${n} = ${a} + ${n - 1}×${d} = ${an} है — अंदाज़े से ${d} कम, क्योंकि (n−1) छलाँगें लगती हैं।`,
        `a_n is of size about a + nd, near ${a} + ${n}×${d} = ${a + n * d}. The exact value is a_${n} = ${a} + ${n - 1}×${d} = ${an} — ${d} less than the estimate, since there are (n−1) jumps.`);
    },
    (r) => {
      const a = ri(r, 5, 60), d = ri(r, 2, 14), n = pick(r, [10, 20, 30, 40]);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      const rough = n * a + (n * n * d) / 2;
      return mk("ch05-sum", "estimate", `योग ${fmt(S)}`,
        `पहला पद ${a}, d = ${d} वाली AP के ${n} पदों के योग का मोटा अंदाज़ा n×a + n²d/2 से लगाइए, फिर ठीक योग से तुलना कीजिए।`,
        `Roughly estimate the sum of ${n} terms of the AP with first term ${a} and d = ${d} using n×a + n²d/2, then compare with the exact sum.`,
        `मोटा अंदाज़ा = ${n}×${a} + ${n * n}×${d}/2 = ${fmt(rough)}। ठीक योग = ${n}/2 × [${2 * a} + ${n - 1}×${d}] = ${fmt(S)}। अंतर ${fmt(Math.abs(rough - S))} है, क्योंकि ठीक सूत्र में (n−1) आता है।`,
        `The rough estimate is ${n}×${a} + ${n * n}×${d}/2 = ${fmt(rough)}. The exact sum is ${n}/2 × [${2 * a} + ${n - 1}×${d}] = ${fmt(S)}. The difference is ${fmt(Math.abs(rough - S))}, because the exact formula uses (n−1).`);
    },
    (r) => {
      const a = ri(r, 2, 50), d = ri(r, 3, 16), m = ri(r, 6, 20);
      const am = a + (m - 1) * d;
      return mk("ch05-nth", "estimate", `d = ${d}`,
        `AP का पहला पद ${a} है और ${m}वाँ पद ${am} है। d के आकार का अंदाज़ा लगाइए — वह (${am} − ${a})/${m} से बड़ा होगा या छोटा? फिर ठीक d निकालिए।`,
        `An AP has first term ${a} and ${m}th term ${am}. Estimate the size of d — will it be larger or smaller than (${am} − ${a})/${m}? Then compute the exact d.`,
        `d = (${am} − ${a})/(${m} − 1) है; हर छोटा है, इसलिए d, (${am} − ${a})/${m} = ${fmt((am - a) / m)} से बड़ा होगा। ठीक मान d = ${am - a}/${m - 1} = ${d}।`,
        `d = (${am} − ${a})/(${m} − 1); the denominator is smaller, so d exceeds (${am} − ${a})/${m} = ${fmt((am - a) / m)}. The exact value is d = ${am - a}/${m - 1} = ${d}.`);
    },
    // ---- table-graph ----
    (r) => {
      const a = ri(r, 2, 50), d = ri(r, 2, 14), k = ri(r, 6, 20);
      const terms = [0, 1, 2, 3].map((i) => a + i * d);
      return mk("ch05-nth", "table-graph", `a${k} = ${a + (k - 1) * d}`,
        `तालिका पढ़िए: पद-संख्या 1, 2, 3, 4 पर पद क्रमशः ${terms.join(", ")} हैं। तालिका से a और d पढ़कर ${k}वाँ पद निकालिए।`,
        `Read the table: at term numbers 1, 2, 3, 4 the terms are ${terms.join(", ")} respectively. Reading a and d from the table, find the ${k}th term.`,
        `तालिका से a = ${a} और d = ${terms[1]} − ${terms[0]} = ${d}। a_${k} = ${a} + ${k - 1}×${d} = ${a + (k - 1) * d}।`,
        `From the table a = ${a} and d = ${terms[1]} − ${terms[0]} = ${d}. a_${k} = ${a} + ${k - 1}×${d} = ${a + (k - 1) * d}.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), n = ri(r, 8, 30);
      const an = a + (n - 1) * d;
      return mk("ch05-nth", "table-graph", `बिंदु सीधी रेखा पर, ढाल ${d}`,
        `AP (पहला पद ${a}, d = ${d}) के बिंदु (1, ${a}), (2, ${a + d}), (3, ${a + 2 * d}), … आलेख पर कैसे दिखेंगे? ${n}वाँ बिंदु लिखिए और ढाल से संबंध बताइए।`,
        `How do the points (1, ${a}), (2, ${a + d}), (3, ${a + 2 * d}), … of the AP (first term ${a}, d = ${d}) appear on a graph? Write the ${n}th point and state the relation with slope.`,
        `बिंदु एक सीधी रेखा पर पड़ते हैं, क्योंकि हर चरण में y ठीक ${d} बढ़ता है — रेखा की ढाल d = ${d} है। ${n}वाँ बिंदु (${n}, ${an}) है।`,
        `The points lie on a straight line, since y grows by exactly ${d} at each step — the slope of the line is d = ${d}. The ${n}th point is (${n}, ${an}).`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12);
      const S1 = a, S2 = 2 * a + d, S3 = 3 * a + 3 * d, S4 = 4 * a + 6 * d;
      return mk("ch05-sum", "table-graph", `a4 = ${a + 3 * d}`,
        `आंशिक योगों की तालिका है: S₁ = ${S1}, S₂ = ${S2}, S₃ = ${S3}, S₄ = ${S4}। तालिका से चौथा पद निकालिए और तरीका समझाइए।`,
        `A table of partial sums gives: S₁ = ${S1}, S₂ = ${S2}, S₃ = ${S3}, S₄ = ${S4}. From the table, find the fourth term and explain the method.`,
        `चौथा पद a₄ = S₄ − S₃ = ${S4} − ${S3} = ${a + 3 * d}। आंशिक योगों का अंतर वही पद देता है जो नया जुड़ा है।`,
        `The fourth term is a₄ = S₄ − S₃ = ${S4} − ${S3} = ${a + 3 * d}. The difference of partial sums gives exactly the newly added term.`);
    },
    (r) => {
      const a = ri(r, 3, 50), d = ri(r, 2, 14), n = pick(r, [9, 11, 15, 21]);
      const mid = a + ((n - 1) / 2) * d;
      return mk("ch05-sum", "table-graph", `मध्य पद ${mid}, योग ${n * mid}`,
        `तालिका में ${n} पदों वाली AP (पहला पद ${a}, d = ${d}) के पद दिए हैं। तालिका के बीच वाला पद पढ़कर कुल योग निकालिए।`,
        `A table lists the terms of an AP with ${n} terms (first term ${a}, d = ${d}). Reading the middle term of the table, find the total sum.`,
        `मध्य पद ${((n + 1) / 2)}वाँ पद है: ${a} + ${(n - 1) / 2}×${d} = ${mid}। योग = ${n} × ${mid} = ${n * mid}, क्योंकि मध्य पद औसत है।`,
        `The middle term is the ${(n + 1) / 2}th term: ${a} + ${(n - 1) / 2}×${d} = ${mid}. The sum is ${n} × ${mid} = ${n * mid}, since the middle term is the average.`);
    },
    (r) => {
      const a = ri(r, 2, 45), d = ri(r, 2, 13), k = ri(r, 5, 18);
      const ak = a + (k - 1) * d, ak1 = ak + d;
      return mk("ch05-nth", "table-graph", `a${k + 1} = ${ak1}`,
        `तालिका में ${k}वाँ पद ${ak} दिया है और सार्व अंतर ${d} है, पर ${k + 1}वें पद का खाना खाली है। खाली खाना भरिए और पहला पद भी निकालिए।`,
        `In a table, the ${k}th term is given as ${ak} and the common difference is ${d}, but the ${k + 1}th term cell is blank. Fill the blank and also find the first term.`,
        `अगला पद = ${ak} + ${d} = ${ak1}। पहला पद a = ${ak} − ${k - 1}×${d} = ${a}।`,
        `The next term is ${ak} + ${d} = ${ak1}. The first term is a = ${ak} − ${k - 1}×${d} = ${a}.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d1 = ri(r, 2, 10), d2 = d1 + ri(r, 2, 8), k = ri(r, 4, 15);
      const t1 = a + (k - 1) * d1, t2 = a + (k - 1) * d2;
      return mk("ch05-nth", "table-graph", `दूसरी AP आगे है, अंतर ${t2 - t1}`,
        `दो AP एक ही पहले पद ${a} से शुरू होती हैं; पहली का d = ${d1}, दूसरी का d = ${d2} है। ${k}वें पद पर कौन-सी AP आगे होगी और कितनी? तालिका/आलेख की सोच से समझाइए।`,
        `Two APs start with the same first term ${a}; the first has d = ${d1} and the second d = ${d2}. At the ${k}th term, which AP is ahead and by how much? Explain with table/graph thinking.`,
        `पहली का ${k}वाँ पद ${t1} और दूसरी का ${t2} है। दूसरी AP ${t2 - t1} आगे है, क्योंकि हर छलाँग में वह ${d2 - d1} अधिक बढ़ती है और ${k - 1} छलाँगें हैं। आलेख में दूसरी रेखा अधिक ढलान वाली है।`,
        `The first AP's ${k}th term is ${t1} and the second's is ${t2}. The second AP is ahead by ${t2 - t1}, since it grows ${d2 - d1} more at each of the ${k - 1} jumps. On a graph its line is steeper.`);
    },
    // ---- statement ----
    (r) => {
      const a = ri(r, 3, 50), d = ri(r, 2, 14);
      return mk("ch05-nth", "statement", `गलत; अंतर ${d} है, अनुपात नहीं`,
        `कथन: "AP में क्रमागत पदों का अनुपात स्थिर होता है।" AP ${a}, ${a + d}, ${a + 2 * d}, … से जाँचकर कथन का निर्णय कीजिए और सही बात लिखिए।`,
        `Statement: "In an AP the ratio of consecutive terms is constant." Test it with the AP ${a}, ${a + d}, ${a + 2 * d}, …, decide the statement, and write the correct fact.`,
        `गलत। अनुपात ${a + d}/${a} और ${a + 2 * d}/${a + d} बराबर नहीं हैं। AP में क्रमागत पदों का अंतर स्थिर होता है — यहाँ हर बार ${d}।`,
        `False. The ratios ${a + d}/${a} and ${a + 2 * d}/${a + d} are not equal. In an AP the difference of consecutive terms is constant — here always ${d}.`);
    },
    (r) => {
      const a = ri(r, 2, 50), d = ri(r, 2, 14), n = ri(r, 8, 30);
      const an = a + (n - 1) * d;
      return mk("ch05-nth", "statement", `सही है; a${n} = ${an}`,
        `कथन: "AP का nवाँ पद n का रैखिक फलन होता है।" a = ${a}, d = ${d} के लिए a_n को n के रूप में लिखकर कथन की जाँच कीजिए और a_${n} निकालिए।`,
        `Statement: "The nth term of an AP is a linear function of n." For a = ${a}, d = ${d}, write a_n in terms of n, test the statement, and find a_${n}.`,
        `सही है। a_n = ${a} + (n−1)×${d} = ${lin(d, a - d).replace('x', 'n')}, जो n का रैखिक फलन है। a_${n} = ${d}×${n} ${sgn(a - d)} = ${an}।`,
        `True. a_n = ${a} + (n−1)×${d} = ${lin(d, a - d).replace('x', 'n')}, a linear function of n. a_${n} = ${d}×${n} ${sgn(a - d)} = ${an}.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), n = pick(r, [10, 12, 15, 20, 30]);
      const S = (n / 2) * (2 * a + (n - 1) * d);
      return mk("ch05-sum", "statement", `गलत; योग ${fmt(S)} है`,
        `कथन: "${n} पदों का योग = ${n} × पहला पद होता है।" पहला पद ${a}, d = ${d} वाली AP से जाँचकर कथन का निर्णय कीजिए।`,
        `Statement: "The sum of ${n} terms equals ${n} × first term." Test it with the AP having first term ${a} and d = ${d}, and decide the statement.`,
        `गलत। ${n} × ${a} = ${n * a}, पर असली योग ${n}/2 × [${2 * a} + ${n - 1}×${d}] = ${fmt(S)} है, क्योंकि पद बढ़ते जाते हैं। योग = पदों की संख्या × औसत होता है, पहला पद नहीं।`,
        `False. ${n} × ${a} = ${n * a}, but the actual sum is ${n}/2 × [${2 * a} + ${n - 1}×${d}] = ${fmt(S)}, since the terms grow. The sum is number of terms × average, not × first term.`);
    },
    (r) => {
      const a = ri(r, 3, 50), d = -ri(r, 2, 12), n = ri(r, 6, 25);
      const an = a + (n - 1) * d;
      return mk("ch05-nth", "statement", `गलत; पद घटते हैं, a${n} = ${an}`,
        `कथन: "AP के पद हमेशा बढ़ते हैं।" पहला पद ${a}, d = ${d} वाली AP से जाँचकर कथन का निर्णय कीजिए।`,
        `Statement: "The terms of an AP always increase." Test it with the AP having first term ${a} and d = ${d}, and decide the statement.`,
        `गलत। d = ${d} ऋणात्मक है, इसलिए पद हर बार ${-d} घटते हैं: ${a}, ${a + d}, ${a + 2 * d}, … और a_${n} = ${an}। पद बढ़ना या घटना d के चिह्न पर निर्भर है।`,
        `False. d = ${d} is negative, so terms decrease by ${-d} each time: ${a}, ${a + d}, ${a + 2 * d}, …, and a_${n} = ${an}. Whether terms grow or shrink depends on the sign of d.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), n = pick(r, [9, 11, 15, 21]);
      const mid = a + ((n - 1) / 2) * d;
      return mk("ch05-sum", "statement", `सही है; योग ${n * mid}`,
        `कथन: "विषम संख्या के पदों वाली AP का योग = पदों की संख्या × मध्य पद होता है।" ${n} पदों, पहला पद ${a}, d = ${d} से जाँचिए और कारण दीजिए।`,
        `Statement: "For an AP with an odd number of terms, the sum equals number of terms × middle term." Test it with ${n} terms, first term ${a}, d = ${d}, and give a reason.`,
        `सही है। मध्य पद ${mid} है और ${n} × ${mid} = ${n * mid}, जो सूत्र के योग के बराबर है। कारण: मध्य पद सभी पदों का औसत होता है।`,
        `True. The middle term is ${mid} and ${n} × ${mid} = ${n * mid}, equal to the formula's sum. The reason: the middle term is the average of all terms.`);
    },
    (r) => {
      const a = ri(r, 2, 40), d = ri(r, 2, 12), k = ri(r, 2, 9);
      return mk("ch05-nth", "statement", `गलत; नया d = ${k * d} है`,
        `कथन: "AP के हर पद को ${k} से गुणा करने पर सार्व अंतर वही रहता है।" AP ${a}, ${a + d}, ${a + 2 * d}, … से जाँचकर कथन का निर्णय कीजिए।`,
        `Statement: "Multiplying every term of an AP by ${k} keeps the common difference the same." Test it with the AP ${a}, ${a + d}, ${a + 2 * d}, … and decide the statement.`,
        `गलत। नए पद ${k * a}, ${k * (a + d)}, … हैं, जिनका अंतर ${k * (a + d)} − ${k * a} = ${k * d} है — पुराने d = ${d} का ${k} गुना। गुणा करने से अंतर भी उसी गुणक से बढ़ता है।`,
        `False. The new terms are ${k * a}, ${k * (a + d)}, …, whose difference is ${k * (a + d)} − ${k * a} = ${k * d} — ${k} times the old d = ${d}. Multiplying scales the difference by the same factor.`);
    },
  ],
};
