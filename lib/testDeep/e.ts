// Test Paper ke gehre sawal-template (set E): algebra, equation,
// ratio, percent, interest — har skill ke 44 alag dhaanche.
// Jawab hamesha chhota numeric (maan / anupaat / pratishat), koi
// figure nahi, koi karan-samjhaiye wala hissa nahi. Sankhyaein
// is prakar chuni jati hain ki jawab dhanatmak poornank ya saaf
// bhinn aaye — chhoti class me rinatmak/dashamlav kabhi nahi.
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
/** Saaf bhinn roop: 6/4 -> "3/2", 8/4 -> "2". */
const fr = (n: number, d: number): string => {
  const g = gcd(Math.abs(n), Math.abs(d)) || 1;
  return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`;
};
/** Anupaat ka sabse saral roop. */
const ratio = (a: number, b: number): string => {
  const g = gcd(a, b) || 1;
  return `${a / g}:${b / g}`;
};
const Q = (topicId: string, textHi: string, textEn: string,
  answer: string, solutionHi: string): TestDraft =>
  ({ topicId, textHi, textEn, answer, solutionHi });

// ----------------------------------------------------------------
// ALGEBRA: vyajanak ka maan, saral karna, gunankhand ke aasan
// roop, pattern se vyajanak. Har template ka dhaancha alag.
// ----------------------------------------------------------------
function algebra(topicId: string, cls: number): TestTemplate[] {
  const m = cls <= 5 ? 1 : cls <= 8 ? 2 : 3;
  return [
    // 1. ax + b ka maan
    (r, d) => { const a = ri(r, 2, 3 + d), x = ri(r, 2, 4 + 2 * d), b = ri(r, 1, 9);
      return Q(topicId,
        `यदि x = ${x} है, तो व्यंजक ${a}x + ${b} का मान कितना है?`,
        `If x = ${x}, what is the value of the expression ${a}x + ${b}?`,
        `${a * x + b}`,
        `x का मान रखने पर ${a} × ${x} + ${b} = ${a * x} + ${b} = ${a * x + b}।`); },
    // 2. ax + by ka maan
    (r, d) => { const a = ri(r, 2, 2 + d), b = ri(r, 2, 2 + d),
        x = ri(r, 2, 3 + d), y = ri(r, 2, 3 + d);
      return Q(topicId,
        `x = ${x} तथा y = ${y} रखने पर ${a}x + ${b}y कितना होगा?`,
        `Putting x = ${x} and y = ${y}, how much is ${a}x + ${b}y?`,
        `${a * x + b * y}`,
        `${a} × ${x} + ${b} × ${y} = ${a * x} + ${b * y} = ${a * x + b * y}।`); },
    // 3. x² + bx ka maan
    (r, d) => { const x = ri(r, 2, 3 + d), b = ri(r, 1, 3 + d);
      return Q(topicId,
        `यदि x का मान ${x} हो, तो x² + ${b}x का मान कितना होगा?`,
        `If the value of x is ${x}, what will be the value of x² + ${b}x?`,
        `${x * x + b * x}`,
        `${x}² + ${b} × ${x} = ${x * x} + ${b * x} = ${x * x + b * x}।`); },
    // 4. (x + a)(x + b) ka maan
    (r, d) => { const x = ri(r, 1, 2 + d), a = ri(r, 1, 3 + d), b = ri(r, 2, 4 + d);
      return Q(topicId,
        `x = ${x} के लिए (x + ${a})(x + ${b}) का मान कितना है?`,
        `For x = ${x}, what is the value of (x + ${a})(x + ${b})?`,
        `${(x + a) * (x + b)}`,
        `(${x} + ${a})(${x} + ${b}) = ${x + a} × ${x + b} = ${(x + a) * (x + b)}।`); },
    // 5. a(x + b) − c ka maan
    (r, d) => { const a = ri(r, 2, 2 + d), x = ri(r, 2, 3 + d),
        b = ri(r, 1, 5), c = ri(r, 1, a * (x + b) - 2);
      return Q(topicId,
        `यदि x = ${x} हो, तो ${a}(x + ${b}) − ${c} कितना होगा?`,
        `If x = ${x}, how much will ${a}(x + ${b}) − ${c} be?`,
        `${a * (x + b) - c}`,
        `${a} × (${x} + ${b}) − ${c} = ${a} × ${x + b} − ${c} = ${a * (x + b)} − ${c} = ${a * (x + b) - c}।`); },
    // 6. saral: x ka gunank
    (r, d) => { const a = ri(r, 2, 4 + d), b = ri(r, 2, 4 + d), c = ri(r, 1, 9);
      return Q(topicId,
        `व्यंजक ${a}x + ${b}x + ${c} को सरल करने पर x का गुणांक कितना होगा?`,
        `On simplifying the expression ${a}x + ${b}x + ${c}, what will be the coefficient of x?`,
        `${a + b}`,
        `समान पद जोड़ने पर (${a} + ${b})x + ${c} मिलता है, इसलिए x का गुणांक ${a} + ${b} = ${a + b} है।`); },
    // 7. saral: achar pad
    (r, d) => { const a = ri(r, 2, 3 + d), b = ri(r, 2, 8),
        c = ri(r, 2, 3 + d), e = ri(r, 2, 9);
      return Q(topicId,
        `${a}x + ${b} + ${c}x + ${e} को सरल करने पर अचर पद कितना होगा?`,
        `On simplifying ${a}x + ${b} + ${c}x + ${e}, what will be the constant term?`,
        `${b + e}`,
        `अचर पद आपस में जुड़ते हैं: ${b} + ${e} = ${b + e}।`); },
    // 8. x² ka gunank
    (r, d) => { const a = ri(r, 1, 3 + d), b = ri(r, 2, 6),
        c = ri(r, 1, 3 + d), e = ri(r, 1, 9);
      return Q(topicId,
        `व्यंजक ${a}x² + ${b}x + ${c}x² + ${e} में x² का कुल गुणांक कितना है?`,
        `In the expression ${a}x² + ${b}x + ${c}x² + ${e}, what is the total coefficient of x²?`,
        `${a + c}`,
        `x² वाले पद जोड़ने पर गुणांक ${a} + ${c} = ${a + c} होता है।`); },
    // 9. gunankhand: badi sankhya
    (r, d) => { const p = ri(r, 1, 3 + d); let q = ri(r, 2, 4 + d);
      if (q === p) q += 1; const s = p + q, pr = p * q, big = Math.max(p, q);
      return Q(topicId,
        `x² + ${s}x + ${pr} के गुणनखंड (x + a)(x + b) के रूप में हैं, जहाँ a से b बड़ा है। b का मान कितना है?`,
        `The factors of x² + ${s}x + ${pr} are of the form (x + a)(x + b), where b is greater than a. What is the value of b?`,
        `${big}`,
        `ऐसी दो संख्याएँ चाहिए जिनका योग ${s} तथा गुणनफल ${pr} हो: ${p} तथा ${q}। बड़ी संख्या ${big} है।`); },
    // 10. sarvnisht gunankhand ka khaali sthan
    (r, d) => { const a = ri(r, 2, 3 + d), b = ri(r, 2, 4 + d);
      return Q(topicId,
        `${a}x + ${a * b} को ${a}(x + k) के रूप में लिखने पर k का मान कितना होगा?`,
        `On writing ${a}x + ${a * b} in the form ${a}(x + k), what will be the value of k?`,
        `${b}`,
        `${a}x + ${a * b} में से ${a} सार्वनिष्ठ लेने पर ${a}(x + ${b}) मिलता है, इसलिए k = ${b}।`); },
    // 11. vargon ka antar gunankhand
    (r, d) => { const k = ri(r, 3, 5 + 2 * d);
      return Q(topicId,
        `x² − ${k * k} को (x − ${k})(x + k) के रूप में लिखने पर k का मान कितना है?`,
        `On writing x² − ${k * k} in the form (x − ${k})(x + k), what is the value of k?`,
        `${k}`,
        `${k * k} संख्या ${k} का वर्ग है, इसलिए x² − ${k * k} = (x − ${k})(x + ${k}) तथा k = ${k}।`); },
    // 12. (x + a)² me x ka gunank
    (r, d) => { const a = ri(r, 2, 4 + 2 * d);
      return Q(topicId,
        `(x + ${a})² का प्रसार करने पर x का गुणांक कितना होगा?`,
        `On expanding (x + ${a})², what will be the coefficient of x?`,
        `${2 * a}`,
        `(x + ${a})² = x² + ${2 * a}x + ${a * a}, इसलिए x का गुणांक ${2 * a} है।`); },
    // 13. (x + a)(x + b) me x ka gunank
    (r, d) => { const a = ri(r, 2, 4 + d), b = ri(r, 3, 5 + d);
      return Q(topicId,
        `(x + ${a})(x + ${b}) को फैलाने पर x वाले पद का गुणांक कितना आएगा?`,
        `On expanding (x + ${a})(x + ${b}), what coefficient will the x term get?`,
        `${a + b}`,
        `(x + ${a})(x + ${b}) = x² + ${a + b}x + ${a * b}, इसलिए x का गुणांक ${a} + ${b} = ${a + b} है।`); },
    // 14. pattern: tribhuj teeliyan 2n + 1
    (r, d) => { const n = ri(r, 3, 5 + 3 * d);
      return Q(topicId,
        `तीली से बने ${n} त्रिभुजों की एक कतार में कुल कितनी तीलियाँ लगेंगी, यदि हर नए त्रिभुज के लिए 2 तीलियाँ बढ़ती हैं तथा पहले त्रिभुज में 3 तीलियाँ लगती हैं?`,
        `In a row of ${n} matchstick triangles, how many matchsticks are needed in all, if each new triangle adds 2 sticks and the first triangle needs 3 sticks?`,
        `${2 * n + 1}`,
        `n त्रिभुजों के लिए तीलियाँ 2n + 1 होती हैं। ${n} त्रिभुजों के लिए 2 × ${n} + 1 = ${2 * n + 1} तीलियाँ लगेंगी।`); },
    // 15. pattern: varg teeliyan 3n + 1
    (r, d) => { const n = ri(r, 3, 4 + 3 * d);
      return Q(topicId,
        `एक के बाद एक जुड़े ${n} वर्ग बनाने में कितनी तीलियाँ लगेंगी, जब पहला वर्ग 4 तीलियों से बनता है तथा हर अगला वर्ग 3 तीलियाँ और लेता है?`,
        `How many matchsticks are needed to make ${n} squares joined one after another, when the first square takes 4 sticks and every next square takes 3 more sticks?`,
        `${3 * n + 1}`,
        `n वर्गों के लिए तीलियाँ 3n + 1 होती हैं। ${n} वर्गों के लिए 3 × ${n} + 1 = ${3 * n + 1} तीलियाँ लगेंगी।`); },
    // 16. pattern: nth pad (samaantar)
    (r, d) => { const a = ri(r, 2, 6), s = ri(r, 2, 2 + d), n = ri(r, 6, 8 + 2 * d);
      const seq = [a, a + s, a + 2 * s, a + 3 * s];
      return Q(topicId,
        `संख्या-क्रम ${seq.join(", ")}, … में ${n}वाँ पद कितना होगा?`,
        `In the number pattern ${seq.join(", ")}, … what will be the ${n}th term?`,
        `${a + (n - 1) * s}`,
        `हर बार ${s} बढ़ता है। ${n}वाँ पद ${a} + ${n - 1} × ${s} = ${a} + ${(n - 1) * s} = ${a + (n - 1) * s} होगा।`); },
    // 17. pattern: guna wala kram, agla pad
    (r, d) => { const a = ri(r, 2, 5), k = pick(r, [2, 3]);
      return Q(topicId,
        `क्रम ${a}, ${a * k}, ${a * k * k}, … में अगला पद कितना होगा?`,
        `In the pattern ${a}, ${a * k}, ${a * k * k}, … what will be the next term?`,
        `${a * k * k * k}`,
        `हर पद पिछले पद का ${k} गुना है। अगला पद ${a * k * k} × ${k} = ${a * k * k * k} होगा।`); },
    // 18. pattern table: niyam ax + b
    (r, d) => { const a = ri(r, 2, 2 + d), b = ri(r, 1, 6), x = ri(r, 5, 8 + 2 * d);
      return Q(topicId,
        `एक नियम के अनुसार x = 1 पर मान ${a + b}, x = 2 पर मान ${2 * a + b} तथा x = 3 पर मान ${3 * a + b} मिलता है। इसी नियम से x = ${x} पर मान कितना होगा?`,
        `By a rule, x = 1 gives the value ${a + b}, x = 2 gives ${2 * a + b} and x = 3 gives ${3 * a + b}. By the same rule, what value will x = ${x} give?`,
        `${a * x + b}`,
        `मान हर बार ${a} बढ़ता है, इसलिए नियम ${a}x + ${b} है। x = ${x} पर मान ${a} × ${x} + ${b} = ${a * x + b} होगा।`); },
    // 19. aayat parimap vyajanak maan
    (r, d) => { const x = ri(r, 3, 5 + 2 * d), a = ri(r, 1, 5);
      return Q(topicId,
        `एक आयत की चौड़ाई x सेमी तथा लंबाई (x + ${a}) सेमी दी गई है। x = ${x} होने पर आयत का परिमाप कितने सेमी होगा?`,
        `The breadth of a rectangle is x cm and its length is (x + ${a}) cm. When x = ${x}, how many cm will the perimeter of the rectangle be?`,
        `${2 * (2 * x + a)}`,
        `चौड़ाई ${x} सेमी तथा लंबाई ${x} + ${a} = ${x + a} सेमी है। परिमाप 2 × (${x} + ${x + a}) = 2 × ${2 * x + a} = ${2 * (2 * x + a)} सेमी होगा।`); },
    // 20. varg kshetrafal vyajanak maan
    (r, d) => { const x = ri(r, 2, 3 + d), a = ri(r, 1, 4);
      return Q(topicId,
        `किसी वर्ग की भुजा (x + ${a}) सेमी दी गई है। x = ${x} रखने पर वर्ग का क्षेत्रफल कितने वर्ग सेमी होगा?`,
        `The side of a square is (x + ${a}) cm. On putting x = ${x}, how many square cm will the area of the square be?`,
        `${(x + a) * (x + a)}`,
        `भुजा ${x} + ${a} = ${x + a} सेमी है। क्षेत्रफल ${x + a} × ${x + a} = ${(x + a) * (x + a)} वर्ग सेमी होगा।`); },
    // 21. umar vyajanak maan
    (r, d) => { const x = ri(r, 6, 8 + d), a = ri(r, 2, 3), b = ri(r, 2, 8);
      return Q(topicId,
        `पुत्र की उम्र x वर्ष है तथा पिता की उम्र (${a}x + ${b}) वर्ष है। पुत्र की उम्र ${x} वर्ष होने पर पिता की उम्र कितने वर्ष होगी?`,
        `A son's age is x years and his father's age is (${a}x + ${b}) years. When the son is ${x} years old, how many years old will the father be?`,
        `${a * x + b}`,
        `पिता की उम्र ${a} × ${x} + ${b} = ${a * x} + ${b} = ${a * x + b} वर्ष होगी।`); },
    // 22. keemat vyajanak maan
    (r, d) => { const x = ri(r, 3, 5 + d), y = ri(r, 4, 6 + d),
        a = ri(r, 2, 4), b = ri(r, 2, 3);
      return Q(topicId,
        `एक पेन की कीमत x रुपये तथा एक कॉपी की कीमत y रुपये है। x = ${x} तथा y = ${y} होने पर ${a} पेन तथा ${b} कॉपियों की कुल कीमत कितने रुपये होगी?`,
        `A pen costs x rupees and a notebook costs y rupees. When x = ${x} and y = ${y}, how many rupees will ${a} pens and ${b} notebooks cost in all?`,
        `${a * x + b * y}`,
        `कुल कीमत ${a}x + ${b}y रुपये है। मान रखने पर ${a} × ${x} + ${b} × ${y} = ${a * x} + ${b * y} = ${a * x + b * y} रुपये होगी।`); },
    // 23. (ax + b) / c ka maan
    (r, d) => { const c = ri(r, 2, 4), x = ri(r, 2, 3 + d),
        a = c * ri(r, 1, 2), b = c * ri(r, 1, 3);
      return Q(topicId,
        `x = ${x} रखने पर (${a}x + ${b}) ÷ ${c} का मान कितना होगा?`,
        `On putting x = ${x}, what will be the value of (${a}x + ${b}) ÷ ${c}?`,
        `${(a * x + b) / c}`,
        `(${a} × ${x} + ${b}) ÷ ${c} = (${a * x} + ${b}) ÷ ${c} = ${a * x + b} ÷ ${c} = ${(a * x + b) / c}।`); },
    // 24. a/x + b ka maan
    (r, d) => { const x = ri(r, 2, 3 + d), k = ri(r, 2, 4 + d), b = ri(r, 1, 7);
      return Q(topicId,
        `यदि x = ${x} है, तो ${x * k}/x + ${b} कितना होगा?`,
        `If x = ${x}, how much will ${x * k}/x + ${b} be?`,
        `${k + b}`,
        `${x * k} ÷ ${x} + ${b} = ${k} + ${b} = ${k + b}।`); },
    // 25. bhinn maan rakhna
    (r, d) => { const q = pick(r, [2, 3, 4, 5]), p = ri(r, 1, 4),
        a = q * ri(r, 1, 2 + (d > 3 ? 1 : 0)), b = ri(r, 1, 6);
      return Q(topicId,
        `x = ${p}/${q} रखने पर ${a}x + ${b} का मान कितना होगा?`,
        `On putting x = ${p}/${q}, what will be the value of ${a}x + ${b}?`,
        `${(a * p) / q + b}`,
        `${a} × ${p}/${q} + ${b} = ${(a * p) / q} + ${b} = ${(a * p) / q + b}।`); },
    // 26. do vyajankon ka yog, x gunank
    (r, d) => { const a = ri(r, 2, 3 + d), b = ri(r, 1, 8),
        c = ri(r, 2, 3 + d), e = ri(r, 1, 8);
      return Q(topicId,
        `(${a}x + ${b}) तथा (${c}x + ${e}) का योग लिखने पर x का गुणांक कितना होगा?`,
        `On writing the sum of (${a}x + ${b}) and (${c}x + ${e}), what will be the coefficient of x?`,
        `${a + c}`,
        `योग (${a + c})x + ${b + e} होता है, इसलिए x का गुणांक ${a} + ${c} = ${a + c} है।`); },
    // 27. vyajankon ka antar, x gunank
    (r, d) => { const c = ri(r, 1, 3), a = c + ri(r, 2, 3 + d),
        b = ri(r, 3, 9), e = ri(r, 1, 2);
      return Q(topicId,
        `(${a}x + ${b}) में से (${c}x + ${e}) घटाने पर x का गुणांक कितना बचेगा?`,
        `On subtracting (${c}x + ${e}) from (${a}x + ${b}), what coefficient of x will remain?`,
        `${a - c}`,
        `अंतर (${a - c})x + ${b - e} होता है, इसलिए x का गुणांक ${a} − ${c} = ${a - c} बचेगा।`); },
    // 28. a(x + b) + c(x + e) achar pad
    (r, d) => { const a = ri(r, 2, 2 + d), b = ri(r, 1, 5),
        c = ri(r, 2, 2 + d), e = ri(r, 1, 5);
      return Q(topicId,
        `${a} गुना (x + ${b}) तथा ${c} गुना (x + ${e}) के योग को सरल करने पर अचर पद कितना होगा?`,
        `On simplifying the sum of ${a} times (x + ${b}) and ${c} times (x + ${e}), what will be the constant term?`,
        `${a * b + c * e}`,
        `${a}(x + ${b}) + ${c}(x + ${e}) = ${a + c}x + ${a * b + c * e}, इसलिए अचर पद ${a * b} + ${c * e} = ${a * b + c * e} है।`); },
    // 29. a(x + b) − ax saral maan
    (r, d) => { const a = ri(r, 2, 3 + d), b = ri(r, 2, 6 + d);
      return Q(topicId,
        `${a}(x + ${b}) − ${a}x को सरल करने पर कितना बचेगा?`,
        `On simplifying ${a}(x + ${b}) − ${a}x, how much will remain?`,
        `${a * b}`,
        `${a}(x + ${b}) − ${a}x = ${a}x + ${a * b} − ${a}x = ${a * b} बचेगा।`); },
    // 30. (a + b)² sarvansamika se
    (r, d) => { const a = ri(r, 10, 10 + 5 * d), b = ri(r, 1, 5);
      return Q(topicId,
        `(${a} + ${b})² का मान कितना है?`,
        `What is the value of (${a} + ${b})²?`,
        `${(a + b) * (a + b)}`,
        `(${a} + ${b})² = ${a}² + 2 × ${a} × ${b} + ${b}² = ${a * a} + ${2 * a * b} + ${b * b} = ${(a + b) * (a + b)}।`); },
    // 31. (a − b)² sarvansamika se
    (r, d) => { const a = ri(r, 12, 12 + 5 * d), b = ri(r, 1, 5);
      return Q(topicId,
        `(${a} − ${b})² कितना होगा?`,
        `How much will (${a} − ${b})² be?`,
        `${(a - b) * (a - b)}`,
        `(${a} − ${b})² = ${a}² − 2 × ${a} × ${b} + ${b}² = ${a * a} − ${2 * a * b} + ${b * b} = ${(a - b) * (a - b)}।`); },
    // 32. a² − b² sarvansamika se
    (r, d) => { const b = ri(r, 3, 6 + d), a = b + ri(r, 2, 4 + d);
      return Q(topicId,
        `${a}² − ${b}² का मान कितना है?`,
        `What is the value of ${a}² − ${b}²?`,
        `${a * a - b * b}`,
        `${a}² − ${b}² = (${a} − ${b})(${a} + ${b}) = ${a - b} × ${a + b} = ${a * a - b * b}।`); },
    // 33. (x + a)² − (x − a)² x gunank
    (r, d) => { const a = ri(r, 1, 3 + d);
      return Q(topicId,
        `(x + ${a})² − (x − ${a})² को सरल करने पर x का गुणांक कितना होगा?`,
        `On simplifying (x + ${a})² − (x − ${a})², what will be the coefficient of x?`,
        `${4 * a}`,
        `(x + ${a})² − (x − ${a})² = ${4 * a}x होता है, इसलिए x का गुणांक ${4 * a} है।`); },
    // 34. x + y, xy se x² + y²
    (r, d) => { const x = ri(r, 2, 3 + d), y = x + ri(r, 1, 3 + d);
      const s = x + y, p = x * y;
      return Q(topicId,
        `यदि x + y = ${s} तथा xy = ${p} है, तो x² + y² का मान कितना है?`,
        `If x + y = ${s} and xy = ${p}, what is the value of x² + y²?`,
        `${x * x + y * y}`,
        `x² + y² = (x + y)² − 2xy = ${s}² − 2 × ${p} = ${s * s} − ${2 * p} = ${x * x + y * y}।`); },
    // 35. x − y, xy se x² + y²
    (r, d) => { const y = ri(r, 2, 3 + d), x = y + ri(r, 1, 3 + d);
      const df = x - y, p = x * y;
      return Q(topicId,
        `x − y = ${df} तथा xy = ${p} होने पर x² + y² कितना होगा?`,
        `When x − y = ${df} and xy = ${p}, how much will x² + y² be?`,
        `${x * x + y * y}`,
        `x² + y² = (x − y)² + 2xy = ${df}² + 2 × ${p} = ${df * df} + ${2 * p} = ${x * x + y * y}।`); },
    // 36. x + y, xy se x² + 2xy + y²
    (r, d) => { const x = ri(r, 2, 4 + d), y = ri(r, 2, 4 + d);
      const s = x + y, p = x * y;
      return Q(topicId,
        `x + y का मान ${s} तथा xy का मान ${p} दिया है। x² + 2xy + y² का मान कितना होगा?`,
        `The value of x + y is given as ${s} and the value of xy as ${p}. What will be the value of x² + 2xy + y²?`,
        `${s * s}`,
        `x² + 2xy + y² = (x + y)² = ${s}² = ${s * s} होगा।`); },
    // 37. x²y ka gunank pehchan
    (r, d) => { const a = ri(r, 2, 5 + d), b = ri(r, 2, 6), c = ri(r, 1, 9);
      return Q(topicId,
        `व्यंजक ${a}x²y + ${b}xy² + ${c} में x²y का गुणांक कितना है?`,
        `In the expression ${a}x²y + ${b}xy² + ${c}, what is the coefficient of x²y?`,
        `${a}`,
        `x²y वाले पद के आगे की संख्या ही उसका गुणांक है, अर्थात ${a}।`); },
    // 38. vyajanak ki ghaat
    (r, d) => { const e = pick(r, [3, 4, 5]), a = ri(r, 2, 6),
        b = ri(r, 2, 6), c = ri(r, 1, 9);
      return Q(topicId,
        `बहुपद ${a}x${"³⁴⁵"[e - 3]} + ${b}x² + ${c} की घात कितनी है?`,
        `What is the degree of the polynomial ${a}x${"³⁴⁵"[e - 3]} + ${b}x² + ${c}?`,
        `${e}`,
        `सबसे बड़ी घात वाला पद ${a}x${"³⁴⁵"[e - 3]} है, इसलिए बहुपद की घात ${e} है।`); },
    // 39. padon ki sankhya
    (r, d) => { const t = ri(r, 3, 5);
      const terms = ["ax²", "bx", "c", "dx³", "e"].slice(0, t);
      const vals = terms.map((_, i) => ri(r, 2, 3 + d + i));
      const expr = terms.map((w, i) =>
        w.length === 1 ? `${vals[i]}` : `${vals[i]}${w.slice(1)}`).join(" + ");
      return Q(topicId,
        `व्यंजक ${expr} में कुल कितने पद हैं?`,
        `How many terms are there in all in the expression ${expr}?`,
        `${t}`,
        `जोड़ के निशान से अलग हुए हिस्से गिनने पर कुल ${t} पद मिलते हैं।`); },
    // 40. samaan pad sandarbh: aam
    (r, d) => { const a = ri(r, 3, 5 + d), b = ri(r, 2, 4 + d), c = ri(r, 1, 6);
      return Q(topicId,
        `एक टोकरी में ${a}x आम हैं, दूसरी टोकरी में ${b}x आम हैं तथा ${c} आम अलग रखे हैं। दोनों टोकरियों के आमों का x वाला गुणांक कितना होगा?`,
        `One basket has ${a}x mangoes, another basket has ${b}x mangoes and ${c} mangoes are kept aside. What will be the x coefficient of the mangoes in the two baskets?`,
        `${a + b}`,
        `दोनों टोकरियों में ${a}x + ${b}x = ${a + b}x आम हैं, इसलिए x का गुणांक ${a + b} है।`); },
    // 41. shabdon se vyajanak: guna + jod
    (r, d) => { const a = ri(r, 2, 3 + d), b = ri(r, 2, 9), x = ri(r, 3, 5 + d);
      return Q(topicId,
        `किसी संख्या x के ${a} गुने में ${b} जोड़ने से बनी संख्या का मान कितना होगा, यदि x = ${x} है?`,
        `What will be the value of the number formed by adding ${b} to ${a} times a number x, if x = ${x}?`,
        `${a * x + b}`,
        `बनी संख्या ${a}x + ${b} है। x = ${x} रखने पर ${a} × ${x} + ${b} = ${a * x + b} मिलता है।`); },
    // 42. shabdon se vyajanak: guna − ghata
    (r, d) => { const a = ri(r, 3, 4 + d), b = ri(r, 1, 8), x = ri(r, 3, 5 + d);
      return Q(topicId,
        `संख्या x के ${a} गुने में से ${b} घटाने पर कितना बचेगा, जब x का मान ${x} हो?`,
        `How much will remain on subtracting ${b} from ${a} times the number x, when the value of x is ${x}?`,
        `${a * x - b}`,
        `${a}x − ${b} में x = ${x} रखने पर ${a} × ${x} − ${b} = ${a * x} − ${b} = ${a * x - b} बचेगा।`); },
    // 43. kramagat sankhyaon ka yog vyajanak
    (r, d) => { const x = ri(r, 4, 8 + 3 * d);
      return Q(topicId,
        `तीन क्रमागत संख्याएँ x, x + 1 तथा x + 2 हैं। x = ${x} होने पर तीनों संख्याओं का योग कितना होगा?`,
        `Three consecutive numbers are x, x + 1 and x + 2. When x = ${x}, what will be the sum of the three numbers?`,
        `${3 * x + 3}`,
        `संख्याएँ ${x}, ${x + 1} तथा ${x + 2} हैं। योग ${x} + ${x + 1} + ${x + 2} = ${3 * x + 3} होगा।`); },
    // 44. pattern: nth visham sankhya
    (r, d) => { const n = ri(r, 6, 10 + 4 * d * m);
      return Q(topicId,
        `विषम संख्याओं 1, 3, 5, 7, … के क्रम में ${n}वीं विषम संख्या कितनी होगी?`,
        `In the sequence of odd numbers 1, 3, 5, 7, … what will be the ${n}th odd number?`,
        `${2 * n - 1}`,
        `nवीं विषम संख्या 2n − 1 होती है। ${n}वीं विषम संख्या 2 × ${n} − 1 = ${2 * n - 1} होगी।`); },
  ];
}

// ----------------------------------------------------------------
// EQUATION: ek char samikaran, ulta roop, umar/sankhya shabdik,
// do-charan wale sawal.
// ----------------------------------------------------------------
function equation(topicId: string, cls: number): TestTemplate[] {
  const m = cls <= 5 ? 1 : cls <= 8 ? 2 : 3;
  return [
    // 1. x + a = b
    (r, d) => { const x = ri(r, 3, 8 + 4 * d), a = ri(r, 2, 9 + 2 * d);
      return Q(topicId,
        `समीकरण x + ${a} = ${x + a} में x का मान कितना है?`,
        `In the equation x + ${a} = ${x + a}, what is the value of x?`,
        `${x}`,
        `x = ${x + a} − ${a} = ${x}।`); },
    // 2. x − a = b
    (r, d) => { const x = ri(r, 11, 14 + 4 * d), a = ri(r, 2, 5 + d);
      return Q(topicId,
        `x − ${a} = ${x - a} होने पर x कितना होगा?`,
        `When x − ${a} = ${x - a}, how much will x be?`,
        `${x}`,
        `x = ${x - a} + ${a} = ${x} होगा।`); },
    // 3. ax = b
    (r, d) => { const a = ri(r, 2, 3 + d), x = ri(r, 3, 6 + 3 * d);
      return Q(topicId,
        `${a}x = ${a * x} समीकरण का हल x कितना है?`,
        `What is the solution x of the equation ${a}x = ${a * x}?`,
        `${x}`,
        `x = ${a * x} ÷ ${a} = ${x}।`); },
    // 4. x / a = b
    (r, d) => { const a = ri(r, 2, 3 + d), b = ri(r, 3, 6 + 2 * d);
      return Q(topicId,
        `x/${a} = ${b} हो, तो x का मान कितना होगा?`,
        `If x/${a} = ${b}, what will be the value of x?`,
        `${a * b}`,
        `x = ${b} × ${a} = ${a * b} होगा।`); },
    // 5. ax + b = c
    (r, d) => { const a = ri(r, 2, 3 + d), x = ri(r, 2, 5 + 2 * d), b = ri(r, 1, 9);
      return Q(topicId,
        `समीकरण ${a}x + ${b} = ${a * x + b} को हल करने पर x कितना मिलेगा?`,
        `On solving the equation ${a}x + ${b} = ${a * x + b}, how much will x be?`,
        `${x}`,
        `${a}x = ${a * x + b} − ${b} = ${a * x}, इसलिए x = ${a * x} ÷ ${a} = ${x} मिलेगा।`); },
    // 6. ax − b = c
    (r, d) => { const a = ri(r, 2, 3 + d), x = ri(r, 3, 6 + 2 * d), b = ri(r, 1, a * x - 2);
      return Q(topicId,
        `${a}x − ${b} = ${a * x - b} में x का मान कितना है?`,
        `In ${a}x − ${b} = ${a * x - b}, what is the value of x?`,
        `${x}`,
        `${a}x = ${a * x - b} + ${b} = ${a * x}, इसलिए x = ${a * x} ÷ ${a} = ${x}।`); },
    // 7. a(x + b) = c
    (r, d) => { const a = ri(r, 2, 3 + d), x = ri(r, 2, 5 + 2 * d), b = ri(r, 1, 6);
      return Q(topicId,
        `${a}(x + ${b}) = ${a * (x + b)} होने पर x कितना होगा?`,
        `When ${a}(x + ${b}) = ${a * (x + b)}, how much will x be?`,
        `${x}`,
        `x + ${b} का मान ${a * (x + b)} ÷ ${a} = ${x + b} है, इसलिए x = ${x + b} − ${b} = ${x} होगा।`); },
    // 8. x/a + b = c
    (r, d) => { const a = ri(r, 2, 4), k = ri(r, 2, 5 + d), b = ri(r, 1, 7);
      return Q(topicId,
        `समीकरण में x/${a} के साथ ${b} जोड़ने पर ${k + b} मिलता है। x का मान कितना है?`,
        `In an equation, adding ${b} to x/${a} gives ${k + b}. What is the value of x?`,
        `${a * k}`,
        `x/${a} का मान ${k + b} − ${b} = ${k} है, इसलिए x = ${k} × ${a} = ${a * k}।`); },
    // 9. (x + a)/b = c
    (r, d) => { const b = ri(r, 2, 4), c = ri(r, 3, 5 + d), a = ri(r, 1, 6);
      const x = b * c - a;
      return Q(topicId,
        `x में ${a} जोड़कर ${b} से भाग देने पर ${c} मिलता है। x कितना होगा?`,
        `On adding ${a} to x and dividing by ${b}, ${c} is obtained. How much will x be?`,
        `${x}`,
        `x + ${a} का मान ${c} × ${b} = ${b * c} है, इसलिए x = ${b * c} − ${a} = ${x} होगा।`); },
    // 10. ax + b = cx + e
    (r, d) => { const c = ri(r, 1, 3), a = c + ri(r, 1, 3),
        x = ri(r, 2, 4 + 2 * d), b = ri(r, 1, 6), e = b + (a - c) * x;
      return Q(topicId,
        `समीकरण ${a}x + ${b} = ${c}x + ${e} का हल x कितना है?`,
        `What is the solution x of the equation ${a}x + ${b} = ${c}x + ${e}?`,
        `${x}`,
        `${a}x − ${c}x = ${e} − ${b} से ${a - c}x = ${e - b} मिलता है, इसलिए x = ${e - b} ÷ ${a - c} = ${x}।`); },
    // 11. a − x = b
    (r, d) => { const x = ri(r, 3, 8 + 3 * d), b = ri(r, 4, 10 + 3 * d);
      return Q(topicId,
        `${x + b} − x = ${b} होने पर x का मान कितना होगा?`,
        `When ${x + b} − x = ${b}, what will be the value of x?`,
        `${x}`,
        `x = ${x + b} − ${b} = ${x} होगा।`); },
    // 12. shabdik: guna ulta
    (r, d) => { const a = ri(r, 2, 3 + d), x = ri(r, 4, 7 + 3 * d);
      return Q(topicId,
        `किसी संख्या का ${a} गुना ${a * x} है। वह संख्या कितनी है?`,
        `${a} times a number is ${a * x}. What is that number?`,
        `${x}`,
        `संख्या ${a * x} ÷ ${a} = ${x} है।`); },
    // 13. shabdik: jodkar
    (r, d) => { const x = ri(r, 5, 12 + 5 * d), a = ri(r, 3, 9 + 2 * d);
      return Q(topicId,
        `एक संख्या में ${a} जोड़ने पर ${x + a} मिलता है। वह संख्या कितनी है?`,
        `On adding ${a} to a number, ${x + a} is obtained. What is that number?`,
        `${x}`,
        `संख्या ${x + a} − ${a} = ${x} है।`); },
    // 14. shabdik: ghatakar
    (r, d) => { const x = ri(r, 9, 15 + 5 * d), a = ri(r, 2, 8);
      return Q(topicId,
        `किसी संख्या में से ${a} घटाने पर ${x - a} बचता है। मूल संख्या कितनी थी?`,
        `On subtracting ${a} from a number, ${x - a} remains. What was the original number?`,
        `${x}`,
        `मूल संख्या ${x - a} + ${a} = ${x} थी।`); },
    // 15. shabdik: guna + jod
    (r, d) => { const a = ri(r, 2, 3 + d), x = ri(r, 3, 6 + 2 * d), b = ri(r, 2, 9);
      return Q(topicId,
        `एक संख्या के ${a} गुने में ${b} जोड़ने पर ${a * x + b} प्राप्त होता है। वह संख्या कितनी है?`,
        `On adding ${b} to ${a} times a number, ${a * x + b} is obtained. What is that number?`,
        `${x}`,
        `संख्या का ${a} गुना ${a * x + b} − ${b} = ${a * x} है, इसलिए संख्या ${a * x} ÷ ${a} = ${x} है।`); },
    // 16. do kramagat yog, chhoti
    (r, d) => { const x = ri(r, 5, 12 + 4 * d);
      return Q(topicId,
        `दो क्रमागत संख्याओं का योग ${2 * x + 1} है। छोटी संख्या कितनी है?`,
        `The sum of two consecutive numbers is ${2 * x + 1}. What is the smaller number?`,
        `${x}`,
        `छोटी संख्या x मानने पर x + x + 1 = ${2 * x + 1} से 2x = ${2 * x} तथा x = ${x} मिलता है।`); },
    // 17. do kramagat yog, badi
    (r, d) => { const x = ri(r, 6, 14 + 4 * d);
      return Q(topicId,
        `दो क्रमागत पूर्णांकों का योगफल ${2 * x + 1} है। बड़ा पूर्णांक कितना है?`,
        `The sum of two consecutive integers is ${2 * x + 1}. What is the larger integer?`,
        `${x + 1}`,
        `छोटा पूर्णांक x हो तो 2x + 1 = ${2 * x + 1} से x = ${x} मिलता है। बड़ा पूर्णांक ${x} + 1 = ${x + 1} है।`); },
    // 18. teen kramagat yog, beech wali
    (r, d) => { const x = ri(r, 5, 12 + 4 * d);
      return Q(topicId,
        `तीन क्रमागत संख्याओं का योग ${3 * x} है। बीच वाली संख्या कितनी है?`,
        `The sum of three consecutive numbers is ${3 * x}. What is the middle number?`,
        `${x}`,
        `बीच वाली संख्या x हो तो योग 3x = ${3 * x} होता है, इसलिए x = ${3 * x} ÷ 3 = ${x}।`); },
    // 19. umar guna
    (r, d) => { const a = ri(r, 3, 4), x = ri(r, 7, 9 + d);
      return Q(topicId,
        `पिता की उम्र पुत्र की उम्र की ${a} गुनी है। पिता की उम्र ${a * x} वर्ष होने पर पुत्र की उम्र कितने वर्ष है?`,
        `A father's age is ${a} times his son's age. When the father's age is ${a * x} years, how many years old is the son?`,
        `${x}`,
        `पुत्र की उम्र ${a * x} ÷ ${a} = ${x} वर्ष है।`); },
    // 20. umar antar
    (r, d) => { const x = ri(r, 8, 12 + d), a = ri(r, 22, 28);
      return Q(topicId,
        `माता अपनी बेटी से ${a} वर्ष बड़ी है। माता की उम्र ${x + a} वर्ष होने पर बेटी की उम्र कितने वर्ष होगी?`,
        `A mother is ${a} years older than her daughter. When the mother is ${x + a} years old, how many years old will the daughter be?`,
        `${x}`,
        `बेटी की उम्र ${x + a} − ${a} = ${x} वर्ष होगी।`); },
    // 21. umar yog + guna
    (r, d) => { const a = ri(r, 3, 4), x = ri(r, 7, 10 + d);
      return Q(topicId,
        `पिता तथा पुत्र की उम्र का योग ${(a + 1) * x} वर्ष है। पिता की उम्र पुत्र की उम्र की ${a} गुनी होने पर पुत्र की उम्र कितने वर्ष है?`,
        `The sum of the ages of a father and his son is ${(a + 1) * x} years. When the father's age is ${a} times the son's age, how many years old is the son?`,
        `${x}`,
        `पुत्र की उम्र x हो तो x + ${a}x = ${(a + 1) * x} से ${a + 1}x = ${(a + 1) * x} तथा x = ${x} मिलता है।`); },
    // 22. do bhai umar yog-antar, bada
    (r, d) => { const y = ri(r, 7, 11 + d), df = ri(r, 2, 6);
      const s = 2 * y + df;
      return Q(topicId,
        `दो भाइयों की उम्र का योग ${s} वर्ष तथा अंतर ${df} वर्ष है। बड़े भाई की उम्र कितने वर्ष है?`,
        `The sum of the ages of two brothers is ${s} years and the difference is ${df} years. How many years old is the elder brother?`,
        `${y + df}`,
        `बड़े भाई की उम्र (${s} + ${df}) ÷ 2 = ${s + df} ÷ 2 = ${y + df} वर्ष है।`); },
    // 23. do sankhya yog-antar, badi
    (r, d) => { const y = ri(r, 6, 14 + 4 * d), df = ri(r, 2, 8 + d);
      const s = 2 * y + df;
      return Q(topicId,
        `दो संख्याओं का योग ${s} तथा अंतर ${df} है। बड़ी संख्या कितनी है?`,
        `The sum of two numbers is ${s} and their difference is ${df}. What is the larger number?`,
        `${y + df}`,
        `बड़ी संख्या (${s} + ${df}) ÷ 2 = ${s + df} ÷ 2 = ${y + df} है।`); },
    // 24. do sankhya yog-antar, chhoti
    (r, d) => { const y = ri(r, 7, 15 + 4 * d), df = ri(r, 3, 9 + d);
      const s = 2 * y + df;
      return Q(topicId,
        `दो संख्याओं का योगफल ${s} है तथा उनका अंतर ${df} है। छोटी संख्या कितनी होगी?`,
        `The sum of two numbers is ${s} and their difference is ${df}. What will be the smaller number?`,
        `${y}`,
        `छोटी संख्या (${s} − ${df}) ÷ 2 = ${s - df} ÷ 2 = ${y} होगी।`); },
    // 25. aayat parimap, chaudai
    (r, d) => { const w = ri(r, 4, 7 + 2 * d), a = ri(r, 2, 6);
      const p = 2 * (2 * w + a);
      return Q(topicId,
        `एक आयत की लंबाई उसकी चौड़ाई से ${a} सेमी अधिक है। आयत का परिमाप ${p} सेमी होने पर चौड़ाई कितने सेमी है?`,
        `The length of a rectangle is ${a} cm more than its breadth. When the perimeter of the rectangle is ${p} cm, how many cm is the breadth?`,
        `${w}`,
        `चौड़ाई x हो तो परिमाप 2(x + x + ${a}) = ${p} से 4x + ${2 * a} = ${p} तथा x = ${w} मिलता है।`); },
    // 26. aayat parimap, lambai
    (r, d) => { const w = ri(r, 5, 8 + 2 * d), a = ri(r, 3, 7);
      const p = 2 * (2 * w + a);
      return Q(topicId,
        `किसी आयताकार बगीचे की लंबाई चौड़ाई से ${a} मीटर ज़्यादा है तथा चारों ओर की बाड़ ${p} मीटर लंबी है। बगीचे की लंबाई कितने मीटर है?`,
        `The length of a rectangular garden is ${a} metres more than its breadth and the fence around it is ${p} metres long. How many metres is the length of the garden?`,
        `${w + a}`,
        `चौड़ाई x मीटर हो तो 2(x + x + ${a}) = ${p} से x = ${w} मिलता है। लंबाई ${w} + ${a} = ${w + a} मीटर है।`); },
    // 27. tribhuj teesra kon
    (r, d) => { const a = ri(r, 35, 55 + 5 * d), b = ri(r, 40, 60 + 5 * d);
      return Q(topicId,
        `एक त्रिभुज के दो कोण ${a}° तथा ${b}° हैं। तीसरा कोण कितने डिग्री का होगा?`,
        `Two angles of a triangle are ${a} degrees and ${b} degrees. How many degrees will the third angle be?`,
        `${180 - a - b}`,
        `तीनों कोणों का योग 180° होता है। तीसरा कोण 180 − ${a} − ${b} = ${180 - a - b} डिग्री का होगा।`); },
    // 28. samkon tribhuj kon
    (r, d) => { const a = ri(r, 25, 40 + 5 * d);
      return Q(topicId,
        `समकोण त्रिभुज का एक न्यून कोण ${a}° है। दूसरा न्यून कोण कितने डिग्री का है?`,
        `One acute angle of a right-angled triangle is ${a} degrees. How many degrees is the other acute angle?`,
        `${90 - a}`,
        `दोनों न्यून कोणों का योग 90° होता है। दूसरा कोण 90 − ${a} = ${90 - a} डिग्री का है।`); },
    // 29. do-charan kharid: pen
    (r, d) => { const a = ri(r, 2, 4), x = ri(r, 5, 8 + 2 * d), b = ri(r, 10, 20);
      return Q(topicId,
        `${a} पेन तथा एक कॉपी खरीदने पर कुल ${a * x + b} रुपये लगे। कॉपी की कीमत ${b} रुपये होने पर एक पेन की कीमत कितने रुपये है?`,
        `Buying ${a} pens and one notebook cost ${a * x + b} rupees in all. When the notebook costs ${b} rupees, how many rupees does one pen cost?`,
        `${x}`,
        `${a} पेन की कीमत ${a * x + b} − ${b} = ${a * x} रुपये है, इसलिए एक पेन ${a * x} ÷ ${a} = ${x} रुपये का है।`); },
    // 30. ticket + booking shulk
    (r, d) => { const a = ri(r, 3, 5), x = ri(r, 40, 60 + 10 * d), b = ri(r, 20, 50);
      return Q(topicId,
        `${a} टिकटों के साथ ${b} रुपये बुकिंग शुल्क जोड़कर कुल ${a * x + b} रुपये देने पड़े। एक टिकट का दाम कितने रुपये है?`,
        `For ${a} tickets with a booking charge of ${b} rupees added, ${a * x + b} rupees had to be paid in all. How many rupees is the price of one ticket?`,
        `${x}`,
        `टिकटों का कुल दाम ${a * x + b} − ${b} = ${a * x} रुपये है, इसलिए एक टिकट ${a * x} ÷ ${a} = ${x} रुपये का है।`); },
    // 31. bachat mahine
    (r, d) => { const a = ri(r, 200, 300 + 100 * d), t = ri(r, 4, 8 + d);
      return Q(topicId,
        `हर महीने ${a} रुपये बचाकर कुल ${a * t} रुपये जमा हुए। कितने महीनों तक बचत की गई?`,
        `Saving ${a} rupees every month, a total of ${a * t} rupees was collected. For how many months was the saving done?`,
        `${t}`,
        `महीनों की संख्या ${a * t} ÷ ${a} = ${t} है।`); },
    // 32. mithaas baantna, bachche
    (r, d) => { const b = ri(r, 3, 5 + d), x = ri(r, 8, 14 + 3 * d);
      return Q(topicId,
        `${b * x} मिठाइयाँ कुछ बच्चों में बराबर बाँटी गईं तथा हर बच्चे को ${b} मिठाइयाँ मिलीं। बच्चे कुल कितने थे?`,
        `${b * x} sweets were shared equally among some children and every child got ${b} sweets. How many children were there in all?`,
        `${x}`,
        `बच्चों की संख्या ${b * x} ÷ ${b} = ${x} थी।`); },
    // 33. bhinn bhag shabdik
    (r, d) => { const a = pick(r, [2, 3, 4, 5]), k = ri(r, 4, 7 + 2 * d);
      return Q(topicId,
        `किसी संख्या का 1/${a} भाग ${k} है। वह संख्या कितनी है?`,
        `The 1/${a} part of a number is ${k}. What is that number?`,
        `${a * k}`,
        `पूरी संख्या ${k} × ${a} = ${a * k} है।`); },
    // 34. x/2 − x/3 = c
    (r, d) => { const c = ri(r, 2, 4 + d);
      return Q(topicId,
        `समीकरण x/2 − x/3 = ${c} में x का मान कितना है?`,
        `In the equation x/2 − x/3 = ${c}, what is the value of x?`,
        `${6 * c}`,
        `x/2 − x/3 = x/6 होता है। x/6 = ${c} से x = ${c} × 6 = ${6 * c} मिलता है।`); },
    // 35. a(x − b) = c
    (r, d) => { const a = ri(r, 2, 3 + d), x = ri(r, 6, 9 + 2 * d), b = ri(r, 1, 4);
      return Q(topicId,
        `कोष्ठक वाला समीकरण ${a}(x − ${b}) = ${a * (x - b)} दिया है। x कितना होगा?`,
        `The bracket equation ${a}(x − ${b}) = ${a * (x - b)} is given. How much will x be?`,
        `${x}`,
        `x − ${b} का मान ${a * (x - b)} ÷ ${a} = ${x - b} है, इसलिए x = ${x - b} + ${b} = ${x} होगा।`); },
    // 36. x + x/a = b
    (r, d) => { const a = pick(r, [2, 3, 4]), k = ri(r, 3, 5 + 2 * d);
      const x = a * k;
      return Q(topicId,
        `x + x/${a} = ${x + k} समीकरण का हल x कितना है?`,
        `What is the solution x of the equation x + x/${a} = ${x + k}?`,
        `${x}`,
        `x + x/${a} = ${a + 1}x/${a} होता है। ${a + 1}x/${a} = ${x + k} से x = ${x} मिलता है।`); },
    // 37. baayaa paksh maan jaanch
    (r, d) => { const a = ri(r, 2, 3 + d), x = ri(r, 3, 6 + 2 * d), b = ri(r, 1, 9);
      return Q(topicId,
        `समीकरण ${a}x + ${b} = ${a * x + b} में x = ${x} रखने पर बायाँ पक्ष कितना होगा?`,
        `On putting x = ${x} in the equation ${a}x + ${b} = ${a * x + b}, how much will the left side be?`,
        `${a * x + b}`,
        `बायाँ पक्ष ${a} × ${x} + ${b} = ${a * x} + ${b} = ${a * x + b} होगा।`); },
    // 38. x + a = bx
    (r, d) => { const b = ri(r, 2, 4), x = ri(r, 3, 6 + 2 * d);
      const a = (b - 1) * x;
      return Q(topicId,
        `किस संख्या में ${a} जोड़ने पर वही संख्या ${b} गुनी हो जाती है? वह संख्या कितनी है?`,
        `On adding ${a} to which number does the same number become ${b} times itself? What is that number?`,
        `${x}`,
        `संख्या x हो तो x + ${a} = ${b}x से ${a} = ${b - 1}x तथा x = ${a} ÷ ${b - 1} = ${x} मिलता है।`); },
    // 39. umar bhavishya yog
    (r, d) => { const a = ri(r, 3, 4), x = ri(r, 6, 8 + d), t = ri(r, 4, 8);
      const s = (a + 1) * x + 2 * t;
      return Q(topicId,
        `पिता की वर्तमान उम्र पुत्र की उम्र की ${a} गुनी है। ${t} वर्ष बाद दोनों की उम्र का योग ${s} वर्ष होगा। पुत्र की वर्तमान उम्र कितने वर्ष है?`,
        `A father's present age is ${a} times his son's age. After ${t} years, the sum of their ages will be ${s} years. How many years old is the son at present?`,
        `${x}`,
        `पुत्र की उम्र x हो तो ${t} वर्ष बाद योग ${a + 1}x + ${2 * t} = ${s} होगा। इससे ${a + 1}x = ${s - 2 * t} तथा x = ${x} मिलता है।`); },
    // 40. do-ank sankhya ank yog-antar
    (r, d) => { const u = ri(r, 1, 4), df = ri(r, 2, 4);
      const t10 = u + df, num = 10 * t10 + u;
      return Q(topicId,
        `दो अंकों की एक संख्या के अंकों का योग ${t10 + u} है तथा दहाई का अंक इकाई के अंक से ${df} अधिक है। वह संख्या कितनी है?`,
        `The sum of the digits of a two-digit number is ${t10 + u} and the tens digit is ${df} more than the units digit. What is that number?`,
        `${num}`,
        `इकाई अंक (${t10 + u} − ${df}) ÷ 2 = ${u} तथा दहाई अंक ${u} + ${df} = ${t10} है। संख्या ${num} है।`); },
    // 41. sankhya + ulti sankhya
    (r, d) => { const u = ri(r, 1, 3), df = ri(r, 2, 4);
      const t10 = u + df, num = 10 * t10 + u, rev = 10 * u + t10;
      return Q(topicId,
        `दो अंकों की संख्या तथा उसके अंकों को उलटकर बनी संख्या का योग ${num + rev} है। दहाई का अंक इकाई के अंक से ${df} अधिक होने पर मूल संख्या कितनी है?`,
        `The sum of a two-digit number and the number formed by reversing its digits is ${num + rev}. When the tens digit is ${df} more than the units digit, what is the original number?`,
        `${num}`,
        `अंकों का योग ${num + rev} ÷ 11 = ${t10 + u} है। इकाई अंक (${t10 + u} − ${df}) ÷ 2 = ${u} तथा दहाई अंक ${t10} है, इसलिए संख्या ${num} है।`); },
    // 42. doori = chal × samay, samay agyaat
    (r, d) => { const v = ri(r, 30, 40 + 10 * d), t = ri(r, 2, 4 + d);
      return Q(topicId,
        `एक बस ${v} किमी प्रति घंटा की चाल से चलकर ${v * t} किमी दूरी तय करती है। बस को कितने घंटे लगे?`,
        `A bus travelling at a speed of ${v} km per hour covers a distance of ${v * t} km. How many hours did the bus take?`,
        `${t}`,
        `समय दूरी ÷ चाल = ${v * t} ÷ ${v} = ${t} घंटे लगा।`); },
    // 43. aayat kshetrafal se lambai
    (r, d) => { const w = ri(r, 4, 6 + 2 * d), l = w + ri(r, 3, 6 + d);
      return Q(topicId,
        `एक आयत की चौड़ाई ${w} सेमी तथा क्षेत्रफल ${w * l} वर्ग सेमी है। आयत की लंबाई कितने सेमी है?`,
        `The breadth of a rectangle is ${w} cm and its area is ${w * l} square cm. How many cm is the length of the rectangle?`,
        `${l}`,
        `लंबाई क्षेत्रफल ÷ चौड़ाई = ${w * l} ÷ ${w} = ${l} सेमी है।`); },
    // 44. varg parimap se bhuja
    (r, d) => { const s = ri(r, 6, 10 + 4 * d * m);
      return Q(topicId,
        `एक वर्ग का परिमाप ${4 * s} सेमी है। वर्ग की एक भुजा कितने सेमी लंबी है?`,
        `The perimeter of a square is ${4 * s} cm. How many cm long is one side of the square?`,
        `${s}`,
        `भुजा ${4 * s} ÷ 4 = ${s} सेमी लंबी है।`); },
  ];
}

// ----------------------------------------------------------------
// RATIO: anupaat saral, baantna, samanupaat, ekik niyam, map scale.
// ----------------------------------------------------------------
function ratioSkill(topicId: string, cls: number): TestTemplate[] {
  const m = cls <= 5 ? 1 : cls <= 8 ? 2 : 3;
  return [
    // 1. anupaat saral roop
    (r, d) => { const p = ri(r, 2, 5), q = p + ri(r, 1, 4), k = ri(r, 3, 5 + 2 * d);
      return Q(topicId,
        `अनुपात ${p * k} : ${q * k} का सबसे सरल रूप कितना है?`,
        `What is the simplest form of the ratio ${p * k} : ${q * k}?`,
        ratio(p, q),
        `दोनों संख्याओं को ${gcd(p * k, q * k)} से भाग देने पर ${p * k} ÷ ${gcd(p * k, q * k)} = ${(p * k) / gcd(p * k, q * k)} तथा ${q * k} ÷ ${gcd(p * k, q * k)} = ${(q * k) / gcd(p * k, q * k)} मिलता है। सरल रूप ${ratio(p, q)} है।`); },
    // 2. rupayon ka anupaat saral
    (r, d) => { const p = ri(r, 2, 4), q = ri(r, 3, 6), k = ri(r, 20, 40 + 10 * d);
      return Q(topicId,
        `₹${p * k} तथा ₹${q * k} का अनुपात सरल रूप में कितना होगा?`,
        `What will be the ratio of ₹${p * k} and ₹${q * k} in simplest form?`,
        ratio(p, q),
        `दोनों राशियों को ${k} से भाग देने पर अनुपात ${p} : ${q} अर्थात सरल रूप ${ratio(p, q)} होगा।`); },
    // 3. anupaat + yog, badi sankhya
    (r, d) => { const p = ri(r, 2, 4), q = p + ri(r, 1, 3), k = ri(r, 3, 5 + 2 * d);
      return Q(topicId,
        `दो संख्याएँ ${p} : ${q} के अनुपात में हैं तथा उनका योग ${(p + q) * k} है। बड़ी संख्या कितनी है?`,
        `Two numbers are in the ratio ${p} : ${q} and their sum is ${(p + q) * k}. What is the larger number?`,
        `${q * k}`,
        `कुल भाग ${p} + ${q} = ${p + q} हैं। एक भाग ${(p + q) * k} ÷ ${p + q} = ${k} है, इसलिए बड़ी संख्या ${q} × ${k} = ${q * k} है।`); },
    // 4. anupaat + yog, chhoti sankhya
    (r, d) => { const p = ri(r, 2, 4), q = p + ri(r, 2, 4), k = ri(r, 3, 6 + 2 * d);
      return Q(topicId,
        `दो संख्याओं का अनुपात ${p} : ${q} है तथा दोनों का योगफल ${(p + q) * k} है। छोटी संख्या कितनी होगी?`,
        `The ratio of two numbers is ${p} : ${q} and the sum of both is ${(p + q) * k}. What will be the smaller number?`,
        `${p * k}`,
        `कुल भाग ${p + q} हैं। एक भाग ${(p + q) * k} ÷ ${p + q} = ${k} है, इसलिए छोटी संख्या ${p} × ${k} = ${p * k} होगी।`); },
    // 5. anupaat + antar, badi sankhya
    (r, d) => { const p = ri(r, 2, 5), q = p + ri(r, 1, 3), k = ri(r, 4, 7 + 2 * d);
      return Q(topicId,
        `दो संख्याएँ ${p} : ${q} के अनुपात में हैं तथा उनका अंतर ${(q - p) * k} है। बड़ी संख्या कितनी है?`,
        `Two numbers are in the ratio ${p} : ${q} and their difference is ${(q - p) * k}. What is the larger number?`,
        `${q * k}`,
        `भागों का अंतर ${q} − ${p} = ${q - p} है। एक भाग ${(q - p) * k} ÷ ${q - p} = ${k} है, इसलिए बड़ी संख्या ${q} × ${k} = ${q * k} है।`); },
    // 6. rakam baantna, bada hissa
    (r, d) => { const p = ri(r, 2, 4), q = p + ri(r, 1, 3),
        k = ri(r, 50, 100 + 50 * d);
      return Q(topicId,
        `₹${(p + q) * k} दो भाइयों में ${p} : ${q} के अनुपात में बाँटे गए। बड़े हिस्से में कितने रुपये आए?`,
        `₹${(p + q) * k} was shared between two brothers in the ratio ${p} : ${q}. How many rupees came in the larger share?`,
        `${q * k}`,
        `कुल भाग ${p + q} हैं। एक भाग ${(p + q) * k} ÷ ${p + q} = ${k} रुपये है, इसलिए बड़ा हिस्सा ${q} × ${k} = ${q * k} रुपये है।`); },
    // 7. rakam baantna, chhota hissa
    (r, d) => { const p = ri(r, 2, 4), q = p + ri(r, 2, 4),
        k = ri(r, 40, 80 + 40 * d);
      return Q(topicId,
        `₹${(p + q) * k} की राशि दो बहनों में ${p} : ${q} के अनुपात में बाँटी गई। छोटा हिस्सा कितने रुपये का होगा?`,
        `A sum of ₹${(p + q) * k} was shared between two sisters in the ratio ${p} : ${q}. How many rupees will the smaller share be?`,
        `${p * k}`,
        `कुल भाग ${p + q} हैं। एक भाग ${(p + q) * k} ÷ ${p + q} = ${k} रुपये है, इसलिए छोटा हिस्सा ${p} × ${k} = ${p * k} रुपये होगा।`); },
    // 8. teen hisse baantna, beech wala
    (r, d) => { const a = ri(r, 1, 3), b = a + ri(r, 1, 2), c = b + ri(r, 1, 3),
        k = ri(r, 20, 40 + 20 * d);
      return Q(topicId,
        `₹${(a + b + c) * k} तीन मित्रों में ${a} : ${b} : ${c} के अनुपात में बाँटे गए। बीच वाले मित्र को कितने रुपये मिले?`,
        `₹${(a + b + c) * k} was shared among three friends in the ratio ${a} : ${b} : ${c}. How many rupees did the middle friend get?`,
        `${b * k}`,
        `कुल भाग ${a} + ${b} + ${c} = ${a + b + c} हैं। एक भाग ${(a + b + c) * k} ÷ ${a + b + c} = ${k} रुपये है, इसलिए बीच वाले को ${b} × ${k} = ${b * k} रुपये मिले।`); },
    // 9. samanupaat a:b = c:x
    (r, d) => { const a = ri(r, 2, 5), b = ri(r, 3, 7), k = ri(r, 2, 3 + d);
      return Q(topicId,
        `यदि ${a} : ${b} = ${a * k} : x है, तो x का मान कितना है?`,
        `If ${a} : ${b} = ${a * k} : x, what is the value of x?`,
        `${b * k}`,
        `पहली संख्या ${a} से ${a * k} हुई, अर्थात ${k} गुनी हुई। इसलिए x = ${b} × ${k} = ${b * k} है।`); },
    // 10. samanupaat a:x = c:d
    (r, d) => { const a = ri(r, 2, 5), c = a * ri(r, 2, 3), x = ri(r, 3, 7);
      const dd = x * (c / a);
      return Q(topicId,
        `${a} : x = ${c} : ${dd} होने पर x कितना होगा?`,
        `When ${a} : x = ${c} : ${dd}, how much will x be?`,
        `${x}`,
        `${a} से ${c} बनने में ${c / a} गुना हुआ, इसलिए ${dd} ÷ ${c / a} = ${x} अर्थात x = ${x} होगा।`); },
    // 11. samanupaat x:b = c:d
    (r, d) => { const b = ri(r, 2, 5), k = ri(r, 2, 3 + d), c = k * ri(r, 2, 5);
      return Q(topicId,
        `x : ${b} = ${c} : ${b * k} हो, तो x का मान कितना है?`,
        `If x : ${b} = ${c} : ${b * k}, what is the value of x?`,
        `${c / k}`,
        `दूसरी संख्या ${b} से ${b * k} हुई, अर्थात ${k} गुनी हुई। इसलिए x = ${c} ÷ ${k} = ${c / k} है।`); },
    // 12. map scale: map se asal doori km
    (r, d) => { const s = pick(r, [5, 10, 20, 25]), cm = ri(r, 3, 6 + d);
      return Q(topicId,
        `एक मानचित्र में 1 सेमी दूरी असली ${s} किमी के बराबर है। मानचित्र में दो गाँवों के बीच ${cm} सेमी दूरी होने पर असली दूरी कितने किमी होगी?`,
        `On a map, 1 cm stands for ${s} km in reality. When the distance between two villages on the map is ${cm} cm, how many km will the real distance be?`,
        `${s * cm}`,
        `असली दूरी ${cm} × ${s} = ${s * cm} किमी होगी।`); },
    // 13. map scale ulta: asal se map cm
    (r, d) => { const s = pick(r, [4, 5, 8, 10]), cm = ri(r, 3, 7 + d);
      return Q(topicId,
        `मानचित्र का पैमाना 1 सेमी = ${s} किमी है। असली दूरी ${s * cm} किमी होने पर मानचित्र में दूरी कितने सेमी दिखेगी?`,
        `The scale of a map is 1 cm = ${s} km. When the real distance is ${s * cm} km, how many cm will the distance appear on the map?`,
        `${cm}`,
        `मानचित्र की दूरी ${s * cm} ÷ ${s} = ${cm} सेमी दिखेगी।`); },
    // 14. ekik niyam: pen daam
    (r, d) => { const a = ri(r, 3, 6), u = ri(r, 5, 8 + d), c = a + ri(r, 2, 6);
      return Q(topicId,
        `${a} पेनों का दाम ₹${a * u} है। उसी हिसाब से ${c} पेनों का दाम कितने रुपये होगा?`,
        `The price of ${a} pens is ₹${a * u}. At the same rate, how many rupees will ${c} pens cost?`,
        `${c * u}`,
        `एक पेन का दाम ${a * u} ÷ ${a} = ${u} रुपये है। ${c} पेनों का दाम ${c} × ${u} = ${c * u} रुपये होगा।`); },
    // 15. ekik ulta: rupayon me pen
    (r, d) => { const u = ri(r, 4, 7 + d), a = ri(r, 4, 8), c = a + ri(r, 3, 7);
      return Q(topicId,
        `₹${a * u} में ${a} पेंसिलें मिलती हैं। ₹${c * u} में कितनी पेंसिलें मिलेंगी?`,
        `${a} pencils are available for ₹${a * u}. How many pencils will be available for ₹${c * u}?`,
        `${c}`,
        `एक पेंसिल का दाम ${a * u} ÷ ${a} = ${u} रुपये है। ₹${c * u} में ${c * u} ÷ ${u} = ${c} पेंसिलें मिलेंगी।`); },
    // 16. mazdoor-din ulta anupaat
    (r, d) => { const a = pick(r, [4, 6, 8, 10, 12]), b = ri(r, 6, 12);
      const c = a / 2;
      return Q(topicId,
        `${a} मज़दूर एक काम ${b} दिनों में पूरा करते हैं। उसी काम को ${c} मज़दूर कितने दिनों में पूरा करेंगे?`,
        `${a} workers finish a job in ${b} days. In how many days will ${c} workers finish the same job?`,
        `${2 * b}`,
        `मज़दूर आधे होने पर दिन दोगुने लगेंगे। ${c} मज़दूर काम ${b} × 2 = ${2 * b} दिनों में पूरा करेंगे।`); },
    // 17. khana din ulta
    (r, d) => { const a = pick(r, [20, 24, 30, 40]), days = ri(r, 8, 15);
      const c = a / 2;
      return Q(topicId,
        `एक छात्रावास में ${a} छात्रों के लिए ${days} दिनों का खाना है। छात्र घटकर ${c} रह जाने पर वही खाना कितने दिनों चलेगा?`,
        `In a hostel, there is food for ${a} students for ${days} days. When the students reduce to ${c}, for how many days will the same food last?`,
        `${2 * days}`,
        `छात्र आधे होने पर खाना दोगुने दिनों चलेगा: ${days} × 2 = ${2 * days} दिनों तक।`); },
    // 18. mishran doodh
    (r, d) => { const p = ri(r, 3, 5), q = ri(r, 1, 3), k = ri(r, 2, 3 + d);
      return Q(topicId,
        `दूध तथा पानी का मिश्रण ${p} : ${q} के अनुपात में है। कुल मिश्रण ${(p + q) * k} लीटर होने पर उसमें दूध कितने लीटर है?`,
        `A mixture of milk and water is in the ratio ${p} : ${q}. When the total mixture is ${(p + q) * k} litres, how many litres of milk are in it?`,
        `${p * k}`,
        `कुल भाग ${p + q} हैं। एक भाग ${(p + q) * k} ÷ ${p + q} = ${k} लीटर है, इसलिए दूध ${p} × ${k} = ${p * k} लीटर है।`); },
    // 19. mishran paani
    (r, d) => { const p = ri(r, 4, 6), q = ri(r, 1, 3), k = ri(r, 2, 4 + d);
      return Q(topicId,
        `एक बर्तन में दूध व पानी ${p} : ${q} के अनुपात में मिले हैं। कुल मात्रा ${(p + q) * k} लीटर होने पर पानी की मात्रा कितने लीटर होगी?`,
        `In a vessel, milk and water are mixed in the ratio ${p} : ${q}. When the total quantity is ${(p + q) * k} litres, how many litres will the quantity of water be?`,
        `${q * k}`,
        `कुल भाग ${p + q} हैं। एक भाग ${(p + q) * k} ÷ ${p + q} = ${k} लीटर है, इसलिए पानी ${q} × ${k} = ${q * k} लीटर होगा।`); },
    // 20. ladke-ladkiya anupaat
    (r, d) => { const p = ri(r, 2, 4), q = ri(r, 2, 4), k = ri(r, 4, 6 + d);
      return Q(topicId,
        `एक समूह में लड़कों तथा लड़कियों का अनुपात ${p} : ${q} है। समूह में कुल ${(p + q) * k} बच्चे होने पर लड़कियाँ कितनी हैं?`,
        `In a group, the ratio of boys to girls is ${p} : ${q}. When there are ${(p + q) * k} children in the group in all, how many girls are there?`,
        `${q * k}`,
        `कुल भाग ${p + q} हैं। एक भाग ${(p + q) * k} ÷ ${p + q} = ${k} बच्चे है, इसलिए लड़कियाँ ${q} × ${k} = ${q * k} हैं।`); },
    // 21. aayat lambai:chaudai parimap
    (r, d) => { const p = ri(r, 3, 5), q = ri(r, 2, 3), k = ri(r, 2, 3 + d);
      const per = 2 * (p + q) * k;
      return Q(topicId,
        `एक आयत की लंबाई तथा चौड़ाई का अनुपात ${p} : ${q} है तथा उसका परिमाप ${per} सेमी है। आयत की लंबाई कितने सेमी है?`,
        `The ratio of the length and breadth of a rectangle is ${p} : ${q} and its perimeter is ${per} cm. How many cm is the length of the rectangle?`,
        `${p * k}`,
        `लंबाई व चौड़ाई का योग ${per} ÷ 2 = ${per / 2} सेमी है। कुल भाग ${p + q} हैं, एक भाग ${per / 2} ÷ ${p + q} = ${k} सेमी है, इसलिए लंबाई ${p} × ${k} = ${p * k} सेमी है।`); },
    // 22. tribhuj bhuja anupaat parimap
    (r, d) => { const t = pick(r, [[3, 4, 5], [5, 6, 7], [4, 5, 6], [6, 8, 10]] as const);
      const k = ri(r, 2, 3 + d), per = (t[0] + t[1] + t[2]) * k;
      return Q(topicId,
        `एक त्रिभुज की भुजाएँ ${t[0]} : ${t[1]} : ${t[2]} के अनुपात में हैं तथा उसका परिमाप ${per} सेमी है। सबसे लंबी भुजा कितने सेमी है?`,
        `The sides of a triangle are in the ratio ${t[0]} : ${t[1]} : ${t[2]} and its perimeter is ${per} cm. How many cm is the longest side?`,
        `${t[2] * k}`,
        `कुल भाग ${t[0] + t[1] + t[2]} हैं। एक भाग ${per} ÷ ${t[0] + t[1] + t[2]} = ${k} सेमी है, इसलिए सबसे लंबी भुजा ${t[2]} × ${k} = ${t[2] * k} सेमी है।`); },
    // 23. umar anupaat yog, bada
    (r, d) => { const p = ri(r, 2, 3), q = p + ri(r, 1, 2), k = ri(r, 4, 6 + d);
      return Q(topicId,
        `दो बहनों की उम्र का अनुपात ${p} : ${q} है तथा दोनों की उम्र का योग ${(p + q) * k} वर्ष है। बड़ी बहन की उम्र कितने वर्ष है?`,
        `The ratio of the ages of two sisters is ${p} : ${q} and the sum of their ages is ${(p + q) * k} years. How many years old is the elder sister?`,
        `${q * k}`,
        `कुल भाग ${p + q} हैं। एक भाग ${(p + q) * k} ÷ ${p + q} = ${k} वर्ष है, इसलिए बड़ी बहन की उम्र ${q} × ${k} = ${q * k} वर्ष है।`); },
    // 24. varg bhuja anupaat se kshetrafal anupaat
    (r, d) => { const a = ri(r, 2, 4), b = a + ri(r, 1, 3);
      return Q(topicId,
        `दो वर्गों की भुजाओं का अनुपात ${a} : ${b} है। उनके क्षेत्रफलों का अनुपात सरल रूप में कितना होगा?`,
        `The ratio of the sides of two squares is ${a} : ${b}. What will be the ratio of their areas in simplest form?`,
        ratio(a * a, b * b),
        `क्षेत्रफल भुजा के वर्ग के अनुपात में होते हैं: ${a * a} : ${b * b}, अर्थात सरल रूप ${ratio(a * a, b * b)} होगा।`); },
    // 25. ghan bhuja anupaat se aayatan anupaat
    (r, d) => { const a = ri(r, 1, 3), b = a + ri(r, 1, 2);
      return Q(topicId,
        `दो घनों की कोर का अनुपात ${a} : ${b} है। उनके आयतनों का अनुपात सरल रूप में कितना है?`,
        `The ratio of the edges of two cubes is ${a} : ${b}. What is the ratio of their volumes in simplest form?`,
        ratio(a ** 3, b ** 3),
        `आयतन कोर के घन के अनुपात में होते हैं: ${a ** 3} : ${b ** 3}, अर्थात सरल रूप ${ratio(a ** 3, b ** 3)} है।`); },
    // 26. recipe cheeni
    (r, d) => { const a = ri(r, 4, 6), u = ri(r, 40, 60), c = a * ri(r, 2, 3);
      return Q(topicId,
        `${a} लोगों के लिए खीर बनाने में ${a * u} ग्राम चीनी लगती है। ${c} लोगों के लिए कितने ग्राम चीनी लगेगी?`,
        `Making kheer for ${a} people needs ${a * u} grams of sugar. How many grams of sugar will be needed for ${c} people?`,
        `${c * u}`,
        `एक व्यक्ति के लिए चीनी ${a * u} ÷ ${a} = ${u} ग्राम है। ${c} लोगों के लिए ${c} × ${u} = ${c * u} ग्राम चीनी लगेगी।`); },
    // 27. recipe ulta log
    (r, d) => { const u = ri(r, 50, 80), a = ri(r, 4, 8), c = a + ri(r, 4, 8);
      return Q(topicId,
        `${a * u} ग्राम आटे से ${a} रोटियाँ बनती हैं। ${c * u} ग्राम आटे से कितनी रोटियाँ बनेंगी?`,
        `${a} rotis are made from ${a * u} grams of flour. How many rotis will be made from ${c * u} grams of flour?`,
        `${c}`,
        `एक रोटी के लिए आटा ${a * u} ÷ ${a} = ${u} ग्राम लगता है। ${c * u} ग्राम से ${c * u} ÷ ${u} = ${c} रोटियाँ बनेंगी।`); },
    // 28. rang mishran
    (r, d) => { const p = ri(r, 2, 4), q = ri(r, 1, 3), k = ri(r, 2, 4 + d);
      return Q(topicId,
        `लाल तथा नीले रंग को ${p} : ${q} के अनुपात में मिलाकर ${(p + q) * k} लीटर रंग तैयार किया गया। उसमें नीला रंग कितने लीटर है?`,
        `Red and blue paint were mixed in the ratio ${p} : ${q} to prepare ${(p + q) * k} litres of paint. How many litres of blue paint are in it?`,
        `${q * k}`,
        `कुल भाग ${p + q} हैं। एक भाग ${(p + q) * k} ÷ ${p + q} = ${k} लीटर है, इसलिए नीला रंग ${q} × ${k} = ${q * k} लीटर है।`); },
    // 29. ek hissa diya kul rakam
    (r, d) => { const p = ri(r, 2, 4), q = p + ri(r, 1, 3), k = ri(r, 60, 100 + 40 * d);
      return Q(topicId,
        `एक राशि ${p} : ${q} के अनुपात में बाँटी गई तथा एक भाग का मान ₹${k} है। कुल राशि कितने रुपये थी?`,
        `A sum was shared in the ratio ${p} : ${q} and the value of one part is ₹${k}. How many rupees was the total sum?`,
        `${(p + q) * k}`,
        `कुल भाग ${p} + ${q} = ${p + q} हैं। कुल राशि ${p + q} × ${k} = ${(p + q) * k} रुपये थी।`); },
    // 30. hissa antar diya kul rakam
    (r, d) => { const p = ri(r, 2, 4), q = p + ri(r, 1, 3), k = ri(r, 50, 90 + 30 * d);
      return Q(topicId,
        `दो मित्रों में राशि ${p} : ${q} के अनुपात में बाँटी गई तथा दोनों के हिस्सों का अंतर ₹${(q - p) * k} है। कुल राशि कितने रुपये है?`,
        `A sum was shared between two friends in the ratio ${p} : ${q} and the difference of their shares is ₹${(q - p) * k}. How many rupees is the total sum?`,
        `${(p + q) * k}`,
        `भागों का अंतर ${q - p} है, इसलिए एक भाग ${(q - p) * k} ÷ ${q - p} = ${k} रुपये है। कुल भाग ${p + q} हैं, इसलिए कुल राशि ${p + q} × ${k} = ${(p + q) * k} रुपये है।`); },
    // 31. dono me jodne par naya anupaat
    (r, d) => { const p = ri(r, 2, 4), q = p + ri(r, 2, 4),
        k = ri(r, 3, 5 + d), c = ri(r, 2, 6);
      return Q(topicId,
        `दो संख्याएँ ${p} : ${q} के अनुपात में हैं तथा छोटी संख्या ${p * k} है। दोनों संख्याओं में ${c} जोड़ने पर नया अनुपात सरल रूप में कितना होगा?`,
        `Two numbers are in the ratio ${p} : ${q} and the smaller number is ${p * k}. On adding ${c} to both numbers, what will be the new ratio in simplest form?`,
        ratio(p * k + c, q * k + c),
        `संख्याएँ ${p * k} तथा ${q * k} हैं। ${c} जोड़ने पर संख्याएँ ${p * k + c} तथा ${q * k + c} होती हैं, जिनका सरल अनुपात ${ratio(p * k + c, q * k + c)} होगा।`); },
    // 32. ulta anupaat
    (r, d) => { const p = ri(r, 3, 6), q = ri(r, 2, 5), k = ri(r, 2, 4 + d);
      return Q(topicId,
        `अनुपात ${p * k} : ${q * k} का उलटा अनुपात सरल रूप में कितना है?`,
        `What is the inverse ratio of the ratio ${p * k} : ${q * k} in simplest form?`,
        ratio(q, p),
        `उलटा अनुपात ${q * k} : ${p * k} होता है, जिसका सरल रूप ${ratio(q, p)} है।`); },
    // 33. bhinn ko anupaat
    (r, d) => { const q = ri(r, 3, 8), p = ri(r, 1, q - 1);
      return Q(topicId,
        `भिन्न ${p}/${q} को अनुपात के सरल रूप में लिखने पर कितना मिलेगा?`,
        `On writing the fraction ${p}/${q} as a ratio in simplest form, what will be obtained?`,
        ratio(p, q),
        `भिन्न ${p}/${q} का अनुपात रूप ${p} : ${q} है, अर्थात सरल रूप ${ratio(p, q)} मिलेगा।`); },
    // 34. ekik chawal
    (r, d) => { const a = ri(r, 3, 5), u = ri(r, 30, 40 + 5 * d), c = a + ri(r, 2, 5);
      return Q(topicId,
        `${a} किग्रा चावल का दाम ₹${a * u} है। ${c} किग्रा चावल का दाम कितने रुपये होगा?`,
        `The price of ${a} kg of rice is ₹${a * u}. How many rupees will ${c} kg of rice cost?`,
        `${c * u}`,
        `एक किग्रा चावल का दाम ${a * u} ÷ ${a} = ${u} रुपये है। ${c} किग्रा का दाम ${c} × ${u} = ${c * u} रुपये होगा।`); },
    // 35. petrol doori
    (r, d) => { const a = ri(r, 2, 4), u = ri(r, 12, 18), c = a + ri(r, 3, 6);
      return Q(topicId,
        `एक कार ${a} लीटर पेट्रोल में ${a * u} किमी चलती है। ${c} लीटर पेट्रोल में कार कितने किमी चलेगी?`,
        `A car runs ${a * u} km on ${a} litres of petrol. How many km will the car run on ${c} litres of petrol?`,
        `${c * u}`,
        `एक लीटर में कार ${a * u} ÷ ${a} = ${u} किमी चलती है। ${c} लीटर में ${c} × ${u} = ${c * u} किमी चलेगी।`); },
    // 36. petrol ulta litre
    (r, d) => { const u = ri(r, 12, 20), a = ri(r, 3, 6), c = a + ri(r, 4, 8);
      return Q(topicId,
        `एक मोटरसाइकिल 1 लीटर पेट्रोल में ${u} किमी चलती है। ${c * u} किमी चलने के लिए कितने लीटर पेट्रोल लगेगा?`,
        `A motorcycle runs ${u} km on 1 litre of petrol. How many litres of petrol will be needed to run ${c * u} km?`,
        `${c}`,
        `पेट्रोल ${c * u} ÷ ${u} = ${c} लीटर लगेगा।`); },
    // 37. nal paani samay
    (r, d) => { const a = ri(r, 4, 8), u = ri(r, 6, 10 + d), c = a + ri(r, 4, 8);
      return Q(topicId,
        `एक नल ${a} मिनट में ${a * u} लीटर पानी भरता है। ${c} मिनट में नल कितने लीटर पानी भरेगा?`,
        `A tap fills ${a * u} litres of water in ${a} minutes. How many litres of water will the tap fill in ${c} minutes?`,
        `${c * u}`,
        `एक मिनट में पानी ${a * u} ÷ ${a} = ${u} लीटर भरता है। ${c} मिनट में ${c} × ${u} = ${c * u} लीटर पानी भरेगा।`); },
    // 38. majdoori din
    (r, d) => { const a = ri(r, 3, 6), u = ri(r, 250, 350 + 50 * d), c = a + ri(r, 2, 6);
      return Q(topicId,
        `एक मज़दूर को ${a} दिनों की मज़दूरी ₹${a * u} मिलती है। ${c} दिनों की मज़दूरी कितने रुपये मिलेगी?`,
        `A worker gets ₹${a * u} as wages for ${a} days. How many rupees will he get as wages for ${c} days?`,
        `${c * u}`,
        `एक दिन की मज़दूरी ${a * u} ÷ ${a} = ${u} रुपये है। ${c} दिनों की मज़दूरी ${c} × ${u} = ${c * u} रुपये मिलेगी।`); },
    // 39. map scale meter
    (r, d) => { const s = pick(r, [2, 4, 5, 10]), cm = ri(r, 4, 8 + d);
      return Q(topicId,
        `एक नक्शे में 1 सेमी असली ${s} मीटर को दर्शाता है। नक्शे में किसी कमरे की लंबाई ${cm} सेमी होने पर असली लंबाई कितने मीटर होगी?`,
        `In a drawing, 1 cm represents ${s} metres in reality. When the length of a room in the drawing is ${cm} cm, how many metres will the real length be?`,
        `${s * cm}`,
        `असली लंबाई ${cm} × ${s} = ${s * cm} मीटर होगी।`); },
    // 40. photo bada karna samanupaat
    (r, d) => { const p = ri(r, 3, 5), q = ri(r, 2, 4), k = ri(r, 2, 3 + d);
      return Q(topicId,
        `एक फोटो की लंबाई तथा चौड़ाई का अनुपात ${p} : ${q} है। फोटो को बड़ा करके लंबाई ${p * k} सेमी करने पर चौड़ाई कितने सेमी होगी?`,
        `The ratio of the length and breadth of a photo is ${p} : ${q}. On enlarging the photo so that the length becomes ${p * k} cm, how many cm will the breadth be?`,
        `${q * k}`,
        `लंबाई ${p} से ${p * k} हुई, अर्थात ${k} गुनी हुई। चौड़ाई भी ${k} गुनी होगी: ${q} × ${k} = ${q * k} सेमी।`); },
    // 41. saaya samanupaat ped unchai
    (r, d) => { const h = ri(r, 2, 4), sh = ri(r, 3, 5), k = ri(r, 2, 3 + d);
      return Q(topicId,
        `${h} मीटर ऊँचे खंभे की परछाईं ${sh} मीटर लंबी है। उसी समय एक पेड़ की परछाईं ${sh * k} मीटर होने पर पेड़ की ऊँचाई कितने मीटर होगी?`,
        `The shadow of a ${h} metre high pole is ${sh} metres long. At the same time, when the shadow of a tree is ${sh * k} metres, how many metres will the height of the tree be?`,
        `${h * k}`,
        `परछाईं ${sh} से ${sh * k} मीटर हुई, अर्थात ${k} गुनी हुई। पेड़ की ऊँचाई ${h} × ${k} = ${h * k} मीटर होगी।`); },
    // 42. mithaas anupaat baantna
    (r, d) => { const p = ri(r, 2, 4), q = p + ri(r, 1, 3), k = ri(r, 4, 6 + 2 * d);
      return Q(topicId,
        `${(p + q) * k} मिठाइयाँ दो बच्चों में ${p} : ${q} के अनुपात में बाँटी गईं। छोटे हिस्से वाले बच्चे को कितनी मिठाइयाँ मिलीं?`,
        `${(p + q) * k} sweets were shared between two children in the ratio ${p} : ${q}. How many sweets did the child with the smaller share get?`,
        `${p * k}`,
        `कुल भाग ${p + q} हैं। एक भाग ${(p + q) * k} ÷ ${p + q} = ${k} मिठाइयाँ है, इसलिए छोटे हिस्से में ${p} × ${k} = ${p * k} मिठाइयाँ मिलीं।`); },
    // 43. varg parimap anupaat se bhuja anupaat
    (r, d) => { const a = ri(r, 2, 5), b = a + ri(r, 1, 3), k = ri(r, 2, 4);
      return Q(topicId,
        `दो वर्गों के परिमापों का अनुपात ${a * k} : ${b * k} है। उनकी भुजाओं का अनुपात सरल रूप में कितना होगा?`,
        `The ratio of the perimeters of two squares is ${a * k} : ${b * k}. What will be the ratio of their sides in simplest form?`,
        ratio(a, b),
        `भुजाओं का अनुपात परिमापों के अनुपात के बराबर होता है, अर्थात सरल रूप ${ratio(a, b)} होगा।`); },
    // 44. chal anupaat doori-samay
    (r, d) => { const v = ri(r, 30, 50), t = ri(r, 2, 4);
      const v2 = v - ri(r, 10, 15);
      return Q(topicId,
        `एक ट्रेन ${t} घंटे में ${v * t} किमी तथा एक बस ${t} घंटे में ${v2 * t} किमी चलती है। ट्रेन तथा बस की चाल का अनुपात सरल रूप में कितना है?`,
        `A train runs ${v * t} km in ${t} hours and a bus runs ${v2 * t} km in ${t} hours. What is the ratio of the speeds of the train and the bus in simplest form?`,
        ratio(v, v2),
        `ट्रेन की चाल ${v * t} ÷ ${t} = ${v} किमी प्रति घंटा तथा बस की चाल ${v2 * t} ÷ ${t} = ${v2} किमी प्रति घंटा है। चाल का सरल अनुपात ${ratio(v, v2)} है।`); },
  ];
}

// ----------------------------------------------------------------
// PERCENT: pratishat nikaalna, vriddhi/kami, chhoot, labh-haani.
// ----------------------------------------------------------------
function percent(topicId: string, cls: number): TestTemplate[] {
  const m = cls <= 5 ? 1 : cls <= 8 ? 2 : 3;
  const PCT = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80] as const;
  return [
    // 1. a ka b%
    (r, d) => { const b = pick(r, PCT), a = 20 * ri(r, 3, 6 + 3 * d);
      return Q(topicId,
        `${a} का ${b}% कितना है?`,
        `What is ${b}% of ${a}?`,
        `${(a * b) / 100}`,
        `${a} का ${b}% अर्थात ${a} × ${b} ÷ 100 = ${(a * b) / 100} है।`); },
    // 2. chhoot rakam
    (r, d) => { const b = pick(r, [10, 15, 20, 25, 30, 40]),
        a = 100 * ri(r, 2, 4 + 2 * d);
      return Q(topicId,
        `₹${a} की कमीज़ पर ${b}% छूट मिल रही है। छूट की राशि कितने रुपये है?`,
        `A discount of ${b}% is available on a shirt costing ₹${a}. How many rupees is the discount amount?`,
        `${(a * b) / 100}`,
        `छूट ${a} × ${b} ÷ 100 = ${(a * b) / 100} रुपये है।`); },
    // 3. chhoot ke baad daam
    (r, d) => { const b = pick(r, [10, 20, 25, 30, 40, 50]),
        a = 100 * ri(r, 3, 6 + 2 * d);
      return Q(topicId,
        `₹${a} वाले जूते पर ${b}% छूट मिलने के बाद जूते का दाम कितने रुपये रह जाएगा?`,
        `After getting a discount of ${b}% on shoes costing ₹${a}, how many rupees will the price of the shoes remain?`,
        `${a - (a * b) / 100}`,
        `छूट ${a} × ${b} ÷ 100 = ${(a * b) / 100} रुपये है। दाम ${a} − ${(a * b) / 100} = ${a - (a * b) / 100} रुपये रह जाएगा।`); },
    // 4. ank pratishat
    (r, d) => { const total = pick(r, [50, 100, 200]),
        b = pick(r, [40, 50, 60, 70, 80, 90]);
      const got = (total * b) / 100;
      return Q(topicId,
        `एक विद्यार्थी को कुल ${total} अंकों में से ${got} अंक मिले। उसे कितने प्रतिशत अंक मिले?`,
        `A student got ${got} marks out of a total of ${total} marks. What percentage of marks did he get?`,
        `${b}%`,
        `प्रतिशत अंक ${got} ÷ ${total} × 100 = ${b}% मिले।`); },
    // 5. pratishat se ank
    (r, d) => { const total = pick(r, [100, 200, 300, 400]),
        b = pick(r, [45, 55, 65, 75, 85, 95]);
      return Q(topicId,
        `कुल ${total} अंकों की परीक्षा में एक छात्रा को ${b}% अंक मिले। छात्रा को कुल कितने अंक मिले?`,
        `In an examination of ${total} marks in all, a girl student got ${b}% marks. How many marks did she get in all?`,
        `${(total * b) / 100}`,
        `अंक ${total} × ${b} ÷ 100 = ${(total * b) / 100} मिले।`); },
    // 6. sankhya vriddhi
    (r, d) => { const b = pick(r, [10, 20, 25, 30, 40, 50]),
        a = 20 * ri(r, 4, 8 + 3 * d);
      return Q(topicId,
        `संख्या ${a} में ${b}% की वृद्धि करने पर नई संख्या कितनी होगी?`,
        `On increasing the number ${a} by ${b}%, what will be the new number?`,
        `${a + (a * b) / 100}`,
        `वृद्धि ${a} × ${b} ÷ 100 = ${(a * b) / 100} है। नई संख्या ${a} + ${(a * b) / 100} = ${a + (a * b) / 100} होगी।`); },
    // 7. sankhya kami
    (r, d) => { const b = pick(r, [10, 15, 20, 25, 30, 40]),
        a = 20 * ri(r, 5, 10 + 3 * d);
      return Q(topicId,
        `संख्या ${a} में ${b}% की कमी करने पर कितना बचेगा?`,
        `On decreasing the number ${a} by ${b}%, how much will remain?`,
        `${a - (a * b) / 100}`,
        `कमी ${a} × ${b} ÷ 100 = ${(a * b) / 100} है। शेष ${a} − ${(a * b) / 100} = ${a - (a * b) / 100} बचेगा।`); },
    // 8. jansankhya vriddhi
    (r, d) => { const b = pick(r, [5, 10, 15, 20]),
        a = 1000 * ri(r, 2, 4 + d);
      return Q(topicId,
        `एक गाँव की जनसंख्या ${a} है तथा एक वर्ष में इसमें ${b}% की वृद्धि होती है। एक वर्ष बाद गाँव की जनसंख्या कितनी होगी?`,
        `The population of a village is ${a} and it increases by ${b}% in one year. What will be the population of the village after one year?`,
        `${a + (a * b) / 100}`,
        `वृद्धि ${a} × ${b} ÷ 100 = ${(a * b) / 100} है। जनसंख्या ${a} + ${(a * b) / 100} = ${a + (a * b) / 100} होगी।`); },
    // 9. daam vriddhi
    (r, d) => { const b = pick(r, [5, 10, 15, 20, 25]),
        a = 100 * ri(r, 2, 5 + 2 * d);
      return Q(topicId,
        `चीनी का दाम ₹${a} प्रति बोरा था तथा इसमें ${b}% की वृद्धि हो गई। अब चीनी का दाम कितने रुपये प्रति बोरा है?`,
        `The price of sugar was ₹${a} per sack and it increased by ${b}%. How many rupees per sack is the price of sugar now?`,
        `${a + (a * b) / 100}`,
        `वृद्धि ${a} × ${b} ÷ 100 = ${(a * b) / 100} रुपये है। नया दाम ${a} + ${(a * b) / 100} = ${a + (a * b) / 100} रुपये प्रति बोरा है।`); },
    // 10. vajan kami
    (r, d) => { const b = pick(r, [10, 20, 25, 40]),
        a = 20 * ri(r, 3, 5 + d);
      return Q(topicId,
        `सूखने पर ${a} किग्रा लकड़ी के वजन में ${b}% की कमी आ जाती है। सूखने के बाद लकड़ी का वजन कितने किग्रा रह जाएगा?`,
        `On drying, the weight of ${a} kg of wood decreases by ${b}%. How many kg will the weight of the wood remain after drying?`,
        `${a - (a * b) / 100}`,
        `कमी ${a} × ${b} ÷ 100 = ${(a * b) / 100} किग्रा है। वजन ${a} − ${(a * b) / 100} = ${a - (a * b) / 100} किग्रा रह जाएगा।`); },
    // 11. labh pratishat
    (r, d) => { const cp = 100 * ri(r, 2, 6 + 2 * d),
        b = pick(r, [10, 15, 20, 25, 30, 40]);
      const sp = cp + (cp * b) / 100;
      return Q(topicId,
        `एक दुकानदार ने ₹${cp} में खरीदी वस्तु ₹${sp} में बेची। दुकानदार को कितने प्रतिशत लाभ हुआ?`,
        `A shopkeeper sold an article bought for ₹${cp} at ₹${sp}. What percentage of profit did the shopkeeper make?`,
        `${b}%`,
        `लाभ ${sp} − ${cp} = ${sp - cp} रुपये है। लाभ प्रतिशत ${sp - cp} ÷ ${cp} × 100 = ${b}% हुआ।`); },
    // 12. haani pratishat
    (r, d) => { const cp = 100 * ri(r, 3, 7 + 2 * d),
        b = pick(r, [5, 10, 15, 20, 25, 30]);
      const sp = cp - (cp * b) / 100;
      return Q(topicId,
        `₹${cp} में खरीदी साइकिल ₹${sp} में बेचने पर कितने प्रतिशत हानि हुई?`,
        `On selling a bicycle bought for ₹${cp} at ₹${sp}, what percentage of loss occurred?`,
        `${b}%`,
        `हानि ${cp} − ${sp} = ${cp - sp} रुपये है। हानि प्रतिशत ${cp - sp} ÷ ${cp} × 100 = ${b}% हुई।`); },
    // 13. labh se vikray daam
    (r, d) => { const cp = 100 * ri(r, 2, 6 + 2 * d),
        b = pick(r, [10, 20, 25, 30, 50]);
      return Q(topicId,
        `₹${cp} की वस्तु को ${b}% लाभ पर बेचने से विक्रय मूल्य कितने रुपये होगा?`,
        `On selling an article costing ₹${cp} at a profit of ${b}%, how many rupees will the selling price be?`,
        `${cp + (cp * b) / 100}`,
        `लाभ ${cp} × ${b} ÷ 100 = ${(cp * b) / 100} रुपये है। विक्रय मूल्य ${cp} + ${(cp * b) / 100} = ${cp + (cp * b) / 100} रुपये होगा।`); },
    // 14. haani se vikray daam
    (r, d) => { const cp = 100 * ri(r, 3, 8 + 2 * d),
        b = pick(r, [5, 10, 15, 20, 25]);
      return Q(topicId,
        `एक घड़ी ₹${cp} में खरीदकर ${b}% हानि पर बेची गई। घड़ी कितने रुपये में बिकी?`,
        `A watch bought for ₹${cp} was sold at a loss of ${b}%. For how many rupees was the watch sold?`,
        `${cp - (cp * b) / 100}`,
        `हानि ${cp} × ${b} ÷ 100 = ${(cp * b) / 100} रुपये है। घड़ी ${cp} − ${(cp * b) / 100} = ${cp - (cp * b) / 100} रुपये में बिकी।`); },
    // 15. chhoot ulta asal daam
    (r, d) => { const b = pick(r, [10, 20, 25, 40, 50]),
        a = 100 * ri(r, 3, 6 + 2 * d);
      const paid = a - (a * b) / 100;
      return Q(topicId,
        `${b}% छूट मिलने के बाद एक बैग ₹${paid} में मिला। बैग का असली दाम कितने रुपये था?`,
        `After getting a discount of ${b}%, a bag was obtained for ₹${paid}. How many rupees was the original price of the bag?`,
        `${a}`,
        `छूट के बाद दाम असली दाम का ${100 - b}% है। असली दाम ${paid} × 100 ÷ ${100 - b} = ${a} रुपये था।`); },
    // 16. vriddhi ulta asal sankhya
    (r, d) => { const b = pick(r, [10, 20, 25, 50]),
        a = 20 * ri(r, 5, 10 + 2 * d);
      const nw = a + (a * b) / 100;
      return Q(topicId,
        `${b}% वृद्धि के बाद एक संख्या ${nw} हो जाती है। मूल संख्या कितनी थी?`,
        `After an increase of ${b}%, a number becomes ${nw}. What was the original number?`,
        `${a}`,
        `नई संख्या मूल संख्या की ${100 + b}% है। मूल संख्या ${nw} × 100 ÷ ${100 + b} = ${a} थी।`); },
    // 17. kami ulta asal sankhya
    (r, d) => { const b = pick(r, [10, 20, 25, 40, 50]),
        a = 20 * ri(r, 5, 10 + 2 * d);
      const nw = a - (a * b) / 100;
      return Q(topicId,
        `${b}% कमी के बाद संख्या ${nw} रह जाती है। कमी से पहले संख्या कितनी थी?`,
        `After a decrease of ${b}%, a number remains ${nw}. What was the number before the decrease?`,
        `${a}`,
        `शेष संख्या मूल संख्या की ${100 - b}% है। मूल संख्या ${nw} × 100 ÷ ${100 - b} = ${a} थी।`); },
    // 18. a, b ka kitna pratishat
    (r, d) => { const b0 = 20 * ri(r, 5, 10 + 2 * d),
        pc = pick(r, [20, 25, 40, 50, 60, 75, 80]);
      const a = (b0 * pc) / 100;
      return Q(topicId,
        `${a} संख्या ${b0} का कितने प्रतिशत है?`,
        `The number ${a} is what percentage of ${b0}?`,
        `${pc}%`,
        `प्रतिशत ${a} ÷ ${b0} × 100 = ${pc}% है।`); },
    // 19. kitna pratishat zyada
    (r, d) => { const base = 20 * ri(r, 5, 10 + 2 * d),
        pc = pick(r, [10, 20, 25, 40, 50]);
      const big = base + (base * pc) / 100;
      return Q(topicId,
        `संख्या ${big} संख्या ${base} से कितने प्रतिशत अधिक है?`,
        `By what percentage is the number ${big} more than the number ${base}?`,
        `${pc}%`,
        `अंतर ${big} − ${base} = ${big - base} है। प्रतिशत अधिकता ${big - base} ÷ ${base} × 100 = ${pc}% है।`); },
    // 20. kitna pratishat kam
    (r, d) => { const base = 20 * ri(r, 5, 10 + 2 * d),
        pc = pick(r, [10, 15, 20, 25, 40]);
      const small = base - (base * pc) / 100;
      return Q(topicId,
        `संख्या ${small} संख्या ${base} से कितने प्रतिशत कम है?`,
        `By what percentage is the number ${small} less than the number ${base}?`,
        `${pc}%`,
        `अंतर ${base} − ${small} = ${base - small} है। प्रतिशत कमी ${base - small} ÷ ${base} × 100 = ${pc}% है।`); },
    // 21. bhinn ko pratishat
    (r, d) => { const t = pick(r, [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5],
        [3, 5], [4, 5], [1, 10], [3, 10], [7, 10]] as const);
      return Q(topicId,
        `भिन्न ${t[0]}/${t[1]} कितने प्रतिशत के बराबर है?`,
        `The fraction ${t[0]}/${t[1]} is equal to what percentage?`,
        `${(t[0] * 100) / t[1]}%`,
        `${t[0]}/${t[1]} को प्रतिशत में बदलने पर ${t[0]} ÷ ${t[1]} × 100 = ${(t[0] * 100) / t[1]}% मिलता है।`); },
    // 22. pratishat ko bhinn
    (r, d) => { const b = pick(r, [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80]);
      return Q(topicId,
        `${b}% को सरल भिन्न के रूप में लिखने पर कितना मिलेगा?`,
        `On writing ${b}% as a fraction in simplest form, what will be obtained?`,
        fr(b, 100),
        `${b}% का अर्थ ${b}/100 है, जिसका सरल रूप ${fr(b, 100)} मिलेगा।`); },
    // 23. kar sahit kul daam
    (r, d) => { const b = pick(r, [5, 10, 12, 18, 20]),
        a = 100 * ri(r, 3, 8 + 2 * d);
      return Q(topicId,
        `₹${a} के सामान पर ${b}% कर लगने के बाद कुल कितने रुपये देने होंगे?`,
        `After a tax of ${b}% is charged on goods worth ₹${a}, how many rupees will have to be paid in all?`,
        `${a + (a * b) / 100}`,
        `कर ${a} × ${b} ÷ 100 = ${(a * b) / 100} रुपये है। कुल ${a} + ${(a * b) / 100} = ${a + (a * b) / 100} रुपये देने होंगे।`); },
    // 24. kar rakam matra
    (r, d) => { const b = pick(r, [5, 10, 15, 20, 28]),
        a = 100 * ri(r, 4, 9 + 2 * d);
      return Q(topicId,
        `₹${a} की मशीन पर ${b}% कर लगता है। कर की राशि कितने रुपये होगी?`,
        `A tax of ${b}% is charged on a machine costing ₹${a}. How many rupees will the tax amount be?`,
        `${(a * b) / 100}`,
        `कर की राशि ${a} × ${b} ÷ 100 = ${(a * b) / 100} रुपये होगी।`); },
    // 25. commission
    (r, d) => { const b = pick(r, [2, 4, 5, 8, 10]),
        a = 1000 * ri(r, 2, 5 + 2 * d);
      return Q(topicId,
        `एक एजेंट को ₹${a} की बिक्री पर ${b}% कमीशन मिलता है। एजेंट को कितने रुपये कमीशन मिलेगा?`,
        `An agent gets a commission of ${b}% on a sale of ₹${a}. How many rupees of commission will the agent get?`,
        `${(a * b) / 100}`,
        `कमीशन ${a} × ${b} ÷ 100 = ${(a * b) / 100} रुपये मिलेगा।`); },
    // 26. upasthiti din
    (r, d) => { const total = pick(r, [100, 200]),
        b = pick(r, [80, 85, 90, 95]);
      return Q(topicId,
        `स्कूल के कुल ${total} दिनों में एक विद्यार्थी ${b}% दिन उपस्थित रहा। विद्यार्थी कितने दिन उपस्थित रहा?`,
        `Out of a total of ${total} school days, a student was present on ${b}% of the days. For how many days was the student present?`,
        `${(total * b) / 100}`,
        `उपस्थित दिन ${total} × ${b} ÷ 100 = ${(total * b) / 100} रहे।`); },
    // 27. anupasthit din
    (r, d) => { const total = pick(r, [100, 200]),
        b = pick(r, [85, 90, 92, 95]);
      const absent = total - (total * b) / 100;
      return Q(topicId,
        `कुल ${total} कार्य-दिवसों में एक कर्मचारी ${b}% दिन काम पर आया। कर्मचारी कितने दिन अनुपस्थित रहा?`,
        `Out of a total of ${total} working days, an employee came to work on ${b}% of the days. For how many days was the employee absent?`,
        `${absent}`,
        `उपस्थित दिन ${total} × ${b} ÷ 100 = ${(total * b) / 100} हैं। अनुपस्थित दिन ${total} − ${(total * b) / 100} = ${absent} रहे।`); },
    // 28. ladkiyon ki sankhya pratishat se
    (r, d) => { const total = pick(r, [40, 50, 60]),
        b = pick(r, [30, 40, 50, 60]);
      return Q(topicId,
        `एक समूह के कुल ${total} बच्चों में ${b}% लड़कियाँ हैं। समूह में लड़कियाँ कितनी हैं?`,
        `In a group of ${total} children in all, ${b}% are girls. How many girls are there in the group?`,
        `${(total * b) / 100}`,
        `लड़कियों की संख्या ${total} × ${b} ÷ 100 = ${(total * b) / 100} है।`); },
    // 29. pass vidyarthi sankhya
    (r, d) => { const total = pick(r, [100, 200, 400]),
        b = pick(r, [60, 70, 75, 80, 85, 90]);
      return Q(topicId,
        `परीक्षा में बैठे कुल ${total} विद्यार्थियों में से ${b}% विद्यार्थी पास हुए। पास होने वाले विद्यार्थी कितने थे?`,
        `Out of a total of ${total} students who appeared in an examination, ${b}% of the students passed. How many students passed?`,
        `${(total * b) / 100}`,
        `पास विद्यार्थी ${total} × ${b} ÷ 100 = ${(total * b) / 100} थे।`); },
    // 30. bachat rakam
    (r, d) => { const b = pick(r, [10, 15, 20, 25, 30]),
        a = 1000 * ri(r, 8, 15 + 5 * d);
      return Q(topicId,
        `एक व्यक्ति की मासिक आय ₹${a} है तथा वह आय का ${b}% बचाता है। वह हर महीने कितने रुपये बचाता है?`,
        `A person's monthly income is ₹${a} and he saves ${b}% of his income. How many rupees does he save every month?`,
        `${(a * b) / 100}`,
        `बचत ${a} × ${b} ÷ 100 = ${(a * b) / 100} रुपये होती है।`); },
    // 31. kharch ke baad bachat
    (r, d) => { const b = pick(r, [60, 65, 70, 75, 80]),
        a = 1000 * ri(r, 10, 18 + 5 * d);
      return Q(topicId,
        `₹${a} वेतन पाने वाला कर्मचारी वेतन का ${b}% खर्च कर देता है। उसके पास कितने रुपये बचते हैं?`,
        `An employee getting a salary of ₹${a} spends ${b}% of the salary. How many rupees remain with him?`,
        `${a - (a * b) / 100}`,
        `खर्च ${a} × ${b} ÷ 100 = ${(a * b) / 100} रुपये है। शेष ${a} − ${(a * b) / 100} = ${a - (a * b) / 100} रुपये बचते हैं।`); },
    // 32. do lagatar chhoot
    (r, d) => { const b = pick(r, [10, 20, 25]), c = pick(r, [10, 20, 25, 50]),
        a = 400 * ri(r, 1, 2 + d);
      const after1 = a - (a * b) / 100;
      const fin = after1 - (after1 * c) / 100;
      return Q(topicId,
        `₹${a} की वस्तु पर पहले ${b}% छूट तथा फिर घटे दाम पर ${c}% छूट मिली। अंतिम दाम कितने रुपये होगा?`,
        `On an article costing ₹${a}, first a discount of ${b}% and then a discount of ${c}% on the reduced price was given. How many rupees will the final price be?`,
        `${fin}`,
        `पहली छूट के बाद दाम ${a} − ${(a * b) / 100} = ${after1} रुपये है। दूसरी छूट ${(after1 * c) / 100} रुपये है, इसलिए अंतिम दाम ${after1} − ${(after1 * c) / 100} = ${fin} रुपये होगा।`); },
    // 33. vriddhi phir kami
    (r, d) => { const b = pick(r, [10, 20, 25, 50]),
        a = 400 * ri(r, 1, 2 + d);
      const up = a + (a * b) / 100;
      const fin = up - (up * b) / 100;
      return Q(topicId,
        `संख्या ${a} में पहले ${b}% वृद्धि तथा फिर नई संख्या में ${b}% कमी की गई। अंतिम संख्या कितनी होगी?`,
        `The number ${a} was first increased by ${b}% and then the new number was decreased by ${b}%. What will be the final number?`,
        `${fin}`,
        `वृद्धि के बाद संख्या ${a} + ${(a * b) / 100} = ${up} होती है। कमी ${(up * b) / 100} है, इसलिए अंतिम संख्या ${up} − ${(up * b) / 100} = ${fin} होगी।`); },
    // 34. labh ulta kray daam
    (r, d) => { const b = pick(r, [10, 20, 25, 50]),
        cp = 100 * ri(r, 3, 7 + 2 * d);
      const sp = cp + (cp * b) / 100;
      return Q(topicId,
        `एक वस्तु ${b}% लाभ पर ₹${sp} में बेची गई। वस्तु का क्रय मूल्य कितने रुपये था?`,
        `An article was sold for ₹${sp} at a profit of ${b}%. How many rupees was the cost price of the article?`,
        `${cp}`,
        `विक्रय मूल्य क्रय मूल्य का ${100 + b}% है। क्रय मूल्य ${sp} × 100 ÷ ${100 + b} = ${cp} रुपये था।`); },
    // 35. haani ulta kray daam
    (r, d) => { const b = pick(r, [10, 20, 25, 40]),
        cp = 100 * ri(r, 4, 8 + 2 * d);
      const sp = cp - (cp * b) / 100;
      return Q(topicId,
        `${b}% हानि पर एक पंखा ₹${sp} में बिका। पंखे का क्रय मूल्य कितने रुपये था?`,
        `At a loss of ${b}%, a fan was sold for ₹${sp}. How many rupees was the cost price of the fan?`,
        `${cp}`,
        `विक्रय मूल्य क्रय मूल्य का ${100 - b}% है। क्रय मूल्य ${sp} × 100 ÷ ${100 - b} = ${cp} रुपये था।`); },
    // 36. ank ulta kul ank
    (r, d) => { const total = pick(r, [100, 200, 400, 500]),
        b = pick(r, [45, 55, 65, 75, 85]);
      const got = (total * b) / 100;
      return Q(topicId,
        `एक विद्यार्थी को ${got} अंक मिले, जो कुल अंकों के ${b}% हैं। परीक्षा के कुल अंक कितने थे?`,
        `A student got ${got} marks, which are ${b}% of the total marks. What were the total marks of the examination?`,
        `${total}`,
        `कुल अंक ${got} × 100 ÷ ${b} = ${total} थे।`); },
    // 37. mishran cheeni pratishat
    (r, d) => { const total = pick(r, [80, 100, 200]),
        b = pick(r, [10, 15, 20, 25, 30]);
      const sugar = (total * b) / 100;
      return Q(topicId,
        `${total} किग्रा मिश्रण में ${sugar} किग्रा चीनी मिली है। मिश्रण में चीनी कितने प्रतिशत है?`,
        `${sugar} kg of sugar is mixed in ${total} kg of a mixture. What percentage of the mixture is sugar?`,
        `${b}%`,
        `चीनी का प्रतिशत ${sugar} ÷ ${total} × 100 = ${b}% है।`); },
    // 38. doodh me paani pratishat
    (r, d) => { const total = pick(r, [40, 80, 100]),
        b = pick(r, [10, 20, 25, 30, 40]);
      const water = (total * b) / 100;
      return Q(topicId,
        `${total} लीटर दूध के मिश्रण में ${water} लीटर पानी मिला है। मिश्रण में पानी कितने प्रतिशत है?`,
        `${water} litres of water is mixed in ${total} litres of a milk mixture. What percentage of the mixture is water?`,
        `${b}%`,
        `पानी का प्रतिशत ${water} ÷ ${total} × 100 = ${b}% है।`); },
    // 39. do pratishaton ka yog
    (r, d) => { const a = 20 * ri(r, 5, 10 + 2 * d), b = pick(r, PCT),
        c = 20 * ri(r, 4, 8 + 2 * d), e = pick(r, PCT);
      return Q(topicId,
        `${a} के ${b}% तथा ${c} के ${e}% का योग कितना है?`,
        `What is the sum of ${b}% of ${a} and ${e}% of ${c}?`,
        `${(a * b) / 100 + (c * e) / 100}`,
        `${a} का ${b}% अर्थात ${(a * b) / 100} तथा ${c} का ${e}% अर्थात ${(c * e) / 100} है। योग ${(a * b) / 100} + ${(c * e) / 100} = ${(a * b) / 100 + (c * e) / 100} है।`); },
    // 40. do pratishaton ka antar
    (r, d) => { const a = 20 * ri(r, 8, 14 + 2 * d), b = pick(r, [40, 50, 60, 75]),
        c = 20 * ri(r, 3, 6), e = pick(r, [10, 20, 25, 30]);
      return Q(topicId,
        `${a} के ${b}% में से ${c} के ${e}% को घटाने पर कितना बचेगा?`,
        `On subtracting ${e}% of ${c} from ${b}% of ${a}, how much will remain?`,
        `${(a * b) / 100 - (c * e) / 100}`,
        `${a} का ${b}% अर्थात ${(a * b) / 100} तथा ${c} का ${e}% अर्थात ${(c * e) / 100} है। शेष ${(a * b) / 100} − ${(c * e) / 100} = ${(a * b) / 100 - (c * e) / 100} बचेगा।`); },
    // 41. sankhya ka b% = c, sankhya
    (r, d) => { const b = pick(r, [10, 20, 25, 40, 50, 75]),
        a = 20 * ri(r, 5, 10 + 3 * d);
      const c = (a * b) / 100;
      return Q(topicId,
        `किसी संख्या का ${b}% मान ${c} है। वह संख्या कितनी है?`,
        `The value of ${b}% of a number is ${c}. What is that number?`,
        `${a}`,
        `संख्या ${c} × 100 ÷ ${b} = ${a} है।`); },
    // 42. rakam ka b% ulta sandarbh
    (r, d) => { const b = pick(r, [5, 10, 20, 25, 50]),
        a = 100 * ri(r, 4, 9 + 3 * d);
      const c = (a * b) / 100;
      return Q(topicId,
        `एक राशि का ${b}% हिस्सा ₹${c} है। पूरी राशि कितने रुपये है?`,
        `The ${b}% part of a sum is ₹${c}. How many rupees is the whole sum?`,
        `${a}`,
        `पूरी राशि ${c} × 100 ÷ ${b} = ${a} रुपये है।`); },
    // 43. daam badhkar ulta sandarbh
    (r, d) => { const b = pick(r, [10, 15, 20, 25]),
        a = 100 * ri(r, 3, 7 + 2 * d);
      const nw = a + (a * b) / 100;
      return Q(topicId,
        `${b}% बढ़ने के बाद एक किताब का दाम ₹${nw} हो गया। बढ़ने से पहले किताब का दाम कितने रुपये था?`,
        `After increasing by ${b}%, the price of a book became ₹${nw}. How many rupees was the price of the book before the increase?`,
        `${a}`,
        `नया दाम पुराने दाम का ${100 + b}% है। पुराना दाम ${nw} × 100 ÷ ${100 + b} = ${a} रुपये था।`); },
    // 44. chhoot pratishat nikaalna
    (r, d) => { const b = pick(r, [10, 15, 20, 25, 30, 40]),
        a = 100 * ri(r, 3, 7 + 2 * d);
      const paid = a - (a * b) / 100;
      return Q(topicId,
        `₹${a} की वस्तु छूट के बाद ₹${paid} में मिली। वस्तु पर कितने प्रतिशत छूट मिली?`,
        `An article costing ₹${a} was obtained for ₹${paid} after discount. What percentage of discount was given on the article?`,
        `${b}%`,
        `छूट ${a} − ${paid} = ${a - paid} रुपये है। छूट प्रतिशत ${a - paid} ÷ ${a} × 100 = ${b}% मिली।`); },
  ];
}

// ----------------------------------------------------------------
// INTEREST: saadhaaran byaaj, mool-dhan/dar/samay ulta, kul dhan.
// ----------------------------------------------------------------
function interest(topicId: string, cls: number): TestTemplate[] {
  const m = cls <= 5 ? 1 : cls <= 8 ? 2 : 3;
  const RATE = [4, 5, 6, 8, 10, 12] as const;
  return [
    // 1. SI seedha
    (r, d) => { const p = 100 * ri(r, 5, 12 + 6 * d), rate = pick(r, RATE),
        t = ri(r, 2, 3 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} मूलधन पर ${rate}% वार्षिक दर से ${t} वर्षों का साधारण ब्याज कितने रुपये होगा?`,
        `How many rupees will be the simple interest on a principal of ₹${p} at ${rate}% per annum for ${t} years?`,
        `${si}`,
        `साधारण ब्याज ${p} × ${rate} × ${t} ÷ 100 = ${si} रुपये होगा।`); },
    // 2. kul dhan seedha
    (r, d) => { const p = 100 * ri(r, 6, 14 + 6 * d), rate = pick(r, RATE),
        t = ri(r, 2, 4 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} जमा करने पर ${rate}% वार्षिक साधारण ब्याज की दर से ${t} वर्षों बाद कुल कितने रुपये मिलेंगे?`,
        `On depositing ₹${p}, how many rupees will be received in all after ${t} years at ${rate}% per annum simple interest?`,
        `${p + si}`,
        `ब्याज ${p} × ${rate} × ${t} ÷ 100 = ${si} रुपये है। कुल राशि ${p} + ${si} = ${p + si} रुपये मिलेगी।`); },
    // 3. ulta mool-dhan SI se
    (r, d) => { const p = 100 * ri(r, 5, 12 + 6 * d), rate = pick(r, RATE),
        t = ri(r, 2, 4 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `${rate}% वार्षिक दर से ${t} वर्षों में साधारण ब्याज ₹${si} मिला। मूलधन कितने रुपये था?`,
        `Simple interest of ₹${si} was received in ${t} years at ${rate}% per annum. How many rupees was the principal?`,
        `${p}`,
        `मूलधन ${si} × 100 ÷ (${rate} × ${t}) = ${si * 100} ÷ ${rate * t} = ${p} रुपये था।`); },
    // 4. ulta dar SI se
    (r, d) => { const p = 100 * ri(r, 5, 12 + 6 * d), rate = pick(r, RATE),
        t = ri(r, 2, 4 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} पर ${t} वर्षों में साधारण ब्याज ₹${si} मिला। ब्याज की वार्षिक दर कितने प्रतिशत थी?`,
        `Simple interest of ₹${si} was received on ₹${p} in ${t} years. What was the annual rate of interest in percent?`,
        `${rate}%`,
        `दर ${si} × 100 ÷ (${p} × ${t}) = ${rate}% वार्षिक थी।`); },
    // 5. ulta samay SI se
    (r, d) => { const p = 100 * ri(r, 5, 12 + 6 * d), rate = pick(r, RATE),
        t = ri(r, 2, 5 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} पर ${rate}% वार्षिक दर से साधारण ब्याज ₹${si} मिलने में कितने वर्ष लगे?`,
        `How many years did it take to get simple interest of ₹${si} on ₹${p} at ${rate}% per annum?`,
        `${t}`,
        `समय ${si} × 100 ÷ (${p} × ${rate}) = ${t} वर्ष लगा।`); },
    // 6. kul dhan se SI
    (r, d) => { const p = 100 * ri(r, 8, 16 + 6 * d), rate = pick(r, RATE),
        t = ri(r, 2, 4 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} जमा करके ${t} वर्षों बाद कुल ₹${p + si} मिले। इस दौरान साधारण ब्याज कितने रुपये मिला?`,
        `On depositing ₹${p}, a total of ₹${p + si} was received after ${t} years. How many rupees of simple interest was received during this period?`,
        `${si}`,
        `ब्याज कुल राशि में से मूलधन घटाकर मिलता है: ${p + si} − ${p} = ${si} रुपये।`); },
    // 7. kul dhan se samay
    (r, d) => { const p = 100 * ri(r, 5, 12 + 6 * d), rate = pick(r, RATE),
        t = ri(r, 2, 5 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} पर ${rate}% वार्षिक साधारण ब्याज से कुल राशि ₹${p + si} होने में कितने वर्ष लगेंगे?`,
        `In how many years will the total amount become ₹${p + si} on ₹${p} at ${rate}% per annum simple interest?`,
        `${t}`,
        `ब्याज ${p + si} − ${p} = ${si} रुपये चाहिए। समय ${si} × 100 ÷ (${p} × ${rate}) = ${t} वर्ष लगेगा।`); },
    // 8. kul dhan se dar
    (r, d) => { const p = 100 * ri(r, 5, 12 + 6 * d), rate = pick(r, RATE),
        t = ri(r, 2, 4 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} की राशि ${t} वर्षों में साधारण ब्याज से बढ़कर ₹${p + si} हो गई। ब्याज की वार्षिक दर कितने प्रतिशत है?`,
        `A sum of ₹${p} increased to ₹${p + si} in ${t} years by simple interest. What is the annual rate of interest in percent?`,
        `${rate}%`,
        `ब्याज ${p + si} − ${p} = ${si} रुपये है। दर ${si} × 100 ÷ (${p} × ${t}) = ${rate}% वार्षिक है।`); },
    // 9. kul dhan se mool-dhan
    (r, d) => { const p = 100 * ri(r, 5, 12 + 6 * d), rate = pick(r, [5, 10, 20]),
        t = ri(r, 2, 4 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `${rate}% वार्षिक साधारण ब्याज से ${t} वर्षों में कुल राशि ₹${p + si} हो गई। शुरू में जमा मूलधन कितने रुपये था?`,
        `At ${rate}% per annum simple interest, the total amount became ₹${p + si} in ${t} years. How many rupees was the principal deposited at the start?`,
        `${p}`,
        `कुल राशि मूलधन की ${100 + rate * t}% है। मूलधन ${p + si} × 100 ÷ ${100 + rate * t} = ${p} रुपये था।`); },
    // 10. mahine me samay SI
    (r, d) => { const p = 100 * ri(r, 6, 14 + 6 * d), rate = pick(r, [6, 8, 10, 12]),
        months = pick(r, [6, 12, 18, 24]);
      const si = (p * rate * months) / 1200;
      return Q(topicId,
        `₹${p} पर ${rate}% वार्षिक दर से ${months} महीनों का साधारण ब्याज कितने रुपये होगा?`,
        `How many rupees will be the simple interest on ₹${p} at ${rate}% per annum for ${months} months?`,
        `${si}`,
        `${months} महीने अर्थात ${fr(months, 12)} वर्ष होते हैं। ब्याज ${p} × ${rate} × ${months} ÷ 1200 = ${si} रुपये होगा।`); },
    // 11. aadha varsh SI sandarbh
    (r, d) => { const p = 200 * ri(r, 3, 8 + 4 * d), rate = pick(r, [6, 8, 10, 12]);
      const si = (p * rate) / 200;
      return Q(topicId,
        `बैंक में ₹${p} जमा करने पर ${rate}% वार्षिक साधारण ब्याज से आधे वर्ष में कितने रुपये ब्याज मिलेगा?`,
        `On depositing ₹${p} in a bank, how many rupees of interest will be received in half a year at ${rate}% per annum simple interest?`,
        `${si}`,
        `आधे वर्ष का ब्याज ${p} × ${rate} ÷ 200 = ${si} रुपये मिलेगा।`); },
    // 12. bank jama kul sandarbh
    (r, d) => { const p = 1000 * ri(r, 2, 5 + 2 * d), rate = pick(r, [5, 6, 7, 8]),
        t = ri(r, 2, 4 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `एक व्यक्ति ने बैंक में ₹${p} जमा किए। ${rate}% वार्षिक साधारण ब्याज की दर से ${t} वर्षों बाद उसे कुल कितने रुपये मिलेंगे?`,
        `A person deposited ₹${p} in a bank. At ${rate}% per annum simple interest, how many rupees will he get in all after ${t} years?`,
        `${p + si}`,
        `ब्याज ${p} × ${rate} × ${t} ÷ 100 = ${si} रुपये है। कुल राशि ${p} + ${si} = ${p + si} रुपये मिलेगी।`); },
    // 13. udhaar byaaj sandarbh
    (r, d) => { const p = 100 * ri(r, 10, 20 + 8 * d), rate = pick(r, [10, 12, 15]),
        t = ri(r, 1, 3 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `एक किसान ने ₹${p} उधार लिए तथा ${rate}% वार्षिक साधारण ब्याज तय हुआ। ${t} वर्ष बाद किसान को ब्याज के कितने रुपये देने होंगे?`,
        `A farmer borrowed ₹${p} and simple interest of ${rate}% per annum was fixed. After ${t} years, how many rupees of interest will the farmer have to pay?`,
        `${si}`,
        `ब्याज ${p} × ${rate} × ${t} ÷ 100 = ${si} रुपये देना होगा।`); },
    // 14. beej udhaar kul dena
    (r, d) => { const p = 100 * ri(r, 8, 16 + 8 * d), rate = pick(r, [8, 10, 12]),
        t = ri(r, 1, 3 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `बीज खरीदने के लिए ₹${p} उधार लिए गए। ${rate}% वार्षिक साधारण ब्याज से ${t} वर्ष बाद कुल कितने रुपये लौटाने होंगे?`,
        `₹${p} was borrowed to buy seeds. At ${rate}% per annum simple interest, how many rupees will have to be returned in all after ${t} years?`,
        `${p + si}`,
        `ब्याज ${p} × ${rate} × ${t} ÷ 100 = ${si} रुपये है। कुल ${p} + ${si} = ${p + si} रुपये लौटाने होंगे।`); },
    // 15. dukaan udhaar kul
    (r, d) => { const p = 100 * ri(r, 15, 30 + 10 * d), rate = pick(r, [9, 10, 12]),
        t = ri(r, 1, 2 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `दुकानदार से ₹${p} का सामान उधार लिया गया तथा ${rate}% वार्षिक साधारण ब्याज तय हुआ। ${t} वर्ष बाद दुकानदार को कुल कितने रुपये देने होंगे?`,
        `Goods worth ₹${p} were taken on credit from a shopkeeper and simple interest of ${rate}% per annum was fixed. After ${t} years, how many rupees will have to be paid to the shopkeeper in all?`,
        `${p + si}`,
        `ब्याज ${p} × ${rate} × ${t} ÷ 100 = ${si} रुपये है। कुल ${p} + ${si} = ${p + si} रुपये देने होंगे।`); },
    // 16. SI mool ke barabar samay
    (r, d) => { const rate = pick(r, [4, 5, 10, 20, 25]);
      return Q(topicId,
        `${rate}% वार्षिक साधारण ब्याज की दर से कितने वर्षों में ब्याज मूलधन के बराबर हो जाएगा?`,
        `At ${rate}% per annum simple interest, in how many years will the interest become equal to the principal?`,
        `${100 / rate}`,
        `ब्याज मूलधन के बराबर होने के लिए दर × समय = 100 होना चाहिए। समय 100 ÷ ${rate} = ${100 / rate} वर्ष होगा।`); },
    // 17. SI mool ka aadha samay
    (r, d) => { const rate = pick(r, [5, 10, 25]);
      return Q(topicId,
        `${rate}% वार्षिक साधारण ब्याज से कितने वर्षों में ब्याज मूलधन का आधा हो जाएगा?`,
        `At ${rate}% per annum simple interest, in how many years will the interest become half of the principal?`,
        `${50 / rate}`,
        `ब्याज आधा होने के लिए दर × समय = 50 होना चाहिए। समय 50 ÷ ${rate} = ${50 / rate} वर्ष होगा।`); },
    // 18. dar duguni naya SI
    (r, d) => { const p = 100 * ri(r, 5, 12 + 6 * d), rate = pick(r, [4, 5, 6]),
        t = ri(r, 2, 4 + d);
      const si2 = (p * 2 * rate * t) / 100;
      return Q(topicId,
        `₹${p} पर ${rate}% वार्षिक दर के स्थान पर दोगुनी दर से ${t} वर्षों का साधारण ब्याज कितने रुपये होगा?`,
        `How many rupees will be the simple interest on ₹${p} for ${t} years at double the rate instead of ${rate}% per annum?`,
        `${si2}`,
        `दोगुनी दर ${2 * rate}% वार्षिक है। ब्याज ${p} × ${2 * rate} × ${t} ÷ 100 = ${si2} रुपये होगा।`); },
    // 19. samay duguna SI
    (r, d) => { const p = 100 * ri(r, 5, 12 + 6 * d), rate = pick(r, RATE),
        t = ri(r, 2, 4 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} पर ${rate}% वार्षिक दर से ${t} वर्षों का साधारण ब्याज ₹${si} है। उसी दर से दोगुने समय का ब्याज कितने रुपये होगा?`,
        `The simple interest on ₹${p} at ${rate}% per annum for ${t} years is ₹${si}. At the same rate, how many rupees will be the interest for double the time?`,
        `${2 * si}`,
        `समय दोगुना होने पर ब्याज भी दोगुना होगा: ${si} × 2 = ${2 * si} रुपये।`); },
    // 20. mool duguna kul
    (r, d) => { const p = 100 * ri(r, 4, 10 + 5 * d), rate = pick(r, RATE),
        t = ri(r, 2, 4 + d);
      const si2 = (2 * p * rate * t) / 100;
      return Q(topicId,
        `₹${p} के स्थान पर दोगुना मूलधन जमा करने पर ${rate}% वार्षिक साधारण ब्याज से ${t} वर्षों बाद कुल कितने रुपये मिलेंगे?`,
        `On depositing double the principal instead of ₹${p}, how many rupees will be received in all after ${t} years at ${rate}% per annum simple interest?`,
        `${2 * p + si2}`,
        `दोगुना मूलधन ${2 * p} रुपये है। ब्याज ${2 * p} × ${rate} × ${t} ÷ 100 = ${si2} रुपये है, इसलिए कुल ${2 * p} + ${si2} = ${2 * p + si2} रुपये मिलेंगे।`); },
    // 21. do bank dar antar SI
    (r, d) => { const p = 100 * ri(r, 10, 20 + 8 * d),
        r1 = pick(r, [5, 6, 7]), r2 = r1 + ri(r, 2, 4), t = ri(r, 2, 4 + d);
      const diff = (p * (r2 - r1) * t) / 100;
      return Q(topicId,
        `₹${p} जमा करने पर एक बैंक ${r1}% तथा दूसरा बैंक ${r2}% वार्षिक साधारण ब्याज देता है। ${t} वर्षों में दोनों बैंकों के ब्याज का अंतर कितने रुपये होगा?`,
        `On depositing ₹${p}, one bank gives ${r1}% and another bank gives ${r2}% per annum simple interest. In ${t} years, how many rupees will be the difference between the interest of the two banks?`,
        `${diff}`,
        `दरों का अंतर ${r2} − ${r1} = ${r2 - r1}% है। ब्याज का अंतर ${p} × ${r2 - r1} × ${t} ÷ 100 = ${diff} रुपये होगा।`); },
    // 22. do samay antar SI
    (r, d) => { const p = 100 * ri(r, 8, 16 + 8 * d), rate = pick(r, RATE),
        t1 = ri(r, 2, 3 + d), t2 = t1 + ri(r, 2, 4);
      const diff = (p * rate * (t2 - t1)) / 100;
      return Q(topicId,
        `₹${p} पर ${rate}% वार्षिक साधारण ब्याज से ${t2} वर्षों तथा ${t1} वर्षों के ब्याज का अंतर कितने रुपये है?`,
        `What is the difference in rupees between the simple interest on ₹${p} at ${rate}% per annum for ${t2} years and for ${t1} years?`,
        `${diff}`,
        `समय का अंतर ${t2} − ${t1} = ${t2 - t1} वर्ष है। ब्याज का अंतर ${p} × ${rate} × ${t2 - t1} ÷ 100 = ${diff} रुपये है।`); },
    // 23. SI mool ka pratishat
    (r, d) => { const p = 100 * ri(r, 6, 14 + 6 * d), rate = pick(r, RATE),
        t = ri(r, 2, 5 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} मूलधन पर साधारण ब्याज ₹${si} मिला। ब्याज मूलधन का कितने प्रतिशत है?`,
        `Simple interest of ₹${si} was received on a principal of ₹${p}. The interest is what percentage of the principal?`,
        `${rate * t}%`,
        `ब्याज का प्रतिशत ${si} ÷ ${p} × 100 = ${rate * t}% है।`); },
    // 24. ek varsh ka byaaj
    (r, d) => { const p = 100 * ri(r, 8, 20 + 10 * d), rate = pick(r, RATE);
      const si = (p * rate) / 100;
      return Q(topicId,
        `₹${p} पर ${rate}% वार्षिक साधारण ब्याज की दर से एक वर्ष का ब्याज कितने रुपये होगा?`,
        `How many rupees will be the interest for one year on ₹${p} at ${rate}% per annum simple interest?`,
        `${si}`,
        `एक वर्ष का ब्याज ${p} × ${rate} ÷ 100 = ${si} रुपये होगा।`); },
    // 25. prati mahina byaaj
    (r, d) => { const p = 1200 * ri(r, 1, 3 + d), rate = pick(r, [5, 6, 8, 10, 12]);
      const yearly = (p * rate) / 100;
      return Q(topicId,
        `₹${p} पर ${rate}% वार्षिक साधारण ब्याज की दर से हर महीने का ब्याज कितने रुपये होगा?`,
        `At ${rate}% per annum simple interest on ₹${p}, how many rupees will be the interest for every month?`,
        `${yearly / 12}`,
        `एक वर्ष का ब्याज ${p} × ${rate} ÷ 100 = ${yearly} रुपये है। हर महीने का ब्याज ${yearly} ÷ 12 = ${yearly / 12} रुपये होगा।`); },
    // 26. FD kul sandarbh
    (r, d) => { const p = 1000 * ri(r, 5, 10 + 5 * d), rate = pick(r, [6, 7, 8]),
        t = ri(r, 3, 5 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `एक सावधि जमा में ₹${p} रखे गए तथा ${rate}% वार्षिक साधारण ब्याज तय हुआ। ${t} वर्षों बाद परिपक्वता पर कुल कितने रुपये मिलेंगे?`,
        `₹${p} was kept in a fixed deposit and simple interest of ${rate}% per annum was fixed. After ${t} years, how many rupees will be received in all on maturity?`,
        `${p + si}`,
        `ब्याज ${p} × ${rate} × ${t} ÷ 100 = ${si} रुपये है। कुल राशि ${p} + ${si} = ${p + si} रुपये मिलेगी।`); },
    // 27. sahukaar ulta mool
    (r, d) => { const p = 100 * ri(r, 10, 25 + 10 * d), rate = pick(r, [10, 12, 15]),
        t = ri(r, 1, 3 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `साहूकार से लिए उधार पर ${rate}% वार्षिक साधारण ब्याज से ${t} वर्ष में ₹${si} ब्याज बना। उधार की मूल राशि कितने रुपये थी?`,
        `On a loan taken from a moneylender, interest of ₹${si} was formed in ${t} years at ${rate}% per annum simple interest. How many rupees was the original loan amount?`,
        `${p}`,
        `मूल राशि ${si} × 100 ÷ (${rate} × ${t}) = ${si * 100} ÷ ${rate * t} = ${p} रुपये थी।`); },
    // 28. samiti dar ulta
    (r, d) => { const p = 100 * ri(r, 10, 30 + 10 * d), rate = pick(r, [6, 8, 10, 12]),
        t = ri(r, 2, 4 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `सहकारी समिति में ₹${p} जमा करने पर ${t} वर्षों में साधारण ब्याज ₹${si} मिला। समिति की वार्षिक ब्याज दर कितने प्रतिशत है?`,
        `On depositing ₹${p} in a cooperative society, simple interest of ₹${si} was received in ${t} years. What is the annual interest rate of the society in percent?`,
        `${rate}%`,
        `दर ${si} × 100 ÷ (${p} × ${t}) = ${rate}% वार्षिक है।`); },
    // 29. bachat khata samay ulta
    (r, d) => { const p = 100 * ri(r, 10, 25 + 10 * d), rate = pick(r, [4, 5, 6]),
        t = ri(r, 2, 5 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `बचत खाते में ₹${p} पर ${rate}% वार्षिक साधारण ब्याज से कुल ₹${si} ब्याज जमा हुआ। राशि कितने वर्षों तक खाते में रही?`,
        `In a savings account, total interest of ₹${si} was credited on ₹${p} at ${rate}% per annum simple interest. For how many years did the amount remain in the account?`,
        `${t}`,
        `समय ${si} × 100 ÷ (${p} × ${rate}) = ${t} वर्ष रहा।`); },
    // 30. do jama kul SI
    (r, d) => { const p1 = 100 * ri(r, 5, 12 + 5 * d),
        p2 = 100 * ri(r, 4, 10 + 5 * d), rate = pick(r, RATE), t = ri(r, 2, 4 + d);
      const si = ((p1 + p2) * rate * t) / 100;
      return Q(topicId,
        `एक व्यक्ति ने ₹${p1} तथा ₹${p2} की दो राशियाँ ${rate}% वार्षिक साधारण ब्याज पर जमा कीं। ${t} वर्षों में दोनों का कुल ब्याज कितने रुपये होगा?`,
        `A person deposited two sums of ₹${p1} and ₹${p2} at ${rate}% per annum simple interest. In ${t} years, how many rupees will be the total interest of both?`,
        `${si}`,
        `कुल मूलधन ${p1} + ${p2} = ${p1 + p2} रुपये है। ब्याज ${p1 + p2} × ${rate} × ${t} ÷ 100 = ${si} रुपये होगा।`); },
    // 31. kul duguna samay
    (r, d) => { const rate = pick(r, [5, 10, 20, 25]);
      return Q(topicId,
        `${rate}% वार्षिक साधारण ब्याज की दर से कोई राशि कितने वर्षों में दोगुनी हो जाएगी?`,
        `At ${rate}% per annum simple interest, in how many years will a sum become double?`,
        `${100 / rate}`,
        `राशि दोगुनी होने पर ब्याज मूलधन के बराबर होता है। समय 100 ÷ ${rate} = ${100 / rate} वर्ष होगा।`); },
    // 32. SI teen guna mool samay
    (r, d) => { const rate = pick(r, [10, 12, 15, 20, 25, 30]);
      return Q(topicId,
        `${rate}% वार्षिक साधारण ब्याज से कितने वर्षों में ब्याज मूलधन का तीन गुना हो जाएगा?`,
        `At ${rate}% per annum simple interest, in how many years will the interest become three times the principal?`,
        `${300 / rate}`,
        `ब्याज तीन गुना होने के लिए दर × समय = 300 होना चाहिए। समय 300 ÷ ${rate} = ${300 / rate} वर्ष होगा।`); },
    // 33. varsh-mahine samay SI
    (r, d) => { const p = 100 * ri(r, 6, 14 + 6 * d), rate = pick(r, [6, 8, 10, 12]),
        y = ri(r, 1, 3 + d);
      const months = 12 * y + 6;
      const si = (p * rate * months) / 1200;
      return Q(topicId,
        `₹${p} पर ${rate}% वार्षिक दर से ${y} वर्ष 6 महीने का साधारण ब्याज कितने रुपये होगा?`,
        `How many rupees will be the simple interest on ₹${p} at ${rate}% per annum for ${y} years and 6 months?`,
        `${si}`,
        `${y} वर्ष 6 महीने अर्थात ${months} महीने होते हैं। ब्याज ${p} × ${rate} × ${months} ÷ 1200 = ${si} रुपये होगा।`); },
    // 34. dar badhkar naya kul
    (r, d) => { const p = 100 * ri(r, 8, 16 + 8 * d), rate = pick(r, [5, 6, 7]),
        up = ri(r, 1, 3), t = ri(r, 2, 4 + d);
      const si = (p * (rate + up) * t) / 100;
      return Q(topicId,
        `₹${p} पर ब्याज दर ${rate}% से बढ़कर ${rate + up}% वार्षिक हो गई। नई दर से ${t} वर्षों बाद कुल कितने रुपये मिलेंगे?`,
        `The interest rate on ₹${p} increased from ${rate}% to ${rate + up}% per annum. At the new rate, how many rupees will be received in all after ${t} years?`,
        `${p + si}`,
        `नई दर ${rate + up}% से ब्याज ${p} × ${rate + up} × ${t} ÷ 100 = ${si} रुपये है। कुल राशि ${p} + ${si} = ${p + si} रुपये मिलेगी।`); },
    // 35. prati 100 rupaye dar phrasing
    (r, d) => { const p = 100 * ri(r, 6, 14 + 6 * d), rate = pick(r, RATE),
        t = ri(r, 2, 4 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `हर 100 रुपये पर हर वर्ष ${rate} रुपये साधारण ब्याज मिलता है। ₹${p} पर ${t} वर्षों में कितने रुपये ब्याज मिलेगा?`,
        `Simple interest of ${rate} rupees is received every year on every 100 rupees. How many rupees of interest will be received on ₹${p} in ${t} years?`,
        `${si}`,
        `ब्याज ${p} × ${rate} × ${t} ÷ 100 = ${si} रुपये मिलेगा।`); },
    // 36. SI diya ek varsh SI
    (r, d) => { const p = 100 * ri(r, 6, 14 + 6 * d), rate = pick(r, RATE),
        t = ri(r, 2, 5 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} पर ${t} वर्षों का साधारण ब्याज ₹${si} है। उसी दर से एक वर्ष का ब्याज कितने रुपये होगा?`,
        `The simple interest on ₹${p} for ${t} years is ₹${si}. At the same rate, how many rupees will be the interest for one year?`,
        `${si / t}`,
        `एक वर्ष का ब्याज ${si} ÷ ${t} = ${si / t} रुपये होगा।`); },
    // 37. aadha mool SI antar
    (r, d) => { const p = 200 * ri(r, 4, 10 + 5 * d), rate = pick(r, RATE),
        t = ri(r, 2, 4 + d);
      const siFull = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} के स्थान पर उसका आधा मूलधन जमा करने से ${rate}% वार्षिक साधारण ब्याज पर ${t} वर्षों में ब्याज कितने रुपये कम मिलेगा?`,
        `On depositing half the principal instead of ₹${p}, how many rupees less interest will be received in ${t} years at ${rate}% per annum simple interest?`,
        `${siFull / 2}`,
        `पूरे मूलधन पर ब्याज ${p} × ${rate} × ${t} ÷ 100 = ${siFull} रुपये है। आधे मूलधन पर ब्याज इसका आधा होगा, इसलिए ब्याज ${siFull} ÷ 2 = ${siFull / 2} रुपये कम मिलेगा।`); },
    // 38. do dar yojana chunav antar
    (r, d) => { const p = 1000 * ri(r, 2, 5 + 2 * d),
        r1 = pick(r, [6, 7, 8]), r2 = r1 + ri(r, 1, 3), t = ri(r, 2, 4 + d);
      const diff = (p * (r2 - r1) * t) / 100;
      return Q(topicId,
        `₹${p} के लिए एक योजना में ${r1}% तथा दूसरी योजना में ${r2}% वार्षिक साधारण ब्याज मिलता है। ${t} वर्षों में दूसरी योजना से कितने रुपये अधिक ब्याज मिलेगा?`,
        `For ₹${p}, one scheme gives ${r1}% and another scheme gives ${r2}% per annum simple interest. In ${t} years, how many rupees more interest will be received from the second scheme?`,
        `${diff}`,
        `दरों का अंतर ${r2} − ${r1} = ${r2 - r1}% है। अधिक ब्याज ${p} × ${r2 - r1} × ${t} ÷ 100 = ${diff} रुपये मिलेगा।`); },
    // 39. kul se SI pratishat sandarbh
    (r, d) => { const p = 100 * ri(r, 8, 16 + 8 * d), rate = pick(r, [5, 10, 15, 20]),
        t = ri(r, 2, 4 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} जमा करने पर ${t} वर्षों बाद कुल ₹${p + si} मिले। ब्याज मूलधन का कितने प्रतिशत रहा?`,
        `On depositing ₹${p}, a total of ₹${p + si} was received after ${t} years. The interest was what percentage of the principal?`,
        `${rate * t}%`,
        `ब्याज ${p + si} − ${p} = ${si} रुपये है। प्रतिशत ${si} ÷ ${p} × 100 = ${rate * t}% रहा।`); },
    // 40. rin chukana kul sandarbh
    (r, d) => { const p = 100 * ri(r, 20, 40 + 10 * d), rate = pick(r, [8, 10, 12]),
        t = ri(r, 2, 3 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} का ऋण ${rate}% वार्षिक साधारण ब्याज पर लिया गया। ${t} वर्षों बाद ऋण चुकाने के लिए कुल कितने रुपये देने होंगे?`,
        `A loan of ₹${p} was taken at ${rate}% per annum simple interest. After ${t} years, how many rupees will have to be paid in all to repay the loan?`,
        `${p + si}`,
        `ब्याज ${p} × ${rate} × ${t} ÷ 100 = ${si} रुपये है। कुल ${p} + ${si} = ${p + si} रुपये देने होंगे।`); },
    // 41. byaaj aadha samay ulta dar
    (r, d) => { const p = 100 * ri(r, 6, 14 + 6 * d), rate = pick(r, [6, 8, 10, 12]),
        t = ri(r, 2, 3 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `₹${p} पर ${t} वर्षों में साधारण ब्याज मूलधन का ${fr(si, p)} भाग मिला। ब्याज की वार्षिक दर कितने प्रतिशत है?`,
        `In ${t} years, simple interest equal to the ${fr(si, p)} part of the principal was received on ₹${p}. What is the annual rate of interest in percent?`,
        `${rate}%`,
        `ब्याज ${si} रुपये है। दर ${si} × 100 ÷ (${p} × ${t}) = ${rate}% वार्षिक है।`); },
    // 42. samay kam SI antar
    (r, d) => { const p = 100 * ri(r, 8, 16 + 8 * d), rate = pick(r, RATE),
        t = ri(r, 4, 6 + d), cut = ri(r, 1, 3);
      const diff = (p * rate * cut) / 100;
      return Q(topicId,
        `₹${p} को ${rate}% वार्षिक साधारण ब्याज पर ${t} वर्षों के स्थान पर ${cut} वर्ष कम समय के लिए जमा करने से ब्याज कितने रुपये कम मिलेगा?`,
        `On depositing ₹${p} at ${rate}% per annum simple interest for ${cut} years less instead of ${t} years, how many rupees less interest will be received?`,
        `${diff}`,
        `कम समय ${cut} वर्ष का ब्याज ${p} × ${rate} × ${cut} ÷ 100 = ${diff} रुपये है, इसलिए ब्याज इतना ही कम मिलेगा।`); },
    // 43. mool teen guna SI
    (r, d) => { const p = 100 * ri(r, 3, 8 + 4 * d), rate = pick(r, RATE),
        t = ri(r, 2, 4 + d);
      const si3 = (3 * p * rate * t) / 100;
      return Q(topicId,
        `मूलधन ₹${p} से बढ़ाकर उसका तीन गुना करने पर ${rate}% वार्षिक साधारण ब्याज से ${t} वर्षों का ब्याज कितने रुपये होगा?`,
        `On increasing the principal from ₹${p} to three times it, how many rupees will be the interest for ${t} years at ${rate}% per annum simple interest?`,
        `${si3}`,
        `तीन गुना मूलधन ${3 * p} रुपये है। ब्याज ${3 * p} × ${rate} × ${t} ÷ 100 = ${si3} रुपये होगा।`); },
    // 44. antim kul se byaaj hissa
    (r, d) => { const p = 100 * ri(r, 10, 20 + 10 * d * m), rate = pick(r, [5, 8, 10]),
        t = ri(r, 3, 5 + d);
      const si = (p * rate * t) / 100;
      return Q(topicId,
        `डाकघर में ₹${p} जमा करने पर ${rate}% वार्षिक साधारण ब्याज से ${t} वर्षों बाद कुल ₹${p + si} मिले। इनमें ब्याज का हिस्सा कितने रुपये है?`,
        `On depositing ₹${p} in a post office, a total of ₹${p + si} was received after ${t} years at ${rate}% per annum simple interest. How many rupees is the interest part in this?`,
        `${si}`,
        `ब्याज का हिस्सा ${p + si} − ${p} = ${si} रुपये है।`); },
  ];
}

/** Skill ke hisaab se Test Paper template-set E. */
export function testDeepE(
  skill: string, topicId: string, cls: number,
): TestTemplate[] {
  switch (skill) {
    case "algebra": return algebra(topicId, cls);
    case "equation": return equation(topicId, cls);
    case "ratio": return ratioSkill(topicId, cls);
    case "percent": return percent(topicId, cls);
    case "interest": return interest(topicId, cls);
    default: return [];
  }
}
