// Ganit nishan bachcho wale roop me — preview, PDF, list sab yahi use karein.
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Lambe dashamlav number saaf gol karo (Manish shikayat 22 Dec 2026):
 * "5.555555555555555" -> "5.56", "55.00000000000001" -> "55",
 * "1.8518518518518516" -> "1.85", π = 3.14159... -> "3.14".
 * Niyam sab classes, Hindi-English: zyada se zyada 2 dashamlav ank,
 * aakhir ke shunya hatein (5.50 -> 5.5, 55.00 -> 55).
 * Ye ek hi jagah ki safai hai — sawal, jawab, MCQ vikalp, hal,
 * preview aur PDF sab yahi se guzrein, taaki Answer Key ka jawab
 * aur vikalp ka maan kabhi alag-alag na dikhe.
 * Bachav: bhinn 22/7 waisa hi rahega (usme dashamlav hai hi nahi);
 * pattern wala dashamlav "0.1010010001…" (aakhir me …) waisa hi
 * rahega — wahi pattern sawal ka maksad hai; date/version jaisa
 * "22.12.2026" nahi chhuuega; aur jo chhota maan 2 ank par gol
 * karne se shunya ban jaye (0.001) woh waisa hi rahega, warna
 * jawab hi galat ho jayega.
 */
export function cleanDecimalNumbers(s: string): string {
  return (s ?? "").replace(
    // Vaakya wala bindu ("= 5.333. Where...") number ka hissa
    // nahi hai — woh dashamlav bhi gol hoga. Date/version
    // ("22.12.2026") phir bhi nahi chhuega, kyunki bindu ke
    // baad ank hai (Batch B).
    /(?<![\d.])(?:-?\d+\.\d+|-?\.\d+)(?!\d)(?!\.\d)/g,
    (m, offset: number, whole: string) => {
      // Pattern dashamlav (0.1010010001… / 1.41421356...) na chhuo.
      const after = whole.slice(offset + m.length, offset + m.length + 3);
      if (after.startsWith("…") || after.startsWith("...")) return m;
      const v = Number(m);
      if (!Number.isFinite(v)) return m;
      const rounded = Math.round(v * 100) / 100;
      // 0.001 jaisa maan gol karne par 0 ban jaye to asal maan rakho —
      // jawab sahi rehna 2-ank wale niyam se upar hai.
      if (v !== 0 && rounded === 0) return m;
      // toFixed(2) se pakka 2 ank, phir aakhir ke shunya hatao.
      return rounded.toFixed(2).replace(/\.?0+$/, "");
    });
}

// Ganit ke nishan bachcho wale roop me (Manish pakki shart 20 Dec):
// power upar chhota (2^5 -> 2 ke upar 5), vargmool √, guna ×, bhaag ÷,
// bhinn upar-neeche (7/80 sahi bhinn roop me). Computer language
// (2^5, sqrt(), * guna, / wala bhinn) paper/preview/PDF me KABHI nahi —
// purane bank/AI sawal bhi dikhate samay sahi roop me badal jayein.
export interface MathSegment {
  text: string; kind: "normal" | "sup" | "sub" | "fraction"; den?: string;
}
export function mathSegments(s: string): MathSegment[] {
  // Dikhate samay bhi lambe dashamlav gol — purana bank sawal bhi
  // preview/PDF/list me saaf chhapega (asal record chhuye bina).
  const src = cleanDecimalNumbers(s ?? "");
  const out: MathSegment[] = [];
  // Ek saath saare computer-roop pakdo: sqrt(), bhinn a/b, power ^,
  // subscript _, guna *, <= >= !=, +/-
  const re = /sqrt\s*\(\s*([^()]+?)\s*\)|sqrt\s+(\d+(?:\.\d+)?)|(?<![\d/])(\d+)\s*[/⁄]\s*(\d+)(?![\d/])|(?<![A-Za-z0-9])([a-zA-Z])\s*[/⁄]\s*([a-zA-Z0-9])(?![A-Za-z0-9])|([\^_])(\{([^{}]+)\}|-?\d+(?:\.\d+)?|[a-zA-Z]|\?)|\^\(([^()]+)\)|\s*\*\s*|<=|>=|!=|\+\/-/g;
  let last = 0;
  const pushNormal = (t: string) => { if (t) out.push({ text: t, kind: "normal" }); };
  for (const m of src.matchAll(re)) {
    const idx = m.index ?? 0;
    pushNormal(src.slice(last, idx));
    if (m[1] !== undefined) pushNormal(/^\d+(?:\.\d+)?$/.test(m[1].trim()) ? `√${m[1].trim()}` : `√(${m[1].trim()})`);
    else if (m[2] !== undefined) pushNormal(`√${m[2]}`);
    else if (m[3] !== undefined) out.push({ text: m[3], den: m[4], kind: "fraction" });
    else if (m[5] !== undefined) out.push({ text: m[5], den: m[6], kind: "fraction" });
    else if (m[7] !== undefined) out.push({ text: m[9] ?? m[8], kind: m[7] === "^" ? "sup" : "sub" });
    // 2^(3+2) jaisa computer roop bhi upar chhota — caret paper par kabhi nahi.
    else if (m[10] !== undefined) out.push({ text: `(${m[10]})`, kind: "sup" });
    else if (m[0].includes("*")) pushNormal(" × ");
    else pushNormal({ "<=": "≤", ">=": "≥", "!=": "≠", "+/-": "±" }[m[0]] ?? m[0]);
    last = idx + m[0].length;
  }
  pushNormal(src.slice(last));
  return out.length ? out : [{ text: src, kind: "normal" }];
}
export const mathHtml = (s: string): string =>
  mathSegments(s).map((seg) => {
    if (seg.kind === "normal") return esc(seg.text);
    if (seg.kind === "fraction")
      // Bhinn saaf chhape (Manish photo 22 Dec, sawal 6): upar number,
      // beech me line, neeche number. Line number se chipki thi to
      // upar wala number kata hua lagta tha — ab line ke upar-neeche
      // pakki jagah (padding) hai, line kabhi ank ko nahi kaategi.
      return `<span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;text-align:center;margin:0 3px;">`
        + `<span style="display:block;font-size:0.75em;line-height:1.2;padding:0 5px 3px;border-bottom:1.5px solid #000;">${esc(seg.text)}</span>`
        + `<span style="display:block;font-size:0.75em;line-height:1.2;padding:2px 5px 0;">${esc(seg.den ?? "")}</span></span>`;
    return `<${seg.kind} style="font-size:0.72em;">${esc(seg.text)}</${seg.kind}>`;
  }).join("");
// Saade text jagah (sawal-badlo list) ke liye wahi roop unicode me.
const SUP_DIGITS: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "+": "⁺" };
export const mathPlain = (s: string): string =>
  mathSegments(s).map((seg) => {
    if (seg.kind === "normal") return seg.text;
    if (seg.kind === "fraction") return `${seg.text}⁄${seg.den ?? ""}`;
    if (seg.kind === "sup")
      return [...seg.text].map((c) => SUP_DIGITS[c] ?? c).join("");
    return `_${seg.text}`;
  }).join("");

