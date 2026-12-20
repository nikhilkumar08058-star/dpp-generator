// Thinking-angle templates (set A): chapters ch01–ch05.
// Angles: reverse, find-the-mistake, pattern, real-life, why/proof,
// concept-mixing. Every answer is computed in code from the printed numbers.
export interface Draft {
  topicId: string;
  textHi: string;
  textEn: string;
  answer: string;
  solutionHi: string;
  solutionEn: string;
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

export const THINKING_EXTRA_A: Record<string, Template[]> = {
  // ================= ch01 Real Numbers =================
  ch01: [
    // reverse: HCF + LCM + one number -> other number
    (r, d) => {
      const h = ri(r, 3, 9 + clampD(d) * 2);
      const [u, v] = pick(r, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]] as const);
      const a = h * u, b = h * v, l = h * u * v;
      return { topicId: "ch01-hcf-lcm", answer: String(b),
        textHi: `दो संख्याओं का HCF ${h} और LCM ${l} है। उनमें से एक संख्या ${a} है। दूसरी संख्या निकालिए और जाँच करके दिखाइए कि आपके उत्तर का HCF और LCM सच में वही आते हैं जो सवाल में दिए हैं।`,
        textEn: `The HCF of two numbers is ${h} and their LCM is ${l}. One of the numbers is ${a}. Find the other number, and verify by checking that the HCF and LCM of your answer really are the ones given in the question.`,
        solutionHi: `HCF × LCM = दोनों संख्याओं का गुणनफल, इसलिए दूसरी संख्या = (${h} × ${l}) / ${a} = ${b}। जाँच: HCF(${a}, ${b}) = ${h} और LCM(${a}, ${b}) = ${l} ✓।`,
        solutionEn: `HCF × LCM = product of the two numbers, so the other number = (${h} × ${l}) / ${a} = ${b}. Check: HCF(${a}, ${b}) = ${h} and LCM(${a}, ${b}) = ${l}. ✓` };
    },
    // find-the-mistake: HCF claimed equal to smaller number
    (r, d) => {
      const g = ri(r, 3, 8 + clampD(d) * 2);
      const [u, v] = pick(r, [[2, 3], [3, 5], [2, 5], [4, 5], [3, 4]] as const);
      const a = g * u, b = g * v, h = gcd(a, b);
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch01-hcf-lcm", answer: String(h),
        textHi: `${nHi} ने लिखा — "HCF(${a}, ${b}) = ${a}, क्योंकि ${a} छोटी संख्या है और HCF हमेशा छोटी संख्या ही होता है।" उसकी सोच में गलती कहाँ है? सही HCF अभाज्य गुणनखंड से निकालिए।`,
        textEn: `${nEn} wrote: "HCF(${a}, ${b}) = ${a}, because ${a} is the smaller number and the HCF is always the smaller number." Where is the mistake in this thinking? Find the correct HCF using prime factorisation.`,
        solutionHi: `HCF को दोनों संख्याओं को पूरा-पूरा बाँटना चाहिए, लेकिन ${a}, ${b} को नहीं बाँटता (${b} ÷ ${a} पूरा नहीं आता), इसलिए ${a} HCF हो ही नहीं सकता। अभाज्य गुणनखंड से उभयनिष्ठ भाग ${h} है, इसलिए HCF(${a}, ${b}) = ${h}। HCF छोटी संख्या तभी होता है जब छोटी संख्या बड़ी को बाँटे।`,
        solutionEn: `The HCF must divide both numbers exactly, but ${a} does not divide ${b} (${b} ÷ ${a} is not a whole number), so ${a} cannot be the HCF. From prime factorisation the common part is ${h}, so HCF(${a}, ${b}) = ${h}. The HCF equals the smaller number only when the smaller number divides the larger one.` };
    },
    // pattern: n(n+1) sequence, next term + factorisation
    (r) => {
      const k = ri(r, 2, 6);
      const seq = [0, 1, 2, 3].map((i) => (k + i) * (k + i + 1));
      const next = (k + 4) * (k + 5);
      return { topicId: "ch01-fta", answer: String(next),
        textHi: `संख्याओं का यह क्रम देखिए — ${seq.join(", ")}, … हर संख्या दो क्रमागत संख्याओं का गुणनफल है (${k}×${k + 1}, ${k + 1}×${k + 2}, …)। अगली संख्या निकालिए और उसका अभाज्य गुणनखंड भी लिखिए। साथ में बताइए कि इस क्रम की हर संख्या सम क्यों होती है।`,
        textEn: `Look at this sequence of numbers: ${seq.join(", ")}, … Each number is the product of two consecutive numbers (${k}×${k + 1}, ${k + 1}×${k + 2}, …). Find the next number and write its prime factorisation. Also explain why every number in this sequence is even.`,
        solutionHi: `अगला गुणनफल ${k + 4} × ${k + 5} = ${next} है। अभाज्य गुणनखंड: ${next} = ${factorString(next)}। दो क्रमागत संख्याओं में एक ज़रूर सम होती है, इसलिए गुणनफल में गुणनखंड 2 हमेशा आता है — हर संख्या सम है।`,
        solutionEn: `The next product is ${k + 4} × ${k + 5} = ${next}. Its prime factorisation is ${next} = ${factorString(next)}. One of two consecutive numbers is always even, so the factor 2 always appears in the product — every term is even.` };
    },
    // real-life: bells together again + how many rings
    (r, d) => {
      const a = pick(r, [6, 8, 9, 10, 12, 15]);
      let b = pick(r, [8, 10, 12, 15, 18, 20]);
      if (b === a) b += 2;
      const l = lcm(a, b);
      return { topicId: "ch01-hcf-lcm", answer: `${l} मिनट बाद`,
        textHi: `मंदिर की एक घंटी हर ${a} मिनट में और दूसरी घंटी हर ${b} मिनट में बजती है। सुबह दोनों एक साथ बजीं। कितने मिनट बाद दोनों फिर एक साथ बजेंगी? उस समय तक हर घंटी कितनी-कितनी बार बज चुकी होगी, यह भी निकालिए।`,
        textEn: `One temple bell rings every ${a} minutes and another bell rings every ${b} minutes. In the morning both rang together. After how many minutes will they ring together again? Also find how many times each bell will have rung by then.`,
        solutionHi: `दोनों फिर साथ तब बजेंगी जब समय दोनों अंतरालों का उभयनिष्ठ गुणज होगा; सबसे पहला ऐसा समय LCM(${a}, ${b}) = ${l} मिनट है। तब तक पहली घंटी ${l} ÷ ${a} = ${l / a} बार और दूसरी ${l} ÷ ${b} = ${l / b} बार बजेगी।`,
        solutionEn: `They ring together again when the elapsed time is a common multiple of both intervals; the first such time is LCM(${a}, ${b}) = ${l} minutes. By then the first bell has rung ${l} ÷ ${a} = ${l / a} times and the second ${l} ÷ ${b} = ${l / b} times.` };
    },
    // why/proof: integer + sqrt(p) is irrational
    (r) => {
      const p = pick(r, [2, 3, 5, 7, 11, 13]);
      const a = ri(r, 2, 9);
      return { topicId: "ch01-irrational", answer: `${a} + √${p} अपरिमेय है`,
        textHi: `यह दिया है कि √${p} अपरिमेय है। बिना √${p} का मान निकाले सिद्ध कीजिए कि ${a} + √${p} भी अपरिमेय है। संकेत: मान लीजिए ${a} + √${p} परिमेय है, फिर √${p} के बारे में क्या निष्कर्ष निकलेगा?`,
        textEn: `It is given that √${p} is irrational. Without finding the value of √${p}, prove that ${a} + √${p} is also irrational. Hint: suppose ${a} + √${p} were rational; what would then follow about √${p}?`,
        solutionHi: `मान लीजिए ${a} + √${p} परिमेय है। तब √${p} = (${a} + √${p}) − ${a} भी दो परिमेय संख्याओं का अंतर होगा, यानी परिमेय — लेकिन √${p} अपरिमेय दिया है। यह विरोधाभास है, इसलिए ${a} + √${p} अपरिमेय है।`,
        solutionEn: `Suppose ${a} + √${p} were rational. Then √${p} = (${a} + √${p}) − ${a} would be the difference of two rational numbers, hence rational — but √${p} is given to be irrational. This contradiction shows that ${a} + √${p} is irrational.` };
    },
    // concept-mixing: sqrt of product of two distinct primes
    (r) => {
      const [p, q] = pick(r, [[2, 3], [2, 5], [3, 5], [2, 7], [3, 7], [5, 7]] as const);
      const n = p * q;
      return { topicId: "ch01-irrational", answer: `√${n} अपरिमेय है`,
        textHi: `विरोधाभास की विधि से सिद्ध कीजिए कि √${n} अपरिमेय है। ध्यान दीजिए — ${n} = ${p} × ${q} है, यानी दो अलग-अलग अभाज्य संख्याओं का गुणनफल। हल में यह साफ़ लिखिए कि ${p} और ${q} का अलग-अलग होना कहाँ काम आया।`,
        textEn: `Prove by contradiction that √${n} is irrational. Note that ${n} = ${p} × ${q}, the product of two distinct prime numbers. In your proof, state clearly where you use the fact that ${p} and ${q} are different primes.`,
        solutionHi: `मान लीजिए √${n} = a/b, जहाँ a, b सह-अभाज्य हैं। तब a² = ${n}b², इसलिए ${p} | a², अर्थात ${p} | a। a = ${p}c रखने पर ${p}c² = ${q}b² मिलता है। ${p} ≠ ${q} और ${p} अभाज्य है, इसलिए ${p} | b², अर्थात ${p} | b। अब ${p} a और b दोनों को बाँटता है — सह-अभाज्य मानने के विरुद्ध। अतः √${n} अपरिमेय है।`,
        solutionEn: `Suppose √${n} = a/b with a, b coprime. Then a² = ${n}b², so ${p} divides a², hence ${p} divides a. Writing a = ${p}c gives ${p}c² = ${q}b². Since ${p} ≠ ${q} and ${p} is prime, ${p} must divide b², hence ${p} divides b. Now ${p} divides both a and b, contradicting coprimality. Therefore √${n} is irrational.` };
    },
    // reverse FTA: smallest multiplier to make a perfect square
    (r) => {
      const [e2, e3, e5] = pick(r, [[3, 2, 1], [1, 3, 2], [5, 1, 2], [2, 5, 3], [3, 1, 4], [1, 2, 3]] as const);
      const n = 2 ** e2 * 3 ** e3 * 5 ** e5;
      const mult = (e2 % 2 ? 2 : 1) * (e3 % 2 ? 3 : 1) * (e5 % 2 ? 5 : 1);
      const root = Math.round(Math.sqrt(n * mult));
      return { topicId: "ch01-fta", answer: String(mult),
        textHi: `संख्या ${n} को किस सबसे छोटी प्राकृत संख्या से गुणा करें कि गुणनफल पूर्ण वर्ग बन जाए? अभाज्य गुणनखंड लिखकर कारण बताइए और बने हुए पूर्ण वर्ग का वर्गमूल भी निकालिए।`,
        textEn: `By which smallest natural number should ${n} be multiplied so that the product becomes a perfect square? Write the prime factorisation, explain your reasoning, and also find the square root of the perfect square so obtained.`,
        solutionHi: `${n} = 2^${e2} × 3^${e3} × 5^${e5}। पूर्ण वर्ग में हर अभाज्य की घात सम होती है, इसलिए जिन अभाज्यों की घात विषम है, उन्हें एक-एक बार और गुणा करना होगा: गुणक = ${mult}। तब ${n} × ${mult} = ${n * mult} = ${root}², वर्गमूल ${root}।`,
        solutionEn: `${n} = 2^${e2} × 3^${e3} × 5^${e5}. In a perfect square every prime exponent is even, so each prime occurring to an odd power must be multiplied once more: the multiplier is ${mult}. Then ${n} × ${mult} = ${n * mult} = ${root}², whose square root is ${root}.` };
    },
    // find-the-mistake: LCM = product, forgetting HCF
    (r, d) => {
      const g = ri(r, 4, 9 + clampD(d) * 2);
      const [u, v] = pick(r, [[2, 3], [3, 4], [2, 5], [4, 5]] as const);
      const a = g * u, b = g * v, h = gcd(a, b), l = lcm(a, b);
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch01-hcf-lcm", answer: String(l),
        textHi: `${nHi} ने LCM(${a}, ${b}) निकालते समय सीधे ${a} × ${b} = ${a * b} लिख दिया। उसका उत्तर सही LCM से कितना गुना बड़ा है? सही LCM निकालिए और समझाइए कि सीधा गुणा कब सही होता है और कब नहीं।`,
        textEn: `While finding LCM(${a}, ${b}), ${nEn} simply wrote ${a} × ${b} = ${a * b}. How many times larger is this answer than the correct LCM? Find the correct LCM and explain when direct multiplication is correct and when it is not.`,
        solutionHi: `HCF(${a}, ${b}) = ${h} है, इसलिए LCM = (${a} × ${b}) / ${h} = ${l}। ${nHi} का उत्तर ${a * b} सही उत्तर से ${h} गुना बड़ा है, क्योंकि उभयनिष्ठ गुणनखंड ${h} दो बार गिन लिया गया। सीधा गुणा तभी सही है जब HCF = 1 हो, यानी संख्याएँ सह-अभाज्य हों।`,
        solutionEn: `HCF(${a}, ${b}) = ${h}, so LCM = (${a} × ${b}) / ${h} = ${l}. ${nEn}'s answer ${a * b} is ${h} times the correct one, because the common factor ${h} was counted twice. Direct multiplication works only when HCF = 1, that is, when the numbers are coprime.` };
    },
    // real-life: largest square tile + number of tiles
    (r, d) => {
      const h = ri(r, 4, 9 + clampD(d) * 2);
      const [u, v] = pick(r, [[3, 4], [4, 5], [3, 5], [5, 6], [4, 7]] as const);
      const L = h * u, W = h * v, tiles = u * v;
      return { topicId: "ch01-hcf-lcm", answer: `${h} सेमी, ${tiles} टाइलें`,
        textHi: `एक आयताकार फ़र्श ${L} सेमी लंबा और ${W} सेमी चौड़ा है। उस पर बराबर आकार की वर्गाकार टाइलें बिना काटे लगानी हैं और टाइल जितनी बड़ी हो सके उतनी बड़ी चाहिए। टाइल की भुजा कितनी होगी और कुल कितनी टाइलें लगेंगी?`,
        textEn: `A rectangular floor is ${L} cm long and ${W} cm wide. It is to be covered with square tiles of equal size, without cutting any tile, and the tiles should be as large as possible. What will be the side of each tile, and how many tiles will be needed in all?`,
        solutionHi: `टाइल की भुजा ${L} और ${W} दोनों को बाँटेगी, और सबसे बड़ी होगी, इसलिए भुजा = HCF(${L}, ${W}) = ${h} सेमी। लंबाई में ${L} ÷ ${h} = ${u} और चौड़ाई में ${W} ÷ ${h} = ${v} टाइलें आएँगी, कुल ${u} × ${v} = ${tiles} टाइलें।`,
        solutionEn: `The side of a tile must divide both ${L} and ${W} and be as large as possible, so the side = HCF(${L}, ${W}) = ${h} cm. Along the length ${L} ÷ ${h} = ${u} tiles fit and along the width ${W} ÷ ${h} = ${v} tiles fit, giving ${u} × ${v} = ${tiles} tiles in all.` };
    },
    // pattern: exponent of 2 in n!
    (r) => {
      const n = pick(r, [10, 12, 15, 16, 20]);
      let e = 0; for (let p = 2; p <= n; p *= 2) e += Math.floor(n / p);
      const parts: string[] = []; for (let p = 2; p <= n; p *= 2) parts.push(`⌊${n}/${p}⌋ = ${Math.floor(n / p)}`);
      return { topicId: "ch01-fta", answer: `2^${e}`,
        textHi: `${n}! = 1 × 2 × 3 × … × ${n} के अभाज्य गुणनखंड में 2 की घात कितनी आएगी? पूरी संख्या गुणा किए बिना, केवल यह गिनकर निकालिए कि 1 से ${n} तक की संख्याओं में गुणनखंड 2 कुल कितनी बार आता है।`,
        textEn: `What is the exponent of 2 in the prime factorisation of ${n}! = 1 × 2 × 3 × … × ${n}? Find it without multiplying the whole number out, by counting how many times the factor 2 occurs in total among the numbers from 1 to ${n}.`,
        solutionHi: `हर दूसरी संख्या में एक 2, हर चौथी में एक अतिरिक्त 2, हर आठवीं में एक और — इस तरह गिनती है: ${parts.join(", ")}। कुल घात = ${e}, यानी ${n}! में 2^${e} आता है।`,
        solutionEn: `Every second number contributes one factor 2, every fourth number one extra, every eighth one more, and so on: ${parts.join(", ")}. The total exponent is ${e}, so 2^${e} occurs in ${n}!.` };
    },
    // why: HCF(a,b) = HCF(a, b-a) used as a shortcut
    (r, d) => {
      const g = ri(r, 5, 11 + clampD(d) * 2);
      const [u, v] = pick(r, [[3, 7], [4, 9], [5, 8], [3, 10], [7, 11]] as const);
      const a = g * u, b = g * v, h = gcd(a, b);
      return { topicId: "ch01-hcf-lcm", answer: String(h),
        textHi: `एक तरकीब है — HCF(${a}, ${b}) = HCF(${a}, ${b} − ${a}) = HCF(${a}, ${b - a})। पहले कारण लिखिए कि यह तरकीब क्यों काम करती है, फिर इसी से HCF(${a}, ${b}) निकालिए।`,
        textEn: `Here is a trick: HCF(${a}, ${b}) = HCF(${a}, ${b} − ${a}) = HCF(${a}, ${b - a}). First explain why this trick works, and then use it to find HCF(${a}, ${b}).`,
        solutionHi: `जो संख्या ${a} और ${b} दोनों को बाँटती है, वह उनके अंतर ${b - a} को भी बाँटेगी; और जो ${a} व ${b - a} को बाँटती है, वह योग ${b} को भी बाँटेगी। इसलिए उभयनिष्ठ भाजक वही रहते हैं। HCF(${a}, ${b - a}) = ${h}, अतः HCF(${a}, ${b}) = ${h}।`,
        solutionEn: `Any number dividing both ${a} and ${b} also divides their difference ${b - a}; and any number dividing ${a} and ${b - a} also divides their sum ${b}. So the common divisors stay the same. HCF(${a}, ${b - a}) = ${h}, hence HCF(${a}, ${b}) = ${h}.` };
    },
    // concept-mixing: coprime pair from LCM + one number
    (r) => {
      const [u, v] = pick(r, [[4, 9], [5, 8], [7, 10], [8, 15], [9, 14], [11, 12]] as const);
      const l = u * v;
      return { topicId: "ch01-hcf-lcm", answer: String(v),
        textHi: `दो सह-अभाज्य संख्याओं का LCM ${l} है और उनमें से एक संख्या ${u} है। दूसरी संख्या निकालिए। साथ में कारण लिखिए कि सह-अभाज्य होने से LCM सीधे गुणनफल के बराबर क्यों हो गया।`,
        textEn: `The LCM of two coprime numbers is ${l} and one of the numbers is ${u}. Find the other number. Also explain why, because the numbers are coprime, the LCM became equal to their product directly.`,
        solutionHi: `सह-अभाज्य संख्याओं का HCF = 1 होता है, इसलिए LCM = गुणनफल / HCF = गुणनफल। दूसरी संख्या = ${l} ÷ ${u} = ${v}। जाँच: HCF(${u}, ${v}) = 1 ✓ और LCM = ${u} × ${v} = ${l} ✓।`,
        solutionEn: `Coprime numbers have HCF = 1, so LCM = product / HCF = product. The other number is ${l} ÷ ${u} = ${v}. Check: HCF(${u}, ${v}) = 1 and LCM = ${u} × ${v} = ${l}. ✓` };
    },
  ],

  // ================= ch02 Polynomials =================
  ch02: [
    // reverse: graph cuts -> polynomial -> value at a point
    (r) => {
      const a = ri(r, -6, 2), b = a + ri(r, 3, 8), c = ri(r, 2, 5);
      const s = a + b, p = a * b, val = (c - a) * (c - b);
      return { topicId: "ch02-zeros-meaning", answer: `x² ${sgn(-s)}x ${sgn(p)}, p(${c}) = ${val}`,
        textHi: `किसी द्विघात बहुपद का ग्राफ़ x-अक्ष को x = ${a} और x = ${b} पर काटता है, और बहुपद में x² का गुणांक 1 है। बहुपद लिखिए और p(${c}) का मान निकालिए। यह भी बताइए कि ग्राफ़ का x-अक्ष काटना शून्यक के बारे में क्या कहता है।`,
        textEn: `The graph of a quadratic polynomial cuts the x-axis at x = ${a} and x = ${b}, and the coefficient of x² in the polynomial is 1. Write the polynomial and find the value of p(${c}). Also state what the graph cutting the x-axis tells us about the zeroes.`,
        solutionHi: `जहाँ ग्राफ़ x-अक्ष काटता है वहाँ p(x) = 0, इसलिए शून्यक ${a} और ${b} हैं। बहुपद = (x − (${a}))(x − (${b})) = x² ${sgn(-s)}x ${sgn(p)}। p(${c}) = (${c} − (${a}))(${c} − (${b})) = ${val}।`,
        solutionEn: `Where the graph cuts the x-axis, p(x) = 0, so the zeroes are ${a} and ${b}. The polynomial is (x − (${a}))(x − (${b})) = x² ${sgn(-s)}x ${sgn(p)}. Then p(${c}) = (${c} − (${a}))(${c} − (${b})) = ${val}.` };
    },
    // find-the-mistake: sign of sum of zeroes
    (r) => {
      const a = ri(r, 2, 6), b = ri(r, -9, -3), c = ri(r, 2, 12);
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch02-zeros-coeff", answer: `योग = ${frac(-b, a)}, गुणनफल = ${frac(c, a)}`,
        textHi: `बहुपद ${a}x² ${sgn(b)}x + ${c} के लिए ${nHi} ने शून्यकों का योग ${frac(b, a)} लिखा। उसकी गलती पकड़िए, सही योग और शून्यकों का गुणनफल निकालिए, और सूत्र में ऋण चिह्न क्यों आता है यह एक पंक्ति में समझाइए।`,
        textEn: `For the polynomial ${a}x² ${sgn(b)}x + ${c}, ${nEn} wrote the sum of the zeroes as ${frac(b, a)}. Spot the mistake, find the correct sum and the product of the zeroes, and explain in one line why a minus sign appears in the formula.`,
        solutionHi: `ax² + bx + c के लिए योग = −b/a होता है, b/a नहीं। यहाँ योग = −(${b})/${a} = ${frac(-b, a)} और गुणनफल = c/a = ${frac(c, a)}। ऋण चिह्न इसलिए है क्योंकि (x − α)(x − β) खोलने पर x का गुणांक −(α + β) बनता है।`,
        solutionEn: `For ax² + bx + c the sum of zeroes is −b/a, not b/a. Here the sum is −(${b})/${a} = ${frac(-b, a)} and the product is c/a = ${frac(c, a)}. The minus sign appears because expanding (x − α)(x − β) makes the coefficient of x equal to −(α + β).` };
    },
    // pattern: zeroes k, k+1 family
    (r) => {
      const k = ri(r, 2, 7);
      const s = 2 * k + 1, p = k * (k + 1);
      return { topicId: "ch02-zeros-coeff", answer: `${k}, ${k + 1}`,
        textHi: `बहुपदों का क्रम देखिए — x² − 3x + 2, x² − 5x + 6, x² − 7x + 12, … हर बहुपद के शून्यक दो क्रमागत संख्याएँ हैं। इस क्रम का वह बहुपद लिखिए जिसमें x का गुणांक −${s} है, और उसके शून्यक निकालिए। पैटर्न कैसे पहचाना, यह भी लिखिए।`,
        textEn: `Look at the sequence of polynomials x² − 3x + 2, x² − 5x + 6, x² − 7x + 12, … The zeroes of each polynomial are two consecutive numbers. Write the polynomial in this sequence whose coefficient of x is −${s}, and find its zeroes. Also explain how you recognised the pattern.`,
        solutionHi: `शून्यक 1,2 फिर 2,3 फिर 3,4 हैं — योग हर बार 2 बढ़ता है और गुणनफल क्रमागत संख्याओं का होता है। योग ${s} के लिए शून्यक ${k} और ${k + 1} हैं, गुणनफल ${p}। बहुपद x² − ${s}x + ${p} = (x − ${k})(x − ${k + 1}), शून्यक ${k}, ${k + 1}।`,
        solutionEn: `The zeroes are 1, 2 then 2, 3 then 3, 4 — the sum grows by 2 each time and the product is of two consecutive numbers. For sum ${s} the zeroes are ${k} and ${k + 1}, with product ${p}. The polynomial is x² − ${s}x + ${p} = (x − ${k})(x − ${k + 1}), with zeroes ${k} and ${k + 1}.` };
    },
    // real-life: ball height, zero = landing time
    (r) => {
      const T = ri(r, 4, 9), k = ri(r, 2, 5);
      const mid = T / 2, hmax = k * mid * (T - mid);
      return { topicId: "ch02-zeros-meaning", answer: `${T} सेकंड`,
        textHi: `एक गेंद ऊपर फेंकी गई। t सेकंड बाद उसकी ऊँचाई h(t) = −${k}t² + ${k * T}t मीटर है। गेंद कितने सेकंड बाद ज़मीन पर वापस आएगी? शून्यक का यहाँ क्या अर्थ है, यह समझाकर लिखिए। गेंद की सबसे ज़्यादा ऊँचाई भी निकालिए।`,
        textEn: `A ball is thrown upwards. After t seconds its height is h(t) = −${k}t² + ${k * T}t metres. After how many seconds will the ball come back to the ground? Explain what a zero means in this situation. Also find the greatest height reached by the ball.`,
        solutionHi: `h(t) = −${k}t(t − ${T})। h(t) = 0 पर t = 0 (फेंकने का समय) या t = ${T}। शून्यक वह समय है जब ऊँचाई शून्य है, इसलिए गेंद ${T} सेकंड बाद ज़मीन पर आएगी। सबसे ज़्यादा ऊँचाई बीच के समय t = ${mid} पर है: h(${mid}) = ${hmax} मीटर।`,
        solutionEn: `h(t) = −${k}t(t − ${T}). Setting h(t) = 0 gives t = 0 (the moment of throwing) or t = ${T}. A zero is a time when the height is zero, so the ball lands after ${T} seconds. The greatest height is at the middle time t = ${mid}: h(${mid}) = ${hmax} metres.` };
    },
    // why/proof: zero given -> find unknown k
    (r) => {
      const a = ri(r, 2, 6), b = ri(r, 1, 8);
      const k = -(a * a) - b * a;
      return { topicId: "ch02-zeros-meaning", answer: `k = ${k}`,
        textHi: `यदि x = ${a} बहुपद p(x) = x² + ${b}x + k का एक शून्यक है, तो k का मान निकालिए। हल की पहली पंक्ति में यह कारण लिखिए कि p(${a}) = 0 क्यों रखा गया।`,
        textEn: `If x = ${a} is a zero of the polynomial p(x) = x² + ${b}x + k, find the value of k. In the first line of your solution, state the reason why p(${a}) = 0 is written.`,
        solutionHi: `शून्यक का अर्थ ही है कि उस मान पर बहुपद का मान शून्य हो, इसलिए p(${a}) = 0। अर्थात ${a * a} + ${b * a} + k = 0, इसलिए k = ${k}।`,
        solutionEn: `A zero means exactly that the value of the polynomial at that point is zero, so p(${a}) = 0. That is, ${a * a} + ${b * a} + k = 0, giving k = ${k}.` };
    },
    // concept-mixing: sum/product -> alpha^2+beta^2
    (r) => {
      const a = ri(r, -5, 3), b = a + ri(r, 3, 9);
      const s = a + b, p = a * b, sq = s * s - 2 * p;
      return { topicId: "ch02-zeros-coeff", answer: String(sq),
        textHi: `किसी द्विघात बहुपद के शून्यक α और β हैं, जिनका योग ${s} और गुणनफल ${p} है। शून्यक अलग-अलग निकाले बिना α² + β² का मान निकालिए। आपने कौन-सी सर्वसमिका इस्तेमाल की, वह भी लिखिए।`,
        textEn: `The zeroes of a quadratic polynomial are α and β, with sum ${s} and product ${p}. Without finding the zeroes separately, find the value of α² + β². Also write the identity you used.`,
        solutionHi: `सर्वसमिका α² + β² = (α + β)² − 2αβ है। मान रखने पर α² + β² = (${s})² − 2(${p}) = ${s * s} ${sgn(-2 * p)} = ${sq}। शून्यक निकालने की ज़रूरत ही नहीं पड़ी।`,
        solutionEn: `The identity is α² + β² = (α + β)² − 2αβ. Substituting, α² + β² = (${s})² − 2(${p}) = ${s * s} ${sgn(-2 * p)} = ${sq}. There was no need to find the zeroes themselves.` };
    },
    // reverse: one zero + sum -> other zero, polynomial, product
    (r) => {
      const a = ri(r, -6, 4), b = ri(r, 2, 9);
      const s = a + b, p = a * b;
      return { topicId: "ch02-zeros-coeff", answer: `दूसरा शून्यक ${b}, बहुपद x² ${sgn(-s)}x ${sgn(p)}`,
        textHi: `किसी द्विघात बहुपद (x² का गुणांक 1) के शून्यकों का योग ${s} है और एक शून्यक ${a} है। दूसरा शून्यक, शून्यकों का गुणनफल और पूरा बहुपद निकालिए।`,
        textEn: `For a quadratic polynomial with coefficient of x² equal to 1, the sum of the zeroes is ${s} and one zero is ${a}. Find the other zero, the product of the zeroes, and the complete polynomial.`,
        solutionHi: `दूसरा शून्यक = योग − पहला शून्यक = ${s} − (${a}) = ${b}। गुणनफल = ${a} × ${b} = ${p}। बहुपद = x² − (योग)x + गुणनफल = x² ${sgn(-s)}x ${sgn(p)}।`,
        solutionEn: `The other zero = sum − first zero = ${s} − (${a}) = ${b}. The product is ${a} × ${b} = ${p}. The polynomial is x² − (sum)x + product = x² ${sgn(-s)}x ${sgn(p)}.` };
    },
    // find-the-mistake: touching graph, repeated zero
    (r) => {
      const a = ri(r, -5, 6) || 3;
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch02-zeros-meaning", answer: `एक ही शून्यक ${a} (दोहरा)`,
        textHi: `बहुपद p(x) = x² ${sgn(-2 * a)}x ${sgn(a * a)} का ग्राफ़ x-अक्ष को सिर्फ़ छूता है, काटता नहीं। ${nHi} कहता है — "ग्राफ़ काटता नहीं, इसलिए कोई शून्यक नहीं है।" क्या वह सही है? p(${a}) निकालकर सही बात समझाइए।`,
        textEn: `The graph of the polynomial p(x) = x² ${sgn(-2 * a)}x ${sgn(a * a)} only touches the x-axis; it does not cross it. ${nEn} says: "The graph does not cross, so there is no zero." Is this correct? Evaluate p(${a}) and explain the correct statement.`,
        solutionHi: `p(x) = (x − (${a}))² है, इसलिए p(${a}) = 0 — x = ${a} शून्यक है, बस दोहरा (बराबर) शून्यक है। ग्राफ़ छूता है क्योंकि दोनों शून्यक एक ही बिंदु पर हैं; शून्यक न होना तब होता जब ग्राफ़ x-अक्ष से मिले ही नहीं।`,
        solutionEn: `p(x) = (x − (${a}))², so p(${a}) = 0 — x = ${a} is a zero, just a repeated (equal) zero. The graph touches because both zeroes are at the same point; there would be no zero only if the graph never met the x-axis at all.` };
    },
    // pattern/table: sign change locates a zero
    (r) => {
      const m = ri(r, 2, 6), c = m * m + ri(r, 1, 2 * m);
      const lo = m, hi = m + 1;
      return { topicId: "ch02-zeros-meaning", answer: `${lo} और ${hi} के बीच`,
        textHi: `बहुपद p(x) = x² − ${c} के लिए p(${lo}) = ${lo * lo - c} (ऋणात्मक) और p(${hi}) = ${hi * hi - c} (धनात्मक) है। बिना वर्गमूल निकाले बताइए कि p(x) का धनात्मक शून्यक किन दो क्रमागत पूर्णांकों के बीच है, और कारण लिखिए।`,
        textEn: `For the polynomial p(x) = x² − ${c}, we have p(${lo}) = ${lo * lo - c} (negative) and p(${hi}) = ${hi * hi - c} (positive). Without extracting any square root, state between which two consecutive integers the positive zero of p(x) lies, and give your reason.`,
        solutionHi: `x = ${lo} पर मान ऋणात्मक और x = ${hi} पर धनात्मक है, इसलिए बीच में कहीं मान शून्य ज़रूर होगा — ग्राफ़ वहाँ x-अक्ष काटेगा। अतः धनात्मक शून्यक ${lo} और ${hi} के बीच है (वास्तव में √${c})।`,
        solutionEn: `The value is negative at x = ${lo} and positive at x = ${hi}, so somewhere in between the value must be zero — the graph crosses the x-axis there. Hence the positive zero lies between ${lo} and ${hi} (it is in fact √${c}).` };
    },
    // real-life: rectangle area polynomial, reject negative zero
    (r) => {
      const a = ri(r, 2, 7), b = ri(r, 3, 9);
      const s = a + b, p = a * b;
      return { topicId: "ch02-zeros-meaning", answer: `शून्यक ${-a}, ${-b}; दोनों अस्वीकार्य`,
        textHi: `एक आयत की लंबाई (x + ${a}) मीटर और चौड़ाई (x + ${b}) मीटर है, इसलिए क्षेत्रफल A(x) = x² + ${s}x + ${p} है। A(x) के शून्यक निकालिए और समझाइए कि लंबाई-चौड़ाई के सवाल में ये शून्यक क्यों काम के नहीं हैं, फिर भी गणित में ये शून्यक क्यों कहलाते हैं।`,
        textEn: `A rectangle has length (x + ${a}) metres and width (x + ${b}) metres, so its area is A(x) = x² + ${s}x + ${p}. Find the zeroes of A(x) and explain why these zeroes are of no use in the length–width situation, yet are still called zeroes in mathematics.`,
        solutionHi: `A(x) = (x + ${a})(x + ${b}), शून्यक x = ${-a} और x = ${-b}। इन पर लंबाई या चौड़ाई शून्य/ऋणात्मक हो जाती है, असली आयत नहीं बनता, इसलिए सवाल में ये अस्वीकार्य हैं। फिर भी A(x) का मान वहाँ शून्य होता है, इसलिए गणित में ये शून्यक ही हैं।`,
        solutionEn: `A(x) = (x + ${a})(x + ${b}), so the zeroes are x = ${-a} and x = ${-b}. At these values the length or width becomes zero or negative and no real rectangle exists, so they are rejected in the situation. Still, A(x) equals zero there, so mathematically they are zeroes.` };
    },
    // concept-mixing: reciprocal zeroes -> find k
    (r) => {
      const a = pick(r, [2, 3, 4, 5, -2, -3]);
      const sNum = a * a + 1;
      return { topicId: "ch02-zeros-coeff", answer: `k = 1, दूसरा शून्यक ${frac(1, a)}`,
        textHi: `बहुपद x² − ${frac(sNum, a)}x + k का एक शून्यक ${a} है और दूसरा शून्यक पहले का व्युत्क्रम (reciprocal) है। k और दूसरा शून्यक निकालिए। संकेत: व्युत्क्रम वाले शून्यकों का गुणनफल कितना होता है?`,
        textEn: `One zero of the polynomial x² − ${frac(sNum, a)}x + k is ${a}, and the other zero is the reciprocal of the first. Find k and the other zero. Hint: what is the product of two zeroes that are reciprocals of each other?`,
        solutionHi: `दूसरा शून्यक 1/${a} = ${frac(1, a)} है। गुणनफल = ${a} × ${frac(1, a)} = 1, और गुणनफल = k/1 = k, इसलिए k = 1। जाँच: योग = ${a} + ${frac(1, a)} = ${frac(sNum, a)} ✓।`,
        solutionEn: `The other zero is 1/${a} = ${frac(1, a)}. Their product is ${a} × ${frac(1, a)} = 1, and the product of zeroes equals k/1 = k, so k = 1. Check: the sum is ${a} + ${frac(1, a)} = ${frac(sNum, a)}. ✓` };
    },
    // why: cubic graph cuts thrice
    (r) => {
      const a = ri(r, -4, 0), b = a + ri(r, 2, 4), c = b + ri(r, 2, 4);
      return { topicId: "ch02-zeros-meaning", answer: `${a}, ${b}, ${c}`,
        textHi: `त्रिघात बहुपद p(x) = (x − (${a}))(x − (${b}))(x − (${c})) का ग्राफ़ x-अक्ष को कितनी बार और किन बिंदुओं पर काटेगा? शून्यक लिखिए और बताइए कि त्रिघात बहुपद के शून्यक ज़्यादा से ज़्यादा कितने हो सकते हैं, क्यों?`,
        textEn: `How many times, and at which points, will the graph of the cubic polynomial p(x) = (x − (${a}))(x − (${b}))(x − (${c})) cut the x-axis? Write the zeroes and state the maximum possible number of zeroes of a cubic polynomial, with a reason.`,
        solutionHi: `p(x) = 0 तब होगा जब कोई एक गुणनखंड शून्य हो: x = ${a}, ${b} या ${c}। ग्राफ़ x-अक्ष को इन तीन बिंदुओं पर काटेगा। त्रिघात बहुपद के शून्यक ज़्यादा से ज़्यादा 3 होते हैं, क्योंकि घात 3 है और हर शून्यक एक रैखिक गुणनखंड देता है।`,
        solutionEn: `p(x) = 0 exactly when one factor is zero: x = ${a}, ${b} or ${c}. The graph cuts the x-axis at these three points. A cubic polynomial has at most 3 zeroes, because its degree is 3 and each zero gives one linear factor.` };
    },
  ],

  // ================= ch03 Pair of Linear Equations =================
  ch03: [
    // reverse: solution given -> find k
    (r) => {
      const x = ri(r, 2, 9), y = ri(r, 1, 8), a = ri(r, 2, 5);
      const c1 = a * x + y, k = x - y;
      return { topicId: "ch03-subst", answer: `k = ${k}`,
        textHi: `समीकरण युग्म ${a}x + y = ${c1} और x − y = k का हल x = ${x}, y = ${y} है। k का मान निकालिए और प्रतिस्थापन विधि से जाँचकर दिखाइए कि यही हल सच में दोनों समीकरणों को संतुष्ट करता है।`,
        textEn: `The pair of equations ${a}x + y = ${c1} and x − y = k has the solution x = ${x}, y = ${y}. Find the value of k, and verify by the substitution method that this solution really satisfies both equations.`,
        solutionHi: `हल दूसरे समीकरण को भी संतुष्ट करेगा: k = x − y = ${x} − ${y} = ${k}। जाँच: पहले में ${a}×${x} + ${y} = ${c1} ✓, दूसरे में ${x} − ${y} = ${k} ✓।`,
        solutionEn: `The solution must satisfy the second equation too: k = x − y = ${x} − ${y} = ${k}. Check: in the first, ${a}×${x} + ${y} = ${c1}; in the second, ${x} − ${y} = ${k}. ✓` };
    },
    // find-the-mistake: elimination sign error
    (r) => {
      const x = ri(r, 3, 10), y = ri(r, 2, 9);
      const s = x + y, d = x - y;
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch03-elim", answer: `x = ${x}, y = ${y}`,
        textHi: `x + y = ${s} और x − y = ${d} को हल करते समय ${nHi} ने दोनों समीकरण घटाकर 2x = ${s - d} लिखा और x = ${frac(s - d, 2)} पाया। उसकी गलती कहाँ है? विलोपन विधि से सही हल निकालिए।`,
        textEn: `While solving x + y = ${s} and x − y = ${d}, ${nEn} subtracted the two equations, wrote 2x = ${s - d}, and got x = ${frac(s - d, 2)}. Where is the mistake? Find the correct solution by the elimination method.`,
        solutionHi: `घटाने पर (x + y) − (x − y) = 2y होता है, 2x नहीं — ${nHi} ने y को विलोपित समझ लिया जबकि x विलोपित हुआ। जोड़ने पर 2x = ${s + d}, x = ${x}; फिर y = ${s} − ${x} = ${y}।`,
        solutionEn: `On subtracting, (x + y) − (x − y) = 2y, not 2x — ${nEn} thought y was eliminated when actually x was. Adding instead gives 2x = ${s + d}, so x = ${x}; then y = ${s} − ${x} = ${y}.` };
    },
    // pattern: parallel lines, condition on k
    (r) => {
      const a = ri(r, 2, 6), b = ri(r, 2, 7), m = ri(r, 2, 4);
      const c1 = ri(r, 3, 11), c2 = m * c1 + ri(r, 1, 5);
      return { topicId: "ch03-graph", answer: `k = ${m * a}`,
        textHi: `रेखाएँ ${a}x + ${b}y = ${c1} और kx + ${m * b}y = ${c2} समांतर हैं (कोई हल नहीं)। k का मान निकालिए और अनुपातों की भाषा में कारण लिखिए कि समांतर होने पर गुणांकों में क्या संबंध होता है।`,
        textEn: `The lines ${a}x + ${b}y = ${c1} and kx + ${m * b}y = ${c2} are parallel (no solution). Find the value of k and explain, in the language of ratios, what relation the coefficients satisfy for parallel lines.`,
        solutionHi: `समांतर रेखाओं के लिए x और y के गुणांकों का अनुपात बराबर होता है, पर अचर पद का अनुपात अलग: ${a}/k = ${b}/${m * b} = 1/${m}। इसलिए k = ${m} × ${a} = ${m * a}। अचर पद ${c1}/${c2} इस अनुपात से अलग है, इसलिए रेखाएँ संपाती नहीं, समांतर हैं।`,
        solutionEn: `For parallel lines the ratios of the coefficients of x and y are equal, but the ratio of the constant terms is different: ${a}/k = ${b}/${m * b} = 1/${m}. Hence k = ${m} × ${a} = ${m * a}. The constant ratio ${c1}/${c2} differs from this, so the lines are parallel, not coincident.` };
    },
    // real-life: boat and stream
    (r) => {
      const boat = ri(r, 8, 16), stream = ri(r, 2, 5);
      const down = boat + stream, up = boat - stream;
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch03-word", answer: `नाव ${boat} किमी/घंटा, धारा ${stream} किमी/घंटा`,
        textHi: `${nHi} की नाव धारा की दिशा में ${down} किमी/घंटा और धारा के विपरीत ${up} किमी/घंटा चलती है। समीकरण युग्म बनाकर शांत जल में नाव की चाल और धारा की चाल निकालिए।`,
        textEn: `${nEn}'s boat travels at ${down} km/h downstream and ${up} km/h upstream. Form a pair of equations and find the speed of the boat in still water and the speed of the stream.`,
        solutionHi: `नाव की चाल x और धारा की चाल y मानिए: x + y = ${down}, x − y = ${up}। जोड़ने पर 2x = ${down + up}, x = ${boat} किमी/घंटा; घटाने पर 2y = ${down - up}, y = ${stream} किमी/घंटा।`,
        solutionEn: `Let the boat's speed be x and the stream's speed be y: x + y = ${down} and x − y = ${up}. Adding gives 2x = ${down + up}, so x = ${boat} km/h; subtracting gives 2y = ${down - up}, so y = ${stream} km/h.` };
    },
    // why/graph: intersection point meaning
    (r) => {
      const x = ri(r, 1, 7), y = ri(r, 2, 9);
      const c1 = x + y, c2 = 2 * x - y;
      return { topicId: "ch03-graph", answer: `(${x}, ${y})`,
        textHi: `रेखाएँ x + y = ${c1} और 2x − y = ${c2} ग्राफ़ पर एक-दूसरे को काटती हैं। प्रतिच्छेद बिंदु निकालिए और समझाइए कि वही बिंदु समीकरण युग्म का हल क्यों कहलाता है — दोनों समीकरणों में रखकर जाँच भी कीजिए।`,
        textEn: `The lines x + y = ${c1} and 2x − y = ${c2} intersect each other on the graph. Find the point of intersection and explain why that point is called the solution of the pair of equations — verify it by substituting into both equations.`,
        solutionHi: `जोड़ने पर 3x = ${c1 + c2}, x = ${x}; तब y = ${c1} − ${x} = ${y}। प्रतिच्छेद बिंदु (${x}, ${y}) दोनों रेखाओं पर है, इसलिए दोनों समीकरणों को संतुष्ट करता है: ${x} + ${y} = ${c1} ✓ और 2×${x} − ${y} = ${c2} ✓। यही हल होने का अर्थ है।`,
        solutionEn: `Adding gives 3x = ${c1 + c2}, so x = ${x}; then y = ${c1} − ${x} = ${y}. The intersection point (${x}, ${y}) lies on both lines, so it satisfies both equations: ${x} + ${y} = ${c1} and 2×${x} − ${y} = ${c2}. That is exactly what being the solution means.` };
    },
    // concept-mixing: ages now and after years
    (r) => {
      const child = ri(r, 6, 14), parent = child + ri(r, 22, 30), t = ri(r, 5, 10);
      const s = parent + child, diff = parent - child;
      return { topicId: "ch03-word", answer: `पिता ${parent} वर्ष, बच्चा ${child} वर्ष`,
        textHi: `पिता और बच्चे की वर्तमान आयु का योग ${s} वर्ष है। ${t} वर्ष बाद पिता की आयु बच्चे की आयु से ${diff} वर्ष अधिक होगी — यह बात सुनकर एक विद्यार्थी हैरान है कि अंतर वही क्यों रहा। समीकरण बनाकर दोनों की वर्तमान आयु निकालिए और अंतर न बदलने का कारण भी लिखिए।`,
        textEn: `The sum of the present ages of a father and his child is ${s} years. After ${t} years the father will be ${diff} years older than the child — a student is surprised that the difference stayed the same. Form equations to find their present ages, and also explain why the difference does not change.`,
        solutionHi: `पिता x, बच्चा y: x + y = ${s} और (x + ${t}) − (y + ${t}) = ${diff}, यानी x − y = ${diff}। हल: x = ${parent}, y = ${child}। अंतर इसलिए नहीं बदलता क्योंकि दोनों की आयु में बराबर ${t} वर्ष जुड़ते हैं, जो घटाने पर कट जाते हैं।`,
        solutionEn: `Let the father be x and the child y: x + y = ${s} and (x + ${t}) − (y + ${t}) = ${diff}, that is x − y = ${diff}. Solving, x = ${parent} and y = ${child}. The difference does not change because the same ${t} years are added to both ages and cancel on subtraction.` };
    },
    // reverse: coins total + value
    (r) => {
      const n5 = ri(r, 4, 12), n2 = ri(r, 5, 15);
      const total = n5 + n2, value = 5 * n5 + 2 * n2;
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch03-word", answer: `₹5 के ${n5}, ₹2 के ${n2}`,
        textHi: `${nHi} के पास ₹5 और ₹2 के कुल ${total} सिक्के हैं, जिनका कुल मूल्य ₹${value} है। समीकरण युग्म बनाकर बताइए कि हर प्रकार के कितने सिक्के हैं। सिर्फ़ कुल सिक्कों से उत्तर क्यों नहीं निकलता, यह भी एक पंक्ति में लिखिए।`,
        textEn: `${nEn} has a total of ${total} coins of ₹5 and ₹2, with a total value of ₹${value}. Form a pair of equations and find how many coins of each type there are. Also write in one line why the total number of coins alone cannot give the answer.`,
        solutionHi: `₹5 के x, ₹2 के y: x + y = ${total}, 5x + 2y = ${value}। पहले को 2 से गुणा करके घटाने पर 3x = ${value - 2 * total}, x = ${n5}; तब y = ${n2}। एक समीकरण से दो अज्ञात नहीं निकलते, इसलिए मूल्य वाली दूसरी जानकारी ज़रूरी है।`,
        solutionEn: `Let there be x coins of ₹5 and y coins of ₹2: x + y = ${total} and 5x + 2y = ${value}. Multiplying the first by 2 and subtracting gives 3x = ${value - 2 * total}, so x = ${n5} and then y = ${n2}. One equation cannot determine two unknowns, so the second piece of information about the value is essential.` };
    },
    // find-the-mistake: substitution into same equation
    (r) => {
      const x = ri(r, 2, 8), y = ri(r, 3, 10);
      const c1 = x + y, c2 = 3 * x + y;
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch03-subst", answer: `x = ${x}, y = ${y}`,
        textHi: `x + y = ${c1} से y = ${c1} − x निकालकर ${nHi} ने यही मान फिर x + y = ${c1} में रख दिया और ${c1} = ${c1} पाकर बोला — "अनंत हल हैं।" उसकी गलती समझाइए और सही प्रतिस्थापन से युग्म x + y = ${c1}, 3x + y = ${c2} का हल निकालिए।`,
        textEn: `From x + y = ${c1}, ${nEn} wrote y = ${c1} − x and substituted it back into x + y = ${c1} itself, got ${c1} = ${c1}, and declared: "There are infinitely many solutions." Explain the mistake and solve the pair x + y = ${c1}, 3x + y = ${c2} by correct substitution.`,
        solutionHi: `मान उसी समीकरण में रखने से सर्वसमिका ${c1} = ${c1} ही मिलेगी — नई जानकारी नहीं मिलती। मान दूसरे समीकरण में रखना था: 3x + (${c1} − x) = ${c2} ⇒ 2x = ${c2 - c1} ⇒ x = ${x}, y = ${c1} − ${x} = ${y}। हल एक ही है।`,
        solutionEn: `Substituting back into the same equation only gives the identity ${c1} = ${c1} — no new information. The value had to go into the other equation: 3x + (${c1} − x) = ${c2}, so 2x = ${c2 - c1}, x = ${x} and y = ${c1} − ${x} = ${y}. The solution is unique.` };
    },
    // pattern: coincident lines, find k and m
    (r) => {
      const m = ri(r, 2, 5), a = ri(r, 2, 6), b = ri(r, 3, 8), c = ri(r, 4, 12);
      return { topicId: "ch03-graph", answer: `k = ${m * a}, m = ${m * c}`,
        textHi: `समीकरण युग्म ${a}x + ${b}y = ${c} और kx + ${m * b}y = m के अनंत हल हैं। k और m के मान निकालिए और बताइए कि अनंत हल का ग्राफ़ में क्या अर्थ होता है।`,
        textEn: `The pair of equations ${a}x + ${b}y = ${c} and kx + ${m * b}y = m has infinitely many solutions. Find the values of k and m, and state what infinitely many solutions mean for the graph.`,
        solutionHi: `अनंत हल के लिए तीनों अनुपात बराबर होते हैं: ${a}/k = ${b}/${m * b} = ${c}/m = 1/${m}। इसलिए k = ${m * a} और m = ${m * c}। ग्राफ़ में दोनों रेखाएँ एक ही रेखा (संपाती) होती हैं, इसलिए रेखा का हर बिंदु हल है।`,
        solutionEn: `For infinitely many solutions all three ratios are equal: ${a}/k = ${b}/${m * b} = ${c}/m = 1/${m}. Hence k = ${m * a} and m = ${m * c}. On the graph the two lines are the same line (coincident), so every point of the line is a solution.` };
    },
    // real-life: taxi fixed charge + per km
    (r) => {
      const fixed = pick(r, [30, 40, 50, 60]), per = ri(r, 10, 18);
      const d1 = ri(r, 5, 10), d2 = d1 + ri(r, 6, 12);
      const f1 = fixed + per * d1, f2 = fixed + per * d2;
      return { topicId: "ch03-word", answer: `निश्चित ₹${fixed}, ₹${per}/किमी`,
        textHi: `एक टैक्सी का किराया निश्चित शुल्क और प्रति किमी शुल्क मिलकर बनता है। ${d1} किमी की यात्रा पर ₹${f1} और ${d2} किमी की यात्रा पर ₹${f2} लगे। समीकरण बनाकर निश्चित शुल्क और प्रति किमी शुल्क निकालिए।`,
        textEn: `A taxi fare consists of a fixed charge plus a charge per kilometre. A journey of ${d1} km cost ₹${f1} and a journey of ${d2} km cost ₹${f2}. Form equations and find the fixed charge and the charge per kilometre.`,
        solutionHi: `निश्चित शुल्क x, प्रति किमी y: x + ${d1}y = ${f1}, x + ${d2}y = ${f2}। घटाने पर ${d2 - d1}y = ${f2 - f1}, y = ₹${per}। तब x = ${f1} − ${d1}×${per} = ₹${fixed}।`,
        solutionEn: `Let the fixed charge be x and the per-kilometre charge be y: x + ${d1}y = ${f1} and x + ${d2}y = ${f2}. Subtracting gives ${d2 - d1}y = ${f2 - f1}, so y = ₹${per}. Then x = ${f1} − ${d1}×${per} = ₹${fixed}.` };
    },
    // concept-mixing: two mobile plans equal cost (graph + word)
    (r) => {
      const x = pick(r, [100, 150, 200, 250]);
      const f1 = pick(r, [99, 149, 199]), p1 = ri(r, 2, 4);
      const p2 = p1 + ri(r, 1, 3), f2 = f1 - (p2 - p1) * x;
      const cost = f1 + p1 * x;
      return { topicId: "ch03-word", answer: `${x} मिनट, ₹${cost}`,
        textHi: `मोबाइल प्लान A में ₹${f1} निश्चित और ₹${p1} प्रति मिनट है; प्लान B में ₹${f2} निश्चित और ₹${p2} प्रति मिनट है। कितने मिनट की बात पर दोनों प्लान का खर्च बराबर होगा और वह खर्च कितना होगा? यह भी बताइए कि उससे ज़्यादा बात करने पर कौन-सा प्लान सस्ता पड़ेगा, क्यों?`,
        textEn: `Mobile plan A charges ₹${f1} fixed plus ₹${p1} per minute; plan B charges ₹${f2} fixed plus ₹${p2} per minute. For how many minutes of talk will the cost of the two plans be equal, and what will that cost be? Also state which plan is cheaper for talk longer than that, and why.`,
        solutionHi: `${f1} + ${p1}x = ${f2} + ${p2}x ⇒ ${f1 - f2} = ${p2 - p1}x ⇒ x = ${x} मिनट। खर्च = ${f1} + ${p1}×${x} = ₹${cost}। ${x} मिनट से ज़्यादा पर प्लान A सस्ता है, क्योंकि उसका प्रति-मिनट शुल्क कम है — निश्चित शुल्क का अंतर धीरे-धीरे भर जाता है।`,
        solutionEn: `${f1} + ${p1}x = ${f2} + ${p2}x gives ${f1 - f2} = ${p2 - p1}x, so x = ${x} minutes. The cost is ${f1} + ${p1}×${x} = ₹${cost}. Beyond ${x} minutes plan A is cheaper, because its per-minute charge is lower — the fixed-charge gap is gradually recovered.` };
    },
    // why: no solution leads to 0 = c contradiction
    (r) => {
      const a = ri(r, 2, 6), b = ri(r, 2, 7), c1 = ri(r, 3, 10), gap = ri(r, 2, 9);
      const c2 = 2 * c1 + gap;
      return { topicId: "ch03-elim", answer: "कोई हल नहीं",
        textHi: `दिखाइए कि समीकरण युग्म ${a}x + ${b}y = ${c1} और ${2 * a}x + ${2 * b}y = ${c2} का कोई हल नहीं है। विलोपन की कोशिश में 0 = ${gap} जैसी असंभव बात कैसे आती है, यह लिखकर समझाइए।`,
        textEn: `Show that the pair of equations ${a}x + ${b}y = ${c1} and ${2 * a}x + ${2 * b}y = ${c2} has no solution. Explain, by carrying out the elimination, how an impossible statement like 0 = ${gap} arises.`,
        solutionHi: `पहले समीकरण को 2 से गुणा करने पर ${2 * a}x + ${2 * b}y = ${2 * c1} मिलता है, लेकिन दूसरा समीकरण कहता है कि वही बायाँ पक्ष ${c2} है। घटाने पर 0 = ${gap} आता है, जो असंभव है। इसलिए कोई (x, y) दोनों को एक साथ संतुष्ट नहीं कर सकता — रेखाएँ समांतर हैं।`,
        solutionEn: `Multiplying the first equation by 2 gives ${2 * a}x + ${2 * b}y = ${2 * c1}, but the second equation says the same left-hand side equals ${c2}. Subtracting gives 0 = ${gap}, which is impossible. So no (x, y) can satisfy both at once — the lines are parallel.` };
    },
  ],

  // ================= ch04 Quadratic Equations =================
  ch04: [
    // reverse: roots -> equation + discriminant
    (r) => {
      const a = ri(r, -7, 2), b = a + ri(r, 3, 10);
      const s = a + b, p = a * b, disc = (a - b) * (a - b);
      return { topicId: "ch04-factor", answer: `x² ${sgn(-s)}x ${sgn(p)} = 0, D = ${disc}`,
        textHi: `किसी द्विघात समीकरण के मूल ${a} और ${b} हैं और x² का गुणांक 1 है। समीकरण बनाइए, उसका विविक्तकर निकालिए, और बताइए कि विविक्तकर का ${disc} आना मूलों के बारे में क्या बताता है।`,
        textEn: `The roots of a quadratic equation are ${a} and ${b}, and the coefficient of x² is 1. Form the equation, find its discriminant, and state what the discriminant being ${disc} tells us about the roots.`,
        solutionHi: `समीकरण (x − (${a}))(x − (${b})) = 0, अर्थात x² ${sgn(-s)}x ${sgn(p)} = 0। D = (${-s})² − 4(${p}) = ${disc}। D धनात्मक पूर्ण वर्ग है, इसलिए मूल वास्तविक, भिन्न और परिमेय हैं — जैसा दिया था।`,
        solutionEn: `The equation is (x − (${a}))(x − (${b})) = 0, that is x² ${sgn(-s)}x ${sgn(p)} = 0. D = (${-s})² − 4(${p}) = ${disc}. D is a positive perfect square, so the roots are real, distinct and rational — as given.` };
    },
    // find-the-mistake: quadratic formula sign of b
    (r) => {
      const a = ri(r, 2, 7), b = a + ri(r, 2, 8);
      const s = a + b, p = a * b;
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch04-formula", answer: `${a}, ${b}`,
        textHi: `x² − ${s}x + ${p} = 0 को द्विघाती सूत्र से हल करते समय ${nHi} ने x = (−${s} ± √D)/2 लिखकर ऋणात्मक मूल पाए। उसकी गलती कहाँ है? सही सूत्र लगाकर मूल निकालिए।`,
        textEn: `While solving x² − ${s}x + ${p} = 0 by the quadratic formula, ${nEn} wrote x = (−${s} ± √D)/2 and got negative roots. Where is the mistake? Apply the formula correctly and find the roots.`,
        solutionHi: `सूत्र में −b आता है; यहाँ b = −${s} है, इसलिए −b = +${s} होगा, −${s} नहीं। D = ${s * s} − ${4 * p} = ${(a - b) * (a - b)}, √D = ${b - a}। x = (${s} ± ${b - a})/2, मूल ${a} और ${b}।`,
        solutionEn: `The formula contains −b; here b = −${s}, so −b = +${s}, not −${s}. D = ${s * s} − ${4 * p} = ${(a - b) * (a - b)}, so √D = ${b - a}. Then x = (${s} ± ${b - a})/2, giving roots ${a} and ${b}.` };
    },
    // pattern: roots n, n+1 -> discriminant always 1
    (r) => {
      const n = ri(r, 3, 12);
      const s = 2 * n + 1, p = n * (n + 1);
      return { topicId: "ch04-discriminant", answer: "D = 1, मूल क्रमागत पूर्णांक",
        textHi: `समीकरण x² − ${s}x + ${p} = 0 के मूल गुणनखंड से निकालिए। फिर पैटर्न देखिए — x² − 3x + 2, x² − 5x + 6, x² − 7x + 12 सभी का विविक्तकर 1 आता है। कारण लिखिए कि क्रमागत पूर्णांक मूलों वाले हर ऐसे समीकरण का D = 1 क्यों होगा।`,
        textEn: `Find the roots of x² − ${s}x + ${p} = 0 by factorisation. Then observe the pattern: x² − 3x + 2, x² − 5x + 6 and x² − 7x + 12 all have discriminant 1. Explain why every such equation with consecutive integer roots has D = 1.`,
        solutionHi: `x² − ${s}x + ${p} = (x − ${n})(x − ${n + 1}), मूल ${n} और ${n + 1}। सामान्यतः मूल m, m+1 हों तो D = (योग)² − 4(गुणनफल) = (2m+1)² − 4m(m+1) = 1। मूलों का अंतर 1 है, और D = (मूलों का अंतर)² होता है।`,
        solutionEn: `x² − ${s}x + ${p} = (x − ${n})(x − ${n + 1}), so the roots are ${n} and ${n + 1}. In general, for roots m and m+1, D = (sum)² − 4(product) = (2m+1)² − 4m(m+1) = 1. The roots differ by 1, and D equals the square of the difference of the roots.` };
    },
    // real-life: rectangle perimeter + area
    (r) => {
      const l = ri(r, 8, 16), w = ri(r, 4, 7);
      const per = 2 * (l + w), area = l * w, s = l + w;
      return { topicId: "ch04-word", answer: `${l} मी × ${w} मी`,
        textHi: `एक आयताकार बगीचे का परिमाप ${per} मीटर और क्षेत्रफल ${area} वर्ग मीटर है। द्विघात समीकरण बनाकर बगीचे की लंबाई और चौड़ाई निकालिए। समीकरण के दोनों मूलों का यहाँ क्या अर्थ है?`,
        textEn: `A rectangular garden has perimeter ${per} metres and area ${area} square metres. Form a quadratic equation and find the length and width of the garden. What do the two roots of the equation mean here?`,
        solutionHi: `लंबाई + चौड़ाई = ${per}/2 = ${s}। एक भुजा x हो तो दूसरी ${s} − x, और x(${s} − x) = ${area} ⇒ x² − ${s}x + ${area} = 0 ⇒ (x − ${l})(x − ${w}) = 0। मूल ${l} और ${w} ही लंबाई व चौड़ाई हैं — दोनों मूल काम के हैं, बस नाम बदल जाता है।`,
        solutionEn: `Length + width = ${per}/2 = ${s}. If one side is x, the other is ${s} − x, and x(${s} − x) = ${area} gives x² − ${s}x + ${area} = 0, that is (x − ${l})(x − ${w}) = 0. The roots ${l} and ${w} are exactly the length and width — both roots are useful; only the names swap.` };
    },
    // why: discriminant perfect square -> rational roots; find k
    (r) => {
      const b = pick(r, [6, 8, 10, 12]);
      const half = b / 2, t = ri(r, 1, half - 1);
      const k = half * half - t * t;
      return { topicId: "ch04-discriminant", answer: `k = ${k}, मूल ${half - t} व ${half + t}`,
        textHi: `समीकरण x² − ${b}x + k = 0 के मूल ${half - t} और ${half + t} हैं। पहले विविक्तकर के रास्ते से k निकालिए, फिर बताइए कि D का पूर्ण वर्ग होना मूलों के परिमेय होने से क्यों जुड़ा है।`,
        textEn: `The roots of x² − ${b}x + k = 0 are ${half - t} and ${half + t}. First find k through the discriminant route, and then explain why D being a perfect square is connected with the roots being rational.`,
        solutionHi: `मूलों का अंतर ${2 * t} है, इसलिए D = (${2 * t})² = ${4 * t * t}। पर D = ${b * b} − 4k भी है, इसलिए 4k = ${b * b - 4 * t * t}, k = ${k}। सूत्र में √D आता है; D पूर्ण वर्ग हो तो √D पूर्णांक/परिमेय होता है, इसलिए मूल भी परिमेय बनते हैं।`,
        solutionEn: `The difference of the roots is ${2 * t}, so D = (${2 * t})² = ${4 * t * t}. But also D = ${b * b} − 4k, so 4k = ${b * b - 4 * t * t} and k = ${k}. The formula contains √D; if D is a perfect square then √D is an integer/rational, so the roots come out rational.` };
    },
    // concept-mixing: roots in AP / three consecutive terms
    (r) => {
      const m = ri(r, 4, 12), d = ri(r, 2, 5);
      const a = m - d, b = m + d, s = a + b, p = a * b;
      return { topicId: "ch04-factor", answer: `${a}, ${b}`,
        textHi: `किसी द्विघात समीकरण के मूल समांतर श्रेढ़ी के दो पद हैं जिनके बीच का पद ${m} है और सार्व अंतर ${d} है। समीकरण बनाकर मूल निकालिए और दिखाइए कि मूलों का औसत बीच वाले पद के बराबर क्यों आया।`,
        textEn: `The roots of a quadratic equation are two terms of an arithmetic progression whose middle term is ${m} and whose common difference is ${d}. Form the equation, find the roots, and show why the average of the roots came out equal to the middle term.`,
        solutionHi: `मूल ${m} − ${d} = ${a} और ${m} + ${d} = ${b} हैं। योग ${s}, गुणनफल ${p}, समीकरण x² − ${s}x + ${p} = 0। औसत = योग/2 = ${s}/2 = ${m}, क्योंकि −${d} और +${d} कट जाते हैं — यही AP के बीच वाले पद की पहचान है।`,
        solutionEn: `The roots are ${m} − ${d} = ${a} and ${m} + ${d} = ${b}. Their sum is ${s} and product is ${p}, so the equation is x² − ${s}x + ${p} = 0. The average is sum/2 = ${s}/2 = ${m}, because −${d} and +${d} cancel — that is the hallmark of the middle term of an AP.` };
    },
    // reverse: equal roots -> k
    (r) => {
      const k = ri(r, 3, 11);
      return { topicId: "ch04-discriminant", answer: `k = ${k} या k = ${-k}`,
        textHi: `समीकरण x² − 2kx + ${k * k} = 0 के मूल बराबर हैं। k के सभी संभव मान निकालिए। एक विद्यार्थी सिर्फ़ k = ${k} लिखकर रुक गया — दूसरा मान क्यों छूटा, समझाइए।`,
        textEn: `The equation x² − 2kx + ${k * k} = 0 has equal roots. Find all possible values of k. A student wrote only k = ${k} and stopped — explain why the other value was missed.`,
        solutionHi: `बराबर मूलों के लिए D = 0: (−2k)² − 4×${k * k} = 0 ⇒ 4k² = ${4 * k * k} ⇒ k² = ${k * k} ⇒ k = ${k} या k = ${-k}। विद्यार्थी ने वर्गमूल लेते समय ± भुला दिया; k² = ${k * k} के दो हल होते हैं।`,
        solutionEn: `For equal roots D = 0: (−2k)² − 4×${k * k} = 0, so 4k² = ${4 * k * k}, k² = ${k * k}, and k = ${k} or k = ${-k}. The student forgot the ± while taking the square root; k² = ${k * k} has two solutions.` };
    },
    // find-the-mistake: factor signs
    (r) => {
      const a = ri(r, 2, 8), b = a + ri(r, 1, 6);
      const s = a + b, p = a * b;
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch04-factor", answer: `${-a}, ${-b}`,
        textHi: `x² + ${s}x + ${p} = 0 को ${nHi} ने (x + ${a})(x + ${b}) = 0 लिखकर मूल ${a} और ${b} बताए। गुणनखंड सही हैं, फिर मूल कहाँ गलत हुए? सही मूल निकालिए और जाँच के लिए एक मूल समीकरण में रखकर दिखाइए।`,
        textEn: `${nEn} factorised x² + ${s}x + ${p} = 0 as (x + ${a})(x + ${b}) = 0 and gave the roots as ${a} and ${b}. The factorisation is correct, so where did the roots go wrong? Find the correct roots and verify one root by substituting it into the equation.`,
        solutionHi: `(x + ${a})(x + ${b}) = 0 का अर्थ है x + ${a} = 0 या x + ${b} = 0, इसलिए x = ${-a} या x = ${-b}। ${nHi} ने चिह्न बदलना भुला दिया। जाँच: (${-a})² + ${s}×(${-a}) + ${p} = ${a * a} − ${s * a} + ${p} = 0 ✓।`,
        solutionEn: `(x + ${a})(x + ${b}) = 0 means x + ${a} = 0 or x + ${b} = 0, so x = ${-a} or x = ${-b}. ${nEn} forgot to change the sign. Check: (${-a})² + ${s}×(${-a}) + ${p} = ${a * a} − ${s * a} + ${p} = 0. ✓` };
    },
    // pattern: x + 1/x type
    (r) => {
      const a = pick(r, [2, 3, 4, 5, 6]);
      const sNum = a * a + 1;
      return { topicId: "ch04-formula", answer: `${a}, ${frac(1, a)}`,
        textHi: `एक संख्या और उसके व्युत्क्रम का योग ${frac(sNum, a)} है। द्विघात समीकरण बनाकर संख्या निकालिए। उत्तर में दो मान क्यों आए, और दोनों का आपस में क्या संबंध है?`,
        textEn: `The sum of a number and its reciprocal is ${frac(sNum, a)}. Form a quadratic equation and find the number. Why did two values appear in the answer, and what is the relation between them?`,
        solutionHi: `संख्या x हो तो x + 1/x = ${frac(sNum, a)} ⇒ ${a}x² − ${sNum}x + ${a} = 0 ⇒ (${a}x − 1)(x − ${a}) = 0। x = ${a} या x = ${frac(1, a)}। दोनों एक-दूसरे के व्युत्क्रम हैं — संख्या और व्युत्क्रम की भूमिका बदलने से वही योग बनता है, इसलिए दो उत्तर स्वाभाविक हैं।`,
        solutionEn: `If the number is x, then x + 1/x = ${frac(sNum, a)}, giving ${a}x² − ${sNum}x + ${a} = 0, that is (${a}x − 1)(x − ${a}) = 0. So x = ${a} or x = ${frac(1, a)}. The two values are reciprocals of each other — swapping the number with its reciprocal gives the same sum, so two answers are natural.` };
    },
    // real-life: speed increase saves time (constructed integer)
    (r) => {
      const v = pick(r, [30, 40, 50, 60]);
      const inc = pick(r, [10, 20]);
      const dist = v * (v + inc) / 10; // times: dist/v - dist/(v+inc) = inc/10 hours... verify below
      const t1 = dist / v, t2 = dist / (v + inc);
      const savedMin = Math.round((t1 - t2) * 60);
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch04-word", answer: `${v} किमी/घंटा`,
        textHi: `${nHi} को ${dist} किमी जाना है। यदि वह अपनी सामान्य चाल से ${inc} किमी/घंटा तेज़ चले, तो ${savedMin} मिनट कम लगते हैं। द्विघात समीकरण बनाकर उसकी सामान्य चाल निकालिए। समीकरण का ऋणात्मक मूल क्यों छोड़ना पड़ेगा, यह भी लिखिए।`,
        textEn: `${nEn} has to travel ${dist} km. If he travels ${inc} km/h faster than his usual speed, he takes ${savedMin} minutes less. Form a quadratic equation and find his usual speed. Also write why the negative root of the equation must be rejected.`,
        solutionHi: `सामान्य चाल x हो तो ${dist}/x − ${dist}/(x + ${inc}) = ${savedMin}/60। हल करने पर x² + ${inc}x − ${dist * inc * 60 / savedMin} = 0, जिसके मूल ${v} और ${-(v + inc)} हैं। चाल ऋणात्मक नहीं हो सकती, इसलिए सामान्य चाल ${v} किमी/घंटा है।`,
        solutionEn: `If the usual speed is x, then ${dist}/x − ${dist}/(x + ${inc}) = ${savedMin}/60. Solving gives x² + ${inc}x − ${dist * inc * 60 / savedMin} = 0, whose roots are ${v} and ${-(v + inc)}. Speed cannot be negative, so the usual speed is ${v} km/h.` };
    },
    // concept-mixing: discriminant + inequality for k
    (r) => {
      const b = pick(r, [4, 6, 8, 10]);
      const lim = (b * b) / 4;
      return { topicId: "ch04-discriminant", answer: `k < ${lim}`,
        textHi: `समीकरण x² + ${b}x + k = 0 के मूल वास्तविक और भिन्न हों, इसके लिए k पर क्या शर्त होगी? विविक्तकर से शर्त निकालिए और बताइए कि k = ${lim} पर मूलों की प्रकृति क्या हो जाएगी।`,
        textEn: `What condition must k satisfy for the equation x² + ${b}x + k = 0 to have real and distinct roots? Derive the condition from the discriminant, and state the nature of the roots when k = ${lim}.`,
        solutionHi: `वास्तविक भिन्न मूलों के लिए D > 0: ${b * b} − 4k > 0 ⇒ k < ${lim}। k = ${lim} पर D = 0 हो जाता है, इसलिए मूल बराबर (दोनों ${-b / 2}) हो जाते हैं; k इससे बड़ा हो तो मूल वास्तविक ही नहीं रहते।`,
        solutionEn: `For real distinct roots we need D > 0: ${b * b} − 4k > 0, so k < ${lim}. When k = ${lim}, D = 0 and the roots become equal (both ${-b / 2}); for larger k the roots are not real at all.` };
    },
    // why: root rejection in length problem
    (r) => {
      const w = ri(r, 4, 10), extra = ri(r, 2, 6);
      const l = w + extra, area = l * w;
      return { topicId: "ch04-word", answer: `चौड़ाई ${w} मी, लंबाई ${l} मी`,
        textHi: `एक आयत की लंबाई चौड़ाई से ${extra} मीटर अधिक है और क्षेत्रफल ${area} वर्ग मीटर है। द्विघात समीकरण बनाकर चौड़ाई व लंबाई निकालिए। समीकरण से एक ऋणात्मक मूल भी आएगा — उसे छोड़ने का कारण अपने शब्दों में लिखिए।`,
        textEn: `The length of a rectangle is ${extra} metres more than its width, and its area is ${area} square metres. Form a quadratic equation and find the width and length. The equation will also give a negative root — write in your own words why it is rejected.`,
        solutionHi: `चौड़ाई x हो तो x(x + ${extra}) = ${area} ⇒ x² + ${extra}x − ${area} = 0 ⇒ (x − ${w})(x + ${l}) = 0। x = ${w} या x = ${-l}। चौड़ाई लंबाई की माप है, ऋणात्मक नहीं हो सकती, इसलिए चौड़ाई ${w} मीटर और लंबाई ${l} मीटर है।`,
        solutionEn: `If the width is x, then x(x + ${extra}) = ${area}, so x² + ${extra}x − ${area} = 0, that is (x − ${w})(x + ${l}) = 0. Hence x = ${w} or x = ${-l}. Width is a measure of length and cannot be negative, so the width is ${w} metres and the length is ${l} metres.` };
    },
  ],

  // ================= ch05 Arithmetic Progressions =================
  ch05: [
    // reverse: two terms given -> a and d
    (r) => {
      const a = ri(r, 2, 15), d = ri(r, 2, 7);
      const m = ri(r, 4, 7), n = m + ri(r, 4, 8);
      const am = a + (m - 1) * d, an = a + (n - 1) * d;
      return { topicId: "ch05-nth", answer: `a = ${a}, d = ${d}`,
        textHi: `किसी समांतर श्रेढ़ी का ${m}वाँ पद ${am} और ${n}वाँ पद ${an} है। पहला पद और सार्व अंतर निकालिए। हल में पहले यह सोच लिखिए कि दो पदों के अंतर से d कैसे निकलता है।`,
        textEn: `The ${m}th term of an arithmetic progression is ${am} and its ${n}th term is ${an}. Find the first term and the common difference. In your solution, first write the idea of how d comes out from the difference of the two terms.`,
        solutionHi: `${n}वाँ पद ${m}वाँ पद से ${n - m} कदम आगे है, इसलिए अंतर ${an} − ${am} = ${n - m}d ⇒ d = ${d}। फिर a = ${am} − ${m - 1}×${d} = ${a}।`,
        solutionEn: `The ${n}th term is ${n - m} steps beyond the ${m}th term, so the difference ${an} − ${am} = ${n - m}d, giving d = ${d}. Then a = ${am} − ${m - 1}×${d} = ${a}.` };
    },
    // find-the-mistake: sum formula off by one
    (r) => {
      const a = ri(r, 3, 12), d = ri(r, 2, 6), n = ri(r, 8, 15);
      const sum = (n * (2 * a + (n - 1) * d)) / 2;
      const wrong = (n * (2 * a + n * d)) / 2;
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch05-sum", answer: String(sum),
        textHi: `AP ${a}, ${a + d}, ${a + 2 * d}, … के पहले ${n} पदों का योग निकालते समय ${nHi} ने S = ${n}/2 × (2×${a} + ${n}×${d}) = ${wrong} लिखा। सूत्र में कहाँ चूक हुई? सही योग निकालिए।`,
        textEn: `While finding the sum of the first ${n} terms of the AP ${a}, ${a + d}, ${a + 2 * d}, …, ${nEn} wrote S = ${n}/2 × (2×${a} + ${n}×${d}) = ${wrong}. Where is the slip in the formula? Find the correct sum.`,
        solutionHi: `सूत्र में (n − 1)d आता है, nd नहीं, क्योंकि पहले पद से ${n}वाँ पद ${n - 1} कदम दूर है। सही योग = ${n}/2 × (2×${a} + ${n - 1}×${d}) = ${sum}। ${nHi} का उत्तर ${wrong - sum} ज़्यादा आया।`,
        solutionEn: `The formula contains (n − 1)d, not nd, because the ${n}th term is ${n - 1} steps from the first term. The correct sum is ${n}/2 × (2×${a} + ${n - 1}×${d}) = ${sum}. ${nEn}'s answer was ${wrong - sum} too large.` };
    },
    // pattern: sum of first n odd numbers = n^2
    (r) => {
      const n = ri(r, 9, 20);
      return { topicId: "ch05-sum", answer: String(n * n),
        textHi: `पैटर्न देखिए — 1 = 1, 1 + 3 = 4, 1 + 3 + 5 = 9, 1 + 3 + 5 + 7 = 16। इस पैटर्न से पहली ${n} विषम संख्याओं का योग बिना जोड़े बताइए, फिर AP के योग-सूत्र से जाँच करके दिखाइए कि पैटर्न सही है।`,
        textEn: `Observe the pattern: 1 = 1, 1 + 3 = 4, 1 + 3 + 5 = 9, 1 + 3 + 5 + 7 = 16. Using this pattern, state the sum of the first ${n} odd numbers without adding them, and then verify with the AP sum formula that the pattern is correct.`,
        solutionHi: `योग 1², 2², 3², 4² बन रहे हैं, इसलिए पहली ${n} विषम संख्याओं का योग ${n}² = ${n * n} होना चाहिए। जाँच: यह AP है, a = 1, d = 2, S = ${n}/2 × (2 + ${n - 1}×2) = ${n} × ${n} = ${n * n} ✓।`,
        solutionEn: `The sums are forming 1², 2², 3², 4², so the sum of the first ${n} odd numbers should be ${n}² = ${n * n}. Verification: this is an AP with a = 1, d = 2, and S = ${n}/2 × (2 + ${n - 1}×2) = ${n} × ${n} = ${n * n}. ✓` };
    },
    // real-life: seats in rows
    (r) => {
      const a = ri(r, 12, 24), d = ri(r, 2, 5), n = ri(r, 8, 15);
      const last = a + (n - 1) * d, sum = (n * (a + last)) / 2;
      return { topicId: "ch05-word", answer: `${sum} कुर्सियाँ`,
        textHi: `एक हॉल में पहली पंक्ति में ${a} कुर्सियाँ हैं और हर अगली पंक्ति में पिछली से ${d} कुर्सियाँ ज़्यादा हैं। कुल ${n} पंक्तियाँ हैं। हॉल में कुल कितनी कुर्सियाँ हैं? आख़िरी पंक्ति की कुर्सियाँ भी निकालकर दिखाइए।`,
        textEn: `In a hall, the first row has ${a} chairs and each next row has ${d} more chairs than the previous row. There are ${n} rows in all. How many chairs are there in the hall? Also find the number of chairs in the last row.`,
        solutionHi: `यह AP है: a = ${a}, d = ${d}। आख़िरी (${n}वीं) पंक्ति में ${a} + ${n - 1}×${d} = ${last} कुर्सियाँ। कुल = ${n}/2 × (${a} + ${last}) = ${sum} कुर्सियाँ।`,
        solutionEn: `This is an AP with a = ${a} and d = ${d}. The last (${n}th) row has ${a} + ${n - 1}×${d} = ${last} chairs. The total is ${n}/2 × (${a} + ${last}) = ${sum} chairs.` };
    },
    // why: sum = n x middle term (odd n)
    (r) => {
      const a = ri(r, 3, 14), d = ri(r, 2, 6), half = ri(r, 3, 7);
      const n = 2 * half + 1, mid = a + half * d, sum = n * mid;
      return { topicId: "ch05-sum", answer: String(sum),
        textHi: `AP ${a}, ${a + d}, ${a + 2 * d}, … के पहले ${n} पदों का योग निकालिए। एक तरकीब है — पदों की संख्या विषम हो तो योग = पदों की संख्या × बीच वाला पद। तरकीब से उत्तर निकालिए, कारण लिखिए कि यह क्यों काम करती है, और सूत्र से जाँच कीजिए।`,
        textEn: `Find the sum of the first ${n} terms of the AP ${a}, ${a + d}, ${a + 2 * d}, …. There is a trick: when the number of terms is odd, the sum equals the number of terms times the middle term. Use the trick, explain why it works, and verify with the formula.`,
        solutionHi: `बीच वाला (${half + 1}वाँ) पद = ${a} + ${half}×${d} = ${mid}। योग = ${n} × ${mid} = ${sum}। कारण: बीच के पद के दोनों ओर के जोड़े (पहला-आख़िरी, दूसरा-दूसरा आख़िरी…) हर बार 2 × ${mid} बनते हैं। सूत्र से भी S = ${n}/2 × (2×${a} + ${n - 1}×${d}) = ${sum} ✓।`,
        solutionEn: `The middle (${half + 1}th) term is ${a} + ${half}×${d} = ${mid}. The sum is ${n} × ${mid} = ${sum}. Reason: pairs equally placed around the middle term (first–last, second–second-last, …) each add up to 2 × ${mid}. The formula also gives S = ${n}/2 × (2×${a} + ${n - 1}×${d}) = ${sum}. ✓` };
    },
    // concept-mixing: AP sum leads to quadratic, reject negative n
    (r) => {
      const a = ri(r, 2, 9), d = pick(r, [2, 4, 6]), n = ri(r, 8, 16);
      const sum = (n * (2 * a + (n - 1) * d)) / 2;
      return { topicId: "ch05-sum", answer: `n = ${n}`,
        textHi: `AP ${a}, ${a + d}, ${a + 2 * d}, … के कितने पदों का योग ${sum} होगा? समीकरण बनाकर हल कीजिए — द्विघात समीकरण बनेगा, उसके ऋणात्मक मूल को छोड़ने का कारण भी लिखिए।`,
        textEn: `How many terms of the AP ${a}, ${a + d}, ${a + 2 * d}, … must be taken for their sum to be ${sum}? Form an equation and solve it — a quadratic equation will arise; also state why its negative root is rejected.`,
        solutionHi: `Sₙ = n/2 × (2×${a} + (n − 1)×${d}) = ${sum} रखने पर ${d / 2}n² + ${a - d / 2}n − ${sum} = 0 बनता है, जिसके मूल n = ${n} और एक ऋणात्मक मूल हैं। पदों की संख्या ऋणात्मक नहीं हो सकती, इसलिए n = ${n}।`,
        solutionEn: `Setting Sₙ = n/2 × (2×${a} + (n − 1)×${d}) = ${sum} gives ${d / 2}n² + ${a - d / 2}n − ${sum} = 0, whose roots are n = ${n} and a negative root. The number of terms cannot be negative, so n = ${n}.` };
    },
    // reverse: first + last + sum -> number of terms
    (r) => {
      const a = ri(r, 4, 16), d = ri(r, 2, 6), n = ri(r, 9, 18);
      const last = a + (n - 1) * d, sum = (n * (a + last)) / 2;
      return { topicId: "ch05-sum", answer: `${n} पद, d = ${d}`,
        textHi: `किसी AP का पहला पद ${a}, आख़िरी पद ${last} और सभी पदों का योग ${sum} है। पदों की संख्या और सार्व अंतर निकालिए।`,
        textEn: `The first term of an AP is ${a}, its last term is ${last}, and the sum of all its terms is ${sum}. Find the number of terms and the common difference.`,
        solutionHi: `योग = n/2 × (पहला + आख़िरी) ⇒ ${sum} = n/2 × ${a + last} ⇒ n = ${n}। फिर आख़िरी पद से ${last} = ${a} + ${n - 1}d ⇒ d = (${last} − ${a})/${n - 1} = ${d}।`,
        solutionEn: `Sum = n/2 × (first + last), so ${sum} = n/2 × ${a + last}, giving n = ${n}. Then from the last term, ${last} = ${a} + ${n - 1}d, so d = (${last} − ${a})/${n - 1} = ${d}.` };
    },
    // find-the-mistake: nth term a + nd
    (r) => {
      const a = ri(r, 5, 18), d = ri(r, 3, 8), n = ri(r, 9, 16);
      const term = a + (n - 1) * d, wrong = a + n * d;
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch05-nth", answer: String(term),
        textHi: `AP ${a}, ${a + d}, ${a + 2 * d}, … का ${n}वाँ पद निकालते समय ${nHi} ने a + nd = ${a} + ${n}×${d} = ${wrong} लिखा। गलती कहाँ है? सही ${n}वाँ पद निकालिए और छोटे उदाहरण (पहला, दूसरा पद) से सूत्र की जाँच करके दिखाइए।`,
        textEn: `While finding the ${n}th term of the AP ${a}, ${a + d}, ${a + 2 * d}, …, ${nEn} wrote a + nd = ${a} + ${n}×${d} = ${wrong}. Where is the mistake? Find the correct ${n}th term and verify the formula with small cases (the first and second terms).`,
        solutionHi: `सही सूत्र a + (n − 1)d है। जाँच: n = 1 पर a + 0 = ${a} ✓, n = 2 पर a + d = ${a + d} ✓; a + nd से पहला पद ही गलत आता। ${n}वाँ पद = ${a} + ${n - 1}×${d} = ${term}।`,
        solutionEn: `The correct formula is a + (n − 1)d. Check: for n = 1 it gives a + 0 = ${a}, and for n = 2 it gives a + d = ${a + d}; a + nd would make even the first term wrong. The ${n}th term is ${a} + ${n - 1}×${d} = ${term}.` };
    },
    // pattern/classic: a_p = q, a_q = p -> a_{p+q} = 0
    (r) => {
      const p = ri(r, 4, 9), q = p + ri(r, 3, 8);
      return { topicId: "ch05-nth", answer: "0",
        textHi: `किसी AP का ${p}वाँ पद ${q} है और ${q}वाँ पद ${p} है। बिना a और d अलग-अलग निकाले बताइए कि ${p + q}वाँ पद कितना होगा। सोच का रास्ता लिखिए — दोनों पदों के अंतर से d क्या आया?`,
        textEn: `The ${p}th term of an AP is ${q} and its ${q}th term is ${p}. Without finding a and d separately, state the ${p + q}th term. Write your line of thinking — what does the difference of the two terms give for d?`,
        solutionHi: `a${q} − a${p} = ${p} − ${q} = ${p - q}, और यह ${q - p} कदमों का अंतर है, इसलिए d = ${p - q}/${q - p} = −1। ${q}वाँ पद ${p} है; वहाँ से ${p} कदम और आगे जाने पर पद ${p} + ${p}×(−1) = 0। अतः ${p + q}वाँ पद 0 है।`,
        solutionEn: `a${q} − a${p} = ${p} − ${q} = ${p - q}, and this is the change over ${q - p} steps, so d = ${p - q}/${q - p} = −1. The ${q}th term is ${p}; going ${p} more steps gives ${p} + ${p}×(−1) = 0. Hence the ${p + q}th term is 0.` };
    },
    // real-life: loan repayment decreasing instalments, total
    (r) => {
      const n = ri(r, 8, 14), d = pick(r, [50, 100, 150]);
      const first = n * d + ri(r, 2, 6) * 100;
      const last = first - (n - 1) * d, sum = (n * (first + last)) / 2;
      const [nHi, nEn] = pick(r, NAMES);
      return { topicId: "ch05-word", answer: `कुल ₹${sum}, आख़िरी किस्त ₹${last}`,
        textHi: `${nHi} ने उधार चुकाने के लिए पहली किस्त ₹${first} दी और हर अगली किस्त पिछली से ₹${d} कम रखी। कुल ${n} किस्तों में उधार पूरा हुआ। आख़िरी किस्त कितनी थी और कुल कितनी रकम चुकाई गई?`,
        textEn: `${nEn} repaid a loan with a first instalment of ₹${first}, each next instalment being ₹${d} less than the previous one. The loan was cleared in ${n} instalments. What was the last instalment, and what total amount was repaid?`,
        solutionHi: `किस्तें AP हैं: a = ${first}, d = −${d}। आख़िरी किस्त = ${first} − ${n - 1}×${d} = ₹${last}। कुल = ${n}/2 × (${first} + ${last}) = ₹${sum}।`,
        solutionEn: `The instalments form an AP with a = ${first} and d = −${d}. The last instalment is ${first} − ${n - 1}×${d} = ₹${last}. The total repaid is ${n}/2 × (${first} + ${last}) = ₹${sum}.` };
    },
    // concept-mixing: first common term of two APs (LCM of differences)
    (r) => {
      const a1 = ri(r, 2, 8), d1 = pick(r, [3, 4, 6]);
      const d2 = pick(r, [4, 5, 6, 8].filter((x) => x !== d1));
      const step = lcm(d1, d2);
      // first AP terms; find smallest term > a1 that is also in AP2 starting at a1
      const common = a1 + step;
      return { topicId: "ch05-nth", answer: String(common),
        textHi: `दो AP एक ही संख्या ${a1} से शुरू होती हैं — पहली का सार्व अंतर ${d1} है, दूसरी का ${d2}। ${a1} के बाद पहली बार दोनों में उभयनिष्ठ (common) पद कौन-सा आएगा? यह LCM से कैसे जुड़ा है, समझाइए।`,
        textEn: `Two APs start from the same number ${a1} — the first has common difference ${d1} and the second has common difference ${d2}. After ${a1}, what is the first term common to both APs? Explain how this is connected with the LCM.`,
        solutionHi: `उभयनिष्ठ पद ${a1} से इतना आगे होगा जो ${d1} और ${d2} दोनों का गुणज हो; सबसे छोटा ऐसा अंतर LCM(${d1}, ${d2}) = ${step} है। इसलिए पहला उभयनिष्ठ पद ${a1} + ${step} = ${common} है।`,
        solutionEn: `A common term lies beyond ${a1} by an amount that is a multiple of both ${d1} and ${d2}; the smallest such gap is LCM(${d1}, ${d2}) = ${step}. Hence the first common term is ${a1} + ${step} = ${common}.` };
    },
    // why: decreasing AP, first negative term
    (r) => {
      const d = ri(r, 3, 7), k = ri(r, 6, 12), rem = ri(r, 1, d - 1);
      const a = k * d + rem; // terms: a - (n-1)d > 0 while n-1 < k + rem/d -> first negative at n = k+2
      const nNeg = k + 2, termNeg = a - (nNeg - 1) * d;
      return { topicId: "ch05-nth", answer: `${nNeg}वाँ पद (${termNeg})`,
        textHi: `AP ${a}, ${a - d}, ${a - 2 * d}, … घटती जा रही है। कौन-सा पद पहली बार ऋणात्मक होगा? असमानता (inequality) बनाकर हल कीजिए, सिर्फ़ गिनकर नहीं।`,
        textEn: `The AP ${a}, ${a - d}, ${a - 2 * d}, … is decreasing. Which term will be negative for the first time? Solve by forming an inequality, not merely by counting.`,
        solutionHi: `nवाँ पद = ${a} − (n − 1)×${d}। ऋणात्मक होने के लिए ${a} − (n − 1)×${d} < 0 ⇒ n − 1 > ${a}/${d} = ${frac(a, d)} ⇒ n > ${frac(a + d, d)}। सबसे छोटा पूर्णांक n = ${nNeg}, और वह पद ${termNeg} है।`,
        solutionEn: `The nth term is ${a} − (n − 1)×${d}. For it to be negative, ${a} − (n − 1)×${d} < 0, so n − 1 > ${a}/${d} = ${frac(a, d)} and n > ${frac(a + d, d)}. The smallest such integer is n = ${nNeg}, and that term is ${termNeg}.` };
    },
  ],
};

/** Prime factorisation string, e.g. 60 -> "2² × 3 × 5". */
function factorString(n: number): string {
  const parts: string[] = [];
  let x = n;
  for (let p = 2; p * p <= x; p++) {
    if (x % p !== 0) continue;
    let e = 0;
    while (x % p === 0) { x /= p; e++; }
    parts.push(e === 1 ? String(p) : `${p}^${e}`);
  }
  if (x > 1) parts.push(String(x));
  return parts.join(" × ");
}
