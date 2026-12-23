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

// ------------------------------------------------------------------
// Dayre-ke-andar number/naam badalne wale template (23 Dec raat
// jaanch): upar wale 31 taiyaar draft akele 50/100 sawal ka paper
// nahi de sakte the, isliye generator "shape" bucket ke
// perimeter/area sawal utha leta tha. Ab ye template wahi kitab
// wale type (scale naap, segment jod-ghata, naam, parallel,
// intersecting, polygon) har baar naye number/naam ke saath dete
// hain — poora paper dayre ke andar bane, bahar ka sawal ghuse hi
// na. Sab classes jahan ye chapter aaye, DPP + Test Paper dono.
export interface ParamDraft extends BasicGeometryDraft { topicId: string }
type R = () => number;
export type ParamTemplate = (r: R, d: number) => ParamDraft;
const ri = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, a: T[]): T => a[Math.floor(r() * a.length)];
const LETTER_PAIRS: [string, string][] = [
  ["A", "B"], ["P", "Q"], ["M", "N"], ["C", "D"], ["X", "Y"],
  ["E", "F"], ["R", "S"], ["K", "L"], ["G", "H"], ["U", "V"],
];
const POLYGONS: Record<number, { hi: string; en: string }> = {
  3: { hi: "त्रिभुज", en: "triangle" },
  4: { hi: "चतुर्भुज", en: "quadrilateral" },
  5: { hi: "पंचभुज", en: "pentagon" },
  6: { hi: "षट्भुज", en: "hexagon" },
  7: { hi: "सप्तभुज", en: "heptagon" },
  8: { hi: "अष्टभुज", en: "octagon" },
};

export function basicGeometryTemplates(topicId: string): ParamTemplate[] {
  const wrap = (d: BasicGeometryDraft): ParamDraft => ({ ...d, topicId });
  return [
    // Scale naap — har baar naya shuru/ant/naam.
    (r) => { const [a, b] = pick(r, LETTER_PAIRS);
      const start = ri(r, 0, 5), len = ri(r, 3, 10 - start);
      return wrap(scaleDraft(start, start + len, a, b, 1)); },
    (r) => { const [a, b] = pick(r, LETTER_PAIRS);
      const start = ri(r, 1, 6), len = ri(r, 2, 10 - start);
      return wrap(scaleDraft(start, start + len, a, b, 2)); },
    // Segment jod — naye naap.
    (r) => wrap(joinDraft(ri(r, 2, 9), ri(r, 2, 9), 2)),
    (r) => wrap(joinDraft(ri(r, 3, 12), ri(r, 3, 12), 3)),
    // Segment ghata: poora AC aur AB diya, BC nikalo.
    (r) => { const ab = ri(r, 3, 10), bc = ri(r, 2, 9), ac = ab + bc;
      const o = numOpts(bc, "सेमी", "cm");
      return { topicId,
        textHi: `बिंदु B, रेखाखंड AC पर A और C के बीच है। AC = ${ac} सेमी और AB = ${ab} सेमी है। BC की लंबाई कितनी है?`,
        textEn: `Point B lies on segment AC, between A and C. AC = ${ac} cm and AB = ${ab} cm. What is the length of BC?`,
        answer: `${bc} सेमी`, answerEn: `${bc} cm`,
        solutionHi: `BC = AC − AB = ${ac} − ${ab} = ${bc} सेमी।`,
        solutionEn: `BC = AC − AB = ${ac} − ${ab} = ${bc} cm.`,
        ...o, typeKind: "join-segments", minLevel: 2 }; },
    // Madhya-bindu: aadhi lambai se poori, poori se aadhi.
    (r) => { const half = ri(r, 3, 12); const o = numOpts(2 * half, "सेमी", "cm");
      const [a, b] = pick(r, LETTER_PAIRS);
      return { topicId,
        textHi: `बिंदु M, रेखाखंड ${a}${b} का मध्य-बिंदु है। ${a}M = ${half} सेमी है। पूरे रेखाखंड ${a}${b} की लंबाई कितनी है?`,
        textEn: `Point M is the midpoint of segment ${a}${b}. ${a}M = ${half} cm. What is the length of the whole segment ${a}${b}?`,
        answer: `${2 * half} सेमी`, answerEn: `${2 * half} cm`,
        solutionHi: `मध्य-बिंदु रेखाखंड को दो बराबर भागों में बाँटता है: ${a}${b} = 2 × ${half} = ${2 * half} सेमी।`,
        solutionEn: `The midpoint divides the segment into two equal parts: ${a}${b} = 2 × ${half} = ${2 * half} cm.`,
        ...o, typeKind: "midpoint", minLevel: 2 }; },
    (r) => { const half = ri(r, 3, 12); const o = numOpts(half, "सेमी", "cm");
      const [a, b] = pick(r, LETTER_PAIRS);
      return { topicId,
        textHi: `रेखाखंड ${a}${b} की लंबाई ${2 * half} सेमी है और M उसका मध्य-बिंदु है। M${b} की लंबाई कितनी है?`,
        textEn: `Segment ${a}${b} is ${2 * half} cm long and M is its midpoint. What is the length of M${b}?`,
        answer: `${half} सेमी`, answerEn: `${half} cm`,
        solutionHi: `M${b} = ${a}${b} ÷ 2 = ${2 * half} ÷ 2 = ${half} सेमी।`,
        solutionEn: `M${b} = ${a}${b} ÷ 2 = ${2 * half} ÷ 2 = ${half} cm.`,
        ...o, typeKind: "midpoint", minLevel: 2 }; },
    // Ek rekha par bindu — kul rekha-khand ginti.
    (r) => { const n = ri(r, 3, 6); const ans = n * (n - 1) / 2;
      const names = ["A", "B", "C", "D", "E", "F"].slice(0, n).join(", ");
      const o = numOpts(ans, "", "");
      return { topicId,
        textHi: `एक ही रेखा पर ${n} बिंदु ${names} हैं। इन बिंदुओं से कुल कितने रेखाखंड बनेंगे?`,
        textEn: `There are ${n} points ${names} on the same line. How many line segments can be formed from these points in all?`,
        answer: String(ans), answerEn: String(ans),
        solutionHi: `हर दो बिंदुओं से एक रेखाखंड बनता है। ${n} बिंदुओं से कुल ${ans} रेखाखंड बनेंगे।`,
        solutionEn: `Every pair of points forms one segment. From ${n} points, ${ans} segments can be formed in all.`,
        options: o.options.map((x) => x.trim()),
        optionsEn: o.optionsEn.map((x) => x.trim()),
        typeKind: "count-segments", minLevel: 3 }; },
    // Polygon: bhujayein -> naam, naam -> bhujayein/shirsh.
    (r) => { const n = pick(r, [3, 4, 5, 6, 7, 8]);
      const others = [3, 4, 5, 6, 7, 8].filter((x) => x !== n);
      const wrong = [others[0], others[1], others[2]];
      return { topicId,
        textHi: `जिस बंद आकृति की ${n} भुजाएँ हों, उसे क्या कहते हैं?`,
        textEn: `What is a closed figure with ${n} sides called?`,
        answer: POLYGONS[n].hi, answerEn: POLYGONS[n].en,
        solutionHi: `${n} भुजाओं वाली बंद आकृति ${POLYGONS[n].hi} कहलाती है।`,
        solutionEn: `A closed figure with ${n} sides is called a ${POLYGONS[n].en}.`,
        options: [POLYGONS[n].hi, ...wrong.map((x) => POLYGONS[x].hi)],
        optionsEn: [POLYGONS[n].en, ...wrong.map((x) => POLYGONS[x].en)],
        typeKind: "polygon-name", minLevel: 1 }; },
    (r) => { const n = pick(r, [3, 4, 5, 6, 7, 8]);
      const o = numOpts(n, "", "");
      return { topicId,
        textHi: `${POLYGONS[n].hi} के कितने शीर्ष (कोने वाले बिंदु) होते हैं?`,
        textEn: `How many vertices does a ${POLYGONS[n].en} have?`,
        answer: String(n), answerEn: String(n),
        solutionHi: `${POLYGONS[n].hi} की ${n} भुजाएँ होती हैं और उतने ही, यानी ${n}, शीर्ष होते हैं।`,
        solutionEn: `A ${POLYGONS[n].en} has ${n} sides and the same number, ${n}, of vertices.`,
        options: o.options.map((x) => x.trim()),
        optionsEn: o.optionsEn.map((x) => x.trim()),
        typeKind: "polygon-name", minLevel: 1 }; },
    // Ek shirsh se vikarn / tribhuj.
    (r) => { const n = ri(r, 5, 10); const ans = n - 3;
      const o = numOpts(ans, "", "");
      return { topicId,
        textHi: `${n} भुजाओं वाले बहुभुज के एक शीर्ष से कितने विकर्ण खींचे जा सकते हैं?`,
        textEn: `How many diagonals can be drawn from one vertex of a polygon with ${n} sides?`,
        answer: String(ans), answerEn: String(ans),
        solutionHi: `एक शीर्ष से अपने और पास वाले दो शीर्षों को छोड़कर बाकी सब से विकर्ण बनता है: ${n} − 3 = ${ans}।`,
        solutionEn: `From one vertex, diagonals go to all vertices except itself and its two neighbours: ${n} − 3 = ${ans}.`,
        options: o.options.map((x) => x.trim()),
        optionsEn: o.optionsEn.map((x) => x.trim()),
        typeKind: "polygon-diagonal", minLevel: 3 }; },
    (r) => { const n = ri(r, 5, 10); const ans = n - 2;
      const o = numOpts(ans, "", "");
      return { topicId,
        textHi: `${n} भुजाओं वाले बहुभुज के एक शीर्ष से सारे विकर्ण खींचने पर बहुभुज कितने त्रिभुजों में बँट जाएगा?`,
        textEn: `If all diagonals are drawn from one vertex of a polygon with ${n} sides, into how many triangles is the polygon divided?`,
        answer: String(ans), answerEn: String(ans),
        solutionHi: `एक शीर्ष से विकर्ण खींचने पर ${n} − 2 = ${ans} त्रिभुज बनते हैं।`,
        solutionEn: `Diagonals from one vertex divide it into ${n} − 2 = ${ans} triangles.`,
        options: o.options.map((x) => x.trim()),
        optionsEn: o.optionsEn.map((x) => x.trim()),
        typeKind: "polygon-diagonal", minLevel: 3 }; },
    // Parallel / intersecting pehchan.
    (r) => { const [a, b] = pick(r, LETTER_PAIRS);
      return { topicId,
        textHi: `दो रेखाएँ कितना भी बढ़ाने पर कभी नहीं मिलतीं और उनके बीच की दूरी हमेशा बराबर रहती है। ऐसी रेखाओं को क्या कहते हैं?`,
        textEn: `Two lines never meet however far they are extended, and the distance between them always stays the same. What are such lines called?`,
        answer: "समांतर रेखाएँ", answerEn: "Parallel lines",
        solutionHi: `जो रेखाएँ कभी न मिलें और जिनके बीच की दूरी बराबर रहे, वे समांतर रेखाएँ होती हैं।`,
        solutionEn: `Lines that never meet and stay the same distance apart are parallel lines.`,
        options: ["समांतर रेखाएँ", "प्रतिच्छेदी रेखाएँ", "लंब रेखाएँ", "एक ही रेखा"],
        optionsEn: ["Parallel lines", "Intersecting lines", "Perpendicular lines", "The same line"],
        figure: { kind: "geometry-figure", labels: [],
          geo: `${a}(8,30) ${b}(92,30) C(8,72) D(92,72); arrow ${a}-${b}; arrow ${b}-${a}; arrow C-D; arrow D-C` },
        typeKind: "parallel", minLevel: 2 }; },
    (r) => { const [a, b] = pick(r, LETTER_PAIRS);
      return { topicId,
        textHi: `आकृति में दो रेखाएँ एक-दूसरे को बिंदु O पर काटती हैं। बिंदु O को क्या कहते हैं?`,
        textEn: `In the figure, two lines cross each other at point O. What is point O called?`,
        answer: "प्रतिच्छेद बिंदु", answerEn: "Point of intersection",
        solutionHi: `जहाँ दो रेखाएँ एक-दूसरे को काटती हैं, वह उनका प्रतिच्छेद बिंदु होता है।`,
        solutionEn: `The point where two lines cross each other is their point of intersection.`,
        options: ["प्रतिच्छेद बिंदु", "मध्य-बिंदु", "समांतर बिंदु", "किरण का सिरा"],
        optionsEn: ["Point of intersection", "Midpoint", "Parallel point", "End of a ray"],
        figure: { kind: "geometry-figure", labels: [],
          geo: `${a}(10,14) ${b}(90,86) C(90,14) D(10,86) O(50,50); seg ${a}-${b}; seg C-D` },
        typeKind: "intersecting", minLevel: 2 }; },
    // Khula/band vakr.
    () => ({ topicId,
      textHi: `जिस वक्र का शुरू का सिरा और अंत का सिरा आपस में मिल जाए, उसे क्या कहते हैं?`,
      textEn: `What is a curve whose starting end and finishing end meet each other called?`,
      answer: "बंद वक्र", answerEn: "Closed curve",
      solutionHi: `सिरे मिल जाएँ तो वक्र बंद वक्र होता है; न मिलें तो खुला वक्र।`,
      solutionEn: `If the ends meet, it is a closed curve; if they do not meet, it is an open curve.`,
      options: ["बंद वक्र", "खुला वक्र", "रेखाखंड", "किरण"],
      optionsEn: ["Closed curve", "Open curve", "Line segment", "Ray"],
      typeKind: "curve", minLevel: 1 }),
    // Ek bindu / do bindu se rekha.
    (r) => { const [a, b] = pick(r, LETTER_PAIRS);
      return { topicId,
        textHi: `दो अलग-अलग बिंदुओं ${a} और ${b} से होकर कितनी रेखाएँ खींची जा सकती हैं?`,
        textEn: `How many lines can be drawn through two different points ${a} and ${b}?`,
        answer: "सिर्फ एक", answerEn: "Only one",
        solutionHi: `दो बिंदुओं से होकर सिर्फ एक ही रेखा जाती है — रेखा ${a}${b}।`,
        solutionEn: `Only one line passes through two points — line ${a}${b}.`,
        options: ["सिर्फ एक", "दो", "तीन", "अनगिनत"],
        optionsEn: ["Only one", "Two", "Three", "Countless"],
        typeKind: "line-through-points", minLevel: 2 }; },
    () => ({ topicId,
      textHi: `एक अकेले बिंदु से होकर कितनी रेखाएँ खींची जा सकती हैं?`,
      textEn: `How many lines can be drawn through a single point?`,
      answer: "अनगिनत", answerEn: "Countless",
      solutionHi: `एक बिंदु से हर दिशा में रेखा जा सकती है, इसलिए अनगिनत रेखाएँ खींची जा सकती हैं।`,
      solutionEn: `A line can go in every direction through one point, so countless lines can be drawn.`,
      options: ["अनगिनत", "सिर्फ एक", "दो", "कोई नहीं"],
      optionsEn: ["Countless", "Only one", "Two", "None"],
      typeKind: "line-through-points", minLevel: 2 }),
    // Segment/ray/line naam naye aksharon ke saath.
    (r) => { const [a, b] = pick(r, LETTER_PAIRS);
      return { topicId,
        textHi: `आकृति में किरण ${a} से शुरू होकर ${b} की ओर जाती है। इस किरण का नाम क्या है?`,
        textEn: `In the figure, the ray starts at ${a} and goes towards ${b}. What is the name of this ray?`,
        answer: `किरण ${a}${b}`, answerEn: `Ray ${a}${b}`,
        solutionHi: `किरण का नाम शुरू के बिंदु से लिखा जाता है: किरण ${a}${b}।`,
        solutionEn: `A ray is named from its starting point: ray ${a}${b}.`,
        options: [`किरण ${a}${b}`, `किरण ${b}${a}`, `रेखाखंड ${a}${b}`, `रेखा ${a}${b}`],
        optionsEn: [`Ray ${a}${b}`, `Ray ${b}${a}`, `Segment ${a}${b}`, `Line ${a}${b}`],
        figure: { kind: "geometry-figure", labels: [],
          geo: `${a}(14,50) ${b}(70,50) R(96,50); arrow ${a}-R` },
        typeKind: "ends", minLevel: 2 }; },
    (r) => { const [a, b] = pick(r, LETTER_PAIRS);
      return { topicId,
        textHi: `आकृति में रेखाखंड ${a}${b} दिखाया गया है। इसके दोनों सिरे कौन-से बिंदु हैं?`,
        textEn: `Line segment ${a}${b} is shown in the figure. Which points are its two ends?`,
        answer: `${a} और ${b}`, answerEn: `${a} and ${b}`,
        solutionHi: `रेखाखंड ${a}${b} के सिरे उसके नाम के दोनों बिंदु ${a} और ${b} हैं।`,
        solutionEn: `The ends of segment ${a}${b} are the two points in its name, ${a} and ${b}.`,
        options: [`${a} और ${b}`, `सिर्फ ${a}`, `सिर्फ ${b}`, "कोई सिरा नहीं"],
        optionsEn: [`${a} and ${b}`, `Only ${a}`, `Only ${b}`, "No ends"],
        figure: { kind: "geometry-figure", labels: [],
          geo: `${a}(16,50) ${b}(86,50); seg ${a}-${b}` },
        typeKind: "ends", minLevel: 1 }; },
    // Naming figure naye aakar ke saath (panchbhuj).
    () => { const list = ["AB", "BC", "CD", "DE", "EA"];
      const listText = list.join(", ");
      const wrong = [list.slice(0, -1).join(", "),
        list.filter((_, i) => i !== 1).join(", "),
        [...list.slice(0, -1), "AC"].join(", ")];
      return { topicId,
        textHi: `आकृति में बने पंचभुज के सभी रेखाखंडों के नाम लिखिए।`,
        textEn: `Name all the line segments in the pentagon shown in the figure.`,
        answer: listText, answerEn: listText,
        solutionHi: `पंचभुज की हर भुजा एक रेखाखंड है: ${listText}।`,
        solutionEn: `Every side of the pentagon is a line segment: ${listText}.`,
        options: [listText, ...wrong], optionsEn: [listText, ...wrong],
        figure: { kind: "geometry-figure", labels: [],
          geo: "A(50,10) B(90,40) C(74,88) D(26,88) E(10,40); seg A-B; seg B-C; seg C-D; seg D-E; seg E-A" },
        typeKind: "name-segments", minLevel: 3 }; },
  ];
}

/** Basic Geometrical Tools (scale/compass/protractor/set-square/
 *  divider) ke apne template — pehle is chapter me bhi aam shape
 *  wale perimeter/area sawal ghus rahe the. */
export function geometricalToolTemplates(topicId: string): ParamTemplate[] {
  return [
    (r) => { const start = ri(r, 0, 5), len = ri(r, 3, 10 - start);
      const [a, b] = pick(r, LETTER_PAIRS);
      return { ...scaleDraft(start, start + len, a, b, 1), topicId }; },
    (r) => { const len = ri(r, 4, 14); const o = numOpts(len, "सेमी", "cm");
      return { topicId,
        textHi: `स्केल पर रेखाखंड का एक सिरा 0 के निशान पर और दूसरा सिरा ${len} सेमी के निशान पर है। रेखाखंड की लंबाई कितनी है?`,
        textEn: `One end of a segment is at the 0 mark of a scale and the other end is at the ${len} cm mark. What is the length of the segment?`,
        answer: `${len} सेमी`, answerEn: `${len} cm`,
        solutionHi: `लंबाई = ${len} − 0 = ${len} सेमी।`,
        solutionEn: `Length = ${len} − 0 = ${len} cm.`,
        ...o, typeKind: "scale-measure", minLevel: 1 }; },
    (r) => { const rad = ri(r, 3, 12); const o = numOpts(2 * rad, "सेमी", "cm");
      return { topicId,
        textHi: `परकार को ${rad} सेमी खोलकर एक वृत्त बनाया गया। इस वृत्त का व्यास कितना होगा?`,
        textEn: `A circle is drawn with a compass opened to ${rad} cm. What will be the diameter of this circle?`,
        answer: `${2 * rad} सेमी`, answerEn: `${2 * rad} cm`,
        solutionHi: `परकार की खुली दूरी त्रिज्या होती है: ${rad} सेमी। व्यास = 2 × ${rad} = ${2 * rad} सेमी।`,
        solutionEn: `The compass opening is the radius: ${rad} cm. Diameter = 2 × ${rad} = ${2 * rad} cm.`,
        ...o, figure: { kind: "compass", labels: [`${rad} सेमी`] },
        typeKind: "compass", minLevel: 2 }; },
    (r) => { const rad = ri(r, 3, 12); const o = numOpts(rad, "सेमी", "cm");
      return { topicId,
        textHi: `परकार से बने वृत्त का व्यास ${2 * rad} सेमी है। वृत्त बनाते समय परकार कितना खोला गया था?`,
        textEn: `A circle drawn with a compass has diameter ${2 * rad} cm. How much was the compass opened while drawing it?`,
        answer: `${rad} सेमी`, answerEn: `${rad} cm`,
        solutionHi: `परकार की खुली दूरी त्रिज्या होती है: ${2 * rad} ÷ 2 = ${rad} सेमी।`,
        solutionEn: `The compass opening is the radius: ${2 * rad} ÷ 2 = ${rad} cm.`,
        ...o, typeKind: "compass", minLevel: 2 }; },
    (r) => { const a = pick(r, [20, 30, 40, 50, 60, 70, 80, 110, 120, 130, 140, 150]);
      const o = numOpts(a, "°", "°");
      return { topicId,
        textHi: `आकृति में चाँदे (protractor) पर बने कोण का नाप आकृति पर दिखाया गया है। यह कोण कितने डिग्री का है?`,
        textEn: `The measure of the angle made on the protractor is shown in the figure. How many degrees is this angle?`,
        answer: `${a}°`, answerEn: `${a}°`,
        solutionHi: `चाँदे पर कोण का नाप ${a}° दिख रहा है।`,
        solutionEn: `The protractor shows the angle as ${a}°.`,
        ...o, figure: { kind: "protractor", values: [a], labels: [`${a}°`, "O"] },
        typeKind: "protractor", minLevel: 1 }; },
    (r) => { const a = pick(r, [30, 45, 60]);
      const o = numOpts(90 - a, "°", "°");
      return { topicId,
        textHi: `गुनिया (set-square) के कोण 90°, ${a}° और एक तीसरा कोण हैं। तीसरा कोण कितने डिग्री का है?`,
        textEn: `The angles of a set-square are 90°, ${a}° and a third angle. How many degrees is the third angle?`,
        answer: `${90 - a}°`, answerEn: `${90 - a}°`,
        solutionHi: `त्रिभुज के कोणों का योग 180° होता है: 180 − 90 − ${a} = ${90 - a}°।`,
        solutionEn: `The angles of a triangle add up to 180°: 180 − 90 − ${a} = ${90 - a}°.`,
        ...o, figure: { kind: "set-square", labels: ["90°", `${a}°`, "?"] },
        typeKind: "set-square", minLevel: 2 }; },
    () => ({ topicId,
      textHi: `दो रेखाखंडों की लंबाई बिना नापे आपस में मिलाकर देखने के लिए कौन-सा औज़ार काम आता है?`,
      textEn: `Which tool is used to compare the lengths of two segments without measuring them?`,
      answer: "विभाजक (divider)", answerEn: "Divider",
      solutionHi: `विभाजक की दोनों नोकें एक रेखाखंड के सिरों पर रखकर दूसरे से मिलाई जाती हैं।`,
      solutionEn: `The two points of a divider are placed on the ends of one segment and compared with the other.`,
      options: ["विभाजक (divider)", "चाँदा (protractor)", "गुनिया (set-square)", "परकार (compass)"],
      optionsEn: ["Divider", "Protractor", "Set-square", "Compass"],
      typeKind: "divider", minLevel: 2 }),
    () => ({ topicId,
      textHi: `कोण नापने के लिए कौन-सा औज़ार काम आता है?`,
      textEn: `Which tool is used to measure an angle?`,
      answer: "चाँदा (protractor)", answerEn: "Protractor",
      solutionHi: `कोण का नाप चाँदे से डिग्री में पढ़ा जाता है।`,
      solutionEn: `An angle is measured in degrees with a protractor.`,
      options: ["चाँदा (protractor)", "स्केल (ruler)", "विभाजक (divider)", "परकार (compass)"],
      optionsEn: ["Protractor", "Ruler", "Divider", "Compass"],
      typeKind: "protractor", minLevel: 1 }),
    (r) => { const ab = ri(r, 3, 10), bc = ri(r, 2, 9);
      const o = numOpts(ab + bc, "सेमी", "cm");
      return { topicId,
        textHi: `स्केल से नापने पर AB = ${ab} सेमी और BC = ${bc} सेमी मिला, B बिंदु A और C के बीच है। AC की लंबाई कितनी है?`,
        textEn: `Measured with a scale, AB = ${ab} cm and BC = ${bc} cm, and point B is between A and C. What is the length of AC?`,
        answer: `${ab + bc} सेमी`, answerEn: `${ab + bc} cm`,
        solutionHi: `AC = AB + BC = ${ab} + ${bc} = ${ab + bc} सेमी।`,
        solutionEn: `AC = AB + BC = ${ab} + ${bc} = ${ab + bc} cm.`,
        ...o, typeKind: "scale-measure", minLevel: 2 }; },
  ];
}

/** Congruence (Class 7) ke apne template — pehle is chapter me
 *  complement/area wale triangle sawal ghus rahe the, barabari ka
 *  ek bhi sawal nahi aata tha. */
export function congruenceTemplates(topicId: string): ParamTemplate[] {
  const crit = (ans: string, hi: string, en: string,
    solHi: string, solEn: string): ParamDraft => ({
    topicId, textHi: hi, textEn: en, answer: ans, answerEn: ans,
    solutionHi: solHi, solutionEn: solEn,
    options: ["SSS", "SAS", "ASA", "RHS"],
    optionsEn: ["SSS", "SAS", "ASA", "RHS"],
    typeKind: "congruence-criteria", minLevel: 2 });
  return [
    (r) => { const a = ri(r, 4, 12), b = ri(r, 4, 12), c = ri(r, 4, 12);
      return crit("SSS",
        `त्रिभुज ABC और DEF में AB = DE = ${a} सेमी, BC = EF = ${b} सेमी और CA = FD = ${c} सेमी है। दोनों त्रिभुज किस नियम से सर्वांगसम हैं?`,
        `In triangles ABC and DEF, AB = DE = ${a} cm, BC = EF = ${b} cm and CA = FD = ${c} cm. By which rule are the two triangles congruent?`,
        `तीनों भुजाएँ बराबर हैं, इसलिए SSS नियम से सर्वांगसम हैं।`,
        `All three sides are equal, so they are congruent by the SSS rule.`); },
    (r) => { const a = ri(r, 4, 12), b = ri(r, 4, 12), ang = pick(r, [30, 40, 50, 60, 70]);
      return crit("SAS",
        `त्रिभुज ABC और DEF में AB = DE = ${a} सेमी, AC = DF = ${b} सेमी और बीच का कोण A = कोण D = ${ang}° है। दोनों त्रिभुज किस नियम से सर्वांगसम हैं?`,
        `In triangles ABC and DEF, AB = DE = ${a} cm, AC = DF = ${b} cm and the included angle A = angle D = ${ang}°. By which rule are the two triangles congruent?`,
        `दो भुजाएँ और उनके बीच का कोण बराबर है, इसलिए SAS नियम से सर्वांगसम हैं।`,
        `Two sides and the included angle are equal, so they are congruent by the SAS rule.`); },
    (r) => { const a = pick(r, [30, 40, 50, 60]), b = pick(r, [40, 50, 60, 70]), s = ri(r, 5, 14);
      return crit("ASA",
        `त्रिभुज ABC और DEF में कोण A = कोण D = ${a}°, कोण B = कोण E = ${b}° और बीच की भुजा AB = DE = ${s} सेमी है। दोनों त्रिभुज किस नियम से सर्वांगसम हैं?`,
        `In triangles ABC and DEF, angle A = angle D = ${a}°, angle B = angle E = ${b}° and the included side AB = DE = ${s} cm. By which rule are the two triangles congruent?`,
        `दो कोण और उनके बीच की भुजा बराबर है, इसलिए ASA नियम से सर्वांगसम हैं।`,
        `Two angles and the included side are equal, so they are congruent by the ASA rule.`); },
    (r) => { const h = pick(r, [5, 10, 13, 17, 25]);
      return crit("RHS",
        `दो समकोण त्रिभुजों में कर्ण दोनों का ${h} सेमी है और एक भुजा भी दोनों में बराबर है। दोनों त्रिभुज किस नियम से सर्वांगसम हैं?`,
        `In two right-angled triangles, the hypotenuse of both is ${h} cm and one side is also equal in both. By which rule are the two triangles congruent?`,
        `समकोण त्रिभुजों में कर्ण और एक भुजा बराबर हो तो RHS नियम से सर्वांगसम होते हैं।`,
        `In right-angled triangles, if the hypotenuse and one side are equal, they are congruent by the RHS rule.`); },
    // CPCT: sangt bhujā/kon barabar.
    (r) => { const v = ri(r, 4, 16); const o = numOpts(v, "सेमी", "cm");
      return { topicId,
        textHi: `त्रिभुज ABC ≅ त्रिभुज DEF है और BC = ${v} सेमी है। EF की लंबाई कितनी है?`,
        textEn: `Triangle ABC ≅ triangle DEF and BC = ${v} cm. What is the length of EF?`,
        answer: `${v} सेमी`, answerEn: `${v} cm`,
        solutionHi: `सर्वांगसम त्रिभुजों के संगत भाग बराबर होते हैं: EF = BC = ${v} सेमी।`,
        solutionEn: `Corresponding parts of congruent triangles are equal: EF = BC = ${v} cm.`,
        ...o, typeKind: "cpct", minLevel: 2 }; },
    (r) => { const v = pick(r, [25, 30, 35, 40, 45, 50, 55, 60, 65, 70]);
      const o = numOpts(v, "°", "°");
      return { topicId,
        textHi: `त्रिभुज PQR ≅ त्रिभुज XYZ है और कोण Q = ${v}° है। कोण Y कितने डिग्री का है?`,
        textEn: `Triangle PQR ≅ triangle XYZ and angle Q = ${v}°. How many degrees is angle Y?`,
        answer: `${v}°`, answerEn: `${v}°`,
        solutionHi: `संगत कोण बराबर होते हैं: कोण Y = कोण Q = ${v}°।`,
        solutionEn: `Corresponding angles are equal: angle Y = angle Q = ${v}°.`,
        ...o, typeKind: "cpct", minLevel: 2 }; },
    (r) => { const a = ri(r, 4, 10), b = ri(r, 4, 10), c = ri(r, 4, 10);
      const per = a + b + c; const o = numOpts(per, "सेमी", "cm");
      return { topicId,
        textHi: `त्रिभुज ABC की भुजाएँ ${a} सेमी, ${b} सेमी और ${c} सेमी हैं। त्रिभुज DEF, ABC के सर्वांगसम है। DEF की तीनों भुजाओं का योग कितना है?`,
        textEn: `The sides of triangle ABC are ${a} cm, ${b} cm and ${c} cm. Triangle DEF is congruent to ABC. What is the sum of the three sides of DEF?`,
        answer: `${per} सेमी`, answerEn: `${per} cm`,
        solutionHi: `सर्वांगसम त्रिभुजों की भुजाएँ बराबर होती हैं, इसलिए भुजाओं का योग भी बराबर: ${a} + ${b} + ${c} = ${per} सेमी।`,
        solutionEn: `Congruent triangles have equal sides, so the sums of their sides are equal: ${a} + ${b} + ${c} = ${per} cm.`,
        ...o, typeKind: "cpct", minLevel: 3 }; },
    (r) => { const a = pick(r, [30, 40, 50, 60]), b = pick(r, [40, 50, 60]);
      const third = 180 - a - b; const o = numOpts(third, "°", "°");
      return { topicId,
        textHi: `त्रिभुज ABC ≅ त्रिभुज DEF है। कोण A = ${a}° और कोण B = ${b}° है। कोण F कितने डिग्री का है?`,
        textEn: `Triangle ABC ≅ triangle DEF. Angle A = ${a}° and angle B = ${b}°. How many degrees is angle F?`,
        answer: `${third}°`, answerEn: `${third}°`,
        solutionHi: `कोण C = 180 − ${a} − ${b} = ${third}°। संगत कोण F = कोण C = ${third}°।`,
        solutionEn: `Angle C = 180 − ${a} − ${b} = ${third}°. The corresponding angle F = angle C = ${third}°.`,
        ...o, typeKind: "cpct", minLevel: 3 }; },
    () => ({ topicId,
      textHi: `दो त्रिभुजों के तीनों कोण बराबर हों, पर भुजाएँ बराबर न हों। क्या वे सर्वांगसम कहलाएँगे?`,
      textEn: `If all three angles of two triangles are equal but their sides are not equal, are they congruent?`,
      answer: "नहीं", answerEn: "No",
      solutionHi: `सिर्फ कोण बराबर होने से आकार एक जैसा होता है, नाप बराबर नहीं — सर्वांगसम के लिए संगत भुजाएँ भी बराबर चाहिए।`,
      solutionEn: `Equal angles only give the same shape, not the same size — congruent triangles also need equal corresponding sides.`,
      options: ["नहीं", "हाँ", "कभी-कभी", "कह नहीं सकते"],
      optionsEn: ["No", "Yes", "Sometimes", "Cannot say"],
      typeKind: "congruence-criteria", minLevel: 3 }),
  ];
}

/** Quadrilaterals ke apne template — pehle complement/transversal
 *  wale angle sawal ghus rahe the. */
export function quadrilateralTemplates(topicId: string): ParamTemplate[] {
  return [
    (r) => { const a = pick(r, [50, 60, 70, 80, 100, 110, 120, 130]);
      const o = numOpts(a, "°", "°");
      return { topicId,
        textHi: `समांतर चतुर्भुज ABCD में कोण A = ${a}° है। उसके सामने वाला कोण C कितने डिग्री का है?`,
        textEn: `In parallelogram ABCD, angle A = ${a}°. How many degrees is the opposite angle C?`,
        answer: `${a}°`, answerEn: `${a}°`,
        solutionHi: `समांतर चतुर्भुज के सामने वाले कोण बराबर होते हैं: कोण C = कोण A = ${a}°।`,
        solutionEn: `Opposite angles of a parallelogram are equal: angle C = angle A = ${a}°.`,
        ...o, typeKind: "parallelogram", minLevel: 2 }; },
    (r) => { const a = pick(r, [50, 60, 70, 80, 100, 110, 120, 130]);
      const o = numOpts(180 - a, "°", "°");
      return { topicId,
        textHi: `समांतर चतुर्भुज ABCD में कोण A = ${a}° है। उसके पास वाला कोण B कितने डिग्री का है?`,
        textEn: `In parallelogram ABCD, angle A = ${a}°. How many degrees is the adjacent angle B?`,
        answer: `${180 - a}°`, answerEn: `${180 - a}°`,
        solutionHi: `पास वाले कोणों का योग 180° होता है: कोण B = 180 − ${a} = ${180 - a}°।`,
        solutionEn: `Adjacent angles add up to 180°: angle B = 180 − ${a} = ${180 - a}°.`,
        ...o, typeKind: "parallelogram", minLevel: 2 }; },
    (r) => { const v = ri(r, 5, 18); const o = numOpts(v, "सेमी", "cm");
      return { topicId,
        textHi: `समांतर चतुर्भुज ABCD में AB = ${v} सेमी है। उसके सामने वाली भुजा CD की लंबाई कितनी है?`,
        textEn: `In parallelogram ABCD, AB = ${v} cm. What is the length of the opposite side CD?`,
        answer: `${v} सेमी`, answerEn: `${v} cm`,
        solutionHi: `समांतर चतुर्भुज की सामने वाली भुजाएँ बराबर होती हैं: CD = AB = ${v} सेमी।`,
        solutionEn: `Opposite sides of a parallelogram are equal: CD = AB = ${v} cm.`,
        ...o, typeKind: "parallelogram", minLevel: 1 }; },
    (r) => { const half = ri(r, 3, 12); const o = numOpts(2 * half, "सेमी", "cm");
      return { topicId,
        textHi: `समांतर चतुर्भुज के विकर्ण एक-दूसरे को O पर काटते हैं। AO = ${half} सेमी है। पूरे विकर्ण AC की लंबाई कितनी है?`,
        textEn: `The diagonals of a parallelogram cross each other at O. AO = ${half} cm. What is the length of the whole diagonal AC?`,
        answer: `${2 * half} सेमी`, answerEn: `${2 * half} cm`,
        solutionHi: `विकर्ण एक-दूसरे को आधा-आधा बाँटते हैं: AC = 2 × ${half} = ${2 * half} सेमी।`,
        solutionEn: `The diagonals bisect each other: AC = 2 × ${half} = ${2 * half} cm.`,
        ...o, typeKind: "parallelogram", minLevel: 3 }; },
    (r) => { const side = ri(r, 4, 16); const o = numOpts(side, "सेमी", "cm");
      return { topicId,
        textHi: `समचतुर्भुज (rhombus) का परिमाप ${4 * side} सेमी है। उसकी एक भुजा कितनी लंबी है?`,
        textEn: `The perimeter of a rhombus is ${4 * side} cm. How long is one side of it?`,
        answer: `${side} सेमी`, answerEn: `${side} cm`,
        solutionHi: `समचतुर्भुज की चारों भुजाएँ बराबर होती हैं: ${4 * side} ÷ 4 = ${side} सेमी।`,
        solutionEn: `All four sides of a rhombus are equal: ${4 * side} ÷ 4 = ${side} cm.`,
        ...o, typeKind: "rhombus", minLevel: 2 }; },
    (r) => { const a = pick(r, [60, 70, 80, 90, 100, 110]),
        b = pick(r, [70, 80, 90, 100]), c = pick(r, [60, 80, 90, 100]);
      const fourth = 360 - a - b - c; const o = numOpts(fourth, "°", "°");
      return { topicId,
        textHi: `चतुर्भुज के तीन कोण ${a}°, ${b}° और ${c}° हैं। चौथा कोण कितने डिग्री का है?`,
        textEn: `Three angles of a quadrilateral are ${a}°, ${b}° and ${c}°. How many degrees is the fourth angle?`,
        answer: `${fourth}°`, answerEn: `${fourth}°`,
        solutionHi: `चतुर्भुज के चारों कोणों का योग 360° होता है: 360 − ${a} − ${b} − ${c} = ${fourth}°।`,
        solutionEn: `The four angles of a quadrilateral add up to 360°: 360 − ${a} − ${b} − ${c} = ${fourth}°.`,
        ...o, typeKind: "quadrilateral-angles", minLevel: 2 }; },
    () => ({ topicId,
      textHi: `जिस चतुर्भुज की सिर्फ एक जोड़ी सामने वाली भुजाएँ समांतर हों, उसे क्या कहते हैं?`,
      textEn: `What is a quadrilateral with only one pair of opposite sides parallel called?`,
      answer: "समलंब चतुर्भुज (trapezium)", answerEn: "Trapezium",
      solutionHi: `सिर्फ एक जोड़ी समांतर भुजाओं वाला चतुर्भुज समलंब चतुर्भुज होता है।`,
      solutionEn: `A quadrilateral with only one pair of parallel sides is a trapezium.`,
      options: ["समलंब चतुर्भुज (trapezium)", "समांतर चतुर्भुज", "समचतुर्भुज (rhombus)", "वर्ग"],
      optionsEn: ["Trapezium", "Parallelogram", "Rhombus", "Square"],
      typeKind: "trapezium", minLevel: 2 }),
    (r) => { const v = ri(r, 4, 15); const o = numOpts(4 * v, "सेमी", "cm");
      return { topicId,
        textHi: `वर्ग की एक भुजा ${v} सेमी है। वर्ग का परिमाप कितना है?`,
        textEn: `One side of a square is ${v} cm. What is the perimeter of the square?`,
        answer: `${4 * v} सेमी`, answerEn: `${4 * v} cm`,
        solutionHi: `परिमाप = 4 × भुजा = 4 × ${v} = ${4 * v} सेमी।`,
        solutionEn: `Perimeter = 4 × side = 4 × ${v} = ${4 * v} cm.`,
        ...o, typeKind: "square-rectangle", minLevel: 1 }; },
  ];
}

/** Tools chapter ke aur template (pool gehra — 50/100 sawal). */
export function geometricalToolExtraTemplates(topicId: string): ParamTemplate[] {
  return [
    (r) => { const a = pick(r, [25, 35, 45, 55, 65, 75, 85]);
      return { topicId,
        textHi: `चाँदे से नापने पर एक कोण ${a}° आया। यह कोण किस प्रकार का है?`,
        textEn: `An angle measured with a protractor is ${a}°. What type of angle is it?`,
        answer: "न्यून कोण", answerEn: "Acute angle",
        solutionHi: `90° से छोटा कोण न्यून कोण होता है। ${a}° < 90°, इसलिए न्यून कोण।`,
        solutionEn: `An angle smaller than 90° is an acute angle. ${a}° < 90°, so it is acute.`,
        options: ["न्यून कोण", "समकोण", "अधिक कोण", "सरल कोण"],
        optionsEn: ["Acute angle", "Right angle", "Obtuse angle", "Straight angle"],
        figure: { kind: "protractor", values: [a], labels: [`${a}°`, "O"] },
        typeKind: "protractor", minLevel: 1 }; },
    (r) => { const a = pick(r, [95, 105, 115, 125, 135, 145, 155, 165]);
      return { topicId,
        textHi: `चाँदे से नापने पर एक कोण ${a}° आया। यह कोण किस प्रकार का है?`,
        textEn: `An angle measured with a protractor is ${a}°. What type of angle is it?`,
        answer: "अधिक कोण", answerEn: "Obtuse angle",
        solutionHi: `90° से बड़ा और 180° से छोटा कोण अधिक कोण होता है। ${a}° इसी बीच है।`,
        solutionEn: `An angle greater than 90° and smaller than 180° is an obtuse angle. ${a}° lies between them.`,
        options: ["अधिक कोण", "न्यून कोण", "समकोण", "सरल कोण"],
        optionsEn: ["Obtuse angle", "Acute angle", "Right angle", "Straight angle"],
        figure: { kind: "protractor", values: [a], labels: [`${a}°`, "O"] },
        typeKind: "protractor", minLevel: 1 }; },
    (r) => { const a = pick(r, [30, 45, 60]), b = pick(r, [30, 45, 60]);
      const o = numOpts(a + b, "°", "°");
      return { topicId,
        textHi: `दो गुनियों के ${a}° और ${b}° वाले कोण साथ-साथ रखने पर कुल कितने डिग्री का कोण बनेगा?`,
        textEn: `If the ${a}° and ${b}° angles of two set-squares are placed together, how many degrees will the total angle be?`,
        answer: `${a + b}°`, answerEn: `${a + b}°`,
        solutionHi: `कुल कोण = ${a} + ${b} = ${a + b}°।`,
        solutionEn: `Total angle = ${a} + ${b} = ${a + b}°.`,
        ...o, typeKind: "set-square", minLevel: 3 }; },
    (r) => { const cm = ri(r, 3, 15); const o = numOpts(cm * 10, "मिमी", "mm");
      return { topicId,
        textHi: `स्केल से नापा गया रेखाखंड ${cm} सेमी लंबा है। यही लंबाई मिलीमीटर (मिमी) में कितनी होगी?`,
        textEn: `A segment measured with a scale is ${cm} cm long. What is this length in millimetres (mm)?`,
        answer: `${cm * 10} मिमी`, answerEn: `${cm * 10} mm`,
        solutionHi: `1 सेमी = 10 मिमी, इसलिए ${cm} सेमी = ${cm} × 10 = ${cm * 10} मिमी।`,
        solutionEn: `1 cm = 10 mm, so ${cm} cm = ${cm} × 10 = ${cm * 10} mm.`,
        ...o, typeKind: "scale-measure", minLevel: 2 }; },
    (r) => { const a = ri(r, 4, 14); let b = ri(r, 4, 14);
      if (b === a) b = a + 2;
      const big = Math.max(a, b);
      return { topicId,
        textHi: `विभाजक से मिलाने पर पता चला कि रेखाखंड AB = ${a} सेमी और CD = ${b} सेमी है। कौन-सा रेखाखंड लंबा है और कितना लंबा है?`,
        textEn: `Comparing with a divider, segment AB = ${a} cm and CD = ${b} cm. Which segment is longer, and by how much?`,
        answer: `${big === a ? "AB" : "CD"}, ${Math.abs(a - b)} सेमी लंबा`,
        answerEn: `${big === a ? "AB" : "CD"}, longer by ${Math.abs(a - b)} cm`,
        solutionHi: `${big} सेमी वाला रेखाखंड लंबा है। अंतर = ${Math.abs(a - b)} सेमी।`,
        solutionEn: `The ${big} cm segment is longer. The difference is ${Math.abs(a - b)} cm.`,
        options: [`${big === a ? "AB" : "CD"}, ${Math.abs(a - b)} सेमी लंबा`,
          `${big === a ? "CD" : "AB"}, ${Math.abs(a - b)} सेमी लंबा`,
          "दोनों बराबर", `${big === a ? "AB" : "CD"}, ${a + b} सेमी लंबा`],
        optionsEn: [`${big === a ? "AB" : "CD"}, longer by ${Math.abs(a - b)} cm`,
          `${big === a ? "CD" : "AB"}, longer by ${Math.abs(a - b)} cm`,
          "Both equal", `${big === a ? "AB" : "CD"}, longer by ${a + b} cm`],
        typeKind: "divider", minLevel: 3 }; },
    (r) => { const rad = ri(r, 3, 12); const o = numOpts(rad, "सेमी", "cm");
      return { topicId,
        textHi: `केंद्र O से परकार द्वारा ${rad} सेमी की दूरी पर चाप खींचा गया। चाप के हर बिंदु की O से दूरी कितनी है?`,
        textEn: `An arc is drawn with a compass at a distance of ${rad} cm from centre O. What is the distance of every point of the arc from O?`,
        answer: `${rad} सेमी`, answerEn: `${rad} cm`,
        solutionHi: `चाप के हर बिंदु की केंद्र से दूरी त्रिज्या के बराबर, ${rad} सेमी, होती है।`,
        solutionEn: `Every point of the arc is at the radius distance, ${rad} cm, from the centre.`,
        ...o, figure: { kind: "compass", labels: [`${rad} सेमी`] },
        typeKind: "compass", minLevel: 3 }; },
    (r) => { const len = ri(r, 4, 15); const o = numOpts(len, "सेमी", "cm");
      const [a, b] = pick(r, LETTER_PAIRS);
      return { topicId,
        textHi: `स्केल की मदद से ${len} सेमी लंबा रेखाखंड ${a}${b} बनाना है। ${a} को 0 पर रखकर ${b} किस निशान पर रखा जाएगा?`,
        textEn: `A segment ${a}${b} of length ${len} cm is to be drawn with a scale. Keeping ${a} at 0, at which mark will ${b} be placed?`,
        answer: `${len} सेमी`, answerEn: `${len} cm`,
        solutionHi: `${b} को ${len} सेमी के निशान पर रखेंगे, तभी ${a}${b} = ${len} सेमी बनेगा।`,
        solutionEn: `${b} will be placed at the ${len} cm mark, so that ${a}${b} = ${len} cm.`,
        ...o, typeKind: "scale-measure", minLevel: 1 }; },
  ];
}

/** Class 9 Circles (chord/angle/cyclic) ke apne template — dayra
 *  bandish ke baad pool kam pad gaya tha. */
export function circleChordTemplates(topicId: string): ParamTemplate[] {
  return [
    (r) => { const half = ri(r, 3, 14); const o = numOpts(2 * half, "सेमी", "cm");
      return { topicId,
        textHi: `वृत्त के केंद्र से जीवा पर डाला गया लंब जीवा को ${half} सेमी और ${half} सेमी के दो भागों में बाँटता है। पूरी जीवा कितनी लंबी है?`,
        textEn: `The perpendicular from the centre of a circle to a chord divides the chord into two parts of ${half} cm and ${half} cm. How long is the whole chord?`,
        answer: `${2 * half} सेमी`, answerEn: `${2 * half} cm`,
        solutionHi: `केंद्र से जीवा पर लंब जीवा को आधा-आधा बाँटता है: जीवा = ${half} + ${half} = ${2 * half} सेमी।`,
        solutionEn: `The perpendicular from the centre bisects the chord: chord = ${half} + ${half} = ${2 * half} cm.`,
        ...o, typeKind: "chord", minLevel: 2 }; },
    (r) => { const a = pick(r, [30, 35, 40, 45, 50, 55, 60, 65, 70, 75]);
      const o = numOpts(2 * a, "°", "°");
      return { topicId,
        textHi: `एक ही चाप द्वारा परिधि पर बना कोण ${a}° है। उसी चाप द्वारा केंद्र पर बना कोण कितने डिग्री का होगा?`,
        textEn: `The angle made by an arc at the circumference is ${a}°. How many degrees will the angle made by the same arc at the centre be?`,
        answer: `${2 * a}°`, answerEn: `${2 * a}°`,
        solutionHi: `केंद्र पर बना कोण परिधि वाले कोण का दोगुना होता है: 2 × ${a} = ${2 * a}°।`,
        solutionEn: `The angle at the centre is double the angle at the circumference: 2 × ${a} = ${2 * a}°.`,
        ...o, typeKind: "circle-angle", minLevel: 2 }; },
    (r) => { const a = pick(r, [70, 80, 90, 100, 110, 120, 130, 140]);
      const o = numOpts(180 - a, "°", "°");
      return { topicId,
        textHi: `चक्रीय चतुर्भुज ABCD में कोण A = ${a}° है। उसके सामने वाला कोण C कितने डिग्री का है?`,
        textEn: `In cyclic quadrilateral ABCD, angle A = ${a}°. How many degrees is the opposite angle C?`,
        answer: `${180 - a}°`, answerEn: `${180 - a}°`,
        solutionHi: `चक्रीय चतुर्भुज के सामने वाले कोणों का योग 180° होता है: कोण C = 180 − ${a} = ${180 - a}°।`,
        solutionEn: `Opposite angles of a cyclic quadrilateral add up to 180°: angle C = 180 − ${a} = ${180 - a}°.`,
        ...o, typeKind: "cyclic", minLevel: 2 }; },
    (r) => { const t = pick(r, [{ rad: 5, d: 3, half: 4 },
        { rad: 10, d: 6, half: 8 }, { rad: 13, d: 5, half: 12 },
        { rad: 17, d: 8, half: 15 }, { rad: 25, d: 7, half: 24 }]);
      const o = numOpts(2 * t.half, "सेमी", "cm");
      return { topicId,
        textHi: `त्रिज्या ${t.rad} सेमी वाले वृत्त की एक जीवा केंद्र से ${t.d} सेमी दूर है। जीवा की लंबाई कितनी है?`,
        textEn: `A chord of a circle of radius ${t.rad} cm is ${t.d} cm away from the centre. What is the length of the chord?`,
        answer: `${2 * t.half} सेमी`, answerEn: `${2 * t.half} cm`,
        solutionHi: `आधी जीवा = √(${t.rad}² − ${t.d}²) = ${t.half} सेमी। पूरी जीवा = 2 × ${t.half} = ${2 * t.half} सेमी।`,
        solutionEn: `Half the chord = √(${t.rad}² − ${t.d}²) = ${t.half} cm. Whole chord = 2 × ${t.half} = ${2 * t.half} cm.`,
        ...o, typeKind: "chord", minLevel: 3 }; },
    (r) => { const a = pick(r, [25, 30, 35, 40, 45, 50, 55, 60]);
      const o = numOpts(a, "°", "°");
      return { topicId,
        textHi: `एक ही खंड (segment) में बने दो कोणों में से एक ${a}° है। दूसरा कोण कितने डिग्री का होगा?`,
        textEn: `One of two angles in the same segment is ${a}°. How many degrees will the other angle be?`,
        answer: `${a}°`, answerEn: `${a}°`,
        solutionHi: `एक ही खंड में बने कोण बराबर होते हैं, इसलिए दूसरा कोण भी ${a}° होगा।`,
        solutionEn: `Angles in the same segment are equal, so the other angle will also be ${a}°.`,
        ...o, typeKind: "circle-angle", minLevel: 2 }; },
    () => ({ topicId,
      textHi: `अर्धवृत्त में बना कोण (व्यास के सिरों से परिधि के बिंदु पर) कितने डिग्री का होता है?`,
      textEn: `How many degrees is the angle in a semicircle (at a point on the circumference from the ends of the diameter)?`,
      answer: "90°", answerEn: "90°",
      solutionHi: `अर्धवृत्त में बना कोण समकोण, यानी 90°, होता है।`,
      solutionEn: `The angle in a semicircle is a right angle, that is, 90°.`,
      options: ["90°", "45°", "60°", "180°"],
      optionsEn: ["90°", "45°", "60°", "180°"],
      typeKind: "circle-angle", minLevel: 2 }),
    (r) => { const d = ri(r, 3, 12); const o = numOpts(d, "सेमी", "cm");
      return { topicId,
        textHi: `एक ही वृत्त की दो बराबर जीवाओं में से एक केंद्र से ${d} सेमी दूर है। दूसरी जीवा केंद्र से कितनी दूर होगी?`,
        textEn: `One of two equal chords of the same circle is ${d} cm away from the centre. How far from the centre will the other chord be?`,
        answer: `${d} सेमी`, answerEn: `${d} cm`,
        solutionHi: `बराबर जीवाएँ केंद्र से बराबर दूरी पर होती हैं: ${d} सेमी।`,
        solutionEn: `Equal chords are at equal distances from the centre: ${d} cm.`,
        ...o, typeKind: "chord", minLevel: 3 }; },
  ];
}

/** Class 9 Circles pool aur gehra (chord/angle/cyclic hi). */
export function circleChordExtraTemplates(topicId: string): ParamTemplate[] {
  return [
    (r) => { const rad = ri(r, 5, 20); const o = numOpts(2 * rad, "सेमी", "cm");
      return { topicId,
        textHi: `वृत्त की त्रिज्या ${rad} सेमी है। सबसे लंबी जीवा (व्यास) की लंबाई कितनी है?`,
        textEn: `The radius of a circle is ${rad} cm. What is the length of the longest chord (the diameter)?`,
        answer: `${2 * rad} सेमी`, answerEn: `${2 * rad} cm`,
        solutionHi: `सबसे लंबी जीवा व्यास होती है: 2 × ${rad} = ${2 * rad} सेमी।`,
        solutionEn: `The longest chord is the diameter: 2 × ${rad} = ${2 * rad} cm.`,
        ...o, typeKind: "chord", minLevel: 1 }; },
    (r) => { const a = pick(r, [60, 70, 80, 90, 100, 110, 120, 140, 160]);
      const o = numOpts(a / 2, "°", "°");
      return { topicId,
        textHi: `एक चाप द्वारा केंद्र पर बना कोण ${a}° है। उसी चाप द्वारा परिधि पर बना कोण कितने डिग्री का होगा?`,
        textEn: `The angle made by an arc at the centre is ${a}°. How many degrees will the angle made by the same arc at the circumference be?`,
        answer: `${a / 2}°`, answerEn: `${a / 2}°`,
        solutionHi: `परिधि वाला कोण केंद्र वाले कोण का आधा होता है: ${a} ÷ 2 = ${a / 2}°।`,
        solutionEn: `The angle at the circumference is half the angle at the centre: ${a} ÷ 2 = ${a / 2}°.`,
        ...o, typeKind: "circle-angle", minLevel: 2 }; },
    (r) => { const a = ri(r, 4, 15); let b = ri(r, 4, 15);
      if (b === a) b = a + 3;
      const near = Math.min(a, b);
      return { topicId,
        textHi: `एक ही वृत्त की दो जीवाएँ केंद्र से ${a} सेमी और ${b} सेमी दूर हैं। कौन-सी जीवा लंबी होगी?`,
        textEn: `Two chords of the same circle are ${a} cm and ${b} cm away from the centre. Which chord will be longer?`,
        answer: `केंद्र से ${near} सेमी दूर वाली`, answerEn: `The one ${near} cm from the centre`,
        solutionHi: `जो जीवा केंद्र के पास होती है वह लंबी होती है। ${near} सेमी दूरी वाली जीवा पास है, इसलिए वही लंबी होगी।`,
        solutionEn: `The chord nearer the centre is longer. The chord ${near} cm away is nearer, so it will be longer.`,
        options: [`केंद्र से ${near} सेमी दूर वाली`,
          `केंद्र से ${Math.max(a, b)} सेमी दूर वाली`, "दोनों बराबर", "कह नहीं सकते"],
        optionsEn: [`The one ${near} cm from the centre`,
          `The one ${Math.max(a, b)} cm from the centre`, "Both equal", "Cannot say"],
        typeKind: "chord", minLevel: 3 }; },
    (r) => { const t = pick(r, [{ rad: 5, d: 3, half: 4 },
        { rad: 10, d: 6, half: 8 }, { rad: 13, d: 5, half: 12 },
        { rad: 17, d: 8, half: 15 }, { rad: 25, d: 7, half: 24 }]);
      const o = numOpts(t.d, "सेमी", "cm");
      return { topicId,
        textHi: `त्रिज्या ${t.rad} सेमी वाले वृत्त की जीवा ${2 * t.half} सेमी लंबी है। जीवा केंद्र से कितनी दूर है?`,
        textEn: `A chord of a circle of radius ${t.rad} cm is ${2 * t.half} cm long. How far is the chord from the centre?`,
        answer: `${t.d} सेमी`, answerEn: `${t.d} cm`,
        solutionHi: `आधी जीवा = ${t.half} सेमी। दूरी = √(${t.rad}² − ${t.half}²) = ${t.d} सेमी।`,
        solutionEn: `Half the chord is ${t.half} cm. Distance = √(${t.rad}² − ${t.half}²) = ${t.d} cm.`,
        ...o, typeKind: "chord", minLevel: 3 }; },
    (r) => { const a = pick(r, [80, 90, 100, 110, 120, 130]);
      const o = numOpts(180 - a, "°", "°");
      return { topicId,
        textHi: `चक्रीय चतुर्भुज के एक कोण का सामने वाला कोण ${a}° है। पहला कोण कितने डिग्री का है?`,
        textEn: `The angle opposite one angle of a cyclic quadrilateral is ${a}°. How many degrees is the first angle?`,
        answer: `${180 - a}°`, answerEn: `${180 - a}°`,
        solutionHi: `सामने वाले कोणों का योग 180° होता है: 180 − ${a} = ${180 - a}°।`,
        solutionEn: `Opposite angles add up to 180°: 180 − ${a} = ${180 - a}°.`,
        ...o, typeKind: "cyclic", minLevel: 2 }; },
    (r) => { const half = ri(r, 3, 14); const o = numOpts(half, "सेमी", "cm");
      return { topicId,
        textHi: `वृत्त की जीवा ${2 * half} सेमी लंबी है। केंद्र से जीवा पर डाला गया लंब जीवा को कितने-कितने सेमी के भागों में बाँटेगा?`,
        textEn: `A chord of a circle is ${2 * half} cm long. Into parts of how many cm each will the perpendicular from the centre divide the chord?`,
        answer: `${half} सेमी`, answerEn: `${half} cm`,
        solutionHi: `केंद्र से लंब जीवा को आधा-आधा बाँटता है: ${2 * half} ÷ 2 = ${half} सेमी के दो भाग।`,
        solutionEn: `The perpendicular from the centre bisects the chord: two parts of ${2 * half} ÷ 2 = ${half} cm each.`,
        ...o, typeKind: "chord", minLevel: 2 }; },
  ];
}

// ------------------------------------------------------------------
// Pool gehra karne wale aur type (23 Dec raat): dayra bandish ke
// baad Tools/Congruence/Quadrilaterals/Class 9 Circles me pattern
// kam pad gaye the — DPP 50 aur Test 100 ke liye har chapter ke
// apne dayre ke aur type chahiye, bahar ke sawal wapas nahi.
const mkParam = (topicId: string, d: Omit<ParamDraft, "topicId">): ParamDraft =>
  ({ ...d, topicId });

export function basicGeometryExtraTemplates(topicId: string): ParamTemplate[] {
  return [
    (r) => { const n = ri(r, 5, 9); const ans = n * (n - 3) / 2;
      const o = numOpts(ans, "", "");
      return mkParam(topicId, {
        textHi: `${n} भुजाओं वाले बहुभुज में कुल कितने विकर्ण होते हैं?`,
        textEn: `How many diagonals does a polygon with ${n} sides have in all?`,
        answer: String(ans), answerEn: String(ans),
        solutionHi: `कुल विकर्ण = ${n} × (${n} − 3) ÷ 2 = ${ans}।`,
        solutionEn: `Total diagonals = ${n} × (${n} − 3) ÷ 2 = ${ans}.`,
        options: o.options.map((x) => x.trim()),
        optionsEn: o.optionsEn.map((x) => x.trim()),
        typeKind: "polygon-diagonal", minLevel: 4 }); },
    () => mkParam(topicId, {
      textHi: `तीन बिंदु एक ही रेखा पर हों तो उन्हें क्या कहते हैं?`,
      textEn: `What are three points lying on the same line called?`,
      answer: "संरेख बिंदु", answerEn: "Collinear points",
      solutionHi: `एक ही रेखा पर स्थित बिंदु संरेख बिंदु कहलाते हैं।`,
      solutionEn: `Points lying on the same line are called collinear points.`,
      options: ["संरेख बिंदु", "असंरेख बिंदु", "समांतर बिंदु", "प्रतिच्छेदी बिंदु"],
      optionsEn: ["Collinear points", "Non-collinear points", "Parallel points", "Intersecting points"],
      typeKind: "collinear", minLevel: 3 }),
    () => mkParam(topicId, {
      textHi: `तीन असंरेख बिंदुओं को जोड़ने पर कौन-सी आकृति बनती है?`,
      textEn: `Which figure is formed by joining three non-collinear points?`,
      answer: "त्रिभुज", answerEn: "Triangle",
      solutionHi: `तीन असंरेख बिंदुओं को जोड़ने से त्रिभुज बनता है।`,
      solutionEn: `Joining three non-collinear points forms a triangle.`,
      options: ["त्रिभुज", "रेखाखंड", "किरण", "वृत्त"],
      optionsEn: ["Triangle", "Line segment", "Ray", "Circle"],
      typeKind: "collinear", minLevel: 2 }),
    (r) => { const [a, b] = pick(r, LETTER_PAIRS);
      return mkParam(topicId, {
        textHi: `रेखा ${a}${b} और रेखा CD कभी नहीं मिलतीं। इन दोनों रेखाओं का आपसी संबंध क्या है?`,
        textEn: `Line ${a}${b} and line CD never meet. What is the relation between these two lines?`,
        answer: "वे समांतर हैं", answerEn: "They are parallel",
        solutionHi: `जो रेखाएँ कभी न मिलें वे समांतर होती हैं।`,
        solutionEn: `Lines that never meet are parallel.`,
        options: ["वे समांतर हैं", "वे प्रतिच्छेद करती हैं", "वे एक ही रेखा हैं", "वे लंब हैं"],
        optionsEn: ["They are parallel", "They intersect", "They are the same line", "They are perpendicular"],
        typeKind: "parallel", minLevel: 2 }); },
    () => mkParam(topicId, {
      textHi: `जिस वक्र के दोनों सिरे आपस में न मिलें, उसे क्या कहते हैं?`,
      textEn: `What is a curve whose two ends do not meet each other called?`,
      answer: "खुला वक्र", answerEn: "Open curve",
      solutionHi: `सिरे न मिलें तो वक्र खुला वक्र होता है।`,
      solutionEn: `If the ends do not meet, it is an open curve.`,
      options: ["खुला वक्र", "बंद वक्र", "बहुभुज", "रेखा"],
      optionsEn: ["Open curve", "Closed curve", "Polygon", "Line"],
      typeKind: "curve", minLevel: 1 }),
    (r) => { const n = pick(r, [4, 5, 6, 7, 8]);
      const o = numOpts(n, "", "");
      return mkParam(topicId, {
        textHi: `${POLYGONS[n].hi} की कितनी भुजाएँ होती हैं?`,
        textEn: `How many sides does a ${POLYGONS[n].en} have?`,
        answer: String(n), answerEn: String(n),
        solutionHi: `${POLYGONS[n].hi} की ${n} भुजाएँ होती हैं।`,
        solutionEn: `A ${POLYGONS[n].en} has ${n} sides.`,
        options: o.options.map((x) => x.trim()),
        optionsEn: o.optionsEn.map((x) => x.trim()),
        typeKind: "polygon-name", minLevel: 1 }); },
    (r) => { const ab = ri(r, 3, 9), bc = ri(r, 3, 9), cd = ri(r, 3, 9);
      const o = numOpts(ab + bc + cd, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `एक ही रेखा पर बिंदु A, B, C, D इसी क्रम में हैं। AB = ${ab} सेमी, BC = ${bc} सेमी और CD = ${cd} सेमी है। AD की लंबाई कितनी है?`,
        textEn: `Points A, B, C, D lie on the same line in this order. AB = ${ab} cm, BC = ${bc} cm and CD = ${cd} cm. What is the length of AD?`,
        answer: `${ab + bc + cd} सेमी`, answerEn: `${ab + bc + cd} cm`,
        solutionHi: `AD = AB + BC + CD = ${ab} + ${bc} + ${cd} = ${ab + bc + cd} सेमी।`,
        solutionEn: `AD = AB + BC + CD = ${ab} + ${bc} + ${cd} = ${ab + bc + cd} cm.`,
        ...o, typeKind: "join-segments", minLevel: 3 }); },
    (r) => { const [a, b] = pick(r, LETTER_PAIRS);
      return mkParam(topicId, {
        textHi: `किरण ${a}${b} का शुरू का बिंदु कौन-सा है?`,
        textEn: `Which is the starting point of ray ${a}${b}?`,
        answer: a, answerEn: a,
        solutionHi: `किरण के नाम का पहला अक्षर शुरू का बिंदु होता है: ${a}।`,
        solutionEn: `The first letter in the name of a ray is its starting point: ${a}.`,
        options: [a, b, `${a} और ${b} दोनों`, "कोई नहीं"],
        optionsEn: [a, b, `Both ${a} and ${b}`, "None"],
        typeKind: "ends", minLevel: 1 }); },
  ];
}

export function geometricalToolMoreTemplates(topicId: string): ParamTemplate[] {
  return [
    (r) => { const a = pick(r, [30, 40, 50, 60, 70, 80]);
      const o = numOpts(180 - a, "°", "°");
      return mkParam(topicId, {
        textHi: `चाँदे पर एक कोण एक ओर से ${a}° पढ़ा गया। चाँदे की दूसरी ओर की गिनती से वही कोण कितना पढ़ा जाएगा?`,
        textEn: `An angle is read as ${a}° from one side of a protractor. What will the same angle read from the other scale of the protractor?`,
        answer: `${180 - a}°`, answerEn: `${180 - a}°`,
        solutionHi: `चाँदे की दोनों गिनतियों का योग 180° होता है: 180 − ${a} = ${180 - a}°।`,
        solutionEn: `The two scales of a protractor add up to 180°: 180 − ${a} = ${180 - a}°.`,
        ...o, figure: { kind: "protractor", values: [a], labels: [`${a}°`, "O"] },
        typeKind: "protractor", minLevel: 3 }); },
    () => mkParam(topicId, {
      textHi: `45° वाली गुनिया के तीनों कोण कौन-से होते हैं?`,
      textEn: `What are the three angles of the 45° set-square?`,
      answer: "90°, 45°, 45°", answerEn: "90°, 45°, 45°",
      solutionHi: `45° वाली गुनिया के कोण 90°, 45° और 45° होते हैं।`,
      solutionEn: `The angles of the 45° set-square are 90°, 45° and 45°.`,
      options: ["90°, 45°, 45°", "90°, 60°, 30°", "60°, 60°, 60°", "90°, 50°, 40°"],
      optionsEn: ["90°, 45°, 45°", "90°, 60°, 30°", "60°, 60°, 60°", "90°, 50°, 40°"],
      figure: { kind: "set-square", labels: ["90°", "45°", "45°"] },
      typeKind: "set-square", minLevel: 2 }),
    () => mkParam(topicId, {
      textHi: `30°-60° वाली गुनिया के तीनों कोण कौन-से होते हैं?`,
      textEn: `What are the three angles of the 30°-60° set-square?`,
      answer: "90°, 60°, 30°", answerEn: "90°, 60°, 30°",
      solutionHi: `इस गुनिया के कोण 90°, 60° और 30° होते हैं।`,
      solutionEn: `The angles of this set-square are 90°, 60° and 30°.`,
      options: ["90°, 60°, 30°", "90°, 45°, 45°", "60°, 60°, 60°", "90°, 70°, 20°"],
      optionsEn: ["90°, 60°, 30°", "90°, 45°, 45°", "60°, 60°, 60°", "90°, 70°, 20°"],
      figure: { kind: "set-square", labels: ["90°", "60°", "30°"] },
      typeKind: "set-square", minLevel: 2 }),
    (r) => { const mm = pick(r, [30, 40, 50, 60, 70, 80, 90, 120]);
      const o = numOpts(mm / 10, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `स्केल से नापा गया रेखाखंड ${mm} मिमी लंबा है। यही लंबाई सेंटीमीटर में कितनी होगी?`,
        textEn: `A segment measured with a scale is ${mm} mm long. What is this length in centimetres?`,
        answer: `${mm / 10} सेमी`, answerEn: `${mm / 10} cm`,
        solutionHi: `10 मिमी = 1 सेमी, इसलिए ${mm} मिमी = ${mm} ÷ 10 = ${mm / 10} सेमी।`,
        solutionEn: `10 mm = 1 cm, so ${mm} mm = ${mm} ÷ 10 = ${mm / 10} cm.`,
        ...o, typeKind: "scale-measure", minLevel: 2 }); },
    (r) => { const start = ri(r, 2, 6), len = ri(r, 4, 9);
      const o = numOpts(len, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `स्केल पर रेखाखंड का एक सिरा ${start} सेमी के निशान पर और दूसरा सिरा ${start + len} सेमी के निशान पर है। रेखाखंड की लंबाई कितनी है?`,
        textEn: `One end of a segment is at the ${start} cm mark of a scale and the other end is at the ${start + len} cm mark. What is the length of the segment?`,
        answer: `${len} सेमी`, answerEn: `${len} cm`,
        solutionHi: `लंबाई = ${start + len} − ${start} = ${len} सेमी।`,
        solutionEn: `Length = ${start + len} − ${start} = ${len} cm.`,
        ...o, figure: { kind: "ruler", labels: ["A", "B"], values: [15, start, start + len] },
        typeKind: "scale-measure", minLevel: 2 }); },
    () => mkParam(topicId, {
      textHi: `स्केल पर दो पास-पास के छोटे निशानों के बीच की दूरी कितनी होती है?`,
      textEn: `What is the distance between two neighbouring small marks on a scale?`,
      answer: "1 मिमी", answerEn: "1 mm",
      solutionHi: `स्केल के छोटे निशान 1 मिमी की दूरी पर होते हैं; 10 छोटे निशान = 1 सेमी।`,
      solutionEn: `The small marks on a scale are 1 mm apart; 10 small marks make 1 cm.`,
      options: ["1 मिमी", "1 सेमी", "5 मिमी", "2 मिमी"],
      optionsEn: ["1 mm", "1 cm", "5 mm", "2 mm"],
      typeKind: "scale-measure", minLevel: 2 }),
    () => mkParam(topicId, {
      textHi: `लंब रेखा (90° पर काटने वाली रेखा) बनाने में कौन-सा औज़ार सबसे काम का है?`,
      textEn: `Which tool is most useful for drawing a perpendicular line (a line cutting at 90°)?`,
      answer: "गुनिया (set-square)", answerEn: "Set-square",
      solutionHi: `गुनिया का एक कोण 90° होता है, उसी से लंब रेखा बनती है।`,
      solutionEn: `One angle of a set-square is 90°, and a perpendicular is drawn with it.`,
      options: ["गुनिया (set-square)", "चाँदा (protractor)", "विभाजक (divider)", "स्केल (ruler)"],
      optionsEn: ["Set-square", "Protractor", "Divider", "Ruler"],
      typeKind: "set-square", minLevel: 2 }),
    (r) => { const a = pick(r, [45, 60]), b = pick(r, [30, 45]);
      const diff = Math.abs(a - b); const o = numOpts(diff, "°", "°");
      return mkParam(topicId, {
        textHi: `गुनिया के ${a}° वाले कोण में से ${b}° वाला कोण घटाने पर कितने डिग्री का कोण बचेगा?`,
        textEn: `If the ${b}° angle of a set-square is subtracted from its ${a}° angle, how many degrees will remain?`,
        answer: `${diff}°`, answerEn: `${diff}°`,
        solutionHi: `${a} − ${b} = ${diff}° बचेगा।`,
        solutionEn: `${a} − ${b} = ${diff}° will remain.`,
        ...o, typeKind: "set-square", minLevel: 3 }); },
    (r) => { const v = ri(r, 4, 13); const o = numOpts(v, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `विभाजक की नोकें रेखाखंड AB के सिरों पर रखकर CD पर रखी गईं और दोनों नोकें ठीक C और D पर आ गईं। AB = ${v} सेमी है। CD की लंबाई कितनी है?`,
        textEn: `The points of a divider are placed on the ends of segment AB and then on CD, and both points fall exactly on C and D. AB = ${v} cm. What is the length of CD?`,
        answer: `${v} सेमी`, answerEn: `${v} cm`,
        solutionHi: `नोकें ठीक सिरों पर आईं, इसलिए CD = AB = ${v} सेमी।`,
        solutionEn: `The points fell exactly on the ends, so CD = AB = ${v} cm.`,
        ...o, typeKind: "divider", minLevel: 2 }); },
    (r) => { const rad = ri(r, 3, 11); const o = numOpts(2 * rad, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `परकार ${rad} सेमी खोलकर केंद्र O से वृत्त खींचा गया। वृत्त के सबसे दूर के दो बिंदुओं के बीच की दूरी कितनी होगी?`,
        textEn: `A circle is drawn from centre O with a compass opened to ${rad} cm. What will be the distance between the two farthest points of the circle?`,
        answer: `${2 * rad} सेमी`, answerEn: `${2 * rad} cm`,
        solutionHi: `सबसे दूर के बिंदुओं की दूरी व्यास होती है: 2 × ${rad} = ${2 * rad} सेमी।`,
        solutionEn: `The distance between the farthest points is the diameter: 2 × ${rad} = ${2 * rad} cm.`,
        ...o, figure: { kind: "compass", labels: [`${rad} सेमी`] },
        typeKind: "compass", minLevel: 3 }); },
  ];
}

export function congruenceMoreTemplates(topicId: string): ParamTemplate[] {
  return [
    () => mkParam(topicId, {
      textHi: `त्रिभुज ABC ≅ त्रिभुज DEF है। भुजा AB की संगत भुजा कौन-सी है?`,
      textEn: `Triangle ABC ≅ triangle DEF. Which side corresponds to side AB?`,
      answer: "DE", answerEn: "DE",
      solutionHi: `क्रम से A↔D, B↔E, इसलिए AB की संगत भुजा DE है।`,
      solutionEn: `In order A↔D and B↔E, so the side corresponding to AB is DE.`,
      options: ["DE", "EF", "FD", "AB"],
      optionsEn: ["DE", "EF", "FD", "AB"],
      typeKind: "correspondence", minLevel: 2 }),
    () => mkParam(topicId, {
      textHi: `त्रिभुज PQR ≅ त्रिभुज XYZ है। शीर्ष Q का संगत शीर्ष कौन-सा है?`,
      textEn: `Triangle PQR ≅ triangle XYZ. Which vertex corresponds to vertex Q?`,
      answer: "Y", answerEn: "Y",
      solutionHi: `क्रम से P↔X, Q↔Y, R↔Z, इसलिए Q का संगत शीर्ष Y है।`,
      solutionEn: `In order P↔X, Q↔Y and R↔Z, so the vertex corresponding to Q is Y.`,
      options: ["Y", "X", "Z", "Q"],
      optionsEn: ["Y", "X", "Z", "Q"],
      typeKind: "correspondence", minLevel: 2 }),
    () => mkParam(topicId, {
      textHi: `CPCT का पूरा मतलब क्या है?`,
      textEn: `What does CPCT stand for?`,
      answer: "सर्वांगसम त्रिभुजों के संगत भाग बराबर होते हैं",
      answerEn: "Corresponding parts of congruent triangles are equal",
      solutionHi: `CPCT: सर्वांगसम त्रिभुजों के संगत भाग (भुजाएँ और कोण) बराबर होते हैं।`,
      solutionEn: `CPCT: corresponding parts (sides and angles) of congruent triangles are equal.`,
      options: ["सर्वांगसम त्रिभुजों के संगत भाग बराबर होते हैं",
        "सभी त्रिभुज बराबर होते हैं", "संगत कोणों का योग 180° होता है",
        "त्रिभुज की भुजाएँ बराबर होती हैं"],
      optionsEn: ["Corresponding parts of congruent triangles are equal",
        "All triangles are equal", "Corresponding angles add up to 180°",
        "The sides of a triangle are equal"],
      typeKind: "cpct", minLevel: 2 }),
    () => mkParam(topicId, {
      textHi: `दो आकृतियाँ सर्वांगसम कब कहलाती हैं?`,
      textEn: `When are two figures called congruent?`,
      answer: "आकार और नाप दोनों एक जैसे हों",
      answerEn: "When both shape and size are the same",
      solutionHi: `सर्वांगसम आकृतियों का आकार भी एक जैसा होता है और नाप भी बराबर होता है।`,
      solutionEn: `Congruent figures have the same shape and also the same size.`,
      options: ["आकार और नाप दोनों एक जैसे हों", "सिर्फ आकार एक जैसा हो",
        "सिर्फ नाप बराबर हो", "रंग एक जैसा हो"],
      optionsEn: ["When both shape and size are the same",
        "When only the shape is the same", "When only the size is equal",
        "When the colour is the same"],
      typeKind: "congruence-criteria", minLevel: 1 }),
    (r) => { const v = ri(r, 5, 15); const o = numOpts(v, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `समद्विबाहु त्रिभुज ABC में AB = AC है और AB = ${v} सेमी है। AC की लंबाई कितनी है?`,
        textEn: `In isosceles triangle ABC, AB = AC and AB = ${v} cm. What is the length of AC?`,
        answer: `${v} सेमी`, answerEn: `${v} cm`,
        solutionHi: `AB = AC दिया है, इसलिए AC = ${v} सेमी।`,
        solutionEn: `AB = AC is given, so AC = ${v} cm.`,
        ...o, typeKind: "isosceles", minLevel: 1 }); },
    (r) => { const a = pick(r, [35, 40, 45, 50, 55, 60, 65, 70]);
      const o = numOpts(a, "°", "°");
      return mkParam(topicId, {
        textHi: `समद्विबाहु त्रिभुज में बराबर भुजाओं के सामने वाले कोणों में से एक ${a}° है। दूसरा कोण कितने डिग्री का है?`,
        textEn: `In an isosceles triangle, one of the angles opposite the equal sides is ${a}°. How many degrees is the other angle?`,
        answer: `${a}°`, answerEn: `${a}°`,
        solutionHi: `बराबर भुजाओं के सामने वाले कोण बराबर होते हैं: ${a}°।`,
        solutionEn: `Angles opposite equal sides are equal: ${a}°.`,
        ...o, typeKind: "isosceles", minLevel: 2 }); },
    () => mkParam(topicId, {
      textHi: `SAS नियम में बराबर कोण दोनों भुजाओं के बीच का होना क्यों ज़रूरी है?`,
      textEn: `Why must the equal angle in the SAS rule be the angle between the two sides?`,
      answer: "बीच का कोण न हो तो त्रिभुज का आकार पक्का नहीं होता",
      answerEn: "Without the included angle the shape of the triangle is not fixed",
      solutionHi: `दो भुजाएँ और बीच का कोण मिलकर त्रिभुज का आकार पक्का कर देते हैं; बीच का कोण न हो तो दो अलग आकार बन सकते हैं।`,
      solutionEn: `Two sides and the included angle fix the shape of the triangle; without the included angle two different shapes are possible.`,
      options: ["बीच का कोण न हो तो त्रिभुज का आकार पक्का नहीं होता",
        "बीच का कोण हमेशा 90° होता है", "ऐसा कोई नियम नहीं है",
        "कोण भुजाओं से बड़ा होता है"],
      optionsEn: ["Without the included angle the shape of the triangle is not fixed",
        "The included angle is always 90°", "There is no such rule",
        "The angle is bigger than the sides"],
      typeKind: "congruence-criteria", minLevel: 4 }),
    (r) => { const v = ri(r, 4, 14); const o = numOpts(v, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `त्रिभुज ABC और DEF सर्वांगसम हैं। CA = ${v} सेमी है। FD की लंबाई कितनी है?`,
        textEn: `Triangles ABC and DEF are congruent. CA = ${v} cm. What is the length of FD?`,
        answer: `${v} सेमी`, answerEn: `${v} cm`,
        solutionHi: `संगत भुजाएँ बराबर होती हैं: FD = CA = ${v} सेमी।`,
        solutionEn: `Corresponding sides are equal: FD = CA = ${v} cm.`,
        ...o, typeKind: "cpct", minLevel: 2 }); },
  ];
}

export function quadrilateralMoreTemplates(topicId: string): ParamTemplate[] {
  return [
    (r) => { const half = ri(r, 3, 12); const o = numOpts(2 * half, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `आयत के विकर्ण एक-दूसरे को O पर काटते हैं। AO = ${half} सेमी है। पूरे विकर्ण AC की लंबाई कितनी है?`,
        textEn: `The diagonals of a rectangle cross each other at O. AO = ${half} cm. What is the length of the whole diagonal AC?`,
        answer: `${2 * half} सेमी`, answerEn: `${2 * half} cm`,
        solutionHi: `आयत के विकर्ण एक-दूसरे को आधा-आधा बाँटते हैं: AC = 2 × ${half} = ${2 * half} सेमी।`,
        solutionEn: `The diagonals of a rectangle bisect each other: AC = 2 × ${half} = ${2 * half} cm.`,
        ...o, typeKind: "rectangle", minLevel: 2 }); },
    () => mkParam(topicId, {
      textHi: `समचतुर्भुज (rhombus) के विकर्ण एक-दूसरे को किस कोण पर काटते हैं?`,
      textEn: `At what angle do the diagonals of a rhombus cross each other?`,
      answer: "90° (समकोण) पर", answerEn: "At 90° (right angle)",
      solutionHi: `समचतुर्भुज के विकर्ण एक-दूसरे को समकोण पर आधा-आधा बाँटते हैं।`,
      solutionEn: `The diagonals of a rhombus bisect each other at right angles.`,
      options: ["90° (समकोण) पर", "45° पर", "60° पर", "काटते ही नहीं"],
      optionsEn: ["At 90° (right angle)", "At 45°", "At 60°", "They do not cross"],
      typeKind: "rhombus", minLevel: 3 }),
    () => mkParam(topicId, {
      textHi: `वर्ग के विकर्णों के बारे में कौन-सी बात सही है?`,
      textEn: `Which statement about the diagonals of a square is correct?`,
      answer: "बराबर होते हैं और समकोण पर आधा-आधा बाँटते हैं",
      answerEn: "They are equal and bisect each other at right angles",
      solutionHi: `वर्ग के विकर्ण बराबर होते हैं और एक-दूसरे को समकोण पर आधा-आधा बाँटते हैं।`,
      solutionEn: `The diagonals of a square are equal and bisect each other at right angles.`,
      options: ["बराबर होते हैं और समकोण पर आधा-आधा बाँटते हैं",
        "अलग-अलग लंबे होते हैं", "एक-दूसरे को काटते नहीं",
        "भुजा के बराबर होते हैं"],
      optionsEn: ["They are equal and bisect each other at right angles",
        "They have different lengths", "They do not cross each other",
        "They are equal to the side"],
      typeKind: "square-rectangle", minLevel: 3 }),
    (r) => { const a = ri(r, 6, 16), b = ri(r, 4, 12);
      const o = numOpts(2 * (a + b), "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `समांतर चतुर्भुज की पास-पास की भुजाएँ ${a} सेमी और ${b} सेमी हैं। उसका परिमाप कितना है?`,
        textEn: `The adjacent sides of a parallelogram are ${a} cm and ${b} cm. What is its perimeter?`,
        answer: `${2 * (a + b)} सेमी`, answerEn: `${2 * (a + b)} cm`,
        solutionHi: `सामने वाली भुजाएँ बराबर होती हैं: परिमाप = 2 × (${a} + ${b}) = ${2 * (a + b)} सेमी।`,
        solutionEn: `Opposite sides are equal: perimeter = 2 × (${a} + ${b}) = ${2 * (a + b)} cm.`,
        ...o, typeKind: "parallelogram", minLevel: 2 }); },
    (r) => { const a = pick(r, [60, 70, 80, 100, 110, 120]);
      const o = numOpts(180 - a, "°", "°");
      return mkParam(topicId, {
        textHi: `समलंब चतुर्भुज में समांतर भुजाओं के एक ही ओर के कोणों में से एक ${a}° है। दूसरा कोण कितने डिग्री का है?`,
        textEn: `In a trapezium, one of the angles on the same side of the parallel sides is ${a}°. How many degrees is the other angle?`,
        answer: `${180 - a}°`, answerEn: `${180 - a}°`,
        solutionHi: `एक ही ओर के कोणों का योग 180° होता है: 180 − ${a} = ${180 - a}°।`,
        solutionEn: `Angles on the same side add up to 180°: 180 − ${a} = ${180 - a}°.`,
        ...o, typeKind: "trapezium", minLevel: 3 }); },
    () => mkParam(topicId, {
      textHi: `पतंग (kite) आकार के चतुर्भुज में कौन-सी भुजाएँ बराबर होती हैं?`,
      textEn: `In a kite-shaped quadrilateral, which sides are equal?`,
      answer: "पास-पास की दो जोड़ी भुजाएँ",
      answerEn: "Two pairs of adjacent sides",
      solutionHi: `पतंग में पास-पास की भुजाओं की दो जोड़ियाँ बराबर होती हैं।`,
      solutionEn: `In a kite, two pairs of adjacent sides are equal.`,
      options: ["पास-पास की दो जोड़ी भुजाएँ", "सामने वाली भुजाएँ",
        "चारों भुजाएँ", "कोई भुजा बराबर नहीं"],
      optionsEn: ["Two pairs of adjacent sides", "The opposite sides",
        "All four sides", "No sides are equal"],
      typeKind: "kite", minLevel: 3 }),
    (r) => { const v = ri(r, 5, 16); const o = numOpts(4 * v, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `समचतुर्भुज की एक भुजा ${v} सेमी है। उसका परिमाप कितना है?`,
        textEn: `One side of a rhombus is ${v} cm. What is its perimeter?`,
        answer: `${4 * v} सेमी`, answerEn: `${4 * v} cm`,
        solutionHi: `चारों भुजाएँ बराबर होती हैं: परिमाप = 4 × ${v} = ${4 * v} सेमी।`,
        solutionEn: `All four sides are equal: perimeter = 4 × ${v} = ${4 * v} cm.`,
        ...o, typeKind: "rhombus", minLevel: 1 }); },
    () => mkParam(topicId, {
      textHi: `चतुर्भुज में कुल कितने विकर्ण होते हैं?`,
      textEn: `How many diagonals does a quadrilateral have in all?`,
      answer: "2", answerEn: "2",
      solutionHi: `चतुर्भुज के सामने वाले शीर्षों को जोड़ने से 2 विकर्ण बनते हैं।`,
      solutionEn: `Joining opposite vertices of a quadrilateral gives 2 diagonals.`,
      options: ["2", "4", "1", "6"],
      optionsEn: ["2", "4", "1", "6"],
      typeKind: "quadrilateral-angles", minLevel: 1 }),
  ];
}

export function circleChordMoreTemplates(topicId: string): ParamTemplate[] {
  return [
    (r) => { const a = pick(r, [40, 50, 60, 70, 80, 90, 100]);
      const o = numOpts(a, "°", "°");
      return mkParam(topicId, {
        textHi: `एक ही वृत्त की दो बराबर जीवाएँ केंद्र पर बराबर कोण बनाती हैं। एक जीवा केंद्र पर ${a}° का कोण बनाती है। दूसरी जीवा केंद्र पर कितने डिग्री का कोण बनाएगी?`,
        textEn: `Two equal chords of the same circle make equal angles at the centre. One chord makes an angle of ${a}° at the centre. How many degrees will the other chord make at the centre?`,
        answer: `${a}°`, answerEn: `${a}°`,
        solutionHi: `बराबर जीवाएँ केंद्र पर बराबर कोण बनाती हैं: ${a}°।`,
        solutionEn: `Equal chords make equal angles at the centre: ${a}°.`,
        ...o, typeKind: "chord", minLevel: 3 }); },
    () => mkParam(topicId, {
      textHi: `वृत्त के केंद्र से जीवा पर डाला गया लंब जीवा को किस प्रकार बाँटता है?`,
      textEn: `How does the perpendicular from the centre of a circle to a chord divide the chord?`,
      answer: "आधा-आधा (बराबर भागों में)",
      answerEn: "Into two equal parts (it bisects the chord)",
      solutionHi: `केंद्र से जीवा पर लंब जीवा को आधा-आधा बाँटता है।`,
      solutionEn: `The perpendicular from the centre bisects the chord.`,
      options: ["आधा-आधा (बराबर भागों में)", "तीन बराबर भागों में",
        "बाँटता ही नहीं", "1:2 के अनुपात में"],
      optionsEn: ["Into two equal parts (it bisects the chord)",
        "Into three equal parts", "It does not divide it",
        "In the ratio 1:2"],
      typeKind: "chord", minLevel: 2 }),
    (r) => { const a = pick(r, [30, 35, 40, 45, 50, 55, 60]);
      const o = numOpts(360 - 2 * a, "°", "°");
      return mkParam(topicId, {
        textHi: `चक्रीय चतुर्भुज ABCD में कोण A = ${a}° और कोण B = ${a}° है। कोण C और D का योग कितने डिग्री होगा?`,
        textEn: `In cyclic quadrilateral ABCD, angle A = ${a}° and angle B = ${a}°. What will be the sum of angles C and D?`,
        answer: `${360 - 2 * a}°`, answerEn: `${360 - 2 * a}°`,
        solutionHi: `चारों कोणों का योग 360° होता है: कोण C + कोण D = 360 − ${a} − ${a} = ${360 - 2 * a}°।`,
        solutionEn: `The four angles add up to 360°: angle C + angle D = 360 − ${a} − ${a} = ${360 - 2 * a}°.`,
        ...o, typeKind: "cyclic", minLevel: 4 }); },
    (r) => { const rad = ri(r, 6, 18); const o = numOpts(rad, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `वृत्त का व्यास ${2 * rad} सेमी है। उसकी त्रिज्या कितनी है?`,
        textEn: `The diameter of a circle is ${2 * rad} cm. What is its radius?`,
        answer: `${rad} सेमी`, answerEn: `${rad} cm`,
        solutionHi: `त्रिज्या = व्यास ÷ 2 = ${2 * rad} ÷ 2 = ${rad} सेमी।`,
        solutionEn: `Radius = diameter ÷ 2 = ${2 * rad} ÷ 2 = ${rad} cm.`,
        ...o, typeKind: "chord", minLevel: 1 }); },
    () => mkParam(topicId, {
      textHi: `एक ही खंड में बने कोण आपस में कैसे होते हैं?`,
      textEn: `How are angles in the same segment related to each other?`,
      answer: "बराबर होते हैं", answerEn: "They are equal",
      solutionHi: `एक ही खंड में बने सारे कोण बराबर होते हैं।`,
      solutionEn: `All angles in the same segment are equal.`,
      options: ["बराबर होते हैं", "योग 180° होता है", "योग 90° होता है",
        "एक दोगुना होता है"],
      optionsEn: ["They are equal", "They add up to 180°",
        "They add up to 90°", "One is double the other"],
      typeKind: "circle-angle", minLevel: 2 }),
    (r) => { const half = ri(r, 4, 13); const o = numOpts(half, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `जीवा AB को केंद्र से जाने वाली रेखा उसके मध्य-बिंदु पर काटती है। AB = ${2 * half} सेमी है। मध्य-बिंदु से A की दूरी कितनी है?`,
        textEn: `A line through the centre cuts chord AB at its midpoint. AB = ${2 * half} cm. What is the distance from the midpoint to A?`,
        answer: `${half} सेमी`, answerEn: `${half} cm`,
        solutionHi: `मध्य-बिंदु से A की दूरी आधी जीवा है: ${2 * half} ÷ 2 = ${half} सेमी।`,
        solutionEn: `The distance from the midpoint to A is half the chord: ${2 * half} ÷ 2 = ${half} cm.`,
        ...o, typeKind: "chord", minLevel: 2 }); },
  ];
}

// Table wale type: har row apne shabd wala alag sawal hai (pattern
// alag), sab chapter ke apne dayre ke andar.
interface TableRow {
  hi: string; en: string; ansHi: string; ansEn: string;
  solHi: string; solEn: string;
  wrongHi: [string, string, string]; wrongEn: [string, string, string];
  kind: string; level?: number;
}
function tableTemplates(topicId: string, rows: TableRow[]): ParamTemplate[] {
  return rows.map((row) => () => mkParam(topicId, {
    textHi: row.hi, textEn: row.en,
    answer: row.ansHi, answerEn: row.ansEn,
    solutionHi: row.solHi, solutionEn: row.solEn,
    options: [row.ansHi, ...row.wrongHi],
    optionsEn: [row.ansEn, ...row.wrongEn],
    typeKind: row.kind, minLevel: (row.level ?? 2) as 1 | 2 | 3 | 4 }));
}

const TOOL_OPTS_HI: [string, string, string] = ["परकार (compass)", "चाँदा (protractor)", "विभाजक (divider)"];
const TOOL_OPTS_EN: [string, string, string] = ["Compass", "Protractor", "Divider"];

export function geometricalToolTableTemplates(topicId: string): ParamTemplate[] {
  const tool = (hi: string, en: string, ansHi: string, ansEn: string,
    solHi: string, solEn: string): TableRow => ({
      hi, en, ansHi, ansEn, solHi, solEn,
      wrongHi: TOOL_OPTS_HI.filter((x) => x !== ansHi).slice(0, 3) as [string, string, string],
      wrongEn: TOOL_OPTS_EN.filter((x) => x !== ansEn).slice(0, 3) as [string, string, string],
      kind: "tool-name" });
  return tableTemplates(topicId, [
    tool("कोण का नाप डिग्री में जानने के लिए कौन-सा औज़ार इस्तेमाल होता है?",
      "Which tool is used to find the measure of an angle in degrees?",
      "चाँदा (protractor)", "Protractor",
      "चाँदे पर डिग्री के निशान होते हैं, उसी से कोण नापते हैं।",
      "A protractor has degree marks, and angles are measured with it."),
    tool("वृत्त खींचने के लिए कौन-सा औज़ार इस्तेमाल होता है?",
      "Which tool is used to draw a circle?",
      "परकार (compass)", "Compass",
      "परकार की एक नोक केंद्र पर रखकर दूसरी नोक घुमाने से वृत्त बनता है।",
      "Keeping one point of the compass at the centre and moving the other draws a circle."),
    tool("दो रेखाखंडों की लंबाई बिना नापे तुलना करने के लिए कौन-सा औज़ार काम आता है?",
      "Which tool is used to compare the lengths of two segments without measuring them?",
      "विभाजक (divider)", "Divider",
      "विभाजक की नोकें एक रेखाखंड के सिरों पर रखकर दूसरे पर रखी जाती हैं।",
      "The points of a divider are placed on the ends of one segment and then on the other."),
    tool("दिए गए नाप का कोण बनाने के लिए कौन-सा औज़ार चाहिए?",
      "Which tool is needed to draw an angle of a given measure?",
      "चाँदा (protractor)", "Protractor",
      "चाँदे से डिग्री पढ़कर दिए गए नाप का कोण बनाया जाता है।",
      "The degrees are read on a protractor to draw an angle of the given measure."),
    tool("किसी बिंदु से बराबर दूरी पर चाप काटने के लिए कौन-सा औज़ार इस्तेमाल होता है?",
      "Which tool is used to cut an arc at an equal distance from a point?",
      "परकार (compass)", "Compass",
      "परकार खोलकर रखी गई दूरी हर जगह बराबर रहती है, उसी से चाप कटता है।",
      "The distance set on a compass stays the same everywhere, and the arc is cut with it."),
    tool("रेखाखंड को बराबर भागों में बाँटने की जाँच के लिए कौन-सा औज़ार काम आता है?",
      "Which tool is used to check dividing a segment into equal parts?",
      "विभाजक (divider)", "Divider",
      "विभाजक से हर भाग की लंबाई मिलाकर बराबर होने की जाँच होती है।",
      "A divider is used to match the length of each part and check that they are equal."),
    { hi: "चाँदे का केंद्र-बिंदु कोण के किस भाग पर रखा जाता है?",
      en: "On which part of the angle is the centre point of a protractor placed?",
      ansHi: "कोण के शीर्ष पर", ansEn: "On the vertex of the angle",
      solHi: "चाँदे का केंद्र कोण के शीर्ष पर और आधार रेखा कोण की एक भुजा पर रखी जाती है।",
      solEn: "The centre of the protractor is placed on the vertex and its base line on one arm of the angle.",
      wrongHi: ["कोण की भुजा के बीच में", "कोण के बाहर", "कहीं भी"],
      wrongEn: ["In the middle of an arm", "Outside the angle", "Anywhere"],
      kind: "protractor" },
    { hi: "परकार से वृत्त खींचते समय कौन-सी नोक केंद्र पर स्थिर रहती है?",
      en: "While drawing a circle with a compass, which point stays fixed at the centre?",
      ansHi: "सुई वाली नोक", ansEn: "The needle point",
      solHi: "सुई वाली नोक केंद्र पर रहती है और पेंसिल वाली नोक घूमकर वृत्त बनाती है।",
      solEn: "The needle point stays at the centre and the pencil point moves round to draw the circle.",
      wrongHi: ["पेंसिल वाली नोक", "दोनों नोकें", "कोई नोक नहीं"],
      wrongEn: ["The pencil point", "Both points", "No point"],
      kind: "compass" },
    { hi: "स्केल से रेखाखंड नापते समय एक सिरा किस निशान पर रखना सबसे ठीक रहता है?",
      en: "While measuring a segment with a scale, at which mark is it best to keep one end?",
      ansHi: "0 के निशान पर", ansEn: "At the 0 mark",
      solHi: "एक सिरा 0 पर रखने से दूसरे सिरे का निशान ही लंबाई बता देता है।",
      solEn: "Keeping one end at 0 makes the mark at the other end show the length directly.",
      wrongHi: ["1 सेमी के निशान पर", "स्केल के बीच में", "आखिरी निशान पर"],
      wrongEn: ["At the 1 cm mark", "In the middle of the scale", "At the last mark"],
      kind: "scale-measure" },
    { hi: "गुनिया में कितने समकोण होते हैं?",
      en: "How many right angles does a set-square have?",
      ansHi: "1", ansEn: "1",
      solHi: "गुनिया त्रिभुज आकार की होती है और उसका एक कोण 90° का होता है।",
      solEn: "A set-square is triangular and one of its angles is 90°.",
      wrongHi: ["2", "3", "0"], wrongEn: ["2", "3", "0"],
      kind: "set-square", level: 1 },
    { hi: "विभाजक की दोनों नोकें कैसी होती हैं?",
      en: "How are the two points of a divider?",
      ansHi: "दोनों सुई जैसी नुकीली", ansEn: "Both sharp like needles",
      solHi: "विभाजक की दोनों नोकें सुई जैसी होती हैं, इसलिए तुलना ठीक होती है।",
      solEn: "Both points of a divider are sharp like needles, so the comparison is exact.",
      wrongHi: ["एक सुई, एक पेंसिल", "दोनों पेंसिल जैसी", "दोनों गोल"],
      wrongEn: ["One needle, one pencil", "Both like pencils", "Both round"],
      kind: "divider" },
    { hi: "परकार की दोनों नोकों के बीच की दूरी वृत्त की क्या कहलाती है?",
      en: "What is the distance between the two points of a compass called for the circle?",
      ansHi: "त्रिज्या", ansEn: "Radius",
      solHi: "केंद्र से वृत्त तक की दूरी त्रिज्या होती है, वही परकार में खोली जाती है।",
      solEn: "The distance from the centre to the circle is the radius, and that is what is opened on the compass.",
      wrongHi: ["व्यास", "जीवा", "परिधि"],
      wrongEn: ["Diameter", "Chord", "Circumference"],
      kind: "compass" },
  ]);
}

export function congruenceTableTemplates(topicId: string): ParamTemplate[] {
  const crit = (hi: string, en: string, ans: string, solHi: string, solEn: string): TableRow => {
    const all = ["SSS", "SAS", "ASA", "RHS"];
    const wrong = all.filter((x) => x !== ans) as [string, string, string];
    return { hi, en, ansHi: ans, ansEn: ans, solHi, solEn,
      wrongHi: wrong, wrongEn: wrong, kind: "congruence-criteria", level: 3 };
  };
  return tableTemplates(topicId, [
    crit("दो त्रिभुजों की तीनों भुजाएँ क्रम से बराबर हैं। कौन-सा नियम लगेगा?",
      "The three sides of two triangles are respectively equal. Which rule applies?",
      "SSS", "तीनों भुजाएँ बराबर हों तो SSS नियम लगता है।",
      "When all three sides are equal, the SSS rule applies."),
    crit("दो त्रिभुजों की दो भुजाएँ और उनके बीच का कोण बराबर हैं। कौन-सा नियम लगेगा?",
      "Two sides and the angle between them are equal in two triangles. Which rule applies?",
      "SAS", "दो भुजाएँ और बीच का कोण बराबर हों तो SAS नियम लगता है।",
      "When two sides and the included angle are equal, the SAS rule applies."),
    crit("दो त्रिभुजों के दो कोण और उनके बीच की भुजा बराबर हैं। कौन-सा नियम लगेगा?",
      "Two angles and the side between them are equal in two triangles. Which rule applies?",
      "ASA", "दो कोण और बीच की भुजा बराबर हों तो ASA नियम लगता है।",
      "When two angles and the included side are equal, the ASA rule applies."),
    crit("दो समकोण त्रिभुजों के कर्ण और एक भुजा बराबर हैं। कौन-सा नियम लगेगा?",
      "The hypotenuse and one side of two right triangles are equal. Which rule applies?",
      "RHS", "समकोण त्रिभुज में कर्ण और एक भुजा बराबर हों तो RHS नियम लगता है।",
      "In right triangles, when the hypotenuse and one side are equal, the RHS rule applies."),
    crit("त्रिभुज ABC और PQR में AB = PQ, BC = QR और CA = RP है। कौन-सा नियम लगेगा?",
      "In triangles ABC and PQR, AB = PQ, BC = QR and CA = RP. Which rule applies?",
      "SSS", "तीनों भुजाएँ क्रम से बराबर हैं, इसलिए SSS नियम लगेगा।",
      "All three sides are respectively equal, so the SSS rule applies."),
    crit("त्रिभुज ABC और PQR में AB = PQ, कोण B = कोण Q और BC = QR है। कौन-सा नियम लगेगा?",
      "In triangles ABC and PQR, AB = PQ, angle B = angle Q and BC = QR. Which rule applies?",
      "SAS", "दो भुजाएँ और बीच का कोण B बराबर है, इसलिए SAS नियम लगेगा।",
      "Two sides and the included angle B are equal, so the SAS rule applies."),
    crit("त्रिभुज ABC और PQR में कोण A = कोण P, AB = PQ और कोण B = कोण Q है। कौन-सा नियम लगेगा?",
      "In triangles ABC and PQR, angle A = angle P, AB = PQ and angle B = angle Q. Which rule applies?",
      "ASA", "दो कोण और बीच की भुजा AB बराबर है, इसलिए ASA नियम लगेगा।",
      "Two angles and the included side AB are equal, so the ASA rule applies."),
    { hi: "त्रिभुज ABC ≅ त्रिभुज DEF है। कोण C के बराबर कौन-सा कोण होगा?",
      en: "Triangle ABC ≅ triangle DEF. Which angle will be equal to angle C?",
      ansHi: "कोण F", ansEn: "Angle F",
      solHi: "क्रम से C↔F है, इसलिए कोण C = कोण F होगा।",
      solEn: "In order C↔F, so angle C = angle F.",
      wrongHi: ["कोण D", "कोण E", "कोण A"],
      wrongEn: ["Angle D", "Angle E", "Angle A"],
      kind: "correspondence" },
    { hi: "त्रिभुज ABC ≅ त्रिभुज DEF है। भुजा BC के बराबर कौन-सी भुजा होगी?",
      en: "Triangle ABC ≅ triangle DEF. Which side will be equal to side BC?",
      ansHi: "EF", ansEn: "EF",
      solHi: "क्रम से B↔E और C↔F है, इसलिए BC = EF होगा।",
      solEn: "In order B↔E and C↔F, so BC = EF.",
      wrongHi: ["DE", "FD", "AB"], wrongEn: ["DE", "FD", "AB"],
      kind: "correspondence" },
    { hi: "सर्वांगसम त्रिभुजों के बारे में कौन-सी बात हमेशा सही है?",
      en: "Which statement about congruent triangles is always true?",
      ansHi: "संगत भुजाएँ और संगत कोण बराबर होते हैं",
      ansEn: "Corresponding sides and corresponding angles are equal",
      solHi: "सर्वांगसम त्रिभुजों के संगत भाग बराबर होते हैं — यही CPCT है।",
      solEn: "Corresponding parts of congruent triangles are equal — this is CPCT.",
      wrongHi: ["सभी भुजाएँ आपस में बराबर होती हैं",
        "कोणों का योग 90° होता है", "एक त्रिभुज दूसरे से बड़ा होता है"],
      wrongEn: ["All sides are equal to each other",
        "The angles add up to 90°", "One triangle is bigger than the other"],
      kind: "cpct" },
    { hi: "समबाहु त्रिभुज के तीनों कोण कितने-कितने डिग्री के होते हैं?",
      en: "How many degrees is each angle of an equilateral triangle?",
      ansHi: "60°", ansEn: "60°",
      solHi: "तीनों कोण बराबर होते हैं: 180 ÷ 3 = 60°।",
      solEn: "All three angles are equal: 180 ÷ 3 = 60°.",
      wrongHi: ["90°", "45°", "30°"], wrongEn: ["90°", "45°", "30°"],
      kind: "isosceles", level: 1 },
    { hi: "दो त्रिभुजों के सिर्फ तीनों कोण क्रम से बराबर हों तो क्या वे सर्वांगसम होंगे?",
      en: "If only the three angles of two triangles are respectively equal, will they be congruent?",
      ansHi: "नहीं, नाप अलग हो सकता है",
      ansEn: "No, the size can be different",
      solHi: "कोण बराबर होने से आकार एक जैसा होता है, पर नाप छोटा-बड़ा हो सकता है; सर्वांगसम के लिए भुजा भी बराबर चाहिए।",
      solEn: "Equal angles give the same shape, but the size can be smaller or bigger; for congruence a side must also be equal.",
      wrongHi: ["हाँ, हमेशा सर्वांगसम होंगे", "हाँ, अगर समकोण हों",
        "कह नहीं सकते"],
      wrongEn: ["Yes, they will always be congruent",
        "Yes, if they are right-angled", "Cannot say"],
      kind: "congruence-criteria", level: 4 },
  ]);
}

export function quadrilateralTableTemplates(topicId: string): ParamTemplate[] {
  return tableTemplates(topicId, [
    { hi: "जिस चतुर्भुज की सामने वाली भुजाएँ समांतर हों, उसे क्या कहते हैं?",
      en: "What is a quadrilateral whose opposite sides are parallel called?",
      ansHi: "समांतर चतुर्भुज", ansEn: "Parallelogram",
      solHi: "सामने वाली दोनों जोड़ी भुजाएँ समांतर हों तो वह समांतर चतुर्भुज होता है।",
      solEn: "When both pairs of opposite sides are parallel, it is a parallelogram.",
      wrongHi: ["समलंब चतुर्भुज", "पतंग", "वर्ग"],
      wrongEn: ["Trapezium", "Kite", "Square"], kind: "parallelogram" },
    { hi: "जिस चतुर्भुज की सिर्फ एक जोड़ी भुजाएँ समांतर हों, उसे क्या कहते हैं?",
      en: "What is a quadrilateral with only one pair of parallel sides called?",
      ansHi: "समलंब चतुर्भुज", ansEn: "Trapezium",
      solHi: "सिर्फ एक जोड़ी समांतर भुजाएँ हों तो वह समलंब चतुर्भुज होता है।",
      solEn: "With only one pair of parallel sides, it is a trapezium.",
      wrongHi: ["समांतर चतुर्भुज", "आयत", "समचतुर्भुज"],
      wrongEn: ["Parallelogram", "Rectangle", "Rhombus"], kind: "trapezium" },
    { hi: "चारों भुजाएँ बराबर और चारों कोण समकोण वाला चतुर्भुज कौन-सा है?",
      en: "Which quadrilateral has all four sides equal and all four angles right angles?",
      ansHi: "वर्ग", ansEn: "Square",
      solHi: "वर्ग की चारों भुजाएँ बराबर और चारों कोण 90° के होते हैं।",
      solEn: "A square has all four sides equal and all four angles of 90°.",
      wrongHi: ["आयत", "समचतुर्भुज", "समलंब चतुर्भुज"],
      wrongEn: ["Rectangle", "Rhombus", "Trapezium"], kind: "square-rectangle" },
    { hi: "चारों कोण समकोण पर भुजाएँ बराबर न हों, ऐसा चतुर्भुज कौन-सा है?",
      en: "Which quadrilateral has all four angles as right angles but sides not all equal?",
      ansHi: "आयत", ansEn: "Rectangle",
      solHi: "आयत के चारों कोण 90° के होते हैं, सामने वाली भुजाएँ बराबर होती हैं।",
      solEn: "A rectangle has all four angles of 90°, and opposite sides are equal.",
      wrongHi: ["वर्ग", "पतंग", "समलंब चतुर्भुज"],
      wrongEn: ["Square", "Kite", "Trapezium"], kind: "square-rectangle" },
    { hi: "चारों भुजाएँ बराबर पर कोण समकोण न हों, ऐसा चतुर्भुज कौन-सा है?",
      en: "Which quadrilateral has all four sides equal but angles not right angles?",
      ansHi: "समचतुर्भुज", ansEn: "Rhombus",
      solHi: "समचतुर्भुज की चारों भुजाएँ बराबर होती हैं, कोण समकोण होना ज़रूरी नहीं।",
      solEn: "A rhombus has all four sides equal; its angles need not be right angles.",
      wrongHi: ["वर्ग", "आयत", "पतंग"],
      wrongEn: ["Square", "Rectangle", "Kite"], kind: "rhombus" },
    { hi: "समांतर चतुर्भुज के विकर्ण एक-दूसरे को कैसे बाँटते हैं?",
      en: "How do the diagonals of a parallelogram divide each other?",
      ansHi: "आधा-आधा (बराबर भागों में)",
      ansEn: "Into two equal parts (they bisect each other)",
      solHi: "समांतर चतुर्भुज के विकर्ण एक-दूसरे को आधा-आधा बाँटते हैं।",
      solEn: "The diagonals of a parallelogram bisect each other.",
      wrongHi: ["समकोण पर", "1:2 के अनुपात में", "बाँटते ही नहीं"],
      wrongEn: ["At right angles", "In the ratio 1:2", "They do not divide each other"],
      kind: "parallelogram" },
    { hi: "आयत के विकर्णों के बारे में कौन-सी बात सही है?",
      en: "Which statement about the diagonals of a rectangle is correct?",
      ansHi: "बराबर होते हैं और आधा-आधा बाँटते हैं",
      ansEn: "They are equal and bisect each other",
      solHi: "आयत के विकर्ण बराबर होते हैं और एक-दूसरे को आधा-आधा बाँटते हैं।",
      solEn: "The diagonals of a rectangle are equal and bisect each other.",
      wrongHi: ["समकोण पर काटते हैं", "अलग-अलग लंबे होते हैं",
        "एक-दूसरे को काटते नहीं"],
      wrongEn: ["They cross at right angles", "They have different lengths",
        "They do not cross each other"], kind: "rectangle" },
    { hi: "चतुर्भुज के चारों अंतःकोणों का योग कितना होता है?",
      en: "What is the sum of the four interior angles of a quadrilateral?",
      ansHi: "360°", ansEn: "360°",
      solHi: "चतुर्भुज दो त्रिभुजों से बनता है: 180° + 180° = 360°।",
      solEn: "A quadrilateral is made of two triangles: 180° + 180° = 360°.",
      wrongHi: ["180°", "270°", "540°"], wrongEn: ["180°", "270°", "540°"],
      kind: "quadrilateral-angles", level: 1 },
    { hi: "समांतर चतुर्भुज में पास-पास के कोणों का योग कितना होता है?",
      en: "What is the sum of adjacent angles in a parallelogram?",
      ansHi: "180°", ansEn: "180°",
      solHi: "पास-पास के कोण एक ही ओर के अंतःकोण होते हैं, योग 180° होता है।",
      solEn: "Adjacent angles are co-interior angles, and they add up to 180°.",
      wrongHi: ["90°", "360°", "270°"], wrongEn: ["90°", "360°", "270°"],
      kind: "parallelogram" },
    { hi: "वर्ग के हर कोण का नाप कितना होता है?",
      en: "What is the measure of each angle of a square?",
      ansHi: "90°", ansEn: "90°",
      solHi: "वर्ग के चारों कोण समकोण होते हैं: हर कोण 90°।",
      solEn: "All four angles of a square are right angles: each is 90°.",
      wrongHi: ["60°", "45°", "120°"], wrongEn: ["60°", "45°", "120°"],
      kind: "square-rectangle", level: 1 },
  ]);
}

export function circleChordTableTemplates(topicId: string): ParamTemplate[] {
  return tableTemplates(topicId, [
    { hi: "वृत्त के केंद्र से गुजरने वाली सबसे लंबी जीवा क्या कहलाती है?",
      en: "What is the longest chord passing through the centre of a circle called?",
      ansHi: "व्यास", ansEn: "Diameter",
      solHi: "केंद्र से गुजरने वाली जीवा व्यास होती है और वही सबसे लंबी जीवा है।",
      solEn: "The chord through the centre is the diameter, and it is the longest chord.",
      wrongHi: ["त्रिज्या", "चाप", "खंड"],
      wrongEn: ["Radius", "Arc", "Segment"], kind: "chord", level: 1 },
    { hi: "जीवा और उसके चाप से घिरा वृत्त का भाग क्या कहलाता है?",
      en: "What is the part of a circle bounded by a chord and its arc called?",
      ansHi: "खंड (segment)", ansEn: "Segment",
      solHi: "जीवा और चाप से घिरा भाग वृत्त का खंड कहलाता है।",
      solEn: "The part bounded by a chord and its arc is called a segment of the circle.",
      wrongHi: ["त्रिज्यखंड (sector)", "अर्धवृत्त", "जीवा"],
      wrongEn: ["Sector", "Semicircle", "Chord"], kind: "circle-angle" },
    { hi: "बराबर जीवाएँ केंद्र से कितनी दूरी पर होती हैं?",
      en: "At what distance from the centre are equal chords?",
      ansHi: "बराबर दूरी पर", ansEn: "At equal distances",
      solHi: "बराबर जीवाएँ केंद्र से बराबर दूरी पर होती हैं।",
      solEn: "Equal chords are at equal distances from the centre.",
      wrongHi: ["एक पास, एक दूर", "केंद्र पर ही", "कह नहीं सकते"],
      wrongEn: ["One near, one far", "At the centre itself", "Cannot say"],
      kind: "chord" },
    { hi: "केंद्र से बराबर दूरी वाली जीवाएँ आपस में कैसी होती हैं?",
      en: "How are chords at equal distances from the centre related?",
      ansHi: "बराबर लंबाई की", ansEn: "Equal in length",
      solHi: "केंद्र से बराबर दूरी वाली जीवाएँ बराबर लंबाई की होती हैं।",
      solEn: "Chords at equal distances from the centre are equal in length.",
      wrongHi: ["एक दोगुनी लंबी", "एक आधी लंबी", "कह नहीं सकते"],
      wrongEn: ["One is double the other", "One is half the other", "Cannot say"],
      kind: "chord" },
    { hi: "अर्धवृत्त में बना कोण कितने डिग्री का होता है?",
      en: "How many degrees is the angle in a semicircle?",
      ansHi: "90°", ansEn: "90°",
      solHi: "अर्धवृत्त में बना कोण हमेशा समकोण (90°) होता है।",
      solEn: "The angle in a semicircle is always a right angle (90°).",
      wrongHi: ["45°", "180°", "60°"], wrongEn: ["45°", "180°", "60°"],
      kind: "circle-angle", level: 1 },
    { hi: "केंद्र पर बना कोण परिधि पर बने उसी चाप के कोण से कैसा होता है?",
      en: "How is the angle at the centre related to the angle on the circumference on the same arc?",
      ansHi: "दोगुना होता है", ansEn: "It is double",
      solHi: "केंद्र पर बना कोण परिधि वाले कोण का दोगुना होता है।",
      solEn: "The angle at the centre is double the angle on the circumference.",
      wrongHi: ["बराबर होता है", "आधा होता है", "तीन गुना होता है"],
      wrongEn: ["It is equal", "It is half", "It is three times"],
      kind: "circle-angle" },
    { hi: "चक्रीय चतुर्भुज के सामने वाले कोणों का योग कितना होता है?",
      en: "What is the sum of opposite angles of a cyclic quadrilateral?",
      ansHi: "180°", ansEn: "180°",
      solHi: "चक्रीय चतुर्भुज के सामने वाले कोणों का योग 180° होता है।",
      solEn: "Opposite angles of a cyclic quadrilateral add up to 180°.",
      wrongHi: ["90°", "360°", "270°"], wrongEn: ["90°", "360°", "270°"],
      kind: "cyclic" },
    { hi: "चक्रीय चतुर्भुज का बाहरी कोण किसके बराबर होता है?",
      en: "To what is the exterior angle of a cyclic quadrilateral equal?",
      ansHi: "सामने वाले अंदर के कोण के",
      ansEn: "To the interior opposite angle",
      solHi: "बाहरी कोण अपने सामने वाले अंदर के कोण के बराबर होता है।",
      solEn: "The exterior angle is equal to the interior opposite angle.",
      wrongHi: ["पास वाले कोण के", "90° के", "सामने वाले कोण के दोगुने के"],
      wrongEn: ["To the adjacent angle", "To 90°",
        "To double the opposite angle"], kind: "cyclic", level: 3 },
    { hi: "एक ही चाप पर परिधि के अलग-अलग बिंदुओं पर बने कोण कैसे होते हैं?",
      en: "How are angles made at different points on the circumference on the same arc?",
      ansHi: "बराबर होते हैं", ansEn: "They are equal",
      solHi: "एक ही खंड में बने कोण बराबर होते हैं।",
      solEn: "Angles in the same segment are equal.",
      wrongHi: ["योग 180° होता है", "एक दोगुना होता है", "योग 90° होता है"],
      wrongEn: ["They add up to 180°", "One is double the other",
        "They add up to 90°"], kind: "circle-angle" },
    { hi: "वृत्त की त्रिज्या व्यास की कितनी होती है?",
      en: "How is the radius of a circle related to its diameter?",
      ansHi: "आधी होती है", ansEn: "It is half",
      solHi: "व्यास = 2 × त्रिज्या, इसलिए त्रिज्या व्यास की आधी होती है।",
      solEn: "Diameter = 2 × radius, so the radius is half the diameter.",
      wrongHi: ["बराबर होती है", "दोगुनी होती है", "चौथाई होती है"],
      wrongEn: ["It is equal", "It is double", "It is one-fourth"],
      kind: "chord", level: 1 },
  ]);
}

// Aur numeric type (pattern gehra karne ke liye, sab dayre ke andar).
export function geometricalToolNumericTemplates(topicId: string): ParamTemplate[] {
  return [
    (r) => { const cm = ri(r, 3, 9), mm = ri(r, 1, 9);
      const o = numOpts(cm * 10 + mm, "मिमी", "mm");
      return mkParam(topicId, {
        textHi: `स्केल से नापने पर एक रेखाखंड ${cm} सेमी ${mm} मिमी लंबा मिला। कुल लंबाई मिमी में कितनी है?`,
        textEn: `On measuring with a scale, a segment is found to be ${cm} cm ${mm} mm long. What is the total length in mm?`,
        answer: `${cm * 10 + mm} मिमी`, answerEn: `${cm * 10 + mm} mm`,
        solutionHi: `${cm} सेमी = ${cm * 10} मिमी, कुल = ${cm * 10} + ${mm} = ${cm * 10 + mm} मिमी।`,
        solutionEn: `${cm} cm = ${cm * 10} mm, total = ${cm * 10} + ${mm} = ${cm * 10 + mm} mm.`,
        ...o, typeKind: "scale-measure", minLevel: 3 }); },
    (r) => { const a = pick(r, [50, 60, 70, 80, 100, 110, 120, 130]);
      const o = numOpts(a / 2, "°", "°");
      return mkParam(topicId, {
        textHi: `${a}° के कोण को परकार से आधा-आधा बाँटा गया। हर भाग कितने डिग्री का होगा?`,
        textEn: `An angle of ${a}° is bisected with a compass. How many degrees will each part be?`,
        answer: `${a / 2}°`, answerEn: `${a / 2}°`,
        solutionHi: `आधा करने पर हर भाग = ${a} ÷ 2 = ${a / 2}°।`,
        solutionEn: `On bisecting, each part = ${a} ÷ 2 = ${a / 2}°.`,
        ...o, figure: { kind: "angle", values: [a], labels: [`${a}°`, "O"] },
        typeKind: "compass", minLevel: 3 }); },
    (r) => { const seg = pick(r, [6, 8, 10, 12, 14, 16]);
      const o = numOpts(seg / 2, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `${seg} सेमी के रेखाखंड का लंब समद्विभाजक खींचा गया। मध्य-बिंदु से एक सिरे तक की दूरी कितनी है?`,
        textEn: `The perpendicular bisector of a ${seg} cm segment is drawn. What is the distance from the midpoint to one end?`,
        answer: `${seg / 2} सेमी`, answerEn: `${seg / 2} cm`,
        solutionHi: `मध्य-बिंदु रेखाखंड को आधा करता है: ${seg} ÷ 2 = ${seg / 2} सेमी।`,
        solutionEn: `The midpoint halves the segment: ${seg} ÷ 2 = ${seg / 2} cm.`,
        ...o, typeKind: "compass", minLevel: 3 }); },
    (r) => { const rad = ri(r, 4, 12); const o = numOpts(rad, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `परकार से खींचे गए वृत्त का व्यास ${2 * rad} सेमी है। खींचते समय परकार कितना खोला गया था?`,
        textEn: `A circle drawn with a compass has diameter ${2 * rad} cm. How much was the compass opened while drawing it?`,
        answer: `${rad} सेमी`, answerEn: `${rad} cm`,
        solutionHi: `परकार त्रिज्या जितना खुलता है: ${2 * rad} ÷ 2 = ${rad} सेमी।`,
        solutionEn: `The compass is opened to the radius: ${2 * rad} ÷ 2 = ${rad} cm.`,
        ...o, figure: { kind: "compass", labels: [`${rad} सेमी`] },
        typeKind: "compass", minLevel: 2 }); },
    (r) => { const a = pick(r, [30, 45, 60]), b = pick(r, [30, 45, 60]);
      const o = numOpts(a + b, "°", "°");
      return mkParam(topicId, {
        textHi: `दो गुनियों के ${a}° और ${b}° वाले कोण साथ रखने पर कुल कितने डिग्री का कोण बनेगा?`,
        textEn: `If the ${a}° and ${b}° angles of two set-squares are placed together, how many degrees will the total angle be?`,
        answer: `${a + b}°`, answerEn: `${a + b}°`,
        solutionHi: `कुल कोण = ${a} + ${b} = ${a + b}°।`,
        solutionEn: `Total angle = ${a} + ${b} = ${a + b}°.`,
        ...o, figure: { kind: "set-square", labels: [`${a}°`, `${b}°`, ""] },
        typeKind: "set-square", minLevel: 2 }); },
    (r) => { const ab = ri(r, 4, 10), bc = ri(r, 2, 8);
      const o = numOpts(ab + bc, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `स्केल से नापा गया AB = ${ab} सेमी और BC = ${bc} सेमी है, बिंदु B, A और C के बीच में है। AC की लंबाई कितनी है?`,
        textEn: `Measured with a scale, AB = ${ab} cm and BC = ${bc} cm, and point B is between A and C. What is the length of AC?`,
        answer: `${ab + bc} सेमी`, answerEn: `${ab + bc} cm`,
        solutionHi: `AC = AB + BC = ${ab} + ${bc} = ${ab + bc} सेमी।`,
        solutionEn: `AC = AB + BC = ${ab} + ${bc} = ${ab + bc} cm.`,
        ...o, typeKind: "scale-measure", minLevel: 2 }); },
    (r) => { const a = pick(r, [25, 35, 45, 55, 65, 75, 85]);
      return mkParam(topicId, {
        textHi: `चाँदे से नापा गया कोण ${a}° है। यह कोण समकोण से छोटा है या बड़ा?`,
        textEn: `An angle measured with a protractor is ${a}°. Is this angle smaller or bigger than a right angle?`,
        answer: "समकोण से छोटा", answerEn: "Smaller than a right angle",
        solutionHi: `${a}° , 90° से कम है, इसलिए यह न्यून कोण है — समकोण से छोटा।`,
        solutionEn: `${a}° is less than 90°, so it is an acute angle — smaller than a right angle.`,
        options: ["समकोण से छोटा", "समकोण से बड़ा", "समकोण के बराबर", "ऋजु कोण"],
        optionsEn: ["Smaller than a right angle", "Bigger than a right angle",
          "Equal to a right angle", "A straight angle"],
        figure: { kind: "protractor", values: [a], labels: [`${a}°`, "O"] },
        typeKind: "protractor", minLevel: 1 }); },
    (r) => { const a = pick(r, [95, 105, 115, 125, 135, 145, 155]);
      return mkParam(topicId, {
        textHi: `चाँदे से नापा गया कोण ${a}° है। इस कोण को क्या कहते हैं?`,
        textEn: `An angle measured with a protractor is ${a}°. What is this angle called?`,
        answer: "अधिक कोण", answerEn: "Obtuse angle",
        solutionHi: `${a}° , 90° से बड़ा और 180° से छोटा है, इसलिए यह अधिक कोण है।`,
        solutionEn: `${a}° is bigger than 90° and smaller than 180°, so it is an obtuse angle.`,
        options: ["अधिक कोण", "न्यून कोण", "समकोण", "ऋजु कोण"],
        optionsEn: ["Obtuse angle", "Acute angle", "Right angle", "Straight angle"],
        figure: { kind: "protractor", values: [a], labels: [`${a}°`, "O"] },
        typeKind: "protractor", minLevel: 1 }); },
  ];
}

export function circleChordNumericTemplates(topicId: string): ParamTemplate[] {
  const pyth: [number, number, number][] = [[3, 4, 5], [6, 8, 10],
    [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25]];
  return [
    (r) => { const [d, half, rad] = pick(r, pyth);
      const o = numOpts(2 * half, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `वृत्त की त्रिज्या ${rad} सेमी है और एक जीवा केंद्र से ${d} सेमी दूर है। जीवा की लंबाई कितनी है?`,
        textEn: `The radius of a circle is ${rad} cm and a chord is ${d} cm away from the centre. What is the length of the chord?`,
        answer: `${2 * half} सेमी`, answerEn: `${2 * half} cm`,
        solutionHi: `आधी जीवा = √(${rad}² − ${d}²) = ${half} सेमी, पूरी जीवा = ${2 * half} सेमी।`,
        solutionEn: `Half the chord = √(${rad}² − ${d}²) = ${half} cm, whole chord = ${2 * half} cm.`,
        ...o, typeKind: "chord", minLevel: 4 }); },
    (r) => { const [d, half, rad] = pick(r, pyth);
      const o = numOpts(d, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `वृत्त की त्रिज्या ${rad} सेमी है और जीवा की लंबाई ${2 * half} सेमी है। जीवा की केंद्र से दूरी कितनी होगी?`,
        textEn: `The radius of a circle is ${rad} cm and the length of a chord is ${2 * half} cm. What will be the distance of the chord from the centre?`,
        answer: `${d} सेमी`, answerEn: `${d} cm`,
        solutionHi: `आधी जीवा ${half} सेमी है। दूरी = √(${rad}² − ${half}²) = ${d} सेमी।`,
        solutionEn: `Half the chord is ${half} cm. Distance = √(${rad}² − ${half}²) = ${d} cm.`,
        ...o, typeKind: "chord", minLevel: 4 }); },
    (r) => { const a = pick(r, [30, 40, 50, 60, 70, 80]);
      const o = numOpts(2 * a, "°", "°");
      return mkParam(topicId, {
        textHi: `जीवा AB परिधि पर ${a}° का कोण बनाती है। वही जीवा केंद्र पर कितने डिग्री का कोण बनाएगी?`,
        textEn: `Chord AB makes an angle of ${a}° on the circumference. How many degrees will the same chord make at the centre?`,
        answer: `${2 * a}°`, answerEn: `${2 * a}°`,
        solutionHi: `केंद्र वाला कोण परिधि वाले का दोगुना होता है: 2 × ${a} = ${2 * a}°।`,
        solutionEn: `The angle at the centre is double the angle on the circumference: 2 × ${a} = ${2 * a}°.`,
        ...o, typeKind: "circle-angle", minLevel: 3 }); },
    (r) => { const a = pick(r, [60, 80, 100, 120, 140, 160]);
      const o = numOpts(a / 2, "°", "°");
      return mkParam(topicId, {
        textHi: `जीवा AB केंद्र पर ${a}° का कोण बनाती है। वही जीवा परिधि पर कितने डिग्री का कोण बनाएगी?`,
        textEn: `Chord AB makes an angle of ${a}° at the centre. How many degrees will the same chord make on the circumference?`,
        answer: `${a / 2}°`, answerEn: `${a / 2}°`,
        solutionHi: `परिधि वाला कोण केंद्र वाले का आधा होता है: ${a} ÷ 2 = ${a / 2}°।`,
        solutionEn: `The angle on the circumference is half the angle at the centre: ${a} ÷ 2 = ${a / 2}°.`,
        ...o, typeKind: "circle-angle", minLevel: 3 }); },
    (r) => { const a = pick(r, [50, 60, 70, 80, 90, 100, 110, 120]);
      const o = numOpts(180 - a, "°", "°");
      return mkParam(topicId, {
        textHi: `चक्रीय चतुर्भुज के एक कोण के सामने वाला कोण ${a}° है। पहला कोण कितने डिग्री का है?`,
        textEn: `The angle opposite one angle of a cyclic quadrilateral is ${a}°. How many degrees is the first angle?`,
        answer: `${180 - a}°`, answerEn: `${180 - a}°`,
        solutionHi: `सामने वाले कोणों का योग 180° होता है: 180 − ${a} = ${180 - a}°।`,
        solutionEn: `Opposite angles add up to 180°: 180 − ${a} = ${180 - a}°.`,
        ...o, typeKind: "cyclic", minLevel: 2 }); },
    (r) => { const a = pick(r, [20, 25, 30, 35, 40, 45, 50]);
      const o = numOpts(a, "°", "°");
      return mkParam(topicId, {
        textHi: `एक ही खंड में बने दो कोणों में से एक ${a}° है। दूसरा कोण कितने डिग्री का होगा?`,
        textEn: `One of two angles in the same segment is ${a}°. How many degrees will the other angle be?`,
        answer: `${a}°`, answerEn: `${a}°`,
        solutionHi: `एक ही खंड के कोण बराबर होते हैं: ${a}°।`,
        solutionEn: `Angles in the same segment are equal: ${a}°.`,
        ...o, typeKind: "circle-angle", minLevel: 2 }); },
    (r) => { const rad = ri(r, 5, 20); const o = numOpts(2 * rad, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `त्रिज्या ${rad} सेमी है। व्यास कितना है?`,
        textEn: `Radius ${rad} cm. Diameter?`,
        answer: `${2 * rad} सेमी`, answerEn: `${2 * rad} cm`,
        solutionHi: `व्यास = 2 × त्रिज्या = 2 × ${rad} = ${2 * rad} सेमी।`,
        solutionEn: `Diameter = 2 × radius = 2 × ${rad} = ${2 * rad} cm.`,
        ...o, typeKind: "chord", minLevel: 1 }); },
    (r) => { const half = ri(r, 4, 14); const o = numOpts(2 * half, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `केंद्र से जीवा पर डाला गया लंब जीवा को ${half} सेमी और ${half} सेमी के भागों में बाँटता है। पूरी जीवा कितनी लंबी है?`,
        textEn: `The perpendicular from the centre to a chord divides the chord into parts of ${half} cm and ${half} cm. How long is the whole chord?`,
        answer: `${2 * half} सेमी`, answerEn: `${2 * half} cm`,
        solutionHi: `पूरी जीवा = ${half} + ${half} = ${2 * half} सेमी।`,
        solutionEn: `Whole chord = ${half} + ${half} = ${2 * half} cm.`,
        ...o, typeKind: "chord", minLevel: 1 }); },
  ];
}

export function basicGeometryNumericTemplates(topicId: string): ParamTemplate[] {
  return [
    (r) => { const n = ri(r, 4, 8); const o = numOpts(n, "", "");
      return mkParam(topicId, {
        textHi: `किसी बहुभुज के ${n} शीर्ष हैं। उसकी भुजाएँ कितनी होंगी?`,
        textEn: `A polygon has ${n} vertices. How many sides will it have?`,
        answer: String(n), answerEn: String(n),
        solutionHi: `बहुभुज में शीर्ष और भुजाएँ बराबर संख्या में होते हैं: ${n}।`,
        solutionEn: `A polygon has as many sides as vertices: ${n}.`,
        options: o.options.map((x) => x.trim()),
        optionsEn: o.optionsEn.map((x) => x.trim()),
        typeKind: "polygon-name", minLevel: 1 }); },
    (r) => { const ab = ri(r, 5, 14), bc = ri(r, 2, ab - 1);
      const o = numOpts(ab - bc, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `रेखाखंड AC = ${ab} सेमी है और बिंदु B उस पर इस प्रकार है कि BC = ${bc} सेमी है। AB की लंबाई कितनी है?`,
        textEn: `Segment AC = ${ab} cm and point B is on it such that BC = ${bc} cm. What is the length of AB?`,
        answer: `${ab - bc} सेमी`, answerEn: `${ab - bc} cm`,
        solutionHi: `AB = AC − BC = ${ab} − ${bc} = ${ab - bc} सेमी।`,
        solutionEn: `AB = AC − BC = ${ab} − ${bc} = ${ab - bc} cm.`,
        ...o, typeKind: "join-segments", minLevel: 2 }); },
    (r) => { const half = ri(r, 3, 11); const o = numOpts(2 * half, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `बिंदु M रेखाखंड AB का मध्य-बिंदु है और AM = ${half} सेमी है। AB की पूरी लंबाई कितनी है?`,
        textEn: `Point M is the midpoint of segment AB and AM = ${half} cm. What is the whole length of AB?`,
        answer: `${2 * half} सेमी`, answerEn: `${2 * half} cm`,
        solutionHi: `AB = 2 × AM = 2 × ${half} = ${2 * half} सेमी।`,
        solutionEn: `AB = 2 × AM = 2 × ${half} = ${2 * half} cm.`,
        ...o, typeKind: "midpoint", minLevel: 2 }); },
    (r) => { const n = ri(r, 3, 7); const ans = n * (n - 1) / 2;
      const o = numOpts(ans, "", "");
      return mkParam(topicId, {
        textHi: `${n} बिंदुओं में से हर दो बिंदुओं को जोड़ने पर कुल कितने रेखाखंड बनेंगे?`,
        textEn: `How many segments will be formed in all by joining every two of ${n} points?`,
        answer: String(ans), answerEn: String(ans),
        solutionHi: `हर बिंदु बाकी ${n - 1} बिंदुओं से जुड़ता है, कुल = ${n} × ${n - 1} ÷ 2 = ${ans}।`,
        solutionEn: `Each point joins to the other ${n - 1} points, total = ${n} × ${n - 1} ÷ 2 = ${ans}.`,
        options: o.options.map((x) => x.trim()),
        optionsEn: o.optionsEn.map((x) => x.trim()),
        typeKind: "count-segments", minLevel: 4 }); },
    () => mkParam(topicId, {
      textHi: `दो रेखाएँ एक-दूसरे को काटें तो कटने वाले बिंदु को क्या कहते हैं?`,
      textEn: `When two lines cut each other, what is the cutting point called?`,
      answer: "प्रतिच्छेद बिंदु", answerEn: "Point of intersection",
      solutionHi: `दो रेखाओं के मिलने के बिंदु को प्रतिच्छेद बिंदु कहते हैं।`,
      solutionEn: `The point where two lines meet is called the point of intersection.`,
      options: ["प्रतिच्छेद बिंदु", "मध्य-बिंदु", "शीर्ष", "केंद्र"],
      optionsEn: ["Point of intersection", "Midpoint", "Vertex", "Centre"],
      typeKind: "intersecting", minLevel: 1 }),
    () => mkParam(topicId, {
      textHi: `बंद आकृति की सीमा बनाने वाले रेखाखंडों को क्या कहते हैं?`,
      textEn: `What are the segments forming the boundary of a closed figure called?`,
      answer: "भुजाएँ", answerEn: "Sides",
      solutionHi: `बंद आकृति की सीमा के रेखाखंड उसकी भुजाएँ कहलाते हैं।`,
      solutionEn: `The segments on the boundary of a closed figure are called its sides.`,
      options: ["भुजाएँ", "विकर्ण", "किरणें", "चाप"],
      optionsEn: ["Sides", "Diagonals", "Rays", "Arcs"],
      typeKind: "polygon-name", minLevel: 1 }),
  ];
}

// Dusra batch: aur alag-shabd wale type, sab dayre ke andar.
export function geometricalToolBatch2Templates(topicId: string): ParamTemplate[] {
  return [
    ...tableTemplates(topicId, [
      { hi: "स्केल पर सेंटीमीटर के निशान कितनी दूरी पर बने होते हैं?",
        en: "At what distance are the centimetre marks made on a scale?",
        ansHi: "1 सेमी की दूरी पर", ansEn: "1 cm apart",
        solHi: "स्केल पर हर सेंटीमीटर का निशान 1 सेमी की दूरी पर होता है, बीच में 10 छोटे मिमी निशान होते हैं।",
        solEn: "Each centimetre mark on a scale is 1 cm apart, with 10 small mm marks between them.",
        wrongHi: ["1 मिमी की दूरी पर", "5 सेमी की दूरी पर", "2 सेमी की दूरी पर"],
        wrongEn: ["1 mm apart", "5 cm apart", "2 cm apart"],
        kind: "scale-measure", level: 1 },
      { hi: "चाँदे पर कुल कितने डिग्री के निशान होते हैं?",
        en: "How many degrees are marked in all on a protractor?",
        ansHi: "180°", ansEn: "180°",
        solHi: "चाँदा आधा वृत्त होता है, उस पर 0° से 180° तक के निशान होते हैं।",
        solEn: "A protractor is a semicircle with marks from 0° to 180°.",
        wrongHi: ["90°", "360°", "270°"], wrongEn: ["90°", "360°", "270°"],
        kind: "protractor", level: 1 },
      { hi: "परकार खोलकर रखी गई दूरी बदल जाए तो वृत्त पर क्या असर पड़ेगा?",
        en: "If the distance opened on a compass changes, what will happen to the circle?",
        ansHi: "वृत्त का नाप बदल जाएगा", ansEn: "The size of the circle will change",
        solHi: "परकार की खुली दूरी ही त्रिज्या है; वह बदले तो वृत्त बड़ा या छोटा बनेगा।",
        solEn: "The opened distance is the radius; if it changes, the circle becomes bigger or smaller.",
        wrongHi: ["वृत्त वही रहेगा", "वृत्त त्रिभुज बन जाएगा", "कुछ नहीं होगा"],
        wrongEn: ["The circle will stay the same",
          "The circle will become a triangle", "Nothing will happen"],
        kind: "compass" },
      { hi: "गुनिया से समांतर रेखा खींचने में साथ में कौन-सा औज़ार रखा जाता है?",
        en: "Which tool is kept along with a set-square to draw a parallel line?",
        ansHi: "स्केल (ruler)", ansEn: "Ruler",
        solHi: "गुनिया को स्केल के साथ सरकाने से समांतर रेखा खिंचती है।",
        solEn: "Sliding the set-square along a ruler draws a parallel line.",
        wrongHi: ["परकार (compass)", "चाँदा (protractor)", "विभाजक (divider)"],
        wrongEn: ["Compass", "Protractor", "Divider"], kind: "set-square" },
      { hi: "विभाजक से तुलना करते समय नोकें कहाँ रखी जाती हैं?",
        en: "While comparing with a divider, where are its points placed?",
        ansHi: "रेखाखंड के दोनों सिरों पर", ansEn: "On the two ends of the segment",
        solHi: "नोकें एक रेखाखंड के सिरों पर रखकर दूसरे रेखाखंड पर रखी जाती हैं।",
        solEn: "The points are placed on the ends of one segment and then on the other segment.",
        wrongHi: ["रेखाखंड के बीच में", "कागज़ के किनारे पर", "कहीं भी"],
        wrongEn: ["In the middle of the segment", "On the edge of the paper",
          "Anywhere"], kind: "divider" },
      { hi: "कोण बनाते समय चाँदे की आधार रेखा किस पर रखी जाती है?",
        en: "While drawing an angle, on what is the base line of the protractor placed?",
        ansHi: "कोण की एक भुजा पर", ansEn: "On one arm of the angle",
        solHi: "आधार रेखा एक भुजा पर और केंद्र शीर्ष पर रखकर डिग्री पढ़ी जाती है।",
        solEn: "The base line is placed on one arm and the centre on the vertex to read the degrees.",
        wrongHi: ["कोण के बाहर", "दूसरी भुजा के बीच में", "कागज़ के किनारे पर"],
        wrongEn: ["Outside the angle", "In the middle of the other arm",
          "On the edge of the paper"], kind: "protractor" },
    ]),
    (r) => { const a = pick(r, [20, 30, 40, 50, 60, 70]);
      const o = numOpts(90 - a, "°", "°");
      return mkParam(topicId, {
        textHi: `गुनिया के समकोण में से चाँदे से नापा गया ${a}° का कोण घटाने पर कितने डिग्री बचेगा?`,
        textEn: `If an angle of ${a}° measured with a protractor is subtracted from the right angle of a set-square, how many degrees will remain?`,
        answer: `${90 - a}°`, answerEn: `${90 - a}°`,
        solutionHi: `समकोण 90° होता है: 90 − ${a} = ${90 - a}° बचेगा।`,
        solutionEn: `A right angle is 90°: 90 − ${a} = ${90 - a}° will remain.`,
        ...o, typeKind: "set-square", minLevel: 2 }); },
    (r) => { const len = ri(r, 4, 12); const o = numOpts(len * 10, "मिमी", "mm");
      return mkParam(topicId, {
        textHi: `स्केल से ${len} सेमी का रेखाखंड खींचा गया। यही लंबाई मिमी में कितनी है?`,
        textEn: `A segment of ${len} cm is drawn with a scale. What is this length in mm?`,
        answer: `${len * 10} मिमी`, answerEn: `${len * 10} mm`,
        solutionHi: `1 सेमी = 10 मिमी, इसलिए ${len} सेमी = ${len * 10} मिमी।`,
        solutionEn: `1 cm = 10 mm, so ${len} cm = ${len * 10} mm.`,
        ...o, typeKind: "scale-measure", minLevel: 1 }); },
    (r) => { const rad = ri(r, 3, 10); const o = numOpts(rad, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `केंद्र O से परकार ${rad} सेमी खोलकर चाप काटा गया। चाप के हर बिंदु की O से दूरी कितनी है?`,
        textEn: `An arc is cut from centre O with a compass opened to ${rad} cm. What is the distance of every point of the arc from O?`,
        answer: `${rad} सेमी`, answerEn: `${rad} cm`,
        solutionHi: `चाप के हर बिंदु की केंद्र से दूरी परकार की खुली दूरी के बराबर होती है: ${rad} सेमी।`,
        solutionEn: `Every point of the arc is at the opened compass distance from the centre: ${rad} cm.`,
        ...o, figure: { kind: "compass", labels: [`${rad} सेमी`] },
        typeKind: "compass", minLevel: 2 }); },
  ];
}

export function circleChordBatch2Templates(topicId: string): ParamTemplate[] {
  return [
    ...tableTemplates(topicId, [
      { hi: "वृत्त के केंद्र से परिधि तक की दूरी क्या कहलाती है?",
        en: "What is the distance from the centre of a circle to its circumference called?",
        ansHi: "त्रिज्या", ansEn: "Radius",
        solHi: "केंद्र से परिधि तक की दूरी त्रिज्या कहलाती है।",
        solEn: "The distance from the centre to the circumference is called the radius.",
        wrongHi: ["व्यास", "जीवा", "चाप"],
        wrongEn: ["Diameter", "Chord", "Arc"], kind: "chord", level: 1 },
      { hi: "परिधि के दो बिंदुओं को जोड़ने वाला रेखाखंड क्या कहलाता है?",
        en: "What is the segment joining two points on the circumference called?",
        ansHi: "जीवा", ansEn: "Chord",
        solHi: "परिधि के दो बिंदुओं को जोड़ने वाला रेखाखंड जीवा कहलाता है।",
        solEn: "The segment joining two points on the circumference is called a chord.",
        wrongHi: ["त्रिज्या", "चाप", "खंड"],
        wrongEn: ["Radius", "Arc", "Segment"], kind: "chord", level: 1 },
      { hi: "परिधि का कोई भाग क्या कहलाता है?",
        en: "What is any part of the circumference called?",
        ansHi: "चाप", ansEn: "Arc",
        solHi: "परिधि का कोई भी भाग चाप कहलाता है।",
        solEn: "Any part of the circumference is called an arc.",
        wrongHi: ["जीवा", "खंड", "त्रिज्या"],
        wrongEn: ["Chord", "Segment", "Radius"], kind: "circle-angle", level: 1 },
      { hi: "चारों शीर्ष वृत्त पर हों, ऐसा चतुर्भुज क्या कहलाता है?",
        en: "What is a quadrilateral whose four vertices lie on a circle called?",
        ansHi: "चक्रीय चतुर्भुज", ansEn: "Cyclic quadrilateral",
        solHi: "जिस चतुर्भुज के चारों शीर्ष एक ही वृत्त पर हों, वह चक्रीय चतुर्भुज होता है।",
        solEn: "A quadrilateral whose four vertices lie on the same circle is a cyclic quadrilateral.",
        wrongHi: ["समांतर चतुर्भुज", "समलंब चतुर्भुज", "पतंग"],
        wrongEn: ["Parallelogram", "Trapezium", "Kite"], kind: "cyclic", level: 1 },
      { hi: "जीवा केंद्र के जितना पास होगी, उसकी लंबाई पर क्या असर होगा?",
        en: "The nearer a chord is to the centre, what happens to its length?",
        ansHi: "जीवा उतनी लंबी होगी", ansEn: "The chord will be longer",
        solHi: "केंद्र के पास वाली जीवा लंबी होती है; केंद्र से गुजरने वाली जीवा सबसे लंबी (व्यास) होती है।",
        solEn: "A chord nearer the centre is longer; the chord through the centre (the diameter) is the longest.",
        wrongHi: ["जीवा उतनी छोटी होगी", "लंबाई वही रहेगी", "जीवा गायब हो जाएगी"],
        wrongEn: ["The chord will be shorter", "The length will stay the same",
          "The chord will disappear"], kind: "chord", level: 3 },
      { hi: "बराबर चापों पर बनी जीवाएँ आपस में कैसी होती हैं?",
        en: "How are chords made on equal arcs related to each other?",
        ansHi: "बराबर लंबाई की", ansEn: "Equal in length",
        solHi: "बराबर चापों की जीवाएँ बराबर होती हैं।",
        solEn: "Chords of equal arcs are equal.",
        wrongHi: ["एक दोगुनी लंबी", "एक आधी लंबी", "कह नहीं सकते"],
        wrongEn: ["One is double the other", "One is half the other",
          "Cannot say"], kind: "chord" },
    ]),
    (r) => { const a = pick(r, [35, 45, 55, 65, 75, 85]);
      const o = numOpts(180 - a, "°", "°");
      return mkParam(topicId, {
        textHi: `चक्रीय चतुर्भुज ABCD में कोण B = ${a}° है। कोण D कितने डिग्री का है?`,
        textEn: `In cyclic quadrilateral ABCD, angle B = ${a}°. How many degrees is angle D?`,
        answer: `${180 - a}°`, answerEn: `${180 - a}°`,
        solutionHi: `सामने वाले कोण B और D का योग 180° होता है: 180 − ${a} = ${180 - a}°।`,
        solutionEn: `Opposite angles B and D add up to 180°: 180 − ${a} = ${180 - a}°.`,
        ...o, typeKind: "cyclic", minLevel: 2 }); },
    (r) => { const a = pick(r, [40, 50, 60, 70, 80, 90]);
      const o = numOpts(a, "°", "°");
      return mkParam(topicId, {
        textHi: `चक्रीय चतुर्भुज का बाहरी कोण ${a}° है। उसके सामने वाला अंदर का कोण कितने डिग्री का है?`,
        textEn: `The exterior angle of a cyclic quadrilateral is ${a}°. How many degrees is the interior opposite angle?`,
        answer: `${a}°`, answerEn: `${a}°`,
        solutionHi: `बाहरी कोण सामने वाले अंदर के कोण के बराबर होता है: ${a}°।`,
        solutionEn: `The exterior angle equals the interior opposite angle: ${a}°.`,
        ...o, typeKind: "cyclic", minLevel: 3 }); },
    (r) => { const rad = ri(r, 6, 16); const o = numOpts(rad, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `वृत्त के केंद्र O से परिधि के बिंदु P तक की दूरी ${rad} सेमी है। त्रिज्या कितनी है?`,
        textEn: `The distance from centre O of a circle to point P on the circumference is ${rad} cm. What is the radius?`,
        answer: `${rad} सेमी`, answerEn: `${rad} cm`,
        solutionHi: `केंद्र से परिधि तक की दूरी ही त्रिज्या है: ${rad} सेमी।`,
        solutionEn: `The distance from the centre to the circumference is the radius: ${rad} cm.`,
        ...o, typeKind: "chord", minLevel: 1 }); },
    (r) => { const a = pick(r, [25, 30, 35, 40, 45, 50, 55]);
      const o = numOpts(90 - a, "°", "°");
      return mkParam(topicId, {
        textHi: `व्यास AB पर परिधि का बिंदु C है। कोण ACB के एक भाग का नाप ${a}° है। दूसरा भाग कितने डिग्री का होगा?`,
        textEn: `C is a point on the circumference on diameter AB. One part of angle ACB measures ${a}°. How many degrees will the other part be?`,
        answer: `${90 - a}°`, answerEn: `${90 - a}°`,
        solutionHi: `अर्धवृत्त का कोण ACB = 90° होता है: दूसरा भाग = 90 − ${a} = ${90 - a}°।`,
        solutionEn: `The angle in the semicircle, ACB, is 90°: the other part = 90 − ${a} = ${90 - a}°.`,
        ...o, typeKind: "circle-angle", minLevel: 3 }); },
  ];
}

export function congruenceBatch2Templates(topicId: string): ParamTemplate[] {
  return [
    ...tableTemplates(topicId, [
      { hi: "त्रिभुज ABC ≅ त्रिभुज PQR है। शीर्ष A का संगत शीर्ष कौन-सा है?",
        en: "Triangle ABC ≅ triangle PQR. Which vertex corresponds to vertex A?",
        ansHi: "P", ansEn: "P",
        solHi: "क्रम से A↔P, B↔Q, C↔R है, इसलिए A का संगत शीर्ष P है।",
        solEn: "In order A↔P, B↔Q and C↔R, so the vertex corresponding to A is P.",
        wrongHi: ["Q", "R", "B"], wrongEn: ["Q", "R", "B"],
        kind: "correspondence" },
      { hi: "सर्वांगसमता दिखाने के लिए कौन-सा चिह्न इस्तेमाल होता है?",
        en: "Which symbol is used to show congruence?",
        ansHi: "≅", ansEn: "≅",
        solHi: "सर्वांगसमता का चिह्न ≅ है।",
        solEn: "The symbol for congruence is ≅.",
        wrongHi: ["=", "~", "≈"], wrongEn: ["=", "~", "≈"],
        kind: "congruence-criteria", level: 1 },
      { hi: "दो सर्वांगसम त्रिभुजों को एक के ऊपर एक रखने पर क्या होगा?",
        en: "What happens when two congruent triangles are placed one over the other?",
        ansHi: "पूरी तरह ढक जाएँगे", ansEn: "They will cover each other exactly",
        solHi: "आकार और नाप दोनों बराबर हैं, इसलिए एक त्रिभुज दूसरे को पूरी तरह ढक लेगा।",
        solEn: "Both shape and size are equal, so one triangle will cover the other exactly.",
        wrongHi: ["आधा ढकेगा", "ढकेगा ही नहीं", "बड़ा वाला छोटा हो जाएगा"],
        wrongEn: ["It will cover half", "It will not cover at all",
          "The bigger one will become smaller"], kind: "congruence-criteria", level: 1 },
    ]),
    (r) => { const v = ri(r, 5, 15); const o = numOpts(v, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `त्रिभुज ABC और PQR सर्वांगसम हैं। BC = ${v} सेमी है। QR की लंबाई कितनी है?`,
        textEn: `Triangles ABC and PQR are congruent. BC = ${v} cm. What is the length of QR?`,
        answer: `${v} सेमी`, answerEn: `${v} cm`,
        solutionHi: `संगत भुजाएँ बराबर होती हैं: QR = BC = ${v} सेमी।`,
        solutionEn: `Corresponding sides are equal: QR = BC = ${v} cm.`,
        ...o, typeKind: "cpct", minLevel: 2 }); },
    (r) => { const a = pick(r, [30, 40, 50, 60, 70, 80]);
      const o = numOpts(a, "°", "°");
      return mkParam(topicId, {
        textHi: `त्रिभुज ABC और PQR सर्वांगसम हैं। कोण A = ${a}° है। कोण P कितने डिग्री का है?`,
        textEn: `Triangles ABC and PQR are congruent. Angle A = ${a}°. How many degrees is angle P?`,
        answer: `${a}°`, answerEn: `${a}°`,
        solutionHi: `संगत कोण बराबर होते हैं: कोण P = कोण A = ${a}°।`,
        solutionEn: `Corresponding angles are equal: angle P = angle A = ${a}°.`,
        ...o, typeKind: "cpct", minLevel: 2 }); },
    (r) => { const side = ri(r, 4, 12); const o = numOpts(3 * side, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `समबाहु त्रिभुज की एक भुजा ${side} सेमी है। तीनों भुजाओं का योग कितना है?`,
        textEn: `One side of an equilateral triangle is ${side} cm. What is the sum of the three sides?`,
        answer: `${3 * side} सेमी`, answerEn: `${3 * side} cm`,
        solutionHi: `तीनों भुजाएँ बराबर होती हैं: योग = 3 × ${side} = ${3 * side} सेमी।`,
        solutionEn: `All three sides are equal: sum = 3 × ${side} = ${3 * side} cm.`,
        ...o, typeKind: "isosceles", minLevel: 1 }); },
  ];
}

export function quadrilateralBatch2Templates(topicId: string): ParamTemplate[] {
  return [
    ...tableTemplates(topicId, [
      { hi: "समांतर चतुर्भुज की सामने वाली भुजाएँ आपस में कैसी होती हैं?",
        en: "How are the opposite sides of a parallelogram related?",
        ansHi: "बराबर और समांतर", ansEn: "Equal and parallel",
        solHi: "समांतर चतुर्भुज की सामने वाली भुजाएँ बराबर भी होती हैं और समांतर भी।",
        solEn: "Opposite sides of a parallelogram are both equal and parallel.",
        wrongHi: ["सिर्फ समांतर", "सिर्फ बराबर", "लंब होती हैं"],
        wrongEn: ["Only parallel", "Only equal", "They are perpendicular"],
        kind: "parallelogram" },
      { hi: "आयत की पास-पास की भुजाएँ आपस में किस कोण पर होती हैं?",
        en: "At what angle are the adjacent sides of a rectangle to each other?",
        ansHi: "90° (समकोण) पर", ansEn: "At 90° (right angle)",
        solHi: "आयत के हर कोण 90° का होता है, इसलिए पास-पास की भुजाएँ समकोण पर होती हैं।",
        solEn: "Every angle of a rectangle is 90°, so adjacent sides are at right angles.",
        wrongHi: ["45° पर", "60° पर", "समांतर होती हैं"],
        wrongEn: ["At 45°", "At 60°", "They are parallel"],
        kind: "rectangle", level: 1 },
      { hi: "वर्ग समांतर चतुर्भुज है या नहीं?",
        en: "Is a square a parallelogram or not?",
        ansHi: "हाँ, वर्ग समांतर चतुर्भुज भी है",
        ansEn: "Yes, a square is also a parallelogram",
        solHi: "वर्ग की सामने वाली भुजाएँ समांतर होती हैं, इसलिए वर्ग समांतर चतुर्भुज भी है।",
        solEn: "Opposite sides of a square are parallel, so a square is also a parallelogram.",
        wrongHi: ["नहीं, कभी नहीं", "सिर्फ आयत है", "सिर्फ समचतुर्भुज है"],
        wrongEn: ["No, never", "It is only a rectangle",
          "It is only a rhombus"], kind: "square-rectangle", level: 3 },
    ]),
    (r) => { const a = ri(r, 6, 16), b = ri(r, 4, 12);
      const o = numOpts(2 * (a + b), "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `आयत की लंबाई ${a} सेमी और चौड़ाई ${b} सेमी है। उसका परिमाप कितना है?`,
        textEn: `The length of a rectangle is ${a} cm and its breadth is ${b} cm. What is its perimeter?`,
        answer: `${2 * (a + b)} सेमी`, answerEn: `${2 * (a + b)} cm`,
        solutionHi: `परिमाप = 2 × (लंबाई + चौड़ाई) = 2 × (${a} + ${b}) = ${2 * (a + b)} सेमी।`,
        solutionEn: `Perimeter = 2 × (length + breadth) = 2 × (${a} + ${b}) = ${2 * (a + b)} cm.`,
        ...o, typeKind: "rectangle", minLevel: 1 }); },
    (r) => { const side = ri(r, 4, 15); const o = numOpts(4 * side, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `वर्ग की एक भुजा ${side} सेमी है। उसका परिमाप कितना है?`,
        textEn: `One side of a square is ${side} cm. What is its perimeter?`,
        answer: `${4 * side} सेमी`, answerEn: `${4 * side} cm`,
        solutionHi: `परिमाप = 4 × भुजा = 4 × ${side} = ${4 * side} सेमी।`,
        solutionEn: `Perimeter = 4 × side = 4 × ${side} = ${4 * side} cm.`,
        ...o, typeKind: "square-rectangle", minLevel: 1 }); },
    (r) => { const a = pick(r, [50, 60, 70, 80, 100, 110, 120, 130]);
      const o = numOpts(a, "°", "°");
      return mkParam(topicId, {
        textHi: `समांतर चतुर्भुज ABCD में कोण A = ${a}° है। कोण C कितने डिग्री का है?`,
        textEn: `In parallelogram ABCD, angle A = ${a}°. How many degrees is angle C?`,
        answer: `${a}°`, answerEn: `${a}°`,
        solutionHi: `सामने वाले कोण बराबर होते हैं: कोण C = कोण A = ${a}°।`,
        solutionEn: `Opposite angles are equal: angle C = angle A = ${a}°.`,
        ...o, typeKind: "parallelogram", minLevel: 2 }); },
  ];
}

// Teesra chhota batch: Circles (Class 9) aur Tools ke liye.
export function circleChordBatch3Templates(topicId: string): ParamTemplate[] {
  return [
    ...tableTemplates(topicId, [
      { hi: "वृत्त के केंद्र से जाने वाली रेखा जीवा को आधा करे तो वह जीवा से किस कोण पर होती है?",
        en: "If a line through the centre bisects a chord, at what angle is it to the chord?",
        ansHi: "90° (समकोण) पर", ansEn: "At 90° (right angle)",
        solHi: "केंद्र से जीवा को आधा करने वाली रेखा जीवा पर लंब होती है।",
        solEn: "The line through the centre bisecting a chord is perpendicular to the chord.",
        wrongHi: ["45° पर", "60° पर", "समांतर होती है"],
        wrongEn: ["At 45°", "At 60°", "It is parallel"], kind: "chord", level: 3 },
      { hi: "दो वृत्त सर्वांगसम कब कहलाते हैं?",
        en: "When are two circles called congruent?",
        ansHi: "त्रिज्याएँ बराबर हों", ansEn: "When their radii are equal",
        solHi: "बराबर त्रिज्या वाले वृत्त सर्वांगसम होते हैं।",
        solEn: "Circles with equal radii are congruent.",
        wrongHi: ["केंद्र एक ही हो", "जीवाएँ बराबर हों", "परिधि पर बिंदु बराबर हों"],
        wrongEn: ["When the centre is the same", "When chords are equal",
          "When points on the circumference are equal"], kind: "chord" },
      { hi: "एक ही वृत्त की सभी त्रिज्याएँ आपस में कैसी होती हैं?",
        en: "How are all radii of the same circle related to each other?",
        ansHi: "बराबर होती हैं", ansEn: "They are equal",
        solHi: "केंद्र से परिधि के हर बिंदु की दूरी बराबर होती है, इसलिए सभी त्रिज्याएँ बराबर हैं।",
        solEn: "Every point on the circumference is at the same distance from the centre, so all radii are equal.",
        wrongHi: ["एक दोगुनी होती है", "अलग-अलग होती हैं", "कह नहीं सकते"],
        wrongEn: ["One is double", "They are different", "Cannot say"],
        kind: "chord", level: 1 },
      { hi: "जीवा के सिरों को केंद्र से जोड़ने पर कौन-सी आकृति बनती है?",
        en: "Which figure is formed by joining the ends of a chord to the centre?",
        ansHi: "त्रिभुज", ansEn: "Triangle",
        solHi: "जीवा और दो त्रिज्याएँ मिलकर त्रिभुज बनाती हैं।",
        solEn: "The chord and the two radii together form a triangle.",
        wrongHi: ["चतुर्भुज", "वृत्त", "आयत"],
        wrongEn: ["Quadrilateral", "Circle", "Rectangle"], kind: "chord" },
    ]),
    (r) => { const rad = ri(r, 5, 15); const o = numOpts(rad, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `वृत्त की सबसे लंबी जीवा ${2 * rad} सेमी है। त्रिज्या कितनी है?`,
        textEn: `The longest chord of a circle is ${2 * rad} cm. What is the radius?`,
        answer: `${rad} सेमी`, answerEn: `${rad} cm`,
        solutionHi: `सबसे लंबी जीवा व्यास होती है: त्रिज्या = ${2 * rad} ÷ 2 = ${rad} सेमी।`,
        solutionEn: `The longest chord is the diameter: radius = ${2 * rad} ÷ 2 = ${rad} cm.`,
        ...o, typeKind: "chord", minLevel: 2 }); },
    (r) => { const a = pick(r, [30, 40, 50, 60, 70]);
      const o = numOpts(180 - 2 * a, "°", "°");
      return mkParam(topicId, {
        textHi: `जीवा AB के सिरों को केंद्र O से जोड़ा गया। कोण OAB = ${a}° है। कोण AOB कितने डिग्री का है?`,
        textEn: `The ends of chord AB are joined to centre O. Angle OAB = ${a}°. How many degrees is angle AOB?`,
        answer: `${180 - 2 * a}°`, answerEn: `${180 - 2 * a}°`,
        solutionHi: `OA = OB (त्रिज्याएँ), इसलिए कोण OBA = ${a}°। कोण AOB = 180 − ${a} − ${a} = ${180 - 2 * a}°।`,
        solutionEn: `OA = OB (radii), so angle OBA = ${a}°. Angle AOB = 180 − ${a} − ${a} = ${180 - 2 * a}°.`,
        ...o, typeKind: "circle-angle", minLevel: 4 }); },
    (r) => { const half = ri(r, 4, 12); const o = numOpts(half, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `जीवा AB = ${2 * half} सेमी है। केंद्र से AB पर लंब का पाद AB को जहाँ काटता है, वहाँ से A की दूरी कितनी है?`,
        textEn: `Chord AB = ${2 * half} cm. The foot of the perpendicular from the centre cuts AB at a point; what is its distance from A?`,
        answer: `${half} सेमी`, answerEn: `${half} cm`,
        solutionHi: `लंब जीवा को आधा करता है: दूरी = ${2 * half} ÷ 2 = ${half} सेमी।`,
        solutionEn: `The perpendicular bisects the chord: distance = ${2 * half} ÷ 2 = ${half} cm.`,
        ...o, typeKind: "chord", minLevel: 2 }); },
  ];
}

export function geometricalToolBatch3Templates(topicId: string): ParamTemplate[] {
  return [
    ...tableTemplates(topicId, [
      { hi: "स्केल से रेखा खींचते समय पेंसिल किसके साथ चलती है?",
        en: "While drawing a line with a scale, along what does the pencil move?",
        ansHi: "स्केल के सीधे किनारे के साथ",
        ansEn: "Along the straight edge of the scale",
        solHi: "पेंसिल स्केल के सीधे किनारे के साथ चलती है, तभी रेखा सीधी बनती है।",
        solEn: "The pencil moves along the straight edge of the scale, and only then is the line straight.",
        wrongHi: ["स्केल के ऊपर से", "हाथ के अंदाज़ से", "कागज़ के किनारे के साथ"],
        wrongEn: ["Over the scale", "By guess of the hand",
          "Along the edge of the paper"], kind: "scale-measure", level: 1 },
      { hi: "परकार की पेंसिल वाली नोक सुई वाली नोक से कितनी दूरी पर रखी जाती है?",
        en: "At what distance from the needle point is the pencil point of a compass kept?",
        ansHi: "त्रिज्या के बराबर दूरी पर",
        ansEn: "At a distance equal to the radius",
        solHi: "दोनों नोकों के बीच की दूरी त्रिज्या के बराबर रखी जाती है।",
        solEn: "The distance between the two points is kept equal to the radius.",
        wrongHi: ["व्यास के बराबर दूरी पर", "आधी त्रिज्या पर", "किसी भी दूरी पर"],
        wrongEn: ["At a distance equal to the diameter", "At half the radius",
          "At any distance"], kind: "compass" },
    ]),
    (r) => { const a = pick(r, [15, 25, 35, 45, 55, 65, 75]);
      const o = numOpts(180 - a, "°", "°");
      return mkParam(topicId, {
        textHi: `ऋजु कोण (180°) में से चाँदे से नापा गया ${a}° का कोण घटाने पर कितने डिग्री बचेगा?`,
        textEn: `If an angle of ${a}° measured with a protractor is subtracted from a straight angle (180°), how many degrees will remain?`,
        answer: `${180 - a}°`, answerEn: `${180 - a}°`,
        solutionHi: `180 − ${a} = ${180 - a}° बचेगा।`,
        solutionEn: `180 − ${a} = ${180 - a}° will remain.`,
        ...o, typeKind: "protractor", minLevel: 2 }); },
    (r) => { const start = ri(r, 1, 5), len = ri(r, 5, 10);
      const o = numOpts(start + len, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `स्केल पर ${start} सेमी के निशान से ${len} सेमी लंबा रेखाखंड खींचा गया। दूसरा सिरा किस निशान पर होगा?`,
        textEn: `A segment ${len} cm long is drawn from the ${start} cm mark on a scale. At which mark will the other end be?`,
        answer: `${start + len} सेमी`, answerEn: `${start + len} cm`,
        solutionHi: `दूसरा सिरा = ${start} + ${len} = ${start + len} सेमी के निशान पर होगा।`,
        solutionEn: `The other end will be at the ${start} + ${len} = ${start + len} cm mark.`,
        ...o, figure: { kind: "ruler", labels: ["A", "B"], values: [15, start, start + len] },
        typeKind: "scale-measure", minLevel: 2 }); },
  ];
}

// Chautha batch: Tools aur Class 9 Circles ko 100 tak le jaane ke liye.
export function geometricalToolBatch4Templates(topicId: string): ParamTemplate[] {
  return [
    ...tableTemplates(topicId, [
      { hi: "चाँदे से कोण नापते समय डिग्री किस निशान से पढ़ी जाती है?",
        en: "While measuring an angle with a protractor, from which mark are the degrees read?",
        ansHi: "जहाँ कोण की दूसरी भुजा चाँदे को काटे",
        ansEn: "Where the other arm of the angle cuts the protractor",
        solHi: "दूसरी भुजा चाँदे के जिस निशान को काटती है, वही कोण का नाप होता है।",
        solEn: "The mark where the other arm cuts the protractor is the measure of the angle.",
        wrongHi: ["चाँदे के केंद्र से", "चाँदे के किनारे से", "0 के निशान से"],
        wrongEn: ["From the centre of the protractor",
          "From the edge of the protractor", "From the 0 mark"],
        kind: "protractor" },
      { hi: "गुनिया का समकोण वाला कोना किस काम आता है?",
        en: "What is the right-angle corner of a set-square used for?",
        ansHi: "लंब रेखा खींचने में", ansEn: "For drawing a perpendicular line",
        solHi: "समकोण वाले कोने से लंब रेखा खींची जाती है।",
        solEn: "A perpendicular line is drawn with the right-angle corner.",
        wrongHi: ["वृत्त खींचने में", "कोण नापने में", "लंबाई तुलना में"],
        wrongEn: ["For drawing a circle", "For measuring an angle",
          "For comparing lengths"], kind: "set-square" },
      { hi: "विभाजक और परकार में मुख्य अंतर क्या है?",
        en: "What is the main difference between a divider and a compass?",
        ansHi: "विभाजक की दोनों नोकें सुई जैसी, परकार की एक नोक पेंसिल वाली",
        ansEn: "Both points of a divider are needle-like; one point of a compass holds a pencil",
        solHi: "विभाजक तुलना के लिए है, परकार वृत्त-चाप खींचने के लिए।",
        solEn: "A divider is for comparing, a compass is for drawing circles and arcs.",
        wrongHi: ["दोनों एक ही हैं", "विभाजक बड़ा होता है", "परकार से कोण नापते हैं"],
        wrongEn: ["Both are the same", "A divider is bigger",
          "Angles are measured with a compass"], kind: "divider" },
    ]),
    (r) => { const a = pick(r, [30, 45, 60]), b = pick(r, [30, 45, 60]);
      const o = numOpts(180 - a - b, "°", "°");
      return mkParam(topicId, {
        textHi: `ऋजु कोण पर दो कोण ${a}° और ${b}° रखे गए। बचा हुआ कोण कितने डिग्री का है?`,
        textEn: `Two angles of ${a}° and ${b}° are placed on a straight angle. How many degrees is the remaining angle?`,
        answer: `${180 - a - b}°`, answerEn: `${180 - a - b}°`,
        solutionHi: `बचा कोण = 180 − ${a} − ${b} = ${180 - a - b}°।`,
        solutionEn: `Remaining angle = 180 − ${a} − ${b} = ${180 - a - b}°.`,
        ...o, typeKind: "protractor", minLevel: 3 }); },
    (r) => { const rad = ri(r, 4, 11); const o = numOpts(2 * rad, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `परकार ${rad} सेमी खोलकर वृत्त खींचा गया। वृत्त की सबसे लंबी जीवा कितनी लंबी होगी?`,
        textEn: `A circle is drawn with a compass opened to ${rad} cm. How long will the longest chord of the circle be?`,
        answer: `${2 * rad} सेमी`, answerEn: `${2 * rad} cm`,
        solutionHi: `सबसे लंबी जीवा व्यास होती है: 2 × ${rad} = ${2 * rad} सेमी।`,
        solutionEn: `The longest chord is the diameter: 2 × ${rad} = ${2 * rad} cm.`,
        ...o, figure: { kind: "compass", labels: [`${rad} सेमी`] },
        typeKind: "compass", minLevel: 3 }); },
  ];
}

export function circleChordBatch4Templates(topicId: string): ParamTemplate[] {
  return [
    ...tableTemplates(topicId, [
      { hi: "वृत्त का केंद्र हर जीवा से कितनी दूरी पर होता है?",
        en: "At what distance is the centre of a circle from every chord?",
        ansHi: "हर जीवा की दूरी अलग हो सकती है",
        ansEn: "The distance can be different for each chord",
        solHi: "लंबी जीवा केंद्र के पास और छोटी जीवा केंद्र से दूर होती है।",
        solEn: "A longer chord is nearer the centre and a shorter chord is farther from it.",
        wrongHi: ["सबसे बराबर दूरी पर", "केंद्र जीवा पर ही होता है",
          "त्रिज्या के बराबर दूरी पर"],
        wrongEn: ["At an equal distance from all",
          "The centre lies on the chord itself",
          "At a distance equal to the radius"], kind: "chord", level: 3 },
      { hi: "अर्धवृत्त का व्यास और चाप मिलकर कौन-सी आकृति बनाते हैं?",
        en: "Which figure do the diameter and the arc of a semicircle together form?",
        ansHi: "अर्धवृत्त (आधा वृत्त)", ansEn: "A semicircle (half a circle)",
        solHi: "व्यास वृत्त को दो बराबर भागों में बाँटता है, हर भाग अर्धवृत्त होता है।",
        solEn: "The diameter divides the circle into two equal parts, each a semicircle.",
        wrongHi: ["त्रिभुज", "खंड", "चतुर्भुज"],
        wrongEn: ["Triangle", "Segment", "Quadrilateral"],
        kind: "circle-angle", level: 1 },
      { hi: "एक ही खंड के कोण बराबर क्यों होते हैं?",
        en: "Why are angles in the same segment equal?",
        ansHi: "सब एक ही चाप पर बने होते हैं",
        ansEn: "They are all made on the same arc",
        solHi: "एक ही चाप पर परिधि के हर बिंदु पर बना कोण बराबर होता है।",
        solEn: "The angle made on the same arc at every point of the circumference is equal.",
        wrongHi: ["सब समकोण होते हैं", "सबका योग 180° होता है",
          "जीवा लंबी होती है"],
        wrongEn: ["They are all right angles", "They add up to 180°",
          "The chord is long"], kind: "circle-angle", level: 3 },
    ]),
    (r) => { const a = pick(r, [45, 55, 65, 75, 85, 95, 105]);
      const o = numOpts(180 - a, "°", "°");
      return mkParam(topicId, {
        textHi: `चक्रीय चतुर्भुज PQRS में कोण P = ${a}° है। कोण R कितने डिग्री का है?`,
        textEn: `In cyclic quadrilateral PQRS, angle P = ${a}°. How many degrees is angle R?`,
        answer: `${180 - a}°`, answerEn: `${180 - a}°`,
        solutionHi: `सामने वाले कोण P और R का योग 180° होता है: 180 − ${a} = ${180 - a}°।`,
        solutionEn: `Opposite angles P and R add up to 180°: 180 − ${a} = ${180 - a}°.`,
        ...o, typeKind: "cyclic", minLevel: 2 }); },
    (r) => { const rad = ri(r, 7, 18); const o = numOpts(rad, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `केंद्र O से परिधि तक खींचा गया रेखाखंड ${rad} सेमी लंबा है। व्यास का आधा भाग कितना होगा?`,
        textEn: `The segment drawn from centre O to the circumference is ${rad} cm long. What will half of the diameter be?`,
        answer: `${rad} सेमी`, answerEn: `${rad} cm`,
        solutionHi: `केंद्र से परिधि तक का रेखाखंड त्रिज्या है, और व्यास का आधा भाग भी त्रिज्या होता है: ${rad} सेमी।`,
        solutionEn: `The segment from the centre to the circumference is the radius, and half the diameter is also the radius: ${rad} cm.`,
        ...o, typeKind: "chord", minLevel: 2 }); },
  ];
}

export function circleChordBatch5Templates(topicId: string): ParamTemplate[] {
  return [
    ...tableTemplates(topicId, [
      { hi: "व्यास के सिरों को परिधि के किसी बिंदु से जोड़ने पर बना कोण कैसा होता है?",
        en: "How is the angle formed by joining the ends of a diameter to a point on the circumference?",
        ansHi: "समकोण (90°)", ansEn: "A right angle (90°)",
        solHi: "अर्धवृत्त में बना कोण हमेशा समकोण होता है।",
        solEn: "The angle in a semicircle is always a right angle.",
        wrongHi: ["न्यून कोण", "अधिक कोण", "ऋजु कोण"],
        wrongEn: ["An acute angle", "An obtuse angle", "A straight angle"],
        kind: "circle-angle", level: 1 },
      { hi: "बराबर जीवाओं के सामने के चाप आपस में कैसे होते हैं?",
        en: "How are the arcs opposite equal chords related?",
        ansHi: "बराबर होते हैं", ansEn: "They are equal",
        solHi: "बराबर जीवाओं के चाप बराबर होते हैं।",
        solEn: "The arcs of equal chords are equal.",
        wrongHi: ["एक दोगुना होता है", "एक आधी होती है", "कह नहीं सकते"],
        wrongEn: ["One is double", "One is half", "Cannot say"], kind: "chord" },
    ]),
    (r) => { const a = pick(r, [20, 30, 40, 50, 60]);
      const o = numOpts(2 * a, "°", "°");
      return mkParam(topicId, {
        textHi: `चाप PQ परिधि पर ${a}° का कोण बनाता है। वही चाप केंद्र पर कितने डिग्री का कोण बनाएगा?`,
        textEn: `Arc PQ makes an angle of ${a}° on the circumference. How many degrees will the same arc make at the centre?`,
        answer: `${2 * a}°`, answerEn: `${2 * a}°`,
        solutionHi: `केंद्र वाला कोण दोगुना होता है: 2 × ${a} = ${2 * a}°।`,
        solutionEn: `The angle at the centre is double: 2 × ${a} = ${2 * a}°.`,
        ...o, typeKind: "circle-angle", minLevel: 3 }); },
    (r) => { const half = ri(r, 5, 13); const o = numOpts(2 * half, "सेमी", "cm");
      return mkParam(topicId, {
        textHi: `केंद्र से जीवा के मध्य-बिंदु तक की रेखा जीवा को दो बराबर भागों में बाँटती है, हर भाग ${half} सेमी है। जीवा की लंबाई कितनी है?`,
        textEn: `The line from the centre to the midpoint of a chord divides the chord into two equal parts, each ${half} cm. What is the length of the chord?`,
        answer: `${2 * half} सेमी`, answerEn: `${2 * half} cm`,
        solutionHi: `जीवा = ${half} + ${half} = ${2 * half} सेमी।`,
        solutionEn: `Chord = ${half} + ${half} = ${2 * half} cm.`,
        ...o, typeKind: "chord", minLevel: 1 }); },
  ];
}
