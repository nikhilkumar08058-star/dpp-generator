// MCQ vikalp ki sakht jaanch (Manish shikayat 20 Dec 2026, sawal 37):
// √139 ke vikalp "(a) 12 aur 12 ke beech (b) 22 aur 12 ke beech" ban gaye
// the — jawab ke pehle number ko +1/-1/×2 karke vikalp banane se
// na-mumkin vikalp bane. Niyam: chaaro vikalp alag, samajh aane layak,
// na-mumkin bilkul nahi (ek hi sankhya ke beech, ulta kram, HCF/LCM 0).
// Ye jaanch template, AI (hybrid) aur purane bank — teeno par lagti hai.

export const normalizeOption = (s: string) =>
  s.toLowerCase().replace(/\s+/g, " ").replace(/[।.]+$/g, "").trim();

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
  // Lambai/kshetrafal/aayatan/vajan rinatmak nahi.
  if (new RegExp(`^-\\s*\\d+(?:\\.\\d+)?\\s*(सेमी|मीटर|किमी|मिमी|किग्रा|ग्राम|लीटर|cm|km|mm|kg)`, "i").test(o))
    return "rinatmak lambai/vajan na-mumkin hai";
  return null;
}

/** Poore MCQ vikalp-set ki jaanch: 4 alag, jawab ek baar, koi na-mumkin nahi. */
export function mcqOptionsProblem(options: string[] | undefined, answer: string): string | null {
  if (!options || options.length !== 4) return "MCQ ke 4 vikalp nahi hain";
  const norm = options.map(normalizeOption);
  if (new Set(norm).size !== 4) return "vikalp dohraaye gaye hain";
  if (norm.filter((x) => x === normalizeOption(answer)).length !== 1)
    return "jawab vikalpon me ek baar saaf nahi hai";
  for (const o of options) {
    const p = optionProblem(o);
    if (p) return p;
  }
  return null;
}

export const mcqOptionsSensible = (options: string[] | undefined, answer: string) =>
  mcqOptionsProblem(options, answer) === null;

/** Bank ka purana sawal DPP me jaane layak hai? (MCQ ho to vikalp jaanch.) */
export function questionOptionsOk(q: { type: string; options?: string[]; answer: string }): boolean {
  return q.type !== "mcq" || mcqOptionsSensible(q.options, q.answer);
}

const fmt = (x: number) => {
  const y = Math.round(x * 10000) / 10000;
  return Number.isInteger(y) ? String(y) : String(y);
};

/**
 * Jawab se samajhdari wale galat vikalp banao — digit andhadhundh nahi.
 * "11 aur 12 ke beech, 12 ke paas" -> padosi jode (10-11, 12-13) aur
 * wahi joda galat "paas" ke saath. Aam jawab me number chhota badlav,
 * par har ummeedvaar optionProblem se guzre aur dhanatmak jawab ka
 * vikalp rinatmak/0 na bane. 3 saaf vikalp na banein to kam lautao —
 * bulane wala MCQ nahi banayega, bekaar vikalp nahi ghusayega.
 */
export function makeAnswerDistractors(ans: string): string[] {
  const out: string[] = [];
  const push = (x: string) => {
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
  // Shudh bhinn jawab (3/4, 1/2): aam number-badlav se 4/4, 2/2, 11/2
  // jaise ajeeb vikalp bante the. Ansh/har me chhota badlav karo, par
  // ansh=har wala aur jawab ke barabar maan wala vikalp kabhi nahi.
  const frac = ans.trim().match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (frac && Number(frac[2]) > 1) {
    const a = Number(frac[1]), b = Number(frac[2]);
    for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1], [a + 2, b], [a, b + 2], [a - 2, b]] as [number, number][]) {
      if (y <= 1 || x === y || x * b === a * y) continue;
      if (a > 0 && x <= 0) continue;
      push(`${x}/${y}`);
      if (out.length >= 3) break;
    }
    if (out.length >= 3) return out.slice(0, 3);
  }
  // Aam jawab: pehle/aakhiri number me chhota badlav, jaanch ke saath.
  const nums = [...ans.matchAll(new RegExp(NUM, "g"))];
  if (nums.length) {
    const vary = (idx: number) => {
      const m = nums[idx];
      const v = Number(m[0]);
      for (const dv of [v + 1, v - 1, v + 2, v - 2, v + 10, v - 10, v + 3, v - 3]) {
        if (v > 0 && dv <= 0) continue; // dhanatmak jawab ka vikalp 0/rinatmak nahi
        if (v === 0 && dv < 0) continue;
        push(ans.slice(0, m.index) + fmt(dv) + ans.slice((m.index ?? 0) + m[0].length));
        if (out.length >= 3) return;
      }
    };
    vary(0);
    if (out.length < 3 && nums.length > 1) vary(nums.length - 1);
  }
  return out.slice(0, 3);
}

/** Shudh sankhya jawab ke vikalp — paas ki sankhyayein, 0/rinatmak nahi
 *  jab jawab dhanatmak ho (HCF 0 jaisa vikalp kabhi nahi). */
export function makeNumericDistractors(n: number): string[] {
  const out: string[] = [];
  // Dashamlav jawab (0.5) par +10 wala vikalp (10.5) ajeeb lagta hai —
  // paas ke chhote badlav hi rakho.
  const cands = Number.isInteger(n)
    ? [n + 1, n - 1, n + 2, n - 2, n + 10, n + 3, n - 3, n + 5]
    : [n + 0.5, n - 0.5, n + 1, n - 1, n + 0.1, n + 2, n - 0.1];
  for (const v of cands) {
    if (v === n) continue;
    if (n > 0 && v <= 0) continue;
    if (n === 0 && v < 0) continue;
    const s = fmt(v);
    if (!out.includes(s)) out.push(s);
    if (out.length === 3) break;
  }
  return out;
}
