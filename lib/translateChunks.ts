// Bada English anuvaad tez aur surakshit (Batch C, point 20):
// tukde ek ke baad ek nahi, kuch tukde saath-saath chalein (tez),
// aur jo tukda ho gaya woh turant bacha liya jaye — aakhiri tukda
// fail ho to poora anuvaad dobara nahi hoga, sirf bacha hua hissa
// phir try hoga (ho gaya hissa bank record me pehle se save hai).

export interface ChunkRunResult<T> {
  /** Har tukde ka result, fail wale par null. Kram wahi purana. */
  results: (T | null)[];
  doneCount: number;
  failedIndexes: number[];
}

/**
 * Tukde seemit saath-saath (concurrency) chalao. Ek tukda fail ho to
 * baaki rukte nahi. Har safal tukde par onChunkDone turant bulaya
 * jata hai taaki caller use usi pal save kar le.
 */
export async function runChunks<T>(
  chunkCount: number,
  worker: (index: number) => Promise<T | null>,
  options: {
    concurrency?: number;
    onChunkDone?: (index: number, value: T) => void;
    onProgress?: (done: number, total: number) => void;
  } = {},
): Promise<ChunkRunResult<T>> {
  const results: (T | null)[] = Array.from({ length: chunkCount }, () => null);
  const failedIndexes: number[] = [];
  let doneCount = 0;
  let next = 0;
  const lanes = Math.max(1, Math.min(options.concurrency ?? 3, chunkCount || 1));
  const lane = async () => {
    for (;;) {
      const i = next++;
      if (i >= chunkCount) return;
      let value: T | null = null;
      try { value = await worker(i); } catch { value = null; }
      if (value === null || value === undefined) {
        failedIndexes.push(i);
      } else {
        results[i] = value;
        doneCount++;
        try { options.onChunkDone?.(i, value); } catch { /* save fail par anuvaad na ruke */ }
      }
      try { options.onProgress?.(doneCount + failedIndexes.length, chunkCount); }
      catch { /* progress dikhana kaam na roke */ }
    }
  };
  await Promise.all(Array.from({ length: lanes }, lane));
  failedIndexes.sort((a, b) => a - b);
  return { results, doneCount, failedIndexes };
}
