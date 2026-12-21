// Asli figure system (Manish 21 Dec 2026): DPP market me standard
// lage — book jaisa figure based sawal, figure sawal ke saath paper
// par chhape. Figure ka record chhota sa spec hai (kind + labels),
// paper/preview/PDF teeno jagah yahi SVG banta hai. Ink kam: sirf
// patli kaali rekha, koi bhara rang nahi.
// Chapter ke hisaab se aam type: circle (radius/diameter/chord),
// tribhuj, samkon tribhuj, aayat/varg, ghan, ghanabh, belan, shanku,
// gola, graph, samantar rekha, samlamb, sankhya rekha, bar graph.

export type FigureKind =
  | "circle" | "triangle" | "right-triangle" | "rectangle" | "square"
  | "cube" | "cuboid" | "cylinder" | "cone" | "sphere"
  | "graph" | "parallel-lines" | "trapezium" | "number-line" | "bar-graph";

export const FIGURE_KINDS: FigureKind[] = [
  "circle", "triangle", "right-triangle", "rectangle", "square",
  "cube", "cuboid", "cylinder", "cone", "sphere",
  "graph", "parallel-lines", "trapezium", "number-line", "bar-graph",
];

export interface FigureSpec {
  kind: FigureKind;
  // Figure par likhne wale naam/naap, kind ke hisaab se kram me.
  // Jaise circle: ["O", "7 सेमी"] (kendra, trijya) ya ["14 सेमी"] (vyaas).
  labels?: string[];
  // Graph/bar-graph ke liye bindu/oonchai; baaki me naap ke number.
  values?: number[];
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** AI/bank se aaya figure spec saaf karo — galat ho to undefined,
 *  sawal bina figure ke chalega, bigda figure kabhi nahi chhapega. */
export function sanitizeFigure(raw: unknown): FigureSpec | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const d = raw as Record<string, unknown>;
  const kind = FIGURE_KINDS.includes(d.kind as FigureKind)
    ? (d.kind as FigureKind) : null;
  if (!kind) return undefined;
  const labels = Array.isArray(d.labels)
    ? d.labels.filter((x): x is string => typeof x === "string")
        .map((x) => x.trim().slice(0, 24)).filter(Boolean).slice(0, 8)
    : undefined;
  const values = Array.isArray(d.values)
    ? d.values.map((x) => Number(x)).filter((x) => Number.isFinite(x))
        .slice(0, 12)
    : undefined;
  if (labels?.some((l) => /[<>{}]|__|TODO/i.test(l))) return undefined;
  return { kind,
    ...(labels?.length ? { labels } : {}),
    ...(values?.length ? { values } : {}) };
}

const S = `fill="none" stroke="#111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
const SD = `fill="none" stroke="#111" stroke-width="1.2" stroke-dasharray="4 3"`;
const T = `font-size="12" fill="#111" font-family="'Noto Sans Devanagari','Nirmala UI',system-ui,sans-serif"`;
const txt = (x: number, y: number, s: string, anchor = "middle") =>
  s ? `<text x="${x}" y="${y}" text-anchor="${anchor}" ${T}>${esc(s)}</text>` : "";
const dot = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#111"/>`;

/** Figure ka SVG (220x150 box). Ink kam, saaf rekha, naap label ke saath. */
export function figureSvg(fig: FigureSpec | undefined): string {
  if (!fig) return "";
  const L = fig.labels ?? [];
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
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 150" width="220" height="150" role="img" aria-label="आकृति" style="display:block;margin:4px auto 2px;max-width:220px;height:auto;">${body}</svg>`;
}

/** PDF ke liye figure image ke roop me (Manish 21 Dec photo):
 *  preview me inline SVG dikhta tha, par PDF banane wala
 *  html2canvas inline SVG ko khaali chhod deta hai — sawal ke
 *  neeche sirf khaali jagah chhapti thi, aakriti gayab. Wahi SVG
 *  data-URI image bana kar do to canvas par pakka chhapega,
 *  preview jaisa hi dikhega. Naap pakka (220x150) taaki image
 *  load hone se pehle bhi page ki unchai sahi naapi jaye. */
export function figureImg(fig: FigureSpec | undefined): string {
  if (!fig) return "";
  const svg = figureSvg(fig).replace(/ style="[^"]*"/, "");
  const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  return `<img src="${src}" width="220" height="150" alt="आकृति" style="display:block;margin:4px auto 2px;width:220px;height:150px;max-width:220px;" />`;
}

/** Sawal lengthy hai kya — example/case type lamba sawal (4-6 line). */
export const isLengthyText = (t: string) => (t ?? "").trim().length >= 180;
