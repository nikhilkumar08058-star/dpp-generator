// History khoj (Batch C, point 18): purana paper chapter ke naam,
// date, ya DPP/Test Paper se dhoondhna. Saal bhar ka record bada ho
// jata hai — teacher naam ya date likhe, wahi paper milein.
//
// Khoj in sab par chalti hai: paper ka title, chapter naam, class
// naam, DPP/Test number, banne ki date (2026-12-22, 22 Dec 2026,
// 22/12/2026 — teeno roop), paper par chhapi date, session naam.

import type { Dpp } from "./types";

export interface HistorySearch {
  query?: string;
  type?: "all" | "dpp" | "test";
  /** YYYY-MM-DD — sirf usi din bane / usi paper-date wale paper. */
  date?: string;
}

const norm = (s: unknown) =>
  String(s ?? "").toLowerCase().replace(/\s+/g, " ").trim();

/** Ek date ke saare likhne ke roop, taaki teacher jaise likhe mile. */
export function dateForms(iso: string | undefined): string[] {
  if (!iso) return [];
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return [norm(iso)];
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const pad = (n: number) => String(n).padStart(2, "0");
  const monthName = d.toLocaleDateString("en-IN", { month: "short" }).toLowerCase();
  const monthFull = d.toLocaleDateString("en-IN", { month: "long" }).toLowerCase();
  return [
    `${y}-${pad(m)}-${pad(day)}`,
    `${day} ${monthName} ${y}`,
    `${day} ${monthFull} ${y}`,
    `${day}/${m}/${y}`,
    `${pad(day)}/${pad(m)}/${y}`,
    `${day}-${m}-${y}`,
    `${monthName} ${y}`,
  ];
}

function haystack(d: Dpp, classNameOf?: (d: Dpp) => string): string {
  const isTest = d.config.paperType === "test";
  const parts = [
    d.title,
    d.config.chapterName ?? "",
    d.config.className ?? "",
    classNameOf ? classNameOf(d) : "",
    isTest ? "test paper" : "dpp",
    d.config.paperNumber
      ? `${isTest ? "test" : "dpp"} no. ${d.config.paperNumber} ${isTest ? "test" : "dpp"} ${d.config.paperNumber}`
      : "",
    d.config.chapterNumber && d.config.chapterName
      ? `${d.config.chapterName} dpp ${d.config.chapterNumber}` : "",
    d.config.sessionName ?? "",
    d.config.language === "en" ? "english" : "hindi",
    ...dateForms(d.createdAt),
    ...dateForms(d.config.paperDate),
    d.scheduledFor ?? "",
  ];
  return norm(parts.join(" · "));
}

export function filterHistory(
  dpps: Dpp[],
  search: HistorySearch,
  classNameOf?: (d: Dpp) => string,
): Dpp[] {
  const type = search.type ?? "all";
  const words = norm(search.query).split(" ").filter(Boolean);
  const date = (search.date ?? "").trim();
  return dpps.filter((d) => {
    if (type !== "all" && (d.config.paperType ?? "dpp") !== type) return false;
    if (date) {
      const made = (d.createdAt ?? "").slice(0, 10);
      if (made !== date && d.config.paperDate !== date
          && d.scheduledFor !== date) return false;
    }
    if (!words.length) return true;
    const hay = haystack(d, classNameOf);
    return words.every((w) => hay.includes(w));
  });
}
