"use client";
import { useEffect, useMemo, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { LEVEL_KEYS, allocate, matchTeachingTopic, type LevelKey } from "@/lib/getPlan";

// Get section (Manish order 20 Dec 2026): Teaching me jo topic Completed/
// Ongoing hai woh yahan khud update ho jaye, naam dobara na likhna pade.
// Har topic se kitna % sawal, aur us topic me Basic/Moderate/Advance/Olympiad
// kitna % — sab teacher decide karega, Ren ki taraf se kuch fixed nahi.

interface MySub { id: string; name: string; status: string }
interface MyTopic { id: string; name: string; status: "ongoing" | "completed"; subs: MySub[] }
// Khaali box = null (teacher ne abhi bhara nahi). Hisaab me 0, par dikhega khaali hi.
interface Entry { pct: number | null; basic: number | null; moderate: number | null; advance: number | null; olympiad: number | null }
export interface PercentageSegment {
  chapterName: string; status: string; chapterId: string;
  matchedName: string; pct: number; count: number;
  levels: { key: LevelKey; pct: number; count: number }[];
}

const TEACHING_KEY = "dpp-teaching-my-topics-v1";
const PLAN_KEY = "dpp-get-percentage-v2";
const OLD_PLAN_KEY = "dpp-get-percentage-v1";
const LEVEL_LABEL: Record<LevelKey, string> = {
  basic: "Basic", moderate: "Moderate", advance: "Advance", olympiad: "Olympiad",
};
const clampPct = (v: number) => Math.min(100, Math.max(0, Math.round(Number(v) || 0)));

export function GetPercentageSection(props: {
  lang: Lang; cls: number; onClassChange: (cls: number) => void;
  count: number; onCountChange: (n: number) => void;
  paperType: "dpp" | "test"; onPaperType: (p: "dpp" | "test") => void;
  testMarks: number; onTestMarks: (n: number) => void;
  testMinutes: number; onTestMinutes: (n: number) => void;
  qLang: "hi" | "en"; onQLang: (l: "hi" | "en") => void;
  mcqCount: number; onMcqCount: (n: number) => void;
  busy: boolean; onGoTeaching: () => void;
  onGenerate: (segments: PercentageSegment[], total: number) => void;
}) {
  const { lang, cls } = props;
  const L = (en: string, wa: string) => (lang === "en" ? en : wa);
  const [topics, setTopics] = useState<MyTopic[]>([]);
  const [plan, setPlan] = useState<Record<string, Record<string, Entry>>>({});
  const [loaded, setLoaded] = useState(false);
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
      localStorage.removeItem(OLD_PLAN_KEY);
      const raw = localStorage.getItem(PLAN_KEY);
      if (raw) setPlan(JSON.parse(raw));
    } catch { /* khaali shuru */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(PLAN_KEY, JSON.stringify(plan)); } catch { /* quota */ }
  }, [plan, loaded]);

  const entryOf = (id: string): Entry => {
    const raw = plan[String(cls)]?.[id];
    // Kuch bhi pehle se bhara nahi — sab box khaali, teacher khud bharega.
    if (!raw) return { pct: null, basic: null, moderate: null, advance: null, olympiad: null };
    return { pct: raw.pct ?? null, basic: raw.basic ?? null, moderate: raw.moderate ?? null,
      advance: raw.advance ?? null, olympiad: raw.olympiad ?? null };
  };
  const setEntry = (id: string, patch: Partial<Entry>) => {
    setError("");
    setPlan((p) => ({ ...p, [String(cls)]: {
      ...(p[String(cls)] ?? {}), [id]: { ...entryOf(id), ...patch } } }));
  };

  const rows = useMemo(() => topics.map((t) => {
    const entry = entryOf(t.id);
    return { topic: t, entry, pct: entry.pct ?? 0,
      levelPct: Object.fromEntries(LEVEL_KEYS.map((k) => [k, entry[k] ?? 0])) as Record<LevelKey, number>,
      match: matchTeachingTopic(cls, t.name) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [topics, plan, cls]);
  const totalPct = rows.reduce((a, r) => a + r.pct, 0);
  const safeCount = Math.min(100, Math.max(5, Math.round(props.count) || 30));
  const topicCounts = totalPct === 100
    ? allocate(safeCount, rows.map((r) => r.pct)) : rows.map(() => 0);

  const generate = () => {
    const chosen = rows.filter((r) => r.pct > 0);
    if (!chosen.length)
      return setError(L("Fill percentage in front of at least one chapter — how much of today's DPP should come from which chapter is your command.",
        "Kam se kam ek chapter ke saamne percentage bharo — aaj ke DPP me kis chapter se kitna aayega, ye tumhara command hai."));
    if (totalPct !== 100)
      return setError(L(`Chapter percentage total is ${totalPct}%, it must be 100%. Fix it, then Generate. No DPP was made.`,
        `Chapter ka kul percentage ${totalPct}% hai, 100% hona chahiye. Theek karke phir Generate dabao. DPP nahi bana.`));
    for (const r of chosen) {
      const lt = LEVEL_KEYS.reduce((a, k) => a + r.levelPct[k], 0);
      if (lt !== 100)
        return setError(L(`"${r.topic.name}" level total is ${lt}%, it must be 100% (Basic + Moderate + Advance + Olympiad). No DPP was made.`,
          `"${r.topic.name}" ke level ka kul ${lt}% hai, 100% hona chahiye (Basic + Moderate + Advance + Olympiad). DPP nahi bana.`));
      if (!r.match)
        return setError(L(`Questions for "${r.topic.name}" are not in the bank yet, so no DPP was made from another chapter. Send its class photo from Teaching — questions will be made from the photo.`,
          `"${r.topic.name}" ke sawal abhi bank me nahi hain, isliye dusre chapter ke sawal nahi diye gaye. Teaching se iski class photo bhejo — photo dekhkar sawal banenge.`));
    }
    const segments: PercentageSegment[] = [];
    rows.forEach((r, i) => {
      if (r.pct <= 0) return;
      const count = topicCounts[i];
      if (count <= 0) {
        setError(L(`In ${safeCount} questions, "${r.topic.name}" (${r.pct}%) gets no question. Increase questions or its percentage.`,
          `${safeCount} sawal me "${r.topic.name}" (${r.pct}%) ko ek bhi sawal nahi mil raha. Sawal badhao ya iska percentage badhao.`));
        return;
      }
      const levelCounts = allocate(count, LEVEL_KEYS.map((k) => r.levelPct[k]));
      segments.push({
        chapterName: r.topic.name, status: r.topic.status,
        chapterId: r.match!.chapter.id,
        matchedName: r.match!.matchedName, pct: r.pct, count,
        levels: LEVEL_KEYS.map((k, j) => ({ key: k, pct: r.levelPct[k], count: levelCounts[j] })),
      });
    });
    if (segments.length !== chosen.length) return; // upar error lag chuka
    for (const s of segments)
      for (const lv of s.levels)
        if (lv.pct > 0 && lv.count <= 0)
          return setError(L(`"${s.chapterName}" me ${LEVEL_LABEL[lv.key]} ${lv.pct}% ko ek bhi sawal nahi mil raha. Sawal badhao ya level percentage badhao.`,
            `"${s.chapterName}" me ${LEVEL_LABEL[lv.key]} ${lv.pct}% ko ek bhi sawal nahi mil raha. Sawal badhao ya level percentage badhao.`));
    setError("");
    props.onGenerate(segments, safeCount);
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
            {[3, 4, 5, 6, 7, 8, 9, 10].map((c) => <option key={c} value={c}>Class {c}</option>)}
          </select></label>
        <label className="font-semibold">{L("2. Subject", "2. Subject")}
          <select className="input mt-1" value="maths" onChange={() => {}}>
            <option value="maths">{cls >= 6 ? "Maths (RD Sharma)" : "Maths (NCERT)"}</option>
          </select></label>
      </div>

      <div>
        <h3 className="text-lg font-black text-brand">
          {L(`3. Your Teaching chapters — Class ${cls}`, `3. Tumhare Teaching wale chapter — Class ${cls}`)}</h3>
        <p className="text-sm text-slate-600">{L(
          "Chapters you added in Teaching come here by themselves. Fill how much percent of today's DPP should come from each chapter, and inside it how much Basic / Moderate / Advance / Olympiad. Nothing is filled or fixed from our side — every box is empty, you fill it. Empty or 0% means that part will not come.",
          "Teaching me add kiye chapter yahan khud aa jate hain. Har chapter ke saamne bharo aaj ke DPP me usse kitna percent aaye, aur uske andar Basic / Moderate / Advance / Olympiad kitna. Hamari taraf se kuch bhara ya fixed nahi — har box khaali hai, tum bharoge. Khaali ya 0% matlab woh hissa nahi aayega.")}</p>
      </div>

      {topics.length === 0 && (
        <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-4">
          <p className="font-bold">{L(
            `No chapter added for Class ${cls} yet. First add your chapter in Teaching — it will come here by itself.`,
            `Class ${cls} me abhi koi chapter add nahi hai. Pehle Teaching me apna chapter add karo — woh yahan khud aa jayega.`)}</p>
          <button type="button" className="btn-primary mt-3 px-5 py-3 font-black" onClick={props.onGoTeaching}>
            {L("Go to Teaching — add chapter", "Teaching me jao — chapter add karo")}</button>
        </div>
      )}

      {rows.map((r, i) => {
        const levelTotal = LEVEL_KEYS.reduce((a, k) => a + r.levelPct[k], 0);
        const levelCounts = totalPct === 100 && topicCounts[i] > 0
          ? allocate(topicCounts[i], LEVEL_KEYS.map((k) => r.levelPct[k])) : LEVEL_KEYS.map(() => 0);
        return (
          <div key={r.topic.id} className="rounded-2xl border-2 p-3"
            style={{ borderColor: r.pct > 0 ? "#FFD93D" : "#DCE6F5",
                     background: r.pct > 0 ? "#FFFBEA" : "#fff" }}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="min-w-[150px] flex-1 break-words text-lg font-black text-brand">{r.topic.name}</span>
              <span className={`badge ${r.topic.status === "completed" ? "bg-green-200" : "bg-amber-200"}`}>
                {r.topic.status === "completed" ? L("Completed", "Completed (padha diya)") : L("Ongoing", "Ongoing (chal raha hai)")}</span>
              <label className="flex items-center gap-1 font-black">
                {pctInput(r.entry.pct, (n) => setEntry(r.topic.id, { pct: n }),
                  `${r.topic.name} percentage`)}%
              </label>
            </div>
            {r.match
              ? <p className="mt-1 text-sm font-semibold text-slate-600">
                  {L("Questions from", "Sawal isse banenge")}: {r.match.matchedName}
                  {totalPct === 100 && r.pct > 0 && <> · ≈ {topicCounts[i]} {L("questions", "sawal")}</>}</p>
              : <p className="mt-1 text-sm font-bold text-red-700">{L(
                  "Questions for this chapter are not in the bank yet. Send its class photo from Teaching — questions will be made from the photo.",
                  "Is chapter ke sawal abhi bank me nahi hain. Teaching se iski class photo bhejo — photo dekhkar sawal banenge.")}</p>}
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
                <p className={`mt-2 font-black ${levelTotal === 100 ? "text-green-700" : (r.pct > 0 || levelTotal > 0) ? "text-red-700" : "text-slate-500"}`}>
                  {L("Level total", "Level kul")}: {levelTotal}% / 100%
                  {levelTotal !== 100 && (r.pct > 0 || levelTotal > 0) && L(" — make it 100", " — 100 karo")}</p>
            </div>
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
          {L("4. How many questions?", "4. Kitne sawal?")} <span className="text-2xl">{safeCount}</span></p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {[20, 25, 30, 32, 40, 50, 100].map((n) => (
            <button key={n} type="button" onClick={() => props.onCountChange(n)} aria-pressed={safeCount === n}
              className={safeCount === n ? "btn-primary min-h-[48px] px-4 text-lg font-black" : "btn-ghost min-h-[48px] px-4 text-lg font-black"}>{n}</button>
          ))}
          <label className="flex items-center gap-2 font-bold">{L("Own number:", "Apna number:")}
            <input type="number" min={5} max={100} value={props.count}
              aria-label={L("Own question count", "Apna sawal number")}
              className="input w-24 text-lg font-black"
              onChange={(e) => props.onCountChange(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
              onBlur={(e) => props.onCountChange(Math.min(100, Math.max(5, Math.round(Number(e.target.value)) || 30)))} />
          </label>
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
        {props.paperType === "test" && <>
          <label className="font-semibold">{L("Maximum marks", "Kul marks")}
            <input type="number" min={1} max={200} className="input mt-1" value={props.testMarks}
              onChange={(e) => props.onTestMarks(Math.max(1, Math.round(Number(e.target.value)) || 50))} /></label>
          <label className="font-semibold">{L("Time (minutes)", "Time (minute)")}
            <input type="number" min={5} max={300} className="input mt-1" value={props.testMinutes}
              onChange={(e) => props.onTestMinutes(Math.max(5, Math.round(Number(e.target.value)) || 60))} /></label>
        </>}
        <label className="font-semibold">{L("MCQ questions (rest pen-solve)", "MCQ sawal (baaki pen-solve)")}
          <input type="number" min={0} max={100} className="input mt-1" value={props.mcqCount}
            onChange={(e) => props.onMcqCount(Math.min(100, Math.max(0, Math.round(Number(e.target.value)) || 0)))} />
          <span className="text-sm font-normal text-slate-500">{L("0 = all subjective", "0 = sab likhne wale")}</span></label>
      </div>

      {error && <p role="alert" className="rounded-2xl border-2 border-red-500 bg-red-50 p-3 font-bold text-red-800">{error}</p>}

      <button type="button" disabled={props.busy} onClick={generate} aria-live="polite"
        className="btn-gold w-full py-4 text-xl font-black">
        {props.busy ? `⏳ ${L("Building your DPP… please wait", "Tumhara DPP ban raha hai… thoda ruko")}`
          : `✎ ${props.paperType === "test" ? L("Generate Test Paper", "Test Paper Generate karo") : L("Generate DPP", "DPP Generate karo")} — Class ${cls} · ${safeCount} ${L("questions", "sawal")}`}
      </button>
    </div>
  );
}
