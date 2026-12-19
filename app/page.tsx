"use client";
import { useEffect, useMemo, useState } from "react";
import { CHAPTERS, chapterById } from "@/lib/syllabus";
import { DEFAULT_CONFIG, DIFFICULTY_LABELS, PROGRESS_LABELS, type Difficulty, type Dpp, type DppConfig, type DppType, type ProgressStatus, type Question, type QuestionStatus, type Role } from "@/lib/types";
import { loadState, saveState, uid, type AppState, emptyState } from "@/lib/store";
import { tr, type Lang } from "@/lib/i18n";
import { PrintPaper } from "@/components/PrintPaper";
import {
  currentSession, dbConfigured, loadRemoteState, onAuthChange, saveGeneratedDpp,
  saveScheduleJobs, setDppPublished, setProgress, setQuestionStatus, signIn, signOut,
  signUp, submitAttempt, type SessionInfo,
} from "@/lib/db";

type Tab = "home" | "progress" | "builder" | "bank" | "schedule" | "practice" | "results" | "print";
const STATUS_COLOR: Record<QuestionStatus, string> = {
  generated: "bg-slate-200", approved: "bg-green-200", used: "bg-blue-200",
  rejected: "bg-red-200", quarantined: "bg-amber-200", archived: "bg-slate-300",
};

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const L = (en: string, wa: string) => (lang === "en" ? en : wa);
  const [role, setRole] = useState<Role>("teacher");
  const [tab, setTab] = useState<Tab>("home");
  const [state, setState] = useState<AppState>(emptyState);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState("");
  // builder
  const [dppType, setDppType] = useState<DppType>("topic");
  const [selChapters, setSelChapters] = useState<string[]>(["ch01"]);
  const [config, setConfig] = useState<DppConfig>(DEFAULT_CONFIG);
  const [busy, setBusy] = useState(false);
  const [printDppId, setPrintDppId] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [bankFilter, setBankFilter] = useState<string>("all");
  const [schedDays, setSchedDays] = useState(7);
  // student
  const [studentName, setStudentName] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState<Record<string, { answer: string; solutionHi: string }>>({});
  // Guest-first: site opens straight to the dashboard, no login needed.
  // Login is OPTIONAL — only to save the record permanently in Supabase.
  // Guest (not logged in) = teacher/demo, full local mode (localStorage).
  // Logged in = Supabase sync; answer-key protection applies to logged-in
  // students only.
  const remote = dbConfigured();
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const guest = !session;
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [authName, setAuthName] = useState("");
  const [authRole, setAuthRole] = useState<Role>("student");

  useEffect(() => {
    // Dashboard first, login later (optional): local guest data shows at once.
    setState(loadState()); setReady(true);
    if (!remote) return;
    let alive = true;
    let lastUserId: string | null | undefined = undefined;
    const refresh = async () => {
      try {
        const sess = await currentSession();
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
          setRole(sess.role);
          if (sess.role === "student") setTab("practice");
          setState(await loadRemoteState(sess));
          if (sess.teacherPending)
            setMsg(L("Your account is ready. Teacher approval is still pending — you will show as a student until then.","Account ban gaya hai. Teacher approval abhi baki hai — tab tak student dikhoge."));
        } else if (wasLoggedIn) {
          // Logged out: back to guest/local mode, nothing is blocked.
          setRole("teacher"); setTab("home"); setState(loadState());
        }
        // First load with no session: stay in guest mode with local data.
      } catch (e) { if (alive) setMsg(L(`Database connection error: ${String(e)} — the website still works without login.`,`Database se judne me galti: ${String(e)} — bina login bhi website chalegi.`)); }
    };
    refresh();
    const off = onAuthChange(refresh);
    return () => { alive = false; off(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (ready && guest) saveState(state); }, [state, ready, guest]);

  async function doAuth() {
    setBusy(true); setMsg("");
    try {
      if (authMode === "signup") {
        const r = await signUp(authEmail.trim(), authPass, authName.trim(), authRole);
        setMsg(r.needsEmailConfirm
          ? L("Account created — open the confirm link sent to your email, then login.","Account ban gaya — email par confirm link gaya hai, use kholkar phir login karo.")
          : L("Account created, logging in…","Account ban gaya, login ho raha hai…"));
      } else await signIn(authEmail.trim(), authPass);
    } catch (e) { setMsg(L(`Login failed: ${e instanceof Error ? e.message : String(e)}`,`Login nahi hua: ${e instanceof Error ? e.message : String(e)}`)); }
    setBusy(false);
  }
  const update = (fn: (s: AppState) => AppState) => setState((s) => fn(structuredClone(s)));

  const completedChapters = useMemo(() => CHAPTERS.filter((c) =>
    c.topics.some((t) => ["completed", "revision"].includes(state.progress[t.id] ?? "not_started"))).map((c) => c.id),
    [state.progress]);
  const published = state.dpps.filter((d) => d.published);
  const printDpp = state.dpps.find((d) => d.id === printDppId) ?? state.dpps[state.dpps.length - 1];
  const printQuestions = printDpp ? printDpp.questionIds.map((id) => state.bank.find((q) => q.id === id)).filter(Boolean) as Question[] : [];

  async function generate() {
    setBusy(true); setMsg("");
    const chapterIds = dppType === "topic" ? selChapters
      : dppType === "revision" ? (completedChapters.length ? completedChapters : selChapters)
      : [...new Set([...selChapters, ...completedChapters])];
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterIds, config, bank: state.bank }) });
      const data = await res.json();
      const fresh: Question[] = data.questions ?? [];
      const approved = fresh.filter((q) => q.status === "approved");
      if (remote && session) {
        const saved = await saveGeneratedDpp({
          fresh, title: chapterIds.map((id) => chapterById(id)?.nameEn).join(", "),
          type: dppType, chapterIds, config, userId: session.user.id });
        update((s) => {
          s.bank.push(...saved.savedQuestions);
          if (saved.dpp) s.dpps.push(saved.dpp);
          return s;
        });
        setMsg((saved.dpp ? data.message
          : L("Not enough questions — no new DPP made, old questions were not repeated.","Sawal kam pad gaye — naya DPP nahi bana, purana sawal repeat nahi kiya gaya."))
          + (saved.skippedDuplicates ? L(` ${saved.skippedDuplicates} duplicate questions were already in the bank and were skipped.`,` ${saved.skippedDuplicates} duplicate sawal bank me pehle se the, chhod diye gaye.`) : "")
          + (fresh.some((q) => q.status === "quarantined")
            ? L(" Some questions stopped in checking (quarantine) — teacher, please review them in the Question Bank."," Kuch sawal check me ruke (quarantine) — Sawal Bank me dekhkar teacher faisla karein.") : ""));
        setTab("print"); setBusy(false); return;
      }
      update((s) => {
        s.bank.push(...fresh);
        if (approved.length) {
          const dpp: Dpp = { id: uid("dpp"), title: chapterIds.map((id) => chapterById(id)?.nameEn).join(", "),
            type: dppType, chapterIds, topicIds: [], questionIds: approved.map((q) => q.id),
            scheduledFor: new Date().toISOString().slice(0, 10), published: false,
            createdAt: new Date().toISOString(), config };
          s.dpps.push(dpp);
          // No-repeat: used questions leave the eligible pool forever; history retained.
          s.bank = s.bank.map((q) => approved.some((a) => a.id === q.id)
            ? { ...q, status: "used" as QuestionStatus, usedInDppIds: [...q.usedInDppIds, dpp.id] } : q);
        }
        return s;
      });
      setMsg(data.message + (fresh.some((q) => q.status === "quarantined")
        ? L(" Some questions stopped in checking (quarantine) — teacher, please review them in the Question Bank."," Kuch sawal check me ruke (quarantine) — Sawal Bank me dekhkar teacher faisla karein.") : ""));
      setTab("print");
    } catch (e) { setMsg(L(`Something went wrong: ${String(e)}`,`Galti hui: ${String(e)}`)); }
    setBusy(false);
  }

  async function planSchedule() {
    if (remote && session) {
      const jobs = Array.from({ length: schedDays }, (_, i) => {
        const date = new Date(Date.now() + i * 86400000);
        return { id: uid("job"), days: schedDays, type: (i % 7 === 6 ? "revision" : "topic") as DppType,
          chapterIds: selChapters, config, status: "planned" as const,
          runAt: date.toISOString(), note: `${date.toISOString().slice(0, 10)} DPP` };
      });
      try { await saveScheduleJobs(jobs); update((s) => { s.jobs.push(...jobs); return s; }); }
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
          const r = await submitAttempt(dpp.id, qid, (answers[qid] ?? "").trim());
          results[qid] = r.correct; rev[qid] = { answer: r.answer, solutionHi: r.solutionHi };
        }
      } catch (e) { setMsg(L(`Answers not saved: ${e instanceof Error ? e.message : String(e)}`,`Jawab save nahi hua: ${e instanceof Error ? e.message : String(e)}`)); return; }
      setChecked(results); setRevealed(rev);
      const score = Object.values(results).filter(Boolean).length;
      setMsg(L(`Result: ${score} / ${dpp.questionIds.length} correct. Correct answer and solution for every question are shown below.`,`Result: ${score} / ${dpp.questionIds.length} sahi. Neeche har sawal ka sahi jawab aur hal dikh raha hai.`));
      try { setState(await loadRemoteState(session)); } catch { /* results already shown */ }
      return;
    }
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

  const tabs: { id: Tab; label: string; icon: string; teacherOnly?: boolean }[] = [
    { id: "home", label: L("Home","Home"), icon: "⌂" },
    { id: "progress", label: tr(lang, "progress"), icon: "▦" },
    { id: "builder", label: tr(lang, "builder"), icon: "✎", teacherOnly: true },
    { id: "bank", label: `${tr(lang, "bank")} (${state.bank.length})`, icon: "▤", teacherOnly: true },
    { id: "schedule", label: tr(lang, "schedule"), icon: "◷", teacherOnly: true },
    { id: "practice", label: tr(lang, "practice"), icon: "▶" },
    { id: "results", label: tr(lang, "results"), icon: "◔" },
    { id: "print", label: tr(lang, "print"), icon: "⎙", teacherOnly: true },
  ];

  return (
    <div className="mx-auto flex max-w-[1440px] gap-5 px-3 py-4 sm:px-6"><main className="min-w-0 flex-1">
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
            {guest && <>
              <button className={role === "teacher" ? "btn-gold" : "btn-ghost"} onClick={() => setRole("teacher")}>{tr(lang, "teacher")}</button>
              <button className={role === "student" ? "btn-gold" : "btn-ghost"} onClick={() => { setRole("student"); setTab("practice"); }}>{tr(lang, "student")}</button>
              {remote && <button className="btn-ghost" onClick={() => setShowAuth(!showAuth)}>
                {L("Login (to save your record)","Login (record bachane ke liye)")}</button>}
            </>}
            {session && <>
              <span className="badge bg-white/20 text-white">{role === "teacher" ? tr(lang, "teacher") : tr(lang, "student")} · {session.displayName}</span>
              <button className="btn-ghost" onClick={() => signOut()}>{L("Logout","Logout")}</button>
            </>}
            <button className="btn-ghost" onClick={() => setLang(lang === "en" ? "wa" : "en")}>{lang === "en" ? "WhatsApp Hindi" : "English"}</button>
          </div>
        </div>
      </header>
      {guest && <p className="mb-3 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm">
        {L("Works fully without login — build, print and practise DPPs. Login only to save your record permanently and let students join from their phones. Guest data stays in this browser.",
            "Bina login bhi website puri chalegi — DPP banao, print karo, practice karo. Login karne se record hamesha ke liye database me bachega aur student apne phone se jud sakenge. Bina login data isi phone/browser me rehta hai.")}</p>}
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
            <div className="flex gap-2">
              <button className={authRole === "student" ? "btn-primary" : "btn-ghost"} onClick={() => setAuthRole("student")}>{tr(lang, "student")}</button>
              <button className={authRole === "teacher" ? "btn-primary" : "btn-ghost"} onClick={() => setAuthRole("teacher")}>{tr(lang, "teacher")}</button>
            </div>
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
          <p className="text-sm text-slate-600">{L("Login only saves your record permanently — everything works without it. Logged-in students never see the answer key.",

                "Login sirf record hamesha bachane ke liye hai — bina login bhi sab chalega. Student login karke DPP solve kare to answer key use nahi dikhti.")}</p>
          <button className="btn-ghost w-full" onClick={() => setShowAuth(false)}>
            {L("Continue without login ✕","Bina login chalao ✕")}</button>
        </section>
      )}
      {msg && <p className="mb-3 rounded-lg bg-brand-light border border-brand/30 px-3 py-2">{msg}</p>}
      {/* Phone / tablet top chips (desktop uses sidebar) */}
      {<nav className="mb-4 flex flex-wrap gap-2 lg:hidden">
        {tabs.filter((t) => role === "teacher" || !t.teacherOnly).map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={tab === t.id ? "btn-primary" : "btn-ghost"}><span aria-hidden>{t.icon}</span> {t.label}</button>
        ))}
      </nav>}

      {tab === "home" && (
        <section className="space-y-4">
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
          {role === "teacher"
            ? <button className="btn-gold sticky-action w-full py-4 text-lg" onClick={() => setTab("builder")}>✎ {L("Build today's DPP","Aaj ka DPP banao")}</button>
            : <button className="btn-gold sticky-action w-full py-4 text-lg" onClick={() => setTab("practice")}>▶ {L("Start practice","Practice shuru karo")}</button>}
          {!state.dpps.length && <div className="empty-state"><p className="text-lg font-semibold text-brand">{L("Just getting started","Abhi shuruaat hai")}</p>
            <p>{L('First mark the taught topic in "Teaching Progress", then build a DPP.',"Pehle \"Padhai ki Progress\" me padhaya topic mark karo, phir DPP banao.")}</p></div>}
        </section>
      )}

      {tab === "progress" && (
        <section className="space-y-3">
          <p className="text-sm text-slate-600">{L("Only the teacher can mark a topic completed. A topic is never auto-completed by date. NCERT chapter number is shown alongside; Enrichment is labelled separately and never mixed silently into the official syllabus.","Sirf teacher topic ko \"padha diya\" kar sakte hain. Date beetne se topic apne-aap pura nahi mana jayega. NCERT chapter number saath me diya hai; Enrichment alag se likha hai, official syllabus me chupke se nahi milta.")}</p>
          {CHAPTERS.map((c) => (
            <div key={c.id} className="card">
              <h3 className="font-bold text-brand">{L("Chapter","Chapter")} {c.biharNo}: {c.nameEn} <span className="font-normal text-slate-500">({c.ncertNo ? `NCERT ${c.ncertNo}` : L("Not in NCERT","NCERT me nahi")} · {c.unitMarks} {L("marks","marks")})</span></h3>
              <div className="mt-2 space-y-2">
                {c.topics.map((t) => (
                  <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
                    <span>{t.nameEn} {t.layer === "enrichment" && <span className="badge bg-purple-200">Enrichment</span>}
                      {!t.commonCore && t.layer !== "enrichment" && <span className="badge bg-amber-200">{L("Bihar book only — confirmation pending","Sirf Bihar kitab — confirm baki")}</span>}</span>
                    <select className="input w-auto" disabled={role !== "teacher"}
                      value={state.progress[t.id] ?? "not_started"}
                      onChange={async (e) => {
                        const v = e.target.value as ProgressStatus;
                        update((s) => { s.progress[t.id] = v; return s; });
                        if (remote && session) {
                          try { await setProgress(t.id, v, session.user.id); }
                          catch (err) { setMsg(L(`Progress not saved: ${String(err)}`,`Progress save nahi hua: ${String(err)}`)); }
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

      {tab === "builder" && role === "teacher" && (
        <section className="card space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["topic", "revision", "mixed"] as DppType[]).map((t) => (
              <button key={t} onClick={() => setDppType(t)} className={dppType === t ? "btn-primary" : "btn-ghost"}>
                {t === "topic" ? "Topic DPP" : t === "revision" ? "Revision DPP" : "Mixed DPP"}</button>
            ))}
          </div>
          <div>
            <label className="font-semibold">{L("Choose chapters (more than one allowed)","Chapter chuno (ek se zyada bhi)")}</label>
            <div className="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
              {CHAPTERS.map((c) => (
                <label key={c.id} className="flex items-center gap-2 rounded-lg border px-2 py-1">
                  <input type="checkbox" checked={selChapters.includes(c.id)}
                    onChange={(e) => setSelChapters(e.target.checked ? [...selChapters, c.id] : selChapters.filter((x) => x !== c.id))} />
                  {c.biharNo}. {c.nameEn}
                </label>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label>{L("Number of questions (default 30)","Sawal ki sankhya (default 30)")}
              <input type="number" min={5} max={60} className="input" value={config.count}
                onChange={(e) => setConfig({ ...config, count: Number(e.target.value) })} /></label>
            <label>{L("Syllabus level","Syllabus level")}
              <select className="input" value={config.layer} onChange={(e) => setConfig({ ...config, layer: e.target.value as DppConfig["layer"] })}>
                <option value="bihar_board">Bihar Board (official)</option>
                <option value="ncert">NCERT</option>
                <option value="enrichment">Enrichment (separate label)</option>
              </select></label>
            <label className="flex items-end gap-2 pb-2">
              <input type="checkbox" checked={config.includeMcq}
                onChange={(e) => setConfig({ ...config, includeMcq: e.target.checked })} />
              {L("Include MCQ too (default off — pen-solve questions)","MCQ bhi rakho (default band — pen se solve wale sawal)")}</label>
          </div>
          <div>
            <p className="font-semibold">{L("Difficulty split (%) — total must be 100","Kothinai ka bantwara (%) — kul 100 hona chahiye")} ({L("now","abhi")} {Object.values(config.distribution).reduce((a, b) => a + b, 0)})</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-5">
              {([1, 2, 3, 4, 5] as Difficulty[]).map((d) => (
                <label key={d} className="text-sm">{DIFFICULTY_LABELS[d][lang]}
                  <input type="number" min={0} max={100} className="input" value={config.distribution[d]}
                    onChange={(e) => setConfig({ ...config, distribution: { ...config.distribution, [d]: Number(e.target.value) } })} /></label>
              ))}
            </div>
          </div>
          <button className="btn-gold sticky-action w-full py-4 text-lg" disabled={busy || !selChapters.length} onClick={generate}>
            {busy ? L("Building questions, checking…","Sawal ban rahe hain, check ho raha hai…") : L("Build DPP (with checking + duplicate check)","DPP banao (check + duplicate check ke saath)")}</button>
          <p className="text-sm text-slate-600">{L("Every question is approved only after syllabus, answer, solution and duplicate (exact / structural / semantic) checks. Old questions never repeat; if questions run short you get a clear message, never a silent repeat.","Har sawal syllabus, jawab, hal aur duplicate (exact / structural / semantic) check pass karke hi approved hoga. Purana sawal dobara nahi aayega; sawal kam padein to saaf message milega, chupke se repeat nahi hoga.")}</p>
        </section>
      )}

      {tab === "bank" && role === "teacher" && (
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
                        try { await setQuestionStatus(q.id, s); }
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

      {tab === "schedule" && role === "teacher" && (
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
            <button className="btn-ghost" onClick={generate}>{L("Prepare now (fill buffer)","Abhi taiyaar karo (buffer bharo)")}</button>
          </div>
          <p className="text-sm text-slate-600">{L('In production a backend cron does this (Supabase schedule_jobs + /api/schedule), not dependent on anyone being online. If questions run short the job is "failed_insufficient" — never a repeat.',"Production me ye kaam backend cron karega (Supabase schedule_jobs + /api/schedule), kisi ke online hone par nirbhar nahi rahega. Sawal kam padein to job \"failed_insufficient\" hoga — repeat nahi hoga.")}</p>
          {state.jobs.slice().reverse().slice(0, 40).map((j) => (
            <div key={j.id} className="flex flex-wrap justify-between gap-2 border-t pt-2">
              <span>{j.note} · {j.type}</span><span className="badge bg-slate-200">{j.status}</span>
            </div>
          ))}
        </section>
      )}

      {tab === "practice" && (
        <section className="space-y-3">
          {guest && <label className="block max-w-sm">{L("Student name","Student ka naam")}
            <input className="input" value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder={L("Write your name","Apna naam likho")} /></label>}
          {!(guest ? state.dpps : published).length && <p>{guest
            ? L('No DPP yet — first build one from "Build DPP", then practise here.',"Abhi koi DPP nahi bana hai — pehle \"DPP Banao\" se ek DPP banao, phir yahan practice hoga.")
            : L('No DPP published yet. When the teacher builds a DPP and presses "Publish", it will show here.',"Abhi koi DPP publish nahi hai. Teacher DPP banakar \"Publish karo\" dabayenge, tab yahan dikhega.")}</p>}
          {(guest ? state.dpps : published).map((dpp) => (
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

      {tab === "results" && (
        <section className="card space-y-2">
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
        </section>
      )}

      {tab === "print" && role === "teacher" && (
        <section className="space-y-3">
          <div className="card flex flex-wrap items-end gap-3">
            <label>{L("Which DPP?","Kaun sa DPP?")}
              <select className="input" value={printDpp?.id ?? ""} onChange={(e) => setPrintDppId(e.target.value)}>
                {state.dpps.map((d) => <option key={d.id} value={d.id}>{d.scheduledFor} — {d.title} ({d.questionIds.length} {L("questions","sawal")}){d.published ? L(" · published"," · publish") : ""}</option>)}
              </select></label>
            <button className="btn-ghost" onClick={() => setShowKey(!showKey)}>{showKey ? L("Show paper","Paper dikhao") : tr(lang, "answerKey")}</button>
            <button className="btn-primary" onClick={() => window.print()}>{L("Print / Make PDF","Print karo / PDF banao")}</button>
            {printDpp && <button className="btn-ghost" onClick={async () => {
              const next = !printDpp.published;
              update((s) => { s.dpps = s.dpps.map((d) => d.id === printDpp.id ? { ...d, published: next } : d); return s; });
              if (remote && session) {
                try { await setDppPublished(printDpp.id, next); }
                catch (err) { setMsg(L(`Publish state not saved: ${String(err)}`,`Publish save nahi hua: ${String(err)}`)); }
              }
            }}>
              {printDpp.published ? L("Unpublish","Publish hatao") : L("Publish for students","Students ke liye publish karo")}</button>}
          </div>
          {printDpp
            ? <PrintPaper title={printDpp.title} questions={printQuestions} answerKey={showKey} />
            : <p>{L('No DPP yet — build one from "Build DPP" first.',"Abhi koi DPP nahi bana hai — pehle \"DPP Banao\" se banao.")}</p>}
        </section>
      )}
      <footer className="mt-6 text-center text-sm text-slate-500">
        {L("Study Point, Akbarnagar · Questions are original, not copied from any book · Students never get the answer key with the DPP","Study Point, Akbarnagar · Sawal original hain, kisi kitab se copy nahi · Answer key students ko DPP ke saath nahi milti")}
      </footer>
      </main>
      {/* Desktop sidebar */}
      {<aside className="order-first sticky top-4 hidden h-fit w-64 shrink-0 lg:block">
        <div className="card space-y-1 p-3">
          {tabs.filter((t) => role === "teacher" || !t.teacherOnly).map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`nav-item ${tab === t.id ? "active" : ""}`}>
              <span aria-hidden className="text-lg">{t.icon}</span>{t.label}
            </button>
          ))}
          <div className="gold-rule mt-3" />
          <p className="px-2 pt-2 text-xs text-slate-500">Bihar Board + NCERT · {L("Hindi medium questions","Hindi medium sawal")}<br/>{L("Every question checked, never repeated","Har sawal check ke baad, repeat kabhi nahi")}</p>
        </div>
      </aside>}
      {/* Phone bottom navigation */}
      {<nav className="bottom-nav" aria-label="Main">
        {tabs.filter((t) => role === "teacher" || !t.teacherOnly).slice(0, 5).map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={tab === t.id ? "active" : ""}>
            <span aria-hidden className="text-lg leading-none">{t.icon}</span>{t.label.split(" ")[0]}
          </button>
        ))}
      </nav>}
    </div>
  );
}
