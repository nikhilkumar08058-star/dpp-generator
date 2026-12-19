"use client";
import { useEffect, useRef, useState } from "react";
import {
  feedbackCopyText, queueFeedbackLocally, submitFeedback, type FeedbackInput,
} from "@/lib/feedback";
import { fallbackChat, type ChatMsg, type ChatReply } from "@/lib/chatFallback";
import type { Lang } from "@/lib/i18n";

// Study Dost — Website Assistant: open chatbot, WhatsApp jaisi baat-cheet. Koi form
// nahi, koi step nahi — user khul ke apni problem bolta hai, Study Dost samajhta
// hai, follow-up puchta hai, tip deta hai. Sirf problem ka SAAR (summary)
// Ren/Manish tak jata hai (Supabase feedback table) — puri casual baat-cheet
// kabhi save nahi hoti. Real AI /api/chat se aata hai jab GEMINI_API_KEY
// env me ho; na ho to smart rule-based chat wahi kaam karta hai.

interface Bubble extends ChatMsg { time: string; note?: boolean }

const nowTime = () =>
  new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });


/** Study Dost character — dost jaisa teacher chehra, navy/gold. */
function StudyDostAvatar({ size = 44 }: { size?: number }) {
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="Study Dost"
        className="rounded-full" style={{ background: "#FFD93D" }}>
        <path d="M8 64c2-11 12-16 24-16s22 5 24 16z" fill="#0A2E6E" />
        <path d="M26 49l6 7 6-7-6-2z" fill="#FFD93D" />
        <circle cx="32" cy="30" r="17" fill="#F2C49B" />
        <path d="M15 29c-1-11 7-18 17-18s18 7 17 18c-3-7-8-9-17-9s-14 2-17 9z" fill="#2B2118" />
        <circle cx="25.5" cy="31" r="2.1" fill="#2B2118" />
        <circle cx="38.5" cy="31" r="2.1" fill="#2B2118" />
        <path d="M25 38c2.5 3 11.5 3 14 0" fill="none" stroke="#2B2118" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="20.5" cy="36" r="2.6" fill="#F0A868" opacity="0.75" />
        <circle cx="43.5" cy="36" r="2.6" fill="#F0A868" opacity="0.75" />
        <rect x="44" y="46" width="13" height="15" rx="2" fill="#FFFFFF" stroke="#0A2E6E" strokeWidth="2" transform="rotate(8 50 53)" />
        <path d="M47 51h7M47 55h7" stroke="#0A2E6E" strokeWidth="1.6" strokeLinecap="round" transform="rotate(8 50 53)" />
      </svg>
      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white" style={{ background: "#25D366" }} />
    </span>
  );
}

export function FeedbackAssistant(props: {
  lang: Lang; page: string; chapter: string; level: string;
}) {
  const L = (en: string, wa: string) => (props.lang === "en" ? en : wa);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Bubble[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [savedSummaries, setSavedSummaries] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const greet = (): Bubble => ({
    role: "assistant", time: nowTime(),
    text: L(
      "Hello boss, I am Study Dost — the website one. Talk to me freely, just like on WhatsApp. Where did you get stuck, what shortcoming did you feel, or what change do you want? Only a short summary of the problem will reach Ren and Manish sir — our full chat stays here.",
      "Namaste boss, main Study Dost hoon — website wala. Mujhse khul ke baat karo, bilkul WhatsApp jaise. Kahan atke, kya kami lagi, ya kya change chahiye? Sirf problem ka chhota saar Ren aur Manish sir tak jayega — hamari puri baat-cheet yahi rahegi."),
  });

  function start() {
    setOpen(true);
    if (!msgs.length) setMsgs([greet()]);
    setTimeout(() => inputRef.current?.focus(), 60);
  }

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing, open]);

  async function saveSummary(reply: ChatReply) {
    if (!reply.summaryReady || !reply.summary) return;
    if (savedSummaries.includes(reply.summary)) return;
    setSavedSummaries((s) => [...s, reply.summary]);
    const input: FeedbackInput = {
      name: "", type: reply.type, message: reply.summary,
      page: props.page, chapter: reply.chapter || props.chapter,
      level: reply.level || props.level,
    };
    try {
      await submitFeedback(input);
      setMsgs((m) => [...m, {
        role: "assistant", note: true, time: nowTime(),
        text: L("✓ Summary sent to Ren", "✓ Saar Ren ko bhej diya"),
      }]);
    } catch {
      queueFeedbackLocally(input);
      setMsgs((m) => [...m, {
        role: "assistant", note: true, time: nowTime(),
        text: L(
          "Summary could not be saved just now, kept in this browser. Please copy and WhatsApp it:\n" + feedbackCopyText(input),
          "Saar abhi save nahi ho paya, isi browser me rakh liya hai. Copy karke WhatsApp par bhej do:\n" + feedbackCopyText(input)),
      }]);
    }
  }

  async function send(textRaw: string) {
    const text = textRaw.trim();
    if (!text || typing) return;
    setDraft("");
    const history: ChatMsg[] = [
      ...msgs.filter((m) => !m.note).map(({ role, text: t }) => ({ role, text: t })),
      { role: "user", text },
    ];
    setMsgs((m) => [...m, { role: "user", text, time: nowTime() }]);
    setTyping(true);
    const ctx = { page: props.page, chapter: props.chapter, level: props.level, lang: props.lang };
    let reply: ChatReply;
    try {
      const res = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, context: ctx }),
      });
      if (!res.ok) throw new Error(String(res.status));
      reply = (await res.json()) as ChatReply;
      if (!reply.reply) throw new Error("empty reply");
    } catch {
      // Server tak baat na pahunche to bhi chat rukegi nahi.
      reply = fallbackChat(history, ctx);
    }
    // Thoda sa typing wala ehsaas, dost ki tarah soch kar jawab.
    await new Promise((r) => setTimeout(r, 450));
    setTyping(false);
    setMsgs((m) => [...m, { role: "assistant", text: reply.reply, time: nowTime() }]);
    void saveSummary(reply);
  }

  const chips = [
    L("DPP download is not working", "DPP download nahi ho raha"),
    L("Questions are too hard", "Sawal bahut mushkil hain"),
    L("I want a change", "Ek change chahiye"),
    L("Website is good", "Website achhi lagi"),
  ];

  return (
    <>
      {/* Floating round chat button — Study Dost character ke saath */}
      <button onClick={start} aria-label={L("Talk to Study Dost — Website Assistant", "Study Dost se baat karo — Website Assistant")}
        className="fixed bottom-[150px] right-3 z-50 flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 shadow-card lg:bottom-6 lg:right-6"
        style={{ background: "#0A2E6E" }}>
        <StudyDostAvatar />
        <span className="text-left leading-tight">
          <span className="block text-[15px] font-bold text-white">{L("Talk to Study Dost", "Study Dost se baat karo")}</span>
          <span className="block text-xs" style={{ color: "#B9D2F5" }}>{L("Website Assistant", "Website Assistant")}</span>
        </span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 sm:items-center"
          role="dialog" aria-modal="true" aria-label="Study Dost — Website Assistant">
          <div className="flex h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl shadow-card sm:h-[640px] sm:max-h-[92dvh] sm:rounded-3xl">
            {/* Chat header — navy/gold, Study Dost character */}
            <div className="hero flex items-center gap-3 px-4 py-3">
              <StudyDostAvatar />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[17px] font-black text-white">Study Dost — Website Assistant</p>
                <p className="text-[13px]" style={{ color: "#B9D2F5" }}>
                  {typing ? L("typing…", "likh raha hai…") : L("online • replies instantly", "online • turant jawab")}
                </p>
              </div>
              <button className="rounded-full px-3 py-2 text-lg text-white" aria-label={L("Close", "Band karo")}
                onClick={() => setOpen(false)}>✕</button>
            </div>

            {/* Chat area — WhatsApp jaisa mahaul */}
            <div ref={scrollRef} className="flex-1 space-y-1.5 overflow-y-auto px-3 py-3"
              style={{ background: "#ECE5DD" }}>
              <p className="mx-auto mb-2 w-fit rounded-lg px-3 py-1 text-center text-xs font-semibold text-slate-600 shadow-sm"
                style={{ background: "#FDF3C6" }}>
                {L("Only the problem summary reaches Ren — full chat stays here",
                   "Sirf problem ka saar Ren tak jayega — puri baat-cheet yahi rahegi")}
              </p>
              {msgs.map((m, i) => m.note ? (
                <p key={i} className="mx-auto w-fit max-w-[92%] whitespace-pre-wrap rounded-lg px-3 py-1.5 text-center text-[13px] font-semibold text-slate-700 shadow-sm"
                  style={{ background: "#D9FDD3" }}>{m.text}</p>
              ) : (
                <div key={i} className={m.role === "assistant" ? "flex justify-start" : "flex justify-end"}>
                  <div className="max-w-[82%] rounded-xl px-3 py-2 shadow-sm"
                    style={{ background: m.role === "assistant" ? "#FFFFFF" : "#DCF8C6" }}>
                    <p className="whitespace-pre-wrap text-[15px] leading-snug text-slate-900">{m.text}</p>
                    <p className="mt-0.5 text-right text-[11px] text-slate-500">
                      {m.time}{m.role === "user" ? " ✓✓" : ""}
                    </p>
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1 rounded-xl bg-white px-3 py-2.5 shadow-sm" aria-label={L("Study Dost is typing", "Study Dost likh raha hai")}>
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-slate-400"
                        style={{ animationDelay: `${d * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick chips — sirf shuruaat ke liye, form nahi */}
            {msgs.filter((m) => m.role === "user").length === 0 && (
              <div className="flex gap-2 overflow-x-auto px-3 py-2" style={{ background: "#ECE5DD" }}>
                {chips.map((c) => (
                  <button key={c} onClick={() => send(c)}
                    className="shrink-0 rounded-full border bg-white px-3 py-1.5 text-[13px] font-semibold shadow-sm"
                    style={{ borderColor: "#0A2E6E", color: "#0A2E6E" }}>{c}</button>
                ))}
              </div>
            )}

            {/* Free text input — khul ke bolo */}
            <div className="flex items-end gap-2 px-3 py-2.5" style={{ background: "#F0F0F0" }}>
              <textarea ref={inputRef} rows={1} value={draft}
                className="max-h-28 flex-1 resize-none rounded-3xl border-0 bg-white px-4 py-3 text-[15px] shadow-sm focus:outline-none"
                placeholder={L("Message Study Dost…", "Study Dost ko message karo…")}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(draft); }
                }} />
              <button onClick={() => void send(draft)} disabled={!draft.trim() || typing}
                aria-label={L("Send message", "Message bhejo")}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl text-white shadow-card disabled:opacity-40"
                style={{ background: "#0A2E6E" }}>➤</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
