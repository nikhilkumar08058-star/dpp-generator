// Test Paper gehre template (file F): data, prob, power, square,
// cube, pattern — har skill 40 alag dhaanche. Jawab numeric/chhota,
// data table shabdo me, cls3-5 par rinatmak/dashamlav nahi aur
// prob/power aasan. Har jawab code ke hisaab se pakka hai.
import type { Difficulty } from "../types";
export interface TestDraft { topicId: string; textHi: string; textEn: string; answer: string; solutionHi: string; solutionEn?: string }
type R = () => number; export type TestTemplate = (r: R, d: Difficulty) => TestDraft;

const ri = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, a: T[]) => a[Math.floor(r() * a.length)];
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const frac = (n: number, d: number) => {
  if (n === 0) return "0";
  const g = gcd(Math.abs(n), Math.abs(d)) || 1;
  return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`;
};
const SUPD: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const sup = (n: number) => [...String(n)].map((c) => SUPD[c] ?? c).join("");
const L = (a: number[]) => a.join(", ");

export function testDeepF(skill: string, topicId: string, cls: number): TestTemplate[] {
  const small = cls <= 5;
  const D = (textHi: string, textEn: string, answer: string | number, solutionHi: string): TestDraft =>
    ({ topicId, textHi, textEn, answer: String(answer), solutionHi });
  // Kathinai ke saath dayra badhta hai; chhoti class par dayra chhota.
  const up = (d: Difficulty) => (small ? d : d + 4);

  const data: TestTemplate[] = [
    (r, d) => { const m = ri(r, 10, 18 + up(d) * 2); const v = [-4, -2, 0, 2, 4].map((x) => m + x);
      return D(`पाँच विद्यार्थियों के अंक ${L(v)} हैं। औसत अंक कितना है?`,
        `The marks of five students are ${L(v)}. What is the average mark?`, m,
        `अंकों का योग ${v.reduce((s, x) => s + x, 0)} है और ${v.reduce((s, x) => s + x, 0)} ÷ 5 = ${m}।`); },
    (r, d) => { const m = ri(r, 118, 132 + up(d)); const v = [-6, -2, 2, 6].map((x) => m + x);
      return D(`चार बच्चों की ऊँचाई ${L(v)} सेमी है। औसत ऊँचाई कितनी है?`,
        `The heights of four children are ${L(v)} cm. What is the average height in cm?`, m,
        `ऊँचाइयों का योग ${4 * m} सेमी है और ${4 * m} ÷ 4 = ${m} सेमी।`); },
    (r, d) => { const n = ri(r, 4, 6 + d), m = ri(r, 12, 30 + up(d) * 3);
      return D(`एक खिलाड़ी ने ${n} मैचों में औसतन ${m} रन बनाए। कुल रन कितने हैं?`,
        `A player scored an average of ${m} runs in ${n} matches. How many runs did he score in all?`, n * m,
        `कुल रन ${n} × ${m} = ${n * m} हैं।`); },
    (r, d) => { const m = ri(r, 14, 24 + up(d) * 2); const v = [-5, -1, 2, 3].map((x) => m + x); const miss = 5 * m - v.reduce((s, x) => s + x, 0);
      return D(`पाँच संख्याओं का औसत ${m} है। चार संख्याएँ ${L(v)} हैं। पाँचवीं संख्या कितनी है?`,
        `The average of five numbers is ${m}. Four of them are ${L(v)}. What is the fifth number?`, miss,
        `पाँचों का योग ${5 * m} है, इसलिए पाँचवीं संख्या ${5 * m} − ${v.reduce((s, x) => s + x, 0)} = ${miss} है।`); },
    (r, d) => { const a = ri(r, 6, 14 + up(d) * 2), s = ri(r, 2, 4 + d);
      const sorted = [0, 1, 2, 3, 4].map((i) => a + i * s); const v = [sorted[2], sorted[0], sorted[4], sorted[1], sorted[3]];
      return D(`पाँच बच्चों की आयु ${L(v)} वर्ष है। आयु की माध्यिका कितनी है?`,
        `The ages of five children are ${L(v)} years. What is the median age?`, sorted[2],
        `क्रम में रखने पर बीच की आयु ${sorted[2]} वर्ष है, यही माध्यिका है।`); },
    (r, d) => { const a = ri(r, 8, 16 + up(d) * 2), s = pick(r, [2, 4]);
      const sorted = [0, 1, 2, 3, 4, 5].map((i) => a + i * s); const v = [sorted[3], sorted[0], sorted[5], sorted[2], sorted[1], sorted[4]];
      const med = (sorted[2] + sorted[3]) / 2;
      return D(`छह विद्यार्थियों के अंक ${L(v)} हैं। अंकों की माध्यिका कितनी है?`,
        `The marks of six students are ${L(v)}. What is the median mark?`, med,
        `क्रम में बीच की दो संख्याएँ ${sorted[2]} और ${sorted[3]} हैं, उनका औसत ${med} है।`); },
    (r, d) => { const a = ri(r, 4, 9 + d), v = [a, a + 2, a, a + 5, a, a + 7, a + 2];
      return D(`आँकड़े ${L(v)} हैं। इनका बहुलक कितना है?`,
        `The data values are ${L(v)}. What is the mode?`, a,
        `संख्या ${a} सबसे अधिक बार आई है, इसलिए बहुलक ${a} है।`); },
    (r, d) => { const lo = ri(r, 12, 20 + d), hi = lo + ri(r, 9, 16 + up(d) * 2);
      const v = [lo + 3, hi, lo, lo + 6, hi - 4];
      return D(`पाँच दिनों का तापमान ${L(v)} डिग्री है। तापमान का परिसर कितना है?`,
        `The temperatures on five days are ${L(v)} degrees. What is the range of the temperatures?`, hi - lo,
        `सबसे अधिक ${hi} और सबसे कम ${lo} है, परिसर ${hi} − ${lo} = ${hi - lo} है।`); },
    (r, d) => { const base = ri(r, 8, 20 + up(d) * 2);
      const v = [base, base + 14, base + 5, base + 22, base + 9];
      const daysHi = ["सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार"];
      const daysEn = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
      return D(`वर्षा की तालिका शब्दों में है: ${daysHi.map((x, i) => `${x} ${v[i]} मिमी`).join(", ")}। सबसे अधिक और सबसे कम वर्षा का अंतर कितना है?`,
        `The rainfall table in words is: ${daysEn.map((x, i) => `${x} ${v[i]} mm`).join(", ")}. What is the difference between the highest and lowest rainfall in mm?`, 22,
        `सबसे अधिक वर्षा ${base + 22} मिमी और सबसे कम ${base} मिमी है, अंतर ${base + 22} − ${base} = 22 मिमी है।`); },
    (r, d) => { const a = ri(r, 55, 70 + up(d)), b = ri(r, 50, 68), c = ri(r, 52, 72), e = ri(r, 58, 75);
      return D(`अंक-तालिका शब्दों में है: गणित ${a}, हिंदी ${b}, अंग्रेज़ी ${c}, विज्ञान ${e}। चारों विषयों के कुल अंक कितने हैं?`,
        `The marks table in words is: Mathematics ${a}, Hindi ${b}, English ${c}, Science ${e}. What are the total marks in the four subjects?`, a + b + c + e,
        `कुल अंक ${a} + ${b} + ${c} + ${e} = ${a + b + c + e} हैं।`); },
    (r, d) => { const sci = ri(r, 48, 66), gap = ri(r, 6, 15 + d), math = sci + gap;
      return D(`एक विद्यार्थी को गणित में ${math} अंक और विज्ञान में ${sci} अंक मिले। गणित के अंक विज्ञान से कितने अधिक हैं?`,
        `A student scored ${math} marks in Mathematics and ${sci} marks in Science. By how many marks is the Mathematics score higher?`, gap,
        `अंतर ${math} − ${sci} = ${gap} अंक है।`); },
    (r, d) => { const t = ri(r, 30, 45 + up(d));
      const v = [t - 8, t + 4, t - 2, t + 9, t + 1, t - 12, t + 6, t - 5];
      return D(`आठ विद्यार्थियों के अंक ${L(v)} हैं। ${t} से अधिक अंक पाने वाले विद्यार्थी कितने हैं?`,
        `The marks of eight students are ${L(v)}. How many students scored more than ${t}?`, 4,
        `${t} से अधिक अंक ${t + 4}, ${t + 9}, ${t + 1} और ${t + 6} हैं, कुल 4 विद्यार्थी हैं।`); },
    (r, d) => { const m = ri(r, 20, 34 + up(d) * 2); const v = [-6, -3, 0, 4, 5].map((x) => m + x);
      return D(`पाँच संख्याएँ ${L(v)} हैं और इनका औसत ${m} है। औसत से कम संख्याएँ कितनी हैं?`,
        `Five numbers are ${L(v)} and their average is ${m}. How many numbers are less than the average?`, 2,
        `औसत ${m} से कम संख्याएँ ${m - 6} और ${m - 3} हैं, कुल 2 हैं।`); },
    (r, d) => { const m = ri(r, 16, 28 + up(d) * 2), delta = ri(r, 1, 3), add = m + 5 * delta;
      return D(`चार संख्याओं का औसत ${m} है। इनमें एक नई संख्या ${add} जोड़ दी जाती है। पाँचों संख्याओं का नया औसत कितना होगा?`,
        `The average of four numbers is ${m}. A new number ${add} is added to them. What is the new average of the five numbers?`, m + delta,
        `पुराना योग ${4 * m} है, नया योग ${4 * m} + ${add} = ${5 * (m + delta)} है और ${5 * (m + delta)} ÷ 5 = ${m + delta}।`); },
    (r, d) => { const m = ri(r, 22, 36 + up(d) * 2), delta = ri(r, 1, 3), out = m + 4 * delta;
      return D(`पाँच संख्याओं का औसत ${m} है। इनमें से संख्या ${out} हटा दी जाती है। बची चार संख्याओं का औसत कितना होगा?`,
        `The average of five numbers is ${m}. The number ${out} is removed from them. What is the average of the remaining four numbers?`, m - delta,
        `कुल योग ${5 * m} है, बचा योग ${5 * m} − ${out} = ${4 * (m - delta)} है और ${4 * (m - delta)} ÷ 4 = ${m - delta}।`); },
    (r, d) => { const m1 = ri(r, 30, 44 + up(d)), m2 = m1 + pick(r, [3, 6, 9]);
      const overall = (20 * m1 + 10 * m2) / 30;
      return D(`एक समूह के 20 विद्यार्थियों का औसत अंक ${m1} है और दूसरे समूह के 10 विद्यार्थियों का औसत अंक ${m2} है। सभी 30 विद्यार्थियों का औसत अंक कितना है?`,
        `The average mark of 20 students in one group is ${m1} and of 10 students in another group is ${m2}. What is the average mark of all 30 students?`, overall,
        `कुल अंक ${20 * m1} + ${10 * m2} = ${20 * m1 + 10 * m2} हैं और ${20 * m1 + 10 * m2} ÷ 30 = ${overall}।`); },
    (r, d) => { const med = ri(r, 24, 40 + up(d) * 2);
      const v = [med - 9, med - 4, med + 6, med + 11];
      return D(`आरोही क्रम की पाँच संख्याओं में पहली दो ${v[0]}, ${v[1]} और अंतिम दो ${v[2]}, ${v[3]} हैं। माध्यिका ${med} है। बीच की गायब संख्या कितनी है?`,
        `In five numbers in ascending order, the first two are ${v[0]}, ${v[1]} and the last two are ${v[2]}, ${v[3]}. The median is ${med}. What is the missing middle number?`, med,
        `पाँच संख्याओं में माध्यिका बीच की तीसरी संख्या होती है, इसलिए गायब संख्या ${med} है।`); },
    (r, d) => { const a = ri(r, 3, 6 + d);
      const rows: [number, number][] = [[a, 3], [a + 1, 7], [a + 2, 5], [a + 3, 2]];
      return D(`बारंबारता तालिका शब्दों में है: ${rows.map(([x, f]) => `अंक ${x} के विद्यार्थी ${f}`).join(", ")}। बहुलक अंक कितना है?`,
        `The frequency table in words is: ${rows.map(([x, f]) => `mark ${x} has ${f} students`).join(", ")}. What is the modal mark?`, a + 1,
        `अंक ${a + 1} की बारंबारता 7 सबसे अधिक है, इसलिए बहुलक ${a + 1} है।`); },
    (r, d) => { const a = ri(r, 9, 16 + d), b = ri(r, 7, 14), c = ri(r, 11, 19), e = ri(r, 6, 13);
      return D(`खेल चुनने की तालिका शब्दों में है: क्रिकेट ${a} बच्चे, फुटबॉल ${b} बच्चे, कबड्डी ${c} बच्चे, दौड़ ${e} बच्चे। तालिका में कुल बच्चे कितने हैं?`,
        `The games table in words is: cricket ${a} children, football ${b} children, kabaddi ${c} children, running ${e} children. How many children are there in the table in all?`, a + b + c + e,
        `कुल बच्चे ${a} + ${b} + ${c} + ${e} = ${a + b + c + e} हैं।`); },
    (r, d) => { const hi = ri(r, 14, 20 + d), lo = ri(r, 3, 7);
      const rows: [string, string, number][] = [["लाल", "red", hi], ["नीला", "blue", lo + 4], ["हरा", "green", lo], ["पीला", "yellow", lo + 7]];
      return D(`रंग पसंद की बारंबारता शब्दों में है: ${rows.map(([x, , f]) => `${x} ${f}`).join(", ")}। सबसे अधिक और सबसे कम बारंबारता का अंतर कितना है?`,
        `The colour-preference frequencies in words are: ${rows.map(([, x, f]) => `${x} ${f}`).join(", ")}. What is the difference between the highest and lowest frequency?`, hi - lo,
        `सबसे अधिक बारंबारता ${hi} और सबसे कम ${lo} है, अंतर ${hi} − ${lo} = ${hi - lo} है।`); },
    (r, d) => { const base = ri(r, 24, 40 + up(d) * 2);
      const vals = [base + 18, base, base + 30, base + 9];
      const monthsHi = ["जनवरी", "फरवरी", "मार्च", "अप्रैल"], monthsEn = ["January", "February", "March", "April"];
      return D(`पुस्तक बिक्री का दंड-आलेख शब्दों में है: ${monthsHi.map((x, i) => `${x} में ${vals[i]} पुस्तकें`).join(", ")}। दूसरी सबसे अधिक बिक्री कितनी है?`,
        `The book-sales bar graph in words is: ${monthsEn.map((x, i) => `${vals[i]} books in ${x}`).join(", ")}. What is the second-highest sale?`, base + 18,
        `बिक्री का क्रम ${base + 30}, ${base + 18}, ${base + 9}, ${base} है, दूसरी सबसे अधिक ${base + 18} है।`); },
    (r, d) => { const k = pick(r, [5, 10]), s = ri(r, 4, 8 + d);
      return D(`चित्र-आलेख में एक चित्र ${k} विद्यार्थियों को दर्शाता है। एक कक्षा के सामने ${s} चित्र बने हैं। उस कक्षा में विद्यार्थी कितने हैं?`,
        `In a pictograph, one picture stands for ${k} students. A class has ${s} pictures against it. How many students are in that class?`, k * s,
        `विद्यार्थी ${s} × ${k} = ${k * s} हैं।`); },
    (r, d) => { const bundles = ri(r, 2, 4 + d), singles = ri(r, 1, 4);
      return D(`एक मान के मिलान चिह्न ${bundles} बंडल और ${singles} अकेले चिह्न के रूप में हैं। हर बंडल में 5 चिह्न हैं। इस मान की बारंबारता कितनी है?`,
        `The tally marks for a value are ${bundles} bundles and ${singles} single marks. Each bundle has 5 marks. What is the frequency of this value?`, bundles * 5 + singles,
        `बारंबारता ${bundles} × 5 + ${singles} = ${bundles * 5 + singles} है।`); },
    (r, d) => { const n = pick(r, small ? [5, 7, 9] : [9, 11, 15, 19]) + (d >= 4 ? 2 : 0);
      return D(`पहली ${n} प्राकृत संख्याओं का औसत कितना है?`,
        `What is the average of the first ${n} natural numbers?`, (n + 1) / 2,
        `पहली ${n} प्राकृत संख्याओं का योग ${n * (n + 1) / 2} है और ${n * (n + 1) / 2} ÷ ${n} = ${(n + 1) / 2}।`); },
    (r, d) => { const a = pick(r, [4, 6, 8, 10]) + 2 * d; const v = [0, 1, 2, 3, 4, 5].map((i) => a + 2 * i);
      return D(`सम संख्याएँ ${L(v)} दी गई हैं। इन छह संख्याओं का औसत कितना है?`,
        `The even numbers ${L(v)} are given. What is the average of these six numbers?`, a + 5,
        `योग ${v.reduce((s, x) => s + x, 0)} है और ${v.reduce((s, x) => s + x, 0)} ÷ 6 = ${a + 5}।`); },
    (r, d) => { const n = ri(r, 5, 8 + d), m = ri(r, 9, 16 + up(d));
      return D(`एक विद्यार्थी प्रतिदिन औसतन ${m} पृष्ठ पढ़ता है। ${n} दिनों में वह कुल पृष्ठ कितने पढ़ेगा?`,
        `A student reads an average of ${m} pages every day. How many pages will he read in ${n} days in all?`, n * m,
        `कुल पृष्ठ ${n} × ${m} = ${n * m} होंगे।`); },
    (r, d) => { const days = ri(r, 4, 7 + d), per = ri(r, 18, 34 + up(d) * 2), total = days * per;
      return D(`एक बस ${days} दिनों में कुल ${total} किमी चली। बस प्रतिदिन औसतन कितने किमी चली?`,
        `A bus travelled ${total} km in all in ${days} days. How many km did it travel per day on average?`, per,
        `प्रतिदिन औसत ${total} ÷ ${days} = ${per} किमी है।`); },
    (r, d) => { const lo = ri(r, 14, 20 + d), hi = lo + ri(r, 8, 13 + d);
      const v = [lo + 4, hi, lo + 2, lo, hi - 3, lo + 6, lo + 1];
      return D(`एक सप्ताह का तापमान क्रमशः ${L(v)} डिग्री रहा। सबसे गर्म और सबसे ठंडे दिन के तापमान का अंतर कितना है?`,
        `The temperatures in a week were ${L(v)} degrees in order. What is the difference between the hottest and coldest day temperatures?`, hi - lo,
        `सबसे गर्म दिन ${hi} डिग्री और सबसे ठंडा दिन ${lo} डिग्री रहा, अंतर ${hi} − ${lo} = ${hi - lo} डिग्री है।`); },
    (r, d) => { const pass = pick(r, [33, 40]);
      const v = [pass - 9, pass + 12, pass, pass - 4, pass + 21, pass + 5, pass - 15, pass + 8];
      return D(`आठ विद्यार्थियों के अंक ${L(v)} हैं। उत्तीर्ण होने के लिए ${pass} अंक चाहिए। उत्तीर्ण विद्यार्थी कितने हैं?`,
        `The marks of eight students are ${L(v)}. A student needs ${pass} marks to pass. How many students passed?`, 5,
        `${pass} या उससे अधिक अंक वाले विद्यार्थी 5 हैं।`); },
    (r, d) => { const x = ri(r, 3, 8 + d); const v = [x, x + 2, x + 4, x, x + 1, x, x + 3, x + 2, x];
      return D(`आँकड़ों ${L(v)} में संख्या ${x} कितनी बार आई है?`,
        `In the data ${L(v)}, how many times does the number ${x} occur?`, 4,
        `संख्या ${x} चार स्थानों पर आई है, इसलिए उसकी बारंबारता 4 है।`); },
    (r, d) => { const a = ri(r, 2, 5 + d);
      const rows: [number, number][] = [[a, 2], [a + 1, 3], [a + 2, 4], [a + 3, 2], [a + 4, 2]];
      return D(`बारंबारता तालिका शब्दों में है: ${rows.map(([x, f]) => `मान ${x} की बारंबारता ${f}`).join(", ")}। इन आँकड़ों की माध्यिका कितनी है?`,
        `The frequency table in words is: ${rows.map(([x, f]) => `value ${x} has frequency ${f}`).join(", ")}. What is the median of this data?`, a + 2,
        `कुल बारंबारता 13 है, सातवाँ मान ${a + 2} है, इसलिए माध्यिका ${a + 2} है।`); },
    (r, d) => { const x = ri(r, 1, 6); const y = x === 6 ? 2 : x + 1; const z = x === 1 ? 4 : x - 1;
      const v = [x, y, x, z, x, y, x, z, y, x];
      return D(`पासा दस बार फेंकने पर अंक ${L(v)} आए। आए अंकों का बहुलक कितना है?`,
        `A die thrown ten times showed the numbers ${L(v)}. What is the mode of these numbers?`, x,
        `अंक ${x} पाँच बार आया है, सबसे अधिक बार, इसलिए बहुलक ${x} है।`); },
    (r, d) => { const m = ri(r, 18, 32 + up(d) * 2), k = ri(r, 3, 8 + d);
      return D(`पाँच संख्याओं का औसत ${m} है। हर संख्या में ${k} जोड़ दिया जाता है। नया औसत कितना होगा?`,
        `The average of five numbers is ${m}. The number ${k} is added to each number. What will the new average be?`, m + k,
        `हर संख्या ${k} बढ़ने से औसत भी ${k} बढ़ता है, नया औसत ${m} + ${k} = ${m + k} है।`); },
    (r, d) => { const m = ri(r, 7, 14 + up(d)), k = pick(r, [2, 3]);
      return D(`चार संख्याओं का औसत ${m} है। हर संख्या को ${k} से गुणा कर दिया जाता है। नया औसत कितना होगा?`,
        `The average of four numbers is ${m}. Each number is multiplied by ${k}. What will the new average be?`, m * k,
        `हर संख्या ${k} गुनी होने से औसत भी ${k} गुना होता है, नया औसत ${m} × ${k} = ${m * k} है।`); },
    (r, d) => { const n = pick(r, [5, 10]), m = ri(r, 24, 40 + up(d)), wrong = ri(r, 30, 48), correct = wrong + n * ri(r, 1, 2);
      return D(`${n} संख्याओं का औसत ${m} निकाला गया, पर एक संख्या ${wrong} के स्थान पर ${correct} होनी चाहिए थी। सही औसत कितना है?`,
        `The average of ${n} numbers was found to be ${m}, but one number should have been ${correct} instead of ${wrong}. What is the correct average?`, m + (correct - wrong) / n,
        `योग में ${correct} − ${wrong} = ${correct - wrong} की वृद्धि होगी, औसत में ${(correct - wrong) / n} बढ़ेगा, सही औसत ${m + (correct - wrong) / n} है।`); },
    (r, d) => { const m = ri(r, 20, 38 + up(d) * 2), a = m - ri(r, 4, 11 + d);
      return D(`दो संख्याओं का औसत ${m} है। एक संख्या ${a} है। दूसरी संख्या कितनी है?`,
        `The average of two numbers is ${m}. One number is ${a}. What is the other number?`, 2 * m - a,
        `दोनों का योग ${2 * m} है, दूसरी संख्या ${2 * m} − ${a} = ${2 * m - a} है।`); },
    (r, d) => { const m = ri(r, 18, 32 + up(d) * 2), a = m - ri(r, 5, 10), b = m + ri(r, 2, 7);
      return D(`तीन संख्याओं का औसत ${m} है। दो संख्याएँ ${a} और ${b} हैं। तीसरी संख्या कितनी है?`,
        `The average of three numbers is ${m}. Two of the numbers are ${a} and ${b}. What is the third number?`, 3 * m - a - b,
        `तीनों का योग ${3 * m} है, तीसरी संख्या ${3 * m} − ${a} − ${b} = ${3 * m - a - b} है।`); },
    (r, d) => { const hi = ri(r, 58, 80 + up(d) * 2), range = ri(r, 18, 30 + d);
      return D(`आँकड़ों का परिसर ${range} है और सबसे बड़ा मान ${hi} है। सबसे छोटा मान कितना है?`,
        `The range of a data set is ${range} and its largest value is ${hi}. What is its smallest value?`, hi - range,
        `सबसे छोटा मान ${hi} − ${range} = ${hi - range} है।`); },
    (r, d) => { const n = pick(r, small ? [7, 9, 11] : [11, 15, 21, 25]) + (d >= 4 ? 2 : 0);
      return D(`${n} मानों को आरोही क्रम में रखने पर माध्यिका किस स्थान का मान होगी?`,
        `When ${n} values are arranged in ascending order, the median is the value at which position?`, (n + 1) / 2,
        `माध्यिका का स्थान (${n} + 1) ÷ 2 = ${(n + 1) / 2}वाँ है।`); },
    (r, d) => { const a = ri(r, 10, 20 + up(d) * 2), s = ri(r, 3, 6 + d);
      const sorted = [0, 1, 2, 3, 4, 5].map((i) => a + i * s);
      return D(`आरोही क्रम की छह संख्याएँ ${L(sorted)} हैं। बीच की दो संख्याओं का योग कितना है?`,
        `Six numbers in ascending order are ${L(sorted)}. What is the sum of the two middle numbers?`, sorted[2] + sorted[3],
        `बीच की दो संख्याएँ ${sorted[2]} और ${sorted[3]} हैं, उनका योग ${sorted[2]} + ${sorted[3]} = ${sorted[2] + sorted[3]} है।`); },
  ];

  const prob: TestTemplate[] = [
    (r, d) => { const k = ri(r, 1, 6);
      return D(`एक पासा फेंका जाता है। अंक ${k} आने की प्रायिकता कितनी है?`,
        `A die is thrown once. What is the probability of getting the number ${k}?`, "1/6",
        `कुल परिणाम 6 हैं और अनुकूल परिणाम 1 है, प्रायिकता 1/6 है।`); },
    (r, d) => { const k = ri(r, 2, 5);
      return D(`एक पासे पर सम अंक आने की प्रायिकता कितनी है?`,
        `What is the probability of getting an even number on a die?`, "1/2",
        `सम अंक 2, 4, 6 हैं, प्रायिकता 3/6 = 1/2 है।`); },
    (r, d) => { const k = ri(r, 1, 4);
      return D(`पासा फेंकने पर विषम अंक मिलने की प्रायिकता कितनी है?`,
        `When a die is thrown, what is the probability of getting an odd number?`, "1/2",
        `विषम अंक 1, 3, 5 हैं, प्रायिकता 3/6 = 1/2 है।`); },
    (r, d) => { const k = ri(r, 1, 4), fav = 6 - k;
      return D(`एक पासे पर ${k} से बड़ा अंक आने की प्रायिकता कितनी है?`,
        `What is the probability of getting a number greater than ${k} on a die?`, frac(fav, 6),
        `${k} से बड़े अंक ${fav} हैं, प्रायिकता ${fav}/6 = ${frac(fav, 6)} है।`); },
    (r, d) => { const k = ri(r, 3, 6), fav = k - 1;
      return D(`पासे पर ${k} से छोटा अंक आने की प्रायिकता कितनी है?`,
        `What is the probability of getting a number smaller than ${k} on a die?`, frac(fav, 6),
        `${k} से छोटे अंक ${fav} हैं, प्रायिकता ${fav}/6 = ${frac(fav, 6)} है।`); },
    (r, d) => { const k = ri(r, 1, 3);
      return D(`एक पासा उछाला जाता है। अभाज्य अंक आने की प्रायिकता कितनी है?`,
        `A die is tossed once. What is the probability of getting a prime number?`, "1/2",
        `अभाज्य अंक 2, 3, 5 हैं, प्रायिकता 3/6 = 1/2 है।`); },
    (r, d) => { const k = ri(r, 1, 6);
      return D(`पासे पर अंक ${k} न आने की प्रायिकता कितनी है?`,
        `What is the probability of not getting the number ${k} on a die?`, "5/6",
        `अंक ${k} के अलावा 5 अंक हैं, प्रायिकता 5/6 है।`); },
    (r, d) => { const k = ri(r, 2, 4);
      return D(`एक पासे पर 3 का गुणज आने की प्रायिकता कितनी है?`,
        `What is the probability of getting a multiple of 3 on a die?`, "1/3",
        `3 के गुणज 3 और 6 हैं, प्रायिकता 2/6 = 1/3 है।`); },
    (r, d) => { const k = ri(r, 1, 2);
      return D(`एक सिक्का उछाला जाता है। चित्त आने की प्रायिकता कितनी है?`,
        `A coin is tossed once. What is the probability of getting a head?`, "1/2",
        `कुल परिणाम 2 हैं और चित्त 1 है, प्रायिकता 1/2 है।`); },
    (r, d) => { const k = ri(r, 1, 2);
      return D(`सिक्का उछालने पर पट्ट मिलने की प्रायिकता कितनी है?`,
        `When a coin is tossed, what is the probability of getting a tail?`, "1/2",
        `चित्त और पट्ट दो परिणाम हैं, पट्ट की प्रायिकता 1/2 है।`); },
    (r, d) => { const red = ri(r, 2, 5 + d), blue = ri(r, 2, 6 + d), total = red + blue;
      return D(`थैले में ${red} लाल और ${blue} नीली गेंदें हैं। एक गेंद निकालने पर लाल गेंद की प्रायिकता कितनी है?`,
        `A bag has ${red} red and ${blue} blue balls. One ball is drawn. What is the probability that it is red?`, frac(red, total),
        `कुल गेंदें ${red} + ${blue} = ${total} हैं, लाल की प्रायिकता ${red}/${total} = ${frac(red, total)} है।`); },
    (r, d) => { const red = ri(r, 2, 5), blue = ri(r, 2, 5), green = ri(r, 2, 6 + d), total = red + blue + green;
      return D(`एक डिब्बे में ${red} लाल, ${blue} नीली और ${green} हरी गेंदें हैं। हरी गेंद निकलने की प्रायिकता कितनी है?`,
        `A box has ${red} red, ${blue} blue and ${green} green balls. What is the probability of drawing a green ball?`, frac(green, total),
        `कुल गेंदें ${total} हैं, हरी की प्रायिकता ${green}/${total} = ${frac(green, total)} है।`); },
    (r, d) => { const red = ri(r, 2, 6), blue = ri(r, 3, 7 + d), total = red + blue;
      return D(`थैले में ${red} लाल और ${blue} नीली गेंदें हैं। निकाली गई गेंद लाल न होने की प्रायिकता कितनी है?`,
        `A bag has ${red} red and ${blue} blue balls. What is the probability that the ball drawn is not red?`, frac(blue, total),
        `लाल न होने का अर्थ नीली गेंद है, प्रायिकता ${blue}/${total} = ${frac(blue, total)} है।`); },
    (r, d) => { const [p, q] = pick(r, [[1, 3], [2, 5], [3, 7], [2, 7], [3, 8]] as [number, number][]);
      const mult = ri(r, 2, 3 + d), red = p * mult, total = q * mult;
      return D(`थैले में लाल गेंदें ${red} हैं और लाल गेंद निकलने की संभावना ${p}/${q} है। थैले में कुल गेंदें कितनी हैं?`,
        `A bag has ${red} red balls and the chance of drawing a red ball is ${p}/${q}. How many balls are there in the bag in all?`, total,
        `लाल गेंदें कुल का ${p}/${q} भाग हैं, कुल गेंदें ${red} × ${q} ÷ ${p} = ${total} हैं।`); },
    (r, d) => { const n = pick(r, small ? [6, 8, 10] : [10, 12, 16, 20]);
      return D(`1 से ${n} तक की संख्या वाले कार्डों में से एक कार्ड चुना जाता है। सम संख्या वाले कार्ड की प्रायिकता कितनी है?`,
        `One card is chosen from cards numbered 1 to ${n}. What is the probability that it has an even number?`, "1/2",
        `सम संख्याएँ ${n / 2} हैं, प्रायिकता ${n / 2}/${n} = 1/2 है।`); },
    (r, d) => { const [n, k] = pick(r, small ? [[9, 3], [10, 5], [12, 4]] : [[15, 3], [20, 4], [18, 6], [24, 6]] as [number, number][]);
      const fav = Math.floor(n / k);
      return D(`1 से ${n} तक के कार्डों में से एक कार्ड निकाला जाता है। कार्ड पर ${k} का गुणज होने की प्रायिकता कितनी है?`,
        `One card is drawn from cards numbered 1 to ${n}. What is the probability that the card shows a multiple of ${k}?`, frac(fav, n),
        `${k} के गुणज ${fav} हैं, प्रायिकता ${fav}/${n} = ${frac(fav, n)} है।`); },
    (r, d) => small
      ? D(`10 ताश-पत्तों में 2 बादशाह हैं। एक पत्ता निकालने पर बादशाह आने की प्रायिकता कितनी है?`,
          `There are 2 kings among 10 playing cards. One card is drawn. What is the probability of getting a king?`, "1/5",
          `बादशाह 2 हैं और कुल पत्ते 10 हैं, प्रायिकता 2/10 = 1/5 है।`)
      : D(`52 ताश-पत्तों की गड्डी से एक पत्ता निकाला जाता है। बादशाह आने की प्रायिकता कितनी है?`,
          `One card is drawn from a pack of 52 playing cards. What is the probability of getting a king?`, "1/13",
          `बादशाह 4 हैं, प्रायिकता 4/52 = 1/13 है।`),
    (r, d) => small
      ? D(`12 पत्तों में 6 लाल पत्ते हैं। एक पत्ता चुनने पर लाल पत्ता मिलने की प्रायिकता कितनी है?`,
          `Six of 12 cards are red. One card is chosen. What is the probability of getting a red card?`, "1/2",
          `लाल पत्ते 6 हैं, प्रायिकता 6/12 = 1/2 है।`)
      : D(`ताश की गड्डी से एक पत्ता निकाला जाता है। लाल पत्ता आने की प्रायिकता कितनी है?`,
          `One card is drawn from a pack of playing cards. What is the probability of getting a red card?`, "1/2",
          `लाल पत्ते 26 हैं, प्रायिकता 26/52 = 1/2 है।`),
    (r, d) => small
      ? D(`10 पत्तों में 1 इक्का है। एक पत्ता निकालने पर इक्का आने की प्रायिकता कितनी है?`,
          `There is 1 ace among 10 cards. One card is drawn. What is the probability of getting the ace?`, "1/10",
          `इक्का 1 है और कुल पत्ते 10 हैं, प्रायिकता 1/10 है।`)
      : D(`52 पत्तों में से एक पत्ता चुना जाता है। इक्का आने की प्रायिकता कितनी है?`,
          `One card is chosen from 52 cards. What is the probability of getting an ace?`, "1/13",
          `इक्के 4 हैं, प्रायिकता 4/52 = 1/13 है।`),
    (r, d) => small
      ? D(`12 पत्तों में 3 तस्वीर वाले पत्ते हैं। एक पत्ता निकालने पर तस्वीर वाला पत्ता आने की प्रायिकता कितनी है?`,
          `Three of 12 cards are picture cards. One card is drawn. What is the probability of getting a picture card?`, "1/4",
          `तस्वीर वाले पत्ते 3 हैं, प्रायिकता 3/12 = 1/4 है।`)
      : D(`ताश की गड्डी से एक पत्ता निकाला जाता है। तस्वीर वाला पत्ता आने की प्रायिकता कितनी है?`,
          `One card is drawn from a pack of playing cards. What is the probability of getting a face card?`, "3/13",
          `तस्वीर वाले पत्ते 12 हैं, प्रायिकता 12/52 = 3/13 है।`),
    (r, d) => small
      ? D(`12 पत्तों में 3 तस्वीर वाले पत्ते हैं। निकाला गया पत्ता तस्वीर वाला न होने की प्रायिकता कितनी है?`,
          `Three of 12 cards are picture cards. What is the probability that the card drawn is not a picture card?`, "3/4",
          `तस्वीर वाले न होने वाले पत्ते 9 हैं, प्रायिकता 9/12 = 3/4 है।`)
      : D(`52 पत्तों से एक पत्ता चुना जाता है। पत्ता तस्वीर वाला न होने की प्रायिकता कितनी है?`,
          `One card is chosen from 52 cards. What is the probability that it is not a face card?`, "10/13",
          `तस्वीर वाले पत्ते 12 हैं, बाकी 40 हैं, प्रायिकता 40/52 = 10/13 है।`),
    (r, d) => { if (small) return D(`एक सिक्का और एक पासा एक साथ उछाले जाते हैं। चित्त के साथ सम अंक आने की प्रायिकता कितनी है?`,
          `A coin and a die are tossed together. What is the probability of getting a head with an even number?`, "1/4",
          `कुल परिणाम 12 हैं और अनुकूल परिणाम 3 हैं, प्रायिकता 3/12 = 1/4 है।`);
      const sums: [number, number][] = [[5, 4], [6, 5], [7, 6], [8, 5], [9, 4], [10, 3]];
      const [s, fav] = pick(r, sums);
      return D(`दो पासे एक साथ फेंके जाते हैं। अंकों का योग ${s} आने की प्रायिकता कितनी है?`,
        `Two dice are thrown together. What is the probability that the sum of the numbers is ${s}?`, frac(fav, 36),
        `कुल परिणाम 36 हैं और योग ${s} के अनुकूल परिणाम ${fav} हैं, प्रायिकता ${fav}/36 = ${frac(fav, 36)} है।`); },
    (r, d) => small
      ? D(`दो सिक्के एक साथ उछाले जाते हैं। दोनों पर चित्त आने की प्रायिकता कितनी है?`,
          `Two coins are tossed together. What is the probability of getting heads on both?`, "1/4",
          `कुल परिणाम 4 हैं और दोनों चित्त वाला परिणाम 1 है, प्रायिकता 1/4 है।`)
      : D(`दो पासे फेंकने पर दोनों पर एक ही अंक आने की प्रायिकता कितनी है?`,
          `When two dice are thrown, what is the probability of getting the same number on both?`, "1/6",
          `एक ही अंक वाले परिणाम 6 हैं, प्रायिकता 6/36 = 1/6 है।`),
    (r, d) => { const k = ri(r, 1, 2);
      return D(`एक सिक्का दो बार उछाला जाता है। एक बार चित्त और एक बार पट्ट आने की प्रायिकता कितनी है?`,
        `A coin is tossed twice. What is the probability of getting one head and one tail?`, "1/2",
        `कुल परिणाम 4 हैं और अनुकूल परिणाम 2 हैं, प्रायिकता 2/4 = 1/2 है।`); },
    (r, d) => { const k = ri(r, 1, 2);
      return D(`सिक्का तीन बार उछालने पर तीनों बार चित्त आने की प्रायिकता कितनी है?`,
        `When a coin is tossed three times, what is the probability of getting heads all three times?`, "1/8",
        `कुल परिणाम 8 हैं और तीनों चित्त वाला परिणाम 1 है, प्रायिकता 1/8 है।`); },
    (r, d) => { const total = pick(r, [20, 25, 40, 50]); const heads = ri(r, 6, total - 6);
      return D(`सिक्का ${total} बार उछालने पर चित्त ${heads} बार आया। चित्त आने की प्रायोगिक प्रायिकता कितनी है?`,
        `A coin tossed ${total} times gave heads ${heads} times. What is the experimental probability of getting heads?`, frac(heads, total),
        `प्रायोगिक प्रायिकता ${heads}/${total} = ${frac(heads, total)} है।`); },
    (r, d) => { const total = pick(r, [30, 36, 60]); const six = ri(r, 3, 12);
      return D(`पासा ${total} बार फेंकने पर अंक 6 कुल ${six} बार आया। अंक 6 की प्रायोगिक प्रायिकता कितनी है?`,
        `A die thrown ${total} times showed the number 6 a total of ${six} times. What is the experimental probability of getting 6?`, frac(six, total),
        `प्रायोगिक प्रायिकता ${six}/${total} = ${frac(six, total)} है।`); },
    (r, d) => { const [p, q] = pick(r, [[2, 7], [3, 8], [4, 9], [5, 12], [3, 10]] as [number, number][]);
      return D(`एक घटना की प्रायिकता ${p}/${q} है। घटना न होने की प्रायिकता कितनी है?`,
        `The probability of an event is ${p}/${q}. What is the probability that the event does not happen?`, frac(q - p, q),
        `घटना न होने की प्रायिकता 1 − ${p}/${q} = ${frac(q - p, q)} है।`); },
    (r, d) => { const k = ri(r, 5, 6);
      return D(`पासे पर 6 या उससे छोटा अंक आने की प्रायिकता कितनी है?`,
        `What is the probability of getting a number 6 or smaller on a die?`, "1",
        `पासे के सभी 6 अंक 6 या उससे छोटे हैं, प्रायिकता 6/6 = 1 है।`); },
    (r, d) => { const k = ri(r, 7, 9);
      return D(`एक पासे पर अंक ${k} आने की प्रायिकता कितनी है?`,
        `What is the probability of getting the number ${k} on a die?`, "0",
        `पासे पर अंक ${k} होता ही नहीं, अनुकूल परिणाम 0 हैं, प्रायिकता 0 है।`); },
    (r, d) => { const total = pick(r, [6, 8, 10, 12]); const red = ri(r, 2, total - 3);
      return D(`घूमने वाले पहिए के ${total} बराबर भागों में ${red} भाग लाल हैं। सुई लाल भाग पर रुकने की प्रायिकता कितनी है?`,
        `A spinner has ${total} equal parts, of which ${red} parts are red. What is the probability that the pointer stops on a red part?`, frac(red, total),
        `लाल भाग ${red} हैं और कुल भाग ${total} हैं, प्रायिकता ${red}/${total} = ${frac(red, total)} है।`); },
    (r, d) => { const total = pick(r, [8, 10, 12]); const blue = ri(r, 2, 5);
      return D(`पहिए के ${total} बराबर भागों में ${blue} भाग नीले हैं। सुई नीले भाग पर न रुकने की प्रायिकता कितनी है?`,
        `A spinner has ${total} equal parts, of which ${blue} parts are blue. What is the probability that the pointer does not stop on a blue part?`, frac(total - blue, total),
        `नीले न होने वाले भाग ${total} − ${blue} = ${total - blue} हैं, प्रायिकता ${total - blue}/${total} = ${frac(total - blue, total)} है।`); },
    (r, d) => { const red = ri(r, 2, 5), blue = ri(r, 3, 6), add = ri(r, 2, 4 + d);
      const nr = red + add, total = nr + blue;
      return D(`थैले में ${red} लाल और ${blue} नीली गेंदें हैं। इसमें ${add} लाल गेंदें और डाल दी जाती हैं। अब लाल गेंद की प्रायिकता कितनी है?`,
        `A bag has ${red} red and ${blue} blue balls. ${add} more red balls are put into it. What is the probability of drawing a red ball now?`, frac(nr, total),
        `अब लाल गेंदें ${nr} और कुल गेंदें ${total} हैं, प्रायिकता ${nr}/${total} = ${frac(nr, total)} है।`); },
    (r, d) => { const red = ri(r, 3, 6), blue = ri(r, 5, 9), out = ri(r, 1, 3);
      const nb = blue - out, total = red + nb;
      return D(`डिब्बे में ${red} लाल और ${blue} नीली गेंदें हैं। ${out} नीली गेंदें निकाल ली जाती हैं। अब नीली गेंद निकलने की प्रायिकता कितनी है?`,
        `A box has ${red} red and ${blue} blue balls. ${out} blue balls are taken out. What is the probability of drawing a blue ball now?`, frac(nb, total),
        `अब नीली गेंदें ${nb} और कुल गेंदें ${total} हैं, प्रायिकता ${nb}/${total} = ${frac(nb, total)} है।`); },
    (r, d) => { const [p, q] = pick(r, [[3, 8], [2, 5], [5, 12], [4, 9]] as [number, number][]);
      const mult = ri(r, 2, 4), total = q * mult, fav = p * mult;
      return D(`किसी खेल में कुल परिणाम ${total} हैं और जीतने की संभावना ${p}/${q} है। जीत के अनुकूल परिणाम कितने हैं?`,
        `A game has ${total} outcomes in all and the chance of winning is ${p}/${q}. How many outcomes are favourable for winning?`, fav,
        `अनुकूल परिणाम ${total} × ${p} ÷ ${q} = ${fav} हैं।`); },
    (r, d) => { const [p, q] = pick(r, [[2, 9], [3, 10], [4, 15], [5, 18]] as [number, number][]);
      const mult = ri(r, 2, 3), fav = p * mult, total = q * mult;
      return D(`किसी घटना के अनुकूल परिणाम ${fav} हैं और घटना की संभावना ${p}/${q} है। कुल परिणाम कितने हैं?`,
        `An event has ${fav} favourable outcomes and its chance is ${p}/${q}. How many outcomes are there in all?`, total,
        `कुल परिणाम ${fav} × ${q} ÷ ${p} = ${total} हैं।`); },
    (r, d) => { const red = ri(r, 2, 5), blue = ri(r, 2, 5), green = ri(r, 3, 6 + d), total = red + blue + green;
      return D(`थैले में ${red} लाल, ${blue} नीली और ${green} हरी गेंदें हैं। लाल या नीली गेंद निकलने की प्रायिकता कितनी है?`,
        `A bag has ${red} red, ${blue} blue and ${green} green balls. What is the probability of drawing a red or a blue ball?`, frac(red + blue, total),
        `लाल और नीली गेंदें मिलकर ${red} + ${blue} = ${red + blue} हैं, प्रायिकता ${red + blue}/${total} = ${frac(red + blue, total)} है।`); },
    (r, d) => { const words: [string, number][] = [["ORANGE", 3], ["SCHOOL", 2], ["PENCIL", 2], ["TABLE", 2], ["MANGO", 2]];
      const [w, vowels] = pick(r, words);
      return D(`शब्द ${w} के अक्षरों में से एक अक्षर चुना जाता है। स्वर आने की प्रायिकता कितनी है?`,
        `One letter is chosen from the letters of the word ${w}. What is the probability that it is a vowel?`, frac(vowels, w.length),
        `शब्द में ${w.length} अक्षर हैं और स्वर ${vowels} हैं, प्रायिकता ${vowels}/${w.length} = ${frac(vowels, w.length)} है।`); },
    (r, d) => { const words: [string, number][] = [["BOOK", 2], ["CAT", 2], ["DOG", 2], ["FISH", 3], ["LAMP", 3]];
      const [w, cons] = pick(r, words);
      return D(`शब्द ${w} का एक अक्षर बिना देखे चुना जाता है। व्यंजन आने की प्रायिकता कितनी है?`,
        `One letter of the word ${w} is chosen without looking. What is the probability that it is a consonant?`, frac(cons, w.length),
        `शब्द में ${w.length} अक्षर हैं और व्यंजन ${cons} हैं, प्रायिकता ${cons}/${w.length} = ${frac(cons, w.length)} है।`); },
    (r, d) => { const [a, b] = pick(r, [[2, 5], [2, 4], [3, 6], [1, 4]] as [number, number][]);
      const fav = b - a + 1;
      return D(`पासे पर ${a} से ${b} तक का कोई अंक आने की प्रायिकता कितनी है?`,
        `What is the probability of getting a number from ${a} to ${b} on a die?`, frac(fav, 6),
        `${a} से ${b} तक के अंक ${fav} हैं, प्रायिकता ${fav}/6 = ${frac(fav, 6)} है।`); },
    // Batch B point 8/9: pura-MCQ DPP 50 aur Test 100 me pattern
    // dohraav kam — prayikta ke aur alag dhaanche.
    (r, d) => { return D(`पासा फेंकने पर 6 का गुणनखंड आने की प्रायिकता कितनी है?`,
        `What is the probability of getting a factor of 6 on a die?`, frac(4, 6),
        `6 के गुणनखंड 1, 2, 3, 6 हैं, प्रायिकता 4/6 = ${frac(4, 6)} है।`); },
    (r, d) => { return D(`एक पासे पर भाज्य संख्या आने की प्रायिकता कितनी है?`,
        `What is the probability of getting a composite number on a die?`, frac(2, 6),
        `भाज्य संख्याएँ 4 और 6 हैं, प्रायिकता 2/6 = ${frac(2, 6)} है।`); },
    (r, d) => { return D(`पासे पर पूर्ण वर्ग संख्या आने की प्रायिकता कितनी है?`,
        `What is the probability of getting a perfect square number on a die?`, frac(2, 6),
        `पूर्ण वर्ग 1 और 4 हैं, प्रायिकता 2/6 = ${frac(2, 6)} है।`); },
    (r, d) => { return D(`दो सिक्के उछालने पर दोनों पट्ट आने की प्रायिकता कितनी है?`,
        `Two coins are tossed. What is the probability of getting tails on both?`, frac(1, 4),
        `कुल परिणाम 4 हैं, दोनों पट्ट का परिणाम 1 है, प्रायिकता 1/4 है।`); },
    (r, d) => { return D(`सिक्का तीन बार उछालने पर ठीक दो बार चित्त आने की प्रायिकता कितनी है?`,
        `A coin is tossed three times. What is the probability of getting heads exactly twice?`, frac(3, 8),
        `कुल परिणाम 8 हैं, ठीक दो चित्त के परिणाम 3 हैं, प्रायिकता 3/8 है।`); },
    (r, d) => { const red = ri(r, 2, 6), blue = ri(r, 2, 6), green = ri(r, 2, 5), total = red + blue + green;
      return D(`थैले में ${red} लाल और ${blue} नीली गेंदें थीं। इसमें ${green} हरी गेंदें और डाल दी गईं। अब लाल गेंद निकलने की प्रायिकता कितनी है?`,
        `A bag had ${red} red and ${blue} blue balls. ${green} green balls are added. What is the probability of drawing a red ball now?`, frac(red, total),
        `कुल गेंदें ${total} हैं, लाल गेंदें ${red} हैं, प्रायिकता ${red}/${total} = ${frac(red, total)} है।`); },
    (r, d) => { const n = pick(r, [15, 21, 25, 31]); const odd = (n + 1) / 2;
      return D(`1 से ${n} तक के कार्डों में से एक कार्ड निकाला जाता है। विषम संख्या वाले कार्ड की प्रायिकता कितनी है?`,
        `One card is drawn from cards numbered 1 to ${n}. What is the probability that it has an odd number?`, frac(odd, n),
        `विषम संख्याएँ ${odd} हैं, प्रायिकता ${odd}/${n} = ${frac(odd, n)} है।`); },
    (r, d) => { const [n, primes] = pick(r, [[10, 4], [12, 5], [15, 6], [20, 8]] as [number, number][]);
      return D(`1 से ${n} तक की संख्याओं में से एक संख्या चुनी जाती है। अभाज्य संख्या चुने जाने की प्रायिकता कितनी है?`,
        `One number is chosen from 1 to ${n}. What is the probability that it is a prime number?`, frac(primes, n),
        `1 से ${n} तक अभाज्य संख्याएँ ${primes} हैं, प्रायिकता ${primes}/${n} = ${frac(primes, n)} है।`); },
    (r, d) => { const [n, sq] = pick(r, [[25, 5], [36, 6], [49, 7]] as [number, number][]);
      return D(`1 से ${n} तक के कार्डों में से एक कार्ड चुना जाता है। पूर्ण वर्ग संख्या वाले कार्ड की प्रायिकता कितनी है?`,
        `One card is chosen from cards numbered 1 to ${n}. What is the probability that it has a perfect square number?`, frac(sq, n),
        `पूर्ण वर्ग ${sq} हैं, प्रायिकता ${sq}/${n} = ${frac(sq, n)} है।`); },
    (r, d) => { const total = pick(r, [12, 16, 20, 24]), k = pick(r, [3, 4]); const fav = total / k;
      return D(`घूमने वाले पहिए पर 1 से ${total} तक की संख्याएँ लिखी हैं। सुई ${k} के गुणज पर रुकने की प्रायिकता कितनी है?`,
        `A spinner has numbers 1 to ${total}. What is the probability that it stops on a multiple of ${k}?`, frac(fav, total),
        `${k} के गुणज ${fav} हैं, प्रायिकता ${fav}/${total} = ${frac(fav, total)} है।`); },
    (r, d) => { const boys = ri(r, 12, 24), girls = ri(r, 10, 22), total = boys + girls;
      return D(`कक्षा में ${boys} लड़के और ${girls} लड़कियाँ हैं। बिना देखे एक विद्यार्थी चुनने पर लड़की चुने जाने की प्रायिकता कितनी है?`,
        `A class has ${boys} boys and ${girls} girls. One student is chosen at random. What is the probability that it is a girl?`, frac(girls, total),
        `कुल विद्यार्थी ${total} हैं, लड़कियाँ ${girls} हैं, प्रायिकता ${girls}/${total} = ${frac(girls, total)} है।`); },
    (r, d) => { const total = pick(r, [40, 50, 60, 80]), bad = pick(r, [4, 5, 8, 10]); const good = total - bad;
      return D(`एक डिब्बे में ${total} बल्ब हैं, जिनमें ${bad} खराब हैं। एक बल्ब निकालने पर अच्छा बल्ब मिलने की प्रायिकता कितनी है?`,
        `A box has ${total} bulbs, of which ${bad} are defective. One bulb is drawn. What is the probability that it is good?`, frac(good, total),
        `अच्छे बल्ब ${good} हैं, प्रायिकता ${good}/${total} = ${frac(good, total)} है।`); },
    (r, d) => { const total = pick(r, [100, 200, 500]), prize = pick(r, [5, 10, 20]);
      return D(`लॉटरी के ${total} टिकटों में ${prize} टिकटों पर इनाम है। एक टिकट लेने पर इनाम मिलने की प्रायिकता कितनी है?`,
        `Out of ${total} lottery tickets, ${prize} tickets have a prize. What is the probability of getting a prize on one ticket?`, frac(prize, total),
        `इनाम वाले टिकट ${prize} हैं, प्रायिकता ${prize}/${total} = ${frac(prize, total)} है।`); },
    (r, d) => { const [p, q] = pick(r, [[1, 4], [3, 10], [2, 5], [7, 20]] as [number, number][]);
      const pct = (p / q) * 100;
      return D(`किसी घटना की प्रायिकता ${p}/${q} है। इसे प्रतिशत में कितना लिखा जाएगा?`,
        `The probability of an event is ${p}/${q}. What is it as a percentage?`, `${pct}%`,
        `${p}/${q} × 100 = ${pct}%, इसलिए प्रायिकता ${pct}% है।`); },
    (r, d) => { const pct = pick(r, [20, 30, 40, 60, 75]);
      return D(`बारिश होने की संभावना ${pct}% है। बारिश न होने की संभावना कितने प्रतिशत है?`,
        `The chance of rain is ${pct}%. What is the percentage chance that it does not rain?`, `${100 - pct}%`,
        `बारिश न होने की संभावना 100% − ${pct}% = ${100 - pct}% है।`); },
    (r, d) => { const trials = pick(r, [60, 120, 180, 300]);
      return D(`एक पासा ${trials} बार फेंका जाए तो अंक 6 लगभग कितनी बार आने की उम्मीद है?`,
        `If a die is thrown ${trials} times, about how many times is the number 6 expected?`, trials / 6,
        `अंक 6 की प्रायिकता 1/6 है, उम्मीद ${trials} × 1/6 = ${trials / 6} बार है।`); },
    (r, d) => { const total = pick(r, [50, 80, 100]), hit = ri(r, 12, 34); const miss = total - hit;
      return D(`एक खेल ${total} बार खेला गया और जीत ${hit} बार मिली। हार की प्रायोगिक प्रायिकता कितनी है?`,
        `A game was played ${total} times and won ${hit} times. What is the experimental probability of losing?`, frac(miss, total),
        `हार ${miss} बार हुई, प्रायोगिक प्रायिकता ${miss}/${total} = ${frac(miss, total)} है।`); },
    (r, d) => { const n = pick(r, [30, 36, 42, 60]); const fav = n / 6;
      return D(`1 से ${n} तक की संख्याओं में से एक संख्या चुनी जाती है। वह संख्या 2 और 3 दोनों से विभाज्य होने की प्रायिकता कितनी है?`,
        `One number is chosen from 1 to ${n}. What is the probability that it is divisible by both 2 and 3?`, frac(fav, n),
        `2 और 3 दोनों से विभाज्य संख्याएँ ${fav} हैं, प्रायिकता ${fav}/${n} = ${frac(fav, n)} है।`); },
    (r, d) => { const [w, ch, cnt] = pick(r, [["BALLOON", "L", 2], ["LETTER", "T", 2], ["BANANA", "A", 3], ["SCHOOL", "O", 2]] as [string, string, number][]);
      return D(`शब्द ${w} के अक्षरों में से एक अक्षर चुना जाता है। अक्षर ${ch} आने की प्रायिकता कितनी है?`,
        `One letter is chosen from the letters of the word ${w}. What is the probability of getting the letter ${ch}?`, frac(cnt, w.length),
        `अक्षर ${ch} शब्द में ${cnt} बार आया है, कुल अक्षर ${w.length} हैं, प्रायिकता ${cnt}/${w.length} = ${frac(cnt, w.length)} है।`); },
    (r, d) => { const red = ri(r, 5, 9), blue = ri(r, 3, 7), out = ri(r, 1, 3);
      const nr = red - out, total = nr + blue;
      return D(`थैले में ${red} लाल और ${blue} नीली गेंदें हैं। ${out} लाल गेंदें निकाल ली जाती हैं। अब नीली गेंद निकलने की प्रायिकता कितनी है?`,
        `A bag has ${red} red and ${blue} blue balls. ${out} red balls are taken out. What is the probability of drawing a blue ball now?`, frac(blue, total),
        `अब कुल गेंदें ${total} हैं, नीली गेंदें ${blue} हैं, प्रायिकता ${blue}/${total} = ${frac(blue, total)} है।`); },
    (r, d) => { const red = ri(r, 2, 6), blue = red + ri(r, 2, 6); const add = blue - red;
      return D(`थैले में ${red} लाल और ${blue} नीली गेंदें हैं। लाल गेंद की प्रायिकता आधी करने के लिए कितनी लाल गेंदें और डालनी होंगी?`,
        `A bag has ${red} red and ${blue} blue balls. How many more red balls must be added so that the probability of a red ball becomes one half?`, add,
        `लाल और नीली गेंदें बराबर होनी चाहिए, इसलिए ${blue} − ${red} = ${add} लाल गेंदें और डालनी होंगी।`); },
    (r, d) => { return D(`एक सिक्का और एक पासा एक साथ उछाले जाते हैं। चित्त के साथ विषम अंक आने की प्रायिकता कितनी है?`,
        `A coin and a die are tossed together. What is the probability of heads with an odd number?`, frac(3, 12),
        `कुल परिणाम 12 हैं, चित्त के साथ विषम अंक के परिणाम 3 हैं, प्रायिकता 3/12 = ${frac(3, 12)} है।`); },
    (r, d) => { const total = pick(r, [8, 10, 12, 16]), red = ri(r, 2, 6);
      return D(`घूमने वाले पहिए के ${total} बराबर भागों में लाल भाग पर रुकने की प्रायिकता ${frac(red, total)} है। पहिए में लाल भाग कितने हैं?`,
        `A spinner has ${total} equal parts and the probability of stopping on red is ${frac(red, total)}. How many parts are red?`, red,
        `लाल भाग = ${total} × ${frac(red, total)} = ${red} हैं।`); },
    (r, d) => { const [p, q] = pick(r, [[2, 5], [3, 8], [5, 12], [4, 9]] as [number, number][]);
      const mult = ri(r, 3, 6), total = q * mult, red = p * mult, blue = total - red;
      return D(`थैले में कुल ${total} गेंदें हैं और लाल गेंद निकलने की प्रायिकता ${p}/${q} है। थैले में नीली गेंदें कितनी हैं?`,
        `A bag has ${total} balls in all and the probability of drawing a red ball is ${p}/${q}. How many blue balls are in the bag?`, blue,
        `लाल गेंदें ${total} × ${p} ÷ ${q} = ${red} हैं, नीली गेंदें ${total} − ${red} = ${blue} हैं।`); },
  ];

  const power: TestTemplate[] = [
    (r, d) => { const a = ri(r, 2, small ? 5 : 9), b = ri(r, 2, small ? 3 : 3 + Math.min(2, d - 1));
      return D(`${a}${sup(b)} का मान कितना है?`,
        `What is the value of ${a}${sup(b)}?`, a ** b,
        `${a} को ${b} बार गुणा करने पर ${a ** b} मिलता है।`); },
    (r, d) => { const k = ri(r, 2, small ? 4 : 6);
      return D(`10${sup(k)} को साधारण संख्या में लिखने पर मान कितना होगा?`,
        `What is the value of 10${sup(k)} written as an ordinary number?`, 10 ** k,
        `10${sup(k)} में 1 के बाद ${k} शून्य आते हैं, मान ${10 ** k} है।`); },
    (r, d) => { const a = ri(r, 2, small ? 5 : 9), b = ri(r, 2, 4 + d), c = ri(r, 2, 4 + d);
      return D(`${a}${sup(b)} × ${a}${sup(c)} को ${a} की एक घात के रूप में लिखने पर घातांक कितना होगा?`,
        `When ${a}${sup(b)} × ${a}${sup(c)} is written as a single power of ${a}, what is the exponent?`, b + c,
        `एक ही आधार की घातों के गुणन में घातांक जुड़ते हैं, ${b} + ${c} = ${b + c}।`); },
    (r, d) => { const a = ri(r, 2, small ? 5 : 9), c = ri(r, 1, 3 + d), b = c + ri(r, 1, 4);
      return D(`${a}${sup(b)} ÷ ${a}${sup(c)} को ${a} की एक घात के रूप में लिखने पर घातांक कितना होगा?`,
        `When ${a}${sup(b)} ÷ ${a}${sup(c)} is written as a single power of ${a}, what is the exponent?`, b - c,
        `भाग में घातांक घटते हैं, ${b} − ${c} = ${b - c}।`); },
    (r, d) => { const a = ri(r, 2, small ? 4 : 8), b = ri(r, 2, 3 + d), c = ri(r, 2, 3);
      return D(`(${a}${sup(b)})${sup(c)} को ${a} की एक घात के रूप में लिखने पर घातांक कितना होगा?`,
        `When (${a}${sup(b)})${sup(c)} is written as a single power of ${a}, what is the exponent?`, b * c,
        `घात की घात में घातांक गुणा होते हैं, ${b} × ${c} = ${b * c}।`); },
    (r, d) => { const a = ri(r, 2, small ? 9 : 25);
      return D(`${a}⁰ का मान कितना है?`,
        `What is the value of ${a}⁰?`, 1,
        `शून्य से अलग किसी भी संख्या की घात शून्य का मान 1 होता है।`); },
    (r, d) => { const a = ri(r, 3, small ? 15 : 60);
      return D(`${a}¹ का मान कितना है?`,
        `What is the value of ${a}¹?`, a,
        `किसी संख्या की घात एक का मान वही संख्या ${a} होता है।`); },
    (r, d) => { const pairs: [number, number, number, number][] = small
        ? [[2, 3, 3, 2], [2, 4, 3, 2], [3, 2, 2, 3]] : [[2, 5, 3, 3], [3, 3, 5, 2], [2, 7, 4, 3], [5, 3, 3, 4]];
      const [a, b, c, e] = pick(r, pairs); const big = Math.max(a ** b, c ** e);
      return D(`${a}${sup(b)} और ${c}${sup(e)} में बड़ी संख्या का मान कितना है?`,
        `What is the value of the larger number among ${a}${sup(b)} and ${c}${sup(e)}?`, big,
        `${a}${sup(b)} का मान ${a ** b} और ${c}${sup(e)} का मान ${c ** e} है, बड़ी संख्या ${big} है।`); },
    (r, d) => { const a = pick(r, small ? [2, 3, 5] : [2, 3, 4, 5, 6]); const b = ri(r, 2, small ? 4 : 6);
      return D(`${a} की किस घात का मान ${a ** b} है?`,
        `Which power of ${a} has the value ${a ** b}?`, b,
        `${a} को ${b} बार गुणा करने पर ${a ** b} मिलता है, घातांक ${b} है।`); },
    (r, d) => { const a = ri(r, 2, small ? 6 : 12), b = pick(r, small ? [2, 3] : [2, 3, 4]);
      return D(`किस संख्या की घात ${b} का मान ${a ** b} है?`,
        `Which number raised to the power ${b} gives ${a ** b}?`, a,
        `${a} को ${b} बार गुणा करने पर ${a ** b} मिलता है, आधार ${a} है।`); },
    (r, d) => { const a = ri(r, 2, small ? 3 : 5), b = ri(r, 1, 3), c = ri(r, 1, 3);
      return D(`एक ही आधार वाली घातों ${a}${sup(b)} और ${a}${sup(c)} के गुणनफल का मान कितना है?`,
        `What is the value of the product of the same-base powers ${a}${sup(b)} and ${a}${sup(c)}?`, a ** (b + c),
        `घातांक जोड़ने पर ${a}${sup(b + c)} मिलता है, जिसका मान ${a ** (b + c)} है।`); },
    (r, d) => { const a = ri(r, 2, small ? 4 : 6), c = ri(r, 1, 3), b = c + ri(r, 1, 3);
      return D(`${a}${sup(b)} ÷ ${a}${sup(c)} का मान कितना है?`,
        `What is the value of ${a}${sup(b)} ÷ ${a}${sup(c)}?`, a ** (b - c),
        `घातांक घटाने पर ${a}${sup(b - c)} मिलता है, जिसका मान ${a ** (b - c)} है।`); },
    (r, d) => { const a = ri(r, 2, 4), b = ri(r, 2, small ? 3 : 5), c = pick(r, small ? [2] : [2, 3]);
      return D(`(${a} × ${b})${sup(c)} का मान कितना है?`,
        `What is the value of (${a} × ${b})${sup(c)}?`, (a * b) ** c,
        `पहले ${a} × ${b} = ${a * b} है, फिर ${a * b} की घात ${c} का मान ${(a * b) ** c} है।`); },
    (r, d) => { const a = ri(r, 2, small ? 4 : 6), b = ri(r, 2, 3), c = ri(r, 1, 2);
      return D(`${a}${sup(b)} और ${a}${sup(c)} के योग का मान कितना है?`,
        `What is the sum of ${a}${sup(b)} and ${a}${sup(c)}?`, a ** b + a ** c,
        `${a}${sup(b)} का मान ${a ** b} और ${a}${sup(c)} का मान ${a ** c} है, योग ${a ** b} + ${a ** c} = ${a ** b + a ** c} है।`); },
    (r, d) => { const a = ri(r, 2, small ? 4 : 7), b = ri(r, 3, small ? 3 : 4), c = ri(r, 1, 2);
      return D(`${a}${sup(b)} में से ${a}${sup(c)} घटाने पर मान कितना बचेगा?`,
        `What remains when ${a}${sup(c)} is subtracted from ${a}${sup(b)}?`, a ** b - a ** c,
        `${a}${sup(b)} का मान ${a ** b} और ${a}${sup(c)} का मान ${a ** c} है, अंतर ${a ** b} − ${a ** c} = ${a ** b - a ** c} है।`); },
    (r, d) => { const a = pick(r, [2, 3, 7, 8]); const b = ri(r, small ? 2 : 5, small ? 6 : 12 + d);
      return D(`${a}${sup(b)} के इकाई स्थान का अंक कितना है?`,
        `What is the units digit of ${a}${sup(b)}?`, (a ** b) % 10,
        `${a} की घातों के इकाई अंक एक क्रम में दोहराते हैं, ${a}${sup(b)} का इकाई अंक ${(a ** b) % 10} है।`); },
    (r, d) => { const c = ri(r, 2, 9), k = ri(r, small ? 2 : 3, small ? 4 : 7);
      return D(`संख्या ${c * 10 ** k} को ${c} × 10 की घात के रूप में लिखने पर घातांक कितना होगा?`,
        `When the number ${c * 10 ** k} is written as ${c} times a power of 10, what is the exponent?`, k,
        `${c * 10 ** k} में ${c} के बाद ${k} शून्य हैं, घातांक ${k} है।`); },
    (r, d) => { const c = ri(r, 2, 9), k = ri(r, 2, small ? 4 : 6);
      return D(`${c} × 10${sup(k)} को साधारण संख्या में लिखने पर मान कितना होगा?`,
        `What is the value of ${c} × 10${sup(k)} written as an ordinary number?`, c * 10 ** k,
        `10${sup(k)} का मान ${10 ** k} है, इसलिए गुणनफल ${c} × ${10 ** k} = ${c * 10 ** k} है।`); },
    (r, d) => { const [a, b] = pick(r, [[1, 2], [2, 3], [3, 4], [1, 3]] as [number, number][]);
      const c = small ? 2 : pick(r, [2, 3]);
      return D(`(${a}/${b})${sup(c)} का मान कितना है?`,
        `What is the value of (${a}/${b})${sup(c)}?`, frac(a ** c, b ** c),
        `अंश और हर दोनों की घात ${c} लेने पर ${a ** c}/${b ** c} = ${frac(a ** c, b ** c)} मिलता है।`); },
    (r, d) => { const a = ri(r, 2, small ? 5 : 9), b = ri(r, 2, small ? 3 : 4);
      return D(`${a}${sup(b)} का व्युत्क्रम कितना है?`,
        `What is the reciprocal of ${a}${sup(b)}?`, frac(1, a ** b),
        `${a}${sup(b)} का मान ${a ** b} है, उसका व्युत्क्रम 1/${a ** b} है।`); },
    (r, d) => { const a = ri(r, 2, small ? 3 : 5);
      return D(`(${a}²)³ का मान कितना है?`,
        `What is the value of (${a}²)³?`, a ** 6,
        `घातांक गुणा करने पर ${a}${sup(6)} मिलता है, जिसका मान ${a ** 6} है।`); },
    (r, d) => { const b = ri(r, 3, 6 + d), c = ri(r, 2, 5), e = ri(r, 1, 3);
      return D(`2${sup(b)} × 2${sup(c)} ÷ 2${sup(e)} को 2 की एक घात के रूप में लिखने पर घातांक कितना होगा?`,
        `When 2${sup(b)} × 2${sup(c)} ÷ 2${sup(e)} is written as a single power of 2, what is the exponent?`, b + c - e,
        `घातांक ${b} + ${c} − ${e} = ${b + c - e} होगा।`); },
    (r, d) => { const triples: [number, number, number, number][] = [[2, 6, 4, 3], [3, 4, 9, 2], [2, 4, 4, 2], [5, 2, 25, 1], [2, 9, 8, 3]];
      const [a, b, c, e] = pick(r, small ? triples.slice(2, 4) : triples);
      return D(`${a}${sup(b)} और ${c} की एक घात बराबर हैं। ${c} की वह घात कितनी है?`,
        `${a}${sup(b)} is equal to a power of ${c}. What is that power of ${c}?`, e,
        `दोनों का मान ${a ** b} है और ${c} को ${e} बार गुणा करने पर ${c ** e} मिलता है।`); },
    (r, d) => { const a = pick(r, [2, 3]), b = a === 2 ? 3 : 2;
      return D(`${a}${sup(b)} × ${b}${sup(a)} का मान कितना है?`,
        `What is the value of ${a}${sup(b)} × ${b}${sup(a)}?`, (a ** b) * (b ** a),
        `${a}${sup(b)} का मान ${a ** b} और ${b}${sup(a)} का मान ${b ** a} है, गुणनफल ${a ** b} × ${b ** a} = ${(a ** b) * (b ** a)} है।`); },
    (r, d) => { const a = ri(r, 2, 5), b = ri(r, 1, 4), c = pick(r, small ? [2] : [2, 3]);
      return D(`(${a} + ${b})${sup(c)} का मान कितना है?`,
        `What is the value of (${a} + ${b})${sup(c)}?`, (a + b) ** c,
        `पहले ${a} + ${b} = ${a + b} है, फिर ${a + b} की घात ${c} का मान ${(a + b) ** c} है।`); },
    (r, d) => { const b = ri(r, 1, 4), diff = ri(r, 2, small ? 5 : 8), a = b + diff, c = pick(r, small ? [2] : [2, 3]);
      return D(`(${a} − ${b})${sup(c)} का मान कितना है?`,
        `What is the value of (${a} − ${b})${sup(c)}?`, diff ** c,
        `पहले ${a} − ${b} = ${diff} है, फिर ${diff} की घात ${c} का मान ${diff ** c} है।`); },
    (r, d) => { const a = ri(r, 2, small ? 4 : 7), b = ri(r, 2, small ? 3 : 4);
      return D(`${a}${sup(b)} का मान ${a ** b} है। ${a}${sup(b + 1)} का मान कितना होगा?`,
        `The value of ${a}${sup(b)} is ${a ** b}. What is the value of ${a}${sup(b + 1)}?`, a ** (b + 1),
        `घातांक एक बढ़ने पर मान ${a} गुना होता है, ${a ** b} × ${a} = ${a ** (b + 1)}।`); },
    (r, d) => { const a = ri(r, 2, small ? 4 : 7), b = ri(r, 3, small ? 4 : 5);
      return D(`${a}${sup(b)} का मान ${a ** b} है। ${a}${sup(b - 1)} का मान कितना होगा?`,
        `The value of ${a}${sup(b)} is ${a ** b}. What is the value of ${a}${sup(b - 1)}?`, a ** (b - 1),
        `घातांक एक घटने पर मान ${a} से भाग होता है, ${a ** b} ÷ ${a} = ${a ** (b - 1)}।`); },
    (r, d) => { const a = ri(r, 2, small ? 5 : 9), b = ri(r, 2, 4 + d), c = ri(r, 2, 4);
      return D(`${a}${sup(b)} को किसी संख्या की घात ${c} से गुणा करने पर ${a}${sup(b + c)} मिलता है। वह संख्या कितनी है?`,
        `Multiplying ${a}${sup(b)} by the power ${c} of some number gives ${a}${sup(b + c)}. What is that number?`, a,
        `एक ही आधार होने पर घातांक जुड़ते हैं, इसलिए वह संख्या आधार ${a} ही है।`); },
    (r, d) => { const k = ri(r, 2, small ? 3 : 6);
      return D(`2${sup(k)} × 5${sup(k)} के मान में शून्य कितने हैं?`,
        `How many zeros are there in the value of 2${sup(k)} × 5${sup(k)}?`, k,
        `गुणनफल 10${sup(k)} है, इसमें ${k} शून्य हैं।`); },
    (r, d) => { const e = ri(r, 1, 3), b = e + ri(r, 1, small ? 2 : 4);
      return D(`10${sup(b)}, 10${sup(e)} से कितने गुना बड़ा है?`,
        `How many times larger is 10${sup(b)} than 10${sup(e)}?`, 10 ** (b - e),
        `भाग देने पर 10${sup(b - e)} मिलता है, जिसका मान ${10 ** (b - e)} है।`); },
    (r, d) => { const a = ri(r, 2, small ? 4 : 6), e = ri(r, 1, 3), b = e + ri(r, 1, 3);
      return D(`${a}${sup(b)}, ${a}${sup(e)} से कितने गुना बड़ा है?`,
        `How many times larger is ${a}${sup(b)} than ${a}${sup(e)}?`, a ** (b - e),
        `भाग देने पर ${a}${sup(b - e)} मिलता है, जिसका मान ${a ** (b - e)} है।`); },
    (r, d) => { const a = ri(r, 2, small ? 4 : 6), k = ri(r, 3, small ? 3 : 5);
      const expr = Array(k).fill(a).join(" × ");
      return D(`${expr} का मान कितना है?`,
        `What is the value of ${expr}?`, a ** k,
        `${a} को ${k} बार गुणा करने पर ${a ** k} मिलता है।`); },
    (r, d) => { const s = pick(r, [3, 5, 10, 20]), h = ri(r, 2, small ? 3 : 5);
      return D(`एक बर्तन में शुरू में ${s} जीवाणु हैं और हर घंटे उनकी संख्या दोगुनी हो जाती है। ${h} घंटे बाद जीवाणु कितने होंगे?`,
        `A vessel starts with ${s} bacteria and their number doubles every hour. How many bacteria will there be after ${h} hours?`, s * 2 ** h,
        `संख्या ${s} × 2${sup(h)} = ${s * 2 ** h} होगी।`); },
    (r, d) => { const k = ri(r, 2, small ? 4 : 7);
      return D(`एक कागज़ को ${k} बार आधा मोड़ने पर परतें कितनी हो जाएँगी?`,
        `A sheet of paper is folded in half ${k} times. How many layers will there be?`, 2 ** k,
        `हर मोड़ पर परतें दोगुनी होती हैं, कुल परतें 2${sup(k)} = ${2 ** k} होंगी।`); },
    (r, d) => { const [a, b] = pick(r, [[3, 2], [4, 3], [5, 2], [3, 1]] as [number, number][]);
      const c = small ? 2 : pick(r, [2, 3]);
      return D(`भिन्न ${a}/${b} की घात ${c} का मान कितना है?`,
        `What is the value of the fraction ${a}/${b} raised to the power ${c}?`, frac(a ** c, b ** c),
        `अंश और हर की घात ${c} लेने पर ${a ** c}/${b ** c} = ${frac(a ** c, b ** c)} मिलता है।`); },
    (r, d) => { const a = ri(r, 2, small ? 3 : 4), b = ri(r, 2, 3), c = pick(r, small ? [2] : [2, 3]);
      return D(`(${a}${sup(b)})${sup(c)} को पूरा हल करने पर मान कितना आएगा?`,
        `What value do we get on fully evaluating (${a}${sup(b)})${sup(c)}?`, a ** (b * c),
        `घातांक गुणा करने पर ${a}${sup(b * c)} मिलता है, जिसका मान ${a ** (b * c)} है।`); },
    (r, d) => { const b = ri(r, small ? 2 : 5, small ? 7 : 15);
      return D(`9${sup(b)} के इकाई अंक का मान कितना है?`,
        `What is the units digit of 9${sup(b)}?`, b % 2 === 1 ? 9 : 1,
        `9 की विषम घात का इकाई अंक 9 और सम घात का इकाई अंक 1 होता है, यहाँ इकाई अंक ${b % 2 === 1 ? 9 : 1} है।`); },
    (r, d) => { const k = ri(r, 2, small ? 3 : 5);
      const terms = Array.from({ length: k + 1 }, (_, i) => `2${sup(i)}`).join(" + ");
      return D(`${terms} का योग कितना है?`,
        `What is the sum of ${terms}?`, 2 ** (k + 1) - 1,
        `मान जोड़ने पर योग ${2 ** (k + 1) - 1} आता है।`); },
    (r, d) => { const a = ri(r, 2, small ? 6 : 12), b = ri(r, 2, small ? 3 : 5);
      return D(`${a}${sup(b)} में आधार और घातांक का योग कितना है?`,
        `In ${a}${sup(b)}, what is the sum of the base and the exponent?`, a + b,
        `आधार ${a} और घातांक ${b} है, योग ${a} + ${b} = ${a + b} है।`); },
  ];

  const square: TestTemplate[] = [
    (r, d) => { const n = ri(r, 6, small ? 15 : 15 + up(d) * 3);
      return D(`${n} का वर्ग कितना है?`,
        `What is the square of ${n}?`, n * n,
        `${n} × ${n} = ${n * n} है।`); },
    (r, d) => { const n = ri(r, 7, small ? 16 : 16 + up(d) * 3);
      return D(`${n * n} का वर्गमूल कितना है?`,
        `What is the square root of ${n * n}?`, n,
        `${n} × ${n} = ${n * n} है, इसलिए वर्गमूल ${n} है।`); },
    (r, d) => { const n = pick(r, small ? [20, 30, 40] : [30, 40, 50, 60, 70]);
      return D(`${n} का वर्ग निकालने पर मान कितना आएगा?`,
        `What value do we get on squaring ${n}?`, n * n,
        `${n} × ${n} = ${n * n} है।`); },
    (r, d) => { const n = pick(r, small ? [20, 30, 40] : [40, 50, 60, 80]);
      return D(`${n * n} का वर्गमूल निकालने पर मान कितना आएगा?`,
        `What value do we get on finding the square root of ${n * n}?`, n,
        `${n} × ${n} = ${n * n} है, इसलिए वर्गमूल ${n} है।`); },
    (r, d) => { const n = ri(r, 13, small ? 39 : 99);
      return D(`${n}² के इकाई स्थान का अंक कितना है?`,
        `What is the units digit of ${n}²?`, (n * n) % 10,
        `इकाई अंक ${n % 10} के वर्ग का इकाई अंक ${(n * n) % 10} है।`); },
    (r, d) => { const m = ri(r, 6, small ? 12 : 20), n = m * m + ri(r, 1, 2 * m);
      return D(`√${n} किन दो क्रमागत पूर्ण संख्याओं के बीच है, उनमें छोटी संख्या कितनी है?`,
        `The square root of ${n} lies between two consecutive whole numbers. What is the smaller of those numbers?`, m,
        `${m}² का मान ${m * m} और ${m + 1}² का मान ${(m + 1) * (m + 1)} है, छोटी संख्या ${m} है।`); },
    (r, d) => { const m = ri(r, 7, small ? 14 : 24), n = m * m + ri(r, 1, 2 * m);
      return D(`${n} से बड़ी सबसे छोटी पूर्ण वर्ग संख्या कितनी है?`,
        `What is the smallest perfect square number greater than ${n}?`, (m + 1) * (m + 1),
        `${m}² का मान ${m * m} है जो ${n} से छोटा है, अगला वर्ग ${m + 1}² = ${(m + 1) * (m + 1)} है।`); },
    (r, d) => { const m = ri(r, 8, small ? 15 : 25), k = ri(r, 1, 2 * m - 2), n = m * m - k;
      return D(`${n} में सबसे छोटी कौन-सी संख्या जोड़ने पर पूर्ण वर्ग बनेगा, वह संख्या कितनी है?`,
        `What is the smallest number that must be added to ${n} to make it a perfect square?`, k,
        `${n} + ${k} = ${m * m} है और ${m * m} पूर्ण वर्ग है।`); },
    (r, d) => { const m = ri(r, 8, small ? 15 : 25), k = ri(r, 1, 2 * m), n = m * m + k;
      return D(`${n} में से सबसे छोटी कौन-सी संख्या घटाने पर पूर्ण वर्ग बनेगा, वह संख्या कितनी है?`,
        `What is the smallest number that must be subtracted from ${n} to make it a perfect square?`, k,
        `${n} − ${k} = ${m * m} है और ${m * m} पूर्ण वर्ग है।`); },
    (r, d) => { const a = ri(r, 4, small ? 9 : 14), b = a + ri(r, 3, 6 + d);
      return D(`${a}² और ${b}² के बीच पूर्ण वर्ग संख्याएँ कितनी हैं?`,
        `How many perfect square numbers lie between ${a}² and ${b}²?`, b - a - 1,
        `बीच के वर्ग ${a + 1}² से ${b - 1}² तक हैं, कुल ${b - a - 1} हैं।`); },
    (r, d) => { const s = ri(r, 6, small ? 15 : 28);
      return D(`वर्गाकार भूखंड की एक भुजा ${s} मीटर है। भूखंड का क्षेत्रफल कितना है?`,
        `One side of a square plot is ${s} metres. What is the area of the plot in square metres?`, s * s,
        `क्षेत्रफल ${s} × ${s} = ${s * s} वर्ग मीटर है।`); },
    (r, d) => { const s = ri(r, 8, small ? 18 : 32);
      return D(`वर्गाकार मैदान का क्षेत्रफल ${s * s} वर्ग मीटर है। मैदान की एक भुजा कितनी है?`,
        `The area of a square field is ${s * s} square metres. What is one side of the field in metres?`, s,
        `भुजा ${s * s} का वर्गमूल है, अर्थात ${s} मीटर।`); },
    (r, d) => { const s = ri(r, 7, small ? 16 : 30);
      return D(`एक वर्ग का क्षेत्रफल ${s * s} वर्ग सेमी है। वर्ग का परिमाप कितना है?`,
        `The area of a square is ${s * s} square cm. What is the perimeter of the square in cm?`, 4 * s,
        `भुजा ${s} सेमी है, परिमाप 4 × ${s} = ${4 * s} सेमी है।`); },
    (r, d) => { const s = ri(r, 6, small ? 14 : 26);
      return D(`वर्गाकार कमरे का परिमाप ${4 * s} मीटर है। कमरे का क्षेत्रफल कितना है?`,
        `The perimeter of a square room is ${4 * s} metres. What is the area of the room in square metres?`, s * s,
        `भुजा ${4 * s} ÷ 4 = ${s} मीटर है, क्षेत्रफल ${s} × ${s} = ${s * s} वर्ग मीटर है।`); },
    (r, d) => { const n = ri(r, 8, small ? 20 : 40);
      return D(`${n}² − ${n - 1}² का मान कितना है?`,
        `What is the value of ${n}² − ${n - 1}²?`, 2 * n - 1,
        `${n * n} − ${(n - 1) * (n - 1)} = ${2 * n - 1} है।`); },
    (r, d) => { const n = ri(r, 7, small ? 18 : 36);
      return D(`${n + 1}² और ${n}² का अंतर कितना है?`,
        `What is the difference between ${n + 1}² and ${n}²?`, 2 * n + 1,
        `${(n + 1) * (n + 1)} − ${n * n} = ${2 * n + 1} है।`); },
    (r, d) => { const k = ri(r, 4, small ? 7 : 12);
      const odds = Array.from({ length: k }, (_, i) => 2 * i + 1);
      return D(`पहली ${k} विषम संख्याओं ${L(odds)} का योग कितना है?`,
        `What is the sum of the first ${k} odd numbers ${L(odds)}?`, k * k,
        `पहली ${k} विषम संख्याओं का योग ${k}² = ${k * k} होता है।`); },
    (r, d) => { const k = ri(r, 5, small ? 9 : 15);
      return D(`पहली कितनी विषम संख्याओं का योग ${k * k} होगा, वह गिनती कितनी है?`,
        `The sum of the first how many odd numbers is ${k * k}? What is that count?`, k,
        `${k}² का मान ${k * k} है, इसलिए गिनती ${k} है।`); },
    (r, d) => { const [a, b] = pick(r, [[2, 3], [3, 4], [3, 5], [4, 5], [5, 6]] as [number, number][]);
      return D(`भिन्न ${a}/${b} का वर्ग कितना है?`,
        `What is the square of the fraction ${a}/${b}?`, frac(a * a, b * b),
        `अंश और हर का वर्ग करने पर ${a * a}/${b * b} = ${frac(a * a, b * b)} मिलता है।`); },
    (r, d) => { const [a, b] = pick(r, [[3, 4], [4, 5], [5, 6], [6, 7], [7, 9]] as [number, number][]);
      return D(`${a * a}/${b * b} का वर्गमूल कितना है?`,
        `What is the square root of ${a * a}/${b * b}?`, frac(a, b),
        `अंश और हर का वर्गमूल लेने पर ${a}/${b} मिलता है।`); },
    (r, d) => { const a = ri(r, 1, small ? 4 : 9), n = 10 * a + 5;
      return D(`अंत में 5 वाली संख्या ${n} का वर्ग कितना है?`,
        `What is the square of the number ${n}, which ends in 5?`, n * n,
        `${n} × ${n} = ${n * n} है।`); },
    (r, d) => { const triples: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
      const [a, b, c] = pick(r, small ? triples.slice(0, 3) : triples);
      return D(`समकोण त्रिभुज की दो भुजाएँ ${a} सेमी और ${b} सेमी हैं। कर्ण कितना है?`,
        `Two sides of a right-angled triangle are ${a} cm and ${b} cm. What is the hypotenuse in cm?`, c,
        `कर्ण का वर्ग ${a * a} + ${b * b} = ${c * c} है, इसलिए कर्ण ${c} सेमी है।`); },
    (r, d) => { const triples: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [12, 16, 20]];
      const [a, b, c] = pick(r, small ? triples.slice(0, 3) : triples);
      return D(`समकोण त्रिभुज का कर्ण ${c} सेमी और एक भुजा ${a} सेमी है। दूसरी भुजा कितनी है?`,
        `The hypotenuse of a right-angled triangle is ${c} cm and one side is ${a} cm. What is the other side in cm?`, b,
        `दूसरी भुजा का वर्ग ${c * c} − ${a * a} = ${b * b} है, इसलिए भुजा ${b} सेमी है।`); },
    (r, d) => { const s = ri(r, 5, small ? 12 : 20);
      return D(`वर्ग की भुजा ${s} सेमी है। वर्ग के विकर्ण का वर्ग कितना है?`,
        `The side of a square is ${s} cm. What is the square of the diagonal of the square?`, 2 * s * s,
        `विकर्ण का वर्ग ${s * s} + ${s * s} = ${2 * s * s} है।`); },
    (r, d) => { const s = ri(r, 5, small ? 12 : 18);
      return D(`${s} × ${s} की वर्गाकार जाली में इकाई वर्ग कितने हैं?`,
        `How many unit squares are there in a ${s} × ${s} square grid?`, s * s,
        `इकाई वर्ग ${s} × ${s} = ${s * s} हैं।`); },
    (r, d) => { const t = pick(r, [2, 3]), a = ri(r, 3, 6), b = ri(r, 2, 5);
      const len = t * a, wid = t * b;
      return D(`${len} मीटर लंबे और ${wid} मीटर चौड़े फर्श पर ${t} मीटर भुजा वाली वर्गाकार टाइलें लगानी हैं। टाइलें कितनी लगेंगी?`,
        `Square tiles of side ${t} metres are to be laid on a floor ${len} metres long and ${wid} metres wide. How many tiles are needed?`, a * b,
        `लंबाई में ${a} और चौड़ाई में ${b} टाइलें आएँगी, कुल ${a} × ${b} = ${a * b} टाइलें लगेंगी।`); },
    (r, d) => { const n = ri(r, 6, small ? 15 : 30);
      return D(`${n}² + ${n} का मान कितना है?`,
        `What is the value of ${n}² + ${n}?`, n * n + n,
        `${n * n} + ${n} = ${n * n + n} है।`); },
    (r, d) => { const a = ri(r, 4, small ? 10 : 18), b = ri(r, 2, 7);
      return D(`(${a} + ${b})² का मान कितना है?`,
        `What is the value of (${a} + ${b})²?`, (a + b) * (a + b),
        `${a} + ${b} = ${a + b} है और ${a + b} × ${a + b} = ${(a + b) * (a + b)} है।`); },
    (r, d) => { const b = ri(r, 2, 7), diff = ri(r, 4, small ? 11 : 18), a = b + diff;
      return D(`(${a} − ${b})² का मान कितना है?`,
        `What is the value of (${a} − ${b})²?`, diff * diff,
        `${a} − ${b} = ${diff} है और ${diff} × ${diff} = ${diff * diff} है।`); },
    (r, d) => { const a = ri(r, 5, small ? 12 : 20), b = ri(r, 3, 10);
      return D(`${a}² + ${b}² का मान कितना है?`,
        `What is the value of ${a}² + ${b}²?`, a * a + b * b,
        `${a * a} + ${b * b} = ${a * a + b * b} है।`); },
    (r, d) => { const b = ri(r, 3, 10), a = b + ri(r, 2, small ? 8 : 14);
      return D(`${a}² में से ${b}² घटाने पर मान कितना बचेगा?`,
        `What remains when ${b}² is subtracted from ${a}²?`, a * a - b * b,
        `${a * a} − ${b * b} = ${a * a - b * b} है।`); },
    (r, d) => { const a = ri(r, 4, small ? 10 : 16), b = ri(r, 3, 9);
      return D(`√(${a * a} × ${b * b}) का मान कितना है?`,
        `What is the value of √(${a * a} × ${b * b})?`, a * b,
        `वर्गमूल ${a} × ${b} = ${a * b} है।`); },
    (r, d) => { const b = ri(r, 2, 7), a = b * ri(r, 2, 4);
      return D(`√(${a * a} ÷ ${b * b}) का मान कितना है?`,
        `What is the value of √(${a * a} ÷ ${b * b})?`, a / b,
        `वर्गमूल ${a} ÷ ${b} = ${a / b} है।`); },
    (r, d) => { const k = pick(r, small ? [2, 3, 5] : [2, 3, 5, 6, 7, 10]), s = ri(r, 2, small ? 5 : 8);
      return D(`${k * s * s} को पूर्ण वर्ग बनाने के लिए सबसे छोटी किस संख्या से गुणा करना होगा, वह संख्या कितनी है?`,
        `What is the smallest number by which ${k * s * s} must be multiplied to make it a perfect square?`, k,
        `${k * s * s} × ${k} = ${k * k * s * s} है जो पूर्ण वर्ग है।`); },
    (r, d) => { const k = pick(r, small ? [2, 3, 5] : [3, 5, 6, 7, 10, 14]), s = ri(r, 3, small ? 6 : 10);
      return D(`${k * s * s} को पूर्ण वर्ग बनाने के लिए सबसे छोटी किस संख्या से भाग देना होगा, वह संख्या कितनी है?`,
        `What is the smallest number by which ${k * s * s} must be divided to make it a perfect square?`, k,
        `${k * s * s} ÷ ${k} = ${s * s} है जो पूर्ण वर्ग है।`); },
    (r, d) => { const n = ri(r, small ? 10 : 32, small ? 31 : 99);
      return D(`${n}² में अंक कितने हैं?`,
        `How many digits are there in ${n}²?`, String(n * n).length,
        `${n}² का मान ${n * n} है, इसमें ${String(n * n).length} अंक हैं।`); },
    (r, d) => { const sets: number[][] = [[2, 4, 7, 9], [1, 3, 6, 8], [0, 2, 5, 7], [3, 4, 6, 9]];
      const set = pick(r, sets); const ok = set.filter((x) => [0, 1, 4, 5, 6, 9].includes(x)).length;
      return D(`अंकों ${L(set)} में से कितने अंक किसी पूर्ण वर्ग के इकाई अंक हो सकते हैं, वह गिनती कितनी है?`,
        `How many of the digits ${L(set)} can be the units digit of a perfect square?`, ok,
        `पूर्ण वर्ग का इकाई अंक 0, 1, 4, 5, 6 या 9 हो सकता है, दिए अंकों में ऐसे ${ok} हैं।`); },
    (r, d) => { const n = ri(r, 5, small ? 12 : 22);
      return D(`${n}² और ${n + 1}² का योग कितना है?`,
        `What is the sum of ${n}² and ${n + 1}²?`, n * n + (n + 1) * (n + 1),
        `${n * n} + ${(n + 1) * (n + 1)} = ${n * n + (n + 1) * (n + 1)} है।`); },
    (r, d) => { const m = ri(r, 7, small ? 14 : 24), n = (m + 1) * (m + 1) - ri(r, 1, 3);
      return D(`√${n} का मान किस पूर्ण संख्या के सबसे पास है, वह संख्या कितनी है?`,
        `The value of √${n} is closest to which whole number?`, m + 1,
        `${m + 1}² का मान ${(m + 1) * (m + 1)} है जो ${n} के बहुत पास है, इसलिए सबसे पास की संख्या ${m + 1} है।`); },
    (r, d) => { const pairs: [number, number][] = [[2, 3], [2, 5], [3, 5], [2, 7], [3, 7]];
      const [p, q] = pick(r, small ? pairs.slice(0, 3) : pairs); const n = p * p * q * q;
      return D(`संख्या ${n} के अभाज्य गुणनखंड ${p}, ${p}, ${q}, ${q} हैं। ${n} का वर्गमूल कितना है?`,
        `The prime factors of the number ${n} are ${p}, ${p}, ${q}, ${q}. What is the square root of ${n}?`, p * q,
        `जोड़ों में से एक-एक गुणनखंड लेने पर ${p} × ${q} = ${p * q} मिलता है।`); },
  ];

  const cube: TestTemplate[] = [
    (r, d) => { const n = ri(r, 4, small ? 9 : 9 + up(d));
      return D(`${n} का घन कितना है?`,
        `What is the cube of ${n}?`, n ** 3,
        `${n} × ${n} × ${n} = ${n ** 3} है।`); },
    (r, d) => { const n = ri(r, 4, small ? 10 : 10 + up(d));
      return D(`${n ** 3} का घनमूल कितना है?`,
        `What is the cube root of ${n ** 3}?`, n,
        `${n} × ${n} × ${n} = ${n ** 3} है, इसलिए घनमूल ${n} है।`); },
    (r, d) => { const n = pick(r, small ? [10, 20] : [20, 30, 40, 50]);
      return D(`${n} का घन निकालने पर मान कितना आएगा?`,
        `What value do we get on cubing ${n}?`, n ** 3,
        `${n} × ${n} × ${n} = ${n ** 3} है।`); },
    (r, d) => { const n = pick(r, small ? [10, 20] : [20, 30, 40]);
      return D(`${n ** 3} का घनमूल निकालने पर मान कितना आएगा?`,
        `What value do we get on finding the cube root of ${n ** 3}?`, n,
        `${n} का घन ${n ** 3} है, इसलिए घनमूल ${n} है।`); },
    (r, d) => { const n = ri(r, 12, small ? 39 : 99);
      return D(`${n}³ के इकाई स्थान का अंक कितना है?`,
        `What is the units digit of ${n}³?`, (n ** 3) % 10,
        `इकाई अंक ${n % 10} के घन का इकाई अंक ${(n ** 3) % 10} है।`); },
    (r, d) => { const s = ri(r, 4, small ? 10 : 18);
      return D(`घनाकार डिब्बे की एक कोर ${s} सेमी है। डिब्बे का आयतन कितना है?`,
        `One edge of a cubical box is ${s} cm. What is the volume of the box in cubic cm?`, s ** 3,
        `आयतन ${s} × ${s} × ${s} = ${s ** 3} घन सेमी है।`); },
    (r, d) => { const s = ri(r, 5, small ? 11 : 20);
      return D(`एक घन का आयतन ${s ** 3} घन सेमी है। घन की एक कोर कितनी है?`,
        `The volume of a cube is ${s ** 3} cubic cm. What is one edge of the cube in cm?`, s,
        `कोर ${s ** 3} का घनमूल है, अर्थात ${s} सेमी।`); },
    (r, d) => { const s = ri(r, 4, small ? 11 : 20);
      return D(`घन की कोर ${s} सेमी है। घन का कुल पृष्ठ क्षेत्रफल कितना है?`,
        `The edge of a cube is ${s} cm. What is the total surface area of the cube in square cm?`, 6 * s * s,
        `कुल पृष्ठ क्षेत्रफल 6 × ${s} × ${s} = ${6 * s * s} वर्ग सेमी है।`); },
    (r, d) => { const s = ri(r, 3, small ? 8 : 14);
      return D(`एक घन की सभी कोरौं की लंबाई का योग ${12 * s} सेमी है। घन का आयतन कितना है?`,
        `The sum of the lengths of all edges of a cube is ${12 * s} cm. What is the volume of the cube in cubic cm?`, s ** 3,
        `एक कोर ${12 * s} ÷ 12 = ${s} सेमी है, आयतन ${s} × ${s} × ${s} = ${s ** 3} घन सेमी है।`); },
    (r, d) => { const m = ri(r, 5, small ? 9 : 14), k = ri(r, 1, 3 * m * m - 3 * m), n = m ** 3 - k;
      return D(`${n} में सबसे छोटी कौन-सी संख्या जोड़ने पर पूर्ण घन बनेगा, वह संख्या कितनी है?`,
        `What is the smallest number that must be added to ${n} to make it a perfect cube?`, k,
        `${n} + ${k} = ${m ** 3} है और ${m ** 3} पूर्ण घन है।`); },
    (r, d) => { const m = ri(r, 5, small ? 9 : 14), k = ri(r, 1, 3 * m * m + 3 * m), n = m ** 3 + k;
      return D(`${n} में से सबसे छोटी कौन-सी संख्या घटाने पर पूर्ण घन बनेगा, वह संख्या कितनी है?`,
        `What is the smallest number that must be subtracted from ${n} to make it a perfect cube?`, k,
        `${n} − ${k} = ${m ** 3} है और ${m ** 3} पूर्ण घन है।`); },
    (r, d) => { const a = ri(r, 3, small ? 7 : 11), b = a + ri(r, 3, 5 + d);
      return D(`${a}³ और ${b}³ के बीच पूर्ण घन संख्याएँ कितनी हैं?`,
        `How many perfect cube numbers lie between ${a}³ and ${b}³?`, b - a - 1,
        `बीच के घन ${a + 1}³ से ${b - 1}³ तक हैं, कुल ${b - a - 1} हैं।`); },
    (r, d) => { const m = ri(r, 5, small ? 10 : 16), n = m ** 3 + ri(r, 1, 3 * m * m);
      return D(`${n} से बड़ी सबसे छोटी पूर्ण घन संख्या कितनी है?`,
        `What is the smallest perfect cube number greater than ${n}?`, (m + 1) ** 3,
        `${m}³ का मान ${m ** 3} है जो ${n} से छोटा है, अगला घन ${m + 1}³ = ${(m + 1) ** 3} है।`); },
    (r, d) => { const m = ri(r, 4, small ? 9 : 15), n = m ** 3 + ri(r, 1, 3 * m * m);
      return D(`∛${n} किन दो क्रमागत पूर्ण संख्याओं के बीच है, उनमें छोटी संख्या कितनी है?`,
        `The cube root of ${n} lies between two consecutive whole numbers. What is the smaller of those numbers?`, m,
        `${m}³ का मान ${m ** 3} और ${m + 1}³ का मान ${(m + 1) ** 3} है, छोटी संख्या ${m} है।`); },
    (r, d) => { const a = ri(r, 2, small ? 6 : 10), b = ri(r, 1, 5);
      return D(`(${a} + ${b})³ का मान कितना है?`,
        `What is the value of (${a} + ${b})³?`, (a + b) ** 3,
        `${a} + ${b} = ${a + b} है और ${a + b} का घन ${(a + b) ** 3} है।`); },
    (r, d) => { const b = ri(r, 1, 5), diff = ri(r, 3, small ? 8 : 12), a = b + diff;
      return D(`(${a} − ${b})³ का मान कितना है?`,
        `What is the value of (${a} − ${b})³?`, diff ** 3,
        `${a} − ${b} = ${diff} है और ${diff} का घन ${diff ** 3} है।`); },
    (r, d) => { const a = ri(r, 3, small ? 8 : 12), b = ri(r, 2, 7);
      return D(`${a}³ + ${b}³ का मान कितना है?`,
        `What is the value of ${a}³ + ${b}³?`, a ** 3 + b ** 3,
        `${a ** 3} + ${b ** 3} = ${a ** 3 + b ** 3} है।`); },
    (r, d) => { const b = ri(r, 2, 7), a = b + ri(r, 2, small ? 6 : 10);
      return D(`${a}³ − ${b}³ का मान कितना है?`,
        `What is the value of ${a}³ − ${b}³?`, a ** 3 - b ** 3,
        `${a ** 3} − ${b ** 3} = ${a ** 3 - b ** 3} है।`); },
    (r, d) => { const [a, b] = pick(r, [[2, 3], [3, 4], [2, 5], [3, 5]] as [number, number][]);
      return D(`भिन्न ${a}/${b} का घन कितना है?`,
        `What is the cube of the fraction ${a}/${b}?`, frac(a ** 3, b ** 3),
        `अंश और हर का घन करने पर ${a ** 3}/${b ** 3} = ${frac(a ** 3, b ** 3)} मिलता है।`); },
    (r, d) => { const [a, b] = pick(r, [[2, 3], [3, 4], [3, 5], [4, 5]] as [number, number][]);
      return D(`${a ** 3}/${b ** 3} का घनमूल कितना है?`,
        `What is the cube root of ${a ** 3}/${b ** 3}?`, frac(a, b),
        `अंश और हर का घनमूल लेने पर ${a}/${b} मिलता है।`); },
    (r, d) => { const n = ri(r, 5, small ? 12 : 20);
      return D(`क्रमागत घनों ${n}³ और ${n - 1}³ का अंतर कितना है?`,
        `What is the difference between the consecutive cubes ${n}³ and ${n - 1}³?`, n ** 3 - (n - 1) ** 3,
        `${n ** 3} − ${(n - 1) ** 3} = ${n ** 3 - (n - 1) ** 3} है।`); },
    (r, d) => { const n = ri(r, 4, small ? 11 : 18);
      return D(`${n + 1}³ और ${n}³ का अंतर कितना है?`,
        `What is the difference between ${n + 1}³ and ${n}³?`, (n + 1) ** 3 - n ** 3,
        `${(n + 1) ** 3} − ${n ** 3} = ${(n + 1) ** 3 - n ** 3} है।`); },
    (r, d) => { const k = ri(r, 3, small ? 4 : 6);
      const terms = Array.from({ length: k }, (_, i) => `${i + 1}³`).join(" + ");
      const sum = Array.from({ length: k }, (_, i) => (i + 1) ** 3).reduce((s, x) => s + x, 0);
      return D(`${terms} का योग कितना है?`,
        `What is the sum of ${terms}?`, sum,
        `हर घन का मान जोड़ने पर योग ${sum} आता है।`); },
    (r, d) => { const opts: [number, number][] = small ? [[2, 4], [4, 2], [9, 3]] : [[2, 4], [3, 9], [4, 2], [5, 25], [9, 3], [10, 100]];
      const [k, mult] = pick(r, opts), s = ri(r, 2, small ? 4 : 6);
      return D(`${k * s ** 3} को पूर्ण घन बनाने के लिए सबसे छोटी किस संख्या से गुणा करना होगा, वह संख्या कितनी है?`,
        `What is the smallest number by which ${k * s ** 3} must be multiplied to make it a perfect cube?`, mult,
        `${k * s ** 3} × ${mult} = ${k * mult * s ** 3} है जो पूर्ण घन है।`); },
    (r, d) => { const k = pick(r, small ? [2, 3, 4] : [2, 3, 4, 5, 6, 7, 9, 10]), s = ri(r, 3, small ? 6 : 9);
      return D(`${k * s ** 3} को पूर्ण घन बनाने के लिए सबसे छोटी किस संख्या से भाग देना होगा, वह संख्या कितनी है?`,
        `What is the smallest number by which ${k * s ** 3} must be divided to make it a perfect cube?`, k,
        `${k * s ** 3} ÷ ${k} = ${s ** 3} है जो पूर्ण घन है।`); },
    (r, d) => { const n = ri(r, small ? 10 : 22, small ? 21 : 60);
      return D(`${n}³ में अंक कितने हैं?`,
        `How many digits are there in ${n}³?`, String(n ** 3).length,
        `${n}³ का मान ${n ** 3} है, इसमें ${String(n ** 3).length} अंक हैं।`); },
    (r, d) => { const a = ri(r, 3, small ? 8 : 12), b = ri(r, 2, 7);
      return D(`∛(${a ** 3} × ${b ** 3}) का मान कितना है?`,
        `What is the value of the cube root of (${a ** 3} × ${b ** 3})?`, a * b,
        `घनमूल ${a} × ${b} = ${a * b} है।`); },
    (r, d) => { const b = ri(r, 2, 6), a = b * ri(r, 2, 3);
      return D(`∛(${a ** 3} ÷ ${b ** 3}) का मान कितना है?`,
        `What is the value of the cube root of (${a ** 3} ÷ ${b ** 3})?`, a / b,
        `घनमूल ${a} ÷ ${b} = ${a / b} है।`); },
    (r, d) => { const t = pick(r, [2, 3]), k = ri(r, 2, small ? 4 : 6), s = t * k;
      return D(`${s} सेमी कोर वाले घन को पिघलाकर ${t} सेमी कोर वाले छोटे घन बनाए जाते हैं। छोटे घन कितने बनेंगे?`,
        `A cube of edge ${s} cm is melted to make small cubes of edge ${t} cm. How many small cubes will be made?`, k ** 3,
        `हर कोर पर ${k} छोटे घन आएँगे, कुल ${k} × ${k} × ${k} = ${k ** 3} छोटे घन बनेंगे।`); },
    (r, d) => { const n = ri(r, 3, 8 + d), s = ri(r, 2, small ? 5 : 8);
      return D(`${s} सेमी कोर वाले ${n} घनों को जोड़कर एक ठोस बनाया जाता है। ठोस का कुल आयतन कितना है?`,
        `${n} cubes of edge ${s} cm are joined to make a solid. What is the total volume of the solid in cubic cm?`, n * s ** 3,
        `एक घन का आयतन ${s ** 3} घन सेमी है, कुल आयतन ${n} × ${s ** 3} = ${n * s ** 3} घन सेमी है।`); },
    (r, d) => { const s = ri(r, 2, 4), rate = pick(r, [10, 15, 20]);
      return D(`${s} मीटर कोर वाले घनाकार टैंक को बाहर से रंगने का खर्च ${rate} रुपये प्रति वर्ग मीटर है। कुल खर्च कितने रुपये होगा?`,
        `Painting the outside of a cubical tank of edge ${s} metres costs ${rate} rupees per square metre. What is the total cost in rupees?`, 6 * s * s * rate,
        `कुल पृष्ठ क्षेत्रफल 6 × ${s} × ${s} = ${6 * s * s} वर्ग मीटर है, खर्च ${6 * s * s} × ${rate} = ${6 * s * s * rate} रुपये होगा।`); },
    (r, d) => { const s = ri(r, 3, small ? 8 : 14);
      return D(`घन की कोर ${s} सेमी से दोगुनी कर दी जाती है। नया आयतन पुराने आयतन से कितने गुना होगा?`,
        `The edge of a cube of ${s} cm is doubled. How many times the old volume will the new volume be?`, 8,
        `कोर दोगुनी होने पर आयतन 2 × 2 × 2 = 8 गुना होता है।`); },
    (r, d) => { const s = ri(r, 2, small ? 6 : 10);
      return D(`घन की कोर ${s} सेमी से तिगुनी कर दी जाती है। नया कुल पृष्ठ क्षेत्रफल पुराने से कितने गुना होगा?`,
        `The edge of a cube of ${s} cm is made three times as long. How many times the old total surface area will the new one be?`, 9,
        `कोर तिगुनी होने पर पृष्ठ क्षेत्रफल 3 × 3 = 9 गुना होता है।`); },
    (r, d) => { const n = ri(r, 4, small ? 9 : 15);
      return D(`${n}³ + ${n}² का मान कितना है?`,
        `What is the value of ${n}³ + ${n}²?`, n ** 3 + n * n,
        `${n ** 3} + ${n * n} = ${n ** 3 + n * n} है।`); },
    (r, d) => { const n = ri(r, 4, small ? 10 : 16);
      return D(`${n}³ − ${n} का मान कितना है?`,
        `What is the value of ${n}³ − ${n}?`, n ** 3 - n,
        `${n ** 3} − ${n} = ${n ** 3 - n} है।`); },
    (r, d) => { const a = ri(r, 3, small ? 6 : 9);
      const v = [a ** 3, a ** 3 + 5, (a + 1) ** 3, a ** 3 + 11, (a + 2) ** 3];
      return D(`संख्याओं ${L(v)} में पूर्ण घन संख्याएँ कितनी हैं?`,
        `How many perfect cube numbers are there among the numbers ${L(v)}?`, 3,
        `पूर्ण घन ${a ** 3}, ${(a + 1) ** 3} और ${(a + 2) ** 3} हैं, कुल 3 हैं।`); },
    (r, d) => { const m = ri(r, 5, small ? 10 : 16), n = (m + 1) ** 3 - ri(r, 1, 5);
      return D(`∛${n} का मान किस पूर्ण संख्या के सबसे पास है, वह संख्या कितनी है?`,
        `The value of the cube root of ${n} is closest to which whole number?`, m + 1,
        `${m + 1}³ का मान ${(m + 1) ** 3} है जो ${n} के बहुत पास है, इसलिए सबसे पास की संख्या ${m + 1} है।`); },
    (r, d) => { const pairs: [number, number][] = [[2, 3], [2, 5], [3, 5]];
      const [p, q] = pick(r, small ? pairs.slice(0, 2) : pairs); const n = (p * q) ** 3;
      return D(`संख्या ${n} के अभाज्य गुणनखंड ${p}, ${p}, ${p}, ${q}, ${q}, ${q} हैं। ${n} का घनमूल कितना है?`,
        `The prime factors of the number ${n} are ${p}, ${p}, ${p}, ${q}, ${q}, ${q}. What is the cube root of ${n}?`, p * q,
        `तिहरे समूहों में से एक-एक गुणनखंड लेने पर ${p} × ${q} = ${p * q} मिलता है।`); },
    (r, d) => { const s = ri(r, 4, small ? 11 : 20);
      return D(`घन का कुल पृष्ठ क्षेत्रफल ${6 * s * s} वर्ग सेमी है। घन की कोर कितनी है?`,
        `The total surface area of a cube is ${6 * s * s} square cm. What is the edge of the cube in cm?`, s,
        `एक फलक का क्षेत्रफल ${6 * s * s} ÷ 6 = ${s * s} वर्ग सेमी है, कोर ${s} सेमी है।`); },
    (r, d) => { const s = ri(r, 3, small ? 9 : 15);
      return D(`एक घन के कुल पृष्ठ का क्षेत्रफल ${6 * s * s} वर्ग सेमी दिया है। घन का आयतन कितना है?`,
        `The total surface area of a cube is given as ${6 * s * s} square cm. What is the volume of the cube in cubic cm?`, s ** 3,
        `कोर ${s} सेमी है, आयतन ${s} × ${s} × ${s} = ${s ** 3} घन सेमी है।`); },
  ];

  const pattern: TestTemplate[] = [
    (r, d) => { const a = ri(r, 3, 12 + up(d) * 2), s = ri(r, 2, 6 + d);
      const seq = [0, 1, 2, 3].map((i) => a + i * s);
      return D(`संख्या-क्रम ${L(seq)}, … में अगली संख्या कितनी होगी?`,
        `In the number sequence ${L(seq)}, …, what will the next number be?`, a + 4 * s,
        `हर बार ${s} बढ़ रहा है, अगली संख्या ${seq[3]} + ${s} = ${a + 4 * s} होगी।`); },
    (r, d) => { const s = ri(r, 3, 8 + d), a = 4 * s + ri(r, 3, 24 + up(d) * 4);
      const seq = [0, 1, 2, 3].map((i) => a - i * s);
      return D(`घटता क्रम ${L(seq)}, … आगे बढ़ाया जाता है। अगली संख्या कितनी होगी?`,
        `The decreasing sequence ${L(seq)}, … is continued. What will the next number be?`, a - 4 * s,
        `हर बार ${s} घट रहा है, अगली संख्या ${seq[3]} − ${s} = ${a - 4 * s} होगी।`); },
    (r, d) => { const a = ri(r, 2, 6), k = pick(r, small ? [2] : [2, 3]);
      const seq = [0, 1, 2, 3].map((i) => a * k ** i);
      return D(`क्रम ${L(seq)}, … में हर संख्या पिछली से एक ही गुना है। अगली संख्या कितनी होगी?`,
        `In the sequence ${L(seq)}, …, each number is the same multiple of the previous one. What will the next number be?`, a * k ** 4,
        `हर बार ${k} गुना हो रहा है, अगली संख्या ${seq[3]} × ${k} = ${a * k ** 4} होगी।`); },
    (r, d) => { const n = ri(r, 3, small ? 7 : 11);
      const seq = [n, n + 1, n + 2, n + 3].map((x) => x * x);
      return D(`वर्ग संख्याओं का क्रम ${L(seq)}, … दिया है। अगली संख्या कितनी होगी?`,
        `The sequence of square numbers ${L(seq)}, … is given. What will the next number be?`, (n + 4) * (n + 4),
        `ये ${n}², ${n + 1}², ${n + 2}², ${n + 3}² हैं, अगली संख्या ${n + 4}² = ${(n + 4) * (n + 4)} होगी।`); },
    (r, d) => { const n = ri(r, 2, small ? 5 : 8);
      const seq = [n, n + 1, n + 2, n + 3].map((x) => x ** 3);
      return D(`घन संख्याओं की श्रेणी ${L(seq)}, … में अगली संख्या कितनी होगी?`,
        `In the series of cube numbers ${L(seq)}, …, what will the next number be?`, (n + 4) ** 3,
        `ये ${n}³, ${n + 1}³, ${n + 2}³, ${n + 3}³ हैं, अगली संख्या ${n + 4}³ = ${(n + 4) ** 3} होगी।`); },
    (r, d) => { const start = ri(r, 2, small ? 4 : 6);
      const tri = (n: number) => n * (n + 1) / 2;
      const seq = [0, 1, 2, 3].map((i) => tri(start + i));
      return D(`त्रिभुज संख्याओं का क्रम ${L(seq)}, … चल रहा है। अगली संख्या कितनी होगी?`,
        `The sequence of triangular numbers ${L(seq)}, … continues. What will the next number be?`, tri(start + 4),
        `अंतर क्रमशः बढ़ रहे हैं, अगली संख्या ${seq[3]} + ${start + 4} = ${tri(start + 4)} होगी।`); },
    (r, d) => { const a = ri(r, 4, 16 + up(d) * 2), s = ri(r, 3, 8 + d);
      const seq = [a, a + s, a + 3 * s];
      return D(`क्रम ${seq[0]}, ${seq[1]}, ?, ${seq[2]} में गायब संख्या कितनी है?`,
        `In the sequence ${seq[0]}, ${seq[1]}, ?, ${seq[2]}, what is the missing number?`, a + 2 * s,
        `हर बार ${s} बढ़ रहा है, गायब संख्या ${seq[1]} + ${s} = ${a + 2 * s} है।`); },
    (r, d) => { const s = ri(r, 3, 7 + d), a = ri(r, 5, 20 + up(d) * 2);
      const seq = [a + s, a + 2 * s, a + 3 * s, a + 4 * s];
      return D(`क्रम ?, ${L(seq)} में पहली गायब संख्या कितनी है?`,
        `In the sequence ?, ${L(seq)}, what is the first missing number?`, a,
        `हर बार ${s} बढ़ रहा है, पहली संख्या ${seq[0]} − ${s} = ${a} है।`); },
    (r, d) => { const a = ri(r, 3, 10 + up(d)), s = ri(r, 2, 6 + d), n = small ? pick(r, [8, 10]) : pick(r, [12, 15, 20]);
      const seq = [a, a + s, a + 2 * s, a + 3 * s];
      return D(`क्रम ${L(seq)}, … का ${n}वाँ पद कितना होगा?`,
        `What will be the ${n}th term of the sequence ${L(seq)}, …?`, a + (n - 1) * s,
        `${n}वाँ पद ${a} + ${n - 1} × ${s} = ${a + (n - 1) * s} होगा।`); },
    (r, d) => { const a = pick(r, [2, 3, 5]), k = 2, n = small ? 6 : pick(r, [7, 8]);
      const seq = [a, a * k, a * k * k, a * k ** 3];
      return D(`दोगुना होते क्रम ${L(seq)}, … का ${n}वाँ पद कितना होगा?`,
        `What will be the ${n}th term of the doubling sequence ${L(seq)}, …?`, a * k ** (n - 1),
        `${n}वाँ पद ${a} × 2${sup(n - 1)} = ${a * k ** (n - 1)} होगा।`); },
    (r, d) => { const k = ri(r, 4, small ? 9 : 15);
      return D(`तीलीयों से त्रिभुजों की कतार बनाई जाती है, पहले त्रिभुज में 3 तीलीयाँ और हर अगले त्रिभुज में 2 तीलीयाँ बढ़ती हैं। ${k} त्रिभुजों में तीलीयाँ कितनी लगेंगी?`,
        `A row of triangles is made with matchsticks. The first triangle uses 3 matchsticks and each next triangle adds 2 matchsticks. How many matchsticks are needed for ${k} triangles?`, 2 * k + 1,
        `तीलीयाँ 2 × ${k} + 1 = ${2 * k + 1} लगेंगी।`); },
    (r, d) => { const k = ri(r, 4, small ? 9 : 14);
      return D(`तीलीयों से वर्गों की कतार में पहला वर्ग 4 तीलीयों से बनता है और हर अगला वर्ग 3 तीलीयाँ बढ़ाता है। ${k} वर्गों में तीलीयाँ कितनी लगेंगी?`,
        `In a row of squares made with matchsticks, the first square uses 4 matchsticks and each next square adds 3 matchsticks. How many matchsticks are needed for ${k} squares?`, 3 * k + 1,
        `तीलीयाँ 3 × ${k} + 1 = ${3 * k + 1} लगेंगी।`); },
    (r, d) => { const k = ri(r, 5, small ? 10 : 16), sticks = 3 * k + 1;
      return D(`वर्गों की तीली-कतार में कुल ${sticks} तीलीयाँ लगी हैं और हर वर्ग के लिए नियम 3 गुना वर्ग-गिनती जमा 1 है। वर्ग कितने बने हैं?`,
        `A matchstick row of squares uses ${sticks} matchsticks in all, following the rule 3 times the number of squares plus 1. How many squares are made?`, k,
        `वर्गों की गिनती (${sticks} − 1) ÷ 3 = ${k} है।`); },
    (r, d) => { const n = ri(r, 4, small ? 9 : 14);
      return D(`मेज़ों को कतार में जोड़ने पर एक मेज़ के चारों ओर 4 कुर्सियाँ आती हैं और हर अगली मेज़ 2 कुर्सियाँ बढ़ाती है। ${n} मेज़ों के चारों ओर कुर्सियाँ कितनी होंगी?`,
        `When tables are joined in a row, one table has 4 chairs around it and each next table adds 2 chairs. How many chairs will there be around ${n} tables?`, 2 * n + 2,
        `कुर्सियाँ 2 × ${n} + 2 = ${2 * n + 2} होंगी।`); },
    (r, d) => { const k = ri(r, 5, small ? 9 : 14);
      return D(`बिंदुओं की त्रिभुज-आकृति में पहली पंक्ति में 1 बिंदु, दूसरी में 2 बिंदु और इसी क्रम में बिंदु बढ़ते हैं। ${k} पंक्तियों में कुल बिंदु कितने होंगे?`,
        `In a triangular arrangement of dots, the first row has 1 dot, the second row has 2 dots, and the dots increase in this order. How many dots will there be in ${k} rows in all?`, k * (k + 1) / 2,
        `कुल बिंदु 1 से ${k} तक का योग है, अर्थात ${k * (k + 1) / 2} हैं।`); },
    (r, d) => { const pos = ri(r, 7, small ? 13 : 22);
      const shapesHi = ["त्रिभुज", "वर्ग", "पंचभुज"], shapesEn = ["triangle", "square", "pentagon"];
      const sides = [3, 4, 5]; const shown = [0, 1, 2, 0].map((i) => shapesHi[i]).join(", ");
      const shownEn = [0, 1, 2, 0].map((i) => shapesEn[i]).join(", ");
      return D(`आकृति-क्रम ${shown}, … इसी चक्र में चलता है। ${pos}वीं आकृति की भुजाएँ कितनी होंगी?`,
        `The shape pattern ${shownEn}, … continues in the same cycle. How many sides will the ${pos}th shape have?`, sides[(pos - 1) % 3],
        `चक्र हर 3 आकृतियों पर दोहराता है, ${pos}वीं आकृति ${shapesHi[(pos - 1) % 3]} है जिसकी भुजाएँ ${sides[(pos - 1) % 3]} हैं।`); },
    (r, d) => { const k = ri(r, 5, small ? 9 : 14);
      return D(`बिंदु-आकृति के पहले चित्र में 1 बिंदु, दूसरे में 4 बिंदु और तीसरे में 9 बिंदु हैं, यही क्रम चलता है। ${k}वें चित्र में बिंदु कितने होंगे?`,
        `In a dot pattern, the first figure has 1 dot, the second has 4 dots and the third has 9 dots, and this pattern continues. How many dots will the ${k}th figure have?`, k * k,
        `बिंदुओं की गिनती चित्र-संख्या का वर्ग है, ${k}² = ${k * k} बिंदु होंगे।`); },
    (r, d) => { const a = ri(r, 10, 24 + up(d) * 2), upStep = ri(r, 5, 9), downStep = ri(r, 2, 4);
      const seq = [a, a + upStep, a + upStep - downStep, a + 2 * upStep - downStep, a + 2 * upStep - 2 * downStep];
      return D(`क्रम ${L(seq)}, … में बारी-बारी से ${upStep} बढ़ता और ${downStep} घटता है। अगली संख्या कितनी होगी?`,
        `In the sequence ${L(seq)}, …, the numbers alternately increase by ${upStep} and decrease by ${downStep}. What will the next number be?`, seq[4] + upStep,
        `अगली बार ${upStep} बढ़ेगा, संख्या ${seq[4]} + ${upStep} = ${seq[4] + upStep} होगी।`); },
    (r, d) => { const a = ri(r, 3, 12 + up(d)), s = ri(r, 2, 5);
      const seq = [a, a + s, a + 3 * s, a + 6 * s];
      return D(`क्रम ${L(seq)}, … में अंतर हर बार ${s} बढ़ रहा है। अगली संख्या कितनी होगी?`,
        `In the sequence ${L(seq)}, …, the difference increases by ${s} each time. What will the next number be?`, a + 10 * s,
        `अगला अंतर ${4 * s} होगा, अगली संख्या ${seq[3]} + ${4 * s} = ${a + 10 * s} होगी।`); },
    (r, d) => { const a = ri(r, 2, 6), c = ri(r, 1, 4);
      const seq = [a]; for (let i = 0; i < 3; i++) seq.push(seq[i] * 2 + c);
      return D(`क्रम ${L(seq)}, … में हर संख्या पिछली संख्या को दोगुना करके ${c} जोड़ने से बनती है। अगली संख्या कितनी होगी?`,
        `In the sequence ${L(seq)}, …, each number is made by doubling the previous number and adding ${c}. What will the next number be?`, seq[3] * 2 + c,
        `अगली संख्या ${seq[3]} × 2 + ${c} = ${seq[3] * 2 + c} होगी।`); },
    (r, d) => { const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31];
      const i = ri(r, 0, small ? 4 : 6); const seq = primes.slice(i, i + 4);
      return D(`अभाज्य संख्याओं का क्रम ${L(seq)}, … आगे बढ़ता है। अगली संख्या कितनी होगी?`,
        `The sequence of prime numbers ${L(seq)}, … continues. What will the next number be?`, primes[i + 4],
        `इसके बाद की अभाज्य संख्या ${primes[i + 4]} है।`); },
    (r, d) => { const n = ri(r, small ? 8 : 14, small ? 15 : 30);
      return D(`सम संख्याओं 2, 4, 6, 8, … का ${n}वाँ पद कितना होगा?`,
        `What will be the ${n}th term of the even numbers 2, 4, 6, 8, …?`, 2 * n,
        `${n}वीं सम संख्या 2 × ${n} = ${2 * n} होगी।`); },
    (r, d) => { const n = ri(r, small ? 8 : 14, small ? 15 : 30);
      return D(`विषम संख्याओं 1, 3, 5, 7, … का ${n}वाँ पद कितना होगा?`,
        `What will be the ${n}th term of the odd numbers 1, 3, 5, 7, …?`, 2 * n - 1,
        `${n}वीं विषम संख्या 2 × ${n} − 1 = ${2 * n - 1} होगी।`); },
    (r, d) => { const k = pick(r, [3, 4, 6, 7]), n = ri(r, 6, small ? 12 : 20);
      const seq = [k, 2 * k, 3 * k, 4 * k];
      return D(`${k} के गुणजों का क्रम ${L(seq)}, … चलता है। ${n}वाँ गुणज कितना होगा?`,
        `The sequence of multiples of ${k} is ${L(seq)}, …. What will the ${n}th multiple be?`, k * n,
        `${n}वाँ गुणज ${k} × ${n} = ${k * n} होगा।`); },
    (r, d) => { const a = ri(r, 2, 8), b = ri(r, 3, 10);
      const seq = [a, b, a + b, a + 2 * b, 2 * a + 3 * b];
      return D(`क्रम ${L(seq)}, … में हर संख्या पिछली दो संख्याओं का योग है। अगली संख्या कितनी होगी?`,
        `In the sequence ${L(seq)}, …, each number is the sum of the previous two numbers. What will the next number be?`, seq[3] + seq[4],
        `अगली संख्या ${seq[3]} + ${seq[4]} = ${seq[3] + seq[4]} होगी।`); },
    (r, d) => { const a = pick(r, small ? [2] : [2, 3]);
      const seq = [a, a * a, a ** 3];
      return D(`क्रम ${L(seq)}, … में घातांक हर बार एक बढ़ रहा है। अगली संख्या कितनी होगी?`,
        `In the sequence ${L(seq)}, …, the exponent increases by one each time. What will the next number be?`, a ** 4,
        `अगली संख्या ${a}⁴ = ${a ** 4} होगी।`); },
    (r, d) => { const n = ri(r, 7, small ? 11 : 16);
      const seq = [n, n - 1, n - 2, n - 3].map((x) => x * x);
      return D(`घटते वर्गों का क्रम ${L(seq)}, … दिया है। अगली संख्या कितनी होगी?`,
        `The sequence of decreasing squares ${L(seq)}, … is given. What will the next number be?`, (n - 4) * (n - 4),
        `ये ${n}², ${n - 1}², ${n - 2}², ${n - 3}² हैं, अगली संख्या ${n - 4}² = ${(n - 4) * (n - 4)} होगी।`); },
    (r, d) => { const a = ri(r, 3, 10 + up(d)), b = ri(r, 20, 34 + up(d) * 2), s1 = ri(r, 3, 6), s2 = ri(r, 2, 5);
      const seq = [a, b, a + s1, b + s2, a + 2 * s1, b + 2 * s2];
      return D(`मिले-जुले क्रम ${L(seq)}, … में विषम स्थानों और सम स्थानों के अलग-अलग नियम हैं। अगली संख्या कितनी होगी?`,
        `In the mixed sequence ${L(seq)}, …, the odd positions and even positions follow separate rules. What will the next number be?`, a + 3 * s1,
        `अगला स्थान विषम है, वहाँ हर बार ${s1} बढ़ता है, संख्या ${seq[4]} + ${s1} = ${a + 3 * s1} होगी।`); },
    (r, d) => { const a = ri(r, 1, 4);
      const seq = [0, 1, 2, 3].map((i) => `${a + i}/${a + i + 1}`);
      return D(`भिन्नों का क्रम ${seq.join(", ")}, … चलता है। अगला पद कितना होगा?`,
        `The sequence of fractions ${seq.join(", ")}, … continues. What will the next term be?`, `${a + 4}/${a + 5}`,
        `अंश और हर दोनों एक-एक बढ़ रहे हैं, अगला पद ${a + 4}/${a + 5} होगा।`); },
    (r, d) => { const start = pick(r, [1, 2, 3]);
      const letters = [0, 1, 2, 3].map((i) => String.fromCharCode(64 + start + 2 * i));
      return D(`अक्षर-क्रम ${letters.join(", ")}, … में हर बार एक अक्षर छोड़कर अगला अक्षर आता है। अगले अक्षर का वर्णमाला में स्थान कितना होगा?`,
        `In the letter pattern ${letters.join(", ")}, …, one letter is skipped each time. What will be the position of the next letter in the alphabet?`, start + 8,
        `स्थान हर बार 2 बढ़ रहा है, अगले अक्षर का स्थान ${start + 6} + 2 = ${start + 8} होगा।`); },
    (r, d) => { const date = ri(r, 2, 9);
      const seq = [date, date + 7, date + 14];
      return D(`कैलेंडर में एक ही वार की तारीखें ${L(seq)} हैं। उसी वार की अगली तारीख कितनी होगी?`,
        `The dates of the same weekday in a calendar are ${L(seq)}. What will be the next date of the same weekday?`, date + 21,
        `एक ही वार हर 7 दिन बाद आता है, अगली तारीख ${date + 14} + 7 = ${date + 21} होगी।`); },
    (r, d) => { const a = ri(r, 8, 16 + up(d)), s = pick(r, [2, 3]), k = ri(r, 4, small ? 7 : 10);
      const total = k * a + s * k * (k - 1) / 2;
      return D(`सभा की पहली पंक्ति में ${a} कुर्सियाँ हैं और हर अगली पंक्ति में ${s} कुर्सियाँ बढ़ जाती हैं। ${k} पंक्तियों में कुल कुर्सियाँ कितनी होंगी?`,
        `The first row of a hall has ${a} chairs and each next row has ${s} more chairs. How many chairs will there be in ${k} rows in all?`, total,
        `पंक्तियों की कुर्सियाँ जोड़ने पर कुल ${total} कुर्सियाँ होंगी।`); },
    (r, d) => { const k = ri(r, 4, small ? 9 : 14);
      return D(`वर्गाकार बगीचे की हर भुजा पर कोनों समेत ${k} टाइलें लगी हैं। बगीचे की सीमा पर कुल टाइलें कितनी हैं?`,
        `Each side of a square garden has ${k} tiles including the corners. How many tiles are there on the boundary of the garden in all?`, 4 * k - 4,
        `चारों भुजाओं पर 4 × ${k} टाइलें गिनने पर कोने दो बार आते हैं, कुल टाइलें 4 × ${k} − 4 = ${4 * k - 4} हैं।`); },
    (r, d) => { const n = ri(r, 5, small ? 9 : 14);
      return D(`${n} बिंदुओं में से हर दो बिंदुओं को एक रेखाखंड से जोड़ा जाता है। रेखाखंड कुल कितने बनेंगे?`,
        `Every pair of ${n} points is joined by a line segment. How many line segments will be formed in all?`, n * (n - 1) / 2,
        `रेखाखंडों की गिनती ${n} × ${n - 1} ÷ 2 = ${n * (n - 1) / 2} होगी।`); },
    (r, d) => { const k = ri(r, 5, small ? 9 : 14);
      return D(`सीढ़ी-आकृति में पहले चरण में 1 ब्लॉक, दूसरे चरण में 2 ब्लॉक और इसी क्रम में ब्लॉक जुड़ते हैं। ${k} चरणों तक कुल ब्लॉक कितने होंगे?`,
        `In a staircase pattern, the first step has 1 block, the second step has 2 blocks, and blocks are added in this order. How many blocks will there be up to ${k} steps in all?`, k * (k + 1) / 2,
        `कुल ब्लॉक 1 से ${k} तक का योग है, अर्थात ${k * (k + 1) / 2} हैं।`); },
    (r, d) => { const a = ri(r, 5, 10), c = ri(r, 1, 3);
      const seq = [a]; for (let i = 0; i < 3; i++) seq.push(seq[i] * 3 - c);
      return D(`क्रम ${L(seq)}, … में हर संख्या पिछली संख्या को तिगुना करके ${c} घटाने से बनती है। अगली संख्या कितनी होगी?`,
        `In the sequence ${L(seq)}, …, each number is made by tripling the previous number and subtracting ${c}. What will the next number be?`, seq[3] * 3 - c,
        `अगली संख्या ${seq[3]} × 3 − ${c} = ${seq[3] * 3 - c} होगी।`); },
    (r, d) => { const n = ri(r, 2, small ? 5 : 8);
      const seq = [n, n + 1, n + 2, n + 3].map((x) => x * x + 1);
      return D(`क्रम ${L(seq)}, … में हर संख्या किसी वर्ग से एक अधिक है। अगली संख्या कितनी होगी?`,
        `In the sequence ${L(seq)}, …, each number is one more than a square. What will the next number be?`, (n + 4) * (n + 4) + 1,
        `अगली संख्या ${n + 4}² + 1 = ${(n + 4) * (n + 4) + 1} होगी।`); },
    (r, d) => { const n = ri(r, 2, small ? 4 : 6);
      const seq = [n, n + 1, n + 2].map((x) => x ** 3 - 1);
      return D(`क्रम ${L(seq)}, … में हर संख्या किसी घन से एक कम है। अगली संख्या कितनी होगी?`,
        `In the sequence ${L(seq)}, …, each number is one less than a cube. What will the next number be?`, (n + 3) ** 3 - 1,
        `अगली संख्या ${n + 3}³ − 1 = ${(n + 3) ** 3 - 1} होगी।`); },
    (r, d) => { const total = pick(r, small ? [14, 18, 22] : [26, 30, 38]);
      const count = Math.floor((total + 2) / 4) + Math.floor((total + 1) / 4);
      return D(`आकृति-क्रम त्रिभुज, वर्ग, त्रिभुज, वृत्त, … इसी चक्र में दोहराया जाता है। पहले ${total} स्थानों में त्रिभुज कितनी बार आएगा?`,
        `The shape pattern triangle, square, triangle, circle, … repeats in this cycle. In the first ${total} positions, how many times will the triangle appear?`, count,
        `हर 4 स्थानों के चक्र में त्रिभुज 2 बार आता है, पहले ${total} स्थानों में त्रिभुज ${count} बार आएगा।`); },
    (r, d) => { const n = ri(r, small ? 12 : 20, small ? 20 : 40);
      return D(`तीली-आकृति के किसी भी चित्र में तीलीयों की संख्या चित्र-संख्या के तिगुने से एक अधिक होती है। ${n}वें चित्र में तीलीयाँ कितनी होंगी?`,
        `In a matchstick pattern, the number of matchsticks in any figure is one more than three times the figure number. How many matchsticks will the ${n}th figure have?`, 3 * n + 1,
        `तीलीयाँ 3 × ${n} + 1 = ${3 * n + 1} होंगी।`); },
  ];

  switch (skill) {
    case "data": return data;
    case "prob": return prob;
    case "power": return power;
    case "square": return square;
    case "cube": return cube;
    case "pattern": return pattern;
    default: return [];
  }
}
