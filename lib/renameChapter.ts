// Chapter/sub-topic naam sudharna (purana Batch C point 17 +
// Error list Batch C, point 16): naam me galti ho jaye to poora
// chapter mitana na pade. Naam badle to bank ke sawal, purane
// DPP/Test record, photo-chapter pehchan aur numbering bhi saath
// badlein — warna photo wale sawal purane naam ke bank me atke
// rahenge aur naye naam ke DPP/Test me kabhi nahi aayenge.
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

const photoChapterId = (name: string) => `photo-chapter:${normName(name)}`;
const photoChapterTopicId = (name: string) =>
  `photo-chapter-topic:${normName(name)}`;
const photoSubId = (name: string) => `photo-sub:${normName(name)}`;

/**
 * Bank + History record me naam badlo.
 * subOld/subNew diye hon to sirf us sub-topic ka naam badlega
 * (chapter naam wahi rahega); na diye hon to chapter naam badlega.
 *
 * Photo-chapter pehchan (point 16): kuch purane photo sawalo par
 * class/naam ka nishan adhoora hai, sirf chapterId
 * "photo-chapter:<purana naam>" hai. Aise sawal bhi naye naam me
 * jayenge — par jis sawal par dusri class saaf likhi hai woh
 * bilkul nahi chhuega, chahe naam ek jaisa ho.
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
    // Dusri class ka sawal kabhi nahi, naam ek jaisa ho tab bhi.
    if (q.hybridClassNo !== undefined && q.hybridClassNo !== cls) return q;
    const nameMatch = sameName(q.hybridChapterName, oldChapter);
    const photoMatch = q.chapterId === photoChapterId(oldChapter)
      || q.topicId === photoChapterTopicId(oldChapter);
    if (q.hybridClassNo === cls ? !nameMatch && !photoMatch : !photoMatch)
      return q;
    if (subOld !== undefined) {
      const subMatch = sameName(q.hybridSubTopicName, subOld)
        || q.topicId === photoSubId(subOld);
      if (!subMatch) return q;
      bankChanged++;
      return { ...q,
        hybridClassNo: cls,
        hybridChapterName: q.hybridChapterName ?? newChapter,
        hybridSubTopicName: subNew ?? q.hybridSubTopicName,
        topicId: q.topicId === photoSubId(subOld) && subNew
          ? photoSubId(subNew) : q.topicId };
    }
    bankChanged++;
    const next: Question = { ...q,
      hybridClassNo: cls, hybridChapterName: newChapter };
    // Photo-chapter wali pehchan bhi naye naam ki ho, warna Get me
    // chapter bank se milega nahi aur sawal sahi bank me nahi jayenge.
    if (q.chapterId === photoChapterId(oldChapter))
      next.chapterId = photoChapterId(newChapter);
    if (q.topicId === photoChapterTopicId(oldChapter))
      next.topicId = photoChapterTopicId(newChapter);
    return next;
  });

  let dppsChanged = 0;
  const nextDpps = dpps.map((d) => {
    if (d.config.classNo !== cls) return d;
    const chapterIds = d.chapterIds.map((id) =>
      id === photoChapterId(oldChapter) ? photoChapterId(newChapter) : id);
    const topicIds = d.topicIds.map((id) => {
      if (subOld !== undefined)
        return id === photoSubId(subOld) && subNew ? photoSubId(subNew) : id;
      return id === photoChapterTopicId(oldChapter)
        ? photoChapterTopicId(newChapter) : id;
    });
    const idsChanged = chapterIds.some((id, i) => id !== d.chapterIds[i])
      || topicIds.some((id, i) => id !== d.topicIds[i]);
    if (subOld !== undefined) {
      // Sub-topic naam paper par nahi chhapta, par photo-sub pehchan
      // naye naam ki ho taaki record sahi hisse se juda rahe.
      if (!idsChanged) return d;
      dppsChanged++;
      return { ...d, chapterIds, topicIds };
    }
    const nameInConfig = sameName(d.config.chapterName, oldChapter);
    const nameInTitle = d.title.includes(oldChapter);
    if (!nameInConfig && !nameInTitle && !idsChanged) return d;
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
    if (r.classNo !== cls) return r;
    const nameMatch = sameName(r.chapterName, oldChapter);
    const photoMatch = r.chapterId === photoChapterId(oldChapter)
      || r.topicId === photoChapterTopicId(oldChapter);
    if (!nameMatch && !photoMatch) return r;
    if (subOld !== undefined) {
      const subMatch = sameName(r.subTopicName, subOld)
        || r.topicId === photoSubId(subOld);
      return subMatch
        ? { ...r, chapterName: r.chapterName || newChapter,
            subTopicName: subNew ?? r.subTopicName,
            topicId: r.topicId === photoSubId(subOld) && subNew
              ? photoSubId(subNew) : r.topicId }
        : r;
    }
    return {
      ...r,
      chapterName: newChapter,
      chapterId: r.chapterId === photoChapterId(oldChapter)
        ? photoChapterId(newChapter) : r.chapterId,
      topicId: r.topicId === photoChapterTopicId(oldChapter)
        ? photoChapterTopicId(newChapter) : r.topicId,
    };
  });
}

// Naam-badlav ki yaad (point 16): photo/PDF ka kaam peeche chal
// raha ho aur beech me teacher chapter ka naam sudhar de, to AI ke
// sawal taiyaar hokar purane naam ke bank me na jayein — naye naam
// ke sahi bank me jayein. Isliye har badlav yahan yaad rakha jata
// hai aur sawal bank me daalte samay purana naam naye se badal
// jata hai. Yaad isi device par rehti hai; dusri class ka wahi
// naam isse nahi badlega (class pehchan ke saath hai).
const RENAME_LOG_KEY = "dpp-rename-log-v1";

interface RenameLog {
  chapters: Record<string, string>; // "<class>|<purana naam>" -> naya naam
  subs: Record<string, string>; // "<class>|<chapter>|<purana sub>" -> naya sub
}

function loadRenameLog(): RenameLog {
  try {
    const raw = localStorage.getItem(RENAME_LOG_KEY);
    const x = raw ? JSON.parse(raw) : null;
    return {
      chapters: x?.chapters && typeof x.chapters === "object" ? x.chapters : {},
      subs: x?.subs && typeof x.subs === "object" ? x.subs : {},
    };
  } catch { return { chapters: {}, subs: {} }; }
}

/** Naam badlav yaad rakho — beech me chalta photo kaam bhi sahi
 *  bank me jaye. Ek ke baad ek badlav ho to purana naam seedha
 *  sabse naye naam par jaye. */
export function recordRename(
  cls: number, oldChapter: string, newChapter: string,
  subOld?: string, subNew?: string,
): void {
  try {
    const log = loadRenameLog();
    if (subOld !== undefined && subNew) {
      const key = `${cls}|${normName(newChapter)}|${normName(subOld)}`;
      log.subs[key] = subNew;
      // Pehle ke badlav jo purane sub par rukte the, woh bhi naye par.
      for (const k of Object.keys(log.subs))
        if (normName(log.subs[k]) === normName(subOld)
            && k.startsWith(`${cls}|${normName(newChapter)}|`))
          log.subs[k] = subNew;
    } else if (normName(oldChapter) !== normName(newChapter)) {
      log.chapters[`${cls}|${normName(oldChapter)}`] = newChapter;
      for (const k of Object.keys(log.chapters))
        if (normName(log.chapters[k]) === normName(oldChapter)
            && k.startsWith(`${cls}|`))
          log.chapters[k] = newChapter;
      // Sub-topic yaad bhi naye chapter naam ke neeche le jao.
      for (const k of Object.keys(log.subs)) {
        const parts = k.split("|");
        if (parts[0] === String(cls) && parts[1] === normName(oldChapter)) {
          log.subs[`${cls}|${normName(newChapter)}|${parts.slice(2).join("|")}`]
            = log.subs[k];
          delete log.subs[k];
        }
      }
    }
    localStorage.setItem(RENAME_LOG_KEY, JSON.stringify(log));
  } catch { /* yaad save na ho to bhi naam Teaching/bank me badla hai */ }
}

/** Purana chapter naam ho to naya naam do, warna wahi naam. */
export function resolveRenamedChapter(cls: number, chapterName: string): string {
  if (!chapterName) return chapterName;
  const log = loadRenameLog();
  let name = chapterName;
  for (let i = 0; i < 5; i++) {
    const next = log.chapters[`${cls}|${normName(name)}`];
    if (!next || normName(next) === normName(name)) break;
    name = next;
  }
  return name;
}

/** Purana sub-topic naam ho to naya naam do, warna wahi naam. */
export function resolveRenamedSub(
  cls: number, chapterName: string, subName: string,
): string {
  if (!subName) return subName;
  const log = loadRenameLog();
  const chapter = resolveRenamedChapter(cls, chapterName);
  let name = subName;
  for (let i = 0; i < 5; i++) {
    const next = log.subs[`${cls}|${normName(chapter)}|${normName(name)}`];
    if (!next || normName(next) === normName(name)) break;
    name = next;
  }
  return name;
}
