// Test Paper marks ka hisaab (Batch 2, Problem 14/15/17):
// 5 marks wala sawal lamba/mushkil, 2 marks wala chhota/seedha —
// marks order se nahi, sawal ke vajan se lagein. History se purana
// Test Paper dobara download ho to marks wahi chhapein aur kul mile.
import type { Question } from "./types";

export interface SubjectiveMarksPlan { two: number; three: number; five: number }

/** Sawal ka vajan: lambai, level, hal ke charan, figure, do-hissa. */
export function questionWeight(q: Question): number {
  const text = q.textHi ?? "";
  const steps = (q.solutionHi ?? "").split(/[।\n]/).filter((s) => s.trim()).length;
  const asks = (text.match(/\?/g) ?? []).length;
  return text.length / 60
    + (q.difficulty ?? 2) * 1.6
    + steps * 0.8
    + (q.figure ? 1.5 : 0)
    + Math.max(0, asks - 1) * 1.2
    + (/सिद्ध|प्रमाण|कारण|क्यों|गलती पकड़/.test(text) ? 1.5 : 0);
}

/**
 * Marks vajan se baanto: sabse bhaari sawal 5 marks, sabse halke
 * 2 marks, beech wale 3 marks. Paper ka kram: MCQ (1), phir 2, 3, 5.
 * Kul marks hamesha plan ke barabar.
 */
export function assignTestMarks(
  questions: Question[], plan: SubjectiveMarksPlan,
): Question[] {
  const mcqs = questions.filter((q) => q.type === "mcq")
    .map((q) => ({ ...q, marks: 1 }));
  const subs = questions.filter((q) => q.type !== "mcq");
  const ranked = [...subs].sort((a, b) => questionWeight(a) - questionWeight(b));
  const marksOf = new Map<string, number>();
  ranked.forEach((q, i) => {
    marksOf.set(q.id, i < plan.two ? 2
      : i < plan.two + plan.three ? 3 : 5);
  });
  const orderedSubs = [...subs]
    .sort((a, b) => (marksOf.get(a.id) ?? 2) - (marksOf.get(b.id) ?? 2))
    .map((q) => ({ ...q, marks: marksOf.get(q.id) ?? 2 }));
  return [...mcqs, ...orderedSubs];
}

/**
 * Plan record na ho par kul marks pata hon (purana Test Paper, ya
 * dusre raste se bana paper jahan sirf kul marks save hua): 2/3/5 ka
 * aisa hisaab banao jiska kul bilkul wahi ho. Kai hisaab mumkin hon
 * to teeno band sabse santulit wala chuno.
 */
export function deriveMarksPlan(
  mcqCount: number, subCount: number, totalMarks?: number,
): SubjectiveMarksPlan | null {
  if (!totalMarks || subCount < 0) return null;
  const subTotal = totalMarks - mcqCount;
  let best: SubjectiveMarksPlan | null = null;
  let bestScore = Infinity;
  for (let five = 0; five <= subCount; five++)
    for (let three = 0; three <= subCount - five; three++) {
      const two = subCount - five - three;
      if (two * 2 + three * 3 + five * 5 !== subTotal) continue;
      const third = subCount / 3;
      const score = Math.abs(two - third) + Math.abs(three - third)
        + Math.abs(five - third);
      if (score < bestScore) { bestScore = score; best = { two, three, five }; }
    }
  return best;
}

/**
 * History download: bank record me marks kho gaye hon (bank se chuna
 * sawal dobara save nahi hota tha) to paper ke record (plan) se wahi
 * marks wapas lagao. Record me marks sahi hon aur kul plan se mile
 * to wahi rakho — purana paper hu-ba-hu chhape.
 * Plan bhi na ho to kul marks se hisaab banao; woh bhi na ho to har
 * subjective ko 2 marks (sabse chhota band) — Answer Key me koi
 * jawab bina marks ke kabhi na chhape, kul upar usi ka yog rahe.
 */
/** Paper bante samay har sawal ke marks usi paper ke record ke liye. */
export function questionMarksOf(
  questions: Question[],
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const q of questions)
    out[q.id] = q.type === "mcq" ? 1 : (q.marks ?? 2);
  return out;
}

export function restoreTestMarks(
  questions: Question[],
  config: { paperType?: string; testSubjectiveMarks?: SubjectiveMarksPlan;
    testMarks?: number; questionMarks?: Record<string, number> } | undefined,
): Question[] {
  if (config?.paperType !== "test") return questions;
  // Isi paper ke record wale marks sabse pakke (Batch C, point 24):
  // dusra Test Paper bank sawal ke marks badal de, tab bhi pehla
  // paper apne hi marks dikhayega. MCQ hamesha 1.
  const own = config.questionMarks;
  if (own && questions.every((q) => q.type === "mcq"
      || [2, 3, 5].includes(own[q.id]))) {
    return questions.map((q) => ({
      ...q, marks: q.type === "mcq" ? 1 : own[q.id],
    }));
  }
  const mcqs = questions.filter((q) => q.type === "mcq");
  const subs = questions.filter((q) => q.type !== "mcq");
  let plan = config.testSubjectiveMarks;
  if (!plan || plan.two + plan.three + plan.five !== subs.length)
    plan = deriveMarksPlan(mcqs.length, subs.length, config.testMarks)
      ?? undefined;
  if (!plan) {
    // Koi hisaab record nahi: record wale marks rakho, MCQ hamesha 1,
    // bina marks wala subjective 2 marks — jawab khaali na chhape.
    return questions.map((q) => q.type === "mcq" ? { ...q, marks: 1 }
      : q.marks ? q : { ...q, marks: 2 });
  }
  const recordedTotal = questions.reduce((s, q) =>
    s + (q.type === "mcq" ? 1 : (q.marks ?? 0)), 0);
  const planTotal = mcqs.length + plan.two * 2 + plan.three * 3 + plan.five * 5;
  const countsOk = [2, 3, 5].every((m) =>
    subs.filter((q) => q.marks === m).length
      === (m === 2 ? plan.two : m === 3 ? plan.three : plan.five));
  if (recordedTotal === planTotal && countsOk)
    return questions.map((q) => q.type === "mcq" ? { ...q, marks: 1 } : q);
  // Marks khoye/badle hain: paper ke kram se band wapas lagao
  // (paper MCQ, phir 2, 3, 5 kram me chhapa tha), kram mat badlo.
  let seenSub = 0;
  return questions.map((q) => {
    if (q.type === "mcq") return { ...q, marks: 1 };
    const i = seenSub++;
    return { ...q, marks: i < plan.two ? 2 : i < plan.two + plan.three ? 3 : 5 };
  });
}

export const totalMarksOf = (questions: Question[]): number =>
  questions.reduce((s, q) => s + (q.marks ?? (q.type === "mcq" ? 1 : 0)), 0);
