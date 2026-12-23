// Website ka version nishan. Jab bhi naya roop live jaye, ye badal do —
// phone par khula purana page isse pehchan kar teacher ko batayega ki
// naya version aa gaya hai. Refresh teacher ke dabane par hi hoga,
// bina poochhe kabhi nahi (Batch 4, Problem 23) — aadha bhara kaam
// refresh se udna nahi chahiye.
export const APP_VERSION = "2026-12-23-talk-me-haan-pending";

// Neeche dikhne wala saaf version (Error list Batch C, point 18):
// pehle "Version 20 Dec" chipka reh gaya tha, naya roop aane par
// bhi purana dikhta tha. Ab ye upar wale nishan se khud banta hai —
// nishan badlo to neeche wala version bhi khud sahi ho jayega.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const APP_VERSION_LABEL = (() => {
  const m = APP_VERSION.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return APP_VERSION;
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? ""} ${m[1]}`;
})();
