"use client";
import { useEffect, useRef, useState } from "react";
import {
  feedbackCopyText, queueFeedbackLocally, submitFeedback,
  type FeedbackInput, type FeedbackType,
} from "@/lib/feedback";
import type { Lang } from "@/lib/i18n";

// Website Assistant: chat-style feedback. It talks step by step, gives a
// helpful tip based on keywords, then saves the FULL conversation to the
// feedback table for Ren/Manish. It never claims it changed the website —
// change happens only after Manish's approval. Rule-based (no AI API key,
// no paid API), English / WhatsApp Hindi.

interface Msg { from: "bot" | "user"; text: string }
type Step = "type" | "detail" | "context" | "name" | "summary" | "sending" | "done" | "fallback";

export function FeedbackAssistant(props: {
  lang: Lang; page: string; chapter: string; level: string;
}) {
  const L = (en: string, wa: string) => (props.lang === "en" ? en : wa);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("type");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [type, setType] = useState<FeedbackType>("problem");
  const [detail, setDetail] = useState("");
  const [name, setName] = useState("");
  const [draft, setDraft] = useState("");
  const [fallbackText, setFallbackText] = useState("");
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const greet = () => L(
    "Hello! I am the Website Assistant. Tell me — where did you get stuck, or what shortcoming did you feel in this website? Your words will reach Ren and Manish sir directly.",
    "Namaste! Main Website Assistant hoon. Batao — kahan atke, ya website me kya kami lagi? Tumhari baat seedha Ren aur Manish sir tak pahunchegi.");

  function start() {
    setOpen(true);
    if (!msgs.length) { setMsgs([{ from: "bot", text: greet() }]); setStep("type"); }
  }
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, open]);

  const bot = (text: string) => setMsgs((m) => [...m, { from: "bot", text }]);
  const user = (text: string) => setMsgs((m) => [...m, { from: "user", text }]);

  function tipFor(text: string): string {
    const t = text.toLowerCase();
    if (/download|pdf|file nahi|save nahi/.test(t)) return L(
      "Tip: after Generate, the green \"Your DPP is ready\" banner comes with the Download DPP PDF button. If the PDF does not download inside WhatsApp, copy the link and open it in Chrome.",
      "Tip: Generate ke baad hara \"Your DPP is ready\" aata hai, wahi Download DPP PDF button hai. WhatsApp ke andar PDF download na ho to link copy karke Chrome me kholo.");
    if (/login|sign|account|password/.test(t)) return L(
      "Tip: login is not needed at all — the website works fully without it. Login only saves your record permanently.",
      "Tip: login ki zaroorat hi nahi hai — bina login website puri chalti hai. Login sirf record hamesha bachane ke liye hai.");
    if (/mushkil|hard|tough|kathin|difficult/.test(t)) return L(
      "Tip: try the Basic level for easier questions, or Medium for board level. Advance is the toughest.",
      "Tip: aasan sawal ke liye Basic level try karo, board level ke liye Medium. Advance sabse mushkil hai.");
    if (/aasan|easy|halka|simple/.test(t)) return L(
      "Tip: try Advance or Mixed level — those have thinking questions: reverse, find-the-mistake and pattern/logic.",
      "Tip: Advance ya Mixed level try karo — unme soch wale sawal hain: ulta sawal, galti pakdo, pattern/logic.");
    if (/repeat|dobara|wahi sawal|same/.test(t)) return L(
      "Note: the register records every question, so the same question should never repeat in the year. If you saw a repeat, your report will help fix it.",
      "Note: register me har sawal likha rehta hai, wahi sawal saal bhar repeat nahi hona chahiye. Repeat dikha hai to tumhari baat se hi theek hoga.");
    if (/chapter|topic|nahi hai|missing|constructions/.test(t)) return L(
      "Note: all 14 NCERT chapters are in the list. Constructions is Bihar Board only, so it is not in the DPP list yet.",
      "Note: NCERT ke saare 14 chapter list me hain. Constructions sirf Bihar Board me hai, isliye DPP list me abhi nahi hai.");
    if (/generate|ban nahi|nahi ban|button|kaam nahi|chal nahi/.test(t)) return L(
      "Tip: tap a level (Basic/Medium/Advance/Mixed) in front of the chapter, then tap Generate DPP. The ready banner and Download button come right after.",
      "Tip: chapter ke saamne level (Basic/Medium/Advance/Mixed) dabao, phir Generate DPP dabao. Ready wala hara banner aur Download button turant aayega.");
    return L(
      "Understood, I have noted it down exactly as you said.",
      "Samajh gaya, tumhari baat bilkul waise hi likh li hai jaise tumne boli.");
  }

  function chooseType(t: FeedbackType, label: string) {
    setType(t); user(label);
    bot(t === "liked"
      ? L("Great! What did you like the most? Write in your own words.",
          "Bahut badhiya! Sabse achha kya laga? Apne shabdon me likho.")
      : t === "change"
        ? L("Tell me, what change do you want? Write freely — what should become better, and how?",
            "Batao, kya change chahiye? Khul kar likho — kya behtar hona chahiye aur kaise?")
        : L("Tell me the problem in your own words — where exactly did you get stuck?",
            "Problem apne shabdon me batao — exactly kahan atke?"));
    setStep("detail");
  }

  function sendDetail() {
    const text = draft.trim(); if (!text) return;
    setDraft(""); setDetail(text); user(text);
    bot(tipFor(text));
    bot(L(
      `You are on page "${props.page}", chapter "${props.chapter}", level "${props.level}". Is your feedback about this same chapter/level?`,
      `Tum abhi "${props.page}" page par ho, chapter "${props.chapter}", level "${props.level}". Kya tumhari baat isi chapter/level ki hai?`));
    setStep("context");
  }

  function answerContext(same: boolean) {
    user(same ? L("Yes, same chapter/level","Haan, yahi chapter/level") : L("No, it is general","Nahi, aam baat hai"));
    bot(L("Last thing — your name? (optional, you can skip)",
          "Aakhiri baat — tumhara naam? (na batao to bhi chalega, skip kar sakte ho)"));
    setStep("name");
  }

  function answerName(value: string) {
    setName(value);
    if (value) user(value); else user(L("Skip","Skip"));
    const typeLabel = { liked: L("Liked","Achha laga"), problem: L("Problem","Problem"), change: L("Change wanted","Change chahiye") }[type];
    bot(L(
      `Summary: [${typeLabel}] ${detail} (Page: ${props.page}, Chapter: ${props.chapter}, Level: ${props.level}${value ? `, Name: ${value}` : ""}). Shall I send this to Ren and Manish sir?`,
      `Saar ye raha: [${typeLabel}] ${detail} (Page: ${props.page}, Chapter: ${props.chapter}, Level: ${props.level}${value ? `, Naam: ${value}` : ""}). Ye baat Ren aur Manish sir ko bhej dun?`));
    setStep("summary");
  }

  async function sendAll() {
    user(L("Yes, send it","Haan, bhej do"));
    setStep("sending");
    const transcript = msgs.map((m) => `${m.from === "bot" ? "Assistant" : "User"}: ${m.text}`).join("\n");
    const input: FeedbackInput = {
      name, type, page: props.page, chapter: props.chapter, level: props.level,
      message: `${detail}\n\n--- Puri baat-cheet / Full conversation ---\n${transcript}`,
    };
    try {
      await submitFeedback(input);
      bot(L(
        "Thank you! Your words have reached Ren. I cannot change the website myself — the change will happen after Manish sir's approval, and your feedback is saved in the record.",
        "Dhanyavaad! Tumhari baat Ren tak pahunch gayi. Main khud website nahi badal sakta — change Manish sir ki haan ke baad hoga, aur tumhari baat record me save ho gayi hai."));
      setStep("done");
    } catch {
      queueFeedbackLocally(input);
      setFallbackText(feedbackCopyText({ ...input, message: detail }));
      bot(L(
        "Sorry, the message could not be saved right now. It is kept in this browser — please copy the text below and send it on WhatsApp so it still reaches Ren.",
        "Maaf karo, baat abhi save nahi ho payi. Isi browser me rakh li hai — neeche wala text copy karke WhatsApp par bhej do, taaki baat Ren tak pahunch jaye."));
      setStep("fallback");
    }
  }

  function reset() {
    setMsgs([{ from: "bot", text: greet() }]);
    setStep("type"); setDetail(""); setName(""); setDraft(""); setFallbackText(""); setCopied(false);
  }

  return (
    <>
      <button onClick={start} aria-label={L("Feedback — tell us","Feedback — apni baat batao")}
        className="btn-gold fixed bottom-[150px] right-3 z-50 rounded-full px-4 py-3 text-base shadow-card lg:bottom-6 lg:right-6">
        ✉ {L("Feedback","Apni baat batao")}
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 sm:items-center" role="dialog" aria-modal="true"
          aria-label={L("Website Assistant","Website Assistant")}>
          <div className="flex max-h-[92vh] w-full max-w-md flex-col rounded-t-3xl bg-white shadow-card sm:rounded-3xl">
            <div className="hero flex items-center justify-between rounded-t-3xl px-5 py-4">
              <div>
                <p className="text-lg font-black text-white">{L("Website Assistant","Website Assistant")}</p>
                <p className="text-sm text-blue-100">{L("Tell us the shortcoming — it reaches Ren","Kami batao — baat Ren tak jayegi")}</p>
              </div>
              <button className="btn-ghost px-3 py-2" aria-label={L("Close","Band karo")} onClick={() => setOpen(false)}>✕</button>
            </div>
            <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
              {msgs.map((m, i) => (
                <div key={i} className={m.from === "bot" ? "flex justify-start" : "flex justify-end"}>
                  <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-[15px] ${
                    m.from === "bot" ? "bg-brand-light text-brand-dark" : "bg-brand text-white"}`}>{m.text}</p>
                </div>
              ))}
              {step === "fallback" && fallbackText && (
                <div className="space-y-2">
                  <textarea className="input" rows={6} readOnly value={fallbackText} />
                  <button className="btn-primary w-full py-3" onClick={async () => {
                    try { await navigator.clipboard.writeText(fallbackText); setCopied(true); } catch { /* user can long-press copy */ }
                  }}>{copied ? L("Copied ✓","Copy ho gaya ✓") : L("Copy text","Text copy karo")}</button>
                </div>
              )}
            </div>
            <div className="border-t px-4 py-3" style={{ borderColor: "#DCE6F5" }}>
              {step === "type" && (
                <div className="flex flex-wrap gap-2">
                  <button className="btn-ghost flex-1 py-3" onClick={() => chooseType("problem", L("Problem hai","Problem hai"))}>{L("Problem","Problem hai")}</button>
                  <button className="btn-ghost flex-1 py-3" onClick={() => chooseType("change", L("Change chahiye","Change chahiye"))}>{L("Change wanted","Change chahiye")}</button>
                  <button className="btn-ghost flex-1 py-3" onClick={() => chooseType("liked", L("Achha laga","Achha laga"))}>{L("Liked it","Achha laga")}</button>
                </div>
              )}
              {step === "detail" && (
                <div className="flex gap-2">
                  <textarea className="input flex-1" rows={2} value={draft} autoFocus
                    placeholder={L("Write here in your own words…","Yahan apne shabdon me likho…")}
                    onChange={(e) => setDraft(e.target.value)} />
                  <button className="btn-gold shrink-0 px-4" disabled={!draft.trim()} onClick={sendDetail}>{L("Send","Bhejo")}</button>
                </div>
              )}
              {step === "context" && (
                <div className="flex gap-2">
                  <button className="btn-primary flex-1 py-3" onClick={() => answerContext(true)}>{L("Yes, same","Haan, yahi")}</button>
                  <button className="btn-ghost flex-1 py-3" onClick={() => answerContext(false)}>{L("No, general","Nahi, aam baat")}</button>
                </div>
              )}
              {step === "name" && (
                <div className="flex gap-2">
                  <input className="input flex-1" value={draft} autoFocus
                    placeholder={L("Your name (optional)","Tumhara naam (optional)")}
                    onChange={(e) => setDraft(e.target.value)} />
                  <button className="btn-gold shrink-0 px-4" onClick={() => { const v = draft.trim(); setDraft(""); answerName(v); }}>
                    {draft.trim() ? L("Send","Bhejo") : L("Skip","Skip")}</button>
                </div>
              )}
              {step === "summary" && (
                <div className="flex gap-2">
                  <button className="btn-gold flex-1 py-3 text-lg" onClick={sendAll}>{L("Yes, send it","Haan, bhej do")}</button>
                  <button className="btn-ghost flex-1 py-3" onClick={reset}>{L("Start again","Dobara shuru")}</button>
                </div>
              )}
              {step === "sending" && <p className="py-2 text-center font-semibold text-brand">{L("Sending…","Bhej raha hoon…")}</p>}
              {(step === "done" || step === "fallback") && (
                <div className="flex gap-2">
                  <button className="btn-primary flex-1 py-3" onClick={() => setOpen(false)}>{L("Close","Band karo")}</button>
                  <button className="btn-ghost flex-1 py-3" onClick={reset}>{L("Say one more thing","Ek baat aur")}</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
