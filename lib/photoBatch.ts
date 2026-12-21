// Multiple photo batch (Manish 21 Dec 2026): website ek baar me sirf
// ek photo le raha tha — gallery single photo de to "Aur photo jodo"
// se ek-ek karke judti jayein, jitni teacher de sake (30 tak ek batch
// me; usse zyada hon to baaki agli baar isi tarah bhej de).
export const MAX_PHOTOS = 30;

export interface PhotoItem { dataUrl: string; blob: Blob }

/** Purani chuni photo + nayi photo jodo; seema se zyada hon to
 *  pehli MAX_PHOTOS rakho aur kitni chhuti woh batao. */
export function mergePhotoBatch<T>(existing: T[], incoming: T[]):
  { items: T[]; dropped: number } {
  const all = [...existing, ...incoming];
  return { items: all.slice(0, MAX_PHOTOS),
    dropped: Math.max(0, all.length - MAX_PHOTOS) };
}
