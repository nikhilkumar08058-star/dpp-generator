// English default; WhatsApp Hindi (Roman Hindi) toggle. UI only — DPP questions stay Hindi-medium.
export type Lang = "en" | "wa";
export const STR = {
  // Asli heading page par chuni hui class ke naam se banti hai
  // (Class 9 chuno to upar Class 10 kabhi na dikhe — Batch 1).
  title: { en: "DPP Generator — Class 3–10 Maths", wa: "DPP Generator — Class 3–10 Maths" },
  subtitle: { en: "Study Point, Akbarnagar · Bihar Board + NCERT", wa: "Study Point, Akbarnagar · Bihar Board + NCERT" },
  teacher: { en: "Teacher", wa: "Teacher" }, student: { en: "Student", wa: "Student" },
  progress: { en: "Teaching Progress", wa: "Padhai ki Progress" },
  builder: { en: "Get DPP PDF", wa: "DPP PDF lo" },
  bank: { en: "Question Bank", wa: "Sawal Bank" },
  schedule: { en: "Schedule", wa: "Aage ka Plan" },
  practice: { en: "Online Practice", wa: "Online Practice" },
  results: { en: "Results & Weak Chapters", wa: "Result aur Kamzor Chapter" },
  print: { en: "DPP PDF", wa: "DPP PDF" },
  answerKey: { en: "Answer Key (separate)", wa: "Answer Key (alag)" },
  demoNote: { en: "Works fully without login — build, print and practise DPPs. Login only to save your record permanently.",
    wa: "Bina login bhi pura chalega — DPP banao, print karo, practice karo. Login sirf record hamesha bachane ke liye hai." },
} as const;
export const tr = (lang: Lang, k: keyof typeof STR) => STR[k][lang];
