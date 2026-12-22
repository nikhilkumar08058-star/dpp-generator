// Gemini free-tier model kram — ek jagah, taaki Talk Me, photo/PDF
// sawal banana aur health jaanch teeno ek hi list use karein.
// Halke Flash-Lite pehle (free limit bache), phir bade free model.
// GEMINI_MODEL env set ho to woh sabse pehle try hoga; fail ho to
// baaki list chalegi, kaam rukega nahi.
export function geminiModels(): string[] {
  return [...new Set([
    process.env.GEMINI_MODEL?.trim(),
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.6-flash",
    "gemini-4-hydrogen",
    "gemini-helium",
    "gemini-3-flash-preview",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
  ].filter(Boolean) as string[])];
}
