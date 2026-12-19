// Core domain types — DPP Generator (blueprint v1.0)
export type Role = "teacher" | "student";
export type CurriculumLayer = "bihar_board" | "ncert" | "enrichment";
export type ProgressStatus = "not_started" | "in_progress" | "completed" | "revision" | "paused";
export type DppType = "topic" | "revision" | "mixed";
export type QuestionType = "solve" | "mcq" | "assertion_reason" | "case_based" | "find_error" | "proof";
export type Difficulty = 1 | 2 | 3 | 4 | 5; // Foundation, Board Standard, Advanced, Olympiad Foundation, IIT Foundation
export type QuestionStatus = "generated" | "approved" | "used" | "rejected" | "quarantined" | "archived";

export const DIFFICULTY_LABELS: Record<Difficulty, { hi: string; en: string }> = {
  1: { hi: "नींव (Foundation)", en: "Foundation" },
  2: { hi: "बोर्ड स्तर (Board Standard)", en: "Board Standard" },
  3: { hi: "उन्नत (Advanced)", en: "Advanced" },
  4: { hi: "ओलंपियाड नींव (Olympiad Foundation)", en: "Olympiad Foundation" },
  5: { hi: "IIT नींव (IIT Foundation)", en: "IIT Foundation" },
};
export const PROGRESS_LABELS: Record<ProgressStatus, { hi: string; en: string }> = {
  not_started: { hi: "शुरू नहीं", en: "Not Started" },
  in_progress: { hi: "चल रहा है", en: "In Progress" },
  completed: { hi: "पढ़ाकर ख़त्म", en: "Completed" },
  revision: { hi: "दोहराव", en: "Revision" },
  paused: { hi: "रुका हुआ", en: "Paused" },
};

export interface Topic { id: string; nameHi: string; nameEn: string; layer: CurriculumLayer; commonCore: boolean }
export interface Chapter {
  id: string; biharNo: number; ncertNo: number | null;
  nameHi: string; nameEn: string; unit: string; unitMarks: number; topics: Topic[];
}
export interface Question {
  id: string; chapterId: string; topicId: string; layer: CurriculumLayer;
  type: QuestionType; difficulty: Difficulty;
  textHi: string; textEn: string; options?: string[]; // MCQ only
  answer: string; solutionHi: string;
  status: QuestionStatus; source: "template" | "gemini" | "manual";
  fingerprint: string; structuralKey: string;
  validation: ValidationReport; createdAt: string; usedInDppIds: string[];
}
export interface ValidationCheck { name: string; passed: boolean; detail: string }
export interface ValidationReport { passed: boolean; checks: ValidationCheck[]; checkedAt: string }
export interface Dpp {
  id: string; title: string; type: DppType; chapterIds: string[]; topicIds: string[];
  questionIds: string[]; scheduledFor: string; published: boolean; createdAt: string;
  config: DppConfig;
}
export interface DppConfig {
  count: number; // default 30
  includeMcq: boolean; // default false (Manish rule: solve-with-pen)
  layer: CurriculumLayer;
  distribution: Record<Difficulty, number>; // percent, must sum 100
}
export const DEFAULT_CONFIG: DppConfig = {
  count: 30, includeMcq: false, layer: "bihar_board",
  distribution: { 1: 10, 2: 35, 3: 35, 4: 15, 5: 5 },
};
export interface Attempt {
  id: string; studentId: string; dppId: string; questionId: string;
  givenAnswer: string; correct: boolean; attemptedAt: string;
}
export interface Student { id: string; name: string; joinCode: string }
export interface ScheduleJob {
  id: string; days: number; type: DppType; chapterIds: string[];
  config: DppConfig; status: "planned" | "generated" | "failed_insufficient" | "published";
  runAt: string; note: string;
}
