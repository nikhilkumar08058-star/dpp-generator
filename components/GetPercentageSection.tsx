"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { LEVEL_KEYS, allocate, matchChapterNameAsSubTopic, matchSubTopicAsChapter, matchTeachingSubTopic, matchTeachingTopic, subTopicHasQuestions, type LevelKey } from "@/lib/getPlan";
import { normName } from "@/lib/hybrid";
import { safeSetItem } from "@/lib/store";
import { isTodayStamp, localDayKey } from "@/lib/dayCommand";

// Get section (Manish order 20 Dec 2026): Teaching me jo topic Completed/
// Ongoing hai woh yahan khud update ho jaye, naam dobara na likhna pade.
// Flow: chapter ka % -> chapter ka level % -> neeche Teaching wale
// sub-topic khud, har sub-topic ka % aur uska level %. Sab teacher decide
// karega, Ren ki taraf se kuch bhara/fixed nahi. Khaali/0 = woh hissa nahi.

interface MySub { id: string; name: string; status: string }
interface MyTopic { id: string; name: string; status: "ongoing" | "completed" | "not_started"; subs: MySub[] }
// Khaali box = null (teacher ne abhi bhara nahi). Hisaab me 0, par dikhega khaali hi.
interface Entry { pct: number | null; basic: number | null; moderate: number | null; advance: number | null; olympiad: number | null }
interface TopicEntry extends Entry { subs?: Record<string, Entry>; mix?: boolean }
export interface PercentageSubSegment {
  subName: string; status: string; topicId: string; matchedName: string;
  // Sub-topic khud ek chapter ho (Basic geometry ke andar Symmetry)
  // to sawal usi chapter se banege — chapterId yahan rahega.
  chapterId?: string;
  pct: number; count: number;
  levels: { key: LevelKey; pct: number; count: number }[];
}
export interface TestMarksPlan {
  two: number; three: number; five: number; minutes: number; totalMarks: number;
}
export interface PercentageSegment {
  chapterName: string; status: string; chapterId: string;
  matchedName: string; pct: number; count: number;
  levels: { key: LevelKey; pct: number; count: number }[];
  subs?: PercentageSubSegment[];
  mix?: boolean; // Mix on: saare sub-topic khud mix, sub-topic % nahi
  // Chapter naam akela sub-topic ho ("Patterns") to sirf usi
  // sub-topic ke sawal (Batch A, point 1) — topicId yahan pakka.
  topicId?: string;
  subOnlyName?: string;
}

const TEACHING_KEY = "dpp-teaching-my-topics-v1";
const PLAN_KEY = "dpp-get-percentage-v7";
// Test marks/time khaali-box niyam: purani saved setting se nahi aayenge.
// Teacher ka usi session me bhara hua refresh par na ude, isliye sirf
// sessionStorage me — tab band karke nayi baithak = box khaali.
const SESSION_MARKS_KEY = "dpp-session-test-marks-v1";
// Batch B point 10: date/page ginti bhi khaali-box niyam par —
// purani saved date/page agli baithak me wapas nahi aayegi, box
// khaali khulega. Isi baithak me bhara hua refresh/tab par na
// ude, isliye sirf sessionStorage me.
const SESSION_PAPER_KEY = "dpp-session-paper-v1";
const OLD_PLAN_KEYS = ["dpp-get-percentage-v1", "dpp-get-percentage-v2", "dpp-get-percentage-v3", "dpp-get-percentage-v4", "dpp-get-percentage-v5", "dpp-get-percentage-v6"];
const EMPTY_ENTRY: Entry = { pct: null, basic: null, moderate: null, advance: null, olympiad: null };
const LEVEL_LABEL: Record<LevelKey, string> = {
  basic: "Basic", moderate: "Moderate", advance: "Advance", olympiad: "Olympiad",
};
const clampPct = (v: number) => Math.min(100, Math.max(0, Math.round(Number(v) || 0)));

export function GetPercentageSection(props: {
  lang: Lang; cls: number; onClassChange: (cls: number) => void;
  // Sync par sirf Teaching chapter + saved plan dobara padho —
  // remount se bhara hisaab/marks gayab hota tha (Batch A, point 5).
  syncEpoch?: number;
  // Saari class: 3-10 + teacher ki banayi class (naam teacher ka likha).
  classOptions?: { id: number; name: string }[];
  className?: string;
  baseClass?: number; // custom class ka pakka level
  count: number; onCountChange: (n: number) => void;
  paperType: "dpp" | "test"; onPaperType: (p: "dpp" | "test") => void;
  qLang: "hi" | "en"; onQLang: (l: "hi" | "en") => void;
  busy: boolean; onGoTeaching: () => void;
  // Hybrid: photo se bane sawal bank me hon to syllabus naam match na
  // hone par bhi woh chapter/sub-topic chalega (teacher ke naam se).
  photoChapters?: string[]; photoSubs?: string[];
  onGenerate: (segments: PercentageSegment[], total: number, mcq: number, subjective: number, testPlan?: TestMarksPlan, paperDate?: string, paperPages?: number) => void;
}) {
  const { lang, cls } = props;
  const clsLabel = props.className?.trim() || `Class ${cls}`;
  const classOptions = props.classOptions?.length ? props.classOptions
    : [3, 4, 5, 6, 7, 8, 9, 10].map((c) => ({ id: c, name: `Class ${c}` }));
  const L = (en: string, wa: string) => (lang === "en" ? en : wa);
  // Sahi naam har jagah (Batch C, point 22): Test Paper chuna ho to
  // galti me bhi Test Paper hi bole, DPP nahi.
  const paperName = props.paperType === "test" ? "Test Paper" : "DPP";
  const hasPhotoChapter = (name: string) =>
    (props.photoChapters ?? []).includes(normName(name));
  const hasPhotoSub = (chapter: string, sub: string) =>
    (props.photoSubs ?? []).includes(`${normName(chapter)}|${normName(sub)}`);
  const [topics, setTopics] = useState<MyTopic[]>([]);
  const [plan, setPlan] = useState<Record<string, Record<string, TopicEntry>>>({});
  // MCQ / Subjective baant: khaali box = null, teacher khud bharega ya
  // teen button me se ek dabayega. Ren ki taraf se kuch bhara nahi.
  const [split, setSplit] = useState<{ mcq: number | null; subjective: number | null }>(
    { mcq: null, subjective: null });
  // Test Paper marks: khaali box, teacher bharega. MCQ 1 number fixed.
  const [marks, setMarks] = useState<{ two: number | null; three: number | null; five: number | null }>(
    { two: null, three: null, five: null });
  const [minutes, setMinutes] = useState<number | null>(null);
  // Date teacher khud set karega — khaali aayega, aaj ki date apne se nahi.
  const [paperDate, setPaperDate] = useState("");
  // Page ginti teacher set karega — khaali aayega, Ren tay nahi karega.
  const [paperPages, setPaperPages] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  // Aaj ka din (Batch C, point 15): bhara hua command sirf aaj ka
  // hai. Tab khula rahe aur din badal jaye to neeche wala watcher
  // saare command box khaali kar dega — purani date/% nahi bachegi.
  const dayRef = useRef(localDayKey());
  // Band-khula chapter (Manish 21 Dec): chapter simta rahe, click par
  // level + sub-topic percentage box khulein.
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const toggleOpen = (id: string) => setOpenIds((o) => {
    const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n;
  });
  const [error, setError] = useState("");
  const [countNote, setCountNote] = useState("");
  const [saveError, setSaveError] = useState("");

  // Teaching ke topic padho — tab khulne aur class badalne par khud update.
  useEffect(() => {
    const read = () => {
      try {
        const raw = localStorage.getItem(TEACHING_KEY);
        const byClass = raw ? JSON.parse(raw) : {};
        setTopics(Array.isArray(byClass[String(cls)]) ? byClass[String(cls)] : []);
      } catch { setTopics([]); }
    };
    read();
    window.addEventListener("focus", read);
    return () => window.removeEventListener("focus", read);
  }, [cls, props.syncEpoch]);
  // Sync ke baad saved percentage plan dobara padho, par is
  // session ke marks/time/date/page aur MCQ baant waisa hi rahe.
  useEffect(() => {
    if (!props.syncEpoch) return;
    try {
      const raw = localStorage.getItem(PLAN_KEY);
      if (raw) { const x = JSON.parse(raw);
        // Dusre device se aaya % bhi sirf aaj ka ho tabhi lagega —
        // kal ka command sync se wapas nahi aayega (point 15).
        if (x && typeof x === "object" && x.byClass && isTodayStamp(x.day))
          setPlan(x.byClass); }
    } catch { /* purana bhara hisaab chalega */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.syncEpoch]);
  useEffect(() => {
    try {
      // Manish order: Ren ka bhara kuch na dikhe — purana saved plan saaf.
      OLD_PLAN_KEYS.forEach((k) => localStorage.removeItem(k));
      const raw = localStorage.getItem(PLAN_KEY);
      if (raw) { const x = JSON.parse(raw);
        // Chapter/level % aur MCQ baant sirf aaj ke hon tabhi
        // lagenge (point 15). Kal ka bhara hua — ya bina din-nishan
        // wala purana record — khaali box dega, teacher aaj ka
        // command khud bharega. Usi din refresh par bhara bachega.
        if (x && typeof x === "object" && isTodayStamp(x.day)) {
          setPlan(x.byClass ?? {});
          if (x.split) setSplit({ mcq: x.split.mcq ?? null, subjective: x.split.subjective ?? null });
          // x.marks/x.minutes/x.paperDate/x.paperPages purani saved
          // setting se NAHI lagenge — box khaali khulenge (Batch B
          // point 10; neeche sirf isi session ka bhara hua aayega).
          } }
    } catch { /* khaali shuru */ }
    try {
      const rawSession = sessionStorage.getItem(SESSION_MARKS_KEY);
      if (rawSession) { const x = JSON.parse(rawSession);
        if (!isTodayStamp(x?.day)) throw new Error("purana din");
        const num = (v: unknown) => typeof v === "number" && Number.isFinite(v) ? v : null;
        if (x?.marks) setMarks({ two: num(x.marks.two), three: num(x.marks.three), five: num(x.marks.five) });
        setMinutes(num(x?.minutes)); }
    } catch { /* session record na mile to marks/time khaali hi khulenge */ }
    try {
      const rawPaper = sessionStorage.getItem(SESSION_PAPER_KEY);
      if (rawPaper) { const x = JSON.parse(rawPaper);
        // Wahi tab kal se khula ho to purani date/page nahi lagegi.
        if (!isTodayStamp(x?.day)) throw new Error("purana din");
        if (typeof x?.paperDate === "string") setPaperDate(x.paperDate);
        if (Number.isInteger(x?.paperPages) && x.paperPages >= 1 && x.paperPages <= 20)
          setPaperPages(x.paperPages); }
    } catch { /* session record na mile to date/page khaali hi khulenge */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      sessionStorage.setItem(SESSION_MARKS_KEY, JSON.stringify({ day: dayRef.current, marks, minutes }));
      sessionStorage.setItem(SESSION_PAPER_KEY,
        JSON.stringify({ day: dayRef.current, paperDate, paperPages }));
    } catch { /* session save na ho to bhi paper chalega */ }
    // marks/minutes/date/page local saved plan me NAHI jayenge, warna
    // agli baithak me purane bhare hue khud lag jayenge (khaali-box
    // niyam, Batch B point 10). Purana record bhi isi save se saaf.
    const ok = safeSetItem(localStorage, PLAN_KEY,
      JSON.stringify({ day: dayRef.current, byClass: plan, split }));
    setSaveError(ok ? "" : L(
      "Your filled percentage could not be saved on this device (storage may be full). It will work now, but may not stay after refresh. Download data backup from the top and free some space.",
      "Bhara hua percentage is device par save nahi ho paya (jagah bhari ho sakti hai). Abhi chalega, par refresh ke baad nahi bachega. Upar se Data download karke backup rakho aur kuch jagah khaali karo."));
  }, [plan, split, marks, minutes, paperDate, paperPages, loaded]);

  // Din badalte hi command khaali (point 15): wahi tab raat bhar
  // khula rahe to subah purani date/chapter % saamne nahi hogi.
  // Har 20 second, tab par wapas aane par aur screen dikhne par
  // din jaancho. Teaching chapter/bank/history bilkul nahi chhuega.
  useEffect(() => {
    if (!loaded) return;
    const checkDay = () => {
      const today = localDayKey();
      if (today === dayRef.current) return;
      dayRef.current = today;
      setPlan({}); setSplit({ mcq: null, subjective: null });
      setMarks({ two: null, three: null, five: null });
      setMinutes(null); setPaperDate(""); setPaperPages(null);
      setOpenIds(new Set()); setError(""); setCountNote("");
      props.onCountChange(0);
    };
    const timer = setInterval(checkDay, 20000);
    window.addEventListener("focus", checkDay);
    document.addEventListener("visibilitychange", checkDay);
    return () => { clearInterval(timer);
      window.removeEventListener("focus", checkDay);
      document.removeEventListener("visibilitychange", checkDay); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  const cleanEntry = (raw?: Entry): Entry => !raw ? { ...EMPTY_ENTRY }
    : { pct: raw.pct ?? null, basic: raw.basic ?? null, moderate: raw.moderate ?? null,
        advance: raw.advance ?? null, olympiad: raw.olympiad ?? null };
  const entryOf = (id: string): TopicEntry => {
    const raw = plan[String(cls)]?.[id];
    // Kuch bhi pehle se bhara nahi — sab box khaali, teacher khud bharega.
    return { ...cleanEntry(raw), subs: raw?.subs ?? {}, mix: !!raw?.mix };
  };
  const setEntry = (id: string, patch: Partial<TopicEntry>) => {
    setError("");
    setPlan((p) => ({ ...p, [String(cls)]: {
      ...(p[String(cls)] ?? {}), [id]: { ...entryOf(id), ...patch } } }));
  };
  const setSubEntry = (topicId: string, subId: string, patch: Partial<Entry>) => {
    setError("");
    setPlan((p) => {
      const cur = p[String(cls)]?.[topicId];
      const subs = { ...(cur?.subs ?? {}),
        [subId]: { ...cleanEntry(cur?.subs?.[subId]), ...patch } };
      return { ...p, [String(cls)]: { ...(p[String(cls)] ?? {}),
        [topicId]: { ...cleanEntry(cur), mix: !!cur?.mix, subs } } };
    });
  };

  // Page khulte hi jis chapter ka % pehle se bhara hai woh khula
  // dikhe — level % chhupa na rahe (Batch 1). Ek hi baar, taaki
  // teacher khud band kare to woh band hi rahe.
  const [openedOnce, setOpenedOnce] = useState(false);
  useEffect(() => {
    if (!loaded || openedOnce || !topics.length) return;
    const filled = topics.filter((t) => (plan[String(cls)]?.[t.id]?.pct ?? 0) > 0);
    if (filled.length)
      setOpenIds((o) => new Set([...o, ...filled.map((t) => t.id)]));
    setOpenedOnce(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, topics, cls]);

  const rows = useMemo(() => topics.map((t) => {
    const entry = entryOf(t.id);
    const match = matchTeachingTopic(cls, t.name, props.className, props.baseClass);
    // "Patterns" akela likha ho to sirf Patterns, Symmetry nahi.
    const nameSub = match
      ? matchChapterNameAsSubTopic(cls, t.name, props.className, props.baseClass)
      : null;
    const subs = (t.subs ?? []).map((s) => {
      const se = cleanEntry(entry.subs?.[s.id]);
      const levelPct = Object.fromEntries(LEVEL_KEYS.map((k) => [k, se[k] ?? 0])) as Record<LevelKey, number>;
      return { sub: s, entry: se, pct: se.pct ?? 0, levelPct,
        levelTotal: LEVEL_KEYS.reduce((a, k) => a + levelPct[k], 0),
        match: match ? matchTeachingSubTopic(match.chapter, s.name) : null,
        chapterMatch: match && !matchTeachingSubTopic(match.chapter, s.name)
          ? matchSubTopicAsChapter(cls, match.chapter, s.name, props.className, props.baseClass)
          : null };
    });
    return { topic: t, entry, pct: entry.pct ?? 0, nameSub,
      levelPct: Object.fromEntries(LEVEL_KEYS.map((k) => [k, entry[k] ?? 0])) as Record<LevelKey, number>,
      match, subs,
      subTotal: subs.reduce((a, s) => a + s.pct, 0),
      mix: !!entry.mix,
      // Mix on ho to sub-topic % hisaab bilkul nahi chalega — sirf
      // chapter % + level %, sawal saare sub-topic se khud mix.
      // Mix off: sub-topic me kuch bhara to sub-topic wala hisaab.
      subMode: !entry.mix && subs.some((s) => s.pct > 0 || s.levelTotal > 0) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [topics, plan, cls, props.className, props.baseClass]);
  const totalPct = rows.reduce((a, r) => a + r.pct, 0);
  // Khaali ginti par 30 chipakna band (Manish 20 Dec 20:54): box khaali
  // ho to safeCount 0, Generate par saaf message aayega, 30 ka DPP
  // chup-chaap nahi banega. Teacher 50 chune to 50 hi chalega.
  // DPP 50 tak, Test Paper 100 tak (Batch A, point 2): DPP me
  // 100 wala button hi nahi dikhega, warna DPP 100 banta hi nahi
  // aur teacher atak jata tha.
  const maxCount = props.paperType === "test" ? 100 : 50;
  const safeCount = props.count > 0
    ? Math.min(maxCount, Math.max(5, Math.round(props.count))) : 0;
  // Chhota slice 0 par atak kar DPP na roke (Manish 21 Dec, Basic 10%):
  // bhara hua har chapter/sub-topic/level kam se kam 1 sawal payega.
  // Chapter/sub-topic ko uske andar ke bhare level jitne sawal pakke,
  // taaki andar ka chhota level slice bhi 0 na pade. Hisaab bade hisse
  // se adjust hoga, total exact rahega.
  const levelMinCount = (levelPct: Record<LevelKey, number>) =>
    LEVEL_KEYS.filter((k) => levelPct[k] > 0).length;
  const subMin = (r: typeof rows[number], s: typeof rows[number]["subs"][number]) =>
    s.pct > 0 ? Math.max(1, levelMinCount(s.levelTotal > 0 ? s.levelPct : r.levelPct)) : 0;
  const rowMin = (r: typeof rows[number]) => r.pct <= 0 ? 0
    : r.subMode ? Math.max(1, r.subs.reduce((a, s) => a + subMin(r, s), 0))
    : Math.max(1, levelMinCount(r.levelPct));
  const topicCounts = totalPct === 100
    ? allocate(safeCount, rows.map((r) => r.pct), rows.map(rowMin)) : rows.map(() => 0);

  const generate = () => {
    // Bhare hue chapter khol do — level % ki galti ho to box saamne
    // dikhein, band chapter ke andar chhupe na rahein (Batch 1).
    setOpenIds((o) => {
      const n = new Set(o);
      rows.forEach((r) => { if (r.pct > 0) n.add(r.topic.id); });
      return n;
    });
    if (safeCount < 5 || safeCount > maxCount)
      return setError(L(`Choose total questions first — 5 to ${maxCount} for ${paperName}, or tap a number above. No ${paperName} was made.`,
        `Pehle kul sawal chuno — ${paperName} ke liye 5 se ${maxCount} ke beech, ya upar wala koi number dabao. ${paperName} nahi bana.`));
    if (paperPages !== null && (!Number.isInteger(paperPages) || paperPages < 1 || paperPages > 20))
      return setError(L("Paper pages must be a whole number from 1 to 20 — or leave the box empty. No paper was made.",
        "Paper ke page 1 se 20 ke beech poora number rakho — ya box khaali chhod do. Paper nahi bana."));
    const chosen = rows.filter((r) => r.pct > 0);
    if (!chosen.length)
      return setError(L(`Fill percentage in front of at least one chapter — how much of today's ${paperName} should come from which chapter is your command.`,
        `Kam se kam ek chapter ke saamne percentage bharo — aaj ke ${paperName} me kis chapter se kitna aayega, ye tumhara command hai.`));
    if (totalPct !== 100)
      return setError(L(`Chapter percentage total is ${totalPct}%, it must be 100%. Fix it, then Generate. No ${paperName} was made.`,
        `Chapter ka kul percentage ${totalPct}% hai, 100% hona chahiye. Theek karke phir Generate dabao. ${paperName} nahi bana.`));
    if (split.mcq === null || split.subjective === null)
      return setError(L(`Fill both boxes — how many MCQ and how many Subjective. If one type is not wanted, write 0 in its box. Or press All MCQ / All Subjective / Half-Half. No ${paperName} was made.`,
        `Dono box bharo — MCQ kitne aur Subjective kitne. Ek prakar nahi chahiye to uske box me 0 likho. Ya Pura MCQ / Pura Subjective / Aadha-Aadha button dabao. ${paperName} nahi bana.`));
    if (split.mcq + split.subjective !== safeCount) {
      const diff = safeCount - split.mcq - split.subjective;
      return setError(L(`MCQ ${split.mcq} + Subjective ${split.subjective} = ${split.mcq + split.subjective}, but total questions are ${safeCount} — ${Math.abs(diff)} ${diff > 0 ? "less, fill that many more" : "more, reduce that many"}. No ${paperName} was made.`,
        `MCQ ${split.mcq} + Subjective ${split.subjective} = ${split.mcq + split.subjective}, par kul sawal ${safeCount} hain — ${Math.abs(diff)} ${diff > 0 ? "kam hai, utna aur bharo" : "zyada hai, utna kam karo"}. ${paperName} nahi bana.`));
    }
    // Test Paper marks hisaab (DPP me marks bilkul nahi).
    let testPlan: TestMarksPlan | undefined;
    if (props.paperType === "test") {
      const two = marks.two ?? 0, three = marks.three ?? 0, five = marks.five ?? 0;
      if (two + three + five !== split.subjective) {
        const diff = split.subjective - two - three - five;
        return setError(L(`Subjective marks count: 2-mark ${two} + 3-mark ${three} + 5-mark ${five} = ${two + three + five} questions, but subjective total is ${split.subjective} — ${Math.abs(diff)} ${diff > 0 ? "less, fill that many more" : "more, reduce that many"}. No Test Paper was made.`,
          `Subjective marks hisaab: 2 marks ke ${two} + 3 marks ke ${three} + 5 marks ke ${five} = ${two + three + five} sawal, par subjective kul ${split.subjective} hain — ${Math.abs(diff)} ${diff > 0 ? "kam hai, utna aur bharo" : "zyada hai, utna kam karo"}. Test Paper nahi bana.`));
      }
      if (!minutes || minutes <= 0)
        return setError(L("Fill Time (minutes) for the Test Paper — how much time to give is your command. No Test Paper was made.",
          "Test Paper ka Time (minute) bharo — kitna time dena hai, ye tumhara command hai. Test Paper nahi bana."));
      testPlan = { two, three, five, minutes,
        totalMarks: split.mcq * 1 + two * 2 + three * 3 + five * 5 };
    }
    for (const r of chosen) {
      // Galat/khaali chapter par dusre chapter ke sawal BAND (Batch 1):
      // Class 3-10 me chapter syllabus se na mile aur uske photo sawal
      // bank me bhi na hon, to DPP bane hi nahi — saaf galti dikhe.
      // Teacher ki banayi class (MJ 05/MJ 07/custom) me chapter uska
      // apna hai, wahan bank/AI usi naam se sawal banayega.
      if (cls < 101 && !r.match && !hasPhotoChapter(r.topic.name))
        return setError(L(
          `Chapter "${r.topic.name}" was not found in ${clsLabel}. ${paperName} was not made, and no other chapter's questions were given. Check the name in Teaching — write it like the book (e.g. Real Numbers, Polynomials) — or first send that chapter's photo/PDF in Teaching, then Generate.`,
          `Chapter "${r.topic.name}" ${clsLabel} me nahi mila. ${paperName} nahi bana, aur dusre chapter ke sawal bhi nahi diye gaye. Teaching me naam dekho — kitab jaisa likho (jaise Real Numbers, Polynomials) — ya pehle Teaching me us chapter ki photo/PDF bhejo, phir Generate dabao.`));
      // Bank me sawal na hon to DPP roko mat (Manish 21 Dec): AI khud
      // PDF/bank pattern reference dekh kar sawal bana lega. Dusre
      // chapter ke sawal tab bhi nahi aayenge — topic-bandish pakki hai.
      const chapterLevelTotal = LEVEL_KEYS.reduce((a, k) => a + r.levelPct[k], 0);
      if (r.subMode) {
        // Sub-topic hisaab: bhare hue sub-topic ka kul 100% ho.
        if (r.subTotal !== 100)
          return setError(L(`In "${r.topic.name}", sub-topic percentage total is ${r.subTotal}%, it must be 100% — or leave every sub-topic box empty to take the whole chapter. No ${paperName} was made.`,
            `"${r.topic.name}" me sub-topic ka kul percentage ${r.subTotal}% hai, 100% hona chahiye — ya saare sub-topic box khaali chhod do, tab poora chapter chalega. ${paperName} nahi bana.`));
        let chapterLevelUsed = false;
        for (const s of r.subs) {
          if (s.pct <= 0) {
            if (s.levelTotal > 0)
              return setError(L(`"${s.sub.name}" percentage is empty but its level is filled. Fill its percentage, or clear its level boxes. No ${paperName} was made.`,
                `"${s.sub.name}" ka percentage khaali hai par level bhara hai. Ya percentage bharo, ya level box khaali karo. ${paperName} nahi bana.`));
            continue;
          }
          // Sub-topic ka seedha template na mile par chapter pakka mile to
          // DPP roko mat — pehle usi sub-topic ke photo sawal, baaki usi
          // chapter ke sawal se hissa pura hoga (generatePercentage).
          // Sub-topic ke sawal bank me na hon to bhi DPP chalega —
          // AI usi sub-topic ke naye sawal bana lega (Manish 21 Dec).
          if (s.levelTotal > 0 && s.levelTotal !== 100)
            return setError(L(`"${s.sub.name}" level total is ${s.levelTotal}%, it must be 100% (Basic + Moderate + Advance + Olympiad) — or leave its level boxes empty, then the chapter level will apply. No ${paperName} was made.`,
              `"${s.sub.name}" ke level ka kul ${s.levelTotal}% hai, 100% hona chahiye (Basic + Moderate + Advance + Olympiad) — ya uske level box khaali chhod do, tab chapter wala level chalega. ${paperName} nahi bana.`));
          if (s.levelTotal === 0) chapterLevelUsed = true;
        }
        // Chapter level ka check tabhi, jab woh asal me use ho raha ho.
        if (chapterLevelUsed && chapterLevelTotal !== 100)
          return setError(L(`Some sub-topic of "${r.topic.name}" has empty level boxes, so the chapter level will apply there — but chapter level total is ${chapterLevelTotal}%, it must be 100%. No ${paperName} was made.`,
            `"${r.topic.name}" ke kuch sub-topic ke level box khaali hain, wahan chapter wala level chalega — par chapter level ka kul ${chapterLevelTotal}% hai, 100% hona chahiye. ${paperName} nahi bana.`));
      } else if (chapterLevelTotal !== 100) {
        return setError(L(`"${r.topic.name}" level total is ${chapterLevelTotal}%, it must be 100% (Basic + Moderate + Advance + Olympiad). No ${paperName} was made.`,
          `"${r.topic.name}" ke level ka kul ${chapterLevelTotal}% hai, 100% hona chahiye (Basic + Moderate + Advance + Olympiad). ${paperName} nahi bana.`));
      }
    }
    const segments: PercentageSegment[] = [];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (r.pct <= 0) continue; // chhoda hua chapter — sawal nahi, check nahi
      const count = topicCounts[i];
      if (count <= 0)
        return setError(L(`In ${safeCount} questions, "${r.topic.name}" (${r.pct}%) gets no question. Increase questions or its percentage.`,
          `${safeCount} sawal me "${r.topic.name}" (${r.pct}%) ko ek bhi sawal nahi mil raha. Sawal badhao ya iska percentage badhao.`));
      const seg: PercentageSegment = {
        chapterName: r.topic.name, status: r.topic.status,
        chapterId: r.match?.chapter.id ?? `photo-chapter:${normName(r.topic.name)}`,
        matchedName: r.match?.matchedName ?? r.topic.name, pct: r.pct, count,
        levels: LEVEL_KEYS.map((k) => ({ key: k, pct: r.levelPct[k], count: 0 })),
        mix: r.mix || undefined,
        // Sub-topic baant na ho aur chapter naam akela sub-topic
        // ho to bandish pakki — dusra sub-topic kabhi nahi ghusega.
        ...(!r.subMode && r.nameSub
          ? { topicId: r.nameSub.topicId, subOnlyName: r.nameSub.matchedName }
          : {}),
      };
      if (r.subMode) {
        const subCounts = allocate(count, r.subs.map((s) => s.pct), r.subs.map((s) => subMin(r, s)));
        seg.subs = [];
        for (let j = 0; j < r.subs.length; j++) {
          const s = r.subs[j];
          if (s.pct <= 0) continue;
          if (subCounts[j] <= 0)
            return setError(L(`"${s.sub.name}" (${s.pct}% of "${r.topic.name}") gets no question. Increase questions or its percentage.`,
              `"${s.sub.name}" ("${r.topic.name}" ka ${s.pct}%) ko ek bhi sawal nahi mil raha. Sawal badhao ya iska percentage badhao.`));
          const usePct = s.levelTotal > 0 ? s.levelPct : r.levelPct;
          const levelCounts = allocate(subCounts[j], LEVEL_KEYS.map((k) => usePct[k]), true);
          seg.subs.push({
            subName: s.sub.name, status: s.sub.status,
            // Sub-topic ke apne sawal na milein to poore chapter/dusre
            // sub-topic ke sawal BAND (Batch 1): hissa sirf usi
            // sub-topic ke bank sawal + AI ke naye sawal se bharega,
            // na bane to saaf galti, DPP nahi.
            topicId: s.match?.hasQuestions ? s.match.topicId
              : s.chapterMatch ? s.chapterMatch.topicId
              : `photo-sub:${normName(s.sub.name)}`,
            ...(s.chapterMatch && !s.match?.hasQuestions
              ? { chapterId: s.chapterMatch.chapter.id } : {}),
            matchedName: s.match?.matchedName
              ?? s.chapterMatch?.matchedName ?? s.sub.name,
            pct: s.pct, count: subCounts[j],
            levels: LEVEL_KEYS.map((k, m) => ({ key: k, pct: usePct[k], count: levelCounts[m] })),
          });
        }
      } else {
        const levelCounts = allocate(count, LEVEL_KEYS.map((k) => r.levelPct[k]), true);
        seg.levels = LEVEL_KEYS.map((k, j) => ({ key: k, pct: r.levelPct[k], count: levelCounts[j] }));
      }
      segments.push(seg);
    }
    const zeroLevel = (name: string, levels: { key: LevelKey; pct: number; count: number }[]) =>
      levels.find((lv) => lv.pct > 0 && lv.count <= 0);
    for (const s of segments) {
      const parts = s.subs?.length
        ? s.subs.map((x) => ({ name: `${s.chapterName} — ${x.subName}`, levels: x.levels }))
        : [{ name: s.chapterName, levels: s.levels }];
      for (const part of parts) {
        const lv = zeroLevel(part.name, part.levels);
        if (lv)
          return setError(L(`In "${part.name}", ${LEVEL_LABEL[lv.key]} ${lv.pct}% gets no question. Increase questions or the level percentage.`,
            `"${part.name}" me ${LEVEL_LABEL[lv.key]} ${lv.pct}% ko ek bhi sawal nahi mil raha. Sawal badhao ya level percentage badhao.`));
      }
    }
    setError("");
    props.onGenerate(segments, safeCount, split.mcq, split.subjective, testPlan, paperDate || undefined, paperPages || undefined);
  };

  const applySplit = (mcq: number, subjective: number) => {
    if (!safeCount)
      return setError(L("Choose total questions first — then Pura MCQ / Pura Subjective / Aadha-Aadha will fill the boxes.",
        "Pehle kul sawal chuno — phir Pura MCQ / Pura Subjective / Aadha-Aadha se box bhar jayenge."));
    setError("");
    setSplit({ mcq, subjective });
  };

  // Test chunte hi marks section saamne aaye (Batch 4, Problem 22):
  // teacher ko marks/time dhoondhna na pade.
  const choosePaperType = (t: "dpp" | "test") => {
    setError("");
    props.onPaperType(t);
    if (t === "dpp" && props.count > 50) {
      props.onCountChange(50);
      setCountNote(L(
        "DPP is up to 50 questions, so the count is set to 50. For 100 questions choose Test Paper.",
        "DPP 50 sawal tak hota hai, isliye ginti 50 kar di gayi hai. 100 sawal chahiye to Test Paper chuno."));
    } else setCountNote("");
    if (t === "test") {
      setTimeout(() => document.getElementById("test-marks-section")
        ?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
    }
  };

  const pctInput = (value: number | null, onChange: (n: number | null) => void, label: string) => (
    <input type="number" min={0} max={100} value={value ?? ""} aria-label={label}
      className="input w-20 text-center text-lg font-black"
      // Page scroll karte samay mouse number box par ho to value
      // chup-chaap badal jati thi (60 bhara, 59 ho gaya — Batch 1).
      onWheel={(e) => e.currentTarget.blur()}
      onFocus={(e) => e.target.select()}
      onChange={(e) => onChange(e.target.value === "" ? null : clampPct(Number(e.target.value)))} />
  );

  return (
    <div className="space-y-4">
      {saveError && (
        <p role="alert" className="rounded-2xl border-2 border-red-500 bg-red-50 p-3 font-bold text-red-800">
          ⚠ {saveError}</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="font-semibold">{L("1. Class", "1. Class")}
          <select className="input mt-1" value={cls} aria-label={L("Class", "Class")}
            onChange={(e) => props.onClassChange(Number(e.target.value))}>
            {classOptions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select></label>
        <label className="font-semibold">{L("2. Subject", "2. Subject")}
          <select className="input mt-1" value="maths" onChange={() => {}}>
            <option value="maths">{cls >= 101 ? "Maths" : cls >= 6 ? "Maths (RD Sharma)" : "Maths (NCERT)"}</option>
          </select></label>
      </div>

      {/* Step 2: paper ka prakar bade button me, upar hi (Batch 4,
          Problem 21/22) — Test Paper dhoondhna na pade. Test chunte
          hi marks section theek neeche saamne aata hai. */}
      <div className="rounded-2xl border-2 p-3" style={{ borderColor: "#FFD93D", background: "#FFFBEA" }}>
        <p className="text-lg font-black text-brand">
          {L("2. What do you want to make?", "2. Kya banana hai?")}</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" aria-pressed={props.paperType === "dpp"}
            className={props.paperType === "dpp"
              ? "btn-primary min-h-[56px] px-3 text-lg font-black"
              : "btn-ghost min-h-[56px] px-3 text-lg font-black"}
            onClick={() => choosePaperType("dpp")}>
            {props.paperType === "dpp" ? "✓ " : ""}DPP
            <span className="block text-sm font-bold">{L("daily practice", "roz ki practice")}</span>
          </button>
          <button type="button" aria-pressed={props.paperType === "test"}
            className={props.paperType === "test"
              ? "btn-primary min-h-[56px] px-3 text-lg font-black"
              : "btn-ghost min-h-[56px] px-3 text-lg font-black"}
            onClick={() => choosePaperType("test")}>
            {props.paperType === "test" ? "✓ " : ""}Test Paper
            <span className="block text-sm font-bold">{L("marks + time", "marks + time")}</span>
          </button>
        </div>
        <label className="mt-3 block font-semibold">{L("Question language", "Sawal ki bhasha")}
          <select className="input mt-1" value={props.qLang}
            onChange={(e) => props.onQLang(e.target.value as "hi" | "en")}>
            <option value="hi">Hindi (हिंदी माध्यम)</option>
            <option value="en">English</option>
          </select></label>
      </div>

      {props.paperType === "test" && (() => {
        const two = marks.two ?? 0, three = marks.three ?? 0, five = marks.five ?? 0;
        const subjSet = split.subjective ?? 0;
        const marksTotalQ = two + three + five;
        const kulMarks = (split.mcq ?? 0) * 1 + two * 2 + three * 3 + five * 5;
        const hisaabOk = split.subjective !== null && marksTotalQ === subjSet;
        const marksBox = (label: string, value: number | null, key: "two" | "three" | "five") => (
          <label className="rounded-xl bg-white p-2 text-center font-black shadow-sm">
            {label}
            <input type="number" onWheel={(e) => e.currentTarget.blur()} min={0} max={100} value={value ?? ""} aria-label={label}
              className="input mt-1 w-full text-center text-xl font-black"
              onFocus={(e) => e.target.select()}
              onChange={(e) => { setError(""); setMarks((x) => ({ ...x,
                [key]: e.target.value === "" ? null : Math.min(100, Math.max(0, Math.round(Number(e.target.value)) || 0)) })); }} />
          </label>
        );
        return (
        <div id="test-marks-section" className="scroll-mt-4 rounded-2xl border-2 p-3" style={{ borderColor: "#FFD93D", background: "#FFFBEA" }}>
          <p className="text-lg font-black text-brand">{L(
            "Test Paper marks — how many subjective questions of how many marks?",
            "Test Paper marks — subjective me kitne marks ke kitne question?")}</p>
          <p className="text-sm text-slate-600">{L(
            "MCQ is always 1 mark (fixed). The three subjective boxes are empty — fill them yourself. Their total must equal the subjective questions in step 4 below. Total marks add up by themselves.",
            "MCQ hamesha 1 number ka hai (fixed). Subjective ke teen box khaali hain, tum bharo. Teeno ka kul upar wale subjective sawalo ke barabar hona chahiye. Kul marks apne aap jud jayega.")}</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {marksBox(L("How many 2-mark questions", "2 marks ke kitne question"), marks.two, "two")}
            {marksBox(L("How many 3-mark questions", "3 marks ke kitne question"), marks.three, "three")}
            {marksBox(L("How many 5-mark questions", "5 marks ke kitne question"), marks.five, "five")}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="font-semibold">{L("Time (minutes)", "Time (minute)")}
              <input type="number" onWheel={(e) => e.currentTarget.blur()} min={1} max={600} value={minutes ?? ""} aria-label={L("Time (minutes)", "Time (minute)")}
                className="input mt-1 text-lg font-black"
                onFocus={(e) => e.target.select()}
                onChange={(e) => { setError("");
                  setMinutes(e.target.value === "" ? null : Math.min(600, Math.max(0, Math.round(Number(e.target.value)) || 0))); }} />
            </label>
            <div className="rounded-xl bg-white p-3 shadow-sm">
              <p className="text-lg font-black text-brand">{L("Total marks", "Kul marks")}: {kulMarks}</p>
              <p className="text-sm font-semibold text-slate-600">
                MCQ {split.mcq ?? 0}×1 + 2 marks×{two} + 3 marks×{three} + 5 marks×{five} = {kulMarks}</p>
              {/* Bhara hua time jaisa hai waisa dikhe aur paper par
                  wahi chhape — 60 bhara to 60, 59 kabhi nahi. */}
              <p className="text-sm font-bold text-slate-700">
                {minutes
                  ? L(`Paper heading: Test Paper · Time: ${minutes} minutes — this is what will print on the paper.`,
                      `Paper heading: Test Paper · Time: ${minutes} minute — yahi paper par chhapega.`)
                  : L("Paper heading: Test Paper · Time is empty right now.",
                      "Paper heading: Test Paper · Time abhi khaali hai.")}</p>
            </div>
          </div>
          <p className={`mt-2 font-black ${hisaabOk ? "text-green-700" : "text-red-700"}`}>
            {L("Subjective count", "Subjective hisaab")}: {lang === "en"
              ? <>2-mark {two} + 3-mark {three} + 5-mark {five}</>
              : <>2 marks ke {two} + 3 marks ke {three} + 5 marks ke {five}</>} = {marksTotalQ}
            {" "}/ subjective {split.subjective ?? "—"}
            {split.subjective !== null && marksTotalQ !== subjSet && (
              <> — {Math.abs(subjSet - marksTotalQ)} {subjSet - marksTotalQ > 0
                ? L("less — fill that many more", "kam hai, utna aur bharo")
                : L("more — reduce that many", "zyada hai, utna kam karo")}</>)}
            {split.subjective === null && L(" — fill subjective count in step 4 below first", " — pehle neeche step 4 me subjective kitne, woh bharo")}
          </p>
          {(!minutes || minutes <= 0) && (
            <p className="mt-1 font-black text-red-700">{L(
              "Fill Time (minutes) — how much time to give is your command.",
              "Time (minute) bharo — kitna time dena hai, ye tumhara command hai.")}</p>
          )}
        </div>
        );
      })()}

      <div>
        <h3 className="text-lg font-black text-brand">
          {L(`3. Your Teaching chapters — ${clsLabel}`, `3. Tumhare Teaching wale chapter — ${clsLabel}`)}</h3>
        <p className="text-sm text-slate-600">{L(
          "Chapters you added in Teaching come here by themselves, with their sub-topics below. Fill chapter percent, chapter level percent, then sub-topic percent and its level. Nothing is filled or fixed from our side — every box is empty, you fill it. Empty or 0% means that part will not come today.",
          "Teaching me add kiye chapter yahan khud aa jate hain, unke sub-topic bhi neeche khud aate hain. Pehle chapter ka percentage, phir chapter ka level, phir sub-topic ka percentage aur uska level bharo. Hamari taraf se kuch bhara ya fixed nahi — har box khaali hai, tum bharoge. Khaali ya 0% matlab woh hissa aaj nahi aayega.")}</p>
      </div>

      {topics.length === 0 && (
        <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-4">
          <p className="text-lg font-black">{L(
            `First step: add your chapter in Teaching (${clsLabel})`,
            `Pehla kadam: Teaching me apna chapter jodo (${clsLabel})`)}</p>
          <p className="mt-1 font-semibold">{L(
            "No chapter is added for this class yet, so there is nothing to fill here. Do this: 1) Tap the button below and add the chapter you are teaching (e.g. Real Numbers) in Teaching. 2) Come back here — your chapter will show here by itself. 3) Fill its percentage and level, then Generate. If this is not your class, choose your class above first.",
            "Is class me abhi koi chapter add nahi hai, isliye yahan bharne ko kuch nahi hai. Aisa karo: 1) Neeche wala button dabao aur Teaching me woh chapter jodo jo padha rahe ho (jaise Real Numbers). 2) Phir yahan wapas aao — tumhara chapter yahan khud dikhega. 3) Uska percentage aur level bharo, phir Generate dabao. Ye tumhari class nahi hai to pehle upar apni class chuno.")}</p>
          <button type="button" className="btn-primary mt-3 w-full px-5 py-4 text-lg font-black" onClick={props.onGoTeaching}>
            {L("Go to Teaching — add chapter first", "Teaching me jao — pehle chapter jodo")}</button>
        </div>
      )}

      {rows.map((r, i) => {
        const levelTotal = LEVEL_KEYS.reduce((a, k) => a + r.levelPct[k], 0);
        const levelCounts = totalPct === 100 && topicCounts[i] > 0
          ? allocate(topicCounts[i], LEVEL_KEYS.map((k) => r.levelPct[k]), true) : LEVEL_KEYS.map(() => 0);
        const subCounts = totalPct === 100 && topicCounts[i] > 0 && r.subTotal === 100
          ? allocate(topicCounts[i], r.subs.map((x) => x.pct), r.subs.map((x) => subMin(r, x))) : r.subs.map(() => 0);
        const chapterLevelNeeded = !r.subMode || r.subs.some((x) => x.pct > 0 && x.levelTotal === 0);
        const open = openIds.has(r.topic.id);
        return (
          <div key={r.topic.id} className="rounded-2xl border-2 p-3"
            style={{ borderColor: r.pct > 0 ? "#FFD93D" : "#DCE6F5",
                     background: r.pct > 0 ? "#FFFBEA" : "#fff" }}>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" aria-expanded={open} onClick={() => toggleOpen(r.topic.id)}
                className="flex min-w-[150px] flex-1 items-center gap-2 text-left">
                <span aria-hidden="true" className="text-lg font-black text-brand">{open ? "▼" : "▶"}</span>
                <span className="min-w-0 break-words text-lg font-black text-brand">{r.topic.name}</span>
                <span className="badge shrink-0 whitespace-nowrap bg-slate-100">{r.subs.length} {L("sub-topics", "sub-topic")}</span>
              </button>
              <span className={`badge ${r.topic.status === "completed" ? "bg-green-200" : r.topic.status === "ongoing" ? "bg-amber-200" : "bg-slate-200"}`}>
                {r.topic.status === "completed" ? L("Completed", "Completed (padha diya)")
                  : r.topic.status === "ongoing" ? L("Ongoing", "Ongoing (chal raha hai)")
                  : L("Not Started", "Not Started (shuru nahi)")}</span>
              <label className="flex items-center gap-1 font-black">
                {pctInput(r.entry.pct, (n) => {
                  setEntry(r.topic.id, { pct: n });
                  // Chapter % bharte hi chapter khul jaye — level % ke
                  // box chhupe na rahein (Batch 1, Problem 21).
                  if ((n ?? 0) > 0) setOpenIds((o) => new Set(o).add(r.topic.id));
                }, `${r.topic.name} percentage`)}%
              </label>
              {/* Band chapter par bhi level kul saaf dikhe — Generate
                  se pehle hi pata chale level 100 hai ya nahi. */}
              {r.pct > 0 && (
                <span className={`badge ${(r.subMode
                  ? r.subs.every((x) => x.pct <= 0 || (x.levelTotal > 0 ? x.levelTotal : levelTotal) === 100)
                  : levelTotal === 100) ? "bg-green-200" : "bg-red-200"}`}>
                  {L("Level", "Level")}: {r.subMode
                    ? r.subs.filter((x) => x.pct > 0)
                        .map((x) => `${x.sub.name} ${x.levelTotal > 0 ? x.levelTotal : levelTotal}%`).join(" · ")
                    : `${levelTotal}%`} / 100%
                </span>
              )}
              <button type="button" aria-pressed={r.mix}
                className={r.mix ? "btn-primary px-4 py-2 font-black" : "btn-ghost px-4 py-2 font-black"}
                onClick={() => { setError(""); setEntry(r.topic.id, { mix: !r.mix });
                  if (!r.mix) setOpenIds((o) => new Set(o).add(r.topic.id)); }}>
                {r.mix ? "✓ Mix" : "Mix"}</button>
            </div>
            {open && (<>
            {r.match || hasPhotoChapter(r.topic.name)
              ? <p className="mt-1 text-sm font-semibold text-slate-600">
                  {r.match ? <>{L("Questions from", "Sawal isse banenge")}: {r.match.matchedName}</>
                    : L("Photo questions are in the bank for this chapter", "Is chapter ke photo wale sawal bank me hain")}
                  {totalPct === 100 && r.pct > 0 && <> · ≈ {topicCounts[i]} {L("questions", "sawal")}</>}</p>
              : null}
            {r.nameSub && !r.subMode && (
              <p className="mt-1 rounded-xl bg-amber-50 p-2 text-sm font-black text-amber-800">{L(
                `Only "${r.nameSub.matchedName}" questions will come — the other part of "${r.nameSub.chapterName}" will not be mixed in. For the whole chapter, write the full chapter name "${r.nameSub.chapterName}" in Teaching.`,
                `Sirf "${r.nameSub.matchedName}" ke sawal aayenge — "${r.nameSub.chapterName}" ka dusra hissa nahi ghusega. Poora chapter chahiye to Teaching me poora chapter naam "${r.nameSub.chapterName}" likho.`)}</p>)}
            {!(r.match || hasPhotoChapter(r.topic.name)) && (<>{cls < 101
                ? <p className="mt-1 text-sm font-bold text-red-700">{L(
                    `This chapter was not found in ${clsLabel} — ${paperName} will not be made from another chapter. Check the name in Teaching (write it like the book), or send this chapter's photo/PDF in Teaching first.`,
                    `Ye chapter ${clsLabel} me nahi mila — dusre chapter se ${paperName} nahi banega. Teaching me naam dekho (kitab jaisa likho), ya pehle Teaching me is chapter ki photo/PDF bhejo.`)}</p>
                : <p className="mt-1 text-sm font-semibold text-slate-600">{L(
                    `Questions for this chapter are not in the bank yet — AI will make new questions from the PDF pattern. ${paperName} will be made.`,
                    `Is chapter ke sawal abhi bank me nahi hain — AI PDF pattern se naye sawal bana lega. ${paperName} ban jayega.`)}</p>}</>)}
            <div className="mt-3 border-t pt-3">
                <p className="font-bold text-brand">{L(
                  `Inside "${r.topic.name}" — level percentage (your command)`,
                  `"${r.topic.name}" ke andar — level ka percentage (tumhara command)`)}</p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {LEVEL_KEYS.map((k, j) => (
                    <label key={k} className="rounded-xl bg-white p-2 text-center font-bold shadow-sm">
                      {LEVEL_LABEL[k]}
                      <span className="mt-1 flex items-center justify-center gap-1">
                        {pctInput(r.entry[k], (n) => setEntry(r.topic.id, { [k]: n } as Partial<Entry>),
                          `${r.topic.name} ${LEVEL_LABEL[k]} percentage`)}%
                      </span>
                      {totalPct === 100 && topicCounts[i] > 0 &&
                        <span className="text-sm font-semibold text-slate-500">≈ {levelCounts[j]} {L("questions", "sawal")}</span>}
                    </label>
                  ))}
                </div>
                <p className={`mt-2 font-black ${levelTotal === 100 ? "text-green-700" : r.pct > 0 && chapterLevelNeeded ? "text-red-700" : "text-slate-500"}`}>
                  {L("Level total", "Level kul")}: {levelTotal}% / 100%
                  {levelTotal !== 100 && r.pct > 0 && chapterLevelNeeded && L(" — make it 100", " — 100 karo")}</p>
            </div>

            {r.mix ? (
            <div className="mt-3 border-t pt-3">
              <p className="rounded-xl bg-green-50 p-3 font-bold text-green-800">{r.nameSub ? L(
                `Mix is ON — questions will come only from "${r.nameSub.matchedName}" (the chapter name you wrote), mixed by level. The other part of "${r.nameSub.chapterName}" will not come.`,
                `Mix ON hai — sawal sirf "${r.nameSub.matchedName}" se aayenge (jo naam tumne likha hai), level mix hokar. "${r.nameSub.chapterName}" ka dusra hissa nahi aayega.`)
              : L(
                "Mix is ON — no sub-topic percentage to fill. Just fill chapter % and level % above; questions will come mixed from all sub-topics of this chapter by themselves.",
                "Mix ON hai — sub-topic percentage bharna hi nahi hai. Sirf upar chapter % aur level % bharo; sawal is chapter ke saare sub-topic se khud mix hokar aayenge.")}</p>
              {(() => {
                const emptySubs = r.match
                  ? r.match.chapter.topics.filter((t) =>
                      !subTopicHasQuestions(r.match!.chapter, t.id)
                      && !hasPhotoSub(r.topic.name, t.nameEn))
                  : [];
                return emptySubs.length ? (
                  <p className="mt-2 rounded-xl bg-amber-50 p-3 font-black text-amber-800">{L(
                    `Note: ready questions are not in the bank yet for ${emptySubs.map((t) => `"${t.nameEn}"`).join(", ")} — those sub-topics will not silently disappear; AI will make their questions from the PDF pattern, or send that sub-topic's photo/PDF in Teaching.`,
                    `Dhyaan do: ${emptySubs.map((t) => `"${t.nameEn}"`).join(", ")} ke taiyaar sawal abhi bank me nahi hain — ye sub-topic chup-chaap gayab nahi honge; AI PDF pattern se inke sawal bana lega, ya Teaching me us sub-topic ki photo/PDF bhej do.`)}</p>
                ) : null;
              })()}
            </div>
            ) : (
            <div className="mt-3 border-t pt-3">
              <p className="font-bold text-brand">{L(
                `Sub-topics of "${r.topic.name}" (from Teaching)`,
                `"${r.topic.name}" ke sub-topic (Teaching se khud aaye)`)}</p>
              {r.subs.length === 0
                ? <p className="mt-1 text-sm text-slate-500">{L(
                    "No sub-topic added in Teaching for this chapter yet. Add sub-topics there and they will come here by themselves. Till then the whole chapter will run.",
                    "Teaching me is chapter ke sub-topic abhi add nahi hain. Wahan add karoge to yahan khud aa jayenge. Tab tak poora chapter chalega.")}</p>
                : <>
                  <p className="mt-1 text-sm text-slate-600">{L(
                    "Fill how much percent of this chapter should come from each sub-topic. Leave every sub-topic box empty to take the whole chapter. If a sub-topic level is left empty, the chapter level above will apply to it.",
                    "Bharo is chapter ke hisse me se har sub-topic se kitna percent aaye. Saare sub-topic box khaali chhodo to poora chapter chalega. Sub-topic ka level khaali chhoda to upar wala chapter level us par chalega.")}</p>
                  <div className="mt-2 space-y-2">
                    {r.subs.map((x, j) => {
                      const usePct = x.levelTotal > 0 ? x.levelPct : r.levelPct;
                      const xLevelCounts = subCounts[j] > 0
                        ? allocate(subCounts[j], LEVEL_KEYS.map((k) => usePct[k]), true) : LEVEL_KEYS.map(() => 0);
                      const badge = x.sub.status === "completed" ? "bg-green-200"
                        : x.sub.status === "ongoing" ? "bg-amber-200" : "bg-slate-200";
                      const badgeText = x.sub.status === "completed" ? L("Completed", "Completed (padha diya)")
                        : x.sub.status === "ongoing" ? L("Ongoing", "Ongoing (chal raha hai)")
                        : L("Not Started", "Not Started (shuru nahi)");
                      return (
                        <div key={x.sub.id} className="rounded-xl border bg-white p-2"
                          style={{ borderColor: x.pct > 0 ? "#FFD93D" : "#DCE6F5" }}>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="min-w-[130px] flex-1 break-words font-black text-brand">{x.sub.name}</span>
                            <span className={`badge ${badge}`}>{badgeText}</span>
                            <label className="flex items-center gap-1 font-black">
                              {pctInput(x.entry.pct, (n) => setSubEntry(r.topic.id, x.sub.id, { pct: n }),
                                `${x.sub.name} percentage`)}%
                            </label>
                          </div>
                          {x.match?.hasQuestions || hasPhotoSub(r.topic.name, x.sub.name)
                            ? <p className="mt-1 text-sm font-semibold text-slate-600">
                                {x.match?.hasQuestions ? <>{L("Questions from", "Sawal isse banenge")}: {x.match.matchedName}</>
                                  : L("Photo questions are in the bank for this sub-topic", "Is sub-topic ke photo wale sawal bank me hain")}
                                {subCounts[j] > 0 && <> · ≈ {subCounts[j]} {L("questions", "sawal")}</>}</p>
                            : <p className="mt-1 rounded-xl bg-amber-50 p-2 text-sm font-black text-amber-800">{L(
                                  `Ready questions for "${x.sub.name}" are not in the bank yet — AI will make new questions for this sub-topic from the PDF pattern. The paper will still be made; this sub-topic will not silently disappear.`,
                                  `"${x.sub.name}" ke taiyaar sawal abhi bank me nahi hain — AI PDF pattern se isi sub-topic ke naye sawal bana lega. Paper phir bhi banega; ye sub-topic chup-chaap gayab nahi hoga.`)}</p>}
                          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {LEVEL_KEYS.map((k, m) => (
                              <label key={k} className="rounded-xl bg-slate-50 p-2 text-center font-bold shadow-sm">
                                {LEVEL_LABEL[k]}
                                <span className="mt-1 flex items-center justify-center gap-1">
                                  {pctInput(x.entry[k], (n) => setSubEntry(r.topic.id, x.sub.id, { [k]: n } as Partial<Entry>),
                                    `${x.sub.name} ${LEVEL_LABEL[k]} percentage`)}%
                                </span>
                                {subCounts[j] > 0 &&
                                  <span className="text-sm font-semibold text-slate-500">≈ {xLevelCounts[m]} {L("questions", "sawal")}</span>}
                              </label>
                            ))}
                          </div>
                          <p className={`mt-1 text-sm font-black ${x.levelTotal === 100 ? "text-green-700" : x.levelTotal > 0 ? "text-red-700" : "text-slate-500"}`}>
                            {L("Sub-topic level total", "Sub-topic level kul")}: {x.levelTotal}% / 100%
                            {x.levelTotal === 0 && L(" — empty, chapter level will apply", " — khaali hai, chapter wala level chalega")}
                            {x.levelTotal > 0 && x.levelTotal !== 100 && L(" — make it 100 or leave empty", " — 100 karo ya khaali chhod do")}</p>
                        </div>
                      );
                    })}
                  </div>
                  <p className={`mt-2 font-black ${r.subTotal === 100 ? "text-green-700" : r.subMode ? "text-red-700" : "text-slate-500"}`}>
                    {L("Sub-topic total", "Sub-topic kul")}: {r.subTotal}% / 100%
                    {!r.subMode && L(" — empty, whole chapter will run", " — khaali hai, poora chapter chalega")}
                    {r.subMode && r.subTotal !== 100 && L(" — make it 100", " — 100 karo")}</p>
                </>}
            </div>
            )}
            </>)}
          </div>
        );
      })}

      {topics.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <p className={`text-lg font-black ${totalPct === 100 ? "text-green-700" : totalPct > 0 ? "text-red-700" : "text-slate-500"}`}>
            {L("Chapter total", "Chapter kul")}: {totalPct}% / 100%</p>
        </div>
      )}

      {/* Chapter hi na ho to baaki form (ginti/marks/date/Generate)
          dikha kar naya teacher uljhaya nahi jayega — sirf upar wala
          saaf rasta dikhega (Batch 1, Problem 42). */}
      {topics.length > 0 && (<>
      <div className="rounded-2xl border-2 p-3" style={{ borderColor: "#FFD93D", background: "#FFFBEA" }}>
        <p className="text-lg font-black text-brand">
          {L("4. How many questions?", "4. Kitne sawal?")} <span className="text-2xl">{safeCount || "—"}</span></p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {[5, 10, 15, 20, 25, 30, 32, 40, 50, 75, 100].filter((n) => n <= maxCount).map((n) => (
            <button key={n} type="button" onClick={() => { setError(""); setCountNote(""); props.onCountChange(n); }} aria-pressed={safeCount === n}
              className={safeCount === n ? "btn-primary min-h-[48px] px-4 text-lg font-black" : "btn-ghost min-h-[48px] px-4 text-lg font-black"}>{n}</button>
          ))}
          <label className="flex items-center gap-2 font-bold">{L("Own number:", "Apna number:")}
            <input type="number" onWheel={(e) => e.currentTarget.blur()} min={5} max={maxCount} value={props.count || ""}
              aria-label={L("Own question count", "Apna sawal number")}
              className="input w-24 text-lg font-black"
              onChange={(e) => { setError("");
                props.onCountChange(Math.min(maxCount, Math.max(0, Number(e.target.value) || 0))); }}
              onBlur={(e) => { const v = Math.round(Number(e.target.value));
                props.onCountChange(v > 0 ? Math.min(maxCount, Math.max(5, v)) : 0); }} />
          </label>
        </div>

        <p className="mt-1 text-sm font-semibold text-slate-600">{props.paperType === "test"
          ? L("Test Paper: up to 100 questions.", "Test Paper: 100 sawal tak.")
          : L("DPP: up to 50 questions. For 100 questions choose Test Paper above.",
              "DPP: 50 sawal tak. 100 sawal chahiye to upar Test Paper chuno.")}</p>
        {countNote && <p className="mt-1 font-black text-amber-700">{countNote}</p>}

        <div className="mt-4 border-t pt-3">
          <p className="text-lg font-black text-brand">{L(
            "In these questions — MCQ kitne, Subjective kitne?",
            "In sawalo me — MCQ kitne, Subjective kitne?")}</p>
          <p className="text-sm text-slate-600">{L(
            "Both boxes are empty, fill them yourself. MCQ = 4 options, Subjective = solve with pen. MCQ + Subjective must equal total questions.",
            "Dono box khaali hain, tum khud bharo. MCQ = 4 option wale, Subjective = pen se solve karne wale. MCQ + Subjective milakar kul sawal ke barabar hona chahiye.")}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="rounded-xl bg-white p-2 text-center font-black shadow-sm">
              {L("How many MCQ", "MCQ kitne")}
              <input type="number" onWheel={(e) => e.currentTarget.blur()} min={0} max={100} value={split.mcq ?? ""}
                aria-label={L("How many MCQ", "MCQ kitne")}
                className="input mt-1 w-full text-center text-xl font-black"
                onFocus={(e) => e.target.select()}
                onChange={(e) => { setError(""); setSplit((x) => ({ ...x,
                  mcq: e.target.value === "" ? null : Math.min(100, Math.max(0, Math.round(Number(e.target.value)) || 0)) })); }} />
            </label>
            <label className="rounded-xl bg-white p-2 text-center font-black shadow-sm">
              {L("How many Subjective", "Subjective kitne")}
              <input type="number" onWheel={(e) => e.currentTarget.blur()} min={0} max={100} value={split.subjective ?? ""}
                aria-label={L("How many Subjective", "Subjective kitne")}
                className="input mt-1 w-full text-center text-xl font-black"
                onFocus={(e) => e.target.select()}
                onChange={(e) => { setError(""); setSplit((x) => ({ ...x,
                  subjective: e.target.value === "" ? null : Math.min(100, Math.max(0, Math.round(Number(e.target.value)) || 0)) })); }} />
            </label>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn-ghost min-h-[48px] flex-1 px-3 font-black"
              onClick={() => applySplit(safeCount, 0)}>
              {L("All MCQ", "Pura MCQ")}</button>
            <button type="button" className="btn-ghost min-h-[48px] flex-1 px-3 font-black"
              onClick={() => applySplit(0, safeCount)}>
              {L("All Subjective", "Pura Subjective")}</button>
            <button type="button" className="btn-ghost min-h-[48px] flex-1 px-3 font-black"
              onClick={() => { const m = Math.floor(safeCount / 2); applySplit(m, safeCount - m); }}>
              {L("Half MCQ + Half Subjective", "Aadha MCQ + Aadha Subjective")}</button>
          </div>
          {(split.mcq !== null || split.subjective !== null) && (
            <p className={`mt-2 font-black ${split.mcq !== null && split.subjective !== null && split.mcq + split.subjective === safeCount ? "text-green-700" : "text-red-700"}`}>
              MCQ {split.mcq ?? "—"} + Subjective {split.subjective ?? "—"}
              {split.mcq !== null && split.subjective !== null && <> = {split.mcq + split.subjective}</>}
              {" "}/ {L("total questions", "kul sawal")} {safeCount}
              {split.mcq !== null && split.subjective !== null && split.mcq + split.subjective !== safeCount && (
                <> — {Math.abs(safeCount - split.mcq - split.subjective)} {safeCount - split.mcq - split.subjective > 0
                  ? L("less — fill that many more", "kam hai, utna aur bharo")
                  : L("more — reduce that many", "zyada hai, utna kam karo")}</>)}
            </p>
          )}
        </div>
      </div>





      <details className="rounded-2xl border-2 p-3" style={{ borderColor: "#DCE6F5", background: "#fff" }}>
        <summary className="cursor-pointer text-lg font-black text-brand">
          {L("5. Date / pages (only if you want — empty also works)",
             "5. Date / page (chaaho to — khaali bhi chalega)")}</summary>
        <div className="mt-3 space-y-3">
      <div className="rounded-2xl border-2 p-3" style={{ borderColor: "#DCE6F5", background: "#fff" }}>
        <label className="font-semibold">{L("Date (set it yourself)", "Date (khud set karo)")}
          <input type="date" value={paperDate} aria-label={L("Date (set it yourself)", "Date (khud set karo)")}
            className="input mt-1 text-lg font-black"
            onChange={(e) => { setError(""); setPaperDate(e.target.value); }} />
        </label>
        <p className="mt-1 text-sm text-slate-600">{L(
          "Date box is empty — set it yourself. It will print on the DPP / Test Paper and Answer Key. Leave it empty and no date will print; the paper will still be made.",
          "Date ka box khaali hai — tum khud set karo. DPP / Test Paper aur Answer Key par wahi date chhapegi. Khaali chhod diya to date nahi chhapegi, paper phir bhi ban jayega.")}</p>
        {paperDate && (
          <button type="button" className="btn-ghost mt-2 px-4 py-2 font-black"
            onClick={() => setPaperDate("")}>{L("Remove date", "Date hata do")}</button>
        )}
      </div>

      <div className="rounded-2xl border-2 p-3" style={{ borderColor: "#DCE6F5", background: "#fff" }}>
        <label className="font-semibold">{L("How many pages should the paper be?", "Paper kitne page ka?")}
          <input type="number" onWheel={(e) => e.currentTarget.blur()} min={1} max={20} value={paperPages ?? ""}
            aria-label={L("How many pages should the paper be", "Paper kitne page ka")}
            className="input mt-1 text-lg font-black"
            onFocus={(e) => e.target.select()}
            onChange={(e) => { setError("");
              setPaperPages(e.target.value === "" ? null
                : Math.min(20, Math.max(0, Math.round(Number(e.target.value)) || 0))); }} />
        </label>
        <p className="mt-1 text-sm text-slate-600">{L(
          "Box is empty — you set how many pages the DPP / Test Paper should be. Font and spacing will adjust to fit exactly that many pages. Leave it empty and the paper will be made as usual. Answer Key pages are separate from this count.",
          "Box khaali hai — DPP / Test Paper kitne page ka hoga, tum set karo. Font aur jagah badal kar paper bilkul utne hi page ka banega. Khaali chhod diya to paper jaise aam taur par banta hai waisa banega. Answer Key ke page is ginti se alag hain.")}</p>
        {paperPages !== null && (
          <button type="button" className="btn-ghost mt-2 px-4 py-2 font-black"
            onClick={() => setPaperPages(null)}>{L("Remove page count", "Page ginti hata do")}</button>
        )}
      </div>
        </div>
      </details>

      {error && <p role="alert" ref={(el) => el?.scrollIntoView({ behavior: "smooth", block: "center" })}
        className="rounded-2xl border-2 border-red-500 bg-red-50 p-3 text-lg font-black text-red-800">{error}</p>}

      <button type="button" disabled={props.busy} onClick={generate} aria-live="polite"
        className="btn-gold w-full py-4 text-xl font-black">
        {props.busy ? `⏳ ${L(`Building your ${paperName}… please wait`, `Tumhara ${paperName} ban raha hai… thoda ruko`)}`
          : `✎ ${props.paperType === "test" ? L("Generate Test Paper", "Test Paper Generate karo") : L("Generate DPP", "DPP Generate karo")} — ${clsLabel} · ${safeCount} ${L("questions", "sawal")}`}
      </button>
      </>)}
    </div>
  );
}
