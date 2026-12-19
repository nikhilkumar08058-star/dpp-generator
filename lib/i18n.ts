// Hindi first, English toggle (founder rule: simple spoken Hindi, hard words explained).
export type Lang = "hi" | "en";
export const STR = {
  title: { hi: "DPP Generator — कक्षा 10 गणित", en: "DPP Generator — Class 10 Maths" },
  subtitle: { hi: "Study Point, अकबरनगर · बिहार बोर्ड + NCERT", en: "Study Point, Akbarnagar · Bihar Board + NCERT" },
  teacher: { hi: "शिक्षक", en: "Teacher" }, student: { hi: "विद्यार्थी", en: "Student" },
  progress: { hi: "पढ़ाई की प्रगति", en: "Teaching Progress" },
  builder: { hi: "DPP बनाइए", en: "Build DPP" },
  bank: { hi: "सवाल बैंक", en: "Question Bank" },
  schedule: { hi: "आगे का कार्यक्रम", en: "Schedule" },
  practice: { hi: "ऑनलाइन अभ्यास", en: "Online Practice" },
  results: { hi: "परिणाम और कमज़ोर अध्याय", en: "Results & Weak Chapters" },
  print: { hi: "छापने वाला पेपर", en: "Print Paper" },
  answerKey: { hi: "उत्तर कुंजी (अलग)", en: "Answer Key (separate)" },
  demoNote: { hi: "अभी demo mode है — data इसी phone/browser में रहता है। Supabase जोड़ने पर data हमेशा के लिए सुरक्षित रहेगा और विद्यार्थी अपने phone से login कर सकेंगे।",
    en: "Demo mode — data stays in this browser. Connect Supabase for permanent storage and student logins." },
} as const;
export const tr = (lang: Lang, k: keyof typeof STR) => STR[k][lang];
