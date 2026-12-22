// Symmetry figure sawal taiyaar (Manish 22 Dec raat, MJ 05
// asal case): Symmetry topic ko percentage diya, DPP me figure
// sawal aaya hi nahi. Karan: purane record me source figure
// save nahi tha, bank ke AI sawalo me figure tha nahi, aur
// symmetry ke taiyaar figure type bhi kam the — jo aata tha
// woh ajeeb type ka (pentagon par 4 sammiti rekha jaisa).
// Ab symmetry ke saaf figure sawal system me pakke hain:
// aakriti dekh kar sammiti rekha ginna, khinchi rekha ginna,
// aaine me pratibimb. Hindi-English dono roop ke saath.
import type { BasicGeometryDraft } from "./basicGeometryFigure";
import type { FigureSpec } from "./figure";

const numOpts = (ans: number) => {
  const vals = [...new Set([ans, ans + 1, Math.max(0, ans - 1), ans + 2])]
    .slice(0, 4);
  while (vals.length < 4) vals.push(vals[vals.length - 1] + 2);
  return { options: vals.map(String), optionsEn: vals.map(String) };
};

function shapeDraft(nameHi: string, nameEn: string, lines: number,
  geo: string, minLevel: 1 | 2 | 3 | 4): BasicGeometryDraft {
  return {
    textHi: `आकृति में दिखाए गए ${nameHi} में कितनी सममिति रेखाएँ होती हैं? आकृति को मोड़कर सोचिए।`,
    textEn: `How many lines of symmetry does the ${nameEn} shown in the figure have? Think by folding the figure.`,
    answer: String(lines), answerEn: String(lines),
    solutionHi: `${nameHi} को ${lines} रेखा${lines === 1 ? "" : "ओं"} से मोड़ने पर दोनों भाग एक-दूसरे पर ठीक बैठते हैं, इसलिए सममिति रेखाएँ ${lines} हैं।`,
    solutionEn: `Folding the ${nameEn} along ${lines} line${lines === 1 ? "" : "s"} makes both halves match exactly, so it has ${lines} lines of symmetry.`,
    ...numOpts(lines),
    figure: { kind: "geometry-figure", labels: [], geo },
    minLevel,
  };
}

function drawnDraft(n: number, minLevel: 1 | 2 | 3 | 4): BasicGeometryDraft {
  return {
    textHi: "आकृति में एक आकृति पर सममिति रेखाएँ टूटी रेखा से खींची गई हैं। आकृति में कितनी सममिति रेखाएँ दिखाई गई हैं?",
    textEn: "Lines of symmetry are drawn with dashed lines on the shape in the figure. How many lines of symmetry are shown?",
    answer: String(n), answerEn: String(n),
    solutionHi: `आकृति में ${n} टूटी सममिति रेखा${n === 1 ? "" : "एँ"} खींची गई है — गिनकर देखिए।`,
    solutionEn: `${n} dashed line${n === 1 ? "" : "s"} of symmetry ${n === 1 ? "is" : "are"} drawn in the figure — count them.`,
    ...numOpts(n),
    figure: { kind: "symmetry-shape", labels: [], values: [n] },
    minLevel,
  };
}

export function symmetryFigureDrafts(): BasicGeometryDraft[] {
  return [
    shapeDraft("आयत", "rectangle", 2,
      "A(14,24) B(88,24) C(88,78) D(14,78); seg A-B; seg B-C; seg C-D; seg D-A", 1),
    shapeDraft("वर्ग", "square", 4,
      "A(24,16) B(78,16) C(78,86) D(24,86); seg A-B; seg B-C; seg C-D; seg D-A", 1),
    shapeDraft("समबाहु त्रिभुज", "equilateral triangle", 3,
      "A(16,20) B(86,20) C(51,88); seg A-B; seg B-C; seg C-A", 1),
    shapeDraft("समद्विबाहु त्रिभुज", "isosceles triangle", 1,
      "A(18,20) B(84,20) C(51,80); seg A-B; seg B-C; seg C-A", 2),
    shapeDraft("समांतर चतुर्भुज", "parallelogram", 0,
      "A(28,22) B(92,22) C(74,80) D(10,80); seg A-B; seg B-C; seg C-D; seg D-A", 3),
    shapeDraft("समचतुर्भुज", "rhombus", 2,
      "A(51,92) B(88,51) C(51,10) D(14,51); seg A-B; seg B-C; seg C-D; seg D-A", 2),
    shapeDraft("पतंग-आकार", "kite", 1,
      "A(51,94) B(80,58) C(51,8) D(22,58); seg A-B; seg B-C; seg C-D; seg D-A", 3),
    shapeDraft("नियमित पंचभुज", "regular pentagon", 5,
      "A(51,94) B(92,64) C(76,16) D(26,16) E(10,64); seg A-B; seg B-C; seg C-D; seg D-E; seg E-A", 2),
    drawnDraft(1, 1),
    drawnDraft(2, 1),
    drawnDraft(3, 2),
    drawnDraft(4, 2),
    {
      textHi: "आकृति में टूटी रेखा सममिति रेखा है। बिंदु P का प्रतिबिंब इस रेखा के दूसरी ओर किस बिंदु पर आएगा?",
      textEn: "The dashed line in the figure is a line of symmetry. On which point will the mirror image of point P fall?",
      answer: "Q", answerEn: "Q",
      solutionHi: "प्रतिबिंब सममिति रेखा से उतनी ही दूरी पर दूसरी ओर बनता है। P के ठीक सामने उतनी ही दूरी पर Q है।",
      solutionEn: "The mirror image forms at the same distance on the other side of the line of symmetry. Q is exactly opposite P at the same distance.",
      options: ["Q", "R", "P", "कोई नहीं"],
      optionsEn: ["Q", "R", "P", "None"],
      figure: { kind: "geometry-figure", labels: [],
        geo: "P(24,64) Q(78,64) R(78,30) A(51,92) B(51,10); seg A-B dashed" },
      minLevel: 3,
    } as BasicGeometryDraft,
    {
      textHi: "आकृति में दिखाए गए वृत्त में कितनी सममिति रेखाएँ होती हैं?",
      textEn: "How many lines of symmetry does the circle shown in the figure have?",
      answer: "अनंत", answerEn: "Infinite",
      solutionHi: "वृत्त को केंद्र से जाने वाली किसी भी रेखा से मोड़ने पर दोनों भाग मिल जाते हैं, इसलिए सममिति रेखाएँ अनंत हैं।",
      solutionEn: "Folding a circle along any line through its centre makes both halves match, so it has infinite lines of symmetry.",
      options: ["अनंत", "1", "2", "4"],
      optionsEn: ["Infinite", "1", "2", "4"],
      figure: { kind: "geometry-figure", labels: [],
        geo: "O(51,51) A(51,51); circle O r34" },
      minLevel: 2,
    } as BasicGeometryDraft,
  ];
}
