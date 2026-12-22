// Bank sawal ki chapter/sub-topic bandish (Manish 22 Dec raat,
// CL03 shikayat: PDF lagaya, DPP kuch se kuch ban gaya).
// Teacher jis chapter me PDF/photo de, bank ke sawal sirf usi
// chapter ke aayein — dusre chapter ke kabhi nahi. Pehle bank
// chunav me ek ढीली shart thi: sub-topic na chuna ho to khaali
// sub-topic naam wale sawal har chapter se mil jate the, isliye
// poore chapter ke DPP me dusre chapter ke bank sawal ghus
// sakte the. Ab pehle chapter pakka, phir sub-topic pakka.
import { namesMatch, subNamesMatch } from "./sourceScope";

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

export function bankQuestionFitsSlice(
  q: BankQuestionRef, slice: BankSlice,
): boolean {
  // 1. Chapter pakka: kitab wala id mile, ya teacher ke chapter
  // naam se bank me juda ho. Sirf sub-topic naam milna kaafi nahi
  // — ek-naam wala sub-topic dusre chapter me bhi ho sakta hai.
  // Pehchan asal id par, naam par sirf sahara — aur naam ka
  // chhota antar (Line segment / Line segments) pehchan nahi
  // todega (CL03, Manish 22 Dec raat).
  const chapterOk = q.chapterId === slice.chapterId
    || (Boolean(slice.chapterName)
      && namesMatch(q.hybridChapterName, slice.chapterName));
  if (!chapterOk) return false;
  // 2. Sub-topic chuna ho to sawal sirf usi sub-topic ka.
  if (slice.subName) {
    return (Boolean(slice.subTopicId) && q.topicId === slice.subTopicId)
      || subNamesMatch(q.hybridSubTopicName, slice.subName);
  }
  // 3. Chapter naam akela sub-topic ho ("Patterns") to bandish
  // wahi — dusra sub-topic (Symmetry) bank se bhi nahi ghusega.
  if (slice.subOnlyName || slice.subOnlyTopicId) {
    return (Boolean(slice.subOnlyTopicId) && q.topicId === slice.subOnlyTopicId)
      || (Boolean(slice.subOnlyName)
        && subNamesMatch(q.hybridSubTopicName, slice.subOnlyName));
  }
  // 4. Poora chapter: us chapter ke saare sub-topic chalenge.
  return true;
}
