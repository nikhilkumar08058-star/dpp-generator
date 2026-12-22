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
  | "composite-solid" | "custom-outline";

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
  return { kind,
    ...(labels?.length ? { labels } : {}),
    ...(values?.length ? { values } : {}),
    ...(parts?.length ? { parts } : {}),
    ...(points?.length ? { points } : {}),
    ...(description ? { description } : {}) };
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
]);
const FIGURE_WORD = /आकृति|चित्र|ग्राफ़|ग्राफ|figure|diagram|graph|chart/i;
// Aisi baat jo figure ke bina samajh hi na aaye: chhaya hua hissa,
// kata/joda hua hissa, jaal (net), upar/saamne se dikhai, parat,
// modna, sammiti rekha aakriti par, naap kar batao, pehchano.
const NEEDS_FIGURE = /जुड़े हुए ठोस|संयुक्त ठोस|दो ठोस|खोखला|छायांकित|छाया हुआ|रंगा हुआ भाग|काटकर|काटा गया|जोड़कर बनाई|जाल \(net\)|net\b|ऊपर से|सामने से|बगल से|दृश्य|परत|मोड़ने पर|मोड़कर|सममिति रेखा|परावर्तन|नापकर|नाप कर|पढ़कर बताइ|पढ़िए|पहचानिए|गिनकर बताइ|रचना कीजिए|बनाकर दिखाइए|shaded|cut out|fold|combined solid|joined solids|hollow|reflection|lines? of symmetry|read the|measure the|identify|construct|draw the|front view|top view|side view/i;

function stripFigureWords(text: string): string {
  if (!text) return text ?? "";
  return text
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
      const cm = Math.min(15, Math.max(5, Math.round(V[0] ?? 10)));
      const x0 = 20, w = 180, step = w / cm;
      body = `<rect x="${x0}" y="56" width="${w}" height="38" ${S}/>
        ${Array.from({ length: cm + 1 }, (_, i) =>
          `<line x1="${x0 + i * step}" y1="56" x2="${x0 + i * step}" y2="${i % 5 === 0 ? 74 : 66}" ${S}/>
           ${i % 5 === 0 || i === cm ? txt(x0 + i * step, 88, String(i)) : ""}`).join("")}
        ${txt(110, 46, L[0] ?? (lang === "en" ? "cm" : "सेमी"))}${txt(110, 122, L[1] ?? "")}`;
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
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 150" width="220" height="150" role="img" aria-label="${lang === "en" ? "Figure" : "आकृति"}" style="display:block;margin:4px auto 2px;max-width:220px;height:auto;">${body}</svg>`;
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
