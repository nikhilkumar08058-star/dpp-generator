// Bank sawal ki chapter/sub-topic bandish (Manish 22 Dec raat,
// CL03 shikayat: PDF lagaya, DPP kuch se kuch ban gaya).
// Teacher jis chapter me PDF/photo de, bank ke sawal sirf usi
// chapter ke aayein — dusre chapter ke kabhi nahi. Pehle bank
// chunav me ek ढीली shart thi: sub-topic na chuna ho to khaali
// sub-topic naam wale sawal har chapter se mil jate the, isliye
// poore chapter ke DPP me dusre chapter ke bank sawal ghus
// sakte the. Ab pehle chapter pakka, phir sub-topic pakka.
//
// Naam-milan aur sakht (Batch B, point 9): pehle naam ka ek
// hissa milna kaafi tha — "Geometry" slice me "Basic Geometry"
// chapter ka bank sawal, "Line segment" sub-topic me
// "Measuring Line Segments" ka sawal fit ho jata tha. Bank
// sawal teacher ke exact chapter/sub-topic naam se juda hota
// hai (ya kitab wale id se), isliye ab naam-milan exact hai —
// sirf chhota-bada akshar, nishan aur ekvachan-bahuvachan
// (segment/segments) ka antar chalega. Record pehchan wala
// dheela milan (namesMatch) yahan nahi chalega; woh photo
// record dhoondhne ke liye hai, bank chayan ke liye nahi.
import { nameKey } from "./sourceScope";

export interface BankSlice {
  chapterId: string; // kitab wala chapter id (ya photo-chapter:...)
  chapterName: string; // teacher ka likha chapter naam
  subTopicId?: string; // chuna sub-topic ka topicId
  subName?: string; // chuna sub-topic ka naam
  subOnlyTopicId?: string; // chapter naam akela sub-topic ho to
  subOnlyName?: string;
}

export interface BankQuestionRef {
  chapterId?: string;
  topicId?: string;
  hybridChapterName?: string;
  hybridSubTopicName?: string;
}

/** Naam exact mile — ekvachan-bahuvachan/chhota-bada chalega,
 *  aadha naam milna (Geometry / Basic Geometry) nahi chalega. */
export const exactNameMatch = (
  a: string | undefined | null, b: string | undefined | null,
): boolean => {
  const ka = nameKey(a), kb = nameKey(b);
  return Boolean(ka) && ka === kb;
};

export function bankQuestionFitsSlice(
  q: BankQuestionRef, slice: BankSlice,
): boolean {
  // 1. Chapter pakka: kitab wala id mile, ya teacher ke chapter
  // naam se exact juda ho. Sirf sub-topic naam milna kaafi nahi
  // — ek-naam wala sub-topic dusre chapter me bhi ho sakta hai.
  // Pehchan asal id par, naam par sirf sahara — aur naam ka
  // chhota antar (Line segment / Line segments) pehchan nahi
  // todega (CL03, Manish 22 Dec raat), par aadha naam milne se
  // dusra chapter apna nahi banega (Batch B, point 9).
  const chapterOk = q.chapterId === slice.chapterId
    || exactNameMatch(q.hybridChapterName, slice.chapterName);
  if (!chapterOk) return false;
  // 2. Sub-topic chuna ho to sawal sirf usi sub-topic ka —
  // topicId exact, ya sub-topic naam exact.
  if (slice.subName) {
    return (Boolean(slice.subTopicId) && q.topicId === slice.subTopicId)
      || exactNameMatch(q.hybridSubTopicName, slice.subName);
  }
  // 3. Chapter naam akela sub-topic ho ("Patterns") to bandish
  // wahi — dusra sub-topic (Symmetry) bank se bhi nahi ghusega.
  if (slice.subOnlyName || slice.subOnlyTopicId) {
    return (Boolean(slice.subOnlyTopicId) && q.topicId === slice.subOnlyTopicId)
      || exactNameMatch(q.hybridSubTopicName, slice.subOnlyName);
  }
  // 4. Poora chapter: us chapter ke saare sub-topic chalenge.
  return true;
}
