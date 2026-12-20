import { NextRequest, NextResponse } from "next/server";
import { generateQuestions } from "@/lib/generator";
import { generateWithGemini, geminiPrompt } from "@/lib/gemini";
import { validateQuestion } from "@/lib/validation";
import { fingerprint, structuralKey } from "@/lib/duplicates";
import { chapterById, topicById } from "@/lib/syllabus";
import { DEFAULT_CONFIG, type Question } from "@/lib/types";
import { requireTeacher } from "@/lib/serverAuth";

// POST /api/generate — template generator always; Gemini only if GEMINI_API_KEY set.
// Body: { chapterIds, topicIds?, config?, bank?, useGemini?, allowNonCommonCore? }
export async function POST(req: NextRequest) {
  // Sawal + jawab + hal lautata hai: sirf teacher. Guest/student seedha
  // API bula kar answer key nahi nikaal sakta.
  const auth = await requireTeacher(req);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const body = await req.json().catch(() => ({}));
  const config = { ...DEFAULT_CONFIG, ...(body.config ?? {}) };
  const bank: Question[] = Array.isArray(body.bank) ? body.bank : [];
  const result = generateQuestions({
    chapterIds: body.chapterIds ?? [], topicIds: body.topicIds, config, bank,
    allowNonCommonCore: Boolean(body.allowNonCommonCore),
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
