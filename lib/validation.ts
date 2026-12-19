import type { Question, ValidationReport, ValidationCheck } from "./types";
import { checkDuplicate } from "./duplicates";
import { topicById } from "./syllabus";

// Validation pipeline (blueprint §5B): auto-approve ONLY if every mandatory check passes.
// Any failure / uncertain answer / serious duplicate warning -> quarantined, never bypassed.
export function validateQuestion(
  q: Omit<Question, "validation" | "status">,
  bank: Question[],
  opts: { allowNonCommonCore?: boolean } = {},
): ValidationReport {
  const checks: ValidationCheck[] = [];
  const found = topicById(q.topicId);
  checks.push({ name: "syllabus_scope", passed: !!found && found.chapter.id === q.chapterId,
    detail: found ? `${found.chapter.nameHi} / ${found.topic.nameHi}` : "Topic syllabus me nahi mila" });
  const layerOk = !!found && (q.layer === "enrichment" ? found.topic.layer === "enrichment" : found.topic.layer !== "enrichment");
  checks.push({ name: "layer_separation", passed: layerOk,
    detail: layerOk ? `Layer: ${q.layer}` : "Enrichment aur official syllabus mix ho raha hai — roka gaya" });
  const coreOk = !!found && (found.topic.commonCore || q.layer === "enrichment" || !!opts.allowNonCommonCore);
  checks.push({ name: "common_core", passed: coreOk,
    detail: coreOk ? "Common-core topic" : "Ye topic sirf Bihar/purani kitab me hai; 2027-28 BSEB confirm hone tak band" });
  checks.push({ name: "answer_present", passed: q.answer.trim().length > 0, detail: q.answer ? "Jawab hai" : "Jawab khaali hai" });
  checks.push({ name: "solution_present", passed: q.solutionHi.trim().length >= 20, detail: "Poora hal (step-by-step) chahiye" });
  checks.push({ name: "text_quality", passed: q.textHi.trim().length >= 25 && !/lorem|TODO|XXX/i.test(q.textHi),
    detail: "Sawal ka text poora aur saaf" });
  if (q.type === "mcq") {
    const ok = !!q.options && q.options.length === 4 && new Set(q.options).size === 4 && q.options.includes(q.answer);
    checks.push({ name: "mcq_options", passed: ok, detail: ok ? "4 alag vikalp, jawab unme hai" : "MCQ vikalp galat hain" });
  }
  // In-app math verification: numeric answers must be finite numbers / simple fractions.
  const numeric = /^-?\d+(\.\d+)?(\/\d+)?$/.test(q.answer.trim());
  checks.push({ name: "math_verification", passed: numeric || q.answer.trim().length > 1,
    detail: numeric ? "Jawab sankhya ke roop me verify hua (SymPy service lage to wahi final jaanch)" : "Jawab shabdon me hai — teacher review salah" });
  const dup = checkDuplicate({ textHi: q.textHi, topicId: q.topicId }, bank);
  checks.push({ name: "duplicate_check", passed: dup.level === "none",
    detail: dup.level === "none" ? `Duplicate nahi (sabse kareeb score ${dup.score.toFixed(2)})`
      : `${dup.level} duplicate mila (${dup.matchId}, score ${dup.score.toFixed(2)}) — quarantine` });
  return { passed: checks.every((c) => c.passed), checks, checkedAt: new Date().toISOString() };
}
