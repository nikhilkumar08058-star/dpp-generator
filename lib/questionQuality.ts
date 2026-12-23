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
  // Asal class level (3-12): custom class me teacher ka chuna
  // baseClass. Level-bandish (rinatmak/dashamlav) isi se lagegi,
  // sab classes ke liye ek hi niyam (Batch A).
  classNo?: number;
}

const PLACEHOLDER = /undefined|NaN|Infinity|\[object|TODO|lorem|XXX|__|\*\*/i;
const numsIn = (s: string): number[] =>
  [...(s ?? "").matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));

/** Adhoora sawal: data wala vaakya kata, number gayab, vaakya beech me toota. */
export function incompleteProblem(text: string, figure?: FigureSpec): string | null {
  const t = (text ?? "").trim();
  if (t.length < 15) return "sawal bahut chhota/adhoora hai";
  // Khaali jagah bharna kitab ka asal type hai (23 Dec): "______"
  // wahan placeholder nahi, sawal ka hissa hai. Baaki placeholder
  // (undefined/TODO/XXX) ab bhi rukenge.
  const isFillBlank = /खाली जगह|रिक्त स्थान|fill in the blank/i.test(t);
  if (PLACEHOLDER.test(isFillBlank ? t.replace(/_{3,}/g, " ") : t))
    return "sawal me khaali jagah/placeholder hai";
  // Vaakya beech me kata: aakhir me jodne wala shabd ya kata nishan.
  if (/(और|या|से|को|में|का|की|के|है कि|कि|,|:|;|—|–|-)\s*$/.test(t))
    return "sawal ka vaakya beech me kata hai";
  // Naap se pehle number gayab: "त्रिज्या सेमी है", "लंबाई मीटर है".
  if (/(त्रिज्या|व्यास|लंबाई|चौड़ाई|ऊँचाई|भुजा|परिमाप|क्षेत्रफल|आयतन)\s+(सेमी|मीटर|किमी|मिमी|वर्ग सेमी|घन सेमी)/.test(t))
    return "naap ka number gayab hai";
  if (/(सेमी|मीटर|किमी|मिमी|किग्रा|ग्राम|लीटर)\s+(है|हैं|थी|था)/.test(t)
    && !/\d\s*(वर्ग\s*|घन\s*)?(सेमी|मीटर|किमी|मिमी|किग्रा|ग्राम|लीटर)/.test(t))
    return "naap ka number gayab hai";
  // "आकृति में" bola par figure hi nahi — data gayab.
  if (/(आकृति|चित्र|figure|diagram)\s*(में|देख|से)/i.test(t) && !figure
    && !/\d/.test(t))
    return "aakriti ka data gayab hai";
  // "नीचे दिए गए आँकड़े" par koi number hi nahi.
  if (/(नीचे दिए|निम्नलिखित आँकड़|तालिका में दिए)/.test(t) && numsIn(t).length === 0)
    return "diye gaye aankde gayab hain";
  // Toota vaakya (Batch A, point 6): "यह भी ?", "और ?", vaakya
  // "भी" par khatm, dohra viram — aisa sawal paper me kabhi nahi.
  if (/(यह भी|वह भी|भी|और|तथा|या)\s*\?/.test(t)
    || /\b(also|and|or)\s*\?/i.test(t)
    || /(भी|और|तथा)\s*[।.]\s*$/.test(t)
    || /\?\s*[।.]/.test(t) || /।\s*\?/.test(t))
    return "sawal ka vaakya toota hai";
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
  if (/\b(find|what|how|which|when|where|why|calculate|compute|determine|evaluate|simplify|solve|prove|show|explain|write|fill|choose|select|state|give|name|draw|construct|verify|check|compare|arrange|convert|express|round|estimate|share|divide|multiply|add|subtract|factorise|factorize|expand|list|tick|mark|shade|colour|color|measure|count|classify|identify|distinguish|differentiate|complete|match|represent|plot|rotate|reflect|translate|enlarge|reduce|increase|decrease|nikaal|batao|bataiye|likho|likhiye|kitna|kitni|kitne|kya|kaun)\b/i.test(t))
    return true;
  // Vaakya ki shuruaat me aadesh wala shabd ("Make a pattern…",
  // "Use the scale…") bhi poochhna hai; beech me wahi shabd
  // data ho sakta hai ("double denominator", "simplest form").
  const first = t.trim().match(/^[A-Za-z]+/)?.[0].toLowerCase() ?? "";
  if (["look", "see", "observe", "make", "build", "use", "take", "put", "place", "keep",
    "cut", "fold", "open", "close", "turn", "read", "note",
    "copy", "repeat", "continue", "extend", "form", "join",
    "separate", "order", "double", "halve", "observe"].includes(first))
    return true;
  return false;
}

// --- English fragment sawal (Batch B, point 12) -------------------
// Kuch English sawal fragment the: "Volume of cube side 10 cm."
// — data hai, poochha kuch nahi. Aisa sawal paper me nahi
// jayega; jahan matlab saaf hai wahan use poora sawal banao
// ("Find the volume of a cube with side 10 cm."), jahan data
// hi gayab/toota hai wahan quality gate use rokega.
const EN_FINITE = /\b(is|are|was|were|has|have|had|will|would|can|could|should|must|joined|made|placed|kept|given|shown|drawn|cut|folded|sold|bought|shared|divided|increased|decreased|doubled|halved|changed|becomes|become|remains|remain|lies|lie|sits|stands|contains|contain|costs|cost|weighs|measures)\b/i;
const EN_SHAPE = "square|cube|rectangle|circle|triangle|cylinder|cone|sphere|cuboid|hemisphere|parallelogram|rhombus|trapezium|pentagon|hexagon|octagon";

function completeEnglishSentence(raw: string): string {
  const s = raw.trim().replace(/[.\s]+$/, "");
  if (!s) return raw;
  // "Volume?" jaisa ek-shabd fragment bhi poora sawal bane.
  if (s.endsWith("?") && s.split(/\s+/).length <= 3
    && !/\b(what|how|which|when|where|why|who)\b/i.test(s)) {
    const body = s.replace(/\?+$/, "").trim();
    return `Find the ${body.charAt(0).toLowerCase()}${body.slice(1)}.`;
  }
  if (hasAsk(s) || s.includes("?")) return `${s}${/[?]$/.test(raw.trim()) ? "" : "."}`;
  // "Bar graph values 3, 6, 6, 12" — data wala hissa, sawal nahi.
  const graphData = s.match(/^(bar graph|graph|table|pictograph)\s+values?\s+(.+)$/i);
  if (graphData)
    return `The ${graphData[1].toLowerCase()} shows the values ${graphData[2]}.`;
  // "Rs 465 shared equally among 15 friends" — data + chhupa sawal.
  const shared = s.match(/^(.+?)\s+(?:shared|divided) equally among\s+(.+)$/i);
  if (shared)
    return `${shared[1]} is shared equally among ${shared[2]}. `
      + "How much does each one get?";
  // "Square side 12 cm" — aakriti + naap wala data vaakya.
  const shapeData = s.match(new RegExp(
    `^(?:a\\s+|an\\s+|the\\s+)?(${EN_SHAPE})\\s+`
    + "(side|radius|diameter|length|breadth|height|base|perimeter|area)\\s+(.+)$", "i"));
  if (shapeData) {
    const shape = shapeData[1].toLowerCase();
    const article = /^[aeiou]/.test(shape) ? "An" : "A";
    return `${article} ${shape} has ${shapeData[2].toLowerCase()} ${shapeData[3]}.`;
  }
  // Poora vaakya (finite kriya hai) par poochha kuch nahi —
  // use yahin chhodo, quality gate faisla karega; andaza
  // laga kar sawal banana galat hoga.
  if (EN_FINITE.test(s)) return `${s}.`;
  // "Ratio 14:56 in simplest form" / "1/4+3/4 simplest form"
  const simplest = s.match(/^(.+?)\s+(?:in\s+)?simplest form$/i);
  if (simplest) {
    const body = simplest[1].trim();
    return /^ratio\b/i.test(body)
      ? `Write the ${body.charAt(0).toLowerCase()}${body.slice(1)} in simplest form.`
      : `Simplify ${body} and write it in simplest form.`;
  }
  // "Equivalent fraction of 3/4 with double denominator"
  if (/^equivalent fraction\b/i.test(s))
    return `Write an ${s.charAt(0).toLowerCase()}${s.slice(1)}.`;
  // Sirf hisaab/equation: "12 + 5", "x + 3 = 7" ("Value of
  // 2x+8 at x=6" ye nahi hai — woh neeche noun-phrase hai).
  if (/^[-+0-9a-zA-Z\s×÷*/().=]+$/.test(s) && /\d/.test(s)
    && /[+\-×÷*/=]/.test(s)
    && !/\b[a-zA-Z]{2,}\b/.test(s))
    return s.includes("=") && /[a-zA-Z]/.test(s)
      ? `Solve ${s}.` : `Find the value of ${s}.`;
  // Aam noun-phrase fragment: "Volume of cube side 10 cm",
  // "Mean of 15, 7, 23", "Complementary angle to 61°",
  // "Lines of symmetry and perimeter" — "Find the ..." jodo,
  // aakriti se pehle a/an aur naap se pehle with lagao.
  let body = s
    .replace(new RegExp(`\\bof\\s+(${EN_SHAPE})\\b`, "i"),
      (_m, shape: string) =>
        `of ${/^[aeiou]/i.test(shape) ? "an" : "a"} ${shape.toLowerCase()}`)
    .replace(new RegExp(
      `\\b(${EN_SHAPE})\\s+(side|radius|diameter|length|breadth|height)\\s+`,
      "gi"), "$1 with $2 ")
    .replace(/\s+/g, " ").trim();
  body = body.charAt(0).toLowerCase() + body.slice(1);
  return `Find the ${body}.`;
}

/**
 * English bhasha saaf karo (23 Dec, CL03 DPP 3 sawal 5:
 * "Find the look at the ruler... Find the a line segment
 * starts at 1 cm..."). Jo galti pakki taur par sudhar sakti
 * hai woh yahi sudhregi — purana bank sawal bhi paper par
 * saaf chhapega. Jo na sudhre use grammarProblem rokega.
 */
export function cleanEnglishGrammar(text: string): string {
  let t = text ?? "";
  if (!t || /[\u0900-\u097f]/.test(t)) return text;
  t = t
    // "Find the look at the ruler" -> "Look at the ruler"
    .replace(/\bFind the (look|see|read|observe)\b/gi,
      (_m, v: string) => v.charAt(0).toUpperCase() + v.slice(1).toLowerCase())
    .replace(/\b(find|calculate|compute) the (look|see|read|observe)\b/gi, "$2")
    // "the a / the an / a the" -> ek hi article
    .replace(/\bthe (a|an)\b/gi, "the")
    .replace(/\b(a|an) (the)\b/gi, "the")
    .replace(/\b(a|an) (a|an)\b/gi, "$1")
    // "a line segment starts at" -> "a line segment that starts at"
    .replace(/\b(line segment|segment|line|ray) (starts|begins|ends) at\b/gi,
      "$1 that $2 at")
    // Dohra shabd: "the the", "is is"
    .replace(/\b(\w+) \1\b/gi, "$1")
    // "Find length of" -> "Find the length of"
    .replace(/\b(Find|Calculate|Compute) (length|area|perimeter|volume|value|sum|difference|product) of\b/g,
      "$1 the $2 of")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([.?!,])/g, "$1")
    .trim();
  // Vaakya ki shuruaat bada akshar.
  t = t.replace(/(^|[.?!]\s+)([a-z])/g,
    (_m, pre: string, ch: string) => pre + ch.toUpperCase());
  return t;
}

/** Bhasha ki galti jo sudhar ke baad bhi bachi — sawal rukega. */
export function grammarProblem(q: QualityInput): string | null {
  const en = cleanEnglishGrammar(q.textEn ?? "");
  if (en && !/[\u0900-\u097f]/.test(en)) {
    if (/\b(find|calculate|compute) the (look|see|read|observe|a|an)\b/i.test(en)
      || /\bthe (a|an)\b/i.test(en)
      || /\b(a|an) (the|a|an)\b/i.test(en)
      || /\b(\w+) \1\b/i.test(en.replace(/\b(ha|ho)\b/gi, ""))
      || /\b(segment|line|ray) (starts|ends) at\b/i.test(en)
        && !/\bthat (starts|ends) at\b/i.test(en))
      return "English bhasha galat hai";
  }
  const hi = q.textHi ?? "";
  if (hi) {
    // Dohra shabd aur pakki ling galti — saaf Hindi hi chhapegi.
    if (/(का का|की की|में में|है है|हैं हैं|को को|से से|और और)/.test(hi)
      || /रेखाखंड का लंबाई/.test(hi)
      || /किरण का लंबाई/.test(hi)
      || /रेखा का लंबाई/.test(hi))
      return "Hindi bhasha galat hai";
  }
  return null;
}

/** English sawal ko poora vaakya banao — fragment paper par
 *  kabhi nahi chhapega. Hindi text par koi asar nahi. */
export function completeEnglishQuestion(text: string): string {
  const t = (text ?? "").trim();
  if (!t || /[\u0900-\u097f]/.test(t)) return text;
  // Vaakya-vaakya karke: data wala hissa bhi poora, poochhne
  // wala hissa bhi poora ("Square side 12 cm. Lines of
  // symmetry and perimeter." dono sudhrenge).
  const parts = cleanEnglishGrammar(t).split(/(?<=[.?])\s+/).filter(Boolean);
  if (!parts.length) return text;
  const out = parts.map(completeEnglishSentence).join(" ");
  return out.replace(/\s+/g, " ").trim();
}

/** English sawal fragment/toota hai kya — jo sudhar sakta hai
 *  woh completeEnglishQuestion se poora banta hai, jo data
 *  gayab/toota hai woh yahan rukega. */
export function englishFragmentProblem(textEn?: string): string | null {
  const t = (textEn ?? "").trim();
  if (!t) return null;
  if (/[\u0900-\u097f]/.test(t)) return null; // Hindi alag jaanch
  // Vaakya beech me kata: aakhir me jodne wala shabd.
  if (/\b(of|to|with|and|or|the|a|an|in|on|by|for|from|at|is|are)\s*[.]?\s*$/i.test(t)
    && !hasAsk(t))
    return "English sawal ka vaakya beech me kata hai";
  // Naap se pehle number gayab: "radius cm", "side cm is".
  if (/\b(radius|diameter|side|length|breadth|height|perimeter|area|volume)\s+(cm|mm|km|kg|m|metres?|centimetres?)\b/i.test(t)
    && !/\d\s*(cm|mm|km|kg|m|metres?|centimetres?)\b/i.test(t))
    return "English sawal me naap ka number gayab hai";
  if (hasAsk(t)) return null;
  const completed = completeEnglishQuestion(t);
  // Sudhar ke baad bhi poochha kuch nahi (sirf data wala poora
  // vaakya, jaise "The cube is kept on the table.") — adhoora
  // sawal paper me nahi jayega.
  if (!hasAsk(completed))
    return "English sawal me kya nikaalna hai poochha hi nahi hai";
  return null;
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
  // Prayikta 0 se 1 ke beech hi hoti hai. "Prayikta ka 52 guna"
  // wala sawal isse bahar hai — wahan jawab guna hokar 1 se bada
  // hona hi sahi hai (Batch B point 12).
  if (/प्रायिकता|probability/i.test(t) && !/गुना|times/i.test(t)) {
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


// --- Galat hisaab checker (Batch A, point 6) ----------------------
// "12+5=18" jaisa galat hisaab sawal, hal ya jawab — kahin bhi ho,
// sawal pass nahi hoga. Sirf shudh ank-hisaab jaancha jata hai:
// akshar wala samikaran (2x+3=7), anupaat (2:3=4:6), pratishat,
// pi=22/7 jaisi baatein is jaanch se bahar hain, taaki sahi sawal
// galti se na ruke. Dashamlav gol kiya jawab chalega (10/3=3.33).
function evalArith(expr: string): number | null {
  const t = expr.replace(/,/g, "").replace(/−/g, "-")
    .replace(/×/g, "*").replace(/÷/g, "/").trim();
  if (!t || !/^[0-9.+\-*/() ]+$/.test(t)) return null;
  if (/\d\s+\d/.test(t.replace(/\s*([+\-*/()])\s*/g, "$1")))
    return null; // mishrit bhinn "1 1/2" — andaza nahi lagayenge
  let i = 0;
  const peek = () => t[i];
  function parseExpr(): number | null {
    let v = parseTerm();
    if (v === null) return null;
    while (peek() === " ") i++;
    while (peek() === "+" || peek() === "-") {
      const op = t[i++];
      const w = parseTerm();
      if (w === null) return null;
      v = op === "+" ? v + w : v - w;
      while (peek() === " ") i++;
    }
    return v;
  }
  function parseTerm(): number | null {
    let v = parseFactor();
    if (v === null) return null;
    while (peek() === " ") i++;
    while (peek() === "*" || peek() === "/") {
      const op = t[i++];
      const w = parseFactor();
      if (w === null || (op === "/" && w === 0)) return null;
      v = op === "*" ? v * w : v / w;
      while (peek() === " ") i++;
    }
    return v;
  }
  function parseFactor(): number | null {
    while (peek() === " ") i++;
    if (peek() === "(") {
      i++;
      const v = parseExpr();
      while (peek() === " ") i++;
      if (v === null || peek() !== ")") return null;
      i++;
      return v;
    }
    if (peek() === "-" || peek() === "+") {
      const sign = peek() === "-" ? -1 : 1;
      i++;
      const v = parseFactor();
      return v === null ? null : sign * v;
    }
    const m = t.slice(i).match(/^\d+(?:\.\d+)?/);
    if (!m) return null;
    i += m[0].length;
    return Number(m[0]);
  }
  const v = parseExpr();
  while (peek() === " ") i++;
  return v !== null && i === t.length && Number.isFinite(v) ? v : null;
}

const plainDecimalPlaces = (seg: string): number | null => {
  const m = seg.trim().match(/^-?\d+\.(\d+)$/);
  return m ? m[1].length : null;
};

function arithEqual(aSeg: string, a: number, bSeg: string, b: number): boolean {
  const diff = Math.abs(a - b);
  if (diff < 1e-9) return true;
  // Gol kiya dashamlav jawab chalega: 10/3 = 3.33 sahi, 3.34 galat.
  for (const seg of [aSeg, bSeg]) {
    const places = plainDecimalPlaces(seg);
    if (places !== null && diff <= 0.5 * 10 ** -places + 1e-9) return true;
  }
  return diff <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
}

/** Ek text me likha har "hisaab = maan" jaancho. Galat mile to wajah. */
export function arithmeticProblemInText(text: string): string | null {
  const t = (text ?? "").replace(/≈/g, " ~ ");
  // Hisaab ki ladi: ank-hisaab (= ank-hisaab)+ , beech me akshar nahi.
  const chainRe = /-?[0-9(][0-9.,+\-−×÷*/() ]*=[0-9.,+\-−×÷*/() ]*[0-9)]/g;
  for (const m of t.matchAll(chainRe)) {
    const before = t[(m.index ?? 0) - 1] ?? "";
    const after = t[(m.index ?? 0) + m[0].length] ?? "";
    // Anupaat/samaye ke baad wala tukda (2:3=4:6) hisaab nahi hai.
    if (before === ":" || after === ":" || before === "%" || before === "°")
      continue;
    const segs = m[0].split("=").map((x) => x.trim());
    if (segs.length < 2) continue;
    const vals = segs.map(evalArith);
    if (vals.some((v) => v === null)) continue;
    // Kisi ek hisse me asal hisaab (+-×÷) ho tabhi jaanch — "17=17"
    // ya tarikh jaisi barabari par sawal nahi rukega.
    const hasOp = segs.some((seg) => /[+×÷*/]/.test(seg)
      || /\d\s*[-−]\s*\d/.test(seg));
    if (!hasOp) continue;
    const plain = (seg: string) => /^-?\d+(?:\.\d+)?$/.test(seg.trim());
    for (let k = 0; k + 1 < segs.length; k++) {
      if (!plain(segs[k]) && !plain(segs[k + 1])) continue;
      if (!arithEqual(segs[k], vals[k] as number, segs[k + 1], vals[k + 1] as number))
        return `galat hisaab likha hai (${segs[k]} = ${segs[k + 1]})`;
    }
  }
  return null;
}

/** Seedha hisaab poochha ho ("12 + 5 kitna hai?") to jawab wahi ho.
 *  Sirf saaf roop jaancha jata hai — "ankon ka yog", "dahai wale
 *  sthan par 8 jodne" jaise sawal isse nahi rukenge. */
export function directArithmeticProblem(
  text: string, answer: string,
): string | null {
  const ans = (answer ?? "").trim().match(/^(-?\d+(?:\.\d+)?)\s*\S{0,12}$/);
  if (!ans) return null;
  const ansVal = Number(ans[1]);
  const t = text ?? "";
  let want: number | null = null;
  // Roop 1: "12 + 5 kitna/ka maan hoga?" — hisaab sawal ki shuruaat
  // me ya "nikaliye: 12 + 5" jaise saaf roop me ho.
  const expr = t.match(
    /(?:^|[:：]\s*)(-?\d+(?:\.\d+)?)\s*([+\-−×÷*/])\s*(-?\d+(?:\.\d+)?)\s*(?:कितना|कितनी|का मान|होगा|=|\?|।|$)/);
  if (expr && numsIn(t).length === 2) {
    const a = Number(expr[1]), b = Number(expr[3]);
    want = expr[2] === "+" ? a + b
      : expr[2] === "-" || expr[2] === "−" ? a - b
      : expr[2] === "×" || expr[2] === "*" ? a * b
      : b !== 0 ? a / b : null;
  }
  // Roop 2: "12 aur 5 ka yog/antar/gunanphal kitna hai?"
  if (want === null) {
    const word = t.match(
      /(\d+(?:\.\d+)?)\s*(?:और|and)\s*(\d+(?:\.\d+)?)\s*(?:का|of)?\s*(योग|अंतर|गुणनफल|sum|difference|product)/i)
      ?? t.match(/(योग|अंतर|गुणनफल|sum|difference|product)[^।?]{0,20}?(\d+(?:\.\d+)?)\s*(?:और|and)\s*(\d+(?:\.\d+)?)/i);
    if (word && numsIn(t).length === 2) {
      const isWordFirst = /योग|अंतर|गुणनफल|sum|difference|product/i.test(word[1]);
      const a = Number(isWordFirst ? word[2] : word[1]);
      const b = Number(isWordFirst ? word[3] : word[2]);
      const op = (isWordFirst ? word[1] : word[3]).toLowerCase();
      if (/अंतर|difference/.test(op)) {
        if (Math.abs(ansVal - Math.abs(a - b)) < 1e-9
          || Math.abs(ansVal - (a - b)) < 1e-9) return null;
        want = Math.abs(a - b);
      } else want = /गुणनफल|product/.test(op) ? a * b : a + b;
    }
  }
  if (want === null || !Number.isFinite(want)) return null;
  const places = plainDecimalPlaces(ans[1]);
  const tol = places !== null ? 0.5 * 10 ** -places + 1e-9 : 1e-9;
  return Math.abs(ansVal - want) <= tol
    ? null : `seedhe hisaab ka jawab galat hai (sahi ${want})`;
}

// --- Level bandish (Batch A, point 3) ------------------------------
// Sab classes ke liye ek niyam: Class 3-5 me rinatmak sankhya
// nahi (purnank Class 6 se), Class 3 me dashamlav nahi, aur
// be-matlab wrapper sawal kisi class me nahi.
const BE_MATLAB = [
  /100\s*से\s*कितना\s*अलग/,
  /1000\s*के\s*बीच\s*कितना\s*अंतर/,
  /पहले\s*विद्यार्थी\s*का\s*उत्तर[^।?]*दूसरे\s*का\s*उत्तर\s*उससे\s*\d+\s*कम/,
  /(?:HCF|LCM)\s*को\s*\d+\s*बराबर\s*भागों\s*में/,
  /^\s*\d+\s*[+\-−×÷]\s*\d+\s*को\s*\d+\s*बराबर\s*भागों\s*में/,
  /का\s*\d+\/\d+\s*भाग\s*को\s*\d+\s*बराबर\s*भागों\s*में/,
  /तिगुने\s*और\s*उसी\s*मान\s*का\s*अंतर/,
  /निकालिए\s*और\s*उसका\s*दोगुना\s*भी/,
  /different from 100\b/i,
];

function hasNegativeNumber(text: string): boolean {
  const t = text ?? "";
  for (const m of t.matchAll(/[-−]\d/g)) {
    const at = m.index ?? 0;
    // Minus se pehle wala asal akshar: ank ho to ye ghataav hai
    // ("12-5"), rinatmak sankhya nahi. Bracket/barabar/comma/
    // shuruaat ke baad wala minus hi rinatmak sankhya hai.
    let j = at - 1;
    while (j >= 0 && t[j] === " ") j--;
    if (j < 0) return true;
    if (/[0-9A-Za-z°%²³)]/.test(t[j])) continue;
    return true;
  }
  return /ऋणात्मक/.test(t);
}

export function levelProblem(q: QualityInput): string | null {
  const cls = q.classNo;
  const text = `${q.textHi ?? ""} ${q.textEn ?? ""}`;
  for (const re of BE_MATLAB)
    if (re.test(q.textHi ?? "") || re.test(q.textEn ?? ""))
      return "be-matlab wrapper sawal hai";
  if (cls !== undefined && cls >= 3 && cls <= 5) {
    if (hasNegativeNumber(text) || hasNegativeNumber(q.answer ?? ""))
      return `Class ${cls} me rinatmak sankhya wala sawal nahi aayega`;
  }
  if (cls === 3) {
    const noDate = (x: string) => x.replace(/\d+\.\d+\.\d+/g, "");
    if (/\d\.\d/.test(noDate(q.answer ?? ""))
      || /\d\.\d/.test(noDate(q.textHi ?? "")))
      return "Class 3 me dashamlav wala sawal/jawab nahi aayega";
  }
  return null;
}

/** English roop me dusra hissa gayab (Batch A, point 6): Hindi me
 *  do hisse poochhe hon (maan + kyon, ya do maan) aur English me
 *  sirf pehla hissa ho to English paper wala bachcha dusra hissa
 *  jaan hi nahi payega, par Answer Key me uska jawab aayega.
 *  Aisa sawal English paper me nahi jayega; Hindi paper par is
 *  jaanch ka asar nahi (wahan poora sawal chhapta hai). */
export function englishMissingPartProblem(
  textHi: string, textEn?: string,
): string | null {
  const hi = textHi ?? "";
  const en = (textEn ?? "").trim();
  if (!en) return null; // khaali English alag jaanch se rukta hai
  const hiAsk = hi.split(/(?<=[।?])\s+/)
    .filter((x) => /(कितना|कितनी|कितने|क्या|कौन|क्यों|निकालिए|ज्ञात|बताइए|लिखिए|समझाइए|सिद्ध|जाँचिए|तुलना|अनुमान|होगा या|है या नहीं)/.test(x)).length;
  if (hiAsk < 2) return null;
  const enAsk = en.split(/(?<=[.?])\s+/)
    .filter((x) => /\?|\b(find|what|how|which|why|calculate|determine|evaluate|simplify|solve|prove|show|explain|write|state|give|name|verify|check|compare|also)\b/i.test(x)).length;
  // "kyon" wala hissa English me bhi ho.
  if (/(क्यों|कारण|समझाइए)/.test(hi)
    && !/\b(why|reason|explain)\b/i.test(en))
    return "English sawal me kyon wala hissa gayab hai";
  if (enAsk >= 2) return null;
  // "Volume and slant height." jaisa chhota roop dono maan kehta
  // hai — woh dusra hissa gayab nahi hai.
  if (hiAsk === 2 && /\band\b/i.test(en)
    && en.split(/\s+/).length >= 4) return null;
  const hiWords = hi.split(/\s+/).length;
  const enWords = en.split(/\s+/).length;
  if (enWords < hiWords * 0.55)
    return "English sawal me dusra hissa gayab hai";
  return null;
}

/** Poori quality jaanch — wajah mile to sawal DPP/bank me nahi jayega. */
export function questionQualityProblem(q: QualityInput): string | null {
  const text = q.textHi ?? "";
  return incompleteProblem(text, q.figure)
    ?? impossibleProblem(text, q.answer ?? "")
    // English roop me ajeeb bada number ho to bhi ruke (sab classes).
    ?? (q.textEn ? absurdNumberProblem(q.textEn) : null)
    // English fragment (Batch B, point 12): "Volume of cube side
    // 10 cm." jaisa fragment completeEnglishQuestion se poora
    // sawal ban kar chhapega, isliye woh yahan nahi rukega. Par
    // data gayab/toota fragment aur sirf-data wala vaakya
    // (poochha kuch nahi) paper me kabhi nahi jayega.
    ?? englishFragmentProblem(q.textEn)
    ?? grammarProblem(q)
    // Galat hisaab (12+5=18) sawal/hal/jawab kahin bhi ho to ruke,
    // aur level-bandish (Class 3 rinatmak/dashamlav) pakki — DPP
    // aur Test Paper dono me, sab classes me (Batch A).
    ?? arithmeticProblemInText(text)
    ?? (q.textEn ? arithmeticProblemInText(q.textEn) : null)
    ?? arithmeticProblemInText(q.answer ?? "")
    ?? (q.solutionHi ? arithmeticProblemInText(q.solutionHi) : null)
    ?? directArithmeticProblem(text, q.answer ?? "")
    ?? levelProblem(q)
    ?? twoPartProblem(text, q.answer ?? "")
    ?? (q.solutionHi !== undefined && q.solutionHi.trim().length < 8
      ? "hal adhoora hai" : null);
}

export const questionQualityOk = (q: QualityInput): boolean =>
  questionQualityProblem(q) === null;
