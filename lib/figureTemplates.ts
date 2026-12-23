// Zaroorat-wale figure sawal (Batch A figure fix, Manish 22 Dec
// raat audit): mensuration/geometry chapter me figure 0 aa raha
// tha kyunki taiyaar template me figure tha hi nahi — quota
// lagane par bhi chunne ko kuch nahi milta tha. Yahan har aam
// figure-chapter ke liye aise template hain jinka ek naap sirf
// figure par hai, sawal ke text me nahi — figure hataya to
// sawal bane hi na (sajawat bilkul nahi). Sab classes, Hindi +
// English, DPP + Test Paper dono me chalte hain. Jawab code se
// ginna hai, figure ka naap jawab se alag rakha hai taaki jawab
// figure par chhap na jaye.
import type { Difficulty } from "./types";
import type { FigureSpec } from "./figure";
import { allowedSolids } from "./mixTemplates";

export interface FigureDraft {
  topicId: string; textHi: string; textEn: string;
  answer: string; answerEn?: string;
  solutionHi: string; solutionEn?: string;
  figure: FigureSpec;
}
type R = () => number;
export type FigureTemplate = (r: R, d: Difficulty) => FigureDraft;
const ri = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, a: T[]) => a[Math.floor(r() * a.length)];
const r2 = (n: number) => Math.round(n * 100) / 100;
const PI = 22 / 7;
const mk = (topicId: string, textHi: string, textEn: string,
  answer: string, solutionHi: string, solutionEn: string,
  figure: FigureSpec): FigureDraft =>
  ({ topicId, textHi, textEn, answer, solutionHi, solutionEn, figure });

/** Chapter/sub-topic khud figure wala hai kya — PDF/bank na ho
 *  tab bhi figure quota lagega (point 2). Naam se pehchan:
 *  mensuration, area/perimeter, volume, surface, triangle,
 *  construction, visualising solid, circle, quadrilateral,
 *  angle, geometry, symmetry, graph/data, coordinate. */
export function chapterNeedsFigure(chapterName: string, subName = ""): boolean {
  const ch = chapterName ?? "", sub = subName ?? "";
  if (/euclid/i.test(ch)) return false;
  if (/probabilit/i.test(sub) && !/data|graph/i.test(sub)) return false;
  if (/^patterns?$/i.test(sub.trim())) return false;
  const name = `${ch} ${sub}`;
  return /mensuration|area|perimeter|volume|surface|triangle|construction|visualis|visualiz|solid|geometry|geometrical|circle|quadrilateral|polygon|angle|symmetry|heron|coordinate|graph|data handling|trigonometry|height|shape|क्षेत्र|परिमाप|आयतन|त्रिभुज|रचना|वृत्त|चतुर्भुज|कोण|सममिति|ज्यामिति|आकृति|ठोस/i
    .test(name);
}

/** Cross-chapter template leak bandish (point 8): ghadi/time ka
 *  sawal Volume chapter me, paise ka sawal mensuration me, pasa/
 *  sikka data me — aisa template is chapter ke pool se bahar.
 *  Bandish chapter+sub-topic ke naam se hai; jahan woh topic
 *  sach me hai (Angles me ghadi ke kaante, Money me paise,
 *  Probability me pasa) wahan sawal chalega. */
export function templateLeaksChapter(
  draft: { textHi?: string; textEn?: string; figure?: FigureSpec },
  chapterName: string, subName = "",
): boolean {
  const name = `${chapterName} ${subName}`;
  if (/probabilit/i.test(subName)
    && ["bar-graph", "graph"].includes(draft.figure?.kind ?? ""))
    return true;
  if (/^patterns?$/i.test(subName.trim())
    && draft.figure?.kind === "symmetry-shape") return true;
  const text = `${draft.textHi ?? ""} ${draft.textEn ?? ""}`;
  const kind = draft.figure?.kind ?? "";
  const rules: [boolean, RegExp][] = [
    // Ghadi / samay: sirf Time ya Angles (kaanto ka kon) chapter me.
    [kind === "clock" || /घड़ी|बजे|o'clock|clock/i.test(text),
      /time|clock|angle|समय|घड़ी|कोण/i],
    [/घंटे.{0,12}मिनट|मिनट.{0,12}घंटे|दिन.{0,12}घंटे|hours?.{0,12}minutes?/i.test(text)
      && !/कितने घंटे में|प्रति घंटा|per hour/i.test(text),
      /time|clock|unitary|work|समय/i],
    // Paise conversion: sirf Money chapter me.
    [/पैसे|paise/i.test(text), /money|पैसा|रुपया/i],
    // Pasa/sikka/taash: sirf Probability me.
    [/पासा|पासे|सिक्का|सिक्के|ताश|dice|coin|playing cards/i.test(text),
      /probabilit|chance|प्रायिकता/i],
    // Bar graph / histogram / pie: sirf Data/Graph/Statistics me.
    [kind === "bar-graph" || /बार ग्राफ|आयतचित्र|हिस्टोग्राम|पाई चार्ट|bar graph|histogram|pie chart/i.test(text),
      /data|graph|statistic|आँकड़े|सांख्यिकी/i],
    [kind === "graph",
      /graph|coordinate|linear|polynomial|statistic|equation|निर्देशांक/i],
    // Chanda/parkar/set-square/scale: geometry/angle/construction me hi.
    [["protractor", "compass", "set-square", "ruler"].includes(kind),
      /geometry|geometrical|angle|construction|tool|shape|triangle|circle|measurement|length|रचना|कोण|ज्यामिति/i],
    [kind === "net", /visualis|visualiz|solid|shape|net|three dimensional|3d/i],
    [kind === "symmetry-shape", /symmetry|pattern|shape|सममिति/i],
    [kind === "number-line",
      /number|integer|rational|real|fraction|संख्या|पूर्णांक/i],
    [kind === "fraction-bar", /fraction|भिन्न/i],
    [kind === "hand-fan", /circle|sector|वृत्त/i],
    [["stairs", "l-shaped-solid", "combined-solid", "composite-solid",
      "cone-hemisphere", "sphere-in-cylinder", "cylinder-hemisphere",
      "cube-cylinder-cone", "hollow-hemisphere-bowl"].includes(kind),
      /visualis|visualiz|solid|surface|volume|mensuration|combination|shape/i],
    [kind === "height-distance",
      /trigonometry|height|त्रिकोणमिति/i],
    [["parallelogram", "rhombus", "kite", "trapezium"].includes(kind),
      /quadrilateral|polygon|mensuration|area|perimeter|shape|parallelogram|rhombus|trapezium|kite|चतुर्भुज/i],
    [/बहुभुज|polygon/i.test(text),
      /polygon|quadrilateral|shape|geometry|geometrical|बहुभुज/i],
    [kind === "circle-tangent", /circle|tangent|construction|वृत्त|स्पर्श/i],
    [kind === "similar-triangles",
      /triangle|similar|construction|त्रिभुज|समरूप/i],
    [kind === "coordinate-distance", /coordinate|graph|निर्देशांक/i],
  ];
  for (const [hit, allowed] of rules)
    if (hit && !allowed.test(name)) return true;
  // Chapter-dayra bandish (23 Dec raat jaanch): skill bucket
  // chapter se bada tha — "shape" bucket ke perimeter/area sawal
  // Basic Geometrical Concepts (point/line/ray wala chapter) me
  // ghus gaye, aadha paper dayre se bahar ban gaya. Ab chapter ke
  // naam se dayra pakka: jo vishay is chapter ka hai hi nahi, uska
  // template pool me aayega hi nahi — base/think/mix/test-deep
  // sab raste par (generator eligible() yahi jaanch lagata hai).
  const ch = chapterName ?? "";
  const dayraBan: [RegExp, RegExp][] = [
    // Point/Line/Ray/Polygon pehchan wala chapter: naap-jokh
    // (perimeter/area), pattern, symmetry, kon-yog wale sawal nahi.
    [/basic geometrical concepts|basic geometry/i,
      /perimeter|area of|fencing|garden|pattern|symmetry|exterior angle|interior angle|grid of|circumference|radius|diameter|third angle|base angle|vertex angle|isosceles|parallelogram|all around|hexagon.*side|परिमाप|क्षेत्रफल|बाड़|पैटर्न|सममिति|बाहरी कोण|अंतःकोण|परिधि|त्रिज्या|व्यास|जाली|आधार कोण|शीर्ष कोण|समद्विबाहु|समांतर चतुर्भुज/i],
    // Auzaar (scale/compass/protractor/set-square) wala chapter:
    // wahi aam shape wale sawal yahan bhi ghus rahe the.
    [/basic geometrical tools/i,
      /perimeter|area of|fencing|garden|pattern|symmetry|exterior angle|interior angle|grid of|circumference|third angle|diagonal|shape with|closed figure|triangles formed|vertices|circle diameter|transversal|co-interior|corresponding angle|hexagon|polygon.*angle|angles of a|परिमाप|क्षेत्रफल|बाड़|पैटर्न|सममिति|बाहरी कोण|अंतःकोण|परिधि|विकर्ण|जाली|शीर्ष|तिर्यक/i],
    // Congruence: complement/area/median wale triangle sawal nahi,
    // sirf barabari (SSS/SAS/ASA/RHS, CPCT) wale.
    [/^congruence$/i,
      /complement of|area of|median|centroid|exterior angle|perimeter|ploughing|per square metre|पूरक कोण|क्षेत्रफल|माध्यिका|परिमाप|जुताई|वर्ग मीटर/i],
    // Quadrilaterals: complement/transversal/area wale angle
    // sawal nahi, sirf chaturbhuj ki khaasiyat wale.
    [/quadrilateral/i,
      /complement of|transversal|co-interior|corresponding angle|area of|पूरक कोण|तिर्यक|संगत कोण|क्षेत्रफल/i],
    // Circles chapter me sector/semicircle/circumference/area
    // nahi — woh Areas Related to Circles ka dayra hai.
    [/^circles$/i,
      /sector|circumference|area of|arc length|wheel|rounds|त्रिज्यखंड|परिधि|क्षेत्रफल|चाप की लंबाई|पहिया|चक्कर/i],
  ];
  for (const [chapterRe, banRe] of dayraBan) {
    // Class 6 Circles me circumference/sector sub-topic sach me
    // hai — wahan ye bandish nahi lagegi.
    if (chapterRe.source === "^circles$"
      && /circumference|sector|segment/i.test(subName)) continue;
    if (chapterRe.test(ch) && banRe.test(text)) return true;
  }
  // Class 9 Circles ke sub-topic (chord/cyclic) me tangent nahi —
  // tangent Class 10 ka dayra hai. Sub-topic naam se pehchan,
  // kyunki dono class ke chapter ka naam ek hi "Circles" hai.
  if (/^circles$/i.test(ch)
    && /chord|cyclic|angle subtended|equal chords/i.test(subName)
    && /tangent|स्पर्श रेखा/i.test(text)) return true;
  // Aakriti bandish: chapter naam me jo thos hai, sawal/figure
  // usi ka ho — shanku chapter me belan/ghanabh nahi ghusega.
  const allowed = allowedSolids(chapterName, subName);
  if (allowed) {
    const solidKinds = ["cuboid", "cube", "cylinder", "cone", "sphere",
      "hemisphere", "hollow-cylinder", "hollow-sphere", "frustum",
      "tent", "bucket", "toy"];
    const kindSolid = kind === "hemisphere" || kind === "hollow-sphere"
      ? "sphere" : kind === "hollow-cylinder" ? "cylinder" : kind;
    if (solidKinds.includes(kind) && !allowed.includes(kindSolid as never))
      return true;
    const words: Record<string, RegExp> = {
      cuboid: /घनाभ|cuboid/i, cube: /घन(?!ाभ)|cube/i,
      cylinder: /बेलन|cylinder/i, cone: /शंकु|cone/i,
      sphere: /गोल[ाेों]|sphere|hemisphere/i,
    };
    for (const [k, re] of Object.entries(words))
      if (!allowed.includes(k as never) && re.test(text)) return true;
  }
  return false;
}

// --- Kshetraphal / parimaap (Class 5-9 mensuration) -----------
function areaTemplates(topicId: string, sub: string): FigureTemplate[] {
  const perim: FigureTemplate[] = [
    (r) => { const l = ri(r, 9, 24), w = ri(r, 4, 8);
      return mk(topicId,
        `आकृति में आयत ABCD की लंबाई ${l} सेमी दी गई है और चौड़ाई का नाप आकृति पर लिखा है। आयत का परिमाप कितना है?`,
        `In the figure, rectangle ABCD has length ${l} cm and its breadth is marked on the figure. What is its perimeter?`,
        String(2 * (l + w)),
        `चौड़ाई आकृति से ${w} सेमी है। परिमाप = 2 × (${l} + ${w}) = ${2 * (l + w)} सेमी।`,
        `Breadth from the figure is ${w} cm. Perimeter = 2(${l}+${w}) = ${2 * (l + w)} cm.`,
        { kind: "rectangle", labels: ["A", "B", "C", "D", `${l} सेमी`, `${w} सेमी`] }); },
    (r) => { const s = ri(r, 6, 19);
      return mk(topicId,
        `आकृति में वर्ग की एक भुजा का नाप आकृति पर दिया गया है। इस वर्ग का परिमाप कितना होगा?`,
        `The side of the square is marked in the figure. What is the perimeter of the square?`,
        String(4 * s),
        `भुजा आकृति से ${s} सेमी है। परिमाप = 4 × ${s} = ${4 * s} सेमी।`,
        `Side from the figure is ${s} cm. Perimeter = 4 × ${s} = ${4 * s} cm.`,
        { kind: "square", labels: ["A", "B", "C", "D", `${s} सेमी`, ""] }); },
    (r) => { const a = ri(r, 7, 15), b = ri(r, 6, 13), c = ri(r, 8, 16);
      return mk(topicId,
        `आकृति में त्रिभुज ABC की दो भुजाएँ ${a} सेमी और ${b} सेमी दी गई हैं, तीसरी भुजा का नाप आकृति पर है। त्रिभुज का परिमाप कितना है?`,
        `In the figure, two sides of triangle ABC are ${a} cm and ${b} cm, and the third side is marked on the figure. What is the perimeter?`,
        String(a + b + c),
        `तीसरी भुजा आकृति से ${c} सेमी है। परिमाप = ${a} + ${b} + ${c} = ${a + b + c} सेमी।`,
        `Third side from the figure is ${c} cm. Perimeter = ${a}+${b}+${c} = ${a + b + c} cm.`,
        { kind: "triangle", labels: ["A", "B", "C", `${a} सेमी`, `${b} सेमी`, `${c} सेमी`] }); },
    (r) => { const l = ri(r, 11, 26), w = ri(r, 5, 9), p = 2 * (l + w);
      return mk(topicId,
        `आकृति में बने आयत का परिमाप ${p} सेमी है और लंबाई का नाप आकृति पर दिया गया है। आयत की चौड़ाई कितनी है?`,
        `The rectangle in the figure has perimeter ${p} cm and its length is marked on the figure. What is its breadth?`,
        String(w),
        `लंबाई आकृति से ${l} सेमी है। चौड़ाई = ${p} ÷ 2 − ${l} = ${w} सेमी।`,
        `Length from the figure is ${l} cm. Breadth = ${p}/2 − ${l} = ${w} cm.`,
        { kind: "rectangle", labels: ["A", "B", "C", "D", `${l} सेमी`, "?"] }); },
  ];
  const area: FigureTemplate[] = [
    (r) => { const l = ri(r, 9, 22), w = ri(r, 4, 9);
      return mk(topicId,
        `आकृति में आयत की लंबाई ${l} सेमी है और चौड़ाई का नाप आकृति पर लिखा है। आयत का क्षेत्रफल कितना है?`,
        `In the figure, the rectangle has length ${l} cm and its breadth is marked on the figure. What is its area?`,
        String(l * w),
        `चौड़ाई आकृति से ${w} सेमी है। क्षेत्रफल = ${l} × ${w} = ${l * w} वर्ग सेमी।`,
        `Breadth from the figure is ${w} cm. Area = ${l} × ${w} = ${l * w} cm².`,
        { kind: "rectangle", labels: ["A", "B", "C", "D", `${l} सेमी`, `${w} सेमी`] }); },
    (r) => { const s = ri(r, 7, 18);
      return mk(topicId,
        `आकृति में वर्ग की भुजा का नाप आकृति पर दिया गया है। वर्ग का क्षेत्रफल कितना होगा?`,
        `The side of the square is marked in the figure. What is the area of the square?`,
        String(s * s),
        `भुजा आकृति से ${s} सेमी है। क्षेत्रफल = ${s} × ${s} = ${s * s} वर्ग सेमी।`,
        `Side from the figure is ${s} cm. Area = ${s} × ${s} = ${s * s} cm².`,
        { kind: "square", labels: ["A", "B", "C", "D", `${s} सेमी`, ""] }); },
    (r) => { const base = pick(r, [10, 12, 14, 16, 18, 20]), h = ri(r, 5, 13);
      return mk(topicId,
        `आकृति में त्रिभुज का आधार ${base} सेमी दिया गया है और ऊँचाई का नाप आकृति पर है। त्रिभुज का क्षेत्रफल कितना है?`,
        `In the figure, the base of the triangle is ${base} cm and its height is marked on the figure. What is its area?`,
        String(base * h / 2),
        `ऊँचाई आकृति से ${h} सेमी है। क्षेत्रफल = (1/2) × ${base} × ${h} = ${base * h / 2} वर्ग सेमी।`,
        `Height from the figure is ${h} cm. Area = (1/2) × ${base} × ${h} = ${base * h / 2} cm².`,
        { kind: "triangle", labels: ["A", "B", "C", `${h} सेमी`, "", `${base} सेमी`] }); },
    (r) => { const base = ri(r, 9, 20), h = ri(r, 4, 11);
      return mk(topicId,
        `आकृति में समांतर चतुर्भुज का आधार ${base} सेमी है और ऊँचाई का नाप आकृति पर दिया गया है। इसका क्षेत्रफल कितना है?`,
        `In the figure, the parallelogram has base ${base} cm and its height is marked on the figure. What is its area?`,
        String(base * h),
        `ऊँचाई आकृति से ${h} सेमी है। क्षेत्रफल = आधार × ऊँचाई = ${base} × ${h} = ${base * h} वर्ग सेमी।`,
        `Height from the figure is ${h} cm. Area = base × height = ${base} × ${h} = ${base * h} cm².`,
        { kind: "parallelogram", labels: ["A", "B", "C", "D", `${base} सेमी`, `${h} सेमी`] }); },
    (r) => { const a = ri(r, 6, 12), b = a + ri(r, 4, 10), h = pick(r, [4, 6, 8, 10]);
      return mk(topicId,
        `आकृति में समलंब की समांतर भुजाएँ ${a} सेमी और ${b} सेमी दी गई हैं, ऊँचाई का नाप आकृति पर है। समलंब का क्षेत्रफल कितना है?`,
        `In the figure, the parallel sides of the trapezium are ${a} cm and ${b} cm, and its height is marked on the figure. What is its area?`,
        String((a + b) * h / 2),
        `ऊँचाई आकृति से ${h} सेमी है। क्षेत्रफल = (1/2) × (${a} + ${b}) × ${h} = ${(a + b) * h / 2} वर्ग सेमी।`,
        `Height from the figure is ${h} cm. Area = (1/2)(${a}+${b}) × ${h} = ${(a + b) * h / 2} cm².`,
        { kind: "trapezium", labels: [`${a} सेमी`, `${b} सेमी`, `${h} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]);
      return mk(topicId,
        `आकृति में वृत्त की त्रिज्या का नाप आकृति पर दिया गया है। वृत्त का क्षेत्रफल कितना है? (π = 22/7)`,
        `The radius of the circle is marked in the figure. What is the area of the circle? (π = 22/7)`,
        String(r2(PI * rad * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। क्षेत्रफल = (22/7) × ${rad}² = ${r2(PI * rad * rad)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Area = (22/7) × ${rad}² = ${r2(PI * rad * rad)} cm².`,
        { kind: "circle", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]);
      return mk(topicId,
        `आकृति में वृत्त की त्रिज्या आकृति पर लिखी है। वृत्त की परिधि कितनी है? (π = 22/7)`,
        `The radius of the circle is written on the figure. What is the circumference of the circle? (π = 22/7)`,
        String(r2(2 * PI * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। परिधि = 2 × (22/7) × ${rad} = ${r2(2 * PI * rad)} सेमी।`,
        `Radius from the figure is ${rad} cm. Circumference = 2 × (22/7) × ${rad} = ${r2(2 * PI * rad)} cm.`,
        { kind: "circle", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const d1 = pick(r, [8, 10, 12, 14, 16]), d2 = ri(r, 5, 13);
      return mk(topicId,
        `आकृति में समचतुर्भुज का एक विकर्ण ${d1} सेमी दिया गया है और दूसरे विकर्ण का नाप आकृति पर है। समचतुर्भुज का क्षेत्रफल कितना है?`,
        `In the figure, one diagonal of the rhombus is ${d1} cm and the other diagonal is marked on the figure. What is its area?`,
        String(d1 * d2 / 2),
        `दूसरा विकर्ण आकृति से ${d2} सेमी है। क्षेत्रफल = (1/2) × ${d1} × ${d2} = ${d1 * d2 / 2} वर्ग सेमी।`,
        `Other diagonal from the figure is ${d2} cm. Area = (1/2) × ${d1} × ${d2} = ${d1 * d2 / 2} cm².`,
        { kind: "rhombus", labels: ["A", "B", "C", "D", `${d2} सेमी`, `${d1} सेमी`] }); },
    (r) => { const cols = ri(r, 4, 9), rows = ri(r, 3, 7);
      return mk(topicId,
        `आकृति में वर्गों की जाली बनी है। जाली में कुल कितने छोटे वर्ग हैं, गिनकर बताइए।`,
        `The figure shows a grid of squares. Count and tell how many small squares there are in all.`,
        String(cols * rows),
        `जाली में ${cols} स्तंभ और ${rows} पंक्तियाँ हैं। कुल वर्ग = ${cols} × ${rows} = ${cols * rows}।`,
        `The grid has ${cols} columns and ${rows} rows. Total squares = ${cols} × ${rows} = ${cols * rows}.`,
        { kind: "grid", values: [cols, rows], labels: [""] }); },
    (r) => { const l = ri(r, 12, 25), w = ri(r, 5, 10), rate = pick(r, [2, 5]);
      return mk(topicId,
        `आकृति में आयताकार फर्श की लंबाई ${l} मीटर दी गई है और चौड़ाई आकृति पर लिखी है। ${rate} रुपये प्रति वर्ग मीटर की दर से फर्श पर रंग करने का खर्च कितना होगा?`,
        `In the figure, the rectangular floor has length ${l} m and its breadth is written on the figure. What is the cost of painting it at Rs ${rate} per square metre?`,
        String(l * w * rate),
        `चौड़ाई आकृति से ${w} मीटर है। क्षेत्रफल = ${l} × ${w} = ${l * w} वर्ग मीटर, खर्च = ${l * w} × ${rate} = ${l * w * rate} रुपये।`,
        `Breadth from the figure is ${w} m. Area = ${l} × ${w} = ${l * w} m², cost = ${l * w} × ${rate} = Rs ${l * w * rate}.`,
        { kind: "rectangle", labels: ["A", "B", "C", "D", `${l} मीटर`, `${w} मीटर`] }); },
    (r) => { const base = pick(r, [12, 14, 16, 18]), h = ri(r, 6, 12), rate = pick(r, [3, 5]);
      return mk(topicId,
        `आकृति में त्रिभुजाकार खेत का आधार ${base} मीटर है और ऊँचाई का नाप आकृति पर दिया गया है। ${rate} रुपये प्रति वर्ग मीटर की दर से खेत की जुताई का खर्च कितना होगा?`,
        `In the figure, the triangular field has base ${base} m and its height is marked on the figure. What is the cost of ploughing at Rs ${rate} per square metre?`,
        String(base * h / 2 * rate),
        `ऊँचाई आकृति से ${h} मीटर है। क्षेत्रफल = (1/2) × ${base} × ${h} = ${base * h / 2} वर्ग मीटर, खर्च = ${base * h / 2} × ${rate} = ${base * h / 2 * rate} रुपये।`,
        `Height from the figure is ${h} m. Area = (1/2) × ${base} × ${h} = ${base * h / 2} m², cost = Rs ${base * h / 2 * rate}.`,
        { kind: "triangle", labels: ["A", "B", "C", `${h} मीटर`, "", `${base} मीटर`] }); },
    (r) => { const s = ri(r, 8, 17), n = ri(r, 3, 6);
      return mk(topicId,
        `आकृति में वर्ग की भुजा का नाप आकृति पर है। ऐसे ${n} वर्गों का कुल क्षेत्रफल कितना होगा?`,
        `The side of the square is marked in the figure. What is the total area of ${n} such squares?`,
        String(n * s * s),
        `भुजा आकृति से ${s} सेमी है। एक वर्ग का क्षेत्रफल ${s * s} वर्ग सेमी, ${n} वर्गों का = ${n} × ${s * s} = ${n * s * s} वर्ग सेमी।`,
        `Side from the figure is ${s} cm. One square has area ${s * s} cm², so ${n} squares have ${n * s * s} cm².`,
        { kind: "square", labels: ["A", "B", "C", "D", `${s} सेमी`, ""] }); },
  ];
  const areaExtra: FigureTemplate[] = [
    (r) => { const l = ri(r, 9, 20), w = ri(r, 4, 9), a = l * w;
      return mk(topicId,
        `आकृति में आयत का क्षेत्रफल ${a} वर्ग सेमी दिया गया है और लंबाई का नाप आकृति पर है। आयत की चौड़ाई कितनी है?`,
        `In the figure, the area of the rectangle is ${a} cm² and its length is marked on the figure. What is its breadth?`,
        String(w),
        `लंबाई आकृति से ${l} सेमी है। चौड़ाई = ${a} ÷ ${l} = ${w} सेमी।`,
        `Length from the figure is ${l} cm. Breadth = ${a} ÷ ${l} = ${w} cm.`,
        { kind: "rectangle", labels: ["A", "B", "C", "D", `${l} सेमी`, "?"] }); },
    (r) => { const base = pick(r, [10, 12, 14, 16, 18]), h = ri(r, 5, 12);
      const a = base * h / 2;
      return mk(topicId,
        `आकृति में त्रिभुज का क्षेत्रफल ${a} वर्ग सेमी है और ऊँचाई का नाप आकृति पर दिया गया है। त्रिभुज का आधार कितना है?`,
        `In the figure, the area of the triangle is ${a} cm² and its height is marked on the figure. What is its base?`,
        String(base),
        `ऊँचाई आकृति से ${h} सेमी है। आधार = 2 × ${a} ÷ ${h} = ${base} सेमी।`,
        `Height from the figure is ${h} cm. Base = 2 × ${a} ÷ ${h} = ${base} cm.`,
        { kind: "triangle", labels: ["A", "B", "C", `${h} सेमी`, "", "?"] }); },
    (r) => { const base = ri(r, 9, 18), h = ri(r, 4, 11), a = base * h;
      return mk(topicId,
        `आकृति में समांतर चतुर्भुज का क्षेत्रफल ${a} वर्ग सेमी दिया गया है, आधार का नाप आकृति पर है। समांतर चतुर्भुज की ऊँचाई कितनी है?`,
        `In the figure, the area of the parallelogram is ${a} cm² and its base is marked on the figure. What is its height?`,
        String(h),
        `आधार आकृति से ${base} सेमी है। ऊँचाई = ${a} ÷ ${base} = ${h} सेमी।`,
        `Base from the figure is ${base} cm. Height = ${a} ÷ ${base} = ${h} cm.`,
        { kind: "parallelogram", labels: ["A", "B", "C", "D", `${base} सेमी`, "?"] }); },
    (r) => { const l = ri(r, 12, 24), w = ri(r, 6, 12), rate = pick(r, [5, 10]);
      return mk(topicId,
        `आकृति में आयताकार खेत की लंबाई ${l} मीटर है और चौड़ाई का नाप आकृति पर दिया गया है। ${rate} रुपये प्रति मीटर की दर से खेत के चारों ओर बाड़ लगाने का खर्च कितना होगा?`,
        `In the figure, the rectangular field has length ${l} m and its breadth is marked on the figure. What is the cost of fencing it at Rs ${rate} per metre?`,
        String(2 * (l + w) * rate),
        `चौड़ाई आकृति से ${w} मीटर है। परिमाप = 2(${l} + ${w}) = ${2 * (l + w)} मीटर, खर्च = ${2 * (l + w)} × ${rate} = ${2 * (l + w) * rate} रुपये।`,
        `Breadth from the figure is ${w} m. Perimeter = 2(${l}+${w}) = ${2 * (l + w)} m, cost = Rs ${2 * (l + w) * rate}.`,
        { kind: "rectangle", labels: ["A", "B", "C", "D", `${l} मीटर`, `${w} मीटर`] }); },
    (r) => { const l = ri(r, 8, 16), w = ri(r, 5, 10), tile = pick(r, [2, 4]);
      const need = Math.ceil(l * w / tile);
      return mk(topicId,
        `आकृति में फर्श की लंबाई ${l} मीटर दी गई है, चौड़ाई आकृति पर लिखी है। एक टाइल ${tile} वर्ग मीटर की है। फर्श पर कम से कम कितनी टाइलें लगेंगी?`,
        `In the figure, the floor has length ${l} m and its breadth is written on the figure. One tile covers ${tile} square metres. At least how many tiles are needed?`,
        String(need),
        `चौड़ाई आकृति से ${w} मीटर है। क्षेत्रफल = ${l} × ${w} = ${l * w} वर्ग मीटर, टाइलें = ${l * w} ÷ ${tile} = ${need}।`,
        `Breadth from the figure is ${w} m. Area = ${l} × ${w} = ${l * w} m², tiles needed = ${need}.`,
        { kind: "rectangle", labels: ["A", "B", "C", "D", `${l} मीटर`, `${w} मीटर`] }); },
    (r) => { const a = ri(r, 6, 12), b = a + ri(r, 4, 9), h = pick(r, [4, 6, 8, 10]);
      const area = (a + b) * h / 2;
      return mk(topicId,
        `आकृति में समलंब का क्षेत्रफल ${area} वर्ग सेमी है, एक समांतर भुजा ${a} सेमी और ऊँचाई आकृति पर दी गई है। दूसरी समांतर भुजा कितनी है?`,
        `In the figure, the area of the trapezium is ${area} cm², one parallel side is ${a} cm and its height is given on the figure. What is the other parallel side?`,
        String(b),
        `ऊँचाई आकृति से ${h} सेमी है। दूसरी भुजा = 2 × ${area} ÷ ${h} − ${a} = ${b} सेमी।`,
        `Height from the figure is ${h} cm. Other side = 2 × ${area} ÷ ${h} − ${a} = ${b} cm.`,
        { kind: "trapezium", labels: [`${a} सेमी`, "?", `${h} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]);
      return mk(topicId,
        `आकृति में वृत्त के व्यास का नाप आकृति पर दिया गया है। वृत्त का क्षेत्रफल कितना है? (π = 22/7)`,
        `The diameter of the circle is marked in the figure. What is its area? (π = 22/7)`,
        String(r2(PI * rad * rad)),
        `व्यास आकृति से ${2 * rad} सेमी है, त्रिज्या ${rad} सेमी। क्षेत्रफल = (22/7) × ${rad}² = ${r2(PI * rad * rad)} वर्ग सेमी।`,
        `Diameter from the figure is ${2 * rad} cm, so radius is ${rad} cm. Area = (22/7) × ${rad}² = ${r2(PI * rad * rad)} cm².`,
        { kind: "circle", labels: ["O", `${2 * rad} सेमी`] }); },
    (r) => { const s = ri(r, 7, 16), p = 4 * s;
      return mk(topicId,
        `आकृति में वर्ग का परिमाप ${p} सेमी दिया गया है और भुजा का नाप आकृति पर पूछा गया है। वर्ग का क्षेत्रफल कितना है?`,
        `In the figure, the perimeter of the square is ${p} cm and the side is asked on the figure. What is the area of the square?`,
        String(s * s),
        `भुजा = ${p} ÷ 4 = ${s} सेमी। क्षेत्रफल = ${s}² = ${s * s} वर्ग सेमी।`,
        `Side = ${p} ÷ 4 = ${s} cm. Area = ${s}² = ${s * s} cm².`,
        { kind: "square", labels: ["A", "B", "C", "D", "?", ""] }); },
  ];
  if (/perimeter and area/i.test(sub))
    return [...perim, ...area.slice(0, 3), ...areaExtra];
  if (/perimeter/i.test(sub)) return [...perim, areaExtra[3], areaExtra[7]];
  if (/counting squares/i.test(sub)) return area.filter((_, i) => i === 8);
  if (/rectangle and square/i.test(sub))
    return [...area.slice(0, 2), ...perim.slice(0, 2), area[9], area[11],
      areaExtra[0], areaExtra[3], areaExtra[4], areaExtra[7]];
  if (/parallelogram/i.test(sub)) return [area[3], area[2], area[10], areaExtra[2], areaExtra[1]];
  if (/trapezium|quadrilateral|polygon/i.test(sub))
    return [area[4], area[7], area[3], area[2], areaExtra[5], areaExtra[2]];
  if (/circle|circumference/i.test(sub)) return [area[5], area[6], areaExtra[6]];
  if (/triangle/i.test(sub)) return [area[2], area[10], perim[2], areaExtra[1]];
  return [...area, ...perim, ...areaExtra];
}

// --- Ghan / ghanabh --------------------------------------------
function cuboidCubeTemplates(topicId: string, sub: string,
  only?: "cube" | "cuboid"): FigureTemplate[] {
  const cuboid: FigureTemplate[] = [
    (r) => { const l = ri(r, 8, 16), w = ri(r, 4, 9), h = ri(r, 3, 8);
      return mk(topicId,
        `आकृति में घनाभ की लंबाई ${l} सेमी और चौड़ाई ${w} सेमी दी गई है, ऊँचाई का नाप आकृति पर है। घनाभ का आयतन कितना है?`,
        `In the figure, the cuboid has length ${l} cm and breadth ${w} cm, and its height is marked on the figure. What is its volume?`,
        String(l * w * h),
        `ऊँचाई आकृति से ${h} सेमी है। आयतन = ${l} × ${w} × ${h} = ${l * w * h} घन सेमी।`,
        `Height from the figure is ${h} cm. Volume = ${l} × ${w} × ${h} = ${l * w * h} cm³.`,
        { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${w} सेमी`] }); },
    (r) => { const l = ri(r, 7, 14), w = ri(r, 4, 8), h = ri(r, 3, 7);
      const tsa = 2 * (l * w + w * h + h * l);
      return mk(topicId,
        `आकृति में घनाभ की लंबाई ${l} सेमी और ऊँचाई ${h} सेमी है, चौड़ाई का नाप आकृति पर दिया गया है। घनाभ का कुल पृष्ठ क्षेत्रफल कितना है?`,
        `In the figure, the cuboid has length ${l} cm and height ${h} cm, and its breadth is marked on the figure. What is its total surface area?`,
        String(tsa),
        `चौड़ाई आकृति से ${w} सेमी है। कुल पृष्ठ = 2(${l}×${w} + ${w}×${h} + ${h}×${l}) = ${tsa} वर्ग सेमी।`,
        `Breadth from the figure is ${w} cm. Total surface area = 2(${l}×${w}+${w}×${h}+${h}×${l}) = ${tsa} cm².`,
        { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${w} सेमी`] }); },
    (r) => { const l = ri(r, 6, 13), w = ri(r, 3, 8), h = ri(r, 4, 9);
      return mk(topicId,
        `आकृति में घनाभ की चौड़ाई ${w} सेमी और ऊँचाई ${h} सेमी दी गई है, लंबाई आकृति पर लिखी है। घनाभ का पार्श्व पृष्ठ क्षेत्रफल कितना है?`,
        `In the figure, the cuboid has breadth ${w} cm and height ${h} cm, and its length is written on the figure. What is its lateral surface area?`,
        String(2 * h * (l + w)),
        `लंबाई आकृति से ${l} सेमी है। पार्श्व पृष्ठ = 2 × ${h} × (${l} + ${w}) = ${2 * h * (l + w)} वर्ग सेमी।`,
        `Length from the figure is ${l} cm. Lateral surface area = 2 × ${h} × (${l}+${w}) = ${2 * h * (l + w)} cm².`,
        { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${w} सेमी`] }); },
    (r) => { const l = ri(r, 5, 12), w = ri(r, 3, 7), h = ri(r, 2, 6);
      return mk(topicId,
        `आकृति में घनाभ की लंबाई ${l} सेमी और चौड़ाई ${w} सेमी है, ऊँचाई का नाप आकृति पर है। तार से इस घनाभ का ढाँचा बनाने में कितना तार लगेगा?`,
        `In the figure, the cuboid has length ${l} cm and breadth ${w} cm, and its height is marked on the figure. How much wire is needed to make its frame?`,
        String(4 * (l + w + h)),
        `ऊँचाई आकृति से ${h} सेमी है। सभी कोरौं का योग = 4(${l} + ${w} + ${h}) = ${4 * (l + w + h)} सेमी तार।`,
        `Height from the figure is ${h} cm. Sum of all edges = 4(${l}+${w}+${h}) = ${4 * (l + w + h)} cm of wire.`,
        { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${w} सेमी`] }); },
    (r) => { const l = ri(r, 4, 9), w = ri(r, 3, 6), h = ri(r, 2, 5);
      return mk(topicId,
        `आकृति में टंकी की लंबाई ${l} मीटर और चौड़ाई ${w} मीटर दी गई है, गहराई का नाप आकृति पर है। टंकी में कितने लीटर पानी आएगा?`,
        `In the figure, the tank has length ${l} m and breadth ${w} m, and its depth is marked on the figure. How many litres of water will it hold?`,
        String(l * w * h * 1000),
        `गहराई आकृति से ${h} मीटर है। आयतन = ${l} × ${w} × ${h} = ${l * w * h} घन मीटर = ${l * w * h * 1000} लीटर।`,
        `Depth from the figure is ${h} m. Volume = ${l} × ${w} × ${h} = ${l * w * h} m³ = ${l * w * h * 1000} litres.`,
        { kind: "cuboid", labels: [`${l} मीटर`, `${h} मीटर`, `${w} मीटर`] }); },
    (r) => { const l = ri(r, 8, 15), w = ri(r, 4, 8), h = ri(r, 3, 6);
      const open = l * w + 2 * h * (l + w);
      return mk(topicId,
        `आकृति में ऊपर से खुले डिब्बे की लंबाई ${l} सेमी और ऊँचाई ${h} सेमी है, चौड़ाई आकृति पर दी गई है। डिब्बा बनाने में कितनी गत्ते की शीट लगेगी?`,
        `In the figure, the open-top box has length ${l} cm and height ${h} cm, and its breadth is given on the figure. How much cardboard sheet is needed to make it?`,
        String(open),
        `चौड़ाई आकृति से ${w} सेमी है। शीट = तल + चार दीवारें = ${l * w} + 2×${h}×(${l}+${w}) = ${open} वर्ग सेमी।`,
        `Breadth from the figure is ${w} cm. Sheet = base + four walls = ${l * w} + 2×${h}×(${l}+${w}) = ${open} cm².`,
        { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${w} सेमी`] }); },
    (r) => { const l = ri(r, 9, 18), w = ri(r, 5, 10), h = ri(r, 3, 7), rate = pick(r, [2, 5]);
      return mk(topicId,
        `आकृति में कमरे की लंबाई ${l} मीटर और चौड़ाई ${w} मीटर है, ऊँचाई का नाप आकृति पर दिया गया है। ${rate} रुपये प्रति वर्ग मीटर की दर से चारों दीवारों पर रंग करने का खर्च कितना होगा?`,
        `In the figure, the room has length ${l} m and breadth ${w} m, and its height is marked on the figure. What is the cost of painting the four walls at Rs ${rate} per square metre?`,
        String(2 * h * (l + w) * rate),
        `ऊँचाई आकृति से ${h} मीटर है। दीवारों का क्षेत्रफल = 2×${h}×(${l}+${w}) = ${2 * h * (l + w)} वर्ग मीटर, खर्च = ${2 * h * (l + w)} × ${rate} = ${2 * h * (l + w) * rate} रुपये।`,
        `Height from the figure is ${h} m. Wall area = 2×${h}×(${l}+${w}) = ${2 * h * (l + w)} m², cost = Rs ${2 * h * (l + w) * rate}.`,
        { kind: "cuboid", labels: [`${l} मीटर`, `${h} मीटर`, `${w} मीटर`] }); },
    (r) => { const o = pick(r, [{ l: 3, w: 4, h: 12 }, { l: 2, w: 3, h: 6 },
        { l: 4, w: 4, h: 7 }, { l: 6, w: 6, h: 7 }, { l: 2, w: 6, h: 9 }]);
      const dg = Math.round(Math.sqrt(o.l ** 2 + o.w ** 2 + o.h ** 2));
      return mk(topicId,
        `आकृति में घनाभ की लंबाई ${o.l} सेमी और चौड़ाई ${o.w} सेमी दी गई है, ऊँचाई आकृति पर लिखी है। घनाभ के विकर्ण की लंबाई कितनी है?`,
        `In the figure, the cuboid has length ${o.l} cm and breadth ${o.w} cm, and its height is written on the figure. What is the length of its diagonal?`,
        String(dg),
        `ऊँचाई आकृति से ${o.h} सेमी है। विकर्ण = √(${o.l}² + ${o.w}² + ${o.h}²) = ${dg} सेमी।`,
        `Height from the figure is ${o.h} cm. Diagonal = √(${o.l}²+${o.w}²+${o.h}²) = ${dg} cm.`,
        { kind: "cuboid", labels: [`${o.l} सेमी`, `${o.h} सेमी`, `${o.w} सेमी`] }); },
  ];
  const cube: FigureTemplate[] = [
    (r) => { const s = ri(r, 4, 13);
      return mk(topicId,
        `आकृति में घन की भुजा का नाप आकृति पर दिया गया है। घन का आयतन कितना है?`,
        `The edge of the cube is marked in the figure. What is the volume of the cube?`,
        String(s ** 3),
        `भुजा आकृति से ${s} सेमी है। आयतन = ${s}³ = ${s ** 3} घन सेमी।`,
        `Edge from the figure is ${s} cm. Volume = ${s}³ = ${s ** 3} cm³.`,
        { kind: "cube", labels: [`${s} सेमी`, "", ""] }); },
    (r) => { const s = ri(r, 5, 14);
      return mk(topicId,
        `आकृति में घन की भुजा आकृति पर लिखी है। घन का कुल पृष्ठ क्षेत्रफल कितना होगा?`,
        `The edge of the cube is written on the figure. What is its total surface area?`,
        String(6 * s * s),
        `भुजा आकृति से ${s} सेमी है। कुल पृष्ठ = 6 × ${s}² = ${6 * s * s} वर्ग सेमी।`,
        `Edge from the figure is ${s} cm. Total surface area = 6 × ${s}² = ${6 * s * s} cm².`,
        { kind: "cube", labels: [`${s} सेमी`, "", ""] }); },
    (r) => { const s = ri(r, 4, 12);
      return mk(topicId,
        `आकृति में घन की भुजा का नाप आकृति पर है। घन का पार्श्व पृष्ठ क्षेत्रफल कितना है?`,
        `The edge of the cube is marked on the figure. What is its lateral surface area?`,
        String(4 * s * s),
        `भुजा आकृति से ${s} सेमी है। पार्श्व पृष्ठ = 4 × ${s}² = ${4 * s * s} वर्ग सेमी।`,
        `Edge from the figure is ${s} cm. Lateral surface area = 4 × ${s}² = ${4 * s * s} cm².`,
        { kind: "cube", labels: [`${s} सेमी`, "", ""] }); },
    (r) => { const s = ri(r, 3, 11);
      return mk(topicId,
        `आकृति में घन की भुजा आकृति पर दी गई है। घन की सभी कोरौं की लंबाइयों का योग कितना है?`,
        `The edge of the cube is given on the figure. What is the sum of the lengths of all its edges?`,
        String(12 * s),
        `भुजा आकृति से ${s} सेमी है। 12 कोरौं का योग = 12 × ${s} = ${12 * s} सेमी।`,
        `Edge from the figure is ${s} cm. Sum of 12 edges = 12 × ${s} = ${12 * s} cm.`,
        { kind: "cube", labels: [`${s} सेमी`, "", ""] }); },
    (r) => { const s = ri(r, 4, 10), rate = pick(r, [2, 5]);
      return mk(topicId,
        `आकृति में घन की भुजा का नाप आकृति पर है। ${rate} रुपये प्रति वर्ग सेमी की दर से घन के बाहर रंग करने का खर्च कितना होगा?`,
        `The edge of the cube is marked on the figure. What is the cost of painting the outside of the cube at Rs ${rate} per square centimetre?`,
        String(6 * s * s * rate),
        `भुजा आकृति से ${s} सेमी है। कुल पृष्ठ = ${6 * s * s} वर्ग सेमी, खर्च = ${6 * s * s} × ${rate} = ${6 * s * s * rate} रुपये।`,
        `Edge from the figure is ${s} cm. Total surface area = ${6 * s * s} cm², cost = Rs ${6 * s * s * rate}.`,
        { kind: "cube", labels: [`${s} सेमी`, "", ""] }); },
    (r) => { const s = ri(r, 5, 12), n = ri(r, 3, 6);
      return mk(topicId,
        `आकृति में घन की भुजा आकृति पर लिखी है। ऐसे ${n} घनों का कुल आयतन कितना होगा?`,
        `The edge of the cube is written on the figure. What is the total volume of ${n} such cubes?`,
        String(n * s ** 3),
        `भुजा आकृति से ${s} सेमी है। एक घन का आयतन ${s ** 3} घन सेमी, ${n} घनों का = ${n * s ** 3} घन सेमी।`,
        `Edge from the figure is ${s} cm. One cube has volume ${s ** 3} cm³, so ${n} cubes have ${n * s ** 3} cm³.`,
        { kind: "cube", labels: [`${s} सेमी`, "", ""] }); },
  ];
  const cuboidExtra: FigureTemplate[] = [
    (r) => { const l = ri(r, 7, 14), w = ri(r, 4, 8), h = ri(r, 3, 7), rate = pick(r, [2, 5]);
      const tsa = 2 * (l * w + w * h + h * l);
      return mk(topicId,
        `आकृति में घनाभ की लंबाई ${l} सेमी और चौड़ाई ${w} सेमी दी गई है, ऊँचाई का नाप आकृति पर है। ${rate} रुपये प्रति वर्ग सेमी की दर से घनाभ के कुल पृष्ठ पर रंग करने का खर्च कितना होगा?`,
        `In the figure, the cuboid has length ${l} cm and breadth ${w} cm, and its height is marked on the figure. What is the cost of painting its total surface at Rs ${rate} per square centimetre?`,
        String(tsa * rate),
        `ऊँचाई आकृति से ${h} सेमी है। कुल पृष्ठ = ${tsa} वर्ग सेमी, खर्च = ${tsa} × ${rate} = ${tsa * rate} रुपये।`,
        `Height from the figure is ${h} cm. Total surface area = ${tsa} cm², cost = Rs ${tsa * rate}.`,
        { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${w} सेमी`] }); },
    (r) => { const l = ri(r, 6, 13), w = ri(r, 3, 8), h = ri(r, 3, 7), v = l * w * h;
      return mk(topicId,
        `आकृति में घनाभ का आयतन ${v} घन सेमी दिया गया है, लंबाई ${l} सेमी है और चौड़ाई का नाप आकृति पर है। घनाभ की ऊँचाई कितनी है?`,
        `In the figure, the volume of the cuboid is ${v} cm³, its length is ${l} cm and its breadth is marked on the figure. What is its height?`,
        String(h),
        `चौड़ाई आकृति से ${w} सेमी है। ऊँचाई = ${v} ÷ (${l} × ${w}) = ${h} सेमी।`,
        `Breadth from the figure is ${w} cm. Height = ${v} ÷ (${l} × ${w}) = ${h} cm.`,
        { kind: "cuboid", labels: [`${l} सेमी`, "?", `${w} सेमी`] }); },
    (r) => { const s = ri(r, 4, 11), rate = pick(r, [2, 5]);
      return mk(topicId,
        `आकृति में घन की भुजा का नाप आकृति पर है। ${rate} रुपये प्रति वर्ग सेमी की दर से घन के पार्श्व पृष्ठ पर रंग करने का खर्च कितना होगा?`,
        `The edge of the cube is marked on the figure. What is the cost of painting its lateral surface at Rs ${rate} per square centimetre?`,
        String(4 * s * s * rate),
        `भुजा आकृति से ${s} सेमी है। पार्श्व पृष्ठ = ${4 * s * s} वर्ग सेमी, खर्च = ${4 * s * s * rate} रुपये।`,
        `Edge from the figure is ${s} cm. Lateral surface area = ${4 * s * s} cm², cost = Rs ${4 * s * s * rate}.`,
        { kind: "cube", labels: [`${s} सेमी`, "", ""] }); },
    (r) => { const l = ri(r, 5, 11), w = ri(r, 3, 7), h = ri(r, 2, 6), n = ri(r, 3, 6);
      return mk(topicId,
        `आकृति में घनाभ की लंबाई ${l} सेमी और ऊँचाई ${h} सेमी दी गई है, चौड़ाई आकृति पर लिखी है। ऐसे ${n} घनाभों का कुल आयतन कितना होगा?`,
        `In the figure, the cuboid has length ${l} cm and height ${h} cm, and its breadth is written on the figure. What is the total volume of ${n} such cuboids?`,
        String(n * l * w * h),
        `चौड़ाई आकृति से ${w} सेमी है। एक घनाभ का आयतन ${l * w * h} घन सेमी, ${n} का = ${n * l * w * h} घन सेमी।`,
        `Breadth from the figure is ${w} cm. One cuboid has volume ${l * w * h} cm³, so ${n} have ${n * l * w * h} cm³.`,
        { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${w} सेमी`] }); },
  ];
  if (only === "cube") return [...cube, cuboidExtra[2]];
  if (only === "cuboid") return [...cuboid, cuboidExtra[0], cuboidExtra[1], cuboidExtra[3]];
  if (/surface area of cuboid/i.test(sub))
    return [cuboid[1], cuboid[2], cuboid[5], cuboid[6], cuboidExtra[0]];
  if (/surface area of cube/i.test(sub))
    return [cube[1], cube[2], cube[4], cuboidExtra[2]];
  if (/^volume$/i.test(sub.trim()))
    return [cuboid[0], cube[0], cuboid[4], cube[5], cuboidExtra[1], cuboidExtra[3]];
  return [...cuboid, ...cube, ...cuboidExtra];
}

// --- Belan / shanku / gola --------------------------------------
function cylinderTemplates(topicId: string, sub: string): FigureTemplate[] {
  const all: FigureTemplate[] = [
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 6, 18);
      return mk(topicId,
        `आकृति में बेलन की ऊँचाई ${h} सेमी दी गई है और त्रिज्या का नाप आकृति पर है। बेलन का आयतन कितना है? (π = 22/7)`,
        `In the figure, the cylinder has height ${h} cm and its radius is marked on the figure. What is its volume? (π = 22/7)`,
        String(r2(PI * rad * rad * h)),
        `त्रिज्या आकृति से ${rad} सेमी है। आयतन = (22/7) × ${rad}² × ${h} = ${r2(PI * rad * rad * h)} घन सेमी।`,
        `Radius from the figure is ${rad} cm. Volume = (22/7) × ${rad}² × ${h} = ${r2(PI * rad * rad * h)} cm³.`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 5, 16);
      return mk(topicId,
        `आकृति में बेलन की त्रिज्या ${rad} सेमी है और ऊँचाई का नाप आकृति पर दिया गया है। बेलन का वक्र पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `In the figure, the cylinder has radius ${rad} cm and its height is marked on the figure. What is its curved surface area? (π = 22/7)`,
        String(r2(2 * PI * rad * h)),
        `ऊँचाई आकृति से ${h} सेमी है। वक्र पृष्ठ = 2 × (22/7) × ${rad} × ${h} = ${r2(2 * PI * rad * h)} वर्ग सेमी।`,
        `Height from the figure is ${h} cm. Curved surface area = 2 × (22/7) × ${rad} × ${h} = ${r2(2 * PI * rad * h)} cm².`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 6, 15);
      return mk(topicId,
        `आकृति में बंद बेलन की ऊँचाई ${h} सेमी दी गई है, त्रिज्या आकृति पर लिखी है। बेलन का कुल पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `In the figure, the closed cylinder has height ${h} cm and its radius is written on the figure. What is its total surface area? (π = 22/7)`,
        String(r2(2 * PI * rad * (rad + h))),
        `त्रिज्या आकृति से ${rad} सेमी है। कुल पृष्ठ = 2 × (22/7) × ${rad} × (${rad} + ${h}) = ${r2(2 * PI * rad * (rad + h))} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Total surface area = 2 × (22/7) × ${rad} × (${rad}+${h}) = ${r2(2 * PI * rad * (rad + h))} cm².`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 10, 25);
      return mk(topicId,
        `आकृति में बेलनाकार टंकी की ऊँचाई ${h} सेमी है और त्रिज्या का नाप आकृति पर है। टंकी में कितने लीटर पानी आएगा? (π = 22/7)`,
        `In the figure, the cylindrical tank has height ${h} cm and its radius is marked on the figure. How many litres of water will it hold? (π = 22/7)`,
        String(r2(PI * rad * rad * h / 1000)),
        `त्रिज्या आकृति से ${rad} सेमी है। आयतन = (22/7) × ${rad}² × ${h} घन सेमी = ${r2(PI * rad * rad * h / 1000)} लीटर।`,
        `Radius from the figure is ${rad} cm. Volume = (22/7) × ${rad}² × ${h} cm³ = ${r2(PI * rad * rad * h / 1000)} litres.`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 6, 14), rate = pick(r, [2, 5]);
      return mk(topicId,
        `आकृति में बेलनाकार खंभे की त्रिज्या ${rad} सेमी दी गई है, ऊँचाई आकृति पर लिखी है। ${rate} रुपये प्रति वर्ग सेमी की दर से खंभे के वक्र पृष्ठ पर रंग करने का खर्च कितना होगा? (π = 22/7)`,
        `In the figure, the cylindrical pillar has radius ${rad} cm and its height is written on the figure. What is the cost of painting its curved surface at Rs ${rate} per square centimetre? (π = 22/7)`,
        String(r2(2 * PI * rad * h * rate)),
        `ऊँचाई आकृति से ${h} सेमी है। वक्र पृष्ठ = ${r2(2 * PI * rad * h)} वर्ग सेमी, खर्च = ${r2(2 * PI * rad * h)} × ${rate} = ${r2(2 * PI * rad * h * rate)} रुपये।`,
        `Height from the figure is ${h} cm. Curved surface area = ${r2(2 * PI * rad * h)} cm², cost = Rs ${r2(2 * PI * rad * h * rate)}.`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 8, 20);
      return mk(topicId,
        `आकृति में बेलन की त्रिज्या आकृति पर दी गई है और ऊँचाई ${h} सेमी है। बेलन के आधार का क्षेत्रफल कितना है? (π = 22/7)`,
        `In the figure, the radius of the cylinder is given on the figure and its height is ${h} cm. What is the area of its base? (π = 22/7)`,
        String(r2(PI * rad * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। आधार का क्षेत्रफल = (22/7) × ${rad}² = ${r2(PI * rad * rad)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Base area = (22/7) × ${rad}² = ${r2(PI * rad * rad)} cm².`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 6, 16), n = ri(r, 3, 6);
      return mk(topicId,
        `आकृति में बेलन की ऊँचाई ${h} सेमी है, त्रिज्या का नाप आकृति पर दिया गया है। ऐसे ${n} बेलनों का कुल आयतन कितना होगा? (π = 22/7)`,
        `In the figure, the cylinder has height ${h} cm and its radius is marked on the figure. What is the total volume of ${n} such cylinders? (π = 22/7)`,
        String(r2(n * PI * rad * rad * h)),
        `त्रिज्या आकृति से ${rad} सेमी है। एक बेलन का आयतन ${r2(PI * rad * rad * h)} घन सेमी, ${n} का = ${r2(n * PI * rad * rad * h)} घन सेमी।`,
        `Radius from the figure is ${rad} cm. One cylinder has volume ${r2(PI * rad * rad * h)} cm³, so ${n} have ${r2(n * PI * rad * rad * h)} cm³.`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 5, 13);
      const open = r2(2 * PI * rad * h + PI * rad * rad);
      return mk(topicId,
        `आकृति में ऊपर से खुली बेलनाकार बाल्टी की ऊँचाई ${h} सेमी दी गई है, त्रिज्या आकृति पर है। बाल्टी बनाने में कितनी चादर लगेगी? (π = 22/7)`,
        `In the figure, the open-top cylindrical bucket has height ${h} cm and its radius is on the figure. How much sheet is needed to make it? (π = 22/7)`,
        String(open),
        `त्रिज्या आकृति से ${rad} सेमी है। चादर = वक्र पृष्ठ + तल = 2×(22/7)×${rad}×${h} + (22/7)×${rad}² = ${open} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Sheet = curved surface + base = ${open} cm².`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), len = ri(r, 20, 40);
      return mk(topicId,
        `आकृति में सड़क बनाने वाले बेलनाकार रोलर की लंबाई ${len} सेमी दी गई है और त्रिज्या का नाप आकृति पर है। रोलर के एक चक्कर में कितना क्षेत्रफल समतल होगा? (π = 22/7)`,
        `In the figure, the cylindrical road roller has length ${len} cm and its radius is marked on the figure. What area will it level in one revolution? (π = 22/7)`,
        String(r2(2 * PI * rad * len)),
        `त्रिज्या आकृति से ${rad} सेमी है। एक चक्कर का क्षेत्रफल = वक्र पृष्ठ = 2 × (22/7) × ${rad} × ${len} = ${r2(2 * PI * rad * len)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Area in one revolution = curved surface area = 2 × (22/7) × ${rad} × ${len} = ${r2(2 * PI * rad * len)} cm².`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${len} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), len = ri(r, 10, 22);
      return mk(topicId,
        `आकृति में बेलनाकार पाइप की लंबाई ${len} सेमी है, त्रिज्या आकृति पर लिखी है। पाइप के अंदर की जगह का आयतन कितना है? (π = 22/7)`,
        `In the figure, the cylindrical pipe has length ${len} cm and its radius is written on the figure. What is the volume of the space inside the pipe? (π = 22/7)`,
        String(r2(PI * rad * rad * len)),
        `त्रिज्या आकृति से ${rad} सेमी है। आयतन = (22/7) × ${rad}² × ${len} = ${r2(PI * rad * rad * len)} घन सेमी।`,
        `Radius from the figure is ${rad} cm. Volume = (22/7) × ${rad}² × ${len} = ${r2(PI * rad * rad * len)} cm³.`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${len} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]);
      return mk(topicId,
        `आकृति में बेलन के आधार की त्रिज्या का नाप आकृति पर दिया गया है। आधार की परिधि कितनी है? (π = 22/7)`,
        `The base radius of the cylinder is marked in the figure. What is the circumference of its base? (π = 22/7)`,
        String(r2(2 * PI * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। परिधि = 2 × (22/7) × ${rad} = ${r2(2 * PI * rad)} सेमी।`,
        `Radius from the figure is ${rad} cm. Circumference = 2 × (22/7) × ${rad} = ${r2(2 * PI * rad)} cm.`,
        { kind: "cylinder", labels: [`${rad} सेमी`, ""] }); },
    (r) => { const rad = ri(r, 4, 13);
      return mk(topicId,
        `आकृति में बेलन के आधार की त्रिज्या आकृति पर लिखी है। आधार का व्यास कितना है?`,
        `The base radius of the cylinder is written on the figure. What is the diameter of its base?`,
        String(2 * rad),
        `त्रिज्या आकृति से ${rad} सेमी है। व्यास = 2 × ${rad} = ${2 * rad} सेमी।`,
        `Radius from the figure is ${rad} cm. Diameter = 2 × ${rad} = ${2 * rad} cm.`,
        { kind: "cylinder", labels: [`${rad} सेमी`, ""] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 10, 20);
      return mk(topicId,
        `आकृति में दो एक जैसी बेलनाकार टंकियों में से एक की ऊँचाई ${h} सेमी है, त्रिज्या का नाप आकृति पर दिया गया है। दोनों टंकियों में कुल कितने लीटर पानी आएगा? (π = 22/7)`,
        `In the figure, one of two identical cylindrical tanks has height ${h} cm and its radius is marked on the figure. How many litres will both tanks hold in all? (π = 22/7)`,
        String(r2(2 * PI * rad * rad * h / 1000)),
        `त्रिज्या आकृति से ${rad} सेमी है। एक टंकी ${r2(PI * rad * rad * h / 1000)} लीटर, दोनों = ${r2(2 * PI * rad * rad * h / 1000)} लीटर।`,
        `Radius from the figure is ${rad} cm. One tank holds ${r2(PI * rad * rad * h / 1000)} litres, so both hold ${r2(2 * PI * rad * rad * h / 1000)} litres.`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
  ];
  const cylExtra: FigureTemplate[] = [
    (r) => { const outer = pick(r, [14, 21]), inner = 7, h = ri(r, 8, 18);
      const vol = r2(PI * (outer * outer - inner * inner) * h);
      return mk(topicId,
        `आकृति में खोखले बेलन की बाहरी त्रिज्या का नाप आकृति पर दिया गया है, अंदर की त्रिज्या ${inner} सेमी और ऊँचाई ${h} सेमी है। खोखले बेलन में लगे पदार्थ का आयतन कितना है? (π = 22/7)`,
        `In the figure, the outer radius of the hollow cylinder is marked on the figure, its inner radius is ${inner} cm and height is ${h} cm. What is the volume of the material in it? (π = 22/7)`,
        String(vol),
        `बाहरी त्रिज्या आकृति से ${outer} सेमी है। आयतन = (22/7) × (${outer}² − ${inner}²) × ${h} = ${vol} घन सेमी।`,
        `Outer radius from the figure is ${outer} cm. Volume = (22/7) × (${outer}²−${inner}²) × ${h} = ${vol} cm³.`,
        { kind: "cylinder", labels: [`${outer} सेमी`, `${h} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 6, 14), rate = pick(r, [2, 5]);
      const tsa = r2(2 * PI * rad * (rad + h));
      return mk(topicId,
        `आकृति में बंद बेलनाकार डिब्बे की ऊँचाई ${h} सेमी दी गई है, त्रिज्या आकृति पर लिखी है। ${rate} रुपये प्रति वर्ग सेमी की दर से डिब्बे के कुल पृष्ठ पर रंग करने का खर्च कितना होगा? (π = 22/7)`,
        `In the figure, the closed cylindrical box has height ${h} cm and its radius is written on the figure. What is the cost of painting its total surface at Rs ${rate} per square centimetre? (π = 22/7)`,
        String(r2(tsa * rate)),
        `त्रिज्या आकृति से ${rad} सेमी है। कुल पृष्ठ = ${tsa} वर्ग सेमी, खर्च = ${tsa} × ${rate} = ${r2(tsa * rate)} रुपये।`,
        `Radius from the figure is ${rad} cm. Total surface area = ${tsa} cm², cost = Rs ${r2(tsa * rate)}.`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 10, 22);
      return mk(topicId,
        `आकृति में बेलनाकार टंकी आधी भरी है, उसकी ऊँचाई ${h} सेमी है और त्रिज्या का नाप आकृति पर दिया गया है। टंकी में कितने लीटर पानी है? (π = 22/7)`,
        `In the figure, the cylindrical tank is half full, its height is ${h} cm and its radius is marked on the figure. How many litres of water are in it? (π = 22/7)`,
        String(r2(PI * rad * rad * h / 2000)),
        `त्रिज्या आकृति से ${rad} सेमी है। पूरी टंकी ${r2(PI * rad * rad * h / 1000)} लीटर, आधा पानी = ${r2(PI * rad * rad * h / 2000)} लीटर।`,
        `Radius from the figure is ${rad} cm. Full tank holds ${r2(PI * rad * rad * h / 1000)} litres, so half is ${r2(PI * rad * rad * h / 2000)} litres.`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
  ];
  if (/curved/i.test(sub)) return [all[1], all[4], all[7], all[8], all[2], all[10]];
  if (/total surface/i.test(sub)) return [all[2], all[1], all[7], all[4], all[5], all[11], cylExtra[1]];
  if (/volume/i.test(sub)) return [all[0], all[3], all[6], all[9], all[12], all[11], cylExtra[2]];
  if (/hollow/i.test(sub)) return [all[0], all[2], all[7], all[9], all[1], all[10], cylExtra[0]];
  return [...all, ...cylExtra];
}

function coneTemplates(topicId: string, sub: string): FigureTemplate[] {
  const slantPairs = [{ rad: 3, h: 4 }, { rad: 6, h: 8 }, { rad: 5, h: 12 },
    { rad: 7, h: 24 }, { rad: 9, h: 12 }, { rad: 8, h: 15 }];
  const all: FigureTemplate[] = [
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 9, 21);
      return mk(topicId,
        `आकृति में शंकु की ऊँचाई ${h} सेमी दी गई है और आधार की त्रिज्या का नाप आकृति पर है। शंकु का आयतन कितना है? (π = 22/7)`,
        `In the figure, the cone has height ${h} cm and its base radius is marked on the figure. What is its volume? (π = 22/7)`,
        String(r2(PI * rad * rad * h / 3)),
        `त्रिज्या आकृति से ${rad} सेमी है। आयतन = (1/3) × (22/7) × ${rad}² × ${h} = ${r2(PI * rad * rad * h / 3)} घन सेमी।`,
        `Radius from the figure is ${rad} cm. Volume = (1/3) × (22/7) × ${rad}² × ${h} = ${r2(PI * rad * rad * h / 3)} cm³.`,
        { kind: "cone", labels: [`${h} सेमी`, `${rad} सेमी`, ""] }); },
    (r) => { const o = pick(r, slantPairs);
      const l = Math.sqrt(o.rad ** 2 + o.h ** 2);
      return mk(topicId,
        `आकृति में शंकु की ऊँचाई ${o.h} सेमी है और त्रिज्या का नाप आकृति पर दिया गया है। शंकु की तिरछी ऊँचाई कितनी है?`,
        `In the figure, the cone has height ${o.h} cm and its radius is marked on the figure. What is its slant height?`,
        String(l),
        `त्रिज्या आकृति से ${o.rad} सेमी है। तिरछी ऊँचाई = √(${o.rad}² + ${o.h}²) = ${l} सेमी।`,
        `Radius from the figure is ${o.rad} cm. Slant height = √(${o.rad}²+${o.h}²) = ${l} cm.`,
        { kind: "cone", labels: [`${o.h} सेमी`, `${o.rad} सेमी`, "l = ?"] }); },
    (r) => { const o = pick(r, slantPairs.slice(1));
      const l = Math.sqrt(o.rad ** 2 + o.h ** 2);
      return mk(topicId,
        `आकृति में शंकु की ऊँचाई ${o.h} सेमी दी गई है, त्रिज्या आकृति पर लिखी है। शंकु का वक्र पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `In the figure, the cone has height ${o.h} cm and its radius is written on the figure. What is its curved surface area? (π = 22/7)`,
        String(r2(PI * o.rad * l)),
        `त्रिज्या आकृति से ${o.rad} सेमी है, तिरछी ऊँचाई ${l} सेमी। वक्र पृष्ठ = (22/7) × ${o.rad} × ${l} = ${r2(PI * o.rad * l)} वर्ग सेमी।`,
        `Radius from the figure is ${o.rad} cm and slant height is ${l} cm. Curved surface area = (22/7) × ${o.rad} × ${l} = ${r2(PI * o.rad * l)} cm².`,
        { kind: "cone", labels: [`${o.h} सेमी`, `${o.rad} सेमी`, ""] }); },
    (r) => { const o = pick(r, [{ rad: 7, h: 24 }, { rad: 6, h: 8 }, { rad: 5, h: 12 }]);
      const l = Math.sqrt(o.rad ** 2 + o.h ** 2);
      return mk(topicId,
        `आकृति में शंकु की तिरछी ऊँचाई ${l} सेमी है और त्रिज्या का नाप आकृति पर है। शंकु का कुल पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `In the figure, the cone has slant height ${l} cm and its radius is marked on the figure. What is its total surface area? (π = 22/7)`,
        String(r2(PI * o.rad * (o.rad + l))),
        `त्रिज्या आकृति से ${o.rad} सेमी है। कुल पृष्ठ = (22/7) × ${o.rad} × (${o.rad} + ${l}) = ${r2(PI * o.rad * (o.rad + l))} वर्ग सेमी।`,
        `Radius from the figure is ${o.rad} cm. Total surface area = (22/7) × ${o.rad} × (${o.rad}+${l}) = ${r2(PI * o.rad * (o.rad + l))} cm².`,
        { kind: "cone", labels: ["", `${o.rad} सेमी`, `${l} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 12, 24);
      return mk(topicId,
        `आकृति में शंकु के आकार के बर्तन की ऊँचाई ${h} सेमी है, त्रिज्या आकृति पर दी गई है। बर्तन में कितने लीटर पानी आएगा? (π = 22/7)`,
        `In the figure, the cone-shaped vessel has height ${h} cm and its radius is given on the figure. How many litres of water will it hold? (π = 22/7)`,
        String(r2(PI * rad * rad * h / 3 / 1000)),
        `त्रिज्या आकृति से ${rad} सेमी है। आयतन = (1/3)(22/7) × ${rad}² × ${h} घन सेमी = ${r2(PI * rad * rad * h / 3 / 1000)} लीटर।`,
        `Radius from the figure is ${rad} cm. Volume = (1/3)(22/7) × ${rad}² × ${h} cm³ = ${r2(PI * rad * rad * h / 3 / 1000)} litres.`,
        { kind: "cone", labels: [`${h} सेमी`, `${rad} सेमी`, ""] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 9, 18), n = ri(r, 3, 6);
      return mk(topicId,
        `आकृति में शंकु की ऊँचाई ${h} सेमी दी गई है और त्रिज्या का नाप आकृति पर है। ऐसे ${n} शंकुओं का कुल आयतन कितना होगा? (π = 22/7)`,
        `In the figure, the cone has height ${h} cm and its radius is marked on the figure. What is the total volume of ${n} such cones? (π = 22/7)`,
        String(r2(n * PI * rad * rad * h / 3)),
        `त्रिज्या आकृति से ${rad} सेमी है। एक शंकु का आयतन ${r2(PI * rad * rad * h / 3)} घन सेमी, ${n} का = ${r2(n * PI * rad * rad * h / 3)} घन सेमी।`,
        `Radius from the figure is ${rad} cm. One cone has volume ${r2(PI * rad * rad * h / 3)} cm³, so ${n} have ${r2(n * PI * rad * rad * h / 3)} cm³.`,
        { kind: "cone", labels: [`${h} सेमी`, `${rad} सेमी`, ""] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 10, 20);
      return mk(topicId,
        `आकृति में शंकु की त्रिज्या आकृति पर लिखी है और ऊँचाई ${h} सेमी है। शंकु के आधार का क्षेत्रफल कितना है? (π = 22/7)`,
        `In the figure, the radius of the cone is written on the figure and its height is ${h} cm. What is the area of its base? (π = 22/7)`,
        String(r2(PI * rad * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। आधार का क्षेत्रफल = (22/7) × ${rad}² = ${r2(PI * rad * rad)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Base area = (22/7) × ${rad}² = ${r2(PI * rad * rad)} cm².`,
        { kind: "cone", labels: [`${h} सेमी`, `${rad} सेमी`, ""] }); },
    (r) => { const o = pick(r, slantPairs);
      const l = Math.sqrt(o.rad ** 2 + o.h ** 2);
      return mk(topicId,
        `आकृति में शंकु की तिरछी ऊँचाई ${l} सेमी दी गई है और त्रिज्या का नाप आकृति पर है। शंकु की ऊँचाई कितनी है?`,
        `In the figure, the cone has slant height ${l} cm and its radius is marked on the figure. What is its height?`,
        String(o.h),
        `त्रिज्या आकृति से ${o.rad} सेमी है। ऊँचाई = √(${l}² − ${o.rad}²) = ${o.h} सेमी।`,
        `Radius from the figure is ${o.rad} cm. Height = √(${l}²−${o.rad}²) = ${o.h} cm.`,
        { kind: "cone", labels: ["h = ?", `${o.rad} सेमी`, `${l} सेमी`] }); },
    (r) => { const o = pick(r, [{ rad: 7, h: 24 }, { rad: 6, h: 8 }]);
      const l = Math.sqrt(o.rad ** 2 + o.h ** 2), rate = pick(r, [2, 5]);
      return mk(topicId,
        `आकृति में शंकु के आकार की टोपी की ऊँचाई ${o.h} सेमी है, त्रिज्या आकृति पर दी गई है। ${rate} रुपये प्रति वर्ग सेमी की दर से टोपी के वक्र पृष्ठ पर रंग करने का खर्च कितना होगा? (π = 22/7)`,
        `In the figure, the cone-shaped cap has height ${o.h} cm and its radius is given on the figure. What is the cost of painting its curved surface at Rs ${rate} per square centimetre? (π = 22/7)`,
        String(r2(PI * o.rad * l * rate)),
        `त्रिज्या आकृति से ${o.rad} सेमी है, तिरछी ऊँचाई ${l} सेमी। वक्र पृष्ठ = ${r2(PI * o.rad * l)} वर्ग सेमी, खर्च = ${r2(PI * o.rad * l * rate)} रुपये।`,
        `Radius from the figure is ${o.rad} cm and slant height is ${l} cm. Curved surface area = ${r2(PI * o.rad * l)} cm², cost = Rs ${r2(PI * o.rad * l * rate)}.`,
        { kind: "cone", labels: [`${o.h} सेमी`, `${o.rad} सेमी`, ""] }); },
    (r) => { const rad = pick(r, [3, 6, 7]), h = ri(r, 8, 16), n = ri(r, 4, 9);
      return mk(topicId,
        `आकृति में आइसक्रीम शंकु की ऊँचाई ${h} सेमी है और त्रिज्या का नाप आकृति पर दिया गया है। ऐसे ${n} शंकुओं में कुल कितनी आइसक्रीम आएगी? (π = 22/7)`,
        `In the figure, the ice-cream cone has height ${h} cm and its radius is marked on the figure. How much ice cream will ${n} such cones hold in all? (π = 22/7)`,
        String(r2(n * PI * rad * rad * h / 3)),
        `त्रिज्या आकृति से ${rad} सेमी है। एक शंकु का आयतन ${r2(PI * rad * rad * h / 3)} घन सेमी, ${n} का = ${r2(n * PI * rad * rad * h / 3)} घन सेमी।`,
        `Radius from the figure is ${rad} cm. One cone holds ${r2(PI * rad * rad * h / 3)} cm³, so ${n} hold ${r2(n * PI * rad * rad * h / 3)} cm³.`,
        { kind: "cone", labels: [`${h} सेमी`, `${rad} सेमी`, ""] }); },
    (r) => { const rad = pick(r, [7, 14, 21]);
      return mk(topicId,
        `आकृति में शंकु के आधार की त्रिज्या का नाप आकृति पर दिया गया है। आधार की परिधि कितनी है? (π = 22/7)`,
        `The base radius of the cone is marked in the figure. What is the circumference of its base? (π = 22/7)`,
        String(r2(2 * PI * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। परिधि = 2 × (22/7) × ${rad} = ${r2(2 * PI * rad)} सेमी।`,
        `Radius from the figure is ${rad} cm. Circumference = 2 × (22/7) × ${rad} = ${r2(2 * PI * rad)} cm.`,
        { kind: "cone", labels: ["", `${rad} सेमी`, ""] }); },
    (r) => { const rad = ri(r, 4, 13);
      return mk(topicId,
        `आकृति में शंकु के आधार की त्रिज्या आकृति पर लिखी है। आधार का व्यास कितना है?`,
        `The base radius of the cone is written on the figure. What is the diameter of its base?`,
        String(2 * rad),
        `त्रिज्या आकृति से ${rad} सेमी है। व्यास = 2 × ${rad} = ${2 * rad} सेमी।`,
        `Radius from the figure is ${rad} cm. Diameter = 2 × ${rad} = ${2 * rad} cm.`,
        { kind: "cone", labels: ["", `${rad} सेमी`, ""] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 9, 18);
      return mk(topicId,
        `आकृति में गेहूँ का ढेर शंकु के आकार का है, उसकी ऊँचाई ${h} मीटर दी गई है और त्रिज्या का नाप आकृति पर है। ढेर का आयतन कितना है? (π = 22/7)`,
        `In the figure, the heap of wheat is cone-shaped, its height is ${h} m and its radius is marked on the figure. What is the volume of the heap? (π = 22/7)`,
        String(r2(PI * rad * rad * h / 3)),
        `त्रिज्या आकृति से ${rad} मीटर है। आयतन = (1/3) × (22/7) × ${rad}² × ${h} = ${r2(PI * rad * rad * h / 3)} घन मीटर।`,
        `Radius from the figure is ${rad} m. Volume = (1/3) × (22/7) × ${rad}² × ${h} = ${r2(PI * rad * rad * h / 3)} m³.`,
        { kind: "cone", labels: [`${h} मीटर`, `${rad} मीटर`, ""] }); },
    (r) => { const o = pick(r, [{ rad: 7, h: 24 }, { rad: 6, h: 8 }]);
      const l = Math.sqrt(o.rad ** 2 + o.h ** 2);
      return mk(topicId,
        `आकृति में दो एक जैसी शंकु के आकार की टोपियों में से एक की ऊँचाई ${o.h} सेमी है, त्रिज्या आकृति पर दी गई है। दोनों टोपियों का कुल वक्र पृष्ठ क्षेत्रफल कितना होगा? (π = 22/7)`,
        `In the figure, one of two identical cone-shaped caps has height ${o.h} cm and its radius is given on the figure. What is the total curved surface area of both caps? (π = 22/7)`,
        String(r2(2 * PI * o.rad * l)),
        `त्रिज्या आकृति से ${o.rad} सेमी है, तिरछी ऊँचाई ${l} सेमी। एक टोपी का वक्र पृष्ठ ${r2(PI * o.rad * l)} वर्ग सेमी, दोनों का = ${r2(2 * PI * o.rad * l)} वर्ग सेमी।`,
        `Radius from the figure is ${o.rad} cm and slant height is ${l} cm. One cap has curved surface area ${r2(PI * o.rad * l)} cm², so both have ${r2(2 * PI * o.rad * l)} cm².`,
        { kind: "cone", labels: [`${o.h} सेमी`, `${o.rad} सेमी`, ""] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 12, 21);
      return mk(topicId,
        `आकृति में शंकु के आकार का बर्तन आधा भरा है, उसकी ऊँचाई ${h} सेमी दी गई है और त्रिज्या का नाप आकृति पर है। बर्तन में कितना पानी है? (π = 22/7)`,
        `In the figure, the cone-shaped vessel is half full, its height is ${h} cm and its radius is marked on the figure. How much water is in it? (π = 22/7)`,
        String(r2(PI * rad * rad * h / 6)),
        `त्रिज्या आकृति से ${rad} सेमी है। पूरा आयतन ${r2(PI * rad * rad * h / 3)} घन सेमी, आधा पानी = ${r2(PI * rad * rad * h / 6)} घन सेमी।`,
        `Radius from the figure is ${rad} cm. Full volume is ${r2(PI * rad * rad * h / 3)} cm³, so half is ${r2(PI * rad * rad * h / 6)} cm³.`,
        { kind: "cone", labels: [`${h} सेमी`, `${rad} सेमी`, ""] }); },
  ];
  if (/slant/i.test(sub)) return [all[1], all[7], all[2], all[3], all[8], all[13]];
  if (/curved/i.test(sub)) return [all[2], all[8], all[13], all[3], all[1]];
  if (/volume/i.test(sub)) return [all[0], all[4], all[5], all[9], all[12], all[14]];
  return all;
}

function sphereTemplates(topicId: string, sub: string): FigureTemplate[] {
  const all: FigureTemplate[] = [
    (r) => { const rad = pick(r, [7, 14, 21]);
      return mk(topicId,
        `आकृति में गोले की त्रिज्या का नाप आकृति पर दिया गया है। गोले का आयतन कितना है? (π = 22/7)`,
        `The radius of the sphere is marked in the figure. What is its volume? (π = 22/7)`,
        String(r2(4 * PI * rad ** 3 / 3)),
        `त्रिज्या आकृति से ${rad} सेमी है। आयतन = (4/3) × (22/7) × ${rad}³ = ${r2(4 * PI * rad ** 3 / 3)} घन सेमी।`,
        `Radius from the figure is ${rad} cm. Volume = (4/3) × (22/7) × ${rad}³ = ${r2(4 * PI * rad ** 3 / 3)} cm³.`,
        { kind: "sphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]);
      return mk(topicId,
        `आकृति में गोले की त्रिज्या आकृति पर लिखी है। गोले का पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `The radius of the sphere is written on the figure. What is its surface area? (π = 22/7)`,
        String(r2(4 * PI * rad * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। पृष्ठ क्षेत्रफल = 4 × (22/7) × ${rad}² = ${r2(4 * PI * rad * rad)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Surface area = 4 × (22/7) × ${rad}² = ${r2(4 * PI * rad * rad)} cm².`,
        { kind: "sphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]);
      return mk(topicId,
        `आकृति में अर्धगोले की त्रिज्या का नाप आकृति पर है। अर्धगोले का आयतन कितना है? (π = 22/7)`,
        `The radius of the hemisphere is marked on the figure. What is its volume? (π = 22/7)`,
        String(r2(2 * PI * rad ** 3 / 3)),
        `त्रिज्या आकृति से ${rad} सेमी है। आयतन = (2/3) × (22/7) × ${rad}³ = ${r2(2 * PI * rad ** 3 / 3)} घन सेमी।`,
        `Radius from the figure is ${rad} cm. Volume = (2/3) × (22/7) × ${rad}³ = ${r2(2 * PI * rad ** 3 / 3)} cm³.`,
        { kind: "hemisphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]);
      return mk(topicId,
        `आकृति में ठोस अर्धगोले की त्रिज्या आकृति पर दी गई है। अर्धगोले का कुल पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `The radius of the solid hemisphere is given on the figure. What is its total surface area? (π = 22/7)`,
        String(r2(3 * PI * rad * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। कुल पृष्ठ = 3 × (22/7) × ${rad}² = ${r2(3 * PI * rad * rad)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Total surface area = 3 × (22/7) × ${rad}² = ${r2(3 * PI * rad * rad)} cm².`,
        { kind: "hemisphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), n = ri(r, 3, 6);
      return mk(topicId,
        `आकृति में गोले की त्रिज्या का नाप आकृति पर दिया गया है। ऐसे ${n} गोलों का कुल पृष्ठ क्षेत्रफल कितना होगा? (π = 22/7)`,
        `The radius of the sphere is marked in the figure. What is the total surface area of ${n} such spheres? (π = 22/7)`,
        String(r2(n * 4 * PI * rad * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। एक गोले का पृष्ठ ${r2(4 * PI * rad * rad)} वर्ग सेमी, ${n} का = ${r2(n * 4 * PI * rad * rad)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. One sphere has surface area ${r2(4 * PI * rad * rad)} cm², so ${n} have ${r2(n * 4 * PI * rad * rad)} cm².`,
        { kind: "sphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), rate = pick(r, [2, 5]);
      return mk(topicId,
        `आकृति में गोले की त्रिज्या आकृति पर लिखी है। ${rate} रुपये प्रति वर्ग सेमी की दर से गोले के पृष्ठ पर रंग करने का खर्च कितना होगा? (π = 22/7)`,
        `The radius of the sphere is written on the figure. What is the cost of painting its surface at Rs ${rate} per square centimetre? (π = 22/7)`,
        String(r2(4 * PI * rad * rad * rate)),
        `त्रिज्या आकृति से ${rad} सेमी है। पृष्ठ क्षेत्रफल = ${r2(4 * PI * rad * rad)} वर्ग सेमी, खर्च = ${r2(4 * PI * rad * rad * rate)} रुपये।`,
        `Radius from the figure is ${rad} cm. Surface area = ${r2(4 * PI * rad * rad)} cm², cost = Rs ${r2(4 * PI * rad * rad * rate)}.`,
        { kind: "sphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]);
      return mk(topicId,
        `आकृति में अर्धगोले के आकार के कटोरे की त्रिज्या का नाप आकृति पर है। कटोरे में कितने लीटर पानी आएगा? (π = 22/7)`,
        `The radius of the hemispherical bowl is marked on the figure. How many litres of water will it hold? (π = 22/7)`,
        String(r2(2 * PI * rad ** 3 / 3 / 1000)),
        `त्रिज्या आकृति से ${rad} सेमी है। आयतन = (2/3)(22/7) × ${rad}³ घन सेमी = ${r2(2 * PI * rad ** 3 / 3 / 1000)} लीटर।`,
        `Radius from the figure is ${rad} cm. Volume = (2/3)(22/7) × ${rad}³ cm³ = ${r2(2 * PI * rad ** 3 / 3 / 1000)} litres.`,
        { kind: "hemisphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]);
      return mk(topicId,
        `आकृति में गोले की त्रिज्या आकृति पर दी गई है। गोले को ठीक बीच से काटने पर बने वृत्त की परिधि कितनी होगी? (π = 22/7)`,
        `The radius of the sphere is given on the figure. What is the circumference of the circle formed by cutting the sphere through its centre? (π = 22/7)`,
        String(r2(2 * PI * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। वृत्त की परिधि = 2 × (22/7) × ${rad} = ${r2(2 * PI * rad)} सेमी।`,
        `Radius from the figure is ${rad} cm. Circumference = 2 × (22/7) × ${rad} = ${r2(2 * PI * rad)} cm.`,
        { kind: "sphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]);
      return mk(topicId,
        `आकृति में अर्धगोले की त्रिज्या आकृति पर लिखी है। अर्धगोले का वक्र पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `The radius of the hemisphere is written on the figure. What is its curved surface area? (π = 22/7)`,
        String(r2(2 * PI * rad * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। वक्र पृष्ठ = 2 × (22/7) × ${rad}² = ${r2(2 * PI * rad * rad)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Curved surface area = 2 × (22/7) × ${rad}² = ${r2(2 * PI * rad * rad)} cm².`,
        { kind: "hemisphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = ri(r, 4, 14);
      return mk(topicId,
        `आकृति में गोले की त्रिज्या का नाप आकृति पर दिया गया है। गोले का व्यास कितना है?`,
        `The radius of the sphere is marked in the figure. What is its diameter?`,
        String(2 * rad),
        `त्रिज्या आकृति से ${rad} सेमी है। व्यास = 2 × ${rad} = ${2 * rad} सेमी।`,
        `Radius from the figure is ${rad} cm. Diameter = 2 × ${rad} = ${2 * rad} cm.`,
        { kind: "sphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]), n = ri(r, 3, 5);
      return mk(topicId,
        `आकृति में गोले की त्रिज्या आकृति पर दी गई है। ऐसे ${n} गोलों का कुल आयतन कितना होगा? (π = 22/7)`,
        `The radius of the sphere is given on the figure. What is the total volume of ${n} such spheres? (π = 22/7)`,
        String(r2(n * 4 * PI * rad ** 3 / 3)),
        `त्रिज्या आकृति से ${rad} सेमी है। एक गोले का आयतन ${r2(4 * PI * rad ** 3 / 3)} घन सेमी, ${n} का = ${r2(n * 4 * PI * rad ** 3 / 3)} घन सेमी।`,
        `Radius from the figure is ${rad} cm. One sphere has volume ${r2(4 * PI * rad ** 3 / 3)} cm³, so ${n} have ${r2(n * 4 * PI * rad ** 3 / 3)} cm³.`,
        { kind: "sphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]);
      return mk(topicId,
        `आकृति में अर्धगोले की त्रिज्या का नाप आकृति पर है। अर्धगोले के समतल वृत्ताकार भाग का क्षेत्रफल कितना है? (π = 22/7)`,
        `The radius of the hemisphere is marked on the figure. What is the area of its flat circular part? (π = 22/7)`,
        String(r2(PI * rad * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। समतल भाग का क्षेत्रफल = (22/7) × ${rad}² = ${r2(PI * rad * rad)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Area of the flat part = (22/7) × ${rad}² = ${r2(PI * rad * rad)} cm².`,
        { kind: "hemisphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]);
      return mk(topicId,
        `आकृति में गोले के आकार के बर्तन की त्रिज्या आकृति पर लिखी है। बर्तन में कितने लीटर पानी आएगा? (π = 22/7)`,
        `The radius of the sphere-shaped vessel is written on the figure. How many litres of water will it hold? (π = 22/7)`,
        String(r2(4 * PI * rad ** 3 / 3 / 1000)),
        `त्रिज्या आकृति से ${rad} सेमी है। आयतन = (4/3)(22/7) × ${rad}³ घन सेमी = ${r2(4 * PI * rad ** 3 / 3 / 1000)} लीटर।`,
        `Radius from the figure is ${rad} cm. Volume = (4/3)(22/7) × ${rad}³ cm³ = ${r2(4 * PI * rad ** 3 / 3 / 1000)} litres.`,
        { kind: "sphere", labels: ["O", `${rad} सेमी`] }); },
  ];
  const sphereExtra: FigureTemplate[] = [
    (r) => { const rad = pick(r, [7, 14, 21]), rate = pick(r, [2, 5]);
      return mk(topicId,
        `आकृति में अर्धगोले के आकार के कटोरे की त्रिज्या आकृति पर लिखी है। ${rate} रुपये प्रति वर्ग सेमी की दर से कटोरे के वक्र पृष्ठ पर रंग करने का खर्च कितना होगा? (π = 22/7)`,
        `The radius of the hemispherical bowl is written on the figure. What is the cost of painting its curved surface at Rs ${rate} per square centimetre? (π = 22/7)`,
        String(r2(2 * PI * rad * rad * rate)),
        `त्रिज्या आकृति से ${rad} सेमी है। वक्र पृष्ठ = ${r2(2 * PI * rad * rad)} वर्ग सेमी, खर्च = ${r2(2 * PI * rad * rad * rate)} रुपये।`,
        `Radius from the figure is ${rad} cm. Curved surface area = ${r2(2 * PI * rad * rad)} cm², cost = Rs ${r2(2 * PI * rad * rad * rate)}.`,
        { kind: "hemisphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]), n = ri(r, 2, 5);
      return mk(topicId,
        `आकृति में अर्धगोले की त्रिज्या का नाप आकृति पर दिया गया है। ऐसे ${n} अर्धगोलों का कुल आयतन कितना होगा? (π = 22/7)`,
        `The radius of the hemisphere is marked in the figure. What is the total volume of ${n} such hemispheres? (π = 22/7)`,
        String(r2(n * 2 * PI * rad ** 3 / 3)),
        `त्रिज्या आकृति से ${rad} सेमी है। एक अर्धगोले का आयतन ${r2(2 * PI * rad ** 3 / 3)} घन सेमी, ${n} का = ${r2(n * 2 * PI * rad ** 3 / 3)} घन सेमी।`,
        `Radius from the figure is ${rad} cm. One hemisphere has volume ${r2(2 * PI * rad ** 3 / 3)} cm³, so ${n} have ${r2(n * 2 * PI * rad ** 3 / 3)} cm³.`,
        { kind: "hemisphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]);
      return mk(topicId,
        `आकृति में गोले की त्रिज्या आकृति पर दी गई है। गोले के पृष्ठ क्षेत्रफल का आधा कितना होगा? (π = 22/7)`,
        `The radius of the sphere is given on the figure. What is half of its surface area? (π = 22/7)`,
        String(r2(2 * PI * rad * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। पृष्ठ क्षेत्रफल = ${r2(4 * PI * rad * rad)} वर्ग सेमी, आधा = ${r2(2 * PI * rad * rad)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Surface area = ${r2(4 * PI * rad * rad)} cm², half of it is ${r2(2 * PI * rad * rad)} cm².`,
        { kind: "sphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const dia = pick(r, [14, 28, 42]);
      return mk(topicId,
        `आकृति में गोले के व्यास का नाप आकृति पर दिया गया है। गोले का पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `The diameter of the sphere is marked in the figure. What is its surface area? (π = 22/7)`,
        String(r2(4 * PI * (dia / 2) ** 2)),
        `व्यास आकृति से ${dia} सेमी है, त्रिज्या ${dia / 2} सेमी। पृष्ठ क्षेत्रफल = 4 × (22/7) × ${dia / 2}² = ${r2(4 * PI * (dia / 2) ** 2)} वर्ग सेमी।`,
        `Diameter from the figure is ${dia} cm, so radius is ${dia / 2} cm. Surface area = 4 × (22/7) × ${dia / 2}² = ${r2(4 * PI * (dia / 2) ** 2)} cm².`,
        { kind: "sphere", labels: ["O", `${dia} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]), n = ri(r, 3, 6);
      return mk(topicId,
        `आकृति में गोले की त्रिज्या का नाप आकृति पर है। ऐसे ${n} गोलों के व्यासों का योग कितना होगा?`,
        `The radius of the sphere is marked on the figure. What is the sum of the diameters of ${n} such spheres?`,
        String(n * 2 * rad),
        `त्रिज्या आकृति से ${rad} सेमी है, व्यास ${2 * rad} सेमी। ${n} गोलों के व्यासों का योग = ${n} × ${2 * rad} = ${n * 2 * rad} सेमी।`,
        `Radius from the figure is ${rad} cm, so diameter is ${2 * rad} cm. Sum for ${n} spheres = ${n} × ${2 * rad} = ${n * 2 * rad} cm.`,
        { kind: "sphere", labels: ["O", `${rad} सेमी`] }); },
  ];
  sphereExtra.push(
    (r) => { const dia = pick(r, [14, 28, 42]);
      return mk(topicId,
        `आकृति में अर्धगोले के व्यास का नाप आकृति पर दिया गया है। अर्धगोले का आयतन कितना है? (π = 22/7)`,
        `The diameter of the hemisphere is marked in the figure. What is its volume? (π = 22/7)`,
        String(r2(2 * PI * (dia / 2) ** 3 / 3)),
        `व्यास आकृति से ${dia} सेमी है, त्रिज्या ${dia / 2} सेमी। आयतन = (2/3) × (22/7) × ${dia / 2}³ = ${r2(2 * PI * (dia / 2) ** 3 / 3)} घन सेमी।`,
        `Diameter from the figure is ${dia} cm, so radius is ${dia / 2} cm. Volume = (2/3) × (22/7) × ${dia / 2}³ = ${r2(2 * PI * (dia / 2) ** 3 / 3)} cm³.`,
        { kind: "hemisphere", labels: ["O", `${dia} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]), n = ri(r, 2, 4);
      return mk(topicId,
        `आकृति में गोले की त्रिज्या आकृति पर लिखी है। ऐसे ${n} गोलों के सबसे बड़े वृत्तों की परिधियों का योग कितना होगा? (π = 22/7)`,
        `The radius of the sphere is written on the figure. What is the sum of the circumferences of the largest circles of ${n} such spheres? (π = 22/7)`,
        String(r2(n * 2 * PI * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। एक परिधि = ${r2(2 * PI * rad)} सेमी, ${n} का योग = ${r2(n * 2 * PI * rad)} सेमी।`,
        `Radius from the figure is ${rad} cm. One circumference = ${r2(2 * PI * rad)} cm, sum for ${n} = ${r2(n * 2 * PI * rad)} cm.`,
        { kind: "sphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]), rate = pick(r, [2, 3]);
      return mk(topicId,
        `आकृति में ठोस अर्धगोले की त्रिज्या का नाप आकृति पर है। ${rate} रुपये प्रति वर्ग सेमी की दर से उसके कुल पृष्ठ पर रंग करने का खर्च कितना होगा? (π = 22/7)`,
        `The radius of the solid hemisphere is marked on the figure. What is the cost of painting its total surface at Rs ${rate} per square centimetre? (π = 22/7)`,
        String(r2(3 * PI * rad * rad * rate)),
        `त्रिज्या आकृति से ${rad} सेमी है। कुल पृष्ठ = ${r2(3 * PI * rad * rad)} वर्ग सेमी, खर्च = ${r2(3 * PI * rad * rad * rate)} रुपये।`,
        `Radius from the figure is ${rad} cm. Total surface area = ${r2(3 * PI * rad * rad)} cm², cost = Rs ${r2(3 * PI * rad * rad * rate)}.`,
        { kind: "hemisphere", labels: ["O", `${rad} सेमी`] }); },
  );
  if (/hemisphere/i.test(sub)) return [all[2], all[3], all[6], all[8], all[11], sphereExtra[0], sphereExtra[1]];
  // Hemisphere sub-topic na chuna ho to hemisphere figure nahi
  // ghusega (topic bandish) — sirf sphere figure chalega.
  const onlySphere = (list: FigureTemplate[]) =>
    list.filter((t) => t(() => 0.42, 3).figure.kind === "sphere");
  if (/surface/i.test(sub)) return onlySphere([all[1], all[4], all[5], all[3], all[8], sphereExtra[0], sphereExtra[2], sphereExtra[3]]);
  if (/volume/i.test(sub)) return onlySphere([all[0], all[2], all[6], all[10], all[12], sphereExtra[1]]);
  return onlySphere([...all, ...sphereExtra]);
}


function heronTemplates(topicId: string): FigureTemplate[] {
  return [
    (r) => { const o = pick(r, [{ a: 13, b: 14, c: 15, area: 84 },
        { a: 5, b: 5, c: 6, area: 12 }, { a: 5, b: 12, c: 13, area: 30 },
        { a: 6, b: 8, c: 10, area: 24 }, { a: 9, b: 12, c: 15, area: 54 }]);
      return mk(topicId,
        `आकृति में त्रिभुज की दो भुजाएँ ${o.a} सेमी और ${o.b} सेमी दी गई हैं, तीसरी भुजा का नाप आकृति पर है। हीरोन सूत्र से त्रिभुज का क्षेत्रफल कितना है?`,
        `In the figure, two sides of the triangle are ${o.a} cm and ${o.b} cm, and the third side is marked on the figure. Using Heron's formula, what is its area?`,
        String(o.area),
        `तीसरी भुजा आकृति से ${o.c} सेमी है। अर्धपरिमाप s = (${o.a} + ${o.b} + ${o.c}) ÷ 2 = ${(o.a + o.b + o.c) / 2} सेमी, क्षेत्रफल = ${o.area} वर्ग सेमी।`,
        `Third side from the figure is ${o.c} cm. Semi-perimeter s = (${o.a}+${o.b}+${o.c})/2 = ${(o.a + o.b + o.c) / 2} cm, area = ${o.area} cm².`,
        { kind: "triangle", labels: ["A", "B", "C", `${o.a} सेमी`, `${o.b} सेमी`, `${o.c} सेमी`] }); },
    (r) => { const o = pick(r, [{ a: 13, b: 14, c: 15 }, { a: 5, b: 12, c: 13 },
        { a: 6, b: 8, c: 10 }, { a: 9, b: 12, c: 15 }]);
      return mk(topicId,
        `आकृति में त्रिभुज की दो भुजाएँ ${o.a} सेमी और ${o.b} सेमी हैं, तीसरी भुजा आकृति पर लिखी है। त्रिभुज का अर्धपरिमाप कितना है?`,
        `In the figure, two sides of the triangle are ${o.a} cm and ${o.b} cm, and the third side is written on the figure. What is its semi-perimeter?`,
        String((o.a + o.b + o.c) / 2),
        `तीसरी भुजा आकृति से ${o.c} सेमी है। अर्धपरिमाप = (${o.a} + ${o.b} + ${o.c}) ÷ 2 = ${(o.a + o.b + o.c) / 2} सेमी।`,
        `Third side from the figure is ${o.c} cm. Semi-perimeter = (${o.a}+${o.b}+${o.c})/2 = ${(o.a + o.b + o.c) / 2} cm.`,
        { kind: "triangle", labels: ["A", "B", "C", `${o.a} सेमी`, `${o.b} सेमी`, `${o.c} सेमी`] }); },
    (r) => { const s = pick(r, [4, 6, 8, 10, 12]);
      return mk(topicId,
        `आकृति में समबाहु त्रिभुज की भुजा का नाप आकृति पर दिया गया है। त्रिभुज का क्षेत्रफल कितना है?`,
        `The side of the equilateral triangle is marked in the figure. What is its area?`,
        `${s * s / 4}√3`,
        `भुजा आकृति से ${s} सेमी है। क्षेत्रफल = (√3/4) × ${s}² = ${s * s / 4}√3 वर्ग सेमी।`,
        `Side from the figure is ${s} cm. Area = (√3/4) × ${s}² = ${s * s / 4}√3 cm².`,
        { kind: "equilateral-triangle", labels: ["A", "B", "C", `${s} सेमी`, "", ""] }); },
  ];
}

// --- Tribhuj -----------------------------------------------------
function triangleTemplates(topicId: string, sub: string): FigureTemplate[] {
  const all: FigureTemplate[] = [
    (r) => { const a = ri(r, 35, 75), b = ri(r, 30, 65);
      return mk(topicId,
        `आकृति में त्रिभुज ABC का एक कोण ${a}° दिया गया है, दूसरा कोण आकृति पर लिखा है। तीसरा कोण कितना है?`,
        `In the figure, one angle of triangle ABC is ${a}° and the second angle is written on the figure. What is the third angle?`,
        String(180 - a - b),
        `दूसरा कोण आकृति से ${b}° है। तीसरा कोण = 180 − ${a} − ${b} = ${180 - a - b}°।`,
        `The second angle from the figure is ${b}°. Third angle = 180 − ${a} − ${b} = ${180 - a - b}°.`,
        { kind: "triangle", labels: ["A=?", `B=${a}°`, `C=${b}°`, "", "", ""] }); },
    (r) => { const a = pick(r, [40, 50, 70, 80]);
      return mk(topicId,
        `आकृति में समद्विबाहु त्रिभुज के बराबर कोणों में से एक का नाप आकृति पर दिया गया है। शीर्ष कोण कितना है?`,
        `In the figure, one of the equal angles of the isosceles triangle is marked on the figure. What is the vertex angle?`,
        String(180 - 2 * a),
        `बराबर कोण आकृति से ${a}° है। शीर्ष कोण = 180 − ${a} − ${a} = ${180 - 2 * a}°।`,
        `The equal angle from the figure is ${a}°. Vertex angle = 180 − ${a} − ${a} = ${180 - 2 * a}°.`,
        { kind: "isosceles-triangle", labels: ["A=?", `B=${a}°`, `C=${a}°`, "", "", ""] }); },
    (r) => { const s = ri(r, 6, 17);
      return mk(topicId,
        `आकृति में समबाहु त्रिभुज की भुजा का नाप आकृति पर लिखा है। त्रिभुज का परिमाप कितना है?`,
        `The side of the equilateral triangle is written on the figure. What is its perimeter?`,
        String(3 * s),
        `भुजा आकृति से ${s} सेमी है। परिमाप = 3 × ${s} = ${3 * s} सेमी।`,
        `Side from the figure is ${s} cm. Perimeter = 3 × ${s} = ${3 * s} cm.`,
        { kind: "equilateral-triangle", labels: ["A", "B", "C", `${s} सेमी`, "", ""] }); },
    (r) => { const o = pick(r, [{ a: 3, b: 4 }, { a: 6, b: 8 }, { a: 5, b: 12 },
        { a: 8, b: 15 }, { a: 7, b: 24 }, { a: 9, b: 12 }]);
      const hyp = Math.sqrt(o.a ** 2 + o.b ** 2);
      return mk(topicId,
        `आकृति में समकोण त्रिभुज की एक भुजा ${o.a} सेमी दी गई है और दूसरी भुजा का नाप आकृति पर है। त्रिभुज का कर्ण कितना है?`,
        `In the figure, one leg of the right triangle is ${o.a} cm and the other leg is marked on the figure. What is the hypotenuse?`,
        String(hyp),
        `दूसरी भुजा आकृति से ${o.b} सेमी है। कर्ण = √(${o.a}² + ${o.b}²) = ${hyp} सेमी।`,
        `Other leg from the figure is ${o.b} cm. Hypotenuse = √(${o.a}²+${o.b}²) = ${hyp} cm.`,
        { kind: "right-triangle", labels: ["A", "B", "C", `${o.a} सेमी`, `${o.b} सेमी`, "?"] }); },
    (r) => { const o = pick(r, [{ hyp: 5, leg: 3 }, { hyp: 10, leg: 6 },
        { hyp: 13, leg: 5 }, { hyp: 17, leg: 8 }, { hyp: 25, leg: 7 }]);
      const other = Math.round(Math.sqrt(o.hyp ** 2 - o.leg ** 2));
      return mk(topicId,
        `आकृति में समकोण त्रिभुज का कर्ण ${o.hyp} सेमी है और एक भुजा का नाप आकृति पर दिया गया है। दूसरी भुजा कितनी है?`,
        `In the figure, the hypotenuse of the right triangle is ${o.hyp} cm and one leg is marked on the figure. What is the other leg?`,
        String(other),
        `एक भुजा आकृति से ${o.leg} सेमी है। दूसरी भुजा = √(${o.hyp}² − ${o.leg}²) = ${other} सेमी।`,
        `One leg from the figure is ${o.leg} cm. Other leg = √(${o.hyp}²−${o.leg}²) = ${other} cm.`,
        { kind: "right-triangle", labels: ["A", "B", "C", `${o.leg} सेमी`, "?", `${o.hyp} सेमी`] }); },
    (r) => { const a = ri(r, 40, 80), b = ri(r, 35, 70);
      return mk(topicId,
        `आकृति में त्रिभुज का एक अंतःकोण ${a}° दिया गया है, दूसरा अंतःकोण आकृति पर लिखा है। इनसे बना बाह्य कोण कितना होगा?`,
        `In the figure, one interior angle of the triangle is ${a}° and the second is written on the figure. What is the exterior angle formed with them?`,
        String(a + b),
        `दूसरा अंतःकोण आकृति से ${b}° है। बाह्य कोण = ${a} + ${b} = ${a + b}°।`,
        `The second interior angle from the figure is ${b}°. Exterior angle = ${a} + ${b} = ${a + b}°.`,
        { kind: "triangle", labels: ["A", `B=${a}°`, `C=${b}°`, "", "", ""] }); },
    (r) => { const a = ri(r, 6, 14), b = ri(r, 7, 15);
      return mk(topicId,
        `आकृति में त्रिभुज की एक भुजा ${a} सेमी दी गई है, दूसरी भुजा का नाप आकृति पर है। तीसरी भुजा अधिक से अधिक कितनी लंबी हो सकती है, पूर्णांक सेमी में?`,
        `In the figure, one side of the triangle is ${a} cm and the second side is marked on the figure. What is the greatest possible whole-number length of the third side, in centimetres?`,
        String(a + b - 1),
        `दूसरी भुजा आकृति से ${b} सेमी है। तीसरी भुजा ${a} + ${b} = ${a + b} सेमी से छोटी होगी, इसलिए अधिक से अधिक ${a + b - 1} सेमी।`,
        `Second side from the figure is ${b} cm. The third side must be less than ${a} + ${b} = ${a + b} cm, so at most ${a + b - 1} cm.`,
        { kind: "triangle", labels: ["A", "B", "C", `${a} सेमी`, `${b} सेमी`, "?"] }); },
    (r) => { const base = pick(r, [10, 12, 14, 16]), h = ri(r, 5, 12);
      return mk(topicId,
        `आकृति में त्रिभुज का आधार ${base} सेमी है और ऊँचाई का नाप आकृति पर दिया गया है। त्रिभुज का क्षेत्रफल कितना है?`,
        `In the figure, the base of the triangle is ${base} cm and its height is marked on the figure. What is its area?`,
        String(base * h / 2),
        `ऊँचाई आकृति से ${h} सेमी है। क्षेत्रफल = (1/2) × ${base} × ${h} = ${base * h / 2} वर्ग सेमी।`,
        `Height from the figure is ${h} cm. Area = (1/2) × ${base} × ${h} = ${base * h / 2} cm².`,
        { kind: "triangle", labels: ["A", "B", "C", `${h} सेमी`, "", `${base} सेमी`] }); },
    (r) => { const s = ri(r, 5, 14), p = 3 * s;
      return mk(topicId,
        `आकृति में समबाहु त्रिभुज का परिमाप ${p} सेमी दिया गया है और भुजा का नाप आकृति पर पूछा गया है। एक भुजा कितनी लंबी है?`,
        `In the figure, the perimeter of the equilateral triangle is ${p} cm and the side is asked on the figure. How long is one side?`,
        String(s),
        `भुजा = परिमाप ÷ 3 = ${p} ÷ 3 = ${s} सेमी।`,
        `Side = perimeter ÷ 3 = ${p} ÷ 3 = ${s} cm.`,
        { kind: "equilateral-triangle", labels: ["A", "B", "C", "?", "", ""] }); },
    (r) => { const a = pick(r, [30, 40, 50, 70, 80]);
      return mk(topicId,
        `आकृति में समद्विबाहु त्रिभुज के शीर्ष कोण का नाप आकृति पर दिया गया है। बराबर कोणों में से एक कोण कितना है?`,
        `In the figure, the vertex angle of the isosceles triangle is marked on the figure. What is one of the equal angles?`,
        String((180 - a) / 2),
        `शीर्ष कोण आकृति से ${a}° है। बराबर कोण = (180 − ${a}) ÷ 2 = ${(180 - a) / 2}°।`,
        `Vertex angle from the figure is ${a}°. Equal angle = (180 − ${a}) ÷ 2 = ${(180 - a) / 2}°.`,
        { kind: "isosceles-triangle", labels: [`A=${a}°`, "B", "C", "", "", ""] }); },
    (r) => { const eq = ri(r, 6, 13), base = ri(r, 5, 11);
      return mk(topicId,
        `आकृति में समद्विबाहु त्रिभुज का आधार ${base} सेमी दिया गया है और बराबर भुजा का नाप आकृति पर है। त्रिभुज का परिमाप कितना है?`,
        `In the figure, the base of the isosceles triangle is ${base} cm and the equal side is marked on the figure. What is its perimeter?`,
        String(2 * eq + base),
        `बराबर भुजा आकृति से ${eq} सेमी है। परिमाप = ${eq} + ${eq} + ${base} = ${2 * eq + base} सेमी।`,
        `Equal side from the figure is ${eq} cm. Perimeter = ${eq}+${eq}+${base} = ${2 * eq + base} cm.`,
        { kind: "isosceles-triangle", labels: ["A", "B", "C", `${eq} सेमी`, "", `${base} सेमी`] }); },
    (r) => { const o = pick(r, [{ a: 3, b: 4 }, { a: 6, b: 8 }, { a: 5, b: 12 }, { a: 8, b: 15 }]);
      const hyp = Math.sqrt(o.a ** 2 + o.b ** 2);
      return mk(topicId,
        `आकृति में समकोण त्रिभुज की एक भुजा ${o.a} सेमी दी गई है, दूसरी भुजा का नाप आकृति पर है। त्रिभुज का परिमाप कितना है?`,
        `In the figure, one leg of the right triangle is ${o.a} cm and the other leg is marked on the figure. What is its perimeter?`,
        String(o.a + o.b + hyp),
        `दूसरी भुजा आकृति से ${o.b} सेमी है, कर्ण ${hyp} सेमी। परिमाप = ${o.a} + ${o.b} + ${hyp} = ${o.a + o.b + hyp} सेमी।`,
        `Other leg from the figure is ${o.b} cm and hypotenuse is ${hyp} cm. Perimeter = ${o.a}+${o.b}+${hyp} = ${o.a + o.b + hyp} cm.`,
        { kind: "right-triangle", labels: ["A", "B", "C", `${o.a} सेमी`, `${o.b} सेमी`, ""] }); },
    (r) => { const base = pick(r, [10, 12, 14, 16, 18]);
      return mk(topicId,
        `आकृति में त्रिभुज के आधार का नाप आकृति पर दिया गया है और आधार का मध्य-बिंदु माध्यिका से जुड़ा है। मध्य-बिंदु से आधार के एक सिरे तक की दूरी कितनी है?`,
        `In the figure, the base of the triangle is marked on the figure and its midpoint is joined by a median. What is the distance from the midpoint to one end of the base?`,
        String(base / 2),
        `आधार आकृति से ${base} सेमी है। मध्य-बिंदु से सिरे तक = ${base} ÷ 2 = ${base / 2} सेमी।`,
        `Base from the figure is ${base} cm. Midpoint to one end = ${base} ÷ 2 = ${base / 2} cm.`,
        { kind: "triangle", labels: ["A", "B", "C", "", "", `${base} सेमी`] }); },
    (r) => { const a = ri(r, 35, 70), b = ri(r, 30, 60);
      return mk(topicId,
        `आकृति में त्रिभुज का एक कोण ${a}° दिया गया है, दूसरा कोण आकृति पर लिखा है। दोनों कोणों का योग कितना है?`,
        `In the figure, one angle of the triangle is ${a}° and the second angle is written on the figure. What is the sum of the two angles?`,
        String(a + b),
        `दूसरा कोण आकृति से ${b}° है। योग = ${a} + ${b} = ${a + b}°।`,
        `Second angle from the figure is ${b}°. Sum = ${a} + ${b} = ${a + b}°.`,
        { kind: "triangle", labels: ["A", `B=${a}°`, `C=${b}°`, "", "", ""] }); },
  ];
  const triExtra: FigureTemplate[] = [
    (r) => { const a = ri(r, 40, 75), b = ri(r, 35, 65);
      return mk(topicId,
        `आकृति में त्रिभुज का एक कोण ${a}° दिया गया है, दूसरा कोण आकृति पर लिखा है। तीसरे कोण का संपूरक कोण कितना है?`,
        `In the figure, one angle of the triangle is ${a}° and the second angle is written on the figure. What is the supplementary angle of the third angle?`,
        String(a + b),
        `दूसरा कोण आकृति से ${b}° है। तीसरा कोण = 180 − ${a} − ${b} = ${180 - a - b}°, उसका संपूरक = ${a + b}°।`,
        `Second angle from the figure is ${b}°. Third angle = 180 − ${a} − ${b} = ${180 - a - b}°, its supplement is ${a + b}°.`,
        { kind: "triangle", labels: ["A=?", `B=${a}°`, `C=${b}°`, "", "", ""] }); },
    (r) => { const eq = ri(r, 6, 13), base = ri(r, 5, 11), n = ri(r, 3, 5);
      return mk(topicId,
        `आकृति में समद्विबाहु त्रिभुज का आधार ${base} सेमी है और बराबर भुजा का नाप आकृति पर दिया गया है। ऐसे ${n} त्रिभुजों का कुल परिमाप कितना होगा?`,
        `In the figure, the base of the isosceles triangle is ${base} cm and the equal side is marked on the figure. What is the total perimeter of ${n} such triangles?`,
        String(n * (2 * eq + base)),
        `बराबर भुजा आकृति से ${eq} सेमी है। एक त्रिभुज का परिमाप ${2 * eq + base} सेमी, ${n} का = ${n * (2 * eq + base)} सेमी।`,
        `Equal side from the figure is ${eq} cm. One triangle has perimeter ${2 * eq + base} cm, so ${n} have ${n * (2 * eq + base)} cm.`,
        { kind: "isosceles-triangle", labels: ["A", "B", "C", `${eq} सेमी`, "", `${base} सेमी`] }); },
    (r) => { const base = pick(r, [12, 14, 16, 18, 20]), h = ri(r, 6, 13), rate = pick(r, [3, 5]);
      return mk(topicId,
        `आकृति में त्रिभुजाकार खेत का आधार ${base} मीटर दिया गया है, ऊँचाई का नाप आकृति पर है। ${rate} रुपये प्रति वर्ग मीटर की दर से खेत की जुताई का खर्च कितना होगा?`,
        `In the figure, the triangular field has base ${base} m and its height is marked on the figure. What is the cost of ploughing at Rs ${rate} per square metre?`,
        String(base * h / 2 * rate),
        `ऊँचाई आकृति से ${h} मीटर है। क्षेत्रफल = (1/2) × ${base} × ${h} = ${base * h / 2} वर्ग मीटर, खर्च = ${base * h / 2 * rate} रुपये।`,
        `Height from the figure is ${h} m. Area = (1/2) × ${base} × ${h} = ${base * h / 2} m², cost = Rs ${base * h / 2 * rate}.`,
        { kind: "triangle", labels: ["A", "B", "C", `${h} मीटर`, "", `${base} मीटर`] }); },
  ];
  if (/pythagoras/i.test(sub)) return [all[3], all[4]];
  if (/exterior/i.test(sub)) return [all[5], all[0]];
  if (/angle sum/i.test(sub)) return [all[0], all[1], all[9]];
  if (/congru|sss|sas|asa|rhs/i.test(sub)) return [...all, ...triExtra];
  if (/types of triangles/i.test(sub)) return [all[1], all[2], all[8], all[9]];
  return [...all, ...triExtra];
}

// --- Rekha-kon / chaturbhuj / rachna ----------------------------
function angleTemplates(topicId: string, chapter: string, sub: string): FigureTemplate[] {
  const construction: FigureTemplate[] = [
    (r) => { const a = pick(r, [40, 50, 60, 70, 80, 90, 100, 120]);
      return mk(topicId,
        `आकृति में कोण का नाप आकृति पर दिया गया है और उसकी समद्विभाजक रेखा खींची गई है। समद्विभाजक से बना एक कोण कितना है?`,
        `In the figure, the angle is marked on the figure and its bisector is drawn. What is one of the angles formed by the bisector?`,
        String(a / 2),
        `कोण आकृति से ${a}° है। समद्विभाजक उसे आधा करता है: ${a} ÷ 2 = ${a / 2}°।`,
        `The angle from the figure is ${a}°. The bisector halves it: ${a} ÷ 2 = ${a / 2}°.`,
        { kind: "angle", values: [a], labels: [`${a}°`, "O"] }); },
    (r) => { const seg = pick(r, [6, 8, 10, 12]);
      return mk(topicId,
        `आकृति में रेखाखंड AB स्केल पर रखा है और उसके सिरों के निशान आकृति पर हैं। AB के लंब समद्विभाजक पर स्थित मध्य-बिंदु से एक सिरे तक की दूरी कितनी है?`,
        `In the figure, segment AB is placed on a scale and the marks at its ends are shown. What is the distance from the midpoint on its perpendicular bisector to one end?`,
        String(seg / 2),
        `रेखाखंड आकृति के निशानों से ${seg} सेमी है। मध्य-बिंदु से सिरे तक = ${seg} ÷ 2 = ${seg / 2} सेमी।`,
        `The segment from the marks in the figure is ${seg} cm. Midpoint to one end = ${seg} ÷ 2 = ${seg / 2} cm.`,
        { kind: "ruler", values: [15, 2, 2 + seg], labels: ["A", "B", ""] }); },
    (r) => { const a = ri(r, 5, 11), b = ri(r, 6, 12), c = ri(r, 7, 13);
      return mk(topicId,
        `आकृति में त्रिभुज की रचना के लिए दो भुजाएँ ${a} सेमी और ${b} सेमी दी गई हैं, तीसरी भुजा का नाप आकृति पर है। बने त्रिभुज का परिमाप कितना होगा?`,
        `In the figure, two sides for constructing the triangle are ${a} cm and ${b} cm, and the third side is marked on the figure. What will be the perimeter of the triangle?`,
        String(a + b + c),
        `तीसरी भुजा आकृति से ${c} सेमी है। परिमाप = ${a} + ${b} + ${c} = ${a + b + c} सेमी।`,
        `Third side from the figure is ${c} cm. Perimeter = ${a}+${b}+${c} = ${a + b + c} cm.`,
        { kind: "triangle", labels: ["A", "B", "C", `${a} सेमी`, `${b} सेमी`, `${c} सेमी`] }); },
    (r) => { const a = pick(r, [50, 60, 70, 80, 110, 120, 130]);
      return mk(topicId,
        `आकृति में दो समांतर रेखाओं को एक तिर्यक रेखा काटती है और एक कोण का नाप आकृति पर दिया गया है। उसके संगत कोण के साथ बना पूरक-योग वाला कोण कितना है?`,
        `In the figure, a transversal cuts two parallel lines and one angle is marked on the figure. What is the angle supplementary to its corresponding angle?`,
        String(180 - a),
        `एक कोण आकृति से ${a}° है। संगत कोण भी ${a}° होगा, उसके साथ वाला कोण = 180 − ${a} = ${180 - a}°।`,
        `One angle from the figure is ${a}°. Its corresponding angle is also ${a}°, so the supplementary angle is 180 − ${a} = ${180 - a}°.`,
        { kind: "parallel-lines", labels: [`${a}°`, "?", ""] }); },
    (r) => { const a = pick(r, [55, 65, 75, 85, 95, 105, 115]);
      return mk(topicId,
        `आकृति में दो समांतर रेखाओं के बीच तिर्यक रेखा से बना एक कोण आकृति पर लिखा है। उसी ओर का अंतःकोण कितना होगा?`,
        `In the figure, one angle formed by a transversal between two parallel lines is written on the figure. What is the co-interior angle on the same side?`,
        String(180 - a),
        `एक कोण आकृति से ${a}° है। उसी ओर के अंतःकोणों का योग 180° होता है: 180 − ${a} = ${180 - a}°।`,
        `One angle from the figure is ${a}°. Co-interior angles add up to 180°: 180 − ${a} = ${180 - a}°.`,
        { kind: "parallel-lines", labels: [`${a}°`, "?", ""] }); },
    (r) => { const rad = ri(r, 4, 11);
      return mk(topicId,
        `आकृति में परकार से बने वृत्त की त्रिज्या का नाप आकृति पर दिया गया है। वृत्त का व्यास कितना है?`,
        `In the figure, the radius of the circle drawn with a compass is marked on the figure. What is its diameter?`,
        String(2 * rad),
        `त्रिज्या आकृति से ${rad} सेमी है। व्यास = 2 × ${rad} = ${2 * rad} सेमी।`,
        `Radius from the figure is ${rad} cm. Diameter = 2 × ${rad} = ${2 * rad} cm.`,
        { kind: "compass", labels: [`${rad} सेमी`] }); },
    (r) => { const a = pick(r, [30, 40, 60, 75]);
      return mk(topicId,
        `आकृति में चाँदे पर बने कोण का नाप आकृति पर दिखाया गया है। इस कोण का पूरक कोण कितना है?`,
        `In the figure, the angle made on the protractor is shown on the figure. What is the complementary angle of this angle?`,
        String(90 - a),
        `कोण आकृति से ${a}° है। पूरक कोण = 90 − ${a} = ${90 - a}°।`,
        `The angle from the figure is ${a}°. Complementary angle = 90 − ${a} = ${90 - a}°.`,
        { kind: "protractor", values: [a], labels: [`${a}°`, "O"] }); },
    (r) => { const a = pick(r, [35, 45, 55, 65, 75, 85]);
      return mk(topicId,
        `आकृति में सीधी रेखा पर बना एक कोण आकृति पर दिया गया है। उसके साथ बना दूसरा कोण कितना है?`,
        `In the figure, one angle on a straight line is given on the figure. What is the other angle formed with it?`,
        String(180 - a),
        `एक कोण आकृति से ${a}° है। सीधी रेखा पर कोणों का योग 180°: 180 − ${a} = ${180 - a}°।`,
        `One angle from the figure is ${a}°. Angles on a straight line add up to 180°: 180 − ${a} = ${180 - a}°.`,
        { kind: "angle", values: [a], labels: [`${a}°`, "O"] }); },
    (r) => { const a = pick(r, [40, 60, 80, 100, 120]);
      return mk(topicId,
        `आकृति में कोण का नाप आकृति पर दिया गया है। इस कोण का संपूरक कोण कितना है?`,
        `In the figure, the angle is marked on the figure. What is the supplementary angle of this angle?`,
        String(180 - a),
        `कोण आकृति से ${a}° है। संपूरक कोण = 180 − ${a} = ${180 - a}°।`,
        `The angle from the figure is ${a}°. Supplementary angle = 180 − ${a} = ${180 - a}°.`,
        { kind: "protractor", values: [a], labels: [`${a}°`, "O"] }); },
    (r) => { const start = ri(r, 1, 4), len = ri(r, 5, 9);
      return mk(topicId,
        `आकृति में रेखाखंड AB स्केल पर रखा है और उसके सिरों के निशान आकृति पर हैं। रेखाखंड AB की लंबाई कितनी है?`,
        `In the figure, segment AB is placed on a scale and the marks at its ends are shown. What is the length of segment AB?`,
        String(len),
        `सिरे आकृति के निशानों पर ${start} सेमी और ${start + len} सेमी पर हैं। लंबाई = ${start + len} − ${start} = ${len} सेमी।`,
        `The ends are at the ${start} cm and ${start + len} cm marks in the figure. Length = ${start + len} − ${start} = ${len} cm.`,
        { kind: "ruler", values: [15, start, start + len], labels: ["A", "B", ""] }); },
    (r) => { const a = pick(r, [30, 45, 60]);
      return mk(topicId,
        `आकृति में गुनिया (set-square) के दो कोण आकृति पर दिए गए हैं। गुनिया का तीसरा कोण कितना है?`,
        `In the figure, two angles of the set-square are given on the figure. What is the third angle of the set-square?`,
        String(90 - a),
        `दो कोण आकृति से 90° और ${a}° हैं। तीसरा कोण = 180 − 90 − ${a} = ${90 - a}°।`,
        `Two angles from the figure are 90° and ${a}°. Third angle = 180 − 90 − ${a} = ${90 - a}°.`,
        { kind: "set-square", labels: ["90°", `${a}°`, "?"] }); },
    (r) => { const half = ri(r, 3, 8);
      return mk(topicId,
        `आकृति में रेखाखंड के मध्य-बिंदु से एक सिरे तक की दूरी आकृति पर दी गई है। पूरे रेखाखंड की लंबाई कितनी है?`,
        `In the figure, the distance from the midpoint of the segment to one end is given on the figure. What is the length of the whole segment?`,
        String(2 * half),
        `आधी लंबाई आकृति से ${half} सेमी है। पूरी लंबाई = 2 × ${half} = ${2 * half} सेमी।`,
        `Half the length from the figure is ${half} cm. Whole length = 2 × ${half} = ${2 * half} cm.`,
        { kind: "ruler", values: [15, 2, 2 + 2 * half], labels: ["A", "B", `${half} सेमी`] }); },
    (r) => { const a = pick(r, [50, 70, 90, 110, 130]);
      return mk(topicId,
        `आकृति में कोण का नाप आकृति पर लिखा है और उसकी समद्विभाजक रेखा खींची गई है। समद्विभाजक से बने एक कोण का संपूरक कोण कितना है?`,
        `In the figure, the angle is written on the figure and its bisector is drawn. What is the supplementary angle of one angle formed by the bisector?`,
        String(180 - a / 2),
        `कोण आकृति से ${a}° है, समद्विभाजक से एक भाग ${a / 2}° बना। उसका संपूरक कोण = 180 − ${a / 2} = ${180 - a / 2}°।`,
        `The angle from the figure is ${a}°, so one part made by the bisector is ${a / 2}°. Its supplementary angle is 180 − ${a / 2} = ${180 - a / 2}°.`,
        { kind: "angle", values: [a], labels: [`${a}°`, "O"] }); },
  ];
  const quadrilateral: FigureTemplate[] = [
    (r) => { const base = ri(r, 9, 18), side = ri(r, 5, 11);
      return mk(topicId,
        `आकृति में समांतर चतुर्भुज का आधार ${base} सेमी दिया गया है और पास वाली भुजा का नाप आकृति पर है। समांतर चतुर्भुज का परिमाप कितना है?`,
        `In the figure, the base of the parallelogram is ${base} cm and the adjacent side is marked on the figure. What is its perimeter?`,
        String(2 * (base + side)),
        `पास वाली भुजा आकृति से ${side} सेमी है। परिमाप = 2 × (${base} + ${side}) = ${2 * (base + side)} सेमी।`,
        `Adjacent side from the figure is ${side} cm. Perimeter = 2 × (${base}+${side}) = ${2 * (base + side)} cm.`,
        { kind: "parallelogram", labels: ["A", "B", "C", "D", `${base} सेमी`, `${side} सेमी`] }); },
    (r) => { const a = pick(r, [55, 65, 75, 85, 95, 105]);
      return mk(topicId,
        `आकृति में समांतर चतुर्भुज का एक कोण आकृति पर लिखा है। उसके पास वाला कोण कितना होगा?`,
        `In the figure, one angle of the parallelogram is written on the figure. What is the adjacent angle?`,
        String(180 - a),
        `एक कोण आकृति से ${a}° है। पास वाले कोणों का योग 180° होता है: 180 − ${a} = ${180 - a}°।`,
        `One angle from the figure is ${a}°. Adjacent angles add up to 180°: 180 − ${a} = ${180 - a}°.`,
        { kind: "parallelogram", labels: [`∠A=${a}°`, "B", "C", "D", "", ""] }); },
    (r) => { const base = ri(r, 9, 19), h = ri(r, 4, 11);
      return mk(topicId,
        `आकृति में समांतर चतुर्भुज का आधार ${base} सेमी है और ऊँचाई का नाप आकृति पर दिया गया है। इसका क्षेत्रफल कितना है?`,
        `In the figure, the parallelogram has base ${base} cm and its height is marked on the figure. What is its area?`,
        String(base * h),
        `ऊँचाई आकृति से ${h} सेमी है। क्षेत्रफल = ${base} × ${h} = ${base * h} वर्ग सेमी।`,
        `Height from the figure is ${h} cm. Area = ${base} × ${h} = ${base * h} cm².`,
        { kind: "parallelogram", labels: ["A", "B", "C", "D", `${base} सेमी`, `${h} सेमी`] }); },
    (r) => { const d1 = pick(r, [8, 10, 12, 14]), d2 = ri(r, 5, 12);
      return mk(topicId,
        `आकृति में समचतुर्भुज का एक विकर्ण ${d1} सेमी दिया गया है, दूसरे विकर्ण का नाप आकृति पर है। समचतुर्भुज का क्षेत्रफल कितना है?`,
        `In the figure, one diagonal of the rhombus is ${d1} cm and the other diagonal is marked on the figure. What is its area?`,
        String(d1 * d2 / 2),
        `दूसरा विकर्ण आकृति से ${d2} सेमी है। क्षेत्रफल = (1/2) × ${d1} × ${d2} = ${d1 * d2 / 2} वर्ग सेमी।`,
        `Other diagonal from the figure is ${d2} cm. Area = (1/2) × ${d1} × ${d2} = ${d1 * d2 / 2} cm².`,
        { kind: "rhombus", labels: ["A", "B", "C", "D", `${d2} सेमी`, `${d1} सेमी`] }); },
    (r) => { const a = ri(r, 6, 12), b = a + ri(r, 3, 9), h = pick(r, [4, 6, 8]);
      return mk(topicId,
        `आकृति में समलंब की समांतर भुजाएँ ${a} सेमी और ${b} सेमी हैं, ऊँचाई आकृति पर लिखी है। समलंब का क्षेत्रफल कितना है?`,
        `In the figure, the parallel sides of the trapezium are ${a} cm and ${b} cm, and its height is written on the figure. What is its area?`,
        String((a + b) * h / 2),
        `ऊँचाई आकृति से ${h} सेमी है। क्षेत्रफल = (1/2)(${a} + ${b}) × ${h} = ${(a + b) * h / 2} वर्ग सेमी।`,
        `Height from the figure is ${h} cm. Area = (1/2)(${a}+${b}) × ${h} = ${(a + b) * h / 2} cm².`,
        { kind: "trapezium", labels: [`${a} सेमी`, `${b} सेमी`, `${h} सेमी`] }); },
    (r) => { const n = 5;
      return mk(topicId,
        `आकृति में बने नियमित बहुभुज की भुजाओं की संख्या आकृति पर लिखी है। बहुभुज का हर बाह्य कोण कितना है?`,
        `In the figure, the number of sides of the regular polygon is written on the figure. What is each exterior angle?`,
        String(360 / n),
        `भुजाएँ आकृति से ${n} हैं। हर बाह्य कोण = 360 ÷ ${n} = ${360 / n}°।`,
        `Sides from the figure are ${n}. Each exterior angle = 360 ÷ ${n} = ${360 / n}°.`,
        { kind: "geometry-figure", geo: "A(50,12) B(88,38) C(76,86) D(24,86) E(12,38); seg A-B; seg B-C; seg C-D; seg D-E; seg E-A",
          labels: [`${n} भुजाएँ`] }); },
  ];
  if (/construction|practical geometry/i.test(`${chapter} ${sub}`))
    return construction;
  if (/quadrilateral|polygon|parallelogram|rhombus|trapezium|kite/i.test(`${chapter} ${sub}`))
    return quadrilateral;
  return [...construction.slice(3), ...quadrilateral.slice(0, 2)];
}

// --- Vritt -------------------------------------------------------
function circleTemplates(topicId: string, sub: string): FigureTemplate[] {
  const all: FigureTemplate[] = [
    (r) => { const rad = ri(r, 4, 15);
      return mk(topicId,
        `आकृति में वृत्त की त्रिज्या का नाप आकृति पर दिया गया है। वृत्त का व्यास कितना है?`,
        `The radius of the circle is marked in the figure. What is its diameter?`,
        String(2 * rad),
        `त्रिज्या आकृति से ${rad} सेमी है। व्यास = 2 × ${rad} = ${2 * rad} सेमी।`,
        `Radius from the figure is ${rad} cm. Diameter = 2 × ${rad} = ${2 * rad} cm.`,
        { kind: "circle", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]);
      return mk(topicId,
        `आकृति में वृत्त की त्रिज्या आकृति पर लिखी है। वृत्त की परिधि कितनी है? (π = 22/7)`,
        `The radius of the circle is written on the figure. What is its circumference? (π = 22/7)`,
        String(r2(2 * PI * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। परिधि = 2 × (22/7) × ${rad} = ${r2(2 * PI * rad)} सेमी।`,
        `Radius from the figure is ${rad} cm. Circumference = 2 × (22/7) × ${rad} = ${r2(2 * PI * rad)} cm.`,
        { kind: "circle", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const o = pick(r, [{ rad: 5, half: 4 }, { rad: 13, half: 5 },
        { rad: 10, half: 6 }, { rad: 17, half: 8 }, { rad: 25, half: 7 }]);
      const dist = Math.round(Math.sqrt(o.rad ** 2 - o.half ** 2));
      return mk(topicId,
        `आकृति में वृत्त की त्रिज्या ${o.rad} सेमी दी गई है और जीवा की आधी लंबाई का नाप आकृति पर है। केंद्र से जीवा की दूरी कितनी है?`,
        `In the figure, the radius of the circle is ${o.rad} cm and half the chord is marked on the figure. What is the distance of the chord from the centre?`,
        String(dist),
        `जीवा की आधी लंबाई आकृति से ${o.half} सेमी है। दूरी = √(${o.rad}² − ${o.half}²) = ${dist} सेमी।`,
        `Half the chord from the figure is ${o.half} cm. Distance = √(${o.rad}²−${o.half}²) = ${dist} cm.`,
        { kind: "circle-chord", labels: [`${2 * o.half} सेमी`, `${o.rad} सेमी`, "?"] }); },
    (r) => { const a = pick(r, [60, 80, 90, 100, 120, 140]);
      return mk(topicId,
        `आकृति में वृत्त के केंद्र पर बना कोण आकृति पर दिया गया है। उसी जीवा से परिधि पर बना कोण कितना होगा?`,
        `In the figure, the angle at the centre of the circle is given on the figure. What is the angle made by the same chord on the circumference?`,
        String(a / 2),
        `केंद्र कोण आकृति से ${a}° है। परिधि कोण उसका आधा होता है: ${a} ÷ 2 = ${a / 2}°।`,
        `The centre angle from the figure is ${a}°. The circumference angle is half of it: ${a} ÷ 2 = ${a / 2}°.`,
        { kind: "circle-angle", labels: [`${a}°`, "?"] }); },
    (r) => { const rad = pick(r, [7, 14]), a = pick(r, [60, 90, 120, 180]);
      return mk(topicId,
        `आकृति में त्रिज्यखंड की त्रिज्या ${rad} सेमी है और कोण का नाप आकृति पर दिया गया है। त्रिज्यखंड का क्षेत्रफल कितना है? (π = 22/7)`,
        `In the figure, the sector has radius ${rad} cm and its angle is marked on the figure. What is the area of the sector? (π = 22/7)`,
        String(r2(a / 360 * PI * rad * rad)),
        `कोण आकृति से ${a}° है। क्षेत्रफल = (${a}/360) × (22/7) × ${rad}² = ${r2(a / 360 * PI * rad * rad)} वर्ग सेमी।`,
        `Angle from the figure is ${a}°. Area = (${a}/360) × (22/7) × ${rad}² = ${r2(a / 360 * PI * rad * rad)} cm².`,
        { kind: "circle-sector", labels: [`${rad} सेमी`, `${a}°`] }); },
    (r) => { const o = pick(r, [{ rad: 3, d: 5 }, { rad: 5, d: 13 },
        { rad: 6, d: 10 }, { rad: 8, d: 17 }, { rad: 7, d: 25 }]);
      const tan = Math.round(Math.sqrt(o.d ** 2 - o.rad ** 2));
      return mk(topicId,
        `आकृति में वृत्त की त्रिज्या ${o.rad} सेमी है और बाहरी बिंदु की केंद्र से दूरी का नाप आकृति पर दिया गया है। स्पर्श रेखा की लंबाई कितनी है?`,
        `In the figure, the radius of the circle is ${o.rad} cm and the distance of the external point from the centre is marked on the figure. What is the length of the tangent?`,
        String(tan),
        `दूरी आकृति से ${o.d} सेमी है। स्पर्श रेखा = √(${o.d}² − ${o.rad}²) = ${tan} सेमी।`,
        `Distance from the figure is ${o.d} cm. Tangent = √(${o.d}²−${o.rad}²) = ${tan} cm.`,
        { kind: "circle-tangent", labels: ["?", `${o.rad} सेमी`, "", `${o.d} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]);
      return mk(topicId,
        `आकृति में अर्धवृत्त की त्रिज्या का नाप आकृति पर है। अर्धवृत्त का क्षेत्रफल कितना है? (π = 22/7)`,
        `The radius of the semicircle is marked on the figure. What is its area? (π = 22/7)`,
        String(r2(PI * rad * rad / 2)),
        `त्रिज्या आकृति से ${rad} सेमी है। क्षेत्रफल = (1/2) × (22/7) × ${rad}² = ${r2(PI * rad * rad / 2)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Area = (1/2) × (22/7) × ${rad}² = ${r2(PI * rad * rad / 2)} cm².`,
        { kind: "semicircle", labels: [`${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14, 21]);
      return mk(topicId,
        `आकृति में वृत्त की त्रिज्या आकृति पर लिखी है। वृत्त का क्षेत्रफल कितना है? (π = 22/7)`,
        `The radius of the circle is written on the figure. What is its area? (π = 22/7)`,
        String(r2(PI * rad * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। क्षेत्रफल = (22/7) × ${rad}² = ${r2(PI * rad * rad)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Area = (22/7) × ${rad}² = ${r2(PI * rad * rad)} cm².`,
        { kind: "circle", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const rad = pick(r, [7, 14]);
      return mk(topicId,
        `आकृति में अर्धवृत्त की त्रिज्या का नाप आकृति पर दिया गया है। अर्धवृत्त की परिधि कितनी है? (π = 22/7)`,
        `The radius of the semicircle is marked in the figure. What is its perimeter? (π = 22/7)`,
        String(r2(PI * rad + 2 * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। परिधि = (22/7) × ${rad} + 2 × ${rad} = ${r2(PI * rad + 2 * rad)} सेमी।`,
        `Radius from the figure is ${rad} cm. Perimeter = (22/7) × ${rad} + 2 × ${rad} = ${r2(PI * rad + 2 * rad)} cm.`,
        { kind: "semicircle", labels: [`${rad} सेमी`] }); },
    (r) => { const a = pick(r, [70, 90, 110, 130]);
      return mk(topicId,
        `आकृति में चक्रीय चतुर्भुज का एक कोण आकृति पर दिया गया है। उसके सामने वाला कोण कितना होगा?`,
        `In the figure, one angle of the cyclic quadrilateral is given on the figure. What will be the opposite angle?`,
        String(180 - a),
        `एक कोण आकृति से ${a}° है। चक्रीय चतुर्भुज के सम्मुख कोणों का योग 180° होता है: 180 − ${a} = ${180 - a}°।`,
        `One angle from the figure is ${a}°. Opposite angles of a cyclic quadrilateral add up to 180°: 180 − ${a} = ${180 - a}°.`,
        { kind: "circle-angle", labels: [`${a}°`, "?"] }); },
    (r) => { const rad = pick(r, [7, 14]), n = ri(r, 3, 6);
      return mk(topicId,
        `आकृति में वृत्त की त्रिज्या का नाप आकृति पर है। ऐसे ${n} वृत्तों का कुल क्षेत्रफल कितना होगा? (π = 22/7)`,
        `The radius of the circle is marked on the figure. What is the total area of ${n} such circles? (π = 22/7)`,
        String(r2(n * PI * rad * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। एक वृत्त का क्षेत्रफल ${r2(PI * rad * rad)} वर्ग सेमी, ${n} का = ${r2(n * PI * rad * rad)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. One circle has area ${r2(PI * rad * rad)} cm², so ${n} have ${r2(n * PI * rad * rad)} cm².`,
        { kind: "circle", labels: ["O", `${rad} सेमी`] }); },
  ];
  const tangentExtra: FigureTemplate[] = [
    (r) => { const a = pick(r, [50, 60, 70, 80, 100, 120]);
      return mk(topicId,
        `आकृति में बाहरी बिंदु से खींची दो स्पर्श रेखाओं के बीच का कोण आकृति पर दिया गया है। दोनों स्पर्श बिंदुओं पर बने त्रिज्या-कोणों का योग कितना होगा?`,
        `In the figure, the angle between the two tangents drawn from an external point is given on the figure. What is the sum of the angles at the centre between the two radii?`,
        String(180 - a),
        `स्पर्श रेखाओं के बीच का कोण आकृति से ${a}° है। केंद्र कोण = 180 − ${a} = ${180 - a}°।`,
        `The angle between the tangents from the figure is ${a}°. The angle at the centre is 180 − ${a} = ${180 - a}°.`,
        { kind: "circle-tangent", labels: ["", "", `${a}°`, ""] }); },
    (r) => { const o = pick(r, [{ rad: 3, tan: 4 }, { rad: 5, tan: 12 },
        { rad: 6, tan: 8 }, { rad: 8, tan: 15 }, { rad: 7, tan: 24 }]);
      const d = Math.sqrt(o.rad ** 2 + o.tan ** 2);
      return mk(topicId,
        `आकृति में वृत्त की त्रिज्या ${o.rad} सेमी दी गई है और स्पर्श रेखा की लंबाई का नाप आकृति पर है। बाहरी बिंदु की केंद्र से दूरी कितनी है?`,
        `In the figure, the radius of the circle is ${o.rad} cm and the length of the tangent is marked on the figure. What is the distance of the external point from the centre?`,
        String(d),
        `स्पर्श रेखा आकृति से ${o.tan} सेमी है। दूरी = √(${o.rad}² + ${o.tan}²) = ${d} सेमी।`,
        `Tangent from the figure is ${o.tan} cm. Distance = √(${o.rad}²+${o.tan}²) = ${d} cm.`,
        { kind: "circle-tangent", labels: [`${o.tan} सेमी`, `${o.rad} सेमी`, "", "?"] }); },
    (r) => { const o = pick(r, [{ rad: 3, d: 5 }, { rad: 5, d: 13 }, { rad: 6, d: 10 }]);
      const tan = Math.round(Math.sqrt(o.d ** 2 - o.rad ** 2));
      return mk(topicId,
        `आकृति में बाहरी बिंदु से दो स्पर्श रेखाएँ खींची गई हैं, त्रिज्या ${o.rad} सेमी है और केंद्र से दूरी का नाप आकृति पर दिया गया है। दोनों स्पर्श रेखाओं की कुल लंबाई कितनी है?`,
        `In the figure, two tangents are drawn from an external point, the radius is ${o.rad} cm and the distance from the centre is marked on the figure. What is the total length of the two tangents?`,
        String(2 * tan),
        `दूरी आकृति से ${o.d} सेमी है। एक स्पर्श रेखा = √(${o.d}² − ${o.rad}²) = ${tan} सेमी, दोनों का योग = ${2 * tan} सेमी।`,
        `Distance from the figure is ${o.d} cm. One tangent = √(${o.d}²−${o.rad}²) = ${tan} cm, so both together are ${2 * tan} cm.`,
        { kind: "circle-tangent", labels: ["?", `${o.rad} सेमी`, "", `${o.d} सेमी`] }); },
  ];
  if (/chord/i.test(sub)) return [all[2], all[3], all[0]];
  if (/sector|segment/i.test(sub)) return [all[4], all[6], all[1], all[7], all[10]];
  if (/tangent/i.test(sub)) return [all[5], all[0], ...tangentExtra];
  return [...all, ...tangentExtra];
}

// --- Visualising solid shapes ------------------------------------
function visualSolidTemplates(topicId: string, sub: string): FigureTemplate[] {
  const all: FigureTemplate[] = [
    (r) => { const s = ri(r, 3, 10);
      return mk(topicId,
        `आकृति में घन के जाल (net) की एक भुजा का नाप आकृति पर दिया गया है। जाल से बने घन का कुल पृष्ठ क्षेत्रफल कितना होगा?`,
        `In the figure, one side of the net of a cube is marked on the figure. What will be the total surface area of the cube formed from the net?`,
        String(6 * s * s),
        `भुजा आकृति से ${s} सेमी है। जाल में 6 वर्ग हैं, कुल पृष्ठ = 6 × ${s}² = ${6 * s * s} वर्ग सेमी।`,
        `Side from the figure is ${s} cm. The net has 6 squares, total surface area = 6 × ${s}² = ${6 * s * s} cm².`,
        { kind: "net", labels: [`${s} सेमी`, "", ""] }); },
    (r) => { const l = ri(r, 6, 13), w = ri(r, 4, 8), h = ri(r, 3, 7);
      return mk(topicId,
        `आकृति में घनाभ की लंबाई ${l} सेमी और चौड़ाई ${w} सेमी है, ऊँचाई का नाप आकृति पर दिया गया है। घनाभ का आयतन कितना है?`,
        `In the figure, the cuboid has length ${l} cm and breadth ${w} cm, and its height is marked on the figure. What is its volume?`,
        String(l * w * h),
        `ऊँचाई आकृति से ${h} सेमी है। आयतन = ${l} × ${w} × ${h} = ${l * w * h} घन सेमी।`,
        `Height from the figure is ${h} cm. Volume = ${l} × ${w} × ${h} = ${l * w * h} cm³.`,
        { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${w} सेमी`] }); },
    (r) => { const s = ri(r, 4, 11);
      return mk(topicId,
        `आकृति में घन की भुजा का नाप आकृति पर है। घन की सभी कोरौं की लंबाइयों का योग कितना है?`,
        `The edge of the cube is marked on the figure. What is the sum of the lengths of all its edges?`,
        String(12 * s),
        `भुजा आकृति से ${s} सेमी है। योग = 12 × ${s} = ${12 * s} सेमी।`,
        `Edge from the figure is ${s} cm. Sum = 12 × ${s} = ${12 * s} cm.`,
        { kind: "cube", labels: [`${s} सेमी`, "", ""] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 6, 15);
      return mk(topicId,
        `आकृति में बेलन की ऊँचाई ${h} सेमी दी गई है, त्रिज्या का नाप आकृति पर है। बेलन का वक्र पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `In the figure, the cylinder has height ${h} cm and its radius is marked on the figure. What is its curved surface area? (π = 22/7)`,
        String(r2(2 * PI * rad * h)),
        `त्रिज्या आकृति से ${rad} सेमी है। वक्र पृष्ठ = 2 × (22/7) × ${rad} × ${h} = ${r2(2 * PI * rad * h)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Curved surface area = 2 × (22/7) × ${rad} × ${h} = ${r2(2 * PI * rad * h)} cm².`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
    (r) => { const o = pick(r, [{ rad: 6, h: 8 }, { rad: 5, h: 12 }, { rad: 7, h: 24 }]);
      const l = Math.sqrt(o.rad ** 2 + o.h ** 2);
      return mk(topicId,
        `आकृति में शंकु की ऊँचाई ${o.h} सेमी है और त्रिज्या का नाप आकृति पर दिया गया है। शंकु की तिरछी ऊँचाई कितनी है?`,
        `In the figure, the cone has height ${o.h} cm and its radius is marked on the figure. What is its slant height?`,
        String(l),
        `त्रिज्या आकृति से ${o.rad} सेमी है। तिरछी ऊँचाई = √(${o.rad}² + ${o.h}²) = ${l} सेमी।`,
        `Radius from the figure is ${o.rad} cm. Slant height = √(${o.rad}²+${o.h}²) = ${l} cm.`,
        { kind: "cone", labels: [`${o.h} सेमी`, `${o.rad} सेमी`, "l = ?"] }); },
    (r) => { const rad = pick(r, [7, 14, 21]);
      return mk(topicId,
        `आकृति में गोले की त्रिज्या आकृति पर लिखी है। गोले का पृष्ठ क्षेत्रफल कितना है? (π = 22/7)`,
        `The radius of the sphere is written on the figure. What is its surface area? (π = 22/7)`,
        String(r2(4 * PI * rad * rad)),
        `त्रिज्या आकृति से ${rad} सेमी है। पृष्ठ क्षेत्रफल = 4 × (22/7) × ${rad}² = ${r2(4 * PI * rad * rad)} वर्ग सेमी।`,
        `Radius from the figure is ${rad} cm. Surface area = 4 × (22/7) × ${rad}² = ${r2(4 * PI * rad * rad)} cm².`,
        { kind: "sphere", labels: ["O", `${rad} सेमी`] }); },
    (r) => { const base = ri(r, 6, 12), h = ri(r, 5, 11);
      return mk(topicId,
        `आकृति में पिरामिड के आधार की भुजा ${base} सेमी दी गई है और ऊँचाई का नाप आकृति पर है। पिरामिड का आयतन कितना है?`,
        `In the figure, the base side of the pyramid is ${base} cm and its height is marked on the figure. What is its volume?`,
        String(r2(base * base * h / 3)),
        `ऊँचाई आकृति से ${h} सेमी है। आयतन = (1/3) × ${base}² × ${h} = ${r2(base * base * h / 3)} घन सेमी।`,
        `Height from the figure is ${h} cm. Volume = (1/3) × ${base}² × ${h} = ${r2(base * base * h / 3)} cm³.`,
        { kind: "pyramid", labels: [`${base} सेमी`, `${h} सेमी`, ""] }); },
    (r) => { const f = 6, e = 12;
      return mk(topicId,
        `आकृति में घन के फलकों और कोरौं की संख्या आकृति पर दी गई है। ऑयलर सूत्र से शीर्षों की संख्या कितनी होगी?`,
        `In the figure, the numbers of faces and edges of the cube are given on the figure. Using Euler's formula, how many vertices does it have?`,
        String(2 - f + e),
        `ऑयलर सूत्र: फलक + शीर्ष − कोर = 2, इसलिए शीर्ष = 2 − ${f} + ${e} = ${2 - f + e}।`,
        `Euler's formula: faces + vertices − edges = 2, so vertices = 2 − ${f} + ${e} = ${2 - f + e}.`,
        { kind: "cube", labels: [`F = ${f}`, `E = ${e}`, ""] }); },
    (r) => { const s = ri(r, 3, 9);
      return mk(topicId,
        `आकृति में घन के जाल (net) की एक भुजा का नाप आकृति पर है। जाल की बाहरी सीमा की कुल लंबाई कितनी है?`,
        `In the figure, one side of the net of a cube is marked on the figure. What is the total length of the outer boundary of the net?`,
        String(14 * s),
        `भुजा आकृति से ${s} सेमी है। जाल की बाहरी सीमा में 14 भुजाएँ हैं: 14 × ${s} = ${14 * s} सेमी।`,
        `Side from the figure is ${s} cm. The outer boundary of the net has 14 sides: 14 × ${s} = ${14 * s} cm.`,
        { kind: "net", labels: [`${s} सेमी`, "", ""] }); },
    (r) => { const l = ri(r, 7, 14), w = ri(r, 4, 9), h = ri(r, 3, 8);
      return mk(topicId,
        `आकृति में घनाभ की लंबाई ${l} सेमी और चौड़ाई ${w} सेमी दी गई है, ऊँचाई का नाप आकृति पर है। घनाभ को सामने से देखने पर दिखने वाले फलक का क्षेत्रफल कितना होगा?`,
        `In the figure, the cuboid has length ${l} cm and breadth ${w} cm, and its height is marked on the figure. What is the area of the face seen from the front?`,
        String(l * h),
        `ऊँचाई आकृति से ${h} सेमी है। सामने वाला फलक = लंबाई × ऊँचाई = ${l} × ${h} = ${l * h} वर्ग सेमी।`,
        `Height from the figure is ${h} cm. Front face = length × height = ${l} × ${h} = ${l * h} cm².`,
        { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${w} सेमी`] }); },
    (r) => { const l = ri(r, 7, 14), w = ri(r, 4, 9), h = ri(r, 3, 8);
      return mk(topicId,
        `आकृति में घनाभ की लंबाई ${l} सेमी और ऊँचाई ${h} सेमी है, चौड़ाई आकृति पर लिखी है। घनाभ को ऊपर से देखने पर दिखने वाले फलक का क्षेत्रफल कितना होगा?`,
        `In the figure, the cuboid has length ${l} cm and height ${h} cm, and its breadth is written on the figure. What is the area of the face seen from the top?`,
        String(l * w),
        `चौड़ाई आकृति से ${w} सेमी है। ऊपर वाला फलक = लंबाई × चौड़ाई = ${l} × ${w} = ${l * w} वर्ग सेमी।`,
        `Breadth from the figure is ${w} cm. Top face = length × breadth = ${l} × ${w} = ${l * w} cm².`,
        { kind: "cuboid", labels: [`${l} सेमी`, `${h} सेमी`, `${w} सेमी`] }); },
    (r) => { const s = ri(r, 4, 11);
      return mk(topicId,
        `आकृति में घन की भुजा का नाप आकृति पर दिया गया है। घन का कुल पृष्ठ क्षेत्रफल कितना है?`,
        `The edge of the cube is marked in the figure. What is its total surface area?`,
        String(6 * s * s),
        `भुजा आकृति से ${s} सेमी है। कुल पृष्ठ = 6 × ${s}² = ${6 * s * s} वर्ग सेमी।`,
        `Edge from the figure is ${s} cm. Total surface area = 6 × ${s}² = ${6 * s * s} cm².`,
        { kind: "cube", labels: [`${s} सेमी`, "", ""] }); },
    (r) => { const rad = pick(r, [7, 14]), h = ri(r, 6, 16);
      return mk(topicId,
        `आकृति में बेलन की ऊँचाई ${h} सेमी दी गई है, त्रिज्या का नाप आकृति पर है। बेलन का आयतन कितना है? (π = 22/7)`,
        `In the figure, the cylinder has height ${h} cm and its radius is marked on the figure. What is its volume? (π = 22/7)`,
        String(r2(PI * rad * rad * h)),
        `त्रिज्या आकृति से ${rad} सेमी है। आयतन = (22/7) × ${rad}² × ${h} = ${r2(PI * rad * rad * h)} घन सेमी।`,
        `Radius from the figure is ${rad} cm. Volume = (22/7) × ${rad}² × ${h} = ${r2(PI * rad * rad * h)} cm³.`,
        { kind: "cylinder", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
  ];
  if (/net/i.test(sub)) return [all[0], all[2], all[1]];
  if (/faces|edges|vertices|euler/i.test(sub)) return [all[7], all[2], all[0]];
  if (/view|cross/i.test(sub)) return [all[1], all[2], all[3]];
  return all;
}

// --- Data / graph / coordinate -----------------------------------
function dataTemplates(topicId: string): FigureTemplate[] {
  return [
    (r) => { const a = ri(r, 4, 12), b = a + ri(r, 3, 9), c = ri(r, 5, 14);
      return mk(topicId,
        `आकृति में बार ग्राफ़ के तीन बारों के मान आकृति पर दिए गए हैं। तीनों बारों के मानों का योग कितना है?`,
        `In the figure, the values of the three bars are given on the bar graph. What is the sum of the three values?`,
        String(a + b + c),
        `बारों के मान आकृति से ${a}, ${b} और ${c} हैं। योग = ${a} + ${b} + ${c} = ${a + b + c}।`,
        `The bar values from the figure are ${a}, ${b} and ${c}. Sum = ${a}+${b}+${c} = ${a + b + c}.`,
        { kind: "bar-graph", values: [a, b, c], labels: ["A", "B", "C"] }); },
    (r) => { const a = ri(r, 5, 11), b = a + ri(r, 4, 10);
      return mk(topicId,
        `आकृति में बार ग्राफ़ के दो बारों के मान आकृति पर लिखे हैं। बड़े बार का मान छोटे बार से कितना ज़्यादा है?`,
        `In the figure, the values of two bars are written on the bar graph. How much greater is the bigger bar than the smaller bar?`,
        String(b - a),
        `मान आकृति से ${a} और ${b} हैं। अंतर = ${b} − ${a} = ${b - a}।`,
        `The values from the figure are ${a} and ${b}. Difference = ${b} − ${a} = ${b - a}.`,
        { kind: "bar-graph", values: [a, b], labels: ["A", "B"] }); },
    (r) => { const a = 2 * ri(r, 3, 8), b = 2 * ri(r, 4, 9), c = 2 * ri(r, 5, 10), d = 2 * ri(r, 3, 7);
      return mk(topicId,
        `आकृति में बार ग्राफ़ के चार बारों के मान आकृति पर दिए गए हैं। चारों मानों का औसत कितना है?`,
        `In the figure, the values of four bars are given on the bar graph. What is the mean of the four values?`,
        String((a + b + c + d) / 4),
        `मान आकृति से ${a}, ${b}, ${c} और ${d} हैं। औसत = ${a + b + c + d} ÷ 4 = ${(a + b + c + d) / 4}।`,
        `The values from the figure are ${a}, ${b}, ${c} and ${d}. Mean = ${a + b + c + d} ÷ 4 = ${(a + b + c + d) / 4}.`,
        { kind: "bar-graph", values: [a, b, c, d], labels: ["A", "B", "C", "D"] }); },
  ];
}
function dataExtraTemplates(topicId: string): FigureTemplate[] {
  return [
    (r) => { const a = ri(r, 4, 10), b = a + ri(r, 5, 11), c = ri(r, 6, 13);
      return mk(topicId,
        `आकृति में बार ग्राफ़ के तीन बारों के मान आकृति पर दिए गए हैं। सबसे बड़े और सबसे छोटे मान का अंतर कितना है?`,
        `In the figure, the values of three bars are given on the bar graph. What is the difference between the greatest and the smallest value?`,
        String(Math.max(a, b, c) - Math.min(a, b, c)),
        `मान आकृति से ${a}, ${b} और ${c} हैं। अंतर = ${Math.max(a, b, c)} − ${Math.min(a, b, c)} = ${Math.max(a, b, c) - Math.min(a, b, c)}।`,
        `The values from the figure are ${a}, ${b} and ${c}. Difference = ${Math.max(a, b, c)} − ${Math.min(a, b, c)} = ${Math.max(a, b, c) - Math.min(a, b, c)}.`,
        { kind: "bar-graph", values: [a, b, c], labels: ["A", "B", "C"] }); },
    (r) => { const a = ri(r, 5, 12), b = ri(r, 6, 14), c = ri(r, 4, 11), d = ri(r, 7, 15);
      return mk(topicId,
        `आकृति में बार ग्राफ़ के चार बारों के मान आकृति पर लिखे हैं। चारों मानों का योग कितना है?`,
        `In the figure, the values of four bars are written on the bar graph. What is the sum of the four values?`,
        String(a + b + c + d),
        `मान आकृति से ${a}, ${b}, ${c} और ${d} हैं। योग = ${a + b + c + d}।`,
        `The values from the figure are ${a}, ${b}, ${c} and ${d}. Sum = ${a + b + c + d}.`,
        { kind: "bar-graph", values: [a, b, c, d], labels: ["A", "B", "C", "D"] }); },
    (r) => { const a = ri(r, 6, 13), b = a + ri(r, 3, 8);
      return mk(topicId,
        `आकृति में बार ग्राफ़ के दो बारों के मान आकृति पर दिए गए हैं। दोनों मानों का योग कितना है?`,
        `In the figure, the values of two bars are given on the bar graph. What is the sum of the two values?`,
        String(a + b),
        `मान आकृति से ${a} और ${b} हैं। योग = ${a} + ${b} = ${a + b}।`,
        `The values from the figure are ${a} and ${b}. Sum = ${a} + ${b} = ${a + b}.`,
        { kind: "bar-graph", values: [a, b], labels: ["A", "B"] }); },
  ];
}
function coordTemplates(topicId: string): FigureTemplate[] {
  return [
    (r) => { const o = pick(r, [{ x: 3, y: 4 }, { x: 6, y: 8 }, { x: 5, y: 12 }, { x: 8, y: 6 }]);
      const dist = Math.sqrt(o.x ** 2 + o.y ** 2);
      return mk(topicId,
        `आकृति में बिंदु के निर्देशांक आकृति पर दिए गए हैं। मूल-बिंदु से इस बिंदु की दूरी कितनी है?`,
        `In the figure, the coordinates of the point are given on the figure. What is its distance from the origin?`,
        String(dist),
        `बिंदु आकृति से (${o.x}, ${o.y}) है। दूरी = √(${o.x}² + ${o.y}²) = ${dist}।`,
        `The point from the figure is (${o.x}, ${o.y}). Distance = √(${o.x}²+${o.y}²) = ${dist}.`,
        { kind: "coordinate-distance", labels: ["(0, 0)", `(${o.x}, ${o.y})`] }); },
    (r) => { const x = ri(r, 2, 9), y = ri(r, 3, 10);
      return mk(topicId,
        `आकृति में बिंदु के निर्देशांक आकृति पर लिखे हैं। बिंदु के x-निर्देशांक और y-निर्देशांक का योग कितना है?`,
        `In the figure, the coordinates of the point are written on the figure. What is the sum of its x-coordinate and y-coordinate?`,
        String(x + y),
        `बिंदु आकृति से (${x}, ${y}) है। योग = ${x} + ${y} = ${x + y}।`,
        `The point from the figure is (${x}, ${y}). Sum = ${x} + ${y} = ${x + y}.`,
        { kind: "coordinate-distance", labels: ["(0, 0)", `(${x}, ${y})`] }); },
    (r) => { const x = pick(r, [4, 6, 8, 10]), y = pick(r, [2, 4, 6, 8]);
      return mk(topicId,
        `आकृति में बिंदु के निर्देशांक आकृति पर दिए गए हैं। मूल-बिंदु और इस बिंदु के मध्य-बिंदु का x-निर्देशांक कितना है?`,
        `In the figure, the coordinates of the point are given on the figure. What is the x-coordinate of the midpoint of the origin and this point?`,
        String(x / 2),
        `बिंदु आकृति से (${x}, ${y}) है। मध्य-बिंदु का x-निर्देशांक = ${x} ÷ 2 = ${x / 2}।`,
        `The point from the figure is (${x}, ${y}). The x-coordinate of the midpoint is ${x} ÷ 2 = ${x / 2}.`,
        { kind: "coordinate-distance", labels: ["(0, 0)", `(${x}, ${y})`] }); },
    (r) => { const x = ri(r, 3, 10), y = ri(r, 2, 9);
      return mk(topicId,
        `आकृति में बिंदु के निर्देशांक आकृति पर लिखे हैं। बिंदु की दोनों अक्षों से दूरियों का योग कितना है?`,
        `In the figure, the coordinates of the point are written on the figure. What is the sum of the distances of the point from the two axes?`,
        String(x + y),
        `बिंदु आकृति से (${x}, ${y}) है। दूरियों का योग = ${x} + ${y} = ${x + y}।`,
        `The point from the figure is (${x}, ${y}). Sum of distances = ${x} + ${y} = ${x + y}.`,
        { kind: "coordinate-distance", labels: ["(0, 0)", `(${x}, ${y})`] }); },
  ];
}

/** Skill/chapter/sub-topic ke hisaab se figure template.
 *  Sub-topic bandish pakki: jis sub-topic ka naam hai, figure
 *  sawal usi ka hoga (Slant Height me volume nahi ghusega). */
export function figureTemplatesFor(skill: string, topicId: string,
  cls: number, chapterName = "", subName = ""): FigureTemplate[] {
  const ch = chapterName, sub = subName;
  const name = `${ch} ${sub}`;
  if (skill === "area") {
    if (/heron/i.test(ch)) return [...heronTemplates(topicId),
      ...triangleTemplates(topicId, sub)];
    if (/parallelograms and triangles/i.test(ch))
      return [...areaTemplates(topicId, "parallelogram"),
        ...triangleTemplates(topicId, sub)];
    return areaTemplates(topicId, sub);
  }
  if (skill === "solid") {
    const allowed = allowedSolids(ch, sub);
    if (allowed?.length === 1) {
      if (allowed[0] === "cylinder") return cylinderTemplates(topicId, sub);
      if (allowed[0] === "cone") return coneTemplates(topicId, sub);
      if (allowed[0] === "sphere") return sphereTemplates(topicId, sub);
      return cuboidCubeTemplates(topicId, sub, allowed[0]);
    }
    if (allowed && allowed.length > 1
      && allowed.every((k) => k === "cube" || k === "cuboid"))
      return cuboidCubeTemplates(topicId, sub);
    if (allowed && allowed.length > 1)
      return allowed.flatMap((k) => k === "cylinder"
        ? cylinderTemplates(topicId, sub) : k === "cone"
        ? coneTemplates(topicId, sub) : sphereTemplates(topicId, sub));
    return visualSolidTemplates(topicId, sub);
  }
  if (skill === "triangle") return triangleTemplates(topicId, sub);
  if (skill === "angle") {
    if (/euclid/i.test(ch)) return [];
    return angleTemplates(topicId, ch, sub);
  }
  if (skill === "circle") return circleTemplates(topicId, sub);
  if (skill === "measure") {
    if (/volume/i.test(ch)) return cuboidCubeTemplates(topicId, sub);
    if (/measurement/i.test(ch)) return areaTemplates(topicId, "perimeter");
    return [];
  }
  if (skill === "shape") {
    if (/three dimensional|3d|solid/i.test(name))
      return visualSolidTemplates(topicId, sub);
    return [];
  }
  if (skill === "data" || skill === "graph") {
    if (/probabilit/i.test(name)) return [];
    return [...dataTemplates(topicId), ...dataExtraTemplates(topicId)];
  }
  if (skill === "coord") return coordTemplates(topicId);
  void cls;
  return [];
}

/** Class 10 chapter ke figure template (topicId chapter ke asal
 *  topic ka — eligibility bandish waisi hi chalegi). */
export function class10FigureTemplates(chapterId: string): FigureTemplate[] {
  switch (chapterId) {
    case "ch06": return [
      ...triangleTemplates("ch06-criteria", ""),
      (r) => { const k = ri(r, 2, 5), de = 3 * k, bc = 5 * k;
        return mk("ch06-bpt",
          `आकृति में त्रिभुज ABC में DE ∥ BC है, AD : DB = 3 : 2 दिया गया है और BC का नाप आकृति पर है। DE की लंबाई कितनी है?`,
          `In the figure, DE is parallel to BC in triangle ABC, AD : DB = 3 : 2 is given and BC is marked on the figure. What is the length of DE?`,
          String(de),
          `BC आकृति से ${bc} सेमी है। DE = (3/5) × ${bc} = ${de} सेमी।`,
          `BC from the figure is ${bc} cm. DE = (3/5) × ${bc} = ${de} cm.`,
          { kind: "similar-triangles", labels: ["", "", "", `${bc} सेमी`] }); },
      (r) => { const a = ri(r, 3, 8), b = a + ri(r, 2, 6);
        return mk("ch06-area",
          `आकृति में दो समरूप त्रिभुजों की संगत भुजाएँ ${a} सेमी और ${b} सेमी दी गई हैं। उनके क्षेत्रफलों का अनुपात कितना है?`,
          `In the figure, the corresponding sides of two similar triangles are ${a} cm and ${b} cm. What is the ratio of their areas?`,
          `${a * a}:${b * b}`,
          `क्षेत्रफलों का अनुपात भुजाओं के वर्गों का अनुपात होता है: ${a}² : ${b}² = ${a * a} : ${b * b}।`,
          `The ratio of areas is the ratio of squares of sides: ${a}² : ${b}² = ${a * a} : ${b * b}.`,
          { kind: "similar-triangles", labels: [`${a} सेमी`, `${b} सेमी`, "", ""] }); },
    ];
    case "ch07": return coordTemplates("ch07-distance");
    case "ch08": return [
      (r) => { const o = pick(r, [{ a: 3, b: 4 }, { a: 5, b: 12 }, { a: 8, b: 15 }]);
        const hyp = Math.sqrt(o.a ** 2 + o.b ** 2);
        return mk("ch08-ratios",
          `आकृति में समकोण त्रिभुज की लंब भुजा ${o.a} सेमी दी गई है और आधार का नाप आकृति पर है। कर्ण की लंबाई कितनी है?`,
          `In the figure, the perpendicular of the right triangle is ${o.a} cm and the base is marked on the figure. What is the hypotenuse?`,
          String(hyp),
          `आधार आकृति से ${o.b} सेमी है। कर्ण = √(${o.a}² + ${o.b}²) = ${hyp} सेमी।`,
          `Base from the figure is ${o.b} cm. Hypotenuse = √(${o.a}²+${o.b}²) = ${hyp} cm.`,
          { kind: "right-triangle", labels: ["A", "B", "C", `${o.a} सेमी`, `${o.b} सेमी`, "?"] }); },
      (r) => { const o = pick(r, [{ a: 3, b: 4 }, { a: 5, b: 12 }, { a: 8, b: 15 }]);
        const hyp = Math.sqrt(o.a ** 2 + o.b ** 2);
        return mk("ch08-ratios",
          `आकृति में समकोण त्रिभुज की लंब भुजा ${o.a} सेमी दी गई है, आधार का नाप आकृति पर है। आधार कोण के लिए tan का मान कितना है?`,
          `In the figure, the perpendicular of the right triangle is ${o.a} cm and the base is marked on the figure. What is the value of tan of the base angle?`,
          `${o.a}/${o.b}`,
          `आधार आकृति से ${o.b} सेमी है। tan = लंब/आधार = ${o.a}/${o.b}।`,
          `Base from the figure is ${o.b} cm. tan = perpendicular/base = ${o.a}/${o.b}.`,
          { kind: "right-triangle", labels: ["A", "B", "C", `${o.a} सेमी`, `${o.b} सेमी`, `${hyp} सेमी`] }); },
      (r) => { const o = pick(r, [{ a: 3, b: 4 }, { a: 5, b: 12 }, { a: 8, b: 15 }]);
        const hyp = Math.sqrt(o.a ** 2 + o.b ** 2);
        return mk("ch08-ratios",
          `आकृति में समकोण त्रिभुज का आधार ${o.b} सेमी है, लंब भुजा का नाप आकृति पर दिया गया है। आधार कोण के लिए sin का मान कितना है?`,
          `In the figure, the base of the right triangle is ${o.b} cm and the perpendicular is marked on the figure. What is the value of sin of the base angle?`,
          `${o.a}/${hyp}`,
          `लंब भुजा आकृति से ${o.a} सेमी है, कर्ण ${hyp} सेमी। sin = लंब/कर्ण = ${o.a}/${hyp}।`,
          `Perpendicular from the figure is ${o.a} cm and hypotenuse is ${hyp} cm. sin = perpendicular/hypotenuse = ${o.a}/${hyp}.`,
          { kind: "right-triangle", labels: ["A", "B", "C", `${o.a} सेमी`, `${o.b} सेमी`, `${hyp} सेमी`] }); },
      (r) => { const o = pick(r, [{ a: 3, b: 4 }, { a: 6, b: 8 }, { a: 5, b: 12 }]);
        const hyp = Math.sqrt(o.a ** 2 + o.b ** 2);
        return mk("ch08-ratios",
          `आकृति में समकोण त्रिभुज की लंब भुजा ${o.a} सेमी दी गई है, आधार आकृति पर लिखा है। त्रिभुज का परिमाप कितना है?`,
          `In the figure, the perpendicular of the right triangle is ${o.a} cm and the base is written on the figure. What is its perimeter?`,
          String(o.a + o.b + hyp),
          `आधार आकृति से ${o.b} सेमी है, कर्ण ${hyp} सेमी। परिमाप = ${o.a} + ${o.b} + ${hyp} = ${o.a + o.b + hyp} सेमी।`,
          `Base from the figure is ${o.b} cm and hypotenuse is ${hyp} cm. Perimeter = ${o.a}+${o.b}+${hyp} = ${o.a + o.b + hyp} cm.`,
          { kind: "right-triangle", labels: ["A", "B", "C", `${o.a} सेमी`, `${o.b} सेमी`, ""] }); },
    ];
    case "ch09": return [
      (r) => { const h = pick(r, [10, 15, 20, 25, 30]);
        return mk("ch09-height-distance",
          `आकृति में मीनार की ऊँचाई ${h} मीटर दी गई है और उन्नयन कोण 45° है। मीनार के पाद से देखने वाले की दूरी कितनी है?`,
          `In the figure, the height of the tower is ${h} m and the angle of elevation is 45°. What is the distance of the observer from the foot of the tower?`,
          String(h),
          `tan 45° = 1, इसलिए दूरी = ऊँचाई = ${h} मीटर।`,
          `tan 45° = 1, so distance = height = ${h} m.`,
          { kind: "height-distance", values: [45], labels: [`${h} मीटर`, "?", "45°", ""] }); },
      (r) => { const d = pick(r, [12, 18, 24, 30]);
        return mk("ch09-height-distance",
          `आकृति में मीनार के पाद से दूरी ${d} मीटर दी गई है और उन्नयन कोण 45° है। मीनार की ऊँचाई कितनी है?`,
          `In the figure, the distance from the foot of the tower is ${d} m and the angle of elevation is 45°. What is the height of the tower?`,
          String(d),
          `tan 45° = 1, इसलिए ऊँचाई = दूरी = ${d} मीटर।`,
          `tan 45° = 1, so height = distance = ${d} m.`,
          { kind: "height-distance", values: [45], labels: ["?", `${d} मीटर`, "45°", ""] }); },
      (r) => { const h = pick(r, [12, 18, 24, 30]), extra = ri(r, 3, 9);
        return mk("ch09-height-distance",
          `आकृति में मीनार की ऊँचाई ${h} मीटर दी गई है, उन्नयन कोण 45° है और देखने वाला मीनार से ${extra} मीटर और दूर हट जाता है। अब मीनार के पाद से उसकी दूरी कितनी होगी?`,
          `In the figure, the height of the tower is ${h} m, the angle of elevation is 45° and the observer moves ${extra} m further away from the tower. What is his distance from the foot of the tower now?`,
          String(h + extra),
          `45° पर दूरी = ऊँचाई = ${h} मीटर थी। ${extra} मीटर और दूर हटने पर दूरी = ${h} + ${extra} = ${h + extra} मीटर।`,
          `At 45° the distance was equal to the height, ${h} m. Moving ${extra} m further makes it ${h} + ${extra} = ${h + extra} m.`,
          { kind: "height-distance", values: [45], labels: [`${h} मीटर`, "?", "45°", ""] }); },
      (r) => { const d = pick(r, [15, 20, 25, 35]), cut = ri(r, 2, 8);
        return mk("ch09-height-distance",
          `आकृति में मीनार के पाद से दूरी ${d} मीटर दी गई है, उन्नयन कोण 45° है। मीनार की ऊँचाई दूरी से ${cut} मीटर कम करके कितनी बचेगी?`,
          `In the figure, the distance from the foot of the tower is ${d} m and the angle of elevation is 45°. How much is left when the height of the tower is reduced by ${cut} m from the distance?`,
          String(d - cut),
          `45° पर ऊँचाई = दूरी = ${d} मीटर। ${cut} मीटर कम करने पर ${d} − ${cut} = ${d - cut} मीटर बचेगी।`,
          `At 45° the height equals the distance, ${d} m. Reducing by ${cut} m leaves ${d} − ${cut} = ${d - cut} m.`,
          { kind: "height-distance", values: [45], labels: ["?", `${d} मीटर`, "45°", ""] }); },
    ];
    case "ch10": return circleTemplates("ch10-tangent", "tangent");
    case "ch11": return [
      ...angleTemplates("ch11-divide", "Constructions", "Construction of Triangles"),
      ...circleTemplates("ch11-tangents", "tangent"),
      (r) => { const total = pick(r, [10, 12]), p = ri(r, 2, 4), q = ri(r, 1, 3);
        const part = r2(total * p / (p + q));
        return mk("ch11-divide",
          `आकृति में रेखाखंड AB स्केल पर रखा है और उसके सिरों के निशान आकृति पर हैं। उसे ${p} : ${q} के अनुपात में बाँटने पर बड़ा भाग कितना होगा?`,
          `In the figure, segment AB is placed on a scale and the marks at its ends are shown. When it is divided in the ratio ${p} : ${q}, what is the bigger part?`,
          String(part),
          `रेखाखंड आकृति के निशानों से ${total} सेमी है। बड़ा भाग = ${total} × ${p}/${p + q} = ${part} सेमी।`,
          `The segment from the marks in the figure is ${total} cm. Bigger part = ${total} × ${p}/${p + q} = ${part} cm.`,
          { kind: "ruler", values: [15, 1, 1 + total], labels: ["A", "B", ""] }); },
    ];
    case "ch12": return [
      ...circleTemplates("ch12-sector", "sector"),
      (r) => { const rad = pick(r, [7, 14]), a = pick(r, [60, 90, 120]);
        return mk("ch12-sector",
          `आकृति में त्रिज्यखंड की त्रिज्या ${rad} सेमी है और कोण का नाप आकृति पर दिया गया है। चाप की लंबाई कितनी है? (π = 22/7)`,
          `In the figure, the sector has radius ${rad} cm and its angle is marked on the figure. What is the length of the arc? (π = 22/7)`,
          String(r2(a / 360 * 2 * PI * rad)),
          `कोण आकृति से ${a}° है। चाप = (${a}/360) × 2 × (22/7) × ${rad} = ${r2(a / 360 * 2 * PI * rad)} सेमी।`,
          `Angle from the figure is ${a}°. Arc = (${a}/360) × 2 × (22/7) × ${rad} = ${r2(a / 360 * 2 * PI * rad)} cm.`,
          { kind: "circle-sector", labels: [`${rad} सेमी`, `${a}°`] }); },
      (r) => { const s = pick(r, [14, 28]), rad = s / 2;
        return mk("ch12-combination",
          `आकृति में वर्ग की भुजा ${s} सेमी दी गई है और उसके अंदर बने वृत्त की त्रिज्या का नाप आकृति पर है। वर्ग के क्षेत्रफल और वृत्त के क्षेत्रफल का अंतर कितना है? (π = 22/7)`,
          `In the figure, the side of the square is ${s} cm and the radius of the circle inside it is marked on the figure. What is the difference between the area of the square and the area of the circle? (π = 22/7)`,
          String(r2(s * s - PI * rad * rad)),
          `त्रिज्या आकृति से ${rad} सेमी है। अंतर = ${s * s} − (22/7)×${rad}² = ${r2(s * s - PI * rad * rad)} वर्ग सेमी।`,
          `Radius from the figure is ${rad} cm. Difference = ${s * s} − (22/7)×${rad}² = ${r2(s * s - PI * rad * rad)} cm².`,
          { kind: "circle", labels: ["O", `${rad} सेमी`] }); },
    ];
    case "ch13": return [
      ...coneTemplates("ch13-combination", ""),
      ...cylinderTemplates("ch13-combination", ""),
      ...sphereTemplates("ch13-combination", ""),
      ...cuboidCubeTemplates("ch13-conversion", ""),
      (r) => { const rad = pick(r, [7, 14]), h = ri(r, 15, 30);
        const coneH = h - rad;
        const vol = r2(PI * rad * rad * coneH / 3 + 2 * PI * rad ** 3 / 3);
        return mk("ch13-combination",
          `आकृति में शंकु और अर्धगोले से बने ठोस की त्रिज्या ${rad} सेमी दी गई है और कुल ऊँचाई का नाप आकृति पर है। ठोस का आयतन कितना है? (π = 22/7)`,
          `In the figure, the solid made of a cone and a hemisphere has radius ${rad} cm and its total height is marked on the figure. What is its volume? (π = 22/7)`,
          String(vol),
          `कुल ऊँचाई आकृति से ${h} सेमी है, शंकु की ऊँचाई ${coneH} सेमी। आयतन = (1/3)(22/7)${rad}²×${coneH} + (2/3)(22/7)${rad}³ = ${vol} घन सेमी।`,
          `Total height from the figure is ${h} cm, so cone height is ${coneH} cm. Volume = ${vol} cm³.`,
          { kind: "cone-hemisphere", labels: [`${rad} सेमी`, `${h} सेमी`] }); },
      (r) => { const r1 = pick(r, [14, 21]), r2v = 7, h = ri(r, 6, 14);
        const vol = r2(PI * h / 3 * (r1 * r1 + r1 * r2v + r2v * r2v));
        return mk("ch13-frustum",
          `आकृति में छिन्नक की ऊँचाई ${h} सेमी और छोटी त्रिज्या ${r2v} सेमी दी गई है, बड़ी त्रिज्या का नाप आकृति पर है। छिन्नक का आयतन कितना है? (π = 22/7)`,
          `In the figure, the frustum has height ${h} cm and smaller radius ${r2v} cm, and its bigger radius is marked on the figure. What is its volume? (π = 22/7)`,
          String(vol),
          `बड़ी त्रिज्या आकृति से ${r1} सेमी है। आयतन = (1/3)(22/7)×${h}×(${r1}² + ${r1}×${r2v} + ${r2v}²) = ${vol} घन सेमी।`,
          `Bigger radius from the figure is ${r1} cm. Volume = (1/3)(22/7)×${h}×(${r1}²+${r1}×${r2v}+${r2v}²) = ${vol} cm³.`,
          { kind: "frustum", labels: [`${r2v} सेमी`, `${r1} सेमी`, `${h} सेमी`] }); },
    ];
    default: return [];
  }
}
