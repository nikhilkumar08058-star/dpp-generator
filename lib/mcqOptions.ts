// MCQ vikalp ki sakht jaanch (Manish shikayat 20 Dec 2026, sawal 37):
// √139 ke vikalp "(a) 12 aur 12 ke beech (b) 22 aur 12 ke beech" ban gaye
// the — jawab ke pehle number ko +1/-1/×2 karke vikalp banane se
// na-mumkin vikalp bane. Niyam: chaaro vikalp alag, samajh aane layak,
// na-mumkin bilkul nahi (ek hi sankhya ke beech, ulta kram, HCF/LCM 0).
// Ye jaanch template, AI (hybrid) aur purane bank — teeno par lagti hai.
import { cleanDecimalNumbers } from "./mathText";

// Vikalp ki pehchan maan se ho, likhne ke roop se nahi (Batch A):
// "6" aur "06", "6.0" aur "6", "1/2" aur "2/4", "6 सेमी" aur
// "6सेमी" — ye sab ek hi jawab hain, MCQ me do baar nahi aayenge.
const gcdN = (a: number, b: number): number => (b === 0 ? a : gcdN(b, a % b));
export const normalizeOption = (s: string) =>
  cleanDecimalNumbers(s).toLowerCase()
    .replace(/₹\s*/g, "रुपये ")
    .replace(/(-?\d+)\s*\/\s*(\d+)/g, (_m, a: string, b: string) => {
      const x = Number(a), y = Number(b);
      if (!y) return `${a}/${b}`;
      const g = gcdN(Math.abs(x), y) || 1;
      return y / g === 1 ? String(x / g) : `${x / g}/${y / g}`;
    })
    .replace(/-?\d+(?:\.\d+)?/g, (m) => String(Number(m)))
    .replace(/\s+/g, " ")
    .replace(/([0-9])\s+(सेमी|मीटर|किमी|मिमी|किग्रा|ग्राम|लीटर|रुपये)/g, "$1$2")
    .replace(/([0-9])\s+(cm|mm|km|kg|m)\b/g, "$1$2")
    .replace(/[।.]+$/g, "").trim();

/**
 * Jawab aur vikalp ek saath saaf karo (Manish 22 Dec 2026): lambe
 * dashamlav (5.555555555555555) 2 ank tak gol hon, aur gol karne
 * ke baad bhi sahi jawab vikalpon me ek hi baar ho, koi vikalp
 * dohraaya na jaye. Sirf display gol karne se Answer Key ka jawab
 * aur vikalp ka maan alag dikh sakta tha — isliye asal maan yahi
 * saaf hota hai, template/AI/purana bank teeno ke liye.
 * Saaf set na bane (do vikalp gol hokar ek ho jayein, jawab ek
 * baar saaf na mile) to null — bulane wala MCQ nahi banayega.
 */
export function cleanMcqDecimals(
  options: string[] | undefined, answer: string,
): { options: string[]; answer: string } | null {
  if (!options || options.length !== 4) return null;
  const cleanOptions = options.map((o) => cleanDecimalNumbers(o));
  const cleanAnswer = cleanDecimalNumbers(answer);
  const norm = cleanOptions.map(normalizeOption);
  if (new Set(norm).size !== 4) return null;
  if (norm.filter((x) => x === normalizeOption(cleanAnswer)).length !== 1)
    return null;
  return { options: cleanOptions, answer: cleanAnswer };
}

/**
 * "तरीका लिखिए" / "कारण लिखिए" / "समझाइए" wala sawal MCQ me
 * kabhi nahi (Manish 22 Dec 2026) — aisa sawal subjective hi
 * banege: bachche ko tareeka/karan likhna hai, vikalp chunna nahi.
 * Hindi, English aur Roman Hindi — teeno roop pakde jayein.
 * Sirf "क्यों" ya "बताइए" akela kaafi nahi (woh aam sawal hai);
 * likhne/samjhane ki saaf maang ho tabhi subjective-only hai.
 */
const SUBJECTIVE_ONLY = new RegExp([
  // Hindi: tareeka/vidhi likho-batao-samjhao
  "(?:तरीका|तरीके|विधि|ढंग)[^।?]{0,30}?(?:लिखिए|लिखो|बताइए|बताओ|समझाइए|समझाओ|दिखाइए)",
  "(?:लिखिए|बताइए)[^।?]{0,20}?(?:तरीका|विधि)",
  // Hindi: karan likho-batao-do, karan sahit/ke saath
  "कारण[^।?]{0,30}?(?:लिखिए|लिखो|बताइए|बताओ|दीजिए|दो|समझाइए|सहित|के साथ)",
  "(?:लिखिए|बताइए)[^।?]{0,20}?कारण",
  // Hindi: samjhaiye, poora hal likhiye/dikhaiye, siddh kijiye
  "समझाइए|समझाओ|समझाकर लिखिए",
  "(?:पूरा|अपना) हल[^।?]{0,20}?(?:लिखिए|दिखाइए|बताइए)",
  "चरण-दर-चरण|चरण दर चरण",
  "सिद्ध कीजिए|सिद्ध करो|प्रमाणित कीजिए",
  // English
  "\\bexplain\\b|\\bjustify\\b|\\bgive (?:the )?reason\\b",
  "\\b(?:describe|write|show|state) (?:your |the )?(?:method|working|steps|reason)\\b",
  "\\bshow your (?:working|method|steps)\\b|\\bstep[- ]by[- ]step\\b",
  "\\bprove that\\b",
  // Roman Hindi (purana bank)
  "\\b(?:tarika|tareeka|vidhi)\\b[^.?]{0,30}?\\b(?:likhiye|likho|bataiye|samjhaiye)\\b",
  "\\bkaran\\b[^.?]{0,30}?\\b(?:likhiye|likho|bataiye|sahit)\\b",
  "\\bsamjhaiye\\b|\\bsamjhao\\b",
].join("|"), "i");
export const isSubjectiveOnlyQuestion = (
  textHi?: string, textEn?: string,
): boolean => SUBJECTIVE_ONLY.test(textHi ?? "") || SUBJECTIVE_ONLY.test(textEn ?? "");

// Bharne wale bekaar vikalp — bachche ko kuch nahi sikhate, DPP me nahi.
const FILLER = /^(inme se koi nahi|इनमें से कोई नहीं|dono sahi hain|दोनों सही हैं|pata nahi chal sakta|पता नहीं चल सकता|upar ke sabhi|ऊपर के सभी)$/i;

const NUM = "-?\\d+(?:\\.\\d+)?";

/** Ek vikalp me na-mumkin baat hai to wajah, warna null. */
export function optionProblem(option: string): string | null {
  const o = option.trim();
  if (!o) return "vikalp khaali hai";
  if (FILLER.test(normalizeOption(o))) return "bharne wala bekaar vikalp hai";
  // "X aur Y ke beech" / "between X and Y" — X < Y hona hi chahiye.
  const betweenHi = o.match(new RegExp(`(${NUM})\\s*(?:और|तथा|and|,)\\s*(${NUM})\\s*(?:के\\s*)?(?:बीच|between)`, "i"));
  const betweenEn = o.match(new RegExp(`between\\s+(${NUM})\\s+and\\s+(${NUM})`, "i"));
  const between = betweenHi ?? betweenEn;
  if (between) {
    const x = Number(between[1]), y = Number(between[2]);
    if (!(x < y)) return `"${x} aur ${y} ke beech" na-mumkin hai`;
    // "Z ke paas / closer to Z" — Z unhi do me se ek ho.
    const near = o.match(new RegExp(`(${NUM})\\s*के\\s*(?:ज़्यादा\\s*)?पास`))
      ?? o.match(new RegExp(`closer to\\s+(${NUM})`, "i"));
    if (near && Number(near[1]) !== x && Number(near[1]) !== y)
      return `"${near[1]} ke paas" un do sankhyaon me se nahi hai`;
  }
  // "X se Y tak" — ulta kram na-mumkin.
  const range = o.match(new RegExp(`(${NUM})\\s*से\\s*(${NUM})\\s*तक`));
  if (range && !(Number(range[1]) < Number(range[2])))
    return `"${range[1]} se ${range[2]} tak" ulta kram hai`;
  // HCF/LCM kabhi 0 ya rinatmak nahi.
  const hcfLcm = o.match(new RegExp(`(?:HCF|LCM)\\s*=?\\s*(${NUM})`, "i"));
  if (hcfLcm && Number(hcfLcm[1]) <= 0) return "HCF/LCM 0 ya rinatmak na-mumkin hai";
  // HCF hamesha LCM ko poora baantta hai — "HCF 7, LCM 72" jaisa
  // vikalp na-mumkin hai (Batch B point 11 jaanch me pakda gaya).
  const hcfPair = o.match(new RegExp(`HCF\\s*=?\\s*(${NUM})`, "i"));
  const lcmPair = o.match(new RegExp(`LCM\\s*=?\\s*(${NUM})`, "i"));
  if (hcfPair && lcmPair) {
    const h = Number(hcfPair[1]), l = Number(lcmPair[1]);
    if (!(h > 0 && l > 0 && Number.isInteger(h) && Number.isInteger(l)
      && l % h === 0))
      return "HCF, LCM ko poora nahi baantta — na-mumkin vikalp hai";
  }
  // Har me shunya wala bhinn, 360 degree se bada kon na-mumkin.
  if (/\/\s*0(?!\d)/.test(o)) return "har me shunya na-mumkin hai";
  const deg = o.match(new RegExp(`^(${NUM})\\s*°`));
  if (deg && (Number(deg[1]) < 0 || Number(deg[1]) >= 360))
    return "kon na-mumkin hai";
  if (/प्रायिकता|probability/i.test(o)) {
    const f = o.match(/(\d+)\s*\/\s*(\d+)/);
    if (f && Number(f[1]) > Number(f[2])) return "prayikta 1 se zyada na-mumkin hai";
  }
  // Euclid roop "aq + b" me shesh b hamesha a se chhota hota hai —
  // "3q + 3", "5q + 5" jaisa vikalp na-mumkin hai (23 Dec jaanch:
  // Real Numbers me "(a) 4q (b) 3q (c) 1q (d) 2q" jaise bekaar
  // vikalp aaye the, sawal ke roop se matlab hi nahi tha).
  const formOpt = o.match(/^(\d+)\s*q\s*\+\s*(\d+)$/i);
  if (formOpt && Number(formOpt[2]) >= Number(formOpt[1]))
    return `"${o}" roop na-mumkin hai — shesh bhaajak se chhota hota hai`;
  // Lambai/kshetrafal/aayatan/vajan rinatmak nahi.
  if (new RegExp(`^-\\s*\\d+(?:\\.\\d+)?\\s*(सेमी|मीटर|किमी|मिमी|किग्रा|ग्राम|लीटर|cm|km|mm|kg)`, "i").test(o))
    return "rinatmak lambai/vajan na-mumkin hai";
  return null;
}

/** Poore MCQ vikalp-set ki jaanch: 4 alag, jawab ek baar, koi na-mumkin nahi.
 *  Jaanch gol kiye hue maan par hoti hai — 5.5555 aur 5.5556 alag
 *  dikhein par gol hokar dono 5.56 ban jayein to woh dohraaya
 *  vikalp hai, MCQ nahi banega (Manish 22 Dec 2026). */
export function mcqOptionsProblem(options: string[] | undefined, answer: string): string | null {
  if (!options || options.length !== 4) return "MCQ ke 4 vikalp nahi hain";
  const clean = cleanMcqDecimals(options, answer);
  if (!clean) {
    const norm = options.map(normalizeOption);
    return new Set(norm).size !== 4
      ? "vikalp gol karne ke baad dohraaye gaye hain"
      : "jawab vikalpon me ek baar saaf nahi hai";
  }
  for (const o of clean.options) {
    const p = optionProblem(o);
    if (p) return p;
  }
  // Jawab Euclid roop "aq + b" ho to chaaro vikalp usi bhaajak a
  // ke roop hon — "3q + 1" ke vikalp "4q + 3" kabhi nahi, sawal
  // me diye roop (3q, 3q + 1, 3q + 2) se bahar ka vikalp bekaar
  // hai, bachcha bina soche kaat deta hai.
  const ansForm = clean.answer.trim().match(/^(\d+)\s*q(?:\s*\+\s*(\d+))?$/i);
  if (ansForm) {
    const a = Number(ansForm[1]);
    for (const o of clean.options) {
      const f = o.trim().match(/^(\d+)\s*q(?:\s*\+\s*(\d+))?$/i);
      if (!f || Number(f[1]) !== a || Number(f[2] ?? 0) >= a)
        return `vikalp "${o}" sawal ke roop (${a}q wale) se bahar hai`;
    }
  }
  return mcqTrickyProblem(clean.options, clean.answer);
}

/**
 * MCQ tricky hai ya nahi (Batch B point 11): sirf pehla number
 * badal-badal kar bane vikalp, ya jawab ke ±1/±2 wale vikalp —
 * bachcha bina soche kaat deta hai, aisa MCQ nahi chalega.
 * Har galat vikalp kisi aam galti jaisa ho. Ye jaanch template,
 * AI aur purane bank — teeno par lagti hai (mcqOptionsProblem se).
 */
export function mcqTrickyProblem(options: string[], answer: string): string | null {
  const numsOf = (x: string) => [...x.matchAll(/-?\d+(?:\.\d+)?/g)]
    .map((m) => Number(m[0]));
  const ansNums = numsOf(answer);
  const distractors = options.filter(
    (o) => normalizeOption(o) !== normalizeOption(answer));
  if (distractors.length !== 3) return null; // dohraaya upar pakda gaya
  // Shudh sankhya jawab: teeno vikalp ±1/±2 ke andar = tricky nahi.
  if (ansNums.length === 1 && Math.abs(ansNums[0]) > 10) {
    const dNums = distractors.map(numsOf);
    if (dNums.every((d) => d.length === 1
      && Math.abs(d[0] - ansNums[0]) <= 2))
      return "vikalp sirf ±1/±2 hain, tricky nahi hain";
    // Galat vikalp jawab ke bahut paas na hon (Error list Batch C,
    // point 20): do ya zyada vikalp ±1 par hon to bachcha andaze
    // se kaat deta hai — aisa set nahi chalega. Ek kareebi aam-galti
    // wala vikalp chalega, baaki sochne par majboor karein.
    const within1 = dNums.filter((d) => d.length === 1
      && Math.abs(d[0] - ansNums[0]) <= 1).length;
    if (within1 >= 2)
      return "do vikalp jawab ke ±1 par hain, bahut paas hain";
    // Bade jawab par teeno vikalp 5% ke andar chipke hon to bhi
    // bahut paas hain — hisaab ki aam galti itni chhoti nahi hoti.
    if (Math.abs(ansNums[0]) >= 50 && dNums.every((d) => d.length === 1
      && Math.abs(d[0] - ansNums[0]) <= Math.abs(ansNums[0]) * 0.05))
      return "teeno vikalp jawab ke 5% ke andar chipke hain";
  }
  // Do ya zyada number wala jawab: teeno galat vikalp me sirf
  // pehla number badla ho, baaki number jawab jaise hi hon —
  // sirf pehla number badalna band (Batch B point 11).
  if (ansNums.length >= 2) {
    const onlyFirst = distractors.every((o) => {
      const d = numsOf(o);
      return d.length === ansNums.length
        && d[0] !== ansNums[0]
        && d.slice(1).every((v, i) => v === ansNums[i + 1]);
    });
    if (onlyFirst)
      return "vikalp sirf pehla number badal kar bane hain, tricky nahi hain";
  }
  return null;
}

export const mcqOptionsSensible = (options: string[] | undefined, answer: string) =>
  mcqOptionsProblem(options, answer) === null;

/** Bank ka purana sawal DPP me jaane layak hai? (MCQ ho to vikalp jaanch.)
 *  Tarika/karan/samjhaiye wala purana MCQ bank sawal bhi MCQ hisse
 *  me nahi jayega — woh subjective sawal hai (Manish 22 Dec 2026). */
export function questionOptionsOk(q: {
  type: string; options?: string[]; answer: string;
  textHi?: string; textEn?: string;
}): boolean {
  if (q.type !== "mcq") return true;
  if (isSubjectiveOnlyQuestion(q.textHi, q.textEn)) return false;
  return mcqOptionsSensible(q.options, q.answer);
}

// Vikalp ka number bhi 2 dashamlav ank tak hi gol (5.5555 -> 5.56,
// 55.00000000000001 -> 55) — lamba dashamlav vikalp kabhi na bane.
const fmt = (x: number) => cleanDecimalNumbers(String(x));

/**
 * Jawab se samajhdari wale galat vikalp banao — digit andhadhundh nahi.
 * "11 aur 12 ke beech, 12 ke paas" -> padosi jode (10-11, 12-13) aur
 * wahi joda galat "paas" ke saath. Aam jawab me number chhota badlav,
 * par har ummeedvaar optionProblem se guzre aur dhanatmak jawab ka
 * vikalp rinatmak/0 na bane. 3 saaf vikalp na banein to kam lautao —
 * bulane wala MCQ nahi banayega, bekaar vikalp nahi ghusayega.
 */
export function makeAnswerDistractors(rawAns: string, seed = 0): string[] {
  // Jawab pehle gol karo — vikalp gol jawab se banein, taaki gol
  // karne ke baad koi vikalp jawab ke barabar na ho jaye.
  const ans = cleanDecimalNumbers(rawAns);
  const out: string[] = [];
  const push = (rawX: string) => {
    const x = cleanDecimalNumbers(rawX);
    if (x && normalizeOption(x) !== normalizeOption(ans)
      && !out.some((o) => normalizeOption(o) === normalizeOption(x))
      && !optionProblem(x) && out.length < 3) out.push(x);
  };
  // "k aur k+1 ke beech (, z ke paas)" wala jawab — padosi kramagat jode.
  const between = ans.trim().match(new RegExp(
    `^(${NUM})\\s*(और|and)\\s*(${NUM})\\s*(के बीच|between)(.*)$`, "i"));
  if (between) {
    const x = Number(between[1]), y = Number(between[3]);
    const joiner = between[2], tail = between[5] ?? "";
    const near = tail.match(new RegExp(`(${NUM})\\s*के\\s*(?:ज़्यादा\\s*)?पास`));
    const mkPair = (a: number, b: number, nearTo?: number) =>
      `${fmt(a)} ${joiner} ${fmt(b)} ${between[4]}${near
        ? `, ${fmt(nearTo ?? b)} ke paas`.replace("ke paas", "के पास") : tail}`;
    if (x < y) {
      // Wahi joda, galat "paas" — sabse samajhdari wala galat vikalp.
      if (near) push(mkPair(x, y, Number(near[1]) === x ? y : x));
      push(mkPair(x - 1, y - 1, near ? (Number(near[1]) === x ? x - 1 : y - 1) : undefined));
      push(mkPair(x + 1, y + 1, near ? (Number(near[1]) === x ? x + 1 : y + 1) : undefined));
      push(mkPair(x - 2, y - 2, near ? (Number(near[1]) === x ? x - 2 : y - 2) : undefined));
      return out.slice(0, 3);
    }
  }
  // Euclid roop jawab ("3q + 1", "2q", "5q + 2"): vikalp usi
  // bhaajak ke baaki roop hon, gunank kabhi na badle — pehle
  // number-badlav se "4q + 3", "2q + 3" jaise bekaar vikalp
  // bante the. Roop hi sirf a hain (a = 2 par 2 roop, a = 3 par
  // 3 roop) — 3 saaf galat vikalp na banein to kam lautao,
  // bulane wala is sawal ko MCQ nahi banayega (pen-solve rahega),
  // bekaar chautha vikalp zabardasti nahi ghusega.
  const formAns = ans.trim().match(/^(\d+)\s*q(?:\s*\+\s*(\d+))?$/i);
  if (formAns) {
    const a = Number(formAns[1]);
    const rem = Number(formAns[2] ?? 0);
    if (a >= 2 && rem < a) {
      for (let b = 0; b < a; b++) {
        if (b === rem) continue;
        push(b === 0 ? `${a}q` : `${a}q + ${b}`);
      }
      return out.slice(0, 3);
    }
  }
  // Shudh bhinn jawab (3/4, 1/2): aam number-badlav se 4/4, 2/2, 11/2
  // jaise ajeeb vikalp bante the. Ansh/har me chhota badlav karo, par
  // ansh=har wala aur jawab ke barabar maan wala vikalp kabhi nahi.
  const frac = ans.trim().match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (frac && Number(frac[2]) > 1) {
    const a = Number(frac[1]), b = Number(frac[2]);
    for (const [x, y] of [[b, a], [b - a, b], [a + 1, b], [a, b + 1], [a - 1, b], [a, b - 1], [a + 2, b], [a, b + 2]] as [number, number][]) {
      if (y <= 1 || x <= 0 || x === y || x * b === a * y) continue;
      if (a > 0 && x <= 0) continue;
      push(`${x}/${y}`);
      if (out.length >= 3) break;
    }
    if (out.length >= 3) return out.slice(0, 3);
  }
  // Aam jawab (Batch B point 11): har galat vikalp alag jagah /
  // alag aam galti se bane — sirf pehla number badal-badal kar
  // teeno vikalp kabhi nahi. Pehle har number-jagah se ek-ek,
  // phir do jagah ek saath badla hua, phir bache hue.
  const nums = [...ans.matchAll(new RegExp(NUM, "g"))];
  if (nums.length) {
    const replaceAt = (idx: number, dv: number, base = ans,
      baseNums = nums) => {
      const m = baseNums[idx];
      return base.slice(0, m.index) + fmt(dv)
        + base.slice((m.index ?? 0) + m[0].length);
    };
    const okVal = (v: number, dv: number) =>
      !(v > 0 && dv <= 0) && !(v === 0 && dv < 0) && dv !== v;
    const candidatesAt = (idx: number) => {
      const v = Number(nums[idx][0]);
      // Bahut paas wala vikalp nahi (point 20): bade number par
      // ±1/±2 wala ummeedvaar hi nahi aayega.
      const tooClose = (dv: number) => Math.abs(v) >= 15
        && Math.abs(dv - v) <= (Math.abs(v) >= 100 ? Math.max(2, Math.abs(v) * 0.01) : 1);
      return [...makeNumericDistractors(v, seed + idx * 13).map(Number),
        v + 3, v - 3, ...(Math.abs(v) >= 15 ? [] : [v + 2, v - 2])]
        .filter((dv) => okVal(v, dv) && !tooClose(dv));
    };
    // Jagah ka kram seed se ghumao — har sawal me wahi pehla
    // number pehle na badle.
    const order = nums.map((_, i) => i);
    const rot = order.length ? Math.abs(Math.trunc(seed)) % order.length : 0;
    const places = [...order.slice(rot), ...order.slice(0, rot)];
    // Round 1: har jagah se ek vikalp.
    for (const idx of places) {
      if (out.length >= 3) break;
      for (const dv of candidatesAt(idx)) {
        const before = out.length;
        push(replaceAt(idx, dv));
        if (out.length > before) break;
      }
    }
    // Round 2: do jagah ek saath badla vikalp (do-hissa jawab me
    // dono hisse galat wala aam-galti vikalp).
    if (out.length < 3 && nums.length > 1) {
      const i = places[0], j = places[places.length - 1];
      const ci = candidatesAt(i), cj = candidatesAt(j);
      outer: for (const di of ci) for (const dj of cj) {
        const step1 = replaceAt(i, di);
        const stepNums = [...step1.matchAll(new RegExp(NUM, "g"))];
        if (stepNums.length !== nums.length) continue;
        const before = out.length;
        push(replaceAt(j, dj, step1, stepNums));
        if (out.length > before) break outer;
      }
    }
    // Round 3: phir bhi kam hon to har jagah ke bache ummeedvaar.
    for (const idx of places) {
      if (out.length >= 3) break;
      for (const dv of candidatesAt(idx)) {
        push(replaceAt(idx, dv));
        if (out.length >= 3) break;
      }
    }
  }
  return out.slice(0, 3);
}

/** Shudh sankhya jawab ke vikalp — tricky, sirf ±1/±2 digit nahi
 *  (Batch 2, Problem 9). Vikalp aam galtiyon se banein: ank ulta
 *  likhna, dugna/aadha karna, sthan-mulya (10/100) ki galti, varg
 *  ki jagah dugna, ank-yog jodna. Na-mumkin vikalp kabhi nahi:
 *  dhanatmak jawab ka vikalp 0/rinatmak nahi, prayikta jaisa jawab
 *  (0-1) 1 se bada nahi, kon jaisa jawab (0-180) 360 se bada nahi,
 *  aur vikalp jawab ke aas-paas ke dayre me rahe (bahut door ka
 *  ajeeb number bachcha turant kaat deta hai — tricky nahi hota). */
export function makeNumericDistractors(rawN: number, seed = 0): string[] {
  // Jawab 2 ank tak gol karke hi vikalp banao (5.5555 -> 5.56 ke
  // vikalp), warna gol karne par vikalp jawab se takra sakta hai.
  const n = Number(fmt(rawN));
  const out: string[] = [];
  // Bahut paas wala galat vikalp nahi (point 20): jawab 15 ya usse
  // bada ho to ±1 wala vikalp kabhi nahi, 100+ par 1% ke andar
  // chipka vikalp bhi nahi. Chhote jawab (ginati wale) par ±1 aam
  // galti hai, woh chalega. Vikalp aam galti se banein taaki
  // andaze se kaatna mushkil ho, par jawab se chipke na hon.
  const tooClose = (y: number) => Math.abs(n) >= 15
    && Math.abs(y - n) <= (Math.abs(n) >= 100 ? Math.max(2, Math.abs(n) * 0.01) : 1);
  const push = (v: number) => {
    if (!Number.isFinite(v)) return;
    const y = Number(fmt(v));
    if (y === n) return;
    if (tooClose(y)) return;
    if (n > 0 && y <= 0) return;
    if (n === 0 && y < 0) return;
    if (n > 0 && n < 1 && y > 1) return; // prayikta/ansh dayra
    if (n > 0 && n <= 180 && y >= 360) return; // kon dayra
    // Dayra: jawab ke 1/5 se 5 guna ke beech (0 aur chhote jawab chhod kar).
    if (Math.abs(n) >= 5 && (Math.abs(y) < Math.abs(n) / 5
      || Math.abs(y) > Math.abs(n) * 5)) return;
    const str = fmt(y);
    if (!out.includes(str) && out.length < 3) out.push(str);
  };
  const int = Number.isInteger(n);
  const digits = String(Math.abs(Math.trunc(n)));
  const digitSwap = int && digits.length >= 2
    ? Number(digits.split("").reverse().join("")) * Math.sign(n || 1) : NaN;
  const digitSum = digits.split("").reduce((s, c) => s + Number(c), 0);
  const place = Math.abs(n) >= 100 ? 100 : Math.abs(n) >= 20 ? 10 : 5;
  // Kram jawab ke hisaab se ghumao taaki har sawal me wahi teen
  // galtiyan na dikhein; pehla vikalp hamesha kareebi tricky ho.
  const pool = int
    ? [digitSwap, n * 2, Math.round(n / 2), n + place, n - place,
       n + digitSum, n - digitSum, n + Math.max(2, Math.round(Math.abs(n) / 10)),
       n - Math.max(2, Math.round(Math.abs(n) / 10)), n + 1, n - 1]
    : [n * 2, n / 2, 1 - n, n + 0.25, n - 0.25, n + 0.1, n - 0.1, n + 1];
  const rot = Math.abs(Math.trunc(n * 7) + Math.trunc(seed)) % pool.length;
  const ordered = [...pool.slice(rot), ...pool.slice(0, rot)];
  // Tricky mix pakka (Batch B point 11): ek kareebi vikalp
  // (jawab ke 25% ke andar — sochna pade), ek jawab se bada aur
  // ek chhota (bachcha sabse bada/chhota kaat kar na jeete),
  // baaki aam-galti wale. Chhote jawab par jo mumkin ho wahi.
  const valid = ordered.filter((v) => {
    const y = Number(fmt(v));
    return Number.isFinite(y) && y !== n && !tooClose(y) && !(n > 0 && y <= 0)
      && !(n === 0 && y < 0) && !(n > 0 && n < 1 && y > 1)
      && !(n > 0 && n <= 180 && y >= 360)
      && !(Math.abs(n) >= 5 && (Math.abs(y) < Math.abs(n) / 5
        || Math.abs(y) > Math.abs(n) * 5));
  }).map((v) => Number(fmt(v)));
  const close = valid.find((y) => Math.abs(n) >= 8
    && Math.abs(y - n) <= Math.max(3, Math.abs(n) * 0.25)
    && Math.abs(y - n) > 2);
  if (close !== undefined) push(close);
  const above = valid.find((y) => y > n && !out.includes(fmt(y)));
  if (above !== undefined && out.length < 3) push(above);
  const below = valid.find((y) => y < n && !out.includes(fmt(y)));
  if (below !== undefined && out.length < 3) push(below);
  for (const v of ordered) { push(v); if (out.length === 3) break; }
  // Phir bhi kam padein to kareebi number (aakhiri rasta).
  for (const v of [n + 2, n - 2, n + 3, n - 3, n + 10, n + 5]) {
    if (out.length === 3) break;
    push(v);
  }
  return out;
}

// --- English paper pakka English (Talk Me problem 22 Dec 2026) --------
// Manish 22 Dec latest safai: jo bhi system bane woh sab classes
// ke liye hoga — English fix MJ 05/MJ 07 ke saath purani Class
// 3-10 me bhi lagega, koi class chhooti nahi rahegi.
export const englishFixApplies = (_classNo?: number): boolean => true;
// English select karne par bhi DPP Hindi aa raha tha: (1) AI/bank sawal
// bina textEn ke bhi bank me aa jate the aur paper Hindi par gir jata
// tha, (2) MCQ options ka English roop hi nahi tha — sawal English,
// options Hindi. Niyam: English paper me sirf wahi sawal jayega jiska
// English text sach me English ho aur options bhi English ban sakein.
const DEVA = /[\u0900-\u097f]/;
export const hasUsableEnglishText = (t?: string): boolean => {
  const s = (t ?? "").trim();
  return s.length >= 4 && !DEVA.test(s) && (s.match(/[A-Za-z]/g) ?? []).length >= 3;
};

// Option me aane wale aam Hindi shabd/ikayi ka English roop. Poora
// anuvaad na bane (koi ajnabee Hindi shabd bache) to null — woh sawal
// English paper me nahi jayega, aadha Hindi option kabhi nahi chhapega.
const HINDI_OPTION_WORDS: Record<string, string> = {
  "सेमी": "cm", "मीटर": "metres", "मी": "m", "किमी": "km", "मिमी": "mm",
  "किग्रा": "kg", "ग्राम": "grams", "लीटर": "litres", "रुपये": "rupees",
  "रुपया": "rupee", "मिनट": "minutes", "घंटे": "hours", "घंटा": "hour",
  "सेकंड": "seconds", "दिन": "days", "महीने": "months", "वर्ष": "years",
  "और": "and", "व": "and", "एवं": "and", "तथा": "and", "या": "or", "है": "is", "नहीं": "not",
  "से": "from", "पर": "on", "में": "in", "का": "of", "की": "of",
  "के": "of", "तक": "to", "बाद": "later", "लगभग": "approximately",
  "गुना": "times", "गुनी": "times", "बार": "times", "योग": "sum",
  "अंतर": "difference", "गुणनफल": "product", "भागफल": "quotient",
  "शेषफल": "remainder", "शेष": "remainder", "भाजक": "divisor",
  "भाज्य": "dividend", "गुणनखंड": "factors", "अनुपात": "ratio",
  "परिमेय": "rational", "अपरिमेय": "irrational", "वास्तविक": "real",
  "संख्या": "number", "संख्याएँ": "numbers", "शून्य": "zero",
  "शून्यक": "zeroes", "मूल": "roots", "घात": "power", "पद": "term",
  "समीकरण": "equation", "हल": "solution", "मान": "value",
  "धनात्मक": "positive", "ऋणात्मक": "negative", "बराबर": "equal",
  "छोटा": "smaller", "छोटी": "smaller", "बड़ा": "bigger", "बड़ी": "bigger",
  "न्यूनतम": "minimum", "अधिकतम": "maximum", "कुल": "total",
  "माध्य": "mean", "माध्यिका": "median", "बहुलक": "mode",
  "बारंबारता": "frequency", "बारंबारताएँ": "frequencies", "परास": "range",
  "संचयी": "cumulative", "समूह": "group", "परिणाम": "result",
  "ऊँचाई": "height", "ऊँचाइयों": "heights", "लंबाई": "length",
  "चौड़ाई": "width", "त्रिज्या": "radius", "व्यास": "diameter",
  "परिधि": "circumference", "परिमाप": "perimeter", "क्षेत्रफल": "area",
  "आयतन": "volume", "पृष्ठ": "surface", "वर्ग": "square", "घन": "cube",
  "भुजा": "side", "भुजाएँ": "sides", "कर्ण": "hypotenuse", "जीवा": "chord",
  "चाप": "arc", "त्रिज्यखंड": "sector", "कोण": "angle", "समकोण": "right angle",
  "त्रिभुज": "triangle", "बिंदु": "point", "केंद्र": "centre", "अक्ष": "axis",
  "रेखा": "line", "रेखाएँ": "lines", "दूरी": "distance", "दूरियाँ": "distances",
  "समरूप": "similar", "संरेख": "collinear", "स्पर्श": "tangent",
  "इकाई": "units", "मध्य": "middle", "आधार": "base", "काटती": "cuts",
  "कटान": "intersection", "तिर्यक": "transversal", "कसौटी": "criterion",
  "गलत": "false", "सही": "true", "दोनों": "both", "कोई": "any",
  "दो": "two", "पहला": "first", "प्रथम": "first", "दूसरा": "second",
  "तीसरा": "third", "तीसरे": "third", "तीसरी": "third", "तृतीय": "third",
  "नया": "new", "नए": "new", "असली": "real", "हमेशा": "always",
  "भी": "also", "चाहिए": "should", "प्रत्येक": "each", "भाग": "part",
  "भागों": "parts", "आधे": "half", "छिपा": "hidden", "लुप्त": "missing",
  "बेहतर": "better", "अर्थहीन": "meaningless", "अंदाज़ा": "estimate",
  "सोच": "thinking", "जाँच": "check", "कलम": "pens", "कॉपी": "notebooks",
  "कुर्सियाँ": "chairs", "टोकरियाँ": "baskets", "पिता": "father",
  "पुत्र": "son", "बेटा": "son", "लड़के": "boys", "लड़कियाँ": "girls",
  "पेड़": "tree", "रास्ता": "path", "रास्ते": "path", "परछाई": "shadow",
  "सीढ़ी": "ladder", "खंभे": "poles", "चक्कर": "rounds", "गोले": "sphere",
  "बेलन": "cylinder", "शंकु": "cone", "कैनवास": "canvas", "रंग": "colour",
  "लागत": "cost", "लाभ": "profit", "रस्सी": "rope", "विभाजन": "division",
  "पढ़ी": "read", "जाएगी": "will be", "थोड़ी": "a little",
  // Profit-Loss / paisa wale aam shabd (MJ 07 English DPP, 22 Dec):
  "हानि": "loss", "प्रतिशत": "percent", "क्रय": "cost", "विक्रय": "selling",
  "मूल्य": "price", "छूट": "discount", "ब्याज": "interest",
  "साधारण": "simple", "चक्रवृद्धि": "compound", "मूलधन": "principal",
  "मिश्रधन": "amount", "दर": "rate", "समय": "time", "प्रति": "per",
  "अंकित": "marked", "कमीशन": "commission",
  "कर": "tax", "वस्तु": "article", "सामान": "goods", "दुकानदार": "shopkeeper",
  "ग्राहक": "customer", "खरीदा": "bought", "बेचा": "sold", "खरीद": "purchase",
  "बिक्री": "sale", "महँगा": "costlier", "सस्ता": "cheaper",
  "किलो": "kg", "दर्जन": "dozen", "जोड़ी": "pair",
  "बचा": "left", "बचे": "left",
  "ज्यादा": "more", "ज़्यादा": "more", "कम": "less", "समान": "equal",
  "अलग": "different", "हर": "every", "सभी": "all",
  "कितना": "how much", "कितने": "how many", "कितनी": "how many",
  "होगा": "will be", "होगी": "will be", "होंगे": "will be",
  "था": "was", "थी": "was", "थे": "were", "रहा": "remaining",
  "मिला": "got", "मिले": "got", "दिया": "gave", "लिया": "took",
  "वर्षों": "years", "महीनों": "months", "दिनों": "days",
  "वार्षिक": "per year", "मासिक": "per month", "दैनिक": "per day",
  "आय": "income", "व्यय": "expenditure", "बचत": "savings",
  "वेतन": "salary", "मजदूरी": "wages", "किराया": "rent",
  "समानुपात": "proportion", "प्रतिशतता": "percentage",
  "भिन्न": "fraction", "दशमलव": "decimal", "पूर्णांक": "integer",
  "सम": "even", "विषम": "odd", "अभाज्य": "prime",
  "वर्गमूल": "square root", "घनमूल": "cube root", "घातांक": "exponent",
  "गुणांक": "coefficient", "चर": "variable", "अचर": "constant",
  "बहुपद": "polynomial", "रैखिक": "linear", "द्विघात": "quadratic",
  "त्रिकोणमिति": "trigonometry", "सर्वसमिका": "identity",
  "समांतर": "parallel", "लंबवत": "perpendicular", "समद्विबाहु": "isosceles",
  "समबाहु": "equilateral", "विषमबाहु": "scalene", "चतुर्भुज": "quadrilateral",
  "समांतरचतुर्भुज": "parallelogram", "आयत": "rectangle", "समचतुर्भुज": "rhombus",
  "समलंब": "trapezium", "पंचभुज": "pentagon", "षट्भुज": "hexagon",
  "वृत्त": "circle", "अर्धवृत्त": "semicircle", "गोला": "sphere",
  "अर्धगोला": "hemisphere", "ठोस": "solid", "खोखला": "hollow",
  "ऊंचाई": "height", "गहराई": "depth", "मोटाई": "thickness",
  "गति": "speed", "चाल": "speed",
  "क्षेत्र": "area", "घेरा": "perimeter", "सतह": "surface",
  "इकाइयाँ": "units", "इकाइयों": "units", "माप": "measure",
  "उचित": "proper",
  "निम्न": "following", "निम्नलिखित": "following", "उपरोक्त": "above",
  "कथन": "statement", "कारण": "reason", "उदाहरण": "example",
  // Lambe vaakya wale options (galti-pahchan sawal, Manish photo
  // 22 Dec MJ 07 sawal 6): ye shabd na hone se poora option Hindi
  // reh jata tha aur preview/PDF usi par gir jata tha.
  "गणना": "calculation", "स्थान": "place", "राशि": "amount",
  "सूत्र": "formula", "लगाया": "applied", "लगाई": "applied",
  "लगाना": "to apply", "ली": "took",
  "दी": "gave", "निकाली": "calculated",
  "निकाला": "calculated", "निकालना": "to calculate",
  "जगह": "place", "बदले": "instead", "द्वारा": "by", "को": "to",
  "विद्यार्थी": "student", "छात्र": "student", "गलती": "mistake",
  "भूल": "mistake", "तरीका": "method",
  "विधि": "method", "चरण": "step", "पहले": "first", "फिर": "then",
  "बिना": "without", "साथ": "with", "ऊपर": "above", "नीचे": "below",
  "अंदर": "inside", "बाहर": "outside", "बीच": "between",
  "सिर्फ": "only", "केवल": "only", "पूरा": "whole", "पूरी": "whole",
  "आधा": "half", "दोगुना": "double", "तिगुना": "triple",
  "जोड़ा": "added", "घटाया": "subtracted", "गुणा": "multiplication",
  "किया": "did", "करना": "to do", "होना": "to be",
   "रखकर": "keeping",
  "लिखा": "wrote", "लिखी": "wrote", "समझा": "understood",
  "भूल गया": "forgot", "छोड़": "left", "छोड़ा": "left",
  "उल्टा": "reverse", "उलटी": "reverse", "क्रम": "order",
  "चिह्न": "sign", "निशान": "sign", "धन": "positive", "ऋण": "negative",
   "अंश": "numerator", "सरल": "simplify",
  "काटा": "cancelled", "काटकर": "cancelling", "बदला": "changed",
  "बदलकर": "changing", "आया": "came", "आएगा": "will come",
  "मिलेगा": "will get", "बनेगा": "will become",
   "दहाई": "tens", "सैकड़ा": "hundreds",
  "अंक": "digit", "अंकों": "digits",
  "बाकी": "remaining",
  "खर्च": "expense", "कमाई": "earning", "मुनाफा": "profit",
  "नुकसान": "loss", "कीमत": "price", "दाम": "price",
  "सौदा": "deal", "लेन": "transaction", "देन": "transaction",
  // Jawab (Answer Key) ke shabd (Batch A, point 4): English key me
  // Hindi jawab kabhi nahi — saare chapter ke jawab shabdon ka
  // English roop yahan pakka hai, PDF anuvaad par nirbhar nahi.
  "हाँ": "yes", "निकटतम": "nearest", "अधिक": "more",
  "न्यून": "acute", "मिलीलीटर": "millilitres", "हेक्टेयर": "hectares",
  "टाइलें": "tiles", "रन": "runs", "पैसे": "paise", "बोतलें": "bottles",
  "टुकड़े": "pieces", "ईंटें": "bricks", "औसत": "average",
  "भरा": "filled", "हो": "is", "तो": "then",
  "तिरछी": "slant", "वक्र": "curved", "फलक": "face", "कोर": "edges",
  "कोरौं": "edges", "छोटे": "small", "दोगुनी": "double", "आधी": "half",
  "खाली": "empty", "एक": "one",
  "आख़िरी": "last", "पंक्ति": "row", "वलय": "ring", "आगे": "ahead",
  "लाल": "red", "नीली": "blue", "आम": "mangoes", "केले": "bananas",
  "टोकरी": "basket", "ज़मीन": "ground", "उस": "that",
  "ही": "itself", "वही": "same", "रहता": "remains", "रहती": "remains",
  "रहेगा": "will remain", "रहेगी": "will remain", "सीधी": "straight",
  "सीधा": "direct", "ग्रिड": "grid", "नई": "new", "ऊँची": "high",
  "दीर्घ": "major", "वृत्तखंड": "segment", "इससे": "than this",
  "पैकेट": "packets", "डिग्री": "degrees", "किताबें": "books",
  "अद्वितीय": "unique", "निश्चित": "fixed", "प्रतिच्छेद": "intersection",
  "उससे": "than that", "संतुष्ट": "satisfied",
  "अंतिम": "last", "ढाल": "slope", "ढलान": "slope", "किस्त": "instalment",
  "शुरुआती": "first", "बिंदुओं": "points", "सिद्ध": "proved",
  "हुआ": "done", "प्रायोगिक": "experimental", "सैद्धांतिक": "theoretical",
  "प्रायिकता": "probability", "प्रायिकताएँ": "probabilities",
  "तारा": "star", "असंख्य": "countless", "चतुर्थांश": "quadrant",
  "द्वितीय": "second", "दोहरा": "double", "बनाकर": "forming",
  "करें": "solve", "वाँ": "th", "जो": "which", "दुकान": "shop",
  "दोपहर": "noon", "मीनार": "tower", "इमारत": "building",
  "विचलन": "deviation", "बिस्कुट": "biscuits", "क्विंटल": "quintals",
  "सप्ताह": "weeks", "अष्टभुज": "octagon", "असांत": "non-terminating",
  "आवर्ती": "repeating", "मिठाइयाँ": "sweets", "छूटी": "missing",
  "अनंत": "infinitely many", "अंतःखंड": "intercept", "वयस्क": "adults",
  "बच्चे": "children", "नाव": "boat", "नावों": "boats", "धारा": "stream",
  "होती": "is", "उभयनिष्ठ": "common", "पदों": "terms", "दावा": "claim",
  "ज़रूरी": "necessary", "उत्तर": "answer", "तीनों": "all three",
  "अवनमन": "depression", "दृष्टि": "sight", "घनत्व": "density",
  "घटना": "event", "नोट": "notes", "सांत": "terminating", "सह": "co-",
  "छूता": "touches", "काटता": "cuts", "अग्रगुणांक": "leading coefficient",
  "संपाती": "coincident", "मानना": "must satisfy", 
  "पूर्ण": "whole", "क्रमागत": "consecutive", "अगला": "next",
  "अगली": "next", "वाला": "one", "वाले": "ones", "सड़क": "road",
  "रैंप": "ramp", "होनी": "be", "संगत": "corresponding",
  "भुजाओं": "sides", "ठीक": "exactly", "बराबरी": "equality",
  "सम्मुख": "opposite", "बढ़ेगा": "will increase", "बाड़": "fence",
  "चार": "four", "लघु": "minor", "आंतरिक": "internal", "थैले": "bag",
  "बदल": "change", "सकता": "can", "बाहरी": "external",
  "पृष्ठीय": "surface", "चौथा": "fourth", "आकार": "shape",
  "जोड़े": "pairs", "अपेक्षित": "expected", "असंभव": "impossible",
  "लड़की": "girl", "सीटें": "seats",
  "पकड़ी": "caught", "गई": "was", "सिर्फ़": "only",
  "दूसरी": "second", "पहली": "first", "चौथी": "fourth",
  "दूसरे": "second", "चौथे": "fourth", "लंबी": "longer",
  "चतुर्थ": "fourth", "बजे": "o'clock", "टाइल": "tile", "कटता": "cuts",
  "बन": "becomes", "जाता": "goes", "सकती": "can", "विपरीत": "opposite",
  "पास": "near", "सर्वांगसम": "congruent", "सबसे": "most",
  "उन्नयन": "elevation", "ऊँचा": "high", "पूरे": "whole",
  "कमी": "shortage", "पूरक": "complement",
  "क्षैतिज": "horizontal", "ऊर्ध्वाधर": "vertical", "हैं": "are",
  "नीची": "lower", "मोटी": "thicker", "पतली": "thinner",
};
// Poore vaakya-ansh ka sahi English roop — shabd-shabd anuvaad se
// vaakya bigadta hai, isliye aam galti-pahchan wale ansh pehle badlo.
const HINDI_OPTION_PHRASES: [RegExp, string][] = [
  [/^हाँ$/, "Yes"],
  [/^नहीं$/, "No"],
  [/कथन सही है; उत्तर/g, "The statement is true; answer"],
  [/गलती पकड़ी गई; सही उत्तर/g, "Mistake caught; correct answer"],
  [/निकटतम दहाई/g, "nearest ten"],
  [/आधा भरा हो तो/g, "when half filled"],
  [/सभी कोरौं का योग/g, "sum of all edges"],
  [/आधी भुजा पर/g, "with half the side"],
  [/दोगुनी भुजा पर/g, "with double the side"],
  [/दोगुनी त्रिज्या पर/g, "with double the radius"],
  [/आधी त्रिज्या पर/g, "with half the radius"],
  [/कुल पृष्ठ का सूत्र/g, "total surface area formula"],
  [/वक्र पृष्ठ का सूत्र/g, "curved surface area formula"],
  [/पृष्ठ क्षेत्रफल का सूत्र/g, "surface area formula"],
  [/तिरछी ऊँचाई का सूत्र/g, "slant height formula"],
  [/बीच के वृत्त की त्रिज्या/g, "radius of the middle circle"],
  [/खाली जगह/g, "empty space"],
  [/छोटे घन/g, "small cubes"],
  [/हर टोकरी में/g, "in each basket"],
  [/सबसे ज़्यादा/g, "maximum"],
  [/औसत से/g, "above the average"],
  [/उस महीने/g, "that month"],
  [/बीच के पदों का योग/g, "sum of the middle terms"],
  [/अंतिम पंक्ति/g, "last row"],
  [/आख़िरी पंक्ति/g, "last row"],
  [/आख़िरी किस्त/g, "last instalment"],
  [/पहली दुकान/g, "first shop"],
  [/सीधा रास्ता/g, "direct path"],
  [/ग्रिड रास्ता/g, "grid path"],
  [/सिर्फ़ एक/g, "only one"],
  [/दोपहर को सबसे छोटी/g, "shortest at noon"],
  [/विचलन योग/g, "sum of deviations"],
  [/एक ही शून्यक/g, "only one zero"],
  [/एक अद्वितीय हल/g, "one unique solution"],
  [/अद्वितीय हल है/g, "unique solution"],
  [/कोई उभयनिष्ठ बिंदु नहीं/g, "no common point"],
  [/कोई स्पर्श रेखा नहीं/g, "no tangent"],
  [/गलत दावा/g, "wrong claim"],
  [/कसौटी नहीं है/g, "is not a criterion"],
  [/तीनों का मान/g, "value of all three"],
  [/तीसरी पंक्ति में कोण/g, "angle in the third row"],
  [/दृष्टि रेखा/g, "line of sight"],
  [/बहुलक वर्ग/g, "modal class"],
  [/ही रहेगी/g, "will remain the same"],
  [/ही रहेगा/g, "will remain the same"],
  [/वही रहता है/g, "remains the same"],
  [/संपाती, अनंत हल/g, "coincident, infinitely many solutions"],
  [/हल अनंत हैं पर समीकरण मानना होगा/g, "infinitely many solutions but the equation must be satisfied"],
  [/केवल पहली समीकरण संतुष्ट होती है/g, "only the first equation is satisfied"],
  [/योग-समीकरण भी/g, "sum-equation also"],
  [/से संतुष्ट/g, "is satisfied by"],
  [/पर छूता है, काटता नहीं/g, "touches, does not cut"],
  [/सह-अभाज्य/g, "co-prime"],

  [/हानि की गणना में क्रय मूल्य के स्थान पर विक्रय मूल्य का भाग दिया है/g,
   "divided by the selling price instead of the cost price while calculating the loss"],
  [/लाभ की गणना में क्रय मूल्य के स्थान पर विक्रय मूल्य का भाग दिया है/g,
   "divided by the selling price instead of the cost price while calculating the profit"],
  [/हानि की राशि गलत निकाली है/g, "calculated the amount of loss wrongly"],
  [/लाभ की राशि गलत निकाली है/g, "calculated the amount of profit wrongly"],
  [/प्रतिशत का सूत्र गलत लगाया है/g, "applied the percentage formula wrongly"],
  [/विक्रय मूल्य को क्रय मूल्य मान लिया है/g, "took the selling price as the cost price"],
  [/क्रय मूल्य को विक्रय मूल्य मान लिया है/g, "took the cost price as the selling price"],
  [/क्रय मूल्य के स्थान पर विक्रय मूल्य/g, "the selling price instead of the cost price"],
  [/विक्रय मूल्य के स्थान पर क्रय मूल्य/g, "the cost price instead of the selling price"],
  [/के स्थान पर/g, "instead of"],
  [/मान लिया है/g, "has assumed"],
  [/गलत निकाली है/g, "has calculated wrongly"],
  [/गलत लगाया है/g, "has applied wrongly"],
  [/भाग दिया है/g, "has divided"],
  [/अंश और हर/g, "numerator and denominator"],
  // Jawab ke aam roop (Batch B, point 7): shabd-shabd anuvaad se
  // "√2 अपरिमेय है" ka "√2 irrational is" ban jata tha — aadha
  // English, toota vaakya. Poora ansh pehle badlo.
  [/^(.+?)\s+अपरिमेय(?:\s+संख्या)?\s+है[।.]?$/g, "$1 is irrational"],
  [/^(.+?)\s+परिमेय(?:\s+संख्या)?\s+है[।.]?$/g, "$1 is rational"],
  [/^(.+?)\s+वास्तविक(?:\s+संख्या)?\s+है[।.]?$/g, "$1 is a real number"],
  [/^(.+?)\s+धनात्मक\s+है[।.]?$/g, "$1 is positive"],
  [/^(.+?)\s+ऋणात्मक\s+है[।.]?$/g, "$1 is negative"],
  [/^उत्तर\s+(.+?)\s+है[।.]?$/g, "The answer is $1"],
  [/^(.+?)\s+के\s+बराबर\s+है[।.]?$/g, "Equal to $1"],
  [/दशमलव\s+न\s+समाप्त,?\s+न\s+आवर्ती/g,
    "the decimal neither terminates nor repeats"],
  [/न\s+समाप्त\s+होता\s+है,?\s+न\s+आवर्ती/g,
    "neither terminates nor repeats"],
];

/**
 * Aadha-English / toota English jawab sudharo (Batch B, point
 * 7): purane bank me "√2 irrational is" jaisa jawab save hai —
 * English Answer Key me woh waisa hi chhap jata tha. Jo roop
 * pakka sudhar sake woh sudhrega; jo toota hai aur sudhar
 * pakka nahi, woh null hoga taaki AI anuvaad bane — toota
 * jawab paper par kabhi nahi jayega.
 */
export function repairEnglishAnswer(s: string): string | null {
  let out = (s ?? "").trim().replace(/\s+/g, " ");
  if (!out) return null;
  if (DEVA.test(out)) return englishOptionText(out);
  // "√2 irrational is" -> "√2 is irrational"
  out = out.replace(
    /^(.+?)\s+(irrational|rational|real|positive|negative|equal|smaller|bigger|larger|maximum|minimum)\s+(is|are)[.]?$/i,
    (_m, subject: string, adj: string, verb: string) =>
      `${subject} ${verb.toLowerCase()} ${adj.toLowerCase()}`);
  // Aakhir me akela is/are/was/were = toota vaakya ("The answer
  // 5 is"). "Yes, it is" jaisa poora chhota jawab chalega.
  if (/\b(is|are|was|were)[.]?$/i.test(out)
    && out.split(/\s+/).length > 2
    && !/^(yes|no)\b/i.test(out))
    return null;
  // Beech me dohra kriya-roop bhi toota hai ("is is", "are is").
  if (/\b(is|are|was|were)\s+(is|are|was|were)\b/i.test(out)) return null;
  return out;
}

export function englishOptionText(s: string): string | null {
  let out = (s ?? "").trim();
  if (!out) return null;
  if (!DEVA.test(out)) return repairEnglishAnswer(out);
  for (const [re, en] of HINDI_OPTION_PHRASES) out = out.replace(re, en);
  if (!DEVA.test(out)) return repairEnglishAnswer(out);
  // "11 और 12 के बीच, 12 के पास" -> "between 11 and 12, closer to 12"
  out = out.replace(/(-?\d+(?:\.\d+)?)\s*और\s*(-?\d+(?:\.\d+)?)\s*के\s*बीच/g,
    "between $1 and $2");
  out = out.replace(/(-?\d+(?:\.\d+)?)\s*के\s*(?:ज़्यादा\s*)?पास/g, "closer to $1");
  out = out.replace(/(\d+)\s*(?:वाँ|वें|वीं)/g, "$1th");
  out = out.replace(/[\u0900-\u097f]+/g, (w) => HINDI_OPTION_WORDS[w] ?? w);
  if (DEVA.test(out)) return null;
  return repairEnglishAnswer(
    out.replace(/\s+/g, " ").replace(/\s+([,;])/g, "$1").trim());
}

/** English paper ke liye sawal taiyaar hai? Text + options dono English. */
export function questionEnglishReady(q: {
  type: string; textEn?: string; options?: string[]; optionsEn?: string[];
}): boolean {
  if (!hasUsableEnglishText(q.textEn)) return false;
  if (q.type !== "mcq") return true;
  const en = englishOptions(q);
  return Boolean(en && en.length === 4);
}

/** MCQ options ka English roop (optionsEn pehle, warna anuvaad). */
export function englishOptions(q: {
  options?: string[]; optionsEn?: string[];
}): string[] | null {
  // English vikalp me bhi lambe dashamlav gol — aur gol ke baad
  // dohraaya vikalp bane to English MCQ taiyaar nahi mana jayega.
  if (q.optionsEn?.length === 4 && q.optionsEn.every((o) => o.trim() && !DEVA.test(o))) {
    // Save kiya English vikalp toota ho ("√2 irrational is") to
    // sudharo; na sudhre to English-ready nahi — AI anuvaad hoga.
    const repaired = q.optionsEn.map((o) => repairEnglishAnswer(o));
    if (repaired.some((o) => o === null)) return null;
    const clean = (repaired as string[]).map((o) => cleanDecimalNumbers(o));
    return new Set(clean.map(normalizeOption)).size === 4 ? clean : null;
  }
  if (!q.options?.length) return null;
  const out = q.options.map((o) => {
    const en = englishOptionText(o);
    return en === null ? null : cleanDecimalNumbers(en);
  });
  if (!out.every((o) => o !== null)) return null;
  return new Set((out as string[]).map(normalizeOption)).size === 4
    ? (out as string[]) : null;
}

export const hasDevanagari = (t?: string): boolean => DEVA.test(t ?? "");

/** English paper par dikhne wala sawal roop: text/options me Hindi
 *  akshar ghus hi nahi sakta. English roop na bane to options khaali
 *  (bulane wala AI anuvaad karega) — Hindi option kabhi fallback nahi. */
export function englishPaperQuestion<T extends {
  type: string; textEn?: string; options?: string[]; optionsEn?: string[];
}>(q: T): T {
  const en = englishOptions(q);
  return { ...q,
    textEn: hasUsableEnglishText(q.textEn) ? q.textEn : "",
    ...(q.type === "mcq" ? { optionsEn: en ?? undefined } : {}) };
}

/** Lambe options ek ke neeche ek chhapenge ya ek line me?
 *  (Manish photo 22 Dec, sawal 6): lambe English options ek line me
 *  beh kar ek dusre me ghul gaye the, (a) (b) (c) (d) saaf alag nahi
 *  dikhte the. Niyam sab classes, Hindi-English dono: koi bhi option
 *  lamba ho to chaaro option ek ke neeche ek, har option apni jagah;
 *  chhote number wale option pehle jaise ek line me. */
export function optionsStacked(options: string[]): boolean {
  const lens = options.map((o) => (o ?? "").trim().length);
  return lens.some((n) => n > 26) || lens.reduce((a, b) => a + b, 0) > 64;
}
