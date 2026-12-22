// Sawal ki quality ki pakki jaanch (Batch 2, 22 Dec 2026 audit
// Problem 2/3/4/5): adhoora sawal, na-mumkin ganit, do hisse poochhe
// par jawab ek hisse ka, figure par jawab chhapa — ye chaaro DPP me
// kabhi nahi jayenge. Ye jaanch template, AI draft aur purane bank
// teeno par lagti hai, sab classes me.
import type { FigureSpec } from "./figure";

export interface QualityInput {
  textHi?: string;
  textEn?: string;
  answer?: string;
  solutionHi?: string;
  figure?: FigureSpec;
}

const PLACEHOLDER = /undefined|NaN|Infinity|\[object|TODO|lorem|XXX|__|\*\*/i;
const numsIn = (s: string): number[] =>
  [...(s ?? "").matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));

/** Adhoora sawal: data wala vaakya kata, number gayab, vaakya beech me toota. */
export function incompleteProblem(text: string, figure?: FigureSpec): string | null {
  const t = (text ?? "").trim();
  if (t.length < 15) return "sawal bahut chhota/adhoora hai";
  if (PLACEHOLDER.test(t)) return "sawal me khaali jagah/placeholder hai";
  // Vaakya beech me kata: aakhir me jodne wala shabd ya kata nishan.
  if (/(और|या|से|को|में|का|की|के|है कि|कि|,|:|;|—|–|-)\s*$/.test(t))
    return "sawal ka vaakya beech me kata hai";
  // Naap se pehle number gayab: "त्रिज्या सेमी है", "लंबाई मीटर है".
  if (/(त्रिज्या|व्यास|लंबाई|चौड़ाई|ऊँचाई|भुजा|परिमाप|क्षेत्रफल|आयतन)\s+(सेमी|मीटर|किमी|मिमी|वर्ग सेमी|घन सेमी)/.test(t))
    return "naap ka number gayab hai";
  if (/(सेमी|मीटर|किमी|मिमी|किग्रा|ग्राम|लीटर)\s+(है|हैं|थी|था)/.test(t)
    && !/\d\s*(सेमी|मीटर|किमी|मिमी|किग्रा|ग्राम|लीटर)/.test(t))
    return "naap ka number gayab hai";
  // "आकृति में" bola par figure hi nahi — data gayab.
  if (/(आकृति|चित्र|figure|diagram)\s*(में|देख|से)/i.test(t) && !figure
    && !/\d/.test(t))
    return "aakriti ka data gayab hai";
  // "नीचे दिए गए आँकड़े" par koi number hi nahi.
  if (/(नीचे दिए|निम्नलिखित आँकड़|तालिका में दिए)/.test(t) && numsIn(t).length === 0)
    return "diye gaye aankde gayab hain";
  // Khula bracket — vaakya kata hua hai.
  const open = (t.match(/\(/g) ?? []).length;
  const close = (t.match(/\)/g) ?? []).length;
  if (open !== close) return "sawal me bracket adhoora hai";
  return null;
}

/** Na-mumkin ganit: aisi shart jo asal me ban hi nahi sakti. */
export function impossibleProblem(text: string, answer: string): string | null {
  const t = text ?? "";
  const a = (answer ?? "").trim();
  if (!a || PLACEHOLDER.test(a)) return "jawab khaali/NaN hai";
  // Tribhuj ki teen bhujayein: do chhoti ka yog sabse badi se zyada ho.
  const tri = t.match(/त्रिभुज[^।?]*?(\d+(?:\.\d+)?)\s*(?:सेमी|मीटर|cm|m)?\s*,\s*(\d+(?:\.\d+)?)\s*(?:सेमी|मीटर|cm|m)?\s*(?:और|,)\s*(\d+(?:\.\d+)?)\s*(?:सेमी|मीटर|cm|m)/);
  if (tri && /भुजा/.test(t)) {
    const [x, y, z] = [Number(tri[1]), Number(tri[2]), Number(tri[3])]
      .sort((p, q) => p - q);
    if (x + y <= z) return `na-mumkin tribhuj (${x}, ${y}, ${z})`;
  }
  // Samkon tribhuj: karn hamesha har bhuja se bada.
  const hyp = t.match(/कर्ण\s*(\d+(?:\.\d+)?)/);
  const leg = t.match(/(?:एक भुजा|दूसरी भुजा|आधार|लंब)\s*(\d+(?:\.\d+)?)/);
  if (hyp && leg && Number(leg[1]) >= Number(hyp[1]))
    return "karn se badi/barabar bhuja na-mumkin hai";
  // Tribhuj ke kon: do kon ka yog 180 ya zyada na ho.
  if (/त्रिभुज/.test(t)) {
    // "योग हमेशा 180°" wala 180 kon nahi hai, use chhodo.
    const angles = [...t.matchAll(/(\d+(?:\.\d+)?)\s*°/g)]
      .map((m) => Number(m[1])).filter((v) => v !== 180);
    if (angles.length >= 2 && angles.slice(0, 2).reduce((s, v) => s + v, 0) >= 180)
      return "tribhuj ke konon ka yog na-mumkin hai";
    if (angles.some((v) => v <= 0 || v >= 180)) return "tribhuj ka kon na-mumkin hai";
  }
  // Prayikta 0 se 1 ke beech hi hoti hai.
  if (/प्रायिकता|probability/i.test(t)) {
    const f = a.match(/^(-?\d+)\s*\/\s*(\d+)$/);
    if (f && (Number(f[1]) < 0 || Number(f[1]) > Number(f[2])))
      return "prayikta 1 se zyada na-mumkin hai";
    const n = Number(a);
    if (Number.isFinite(n) && (n < 0 || n > 1)) return "prayikta na-mumkin hai";
  }
  // Ajeeb bade naap (671 cm trijya jaisi galti): school ke sawal me
  // trijya/vyaas/bhuja cm me 200 se zyada nahi rakhenge.
  const bigMeasure = t.match(/(त्रिज्या|व्यास|भुजा|लंबाई|चौड़ाई|ऊँचाई)\s*(\d+(?:\.\d+)?)\s*सेमी/);
  if (bigMeasure && Number(bigMeasure[2]) > 200)
    return `ajeeb bada naap (${bigMeasure[2]} cm)`;
  // Shunya se bhaag, rinatmak ka vargmool.
  if (/÷\s*0(?!\d)|\/\s*0(?!\d)/.test(t.replace(/\d+\/\d+/g, "")) && /÷\s*0\b/.test(t))
    return "shunya se bhaag na-mumkin hai";
  if (/√\s*-\d/.test(t)) return "rinatmak sankhya ka vargmool na-mumkin hai";
  // Lambai/kshetrafal/aayatan ka jawab rinatmak nahi.
  if (/^-\d/.test(a) && /(लंबाई|चौड़ाई|ऊँचाई|त्रिज्या|व्यास|परिमाप|क्षेत्रफल|आयतन|दूरी|वजन|भुजा)/.test(t))
    return "rinatmak naap ka jawab na-mumkin hai";
  return null;
}

/**
 * Do hisse poochhe to jawab dono hisso ka. Karan/kyun/jaanch wala
 * dusra hissa hal me samjhaya jata hai — woh yahan nahi gina jata,
 * sirf maan/naap poochhne wale hisse gine jate hain.
 */
export function twoPartProblem(text: string, answer: string): string | null {
  const t = text ?? "";
  const asks = t.split(/(?<=[।?])\s+/)
    .filter((s) => /(कितना|कितनी|कितने|कौन-सी|कौन सा|मान निकाल|निकालिए|ज्ञात कीजिए|बताइए)/.test(s)
      && !/(कारण|क्यों|जाँच|किस स्थान|किस नियम|कौन-सा सूत्र|कौन सा सूत्र|तरीका|कहाँ|कैसे|किस तरह|मतलब|सिद्ध|समझाइए)/.test(s));
  // Ek hi vaakya me "X aur Y bhi bataiye/nikaaliye" wala dusra hissa.
  const joinedAsk = /(और|तथा)[^।?]{0,40}(भी\s*)?(बताइए|निकालिए|ज्ञात कीजिए)/.test(t)
    && !/(और|तथा)[^।?]{0,60}(क्यों|कारण|कहाँ|कैसे|मतलब|सिद्ध)/.test(t)
    && asks.length >= 1;
  const want = asks.length + (joinedAsk && asks.length === 1 ? 1 : 0);
  if (want < 2) return null;
  const a = (answer ?? "").trim();
  const parts = a.split(/[,;×]|\s+और\s+|\s+तथा\s+/).filter((p) => p.trim());
  const numericParts = parts.filter((p) => /\d/.test(p)).length;
  // Jawab me dono maan hon (comma/aur se alag) ya dono naam ke saath
  // maan likha ho (jaise "HCF = 6, LCM = 36") tabhi poora mana jayega.
  if (numericParts >= want || parts.length >= want) return null;
  return "do hisse poochhe, jawab ek hisse ka hai";
}

/** Figure par jawab chhapa hai kya — label ka maan jawab ke barabar
 *  ho aur woh maan sawal ke text me diya hi na gaya ho. */
export function figureAnswerLabel(
  figure: FigureSpec | undefined, answer: string, text: string,
): string | null {
  if (!figure?.labels?.length) return null;
  const ansNums = numsIn(answer ?? "");
  const textNums = new Set(numsIn(text ?? ""));
  for (const label of figure.labels) {
    const labelNums = numsIn(label);
    if (!labelNums.length) continue;
    // Label ka maan jawab me hai par sawal me diya nahi gaya = jawab leak.
    if (labelNums.some((n) => ansNums.includes(n) && !textNums.has(n)))
      return label;
  }
  return null;
}

/** Figure se jawab wala label hata do — aakriti rahegi, jawab nahi chhapega. */
export function stripFigureAnswer<T extends QualityInput>(q: T): T {
  if (!q.figure?.labels?.length) return q;
  const leak = figureAnswerLabel(q.figure, q.answer ?? "", q.textHi ?? "");
  if (!leak) return q;
  const labels = q.figure.labels.filter((l) => l !== leak);
  return { ...q, figure: { ...q.figure,
    ...(labels.length ? { labels } : { labels: undefined }) } };
}

/** Poori quality jaanch — wajah mile to sawal DPP/bank me nahi jayega. */
export function questionQualityProblem(q: QualityInput): string | null {
  const text = q.textHi ?? "";
  return incompleteProblem(text, q.figure)
    ?? impossibleProblem(text, q.answer ?? "")
    ?? twoPartProblem(text, q.answer ?? "")
    ?? (q.solutionHi !== undefined && q.solutionHi.trim().length < 8
      ? "hal adhoora hai" : null);
}

export const questionQualityOk = (q: QualityInput): boolean =>
  questionQualityProblem(q) === null;
