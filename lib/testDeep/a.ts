// Test Paper ke liye naye sawal-template (hissa A): place, addsub,
// mul, div, muldiv — har skill ke 44 alag dhaanche wale template.
// Har template ka jawab code me hisaab se nikla hai; galat jawab
// wale sawal me galat barabari "=" ke saath kabhi nahi likhi gayi.
// Class 3 me sankhya 1000 tak, dashamlav nahi; Class 3-5 me
// rinatmak sankhya nahi. Difficulty (1-5) se ank/charan badhte hain.
import type { Difficulty } from "../types";

export interface TestDraft {
  topicId: string;
  textHi: string;
  textEn: string;
  answer: string;
  solutionHi: string;
  solutionEn?: string;
}
type R = () => number;
export type TestTemplate = (r: R, d: Difficulty) => TestDraft;

const ri = (r: R, lo: number, hi: number) =>
  lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, a: T[]): T => a[Math.floor(r() * a.length)];
const gcd = (a: number, b: number): number =>
  b === 0 ? a : gcd(b, a % b);
const digs = (n: number): number[] =>
  String(Math.abs(Math.trunc(n))).split("").map(Number);
const dsum = (n: number): number => digs(n).reduce((s, x) => s + x, 0);
const valOf = (ds: number[]): number =>
  ds.reduce((s, x) => s * 10 + x, 0);
const roundTo = (n: number, base: number): number =>
  Math.round(n / base) * base;
const NAMES: [string, string][] = [
  ["रमेश", "Ramesh"], ["सुनीता", "Sunita"], ["अमित", "Amit"],
  ["पूजा", "Pooja"], ["विकास", "Vikas"], ["नेहा", "Neha"],
  ["काजल", "Kajal"], ["रोहित", "Rohit"], ["अंजली", "Anjali"],
  ["मोहन", "Mohan"],
];
const PLACE_HI = ["इकाई के स्थान", "दहाई के स्थान", "सैकड़े के स्थान",
  "हज़ार के स्थान", "दस हज़ार के स्थान", "लाख के स्थान",
  "दस लाख के स्थान", "करोड़ के स्थान"];
const PLACE_EN = ["ones place", "tens place", "hundreds place",
  "thousands place", "ten-thousands place", "lakhs place",
  "ten-lakhs place", "crores place"];
const COUNT_HI = ["इकाइयाँ", "दहाइयाँ", "सैकड़े", "हज़ार", "दस हज़ार",
  "लाख", "दस लाख", "करोड़"];
const COUNT_EN = ["ones", "tens", "hundreds", "thousands",
  "ten-thousands", "lakhs", "ten-lakhs", "crores"];

export function testDeepA(
  skill: string, topicId: string, cls: number,
): TestTemplate[] {
  const c = Number.isFinite(cls)
    ? Math.max(3, Math.min(12, Math.trunc(cls))) : 3;
  const maxDig = c <= 3 ? 3 : c === 4 ? 4 : c === 5 ? 5
    : c === 6 ? 6 : c <= 8 ? 7 : 8;
  // Paise/count ka paimana class ke saath badhta hai, par Class 3
  // me kul maan 1000 ke andar rakhne ke liye har template apni
  // seema khud jaanchta hai.
  const moneyK = c <= 3 ? 1 : c === 4 ? 3 : c === 5 ? 8
    : c === 6 ? 20 : c === 7 ? 45 : c === 8 ? 90 : 180;
  const Q = (textHi: string, textEn: string, answer: string | number,
    solutionHi: string, solutionEn: string): TestDraft => ({
    topicId, textHi, textEn, answer: String(answer),
    solutionHi, solutionEn,
  });
  const digFor = (d: Difficulty, extra = 0): number =>
    Math.max(2, Math.min(maxDig,
      (c <= 3 ? 3 : c === 4 ? 4 : 5) + extra + (d >= 4 ? 1 : 0)));
  const randDigits = (r: R, digits: number, firstMin = 1): number[] => {
    const ds = [ri(r, firstMin, 9)];
    for (let i = 1; i < digits; i++) ds.push(ri(r, 0, 9));
    return ds;
  };
  const distinctDigits = (r: R, digits: number,
    withZero: boolean): number[] => {
    const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const out: number[] = [];
    while (out.length < digits - (withZero ? 1 : 0)) {
      const x = pool.splice(Math.floor(r() * pool.length), 1)[0];
      out.push(x);
    }
    if (withZero) out.push(0);
    return out;
  };
  // Gunanphal class-seema ke andar rakho (Class 3 me 1000 tak):
  // pehla gunank ghata kar seema me lao, jawab hisaab se hi niklega.
  const prodCap = c <= 3 ? 1000 : c === 4 ? 12000
    : c === 5 ? 80000 : 600000;
  const fitProd = (a: number, b: number, cap = prodCap): number =>
    a * b <= cap ? a : Math.max(2, Math.floor(cap / Math.max(1, b)));
  const permsOf = (ds: number[]): number[] => {
    if (ds.length <= 1) return [valOf(ds)];
    const out: number[] = [];
    ds.forEach((x, i) => {
      if (x === 0 && i === 0) return;
      const rest = [...ds.slice(0, i), ...ds.slice(i + 1)];
      for (const p of permsOf(rest)) {
        const s = String(x) + String(p).padStart(rest.length, "0");
        out.push(Number(s));
      }
    });
    return [...new Set(out)].sort((a, b) => a - b);
  };

  // ---------------- place: sthan maan / ank ----------------
  const place: TestTemplate[] = [
    // place-01: sthan maan seedha
    (r, d) => {
      const digits = digFor(d);
      const p = ri(r, 1, digits - 1);
      const ds = randDigits(r, digits);
      ds[digits - 1 - p] = ri(r, 2, 9);
      const n = valOf(ds), x = ds[digits - 1 - p];
      const ans = x * 10 ** p;
      return Q(
        `संख्या ${n} में ${PLACE_HI[p]} वाले अंक का स्थान मान कितना है?`,
        `What is the place value of the digit at the ${PLACE_EN[p]} in the number ${n}?`,
        ans,
        `${PLACE_HI[p]} पर अंक ${x} है। स्थान मान ${x} × ${10 ** p} = ${ans}।`,
        `The digit at the ${PLACE_EN[p]} is ${x}. Its place value is ${x} × ${10 ** p} = ${ans}.`);
    },
    // place-02: vistarit roop me gayab pad
    (r, d) => {
      const digits = digFor(d);
      const ds = randDigits(r, digits, 2);
      const n = valOf(ds);
      const p = ri(r, 0, digits - 2);
      const terms = ds.map((x, i) =>
        digits - 1 - i === p ? "□" : String(x * 10 ** (digits - 1 - i)));
      const missing = ds[digits - 1 - p] * 10 ** p;
      const others = n - missing;
      return Q(
        `विस्तारित रूप ${terms.join(" + ")} से संख्या ${n} बनती है। □ का मान कितना है?`,
        `The expanded form ${terms.join(" + ")} makes the number ${n}. What is the value of □?`,
        missing,
        `बाकी पदों का योग ${others} है। □ का मान ${n} − ${others} = ${missing}।`,
        `The other terms add up to ${others}. So □ = ${n} − ${others} = ${missing}.`);
    },
    // place-03: sthan-ginti se sankhya banana
    (r, d) => {
      const digits = digFor(d);
      const ds = randDigits(r, digits);
      if (digits >= 4 && d >= 3) ds[digits - 2] = 0;
      const n = valOf(ds);
      const hiParts = ds.map((x, i) =>
        `${x} ${COUNT_HI[digits - 1 - i]}`).join(", ");
      const enParts = ds.map((x, i) =>
        `${x} ${COUNT_EN[digits - 1 - i]}`).join(", ");
      const expanded = ds.map((x, i) =>
        x * 10 ** (digits - 1 - i)).join(" + ");
      return Q(
        `${hiParts} से बनी संख्या कितनी है?`,
        `What number is formed by ${enParts}?`,
        n,
        `विस्तारित रूप ${expanded} = ${n}। इसलिए संख्या ${n} है।`,
        `In expanded form, ${expanded} = ${n}. So the number is ${n}.`);
    },
    // place-04: diye ankon se sabse badi sankhya (shunya sahit)
    (r, d) => {
      const digits = digFor(d);
      const ds = distinctDigits(r, digits, true);
      const ans = valOf([...ds].sort((a, b) => b - a));
      return Q(
        `अंकों ${ds.join(", ")} का प्रयोग करके, हर अंक एक ही बार लेकर, सबसे बड़ी संख्या कितनी बनेगी?`,
        `Using the digits ${ds.join(", ")}, each digit only once, what is the greatest number that can be formed?`,
        ans,
        `अंकों को घटते क्रम में रखने पर सबसे बड़ी संख्या ${ans} बनती है।`,
        `Arranging the digits in decreasing order gives the greatest number, ${ans}.`);
    },
    // place-05: diye ankon se sabse chhoti sankhya (shunya aage nahi)
    (r, d) => {
      const digits = digFor(d);
      const ds = distinctDigits(r, digits, true);
      const sorted = [...ds].sort((a, b) => a - b);
      const first = sorted.find((x) => x !== 0) as number;
      const rest = sorted.filter((x) => x !== first);
      const ans = valOf([first, ...rest]);
      return Q(
        `अंकों ${ds.join(", ")} से, हर अंक एक बार प्रयोग करके, सबसे छोटी संख्या कितनी बनेगी?`,
        `Using the digits ${ds.join(", ")}, each digit once, what is the smallest number that can be formed?`,
        ans,
        `शून्य सबसे आगे नहीं आ सकता, इसलिए सबसे छोटा अशून्य अंक आगे रखकर संख्या ${ans} बनती है।`,
        `Zero cannot come first, so the smallest non-zero digit comes first and the number is ${ans}.`);
    },
    // place-06: sabse badi aur sabse chhoti ka antar
    (r, d) => {
      const digits = c <= 3 ? 3 : digFor(d, -1);
      const ds = distinctDigits(r, digits, false);
      const big = valOf([...ds].sort((a, b) => b - a));
      const small = valOf([...ds].sort((a, b) => a - b));
      return Q(
        `अंकों ${ds.join(", ")} से बनी सबसे बड़ी और सबसे छोटी संख्या का अंतर कितना है?`,
        `What is the difference between the greatest and the smallest numbers formed with the digits ${ds.join(", ")}?`,
        big - small,
        `सबसे बड़ी संख्या ${big} और सबसे छोटी ${small} है। अंतर ${big} − ${small} = ${big - small}।`,
        `The greatest number is ${big} and the smallest is ${small}. The difference is ${big} − ${small} = ${big - small}.`);
    },
    // place-07: theek pehle aur theek baad wali sankhya (joda)
    (r, d) => {
      const digits = digFor(d);
      let n = valOf(randDigits(r, digits));
      if (c <= 3 && n > 998) n = 998;
      if (n % 10 === 0) n += ri(r, 1, 9);
      return Q(
        `संख्या ${n} के ठीक पहले वाली और ठीक बाद वाली संख्या कौन-सी हैं?`,
        `What are the numbers just before and just after ${n}?`,
        `${n - 1}, ${n + 1}`,
        `ठीक पहले वाली संख्या ${n} − 1 = ${n - 1} और ठीक बाद वाली ${n} + 1 = ${n + 1} है।`,
        `The number just before is ${n} − 1 = ${n - 1} and the number just after is ${n} + 1 = ${n + 1}.`);
    },
    // place-08: nikatatam dahai tak gol
    (r, d) => {
      const hi = c <= 3 ? 990 : 90 * 10 ** (digFor(d) - 2);
      let n = ri(r, 47, hi);
      if (n % 10 === 0 || n % 10 === 5) n += 2;
      const ans = roundTo(n, 10);
      return Q(
        `संख्या ${n} को निकटतम दहाई तक गोल करने पर कितनी संख्या मिलेगी?`,
        `What number is obtained when ${n} is rounded off to the nearest ten?`,
        ans,
        `इकाई अंक ${n % 10} है, इसलिए ${n} निकटतम दहाई ${ans} तक गोल होता है।`,
        `The ones digit is ${n % 10}, so ${n} rounds off to ${ans} to the nearest ten.`);
    },
    // place-09: nikatatam saikda/hazaar tak gol
    (r, d) => {
      const base = c <= 3 ? 100 : c <= 5 ? 1000 : 10000;
      let n = ri(r, base + base / 10, base * (4 + d));
      if (c <= 3) n = ri(r, 140, 960);
      if (n % base === 0 || n % base === base / 2) n += base / 10;
      const ans = roundTo(n, base);
      const baseHi = base === 100 ? "सैकड़े" : base === 1000 ? "हज़ार" : "दस हज़ार";
      const baseEn = base === 100 ? "hundred" : base === 1000 ? "thousand" : "ten thousand";
      return Q(
        `${n} को निकटतम ${baseHi} तक गोल करने पर मान कितना होगा?`,
        `What is the value of ${n} when rounded off to the nearest ${baseEn}?`,
        ans,
        `${n} दो क्रमागत ${baseHi} मानों में से ${ans} के अधिक निकट है, इसलिए गोल मान ${ans} है।`,
        `${n} is closer to ${ans} than to the other neighbouring ${baseEn}, so the rounded value is ${ans}.`);
    },
    // place-10: do sankhyaon ki tulna, badi kitni zyada
    (r, d) => {
      const digits = digFor(d);
      const a = valOf(randDigits(r, digits));
      let b = valOf(randDigits(r, digits));
      if (b === a) b += 7;
      const big = Math.max(a, b), small = Math.min(a, b);
      return Q(
        `संख्याओं ${a} और ${b} में बड़ी संख्या छोटी संख्या से कितनी अधिक है?`,
        `By how much is the greater of the numbers ${a} and ${b} more than the smaller one?`,
        big - small,
        `बड़ी संख्या ${big} और छोटी ${small} है। अधिकता ${big} − ${small} = ${big - small}।`,
        `The greater number is ${big} and the smaller is ${small}. It is more by ${big} − ${small} = ${big - small}.`);
    },
    // place-11: aarohi kram me teesri sankhya
    (r, d) => {
      const digits = digFor(d, -1);
      const set = new Set<number>();
      while (set.size < 4) set.add(valOf(randDigits(r, digits)));
      const list = [...set];
      const sorted = [...list].sort((a, b) => a - b);
      return Q(
        `संख्याओं ${list.join(", ")} को आरोही क्रम में रखने पर तीसरी संख्या कितनी होगी?`,
        `When the numbers ${list.join(", ")} are arranged in ascending order, what is the third number?`,
        sorted[2],
        `आरोही क्रम ${sorted.join(", ")} है। इसमें तीसरी संख्या ${sorted[2]} है।`,
        `The ascending order is ${sorted.join(", ")}. The third number in it is ${sorted[2]}.`);
    },
    // place-12: avarohi kram me dusri sankhya
    (r, d) => {
      const digits = digFor(d, -1);
      const set = new Set<number>();
      while (set.size < 4) set.add(valOf(randDigits(r, digits)));
      const list = [...set];
      const sorted = [...list].sort((a, b) => b - a);
      return Q(
        `${list.join(", ")} को अवरोही क्रम में लिखने पर दूसरे स्थान पर कौन-सी संख्या आएगी?`,
        `When ${list.join(", ")} are written in descending order, which number comes at the second place?`,
        sorted[1],
        `अवरोही क्रम ${sorted.join(", ")} है, इसलिए दूसरे स्थान पर ${sorted[1]} है।`,
        `The descending order is ${sorted.join(", ")}, so the number at the second place is ${sorted[1]}.`);
    },
    // place-13: do sankhyaon ke beech kitni sankhyayein
    (r, d) => {
      const gap = ri(r, 6, 20 + 15 * d) * (c <= 3 ? 1 : c <= 5 ? 3 : 9);
      const a = ri(r, 40, c <= 3 ? 900 - gap : 4000 * moneyK);
      const b = a + gap;
      return Q(
        `${a} और ${b} के बीच कुल कितनी पूर्ण संख्याएँ हैं?`,
        `How many whole numbers are there between ${a} and ${b}?`,
        gap - 1,
        `बीच की संख्याओं की गिनती ${b} − ${a} − 1 = ${gap - 1} है।`,
        `The count of numbers between them is ${b} − ${a} − 1 = ${gap - 1}.`);
    },
    // place-14: ankon ka yog
    (r, d) => {
      const n = valOf(randDigits(r, digFor(d), 2));
      return Q(
        `संख्या ${n} के सभी अंकों का योग कितना है?`,
        `What is the sum of all the digits of the number ${n}?`,
        dsum(n),
        `अंकों का योग ${digs(n).join(" + ")} = ${dsum(n)} है।`,
        `The sum of the digits is ${digs(n).join(" + ")} = ${dsum(n)}.`);
    },
    // place-15: ek hi ank do sthanon par, sthan-maan antar
    (r, d) => {
      const digits = digFor(d);
      const p = digits - 1, q = ri(r, 0, digits - 3 < 0 ? 0 : digits - 3);
      const ds = randDigits(r, digits);
      const x = ri(r, 2, 9);
      ds[0] = x;
      ds[digits - 1 - q] = x;
      const n = valOf(ds);
      const ans = x * 10 ** p - x * 10 ** q;
      return Q(
        `संख्या ${n} में अंक ${x} दो स्थानों पर आया है। उसके दोनों स्थान मानों का अंतर कितना है?`,
        `In the number ${n}, the digit ${x} occurs at two places. What is the difference of its two place values?`,
        ans,
        `बड़ा स्थान मान ${x * 10 ** p} और छोटा ${x * 10 ** q} है। अंतर ${x * 10 ** p} − ${x * 10 ** q} = ${ans}।`,
        `The greater place value is ${x * 10 ** p} and the smaller is ${x * 10 ** q}. The difference is ${x * 10 ** p} − ${x * 10 ** q} = ${ans}.`);
    },
    // place-16: sthan maan aur ank-maan ka antar
    (r, d) => {
      const digits = digFor(d);
      const p = ri(r, 1, digits - 1);
      const ds = randDigits(r, digits);
      ds[digits - 1 - p] = ri(r, 3, 9);
      const n = valOf(ds), x = ds[digits - 1 - p];
      const ans = x * 10 ** p - x;
      return Q(
        `${n} में ${PLACE_HI[p]} वाले अंक के स्थान मान और उसके अंक-मान का अंतर कितना है?`,
        `In ${n}, what is the difference between the place value and the face value of the digit at the ${PLACE_EN[p]}?`,
        ans,
        `स्थान मान ${x * 10 ** p} और अंक-मान ${x} है। अंतर ${x * 10 ** p} − ${x} = ${ans}।`,
        `The place value is ${x * 10 ** p} and the face value is ${x}. The difference is ${x * 10 ** p} − ${x} = ${ans}.`);
    },
    // place-17: ank-yog se gayab ank
    (r, d) => {
      const digits = digFor(d);
      const ds = randDigits(r, digits, 2);
      const at = ri(r, 1, digits - 1);
      const shown = ds.map((x, i) => i === at ? "□" : String(x)).join("");
      const total = ds.reduce((s, x) => s + x, 0);
      const known = total - ds[at];
      return Q(
        `संख्या ${shown} के अंकों का योग ${total} है। □ के स्थान पर कौन-सा अंक है?`,
        `The sum of the digits of the number ${shown} is ${total}. Which digit is in place of □?`,
        ds[at],
        `ज्ञात अंकों का योग ${known} है। गायब अंक ${total} − ${known} = ${ds[at]} है।`,
        `The known digits add up to ${known}. The missing digit is ${total} − ${known} = ${ds[at]}.`);
    },
    // place-18: dahai-ikai sambandh se gayab ank
    (r, d) => {
      const ones = ri(r, 1, 5);
      const k = ri(r, 1, 4);
      const tens = ones + k;
      const head = c <= 4 ? [ri(r, 2, 9)] : [ri(r, 2, 9), ri(r, 0, 9)];
      const shown = [...head.map(String), "□", String(ones)].join("");
      const n = valOf([...head, tens, ones]);
      return Q(
        `संख्या ${shown} में दहाई का अंक इकाई के अंक से ${k} अधिक है। पूरी संख्या कितनी है?`,
        `In the number ${shown}, the tens digit is ${k} more than the ones digit. What is the complete number?`,
        n,
        `इकाई अंक ${ones} है, इसलिए दहाई अंक ${ones} + ${k} = ${tens} होगा। पूरी संख्या ${n} है।`,
        `The ones digit is ${ones}, so the tens digit is ${ones} + ${k} = ${tens}. The complete number is ${n}.`);
    },
    // place-19: ank ultane par antar
    (r, d) => {
      const digits = c <= 3 ? 3 : digFor(d, -1);
      const ds = randDigits(r, digits, 2);
      if (ds[digits - 1] === 0) ds[digits - 1] = ri(r, 1, 9);
      if (ds[0] === ds[digits - 1]) ds[digits - 1] = ds[0] === 9 ? 8 : ds[0] + 1;
      const n = valOf(ds);
      const rev = valOf([...ds].reverse());
      const big = Math.max(n, rev), small = Math.min(n, rev);
      return Q(
        `संख्या ${n} के अंकों को उलटे क्रम में लिखने से बनी संख्या और असली संख्या का अंतर कितना है?`,
        `What is the difference between the number formed by reversing the digits of ${n} and the original number?`,
        big - small,
        `उलटने से बनी संख्या ${rev} है। अंतर ${big} − ${small} = ${big - small}।`,
        `Reversing the digits gives ${rev}. The difference is ${big} − ${small} = ${big - small}.`);
    },
    // place-20: dahai-ikai badalne par vriddhi
    (r, d) => {
      const digits = digFor(d, -1);
      const ds = randDigits(r, digits, 2);
      const tens = ri(r, 1, 6);
      const ones = tens + ri(r, 1, 9 - tens);
      ds[digits - 2] = tens;
      ds[digits - 1] = ones;
      const n = valOf(ds);
      const swapped = n + (ones - tens) * 9;
      return Q(
        `संख्या ${n} के दहाई और इकाई अंक आपस में बदल दिए जाएँ तो संख्या कितनी बढ़ जाएगी?`,
        `If the tens and ones digits of ${n} are interchanged, by how much will the number increase?`,
        swapped - n,
        `बदलने पर संख्या ${swapped} बनती है। वृद्धि ${swapped} − ${n} = ${swapped - n} है।`,
        `After interchanging, the number becomes ${swapped}. The increase is ${swapped} − ${n} = ${swapped - n}.`);
    },
    // place-21: A se B tak dono sahit ginti
    (r, d) => {
      const count = ri(r, 15, 40 + 25 * d) * (c <= 3 ? 1 : c <= 5 ? 4 : 15);
      const a = ri(r, 30, c <= 3 ? 950 - count : 5000 * moneyK);
      const b = a + count - 1;
      return Q(
        `${a} से ${b} तक, दोनों सिरों को मिलाकर, कुल कितनी संख्याएँ हैं?`,
        `How many numbers are there from ${a} to ${b}, including both ends?`,
        count,
        `गिनती ${b} − ${a} + 1 = ${count} है।`,
        `The count is ${b} − ${a} + 1 = ${count}.`);
    },
    // place-22: diye dayre me sam sankhyaon ki ginti
    (r, d) => {
      const a = ri(r, 21, c <= 3 ? 700 : 3000 * moneyK);
      const span = ri(r, 20, 30 + 20 * d) * (c <= 3 ? 1 : c <= 5 ? 3 : 10);
      const b = a + span;
      const first = a % 2 === 0 ? a : a + 1;
      const ans = first > b ? 0 : Math.floor((b - first) / 2) + 1;
      return Q(
        `${a} से ${b} तक, दोनों सिरों को मिलाकर, सम संख्याएँ कितनी हैं?`,
        `How many even numbers are there from ${a} to ${b}, including both ends?`,
        ans,
        `पहली सम संख्या ${first} है और हर दूसरी संख्या सम है, इसलिए कुल ${ans} सम संख्याएँ हैं।`,
        `The first even number is ${first} and every second number after it is even, so there are ${ans} even numbers in all.`);
    },
    // place-23: ank-yog diya, sabse chhoti sankhya
    (r, d) => {
      const digits = c <= 3 ? 3 : c <= 5 ? 4 : 5;
      const total = ri(r, digits + 2, digits * 6 + d);
      const ds = new Array(digits).fill(0);
      ds[0] = 1;
      let left = total - 1;
      for (let i = digits - 1; i >= 1 && left > 0; i--) {
        const add = Math.min(9, left);
        ds[i] += add;
        left -= add;
      }
      if (left > 0) ds[0] += left;
      const ans = valOf(ds);
      return Q(
        `${digits} अंकों वाली सबसे छोटी संख्या कितनी है जिसके अंकों का योग ${total} हो?`,
        `What is the smallest ${digits}-digit number whose digits add up to ${total}?`,
        ans,
        `बड़ा अंक जितना हो सके दाईं ओर रखने पर संख्या ${ans} बनती है और अंकों का योग ${total} रहता है।`,
        `Keeping the larger digits as far right as possible gives ${ans}, whose digits add up to ${total}.`);
    },
    // place-24: ank-yog diya, sabse badi sankhya
    (r, d) => {
      const digits = c <= 3 ? 3 : c <= 5 ? 4 : 5;
      const total = ri(r, digits + 3, digits * 7);
      const ds = new Array(digits).fill(0);
      let left = total;
      for (let i = 0; i < digits && left > 0; i++) {
        const add = Math.min(9, left);
        ds[i] = add;
        left -= add;
      }
      const ans = valOf(ds);
      return Q(
        `अंकों का योग ${total} रखने वाली ${digits} अंकों की सबसे बड़ी संख्या कितनी है?`,
        `What is the greatest ${digits}-digit number whose digit sum is ${total}?`,
        ans,
        `बड़ा अंक जितना हो सके बाईं ओर रखने पर संख्या ${ans} बनती है और अंकों का योग ${total} रहता है।`,
        `Keeping the larger digits as far left as possible gives ${ans}, whose digits add up to ${total}.`);
    },
    // place-25: teen-ank sankhya sharton se
    (r, d) => {
      const ones = ri(r, 1, 5);
      const k = ri(r, 1, 4);
      const tens = ones + k;
      const hundreds = ri(r, 2, 9);
      const total = hundreds + tens + ones;
      const n = hundreds * 100 + tens * 10 + ones;
      return Q(
        `तीन अंकों की एक संख्या का सैकड़े का अंक ${hundreds} है, अंकों का योग ${total} है और दहाई का अंक इकाई के अंक से ${k} अधिक है। वह संख्या कितनी है?`,
        `A three-digit number has hundreds digit ${hundreds}, digit sum ${total}, and its tens digit is ${k} more than its ones digit. What is the number?`,
        n,
        `दहाई और इकाई का योग ${total} − ${hundreds} = ${tens + ones} है और उनका अंतर ${k} है, इसलिए दहाई अंक ${tens} और इकाई अंक ${ones} है। संख्या ${n} है।`,
        `The tens and ones digits add up to ${total} − ${hundreds} = ${tens + ones} and differ by ${k}, so they are ${tens} and ${ones}. The number is ${n}.`);
    },
    // place-26: ank ikai ki or se kaun se sthan par
    (r, d) => {
      const digits = digFor(d);
      const ds = distinctDigits(r, digits, false);
      const at = ri(r, 0, digits - 1);
      const n = valOf(ds);
      const posFromRight = digits - at;
      return Q(
        `संख्या ${n} में अंक ${ds[at]} इकाई की ओर से गिनने पर किस स्थान पर है? स्थान की संख्या कितनी है?`,
        `In the number ${n}, at which place from the ones side is the digit ${ds[at]}? What is the place number?`,
        posFromRight,
        `इकाई की ओर से गिनने पर अंक ${ds[at]} स्थान संख्या ${posFromRight} पर आता है।`,
        `Counting from the ones side, the digit ${ds[at]} comes at place number ${posFromRight}.`);
    },
    // place-27: sankhya me kul dahaiyaan
    (r, d) => {
      const n = valOf(randDigits(r, digFor(d), 2));
      const ans = Math.floor(n / 10);
      return Q(
        `संख्या ${n} में कुल कितनी दहाइयाँ हैं?`,
        `How many tens are there in all in the number ${n}?`,
        ans,
        `${n} में दहाइयों की कुल गिनती ${ans} है, क्योंकि ${ans} × 10 = ${ans * 10} और शेष ${n % 10} बचता है।`,
        `The total number of tens in ${n} is ${ans}, because ${ans} × 10 = ${ans * 10} with ${n % 10} left over.`);
    },
    // place-28: poore saikde aur shesh (joda)
    (r, d) => {
      const n = valOf(randDigits(r, digFor(d), 2));
      const hundreds = Math.floor(n / 100);
      const rem = n % 100;
      return Q(
        `संख्या ${n} में पूरे सैकड़े कितने हैं और सैकड़े बनाने के बाद शेष कितना बचता है?`,
        `How many whole hundreds are there in ${n}, and how much is left over after making the hundreds?`,
        `${hundreds}, ${rem}`,
        `${hundreds} × 100 = ${hundreds * 100} होता है। शेष ${n} − ${hundreds * 100} = ${rem} बचता है।`,
        `${hundreds} × 100 = ${hundreds * 100}. The amount left over is ${n} − ${hundreds * 100} = ${rem}.`);
    },
    // place-29: vistarit roop me padon ki ginti
    (r, d) => {
      const digits = digFor(d);
      const ds = randDigits(r, digits, 2);
      ds[digits - 2] = 0;
      if (digits >= 4) ds[1] = ri(r, 1, 9);
      const n = valOf(ds);
      const ans = ds.filter((x) => x !== 0).length;
      return Q(
        `संख्या ${n} को विस्तारित रूप में लिखने पर कितने पद आएँगे?`,
        `How many terms will there be when the number ${n} is written in expanded form?`,
        ans,
        `शून्य वाले स्थान का पद नहीं आता। अशून्य अंक ${ans} हैं, इसलिए विस्तारित रूप में ${ans} पद आएँगे।`,
        `A zero digit gives no term. There are ${ans} non-zero digits, so the expanded form has ${ans} terms.`);
    },
    // place-30: beech ka shunya hatane par kami
    (r, d) => {
      const digits = c <= 3 ? 3 : digFor(d, -1);
      const ds = randDigits(r, digits, 2);
      const zeroAt = ri(r, 1, digits - 2);
      ds[zeroAt] = 0;
      if (ds[digits - 1] === 0) ds[digits - 1] = ri(r, 1, 9);
      const n = valOf(ds);
      const smaller = valOf(ds.filter((_, i) => i !== zeroAt));
      return Q(
        `संख्या ${n} के बीच का शून्य हटा दिया जाए तो बनी संख्या असली संख्या से कितनी छोटी होगी?`,
        `If the zero in the middle of ${n} is removed, by how much will the new number be smaller than the original number?`,
        n - smaller,
        `शून्य हटाने पर संख्या ${smaller} बनती है। कमी ${n} − ${smaller} = ${n - smaller} है।`,
        `Removing the zero gives ${smaller}. It is smaller by ${n} − ${smaller} = ${n - smaller}.`);
    },
    // place-31: gol karke yog ka andaza
    (r, d) => {
      const hi = c <= 3 ? 460 : 900 * moneyK;
      let a = ri(r, 120, hi), b = ri(r, 130, hi);
      if (a % 100 === 50) a += 10;
      if (b % 100 === 50) b += 10;
      const ans = roundTo(a, 100) + roundTo(b, 100);
      return Q(
        `${a} और ${b} दोनों को निकटतम सैकड़े तक गोल करके जोड़ने पर योग का अंदाज़ा कितना आएगा?`,
        `What is the estimated sum when ${a} and ${b} are both rounded off to the nearest hundred and then added?`,
        ans,
        `${a} का गोल मान ${roundTo(a, 100)} और ${b} का गोल मान ${roundTo(b, 100)} है। अंदाज़ा योग ${roundTo(a, 100)} + ${roundTo(b, 100)} = ${ans} है।`,
        `${a} rounds to ${roundTo(a, 100)} and ${b} rounds to ${roundTo(b, 100)}. The estimated sum is ${roundTo(a, 100)} + ${roundTo(b, 100)} = ${ans}.`);
    },
    // place-32: galat sthan-maan pehchanna, sahi maan
    (r, d) => {
      const digits = digFor(d);
      const p = ri(r, 2, digits - 1);
      const ds = randDigits(r, digits);
      ds[digits - 1 - p] = ri(r, 3, 9);
      const n = valOf(ds), x = ds[digits - 1 - p];
      const wrong = x * 10 ** (p - 1);
      const ans = x * 10 ** p;
      return Q(
        `एक विद्यार्थी ने संख्या ${n} में ${PLACE_HI[p]} वाले अंक का स्थान मान ${wrong} लिखा। सही स्थान मान कितना है?`,
        `A student wrote the place value of the digit at the ${PLACE_EN[p]} in ${n} as ${wrong}. What is the correct place value?`,
        ans,
        `उस स्थान पर अंक ${x} है। सही स्थान मान ${x} × ${10 ** p} = ${ans} है।`,
        `The digit at that place is ${x}. The correct place value is ${x} × ${10 ** p} = ${ans}.`);
    },
    // place-33: diye sthan par kaun sa ank
    (r, d) => {
      const digits = digFor(d);
      const p = ri(r, 1, digits - 1);
      const ds = randDigits(r, digits);
      const n = valOf(ds);
      return Q(
        `संख्या ${n} में ${PLACE_HI[p]} पर कौन-सा अंक है?`,
        `Which digit is at the ${PLACE_EN[p]} in the number ${n}?`,
        ds[digits - 1 - p],
        `${n} में ${PLACE_HI[p]} पर अंक ${ds[digits - 1 - p]} है।`,
        `In ${n}, the digit at the ${PLACE_EN[p]} is ${ds[digits - 1 - p]}.`);
    },
    // place-34: gol sankhya se pehle wali ka ank-yog
    (r, d) => {
      const base = c <= 3 ? 100 : c <= 5 ? 1000 : 10000;
      const k = ri(r, 3, 9);
      const round = k * base;
      const prev = round - 1;
      return Q(
        `${round} से ठीक पहले वाली संख्या के अंकों का योग कितना है?`,
        `What is the sum of the digits of the number just before ${round}?`,
        dsum(prev),
        `ठीक पहले वाली संख्या ${prev} है। उसके अंकों का योग ${digs(prev).join(" + ")} = ${dsum(prev)} है।`,
        `The number just before is ${prev}. The sum of its digits is ${digs(prev).join(" + ")} = ${dsum(prev)}.`);
    },
    // place-35: sankhya rekha par saikda-dahai chhalang
    (r, d) => {
      const hundreds = ri(r, 1, 3 + Math.floor(d / 2));
      const start = ri(r, 120, c <= 3 ? 1000 - hundreds * 100 : 4000 * moneyK);
      const tens = ri(r, 1, 8);
      const ans = start + hundreds * 100 - tens * 10;
      return Q(
        `संख्या रेखा पर ${start} से ${hundreds} सैकड़े आगे बढ़कर फिर ${tens} दहाई पीछे आया जाए तो किस संख्या पर पहुँचेंगे?`,
        `On a number line, starting from ${start}, moving ${hundreds} hundreds forward and then ${tens} tens back, which number is reached?`,
        ans,
        `${hundreds} सैकड़े आगे जाने पर ${start} + ${hundreds * 100} = ${start + hundreds * 100} मिलता है। फिर ${tens} दहाई पीछे आने पर ${start + hundreds * 100} − ${tens * 10} = ${ans} मिलता है।`,
        `Moving ${hundreds} hundreds forward gives ${start} + ${hundreds * 100} = ${start + hundreds * 100}. Moving ${tens} tens back then gives ${start + hundreds * 100} − ${tens * 10} = ${ans}.`);
    },
    // place-36: ek ank badhane par sankhya ki vriddhi
    (r, d) => {
      const digits = digFor(d);
      const p = ri(r, 1, digits - 1);
      const ds = randDigits(r, digits);
      ds[digits - 1 - p] = ri(r, 1, 6);
      const n = valOf(ds);
      const k = ri(r, 1, 3);
      const ans = k * 10 ** p;
      return Q(
        `संख्या ${n} के ${PLACE_HI[p]} वाले अंक को ${k} बढ़ा दिया जाए तो संख्या कितनी बढ़ जाएगी?`,
        `If the digit at the ${PLACE_EN[p]} of ${n} is increased by ${k}, by how much will the number increase?`,
        ans,
        `उस स्थान का मान ${k} × ${10 ** p} = ${ans} बढ़ता है, इसलिए संख्या भी ${ans} बढ़ जाएगी।`,
        `The value at that place increases by ${k} × ${10 ** p} = ${ans}, so the number also increases by ${ans}.`);
    },
    // place-37: ek ank shunya karne par kami
    (r, d) => {
      const digits = digFor(d);
      const p = ri(r, 2, digits - 1);
      const ds = randDigits(r, digits);
      ds[digits - 1 - p] = ri(r, 2, 9);
      const n = valOf(ds), x = ds[digits - 1 - p];
      const ans = x * 10 ** p;
      return Q(
        `${n} के ${PLACE_HI[p]} वाले अंक को शून्य कर दिया जाए तो संख्या कितनी घट जाएगी?`,
        `If the digit at the ${PLACE_EN[p]} of ${n} is changed to zero, by how much will the number decrease?`,
        ans,
        `उस अंक का स्थान मान ${x} × ${10 ** p} = ${ans} है। उसे शून्य करने पर संख्या ${ans} घट जाएगी।`,
        `The place value of that digit is ${x} × ${10 ** p} = ${ans}. Changing it to zero decreases the number by ${ans}.`);
    },
    // place-38: kin do lagatar saikdon ke beech (joda)
    (r, d) => {
      let n = valOf(randDigits(r, digFor(d), 2));
      if (n % 100 === 0) n += 37;
      const low = Math.floor(n / 100) * 100;
      return Q(
        `संख्या ${n} किन दो क्रमागत सैकड़ों के बीच स्थित है?`,
        `Between which two consecutive hundreds does the number ${n} lie?`,
        `${low}, ${low + 100}`,
        `${n} से छोटा निकटतम सैकड़ा ${low} है और उससे अगला सैकड़ा ${low + 100} है।`,
        `The nearest hundred below ${n} is ${low} and the next hundred is ${low + 100}.`);
    },
    // place-39: kis saikde ke zyada paas
    (r, d) => {
      let n = valOf(randDigits(r, digFor(d), 2));
      if (n % 100 === 0 || n % 100 === 50) n += 13;
      const ans = roundTo(n, 100);
      return Q(
        `${n} किस सैकड़े के अधिक निकट है?`,
        `To which hundred is ${n} closer?`,
        ans,
        `${n} का निकटतम सैकड़ा ${ans} है, इसलिए यह उसी के अधिक निकट है।`,
        `The nearest hundred to ${n} is ${ans}, so it is closer to that hundred.`);
    },
    // place-40: seema se badi sabse chhoti (ank-kram)
    (r, d) => {
      const digits = c <= 3 ? 3 : 4;
      const ds = distinctDigits(r, digits, false);
      const all = permsOf(ds);
      const at = ri(r, 2, all.length - 3);
      const limit = all[at];
      const ans = all[at + 1];
      return Q(
        `अंकों ${ds.join(", ")} से बनी संख्याओं में ${limit} से बड़ी सबसे छोटी संख्या कितनी है?`,
        `Among the numbers formed with the digits ${ds.join(", ")}, what is the smallest number greater than ${limit}?`,
        ans,
        `इन अंकों से बनी संख्याओं को बढ़ते क्रम में रखने पर ${limit} के ठीक बाद ${ans} आता है।`,
        `Arranging the numbers formed with these digits in increasing order, ${ans} comes just after ${limit}.`);
    },
    // place-41: seema se chhoti sabse badi (ank-kram)
    (r, d) => {
      const digits = c <= 3 ? 3 : 4;
      const ds = distinctDigits(r, digits, false);
      const all = permsOf(ds);
      const at = ri(r, 2, all.length - 3);
      const limit = all[at];
      const ans = all[at - 1];
      return Q(
        `अंक ${ds.join(", ")} लेकर बनी संख्याओं में ${limit} से छोटी सबसे बड़ी संख्या कौन-सी है?`,
        `Among the numbers formed using the digits ${ds.join(", ")}, which is the greatest number smaller than ${limit}?`,
        ans,
        `बढ़ते क्रम में ${limit} से ठीक पहले ${ans} आता है, इसलिए वही उत्तर है।`,
        `In increasing order, ${ans} comes just before ${limit}, so that is the answer.`);
    },
    // place-42: 1 se N tak likhne me kul ank
    (r, d) => {
      const n = c <= 3 ? ri(r, 35, 99)
        : ri(r, 110, 160 + 40 * d + (c >= 7 ? 120 : 0));
      let ans = 0;
      for (let i = 1; i <= n; i++) ans += String(i).length;
      return Q(
        `1 से ${n} तक की सभी संख्याएँ लिखने में कुल कितने अंक प्रयोग होंगे?`,
        `How many digits in all are used in writing all the numbers from 1 to ${n}?`,
        ans,
        `एक अंक वाली, दो अंक वाली और आगे की संख्याओं के अंक जोड़ने पर कुल ${ans} अंक प्रयोग होते हैं।`,
        `Adding the digits of the one-digit, two-digit and further numbers gives ${ans} digits in all.`);
    },
    // place-43: dashamlav sthan maan (Class 5+) / ikai ke baayein sthan
    (r, d) => {
      if (c >= 5) {
        const whole = ri(r, 12, 90 + 30 * d);
        const tenth = ri(r, 1, 9);
        const hundredth = ri(r, 1, 9);
        const ans = `0.0${hundredth}`;
        return Q(
          `दशमलव संख्या ${whole}.${tenth}${hundredth} में दशमलव के बाद दूसरे स्थान वाले अंक का स्थान मान कितना है?`,
          `In the decimal number ${whole}.${tenth}${hundredth}, what is the place value of the digit at the second place after the decimal point?`,
          ans,
          `वह अंक ${hundredth} है और उसका स्थान शतांश का है। स्थान मान ${hundredth} × 1/100 = ${ans} है।`,
          `That digit is ${hundredth} and its place is the hundredths place. Its place value is ${hundredth} × 1/100 = ${ans}.`);
      }
      const ds = randDigits(r, 3, 2);
      ds[0] = ri(r, 2, 9);
      const n = valOf(ds);
      const ans = ds[0] * 100;
      return Q(
        `संख्या ${n} में इकाई के बाईं ओर दूसरे स्थान पर स्थित अंक का मान कितना है?`,
        `In the number ${n}, what is the value of the digit at the second place to the left of the ones digit?`,
        ans,
        `इकाई के बाईं ओर दूसरा स्थान सैकड़े का है। वहाँ अंक ${ds[0]} है, जिसका मान ${ds[0]} × 100 = ${ans} है।`,
        `The second place to the left of the ones digit is the hundreds place. The digit there is ${ds[0]}, whose value is ${ds[0]} × 100 = ${ans}.`);
    },
    // place-44: Roman ank ka maan
    (r, d) => {
      const table: [string, number, string][] = [
        ["XIV", 14, "10 + 4"], ["XIX", 19, "10 + 9"],
        ["XXIV", 24, "20 + 4"], ["XLVIII", 48, "40 + 8"],
        ["XLIV", 44, "40 + 4"], ["LVIII", 58, "50 + 8"],
        ["LXXIII", 73, "70 + 3"], ["LXIV", 64, "60 + 4"],
        ["XCIV", 94, "90 + 4"], ["XCIX", 99, "90 + 9"],
        ["CXLV", 145, "100 + 40 + 5"], ["CCLX", 260, "200 + 60"],
      ];
      const pool = c <= 3 ? table.slice(0, 8)
        : table.slice(0, 8 + d);
      const [roman, value, parts] = pick(r, pool);
      return Q(
        `रोमन संख्या ${roman} का मान कितना है?`,
        `What is the value of the Roman numeral ${roman}?`,
        value,
        `${roman} का मान ${parts} = ${value} होता है।`,
        `The value of ${roman} is ${parts} = ${value}.`);
    },
  ];

  // ---------------- addsub: jod-ghata ----------------
  const addsub: TestTemplate[] = [
    // addsub-01: do vastuon ka kul daam
    (r, d) => {
      const a = ri(r, 35, 110 + 55 * d) * moneyK;
      const b = ri(r, 25, 90 + 50 * d) * moneyK;
      const [nameHi, nameEn] = pick(r, NAMES);
      return Q(
        `${nameHi} ने एक बैग ${a} रुपये में और एक बोतल ${b} रुपये में खरीदी। दोनों का कुल दाम कितना है?`,
        `${nameEn} bought a bag for ${a} rupees and a bottle for ${b} rupees. What is the total price of both?`,
        `${a + b} रुपये`,
        `कुल दाम ${a} + ${b} = ${a + b} रुपये है।`,
        `The total price is ${a} + ${b} = ${a + b} rupees.`);
    },
    // addsub-02: kharid ke baad bache rupaye
    (r, d) => {
      const price = ri(r, 60, 150 + 70 * d) * moneyK;
      const left = ri(r, 25, 90 + 45 * d) * moneyK;
      const total = price + left;
      const [nameHi, nameEn] = pick(r, NAMES);
      return Q(
        `${nameHi} के पास ${total} रुपये थे। उसने ${price} रुपये की एक किताब खरीदी। अब उसके पास कितने रुपये बचे?`,
        `${nameEn} had ${total} rupees. A book costing ${price} rupees was bought. How many rupees are left now?`,
        `${left} रुपये`,
        `बचे रुपये ${total} − ${price} = ${left} रुपये हैं।`,
        `The money left is ${total} − ${price} = ${left} rupees.`);
    },
    // addsub-03: gayab jod-pad (samikaran)
    (r, d) => {
      const a = ri(r, 45, 145 + 70 * d) * (c <= 3 ? 1 : moneyK);
      const x = ri(r, 30, 125 + 65 * d) * (c <= 3 ? 1 : moneyK);
      return Q(
        `□ + ${a} = ${a + x} में □ का मान कितना है?`,
        `In □ + ${a} = ${a + x}, what is the value of □?`,
        x,
        `□ का मान ${a + x} − ${a} = ${x} है।`,
        `The value of □ is ${a + x} − ${a} = ${x}.`);
    },
    // addsub-04: gayab ghataya jaane wala pad
    (r, d) => {
      const b = ri(r, 40, 150 + 70 * d) * (c <= 3 ? 1 : moneyK);
      const x = ri(r, 25, 130 + 60 * d) * (c <= 3 ? 1 : moneyK);
      return Q(
        `${b + x} − □ = ${b} में □ के स्थान पर कौन-सी संख्या आएगी?`,
        `In ${b + x} − □ = ${b}, which number will come in place of □?`,
        x,
        `घटाई जाने वाली संख्या ${b + x} − ${b} = ${x} है।`,
        `The number to be subtracted is ${b + x} − ${b} = ${x}.`);
    },
    // addsub-05: gayab shuru wali sankhya
    (r, d) => {
      const a = ri(r, 35, 125 + 60 * d) * (c <= 3 ? 1 : moneyK);
      const b = ri(r, 50, 155 + 70 * d) * (c <= 3 ? 1 : moneyK);
      return Q(
        `□ − ${a} = ${b} में □ का मान कितना होगा?`,
        `In □ − ${a} = ${b}, what will be the value of □?`,
        a + b,
        `शुरू वाली संख्या ${b} + ${a} = ${a + b} है।`,
        `The starting number is ${b} + ${a} = ${a + b}.`);
    },
    // addsub-06: do vastu, note diya, bache paise (do-charan)
    (r, d) => {
      const a = ri(r, 40, 110 + 45 * d) * moneyK;
      const b = ri(r, 30, 90 + 40 * d) * moneyK;
      const paid = roundTo(a + b, 100 * moneyK) + 100 * moneyK;
      const change = paid - a - b;
      return Q(
        `एक दुकान से ${a} रुपये का सामान और ${b} रुपये का दूसरा सामान लिया गया। दुकानदार को ${paid} रुपये दिए गए। कितने रुपये वापस मिलेंगे?`,
        `Goods worth ${a} rupees and other goods worth ${b} rupees were bought from a shop. ${paid} rupees were given to the shopkeeper. How many rupees will be returned?`,
        `${change} रुपये`,
        `कुल दाम ${a} + ${b} = ${a + b} रुपये है। वापस मिलेंगे ${paid} − ${a + b} = ${change} रुपये।`,
        `The total price is ${a} + ${b} = ${a + b} rupees. The amount returned is ${paid} − ${a + b} = ${change} rupees.`);
    },
    // addsub-07: shuru, mila, diya, ant me kitne
    (r, d) => {
      const start = ri(r, 60, 180 + 60 * d) * (c <= 3 ? 1 : 2);
      const gain = ri(r, 25, 90 + 40 * d) * (c <= 3 ? 1 : 2);
      const lose = ri(r, 15, Math.min(200, start + gain - 20));
      const ans = start + gain - lose;
      const [nameHi, nameEn] = pick(r, NAMES);
      return Q(
        `${nameHi} के पास ${start} स्टिकर थे। उसे ${gain} स्टिकर और मिले, फिर उसने ${lose} स्टिकर दोस्त को दे दिए। अब उसके पास कितने स्टिकर हैं?`,
        `${nameEn} had ${start} stickers. ${gain} more stickers were received, and then ${lose} stickers were given to a friend. How many stickers are there now?`,
        ans,
        `मिलने के बाद ${start} + ${gain} = ${start + gain} स्टिकर हुए। देने के बाद ${start + gain} − ${lose} = ${ans} स्टिकर बचे।`,
        `After receiving, there were ${start} + ${gain} = ${start + gain} stickers. After giving, ${start + gain} − ${lose} = ${ans} stickers remain.`);
    },
    // addsub-08: dusra pehle se kitna adhik (sambandh)
    (r, d) => {
      const a = ri(r, 80, 220 + 80 * d) * moneyK;
      const k = ri(r, 30, 110 + 50 * d) * moneyK;
      return Q(
        `रमेश की बचत ${a} रुपये है। सुनीता की बचत रमेश की बचत से ${k} रुपये अधिक है। सुनीता की बचत कितनी है?`,
        `Ramesh has savings of ${a} rupees. Sunita has ${k} rupees more savings than Ramesh. How much savings does Sunita have?`,
        `${a + k} रुपये`,
        `सुनीता की बचत ${a} + ${k} = ${a + k} रुपये है।`,
        `Sunita has savings of ${a} + ${k} = ${a + k} rupees.`);
    },
    // addsub-09: dusra pehle se kitna kam (sambandh)
    (r, d) => {
      const b = ri(r, 60, 180 + 70 * d) * moneyK;
      const k = ri(r, 25, 100 + 45 * d) * moneyK;
      const a = b + k;
      return Q(
        `एक पुस्तकालय में हिंदी की ${a} किताबें हैं। अंग्रेज़ी की किताबें हिंदी की किताबों से ${k} कम हैं। अंग्रेज़ी की किताबें कितनी हैं?`,
        `A library has ${a} Hindi books. The number of English books is ${k} less than the number of Hindi books. How many English books are there?`,
        b,
        `अंग्रेज़ी की किताबें ${a} − ${k} = ${b} हैं।`,
        `The number of English books is ${a} − ${k} = ${b}.`);
    },
    // addsub-10: teen din ki bachat ka yog
    (r, d) => {
      const a = ri(r, 30, 90 + 40 * d) * moneyK;
      const b = ri(r, 25, 85 + 38 * d) * moneyK;
      const e = ri(r, 20, 80 + 35 * d) * moneyK;
      return Q(
        `तीन दिनों में क्रमशः ${a} रुपये, ${b} रुपये और ${e} रुपये बचाए गए। तीनों दिनों की कुल बचत कितनी है?`,
        `Savings of ${a} rupees, ${b} rupees and ${e} rupees were made on three days respectively. What is the total saving of the three days?`,
        `${a + b + e} रुपये`,
        `कुल बचत ${a} + ${b} + ${e} = ${a + b + e} रुपये है।`,
        `The total saving is ${a} + ${b} + ${e} = ${a + b + e} rupees.`);
    },
    // addsub-11: kul rakam me se do kharch ke baad bacha
    (r, d) => {
      const a = ri(r, 50, 125 + 50 * d) * moneyK;
      const b = ri(r, 40, 105 + 45 * d) * moneyK;
      const left = ri(r, 35, 95 + 40 * d) * moneyK;
      const total = a + b + left;
      return Q(
        `मेले के लिए ${total} रुपये रखे गए। ${a} रुपये खाने पर और ${b} रुपये झूले पर खर्च हुए। कितने रुपये बचे?`,
        `${total} rupees were kept for a fair. ${a} rupees were spent on food and ${b} rupees on a swing. How many rupees are left?`,
        `${left} रुपये`,
        `कुल खर्च ${a} + ${b} = ${a + b} रुपये है। बचे रुपये ${total} − ${a + b} = ${left} रुपये हैं।`,
        `The total spent is ${a} + ${b} = ${a + b} rupees. The money left is ${total} − ${a + b} = ${left} rupees.`);
    },
    // addsub-12: daam ka andaza yog (gol karke)
    (r, d) => {
      let a = ri(r, 130, c <= 3 ? 460 : 700 * moneyK);
      let b = ri(r, 140, c <= 3 ? 460 : 700 * moneyK);
      if (a % 100 === 50) a += 12;
      if (b % 100 === 50) b += 12;
      const ans = roundTo(a, 100) + roundTo(b, 100);
      return Q(
        `दो वस्तुओं के दाम ${a} रुपये और ${b} रुपये हैं। दोनों दामों को निकटतम सैकड़े तक गोल करके कुल दाम का अंदाज़ा कितना होगा?`,
        `Two articles cost ${a} rupees and ${b} rupees. What is the estimated total price when both prices are rounded off to the nearest hundred?`,
        `${ans} रुपये`,
        `गोल दाम ${roundTo(a, 100)} रुपये और ${roundTo(b, 100)} रुपये हैं। अंदाज़ा कुल ${roundTo(a, 100)} + ${roundTo(b, 100)} = ${ans} रुपये है।`,
        `The rounded prices are ${roundTo(a, 100)} rupees and ${roundTo(b, 100)} rupees. The estimated total is ${roundTo(a, 100)} + ${roundTo(b, 100)} = ${ans} rupees.`);
    },
    // addsub-13: antar ka andaza (gol karke)
    (r, d) => {
      let b = ri(r, 120, c <= 3 ? 420 : 600 * moneyK);
      let a = b + ri(r, 90, c <= 3 ? 420 : 650 * moneyK);
      if (a % 100 === 50) a += 14;
      if (b % 100 === 50) b += 14;
      if (roundTo(a, 100) - roundTo(b, 100) <= 0) a += 100;
      const ans = roundTo(a, 100) - roundTo(b, 100);
      return Q(
        `${a} और ${b} दोनों को निकटतम सैकड़े तक गोल करके घटाने पर अंतर का अंदाज़ा कितना आएगा?`,
        `What is the estimated difference when ${a} and ${b} are both rounded off to the nearest hundred and then subtracted?`,
        ans,
        `गोल मान ${roundTo(a, 100)} और ${roundTo(b, 100)} हैं। अंदाज़ा अंतर ${roundTo(a, 100)} − ${roundTo(b, 100)} = ${ans} है।`,
        `The rounded values are ${roundTo(a, 100)} and ${roundTo(b, 100)}. The estimated difference is ${roundTo(a, 100)} − ${roundTo(b, 100)} = ${ans}.`);
    },
    // addsub-14: galat yog, sahi yog kitna
    (r, d) => {
      const a = ri(r, 85, 200 + 60 * d) * (c <= 3 ? 1 : moneyK);
      const b = ri(r, 65, 170 + 55 * d) * (c <= 3 ? 1 : moneyK);
      const wrong = a + b - ri(r, 9, 40) * (c <= 3 ? 1 : moneyK);
      return Q(
        `एक विद्यार्थी ने ${a} और ${b} का योग ${wrong} लिखा। सही योग कितना है?`,
        `A student wrote the sum of ${a} and ${b} as ${wrong}. What is the correct sum?`,
        a + b,
        `सही योग ${a} + ${b} = ${a + b} है।`,
        `The correct sum is ${a} + ${b} = ${a + b}.`);
    },
    // addsub-15: galat antar, sahi antar kitna
    (r, d) => {
      const b = ri(r, 70, 180 + 60 * d) * (c <= 3 ? 1 : moneyK);
      const diff = ri(r, 55, 160 + 55 * d) * (c <= 3 ? 1 : moneyK);
      const a = b + diff;
      const wrong = diff + ri(r, 8, 35) * (c <= 3 ? 1 : moneyK);
      return Q(
        `घटाव ${a} − ${b} का उत्तर एक विद्यार्थी ने ${wrong} लिखा। सही उत्तर कितना है?`,
        `A student wrote the answer of the subtraction ${a} − ${b} as ${wrong}. What is the correct answer?`,
        diff,
        `सही अंतर ${a} − ${b} = ${diff} है।`,
        `The correct difference is ${a} − ${b} = ${diff}.`);
    },
    // addsub-16: meter-seemi jod, kul seemi me
    (r, d) => {
      const m1 = ri(r, 1, c <= 3 ? 3 : 4 + d);
      const cm1 = ri(r, 15, 85);
      const m2 = ri(r, 1, c <= 3 ? 3 : 4 + d);
      const cm2 = ri(r, 15, 85);
      const ans = (m1 + m2) * 100 + cm1 + cm2;
      return Q(
        `एक रस्सी ${m1} मीटर ${cm1} सेमी और दूसरी रस्सी ${m2} मीटर ${cm2} सेमी है। दोनों रस्सियों की कुल लंबाई कितने सेमी है?`,
        `One rope is ${m1} metres ${cm1} cm and another rope is ${m2} metres ${cm2} cm. What is the total length of both ropes in cm?`,
        `${ans} सेमी`,
        `पहली रस्सी ${m1 * 100 + cm1} सेमी और दूसरी ${m2 * 100 + cm2} सेमी है। कुल लंबाई ${m1 * 100 + cm1} + ${m2 * 100 + cm2} = ${ans} सेमी है।`,
        `The first rope is ${m1 * 100 + cm1} cm and the second is ${m2 * 100 + cm2} cm. The total length is ${m1 * 100 + cm1} + ${m2 * 100 + cm2} = ${ans} cm.`);
    },
    // addsub-17: rupaye-paise jod, kul paise me
    (r, d) => {
      const a = ri(r, 2, c <= 3 ? 4 : 6 + 4 * d);
      const pa = pick(r, [25, 40, 50, 60, 75]);
      const b = ri(r, 1, c <= 3 ? 3 : 5 + 3 * d);
      const pb = pick(r, [20, 30, 45, 55, 80]);
      const ans = (a + b) * 100 + pa + pb;
      return Q(
        `${a} रुपये ${pa} पैसे और ${b} रुपये ${pb} पैसे मिलाकर कुल कितने पैसे होंगे?`,
        `How many paise in all are ${a} rupees ${pa} paise and ${b} rupees ${pb} paise together?`,
        `${ans} पैसे`,
        `पहली राशि ${a * 100 + pa} पैसे और दूसरी ${b * 100 + pb} पैसे है। कुल ${a * 100 + pa} + ${b * 100 + pb} = ${ans} पैसे हैं।`,
        `The first amount is ${a * 100 + pa} paise and the second is ${b * 100 + pb} paise. Together they are ${a * 100 + pa} + ${b * 100 + pb} = ${ans} paise.`);
    },
    // addsub-18: do kaamon ka samay, ghante-minute joda
    (r, d) => {
      const a = ri(r, 35, 70 + 8 * d);
      const b = ri(r, 30, 65 + 8 * d);
      const total = a + b;
      const hours = Math.floor(total / 60);
      const minutes = total % 60;
      return Q(
        `एक काम में ${a} मिनट और दूसरे काम में ${b} मिनट लगे। दोनों कामों में कुल कितने घंटे और कितने मिनट लगे?`,
        `One task took ${a} minutes and another task took ${b} minutes. How many hours and how many minutes did both tasks take in all?`,
        `${hours} घंटे, ${minutes} मिनट`,
        `कुल समय ${a} + ${b} = ${total} मिनट है। ${total} मिनट में ${hours} घंटे और ${minutes} मिनट होते हैं।`,
        `The total time is ${a} + ${b} = ${total} minutes. ${total} minutes make ${hours} hours and ${minutes} minutes.`);
    },
    // addsub-19: kuchh saal baad umar ka yog
    (r, d) => {
      const a = ri(r, 9, 16 + 3 * d);
      const b = ri(r, 7, 14 + 3 * d);
      const t = ri(r, 3, 6 + d);
      const ans = a + b + 2 * t;
      return Q(
        `अमित की उम्र ${a} वर्ष और पूजा की उम्र ${b} वर्ष है। ${t} वर्ष बाद दोनों की उम्र का योग कितना होगा?`,
        `Amit is ${a} years old and Pooja is ${b} years old. What will be the sum of their ages after ${t} years?`,
        `${ans} वर्ष`,
        `${t} वर्ष बाद उम्र क्रमशः ${a + t} वर्ष और ${b + t} वर्ष होगी। योग ${a + t} + ${b + t} = ${ans} वर्ष होगा।`,
        `After ${t} years, their ages will be ${a + t} years and ${b + t} years. The sum will be ${a + t} + ${b + t} = ${ans} years.`);
    },
    // addsub-20: yatra ki bachi doori
    (r, d) => {
      const done = ri(r, 90, 220 + 56 * d) * (c <= 3 ? 1 : 2);
      const left = ri(r, 60, 180 + 54 * d) * (c <= 3 ? 1 : 2);
      const total = done + left;
      return Q(
        `एक यात्रा कुल ${total} किमी की है। ${done} किमी यात्रा पूरी हो चुकी है। कितनी दूरी बाकी है?`,
        `A journey is ${total} km in all. ${done} km of the journey is complete. How much distance is left?`,
        `${left} किमी`,
        `बाकी दूरी ${total} − ${done} = ${left} किमी है।`,
        `The distance left is ${total} − ${done} = ${left} km.`);
    },
    // addsub-21: sankhya rekha par aage-peeche
    (r, d) => {
      const start = ri(r, 120, c <= 3 ? 560 : 3000 * moneyK);
      const fwd = ri(r, 45, 130 + 45 * d) * (c <= 3 ? 1 : 4);
      const back = ri(r, 25, Math.min((100 + 35 * d) * (c <= 3 ? 1 : 4),
        start + fwd - 40));
      const ans = start + fwd - back;
      return Q(
        `संख्या रेखा पर ${start} से ${fwd} कदम आगे बढ़कर फिर ${back} कदम पीछे आया जाए तो किस संख्या पर पहुँचेंगे?`,
        `On a number line, starting from ${start}, moving ${fwd} steps forward and then ${back} steps back, which number is reached?`,
        ans,
        `आगे बढ़ने पर ${start} + ${fwd} = ${start + fwd} मिलता है। पीछे आने पर ${start + fwd} − ${back} = ${ans} मिलता है।`,
        `Moving forward gives ${start} + ${fwd} = ${start + fwd}. Moving back then gives ${start + fwd} − ${back} = ${ans}.`);
    },
    // addsub-22: teen lagatar sankhyaon ka yog, beech wali
    (r, d) => {
      const mid = ri(r, 24, 90 + 45 * d) * (c <= 3 ? 1 : c <= 5 ? 4 : 15);
      const total = 3 * mid;
      return Q(
        `तीन क्रमागत संख्याओं का योग ${total} है। बीच वाली संख्या कितनी है?`,
        `The sum of three consecutive numbers is ${total}. What is the middle number?`,
        mid,
        `बीच वाली संख्या योग की तिहाई होती है। ${total} ÷ 3 = ${mid} है।`,
        `The middle number is one third of the sum. ${total} ÷ 3 = ${mid}.`);
    },
    // addsub-23: yog-antar se badi sankhya
    (r, d) => {
      let small = ri(r, 45, 160 + 55 * d) * (c <= 3 ? 1 : moneyK);
      const diff = ri(r, 20, 90 + 40 * d) * (c <= 3 ? 1 : moneyK);
      if (c <= 3 && small + diff > 480) small = 480 - diff;
      const big = small + diff;
      const sum = big + small;
      return Q(
        `दो संख्याओं का योग ${sum} और अंतर ${diff} है। बड़ी संख्या कितनी है?`,
        `The sum of two numbers is ${sum} and their difference is ${diff}. What is the greater number?`,
        big,
        `बड़ी संख्या का दोगुना ${sum} + ${diff} = ${sum + diff} है, इसलिए बड़ी संख्या ${big} है।`,
        `Twice the greater number is ${sum} + ${diff} = ${sum + diff}, so the greater number is ${big}.`);
    },
    // addsub-24: yog-antar se chhoti sankhya
    (r, d) => {
      const small = ri(r, 40, 135 + 41 * d) * (c <= 3 ? 1 : moneyK);
      const diff = ri(r, 18, 75 + 32 * d) * (c <= 3 ? 1 : moneyK);
      const big = small + diff;
      const sum = big + small;
      return Q(
        `दो संख्याओं का योग ${sum} है और बड़ी संख्या छोटी संख्या से ${diff} अधिक है। छोटी संख्या कितनी है?`,
        `The sum of two numbers is ${sum} and the greater number is ${diff} more than the smaller number. What is the smaller number?`,
        small,
        `छोटी संख्या का दोगुना ${sum} − ${diff} = ${sum - diff} है, इसलिए छोटी संख्या ${small} है।`,
        `Twice the smaller number is ${sum} − ${diff} = ${sum - diff}, so the smaller number is ${small}.`);
    },
    // addsub-25: lakshya tak kitna aur jodein
    (r, d) => {
      const have = ri(r, 120, 270 + 66 * d) * moneyK;
      const need = ri(r, 45, 135 + 49 * d) * moneyK;
      const target = have + need;
      return Q(
        `एक गुल्लक में ${have} रुपये जमा हैं। जमा राशि ${target} रुपये करने के लिए कितने रुपये और डालने होंगे?`,
        `${have} rupees are saved in a money box. How many more rupees must be put in to make the saving ${target} rupees?`,
        `${need} रुपये`,
        `और डालने होंगे ${target} − ${have} = ${need} रुपये।`,
        `The amount still needed is ${target} − ${have} = ${need} rupees.`);
    },
    // addsub-26: lakshya tak kitna ghataein
    (r, d) => {
      const target = ri(r, 90, 260 + 70 * d) * (c <= 3 ? 1 : moneyK);
      const cut = ri(r, 35, 140 + 50 * d) * (c <= 3 ? 1 : moneyK);
      const n = target + cut;
      return Q(
        `संख्या ${n} को ${target} बनाने के लिए उसमें से कितना घटाना होगा?`,
        `How much must be subtracted from the number ${n} to make it ${target}?`,
        cut,
        `घटाना होगा ${n} − ${target} = ${cut}।`,
        `The amount to subtract is ${n} − ${target} = ${cut}.`);
    },
    // addsub-27: bill me kitna zyada liya
    (r, d) => {
      const a = ri(r, 45, 130 + 45 * d) * moneyK;
      const b = ri(r, 35, 110 + 40 * d) * moneyK;
      const over = ri(r, 12, 45 + 15 * d) * moneyK;
      const charged = a + b + over;
      return Q(
        `${a} रुपये और ${b} रुपये की दो वस्तुओं के बिल में दुकानदार ने कुल ${charged} रुपये लिखे। उसने कितने रुपये अधिक लिखे?`,
        `For two articles of ${a} rupees and ${b} rupees, the shopkeeper wrote a total of ${charged} rupees in the bill. How many rupees extra did he write?`,
        `${over} रुपये`,
        `सही कुल ${a} + ${b} = ${a + b} रुपये है। अधिक लिखे गए ${charged} − ${a + b} = ${over} रुपये।`,
        `The correct total is ${a} + ${b} = ${a + b} rupees. The extra amount written is ${charged} − ${a + b} = ${over} rupees.`);
    },
    // addsub-28: kul vajan se ek bori ka vajan
    (r, d) => {
      const a = ri(r, 18, 40 + 9 * d) * (c <= 3 ? 1 : 2);
      const b = ri(r, 15, 38 + 8 * d) * (c <= 3 ? 1 : 2);
      return Q(
        `दो बोरियों का कुल वजन ${a + b} किग्रा है। एक बोरी का वजन ${a} किग्रा है। दूसरी बोरी का वजन कितना है?`,
        `The total weight of two sacks is ${a + b} kg. One sack weighs ${a} kg. What is the weight of the other sack?`,
        `${b} किग्रा`,
        `दूसरी बोरी का वजन ${a + b} − ${a} = ${b} किग्रा है।`,
        `The weight of the other sack is ${a + b} − ${a} = ${b} kg.`);
    },
    // addsub-29: kul vidyarthi, ladkiyaan kitni
    (r, d) => {
      const boys = ri(r, 90, 215 + 55 * d) * (c <= 3 ? 1 : 2);
      const girls = ri(r, 80, 195 + 50 * d) * (c <= 3 ? 1 : 2);
      return Q(
        `एक विद्यालय में कुल ${boys + girls} विद्यार्थी हैं, जिनमें ${boys} लड़के हैं। लड़कियाँ कितनी हैं?`,
        `A school has ${boys + girls} students in all, of whom ${boys} are boys. How many girls are there?`,
        girls,
        `लड़कियों की संख्या ${boys + girls} − ${boys} = ${girls} है।`,
        `The number of girls is ${boys + girls} − ${boys} = ${girls}.`);
    },
    // addsub-30: kaksha me upasthit bachche
    (r, d) => {
      const absent = ri(r, 3, 7 + d);
      const present = ri(r, 28, 48 + 6 * d);
      const total = present + absent;
      return Q(
        `एक कक्षा में कुल ${total} बच्चे हैं। आज ${absent} बच्चे अनुपस्थित हैं। आज कितने बच्चे उपस्थित हैं?`,
        `A class has ${total} children in all. Today ${absent} children are absent. How many children are present today?`,
        present,
        `उपस्थित बच्चे ${total} − ${absent} = ${present} हैं।`,
        `The number of children present is ${total} − ${absent} = ${present}.`);
    },
    // addsub-31: kitab ke bache panne (do din padhai)
    (r, d) => {
      const a = ri(r, 35, 90 + 35 * d);
      const b = ri(r, 30, 85 + 32 * d);
      const left = ri(r, 40, 110 + 40 * d);
      const total = a + b + left;
      return Q(
        `${total} पन्नों की किताब के ${a} पन्ने पहले दिन और ${b} पन्ने दूसरे दिन पढ़े गए। कितने पन्ने पढ़ने बाकी हैं?`,
        `From a book of ${total} pages, ${a} pages were read on the first day and ${b} pages on the second day. How many pages are left to read?`,
        left,
        `पढ़े गए पन्ने ${a} + ${b} = ${a + b} हैं। बाकी पन्ने ${total} − ${a + b} = ${left} हैं।`,
        `The pages read are ${a} + ${b} = ${a + b}. The pages left are ${total} − ${a + b} = ${left}.`);
    },
    // addsub-32: tanki me paani bharna-nikalna
    (r, d) => {
      const scale = c <= 3 ? 1 : 3;
      const startBase = ri(r, 120, 280 + 70 * d);
      const addedBase = ri(r, 45, 130 + 45 * d);
      const usedBase = ri(r, 35,
        Math.min(110 + 40 * d, startBase + addedBase - 60));
      const start = startBase * scale;
      const added = addedBase * scale;
      const used = usedBase * scale;
      const ans = start + added - used;
      return Q(
        `एक टंकी में ${start} लीटर पानी था। उसमें ${added} लीटर पानी और भरा गया, फिर ${used} लीटर पानी प्रयोग हुआ। अब टंकी में कितना पानी है?`,
        `A tank had ${start} litres of water. ${added} litres more water was filled in it, and then ${used} litres of water was used. How much water is in the tank now?`,
        `${ans} लीटर`,
        `भरने के बाद पानी ${start} + ${added} = ${start + added} लीटर हुआ। प्रयोग के बाद ${start + added} − ${used} = ${ans} लीटर बचा।`,
        `After filling, the water became ${start} + ${added} = ${start + added} litres. After use, ${start + added} − ${used} = ${ans} litres remain.`);
    },
    // addsub-33: taapmaan me vriddhi
    (r, d) => {
      const morning = ri(r, 16, 24 + d);
      const rise = ri(r, 5, 9 + d);
      const noon = morning + rise;
      return Q(
        `सुबह तापमान ${morning}° था और दोपहर में तापमान ${noon}° हो गया। तापमान में कितनी वृद्धि हुई?`,
        `The temperature was ${morning} degrees in the morning and became ${noon} degrees at noon. By how many degrees did the temperature rise?`,
        `${rise}°`,
        `वृद्धि ${noon} − ${morning} = ${rise}° हुई।`,
        `The rise is ${noon} − ${morning} = ${rise} degrees.`);
    },
    // addsub-34: jeet ke liye aur run
    (r, d) => {
      const scored = ri(r, 90, 190 + 35 * d);
      const need = ri(r, 25, 80 + 25 * d);
      const target = scored + need;
      return Q(
        `एक टीम को जीत के लिए ${target} रन बनाने हैं। टीम ${scored} रन बना चुकी है। जीत के लिए कितने रन और चाहिए?`,
        `A team needs ${target} runs to win. The team has scored ${scored} runs. How many more runs are needed to win?`,
        `${need} रन`,
        `और चाहिए ${target} − ${scored} = ${need} रन।`,
        `The runs still needed are ${target} − ${scored} = ${need} runs.`);
    },
    // addsub-35: do paariyon ke baad badhat
    (r, d) => {
      const a = ri(r, 110, 220 + 40 * d);
      const b = ri(r, 90, 200 + 38 * d);
      const lead = ri(r, 30, 90 + 30 * d);
      const opponent = a + b - lead;
      return Q(
        `एक टीम ने दो पारियों में ${a} रन और ${b} रन बनाए। दूसरी टीम ने पहली पारी में ${opponent} रन बनाए। पहली टीम कितने रन आगे है?`,
        `A team scored ${a} runs and ${b} runs in two innings. The other team scored ${opponent} runs in its first innings. By how many runs is the first team ahead?`,
        `${lead} रन`,
        `पहली टीम के कुल रन ${a} + ${b} = ${a + b} हैं। बढ़त ${a + b} − ${opponent} = ${lead} रन है।`,
        `The first team has ${a} + ${b} = ${a + b} runs in all. The lead is ${a + b} − ${opponent} = ${lead} runs.`);
    },
    // addsub-36: chhoot ke baad dena kitna
    (r, d) => {
      const discount = ri(r, 30, 90 + 35 * d) * moneyK;
      const pay = ri(r, 120, 280 + 70 * d) * moneyK;
      const price = pay + discount;
      return Q(
        `एक वस्तु का अंकित मूल्य ${price} रुपये है। उस पर ${discount} रुपये की छूट मिली। वस्तु के लिए कितने रुपये देने होंगे?`,
        `The marked price of an article is ${price} rupees. A discount of ${discount} rupees is given on it. How many rupees must be paid for the article?`,
        `${pay} रुपये`,
        `देने होंगे ${price} − ${discount} = ${pay} रुपये।`,
        `The amount to pay is ${price} − ${discount} = ${pay} rupees.`);
    },
    // addsub-37: bachat-kharch se aay (ulta)
    (r, d) => {
      const saving = ri(r, 70, 160 + 50 * d) * moneyK;
      const expense = ri(r, 110, 235 + 60 * d) * moneyK;
      return Q(
        `एक महीने में ${expense} रुपये खर्च हुए और ${saving} रुपये बचत हुई। उस महीने की आय कितनी थी?`,
        `In one month, ${expense} rupees were spent and ${saving} rupees were saved. What was the income of that month?`,
        `${expense + saving} रुपये`,
        `आय खर्च और बचत का योग होती है। आय ${expense} + ${saving} = ${expense + saving} रुपये थी।`,
        `Income is the sum of expenditure and saving. The income was ${expense} + ${saving} = ${expense + saving} rupees.`);
    },
    // addsub-38: udhaar ke baad dahai ank
    (r, d) => {
      const hundreds = ri(r, 3, 9);
      const tensB = ri(r, 1, 5);
      const tensA = tensB + ri(r, 1, 3);
      const onesB = ri(r, 4, 9);
      const onesA = ri(r, 0, onesB - 1);
      const a = hundreds * 100 + tensA * 10 + onesA;
      const b = ri(r, 1, hundreds - 1) * 100 + tensB * 10 + onesB;
      return Q(
        `घटाव ${a} − ${b} करते समय इकाई के लिए दहाई से उधार लेने के बाद दहाई के स्थान पर कितना अंक बचेगा?`,
        `While subtracting ${a} − ${b}, after borrowing from the tens place for the ones, what digit will remain at the tens place?`,
        tensA - 1,
        `दहाई अंक ${tensA} में से एक दहाई उधार देने पर ${tensA} − 1 = ${tensA - 1} बचता है।`,
        `After lending one ten from the tens digit ${tensA}, ${tensA} − 1 = ${tensA - 1} remains.`);
    },
    // addsub-39: antar ke ankon ka yog
    (r, d) => {
      const b = ri(r, 85, 215 + 60 * d) * (c <= 3 ? 1 : 3);
      const diff = ri(r, 60, 175 + 55 * d) * (c <= 3 ? 1 : 3);
      const a = b + diff;
      return Q(
        `${a} में से ${b} घटाने पर मिले अंतर के अंकों का योग कितना है?`,
        `What is the sum of the digits of the difference obtained by subtracting ${b} from ${a}?`,
        dsum(diff),
        `अंतर ${a} − ${b} = ${diff} है। इसके अंकों का योग ${digs(diff).join(" + ")} = ${dsum(diff)} है।`,
        `The difference is ${a} − ${b} = ${diff}. The sum of its digits is ${digs(diff).join(" + ")} = ${dsum(diff)}.`);
    },
    // addsub-40: galat yog sahi yog se kitna kam
    (r, d) => {
      const a = ri(r, 90, 205 + 60 * d) * (c <= 3 ? 1 : moneyK);
      const b = ri(r, 70, 175 + 55 * d) * (c <= 3 ? 1 : moneyK);
      const shortBy = ri(r, 11, 48) * (c <= 3 ? 1 : moneyK);
      const wrong = a + b - shortBy;
      return Q(
        `${a} और ${b} का योग एक विद्यार्थी ने ${wrong} लिखा। उसका उत्तर सही योग से कितना कम है?`,
        `A student wrote the sum of ${a} and ${b} as ${wrong}. By how much is the answer less than the correct sum?`,
        shortBy,
        `सही योग ${a} + ${b} = ${a + b} है। कमी ${a + b} − ${wrong} = ${shortBy} है।`,
        `The correct sum is ${a} + ${b} = ${a + b}. It is less by ${a + b} − ${wrong} = ${shortBy}.`);
    },
    // addsub-41: ghata-jod vyajank baayein se daayein
    (r, d) => {
      const b = ri(r, 60, 170 + 50 * d) * (c <= 3 ? 1 : 4);
      const mid = ri(r, 80, 220 + 60 * d) * (c <= 3 ? 1 : 4);
      const a = b + mid;
      const e = ri(r, 35, 110 + 40 * d) * (c <= 3 ? 1 : 4);
      return Q(
        `व्यंजक ${a} − ${b} + ${e} का मान कितना है?`,
        `What is the value of the expression ${a} − ${b} + ${e}?`,
        mid + e,
        `पहले घटाव करने पर ${a} − ${b} = ${mid} मिलता है। फिर ${mid} + ${e} = ${mid + e} मिलता है।`,
        `Subtracting first gives ${a} − ${b} = ${mid}. Then ${mid} + ${e} = ${mid + e}.`);
    },
    // addsub-42: koshthak wala ghataav
    (r, d) => {
      const b = ri(r, 45, 110 + 38 * d) * (c <= 3 ? 1 : 4);
      const e = ri(r, 35, 90 + 34 * d) * (c <= 3 ? 1 : 4);
      const ans = ri(r, 70, 165 + 47 * d) * (c <= 3 ? 1 : 4);
      const a = ans + b + e;
      return Q(
        `${a} − (${b} + ${e}) का मान कितना होगा?`,
        `What will be the value of ${a} − (${b} + ${e})?`,
        ans,
        `कोष्ठक का मान ${b} + ${e} = ${b + e} है। फिर ${a} − ${b + e} = ${ans} मिलता है।`,
        `The value inside the bracket is ${b} + ${e} = ${b + e}. Then ${a} − ${b + e} = ${ans}.`);
    },
    // addsub-43: barabar tarazu, gayab pad
    (r, d) => {
      const a = ri(r, 70, 200 + 60 * d) * (c <= 3 ? 1 : moneyK);
      const b = ri(r, 55, 170 + 55 * d) * (c <= 3 ? 1 : moneyK);
      const x = ri(r, 30, Math.min(120 + 45 * d,
        (a + b) / (c <= 3 ? 1 : moneyK) - 40)) * (c <= 3 ? 1 : moneyK);
      const e = a + b - x;
      return Q(
        `${a} और ${b} का योग ${e} और □ के योग के बराबर है। □ का मान कितना है?`,
        `The sum of ${a} and ${b} is equal to the sum of ${e} and □. What is the value of □?`,
        x,
        `बायाँ पक्ष ${a} + ${b} = ${a + b} है। □ का मान ${a + b} − ${e} = ${x} है।`,
        `The left side is ${a} + ${b} = ${a + b}. The value of □ is ${a + b} − ${e} = ${x}.`);
    },
    // addsub-44: jod-ghata pattern, agli sankhya
    (r, d) => {
      const start = ri(r, 40, 140 + 50 * d) * (c <= 3 ? 1 : 3);
      const up = ri(r, 14, 30 + 9 * d);
      const down = ri(r, 5, up - 3);
      const seq = [start, start + up, start + up - down,
        start + 2 * up - down, start + 2 * up - 2 * down];
      const ans = start + 3 * up - 2 * down;
      return Q(
        `क्रम ${seq.join(", ")}, … में अगली संख्या कितनी होगी?`,
        `What will be the next number in the sequence ${seq.join(", ")}, …?`,
        ans,
        `क्रम में बारी-बारी से ${up} जुड़ता है और ${down} घटता है। अगली संख्या ${seq[4]} + ${up} = ${ans} होगी।`,
        `In the sequence, ${up} is added and ${down} is subtracted alternately. The next number will be ${seq[4]} + ${up} = ${ans}.`);
    },
  ];

  // ---------------- mul: guna ----------------
  const mul: TestTemplate[] = [
    // mul-01: seedha gunanphal
    (r, d) => {
      const b = ri(r, 3, 6 + d) * (c >= 7 ? 3 : 1);
      const a = fitProd(ri(r, 13, 40 + 10 * d) * (c >= 6 ? 4 : 1), b);
      return Q(
        `${a} × ${b} का मान कितना है?`,
        `What is the value of ${a} × ${b}?`,
        a * b,
        `${a} × ${b} = ${a * b} होता है।`,
        `${a} × ${b} = ${a * b}.`);
    },
    // mul-02: barabar samooh, kul vastu
    (r, d) => {
      const per = ri(r, 6, 18 + 6 * d);
      const boxes = fitProd(ri(r, 4, 10 + 3 * d), per);
      return Q(
        `${boxes} डिब्बों में से हर डिब्बे में ${per} पेंसिलें हैं। सभी डिब्बों में कुल कितनी पेंसिलें हैं?`,
        `Each of the ${boxes} boxes contains ${per} pencils. How many pencils are there in all the boxes?`,
        boxes * per,
        `कुल पेंसिलें ${boxes} × ${per} = ${boxes * per} हैं।`,
        `The total number of pencils is ${boxes} × ${per} = ${boxes * per}.`);
    },
    // mul-03: pankti-kursi vyavastha
    (r, d) => {
      const per = ri(r, 6, 20 + 6 * d);
      const rows = fitProd(ri(r, 5, 12 + 3 * d), per);
      return Q(
        `एक हॉल में ${rows} पंक्तियाँ हैं और हर पंक्ति में ${per} कुर्सियाँ रखी हैं। हॉल में कुल कितनी कुर्सियाँ हैं?`,
        `A hall has ${rows} rows and ${per} chairs are kept in each row. How many chairs are there in the hall in all?`,
        rows * per,
        `कुल कुर्सियाँ ${rows} × ${per} = ${rows * per} हैं।`,
        `The total number of chairs is ${rows} × ${per} = ${rows * per}.`);
    },
    // mul-04: baar-baar jod ko guna se
    (r, d) => {
      const k = ri(r, 3, 4 + Math.ceil(d / 2));
      const a = fitProd(ri(r, 12, 38 + 12 * d), k);
      const shown = new Array(k).fill(a).join(" + ");
      return Q(
        `${shown} का मान कितना है?`,
        `What is the value of ${shown}?`,
        a * k,
        `${a} कुल ${k} बार जुड़ा है, इसलिए मान ${k} × ${a} = ${a * k} है।`,
        `${a} is added ${k} times in all, so the value is ${k} × ${a} = ${a * k}.`);
    },
    // mul-05: gayab gunank (samikaran)
    (r, d) => {
      const a = ri(r, 6, 13 + 4 * d);
      const x = fitProd(ri(r, 7, 28 + 12 * d), a);
      return Q(
        `□ × ${a} = ${a * x} में □ का मान कितना है?`,
        `In □ × ${a} = ${a * x}, what is the value of □?`,
        x,
        `□ का मान ${a * x} ÷ ${a} = ${x} है।`,
        `The value of □ is ${a * x} ÷ ${a} = ${x}.`);
    },
    // mul-06: table ka k-vaan pad
    (r, d) => {
      const a = ri(r, 6, 13 + 2 * d) * (c >= 6 ? 3 : 1);
      const k = ri(r, 6, 10 + d);
      return Q(
        `${a} की गुणन तालिका में ${k}वाँ पद कितना होगा?`,
        `What will be the ${k}th term in the multiplication table of ${a}?`,
        a * k,
        `${k}वाँ पद ${a} × ${k} = ${a * k} होगा।`,
        `The ${k}th term will be ${a} × ${k} = ${a * k}.`);
    },
    // mul-07: ek ka daam, kai ka daam
    (r, d) => {
      const price = ri(r, 15, 55 + 25 * d) * moneyK;
      const qty = fitProd(ri(r, 3, 7 + d), price);
      return Q(
        `एक कॉपी का दाम ${price} रुपये है। ${qty} कॉपियों का कुल दाम कितना होगा?`,
        `One notebook costs ${price} rupees. What will be the total cost of ${qty} notebooks?`,
        `${price * qty} रुपये`,
        `कुल दाम ${qty} × ${price} = ${price * qty} रुपये होगा।`,
        `The total cost will be ${qty} × ${price} = ${price * qty} rupees.`);
    },
    // mul-08: 10/100/1000 se guna
    (r, d) => {
      const base = c <= 3 ? 100 : c <= 5 ? 1000 : 10000;
      const a = ri(r, 3, c <= 3 ? 9 : 6 + d);
      return Q(
        `${a} × ${base} का गुणनफल कितना होगा?`,
        `What will be the product of ${a} × ${base}?`,
        a * base,
        `${base} से गुणा करने पर ${a} के बाद ${String(base).length - 1} शून्य आते हैं। गुणनफल ${a * base} है।`,
        `Multiplying by ${base} puts ${String(base).length - 1} zeros after ${a}. The product is ${a * base}.`);
    },
    // mul-09: dahai ke gunaj se guna
    (r, d) => {
      const t = pick(r, [20, 30, 40, 50, 60]);
      const a = fitProd(ri(r, 12, 26 + 8 * d) * (c >= 6 ? 3 : 1), t);
      return Q(
        `${a} को ${t} से गुणा करने पर गुणनफल कितना मिलेगा?`,
        `What product is obtained when ${a} is multiplied by ${t}?`,
        a * t,
        `पहले ${a} × ${t / 10} = ${a * (t / 10)} होता है, फिर 10 से गुणा करने पर ${a * t} मिलता है।`,
        `First, ${a} × ${t / 10} = ${a * (t / 10)}, and then multiplying by 10 gives ${a * t}.`);
    },
    // mul-10: 99 se guna ki chaal
    (r, d) => {
      const a = fitProd(ri(r, 4, 8 + 3 * d) * (c >= 6 ? 6 : 1), 99);
      return Q(
        `99 से गुणा करने पर ${a} का गुणनफल कितना मिलेगा?`,
        `What product is obtained when ${a} is multiplied by 99?`,
        a * 99,
        `${a} × 99 का मान ${a} × 100 − ${a} = ${a * 100} − ${a} = ${a * 99} है।`,
        `The value of ${a} × 99 is ${a} × 100 − ${a} = ${a * 100} − ${a} = ${a * 99}.`);
    },
    // mul-11: 11 se guna
    (r, d) => {
      const a = fitProd(ri(r, 13, 42 + 11 * d) * (c >= 6 ? 5 : 1), 11);
      return Q(
        `${a} को 11 से गुणा करने पर कितनी संख्या मिलेगी?`,
        `What number is obtained when ${a} is multiplied by 11?`,
        a * 11,
        `${a} × 11 का मान ${a} × 10 + ${a} = ${a * 10} + ${a} = ${a * 11} है।`,
        `The value of ${a} × 11 is ${a} × 10 + ${a} = ${a * 10} + ${a} = ${a * 11}.`);
    },
    // mul-12: tiguna, dugne se kitna adhik
    (r, d) => {
      const a = ri(r, 25, 95 + 38 * d) * (c <= 3 ? 1 : c <= 5 ? 4 : 16);
      return Q(
        `संख्या ${a} का तिगुना उसके दोगुने से कितना अधिक है?`,
        `By how much is three times the number ${a} more than two times the number?`,
        a,
        `तिगुना ${3 * a} और दोगुना ${2 * a} है। अधिकता ${3 * a} − ${2 * a} = ${a} है।`,
        `Three times is ${3 * a} and two times is ${2 * a}. It is more by ${3 * a} − ${2 * a} = ${a}.`);
    },
    // mul-13: kai vastu kharid, note se bache paise
    (r, d) => {
      const price = ri(r, 18, 55 + 22 * d) * moneyK;
      const qty = fitProd(ri(r, 3, 7 + d), price, c <= 3 ? 900 : prodCap);
      const cost = price * qty;
      const paid = roundTo(cost, 100 * moneyK) + 100 * moneyK;
      return Q(
        `${price} रुपये वाली ${qty} वस्तुएँ खरीदी गईं और दुकानदार को ${paid} रुपये दिए गए। कितने रुपये वापस मिलेंगे?`,
        `${qty} articles costing ${price} rupees each were bought and ${paid} rupees were given to the shopkeeper. How many rupees will be returned?`,
        `${paid - cost} रुपये`,
        `कुल दाम ${qty} × ${price} = ${cost} रुपये है। वापस मिलेंगे ${paid} − ${cost} = ${paid - cost} रुपये।`,
        `The total cost is ${qty} × ${price} = ${cost} rupees. The amount returned is ${paid} − ${cost} = ${paid - cost} rupees.`);
    },
    // mul-14: do prakar ki vastu ka kul daam
    (r, d) => {
      const p1 = ri(r, 12, 38 + 16 * d) * moneyK;
      const q1 = fitProd(ri(r, 3, 6 + d), p1, c <= 3 ? 450 : prodCap / 2);
      const p2 = ri(r, 10, 32 + 14 * d) * moneyK;
      const q2 = fitProd(ri(r, 2, 5 + d), p2, c <= 3 ? 450 : prodCap / 2);
      const ans = p1 * q1 + p2 * q2;
      return Q(
        `${p1} रुपये वाली ${q1} कलमें और ${p2} रुपये वाली ${q2} पेंसिलें खरीदी गईं। कुल कितने रुपये खर्च हुए?`,
        `${q1} pens at ${p1} rupees each and ${q2} pencils at ${p2} rupees each were bought. How many rupees were spent in all?`,
        `${ans} रुपये`,
        `कलमों का दाम ${q1} × ${p1} = ${p1 * q1} रुपये और पेंसिलों का दाम ${q2} × ${p2} = ${p2 * q2} रुपये है। कुल खर्च ${p1 * q1} + ${p2 * q2} = ${ans} रुपये है।`,
        `The pens cost ${q1} × ${p1} = ${p1 * q1} rupees and the pencils cost ${q2} × ${p2} = ${p2 * q2} rupees. The total spent is ${p1 * q1} + ${p2 * q2} = ${ans} rupees.`);
    },
    // mul-15: dusre ke paas k guna
    (r, d) => {
      const k = ri(r, 2, 5);
      const a = fitProd(ri(r, 30, 110 + 40 * d) * moneyK, k);
      return Q(
        `मोहन के पास ${a} रुपये हैं। रोहित के पास मोहन से ${k} गुना रुपये हैं। रोहित के पास कितने रुपये हैं?`,
        `Mohan has ${a} rupees. Rohit has ${k} times as much money as Mohan. How many rupees does Rohit have?`,
        `${a * k} रुपये`,
        `रोहित के पास ${k} × ${a} = ${a * k} रुपये हैं।`,
        `Rohit has ${k} × ${a} = ${a * k} rupees.`);
    },
    // mul-16: k guna wale ke saath kul kitna
    (r, d) => {
      const k = ri(r, 2, 4);
      const a = fitProd(ri(r, 25, 90 + 35 * d) * moneyK, k + 1);
      return Q(
        `एक टोकरी में ${a} आम हैं। दूसरी टोकरी में पहली से ${k} गुना आम हैं। दोनों टोकरियों में कुल कितने आम हैं?`,
        `One basket has ${a} mangoes. The second basket has ${k} times as many mangoes as the first. How many mangoes are there in both baskets in all?`,
        a * (k + 1),
        `दूसरी टोकरी में ${k} × ${a} = ${k * a} आम हैं। कुल आम ${a} + ${k * a} = ${a * (k + 1)} हैं।`,
        `The second basket has ${k} × ${a} = ${k * a} mangoes. The total is ${a} + ${k * a} = ${a * (k + 1)} mangoes.`);
    },
    // mul-17: gunanphal ka andaza (gol gunank)
    (r, d) => {
      let a = ri(r, 23, 48 + 9 * d);
      let b = ri(r, 12, 24 + 5 * d);
      if (a % 10 === 5) a += 2;
      if (b % 10 === 5) b += 2;
      b = fitProd(b, roundTo(a, 10));
      while (roundTo(a, 10) * roundTo(b, 10) > (c <= 3 ? 1000 : prodCap)
        && b > 11) b -= 1;
      const ans = roundTo(a, 10) * roundTo(b, 10);
      return Q(
        `${a} × ${b} में दोनों गुणकों को निकटतम दहाई तक गोल करके गुणनफल का अंदाज़ा कितना आएगा?`,
        `What is the estimated product of ${a} × ${b} when both factors are rounded off to the nearest ten?`,
        ans,
        `गोल गुणक ${roundTo(a, 10)} और ${roundTo(b, 10)} हैं। अंदाज़ा गुणनफल ${roundTo(a, 10)} × ${roundTo(b, 10)} = ${ans} है।`,
        `The rounded factors are ${roundTo(a, 10)} and ${roundTo(b, 10)}. The estimated product is ${roundTo(a, 10)} × ${roundTo(b, 10)} = ${ans}.`);
    },
    // mul-18: galat gunanphal, sahi kitna
    (r, d) => {
      const b = ri(r, 6, 11 + 3 * d);
      const a = fitProd(ri(r, 14, 42 + 14 * d), b);
      const wrong = a * b - ri(r, 8, 40);
      return Q(
        `एक विद्यार्थी ने ${a} × ${b} का गुणनफल ${wrong} लिखा। सही गुणनफल कितना है?`,
        `A student wrote the product of ${a} × ${b} as ${wrong}. What is the correct product?`,
        a * b,
        `सही गुणनफल ${a} × ${b} = ${a * b} है।`,
        `The correct product is ${a} × ${b} = ${a * b}.`);
    },
    // mul-19: galat gunanphal sahi se kitna kam
    (r, d) => {
      const b = ri(r, 7, 12 + 3 * d);
      const a = fitProd(ri(r, 15, 45 + 15 * d), b);
      const shortBy = ri(r, 9, 45);
      const wrong = a * b - shortBy;
      return Q(
        `${a} × ${b} का उत्तर एक विद्यार्थी ने ${wrong} लिखा। उसका उत्तर सही गुणनफल से कितना कम है?`,
        `A student wrote the answer of ${a} × ${b} as ${wrong}. By how much is the answer less than the correct product?`,
        shortBy,
        `सही गुणनफल ${a} × ${b} = ${a * b} है। कमी ${a * b} − ${wrong} = ${shortBy} है।`,
        `The correct product is ${a} × ${b} = ${a * b}. It is less by ${a * b} − ${wrong} = ${shortBy}.`);
    },
    // mul-20: gunanphal ka ikai ank
    (r, d) => {
      const b = ri(r, 13, 24 + 6 * d);
      const a = fitProd(ri(r, 16, 38 + 12 * d), b);
      const product = a * b;
      return Q(
        `${a} × ${b} के गुणनफल का इकाई अंक कितना होगा?`,
        `What will be the ones digit of the product of ${a} × ${b}?`,
        product % 10,
        `गुणनफल ${a} × ${b} = ${product} है, इसलिए इकाई अंक ${product % 10} होगा।`,
        `The product is ${a} × ${b} = ${product}, so the ones digit will be ${product % 10}.`);
    },
    // mul-21: gunanphal ke ankon ka yog
    (r, d) => {
      const b = ri(r, 7, 13 + 4 * d);
      const a = fitProd(ri(r, 17, 48 + 16 * d), b);
      const product = a * b;
      return Q(
        `${a} और ${b} के गुणनफल के अंकों का योग कितना है?`,
        `What is the sum of the digits of the product of ${a} and ${b}?`,
        dsum(product),
        `गुणनफल ${a} × ${b} = ${product} है। अंकों का योग ${digs(product).join(" + ")} = ${dsum(product)} है।`,
        `The product is ${a} × ${b} = ${product}. The sum of its digits is ${digs(product).join(" + ")} = ${dsum(product)}.`);
    },
    // mul-22: gunanphal kin saikdon ke beech (joda)
    (r, d) => {
      const b = ri(r, 8, 14 + 4 * d);
      let a = fitProd(ri(r, 19, 52 + 15 * d), b, c <= 3 ? 940 : prodCap);
      if ((a * b) % 100 === 0) a += 1;
      const product = a * b;
      const low = Math.floor(product / 100) * 100;
      return Q(
        `गुणनफल ${a} × ${b} किन दो क्रमागत सैकड़ों के बीच आता है?`,
        `Between which two consecutive hundreds does the product ${a} × ${b} lie?`,
        `${low}, ${low + 100}`,
        `गुणनफल ${a} × ${b} = ${product} है, जो ${low} और ${low + 100} के बीच आता है।`,
        `The product is ${a} × ${b} = ${product}, which lies between ${low} and ${low + 100}.`);
    },
    // mul-23: har din ke minute, saptah bhar
    (r, d) => {
      const per = ri(r, 15, 40 + 11 * d);
      return Q(
        `एक विद्यार्थी रोज़ ${per} मिनट अभ्यास करता है। एक सप्ताह में वह कुल कितने मिनट अभ्यास करेगा?`,
        `A student practises for ${per} minutes every day. For how many minutes in all will the student practise in one week?`,
        `${per * 7} मिनट`,
        `एक सप्ताह में 7 दिन होते हैं। कुल अभ्यास ${per} × 7 = ${per * 7} मिनट होगा।`,
        `One week has 7 days. The total practice will be ${per} × 7 = ${per * 7} minutes.`);
    },
    // mul-24: darjan me kul vastu
    (r, d) => {
      const dozen = ri(r, 3, 8 + 3 * d) * (c >= 6 ? 4 : 1);
      return Q(
        `${dozen} दर्जन केले में कुल कितने केले होंगे?`,
        `How many bananas in all will there be in ${dozen} dozen bananas?`,
        dozen * 12,
        `एक दर्जन में 12 केले होते हैं। कुल केले ${dozen} × 12 = ${dozen * 12} होंगे।`,
        `One dozen has 12 bananas. The total number of bananas will be ${dozen} × 12 = ${dozen * 12}.`);
    },
    // mul-25: har ghante ki doori se kul doori
    (r, d) => {
      const speed = ri(r, 28, 52 + 10 * d);
      const hours = fitProd(ri(r, 3, 5 + d), speed);
      return Q(
        `एक ट्रेन हर घंटे ${speed} किमी चलती है। ${hours} घंटे में ट्रेन कितनी दूरी तय करेगी?`,
        `A train travels ${speed} km every hour. How much distance will the train cover in ${hours} hours?`,
        `${speed * hours} किमी`,
        `तय दूरी ${speed} × ${hours} = ${speed * hours} किमी होगी।`,
        `The distance covered will be ${speed} × ${hours} = ${speed * hours} km.`);
    },
    // mul-26: roz ki mazdoori, kai din
    (r, d) => {
      const wage = ri(r, 120, 230 + 54 * d)
        * (c <= 3 ? 1 : c <= 5 ? 3 : c <= 7 ? 8 : 20);
      const days = fitProd(ri(r, 4, 8 + d), wage);
      return Q(
        `एक मजदूर को रोज़ ${wage} रुपये मिलते हैं। ${days} दिन काम करने पर उसे कुल कितने रुपये मिलेंगे?`,
        `A worker gets ${wage} rupees every day. How many rupees in all will the worker get for working ${days} days?`,
        `${wage * days} रुपये`,
        `कुल मजदूरी ${wage} × ${days} = ${wage * days} रुपये मिलेगी।`,
        `The total wages will be ${wage} × ${days} = ${wage * days} rupees.`);
    },
    // mul-27: mahine ka kiraya, kai mahine
    (r, d) => {
      const rent = ri(r, 180, 250 + 28 * d) * (c <= 3 ? 1 : moneyK);
      const months = fitProd(ri(r, 2, 4 + d), rent);
      return Q(
        `एक कमरे का किराया हर महीने ${rent} रुपये है। ${months} महीने का कुल किराया कितना होगा?`,
        `The rent of a room is ${rent} rupees every month. What will be the total rent for ${months} months?`,
        `${rent * months} रुपये`,
        `कुल किराया ${rent} × ${months} = ${rent * months} रुपये होगा।`,
        `The total rent will be ${rent} × ${months} = ${rent * months} rupees.`);
    },
    // mul-28: roz ke panne, kai din me kul
    (r, d) => {
      const per = ri(r, 8, 18 + 5 * d);
      const days = fitProd(ri(r, 5, 11 + 3 * d), per);
      return Q(
        `एक विद्यार्थी रोज़ ${per} पन्ने पढ़ता है। ${days} दिनों में वह कुल कितने पन्ने पढ़ेगा?`,
        `A student reads ${per} pages every day. How many pages in all will the student read in ${days} days?`,
        per * days,
        `कुल पन्ने ${per} × ${days} = ${per * days} पढ़े जाएँगे।`,
        `The total pages read will be ${per} × ${days} = ${per * days}.`);
    },
    // mul-29: teen sankhyaon ka gunanphal
    (r, d) => {
      const a = ri(r, 3, 7 + d);
      const b = ri(r, 4, 9 + d);
      const e = fitProd(ri(r, 2, 4 + d), a * b);
      return Q(
        `तीन गुणकों ${a}, ${b} और ${e} का कुल गुणनफल कितना है?`,
        `What is the total product of the three factors ${a}, ${b} and ${e}?`,
        a * b * e,
        `पहले ${a} × ${b} = ${a * b} होता है। फिर ${a * b} × ${e} = ${a * b * e} मिलता है।`,
        `First, ${a} × ${b} = ${a * b}. Then ${a * b} × ${e} = ${a * b * e}.`);
    },
    // mul-30: koshthak ke yog se guna
    (r, d) => {
      const a = ri(r, 12, 30 + 10 * d);
      const b = ri(r, 9, 24 + 8 * d);
      const e = fitProd(ri(r, 4, 8 + 2 * d), a + b);
      return Q(
        `(${a} + ${b}) × ${e} का गुणनफल कितना होगा?`,
        `What will be the product of (${a} + ${b}) × ${e}?`,
        (a + b) * e,
        `कोष्ठक का मान ${a} + ${b} = ${a + b} है। गुणनफल ${a + b} × ${e} = ${(a + b) * e} होगा।`,
        `The value inside the bracket is ${a} + ${b} = ${a + b}. The product will be ${a + b} × ${e} = ${(a + b) * e}.`);
    },
    // mul-31: ek hi gunank wale do gunanphal ka yog
    (r, d) => {
      const b = ri(r, 9, 22 + 6 * d);
      const e = ri(r, 7, 19 + 5 * d);
      const a = fitProd(ri(r, 6, 13 + 3 * d), b + e,
        c <= 3 ? 950 : prodCap);
      const ans = a * b + a * e;
      return Q(
        `${a} × ${b} + ${a} × ${e} का मान कितना है?`,
        `What is the value of ${a} × ${b} + ${a} × ${e}?`,
        ans,
        `${a} × ${b} = ${a * b} और ${a} × ${e} = ${a * e} है। योग ${a * b} + ${a * e} = ${ans} है।`,
        `${a} × ${b} = ${a * b} and ${a} × ${e} = ${a * e}. The sum is ${a * b} + ${a * e} = ${ans}.`);
    },
    // mul-32: do gunanphalon ki tulna
    (r, d) => {
      const b = ri(r, 8, 14 + 4 * d);
      const a = fitProd(ri(r, 18, 45 + 13 * d), b, c <= 3 ? 900 : prodCap);
      const e = ri(r, 7, 12 + 3 * d);
      const f = fitProd(ri(r, 15, 40 + 11 * d), e, c <= 3 ? 900 : prodCap);
      const p1 = a * b, p2 = e * f;
      const big = Math.max(p1, p2), small = Math.min(p1, p2);
      return Q(
        `गुणनफलों ${a} × ${b} और ${f} × ${e} में बड़ा गुणनफल छोटे गुणनफल से कितना अधिक है?`,
        `By how much is the greater of the products ${a} × ${b} and ${f} × ${e} more than the smaller product?`,
        big - small,
        `गुणनफल क्रमशः ${p1} और ${p2} हैं। अधिकता ${big} − ${small} = ${big - small} है।`,
        `The products are ${p1} and ${p2} respectively. The greater is more by ${big} − ${small} = ${big - small}.`);
    },
    // mul-33: guna me gayab ank
    (r, d) => {
      const tens = ri(r, 2, 8);
      const ones = ri(r, 2, 9);
      const k = ri(r, 3, 6 + Math.ceil(d / 2));
      const n = tens * 10 + ones;
      return Q(
        `${tens}□ × ${k} = ${n * k} में □ के स्थान पर कौन-सा अंक है?`,
        `In ${tens}□ × ${k} = ${n * k}, which digit is in place of □?`,
        ones,
        `पूरी संख्या ${n * k} ÷ ${k} = ${n} है, इसलिए □ के स्थान पर अंक ${ones} है।`,
        `The complete number is ${n * k} ÷ ${k} = ${n}, so the digit in place of □ is ${ones}.`);
    },
    // mul-34: gunaj kram ka agla pad
    (r, d) => {
      const a = ri(r, 6, 12 + 2 * d) * (c >= 6 ? 4 : 1);
      const terms = [2, 3, 4, 5].map((k) => a * k);
      return Q(
        `${a} के गुणजों का क्रम ${terms.join(", ")}, … है। अगला गुणज कितना होगा?`,
        `The sequence of multiples of ${a} is ${terms.join(", ")}, … What will be the next multiple?`,
        a * 6,
        `हर बार ${a} जुड़ता है। अगला गुणज ${terms[3]} + ${a} = ${a * 6} होगा।`,
        `${a} is added every time. The next multiple will be ${terms[3]} + ${a} = ${a * 6}.`);
    },
    // mul-35: recipe badhana, gram/kilo ikayi
    (r, d) => {
      if (c >= 5) {
        const [per, batches] = pick(r,
          [[250, 4], [250, 8], [500, 4], [500, 6], [125, 8], [400, 5]] as [number, number][]);
        const kg = per * batches / 1000;
        return Q(
          `एक बार बनाने में ${per} ग्राम आटा लगता है। ${batches} बार बनाने में कुल कितने किग्रा आटा लगेगा?`,
          `${per} grams of flour is used in making one batch. How many kg of flour in all will be used in making ${batches} batches?`,
          `${kg} किग्रा`,
          `कुल आटा ${per} × ${batches} = ${per * batches} ग्राम है, जो ${kg} किग्रा के बराबर है।`,
          `The total flour is ${per} × ${batches} = ${per * batches} grams, which is equal to ${kg} kg.`);
      }
      const per = pick(r, [80, 100, 125, 150, 200]);
      const batches = fitProd(ri(r, 2, 4 + d), per);
      return Q(
        `एक बार बनाने में ${per} ग्राम चीनी लगती है। ${batches} बार बनाने में कुल कितने ग्राम चीनी लगेगी?`,
        `${per} grams of sugar is used in making one batch. How many grams of sugar in all will be used in making ${batches} batches?`,
        `${per * batches} ग्राम`,
        `कुल चीनी ${per} × ${batches} = ${per * batches} ग्राम लगेगी।`,
        `The total sugar used will be ${per} × ${batches} = ${per * batches} grams.`);
    },
    // mul-36: aana-jaana, kai chakkar ki doori
    (r, d) => {
      const one = ri(r, 12, 38 + 14 * d);
      const trips = fitProd(ri(r, 2, 3 + Math.ceil(d / 2)), one * 2);
      const ans = one * 2 * trips;
      return Q(
        `घर से बाज़ार की दूरी एक तरफ से ${one} किमी है। ${trips} बार बाज़ार जाकर वापस आने में कुल कितनी दूरी तय होगी?`,
        `The distance from home to the market is ${one} km one way. How much distance in all will be covered in going to the market and returning ${trips} times?`,
        `${ans} किमी`,
        `एक बार आने-जाने की दूरी ${one} × 2 = ${one * 2} किमी है। ${trips} बार में कुल दूरी ${one * 2} × ${trips} = ${ans} किमी होगी।`,
        `The distance for one round trip is ${one} × 2 = ${one * 2} km. In ${trips} trips, the total distance will be ${one * 2} × ${trips} = ${ans} km.`);
    },
    // mul-37: kursiyaan, khali ke baad baithe log
    (r, d) => {
      const per = ri(r, 7, 16 + 5 * d);
      const rows = fitProd(ri(r, 6, 13 + 3 * d), per, c <= 3 ? 900 : prodCap);
      const total = rows * per;
      const empty = ri(r, 5, Math.min(20 + 8 * d, total - 15));
      return Q(
        `एक सभा में ${rows} पंक्तियों में हर पंक्ति में ${per} कुर्सियाँ हैं। ${empty} कुर्सियाँ खाली रह गईं। सभा में कितने लोग बैठे हैं?`,
        `In a meeting, there are ${per} chairs in each of the ${rows} rows. ${empty} chairs remained empty. How many people are seated in the meeting?`,
        total - empty,
        `कुल कुर्सियाँ ${rows} × ${per} = ${total} हैं। बैठे लोग ${total} − ${empty} = ${total - empty} हैं।`,
        `The total chairs are ${rows} × ${per} = ${total}. The people seated are ${total} − ${empty} = ${total - empty}.`);
    },
    // mul-38: ek shelf aur jodne par kul kitabein
    (r, d) => {
      const per = ri(r, 9, 22 + 6 * d);
      const shelves = fitProd(ri(r, 4, 9 + 2 * d), per, c <= 3 ? 850 : prodCap);
      const ans = (shelves + 1) * per;
      return Q(
        `एक अलमारी की ${shelves} शेल्फों में से हर शेल्फ में ${per} किताबें रखी जा सकती हैं। एक शेल्फ और जोड़ दी जाए तो कुल कितनी किताबें रखी जा सकेंगी?`,
        `Each of the ${shelves} shelves of a cupboard can hold ${per} books. If one more shelf is added, how many books in all can be kept?`,
        ans,
        `शेल्फों की संख्या ${shelves} + 1 = ${shelves + 1} होगी। कुल किताबें ${shelves + 1} × ${per} = ${ans} रखी जा सकेंगी।`,
        `The number of shelves will be ${shelves} + 1 = ${shelves + 1}. The total books that can be kept are ${shelves + 1} × ${per} = ${ans}.`);
    },
    // mul-39: alag-alag note, kul rupaye
    (r, d) => {
      const big = c <= 3 ? 100 : 500;
      const small = c <= 3 ? 50 : c <= 5 ? 100 : 200;
      const a = ri(r, 2, c <= 3 ? 6 : 4 + d);
      const b = fitProd(ri(r, 2, 4 + d), small, c <= 3 ? 1000 - a * big : prodCap);
      const ans = a * big + b * small;
      return Q(
        `${big} रुपये के ${a} नोट और ${small} रुपये के ${b} नोट मिलाकर कुल कितने रुपये होंगे?`,
        `How many rupees in all are ${a} notes of ${big} rupees and ${b} notes of ${small} rupees together?`,
        `${ans} रुपये`,
        `${big} रुपये के नोटों का मान ${a} × ${big} = ${a * big} रुपये और ${small} रुपये के नोटों का मान ${b} × ${small} = ${b * small} रुपये है। कुल ${a * big} + ${b * small} = ${ans} रुपये हैं।`,
        `The notes of ${big} rupees are worth ${a} × ${big} = ${a * big} rupees and the notes of ${small} rupees are worth ${b} × ${small} = ${b * small} rupees. Together they are ${a * big} + ${b * small} = ${ans} rupees.`);
    },
    // mul-40: dashamlav daam guna (Class 5+) / paise guna
    (r, d) => {
      if (c >= 5) {
        const rupees = ri(r, 12, 45 + 18 * d);
        const paise = pick(r, [25, 50, 75]);
        const qty = ri(r, 3, 6 + d);
        const totalPaise = (rupees * 100 + paise) * qty;
        const ans = (totalPaise / 100).toFixed(2).replace(/\.?0+$/, "");
        return Q(
          `एक वस्तु का दाम ${rupees}.${paise} रुपये है। ${qty} वस्तुओं का कुल दाम कितने रुपये होगा?`,
          `One article costs ${rupees}.${paise} rupees. What will be the total cost of ${qty} articles in rupees?`,
          `${ans} रुपये`,
          `कुल दाम ${qty} × ${rupees}.${paise} = ${ans} रुपये होगा।`,
          `The total cost will be ${qty} × ${rupees}.${paise} = ${ans} rupees.`);
      }
      const price = pick(r, [25, 40, 50, 60, 75]);
      const qty = fitProd(ri(r, 4, 8 + 2 * d), price);
      return Q(
        `एक टॉफ़ी का दाम ${price} पैसे है। ${qty} टॉफ़ियों का कुल दाम कितने पैसे होगा?`,
        `One toffee costs ${price} paise. What will be the total cost of ${qty} toffees in paise?`,
        `${price * qty} पैसे`,
        `कुल दाम ${qty} × ${price} = ${price * qty} पैसे होगा।`,
        `The total cost will be ${qty} × ${price} = ${price * qty} paise.`);
    },
    // mul-41: andaza aur asal gunanphal ka antar
    (r, d) => {
      let a = ri(r, 24, 52 + 10 * d);
      if (a % 10 === 0 || a % 10 === 5) a += 3;
      const b = fitProd(ri(r, 6, 10 + 2 * d), Math.max(a, roundTo(a, 10)));
      const exact = a * b;
      const estimate = roundTo(a, 10) * b;
      const ans = Math.abs(estimate - exact);
      return Q(
        `${a} × ${b} में ${a} को निकटतम दहाई तक गोल करके लिया गया अंदाज़ा असली गुणनफल से कितना अलग है?`,
        `In ${a} × ${b}, by how much does the estimate obtained by rounding ${a} to the nearest ten differ from the actual product?`,
        ans,
        `अंदाज़ा ${roundTo(a, 10)} × ${b} = ${estimate} है और असली गुणनफल ${a} × ${b} = ${exact} है। दोनों का अंतर ${ans} है।`,
        `The estimate is ${roundTo(a, 10)} × ${b} = ${estimate} and the actual product is ${a} × ${b} = ${exact}. The difference between them is ${ans}.`);
    },
    // mul-42: sankhya ko usi se guna, dugne se adhik
    (r, d) => {
      const a = ri(r, 7, 15 + 3 * d) * (c >= 6 ? 3 : 1);
      const ans = a * a - 2 * a;
      return Q(
        `संख्या ${a} को उसी संख्या से गुणा करने पर मिला गुणनफल ${a} के दोगुने से कितना अधिक है?`,
        `By how much is the product obtained by multiplying the number ${a} by itself more than twice ${a}?`,
        ans,
        `गुणनफल ${a} × ${a} = ${a * a} है और दोगुना ${2 * a} है। अधिकता ${a * a} − ${2 * a} = ${ans} है।`,
        `The product is ${a} × ${a} = ${a * a} and twice the number is ${2 * a}. It is more by ${a * a} − ${2 * a} = ${ans}.`);
    },
    // mul-43: kul keemat se vastuon ki sankhya (ulta guna)
    (r, d) => {
      const price = ri(r, 16, 50 + 20 * d) * moneyK;
      const qty = fitProd(ri(r, 3, 8 + d), price);
      return Q(
        `एक वस्तु का दाम ${price} रुपये है। ${price * qty} रुपये में ऐसी कितनी वस्तुएँ खरीदी जा सकती हैं?`,
        `One article costs ${price} rupees. How many such articles can be bought for ${price * qty} rupees?`,
        qty,
        `वस्तुओं की संख्या ${price * qty} ÷ ${price} = ${qty} है।`,
        `The number of articles is ${price * qty} ÷ ${price} = ${qty}.`);
    },
    // mul-44: gunank ek badhane par gunanphal vriddhi
    (r, d) => {
      const b = ri(r, 6, 13 + 3 * d);
      const a = fitProd(ri(r, 14, 42 + 14 * d), b + 1);
      return Q(
        `गुणनफल ${a} × ${b} में दूसरे गुणक ${b} को 1 बढ़ा दिया जाए तो गुणनफल कितना बढ़ जाएगा?`,
        `In the product ${a} × ${b}, if the second factor ${b} is increased by 1, by how much will the product increase?`,
        a,
        `नया गुणनफल ${a} × ${b + 1} = ${a * (b + 1)} होगा। वृद्धि ${a * (b + 1)} − ${a * b} = ${a} है।`,
        `The new product will be ${a} × ${b + 1} = ${a * (b + 1)}. The increase is ${a * (b + 1)} − ${a * b} = ${a}.`);
    },
  ];

  // ---------------- div: bhaag / shesh ----------------
  const div: TestTemplate[] = [
    // div-01: seedha poora bhaag
    (r, d) => {
      const divisor = ri(r, 3, 8 + 2 * d);
      const q = fitProd(ri(r, 12, 40 + 18 * d) * (c >= 6 ? 4 : 1), divisor);
      return Q(
        `${divisor * q} ÷ ${divisor} का भागफल कितना है?`,
        `What is the quotient of ${divisor * q} ÷ ${divisor}?`,
        q,
        `${divisor} × ${q} = ${divisor * q} होता है, इसलिए भागफल ${q} है।`,
        `${divisor} × ${q} = ${divisor * q}, so the quotient is ${q}.`);
    },
    // div-02: barabar baantna, har ek ka hissa
    (r, d) => {
      const kids = ri(r, 4, 9 + 3 * d);
      const each = fitProd(ri(r, 6, 18 + 8 * d), kids);
      const total = kids * each;
      return Q(
        `${total} मिठाइयाँ ${kids} बच्चों में बराबर-बराबर बाँटी गईं। हर बच्चे को कितनी मिठाइयाँ मिलीं?`,
        `${total} sweets were shared equally among ${kids} children. How many sweets did each child get?`,
        each,
        `हर बच्चे को ${total} ÷ ${kids} = ${each} मिठाइयाँ मिलीं।`,
        `Each child got ${total} ÷ ${kids} = ${each} sweets.`);
    },
    // div-03: samooh banana, kitne samooh
    (r, d) => {
      const per = ri(r, 5, 12 + 4 * d);
      const groups = fitProd(ri(r, 7, 24 + 10 * d), per);
      const total = per * groups;
      return Q(
        `${total} गेंदों को ${per} गेंदों के समूहों में रखा गया। कुल कितने समूह बने?`,
        `${total} balls were kept in groups of ${per} balls. How many groups were made in all?`,
        groups,
        `समूहों की संख्या ${total} ÷ ${per} = ${groups} है।`,
        `The number of groups is ${total} ÷ ${per} = ${groups}.`);
    },
    // div-04: bhagphal-shesh joda (abstract)
    (r, d) => {
      const divisor = ri(r, 4, 9 + 3 * d);
      const q = fitProd(ri(r, 11, 38 + 16 * d), divisor, c <= 3 ? 960 : prodCap);
      const rem = ri(r, 1, divisor - 1);
      const a = divisor * q + rem;
      return Q(
        `${a} को ${divisor} से भाग देने पर भागफल और शेषफल कितना होगा?`,
        `What will be the quotient and the remainder when ${a} is divided by ${divisor}?`,
        `भागफल ${q}, शेषफल ${rem}`,
        `${divisor} × ${q} = ${divisor * q} होता है। शेष ${a} − ${divisor * q} = ${rem} बचता है, इसलिए भागफल ${q} और शेषफल ${rem} है।`,
        `${divisor} × ${q} = ${divisor * q}. The remainder is ${a} − ${divisor * q} = ${rem}, so the quotient is ${q} and the remainder is ${rem}.`);
    },
    // div-05: sirf sheshfal
    (r, d) => {
      const divisor = ri(r, 5, 11 + 3 * d);
      const q = fitProd(ri(r, 13, 42 + 18 * d), divisor, c <= 3 ? 960 : prodCap);
      const rem = ri(r, 1, divisor - 1);
      const a = divisor * q + rem;
      return Q(
        `${a} ÷ ${divisor} में शेषफल कितना बचेगा?`,
        `What remainder will be left in ${a} ÷ ${divisor}?`,
        rem,
        `${divisor} × ${q} = ${divisor * q} होता है। शेषफल ${a} − ${divisor * q} = ${rem} बचेगा।`,
        `${divisor} × ${q} = ${divisor * q}. The remainder left will be ${a} − ${divisor * q} = ${rem}.`);
    },
    // div-06: poore dibbe kitne (shesh alag)
    (r, d) => {
      const per = ri(r, 6, 14 + 4 * d);
      const full = fitProd(ri(r, 8, 26 + 11 * d), per, c <= 3 ? 930 : prodCap);
      const rem = ri(r, 1, per - 1);
      const total = per * full + rem;
      return Q(
        `${total} आमों को हर डिब्बे में ${per} आम रखकर पैक किया गया। पूरे भरे डिब्बे कितने बने?`,
        `${total} mangoes were packed by keeping ${per} mangoes in each box. How many completely filled boxes were made?`,
        full,
        `${per} × ${full} = ${per * full} आम पूरे डिब्बों में आए और ${rem} आम बच गए, इसलिए पूरे भरे डिब्बे ${full} बने।`,
        `${per} × ${full} = ${per * full} mangoes went into complete boxes and ${rem} mangoes were left, so ${full} completely filled boxes were made.`);
    },
    // div-07: gayab bhajya (samikaran)
    (r, d) => {
      const divisor = ri(r, 4, 10 + 3 * d);
      const q = fitProd(ri(r, 12, 40 + 17 * d), divisor);
      return Q(
        `□ ÷ ${divisor} = ${q} में □ का मान कितना है?`,
        `In □ ÷ ${divisor} = ${q}, what is the value of □?`,
        divisor * q,
        `□ का मान ${q} × ${divisor} = ${divisor * q} है।`,
        `The value of □ is ${q} × ${divisor} = ${divisor * q}.`);
    },
    // div-08: gayab bhajak
    (r, d) => {
      const divisor = ri(r, 4, 10 + 3 * d);
      const q = fitProd(ri(r, 11, 38 + 16 * d), divisor);
      return Q(
        `${divisor * q} ÷ □ = ${q} में □ के स्थान पर कौन-सी संख्या आएगी?`,
        `In ${divisor * q} ÷ □ = ${q}, which number will come in place of □?`,
        divisor,
        `भाजक ${divisor * q} ÷ ${q} = ${divisor} है।`,
        `The divisor is ${divisor * q} ÷ ${q} = ${divisor}.`);
    },
    // div-09: bhajak-bhagphal-shesh se bhajya
    (r, d) => {
      const divisor = ri(r, 5, 12 + 3 * d);
      const q = fitProd(ri(r, 12, 40 + 17 * d), divisor, c <= 3 ? 950 : prodCap);
      const rem = ri(r, 1, divisor - 1);
      const a = divisor * q + rem;
      return Q(
        `एक भाग में भाजक ${divisor}, भागफल ${q} और शेषफल ${rem} है। भाज्य कितना है?`,
        `In a division, the divisor is ${divisor}, the quotient is ${q} and the remainder is ${rem}. What is the dividend?`,
        a,
        `भाज्य ${divisor} × ${q} + ${rem} = ${divisor * q} + ${rem} = ${a} है।`,
        `The dividend is ${divisor} × ${q} + ${rem} = ${divisor * q} + ${rem} = ${a}.`);
    },
    // div-10: bhajya-bhagphal-shesh se bhajak
    (r, d) => {
      const divisor = ri(r, 5, 12 + 3 * d);
      const q = fitProd(ri(r, 12, 40 + 17 * d), divisor, c <= 3 ? 950 : prodCap);
      const rem = ri(r, 1, divisor - 1);
      const a = divisor * q + rem;
      return Q(
        `भाज्य ${a}, भागफल ${q} और शेषफल ${rem} होने पर भाजक कितना होगा?`,
        `When the dividend is ${a}, the quotient is ${q} and the remainder is ${rem}, what will be the divisor?`,
        divisor,
        `भाजक के लिए पहले ${a} − ${rem} = ${a - rem} लेते हैं। भाजक ${a - rem} ÷ ${q} = ${divisor} होगा।`,
        `For the divisor, first take ${a} − ${rem} = ${a - rem}. The divisor will be ${a - rem} ÷ ${q} = ${divisor}.`);
    },
    // div-11: baantne ke baad bache (shesh ka matlab)
    (r, d) => {
      const kids = ri(r, 5, 11 + 3 * d);
      const each = fitProd(ri(r, 7, 22 + 9 * d), kids, c <= 3 ? 940 : prodCap);
      const rem = ri(r, 1, kids - 1);
      const total = kids * each + rem;
      return Q(
        `${total} टॉफ़ियाँ ${kids} बच्चों में बराबर बाँटने के बाद कितनी टॉफ़ियाँ बच जाएँगी?`,
        `After sharing ${total} toffees equally among ${kids} children, how many toffees will be left?`,
        rem,
        `हर बच्चे को ${each} टॉफ़ियाँ मिलती हैं, क्योंकि ${kids} × ${each} = ${kids * each} होता है। बची टॉफ़ियाँ ${total} − ${kids * each} = ${rem} हैं।`,
        `Each child gets ${each} toffees, because ${kids} × ${each} = ${kids * each}. The toffees left are ${total} − ${kids * each} = ${rem}.`);
    },
    // div-12: sab ke liye kitni bus (shesh par ek aur)
    (r, d) => {
      const seats = pick(r, [25, 30, 35, 40, 45]);
      const full = ri(r, 3, 6 + 3 * d);
      const rem = ri(r, 1, seats - 1);
      const total = seats * full + rem;
      return Q(
        `${total} लोगों को ले जाने के लिए ${seats} सीटों वाली कितनी बसें चाहिए?`,
        `How many buses with ${seats} seats are needed to carry ${total} people?`,
        full + 1,
        `${full} बसों में ${seats} × ${full} = ${seats * full} लोग बैठेंगे और ${rem} लोग बच जाएँगे, इसलिए एक बस और चाहिए। कुल बसें ${full + 1} चाहिए।`,
        `${seats} × ${full} = ${seats * full} people will sit in ${full} buses and ${rem} people will be left, so one more bus is needed. ${full + 1} buses are needed in all.`);
    },
    // div-13: poore packet aur bachi vastu (joda)
    (r, d) => {
      const per = ri(r, 6, 15 + 4 * d);
      const full = fitProd(ri(r, 9, 28 + 12 * d), per, c <= 3 ? 930 : prodCap);
      const rem = ri(r, 1, per - 1);
      const total = per * full + rem;
      return Q(
        `${total} बिस्कुटों के ${per} बिस्कुट वाले पूरे पैकेट कितने बनेंगे और कितने बिस्कुट बचेंगे?`,
        `How many complete packets of ${per} biscuits will be made from ${total} biscuits, and how many biscuits will be left?`,
        `${full} पैकेट, ${rem} बिस्कुट`,
        `${per} × ${full} = ${per * full} बिस्कुट पैकेटों में आएँगे। बचे बिस्कुट ${total} − ${per * full} = ${rem} होंगे।`,
        `${per} × ${full} = ${per * full} biscuits will go into packets. The biscuits left will be ${total} − ${per * full} = ${rem}.`);
    },
    // div-14: kul daam se ek ka daam
    (r, d) => {
      const qty = ri(r, 4, 9 + 3 * d);
      const price = fitProd(ri(r, 18, 60 + 28 * d) * moneyK, qty);
      return Q(
        `${qty} वस्तुओं का कुल दाम ${price * qty} रुपये है। एक वस्तु का दाम कितना है?`,
        `The total cost of ${qty} articles is ${price * qty} rupees. What is the cost of one article?`,
        `${price} रुपये`,
        `एक वस्तु का दाम ${price * qty} ÷ ${qty} = ${price} रुपये है।`,
        `The cost of one article is ${price * qty} ÷ ${qty} = ${price} rupees.`);
    },
    // div-15: kul panne, roz ke panne
    (r, d) => {
      const days = ri(r, 5, 11 + 3 * d);
      const per = fitProd(ri(r, 9, 24 + 10 * d), days);
      return Q(
        `एक किताब के ${per * days} पन्ने ${days} दिनों में बराबर-बराबर पढ़कर खत्म किए गए। रोज़ कितने पन्ने पढ़े गए?`,
        `The ${per * days} pages of a book were finished by reading equally in ${days} days. How many pages were read every day?`,
        per,
        `रोज़ पढ़े गए पन्ने ${per * days} ÷ ${days} = ${per} हैं।`,
        `The pages read every day are ${per * days} ÷ ${days} = ${per}.`);
    },
    // div-16: 10 se bhaag, bhagphal-shesh joda
    (r, d) => {
      const q = ri(r, 14, c <= 3 ? 42 + 10 * d : 48 + 20 * d)
        * (c >= 6 ? 6 : 1);
      const rem = ri(r, 1, 9);
      const a = q * 10 + rem;
      return Q(
        `${a} को 10 से भाग देने पर भागफल और शेषफल कितना मिलेगा?`,
        `What quotient and remainder will be obtained when ${a} is divided by 10?`,
        `भागफल ${q}, शेषफल ${rem}`,
        `10 × ${q} = ${q * 10} होता है और शेष ${a} − ${q * 10} = ${rem} बचता है।`,
        `10 × ${q} = ${q * 10} and the remainder left is ${a} − ${q * 10} = ${rem}.`);
    },
    // div-17: dahai ke gunaj se bhaag
    (r, d) => {
      const divisor = pick(r, [20, 30, 40, 50, 60]);
      const q = fitProd(ri(r, 7, 16 + 6 * d), divisor);
      return Q(
        `${divisor * q} ÷ ${divisor} का मान कितना है?`,
        `What is the value of ${divisor * q} ÷ ${divisor}?`,
        q,
        `${divisor} × ${q} = ${divisor * q} होता है, इसलिए मान ${q} है।`,
        `${divisor} × ${q} = ${divisor * q}, so the value is ${q}.`);
    },
    // div-18: bhagphal ka andaza (gol bhajya)
    (r, d) => {
      const [divisor, q] = pick(r,
        [[20, 15], [20, 25], [25, 16], [25, 24], [40, 15],
         [50, 14], [50, 18], [25, 32]] as [number, number][]);
      const rounded = divisor * q;
      const delta = pick(r, [-38, -24, 18, 32, 41]);
      const a = rounded + delta;
      return Q(
        `${a} ÷ ${divisor} में भाज्य को निकटतम सैकड़े तक गोल करके भागफल का अंदाज़ा कितना आएगा?`,
        `In ${a} ÷ ${divisor}, what is the estimated quotient when the dividend is rounded off to the nearest hundred?`,
        q,
        `गोल भाज्य ${rounded} है। अंदाज़ा भागफल ${rounded} ÷ ${divisor} = ${q} आएगा।`,
        `The rounded dividend is ${rounded}. The estimated quotient will be ${rounded} ÷ ${divisor} = ${q}.`);
    },
    // div-19: galat bhagphal, sahi kitna
    (r, d) => {
      const divisor = ri(r, 5, 11 + 3 * d);
      const q = fitProd(ri(r, 13, 42 + 18 * d), divisor);
      const wrong = q + ri(r, 2, 7);
      return Q(
        `एक विद्यार्थी ने ${divisor * q} ÷ ${divisor} का भागफल ${wrong} लिखा। सही भागफल कितना है?`,
        `A student wrote the quotient of ${divisor * q} ÷ ${divisor} as ${wrong}. What is the correct quotient?`,
        q,
        `${divisor} × ${q} = ${divisor * q} होता है, इसलिए सही भागफल ${q} है।`,
        `${divisor} × ${q} = ${divisor * q}, so the correct quotient is ${q}.`);
    },
    // div-20: shesh bhajak se bada, sahi joda
    (r, d) => {
      const divisor = ri(r, 6, 12 + 3 * d);
      const q0 = fitProd(ri(r, 11, 34 + 14 * d), divisor, c <= 3 ? 880 : prodCap);
      const extra = ri(r, 1, 2);
      const rem0 = divisor * extra + ri(r, 0, divisor - 1);
      const a = divisor * q0 + rem0;
      const q = q0 + extra;
      const rem = rem0 - divisor * extra;
      return Q(
        `${a} को ${divisor} से भाग देते समय एक विद्यार्थी ने भागफल ${q0} और शेषफल ${rem0} लिखा। सही भागफल और शेषफल कितना है?`,
        `While dividing ${a} by ${divisor}, a student wrote the quotient as ${q0} and the remainder as ${rem0}. What are the correct quotient and remainder?`,
        `भागफल ${q}, शेषफल ${rem}`,
        `शेषफल भाजक से छोटा होना चाहिए। ${divisor} × ${q} = ${divisor * q} होता है और शेष ${a} − ${divisor * q} = ${rem} बचता है।`,
        `The remainder must be smaller than the divisor. ${divisor} × ${q} = ${divisor * q} and the remainder left is ${a} − ${divisor * q} = ${rem}.`);
    },
    // div-21: jaanch samikaran se bhajya
    (r, d) => {
      const divisor = ri(r, 5, 12 + 3 * d);
      const q = fitProd(ri(r, 12, 40 + 17 * d), divisor, c <= 3 ? 950 : prodCap);
      const rem = ri(r, 1, divisor - 1);
      const a = divisor * q + rem;
      return Q(
        `भाग की जाँच में ${q} × ${divisor} + ${rem} = □ लिखा गया। □ का मान कितना है?`,
        `In checking a division, ${q} × ${divisor} + ${rem} = □ was written. What is the value of □?`,
        a,
        `${q} × ${divisor} = ${q * divisor} होता है। □ का मान ${q * divisor} + ${rem} = ${a} है।`,
        `${q} × ${divisor} = ${q * divisor}. The value of □ is ${q * divisor} + ${rem} = ${a}.`);
    },
    // div-22: sankhya ka ek-bata-hissa
    (r, d) => {
      const b = ri(r, 3, 8 + 2 * d);
      const part = fitProd(ri(r, 14, 48 + 20 * d), b);
      return Q(
        `${part * b} का 1/${b} भाग कितना होगा?`,
        `What will be 1/${b} part of ${part * b}?`,
        part,
        `${part * b} का 1/${b} भाग ${part * b} ÷ ${b} = ${part} होगा।`,
        `1/${b} part of ${part * b} will be ${part * b} ÷ ${b} = ${part}.`);
    },
    // div-23: baar-baar ghataav, kitni baar
    (r, d) => {
      const b = ri(r, 6, 13 + 4 * d);
      const times = fitProd(ri(r, 11, 36 + 15 * d), b);
      return Q(
        `${b * times} में से ${b} को बार-बार घटाकर शून्य तक पहुँचने में कितनी बार घटाना होगा?`,
        `How many times must ${b} be subtracted repeatedly from ${b * times} to reach zero?`,
        times,
        `${b * times} ÷ ${b} = ${times} होता है, इसलिए ${times} बार घटाना होगा।`,
        `${b * times} ÷ ${b} = ${times}, so it must be subtracted ${times} times.`);
    },
    // div-24: sankhya rekha par peeche chhalang ginti
    (r, d) => {
      const step = ri(r, 7, 15 + 4 * d);
      const jumps = fitProd(ri(r, 10, 32 + 14 * d), step);
      return Q(
        `संख्या रेखा पर ${step * jumps} से ${step} के कदमों में पीछे चलते हुए शून्य तक पहुँचने में कितनी छलाँग लगेंगी?`,
        `On a number line, moving back in steps of ${step} from ${step * jumps}, how many jumps will be needed to reach zero?`,
        jumps,
        `छलाँगों की संख्या ${step * jumps} ÷ ${step} = ${jumps} होगी।`,
        `The number of jumps will be ${step * jumps} ÷ ${step} = ${jumps}.`);
    },
    // div-25: ek ka daam nikaal kar zyada ka daam
    (r, d) => {
      const qty = ri(r, 4, 8 + 2 * d);
      const price = fitProd(ri(r, 16, 52 + 24 * d) * moneyK, qty,
        c <= 3 ? 620 : prodCap);
      const more = fitProd(ri(r, 3, 6 + d), price,
        c <= 3 ? 950 : prodCap);
      const ans = price * more;
      return Q(
        `${qty} वस्तुओं का दाम ${price * qty} रुपये है। उसी दर पर ${more} वस्तुओं का दाम कितना होगा?`,
        `${qty} articles cost ${price * qty} rupees. At the same rate, what will be the cost of ${more} articles?`,
        `${ans} रुपये`,
        `एक वस्तु का दाम ${price * qty} ÷ ${qty} = ${price} रुपये है। ${more} वस्तुओं का दाम ${more} × ${price} = ${ans} रुपये होगा।`,
        `One article costs ${price * qty} ÷ ${qty} = ${price} rupees. The cost of ${more} articles will be ${more} × ${price} = ${ans} rupees.`);
    },
    // div-26: hissa milne ke baad kuchh dena
    (r, d) => {
      const kids = ri(r, 4, 9 + 3 * d);
      const each = fitProd(ri(r, 12, 36 + 15 * d), kids);
      const given = ri(r, 3, Math.min(18, each - 4));
      const total = kids * each;
      return Q(
        `${total} कंचे ${kids} बच्चों में बराबर बाँटे गए। हर बच्चे ने अपने हिस्से से ${given} कंचे वापस रख दिए। अब हर बच्चे के पास कितने कंचे हैं?`,
        `${total} marbles were shared equally among ${kids} children. Each child put back ${given} marbles from the share received. How many marbles does each child have now?`,
        each - given,
        `हर बच्चे को ${total} ÷ ${kids} = ${each} कंचे मिले। वापस रखने के बाद हर बच्चे के पास ${each} − ${given} = ${each - given} कंचे हैं।`,
        `Each child received ${total} ÷ ${kids} = ${each} marbles. After putting some back, each child has ${each} − ${given} = ${each - given} marbles.`);
    },
    // div-27: kai din ki kamai se saptah ki kamai
    (r, d) => {
      const days = pick(r, [4, 5, 6, 8, 10]);
      const per = fitProd(ri(r, 60, 150 + 55 * d) * moneyK, days,
        c <= 3 ? Math.min(900, 135 * days) : prodCap);
      const total = per * days;
      return Q(
        `एक काम से ${days} दिनों में ${total} रुपये मिले। उसी दर पर 7 दिनों में कितने रुपये मिलेंगे?`,
        `${total} rupees were earned in ${days} days from a job. At the same rate, how many rupees will be earned in 7 days?`,
        `${per * 7} रुपये`,
        `एक दिन की कमाई ${total} ÷ ${days} = ${per} रुपये है। 7 दिनों की कमाई 7 × ${per} = ${per * 7} रुपये होगी।`,
        `The earning for one day is ${total} ÷ ${days} = ${per} rupees. The earning for 7 days will be 7 × ${per} = ${per * 7} rupees.`);
    },
    // div-28: do hisson ki tulna
    (r, d) => {
      const n1 = ri(r, 4, 8 + 2 * d);
      const share1 = fitProd(ri(r, 18, 55 + 24 * d) * moneyK, n1,
        c <= 3 ? 700 : prodCap);
      const n2 = ri(r, 3, 7 + 2 * d);
      const share2 = fitProd(ri(r, 15, 48 + 20 * d) * moneyK, n2,
        c <= 3 ? 700 : prodCap);
      const big = Math.max(share1, share2);
      const small = Math.min(share1, share2);
      return Q(
        `${share1 * n1} रुपये ${n1} लोगों में और ${share2 * n2} रुपये ${n2} लोगों में बराबर बाँटे गए। बड़े हिस्से और छोटे हिस्से का अंतर कितना है?`,
        `${share1 * n1} rupees were shared equally among ${n1} people and ${share2 * n2} rupees among ${n2} people. What is the difference between the larger share and the smaller share?`,
        `${big - small} रुपये`,
        `हिस्से क्रमशः ${share1 * n1} ÷ ${n1} = ${share1} रुपये और ${share2 * n2} ÷ ${n2} = ${share2} रुपये हैं। अंतर ${big} − ${small} = ${big - small} रुपये है।`,
        `The shares are ${share1 * n1} ÷ ${n1} = ${share1} rupees and ${share2 * n2} ÷ ${n2} = ${share2} rupees respectively. The difference is ${big} − ${small} = ${big - small} rupees.`);
    },
    // div-29: do bhagphalon ki tulna
    (r, d) => {
      const d1 = ri(r, 5, 11 + 3 * d);
      const q1 = fitProd(ri(r, 16, 52 + 22 * d), d1, c <= 3 ? 900 : prodCap);
      const d2 = ri(r, 4, 10 + 3 * d);
      const q2 = fitProd(ri(r, 14, 46 + 19 * d), d2, c <= 3 ? 900 : prodCap);
      const big = Math.max(q1, q2), small = Math.min(q1, q2);
      return Q(
        `भागफलों ${d1 * q1} ÷ ${d1} और ${d2 * q2} ÷ ${d2} में बड़ा भागफल छोटे भागफल से कितना अधिक है?`,
        `By how much is the greater of the quotients ${d1 * q1} ÷ ${d1} and ${d2 * q2} ÷ ${d2} more than the smaller quotient?`,
        big - small,
        `भागफल क्रमशः ${q1} और ${q2} हैं। अधिकता ${big} − ${small} = ${big - small} है।`,
        `The quotients are ${q1} and ${q2} respectively. The greater is more by ${big} − ${small} = ${big - small}.`);
    },
    // div-30: bhaag me gayab ank
    (r, d) => {
      const divisor = ri(r, 6, 11 + 2 * d);
      const q = fitProd(ri(r, 24, 55 + 14 * d), divisor,
        c <= 3 ? 950 : prodCap);
      const a = divisor * q;
      const shown = `□${String(a).slice(1)}`;
      return Q(
        `तीन अंकों की संख्या ${shown} को ${divisor} से भाग देने पर भागफल ${q} मिलता है। □ के स्थान पर कौन-सा अंक है?`,
        `When the three-digit number ${shown} is divided by ${divisor}, the quotient obtained is ${q}. Which digit is in place of □?`,
        digs(a)[0],
        `भाज्य ${q} × ${divisor} = ${a} है, इसलिए □ के स्थान पर अंक ${digs(a)[0]} है।`,
        `The dividend is ${q} × ${divisor} = ${a}, so the digit in place of □ is ${digs(a)[0]}.`);
    },
    // div-31: poora batne ke liye kitna jodein
    (r, d) => {
      const divisor = ri(r, 6, 13 + 3 * d);
      const q = fitProd(ri(r, 13, 42 + 18 * d), divisor, c <= 3 ? 900 : prodCap);
      const rem = ri(r, 1, divisor - 1);
      const a = divisor * q + rem;
      const ans = divisor - rem;
      return Q(
        `संख्या ${a} में सबसे छोटी कौन-सी संख्या जोड़ी जाए कि वह ${divisor} से पूरी बँट जाए?`,
        `What is the smallest number that should be added to ${a} so that it becomes exactly divisible by ${divisor}?`,
        ans,
        `${a} को ${divisor} से भाग देने पर शेष ${rem} बचता है। जोड़नी होगी ${divisor} − ${rem} = ${ans} संख्या।`,
        `Dividing ${a} by ${divisor} leaves remainder ${rem}. The number to add is ${divisor} − ${rem} = ${ans}.`);
    },
    // div-32: poora batne ke liye kitna ghataein
    (r, d) => {
      const divisor = ri(r, 6, 13 + 3 * d);
      const q = fitProd(ri(r, 13, 42 + 18 * d), divisor, c <= 3 ? 930 : prodCap);
      const rem = ri(r, 1, divisor - 1);
      const a = divisor * q + rem;
      return Q(
        `${a} में से सबसे छोटी कौन-सी संख्या घटाई जाए कि बची संख्या ${divisor} से पूरी बँट जाए?`,
        `What is the smallest number that should be subtracted from ${a} so that the remaining number becomes exactly divisible by ${divisor}?`,
        rem,
        `${a} को ${divisor} से भाग देने पर शेष ${rem} बचता है, इसलिए ${rem} घटाना होगा।`,
        `Dividing ${a} by ${divisor} leaves remainder ${rem}, so ${rem} must be subtracted.`);
    },
    // div-33: antim samooh poora karne kitne aur
    (r, d) => {
      const per = ri(r, 6, 13 + 3 * d);
      const full = fitProd(ri(r, 8, 26 + 11 * d), per, c <= 3 ? 900 : prodCap);
      const rem = ri(r, 1, per - 1);
      const total = per * full + rem;
      const ans = per - rem;
      return Q(
        `${total} विद्यार्थियों को ${per} विद्यार्थियों के समूहों में रखा गया। अंतिम अधूरे समूह को पूरा करने के लिए कितने विद्यार्थी और चाहिए?`,
        `${total} students were placed in groups of ${per} students. How many more students are needed to complete the last incomplete group?`,
        ans,
        `अंतिम समूह में ${rem} विद्यार्थी हैं। उसे पूरा करने के लिए ${per} − ${rem} = ${ans} विद्यार्थी और चाहिए।`,
        `The last group has ${rem} students. To complete it, ${per} − ${rem} = ${ans} more students are needed.`);
    },
    // div-34: seemi se meter-seemi joda
    (r, d) => {
      const metres = ri(r, 2, c <= 3 ? 8 : 5 + 2 * d);
      const cm = ri(r, 12, 88);
      const total = metres * 100 + cm;
      return Q(
        `${total} सेमी को मीटर और सेमी में बदलने पर कितने मीटर और कितने सेमी मिलेंगे?`,
        `When ${total} cm is changed into metres and cm, how many metres and how many cm will be obtained?`,
        `${metres} मीटर, ${cm} सेमी`,
        `${metres} मीटर में ${metres * 100} सेमी होते हैं। शेष ${total} − ${metres * 100} = ${cm} सेमी बचता है।`,
        `${metres} metres make ${metres * 100} cm. The part left is ${total} − ${metres * 100} = ${cm} cm.`);
    },
    // div-35: minute se ghante-minute joda
    (r, d) => {
      const hours = ri(r, 2, 5 + d);
      const minutes = ri(r, 8, 52);
      const total = hours * 60 + minutes;
      return Q(
        `${total} मिनट का समय कितने घंटे और कितने मिनट के बराबर है?`,
        `A time of ${total} minutes is equal to how many hours and how many minutes?`,
        `${hours} घंटे, ${minutes} मिनट`,
        `${hours} घंटे में ${hours * 60} मिनट होते हैं। शेष ${total} − ${hours * 60} = ${minutes} मिनट बचता है।`,
        `${hours} hours make ${hours * 60} minutes. The part left is ${total} − ${hours * 60} = ${minutes} minutes.`);
    },
    // div-36: note kitne aur kitne bache (joda)
    (r, d) => {
      const note = c <= 3 ? 100 : c <= 5 ? 200 : 500;
      const count = ri(r, 3, c <= 3 ? 3 + d : 6 + 2 * d);
      const rem = ri(r, 15, note - 15);
      const total = note * count + rem;
      return Q(
        `${total} रुपये में ${note} रुपये के कितने पूरे नोट बनेंगे और कितने रुपये बचेंगे?`,
        `In ${total} rupees, how many complete notes of ${note} rupees will be made and how many rupees will be left?`,
        `${count} नोट, ${rem} रुपये`,
        `${note} × ${count} = ${note * count} रुपये नोटों में आएँगे। शेष ${total} − ${note * count} = ${rem} रुपये बचेंगे।`,
        `${note} × ${count} = ${note * count} rupees will come in notes. The amount left will be ${total} − ${note * count} = ${rem} rupees.`);
    },
    // div-37: kitab khatm hone me din (shesh par ek din aur)
    (r, d) => {
      const per = ri(r, 9, 20 + 6 * d);
      const full = fitProd(ri(r, 8, 24 + 10 * d), per, c <= 3 ? 900 : prodCap);
      const rem = ri(r, 1, per - 1);
      const total = per * full + rem;
      return Q(
        `${total} पन्नों की किताब रोज़ ${per} पन्ने पढ़कर कितने दिनों में खत्म होगी?`,
        `In how many days will a book of ${total} pages be finished by reading ${per} pages every day?`,
        `${full + 1} दिन`,
        `${full} दिनों में ${per} × ${full} = ${per * full} पन्ने पढ़े जाएँगे और ${rem} पन्ने बचेंगे, इसलिए एक दिन और लगेगा। कुल ${full + 1} दिन लगेंगे।`,
        `In ${full} days, ${per} × ${full} = ${per * full} pages will be read and ${rem} pages will be left, so one more day is needed. It will take ${full + 1} days in all.`);
    },
    // div-38: 1 se aur usi sankhya se bhaag ka yog
    (r, d) => {
      const a = ri(r, 24, 90 + 55 * d) * (c <= 3 ? 1 : c <= 5 ? 6 : 30);
      return Q(
        `${a} ÷ 1 और ${a} ÷ ${a} के भागफलों का योग कितना है?`,
        `What is the sum of the quotients of ${a} ÷ 1 and ${a} ÷ ${a}?`,
        a + 1,
        `${a} ÷ 1 = ${a} और ${a} ÷ ${a} = 1 होता है। योग ${a} + 1 = ${a + 1} है।`,
        `${a} ÷ 1 = ${a} and ${a} ÷ ${a} = 1. The sum is ${a} + 1 = ${a + 1}.`);
    },
    // div-39: bhagphal me ankon ki ginti
    (r, d) => {
      const divisor = ri(r, 6, 13 + 4 * d);
      const q = c <= 3 ? ri(r, 24, 85) : ri(r, 120, 420 + 160 * d);
      const fittedQ = fitProd(q, divisor, c <= 3 ? 950 : prodCap);
      const a = divisor * fittedQ;
      return Q(
        `${a} ÷ ${divisor} के भागफल में कितने अंक होंगे?`,
        `How many digits will there be in the quotient of ${a} ÷ ${divisor}?`,
        String(fittedQ).length,
        `भागफल ${a} ÷ ${divisor} = ${fittedQ} है, जिसमें ${String(fittedQ).length} अंक हैं।`,
        `The quotient is ${a} ÷ ${divisor} = ${fittedQ}, which has ${String(fittedQ).length} digits.`);
    },
    // div-40: bhagphal kin dahaiyon ke beech (joda)
    (r, d) => {
      const divisor = ri(r, 5, 11 + 3 * d);
      let q = fitProd(ri(r, 23, 58 + 22 * d), divisor, c <= 3 ? 920 : prodCap);
      if (q % 10 === 0) q += 3;
      const a = divisor * q;
      const low = Math.floor(q / 10) * 10;
      return Q(
        `${a} ÷ ${divisor} का भागफल किन दो क्रमागत दहाइयों के बीच आता है?`,
        `Between which two consecutive tens does the quotient of ${a} ÷ ${divisor} lie?`,
        `${low}, ${low + 10}`,
        `भागफल ${a} ÷ ${divisor} = ${q} है, जो ${low} और ${low + 10} के बीच आता है।`,
        `The quotient is ${a} ÷ ${divisor} = ${q}, which lies between ${low} and ${low + 10}.`);
    },
    // div-41: per-vastu daam ka antar (do packet)
    (r, d) => {
      const q1 = ri(r, 4, 8 + 2 * d);
      const p1 = fitProd(ri(r, 22, 60 + 26 * d) * moneyK, q1,
        c <= 3 ? 650 : prodCap);
      const q2 = ri(r, 3, 7 + 2 * d);
      const p2 = fitProd(ri(r, 18, 52 + 22 * d) * moneyK, q2,
        c <= 3 ? 650 : prodCap);
      const big = Math.max(p1, p2), small = Math.min(p1, p2);
      return Q(
        `एक पैकेट में ${q1} वस्तुएँ ${p1 * q1} रुपये में और दूसरे पैकेट में ${q2} वस्तुएँ ${p2 * q2} रुपये में मिलती हैं। दोनों पैकेटों में एक वस्तु के दाम का अंतर कितना है?`,
        `In one packet, ${q1} articles are available for ${p1 * q1} rupees and in another packet, ${q2} articles are available for ${p2 * q2} rupees. What is the difference in the price of one article in the two packets?`,
        `${big - small} रुपये`,
        `एक वस्तु के दाम क्रमशः ${p1 * q1} ÷ ${q1} = ${p1} रुपये और ${p2 * q2} ÷ ${q2} = ${p2} रुपये हैं। अंतर ${big} − ${small} = ${big - small} रुपये है।`,
        `The prices of one article are ${p1 * q1} ÷ ${q1} = ${p1} rupees and ${p2 * q2} ÷ ${q2} = ${p2} rupees respectively. The difference is ${big} − ${small} = ${big - small} rupees.`);
    },
    // div-42: do-ank bhajak se bhaag
    (r, d) => {
      const divisor = ri(r, 12, 24 + 9 * d);
      const q = fitProd(ri(r, 9, 22 + 9 * d), divisor, c <= 3 ? 960 : prodCap);
      return Q(
        `${divisor * q} को ${divisor} से भाग देने पर भागफल कितना मिलेगा?`,
        `What quotient will be obtained when ${divisor * q} is divided by ${divisor}?`,
        q,
        `${divisor} × ${q} = ${divisor * q} होता है, इसलिए भागफल ${q} मिलेगा।`,
        `${divisor} × ${q} = ${divisor * q}, so the quotient obtained will be ${q}.`);
    },
    // div-43: rupaye baantna, rupaye-paise joda
    (r, d) => {
      const paise = pick(r, [25, 50, 75]);
      const people = paise === 50 ? pick(r, [4, 6, 8, 10])
        : pick(r, [4, 8]);
      const rupees = ri(r, 5, 12 + 5 * d);
      const eachPaise = rupees * 100 + paise;
      const totalRupees = eachPaise * people / 100;
      return Q(
        `${totalRupees} रुपये ${people} लोगों में बराबर बाँटे गए। हर व्यक्ति को कितने रुपये और कितने पैसे मिले?`,
        `${totalRupees} rupees were shared equally among ${people} people. How many rupees and how many paise did each person get?`,
        `${rupees} रुपये, ${paise} पैसे`,
        `हर व्यक्ति को ${totalRupees} ÷ ${people} रुपये मिले, जो ${rupees} रुपये और ${paise} पैसे के बराबर है।`,
        `Each person got ${totalRupees} ÷ ${people} rupees, which is equal to ${rupees} rupees and ${paise} paise.`);
    },
    // div-44: bhagphal shesh se kitna adhik
    (r, d) => {
      const divisor = ri(r, 6, 13 + 3 * d);
      const q = fitProd(ri(r, 18, 48 + 20 * d), divisor, c <= 3 ? 940 : prodCap);
      const rem = ri(r, 1, Math.min(divisor - 1, q - 2));
      const a = divisor * q + rem;
      return Q(
        `${a} को ${divisor} से भाग देने पर भागफल शेषफल से कितना अधिक होगा?`,
        `When ${a} is divided by ${divisor}, by how much will the quotient be more than the remainder?`,
        q - rem,
        `भागफल ${q} और शेषफल ${rem} है। भागफल शेषफल से ${q} − ${rem} = ${q - rem} अधिक है।`,
        `The quotient is ${q} and the remainder is ${rem}. The quotient is more than the remainder by ${q} − ${rem} = ${q - rem}.`);
    },
  ];

  // ---------------- muldiv: mila-jula BODMAS ----------------
  const muldiv: TestTemplate[] = [
    // muldiv-01: jod aur guna, guna pehle
    (r, d) => {
      const b = ri(r, 6, 13 + 4 * d);
      const e = fitProd(ri(r, 9, 26 + 11 * d), b, c <= 3 ? 720 : prodCap);
      const a = ri(r, 25, 80 + 35 * d) * (c <= 3 ? 1 : 4);
      return Q(
        `${a} + ${e} × ${b} का मान कितना है?`,
        `What is the value of ${a} + ${e} × ${b}?`,
        a + e * b,
        `पहले गुणा होता है: ${e} × ${b} = ${e * b}। फिर ${a} + ${e * b} = ${a + e * b} मिलता है।`,
        `Multiplication is done first: ${e} × ${b} = ${e * b}. Then ${a} + ${e * b} = ${a + e * b}.`);
    },
    // muldiv-02: guna aur ghataav
    (r, d) => {
      const b = ri(r, 7, 14 + 4 * d);
      const a = fitProd(ri(r, 13, 40 + 16 * d), b, c <= 3 ? 930 : prodCap);
      const e = ri(r, 18, Math.min(70 + 30 * d, a * b - 25));
      const ans = a * b - e;
      return Q(
        `${a} × ${b} − ${e} का मान कितना होगा?`,
        `What will be the value of ${a} × ${b} − ${e}?`,
        ans,
        `पहले ${a} × ${b} = ${a * b} होता है। फिर ${a * b} − ${e} = ${ans} मिलता है।`,
        `First, ${a} × ${b} = ${a * b}. Then ${a * b} − ${e} = ${ans}.`);
    },
    // muldiv-03: bhaag aur jod
    (r, d) => {
      const b = ri(r, 5, 11 + 3 * d);
      const q = fitProd(ri(r, 14, 46 + 20 * d), b, c <= 3 ? 880 : prodCap);
      const e = ri(r, 20, 80 + 35 * d);
      return Q(
        `${b * q} ÷ ${b} + ${e} का मान कितना है?`,
        `What is the value of ${b * q} ÷ ${b} + ${e}?`,
        q + e,
        `पहले भाग होता है: ${b * q} ÷ ${b} = ${q}। फिर ${q} + ${e} = ${q + e} मिलता है।`,
        `Division is done first: ${b * q} ÷ ${b} = ${q}. Then ${q} + ${e} = ${q + e}.`);
    },
    // muldiv-04: ghataav aur bhaag
    (r, d) => {
      const e = ri(r, 5, 11 + 3 * d);
      const q = fitProd(ri(r, 12, 40 + 17 * d), e, c <= 3 ? 700 : prodCap);
      const rest = ri(r, 30, 110 + 45 * d) * (c <= 3 ? 1 : 3);
      const a = rest + q;
      return Q(
        `${a} − ${e * q} ÷ ${e} का मान कितना होगा?`,
        `What will be the value of ${a} − ${e * q} ÷ ${e}?`,
        rest,
        `पहले ${e * q} ÷ ${e} = ${q} होता है। फिर ${a} − ${q} = ${rest} मिलता है।`,
        `First, ${e * q} ÷ ${e} = ${q}. Then ${a} − ${q} = ${rest}.`);
    },
    // muldiv-05: koshthak yog guna
    (r, d) => {
      const a = ri(r, 14, 42 + 18 * d);
      const b = ri(r, 11, 36 + 15 * d);
      const e = fitProd(ri(r, 4, 9 + 3 * d), a + b, c <= 3 ? 950 : prodCap);
      return Q(
        `कोष्ठक वाले व्यंजक (${a} + ${b}) × ${e} का मान कितना है?`,
        `What is the value of the bracket expression (${a} + ${b}) × ${e}?`,
        (a + b) * e,
        `कोष्ठक का मान ${a} + ${b} = ${a + b} है। फिर ${a + b} × ${e} = ${(a + b) * e} मिलता है।`,
        `The value inside the bracket is ${a} + ${b} = ${a + b}. Then ${a + b} × ${e} = ${(a + b) * e}.`);
    },
    // muldiv-06: guna koshthak antar
    (r, d) => {
      const e = ri(r, 8, 24 + 10 * d);
      const diff = ri(r, 9, 30 + 13 * d);
      const b = e + diff;
      const a = fitProd(ri(r, 7, 20 + 9 * d), diff, c <= 3 ? 950 : prodCap);
      return Q(
        `${a} × (${b} − ${e}) का गुणनफल कितना होगा?`,
        `What will be the product of ${a} × (${b} − ${e})?`,
        a * diff,
        `कोष्ठक का मान ${b} − ${e} = ${diff} है। गुणनफल ${a} × ${diff} = ${a * diff} होगा।`,
        `The value inside the bracket is ${b} − ${e} = ${diff}. The product will be ${a} × ${diff} = ${a * diff}.`);
    },
    // muldiv-07: koshthak antar bhaag
    (r, d) => {
      const e = ri(r, 5, 12 + 3 * d);
      const q = fitProd(ri(r, 13, 44 + 19 * d), e, c <= 3 ? 720 : prodCap);
      const b = ri(r, 25, 80 + 35 * d);
      const a = b + e * q;
      return Q(
        `(${a} − ${b}) ÷ ${e} का भागफल कितना है?`,
        `What is the quotient of (${a} − ${b}) ÷ ${e}?`,
        q,
        `कोष्ठक का मान ${a} − ${b} = ${e * q} है। भागफल ${e * q} ÷ ${e} = ${q} है।`,
        `The value inside the bracket is ${a} − ${b} = ${e * q}. The quotient is ${e * q} ÷ ${e} = ${q}.`);
    },
    // muldiv-08: bhaag koshthak yog se
    (r, d) => {
      const b = ri(r, 6, 16 + 6 * d);
      const e = ri(r, 5, 14 + 5 * d);
      const denom = b + e;
      const q = fitProd(ri(r, 11, 36 + 15 * d), denom, c <= 3 ? 950 : prodCap);
      const a = denom * q;
      return Q(
        `${a} ÷ (${b} + ${e}) का मान कितना होगा?`,
        `What will be the value of ${a} ÷ (${b} + ${e})?`,
        q,
        `कोष्ठक का मान ${b} + ${e} = ${denom} है। फिर ${a} ÷ ${denom} = ${q} मिलता है।`,
        `The value inside the bracket is ${b} + ${e} = ${denom}. Then ${a} ÷ ${denom} = ${q}.`);
    },
    // muldiv-09: do gunanphal ka yog
    (r, d) => {
      const b = ri(r, 6, 12 + 3 * d);
      const a = fitProd(ri(r, 11, 34 + 14 * d), b, c <= 3 ? 460 : prodCap / 2);
      const f = ri(r, 5, 11 + 3 * d);
      const e = fitProd(ri(r, 10, 30 + 13 * d), f, c <= 3 ? 460 : prodCap / 2);
      const ans = a * b + e * f;
      return Q(
        `दो गुणनफलों ${a} × ${b} और ${e} × ${f} का योग कितना है?`,
        `What is the sum of the two products ${a} × ${b} and ${e} × ${f}?`,
        ans,
        `${a} × ${b} = ${a * b} और ${e} × ${f} = ${e * f} है। योग ${a * b} + ${e * f} = ${ans} है।`,
        `${a} × ${b} = ${a * b} and ${e} × ${f} = ${e * f}. The sum is ${a * b} + ${e * f} = ${ans}.`);
    },
    // muldiv-10: do gunanphal ka antar
    (r, d) => {
      const b = ri(r, 7, 13 + 4 * d);
      const a = fitProd(ri(r, 16, 46 + 18 * d), b, c <= 3 ? 900 : prodCap);
      const f = ri(r, 5, 10 + 3 * d);
      let e = fitProd(ri(r, 9, 28 + 12 * d), f, c <= 3 ? 430 : prodCap / 2);
      if (e * f >= a * b) e = Math.max(2, Math.floor((a * b - 20) / f));
      const ans = a * b - e * f;
      return Q(
        `${a} × ${b} − ${e} × ${f} का मान कितना होगा?`,
        `What will be the value of ${a} × ${b} − ${e} × ${f}?`,
        ans,
        `${a} × ${b} = ${a * b} और ${e} × ${f} = ${e * f} है। अंतर ${a * b} − ${e * f} = ${ans} है।`,
        `${a} × ${b} = ${a * b} and ${e} × ${f} = ${e * f}. The difference is ${a * b} − ${e * f} = ${ans}.`);
    },
    // muldiv-11: do bhagphal ka yog
    (r, d) => {
      const b = ri(r, 5, 11 + 3 * d);
      const q1 = fitProd(ri(r, 16, 52 + 22 * d), b, c <= 3 ? 700 : prodCap);
      const f = ri(r, 4, 10 + 3 * d);
      const q2 = fitProd(ri(r, 13, 44 + 19 * d), f, c <= 3 ? 700 : prodCap);
      return Q(
        `${b * q1} ÷ ${b} + ${f * q2} ÷ ${f} का मान कितना है?`,
        `What is the value of ${b * q1} ÷ ${b} + ${f * q2} ÷ ${f}?`,
        q1 + q2,
        `भागफल क्रमशः ${q1} और ${q2} हैं। योग ${q1} + ${q2} = ${q1 + q2} है।`,
        `The quotients are ${q1} and ${q2} respectively. The sum is ${q1} + ${q2} = ${q1 + q2}.`);
    },
    // muldiv-12: guna phir bhaag
    (r, d) => {
      const e = ri(r, 4, 9 + 3 * d);
      const k = fitProd(ri(r, 7, 20 + 8 * d), e, c <= 3 ? 900 : prodCap);
      const a = e * k;
      const b = fitProd(ri(r, 6, 15 + 6 * d), k, c <= 3 ? 950 : prodCap);
      return Q(
        `${a} × ${b} ÷ ${e} का मान कितना होगा?`,
        `What will be the value of ${a} × ${b} ÷ ${e}?`,
        k * b,
        `${a} को ${e} से भाग देने पर ${k} मिलता है। फिर ${k} × ${b} = ${k * b} मिलता है।`,
        `Dividing ${a} by ${e} gives ${k}. Then ${k} × ${b} = ${k * b}.`);
    },
    // muldiv-13: bhaag phir guna
    (r, d) => {
      const b = ri(r, 5, 12 + 3 * d);
      const q = fitProd(ri(r, 13, 42 + 18 * d), b, c <= 3 ? 760 : prodCap);
      const e = fitProd(ri(r, 4, 9 + 3 * d), q, c <= 3 ? 950 : prodCap);
      return Q(
        `${b * q} ÷ ${b} × ${e} का गुणनफल कितना है?`,
        `What is the product in ${b * q} ÷ ${b} × ${e}?`,
        q * e,
        `पहले ${b * q} ÷ ${b} = ${q} होता है। फिर ${q} × ${e} = ${q * e} मिलता है।`,
        `First, ${b * q} ÷ ${b} = ${q}. Then ${q} × ${e} = ${q * e}.`);
    },
    // muldiv-14: ghataav-jod-guna mila vyajank
    (r, d) => {
      const f = ri(r, 6, 12 + 3 * d);
      const e = fitProd(ri(r, 10, 32 + 14 * d), f, c <= 3 ? 600 : prodCap);
      const b = ri(r, 25, 90 + 40 * d);
      const rest = ri(r, 40, 120 + 50 * d) * (c <= 3 ? 1 : 3);
      const a = b + rest;
      const ans = rest + e * f;
      return Q(
        `${a} − ${b} + ${e} × ${f} का मान कितना है?`,
        `What is the value of ${a} − ${b} + ${e} × ${f}?`,
        ans,
        `पहले गुणा: ${e} × ${f} = ${e * f}। फिर ${a} − ${b} + ${e * f} = ${rest} + ${e * f} = ${ans} मिलता है।`,
        `Multiplication first: ${e} × ${f} = ${e * f}. Then ${a} − ${b} + ${e * f} = ${rest} + ${e * f} = ${ans}.`);
    },
    // muldiv-15: koshthak-guna-ghataav teen charan
    (r, d) => {
      const a = ri(r, 12, 36 + 15 * d);
      const b = ri(r, 10, 32 + 13 * d);
      const e = fitProd(ri(r, 4, 8 + 3 * d), a + b, c <= 3 ? 920 : prodCap);
      const f = ri(r, 20, Math.min(80 + 35 * d, (a + b) * e - 25));
      const ans = (a + b) * e - f;
      return Q(
        `((${a} + ${b}) × ${e}) − ${f} का मान कितना होगा?`,
        `What will be the value of ((${a} + ${b}) × ${e}) − ${f}?`,
        ans,
        `कोष्ठक का मान ${a} + ${b} = ${a + b} है। फिर ${a + b} × ${e} = ${(a + b) * e} और अंत में ${(a + b) * e} − ${f} = ${ans} मिलता है।`,
        `The value inside the bracket is ${a} + ${b} = ${a + b}. Then ${a + b} × ${e} = ${(a + b) * e} and finally ${(a + b) * e} − ${f} = ${ans}.`);
    },
    // muldiv-16: gayab gunank jod-guna me
    (r, d) => {
      const b = ri(r, 6, 13 + 4 * d);
      const x = fitProd(ri(r, 9, 28 + 12 * d), b, c <= 3 ? 700 : prodCap);
      const a = ri(r, 25, 85 + 35 * d);
      const total = a + x * b;
      return Q(
        `${a} + □ × ${b} = ${total} में □ का मान कितना है?`,
        `In ${a} + □ × ${b} = ${total}, what is the value of □?`,
        x,
        `गुणा वाला भाग ${total} − ${a} = ${x * b} है। □ का मान ${x * b} ÷ ${b} = ${x} है।`,
        `The multiplication part is ${total} − ${a} = ${x * b}. The value of □ is ${x * b} ÷ ${b} = ${x}.`);
    },
    // muldiv-17: gayab pad koshthak-guna me
    (r, d) => {
      const b = ri(r, 4, 9 + 3 * d);
      const sum = fitProd(ri(r, 25, 60 + 25 * d), b, c <= 3 ? 950 : prodCap);
      const a = ri(r, 9, Math.min(28 + 12 * d, sum - 12));
      const x = sum - a;
      const total = sum * b;
      return Q(
        `(□ + ${a}) × ${b} = ${total} में □ के स्थान पर कौन-सी संख्या आएगी?`,
        `In (□ + ${a}) × ${b} = ${total}, which number will come in place of □?`,
        x,
        `कोष्ठक का मान ${total} ÷ ${b} = ${x + a} है। □ का मान ${x + a} − ${a} = ${x} है।`,
        `The value inside the bracket is ${total} ÷ ${b} = ${x + a}. The value of □ is ${x + a} − ${a} = ${x}.`);
    },
    // muldiv-18: gayab ghataya pad guna me
    (r, d) => {
      const b = ri(r, 7, 14 + 4 * d);
      const a = fitProd(ri(r, 15, 44 + 18 * d), b, c <= 3 ? 930 : prodCap);
      const x = ri(r, 25, Math.min(95 + 40 * d, a * b - 30));
      const total = a * b - x;
      return Q(
        `${a} × ${b} − □ = ${total} में □ का मान कितना होगा?`,
        `In ${a} × ${b} − □ = ${total}, what will be the value of □?`,
        x,
        `${a} × ${b} = ${a * b} होता है। □ का मान ${a * b} − ${total} = ${x} होगा।`,
        `${a} × ${b} = ${a * b}. The value of □ will be ${a * b} − ${total} = ${x}.`);
    },
    // muldiv-19: BODMAS galti, sahi maan
    (r, d) => {
      const b = ri(r, 5, 10 + 3 * d);
      const sum = fitProd(ri(r, 30, 70 + 25 * d), b, c <= 3 ? 950 : prodCap);
      const a = ri(r, 12, sum - 15);
      const e = sum - a;
      const wrong = sum * b;
      const ans = a + e * b;
      return Q(
        `${a} + ${e} × ${b} का मान एक विद्यार्थी ने ${wrong} लिखा। सही मान कितना है?`,
        `A student wrote the value of ${a} + ${e} × ${b} as ${wrong}. What is the correct value?`,
        ans,
        `गुणा पहले होता है: ${e} × ${b} = ${e * b}। सही मान ${a} + ${e * b} = ${ans} है।`,
        `Multiplication is done first: ${e} × ${b} = ${e * b}. The correct value is ${a} + ${e * b} = ${ans}.`);
    },
    // muldiv-20: koshthak bhoolne ki galti, sahi maan
    (r, d) => {
      const a = ri(r, 13, 35 + 14 * d);
      const b = ri(r, 11, 34 + 14 * d);
      const e = fitProd(ri(r, 4, 8 + 3 * d), a + b, c <= 3 ? 850 : prodCap);
      const wrong = a + b * e;
      const ans = (a + b) * e;
      return Q(
        `(${a} + ${b}) × ${e} का उत्तर एक विद्यार्थी ने ${wrong} लिखा। सही उत्तर कितना है?`,
        `A student wrote the answer of (${a} + ${b}) × ${e} as ${wrong}. What is the correct answer?`,
        ans,
        `कोष्ठक पहले हल होता है: ${a} + ${b} = ${a + b}। सही उत्तर ${a + b} × ${e} = ${ans} है।`,
        `The bracket is solved first: ${a} + ${b} = ${a + b}. The correct answer is ${a + b} × ${e} = ${ans}.`);
    },
    // muldiv-21: bhaag-jod aur bhaag-guna ki tulna
    (r, d) => {
      const b = ri(r, 5, 11 + 3 * d);
      const q = fitProd(ri(r, 15, 48 + 20 * d), b, c <= 3 ? 760 : prodCap);
      const e = fitProd(ri(r, 4, 8 + 3 * d), q, c <= 3 ? 920 : prodCap);
      const v1 = q + e;
      const v2 = q * e;
      return Q(
        `मानों ${b * q} ÷ ${b} + ${e} और ${b * q} ÷ ${b} × ${e} में बड़ा मान छोटे मान से कितना अधिक है?`,
        `By how much is the greater of the values ${b * q} ÷ ${b} + ${e} and ${b * q} ÷ ${b} × ${e} more than the smaller value?`,
        v2 - v1,
        `पहला मान ${q} + ${e} = ${v1} और दूसरा मान ${q} × ${e} = ${v2} है। अधिकता ${v2} − ${v1} = ${v2 - v1} है।`,
        `The first value is ${q} + ${e} = ${v1} and the second value is ${q} × ${e} = ${v2}. The greater is more by ${v2} − ${v1} = ${v2 - v1}.`);
    },
    // muldiv-22: vyajank ka andaza
    (r, d) => {
      let a = ri(r, 24, 50 + 10 * d);
      let b = ri(r, 13, 26 + 6 * d);
      if (a % 10 === 5) a += 2;
      if (b % 10 === 5) b += 2;
      b = fitProd(b, roundTo(a, 10), c <= 3 ? 760 : prodCap);
      while (roundTo(a, 10) * roundTo(b, 10) > (c <= 3 ? 760 : prodCap)
        && b > 6) b -= 1;
      while (roundTo(a, 10) * roundTo(b, 10) > (c <= 3 ? 760 : prodCap)
        && a > 24) a -= 5;
      const e = ri(r, 20, 70 + 30 * d);
      const ans = roundTo(a, 10) * roundTo(b, 10) + e;
      return Q(
        `${a} × ${b} + ${e} में दोनों गुणकों को निकटतम दहाई तक गोल करके मान का अंदाज़ा कितना आएगा?`,
        `What is the estimated value of ${a} × ${b} + ${e} when both factors are rounded off to the nearest ten?`,
        ans,
        `गोल गुणक ${roundTo(a, 10)} और ${roundTo(b, 10)} हैं। अंदाज़ा मान ${roundTo(a, 10)} × ${roundTo(b, 10)} + ${e} = ${ans} आएगा।`,
        `The rounded factors are ${roundTo(a, 10)} and ${roundTo(b, 10)}. The estimated value will be ${roundTo(a, 10)} × ${roundTo(b, 10)} + ${e} = ${ans}.`);
    },
    // muldiv-23: vyajank ka ikai ank
    (r, d) => {
      const b = ri(r, 13, 26 + 7 * d);
      const a = fitProd(ri(r, 17, 44 + 16 * d), b, c <= 3 ? 800 : prodCap);
      const e = ri(r, 15, 60 + 25 * d);
      const value = a * b + e;
      return Q(
        `${a} × ${b} + ${e} के मान का इकाई अंक कितना होगा?`,
        `What will be the ones digit of the value of ${a} × ${b} + ${e}?`,
        value % 10,
        `मान ${a} × ${b} + ${e} = ${a * b} + ${e} = ${value} है, इसलिए इकाई अंक ${value % 10} होगा।`,
        `The value is ${a} × ${b} + ${e} = ${a * b} + ${e} = ${value}, so the ones digit will be ${value % 10}.`);
    },
    // muldiv-24: ticket aur nashta kul kharch
    (r, d) => {
      const price = ri(r, 30, 80 + 32 * d) * moneyK;
      const qty = fitProd(ri(r, 3, 6 + d), price, c <= 3 ? 700 : prodCap);
      const snack = ri(r, 25, 90 + 38 * d) * moneyK;
      const ans = price * qty + snack;
      return Q(
        `${qty} टिकटों में से हर टिकट का दाम ${price} रुपये है। नाश्ते पर ${snack} रुपये खर्च हुए। कुल कितने रुपये खर्च हुए?`,
        `Each of the ${qty} tickets costs ${price} rupees. ${snack} rupees were spent on snacks. How many rupees were spent in all?`,
        `${ans} रुपये`,
        `टिकटों का दाम ${qty} × ${price} = ${price * qty} रुपये है। कुल खर्च ${price * qty} + ${snack} = ${ans} रुपये है।`,
        `The tickets cost ${qty} × ${price} = ${price * qty} rupees. The total spent is ${price * qty} + ${snack} = ${ans} rupees.`);
    },
    // muldiv-25: hissa milkar kharch ke baad bacha
    (r, d) => {
      const people = ri(r, 4, 8 + 2 * d);
      const eachBase = fitProd(ri(r, 35, 110 + 45 * d), people,
        c <= 3 ? 880 : prodCap);
      const each = eachBase * moneyK;
      const spent = ri(r, 15,
        Math.min(60 + 25 * d, eachBase - 10)) * moneyK;
      const total = each * people;
      const ans = each - spent;
      return Q(
        `${total} रुपये ${people} दोस्तों में बराबर बाँटे गए। हर दोस्त ने अपने हिस्से से ${spent} रुपये खर्च किए। अब हर दोस्त के पास कितने रुपये हैं?`,
        `${total} rupees were shared equally among ${people} friends. Each friend spent ${spent} rupees from the share received. How many rupees does each friend have now?`,
        `${ans} रुपये`,
        `हर दोस्त को ${total} ÷ ${people} = ${each} रुपये मिले। खर्च के बाद हर दोस्त के पास ${each} − ${spent} = ${ans} रुपये हैं।`,
        `Each friend received ${total} ÷ ${people} = ${each} rupees. After spending, each friend has ${each} − ${spent} = ${ans} rupees.`);
    },
    // muldiv-26: samooh aur khuli vastu kul
    (r, d) => {
      const per = ri(r, 7, 16 + 5 * d);
      const groups = fitProd(ri(r, 8, 24 + 10 * d), per, c <= 3 ? 820 : prodCap);
      const extra = ri(r, 4, 18 + 7 * d);
      const ans = groups * per + extra;
      return Q(
        `${groups} समूहों में से हर समूह में ${per} गेंदें हैं और ${extra} गेंदें अलग रखी हैं। कुल गेंदें कितनी हैं?`,
        `Each of the ${groups} groups has ${per} balls and ${extra} balls are kept separately. How many balls are there in all?`,
        ans,
        `समूहों में ${groups} × ${per} = ${groups * per} गेंदें हैं। कुल गेंदें ${groups * per} + ${extra} = ${ans} हैं।`,
        `The groups have ${groups} × ${per} = ${groups * per} balls. The total balls are ${groups * per} + ${extra} = ${ans}.`);
    },
    // muldiv-27: kul me se samooh nikaal kar bacha
    (r, d) => {
      const per = ri(r, 6, 15 + 5 * d);
      const groups = fitProd(ri(r, 7, 22 + 9 * d), per, c <= 3 ? 740 : prodCap);
      const left = ri(r, 20, 75 + 30 * d);
      const total = groups * per + left;
      return Q(
        `${total} पेंसिलों में से ${groups} समूह बनाए गए और हर समूह में ${per} पेंसिलें रखी गईं। कितनी पेंसिलें बच गईं?`,
        `From ${total} pencils, ${groups} groups were made and ${per} pencils were kept in each group. How many pencils were left?`,
        left,
        `समूहों में ${groups} × ${per} = ${groups * per} पेंसिलें गईं। बची पेंसिलें ${total} − ${groups * per} = ${left} हैं।`,
        `${groups} × ${per} = ${groups * per} pencils went into the groups. The pencils left are ${total} − ${groups * per} = ${left}.`);
    },
    // muldiv-28: alag rakh kar baantna
    (r, d) => {
      const groups = ri(r, 4, 9 + 3 * d);
      const each = fitProd(ri(r, 14, 48 + 20 * d), groups, c <= 3 ? 720 : prodCap);
      const reserved = ri(r, 20, 75 + 30 * d);
      const total = groups * each + reserved;
      return Q(
        `${total} किताबों में से ${reserved} किताबें अलग रखकर बाकी किताबें ${groups} अलमारियों में बराबर रखी गईं। हर अलमारी में कितनी किताबें आईं?`,
        `After keeping ${reserved} books separately from ${total} books, the remaining books were kept equally in ${groups} cupboards. How many books came in each cupboard?`,
        each,
        `बाकी किताबें ${total} − ${reserved} = ${groups * each} हैं। हर अलमारी में ${groups * each} ÷ ${groups} = ${each} किताबें आईं।`,
        `The remaining books are ${total} − ${reserved} = ${groups * each}. Each cupboard got ${groups * each} ÷ ${groups} = ${each} books.`);
    },
    // muldiv-29: kilo ke hisaab se daam
    (r, d) => {
      const kg = ri(r, 4, 8 + 2 * d);
      const per = fitProd(ri(r, 25, 80 + 34 * d) * moneyK, kg,
        c <= 3 ? 700 : prodCap);
      const more = fitProd(ri(r, 3, 6 + d), per, c <= 3 ? 950 : prodCap);
      const ans = per * more;
      return Q(
        `${kg} किग्रा चीनी का दाम ${per * kg} रुपये है। उसी दर पर ${more} किग्रा चीनी का दाम कितना होगा?`,
        `${kg} kg of sugar costs ${per * kg} rupees. At the same rate, what will be the cost of ${more} kg of sugar?`,
        `${ans} रुपये`,
        `एक किग्रा का दाम ${per * kg} ÷ ${kg} = ${per} रुपये है। ${more} किग्रा का दाम ${more} × ${per} = ${ans} रुपये होगा।`,
        `One kg costs ${per * kg} ÷ ${kg} = ${per} rupees. The cost of ${more} kg will be ${more} × ${per} = ${ans} rupees.`);
    },
    // muldiv-30: mazdoori me se kharch, bachat
    (r, d) => {
      const wageBase = ri(r, 90, 200 + 46 * d);
      const wage = wageBase * (c <= 3 ? 1 : c <= 5 ? 3 : c <= 7 ? 8 : 20);
      const days = fitProd(ri(r, 3, 6 + d), wageBase, c <= 3 ? 860 : prodCap);
      const expense = ri(r, 60,
        Math.min(200 + 65 * d, wageBase * days - 60))
        * (c <= 3 ? 1 : c <= 5 ? 3 : c <= 7 ? 8 : 20);
      const ans = wage * days - expense;
      return Q(
        `एक मजदूर को रोज़ ${wage} रुपये मिलते हैं। ${days} दिन की मजदूरी में से ${expense} रुपये खर्च हो गए। कितने रुपये बचे?`,
        `A worker gets ${wage} rupees every day. Out of the wages for ${days} days, ${expense} rupees were spent. How many rupees are left?`,
        `${ans} रुपये`,
        `${days} दिन की मजदूरी ${days} × ${wage} = ${wage * days} रुपये है। बचे रुपये ${wage * days} − ${expense} = ${ans} रुपये हैं।`,
        `The wages for ${days} days are ${days} × ${wage} = ${wage * days} rupees. The money left is ${wage * days} − ${expense} = ${ans} rupees.`);
    },
    // muldiv-31: tay doori aur bachi doori se kul yatra
    (r, d) => {
      const speed = ri(r, 26, 48 + 10 * d);
      const hours = fitProd(ri(r, 3, 6 + d), speed, c <= 3 ? 700 : prodCap);
      const left = ri(r, 30, 95 + 35 * d);
      const ans = speed * hours + left;
      return Q(
        `एक बस हर घंटे ${speed} किमी चलकर ${hours} घंटे चली और अभी ${left} किमी दूरी बाकी है। पूरी यात्रा कितने किमी की है?`,
        `A bus travelled for ${hours} hours at ${speed} km every hour and ${left} km of distance is still left. How many km is the whole journey?`,
        `${ans} किमी`,
        `तय दूरी ${speed} × ${hours} = ${speed * hours} किमी है। पूरी यात्रा ${speed * hours} + ${left} = ${ans} किमी की है।`,
        `The distance covered is ${speed} × ${hours} = ${speed * hours} km. The whole journey is ${speed * hours} + ${left} = ${ans} km.`);
    },
    // muldiv-32: padhai ke din aur dohraav ke din
    (r, d) => {
      const per = ri(r, 8, 18 + 6 * d);
      const days = fitProd(ri(r, 9, 28 + 12 * d), per, c <= 3 ? 880 : prodCap);
      const revision = ri(r, 2, 4 + d);
      const total = per * days;
      return Q(
        `${total} पन्नों की किताब रोज़ ${per} पन्ने पढ़कर खत्म की गई और फिर ${revision} दिन दोहराव किया गया। कुल कितने दिन लगे?`,
        `A book of ${total} pages was finished by reading ${per} pages every day and then revision was done for ${revision} days. How many days were taken in all?`,
        `${days + revision} दिन`,
        `पढ़ने में ${total} ÷ ${per} = ${days} दिन लगे। कुल दिन ${days} + ${revision} = ${days + revision} दिन लगे।`,
        `Reading took ${total} ÷ ${per} = ${days} days. The total days taken were ${days} + ${revision} = ${days + revision} days.`);
    },
    // muldiv-33: dibbon ka kul samaan samoohon me baantna
    (r, d) => {
      const per = ri(r, 8, 18 + 6 * d);
      const groups = pick(r, [3, 4, 5, 6]);
      const perGroupBoxes = fitProd(ri(r, 2, 4 + d), per * groups,
        c <= 3 ? 950 : prodCap);
      const boxes = groups * perGroupBoxes;
      const total = per * boxes;
      const each = total / groups;
      return Q(
        `${boxes} डिब्बों में से हर डिब्बे में ${per} खिलौने हैं। सभी खिलौने ${groups} समूहों में बराबर बाँटे गए। हर समूह को कितने खिलौने मिले?`,
        `Each of the ${boxes} boxes has ${per} toys. All the toys were shared equally among ${groups} groups. How many toys did each group get?`,
        each,
        `कुल खिलौने ${boxes} × ${per} = ${total} हैं। हर समूह को ${total} ÷ ${groups} = ${each} खिलौने मिले।`,
        `The total toys are ${boxes} × ${per} = ${total}. Each group got ${total} ÷ ${groups} = ${each} toys.`);
    },
    // muldiv-34: har dibbe se nikaalne ke baad bacha
    (r, d) => {
      const boxes = ri(r, 4, 9 + 3 * d);
      const per = fitProd(ri(r, 16, 52 + 22 * d), boxes, c <= 3 ? 880 : prodCap);
      const removed = ri(r, 4, Math.min(20, per - 5));
      const total = boxes * per;
      return Q(
        `${total} गेंदें ${boxes} डिब्बों में बराबर रखी हैं। हर डिब्बे से ${removed} गेंदें निकाल ली गईं। अब हर डिब्बे में कितनी गेंदें हैं?`,
        `${total} balls are kept equally in ${boxes} boxes. ${removed} balls were taken out from each box. How many balls are in each box now?`,
        per - removed,
        `पहले हर डिब्बे में ${total} ÷ ${boxes} = ${per} गेंदें थीं। निकालने के बाद हर डिब्बे में ${per} − ${removed} = ${per - removed} गेंदें हैं।`,
        `At first, each box had ${total} ÷ ${boxes} = ${per} balls. After taking out, each box has ${per} − ${removed} = ${per - removed} balls.`);
    },
    // muldiv-35: sau se guna aur bhaag mila vyajank
    (r, d) => {
      const a = c <= 3 ? ri(r, 4, 8) : ri(r, 12, 40 + 18 * d);
      const e = ri(r, 5, 11 + 3 * d);
      const q = fitProd(ri(r, 9, 30 + 13 * d), e, c <= 3 ? 700 : prodCap);
      const ans = a * 100 - q;
      return Q(
        `${a} × 100 − ${e * q} ÷ ${e} का मान कितना है?`,
        `What is the value of ${a} × 100 − ${e * q} ÷ ${e}?`,
        ans,
        `${a} × 100 = ${a * 100} और ${e * q} ÷ ${e} = ${q} होता है। मान ${a * 100} − ${q} = ${ans} है।`,
        `${a} × 100 = ${a * 100} and ${e * q} ÷ ${e} = ${q}. The value is ${a * 100} − ${q} = ${ans}.`);
    },
    // muldiv-36: guna me se wahi sankhya ghataana
    (r, d) => {
      const b = ri(r, 7, 15 + 5 * d);
      const a = fitProd(ri(r, 14, 46 + 19 * d), b, c <= 3 ? 920 : prodCap);
      const ans = a * b - a;
      return Q(
        `${a} × ${b} में से ${a} घटाने पर कितना बचेगा?`,
        `How much will be left when ${a} is subtracted from ${a} × ${b}?`,
        ans,
        `${a} × ${b} = ${a * b} होता है। मान ${a * b} − ${a} = ${ans} होगा।`,
        `${a} × ${b} = ${a * b}. The value will be ${a * b} − ${a} = ${ans}.`);
    },
    // muldiv-37: koshthak hone-na-hone ka antar
    (r, d) => {
      const a = ri(r, 12, 38 + 16 * d);
      const b = ri(r, 10, 32 + 13 * d);
      const e = fitProd(ri(r, 4, 8 + 3 * d), a + b, c <= 3 ? 920 : prodCap);
      const withBracket = (a + b) * e;
      const without = a + b * e;
      const ans = withBracket - without;
      return Q(
        `मानों (${a} + ${b}) × ${e} और ${a} + ${b} × ${e} का अंतर कितना है?`,
        `What is the difference between the values (${a} + ${b}) × ${e} and ${a} + ${b} × ${e}?`,
        ans,
        `पहला मान ${withBracket} और दूसरा मान ${without} है। अंतर ${withBracket} − ${without} = ${ans} है।`,
        `The first value is ${withBracket} and the second value is ${without}. The difference is ${withBracket} − ${without} = ${ans}.`);
    },
    // muldiv-38: barabar gunanphal, gayab gunank
    (r, d) => {
      const e = ri(r, 5, 12 + 3 * d);
      const x = fitProd(ri(r, 11, 38 + 16 * d), e, c <= 3 ? 880 : prodCap);
      const total = e * x;
      const divisors = [];
      for (let k = 4; k <= 30; k++)
        if (total % k === 0 && k !== e && total / k >= 9) divisors.push(k);
      const b = divisors.length ? pick(r, divisors) : e;
      const a = total / b;
      return Q(
        `${a} × ${b} का गुणनफल ${e} × □ के गुणनफल के बराबर है। □ का मान कितना है?`,
        `The product of ${a} × ${b} is equal to the product of ${e} × □. What is the value of □?`,
        x,
        `बायाँ गुणनफल ${a} × ${b} = ${total} है। □ का मान ${total} ÷ ${e} = ${x} है।`,
        `The product on the left is ${a} × ${b} = ${total}. The value of □ is ${total} ÷ ${e} = ${x}.`);
    },
    // muldiv-39: barabar bhagphal, gayab bhajya
    (r, d) => {
      const b = ri(r, 4, 10 + 3 * d);
      const q = fitProd(ri(r, 13, 46 + 19 * d), b, c <= 3 ? 760 : prodCap);
      const e = fitProd(ri(r, 5, 12 + 3 * d), q, c <= 3 ? 950 : prodCap);
      const x = q * e;
      return Q(
        `${b * q} ÷ ${b} = □ ÷ ${e} में □ का मान कितना होगा?`,
        `In ${b * q} ÷ ${b} = □ ÷ ${e}, what will be the value of □?`,
        x,
        `बायाँ भागफल ${b * q} ÷ ${b} = ${q} है। □ का मान ${q} × ${e} = ${x} होगा।`,
        `The quotient on the left is ${b * q} ÷ ${b} = ${q}. The value of □ will be ${q} × ${e} = ${x}.`);
    },
    // muldiv-40: shesh me aur milakar packet ke bahar
    (r, d) => {
      const per = ri(r, 8, 17 + 5 * d);
      const full = fitProd(ri(r, 9, 30 + 13 * d), per, c <= 3 ? 840 : prodCap);
      const rem = ri(r, 1, Math.max(2, per - 6));
      const extra = ri(r, 2, Math.max(3, per - rem - 1));
      const total = per * full + rem;
      const ans = rem + extra;
      return Q(
        `${total} वस्तुओं के ${per} वस्तुओं वाले पूरे पैकेट बनाए गए। पैकेटों के बाहर बची वस्तुओं में ${extra} वस्तुएँ और मिला दी गईं। अब पैकेटों के बाहर कितनी वस्तुएँ हैं?`,
        `Complete packets of ${per} articles were made from ${total} articles. ${extra} more articles were added to the articles left outside the packets. How many articles are outside the packets now?`,
        ans,
        `पहले ${rem} वस्तुएँ बाहर बची थीं। ${extra} और मिलाने पर बाहर की वस्तुएँ ${rem} + ${extra} = ${ans} हो गईं।`,
        `At first, ${rem} articles were left outside. After adding ${extra} more, the articles outside became ${rem} + ${extra} = ${ans}.`);
    },
    // muldiv-41: buson ki sankhya aur kul kiraya
    (r, d) => {
      const seats = pick(r, [25, 30, 35, 40]);
      const full = ri(r, 2, 4 + 2 * d);
      const rem = ri(r, 1, seats - 1);
      const total = seats * full + rem;
      const buses = full + 1;
      const fare = c <= 3
        ? fitProd(ri(r, 40, 90 + 35 * d), buses, 950)
        : ri(r, 40, 90 + 35 * d) * moneyK;
      const ans = buses * fare;
      return Q(
        `${total} लोगों के लिए ${seats} सीटों वाली बसें ली गईं। एक बस का किराया ${fare} रुपये है। सभी बसों का कुल किराया कितना होगा?`,
        `Buses with ${seats} seats were taken for ${total} people. The fare of one bus is ${fare} rupees. What will be the total fare of all the buses?`,
        `${ans} रुपये`,
        `${full} बसों में ${seats} × ${full} = ${seats * full} लोग बैठेंगे और ${rem} लोग बचेंगे, इसलिए ${buses} बसें चाहिए। कुल किराया ${buses} × ${fare} = ${ans} रुपये होगा।`,
        `${seats} × ${full} = ${seats * full} people will sit in ${full} buses and ${rem} people will be left, so ${buses} buses are needed. The total fare will be ${buses} × ${fare} = ${ans} rupees.`);
    },
    // muldiv-42: poore packeton ki kul keemat
    (r, d) => {
      const per = ri(r, 6, 14 + 4 * d);
      const full = fitProd(ri(r, 8, 26 + 11 * d), per, c <= 3 ? 820 : prodCap);
      const rem = ri(r, 1, per - 1);
      const total = per * full + rem;
      const price = c <= 3
        ? fitProd(ri(r, 20, 55 + 22 * d), full, 950)
        : ri(r, 20, 55 + 22 * d) * moneyK;
      const ans = full * price;
      return Q(
        `${total} वस्तुओं के ${per} वस्तुओं वाले पूरे पैकेट बनाए गए। एक पैकेट का दाम ${price} रुपये है। सभी पूरे पैकेटों का कुल दाम कितना है?`,
        `Complete packets of ${per} articles were made from ${total} articles. One packet costs ${price} rupees. What is the total cost of all the complete packets?`,
        `${ans} रुपये`,
        `पूरे पैकेट ${full} बने, क्योंकि ${per} × ${full} = ${per * full} वस्तुएँ पैकेटों में आईं। कुल दाम ${full} × ${price} = ${ans} रुपये है।`,
        `${full} complete packets were made, because ${per} × ${full} = ${per * full} articles went into packets. The total cost is ${full} × ${price} = ${ans} rupees.`);
    },
    // muldiv-43: note jodkar barabar baantna
    (r, d) => {
      const people = pick(r, [4, 5, 8, 10]);
      const each = fitProd(ri(r, 3, 6 + 2 * d), people,
        c <= 3 ? 19 : 400) * 50;
      const total = each * people;
      const bigNotes = Math.max(1, Math.floor(total / 100) - 1);
      const smallNotes = (total - bigNotes * 100) / 50;
      return Q(
        `100 रुपये के ${bigNotes} नोट और 50 रुपये के ${smallNotes} नोट मिलाकर कुल राशि ${people} लोगों में बराबर बाँटी गई। हर व्यक्ति को कितने रुपये मिले?`,
        `The total amount of ${bigNotes} notes of 100 rupees and ${smallNotes} notes of 50 rupees was shared equally among ${people} people. How many rupees did each person get?`,
        `${each} रुपये`,
        `कुल राशि ${bigNotes} × 100 + ${smallNotes} × 50 = ${bigNotes * 100} + ${smallNotes * 50} = ${total} रुपये है। हर व्यक्ति को ${total} ÷ ${people} = ${each} रुपये मिले।`,
        `The total amount is ${bigNotes} × 100 + ${smallNotes} × 50 = ${bigNotes * 100} + ${smallNotes * 50} = ${total} rupees. Each person got ${total} ÷ ${people} = ${each} rupees.`);
    },
    // muldiv-44: kul samay barabar satron me
    (r, d) => {
      const sessions = ri(r, 3, 6 + d);
      let each = fitProd(ri(r, 25, 55 + 12 * d), sessions,
        c <= 3 ? 920 : prodCap);
      if ((sessions * each) % 60 === 0) each += 1;
      const total = sessions * each;
      const hours = Math.floor(total / 60);
      const minutes = total % 60;
      return Q(
        `कुल ${hours} घंटे ${minutes} मिनट का समय ${sessions} बराबर सत्रों में बाँटा गया। हर सत्र कितने मिनट का होगा?`,
        `A total time of ${hours} hours ${minutes} minutes was divided into ${sessions} equal sessions. How many minutes will each session be?`,
        `${each} मिनट`,
        `कुल समय ${hours} × 60 + ${minutes} = ${hours * 60} + ${minutes} = ${total} मिनट है। हर सत्र ${total} ÷ ${sessions} = ${each} मिनट का होगा।`,
        `The total time is ${hours} × 60 + ${minutes} = ${hours * 60} + ${minutes} = ${total} minutes. Each session will be ${total} ÷ ${sessions} = ${each} minutes.`);
    },
  ];

  if (skill === "place") return place;
  if (skill === "addsub") return addsub;
  if (skill === "mul") return mul;
  if (skill === "div") return div;
  if (skill === "muldiv") return muldiv;
  return [];
}
