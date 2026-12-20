"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CHAPTERS, DPP_CHAPTERS, RD10_CHAPTERS, chapterById, chaptersForClass } from "@/lib/syllabus";
import { DEFAULT_CONFIG, DIFFICULTY_LABELS, PROGRESS_LABELS, type Difficulty, type Dpp, type DppConfig, type DppType, type ProgressStatus, type Question, type QuestionStatus, type Role } from "@/lib/types";
import { loadState, saveState, uid, type AppState, emptyState } from "@/lib/store";
import { tr, type Lang } from "@/lib/i18n";
import { PrintPaper } from "@/components/PrintPaper";
import { rotateDirections } from "@/lib/direction";
import dynamic from "next/dynamic";
import type { SessionInfo } from "@/lib/db";
import type { FeedbackRow } from "@/lib/feedback";
// Talk Me chat is heavy and not needed for first paint / DPP download:
// load it as a separate chunk after the page is interactive.
const FeedbackAssistant = dynamic(
  () => import("@/components/FeedbackAssistant").then((m) => m.FeedbackAssistant),
  { ssr: false },
);
// Database (Supabase) code also loads lazily — guest DPP flow must open
// fast on a phone even before/without any login code downloading.
const loadDb = () => import("@/lib/db");

type Tab = "home" | "progress" | "builder" | "bank" | "schedule" | "practice" | "results" | "print" | "feedback" | "download" | "students";
const STATUS_COLOR: Record<QuestionStatus, string> = {
  generated: "bg-slate-200", approved: "bg-green-200", used: "bg-blue-200",
  rejected: "bg-red-200", quarantined: "bg-amber-200", archived: "bg-slate-300",
};

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const L = (en: string, wa: string) => (lang === "en" ? en : wa);
  // Normal insaan ke liye simple error — technical table/database naam kabhi nahi.
  const friendlyError = (e: unknown) => {
    const raw = e instanceof Error ? e.message : String(e);
    if (/permission|table|database|supabase|rls|policy|relation|column|schema/i.test(raw))
      return L("Record could not be saved right now. Your DPP is still ready to download.",
               "Record abhi save nahi ho paya. Tumhara DPP download ke liye taiyaar hai.");
    if (/fetch|network|internet|abort|timeout/i.test(raw))
      return L("Internet is slow. Please try once more.", "Internet slow hai. Ek baar phir try karo.");
    return L("Something stopped. Please try once more.", "Kuch ruk gaya. Ek baar phir try karo.");
  };
  const [tab, setTab] = useState<Tab>("home");
  const [state, setState] = useState<AppState>(emptyState);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState("");
  // builder
  const [dppType, setDppType] = useState<DppType>("topic");
  const [selChapters, setSelChapters] = useState<string[]>(["rd10-01"]);
  const [selChapter, setSelChapter] = useState("rd10-01");
  const [selTopic, setSelTopic] = useState("all"); // "all" = whole chapter
  const [difficultyPreset, setDifficultyPreset] = useState("medium");
  const [config, setConfig] = useState<DppConfig>(DEFAULT_CONFIG);
  const [busy, setBusy] = useState(false);
  const [genBusy, setGenBusy] = useState(false);
  const [justGeneratedId, setJustGeneratedId] = useState("");
  const [readyBarDismissed, setReadyBarDismissed] = useState(false);
  const readyRef = useRef<HTMLDivElement | null>(null);
  const downloadRef = useRef<HTMLElement | null>(null);
  const [pdfBusy, setPdfBusy] = useState<"dpp" | "key" | "">("");
  // ONE-TAP flow overlay: level dabate hi DPP bane aur PDF download ho.
  // Har step bade aksharon me dikhe; fail ho to saaf message + retry.
  // Chupchaap fail kabhi nahi (phone par yahi dikkat thi).
  type FlowStage = "generating" | "pdf" | "done" | "error";
  const [flow, setFlow] = useState<{ stage: FlowStage; title: string; detail?: string;
    fallbackUrl?: string; fallbackName?: string } | null>(null);
  const flowRetryRef = useRef<(() => void) | null>(null);
  // DPP bante hi pura alag download page: bada button, kahin chhupa nahi.
  const [lastMade, setLastMade] = useState<{ dpp: Dpp; questions: Question[];
    chapterId: string; level: string; fallbackUrl?: string; fallbackName?: string;
    pdfInfo?: string; pdfError?: string; recordNote?: string } | null>(null);
  const flowUrlRef = useRef("");
  const [revisionMix, setRevisionMix] = useState(true); // 24 current + 6 previous (of 30)
  // Teacher controls (Talk Me demands): language, MCQ split, pages,
  // Test Paper, 50-50 mix, logo/watermark. Saved on this device.
  const [qLang, setQLang] = useState<"hi" | "en">("hi");
  const [paperType, setPaperType] = useState<"dpp" | "test">("dpp");
  const [mcqCount, setMcqCount] = useState(0);
  const [targetPages, setTargetPages] = useState(0); // 0 = auto
  const [testMarks, setTestMarks] = useState(50);
  const [testMinutes, setTestMinutes] = useState(60);
  const [mix5050, setMix5050] = useState(false);
  const [logoDataUrl, setLogoDataUrl] = useState("");
  const [watermark, setWatermark] = useState("");
  const [instituteName, setInstituteName] = useState("");
  const [selClass, setSelClass] = useState<number | null>(null);
  const [builderClass, setBuilderClass] = useState(10); // Get form: Class 3-10
  const [progressClass, setProgressClass] = useState(6); // Teaching: RD Sharma Class 6-10
  const [homeCount, setHomeCount] = useState(30);
  const [marksText, setMarksText] = useState("Rahul, 42\nPriya, 48\nAmit, 35");
  const [marksTotal, setMarksTotal] = useState(50);
  const [customTopicName, setCustomTopicName] = useState("");
  const [customTopics, setCustomTopics] = useState<{ name: string; weight: number }[]>([]);
  const [sessionStart, setSessionStart] = useState(4); // April
  const [sessionEnd, setSessionEnd] = useState(3); // March
  useEffect(() => {
    try {
      const raw = localStorage.getItem("dpp-teacher-settings");
      if (raw) { const x = JSON.parse(raw);
        if (x.qLang) setQLang(x.qLang); if (x.logoDataUrl) setLogoDataUrl(x.logoDataUrl);
        if (x.watermark) setWatermark(x.watermark); if (x.instituteName) setInstituteName(x.instituteName); if (x.customTopics) setCustomTopics(x.customTopics); if (x.sessionStart) setSessionStart(x.sessionStart); if (x.sessionEnd) setSessionEnd(x.sessionEnd); if (x.homeCount) setHomeCount(Math.min(100,Math.max(5,x.homeCount))); if (x.builderClass>=3&&x.builderClass<=10) setBuilderClass(x.builderClass);
      }
    } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    try { localStorage.setItem("dpp-teacher-settings",
      JSON.stringify({ qLang, logoDataUrl, watermark, instituteName, customTopics, sessionStart, sessionEnd, homeCount, builderClass })); } catch { /* quota */ }
  }, [qLang, logoDataUrl, watermark, instituteName, customTopics, sessionStart, sessionEnd, homeCount, builderClass]);
  const paperOptions = { language: qLang, paperType, testMarks, testMinutes,
    targetPages: targetPages || undefined, logoDataUrl: logoDataUrl || undefined,
    watermark: watermark || undefined, instituteName: instituteName || undefined };
  const chaptersOfClass = (cls: number) => cls === 10 ? RD10_CHAPTERS : chaptersForClass(cls);
  // Form me bhari cheezein paper header par: class, chapter, level.
  const metaForDpp = (dpp?: Dpp | null) => {
    if (!dpp) return {};
    const first = chapterById(dpp.chapterIds[0]);
    const level = dpp.title.match(/\(([^()]+)\)\s*$/)?.[1];
    return { classNo: first?.classNo ?? 10,
      chapterLabel: dpp.chapterIds.map((id) => chapterById(id)?.nameEn).filter(Boolean).join(", "),
      levelLabel: level };
  };
  // Saved class load ho to chapter bhi usi class ka ho — mixing nahi.
  useEffect(() => {
    if ((chapterById(selChapter)?.classNo ?? 10) !== builderClass) {
      const first = chaptersOfClass(builderClass)[0];
      if (first) { setSelChapter(first.id); setSelChapters([first.id]); setSelTopic("all"); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [builderClass]);
  const [printDppId, setPrintDppId] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [bankFilter, setBankFilter] = useState<string>("all");
  const [schedDays, setSchedDays] = useState(7);
  // student
  const [studentName, setStudentName] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState<Record<string, { answer: string; solutionHi: string }>>({});
  // PERMISSION SYSTEM (Manish order 20 Dec 2026):
  //  guest   = sirf demo/home, Answer Key/record/DPP banana nahi.
  //  pending = account bana, teacher ki permission baki (join code/approve).
  //  student = approved student: published DPP practice + apna result.
  //  teacher = sirf founder account: DPP banana, Answer Key, record, sab.
  // Supabase configured na ho (local demo) tabhi purana local teacher mode.
  const remote = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const guest = !session;
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [authName, setAuthName] = useState("");
  const [authJoinCode, setAuthJoinCode] = useState("");
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [studentProfiles, setStudentProfiles] = useState<{ id: string; displayName: string; status: string; createdAt: string }[]>([]);
  const [teacherJoinCode, setTeacherJoinCode] = useState("");
  const [newJoinCode, setNewJoinCode] = useState("");
  // Feedback: anyone can send via Website Assistant; only logged-in teacher reads.
  const [feedbackList, setFeedbackList] = useState<FeedbackRow[]>([]);
  const [feedbackError, setFeedbackError] = useState("");

  useEffect(() => {
    // Guest ko record nahi dikhega: remote mode me state khaali shuru hoga,
    // login ke baad hi usi ka data aayega. Local demo (no Supabase) purana.
    setState(remote ? emptyState : loadState()); setReady(true);
    if (!remote) return;
    let alive = true;
    let lastUserId: string | null | undefined = undefined;
    let off = () => {};
    const refresh = async () => {
      try {
        const db = await loadDb();
        const sess = await db.currentSession();
        if (!alive) return;
        // Skip repeat auth events (token refresh etc.) for the same user so
        // guest work / current tab is never reset under the user's feet.
        const uidNow = sess?.user.id ?? null;
        if (uidNow === lastUserId) return;
        const wasLoggedIn = lastUserId !== undefined && lastUserId !== null;
        lastUserId = uidNow;
        setSession(sess);
        if (sess) {
          setShowAuth(false);
          setTab("home");
          setState(await db.loadRemoteState(sess));
          if (sess.role === "student" && sess.status !== "approved")
            setMsg(L("Your account is ready. Teacher permission is still pending — enter the join code your teacher gave you, or wait for approval.",
                     "Account ban gaya hai. Teacher ki permission abhi baki hai — teacher ka diya join code daalo, ya approval ka intezaar karo."));
        } else if (wasLoggedIn) {
          // Logout: wapas guest demo, record saaf.
          setTab("home"); setState(emptyState); setLastMade(null);
        }
      } catch (e) { if (alive) setMsg(L("Record could not be loaded — the website still works, DPP download will work.","Record load nahi ho paya — website chalegi, DPP download hoga.")); }
    };
    refresh();
    loadDb().then((db) => { if (alive) off = db.onAuthChange(refresh); }).catch(() => {});
    return () => { alive = false; off(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (ready && !remote) saveState(state); }, [state, ready, remote]);

  async function doAuth() {
    setBusy(true); setMsg("");
    try {
      if (authMode === "signup") {
        const r = await (await loadDb()).signUp(authEmail.trim(), authPass, authName.trim(), authJoinCode);
        setMsg(r.needsEmailConfirm
          ? L("Account created — open the confirm link sent to your email, then login.","Account ban gaya — email par confirm link gaya hai, use kholkar phir login karo.")
          : r.approved
            ? L("Account created and join code accepted — welcome!","Account ban gaya aur join code chal gaya — swagat hai!")
            : L("Account created. Teacher permission is pending — enter the join code or wait for approval.","Account ban gaya. Teacher ki permission baki hai — join code daalo ya approval ka intezaar karo."));
      } else await (await loadDb()).signIn(authEmail.trim(), authPass);
    } catch (e) { setMsg(L(`Login failed: ${e instanceof Error ? e.message : String(e)}`,`Login nahi hua: ${e instanceof Error ? e.message : String(e)}`)); }
    setBusy(false);
  }
  const update = (fn: (s: AppState) => AppState) => setState((s) => fn(structuredClone(s)));

  const access: "guest" | "pending" | "student" | "teacher" = !remote ? "teacher"
    : !session ? "guest"
    : session.role === "teacher" ? "teacher"
    : session.status === "approved" ? "student" : "pending";
  const isTeacher = access === "teacher";
  const isTeacherSession = isTeacher;
  useEffect(() => {
    if (tab !== "students" || !isTeacher || !remote) return;
    let alive = true;
    loadDb().then(async (db) => {
      const [list, code] = await Promise.all([
        db.listStudentProfiles().catch(() => []),
        db.getJoinCode().catch(() => ""),
      ]);
      if (alive) { setStudentProfiles(list); setTeacherJoinCode(code); }
    }).catch(() => {});
    return () => { alive = false; };
  }, [tab, isTeacher, remote]);
  const requireLogin = () => {
    setShowAuth(true); setTab("home");
    setMsg(access === "pending"
      ? L("Teacher permission is pending — enter the join code below.","Teacher ki permission baki hai — neeche join code daalo.")
      : L("Please login first. DPP banana sirf teacher ke liye hai; student ko teacher ki permission chahiye.",
          "Pehle login karo. DPP banana sirf teacher ke liye hai; student ko teacher ki permission chahiye."));
    window.scrollTo({ top: 0 });
  };
  useEffect(() => {
    if (tab !== "feedback" || !isTeacherSession) return;
    let alive = true;
    import("@/lib/feedback").then((m) => m.listFeedback())
      .then((rows) => { if (alive) { setFeedbackList(rows); setFeedbackError(""); } })
      .catch((e) => { if (alive) setFeedbackError(String(e)); });
    return () => { alive = false; };
  }, [tab, isTeacherSession]);

  const completedChapters = useMemo(() => DPP_CHAPTERS.filter((c) =>
    c.topics.some((t) => ["completed", "revision"].includes(state.progress[t.id] ?? "not_started"))).map((c) => c.id),
    [state.progress]);
  const published = state.dpps.filter((d) => d.published);
  const printDpp = state.dpps.find((d) => d.id === printDppId) ?? state.dpps[state.dpps.length - 1];
  const printQuestions = printDpp ? printDpp.questionIds.map((id) => state.bank.find((q) => q.id === id)).filter(Boolean) as Question[] : [];
  const justGeneratedDpp = state.dpps.find((d) => d.id === justGeneratedId);
  const justGeneratedQuestions = justGeneratedDpp
    ? justGeneratedDpp.questionIds.map((id) => state.bank.find((q) => q.id === id)).filter(Boolean) as Question[] : [];
  // After Generate, take the user straight to the ready/download section —
  // on a phone it was below the fold, so users could not tell the DPP was made.
  useEffect(() => {
    if (!justGeneratedId || tab !== "print") return;
    const go = () => {
      // Instant (not smooth): on a slow phone smooth-scroll can be
      // interrupted and the download button stays below the fold.
      readyRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
      window.scrollTo({ top: 0, behavior: "auto" });
    };
    const timers = [0, 120, 400].map((ms) => setTimeout(go, ms));
    return () => timers.forEach(clearTimeout);
  }, [justGeneratedId, tab, state.dpps.length]);

  // Download page khulte hi bada button screen par laao — header ke
  // neeche chhupa na rahe, naya insaan turant dekhe.
  useEffect(() => {
    if (tab !== "download") return;
    const timers = [0, 120, 400].map((ms) => setTimeout(
      () => downloadRef.current?.scrollIntoView({ behavior: "auto", block: "start" }), ms));
    return () => timers.forEach(clearTimeout);
  }, [tab, lastMade?.dpp.id]);

  async function generate(weekly = false, over?: { chapterId: string; level: string }):
    Promise<{ dpp: Dpp; questions: Question[]; recordNote?: string } | null> {
    if (!isTeacher) { requireLogin(); return null; }
    const effChapter = over?.chapterId ?? selChapter;
    const effLevel = over?.level ?? difficultyPreset;
    const effConfig: DppConfig = over
      ? { ...config, count: homeCount, distribution: DIFFICULTY_PRESETS[over.level], language: qLang, paperType: "dpp", mcqCount: 0 }
      : { ...config, language: qLang, paperType, mcqCount, testMarks, testMinutes,
          targetPages: targetPages || undefined };
    // Every chapter and every topic can make a DPP (teacher free hand):
    // whole-chapter = NCERT common-core topics; an explicitly chosen topic
    // (incl. Bihar-book-only / Enrichment / Constructions) always works.
    // Home one-tap hamesha 30 default; builder me teacher 5-100 apne man se.
    const safeCount = over ? Math.min(100, Math.max(5, Math.round(homeCount) || 30)) : Number.isFinite(config.count)
      ? Math.min(100, Math.max(5, Math.round(config.count))) : 30;
    if (!over && safeCount !== config.count) setConfig({ ...config, count: safeCount });
    setBusy(true); setGenBusy(true); setJustGeneratedId(""); setReadyBarDismissed(false); setMsg("");
    const effClass = chapterById(effChapter)?.classNo ?? 10;
    const classChapters = chaptersOfClass(effClass);
    const selIdx = classChapters.findIndex((c) => c.id === effChapter);
    const previousChapters = classChapters.slice(0, Math.max(0, selIdx)).map((c) => c.id);
    const completedSameClass = completedChapters.filter((id) => (chapterById(id)?.classNo ?? 10) === effClass);
    const weeklyChapters = completedSameClass.length ? completedSameClass
      : classChapters.slice(0, selIdx + 1).map((c) => c.id);
    const chapterIds = weekly ? weeklyChapters
      : over ? [effChapter]
      : dppType === "topic" ? [selChapter]
      : dppType === "revision" ? (completedSameClass.length ? completedSameClass : [selChapter])
      : [...new Set([selChapter, ...completedSameClass])];
    const topicIds = !weekly && !over && dppType === "topic" && selTopic !== "all" ? [selTopic] : undefined;
    const topicName = topicIds ? chapterById(selChapter)?.topics.find((t) => t.id === selTopic)?.nameEn : undefined;
    const levelName = weekly ? "Weekly Test"
      : { basic: "Basic", medium: "Medium", advance: "Advance", mixed: "Mixed", olympiad: "Olympiad/IIT" }[effLevel] ?? "Medium";
    const dppTitle = weekly
      ? `Class ${effClass} Maths — Weekly Test — ${weeklyChapters.map((id) => chapterById(id)?.nameEn).join(", ")}`
      : `Class ${effClass} Maths — ` + (topicName
        ? `${chapterById(effChapter)?.nameEn} — ${topicName}`
        : chapterIds.map((id) => chapterById(id)?.nameEn).join(", ")) + ` (${levelName})`;
    // Specific topic chosen => ONLY that topic. Revision mix would silently
    // add other chapters' questions ("other topic" confusion in feedback),
    // so it applies only to whole-chapter DPPs.
    const completedOthers = completedSameClass.filter((id) => id !== effChapter);
    const use5050 = mix5050 && !weekly && !over && selTopic === "all" && completedOthers.length > 0;
    const useRevisionMix = !use5050 && revisionMix && !weekly && (over ? true : dppType === "topic" && selTopic === "all") && previousChapters.length > 0;
    const revisionCount = use5050 ? Math.floor(safeCount / 2)
      : useRevisionMix ? Math.round(safeCount * 0.2) : 0; // 6 of 30
    const mainCount = safeCount - revisionCount;
    try {
      const fetchGen = async (chIds: string[], count: number, bank: Question[], tIds?: string[]) => {
        // Timeout + ek auto-retry: phone network atke to DPP chupchaap
        // fail na ho, ya to bane ya saaf error mile.
        let lastErr: unknown = null;
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 30000);
            const res = await fetch("/api/generate", { method: "POST", signal: ctrl.signal,
              headers: { "Content-Type": "application/json",
                ...(session?.accessToken ? { Authorization: `Bearer ${session.accessToken}` } : {}) },
              body: JSON.stringify({ chapterIds: chIds, topicIds: tIds,
                config: { ...effConfig, count,
                  mcqCount: Math.min(count, Math.round((effConfig.mcqCount ?? 0) * count / Math.max(1, safeCount))) },
              // Slim bank: duplicate check needs only these fields. Sending the
              // whole year bank (answers/solutions) made Generate slow on phone.
              bank: bank.map((q) => ({ id: q.id, textHi: q.textHi, topicId: q.topicId, fingerprint: q.fingerprint, structuralKey: q.structuralKey })) }) });
            clearTimeout(timer);
            if (!res.ok) throw new Error(`Server jawab nahi de raha (${res.status})`);
            return await res.json();
          } catch (e) { lastErr = e; }
        }
        throw lastErr instanceof Error && lastErr.name === "AbortError"
          ? new Error(L("Internet slow hai — DPP banne me zyada time laga.","Internet slow hai — DPP banne me zyada time laga."))
          : lastErr;
      };
      const data = await fetchGen(chapterIds, mainCount, state.bank, topicIds);
      let fresh: Question[] = data.questions ?? [];
      let message: string = data.message ?? "";
      if (revisionCount > 0) {
        // Revision mix: previous chapters, new numbers, never repeat.
        const rev = await fetchGen(use5050 ? completedOthers : previousChapters, revisionCount, [...state.bank, ...fresh]);
        fresh = [...fresh, ...(rev.questions ?? [])];
        message += use5050
          ? L(` 50-50 mix: ${safeCount - revisionCount} current + ${revisionCount} completed-topic questions.`,
              ` 50-50 mix: ${safeCount - revisionCount} abhi wale + ${revisionCount} pure hue topic ke sawal.`)
          : L(` Includes ${revisionCount} revision questions from previous chapters.`,
              ` Isme pichle chapters ke ${revisionCount} revision sawal bhi hain.`);
      }
      // Order easy -> hard inside the DPP; Mixed is shuffled on purpose.
      // Easy->hard + direction rotation: lagatar do sawal same thinking
      // direction ke nahi, bachcha har baar alag method use kare.
      const approvedSorted = effLevel === "mixed" && !weekly
        ? rotateDirections(fresh.filter((q) => q.status === "approved")
            .map((q) => ({ ...q, difficulty: 3 as Question["difficulty"] })))
            .map((q, i, arr) => fresh.filter((x) => x.status === "approved")
              .find((x) => x.id === q.id) ?? arr[i])
        : rotateDirections(fresh.filter((q) => q.status === "approved"));
      fresh = [...approvedSorted, ...fresh.filter((q) => q.status !== "approved")];
      const approved = approvedSorted;
      // Never present a partial DPP as "ready": if the full count did not
      // generate, no DPP is created/saved and the teacher stays on the
      // builder with a clear message (old questions never repeat silently).
      if (approved.length < safeCount) {
        setMsg(L(`Only ${approved.length} of ${safeCount} new questions could be made — no DPP was created, and old questions were not repeated. Try another level/topic, or fewer questions.`,
          `Sirf ${approved.length}/${safeCount} naye sawal ban paye — DPP nahi bana, purana sawal repeat nahi kiya gaya. Dusra level/topic try karo, ya sawal kam rakho.`));
        setBusy(false); setGenBusy(false); return null;
      }
      // DB record save kabhi DPP/PDF download block nahi karega:
      // save fail ho to bhi neeche local DPP bankar download page milega,
      // sirf chhota note dikhega ki record save nahi hua.
      let recordNote = "";
      if (remote && session) {
        try {
          const saved = await (await loadDb()).saveGeneratedDpp({
            fresh, title: dppTitle,
            type: weekly ? "revision" : dppType, chapterIds, topicIds: topicIds ?? [], config: { ...effConfig, count: safeCount }, userId: session.user.id });
          if (saved.dpp) {
            update((s) => { s.bank.push(...saved.savedQuestions); s.dpps.push(saved.dpp!); return s; });
            setMsg(message
              + (saved.skippedDuplicates ? L(` ${saved.skippedDuplicates} duplicate questions were already in the bank and were skipped.`,` ${saved.skippedDuplicates} duplicate sawal bank me pehle se the, chhod diye gaye.`) : "")
              + (fresh.some((q) => q.status === "quarantined")
                ? L(" Some questions stopped in checking — teacher, please review them in the Question Bank."," Kuch sawal check me ruke — Sawal Bank me dekhkar teacher faisla karein.") : ""));
            setPrintDppId(saved.dpp.id); setJustGeneratedId(saved.dpp.id);
            setBusy(false); setGenBusy(false);
            setLastMade({ dpp: saved.dpp, questions: approved, chapterId: effChapter, level: effLevel });
            if (!over) setTab("download");
            return { dpp: saved.dpp, questions: approved };
          }
          recordNote = L("Your PDF is ready below.",
                         "Note: record save nahi ho paya, lekin tumhara DPP PDF neeche taiyaar hai.");
        } catch (saveErr) {
          console.warn("DPP record save failed, download continues", saveErr);
          recordNote = L("Your PDF is ready below.",
                         "Note: record save nahi ho paya, lekin tumhara DPP PDF neeche taiyaar hai.");
        }
      }
      const newDppId = uid("dpp");
      const newDpp: Dpp = { id: newDppId, title: dppTitle,
        type: weekly ? "revision" : dppType, chapterIds, topicIds: topicIds ?? [], questionIds: approved.map((q) => q.id),
        scheduledFor: new Date().toISOString().slice(0, 10), published: false,
        createdAt: new Date().toISOString(), config: { ...effConfig, count: safeCount } };
      update((s) => {
        s.bank.push(...fresh);
        if (approved.length) {
          const dpp = newDpp;
          s.dpps.push(dpp);
          // No-repeat: used questions leave the eligible pool forever; history retained.
          s.bank = s.bank.map((q) => approved.some((a) => a.id === q.id)
            ? { ...q, status: "used" as QuestionStatus, usedInDppIds: [...q.usedInDppIds, dpp.id] } : q);
        }
        return s;
      });
      setMsg(message + (recordNote ? ` ${recordNote}` : "") + (fresh.some((q) => q.status === "quarantined")
        ? L(" Some questions stopped in checking — teacher, please review them in the Question Bank."," Kuch sawal check me ruke — Sawal Bank me dekhkar teacher faisla karein.") : ""));
      if (approved.length) { setPrintDppId(newDppId); setJustGeneratedId(newDppId); }
      if (approved.length) setLastMade({ dpp: newDpp, questions: approved, chapterId: effChapter, level: effLevel, recordNote: recordNote || undefined });
      if (!over) setTab("download");
      setBusy(false); setGenBusy(false);
      return approved.length ? { dpp: newDpp, questions: approved, recordNote: recordNote || undefined } : null;
    } catch (e) {
      setMsg(friendlyError(e));
      setBusy(false); setGenBusy(false);
      if (over) throw new Error(friendlyError(e)); // one-tap overlay simple error + retry
      return null;
    }
  }

  // PDF banao + download trigger karo. Overlay har step dikhata hai;
  // fail ho to saaf message + "Dobara try karo" (sirf PDF dobara,
  // naya DPP nahi banta). Auto-download na chale to fallback link
  // overlay me bada dikhta hai — user wahi dabakar PDF le le.
  async function makeAndDownloadPdf(title: string, qs: Question[], answerKey: boolean, meta: { classNo?: number; chapterLabel?: string; levelLabel?: string } = {}) {
    setFlow({ stage: "pdf", title });
    const pdf = await import("@/lib/pdf");
    const result = await pdf.buildDppPdf({
      title, questions: qs, answerKey, ...paperOptions, ...meta,
      filename: pdf.dppPdfFilename(title, answerKey, paperType),
    });
    if (flowUrlRef.current) URL.revokeObjectURL(flowUrlRef.current);
    const url = pdf.triggerPdfDownload(result);
    flowUrlRef.current = url;
    setFlow({ stage: "done", title,
      detail: `${result.pages} page · ${(result.size / 1024 / 1024).toFixed(1)} MB`,
      fallbackUrl: url, fallbackName: result.filename });
    return { ...result, url };
  }

  async function downloadPdf(answerKey: boolean, dpp = printDpp) {
    if (!isTeacher) { requireLogin(); return; }
    const qs = dpp ? dpp.questionIds.map((id) => state.bank.find((q) => q.id === id)).filter(Boolean) as Question[] : [];
    if (!dpp || !qs.length) {
      setFlow({ stage: "error", title: dpp?.title ?? "DPP",
        detail: L("This DPP has no questions — make a new DPP from Home.","Is DPP me sawal nahi hain — Home se naya DPP banao.") });
      flowRetryRef.current = () => { setFlow(null); setTab("home"); };
      return;
    }
    if (qs.length !== dpp.questionIds.length) {
      setFlow({ stage: "error", title: dpp.title,
        detail: L(`This DPP's record is incomplete (${qs.length}/${dpp.questionIds.length} questions) — PDF was not made, so a partial paper never goes to students. Make a new DPP from Home.`,
          `Is DPP ka record adhoora hai (${qs.length}/${dpp.questionIds.length} sawal) — PDF nahi bana, taaki aadha paper students tak na jaye. Home se naya DPP banao.`) });
      flowRetryRef.current = () => { setFlow(null); setTab("home"); };
      return;
    }
    setPdfBusy(answerKey ? "key" : "dpp"); setMsg("");
    try {
      await makeAndDownloadPdf(dpp.title, qs, answerKey, metaForDpp(dpp));
      setMsg(answerKey
        ? L("Answer Key PDF downloaded — keep it with the teacher, do not give it to students.","Answer Key PDF download ho gaya — ye teacher ke paas rakho, students ko mat do.")
        : L("DPP PDF downloaded. Send it to students or print it.","DPP PDF download ho gaya. Students ko bhej do ya print kar lo."));
    } catch (e) {
      setFlow({ stage: "error", title: dpp.title,
        detail: friendlyError(e) });
      flowRetryRef.current = () => { void downloadPdf(answerKey, dpp); };
    }
    setPdfBusy("");
  }

  // ONE-TAP: Home par chapter ke saamne level dabao — DPP bane aur PDF
  // apne aap download ho. Beech me builder/Generate/Download ke step nahi.
  async function oneTapDpp(chapterId: string, level: string) {
    if (busy || pdfBusy) return;
    const chName = chapterById(chapterId)?.nameEn ?? chapterId;
    const lvName = { basic: "Basic", medium: "Medium", advance: "Advance", mixed: "Mixed", olympiad: "Olympiad/IIT" }[level] ?? level;
    const title = `${chName} (${lvName})`;
    if (!isTeacher) { requireLogin(); return; }
    setSelChapter(chapterId); setSelChapters([chapterId]); setBuilderClass(chapterById(chapterId)?.classNo ?? 10);
    setSelTopic("all"); setDifficultyPreset(level);
    setConfig({ ...config, distribution: DIFFICULTY_PRESETS[level] });
    setFlow({ stage: "generating", title });
    flowRetryRef.current = () => { void oneTapDpp(chapterId, level); };
    try {
      const made = await generate(false, { chapterId, level });
      if (!made) {
        setFlow({ stage: "error", title,
          detail: L("New questions could not be made for this level — old questions were not repeated. Try another level.",
                    "Is level ke naye sawal nahi ban paye — purana sawal repeat nahi kiya gaya. Dusra level try karo.") });
        return;
      }
      setPdfBusy("dpp");
      try {
        const res = await makeAndDownloadPdf(made.dpp.title, made.questions, false, metaForDpp(made.dpp));
        setLastMade({ dpp: made.dpp, questions: made.questions, chapterId, level, recordNote: made.recordNote,
          fallbackUrl: res.url, fallbackName: res.filename,
          pdfInfo: `${res.pages} page · ${(res.size / 1024 / 1024).toFixed(1)} MB` });
        setFlow(null); setTab("download"); window.scrollTo({ top: 0 });
      } catch (e) {
        setLastMade({ dpp: made.dpp, questions: made.questions, chapterId, level, recordNote: made.recordNote,
          pdfError: friendlyError(e) });
        setFlow(null); setTab("download"); window.scrollTo({ top: 0 });
      }
      setPdfBusy("");
    } catch (e) {
      setFlow({ stage: "error", title,
        detail: friendlyError(e) });
    }
  }

  // Download page ka bada button: PDF banao/download karo, fail ho to
  // wahi page par saaf error + dobara wahi bada button.
  async function downloadLastMade(answerKey: boolean) {
    if (!isTeacher) { requireLogin(); return; }
    if (!lastMade || pdfBusy) return;
    setPdfBusy(answerKey ? "key" : "dpp");
    try {
      const res = await makeAndDownloadPdf(lastMade.dpp.title, lastMade.questions, answerKey, metaForDpp(lastMade.dpp));
      if (!answerKey) setLastMade({ ...lastMade, fallbackUrl: res.url, fallbackName: res.filename,
        pdfInfo: `${res.pages} page · ${(res.size / 1024 / 1024).toFixed(1)} MB`, pdfError: undefined });
      setFlow(null); setTab("download");
    } catch (e) {
      setFlow(null);
      setLastMade({ ...lastMade, pdfError: friendlyError(e) });
    }
    setPdfBusy("");
  }

  // Every chapter has DPP at 3 levels + Mixed (all levels together).
  const DIFFICULTY_PRESETS: Record<string, Record<Difficulty, number>> = {
    // Institute level mix: Basic 70/30, Medium 30/50/20, Advance 20/80,
    // Mixed = equal thirds (10+10+10 of 30), shuffled.
    basic: { 1: 70, 2: 30, 3: 0, 4: 0, 5: 0 },
    medium: { 1: 30, 2: 0, 3: 50, 4: 20, 5: 0 },
    advance: { 1: 0, 2: 0, 3: 20, 4: 50, 5: 30 },
    mixed: { 1: 17, 2: 16, 3: 34, 4: 17, 5: 16 },
    olympiad: { 1: 0, 2: 0, 3: 20, 4: 40, 5: 40 },
  };
  const LEVEL_LABEL: Record<string, string> = {
    basic: L("Basic","Basic"), medium: L("Medium","Medium"),
    advance: L("Advance","Advance"), mixed: L("Mixed (all levels)","Mixed (sab level)"),
    olympiad: L("Olympiad/IIT","Olympiad/IIT"),
  };

  async function planSchedule() {
    if (remote && session) {
      const jobs = Array.from({ length: schedDays }, (_, i) => {
        const date = new Date(Date.now() + i * 86400000);
        return { id: uid("job"), days: schedDays, type: (i % 7 === 6 ? "revision" : "topic") as DppType,
          chapterIds: selChapters, config, status: "planned" as const,
          runAt: date.toISOString(), note: `${date.toISOString().slice(0, 10)} DPP` };
      });
      try { await (await loadDb()).saveScheduleJobs(jobs); update((s) => { s.jobs.push(...jobs); return s; }); }
      catch (e) { setMsg(L(`Schedule not saved: ${String(e)}`,`Plan save nahi hua: ${String(e)}`)); return; }
      setMsg(L(`${schedDays}-day schedule saved in the database.`,`${schedDays} din ka plan database me save ho gaya.`));
      return;
    }
    update((s) => {
      for (let i = 0; i < schedDays; i++) {
        const date = new Date(Date.now() + i * 86400000);
        s.jobs.push({ id: uid("job"), days: schedDays, type: i % 7 === 6 ? "revision" : "topic",
          chapterIds: selChapters, config, status: "planned",
          runAt: date.toISOString(), note: `${date.toISOString().slice(0, 10)} DPP` });
      }
      return s;
    });
    setMsg(L(`${schedDays}-day schedule ready. Press "Prepare now" to build upcoming DPPs into the buffer.`,`${schedDays} din ka plan ban gaya. "Abhi taiyaar karo" dabane par aage ke DPP pehle se bankar buffer me rahenge.`));
  }

  async function submitPractice(dpp: Dpp) {
    if (remote && session) {
      // Server-side checking: answers never reach the student browser before
      // submission; submit_attempt RPC returns verdict + solution afterwards.
      const results: Record<string, boolean> = {};
      const rev: Record<string, { answer: string; solutionHi: string }> = {};
      try {
        for (const qid of dpp.questionIds) {
          const r = await (await loadDb()).submitAttempt(dpp.id, qid, (answers[qid] ?? "").trim());
          results[qid] = r.correct; rev[qid] = { answer: r.answer, solutionHi: r.solutionHi };
        }
      } catch (e) { setMsg(friendlyError(e)); return; }
      setChecked(results); setRevealed(rev);
      const score = Object.values(results).filter(Boolean).length;
      setMsg(L(`Result: ${score} / ${dpp.questionIds.length} correct. Correct answer and solution for every question are shown below.`,`Result: ${score} / ${dpp.questionIds.length} sahi. Neeche har sawal ka sahi jawab aur hal dikh raha hai.`));
      try { setState(await (await loadDb()).loadRemoteState(session)); } catch { /* results already shown */ }
      return;
    }
    if (remote) { requireLogin(); return; }
    const name = studentName.trim() || L("Student","Student");
    let student = state.students.find((s) => s.name === name);
    const sid = student?.id ?? uid("stu");
    const results: Record<string, boolean> = {};
    update((s) => {
      if (!student) s.students.push({ id: sid, name, joinCode: "STUDY10" });
      for (const qid of dpp.questionIds) {
        const q = s.bank.find((x) => x.id === qid); if (!q) continue;
        const given = (answers[qid] ?? "").trim();
        const correct = given.toLowerCase() === q.answer.trim().toLowerCase();
        results[qid] = correct;
        s.attempts = s.attempts.filter((a) => !(a.studentId === sid && a.dppId === dpp.id && a.questionId === qid));
        s.attempts.push({ id: uid("att"), studentId: sid, dppId: dpp.id, questionId: qid,
          givenAnswer: given, correct, attemptedAt: new Date().toISOString() });
      }
      return s;
    });
    setChecked(results);
    const score = Object.values(results).filter(Boolean).length;
    setMsg(L(`Result: ${score} / ${dpp.questionIds.length} correct. Correct answer and solution for every question are shown below.`,`Result: ${score} / ${dpp.questionIds.length} sahi. Neeche har sawal ka sahi jawab aur hal dikh raha hai.`));
  }

  const chapterStats = CHAPTERS.map((c) => {
    const atts = state.attempts.filter((a) => state.bank.find((q) => q.id === a.questionId)?.chapterId === c.id);
    const correct = atts.filter((a) => a.correct).length;
    return { chapter: c, total: atts.length, correct, pct: atts.length ? Math.round((correct / atts.length) * 100) : null };
  }).filter((x) => x.total > 0);

  const tabs: { id: Tab; label: string; icon: string; who: ("guest" | "pending" | "student" | "teacher")[] }[] = [
    { id: "home", label: L("Home","Home"), icon: "⌂", who: ["guest", "pending", "student", "teacher"] },
    { id: "progress", label: tr(lang, "progress"), icon: "▦", who: ["teacher"] },
    { id: "builder", label: tr(lang, "builder"), icon: "✎", who: ["teacher"] },
    { id: "bank", label: `${tr(lang, "bank")} (${state.bank.length})`, icon: "▤", who: ["teacher"] },
    { id: "schedule", label: tr(lang, "schedule"), icon: "◷", who: ["teacher"] },
    { id: "practice", label: tr(lang, "practice"), icon: "▶", who: ["student", "teacher"] },
    { id: "results", label: tr(lang, "results"), icon: "◔", who: ["student", "teacher"] },
    { id: "print", label: tr(lang, "print"), icon: "⎙", who: ["teacher"] },
    { id: "students", label: L("Students","Students"), icon: "⚑", who: ["teacher"] },
    { id: "feedback", label: L("Feedback received","Aaya hua feedback"), icon: "✉", who: ["teacher"] },
  ];
  const visibleTabs = tabs.filter((t) => t.who.includes(access));
  useEffect(() => {
    if (tab !== "download" && !visibleTabs.some((t) => t.id === tab)) setTab("home");
    if (tab === "download" && !isTeacher) setTab("home");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [access, tab]);

  const countSelector = (
    <div className="mt-3 rounded-2xl border-2 p-3" style={{ borderColor: "#FFD93D", background: "#FFFBEA" }}>
      <p className="text-lg font-black text-brand">{L("How many questions?","Kitne sawal?")} <span className="text-2xl">{homeCount}</span></p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {[20,25,30,32,40,50,100].map((n) => (
          <button key={n} onClick={() => setHomeCount(n)} aria-pressed={homeCount===n}
            className={homeCount===n ? "btn-primary min-h-[48px] px-4 text-lg font-black" : "btn-ghost min-h-[48px] px-4 text-lg font-black"}>{n}</button>
        ))}
        <label className="flex items-center gap-2 font-bold">{L("Own number:","Apna number:")}
          <input type="number" min={5} max={100} value={homeCount} aria-label={L("Own question count","Apna sawal number")}
            className="input w-24 text-lg font-black"
            onChange={(e)=>setHomeCount(Math.min(100,Math.max(0,Number(e.target.value)||0)))}
            onBlur={(e)=>setHomeCount(Math.min(100,Math.max(5,Math.round(Number(e.target.value))||30)))} />
        </label>
      </div>
      <p className="mt-1 text-sm font-semibold text-slate-600">{L("Then tap a level in front of any chapter — that many questions will be made.","Phir kisi chapter ke saamne level dabao — utne hi sawal banenge.")}</p>
    </div>
  );

  return (
    <div className="mx-auto flex max-w-[1440px] gap-5 px-3 py-4 sm:px-6"><main className="min-w-0 flex-1 pb-28 lg:pb-10">
      <header className="hero mb-4 overflow-hidden rounded-3xl shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8">
          <div>
            <div className="logo-main text-3xl sm:text-4xl">STUDY POINT</div>
            <div className="logo-sub mt-1 text-sm sm:text-base">AKBARNAGAR</div>
            <div className="gold-rule mt-3 w-40" />
            <h1 className="mt-3 text-lg font-bold text-white sm:text-xl">{tr(lang, "title")}</h1>
            <p className="text-sm text-blue-100">{tr(lang, "subtitle")}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {guest && remote && <>
              <button className="btn-gold" onClick={() => { setAuthMode("login"); setShowAuth(true); }}>{L("Login","Login karo")}</button>
              <button className="btn-ghost" onClick={() => { setAuthMode("signup"); setShowAuth(true); }}>{L("Student account banao","Student account banao")}</button>
            </>}
            {session && <>
              <span className="badge bg-white/20 text-white">{access === "teacher" ? `${tr(lang, "teacher")} · Aniket Sir` : `${tr(lang, "student")}${session.displayName && !session.displayName.includes("@") ? ` · ${session.displayName}` : ""}${access === "pending" ? L(" · permission pending"," · permission baki") : ""}`}</span>
              <button className="btn-ghost" onClick={async () => { await (await loadDb()).signOut(); }}>{L("Logout","Logout")}</button>
            </>}
            <button className="btn-ghost" onClick={() => setLang(lang === "en" ? "wa" : "en")}>{lang === "en" ? "WhatsApp Hindi" : "English"}</button>
          </div>
        </div>
      </header>
      {!ready && <p role="status" className="mb-3 rounded-lg bg-blue-50 border border-blue-200 px-3 py-3 font-bold text-brand">⏳ {L("Website is loading… buttons will work in a moment.","Website khul rahi hai… ek pal me button kaam karenge.")}</p>}
      {genBusy && !flow && <p role="status" aria-live="polite" className="mb-3 rounded-lg bg-green-50 border-2 border-green-600 px-3 py-3 font-black text-green-800">⏳ {L("Building your DPP… please wait, download button is coming.","Tumhara DPP ban raha hai… thoda ruko, download button aa raha hai.")}</p>}
      {access === "guest" && <p className="mb-3 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm font-semibold">
        {L("Demo: you can see classes and chapters. DPP banana sirf teacher ke liye hai; student ko teacher ki permission (join code / approval) chahiye.",
           "Demo: class aur chapter dekh sakte ho. DPP banana sirf teacher ke liye hai; student ko teacher ki permission (join code / approval) chahiye.")}</p>}
      {session && <p className="mb-3 rounded-lg bg-green-50 border border-green-200 px-3 py-2 text-sm">
        {L("Database connected — your data is saved permanently.","Database juda hai — aapka data hamesha ke liye safe rahega.")}</p>}
      {remote && guest && showAuth && (
        <section className="card mx-auto max-w-md space-y-3">
          <h2 className="text-xl font-bold text-brand">{authMode === "login"
            ? L("Login","Login karo")
            : L("Create account","Naya account banao")}</h2>
          {authMode === "signup" && <>
            <label className="block">{L("Your name","Aapka naam")}
              <input className="input" value={authName} onChange={(e) => setAuthName(e.target.value)} /></label>
            <p className="rounded-lg bg-blue-50 border border-blue-200 px-3 py-2 text-sm font-semibold">
              {L("New account is a student account. Teacher account cannot be made here — teacher sirf Aniket Sir ka account hai. Student ko teacher ki permission chahiye.",
                 "Naya account student ka banta hai. Teacher account yahan nahi banta — teacher sirf Aniket Sir ka account hai. Student ko teacher ki permission chahiye.")}</p>
            <label className="block">{L("Teacher join code (if you have it)","Teacher ka join code (agar mila hai)")}
              <input className="input" value={authJoinCode} onChange={(e) => setAuthJoinCode(e.target.value)} placeholder="SP-XXXXXX" /></label>
          </>}
          <label className="block">Email
            <input className="input" type="email" autoComplete="email" value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)} placeholder="name@example.com" /></label>
          <label className="block">Password
            <input className="input" type="password" autoComplete={authMode === "login" ? "current-password" : "new-password"}
              value={authPass} onChange={(e) => setAuthPass(e.target.value)} /></label>
          <button className="btn-gold w-full py-3 text-lg" disabled={busy || !authEmail || !authPass} onClick={doAuth}>
            {busy ? "…" : authMode === "login" ? "Login" : L("Sign up","Account banao")}</button>
          <button className="btn-ghost w-full" onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}>
            {authMode === "login"
              ? L("No account? Sign up","Account nahi hai? Naya banao")
              : L("Have an account? Login","Account hai? Login karo")}</button>
          <p className="text-sm text-slate-600">{L("Student: join code daalo ya teacher ke approval ka intezaar karo. Answer key student ko kabhi nahi dikhti.",
                "Student: join code daalo ya teacher ke approval ka intezaar karo. Answer key student ko kabhi nahi dikhti.")}</p>
          <button className="btn-ghost w-full" onClick={() => setShowAuth(false)}>
            {L("Close ✕","Band karo ✕")}</button>
        </section>
      )}
      {msg && tab !== "download" && <p role="status" aria-live="polite" className="mb-3 rounded-lg bg-brand-light border border-brand/30 px-3 py-2">{msg}</p>}
      {tab === "home" && (
        <section className="space-y-4">
          {/* HERO: the main job — DPP PDF, whenever the teacher asks. */}
          {access === "pending" && (
            <div className="card border-2 border-amber-400 bg-amber-50 space-y-3">
              <h2 className="text-2xl font-black text-brand">{L("Teacher permission pending","Teacher ki permission baki hai")}</h2>
              <p className="font-semibold text-slate-700">{L(
                "Your account is ready, but DPPs will open only after teacher permission. Enter the join code your teacher gave you — or wait, teacher can approve you from their Students list.",
                "Account ban gaya hai, lekin DPP tabhi khulega jab teacher permission dega. Teacher ka diya join code daalo — ya intezaar karo, teacher apni Students list se approve kar sakta hai.")}</p>
              <div className="flex flex-wrap gap-2">
                <input className="input max-w-xs text-lg font-black uppercase" value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value)} placeholder="SP-XXXXXX"
                  aria-label={L("Join code","Join code")} />
                <button className="btn-gold px-5 py-3 font-black" disabled={busy || !joinCodeInput.trim()}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      const db = await loadDb();
                      const ok = await db.redeemJoinCode(joinCodeInput);
                      if (ok && session) {
                        const next = { ...session, status: "approved" as const };
                        setSession(next); setState(await db.loadRemoteState(next));
                        setMsg(L("Join code accepted — welcome! Published DPPs are in Practice.","Join code chal gaya — swagat hai! Publish hue DPP Practice me milenge."));
                      } else setMsg(L("Join code galat hai — teacher se sahi code lo.","Join code galat hai — teacher se sahi code lo."));
                    } catch (e) { setMsg(friendlyError(e)); }
                    setBusy(false);
                  }}>{L("Permission lo","Permission lo")}</button>
              </div>
            </div>
          )}
          {access === "student" && (
            <div className="card border-2" style={{ borderColor: "#FFD93D" }}>
              <h2 className="text-2xl font-black text-brand">{L("Your DPP practice","Tumhari DPP practice")}</h2>
              <p className="mt-1 font-semibold text-slate-700">{published.length
                ? L(`${published.length} DPP published for you. Solve with pen first, then check answers in Practice.`,
                    `${published.length} DPP tumhare liye publish hai. Pehle pen se hal karo, phir Practice me jawab check karo.`)
                : L("No DPP published yet. When the teacher publishes a DPP, it will show in Practice.",
                    "Abhi koi DPP publish nahi hai. Teacher DPP publish karega to Practice me dikhega.")}</p>
              <button className="btn-gold mt-3 px-5 py-3 font-black" onClick={() => setTab("practice")}>
                ▶ {L("Open Practice","Practice kholo")}</button>
            </div>
          )}
          <div className="card border-2" style={{ borderColor: "#FFD93D" }}>
            <h2 className="text-2xl font-black text-brand sm:text-3xl">
              {isTeacher ? L("DPP PDF — one tap","DPP PDF — ek tap me")
                : L("Class 3–10 Maths DPP — Study Point Akbarnagar","Class 3–10 Maths DPP — Study Point Akbarnagar")}</h2>
            <p className="mt-1 text-lg font-semibold text-slate-700">{isTeacher ? L(
              "Tap Basic / Medium / Advance / Mixed in front of the chapter. The DPP will be made and the PDF will download by itself. Nothing else to do.",
              "Chapter ke saamne Basic / Medium / Advance / Mixed dabao. DPP banega aur PDF apne aap download ho jayega. Aur kuch nahi karna hai.")
              : L("Har class ke chapter neeche dekho. DPP banana teacher ka kaam hai; approved student Practice me published DPP hal karega.",
                  "Har class ke chapter neeche dekho. DPP banana teacher ka kaam hai; approved student Practice me published DPP hal karega.")}</p>
            {isTeacher && printDpp && printQuestions.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button className="btn-primary flex-1 py-3" disabled={Boolean(pdfBusy)} onClick={() => downloadPdf(false)}>
                  {pdfBusy === "dpp" ? L("Making PDF…","PDF ban raha hai…") : `⬇ ${L("Download last DPP PDF again","Pichla DPP PDF dobara download karo")} (${printDpp.title})`}</button>
                <button className="btn-ghost flex-1 py-3" disabled={Boolean(pdfBusy)} onClick={() => downloadPdf(true)}>
                  {pdfBusy === "key" ? L("Making PDF…","PDF ban raha hai…") : `⬇ ${L("Answer Key PDF (teacher)","Answer Key PDF (teacher)")}`}</button>
              </div>
            )}
          </div>
          {/* Every chapter: Basic / Medium / Advance / Mixed DPP PDF */}
          {selClass === null ? (
          <div className="card">
            <h3 className="text-xl font-black text-brand">{L("Choose your class","Apni class chuno")}</h3>
            <p className="mb-3 font-semibold text-slate-700">{L("Every class has its own separate page — chapters, levels and PDF download. No mixing.","Har class ka apna alag page hai — chapter, level aur PDF download. Koi mixing nahi.")}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[3,4,5,6,7,8,9,10].map((cls) => (
                <button key={cls} onClick={() => setSelClass(cls)}
                  className="rounded-2xl border-2 p-5 text-center shadow-sm transition hover:scale-[1.02]"
                  style={{ borderColor: "#FFD93D", background: "linear-gradient(160deg,#0B3D91,#0A2E6E)" }}>
                  <span className="block text-4xl font-black text-white">{cls}</span>
                  <span className="mt-1 block font-bold" style={{ color: "#FFD93D" }}>Class {cls}</span>
                  <span className="mt-1 block text-sm text-blue-100">{chaptersOfClass(cls).length} {L("chapters","chapter")} · Maths{cls >= 6 ? " · RD Sharma" : " · NCERT"}</span>
                </button>
              ))}
            </div>
          </div>
          ) : (
          <div className="card">
            <button className="btn-ghost mb-3 px-4 py-2 font-black" onClick={() => setSelClass(null)}>
              ← {L("All classes","Saari class")}</button>
            <h3 className="text-lg font-black text-brand">{L(
              `Class ${selClass} Maths${selClass >= 6 ? " — RD Sharma" : " — NCERT"} — every chapter: Basic to Olympiad/IIT`,`Class ${selClass} Maths${selClass >= 6 ? " — RD Sharma" : " — NCERT"} — har chapter: Basic se Olympiad/IIT tak`)}</h3>
            <p className="mb-3 font-semibold text-slate-700">{L(
              "Tap a level — PDF downloads by itself.",
              "Level dabao — PDF apne aap download hoga.")}</p>
            {isTeacher && countSelector}
            <div className="space-y-2">
              {chaptersOfClass(selClass ?? 10).map((c) => (
                <div key={c.id} className="flex flex-col gap-2 rounded-xl border px-3 py-3 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "#DCE6F5" }}>
                  <span className="font-semibold">{c.biharNo}. {c.nameEn}
                    <span className="font-normal text-slate-500">{c.source ? ` · ${c.source}` : c.ncertNo ? ` · NCERT Ch ${c.ncertNo}` : ""} · {c.topics.length} {L("sub-topics","sub-topic")}</span>
                    <details className="mt-1 font-normal text-sm text-slate-600">
                      <summary className="cursor-pointer font-semibold text-brand">{L("See sub-topics","Sub-topic dekho")}</summary>
                      <span className="mt-1 block">{c.topics.map((t, j) => `${c.biharNo}.${j + 1} ${t.nameEn}`).join(" · ")}</span>
                    </details></span>
                  <span className="grid w-full grid-cols-3 gap-2 sm:w-auto sm:grid-cols-5">
                    {(["basic","medium","advance","mixed","olympiad"] as const).map((lv) => (
                      <button key={lv} disabled={busy || Boolean(pdfBusy)}
                        className="btn-gold min-h-[52px] min-w-0 whitespace-normal break-words px-1 py-2 text-sm font-black leading-tight disabled:opacity-50 sm:px-2 sm:text-base"
                        onClick={() => { void oneTapDpp(c.id, lv); }}>
                        {isTeacher ? "⬇ " : "🔒 "}{lv === "basic" ? "Basic" : lv === "medium" ? "Medium" : lv === "advance" ? "Advance" : lv === "mixed" ? "Mixed" : "Olympiad"}</button>
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </div>
          )}
          {isTeacher && <details className="card">
            <summary className="cursor-pointer text-lg font-black text-brand">{L("More — DPP History, record and progress","Aur cheezein — DPP History, record aur progress")}</summary>
            <div className="mt-4 space-y-4">
          <p className="text-sm text-slate-600">{L(
            "Every chapter and every topic can make a DPP — choose any topic, any time. Whole-chapter DPP uses NCERT topics; Bihar-book-only and Enrichment topics are labelled in the Topic list and work when you choose them. Constructions (Bihar Ch 11) is Bihar Board only.",
            "Har chapter aur har topic ka DPP ban sakta hai — koi bhi topic, kabhi bhi chuno. Pure chapter ka DPP NCERT topics se banta hai; sirf-Bihar-kitab aur Enrichment topic Topic list me label ke saath hain aur chunne par chalte hain. Constructions (Bihar Ch 11) sirf Bihar Board me hai.")}</p>
          {/* Whole-year record: every DPP ever made, download again anytime */}
          <div className="card">
            <h3 className="text-lg font-black text-brand">{L("DPP History — whole-year record","DPP History — pure saal ka record")}</h3>
            <p className="mb-3 text-sm text-slate-600">{L(
              "Every DPP and every question is recorded with chapter, level and date. Making a DPP of the same chapter again always gives NEW questions — old questions never repeat in the year.",
              "Har DPP aur har sawal chapter, level aur date ke saath record hota hai. Usi chapter ka DPP dobara banane par hamesha NAYE sawal milenge — purana sawal saal bhar repeat nahi hoga.")}</p>
            {state.dpps.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-1">
                {CHAPTERS.filter((c) => state.dpps.some((d) => d.chapterIds.includes(c.id))).map((c) => (
                  <span key={c.id} className="badge bg-brand-light">{c.biharNo}. {c.nameEn}: {state.dpps.filter((d) => d.chapterIds.includes(c.id)).length} DPP</span>
                ))}
                {(["Basic","Medium","Advance","Mixed"] as const).map((lv) => {
                  const n = state.dpps.filter((d) => d.title.includes(`(${lv})`)).length;
                  return n ? <span key={lv} className="badge bg-amber-100">{lv}: {n}</span> : null;
                })}
                <span className="badge bg-green-100">{L("Total questions recorded","Record hue kul sawal")}: {state.bank.length}</span>
              </div>
            )}
            {!state.dpps.length && <p className="text-sm text-slate-500">{L("No DPP made yet. Your first DPP will appear here with its date, and you can download it again anytime.","Abhi koi DPP nahi bana hai. Pehla DPP yahan date ke saath dikhega, aur kabhi bhi dobara download kar sakoge.")}</p>}
            <div className="space-y-2">
              {state.dpps.slice().reverse().map((d) => (
                <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2" style={{ borderColor: "#DCE6F5" }}>
                  <span><strong>{d.title}</strong>
                    <span className="text-slate-500"> · {d.scheduledFor} · {d.questionIds.length} {L("questions","sawal")}{d.published ? L(" · published"," · publish") : ""}</span></span>
                  <span className="flex flex-wrap gap-1">
                    <button className="btn-ghost px-3 py-1 text-sm" disabled={Boolean(pdfBusy)}
                      onClick={() => { setPrintDppId(d.id); downloadPdf(false, d); }}>⬇ DPP PDF</button>
                    <button className="btn-ghost px-3 py-1 text-sm" disabled={Boolean(pdfBusy)}
                      onClick={() => { setPrintDppId(d.id); downloadPdf(true, d); }}>⬇ {L("Answer Key","Answer Key")}</button>
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <h3 className="font-black text-brand">{L("New session","Naya session")}</h3>
            <p className="mb-2 text-sm text-slate-600">{L(
              "Start a fresh session on this device: question record, DPP history and topic status will be cleared so questions can repeat in the new session. Logged-in database record is not deleted from here.",
              "Is device par naya session shuru karo: sawal record, DPP history aur topic status saaf ho jayega, naye session me sawal phir aa sakenge. Login wala database record yahan se nahi mitega.")}</p>
            <button className="btn-ghost px-4 py-2 font-bold text-red-700" onClick={() => {
              if (!window.confirm(L("Clear this device's DPP record and start a new session?","Is device ka DPP record saaf karke naya session shuru karun?"))) return;
              setState(emptyState); setLastMade(null); setJustGeneratedId("");
              try { localStorage.removeItem("dpp-generator-state-v1"); } catch { /* ignore */ }
              setMsg(L("New session started. Record cleared on this device.","Naya session shuru. Is device ka record saaf ho gaya."));
            }}>↻ {L("Session reset","Session reset karo")}</button>
          </div>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[
              { n: state.dpps.length, l: L("DPPs made","Bane DPP") },
              { n: published.length, l: L("Published","Publish hue DPP") },
              { n: state.bank.length, l: L("Questions in bank","Sawal bank me") },
              { n: state.students.length, l: L("Students","Students") },
            ].map((x) => (
              <div key={x.l} className="stat-card"><span className="text-3xl font-black text-brand">{x.n}</span>
              <span className="text-sm text-slate-600">{x.l}</span><div className="gold-rule w-12" /></div>
            ))}
          </div>
          <div className="card">
            <h3 className="mb-2 font-bold text-brand">{L("Teaching completion","Padhai kitni puri hui")}</h3>
            {(() => { const total = CHAPTERS.reduce((a, c) => a + c.topics.length, 0);
              const done = Object.values(state.progress).filter((v) => v === "completed" || v === "revision").length;
              const pct = total ? Math.round((done / total) * 100) : 0;
              return (<><div className="flex items-center gap-4">
                <svg width="84" height="84" viewBox="0 0 84 84" role="img" aria-label={`${pct}%`}>
                  <circle cx="42" cy="42" r="36" fill="none" stroke="#E8EFFA" strokeWidth="10"/>
                  <circle cx="42" cy="42" r="36" fill="none" stroke="#0B3D91" strokeWidth="10" strokeLinecap="round"
                    strokeDasharray={`${(pct / 100) * 226} 226`} transform="rotate(-90 42 42)"/>
                  <text x="42" y="48" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0A2E6E">{pct}%</text>
                </svg>
                <div className="flex-1"><p className="mb-2 text-sm text-slate-600">{done} / {total} {L("topics completed","topic padha diye")}</p>
                <div className="progress-track"><div className="progress-fill" style={{ width: `${pct}%` }} /></div></div>
              </div></>); })()}
          </div>
          <div className="card">
            <h3 className="mb-3 font-bold text-brand">{L("Difficulty ladder","Kothinai ki seedhi")}</h3>
            <div className="grid gap-2 sm:grid-cols-5">
              {([1,2,3,4,5] as Difficulty[]).map((d) => (
                <div key={d} className="ladder-step" style={{ background: ["#3B82C4","#0B3D91","#0A2E6E","#7A5A00","#B8860B"][d-1], marginTop: `${(5-d)*6}px` }}>
                  {d}. {DIFFICULTY_LABELS[d][lang]}</div>
              ))}
            </div>
          </div>
            </div>
          </details>}
        </section>
      )}

      {tab === "download" && isTeacher && (
        <section ref={downloadRef} className="mx-auto max-w-2xl scroll-mt-2 space-y-4 py-2 text-center">
          {lastMade ? (<>
            <div className="text-7xl" aria-hidden>{lastMade.pdfError ? "⚠️" : "✅"}</div>
            <h2 className="text-3xl font-black text-brand sm:text-4xl">
              {lastMade.pdfError
                ? L("DPP is ready — PDF stopped","DPP taiyaar hai — PDF ruk gaya")
                : L("Your DPP is ready!","Tumhara DPP taiyaar hai!")}</h2>
            <p className="text-xl font-bold text-slate-800">{lastMade.dpp.title}</p>
            <p className="font-semibold text-slate-600">
              {lastMade.questions.length} {L("questions","sawal")}
              {lastMade.pdfInfo ? ` · PDF ${lastMade.pdfInfo}` : ""}
              {lastMade.fallbackUrl ? L(" · Download has started on your phone"," · Phone me download shuru ho gaya hai") : ""}</p>
            {lastMade.recordNote && (
              <p className="text-sm font-semibold text-slate-500">
                {lastMade.recordNote}</p>
            )}
            {lastMade.pdfError && (
              <p role="alert" className="rounded-2xl border-2 border-red-300 bg-red-50 px-4 py-3 text-lg font-bold text-red-800">
                {lastMade.pdfError}<br/>
                {L("Tap the big button below to try again.","Neeche wala bada button dabakar dobara try karo.")}</p>
            )}
            {lastMade.fallbackUrl && !lastMade.pdfError ? (
              <a href={lastMade.fallbackUrl} download={lastMade.fallbackName}
                className="btn-gold w-full py-6 text-2xl font-black sm:text-3xl">
                ⬇ {L("Download DPP PDF","DPP PDF download karo")}</a>
            ) : (
              <button className="btn-gold w-full py-6 text-2xl font-black sm:text-3xl"
                disabled={Boolean(pdfBusy)} onClick={() => { void downloadLastMade(false); }}>
                {pdfBusy === "dpp" ? `⏳ ${L("PDF is downloading…","PDF download ho raha hai…")}`
                  : `⬇ ${L("Download DPP PDF","DPP PDF download karo")}`}</button>
            )}
            <p className="text-slate-600">{L(
              "If download did not start, tap the big yellow button above.",
              "Agar download shuru nahi hua, to upar wala bada peela button dabao.")}</p>
            <button className="btn-primary w-full py-5 text-xl font-black"
              disabled={Boolean(pdfBusy)} onClick={() => { void downloadLastMade(true); }}>
              {pdfBusy === "key" ? `⏳ ${L("Making Answer Key PDF…","Answer Key PDF ban raha hai…")}`
                : `⬇ ${L("Answer Key PDF (teacher only)","Answer Key PDF (sirf teacher)")}`}</button>
            <button className="btn-ghost w-full py-5 text-xl font-black"
              disabled={busy || Boolean(pdfBusy)}
              onClick={() => { void oneTapDpp(lastMade.chapterId, lastMade.level); }}>
              ↻ {L("Make a NEW DPP (new questions)","NAYA DPP banao (naye sawal)")}</button>
            <button className="btn-ghost w-full py-5 text-xl font-black" onClick={() => setTab("home")}>
              ⌂ {L("Back to Home — all chapters","Home par wapas — saare chapter")}</button>
            <button className="py-2 font-semibold text-brand underline"
              onClick={() => { setPrintDppId(lastMade.dpp.id); setTab("print"); }}>
              {L("See the paper on screen","Paper screen par dekho")}</button>
          </>) : (<>
            <h2 className="text-3xl font-black text-brand">{L("No DPP yet","Abhi koi DPP nahi bana")}</h2>
            <p className="text-lg text-slate-600">{L("Go Home and tap a level in front of a chapter.","Home par jao aur chapter ke saamne level dabao.")}</p>
            <button className="btn-gold w-full py-6 text-2xl font-black" onClick={() => setTab("home")}>
              ⌂ {L("Back to Home","Home par wapas")}</button>
          </>)}
        </section>
      )}

      {tab === "progress" && isTeacher && (
        <section className="space-y-3">
          <p className="text-sm text-slate-600">{L("Only the teacher can mark a sub-topic completed. Class 6-10 chapters and sub-topics are RD Sharma; Class 3-5 are NCERT.","Sirf teacher sub-topic ko \"padha diya\" kar sakte hain. Class 6-10 ke chapter aur sub-topic RD Sharma ke hain; Class 3-5 NCERT ke.")}</p>
          <label className="font-semibold">{L("Class","Class")}
            <select className="input mt-1" value={progressClass} onChange={(e) => setProgressClass(Number(e.target.value))}>
              {[3,4,5,6,7,8,9,10].map((cls) => <option key={cls} value={cls}>Class {cls}{cls >= 6 ? " — RD Sharma" : " — NCERT"}</option>)}
            </select></label>
          {chaptersOfClass(progressClass).map((c) => (
            <div key={c.id} className="card">
              <h3 className="font-bold text-brand">{L("Chapter","Chapter")} {c.biharNo}: {c.nameEn} <span className="font-normal text-slate-500">({c.source ?? "NCERT"} · {c.topics.length} {L("sub-topics","sub-topic")})</span></h3>
              <div className="mt-2 space-y-2">
                {c.topics.map((t, ti) => (
                  <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
                    <span>{c.biharNo}.{ti + 1} {t.nameEn} {t.layer === "enrichment" && <span className="badge bg-purple-200">Enrichment</span>}
                      {!t.commonCore && t.layer !== "enrichment" && <span className="badge bg-amber-200">{L("Bihar book only — confirmation pending","Sirf Bihar kitab — confirm baki")}</span>}</span>
                    <select className="input w-auto" disabled={!isTeacher}
                      value={state.progress[t.id] ?? "not_started"}
                      onChange={async (e) => {
                        const v = e.target.value as ProgressStatus;
                        update((s) => { s.progress[t.id] = v; return s; });
                        if (remote && session) {
                          try { await (await loadDb()).setProgress(t.id, v, session.user.id); }
                          catch (err) { setMsg(friendlyError(err)); }
                        }
                      }}>
                      {(Object.keys(PROGRESS_LABELS) as ProgressStatus[]).map((k) =>
                        <option key={k} value={k}>{PROGRESS_LABELS[k][lang]}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {tab === "builder" && isTeacher && (
        <section className="card space-y-4">
          <h2 className="text-2xl font-black text-brand">{L("Get DPP PDF","DPP PDF lo")}</h2>
          <p className="text-sm text-slate-600">{L(
            "Choose class, subject, chapter, topic and level — then Generate. The PDF download button comes next. Class, chapter and level will be printed on the DPP paper.",
            "Class, subject, chapter, topic aur level chuno — phir Generate dabao. Uske baad PDF download wala button aayega. Class, chapter aur level DPP paper par chhapega. Sawal sochne par majboor karte hain — ulta sawal, galti pakdo, pattern/logic, asli zindagi ki soch aur \"kyon\" wala saboot, sirf calculation nahi.")}</p>
          {justGeneratedDpp && (
            <div role="status" className="rounded-2xl border-2 border-green-600 bg-green-50 p-4">
              <p className="text-xl font-black text-green-800">✓ {L("Your DPP is ready!","Tumhara DPP taiyaar hai!")}</p>
              <p className="mt-1 font-semibold text-green-900">{justGeneratedDpp.title} · {justGeneratedQuestions.length} {L("questions","sawal")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button className="btn-gold flex-1 py-3 text-lg" disabled={Boolean(pdfBusy)} onClick={() => downloadPdf(false, justGeneratedDpp)}>
                  {pdfBusy === "dpp" ? L("Making PDF…","PDF ban raha hai…") : `⬇ ${L("Download DPP PDF","DPP PDF download karo")}`}</button>
                <button className="btn-primary flex-1 py-3" onClick={() => { setPrintDppId(justGeneratedDpp.id); setTab("print"); }}>
                  {L("View ready DPP","Taiyaar DPP dekho")}</button>
              </div>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="font-semibold">{L("1. Class","1. Class")}
              <select className="input mt-1" value={builderClass} aria-label={L("Class","Class")}
                onChange={(e) => { const cls = Number(e.target.value); setBuilderClass(cls);
                  const first = chaptersOfClass(cls)[0];
                  if (first) { setSelChapter(first.id); setSelChapters([first.id]); }
                  setSelTopic("all"); setJustGeneratedId(""); }}>
                {[3,4,5,6,7,8,9,10].map((cls) =>
                  <option key={cls} value={cls}>Class {cls}</option>)}
              </select></label>
            <label className="font-semibold">{L("2. Subject","2. Subject")}
              <select className="input mt-1" value="maths" onChange={() => {}}>
                <option value="maths">{builderClass >= 6
                  ? L("Maths (RD Sharma)","Maths (RD Sharma)")
                  : L("Maths (NCERT)","Maths (NCERT)")}</option>
              </select></label>
            <label className="font-semibold">{L("3. Chapter","3. Chapter")}
              <select className="input mt-1" value={selChapter}
                onChange={(e) => { setSelChapter(e.target.value); setSelChapters([e.target.value]); setSelTopic("all"); setJustGeneratedId(""); }}>
                {chaptersOfClass(builderClass).map((c) => (
                  <option key={c.id} value={c.id}>{c.biharNo}. {c.nameEn}{c.source ? ` (${c.source})` : ""}</option>
                ))}
              </select></label>
            <label className="font-semibold">{L("4. Topic / Sub-topic","4. Topic / Sub-topic")}
              <select className="input mt-1" value={selTopic} onChange={(e) => { setSelTopic(e.target.value); setJustGeneratedId(""); }}>
                <option value="all">{L("Whole chapter (all sub-topics)","Pura chapter (saare sub-topic)")}</option>
                {(chapterById(selChapter)?.topics ?? []).map((t) => (
                  <option key={t.id} value={t.id}>{t.nameEn}</option>
                ))}
              </select></label>
            <label className="font-semibold">{L("5. Level","5. Level")}
              <select className="input mt-1" value={difficultyPreset}
                onChange={(e) => { setDifficultyPreset(e.target.value); setJustGeneratedId("");
                  setConfig({ ...config, distribution: DIFFICULTY_PRESETS[e.target.value] }); }}>
                <option value="basic">{L("Basic — 70% basic + 30% medium","Basic — 70% basic + 30% medium")}</option>
                <option value="medium">{L("Medium — 30% basic + 50% medium + 20% advance, 3-5 thinking questions","Medium — 30% basic + 50% medium + 20% advance, 3-5 soch wale sawal")}</option>
                <option value="advance">{L("Advance — 20% medium + 80% advance/thinking","Advance — 20% medium + 80% advance/soch")}</option>
                <option value="mixed">{L("Mixed — 10 Basic + 10 Medium + 10 Advance, shuffled","Mixed — 10 Basic + 10 Medium + 10 Advance, mile-jule")}</option>
                <option value="olympiad">{L("Olympiad/IIT — extra hard thinking","Olympiad/IIT — sabse hard soch wale")}</option>
              </select></label>
            <label className="font-semibold">{L("Number of questions","Sawal ki sankhya")}
              <input type="number" min={5} max={100} className="input mt-1" value={config.count}
                onChange={(e) => setConfig({ ...config, count: Number(e.target.value) })}
                onBlur={(e) => setConfig({ ...config, count: Number.isFinite(Number(e.target.value)) ? Math.min(100, Math.max(5, Math.round(Number(e.target.value)) || 30)) : 30 })} />
              <span className="text-sm font-normal text-slate-500">{L("Teacher choice 5-100 (50, 60, 100 bhi), default 30, all pen-solve, no MCQ","Apne man se 5-100 sawal (50, 60, 100 bhi), default 30, sab pen se solve wale")}</span></label>
            <label className="flex items-end gap-2 pb-2">
              <input type="checkbox" checked={revisionMix && selTopic === "all"} disabled={selTopic !== "all"}
                onChange={(e) => setRevisionMix(e.target.checked)} />
              {selTopic === "all"
                ? L(`Revision mix ON — ${Math.max(5, Math.min(100, config.count || 30)) - Math.round(Math.max(5, Math.min(100, config.count || 30)) * 0.2)} current chapter + ${Math.round(Math.max(5, Math.min(100, config.count || 30)) * 0.2)} previous chapters`,`Revision mix ON — is chapter ke zyada + pichle chapters ke kuch sawal`)
                : L("One topic chosen — all questions from this topic only, no other chapter","Ek topic chuna hai — saare sawal sirf isi topic ke, dusra chapter nahi")}</label>
            <label className="font-semibold">{L("MCQ questions (rest pen-solve)","MCQ sawal (baaki pen-solve)")}
              <input type="number" min={0} max={100} className="input mt-1" value={mcqCount}
                onChange={(e) => setMcqCount(Math.min(100, Math.max(0, Math.round(Number(e.target.value)) || 0)))} />
              <span className="text-sm font-normal text-slate-500">{L("0 = all subjective, full = all MCQ","0 = sab likhne wale, pura = sab MCQ")}</span></label>
            <label className="font-semibold">{L("Question language","Sawal ki bhasha")}
              <select className="input mt-1" value={qLang} onChange={(e) => setQLang(e.target.value as "hi" | "en")}>
                <option value="hi">Hindi (हिंदी माध्यम)</option>
                <option value="en">English</option>
              </select>
              <span className="text-sm font-normal text-slate-500">{L("Paper header/template stays English","Paper ka header/design English me rahega")}</span></label>
            <label className="font-semibold">{L("Paper type","Paper ka prakar")}
              <select className="input mt-1" value={paperType} onChange={(e) => setPaperType(e.target.value as "dpp" | "test")}>
                <option value="dpp">DPP (practice)</option>
                <option value="test">{L("Test Paper (marks + time)","Test Paper (marks + time)")}</option>
              </select></label>
            {paperType === "test" && <>
              <label className="font-semibold">{L("Maximum marks","Kul marks")}
                <input type="number" min={1} max={200} className="input mt-1" value={testMarks}
                  onChange={(e) => setTestMarks(Math.max(1, Math.round(Number(e.target.value)) || 50))} /></label>
              <label className="font-semibold">{L("Time (minutes)","Time (minute)")}
                <input type="number" min={5} max={300} className="input mt-1" value={testMinutes}
                  onChange={(e) => setTestMinutes(Math.max(5, Math.round(Number(e.target.value)) || 60))} /></label>
            </>}
            <label className="font-semibold">{L("Pages (approx)","Page (lagbhag)")}
              <select className="input mt-1" value={targetPages} onChange={(e) => setTargetPages(Number(e.target.value))}>
                <option value={0}>{L("Auto","Apne aap")}</option>
                <option value={2}>2 page (chhota font)</option>
                <option value={3}>3 page</option>
                <option value={5}>5 page (bada font)</option>
              </select></label>
            <label className="flex items-end gap-2 pb-2">
              <input type="checkbox" checked={mix5050} onChange={(e) => setMix5050(e.target.checked)} />
              {L("50-50 mix: half current chapter + half completed topics (mark topics Completed in Teaching tab)",
                  "50-50 mix: aadhe abhi wale chapter + aadhe pure hue topic (Teaching tab me topic Completed karo)")}</label>
          </div>
          <details className="rounded-xl border p-3" style={{ borderColor: "#DCE6F5" }}>
            <summary className="cursor-pointer font-black text-brand">{L("Your logo, watermark and institute name","Apna logo, watermark aur institute ka naam")}</summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="font-semibold">{L("Institute name on paper","Paper par institute ka naam")}
                <input className="input mt-1" value={instituteName} placeholder="STUDY POINT"
                  onChange={(e) => setInstituteName(e.target.value)} /></label>
              <label className="font-semibold">Watermark
                <input className="input mt-1" value={watermark} placeholder={L("e.g. STUDY POINT","jaise STUDY POINT")}
                  onChange={(e) => setWatermark(e.target.value)} /></label>
              <label className="font-semibold">{L("Logo photo","Logo ki photo")}
                <input type="file" accept="image/*" className="input mt-1"
                  onChange={(e) => { const f = e.target.files?.[0]; if (!f) return;
                    const rd = new FileReader();
                    rd.onload = () => setLogoDataUrl(String(rd.result ?? ""));
                    rd.readAsDataURL(f); }} />
                <span className="text-sm font-normal text-slate-500">{L("Saved on this device only","Sirf is phone/computer me save hoga")}</span></label>
              {logoDataUrl && <div className="flex items-end gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoDataUrl} alt="Logo" className="max-h-14 object-contain" />
                <button className="btn-ghost px-3 py-1 text-sm" onClick={() => setLogoDataUrl("")}>{L("Remove logo","Logo hatao")}</button>
              </div>}
            </div>
          </details>
          <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm">
            {L("Classes 3-10 Maths are ready — every class has its own page on Home. Pick a chapter below for teacher controls.",
                "Class 3-10 Maths taiyaar hai — har class ka apna page Home par hai. Teacher control ke liye neeche chapter chuno.")}</p>
          <details className="rounded-xl border p-3" style={{ borderColor: "#DCE6F5" }}>
            <summary className="cursor-pointer font-black text-brand">{L("My own sub-topics + weightage %","Mere apne sub-topic + weightage %")}</summary>
            <div className="mt-3 space-y-2">
              <div className="flex gap-2">
                <input className="input flex-1" value={customTopicName} placeholder={L("Sub-topic name, e.g. HCF word problems","Sub-topic ka naam, jaise HCF shabd-sawal")}
                  onChange={(e) => setCustomTopicName(e.target.value)} />
                <button className="btn-primary px-4" onClick={() => { if (customTopicName.trim()) { setCustomTopics([...customTopics, { name: customTopicName.trim(), weight: 20 }]); setCustomTopicName(""); } }}>
                  + {L("Add","Jodo")}</button>
              </div>
              {customTopics.map((ct, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="flex-1 font-semibold">{ct.name}</span>
                  <input type="number" min={0} max={100} className="input w-24" value={ct.weight}
                    onChange={(e) => setCustomTopics(customTopics.map((x, j) => j === i ? { ...x, weight: Math.min(100, Math.max(0, Number(e.target.value) || 0)) } : x))} />
                  <span>%</span>
                  <button className="btn-ghost px-2" onClick={() => setCustomTopics(customTopics.filter((_, j) => j !== i))}>✕</button>
                </div>
              ))}
              <p className="text-sm text-slate-600">{L("Weightage total","Kul weightage")}: {customTopics.reduce((a, x) => a + x.weight, 0)}% — {L("saved on this device, shown on the paper title record.","is device me save, paper record me dikhega.")}</p>
            </div>
          </details>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="font-semibold">{L("Session start month","Session shuru mahina")}
              <select className="input mt-1" value={sessionStart} onChange={(e) => setSessionStart(Number(e.target.value))}>
                {["January","February","March","April","May","June","July","August","September","October","November","December"].map((mn, i) =>
                  <option key={mn} value={i + 1}>{mn}</option>)}
              </select></label>
            <label className="font-semibold">{L("Session end month (no question repeats in this session)","Session khatm mahina (is session me sawal repeat nahi)")}
              <select className="input mt-1" value={sessionEnd} onChange={(e) => setSessionEnd(Number(e.target.value))}>
                {["January","February","March","April","May","June","July","August","September","October","November","December"].map((mn, i) =>
                  <option key={mn} value={i + 1}>{mn}</option>)}
              </select></label>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["topic", "revision", "mixed"] as DppType[]).map((t) => (
              <button key={t} onClick={() => setDppType(t)} className={dppType === t ? "btn-primary px-3 py-1 text-sm" : "btn-ghost px-3 py-1 text-sm"}>
                {t === "topic" ? L("Chapter/Topic DPP","Chapter/Topic DPP") : t === "revision" ? "Revision DPP" : L("Mixed chapters DPP","Mixed chapters DPP")}</button>
            ))}
          </div>
          <button className={`sticky-action w-full py-4 text-xl ${justGeneratedDpp && !genBusy ? "btn text-white" : "btn-gold"}`}
            style={justGeneratedDpp && !genBusy ? { background: "#15803d" } : undefined}
            disabled={busy} onClick={() => generate()} aria-live="polite">
            {genBusy ? `⏳ ${L("Building your DPP… please wait","Tumhara DPP ban raha hai… thoda ruko")}`
              : justGeneratedDpp ? `✓ ${L("DPP Ready — tap to make a NEW one","DPP Taiyaar hai — naya banane ke liye dabao")}`
              : `✎ ${L("Generate DPP","DPP Generate karo")} — Class ${builderClass} · ${chapterById(selChapter)?.nameEn} (${LEVEL_LABEL[difficultyPreset]})`}</button>
          <button className="btn-primary w-full py-3 text-lg" disabled={busy} onClick={() => generate(true)}>
            {genBusy ? `⏳ ${L("Building your DPP… please wait","Tumhara DPP ban raha hai… thoda ruko")}` : L("Weekly Test PDF — all chapters taught so far, new questions, never repeat","Weekly Test PDF — ab tak padhaye sab chapters, naye sawal, repeat kabhi nahi")}</button>
          <p className="text-sm text-slate-600">{L("Suggested time: about 45-60 minutes for 30 questions (not printed on the paper). Questions go easy to hard; Mixed is shuffled. Answer key has solution + common mistake for every question.","Salah: 30 sawal ke liye lagbhag 45-60 minute (paper par nahi chhapta). Sawal aasan se mushkil jaate hain; Mixed mile-jule hote hain. Answer key me har sawal ka hal + aam galti hai.")}</p>
          <p className="text-sm text-slate-600">{L(
            "Questions are made by us at NCERT / RS Aggarwal-level pattern, never copied from any book. Every question passes syllabus, answer, solution and duplicate checks. Old questions never repeat in the year — if questions run short you get a clear message, never a silent repeat.",
            "Sawal hum khud banate hain, NCERT / RS Aggarwal level ke pattern par, kisi kitab se copy nahi. Har sawal syllabus, jawab, hal aur duplicate check pass karta hai. Purana sawal saal bhar repeat nahi hota — sawal kam padein to saaf message milega, chupke se repeat nahi hoga.")}</p>
        </section>
      )}

      {tab === "bank" && isTeacher && (
        <section className="space-y-3">
          <select className="input w-auto" value={bankFilter} onChange={(e) => setBankFilter(e.target.value)}>
            <option value="all">{L("All","Sab")} ({state.bank.length})</option>
            {(["generated", "approved", "used", "rejected", "quarantined", "archived"] as QuestionStatus[]).map((s) =>
              <option key={s} value={s}>{s} ({state.bank.filter((q) => q.status === s).length})</option>)}
          </select>
          {state.bank.filter((q) => bankFilter === "all" || q.status === bankFilter).slice().reverse().map((q) => (
            <div key={q.id} className="card">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className={`badge ${STATUS_COLOR[q.status]}`}>{q.status}</span>
                <span className="badge bg-brand-light">{chapterById(q.chapterId)?.nameEn}</span>
                <span className="badge bg-maroon-light">{DIFFICULTY_LABELS[q.difficulty][lang]}</span>
                <span className="badge bg-slate-100">{q.type} · {q.layer} · {q.source}</span>
                {q.usedInDppIds.length > 0 && <span className="badge bg-blue-100">{L("Used in","Use hua")} {q.usedInDppIds.length} DPP</span>}
              </div>
              <p className="mt-2">{q.textHi}</p>
              <p className="mt-1 text-sm"><strong>{L("Answer:","Jawab:")}</strong> {q.answer}</p>
              <details className="mt-1 text-sm"><summary className="cursor-pointer font-semibold">{L("Solution & checking report","Hal aur check report")}</summary>
                <p className="mt-1">{q.solutionHi}</p>
                <ul className="mt-1 list-disc pl-5">{q.validation.checks.map((c, i) =>
                  <li key={i}>{c.passed ? "✓" : "✗"} {c.name}: {c.detail}</li>)}</ul>
              </details>
              <div className="mt-2 flex flex-wrap gap-2">
                {(["approved", "rejected", "quarantined", "archived"] as QuestionStatus[]).map((s) => (
                  <button key={s} className="btn-ghost px-2 py-1 text-sm"
                    onClick={async () => {
                      update((st) => { st.bank = st.bank.map((x) => x.id === q.id ? { ...x, status: s } : x); return st; });
                      if (remote && session) {
                        try { await (await loadDb()).setQuestionStatus(q.id, s); }
                        catch (err) { setMsg(L(`Status not saved: ${String(err)}`,`Status save nahi hua: ${String(err)}`)); }
                      }
                    }}>{s}</button>
                ))}
              </div>
            </div>
          ))}
          {!state.bank.length && <p>{L('Question bank is empty — build your first DPP from "Build DPP".',"Abhi Sawal Bank khali hai — \"DPP Banao\" se pehla DPP banao.")}</p>}
        </section>
      )}

      {tab === "schedule" && isTeacher && (
        <section className="card space-y-3">
          <div className="flex flex-wrap items-end gap-3">
            <label>{L("How many days?","Kitne din ka plan?")}
              <select className="input" value={schedDays} onChange={(e) => setSchedDays(Number(e.target.value))}>
                <option value={7}>7 {L("days","din")}</option><option value={30}>30 {L("days","din")}</option>
              </select></label>
            <label>{L("Or your own number","Ya apni sankhya")}
              <input type="number" min={1} max={90} className="input" value={schedDays}
                onChange={(e) => setSchedDays(Number(e.target.value))} /></label>
            <button className="btn-primary" onClick={planSchedule}>{L("Make schedule","Plan banao")}</button>
            <button className="btn-ghost" onClick={() => generate()}>{L("Prepare now (fill buffer)","Abhi taiyaar karo (buffer bharo)")}</button>
          </div>
          <p className="text-sm text-slate-600">{L('In production a backend cron does this (Supabase schedule_jobs + /api/schedule), not dependent on anyone being online. If questions run short the job is "failed_insufficient" — never a repeat.',"Production me ye kaam backend cron karega (Supabase schedule_jobs + /api/schedule), kisi ke online hone par nirbhar nahi rahega. Sawal kam padein to job \"failed_insufficient\" hoga — repeat nahi hoga.")}</p>
          {state.jobs.slice().reverse().slice(0, 40).map((j) => (
            <div key={j.id} className="flex flex-wrap justify-between gap-2 border-t pt-2">
              <span>{j.note} · {j.type}</span><span className="badge bg-slate-200">{j.status}</span>
            </div>
          ))}
        </section>
      )}

      {tab === "practice" && (access === "student" || isTeacher) && (
        <section className="space-y-3">
          {!remote && <label className="block max-w-sm">{L("Student name","Student ka naam")}
            <input className="input" value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder={L("Write your name","Apna naam likho")} /></label>}
          {!(!remote ? state.dpps : published).length && <p>{!remote
            ? L('No DPP yet — first build one from "Build DPP", then practise here.',"Abhi koi DPP nahi bana hai — pehle \"DPP Banao\" se ek DPP banao, phir yahan practice hoga.")
            : L('No DPP published yet. When the teacher builds a DPP and presses "Publish", it will show here.',"Abhi koi DPP publish nahi hai. Teacher DPP banakar \"Publish karo\" dabayenge, tab yahan dikhega.")}</p>}
          {(!remote ? state.dpps : published).map((dpp) => (
            <div key={dpp.id} className="card space-y-3">
              <h3 className="font-bold text-brand">DPP — {dpp.title} ({dpp.questionIds.length} {L("questions","sawal")})</h3>
              {dpp.questionIds.map((qid, i) => {
                const q = state.bank.find((x) => x.id === qid); if (!q) return null;
                const done = qid in checked;
                return (
                  <div key={qid} className="border-t pt-2">
                    <p><strong>{i + 1}.</strong> {q.textHi}</p>
                    {q.type === "mcq" && q.options ? (
                      <div className="mt-1 flex flex-wrap gap-2">{q.options.map((o) => (
                        <button key={o} onClick={() => setAnswers({ ...answers, [qid]: o })}
                          className={answers[qid] === o ? "btn-primary px-3 py-1" : "btn-ghost px-3 py-1"}>{o}</button>))}</div>
                    ) : (
                      <input className="input mt-1 max-w-md" placeholder={L("Write your answer (solve with pen in your copy first)","Apna jawab likho (pehle copy me pen se hal karo)")}
                        value={answers[qid] ?? ""} onChange={(e) => setAnswers({ ...answers, [qid]: e.target.value })} />
                    )}
                    {done && <p className={`mt-1 font-semibold ${checked[qid] ? "text-green-700" : "text-red-700"}`}>
                      {checked[qid] ? L("✓ Correct","✓ Sahi") : L(`✗ Correct answer: ${revealed[qid]?.answer ?? q.answer}`,`✗ Sahi jawab: ${revealed[qid]?.answer ?? q.answer}`)} — {revealed[qid]?.solutionHi ?? q.solutionHi}</p>}
                  </div>
                );
              })}
              <button className="btn-primary" onClick={() => submitPractice(dpp)}>{L("Check answers","Jawab check karo")}</button>
            </div>
          ))}
        </section>
      )}

      {tab === "results" && (access === "student" || isTeacher) && (
        <section className="space-y-4">
        {isTeacher && <div className="card space-y-3">
          <h3 className="text-xl font-black text-brand">{L("Student marks, rank and report","Bachcho ke number, rank aur report")}</h3>
          <p className="text-sm text-slate-600">{L("Write one student per line: Name, Marks. Rank, average and topper come automatically.","Har line me ek bachcha likho: Naam, Number. Rank, average aur topper apne aap aayega.")}</p>
          <label className="font-semibold">{L("Total marks","Kul number")}
            <input type="number" min={1} max={500} className="input mt-1 w-32" value={marksTotal}
              onChange={(e) => setMarksTotal(Math.max(1, Number(e.target.value) || 50))} /></label>
          <textarea className="input min-h-32 w-full" value={marksText} onChange={(e) => setMarksText(e.target.value)}
            placeholder={"Rahul, 42\nPriya, 48"} />
          {(() => {
            const rows = marksText.split("\n").map((line) => {
              const parts = line.split(/[,\t]/); const name = (parts[0] ?? "").trim();
              const marks = Number((parts[1] ?? "").trim());
              return name && Number.isFinite(marks) ? { name, marks } : null;
            }).filter(Boolean) as { name: string; marks: number }[];
            const sorted = [...rows].sort((a, b) => b.marks - a.marks);
            const avg = rows.length ? Math.round(rows.reduce((a, x) => a + x.marks, 0) / rows.length * 10) / 10 : 0;
            const pass = rows.filter((x) => x.marks >= marksTotal * 0.33).length;
            return rows.length ? (<div className="space-y-2">
              <p className="font-bold">{L("Topper","Topper")}: {sorted[0].name} ({sorted[0].marks}/{marksTotal}) · {L("Average","Average")}: {avg} · {L("Pass","Pass")}: {pass}/{rows.length}</p>
              <div className="overflow-x-auto"><table className="w-full text-left">
                <thead><tr className="border-b"><th className="py-1">Rank</th><th>{L("Name","Naam")}</th><th>{L("Marks","Number")}</th><th>%</th><th>{L("Result","Result")}</th></tr></thead>
                <tbody>{sorted.map((x, i) => {
                  const rank = 1 + sorted.filter((y) => y.marks > x.marks).length;
                  return (<tr key={i} className="border-b"><td className="py-1 font-black">{rank}</td><td>{x.name}</td>
                    <td>{x.marks}/{marksTotal}</td><td>{Math.round(x.marks / marksTotal * 100)}%</td>
                    <td>{x.marks >= marksTotal * 0.33 ? L("Pass","Pass") : L("Needs help","Madad chahiye")}</td></tr>);
                })}</tbody></table></div>
              <button className="btn-gold w-full py-3 font-black" onClick={() => {
                const lines = [`STUDY POINT AKBARNAGAR — Result Report (Total ${marksTotal})`,
                  `Topper: ${sorted[0].name} ${sorted[0].marks} | Average: ${avg} | Pass: ${pass}/${rows.length}`, "",
                  ...sorted.map((x) => `${1 + sorted.filter((y) => y.marks > x.marks).length}. ${x.name} — ${x.marks}/${marksTotal} (${Math.round(x.marks / marksTotal * 100)}%)`)];
                const blob = new Blob([lines.join("\n")], { type: "text/plain" });
                const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
                a.download = "result-report.txt"; a.click(); URL.revokeObjectURL(a.href);
              }}>⬇ {L("Download report","Report download karo")}</button>
            </div>) : <p className="text-sm text-slate-500">{L("Write names and marks above.","Upar naam aur number likho.")}</p>;
          })()}
        </div>}
        <div className="card space-y-2">
          <h3 className="font-bold text-brand">{tr(lang, "results")}</h3>
          {!chapterStats.length && <p>{L("No practice yet.","Abhi koi practice nahi hua hai.")}</p>}
          {chapterStats.map(({ chapter, total, correct, pct }) => (
            <div key={chapter.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
              <span>{chapter.biharNo}. {chapter.nameEn}</span>
              <span className="flex min-w-[220px] flex-1 items-center gap-2">
                <span className="progress-track flex-1"><span className="progress-fill block" style={{ width: `${pct ?? 0}%` }} /></span>
                {correct}/{total} {L("correct","sahi")} ({pct}%) {(pct ?? 100) < 40 && <span className="badge bg-red-200">{L("Weak — give a revision DPP","Kamzor — revision DPP do")}</span>}</span>
            </div>
          ))}
          <p className="text-sm text-slate-600">{L("Total students","Kul student")}: {state.students.length} · {L("Total attempts","Kul koshish")}: {state.attempts.length} · {L("DPPs made","Bane DPP")}: {state.dpps.length} ({L("published","publish")} {published.length})</p>
        </div>
        </section>
      )}

      {tab === "print" && isTeacher && (
        <section className="space-y-3">
          {printDpp && printQuestions.length > 0 && (
            <div ref={readyRef} id="dpp-ready" className="card scroll-mt-4 border-2 bg-green-50" style={{ borderColor: "#16a34a" }}>
              <h2 className="text-2xl font-black text-green-800">✓ {L("Your DPP is ready!","Tumhara DPP taiyaar hai!")} — {printDpp.title}</h2>
              <p className="mb-3 text-sm text-slate-600">{printQuestions.length} {L("questions. Download the PDF file and send it to students or print it. Answer key is a separate file for the teacher.","sawal. PDF file download karke students ko bhejo ya print karo. Answer key teacher ke liye alag file hai.")}</p>
              <button className="btn-gold w-full py-4 text-xl" disabled={Boolean(pdfBusy)} onClick={() => downloadPdf(false)}>
                {pdfBusy === "dpp" ? L("Making PDF…","PDF ban raha hai…") : `⬇ ${L("Download DPP PDF","DPP PDF download karo")}`}</button>
              <button className="btn-ghost mt-2 w-full py-3" disabled={busy} onClick={() => generate()}>
                {busy ? L("Building new questions…","Naye sawal ban rahe hain…") : `↻ ${L("Make a NEW DPP again (new questions, never repeat)","Dobara NAYA DPP banao (naye sawal, repeat kabhi nahi)")}`}</button>
              <button className="btn-primary mt-2 w-full py-3 text-lg" disabled={Boolean(pdfBusy)} onClick={() => downloadPdf(true)}>
                {pdfBusy === "key" ? L("Making PDF…","PDF ban raha hai…") : `⬇ ${L("Download Answer Key PDF (teacher only)","Answer Key PDF download karo (sirf teacher)")}`}</button>
            </div>
          )}
          <div className="card flex flex-wrap items-end gap-3">
            <label>{L("Which DPP?","Kaun sa DPP?")}
              <select className="input" value={printDpp?.id ?? ""} onChange={(e) => setPrintDppId(e.target.value)}>
                {state.dpps.map((d) => <option key={d.id} value={d.id}>{d.scheduledFor} — {d.title} ({d.questionIds.length} {L("questions","sawal")}){d.published ? L(" · published"," · publish") : ""}</option>)}
              </select></label>
            <button className="btn-ghost" onClick={() => setShowKey(!showKey)}>{showKey ? L("Show paper","Paper dikhao") : tr(lang, "answerKey")}</button>
            <button className="btn-primary" onClick={() => window.print()}>{L("Print paper","Paper print karo")}</button>
            {printDpp && <button className="btn-ghost" onClick={async () => {
              const next = !printDpp.published;
              update((s) => { s.dpps = s.dpps.map((d) => d.id === printDpp.id ? { ...d, published: next } : d); return s; });
              if (remote && session) {
                try { await (await loadDb()).setDppPublished(printDpp.id, next); }
                catch (err) { setMsg(L(`Publish state not saved: ${String(err)}`,`Publish save nahi hua: ${String(err)}`)); }
              }
            }}>
              {printDpp.published ? L("Unpublish","Publish hatao") : L("Publish for students","Students ke liye publish karo")}</button>}
          </div>
          {printDpp
            ? <PrintPaper title={printDpp.title} questions={printQuestions} answerKey={showKey} options={{ ...paperOptions, ...metaForDpp(printDpp) }} />
            : <p>{L('No DPP yet — choose a chapter and tap Generate first.',"Abhi koi DPP nahi bana hai — pehle chapter chuno aur Generate dabao.")}</p>}
        </section>
      )}
      {tab === "students" && isTeacher && (
        <section className="space-y-3">
          <div className="card space-y-3">
            <h2 className="text-2xl font-black text-brand">{L("Students — permission","Students — permission")}</h2>
            <p className="font-semibold text-slate-700">{L(
              "Student tabhi andar aayega jab tum permission doge: ya ye join code use do, ya neeche list se Approve dabao. Bina permission use koi DPP nahi dikhega.",
              "Student tabhi andar aayega jab tum permission doge: ya ye join code use do, ya neeche list se Approve dabao. Bina permission use koi DPP nahi dikhega.")}</p>
            <p className="text-lg">{L("Join code:","Join code:")} <strong className="rounded-lg bg-brand-light px-3 py-1 text-2xl tracking-widest">{teacherJoinCode || "…"}</strong></p>
            <div className="flex flex-wrap gap-2">
              <input className="input max-w-xs uppercase" value={newJoinCode}
                onChange={(e) => setNewJoinCode(e.target.value)}
                placeholder={L("New join code","Naya join code")} aria-label={L("New join code","Naya join code")} />
              <button className="btn-ghost px-4 py-2 font-black" disabled={busy || newJoinCode.trim().length < 4}
                onClick={async () => {
                  setBusy(true);
                  try { const db = await loadDb(); await db.setJoinCode(newJoinCode);
                    setTeacherJoinCode(await db.getJoinCode()); setNewJoinCode("");
                    setMsg(L("Join code badal gaya — purana code ab nahi chalega.","Join code badal gaya — purana code ab nahi chalega."));
                  } catch (e) { setMsg(friendlyError(e)); }
                  setBusy(false);
                }}>{L("Code badlo","Code badlo")}</button>
              <button className="btn-ghost px-4 py-2 font-black" onClick={() =>
                loadDb().then((db) => db.listStudentProfiles()).then(setStudentProfiles).catch(() => {})}>
                ↻ {L("Refresh","Dobara dekho")}</button>
            </div>
          </div>
          {!studentProfiles.length && <p className="card text-slate-500">{L(
            "Abhi koi student account nahi bana hai. Student account banayega to yahan naam dikhega — Approve dabate hi use DPP dikhne lagega.",
            "Abhi koi student account nahi bana hai. Student account banayega to yahan naam dikhega — Approve dabate hi use DPP dikhne lagega.")}</p>}
          {(["pending", "approved", "blocked"] as const).map((st) => {
            const rows = studentProfiles.filter((x) => x.status === st);
            if (!rows.length) return null;
            return (
              <div key={st} className="card space-y-2">
                <h3 className="font-black text-brand">{st === "pending"
                  ? L("Permission baki hai","Permission baki hai")
                  : st === "approved" ? L("Permission mil gayi","Permission mil gayi")
                  : L("Band kiye hue","Band kiye hue")} ({rows.length})</h3>
                {rows.map((x) => (
                  <div key={x.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
                    <span className="font-semibold">{x.displayName}
                      <span className="text-sm text-slate-500"> · {new Date(x.createdAt).toLocaleDateString("en-IN")}</span></span>
                    <span className="flex gap-1">
                      {st !== "approved" && <button className="btn-gold px-3 py-1 text-sm font-black" disabled={busy}
                        onClick={async () => { setBusy(true);
                          try { await (await loadDb()).setStudentStatus(x.id, "approved");
                            setStudentProfiles(await (await loadDb()).listStudentProfiles());
                            setMsg(L(`${x.displayName} ko permission mil gayi.`,"Permission mil gayi."));
                          } catch (e) { setMsg(friendlyError(e)); } setBusy(false); }}>
                        ✓ {L("Approve karo","Approve karo")}</button>}
                      {st !== "blocked" && <button className="btn-ghost px-3 py-1 text-sm font-black text-red-700" disabled={busy}
                        onClick={async () => { setBusy(true);
                          try { await (await loadDb()).setStudentStatus(x.id, "blocked");
                            setStudentProfiles(await (await loadDb()).listStudentProfiles());
                          } catch (e) { setMsg(friendlyError(e)); } setBusy(false); }}>
                        ✕ {L("Band karo","Band karo")}</button>}
                    </span>
                  </div>
                ))}
              </div>
            );
          })}
        </section>
      )}
      {tab === "feedback" && isTeacherSession && (
        <section className="space-y-3">
          <div className="card">
            <h2 className="text-2xl font-black text-brand">{L("Feedback received","Aaya hua feedback")} ({feedbackList.length})</h2>
            <p className="text-sm text-slate-600">{L(
              "Everything users sent from the Feedback button, newest first. Nothing changes on the website by itself — work happens only after your approval.",
              "Feedback button se jo bhi baat aayi hai, nayi wali sabse upar. Website apne aap kuch nahi badlegi — kaam sirf tumhari haan ke baad hoga.")}</p>
            <button className="btn-ghost mt-2" onClick={() =>
              import("@/lib/feedback").then((m) => m.listFeedback()).then(setFeedbackList).catch((e) => setFeedbackError(String(e)))}>
              ↻ {L("Refresh","Dobara dekho")}</button>
          </div>
          {feedbackError && <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm">
            {L("Feedback list could not load — feedback.sql may still need to run in Supabase. ","Feedback list nahi khuli — Supabase me feedback.sql chalana baki ho sakta hai. ")}{feedbackError}</p>}
          {!feedbackList.length && !feedbackError && <p className="card text-slate-500">
            {L("No feedback yet. When someone reports a problem in the Talk Me chat, it will appear here with date, type and message.",
                "Abhi koi feedback nahi aaya hai. Koi Talk Me chat se problem batayega to date, type aur baat ke saath yahan dikhega.")}</p>}
          {feedbackList.map((f) => (
            <div key={f.id} className="card">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className={`badge ${f.type === "liked" ? "bg-green-200" : f.type === "problem" ? "bg-red-200" : "bg-amber-200"}`}>
                  {f.type === "liked" ? L("Liked","Achha laga") : f.type === "problem" ? L("Problem","Problem") : L("Change wanted","Change chahiye")}</span>
                <span className="badge bg-brand-light">{new Date(f.created_at).toLocaleString("en-IN")}</span>
                {f.name && <span className="badge bg-slate-100">{f.name}</span>}
                {f.chapter && <span className="badge bg-slate-100">{f.chapter}{f.level ? ` · ${f.level}` : ""}</span>}
                {f.page && <span className="badge bg-slate-100">{L("Page","Page")}: {f.page}</span>}
              </div>
              <p className="mt-2 whitespace-pre-wrap">{f.message}</p>
            </div>
          ))}
        </section>
      )}
      <footer className="mt-6 text-center text-sm text-slate-500">
        {L("Study Point, Akbarnagar · Version 20 Dec · Questions are original, not copied from any book · Students never get the answer key with the DPP","Study Point, Akbarnagar · Version 20 Dec · Sawal original hain, kisi kitab se copy nahi · Answer key students ko DPP ke saath nahi milti")}
      </footer>
      </main>
      {/* Desktop sidebar */}
      {<aside className="order-first sticky top-4 hidden h-fit w-64 shrink-0 lg:block">
        <div className="card space-y-1 p-3">
          {visibleTabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`nav-item ${tab === t.id ? "active" : ""}`}>
              <span aria-hidden className="text-lg">{t.icon}</span>{t.label}
            </button>
          ))}
          <div className="gold-rule mt-3" />
          <p className="px-2 pt-2 text-xs text-slate-500">Bihar Board + NCERT · {L("Hindi medium questions","Hindi medium sawal")}<br/>{L("Every question checked, never repeated","Har sawal check ke baad, repeat kabhi nahi")}</p>
        </div>
      </aside>}
      {/* Phone sticky download bar: visible as soon as a DPP is ready */}
      {justGeneratedDpp && !readyBarDismissed && !flow && tab !== "download" && isTeacher && (
        <div className="fixed bottom-[72px] left-2 right-2 z-[70] flex items-center gap-2 rounded-2xl border-2 border-green-600 bg-green-50 p-2 shadow-card lg:bottom-4 lg:left-auto lg:right-4 lg:w-[480px]" role="status">
          <span className="min-w-0 flex-1 truncate px-1 font-black text-green-800">✓ {justGeneratedDpp.title}</span>
          <button className="btn-gold shrink-0 px-5 py-4 text-lg" disabled={Boolean(pdfBusy)}
            onClick={() => downloadPdf(false, justGeneratedDpp)}>
            {pdfBusy === "dpp" ? L("Making PDF…","PDF ban raha hai…") : `⬇ ${L("Download PDF","PDF download karo")}`}</button>
          <button className="btn-ghost shrink-0 px-2 py-2" aria-label={L("Close","Band karo")}
            onClick={() => setReadyBarDismissed(true)}>✕</button>
        </div>
      )}
      {/* ONE-TAP progress overlay: har step bada aur saaf.
          Generating -> PDF -> Done (fallback link ke saath) / Error (retry). */}
      {flow && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-live="polite">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-card">
            {(flow.stage === "generating" || flow.stage === "pdf") && (
              <div className="mx-auto mb-4 h-16 w-16 animate-spin rounded-full border-8 border-brand-light border-t-brand" aria-hidden />
            )}
            {flow.stage === "done" && <div className="mb-3 text-6xl" aria-hidden>✅</div>}
            {flow.stage === "error" && <div className="mb-3 text-6xl" aria-hidden>⚠️</div>}
            <p className="text-2xl font-black text-brand">
              {flow.stage === "generating" && L("DPP is being made…","DPP ban raha hai…")}
              {flow.stage === "pdf" && L("PDF is downloading…","PDF download ho raha hai…")}
              {flow.stage === "done" && L("PDF downloaded!","PDF download ho gaya!")}
              {flow.stage === "error" && L("Something stopped","Kuch ruk gaya")}
            </p>
            <p className="mt-1 font-bold text-slate-700">{flow.title}</p>
            <ol className="mx-auto mt-4 max-w-xs space-y-1 text-left font-semibold">
              <li>{flow.stage === "generating" ? "⏳" : flow.stage === "error" ? "•" : "✓"} {L("Questions ready (30, new, checked)","Sawal taiyaar (30, naye, check hue)")}</li>
              <li>{flow.stage === "pdf" ? "⏳" : flow.stage === "done" ? "✓" : "•"} {L("PDF file made","PDF file bani")}</li>
              <li>{flow.stage === "done" ? "✓" : "•"} {L("Download started on your phone","Phone me download shuru")}</li>
            </ol>
            {flow.detail && <p className="mt-3 text-slate-600">{flow.detail}</p>}
            {(flow.stage === "generating" || flow.stage === "pdf") && (
              <p className="mt-3 font-semibold text-slate-500">{L("Please wait — do not press back.","Thoda ruko — back mat dabao.")}</p>
            )}
            {flow.stage === "done" && flow.fallbackUrl && (
              <>
                <p className="mt-3 text-slate-600">{L(
                  "If the download did not start, tap this big button:",
                  "Agar download shuru nahi hua, to ye bada button dabao:")}</p>
                <a href={flow.fallbackUrl} download={flow.fallbackName}
                  className="btn-gold mt-2 w-full py-4 text-xl font-black">
                  ⬇ {L("Tap here to download PDF","PDF yahan dabakar download karo")}</a>
                <button className="btn-primary mt-3 w-full py-3 text-lg"
                  onClick={() => { setFlow(null); void downloadPdf(true); }}>
                  ⬇ {L("Answer Key PDF (teacher only)","Answer Key PDF (sirf teacher)")}</button>
                <button className="btn-ghost mt-3 w-full py-3 text-lg" onClick={() => setFlow(null)}>
                  {L("Done — close","Ho gaya — band karo")}</button>
              </>
            )}
            {flow.stage === "error" && (
              <>
                <button className="btn-gold mt-4 w-full py-4 text-xl font-black"
                  onClick={() => flowRetryRef.current?.()}>
                  ↻ {L("Try again","Dobara try karo")}</button>
                <button className="btn-ghost mt-3 w-full py-3 text-lg" onClick={() => setFlow(null)}>
                  {L("Close","Band karo")}</button>
              </>
            )}
          </div>
        </div>
      )}
      <FeedbackAssistant lang={lang} page={tab}
        chapter={chapterById(selChapter)?.nameEn ?? selChapter} level={difficultyPreset} />
      {/* Phone bottom navigation */}
      {<nav className="bottom-nav" aria-label="Main">
        {visibleTabs.slice(0, 5).map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={tab === t.id ? "active" : ""}>
            <span aria-hidden className="text-lg leading-none">{t.icon}</span>{t.label.split(" ")[0]}
          </button>
        ))}
      </nav>}
    </div>
  );
}
