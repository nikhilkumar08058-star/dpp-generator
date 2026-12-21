"use client";
import { useEffect, useMemo, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { LEVEL_KEYS, allocate, matchTeachingSubTopic, matchTeachingTopic, type LevelKey } from "@/lib/getPlan";
import { normName } from "@/lib/hybrid";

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
}

const TEACHING_KEY = "dpp-teaching-my-topics-v1";
const PLAN_KEY = "dpp-get-percentage-v7";
const OLD_PLAN_KEYS = ["dpp-get-percentage-v1", "dpp-get-percentage-v2", "dpp-get-percentage-v3", "dpp-get-percentage-v4", "dpp-get-percentage-v5", "dpp-get-percentage-v6"];
const EMPTY_ENTRY: Entry = { pct: null, basic: null, moderate: null, advance: null, olympiad: null };
const LEVEL_LABEL: Record<LevelKey, string> = {
  basic: "Basic", moderate: "Moderate", advance: "Advance", olympiad: "Olympiad",
};
const clampPct = (v: number) => Math.min(100, Math.max(0, Math.round(Number(v) || 0)));

export function GetPercentageSection(props: {
  lang: Lang; cls: number; onClassChange: (cls: number) => void;
  // Saari class: 3-10 + teacher ki banayi class (naam teacher ka likha).
  classOptions?: { id: number; name: string }[];
  className?: string;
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
  // Band-khula chapter (Manish 21 Dec): chapter simta rahe, click par
  // level + sub-topic percentage box khulein.
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const toggleOpen = (id: string) => setOpenIds((o) => {
    const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n;
  });
  const [error, setError] = useState("");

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
  }, [cls]);
  useEffect(() => {
    try {
      // Manish order: Ren ka bhara kuch na dikhe — purana saved plan saaf.
      OLD_PLAN_KEYS.forEach((k) => localStorage.removeItem(k));
      const raw = localStorage.getItem(PLAN_KEY);
      if (raw) { const x = JSON.parse(raw);
        if (x && typeof x === "object") { setPlan(x.byClass ?? {});
          if (x.split) setSplit({ mcq: x.split.mcq ?? null, subjective: x.split.subjective ?? null });
          if (x.marks) setMarks({ two: x.marks.two ?? null, three: x.marks.three ?? null, five: x.marks.five ?? null });
          if (x.minutes != null) setMinutes(x.minutes);
          if (typeof x.paperDate === "string") setPaperDate(x.paperDate);
          if (x.paperPages != null) setPaperPages(x.paperPages); } }
    } catch { /* khaali shuru */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(PLAN_KEY, JSON.stringify({ byClass: plan, split, marks, minutes, paperDate, paperPages })); } catch { /* quota */ }
  }, [plan, split, marks, minutes, paperDate, paperPages, loaded]);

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

  const rows = useMemo(() => topics.map((t) => {
    const entry = entryOf(t.id);
    const match = matchTeachingTopic(cls, t.name);
    const subs = (t.subs ?? []).map((s) => {
      const se = cleanEntry(entry.subs?.[s.id]);
      const levelPct = Object.fromEntries(LEVEL_KEYS.map((k) => [k, se[k] ?? 0])) as Record<LevelKey, number>;
      return { sub: s, entry: se, pct: se.pct ?? 0, levelPct,
        levelTotal: LEVEL_KEYS.reduce((a, k) => a + levelPct[k], 0),
        match: match ? matchTeachingSubTopic(match.chapter, s.name) : null };
    });
    return { topic: t, entry, pct: entry.pct ?? 0,
      levelPct: Object.fromEntries(LEVEL_KEYS.map((k) => [k, entry[k] ?? 0])) as Record<LevelKey, number>,
      match, subs,
      subTotal: subs.reduce((a, s) => a + s.pct, 0),
      mix: !!entry.mix,
      // Mix on ho to sub-topic % hisaab bilkul nahi chalega — sirf
      // chapter % + level %, sawal saare sub-topic se khud mix.
      // Mix off: sub-topic me kuch bhara to sub-topic wala hisaab.
      subMode: !entry.mix && subs.some((s) => s.pct > 0 || s.levelTotal > 0) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [topics, plan, cls]);
  const totalPct = rows.reduce((a, r) => a + r.pct, 0);
  // Khaali ginti par 30 chipakna band (Manish 20 Dec 20:54): box khaali
  // ho to safeCount 0, Generate par saaf message aayega, 30 ka DPP
  // chup-chaap nahi banega. Teacher 50 chune to 50 hi chalega.
  const safeCount = props.count > 0
    ? Math.min(100, Math.max(5, Math.round(props.count))) : 0;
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
    if (safeCount < 5 || safeCount > 100)
      return setError(L("Choose total questions first — 5 to 100, or tap a number above (20, 25, 30, 32, 40, 50, 100). No DPP was made.",
        "Pehle kul sawal chuno — 5 se 100 ke beech, ya upar wala koi number dabao (20, 25, 30, 32, 40, 50, 100). DPP nahi bana."));
    if (paperPages !== null && (!Number.isInteger(paperPages) || paperPages < 1 || paperPages > 20))
      return setError(L("Paper pages must be a whole number from 1 to 20 — or leave the box empty. No paper was made.",
        "Paper ke page 1 se 20 ke beech poora number rakho — ya box khaali chhod do. Paper nahi bana."));
    const chosen = rows.filter((r) => r.pct > 0);
    if (!chosen.length)
      return setError(L("Fill percentage in front of at least one chapter — how much of today's DPP should come from which chapter is your command.",
        "Kam se kam ek chapter ke saamne percentage bharo — aaj ke DPP me kis chapter se kitna aayega, ye tumhara command hai."));
    if (totalPct !== 100)
      return setError(L(`Chapter percentage total is ${totalPct}%, it must be 100%. Fix it, then Generate. No DPP was made.`,
        `Chapter ka kul percentage ${totalPct}% hai, 100% hona chahiye. Theek karke phir Generate dabao. DPP nahi bana.`));
    if (split.mcq === null || split.subjective === null)
      return setError(L("Fill both boxes — MCQ kitne and Subjective kitne. If one type is not wanted, write 0 in its box. Or press Pura MCQ / Pura Subjective / Aadha-Aadha. No DPP was made.",
        "Dono box bharo — MCQ kitne aur Subjective kitne. Ek prakar nahi chahiye to uske box me 0 likho. Ya Pura MCQ / Pura Subjective / Aadha-Aadha button dabao. DPP nahi bana."));
    if (split.mcq + split.subjective !== safeCount) {
      const diff = safeCount - split.mcq - split.subjective;
      return setError(L(`MCQ ${split.mcq} + Subjective ${split.subjective} = ${split.mcq + split.subjective}, but total questions are ${safeCount} — ${Math.abs(diff)} ${diff > 0 ? "kam hai, utna aur bharo" : "zyada hai, utna kam karo"}. No DPP was made.`,
        `MCQ ${split.mcq} + Subjective ${split.subjective} = ${split.mcq + split.subjective}, par kul sawal ${safeCount} hain — ${Math.abs(diff)} ${diff > 0 ? "kam hai, utna aur bharo" : "zyada hai, utna kam karo"}. DPP nahi bana.`));
    }
    // Test Paper marks hisaab (DPP me marks bilkul nahi).
    let testPlan: TestMarksPlan | undefined;
    if (props.paperType === "test") {
      const two = marks.two ?? 0, three = marks.three ?? 0, five = marks.five ?? 0;
      if (two + three + five !== split.subjective) {
        const diff = split.subjective - two - three - five;
        return setError(L(`Subjective marks hisaab: 2 marks ke ${two} + 3 marks ke ${three} + 5 marks ke ${five} = ${two + three + five} sawal, par subjective kul ${split.subjective} hain — ${Math.abs(diff)} ${diff > 0 ? "kam hai, utna aur bharo" : "zyada hai, utna kam karo"}. Test Paper nahi bana.`,
          `Subjective marks hisaab: 2 marks ke ${two} + 3 marks ke ${three} + 5 marks ke ${five} = ${two + three + five} sawal, par subjective kul ${split.subjective} hain — ${Math.abs(diff)} ${diff > 0 ? "kam hai, utna aur bharo" : "zyada hai, utna kam karo"}. Test Paper nahi bana.`));
      }
      if (!minutes || minutes <= 0)
        return setError(L("Fill Time (minutes) for the Test Paper — kitna time dena hai, ye tumhara command hai. Test Paper nahi bana.",
          "Test Paper ka Time (minute) bharo — kitna time dena hai, ye tumhara command hai. Test Paper nahi bana."));
      testPlan = { two, three, five, minutes,
        totalMarks: split.mcq * 1 + two * 2 + three * 3 + five * 5 };
    }
    for (const r of chosen) {
      // Bank me sawal na hon to DPP roko mat (Manish 21 Dec): AI khud
      // PDF/bank pattern reference dekh kar sawal bana lega. Dusre
      // chapter ke sawal tab bhi nahi aayenge — topic-bandish pakki hai.
      const chapterLevelTotal = LEVEL_KEYS.reduce((a, k) => a + r.levelPct[k], 0);
      if (r.subMode) {
        // Sub-topic hisaab: bhare hue sub-topic ka kul 100% ho.
        if (r.subTotal !== 100)
          return setError(L(`In "${r.topic.name}", sub-topic percentage total is ${r.subTotal}%, it must be 100% — or leave every sub-topic box empty to take the whole chapter. No DPP was made.`,
            `"${r.topic.name}" me sub-topic ka kul percentage ${r.subTotal}% hai, 100% hona chahiye — ya saare sub-topic box khaali chhod do, tab poora chapter chalega. DPP nahi bana.`));
        let chapterLevelUsed = false;
        for (const s of r.subs) {
          if (s.pct <= 0) {
            if (s.levelTotal > 0)
              return setError(L(`"${s.sub.name}" percentage is empty but its level is filled. Fill its percentage, or clear its level boxes. No DPP was made.`,
                `"${s.sub.name}" ka percentage khaali hai par level bhara hai. Ya percentage bharo, ya level box khaali karo. DPP nahi bana.`));
            continue;
          }
          // Sub-topic ka seedha template na mile par chapter pakka mile to
          // DPP roko mat — pehle usi sub-topic ke photo sawal, baaki usi
          // chapter ke sawal se hissa pura hoga (generatePercentage).
          // Sub-topic ke sawal bank me na hon to bhi DPP chalega —
          // AI usi sub-topic ke naye sawal bana lega (Manish 21 Dec).
          if (s.levelTotal > 0 && s.levelTotal !== 100)
            return setError(L(`"${s.sub.name}" level total is ${s.levelTotal}%, it must be 100% (Basic + Moderate + Advance + Olympiad) — or leave its level boxes empty, then the chapter level will apply. No DPP was made.`,
              `"${s.sub.name}" ke level ka kul ${s.levelTotal}% hai, 100% hona chahiye (Basic + Moderate + Advance + Olympiad) — ya uske level box khaali chhod do, tab chapter wala level chalega. DPP nahi bana.`));
          if (s.levelTotal === 0) chapterLevelUsed = true;
        }
        // Chapter level ka check tabhi, jab woh asal me use ho raha ho.
        if (chapterLevelUsed && chapterLevelTotal !== 100)
          return setError(L(`Some sub-topic of "${r.topic.name}" has empty level boxes, so the chapter level will apply there — but chapter level total is ${chapterLevelTotal}%, it must be 100%. No DPP was made.`,
            `"${r.topic.name}" ke kuch sub-topic ke level box khaali hain, wahan chapter wala level chalega — par chapter level ka kul ${chapterLevelTotal}% hai, 100% hona chahiye. DPP nahi bana.`));
      } else if (chapterLevelTotal !== 100) {
        return setError(L(`"${r.topic.name}" level total is ${chapterLevelTotal}%, it must be 100% (Basic + Moderate + Advance + Olympiad). No DPP was made.`,
          `"${r.topic.name}" ke level ka kul ${chapterLevelTotal}% hai, 100% hona chahiye (Basic + Moderate + Advance + Olympiad). DPP nahi bana.`));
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
            topicId: s.match?.hasQuestions ? s.match.topicId
              : r.match ? `chapter-fallback:${r.match.chapter.id}`
              : `photo-sub:${normName(s.sub.name)}`,
            matchedName: s.match?.matchedName ?? s.sub.name,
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
          return setError(L(`"${part.name}" me ${LEVEL_LABEL[lv.key]} ${lv.pct}% gets no question. Increase questions or the level percentage.`,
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

  const pctInput = (value: number | null, onChange: (n: number | null) => void, label: string) => (
    <input type="number" min={0} max={100} value={value ?? ""} aria-label={label}
      className="input w-20 text-center text-lg font-black"
      onFocus={(e) => e.target.select()}
      onChange={(e) => onChange(e.target.value === "" ? null : clampPct(Number(e.target.value)))} />
  );

  return (
    <div className="space-y-4">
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

      <div>
        <h3 className="text-lg font-black text-brand">
          {L(`3. Your Teaching chapters — ${clsLabel}`, `3. Tumhare Teaching wale chapter — ${clsLabel}`)}</h3>
        <p className="text-sm text-slate-600">{L(
          "Chapters you added in Teaching come here by themselves, with their sub-topics below. Fill chapter percent, chapter level percent, then sub-topic percent and its level. Nothing is filled or fixed from our side — every box is empty, you fill it. Empty or 0% means that part will not come today.",
          "Teaching me add kiye chapter yahan khud aa jate hain, unke sub-topic bhi neeche khud aate hain. Pehle chapter ka percentage, phir chapter ka level, phir sub-topic ka percentage aur uska level bharo. Hamari taraf se kuch bhara ya fixed nahi — har box khaali hai, tum bharoge. Khaali ya 0% matlab woh hissa aaj nahi aayega.")}</p>
      </div>

      {topics.length === 0 && (
        <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-4">
          <p className="font-bold">{L(
            `No chapter added for ${clsLabel} yet. First add your chapter in Teaching — it will come here by itself.`,
            `${clsLabel} me abhi koi chapter add nahi hai. Pehle Teaching me apna chapter add karo — woh yahan khud aa jayega.`)}</p>
          <button type="button" className="btn-primary mt-3 px-5 py-3 font-black" onClick={props.onGoTeaching}>
            {L("Go to Teaching — add chapter", "Teaching me jao — chapter add karo")}</button>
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
                {pctInput(r.entry.pct, (n) => setEntry(r.topic.id, { pct: n }),
                  `${r.topic.name} percentage`)}%
              </label>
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
              : <p className="mt-1 text-sm font-semibold text-slate-600">{L(
                  "Questions for this chapter are not in the bank yet — AI will make new questions from the PDF pattern. DPP will be made.",
                  "Is chapter ke sawal abhi bank me nahi hain — AI PDF pattern se naye sawal bana lega. DPP ban jayega.")}</p>}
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
              <p className="rounded-xl bg-green-50 p-3 font-bold text-green-800">{L(
                "Mix is ON — no sub-topic percentage to fill. Just fill chapter % and level % above; questions will come mixed from all sub-topics of this chapter by themselves.",
                "Mix ON hai — sub-topic percentage bharna hi nahi hai. Sirf upar chapter % aur level % bharo; sawal is chapter ke saare sub-topic se khud mix hokar aayenge.")}</p>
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
                            : r.match
                              ? <p className="mt-1 text-sm font-semibold text-slate-600">{L(
                                  `Questions will come from the whole chapter (${r.match.matchedName}) — DPP will be made.`,
                                  `Sawal poore chapter (${r.match.matchedName}) se aayenge — DPP ban jayega.`)}</p>
                              : <p className="mt-1 text-sm font-semibold text-slate-600">{L(
                                  "Questions for this sub-topic are not in the bank yet — AI will make new questions from the PDF pattern. DPP will be made.",
                                  "Is sub-topic ke sawal abhi bank me nahi hain — AI PDF pattern se naye sawal bana lega. DPP ban jayega.")}</p>}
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

      <div className="rounded-2xl border-2 p-3" style={{ borderColor: "#FFD93D", background: "#FFFBEA" }}>
        <p className="text-lg font-black text-brand">
          {L("4. How many questions?", "4. Kitne sawal?")} <span className="text-2xl">{safeCount || "—"}</span></p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {[20, 25, 30, 32, 40, 50, 100].map((n) => (
            <button key={n} type="button" onClick={() => { setError(""); props.onCountChange(n); }} aria-pressed={safeCount === n}
              className={safeCount === n ? "btn-primary min-h-[48px] px-4 text-lg font-black" : "btn-ghost min-h-[48px] px-4 text-lg font-black"}>{n}</button>
          ))}
          <label className="flex items-center gap-2 font-bold">{L("Own number:", "Apna number:")}
            <input type="number" min={5} max={100} value={props.count || ""}
              aria-label={L("Own question count", "Apna sawal number")}
              className="input w-24 text-lg font-black"
              onChange={(e) => { setError("");
                props.onCountChange(Math.min(100, Math.max(0, Number(e.target.value) || 0))); }}
              onBlur={(e) => { const v = Math.round(Number(e.target.value));
                props.onCountChange(v > 0 ? Math.min(100, Math.max(5, v)) : 0); }} />
          </label>
        </div>

        <div className="mt-4 border-t pt-3">
          <p className="text-lg font-black text-brand">{L(
            "In these questions — MCQ kitne, Subjective kitne?",
            "In sawalo me — MCQ kitne, Subjective kitne?")}</p>
          <p className="text-sm text-slate-600">{L(
            "Both boxes are empty, fill them yourself. MCQ = 4 options, Subjective = solve with pen. MCQ + Subjective must equal total questions.",
            "Dono box khaali hain, tum khud bharo. MCQ = 4 option wale, Subjective = pen se solve karne wale. MCQ + Subjective milakar kul sawal ke barabar hona chahiye.")}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="rounded-xl bg-white p-2 text-center font-black shadow-sm">
              {L("MCQ kitne", "MCQ kitne")}
              <input type="number" min={0} max={100} value={split.mcq ?? ""}
                aria-label={L("MCQ kitne", "MCQ kitne")}
                className="input mt-1 w-full text-center text-xl font-black"
                onFocus={(e) => e.target.select()}
                onChange={(e) => { setError(""); setSplit((x) => ({ ...x,
                  mcq: e.target.value === "" ? null : Math.min(100, Math.max(0, Math.round(Number(e.target.value)) || 0)) })); }} />
            </label>
            <label className="rounded-xl bg-white p-2 text-center font-black shadow-sm">
              {L("Subjective kitne", "Subjective kitne")}
              <input type="number" min={0} max={100} value={split.subjective ?? ""}
                aria-label={L("Subjective kitne", "Subjective kitne")}
                className="input mt-1 w-full text-center text-xl font-black"
                onFocus={(e) => e.target.select()}
                onChange={(e) => { setError(""); setSplit((x) => ({ ...x,
                  subjective: e.target.value === "" ? null : Math.min(100, Math.max(0, Math.round(Number(e.target.value)) || 0)) })); }} />
            </label>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn-ghost min-h-[48px] flex-1 px-3 font-black"
              onClick={() => applySplit(safeCount, 0)}>
              {L("Pura MCQ", "Pura MCQ")}</button>
            <button type="button" className="btn-ghost min-h-[48px] flex-1 px-3 font-black"
              onClick={() => applySplit(0, safeCount)}>
              {L("Pura Subjective", "Pura Subjective")}</button>
            <button type="button" className="btn-ghost min-h-[48px] flex-1 px-3 font-black"
              onClick={() => { const m = Math.floor(safeCount / 2); applySplit(m, safeCount - m); }}>
              {L("Aadha MCQ + Aadha Subjective", "Aadha MCQ + Aadha Subjective")}</button>
          </div>
          {(split.mcq !== null || split.subjective !== null) && (
            <p className={`mt-2 font-black ${split.mcq !== null && split.subjective !== null && split.mcq + split.subjective === safeCount ? "text-green-700" : "text-red-700"}`}>
              MCQ {split.mcq ?? "—"} + Subjective {split.subjective ?? "—"}
              {split.mcq !== null && split.subjective !== null && <> = {split.mcq + split.subjective}</>}
              {" "}/ {L("kul sawal", "kul sawal")} {safeCount}
              {split.mcq !== null && split.subjective !== null && split.mcq + split.subjective !== safeCount && (
                <> — {Math.abs(safeCount - split.mcq - split.subjective)} {safeCount - split.mcq - split.subjective > 0
                  ? L("kam hai, utna aur bharo", "kam hai, utna aur bharo")
                  : L("zyada hai, utna kam karo", "zyada hai, utna kam karo")}</>)}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="font-semibold">{L("5. Paper type", "5. Paper ka prakar")}
          <select className="input mt-1" value={props.paperType}
            onChange={(e) => props.onPaperType(e.target.value as "dpp" | "test")}>
            <option value="dpp">DPP (practice)</option>
            <option value="test">{L("Test Paper (marks + time)", "Test Paper (marks + time)")}</option>
          </select></label>
        <label className="font-semibold">{L("Question language", "Sawal ki bhasha")}
          <select className="input mt-1" value={props.qLang}
            onChange={(e) => props.onQLang(e.target.value as "hi" | "en")}>
            <option value="hi">Hindi (हिंदी माध्यम)</option>
            <option value="en">English</option>
          </select></label>
      </div>

      <div className="rounded-2xl border-2 p-3" style={{ borderColor: "#DCE6F5", background: "#fff" }}>
        <label className="font-semibold">{L("6. Date (khud set karo)", "6. Date (khud set karo)")}
          <input type="date" value={paperDate} aria-label={L("Date (khud set karo)", "Date (khud set karo)")}
            className="input mt-1 text-lg font-black"
            onChange={(e) => { setError(""); setPaperDate(e.target.value); }} />
        </label>
        <p className="mt-1 text-sm text-slate-600">{L(
          "Date box is empty — set it yourself. It will print on the DPP / Test Paper and Answer Key. Leave it empty and no date will print; the paper will still be made.",
          "Date ka box khaali hai — tum khud set karo. DPP / Test Paper aur Answer Key par wahi date chhapegi. Khaali chhod diya to date nahi chhapegi, paper phir bhi ban jayega.")}</p>
        {paperDate && (
          <button type="button" className="btn-ghost mt-2 px-4 py-2 font-black"
            onClick={() => setPaperDate("")}>{L("Date hata do", "Date hata do")}</button>
        )}
      </div>

      <div className="rounded-2xl border-2 p-3" style={{ borderColor: "#DCE6F5", background: "#fff" }}>
        <label className="font-semibold">{L("7. Paper kitne page ka?", "7. Paper kitne page ka?")}
          <input type="number" min={1} max={20} value={paperPages ?? ""}
            aria-label={L("Paper kitne page ka", "Paper kitne page ka")}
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
            onClick={() => setPaperPages(null)}>{L("Page ginti hata do", "Page ginti hata do")}</button>
        )}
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
            <input type="number" min={0} max={100} value={value ?? ""} aria-label={label}
              className="input mt-1 w-full text-center text-xl font-black"
              onFocus={(e) => e.target.select()}
              onChange={(e) => { setError(""); setMarks((x) => ({ ...x,
                [key]: e.target.value === "" ? null : Math.min(100, Math.max(0, Math.round(Number(e.target.value)) || 0)) })); }} />
          </label>
        );
        return (
        <div className="rounded-2xl border-2 p-3" style={{ borderColor: "#FFD93D", background: "#FFFBEA" }}>
          <p className="text-lg font-black text-brand">{L(
            "Test Paper marks — subjective me kitne marks ke kitne question?",
            "Test Paper marks — subjective me kitne marks ke kitne question?")}</p>
          <p className="text-sm text-slate-600">{L(
            "MCQ hamesha 1 number ka hai (fixed). Subjective ke teen box khaali hain, tum bharo. Teeno ka kul upar wale subjective sawalo ke barabar hona chahiye. Kul marks apne aap jud jayega.",
            "MCQ hamesha 1 number ka hai (fixed). Subjective ke teen box khaali hain, tum bharo. Teeno ka kul upar wale subjective sawalo ke barabar hona chahiye. Kul marks apne aap jud jayega.")}</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {marksBox(L("2 marks ke kitne question", "2 marks ke kitne question"), marks.two, "two")}
            {marksBox(L("3 marks ke kitne question", "3 marks ke kitne question"), marks.three, "three")}
            {marksBox(L("5 marks ke kitne question", "5 marks ke kitne question"), marks.five, "five")}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="font-semibold">{L("Time (minutes)", "Time (minute)")}
              <input type="number" min={1} max={600} value={minutes ?? ""} aria-label={L("Time (minutes)", "Time (minute)")}
                className="input mt-1 text-lg font-black"
                onFocus={(e) => e.target.select()}
                onChange={(e) => { setError("");
                  setMinutes(e.target.value === "" ? null : Math.min(600, Math.max(0, Math.round(Number(e.target.value)) || 0))); }} />
            </label>
            <div className="rounded-xl bg-white p-3 shadow-sm">
              <p className="text-lg font-black text-brand">{L("Kul marks", "Kul marks")}: {kulMarks}</p>
              <p className="text-sm font-semibold text-slate-600">
                MCQ {split.mcq ?? 0}×1 + 2 marks×{two} + 3 marks×{three} + 5 marks×{five} = {kulMarks}</p>
            </div>
          </div>
          <p className={`mt-2 font-black ${hisaabOk ? "text-green-700" : "text-red-700"}`}>
            {L("Subjective hisaab", "Subjective hisaab")}: 2 marks ke {two} + 3 marks ke {three} + 5 marks ke {five} = {marksTotalQ}
            {" "}/ subjective {split.subjective ?? "—"}
            {split.subjective !== null && marksTotalQ !== subjSet && (
              <> — {Math.abs(subjSet - marksTotalQ)} {subjSet - marksTotalQ > 0
                ? L("kam hai, utna aur bharo", "kam hai, utna aur bharo")
                : L("zyada hai, utna kam karo", "zyada hai, utna kam karo")}</>)}
            {split.subjective === null && L(" — pehle upar subjective kitne, woh bharo", " — pehle upar subjective kitne, woh bharo")}
          </p>
          {(!minutes || minutes <= 0) && (
            <p className="mt-1 font-black text-red-700">{L(
              "Time (minute) bharo — kitna time dena hai, ye tumhara command hai.",
              "Time (minute) bharo — kitna time dena hai, ye tumhara command hai.")}</p>
          )}
        </div>
        );
      })()}

      {error && <p role="alert" ref={(el) => el?.scrollIntoView({ behavior: "smooth", block: "center" })}
        className="rounded-2xl border-2 border-red-500 bg-red-50 p-3 text-lg font-black text-red-800">{error}</p>}

      <button type="button" disabled={props.busy} onClick={generate} aria-live="polite"
        className="btn-gold w-full py-4 text-xl font-black">
        {props.busy ? `⏳ ${L("Building your DPP… please wait", "Tumhara DPP ban raha hai… thoda ruko")}`
          : `✎ ${props.paperType === "test" ? L("Generate Test Paper", "Test Paper Generate karo") : L("Generate DPP", "DPP Generate karo")} — ${clsLabel} · ${safeCount} ${L("questions", "sawal")}`}
      </button>
    </div>
  );
}
