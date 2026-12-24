"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CHAPTERS, DPP_CHAPTERS, RD10_CHAPTERS, chapterById, chaptersForClass } from "@/lib/syllabus";
import { DEFAULT_CONFIG, DIFFICULTY_LABELS, type Difficulty, type Dpp, type DppConfig, type DppType, type Question, type QuestionStatus, type Role } from "@/lib/types";
import { loadState, safeSetItem, saveState, uid, type AppState, emptyState } from "@/lib/store";
import { tr, type Lang } from "@/lib/i18n";
import { PrintPaper } from "@/components/PrintPaper";
import InstallApp from "@/components/InstallApp";
import { TeachingSection } from "@/components/TeachingSection";
import { GetPercentageSection, type PercentageSegment, type PercentageSubSegment, type TestMarksPlan } from "@/components/GetPercentageSection";
import { SessionSection } from "@/components/SessionSection";
import { GET_PLAN_KEY, TEACHING_KEY, currentSessionBank, isCurrentSessionDpp,
  loadSession, newSessionId, resetStateForNewSession, resetTeachingStatuses,
  saveSession, type SessionInfoLocal } from "@/lib/session";
import { LEVEL_PRESET, allocate, matchChapterNameAsSubTopic, matchSubTopicAsChapter, matchTeachingSubTopic, matchTeachingTopic, type LevelKey } from "@/lib/getPlan";
import { cleanDraft, draftToQuestion, isMj05Class, isRataOrDuplicate, loadPhotoRecords,
  markRefillFail, markRefillSuccess, normName, referenceTextsForRefill, refillDue,
  removePhotoRecordsForClass, resolveSubTopic, savePhotoRecord,
  saveRecordScope,
  touchRefillTry, HYBRID_LEVELS,
  type AiDraft, type PhotoRecord } from "@/lib/hybrid";
import { STANDARD_CLASSES, baseClassOfCustom, classDisplayName, createCustomClass,
  customClassNameError, deleteCustomClass, isCustomClassId,
  loadCustomClasses, setCustomClassBase, type CustomClass } from "@/lib/customClasses";
import { mcqFirst, rotateDirections } from "@/lib/direction";
import { conceptKey, hasNearDuplicate, questionTypeOf, typeCapOf } from "@/lib/duplicates";
import { questionOptionsOk, questionEnglishReady, englishOptions, englishOptionText, hasDevanagari, hasUsableEnglishText } from "@/lib/mcqOptions";
import { questionFitsChapter } from "@/lib/mixTemplates";
import { bankQuestionFitsSlice } from "@/lib/bankMatch";
import { assignTestMarks, deriveMarksPlan, questionMarksOf, restoreTestMarks, totalMarksOf } from "@/lib/marks";
import { questionQualityOk, stripFigureAnswer } from "@/lib/questionQuality";
import { applyFigureRule, figureNeeded, prioritizeFigureQuestions } from "@/lib/figure";
import { figureQuotaOf, namesMatch, questionOutOfScope,
  scopeHasFigureConcept, scopeWithFamilies, sourceScopeOf,
  subNamesMatch } from "@/lib/sourceScope";
import { basicGeometryFigureDrafts } from "@/lib/basicGeometryFigure";
import { symmetryFigureDrafts } from "@/lib/symmetryFigure";
import { baseClassOfCustomName } from "@/lib/customClasses";
import { mathPlain } from "@/lib/mathText";
import { aiReasonText } from "@/lib/aiGuard";
import { runChunks } from "@/lib/translateChunks";
import { recordRename, renameInPhotoRecords, renameInState,
  resolveRenamedChapter, resolveRenamedSub } from "@/lib/renameChapter";
import { isTodayStamp, localDayKey } from "@/lib/dayCommand";
import { APP_VERSION_LABEL } from "@/lib/version";
import { filterHistory } from "@/lib/historySearch";
import dynamic from "next/dynamic";
import type { TeacherSession } from "@/lib/db";
import { applySnapshot, collectSnapshot, deletionsFromChange,
  isPredeterminedTeacherEmail, mergeSnapshots, snapshotHash, SYNC_KEYS,
  type SyncDeletions, type TeacherSnapshot } from "@/lib/teacherSync";
import { BACKUP_MAX_BYTES, backupFileName, backupSummary, createBackup,
  parseBackup, restoreBackup } from "@/lib/backup";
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

type Tab = "home" | "progress" | "builder" | "bank" | "schedule" | "results" | "print" | "download";
const STATUS_COLOR: Record<QuestionStatus, string> = {
  generated: "bg-slate-200", approved: "bg-green-200", used: "bg-blue-200",
  rejected: "bg-red-200", quarantined: "bg-amber-200", archived: "bg-slate-300",
};

export default function Home() {
  const [lang, setLangState] = useState<Lang>("en");
  // Interface bhasha ek saaf chunav, pasand yaad rahe (Batch 4,
  // Problem 24): refresh/back par wahi bhasha khulegi jo teacher
  // ne chuni thi. Ye screen ki bhasha hai; sawal ki bhasha Get me
  // alag se chuni jati hai.
  const setLang = (next: Lang) => {
    setLangState(next);
    try { localStorage.setItem("dpp-ui-lang-v1", next); } catch { /* ignore */ }
  };
  const L = (en: string, wa: string) => (lang === "en" ? en : wa);
  // Level screen/paper/title par kabhi nahi (23 Dec): purane
  // paper ke title me "(Basic)" chipka ho to dikhate samay hata
  // do. Level chunne wale button teacher ka command hain, woh
  // waise hi rahenge — sirf label wala dikhawa band hai.
  const cleanPaperTitle = (title: string) => (title ?? "")
    .replace(/\s*\((Basic|Medium|Moderate|Advance|Advanced|Mixed|Olympiad(\/IIT)?|Teacher % plan)\)\s*$/i, "")
    .trim();
  const [saveError, setSaveError] = useState("");
  // Normal insaan ke liye simple error — technical table/database naam kabhi nahi.
  const friendlyError = (e: unknown) => {
    const raw = e instanceof Error ? e.message : String(e);
    // Page-fit wala imaandaar message jaisa hai waisa dikhao.
    if (/page me padhne layak|page ka nahi ban sakta|will not fit readably|cannot be made in/i.test(raw)) return raw;
    // Galat/khaali chapter ki saaf galti bhi jaisi hai waisi dikhao —
    // "kuch ruk gaya" bolne se teacher ko wajah pata nahi chalegi.
    if (/DPP was not made|paper was not made/i.test(raw)) return raw;
    if (/permission|table|database|supabase|rls|policy|relation|column|schema/i.test(raw))
      return L("Record could not be saved right now. Your paper is still ready to download.",
               "Record abhi save nahi ho paya. Tumhara DPP download ke liye taiyaar hai.");
    if (/fetch|network|internet|abort|timeout/i.test(raw))
      return L("Internet is slow. Please try once more.", "Internet slow hai. Ek baar phir try karo.");
    return L("Something stopped. Please try once more.", "Kuch ruk gaya. Ek baar phir try karo.");
  };
  const [tab, setTab] = useState<Tab>("home");
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [state, setState] = useState<AppState>(emptyState);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState("");
  // builder
  const [dppType, setDppType] = useState<DppType>("topic");
  const [selChapters, setSelChapters] = useState<string[]>(["rd10-01"]);
  const [selChapter, setSelChapter] = useState("rd10-01");
  const [selTopic, setSelTopic] = useState("all"); // "all" = whole chapter
  const [difficultyPreset, setDifficultyPreset] = useState("medium");
  // Khaali-box niyam: sawal-ginti pehle se bhari nahi aayegi (30 chipka
  // nahi rahega) — teacher khud chune, tabhi paper banega.
  const [config, setConfig] = useState<DppConfig>({ ...DEFAULT_CONFIG, count: 0 });
  const [busy, setBusy] = useState(false);
  const [genBusy, setGenBusy] = useState(false);
  const [genProgress, setGenProgress] = useState("");
  // Ban raha paper DPP hai ya Test Paper — banner sahi naam bole
  // (Batch C, point 22: Test Paper par "DPP ban raha hai" nahi).
  const [genPaperType, setGenPaperType] = useState<"dpp" | "test">("dpp");
  const paperNameOf = (t?: string) => t === "test" ? "Test Paper" : "DPP";
  const [justGeneratedId, setJustGeneratedId] = useState("");
  const [readyBarDismissed, setReadyBarDismissed] = useState(false);
  const readyRef = useRef<HTMLDivElement | null>(null);
  const downloadRef = useRef<HTMLElement | null>(null);
  const [pdfBusy, setPdfBusy] = useState<"dpp" | "key" | "">("");
  // Preview khulte hi PDF peeche taiyaar (Manish 20 Dec raat: download
  // click par nahi ho raha tha — click ke baad lamba build chalta tha
  // aur phone auto-download rok deta tha). Taiyaar PDF ka button seedha
  // link hoga, click = turant download.
  const [pdfPreparing, setPdfPreparing] = useState(false);
  const pdfPrepareKeyRef = useRef("");
  // Preview me galti/sudhar (Manish 20 Dec): sawal badlo + galti batao.
  const [replaceBusy, setReplaceBusy] = useState<number | null>(null);
  const [galtiText, setGaltiText] = useState("");
  const [galtiQNo, setGaltiQNo] = useState("");
  const [galtiMsg, setGaltiMsg] = useState("");
  // ONE-TAP flow overlay: level dabate hi DPP bane aur PDF download ho.
  // Har step bade aksharon me dikhe; fail ho to saaf message + retry.
  // Chupchaap fail kabhi nahi (phone par yahi dikkat thi).
  type FlowStage = "generating" | "pdf" | "done" | "error";
  // flow me DPP ki pehchan pakki rahegi — Answer Key button usi DPP ki
  // key dega, kisi aur (purane/last) DPP ki nahi (Batch 1, Problem 16).
  const [flow, setFlow] = useState<{ stage: FlowStage; title: string; detail?: string;
    paperType?: "dpp" | "test";
    fallbackUrl?: string; fallbackName?: string; pageFitPages?: number;
    dppId?: string; answerKey?: boolean } | null>(null);
  const flowRetryRef = useRef<(() => void) | null>(null);
  // DPP bante hi pura alag download page: bada button, kahin chhupa nahi.
  const [lastMade, setLastMade] = useState<{ dpp: Dpp; questions: Question[];
    chapterId: string; level: string; fallbackUrl?: string; fallbackName?: string;
    pdfInfo?: string; pdfError?: string; recordNote?: string; pageFitPages?: number } | null>(null);
  const flowUrlRef = useRef("");
  // Download link ki malkiyat (Batch 1, Problem 38): taiyaar DPP PDF ka
  // link aur overlay ka link alag-alag hisaab me rahenge. Pehle Answer
  // Key download hote hi taiyaar DPP wala link revoke ho jata tha aur
  // DPP button murda pad jata tha. Ab ek kaam ka link tabhi band hoga
  // jab dusra kaam usi link ko use na kar raha ho.
  const liveUrlsRef = useRef<Map<string, string>>(new Map());
  const setLiveUrl = (purpose: string, url: string) => {
    const old = liveUrlsRef.current.get(purpose);
    liveUrlsRef.current.set(purpose, url);
    if (old && old !== url
      && ![...liveUrlsRef.current.values()].includes(old))
      URL.revokeObjectURL(old);
  };
  const lastPlanRef = useRef<{ segments: PercentageSegment[]; total: number; mcq: number; subjective: number; testPlan?: TestMarksPlan; paperDate?: string; paperPages?: number } | null>(null);
  // Batch B point 9: pichle chapter ke revision sawal chup-chaap
  // kabhi nahi ghusenge — Home one-tap me sirf wahi chapter jo
  // teacher ne dabाया. Revision mix ka koi button hi nahi tha,
  // phir bhi har DPP me 20% pichla chapter aa raha tha.
  const [revisionMix] = useState(false);
  // Teacher controls (Talk Me demands): language, MCQ split, pages,
  // Test Paper, 50-50 mix, logo/watermark. Saved on this device.
  const [qLang, setQLang] = useState<"hi" | "en">("hi");
  const [paperType, setPaperType] = useState<"dpp" | "test">("dpp");
  const [mcqCount, setMcqCount] = useState(0);
  const [targetPages, setTargetPages] = useState(0); // 0 = auto
  // Test Paper marks/time: pehle se bhara kuch nahi — Get me teacher
  // bharta hai, kul marks apne aap judta hai, yahan sirf paper ke liye.
  const [testMarks, setTestMarks] = useState<number | null>(null);
  const [testMinutes, setTestMinutes] = useState<number | null>(null);
  const [mix5050, setMix5050] = useState(false);
  const [logoDataUrl, setLogoDataUrl] = useState("");
  const [watermark, setWatermark] = useState("");
  const [instituteName, setInstituteName] = useState("");
  const [selClass, setSelClass] = useState<number | null>(null);
  const [builderClass, setBuilderClass] = useState(10); // Get form: Class 3-10
  // Ek hi class har jagah (Manish 20 Dec 18:13): Home/Get/Teaching teeno
  // me wahi class rahegi jo teacher ne chuni hai. Pehle Teaching har
  // reload par Class 6 par reset ho jata tha aur Get/Home se alag chal
  // raha tha — Class 10 ke irade se banaya DPP Class 6 chhap gaya.
  const [progressClass, setProgressClass] = useState(10);
  const setTeacherClass = (cls: number) => {
    setSelClass(cls); setBuilderClass(cls); setProgressClass(cls);
  };
  // Teacher ki banayi nayi class (Manish 20 Dec 19:29): naam khud likho,
  // poori class system me ready — Teaching/bank/Get/numbering sab alag.
  const [customClasses, setCustomClasses] = useState<CustomClass[]>([]);
  const [newClassName, setNewClassName] = useState("");
  // Nayi class ka level teacher banate samay chunta hai — naam se
  // andaza nahi, har nayi class ke liye Manish ko batana nahi (22 Dec).
  const [newClassBase, setNewClassBase] = useState("");
  const [newClassError, setNewClassError] = useState("");
  const [deleteClassAsk, setDeleteClassAsk] = useState<CustomClass | null>(null);
  const classNameOf = (cls: number) => classDisplayName(cls, customClasses);
  const baseClassOf = (cls: number) => isCustomClassId(cls)
    ? baseClassOfCustom(customClasses.find((c) => c.id === cls)) : undefined;
  // Level-bandish ke liye asal class: custom class ka teacher-chuna
  // level, warna wahi class. Sab classes, DPP+Test Paper dono.
  const levelClassOf = (cls: number) => baseClassOf(cls)
    ?? (cls >= 3 && cls <= 10 ? cls : undefined);
  const allClassOptions = [
    ...STANDARD_CLASSES.map((c) => ({ id: c, name: `Class ${c}` })),
    ...customClasses.map((c) => ({ id: c.id, name: c.name })),
  ];
  const makeCustomClass = () => {
    // Batch B point 16: level chune bina class nahi banegi — naam
    // me class number ho (Class 11) to wahi level pakka hai.
    if (!newClassBase && !baseClassOfCustomName(newClassName)) {
      setNewClassError(L(
        "First choose which class level this class is — then tap Make class. Without the level, questions can come at the wrong level.",
        "Pehle chuno ki ye class kis class ke level ki hai — phir Class banao dabao. Level bina sawal galat level ke aa sakte hain."));
      return;
    }
    const err = customClassNameError(newClassName, customClasses);
    if (err) {
      setNewClassError(err === "empty"
        ? L("Write the class name first — e.g. Class 11 or Olympiad Batch.",
            "Pehle class ka naam likho — jaise Class 11 ya Olympiad Batch.")
        : err === "long"
        ? L("Keep the class name short (40 letters at most).",
            "Class ka naam chhota rakho (zyada se zyada 40 akshar).")
        : L("This class already exists. Write another name.",
            "Ye class pehle se hai. Dusra naam likho."));
      return;
    }
    const created = createCustomClass(newClassName, newClassBase ? Number(newClassBase) : undefined);
    if (!created) {
      setNewClassError(L("Class could not be made. Please try once more.",
        "Class nahi ban payi. Ek baar phir try karo."));
      return;
    }
    setCustomClasses(loadCustomClasses());
    setNewClassName(""); setNewClassBase(""); setNewClassError(""); setDeleteClassAsk(null);
    setTeacherClass(created.id);
    setMsg(L(`✓ ${created.name} is ready. Add your chapters in Teaching, send photo/PDF — questions will fill its own bank.`,
      `✓ ${created.name} taiyaar hai. Teaching me apne chapter add karo, photo/PDF bhejo — sawal iske apne bank me bharenge.`));
  };
  // Class hatana: pakka poochhne ke baad hi. Sirf usi class ka record
  // mitega — Teaching chapter, Get plan, bank sawal, paper, photo record.
  const removeCustomClass = (target: CustomClass) => {
    deleteCustomClass(target.id);
    setCustomClasses(loadCustomClasses());
    try {
      const raw = localStorage.getItem(TEACHING_KEY);
      if (raw) { const byClass = JSON.parse(raw); delete byClass[String(target.id)];
        localStorage.setItem(TEACHING_KEY, JSON.stringify(byClass)); }
    } catch { /* record kharab ho to chhodo */ }
    try {
      const raw = localStorage.getItem(GET_PLAN_KEY);
      if (raw) { const x = JSON.parse(raw);
        if (x?.byClass) { delete x.byClass[String(target.id)];
          localStorage.setItem(GET_PLAN_KEY, JSON.stringify(x)); } }
    } catch { /* ignore */ }
    removePhotoRecordsForClass(target.id);
    update((st) => {
      const goneDppIds = new Set(st.dpps
        .filter((d) => d.config.classNo === target.id).map((d) => d.id));
      const goneQuestionIds = new Set(st.dpps
        .filter((d) => goneDppIds.has(d.id)).flatMap((d) => d.questionIds));
      st.dpps = st.dpps.filter((d) => !goneDppIds.has(d.id));
      st.bank = st.bank.filter((q) => q.hybridClassNo !== target.id
        && !goneQuestionIds.has(q.id));
      st.attempts = st.attempts.filter((a) => !goneDppIds.has(a.dppId)
        && !goneQuestionIds.has(a.questionId));
      st.jobs = st.jobs.filter((j) => j.config.classNo !== target.id);
      return st;
    });
    if (lastMade?.dpp.config.classNo === target.id) setLastMade(null);
    setDeleteClassAsk(null);
    if (builderClass === target.id || selClass === target.id) {
      setTeacherClass(10); setSelClass(null);
    }
    setSessionEpoch((n) => n + 1); // Teaching/Get dobara padhein
    setMsg(L(`${target.name} removed, with its record. Other classes are safe.`,
      `${target.name} hata di gayi, uske record ke saath. Baaki class surakshit hain.`));
    window.scrollTo({ top: 0 });
  };
  const [homeCount, setHomeCount] = useState(0); // khaali box — teacher khud bharega
  // Ek hi sawal-ginti Home aur Get dono jagah (Manish 20 Dec 20:54):
  // pehle Home ka count alag, Get ka config.count alag tha aur Get wala
  // save bhi nahi hota tha — 50 choose karne par bhi Get purane 30 par
  // laut jata tha. Ab jo ginti teacher chune wahi dono jagah, aur
  // homeCount/paperType purani saved setting se NAHI aayenge (khaali-box
  // niyam): nayi baithak (naya session) me count khaali, paper DPP.
  // Teacher ka usi session me bhara/chuna hua refresh par na ude, isliye
  // sirf sessionStorage me rakha hai — tab band = saaf.
  const setTeacherCount = (n: number) => {
    setHomeCount(n); setConfig((c) => ({ ...c, count: n })); };
  const [marksText, setMarksText] = useState("Rahul, 42\nPriya, 48\nAmit, 35");
  const [marksTotal, setMarksTotal] = useState(50);
  const [customTopicName, setCustomTopicName] = useState("");
  const [customTopics, setCustomTopics] = useState<{ name: string; weight: number }[]>([]);
  // Session (Manish order 20 Dec): naam teacher khud set karega, box
  // khaali aayega. Reset par numbering/record/status naya, naam aur
  // bank bache rahenge. Epoch badalne par Teaching/Get dobara padhte hain.
  const [sessionInfo, setSessionInfo] = useState<SessionInfoLocal>({ id: "initial", name: "" });
  const [sessionEpoch, setSessionEpoch] = useState(0);
  useEffect(() => { setSessionInfo(loadSession()); }, []);
  const setSessionName = (name: string) => {
    setSessionInfo((cur) => { const next = { ...cur, name }; saveSession(next); return next; });
  };
  const [sessionStart, setSessionStart] = useState(4); // April
  const [sessionEnd, setSessionEnd] = useState(3); // March
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  useEffect(() => {
    const loadedCustom = loadCustomClasses();
    setCustomClasses(loadedCustom);
    try {
      // Ginti/paper-prakar bhi aaj ka command hai (point 15): wahi
      // tab kal se khula ho to purani ginti nahi lagegi, box khaali.
      const sessionDay = sessionStorage.getItem("dpp-session-command-day-v1");
      if (isTodayStamp(sessionDay)) {
        const sp = sessionStorage.getItem("dpp-session-paper-type-v1");
        if (sp === "dpp" || sp === "test") setPaperType(sp);
        const sc = Number(sessionStorage.getItem("dpp-session-count-v1"));
        if (Number.isFinite(sc) && sc > 0)
          setTeacherCount(Math.min(100, Math.max(5, Math.round(sc))));
      }
    } catch { /* session record na mile to khaali/DPP hi khulega */ }
    try {
      const savedUiLang = localStorage.getItem("dpp-ui-lang-v1");
      if (savedUiLang === "en" || savedUiLang === "wa") setLangState(savedUiLang);
      const raw = localStorage.getItem("dpp-teacher-settings");
      if (raw) { const x = JSON.parse(raw);
        if (!savedUiLang && (x.uiLang === "en" || x.uiLang === "wa"))
          setLangState(x.uiLang);
        // paperType purani setting se nahi lagega — default DPP hai,
        // usi session ka chuna hua upar sessionStorage se aata hai.
        if (x.qLang) setQLang(x.qLang); if (x.logoDataUrl) setLogoDataUrl(x.logoDataUrl);
        if (x.watermark) setWatermark(x.watermark); if (x.instituteName) setInstituteName(x.instituteName); if (x.customTopics) setCustomTopics(x.customTopics); if (x.sessionStart) setSessionStart(x.sessionStart); if (x.sessionEnd) setSessionEnd(x.sessionEnd);
        // homeCount bhi purani setting se nahi — khaali box khulega,
        // usi session ka bhara hua upar sessionStorage se aata hai.
        if ((x.builderClass>=3&&x.builderClass<=10)
          || loadedCustom.some((c) => c.id === x.builderClass))
          setTeacherClass(x.builderClass);
      }
    } catch { /* ignore */ }
    setSettingsLoaded(true);
  }, []);
  useEffect(() => {
    // Load se pehle default value save karke purani settings mat mitao.
    if (!settingsLoaded) return;
    try {
      sessionStorage.setItem("dpp-session-command-day-v1", localDayKey());
      sessionStorage.setItem("dpp-session-paper-type-v1", paperType);
      if (homeCount > 0) sessionStorage.setItem("dpp-session-count-v1", String(homeCount));
      else sessionStorage.removeItem("dpp-session-count-v1");
    } catch { /* session save na ho to bhi paper chalega */ }
    const ok = safeSetItem(localStorage, "dpp-teacher-settings",
      JSON.stringify({ qLang, uiLang: lang, logoDataUrl, watermark, instituteName, customTopics, sessionStart, sessionEnd, builderClass }));
    if (!ok) setSaveError(L(
      "Settings could not be saved on this device (storage may be full). They will work now, but may not stay after refresh. Download data backup from the top and free some space.",
      "Settings is device par save nahi ho payi (jagah bhari ho sakti hai). Abhi chalegi, par refresh ke baad nahi bachegi. Upar se Data download karke backup rakho aur kuch jagah khaali karo."));
  }, [settingsLoaded, qLang, lang, paperType, logoDataUrl, watermark, instituteName, customTopics, sessionStart, sessionEnd, homeCount, builderClass]);
  // Din badalte hi Home ka command bhi khaali (point 15): tab
  // raat bhar khula rahe to subah purani ginti/paper-prakar nahi
  // bachega. Get ke %/date ka watcher Get section me hai.
  const commandDayRef = useRef(localDayKey());
  useEffect(() => {
    const checkDay = () => {
      const today = localDayKey();
      if (today === commandDayRef.current) return;
      commandDayRef.current = today;
      setTeacherCount(0); setPaperType("dpp");
    };
    const timer = setInterval(checkDay, 20000);
    window.addEventListener("focus", checkDay);
    document.addEventListener("visibilitychange", checkDay);
    return () => { clearInterval(timer);
      window.removeEventListener("focus", checkDay);
      document.removeEventListener("visibilitychange", checkDay); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const paperOptions = { language: qLang, paperType,
    sessionName: sessionInfo.name.trim() || undefined,
    testMarks: testMarks ?? undefined, testMinutes: testMinutes ?? undefined,
    targetPages: targetPages || undefined, logoDataUrl: logoDataUrl || undefined,
    watermark: watermark || undefined, instituteName: instituteName || undefined };
  const chaptersOfClass = (cls: number) => cls === 10 ? RD10_CHAPTERS : chaptersForClass(cls);
  // Form me bhari cheezein paper header par: class, chapter.
  // Level paper par kabhi nahi (Manish 20 Dec) — andar ki baat hai.
  const metaForDpp = (dpp?: Dpp | null) => {
    if (!dpp) return {};
    const first = chapterById(dpp.chapterIds[0]);
    // Teacher ki banayi custom class (MJ 07 jaise) sabse pehle: uska
    // chapter book ki purani class se match ho sakta hai (Profit and
    // loss = Class 7), par paper MJ 07 ka hi hai. Pehle chapter wali
    // purani class uth jati thi, isliye English paper me options
    // Hindi aa gaye (Manish 22 Dec). Purani class ke paper me pehle
    // jaisa hi: chapter wali class.
    const metaClassNo = isCustomClassId(dpp.config.classNo ?? 0)
      ? dpp.config.classNo!
      : first?.classNo ?? dpp.config.classNo ?? 10;
    return { classNo: metaClassNo,
      className: dpp.config.className
        ?? (isCustomClassId(metaClassNo) ? classNameOf(metaClassNo) : undefined),
      paperNumber: dpp.config.paperNumber,
      sessionName: dpp.config.sessionName,
      // Badi line me sirf teacher ka Teaching wala chapter naam
      // (record me bandha hua); book chapter naam kabhi nahi.
      // Naam na ho to sirf "DPP N" aayega.
      chapterName: dpp.config.chapterName,
      chapterNumber: dpp.config.chapterNumber ?? dpp.config.paperNumber };
  };
  // Numbering (Manish order 20 Dec): class-wise alag. DPP = main session
  // number (kabhi peeche nahi) + Teaching ke ONGOING chapter ke naam ke
  // saath chapter number (naya chapter = 1 se). Percentage kitna bhi
  // badle, naam ongoing ka hi. Test = sirf session Test number.
  // Number history se nikalta hai, isliye sirf successful generate par
  // badhta hai; dobara download par wahi purana number chhapta hai.
  const classOfDpp = (d: Dpp) => isCustomClassId(d.config.classNo ?? 0)
    ? d.config.classNo!
    : chapterById(d.chapterIds[0])?.classNo
      ?? d.config.classNo
      ?? (Number(d.title.match(/Class (\d+)/)?.[1]) || 10);
  const ongoingChapterName = (cls: number): string | undefined => {
    try {
      const raw = localStorage.getItem(TEACHING_KEY);
      const topics = raw ? (JSON.parse(raw)[String(cls)] ?? []) : [];
      const ongoing = (Array.isArray(topics) ? topics : [])
        .filter((t: { status?: string }) => t?.status === "ongoing");
      // Ek se zyada ongoing hon to sabse naya add kiya hua (list ke aakhir wala).
      return ongoing.length ? String(ongoing[ongoing.length - 1].name) : undefined;
    } catch { return undefined; }
  };
  const numberingFor = (cls: number, type: "dpp" | "test", chapterName?: string) => {
    // Sirf abhi wale session ke paper gine jayenge — reset ke baad
    // numbering 1 se, purane session ke paper history me bache rahenge.
    const same = state.dpps.filter((d) => isCurrentSessionDpp(d, sessionInfo.id)
      && classOfDpp(d) === cls
      && (d.config.paperType ?? "dpp") === type
      && !d.title.includes("Weekly Test"));
    // Pehle ke bina-number wale paper bhi ginti me, taaki number dohra na ho.
    const paperNumber = Math.max(same.length,
      ...same.map((d) => d.config.paperNumber ?? 0)) + 1;
    const sess = { sessionId: sessionInfo.id,
      sessionName: sessionInfo.name.trim() || undefined };
    const className = isCustomClassId(cls) ? classNameOf(cls) : undefined;
    if (type === "test" || !chapterName)
      return { classNo: cls, className, paperNumber, ...sess };
    const sameChapter = same.filter((d) => d.config.chapterName === chapterName
      || (!d.config.chapterName && d.title.includes(chapterName)));
    const chapterNumber = Math.max(sameChapter.length,
      ...sameChapter.map((d) => d.config.chapterNumber ?? 0)) + 1;
    return { classNo: cls, className, paperNumber, chapterName, chapterNumber, ...sess };
  };
  // No-repeat pool: sirf abhi wale session me use hue sawal roke jayenge.
  const sessionBank = () => currentSessionBank(state.bank, state.dpps, sessionInfo.id);
  // Session reset (pakka karne ke baad hi SessionSection bulata hai):
  // numbering/record/status saaf, Teaching naam + bank sawal bache.
  const resetSession = () => {
    const next = { id: newSessionId(), name: sessionInfo.name };
    saveSession(next); setSessionInfo(next);
    try {
      const raw = localStorage.getItem(TEACHING_KEY);
      if (raw) localStorage.setItem(TEACHING_KEY,
        JSON.stringify(resetTeachingStatuses(JSON.parse(raw))));
    } catch { /* Teaching record kharab ho to use chhodo, naam na mite */ }
    try { localStorage.removeItem(GET_PLAN_KEY); } catch { /* ignore */ }
    setState((cur) => resetStateForNewSession(cur));
    setLastMade(null); setJustGeneratedId(""); setPrintDppId("");
    setReadyBarDismissed(true); setSessionEpoch((n) => n + 1);
    setMsg(L("New session started. Numbering is back to 1, chapter/sub-topic names and bank questions are safe. Mark the chapter Ongoing in Teaching.",
             "Naya session shuru ho gaya. Numbering phir 1 se hai, chapter/sub-topic ke naam aur bank ke sawal surakshit hain. Teaching me chapter ko Ongoing kar do."));
  };
  // Chapter/sub-topic naam sudharna (Batch C, point 17): Teaching
  // naam ke saath bank sawal, purana DPP/Test record, photo refill
  // record — sab me naam badle, numbering wahi rahe. Sirf usi class.
  const renameChapter = (p: { oldChapter: string; newChapter: string;
      subOld?: string; subNew?: string }) => {
    const cls = progressClass;
    // Beech me chalta photo/PDF kaam bhi naye naam ke sahi bank me
    // jaye (point 16) — badlav pehle yaad rakho.
    recordRename(cls, p.oldChapter, p.newChapter, p.subOld, p.subNew);
    update((st) => {
      const r = renameInState(st.bank, st.dpps, cls,
        p.oldChapter, p.newChapter, p.subOld, p.subNew);
      st.bank = r.bank; st.dpps = r.dpps;
      return st;
    });
    try {
      const records = renameInPhotoRecords(loadPhotoRecords(), cls,
        p.oldChapter, p.newChapter, p.subOld, p.subNew);
      localStorage.setItem("dpp-hybrid-photo-records-v1",
        JSON.stringify(records));
    } catch { /* photo record save na ho to bhi naam Teaching me badla hai */ }
    if (lastMade && lastMade.dpp.config.classNo === cls
        && p.subOld === undefined) {
      const r = renameInState([], [lastMade.dpp], cls,
        p.oldChapter, p.newChapter);
      if (r.dppsChanged) setLastMade({ ...lastMade, dpp: r.dpps[0] });
    }
  };
  // History pehchanne layak (Batch 4, Problem 26): samay, class,
  // bhasha, sawal, Test ho to marks/time — ek nazar me pata chale
  // kaun sa paper hai, galat wala download na ho.
  const historyMetaOf = (d: Dpp) => {
    const when = d.createdAt ? new Date(d.createdAt) : null;
    const whenText = when && !Number.isNaN(when.getTime())
      ? when.toLocaleString("en-IN", { day: "numeric", month: "short",
          year: "numeric", hour: "numeric", minute: "2-digit" })
      : d.scheduledFor;
    const isTest = d.config.paperType === "test";
    return [
      isTest ? "Test Paper" : "DPP",
      classNameOf(classOfDpp(d)),
      (d.config.language ?? "hi") === "en" ? "English" : "Hindi",
      `${d.questionIds.length} ${L("questions", "sawal")}`,
      isTest && d.config.testMarks ? `${d.config.testMarks} ${L("marks", "marks")}` : "",
      isTest && d.config.testMinutes ? `${d.config.testMinutes} ${L("minutes", "minute")}` : "",
      whenText,
      d.config.paperDate ? `${L("Paper date", "Paper date")}: ${d.config.paperDate}` : "",
      d.config.sessionName ? `Session: ${d.config.sessionName}` : "",
      d.published ? L("published", "publish") : "",
    ].filter(Boolean).join(" · ");
  };
  const [historyFilter, setHistoryFilter] = useState<"all" | "dpp" | "test">("all");
  // History khoj (Batch C, point 18): chapter naam, date ya number
  // likho — wahi paper milein. DPP/Test chunav upar wala hi chalega.
  const [historyQuery, setHistoryQuery] = useState("");
  const [historyDate, setHistoryDate] = useState("");
  const numberLabelOf = (cfg: DppConfig) => cfg.paperNumber
    ? `${cfg.paperType === "test" ? "Test" : "DPP"} No. ${cfg.paperNumber}`
      + (cfg.paperType !== "test" && cfg.chapterName
        ? ` · ${cfg.chapterName} DPP ${cfg.chapterNumber ?? cfg.paperNumber ?? 1}` : "")
    : "";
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
  // TEACHER LOGIN + SYNC (Manish order 21 Dec 2026):
  // Sirf ek teacher account, student option bilkul nahi. Login DPP ko
  // kabhi nahi rokega — bina login bhi pura system chalega. Login ho to
  // phone ka purana record server par chadh jayega aur laptop par wahi
  // record milega, taaki saalo ka PDF bank phone badalne par na ude.
  const remote = false; // purana student/permission flow band hi rahega
  const [teacherSession, setTeacherSession] = useState<TeacherSession | null>(null);
  const session = teacherSession
    ? { user: { id: teacherSession.userId }, accessToken: teacherSession.accessToken }
    : null;
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthModeState] = useState<"login" | "signup" | "forgot" | "recovery">("login");
  const authModeRef = useRef(authMode);
  const setAuthMode = (m: typeof authMode) => {
    authModeRef.current = m; setAuthModeState(m);
  };
  const [logoutAsk, setLogoutAsk] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncStatus, setSyncStatus] = useState("");
  const teacherRef = useRef<TeacherSession | null>(null);
  const syncingRef = useRef(false);
  const syncQueuedRef = useRef(false);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastHashRef = useRef("");
  const prevSnapshotRef = useRef<TeacherSnapshot | null>(null);
  const localUpdatedRef = useRef(0);
  const deletionsRef = useRef<Partial<SyncDeletions>>({});
  const suppressUntilRef = useRef(0);

  const saveSyncMeta = () => {
    try {
      localStorage.setItem("dpp-sync-meta-v1", JSON.stringify({
        updatedAt: localUpdatedRef.current,
        deletions: deletionsRef.current,
        lastHash: lastHashRef.current,
      }));
    } catch { /* sync meta na bache to bhi DPP chalega */ }
  };
  const collectLocalSnapshot = () =>
    collectSnapshot(localStorage, localUpdatedRef.current, deletionsRef.current);

  const applySettingsFromStorage = () => {
    const loadedCustom = loadCustomClasses();
    setCustomClasses(loadedCustom);
    try {
      const raw = localStorage.getItem("dpp-teacher-settings");
      if (!raw) return;
      const x = JSON.parse(raw);
      if (x.uiLang === "en" || x.uiLang === "wa") setLang(x.uiLang);
      // Sync wali purani setting se bhi paperType nahi lagega (khaali-box
      // niyam) — is session ka chuna hua hi rahega, warna DPP.
      if (x.qLang) setQLang(x.qLang);
      setLogoDataUrl(typeof x.logoDataUrl === "string" ? x.logoDataUrl : "");
      setWatermark(typeof x.watermark === "string" ? x.watermark : "");
      setInstituteName(typeof x.instituteName === "string" ? x.instituteName : "");
      if (x.customTopics) setCustomTopics(x.customTopics);
      if (x.sessionStart) setSessionStart(x.sessionStart);
      if (x.sessionEnd) setSessionEnd(x.sessionEnd);
      // homeCount sync se bhi nahi lagega — count box khaali/session wala.
      if ((x.builderClass >= 3 && x.builderClass <= 10)
        || loadedCustom.some((c) => c.id === x.builderClass))
        setTeacherClass(x.builderClass);
    } catch { /* kharab settings par purani screen chalti rahegi */ }
  };

  const applySyncedSnapshot = (snapshot: TeacherSnapshot) => {
    suppressUntilRef.current = Date.now() + 2000;
    try {
      applySnapshot(localStorage, snapshot);
    } finally {
      // Aadha record chadha ho tab bhi screen device wale sach se
      // mile; galti upar wale ko jayegi, "sync ho gaya" nahi bolega.
      deletionsRef.current = snapshot.deletions ?? {};
      localUpdatedRef.current = snapshot.updatedAt;
      const nowLocal = collectLocalSnapshot();
      lastHashRef.current = snapshotHash(nowLocal);
      prevSnapshotRef.current = nowLocal;
      saveSyncMeta();
      setState(loadState());
      setSessionInfo(loadSession());
      applySettingsFromStorage();
      setSessionEpoch((n) => n + 1); // Teaching/Get server wala record padhein
    }
  };

  // Ek teacher pakka (Batch 4, Problem 28): is device ka record jis
  // teacher account se sync hua hai, wahi malik hai. Dusra account
  // login ho jaye to uska record is device ke record se kabhi nahi
  // milega — sync ruk jayega aur saaf chetaavni dikhegi.
  const syncOwnerMismatch = (teacher: TeacherSession | null) => {
    if (!teacher) return false;
    try {
      const owner = localStorage.getItem("dpp-sync-owner-v1");
      return Boolean(owner && owner !== teacher.userId);
    } catch { return false; }
  };
  const warnOwnerMismatch = () => setSyncStatus(L(
    "⚠ This device record belongs to another teacher account, so sync was stopped — records were NOT mixed. Login with the same teacher email as before, or use Download data to take a backup first.",
    "⚠ Is device ka record dusre teacher account ka hai, isliye sync rok diya gaya — record milaye NAHI gaye. Pehle wale teacher email se login karo, ya pehle Data download karke backup rakho."));

  const syncNow = async (): Promise<boolean> => {
    if (!teacherRef.current) return false;
    if (syncOwnerMismatch(teacherRef.current)) { warnOwnerMismatch(); return false; }
    if (syncingRef.current) { syncQueuedRef.current = true; return false; }
    syncingRef.current = true;
    setSyncBusy(true);
    try {
      const db = await loadDb();
      const local = collectLocalSnapshot();
      const remoteSnapshot = await db.fetchTeacherSnapshot();
      let merged = remoteSnapshot ? mergeSnapshots(local, remoteSnapshot) : local;
      const localHash = snapshotHash(local);
      const remoteHash = remoteSnapshot ? snapshotHash(remoteSnapshot) : "";
      let mergedHash = snapshotHash(merged);
      if (!remoteSnapshot || mergedHash !== remoteHash) {
        // Union/merge wala naya record server par chadh raha hai.
        merged = { ...merged, updatedAt: Math.max(Date.now(), merged.updatedAt) };
        mergedHash = snapshotHash(merged);
        await db.pushTeacherSnapshot(merged);
      }
      // Sync chalte samay teacher ne kuch aur badla ho to woh kaam
      // ude nahi (Problem 31): taaza local ko phir jodkar lagao,
      // aur use server par bhejne ke liye ek aur sync rakho.
      const latestLocal = collectLocalSnapshot();
      if (snapshotHash(latestLocal) !== localHash) {
        const remerged = mergeSnapshots(merged, {
          ...latestLocal, updatedAt: Date.now() });
        applySyncedSnapshot(remerged);
        syncQueuedRef.current = true;
      } else if (mergedHash !== localHash) applySyncedSnapshot(merged);
      else {
        deletionsRef.current = merged.deletions ?? deletionsRef.current;
        localUpdatedRef.current = Math.max(localUpdatedRef.current, merged.updatedAt);
        lastHashRef.current = mergedHash;
        prevSnapshotRef.current = merged;
        saveSyncMeta();
      }
      try {
        if (teacherRef.current)
          localStorage.setItem("dpp-sync-owner-v1", teacherRef.current.userId);
      } catch { /* ignore */ }
      const time = new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
      setSyncStatus(L(`☁ Record synced (${time}). Phone and laptop will show the same record.`,
        `☁ Record sync ho gaya (${time}). Phone aur laptop par wahi record milega.`));
      return true;
    } catch (e) {
      console.warn("Teacher sync failed, DPP continues", e);
      setSyncStatus(L("☁ Sync did not happen right now. DPP will still work; record is safe on this device. Tap Sync again when internet is fine.",
        "☁ Sync abhi nahi hua. DPP phir bhi chalega; record is device par surakshit hai. Internet theek ho to Sync dobara dabao."));
      return false;
    } finally {
      syncingRef.current = false;
      setSyncBusy(false);
      if (syncQueuedRef.current) {
        syncQueuedRef.current = false;
        void syncNow();
      }
    }
  };

  const scheduleSync = () => {
    if (!teacherRef.current) return;
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => { void syncNow(); }, 1200);
  };

  useEffect(() => {
    setState(loadState());
    setReady(true);
    try {
      const meta = JSON.parse(localStorage.getItem("dpp-sync-meta-v1") ?? "null");
      if (meta && typeof meta === "object") {
        localUpdatedRef.current = Number(meta.updatedAt) || 0;
        deletionsRef.current = meta.deletions ?? {};
      }
    } catch { /* purana record bina meta ke bhi sync hoga */ }
    const first = collectLocalSnapshot();
    lastHashRef.current = snapshotHash(first);
    prevSnapshotRef.current = first;
    suppressUntilRef.current = Date.now() + 2000;

    let alive = true;
    let off = () => {};
    const acceptTeacher = async (teacher: TeacherSession | null) => {
      if (!alive) return;
      teacherRef.current = teacher;
      setTeacherSession(teacher);
      if (teacher) {
        if (syncOwnerMismatch(teacher)) { warnOwnerMismatch(); return; }
        // Password-reset link se aaya ho to naya-password form khula
        // rahe — sync ke chakkar me band na ho (Problem 37).
        setShowAuth((cur) => (authModeRef.current === "recovery" ? true : false));
        await syncNow();
      }
    };
    // Reset link ki pehchan address se bhi (Problem 37): link khulte
    // hi naya-password form dikhe, server khabar ka intezaar na ho.
    if (/type=recovery|PASSWORD_RECOVERY/.test(window.location.hash)) {
      setAuthMode("recovery");
      setShowAuth(true);
      setMsg(L("Write a new password below.", "Neeche naya password likho."));
    }
    (async () => {
      try {
        const db = await loadDb();
        // Khabar sunne wala pehle lagao, phir session dekho — warna
        // PASSWORD_RECOVERY khabar beech me nikal jati thi aur form
        // kabhi dikhta hi nahi tha (Problem 37).
        off = db.onTeacherAuthChange((event) => {
          if (event === "PASSWORD_RECOVERY") {
            setAuthMode("recovery");
            setShowAuth(true);
            setMsg(L("Write a new password below.", "Neeche naya password likho."));
            return;
          }
          if (event === "SIGNED_OUT") {
            teacherRef.current = null;
            setTeacherSession(null);
            return;
          }
          if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
            void (async () => {
              const teacher = await db.currentTeacherSession();
              if (teacher && teacher.userId !== teacherRef.current?.userId)
                await acceptTeacher(teacher);
              else if (teacher) {
                teacherRef.current = teacher;
                setTeacherSession(teacher);
              }
            })();
          }
        });
        await acceptTeacher(await db.currentTeacherSession());
      } catch {
        // Login check fail ho to bhi website/DPP khula chalega.
        if (alive) setSyncStatus(L("Login check did not happen. DPP will still work without login.",
          "Login check nahi hua. Bina login bhi DPP chalega."));
      }
    })();
    return () => { alive = false; off(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Record badle to peeche sync. Teaching/Get/settings sab localStorage
  // me likhte hain, isliye yahi ek jagah badlav pakadti hai.
  useEffect(() => {
    const timer = setInterval(() => {
      const current = collectLocalSnapshot();
      const hash = snapshotHash(current);
      if (Date.now() < suppressUntilRef.current) {
        lastHashRef.current = hash;
        prevSnapshotRef.current = current;
        return;
      }
      if (!lastHashRef.current) {
        lastHashRef.current = hash;
        prevSnapshotRef.current = current;
        return;
      }
      if (hash === lastHashRef.current) return;
      if (prevSnapshotRef.current)
        deletionsRef.current = deletionsFromChange(prevSnapshotRef.current, current);
      prevSnapshotRef.current = current;
      lastHashRef.current = hash;
      localUpdatedRef.current = Date.now();
      saveSyncMeta();
      scheduleSync();
    }, 2500);
    const onVisible = () => {
      if (document.visibilityState === "hidden") void syncNow();
      else void syncNow();
    };
    const onOnline = () => { void syncNow(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onOnline);
    window.addEventListener("focus", onOnline);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("focus", onOnline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!ready) return;
    const result = saveState(state);
    if (result === "failed") setSaveError(L(
      "Record could not be saved on this device (storage is full or blocked). Your DPP on screen is safe, but new work may not stay after refresh. Download data backup from the top right now and free some space.",
      "Record is device par save nahi ho paya (jagah bhari hai ya band hai). Screen par DPP surakshit hai, par naya kaam refresh ke baad nahi bachega. Abhi upar se Data download karke backup rakho aur kuch jagah khaali karo."));
    else if (result === "slim") setSaveError(L(
      "Device storage is almost full, so the record was saved in a smaller form (English question copies were dropped; they will be made again when needed). Download data backup from the top and free some space.",
      "Device ki jagah lagbhag bhari hai, isliye record chhote roop me save hua (sawalo ki English copy hat gayi; zaroorat par phir ban jayegi). Upar se Data download karke backup rakho aur kuch jagah khaali karo."));
  }, [state, ready]);

  async function doAuth() {
    const email = authEmail.trim().toLowerCase();
    if (authMode !== "recovery" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setMsg(L("Write the teacher email correctly.", "Teacher ka email sahi likho."));
      return;
    }
    if (authMode !== "recovery" && !isPredeterminedTeacherEmail(email)) {
      setMsg(L("Only the fixed teacher email can login. DPP and Test Paper still work without login.",
        "Sirf tay teacher email se login hoga. Bina login bhi DPP aur Test Paper chalega."));
      return;
    }
    if (authMode !== "forgot" && authPass.length < 6) {
      setMsg(L("Password must be at least 6 letters.", "Password kam se kam 6 akshar ka rakho."));
      return;
    }
    setAuthBusy(true); setMsg("");
    try {
      const db = await loadDb();
      if (authMode === "forgot") {
        await db.sendTeacherPasswordReset(email);
        setMsg(L("Password reset link sent to email. Open it and write a new password.",
          "Password badalne ka link email par bhej diya hai. Use kholkar naya password likho."));
        setAuthMode("login");
      } else if (authMode === "recovery") {
        const teacher = await db.updateTeacherPassword(authPass);
        teacherRef.current = teacher;
        setTeacherSession(teacher);
        setAuthPass("");
        setShowAuth(false);
        setAuthMode("login");
        try {
          window.history.replaceState(null, "",
            `${window.location.pathname}#tab=home&class=${builderClass}`);
        } catch { /* ignore */ }
        setMsg(L("New password saved. Record is syncing.", "Naya password save ho gaya. Record sync ho raha hai."));
        await syncNow();
      } else if (authMode === "signup") {
        const r = await db.signUpTeacher(email, authPass);
        setAuthPass("");
        if (r.needsEmailConfirm || !r.teacher) {
          setMsg(L("Account made. Open the confirm link sent to email, then login here. This device record will upload after login.",
            "Account ban gaya. Email par aaya confirm link kholo, phir yahan login karo. Is device ka record login ke baad server par chadh jayega."));
          setAuthMode("login");
        } else {
          teacherRef.current = r.teacher;
          setTeacherSession(r.teacher);
          setShowAuth(false);
          setMsg(L("Teacher account ready. This device record is uploading to the server.",
            "Teacher account taiyaar hai. Is device ka record server par chadh raha hai."));
          await syncNow();
        }
      } else {
        const teacher = await db.signInTeacher(email, authPass);
        teacherRef.current = teacher;
        setTeacherSession(teacher);
        setAuthPass("");
        setShowAuth(false);
        setMsg(L("Login done. Record is syncing — phone and laptop will show the same record.",
          "Login ho gaya. Record sync ho raha hai — phone aur laptop par wahi record milega."));
        await syncNow();
      }
    } catch (e) {
      const raw = e instanceof Error ? e.message : String(e);
      setMsg(/invalid login|invalid credentials/i.test(raw)
        ? L("Email or password is wrong. Check and try again, or tap Forgot password.",
            "Email ya password galat hai. Dekhkar phir try karo, ya Password bhool gaya dabao.")
        : /already registered|already exists|user already/i.test(raw)
          ? L("This account already exists. Login with its password, or tap Forgot password.",
              "Ye account pehle se hai. Uske password se login karo, ya Password bhool gaya dabao.")
          : /teacher account nahi|tay teacher email/i.test(raw)
            ? L("This is not the teacher account. Login only with the fixed teacher email.",
                "Ye teacher account nahi hai. Sirf tay teacher email se login karo.")
            : /connected nahi|configured nahi/i.test(raw)
              ? L("Login is not connected right now. DPP will still work without login.",
                  "Login abhi connected nahi hai. Bina login bhi DPP chalega.")
              : lang === "en"
                ? L("Login could not be done right now. Check email/password and try once more.",
                    "Login abhi nahi ho paya. Email/password dekho aur ek baar phir try karo.")
                : raw);
    }
    setAuthBusy(false);
  }

  async function doLogout(clearDevice = false) {
    setAuthBusy(true);
    const synced = await syncNow();
    if (clearDevice && !synced) {
      // Server par record pakka na ho to device se kabhi mat mitao.
      setSyncStatus(L(
        "⚠ Sync did not finish, so the record was NOT removed from this device — your record is safe here. Check internet, tap Sync now, then logout again.",
        "⚠ Sync pura nahi hua, isliye record is device se NAHI mitaya gaya — tumhara record yahi surakshit hai. Internet dekho, Sync karo dabao, phir dobara logout karo."));
      setAuthBusy(false);
      return;
    }
    try { await (await loadDb()).signOutTeacher(); } catch { /* local DPP chalega */ }
    teacherRef.current = null;
    setTeacherSession(null);
    setLogoutAsk(false);
    if (clearDevice) {
      // Record server par surakshit hai; is device par khula nahi
      // rahega (Problem 30). Wahi teacher login kare to wapas aayega.
      try {
        for (const key of SYNC_KEYS) localStorage.removeItem(key);
        localStorage.removeItem("dpp-sync-meta-v1");
        localStorage.removeItem("dpp-sync-owner-v1");
        localStorage.removeItem("talkme-chats-v1");
        // Bina bheji galti-report wali queue nahi mitayi — woh
        // server par nahi gayi hai, mitane se khabar kho jayegi.
      } catch { /* ignore */ }
      deletionsRef.current = {};
      localUpdatedRef.current = 0;
      lastHashRef.current = "";
      prevSnapshotRef.current = null;
      setState(emptyState);
      setCustomClasses([]);
      setSessionInfo(loadSession());
      setLastMade(null); setJustGeneratedId(""); setPrintDppId("");
      setSessionEpoch((n) => n + 1);
      setTab("home");
      setSyncStatus(L(
        "Logged out and this device record is closed. Your record is safe on the server — login with the same teacher email and it will come back.",
        "Logout ho gaya aur is device ka record band kar diya. Tumhara record server par surakshit hai — wahi teacher email se login karte hi wapas aa jayega."));
    } else {
      setSyncStatus(L(
        "Logged out. DPP will still work on this device and the record stays open here; login again to sync.",
        "Logout ho gaya. Is device par DPP phir bhi chalega aur record yahi khula rahega; sync ke liye dobara login karo."));
    }
    setAuthBusy(false);
  }

  // DATA BACKUP (Manish order 21 Dec 2026): ek tap me poora data ek file
  // me teacher ke paas, aur wahi file wapas chadha kar data laane ka
  // raasta. Bina login bhi chalega; login ho to restore ke baad sync bhi.
  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const [backupBusy, setBackupBusy] = useState(false);

  const downloadBackup = () => {
    try {
      const now = Date.now();
      const backup = createBackup(localStorage, now, deletionsRef.current);
      const sum = backupSummary(backup.snapshot);
      const text = JSON.stringify(backup);
      if (!text || text.length < 20) throw new Error("backup khaali bana");
      const blob = new Blob([text], { type: "application/json" });
      if (!blob.size) throw new Error("backup file khaali bani");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = backupFileName(now);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      // Download shuru karna aur file sach me milna alag baat hai
      // (Problem 32): jhootha "ho gaya" nahi — teacher Downloads
      // me file dekh kar pakka kare, wahi asli saboot hai.
      setMsg(L(
        `Data file download started — ${sum.questions} questions, ${sum.dpps} DPPs, ${sum.chapters} chapters in it. Please check your Downloads for the file "${backupFileName(now)}" — seeing it there is the real proof. Keep it safe (WhatsApp/Google Drive); download it once a month. If phone or account ever has trouble, this file brings the data back.`,
        `Data wali file download shuru ki gayi hai — isme ${sum.questions} sawal, ${sum.dpps} DPP, ${sum.chapters} chapter hain. Downloads me "${backupFileName(now)}" file dekh kar pakka kar lo — wahi asli saboot hai. Is file ko sambhal kar rakho (WhatsApp/Google Drive); mahine me ek baar download kar liya karo. Phone ya account me kabhi dikkat aaye to yahi file data wapas layegi.`));
    } catch {
      setMsg(L("Data file could not be made right now. DPP will still work; try once more.",
        "Data wali file abhi nahi bani. DPP phir bhi chalega; ek baar phir try karo."));
    }
  };

  const restoreBackupFile = async (file: File) => {
    setBackupBusy(true);
    try {
      if (file.size > BACKUP_MAX_BYTES) {
        setMsg(L("This file is too big — it is not our data backup file. Choose the study-point-dpp-backup file.",
          "Ye file bahut badi hai — ye hamari data backup file nahi hai. study-point-dpp-backup wali file chuno."));
        return;
      }
      // Badi file tukdo me padho (point 17): poori file ek saath
      // padhne par phone atak jata tha. Har tukde ke baad screen ko
      // saans lene do aur progress dikhao — teacher ko pata chale
      // kaam chal raha hai, ruka nahi hai.
      const chunks: string[] = [];
      const decoder = new TextDecoder();
      const CHUNK = 1024 * 1024;
      for (let at = 0; at < file.size; at += CHUNK) {
        const buf = await file.slice(at, at + CHUNK).arrayBuffer();
        chunks.push(decoder.decode(buf, { stream: at + CHUNK < file.size }));
        if (file.size > 4 * 1024 * 1024)
          setMsg(L(`Reading backup file… ${Math.min(100, Math.round(((at + CHUNK) / file.size) * 100))}% — please wait, do not close the page.`,
            `Backup file padh raha hoon… ${Math.min(100, Math.round(((at + CHUNK) / file.size) * 100))}% — thoda intezaar karo, page band mat karo.`));
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      const backup = parseBackup(chunks.join(""));
      if (!backup) {
        setMsg(L("This is not a correct data backup file, so nothing was changed. Choose the study-point-dpp-backup file downloaded from here.",
          "Ye sahi data backup file nahi hai, isliye kuch nahi badla. Yahan se download ki hui study-point-dpp-backup file chuno."));
        return;
      }
      const sum = backupSummary(backup.snapshot);
      const when = backup.exportedAt
        ? new Date(backup.exportedAt).toLocaleDateString("en-IN",
            { day: "numeric", month: "short", year: "numeric" })
        : "";
      const ok = window.confirm(L(
        `Bring data back from this file?${when ? ` File date: ${when}.` : ""} It has ${sum.questions} questions, ${sum.dpps} DPPs and ${sum.chapters} chapters. The file data will join with this device data — nothing will be deleted.`,
        `Is file se data wapas layein?${when ? ` File ki date: ${when}.` : ""} Isme ${sum.questions} sawal, ${sum.dpps} DPP aur ${sum.chapters} chapter hain. File ka data is device ke data ke saath jud jayega — kuch mitega nahi.`));
      if (!ok) return;
      const merged = restoreBackup(localStorage, backup, collectLocalSnapshot());
      // Data device par aa chuka hai; screen taaza karna fail ho to
      // bhi "kuch nahi badla" jhooth hoga — refresh ki salah do.
      try { applySyncedSnapshot(merged); } catch {
        setMsg(L("Data is back on this device, but the screen could not refresh. Please refresh the page once — your data is safe.",
          "Data is device par wapas aa gaya hai, par screen taaza nahi ho payi. Page ek baar refresh kar lo — data surakshit hai."));
        return;
      }
      const after = backupSummary(merged);
      setMsg(L(
        `Data is back — now ${after.questions} questions, ${after.dpps} DPPs and ${after.chapters} chapters on this device.`,
        `Data wapas aa gaya — ab is device par ${after.questions} sawal, ${after.dpps} DPP aur ${after.chapters} chapter hain.`));
      if (teacherRef.current) await syncNow();
    } catch (e) {
      // Imaandaar baat (Batch C, point 21): aadha restore ho gaya ho
      // to "kuch nahi badla" kabhi mat bolo.
      const partial = Boolean((e as { partialRestore?: boolean })?.partialRestore);
      setMsg(partial
        ? L("Data could not be brought back fully — some parts changed and some did not (device storage may be full). Free some space, then bring data back from the same file once more. Do not delete the backup file.",
            "Data poora wapas nahi aaya — kuch hisse badal gaye, kuch nahi (device ki jagah bhari ho sakti hai). Kuch jagah khaali karke usi file se ek baar phir data wapas lao. Backup file mat mitana.")
        : L("Data could not be brought back from this file. Nothing was changed; try once more.",
            "Is file se data wapas nahi aaya. Kuch nahi badla; ek baar phir try karo."));
    } finally {
      setBackupBusy(false);
    }
  };

  const update = (fn: (s: AppState) => AppState) => setState((s) => fn(structuredClone(s)));

  const access: "guest" | "pending" | "student" | "teacher" = "teacher";
  const isTeacher = access === "teacher";
  const isTeacherSession = isTeacher;
  const requireLogin = () => {
    setShowAuth(true); setTab("home");
    setMsg(L("Login is only for record sync. DPP works without login too.",
      "Login sirf record sync ke liye hai. Bina login bhi DPP chalega."));
    window.scrollTo({ top: 0 });
  };
  const completedChapters = useMemo(() => DPP_CHAPTERS.filter((c) =>
    c.topics.some((t) => ["completed", "revision"].includes(state.progress[t.id] ?? "not_started"))).map((c) => c.id),
    [state.progress]);
  const published = state.dpps.filter((d) => d.published);
  const currentSessionDpps = state.dpps.filter((d) => isCurrentSessionDpp(d, sessionInfo.id));
  const printDpp = state.dpps.find((d) => d.id === printDppId)
    ?? currentSessionDpps[currentSessionDpps.length - 1];
  const printQuestions = printDpp ? printDpp.questionIds.map((id) => state.bank.find((q) => q.id === id)).filter(Boolean) as Question[] : [];
  const justGeneratedDpp = state.dpps.find((d) => d.id === justGeneratedId);
  const justGeneratedQuestions = justGeneratedDpp
    ? justGeneratedDpp.questionIds.map((id) => state.bank.find((q) => q.id === id)).filter(Boolean) as Question[] : [];
  // Paper ka sahi naam usi paper ke record se (config.paperType) —
  // Test Paper par "DPP taiyaar" kabhi nahi bolega, DPP par pehle jaisa.
  const isTestPaper = (d?: Dpp | null) => d?.config.paperType === "test";
  const readyLabel = (d?: Dpp | null) => isTestPaper(d)
    ? L("Your Test Paper is ready!", "Tumhara Test Paper taiyaar hai!")
    : L("Your DPP is ready!", "Tumhara DPP taiyaar hai!");
  const downloadLabel = (d?: Dpp | null) => isTestPaper(d)
    ? L("Download Test Paper PDF", "Test Paper PDF download karo")
    : L("Download DPP PDF", "DPP PDF download karo");
  // Home ka "pichla paper" sirf abhi chuni class ka — nayi class kholte
  // hi purani class ka paper upar nahi dikhega.
  const chosenClass = selClass ?? builderClass;
  const homeLastDpp = [...currentSessionDpps].reverse()
    .find((d) => classOfDpp(d) === chosenClass
      && d.questionIds.some((id) => state.bank.some((q) => q.id === id)));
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
    // Generation poora hokar download page khula hai — peeche ka purana
    // status text yahan/aur kahin chipka nahi rahega.
    setMsg("");
    const timers = [0, 120, 400].map((ms) => setTimeout(
      () => downloadRef.current?.scrollIntoView({ behavior: "auto", block: "start" }), ms));
    return () => timers.forEach(clearTimeout);
  }, [tab, lastMade?.dpp.id]);

  async function generate(weekly = false, over?: { chapterId: string; level: string }):
    Promise<{ dpp: Dpp; questions: Question[]; recordNote?: string } | null> {
    if (!isTeacher) { requireLogin(); return null; }
    if (!over && isCustomClassId(builderClass)) {
      setMsg(L(`${classNameOf(builderClass)} has no ready-made chapters — add your chapter in Teaching, send photo/PDF, then make the DPP from Get.`,
        `${classNameOf(builderClass)} ke ready-made chapter nahi hain — Teaching me apna chapter add karo, photo/PDF bhejo, phir Get se DPP banao.`));
      return null;
    }
    const effChapter = over?.chapterId ?? selChapter;
    const effLevel = over?.level ?? difficultyPreset;
    // Teacher jitne sawal chune utne hi banein (5-100). Ginti khaali ya
    // seema se bahar ho to saaf message — chup-chaap 30 kabhi nahi.
    const rawCount = over ? homeCount : config.count;
    const maxForPaper = over || paperType === "dpp" ? 50 : 100;
    if (!Number.isFinite(rawCount) || Math.round(rawCount) < 5 || Math.round(rawCount) > maxForPaper) {
      setMsg(L(`Choose total questions first — 5 to ${maxForPaper} for ${over || paperType === "dpp" ? "DPP" : "Test Paper"}. No paper was made.`,
        `Pehle kul sawal chuno — ${over || paperType === "dpp" ? "DPP" : "Test Paper"} ke liye 5 se ${maxForPaper} ke beech. Paper nahi bana.`));
      window.scrollTo({ top: 0 }); return null;
    }
    const safeCount = Math.round(rawCount);
    // Is raste se Test Paper bane to bhi 2/3/5 ka hisaab record me
    // pakka rahe — sirf kul marks save hone se Answer Key me har
    // jawab ke marks gayab ho jate the.
    const legacyPlan = !over && paperType === "test"
      ? deriveMarksPlan(Math.min(mcqCount, safeCount),
          safeCount - Math.min(mcqCount, safeCount), testMarks ?? undefined)
      : null;
    const effConfig: DppConfig = over
      ? { ...config, count: safeCount, distribution: DIFFICULTY_PRESETS[over.level], language: qLang, paperType: "dpp", mcqCount: 0 }
      : { ...config, count: safeCount, language: qLang, paperType, mcqCount,
          testMarks: testMarks ?? undefined, testMinutes: testMinutes ?? undefined,
          testSubjectiveMarks: legacyPlan ?? undefined,
          targetPages: targetPages || undefined };
    setBusy(true); setGenBusy(true); setJustGeneratedId(""); setReadyBarDismissed(false); setMsg("");
    setGenPaperType(effConfig.paperType ?? "dpp");
    const effClass = chapterById(effChapter)?.classNo ?? 10;
    if (weekly) Object.assign(effConfig, { sessionId: sessionInfo.id,
      sessionName: sessionInfo.name.trim() || undefined });
    if (!weekly) Object.assign(effConfig, numberingFor(effClass,
      effConfig.paperType ?? "dpp",
      // Sirf teacher ka Teaching Ongoing chapter naam; book naam
      // fallback bilkul nahi (Manish 20 Dec 17:49).
      (effConfig.paperType ?? "dpp") === "dpp"
        ? ongoingChapterName(effClass) : undefined));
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
    // Title me level kabhi nahi (23 Dec) — level andar ki baat hai.
    const dppTitle = weekly
      ? `Class ${effClass} Maths — Weekly Test — ${weeklyChapters.map((id) => chapterById(id)?.nameEn).join(", ")}`
      : `${numberLabelOf(effConfig) ? numberLabelOf(effConfig) + " · " : ""}Class ${effClass} Maths — ` + (topicName
        ? `${chapterById(effChapter)?.nameEn} — ${topicName}`
        : chapterIds.map((id) => chapterById(id)?.nameEn).join(", "));
    // Specific topic chosen => ONLY that topic. Revision mix would silently
    // add other chapters' questions ("other topic" confusion in feedback),
    // so it applies only to whole-chapter DPPs.
    const completedOthers = completedSameClass.filter((id) => id !== effChapter);
    const use5050 = mix5050 && !weekly && !over && selTopic === "all" && completedOthers.length > 0;
    const useRevisionMix = !use5050 && revisionMix && !weekly && !over && dppType === "topic" && selTopic === "all" && previousChapters.length > 0;
    const revisionCount = use5050 ? Math.floor(safeCount / 2)
      : useRevisionMix ? Math.round(safeCount * 0.2) : 0; // 6 of 30
    const mainCount = safeCount - revisionCount;
    try {
      const fetchGen = async (chIds: string[], count: number, bank: Question[], tIds?: string[], sameDpp: Question[] = []) => {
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
              bank: bank.map((q) => ({ id: q.id, textHi: q.textHi, topicId: q.topicId, fingerprint: q.fingerprint, structuralKey: q.structuralKey })),
              // Isi DPP ke pehle hisse ke sawal: copy-paste pattern
              // dusre hisse me kabhi nahi aayega.
              sameDppQuestions: sameDpp.map((q) => ({ textHi: q.textHi })) }) });
            clearTimeout(timer);
            if (!res.ok) {
              // Galat/khaali chapter ki saaf galti jaisi hai waisi dikhao,
              // dobara try karke wahi galti mat dohrao (Batch 1).
              const d = await res.json().catch(() => null);
              const err = new Error(d?.error || L(`Server is not replying (${res.status})`, `Server jawab nahi de raha (${res.status})`));
              if (res.status === 400) Object.assign(err, { fatal: true });
              throw err;
            }
            return await res.json();
          } catch (e) {
            if ((e as { fatal?: boolean })?.fatal) throw e;
            lastErr = e;
          }
        }
        throw lastErr instanceof Error && lastErr.name === "AbortError"
          ? new Error(L(`Internet is slow — the ${paperNameOf(effConfig.paperType)} is taking longer to make.`,`Internet slow hai — ${paperNameOf(effConfig.paperType)} banne me zyada time laga.`))
          : lastErr;
      };
      const data = await fetchGen(chapterIds, mainCount, sessionBank(), topicIds);
      let fresh: Question[] = data.questions ?? [];
      let message: string = data.message ?? "";
      if (revisionCount > 0) {
        // Revision mix: previous chapters, new numbers, never repeat.
        const rev = await fetchGen(use5050 ? completedOthers : previousChapters, revisionCount, [...sessionBank(), ...fresh], undefined,
          fresh.filter((q) => q.status === "approved"));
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
      // Paper order: pehle saare MCQ, baad me subjective (Manish 21 Dec).
      const approvedSorted = mcqFirst(effLevel === "mixed" && !weekly
        ? rotateDirections(fresh.filter((q) => q.status === "approved")
            .map((q) => ({ ...q, difficulty: 3 as Question["difficulty"] })))
            .map((q, i, arr) => fresh.filter((x) => x.status === "approved")
              .find((x) => x.id === q.id) ?? arr[i])
        : rotateDirections(fresh.filter((q) => q.status === "approved")));
      const approved = legacyPlan
        ? assignTestMarks(approvedSorted, legacyPlan) : approvedSorted;
      fresh = [...approved, ...fresh.filter((q) => q.status !== "approved")];
      // Never present a partial DPP as "ready": if the full count did not
      // generate, no DPP is created/saved and the teacher stays on the
      // builder with a clear message (old questions never repeat silently).
      if (approved.length < safeCount) {
        setMsg(L(`Only ${approved.length} of ${safeCount} new questions could be made — no ${paperNameOf(effConfig.paperType)} was created, and old questions were not repeated. Try another level/topic, or fewer questions.`,
          `Sirf ${approved.length}/${safeCount} naye sawal ban paye — ${paperNameOf(effConfig.paperType)} nahi bana, purana sawal repeat nahi kiya gaya. Dusra level/topic try karo, ya sawal kam rakho.`));
        setBusy(false); setGenBusy(false); setGenProgress(""); return null;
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
            setBusy(false); setGenBusy(false); setGenProgress("");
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
        createdAt: new Date().toISOString(),
        config: { ...effConfig, count: safeCount,
          // Is paper ke marks isi ke record me (Batch C, point 24).
          questionMarks: effConfig.paperType === "test"
            ? questionMarksOf(approved) : undefined } };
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
      setBusy(false); setGenBusy(false); setGenProgress("");
      return approved.length ? { dpp: newDpp, questions: approved, recordNote: recordNote || undefined } : null;
    } catch (e) {
      setMsg(friendlyError(e));
      setBusy(false); setGenBusy(false); setGenProgress("");
      if (over) throw new Error(friendlyError(e)); // one-tap overlay simple error + retry
      return null;
    }
  }



  // HYBRID MODEL (Manish order 20 Dec 2026): photo peeche AI se padhi
  // jaye, sab level ke naye sawal check pass karke bank me judein.
  // DPP hamesha bank se turant — ye kaam DPP ko kabhi roke nahi.
  // AI fail/limit ho to photo feedback se team tak jaati hi hai.
  const hybridMetaFor = (cls: number, chapterName: string, subTopicName: string) => {
    const match = matchTeachingTopic(cls, chapterName, isCustomClassId(cls) ? classNameOf(cls) : undefined, baseClassOf(cls));
    const subMatch = match && subTopicName
      ? matchTeachingSubTopic(match.chapter, subTopicName) : null;
    // Chapter naam akela sub-topic ho ("Patterns") aur sub-topic
    // alag se na chuna ho to photo sawal sirf usi sub-topic me
    // judein, dusre hisse me nahi (Batch A, point 1).
    const nameSub = match && !subTopicName
      ? matchChapterNameAsSubTopic(cls, chapterName,
          isCustomClassId(cls) ? classNameOf(cls) : undefined, baseClassOf(cls))
      : null;
    // Sub-topic khud ek chapter ho (Basic geometry ke andar
    // Symmetry) to photo sawal usi chapter me judein, warna bank
    // sawal DPP ke hisse se kabhi milte hi nahi the (Manish 22 Dec).
    const subChapter = match && subTopicName && !subMatch
      ? matchSubTopicAsChapter(cls, match.chapter, subTopicName,
          isCustomClassId(cls) ? classNameOf(cls) : undefined, baseClassOf(cls))
      : null;
    const topic = match?.chapter.topics.find((t) => t.id === subMatch?.topicId);
    return {
      chapterId: subChapter?.chapter.id ?? match?.chapter.id
        ?? `photo-chapter:${normName(chapterName)}`,
      topicId: subMatch?.topicId ?? nameSub?.topicId ?? subChapter?.topicId
        ?? (subTopicName ? `photo-sub:${normName(subTopicName)}`
          // Chapter-level sawal: kisi sub-topic ke topicId se NA mile,
          // warna poore chapter ke sawal pehle sub-topic me ghus jayenge.
          : `photo-chapter-topic:${normName(chapterName)}`),
      layer: (topic?.layer === "enrichment" ? "enrichment" : "bihar_board") as Question["layer"],
    };
  };
  // Source dayra pakka (CL03, Manish 22 Dec raat): record ki
  // pehchan asal chapter/sub id par, naam ka chhota antar
  // (Line segment / Line segments) bandish nahi todega. Dayra
  // record me save concept seema se, na ho to chapter/sub naam
  // se — checker, refill, chayan teeno me wahi seema.
  const recordMatchesChapter = (r: PhotoRecord, cls: number,
    chapterName: string, subName: string,
    chapterId?: string, topicId?: string) =>
    r.classNo === cls
    && ((chapterId && r.chapterId === chapterId
        && (!subName || !r.subTopicName
          || (topicId && r.topicId === topicId)
          || subNamesMatch(r.subTopicName, subName)))
      || (namesMatch(r.chapterName, chapterName)
        && (!subName || !r.subTopicName
          || subNamesMatch(r.subTopicName, subName))));
  const scopeForChapter = (cls: number, chapterName: string,
    subName: string, chapterId?: string, topicId?: string,
    extraNames: string[] = []): string[] => {
    const recs = loadPhotoRecords().filter((r) =>
      recordMatchesChapter(r, cls, chapterName, subName, chapterId, topicId));
    const saved = recs.flatMap((r) => r.scopeConcepts ?? []);
    if (saved.length) return scopeWithFamilies(saved);
    return sourceScopeOf([chapterName, subName, ...extraNames,
      ...recs.map((r) => r.note)]);
  };
  const sourceFigureForChapter = (cls: number, chapterName: string,
    subName: string, chapterId?: string, topicId?: string) => {
    const recs = loadPhotoRecords().filter((r) =>
      recordMatchesChapter(r, cls, chapterName, subName, chapterId, topicId));
    const kinds = [...new Set(recs.flatMap((r) => r.figureKinds ?? []))];
    const bankFigure = state.bank.some((q) => q.source === "gemini"
      && q.hybridClassNo === cls && q.figure && figureNeeded(q)
      && namesMatch(q.hybridChapterName, chapterName)
      && (!subName || !q.hybridSubTopicName
        || subNamesMatch(q.hybridSubTopicName, subName)));
    const dayra = scopeForChapter(cls, chapterName, subName,
      chapterId, topicId);
    return { hasFigure: Boolean(recs.some((r) => r.sourceHasFigure)
      || kinds.length || bankFigure
      // Symmetry/kon/scale/graph jaisa concept khud figure wala
      // hai — purane record me source figure save na ho tab bhi
      // figure hisaab lagega (MJ 05 Symmetry, Manish 22 Dec).
      || scopeHasFigureConcept(dayra)), kinds };
  };
  // AI jawab ke saath aaya dayra/figure type record me pakka
  // save — refill me wahi seema chalegi, PDF dobara nahi.
  const saveScopeFromResult = (recId: string,
    result: { scopeConcepts?: string[]; figureKinds?: string[];
      sourceHasFigure?: boolean } | null | undefined) => {
    if (!result) return;
    saveRecordScope(recId, {
      scopeConcepts: Array.isArray(result.scopeConcepts)
        ? result.scopeConcepts : undefined,
      figureKinds: Array.isArray(result.figureKinds)
        ? result.figureKinds : undefined,
      sourceHasFigure: Boolean(result.sourceHasFigure),
    });
  };
  const addHybridDrafts = (drafts: AiDraft[], rawMeta: ReturnType<typeof hybridMetaFor>,
    cls: number, rawChapterName: string, rawSubTopicName: string, extraPool: Question[] = []) => {
    // Photo kaam chalte samay naam sudhra ho to sawal naye naam ke
    // sahi bank me jayein, purane naam me atke nahi (point 16).
    const chapterName = resolveRenamedChapter(cls, rawChapterName);
    const subTopicName = resolveRenamedSub(cls, chapterName, rawSubTopicName);
    const meta = chapterName === rawChapterName && subTopicName === rawSubTopicName
      ? rawMeta : hybridMetaFor(cls, chapterName, subTopicName);
    const pool = [...state.bank, ...extraPool].map((q) => ({ textHi: q.textHi, topicId: q.topicId,
      fingerprint: q.fingerprint, structuralKey: q.structuralKey }));
    const fresh: Question[] = [];
    // Dayra gate bank se pehle bhi: dayre se bahar ka AI sawal
    // bank me judega hi nahi, taaki purana bank dobara bahar ka
    // sawal na laaye (CL03).
    const dayra = scopeForChapter(cls, chapterName, subTopicName,
      meta.chapterId, meta.topicId);
    for (const d of drafts) {
      if (questionOutOfScope(d, dayra)) continue;
      // Sakht darwaza: digit-badla rata / duplicate bank me kabhi nahi.
      if (isRataOrDuplicate(d, meta.topicId, [...pool,
        ...fresh.map((q) => ({ textHi: q.textHi, topicId: q.topicId,
          fingerprint: q.fingerprint, structuralKey: q.structuralKey }))])) continue;
      fresh.push(draftToQuestion(d, { ...meta, classNo: cls,
        className: isCustomClassId(cls) ? classNameOf(cls) : undefined,
        chapterName, subTopicName },
        fresh.length));
    }
    if (fresh.length) update((st) => {
      const have = new Set(st.bank.map((q) => q.fingerprint));
      st.bank.push(...fresh.filter((q) => !have.has(q.fingerprint)));
      return st;
    });
    return fresh;
  };
  // Poora chapter PDF/photo: teacher ne sirf chapter chuna, AI ne har
  // sawal ka sub-topic pehchana — sawal usi sub-topic ke naam judein.
  // Na mile to chapter level (khoye nahi). Ek sub-topic chuna ho to
  // saare sawal usi me (pehle jaisa).
  const addHybridGrouped = (drafts: AiDraft[], cls: number, chapterName: string,
    chosenSub: string, subTopicNames: string[], extraPool: Question[] = []) => {
    const groups = new Map<string, AiDraft[]>();
    for (const d of drafts) {
      const sub = chosenSub || resolveSubTopic(d.subTopic, subTopicNames);
      groups.set(sub, [...(groups.get(sub) ?? []), d]);
    }
    const added: Question[] = [];
    for (const [sub, list] of groups)
      added.push(...addHybridDrafts(list, hybridMetaFor(cls, chapterName, sub),
        cls, chapterName, sub, [...extraPool, ...added]));
    return added;
  };
  const subCountLine = (added: Question[]) => {
    const counts = new Map<string, number>();
    for (const q of added) counts.set(q.hybridSubTopicName ?? "",
      (counts.get(q.hybridSubTopicName ?? "") ?? 0) + 1);
    if (counts.size <= 1 && counts.has("")) return "";
    return [...counts.entries()].map(([sub, n]) =>
      `${sub || L("Whole chapter", "Poora chapter")} ${n}`).join(" · ");
  };
  // Har AI call samay-seema me + progress dikhe (Batch 3, Problem 19):
  // photo/PDF banana+jaanch+top-up 4 minute tak ja sakta hai, anuvaad
  // tukda 90 second. Beech me har 5 second me samay dikhta hai, taaki
  // teacher ko lage nahi ki atak gaya. Fail ho to asal karan milega.
  const callHybrid = async (body: Record<string, unknown>,
    onProgress?: (line: string) => void, budgetMs?: number) => {
    const ctrl = new AbortController();
    // Paper banne ke samay AI ka kul intezaar seema me (24 Dec:
    // Test Paper 121 second atka tha) — budget khatam to call
    // rukegi, paper "ban raha hai" par atka nahi rahega.
    const limitMs = Math.min(
      body.mode === "translate" ? 90000
        : body.mode === "refill" ? 175000 : 240000,
      budgetMs && budgetMs > 0 ? budgetMs : Infinity);
    const started = Date.now();
    const timer = setTimeout(() => ctrl.abort(), limitMs);
    const ticker = onProgress ? setInterval(() => {
      const sec = Math.round((Date.now() - started) / 1000);
      onProgress(L(`AI is working… ${sec} seconds passed. Your paper keeps working from the bank, please wait.`,
        `AI kaam kar raha hai… ${sec} second ho gaye. Paper bank se chalta rahega, thoda intezaar karo.`));
    }, 5000) : null;
    try {
      // Login token saath bhejo (24 Dec): server tay teacher ko
      // pehchan kar zyada AI seema dega — photo/PDF har class ke
      // liye bhejna teacher ka roz ka kaam hai, woh seema par
      // rukna nahi chahiye.
      // Bheed (rate_limited) aaye to teacher ko fail dikhane ke
      // bajaye thoda ruk kar apne-aap dobara try karo — zyada
      // se zyada 2 baar, kul samay-seema ke andar hi.
      for (let attempt = 0; ; attempt++) {
        const res = await fetch("/api/hybrid", { method: "POST", signal: ctrl.signal,
          headers: { "Content-Type": "application/json",
            ...(session?.accessToken
              ? { Authorization: `Bearer ${session.accessToken}` } : {}) },
          body: JSON.stringify(body) });
        const data = await res.json().catch(() => ({ ok: false, reason: "bad_reply" }));
        if (data?.reason !== "rate_limited" || attempt >= 2) return data;
        const waitSec = Math.min(60, Math.max(5,
          Number(data.retryAfterSec) || 15));
        if (Date.now() - started + waitSec * 1000 > limitMs - 20_000)
          return data;
        onProgress?.(L(`AI is busy — waiting ${waitSec} seconds and trying again by itself, no need to send again.`,
          `AI par bheed hai — ${waitSec} second ruk kar apne-aap dobara try hoga, dobara bhejne ki zaroorat nahi.`));
        await new Promise((r) => setTimeout(r, waitSec * 1000));
      }
    } catch (e) {
      const timedOut = e instanceof Error && e.name === "AbortError";
      return { ok: false, reason: timedOut ? "timeout" : "network" };
    } finally {
      clearTimeout(timer);
      if (ticker) clearInterval(ticker);
    }
  };
  const aiReasonLine = (result: { reason?: string } | null | undefined) =>
    aiReasonText(result?.reason, lang === "en" ? "en" : "wa");
  const avoidTextsFor = (chapterName: string, subTopicName: string) =>
    state.bank.filter((q) => normName(q.hybridChapterName ?? "") === normName(chapterName)
      && (!subTopicName || normName(q.hybridSubTopicName ?? "") === normName(subTopicName)))
      .slice(-40).map((q) => q.textHi);
  const unusedHybridCount = (rec: PhotoRecord, level: LevelKey, extra: Question[] = [], excludeIds: Set<string> = new Set()) => {
    const usedIds = new Set(currentSessionBank(state.bank, state.dpps, sessionInfo.id)
      .map((q) => q.id));
    return [...state.bank, ...extra].filter((q) => q.source === "gemini"
      && q.status === "approved" && q.hybridLevel === level
      && q.hybridClassNo === rec.classNo
      && normName(q.hybridChapterName ?? "") === normName(rec.chapterName)
      && normName(q.hybridSubTopicName ?? "") === normName(rec.subTopicName)
      && !usedIds.has(q.id) && !excludeIds.has(q.id)).length;
  };
  // Sawal kam hon to peeche refill — pehle AI, fail ho to team ko khabar
  // (feedback), DPP bank se banta rahe. Ek record ek baar, throttle ke saath.
  // Manish 21 Dec: AI bheed se fail ho to baar-baar try karta rahe, samay
  // badha-badha kar (1, 2, 4, 8, phir har 12 ghante), jab tak sawal ban na
  // jayein — sawal bank me judna kabhi hamesha ke liye na ruke.
  const refillRunning = useRef(false);
  const maybeRefill = async (rec: PhotoRecord, extra: Question[] = [], excludeIds: Set<string> = new Set()) => {
    if (refillRunning.current) return;
    // Taaza record lo — fail-ginti/agla-try purani copy se na chale.
    const fresh = loadPhotoRecords().find((r) => r.id === rec.id) ?? rec;
    const want: Partial<Record<LevelKey, number>> = {};
    for (const lv of HYBRID_LEVELS) {
      const left = unusedHybridCount(fresh, lv, extra, excludeIds);
      if (left < 6 && refillDue(fresh, lv)) want[lv] = 8 - left;
    }
    if (!Object.keys(want).length) return;
    refillRunning.current = true;
    const wantLevels = Object.keys(want) as LevelKey[];
    for (const lv of wantLevels) touchRefillTry(fresh.id, lv);
    try {
      const data = await callHybrid({ mode: "refill", classNo: fresh.classNo,
        className: fresh.className, baseClassNo: baseClassOf(fresh.classNo),
        chapterName: fresh.chapterName, subTopicName: fresh.subTopicName,
        note: fresh.note, levels: want,
        scopeConcepts: fresh.scopeConcepts?.length ? fresh.scopeConcepts
          : scopeForChapter(fresh.classNo, fresh.chapterName,
              fresh.subTopicName, fresh.chapterId, fresh.topicId),
        figureKinds: fresh.figureKinds,
        sourceHasFigure: fresh.sourceHasFigure,
        figureNeed: fresh.sourceHasFigure
          ? figureQuotaOf(Object.values(want).reduce((a, b) => a + (b ?? 0), 0))
          : undefined,
        // Sab classes: refill me bank sawal ke saath figure ka type
        // bhi jaye, taaki peeche bane sawal me waisa hi figure bane.
        ...({ referenceTexts:
          referenceTextsForRefill(state.bank.filter((q) =>
            q.hybridClassNo === fresh.classNo
            && normName(q.hybridChapterName ?? "") === normName(fresh.chapterName)
            && (!fresh.subTopicName
              || normName(q.hybridSubTopicName ?? "") === normName(fresh.subTopicName)))
            .slice(-20), fresh.className) }),
        avoidTexts: avoidTextsFor(fresh.chapterName, fresh.subTopicName) });
      saveScopeFromResult(fresh.id, data);
      const drafts = (Array.isArray(data?.questions) ? data.questions : [])
        .map((d: unknown) => cleanDraft(d, levelClassOf(fresh.classNo))).filter(Boolean) as AiDraft[];
      const meta = hybridMetaFor(fresh.classNo, fresh.chapterName, fresh.subTopicName);
      const added = data?.ok ? addHybridDrafts(drafts, meta, fresh.classNo,
        fresh.chapterName, fresh.subTopicName) : [];
      // Level-wise hisaab: jis level ke sawal jude woh safal (ginti
      // saaf), jis ke nahi jude woh fail (ginti badhi, agla try badhe
      // hue samay par). Adhura bhara level 1 ghante me phir try hoga.
      const okLevels = wantLevels.filter((lv) =>
        added.some((q) => q.hybridLevel === lv));
      const failLevels = wantLevels.filter((lv) => !okLevels.includes(lv));
      if (okLevels.length) {
        const stillLow = okLevels.filter((lv) =>
          unusedHybridCount(fresh, lv, [...extra, ...added], excludeIds) < 6);
        markRefillSuccess(fresh.id, okLevels, stillLow);
      }
      if (failLevels.length) {
        markRefillFail(fresh.id, failLevels);
        // Team tak khabar sirf pehle fail par — baar-baar retry par
        // har baar khabar bhejne se feedback bhar jayega. User ko
        // rukawat kabhi nahi, DPP bank se banta rahega.
        const firstFail = failLevels.some((lv) => !(fresh.refillFails?.[lv] ?? 0));
        if (firstFail) {
          try {
            const fb = await import("@/lib/feedback");
            await fb.submitFeedback({ name: "Hybrid refill", type: "problem",
              message: `Hybrid refill fail — ${fresh.className || `Class ${fresh.classNo}`} | ${fresh.chapterName}`
                + `${fresh.subTopicName ? ` — ${fresh.subTopicName}` : ""} | level: ${failLevels.join(",")}`
                + ` | Wajah: ${data?.ok ? "sawal bank me nahi jude (duplicate/rata)" : `${data?.reason ?? "jawab nahi aaya"} — ${data?.message ?? ""}`}`
                + ` | Photo path: feedback-images/${fresh.photoPath}`,
              page: "Teaching", chapter: fresh.chapterName, level: "hybrid-refill" });
          } catch { /* khabar na jaye to bhi DPP chalega */ }
        }
      }
    } catch {
      // Network hi fail — ye bhi fail gina jayega, agla try badhe hue
      // samay par apne-aap hoga. DPP kabhi na ruke.
      markRefillFail(fresh.id, wantLevels);
    }
    refillRunning.current = false;
  };
  // Apne-aap retry check: app khulte hi, phir har 5 minute, aur screen
  // par wapas aane par — jis record ka agla try samay aa gaya ho aur
  // bank me sawal kam hon, refill peeche chal jaye. Teacher ko kuch
  // dabana nahi padega; DPP bank se turant banta rahega.
  const refillCheckRef = useRef<() => void>(() => {});
  refillCheckRef.current = () => {
    if (refillRunning.current) return;
    const rec = loadPhotoRecords().find((r) =>
      HYBRID_LEVELS.some((lv) => refillDue(r, lv)
        && unusedHybridCount(r, lv) < 6));
    // Ek record ho jaye to agla due record bhi peeche-peeche ho jaye.
    if (rec) void maybeRefill(rec).then(() =>
      setTimeout(() => refillCheckRef.current(), 20000));
  };
  useEffect(() => {
    const check = () => refillCheckRef.current();
    const first = setTimeout(check, 15000); // pehle page/DPP taiyaar ho jaye
    const timer = setInterval(check, 5 * 60 * 1000);
    const onVisible = () => { if (document.visibilityState === "visible") check(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearTimeout(first); clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible); };
  }, []);
  const onPhotoHybrid = async (p: { chapterName: string; subTopicName: string;
    subTopicNames: string[];
    note: string; dataUrl: string; photoPath: string },
    onProgress?: (line: string) => void): Promise<string> => {
    const cls = progressClass;
    if (!p.chapterName) return L(
      "✓ Photo received and reached the team. Next time choose the topic/sub-topic too — then questions will be made from the photo and added to the bank. DPP will keep coming from the bank.",
      "✓ Photo mil gayi aur team tak pahunch gayi. Agli baar topic/sub-topic bhi chuno — tab photo se sawal bankar bank me judenge. DPP bank se banta rahega.");
    const rec: PhotoRecord = { id: uid("photo"), classNo: cls,
      className: isCustomClassId(cls) ? classNameOf(cls) : undefined,
      chapterName: p.chapterName, subTopicName: p.subTopicName,
      chapterId: "", topicId: "", note: p.note, photoPath: p.photoPath,
      createdAt: new Date().toISOString() };
    const meta = hybridMetaFor(cls, p.chapterName, p.subTopicName);
    rec.chapterId = meta.chapterId; rec.topicId = meta.topicId;
    savePhotoRecord(rec); // record bache — dobara photo nahi bhejni padegi
    let failReason = "";
    try {
      onProgress?.(L("✓ Photo received. AI is reading the photo and making questions…",
        "✓ Photo mil gayi. AI photo padh kar sawal bana raha hai…"));
      const [head, data] = p.dataUrl.split(",");
      const mimeType = head.match(/data:(image\/[a-z]+)/)?.[1] ?? "image/jpeg";
      const result = await callHybrid({ mode: "photo", classNo: cls,
        className: isCustomClassId(cls) ? classNameOf(cls) : undefined,
        baseClassNo: baseClassOf(cls),
        chapterName: p.chapterName, subTopicName: p.subTopicName,
        subTopicNames: p.subTopicNames, note: p.note,
        scopeConcepts: scopeForChapter(cls, p.chapterName,
          p.subTopicName, rec.chapterId, rec.topicId, p.subTopicNames),
        image: { mimeType, data },
        avoidTexts: avoidTextsFor(p.chapterName, p.subTopicName) },
        (line) => onProgress?.(L(`✓ Photo received. ${line}`,
          `✓ Photo mil gayi. ${line}`)));
      saveScopeFromResult(rec.id, result);
      if (!result?.ok) failReason = aiReasonLine(result);
      const drafts = (Array.isArray(result?.questions) ? result.questions : [])
        .map((d: unknown) => cleanDraft(d, levelClassOf(cls))).filter(Boolean) as AiDraft[];
      const added = result?.ok
        ? addHybridGrouped(drafts, cls, p.chapterName, p.subTopicName, p.subTopicNames) : [];
      if (added.length) {
        const per = L(`${added.length} questions added`, `${added.length} sawal jude`);
        // Kisi level me kam jude hon to peeche refill ki koshish bhi ho.
        void maybeRefill(rec, added);
        const subLine = subCountLine(added);
        // Poore 24 na milein to imaandaar hisaab (Problem 36) — kami
        // peeche refill se bharegi, aadha chup-chaap nahi chalega.
        const short = added.length < 24 ? L(
          ` ${24 - added.length} questions are still short — they will be filled in the background, no need to send the photo again.`,
          ` ${24 - added.length} sawal abhi kam hain — peeche apne-aap bhar jayenge, photo dobara bhejne ki zaroorat nahi.`) : "";
        return L(`✓ Photo received. ${added.length} new questions added to the bank (${per})${subLine ? ` — ${subLine}` : ""}. They will come in the next DPPs — no need to send this photo again.${short}`,
          `✓ Photo mil gayi. ${added.length} naye sawal bank me jud gaye (${per})${subLine ? ` — ${subLine}` : ""}. Agle DPP me aayenge — ye photo dobara bhejne ki zaroorat nahi.${short}`);
      }
    } catch { /* neeche wala saaf message jayega */ }
    return L(`✓ Photo received and reached the team. Questions could not be made right now because ${failReason || "AI did not reply"} — DPP will keep coming from the bank, questions will be tried again in the background, and the team will also add questions from your photo. No need to send the photo again.`,
      `✓ Photo mil gayi aur team tak pahunch gayi. Abhi sawal nahi ban paye kyunki ${failReason || "AI ka jawab nahi aaya"} — DPP bank se banta rahega, peeche dobara koshish hogi, aur team bhi tumhari photo se sawal jod degi. Photo dobara bhejne ki zaroorat nahi.`);
  };
  // PDF hybrid (Manish: "ye sabse zaroori hai"): poora chapter PDF ek
  // baar me, page batch-batch me AI padhe, sawal wahi hybrid niyam se
  // bank me judein. Zyada page = zyada sawal, par AI call seema me.
  const onPdfHybrid = async (p: { chapterName: string; subTopicName: string;
    subTopicNames: string[];
    note: string; pageDataUrls: string[]; pdfName: string;
    pageCount: number; truncated: boolean; firstPagePath: string;
    kind?: "pdf" | "photos" },
    onProgress?: (line: string) => void): Promise<string> => {
    const cls = progressClass;
    const isPhotos = p.kind === "photos";
    if (!p.chapterName) return isPhotos ? L(
      "✓ Photos received and reached the team. Next time choose the topic/sub-topic too — then questions will be made from the photos and added to the bank. DPP will keep coming from the bank.",
      "✓ Photo mil gayi aur team tak pahunch gayi. Agli baar topic/sub-topic bhi chuno — tab photo se sawal bankar bank me judenge. DPP bank se banta rahega.")
      : L(
      "✓ PDF received and reached the team. Next time choose the topic/sub-topic too — then questions will be made from the PDF and added to the bank. DPP will keep coming from the bank.",
      "✓ PDF mil gaya aur team tak pahunch gaya. Agli baar topic/sub-topic bhi chuno — tab PDF se sawal bankar bank me judenge. DPP bank se banta rahega.");
    const rec: PhotoRecord = { id: uid("pdf"), classNo: cls,
      className: isCustomClassId(cls) ? classNameOf(cls) : undefined,
      chapterName: p.chapterName, subTopicName: p.subTopicName,
      chapterId: "", topicId: "", note: p.note, photoPath: p.firstPagePath,
      createdAt: new Date().toISOString() };
    const meta = hybridMetaFor(cls, p.chapterName, p.subTopicName);
    rec.chapterId = meta.chapterId; rec.topicId = meta.topicId;
    savePhotoRecord(rec); // record bache — dobara PDF nahi bhejna padega
    // Page hisaab se sawal (bank gehra, Manish 21 Dec): 5 page tak
    // 24, 10 tak 36, 20 tak 48 — DPP me PDF-type sawal zyada aayein.
    const pages = p.pageDataUrls.length;
    const perLevelTotal = pages <= 5 ? 6 : pages <= 10 ? 9 : 12;
    const batches: string[][] = [];
    for (let i = 0; i < pages; i += 5) batches.push(p.pageDataUrls.slice(i, i + 5));
    const addedAll: Question[] = [];
    let anyOk = false;
    let failReason = "";
    for (let b = 0; b < batches.length; b++) {
      // Har batch ko level ka hissa (aakhri batch me bacha hua).
      const per = Math.ceil(perLevelTotal / batches.length);
      const already = per * b;
      const thisPer = Math.max(0, Math.min(per, perLevelTotal - already));
      if (!thisPer) continue;
      try {
        onProgress?.(L(`✓ ${isPhotos ? "Photos" : "PDF"} received. AI is reading part ${b + 1} of ${batches.length} and making questions…`,
          `✓ ${isPhotos ? "Photo" : "PDF"} mil gaya. AI hissa ${b + 1}/${batches.length} padh kar sawal bana raha hai…`));
        const images = batches[b].map((u) => {
          const [head, data] = u.split(",");
          return { mimeType: head.match(/data:(image\/[a-z]+)/)?.[1] ?? "image/jpeg", data };
        });
        const result = await callHybrid({ mode: "pdf", classNo: cls,
          className: isCustomClassId(cls) ? classNameOf(cls) : undefined,
          baseClassNo: baseClassOf(cls),
          chapterName: p.chapterName, subTopicName: p.subTopicName,
          subTopicNames: p.subTopicNames, note: p.note,
          scopeConcepts: scopeForChapter(cls, p.chapterName,
            p.subTopicName, rec.chapterId, rec.topicId, p.subTopicNames),
          images, levels: { basic: thisPer, moderate: thisPer, advance: thisPer, olympiad: thisPer },
          avoidTexts: [...avoidTextsFor(p.chapterName, p.subTopicName),
            ...addedAll.map((q) => q.textHi)].slice(-40) },
          (line) => onProgress?.(L(`Part ${b + 1} of ${batches.length}: ${line}`,
            `Hissa ${b + 1}/${batches.length}: ${line}`)));
        saveScopeFromResult(rec.id, result);
        if (!result?.ok && !failReason) failReason = aiReasonLine(result);
        const drafts = (Array.isArray(result?.questions) ? result.questions : [])
          .map((d: unknown) => cleanDraft(d, levelClassOf(cls))).filter(Boolean) as AiDraft[];
        if (result?.ok) {
          anyOk = true;
          addedAll.push(...addHybridGrouped(drafts, cls, p.chapterName,
            p.subTopicName, p.subTopicNames, addedAll));
        }
      } catch { /* ek batch fail ho to baaki batch chalega */ }
    }
    if (addedAll.length) {
      const per = L(`${addedAll.length} questions added`, `${addedAll.length} sawal jude`);
      // Har sub-topic ka record bache — refill usi sub-topic ke liye ho,
      // dobara PDF na bhejna pade.
      for (const sub of new Set(addedAll.map((q) => q.hybridSubTopicName ?? ""))) {
        if (sub === p.subTopicName) continue;
        const m = hybridMetaFor(cls, p.chapterName, sub);
        savePhotoRecord({ id: uid("pdf"), classNo: cls,
          className: isCustomClassId(cls) ? classNameOf(cls) : undefined,
          chapterName: p.chapterName,
          subTopicName: sub, chapterId: m.chapterId, topicId: m.topicId,
          note: p.note, photoPath: p.firstPagePath, createdAt: new Date().toISOString() });
      }
      void maybeRefill(rec, addedAll);
      const subLine = subCountLine(addedAll);
      const expected = perLevelTotal * 4;
      const short = addedAll.length < expected ? L(
        ` ${expected - addedAll.length} questions are still short${failReason ? ` because ${failReason}` : ""} — they will be filled in the background, no need to send again.`,
        ` ${expected - addedAll.length} sawal abhi kam hain${failReason ? ` kyunki ${failReason}` : ""} — peeche apne-aap bhar jayenge, dobara bhejne ki zaroorat nahi.`) : "";
      const trunc = p.truncated ? L(
        ` PDF has ${p.pageCount} pages — first 20 pages were read. Send the remaining pages as a separate PDF.`,
        ` PDF me ${p.pageCount} page hain — pehle 20 page padhe gaye. Baaki page alag PDF bana kar bhej do.`) : "";
      return isPhotos ? L(`✓ ${p.pageCount} photos received. ${addedAll.length} new questions added to the bank (${per})${subLine ? ` — ${subLine}` : ""}. They will come in the next DPPs — no need to send these photos again.${short}`,
        `✓ ${p.pageCount} photo mil gayi. ${addedAll.length} naye sawal bank me jud gaye (${per})${subLine ? ` — ${subLine}` : ""}. Agle DPP me aayenge — ye photo dobara bhejne ki zaroorat nahi.${short}`)
        : L(`✓ PDF received (${p.pageCount} pages). ${addedAll.length} new questions added to the bank (${per})${subLine ? ` — ${subLine}` : ""}. They will come in the next DPPs — no need to send this PDF again.${short}${trunc}`,
        `✓ PDF mil gaya (${p.pageCount} page). ${addedAll.length} naye sawal bank me jud gaye (${per})${subLine ? ` — ${subLine}` : ""}. Agle DPP me aayenge — ye PDF dobara bhejne ki zaroorat nahi.${short}${trunc}`);
    }
    void anyOk;
    return isPhotos ? L(`✓ Photos received and reached the team. Questions could not be made right now because ${failReason || "AI did not reply"} — DPP will keep coming from the bank, questions will be tried again in the background, and the team will also add questions from your photos. No need to send again.`,
      `✓ Photo mil gayi aur team tak pahunch gayi. Abhi sawal nahi ban paye kyunki ${failReason || "AI ka jawab nahi aaya"} — DPP bank se banta rahega, peeche dobara koshish hogi, aur team bhi tumhari photo se sawal jod degi. Dobara bhejne ki zaroorat nahi.`)
      : L(`✓ PDF received and reached the team. Questions could not be made right now because ${failReason || "AI did not reply"} — DPP will keep coming from the bank, questions will be tried again in the background, and the team will also add questions from your PDF. No need to send again.`,
      `✓ PDF mil gaya aur team tak pahunch gaya. Abhi sawal nahi ban paye kyunki ${failReason || "AI ka jawab nahi aaya"} — DPP bank se banta rahega, peeche dobara koshish hogi, aur team bhi tumhare PDF se sawal jod degi. Dobara bhejne ki zaroorat nahi.`);
  };
  // Get ko batao kin chapter/sub-topic ke photo-sawal bank me hain.
  const photoBankChapters = [...new Set(state.bank
    .filter((q) => q.source === "gemini" && q.hybridClassNo === builderClass
      && q.hybridChapterName).map((q) => normName(q.hybridChapterName!)))];
  const photoBankSubs = [...new Set(state.bank
    .filter((q) => q.source === "gemini" && q.hybridClassNo === builderClass
      && q.hybridChapterName && q.hybridSubTopicName)
    .map((q) => `${normName(q.hybridChapterName!)}|${normName(q.hybridSubTopicName!)}`))];

  // GET percentage plan (Manish order 20 Dec 2026): Teaching ke topic khud
  // aate hain, har topic ka % aur level ka % teacher deta hai. Har
  // topic+level hisse ke sawal alag bante hain, bank aage badhta jata hai
  // taaki ek DPP ke andar (aur purane record se) sawal repeat na ho.
  // Ek bhi hissa kam pade to poora DPP nahi banta — aadha paper kabhi nahi.
  async function generatePercentage(segments: PercentageSegment[], total: number, mcq = 0, subjective = total, testPlan?: TestMarksPlan, paperDate?: string, paperPages?: number) {
    if (!isTeacher || busy) return;
    // Class mixing kabhi nahi: segment ka chapter chuni hui class ka
    // na ho to DPP nahi banega, saaf message milega.
    // MJ 05 = Class 5, MJ 07 = Class 7 pakka (Batch 2): custom class
    // ke naam me class number ho to dusri class ka chapter band.
    const baseClass = isCustomClassId(builderClass)
      ? baseClassOf(builderClass) : builderClass;
    const wrongClass = baseClass === undefined ? undefined
      : segments.find((seg) =>
        !seg.chapterId.startsWith("photo-chapter:")
        && (chapterById(seg.chapterId)?.classNo ?? baseClass) !== baseClass);
    if (wrongClass) {
      setMsg(L(`"${wrongClass.chapterName}" is not a ${classNameOf(builderClass)} chapter — ${paperNameOf(paperType)} was not made. Choose the right class first.`,
        `"${wrongClass.chapterName}" ${classNameOf(builderClass)} ka chapter nahi hai — ${paperNameOf(paperType)} nahi bana. Pehle sahi class chuno.`));
      window.scrollTo({ top: 0 }); return;
    }
    if (mcq + subjective !== total) {
      setMsg(L(`MCQ ${mcq} + Subjective ${subjective} = ${mcq + subjective}, but total questions are ${total} — fix the count and tap Generate again. No ${paperNameOf(paperType)} was made.`,
        `MCQ ${mcq} + Subjective ${subjective} = ${mcq + subjective}, par kul sawal ${total} hain — hisaab theek karke phir Generate dabao. ${paperNameOf(paperType)} nahi bana.`));
      window.scrollTo({ top: 0 }); return;
    }
    if (paperType === "test") {
      if (!testPlan || testPlan.two + testPlan.three + testPlan.five !== subjective || !testPlan.minutes) {
        setMsg(L("Fix the Test Paper marks count — the 2/3/5-mark questions must add up to the subjective count, and Time must be filled. No Test Paper was made.",
          "Test Paper marks hisaab theek karo — 2/3/5 marks wale sawalo ka kul subjective ke barabar ho aur Time bhara ho. Test Paper nahi bana."));
        window.scrollTo({ top: 0 }); return;
      }
    }
    setBusy(true); setGenBusy(true); setJustGeneratedId(""); setReadyBarDismissed(false); setMsg("");
    setGenPaperType(paperType);
    lastPlanRef.current = { segments, total, mcq, subjective, testPlan, paperDate, paperPages };
    // Sub-topic plan hai to har sub-topic+level hissa alag, topicId ke saath
    // taaki sawal sirf usi sub-topic ke aayen; warna chapter+level hissa.
    const flat: { seg: PercentageSegment; sub?: PercentageSubSegment;
      lv: { key: LevelKey; pct: number; count: number } }[] = [];
    for (const seg of segments) {
      if (seg.subs?.length) {
        for (const sub of seg.subs)
          for (const lv of sub.levels) if (lv.count > 0) flat.push({ seg, sub, lv });
      } else {
        for (const lv of seg.levels) if (lv.count > 0) flat.push({ seg, lv });
      }
    }
    const mcqTotal = mcq; // teacher ka set kiya MCQ, subjective = total - mcq
    const mcqAllocRaw = mcqTotal ? allocate(mcqTotal, flat.map((f) => (f.lv.count / total) * 100)) : flat.map(() => 0);
    // MCQ hisaab slice se zyada na jaye — bacha MCQ dusre slice me
    // ghuma kar bharo, kul MCQ teacher ke hisaab ke barabar (Batch 2).
    const mcqAlloc = mcqAllocRaw.map((n, i) => Math.min(n, flat[i].lv.count));
    let mcqLeft = mcqTotal - mcqAlloc.reduce((a, b) => a + b, 0);
    for (let round = 0; mcqLeft > 0 && round < flat.length * 2; round++) {
      const i = round % flat.length;
      if (mcqAlloc[i] < flat[i].lv.count) { mcqAlloc[i]++; mcqLeft--; }
    }
    const effConfig: DppConfig = { ...config, count: total, language: qLang, paperType,
      mcqCount: mcqTotal,
      testMarks: paperType === "test" && testPlan ? testPlan.totalMarks : undefined,
      testMinutes: paperType === "test" && testPlan ? testPlan.minutes : undefined,
      testSubjectiveMarks: paperType === "test" && testPlan
        ? { two: testPlan.two, three: testPlan.three, five: testPlan.five } : undefined,
      paperDate: paperDate || undefined,
      targetPages: paperPages || undefined,
      ...numberingFor(builderClass, paperType,
        paperType === "dpp"
          ? ongoingChapterName(builderClass)
            ?? [...segments].sort((a, b) => b.count - a.count)[0]?.chapterName
          : undefined),
      classNo: builderClass,
      className: isCustomClassId(builderClass) ? classNameOf(builderClass) : undefined,
      baseClassNo: baseClassOf(builderClass) };
    try {
      const fresh: Question[] = [];
      // Poori generation ki samay-seema: AI hisse kul 2 minute se zyada
      // nahi khayenge — uske baad saaf message, DPP "ban raha hai" par
      // atka nahi rahega (Manish 22 Dec, MJ 05).
      const aiDeadline = Date.now() + 90000;
      // Hybrid: DPP pehle bank se — photo wale check-pass sawal jo is
      // session me use nahi hue, wahi pehle aayein. Baaki template se.
      const usedThisSession = new Set(sessionBank().map((q) => q.id));
      const pickedIds = new Set<string>();
      // Bank/AI sawal chunte samay bhi pakka niyam: ek pattern ek DPP
      // me ek hi baar. Sirf jagah/number badla copy-paste joda (sawal
      // 39-40 jaisa) bank me pehle se pada ho tab bhi saath nahi aayega.
      const pickFromBank = (pool: Question[], mcqWant: number, count: number,
        already: Question[], figureQuota = 0): Question[] => {
        const chosen: Question[] = [];
        const take = (wantMcq: boolean, n: number, figureOnly = false,
          relaxType = false) => {
          for (const q of pool) {
            if (chosen.filter((c) => (c.type === "mcq") === wantMcq).length >= n) break;
            if ((q.type === "mcq") !== wantMcq) continue;
            if (figureOnly && !(q.figure && figureNeeded(q))) continue;
            if (chosen.some((c) => c.id === q.id)) continue;
            if (hasNearDuplicate(q.textHi, [...fresh, ...already, ...chosen])) continue;
            // Core concept seema: ek core concept is DPP me 3 se zyada
            // baar nahi, wrapper badla ho tab bhi (Manish 21 Dec).
            const coreCount = [...fresh, ...already, ...chosen]
              .filter((c) => conceptKey(c.textHi) === conceptKey(q.textHi)).length;
            if (coreCount >= 3) continue;
            // Type seema (23 Dec, CL03): ek hi type (jaise scale
            // naapna) shabd badal kar baar-baar nahi aayega —
            // kitab ke baaki type ko jagah milegi. Dusre type
            // khatm ho jayein to aakhiri pass me seema dheeli.
            if (!relaxType) {
              const typeCount = [...fresh, ...already, ...chosen]
                .filter((c) => questionTypeOf(c) === questionTypeOf(q)).length;
              if (typeCount >= typeCapOf(Math.max(count, 10))) continue;
            }
            chosen.push(applyFigureRule(stripFigureAnswer(q)));
          }
        };
        // Figure pakki jagah (CL03): source me figure ho to is
        // hisse ke chauthai sawal figure wale pehle pakke honge —
        // pehle MCQ figure, phir subjective figure, kul MCQ
        // hisaab teacher ka command hi rahega. English paper me
        // pool pehle hi English-roop wale sawalo ka hai, isliye
        // figure sawal English me bhi chayan se bahar nahi hoga.
        if (figureQuota > 0) {
          take(true, Math.min(count, mcqWant, figureQuota), true);
          const figTaken = chosen.filter((q) => q.figure && figureNeeded(q)).length;
          take(false, Math.min(count - Math.min(count, mcqWant),
            Math.max(0, figureQuota - figTaken)), true);
        }
        take(true, Math.min(count, mcqWant));
        // Subjective hisaab se zyada mat lo — MCQ kam pade to baaki
        // template se MCQ banege, kul hisaab teacher ka command hai.
        take(false, count - Math.min(count, mcqWant));
        // Type seema se jagah khaali bachi ho to hi dheela pass —
        // sawal kam padne se paper kabhi nahi rukega.
        if (chosen.length < count) {
          take(true, Math.min(count, mcqWant), false, true);
          take(false, count - Math.min(count, mcqWant), false, true);
        }
        return chosen.slice(0, count);
      };
      // Slice kam pade to kami sirf usi chapter/sub-topic/level ke
      // bank/AI se bharegi (Batch 3 sudhaar) — dusre hisse se bharna
      // band hai, na bhare to saaf galti, kul hisaab exact rahega.
      // Nayi class / anjaan chapter (22 Dec): chapter kitab se na mile
      // to sawal sirf AI se bante hain. Pehle har level ki alag AI call
      // chalti thi, samay-seema khatam ho jati thi aur DPP atak jata
      // tha. Ab poore chapter ke saare level EK AI call me bharte hain,
      // phir hisse bank se bante hain — nayi class add karte hi user
      // apna kaam karega, Manish ko batana nahi padega.
      const prefilled: Question[] = [];
      {
        const groups = new Map<string, { seg: PercentageSegment;
          sub?: PercentageSubSegment; idx: number[] }>();
        flat.forEach((f, i) => {
          if (!f.seg.chapterId.startsWith("photo-chapter:")) return;
          const key = `${normName(f.seg.chapterName)}|${normName(f.sub?.subName ?? "")}`;
          const g = groups.get(key) ?? { seg: f.seg, sub: f.sub, idx: [] };
          g.idx.push(i); groups.set(key, g);
        });
        for (const g of groups.values()) {
          if (Date.now() >= aiDeadline) break;
          const want: Partial<Record<LevelKey, number>> = {};
          let groupMcq = 0;
          for (const i of g.idx) {
            const lv = flat[i].lv;
            groupMcq += Math.min(lv.count, mcqAlloc[i]);
            const existing = state.bank.filter((q) => q.source === "gemini"
              && q.status === "approved" && q.hybridLevel === lv.key
              && q.hybridClassNo === builderClass && !usedThisSession.has(q.id)
              && normName(q.hybridChapterName ?? "") === normName(g.seg.chapterName)
              && (!g.sub || normName(q.hybridSubTopicName ?? "") === normName(g.sub.subName))).length;
            const short = lv.count - existing;
            if (short > 0) want[lv.key] = Math.min(10, short + 2);
          }
          const wantTotal = Object.values(want).reduce((a, b) => a + (b ?? 0), 0);
          if (!wantTotal) continue;
          const existingMcq = state.bank.filter((q) => q.source === "gemini"
            && q.status === "approved" && q.type === "mcq"
            && q.hybridClassNo === builderClass && !usedThisSession.has(q.id)
            && normName(q.hybridChapterName ?? "") === normName(g.seg.chapterName)
            && (!g.sub || normName(q.hybridSubTopicName ?? "") === normName(g.sub.subName))).length;
          const wantMcq = Math.max(0, Math.min(wantTotal, groupMcq - existingMcq + 1));
          setGenProgress(L(
            `New chapter "${g.seg.chapterName}" — AI is making its questions in one go…`,
            `Naya chapter "${g.seg.chapterName}" — AI ek saath iske sawal bana raha hai…`));
          const data = await callHybrid({ mode: "refill", classNo: builderClass,
            className: isCustomClassId(builderClass) ? classNameOf(builderClass) : undefined,
            baseClassNo: baseClassOf(builderClass),
            chapterName: g.seg.chapterName, subTopicName: g.sub?.subName ?? "",
            scopeConcepts: scopeForChapter(builderClass,
              g.seg.chapterName, g.sub?.subName ?? "",
              g.sub?.chapterId ?? g.seg.chapterId, g.sub?.topicId),
            levels: want, needMcq: wantMcq, needSubjective: wantTotal - wantMcq,
            testMarksPlan: paperType === "test" && testPlan
              ? { two: testPlan.two, three: testPlan.three, five: testPlan.five }
              : undefined,
            avoidTexts: state.bank.filter((q) => q.source === "gemini"
              && q.hybridClassNo === builderClass
              && normName(q.hybridChapterName ?? "") === normName(g.seg.chapterName))
              .slice(-40).map((q) => q.textHi) },
            (line) => setGenProgress(line), Math.max(5000, aiDeadline - Date.now())).catch(() => null);
          const drafts = (Array.isArray(data?.questions) ? data.questions : [])
            .map((d: unknown) => cleanDraft(d, levelClassOf(builderClass))).filter(Boolean) as AiDraft[];
          if (data?.ok && drafts.length)
            prefilled.push(...addHybridDrafts(drafts,
              hybridMetaFor(builderClass, g.seg.chapterName, g.sub?.subName ?? ""),
              builderClass, g.seg.chapterName, g.sub?.subName ?? "", prefilled));
        }
      }
      const deficits: { seg: PercentageSegment; sub?: PercentageSubSegment;
        lv: { key: LevelKey; pct: number; count: number };
        missing: number; missingMcq: number; pdfBacked: boolean }[] = [];
      // PDF/photo diya hua hissa: sawal sirf PDF ke dayre se
      // (CL03, Manish 22 Dec raat — "PDF ke bahar ka sawal nahi
      // aana chahiye, jitna PDF me hai wahi aaye"). Aise hisse me
      // aam template sawal bharna band hai; kami sirf PDF bank +
      // PDF pattern par AI ke naye sawal se bharegi.
      const pdfRecords = loadPhotoRecords().filter((r) =>
        r.classNo === builderClass);
      // Pehchan asal chapter/sub id par, naam sahara — chhota
      // naam antar (Line segment / Line segments) PDF-bandish
      // nahi todega (CL03, Manish 22 Dec raat).
      const isPdfBacked = (seg: PercentageSegment,
        sub?: PercentageSubSegment) =>
        pdfRecords.some((r) => recordMatchesChapter(r, builderClass,
          seg.chapterName, sub?.subName ?? "",
          sub?.chapterId ?? seg.chapterId, sub?.topicId))
        || state.bank.some((q) => q.source === "gemini"
          && q.hybridClassNo === builderClass
          && bankQuestionFitsSlice(q, {
            chapterId: sub?.chapterId ?? seg.chapterId,
            chapterName: seg.chapterName,
            subTopicId: sub?.topicId, subName: sub?.subName,
            subOnlyTopicId: seg.topicId, subOnlyName: seg.subOnlyName }));
      const sliceScope = (seg: PercentageSegment,
        sub?: PercentageSubSegment) => scopeForChapter(builderClass,
          seg.chapterName, sub?.subName ?? "",
          sub?.chapterId ?? seg.chapterId, sub?.topicId,
          seg.subs?.map((x) => x.subName) ?? []);
      const sliceFigure = (seg: PercentageSegment,
        sub?: PercentageSubSegment) => sourceFigureForChapter(
          builderClass, seg.chapterName, sub?.subName ?? "",
          sub?.chapterId ?? seg.chapterId, sub?.topicId);
      // Purane bank safai (CL03): dayre se bahar pade purane bank
      // sawal quarantine — dobara DPP/Test me nahi aayenge.
      // Teacher ka data mitaya nahi, sirf chayan se bahar.
      {
        const quarantineIds = new Set<string>();
        for (const f of flat) {
          if (!isPdfBacked(f.seg, f.sub)) continue;
          const dayra = sliceScope(f.seg, f.sub);
          if (!dayra.length) continue;
          for (const q of state.bank) {
            if (q.source !== "gemini" || q.status !== "approved"
              || q.hybridClassNo !== builderClass) continue;
            if (!bankQuestionFitsSlice(q, {
              chapterId: f.sub?.chapterId ?? f.seg.chapterId,
              chapterName: f.seg.chapterName,
              subTopicId: f.sub?.topicId, subName: f.sub?.subName,
              subOnlyTopicId: f.seg.topicId,
              subOnlyName: f.seg.subOnlyName })) continue;
            if (questionOutOfScope(q, dayra)) quarantineIds.add(q.id);
          }
        }
        if (quarantineIds.size) update((st) => {
          st.bank = st.bank.map((q) => quarantineIds.has(q.id)
            ? { ...q, status: "quarantined" as QuestionStatus } : q);
          return st;
        });
      }
      for (let i = 0; i < flat.length; i++) {
        const { seg, sub, lv } = flat[i];
        const partName = sub ? `${seg.chapterName} — ${sub.subName}` : seg.chapterName;
        const pdfBacked = isPdfBacked(seg, sub);
        const dayra = pdfBacked ? sliceScope(seg, sub) : [];
        const figInfo = pdfBacked ? sliceFigure(seg, sub)
          : { hasFigure: false, kinds: [] as string[] };
        // Figure hisaab code me: source figure ho to is hisse ke
        // kam se kam chauthai sawal figure wale (CL03).
        const figureQuotaSlice = figInfo.hasFigure
          ? figureQuotaOf(lv.count) : 0;
        let bankPool = [...state.bank, ...prefilled].filter((q) => q && typeof q.textHi === "string"
          && q.source === "gemini"
          && q.status === "approved" && questionOptionsOk(q)
          // Kharab/adhoora purana bank record DPP me nahi (Batch 2),
          // par usse poora Generate bhi nahi rukega.
          && questionQualityOk({ ...q, classNo: levelClassOf(builderClass) })
          && (qLang !== "en" || questionEnglishReady(q)) && q.hybridLevel === lv.key
          && q.hybridClassNo === builderClass
          && !usedThisSession.has(q.id) && !pickedIds.has(q.id)
          // Chapter/sub-topic bandish pakki (CL03, Manish 22 Dec
          // raat): pehle chapter pakka, phir sub-topic pakka.
          // Dusre chapter ka bank sawal kabhi nahi ghusega, chahe
          // sub-topic ka naam ek jaisa ho ya khaali ho.
          && bankQuestionFitsSlice(q, {
            chapterId: sub?.chapterId ?? seg.chapterId,
            chapterName: seg.chapterName,
            subTopicId: sub?.topicId, subName: sub?.subName,
            subOnlyTopicId: seg.topicId, subOnlyName: seg.subOnlyName })
          // Topic-bandish: jo aakriti ka chapter add nahi, uska bank sawal is
          // chapter ke DPP me kabhi na ghuse (Manish 21 Dec).
          && questionFitsChapter(q.textHi,
            `${seg.chapterName} ${chapterById(seg.chapterId)?.nameEn ?? ""}`)
          // Dayra pakka: purane bank ka dayre-bahar sawal bhi
          // chayan me nahi aayega (CL03 safai).
          && !questionOutOfScope(q, dayra));
        // Mixing: bank se chunte samay lengthy sawal bikhre aayein.
        // Figure ko pehle rakhna band (Manish 22 Dec) — figure sirf
        // zaroorat par, ginti poori karne ke liye kabhi nahi.
        if (bankPool.length > 1) {
          const len = bankPool.filter((q) => q.textHi.length >= 180);
          const rest = bankPool.filter((q) => q.textHi.length < 180);
          const mixedPool: typeof bankPool = [];
          for (let i = 0; mixedPool.length < bankPool.length; i++) {
            if (len[i]) mixedPool.push(len[i]);
            if (rest[i]) mixedPool.push(rest[i]);
            if (!len[i] && !rest[i]) break;
          }
          bankPool = mixedPool;
        }
        // Source/PDF figure sawal ko chayan me jagah (Manish 22
        // Dec raat): PDF me figure type tha par DPP me us type ka
        // ek bhi sawal nahi aaya. Zaroorat-wale figure sawal
        // (zyada se zyada 3) aage bikhre aayein, sajawat wale
        // pickFromBank me figure niyam se hat jayenge.
        bankPool = prioritizeFigureQuestions(bankPool, Math.max(3, figureQuotaSlice));
        // Mix on (Manish 21 Dec): bank sawal saare sub-topic se ghuma
        // kar lo, ek hi sub-topic ke sawal ikatthe na aa jayein.
        if (seg.mix && !sub && bankPool.length > 1) {
          const bySub = new Map<string, typeof bankPool>();
          for (const q of bankPool) {
            const k = normName(q.hybridSubTopicName ?? "") || q.topicId || "";
            bySub.set(k, [...(bySub.get(k) ?? []), q]);
          }
          const queues = [...bySub.values()];
          const mixed: typeof bankPool = [];
          for (let round = 0; mixed.length < bankPool.length; round++)
            for (const queue of queues) if (queue[round]) mixed.push(queue[round]);
          bankPool = mixed;
        }
        // MCQ hisaab pehle bank se, phir subjective — kul hisaab pakka.
        const mcqWant = Math.min(lv.count, mcqAlloc[i]);
        const fromBank = pickFromBank(bankPool, mcqWant, lv.count, [], figureQuotaSlice);
        // Sub-topic ke sawal kam hon to dusre sub-topic/poore chapter ke
        // bank sawal BAND (Batch 1) — kami sirf usi sub-topic ke AI
        // naye sawal se bharegi (neeche), na bane to saaf galti.
        // Bank me ek prakar kam ho to dusra prakar zyada mat lo —
        // MCQ/subjective kul hisaab teacher ka command hai.
        const bankMcq = fromBank.filter((q) => q.type === "mcq").length;
        const need = lv.count - fromBank.length;
        const needMcq = mcqWant - bankMcq;
        let got: Question[] = [...fromBank];
        // Sub-topic kitab se kahin na mile (photo-sub) to template
        // wala rasta uske liye hai hi nahi — pehle galat topicId
        // server ko jata tha aur poora paper fatal galti se ruk
        // jata tha. Ab woh hissa bank + AI refill se bharega,
        // dusre sub-topic ke sawal tab bhi nahi ghusenge.
        // PDF diya hua hissa ho to template sawal bilkul nahi —
        // woh PDF ke dayre se bahar ja sakta hai (CL03). Kami
        // neeche AI refill se bharegi, PDF pattern par.
        if (need > 0 && !pdfBacked
          && !seg.chapterId.startsWith("photo-chapter:")
          && !(sub?.topicId ?? "").startsWith("photo-sub:")) {
          // Timeout + ek auto-retry (Home wale generate jaisa): Get me
          // pehle koi timeout nahi tha, ek hissa network par atke to
          // DPP hamesha ke liye "ban raha hai" par ruk jata tha
          // (Manish 20 Dec 20:37 — 2 minute se zyada atka raha).
          setGenProgress(L(`Part ${i + 1} of ${flat.length} is being made…`,
            `Hissa ${i + 1}/${flat.length} ban raha hai…`));
          const payload = JSON.stringify({ chapterIds: [sub?.chapterId ?? seg.chapterId],
            topicIds: sub && !sub.topicId.startsWith("chapter-fallback:")
              ? [sub.topicId] : seg.topicId ? [seg.topicId] : undefined,
            config: { ...effConfig, count: need, mcqCount: Math.min(need, Math.max(0, needMcq)),
              distribution: DIFFICULTY_PRESETS[LEVEL_PRESET[lv.key]] },
            bank: [...sessionBank(), ...fresh, ...fromBank].map((q) => ({ id: q.id, textHi: q.textHi,
              topicId: q.topicId, fingerprint: q.fingerprint, structuralKey: q.structuralKey })),
            // Isi DPP ke pehle hisso + bank sawal: template hisse me
            // inka copy-paste pattern kabhi nahi aayega.
            sameDppQuestions: [...fresh, ...fromBank].map((q) => ({ textHi: q.textHi, figure: q.figure })) });
          let data: { questions?: Question[] } | null = null;
          let lastErr: unknown = null;
          for (let attempt = 0; attempt < 2 && !data; attempt++) {
            try {
              const ctrl = new AbortController();
              const timer = setTimeout(() => ctrl.abort(), 30000);
              const res = await fetch("/api/generate", { method: "POST", signal: ctrl.signal,
                headers: { "Content-Type": "application/json" }, body: payload });
              clearTimeout(timer);
              if (!res.ok) {
                const d = await res.json().catch(() => null);
                const err = new Error(d?.error || L(`Server is not replying (${res.status})`, `Server jawab nahi de raha (${res.status})`));
                if (res.status === 400) Object.assign(err, { fatal: true });
                throw err;
              }
              data = await res.json();
            } catch (e) {
              if ((e as { fatal?: boolean })?.fatal) throw e;
              lastErr = e;
            }
          }
          if (!data) throw lastErr instanceof Error && lastErr.name === "AbortError"
            ? new Error(L("Internet timeout — one part of the paper got stuck.", "Internet timeout — paper ka ek hissa atka"))
            : lastErr;
          got = [...fromBank,
            ...(data.questions ?? []).filter((q: Question) => q.status === "approved")];
        }
        // Bank/template me sawal kam pad jayein to DPP roko mat
        // (Manish 21 Dec): AI khud PDF/bank pattern reference dekh kar
        // naye sawal bana kar kami bharega, check pass sawal bank me
        // bhi judenge. Rukawat ki jagah AI refill, DPP kabhi na ruke.
        if (got.length < lv.count && Date.now() < aiDeadline) {
          const aiAddedAll: Question[] = [];
          for (let attempt = 0; attempt < 3 && got.length < lv.count; attempt++) {
            const missing = lv.count - got.length;
            const missingMcq = Math.max(0, Math.min(missing,
              mcqWant - got.filter((q) => q.type === "mcq").length));
            const missingSubj = missing - missingMcq;
            // Check me kuch sawal ruk sakte hain — thoda zyada mangao,
            // bache hue bank me rahenge, agle DPP me kaam aayenge.
            const wantTotal = Math.min(10, missing + 3);
            const wantMcq = missingMcq === 0 ? 0
              : missingSubj === 0 ? wantTotal
              : Math.min(wantTotal - missingSubj, missingMcq + 1);
            const wantSubj = wantTotal - wantMcq;
            setGenProgress(L(
              `Bank has fewer questions — AI is making new questions from the PDF pattern (${partName})…`,
              `Bank me sawal kam hain — AI PDF pattern se naye sawal bana raha hai (${partName})…`));
            const recs = loadPhotoRecords().filter((r) =>
              recordMatchesChapter(r, builderClass, seg.chapterName,
                sub?.subName ?? "", sub?.chapterId ?? seg.chapterId,
                sub?.topicId));
            const rec = recs[0];
            const chapterBank = state.bank.filter((q) => q.source === "gemini"
              && q.hybridClassNo === builderClass
              && normName(q.hybridChapterName ?? "") === normName(seg.chapterName)
              && (!sub || normName(q.hybridSubTopicName ?? "") === normName(sub.subName)));
            const data = await callHybrid({ mode: "refill", classNo: builderClass,
              className: isCustomClassId(builderClass) ? classNameOf(builderClass) : undefined,
              baseClassNo: baseClassOf(builderClass),
              chapterName: seg.chapterName, subTopicName: sub?.subName ?? "",
              note: rec?.note, levels: { [lv.key]: wantTotal },
              scopeConcepts: dayra, figureKinds: figInfo.kinds,
              sourceHasFigure: figInfo.hasFigure,
              figureNeed: Math.max(0, figureQuotaSlice
                - got.filter((q) => q.figure && figureNeeded(q)).length)
                || undefined,
              needMcq: wantMcq, needSubjective: wantSubj,
              // AI ko marks batao (Batch 2): 5 wala lamba/mushkil,
              // 2 wala chhota/seedha.
              testMarksPlan: paperType === "test" && testPlan
                ? { two: testPlan.two, three: testPlan.three, five: testPlan.five }
                : undefined,
              // MJ 05 me reference ke saath figure type bhi; dusri
              // class me sirf text, purana roop hu-ba-hu.
              referenceTexts: referenceTextsForRefill(chapterBank.slice(-20),
                isCustomClassId(builderClass) ? classNameOf(builderClass) : undefined),
              avoidTexts: [...chapterBank.slice(-30).map((q) => q.textHi),
                ...[...fresh, ...got, ...aiAddedAll].map((q) => q.textHi)].slice(-40) },
              (line) => setGenProgress(line), Math.max(5000, aiDeadline - Date.now()))
              .catch(() => null);
            const drafts = (Array.isArray(data?.questions) ? data.questions : [])
              .map((d: unknown) => cleanDraft(d, levelClassOf(builderClass))).filter(Boolean) as AiDraft[];
            const added = data?.ok ? addHybridDrafts(
              drafts.filter((d) => d.level === lv.key),
              hybridMetaFor(builderClass, seg.chapterName, sub?.subName ?? ""),
              builderClass, seg.chapterName, sub?.subName ?? "",
              [...fresh, ...got, ...aiAddedAll]) : [];
            aiAddedAll.push(...added);
            if (rec) saveScopeFromResult(rec.id, data);
            const usable = added.filter((q) => questionOptionsOk(q)
              && (qLang !== "en" || questionEnglishReady(q))
              && !questionOutOfScope(q, dayra)
              && questionFitsChapter(q.textHi,
                `${seg.chapterName} ${chapterById(seg.chapterId)?.nameEn ?? ""}`))
              // Figure sawal pehle — quota code me pakka.
              .sort((a, b) => Number(Boolean(b.figure && figureNeeded(b)))
                - Number(Boolean(a.figure && figureNeeded(a))));
            const takeMcq = usable.filter((q) => q.type === "mcq").slice(0, missingMcq);
            const takeSubj = usable.filter((q) => q.type !== "mcq").slice(0, missingSubj);
            got = [...got, ...takeMcq, ...takeSubj];
            if (!added.length) break; // AI khaali lauta — imaandaar message neeche, DPP atke nahi
          }
        }
        // Kitab ke type taiyaar sawalo se pakke karo (23 Dec,
        // CL03 DPP 3): pehle ye sirf figure kami par chalta tha —
        // bank ke scale sawalo se figure ginti poori ho gayi to
        // pehchan/segment-naam/antar/khaali-jagah type aaye hi
        // nahi. Ab figure ginti poori ho tab bhi gayab type
        // taiyaar sawal se aayega, dohraaye type ki jagah lekar.
        // MCQ/subjective hisaab teacher ka command hi rahega.
        if (pdfBacked
          && (dayra.includes("symmetry")
            || (dayra.some((c) => ["line-segment", "point", "ray",
                "scale-measure"].includes(c))
              && (levelClassOf(builderClass) ?? 99) <= 6))) {
          const levelNum = { basic: 1, moderate: 2, advance: 3,
            olympiad: 4 }[lv.key];
          const isSym = dayra.includes("symmetry");
          const taiyaarDrafts = (isSym
            ? symmetryFigureDrafts() : basicGeometryFigureDrafts())
            .filter((x) => x.minLevel <= levelNum + 1);
          // Kaun se type chahiye: symmetry me figure ginti;
          // geometry me kitab ke paanch type (hissa chhota ho to
          // utne hi jitni jagah hai).
          const wantTypes = isSym ? []
            : ["identify", "name-segments", "difference",
               "fill-blank", "scale-measure"]
              .slice(0, Math.max(1, Math.min(5, lv.count)));
          const figShortOf = () => Math.max(0, figureQuotaSlice
            - got.filter((q) => q.figure && figureNeeded(q)).length);
          const missingTypes = () => wantTypes.filter((t) =>
            ![...fresh, ...got].some((q) => questionTypeOf(q) === t));
          // Pehle gayab type, phir figure kami — har baar ek
          // taiyaar sawal, purana rasta dobara jaanch kar.
          for (let guard = 0; guard < 12; guard++) {
            const missing = missingTypes();
            const figShort = figShortOf();
            if (!missing.length && figShort <= 0) break;
            if (got.length < lv.count && !missing.length && figShort <= 0) break;
            const cand = taiyaarDrafts.find((d) =>
              (missing.length
                ? missing.includes(d.typeKind ?? questionTypeOf(d))
                : Boolean(d.figure))
              && ![...fresh, ...got].some((q) => q.textHi === d.textHi));
            if (!cand) break;
            // Jagah: khaali ho to jodo; poora ho to dohraaye
            // type wala ya bina-figure wala sawal badlo. Gayab
            // type wala akela sawal kabhi nahi hatega.
            let swapIdx = -1;
            if (got.length >= lv.count) {
              const typeCounts = new Map<string, number>();
              got.forEach((q) => typeCounts.set(questionTypeOf(q),
                (typeCounts.get(questionTypeOf(q)) ?? 0) + 1));
              swapIdx = got.findIndex((q) =>
                (typeCounts.get(questionTypeOf(q)) ?? 0) > 1
                && !missing.includes(questionTypeOf(q)));
              if (swapIdx < 0)
                swapIdx = got.findIndex((q) =>
                  !(q.figure && figureNeeded(q))
                  && !wantTypes.includes(questionTypeOf(q)));
              if (swapIdx < 0) break;
            }
            const wantType: "mcq" | "solve" = swapIdx >= 0
              ? (got[swapIdx].type === "mcq" ? "mcq" : "solve")
              : got.filter((q) => q.type === "mcq").length < mcqWant
                ? "mcq" : "solve";
            const addedFig = addHybridDrafts([{
              level: lv.key, type: wantType, angle: "direct",
              textHi: cand.textHi, textEn: cand.textEn,
              options: wantType === "mcq" ? cand.options : undefined,
              optionsEn: wantType === "mcq" ? cand.optionsEn : undefined,
              answer: cand.answer, answerEn: cand.answerEn,
              solutionHi: cand.solutionHi, figure: cand.figure,
            }], hybridMetaFor(builderClass, seg.chapterName,
              sub?.subName ?? ""), builderClass, seg.chapterName,
              sub?.subName ?? "", [...fresh, ...got]);
            if (!addedFig.length) break;
            if (swapIdx >= 0) got[swapIdx] = addedFig[0];
            else got = [...got, addedFig[0]];
          }
        }
        if (got.length < lv.count) {
          deficits.push({ seg, sub, lv, missing: lv.count - got.length,
            missingMcq: Math.max(0, mcqWant
              - got.filter((q) => q.type === "mcq").length), pdfBacked });
        }
        const taken = got.slice(0, lv.count);
        taken.forEach((q) => pickedIds.add(q.id));
        fresh.push(...taken);
      }
      // Kami sirf usi chapter/sub-topic/level se bharegi (Manish ka
      // pakka niyam, Batch 3 sudhaar): dusre chapter/sub-topic/level
      // ke sawal se bharna BAND hai. Ek aakhri koshish usi hisse ke
      // template + AI se, na bhare to saaf galti, DPP nahi banega.
      for (const deficit of deficits) {
        let missing = deficit.missing;
        let missingMcq = Math.min(missing, deficit.missingMcq);
        const { seg, sub, lv } = deficit;
        const partName = sub ? `${seg.chapterName} — ${sub.subName}` : seg.chapterName;
        const takeUsable = (pool: Question[]) => {
          const usable = pool.filter((q) => q.status === "approved"
            && questionQualityOk({ ...q, classNo: levelClassOf(builderClass) }) && questionOptionsOk(q)
            && (qLang !== "en" || questionEnglishReady(q))
            && !fresh.some((f) => f.id === q.id)
            && !hasNearDuplicate(q.textHi, fresh)
            && questionFitsChapter(q.textHi,
              `${seg.chapterName} ${chapterById(seg.chapterId)?.nameEn ?? ""}`));
          const takeMcq = usable.filter((q) => q.type === "mcq").slice(0, missingMcq);
          const takeSubj = usable.filter((q) => q.type !== "mcq")
            .slice(0, missing - takeMcq.length);
          const takenMore = [...takeMcq, ...takeSubj].map((q) => applyFigureRule(stripFigureAnswer(q)));
          takenMore.forEach((q) => pickedIds.add(q.id));
          fresh.push(...takenMore);
          missing -= takenMore.length;
          missingMcq -= takeMcq.length;
        };
        // 1) Usi hisse ka template ek baar aur (samay-seema ke saath).
        // Photo-sub hisse ka template rasta nahi hai — woh AI se
        // bharega, galat topicId bhej kar paper nahi rokega.
        // PDF diya hissa ho to template yahan bhi band hai (CL03).
        if (missing > 0 && !deficit.pdfBacked
          && !seg.chapterId.startsWith("photo-chapter:")
          && !(sub?.topicId ?? "").startsWith("photo-sub:")) {
          try {
            setGenProgress(L(
              `Filling the shortfall from the same part only (${partName})…`,
              `Kami sirf usi hisse se bhar rahe hain (${partName})…`));
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 30000);
            const res = await fetch("/api/generate", { method: "POST",
              signal: ctrl.signal,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ chapterIds: [sub?.chapterId ?? seg.chapterId],
                topicIds: sub && !sub.topicId.startsWith("chapter-fallback:")
                  ? [sub.topicId] : seg.topicId ? [seg.topicId] : undefined,
                config: { ...effConfig, count: missing,
                  mcqCount: Math.min(missing, missingMcq),
                  distribution: DIFFICULTY_PRESETS[LEVEL_PRESET[lv.key]] },
                bank: [...sessionBank(), ...fresh].map((q) => ({ id: q.id,
                  textHi: q.textHi, topicId: q.topicId,
                  fingerprint: q.fingerprint, structuralKey: q.structuralKey })),
                sameDppQuestions: fresh.map((q) => ({ textHi: q.textHi, figure: q.figure })) }) });
            clearTimeout(timer);
            const data = res.ok ? await res.json().catch(() => null) : null;
            takeUsable((data?.questions ?? []) as Question[]);
          } catch { /* AI wali koshish neeche hai */ }
        }
        // 2) Usi chapter/sub-topic/level ka AI refill ek baar aur.
        if (missing > 0 && Date.now() < aiDeadline) {
          const missingSubj = missing - missingMcq;
          const wantTotal = Math.min(10, missing + 3);
          const wantMcq = missingMcq === 0 ? 0
            : missingSubj === 0 ? wantTotal
            : Math.min(wantTotal - missingSubj, missingMcq + 1);
          setGenProgress(L(
            `Bank has fewer questions — AI is making new questions for this part (${partName})…`,
            `Bank me sawal kam hain — AI usi hisse ke naye sawal bana raha hai (${partName})…`));
          const chapterBank = state.bank.filter((q) => q.source === "gemini"
            && q.hybridClassNo === builderClass
            && normName(q.hybridChapterName ?? "") === normName(seg.chapterName)
            && (!sub || normName(q.hybridSubTopicName ?? "") === normName(sub.subName)));
          const data = await callHybrid({ mode: "refill", classNo: builderClass,
            className: isCustomClassId(builderClass) ? classNameOf(builderClass) : undefined,
            baseClassNo: baseClassOf(builderClass),
            chapterName: seg.chapterName, subTopicName: sub?.subName ?? "",
            scopeConcepts: deficit.pdfBacked ? sliceScope(seg, sub) : undefined,
            sourceHasFigure: deficit.pdfBacked
              ? sliceFigure(seg, sub).hasFigure : undefined,
            figureKinds: deficit.pdfBacked
              ? sliceFigure(seg, sub).kinds : undefined,
            figureNeed: deficit.pdfBacked && sliceFigure(seg, sub).hasFigure
              ? figureQuotaOf(lv.count) : undefined,
            levels: { [lv.key]: wantTotal },
            needMcq: wantMcq, needSubjective: wantTotal - wantMcq,
            testMarksPlan: paperType === "test" && testPlan
              ? { two: testPlan.two, three: testPlan.three, five: testPlan.five }
              : undefined,
            referenceTexts: referenceTextsForRefill(chapterBank.slice(-20),
              isCustomClassId(builderClass) ? classNameOf(builderClass) : undefined),
            avoidTexts: [...chapterBank.slice(-30).map((q) => q.textHi),
              ...fresh.map((q) => q.textHi)].slice(-40) },
            (line) => setGenProgress(line), Math.max(5000, aiDeadline - Date.now())).catch(() => null);
          const drafts = (Array.isArray(data?.questions) ? data.questions : [])
            .map((d: unknown) => cleanDraft(d, levelClassOf(builderClass))).filter(Boolean) as AiDraft[];
          const added = data?.ok ? addHybridDrafts(
            drafts.filter((d) => d.level === lv.key),
            hybridMetaFor(builderClass, seg.chapterName, sub?.subName ?? ""),
            builderClass, seg.chapterName, sub?.subName ?? "", fresh) : [];
          takeUsable(added);
        }
        if (missing > 0) {
          setMsg(L(`${paperNameOf(paperType)} was not made: "${partName}" is short by ${missing} question(s), and questions from another chapter/sub-topic are never filled in. Keep total questions less, reduce this part's percentage, or send this chapter/sub-topic's photo/PDF in Teaching and try Generate again in a little while. Old questions were not repeated.`,
            `${paperNameOf(paperType)} nahi bana: "${partName}" me ${missing} sawal kam pad gaye, aur dusre chapter/sub-topic ke sawal kabhi nahi bhare jate. Kul sawal kam rakho, is hisse ka percentage kam karo, ya Teaching me is chapter/sub-topic ki photo/PDF bhej kar thodi der me phir Generate dabao. Purana sawal repeat nahi kiya gaya.`));
          window.scrollTo({ top: 0 });
          setBusy(false); setGenBusy(false); setGenProgress(""); return;
        }
      }
      const mcqMade = fresh.filter((q) => q.type === "mcq").length;
      const subjectiveMade = fresh.length - mcqMade;
      if (mcqMade !== mcq || subjectiveMade !== subjective) {
        setMsg(L(`MCQ ${mcqMade}/${mcq} and Subjective ${subjectiveMade}/${subjective} were made — the count is not complete, so no ${paperNameOf(paperType)} was made and old questions were not repeated. Keep fewer questions or change the split.`,
          `MCQ ${mcqMade}/${mcq} aur Subjective ${subjectiveMade}/${subjective} bane — hisaab pura nahi hua, isliye ${paperNameOf(paperType)} nahi bana aur purana sawal repeat nahi kiya gaya. Sawal kam rakho ya baant badlo.`));
        window.scrollTo({ top: 0 }); setBusy(false); setGenBusy(false); setGenProgress(""); return;
      }
      const rotated = rotateDirections(fresh);
      // Test Paper: pehle MCQ (1 number fixed), phir 2, phir 3, phir 5
      // marks wale subjective. DPP me marks bilkul nahi lagta.
      // Marks vajan se (Batch 2, Problem 14): 5 marks wala lamba/
      // mushkil, 2 marks wala chhota/seedha — order se nahi.
      const approved = paperType === "test" && testPlan
        ? assignTestMarks(rotated, testPlan)
        // DPP order bhi wahi: pehle saare MCQ, baad me subjective.
        : mcqFirst(rotated).map((q) => ({ ...q, marks: undefined }));
      if (paperType === "test" && testPlan) {
        setTestMarks(testPlan.totalMarks); setTestMinutes(testPlan.minutes);
      } else { setTestMarks(null); setTestMinutes(null); }
      const planLabel = segments.map((seg) => `${seg.chapterName} ${seg.pct}%`).join(" + ");
      const dppTitle = `${numberLabelOf(effConfig)} · ${classNameOf(builderClass)} Maths — ${planLabel}${paperType === "test" ? " (Test Paper)" : ""}`;
      const chapterIds = [...new Set(segments.map((seg) => seg.chapterId))];
      const topicIds = [...new Set(segments.flatMap((seg) =>
        seg.subs?.map((x) => x.topicId) ?? (seg.topicId ? [seg.topicId] : [])))];
      const newDpp: Dpp = { id: uid("dpp"), title: dppTitle, type: "mixed", chapterIds, topicIds,
        questionIds: approved.map((q) => q.id), scheduledFor: new Date().toISOString().slice(0, 10),
        published: false, createdAt: new Date().toISOString(),
        config: { ...effConfig,
          // Is paper ke marks isi ke record me (Batch C, point 24) —
          // dusra Test Paper iske marks nahi badlega.
          questionMarks: paperType === "test"
            ? questionMarksOf(approved) : undefined } };
      update((st) => {
        const haveIds = new Set(st.bank.map((q) => q.id));
        st.bank.push(...approved.filter((q) => !haveIds.has(q.id)));
        st.dpps.push(newDpp);
        // Bank sawal par is paper ke marks MAT chipkao (Batch C,
        // point 24): wahi sawal pehle wale Test Paper me ho to uske
        // marks badal jate the. Marks ab paper ke apne record
        // (config.questionMarks) me pakke hain.
        st.bank = st.bank.map((q) => approved.some((a) => a.id === q.id)
          ? { ...q, status: "used" as QuestionStatus, usedInDppIds: [...q.usedInDppIds, newDpp.id] } : q);
        return st;
      });
      const hisaabWord = lang === "en" ? "questions" : "sawal";
      const hisaab = segments.map((seg) => seg.subs?.length
        ? `${seg.chapterName}: ${seg.count} ${hisaabWord} [` + seg.subs.map((sub) =>
            `${sub.subName} ${sub.count}`).join("; ") + "]"
        : `${seg.chapterName}: ${seg.count} ${hisaabWord}`).join(" · ");
      setMsg(L(`${numberLabelOf(effConfig)} — ${total} questions ready (MCQ ${mcq} + Subjective ${subjective})${paperType === "test" && testPlan ? ` · Total marks ${testPlan.totalMarks} · Time ${testPlan.minutes} minutes` : ""} — ${hisaab}. No question repeated.`,
               `${numberLabelOf(effConfig)} — ${total} sawal taiyaar (MCQ ${mcq} + Subjective ${subjective})${paperType === "test" && testPlan ? ` · Kul marks ${testPlan.totalMarks} · Time ${testPlan.minutes} minute` : ""} — ${hisaab}. Koi sawal repeat nahi hua.`));
      setPrintDppId(newDpp.id); setJustGeneratedId(newDpp.id);
      setLastMade({ dpp: newDpp, questions: approved, chapterId: chapterIds[0], level: "Teacher % plan" });
      setTab("download"); window.scrollTo({ top: 0 });
      // Hybrid refill peeche: is class ke photo-record me sawal kam hon
      // to AI bank bhare — DPP ban chuka hai, user ko intezaar nahi.
      const rec = loadPhotoRecords().find((r) => r.classNo === builderClass
        && segments.some((seg) => normName(seg.chapterName) === normName(r.chapterName)));
      if (rec) void maybeRefill(rec, [], new Set(approved.map((q) => q.id)));
    } catch (e) {
      setMsg(friendlyError(e)); window.scrollTo({ top: 0 });
    }
    setBusy(false); setGenBusy(false); setGenProgress("");
  }

  // PDF banao + download trigger karo. Overlay har step dikhata hai;
  // fail ho to saaf message + "Dobara try karo" (sirf PDF dobara,
  // naya DPP nahi banta). Auto-download na chale to fallback link
  // overlay me bada dikhta hai — user wahi dabakar PDF le le.
  // Get me teacher ne page ginti badli ho to wahi taaza command lagega —
  // purane DPP record me chipki ginti (jaise 2) dobara nahi atkayegi
  // (Manish 20 Dec raat: 3 set kiya phir bhi 2 wala error aaya).
  const latestGetPages = (): number | undefined => {
    // Batch B point 10: page ginti sirf isi baithak (session) ki —
    // purani saved ginti agli baithak me wapas nahi aayegi.
    try {
      const raw = sessionStorage.getItem("dpp-session-paper-v1");
      const n = raw ? Number(JSON.parse(raw)?.paperPages) : NaN;
      return Number.isInteger(n) && n >= 1 && n <= 20 ? n : undefined;
    } catch { return undefined; }
  };
  const pageFitOf = (e: unknown): number | undefined => {
    const n = (e as { pageFitPages?: number })?.pageFitPages;
    return Number.isInteger(n) && (n as number) >= 1 ? n : undefined;
  };

  // English paper pakka English (Manish photo 22 Dec, MJ 07 sawal 6):
  // History ke purane DPP me optionsEn khaali ho sakta hai aur lambe
  // Hindi options ka shabd-anuvaad nahi banta tha, isliye preview/PDF
  // Hindi options par gir jata tha. Ab khulte/download hote samay pehle
  // local anuvaad, na bane to AI anuvaad, aur English roop record me
  // save — agli baar wahi English milega. Hindi fallback band hai.
  const englishFixRef = useRef("");
  async function ensureEnglishQuestions(qs: Question[]): Promise<Question[]> {
    const jobs: { qi: number; field: "textEn" | "optionsEn" | "answerEn"; texts: string[] }[] = [];
    const out = qs.map((q, qi) => {
      const next = { ...q };
      if (!hasUsableEnglishText(next.textEn))
        jobs.push({ qi, field: "textEn", texts: [next.textHi] });
      if (next.type === "mcq") {
        const en = englishOptions(next);
        if (en) next.optionsEn = en;
        else if (next.options?.length === 4)
          jobs.push({ qi, field: "optionsEn", texts: next.options });
      }
      // MCQ samet har jawab ka English roop pakka — Answer Key
      // me Hindi jawab kabhi nahi (Batch A, point 4).
      if (hasDevanagari(next.answer)
        && !(next.answerEn && !hasDevanagari(next.answerEn))) {
        const local = englishOptionText(next.answer);
        if (local) next.answerEn = local;
        else jobs.push({ qi, field: "answerEn", texts: [next.answer] });
      }
      return next;
    });
    const clearTranslationMsg = () => setMsg((cur) =>
      /English translation is being made|English anuvaad ban raha hai/.test(cur) ? "" : cur);
    if (jobs.length) {
      // Anuvaad tukdo me, tez aur surakshit (Batch C, point 20):
      // tukde saath-saath chalein (3 ek saath), jo tukda ho gaya
      // woh turant bank record me save — aakhiri tukda fail ho to
      // poora anuvaad dobara nahi, dobara try par sirf bacha hissa
      // banega kyunki ho gaya hissa pehle se save hai.
      type Job = typeof jobs[number];
      const chunks: Job[][] = [];
      let cur: Job[] = []; let curTexts = 0; let curChars = 0;
      for (const j of jobs) {
        const chars = j.texts.reduce((a, t) => a + t.length, 0);
        if (cur.length && (curTexts + j.texts.length > 12
            || curChars + chars > 3000)) {
          chunks.push(cur); cur = []; curTexts = 0; curChars = 0;
        }
        cur.push(j); curTexts += j.texts.length; curChars += chars;
      }
      if (cur.length) chunks.push(cur);
      const saveEnglishNow = (qsDone: Question[]) => {
        if (!qsDone.length) return;
        const byId = new Map(qsDone.map((q) => [q.id, q]));
        update((st) => {
          st.bank = st.bank.map((q) => {
            const n = byId.get(q.id);
            return n ? { ...q, textEn: n.textEn, optionsEn: n.optionsEn,
              answerEn: n.answerEn } : q;
          });
          return st;
        });
      };
      let reason = "";
      const run = await runChunks(chunks.length, async (ci) => {
        const textsIn = chunks[ci].flatMap((j) => j.texts);
        for (let attempt = 0; attempt < 2; attempt++) {
          const data = await callHybrid(
            { mode: "translate", texts: textsIn }).catch(() => null);
          const texts = Array.isArray(data?.texts) ? data.texts.map(String) : [];
          if (data?.ok && texts.length === textsIn.length
              && texts.every((t: string) => t.trim() && !hasDevanagari(t)))
            return texts;
          reason = aiReasonLine(data);
        }
        return null;
      }, {
        concurrency: 3,
        onProgress: (done, total) => setMsg(L(
          `English translation is being made… part ${Math.min(done + 1, total)} of ${total}. Please wait.`,
          `English anuvaad ban raha hai… hissa ${Math.min(done + 1, total)}/${total}. Thoda intezaar karo.`)),
        onChunkDone: (ci, texts) => {
          let at = 0;
          const touched: Question[] = [];
          for (const j of chunks[ci]) {
            const vals = texts.slice(at, at + j.texts.length);
            at += j.texts.length;
            if (j.field === "optionsEn") out[j.qi].optionsEn = vals;
            else out[j.qi][j.field] = vals[0];
            touched.push(out[j.qi]);
          }
          // Ho gaya hissa usi pal save — baad wala tukda fail ho
          // to ye kaam dobara nahi hoga.
          saveEnglishNow(touched);
        },
      });
      if (run.failedIndexes.length) {
        clearTranslationMsg();
        throw new Error(L(
          `English translation of ${run.doneCount} of ${chunks.length} parts is done and saved, but the rest could not be made right now because ${reason || "AI did not reply"}, so the PDF was not made with Hindi options. Try once more in a little while — only the remaining part will be made, the done part will not repeat.`,
          `English anuvaad ke ${chunks.length} hisso me se ${run.doneCount} ho gaye aur save ho gaye, par baaki abhi nahi ban paya kyunki ${reason || "AI ka jawab nahi aaya"}, isliye Hindi options wala PDF nahi banaya gaya. Thodi der me ek baar phir try karo — sirf bacha hissa banega, ho gaya hissa dobara nahi hoga.`));
      }
    }
    if (out.some((q) => !questionEnglishReady(q))) {
      clearTranslationMsg();
      throw new Error(L(
        "English version of some questions is not ready, so the PDF was not made with Hindi options. Please try once more in a little while.",
        "Kuch sawalo ka English roop taiyaar nahi hai, isliye Hindi options wala PDF nahi banaya gaya. Thodi der me ek baar phir try karo."));
    }
    // Anuvaad taiyaar — "ban raha hai" wala banner band.
    clearTranslationMsg();
    // English roop bank record me save — History dobara khule to wahi mile.
    const byId = new Map(out.map((q) => [q.id, q]));
    update((st) => {
      st.bank = st.bank.map((q) => {
        const n = byId.get(q.id);
        return n ? { ...q, textEn: n.textEn, optionsEn: n.optionsEn,
          answerEn: n.answerEn } : q;
      });
      return st;
    });
    return out;
  }

  // History/preview khulte hi English roop taiyaar karo (purana MJ 07
  // DPP bhi) — preview me Hindi option ek pal bhi na dikhe.
  useEffect(() => {
    const dpp = tab === "print" ? printDpp : tab === "download" ? lastMade?.dpp : null;
    const qs = tab === "print" ? printQuestions : tab === "download" ? (lastMade?.questions ?? []) : [];
    if (!dpp || (dpp.config.language ?? qLang) !== "en" || !qs.length) return;
    if (qs.every((q) => questionEnglishReady(q)
      && (!hasDevanagari(q.answer)
        || (q.answerEn && !hasDevanagari(q.answerEn))))) return;
    const key = `${dpp.id}|${qs.map((q) => q.id).join(",")}`;
    if (englishFixRef.current === key) return;
    englishFixRef.current = key;
    void ensureEnglishQuestions(qs).then((ready) => {
      if (lastMade?.dpp.id === dpp.id)
        setLastMade((prev) => prev && prev.dpp.id === dpp.id
          ? { ...prev, questions: ready, fallbackUrl: undefined,
              fallbackName: undefined, pdfInfo: undefined } : prev);
    }).catch((e) => setMsg(friendlyError(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, printDpp?.id, printQuestions, lastMade?.dpp.id, lastMade?.questions]);
  async function buildPdfFor(title: string, qs: Question[], answerKey: boolean, meta: { classNo?: number; chapterLabel?: string } = {}, dpp?: Dpp, pagesOverride?: number) {
    const pdf = await import("@/lib/pdf");
    // Paper ka prakar/marks/time usi paper ke record se — purana Test
    // Paper dobara download ho to bhi wahi kul marks/time chhape.
    const opts = dpp ? { ...paperOptions, uiLang: lang, language: dpp.config.language ?? qLang,
      paperType: dpp.config.paperType ?? "dpp" as const,
      testMarks: dpp.config.testMarks, testMinutes: dpp.config.testMinutes,
      paperDate: dpp.config.paperDate,
      // Page ginti sirf paper ki hai, Answer Key ke page alag hain.
      targetPages: answerKey ? undefined : (pagesOverride ?? dpp.config.targetPages),
      paperNumber: dpp.config.paperNumber,
      sessionName: dpp.config.sessionName,
      chapterName: dpp.config.chapterName,
      chapterNumber: dpp.config.chapterNumber } : paperOptions;
    // History download par Test marks sahi chhapein (Batch 2,
    // Problem 15): bank record me marks kho gaye hon to paper ke
    // plan se wapas lagao, kul marks sawalo ke marks ka yog ho.
    const markedQs = dpp ? restoreTestMarks(qs, dpp.config) : qs;
    if (dpp?.config.paperType === "test")
      opts.testMarks = totalMarksOf(markedQs) || opts.testMarks;
    const readyQs = opts.language === "en"
      ? await ensureEnglishQuestions(markedQs) : markedQs;
    const result = await pdf.buildDppPdf({
      title, questions: readyQs, answerKey, ...opts, ...meta,
      filename: pdf.dppPdfFilename(title, answerKey, opts.paperType),
    });
    return { pdf, result };
  }
  async function makeAndDownloadPdf(title: string, qs: Question[], answerKey: boolean, meta: { classNo?: number; chapterLabel?: string } = {}, dpp?: Dpp, pagesOverride?: number) {
    setFlow({ stage: "pdf", title, dppId: dpp?.id, answerKey,
      paperType: dpp?.config.paperType ?? "dpp" });
    const { pdf, result } = await buildPdfFor(title, qs, answerKey, meta, dpp, pagesOverride);
    const url = pdf.triggerPdfDownload(result);
    flowUrlRef.current = url;
    setLiveUrl("flow", url);
    setFlow({ stage: "done", title, dppId: dpp?.id, answerKey,
      paperType: dpp?.config.paperType ?? "dpp",
      detail: `${result.pages} page · ${(result.size / 1024 / 1024).toFixed(1)} MB`,
      fallbackUrl: url, fallbackName: result.filename });
    return { ...result, url };
  }

  // Preview se sawal badlo: wahi number par dusra sawal — pehle bank ka
  // unused sawal (wahi chapter/type), na mile to naya banakar. Purana
  // sawal reject, taaki dobara kabhi na aaye. Number/paper wahi rahega.
  async function replaceQuestionInDpp(dpp: Dpp, questions: Question[], idx: number) {
    const old = questions[idx];
    if (!old || replaceBusy !== null) return;
    setReplaceBusy(idx); setGaltiMsg("");
    try {
      const inDpp = new Set(questions.map((q) => q.id));
      const pool = state.bank.filter((q) => q.status === "approved"
        && questionOptionsOk(q) && q.type === old.type && !inDpp.has(q.id)
        && ((dpp.config.language ?? qLang) !== "en" || questionEnglishReady(q))
        // Badla sawal wahi sub-topic aur wahi level ka ho — warna
        // teacher ke percentage/level hisaab chup-chaap badal jayega.
        && (!old.hybridLevel || q.hybridLevel === old.hybridLevel)
        && (!old.topicId || old.topicId.startsWith("chapter-fallback:")
          || q.topicId === old.topicId
          || (old.hybridSubTopicName && q.hybridSubTopicName === old.hybridSubTopicName))
        && (q.chapterId === old.chapterId
          || (old.hybridChapterName && q.hybridChapterName === old.hybridChapterName))
        // Badla sawal DPP ke baaki sawalo ka copy-paste na ho.
        && !hasNearDuplicate(q.textHi, questions.filter((_, i) => i !== idx)))
        .sort((a, b) => Math.abs(a.difficulty - old.difficulty)
          - Math.abs(b.difficulty - old.difficulty));
      let fresh: Question | undefined = pool[0];
      if (!fresh && !old.chapterId.startsWith("photo-")) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 30000);
        const res = await fetch("/api/generate", { method: "POST",
          signal: ctrl.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chapterIds: [old.chapterId],
            topicIds: old.topicId && !old.topicId.startsWith("photo-")
              && !old.topicId.startsWith("chapter-fallback:") ? [old.topicId] : undefined,
            config: { ...dpp.config, count: 1, mcqCount: old.type === "mcq" ? 1 : 0,
              ...(old.hybridLevel
                ? { distribution: DIFFICULTY_PRESETS[LEVEL_PRESET[old.hybridLevel]] } : {}) },
            bank: [...sessionBank(), ...questions].map((q) => ({ id: q.id,
              textHi: q.textHi, topicId: q.topicId, fingerprint: q.fingerprint,
              structuralKey: q.structuralKey })),
            sameDppQuestions: questions.filter((_, i) => i !== idx)
              .map((q) => ({ textHi: q.textHi, figure: q.figure })) }) });
        clearTimeout(timer);
        const data = res.ok ? await res.json() : null;
        fresh = (data?.questions ?? []).find((q: Question) =>
          q.status === "approved" && q.type === old.type && !inDpp.has(q.id));
      }
      if (!fresh) {
        setGaltiMsg(L("No other question is ready in the bank for this place right now. Write the mistake below and send it — the team will fix it. Or make a NEW DPP.",
          "Is jagah ke liye bank me dusra sawal abhi taiyaar nahi hai. Neeche galti likh kar bhej do — team sudhar degi. Ya NAYA DPP banao."));
        return;
      }
      const swapped: Question = { ...fresh, marks: old.marks };
      const nextQuestions = questions.map((q, i) => i === idx ? swapped : q);
      const nextMarks = { ...(dpp.config.questionMarks ?? {}) };
      if (dpp.config.paperType === "test") {
        delete nextMarks[old.id];
        nextMarks[swapped.id] = swapped.type === "mcq" ? 1 : (old.marks ?? 2);
      }
      const nextDpp: Dpp = { ...dpp,
        questionIds: dpp.questionIds.map((id, i) => i === idx ? swapped.id : id),
        config: { ...dpp.config,
          questionMarks: dpp.config.paperType === "test" ? nextMarks : dpp.config.questionMarks } };
      update((st) => {
        if (!st.bank.some((q) => q.id === swapped.id)) st.bank.push(swapped);
        st.bank = st.bank.map((q) => q.id === old.id
          ? { ...q, status: "rejected" as QuestionStatus }
          : q.id === swapped.id
            ? { ...q, status: "used" as QuestionStatus,
                usedInDppIds: [...new Set([...q.usedInDppIds, dpp.id])] } : q);
        st.dpps = st.dpps.map((d) => d.id === dpp.id ? nextDpp : d);
        return st;
      });
      if (lastMade?.dpp.id === dpp.id)
        setLastMade({ ...lastMade, dpp: nextDpp, questions: nextQuestions,
          fallbackUrl: undefined, fallbackName: undefined, pdfInfo: undefined });
      setGaltiMsg(L(`Question ${idx + 1} changed. See the preview above — if it looks right, download.`,
        `Sawal ${idx + 1} badal gaya. Upar preview me dekh lo — theek lage tab download karo.`));
    } catch {
      setGaltiMsg(L("Question could not be changed right now. Write the mistake below and send it — the team will fix it.",
        "Sawal abhi nahi badla ja saka. Neeche galti likh kar bhej do — team sudhar degi."));
    } finally { setReplaceBusy(null); }
  }

  // Galti batao: khabar feedback se team tak (Talk Me watch wahi dekhta hai).
  async function sendGaltiReport(dpp: Dpp, questions: Question[]) {
    const text = galtiText.trim();
    if (!text) {
      setGaltiMsg(L("Write the mistake first — which question, what is wrong.",
        "Pehle galti likho — kaun sa sawal, kya galat hai."));
      return;
    }
    const qNo = Math.round(Number(galtiQNo)) || 0;
    if (galtiQNo.trim() && (qNo < 1 || qNo > questions.length)) {
      setGaltiMsg(L(`Question number must be between 1 and ${questions.length} — or leave it empty. Report was not sent.`,
        `Sawal number 1 se ${questions.length} ke beech rakho — ya khaali chhod do. Khabar nahi bheji gayi.`));
      return;
    }
    const q = qNo >= 1 && qNo <= questions.length ? questions[qNo - 1] : undefined;
    const input = { name: "Teacher (DPP galti)", type: "problem" as const,
      message: `DPP galti report | ${dpp.title}`
        + (q ? ` | Sawal ${qNo}: ${(q.textHi || q.textEn).slice(0, 300)}` : "")
        + ` | User ki baat: ${text.slice(0, 800)}`,
      page: "preview", chapter: dpp.title.slice(0, 200), level: "galti-report" };
    try {
      const fb = await import("@/lib/feedback");
      let sent = true;
      try { await fb.submitFeedback(input); }
      catch { sent = false; fb.queueFeedbackLocally(input); }
      if (!sent) {
        // Queue abhi apne aap dobara nahi bhejti — jhootha "bhej diya"
        // mat bolo, likha hua rakho taaki teacher dobara bhej sake.
        setGaltiMsg(L("Report could not reach the team right now (internet?). Your writing is kept here — tap Send again in a little while.",
          "Khabar abhi team tak nahi pahunchi (internet?). Tumhara likha yahi rakha hai — thodi der me dobara Bhej do dabao."));
        return;
      }
      setGaltiText(""); setGaltiQNo("");
      setGaltiMsg(L("Mistake report sent to the team. Thank you — it will be fixed. You can also change that question yourself with the button above.",
        "Galti ki khabar team tak bhej di gayi. Dhanyavaad — sudhar ho jayega. Upar wale button se woh sawal khud bhi badal sakte ho."));
    } catch {
      setGaltiMsg(L("Report could not be sent right now. Please try again in a little while.",
        "Khabar abhi nahi bheji ja saki. Thodi der me dobara try karo."));
    }
  }

  // Isi paper ka PDF ban chuka hai to uski asal jaankari (page/MB).
  // Preview par purani line na aaye (audit 22 Dec raat: PDF ban
  // chuka tha, phir bhi "PDF bante hi dikhega" likha aa raha tha).
  const pdfInfoOf = (d: Dpp) =>
    lastMade?.dpp.id === d.id && lastMade.fallbackUrl && !lastMade.pdfError
      ? lastMade.pdfInfo : undefined;

  // Preview + sawal-badlo + galti-batao hissa. Paper ka template locked
  // design hi dikhega (PrintPaper), uske neeche sudhar ke button/box.
  const previewBlock = (dpp: Dpp, questions: Question[], showPaper: boolean) => (
    <div className="space-y-3 text-left">
      {showPaper && (<>
        <h3 className="text-center text-2xl font-black text-brand">
          {dpp.config.paperType === "test"
            ? L("First see the Test Paper — download when it looks right",
                "Pehle Test Paper dekho — theek lage tab download karo")
            : L("First see the DPP — download when it looks right",
                "Pehle DPP dekho — theek lage tab download karo")}</h3>
        <p className="text-center font-semibold text-slate-600">
          {historyMetaOf(dpp)} · {pdfInfoOf(dpp)
            ? L(`PDF is ready — ${pdfInfoOf(dpp)}. Answer Key is a separate 1 page.`,
                `PDF taiyaar hai — ${pdfInfoOf(dpp)}. Answer Key alag 1 page ki hai.`)
            : dpp.config.targetPages
            ? L(`PDF will be ${dpp.config.targetPages} page(s) (your set count). Answer Key is a separate 1 page.`,
                `PDF ${dpp.config.targetPages} page ka banega (tumhari set ki hui ginti). Answer Key alag 1 page ki hai.`)
            : L("Exact PDF page count will show as soon as the PDF is made. Answer Key is a separate 1 page.",
                "PDF kitne page ka hoga, PDF bante hi saaf dikhega. Answer Key alag 1 page ki hai.")}
        </p>
        <PrintPaper title={dpp.title} questions={questions}
          options={{ ...paperOptions, uiLang: lang, language: dpp.config.language ?? qLang,
            paperType: dpp.config.paperType ?? "dpp",
            testMarks: dpp.config.testMarks, testMinutes: dpp.config.testMinutes,
            paperDate: dpp.config.paperDate, targetPages: dpp.config.targetPages,
            ...metaForDpp(dpp) }} />
      </>)}
      <div className="card space-y-2">
        <p className="text-lg font-black text-brand">
          {L("Any question wrong? Change it here",
             "Koi sawal galat lage? Yahi se badal do")}</p>
        <p className="text-sm text-slate-600">{L(
          "Tap the button in front of that question — another question will come at the same number. The paper number stays the same.",
          "Us sawal ke saamne wala button dabao — usi number par dusra sawal aa jayega. Paper ka number wahi rahega.")}</p>
        {/* Poora sawal dikhe (audit 22 Dec raat: list me sawal ek
            kata hua tukda dikhta tha — 90 akshar par kaat kar ek
            line me truncate tha, teacher pehchan hi nahi pata tha
            kaun sa sawal badalna hai). Ab sawal poori chaudaai me
            lapet kar, button uske neeche-dayein chhota chip. */}
        <div className="max-h-80 space-y-1.5 overflow-y-auto">
          {questions.map((q, i) => (
            <div key={q.id} className="flex flex-col gap-1.5 rounded-lg border px-2.5 py-2"
              style={{ borderColor: "#DCE6F5" }}>
              <span className="min-w-0 break-words text-sm leading-snug">
                <strong>{i + 1}.</strong> {mathPlain((dpp.config.language ?? qLang) === "en" && q.textEn ? q.textEn : q.textHi)}</span>
              <button type="button" className="btn-ghost chip self-end font-black"
                disabled={replaceBusy !== null}
                onClick={() => { void replaceQuestionInDpp(dpp, questions, i); }}>
                {replaceBusy === i ? L("Changing…", "Badal raha hai…")
                  : L("Change this question", "Ye sawal badlo")}</button>
            </div>
          ))}
        </div>
        <div className="border-t pt-3">
          <p className="font-black text-brand">
            {L("Tell the mistake — the team will fix it",
               "Galti batao — team sudhar degi")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <input type="number" onWheel={(e) => e.currentTarget.blur()} min={1} max={questions.length} value={galtiQNo}
              aria-label={L("Question number", "Sawal number")}
              placeholder={L("Question no.", "Sawal no.")}
              className="input w-32 text-lg font-black"
              onChange={(e) => setGaltiQNo(e.target.value)} />
            <input type="text" value={galtiText}
              aria-label={L("What is the mistake", "Galti kya hai")}
              placeholder={L("Write what is wrong…", "Likho kya galat hai…")}
              className="input min-w-[200px] flex-1 text-lg"
              onChange={(e) => setGaltiText(e.target.value)} />
            <button type="button" className="btn-primary px-5 py-3 font-black"
              onClick={() => { void sendGaltiReport(dpp, questions); }}>
              {L("Send", "Bhej do")}</button>
          </div>
          {galtiMsg && <p role="status" className="mt-2 rounded-lg bg-brand-light px-3 py-2 font-semibold">{galtiMsg}</p>}
        </div>
      </div>
    </div>
  );

  async function downloadPdf(answerKey: boolean, dpp = printDpp, pagesOverride?: number) {
    if (!isTeacher) { requireLogin(); return; }
    const qs = dpp ? dpp.questionIds.map((id) => state.bank.find((q) => q.id === id)).filter(Boolean) as Question[] : [];
    if (!dpp || !qs.length) {
      setFlow({ stage: "error", title: dpp?.title ?? "DPP",
        detail: L(`This ${paperNameOf(dpp?.config.paperType)} has no questions — make a new ${paperNameOf(dpp?.config.paperType)} from Home.`,`Is ${paperNameOf(dpp?.config.paperType)} me sawal nahi hain — Home se naya ${paperNameOf(dpp?.config.paperType)} banao.`) });
      flowRetryRef.current = () => { setFlow(null); setTab("home"); };
      return;
    }
    if (qs.length !== dpp.questionIds.length) {
      setFlow({ stage: "error", title: dpp.title,
        detail: L(`This ${paperNameOf(dpp.config.paperType)}'s record is incomplete (${qs.length}/${dpp.questionIds.length} questions) — PDF was not made, so a partial paper never goes to students. Make a new ${paperNameOf(dpp.config.paperType)} from Home.`,
          `Is ${paperNameOf(dpp.config.paperType)} ka record adhoora hai (${qs.length}/${dpp.questionIds.length} sawal) — PDF nahi bana, taaki aadha paper students tak na jaye. Home se naya ${paperNameOf(dpp.config.paperType)} banao.`) });
      flowRetryRef.current = () => { setFlow(null); setTab("home"); };
      return;
    }
    // Yahi DPP ab "chuna hua DPP" bhi hai — iske baad Answer Key
    // button dabey to key isi DPP ki aaye, kisi aur ki nahi.
    setPrintDppId(dpp.id);
    setPdfBusy(answerKey ? "key" : "dpp"); setMsg("");
    try {
      await makeAndDownloadPdf(dpp.title, qs, answerKey, metaForDpp(dpp), dpp, pagesOverride);
      if (!answerKey && pagesOverride) update((st) => {
        st.dpps = st.dpps.map((d) => d.id === dpp.id
          ? { ...d, config: { ...d.config, targetPages: pagesOverride } } : d);
        return st;
      });
      setMsg(answerKey
        ? L("Answer Key PDF downloaded — keep it with the teacher, do not give it to students.","Answer Key PDF download ho gaya — ye teacher ke paas rakho, students ko mat do.")
        : L(`${paperNameOf(dpp?.config.paperType)} PDF downloaded. Send it to students or print it.`,`${paperNameOf(dpp?.config.paperType)} PDF download ho gaya. Students ko bhej do ya print kar lo.`));
    } catch (e) {
      const fitPages = pageFitOf(e);
      setFlow({ stage: "error", title: dpp.title,
        detail: friendlyError(e), pageFitPages: fitPages });
      // Page-fit par Try again wahi purani ginti nahi dohrayega —
      // sahi ginti par yahi DPP banega, naya DPP nahi.
      flowRetryRef.current = () => { void downloadPdf(answerKey, dpp, fitPages); };
    }
    setPdfBusy("");
  }

  // ONE-TAP: Home par chapter ke saamne level dabao — DPP bane aur PDF
  // apne aap download ho. Beech me builder/Generate/Download ke step nahi.
  async function oneTapDpp(chapterId: string, level: string) {
    if (busy || pdfBusy) return;
    const chName = chapterById(chapterId)?.nameEn ?? chapterId;
    const title = chName; // level title me nahi dikhega (23 Dec)
    if (!isTeacher) { requireLogin(); return; }
    setSelChapter(chapterId); setSelChapters([chapterId]); setTeacherClass(chapterById(chapterId)?.classNo ?? 10);
    setSelTopic("all"); setDifficultyPreset(level);
    setConfig({ ...config, distribution: DIFFICULTY_PRESETS[level] });
    setFlow({ stage: "generating", title, paperType: "dpp" });
    flowRetryRef.current = () => { void oneTapDpp(chapterId, level); };
    try {
      const made = await generate(false, { chapterId, level });
      if (!made) {
        setFlow({ stage: "error", title,
          detail: L("New questions could not be made — old questions were not repeated. Try another button.",
                    "Naye sawal nahi ban paye — purana sawal repeat nahi kiya gaya. Dusra button try karo.") });
        return;
      }
      setPdfBusy("dpp");
      try {
        const res = await makeAndDownloadPdf(made.dpp.title, made.questions, false, metaForDpp(made.dpp), made.dpp);
        setLastMade({ dpp: made.dpp, questions: made.questions, chapterId, level, recordNote: made.recordNote,
          fallbackUrl: res.url, fallbackName: res.filename,
          pdfInfo: `${res.pages} page · ${(res.size / 1024 / 1024).toFixed(1)} MB` });
        setFlow(null); setTab("download"); window.scrollTo({ top: 0 });
      } catch (e) {
        setLastMade({ dpp: made.dpp, questions: made.questions, chapterId, level, recordNote: made.recordNote,
          pdfError: friendlyError(e), pageFitPages: pageFitOf(e) });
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
  async function downloadLastMade(answerKey: boolean, pagesOverride?: number) {
    if (!isTeacher) { requireLogin(); return; }
    if (!lastMade || pdfBusy) return;
    // Answer Key-DPP jod pakka (Batch 1, Problem 16): key sirf isi DPP
    // ke poore sawalo se banegi. Record adhoora ho to galat/aadhi key
    // download nahi hogi, saaf galti dikhegi.
    if (lastMade.questions.length !== lastMade.dpp.questionIds.length
      || lastMade.questions.some((q, i) => q.id !== lastMade.dpp.questionIds[i])) {
      setLastMade({ ...lastMade, pdfError: L(
        `This ${paperNameOf(lastMade.dpp.config.paperType)}'s record is incomplete, so the PDF/Answer Key was not made — a wrong key must never download. Make a new ${paperNameOf(lastMade.dpp.config.paperType)}.`,
        `Is ${paperNameOf(lastMade.dpp.config.paperType)} ka record adhoora hai, isliye PDF/Answer Key nahi bana — galat key kabhi download nahi honi chahiye. Naya ${paperNameOf(lastMade.dpp.config.paperType)} banao.`) });
      return;
    }
    setPdfBusy(answerKey ? "key" : "dpp");
    // Taaza Get command pehle: teacher ne page 3 set kiya hai to
    // yahi DPP 3 page par banega, record wali purani 2 nahi chalegi.
    // Get wala taaza page command sirf Get se bane paper par lagega —
    // Home ke one-tap DPP par purana Get page count chipakna nahi chahiye.
    const usePages = answerKey ? undefined
      : (pagesOverride
        ?? (lastMade.level === "Teacher % plan" ? latestGetPages() : undefined)
        ?? lastMade.dpp.config.targetPages);
    try {
      const res = await makeAndDownloadPdf(lastMade.dpp.title, lastMade.questions, answerKey, metaForDpp(lastMade.dpp), lastMade.dpp, usePages);
      if (!answerKey) {
        // Naya DPP link taiyaar-button ka link bhi hai — uski
        // malkiyat darj karo taaki baad me key download use na mare.
        setLiveUrl("prepared-dpp", res.url);
        if (usePages) update((st) => {
          st.dpps = st.dpps.map((d) => d.id === lastMade.dpp.id
            ? { ...d, config: { ...d.config, targetPages: usePages } } : d);
          return st;
        });
        setLastMade({ ...lastMade,
          dpp: usePages ? { ...lastMade.dpp, config: { ...lastMade.dpp.config, targetPages: usePages } } : lastMade.dpp,
          fallbackUrl: res.url, fallbackName: res.filename,
          pdfInfo: `${res.pages} page · ${(res.size / 1024 / 1024).toFixed(1)} MB`,
          pdfError: undefined, pageFitPages: undefined });
      }
      setFlow(null); setTab("download");
    } catch (e) {
      setFlow(null);
      setLastMade({ ...lastMade, pdfError: friendlyError(e), pageFitPages: pageFitOf(e) });
    } finally {
      // Key download ke baad bhi DPP button zinda rahe (Problem 38):
      // busy haalat har haal me saaf hogi.
      setPdfBusy("");
    }
  }

  // Preview/download page khulte hi DPP PDF peeche taiyaar karo, taaki
  // bada button seedha download link bane — click par turant download,
  // lamba intezaar aur phone ki auto-download rok dono khatm.
  // Sawal badle to purana taiyaar PDF hata kar naya taiyaar hoga.
  useEffect(() => {
    if (tab !== "download" || !lastMade || lastMade.fallbackUrl
      || lastMade.pdfError || pdfBusy) return;
    const pages = (lastMade.level === "Teacher % plan" ? latestGetPages() : undefined)
      ?? lastMade.dpp.config.targetPages;
    const key = `${lastMade.dpp.id}|${lastMade.questions.map((q) => q.id).join(",")}|${pages ?? ""}`;
    if (pdfPrepareKeyRef.current === key) return;
    pdfPrepareKeyRef.current = key;
    const dpp = lastMade.dpp, qs = lastMade.questions;
    setPdfPreparing(true);
    void (async () => {
      try {
        const { result } = await buildPdfFor(dpp.title, qs, false, metaForDpp(dpp), dpp, pages);
        const url = URL.createObjectURL(result.blob);
        // Ye link sirf taiyaar-DPP button ka hai; Answer Key download
        // ise band nahi karega (Batch 1, Problem 38).
        setLiveUrl("prepared-dpp", url);
        setLastMade((prev) => prev && prev.dpp.id === dpp.id
          && prev.questions.map((q) => q.id).join(",") === qs.map((q) => q.id).join(",")
          ? { ...prev, fallbackUrl: url, fallbackName: result.filename,
              pdfInfo: `${result.pages} page · ${(result.size / 1024 / 1024).toFixed(1)} MB`,
              pdfError: undefined, pageFitPages: undefined }
          : prev);
      } catch (e) {
        setLastMade((prev) => prev && prev.dpp.id === dpp.id
          ? { ...prev, pdfError: friendlyError(e), pageFitPages: pageFitOf(e) } : prev);
      } finally { setPdfPreparing(false); }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, lastMade?.dpp.id, lastMade?.questions, lastMade?.fallbackUrl, lastMade?.pdfError, pdfBusy]);

  // Every chapter has DPP at 3 levels + Mixed (all levels together).
  const DIFFICULTY_PRESETS: Record<string, Record<Difficulty, number>> = {
    // Institute level mix: Basic 70/30, Medium 30/50/20, Advance 20/80,
    // Mixed = equal thirds (10+10+10 of 30), shuffled.
    basic: { 1: 70, 2: 30, 3: 0, 4: 0, 5: 0 },
    medium: { 1: 30, 2: 0, 3: 50, 4: 20, 5: 0 },
    // Level farak asal (Batch A, point 7): Olympiad Advance se
    // halka/barabar kabhi nahi — Olympiad sabse bhaari hisse se,
    // Advance usse neeche. Pehle dono lagbhag ek jaise the.
    advance: { 1: 0, 2: 0, 3: 35, 4: 45, 5: 20 },
    mixed: { 1: 17, 2: 16, 3: 34, 4: 17, 5: 16 },
    olympiad: { 1: 0, 2: 0, 3: 0, 4: 25, 5: 75 },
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
    { id: "results", label: tr(lang, "results"), icon: "◔", who: ["student", "teacher"] },
    { id: "print", label: L("Preview / DPP PDF", "Preview / DPP PDF"), icon: "👁", who: ["teacher"] },
  ];
  const visibleTabs = tabs.filter((t) => t.who.includes(access));
  useEffect(() => {
    if (tab !== "download" && !visibleTabs.some((t) => t.id === tab)) setTab("home");
    if (tab === "download" && !isTeacher) setTab("home");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [access, tab]);

  // Back/refresh par aadha kaam na khoye (Batch 4, Problem 23):
  // kaun sa page (tab) aur kaun si class khuli thi, ye address ke
  // hash me rahega. Refresh par wahi page/class khulega, phone ka
  // Back button pichle page par le jayega, website se bahar nahi.
  // Bhara hua Get/Teaching kaam pehle se device me save hota hai.
  const hashReadyRef = useRef(false);
  const fromPopRef = useRef(false);
  const initialHashTabRef = useRef<string | null>(null);
  useEffect(() => {
    const parseHash = () => {
      const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const t = params.get("tab") as Tab | null;
      const cls = Number(params.get("class"));
      if (cls >= 3 && cls <= 10) setTeacherClass(cls);
      else if (cls >= 101) {
        const known = loadCustomClasses().some((c) => c.id === cls);
        if (known) setTeacherClass(cls);
      }
      if (t && ["home", "progress", "builder", "bank", "schedule",
          "results", "print"].includes(t)) {
        if (!hashReadyRef.current) initialHashTabRef.current = t;
        setTab(t);
      }
      // download page ka DPP refresh ke baad nahi bachta — wahan
      // khaali page ki jagah Home khule, History se DPP mil jayega.
      else if (t === "download") setTab("home");
    };
    parseHash();
    hashReadyRef.current = true;
    const onPop = () => { fromPopRef.current = true; parseHash(); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!hashReadyRef.current) return;
    if (fromPopRef.current) { fromPopRef.current = false; return; }
    // Refresh par hash wala page abhi khul hi raha hai — purani
    // haalat se hash ulta mat likho.
    if (initialHashTabRef.current && tab !== initialHashTabRef.current) return;
    initialHashTabRef.current = null;
    // Password-reset link ke token address me hon to use kabhi mat
    // mitao — naya password bante hi woh saaf ho jayega (Problem 37).
    if (/access_token|type=recovery/.test(window.location.hash)) return;
    const cls = selClass ?? builderClass;
    const hash = `#tab=${tab}&class=${cls}`;
    if (window.location.hash !== hash)
      window.history.pushState(null, "", hash);
  }, [tab, selClass, builderClass]);

  // DPP/PDF ban raha ho ya galti likhi ho — page band/refresh par
  // browser poochhe, kaam chup-chaap na ude (Problem 23).
  const workInProgress = busy || genBusy || Boolean(pdfBusy)
    || flow?.stage === "generating" || flow?.stage === "pdf"
    || Boolean(galtiText.trim());
  useEffect(() => {
    if (!workInProgress) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [workInProgress]);

  const countSelector = (
    <div className="mt-3 rounded-2xl border-2 p-3" style={{ borderColor: "#FFD93D", background: "#FFFBEA" }}>
      <p className="text-lg font-black text-brand">{L("How many questions?","Kitne sawal?")} <span className="text-2xl">{homeCount || "—"}</span></p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {[5,10,15,20,25,30,32,40,50].map((n) => (
          <button key={n} onClick={() => setTeacherCount(n)} aria-pressed={homeCount===n}
            className={homeCount===n ? "btn-primary min-h-[48px] px-4 text-lg font-black" : "btn-ghost min-h-[48px] px-4 text-lg font-black"}>{n}</button>
        ))}
        <label className="flex items-center gap-2 font-bold">{L("Own number:","Apna number:")}
          <input type="number" onWheel={(e) => e.currentTarget.blur()} min={5} max={50} value={homeCount || ""} aria-label={L("Own question count","Apna sawal number")}
            className="input w-24 text-lg font-black"
            onChange={(e)=>setTeacherCount(Math.min(50,Math.max(0,Number(e.target.value)||0)))}
            onBlur={(e)=>{ const v=Math.round(Number(e.target.value));
              setTeacherCount(v>0 ? Math.min(50,Math.max(5,v)) : 0); }} />
        </label>
      </div>
      <p className="mt-1 text-sm font-semibold text-slate-600">{L("DPP is up to 50 questions. Then tap a level in front of any chapter — that many questions will be made. For 100 questions, make a Test Paper from Get.","DPP 50 sawal tak hota hai. Phir kisi chapter ke saamne level dabao — utne hi sawal banenge. 100 sawal chahiye to Get se Test Paper banao.")}</p>
    </div>
  );

  return (
    <div className="mx-auto flex max-w-[1440px] gap-5 px-3 py-4 sm:px-6"><main className="min-w-0 flex-1 pb-44 lg:pb-10">
      <header className="hero mb-4 overflow-hidden rounded-3xl shadow-card">
        <div className="flex flex-col items-start gap-4 px-5 py-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-8">
          <div>
            <div className="logo-main text-3xl sm:text-4xl">STUDY POINT</div>
            <div className="logo-sub mt-1 text-sm sm:text-base">AKBARNAGAR</div>
            <div className="gold-rule mt-3 w-40" />
            {/* Upar ka naam chuni hui class ke saath badle (Batch 1,
                Problem 43): Class 9 chuno to upar Class 10 na dikhe. */}
            <h1 className="mt-3 text-lg font-bold text-white sm:text-xl">
              {L(`DPP Generator — ${classNameOf(selClass ?? builderClass)} Maths`,
                 `DPP Generator — ${classNameOf(selClass ?? builderClass)} Maths`)}</h1>
            <p className="text-sm text-blue-100">{tr(lang, "subtitle")}</p>
          </div>
          <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto">
            <span className="badge bg-white/20 text-white">{`${tr(lang, "teacher")} · Aniket Sir`}</span>
            {/* Interface bhasha: ek saaf chunav (Batch 4). Ye screen
                ki bhasha hai; sawal ki bhasha Get me alag hai. */}
            <span className="flex items-center gap-1" role="group"
              aria-label={L("Screen language", "Screen ki bhasha")}>
              <span className="text-sm font-bold text-blue-100">
                {L("Screen:", "Screen:")}</span>
              <button className="btn-ghost" aria-pressed={lang === "en"}
                style={lang === "en" ? { background: "#FFD93D", color: "#0A2E6E", fontWeight: 900 } : undefined}
                onClick={() => setLang("en")}>English</button>
              <button className="btn-ghost" aria-pressed={lang === "wa"}
                style={lang === "wa" ? { background: "#FFD93D", color: "#0A2E6E", fontWeight: 900 } : undefined}
                onClick={() => setLang("wa")}>WhatsApp Hindi</button>
            </span>
            {teacherSession?.email && (
              <span className="badge max-w-full break-all bg-white/20 text-white" title={L("Logged-in teacher email", "Login wala teacher email")}>
                ✉ {teacherSession.email}</span>
            )}
            {teacherSession ? (
              <>
                <button className="btn-ghost" disabled={syncBusy || authBusy}
                  onClick={() => { void syncNow(); }}>
                  {syncBusy ? L("☁ Syncing…", "☁ Sync ho raha hai…") : L("☁ Sync now", "☁ Sync karo")}
                </button>
                <button className="btn-ghost" disabled={authBusy}
                  onClick={() => setLogoutAsk((v) => !v)}>
                  {L("Logout", "Logout")}
                </button>
              </>
            ) : (
              <button className="btn-ghost" onClick={() => { setShowAuth((v) => !v); window.scrollTo({ top: 0 }); }}>
                {L("Teacher login", "Teacher login")}
              </button>
            )}
            <InstallApp lang={lang} />
            <button className="btn-ghost" disabled={backupBusy}
              title={L("Download all data in one file — keep it safe",
                "Poora data ek file me download karo — sambhal kar rakho")}
              onClick={downloadBackup}>
              ⬇ {L("Download data", "Data download karo")}
            </button>
            <button className="btn-ghost" disabled={backupBusy}
              title={L("Bring data back from the downloaded backup file",
                "Download ki hui backup file se data wapas lao")}
              onClick={() => backupInputRef.current?.click()}>
              {backupBusy ? L("Please wait…", "Thoda ruko…")
                : `⬆ ${L("Bring data back", "Data wapas lao")}`}
            </button>
            <input ref={backupInputRef} type="file" accept=".json,application/json"
              className="hidden" aria-label={L("Choose data backup file", "Data backup file chuno")}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void restoreBackupFile(f);
              }} />
          </div>
        </div>
      </header>
      {!ready && <p role="status" className="mb-3 rounded-lg bg-blue-50 border border-blue-200 px-3 py-3 font-bold text-brand">⏳ {L("Website is loading… buttons will work in a moment.","Website khul rahi hai… ek pal me button kaam karenge.")}</p>}
      {genBusy && !flow && <p role="status" aria-live="polite" className="mb-3 rounded-lg bg-green-50 border-2 border-green-600 px-3 py-3 font-black text-green-800">⏳ {L(`Building your ${paperNameOf(genPaperType)}… please wait, download button is coming.`,`Tumhara ${paperNameOf(genPaperType)} ban raha hai… thoda ruko, download button aa raha hai.`)}{genProgress ? ` ${genProgress}` : ""}</p>}
      {msg && <p role="status" aria-live="polite" className="mb-3 rounded-lg bg-brand-light border border-brand/30 px-3 py-2">{msg}</p>}
      {saveError && (
        <p role="alert" className="mb-3 rounded-lg border-2 border-red-500 bg-red-50 px-3 py-3 font-bold text-red-800">
          ⚠ {saveError}
          <button className="btn-ghost ml-2 px-3 py-1 text-sm"
            onClick={() => setSaveError("")}>{L("OK", "Theek hai")}</button>
        </p>
      )}
      {logoutAsk && teacherSession && (
        <section role="alertdialog" className="card mb-4 border-2 border-amber-500 bg-amber-50">
          <h2 className="text-xl font-black text-amber-900">
            {L("Logout — read this first", "Logout — pehle ye padho")}</h2>
          <p className="mt-1 font-semibold text-amber-900">{L(
            "If you only logout, the record stays OPEN on this device — anyone holding this phone can see DPPs and Answer Keys. If this is not your own phone, choose the second button: record will close on this device and stay safe on the server. Login with the same teacher email and it will come back.",
            "Sirf logout kiya to record is device par KHULA rahega — jiske haath me ye phone hoga woh DPP aur Answer Key dekh sakega. Ye tumhara apna phone nahi hai to dusra button dabao: record is device par band ho jayega aur server par surakshit rahega. Wahi teacher email se login karte hi wapas aa jayega.")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-ghost px-4 py-3 font-black" disabled={authBusy}
              onClick={() => { void doLogout(false); }}>
              {L("Logout only — record stays open here", "Sirf logout — record yahi khula rahe")}</button>
            <button className="btn-primary px-4 py-3 font-black" disabled={authBusy}
              onClick={() => { void doLogout(true); }}>
              {L("Logout + close record on this device", "Logout + is device par record band karo")}</button>
            <button className="btn-ghost px-4 py-3 font-black" disabled={authBusy}
              onClick={() => setLogoutAsk(false)}>
              {L("Cancel", "Rehne do")}</button>
          </div>
        </section>
      )}
      {syncStatus && (
        <p role="status" aria-live="polite" className="mb-3 rounded-lg border border-green-300 bg-green-50 px-3 py-2 font-semibold text-green-900">
          {syncStatus}
        </p>
      )}
      {showAuth && (!teacherSession || authMode === "recovery") && (
        <section className="card mb-4 border-2" style={{ borderColor: "#FFD93D" }}>
          <h2 className="text-xl font-black text-brand">
            {authMode === "signup" ? L("Make teacher account", "Teacher account banao")
              : authMode === "forgot" ? L("Forgot password", "Password bhool gaya")
              : authMode === "recovery" ? L("Write new password", "Naya password likho")
              : L("Teacher login", "Teacher login")}
          </h2>
          <p className="mt-1 font-semibold text-slate-700">
            {L("Login is only to keep the same record on phone and laptop. DPP works without login too. Only the one teacher account will sync; there is no student option.",
              "Login sirf isliye hai ki phone aur laptop par wahi record mile. Bina login bhi DPP chalega. Sirf ek teacher account sync hoga; student option bilkul nahi hai.")}
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {authMode !== "recovery" && (
              <label className="font-bold">{L("Teacher email", "Teacher email")}
                <input className="input mt-1 w-full" type="email" autoComplete="email"
                  value={authEmail} onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="teacher@email.com" />
              </label>
            )}
            {authMode !== "forgot" && (
              <label className="font-bold">
                {authMode === "recovery" ? L("New password", "Naya password") : L("Password", "Password")}
                <input className="input mt-1 w-full" type="password"
                  autoComplete={authMode === "login" ? "current-password" : "new-password"}
                  value={authPass} onChange={(e) => setAuthPass(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") void doAuth(); }} />
              </label>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-primary px-5 py-3 text-lg font-black" disabled={authBusy}
              onClick={() => { void doAuth(); }}>
              {authBusy ? L("Please wait…", "Thoda ruko…")
                : authMode === "signup" ? L("Make account", "Account banao")
                : authMode === "forgot" ? L("Send reset link", "Reset link bhejo")
                : authMode === "recovery" ? L("Save new password", "Naya password save karo")
                : L("Login", "Login karo")}
            </button>
            {authMode !== "login" && (
              <button className="btn-ghost px-4 py-3 font-bold" disabled={authBusy}
                onClick={() => setAuthMode("login")}>{L("Login", "Login")}</button>
            )}
            {authMode !== "signup" && authMode !== "recovery" && (
              <button className="btn-ghost px-4 py-3 font-bold" disabled={authBusy}
                onClick={() => setAuthMode("signup")}>{L("Make account first time", "Pehli baar account banao")}</button>
            )}
            {authMode === "login" && (
              <button className="btn-ghost px-4 py-3 font-bold" disabled={authBusy}
                onClick={() => setAuthMode("forgot")}>{L("Forgot password", "Password bhool gaya")}</button>
            )}
            <button className="btn-ghost px-4 py-3 font-bold" disabled={authBusy}
              onClick={() => setShowAuth(false)}>{L("Close — use without login", "Band karo — bina login chalao")}</button>
          </div>
          <p className="mt-2 text-sm font-semibold text-slate-600">
            {L("First time: make the account with the already-fixed teacher email. After login, this device record will upload by itself. On laptop, login with the same email and password.",
              "Pehli baar: pehle se tay teacher email se account banao. Login ke baad is device ka record apne aap server par chadh jayega. Laptop par wahi email aur password se login karo.")}
          </p>
        </section>
      )}
      {tab === "home" && (
        <section className="space-y-4">
          {/* HERO: the main job — DPP PDF, whenever the teacher asks. */}
          <div className="card border-2" style={{ borderColor: "#FFD93D" }}>
            <h2 className="text-2xl font-black text-brand sm:text-3xl">
              {isTeacher ? L("DPP PDF — one tap","DPP PDF — ek tap me")
                : L("Class 3–10 Maths DPP — Study Point Akbarnagar","Class 3–10 Maths DPP — Study Point Akbarnagar")}</h2>
            <p className="mt-1 text-lg font-semibold text-slate-700">{isTeacher ? L(
              "Chapter ke saamne wala button dabao. DPP banega, PDF apne aap download hoga.",
              "Chapter ke saamne wala button dabao. DPP banega, PDF apne aap download hoga.")
              : L("See every class chapter below. Making the DPP is the teacher's work; an approved student will solve the published DPP in Practice.",
                  "Har class ke chapter neeche dekho. DPP banana teacher ka kaam hai; approved student Practice me published DPP hal karega.")}</p>
            {isTeacher && (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <button className="btn-primary py-4 text-lg font-black"
                  onClick={() => { setPaperType("dpp"); setTab("builder"); window.scrollTo({ top: 0 }); }}>
                  ✎ {L("Make DPP (your percentage command)", "DPP banao (apne percentage command se)")}
                </button>
                <button className="btn-gold py-4 text-lg font-black"
                  onClick={() => { setPaperType("test"); setTab("builder"); window.scrollTo({ top: 0 });
                    setTimeout(() => document.getElementById("test-marks-section")
                      ?.scrollIntoView({ behavior: "smooth", block: "center" }), 150); }}>
                  📝 {L("Make Test Paper (marks + time)", "Test Paper banao (marks + time)")}
                </button>
              </div>
            )}
            {isTeacher && homeLastDpp && (
              /* Pichla paper button saaf-chhota (audit 22 Dec raat:
                 do button side-by-side 157x286px ke ho gaye the,
                 lamba title tang jagah me toot-toot kar poori
                 screen gher raha tha). Ab phone par har button
                 poori chaudaai ki ek kataar — upar kaam ka naam,
                 neeche chhoti line me paper ka title. Kaam wahi:
                 wahi downloadPdf, wahi paper. */
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <button className="btn-primary w-full justify-start px-4 py-2.5 text-left" disabled={Boolean(pdfBusy)} onClick={() => downloadPdf(false, homeLastDpp)}>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-black leading-snug">{pdfBusy === "dpp" ? L("Making PDF…","PDF ban raha hai…") : `⬇ ${isTestPaper(homeLastDpp) ? L("Download last Test Paper PDF","Pichla Test Paper PDF dobara") : L("Download last DPP PDF","Pichla DPP PDF dobara")}`}</span>
                    <span className="block break-words text-[13px] font-semibold leading-snug opacity-80">{cleanPaperTitle(homeLastDpp.title)}</span>
                  </span></button>
                <button className="btn-ghost w-full justify-start px-4 py-2.5 text-left" disabled={Boolean(pdfBusy)} onClick={() => downloadPdf(true, homeLastDpp)}>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-black leading-snug">{pdfBusy === "key" ? L("Making PDF…","PDF ban raha hai…") : `⬇ ${isTestPaper(homeLastDpp) ? L("Answer Key PDF (teacher)","Usi paper ki Answer Key PDF") : L("Answer Key PDF (teacher)","Usi paper ki Answer Key PDF")}`}</span>
                    <span className="block break-words text-[13px] font-semibold leading-snug opacity-70">{cleanPaperTitle(homeLastDpp.title)}</span>
                  </span></button>
              </div>
            )}
          </div>
          {/* Every chapter: Basic / Medium / Advance / Mixed DPP PDF */}
          {selClass === null ? (
          <div className="card">
            <h3 className="text-xl font-black text-brand">{L("Choose your class","Apni class chuno")}</h3>
            <p className="mb-3 font-semibold text-slate-700">{L("Har class alag hai. Ek class chuno.","Har class alag hai. Ek class chuno.")}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STANDARD_CLASSES.map((cls) => (
                <button key={cls} onClick={() => setTeacherClass(cls)}
                  className="rounded-2xl border-2 p-5 text-center shadow-sm transition hover:scale-[1.02]"
                  style={{ borderColor: "#FFD93D", background: "linear-gradient(160deg,#0B3D91,#0A2E6E)" }}>
                  <span className="block text-4xl font-black text-white">{cls}</span>
                  <span className="mt-1 block font-bold" style={{ color: "#FFD93D" }}>Class {cls}</span>
                  <span className="mt-1 block text-sm text-blue-100">{chaptersOfClass(cls).length} {L("chapters","chapter")} · Maths{cls >= 6 ? " · RD Sharma" : " · NCERT"}</span>
                </button>
              ))}
              {customClasses.map((c) => (
                <div key={c.id} className="rounded-2xl border-2 p-3 text-center shadow-sm"
                  style={{ borderColor: "#FFD93D", background: "linear-gradient(160deg,#14532d,#052e16)" }}>
                  <button onClick={() => setTeacherClass(c.id)} className="w-full p-2">
                    <span className="block break-words text-2xl font-black text-white">{c.name}</span>
                    <span className="mt-1 block text-sm text-green-100">{L("Your made class · Maths","Tumhari banayi class · Maths")}</span>
                  </button>
                  <button onClick={() => setDeleteClassAsk(c)}
                    className="mt-1 rounded-lg bg-white/15 px-3 py-1 text-sm font-bold text-white">
                    {L("Remove class","Class hatao")}</button>
                </div>
              ))}
            </div>
            {/* Nayi class generate karo (Manish 20 Dec): naam teacher khud
                likhega, box khaali aayega — banate hi poori class ready. */}
            <div className="mt-4 rounded-2xl border-2 border-dashed p-4" style={{ borderColor: "#0B3D91" }}>
              <h4 className="text-lg font-black text-brand">
                + {L("Make a new class","Nayi class banao")}</h4>
              <p className="text-sm text-slate-600">{L(
                "Class ka naam likho, jaise Evening Batch. Phir chuno ye kis class jaisi hai. Iska record alag rahega.",
                "Class ka naam likho, jaise Evening Batch. Phir chuno ye kis class jaisi hai. Iska record alag rahega.")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <input className="input min-w-0 flex-1 text-lg font-bold" value={newClassName}
                  placeholder={L("New class name, e.g. Class 11","Nayi class ka naam, jaise Class 11")}
                  aria-label={L("New class name","Nayi class ka naam")}
                  onChange={(e) => { setNewClassName(e.target.value); setNewClassError(""); }}
                  onKeyDown={(e) => { if (e.key === "Enter") makeCustomClass(); }} />
                <select className="input px-3 py-3 text-lg font-bold" value={newClassBase}
                  aria-label={L("Which class level is this class?","Ye class kis class ke level ki hai?")}
                  onChange={(e) => setNewClassBase(e.target.value)}>
                  <option value="">{L("Which class level? (choose)","Kis class ke level ki hai? (chuno)")}</option>
                  {[3,4,5,6,7,8,9,10,11,12].map((c) => (
                    <option key={c} value={c}>Class {c} {L("level","level")}</option>))}
                </select>
                <button className="btn-primary px-5 py-3 text-lg font-black" onClick={makeCustomClass}>
                  + {L("Make class","Class banao")}</button>
              </div>
              {newClassError && <p role="alert" className="mt-2 font-bold text-red-700">{newClassError}</p>}
            </div>
            {deleteClassAsk && (
              <div role="alertdialog" className="mt-4 rounded-2xl border-2 border-red-500 bg-red-50 p-4">
                <p className="text-lg font-black text-red-800">{L(
                  `Remove ${deleteClassAsk.name}?`,
                  `${deleteClassAsk.name} hata dein?`)}</p>
                <p className="mt-1 font-semibold text-red-900">{L(
                  "Only this class will be removed — its Teaching chapters, question bank, DPP/Test papers and record will be deleted. Other classes will stay safe. This cannot be undone.",
                  "Sirf yahi class hategi — uske Teaching chapter, sawal-bank, DPP/Test paper aur record mit jayenge. Baaki class surakshit rahengi. Ye wapas nahi aayega.")}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className="rounded-xl bg-red-700 px-5 py-3 font-black text-white"
                    onClick={() => removeCustomClass(deleteClassAsk)}>
                    {L("Yes, remove this class","Haan, ye class hata do")}</button>
                  <button className="btn-ghost px-5 py-3 font-black"
                    onClick={() => setDeleteClassAsk(null)}>
                    {L("No, keep it","Nahi, rehne do")}</button>
                </div>
              </div>
            )}
          </div>
          ) : (
          <div className="card">
            <button className="btn-ghost mb-3 px-4 py-2 font-black" onClick={() => setSelClass(null)}>
              ← {L("All classes","Saari class")}</button>
            <h3 className="text-lg font-black text-brand">{isCustomClassId(selClass ?? 0)
              ? L(`${classNameOf(selClass ?? 0)} Maths — your made class`,
                  `${classNameOf(selClass ?? 0)} Maths — tumhari banayi class`)
              : L(`Class ${selClass} Maths${(selClass ?? 0) >= 6 ? " — RD Sharma" : " — NCERT"}`,
                  `Class ${selClass} Maths${(selClass ?? 0) >= 6 ? " — RD Sharma" : " — NCERT"}`)}</h3>
            {isCustomClassId(selClass ?? 0) ? (<>
              <p className="mb-3 font-semibold text-slate-700">{L(
                "Pehle Teaching me chapter add karo, photo/PDF bhejo. Phir Get se DPP/Test banao.",
                "Pehle Teaching me chapter add karo, photo/PDF bhejo. Phir Get se DPP/Test banao.")}</p>
              <div className="flex flex-wrap gap-2">
                <button className="btn-primary flex-1 py-4 text-lg font-black"
                  onClick={() => setTab("progress")}>
                  {L("Go to Teaching — add chapter, send photo/PDF","Teaching me jao — chapter add karo, photo/PDF bhejo")}</button>
                <button className="btn-gold flex-1 py-4 text-lg font-black"
                  onClick={() => setTab("builder")}>
                  {L("Go to Get — make DPP/Test","Get me jao — DPP/Test banao")}</button>
              </div>
              <label className="mt-3 flex flex-wrap items-center gap-2 font-bold text-slate-700">
                {L("This class is of level:","Ye class kis level ki hai:")}
                <select className="input px-3 py-2 font-bold"
                  value={baseClassOf(selClass ?? 0) ?? ""}
                  aria-label={L("Class level","Class level")}
                  onChange={(e) => setCustomClasses(
                    setCustomClassBase(selClass ?? 0, e.target.value ? Number(e.target.value) : undefined))}>
                  <option value="">{L("Choose level","Level chuno")}</option>
                  {[3,4,5,6,7,8,9,10,11,12].map((c) => (
                    <option key={c} value={c}>Class {c} {L("level","level")}</option>))}
                </select>
                <span className="text-sm font-semibold text-slate-600">{L(
                  "DPP/Test questions will be made at this level.",
                  "DPP/Test ke sawal isi level ke banenge.")}</span>
              </label>
              {customClasses.find((c) => c.id === selClass) && (
                <button className="btn-ghost mt-3 px-4 py-2 font-bold text-red-700"
                  onClick={() => setDeleteClassAsk(
                    customClasses.find((c) => c.id === selClass) ?? null)}>
                  {L("Remove this class","Ye class hatao")}</button>
              )}
              {deleteClassAsk?.id === selClass && (
                <div role="alertdialog" className="mt-3 rounded-2xl border-2 border-red-500 bg-red-50 p-4">
                  <p className="text-lg font-black text-red-800">{L(
                    `Remove ${deleteClassAsk.name}?`,
                    `${deleteClassAsk.name} hata dein?`)}</p>
                  <p className="mt-1 font-semibold text-red-900">{L(
                    "Only this class will be removed — its Teaching chapters, question bank, DPP/Test papers and record will be deleted. Other classes will stay safe. This cannot be undone.",
                    "Sirf yahi class hategi — uske Teaching chapter, sawal-bank, DPP/Test paper aur record mit jayenge. Baaki class surakshit rahengi. Ye wapas nahi aayega.")}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button className="rounded-xl bg-red-700 px-5 py-3 font-black text-white"
                      onClick={() => removeCustomClass(deleteClassAsk)}>
                      {L("Yes, remove this class","Haan, ye class hata do")}</button>
                    <button className="btn-ghost px-5 py-3 font-black"
                      onClick={() => setDeleteClassAsk(null)}>
                      {L("No, keep it","Nahi, rehne do")}</button>
                  </div>
                </div>
              )}
            </>) : (<>
            <p className="mb-3 font-semibold text-slate-700">{L(
              "Tap a level — PDF downloads by itself.",
              "Level dabao — PDF apne aap download hoga.")}</p>
            {isTeacher && countSelector}
            </>)}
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
            "Har chapter ka DPP ban sakta hai. Jo topic chahiye, wahi chuno.",
            "Har chapter ka DPP ban sakta hai. Jo topic chahiye, wahi chuno.")}</p>
          {/* Whole-year record: every DPP ever made, download again anytime */}
          <div className="card">
            <h3 className="text-lg font-black text-brand">{L("DPP / Test Paper History — whole-year record","DPP / Test Paper History — pure saal ka record")}</h3>
            <div className="mb-3 flex flex-wrap gap-2" role="group"
              aria-label={L("History filter", "History filter")}>
              {([["all", L("All papers", "Saare paper")],
                 ["dpp", "DPP"], ["test", "Test Paper"]] as const).map(([k, label]) => (
                <button key={k} aria-pressed={historyFilter === k}
                  className={historyFilter === k
                    ? "btn-primary px-4 py-2 font-black" : "btn-ghost px-4 py-2 font-black"}
                  onClick={() => setHistoryFilter(k)}>{label}</button>
              ))}
            </div>
            <div className="mb-3 flex flex-wrap items-end gap-2">
              {/* Khoj box phone par poori chaudaai (audit 22 Dec raat:
                  box 60px tang tha, hint dikhta hi nahi tha — date
                  box usi kataar me jagah gher raha tha). Ab khoj
                  pehli kataar me poora, date dusri kataar me; hint
                  chhota rakha hai taaki 320px par bhi poora dikhe. */}
              <label className="w-full min-w-0 flex-[1_1_100%] font-semibold sm:w-auto sm:flex-1">
                {L("Search history — chapter, date or paper number", "History khojo — chapter, date ya paper number")}
                <input className="input mt-1 min-h-[48px]" value={historyQuery}
                  placeholder={L("e.g. Real Numbers or DPP 3", "jaise Real Numbers ya DPP 3")}
                  aria-label={L("Search history", "History khojo")}
                  onChange={(e) => setHistoryQuery(e.target.value)} />
              </label>
              <label className="min-w-0 flex-1 font-semibold sm:flex-none">
                {L("Date", "Date")}
                <input type="date" className="input mt-1 min-h-[48px] w-full sm:w-auto" value={historyDate}
                  aria-label={L("History date", "History date")}
                  onChange={(e) => setHistoryDate(e.target.value)} />
              </label>
              {(historyQuery || historyDate || historyFilter !== "all") && (
                <button className="btn-ghost min-h-[48px] px-4 font-black"
                  onClick={() => { setHistoryQuery(""); setHistoryDate(""); setHistoryFilter("all"); }}>
                  {L("Show all", "Saare dikhao")}</button>
              )}
            </div>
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
            {(() => {
              const found = filterHistory(state.dpps.slice().reverse(),
                { query: historyQuery, type: historyFilter, date: historyDate },
                (d) => classNameOf(classOfDpp(d)));
              return (<>
            <p role="status" className="mb-2 font-bold text-slate-700">
              {found.length} {L(found.length === 1 ? "paper found" : "papers found", "paper mile")}
              {state.dpps.length !== found.length
                ? L(` of ${state.dpps.length}`, ` — kul ${state.dpps.length} me se`) : ""}</p>
            {!found.length && state.dpps.length > 0 && (
              <p className="mb-2 rounded-2xl border-2 border-amber-500 bg-amber-50 p-3 font-bold text-amber-900">
                {L("No paper matched this search. Check the chapter name/date, or tap Show all.",
                   "Is khoj se koi paper nahi mila. Chapter ka naam/date dekho, ya Saare dikhao dabao.")}</p>
            )}
            <div className="space-y-2">
              {found.map((d) => (
                <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2" style={{ borderColor: "#DCE6F5" }}>
                  <span><strong>{cleanPaperTitle(d.title)}</strong>
                    <span className="block text-slate-600">{historyMetaOf(d)}</span></span>
                  <span className="flex flex-wrap gap-1">
                    <button className="btn-ghost min-h-[48px] px-3 py-2 text-sm font-black"
                      onClick={() => { setPrintDppId(d.id); setShowKey(false); setGaltiMsg(""); setTab("print"); }}>
                      👁 {d.config.paperType === "test"
                        ? L("See Test Paper", "Test Paper dekho")
                        : L("See DPP", "DPP dekho")}</button>
                    <button className="btn-ghost min-h-[48px] px-3 py-2 text-sm font-black" disabled={Boolean(pdfBusy)}
                      onClick={() => { setPrintDppId(d.id); downloadPdf(false, d); }}>
                      ⬇ {d.config.paperType === "test" ? "Test Paper PDF" : "DPP PDF"}</button>
                    <button className="btn-ghost min-h-[48px] px-3 py-2 text-sm font-black" disabled={Boolean(pdfBusy)}
                      onClick={() => { setPrintDppId(d.id); downloadPdf(true, d); }}>⬇ {L("Answer Key","Answer Key")}</button>
                  </span>
                </div>
              ))}
            </div>
              </>);
            })()}
          </div>
          <SessionSection lang={lang} sessionName={sessionInfo.name}
            onSessionName={setSessionName} onReset={resetSession} />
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
                ? (isTestPaper(lastMade.dpp)
                    ? L("Test Paper is ready — PDF stopped","Test Paper taiyaar hai — PDF ruk gaya")
                    : L("DPP is ready — PDF stopped","DPP taiyaar hai — PDF ruk gaya"))
                : readyLabel(lastMade.dpp)}</h2>
            <p className="text-xl font-bold text-slate-800">{cleanPaperTitle(lastMade.dpp.title)}</p>
            <p className="font-semibold text-slate-600">
              {lastMade.questions.length} {L("questions","sawal")}
              {lastMade.pdfInfo ? ` · PDF ${lastMade.pdfInfo}` : ""}
              {lastMade.fallbackUrl ? L(" · PDF ready — tap the yellow button to download"," · PDF taiyaar hai — peela button dabate hi download hoga") : pdfPreparing ? L(" · PDF is getting ready…"," · PDF taiyaar ho raha hai…") : ""}</p>
            {lastMade.recordNote && (
              <p className="text-sm font-semibold text-slate-500">
                {lastMade.recordNote}</p>
            )}
            {lastMade.pdfError && (
              <p role="alert" className="rounded-2xl border-2 border-red-300 bg-red-50 px-4 py-3 text-lg font-bold text-red-800">
                {lastMade.pdfError}<br/>
                {L("Tap the big button below to try again.","Neeche wala bada button dabakar dobara try karo.")}</p>
            )}
            {lastMade.pdfError && lastMade.pageFitPages && (
              <button className="btn-gold w-full py-6 text-2xl font-black sm:text-3xl"
                disabled={Boolean(pdfBusy)}
                onClick={() => { void downloadLastMade(false, lastMade.pageFitPages); }}>
                {pdfBusy === "dpp" ? `⏳ ${L("PDF is downloading…","PDF download ho raha hai…")}`
                  : `⬇ ${isTestPaper(lastMade.dpp)
                      ? L(`Make this Test Paper in ${lastMade.pageFitPages} pages`,`Yahi Test Paper ${lastMade.pageFitPages} page par banao`)
                      : L(`Make this DPP in ${lastMade.pageFitPages} pages`,`Yahi DPP ${lastMade.pageFitPages} page par banao`)}`}</button>
            )}
            {/* Download button preview ke UPAR bhi — lamba preview scroll
                kiye bina mile. PDF taiyaar ho to seedha link (click =
                turant download), taiyaar ho raha ho to saaf likha aaye. */}
            {lastMade.fallbackUrl && !lastMade.pdfError ? (
              <a href={lastMade.fallbackUrl} download={lastMade.fallbackName}
                className="btn-gold flex w-full py-6 text-2xl font-black sm:text-3xl">
                ⬇ {downloadLabel(lastMade.dpp)}</a>
            ) : (
              <button className="btn-gold w-full py-6 text-2xl font-black sm:text-3xl"
                disabled={Boolean(pdfBusy) || pdfPreparing} onClick={() => { void downloadLastMade(false); }}>
                {pdfPreparing ? `⏳ ${L("PDF is getting ready… one moment","PDF taiyaar ho raha hai… ek pal ruko")}`
                  : pdfBusy === "dpp" ? `⏳ ${L("PDF is downloading…","PDF download ho raha hai…")}`
                  : `⬇ ${downloadLabel(lastMade.dpp)}`}</button>
            )}
            {previewBlock(lastMade.dpp, lastMade.questions, true)}
            {lastMade.fallbackUrl && !lastMade.pdfError ? (
              <a href={lastMade.fallbackUrl} download={lastMade.fallbackName}
                className="btn-gold flex w-full py-6 text-2xl font-black sm:text-3xl">
                ⬇ {downloadLabel(lastMade.dpp)}</a>
            ) : (
              <button className="btn-gold w-full py-6 text-2xl font-black sm:text-3xl"
                disabled={Boolean(pdfBusy) || pdfPreparing} onClick={() => { void downloadLastMade(false); }}>
                {pdfPreparing ? `⏳ ${L("PDF is getting ready… one moment","PDF taiyaar ho raha hai… ek pal ruko")}`
                  : pdfBusy === "dpp" ? `⏳ ${L("PDF is downloading…","PDF download ho raha hai…")}`
                  : `⬇ ${downloadLabel(lastMade.dpp)}`}</button>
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
              onClick={() => { if (lastMade.level === "Teacher % plan" && lastPlanRef.current) void generatePercentage(lastPlanRef.current.segments, lastPlanRef.current.total, lastPlanRef.current.mcq, lastPlanRef.current.subjective, lastPlanRef.current.testPlan, lastPlanRef.current.paperDate, lastPlanRef.current.paperPages); else void oneTapDpp(lastMade.chapterId, lastMade.level); }}>
              ↻ {isTestPaper(lastMade.dpp)
                ? L("Make a NEW Test Paper (new questions)","NAYA Test Paper banao (naye sawal)")
                : L("Make a NEW DPP (new questions)","NAYA DPP banao (naye sawal)")}</button>
            <button className="btn-ghost w-full py-5 text-xl font-black" onClick={() => setTab("home")}>
              ⌂ {L("Back to Home — all chapters","Home par wapas — saare chapter")}</button>
            <button className="py-2 font-semibold text-brand underline"
              onClick={() => { setPrintDppId(lastMade.dpp.id); setTab("print"); }}>
              {L("See the paper on screen","Paper screen par dekho")}</button>
          </>) : (<>
            <h2 className="text-3xl font-black text-brand">{L("No paper yet","Abhi koi paper nahi bana")}</h2>
            <p className="text-lg text-slate-600">{L("Home par jao, chapter ke saamne wala button dabao.","Home par jao, chapter ke saamne wala button dabao.")}</p>
            <button className="btn-gold w-full py-6 text-2xl font-black" onClick={() => setTab("home")}>
              ⌂ {L("Back to Home","Home par wapas")}</button>
          </>)}
        </section>
      )}

      {/* Batch B point 7: Teaching hamesha mounted rahega, dusre
          tab par sirf chhupa rahega — chuni photo/PDF, note aur
          chapter chunav tab badalne par gayab nahi hoga. */}
      {isTeacher && (
        <section className={tab === "progress" ? "space-y-3" : "hidden"}>
          <p className="text-sm text-slate-600">{L("Add your own topic and its sub-topics here, class by class. Only topics you add will show here.","Yahan apna topic aur uske sub-topic khud add karo, har class ke alag. Yahan sirf tumhare add kiye topic dikhenge.")}</p>
          <label className="font-semibold">{L("Class","Class")}
            <select className="input mt-1" value={progressClass} onChange={(e) => setTeacherClass(Number(e.target.value))}>
              {allClassOptions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></label>
          <SessionSection lang={lang} sessionName={sessionInfo.name}
            onSessionName={setSessionName} onReset={resetSession} />
          <TeachingSection syncEpoch={sessionEpoch} lang={lang} cls={progressClass}
            className={isCustomClassId(progressClass) ? classNameOf(progressClass) : undefined}
            onPhotoHybrid={onPhotoHybrid} onPdfHybrid={onPdfHybrid} onRename={renameChapter} />
        </section>
      )}

      {tab === "builder" && isTeacher && (
        <section className="card space-y-4">
          <h2 className="text-2xl font-black text-brand">{L("Get DPP / Test Paper PDF","DPP / Test Paper PDF lo")}</h2>
          <p className="text-sm text-slate-600">{L(
            "Short way: 1) Class, 2) DPP or Test Paper (Test marks come right there), 3) chapter percentage + level, 4) how many questions + MCQ/Subjective, then Generate. Date/pages are optional in step 5. Your command, nothing fixed — every box is empty, you fill it.",
            "Chhota rasta: 1) Class, 2) DPP ya Test Paper (Test ke marks wahin saamne aayenge), 3) chapter percentage + level, 4) kitne sawal + MCQ/Subjective, phir Generate. Date/page step 5 me chaaho to. Tumhara command, kuch fixed nahi — har box khaali hai, tum bharoge.")}</p>
          {justGeneratedDpp && (
            <div role="status" className="rounded-2xl border-2 border-green-600 bg-green-50 p-4">
              <p className="text-xl font-black text-green-800">✓ {readyLabel(justGeneratedDpp)}</p>
              <p className="mt-1 font-semibold text-green-900">{cleanPaperTitle(justGeneratedDpp.title)} · {justGeneratedQuestions.length} {L("questions","sawal")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button className="btn-gold flex-1 py-3 text-lg" disabled={Boolean(pdfBusy)} onClick={() => downloadPdf(false, justGeneratedDpp)}>
                  {pdfBusy === "dpp" ? L("Making PDF…","PDF ban raha hai…") : `⬇ ${downloadLabel(justGeneratedDpp)}`}</button>
                <button className="btn-primary flex-1 py-3" onClick={() => { setPrintDppId(justGeneratedDpp.id); setTab("print"); }}>
                  {isTestPaper(justGeneratedDpp)
                    ? L("See Test Paper first (preview)","Pehle Test Paper dekho (preview)")
                    : L("See DPP first (preview)","Pehle DPP dekho (preview)")}</button>
              </div>
            </div>
          )}
          <GetPercentageSection syncEpoch={sessionEpoch} lang={lang} cls={builderClass}
            classOptions={allClassOptions}
            className={isCustomClassId(builderClass) ? classNameOf(builderClass) : undefined}
            baseClass={baseClassOf(builderClass)}
            onClassChange={(cls) => { setTeacherClass(cls);
              const first = chaptersOfClass(cls)[0];
              if (first) { setSelChapter(first.id); setSelChapters([first.id]); }
              setSelTopic("all"); setJustGeneratedId(""); }}
            count={homeCount} onCountChange={setTeacherCount}
            paperType={paperType} onPaperType={setPaperType}
            qLang={qLang} onQLang={setQLang}
            busy={busy} onGoTeaching={() => setTab("progress")}
            photoChapters={photoBankChapters} photoSubs={photoBankSubs}
            onGenerate={generatePercentage} />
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
                    // Logo chhota karke rakho (point 17): phone ki
                    // badi photo jaisi hai waisi save ho jati thi,
                    // backup file MBs me phool jati thi aur wapas
                    // laane par rukti thi. Paper par logo chhota hi
                    // chhapta hai — 512px kaafi hai.
                    const url = URL.createObjectURL(f);
                    const img = new Image();
                    img.onload = () => {
                      try {
                        const scale = Math.min(1, 512 / Math.max(img.width, img.height, 1));
                        const canvas = document.createElement("canvas");
                        canvas.width = Math.max(1, Math.round(img.width * scale));
                        canvas.height = Math.max(1, Math.round(img.height * scale));
                        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
                        setLogoDataUrl(canvas.toDataURL("image/png"));
                      } catch {
                        const rd = new FileReader();
                        rd.onload = () => setLogoDataUrl(String(rd.result ?? ""));
                        rd.readAsDataURL(f);
                      } finally { URL.revokeObjectURL(url); }
                    };
                    img.onerror = () => { URL.revokeObjectURL(url);
                      const rd = new FileReader();
                      rd.onload = () => setLogoDataUrl(String(rd.result ?? ""));
                      rd.readAsDataURL(f); };
                    img.src = url; }} />
                <span className="text-sm font-normal text-slate-500">{L("Saved on this device only","Sirf is phone/computer me save hoga")}</span></label>
              {logoDataUrl && <div className="flex items-end gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoDataUrl} alt="Logo" className="max-h-14 object-contain" />
                <button className="btn-ghost px-3 py-1 text-sm" onClick={() => setLogoDataUrl("")}>{L("Remove logo","Logo hatao")}</button>
              </div>}
            </div>
          </details>
          {/* Answer Key ka sach (audit 22 Dec raat): pehle yahan
              hal ka vaada tha, par Answer Key PDF me
              sirf sahi jawab chhapta hai. Ab screen wahi bolta hai
              jo asal me milta hai. */}
          <p className="text-sm text-slate-600">{L("Suggested time: about 45-60 minutes for 30 questions (not printed on the paper). Questions go easy to hard; Mixed is shuffled. The Answer Key PDF has only the correct answer for every question (no solution) — one page, for the teacher only.","Salah: 30 sawal ke liye lagbhag 45-60 minute (paper par nahi chhapta). Sawal aasan se mushkil jaate hain; Mixed mile-jule hote hain. Answer Key PDF me har sawal ka sirf sahi jawab hai (hal nahi) — ek page, sirf teacher ke liye.")}</p>
          <p className="text-sm text-slate-600">{L(
            "Questions are made by us at NCERT / RD Sharma-level pattern, never copied from any book. Every question passes syllabus, answer, solution and duplicate checks. Old questions never repeat in the year — if questions run short you get a clear message, never a silent repeat.",
            "Sawal hum khud banate hain, NCERT / RD Sharma level ke pattern par, kisi kitab se copy nahi. Har sawal syllabus, jawab, hal aur duplicate check pass karta hai. Purana sawal saal bhar repeat nahi hota — sawal kam padein to saaf message milega, chupke se repeat nahi hoga.")}</p>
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
              <input type="number" onWheel={(e) => e.currentTarget.blur()} min={1} max={90} className="input" value={schedDays}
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

      {tab === "results" && (
        <section className="space-y-4">
        {isTeacher && <div className="card space-y-3">
          <h3 className="text-xl font-black text-brand">{L("Student marks, rank and report","Bachcho ke number, rank aur report")}</h3>
          <p className="text-sm text-slate-600">{L("Write one student per line: Name, Marks. Rank, average and topper come automatically.","Har line me ek bachcha likho: Naam, Number. Rank, average aur topper apne aap aayega.")}</p>
          <label className="font-semibold">{L("Total marks","Kul number")}
            <input type="number" onWheel={(e) => e.currentTarget.blur()} min={1} max={500} className="input mt-1 w-32" value={marksTotal}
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
              <h2 className="text-2xl font-black text-green-800">✓ {readyLabel(printDpp)} — {cleanPaperTitle(printDpp.title)}</h2>
              <p className="mb-3 text-sm text-slate-600">{printQuestions.length} {L("questions. Download the PDF file and send it to students or print it. Answer key is a separate file for the teacher.","sawal. PDF file download karke students ko bhejo ya print karo. Answer key teacher ke liye alag file hai.")}</p>
              <button className="btn-gold w-full py-4 text-xl" disabled={Boolean(pdfBusy)} onClick={() => downloadPdf(false)}>
                {pdfBusy === "dpp" ? L("Making PDF…","PDF ban raha hai…") : `⬇ ${downloadLabel(printDpp)}`}</button>
              <button className="btn-ghost mt-2 w-full py-3" disabled={busy} onClick={() => generate()}>
                {busy ? L("Building new questions…","Naye sawal ban rahe hain…") : `↻ ${isTestPaper(printDpp) ? L("Make a NEW Test Paper again (new questions, never repeat)","Dobara NAYA Test Paper banao (naye sawal, repeat kabhi nahi)") : L("Make a NEW DPP again (new questions, never repeat)","Dobara NAYA DPP banao (naye sawal, repeat kabhi nahi)")}`}</button>
              <button className="btn-primary mt-2 w-full py-3 text-lg" disabled={Boolean(pdfBusy)} onClick={() => downloadPdf(true)}>
                {pdfBusy === "key" ? L("Making PDF…","PDF ban raha hai…") : `⬇ ${L("Download Answer Key PDF (teacher only)","Answer Key PDF download karo (sirf teacher)")}`}</button>
            </div>
          )}
          <div className="card flex flex-wrap items-end gap-3">
            <label>{L("Which paper?","Kaun sa paper?")}
              <select className="input" value={printDpp?.id ?? ""} onChange={(e) => setPrintDppId(e.target.value)}>
                {state.dpps.map((d) => <option key={d.id} value={d.id}>{d.scheduledFor} — {cleanPaperTitle(d.title)} ({d.questionIds.length} {L("questions","sawal")}){d.published ? L(" · published"," · publish") : ""}</option>)}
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
            ? <>
                <h3 className="text-center text-2xl font-black text-brand">
                  {showKey
                    ? L("Answer Key — teacher only, do not give to students",
                        "Answer Key — sirf teacher ke liye, students ko mat do")
                    : printDpp.config.paperType === "test"
                      ? L("First see the Test Paper — download when it looks right",
                          "Pehle Test Paper dekho — theek lage tab download karo")
                      : L("First see the DPP — download when it looks right",
                          "Pehle DPP dekho — theek lage tab download karo")}</h3>
                <p className="text-center font-semibold text-slate-600">
                  {historyMetaOf(printDpp)} · {showKey
                    ? L("Answer Key PDF is 1 page.", "Answer Key PDF 1 page ki hai.")
                    : pdfInfoOf(printDpp)
                      ? L(`PDF is ready — ${pdfInfoOf(printDpp)}.`, `PDF taiyaar hai — ${pdfInfoOf(printDpp)}.`)
                    : printDpp.config.targetPages
                      ? L(`PDF will be ${printDpp.config.targetPages} page(s) (your set count).`,
                          `PDF ${printDpp.config.targetPages} page ka banega (tumhari set ki hui ginti).`)
                      : L("Exact PDF page count will show as soon as the PDF is made.",
                          "PDF kitne page ka hoga, PDF bante hi saaf dikhega.")}
                </p>
                <PrintPaper title={printDpp.title} questions={restoreTestMarks(printQuestions, printDpp.config)} answerKey={showKey} options={{ ...paperOptions, uiLang: lang, language: printDpp.config.language ?? qLang, paperType: printDpp.config.paperType ?? "dpp", testMarks: printDpp.config.testMarks, testMinutes: printDpp.config.testMinutes, paperDate: printDpp.config.paperDate, targetPages: printDpp.config.targetPages, ...metaForDpp(printDpp) }} />
                {!showKey && previewBlock(printDpp, printQuestions, false)}
              </>
            : <p>{L('No paper yet — choose a chapter and tap Generate first.',"Abhi koi paper nahi bana hai — pehle chapter chuno aur Generate dabao.")}</p>}
        </section>
      )}
      <footer className="mt-6 text-center text-sm text-slate-500">
        {L(`Study Point, Akbarnagar · Version ${APP_VERSION_LABEL} · Questions are original, not copied from any book · Students never get the answer key with the DPP`,`Study Point, Akbarnagar · Version ${APP_VERSION_LABEL} · Sawal original hain, kisi kitab se copy nahi · Answer key students ko DPP ke saath nahi milti`)}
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
        <div className="fixed bottom-[72px] left-2 right-[84px] z-[70] flex items-center gap-2 rounded-2xl border-2 border-green-600 bg-green-50 p-2 shadow-card lg:bottom-4 lg:left-auto lg:right-[104px] lg:w-[480px]" role="status">
          <span className="min-w-0 flex-1 break-words px-1 font-black leading-tight text-green-800">✓ {cleanPaperTitle(justGeneratedDpp.title)}</span>
          <button className="btn-gold shrink-0 px-5 py-4 text-lg" disabled={Boolean(pdfBusy)}
            onClick={() => downloadPdf(false, justGeneratedDpp)}>
            {pdfBusy === "dpp" ? L("Making PDF…","PDF ban raha hai…") : `⬇ ${L("Download PDF","PDF download karo")}`}</button>
          <button className="btn-ghost min-h-[48px] min-w-[48px] shrink-0 px-2 py-2" aria-label={L("Close","Band karo")}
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
              {flow.stage === "generating" && L(`${paperNameOf(flow.paperType)} is being made…`,`${paperNameOf(flow.paperType)} ban raha hai…`)}
              {flow.stage === "pdf" && L("PDF is downloading…","PDF download ho raha hai…")}
              {flow.stage === "done" && L("PDF downloaded!","PDF download ho gaya!")}
              {flow.stage === "error" && L("Something stopped","Kuch ruk gaya")}
            </p>
            <p className="mt-1 font-bold text-slate-700">{flow.title}</p>
            <ol className="mx-auto mt-4 max-w-xs space-y-1 text-left font-semibold">
              <li>{flow.stage === "generating" ? "⏳" : flow.stage === "error" ? "•" : "✓"} {L("Questions ready (new, checked)","Sawal taiyaar (naye, check hue)")}</li>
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
                  className="btn-gold mt-2 flex w-full py-4 text-xl font-black">
                  ⬇ {flow.answerKey
                    ? L("Tap here to download Answer Key PDF","Answer Key PDF yahan dabakar download karo")
                    : L("Tap here to download PDF","PDF yahan dabakar download karo")}</a>
                {/* Jod pakka (Batch 1, Problem 16/38): dusra button usi
                    DPP ka hoga jis ka PDF abhi download hua — DPP ke
                    baad usi ki Answer Key, key ke baad wahi DPP. */}
                {(() => {
                  const flowDpp = flow.dppId
                    ? state.dpps.find((d) => d.id === flow.dppId) : undefined;
                  if (!flowDpp) return null;
                  return flow.answerKey ? (
                    <button className="btn-primary mt-3 w-full py-3 text-lg"
                      disabled={Boolean(pdfBusy)}
                      onClick={() => { setFlow(null); void downloadPdf(false, flowDpp); }}>
                      ⬇ {L(`${paperNameOf(flowDpp.config.paperType)} PDF (same paper)`,`${paperNameOf(flowDpp.config.paperType)} PDF (wahi paper)`)}</button>
                  ) : (
                    <button className="btn-primary mt-3 w-full py-3 text-lg"
                      disabled={Boolean(pdfBusy)}
                      onClick={() => { setFlow(null); void downloadPdf(true, flowDpp); }}>
                      ⬇ {L(`Answer Key PDF of this ${paperNameOf(flowDpp.config.paperType)} (teacher only)`,`Isi ${paperNameOf(flowDpp.config.paperType)} ki Answer Key PDF (sirf teacher)`)}</button>
                  );
                })()}
                <button className="btn-ghost mt-3 w-full py-3 text-lg" onClick={() => setFlow(null)}>
                  {L("Done — close","Ho gaya — band karo")}</button>
              </>
            )}
            {flow.stage === "error" && (
              <>
                <button className="btn-gold mt-4 w-full py-4 text-xl font-black"
                  onClick={() => flowRetryRef.current?.()}>
                  {flow.pageFitPages
                    ? `⬇ ${L(`Make this ${paperNameOf(flow.paperType)} in ${flow.pageFitPages} pages`,`Yahi ${paperNameOf(flow.paperType)} ${flow.pageFitPages} page par banao`)}`
                    : `↻ ${L("Try again","Dobara try karo")}`}</button>
                <button className="btn-ghost mt-3 w-full py-3 text-lg" onClick={() => setFlow(null)}>
                  {L("Close","Band karo")}</button>
              </>
            )}
          </div>
        </div>
      )}
      {/* Talk Me ko level nahi bhejte (audit 22 Dec raat: user ne
          level bola hi nahi, jawab me "level: medium" maan liya
          gaya — difficultyPreset ka default "medium" context me
          ja raha tha). Level tabhi pakda jayega jab user khud
          chat me bole. */}
      <FeedbackAssistant lang={lang} page={tab}
        classLabel={classNameOf(builderClass)}
        chapter={(chapterById(selChapter)?.classNo === builderClass
          ? chapterById(selChapter)?.nameEn : "") ?? ""}
        level="" />
      {/* Phone bottom navigation */}
      {/* Phone neeche menu: Preview pakka dikhe, aur Schedule/
          Results ka rasta bhi (Batch B point 14) — pehle phone par
          Schedule/Results milte hi nahi the. Kaam ke 5 tab seedhe,
          baaki "More" dabane par upar khulenge. */}
      {showMoreMenu && (
        <div className="fixed bottom-[calc(68px+env(safe-area-inset-bottom))] right-2 z-40 w-64 rounded-2xl border bg-white p-2 shadow-xl lg:hidden"
          style={{ borderColor: "#DCE6F5" }} role="menu"
          aria-label={L("More pages", "Aur page")}>
          {visibleTabs
            .filter((t) => ["schedule", "results"].includes(t.id))
            .map((t) => (
              <button key={t.id} role="menuitem"
                onClick={() => { setTab(t.id); setShowMoreMenu(false); window.scrollTo({ top: 0 }); }}
                className={`flex min-h-[52px] w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-base font-bold ${tab === t.id ? "text-white" : "text-slate-800"}`}
                style={tab === t.id ? { background: "#0A2E6E" } : undefined}>
                <span aria-hidden className="text-lg leading-none">{t.icon}</span>
                {t.label}
              </button>
            ))}
        </div>
      )}
      {<nav className="bottom-nav" aria-label="Main">
        {visibleTabs
          .filter((t) => ["home", "progress", "builder", "print", "bank"].includes(t.id))
          .sort((a, b) => ["home", "progress", "builder", "print", "bank"].indexOf(a.id)
            - ["home", "progress", "builder", "print", "bank"].indexOf(b.id))
          .map((t) => (
          <button key={t.id} onClick={() => { setTab(t.id); setShowMoreMenu(false); }}
            className={tab === t.id || (t.id === "print" && tab === "download") ? "active" : ""}>
            <span aria-hidden className="text-base leading-none">{t.icon}</span>
            <span>{t.id === "print" ? "Preview" : t.label.split(" ")[0]}</span>
          </button>
        ))}
        {visibleTabs.some((t) => ["schedule", "results"].includes(t.id)) && (
          <button onClick={() => setShowMoreMenu((v) => !v)}
            aria-expanded={showMoreMenu}
            aria-label={L("More — Schedule and Results", "Aur — Schedule aur Results")}
            className={showMoreMenu || tab === "schedule" || tab === "results" ? "active" : ""}>
            <span aria-hidden className="text-base leading-none">⋯</span>
            <span>{L("More", "Aur")}</span>
          </button>
        )}
      </nav>}
    </div>
  );
}
