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
  figure?: FigureSpec;
  typeKind?: string;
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
    typeKind: "scale-measure", minLevel,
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
    figure, typeKind: "identify", minLevel,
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
      figure, typeKind: "count-segments", minLevel,
    };
  }
  const listText = shapes.list.join(", ");
  // Galat vikalp bhi sochne wale hon — "AA" jaisa saaf pakda
  // jaane wala vikalp kabhi nahi (23 Dec jaanch). Ek me aakhiri
  // segment gayab, ek me beech wala gayab, ek me vikarn (diagonal)
  // ghusa hai jo bhujayein wala segment nahi hai.
  const diag = shapes.list[0][0] + shapes.list[1][1];
  const wrong = [
    shapes.list.slice(0, -1).join(", "),
    shapes.list.filter((_, i) => i !== 1).join(", "),
    [...shapes.list.slice(0, -1), diag].join(", "),
  ];
  return {
    textHi: `आकृति में बने ${shapes.hi} के सभी रेखाखंडों के नाम लिखिए।`,
    textEn: `Name all the line segments in the ${shapes.en} shown in the figure.`,
    answer: listText, answerEn: listText,
    solutionHi: `${shapes.hi} की हर भुजा एक रेखाखंड है: ${listText}।`,
    solutionEn: `Every side of the ${shapes.en} is a line segment: ${listText}.`,
    options: [listText, ...wrong], optionsEn: [listText, ...wrong],
    figure, typeKind: "name-segments", minLevel,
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
    typeKind: "join-segments", minLevel,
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
    typeKind: "ends", minLevel,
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
    typeKind: "ends", minLevel,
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
    typeKind: "ends", minLevel,
  };
}


/** Antar likhna (kitab page 174 type): do aakritiyon ka antar.
 *  Figure ki zaroorat nahi — shabdon se hi sawal poora hai,
 *  isliye sajawat figure nahi lagegi. */
function differenceDraft(pair: "line-segment" | "ray-segment" | "line-ray" | "point-segment",
  minLevel: 1 | 2 | 3 | 4): BasicGeometryDraft {
  const d = {
    "line-segment": {
      hi: "रेखा और रेखाखंड", en: "a line and a line segment",
      ansHi: "रेखा दोनों ओर बिना रुके बढ़ती है, रेखाखंड के दो पक्के सिरे होते हैं।",
      ansEn: "A line extends without stopping on both sides, while a line segment has two fixed ends.",
      wrongHi: ["रेखा के दो पक्के सिरे होते हैं, रेखाखंड दोनों ओर बढ़ता है।",
        "रेखा और रेखाखंड दोनों के दो-दो पक्के सिरे होते हैं।",
        "रेखा की लंबाई नाप सकते हैं, रेखाखंड की नहीं।"],
      wrongEn: ["A line has two fixed ends, while a line segment extends on both sides.",
        "Both a line and a line segment have two fixed ends.",
        "The length of a line can be measured, but not of a line segment."] },
    "ray-segment": {
      hi: "किरण और रेखाखंड", en: "a ray and a line segment",
      ansHi: "किरण का एक पक्का सिरा होता है और वह एक ओर बिना रुके बढ़ती है, रेखाखंड के दो पक्के सिरे होते हैं।",
      ansEn: "A ray has one fixed end and extends without stopping in one direction, while a line segment has two fixed ends.",
      wrongHi: ["किरण के दो पक्के सिरे होते हैं, रेखाखंड का एक।",
        "किरण दोनों ओर बढ़ती है, रेखाखंड एक ओर।",
        "किरण और रेखाखंड दोनों की लंबाई नाप सकते हैं।"],
      wrongEn: ["A ray has two fixed ends, while a line segment has one.",
        "A ray extends on both sides, while a line segment extends in one direction.",
        "The length of both a ray and a line segment can be measured."] },
    "line-ray": {
      hi: "रेखा और किरण", en: "a line and a ray",
      ansHi: "रेखा दोनों ओर बिना रुके बढ़ती है, किरण एक पक्के सिरे से शुरू होकर एक ही ओर बढ़ती है।",
      ansEn: "A line extends without stopping on both sides, while a ray starts at one fixed end and extends in one direction only.",
      wrongHi: ["रेखा का एक पक्का सिरा होता है, किरण का कोई नहीं।",
        "रेखा एक ओर बढ़ती है, किरण दोनों ओर।",
        "रेखा और किरण दोनों के दो-दो पक्के सिरे होते हैं।"],
      wrongEn: ["A line has one fixed end, while a ray has none.",
        "A line extends in one direction, while a ray extends on both sides.",
        "Both a line and a ray have two fixed ends."] },
    "point-segment": {
      hi: "बिंदु और रेखाखंड", en: "a point and a line segment",
      ansHi: "बिंदु सिर्फ एक जगह दिखाता है, उसकी कोई लंबाई नहीं होती; रेखाखंड दो बिंदुओं के बीच की लंबाई वाला हिस्सा है।",
      ansEn: "A point only shows a position and has no length; a line segment is the part between two points and has length.",
      wrongHi: ["बिंदु की लंबाई नाप सकते हैं, रेखाखंड की नहीं।",
        "बिंदु के दो सिरे होते हैं, रेखाखंड का एक।",
        "बिंदु और रेखाखंड दोनों दोनों ओर बढ़ते हैं।"],
      wrongEn: ["The length of a point can be measured, but not of a line segment.",
        "A point has two ends, while a line segment has one.",
        "Both a point and a line segment extend on both sides."] },
  }[pair];
  return {
    textHi: `${d.hi} में क्या अंतर है? सही बात चुनिए।`,
    textEn: `What is the difference between ${d.en}? Choose the correct statement.`,
    answer: d.ansHi, answerEn: d.ansEn,
    solutionHi: d.ansHi, solutionEn: d.ansEn,
    options: [d.ansHi, ...d.wrongHi], optionsEn: [d.ansEn, ...d.wrongEn],
    typeKind: "difference", minLevel,
  };
}

/** Khaali jagah bharna (kitab page 174 type). */
function fillBlankDraft(kind: "segment-ends" | "ray-end" | "line-sides" | "point-place" | "segment-length",
  minLevel: 1 | 2 | 3 | 4): BasicGeometryDraft {
  const d = {
    "segment-ends": {
      hi: "खाली जगह भरिए: रेखाखंड के ______ पक्के सिरे होते हैं।",
      en: "Fill in the blank: A line segment has ______ fixed ends.",
      ansHi: "दो", ansEn: "two",
      optsHi: ["दो", "एक", "कोई नहीं", "तीन"], optsEn: ["two", "one", "none", "three"],
      whyHi: "रेखाखंड दो बिंदुओं के बीच होता है, इसलिए उसके दो पक्के सिरे होते हैं।",
      whyEn: "A line segment lies between two points, so it has two fixed ends." },
    "ray-end": {
      hi: "खाली जगह भरिए: किरण का ______ पक्का सिरा होता है।",
      en: "Fill in the blank: A ray has ______ fixed end.",
      ansHi: "एक", ansEn: "one",
      optsHi: ["एक", "दो", "कोई नहीं", "तीन"], optsEn: ["one", "two", "none", "three"],
      whyHi: "किरण एक बिंदु से शुरू होकर एक ओर बढ़ती है, इसलिए उसका एक पक्का सिरा होता है।",
      whyEn: "A ray starts at one point and extends in one direction, so it has one fixed end." },
    "line-sides": {
      hi: "खाली जगह भरिए: रेखा ______ ओर बिना रुके बढ़ती है।",
      en: "Fill in the blank: A line extends without stopping on ______ sides.",
      ansHi: "दोनों", ansEn: "both",
      optsHi: ["दोनों", "एक", "कोई नहीं", "ऊपर वाली"], optsEn: ["both", "one", "none", "the upper"],
      whyHi: "रेखा के दोनों ओर तीर होते हैं — वह दोनों ओर बिना रुके बढ़ती है।",
      whyEn: "A line has arrows on both sides — it extends without stopping on both sides." },
    "point-place": {
      hi: "खाली जगह भरिए: बिंदु सिर्फ एक ______ दिखाता है, उसकी कोई लंबाई नहीं होती।",
      en: "Fill in the blank: A point only shows a ______, it has no length.",
      ansHi: "जगह", ansEn: "position",
      optsHi: ["जगह", "रेखा", "लंबाई", "आकृति"], optsEn: ["position", "line", "length", "figure"],
      whyHi: "बिंदु सिर्फ जगह दिखाता है; लंबाई रेखाखंड की होती है।",
      whyEn: "A point only shows a position; length belongs to a line segment." },
    "segment-length": {
      hi: "खाली जगह भरिए: रेखाखंड की ______ स्केल से नाप सकते हैं।",
      en: "Fill in the blank: The ______ of a line segment can be measured with a scale.",
      ansHi: "लंबाई", ansEn: "length",
      optsHi: ["लंबाई", "चौड़ाई", "ऊँचाई", "गहराई"], optsEn: ["length", "breadth", "height", "depth"],
      whyHi: "रेखाखंड के दो पक्के सिरे होते हैं, इसलिए उसकी लंबाई स्केल से नाप सकते हैं।",
      whyEn: "A line segment has two fixed ends, so its length can be measured with a scale." },
  }[kind];
  return {
    textHi: d.hi, textEn: d.en,
    answer: d.ansHi, answerEn: d.ansEn,
    solutionHi: d.whyHi, solutionEn: d.whyEn,
    options: d.optsHi, optionsEn: d.optsEn,
    typeKind: "fill-blank", minLevel,
  };
}

export function basicGeometryFigureDrafts(): BasicGeometryDraft[] {
  // Kitab ke saare type ghuma kar (23 Dec): pehchan, segment
  // naam, antar, khaali jagah, scale naap — sirf scale naapna
  // hi baar-baar na aaye.
  return [
    identifyDraft("ray", 1),
    namingDraft("triangle", "list", 2),
    differenceDraft("line-segment", 1),
    fillBlankDraft("segment-ends", 1),
    scaleDraft(0, 6, "A", "B", 1),
    identifyDraft("segment", 1),
    namingDraft("quadrilateral", "list", 2),
    differenceDraft("ray-segment", 2),
    fillBlankDraft("ray-end", 1),
    scaleDraft(2, 9, "P", "Q", 2),
    identifyDraft("line", 2),
    namingDraft("triangle", "count", 1),
    differenceDraft("line-ray", 2),
    fillBlankDraft("line-sides", 1),
    scaleDraft(3, 8, "M", "N", 2),
    identifyDraft("point", 1),
    namingDraft("quadrilateral", "count", 2),
    differenceDraft("point-segment", 2),
    fillBlankDraft("point-place", 2),
    scaleDraft(1, 7, "C", "D", 1),
    namingDraft("hexagon", "count", 3),
    fillBlankDraft("segment-length", 2),
    scaleDraft(4, 10, "X", "Y", 3),
    namingDraft("hexagon", "list", 3),
    joinDraft(4, 3, 3),
    endsDraft("ray-origin", 2),
    scaleDraft(0, 4, "E", "F", 1),
    joinDraft(5, 6, 3),
    endsDraft("segment-ends", 1),
    joinDraft(7, 4, 4),
    endsDraft("line-through", 3),
  ];
}
