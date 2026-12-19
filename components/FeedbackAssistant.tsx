"use client";
import { useEffect, useRef, useState } from "react";
import {
  feedbackCopyText, queueFeedbackLocally, submitFeedback, uploadFeedbackImage,
  type FeedbackInput,
} from "@/lib/feedback";
import { fallbackChat, type ChatMsg, type ChatReply } from "@/lib/chatFallback";
import type { Lang } from "@/lib/i18n";

// Study Dost — Website Assistant: open chatbot, WhatsApp jaisi baat-cheet. Koi form
// nahi, koi step nahi — user khul ke apni problem bolta hai, Study Dost samajhta
// hai, follow-up puchta hai, tip deta hai. Sirf problem ka SAAR (summary)
// Ren/Manish tak jata hai (Supabase feedback table) — puri casual baat-cheet
// kabhi save nahi hoti. Real AI /api/chat se aata hai jab GEMINI_API_KEY
// env me ho; na ho to smart rule-based chat wahi kaam karta hai.

interface Bubble extends ChatMsg { time: string; note?: boolean; imageUrl?: string }

interface PendingImage { dataUrl: string; blob: Blob; base64: string }

const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // original photo max ~5 MB
const MAX_PHOTO_PX = 1280; // compress karke itna bada rakho, JPEG

/** Photo ko browser me hi chhota karo — upload/AI dono tez, data bhi bache. */
async function compressPhoto(file: File): Promise<PendingImage> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("photo khuli nahi"));
      el.src = url;
    });
    const scale = Math.min(1, MAX_PHOTO_PX / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const cx = canvas.getContext("2d");
    if (!cx) throw new Error("canvas nahi mila");
    cx.fillStyle = "#FFFFFF"; // PNG ki transparent jagah safed ho jaye
    cx.fillRect(0, 0, canvas.width, canvas.height);
    cx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("photo bani nahi"))), "image/jpeg", 0.82));
    return { dataUrl, blob, base64: dataUrl.split(",")[1] ?? "" };
  } finally {
    URL.revokeObjectURL(url);
  }
}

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
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  // Bheji gayi photo jo summary ke saath record me jayegi. Summary bante hi
  // upload hokar path summary line me jud jata hai; tab tak yahi rehti hai.
  const sentPhotoRef = useRef<PendingImage | null>(null);

  const greet = (): Bubble => ({
    role: "assistant", time: nowTime(),
    text: L(
      "Hello boss, I am Study Dost — the website one. Talk to me freely, just like on WhatsApp. Where did you get stuck, what shortcoming did you feel, or what change do you want? You can also attach a photo/screenshot with the 📎 button. Only a short summary of the problem will reach Ren and Manish sir — our full chat stays here.",
      "Namaste boss, main Study Dost hoon — website wala. Mujhse khul ke baat karo, bilkul WhatsApp jaise. Kahan atke, kya kami lagi, ya kya change chahiye? 📎 button se photo/screenshot bhi bhej sakte ho. Sirf problem ka chhota saar Ren aur Manish sir tak jayega — hamari puri baat-cheet yahi rahegi."),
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
    // Photo bheji thi to pehle Storage me save karo, path summary me jodo.
    // Upload fail ho jaye to bhi summary pakka jayega — text kabhi nahi khota.
    let message = reply.summary;
    const photo = sentPhotoRef.current;
    if (photo) {
      try {
        const path = await uploadFeedbackImage(photo.blob);
        message += ` | Photo: feedback-images/${path}`;
      } catch {
        message += " | Photo chat me bheji thi, record me save nahi ho payi";
      }
      sentPhotoRef.current = null;
    }
    const input: FeedbackInput = {
      name: "", type: reply.type, message,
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

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMsgs((m) => [...m, { role: "assistant", note: true, time: nowTime(),
        text: L("Only a photo/screenshot can be attached.", "Sirf photo/screenshot hi lag sakti hai.") }]);
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setMsgs((m) => [...m, { role: "assistant", note: true, time: nowTime(),
        text: L("Photo is too big (over 5 MB). Please send a smaller screenshot.",
                "Photo bahut badi hai (5 MB se zyada). Chhota screenshot bhejo.") }]);
      return;
    }
    setPhotoBusy(true);
    try {
      setPendingImage(await compressPhoto(file));
      inputRef.current?.focus();
    } catch {
      setMsgs((m) => [...m, { role: "assistant", note: true, time: nowTime(),
        text: L("That photo could not be opened. Try another screenshot.",
                "Woh photo khuli nahi. Dusra screenshot try karo.") }]);
    } finally {
      setPhotoBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function send(textRaw: string) {
    const text = textRaw.trim();
    const photo = pendingImage;
    if ((!text && !photo) || typing) return;
    setDraft("");
    setPendingImage(null);
    if (photo) sentPhotoRef.current = photo;
    const shownText = text || L("📷 Photo/screenshot bheji hai", "📷 Photo/screenshot bheji hai");
    const history: ChatMsg[] = [
      ...msgs.filter((m) => !m.note).map(({ role, text: t, imageUrl }) => ({
        role, text: t, ...(imageUrl ? { hasImage: true } : {}),
      })),
      {
        role: "user", text: shownText,
        ...(photo ? { hasImage: true, image: { mimeType: "image/jpeg", data: photo.base64 } } : {}),
      },
    ];
    setMsgs((m) => [...m, {
      role: "user", text, time: nowTime(),
      ...(photo ? { imageUrl: photo.dataUrl, hasImage: true } : {}),
    }]);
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
      {/* Floating chat button — neeche-dayein kone me gol agent button.
          Phone par bottom-nav ke upar rehta hai, content nahi dhakta. */}
      {!open && (
        <button onClick={start}
          aria-label={L("Talk to Study Dost — Website Assistant", "Study Dost se baat karo — Website Assistant")}
          className="group fixed bottom-[84px] right-4 z-50 flex flex-col items-center gap-1 lg:bottom-6 lg:right-6">
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full shadow-card ring-2 ring-white transition-transform group-hover:scale-105 group-active:scale-95"
            style={{ background: "#0A2E6E" }}>
            {/* Ek baar halki pulse — dhyaan jaye, pareshan na kare */}
            <span className="absolute inset-0 animate-ping rounded-full opacity-25"
              style={{ background: "#FFD93D", animationIterationCount: 1, animationDuration: "1.2s" }} />
            <StudyDostAvatar size={52} />
            {/* Chat bubble nishan — saaf pata chale ye chatbot hai */}
            <span className="absolute -left-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full text-[13px] shadow ring-2 ring-white"
              style={{ background: "#FFD93D" }} aria-hidden="true">💬</span>
          </span>
          <span className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white shadow"
            style={{ background: "#0A2E6E" }}>Study Dost</span>
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-end bg-black/40 sm:bg-transparent"
          role="dialog" aria-modal="true" aria-label="Study Dost — Website Assistant">
          <div className="flex h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl shadow-card sm:mb-6 sm:mr-6 sm:h-[640px] sm:max-h-[calc(100dvh-3rem)] sm:w-[400px] sm:rounded-3xl sm:ring-1 sm:ring-black/10">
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
                {L("Only the problem summary reaches Ren — full chat stays here. Photo is only to understand the problem; its summary goes to Ren/Manish sir.",
                   "Sirf problem ka saar Ren tak jayega — puri baat-cheet yahi rahegi. Photo sirf problem samajhne ke liye hai, saar Ren/Manish sir tak jayega.")}
              </p>
              {msgs.map((m, i) => m.note ? (
                <p key={i} className="mx-auto w-fit max-w-[92%] whitespace-pre-wrap rounded-lg px-3 py-1.5 text-center text-[13px] font-semibold text-slate-700 shadow-sm"
                  style={{ background: "#D9FDD3" }}>{m.text}</p>
              ) : (
                <div key={i} className={m.role === "assistant" ? "flex justify-start" : "flex justify-end"}>
                  <div className="max-w-[82%] rounded-xl px-3 py-2 shadow-sm"
                    style={{ background: m.role === "assistant" ? "#FFFFFF" : "#DCF8C6" }}>
                    {m.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.imageUrl} alt={L("Photo you sent", "Tumhari bheji photo")}
                        className="mb-1 max-h-64 w-full rounded-lg object-cover" />
                    )}
                    {m.text && <p className="whitespace-pre-wrap text-[15px] leading-snug text-slate-900">{m.text}</p>}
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

            {/* Photo preview — bhejne se pehle dikhe, hata bhi sakte ho */}
            {pendingImage && (
              <div className="flex items-center gap-3 px-3 py-2" style={{ background: "#F0F0F0" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pendingImage.dataUrl} alt={L("Selected photo", "Chuni hui photo")}
                  className="h-16 w-16 rounded-xl object-cover shadow" />
                <p className="min-w-0 flex-1 text-[13px] font-semibold text-slate-600">
                  {L("Photo ready. Write something with it if you want, then tap send. Photo is only to understand the problem.",
                     "Photo taiyaar hai. Chaaho to saath me kuch likho, phir send dabao. Photo sirf problem samajhne ke liye hai.")}
                </p>
                <button onClick={() => setPendingImage(null)}
                  aria-label={L("Remove photo", "Photo hatao")}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-600 shadow">✕</button>
              </div>
            )}

            {/* Free text input — khul ke bolo, photo bhi lagao */}
            <div className="flex items-end gap-2 px-3 py-2.5" style={{ background: "#F0F0F0" }}>
              <input ref={fileRef} type="file" accept="image/*" className="hidden"
                aria-label={L("Attach photo or screenshot", "Photo ya screenshot lagao")}
                onChange={(e) => void pickPhoto(e.target.files?.[0])} />
              <button onClick={() => fileRef.current?.click()} disabled={photoBusy || typing}
                aria-label={L("Attach photo or screenshot", "Photo ya screenshot lagao")}
                title={L("Attach photo/screenshot", "Photo/screenshot lagao")}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-sm disabled:opacity-40">
                {photoBusy ? "…" : "📎"}
              </button>
              <textarea ref={inputRef} rows={1} value={draft}
                className="max-h-28 flex-1 resize-none rounded-3xl border-0 bg-white px-4 py-3 text-[15px] shadow-sm focus:outline-none"
                placeholder={L("Message Study Dost…", "Study Dost ko message karo…")}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(draft); }
                }} />
              <button onClick={() => void send(draft)} disabled={(!draft.trim() && !pendingImage) || typing || photoBusy}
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
