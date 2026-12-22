// Test Paper ke liye gehra bank (Manish 22 Dec 2026): session ki
// shuruaat me ek hi chapter hoga, usi poore chapter par week ka bada
// test banega — 100 sawal tak, 100 MCQ bhi aur MCQ+subjective mila
// kar bhi. Ye template sirf Test Paper me chalte hain; DPP ka pool
// aur bartav hu-ba-hu purana rehta hai (DPP 50 tak hi hoga).
import type { Difficulty } from "../types";
import { testDeepA } from "./a";
import { testDeepB } from "./b";
import { testDeepC } from "./c";
import { testDeepD } from "./d";
import { testDeepE } from "./e";
import { testDeepF } from "./f";
import { testDeepClass10 } from "./class10";
import { testSolidShapeTemplates } from "./solidShapes";

export interface TestDraft {
  topicId: string; textHi: string; textEn: string;
  answer: string; solutionHi: string; solutionEn?: string;
}
type R = () => number;
export type TestTemplate = (r: R, d: Difficulty) => TestDraft;

export function testSkillTemplates(
  skill: string, topicId: string, cls: number,
): TestTemplate[] {
  return [
    ...testDeepA(skill, topicId, cls),
    ...testDeepB(skill, topicId, cls),
    ...testDeepC(skill, topicId, cls),
    ...testDeepD(skill, topicId, cls),
    ...testDeepE(skill, topicId, cls),
    ...testDeepF(skill, topicId, cls),
  ] as TestTemplate[];
}

export { testDeepClass10, testSolidShapeTemplates };
