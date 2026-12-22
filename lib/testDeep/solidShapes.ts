// Test Paper ke liye aakriti-wise gehre sawal-template: har aakriti
// (ghan, ghanabh, belan, shanku, gola/ardhgola) ke apne 30 alag
// dhaanche. Har template me sirf usi aakriti ka naam aata hai —
// dusri aakriti se tulna wala sawal nahi hai, taaki ek hi aakriti
// wale chapter me 100 MCQ tak pattern na dohraaye.
// pi = 22/7; trijya 7/14/21 jaise chuni hai ki jawab saaf number
// aaye. Class 5 tak ke liye naap aise hain ki jawab me dashamlav
// ya rinatmak sankhya na aaye.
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
const pick = <T>(r: R, a: T[]): T => a[Math.floor(r() * a.length)];
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const fmt = (n: number): string => String(Math.round(n * 100) / 100);
const PI = 22 / 7;

type Q = (
  textHi: string, textEn: string, answer: string | number,
  solutionHi: string, solutionEn: string,
) => TestDraft;
const makeQ = (topicId: string): Q =>
  (textHi, textEn, answer, solutionHi, solutionEn) => ({
    topicId, textHi, textEn, answer: String(answer), solutionHi, solutionEn,
  });

// ---------------- Ghan (cube) — 30 template ----------------
function cubeTemplates(topicId: string, cls: number): TestTemplate[] {
  const Q = makeQ(topicId);
  const low = cls <= 5;
  const side = (r: R, d: Difficulty) => ri(r, 3 + d, 7 + 2 * d);
  return [
    // 1. Kul prishth kshetrafal
    (r, d) => { const a = side(r, d), v = 6 * a * a;
      return Q(`भुजा ${a} सेमी वाले घन का कुल पृष्ठ क्षेत्रफल कितना है?`,
        `What is the total surface area of a cube of side ${a} cm?`, v,
        `कुल पृष्ठ क्षेत्रफल = 6 × ${a} × ${a} = ${v} वर्ग सेमी।`,
        `Total surface area = 6 x ${a} x ${a} = ${v} cm².`); },
    // 2. Aayatan (pasa)
    (r, d) => { const a = side(r, d), v = a ** 3;
      return Q(`घन आकार के एक पासे की भुजा ${a} सेमी है। पासे का आयतन कितना है?`,
        `A dice in the shape of a cube has side ${a} cm. What is its volume?`, v,
        `आयतन = ${a} × ${a} × ${a} = ${v} सेमी³।`,
        `Volume = ${a} x ${a} x ${a} = ${v} cm³.`); },
    // 3. Chaar ore ke falak (parshv prishth)
    (r, d) => { const a = side(r, d), v = 4 * a * a;
      return Q(`एक घन की भुजा ${a} सेमी है। इसके चारों ओर के फलकों का कुल क्षेत्रफल कितना है?`,
        `A cube has side ${a} cm. What is the total area of its four side faces?`, v,
        `चार फलकों का क्षेत्रफल = 4 × ${a} × ${a} = ${v} वर्ग सेमी।`,
        `Area of four faces = 4 x ${a} x ${a} = ${v} cm².`); },
    // 4. Ulta: aayatan se bhuja
    (r, d) => { const a = side(r, d), v = a ** 3;
      return Q(`एक घन का आयतन ${v} सेमी³ है। घन की भुजा कितनी है?`,
        `The volume of a cube is ${v} cm³. What is its side?`, a,
        `भुजा³ = ${v}, इसलिए भुजा = ${a} सेमी।`,
        `Side cubed = ${v}, so side = ${a} cm.`); },
    // 5. Ulta: kul prishth se bhuja
    (r, d) => { const a = side(r, d), v = 6 * a * a;
      return Q(`किसी घन का कुल पृष्ठ क्षेत्रफल ${v} वर्ग सेमी है। उसकी भुजा की लंबाई कितनी है?`,
        `The total surface area of a cube is ${v} cm². What is the length of its side?`, a,
        `6 × भुजा² = ${v} ⇒ भुजा² = ${a * a} ⇒ भुजा = ${a} सेमी।`,
        `6 x side² = ${v}, so side = ${a} cm.`); },
    // 6. Taar ka dhancha (kinaron ka yog)
    (r, d) => { const a = side(r, d) + 3, v = 12 * a;
      return Q(`भुजा ${a} सेमी वाले घन का ढाँचा तार से बनाया गया है। तार की कुल लंबाई कितनी लगी?`,
        `The frame of a cube of side ${a} cm is made of wire. How much wire was used in all?`, v,
        `घन के 12 किनारे होते हैं, तार = 12 × ${a} = ${v} सेमी।`,
        `A cube has 12 edges, wire = 12 x ${a} = ${v} cm.`); },
    // 7. Rang ka kharch (kul prishth)
    (r, d) => { const a = side(r, d), rate = pick(r, [2, 3, 5]), v = 6 * a * a * rate;
      return Q(`भुजा ${a} सेमी वाले घन को हर ओर से रंगा गया। रंगाई ${rate} रुपये प्रति वर्ग सेमी है। कुल खर्च कितना होगा?`,
        `A cube of side ${a} cm is painted on all sides. Painting costs Rs ${rate} per cm². What is the total cost?`, v,
        `कुल पृष्ठ = 6 × ${a} × ${a} = ${6 * a * a} वर्ग सेमी, खर्च = ${6 * a * a} × ${rate} = ${v} रुपये।`,
        `Total surface = ${6 * a * a} cm², cost = ${6 * a * a} x ${rate} = Rs ${v}.`); },
    // 8. Rang ka kharch (upar-neeche chhodkar)
    (r, d) => { const a = side(r, d) + 2, rate = pick(r, [3, 4, 6]), v = 4 * a * a * rate;
      return Q(`एक घन की भुजा ${a} सेमी है। ऊपर और नीचे के फलक छोड़कर बाकी फलकों पर रंग किया गया। रंगाई ${rate} रुपये प्रति वर्ग सेमी है। खर्च कितना आएगा?`,
        `A cube has side ${a} cm. All faces except the top and bottom are painted at Rs ${rate} per cm². What is the cost?`, v,
        `रंगा क्षेत्रफल = 4 × ${a} × ${a} = ${4 * a * a} वर्ग सेमी, खर्च = ${4 * a * a} × ${rate} = ${v} रुपये।`,
        `Painted area = ${4 * a * a} cm², cost = Rs ${v}.`); },
    // 9. Pighla kar chhote ghan ki ginti
    (r, d) => { const k = pick(r, [2, 3, 4]), a = ri(r, 2, 4 + d), big = k * a, v = k ** 3;
      return Q(`भुजा ${big} सेमी वाले ठोस घन को पिघलाकर भुजा ${a} सेमी वाले छोटे घन बनाए गए। छोटे घन कितने बनेंगे?`,
        `A solid cube of side ${big} cm is melted and recast into small cubes of side ${a} cm. How many small cubes are formed?`, v,
        `गिनती = (${big} ÷ ${a})³ = ${k}³ = ${v}।`,
        `Number = (${big} / ${a})³ = ${v}.`); },
    // 10. Bhuja k guna -> aayatan guna
    (r, d) => { const a = side(r, d), k = pick(r, [2, 3]), v = k ** 3;
      return Q(`एक घन की भुजा ${a} सेमी से बढ़ाकर ${k} गुनी कर दी गई। नया आयतन पुराने आयतन का कितने गुना होगा?`,
        `The side of a cube is increased from ${a} cm to ${k} times as much. How many times the old volume is the new volume?`,
        `${v} गुना`,
        `आयतन भुजा के घन के अनुपात में बढ़ता है, इसलिए ${k}³ = ${v} गुना।`,
        `Volume grows as the cube of the side, so ${v} times.`); },
    // 11. Bhuja k guna -> kul prishth guna
    (r, d) => { const a = side(r, d), k = pick(r, [2, 3, 4]), v = k * k;
      return Q(`किसी घन की हर भुजा ${k} गुनी लंबी कर दी जाए तो कुल पृष्ठ क्षेत्रफल कितने गुना हो जाएगा?`,
        `If every side of a cube is made ${k} times as long, how many times does its total surface area become?`,
        `${v} गुना`,
        `पृष्ठ क्षेत्रफल भुजा के वर्ग के अनुपात में बढ़ता है, इसलिए ${k}² = ${v} गुना।`,
        `Surface area grows as the square of the side, so ${v} times.`); },
    // 12. Khokhla ghan: andar ki dhaaran
    (r, d) => { const t = pick(r, [1, 2]), inner = ri(r, 5, 8 + d), a = inner + 2 * t, v = inner ** 3;
      return Q(`बाहर से भुजा ${a} सेमी वाले खोखले घन की दीवार ${t} सेमी मोटी है। इसके अंदर कितनी जगह है?`,
        `A hollow cube has outer side ${a} cm and wall thickness ${t} cm. How much space is there inside it?`, v,
        `अंदर की भुजा = ${a} - 2 × ${t} = ${inner} सेमी, जगह = ${inner}³ = ${v} सेमी³।`,
        `Inner side = ${inner} cm, space = ${v} cm³.`); },
    // 13. Khokhla ghan: dhaatu ka aayatan
    (r, d) => { const t = pick(r, [1, 2]), inner = ri(r, 4, 7 + d), a = inner + 2 * t, v = a ** 3 - inner ** 3;
      return Q(`भुजा ${a} सेमी का खोखला घन ${t} सेमी मोटी धातु की चादर से बना है। धातु का आयतन कितना है?`,
        `A hollow cube of side ${a} cm is made of metal sheet ${t} cm thick. What is the volume of the metal?`, v,
        `धातु = ${a}³ - ${inner}³ = ${a ** 3} - ${inner ** 3} = ${v} सेमी³।`,
        `Metal = ${a}³ - ${inner}³ = ${v} cm³.`); },
    // 14. Ek falak ka kshetrafal -> aayatan
    (r, d) => { const a = side(r, d), face = a * a, v = a ** 3;
      return Q(`एक घन के एक फलक का क्षेत्रफल ${face} वर्ग सेमी है। घन का आयतन कितना होगा?`,
        `One face of a cube has area ${face} cm². What is the volume of the cube?`, v,
        `भुजा = ${a} सेमी, आयतन = ${a}³ = ${v} सेमी³।`,
        `Side = ${a} cm, volume = ${v} cm³.`); },
    // 15. Ghan ka vikarn
    (r, d) => { const a = side(r, d);
      return Q(`भुजा ${a} सेमी वाले घन के एक कोने से सामने वाले कोने तक की दूरी कितनी है?`,
        `What is the distance from one corner of a cube of side ${a} cm to the opposite corner?`,
        `${a}√3 सेमी`,
        `घन का विकर्ण = भुजा × √3 = ${a}√3 सेमी।`,
        `Diagonal of a cube = side x √3 = ${a}√3 cm.`); },
    // 16. Tanki (meter) -> liter
    (r, d) => { const a = pick(r, d >= 3 ? [2, 3] : [1, 2]), v = a ** 3 * 1000;
      return Q(`घन आकार की टंकी की भुजा ${a} मीटर है। टंकी में कितने लीटर पानी आएगा? (1 मीटर³ = 1000 लीटर)`,
        `A tank in the shape of a cube has side ${a} m. How many litres of water will it hold? (1 m³ = 1000 litres)`, v,
        `आयतन = ${a}³ = ${a ** 3} मीटर³ = ${a ** 3} × 1000 = ${v} लीटर।`,
        `Volume = ${a ** 3} m³ = ${v} litres.`); },
    // 17. Dibba (cm) -> liter
    (r, d) => { const a = pick(r, [10, 20, 30]), v = a ** 3 / 1000;
      return Q(`घन आकार के डिब्बे की भुजा ${a} सेमी है। डिब्बे की धारण क्षमता कितने लीटर है? (1000 सेमी³ = 1 लीटर)`,
        `A box in the shape of a cube has side ${a} cm. What is its capacity in litres? (1000 cm³ = 1 litre)`, v,
        `आयतन = ${a}³ = ${a ** 3} सेमी³ = ${a ** 3} ÷ 1000 = ${v} लीटर।`,
        `Volume = ${a ** 3} cm³ = ${v} litres.`); },
    // 18. Bhuja pratishat badhi -> aayatan pratishat
    (r, d) => { const p = low ? 100 : pick(r, [10, 20, 50]);
      const v = fmt(((1 + p / 100) ** 3 - 1) * 100);
      return Q(`एक घन की भुजा ${p}% बढ़ा दी गई। आयतन में कितने प्रतिशत की वृद्धि होगी?`,
        `The side of a cube is increased by ${p}%. By what percent does its volume increase?`,
        `${v}%`,
        `नया आयतन पुराने का (${100 + p} ÷ 100)³ गुना होगा, वृद्धि = ${v}%।`,
        `New volume is (${100 + p}/100)³ times the old, increase = ${v}%.`); },
    // 19. Bhuja ghata kar aayatan ki kami
    (r, d) => { const b = ri(r, 3, 6 + d), a = b + pick(r, [1, 2, 3]), v = a ** 3 - b ** 3;
      return Q(`भुजा ${a} सेमी वाले घन को काटकर भुजा ${b} सेमी का घन बना लिया गया। आयतन में कितनी कमी आई?`,
        `A cube of side ${a} cm is cut down to a cube of side ${b} cm. By how much does the volume decrease?`, v,
        `कमी = ${a}³ - ${b}³ = ${a ** 3} - ${b ** 3} = ${v} सेमी³।`,
        `Decrease = ${a}³ - ${b}³ = ${v} cm³.`); },
    // 20. Upar-neeche rakhe ghan: dikhne wala kshetrafal
    (r, d) => { const a = ri(r, 2, 4 + d), n = ri(r, 3, 5 + d), v = (4 * n + 2) * a * a;
      return Q(`भुजा ${a} सेमी वाले ${n} घन एक के ऊपर एक रखे गए हैं। बाहर से दिखने वाला कुल क्षेत्रफल कितना है?`,
        `${n} cubes of side ${a} cm are stacked one over another. What is the total area visible from outside?`, v,
        `दिखने वाले फलक = 4 × ${n} + 2 = ${4 * n + 2}, क्षेत्रफल = ${4 * n + 2} × ${a * a} = ${v} वर्ग सेमी।`,
        `Visible faces = ${4 * n + 2}, area = ${v} cm².`); },
    // 21. Alag-alag kai ghan ka rang kshetrafal
    (r, d) => { const a = ri(r, 3, 5 + d), n = ri(r, 4, 8 + d), v = n * 6 * a * a;
      return Q(`भुजा ${a} सेमी वाले ${n} घन अलग-अलग रखे हैं। सबको रँगने के लिए कितना क्षेत्रफल रँगना पड़ेगा?`,
        `${n} cubes of side ${a} cm are kept separately. How much area must be painted to paint all of them?`, v,
        `एक घन का पृष्ठ = 6 × ${a * a} = ${6 * a * a} वर्ग सेमी, ${n} घन का = ${n} × ${6 * a * a} = ${v} वर्ग सेमी।`,
        `One cube = ${6 * a * a} cm², ${n} cubes = ${v} cm².`); },
    // 22. Vajan (ghanatv se)
    (r, d) => { const a = side(r, d), dens = pick(r, [2, 3, 5]), v = a ** 3 * dens;
      return Q(`ठोस घन की भुजा ${a} सेमी है। धातु के हर सेमी³ का वजन ${dens} ग्राम है। घन का वजन कितने ग्राम होगा?`,
        `A solid cube has side ${a} cm. Every cm³ of the metal weighs ${dens} grams. What is the weight of the cube in grams?`, v,
        `आयतन = ${a}³ = ${a ** 3} सेमी³, वजन = ${a ** 3} × ${dens} = ${v} ग्राम।`,
        `Volume = ${a ** 3} cm³, weight = ${v} grams.`); },
    // 23. Tanki bharne ka samay
    (r, d) => { const [a, rate] = pick(r, [[1, 25], [2, 40], [2, 50], [3, 90]] as [number, number][]);
      const litres = a ** 3 * 1000, v = litres / rate;
      return Q(`घन आकार की खाली टंकी की भुजा ${a} मीटर है। नल से हर मिनट ${rate} लीटर पानी आता है। टंकी भरने में कितने मिनट लगेंगे? (1 मीटर³ = 1000 लीटर)`,
        `An empty tank in the shape of a cube has side ${a} m. A tap fills ${rate} litres per minute. How many minutes will it take to fill the tank? (1 m³ = 1000 litres)`, v,
        `टंकी = ${a}³ × 1000 = ${litres} लीटर, समय = ${litres} ÷ ${rate} = ${v} मिनट।`,
        `Tank = ${litres} litres, time = ${v} minutes.`); },
    // 24. Ulta: parshv prishth se bhuja
    (r, d) => { const a = side(r, d), v = 4 * a * a;
      return Q(`एक घन के चारों ओर के फलकों का कुल क्षेत्रफल ${v} वर्ग सेमी है। घन की भुजा कितनी है?`,
        `The four side faces of a cube have total area ${v} cm². What is the side of the cube?`, a,
        `4 × भुजा² = ${v} ⇒ भुजा² = ${a * a} ⇒ भुजा = ${a} सेमी।`,
        `4 x side² = ${v}, so side = ${a} cm.`); },
    // 25. Falak ka parimap -> aayatan
    (r, d) => { const a = side(r, d), p = 4 * a, v = a ** 3;
      return Q(`घन के एक फलक का परिमाप ${p} सेमी है। घन का आयतन कितना है?`,
        `The perimeter of one face of a cube is ${p} cm. What is the volume of the cube?`, v,
        `भुजा = ${p} ÷ 4 = ${a} सेमी, आयतन = ${a}³ = ${v} सेमी³।`,
        `Side = ${a} cm, volume = ${v} cm³.`); },
    // 26. Kinaron ka yog -> kul prishth
    (r, d) => { const a = side(r, d), s = 12 * a, v = 6 * a * a;
      return Q(`एक घन के सभी किनारों की लंबाई का योग ${s} सेमी है। घन का कुल पृष्ठ क्षेत्रफल कितना है?`,
        `The sum of the lengths of all edges of a cube is ${s} cm. What is its total surface area?`, v,
        `भुजा = ${s} ÷ 12 = ${a} सेमी, कुल पृष्ठ = 6 × ${a * a} = ${v} वर्ग सेमी।`,
        `Side = ${a} cm, total surface area = ${v} cm².`); },
    // 27. Aayatan -> kul prishth (do charan)
    (r, d) => { const a = side(r, d), vol = a ** 3, v = 6 * a * a;
      return Q(`किसी घन का आयतन ${vol} सेमी³ दिया गया है। उसका कुल पृष्ठ क्षेत्रफल ज्ञात कीजिए।`,
        `The volume of a cube is given as ${vol} cm³. Find its total surface area.`, v,
        `भुजा = ${a} सेमी, कुल पृष्ठ = 6 × ${a} × ${a} = ${v} वर्ग सेमी।`,
        `Side = ${a} cm, total surface area = ${v} cm².`); },
    // 28. Kul prishth -> aayatan (do charan)
    (r, d) => { const a = side(r, d), tsa = 6 * a * a, v = a ** 3;
      return Q(`एक घन का कुल पृष्ठ क्षेत्रफल ${tsa} वर्ग सेमी है। इस घन का आयतन कितना होगा?`,
        `A cube has total surface area ${tsa} cm². What will be the volume of this cube?`, v,
        `भुजा² = ${tsa} ÷ 6 = ${a * a} ⇒ भुजा = ${a} सेमी, आयतन = ${a}³ = ${v} सेमी³।`,
        `Side = ${a} cm, volume = ${v} cm³.`); },
    // 29. Upar se khula dibba: chaadar ka kharch
    (r, d) => { const a = side(r, d) + 4, rate = pick(r, [2, 4, 5]), v = 5 * a * a * rate;
      return Q(`ऊपर से खुले घन आकार के डिब्बे की भुजा ${a} सेमी है। चादर ${rate} रुपये प्रति वर्ग सेमी है। डिब्बा बनाने में चादर का खर्च कितना होगा?`,
        `An open-top box in the shape of a cube has side ${a} cm. Sheet costs Rs ${rate} per cm². What is the cost of sheet to make the box?`, v,
        `चादर = 5 × ${a} × ${a} = ${5 * a * a} वर्ग सेमी, खर्च = ${5 * a * a} × ${rate} = ${v} रुपये।`,
        `Sheet = ${5 * a * a} cm², cost = Rs ${v}.`); },
    // 30. Aayatan : kul prishth anupaat
    (r, d) => { const a = pick(r, [4, 6, 8, 9, 12]), g = gcd(a, 6);
      return Q(`भुजा ${a} सेमी वाले घन के आयतन और कुल पृष्ठ क्षेत्रफल का अनुपात कितना है?`,
        `What is the ratio of the volume to the total surface area of a cube of side ${a} cm?`,
        `${a / g} : ${6 / g}`,
        `आयतन : कुल पृष्ठ = ${a}³ : 6 × ${a}² = ${a} : 6 = ${a / g} : ${6 / g}।`,
        `Volume : total surface area = ${a} : 6 = ${a / g} : ${6 / g}.`); },
  ];
}

// ---------------- Ghanabh (cuboid) — 30 template ----------------
function cuboidTemplates(topicId: string, _cls: number): TestTemplate[] {
  const Q = makeQ(topicId);
  const dims = (r: R, d: Difficulty): [number, number, number] => [
    ri(r, 6, 9 + 2 * d), ri(r, 4, 6 + d), ri(r, 3, 5 + d),
  ];
  return [
    // 1. Aayatan
    (r, d) => { const [l, b, h] = dims(r, d), v = l * b * h;
      return Q(`लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी वाले घनाभ का आयतन कितना है?`,
        `What is the volume of a cuboid of length ${l} cm, breadth ${b} cm and height ${h} cm?`, v,
        `आयतन = ${l} × ${b} × ${h} = ${v} सेमी³।`,
        `Volume = ${l} x ${b} x ${h} = ${v} cm³.`); },
    // 2. Kul prishth kshetrafal
    (r, d) => { const [l, b, h] = dims(r, d), v = 2 * (l * b + b * h + h * l);
      return Q(`एक घनाभ की लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। इसका कुल पृष्ठ क्षेत्रफल कितना है?`,
        `A cuboid has length ${l} cm, breadth ${b} cm and height ${h} cm. What is its total surface area?`, v,
        `कुल पृष्ठ = 2 × (${l * b} + ${b * h} + ${h * l}) = ${v} वर्ग सेमी।`,
        `Total surface area = 2 x (${l * b} + ${b * h} + ${h * l}) = ${v} cm².`); },
    // 3. Kamre ki chaar deewarein
    (r, d) => { const l = ri(r, 8, 10 + d), b = ri(r, 6, 8 + d), h = ri(r, 3, 4 + d), v = 2 * h * (l + b);
      return Q(`घनाभ आकार के कमरे की लंबाई ${l} मीटर, चौड़ाई ${b} मीटर और ऊँचाई ${h} मीटर है। चारों दीवारों का कुल क्षेत्रफल कितना है?`,
        `A room in the shape of a cuboid is ${l} m long, ${b} m wide and ${h} m high. What is the total area of its four walls?`, v,
        `दीवारों का क्षेत्रफल = 2 × ${h} × (${l} + ${b}) = ${v} वर्ग मीटर।`,
        `Area of walls = 2 x ${h} x (${l} + ${b}) = ${v} m².`); },
    // 4. Ulta: aayatan se unchai
    (r, d) => { const [l, b, h] = dims(r, d), vol = l * b * h;
      return Q(`एक घनाभ का आयतन ${vol} सेमी³ है। लंबाई ${l} सेमी और चौड़ाई ${b} सेमी हो तो ऊँचाई कितनी होगी?`,
        `The volume of a cuboid is ${vol} cm³. If its length is ${l} cm and breadth is ${b} cm, what is its height?`, h,
        `ऊँचाई = ${vol} ÷ (${l} × ${b}) = ${h} सेमी।`,
        `Height = ${vol} / (${l} x ${b}) = ${h} cm.`); },
    // 5. Ulta: aayatan se lambai (dibba)
    (r, d) => { const [l, b, h] = dims(r, d), vol = l * b * h;
      return Q(`घनाभ आकार के डिब्बे का आयतन ${vol} सेमी³ है। चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। डिब्बे की लंबाई कितनी है?`,
        `A box in the shape of a cuboid has volume ${vol} cm³. Its breadth is ${b} cm and height is ${h} cm. What is the length of the box?`, l,
        `लंबाई = ${vol} ÷ (${b} × ${h}) = ${l} सेमी।`,
        `Length = ${vol} / (${b} x ${h}) = ${l} cm.`); },
    // 6. Ulta: kul prishth se chaudai
    (r, d) => { const [l, b, h] = dims(r, d), tsa = 2 * (l * b + b * h + h * l);
      return Q(`एक घनाभ का कुल पृष्ठ क्षेत्रफल ${tsa} वर्ग सेमी है। लंबाई ${l} सेमी और ऊँचाई ${h} सेमी हो तो चौड़ाई कितनी होगी?`,
        `The total surface area of a cuboid is ${tsa} cm². If its length is ${l} cm and height is ${h} cm, what is its breadth?`, b,
        `कुल पृष्ठ से चौड़ाई निकालने पर चौड़ाई = ${b} सेमी मिलती है।`,
        `From the total surface area, breadth = ${b} cm.`); },
    // 7. Rang ka kharch (kul prishth)
    (r, d) => { const [l, b, h] = dims(r, d), rate = pick(r, [2, 3, 5]);
      const tsa = 2 * (l * b + b * h + h * l), v = tsa * rate;
      return Q(`लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी वाले घनाभ को हर ओर से रंगा गया। रंगाई ${rate} रुपये प्रति वर्ग सेमी है। कुल खर्च कितना होगा?`,
        `A cuboid of length ${l} cm, breadth ${b} cm and height ${h} cm is painted on all sides at Rs ${rate} per cm². What is the total cost?`, v,
        `कुल पृष्ठ = ${tsa} वर्ग सेमी, खर्च = ${tsa} × ${rate} = ${v} रुपये।`,
        `Total surface = ${tsa} cm², cost = Rs ${v}.`); },
    // 8. Putai ka kharch (darwaza-khidki ghata kar)
    (r, d) => { const l = ri(r, 9, 11 + d), b = ri(r, 7, 9 + d), h = ri(r, 3, 5);
      const walls = 2 * h * (l + b), open = pick(r, [6, 8, 10]), rate = pick(r, [20, 25, 30]);
      const v = (walls - open) * rate;
      return Q(`घनाभ आकार के कमरे की लंबाई ${l} मीटर, चौड़ाई ${b} मीटर और ऊँचाई ${h} मीटर है। दरवाज़ों और खिड़कियों का क्षेत्रफल ${open} वर्ग मीटर है। दीवारों की पुताई ${rate} रुपये प्रति वर्ग मीटर है। पुताई का खर्च कितना होगा?`,
        `A room in the shape of a cuboid is ${l} m long, ${b} m wide and ${h} m high. Doors and windows cover ${open} m². Whitewashing the walls costs Rs ${rate} per m². What is the cost of whitewashing?`, v,
        `दीवारें = 2 × ${h} × (${l} + ${b}) = ${walls} वर्ग मीटर, पुताई वाला हिस्सा = ${walls} - ${open} = ${walls - open} वर्ग मीटर, खर्च = ${walls - open} × ${rate} = ${v} रुपये।`,
        `Walls = ${walls} m², to whitewash = ${walls - open} m², cost = Rs ${v}.`); },
    // 9. Tanki (meter) -> liter
    (r, d) => { const l = ri(r, 2, 3 + d), b = ri(r, 2, 4), h = ri(r, 1, 3), v = l * b * h * 1000;
      return Q(`घनाभ आकार की टंकी की लंबाई ${l} मीटर, चौड़ाई ${b} मीटर और गहराई ${h} मीटर है। टंकी में कितने लीटर पानी आएगा? (1 मीटर³ = 1000 लीटर)`,
        `A tank in the shape of a cuboid is ${l} m long, ${b} m wide and ${h} m deep. How many litres of water will it hold? (1 m³ = 1000 litres)`, v,
        `आयतन = ${l} × ${b} × ${h} = ${l * b * h} मीटर³ = ${v} लीटर।`,
        `Volume = ${l * b * h} m³ = ${v} litres.`); },
    // 10. Dibba (cm) -> liter
    (r, d) => { const [l, b, h] = pick(r, [[20, 10, 10], [25, 20, 10], [30, 20, 10], [50, 20, 10], [40, 25, 10]] as [number, number, number][]);
      const v = (l * b * h) / 1000;
      return Q(`घनाभ आकार के डिब्बे की लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। डिब्बे की धारण क्षमता कितने लीटर है? (1000 सेमी³ = 1 लीटर)`,
        `A box in the shape of a cuboid is ${l} cm long, ${b} cm wide and ${h} cm high. What is its capacity in litres? (1000 cm³ = 1 litre)`, v,
        `आयतन = ${l} × ${b} × ${h} = ${l * b * h} सेमी³ = ${v} लीटर।`,
        `Volume = ${l * b * h} cm³ = ${v} litres.`); },
    // 11. Khokhla dibba: andar ki jagah
    (r, d) => { const t = pick(r, [1, 2]), il = ri(r, 10, 14 + d), ib = ri(r, 6, 9 + d), ih = ri(r, 4, 7 + d);
      const l = il + 2 * t, b = ib + 2 * t, h = ih + 2 * t, v = il * ib * ih;
      return Q(`बाहर से लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी वाले खोखले घनाभ की दीवार ${t} सेमी मोटी है। इसके अंदर कितनी जगह है?`,
        `A hollow cuboid has outer length ${l} cm, breadth ${b} cm and height ${h} cm, with wall thickness ${t} cm. How much space is there inside it?`, v,
        `अंदर के नाप ${il} सेमी, ${ib} सेमी, ${ih} सेमी हैं, जगह = ${il} × ${ib} × ${ih} = ${v} सेमी³।`,
        `Inner measures are ${il} cm, ${ib} cm, ${ih} cm, space = ${v} cm³.`); },
    // 12. Khokhla dibba: lakdi ka aayatan
    (r, d) => { const t = pick(r, [1, 2]), il = ri(r, 8, 12 + d), ib = ri(r, 5, 8 + d), ih = ri(r, 3, 6 + d);
      const l = il + 2 * t, b = ib + 2 * t, h = ih + 2 * t, v = l * b * h - il * ib * ih;
      return Q(`लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी का खोखला घनाभ ${t} सेमी मोटी लकड़ी से बना है। लकड़ी का आयतन कितना है?`,
        `A hollow cuboid of length ${l} cm, breadth ${b} cm and height ${h} cm is made of wood ${t} cm thick. What is the volume of the wood?`, v,
        `लकड़ी = ${l * b * h} - ${il * ib * ih} = ${v} सेमी³।`,
        `Wood = ${l * b * h} - ${il * ib * ih} = ${v} cm³.`); },
    // 13. Pighla kar chhote ghanabh ki ginti
    (r, d) => { const sl = ri(r, 3, 5), sb = ri(r, 2, 4), sh = ri(r, 2, 3);
      const kx = pick(r, [2, 3]), ky = pick(r, [2, 3]), kz = pick(r, [2, 3]);
      const v = kx * ky * kz;
      return Q(`लंबाई ${kx * sl} सेमी, चौड़ाई ${ky * sb} सेमी और ऊँचाई ${kz * sh} सेमी वाले ठोस घनाभ को पिघलाकर लंबाई ${sl} सेमी, चौड़ाई ${sb} सेमी और ऊँचाई ${sh} सेमी वाले छोटे घनाभ बनाए गए। छोटे घनाभ कितने बनेंगे?`,
        `A solid cuboid of length ${kx * sl} cm, breadth ${ky * sb} cm and height ${kz * sh} cm is melted and recast into small cuboids of length ${sl} cm, breadth ${sb} cm and height ${sh} cm. How many small cuboids are formed?`, v,
        `गिनती = ${kx} × ${ky} × ${kz} = ${v}।`,
        `Number = ${kx} x ${ky} x ${kz} = ${v}.`); },
    // 14. Lambai duguni, unchai aadhi -> aayatan guna
    (r, d) => { const [l, b, h] = dims(r, d);
      return Q(`एक घनाभ की लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। लंबाई दोगुनी और ऊँचाई आधी कर दी जाए तो आयतन कितने गुना हो जाएगा?`,
        `A cuboid has length ${l} cm, breadth ${b} cm and height ${h} cm. If the length is doubled and the height is halved, how many times does the volume become?`,
        `1 गुना`,
        `आयतन में 2 × (1 ÷ 2) = 1 का गुणा होगा, आयतन वही रहेगा।`,
        `Volume is multiplied by 2 x (1/2) = 1, so it stays the same.`); },
    // 15. Saare naap k guna -> kul prishth guna
    (r, d) => { const k = pick(r, [2, 3, 4]), v = k * k;
      return Q(`किसी घनाभ की लंबाई, चौड़ाई और ऊँचाई तीनों ${k} गुनी कर दी जाएँ तो कुल पृष्ठ क्षेत्रफल कितने गुना हो जाएगा?`,
        `If the length, breadth and height of a cuboid are all made ${k} times as much, how many times does its total surface area become?`,
        `${v} गुना`,
        `हर फलक का क्षेत्रफल ${k}² गुना होगा, इसलिए कुल पृष्ठ ${v} गुना होगा।`,
        `Every face becomes ${k}² times, so total surface area becomes ${v} times.`); },
    // 16. Vikarn
    (r, d) => { const [l, b, h, v] = pick(r, [[3, 4, 12, 13], [2, 3, 6, 7], [4, 4, 7, 9], [6, 6, 7, 11], [1, 2, 2, 3], [6, 8, 24, 26]] as [number, number, number, number][]);
      return Q(`लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी वाले घनाभ के एक कोने से सामने वाले कोने तक की दूरी कितनी है?`,
        `What is the distance from one corner of a cuboid of length ${l} cm, breadth ${b} cm and height ${h} cm to the opposite corner?`, v,
        `विकर्ण = √(${l * l} + ${b * b} + ${h * h}) = √${v * v} = ${v} सेमी।`,
        `Diagonal = √(${l * l} + ${b * b} + ${h * h}) = ${v} cm.`); },
    // 17. Taar ka dhancha (kinaron ka yog)
    (r, d) => { const [l, b, h] = dims(r, d), v = 4 * (l + b + h);
      return Q(`लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी वाले घनाभ का ढाँचा तार से बनाया गया है। तार की कुल लंबाई कितनी लगी?`,
        `The frame of a cuboid of length ${l} cm, breadth ${b} cm and height ${h} cm is made of wire. How much wire was used in all?`, v,
        `तार = 4 × (${l} + ${b} + ${h}) = ${v} सेमी।`,
        `Wire = 4 x (${l} + ${b} + ${h}) = ${v} cm.`); },
    // 18. Ulta: deewaron ke kshetrafal se unchai
    (r, d) => { const l = ri(r, 8, 11 + d), b = ri(r, 6, 9 + d), h = ri(r, 3, 5 + d), walls = 2 * h * (l + b);
      return Q(`घनाभ आकार के कमरे की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। चारों दीवारों का कुल क्षेत्रफल ${walls} वर्ग मीटर है। कमरे की ऊँचाई कितनी है?`,
        `A room in the shape of a cuboid is ${l} m long and ${b} m wide. The total area of its four walls is ${walls} m². What is the height of the room?`, h,
        `ऊँचाई = ${walls} ÷ (2 × (${l} + ${b})) = ${h} मीटर।`,
        `2 x height x (${l} + ${b}) = ${walls}, so height = ${h} m.`); },
    // 19. Deewar me eenton ki ginti
    (r, d) => { const bl = pick(r, [20, 25]), bb = pick(r, [10, 12]), bh = pick(r, [5, 6]);
      const kx = ri(r, 5, 8), ky = pick(r, [1, 2]), kz = ri(r, 10, 16 + 2 * d);
      const v = kx * ky * kz;
      return Q(`घनाभ आकार की दीवार की लंबाई ${kx * bl} सेमी, मोटाई ${ky * bb} सेमी और ऊँचाई ${kz * bh} सेमी है। एक ईंट की लंबाई ${bl} सेमी, चौड़ाई ${bb} सेमी और ऊँचाई ${bh} सेमी है। दीवार में कितनी ईंटें लगेंगी?`,
        `A wall in the shape of a cuboid is ${kx * bl} cm long, ${ky * bb} cm thick and ${kz * bh} cm high. One brick is ${bl} cm long, ${bb} cm wide and ${bh} cm high. How many bricks will the wall need?`, v,
        `ईंटों की गिनती = ${kx} × ${ky} × ${kz} = ${v}।`,
        `Number of bricks = ${kx} x ${ky} x ${kz} = ${v}.`); },
    // 20. Bade dibbe me chhote dibbon ki ginti
    (r, d) => { const sl = pick(r, [10, 15, 20]), sb = pick(r, [8, 10]), sh = pick(r, [5, 10]);
      const kx = ri(r, 3, 5), ky = ri(r, 2, 4), kz = ri(r, 2, 4 + d), v = kx * ky * kz;
      return Q(`घनाभ आकार के बड़े डिब्बे की लंबाई ${kx * sl} सेमी, चौड़ाई ${ky * sb} सेमी और ऊँचाई ${kz * sh} सेमी है। इसमें लंबाई ${sl} सेमी, चौड़ाई ${sb} सेमी और ऊँचाई ${sh} सेमी वाले छोटे डिब्बे रखे गए। छोटे डिब्बे कितने आएँगे?`,
        `A big box in the shape of a cuboid is ${kx * sl} cm long, ${ky * sb} cm wide and ${kz * sh} cm high. Small boxes of length ${sl} cm, breadth ${sb} cm and height ${sh} cm are packed in it. How many small boxes will fit?`, v,
        `गिनती = ${kx} × ${ky} × ${kz} = ${v}।`,
        `Number = ${kx} x ${ky} x ${kz} = ${v}.`); },
    // 21. Vajan (ghanatv se)
    (r, d) => { const [l, b, h] = dims(r, d), dens = pick(r, [2, 3, 4]), v = l * b * h * dens;
      return Q(`ठोस घनाभ की लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। धातु के हर सेमी³ का वजन ${dens} ग्राम है। घनाभ का वजन कितने ग्राम होगा?`,
        `A solid cuboid has length ${l} cm, breadth ${b} cm and height ${h} cm. Every cm³ of the metal weighs ${dens} grams. What is the weight of the cuboid in grams?`, v,
        `आयतन = ${l * b * h} सेमी³, वजन = ${l * b * h} × ${dens} = ${v} ग्राम।`,
        `Volume = ${l * b * h} cm³, weight = ${v} grams.`); },
    // 22. Tanki bharne ka samay
    (r, d) => { const [l, b, h, rate] = pick(r, [[2, 2, 1, 40], [3, 2, 1, 50], [4, 2, 1, 80], [3, 2, 2, 60]] as [number, number, number, number][]);
      const litres = l * b * h * 1000, v = litres / rate;
      return Q(`घनाभ आकार की खाली टंकी की लंबाई ${l} मीटर, चौड़ाई ${b} मीटर और गहराई ${h} मीटर है। नल से हर मिनट ${rate} लीटर पानी आता है। टंकी भरने में कितने मिनट लगेंगे? (1 मीटर³ = 1000 लीटर)`,
        `An empty tank in the shape of a cuboid is ${l} m long, ${b} m wide and ${h} m deep. A tap fills ${rate} litres per minute. How many minutes will it take to fill the tank? (1 m³ = 1000 litres)`, v,
        `टंकी = ${l} × ${b} × ${h} × 1000 = ${litres} लीटर, समय = ${litres} ÷ ${rate} = ${v} मिनट।`,
        `Tank = ${litres} litres, time = ${v} minutes.`); },
    // 23. Farsh par kaaleen ka kharch
    (r, d) => { const l = ri(r, 6, 9 + d), b = ri(r, 4, 7 + d), rate = pick(r, [50, 80, 100]), v = l * b * rate;
      return Q(`घनाभ आकार के कमरे की लंबाई ${l} मीटर और चौड़ाई ${b} मीटर है। फर्श पर कालीन ${rate} रुपये प्रति वर्ग मीटर की दर से बिछाया गया। कालीन का खर्च कितना होगा?`,
        `A room in the shape of a cuboid is ${l} m long and ${b} m wide. A carpet is laid on the floor at Rs ${rate} per m². What is the cost of the carpet?`, v,
        `फर्श = ${l} × ${b} = ${l * b} वर्ग मीटर, खर्च = ${l * b} × ${rate} = ${v} रुपये।`,
        `Floor = ${l * b} m², cost = Rs ${v}.`); },
    // 24. Chhat aur deewaron ka kshetrafal
    (r, d) => { const l = ri(r, 8, 10 + d), b = ri(r, 6, 8 + d), h = ri(r, 3, 5), v = l * b + 2 * h * (l + b);
      return Q(`लंबाई ${l} मीटर, चौड़ाई ${b} मीटर और ऊँचाई ${h} मीटर वाले घनाभ आकार के कमरे की छत और चारों दीवारों का कुल क्षेत्रफल कितना है?`,
        `What is the total area of the ceiling and the four walls of a room in the shape of a cuboid, ${l} m long, ${b} m wide and ${h} m high?`, v,
        `छत = ${l * b} वर्ग मीटर, दीवारें = ${2 * h * (l + b)} वर्ग मीटर, कुल = ${l * b} + ${2 * h * (l + b)} = ${v} वर्ग मीटर।`,
        `Ceiling = ${l * b} m², walls = ${2 * h * (l + b)} m², total = ${v} m².`); },
    // 25. Upar se khula dibba: chaadar ka kharch
    (r, d) => { const [l, b, h] = dims(r, d), rate = pick(r, [2, 3, 4]);
      const sheet = l * b + 2 * h * (l + b), v = sheet * rate;
      return Q(`ऊपर से खुले घनाभ आकार के डिब्बे की लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी है। चादर ${rate} रुपये प्रति वर्ग सेमी है। डिब्बा बनाने में चादर का खर्च कितना होगा?`,
        `An open-top box in the shape of a cuboid is ${l} cm long, ${b} cm wide and ${h} cm high. Sheet costs Rs ${rate} per cm². What is the cost of sheet to make the box?`, v,
        `चादर = ${l * b} + ${2 * h * (l + b)} = ${sheet} वर्ग सेमी, खर्च = ${sheet} × ${rate} = ${v} रुपये।`,
        `Sheet = ${sheet} cm², cost = Rs ${v}.`); },
    // 26. Naapon ka anupaat aur aayatan -> sabse badi bhuja
    (r, d) => { const [x, y, z] = pick(r, [[2, 3, 4], [1, 2, 3], [3, 4, 5], [2, 3, 5]] as [number, number, number][]);
      const k = ri(r, 2, 3 + (d >= 4 ? 1 : 0)), vol = x * y * z * k ** 3, v = Math.max(x, y, z) * k;
      return Q(`एक घनाभ की लंबाई, चौड़ाई और ऊँचाई का अनुपात ${x} : ${y} : ${z} है। घनाभ का आयतन ${vol} सेमी³ है। सबसे बड़ी भुजा कितनी लंबी है?`,
        `The length, breadth and height of a cuboid are in the ratio ${x} : ${y} : ${z}. The volume of the cuboid is ${vol} cm³. How long is the largest side?`, v,
        `नाप ${x * k} सेमी, ${y * k} सेमी, ${z * k} सेमी हैं, सबसे बड़ी भुजा = ${v} सेमी।`,
        `The sides are ${x * k} cm, ${y * k} cm, ${z * k} cm, largest = ${v} cm.`); },
    // 27. Aadhar ka parimap -> aayatan
    (r, d) => { const [l, b, h] = dims(r, d), p = 2 * (l + b), v = l * b * h;
      return Q(`एक घनाभ के आधार का परिमाप ${p} सेमी है। लंबाई ${l} सेमी और ऊँचाई ${h} सेमी हो तो घनाभ का आयतन कितना होगा?`,
        `The perimeter of the base of a cuboid is ${p} cm. If its length is ${l} cm and height is ${h} cm, what is the volume of the cuboid?`, v,
        `चौड़ाई = ${p} ÷ 2 - ${l} = ${b} सेमी, आयतन = ${l} × ${b} × ${h} = ${v} सेमी³।`,
        `Breadth = ${b} cm, volume = ${v} cm³.`); },
    // 28. Aadhar kshetrafal aur aayatan -> unchai
    (r, d) => { const [l, b, h] = dims(r, d), base = l * b, vol = base * h;
      return Q(`घनाभ आकार के बर्तन के आधार का क्षेत्रफल ${base} वर्ग सेमी और आयतन ${vol} सेमी³ है। बर्तन की ऊँचाई कितनी है?`,
        `A vessel in the shape of a cuboid has base area ${base} cm² and volume ${vol} cm³. What is the height of the vessel?`, h,
        `ऊँचाई = ${vol} ÷ ${base} = ${h} सेमी।`,
        `Height = ${vol} / ${base} = ${h} cm.`); },
    // 29. Upar-neeche ke falakon ka kshetrafal
    (r, d) => { const [l, b, h] = dims(r, d), v = 2 * l * b;
      return Q(`लंबाई ${l} सेमी, चौड़ाई ${b} सेमी और ऊँचाई ${h} सेमी वाले घनाभ के ऊपर और नीचे के फलकों का कुल क्षेत्रफल कितना है?`,
        `What is the total area of the top and bottom faces of a cuboid of length ${l} cm, breadth ${b} cm and height ${h} cm?`, v,
        `ऊपर-नीचे के फलक = 2 × ${l} × ${b} = ${v} वर्ग सेमी।`,
        `Top and bottom faces = 2 x ${l} x ${b} = ${v} cm².`); },
    // 30. Lambai-chaudai pratishat -> aayatan pratishat
    (r, d) => { const [p, q] = pick(r, [[20, 10], [10, 10], [50, 20], [25, 20]] as [number, number][]);
      const v = (100 + p) * (100 + q) / 100 - 100;
      return Q(`एक घनाभ की लंबाई ${p}% और चौड़ाई ${q}% बढ़ा दी गई, ऊँचाई वही रही। आयतन में कितने प्रतिशत की वृद्धि होगी?`,
        `The length of a cuboid is increased by ${p}% and its breadth by ${q}%, the height staying the same. By what percent does its volume increase?`,
        `${fmt(v)}%`,
        `नया आयतन पुराने का (${100 + p} × ${100 + q}) ÷ 10000 गुना होगा, वृद्धि = ${fmt(v)}%।`,
        `New volume is (${100 + p} x ${100 + q})/10000 times the old, increase = ${fmt(v)}%.`); },
  ];
}

// ---------------- Belan (cylinder) — 30 template ----------------
function cylinderTemplates(topicId: string, _cls: number): TestTemplate[] {
  const Q = makeQ(topicId);
  const rad = (r: R, d: Difficulty) => pick(r, d >= 4 ? [7, 14, 21] : [7, 14]);
  const ht = (r: R, d: Difficulty) => ri(r, 5, 12 + 3 * d);
  return [
    // 1. Aayatan
    (r, d) => { const a = rad(r, d), h = ht(r, d), v = fmt(PI * a * a * h);
      return Q(`त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी वाले बेलन का आयतन कितना है? (π = 22/7)`,
        `What is the volume of a cylinder of radius ${a} cm and height ${h} cm? (π = 22/7)`, v,
        `आयतन = (22/7) × ${a} × ${a} × ${h} = ${v} सेमी³।`,
        `Volume = (22/7) x ${a} x ${a} x ${h} = ${v} cm³.`); },
    // 2. Vakra prishth kshetrafal
    (r, d) => { const a = rad(r, d), h = ht(r, d), v = fmt(2 * PI * a * h);
      return Q(`एक बेलन की त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी है। बेलन का वक्र पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `A cylinder has radius ${a} cm and height ${h} cm. What is its curved surface area? (π = 22/7)`, v,
        `वक्र पृष्ठ = 2 × (22/7) × ${a} × ${h} = ${v} वर्ग सेमी।`,
        `Curved surface area = 2 x (22/7) x ${a} x ${h} = ${v} cm².`); },
    // 3. Band belan ka kul prishth
    (r, d) => { const a = rad(r, d), h = ht(r, d), v = fmt(2 * PI * a * (a + h));
      return Q(`त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी वाले बंद बेलन का कुल पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `What is the total surface area of a closed cylinder of radius ${a} cm and height ${h} cm? (π = 22/7)`, v,
        `कुल पृष्ठ = 2 × (22/7) × ${a} × (${a} + ${h}) = ${v} वर्ग सेमी।`,
        `Total surface area = 2 x (22/7) x ${a} x (${a} + ${h}) = ${v} cm².`); },
    // 4. Upar se khuli balti ki chaadar
    (r, d) => { const a = pick(r, [7, 14]), h = ri(r, 10, 16 + 2 * d);
      const v = fmt(2 * PI * a * h + PI * a * a);
      return Q(`ऊपर से खुली बेलन आकार की बाल्टी की त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी है। बाल्टी बनाने में कितनी चादर लगेगी? (π = 22/7)`,
        `An open-top bucket in the shape of a cylinder has radius ${a} cm and height ${h} cm. How much sheet is needed to make the bucket? (π = 22/7)`, v,
        `चादर = 2 × (22/7) × ${a} × ${h} + (22/7) × ${a} × ${a} = ${v} वर्ग सेमी।`,
        `Sheet = curved surface + base = ${v} cm².`); },
    // 5. Ulta: aayatan se unchai
    (r, d) => { const a = rad(r, d), h = ht(r, d), vol = fmt(PI * a * a * h);
      return Q(`एक बेलन का आयतन ${vol} सेमी³ और त्रिज्या ${a} सेमी है। बेलन की ऊँचाई कितनी है? (π = 22/7)`,
        `The volume of a cylinder is ${vol} cm³ and its radius is ${a} cm. What is the height of the cylinder? (π = 22/7)`, h,
        `ऊँचाई = ${vol} ÷ ((22/7) × ${a} × ${a}) = ${h} सेमी।`,
        `Height = ${vol} / ((22/7) x ${a} x ${a}) = ${h} cm.`); },
    // 6. Ulta: vakra prishth se trijya
    (r, d) => { const a = rad(r, d), h = ht(r, d), csa = fmt(2 * PI * a * h);
      return Q(`किसी बेलन का वक्र पृष्ठ क्षेत्रफल ${csa} वर्ग सेमी और ऊँचाई ${h} सेमी है। बेलन की त्रिज्या कितनी होगी? (π = 22/7)`,
        `The curved surface area of a cylinder is ${csa} cm² and its height is ${h} cm. What is the radius of the cylinder? (π = 22/7)`, a,
        `त्रिज्या = ${csa} ÷ (2 × (22/7) × ${h}) = ${a} सेमी।`,
        `Radius = ${csa} / (2 x (22/7) x ${h}) = ${a} cm.`); },
    // 7. Ulta: aayatan se trijya
    (r, d) => { const a = rad(r, d), h = ht(r, d), vol = fmt(PI * a * a * h);
      return Q(`बेलन आकार के बर्तन का आयतन ${vol} सेमी³ और ऊँचाई ${h} सेमी है। बर्तन की त्रिज्या कितनी है? (π = 22/7)`,
        `A vessel in the shape of a cylinder has volume ${vol} cm³ and height ${h} cm. What is the radius of the vessel? (π = 22/7)`, a,
        `त्रिज्या² = ${vol} ÷ ((22/7) × ${h}) = ${a * a} ⇒ त्रिज्या = ${a} सेमी।`,
        `Radius squared = ${a * a}, so radius = ${a} cm.`); },
    // 8. Tanki -> liter
    (r, d) => { const [a, h] = pick(r, [[35, 20], [35, 40], [70, 50], [70, 100], [35, 60]] as [number, number][]);
      const v = fmt(PI * a * a * h / 1000);
      return Q(`बेलन आकार की टंकी की त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी है। टंकी में कितने लीटर पानी आएगा? (π = 22/7, 1000 सेमी³ = 1 लीटर)`,
        `A tank in the shape of a cylinder has radius ${a} cm and height ${h} cm. How many litres of water will it hold? (π = 22/7, 1000 cm³ = 1 litre)`, v,
        `आयतन = (22/7) × ${a} × ${a} × ${h} = ${fmt(PI * a * a * h)} सेमी³ = ${v} लीटर।`,
        `Volume = ${fmt(PI * a * a * h)} cm³ = ${v} litres.`); },
    // 9. Khambhe ki rangai ka kharch (vakra prishth)
    (r, d) => { const a = pick(r, [7, 14]), h = ri(r, 20, 30 + 5 * d), rate = pick(r, [2, 3, 5]);
      const csa = 2 * PI * a * h, v = fmt(csa * rate);
      return Q(`बेलन आकार के खंभे की त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी है। खंभे की बाहरी सतह पर रंग ${rate} रुपये प्रति वर्ग सेमी की दर से किया गया। रंगाई का खर्च कितना होगा? (π = 22/7)`,
        `A pillar in the shape of a cylinder has radius ${a} cm and height ${h} cm. Its outer surface is painted at Rs ${rate} per cm². What is the cost of painting? (π = 22/7)`, v,
        `बाहरी सतह = 2 × (22/7) × ${a} × ${h} = ${fmt(csa)} वर्ग सेमी, खर्च = ${fmt(csa)} × ${rate} = ${v} रुपये।`,
        `Outer surface = ${fmt(csa)} cm², cost = Rs ${v}.`); },
    // 10. Khokhla pipe: dhaatu ka aayatan
    (r, d) => { const inner = pick(r, [7, 14]), outer = inner + pick(r, [7, 14]), h = ri(r, 10, 20 + 5 * d);
      const v = fmt(PI * (outer * outer - inner * inner) * h);
      return Q(`बेलन आकार के खोखले पाइप की बाहरी त्रिज्या ${outer} सेमी, अंदर की त्रिज्या ${inner} सेमी और लंबाई ${h} सेमी है। पाइप की धातु का आयतन कितना है? (π = 22/7)`,
        `A hollow pipe in the shape of a cylinder has outer radius ${outer} cm, inner radius ${inner} cm and length ${h} cm. What is the volume of the metal of the pipe? (π = 22/7)`, v,
        `धातु = (22/7) × (${outer * outer} - ${inner * inner}) × ${h} = ${v} सेमी³।`,
        `Metal = (22/7) x (${outer * outer} - ${inner * inner}) x ${h} = ${v} cm³.`); },
    // 11. Pipe ke andar ki satah
    (r, d) => { const a = pick(r, [7, 14, 21]), h = ri(r, 15, 25 + 5 * d), v = fmt(2 * PI * a * h);
      return Q(`बेलन आकार के पाइप के अंदर की त्रिज्या ${a} सेमी और लंबाई ${h} सेमी है। पाइप के अंदर की सतह का क्षेत्रफल कितना है? (π = 22/7)`,
        `The inner radius of a pipe in the shape of a cylinder is ${a} cm and its length is ${h} cm. What is the area of the inner surface of the pipe? (π = 22/7)`, v,
        `अंदर की सतह = 2 × (22/7) × ${a} × ${h} = ${v} वर्ग सेमी।`,
        `Inner surface = 2 x (22/7) x ${a} x ${h} = ${v} cm².`); },
    // 12. Pighla kar chhote belan ki ginti
    (r, d) => { const a = pick(r, [7, 14]), k = pick(r, [2, 3]), h = ri(r, 4, 8), m = pick(r, [2, 3]);
      const v = k * k * m;
      return Q(`त्रिज्या ${k * a} सेमी और ऊँचाई ${m * h} सेमी वाले ठोस बेलन को पिघलाकर त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी वाले छोटे बेलन बनाए गए। छोटे बेलन कितने बनेंगे?`,
        `A solid cylinder of radius ${k * a} cm and height ${m * h} cm is melted and recast into small cylinders of radius ${a} cm and height ${h} cm. How many small cylinders are formed?`, v,
        `गिनती = ${k}² × ${m} = ${v}।`,
        `Number = ${k}² x ${m} = ${v}.`); },
    // 13. Trijya k guna -> aayatan guna
    (r, d) => { const a = pick(r, [7, 14]), k = pick(r, [2, 3]), v = k * k;
      return Q(`एक बेलन की त्रिज्या ${a} सेमी से बढ़ाकर ${k} गुनी कर दी गई, ऊँचाई वही रही। आयतन कितने गुना हो जाएगा?`,
        `The radius of a cylinder is increased from ${a} cm to ${k} times as much, the height staying the same. How many times does the volume become?`,
        `${v} गुना`,
        `आयतन त्रिज्या के वर्ग के अनुपात में बढ़ता है, इसलिए ${k}² = ${v} गुना।`,
        `Volume grows as the square of the radius, so ${v} times.`); },
    // 14. Unchai k guna -> vakra prishth guna
    (r, d) => { const h = ri(r, 6, 12), k = pick(r, [2, 3, 4]);
      return Q(`किसी बेलन की ऊँचाई ${h} सेमी से बढ़ाकर ${k} गुनी कर दी गई, त्रिज्या वही रही। वक्र पृष्ठ क्षेत्रफल कितने गुना हो जाएगा?`,
        `The height of a cylinder is increased from ${h} cm to ${k} times as much, the radius staying the same. How many times does the curved surface area become?`,
        `${k} गुना`,
        `वक्र पृष्ठ ऊँचाई के सीधे अनुपात में बढ़ता है, इसलिए ${k} गुना।`,
        `Curved surface area grows in direct proportion to height, so ${k} times.`); },
    // 15. Trijya duguni, unchai aadhi -> aayatan guna
    (r, d) => { const a = pick(r, [7, 14]), h = pick(r, [10, 14, 20]);
      return Q(`त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी वाले बेलन की त्रिज्या दोगुनी और ऊँचाई आधी कर दी गई। नया आयतन पुराने आयतन का कितने गुना होगा?`,
        `A cylinder has radius ${a} cm and height ${h} cm. Its radius is doubled and its height is halved. How many times the old volume is the new volume?`,
        `2 गुना`,
        `आयतन में 4 × (1 ÷ 2) = 2 का गुणा होगा।`,
        `Volume is multiplied by 2² x (1/2) = 2.`); },
    // 16. Vyaas diya -> aayatan
    (r, d) => { const a = rad(r, d), h = ht(r, d), v = fmt(PI * a * a * h);
      return Q(`बेलन आकार के डिब्बे के आधार का व्यास ${2 * a} सेमी और ऊँचाई ${h} सेमी है। डिब्बे का आयतन कितना है? (π = 22/7)`,
        `A tin in the shape of a cylinder has base diameter ${2 * a} cm and height ${h} cm. What is the volume of the tin? (π = 22/7)`, v,
        `त्रिज्या = ${2 * a} ÷ 2 = ${a} सेमी, आयतन = (22/7) × ${a} × ${a} × ${h} = ${v} सेमी³।`,
        `Radius = ${a} cm, volume = ${v} cm³.`); },
    // 17. Aadhar ki paridhi -> vakra prishth
    (r, d) => { const a = rad(r, d), h = ht(r, d), c = fmt(2 * PI * a), v = fmt(2 * PI * a * h);
      return Q(`एक बेलन के आधार की परिधि ${c} सेमी और ऊँचाई ${h} सेमी है। बेलन का वक्र पृष्ठ क्षेत्रफल कितना है?`,
        `The circumference of the base of a cylinder is ${c} cm and its height is ${h} cm. What is the curved surface area of the cylinder?`, v,
        `वक्र पृष्ठ = आधार की परिधि × ऊँचाई = ${c} × ${h} = ${v} वर्ग सेमी।`,
        `Curved surface area = circumference x height = ${c} x ${h} = ${v} cm².`); },
    // 18. Aadhar ki paridhi -> trijya
    (r, d) => { const a = pick(r, [7, 14, 21, 28]), c = fmt(2 * PI * a);
      return Q(`बेलन आकार के बर्तन के आधार की परिधि ${c} सेमी है। बर्तन की त्रिज्या कितनी है? (π = 22/7)`,
        `The circumference of the base of a vessel in the shape of a cylinder is ${c} cm. What is the radius of the vessel? (π = 22/7)`, a,
        `2 × (22/7) × त्रिज्या = ${c} ⇒ त्रिज्या = ${a} सेमी।`,
        `2 x (22/7) x radius = ${c}, so radius = ${a} cm.`); },
    // 19. Aadhar kshetrafal -> aayatan
    (r, d) => { const a = rad(r, d), h = ht(r, d), base = fmt(PI * a * a), v = fmt(PI * a * a * h);
      return Q(`एक बेलन के आधार का क्षेत्रफल ${base} वर्ग सेमी और ऊँचाई ${h} सेमी है। बेलन का आयतन कितना होगा?`,
        `The base of a cylinder has area ${base} cm² and its height is ${h} cm. What will be the volume of the cylinder?`, v,
        `आयतन = आधार का क्षेत्रफल × ऊँचाई = ${base} × ${h} = ${v} सेमी³।`,
        `Volume = base area x height = ${base} x ${h} = ${v} cm³.`); },
    // 20. Aadhar kshetrafal aur aayatan -> unchai
    (r, d) => { const a = rad(r, d), h = ht(r, d), base = fmt(PI * a * a), vol = fmt(PI * a * a * h);
      return Q(`बेलन आकार की टंकी के आधार का क्षेत्रफल ${base} वर्ग सेमी और आयतन ${vol} सेमी³ है। टंकी की ऊँचाई कितनी है?`,
        `A tank in the shape of a cylinder has base area ${base} cm² and volume ${vol} cm³. What is the height of the tank?`, h,
        `ऊँचाई = ${vol} ÷ ${base} = ${h} सेमी।`,
        `Height = ${vol} / ${base} = ${h} cm.`); },
    // 21. Sadak wala roller: chakkar se kshetrafal
    (r, d) => { const [a, h, n] = pick(r, [[70, 50, 5], [70, 100, 5], [35, 100, 10], [70, 50, 10]] as [number, number, number][]);
      const v = fmt(2 * PI * a * h * n / 10000);
      return Q(`बेलन आकार के रोड रोलर की त्रिज्या ${a} सेमी और लंबाई ${h} सेमी है। रोलर ने ${n} चक्कर लगाए। कितना क्षेत्रफल दबा? (π = 22/7, 10000 वर्ग सेमी = 1 वर्ग मीटर)`,
        `A road roller in the shape of a cylinder has radius ${a} cm and length ${h} cm. The roller made ${n} revolutions. How much area did it cover? (π = 22/7, 10000 cm² = 1 m²)`,
        `${v} वर्ग मीटर`,
        `एक चक्कर में क्षेत्रफल = 2 × (22/7) × ${a} × ${h} वर्ग सेमी, ${n} चक्कर में = ${v} वर्ग मीटर।`,
        `Area in ${n} revolutions = ${v} m².`); },
    // 22. Tanki bharne ka samay
    (r, d) => { const [a, h, rate] = pick(r, [[35, 40, 11], [70, 50, 77], [35, 20, 7], [70, 100, 154]] as [number, number, number][]);
      const litres = PI * a * a * h / 1000, v = fmt(litres / rate);
      return Q(`बेलन आकार की खाली टंकी की त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी है। नल से हर मिनट ${rate} लीटर पानी आता है। टंकी भरने में कितने मिनट लगेंगे? (π = 22/7, 1000 सेमी³ = 1 लीटर)`,
        `An empty tank in the shape of a cylinder has radius ${a} cm and height ${h} cm. A tap fills ${rate} litres per minute. How many minutes will it take to fill the tank? (π = 22/7, 1000 cm³ = 1 litre)`, v,
        `टंकी = ${fmt(litres)} लीटर, समय = ${fmt(litres)} ÷ ${rate} = ${v} मिनट।`,
        `Tank = ${fmt(litres)} litres, time = ${v} minutes.`); },
    // 23. Band dibbe ki chaadar ka kharch
    (r, d) => { const a = pick(r, [7, 14]), h = ri(r, 8, 14 + 2 * d), rate = pick(r, [2, 3, 5]);
      const tsa = 2 * PI * a * (a + h), v = fmt(tsa * rate);
      return Q(`त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी वाला बंद बेलन आकार का डिब्बा चादर से बनाया गया। चादर ${rate} रुपये प्रति वर्ग सेमी है। चादर का खर्च कितना होगा? (π = 22/7)`,
        `A closed tin in the shape of a cylinder, of radius ${a} cm and height ${h} cm, is made of sheet. Sheet costs Rs ${rate} per cm². What is the cost of the sheet? (π = 22/7)`, v,
        `कुल पृष्ठ = ${fmt(tsa)} वर्ग सेमी, खर्च = ${fmt(tsa)} × ${rate} = ${v} रुपये।`,
        `Total surface = ${fmt(tsa)} cm², cost = Rs ${v}.`); },
    // 24. Lambai ke anudish kata belan: prishth me vriddhi
    (r, d) => { const a = pick(r, [7, 14]), h = ri(r, 10, 18 + 2 * d), v = 4 * a * h;
      return Q(`त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी वाले ठोस बेलन को ऊँचाई के अनुदिश दो बराबर भागों में काटा गया। कुल पृष्ठ क्षेत्रफल में कितनी वृद्धि हुई?`,
        `A solid cylinder of radius ${a} cm and height ${h} cm is cut into two equal parts along its height. By how much does the total surface area increase?`, v,
        `नए कटे फलक दो आयत हैं, हर एक ${2 * a} सेमी × ${h} सेमी, वृद्धि = 2 × ${2 * a} × ${h} = ${v} वर्ग सेमी।`,
        `The two new cut faces are rectangles ${2 * a} cm x ${h} cm, increase = ${v} cm².`); },
    // 25. Unchai = vyaas wala belan
    (r, d) => { const a = rad(r, d), v = fmt(PI * a * a * 2 * a);
      return Q(`एक बेलन की ऊँचाई उसके आधार के व्यास के बराबर है। त्रिज्या ${a} सेमी हो तो बेलन का आयतन कितना होगा? (π = 22/7)`,
        `The height of a cylinder is equal to the diameter of its base. If the radius is ${a} cm, what will be the volume of the cylinder? (π = 22/7)`, v,
        `ऊँचाई = 2 × ${a} = ${2 * a} सेमी, आयतन = (22/7) × ${a} × ${a} × ${2 * a} = ${v} सेमी³।`,
        `Height = ${2 * a} cm, volume = ${v} cm³.`); },
    // 26. Trijya : unchai anupaat aur aayatan -> unchai
    (r, d) => { const [x, y] = pick(r, [[1, 2], [1, 1], [2, 3]] as [number, number][]);
      const k = pick(r, [7, 14]), a = x * k, h = y * k, vol = fmt(PI * a * a * h);
      return Q(`एक बेलन की त्रिज्या और ऊँचाई का अनुपात ${x} : ${y} है। बेलन का आयतन ${vol} सेमी³ है। बेलन की ऊँचाई कितनी है? (π = 22/7)`,
        `The radius and height of a cylinder are in the ratio ${x} : ${y}. The volume of the cylinder is ${vol} cm³. What is the height of the cylinder? (π = 22/7)`, h,
        `त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी लेने पर आयतन ${vol} सेमी³ आता है, ऊँचाई = ${h} सेमी।`,
        `Radius ${a} cm and height ${h} cm give this volume, height = ${h} cm.`); },
    // 27. Trijya pratishat -> aayatan pratishat
    (r, d) => { const p = pick(r, [10, 20, 50]), v = fmt(((1 + p / 100) ** 2 - 1) * 100);
      return Q(`एक बेलन की त्रिज्या ${p}% बढ़ा दी गई, ऊँचाई वही रही। आयतन में कितने प्रतिशत की वृद्धि होगी?`,
        `The radius of a cylinder is increased by ${p}%, the height staying the same. By what percent does its volume increase?`,
        `${v}%`,
        `नया आयतन पुराने का (${100 + p} ÷ 100)² गुना होगा, वृद्धि = ${v}%।`,
        `New volume is (${100 + p}/100)² times the old, increase = ${v}%.`); },
    // 28. Vajan (ghanatv se)
    (r, d) => { const a = pick(r, [7, 14]), h = ri(r, 5, 10 + 2 * d), dens = pick(r, [2, 3]);
      const vol = PI * a * a * h, v = fmt(vol * dens);
      return Q(`ठोस बेलन की त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी है। धातु के हर सेमी³ का वजन ${dens} ग्राम है। बेलन का वजन कितने ग्राम होगा? (π = 22/7)`,
        `A solid cylinder has radius ${a} cm and height ${h} cm. Every cm³ of the metal weighs ${dens} grams. What is the weight of the cylinder in grams? (π = 22/7)`, v,
        `आयतन = ${fmt(vol)} सेमी³, वजन = ${fmt(vol)} × ${dens} = ${v} ग्राम।`,
        `Volume = ${fmt(vol)} cm³, weight = ${v} grams.`); },
    // 29. Kagaz lapetna (overlap sahit)
    (r, d) => { const a = pick(r, [7, 14]), h = pick(r, [10, 15, 20]), p = pick(r, [10, 20]);
      const csa = 2 * PI * a * h, v = fmt(csa * (1 + p / 100));
      return Q(`त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी वाले बेलन के चारों ओर कागज़ लपेटा गया। चढ़ाव के लिए ${p}% कागज़ ज़्यादा लगा। कुल कितना कागज़ लगा? (π = 22/7)`,
        `Paper is wrapped around a cylinder of radius ${a} cm and height ${h} cm. ${p}% extra paper is used for overlap. How much paper is used in all? (π = 22/7)`, v,
        `वक्र पृष्ठ = ${fmt(csa)} वर्ग सेमी, कागज़ = ${fmt(csa)} × ${100 + p} ÷ 100 = ${v} वर्ग सेमी।`,
        `Curved surface = ${fmt(csa)} cm², paper = ${v} cm².`); },
    // 30. Ulta: kul prishth se unchai
    (r, d) => { const a = rad(r, d), h = ht(r, d), tsa = fmt(2 * PI * a * (a + h));
      return Q(`बंद बेलन का कुल पृष्ठ क्षेत्रफल ${tsa} वर्ग सेमी और त्रिज्या ${a} सेमी है। बेलन की ऊँचाई कितनी है? (π = 22/7)`,
        `A closed cylinder has total surface area ${tsa} cm² and radius ${a} cm. What is the height of the cylinder? (π = 22/7)`, h,
        `2 × (22/7) × ${a} × (${a} + ऊँचाई) = ${tsa} ⇒ ऊँचाई = ${h} सेमी।`,
        `2 x (22/7) x ${a} x (${a} + height) = ${tsa}, so height = ${h} cm.`); },
  ];
}

// ---------------- Shanku (cone) — 30 template ----------------
function coneTemplates(topicId: string, cls: number): TestTemplate[] {
  const Q = makeQ(topicId);
  const rad = (r: R, d: Difficulty) => pick(r, d >= 4 ? [7, 14, 21] : [7, 14]);
  // (trijya, unchai, tiryak unchai) ke saaf triple
  const triple = (r: R) => pick(r, [[7, 24, 25], [21, 20, 29], [14, 48, 50]] as [number, number, number][]);
  return [
    // 1. Aayatan
    (r, d) => { const a = rad(r, d), h = pick(r, [6, 9, 12, 15, 18, 21, 24]), v = fmt(PI * a * a * h / 3);
      return Q(`त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी वाले शंकु का आयतन कितना है? (π = 22/7)`,
        `What is the volume of a cone of radius ${a} cm and height ${h} cm? (π = 22/7)`, v,
        `आयतन = (1/3) × (22/7) × ${a} × ${a} × ${h} = ${v} सेमी³।`,
        `Volume = (1/3) x (22/7) x ${a} x ${a} x ${h} = ${v} cm³.`); },
    // 2. Vakra prishth kshetrafal
    (r, d) => { const [a, , l] = triple(r), v = fmt(PI * a * l);
      return Q(`एक शंकु की त्रिज्या ${a} सेमी और तिर्यक ऊँचाई ${l} सेमी है। शंकु का वक्र पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `A cone has radius ${a} cm and slant height ${l} cm. What is its curved surface area? (π = 22/7)`, v,
        `वक्र पृष्ठ = (22/7) × ${a} × ${l} = ${v} वर्ग सेमी।`,
        `Curved surface area = (22/7) x ${a} x ${l} = ${v} cm².`); },
    // 3. Kul prishth kshetrafal
    (r, d) => { const [a, , l] = triple(r), v = fmt(PI * a * (a + l));
      return Q(`त्रिज्या ${a} सेमी और तिर्यक ऊँचाई ${l} सेमी वाले शंकु का कुल पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `What is the total surface area of a cone of radius ${a} cm and slant height ${l} cm? (π = 22/7)`, v,
        `कुल पृष्ठ = (22/7) × ${a} × (${a} + ${l}) = ${v} वर्ग सेमी।`,
        `Total surface area = (22/7) x ${a} x (${a} + ${l}) = ${v} cm².`); },
    // 4. Tiryak unchai (trijya-unchai se)
    (r, d) => { const [a, h, l] = triple(r);
      return Q(`एक शंकु की त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी है। शंकु की तिर्यक ऊँचाई कितनी है?`,
        `A cone has radius ${a} cm and height ${h} cm. What is the slant height of the cone?`, l,
        `तिर्यक ऊँचाई = √(${a * a} + ${h * h}) = √${l * l} = ${l} सेमी।`,
        `Slant height = √(${a * a} + ${h * h}) = ${l} cm.`); },
    // 5. Unchai (trijya-tiryak se)
    (r, d) => { const [a, h, l] = triple(r);
      return Q(`किसी शंकु की त्रिज्या ${a} सेमी और तिर्यक ऊँचाई ${l} सेमी है। शंकु की ऊँचाई कितनी होगी?`,
        `A cone has radius ${a} cm and slant height ${l} cm. What is the height of the cone?`, h,
        `ऊँचाई = √(${l * l} - ${a * a}) = √${h * h} = ${h} सेमी।`,
        `Height = √(${l * l} - ${a * a}) = ${h} cm.`); },
    // 6. Trijya (unchai-tiryak se)
    (r, d) => { const [a, h, l] = triple(r);
      return Q(`शंकु आकार के तंबू की ऊँचाई ${h} सेमी और तिर्यक ऊँचाई ${l} सेमी है। तंबू के आधार की त्रिज्या कितनी है?`,
        `A tent in the shape of a cone has height ${h} cm and slant height ${l} cm. What is the radius of the base of the tent?`, a,
        `त्रिज्या = √(${l * l} - ${h * h}) = √${a * a} = ${a} सेमी।`,
        `Radius = √(${l * l} - ${h * h}) = ${a} cm.`); },
    // 7. Ulta: aayatan se unchai
    (r, d) => { const a = rad(r, d), h = pick(r, [6, 9, 12, 15, 18, 24]), vol = fmt(PI * a * a * h / 3);
      return Q(`एक शंकु का आयतन ${vol} सेमी³ और त्रिज्या ${a} सेमी है। शंकु की ऊँचाई कितनी है? (π = 22/7)`,
        `The volume of a cone is ${vol} cm³ and its radius is ${a} cm. What is the height of the cone? (π = 22/7)`, h,
        `ऊँचाई = 3 × ${vol} ÷ ((22/7) × ${a} × ${a}) = ${h} सेमी।`,
        `Height = 3 x ${vol} / ((22/7) x ${a} x ${a}) = ${h} cm.`); },
    // 8. Ulta: aayatan se trijya
    (r, d) => { const a = rad(r, d), h = pick(r, [6, 9, 12, 15, 18]), vol = fmt(PI * a * a * h / 3);
      return Q(`शंकु आकार के बर्तन का आयतन ${vol} सेमी³ और ऊँचाई ${h} सेमी है। बर्तन की त्रिज्या कितनी है? (π = 22/7)`,
        `A vessel in the shape of a cone has volume ${vol} cm³ and height ${h} cm. What is the radius of the vessel? (π = 22/7)`, a,
        `त्रिज्या² = 3 × ${vol} ÷ ((22/7) × ${h}) = ${a * a} ⇒ त्रिज्या = ${a} सेमी।`,
        `Radius squared = ${a * a}, so radius = ${a} cm.`); },
    // 9. Ulta: vakra prishth se tiryak unchai
    (r, d) => { const [a, , l] = triple(r), csa = fmt(PI * a * l);
      return Q(`किसी शंकु का वक्र पृष्ठ क्षेत्रफल ${csa} वर्ग सेमी और त्रिज्या ${a} सेमी है। शंकु की तिर्यक ऊँचाई कितनी होगी? (π = 22/7)`,
        `The curved surface area of a cone is ${csa} cm² and its radius is ${a} cm. What is the slant height of the cone? (π = 22/7)`, l,
        `तिर्यक ऊँचाई = ${csa} ÷ ((22/7) × ${a}) = ${l} सेमी।`,
        `Slant height = ${csa} / ((22/7) x ${a}) = ${l} cm.`); },
    // 10. Tambu ke canvas ka kharch
    (r, d) => { const [a, , l] = pick(r, [[7, 24, 25], [21, 20, 29]] as [number, number, number][]);
      const rate = pick(r, [2, 3, 5]), csa = PI * a * l, v = fmt(csa * rate);
      return Q(`शंकु आकार के तंबू के आधार की त्रिज्या ${a} मीटर और तिर्यक ऊँचाई ${l} मीटर है। कैनवास ${rate} रुपये प्रति वर्ग मीटर है। तंबू के कैनवास का खर्च कितना होगा? (π = 22/7)`,
        `A tent in the shape of a cone has base radius ${a} m and slant height ${l} m. Canvas costs Rs ${rate} per m². What is the cost of canvas for the tent? (π = 22/7)`, v,
        `कैनवास = (22/7) × ${a} × ${l} = ${fmt(csa)} वर्ग मीटर, खर्च = ${fmt(csa)} × ${rate} = ${v} रुपये।`,
        `Canvas = ${fmt(csa)} m², cost = Rs ${v}.`); },
    // 11. Dhakkan ki chaadar ka kharch (kul prishth)
    (r, d) => { const [a, , l] = triple(r), rate = pick(r, [2, 4, 5]);
      const tsa = PI * a * (a + l), v = fmt(tsa * rate);
      return Q(`त्रिज्या ${a} सेमी और तिर्यक ऊँचाई ${l} सेमी वाला शंकु आकार का ढक्कन चादर से बनाया गया, नीचे का हिस्सा भी बंद है। चादर ${rate} रुपये प्रति वर्ग सेमी है। चादर का खर्च कितना होगा? (π = 22/7)`,
        `A lid in the shape of a cone, of radius ${a} cm and slant height ${l} cm, is made of sheet, with the bottom also closed. Sheet costs Rs ${rate} per cm². What is the cost of the sheet? (π = 22/7)`, v,
        `कुल पृष्ठ = ${fmt(tsa)} वर्ग सेमी, खर्च = ${fmt(tsa)} × ${rate} = ${v} रुपये।`,
        `Total surface = ${fmt(tsa)} cm², cost = Rs ${v}.`); },
    // 12. Anaaj ke dher ka aayatan
    (r, d) => { const a = pick(r, [7, 14]), h = pick(r, [3, 6, 9, 12]), v = fmt(PI * a * a * h / 3);
      return Q(`शंकु आकार के अनाज के ढेर के आधार की त्रिज्या ${a} मीटर और ऊँचाई ${h} मीटर है। ढेर का आयतन कितना है? (π = 22/7)`,
        `A heap of grain in the shape of a cone has base radius ${a} m and height ${h} m. What is the volume of the heap? (π = 22/7)`, v,
        `आयतन = (1/3) × (22/7) × ${a} × ${a} × ${h} = ${v} मीटर³।`,
        `Volume = (1/3) x (22/7) x ${a} x ${a} x ${h} = ${v} m³.`); },
    // 13. Bartan ki dhaaran (milliliter)
    (r, d) => { const a = pick(r, [7, 14]), h = pick(r, [6, 12, 18]), v = fmt(PI * a * a * h / 3);
      return Q(`शंकु आकार के बर्तन की त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी है। बर्तन में कितने मिलीलीटर पानी आएगा? (π = 22/7, 1 सेमी³ = 1 मिलीलीटर)`,
        `A vessel in the shape of a cone has radius ${a} cm and height ${h} cm. How many millilitres of water will it hold? (π = 22/7, 1 cm³ = 1 millilitre)`, v,
        `आयतन = (1/3) × (22/7) × ${a} × ${a} × ${h} = ${v} सेमी³ = ${v} मिलीलीटर।`,
        `Volume = ${v} cm³ = ${v} millilitres.`); },
    // 14. Pighla kar chhote shanku ki ginti
    (r, d) => { const a = pick(r, [7, 14]), k = pick(r, [2, 3]), h = pick(r, [6, 9, 12]), m = pick(r, [2, 3]);
      const v = k * k * m;
      return Q(`त्रिज्या ${k * a} सेमी और ऊँचाई ${m * h} सेमी वाले ठोस शंकु को पिघलाकर त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी वाले छोटे शंकु बनाए गए। छोटे शंकु कितने बनेंगे?`,
        `A solid cone of radius ${k * a} cm and height ${m * h} cm is melted and recast into small cones of radius ${a} cm and height ${h} cm. How many small cones are formed?`, v,
        `गिनती = ${k}² × ${m} = ${v}।`,
        `Number = ${k}² x ${m} = ${v}.`); },
    // 15. Trijya k guna -> aayatan guna
    (r, d) => { const a = pick(r, [7, 14]), k = pick(r, [2, 3]), v = k * k;
      return Q(`एक शंकु की त्रिज्या ${a} सेमी से बढ़ाकर ${k} गुनी कर दी गई, ऊँचाई वही रही। आयतन कितने गुना हो जाएगा?`,
        `The radius of a cone is increased from ${a} cm to ${k} times as much, the height staying the same. How many times does the volume become?`,
        `${v} गुना`,
        `आयतन त्रिज्या के वर्ग के अनुपात में बढ़ता है, इसलिए ${k}² = ${v} गुना।`,
        `Volume grows as the square of the radius, so ${v} times.`); },
    // 16. Unchai k guna -> aayatan guna
    (r, d) => { const h = pick(r, [6, 9, 12]), k = pick(r, [2, 3, 4]);
      return Q(`किसी शंकु की ऊँचाई ${h} सेमी से बढ़ाकर ${k} गुनी कर दी गई, त्रिज्या वही रही। आयतन कितने गुना हो जाएगा?`,
        `The height of a cone is increased from ${h} cm to ${k} times as much, the radius staying the same. How many times does the volume become?`,
        `${k} गुना`,
        `आयतन ऊँचाई के सीधे अनुपात में बढ़ता है, इसलिए ${k} गुना।`,
        `Volume grows in direct proportion to height, so ${k} times.`); },
    // 17. Trijya aadhi, unchai duguni -> aayatan guna
    (r, d) => { const a = pick(r, [14, 28]), h = pick(r, [6, 12]);
      return Q(`त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी वाले शंकु की त्रिज्या आधी और ऊँचाई दोगुनी कर दी गई। नया आयतन पुराने आयतन का कितना भाग होगा?`,
        `A cone has radius ${a} cm and height ${h} cm. Its radius is halved and its height is doubled. What part of the old volume is the new volume?`,
        `आधा भाग`,
        `आयतन में (1 ÷ 4) × 2 = 1 ÷ 2 का गुणा होगा, नया आयतन आधा होगा।`,
        `Volume is multiplied by (1/2)² x 2 = 1/2, so the new volume is half.`); },
    // 18. Vyaas diya -> vakra prishth
    (r, d) => { const [a, , l] = triple(r), v = fmt(PI * a * l);
      return Q(`शंकु आकार की टोपी के आधार का व्यास ${2 * a} सेमी और तिर्यक ऊँचाई ${l} सेमी है। टोपी बनाने में कितना कपड़ा लगेगा? (π = 22/7)`,
        `A cap in the shape of a cone has base diameter ${2 * a} cm and slant height ${l} cm. How much cloth is needed to make the cap? (π = 22/7)`, v,
        `त्रिज्या = ${a} सेमी, कपड़ा = (22/7) × ${a} × ${l} = ${v} वर्ग सेमी।`,
        `Radius = ${a} cm, cloth = ${v} cm².`); },
    // 19. Aadhar ki paridhi -> vakra prishth
    (r, d) => { const [a, , l] = triple(r), c = fmt(2 * PI * a), v = fmt(PI * a * l);
      return Q(`एक शंकु के आधार की परिधि ${c} सेमी और तिर्यक ऊँचाई ${l} सेमी है। शंकु का वक्र पृष्ठ क्षेत्रफल कितना है?`,
        `The circumference of the base of a cone is ${c} cm and its slant height is ${l} cm. What is the curved surface area of the cone?`, v,
        `वक्र पृष्ठ = (${c} ÷ 2) × ${l} = ${v} वर्ग सेमी।`,
        `Curved surface area = (${c} / 2) x ${l} = ${v} cm².`); },
    // 20. Aadhar kshetrafal -> aayatan
    (r, d) => { const a = rad(r, d), h = pick(r, [6, 9, 12, 15]), base = fmt(PI * a * a), v = fmt(PI * a * a * h / 3);
      return Q(`एक शंकु के आधार का क्षेत्रफल ${base} वर्ग सेमी और ऊँचाई ${h} सेमी है। शंकु का आयतन कितना होगा?`,
        `The base of a cone has area ${base} cm² and its height is ${h} cm. What will be the volume of the cone?`, v,
        `आयतन = (1/3) × ${base} × ${h} = ${v} सेमी³।`,
        `Volume = (1/3) x ${base} x ${h} = ${v} cm³.`); },
    // 21. Upar ka chhota shanku kata -> bacha aayatan
    (r, d) => { const k = pick(r, [1, 2]), a = 14 * k, h = 12 * k;
      const big = PI * a * a * h / 3, small = PI * (a / 2) ** 2 * (h / 2) / 3, v = fmt(big - small);
      return Q(`त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी वाले ठोस शंकु के ऊपर का छोटा शंकु, जिसकी त्रिज्या ${a / 2} सेमी और ऊँचाई ${h / 2} सेमी है, काटकर हटा दिया गया। बचे हुए हिस्से का आयतन कितना है? (π = 22/7)`,
        `From a solid cone of radius ${a} cm and height ${h} cm, the small top cone of radius ${a / 2} cm and height ${h / 2} cm is cut off and removed. What is the volume of the remaining part? (π = 22/7)`, v,
        `बचा आयतन = ${fmt(big)} - ${fmt(small)} = ${v} सेमी³।`,
        `Remaining volume = ${fmt(big)} - ${fmt(small)} = ${v} cm³.`); },
    // 22. Vajan (ghanatv se)
    (r, d) => { const a = pick(r, [7, 14]), h = pick(r, [6, 12, 18]), dens = pick(r, [2, 3]);
      const vol = PI * a * a * h / 3, v = fmt(vol * dens);
      return Q(`ठोस शंकु की त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी है। धातु के हर सेमी³ का वजन ${dens} ग्राम है। शंकु का वजन कितने ग्राम होगा? (π = 22/7)`,
        `A solid cone has radius ${a} cm and height ${h} cm. Every cm³ of the metal weighs ${dens} grams. What is the weight of the cone in grams? (π = 22/7)`, v,
        `आयतन = ${fmt(vol)} सेमी³, वजन = ${fmt(vol)} × ${dens} = ${v} ग्राम।`,
        `Volume = ${fmt(vol)} cm³, weight = ${v} grams.`); },
    // 23. Trijya pratishat -> aayatan pratishat
    (r, d) => { const p = pick(r, [10, 20, 50]), v = fmt(((1 + p / 100) ** 2 - 1) * 100);
      return Q(`एक शंकु की त्रिज्या ${p}% बढ़ा दी गई, ऊँचाई वही रही। आयतन में कितने प्रतिशत की वृद्धि होगी?`,
        `The radius of a cone is increased by ${p}%, the height staying the same. By what percent does its volume increase?`,
        `${v}%`,
        `नया आयतन पुराने का (${100 + p} ÷ 100)² गुना होगा, वृद्धि = ${v}%।`,
        `New volume is (${100 + p}/100)² times the old, increase = ${v}%.`); },
    // 24. Trijya : unchai anupaat aur aayatan -> trijya
    (r, d) => { const [x, y] = pick(r, [[7, 12], [7, 6], [14, 12]] as [number, number][]);
      const k = pick(r, [1, 2]), a = x * k, h = y * k, vol = fmt(PI * a * a * h / 3);
      return Q(`एक शंकु की त्रिज्या और ऊँचाई का अनुपात ${x} : ${y} है। शंकु का आयतन ${vol} सेमी³ है। शंकु की त्रिज्या कितनी है? (π = 22/7)`,
        `The radius and height of a cone are in the ratio ${x} : ${y}. The volume of the cone is ${vol} cm³. What is the radius of the cone? (π = 22/7)`, a,
        `त्रिज्या ${a} सेमी और ऊँचाई ${h} सेमी लेने पर आयतन ${vol} सेमी³ आता है, त्रिज्या = ${a} सेमी।`,
        `Radius ${a} cm and height ${h} cm give this volume, radius = ${a} cm.`); },
    // 25. Unchai = trijya wala shanku
    (r, d) => { const a = cls <= 5 ? 21 : pick(r, [7, 14, 21]), v = fmt(PI * a * a * a / 3);
      return Q(`एक शंकु की ऊँचाई उसकी त्रिज्या के बराबर है। त्रिज्या ${a} सेमी हो तो शंकु का आयतन कितना होगा? (π = 22/7)`,
        `The height of a cone is equal to its radius. If the radius is ${a} cm, what will be the volume of the cone? (π = 22/7)`, v,
        `ऊँचाई = ${a} सेमी, आयतन = (1/3) × (22/7) × ${a} × ${a} × ${a} = ${v} सेमी³।`,
        `Height = ${a} cm, volume = ${v} cm³.`); },
    // 26. Tiryak unchai = vyaas -> kul prishth
    (r, d) => { const a = pick(r, [7, 14, 21]), l = 2 * a, v = fmt(PI * a * (a + l));
      return Q(`एक शंकु की तिर्यक ऊँचाई आधार के व्यास के बराबर है। त्रिज्या ${a} सेमी हो तो शंकु का कुल पृष्ठ क्षेत्रफल कितना होगा? (π = 22/7)`,
        `The slant height of a cone is equal to the diameter of its base. If the radius is ${a} cm, what will be the total surface area of the cone? (π = 22/7)`, v,
        `तिर्यक ऊँचाई = 2 × ${a} = ${l} सेमी, कुल पृष्ठ = (22/7) × ${a} × (${a} + ${l}) = ${v} वर्ग सेमी।`,
        `Slant height = ${l} cm, total surface area = ${v} cm².`); },
    // 27. Rangai ka kharch (vakra prishth)
    (r, d) => { const [a, , l] = triple(r), rate = pick(r, [2, 3, 5]);
      const csa = PI * a * l, v = fmt(csa * rate);
      return Q(`त्रिज्या ${a} सेमी और तिर्यक ऊँचाई ${l} सेमी वाले ठोस शंकु की वक्र सतह पर रंग किया गया। रंगाई ${rate} रुपये प्रति वर्ग सेमी है। रंगाई का खर्च कितना होगा? (π = 22/7)`,
        `The curved surface of a solid cone of radius ${a} cm and slant height ${l} cm is painted. Painting costs Rs ${rate} per cm². What is the cost of painting? (π = 22/7)`, v,
        `वक्र पृष्ठ = ${fmt(csa)} वर्ग सेमी, खर्च = ${fmt(csa)} × ${rate} = ${v} रुपये।`,
        `Curved surface = ${fmt(csa)} cm², cost = Rs ${v}.`); },
    // 28. Kai topiyon ka kapda
    (r, d) => { const [a, , l] = pick(r, [[7, 24, 25], [21, 20, 29]] as [number, number, number][]);
      const n = pick(r, [5, 10, 20]), v = fmt(PI * a * l * n);
      return Q(`शंकु आकार की एक टोपी की त्रिज्या ${a} सेमी और तिर्यक ऊँचाई ${l} सेमी है। ऐसी ${n} टोपियाँ बनाने में कुल कितना कपड़ा लगेगा? (π = 22/7)`,
        `A cap in the shape of a cone has radius ${a} cm and slant height ${l} cm. How much cloth in all is needed to make ${n} such caps? (π = 22/7)`, v,
        `एक टोपी का कपड़ा = ${fmt(PI * a * l)} वर्ग सेमी, ${n} टोपियों का = ${n} × ${fmt(PI * a * l)} = ${v} वर्ग सेमी।`,
        `Cloth for one cap = ${fmt(PI * a * l)} cm², for ${n} caps = ${v} cm².`); },
    // 29. Aayatan aur trijya -> tiryak unchai (do charan)
    (r, d) => { const [a, h, l] = triple(r), vol = fmt(PI * a * a * h / 3);
      return Q(`एक शंकु का आयतन ${vol} सेमी³ और त्रिज्या ${a} सेमी है। शंकु की तिर्यक ऊँचाई कितनी है? (π = 22/7)`,
        `The volume of a cone is ${vol} cm³ and its radius is ${a} cm. What is the slant height of the cone? (π = 22/7)`, l,
        `ऊँचाई = ${h} सेमी, तिर्यक ऊँचाई = √(${a * a} + ${h * h}) = √${l * l} = ${l} सेमी।`,
        `Height = ${h} cm, slant height = √(${a * a} + ${h * h}) = ${l} cm.`); },
    // 30. Aadhar kshetrafal -> trijya
    (r, d) => { const a = pick(r, [7, 14, 21]), base = fmt(PI * a * a);
      return Q(`शंकु आकार के ढेर के आधार का क्षेत्रफल ${base} वर्ग सेमी है। ढेर के आधार की त्रिज्या कितनी है? (π = 22/7)`,
        `The base of a heap in the shape of a cone has area ${base} cm². What is the radius of the base of the heap? (π = 22/7)`, a,
        `(22/7) × त्रिज्या² = ${base} ⇒ त्रिज्या² = ${a * a} ⇒ त्रिज्या = ${a} सेमी।`,
        `(22/7) x radius² = ${base}, so radius = ${a} cm.`); },
    // 31-46. Batch B point 8: chhote chapter (shanku) Test 100 me
    // pattern dohraav kam — aur alag dhaanche, jawab code se pakka.
    // 31. Do shanku aayatan anupaat
    (r, d) => { const a = pick(r, [7, 14]), k = pick(r, [2, 3]); const v = k * k;
      return Q(`दो शंकुओं की ऊँचाई बराबर है। दूसरे शंकु की त्रिज्या पहले की ${k} गुनी है। दूसरे शंकु का आयतन पहले के आयतन का कितने गुना होगा?`,
        `Two cones have the same height. The radius of the second cone is ${k} times the radius of the first. How many times the volume of the first is the volume of the second?`, `${v} गुना`,
        `आयतन त्रिज्या के वर्ग के अनुपात में है, इसलिए ${k}² = ${v} गुना।`,
        `Volume is in proportion to the square of the radius, so ${v} times.`); },
    // 32. Vakra prishth aur kul prishth ka antar
    (r, d) => { const a = pick(r, [7, 14, 21]), v = fmt(PI * a * a);
      return Q(`त्रिज्या ${a} सेमी वाले शंकु के कुल पृष्ठ क्षेत्रफल और वक्र पृष्ठ क्षेत्रफल का अंतर कितना है? (π = 22/7)`,
        `What is the difference between the total surface area and the curved surface area of a cone of radius ${a} cm? (π = 22/7)`, v,
        `अंतर आधार का क्षेत्रफल है = (22/7) × ${a} × ${a} = ${v} वर्ग सेमी।`,
        `The difference is the base area = ${v} cm².`); },
    // 33. Aadhar paridhi se trijya
    (r, d) => { const a = pick(r, [7, 14, 21]), c = fmt(2 * PI * a);
      return Q(`शंकु के आधार की परिधि ${c} सेमी है। आधार की त्रिज्या कितनी है? (π = 22/7)`,
        `The circumference of the base of a cone is ${c} cm. What is the radius of the base? (π = 22/7)`, a,
        `2 × (22/7) × त्रिज्या = ${c} ⇒ त्रिज्या = ${a} सेमी।`,
        `2 x (22/7) x radius = ${c}, so radius = ${a} cm.`); },
    // 34. Vyaas aur unchai -> aayatan litre me
    (r, d) => { const a = 21, h = pick(r, [20, 30, 40]); const v = fmt(PI * a * a * h / 3 / 1000);
      return Q(`शंकु आकार के बर्तन का व्यास 42 सेमी और ऊँचाई ${h} सेमी है। बर्तन में कितने लीटर पानी आएगा? (π = 22/7)`,
        `A vessel in the shape of a cone has diameter 42 cm and height ${h} cm. How many litres of water will it hold? (π = 22/7)`, `${v} लीटर`,
        `त्रिज्या 21 सेमी, आयतन = (1/3) × (22/7) × 21 × 21 × ${h} सेमी³ = ${v} लीटर।`,
        `Radius 21 cm, volume = ${v} litres.`); },
    // 35. Tiryak unchai aur vakra prishth -> trijya
    (r, d) => { const [a, , l] = triple(r), csa = fmt(PI * a * l);
      return Q(`एक शंकु की तिर्यक ऊँचाई ${l} सेमी और वक्र पृष्ठ क्षेत्रफल ${csa} वर्ग सेमी है। शंकु की त्रिज्या कितनी है? (π = 22/7)`,
        `The slant height of a cone is ${l} cm and its curved surface area is ${csa} cm². What is the radius of the cone? (π = 22/7)`, a,
        `(22/7) × त्रिज्या × ${l} = ${csa} ⇒ त्रिज्या = ${a} सेमी।`,
        `(22/7) x radius x ${l} = ${csa}, so radius = ${a} cm.`); },
    // 36. Kul prishth aur trijya -> tiryak unchai
    (r, d) => { const [a, , l] = triple(r), tsa = fmt(PI * a * (a + l));
      return Q(`त्रिज्या ${a} सेमी वाले शंकु का कुल पृष्ठ क्षेत्रफल ${tsa} वर्ग सेमी है। शंकु की तिर्यक ऊँचाई कितनी है? (π = 22/7)`,
        `The total surface area of a cone of radius ${a} cm is ${tsa} cm². What is the slant height of the cone? (π = 22/7)`, l,
        `(22/7) × ${a} × (${a} + तिर्यक ऊँचाई) = ${tsa} ⇒ तिर्यक ऊँचाई = ${l} सेमी।`,
        `(22/7) x ${a} x (${a} + slant height) = ${tsa}, so slant height = ${l} cm.`); },
    // 37. Anaaj dher ka vajan (aayatan x ghanatv, do charan)
    (r, d) => { const a = 21, h = pick(r, [10, 20]); const vol = PI * a * a * h / 3;
      const density = pick(r, [2, 3]); const v = fmt(vol * density / 1000);
      return Q(`शंकु आकार के अनाज के ढेर की त्रिज्या 21 सेमी और ऊँचाई ${h} सेमी है। अनाज का घनत्व ${density} ग्राम प्रति सेमी³ है। ढेर का वजन कितने किलोग्राम है? (π = 22/7)`,
        `A heap of grain in the shape of a cone has radius 21 cm and height ${h} cm. The density of the grain is ${density} grams per cm³. What is the weight of the heap in kilograms? (π = 22/7)`, `${v} किलोग्राम`,
        `आयतन = ${fmt(vol)} सेमी³, वजन = ${fmt(vol)} × ${density} ग्राम = ${v} किलोग्राम।`,
        `Volume = ${fmt(vol)} cm³, weight = ${v} kilograms.`); },
    // 38. Tambu me kitne vyakti (aayatan per vyakti)
    (r, d) => { const a = 21, h = pick(r, [20, 40]); const vol = PI * a * a * h / 3;
      const per = pick(r, [1540, 3080]); const v = Math.round(vol / per);
      return Q(`शंकु आकार के तंबू की त्रिज्या 21 सेमी और ऊँचाई ${h} सेमी है। एक व्यक्ति को ${per} सेमी³ जगह चाहिए। तंबू में कितने व्यक्ति रह सकते हैं? (π = 22/7)`,
        `A tent in the shape of a cone has radius 21 cm and height ${h} cm. One person needs ${per} cm³ of space. How many persons can stay in the tent? (π = 22/7)`, v,
        `तंबू का आयतन = ${fmt(vol)} सेमी³, व्यक्ति = ${fmt(vol)} ÷ ${per} = ${v}।`,
        `Volume of the tent = ${fmt(vol)} cm³, persons = ${v}.`); },
    // 39. Chhota shanku kata -> bache hue ki unchai ka anupaat
    (r, d) => { const k = pick(r, [2, 3, 4]); const v = k * k * k;
      return Q(`एक ठोस शंकु को ऊँचाई के ${k}वें हिस्से पर आधार के समांतर काटकर ऊपर का छोटा शंकु अलग किया गया। छोटे शंकु का आयतन बड़े शंकु के आयतन का कितना भाग है?`,
        `A solid cone is cut parallel to its base at one-${k}th of its height and the small top cone is removed. What fraction of the volume of the big cone is the volume of the small cone?`, `1/${v}`,
        `छोटे शंकु की हर नाप ${k} गुना छोटी है, आयतन ${k}³ = ${v} गुना छोटा, अर्थात 1/${v} भाग।`,
        `Every measure of the small cone is ${k} times smaller, so its volume is 1/${v} of the big cone.`); },
    // 40. Trijya pratishat badhi -> vakra prishth pratishat
    (r, d) => { const pct = pick(r, [10, 20, 50]); const v = Math.round(((1 + pct / 100) ** 2 - 1) * 100);
      return Q(`एक शंकु की त्रिज्या और तिर्यक ऊँचाई दोनों ${pct}% बढ़ा दी गईं। वक्र पृष्ठ क्षेत्रफल कितने प्रतिशत बढ़ेगा?`,
        `The radius and slant height of a cone are both increased by ${pct}%. By what percentage will the curved surface area increase?`, `${v}%`,
        `वक्र पृष्ठ त्रिज्या × तिर्यक ऊँचाई के अनुपात में है, बढ़ोतरी ${v}% होगी।`,
        `Curved surface area is in proportion to radius x slant height, increase = ${v}%.`); },
    // 41. Aayatan aur unchai -> aadhar kshetrafal
    (r, d) => { const a = pick(r, [7, 14, 21]), h = pick(r, [12, 18, 24]);
      const vol = fmt(PI * a * a * h / 3), v = fmt(PI * a * a);
      return Q(`एक शंकु का आयतन ${vol} सेमी³ और ऊँचाई ${h} सेमी है। शंकु के आधार का क्षेत्रफल कितना है? (π = 22/7)`,
        `The volume of a cone is ${vol} cm³ and its height is ${h} cm. What is the area of the base of the cone? (π = 22/7)`, v,
        `आधार क्षेत्रफल = 3 × आयतन ÷ ऊँचाई = 3 × ${vol} ÷ ${h} = ${v} वर्ग सेमी।`,
        `Base area = 3 x volume / height = ${v} cm².`); },
    // 42. Do shanku kul prishth tulna (bada kitna zyada)
    (r, d) => { const [a, , l] = pick(r, [[7, 24, 25], [21, 20, 29]] as [number, number, number][]);
      const one = PI * a * (a + l), v = fmt(one * 2);
      return Q(`त्रिज्या ${a} सेमी और तिर्यक ऊँचाई ${l} सेमी वाले दो एक जैसे ठोस शंकुओं का कुल पृष्ठ क्षेत्रफल मिलकर कितना होगा? (π = 22/7)`,
        `What is the total surface area of two identical solid cones of radius ${a} cm and slant height ${l} cm taken together? (π = 22/7)`, v,
        `एक शंकु का कुल पृष्ठ = ${fmt(one)} वर्ग सेमी, दो का = 2 × ${fmt(one)} = ${v} वर्ग सेमी।`,
        `One cone = ${fmt(one)} cm², two cones = ${v} cm².`); },
    // 43. Funnel/keip ka kapda aadhar chhodkar
    (r, d) => { const [a, , l] = triple(r), n = pick(r, [4, 8]); const v = fmt(PI * a * l * n);
      return Q(`शंकु आकार की कीप की त्रिज्या ${a} सेमी और तिर्यक ऊँचाई ${l} सेमी है। ऐसी ${n} कीपें बनाने में कुल कितनी चादर लगेगी? (π = 22/7)`,
        `A funnel in the shape of a cone has radius ${a} cm and slant height ${l} cm. How much sheet in all is needed to make ${n} such funnels? (π = 22/7)`, v,
        `एक कीप की चादर = वक्र पृष्ठ = ${fmt(PI * a * l)} वर्ग सेमी, ${n} कीपों की = ${v} वर्ग सेमी।`,
        `Sheet for one funnel = ${fmt(PI * a * l)} cm², for ${n} funnels = ${v} cm².`); },
    // 44. Unchai aur tiryak ka antar diya -> trijya
    (r, d) => { const [a, h, l] = pick(r, [[7, 24, 25], [21, 20, 29], [14, 48, 50]] as [number, number, number][]);
      return Q(`एक शंकु की ऊँचाई ${h} सेमी और तिर्यक ऊँचाई ${l} सेमी है। शंकु के आधार का व्यास कितना है?`,
        `The height of a cone is ${h} cm and its slant height is ${l} cm. What is the diameter of the base of the cone?`, 2 * a,
        `त्रिज्या = √(${l}² − ${h}²) = ${a} सेमी, व्यास = 2 × ${a} = ${2 * a} सेमी।`,
        `Radius = ${a} cm, diameter = ${2 * a} cm.`); },
    // 45. Aayatan duguna karne ko unchai kitni
    (r, d) => { const h = pick(r, [12, 15, 18, 24]); const v = 2 * h;
      return Q(`एक शंकु की ऊँचाई ${h} सेमी है। त्रिज्या वही रखकर आयतन दुगुना करने के लिए ऊँचाई कितनी करनी होगी?`,
        `The height of a cone is ${h} cm. Keeping the radius the same, what should the height be to double the volume?`, `${v} सेमी`,
        `आयतन ऊँचाई के अनुपात में है, इसलिए ऊँचाई दुगुनी = ${v} सेमी करनी होगी।`,
        `Volume is in proportion to height, so the height must be doubled to ${v} cm.`); },
    // 46. Vakra prishth : aadhar kshetrafal anupaat
    (r, d) => { const [a, , l] = pick(r, [[7, 24, 25], [21, 20, 29]] as [number, number, number][]);
      const g = gcd(l, a);
      return Q(`त्रिज्या ${a} सेमी और तिर्यक ऊँचाई ${l} सेमी वाले शंकु के वक्र पृष्ठ क्षेत्रफल और आधार क्षेत्रफल का अनुपात कितना है?`,
        `What is the ratio of the curved surface area to the base area of a cone of radius ${a} cm and slant height ${l} cm?`, `${l / g}:${a / g}`,
        `वक्र पृष्ठ : आधार = πrl : πr² = l : r = ${l} : ${a} = ${l / g} : ${a / g}।`,
        `Curved surface : base = l : r = ${l / g} : ${a / g}.`); },
  ];
}

// ---------------- Gola / ardhgola (sphere) — 30 template ----------------
function sphereTemplates(topicId: string, cls: number): TestTemplate[] {
  const Q = makeQ(topicId);
  const low = cls <= 5;
  const rad = (r: R, d: Difficulty) => pick(r, d >= 4 ? [7, 14, 21] : [7, 14]);
  // Aayatan wale sawal me Class 5 tak trijya 21, taaki jawab poora number aaye
  const radVol = (r: R, d: Difficulty) => (low ? 21 : rad(r, d));
  return [
    // 1. Gola ka aayatan
    (r, d) => { const a = radVol(r, d), v = fmt(4 * PI * a ** 3 / 3);
      return Q(`त्रिज्या ${a} सेमी वाले ठोस गोला का आयतन कितना है? (π = 22/7)`,
        `What is the volume of a solid sphere of radius ${a} cm? (π = 22/7)`, v,
        `आयतन = (4/3) × (22/7) × ${a} × ${a} × ${a} = ${v} सेमी³।`,
        `Volume = (4/3) x (22/7) x ${a} x ${a} x ${a} = ${v} cm³.`); },
    // 2. Gola ka prishth kshetrafal
    (r, d) => { const a = rad(r, d), v = fmt(4 * PI * a * a);
      return Q(`एक गोला की त्रिज्या ${a} सेमी है। गोला का पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `A sphere has radius ${a} cm. What is the surface area of the sphere? (π = 22/7)`, v,
        `पृष्ठ क्षेत्रफल = 4 × (22/7) × ${a} × ${a} = ${v} वर्ग सेमी।`,
        `Surface area = 4 x (22/7) x ${a} x ${a} = ${v} cm².`); },
    // 3. Ardhgola ka aayatan (katora)
    (r, d) => { const a = radVol(r, d), v = fmt(2 * PI * a ** 3 / 3);
      return Q(`अर्धगोला आकार के कटोरे की त्रिज्या ${a} सेमी है। कटोरे का आयतन कितना है? (π = 22/7)`,
        `A bowl in the shape of a hemisphere has radius ${a} cm. What is the volume of the bowl? (π = 22/7)`, v,
        `आयतन = (2/3) × (22/7) × ${a} × ${a} × ${a} = ${v} सेमी³।`,
        `Volume = (2/3) x (22/7) x ${a} x ${a} x ${a} = ${v} cm³.`); },
    // 4. Ardhgola ka vakra prishth
    (r, d) => { const a = rad(r, d), v = fmt(2 * PI * a * a);
      return Q(`त्रिज्या ${a} सेमी वाले अर्धगोला का वक्र पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `What is the curved surface area of a hemisphere of radius ${a} cm? (π = 22/7)`, v,
        `वक्र पृष्ठ = 2 × (22/7) × ${a} × ${a} = ${v} वर्ग सेमी।`,
        `Curved surface area = 2 x (22/7) x ${a} x ${a} = ${v} cm².`); },
    // 5. Ardhgola ka kul prishth
    (r, d) => { const a = rad(r, d), v = fmt(3 * PI * a * a);
      return Q(`एक ठोस अर्धगोला की त्रिज्या ${a} सेमी है। अर्धगोला का कुल पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `A solid hemisphere has radius ${a} cm. What is the total surface area of the hemisphere? (π = 22/7)`, v,
        `कुल पृष्ठ = 3 × (22/7) × ${a} × ${a} = ${v} वर्ग सेमी।`,
        `Total surface area = 3 x (22/7) x ${a} x ${a} = ${v} cm².`); },
    // 6. Ulta: prishth se trijya
    (r, d) => { const a = rad(r, d), s = fmt(4 * PI * a * a);
      return Q(`किसी गोला का पृष्ठ क्षेत्रफल ${s} वर्ग सेमी है। गोला की त्रिज्या कितनी होगी? (π = 22/7)`,
        `The surface area of a sphere is ${s} cm². What is the radius of the sphere? (π = 22/7)`, a,
        `4 × (22/7) × त्रिज्या² = ${s} ⇒ त्रिज्या² = ${a * a} ⇒ त्रिज्या = ${a} सेमी।`,
        `4 x (22/7) x radius² = ${s}, so radius = ${a} cm.`); },
    // 7. Ulta: aayatan se trijya
    (r, d) => { const a = radVol(r, d), vol = fmt(4 * PI * a ** 3 / 3);
      return Q(`ठोस गोला का आयतन ${vol} सेमी³ है। गोला की त्रिज्या कितनी है? (π = 22/7)`,
        `The volume of a solid sphere is ${vol} cm³. What is the radius of the sphere? (π = 22/7)`, a,
        `त्रिज्या³ = 3 × ${vol} ÷ (4 × (22/7)) ≈ ${a ** 3} ⇒ त्रिज्या = ${a} सेमी।`,
        `Radius cubed is about ${a ** 3}, so radius = ${a} cm.`); },
    // 8. Vyaas diya -> prishth
    (r, d) => { const a = rad(r, d), v = fmt(4 * PI * a * a);
      return Q(`गोला आकार की गेंद का व्यास ${2 * a} सेमी है। गेंद का पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `A ball in the shape of a sphere has diameter ${2 * a} cm. What is the surface area of the ball? (π = 22/7)`, v,
        `त्रिज्या = ${a} सेमी, पृष्ठ = 4 × (22/7) × ${a} × ${a} = ${v} वर्ग सेमी।`,
        `Radius = ${a} cm, surface area = ${v} cm².`); },
    // 9. Vyaas diya -> aayatan
    (r, d) => { const a = radVol(r, d), v = fmt(4 * PI * a ** 3 / 3);
      return Q(`एक ठोस गोला का व्यास ${2 * a} सेमी है। गोला का आयतन कितना होगा? (π = 22/7)`,
        `A solid sphere has diameter ${2 * a} cm. What will be the volume of the sphere? (π = 22/7)`, v,
        `त्रिज्या = ${a} सेमी, आयतन = (4/3) × (22/7) × ${a} × ${a} × ${a} = ${v} सेमी³।`,
        `Radius = ${a} cm, volume = ${v} cm³.`); },
    // 10. Sabse bade vritt ki paridhi -> prishth
    (r, d) => { const a = rad(r, d), c = fmt(2 * PI * a), v = fmt(4 * PI * a * a);
      return Q(`एक गोला के सबसे बड़े वृत्त की परिधि ${c} सेमी है। गोला का पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `The circumference of the greatest circle of a sphere is ${c} cm. What is the surface area of the sphere? (π = 22/7)`, v,
        `त्रिज्या = ${a} सेमी, पृष्ठ = 4 × (22/7) × ${a} × ${a} = ${v} वर्ग सेमी।`,
        `Radius = ${a} cm, surface area = ${v} cm².`); },
    // 11. Sabse bade vritt ki paridhi -> trijya
    (r, d) => { const a = pick(r, [7, 14, 21, 28]), c = fmt(2 * PI * a);
      return Q(`गोला आकार के गुब्बारे के सबसे बड़े वृत्त की परिधि ${c} सेमी है। गुब्बारे की त्रिज्या कितनी है? (π = 22/7)`,
        `The circumference of the greatest circle of a balloon in the shape of a sphere is ${c} cm. What is the radius of the balloon? (π = 22/7)`, a,
        `2 × (22/7) × त्रिज्या = ${c} ⇒ त्रिज्या = ${a} सेमी।`,
        `2 x (22/7) x radius = ${c}, so radius = ${a} cm.`); },
    // 12. Pighla kar chhote gola ki ginti
    (r, d) => { const a = pick(r, [7, 14]), k = pick(r, [2, 3]), v = k ** 3;
      return Q(`त्रिज्या ${k * a} सेमी वाले ठोस गोला को पिघलाकर त्रिज्या ${a} सेमी वाले छोटे गोला बनाए गए। छोटे गोला कितने बनेंगे?`,
        `A solid sphere of radius ${k * a} cm is melted and recast into small spheres of radius ${a} cm. How many small spheres are formed?`, v,
        `गिनती = (${k * a} ÷ ${a})³ = ${k}³ = ${v}।`,
        `Number = (${k * a} / ${a})³ = ${v}.`); },
    // 13. Trijya k guna -> aayatan guna
    (r, d) => { const a = pick(r, [7, 14]), k = pick(r, [2, 3]), v = k ** 3;
      return Q(`एक गोला की त्रिज्या ${a} सेमी से बढ़ाकर ${k} गुनी कर दी गई। आयतन कितने गुना हो जाएगा?`,
        `The radius of a sphere is increased from ${a} cm to ${k} times as much. How many times does the volume become?`,
        `${v} गुना`,
        `आयतन त्रिज्या की तीसरी घात के अनुपात में बढ़ता है, इसलिए ${k}³ = ${v} गुना।`,
        `Volume grows as the cube of the radius, so ${v} times.`); },
    // 14. Trijya k guna -> prishth guna
    (r, d) => { const a = pick(r, [7, 14]), k = pick(r, [2, 3, 4]), v = k * k;
      return Q(`किसी गोला की त्रिज्या ${k} गुनी कर दी जाए तो पृष्ठ क्षेत्रफल कितने गुना हो जाएगा?`,
        `If the radius of a sphere is made ${k} times as much, how many times does its surface area become?`,
        `${v} गुना`,
        `पृष्ठ क्षेत्रफल त्रिज्या के वर्ग के अनुपात में बढ़ता है, इसलिए ${k}² = ${v} गुना।`,
        `Surface area grows as the square of the radius, so ${v} times.`); },
    // 15. Gend ki rangai ka kharch
    (r, d) => { const a = rad(r, d), rate = pick(r, [2, 3, 5]);
      const s = 4 * PI * a * a, v = fmt(s * rate);
      return Q(`गोला आकार की गेंद की त्रिज्या ${a} सेमी है। गेंद पर रंग ${rate} रुपये प्रति वर्ग सेमी की दर से किया गया। रंगाई का खर्च कितना होगा? (π = 22/7)`,
        `A ball in the shape of a sphere has radius ${a} cm. The ball is painted at Rs ${rate} per cm². What is the cost of painting? (π = 22/7)`, v,
        `पृष्ठ = ${fmt(s)} वर्ग सेमी, खर्च = ${fmt(s)} × ${rate} = ${v} रुपये।`,
        `Surface = ${fmt(s)} cm², cost = Rs ${v}.`); },
    // 16. Kai katoron ki dhaaran (milliliter)
    (r, d) => { const a = 21, n = pick(r, [2, 3, 5]), one = 2 * PI * a ** 3 / 3, v = fmt(one * n);
      return Q(`अर्धगोला आकार के एक कटोरे की त्रिज्या ${a} सेमी है। ऐसे ${n} कटोरों में कुल कितने मिलीलीटर पानी आएगा? (π = 22/7, 1 सेमी³ = 1 मिलीलीटर)`,
        `A bowl in the shape of a hemisphere has radius ${a} cm. How many millilitres of water in all will ${n} such bowls hold? (π = 22/7, 1 cm³ = 1 millilitre)`, v,
        `एक कटोरा = ${fmt(one)} मिलीलीटर, ${n} कटोरे = ${n} × ${fmt(one)} = ${v} मिलीलीटर।`,
        `One bowl = ${fmt(one)} millilitres, ${n} bowls = ${v} millilitres.`); },
    // 17. Kai gendon ka kul aayatan
    (r, d) => { const a = radVol(r, d), n = pick(r, [3, 4, 5, 10]), one = 4 * PI * a ** 3 / 3, v = fmt(one * n);
      return Q(`गोला आकार की एक गेंद की त्रिज्या ${a} सेमी है। ऐसी ${n} गेंदों का कुल आयतन कितना होगा? (π = 22/7)`,
        `A ball in the shape of a sphere has radius ${a} cm. What will be the total volume of ${n} such balls? (π = 22/7)`, v,
        `एक गेंद का आयतन लगभग ${fmt(one)} सेमी³ है, ${n} गेंदों का कुल आयतन ${v} सेमी³ होगा।`,
        `One ball = ${fmt(one)} cm³, ${n} balls = ${v} cm³.`); },
    // 18. Vajan (ghanatv se)
    (r, d) => { const a = 21, dens = pick(r, [2, 3]), vol = 4 * PI * a ** 3 / 3, v = fmt(vol * dens);
      return Q(`ठोस गोला की त्रिज्या ${a} सेमी है। धातु के हर सेमी³ का वजन ${dens} ग्राम है। गोला का वजन कितने ग्राम होगा? (π = 22/7)`,
        `A solid sphere has radius ${a} cm. Every cm³ of the metal weighs ${dens} grams. What is the weight of the sphere in grams? (π = 22/7)`, v,
        `आयतन = ${fmt(vol)} सेमी³, वजन = ${fmt(vol)} × ${dens} = ${v} ग्राम।`,
        `Volume = ${fmt(vol)} cm³, weight = ${v} grams.`); },
    // 19. Katora bharne ka samay
    (r, d) => { const a = 21, rate = pick(r, [77, 99, 132]);
      const ml = 2 * PI * a ** 3 / 3, v = fmt(ml / rate);
      return Q(`अर्धगोला आकार का खाली कटोरा त्रिज्या ${a} सेमी का है। इसमें हर मिनट ${rate} मिलीलीटर पानी डाला गया। कटोरा भरने में कितने मिनट लगेंगे? (π = 22/7, 1 सेमी³ = 1 मिलीलीटर)`,
        `An empty bowl in the shape of a hemisphere has radius ${a} cm. Water is poured into it at ${rate} millilitres per minute. How many minutes will it take to fill the bowl? (π = 22/7, 1 cm³ = 1 millilitre)`, v,
        `कटोरा = ${fmt(ml)} मिलीलीटर, समय = ${fmt(ml)} ÷ ${rate} = ${v} मिनट।`,
        `Bowl = ${fmt(ml)} millilitres, time = ${v} minutes.`); },
    // 20. Gola kaat kar do ardhgola: prishth me vriddhi
    (r, d) => { const a = rad(r, d), v = fmt(2 * PI * a * a);
      return Q(`त्रिज्या ${a} सेमी वाले ठोस गोला को बीच से काटकर दो बराबर अर्धगोला बनाए गए। कुल पृष्ठ क्षेत्रफल में कितनी वृद्धि हुई? (π = 22/7)`,
        `A solid sphere of radius ${a} cm is cut through the middle into two equal hemispheres. By how much does the total surface area increase? (π = 22/7)`, v,
        `नए कटे फलक दो वृत्त हैं, वृद्धि = 2 × (22/7) × ${a} × ${a} = ${v} वर्ग सेमी।`,
        `The two new cut faces are circles, increase = ${v} cm².`); },
    // 21. Katora andar-bahar rangai
    (r, d) => { const a = rad(r, d), rate = pick(r, [2, 3, 5]);
      const area = 4 * PI * a * a, v = fmt(area * rate);
      return Q(`अर्धगोला आकार के कटोरे की त्रिज्या ${a} सेमी है। कटोरे को अंदर और बाहर दोनों ओर से रंगा गया, किनारे की मोटाई नहीं गिनी गई। रंगाई ${rate} रुपये प्रति वर्ग सेमी है। खर्च कितना होगा? (π = 22/7)`,
        `A bowl in the shape of a hemisphere has radius ${a} cm. The bowl is painted both inside and outside, the thickness of the rim not being counted. Painting costs Rs ${rate} per cm². What is the cost? (π = 22/7)`, v,
        `रंगा क्षेत्रफल = 2 × 2 × (22/7) × ${a} × ${a} = ${fmt(area)} वर्ग सेमी, खर्च = ${fmt(area)} × ${rate} = ${v} रुपये।`,
        `Painted area = ${fmt(area)} cm², cost = Rs ${v}.`); },
    // 22. Trijya pratishat -> prishth pratishat
    (r, d) => { const p = pick(r, [10, 20, 50]), v = fmt(((1 + p / 100) ** 2 - 1) * 100);
      return Q(`एक गोला की त्रिज्या ${p}% बढ़ा दी गई। पृष्ठ क्षेत्रफल में कितने प्रतिशत की वृद्धि होगी?`,
        `The radius of a sphere is increased by ${p}%. By what percent does its surface area increase?`,
        `${v}%`,
        `नया पृष्ठ पुराने का (${100 + p} ÷ 100)² गुना होगा, वृद्धि = ${v}%।`,
        `New surface area is (${100 + p}/100)² times the old, increase = ${v}%.`); },
    // 23. Trijya pratishat -> aayatan pratishat
    (r, d) => { const p = low ? 100 : pick(r, [10, 20, 50]);
      const v = fmt(((1 + p / 100) ** 3 - 1) * 100);
      return Q(`किसी गोला की त्रिज्या ${p}% बढ़ा दी जाए तो आयतन में कितने प्रतिशत की वृद्धि होगी?`,
        `If the radius of a sphere is increased by ${p}%, by what percent does its volume increase?`,
        `${v}%`,
        `नया आयतन पुराने का (${100 + p} ÷ 100)³ गुना होगा, वृद्धि = ${v}%।`,
        `New volume is (${100 + p}/100)³ times the old, increase = ${v}%.`); },
    // 24. Trijya badhane par prishth me vriddhi (number me)
    (r, d) => { const a = pick(r, [7, 14]), x = pick(r, [7, 14]);
      const v = fmt(4 * PI * ((a + x) ** 2 - a * a));
      return Q(`एक गोला की त्रिज्या ${a} सेमी से बढ़ाकर ${a + x} सेमी कर दी गई। पृष्ठ क्षेत्रफल में कितनी वृद्धि हुई? (π = 22/7)`,
        `The radius of a sphere is increased from ${a} cm to ${a + x} cm. By how much does the surface area increase? (π = 22/7)`, v,
        `वृद्धि = 4 × (22/7) × (${(a + x) ** 2} - ${a * a}) = ${v} वर्ग सेमी।`,
        `Increase = 4 x (22/7) x (${(a + x) ** 2} - ${a * a}) = ${v} cm².`); },
    // 25. Do gola ke prishth ka anupaat
    (r, d) => { const [x, y] = pick(r, [[7, 14], [14, 21], [7, 21], [14, 28]] as [number, number][]);
      const g = gcd(x * x, y * y);
      return Q(`दो गोला की त्रिज्याएँ ${x} सेमी और ${y} सेमी हैं। उनके पृष्ठ क्षेत्रफलों का अनुपात कितना है?`,
        `Two spheres have radii ${x} cm and ${y} cm. What is the ratio of their surface areas?`,
        `${x * x / g} : ${y * y / g}`,
        `पृष्ठ क्षेत्रफल त्रिज्या के वर्ग के अनुपात में होते हैं, अनुपात = ${x * x} : ${y * y} = ${x * x / g} : ${y * y / g}।`,
        `Surface areas are as the squares of the radii, ratio = ${x * x / g} : ${y * y / g}.`); },
    // 26. Do gola ke aayatan ka anupaat
    (r, d) => { const [x, y] = pick(r, [[7, 14], [14, 21], [7, 21]] as [number, number][]);
      const g = gcd(x ** 3, y ** 3);
      return Q(`त्रिज्या ${x} सेमी वाले गोला और त्रिज्या ${y} सेमी वाले गोला के आयतनों का अनुपात कितना है?`,
        `What is the ratio of the volumes of a sphere of radius ${x} cm and a sphere of radius ${y} cm?`,
        `${x ** 3 / g} : ${y ** 3 / g}`,
        `आयतन त्रिज्या की तीसरी घात के अनुपात में होते हैं, अनुपात = ${x ** 3} : ${y ** 3} = ${x ** 3 / g} : ${y ** 3 / g}।`,
        `Volumes are as the cubes of the radii, ratio = ${x ** 3 / g} : ${y ** 3 / g}.`); },
    // 27. Ardhgola aadhar kshetrafal -> kul prishth
    (r, d) => { const a = rad(r, d), base = fmt(PI * a * a), v = fmt(3 * PI * a * a);
      return Q(`ठोस अर्धगोला के आधार का क्षेत्रफल ${base} वर्ग सेमी है। अर्धगोला का कुल पृष्ठ क्षेत्रफल कितना है?`,
        `The base of a solid hemisphere has area ${base} cm². What is the total surface area of the hemisphere?`, v,
        `कुल पृष्ठ आधार के क्षेत्रफल का 3 गुना होता है, कुल पृष्ठ = 3 × ${base} = ${v} वर्ग सेमी।`,
        `Total surface area is 3 times the base area, = ${v} cm².`); },
    // 28. Ardhgola aadhar kshetrafal -> aayatan
    (r, d) => { const a = radVol(r, d), base = fmt(PI * a * a), v = fmt(2 * PI * a ** 3 / 3);
      return Q(`अर्धगोला आकार के कटोरे के मुँह का क्षेत्रफल ${base} वर्ग सेमी है। कटोरे का आयतन कितना है? (π = 22/7)`,
        `The mouth of a bowl in the shape of a hemisphere has area ${base} cm². What is the volume of the bowl? (π = 22/7)`, v,
        `त्रिज्या = ${a} सेमी, आयतन = (2/3) × (22/7) × ${a} × ${a} × ${a} = ${v} सेमी³।`,
        `Radius = ${a} cm, volume = ${v} cm³.`); },
    // 29. Prishth -> aayatan (do charan)
    (r, d) => { const a = radVol(r, d), s = fmt(4 * PI * a * a), v = fmt(4 * PI * a ** 3 / 3);
      return Q(`एक गोला का पृष्ठ क्षेत्रफल ${s} वर्ग सेमी दिया गया है। गोला का आयतन ज्ञात कीजिए। (π = 22/7)`,
        `The surface area of a sphere is given as ${s} cm². Find the volume of the sphere. (π = 22/7)`, v,
        `त्रिज्या = ${a} सेमी, आयतन = (4/3) × (22/7) × ${a} × ${a} × ${a} = ${v} सेमी³।`,
        `Radius = ${a} cm, volume = ${v} cm³.`); },
    // 30. Ludhakti gend ki doori
    (r, d) => { const [a, n] = pick(r, [[35, 5], [35, 10], [70, 5], [70, 10]] as [number, number][]);
      const v = fmt(2 * PI * a * n / 100);
      return Q(`गोला आकार की गेंद की त्रिज्या ${a} सेमी है। गेंद लुढ़ककर ${n} पूरे चक्कर लगाती है। गेंद कितने मीटर आगे बढ़ेगी? (π = 22/7)`,
        `A ball in the shape of a sphere has radius ${a} cm. The ball rolls through ${n} complete turns. How many metres will the ball move forward? (π = 22/7)`,
        `${v} मीटर`,
        `एक चक्कर में दूरी = 2 × (22/7) × ${a} सेमी, ${n} चक्कर में = ${v} मीटर।`,
        `Distance in ${n} turns = ${v} metres.`); },
  ];
}

export function testSolidShapeTemplates(
  kind: string, topicId: string, cls: number,
): TestTemplate[] {
  switch (kind) {
    case "cube": return cubeTemplates(topicId, cls);
    case "cuboid": return cuboidTemplates(topicId, cls);
    case "cylinder": return cylinderTemplates(topicId, cls);
    case "cone": return coneTemplates(topicId, cls);
    case "sphere": return sphereTemplates(topicId, cls);
    default: return [];
  }
}
