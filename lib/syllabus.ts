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
export const DPP_CHAPTERS: Chapter[] = CHAPTERS.filter((c) => c.topics.some((t) => t.commonCore));
export const ALL_CHAPTERS: Chapter[] = [...CLASS_CHAPTERS, ...CHAPTERS.map((c) => ({ ...c, classNo: 10 }))];
export const chapterById = (id: string) => ALL_CHAPTERS.find((c) => c.id === id);
export const topicById = (id: string) => {
  for (const c of ALL_CHAPTERS) { const x = c.topics.find((y) => y.id === id); if (x) return { chapter: c, topic: x }; }
  return undefined;
};
