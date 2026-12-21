// Thinking direction: ek sawal ek direction, agla bilkul dusri — bachcha
// har baar alag method use kare, ek hi raaste par ratta na lage.
export type Direction = "reverse" | "mistake" | "pattern" | "real-life"
  | "why-proof" | "two-concept" | "estimate" | "table-graph" | "statement" | "direct";
export const DIRECTIONS: Direction[] = ["reverse","mistake","pattern","real-life",
  "why-proof","two-concept","estimate","table-graph","statement","direct"];

const RULES: [Direction, RegExp][] = [
  ["mistake", /गलती पकड़|गलती कहाँ|गलत है|find the mistake|where is the mistake|mistake in/i],
  ["statement", /कथन|सही है या गलत|सही या गलत|statement|true or false|always true/i],
  ["estimate", /अंदाज़ा|अंदाजा|लगभग कितना|बिना हिसाब|estimate|approximately|roughly/i],
  ["table-graph", /तालिका|ग्राफ|table|graph|आँकड़े देख|data.*table/i],
  ["pattern", /पैटर्न|क्रम देख|अगला पद|अगली संख्या|pattern|sequence|next term/i],
  ["reverse", /उल्टा|उल्टी|वापस बनाइए|reverse|given.*find the (other|original)/i],
  ["why-proof", /सिद्ध|प्रमाण|क्यों.*(हमेशा|होता है|होती है|रहता है|बढ़ेगा|घटेगा)|prove|why (is|does|must|always)/i],
  ["real-life", /₹|रुपये|दुकान|खेत|मंदिर|घंटी|पतंग|सीढ़ी|परछाई|बचत|कक्षा में|विद्यार्थी|shop|field|ladder|shadow|savings/i],
];
export function classifyDirection(textHi: string, textEn = "", explicit?: string): Direction {
  if (explicit && (DIRECTIONS as string[]).includes(explicit)) return explicit as Direction;
  const text = `${textHi} ${textEn}`;
  for (const [dir, re] of RULES) if (re.test(text)) return dir;
  return "direct";
}
/** Greedy reorder: difficulty order broadly rakho, par lagatar do sawal
 *  same direction ke na hon (jab tak mumkin ho). */
export function rotateDirections<T extends { difficulty: number; direction?: string }>(qs: T[]): T[] {
  const remaining = [...qs].sort((a, b) => a.difficulty - b.difficulty);
  const out: T[] = [];
  while (remaining.length) {
    const prev = out[out.length - 1]?.direction;
    const minDiff = remaining[0].difficulty;
    // Look-ahead: jis direction ke sabse zyada sawal bache hain use pehle
    // nikalo (prev se alag), warna band ke aakhir me same-direction phas jata hai.
    const counts = new Map<string, number>();
    for (const q of remaining) counts.set(q.direction ?? "direct", (counts.get(q.direction ?? "direct") ?? 0) + 1);
    let idx = -1, bestScore = -1;
    remaining.forEach((q, i) => {
      if (q.direction === prev || q.difficulty > minDiff + 1) return;
      const score = (counts.get(q.direction ?? "direct") ?? 0) * 10 - (q.difficulty - minDiff);
      if (score > bestScore) { bestScore = score; idx = i; }
    });
    if (idx < 0) idx = remaining.findIndex((q) => q.direction !== prev);
    if (idx < 0) idx = 0;
    out.push(remaining.splice(idx, 1)[0]);
  }
  return out;
}
/** Paper order niyam (Manish 21 Dec 2026): pehle saare MCQ, baad me
 *  saare subjective — dono ke andar ka order (level/direction) waisa hi. */
export function mcqFirst<T extends { type?: string }>(qs: T[]): T[] {
  return [...qs.filter((q) => q.type === "mcq"),
    ...qs.filter((q) => q.type !== "mcq")];
}
export function directionStats(qs: { direction?: string }[]) {
  const counts: Record<string, number> = {};
  let adjacentSame = 0;
  qs.forEach((q, i) => {
    const d = q.direction ?? "direct";
    counts[d] = (counts[d] ?? 0) + 1;
    if (i > 0 && (qs[i - 1].direction ?? "direct") === d) adjacentSame++;
  });
  return { counts, directionsUsed: Object.keys(counts).length, adjacentSame };
}
