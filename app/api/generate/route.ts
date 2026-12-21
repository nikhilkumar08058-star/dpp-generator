import { NextRequest, NextResponse } from "next/server";
import { generateQuestions } from "@/lib/generator";
import { generateWithGemini, geminiPrompt } from "@/lib/gemini";
import { validateQuestion } from "@/lib/validation";
import { fingerprint, hasNearDuplicate, structuralKey } from "@/lib/duplicates";
import { chapterById, topicById } from "@/lib/syllabus";
import { DEFAULT_CONFIG, type Question } from "@/lib/types";

// POST /api/generate — template generator always; Gemini only if GEMINI_API_KEY set.
// Body: { chapterIds, topicIds?, config?, bank?, useGemini?, allowNonCommonCore? }
export async function POST(req: NextRequest) {
  // Website sirf teacher ke liye hai, login nahi — DPP seedha banta hai.
  const body = await req.json().catch(() => ({}));
  const config = { ...DEFAULT_CONFIG, ...(body.config ?? {}) };
  const bank: Question[] = Array.isArray(body.bank) ? body.bank : [];
  // Isi DPP me pehle se chune sawal — inke saath copy-paste pattern
  // kabhi nahi aayega (ek pattern ek DPP me ek hi baar).
  const sameDppQuestions = (Array.isArray(body.sameDppQuestions) ? body.sameDppQuestions : [])
    .filter((q: { textHi?: unknown }) => typeof q?.textHi === "string")
    .map((q: { textHi: string }) => ({ textHi: q.textHi }));
  const result = generateQuestions({
    chapterIds: body.chapterIds ?? [], topicIds: body.topicIds, config, bank,
    allowNonCommonCore: Boolean(body.allowNonCommonCore),
    sameDppQuestions,
  });
  const extra: Question[] = [];
  if (body.useGemini && process.env.GEMINI_API_KEY) {
    try {
      const chapter = chapterById((body.chapterIds ?? [])[0]);
      const topic = body.topicIds?.[0] ? topicById(body.topicIds[0])?.topic : chapter?.topics[0];
      if (chapter && topic) {
        const drafts = await generateWithGemini(geminiPrompt(chapter.nameHi, topic.nameHi, 5, 3));
        for (const d of drafts ?? []) {
          const base: Omit<Question, "validation" | "status"> = {
            id: `Q-gemini-${Date.now().toString(36)}-${extra.length}`,
            chapterId: chapter.id, topicId: topic.id, layer: config.layer, type: "solve", difficulty: 3,
            textHi: d.textHi, textEn: d.textEn ?? "", answer: d.answer, solutionHi: d.solutionHi,
            source: "gemini", fingerprint: fingerprint(d.textHi),
            structuralKey: structuralKey(d.textHi, topic.id),
            createdAt: new Date().toISOString(), usedInDppIds: [],
          };
          const validation = validateQuestion(base, [...bank, ...result.questions, ...extra]);
          // AI sawal bhi isi DPP ke sawalo ka copy-paste na ho.
          if (validation.passed && hasNearDuplicate(base.textHi,
            [...sameDppQuestions, ...result.questions.filter((q) => q.status === "approved"), ...extra])) {
            validation.passed = false;
            validation.checks.push({ name: "same_dpp_pattern", passed: false,
              detail: "Isi DPP ke sawal ka copy-paste pattern — quarantine" });
          }
          extra.push({ ...base, validation, status: validation.passed ? "approved" : "quarantined" });
        }
      }
    } catch (e) {
      return NextResponse.json({ ...result, geminiError: String(e) }, { status: 200 });
    }
  }
  return NextResponse.json({ ...result, questions: [...result.questions, ...extra],
    geminiUsed: extra.length > 0 });
}
