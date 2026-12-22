import type { Chapter, Topic } from "./types";
import { CLASS_CHAPTERS } from "./classes";
export { chaptersForClass } from "./classes";
// Bihar Board (BSEB) Class 10 Maths — 15 chapters, NCERT rationalised mapping.
// commonCore=false topics exist only in Bihar/old book (Euclid, decimal expansion,
// Constructions, cross-multiplication, frustum, ogive...). Per founder rule they are
// excluded from default generation until official BSEB 2027-28 syllabus confirms them.
// Enrichment topics are labelled layer="enrichment" and NEVER mixed silently.
const t = (id: string, nameHi: string, nameEn: string, commonCore = true): Topic =>
  ({ id, nameHi, nameEn, layer: "bihar_board", commonCore });
const e = (id: string, nameHi: string, nameEn: string): Topic =>
  ({ id, nameHi, nameEn, layer: "enrichment", commonCore: false });

export const CHAPTERS: Chapter[] = [
  { id: "ch01", biharNo: 1, ncertNo: 1, nameHi: "वास्तविक संख्याएँ", nameEn: "Real Numbers", unit: "संख्या पद्धति", unitMarks: 10, topics: [
    t("ch01-euclid", "यूक्लिड विभाजन प्रमेयिका", "Euclid's Division Lemma", false),
    t("ch01-fta", "अंकगणित की आधारभूत प्रमेय", "Fundamental Theorem of Arithmetic"),
    t("ch01-hcf-lcm", "HCF और LCM (अभाज्य गुणनखंड)", "HCF & LCM by prime factorisation"),
    t("ch01-irrational", "अपरिमेय संख्याएँ", "Irrational Numbers"),
    t("ch01-decimal", "परिमेय संख्याओं के दशमलव प्रसार", "Decimal Expansions", false),
    e("ch01-enr", "उन्नत: विभाज्यता और मापांक सोच", "Enrichment: divisibility & modular thinking"),
  ]},
  { id: "ch02", biharNo: 2, ncertNo: 2, nameHi: "बहुपद", nameEn: "Polynomials", unit: "बीजगणित", unitMarks: 20, topics: [
    t("ch02-zeros-meaning", "शून्यकों का ज्यामितीय अर्थ", "Geometrical meaning of zeroes"),
    t("ch02-zeros-coeff", "शून्यक और गुणांक का संबंध", "Zeroes–coefficients relationship"),
    t("ch02-division", "बहुपद विभाजन एल्गोरिथ्म", "Division algorithm", false),
    e("ch02-enr", "उन्नत: बहुपद के मान और गुणनखंड सोच", "Enrichment: polynomial values & factor thinking"),
  ]},
  { id: "ch03", biharNo: 3, ncertNo: 3, nameHi: "दो चर वाले रैखिक समीकरण युग्म", nameEn: "Pair of Linear Equations", unit: "बीजगणित", unitMarks: 20, topics: [
    t("ch03-graph", "ग्राफीय विधि", "Graphical method"),
    t("ch03-subst", "प्रतिस्थापन विधि", "Substitution method"),
    t("ch03-elim", "विलोपन विधि", "Elimination method"),
    t("ch03-cross", "वज्र-गुणन विधि", "Cross-multiplication", false),
    t("ch03-word", "शब्द-सवाल (उम्र, नाव-धारा, मिश्रण)", "Word problems"),
  ]},
  { id: "ch04", biharNo: 4, ncertNo: 4, nameHi: "द्विघात समीकरण", nameEn: "Quadratic Equations", unit: "बीजगणित", unitMarks: 20, topics: [
    t("ch04-factor", "गुणनखंड विधि", "Factorisation method"),
    t("ch04-complete-square", "पूर्ण वर्ग विधि", "Completing the square", false),
    t("ch04-formula", "द्विघाती सूत्र", "Quadratic formula"),
    t("ch04-discriminant", "मूलों की प्रकृति (विविक्तकर)", "Nature of roots (discriminant)"),
    t("ch04-word", "शब्द-सवाल", "Word problems"),
  ]},
  { id: "ch05", biharNo: 5, ncertNo: 5, nameHi: "समांतर श्रेढ़ियाँ", nameEn: "Arithmetic Progressions", unit: "बीजगणित", unitMarks: 20, topics: [
    t("ch05-nth", "nवाँ पद", "nth term"),
    t("ch05-sum", "n पदों का योग", "Sum of n terms"),
    t("ch05-word", "शब्द-सवाल", "Word problems"),
    e("ch05-enr", "उन्नत: श्रेढ़ी में छिपा पैटर्न", "Enrichment: hidden patterns in AP"),
  ]},
  { id: "ch06", biharNo: 6, ncertNo: 6, nameHi: "त्रिभुज", nameEn: "Triangles", unit: "ज्यामिति", unitMarks: 20, topics: [
    t("ch06-similar", "समरूप आकृतियाँ", "Similar figures"),
    t("ch06-bpt", "आधारभूत समानुपातिकता प्रमेय (BPT)", "Basic Proportionality Theorem"),
    t("ch06-criteria", "समरूपता के प्रतिबंध (AAA, SSS, SAS)", "Similarity criteria"),
    t("ch06-area", "समरूप त्रिभुजों के क्षेत्रफल", "Areas of similar triangles", false),
    t("ch06-pythagoras", "पाइथागोरस प्रमेय", "Pythagoras theorem", false),
  ]},
  { id: "ch07", biharNo: 7, ncertNo: 7, nameHi: "निर्देशांक ज्यामिति", nameEn: "Coordinate Geometry", unit: "निर्देशांक ज्यामिति", unitMarks: 10, topics: [
    t("ch07-distance", "दूरी सूत्र", "Distance formula"),
    t("ch07-section", "विभाजन सूत्र", "Section formula"),
    t("ch07-area", "त्रिभुज का क्षेत्रफल", "Area of triangle", false),
  ]},
  { id: "ch08", biharNo: 8, ncertNo: 8, nameHi: "त्रिकोणमिति का परिचय", nameEn: "Introduction to Trigonometry", unit: "त्रिकोणमिति", unitMarks: 20, topics: [
    t("ch08-ratios", "त्रिकोणमितीय अनुपात", "Trigonometric ratios"),
    t("ch08-standard", "मानक कोणों के मान", "Values at standard angles"),
    t("ch08-identities", "त्रिकोणमितीय सर्वसमिकाएँ", "Trigonometric identities"),
  ]},
  { id: "ch09", biharNo: 9, ncertNo: 9, nameHi: "त्रिकोणमिति के कुछ अनुप्रयोग", nameEn: "Applications of Trigonometry", unit: "त्रिकोणमिति", unitMarks: 20, topics: [
    t("ch09-height-distance", "ऊँचाई और दूरी", "Heights and distances"),
  ]},
  { id: "ch10", biharNo: 10, ncertNo: 10, nameHi: "वृत्त", nameEn: "Circles", unit: "ज्यामिति", unitMarks: 20, topics: [
    t("ch10-tangent", "स्पर्श रेखा और उसके गुण", "Tangent and its properties"),
    t("ch10-two-tangents", "बाह्य बिंदु से दो स्पर्श रेखाएँ", "Two tangents from external point"),
  ]},
  { id: "ch11", biharNo: 11, ncertNo: null, nameHi: "रचना", nameEn: "Constructions", unit: "ज्यामिति", unitMarks: 20, topics: [
    t("ch11-divide", "रेखाखंड का विभाजन", "Division of a line segment", false),
    t("ch11-tangents", "वृत्त पर स्पर्श रेखाओं की रचना", "Construction of tangents", false),
  ]},
  { id: "ch12", biharNo: 12, ncertNo: 11, nameHi: "वृत्तों से संबंधित क्षेत्रफल", nameEn: "Areas Related to Circles", unit: "क्षेत्रमिति", unitMarks: 10, topics: [
    t("ch12-sector", "त्रिज्यखंड का क्षेत्रफल और चाप की लंबाई", "Sector area & arc length"),
    t("ch12-segment", "वृत्तखंड का क्षेत्रफल", "Segment area"),
    t("ch12-combination", "मिली-जुली आकृतियों का क्षेत्रफल", "Areas of combined figures"),
  ]},
  { id: "ch13", biharNo: 13, ncertNo: 12, nameHi: "पृष्ठीय क्षेत्रफल और आयतन", nameEn: "Surface Areas and Volumes", unit: "क्षेत्रमिति", unitMarks: 10, topics: [
    t("ch13-combination", "ठोसों का संयोजन", "Combination of solids"),
    t("ch13-conversion", "ठोसों का रूपांतरण", "Conversion of solids"),
    t("ch13-frustum", "शंकु का छिन्नक", "Frustum of a cone", false),
  ]},
  { id: "ch14", biharNo: 14, ncertNo: 13, nameHi: "सांख्यिकी", nameEn: "Statistics", unit: "सांख्यिकी एवं प्रायिकता", unitMarks: 10, topics: [
    t("ch14-mean", "माध्य (वर्गीकृत आँकड़े)", "Mean of grouped data"),
    t("ch14-mode", "बहुलक", "Mode"),
    t("ch14-median", "माध्यिका", "Median"),
    t("ch14-ogive", "संचयी बारंबारता ग्राफ", "Cumulative frequency graph", false),
  ]},
  { id: "ch15", biharNo: 15, ncertNo: 14, nameHi: "प्रायिकता", nameEn: "Probability", unit: "सांख्यिकी एवं प्रायिकता", unitMarks: 10, topics: [
    t("ch15-theoretical", "सैद्धांतिक प्रायिकता", "Theoretical probability"),
    e("ch15-enr", "उन्नत: दो घटनाओं की सोच", "Enrichment: two-event thinking"),
  ]},
];
// Chapters that can actually produce a DPP today: at least one common-core
// topic. Constructions (ch11, Bihar No. 11) has none — it is not in NCERT
// (ncertNo null) and Manish said "filhal NCERT ka hi theek hai", so it is
// kept out of every DPP button/dropdown instead of giving a broken
// "insufficient questions" experience. It still shows in the syllabus /
// progress list, labelled Bihar-Board-only, until the teacher confirms it.

// RD Sharma Class 10 (2025-26 contents): chapter/topic/sub-topic structure
// hu-ba-hu book jaisa; sawal book se copy nahi — existing verified templates
// usi chapter/sub-topic level par chalte hain (templateChapterId/topicMap).
const rd = (no: number, nameEn: string, templateChapterId: string,
  subs: string[], topicMap: Record<string, string> = {}): Chapter => {
  const id = `rd10-${String(no).padStart(2, "0")}`;
  const topics = subs.map((sub, j) => ({ id: `${id}-t${j + 1}`, nameHi: sub, nameEn: sub,
    layer: "bihar_board" as const, commonCore: true }));
  const map: Record<string, string> = {};
  for (const [oldId, sub] of Object.entries(topicMap)) {
    const t = topics.find((x) => x.nameEn === sub); if (t) map[oldId] = t.id;
  }
  return { id, classNo: 10, biharNo: no, ncertNo: null, nameHi: nameEn, nameEn,
    unit: "Class 10 Maths — RD Sharma", unitMarks: 0, source: "RD Sharma",
    templateChapterId, topicMap: map, topics };
};
export const RD10_CHAPTERS: Chapter[] = [
  rd(1, "Real Numbers", "ch01", ["Euclid's Division Lemma", "Fundamental Theorem of Arithmetic", "HCF and LCM", "Irrational Numbers", "Decimal Expansions"],
    { "ch01-euclid": "Euclid's Division Lemma", "ch01-fta": "Fundamental Theorem of Arithmetic", "ch01-hcf-lcm": "HCF and LCM", "ch01-irrational": "Irrational Numbers", "ch01-decimal": "Decimal Expansions" }),
  rd(2, "Polynomials", "ch02", ["Geometrical Meaning of Zeroes", "Zeroes and Coefficients", "Division Algorithm", "Factorisation of Polynomials"],
    { "ch02-zeros-meaning": "Geometrical Meaning of Zeroes", "ch02-zeros-coeff": "Zeroes and Coefficients", "ch02-division": "Division Algorithm" }),
  rd(3, "Pair of Linear Equations in Two Variables", "ch03", ["Graphical Method", "Substitution Method", "Elimination Method", "Cross-Multiplication Method", "Word Problems"],
    { "ch03-graph": "Graphical Method", "ch03-subst": "Substitution Method", "ch03-elim": "Elimination Method", "ch03-cross": "Cross-Multiplication Method", "ch03-word": "Word Problems" }),
  rd(4, "Quadratic Equations", "ch04", ["Factorisation Method", "Completing the Square", "Quadratic Formula", "Nature of Roots", "Word Problems"],
    { "ch04-factor": "Factorisation Method", "ch04-complete-square": "Completing the Square", "ch04-formula": "Quadratic Formula", "ch04-discriminant": "Nature of Roots", "ch04-word": "Word Problems" }),
  rd(5, "Arithmetic Progressions", "ch05", ["nth Term of an AP", "Sum of n Terms", "Word Problems"],
    { "ch05-nth": "nth Term of an AP", "ch05-sum": "Sum of n Terms", "ch05-word": "Word Problems" }),
  rd(6, "Co-ordinate Geometry", "ch07", ["Distance Formula", "Section Formula", "Area of Triangle", "Centroid"],
    { "ch07-distance": "Distance Formula", "ch07-section": "Section Formula", "ch07-area": "Area of Triangle" }),
  rd(7, "Triangles", "ch06", ["Similar Figures", "Basic Proportionality Theorem", "Similarity Criteria", "Areas of Similar Triangles", "Pythagoras Theorem"],
    { "ch06-similar": "Similar Figures", "ch06-bpt": "Basic Proportionality Theorem", "ch06-criteria": "Similarity Criteria", "ch06-area": "Areas of Similar Triangles", "ch06-pythagoras": "Pythagoras Theorem" }),
  rd(8, "Circles", "ch10", ["Tangent to a Circle", "Theorems on Tangents", "Two Tangents from an External Point"],
    { "ch10-tangent": "Tangent to a Circle", "ch10-two-tangents": "Two Tangents from an External Point" }),
  rd(9, "Trigonometric Ratios", "ch08", ["Trigonometric Ratios", "Ratios at Standard Angles", "Complementary Angles"],
    { "ch08-ratios": "Trigonometric Ratios", "ch08-standard": "Ratios at Standard Angles" }),
  rd(10, "Trigonometric Identities", "ch08", ["Fundamental Identities", "Proving Identities", "Eliminating Theta"],
    { "ch08-identities": "Fundamental Identities" }),
  rd(11, "Heights and Distances", "ch09", ["Angle of Elevation", "Angle of Depression", "Word Problems"],
    { "ch09-height-distance": "Word Problems" }),
  rd(12, "Areas Related to Circles", "ch12", ["Sector and Segment", "Arc Length", "Combination of Figures"],
    { "ch12-sector": "Sector and Segment", "ch12-segment": "Sector and Segment", "ch12-combination": "Combination of Figures" }),
  rd(13, "Surface Areas and Volumes", "ch13", ["Combination of Solids", "Conversion of Solids", "Frustum of a Cone"],
    { "ch13-combination": "Combination of Solids", "ch13-conversion": "Conversion of Solids", "ch13-frustum": "Frustum of a Cone" }),
  rd(14, "Statistics", "ch14", ["Mean of Grouped Data", "Mode", "Median", "Cumulative Frequency Graph"],
    { "ch14-mean": "Mean of Grouped Data", "ch14-mode": "Mode", "ch14-median": "Median", "ch14-ogive": "Cumulative Frequency Graph" }),
  rd(15, "Probability", "ch15", ["Theoretical Probability", "Cards, Dice and Coins", "Word Problems"],
    { "ch15-theoretical": "Theoretical Probability" }),
];
// RD Sharma Class 10 ke woh sub-topic jinke apne template sawal
// lib/class10SubTemplates.ts me hain (topicId seedha RD sub-topic
// id). Ye halki list yahan hai taaki phone wala page (Get) bina
// poora template bank uthaye jaan sake ki sub-topic akela chalega
// ya nahi — pehle hasQuestions sirf topicMap dekhta tha, isliye
// Factorisation/Centroid jaise 11 sub-topic khaali dikhte the,
// akela 0 sawal aur Mix me chup-chaap gayab (error list Batch A,
// point 3). Test is list ko asal template se milakar jaanchta hai.
export const RD10_SUB_TEMPLATE_TOPICS: ReadonlySet<string> = new Set([
  "rd10-01-t1", "rd10-01-t5", "rd10-02-t3", "rd10-02-t4",
  "rd10-03-t4", "rd10-04-t2", "rd10-06-t3", "rd10-06-t4",
  "rd10-07-t4", "rd10-07-t5", "rd10-08-t2", "rd10-09-t3",
  "rd10-10-t2", "rd10-10-t3", "rd10-11-t1", "rd10-11-t2",
  "rd10-12-t2", "rd10-13-t3", "rd10-14-t4", "rd10-15-t2",
  "rd10-15-t3",
]);
export const DPP_CHAPTERS: Chapter[] = CHAPTERS.filter((c) => c.topics.some((t) => t.commonCore));
export const ALL_CHAPTERS: Chapter[] = [...CLASS_CHAPTERS, ...RD10_CHAPTERS, ...CHAPTERS.map((c) => ({ ...c, classNo: 10 }))];
// Pehchan cache (Batch B point 10): har sawal ki jaanch me poori
// chapter list dobara ghumti thi. List bandhi hai, index ek baar.
const chapterIndex = new Map(ALL_CHAPTERS.map((c) => [c.id, c]));
const topicIndex = new Map<string, { chapter: Chapter; topic: Topic }>();
for (const c of ALL_CHAPTERS)
  for (const t of c.topics) if (!topicIndex.has(t.id)) topicIndex.set(t.id, { chapter: c, topic: t });
export const chapterById = (id: string) => chapterIndex.get(id);
export const topicById = (id: string) => topicIndex.get(id);
