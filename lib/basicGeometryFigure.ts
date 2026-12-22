// Class 3 Geometry dayre wale figure sawal (Manish 22 Dec raat,
// CL03 asal case): source page 172-174 — Point, Line, Line
// Segment, Ray; scale se line segment naapna/banana; figure me
// line segments ke naam. Ye type taiyaar na the, isliye PDF
// figure type DPP me aaya hi nahi. Ab ye sawal system me pakke
// hain — dayre ke andar hi, Hindi-English dono roop ke saath,
// taaki English DPP me bhi figure sawal chayan se bahar na ho.
// Sab classes me jahan ye dayra aaye wahi chalenge; dusre
// chapter me zabardasti nahi ghusenge.
import type { FigureSpec } from "./figure";

export interface BasicGeometryDraft {
  textHi: string; textEn: string;
  answer: string; answerEn: string;
  solutionHi: string; solutionEn: string;
  options: string[]; optionsEn: string[];
  figure: FigureSpec;
  minLevel: 1 | 2 | 3 | 4; // basic/moderate/advance/olympiad
}

const numOpts = (ans: number, unitHi: string, unitEn: string) => {
  const vals = [...new Set([ans, ans + 1, Math.max(1, ans - 1), ans + 2])]
    .slice(0, 4);
  while (vals.length < 4) vals.push(vals[vals.length - 1] + 2);
  return {
    options: vals.map((v) => `${v} ${unitHi}`),
    optionsEn: vals.map((v) => `${v} ${unitEn}`),
  };
};

/** Scale par segment: shuru/ant nishan figure me, lambai bachcha
 *  naap kar nikale — jawab text/figure par kahin nahi. */
function scaleDraft(start: number, end: number, a: string, b: string,
  minLevel: 1 | 2 | 3 | 4): BasicGeometryDraft {
  const len = end - start;
  const o = numOpts(len, "सेमी", "cm");
  return {
    textHi: `आकृति में स्केल पर रेखाखंड ${a}${b} रखा है। स्केल के निशान पढ़कर रेखाखंड ${a}${b} की लंबाई कितनी है?`,
    textEn: `In the figure, line segment ${a}${b} is placed on a scale. Read the scale marks and find the length of segment ${a}${b}.`,
    answer: `${len} सेमी`, answerEn: `${len} cm`,
    solutionHi: `${a} स्केल के ${start} सेमी वाले निशान पर है और ${b} ${end} सेमी वाले निशान पर। लंबाई = ${end} − ${start} = ${len} सेमी।`,
    solutionEn: `${a} is at the ${start} cm mark and ${b} at the ${end} cm mark. Length = ${end} − ${start} = ${len} cm.`,
    ...o,
    figure: { kind: "ruler", labels: [a, b], values: [10, start, end] },
    minLevel,
  };
}

/** Point/Line/Segment/Ray pehchan ek hi figure me. */
function identifyDraft(ask: "ray" | "segment" | "line" | "point",
  minLevel: 1 | 2 | 3 | 4): BasicGeometryDraft {
  const geo = "A(8,82) B(42,82) C(58,82) D(96,82) E(8,34) F(96,34) G(52,58);"
    + " seg A-B; arrow C-D; arrow E-F; arrow F-E";
  const figure: FigureSpec = { kind: "geometry-figure", labels: [], geo };
  const names = {
    ray: { hi: "किरण", en: "ray", ansHi: "C से शुरू होकर D की ओर जाने वाली आकृति",
      ansEn: "The figure starting at C and going towards D",
      whyHi: "किरण का एक सिरा पक्का होता है और वह दूसरी ओर बिना रुके बढ़ती है। C से शुरू होकर D की ओर तीर वाली आकृति किरण है।",
      whyEn: "A ray has one fixed end and extends without stopping in the other direction. The figure starting at C with an arrow towards D is a ray." },
    segment: { hi: "रेखाखंड", en: "line segment", ansHi: "A और B के बीच वाली आकृति",
      ansEn: "The figure between A and B",
      whyHi: "रेखाखंड के दो पक्के सिरे होते हैं। A और B के बीच वाली आकृति के दोनों सिरे पक्के हैं, इसलिए वह रेखाखंड है।",
      whyEn: "A line segment has two fixed ends. The figure between A and B has both ends fixed, so it is a line segment." },
    line: { hi: "रेखा", en: "line", ansHi: "E और F से होकर दोनों ओर बढ़ने वाली आकृति",
      ansEn: "The figure through E and F extending on both sides",
      whyHi: "रेखा दोनों ओर बिना रुके बढ़ती है। E और F वाली आकृति के दोनों ओर तीर हैं, इसलिए वह रेखा है।",
      whyEn: "A line extends without stopping on both sides. The figure through E and F has arrows on both sides, so it is a line." },
    point: { hi: "बिंदु", en: "point", ansHi: "G",
      ansEn: "G",
      whyHi: "बिंदु की कोई लंबाई-चौड़ाई नहीं होती, वह सिर्फ एक जगह दिखाता है। आकृति में G अकेला बिंदु है।",
      whyEn: "A point has no length or breadth; it only shows a position. G is the single point in the figure." },
  }[ask];
  const all = [
    { hi: "A और B के बीच वाली आकृति", en: "The figure between A and B" },
    { hi: "C से शुरू होकर D की ओर जाने वाली आकृति", en: "The figure starting at C and going towards D" },
    { hi: "E और F से होकर दोनों ओर बढ़ने वाली आकृति", en: "The figure through E and F extending on both sides" },
    { hi: "G", en: "G" },
  ];
  return {
    textHi: `आकृति को ध्यान से देखिए। इनमें से ${names.hi} कौन-सी है?`,
    textEn: `Look at the figure carefully. Which of these is a ${names.en}?`,
    answer: names.ansHi, answerEn: names.ansEn,
    solutionHi: names.whyHi, solutionEn: names.whyEn,
    options: all.map((x) => x.hi), optionsEn: all.map((x) => x.en),
    figure, minLevel,
  };
}

/** Figure me line segments ke naam / ginti (page 174 jaisa). */
function namingDraft(shape: "triangle" | "quadrilateral" | "hexagon",
  ask: "list" | "count", minLevel: 1 | 2 | 3 | 4): BasicGeometryDraft {
  const shapes = {
    triangle: { pts: "A(18,18) B(84,18) C(50,86)",
      segs: "seg A-B; seg B-C; seg C-A",
      list: ["AB", "BC", "CA"], hi: "त्रिभुज", en: "triangle" },
    quadrilateral: { pts: "A(16,20) B(86,20) C(76,84) D(26,84)",
      segs: "seg A-B; seg B-C; seg C-D; seg D-A",
      list: ["AB", "BC", "CD", "DA"], hi: "चतुर्भुज", en: "quadrilateral" },
    hexagon: { pts: "A(30,14) B(72,14) C(92,50) D(72,88) E(30,88) F(10,50)",
      segs: "seg A-B; seg B-C; seg C-D; seg D-E; seg E-F; seg F-A",
      list: ["AB", "BC", "CD", "DE", "EF", "FA"], hi: "षट्भुज", en: "hexagon" },
  }[shape];
  const figure: FigureSpec = { kind: "geometry-figure", labels: [],
    geo: `${shapes.pts}; ${shapes.segs}` };
  if (ask === "count") {
    const n = shapes.list.length;
    const o = numOpts(n, "", "");
    return {
      textHi: `आकृति में बने ${shapes.hi} की भुजाएँ रेखाखंड हैं। इस आकृति में कुल कितने रेखाखंड हैं?`,
      textEn: `The sides of the ${shapes.en} in the figure are line segments. How many line segments are there in this figure in all?`,
      answer: String(n), answerEn: String(n),
      solutionHi: `रेखाखंड हैं: ${shapes.list.join(", ")}। कुल ${n} रेखाखंड हैं।`,
      solutionEn: `The line segments are: ${shapes.list.join(", ")}. There are ${n} line segments in all.`,
      options: o.options.map((x) => x.trim()),
      optionsEn: o.optionsEn.map((x) => x.trim()),
      figure, minLevel,
    };
  }
  const listText = shapes.list.join(", ");
  const wrong = [
    shapes.list.slice(0, -1).join(", "),
    [...shapes.list, "AA"].join(", "),
    shapes.list.map((x) => x.split("").reverse().join("")).join(", "),
  ];
  // Ulta naam (BA) bhi wahi segment hai — galat vikalp nahi banega.
  wrong[2] = [...shapes.list.slice(1), shapes.list[0][0] + shapes.list[0][0]].join(", ");
  return {
    textHi: `आकृति में बने ${shapes.hi} के सभी रेखाखंडों के नाम लिखिए।`,
    textEn: `Name all the line segments in the ${shapes.en} shown in the figure.`,
    answer: listText, answerEn: listText,
    solutionHi: `${shapes.hi} की हर भुजा एक रेखाखंड है: ${listText}।`,
    solutionEn: `Every side of the ${shapes.en} is a line segment: ${listText}.`,
    options: [listText, ...wrong], optionsEn: [listText, ...wrong],
    figure, minLevel,
  };
}

/** Segment jod: B beech me, naap figure ke neeche diye. */
function joinDraft(ab: number, bc: number,
  minLevel: 1 | 2 | 3 | 4): BasicGeometryDraft {
  const total = ab + bc;
  const o = numOpts(total, "सेमी", "cm");
  return {
    textHi: `आकृति में बिंदु B, रेखाखंड AC पर A और C के बीच है। AB और BC की लंबाई आकृति में दी है। पूरे रेखाखंड AC की लंबाई कितनी है?`,
    textEn: `In the figure, point B lies on segment AC, between A and C. The lengths AB and BC are given in the figure. What is the length of the whole segment AC?`,
    answer: `${total} सेमी`, answerEn: `${total} cm`,
    solutionHi: `AC = AB + BC = ${ab} + ${bc} = ${total} सेमी।`,
    solutionEn: `AC = AB + BC = ${ab} + ${bc} = ${total} cm.`,
    ...o,
    figure: { kind: "geometry-figure",
      labels: [`AB = ${ab} सेमी, BC = ${bc} सेमी`],
      geo: "A(10,50) B(48,50) C(92,50); seg A-B; seg B-C" },
    minLevel,
  };
}

/** Ray ka shuru bindu / segment ke sire pehchan. */
function endsDraft(kind: "ray-origin" | "segment-ends" | "line-through",
  minLevel: 1 | 2 | 3 | 4): BasicGeometryDraft {
  if (kind === "ray-origin") return {
    textHi: "आकृति में किरण P से शुरू होकर Q की ओर जाती है। इस किरण का पक्का सिरा (शुरू का बिंदु) कौन-सा है?",
    textEn: "In the figure, the ray starts at P and goes towards Q. Which point is the fixed end (starting point) of this ray?",
    answer: "P", answerEn: "P",
    solutionHi: "किरण जिस बिंदु से शुरू होती है वही उसका पक्का सिरा होता है। यहाँ किरण P से शुरू होती है।",
    solutionEn: "The point from which a ray starts is its fixed end. Here the ray starts at P.",
    options: ["P", "Q", "P और Q दोनों", "कोई नहीं"],
    optionsEn: ["P", "Q", "Both P and Q", "None"],
    figure: { kind: "geometry-figure", labels: [],
      geo: "P(14,50) Q(70,50) R(96,50); arrow P-R" },
    minLevel,
  };
  if (kind === "segment-ends") return {
    textHi: "आकृति में रेखाखंड MN दिखाया गया है। इस रेखाखंड के दोनों सिरे कौन-से बिंदु हैं?",
    textEn: "Line segment MN is shown in the figure. Which points are the two ends of this segment?",
    answer: "M और N", answerEn: "M and N",
    solutionHi: "रेखाखंड MN के सिरे उसके नाम के दोनों बिंदु M और N हैं।",
    solutionEn: "The ends of segment MN are the two points in its name, M and N.",
    options: ["M और N", "सिर्फ M", "सिर्फ N", "कोई सिरा नहीं"],
    optionsEn: ["M and N", "Only M", "Only N", "No ends"],
    figure: { kind: "geometry-figure", labels: [],
      geo: "M(16,50) N(86,50); seg M-N" },
    minLevel,
  };
  return {
    textHi: "आकृति में रेखा X और Y बिंदुओं से होकर दोनों ओर बढ़ती है। इस रेखा का सही नाम कौन-सा है?",
    textEn: "In the figure, the line passes through points X and Y and extends on both sides. What is the correct name of this line?",
    answer: "रेखा XY", answerEn: "Line XY",
    solutionHi: "रेखा का नाम उस पर के दो बिंदुओं से लिखा जाता है। यह रेखा X और Y से होकर जाती है, इसलिए रेखा XY।",
    solutionEn: "A line is named by two points on it. This line passes through X and Y, so it is line XY.",
    options: ["रेखा XY", "रेखाखंड XY", "किरण XY", "बिंदु XY"],
    optionsEn: ["Line XY", "Segment XY", "Ray XY", "Point XY"],
    figure: { kind: "geometry-figure", labels: [],
      geo: "X(24,50) Y(76,50) A(6,50) B(96,50); arrow A-B; arrow B-A" },
    minLevel,
  };
}

export function basicGeometryFigureDrafts(): BasicGeometryDraft[] {
  return [
    scaleDraft(0, 6, "A", "B", 1),
    scaleDraft(2, 9, "P", "Q", 2),
    scaleDraft(3, 8, "M", "N", 2),
    scaleDraft(1, 7, "C", "D", 1),
    scaleDraft(4, 10, "X", "Y", 3),
    scaleDraft(0, 4, "E", "F", 1),
    identifyDraft("ray", 1),
    identifyDraft("segment", 1),
    identifyDraft("line", 2),
    identifyDraft("point", 1),
    namingDraft("triangle", "list", 2),
    namingDraft("triangle", "count", 1),
    namingDraft("quadrilateral", "list", 2),
    namingDraft("quadrilateral", "count", 2),
    namingDraft("hexagon", "count", 3),
    namingDraft("hexagon", "list", 3),
    joinDraft(4, 3, 3),
    joinDraft(5, 6, 3),
    joinDraft(7, 4, 4),
    endsDraft("ray-origin", 2),
    endsDraft("segment-ends", 1),
    endsDraft("line-through", 3),
  ];
}
