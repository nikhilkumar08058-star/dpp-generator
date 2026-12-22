// Test Paper ke naye sawal-template (measure, area, solid, circle,
// triangle) — har skill ke 44 alag dhaanche: seedha, ulta, kharch/
// baad, ikayi badlav, tulna, bacha hua hissa, guna-bhaag sambandh
// aur missing naap. Jawab hamesha chhota numeric (number + chhoti
// ikayi), koi figure nahi — saara data shabdo me. Pi = 22/7,
// jawab 2 dashamlav tak gol. Class 3 me dashamlav jawab nahi
// (poornank wale naap), class 3-5 me rinatmak kabhi nahi.
import type { Difficulty } from "../types";

export interface TestDraft {
  topicId: string; textHi: string; textEn: string;
  answer: string; solutionHi: string; solutionEn?: string;
}
type R = () => number;
export type TestTemplate = (r: R, d: Difficulty) => TestDraft;

const ri = (r: R, lo: number, hi: number) =>
  lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, a: T[]) => a[Math.floor(r() * a.length)];
const PI = 22 / 7;
const fmt = (x: number) => String(Math.round(x * 100) / 100);
const Q = (topicId: string, textHi: string, textEn: string,
  answer: string, solutionHi: string): TestDraft =>
  ({ topicId, textHi, textEn, answer, solutionHi });
/** Class level: 3->0, 4-5->1, 6-7->2, 8+->3 (number ka size). */
const lv = (cls: number) => (cls <= 3 ? 0 : cls <= 5 ? 1 : cls <= 7 ? 2 : 3);
/** Pi wali trijya: chhoti class / aasan level par 7 ki guna
 *  (jawab poornank), badi class ke kathin level par koi bhi. */
const pr = (r: R, cls: number, d: Difficulty) =>
  cls <= 5 || d <= 2 ? 7 * ri(r, 1, cls <= 3 ? 2 : 3) : ri(r, 4, 18);
const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13],
  [9, 12, 15], [8, 15, 17], [12, 16, 20]];

// ---------------- measure: naap ikayi badlav ----------------
function measureT(topicId: string, cls: number): TestTemplate[] {
  const L = lv(cls);
  return [
    (r, d) => { const a = ri(r, 2, 9 + L * 3 + d);
      return Q(topicId,
        `एक रस्सी ${a} मीटर लंबी है। सेमी में इसकी लंबाई कितनी होगी?`,
        `A rope is ${a} metres long. What is its length in centimetres?`,
        `${a * 100} सेमी`,
        `1 मीटर = 100 सेमी, इसलिए ${a} × 100 = ${a * 100} सेमी।`); },
    (r, d) => { const a = ri(r, 2, 12 + L * 4 + d);
      return Q(topicId,
        `एक तार ${a * 100} सेमी लंबा है। मीटर में इसकी लंबाई कितनी होगी?`,
        `A wire is ${a * 100} cm long. What is its length in metres?`,
        `${a} मीटर`,
        `${a * 100} ÷ 100 = ${a} मीटर।`); },
    (r, d) => { const a = ri(r, 2, 9 + L * 5 + d);
      return Q(topicId,
        `दो गाँवों के बीच की दूरी ${a} किमी है। मीटर में यह दूरी कितनी होगी?`,
        `The distance between two villages is ${a} km. What is this distance in metres?`,
        `${a * 1000} मीटर`,
        `1 किमी = 1000 मीटर, इसलिए ${a} × 1000 = ${a * 1000} मीटर।`); },
    (r, d) => { const m = cls <= 3 ? ri(r, 2, 9) * 1000
        : ri(r, 3, 19 + L * 10 + d) * 500;
      return Q(topicId,
        `एक सड़क ${m} मीटर लंबी है। किमी में सड़क की लंबाई कितनी होगी?`,
        `A road is ${m} metres long. What is the length of the road in kilometres?`,
        `${fmt(m / 1000)} किमी`,
        `${m} ÷ 1000 = ${fmt(m / 1000)} किमी।`); },
    (r, d) => { const a = ri(r, 3, 40 + L * 20 + d * 5);
      return Q(topicId,
        `एक पेंसिल ${a} सेमी लंबी है। मिमी में इसकी लंबाई कितनी होगी?`,
        `A pencil is ${a} cm long. What is its length in millimetres?`,
        `${a * 10} मिमी`,
        `1 सेमी = 10 मिमी, इसलिए ${a} × 10 = ${a * 10} मिमी।`); },
    (r, d) => { const mm = cls <= 3 ? ri(r, 2, 18) * 10
        : ri(r, 25, 185 + L * 40 + d * 10);
      return Q(topicId,
        `एक कील ${mm} मिमी लंबी है। सेमी में इसकी लंबाई कितनी होगी?`,
        `A nail is ${mm} mm long. What is its length in centimetres?`,
        `${fmt(mm / 10)} सेमी`,
        `${mm} ÷ 10 = ${fmt(mm / 10)} सेमी।`); },
    (r, d) => { const a = ri(r, 1, 4 + L), b = ri(r, 10, 90),
        c = ri(r, 1, 3 + L + d), e = ri(r, 10, 90);
      const total = (a + c) * 100 + b + e;
      return Q(topicId,
        `पहली रस्सी ${a} मीटर ${b} सेमी और दूसरी रस्सी ${c} मीटर ${e} सेमी लंबी है। दोनों रस्सियों की कुल लंबाई कितने सेमी होगी?`,
        `The first rope is ${a} metres ${b} cm long and the second rope is ${c} metres ${e} cm long. What is the total length of the two ropes in centimetres?`,
        `${total} सेमी`,
        `(${a} + ${c}) × 100 + ${b} + ${e} = ${total} सेमी।`); },
    (r, d) => { const a = ri(r, 2, 6 + L + d), b = ri(r, 20, 95),
        cut = ri(r, 40, 150);
      const rem = a * 100 + b - cut;
      return Q(topicId,
        `एक रस्सी ${a} मीटर ${b} सेमी लंबी है। इसमें से ${cut} सेमी काट ली गई। बची हुई रस्सी कितने सेमी लंबी है?`,
        `A rope is ${a} metres ${b} cm long. ${cut} cm is cut off from it. How long is the remaining rope in centimetres?`,
        `${rem} सेमी`,
        `${a} × 100 + ${b} − ${cut} = ${rem} सेमी।`); },
    (r, d) => { const a = ri(r, 2, 15 + L * 10 + d * 2);
      return Q(topicId,
        `एक थैले में ${a} किग्रा चावल है। ग्राम में चावल का वजन कितना होगा?`,
        `A bag contains ${a} kg of rice. What is the weight of the rice in grams?`,
        `${a * 1000} ग्राम`,
        `1 किग्रा = 1000 ग्राम, इसलिए ${a} × 1000 = ${a * 1000} ग्राम।`); },
    (r, d) => { const g = cls <= 3 ? ri(r, 2, 15) * 1000
        : ri(r, 15, 95 + L * 40 + d * 10) * 100;
      return Q(topicId,
        `एक पैकेट का वजन ${g} ग्राम है। किग्रा में इसका वजन कितना होगा?`,
        `A packet weighs ${g} grams. What is its weight in kilograms?`,
        `${fmt(g / 1000)} किग्रा`,
        `${g} ÷ 1000 = ${fmt(g / 1000)} किग्रा।`); },
    (r, d) => { const a = ri(r, 1, 8 + L * 3 + d), b = ri(r, 50, 950);
      return Q(topicId,
        `एक बोरा ${a} किग्रा ${b} ग्राम का है। ग्राम में बोरे का कुल वजन कितना होगा?`,
        `A sack weighs ${a} kg ${b} grams. What is the total weight of the sack in grams?`,
        `${a * 1000 + b} ग्राम`,
        `${a} × 1000 + ${b} = ${a * 1000 + b} ग्राम।`); },
    (r, d) => { const a = ri(r, 3, 12 + L * 4 + d), g1 = ri(r, 0, 900),
        c = ri(r, 1, a - 1), g2 = ri(r, 0, 900);
      const w1 = a * 1000 + g1, w2 = c * 1000 + g2;
      return Q(topicId,
        `पहली बोरी का वजन ${a} किग्रा ${g1} ग्राम और दूसरी बोरी का वजन ${c} किग्रा ${g2} ग्राम है। दोनों बोरियों के वजन में कितने ग्राम का अंतर है?`,
        `The first sack weighs ${a} kg ${g1} grams and the second sack weighs ${c} kg ${g2} grams. What is the difference in their weights in grams?`,
        `${w1 - w2} ग्राम`,
        `${w1} − ${w2} = ${w1 - w2} ग्राम।`); },
    (r, d) => { const a = ri(r, 2, 20 + L * 10 + d * 3);
      return Q(topicId,
        `एक जग में ${a} लीटर पानी है। मिलीलीटर में पानी कितना होगा?`,
        `A jug contains ${a} litres of water. How much water is that in millilitres?`,
        `${a * 1000} मिलीलीटर`,
        `1 लीटर = 1000 मिलीलीटर, इसलिए ${a} × 1000 = ${a * 1000} मिलीलीटर।`); },
    (r, d) => { const ml = cls <= 3 ? ri(r, 2, 15) * 1000
        : ri(r, 15, 95 + L * 40 + d * 10) * 100;
      return Q(topicId,
        `एक बोतल में ${ml} मिलीलीटर दूध है। लीटर में दूध कितना होगा?`,
        `A bottle contains ${ml} millilitres of milk. How much milk is that in litres?`,
        `${fmt(ml / 1000)} लीटर`,
        `${ml} ÷ 1000 = ${fmt(ml / 1000)} लीटर।`); },
    (r, d) => { const jug = ri(r, 2, 10 + L * 4 + d),
        bottle = pick(r, [200, 250, 500]);
      const count = (jug * 1000) / bottle;
      return Q(topicId,
        `एक जग में ${jug} लीटर पानी है। ${bottle} मिलीलीटर वाली बोतल से कितनी बोतलें भरेंगी?`,
        `A jug contains ${jug} litres of water. How many bottles of ${bottle} millilitres each can be filled from it?`,
        `${count} बोतलें`,
        `${jug} × 1000 ÷ ${bottle} = ${count} बोतलें।`); },
    (r, d) => { const tank = ri(r, 5, 20 + L * 10 + d * 3),
        out = ri(r, 5, tank * 10 - 5) * 100;
      return Q(topicId,
        `एक टंकी में ${tank} लीटर पानी है। इसमें से ${out} मिलीलीटर पानी निकाल लिया गया। टंकी में मिलीलीटर में कितना पानी बचा?`,
        `A tank contains ${tank} litres of water. ${out} millilitres of water is taken out. How much water is left in the tank in millilitres?`,
        `${tank * 1000 - out} मिलीलीटर`,
        `${tank} × 1000 − ${out} = ${tank * 1000 - out} मिलीलीटर।`); },
    (r, d) => { const a = ri(r, 2, 12 + L * 5 + d * 2);
      return Q(topicId,
        `एक यात्रा ${a} घंटे चली। मिनट में यात्रा का समय कितना होगा?`,
        `A journey lasted ${a} hours. What is the journey time in minutes?`,
        `${a * 60} मिनट`,
        `1 घंटा = 60 मिनट, इसलिए ${a} × 60 = ${a * 60} मिनट।`); },
    (r, d) => { const min = cls <= 3 ? ri(r, 2, 10) * 60
        : ri(r, 3, 15 + L * 6 + d * 2) * 30;
      return Q(topicId,
        `एक फिल्म ${min} मिनट चली। घंटे में फिल्म का समय कितना होगा?`,
        `A film ran for ${min} minutes. What is the film time in hours?`,
        `${fmt(min / 60)} घंटे`,
        `${min} ÷ 60 = ${fmt(min / 60)} घंटे।`); },
    (r, d) => { const a = ri(r, 2, 15 + L * 10 + d * 3);
      return Q(topicId,
        `${a} दिन में कितने घंटे होते हैं?`,
        `How many hours are there in ${a} days?`,
        `${a * 24} घंटे`,
        `1 दिन = 24 घंटे, इसलिए ${a} × 24 = ${a * 24} घंटे।`); },
    (r, d) => { const w = ri(r, 2, 12 + L * 8 + d * 3);
      return Q(topicId,
        `${w * 7} दिन में कितने सप्ताह होते हैं?`,
        `How many weeks are there in ${w * 7} days?`,
        `${w} सप्ताह`,
        `${w * 7} ÷ 7 = ${w} सप्ताह।`); },
    (r, d) => { const a = ri(r, 1, 4 + L), b = ri(r, 10, 55),
        c = ri(r, 1, 3 + L + d), e = ri(r, 10, 55);
      const total = (a + c) * 60 + b + e;
      return Q(topicId,
        `पढ़ाई में ${a} घंटे ${b} मिनट और खेल में ${c} घंटे ${e} मिनट लगे। दोनों में कुल कितने मिनट लगे?`,
        `Study took ${a} hours ${b} minutes and games took ${c} hours ${e} minutes. How many minutes did both take in all?`,
        `${total} मिनट`,
        `(${a} + ${c}) × 60 + ${b} + ${e} = ${total} मिनट।`); },
    (r, d) => { const h = ri(r, 2, 4 + L + (d >= 4 ? 1 : 0)),
        seen = ri(r, 20, h * 60 - 20);
      return Q(topicId,
        `एक फिल्म ${h} घंटे की है। ${seen} मिनट देख ली गई है। फिल्म के कितने मिनट बचे हैं?`,
        `A film is ${h} hours long. ${seen} minutes of it have been watched. How many minutes of the film are left?`,
        `${h * 60 - seen} मिनट`,
        `${h} × 60 − ${seen} = ${h * 60 - seen} मिनट।`); },
    (r, d) => { const a = ri(r, 3, 12 + L * 6 + d * 2),
        n = pick(r, [4, 5, 10, 20, 25]);
      return Q(topicId,
        `एक रस्सी ${a} मीटर लंबी है। इसे ${n} बराबर टुकड़ों में काटा गया। हर टुकड़ा कितने सेमी लंबा होगा?`,
        `A rope is ${a} metres long. It is cut into ${n} equal pieces. How long will each piece be in centimetres?`,
        `${(a * 100) / n} सेमी`,
        `${a} × 100 ÷ ${n} = ${(a * 100) / n} सेमी।`); },
    (r, d) => { const p = pick(r, [15, 20, 25, 30, 40, 50]),
        count = ri(r, 6, 30 + L * 12 + d * 4);
      return Q(topicId,
        `एक तार ${p * count} सेमी लंबा है। ${p} सेमी के कितने टुकड़े बनेंगे?`,
        `A wire is ${p * count} cm long. How many pieces of ${p} cm each can be made from it?`,
        `${count} टुकड़े`,
        `${p * count} ÷ ${p} = ${count} टुकड़े।`); },
    (r, d) => { const a = ri(r, 4, 20 + L * 12 + d * 3),
        n = pick(r, [4, 5, 8, 10]);
      return Q(topicId,
        `${a} किग्रा चीनी ${n} बराबर थैलों में भरी गई। हर थैले में कितने ग्राम चीनी है?`,
        `${a} kg of sugar is packed into ${n} equal bags. How many grams of sugar are there in each bag?`,
        `${(a * 1000) / n} ग्राम`,
        `${a} × 1000 ÷ ${n} = ${(a * 1000) / n} ग्राम।`); },
    (r, d) => { const brick = pick(r, [250, 500]),
        n = 4 * ri(r, 2, 15 + L * 8 + d * 3);
      return Q(topicId,
        `एक ईंट का वजन ${brick} ग्राम है। ${n} ईंटों का कुल वजन कितने किग्रा होगा?`,
        `One brick weighs ${brick} grams. What will be the total weight of ${n} bricks in kilograms?`,
        `${(brick * n) / 1000} किग्रा`,
        `${brick} × ${n} ÷ 1000 = ${(brick * n) / 1000} किग्रा।`); },
    (r, d) => { const glass = pick(r, [200, 250, 500]),
        k = ri(r, 2, 12 + L * 6 + d * 2), n = (1000 / glass) * k;
      return Q(topicId,
        `एक गिलास में ${glass} मिलीलीटर पानी आता है। ${n} गिलासों में कुल कितने लीटर पानी आएगा?`,
        `One glass holds ${glass} millilitres of water. How many litres of water will ${n} glasses hold in all?`,
        `${k} लीटर`,
        `${glass} × ${n} ÷ 1000 = ${k} लीटर।`); },
    (r, d) => { const dist = cls <= 3 ? ri(r, 2, 12) * 500
        : ri(r, 6, 40 + L * 20 + d * 6) * 250;
      return Q(topicId,
        `घर से स्कूल की दूरी ${dist} मीटर है। स्कूल जाकर घर लौटने में कुल कितने किमी चलना होगा?`,
        `The distance from home to school is ${dist} metres. How many kilometres will one walk in going to school and returning home?`,
        `${fmt((dist * 2) / 1000)} किमी`,
        `${dist} × 2 ÷ 1000 = ${fmt((dist * 2) / 1000)} किमी।`); },
    (r, d) => { const a = ri(r, 3, 8 + L + d), c = ri(r, 1, a - 1),
        b = ri(r, 10, 95), e = ri(r, 10, 95);
      const diff = (a - c) * 100 + b - e;
      return Q(topicId,
        `पहली रस्सी ${a} मीटर ${b} सेमी और दूसरी रस्सी ${c} मीटर ${e} सेमी लंबी है। पहली रस्सी दूसरी से कितने सेमी लंबी है?`,
        `The first rope is ${a} metres ${b} cm long and the second rope is ${c} metres ${e} cm long. How many centimetres longer is the first rope than the second?`,
        `${diff} सेमी`,
        `(${a} − ${c}) × 100 + ${b} − ${e} = ${diff} सेमी।`); },
    (r, d) => { const h1 = ri(r, 60, 170 + L * 5 + d * 2),
        h2 = ri(r, 30, h1 - 10);
      return Q(topicId,
        `एक पौधा ${h1} सेमी ऊँचा है और दूसरा पौधा ${h2} सेमी ऊँचा है। दोनों की ऊँचाई में कितने मिमी का अंतर है?`,
        `One plant is ${h1} cm tall and another plant is ${h2} cm tall. What is the difference in their heights in millimetres?`,
        `${(h1 - h2) * 10} मिमी`,
        `(${h1} − ${h2}) × 10 = ${(h1 - h2) * 10} मिमी।`); },
    (r, d) => { const total = ri(r, 300, 900 + L * 400 + d * 100),
        a = ri(r, 1, Math.floor(total / 100) - 1);
      return Q(topicId,
        `एक रस्सी कुल ${total} सेमी लंबी है। एक हिस्सा ${a} मीटर का है। दूसरा हिस्सा कितने सेमी का होगा?`,
        `The total length of a rope is ${total} cm. One part is ${a} metres. How long will the other part be in centimetres?`,
        `${total - a * 100} सेमी`,
        `${total} − ${a} × 100 = ${total - a * 100} सेमी।`); },
    (r, d) => { const a = ri(r, 5, 20 + L * 12 + d * 3),
        g = ri(r, 5, a * 10 - 5) * 100;
      return Q(topicId,
        `दो थैलों का कुल वजन ${a} किग्रा है। एक थैले का वजन ${g} ग्राम है। दूसरे थैले का वजन कितने ग्राम होगा?`,
        `The total weight of two bags is ${a} kg. One bag weighs ${g} grams. What will the other bag weigh in grams?`,
        `${a * 1000 - g} ग्राम`,
        `${a} × 1000 − ${g} = ${a * 1000 - g} ग्राम।`); },
    (r, d) => { const total = ri(r, 2000, 9000 + L * 4000 + d * 1000),
        a = ri(r, 1, Math.floor(total / 1000) - 1);
      return Q(topicId,
        `एक जग और एक बोतल में कुल ${total} मिलीलीटर पानी है। जग में ${a} लीटर पानी है। बोतल का पानी मिलीलीटर में कितना होगा?`,
        `A jug and a bottle together contain ${total} millilitres of water. The jug contains ${a} litres. How much water does the bottle contain in millilitres?`,
        `${total - a * 1000} मिलीलीटर`,
        `${total} − ${a} × 1000 = ${total - a * 1000} मिलीलीटर।`); },
    (r, d) => { const a = ri(r, 2, 20 + L * 15 + d * 4);
      return Q(topicId,
        `${a} क्विंटल गेहूँ कितने किग्रा होगा?`,
        `How many kilograms are there in ${a} quintals of wheat?`,
        `${a * 100} किग्रा`,
        `1 क्विंटल = 100 किग्रा, इसलिए ${a} × 100 = ${a * 100} किग्रा।`); },
    (r, d) => { const a = ri(r, 2, 15 + L * 12 + d * 3);
      return Q(topicId,
        `${a} टन कोयला कितने क्विंटल होगा?`,
        `How many quintals are there in ${a} tonnes of coal?`,
        `${a * 10} क्विंटल`,
        `1 टन = 10 क्विंटल, इसलिए ${a} × 10 = ${a * 10} क्विंटल।`); },
    (r, d) => { const w = ri(r, 1, 4 + L + (d >= 4 ? 2 : 0));
      return Q(topicId,
        `${w} सप्ताह में कितने घंटे होते हैं?`,
        `How many hours are there in ${w} weeks?`,
        `${w * 168} घंटे`,
        `${w} × 7 × 24 = ${w * 168} घंटे।`); },
    (r, d) => { const a = ri(r, 1, 5 + L + (d >= 4 ? 2 : 0));
      return Q(topicId,
        `${a} दिन में कितने मिनट होते हैं?`,
        `How many minutes are there in ${a} days?`,
        `${a * 1440} मिनट`,
        `${a} × 24 × 60 = ${a * 1440} मिनट।`); },
    (r, d) => { const a = ri(r, 1, 9 + L * 4 + d), b = ri(r, 50, 950);
      return Q(topicId,
        `एक दूरी ${a} किमी ${b} मीटर है। मीटर में यह दूरी कितनी होगी?`,
        `A distance is ${a} km ${b} metres. What is this distance in metres?`,
        `${a * 1000 + b} मीटर`,
        `${a} × 1000 + ${b} = ${a * 1000 + b} मीटर।`); },
    (r, d) => { const a = ri(r, 1, 5 + L + d), b = ri(r, 10, 95);
      return Q(topicId,
        `एक छड़ ${a} मीटर ${b} सेमी लंबी है। मिमी में छड़ की लंबाई कितनी होगी?`,
        `A rod is ${a} metres ${b} cm long. What is the length of the rod in millimetres?`,
        `${(a * 100 + b) * 10} मिमी`,
        `(${a} × 100 + ${b}) × 10 = ${(a * 100 + b) * 10} मिमी।`); },
    (r, d) => { const a = ri(r, 1, 9 + L * 6 + d * 2), b = ri(r, 100, 900);
      return Q(topicId,
        `एक थैले का वजन ${a * 1000 + b} ग्राम है। इसमें पूरे किग्रा कितने हैं?`,
        `A bag weighs ${a * 1000 + b} grams. How many whole kilograms are there in it?`,
        `${a} किग्रा`,
        `${a * 1000 + b} ग्राम = ${a} किग्रा ${b} ग्राम, इसलिए पूरे किग्रा ${a} हैं।`); },
    (r, d) => { const a = ri(r, 1, 9 + L * 6 + d * 2), b = ri(r, 100, 900);
      return Q(topicId,
        `एक जग में ${a * 1000 + b} मिलीलीटर पानी है। इसमें पूरे लीटर कितने हैं?`,
        `A jug contains ${a * 1000 + b} millilitres of water. How many whole litres are there in it?`,
        `${a} लीटर`,
        `${a * 1000 + b} मिलीलीटर = ${a} लीटर ${b} मिलीलीटर, इसलिए पूरे लीटर ${a} हैं।`); },
    (r, d) => { const a = ri(r, 1, 9 + L * 6 + d * 2), b = ri(r, 10, 95);
      return Q(topicId,
        `एक रस्सी ${a * 100 + b} सेमी लंबी है। इसमें पूरे मीटर कितने हैं?`,
        `A rope is ${a * 100 + b} cm long. How many whole metres are there in it?`,
        `${a} मीटर`,
        `${a * 100 + b} सेमी = ${a} मीटर ${b} सेमी, इसलिए पूरे मीटर ${a} हैं।`); },
    (r, d) => { const s = ri(r, 1, 7),
        dur = ri(r, 1, Math.min(4 + L + (d >= 4 ? 1 : 0), 12 - s));
      const end = s + dur;
      return Q(topicId,
        `पढ़ाई ${s} बजे शुरू हुई और ${end} बजे खत्म हुई। पढ़ाई कितने घंटे चली?`,
        `Study started at ${s} o'clock and ended at ${end} o'clock. For how many hours did the study go on?`,
        `${dur} घंटे`,
        `${s} बजे से ${dur} घंटे बाद ${end} बजे होते हैं, इसलिए पढ़ाई ${dur} घंटे चली।`); },
    (r, d) => { const a = 4 * ri(r, 1, 10 + L * 6 + d * 2);
      return Q(topicId,
        `एक बोरे में ${a} किग्रा आलू है। बोरे के चौथाई हिस्से का वजन कितने ग्राम होगा?`,
        `A sack contains ${a} kg of potatoes. What will be the weight of one-fourth of the sack in grams?`,
        `${a * 250} ग्राम`,
        `${a} × 1000 ÷ 4 = ${a * 250} ग्राम।`); },
  ];
}

// ---------------- area: kshetraphal-parimaap ----------------
function areaT(topicId: string, cls: number): TestTemplate[] {
  const L = lv(cls);
  return [
    (r, d) => { const s = ri(r, 4, 20 + L * 8 + d * 2);
      return Q(topicId,
        `एक वर्ग की भुजा ${s} सेमी है। वर्ग सेमी में इसका क्षेत्रफल कितना होगा?`,
        `The side of a square is ${s} cm. What will be its area in square centimetres?`,
        `${s * s} वर्ग सेमी`,
        `${s} × ${s} = ${s * s} वर्ग सेमी।`); },
    (r, d) => { const s = ri(r, 4, 25 + L * 10 + d * 2);
      return Q(topicId,
        `वर्गाकार रूमाल की एक भुजा ${s} सेमी है। रूमाल का परिमाप कितना होगा?`,
        `One side of a square handkerchief is ${s} cm. What will be the perimeter of the handkerchief?`,
        `${4 * s} सेमी`,
        `4 × ${s} = ${4 * s} सेमी।`); },
    (r, d) => { const l = ri(r, 6, 25 + L * 10 + d * 2),
        b = ri(r, 3, 20 + L * 8 + d);
      return Q(topicId,
        `आयत की लंबाई ${l} सेमी और चौड़ाई ${b} सेमी है। वर्ग सेमी में आयत का क्षेत्रफल कितना होगा?`,
        `The length of a rectangle is ${l} cm and its breadth is ${b} cm. What will be the area of the rectangle in square centimetres?`,
        `${l * b} वर्ग सेमी`,
        `${l} × ${b} = ${l * b} वर्ग सेमी।`); },
    (r, d) => { const l = ri(r, 10, 40 + L * 15 + d * 3),
        b = ri(r, 6, 30 + L * 10 + d * 2);
      return Q(topicId,
        `आयताकार बगीचे की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। बगीचे का परिमाप कितना होगा?`,
        `The length of a rectangular garden is ${l} metres and its breadth is ${b} metres. What will be the perimeter of the garden?`,
        `${2 * (l + b)} मीटर`,
        `2 × (${l} + ${b}) = ${2 * (l + b)} मीटर।`); },
    (r, d) => { const s = ri(r, 4, 25 + L * 10 + d * 2);
      return Q(topicId,
        `एक वर्ग का क्षेत्रफल ${s * s} वर्ग सेमी है। वर्ग की भुजा कितनी होगी?`,
        `The area of a square is ${s * s} square cm. What will be the side of the square?`,
        `${s} सेमी`,
        `${s} × ${s} = ${s * s}, इसलिए भुजा ${s} सेमी।`); },
    (r, d) => { const s = ri(r, 5, 30 + L * 10 + d * 2);
      return Q(topicId,
        `एक वर्ग का परिमाप ${4 * s} सेमी है। वर्ग की एक भुजा कितनी होगी?`,
        `The perimeter of a square is ${4 * s} cm. What will be one side of the square?`,
        `${s} सेमी`,
        `${4 * s} ÷ 4 = ${s} सेमी।`); },
    (r, d) => { const l = ri(r, 6, 30 + L * 10 + d * 2),
        b = ri(r, 4, 25 + L * 8 + d);
      return Q(topicId,
        `आयत का क्षेत्रफल ${l * b} वर्ग सेमी और लंबाई ${l} सेमी है। आयत की चौड़ाई कितनी होगी?`,
        `The area of a rectangle is ${l * b} square cm and its length is ${l} cm. What will be the breadth of the rectangle?`,
        `${b} सेमी`,
        `${l * b} ÷ ${l} = ${b} सेमी।`); },
    (r, d) => { const l = ri(r, 8, 35 + L * 10 + d * 2),
        b = ri(r, 4, 25 + L * 8 + d);
      return Q(topicId,
        `आयत का परिमाप ${2 * (l + b)} सेमी और चौड़ाई ${b} सेमी है। आयत की लंबाई कितनी होगी?`,
        `The perimeter of a rectangle is ${2 * (l + b)} cm and its breadth is ${b} cm. What will be the length of the rectangle?`,
        `${l} सेमी`,
        `${2 * (l + b)} ÷ 2 − ${b} = ${l} सेमी।`); },
    (r, d) => { const l = ri(r, 12, 50 + L * 20 + d * 4),
        b = ri(r, 8, 40 + L * 15 + d * 3),
        rate = pick(r, [20, 25, 30, 40, 50]);
      const p = 2 * (l + b);
      return Q(topicId,
        `आयताकार खेत की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। खेत के चारों ओर बाड़ लगाने का खर्च ₹${rate} प्रति मीटर की दर से कितना होगा?`,
        `The length of a rectangular field is ${l} metres and its breadth is ${b} metres. What will be the cost of fencing around the field at ₹${rate} per metre?`,
        `₹${p * rate}`,
        `परिमाप = 2 × (${l} + ${b}) = ${p} मीटर। खर्च = ${p} × ${rate} = ${p * rate} रुपये।`); },
    (r, d) => { const s = ri(r, 10, 40 + L * 15 + d * 3),
        gate = ri(r, 2, 5);
      return Q(topicId,
        `वर्गाकार मैदान की भुजा ${s} मीटर है। मैदान के चारों ओर तार लगाना है, पर ${gate} मीटर चौड़ा गेट छोड़ना है। तार कितना लंबा लगेगा?`,
        `The side of a square ground is ${s} metres. Wire is to be put around the ground, leaving a ${gate} metres wide gate. How long a wire will be needed?`,
        `${4 * s - gate} मीटर`,
        `4 × ${s} − ${gate} = ${4 * s - gate} मीटर।`); },
    (r, d) => { const l = ri(r, 5, 15 + L * 5 + d),
        b = ri(r, 4, 12 + L * 4 + d),
        rate = pick(r, [100, 150, 200, 250]);
      return Q(topicId,
        `कमरे की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। फर्श बनवाने का खर्च ₹${rate} प्रति वर्ग मीटर की दर से कितना होगा?`,
        `The length of a room is ${l} metres and its breadth is ${b} metres. What will be the cost of flooring at ₹${rate} per square metre?`,
        `₹${l * b * rate}`,
        `क्षेत्रफल = ${l} × ${b} = ${l * b} वर्ग मीटर। खर्च = ${l * b} × ${rate} = ${l * b * rate} रुपये।`); },
    (r, d) => { const l = ri(r, 3, 8 + L * 2 + (d >= 4 ? 2 : 0)),
        b = ri(r, 3, 7 + L * 2 + (d >= 4 ? 2 : 0));
      return Q(topicId,
        `फर्श की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। 50 सेमी भुजा वाली वर्गाकार टाइलों से फर्श ढकने में कितनी टाइलें लगेंगी?`,
        `The length of a floor is ${l} metres and its breadth is ${b} metres. How many square tiles of side 50 cm will be needed to cover the floor?`,
        `${4 * l * b} टाइलें`,
        `लंबाई में ${l} × 100 ÷ 50 = ${2 * l} टाइलें और चौड़ाई में ${b} × 100 ÷ 50 = ${2 * b} टाइलें। कुल ${2 * l} × ${2 * b} = ${4 * l * b} टाइलें।`); },
    (r, d) => { const l = ri(r, 6, 15 + L * 5 + d), h = ri(r, 3, 5 + L),
        dl = ri(r, 1, 2), dh = ri(r, 2, 3),
        rate = pick(r, [50, 80, 100]);
      const area = l * h - dl * dh;
      return Q(topicId,
        `दीवार की लंबाई ${l} मीटर और ऊँचाई ${h} मीटर है। दीवार में ${dl} मीटर चौड़ा और ${dh} मीटर ऊँचा दरवाज़ा है। दरवाज़ा छोड़कर दीवार रंगने का खर्च ₹${rate} प्रति वर्ग मीटर की दर से कितना होगा?`,
        `The length of a wall is ${l} metres and its height is ${h} metres. There is a door ${dl} metres wide and ${dh} metres high in the wall. What will be the cost of painting the wall, leaving the door, at ₹${rate} per square metre?`,
        `₹${area * rate}`,
        `रंगने का क्षेत्रफल = ${l} × ${h} − ${dl} × ${dh} = ${area} वर्ग मीटर। खर्च = ${area} × ${rate} = ${area * rate} रुपये।`); },
    (r, d) => { const L2 = ri(r, 12, 30 + L * 10 + d * 2),
        B = ri(r, 10, 25 + L * 8 + d * 2),
        l = ri(r, 3, L2 - 3), b = ri(r, 3, B - 3);
      return Q(topicId,
        `एक आयताकार कागज़ की लंबाई ${L2} सेमी और चौड़ाई ${B} सेमी है। इसमें से ${l} सेमी लंबा और ${b} सेमी चौड़ा आयत काट लिया गया। बचे हुए कागज़ का क्षेत्रफल कितना होगा?`,
        `A rectangular paper is ${L2} cm long and ${B} cm wide. A rectangle ${l} cm long and ${b} cm wide is cut out from it. What will be the area of the remaining paper?`,
        `${L2 * B - l * b} वर्ग सेमी`,
        `${L2} × ${B} − ${l} × ${b} = ${L2 * B - l * b} वर्ग सेमी।`); },
    (r, d) => { const l = ri(r, 20, 60 + L * 20 + d * 4),
        b = ri(r, 15, 45 + L * 15 + d * 3), w = ri(r, 1, 3 + L);
      const area = (l + 2 * w) * (b + 2 * w) - l * b;
      return Q(topicId,
        `आयताकार बगीचे की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। बगीचे के बाहर चारों ओर ${w} मीटर चौड़ा रास्ता है। रास्ते का क्षेत्रफल कितना होगा?`,
        `The length of a rectangular garden is ${l} metres and its breadth is ${b} metres. There is a ${w} metres wide path outside the garden all around. What will be the area of the path?`,
        `${area} वर्ग मीटर`,
        `बाहरी क्षेत्रफल = ${l + 2 * w} × ${b + 2 * w} = ${(l + 2 * w) * (b + 2 * w)} वर्ग मीटर। रास्ता = ${(l + 2 * w) * (b + 2 * w)} − ${l * b} = ${area} वर्ग मीटर।`); },
    (r, d) => { const w = ri(r, 1, 3 + L),
        l = ri(r, 25, 60 + L * 20 + d * 4),
        b = ri(r, 20, 45 + L * 15 + d * 3);
      const area = l * b - (l - 2 * w) * (b - 2 * w);
      return Q(topicId,
        `आयताकार मैदान की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। मैदान के अंदर किनारे-किनारे ${w} मीटर चौड़ी पट्टी छोड़ी गई है। पट्टी का क्षेत्रफल कितना होगा?`,
        `The length of a rectangular ground is ${l} metres and its breadth is ${b} metres. A ${w} metres wide strip is left inside the ground along the edges. What will be the area of the strip?`,
        `${area} वर्ग मीटर`,
        `अंदर का क्षेत्रफल = ${l - 2 * w} × ${b - 2 * w} = ${(l - 2 * w) * (b - 2 * w)} वर्ग मीटर। पट्टी = ${l * b} − ${(l - 2 * w) * (b - 2 * w)} = ${area} वर्ग मीटर।`); },
    (r, d) => { const s = ri(r, 8, 25 + L * 8 + d * 2),
        l = ri(r, 10, 35 + L * 10 + d * 2);
      let b = ri(r, 5, 20 + L * 6 + d);
      if (l * b === s * s) b += 1;
      const diff = Math.abs(s * s - l * b);
      return Q(topicId,
        `एक वर्ग की भुजा ${s} सेमी है और एक आयत की लंबाई ${l} सेमी तथा चौड़ाई ${b} सेमी है। दोनों के क्षेत्रफलों में कितना अंतर है?`,
        `The side of a square is ${s} cm and a rectangle is ${l} cm long and ${b} cm wide. What is the difference between their areas?`,
        `${diff} वर्ग सेमी`,
        `वर्ग का क्षेत्रफल = ${s} × ${s} = ${s * s} वर्ग सेमी। आयत का क्षेत्रफल = ${l} × ${b} = ${l * b} वर्ग सेमी। अंतर = ${Math.max(s * s, l * b)} − ${Math.min(s * s, l * b)} = ${diff} वर्ग सेमी।`); },
    (r, d) => { const s = ri(r, 10, 25 + L * 8 + d * 2),
        k = ri(r, 2, 6);
      return Q(topicId,
        `एक वर्ग और एक आयत का परिमाप बराबर है। वर्ग की भुजा ${s} सेमी है। आयत की लंबाई ${s + k} सेमी और चौड़ाई ${s - k} सेमी है। दोनों के क्षेत्रफलों में कितना अंतर है?`,
        `A square and a rectangle have equal perimeters. The side of the square is ${s} cm. The rectangle is ${s + k} cm long and ${s - k} cm wide. What is the difference between their areas?`,
        `${k * k} वर्ग सेमी`,
        `वर्ग का क्षेत्रफल = ${s} × ${s} = ${s * s} वर्ग सेमी। आयत का क्षेत्रफल = ${s + k} × ${s - k} = ${(s + k) * (s - k)} वर्ग सेमी। अंतर = ${s * s} − ${(s + k) * (s - k)} = ${k * k} वर्ग सेमी।`); },
    (r, d) => { const s = ri(r, 4, 20 + L * 8 + d * 2);
      return Q(topicId,
        `वर्ग की भुजा ${s} सेमी है। भुजा दोगुनी कर दी जाए तो नया क्षेत्रफल पुराने क्षेत्रफल का कितना गुना होगा?`,
        `The side of a square is ${s} cm. If the side is doubled, how many times the old area will the new area be?`,
        `4 गुना`,
        `पुराना क्षेत्रफल = ${s} × ${s} = ${s * s} वर्ग सेमी। नया क्षेत्रफल = ${2 * s} × ${2 * s} = ${4 * s * s} वर्ग सेमी। ${4 * s * s} ÷ ${s * s} = 4 गुना।`); },
    (r, d) => { const l = 2 * ri(r, 6, 25 + L * 8 + d * 2),
        b = 2 * ri(r, 4, 18 + L * 6 + d);
      return Q(topicId,
        `आयत की लंबाई ${l} सेमी और चौड़ाई ${b} सेमी है। लंबाई दोगुनी और चौड़ाई आधी कर दी जाए तो नया क्षेत्रफल पुराने का कितना गुना होगा?`,
        `A rectangle is ${l} cm long and ${b} cm wide. If the length is doubled and the breadth is halved, how many times the old area will the new area be?`,
        `1 गुना`,
        `पुराना क्षेत्रफल = ${l} × ${b} = ${l * b} वर्ग सेमी। नया क्षेत्रफल = ${2 * l} × ${b / 2} = ${l * b} वर्ग सेमी। ${l * b} ÷ ${l * b} = 1 गुना।`); },
    (r, d) => { const base = 2 * ri(r, 3, 15 + L * 6 + d),
        h = ri(r, 4, 25 + L * 8 + d * 2);
      return Q(topicId,
        `त्रिभुज का आधार ${base} सेमी और ऊँचाई ${h} सेमी है। वर्ग सेमी में त्रिभुज का क्षेत्रफल कितना होगा?`,
        `The base of a triangle is ${base} cm and its height is ${h} cm. What will be the area of the triangle in square centimetres?`,
        `${(base * h) / 2} वर्ग सेमी`,
        `1/2 × ${base} × ${h} = ${(base * h) / 2} वर्ग सेमी।`); },
    (r, d) => { const base = 2 * ri(r, 3, 15 + L * 6 + d),
        h = ri(r, 4, 25 + L * 8 + d * 2);
      return Q(topicId,
        `त्रिभुज का क्षेत्रफल ${(base * h) / 2} वर्ग सेमी और ऊँचाई ${h} सेमी है। त्रिभुज का आधार कितना होगा?`,
        `The area of a triangle is ${(base * h) / 2} square cm and its height is ${h} cm. What will be the base of the triangle?`,
        `${base} सेमी`,
        `2 × ${(base * h) / 2} ÷ ${h} = ${base} सेमी।`); },
    (r, d) => { const base = 2 * ri(r, 3, 15 + L * 6 + d),
        h = ri(r, 4, 25 + L * 8 + d * 2);
      return Q(topicId,
        `त्रिभुज का क्षेत्रफल ${(base * h) / 2} वर्ग सेमी और आधार ${base} सेमी है। त्रिभुज की ऊँचाई कितनी होगी?`,
        `The area of a triangle is ${(base * h) / 2} square cm and its base is ${base} cm. What will be the height of the triangle?`,
        `${h} सेमी`,
        `2 × ${(base * h) / 2} ÷ ${base} = ${h} सेमी।`); },
    (r, d) => { const base = ri(r, 7, 35 + L * 10 + d * 2),
        h = ri(r, 5, 25 + L * 8 + d * 2);
      return Q(topicId,
        `समांतर चतुर्भुज का आधार ${base} सेमी और ऊँचाई ${h} सेमी है। वर्ग सेमी में इसका क्षेत्रफल कितना होगा?`,
        `The base of a parallelogram is ${base} cm and its height is ${h} cm. What will be its area in square centimetres?`,
        `${base * h} वर्ग सेमी`,
        `${base} × ${h} = ${base * h} वर्ग सेमी।`); },
    (r, d) => { const base = ri(r, 7, 35 + L * 10 + d * 2),
        h = ri(r, 5, 25 + L * 8 + d * 2);
      return Q(topicId,
        `समांतर चतुर्भुज का क्षेत्रफल ${base * h} वर्ग सेमी और आधार ${base} सेमी है। इसकी ऊँचाई कितनी होगी?`,
        `The area of a parallelogram is ${base * h} square cm and its base is ${base} cm. What will be its height?`,
        `${h} सेमी`,
        `${base * h} ÷ ${base} = ${h} सेमी।`); },
    (r, d) => { const a = ri(r, 6, 30 + L * 10 + d * 2),
        b = ri(r, 5, 25 + L * 8 + d * 2);
      return Q(topicId,
        `समांतर चतुर्भुज की दो आसन्न भुजाएँ ${a} सेमी और ${b} सेमी हैं। इसका परिमाप कितना होगा?`,
        `Two adjacent sides of a parallelogram are ${a} cm and ${b} cm. What will be its perimeter?`,
        `${2 * (a + b)} सेमी`,
        `2 × (${a} + ${b}) = ${2 * (a + b)} सेमी।`); },
    (r, d) => { const b = ri(r, 5, 25 + L * 8 + d),
        k = ri(r, 2, 12 + L * 4 + d), l = b + k;
      return Q(topicId,
        `आयत की लंबाई उसकी चौड़ाई से ${k} सेमी अधिक है। आयत का परिमाप ${2 * (l + b)} सेमी है। आयत की लंबाई कितनी होगी?`,
        `The length of a rectangle is ${k} cm more than its breadth. The perimeter of the rectangle is ${2 * (l + b)} cm. What will be the length of the rectangle?`,
        `${l} सेमी`,
        `लंबाई + चौड़ाई = ${2 * (l + b)} ÷ 2 = ${l + b} सेमी। चौड़ाई = (${l + b} − ${k}) ÷ 2 = ${b} सेमी। लंबाई = ${b} + ${k} = ${l} सेमी।`); },
    (r, d) => { const [p, q] = pick(r, [[2, 1], [3, 2], [5, 3], [4, 3]]),
        u = ri(r, 3, 12 + L * 5 + d);
      const l = p * u, b = q * u;
      return Q(topicId,
        `आयत की लंबाई और चौड़ाई का अनुपात ${p} : ${q} है। आयत का परिमाप ${2 * (l + b)} सेमी है। आयत की लंबाई कितनी होगी?`,
        `The ratio of the length and breadth of a rectangle is ${p} : ${q}. The perimeter of the rectangle is ${2 * (l + b)} cm. What will be the length of the rectangle?`,
        `${l} सेमी`,
        `एक भाग = ${2 * (l + b)} ÷ ${2 * (p + q)} = ${u} सेमी। लंबाई = ${p} × ${u} = ${l} सेमी।`); },
    (r, d) => { const s = ri(r, 5, 25 + L * 8 + d * 2),
        k = ri(r, 1, 6 + L * 2 + d);
      const inc = (s + k) * (s + k) - s * s;
      return Q(topicId,
        `वर्ग की भुजा ${s} सेमी है। भुजा ${k} सेमी बढ़ा दी जाए तो क्षेत्रफल कितना बढ़ेगा?`,
        `The side of a square is ${s} cm. If the side is increased by ${k} cm, by how much will the area increase?`,
        `${inc} वर्ग सेमी`,
        `नया क्षेत्रफल = ${s + k} × ${s + k} = ${(s + k) * (s + k)} वर्ग सेमी। वृद्धि = ${(s + k) * (s + k)} − ${s * s} = ${inc} वर्ग सेमी।`); },
    (r, d) => { const l = ri(r, 8, 30 + L * 10 + d * 2),
        b = ri(r, 6, 25 + L * 8 + d), k = ri(r, 1, 5 + L * 2 + d);
      const inc = (l + k) * (b + k) - l * b;
      return Q(topicId,
        `आयत की लंबाई ${l} सेमी और चौड़ाई ${b} सेमी है। लंबाई और चौड़ाई दोनों ${k} सेमी बढ़ा दी जाएँ तो क्षेत्रफल कितना बढ़ेगा?`,
        `A rectangle is ${l} cm long and ${b} cm wide. If both the length and the breadth are increased by ${k} cm, by how much will the area increase?`,
        `${inc} वर्ग सेमी`,
        `नया क्षेत्रफल = ${l + k} × ${b + k} = ${(l + k) * (b + k)} वर्ग सेमी। वृद्धि = ${(l + k) * (b + k)} − ${l * b} = ${inc} वर्ग सेमी।`); },
    (r, d) => { const L2 = ri(r, 6, 15 + L * 5 + d),
        B = ri(r, 5, 12 + L * 4 + d),
        l = ri(r, 3, L2 - 2), b = ri(r, 3, B - 2);
      return Q(topicId,
        `कमरे के फर्श की लंबाई ${L2} मीटर और चौड़ाई ${B} मीटर है। फर्श पर ${l} मीटर लंबा और ${b} मीटर चौड़ा कालीन बिछा है। फर्श का कितना हिस्सा खाली बचा है?`,
        `The floor of a room is ${L2} metres long and ${B} metres wide. A carpet ${l} metres long and ${b} metres wide is spread on the floor. How much of the floor is left uncovered?`,
        `${L2 * B - l * b} वर्ग मीटर`,
        `${L2} × ${B} − ${l} × ${b} = ${L2 * B - l * b} वर्ग मीटर।`); },
    (r, d) => { const sp = pick(r, [2, 4, 5, 10]),
        l = sp * ri(r, 3, 10 + L * 4 + d),
        b = sp * ri(r, 2, 8 + L * 3 + d);
      const posts = (2 * (l + b)) / sp;
      return Q(topicId,
        `आयताकार खेत की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। खेत के चारों ओर हर ${sp} मीटर पर एक खंभा लगाना है। कुल कितने खंभे लगेंगे?`,
        `The length of a rectangular field is ${l} metres and its breadth is ${b} metres. A post is to be fixed every ${sp} metres around the field. How many posts will be needed in all?`,
        `${posts} खंभे`,
        `परिमाप = 2 × (${l} + ${b}) = ${2 * (l + b)} मीटर। खंभे = ${2 * (l + b)} ÷ ${sp} = ${posts}।`); },
    (r, d) => { const l = ri(r, 10, 40 + L * 15 + d * 3),
        b = ri(r, 8, 30 + L * 10 + d * 2), rounds = ri(r, 2, 5);
      return Q(topicId,
        `आयताकार बगीचे की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। बगीचे के चारों ओर तार के ${rounds} फेरे लगाने हैं। कुल कितना तार लगेगा?`,
        `The length of a rectangular garden is ${l} metres and its breadth is ${b} metres. ${rounds} rounds of wire are to be put around the garden. How much wire will be needed in all?`,
        `${2 * (l + b) * rounds} मीटर`,
        `एक फेरा = 2 × (${l} + ${b}) = ${2 * (l + b)} मीटर। कुल तार = ${2 * (l + b)} × ${rounds} = ${2 * (l + b) * rounds} मीटर।`); },
    (r, d) => { const s = ri(r, 15, Math.min(95, 45 + L * 15 + d * 3)),
        w = ri(r, 1, 3 + L);
      const area = (s + 2 * w) * (s + 2 * w) - s * s;
      return Q(topicId,
        `वर्गाकार पार्क की भुजा ${s} मीटर है। पार्क के बाहर चारों ओर ${w} मीटर चौड़ा रास्ता बना है। रास्ते का क्षेत्रफल कितना होगा?`,
        `The side of a square park is ${s} metres. A ${w} metres wide path is made outside the park all around. What will be the area of the path?`,
        `${area} वर्ग मीटर`,
        `बाहरी क्षेत्रफल = ${s + 2 * w} × ${s + 2 * w} = ${(s + 2 * w) * (s + 2 * w)} वर्ग मीटर। रास्ता = ${(s + 2 * w) * (s + 2 * w)} − ${s * s} = ${area} वर्ग मीटर।`); },
    (r, d) => { const l = ri(r, 20, 60 + L * 20 + d * 4),
        b = ri(r, 15, 45 + L * 15 + d * 3), w = ri(r, 1, 3 + L);
      if (cls <= 5) {
        return Q(topicId,
          `आयताकार खेत की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। खेत के बीच से लंबाई की ओर ${w} मीटर चौड़ा रास्ता जाता है। रास्ते का क्षेत्रफल कितना होगा?`,
          `The length of a rectangular field is ${l} metres and its breadth is ${b} metres. A ${w} metres wide path runs through the middle of the field along its length. What will be the area of the path?`,
          `${l * w} वर्ग मीटर`,
          `${l} × ${w} = ${l * w} वर्ग मीटर।`);
      }
      const area = l * w + b * w - w * w;
      return Q(topicId,
        `आयताकार खेत की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। खेत के बीच से लंबाई और चौड़ाई दोनों ओर ${w} मीटर चौड़े रास्ते जाते हैं। दोनों रास्तों का कुल क्षेत्रफल कितना होगा?`,
        `The length of a rectangular field is ${l} metres and its breadth is ${b} metres. Paths ${w} metres wide run through the middle of the field along both its length and breadth. What will be the total area of the two paths?`,
        `${area} वर्ग मीटर`,
        `${l} × ${w} + ${b} × ${w} − ${w} × ${w} = ${area} वर्ग मीटर।`); },
    (r, d) => { const a = ri(r, 10, 40 + L * 12 + d * 3),
        b = ri(r, 10, 40 + L * 12 + d * 3),
        c = ri(r, Math.abs(a - b) + 2, a + b - 2),
        rate = pick(r, [20, 30, 40, 50]);
      return Q(topicId,
        `त्रिभुजाकार खेत की भुजाएँ ${a} मीटर, ${b} मीटर और ${c} मीटर हैं। खेत के चारों ओर बाड़ लगाने का खर्च ₹${rate} प्रति मीटर की दर से कितना होगा?`,
        `The sides of a triangular field are ${a} metres, ${b} metres and ${c} metres. What will be the cost of fencing around the field at ₹${rate} per metre?`,
        `₹${(a + b + c) * rate}`,
        `परिमाप = ${a} + ${b} + ${c} = ${a + b + c} मीटर। खर्च = ${a + b + c} × ${rate} = ${(a + b + c) * rate} रुपये।`); },
    (r, d) => { const base = ri(r, 7, 35 + L * 10 + d * 2),
        h = ri(r, 5, 25 + L * 8 + d * 2);
      return Q(topicId,
        `समांतर चतुर्भुज का क्षेत्रफल ${base * h} वर्ग सेमी और ऊँचाई ${h} सेमी है। इसका आधार कितना होगा?`,
        `The area of a parallelogram is ${base * h} square cm and its height is ${h} cm. What will be its base?`,
        `${base} सेमी`,
        `${base * h} ÷ ${h} = ${base} सेमी।`); },
    (r, d) => { const l = 25 * ri(r, 2, 6 + L + (d >= 4 ? 2 : 0)),
        b = 20 * ri(r, 2, 6 + L + (d >= 4 ? 2 : 0));
      const area = l * b;
      if (cls <= 5) {
        return Q(topicId,
          `आयताकार खेत की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। वर्ग मीटर में खेत का क्षेत्रफल कितना होगा?`,
          `The length of a rectangular field is ${l} metres and its breadth is ${b} metres. What will be the area of the field in square metres?`,
          `${area} वर्ग मीटर`,
          `${l} × ${b} = ${area} वर्ग मीटर।`);
      }
      return Q(topicId,
        `आयताकार खेत की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। हेक्टेयर में खेत का क्षेत्रफल कितना होगा?`,
        `The length of a rectangular field is ${l} metres and its breadth is ${b} metres. What will be the area of the field in hectares?`,
        `${fmt(area / 10000)} हेक्टेयर`,
        `क्षेत्रफल = ${l} × ${b} = ${area} वर्ग मीटर। ${area} ÷ 10000 = ${fmt(area / 10000)} हेक्टेयर।`); },
    (r, d) => { const s = 100 * ri(r, 1, 2);
      return Q(topicId,
        `वर्गाकार चादर की भुजा ${s} सेमी है। वर्ग मीटर में चादर का क्षेत्रफल कितना होगा?`,
        `The side of a square sheet is ${s} cm. What will be the area of the sheet in square metres?`,
        `${(s / 100) * (s / 100)} वर्ग मीटर`,
        `भुजा = ${s} ÷ 100 = ${s / 100} मीटर। क्षेत्रफल = ${s / 100} × ${s / 100} = ${(s / 100) * (s / 100)} वर्ग मीटर।`); },
    (r, d) => { const a = ri(r, 10, 30 + L * 10 + d * 2),
        b = ri(r, 4, a - 2);
      return Q(topicId,
        `एक वर्ग की भुजा ${a} सेमी और दूसरे वर्ग की भुजा ${b} सेमी है। दोनों वर्गों के क्षेत्रफलों में कितना अंतर है?`,
        `The side of one square is ${a} cm and the side of another square is ${b} cm. What is the difference between the areas of the two squares?`,
        `${a * a - b * b} वर्ग सेमी`,
        `${a} × ${a} − ${b} × ${b} = ${a * a - b * b} वर्ग सेमी।`); },
    (r, d) => { const n = ri(r, 2, 4), b = ri(r, 4, 15 + L * 6 + d);
      const area = n * b * b;
      return Q(topicId,
        `आयत की लंबाई उसकी चौड़ाई की ${n} गुनी है। आयत का क्षेत्रफल ${area} वर्ग सेमी है। आयत की चौड़ाई कितनी होगी?`,
        `The length of a rectangle is ${n} times its breadth. The area of the rectangle is ${area} square cm. What will be the breadth of the rectangle?`,
        `${b} सेमी`,
        `${area} ÷ ${n} = ${b * b}, और ${b} × ${b} = ${b * b}, इसलिए चौड़ाई ${b} सेमी।`); },
    (r, d) => { const base = 2 * ri(r, 3, 15 + L * 6 + d),
        h = ri(r, 4, 25 + L * 8 + d * 2);
      return Q(topicId,
        `एक आयत और एक त्रिभुज का आधार ${base} सेमी और ऊँचाई ${h} सेमी बराबर है। आयत का क्षेत्रफल त्रिभुज के क्षेत्रफल का कितना गुना होगा?`,
        `A rectangle and a triangle have the same base ${base} cm and the same height ${h} cm. How many times the area of the triangle will the area of the rectangle be?`,
        `2 गुना`,
        `आयत का क्षेत्रफल = ${base} × ${h} = ${base * h} वर्ग सेमी। त्रिभुज का क्षेत्रफल = 1/2 × ${base} × ${h} = ${(base * h) / 2} वर्ग सेमी। ${base * h} ÷ ${(base * h) / 2} = 2 गुना।`); },
    (r, d) => { const base = 2 * ri(r, 3, 15 + L * 6 + d),
        h = ri(r, 4, 25 + L * 8 + d * 2);
      return Q(topicId,
        `समांतर चतुर्भुज और त्रिभुज का आधार ${base} सेमी और ऊँचाई ${h} सेमी बराबर है। दोनों के क्षेत्रफलों में कितना अंतर है?`,
        `A parallelogram and a triangle have the same base ${base} cm and the same height ${h} cm. What is the difference between their areas?`,
        `${(base * h) / 2} वर्ग सेमी`,
        `समांतर चतुर्भुज का क्षेत्रफल = ${base} × ${h} = ${base * h} वर्ग सेमी। त्रिभुज का क्षेत्रफल = 1/2 × ${base} × ${h} = ${(base * h) / 2} वर्ग सेमी। अंतर = ${base * h} − ${(base * h) / 2} = ${(base * h) / 2} वर्ग सेमी।`); },
    (r, d) => { const l = ri(r, 12, 50 + L * 20 + d * 4),
        b = ri(r, 8, 40 + L * 15 + d * 3), gate = ri(r, 2, 5),
        rate = pick(r, [20, 25, 30, 40]);
      const len = 2 * (l + b) - gate;
      return Q(topicId,
        `आयताकार मैदान की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। मैदान के चारों ओर बाड़ लगानी है, पर ${gate} मीटर चौड़ा गेट छोड़ना है। बाड़ का खर्च ₹${rate} प्रति मीटर की दर से कितना होगा?`,
        `The length of a rectangular ground is ${l} metres and its breadth is ${b} metres. Fencing is to be put around the ground, leaving a ${gate} metres wide gate. What will be the cost of fencing at ₹${rate} per metre?`,
        `₹${len * rate}`,
        `बाड़ की लंबाई = 2 × (${l} + ${b}) − ${gate} = ${len} मीटर। खर्च = ${len} × ${rate} = ${len * rate} रुपये।`); },
  ];
}

// ---------------- solid: ghan/ghanabh/belan/shanku/gola ----------------
function solidT(topicId: string, cls: number): TestTemplate[] {
  const L = lv(cls);
  return [
    (r, d) => { const s = ri(r, 3, 12 + L * 6 + d * 2);
      return Q(topicId,
        `घन की भुजा ${s} सेमी है। घन सेमी में घन का आयतन कितना होगा?`,
        `The edge of a cube is ${s} cm. What will be the volume of the cube in cubic centimetres?`,
        `${s * s * s} घन सेमी`,
        `${s} × ${s} × ${s} = ${s * s * s} घन सेमी।`); },
    (r, d) => { const s = ri(r, 3, 15 + L * 6 + d * 2);
      return Q(topicId,
        `घनाकार डिब्बे की भुजा ${s} सेमी है। डिब्बे का कुल पृष्ठीय क्षेत्रफल कितना होगा?`,
        `The edge of a cubical box is ${s} cm. What will be the total surface area of the box?`,
        `${6 * s * s} वर्ग सेमी`,
        `6 × ${s} × ${s} = ${6 * s * s} वर्ग सेमी।`); },
    (r, d) => { const s = ri(r, 3, 15 + L * 6 + d * 2);
      return Q(topicId,
        `घन का आयतन ${s * s * s} घन सेमी है। घन की भुजा कितनी होगी?`,
        `The volume of a cube is ${s * s * s} cubic cm. What will be the edge of the cube?`,
        `${s} सेमी`,
        `${s} × ${s} × ${s} = ${s * s * s}, इसलिए भुजा ${s} सेमी।`); },
    (r, d) => { const s = ri(r, 3, 15 + L * 6 + d * 2);
      return Q(topicId,
        `घन का कुल पृष्ठीय क्षेत्रफल ${6 * s * s} वर्ग सेमी है। घन की भुजा कितनी होगी?`,
        `The total surface area of a cube is ${6 * s * s} square cm. What will be the edge of the cube?`,
        `${s} सेमी`,
        `${6 * s * s} ÷ 6 = ${s * s}, और ${s} × ${s} = ${s * s}, इसलिए भुजा ${s} सेमी।`); },
    (r, d) => { const l = ri(r, 4, 15 + L * 6 + d),
        b = ri(r, 3, 12 + L * 5 + d), h = ri(r, 3, 10 + L * 4 + d);
      return Q(topicId,
        `घनाभ की लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। घन सेमी में घनाभ का आयतन कितना होगा?`,
        `A cuboid is ${l} cm long, ${b} cm wide and ${h} cm high. What will be the volume of the cuboid in cubic centimetres?`,
        `${l * b * h} घन सेमी`,
        `${l} × ${b} × ${h} = ${l * b * h} घन सेमी।`); },
    (r, d) => { const l = ri(r, 4, 15 + L * 6 + d),
        b = ri(r, 3, 12 + L * 5 + d), h = ri(r, 3, 10 + L * 4 + d);
      const tsa = 2 * (l * b + b * h + h * l);
      return Q(topicId,
        `घनाभ की लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। घनाभ का कुल पृष्ठीय क्षेत्रफल कितना होगा?`,
        `A cuboid is ${l} cm long, ${b} cm wide and ${h} cm high. What will be the total surface area of the cuboid?`,
        `${tsa} वर्ग सेमी`,
        `2 × (${l} × ${b} + ${b} × ${h} + ${h} × ${l}) = ${tsa} वर्ग सेमी।`); },
    (r, d) => { const l = ri(r, 4, 15 + L * 6 + d),
        b = ri(r, 3, 12 + L * 5 + d), h = ri(r, 3, 10 + L * 4 + d);
      return Q(topicId,
        `घनाभ का आयतन ${l * b * h} घन सेमी, लंबाई ${l} सेमी और चौड़ाई ${b} सेमी है। घनाभ की ऊँचाई कितनी होगी?`,
        `The volume of a cuboid is ${l * b * h} cubic cm, its length is ${l} cm and its breadth is ${b} cm. What will be the height of the cuboid?`,
        `${h} सेमी`,
        `${l * b * h} ÷ (${l} × ${b}) = ${h} सेमी।`); },
    (r, d) => { const l = ri(r, 4, 15 + L * 6 + d),
        b = ri(r, 3, 12 + L * 5 + d), h = ri(r, 3, 10 + L * 4 + d);
      return Q(topicId,
        `घनाभ का आयतन ${l * b * h} घन सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। घनाभ की लंबाई कितनी होगी?`,
        `The volume of a cuboid is ${l * b * h} cubic cm, its breadth is ${b} cm and its height is ${h} cm. What will be the length of the cuboid?`,
        `${l} सेमी`,
        `${l * b * h} ÷ (${b} × ${h}) = ${l} सेमी।`); },
    (r, d) => { const l = 10 * ri(r, 4, Math.min(20, 12 + L * 3 + d)),
        b = 10 * ri(r, 3, Math.min(20, 10 + L * 3 + d)),
        h = 10 * ri(r, 3, Math.min(20, 10 + L * 3));
      const litres = (l * b * h) / 1000;
      return Q(topicId,
        `टंकी की लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। टंकी में कितने लीटर पानी आएगा?`,
        `A tank is ${l} cm long, ${b} cm wide and ${h} cm high. How many litres of water will the tank hold?`,
        `${litres} लीटर`,
        `${l} × ${b} × ${h} ÷ 1000 = ${litres} लीटर।`); },
    (r, d) => { const l = ri(r, 2, 6 + L + d), b = ri(r, 2, 5 + L + d),
        h = ri(r, 1, 4 + L), rate = pick(r, [50, 80, 100, 120]);
      const tsa = 2 * (l * b + b * h + h * l);
      return Q(topicId,
        `घनाभाकार गोदाम की लंबाई ${l} मीटर, चौड़ाई ${b} मीटर और ऊँचाई ${h} मीटर है। गोदाम को बाहर से रंगने का खर्च ₹${rate} प्रति वर्ग मीटर की दर से कितना होगा?`,
        `A cuboidal godown is ${l} metres long, ${b} metres wide and ${h} metres high. What will be the cost of painting the godown from outside at ₹${rate} per square metre?`,
        `₹${tsa * rate}`,
        `कुल पृष्ठीय क्षेत्रफल = 2 × (${l} × ${b} + ${b} × ${h} + ${h} × ${l}) = ${tsa} वर्ग मीटर। खर्च = ${tsa} × ${rate} = ${tsa * rate} रुपये।`); },
    (r, d) => { const s = ri(r, 3, 15 + L * 6 + d * 2);
      return Q(topicId,
        `घन की भुजा ${s} सेमी है। घन के किनारों और फलकों की कुल संख्या कितनी होती है?`,
        `The edge of a cube is ${s} cm. What is the total number of edges and faces of a cube?`,
        `18`,
        `किनारे 12 और फलक 6 होते हैं। 12 + 6 = 18।`); },
    (r, d) => {
      if (cls >= 8) {
        const [a, b, h, dg] = pick(r,
          [[3, 4, 12, 13], [6, 6, 7, 11], [2, 3, 6, 7], [4, 4, 7, 9]]);
        const k = ri(r, 1, 2 + (d >= 4 ? 1 : 0));
        return Q(topicId,
          `घनाभ की लंबाई ${a * k} सेमी, चौड़ाई ${b * k} सेमी और ऊँचाई ${h * k} सेमी है। घनाभ का विकर्ण कितना लंबा होगा?`,
          `A cuboid is ${a * k} cm long, ${b * k} cm wide and ${h * k} cm high. How long will the diagonal of the cuboid be?`,
          `${dg * k} सेमी`,
          `${a * k * a * k} + ${b * k * b * k} + ${h * k * h * k} = ${dg * k * dg * k}, इसलिए विकर्ण ${dg * k} सेमी।`);
      }
      const l = ri(r, 4, 15 + L * 6 + d), b = ri(r, 3, 12 + L * 5 + d),
        h = ri(r, 3, 10 + L * 4 + d);
      return Q(topicId,
        `घनाभाकार ढाँचा बनाने के लिए तार से किनारे बनाए गए हैं। ढाँचे की लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। कुल कितना तार लगा होगा?`,
        `The edges of a cuboidal frame are made of wire. The frame is ${l} cm long, ${b} cm wide and ${h} cm high. How much wire will be used in all?`,
        `${4 * (l + b + h)} सेमी`,
        `4 × (${l} + ${b} + ${h}) = ${4 * (l + b + h)} सेमी।`); },
    (r, d) => { const r0 = pr(r, cls, d), h = ri(r, 5, 20 + L * 8 + d * 2);
      const v = PI * r0 * r0 * h;
      return Q(topicId,
        `बेलन की त्रिज्या ${r0} सेमी और ऊँचाई ${h} सेमी है। घन सेमी में बेलन का आयतन कितना होगा?`,
        `The radius of a cylinder is ${r0} cm and its height is ${h} cm. What will be the volume of the cylinder in cubic centimetres?`,
        `${fmt(v)} घन सेमी`,
        `22/7 × ${r0} × ${r0} × ${h} = ${fmt(v)} घन सेमी।`); },
    (r, d) => { const r0 = pr(r, cls, d), h = ri(r, 5, 20 + L * 8 + d * 2);
      const csa = 2 * PI * r0 * h;
      return Q(topicId,
        `बेलन की त्रिज्या ${r0} सेमी और ऊँचाई ${h} सेमी है। बेलन का वक्र पृष्ठीय क्षेत्रफल कितना होगा?`,
        `The radius of a cylinder is ${r0} cm and its height is ${h} cm. What will be the curved surface area of the cylinder?`,
        `${fmt(csa)} वर्ग सेमी`,
        `2 × 22/7 × ${r0} × ${h} = ${fmt(csa)} वर्ग सेमी।`); },
    (r, d) => { const r0 = pr(r, cls, d), h = ri(r, 5, 20 + L * 8 + d * 2);
      const tsa = 2 * PI * r0 * (r0 + h);
      return Q(topicId,
        `बेलनाकार डिब्बे की त्रिज्या ${r0} सेमी और ऊँचाई ${h} सेमी है। डिब्बे का कुल पृष्ठीय क्षेत्रफल कितना होगा?`,
        `The radius of a cylindrical box is ${r0} cm and its height is ${h} cm. What will be the total surface area of the box?`,
        `${fmt(tsa)} वर्ग सेमी`,
        `2 × 22/7 × ${r0} × (${r0} + ${h}) = ${fmt(tsa)} वर्ग सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 3 + (d >= 4 ? 1 : 0)),
        h = ri(r, 5, 25 + L * 8 + d * 2);
      const v = PI * r0 * r0 * h;
      return Q(topicId,
        `बेलन का आयतन ${fmt(v)} घन सेमी और त्रिज्या ${r0} सेमी है। बेलन की ऊँचाई कितनी होगी?`,
        `The volume of a cylinder is ${fmt(v)} cubic cm and its radius is ${r0} cm. What will be the height of the cylinder?`,
        `${h} सेमी`,
        `${fmt(v)} × 7 ÷ (22 × ${r0} × ${r0}) = ${h} सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 3 + (d >= 4 ? 1 : 0)),
        h = ri(r, 5, 25 + L * 8 + d * 2);
      const csa = 2 * PI * r0 * h;
      return Q(topicId,
        `बेलन का वक्र पृष्ठीय क्षेत्रफल ${fmt(csa)} वर्ग सेमी और ऊँचाई ${h} सेमी है। बेलन की त्रिज्या कितनी होगी?`,
        `The curved surface area of a cylinder is ${fmt(csa)} square cm and its height is ${h} cm. What will be the radius of the cylinder?`,
        `${r0} सेमी`,
        `${fmt(csa)} × 7 ÷ (2 × 22 × ${h}) = ${r0} सेमी।`); },
    (r, d) => { const r0 = pr(r, cls, d),
        h = cls <= 5 ? 3 * ri(r, 2, 8 + L * 2 + d) : ri(r, 4, 24 + L * 8 + d * 2);
      const v = (PI * r0 * r0 * h) / 3;
      return Q(topicId,
        `शंकु की त्रिज्या ${r0} सेमी और ऊँचाई ${h} सेमी है। घन सेमी में शंकु का आयतन कितना होगा?`,
        `The radius of a cone is ${r0} cm and its height is ${h} cm. What will be the volume of the cone in cubic centimetres?`,
        `${fmt(v)} घन सेमी`,
        `1/3 × 22/7 × ${r0} × ${r0} × ${h} = ${fmt(v)} घन सेमी।`); },
    (r, d) => { const r0 = pr(r, cls, d),
        slant = ri(r, r0 + 3, r0 + 25 + L * 10 + d * 3);
      const csa = PI * r0 * slant;
      return Q(topicId,
        `शंकु की त्रिज्या ${r0} सेमी और तिर्यक ऊँचाई ${slant} सेमी है। शंकु का वक्र पृष्ठीय क्षेत्रफल कितना होगा?`,
        `The radius of a cone is ${r0} cm and its slant height is ${slant} cm. What will be the curved surface area of the cone?`,
        `${fmt(csa)} वर्ग सेमी`,
        `22/7 × ${r0} × ${slant} = ${fmt(csa)} वर्ग सेमी।`); },
    (r, d) => { const [r0, h, slant] = pick(r, TRIPLES);
      return Q(topicId,
        `शंकु की त्रिज्या ${r0} सेमी और ऊँचाई ${h} सेमी है। शंकु की तिर्यक ऊँचाई कितनी होगी?`,
        `The radius of a cone is ${r0} cm and its height is ${h} cm. What will be the slant height of the cone?`,
        `${slant} सेमी`,
        `${r0 * r0} + ${h * h} = ${slant * slant}, इसलिए तिर्यक ऊँचाई ${slant} सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 3 + (d >= 4 ? 1 : 0)),
        h = 3 * ri(r, 2, 10 + L * 3 + d);
      const v = (PI * r0 * r0 * h) / 3;
      return Q(topicId,
        `शंकु का आयतन ${fmt(v)} घन सेमी और त्रिज्या ${r0} सेमी है। शंकु की ऊँचाई कितनी होगी?`,
        `The volume of a cone is ${fmt(v)} cubic cm and its radius is ${r0} cm. What will be the height of the cone?`,
        `${h} सेमी`,
        `3 × ${fmt(v)} × 7 ÷ (22 × ${r0} × ${r0}) = ${h} सेमी।`); },
    (r, d) => {
      if (cls <= 3) {
        const r0 = 7 * ri(r, 1, 2);
        return Q(topicId,
          `गोले की त्रिज्या ${r0} सेमी है। गोले का पृष्ठीय क्षेत्रफल कितना होगा?`,
          `The radius of a sphere is ${r0} cm. What will be the surface area of the sphere?`,
          `${fmt(4 * PI * r0 * r0)} वर्ग सेमी`,
          `4 × 22/7 × ${r0} × ${r0} = ${fmt(4 * PI * r0 * r0)} वर्ग सेमी।`);
      }
      const r0 = pr(r, cls, d);
      const v = (4 / 3) * PI * r0 * r0 * r0;
      return Q(topicId,
        `गोले की त्रिज्या ${r0} सेमी है। घन सेमी में गोले का आयतन कितना होगा?`,
        `The radius of a sphere is ${r0} cm. What will be the volume of the sphere in cubic centimetres?`,
        `${fmt(v)} घन सेमी`,
        `4/3 × 22/7 × ${r0} × ${r0} × ${r0} = ${fmt(v)} घन सेमी।`); },
    (r, d) => { const r0 = pr(r, cls, d);
      const area = 4 * PI * r0 * r0;
      return Q(topicId,
        `गेंद की त्रिज्या ${r0} सेमी है। गेंद की बाहरी सतह का क्षेत्रफल कितना होगा?`,
        `The radius of a ball is ${r0} cm. What will be the area of the outer surface of the ball?`,
        `${fmt(area)} वर्ग सेमी`,
        `4 × 22/7 × ${r0} × ${r0} = ${fmt(area)} वर्ग सेमी।`); },
    (r, d) => {
      if (cls <= 3) {
        const r0 = 7 * ri(r, 1, 2);
        return Q(topicId,
          `अर्धगोले की त्रिज्या ${r0} सेमी है। अर्धगोले का कुल पृष्ठीय क्षेत्रफल कितना होगा?`,
          `The radius of a hemisphere is ${r0} cm. What will be the total surface area of the hemisphere?`,
          `${fmt(3 * PI * r0 * r0)} वर्ग सेमी`,
          `3 × 22/7 × ${r0} × ${r0} = ${fmt(3 * PI * r0 * r0)} वर्ग सेमी।`);
      }
      const r0 = pr(r, cls, d);
      const v = (2 / 3) * PI * r0 * r0 * r0;
      return Q(topicId,
        `अर्धगोले की त्रिज्या ${r0} सेमी है। घन सेमी में अर्धगोले का आयतन कितना होगा?`,
        `The radius of a hemisphere is ${r0} cm. What will be the volume of the hemisphere in cubic centimetres?`,
        `${fmt(v)} घन सेमी`,
        `2/3 × 22/7 × ${r0} × ${r0} × ${r0} = ${fmt(v)} घन सेमी।`); },
    (r, d) => { const r0 = pr(r, cls, d);
      const area = 2 * PI * r0 * r0;
      return Q(topicId,
        `अर्धगोले के आकार के कटोरे की त्रिज्या ${r0} सेमी है। कटोरे की वक्र सतह का क्षेत्रफल कितना होगा?`,
        `A hemispherical bowl has radius ${r0} cm. What will be the area of the curved surface of the bowl?`,
        `${fmt(area)} वर्ग सेमी`,
        `2 × 22/7 × ${r0} × ${r0} = ${fmt(area)} वर्ग सेमी।`); },
    (r, d) => { const s = ri(r, 3, 12 + L * 6 + d * 2);
      return Q(topicId,
        `घन की भुजा ${s} सेमी है। भुजा दोगुनी कर दी जाए तो आयतन पहले का कितना गुना होगा?`,
        `The edge of a cube is ${s} cm. If the edge is doubled, how many times the earlier volume will the volume be?`,
        `8 गुना`,
        `पहला आयतन = ${s} × ${s} × ${s} = ${s * s * s} घन सेमी। नया आयतन = ${2 * s} × ${2 * s} × ${2 * s} = ${8 * s * s * s} घन सेमी। ${8 * s * s * s} ÷ ${s * s * s} = 8 गुना।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 3 + (d >= 4 ? 1 : 0));
      const area = 4 * PI * r0 * r0;
      return Q(topicId,
        `गोले की त्रिज्या ${r0} सेमी है। त्रिज्या दोगुनी कर दी जाए तो पृष्ठीय क्षेत्रफल पहले का कितना गुना होगा?`,
        `The radius of a sphere is ${r0} cm. If the radius is doubled, how many times the earlier surface area will the surface area be?`,
        `4 गुना`,
        `पहला क्षेत्रफल = 4 × 22/7 × ${r0} × ${r0} = ${fmt(area)} वर्ग सेमी। नया क्षेत्रफल = 4 × 22/7 × ${2 * r0} × ${2 * r0} = ${fmt(4 * area)} वर्ग सेमी। ${fmt(4 * area)} ÷ ${fmt(area)} = 4 गुना।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 2 + (d >= 4 ? 1 : 0)),
        h = ri(r, 5, 20 + L * 8 + d * 2);
      const v = PI * r0 * r0 * h;
      return Q(topicId,
        `बेलन की त्रिज्या ${r0} सेमी और ऊँचाई ${h} सेमी है। ऊँचाई वही रखकर त्रिज्या दोगुनी कर दी जाए तो आयतन पहले का कितना गुना होगा?`,
        `The radius of a cylinder is ${r0} cm and its height is ${h} cm. If the radius is doubled keeping the height the same, how many times the earlier volume will the volume be?`,
        `4 गुना`,
        `पहला आयतन = 22/7 × ${r0} × ${r0} × ${h} = ${fmt(v)} घन सेमी। नया आयतन = 22/7 × ${2 * r0} × ${2 * r0} × ${h} = ${fmt(4 * v)} घन सेमी। ${fmt(4 * v)} ÷ ${fmt(v)} = 4 गुना।`); },
    (r, d) => { const s = ri(r, 2, 6 + L * 2 + d), k = ri(r, 2, 5 + L);
      return Q(topicId,
        `धातु के एक बड़े घन की भुजा ${s * k} सेमी है। इसे पिघलाकर ${s} सेमी भुजा वाले छोटे घन बनाए गए। कितने छोटे घन बनेंगे?`,
        `A big metal cube has edge ${s * k} cm. It is melted to make small cubes of edge ${s} cm. How many small cubes will be made?`,
        `${k * k * k} घन`,
        `(${s * k} ÷ ${s}) × (${s * k} ÷ ${s}) × (${s * k} ÷ ${s}) = ${k * k * k} घन।`); },
    (r, d) => { const s = ri(r, 2, 5 + L + d),
        a = ri(r, 2, 6 + L), b = ri(r, 2, 6 + L), c = ri(r, 2, 6 + L);
      return Q(topicId,
        `घनाभ की लंबाई ${s * a} सेमी, चौड़ाई ${s * b} सेमी और ऊँचाई ${s * c} सेमी है। इसमें ${s} सेमी भुजा वाले कितने घन ठीक-ठाक समाएँगे?`,
        `A cuboid is ${s * a} cm long, ${s * b} cm wide and ${s * c} cm high. How many cubes of edge ${s} cm will fit exactly in it?`,
        `${a * b * c} घन`,
        `${a} × ${b} × ${c} = ${a * b * c} घन।`); },
    (r, d) => { const rate = pick(r, [10, 20, 25, 50]),
        minutes = ri(r, 5, 40 + L * 15 + d * 5);
      return Q(topicId,
        `एक टंकी में ${rate * minutes} लीटर पानी आता है। टंकी में हर मिनट ${rate} लीटर पानी भरा जाता है। टंकी भरने में कितने मिनट लगेंगे?`,
        `A tank holds ${rate * minutes} litres of water. Water is filled into the tank at ${rate} litres per minute. How many minutes will it take to fill the tank?`,
        `${minutes} मिनट`,
        `${rate * minutes} ÷ ${rate} = ${minutes} मिनट।`); },
    (r, d) => {
      if (cls <= 5) {
        const r0 = 7 * ri(r, 1, 2), h = ri(r, 10, 30 + L * 10 + d * 3);
        const v = PI * r0 * r0 * h;
        return Q(topicId,
          `बेलनाकार टंकी की त्रिज्या ${r0} सेमी और ऊँचाई ${h} सेमी है। घन सेमी में टंकी का आयतन कितना होगा?`,
          `The radius of a cylindrical tank is ${r0} cm and its height is ${h} cm. What will be the volume of the tank in cubic centimetres?`,
          `${fmt(v)} घन सेमी`,
          `22/7 × ${r0} × ${r0} × ${h} = ${fmt(v)} घन सेमी।`);
      }
      const [r0, h] = pick(r,
        [[35, 20], [35, 40], [35, 60], [70, 30], [70, 50], [70, 100]]);
      const litres = (PI * r0 * r0 * h) / 1000;
      return Q(topicId,
        `बेलनाकार टंकी की त्रिज्या ${r0} सेमी और ऊँचाई ${h} सेमी है। टंकी में कितने लीटर पानी आएगा?`,
        `The radius of a cylindrical tank is ${r0} cm and its height is ${h} cm. How many litres of water will the tank hold?`,
        `${fmt(litres)} लीटर`,
        `22/7 × ${r0} × ${r0} × ${h} ÷ 1000 = ${fmt(litres)} लीटर।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 2 + (d >= 4 ? 1 : 0)),
        h = 3 * ri(r, 2, 8 + L * 2 + d);
      const cyl = PI * r0 * r0 * h, cone = cyl / 3;
      return Q(topicId,
        `एक बेलन और एक शंकु की त्रिज्या ${r0} सेमी और ऊँचाई ${h} सेमी बराबर है। दोनों के आयतनों में कितना अंतर है?`,
        `A cylinder and a cone have the same radius ${r0} cm and the same height ${h} cm. What is the difference between their volumes?`,
        `${fmt(cyl - cone)} घन सेमी`,
        `बेलन का आयतन = 22/7 × ${r0} × ${r0} × ${h} = ${fmt(cyl)} घन सेमी। शंकु का आयतन = 1/3 × 22/7 × ${r0} × ${r0} × ${h} = ${fmt(cone)} घन सेमी। अंतर = ${fmt(cyl)} − ${fmt(cone)} = ${fmt(cyl - cone)} घन सेमी।`); },
    (r, d) => {
      if (cls <= 5) {
        const l = ri(r, 10, 20 + L * 6 + d * 2),
          b = ri(r, 8, 16 + L * 5 + d), h = ri(r, 6, 14 + L * 4 + d),
          s = ri(r, 3, 6);
        const rem = l * b * h - s * s * s;
        return Q(topicId,
          `घनाभ की लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। इसमें से ${s} सेमी भुजा वाला घन काटकर निकाल लिया गया। बचे हुए भाग का आयतन कितना होगा?`,
          `A cuboid is ${l} cm long, ${b} cm wide and ${h} cm high. A cube of edge ${s} cm is cut out from it. What will be the volume of the remaining part?`,
          `${rem} घन सेमी`,
          `${l} × ${b} × ${h} − ${s} × ${s} × ${s} = ${rem} घन सेमी।`);
      }
      const r0 = 7 * ri(r, 1, 2 + (d >= 4 ? 1 : 0)), side = 2 * r0;
      const rem = side * side * side - (4 / 3) * PI * r0 * r0 * r0;
      return Q(topicId,
        `घन की भुजा ${side} सेमी है। घन के अंदर ठीक समाने वाला सबसे बड़ा गोला रखा है। घन के बचे हुए भाग का आयतन कितना होगा?`,
        `The edge of a cube is ${side} cm. The largest sphere that fits exactly inside the cube is placed in it. What will be the volume of the remaining part of the cube?`,
        `${fmt(rem)} घन सेमी`,
        `${side} × ${side} × ${side} − 4/3 × 22/7 × ${r0} × ${r0} × ${r0} = ${fmt(rem)} घन सेमी।`); },
    (r, d) => { const l = ri(r, 10, 30 + L * 10 + d * 2),
        b = ri(r, 8, 25 + L * 8 + d * 2), h = ri(r, 4, 15 + L * 5 + d);
      const area = l * b + 2 * h * (l + b);
      return Q(topicId,
        `ऊपर से खुले घनाभाकार डिब्बे की लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। डिब्बा बनाने में कितनी चादर लगेगी?`,
        `An open-top cuboidal box is ${l} cm long, ${b} cm wide and ${h} cm high. How much sheet will be needed to make the box?`,
        `${area} वर्ग सेमी`,
        `${l} × ${b} + 2 × ${h} × (${l} + ${b}) = ${area} वर्ग सेमी।`); },
    (r, d) => { const s = ri(r, 4, 15 + L * 6 + d * 2),
        rate = pick(r, [2, 3, 5, 10]);
      const area = 5 * s * s;
      return Q(topicId,
        `घनाकार डिब्बे की भुजा ${s} सेमी है। डिब्बे का एक फलक छोड़कर बाकी फलक रंगने हैं। रंगने का खर्च ₹${rate} प्रति वर्ग सेमी की दर से कितना होगा?`,
        `The edge of a cubical box is ${s} cm. All faces of the box except one are to be painted. What will be the cost of painting at ₹${rate} per square cm?`,
        `₹${area * rate}`,
        `रंगने का क्षेत्रफल = 5 × ${s} × ${s} = ${area} वर्ग सेमी। खर्च = ${area} × ${rate} = ${area * rate} रुपये।`); },
    (r, d) => { const l = ri(r, 3, 10 + L * 4 + d),
        h = ri(r, 2, 5 + L + (d >= 4 ? 1 : 0));
      const count = 100 * l * h;
      return Q(topicId,
        `दीवार की लंबाई ${l} मीटर, ऊँचाई ${h} मीटर और मोटाई 10 सेमी है। एक ईंट 20 सेमी लंबी, 10 सेमी चौड़ी और 5 सेमी ऊँची है। दीवार बनाने में कितनी ईंटें लगेंगी?`,
        `A wall is ${l} metres long, ${h} metres high and 10 cm thick. One brick is 20 cm long, 10 cm wide and 5 cm high. How many bricks will be needed to build the wall?`,
        `${count} ईंटें`,
        `${l} × 100 × 10 × ${h} × 100 ÷ 1000 = ${count} ईंटें।`); },
    (r, d) => { const k = ri(r, 1, 3 + L + (d >= 4 ? 1 : 0)),
        circ = 44 * k, h = ri(r, 10, 30 + L * 10 + d * 3);
      return Q(topicId,
        `${circ} सेमी लंबी और ${h} सेमी चौड़ी आयताकार चादर को मोड़कर बेलन बनाया गया, जिसमें लंबाई बेलन की परिधि बन गई। बेलन की त्रिज्या कितनी होगी?`,
        `A rectangular sheet ${circ} cm long and ${h} cm wide is rolled to make a cylinder, in which the length becomes the circumference of the cylinder. What will be the radius of the cylinder?`,
        `${7 * k} सेमी`,
        `${circ} × 7 ÷ 44 = ${7 * k} सेमी।`); },
    (r, d) => { const [r0, h, slant] = pick(r, TRIPLES);
      return Q(topicId,
        `शंकु की तिर्यक ऊँचाई ${slant} सेमी और ऊँचाई ${h} सेमी है। शंकु की त्रिज्या कितनी होगी?`,
        `The slant height of a cone is ${slant} cm and its height is ${h} cm. What will be the radius of the cone?`,
        `${r0} सेमी`,
        `${slant * slant} − ${h * h} = ${r0 * r0}, इसलिए त्रिज्या ${r0} सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 3 + (d >= 4 ? 1 : 0));
      const area = 4 * PI * r0 * r0;
      return Q(topicId,
        `गोले का पृष्ठीय क्षेत्रफल ${fmt(area)} वर्ग सेमी है। गोले की त्रिज्या कितनी होगी?`,
        `The surface area of a sphere is ${fmt(area)} square cm. What will be the radius of the sphere?`,
        `${r0} सेमी`,
        `${fmt(area)} × 7 ÷ (4 × 22) = ${r0 * r0}, और ${r0} × ${r0} = ${r0 * r0}, इसलिए त्रिज्या ${r0} सेमी।`); },
    (r, d) => { const l = ri(r, 6, 20 + L * 8 + d * 2),
        b = ri(r, 5, 18 + L * 6 + d), h = ri(r, 4, 15 + L * 6 + d);
      const tsa = 2 * (l * b + b * h + h * l);
      return Q(topicId,
        `घनाभ का कुल पृष्ठीय क्षेत्रफल ${tsa} वर्ग सेमी, लंबाई ${l} सेमी और चौड़ाई ${b} सेमी है। घनाभ की ऊँचाई कितनी होगी?`,
        `The total surface area of a cuboid is ${tsa} square cm, its length is ${l} cm and its breadth is ${b} cm. What will be the height of the cuboid?`,
        `${h} सेमी`,
        `(${tsa} ÷ 2 − ${l} × ${b}) ÷ (${l} + ${b}) = ${h} सेमी।`); },
    (r, d) => { const s = ri(r, 3, 12 + L * 6 + d * 2);
      return Q(topicId,
        `दो बराबर घन जोड़कर एक घनाभ बनाया गया है। हर घन की भुजा ${s} सेमी है। बने हुए घनाभ का कुल पृष्ठीय क्षेत्रफल कितना होगा?`,
        `Two equal cubes are joined to make a cuboid. The edge of each cube is ${s} cm. What will be the total surface area of the cuboid so formed?`,
        `${10 * s * s} वर्ग सेमी`,
        `घनाभ की लंबाई ${2 * s} सेमी, चौड़ाई ${s} सेमी और ऊँचाई ${s} सेमी है। 2 × (${2 * s} × ${s} + ${s} × ${s} + ${s} × ${2 * s}) = ${10 * s * s} वर्ग सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 3 + (d >= 4 ? 1 : 0)),
        h = ri(r, 5, 20 + L * 8 + d * 2);
      const inc = 2 * PI * r0 * h;
      return Q(topicId,
        `बेलन की त्रिज्या ${r0} सेमी और ऊँचाई ${h} सेमी है। ऊँचाई दोगुनी कर दी जाए तो वक्र पृष्ठीय क्षेत्रफल कितना बढ़ेगा?`,
        `The radius of a cylinder is ${r0} cm and its height is ${h} cm. If the height is doubled, by how much will the curved surface area increase?`,
        `${fmt(inc)} वर्ग सेमी`,
        `वृद्धि = 2 × 22/7 × ${r0} × ${h} = ${fmt(inc)} वर्ग सेमी।`); },
    (r, d) => { const l = 10 * ri(r, 4, Math.min(20, 10 + L * 3 + d)),
        b = 10 * ri(r, 3, Math.min(20, 8 + L * 3 + d)),
        rise = 10 * ri(r, 1, 3 + L + (d >= 4 ? 1 : 0));
      const litres = (l * b * rise) / 1000;
      return Q(topicId,
        `टंकी के आधार की लंबाई ${l} सेमी और चौड़ाई ${b} सेमी है। टंकी में ${litres} लीटर पानी डालने से पानी की ऊँचाई कितनी बढ़ेगी?`,
        `The base of a tank is ${l} cm long and ${b} cm wide. By how much will the height of water rise when ${litres} litres of water is poured into the tank?`,
        `${rise} सेमी`,
        `${litres} × 1000 ÷ (${l} × ${b}) = ${rise} सेमी।`); },
  ];
}

// ---------------- circle: vritt paridhi-kshetraphal/jeeva ----------------
function circleT(topicId: string, cls: number): TestTemplate[] {
  const L = lv(cls);
  // Chapa/trijyakhand ke pakke jode: [kon, aadhar trijya] — jawab
  // hamesha poornank aata hai.
  const sectorPair = (r: R, d: Difficulty) => {
    const [ang, base] = pick(r, [[90, 14], [180, 7], [60, 21], [120, 21]]);
    const k = ri(r, 1, 2 + (d >= 4 ? 1 : 0));
    return { ang, r0: base * k };
  };
  return [
    (r, d) => { const r0 = pr(r, cls, d);
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0} सेमी है। वृत्त की परिधि कितनी होगी?`,
        `The radius of a circle is ${r0} cm. What will be the circumference of the circle?`,
        `${fmt(2 * PI * r0)} सेमी`,
        `2 × 22/7 × ${r0} = ${fmt(2 * PI * r0)} सेमी।`); },
    (r, d) => { const r0 = pr(r, cls, d);
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0} सेमी है। वर्ग सेमी में वृत्त का क्षेत्रफल कितना होगा?`,
        `The radius of a circle is ${r0} cm. What will be the area of the circle in square centimetres?`,
        `${fmt(PI * r0 * r0)} वर्ग सेमी`,
        `22/7 × ${r0} × ${r0} = ${fmt(PI * r0 * r0)} वर्ग सेमी।`); },
    (r, d) => { const r0 = ri(r, 3, 30 + L * 15 + d * 3);
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0} सेमी है। वृत्त का व्यास कितना होगा?`,
        `The radius of a circle is ${r0} cm. What will be the diameter of the circle?`,
        `${2 * r0} सेमी`,
        `2 × ${r0} = ${2 * r0} सेमी।`); },
    (r, d) => { const r0 = ri(r, 3, 30 + L * 15 + d * 3);
      return Q(topicId,
        `वृत्त का व्यास ${2 * r0} सेमी है। वृत्त की त्रिज्या कितनी होगी?`,
        `The diameter of a circle is ${2 * r0} cm. What will be the radius of the circle?`,
        `${r0} सेमी`,
        `${2 * r0} ÷ 2 = ${r0} सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 4 + L + d);
      const c = 2 * PI * r0;
      return Q(topicId,
        `वृत्त की परिधि ${fmt(c)} सेमी है। वृत्त की त्रिज्या कितनी होगी?`,
        `The circumference of a circle is ${fmt(c)} cm. What will be the radius of the circle?`,
        `${r0} सेमी`,
        `${fmt(c)} × 7 ÷ 44 = ${r0} सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 3 + L + (d >= 4 ? 1 : 0));
      const a = PI * r0 * r0;
      return Q(topicId,
        `वृत्त का क्षेत्रफल ${fmt(a)} वर्ग सेमी है। वृत्त की त्रिज्या कितनी होगी?`,
        `The area of a circle is ${fmt(a)} square cm. What will be the radius of the circle?`,
        `${r0} सेमी`,
        `${fmt(a)} × 7 ÷ 22 = ${r0 * r0}, और ${r0} × ${r0} = ${r0 * r0}, इसलिए त्रिज्या ${r0} सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 3 + L + (d >= 4 ? 1 : 0));
      const a = PI * r0 * r0;
      return Q(topicId,
        `वृत्त का क्षेत्रफल ${fmt(a)} वर्ग सेमी है। वृत्त का व्यास कितना होगा?`,
        `The area of a circle is ${fmt(a)} square cm. What will be the diameter of the circle?`,
        `${2 * r0} सेमी`,
        `${fmt(a)} × 7 ÷ 22 = ${r0 * r0}, इसलिए त्रिज्या ${r0} सेमी और व्यास 2 × ${r0} = ${2 * r0} सेमी।`); },
    (r, d) => { const dia = cls <= 5 ? 14 * ri(r, 1, 3 + L)
        : ri(r, 6, 40 + L * 10 + d * 3);
      return Q(topicId,
        `वृत्त का व्यास ${dia} सेमी है। वृत्त की परिधि कितनी होगी?`,
        `The diameter of a circle is ${dia} cm. What will be the circumference of the circle?`,
        `${fmt(PI * dia)} सेमी`,
        `22/7 × ${dia} = ${fmt(PI * dia)} सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 3 + L + (d >= 4 ? 1 : 0));
      return Q(topicId,
        `वृत्त का व्यास ${2 * r0} सेमी है। वर्ग सेमी में वृत्त का क्षेत्रफल कितना होगा?`,
        `The diameter of a circle is ${2 * r0} cm. What will be the area of the circle in square centimetres?`,
        `${fmt(PI * r0 * r0)} वर्ग सेमी`,
        `त्रिज्या = ${2 * r0} ÷ 2 = ${r0} सेमी। क्षेत्रफल = 22/7 × ${r0} × ${r0} = ${fmt(PI * r0 * r0)} वर्ग सेमी।`); },
    (r, d) => { const r0 = pr(r, cls, d);
      const p = PI * r0 + 2 * r0;
      return Q(topicId,
        `अर्धवृत्त की त्रिज्या ${r0} सेमी है। अर्धवृत्त का परिमाप कितना होगा?`,
        `The radius of a semicircle is ${r0} cm. What will be the perimeter of the semicircle?`,
        `${fmt(p)} सेमी`,
        `22/7 × ${r0} + 2 × ${r0} = ${fmt(p)} सेमी।`); },
    (r, d) => { const r0 = pr(r, cls, d);
      const a = (PI * r0 * r0) / 2;
      return Q(topicId,
        `अर्धवृत्त की त्रिज्या ${r0} सेमी है। वर्ग सेमी में अर्धवृत्त का क्षेत्रफल कितना होगा?`,
        `The radius of a semicircle is ${r0} cm. What will be the area of the semicircle in square centimetres?`,
        `${fmt(a)} वर्ग सेमी`,
        `22/7 × ${r0} × ${r0} ÷ 2 = ${fmt(a)} वर्ग सेमी।`); },
    (r, d) => { const r0 = cls <= 3 ? 14 * ri(r, 1, 2) : pr(r, cls, d);
      const a = (PI * r0 * r0) / 4;
      return Q(topicId,
        `चतुर्थांश वृत्त की त्रिज्या ${r0} सेमी है। वर्ग सेमी में इसका क्षेत्रफल कितना होगा?`,
        `The radius of a quadrant of a circle is ${r0} cm. What will be its area in square centimetres?`,
        `${fmt(a)} वर्ग सेमी`,
        `22/7 × ${r0} × ${r0} ÷ 4 = ${fmt(a)} वर्ग सेमी।`); },
    (r, d) => { const r0 = cls <= 5 ? 14 * ri(r, 1, 2 + L)
        : ri(r, 6, 28 + d * 3);
      const p = (PI * r0) / 2 + 2 * r0;
      return Q(topicId,
        `चतुर्थांश वृत्त की त्रिज्या ${r0} सेमी है। इसका परिमाप कितना होगा?`,
        `The radius of a quadrant of a circle is ${r0} cm. What will be its perimeter?`,
        `${fmt(p)} सेमी`,
        `22/7 × ${r0} ÷ 2 + 2 × ${r0} = ${fmt(p)} सेमी।`); },
    (r, d) => { const { ang, r0 } = sectorPair(r, d);
      const arc = (ang / 360) * 2 * PI * r0;
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0} सेमी है। केंद्र पर ${ang}° का कोण बनाने वाले चाप की लंबाई कितनी होगी?`,
        `The radius of a circle is ${r0} cm. What will be the length of the arc that makes an angle of ${ang}° at the centre?`,
        `${fmt(arc)} सेमी`,
        `${ang}/360 × 2 × 22/7 × ${r0} = ${fmt(arc)} सेमी।`); },
    (r, d) => { const { ang, r0 } = sectorPair(r, d);
      const a = (ang / 360) * PI * r0 * r0;
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0} सेमी है। केंद्र पर ${ang}° कोण वाले त्रिज्यखंड का क्षेत्रफल कितना होगा?`,
        `The radius of a circle is ${r0} cm. What will be the area of the sector with angle ${ang}° at the centre?`,
        `${fmt(a)} वर्ग सेमी`,
        `${ang}/360 × 22/7 × ${r0} × ${r0} = ${fmt(a)} वर्ग सेमी।`); },
    (r, d) => { const { ang, r0 } = sectorPair(r, d);
      const arc = (ang / 360) * 2 * PI * r0;
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0} सेमी है। केंद्र पर ${ang}° कोण वाले त्रिज्यखंड का परिमाप कितना होगा?`,
        `The radius of a circle is ${r0} cm. What will be the perimeter of the sector with angle ${ang}° at the centre?`,
        `${fmt(arc + 2 * r0)} सेमी`,
        `चाप = ${ang}/360 × 2 × 22/7 × ${r0} = ${fmt(arc)} सेमी। परिमाप = ${fmt(arc)} + 2 × ${r0} = ${fmt(arc + 2 * r0)} सेमी।`); },
    (r, d) => { const big = 7 * ri(r, 2, 4 + L + (d >= 4 ? 1 : 0)),
        small = big - 7 * ri(r, 1, big / 7 - 1);
      const a = PI * (big * big - small * small);
      return Q(topicId,
        `एक वलय की बाहरी त्रिज्या ${big} सेमी और अंदरूनी त्रिज्या ${small} सेमी है। वर्ग सेमी में वलय का क्षेत्रफल कितना होगा?`,
        `The outer radius of a ring is ${big} cm and its inner radius is ${small} cm. What will be the area of the ring in square centimetres?`,
        `${fmt(a)} वर्ग सेमी`,
        `22/7 × (${big * big} − ${small * small}) = ${fmt(a)} वर्ग सेमी।`); },
    (r, d) => { const big = 7 * ri(r, 2, 4 + L + (d >= 4 ? 1 : 0)),
        small = big - 7 * ri(r, 1, big / 7 - 1);
      const a = PI * (big * big - small * small);
      return Q(topicId,
        `वलय की बाहरी त्रिज्या ${big} सेमी और क्षेत्रफल ${fmt(a)} वर्ग सेमी है। वलय की अंदरूनी त्रिज्या कितनी होगी?`,
        `The outer radius of a ring is ${big} cm and its area is ${fmt(a)} square cm. What will be the inner radius of the ring?`,
        `${small} सेमी`,
        `${fmt(a)} × 7 ÷ 22 = ${big * big - small * small}, ${big * big} − ${big * big - small * small} = ${small * small}, इसलिए अंदरूनी त्रिज्या ${small} सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 2, 5 + L), c = 2 * PI * r0,
        rev = 25 * ri(r, 2, 12 + L * 6 + d * 2);
      const dist = (c * rev) / 100;
      return Q(topicId,
        `पहिए की त्रिज्या ${r0} सेमी है। पहिया ${fmt(dist)} मीटर दूरी तय करता है। पहिया कितने चक्कर लगाएगा?`,
        `The radius of a wheel is ${r0} cm. The wheel covers a distance of ${fmt(dist)} metres. How many revolutions will the wheel make?`,
        `${rev} चक्कर`,
        `परिधि = 2 × 22/7 × ${r0} = ${fmt(c)} सेमी। चक्कर = ${fmt(dist)} × 100 ÷ ${fmt(c)} = ${rev}।`); },
    (r, d) => { const r0 = 7 * ri(r, 2, 5 + L), c = 2 * PI * r0,
        rev = 25 * ri(r, 2, 10 + L * 6 + d * 2);
      const dist = (c * rev) / 100;
      return Q(topicId,
        `पहिए का व्यास ${2 * r0} सेमी है। पहिया ${rev} चक्कर लगाता है। पहिया कितनी दूरी तय करेगा?`,
        `The diameter of a wheel is ${2 * r0} cm. The wheel makes ${rev} revolutions. What distance will the wheel cover?`,
        `${fmt(dist)} मीटर`,
        `परिधि = 22/7 × ${2 * r0} = ${fmt(c)} सेमी। दूरी = ${fmt(c)} × ${rev} ÷ 100 = ${fmt(dist)} मीटर।`); },
    (r, d) => { const r0 = 7 * ri(r, 2, 6 + L + d),
        rate = pick(r, [20, 25, 30, 40]);
      const c = 2 * PI * r0;
      return Q(topicId,
        `वृत्ताकार बगीचे की त्रिज्या ${r0} मीटर है। बगीचे के चारों ओर बाड़ लगाने का खर्च ₹${rate} प्रति मीटर की दर से कितना होगा?`,
        `The radius of a circular garden is ${r0} metres. What will be the cost of fencing around the garden at ₹${rate} per metre?`,
        `₹${fmt(c * rate)}`,
        `परिधि = 2 × 22/7 × ${r0} = ${fmt(c)} मीटर। खर्च = ${fmt(c)} × ${rate} = ${fmt(c * rate)} रुपये।`); },
    (r, d) => { const r0 = 7 * ri(r, 2, 5 + L + d),
        w = cls <= 3 ? 7 : ri(r, 1, 4 + L);
      const a = PI * ((r0 + w) * (r0 + w) - r0 * r0);
      return Q(topicId,
        `वृत्ताकार बगीचे की त्रिज्या ${r0} मीटर है। बगीचे के बाहर चारों ओर ${w} मीटर चौड़ा रास्ता है। रास्ते का क्षेत्रफल कितना होगा?`,
        `The radius of a circular garden is ${r0} metres. There is a ${w} metres wide path outside the garden all around. What will be the area of the path?`,
        `${fmt(a)} वर्ग मीटर`,
        `22/7 × (${(r0 + w) * (r0 + w)} − ${r0 * r0}) = ${fmt(a)} वर्ग मीटर।`); },
    (r, d) => { const [half, dist, r0] = pick(r, TRIPLES);
      const k = cls >= 7 ? ri(r, 1, 2 + (d >= 4 ? 1 : 0)) : 1;
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0 * k} सेमी है। केंद्र से जीवा की दूरी ${dist * k} सेमी है। जीवा की लंबाई कितनी होगी?`,
        `The radius of a circle is ${r0 * k} cm. The distance of a chord from the centre is ${dist * k} cm. What will be the length of the chord?`,
        `${2 * half * k} सेमी`,
        `आधी जीवा = ${half * k} सेमी, क्योंकि ${half * k * half * k} + ${dist * k * dist * k} = ${r0 * k * r0 * k}। जीवा = 2 × ${half * k} = ${2 * half * k} सेमी।`); },
    (r, d) => { const [half, dist, r0] = pick(r, TRIPLES);
      const k = cls >= 7 ? ri(r, 1, 2 + (d >= 4 ? 1 : 0)) : 1;
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0 * k} सेमी और जीवा की लंबाई ${2 * half * k} सेमी है। केंद्र से जीवा की दूरी कितनी होगी?`,
        `The radius of a circle is ${r0 * k} cm and the length of a chord is ${2 * half * k} cm. What will be the distance of the chord from the centre?`,
        `${dist * k} सेमी`,
        `आधी जीवा = ${2 * half * k} ÷ 2 = ${half * k} सेमी। ${r0 * k * r0 * k} − ${half * k * half * k} = ${dist * k * dist * k}, इसलिए दूरी ${dist * k} सेमी।`); },
    (r, d) => { const [half, dist, r0] = pick(r, TRIPLES);
      const k = cls >= 7 ? ri(r, 1, 2 + (d >= 4 ? 1 : 0)) : 1;
      return Q(topicId,
        `वृत्त की जीवा ${2 * half * k} सेमी लंबी है और केंद्र से जीवा की दूरी ${dist * k} सेमी है। वृत्त की त्रिज्या कितनी होगी?`,
        `A chord of a circle is ${2 * half * k} cm long and its distance from the centre is ${dist * k} cm. What will be the radius of the circle?`,
        `${r0 * k} सेमी`,
        `आधी जीवा = ${half * k} सेमी। ${half * k * half * k} + ${dist * k * dist * k} = ${r0 * k * r0 * k}, इसलिए त्रिज्या ${r0 * k} सेमी।`); },
    (r, d) => { const [r0, tang, op] = pick(r, TRIPLES);
      const k = cls >= 7 ? ri(r, 1, 2 + (d >= 4 ? 1 : 0)) : 1;
      return Q(topicId,
        `वृत्त के बाहर स्थित बिंदु की केंद्र से दूरी ${op * k} सेमी है। वृत्त की त्रिज्या ${r0 * k} सेमी है। बिंदु से खींची गई स्पर्श रेखा की लंबाई कितनी होगी?`,
        `The distance of a point outside a circle from the centre is ${op * k} cm. The radius of the circle is ${r0 * k} cm. What will be the length of the tangent drawn from the point?`,
        `${tang * k} सेमी`,
        `${op * k * op * k} − ${r0 * k * r0 * k} = ${tang * k * tang * k}, इसलिए स्पर्श रेखा ${tang * k} सेमी।`); },
    (r, d) => { const ins = ri(r, 15, 80 + L * 5 + d * 2);
      return Q(topicId,
        `वृत्त के केंद्र पर बना कोण ${2 * ins}° है। उसी चाप पर परिधि पर बना कोण कितना होगा?`,
        `The angle at the centre of a circle is ${2 * ins}°. What will be the angle on the circumference on the same arc?`,
        `${ins}°`,
        `${2 * ins} ÷ 2 = ${ins}°।`); },
    (r, d) => { const a = ri(r, 50, 140);
      return Q(topicId,
        `चक्रीय चतुर्भुज का एक कोण ${a}° है। उसके सामने वाला कोण कितना होगा?`,
        `One angle of a cyclic quadrilateral is ${a}°. What will be the angle opposite to it?`,
        `${180 - a}°`,
        `180 − ${a} = ${180 - a}°।`); },
    (r, d) => { const { ang, r0 } = sectorPair(r, d);
      const arc = (ang / 360) * 2 * PI * r0;
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0} सेमी है। चाप की लंबाई ${fmt(arc)} सेमी है। चाप केंद्र पर कितने डिग्री का कोण बनाएगा?`,
        `The radius of a circle is ${r0} cm. The length of an arc is ${fmt(arc)} cm. What angle in degrees will the arc make at the centre?`,
        `${ang}°`,
        `${fmt(arc)} × 360 × 7 ÷ (2 × 22 × ${r0}) = ${ang}°।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 4 + L + d);
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0} सेमी है। त्रिज्या दोगुनी कर दी जाए तो परिधि कितनी बढ़ेगी?`,
        `The radius of a circle is ${r0} cm. If the radius is doubled, by how much will the circumference increase?`,
        `${fmt(2 * PI * r0)} सेमी`,
        `वृद्धि = 2 × 22/7 × ${r0} = ${fmt(2 * PI * r0)} सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 4 + L);
      const a = PI * r0 * r0;
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0} सेमी है। त्रिज्या दोगुनी कर दी जाए तो क्षेत्रफल पहले का कितना गुना होगा?`,
        `The radius of a circle is ${r0} cm. If the radius is doubled, how many times the earlier area will the area be?`,
        `4 गुना`,
        `पहला क्षेत्रफल = 22/7 × ${r0} × ${r0} = ${fmt(a)} वर्ग सेमी। नया क्षेत्रफल = 22/7 × ${2 * r0} × ${2 * r0} = ${fmt(4 * a)} वर्ग सेमी। ${fmt(4 * a)} ÷ ${fmt(a)} = 4 गुना।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 3 + L + (d >= 4 ? 1 : 0));
      const diff = 4 * r0 * r0 - PI * r0 * r0;
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0} सेमी है। वर्ग की भुजा वृत्त के व्यास के बराबर है। वर्ग और वृत्त के क्षेत्रफलों में कितना अंतर है?`,
        `The radius of a circle is ${r0} cm. The side of a square is equal to the diameter of the circle. What is the difference between the areas of the square and the circle?`,
        `${fmt(diff)} वर्ग सेमी`,
        `वर्ग का क्षेत्रफल = ${2 * r0} × ${2 * r0} = ${4 * r0 * r0} वर्ग सेमी। वृत्त का क्षेत्रफल = 22/7 × ${r0} × ${r0} = ${fmt(PI * r0 * r0)} वर्ग सेमी। अंतर = ${4 * r0 * r0} − ${fmt(PI * r0 * r0)} = ${fmt(diff)} वर्ग सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 4 + L + d);
      const c = 2 * PI * r0;
      return Q(topicId,
        `वृत्त की परिधि ${fmt(c)} सेमी है। इतने ही परिमाप वाले वर्ग की भुजा कितनी होगी?`,
        `The circumference of a circle is ${fmt(c)} cm. What will be the side of a square with the same perimeter?`,
        `${fmt(c / 4)} सेमी`,
        `${fmt(c)} ÷ 4 = ${fmt(c / 4)} सेमी।`); },
    (r, d) => { const k = ri(r, 1, 3 + L), r0 = 7 * k;
      const a = PI * r0 * r0, length = pick(r, [11, 14, 22]) * k;
      return Q(topicId,
        `वृत्त का क्षेत्रफल ${fmt(a)} वर्ग सेमी है। इतने ही क्षेत्रफल वाले आयत की लंबाई ${length} सेमी है। आयत की चौड़ाई कितनी होगी?`,
        `The area of a circle is ${fmt(a)} square cm. A rectangle with the same area is ${length} cm long. What will be the breadth of the rectangle?`,
        `${fmt(a / length)} सेमी`,
        `${fmt(a)} ÷ ${length} = ${fmt(a / length)} सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 3 + L + (d >= 4 ? 1 : 0)),
        minutes = pick(r, [15, 30, 45, 60]);
      const dist = (minutes / 60) * 2 * PI * r0;
      return Q(topicId,
        `घड़ी की मिनट वाली सुई ${r0} सेमी लंबी है। ${minutes} मिनट में सुई का सिरा कितनी दूरी तय करेगा?`,
        `The minute hand of a clock is ${r0} cm long. What distance will the tip of the hand cover in ${minutes} minutes?`,
        `${fmt(dist)} सेमी`,
        `${minutes}/60 × 2 × 22/7 × ${r0} = ${fmt(dist)} सेमी।`); },
    (r, d) => { let h = ri(r, 1, 11);
      if (h === 6) h = 5;
      const ang = Math.min(30 * h, 360 - 30 * h);
      return Q(topicId,
        `घड़ी में ठीक ${h} बजे घंटे और मिनट की सुइयों के बीच का छोटा कोण कितने डिग्री का होगा?`,
        `At exactly ${h} o'clock, what will be the smaller angle in degrees between the hour hand and the minute hand of a clock?`,
        `${ang}°`,
        `घंटे की सुई हर घंटे 30° चलती है। ${h} × 30 = ${30 * h}°, इसलिए छोटा कोण ${ang}°।`); },
    (r, d) => { const big = 7 * ri(r, 2, 5 + L + (d >= 4 ? 1 : 0)),
        small = big - 7 * ri(r, 1, big / 7 - 1);
      const diff = PI * (big * big - small * small);
      return Q(topicId,
        `दो वृत्तों की त्रिज्याएँ ${big} सेमी और ${small} सेमी हैं। दोनों के क्षेत्रफलों में कितना अंतर है?`,
        `The radii of two circles are ${big} cm and ${small} cm. What is the difference between their areas?`,
        `${fmt(diff)} वर्ग सेमी`,
        `22/7 × (${big * big} − ${small * small}) = ${fmt(diff)} वर्ग सेमी।`); },
    (r, d) => { const big = 7 * ri(r, 2, 5 + L + (d >= 4 ? 1 : 0)),
        small = big - 7 * ri(r, 1, big / 7 - 1);
      const diff = 2 * PI * (big - small);
      return Q(topicId,
        `दो वृत्तों की त्रिज्याएँ ${big} सेमी और ${small} सेमी हैं। दोनों की परिधियों में कितना अंतर है?`,
        `The radii of two circles are ${big} cm and ${small} cm. What is the difference between their circumferences?`,
        `${fmt(diff)} सेमी`,
        `2 × 22/7 × (${big} − ${small}) = ${fmt(diff)} सेमी।`); },
    (r, d) => { const r0 = ri(r, 4, 20 + L * 8 + d * 2);
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0} सेमी है। वृत्त के अंदर बना सबसे बड़ा वर्ग है, जिसका विकर्ण वृत्त के व्यास के बराबर है। वर्ग का क्षेत्रफल कितना होगा?`,
        `The radius of a circle is ${r0} cm. The largest square inside the circle has its diagonal equal to the diameter of the circle. What will be the area of the square?`,
        `${2 * r0 * r0} वर्ग सेमी`,
        `विकर्ण = 2 × ${r0} = ${2 * r0} सेमी। क्षेत्रफल = ${2 * r0} × ${2 * r0} ÷ 2 = ${2 * r0 * r0} वर्ग सेमी।`); },
    (r, d) => { const r0 = 7 * ri(r, 1, 3 + L + (d >= 4 ? 1 : 0));
      const rem = 4 * r0 * r0 - PI * r0 * r0;
      return Q(topicId,
        `वर्ग की भुजा ${2 * r0} सेमी है। वर्ग के अंदर ठीक समाने वाला सबसे बड़ा वृत्त बना है। वर्ग के बचे हुए भाग का क्षेत्रफल कितना होगा?`,
        `The side of a square is ${2 * r0} cm. The largest circle that fits exactly inside the square is drawn. What will be the area of the remaining part of the square?`,
        `${fmt(rem)} वर्ग सेमी`,
        `${2 * r0} × ${2 * r0} − 22/7 × ${r0} × ${r0} = ${fmt(rem)} वर्ग सेमी।`); },
    (r, d) => { const { ang, r0 } = sectorPair(r, d);
      const total = PI * r0 * r0, minor = (ang / 360) * total;
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0} सेमी है। केंद्र पर ${ang}° कोण वाले छोटे त्रिज्यखंड को छोड़कर बचे हुए बड़े त्रिज्यखंड का क्षेत्रफल कितना होगा?`,
        `The radius of a circle is ${r0} cm. Leaving the minor sector with angle ${ang}° at the centre, what will be the area of the remaining major sector?`,
        `${fmt(total - minor)} वर्ग सेमी`,
        `पूरा क्षेत्रफल = 22/7 × ${r0} × ${r0} = ${fmt(total)} वर्ग सेमी। छोटा त्रिज्यखंड = ${ang}/360 × 22/7 × ${r0} × ${r0} = ${fmt(minor)} वर्ग सेमी। बड़ा त्रिज्यखंड = ${fmt(total)} − ${fmt(minor)} = ${fmt(total - minor)} वर्ग सेमी।`); },
    (r, d) => { const r0 = 14 * ri(r, 1, 2 + L + (d >= 4 ? 1 : 0));
      const sector = (PI * r0 * r0) / 4, tri = (r0 * r0) / 2;
      return Q(topicId,
        `वृत्त की त्रिज्या ${r0} सेमी है। केंद्र पर 90° कोण वाले त्रिज्यखंड में से त्रिभुज वाला भाग हटाने पर बचे हुए वृत्तखंड का क्षेत्रफल कितना होगा?`,
        `The radius of a circle is ${r0} cm. What will be the area of the segment left after removing the triangular part from the sector with angle 90° at the centre?`,
        `${fmt(sector - tri)} वर्ग सेमी`,
        `त्रिज्यखंड = 22/7 × ${r0} × ${r0} ÷ 4 = ${fmt(sector)} वर्ग सेमी। त्रिभुज = ${r0} × ${r0} ÷ 2 = ${fmt(tri)} वर्ग सेमी। वृत्तखंड = ${fmt(sector)} − ${fmt(tri)} = ${fmt(sector - tri)} वर्ग सेमी।`); },
    (r, d) => { const a = ri(r, 40, 140);
      return Q(topicId,
        `वृत्त के बाहर स्थित बिंदु से खींची गई दो स्पर्श रेखाओं के बीच का कोण ${a}° है। स्पर्श बिंदुओं को केंद्र से मिलाने पर केंद्र पर बना कोण कितना होगा?`,
        `The angle between two tangents drawn from a point outside a circle is ${a}°. What will be the angle at the centre when the points of contact are joined to the centre?`,
        `${180 - a}°`,
        `180 − ${a} = ${180 - a}°।`); },
    (r, d) => { const w = 7 * ri(r, 1, 3 + L + d);
      return Q(topicId,
        `दो संकेंद्रीय वृत्तों की त्रिज्याओं में ${w} सेमी का अंतर है। दोनों वृत्तों की परिधियों में कितना अंतर होगा?`,
        `The radii of two concentric circles differ by ${w} cm. What will be the difference between the circumferences of the two circles?`,
        `${fmt(2 * PI * w)} सेमी`,
        `2 × 22/7 × ${w} = ${fmt(2 * PI * w)} सेमी।`); },
  ];
}

// ---------------- triangle: kon-bhuja-kshetraphal ----------------
function triangleT(topicId: string, cls: number): TestTemplate[] {
  const L = lv(cls);
  const sides = (r: R, d: Difficulty) => {
    const a = ri(r, 5, 25 + L * 10 + d * 2),
      b = ri(r, 5, 25 + L * 10 + d * 2);
    const c = ri(r, Math.abs(a - b) + 2, a + b - 2);
    return [a, b, c];
  };
  return [
    (r, d) => { const a = ri(r, 25, 80 + L * 10 + d * 2),
        b = ri(r, 25, 150 - a);
      return Q(topicId,
        `त्रिभुज के दो कोण ${a}° और ${b}° हैं। तीसरा कोण कितना होगा?`,
        `Two angles of a triangle are ${a}° and ${b}°. What will be the third angle?`,
        `${180 - a - b}°`,
        `180 − ${a} − ${b} = ${180 - a - b}°।`); },
    (r, d) => { const a = ri(r, 25, 80 + L * 10 + d * 2),
        b = ri(r, 25, 150 - a);
      return Q(topicId,
        `त्रिभुज के दो अंतः कोण ${a}° और ${b}° हैं। तीसरे शीर्ष पर बना बाह्य कोण कितना होगा?`,
        `Two interior angles of a triangle are ${a}° and ${b}°. What will be the exterior angle at the third vertex?`,
        `${a + b}°`,
        `${a} + ${b} = ${a + b}°।`); },
    (r, d) => { const ext = ri(r, 80, 160), a = ri(r, 20, ext - 20);
      return Q(topicId,
        `त्रिभुज का एक बाह्य कोण ${ext} डिग्री है। उसके सामने का एक अंतः कोण ${a} डिग्री है। सामने का दूसरा अंतः कोण कितना होगा?`,
        `An exterior angle of a triangle is ${ext} degrees. One of the opposite interior angles is ${a} degrees. What will be the other opposite interior angle?`,
        `${ext - a}°`,
        `${ext} − ${a} = ${ext - a}°।`); },
    (r, d) => { const v = 2 * ri(r, 15, 75);
      return Q(topicId,
        `समद्विबाहु त्रिभुज का शीर्ष कोण ${v}° है। आधार के हर कोण का मान कितना होगा?`,
        `The vertex angle of an isosceles triangle is ${v}°. What will be the measure of each base angle?`,
        `${(180 - v) / 2}°`,
        `(180 − ${v}) ÷ 2 = ${(180 - v) / 2}°।`); },
    (r, d) => { const base = ri(r, 25, 80);
      return Q(topicId,
        `समद्विबाहु त्रिभुज के आधार का एक कोण ${base}° है। शीर्ष कोण कितना होगा?`,
        `One base angle of an isosceles triangle is ${base}°. What will be the vertex angle?`,
        `${180 - 2 * base}°`,
        `180 − 2 × ${base} = ${180 - 2 * base}°।`); },
    (r, d) => { const s = ri(r, 4, 30 + L * 12 + d * 3);
      return Q(topicId,
        `समबाहु त्रिभुज की भुजा ${s} सेमी है। त्रिभुज का परिमाप कितना होगा?`,
        `The side of an equilateral triangle is ${s} cm. What will be the perimeter of the triangle?`,
        `${3 * s} सेमी`,
        `3 × ${s} = ${3 * s} सेमी।`); },
    (r, d) => { const s = ri(r, 4, 30 + L * 12 + d * 3);
      return Q(topicId,
        `समबाहु त्रिभुज का परिमाप ${3 * s} सेमी है। त्रिभुज की एक भुजा कितनी होगी?`,
        `The perimeter of an equilateral triangle is ${3 * s} cm. What will be one side of the triangle?`,
        `${s} सेमी`,
        `${3 * s} ÷ 3 = ${s} सेमी।`); },
    (r, d) => { const [a, b, c] = sides(r, d);
      return Q(topicId,
        `त्रिभुज की भुजाएँ ${a} सेमी, ${b} सेमी और ${c} सेमी हैं। त्रिभुज का परिमाप कितना होगा?`,
        `The sides of a triangle are ${a} cm, ${b} cm and ${c} cm. What will be the perimeter of the triangle?`,
        `${a + b + c} सेमी`,
        `${a} + ${b} + ${c} = ${a + b + c} सेमी।`); },
    (r, d) => { const [a, b, c] = sides(r, d);
      return Q(topicId,
        `त्रिभुज का परिमाप ${a + b + c} सेमी है। त्रिभुज की दो भुजाएँ ${a} सेमी और ${b} सेमी हैं। तीसरी भुजा कितनी होगी?`,
        `The perimeter of a triangle is ${a + b + c} cm. Two sides of the triangle are ${a} cm and ${b} cm. What will be the third side?`,
        `${c} सेमी`,
        `${a + b + c} − ${a} − ${b} = ${c} सेमी।`); },
    (r, d) => { const e = ri(r, 8, 30 + L * 10 + d * 2),
        base = ri(r, 4, 2 * e - 2);
      return Q(topicId,
        `समद्विबाहु त्रिभुज की बराबर भुजाएँ ${e} सेमी की हैं और आधार ${base} सेमी का है। त्रिभुज का परिमाप कितना होगा?`,
        `The equal sides of an isosceles triangle are ${e} cm each and its base is ${base} cm. What will be the perimeter of the triangle?`,
        `${2 * e + base} सेमी`,
        `2 × ${e} + ${base} = ${2 * e + base} सेमी।`); },
    (r, d) => { const e = ri(r, 8, 30 + L * 10 + d * 2),
        base = ri(r, 4, 2 * e - 2);
      return Q(topicId,
        `समद्विबाहु त्रिभुज का परिमाप ${2 * e + base} सेमी और आधार ${base} सेमी है। बराबर भुजाओं में से हर भुजा कितनी होगी?`,
        `The perimeter of an isosceles triangle is ${2 * e + base} cm and its base is ${base} cm. What will be each of the equal sides?`,
        `${e} सेमी`,
        `(${2 * e + base} − ${base}) ÷ 2 = ${e} सेमी।`); },
    (r, d) => { const base = 2 * ri(r, 3, 15 + L * 6 + d),
        h = ri(r, 4, 25 + L * 8 + d * 2);
      return Q(topicId,
        `त्रिभुज का आधार ${base} सेमी और संगत ऊँचाई ${h} सेमी है। वर्ग सेमी में त्रिभुज का क्षेत्रफल कितना होगा?`,
        `The base of a triangle is ${base} cm and the corresponding height is ${h} cm. What will be the area of the triangle in square centimetres?`,
        `${(base * h) / 2} वर्ग सेमी`,
        `1/2 × ${base} × ${h} = ${(base * h) / 2} वर्ग सेमी।`); },
    (r, d) => { const base = 2 * ri(r, 3, 15 + L * 6 + d),
        h = ri(r, 4, 25 + L * 8 + d * 2);
      return Q(topicId,
        `त्रिभुज का क्षेत्रफल ${(base * h) / 2} वर्ग सेमी और संगत ऊँचाई ${h} सेमी है। त्रिभुज का आधार कितना होगा?`,
        `The area of a triangle is ${(base * h) / 2} square cm and the corresponding height is ${h} cm. What will be the base of the triangle?`,
        `${base} सेमी`,
        `2 × ${(base * h) / 2} ÷ ${h} = ${base} सेमी।`); },
    (r, d) => { const base = 2 * ri(r, 3, 15 + L * 6 + d),
        h = ri(r, 4, 25 + L * 8 + d * 2);
      return Q(topicId,
        `त्रिभुज का क्षेत्रफल ${(base * h) / 2} वर्ग सेमी और आधार ${base} सेमी है। संगत ऊँचाई कितनी होगी?`,
        `The area of a triangle is ${(base * h) / 2} square cm and its base is ${base} cm. What will be the corresponding height?`,
        `${h} सेमी`,
        `2 × ${(base * h) / 2} ÷ ${base} = ${h} सेमी।`); },
    (r, d) => { const [a, b, hyp] = pick(r, TRIPLES);
      const k = cls >= 7 ? ri(r, 1, 2 + (d >= 4 ? 1 : 0)) : 1;
      return Q(topicId,
        `समकोण त्रिभुज की दो भुजाएँ ${a * k} सेमी और ${b * k} सेमी हैं। त्रिभुज का कर्ण कितना होगा?`,
        `Two sides of a right-angled triangle are ${a * k} cm and ${b * k} cm. What will be the hypotenuse of the triangle?`,
        `${hyp * k} सेमी`,
        `${a * k * a * k} + ${b * k * b * k} = ${hyp * k * hyp * k}, इसलिए कर्ण ${hyp * k} सेमी।`); },
    (r, d) => { const [a, b, hyp] = pick(r, TRIPLES);
      const k = cls >= 7 ? ri(r, 1, 2 + (d >= 4 ? 1 : 0)) : 1;
      return Q(topicId,
        `समकोण त्रिभुज का कर्ण ${hyp * k} सेमी और एक भुजा ${a * k} सेमी है। दूसरी भुजा कितनी होगी?`,
        `The hypotenuse of a right-angled triangle is ${hyp * k} cm and one side is ${a * k} cm. What will be the other side?`,
        `${b * k} सेमी`,
        `${hyp * k * hyp * k} − ${a * k * a * k} = ${b * k * b * k}, इसलिए दूसरी भुजा ${b * k} सेमी।`); },
    (r, d) => { const a = 2 * ri(r, 2, 12 + L * 5 + d),
        b = ri(r, 3, 20 + L * 8 + d * 2);
      return Q(topicId,
        `समकोण त्रिभुज की समकोण बनाने वाली भुजाएँ ${a} सेमी और ${b} सेमी हैं। वर्ग सेमी में त्रिभुज का क्षेत्रफल कितना होगा?`,
        `The sides forming the right angle in a right-angled triangle are ${a} cm and ${b} cm. What will be the area of the triangle in square centimetres?`,
        `${(a * b) / 2} वर्ग सेमी`,
        `1/2 × ${a} × ${b} = ${(a * b) / 2} वर्ग सेमी।`); },
    (r, d) => { const [a, b, hyp] = pick(r, TRIPLES);
      const k = cls >= 7 ? ri(r, 1, 2 + (d >= 4 ? 1 : 0)) : 1;
      return Q(topicId,
        `समकोण त्रिभुज की समकोण बनाने वाली भुजाएँ ${a * k} सेमी और ${b * k} सेमी हैं। त्रिभुज का परिमाप कितना होगा?`,
        `The sides forming the right angle in a right-angled triangle are ${a * k} cm and ${b * k} cm. What will be the perimeter of the triangle?`,
        `${(a + b + hyp) * k} सेमी`,
        `कर्ण ${hyp * k} सेमी है, क्योंकि ${a * k * a * k} + ${b * k * b * k} = ${hyp * k * hyp * k}। परिमाप = ${a * k} + ${b * k} + ${hyp * k} = ${(a + b + hyp) * k} सेमी।`); },
    (r, d) => {
      if (cls >= 9) {
        const [a, b, c, area] = pick(r,
          [[13, 14, 15, 84], [5, 5, 6, 12], [5, 5, 8, 12],
           [10, 10, 12, 48], [13, 13, 10, 60], [6, 8, 10, 24]]);
        const k = ri(r, 1, 2 + (d >= 4 ? 1 : 0));
        const s = ((a + b + c) * k) / 2;
        return Q(topicId,
          `त्रिभुज की भुजाएँ ${a * k} सेमी, ${b * k} सेमी और ${c * k} सेमी हैं। हीरोन के सूत्र से वर्ग सेमी में त्रिभुज का क्षेत्रफल कितना होगा?`,
          `The sides of a triangle are ${a * k} cm, ${b * k} cm and ${c * k} cm. Using Heron's formula, what will be the area of the triangle in square centimetres?`,
          `${area * k * k} वर्ग सेमी`,
          `अर्धपरिमाप = (${a * k} + ${b * k} + ${c * k}) ÷ 2 = ${fmt(s)} सेमी। ${fmt(s)} × ${fmt(s - a * k)} × ${fmt(s - b * k)} × ${fmt(s - c * k)} = ${area * area * k * k * k * k}, इसलिए क्षेत्रफल ${area * k * k} वर्ग सेमी।`);
      }
      const a = 2 * ri(r, 2, 12 + L * 5 + d),
        b = ri(r, 3, 20 + L * 8 + d * 2);
      return Q(topicId,
        `समकोण त्रिभुज का क्षेत्रफल ${(a * b) / 2} वर्ग सेमी है। समकोण बनाने वाली एक भुजा ${a} सेमी है। दूसरी भुजा कितनी होगी?`,
        `The area of a right-angled triangle is ${(a * b) / 2} square cm. One side forming the right angle is ${a} cm. What will be the other side?`,
        `${b} सेमी`,
        `2 × ${(a * b) / 2} ÷ ${a} = ${b} सेमी।`); },
    (r, d) => { const small = ri(r, 4, 20 + L * 8 + d * 2),
        k = ri(r, 2, 5);
      return Q(topicId,
        `दो समरूप त्रिभुजों की संगत भुजाओं का अनुपात 1 : ${k} है। छोटे त्रिभुज की एक भुजा ${small} सेमी है। बड़े त्रिभुज की संगत भुजा कितनी होगी?`,
        `The ratio of the corresponding sides of two similar triangles is 1 : ${k}. One side of the smaller triangle is ${small} cm. What will be the corresponding side of the larger triangle?`,
        `${small * k} सेमी`,
        `${small} × ${k} = ${small * k} सेमी।`); },
    (r, d) => { const p = ri(r, 1, 4), q = p + ri(r, 1, 4);
      return Q(topicId,
        `दो समरूप त्रिभुजों की संगत भुजाओं का अनुपात ${p} : ${q} है। उनके क्षेत्रफलों का अनुपात कितना होगा?`,
        `The ratio of the corresponding sides of two similar triangles is ${p} : ${q}. What will be the ratio of their areas?`,
        `${p * p} : ${q * q}`,
        `क्षेत्रफलों का अनुपात भुजाओं के अनुपात का वर्ग होता है। ${p} × ${p} = ${p * p} और ${q} × ${q} = ${q * q}, इसलिए अनुपात ${p * p} : ${q * q}।`); },
    (r, d) => { const seg = ri(r, 4, 25 + L * 10 + d * 2);
      return Q(topicId,
        `त्रिभुज की भुजा BC ${2 * seg} सेमी है। AB और AC के मध्य-बिंदुओं को मिलाने वाला खंड कितना लंबा होगा?`,
        `Side BC of a triangle is ${2 * seg} cm. How long will the segment joining the midpoints of AB and AC be?`,
        `${seg} सेमी`,
        `${2 * seg} ÷ 2 = ${seg} सेमी।`); },
    (r, d) => { const seg = ri(r, 4, 25 + L * 10 + d * 2);
      return Q(topicId,
        `त्रिभुज में दो भुजाओं के मध्य-बिंदुओं को मिलाने वाला खंड ${seg} सेमी लंबा है। तीसरी भुजा कितनी होगी?`,
        `The segment joining the midpoints of two sides of a triangle is ${seg} cm long. What will be the third side?`,
        `${2 * seg} सेमी`,
        `2 × ${seg} = ${2 * seg} सेमी।`); },
    (r, d) => { const unit = ri(r, 3, 15 + L * 6 + d),
        median = 3 * unit;
      return Q(topicId,
        `त्रिभुज की माध्यिका ${median} सेमी लंबी है। केंद्रक शीर्ष से कितनी दूरी पर होगा?`,
        `A median of a triangle is ${median} cm long. At what distance from the vertex will the centroid be?`,
        `${2 * unit} सेमी`,
        `2 × ${median} ÷ 3 = ${2 * unit} सेमी।`); },
    (r, d) => { const [p, q] = pick(r,
          [[2, 3], [3, 4], [4, 5], [3, 2], [5, 4], [2, 2]]),
        v = ri(r, 2, 5 + L * 2 + d), u = v + ri(r, 1, 4);
      const ab = p * u, ac = q * u, bc = (p + q) * v, seg = p * v;
      return Q(topicId,
        `त्रिभुज में AB ${ab} सेमी, AC ${ac} सेमी और BC ${bc} सेमी है। A के कोण समद्विभाजक BC को जिस बिंदु पर काटता है, वह B से कितनी दूरी पर होगा?`,
        `In a triangle, AB is ${ab} cm, AC is ${ac} cm and BC is ${bc} cm. At what distance from B will the bisector of angle A meet BC?`,
        `${seg} सेमी`,
        `समद्विभाजक BC को ${p} : ${q} के अनुपात में बाँटता है। ${bc} × ${p} ÷ ${p + q} = ${seg} सेमी।`); },
    (r, d) => { const a = ri(r, 5, 30 + L * 10 + d * 2),
        b = ri(r, 5, 30 + L * 10 + d * 2);
      return Q(topicId,
        `त्रिभुज की दो भुजाएँ ${a} सेमी और ${b} सेमी हैं। तीसरी भुजा अधिक से अधिक कितने सेमी की हो सकती है, यदि भुजा पूर्णांक सेमी में हो?`,
        `Two sides of a triangle are ${a} cm and ${b} cm. At most how many centimetres can the third side be, if the side is in whole centimetres?`,
        `${a + b - 1} सेमी`,
        `तीसरी भुजा ${a} + ${b} = ${a + b} सेमी से छोटी होगी, इसलिए अधिक से अधिक ${a + b - 1} सेमी।`); },
    (r, d) => { const a = ri(r, 10, 35 + L * 10 + d * 2),
        b = ri(r, 4, a - 3);
      return Q(topicId,
        `त्रिभुज की दो भुजाएँ ${a} सेमी और ${b} सेमी हैं। तीसरी भुजा कम से कम कितने सेमी की हो सकती है, यदि भुजा पूर्णांक सेमी में हो?`,
        `Two sides of a triangle are ${a} cm and ${b} cm. At least how many centimetres can the third side be, if the side is in whole centimetres?`,
        `${a - b + 1} सेमी`,
        `तीसरी भुजा ${a} − ${b} = ${a - b} सेमी से बड़ी होगी, इसलिए कम से कम ${a - b + 1} सेमी।`); },
    (r, d) => { const [p, q, s] = pick(r,
          [[1, 2, 3], [2, 3, 4], [3, 4, 5], [1, 3, 5], [2, 3, 5]]);
      const unit = 180 / (p + q + s), big = Math.max(p, q, s) * unit;
      return Q(topicId,
        `त्रिभुज के कोणों का अनुपात ${p} : ${q} : ${s} है। सबसे बड़ा कोण कितना होगा?`,
        `The ratio of the angles of a triangle is ${p} : ${q} : ${s}. What will be the largest angle?`,
        `${big}°`,
        `एक भाग = 180 ÷ ${p + q + s} = ${unit}°। सबसे बड़ा कोण = ${Math.max(p, q, s)} × ${unit} = ${big}°।`); },
    (r, d) => {
      if (cls >= 8) {
        const diff = ri(r, 5, 25);
        return Q(topicId,
          `त्रिभुज के तीनों कोण समांतर श्रेढ़ी में हैं। सबसे बड़े और सबसे छोटे कोण में ${2 * diff}° का अंतर है। सबसे छोटा कोण कितना होगा?`,
          `The three angles of a triangle are in arithmetic progression. The difference between the largest and the smallest angle is ${2 * diff}°. What will be the smallest angle?`,
          `${60 - diff}°`,
          `बीच वाला कोण 60° होता है। सबसे छोटा कोण = 60 − ${diff} = ${60 - diff}°।`);
      }
      const a = ri(r, 35, 75), b = ri(r, 25, 65);
      const sum = a + b, diff = Math.abs(a - b), big = Math.max(a, b);
      return Q(topicId,
        `त्रिभुज के दो कोणों का योग ${sum} डिग्री है और अंतर ${diff} डिग्री है। दोनों में बड़ा कोण कितना होगा?`,
        `The sum of two angles of a triangle is ${sum} degrees and their difference is ${diff} degrees. What will be the larger of the two angles?`,
        `${big}°`,
        `(${sum} + ${diff}) ÷ 2 = ${big}°।`); },
    (r, d) => { const s = 2 * ri(r, 3, 15 + L * 6 + d);
      const area = (s * s) / 2;
      return Q(topicId,
        `समद्विबाहु समकोण त्रिभुज का क्षेत्रफल ${area} वर्ग सेमी है। बराबर भुजाओं में से हर भुजा कितनी होगी?`,
        `The area of an isosceles right-angled triangle is ${area} square cm. What will be each of the equal sides?`,
        `${s} सेमी`,
        `2 × ${area} = ${s * s}, और ${s} × ${s} = ${s * s}, इसलिए हर बराबर भुजा ${s} सेमी।`); },
    (r, d) => { const base = 2 * ri(r, 3, 15 + L * 6 + d),
        h = ri(r, 4, 25 + L * 8 + d * 2);
      return Q(topicId,
        `त्रिभुज का आधार ${base} सेमी और ऊँचाई ${h} सेमी है। ऊँचाई वही रखकर आधार दोगुना कर दिया जाए तो क्षेत्रफल पहले का कितना गुना होगा?`,
        `The base of a triangle is ${base} cm and its height is ${h} cm. If the base is doubled keeping the height the same, how many times the earlier area will the area be?`,
        `2 गुना`,
        `पहला क्षेत्रफल = 1/2 × ${base} × ${h} = ${(base * h) / 2} वर्ग सेमी। नया क्षेत्रफल = 1/2 × ${2 * base} × ${h} = ${base * h} वर्ग सेमी। ${base * h} ÷ ${(base * h) / 2} = 2 गुना।`); },
    (r, d) => { const base = 2 * ri(r, 3, 15 + L * 6 + d),
        h = ri(r, 4, 25 + L * 8 + d * 2);
      return Q(topicId,
        `त्रिभुज का आधार ${base} सेमी और ऊँचाई ${h} सेमी है। आधार और ऊँचाई दोनों दोगुने कर दिए जाएँ तो क्षेत्रफल पहले का कितना गुना होगा?`,
        `The base of a triangle is ${base} cm and its height is ${h} cm. If both the base and the height are doubled, how many times the earlier area will the area be?`,
        `4 गुना`,
        `पहला क्षेत्रफल = 1/2 × ${base} × ${h} = ${(base * h) / 2} वर्ग सेमी। नया क्षेत्रफल = 1/2 × ${2 * base} × ${2 * h} = ${2 * base * h} वर्ग सेमी। ${2 * base * h} ÷ ${(base * h) / 2} = 4 गुना।`); },
    (r, d) => { const area = 2 * ri(r, 20, 200 + L * 120 + d * 30);
      return Q(topicId,
        `समांतर चतुर्भुज का क्षेत्रफल ${area} वर्ग सेमी है। उसी आधार और उसी ऊँचाई वाले त्रिभुज का क्षेत्रफल कितना होगा?`,
        `The area of a parallelogram is ${area} square cm. What will be the area of a triangle with the same base and the same height?`,
        `${area / 2} वर्ग सेमी`,
        `${area} ÷ 2 = ${area / 2} वर्ग सेमी।`); },
    (r, d) => { const area = 2 * ri(r, 20, 200 + L * 120 + d * 30);
      return Q(topicId,
        `त्रिभुज का क्षेत्रफल ${area} वर्ग सेमी है। एक माध्यिका त्रिभुज को दो भागों में बाँटती है। हर भाग का क्षेत्रफल कितना होगा?`,
        `The area of a triangle is ${area} square cm. A median divides the triangle into two parts. What will be the area of each part?`,
        `${area / 2} वर्ग सेमी`,
        `${area} ÷ 2 = ${area / 2} वर्ग सेमी।`); },
    (r, d) => { const p = ri(r, 3, 20 + L * 8 + d * 2),
        q = ri(r, 3, 20 + L * 8 + d * 2),
        h = 2 * ri(r, 2, 12 + L * 5 + d);
      return Q(topicId,
        `त्रिभुज के आधार को ऊँचाई का पाद ${p} सेमी और ${q} सेमी के दो भागों में बाँटता है। त्रिभुज की ऊँचाई ${h} सेमी है। वर्ग सेमी में त्रिभुज का क्षेत्रफल कितना होगा?`,
        `The foot of the altitude divides the base of a triangle into two parts of ${p} cm and ${q} cm. The height of the triangle is ${h} cm. What will be the area of the triangle in square centimetres?`,
        `${((p + q) * h) / 2} वर्ग सेमी`,
        `आधार = ${p} + ${q} = ${p + q} सेमी। क्षेत्रफल = 1/2 × ${p + q} × ${h} = ${((p + q) * h) / 2} वर्ग सेमी।`); },
    (r, d) => { const [half, h, e] = pick(r, TRIPLES);
      const k = cls >= 7 ? ri(r, 1, 2 + (d >= 4 ? 1 : 0)) : 1;
      return Q(topicId,
        `समद्विबाहु त्रिभुज की बराबर भुजाएँ ${e * k} सेमी की हैं और आधार ${2 * half * k} सेमी का है। त्रिभुज की ऊँचाई कितनी होगी?`,
        `The equal sides of an isosceles triangle are ${e * k} cm each and its base is ${2 * half * k} cm. What will be the height of the triangle?`,
        `${h * k} सेमी`,
        `आधा आधार = ${half * k} सेमी। ${e * k * e * k} − ${half * k * half * k} = ${h * k * h * k}, इसलिए ऊँचाई ${h * k} सेमी।`); },
    (r, d) => { const [half, h, e] = pick(r, TRIPLES);
      const k = cls >= 7 ? ri(r, 1, 2 + (d >= 4 ? 1 : 0)) : 1;
      return Q(topicId,
        `समद्विबाहु त्रिभुज की बराबर भुजाएँ ${e * k} सेमी की हैं और आधार ${2 * half * k} सेमी का है। वर्ग सेमी में त्रिभुज का क्षेत्रफल कितना होगा?`,
        `The equal sides of an isosceles triangle are ${e * k} cm each and its base is ${2 * half * k} cm. What will be the area of the triangle in square centimetres?`,
        `${half * h * k * k} वर्ग सेमी`,
        `ऊँचाई ${h * k} सेमी है, क्योंकि ${e * k * e * k} − ${half * k * half * k} = ${h * k * h * k}। क्षेत्रफल = 1/2 × ${2 * half * k} × ${h * k} = ${half * h * k * k} वर्ग सेमी।`); },
    (r, d) => { const [a, b, c] = sides(r, d);
      const rate = pick(r, [20, 30, 40, 50]);
      return Q(topicId,
        `त्रिभुजाकार मैदान की भुजाएँ ${a} मीटर, ${b} मीटर और ${c} मीटर हैं। मैदान के चारों ओर बाड़ लगाने का खर्च ₹${rate} प्रति मीटर की दर से कितना होगा?`,
        `The sides of a triangular ground are ${a} metres, ${b} metres and ${c} metres. What will be the cost of fencing around the ground at ₹${rate} per metre?`,
        `₹${(a + b + c) * rate}`,
        `परिमाप = ${a} + ${b} + ${c} = ${a + b + c} मीटर। खर्च = ${a + b + c} × ${rate} = ${(a + b + c) * rate} रुपये।`); },
    (r, d) => { const base = 50 * ri(r, 1, 3 + L + (d >= 4 ? 1 : 0)),
        h = 40 * ri(r, 1, 3 + L + (d >= 4 ? 1 : 0));
      const area = (base * h) / 2;
      if (cls <= 5) {
        return Q(topicId,
          `त्रिभुजाकार खेत का आधार ${base} मीटर और ऊँचाई ${h} मीटर है। वर्ग मीटर में खेत का क्षेत्रफल कितना होगा?`,
          `The base of a triangular field is ${base} metres and its height is ${h} metres. What will be the area of the field in square metres?`,
          `${area} वर्ग मीटर`,
          `1/2 × ${base} × ${h} = ${area} वर्ग मीटर।`);
      }
      return Q(topicId,
        `त्रिभुजाकार खेत का आधार ${base} मीटर और ऊँचाई ${h} मीटर है। हेक्टेयर में खेत का क्षेत्रफल कितना होगा?`,
        `The base of a triangular field is ${base} metres and its height is ${h} metres. What will be the area of the field in hectares?`,
        `${fmt(area / 10000)} हेक्टेयर`,
        `क्षेत्रफल = 1/2 × ${base} × ${h} = ${area} वर्ग मीटर। ${area} ÷ 10000 = ${fmt(area / 10000)} हेक्टेयर।`); },
    (r, d) => { const v = 2 * ri(r, 15, 80);
      return Q(topicId,
        `त्रिभुज के एक कोण का मान ${v}° है। उसका समद्विभाजक कोण को दो बराबर भागों में बाँटता है। हर भाग का कोण कितना होगा?`,
        `One angle of a triangle measures ${v}°. Its bisector divides the angle into two equal parts. What will be the angle of each part?`,
        `${v / 2}°`,
        `${v} ÷ 2 = ${v / 2}°।`); },
    (r, d) => { const x = ri(r, 15, 45), c = 180 - 3 * x;
      return Q(topicId,
        `त्रिभुज का एक कोण दूसरे कोण का दोगुना है। तीसरा कोण ${c}° है। छोटा कोण कितना होगा?`,
        `One angle of a triangle is double another angle. The third angle is ${c}°. What will be the smaller angle?`,
        `${x}°`,
        `180 − ${c} = ${3 * x}, और ${3 * x} ÷ 3 = ${x}°।`); },
    (r, d) => { const a = ri(r, 40, 140);
      return Q(topicId,
        `सरल रेखा पर बने दो आसन्न कोणों में एक कोण ${a}° है। दूसरा कोण कितना होगा?`,
        `One of two adjacent angles on a straight line is ${a}°. What will be the other angle?`,
        `${180 - a}°`,
        `180 − ${a} = ${180 - a}°।`); },
    (r, d) => { const a = ri(r, 30, 80),
        b = ri(r, 30, Math.min(90, 140 - a));
      return Q(topicId,
        `त्रिभुज के एक कोण का शीर्षाभिमुख कोण ${a}° है। त्रिभुज का दूसरा कोण ${b}° है। त्रिभुज का तीसरा कोण कितना होगा?`,
        `The vertically opposite angle of one angle of a triangle is ${a}°. The second angle of the triangle is ${b}°. What will be the third angle of the triangle?`,
        `${180 - a - b}°`,
        `180 − ${a} − ${b} = ${180 - a - b}°।`); },
    (r, d) => { const [p, q, s] = pick(r,
          [[3, 4, 5], [2, 3, 4], [3, 5, 6], [4, 5, 7]]),
        u = ri(r, 2, 10 + L * 5 + d);
      const per = (p + q + s) * u, big = Math.max(p, q, s) * u;
      return Q(topicId,
        `त्रिभुज की भुजाओं का अनुपात ${p} : ${q} : ${s} है। त्रिभुज का परिमाप ${per} सेमी है। सबसे लंबी भुजा कितनी होगी?`,
        `The ratio of the sides of a triangle is ${p} : ${q} : ${s}. The perimeter of the triangle is ${per} cm. What will be the longest side?`,
        `${big} सेमी`,
        `एक भाग = ${per} ÷ ${p + q + s} = ${u} सेमी। सबसे लंबी भुजा = ${Math.max(p, q, s)} × ${u} = ${big} सेमी।`); },
  ];
}

export function testDeepC(
  skill: string, topicId: string, cls: number,
): TestTemplate[] {
  switch (skill) {
    case "measure": return measureT(topicId, cls);
    case "area": return areaT(topicId, cls);
    case "solid": return solidT(topicId, cls);
    case "circle": return circleT(topicId, cls);
    case "triangle": return triangleT(topicId, cls);
    default: return [];
  }
}
