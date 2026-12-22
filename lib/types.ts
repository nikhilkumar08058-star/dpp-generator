// Core domain types — DPP Generator (blueprint v1.0)
import type { FigureSpec } from "./figure";
export type { FigureSpec };
export type Role = "teacher" | "student";
export type CurriculumLayer = "bihar_board" | "ncert" | "enrichment";
export type ProgressStatus = "not_started" | "in_progress" | "completed" | "revision" | "paused";
export type DppType = "topic" | "revision" | "mixed";
export type QuestionType = "solve" | "mcq" | "assertion_reason" | "case_based" | "find_error" | "proof";
export type Difficulty = 1 | 2 | 3 | 4 | 5; // Foundation, Board Standard, Advanced, Olympiad Foundation, IIT Foundation
export type QuestionStatus = "generated" | "approved" | "used" | "rejected" | "quarantined" | "archived";

export const DIFFICULTY_LABELS: Record<Difficulty, { wa: string; en: string }> = {
  1: { wa: "Neenv (Foundation)", en: "Foundation" },
  2: { wa: "Board Level", en: "Board Standard" },
  3: { wa: "Advanced", en: "Advanced" },
  4: { wa: "Olympiad Neenv", en: "Olympiad Foundation" },
  5: { wa: "IIT Neenv", en: "IIT Foundation" },
};
export const PROGRESS_LABELS: Record<ProgressStatus, { wa: string; en: string }> = {
  not_started: { wa: "Shuru nahi", en: "Not Started" },
  in_progress: { wa: "Chal raha hai (Ongoing)", en: "Ongoing" },
  completed: { wa: "Padha diya", en: "Completed" },
  revision: { wa: "Revision", en: "Revision" },
  paused: { wa: "Ruka hua", en: "Paused" },
};

export interface Topic { id: string; nameHi: string; nameEn: string; layer: CurriculumLayer; commonCore: boolean }
export interface Chapter {
  id: string; classNo?: number; biharNo: number; ncertNo: number | null;
  nameHi: string; nameEn: string; unit: string; unitMarks: number; topics: Topic[];
  source?: "RD Sharma" | "NCERT" | "Bihar Board";
  templateChapterId?: string; // RD chapter -> existing question-template chapter
  topicMap?: Record<string, string>; // template topicId -> RD sub-topic id
}
export interface Question {
  id: string; chapterId: string; topicId: string; layer: CurriculumLayer;
  type: QuestionType; difficulty: Difficulty; direction?: string; // thinking direction (rotation)
  marks?: number; // sirf Test Paper me: MCQ 1 fixed, subjective 2/3/5 teacher set
  textHi: string; textEn: string; options?: string[]; optionsEn?: string[]; // MCQ only (optionsEn = English paper ke vikalp)
  answer: string; answerEn?: string; solutionHi: string; solutionEn?: string;
  status: QuestionStatus; source: "template" | "gemini" | "manual";
  fingerprint: string; structuralKey: string;
  validation: ValidationReport; createdAt: string; usedInDppIds: string[];
  // Hybrid model (photo se AI sawal): level aur teacher ke likhe naam,
  // taaki Get percentage hisaab se bank se sawal aayein — syllabus naam
  // match na ho (jaise Centroid) tab bhi teacher ke naam se mil jayein.
  hybridLevel?: "basic" | "moderate" | "advance" | "olympiad";
  hybridClassNo?: number;
  hybridClassName?: string; // teacher ki banayi class ka naam (paper ke liye)
  hybridChapterName?: string;
  hybridSubTopicName?: string;
  figure?: FigureSpec; // asli figure sawal ke saath paper par (Manish 21 Dec)
}
export interface ValidationCheck { name: string; passed: boolean; detail: string }
export interface ValidationReport { passed: boolean; checks: ValidationCheck[]; checkedAt: string }
export interface Dpp {
  id: string; title: string; type: DppType; chapterIds: string[]; topicIds: string[];
  questionIds: string[]; scheduledFor: string; published: boolean; createdAt: string;
  config: DppConfig;
}
export type QuestionLanguage = "hi" | "en";
export type PaperType = "dpp" | "test";
export interface DppConfig {
  count: number; // default 30
  includeMcq: boolean; // default false (Manish rule: solve-with-pen)
  mcqCount?: number; // exact MCQ count when set (teacher control); rest subjective
  language?: QuestionLanguage; // question language; template/header stays English
  paperType?: PaperType; // test = marks/time header; dpp header unchanged
  testMarks?: number; testMinutes?: number;
  // Test Paper: subjective me 2/3/5 marks ke kitne sawal (teacher bharta hai).
  // Kul marks = MCQ*1 + two*2 + three*3 + five*5, apne aap judta hai.
  testSubjectiveMarks?: { two: number; three: number; five: number };
  // Har paper ke apne marks, usi paper ke record me pakke (Batch C,
  // point 24): sawal id -> marks. Bank sawal par chipke marks dusra
  // Test Paper badal deta tha, isliye History me pehla paper galat
  // marks dikhata tha. Ab paper khulte hi yahi marks lagenge.
  questionMarks?: Record<string, number>;
  paperDate?: string; // teacher khud set kare (YYYY-MM-DD); khaali = paper par date nahi chhapegi
  targetPages?: number; // teacher set page ginti (font/spacing adjust, sawal kabhi nahi kat-te)
  // Numbering (Manish order 20 Dec): class-wise alag. DPP = main session
  // number + ongoing chapter ke naam ke saath chapter number. Test = sirf
  // session Test number, chapter wala dusra number bilkul nahi.
  classNo?: number;
  className?: string; // teacher ki banayi class ka likha naam; paper par wahi chhapega
  baseClassNo?: number; // custom class ka pakka level (3-12), teacher chunta hai
  sessionId?: string; // kaun sa session (reset par naya, numbering 1 se)
  sessionName?: string; // teacher ka set kiya session naam; khaali = nahi chhapega
  paperNumber?: number; // DPP No. / Test No. (session, kabhi peeche nahi)
  chapterName?: string; // sirf DPP: Teaching ka ongoing chapter (auto)
  chapterNumber?: number; // sirf DPP: us chapter ka DPP number (1 se shuru)
  layer: CurriculumLayer;
  customTopics?: { name: string; weight: number }[];
  sessionStartMonth?: number; sessionEndMonth?: number;
  distribution: Record<Difficulty, number>; // percent, must sum 100
}
export const DEFAULT_CONFIG: DppConfig = {
  count: 30, includeMcq: false, layer: "bihar_board",
  distribution: { 1: 30, 2: 0, 3: 50, 4: 20, 5: 0 }, // Medium mix default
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
