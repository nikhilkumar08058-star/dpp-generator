// Teacher command ka din-niyam (Error list Batch C, point 15):
// chapter %, level %, MCQ baant, marks/time, paper date/page aur
// sawal-ginti — ye sab teacher ka AAJ ka command hai. Usi din
// session/refresh me bhara hua bacha rahe to theek, par wahi tab
// khula reh jaye aur din badal jaye to purani date/% agle din
// wapas nahi aayegi — naya din khaali box se shuru hoga.
// Teaching chapter, bank, history, session naam isse nahi chhuega.

/** Is device ke samay se aaj ka din, "2026-12-22" roop me. */
export function localDayKey(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Saved command aaj ka hai ya nahi. Din ka nishan na ho (purana
 *  record) to woh aaj ka nahi maana jayega — box khaali khulega,
 *  purana bhara hua chup-chaap nahi lagega. */
export function isTodayStamp(stamp: unknown, now: Date = new Date()): boolean {
  return typeof stamp === "string" && stamp === localDayKey(now);
}

/** Do din-nishan me se naya wala (sync merge ke liye).
 *  Nishan na ho to woh sabse purana maana jayega. */
export function newerDayStamp(a: unknown, b: unknown): string | null {
  const da = typeof a === "string" && /^\d{4}-\d{2}-\d{2}$/.test(a) ? a : null;
  const db = typeof b === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b) ? b : null;
  if (!da) return db;
  if (!db) return da;
  return da >= db ? da : db;
}
