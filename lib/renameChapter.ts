// Chapter/sub-topic naam sudharna (Batch C, point 17): naam me galti
// ho jaye to poora chapter mitana na pade. Naam badle to bank ke
// sawal, purane DPP/Test record aur numbering bhi saath badlein —
// warna bank sawal naye naam se milenge nahi aur chapter DPP number
// phir 1 se shuru ho jayega (numbering naam se milti hai).
//
// Sirf usi class ka record badlega. Dusri class me wahi naam ho to
// woh bilkul nahi chhuega. Paper number/chapter number jaise the
// waise hi rahenge — sirf naam badlega.

import { normName, type PhotoRecord } from "./hybrid";
import type { Dpp, Question } from "./types";

export interface RenameResult {
  bank: Question[];
  dpps: Dpp[];
  bankChanged: number;
  dppsChanged: number;
}

const sameName = (a: string | undefined, b: string) =>
  Boolean(a) && normName(a as string) === normName(b);

/**
 * Bank + History record me naam badlo.
 * subOld/subNew diye hon to sirf us sub-topic ka naam badlega
 * (chapter naam wahi rahega); na diye hon to chapter naam badlega.
 */
export function renameInState(
  bank: Question[],
  dpps: Dpp[],
  cls: number,
  oldChapter: string,
  newChapter: string,
  subOld?: string,
  subNew?: string,
): RenameResult {
  let bankChanged = 0;
  const nextBank = bank.map((q) => {
    if (q.hybridClassNo !== cls) return q;
    if (!sameName(q.hybridChapterName, oldChapter)) return q;
    if (subOld !== undefined) {
      if (!sameName(q.hybridSubTopicName, subOld)) return q;
      bankChanged++;
      return { ...q, hybridSubTopicName: subNew ?? q.hybridSubTopicName };
    }
    bankChanged++;
    const next: Question = { ...q, hybridChapterName: newChapter };
    // Photo-chapter wali pehchan bhi naye naam ki ho, warna Get me
    // chapter bank se milega nahi.
    if (q.chapterId === `photo-chapter:${normName(oldChapter)}`)
      next.chapterId = `photo-chapter:${normName(newChapter)}`;
    if (q.topicId === `photo-chapter-topic:${normName(oldChapter)}`)
      next.topicId = `photo-chapter-topic:${normName(newChapter)}`;
    return next;
  });

  let dppsChanged = 0;
  const nextDpps = dpps.map((d) => {
    if (d.config.classNo !== cls) return d;
    if (subOld !== undefined) return d; // sub-topic naam paper par nahi chhapta
    const nameInConfig = sameName(d.config.chapterName, oldChapter);
    const nameInTitle = d.title.includes(oldChapter);
    const chapterIds = d.chapterIds.map((id) =>
      id === `photo-chapter:${normName(oldChapter)}`
        ? `photo-chapter:${normName(newChapter)}` : id);
    const topicIds = d.topicIds.map((id) =>
      id === `photo-chapter-topic:${normName(oldChapter)}`
        ? `photo-chapter-topic:${normName(newChapter)}` : id);
    if (!nameInConfig && !nameInTitle
        && chapterIds.every((id, i) => id === d.chapterIds[i])
        && topicIds.every((id, i) => id === d.topicIds[i])) return d;
    dppsChanged++;
    return {
      ...d,
      // Title me purana naam ho to naya naam — History khoj naye
      // naam se mile. Number (paperNumber/chapterNumber) nahi badlega.
      title: nameInTitle ? d.title.split(oldChapter).join(newChapter) : d.title,
      chapterIds,
      topicIds,
      config: nameInConfig
        ? { ...d.config, chapterName: newChapter } : d.config,
    };
  });

  return { bank: nextBank, dpps: nextDpps, bankChanged, dppsChanged };
}

/** Photo/PDF refill record me bhi naam badlo — refill naye naam se chale. */
export function renameInPhotoRecords(
  records: PhotoRecord[],
  cls: number,
  oldChapter: string,
  newChapter: string,
  subOld?: string,
  subNew?: string,
): PhotoRecord[] {
  return records.map((r) => {
    if (r.classNo !== cls || !sameName(r.chapterName, oldChapter)) return r;
    if (subOld !== undefined) {
      return sameName(r.subTopicName, subOld)
        ? { ...r, subTopicName: subNew ?? r.subTopicName } : r;
    }
    return {
      ...r,
      chapterName: newChapter,
      chapterId: r.chapterId === `photo-chapter:${normName(oldChapter)}`
        ? `photo-chapter:${normName(newChapter)}` : r.chapterId,
      topicId: r.topicId === `photo-chapter-topic:${normName(oldChapter)}`
        ? `photo-chapter-topic:${normName(newChapter)}` : r.topicId,
    };
  });
}
