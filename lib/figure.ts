// Asli figure system (Manish 21 Dec 2026): DPP market me standard
// lage — book jaisa figure based sawal, figure sawal ke saath paper
// par chhape. Figure ka record chhota sa spec hai (kind + labels),
// paper/preview/PDF teeno jagah yahi SVG banta hai. Ink kam: sirf
// patli kaali rekha, koi bhara rang nahi.
import { cleanDecimalNumbers } from "./mathText";
// Chapter ke hisaab se aam type: circle (radius/diameter/chord),
// tribhuj, samkon tribhuj, aayat/varg, ghan, ghanabh, belan, shanku,
// gola, graph, samantar rekha, samlamb, sankhya rekha, bar graph,
// chanda (protractor — Manish 21 Dec raat: user ke diye Angles page
// wali wahi figure DPP ke andar generate ho).

export type FigureKind =
  | "circle" | "triangle" | "right-triangle" | "rectangle" | "square"
  | "cube" | "cuboid" | "cylinder" | "cone" | "sphere"
  | "graph" | "parallel-lines" | "trapezium" | "number-line" | "bar-graph"
  | "protractor" | "angle" | "semicircle" | "clock" | "ruler"
  | "set-square" | "compass" | "fraction-bar" | "grid"
  | "hemisphere" | "frustum" | "pyramid" | "prism" | "net"
  | "combined-solid" | "hollow-cylinder" | "l-shaped-solid"
  | "stairs" | "tent" | "toy" | "bucket" | "hollow-sphere"
  | "composite-solid" | "custom-outline"
  // Geometry/Trigonometry (Manish 22 Dec raat): maths teacher ko
  // har figure ke liye bolna na pade — jeeva, sparsh rekha, vritt
  // me kon, chaturbhuj prakar, samroop tribhuj, unchai-doori,
  // nirdeshank doori, sammiti aakriti pehle se taiyaar.
  | "isosceles-triangle" | "equilateral-triangle"
  | "circle-chord" | "circle-tangent" | "circle-angle"
  | "circle-sector" | "parallelogram" | "rhombus" | "kite"
  | "similar-triangles" | "height-distance"
  | "coordinate-distance" | "symmetry-shape" | "hand-fan"
  | "cone-hemisphere" | "geometry-figure"
  | "sphere-in-cylinder" | "hollow-hemisphere-bowl"
  | "cylinder-hemisphere" | "cube-cylinder-cone"
  // Manish 23 Dec raat diye figure PDF: polygon, ring, capsule,
  // double cone, shaded aur running track pehle se taiyaar.
  | "polygon" | "ring" | "capsule" | "double-cone"
  | "shaded-square-circle" | "running-track";

export const FIGURE_KINDS: FigureKind[] = [
  "circle", "triangle", "right-triangle", "rectangle", "square",
  "cube", "cuboid", "cylinder", "cone", "sphere",
  "graph", "parallel-lines", "trapezium", "number-line", "bar-graph",
  "protractor", "angle", "semicircle", "clock", "ruler",
  "set-square", "compass", "fraction-bar", "grid",
  "hemisphere", "frustum", "pyramid", "prism", "net",
  "combined-solid", "hollow-cylinder", "l-shaped-solid",
  "stairs", "tent", "toy", "bucket", "hollow-sphere",
  "composite-solid", "custom-outline",
  "isosceles-triangle", "equilateral-triangle",
  "circle-chord", "circle-tangent", "circle-angle",
  "circle-sector", "parallelogram", "rhombus", "kite",
  "similar-triangles", "height-distance",
  "coordinate-distance", "symmetry-shape", "hand-fan",
  "cone-hemisphere", "geometry-figure",
  "sphere-in-cylinder", "hollow-hemisphere-bowl",
  "cylinder-hemisphere", "cube-cylinder-cone",
  "polygon", "ring", "capsule", "double-cone",
  "shaded-square-circle", "running-track",
];

/** Source photo/PDF me figure ka type jaisa rahe, DPP me waisa hi
 *  bane (Manish 21 Dec raat). AI type ka naam alag-alag roop me de
 *  sakta hai (chanda, kon, ghadi...) — sab yahi asli kind ban jayein.
 *  Naya type jodna ho to: yahan kind + alias, neeche SVG case, aur
 *  hybrid prompt ki list — bas, poora system use utha lega. */
const FIGURE_ALIASES: Record<string, FigureKind> = {
  chanda: "protractor", "चाँदा": "protractor", "चांदा": "protractor",
  kon: "angle", "कोण": "angle",
  ardhvritt: "semicircle", "अर्धवृत्त": "semicircle", "semi-circle": "semicircle",
  ghadi: "clock", "घड़ी": "clock",
  scale: "ruler", "स्केल": "ruler", "पैमाना": "ruler",
  "set square": "set-square", setsquare: "set-square",
  parkar: "compass", "परकार": "compass",
  "fraction bar": "fraction-bar", bhinn: "fraction-bar",
  jaali: "grid", "जाली": "grid",
  vritt: "circle", "वृत्त": "circle", tribhuj: "triangle", "त्रिभुज": "triangle",
  aayat: "rectangle", "आयत": "rectangle", varg: "square", "वर्ग": "square",
  ghan: "cube", "घन": "cube", ghanabh: "cuboid", "घनाभ": "cuboid",
  belan: "cylinder", "बेलन": "cylinder", shanku: "cone", "शंकु": "cone",
  gola: "sphere", "गोला": "sphere", samlamb: "trapezium", "समलंब": "trapezium",
  // Mensuration PDF wale type (Manish 22 Dec raat, sawal 18 wala
  // paper): ye pehchan na hone se AI ki figure chup-chaap gir
  // jati thi aur DPP me source type ka sawal aata hi nahi tha.
  ardhgola: "hemisphere", "अर्धगोला": "hemisphere", "semi-sphere": "hemisphere",
  chhinnak: "frustum", "छिन्नक": "frustum", "cone-frustum": "frustum",
  "frustum-of-cone": "frustum", "शंकु-छिन्नक": "frustum",
  piramid: "pyramid", "पिरामिड": "pyramid", "square-pyramid": "pyramid",
  prizm: "prism", "प्रिज़्म": "prism", "triangular-prism": "prism",
  jaal: "net", "जाल": "net", "cuboid-net": "net", "cube-net": "net",
  "net-of-cuboid": "net", "net-of-cube": "net", "solid-net": "net",
  "combined solid": "combined-solid", "joined-solids": "combined-solid",
  "joined-solid": "combined-solid", "two-solids": "combined-solid",
  "संयुक्त-ठोस": "combined-solid", "जुड़ा-ठोस": "combined-solid",
  "hollow cylinder": "hollow-cylinder", "खोखला-बेलन": "hollow-cylinder",
  "pipe": "hollow-cylinder", "नली": "hollow-cylinder",
  // L-aakar jude ghanabh (Manish 22 Dec raat, chitra 18.8 wala
  // type): khada tukda + leta tukda, naap figure par.
  "l-shaped": "l-shaped-solid", "l-shape": "l-shaped-solid",
  "l-solid": "l-shaped-solid", "l-aakar": "l-shaped-solid",
  "एल-आकार": "l-shaped-solid", "l-आकार": "l-shaped-solid",
  "joined-cuboids": "l-shaped-solid", "two-cuboids": "l-shaped-solid",
  "दो-घनाभाकार-टुकड़े": "l-shaped-solid", "जुड़े-घनाभ": "l-shaped-solid",
  "step-solid": "stairs", "steps": "stairs", "seedhi": "stairs",
  "सीढ़ी": "stairs", "सीढी": "stairs",
  "tambu": "tent", "तंबू": "tent", "तंबु": "tent",
  "khilona": "toy", "खिलौना": "toy",
  "balti": "bucket", "बाल्टी": "bucket",
  "hollow sphere": "hollow-sphere", "खोखला-गोला": "hollow-sphere",
  "composite": "composite-solid", "संयुक्त": "composite-solid",
  "custom": "custom-outline", "outline": "custom-outline",
  "right-triangle": "right-triangle", "samkon-tribhuj": "right-triangle",
  // Geometry/Trigonometry alias (AI/book ke alag-alag naam).
  "isosceles": "isosceles-triangle", "samdwibahu": "isosceles-triangle",
  "समद्विबाहु": "isosceles-triangle", "समद्विबाहु-त्रिभुज": "isosceles-triangle",
  "equilateral": "equilateral-triangle", "sambahu": "equilateral-triangle",
  "समबाहु": "equilateral-triangle", "समबाहु-त्रिभुज": "equilateral-triangle",
  "chord": "circle-chord", "jeeva": "circle-chord", "जीवा": "circle-chord",
  "circle-with-chord": "circle-chord",
  "tangent": "circle-tangent", "sparsh-rekha": "circle-tangent",
  "स्पर्श-रेखा": "circle-tangent", "स्पर्शरेखा": "circle-tangent",
  "tangents": "circle-tangent", "two-tangents": "circle-tangent",
  "angle-in-circle": "circle-angle", "inscribed-angle": "circle-angle",
  "वृत्त-में-कोण": "circle-angle", "cyclic-quadrilateral": "circle-angle",
  "चक्रीय-चतुर्भुज": "circle-angle",
  "sector": "circle-sector", "trijyakhand": "circle-sector",
  "त्रिज्यखंड": "circle-sector", "segment": "circle-sector",
  "वृत्तखंड": "circle-sector",
  "samantar-chaturbhuj": "parallelogram",
  "समांतर-चतुर्भुज": "parallelogram",
  "samchaturbhuj": "rhombus", "समचतुर्भुज": "rhombus",
  "kite-shape": "kite", "patang-aakar": "kite", "पतंग-आकार": "kite",
  "similar": "similar-triangles", "samroop": "similar-triangles",
  "समरूप": "similar-triangles", "समरूप-त्रिभुज": "similar-triangles",
  "height-and-distance": "height-distance", "unchai-doori": "height-distance",
  "ऊँचाई-दूरी": "height-distance", "tower": "height-distance",
  "मीनार": "height-distance", "meenaar": "height-distance",
  "tree-height": "height-distance", "पेड़": "height-distance",
  "boat": "height-distance", "नाव": "height-distance",
  "kite-flying": "height-distance", "angle-of-elevation": "height-distance",
  "angle-of-depression": "height-distance", "उन्नयन-कोण": "height-distance",
  "अवनमन-कोण": "height-distance",
  "distance-formula": "coordinate-distance",
  "coordinate-geometry": "coordinate-distance",
  "two-points": "coordinate-distance", "दूरी-सूत्र": "coordinate-distance",
  "symmetry": "symmetry-shape", "sammiti": "symmetry-shape",
  "सममिति": "symmetry-shape", "line-of-symmetry": "symmetry-shape",
  "सममिति-रेखा": "symmetry-shape", "reflection": "symmetry-shape",
  // Haath pankha (Manish 22 Dec raat, chitra 12.28 type): do
  // prakar ke kagaz ke barabar tribhujakar tukde sil kar bana.
  "fan": "hand-fan", "pankha": "hand-fan", "पंखा": "hand-fan",
  "हाथ-पंखा": "hand-fan", "hand fan": "hand-fan",
  // Upar shanku + neeche ardhgola jude thos (Manish 22 Dec raat,
  // chitra 21.19 type): kul unchai aur trijya figure par.
  "cone-on-hemisphere": "cone-hemisphere",
  "hemisphere-cone": "cone-hemisphere",
  "शंकु-अर्धगोला": "cone-hemisphere", "ice-cream": "cone-hemisphere",
  // Aam geometry figure (Manish 22 Dec raat): example-by-example
  // nahi — bindu/rekha/vritt/kon/madhyabindu/badhai rekha jod
  // kar koi bhi geometry aakriti geo varnan se banti hai.
  "geometry": "geometry-figure", "midpoint-quadrilateral": "geometry-figure",
  "मध्यबिंदु-चतुर्भुज": "geometry-figure", "reflex-angle": "geometry-figure",
  "प्रतिवर्ती-कोण": "geometry-figure", "extended-line": "geometry-figure",
  // Ek thos ke andar dusra / khokhla bartan / tank (Manish
  // 22 Dec raat example page): hisso ke niyam se banein.
  "sphere-inside-cylinder": "sphere-in-cylinder",
  "बेलन-में-गोला": "sphere-in-cylinder",
  "hemispherical-bowl": "hollow-hemisphere-bowl",
  "खोखला-अर्धगोलीय-बर्तन": "hollow-hemisphere-bowl",
  "कटोरा": "hollow-hemisphere-bowl", "bowl": "hollow-hemisphere-bowl",
  "cylinder-on-hemisphere": "cylinder-hemisphere",
  "tank": "cylinder-hemisphere", "टंकी": "cylinder-hemisphere",
  "बेलन-अर्धगोला": "cylinder-hemisphere",
  // Ek thos ke andar dusra, uske andar teesra (Manish 22 Dec
  // raat chitra 20.11): ghan > belan > shanku.
  "cube-cylinder-cone-nested": "cube-cylinder-cone",
  "घन-बेलन-शंकु": "cube-cylinder-cone", "nested-solids": "cube-cylinder-cone",
  // Manish 23 Dec figure PDF wale naam (Class 1-10, Combined
  // 9-10, Basic Geometry): AI jis naam se bole, wahi type bane.
  "pentagon": "polygon", "hexagon": "polygon", "heptagon": "polygon",
  "octagon": "polygon", "nonagon": "polygon", "decagon": "polygon",
  "पंचभुज": "polygon", "षट्भुज": "polygon", "बहुभुज": "polygon",
  "concentric": "ring", "concentric-circles": "ring", "annulus": "ring",
  "वृत्ताकार-रास्ता": "ring", "circular-path": "ring",
  "capsule-solid": "capsule", "gulab-jamun": "capsule",
  "cylinder-two-hemisphere": "capsule", "cylinder-2-hemisphere": "capsule",
  "cone-cone": "double-cone", "दो-शंकु": "double-cone",
  "square-minus-circle": "shaded-square-circle",
  "circle-minus-square": "shaded-square-circle",
  "shaded": "shaded-square-circle", "छायांकित": "shaded-square-circle",
  "rectangle-two-semicircle": "running-track",
  "rectangle-2-semicircle": "running-track", "track": "running-track",
  "secant": "circle-tangent", "छेदक": "circle-tangent",
  "quadrant": "circle-sector", "चतुर्थांश": "circle-sector",
  "arc": "circle-sector", "चाप": "circle-sector",
  "median": "geometry-figure", "altitude": "geometry-figure",
  "माध्यिका": "geometry-figure", "शीर्षलंब": "geometry-figure",
  "congruent-triangles": "similar-triangles",
  "सर्वांगसम": "similar-triangles",
  "point": "geometry-figure", "line": "geometry-figure",
  "ray": "geometry-figure", "किरण": "geometry-figure",
  "intersecting-lines": "parallel-lines",
  "perpendicular-lines": "parallel-lines",
  "transversal": "parallel-lines", "तिर्यक": "parallel-lines",
  "corresponding-angles": "parallel-lines",
  "alternate-angles": "parallel-lines", "co-interior": "parallel-lines",
  "linear-pair": "angle", "vertically-opposite": "angle",
  "complementary": "angle", "supplementary": "angle",
  "adjacent-angles": "angle", "angle-bisector": "angle",
  "perpendicular-bisector": "geometry-figure",
  "collinear": "geometry-figure", "midpoint": "geometry-figure",
  "rotational-symmetry": "symmetry-shape",
  "pictograph": "bar-graph", "चित्रालेख": "bar-graph",
  "cylinder-cone": "tent", "cone-cylinder-hemisphere": "composite-solid",
  "cone-cylinder-cone": "composite-solid",
  "frustum-cylinder": "composite-solid", "funnel": "composite-solid",
  "frustum-hemisphere": "composite-solid", "shuttlecock": "composite-solid",
  "frustum-cone": "composite-solid", "cylinder-cylinder": "composite-solid",
  "cube-hemisphere": "composite-solid",
  "cuboid-half-cylinder": "composite-solid",
  "cuboid-pyramid": "composite-solid", "cube-minus-hemisphere": "composite-solid",
  "cylinder-minus-cone": "composite-solid",
  "cylinder-minus-hemisphere": "composite-solid",
  "cuboid-cones": "composite-solid", "pen-stand": "composite-solid",
  "rectangle-semicircle": "composite-solid",
  "square-triangle": "composite-solid",
  "triangle-semicircle": "composite-solid",
  "square-four-quadrant": "shaded-square-circle",
  "triangle-three-sector": "shaded-square-circle",
  "cross-road": "custom-outline", "rectangular-path": "custom-outline",
  "आयताकार-रास्ता": "custom-outline",
  "समकोण-त्रिभुज": "right-triangle", "bar graph": "bar-graph",
  "number line": "number-line", "parallel lines": "parallel-lines",
};

export type FigureLang = "hi" | "en";
export interface FigureSpec {
  kind: FigureKind;
  // Figure par likhne wale naam/naap, kind ke hisaab se kram me.
  // Jaise circle: ["O", "7 सेमी"] (kendra, trijya) ya ["14 सेमी"] (vyaas).
  labels?: string[];
  // Graph/bar-graph ke liye bindu/oonchai; baaki me naap ke number.
  values?: number[];
  // Naya/anjaan type (Manish 22 Dec raat): teacher ko har figure
  // ke liye baat na karni pade. AI composite-solid me hisse de
  // (jaise khilona = ardhgola + belan, tambu = belan + shanku)
  // ya custom-outline me aakriti ke kone ke bindu (0-100) de —
  // aakriti usi varnan se banti hai, galat type kabhi nahi.
  parts?: { kind: FigureKind; labels?: string[] }[];
  points?: number[]; // custom-outline: x1,y1,x2,y2,... (0-100)
  description?: string; // aakriti ka saaf varnan (text me bhi rahe)
  // Aam geometry varnan (Manish 22 Dec raat): hisso ko jod kar
  // koi bhi figure — "A(10,15) B(90,15) C(75,85) D(20,85);
  // mid P A B; seg A-B; seg B-C dashed; arrow B-P;
  // circle O r35; angle A O B 140°; reflex B O D 140°"
  // Bindu nirdeshank 0-100, y upar ki ore.
  geo?: string;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** AI/bank se aaya figure spec saaf karo — galat ho to undefined,
 *  sawal bina figure ke chalega, bigda figure kabhi nahi chhapega. */
export function sanitizeFigure(raw: unknown): FigureSpec | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const d = raw as Record<string, unknown>;
  const rawKind0 = typeof d.kind === "string"
    ? d.kind.trim().toLowerCase().replace(/[\s_]+/g, "-") : "";
  // "cuboid-figure" -> cuboid, par "l-shape" ka shape na kate.
  const rawKind = rawKind0.length > 8
    ? rawKind0.replace(/-(figure|diagram|shape)$/, "") : rawKind0;
  const kind = FIGURE_KINDS.includes(rawKind as FigureKind)
    ? (rawKind as FigureKind)
    : FIGURE_ALIASES[rawKind] ?? FIGURE_ALIASES[rawKind.replace(/-/g, " ")] ?? null;
  if (!kind) return undefined;
  const labels = Array.isArray(d.labels)
    ? d.labels.filter((x): x is string => typeof x === "string")
        .map((x) => cleanDecimalNumbers(x.trim()).slice(0, 24)).filter(Boolean).slice(0, 8)
    : undefined;
  const values = Array.isArray(d.values)
    ? d.values.map((x) => Number(x)).filter((x) => Number.isFinite(x))
        .slice(0, 12)
    : undefined;
  if (labels?.some((l) => /[<>{}]|__|TODO/i.test(l))) return undefined;
  const parts = Array.isArray(d.parts)
    ? d.parts.slice(0, 4).map((rawPart): { kind: FigureKind; labels?: string[] } | null => {
        if (!rawPart || typeof rawPart !== "object") return null;
        const pd = rawPart as Record<string, unknown>;
        const pk = typeof pd.kind === "string"
          ? pd.kind.trim().toLowerCase().replace(/[\s_]+/g, "-") : "";
        const partKind = FIGURE_KINDS.includes(pk as FigureKind)
          ? (pk as FigureKind)
          : FIGURE_ALIASES[pk] ?? FIGURE_ALIASES[pk.replace(/-/g, " ")] ?? null;
        if (!partKind || partKind === "composite-solid"
          || partKind === "custom-outline") return null;
        const pl = Array.isArray(pd.labels)
          ? pd.labels.filter((x): x is string => typeof x === "string")
              .map((x) => cleanDecimalNumbers(x.trim()).slice(0, 24))
              .filter(Boolean).slice(0, 4) : undefined;
        return { kind: partKind, ...(pl?.length ? { labels: pl } : {}) };
      }).filter((x): x is { kind: FigureKind; labels?: string[] } => !!x)
    : undefined;
  const points = Array.isArray(d.points)
    ? d.points.map((x) => Number(x))
        .filter((x) => Number.isFinite(x) && x >= 0 && x <= 100).slice(0, 24)
    : undefined;
  const description = typeof d.description === "string"
    ? d.description.trim().slice(0, 200) : "";
  // custom-outline bina sahi bindu ke galat aakriti banegi — aisi
  // figure chhodo, sawal varnan ke saath chalega, rukega nahi.
  if (kind === "custom-outline" && (!points || points.length < 6
    || points.length % 2 !== 0)) return undefined;
  if (kind === "composite-solid" && !parts?.length) return undefined;
  // Scale figure ka purana/bigda roop (CL03 DPP 3): labels
  // ["P(2cm)", "Q(6cm)"] aur values khaali — point scale ke
  // upar-neeche alag likha aata tha, nishan par nahi. Label se
  // bindu naam + nishan ank nikaal kar sahi values banao, taaki
  // point scale ke nishan par dot ke saath bane (23 Dec).
  let rulerLabels = labels;
  let rulerValues = values;
  if (kind === "ruler" && labels?.length) {
    const parsed = labels.map((l) =>
      l.match(/^\s*([A-Za-z])\s*\(?\s*(\d+(?:\.\d+)?)\s*(?:cm|सेमी)?\s*\)?\s*$/));
    if (parsed.length >= 2 && parsed[0] && parsed[1]
      && Number(parsed[1][2]) > Number(parsed[0][2])) {
      rulerLabels = [parsed[0][1].toUpperCase(), parsed[1][1].toUpperCase(),
        ...labels.slice(2)];
      rulerValues = [Math.max(10, Math.ceil(Number(parsed[1][2]))),
        Number(parsed[0][2]), Number(parsed[1][2])];
    } else if (values && values.length >= 3) {
      // Values sahi hain to label se "(2cm)" wala hissa hatao —
      // naap nishan se padha jayega, label me jawab nahi.
      rulerLabels = labels.map((l) =>
        l.replace(/\s*\(\s*\d+(?:\.\d+)?\s*(?:cm|सेमी)?\s*\)\s*$/, "").trim());
    }
  }
  const geo = typeof d.geo === "string" ? d.geo.trim().slice(0, 600) : "";
  if (kind === "geometry-figure" && !parseGeo(geo)) return undefined;
  return { kind,
    ...((rulerLabels ?? labels)?.length ? { labels: rulerLabels ?? labels } : {}),
    ...((rulerValues ?? values)?.length ? { values: rulerValues ?? values } : {}),
    ...(parts?.length ? { parts } : {}),
    ...(points?.length ? { points } : {}),
    ...(description ? { description } : {}),
    ...(geo ? { geo } : {}) };
}

// English paper me figure par Hindi naap kabhi nahi (Batch 2,
// Problem 6): label ka English roop (सेमी -> cm, मीटर -> metres).
// Anuvaad pakka na bane to sirf number/ikayi rakho, Hindi akshar nahi.
const FIGURE_UNIT_EN: Record<string, string> = {
  "सेमी": "cm", "सेंटीमीटर": "cm", "मीटर": "metres", "मी": "m",
  "किमी": "km", "किलोमीटर": "km", "मिमी": "mm", "किग्रा": "kg",
  "ग्राम": "grams", "लीटर": "litres", "वर्ग सेमी": "cm²", "घन सेमी": "cm³",
  "वर्ग मीटर": "m²", "घन मीटर": "m³", "त्रिज्या": "radius",
  "व्यास": "diameter", "ऊँचाई": "height", "लंबाई": "length",
  "चौड़ाई": "width", "भुजा": "side", "कर्ण": "hypotenuse",
  "आधार": "base", "कोण": "angle", "केंद्र": "centre",
};
export function localizeFigureLabel(label: string, lang: FigureLang): string {
  // Figure ke naap label me bhi lambe dashamlav gol (22 Dec 2026) —
  // purana bank figure bhi saaf chhapega.
  label = cleanDecimalNumbers(label);
  if (lang !== "en" || !/[\u0900-\u097f]/.test(label)) return label;
  let out = label;
  for (const [hi, en] of Object.entries(FIGURE_UNIT_EN)
    .sort((a, b) => b[0].length - a[0].length))
    out = out.split(hi).join(en);
  if (/[\u0900-\u097f]/.test(out)) {
    // Bacha Hindi shabd hata do — number aur English ikayi hi rahe.
    out = out.replace(/[\u0900-\u097f]+/g, " ").replace(/\s+/g, " ").trim();
  }
  return out;
}
export function localizeFigure(
  fig: FigureSpec | undefined, lang: FigureLang,
): FigureSpec | undefined {
  if (!fig || lang !== "en") return fig;
  return { ...fig, labels: fig.labels?.map((l) => localizeFigureLabel(l, lang)),
    parts: fig.parts?.map((part) => ({ ...part,
      labels: part.labels?.map((l) => localizeFigureLabel(l, lang)) })) };
}


// Figure ka niyam (Manish 22 Dec 2026, baat karke tay): figure sirf
// wahi aaye jahan sawal figure ke bina bane hi na — kon naapna,
// aakriti me chhupa hissa, graph/chart padhna, ghadi/chanda/scale,
// source photo/PDF wali figure. Jahan saara data sawal ke text me
// hai (jaise tribhujakar khet aadhaar 45 meter, unchai 27 meter;
// kamra unchai 4.5, lambai+chaudai yog 11) wahan figure sajawat hai,
// ulta confuse karti hai — woh nahi chhapegi. Figure wale sawal
// band bilkul nahi hain: zaroorat wali figure har class me rahegi.
const VISUAL_KINDS = new Set<FigureKind>([
  "protractor", "angle", "parallel-lines", "clock", "ruler",
  "set-square", "compass", "fraction-bar", "grid", "graph",
  "bar-graph", "number-line", "net", "combined-solid",
  // Geometry/trig figure bina sawal bane hi na: jeeva/sparsh
  // rekha/vritt-kon ki banawat, samroop jodi, unchai-doori ka
  // drishya, nirdeshank bindu, sammiti rekha aakriti par.
  "circle-chord", "circle-tangent", "circle-angle",
  "similar-triangles", "height-distance",
  "coordinate-distance", "symmetry-shape", "hand-fan",
  "cone-hemisphere", "geometry-figure",
  "sphere-in-cylinder", "hollow-hemisphere-bowl",
  "cylinder-hemisphere", "cube-cylinder-cone",
]);
const FIGURE_WORD = /आकृति|चित्र|ग्राफ़|ग्राफ|figure|diagram|graph|chart/i;
// Aisi baat jo figure ke bina samajh hi na aaye: chhaya hua hissa,
// kata/joda hua hissa, jaal (net), upar/saamne se dikhai, parat,
// modna, sammiti rekha aakriti par, naap kar batao, pehchano.
const NEEDS_FIGURE = /जुड़े हुए ठोस|संयुक्त ठोस|दो ठोस|खोखला|छायांकित|छाया हुआ|रंगा हुआ भाग|काटकर|काटा गया|जोड़कर बनाई|जाल \(net\)|net\b|ऊपर से|सामने से|बगल से|दृश्य|परत|मोड़ने पर|मोड़कर|सममिति रेखा|परावर्तन|नापकर|नाप कर|पढ़कर बताइ|पढ़िए|पहचानिए|गिनकर बताइ|रचना कीजिए|बनाकर दिखाइए|shaded|cut out|fold|combined solid|joined solids|hollow|reflection|lines? of symmetry|read the|measure the|identify|construct|draw the|front view|top view|side view/i;

export function stripFigureWords(text: string): string {
  if (!text) return text ?? "";
  return text
    // Figure hatne par tukda na bache (Batch A point 12):
    // "नीचे दी गई आकृति में", "आकृति के अनुसार", beech me
    // "दिखाया गया है" — sab saaf, sawal apne aap me poora.
    .replace(/नीचे\s+(दी गई|दिखाई गई|दर्शाई गई)\s+(आकृति|चित्र)\s+में\s+/g, "")
    .replace(/(दी गई|दिखाई गई|दर्शाई गई)\s+(आकृति|चित्र)\s+में\s+/g, "")
    .replace(/(आकृति|चित्र)\s+(के अनुसार|में दिखाए अनुसार|देखकर|से)\s*,?\s*/g, "")
    .replace(/\s*,?\s*(जैसा कि\s+)?(आकृति|चित्र)\s+में\s+(दिखाया|दर्शाया|दिया)\s+गया\s+है/g, "")
    .replace(/\s+(दिखाया|दर्शाया)\s+गया\s+है(?=[।.])/g, " है")
    .replace(/\s+(दिखाए|दर्शाए)\s+गए\s+हैं(?=[।.])/g, " हैं")
    .replace(/(दिखाया|दर्शाया)\s+गया\s+/g, "")
    .replace(/(दिखाए|दर्शाए)\s+गए\s+/g, "")
    .replace(/\b(as\s+)?shown\s+in\s+the\s+figure\s+below\b\s*,?\s*/gi, "")
    .replace(/\bin\s+the\s+figure\s+below\b\s*,?\s*/gi, "")
    .replace(/\bthe\s+figure\s+below\s+shows\s+(a|an|the)\s+/gi,
      (_m, a) => a.toLowerCase() === "the" ? "The " : "A ")
    .replace(/\s+is\s+shown\s+in\s+the\s+figure\b/gi, " is")
    .replace(/\s+are\s+shown\s+in\s+the\s+figure\b/gi, " are")
    // "आकृति में दर्शाए गए घनाभ का..." (Manish 22 Dec raat, sawal
    // 18): figure hati to ye tukda bhi hate, sawal saaf bane —
    // "एक घनाभ का कुल पृष्ठीय क्षेत्रफल..." jaisa.
    .replace(/आकृति में\s+(दर्शाए गए|दिखाए गए|दिए गए|दर्शाया गया|दिखाया गया|दिया गया)\s+/g, "")
    .replace(/चित्र में\s+(दर्शाए गए|दिखाए गए|दिए गए|दर्शाया गया|दिखाया गया|दिया गया)\s+/g, "")
    .replace(/^आकृति में\s+/, "")
    .replace(/^आकृति के\s+/, "")
    .replace(/^आकृति की\s+/, "")
    .replace(/^चित्र में\s+/, "")
    .replace(/\s*आकृति में (दिखाया|दिया|दर्शाया) गया है[।.]?/g, "")
    .replace(/\s*चित्र में (दिखाया|दिया|दर्शाया) गया है[।.]?/g, "")
    .replace(/\s+आकृति में\s+/g, " ")
    .replace(/\s+चित्र में\s+/g, " ")
    .replace(/^In the figure,?\s+/i, "")
    .replace(/^The figure shows\s+(a|an|the)\s+/i, (_m, a) =>
      a.toLowerCase() === "the" ? "The " : "A ")
    .replace(/\b(shown|given|drawn) in the figure\s+/gi, "")
    .replace(/\s+shown in the figure/gi, "")
    .replace(/\s+in the figure/gi, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/** Sawal ko figure chahiye ya nahi. sourceFigure=true matlab sawal
 *  teacher ke photo/PDF se bana hai — par isse har figure pakki
 *  nahi hoti (Manish 22 Dec raat, sawal 18: PDF se bane sawal me
 *  ghanaabh ki sajawat figure aa gayi, saara data text me tha).
 *  Source type ki figure tabhi rahegi jab sawal ko sach me
 *  chahiye ho — visual type, figure me chhupa naap, ya text
 *  figure ke bina adhoora. Sajawat har raste se hategei. */
export function figureNeeded(
  q: { textHi?: string; textEn?: string; figure?: FigureSpec },
  sourceFigure = false,
): boolean {
  void sourceFigure;
  if (!q.figure) return false;
  if (VISUAL_KINDS.has(q.figure.kind)) return true;
  const text = `${q.textHi ?? ""} ${q.textEn ?? ""}`;
  // Figure ke label me aisa naap jo sawal ke text me hai hi nahi —
  // woh data figure me chhupa hai, figure hataya to sawal adhoora
  // ho jayega. Aisi figure zaroorat wali hai (Batch C, point 19).
  // Jo naap text me pehle se hai woh sajawat hai, woh nahi bachegi.
  const labelNums = [...(q.figure.labels ?? []),
    ...(q.figure.parts ?? []).flatMap((part) => part.labels ?? [])]
    .flatMap((l) => [...l.matchAll(/\d+(?:\.\d+)?/g)].map((m) => m[0]));
  if (labelNums.some((n) => !new RegExp(`(^|[^0-9.])${n.replace(".", "\\.")}([^0-9.]|$)`).test(text)))
    return true;
  if (NEEDS_FIGURE.test(text)) return true;
  // Figure hatane ke baad bhi text figure ki baat kare to sawal
  // tootta hai — aisi figure rakho, sawal kabhi adhoora na chhape.
  const cleaned = `${stripFigureWords(q.textHi ?? "")} ${stripFigureWords(q.textEn ?? "")}`;
  if (FIGURE_WORD.test(cleaned)) return true;
  return false;
}

/** Bina-zaroorat figure hatao aur text se "आकृति में" jaisi baat
 *  saaf karo, taaki sawal apne aap me poora rahe. */
export function applyFigureRule<T extends {
  textHi: string; textEn?: string; figure?: FigureSpec;
}>(q: T, sourceFigure = false): T {
  if (!q.figure || figureNeeded(q, sourceFigure)) return q;
  return { ...q, figure: undefined,
    textHi: stripFigureWords(q.textHi),
    ...(q.textEn ? { textEn: stripFigureWords(q.textEn) } : {}) };
}

/** Bank se chunte samay source/PDF type ke zaroorat-wale figure
 *  sawal ko jagah do (Manish 22 Dec raat: PDF me figure type tha,
 *  DPP me us type ka ek bhi sawal nahi aaya — bank me the bhi to
 *  chayan me peeche reh gaye). Zyada se zyada max figure sawal
 *  aage aayein, baaki kram waisa hi — poora paper figure se
 *  bharna bhi nahi hai. */
export function prioritizeFigureQuestions<T extends {
  textHi?: string; textEn?: string; figure?: FigureSpec;
}>(pool: T[], max = 3): T[] {
  const fig = pool.filter((q) => q.figure && figureNeeded(q)).slice(0, max);
  if (!fig.length) return pool;
  const rest = pool.filter((q) => !fig.includes(q));
  const out: T[] = [];
  let fi = 0;
  rest.forEach((q, i) => {
    out.push(q);
    if ((i + 1) % 6 === 0 && fi < fig.length) out.push(fig[fi++]);
  });
  while (fi < fig.length) out.splice(Math.min(out.length, 2 + fi * 6), 0, fig[fi++]);
  return out;
}

const S = `fill="none" stroke="#111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
const SD = `fill="none" stroke="#111" stroke-width="1.2" stroke-dasharray="4 3"`;
const T = `font-size="12" fill="#111" font-family="'Noto Sans Devanagari','Nirmala UI',system-ui,sans-serif"`;
const txt = (x: number, y: number, s: string, anchor = "middle") =>
  s ? `<text x="${x}" y="${y}" text-anchor="${anchor}" ${T}>${esc(s)}</text>` : "";
const dot = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#111"/>`;


export interface GeoSpec {
  pts: Map<string, [number, number]>;
  segs: { a: string; b: string; dashed?: boolean; arrow?: boolean }[];
  circles: { c: string; r: number }[];
  angles: { a: string; v: string; b: string; label: string; reflex?: boolean }[];
}
/** Aam geometry varnan padho — galat ho to null, galat aakriti
 *  kabhi nahi chhapegi, sawal varnan ke saath chalega. */
export function parseGeo(geo: string | undefined): GeoSpec | null {
  if (!geo) return null;
  const pts = new Map<string, [number, number]>();
  const segs: GeoSpec["segs"] = [], circles: GeoSpec["circles"] = [],
    angles: GeoSpec["angles"] = [];
  const mids: [string, string, string][] = [];
  for (const rawPart of geo.split(";")) {
    const part = rawPart.trim();
    if (!part) continue;
    let m: RegExpMatchArray | null;
    if ((m = part.match(/^(?:seg|line)\s+([A-Za-z][A-Za-z0-9']?)-([A-Za-z][A-Za-z0-9']?)(\s+dashed)?$/i)))
      segs.push({ a: m[1], b: m[2], dashed: !!m[3] });
    else if ((m = part.match(/^arrow\s+([A-Za-z][A-Za-z0-9']?)-([A-Za-z][A-Za-z0-9']?)$/i)))
      segs.push({ a: m[1], b: m[2], arrow: true });
    else if ((m = part.match(/^circle\s+([A-Za-z][A-Za-z0-9']?)\s+r\s*(\d+(?:\.\d+)?)$/i)))
      circles.push({ c: m[1], r: Number(m[2]) });
    else if ((m = part.match(/^(reflex\s+)?angle\s+([A-Za-z][A-Za-z0-9']?)\s+([A-Za-z][A-Za-z0-9']?)\s+([A-Za-z][A-Za-z0-9']?)(?:\s+(.+))?$/i)))
      angles.push({ reflex: !!m[1], a: m[2], v: m[3], b: m[4],
        label: (m[5] ?? "").trim().slice(0, 12) });
    else if ((m = part.match(/^mid\s+([A-Za-z][A-Za-z0-9']?)\s+([A-Za-z][A-Za-z0-9']?)\s+([A-Za-z][A-Za-z0-9']?)$/i)))
      mids.push([m[1], m[2], m[3]]);
    else {
      // Bindu suchi: A(10,15) B(90,15) ...
      const found = [...part.matchAll(/([A-Za-z][A-Za-z0-9']?)\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*\)/g)];
      if (!found.length) return null;
      for (const f of found) {
        const x = Number(f[2]), y = Number(f[3]);
        if (x < 0 || x > 100 || y < 0 || y > 100) return null;
        pts.set(f[1], [x, y]);
      }
    }
  }
  for (const [name, a, b] of mids) {
    const pa = pts.get(a), pb = pts.get(b);
    if (!pa || !pb) return null;
    pts.set(name, [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2]);
  }
  if (pts.size < 2 || pts.size > 16) return null;
  const ok = (n: string) => pts.has(n);
  if (segs.some((sg) => !ok(sg.a) || !ok(sg.b))) return null;
  if (circles.some((c) => !ok(c.c) || c.r <= 0 || c.r > 60)) return null;
  if (angles.some((a) => !ok(a.a) || !ok(a.v) || !ok(a.b))) return null;
  if (!segs.length && !circles.length) return null;
  return { pts, segs, circles, angles };
}

/** Figure ka SVG (220x150 box). Ink kam, saaf rekha, naap label ke saath. */
export function figureSvg(fig: FigureSpec | undefined, lang: FigureLang = "hi"): string {
  if (!fig) return "";
  const L = (fig.labels ?? []).map((l) => localizeFigureLabel(l, lang));
  const V = fig.values ?? [];
  let body = "";
  switch (fig.kind) {
    case "circle": {
      // labels: [kendra naam, trijya naap] ya [vyaas naap]
      const centre = L[0] && !/\d/.test(L[0]) ? L[0] : "O";
      const radiusLabel = L.find((x) => /\d/.test(x)) ?? "";
      body = `<circle cx="110" cy="72" r="52" ${S}/>${dot(110, 72)}
        <line x1="110" y1="72" x2="147" y2="35" ${S}/>${dot(147, 35)}
        ${txt(102, 66, centre)}${txt(140, 48, radiusLabel)}`;
      break;
    }
    case "triangle": {
      body = `<polygon points="110,18 34,126 186,126" ${S}/>
        ${txt(110, 14, L[0] ?? "A")}${txt(26, 140, L[1] ?? "B")}${txt(194, 140, L[2] ?? "C")}
        ${txt(58, 74, L[3] ?? "")}${txt(164, 74, L[4] ?? "")}${txt(110, 142, L[5] ?? "")}`;
      break;
    }
    case "right-triangle": {
      body = `<polygon points="52,22 52,126 178,126" ${S}/>
        <polyline points="52,110 68,110 68,126" ${S}/>
        ${txt(44, 20, L[0] ?? "A")}${txt(44, 140, L[1] ?? "B")}${txt(188, 140, L[2] ?? "C")}
        ${txt(34, 78, L[3] ?? "")}${txt(115, 142, L[4] ?? "")}${txt(128, 66, L[5] ?? "")}`;
      break;
    }
    case "rectangle": case "square": {
      const sq = fig.kind === "square";
      const x = sq ? 62 : 34, w = sq ? 96 : 152;
      body = `<rect x="${x}" y="30" width="${w}" height="92" ${S}/>
        ${txt(x - 4, 26, L[0] ?? "A", "end")}${txt(x + w + 4, 26, L[1] ?? "B", "start")}
        ${txt(x + w + 4, 138, L[2] ?? "C", "start")}${txt(x - 4, 138, L[3] ?? "D", "end")}
        ${txt(110, 140, L[4] ?? "")}${txt(x + w + 22, 80, L[5] ?? "")}`;
      break;
    }
    case "cube": case "cuboid": {
      const dx = fig.kind === "cube" ? 34 : 40, dy = 26;
      const x = 46, y = 48, w = fig.kind === "cube" ? 92 : 118, h = 78;
      body = `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${S}/>
        <rect x="${x + dx}" y="${y - dy}" width="${w}" height="${h}" ${S}/>
        <line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y - dy}" ${S}/>
        <line x1="${x + w}" y1="${y}" x2="${x + w + dx}" y2="${y - dy}" ${S}/>
        <line x1="${x + w}" y1="${y + h}" x2="${x + w + dx}" y2="${y + h - dy}" ${S}/>
        <line x1="${x}" y1="${y + h}" x2="${x + dx}" y2="${y + h - dy}" ${SD}/>
        ${txt(x + w / 2, y + h + 16, L[0] ?? "")}${txt(Math.min(x + w + dx + 16, 202), y + h / 2, L[1] ?? "")}
        ${txt(x + w + dx / 2 + 8, y + h - dy / 2 + 14, L[2] ?? "")}`;
      break;
    }
    case "cylinder": {
      body = `<ellipse cx="110" cy="30" rx="56" ry="16" ${S}/>
        <line x1="54" y1="30" x2="54" y2="118" ${S}/><line x1="166" y1="30" x2="166" y2="118" ${S}/>
        <path d="M54 118 A56 16 0 0 0 166 118" ${S}/>
        <path d="M54 118 A56 16 0 0 1 166 118" ${SD}/>
        <line x1="110" y1="30" x2="166" y2="30" ${SD}/>${dot(110, 30)}
        ${txt(138, 24, L[0] ?? "")}${txt(184, 78, L[1] ?? "")}`;
      break;
    }
    case "cone": {
      body = `<polygon points="110,16 52,118 168,118" ${S}/>
        <path d="M52 118 A58 15 0 0 0 168 118" ${S}/>
        <path d="M52 118 A58 15 0 0 1 168 118" ${SD}/>
        <line x1="110" y1="16" x2="110" y2="118" ${SD}/>
        ${txt(124, 72, L[0] ?? "")}${txt(110, 142, L[1] ?? "")}${txt(146, 62, L[2] ?? "")}`;
      break;
    }
    case "sphere": {
      body = `<circle cx="110" cy="72" r="54" ${S}/>
        <ellipse cx="110" cy="72" rx="54" ry="16" ${SD}/>
        <line x1="110" y1="72" x2="148" y2="34" ${S}/>${dot(110, 72)}
        ${txt(102, 66, L[0] && !/\d/.test(L[0]) ? L[0] : "O")}
        ${txt(142, 48, L.find((x) => /\d/.test(x)) ?? "")}`;
      break;
    }
    case "graph": {
      // values: x1,y1,x2,y2,... bindu; na hon to aam rekha
      const pts: [number, number][] = [];
      for (let i = 0; i + 1 < V.length && pts.length < 6; i += 2) pts.push([V[i], V[i + 1]]);
      const use = pts.length >= 2 ? pts : [[0, 1], [2, 3], [4, 5]] as [number, number][];
      const maxX = Math.max(5, ...use.map((p) => p[0])) + 1;
      const maxY = Math.max(5, ...use.map((p) => p[1])) + 1;
      const px = (x: number) => 34 + (x / maxX) * 168;
      const py = (y: number) => 128 - (y / maxY) * 104;
      body = `<line x1="34" y1="14" x2="34" y2="128" ${S}/><line x1="34" y1="128" x2="206" y2="128" ${S}/>
        <polyline points="${use.map((p) => `${px(p[0])},${py(p[1])}`).join(" ")}" ${S}/>
        ${use.map((p) => dot(px(p[0]), py(p[1]))).join("")}
        ${txt(24, 18, L[0] ?? "y")}${txt(208, 142, L[1] ?? "x")}${txt(24, 142, "O")}
        ${use.map((p, i) => txt(px(p[0]) + 12, py(p[1]) - 6, L[2 + i] ?? `(${p[0]},${p[1]})`)).join("")}`;
      break;
    }
    case "parallel-lines": {
      body = `<line x1="24" y1="48" x2="196" y2="48" ${S}/><line x1="24" y1="104" x2="196" y2="104" ${S}/>
        <line x1="76" y1="16" x2="132" y2="136" ${S}/>
        <polyline points="86,48 92,40 100,40" ${S}/><polyline points="110,104 116,96 124,96" ${S}/>
        ${txt(58, 42, L[0] ?? "")}${txt(146, 98, L[1] ?? "")}${txt(196, 42, L[2] ?? "")}`;
      break;
    }
    case "trapezium": {
      body = `<polygon points="66,34 154,34 190,122 30,122" ${S}/>
        <line x1="66" y1="34" x2="66" y2="122" ${SD}/>
        ${txt(110, 28, L[0] ?? "")}${txt(110, 140, L[1] ?? "")}${txt(48, 82, L[2] ?? "")}`;
      break;
    }
    case "number-line": {
      const vals = V.length ? V.slice(0, 7) : [-3, -2, -1, 0, 1, 2, 3];
      const min = Math.min(...vals), max = Math.max(...vals);
      const px = (x: number) => 24 + ((x - min) / Math.max(1, max - min)) * 172;
      body = `<line x1="16" y1="76" x2="206" y2="76" ${S}/>
        ${vals.map((v) => `<line x1="${px(v)}" y1="68" x2="${px(v)}" y2="84" ${S}/>${txt(px(v), 102, String(v))}`).join("")}
        ${L[0] ? dot(px(Number(L[0]) || 0), 76) : ""}`;
      break;
    }
    case "bar-graph": {
      const vals = (V.length ? V : [4, 7, 5, 9]).slice(0, 6);
      const max = Math.max(...vals, 1);
      const bw = Math.min(30, 160 / vals.length);
      body = `<line x1="30" y1="14" x2="30" y2="128" ${S}/><line x1="30" y1="128" x2="206" y2="128" ${S}/>
        ${vals.map((v, i) => {
          const h = (v / max) * 100, x = 42 + i * (bw + 12);
          return `<rect x="${x}" y="${128 - h}" width="${bw}" height="${h}" ${S}/>
            ${txt(x + bw / 2, 122 - h, String(v))}${txt(x + bw / 2, 142, L[i] ?? "")}`;
        }).join("")}`;
      break;
    }
    case "protractor": {
      // Chanda (Manish 21 Dec raat, user ke Angles page wali figure):
      // aadha gola, degree ke nishan 0-180, beech me kon ki rekha.
      // values[0] = kon degree me; labels[0] = naap ("50°"), [1] = O.
      const deg = Math.min(175, Math.max(5,
        V[0] ?? (parseFloat(L[0] ?? "") || 50)));
      const cx = 110, cy = 122, R = 88;
      const pt = (a: number, r: number): [number, number] =>
        [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)];
      const ticks: string[] = [];
      for (let a = 0; a <= 180; a += 10) {
        const long = a % 30 === 0;
        const [x1, y1] = pt(a, R), [x2, y2] = pt(a, R - (long ? 12 : 7));
        ticks.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" ${S}/>`);
        if (long) {
          const [nx, ny] = pt(a, R - 22);
          ticks.push(`<text x="${nx.toFixed(1)}" y="${(ny + 3).toFixed(1)}" text-anchor="middle" font-size="9" fill="#111" font-family="'Noto Sans Devanagari',system-ui,sans-serif">${a}</text>`);
        }
      }
      const [rx, ry] = pt(deg, R + 8);
      const [ax, ay] = pt(deg, 34);
      const label = L[0] && /\d/.test(L[0]) ? L[0] : `${deg}°`;
      const [lx, ly] = pt(deg / 2, 52);
      body = `<path d="M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy}" ${S}/>
        <path d="M${cx - 62} ${cy} A62 62 0 0 1 ${cx + 62} ${cy}" ${SD}/>
        <line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" ${S}/>
        ${ticks.join("")}
        <line x1="${cx}" y1="${cy}" x2="${cx + R + 8}" y2="${cy}" ${S}/>
        <line x1="${cx}" y1="${cy}" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" ${S}/>
        <path d="M${cx + 34} ${cy} A34 34 0 0 0 ${ax.toFixed(1)} ${ay.toFixed(1)}" ${S}/>
        ${dot(cx, cy)}${txt(cx, cy + 16, L[1] && !/\d/.test(L[1]) ? L[1] : "O")}
        ${txt(lx, ly + 4, label)}`;
      break;
    }
    case "angle": {
      const deg = Math.min(175, Math.max(5,
        V[0] ?? (parseFloat(L[0] ?? "") || 50)));
      const vx = 62, vy = 122;
      const rad = deg * Math.PI / 180;
      const ex = vx + 118 * Math.cos(rad), ey = vy - 118 * Math.sin(rad);
      const label = L[0] && /\d/.test(L[0]) ? L[0] : `${deg}°`;
      body = `<line x1="${vx}" y1="${vy}" x2="196" y2="${vy}" ${S}/>
        <line x1="${vx}" y1="${vy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" ${S}/>
        <path d="M${vx + 36} ${vy} A36 36 0 0 0 ${(vx + 36 * Math.cos(rad)).toFixed(1)} ${(vy - 36 * Math.sin(rad)).toFixed(1)}" ${S}/>
        ${dot(vx, vy)}${txt(vx - 8, vy + 14, L[1] && !/\d/.test(L[1]) ? L[1] : "O")}
        ${txt(vx + 54 * Math.cos(rad / 2), vy - 54 * Math.sin(rad / 2) + 4, label)}`;
      break;
    }
    case "semicircle": {
      body = `<path d="M34 112 A76 76 0 0 1 186 112" ${S}/>
        <line x1="34" y1="112" x2="186" y2="112" ${S}/>
        <line x1="110" y1="112" x2="164" y2="58" ${S}/>${dot(110, 112)}
        ${txt(102, 128, L[0] && !/\d/.test(L[0]) ? L[0] : "O")}
        ${txt(146, 76, L.find((x) => /\d/.test(x)) ?? "")}`;
      break;
    }
    case "clock": {
      const hh = ((V[0] ?? 3) % 12 + 12) % 12, mm = Math.min(59, Math.max(0, V[1] ?? 0));
      const hand = (a: number, r: number) =>
        `${(110 + r * Math.sin(a * Math.PI / 180)).toFixed(1)},${(74 - r * Math.cos(a * Math.PI / 180)).toFixed(1)}`;
      const ticks = Array.from({ length: 12 }, (_, i) => {
        const a = i * 30, [x1, y1] = hand(a, 54).split(","), [x2, y2] = hand(a, 47).split(",");
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${S}/>`;
      }).join("");
      body = `<circle cx="110" cy="74" r="56" ${S}/>${ticks}
        <line x1="110" y1="74" x2="${hand(hh * 30 + mm / 2, 32).replace(",", '" y2="')}" ${S}/>
        <line x1="110" y1="74" x2="${hand(mm * 6, 46).replace(",", '" y2="')}" ${S}/>
        ${dot(110, 74)}
        ${txt(110, 30, "12")}${txt(158, 78, "3")}${txt(110, 126, "6")}${txt(62, 78, "9")}
        ${txt(110, 146, L[0] ?? "")}`;
      break;
    }
    case "ruler": {
      // Scale par naap (Class 3 Geometry, page 173 jaisa):
      // values [kul cm, segment shuru nishan, segment ant
      // nishan], labels [shuru bindu naam, ant bindu naam].
      // Segment scale ke upar sahi nishano par banta hai, taaki
      // bachcha naap kar lambai khud nikale — jawab figure par
      // kabhi nahi chhapta.
      const cm = Math.min(15, Math.max(5, Math.round(V[0] ?? 10)));
      // Kinare se andar rakho taaki 0 aur 10 ank kate/chipke na
      // dikhein (CL03 DPP 3, 23 Dec).
      const x0 = 30, w = 160, step = w / cm;
      const hasSeg = Number.isFinite(V[1]) && Number.isFinite(V[2])
        && V[2] > V[1] && V[1] >= 0 && V[2] <= cm;
      const seg = hasSeg ? (() => {
        const sx = x0 + V[1] * step, ex = x0 + V[2] * step;
        // Point scale ke nishan par dot ke saath — upar-neeche
        // alag likha naam nahi (23 Dec). Naam dot ke theek upar.
        return `<line x1="${sx}" y1="34" x2="${ex}" y2="34" ${S}/>
          ${dot(sx, 34)}${dot(ex, 34)}${dot(sx, 56)}${dot(ex, 56)}
          <line x1="${sx}" y1="34" x2="${sx}" y2="56" ${SD}/>
          <line x1="${ex}" y1="34" x2="${ex}" y2="56" ${SD}/>
          ${txt(sx, 24, (L[0] ?? "A").replace(/\s*\([^)]*\)\s*$/, ""))}${txt(ex, 24, (L[1] ?? "B").replace(/\s*\([^)]*\)\s*$/, ""))}`;
      })() : "";
      body = `${seg}<rect x="${x0}" y="56" width="${w}" height="38" ${S}/>
        ${Array.from({ length: cm + 1 }, (_, i) =>
          `<line x1="${x0 + i * step}" y1="56" x2="${x0 + i * step}" y2="${i % 5 === 0 ? 74 : 66}" ${S}/>
           <text x="${x0 + i * step}" y="88" text-anchor="middle" font-size="10" fill="#111" font-family="'Noto Sans Devanagari','Nirmala UI',system-ui,sans-serif">${i}</text>`).join("")}
        ${hasSeg ? "" : txt(110, 46, L[0] ?? (lang === "en" ? "cm" : "सेमी"))}${txt(110, 122, hasSeg ? (L[2] ?? "") : (L[1] ?? ""))}`;
      break;
    }
    case "set-square": {
      body = `<polygon points="52,22 52,128 178,128" ${S}/>
        <polygon points="76,62 76,112 140,112" ${S}/>
        <polyline points="52,112 68,112 68,128" ${S}/>
        ${txt(40, 128, L[0] ?? "90°")}${txt(186, 128, L[1] ?? "30°")}${txt(44, 22, L[2] ?? "60°")}`;
      break;
    }
    case "compass": {
      body = `<circle cx="110" cy="24" r="6" ${S}/>
        <line x1="110" y1="30" x2="66" y2="126" ${S}/>
        <line x1="110" y1="30" x2="154" y2="126" ${S}/>
        <path d="M52 118 A76 76 0 0 0 168 118" ${SD}/>
        ${dot(66, 126)}${dot(154, 126)}
        ${txt(110, 144, L[0] ?? "")}${txt(178, 80, L[1] ?? "")}`;
      break;
    }
    case "fraction-bar": {
      const total = Math.min(12, Math.max(2, Math.round(V[1] ?? 4)));
      const shaded = Math.min(total, Math.max(0, Math.round(V[0] ?? 1)));
      const x0 = 30, w = 160 / total;
      body = `${Array.from({ length: total }, (_, i) =>
        `<rect x="${x0 + i * w}" y="52" width="${w}" height="42" ${S}/>
         ${i < shaded ? `<line x1="${x0 + i * w}" y1="94" x2="${x0 + (i + 1) * w}" y2="52" ${SD}/>` : ""}`).join("")}
        ${txt(110, 40, L[0] ?? "")}${txt(110, 118, L[1] ?? `${shaded}/${total}`)}`;
      break;
    }
    case "hemisphere": {
      body = `<path d="M34 104 A76 76 0 0 1 186 104" ${S}/>
        <ellipse cx="110" cy="104" rx="76" ry="17" ${S}/>
        <path d="M34 104 A76 17 0 0 1 186 104" ${SD}/>
        <line x1="110" y1="104" x2="164" y2="50" ${S}/>${dot(110, 104)}
        ${txt(102, 128, L[0] && !/\d/.test(L[0]) ? L[0] : "O")}
        ${txt(150, 66, L.find((x) => /\d/.test(x)) ?? "")}`;
      break;
    }
    case "frustum": {
      body = `<polygon points="76,34 144,34 172,116 48,116" ${S}/>
        <ellipse cx="110" cy="34" rx="34" ry="9" ${S}/>
        <path d="M48 116 A62 14 0 0 0 172 116" ${S}/>
        <path d="M48 116 A62 14 0 0 1 172 116" ${SD}/>
        <line x1="110" y1="34" x2="110" y2="116" ${SD}/>
        ${txt(110, 24, L[0] ?? "")}${txt(110, 142, L[1] ?? "")}${txt(182, 78, L[2] ?? "")}`;
      break;
    }
    case "pyramid": {
      body = `<polygon points="110,16 40,116 180,116" ${S}/>
        <polygon points="40,116 76,96 146,96 180,116" ${S}/>
        <line x1="110" y1="16" x2="76" y2="96" ${S}/>
        <line x1="110" y1="16" x2="146" y2="96" ${S}/>
        <line x1="110" y1="16" x2="110" y2="106" ${SD}/>
        ${txt(110, 142, L[0] ?? "")}${txt(126, 66, L[1] ?? "")}${txt(196, 110, L[2] ?? "")}`;
      break;
    }
    case "prism": {
      body = `<polygon points="52,116 52,44 118,44 118,116" ${S}/>
        <polygon points="52,44 84,24 150,24 118,44" ${S}/>
        <line x1="150" y1="24" x2="150" y2="96" ${S}/>
        <line x1="118" y1="116" x2="150" y2="96" ${S}/>
        <line x1="52" y1="116" x2="84" y2="96" ${SD}/>
        <line x1="84" y1="96" x2="150" y2="96" ${SD}/>
        ${txt(85, 136, L[0] ?? "")}${txt(38, 84, L[1] ?? "")}${txt(142, 116, L[2] ?? "")}`;
      break;
    }
    case "net": {
      // Ghanaabh/ghan ka jaal (net): beech kataar 4, upar-neeche 1-1.
      const cw = 42, ch = 34, x0 = 26, y0 = 58;
      const cell = (cx: number, cy: number) =>
        `<rect x="${x0 + cx * cw}" y="${y0 + cy * ch}" width="${cw}" height="${ch}" ${S}/>`;
      body = `${cell(0, 0)}${cell(1, 0)}${cell(2, 0)}${cell(3, 0)}
        ${cell(1, -1)}${cell(1, 1)}
        ${txt(x0 + cw * 1.5, y0 + ch + 18, L[0] ?? "")}
        ${txt(x0 + cw * 4 + 14, y0 + ch / 2 + 4, L[1] ?? "")}
        ${txt(110, 146, L[2] ?? "")}`;
      break;
    }
    case "combined-solid": {
      // Do jude thos: neeche ghanaabh, upar belan/shanku jaisa hissa.
      body = `<rect x="46" y="82" width="128" height="44" ${S}/>
        <line x1="46" y1="82" x2="74" y2="64" ${S}/>
        <line x1="174" y1="82" x2="202" y2="64" ${S}/>
        <line x1="74" y1="64" x2="202" y2="64" ${S}/>
        <line x1="202" y1="64" x2="202" y2="108" ${S}/>
        <line x1="174" y1="126" x2="202" y2="108" ${S}/>
        <path d="M84 64 L110 20 L136 64" ${S}/>
        <path d="M84 64 A26 7 0 0 0 136 64" ${S}/>
        ${txt(110, 144, L[0] ?? "")}${txt(150, 44, L[1] ?? "")}${txt(196, 96, L[2] ?? "")}`;
      break;
    }
    case "hollow-cylinder": {
      body = `<ellipse cx="110" cy="30" rx="58" ry="16" ${S}/>
        <ellipse cx="110" cy="30" rx="38" ry="10" ${S}/>
        <line x1="52" y1="30" x2="52" y2="118" ${S}/><line x1="168" y1="30" x2="168" y2="118" ${S}/>
        <line x1="72" y1="30" x2="72" y2="118" ${SD}/><line x1="148" y1="30" x2="148" y2="118" ${SD}/>
        <path d="M52 118 A58 16 0 0 0 168 118" ${S}/>
        ${txt(110, 20, L[0] ?? "")}${txt(110, 142, L[1] ?? "")}${txt(186, 78, L[2] ?? "")}`;
      break;
    }

    case "l-shaped-solid": {
      // L-aakar jude ghanabh (chitra 18.8 type): khada tukda +
      // leta tukda, falak ABCDEFA, saare kon samkon.
      // labels kram: [lambai, khada chaudai, beech unchai,
      // leta gehrai, leta unchai] — jaise 22, 2, 5, 8, 3.
      // Aayatan = lambai × [khada chaudai×(beech+leta unchai)
      //   + leta gehrai×leta unchai].
      const A=[36,30],B=[60,30],C=[60,80],D=[156,80],E=[156,110],F=[36,110];
      const ex=28, ey=-16;
      const sh=(pt:number[])=>[pt[0]+ex,pt[1]+ey];
      const poly=(pts:number[][])=>pts.map(q=>q.join(",")).join(" ");
      const ln=(a:number[],b:number[],st=S)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${st}/>`;
      body = `<polygon points="${poly([A,B,C,D,E,F])}" ${S}/>
        ${ln(A,sh(A))}${ln(B,sh(B))}${ln(C,sh(C))}${ln(D,sh(D))}${ln(E,sh(E))}
        ${ln(F,sh(F),SD)}
        ${ln(sh(A),sh(B))}${ln(sh(B),sh(C))}${ln(sh(C),sh(D))}${ln(sh(D),sh(E))}
        ${txt(A[0]-6,A[1]+4,"A","end")}${txt(B[0]+8,B[1]+14,"B")}
        ${txt(C[0]-8,C[1]+4,"C","end")}${txt(D[0]-4,D[1]-6,"D","end")}
        ${txt(E[0]-6,E[1]-4,"E","end")}${txt(F[0]-8,F[1]+12,"F","end")}
        ${txt(48,20,L[1] ?? "")}
        ${txt(30,58,L[2] ?? "","end")}
        ${txt(108,72,L[3] ?? "")}
        ${txt(162,99,L[4] ?? "","start")}
        ${txt(172,128,L[0] ?? "")}`;
      break;
    }
    case "stairs": {
      // Seedhi: teen seedhiyan, labels [chaudai, har seedhi unchai,
      // har seedhi gehrai].
      body = `<polyline points="36,118 36,88 76,88 76,60 116,60 116,32 156,32 156,118 36,118" ${S}/>
        <line x1="36" y1="118" x2="64" y2="102" ${SD}/>
        <line x1="156" y1="118" x2="184" y2="102" ${S}/>
        <line x1="156" y1="32" x2="184" y2="16" ${S}/>
        <polyline points="184,16 184,102" ${S}/>
        ${txt(110,136,L[0] ?? "")}${txt(42,80,L[1] ?? "","start")}
        ${txt(96,52,L[2] ?? "")}${txt(196,62,L[3] ?? "")}`;
      break;
    }
    case "tent": {
      // Tambu: neeche belan, upar shanku. labels [trijya/vyaas,
      // belan unchai, shanku unchai].
      body = `<polygon points="110,12 52,58 168,58" ${S}/>
        <path d="M52 58 A58 13 0 0 0 168 58" ${S}/>
        <line x1="52" y1="58" x2="52" y2="118" ${S}/>
        <line x1="168" y1="58" x2="168" y2="118" ${S}/>
        <path d="M52 118 A58 13 0 0 0 168 118" ${S}/>
        <path d="M52 118 A58 13 0 0 1 168 118" ${SD}/>
        <line x1="110" y1="12" x2="110" y2="58" ${SD}/>
        ${txt(110,142,L[0] ?? "")}${txt(184,92,L[1] ?? "")}
        ${txt(132,38,L[2] ?? "")}`;
      break;
    }
    case "toy": {
      // Khilona: ardhgola + belan (aam type). labels [trijya,
      // belan unchai].
      body = `<path d="M58 62 A52 52 0 0 1 162 62" ${S}/>
        <ellipse cx="110" cy="62" rx="52" ry="12" ${S}/>
        <line x1="58" y1="62" x2="58" y2="118" ${S}/>
        <line x1="162" y1="62" x2="162" y2="118" ${S}/>
        <path d="M58 118 A52 12 0 0 0 162 118" ${S}/>
        <line x1="110" y1="62" x2="146" y2="28" ${S}/>${dot(110,62)}
        ${txt(136,38,L[0] ?? "")}${txt(178,94,L[1] ?? "")}
        ${txt(110,142,L[2] ?? "")}`;
      break;
    }
    case "bucket": {
      // Balti (chhinnak, upar khuli): labels [upar trijya/vyaas,
      // neeche trijya/vyaas, unchai].
      body = `<ellipse cx="110" cy="30" rx="62" ry="14" ${S}/>
        <ellipse cx="110" cy="30" rx="50" ry="10" ${SD}/>
        <line x1="48" y1="30" x2="72" y2="116" ${S}/>
        <line x1="172" y1="30" x2="148" y2="116" ${S}/>
        <path d="M72 116 A38 10 0 0 0 148 116" ${S}/>
        <path d="M72 116 A38 10 0 0 1 148 116" ${SD}/>
        ${txt(110,20,L[0] ?? "")}${txt(110,140,L[1] ?? "")}
        ${txt(186,76,L[2] ?? "")}`;
      break;
    }
    case "hollow-sphere": {
      body = `<circle cx="110" cy="72" r="54" ${S}/>
        <circle cx="110" cy="72" r="38" ${SD}/>
        <line x1="110" y1="72" x2="148" y2="34" ${S}/>${dot(110,72)}
        ${txt(142,48,L[0] ?? "")}${txt(110,142,L[1] ?? "")}`;
      break;
    }
    case "composite-solid": {
      // Naya jude thos: AI diye hisse ek ke upar ek chhoti
      // aakriti me, har hisse ka naap saath. Galat badi aakriti
      // ki jagah saaf hisse dikhte hain.
      const parts = (fig.parts ?? []).slice(0, 4);
      const slotH = 124 / Math.max(1, parts.length);
      body = parts.map((part, i) => {
        const inner = figureSvg({ kind: part.kind, labels: part.labels }, lang)
          .replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
        const scale = Math.min(0.72, slotH / 96);
        const x = 110 - 110 * scale;
        const y = 2 + i * slotH - 12 * scale;
        return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})">${inner}</g>`;
      }).join("") + txt(110, 146, L[0] ?? "");
      break;
    }
    case "custom-outline": {
      // Anjaan aakriti: AI diye kone ke bindu (0-100) jod kar
      // wahi outline, naap label aas-paas.
      const pts: [number, number][] = [];
      const raw = fig.points ?? [];
      for (let i = 0; i + 1 < raw.length; i += 2)
        pts.push([30 + raw[i] * 1.6, 12 + raw[i + 1] * 1.18]);
      body = `<polygon points="${pts.map((q) => q.map((n) => n.toFixed(1)).join(",")).join(" ")}" ${S}/>
        ${pts.map((q) => dot(q[0], q[1])).join("")}
        ${L.map((l, i) => txt(30 + (i % 3) * 80, i < 3 ? 146 : 10, l)).join("")}`;
      break;
    }

    case "isosceles-triangle": case "equilateral-triangle": {
      // labels: [A,B,C, AB naap, AC naap, BC naap] — barabar
      // bhuja par chhota nishan, taaki prakar figure se dikhe.
      const eq = fig.kind === "equilateral-triangle";
      const tick = (x:number,y:number)=>`<line x1="${x-5}" y1="${y+4}" x2="${x+5}" y2="${y-4}" ${S}/>`;
      body = `<polygon points="110,20 42,126 178,126" ${S}/>
        ${tick(76,73)}${tick(144,73)}${eq ? tick(110,126) : ""}
        ${txt(110,14,L[0] ?? "A")}${txt(32,140,L[1] ?? "B")}${txt(188,140,L[2] ?? "C")}
        ${txt(56,74,L[3] ?? "")}${txt(166,74,L[4] ?? "")}${txt(110,142,L[5] ?? "")}`;
      break;
    }
    case "circle-chord": {
      // Jeeva AB, kendra O se lamb. labels [jeeva naap, trijya naap]
      body = `<circle cx="110" cy="72" r="54" ${S}/>
        <line x1="64" y1="42" x2="156" y2="42" ${S}/>
        <line x1="110" y1="72" x2="110" y2="42" ${SD}/>
        <polyline points="110,54 122,54 122,42" ${S}/>
        <line x1="110" y1="72" x2="156" y2="42" ${S}/>
        ${dot(110,72)}${dot(64,42)}${dot(156,42)}
        ${txt(54,38,"A","end")}${txt(166,38,"B","start")}
        ${txt(100,84,"O")}${txt(110,32,L[0] ?? "")}${txt(142,62,L[1] ?? "")}${txt(98,60,L[2] ?? "","end")}`;
      break;
    }
    case "circle-tangent": {
      // Bahari bindu P se do sparsh rekha PA, PB; OA ⟂ PA.
      // labels [PA naap, trijya naap, kon APB]
      body = `<circle cx="82" cy="72" r="50" ${S}/>
        <line x1="196" y1="72" x2="112" y2="32" ${S}/>
        <line x1="196" y1="72" x2="112" y2="112" ${S}/>
        <line x1="82" y1="72" x2="112" y2="32" ${S}/>
        <line x1="82" y1="72" x2="196" y2="72" ${SD}/>
        ${dot(82,72)}${dot(196,72)}${dot(112,32)}${dot(112,112)}
        ${txt(72,84,"O")}${txt(204,76,"P","start")}
        ${txt(112,24,"A")}${txt(112,128,"B")}
        ${txt(162,40,L[0] ?? "")}${txt(92,48,L[1] ?? "")}${txt(172,80,L[2] ?? "")}${txt(140,86,L[3] ?? "")}`;
      break;
    }
    case "circle-angle": {
      // Vritt me kon: kendra O, jeeva AB, paridhi par bindu C.
      // labels [kendriya kon, paridhi kon]
      body = `<circle cx="110" cy="74" r="54" ${S}/>
        <line x1="62" y1="102" x2="158" y2="102" ${S}/>
        <line x1="62" y1="102" x2="110" y2="20" ${S}/>
        <line x1="158" y1="102" x2="110" y2="20" ${S}/>
        <line x1="110" y1="74" x2="62" y2="102" ${SD}/>
        <line x1="110" y1="74" x2="158" y2="102" ${SD}/>
        ${dot(110,74)}${dot(62,102)}${dot(158,102)}${dot(110,20)}
        ${txt(52,112,"A","end")}${txt(168,112,"B","start")}
        ${txt(110,14,"C")}${txt(110,90,"O")}
        ${txt(110,66,L[0] ?? "")}${txt(110,44,L[1] ?? "")}`;
      break;
    }
    case "circle-sector": {
      // Trijyakhand: labels [trijya naap, kon]
      body = `<path d="M110 84 L164 84 A54 54 0 0 0 110 30 Z" ${S}/>
        <path d="M134 84 A24 24 0 0 0 110 60" ${S}/>
        ${dot(110,84)}${txt(100,96,"O")}
        ${txt(140,98,L[0] ?? "")}${txt(126,70,L[1] ?? "")}`;
      break;
    }
    case "parallelogram": case "rhombus": case "kite": {
      // labels [A,B,C,D, aadhaar naap, bhuja/oonchai naap]
      const pts = fig.kind === "parallelogram"
        ? "62,34 176,34 148,118 34,118"
        : fig.kind === "rhombus"
        ? "110,18 182,74 110,130 38,74"
        : "110,14 164,66 110,134 56,66";
      const nm = fig.kind === "parallelogram"
        ? [[54,28],[184,28],[156,134],[26,134]]
        : [[110,12],[190,78],[110,146],[30,78]];
      const tick=(x:number,y:number)=>`<line x1="${x-5}" y1="${y+4}" x2="${x+5}" y2="${y-4}" ${S}/>`;
      body = `<polygon points="${pts}" ${S}/>
        ${fig.kind === "parallelogram"
          ? `<line x1="62" y1="34" x2="62" y2="118" ${SD}/>
             <polyline points="62,104 76,104 76,118" ${S}/>`
          : `<line x1="110" y1="${fig.kind === "rhombus" ? 18 : 14}" x2="110" y2="${fig.kind === "rhombus" ? 130 : 134}" ${SD}/>
             <line x1="${fig.kind === "rhombus" ? 38 : 56}" y1="${fig.kind === "rhombus" ? 74 : 66}" x2="${fig.kind === "rhombus" ? 182 : 164}" y2="${fig.kind === "rhombus" ? 74 : 66}" ${SD}/>
             ${tick(80,44)}${tick(140,44)}`}
        ${txt(nm[0][0],nm[0][1],L[0] ?? "A")}${txt(nm[1][0],nm[1][1],L[1] ?? "B")}
        ${txt(nm[2][0],nm[2][1],L[2] ?? "C")}${txt(nm[3][0],nm[3][1],L[3] ?? "D")}
        ${txt(110,146,L[4] ?? "")}${fig.kind === "parallelogram"
          ? txt(56,80,L[5] ?? "","end") : txt(214,80,L[5] ?? "","end")}`;
      break;
    }
    case "similar-triangles": {
      // Do samroop tribhuj saath-saath. labels [chhoti bhuja,
      // badi bhuja, chhota aadhaar, bada aadhaar]
      body = `<polygon points="52,44 22,118 82,118" ${S}/>
        <polygon points="152,20 104,118 200,118" ${S}/>
        ${txt(52,36,"A")}${txt(14,132,"B")}${txt(88,132,"C")}
        ${txt(152,14,"P")}${txt(96,132,"Q")}${txt(206,132,"R")}
        ${txt(52,134,L[2] ?? "")}${txt(152,134,L[3] ?? "")}
        ${txt(28,82,L[0] ?? "","end")}${txt(118,70,L[1] ?? "","end")}`;
      break;
    }
    case "height-distance": {
      // Unchai-doori drishya: meenaar/ped AB, dekhne wala C,
      // unnat kon. labels [unchai naap, doori naap, kon,
      // cheez ka naam (meenaar/ped/naav/patang)]
      const deg = Math.min(80, Math.max(10,
        V[0] ?? (parseFloat(L[2] ?? "") || 45)));
      const rad = deg * Math.PI / 180;
      body = `<line x1="16" y1="124" x2="208" y2="124" ${S}/>
        <line x1="56" y1="124" x2="56" y2="28" ${S}/>
        <line x1="44" y1="28" x2="68" y2="28" ${S}/>
        <line x1="56" y1="28" x2="186" y2="124" ${S}/>
        <line x1="56" y1="124" x2="186" y2="124" ${SD}/>
        <polyline points="56,108 72,108 72,124" ${S}/>
        <path d="M150 124 A36 36 0 0 1 ${(186 - 36 * Math.cos(rad)).toFixed(1)} ${(124 - 36 * Math.sin(rad)).toFixed(1)}" ${S}/>
        ${dot(56,28)}${dot(186,124)}
        ${txt(46,26,"A","end")}${txt(46,138,"B","end")}${txt(194,138,"C","start")}
        ${txt(38,80,L[0] ?? "","end")}${txt(121,140,L[1] ?? "")}
        ${txt(146,112,L[2] ?? `${deg}°`)}${txt(56,16,L[3] ?? "")}`;
      break;
    }
    case "coordinate-distance": {
      // Nirdeshank me do bindu aur unke beech doori.
      // values [x1,y1,x2,y2], labels [A naam, B naam, doori naap]
      const x1 = V[0] ?? 1, y1 = V[1] ?? 2, x2 = V[2] ?? 5, y2 = V[3] ?? 5;
      const maxX = Math.max(6, x1, x2) + 1, maxY = Math.max(6, y1, y2) + 1;
      const px = (x:number)=>34 + (x / maxX) * 164;
      const py = (y:number)=>128 - (y / maxY) * 104;
      body = `<line x1="34" y1="14" x2="34" y2="128" ${S}/>
        <line x1="34" y1="128" x2="206" y2="128" ${S}/>
        <line x1="${px(x1)}" y1="${py(y1)}" x2="${px(x2)}" y2="${py(y2)}" ${S}/>
        <line x1="${px(x1)}" y1="${py(y1)}" x2="${px(x2)}" y2="${py(y1)}" ${SD}/>
        <line x1="${px(x2)}" y1="${py(y1)}" x2="${px(x2)}" y2="${py(y2)}" ${SD}/>
        ${dot(px(x1),py(y1))}${dot(px(x2),py(y2))}
        ${txt(24,18,"y")}${txt(208,142,"x")}${txt(24,142,"O")}
        ${txt(px(x1)+4,py(y1)+16,L[0] ?? `A(${x1},${y1})`,"start")}
        ${txt(px(x2)+6,py(y2)-8,L[1] ?? `B(${x2},${y2})`,"start")}
        ${txt((px(x1)+px(x2))/2,(py(y1)+py(y2))/2-8,L[2] ?? "")}`;
      break;
    }
    case "symmetry-shape": {
      // Sammiti rekha ke saath aakriti (values[0] = rekha ginti).
      // Aakriti bhi wahi jo sach me utni rekha rakhti hai —
      // pentagon par 4 rekha jaisi ajeeb aakriti kabhi nahi
      // (Manish 22 Dec raat, MJ 05 Symmetry).
      const n = Math.min(4, Math.max(1, Math.round(V[0] ?? 2)));
      const shape = n === 1
        ? `<polygon points="110,22 172,122 48,122" ${S}/>
           <line x1="110" y1="10" x2="110" y2="134" ${SD}/>`
        : n === 2
        ? `<rect x="42" y="42" width="136" height="66" ${S}/>
           <line x1="110" y1="30" x2="110" y2="120" ${SD}/>
           <line x1="30" y1="75" x2="190" y2="75" ${SD}/>`
        : n === 3
        ? `<polygon points="110,18 176,128 44,128" ${S}/>
           <line x1="110" y1="8" x2="110" y2="140" ${SD}/>
           <line x1="34" y1="44" x2="162" y2="118" ${SD}/>
           <line x1="186" y1="44" x2="58" y2="118" ${SD}/>`
        : `<rect x="58" y="24" width="104" height="104" ${S}/>
           <line x1="110" y1="12" x2="110" y2="140" ${SD}/>
           <line x1="46" y1="76" x2="174" y2="76" ${SD}/>
           <line x1="50" y1="16" x2="170" y2="136" ${SD}/>
           <line x1="170" y1="16" x2="50" y2="136" ${SD}/>`;
      body = `${shape}${txt(110,148,L[0] ?? "")}`;
      break;
    }

    case "hand-fan": {
      // Haath pankha: ek bindu se phailte barabar tribhujakar
      // tukde, do prakar ki shading baari-baari (bindu / jaali).
      // values[0] = tukdo ki ginti, labels [bhuja naap, aadhaar naap]
      const pieces = Math.min(14, Math.max(4, Math.round(V[0] ?? 10)));
      const cx = 110, cy = 128, R = 104;
      const pt = (i: number): [number, number] => {
        const a = Math.PI * (1 - i / pieces);
        return [cx + R * Math.cos(a), cy - R * Math.sin(a) * 0.92];
      };
      const tris: string[] = [];
      for (let i = 0; i < pieces; i++) {
        const [x1, y1] = pt(i), [x2, y2] = pt(i + 1);
        tris.push(`<polygon points="${cx},${cy} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" fill="url(#${i % 2 ? "fanCross" : "fanDots"})" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/>`);
      }
      body = `<defs>
        <pattern id="fanDots" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#111"/></pattern>
        <pattern id="fanCross" width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 7 L7 0 M0 0 L7 7" stroke="#111" stroke-width="0.7"/></pattern>
        </defs>${tris.join("")}${dot(cx, cy)}
        ${txt(38, 78, L[0] ?? "", "end")}${txt(110, 146, L[1] ?? "")}`;
      break;
    }

    case "cone-hemisphere": {
      // Upar shanku VAB, neeche ardhgola, kendra O.
      // labels [trijya naap, kul unchai naap]
      // Shanku unchai = kul unchai − trijya.
      // Aayatan = ⅓πr²(shanku unchai) + ⅔πr³.
      body = `<polygon points="110,12 56,82 164,82" ${S}/>
        <path d="M56 82 A54 54 0 0 0 164 82" ${S}/>
        <ellipse cx="110" cy="82" rx="54" ry="12" ${SD}/>
        <line x1="56" y1="82" x2="164" y2="82" ${S}/>
        <line x1="110" y1="12" x2="110" y2="136" ${SD}/>
        <line x1="186" y1="12" x2="186" y2="136" ${S}/>
        <polyline points="180,22 186,12 192,22" ${S}/>
        <polyline points="180,126 186,136 192,126" ${S}/>
        ${dot(110,82)}
        ${txt(110,8,"V")}${txt(46,86,"A","end")}${txt(174,86,"B","start")}
        ${txt(120,78,"O")}${txt(110,148,L[0] ?? "")}
        ${txt(196,78,L[1] ?? "","start")}`;
      break;
    }

    case "geometry-figure": {
      // Aam niyam se bani geometry aakriti: bindu, rekha, vritt,
      // kon, madhyabindu, badhai gayi rekha — jo varnan me hai
      // wahi banta hai, example-by-example type nahi chahiye.
      const g = parseGeo(fig.geo);
      if (!g) { body = ""; break; }
      const px = (x: number) => 14 + x * 1.92;
      const py = (y: number) => 140 - y * 1.28;
      const P = (n: string): [number, number] => {
        const q = g.pts.get(n)!; return [px(q[0]), py(q[1])];
      };
      const parts: string[] = [];
      for (const c of g.circles) {
        const [cx, cy] = P(c.c);
        parts.push(`<circle cx="${cx}" cy="${cy}" r="${(c.r * 1.6).toFixed(1)}" ${S}/>`);
      }
      for (const sg of g.segs) {
        const [x1, y1] = P(sg.a), [x2, y2] = P(sg.b);
        parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${sg.dashed ? SD : S}/>`);
        if (sg.arrow) {
          const ang = Math.atan2(y2 - y1, x2 - x1);
          const ah = (da: number) =>
            `${(x2 - 9 * Math.cos(ang + da)).toFixed(1)},${(y2 - 9 * Math.sin(ang + da)).toFixed(1)}`;
          parts.push(`<polyline points="${ah(0.42)} ${x2},${y2} ${ah(-0.42)}" ${S}/>`);
        }
      }
      for (const a of g.angles) {
        const [vx, vy] = P(a.v), [ax, ay] = P(a.a), [bx, by] = P(a.b);
        const a1 = Math.atan2(ay - vy, ax - vx), a2 = Math.atan2(by - vy, bx - vx);
        let diff = a2 - a1;
        while (diff > Math.PI) diff -= 2 * Math.PI;
        while (diff < -Math.PI) diff += 2 * Math.PI;
        if (a.reflex) diff = diff > 0 ? diff - 2 * Math.PI : diff + 2 * Math.PI;
        const R = 20, steps = Math.max(4, Math.round(Math.abs(diff) / 0.25));
        const arc = Array.from({ length: steps + 1 }, (_, i) => {
          const t = a1 + diff * i / steps;
          return `${(vx + R * Math.cos(t)).toFixed(1)},${(vy + R * Math.sin(t)).toFixed(1)}`;
        }).join(" ");
        const mid = a1 + diff / 2;
        parts.push(`<polyline points="${arc}" ${S}/>`);
        if (a.label) parts.push(txt(vx + 32 * Math.cos(mid),
          vy + 32 * Math.sin(mid) + 4, a.label));
      }
      for (const [name, q] of g.pts) {
        const [x, y] = [px(q[0]), py(q[1])];
        parts.push(dot(x, y));
        const dx = q[0] < 50 ? -8 : 8, dy = q[1] > 55 ? -8 : 14;
        parts.push(txt(x + dx, y + dy, name));
      }
      body = parts.join("") + (L[0] ? txt(110, 148, L[0]) : "");
      break;
    }

    case "sphere-in-cylinder": {
      // Belan ke andar theek samahit gola: gola belan ki deewar,
      // upar-neeche teeno ko chhoota hai, beech shading.
      // labels [trijya naap]
      body = `<defs><pattern id="sicDots" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#111"/></pattern></defs>
        <ellipse cx="110" cy="26" rx="54" ry="13" ${S}/>
        <line x1="56" y1="26" x2="56" y2="126" ${S}/>
        <line x1="164" y1="26" x2="164" y2="126" ${S}/>
        <path d="M56 126 A54 13 0 0 0 164 126" ${S}/>
        <circle cx="110" cy="76" r="50" fill="url(#sicDots)" stroke="#111" stroke-width="1.6"/>
        <line x1="110" y1="76" x2="146" y2="42" ${S}/>${dot(110,76)}
        ${txt(100,88,"O")}${txt(142,52,L[0] ?? "")}${txt(110,146,L[1] ?? "")}`;
      break;
    }
    case "hollow-hemisphere-bowl": {
      // Khokhla ardhgoliya bartan/katora: andar trijya r, bahar
      // R, upar kinare ka ghera (do satah dikhti hain).
      // labels [andar trijya, bahar trijya]
      body = `<ellipse cx="110" cy="44" rx="72" ry="16" ${S}/>
        <ellipse cx="110" cy="44" rx="56" ry="12" ${S}/>
        <path d="M38 44 A72 72 0 0 0 182 44" ${S}/>
        <path d="M54 44 A56 56 0 0 0 166 44" ${S}/>
        <line x1="110" y1="44" x2="166" y2="44" ${SD}/>
        <line x1="110" y1="44" x2="182" y2="44" ${S}/>
        ${dot(110,44)}${txt(102,36,"O")}
        ${txt(138,32,L[0] ?? "")}${txt(196,70,L[1] ?? "","end")}
        ${txt(110,146,L[2] ?? "")}`;
      break;
    }
    case "cylinder-hemisphere": {
      // Tank/bartan: upar belan, neeche ardhgola juda hua.
      // Naap ki bindu-rekha aur teer: labels [trijya, unchai h]
      body = `<ellipse cx="104" cy="24" rx="54" ry="12" ${S}/>
        <line x1="50" y1="24" x2="50" y2="82" ${S}/>
        <line x1="158" y1="24" x2="158" y2="82" ${S}/>
        <path d="M50 82 A54 54 0 0 0 158 82" ${S}/>
        <ellipse cx="104" cy="82" rx="54" ry="12" ${SD}/>
        <line x1="104" y1="24" x2="104" y2="136" ${SD}/>
        <line x1="104" y1="82" x2="158" y2="82" ${SD}/>
        <line x1="188" y1="24" x2="188" y2="82" ${SD}/>
        <polyline points="182,34 188,24 194,34" ${S}/>
        <polyline points="182,72 188,82 194,72" ${S}/>
        ${dot(104,82)}${txt(94,74,"O")}
        ${txt(132,74,L[0] ?? "")}${txt(214,56,L[1] ?? "","end")}
        ${txt(104,148,L[2] ?? "")}`;
      break;
    }

    case "cube-cylinder-cone": {
      // Ghan ke andar belan, belan ke andar shanku (chitra
      // 20.11): teeno ki unchai barabar, kor a, trijya a/2.
      // labels [kor naap, trijya naap]
      body = `<polygon points="46,36 146,36 174,18 74,18" fill="none" stroke="#111" stroke-width="1.4"/>
        <polygon points="46,36 146,36 146,130 46,130" fill="none" stroke="#111" stroke-width="1.6"/>
        <line x1="146" y1="36" x2="174" y2="18" ${S}/>
        <line x1="174" y1="18" x2="174" y2="112" ${S}/>
        <line x1="146" y1="130" x2="174" y2="112" ${S}/>
        <ellipse cx="96" cy="36" rx="50" ry="11" ${S}/>
        <line x1="46" y1="36" x2="46" y2="130" ${S}/>
        <line x1="146" y1="36" x2="146" y2="130" ${S}/>
        <path d="M46 130 A50 11 0 0 0 146 130" ${S}/>
        <polygon points="96,36 46,130 146,130" fill="rgba(0,0,0,0.07)" stroke="#111" stroke-width="1.6"/>
        <line x1="96" y1="36" x2="96" y2="130" ${SD}/>
        <line x1="96" y1="130" x2="146" y2="130" ${SD}/>
        ${txt(30,86,L[0] ?? "")}${txt(122,122,L[1] ?? "")}
        ${txt(110,148,L[2] ?? "")}`;
      break;
    }
    case "polygon": {
      const n = Math.min(10, Math.max(5, Math.round(V[0] ?? 6)));
      const pts = Array.from({length:n},(_,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;return `${(110+58*Math.cos(a)).toFixed(1)},${(72+54*Math.sin(a)).toFixed(1)}`;}).join(" ");
      body = `<polygon points="${pts}" ${S}/>${txt(110,142,L[0] ?? "")}${txt(110,76,L[1] ?? "")}`;
      break;
    }
    case "ring": {
      body = `<circle cx="110" cy="72" r="54" ${S}/><circle cx="110" cy="72" r="34" ${S}/>${dot(110,72)}<line x1="110" y1="72" x2="164" y2="72" ${S}/>${txt(140,64,L[0] ?? "")}${txt(124,86,L[1] ?? "")}`;
      break;
    }
    case "capsule": {
      body = `<path d="M70 34 A40 20 0 0 1 150 34 L150 104 A40 20 0 0 1 70 104 Z" ${S}/><path d="M70 34 A40 20 0 0 0 150 34" ${SD}/><path d="M70 104 A40 20 0 0 0 150 104" ${SD}/>${txt(110,72,L[0] ?? "")}${txt(176,72,L[1] ?? "")}`;
      break;
    }
    case "double-cone": {
      body = `<polygon points="110,14 56,72 164,72" ${S}/><polygon points="110,130 56,72 164,72" ${S}/><ellipse cx="110" cy="72" rx="54" ry="12" ${SD}/>${txt(110,66,L[0] ?? "")}${txt(178,44,L[1] ?? "")}${txt(178,104,L[2] ?? "")}`;
      break;
    }
    case "shaded-square-circle": {
      body = `<rect x="56" y="18" width="108" height="108" fill="#111" fill-opacity="0.14" stroke="#111" stroke-width="1.6"/><circle cx="110" cy="72" r="54" fill="#fff" stroke="#111" stroke-width="1.6"/>${txt(110,142,L[0] ?? "")}${txt(110,76,L[1] ?? "")}`;
      break;
    }
    case "running-track": {
      body = `<path d="M66 30 L154 30 A42 42 0 0 1 154 114 L66 114 A42 42 0 0 1 66 30 Z" ${S}/><line x1="66" y1="30" x2="66" y2="114" ${SD}/><line x1="154" y1="30" x2="154" y2="114" ${SD}/>${txt(110,76,L[0] ?? "")}${txt(110,140,L[1] ?? "")}`;
      break;
    }
    case "grid": {
      const cols = Math.min(10, Math.max(2, Math.round(V[0] ?? 5)));
      const rows = Math.min(8, Math.max(2, Math.round(V[1] ?? 4)));
      const cw = Math.min(28, 168 / cols), ch = Math.min(28, 104 / rows);
      const x0 = 110 - (cols * cw) / 2, y0 = 74 - (rows * ch) / 2;
      body = `${Array.from({ length: cols + 1 }, (_, i) =>
          `<line x1="${x0 + i * cw}" y1="${y0}" x2="${x0 + i * cw}" y2="${y0 + rows * ch}" ${S}/>`).join("")}
        ${Array.from({ length: rows + 1 }, (_, i) =>
          `<line x1="${x0}" y1="${y0 + i * ch}" x2="${x0 + cols * cw}" y2="${y0 + i * ch}" ${S}/>`).join("")}
        ${txt(110, y0 + rows * ch + 18, L[0] ?? "")}`;
      break;
    }
  }
  // Manish pakka niyam (23 Dec 2026): har figure ke peeche bilkul
  // safed, sirf figure aur uski naap dikhe — kitab ka background
  // kabhi nahi, bhavishya ke sab figure ke liye.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 150" width="220" height="150" role="img" aria-label="${lang === "en" ? "Figure" : "आकृति"}" style="display:block;margin:4px auto 2px;max-width:220px;height:auto;background:#ffffff;"><rect x="0" y="0" width="220" height="150" fill="#ffffff"/>${body}</svg>`;
}

/** PDF ke liye figure image ke roop me (Manish 21 Dec photo):
 *  preview me inline SVG dikhta tha, par PDF banane wala
 *  html2canvas inline SVG ko khaali chhod deta hai — sawal ke
 *  neeche sirf khaali jagah chhapti thi, aakriti gayab. Wahi SVG
 *  data-URI image bana kar do to canvas par pakka chhapega,
 *  preview jaisa hi dikhega. Naap pakka (220x150) taaki image
 *  load hone se pehle bhi page ki unchai sahi naapi jaye. */
export function figureImg(fig: FigureSpec | undefined, lang: FigureLang = "hi"): string {
  if (!fig) return "";
  const svg = figureSvg(fig, lang).replace(/ style="[^"]*"/, "");
  const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  return `<img src="${src}" width="220" height="150" alt="${lang === "en" ? "Figure" : "आकृति"}" style="display:block;margin:4px auto 2px;width:220px;height:150px;max-width:220px;" />`;
}

/** Sawal lengthy hai kya — example/case type lamba sawal (4-6 line). */
export const isLengthyText = (t: string) => (t ?? "").trim().length >= 180;
