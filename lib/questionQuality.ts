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
  // Kya nikaalna hai poochha hi nahi (Manish photo 22 Dec, sawal 28:
  // "दो बराबर घनों... घनाभ बनाया जाता है।" — aage kuch poochha hi
  // nahi). Sirf data wala vaakya sawal nahi hai; poochhne wala shabd
  // ya "?" hona hi chahiye, warna sawal paper me nahi jayega.
  if (!hasAsk(t)) return "sawal me kya nikaalna hai poochha hi nahi hai";
  return null;
}

/** Sawal me poochha gaya hissa hai kya — Hindi, English, Roman teeno. */
export function hasAsk(text: string): boolean {
  const t = text ?? "";
  if (t.includes("?")) return true;
  // Hindi poochhne wale shabd/kriya.
  if (/(कितना|कितनी|कितने|क्या|कौन|कब|कहाँ|कैसे|क्यों|किस|किन|निकालिए|निकालो|निकालें|ज्ञात|बताइए|बताओ|लिखिए|लिखो|भरिए|चुनिए|सिद्ध|समझाइए|दिखाइए|हल कीजिए|हल करो|सरल कीजिए|परिवर्तित|बदलिए|जाँचिए|जाँच कीजिए|तुलना|क्रम में|आरोही|अवरोही|सही कथन|गलत कथन|रिक्त स्थान|मान निकाल|मान क्या|होगा या|है या नहीं|बराबर है या)/.test(t))
    return true;
  // English / Roman Hindi poochhne wale shabd.
  if (/\b(find|what|how|which|when|where|why|calculate|compute|determine|evaluate|simplify|solve|prove|show|explain|write|fill|choose|select|state|give|name|draw|construct|verify|check|compare|arrange|convert|express|round|estimate|share|divide|multiply|add|subtract|nikaal|batao|bataiye|likho|likhiye|kitna|kitni|kitne|kya|kaun)\b/i.test(t))
    return true;
  return false;
}

/**
 * Ajeeb bade number (Manish 22 Dec 2026): 1550 bachcho ki class
 * jaisa sawal DPP me kabhi nahi. Class me bachche ~100 se zyada
 * nahi, umar 100 saal se zyada nahi, ajeeb bade naap nahi.
 * School ke kul bachche (1550) ya teen kakshao ke kul yog jaisi
 * sahi baat nahi rukegi — sirf ek kaksha/ek vyakti wali ajeeb
 * ginti rukegi. Hindi-English dono, sab classes.
 */
export function absurdNumberProblem(text: string): string | null {
  const t = text ?? "";
  const num = (s: string) => Number(s.replace(/,/g, ""));
  const scan = (re: RegExp, limit: number, label: string,
    skip?: (m: RegExpMatchArray) => boolean): string | null => {
    for (const m of t.matchAll(re)) {
      if (skip?.(m)) continue;
      const v = num(m[1]);
      if (Number.isFinite(v) && v > limit) return `${label} (${m[1]})`;
    }
    return null;
  };
  // Ek kaksha me bachche/vidyarthi 100 se zyada nahi.
  const classKids = scan(
    /कक्षा[^।?]{0,40}?(\d[\d,]*)\s*(?:बच्चे|बच्चों|विद्यार्थी|विद्यार्थियों|छात्र|छात्रों|छात्राएँ|छात्राओं|लड़के|लड़कियाँ|लड़कियों|शिष्य)/g,
    100, "ek kaksha me ajeeb zyada bachche",
    // Teen kakshao ka kul yog / kramshah suchi sahi baat hai.
    (m) => /कुल|क्रमशः|कक्षाओं/.test(m[0]) && !/हर कक्षा|प्रत्येक कक्षा|एक कक्षा/.test(m[0]));
  if (classKids) return classKids;
  const kidsClass = scan(
    /(\d[\d,]*)\s*(?:बच्चों|विद्यार्थियों|छात्रों|बच्चे|विद्यार्थी|छात्र)\s*की\s*(?:एक\s*)?कक्षा/g,
    100, "ek kaksha me ajeeb zyada bachche");
  if (kidsClass) return kidsClass;
  for (const re of [
    /(\d[\d,]*)\s*(?:students|children|pupils|boys|girls)\s+in\s+(?:a|the|one|each)?\s*class/gi,
    /class\s+of\s+(\d[\d,]*)\s*(?:students|children|pupils|boys|girls)/gi,
    /in\s+(?:a|the|one|each)\s+class[^.?]{0,30}?(\d[\d,]*)\s*(?:students|children|pupils|boys|girls)/gi,
  ]) {
    const p = scan(re, 100, "ek kaksha me ajeeb zyada bachche");
    if (p) return p;
  }
  // Kaksha me bench/kursi bhi ajeeb zyada nahi.
  const furniture = scan(
    /कक्षा[^।?]{0,40}?(\d[\d,]*)\s*(?:बेंच|कुर्सियाँ|कुर्सियों|मेज़|मेज)/g,
    200, "ek kaksha me ajeeb zyada bench/kursi",
    (m) => /कुल|कक्षाओं/.test(m[0]));
  if (furniture) return furniture;
  // Umar 100 saal se zyada nahi (yog/antar wala hisaab alag hai).
  const age = scan(
    /(?:उम्र|आयु)[^।?]{0,30}?(\d[\d,]*)\s*(?:वर्ष|साल)/g,
    100, "ajeeb badi umar",
    (m) => /योग|कुल|अंतर|अधिक|कम/.test(m[0]));
  if (age) return age;
  const ageOf = scan(
    /(\d[\d,]*)\s*(?:वर्ष|साल)\s*(?:का|की|के)\s*(?:बच्चा|बच्ची|लड़का|लड़की|आदमी|महिला|व्यक्ति|पिता|माता|दादा|दादी|नाना|नानी)/g,
    100, "ajeeb badi umar");
  if (ageOf) return ageOf;
  for (const re of [/(\d[\d,]*)\s*years?\s*old/gi,
    /age[^.?]{0,20}?(\d[\d,]*)\s*years/gi]) {
    const p = scan(re, 100, "ajeeb badi umar",
      (m) => /sum|total|difference|more|less/i.test(m[0]));
    if (p) return p;
  }
  // Ajeeb bade naap: trijya/vyaas/bhuja cm me 200 se zyada nahi
  // (671 cm trijya wali galti), meter me 100 se zyada nahi,
  // kimi me 10 se zyada nahi. Number pehle aaye ya baad me.
  const measureNouns = "त्रिज्या|व्यास|भुजा|लंबाई|चौड़ाई|ऊँचाई|कर्ण|आधार|जीवा|गहराई|मोटाई";
  for (const [re, limit] of [
    [new RegExp(`(?:${measureNouns})\\s*(\\d+(?:\\.\\d+)?)\\s*सेमी`, "g"), 200],
    [new RegExp(`(\\d+(?:\\.\\d+)?)\\s*सेमी\\s*(?:की\\s*|वाली\\s*)?(?:${measureNouns})`, "g"), 200],
    [/(?:त्रिज्या|व्यास|भुजा)\s*(\d+(?:\.\d+)?)\s*मीटर/g, 100],
    [/(\d+(?:\.\d+)?)\s*मीटर\s*(?:की\s*|वाली\s*)?(?:त्रिज्या|व्यास|भुजा)/g, 100],
    [/(?:त्रिज्या|व्यास|भुजा|ऊँचाई)\s*(\d+(?:\.\d+)?)\s*(?:किमी|किलोमीटर)/g, 10],
    // Vyakti ki unchai 3 meter se zyada nahi, vajan 200 kg se zyada nahi.
    [/(?:बच्चा|बच्चे|बच्ची|लड़का|लड़के|लड़की|आदमी|महिला|व्यक्ति|विद्यार्थी)[^।?]{0,30}?(?:ऊँचाई|लंबाई)\s*(\d+(?:\.\d+)?)\s*मीटर/g, 3],
    [/(?:बच्चा|बच्चे|बच्ची|लड़का|लड़के|लड़की|आदमी|महिला|व्यक्ति|विद्यार्थी)[^।?]{0,30}?वजन\s*(\d+(?:\.\d+)?)\s*(?:किग्रा|किलो|kg)/gi, 200],
    // Meenaar/imarat/ped/khambha ki unchai 200 meter se zyada nahi
    // (pahad ki unchai isme nahi hai, woh sahi me badi hoti hai).
    [/(?:मीनार|इमारत|भवन|पेड़|खंभा|खंभे|दीवार|मकान)[^।?]{0,40}?ऊँचाई\s*(\d+(?:\.\d+)?)\s*मीटर/g, 200],
    [/ऊँचाई\s*(\d+(?:\.\d+)?)\s*मीटर[^।?]{0,20}?(?:मीनार|इमारत|भवन|पेड़|खंभा|खंभे|दीवार|मकान)/g, 200],
  ] as [RegExp, number][]) {
    const p = scan(re, limit, "ajeeb bada naap");
    if (p) return p;
  }
  // Ank kul ank se zyada nahi: "100 me se 150 ank" na-mumkin.
  for (const m of t.matchAll(/(\d[\d,]*)\s*में से\s*(\d[\d,]*)\s*अंक/g))
    if (num(m[2]) > num(m[1])) return `kul ank se zyada ank (${m[2]}/${m[1]})`;
  for (const m of t.matchAll(/(\d[\d,]*)\s*out of\s*(\d[\d,]*)\s*marks/gi))
    if (num(m[1]) > num(m[2])) return `kul ank se zyada ank (${m[1]}/${m[2]})`;
  // Bachcho/ladkiyon ka hissa 100% se zyada nahi (laabh % alag hai).
  for (const re of [
    /(\d+(?:\.\d+)?)\s*%\s*(?:लड़कियाँ|लड़के|बच्चे|विद्यार्थी|छात्र)/g,
    /(?:लड़कियों|लड़कों|बच्चों|विद्यार्थियों|छात्रों)[^।?]{0,20}?(\d+(?:\.\d+)?)\s*%/g,
    /(\d+(?:\.\d+)?)\s*%\s*(?:of\s+)?(?:students|girls|boys|children)/gi,
  ]) {
    const p = scan(re, 100, "hissa 100% se zyada");
    if (p) return p;
  }
  // Chal: paidal/cycle 60 kimi/ghanta se zyada nahi, bus/car/train 300 se zyada nahi.
  const slowSpeed = scan(
    /(?:पैदल|साइकिल)[^।?]{0,40}?(\d+(?:\.\d+)?)\s*(?:किमी\/घंटा|किलोमीटर प्रति घंटा|km\/h)/gi,
    60, "ajeeb tez chal");
  if (slowSpeed) return slowSpeed;
  const fastSpeed = scan(
    /(?:बस|कार|ट्रेन|रेलगाड़ी)[^।?]{0,40}?(\d+(?:\.\d+)?)\s*(?:किमी\/घंटा|किलोमीटर प्रति घंटा|km\/h)/gi,
    300, "ajeeb tez chal");
  if (fastSpeed) return fastSpeed;
  // Ek din me 24 ghante se zyada, ek ghante me 60 minute se zyada nahi.
  const dayHours = scan(/एक दिन में\s*(\d+)\s*घंटे/g, 24, "ek din me ajeeb ghante");
  if (dayHours) return dayHours;
  const hourMinutes = scan(/एक घंटे में\s*(\d+)\s*मिनट/g, 60, "ek ghante me ajeeb minute");
  if (hourMinutes) return hourMinutes;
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
  // Ajeeb bade number (1550 bachcho ki class, 671 cm trijya,
  // 150 saal ki umar) — poori jaanch absurdNumberProblem me hai.
  const absurd = absurdNumberProblem(t);
  if (absurd) return absurd;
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
    // English roop me ajeeb bada number ho to bhi ruke (sab classes).
    ?? (q.textEn ? absurdNumberProblem(q.textEn) : null)
    // English me poora vaakya ho par poochha kuch na ho to adhoora
    // sawal hai (chhota fragment "Area of circle radius 7 cm." nahi
    // rukega — woh nikaalne ki baat saaf kehta hai).
    ?? (q.textEn && q.textEn.trim().split(/\s+/).length >= 8
      && /\b(is|are|was|were|joined|made|placed|kept)\b/i.test(q.textEn)
      && !hasAsk(q.textEn)
      ? "English sawal me kya nikaalna hai poochha hi nahi hai" : null)
    ?? twoPartProblem(text, q.answer ?? "")
    ?? (q.solutionHi !== undefined && q.solutionHi.trim().length < 8
      ? "hal adhoora hai" : null);
}

export const questionQualityOk = (q: QualityInput): boolean =>
  questionQualityProblem(q) === null;
