import { NextRequest, NextResponse } from "next/server";
import { generateQuestions } from "@/lib/generator";
import { generateWithGemini, geminiPrompt } from "@/lib/gemini";
import { validateQuestion } from "@/lib/validation";
import { fingerprint, hasNearDuplicate, structuralKey } from "@/lib/duplicates";
import { chapterById, topicById } from "@/lib/syllabus";
import { DEFAULT_CONFIG, type Question } from "@/lib/types";
import { checkAiRateLimit, clientIp } from "@/lib/aiGuard";
import { questionOutOfScope, resolveScope } from "@/lib/sourceScope";
import { completeEnglishQuestion } from "@/lib/questionQuality";
import { englishOptionText } from "@/lib/mcqOptions";

// POST /api/generate — template generator always; Gemini only if GEMINI_API_KEY set.
// Body: { chapterIds, topicIds?, config?, bank?, useGemini?, allowNonCommonCore? }
export async function POST(req: NextRequest) {
  // Website sirf teacher ke liye hai, login nahi — DPP seedha banta hai.
  const body = await req.json().catch(() => ({}));
  // Galat/khaali chapter par dusre chapter ke sawal BAND (Batch 1):
  // chapter pakka mile tabhi sawal banein, warna saaf galti, DPP nahi.
  const chapterIds: string[] = (Array.isArray(body.chapterIds) ? body.chapterIds : [])
    .filter((id: unknown): id is string => typeof id === "string" && Boolean(id.trim()));
  if (!chapterIds.length)
    return NextResponse.json({ questions: [], insufficient: true,
      error: "No chapter was chosen — DPP was not made. Choose the chapter first, then Generate." },
      { status: 400 });
  const chapters = chapterIds.map((id: string) => chapterById(id));
  if (chapters.some((c) => !c))
    return NextResponse.json({ questions: [], insufficient: true,
      error: "This chapter was not found — DPP was not made, and no other chapter's questions were given. Check the chapter name in Teaching (write it like the book, e.g. Real Numbers), or send that chapter's photo/PDF first." },
      { status: 400 });
  const topicIds: string[] = (Array.isArray(body.topicIds) ? body.topicIds : [])
    .filter((id: unknown): id is string => typeof id === "string" && Boolean(id.trim()));
  if (topicIds.some((id: string) =>
    !chapters.some((c) => c!.topics.some((t) => t.id === id))))
    return NextResponse.json({ questions: [], insufficient: true,
      error: "This sub-topic was not found in the chosen chapter — DPP was not made, and no other sub-topic's questions were given. Check the sub-topic name in Teaching, or send its photo/PDF first." },
      { status: 400 });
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
  // Bina login AI kharch ki seema (Problem 29) — template DPP hamesha
  // chalega, sirf AI wala hissa seema par rukega.
  if (body.useGemini && process.env.GEMINI_API_KEY
      && checkAiRateLimit("generate", clientIp(req)).ok) {
    try {
      const chapter = chapterById((body.chapterIds ?? [])[0]);
      const topic = body.topicIds?.[0] ? topicById(body.topicIds[0])?.topic : chapter?.topics[0];
      // AI sawal par bhi dayra gate (Batch B, point 4): chapter/
      // sub-topic naam se dayra bane, bahar ka AI sawal approved
      // nahi hoga — template rasta chapter-gated hai, AI rasta
      // bhi ab dayra-gated hai.
      const aiScope = chapter ? resolveScope({
        names: [chapter.nameEn, chapter.nameHi,
          topic?.nameEn, topic?.nameHi],
      }) : [];
      if (chapter && topic) {
        const drafts = await generateWithGemini(geminiPrompt(chapter.nameHi, topic.nameHi, 5, 3, chapter.classNo));
        for (const d of drafts ?? []) {
          const base: Omit<Question, "validation" | "status"> = {
            id: `Q-gemini-${Date.now().toString(36)}-${extra.length}`,
            chapterId: chapter.id, topicId: topic.id, layer: config.layer, type: "solve", difficulty: 3,
            textHi: d.textHi,
            textEn: completeEnglishQuestion(d.textEn ?? ""),
            answer: d.answer,
            answerEn: englishOptionText(d.answer) ?? undefined,
            solutionHi: d.solutionHi,
            solutionEn: d.solutionEn
              && !/[\u0900-\u097f]/.test(d.solutionEn)
              ? d.solutionEn : undefined,
            source: "gemini", fingerprint: fingerprint(d.textHi),
            structuralKey: structuralKey(d.textHi, topic.id),
            createdAt: new Date().toISOString(), usedInDppIds: [],
          };
          const validation = validateQuestion(base, [...bank, ...result.questions, ...extra]);
          if (validation.passed && questionOutOfScope(base, aiScope)) {
            validation.passed = false;
            validation.checks.push({ name: "source_scope",
              passed: false,
              detail: "Chapter/sub-topic dayre se bahar ka AI sawal — quarantine" });
          }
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
