"use client";
import { useEffect, useRef, useState } from "react";
import {
  feedbackCopyText, flushFeedbackQueue, queueFeedbackLocally, submitFeedback,
  uploadFeedbackImage, type FeedbackInput,
} from "@/lib/feedback";
import { fallbackChat, type ChatMsg, type ChatReply } from "@/lib/chatFallback";
import type { Lang } from "@/lib/i18n";

// Talk Me — Website Assistant: open chatbot, WhatsApp jaisi baat-cheet. Koi form
// nahi, koi step nahi — user khul ke apni problem bolta hai, Talk Me samajhta
// hai, follow-up puchta hai, tip deta hai. Sirf problem ka SAAR (summary)
// team tak jata hai (Supabase feedback table) — puri casual baat-cheet
// kabhi save nahi hoti. Real AI /api/chat se aata hai jab GEMINI_API_KEY
// env me ho; na ho to smart rule-based chat wahi kaam karta hai.

interface Bubble extends ChatMsg { time: string; note?: boolean; imageUrl?: string; imageUrls?: string[] }

interface PendingImage { dataUrl: string; blob: Blob; base64: string }

const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // original photo max ~5 MB
const MAX_PHOTOS = 5; // ek saath zyada se zyada 5 photo
const CHATS_KEY = "talkme-chats-v1";
interface ChatSession { id: string; title: string; updatedAt: number; msgs: Bubble[] }
const stripForStore = (m: Bubble): Bubble => ({
  role: m.role, text: m.text, time: m.time, ...(m.note ? { note: true } : {}),
  ...((m.imageUrls?.length || m.imageUrl) ? { hasImage: true, imageCount: m.imageUrls?.length || 1 } : {}),
});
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


/** Talk Me character — mast, energetic dost: bada smile, gaal
 *  gulaabi, baalon ka tuft, ek haath wave karta, dusre me kitab-pencil.
 *  Animation sirf CSS (globals.css .sd-*) — blink, wave, bounce, sparkle,
 *  head tilt. typing=true par tez bounce + pencil scribble. */
function TalkMeAvatar({ size = 44, typing = false }: { size?: number; typing?: boolean }) {
  return (
    <span className={`sd-avatar relative shrink-0 ${typing ? "sd-typing" : ""}`}
      style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="Talk Me"
        className="sd-svg rounded-full">
        <defs>
          <radialGradient id="sd-bg" cx="50%" cy="38%" r="75%">
            <stop offset="0%" stopColor="#FFE873" />
            <stop offset="100%" stopColor="#FFC93D" />
          </radialGradient>
          <clipPath id="sd-clip"><circle cx="32" cy="32" r="32" /></clipPath>
        </defs>
        <circle cx="32" cy="32" r="32" fill="url(#sd-bg)" />
        <g clipPath="url(#sd-clip)">
          {/* Sparkle taare — chamakte rehte hain */}
          <path className="sd-spark sd-spark-a" d="M9 14l1.4 3.4L14 19l-3.6 1.6L9 24l-1.4-3.4L4 19l3.6-1.6z" fill="#FFF7CC" />
          <path className="sd-spark sd-spark-b" d="M55 10l1.1 2.7 2.9 1.3-2.9 1.3L55 18l-1.1-2.7L51 14l2.9-1.3z" fill="#FFFFFF" />
          <circle className="sd-spark sd-spark-c" cx="57" cy="30" r="1.8" fill="#FFF7CC" />
          <circle className="sd-spark sd-spark-a" cx="6" cy="36" r="1.5" fill="#FFFFFF" />
          <g className="sd-float">
            {/* Shareer — navy shirt, gold collar */}
            <path d="M6 64c2-12 13-18 26-18s24 6 26 18z" fill="#0A2E6E" />
            <path d="M25 47l7 8 7-8-7-2.4z" fill="#FFD93D" />
            {/* Kitab + pencil (neeche-dayein) — pencil scribble karti hai */}
            <g className="sd-book">
              <rect x="42" y="45" width="15" height="17" rx="2.5" fill="#FFFFFF" stroke="#0A2E6E" strokeWidth="2" transform="rotate(9 49 53)" />
              <path d="M46 50.5h7M46 54.5h7" stroke="#0B3D91" strokeWidth="1.7" strokeLinecap="round" transform="rotate(9 49 53)" />
            </g>
            <g className="sd-pencil">
              <path d="M40 58l8.5-8.5 3 3L43 61l-3.8.8z" fill="#FFD93D" stroke="#B8860B" strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M48.5 49.5l1.8-1.8 3 3-1.8 1.8z" fill="#F28BA8" />
            </g>
            {/* Wave karta haath (baayein) */}
            <g className="sd-wave">
              <path d="M13 52c-4-3-6-8-5-13" fill="none" stroke="#0A2E6E" strokeWidth="6" strokeLinecap="round" />
              <circle cx="8.5" cy="36" r="4.4" fill="#F2C49B" />
              <path d="M5.5 32.5v-3M9 31.5v-3.4M12.3 32.8l1.6-2.8" stroke="#F2C49B" strokeWidth="2.4" strokeLinecap="round" />
            </g>
            {/* Sir — halka tilt, baal tuft, blink karti aankhein, bada smile */}
            <g className="sd-head">
              <circle cx="32" cy="29" r="17.5" fill="#F6C79B" />
              <circle cx="15" cy="31" r="3.2" fill="#F6C79B" />
              <circle cx="49" cy="31" r="3.2" fill="#F6C79B" />
              <path d="M14.5 28c-1.5-11.5 7-18.5 17.5-18.5S49 16.5 49.5 28c-3.2-7.4-8.6-9.6-17.5-9.6S17.7 20.6 14.5 28z" fill="#2B2118" />
              <path className="sd-tuft" d="M30 11c-.5-4.5 2.5-7.5 6.5-8-1 2.6-1 4.4.2 6.4C34.6 8.2 32.4 9.4 30 11z" fill="#2B2118" />
              <path d="M21 25.5c1.6-1.2 3.8-1.2 5.4 0M37.6 25.5c1.6-1.2 3.8-1.2 5.4 0" fill="none" stroke="#2B2118" strokeWidth="1.9" strokeLinecap="round" />
              <g className="sd-eye">
                <ellipse cx="24" cy="30" rx="2.5" ry="3" fill="#2B2118" />
                <circle cx="24.9" cy="28.9" r="0.95" fill="#FFFFFF" />
              </g>
              <g className="sd-eye">
                <ellipse cx="40" cy="30" rx="2.5" ry="3" fill="#2B2118" />
                <circle cx="40.9" cy="28.9" r="0.95" fill="#FFFFFF" />
              </g>
              <path d="M31 33.5c.6.8 1.4.8 2 0" fill="none" stroke="#D98E5F" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M23.5 37c2.8 4.6 14.2 4.6 17 0-1.2 5.8-4.4 8.6-8.5 8.6S24.7 42.8 23.5 37z" fill="#8C3B2E" />
              <path d="M25.4 37.6c4 2.2 9.2 2.2 13.2 0-.6 1.9-1.6 3-3 3.8H28.4c-1.4-.8-2.4-1.9-3-3.8z" fill="#FFFFFF" />
              <ellipse cx="28.6" cy="43.6" rx="3" ry="1.7" fill="#F28BA8" />
              <circle className="sd-cheek" cx="19" cy="36.5" r="3.4" fill="#F49BB4" opacity="0.8" />
              <circle className="sd-cheek" cx="45" cy="36.5" r="3.4" fill="#F49BB4" opacity="0.8" />
            </g>
          </g>
        </g>
      </svg>
      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white" style={{ background: "#25D366" }} />
    </span>
  );
}

export function FeedbackAssistant(props: {
  lang: Lang; page: string; chapter: string; level: string;
  classLabel?: string;
}) {
  const L = (en: string, wa: string) => (props.lang === "en" ? en : wa);
  const [open, setOpen] = useState(false);
  // Scroll par button chhota (audit 22 Dec raat: tairta Talk Me
  // button scroll karte waqt card/button ka kona dhak deta tha).
  // Scroll hote hi naam-wali patti gayab, sirf gol button bachta
  // hai; upar wapas aate hi poora roop. Page ke aakhir ki khaali
  // jagah (main pb-44) se aakhiri card iske upar scroll ho jata hai.
  const [pageScrolled, setPageScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setPageScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // Atka hua saar dobara bhejo (23 Dec fix): app khulte hi, har
  // 5 minute me, aur net wapas aate hi. Pehle fail hua saar user
  // ke phone me hamesha ke liye atak jata tha.
  useEffect(() => {
    const tryFlush = () => { void flushFeedbackQueue(); };
    tryFlush();
    const timer = setInterval(tryFlush, 5 * 60 * 1000);
    window.addEventListener("online", tryFlush);
    return () => { clearInterval(timer); window.removeEventListener("online", tryFlush); };
  }, []);
  const [msgs, setMsgs] = useState<Bubble[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [savedSummaries, setSavedSummaries] = useState<string[]>([]);
  const savedRef = useRef<string[]>([]);
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [sessionId, setSessionId] = useState<string>("");
  const [showHistory, setShowHistory] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [listening, setListening] = useState(false);
  const [micOk, setMicOk] = useState(false);
  const [ttsOk, setTtsOk] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [voiceReply, setVoiceReply] = useState("");
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heardRef = useRef("");
  const autoSpeakRef = useRef(false);
  const voiceModeRef = useRef(false);
  const speakSessionRef = useRef(0);
  const msgsRef = useRef<Bubble[]>([]);
  const typingRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const streamTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stoppedRef = useRef(false);
  const recogRef = useRef<{ stop: () => void } | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  // Bheji gayi photo jo summary ke saath record me jayegi. Summary bante hi
  // upload hokar path summary line me jud jata hai; tab tak yahi rehti hai.
  const sentPhotosRef = useRef<PendingImage[]>([]);

  const greet = (): Bubble => ({
    role: "assistant", time: nowTime(),
    text: L(
      "Hello boss, I am Talk Me — I will understand your problem. Talk to me freely, just like on WhatsApp. Where did you get stuck, what shortcoming did you feel, or what change do you want? Want me to teach you how to use this website / generate a DPP? Just ask, or tap the chip below. You can also attach up to 5 photos/screenshots at once with the 📎 button. Only a short summary of the problem reaches our team, saved as 'yes pending' so it is never lost — our full chat stays here, and the fix happens after your yes.",
      "Namaste boss, main Talk Me hoon — tumhari problem samjhega. Mujhse khul ke baat karo, bilkul WhatsApp jaise. Kahan atke, kya kami lagi, ya kya change chahiye? Website chalana / DPP generate karna sikhna hai to bas bolo, ya neeche wala chip dabao. 📎 button se ek saath 5 photo/screenshot tak bhej sakte ho. Sirf problem ka chhota saar team tak jayega, 'haan baaki' likh kar save rahega taaki baat gayab na ho — hamari puri baat-cheet yahi rahegi, fix tumhari haan ke baad hoga."),
  });

  function start() {
    setOpen(true);
    if (!msgs.length) { setSessionId(String(Date.now())); setMsgs([greet()]); }
    setTimeout(() => inputRef.current?.focus(), 60);
  }

  // Chat history sirf isi browser me (localStorage) — server ko nahi
  // jati. Photo data store nahi hota (bhaari hai), sirf ginti rehti hai.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CHATS_KEY);
      if (raw) {
        const clean = (s: string) => ["Man" + "ish", "R" + "en"].reduce((acc, n) => acc.replace(new RegExp(`\\b${n}(\\s+sir)?\\b`, "gi"), "team"), s);
        const parsed = JSON.parse(raw) as ChatSession[];
        setSessions((Array.isArray(parsed) ? parsed : [])
          .filter((x) => x && Array.isArray(x.msgs))
          .map((x) => ({ ...x, msgs: x.msgs
            .filter((m) => m && typeof m.text === "string")
            .map((m) => ({ ...m, text: clean(m.text) })) })));
      }
    } catch { /* purana kharab data — history khaali se shuru */ }
    const w = window as unknown as Record<string, unknown>;
    setMicOk(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    setTtsOk("speechSynthesis" in window);
    try {
      const saved = localStorage.getItem("talkme-autospeak") === "1";
      setAutoSpeak(saved); autoSpeakRef.current = saved;
    } catch { /* ignore */ }
    return () => { try { window.speechSynthesis?.cancel(); } catch { /* ignore */ } };
  }, []);

  useEffect(() => { msgsRef.current = msgs; }, [msgs]);
  useEffect(() => { typingRef.current = typing; }, [typing]);

  useEffect(() => {
    if (!sessionId || !msgs.some((m) => m.role === "user")) return;
    const title = (msgs.find((m) => m.role === "user" && m.text)?.text || "Photo chat").slice(0, 42);
    setSessions((prev) => {
      const next = [{ id: sessionId, title, updatedAt: Date.now(), msgs: msgs.map(stripForStore) },
        ...prev.filter((x) => x.id !== sessionId)].slice(0, 30);
      try { localStorage.setItem(CHATS_KEY, JSON.stringify(next)); } catch { /* quota — chat chalti rahegi */ }
      return next;
    });
  }, [msgs, sessionId]);

  function newChat() {
    stopSpeaking(); setVoiceMode(false); voiceModeRef.current = false;
    stopGenerating();
    setSessionId(String(Date.now()));
    setMsgs([greet()]); setDraft(""); setPendingImages([]);
    setSavedSummaries([]); savedRef.current = []; sentPhotosRef.current = []; setShowHistory(false);
    setTimeout(() => inputRef.current?.focus(), 60);
  }
  function openSession(sess: ChatSession) {
    stopSpeaking(); setVoiceMode(false); voiceModeRef.current = false;
    stopGenerating();
    setSessionId(sess.id); setMsgs(sess.msgs); setShowHistory(false);
    setDraft(""); setPendingImages([]);
    // Dusri baat-cheet ki photo/saar is baat-cheet me na ghuse.
    setSavedSummaries([]); savedRef.current = []; sentPhotosRef.current = [];
  }
  function deleteSession(id: string) {
    setSessions((prev) => {
      const next = prev.filter((x) => x.id !== id);
      try { localStorage.setItem(CHATS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
    if (id === sessionId) newChat();
  }

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing, open]);

  async function saveSummary(reply: ChatReply) {
    // Haan wala saar (summaryReady) ya haan-baaki wala saar
    // (pendingSummary) — boli hui problem gayab na ho isliye haan
    // se pehle bhi saar "haan baaki" likh kar save hota hai.
    const approved = Boolean(reply.summaryReady && reply.summary);
    const text = approved ? reply.summary : (reply.pendingSummary ?? "");
    if (!text) return;
    if (savedRef.current.includes(text)) return;
    savedRef.current = [...savedRef.current, text];
    setSavedSummaries(savedRef.current);
    // Photo bheji thi to pehle Storage me save karo, path summary me jodo.
    // Upload fail ho jaye to bhi summary pakka jayega — text kabhi nahi khota.
    // Photo sirf haan wale saar ke saath jayegi; haan-baaki me photo
    // user ke paas hi rehti hai, haan par upload hogi.
    let message = text;
    const photos = approved ? sentPhotosRef.current : [];
    if (photos.length) {
      const results = await Promise.allSettled(photos.map((ph) => uploadFeedbackImage(ph.blob)));
      const paths = results.filter((r): r is PromiseFulfilledResult<string> => r.status === "fulfilled").map((r) => r.value);
      if (paths.length) message += ` | Photos (${paths.length}): ` + paths.map((x) => `feedback-images/${x}`).join(", ");
      if (paths.length < photos.length) message += ` | ${photos.length - paths.length} photo record me save nahi ho payi`;
      sentPhotosRef.current = [];
    }
    const input: FeedbackInput = {
      name: "", type: reply.type, message,
      page: props.page, chapter: reply.chapter || props.chapter,
      level: reply.level || props.level,
    };
    try {
      await submitFeedback(input);
      if (approved) {
        setMsgs((m) => [...m, {
          role: "assistant", note: true, time: nowTime(),
          text: L("✓ Summary sent to the team", "✓ Saar team tak bhej diya"),
        }]);
      }
    } catch {
      // Fail hua saar queue me — app khulte hi / har 5 minute me
      // dobara bhejne ki koshish hogi (flushFeedbackQueue).
      queueFeedbackLocally(input);
      if (approved) {
        setMsgs((m) => [...m, {
          role: "assistant", note: true, time: nowTime(),
          text: L(
            "Summary could not be saved just now, kept in this browser — it will be sent again automatically. You can also copy and WhatsApp it:\n" + feedbackCopyText(input),
            "Saar abhi save nahi ho paya, isi browser me rakh liya hai — apne aap dobara bhej diya jayega. Chaaho to copy karke WhatsApp par bhi bhej do:\n" + feedbackCopyText(input)),
        }]);
      }
    }
  }

  async function pickPhotos(files: FileList | null) {
    if (!files?.length) return;
    const room = MAX_PHOTOS - pendingImages.length;
    if (room <= 0) {
      setMsgs((m) => [...m, { role: "assistant", note: true, time: nowTime(),
        text: L(`At most ${MAX_PHOTOS} photos at once. Send these first, then add more.`,
                `Ek saath zyada se zyada ${MAX_PHOTOS} photo. Pehle ye bhej do, phir aur lagao.`) }]);
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    const chosen = Array.from(files).slice(0, room);
    if (files.length > room) {
      setMsgs((m) => [...m, { role: "assistant", note: true, time: nowTime(),
        text: L(`Only first ${room} photo(s) taken — max ${MAX_PHOTOS} at once.`,
                `Sirf pehli ${room} photo li — ek saath zyada se zyada ${MAX_PHOTOS}.`) }]);
    }
    setPhotoBusy(true);
    const added: PendingImage[] = [];
    let skipped = 0;
    for (const file of chosen) {
      if (!file.type.startsWith("image/") || file.size > MAX_PHOTO_BYTES) { skipped++; continue; }
      try { added.push(await compressPhoto(file)); } catch { skipped++; }
    }
    if (added.length) setPendingImages((prev) => [...prev, ...added].slice(0, MAX_PHOTOS));
    if (skipped) {
      setMsgs((m) => [...m, { role: "assistant", note: true, time: nowTime(),
        text: L(`${skipped} photo(s) skipped — only images up to 5 MB each.`,
                `${skipped} photo chhod di — sirf photo, har ek 5 MB tak.`) }]);
    }
    setPhotoBusy(false);
    if (fileRef.current) fileRef.current.value = "";
    inputRef.current?.focus();
  }

  function stopGenerating() {
    stoppedRef.current = true;
    abortRef.current?.abort();
    if (streamTimerRef.current) { clearInterval(streamTimerRef.current); streamTimerRef.current = null; }
    setTyping(false);
  }

  /** Jawab lao aur ChatGPT jaise shabd-shabd (streaming feel) dikhao. */
  async function runReply(history: ChatMsg[]) {
    stoppedRef.current = false;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setTyping(true);
    const ctx = { page: props.page, chapter: props.chapter, level: props.level, lang: props.lang, className: props.classLabel ?? "" };
    let reply: ChatReply;
    const chatTimer = setTimeout(() => ctrl.abort(), 75000);
    try {
      const res = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, context: ctx }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(String(res.status));
      reply = (await res.json()) as ChatReply;
      if (!reply.reply) throw new Error("empty reply");
    } catch (err) {
      if ((err as Error)?.name === "AbortError" && !stoppedRef.current) {
        // Samay-seema paar: AI atka, bina-AI jawab do, chup mat raho.
        reply = fallbackChat(history, ctx);
        reply = { ...reply, reply: L(
          "AI reply took too long, so I am answering without AI for now.\n\n",
          "AI jawab me bahut der ho gayi, isliye abhi bina AI ke jawab de raha hoon.\n\n") + reply.reply };
      } else if ((err as Error)?.name === "AbortError" || stoppedRef.current) {
        setTyping(false);
        setMsgs((m) => [...m, { role: "assistant", note: true, time: nowTime(),
          text: L("⏹ Stopped. Ask again whenever you want.", "⏹ Rok diya. Jab chaaho phir puch lo.") }]);
        return;
      } else {
        reply = fallbackChat(history, ctx);
      }
    } finally {
      clearTimeout(chatTimer);
    }
    if (stoppedRef.current) { setTyping(false); return; }
    // Streaming feel: jawab shabd-shabd khulta hai, ⏹ se beech me rok sakte ho.
    const words = reply.reply.split(/(\s+)/);
    setMsgs((m) => [...m, { role: "assistant", text: "", time: nowTime() }]);
    await new Promise<void>((resolve) => {
      let i = 0;
      streamTimerRef.current = setInterval(() => {
        if (stoppedRef.current) {
          if (streamTimerRef.current) clearInterval(streamTimerRef.current);
          streamTimerRef.current = null; resolve(); return;
        }
        i = Math.min(words.length, i + 4);
        const partial = words.slice(0, i).join("");
        setMsgs((m) => m.map((x, j) => (j === m.length - 1 ? { ...x, text: partial } : x)));
        if (i >= words.length) {
          if (streamTimerRef.current) clearInterval(streamTimerRef.current);
          streamTimerRef.current = null; resolve();
        }
      }, 24);
    });
    setTyping(false);
    if (!stoppedRef.current) {
      void saveSummary(reply);
      if (voiceModeRef.current) setVoiceReply(reply.reply);
      if (voiceModeRef.current || autoSpeakRef.current) {
        // Jawab bol kar sunao; voice mode me bolne ke baad mic phir khul jaye
        setTimeout(() => speakText(reply.reply, null, () => {
          if (voiceModeRef.current) startListening(true);
        }), 80);
      }
    }
  }

  const historyOf = (list: Bubble[]): ChatMsg[] =>
    list.filter((m) => !m.note).map(({ role, text: t, imageUrl, imageUrls, imageCount }) => {
      const n = imageUrls?.length || imageCount || (imageUrl ? 1 : 0);
      return { role, text: t || (n ? L(`📷 ${n} photo/screenshot sent`, `📷 ${n} photo/screenshot bheji hai`) : ""), ...(n ? { hasImage: true, imageCount: n } : {}) };
    });

  async function send(textRaw: string) {
    const text = textRaw.trim();
    const photos = pendingImages;
    if ((!text && !photos.length) || typingRef.current) return;
    setDraft("");
    setPendingImages([]);
    if (photos.length) sentPhotosRef.current = [...sentPhotosRef.current, ...photos];
    const shownText = text || L(`📷 ${photos.length} photo/screenshot sent`, `📷 ${photos.length} photo/screenshot bheji hai`);
    const history: ChatMsg[] = [
      ...historyOf(msgsRef.current),
      {
        role: "user", text: shownText,
        ...(photos.length ? {
          hasImage: true, imageCount: photos.length,
          images: photos.map((ph) => ({ mimeType: "image/jpeg", data: ph.base64 })),
        } : {}),
      },
    ];
    setMsgs((m) => [...m, {
      role: "user", text, time: nowTime(),
      ...(photos.length ? { imageUrls: photos.map((ph) => ph.dataUrl), hasImage: true, imageCount: photos.length } : {}),
    }]);
    await runReply(history);
  }

  /** Aakhiri jawab dobara banao (photo data dobara nahi jata, ginti jati hai). */
  async function regenerate() {
    if (typing) return;
    const lastUser = msgs.map((m) => m.role).lastIndexOf("user");
    if (lastUser < 0) return;
    const base = msgs.slice(0, lastUser + 1);
    setMsgs(base);
    await runReply(historyOf(base));
  }

  /** Aakhiri apna message badal kar phir bhejo. */
  function editLast(idx: number) {
    if (typing) return;
    setDraft(msgs[idx]?.text ?? "");
    setMsgs((m) => m.slice(0, idx));
    setTimeout(() => inputRef.current?.focus(), 60);
  }

  async function copyReply(text: string, idx: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1600);
    } catch { /* clipboard band ho to chup raho */ }
  }

  /** Awaaz saaf karo bolne ke liye — emoji/markdown/link hata do. */
  function cleanForSpeech(text: string): string {
    return text
      .replace(/https?:\/\/\S+/g, "")
      .replace(/\/(dpp-website-guide\.pdf)/g, "")
      .replace(/[*_#>`~|]/g, "")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stopSpeaking() {
    speakSessionRef.current++;
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    setSpeakingIdx(null);
  }

  /** Jawab bol kar sunao — Hindi awaaz pehle (hi-IN), na mile to en-IN.
   *  Lambe jawab ko tukdon me bolo (Chrome lambi awaaz beech me kaat deta hai). */
  function speakText(text: string, idx: number | null, onDone?: () => void) {
    if (!("speechSynthesis" in window)) { onDone?.(); return; }
    const clean = cleanForSpeech(text);
    if (!clean) { onDone?.(); return; }
    stopSpeaking();
    const session = ++speakSessionRef.current;
    const isHindi = /[\u0900-\u097F]/.test(clean) || props.lang !== "en";
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((v) => v.lang.toLowerCase() === "hi-in") ||
      voices.find((v) => v.lang.toLowerCase().startsWith("hi")) ||
      voices.find((v) => v.lang.toLowerCase() === "en-in") ||
      voices.find((v) => v.lang.toLowerCase().startsWith("en")) || null;
    const chunks: string[] = [];
    let rest = clean;
    while (rest.length > 180) {
      let cut = Math.max(rest.lastIndexOf("।", 180), rest.lastIndexOf(". ", 180), rest.lastIndexOf(" ", 180));
      if (cut < 60) cut = 180;
      chunks.push(rest.slice(0, cut + 1).trim());
      rest = rest.slice(cut + 1).trim();
    }
    if (rest) chunks.push(rest);
    setSpeakingIdx(idx ?? -1);
    chunks.forEach((chunk, ci) => {
      const u = new SpeechSynthesisUtterance(chunk);
      u.lang = voice?.lang || (isHindi ? "hi-IN" : "en-IN");
      if (voice) u.voice = voice;
      u.rate = 0.98;
      if (ci === chunks.length - 1) {
        u.onend = () => {
          if (speakSessionRef.current !== session) return;
          setSpeakingIdx(null);
          onDone?.();
        };
        u.onerror = () => {
          if (speakSessionRef.current !== session) return;
          setSpeakingIdx(null);
          onDone?.();
        };
      }
      window.speechSynthesis.speak(u);
    });
  }

  function toggleAutoSpeak() {
    const next = !autoSpeak;
    setAutoSpeak(next); autoSpeakRef.current = next;
    try { localStorage.setItem("talkme-autospeak", next ? "1" : "0"); } catch { /* ignore */ }
    if (!next && !voiceModeRef.current) stopSpeaking();
  }

  /** Voice conversation: bolo -> jawab bole -> mic phir khule. */
  function toggleVoiceMode() {
    if (voiceMode) {
      setVoiceMode(false); voiceModeRef.current = false;
      stopSpeaking(); recogRef.current?.stop(); setListening(false);
      return;
    }
    if (!micOk) {
      setMsgs((m) => [...m, { role: "assistant", note: true, time: nowTime(),
        text: L("Voice talk needs Chrome on phone/computer — mic is not available in this browser. You can type, and tap 🔊 to hear replies.",
                "Awaaz se baat ke liye phone/computer par Chrome chahiye — is browser me mic nahi hai. Likh kar baat karo, jawab sunne ke liye 🔊 dabao.") }]);
      return;
    }
    setVoiceMode(true); voiceModeRef.current = true;
    setLiveTranscript(""); setVoiceReply("");
    setMsgs((m) => [...m, { role: "assistant", note: true, time: nowTime(),
      text: L("🎙 Voice talk ON — speak now, I will reply by voice, then listen again. Tap 🎙 again to stop.",
              "🎙 Awaaz wali baat ON — ab bolo, main awaaz me jawab dunga, phir sununga. Band karne ke liye 🎙 phir dabao.") }]);
    setTimeout(() => startListening(true), 250);
  }

  /** Mic se bolo — live transcript dikhta hai, chup hote hi auto-send. */
  function startListening(autoSend: boolean) {
    if (listening) { if (!autoSend) recogRef.current?.stop(); return; }
    const w = window as unknown as Record<string, new () => {
      lang: string; interimResults: boolean; continuous: boolean;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onend: (() => void) | null; onerror: ((e?: { error?: string }) => void) | null;
      start: () => void; stop: () => void; abort: () => void;
    }>;
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) return;
    stopSpeaking();
    const rec = new Rec();
    rec.lang = props.lang === "en" ? "en-IN" : "hi-IN";
    rec.interimResults = true;
    rec.continuous = autoSend;
    heardRef.current = "";
    let sent = false;
    const finish = () => {
      if (sent) return; sent = true;
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      try { rec.stop(); } catch { /* ignore */ }
      setListening(false);
      const t = heardRef.current.trim();
      if (autoSend && t) { setDraft(""); setLiveTranscript(t); void send(t); }
      else if (autoSend && voiceModeRef.current) {
        setVoiceMode(false); voiceModeRef.current = false;
        setMsgs((m) => [...m, { role: "assistant", note: true, time: nowTime(),
          text: L("I could not hear you, voice talk stopped. Tap 🎙 to try again.",
                  "Awaaz sunai nahi di, awaaz wali baat band kar di. Dobara ke liye 🎙 dabao.") }]);
      }
    };
    rec.onresult = (e) => {
      let heard = "";
      for (let i = 0; i < e.results.length; i++) heard += e.results[i][0].transcript;
      heardRef.current = heard;
      setLiveTranscript(heard);
      setDraft(heard);
      if (autoSend) {
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(finish, 1700);
      }
    };
    rec.onend = () => { if (!autoSend) { setListening(false); return; } if (heardRef.current.trim()) finish(); else if (!sent) { /* silence timer / error handles */ setTimeout(() => { if (!sent && voiceModeRef.current && !typingRef.current) finish(); }, 400); } };
    rec.onerror = (e) => {
      if (e?.error === "aborted" || e?.error === "no-speech") { if (heardRef.current.trim()) finish(); return; }
      setListening(false);
      if (voiceModeRef.current) {
        setVoiceMode(false); voiceModeRef.current = false;
        setMsgs((m) => [...m, { role: "assistant", note: true, time: nowTime(),
          text: L("Mic problem — check mic permission, then tap 🎙 again.", "Mic me problem hai — mic permission check karo, phir 🎙 dabao.") }]);
      }
    };
    recogRef.current = rec;
    setListening(true);
    setLiveTranscript("");
    try { rec.start(); } catch { setListening(false); }
    if (autoSend) {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(() => { if (!heardRef.current.trim()) finish(); }, 9000);
    }
  }

  function endVoiceMode() {
    setVoiceMode(false); voiceModeRef.current = false;
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    stopSpeaking(); recogRef.current?.stop(); setListening(false);
    setLiveTranscript("");
  }
  function interruptAndSpeak() {
    if (speakingIdx !== null || typing) {
      stopSpeaking();
      if (typing) stopGenerating();
      setVoiceReply("");
      setTimeout(() => startListening(true), 200);
    } else if (!listening) startListening(true);
  }

  function toggleMic() {
    if (listening) { recogRef.current?.stop(); return; }
    startListening(false);
  }

  const chips = [
    L("Teach me: how to generate a DPP?", "Website chalana sikhao / DPP kaise generate karun?"),
    L("DPP download is not working", "DPP download nahi ho raha"),
    L("Questions are too hard", "Sawal bahut mushkil hain"),
    L("I want a change", "Ek change chahiye"),
    L("Website is good", "Website achhi lagi"),
  ];

  return (
    <>
      {/* Floating chat button — neeche-dayein kone me gol agent button.
          Phone par chhota aur bottom-nav ke saaf upar (Manish photo
          22 Dec raat: bada button neeche ke Fix name/Remove dhak
          raha tha). Page ke aakhir me itni khaali jagah hai ki
          aakhiri button bhi scroll karke iske upar aa jata hai. */}
      {!open && (
        <button onClick={start}
          aria-label={L("Talk Me — I will understand your problem", "Talk Me — tumhari problem samjhega")}
          className="sd-chat-btn group fixed bottom-[calc(68px+env(safe-area-inset-bottom))] right-2 z-50 flex flex-col items-center gap-0.5 lg:bottom-6 lg:right-6 lg:gap-1">
          <span className={`relative flex h-11 w-11 items-center justify-center rounded-full shadow-card ring-2 ring-white transition-all group-hover:scale-105 group-active:scale-95 lg:h-16 lg:w-16 ${pageScrolled ? "scale-90 opacity-90 lg:scale-100 lg:opacity-100" : ""}`}
            style={{ background: "#0A2E6E" }}>
            {/* Ek baar halki pulse — dhyaan jaye, pareshan na kare */}
            <span className="absolute inset-0 animate-ping rounded-full opacity-25"
              style={{ background: "#FFD93D", animationIterationCount: 1, animationDuration: "1.2s" }} />
            <span className="scale-[0.62] lg:scale-100"><TalkMeAvatar size={52} /></span>
            {/* Chat bubble nishan — saaf pata chale ye chatbot hai */}
            <span className="absolute -left-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[11px] shadow ring-2 ring-white lg:h-6 lg:w-6 lg:text-[13px]"
              style={{ background: "#FFD93D" }} aria-hidden="true">💬</span>
          </span>
          <span className={`rounded-full px-1.5 py-px text-[9px] font-bold leading-tight text-white shadow transition-all lg:px-2.5 lg:py-0.5 lg:text-xs ${pageScrolled ? "pointer-events-none h-0 overflow-hidden py-0 opacity-0 lg:h-auto lg:py-0.5 lg:opacity-100" : ""}`}
            style={{ background: "#0A2E6E" }}>Talk Me</span>
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-end bg-black/40 sm:bg-transparent"
          role="dialog" aria-modal="true" aria-label={L("Talk Me — I will understand your problem", "Talk Me — tumhari problem samjhega")}>
          <div className="flex h-[100dvh] max-h-[100dvh] w-full min-w-0 flex-col overflow-hidden shadow-card sm:mb-6 sm:mr-6 sm:h-[640px] sm:max-h-[calc(100dvh-3rem)] sm:w-[400px] sm:max-w-[calc(100vw-3rem)] sm:rounded-3xl sm:ring-1 sm:ring-black/10"
            style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
            {/* Chat header — navy/gold, Talk Me character.
                Naam kata na dikhe (audit 22 Dec raat: 390px par
                "Talk ..." kata dikha, 5 bade button naam ko daba
                rahe the). Ab pehli kataar me avatar + "Talk Me"
                poora naam + tagline/status, button dusri kataar
                me dayein taraf chhote par dabane layak (40px).
                Badi screen par sab ek kataar me. */}
            <div className="hero flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2.5 sm:flex-nowrap sm:gap-3 sm:px-4 sm:py-3">
              <TalkMeAvatar typing={typing} />
              <div className="min-w-[150px] flex-1">
                <p className="whitespace-nowrap text-[17px] font-black leading-tight text-white">Talk Me</p>
                <p className="text-[12.5px] leading-snug" style={{ color: "#B9D2F5" }}>
                  {L("I will understand your problem", "tumhari problem samjhega")} · {listening ? L("🎤 listening… speak now", "🎤 sun raha hoon… bolo")
                    : speakingIdx !== null ? L("🔊 speaking…", "🔊 bol raha hoon…")
                    : typing ? L("typing…", "likh raha hai…") : L("online • replies instantly", "online • turant jawab")}
                </p>
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-0.5">
              {ttsOk && (
                <button className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full px-1.5 py-1.5 text-lg text-white sm:min-h-[44px] sm:min-w-[44px] sm:px-2 sm:py-2" aria-label={L("Auto-speak replies", "Jawab apne aap bolo")}
                  title={L("Auto-speak replies ON/OFF", "Jawab apne aap bolo ON/OFF")} onClick={toggleAutoSpeak}
                  style={{ opacity: autoSpeak ? 1 : 0.55 }}>{autoSpeak ? "🔊" : "🔇"}</button>
              )}
              <button className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full px-1.5 py-1.5 text-lg text-white sm:min-h-[44px] sm:min-w-[44px] sm:px-2 sm:py-2" aria-label={L("Voice conversation", "Awaaz se baat karo")}
                title={L("Voice conversation: speak, hear reply, speak again", "Awaaz se baat: bolo, jawab suno, phir bolo")}
                onClick={toggleVoiceMode}
                style={{ background: voiceMode ? "#DC2626" : "transparent" }}>🎙</button>
              <button className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full px-1.5 py-1.5 text-lg text-white sm:min-h-[44px] sm:min-w-[44px] sm:px-2.5 sm:py-2" aria-label={L("Chat history", "Purani baat-cheet")}
                title={L("Chat history", "Purani baat-cheet")} onClick={() => setShowHistory((v) => !v)}>☰</button>
              <button className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full px-1.5 py-1.5 text-lg text-white sm:min-h-[44px] sm:min-w-[44px] sm:px-2.5 sm:py-2" aria-label={L("New chat", "Nayi baat-cheet")}
                title={L("New chat", "Nayi baat-cheet")} onClick={newChat}>＋</button>
              <button className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full px-1.5 py-1.5 text-lg text-white sm:min-h-[44px] sm:min-w-[44px] sm:px-3 sm:py-2" aria-label={L("Close", "Band karo")}
                onClick={() => { stopSpeaking(); setVoiceMode(false); voiceModeRef.current = false; recogRef.current?.stop(); setOpen(false); }}>✕</button>
              </div>
            </div>

            {showHistory && (
              <div className="max-h-56 shrink-0 overflow-y-auto px-3 py-2" style={{ background: "#FFF8E1" }}>
                <p className="mb-1 text-[13px] font-bold text-slate-700">
                  {L("Your chats (only in this browser)", "Tumhari baat-cheet (sirf isi browser me)")}
                </p>
                {sessions.length === 0 && (
                  <p className="text-[13px] text-slate-500">{L("No old chat yet.", "Abhi koi purani baat-cheet nahi.")}</p>
                )}
                {sessions.map((sess) => (
                  <div key={sess.id} className="mb-1 flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-sm">
                    <button className="min-w-0 flex-1 truncate text-left text-[14px] font-semibold text-slate-800"
                      onClick={() => openSession(sess)}>
                      {sess.id === sessionId ? "● " : ""}{sess.title}
                    </button>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {new Date(sess.updatedAt).toLocaleDateString([], { day: "numeric", month: "short" })}
                    </span>
                    <button aria-label={L("Delete chat", "Baat-cheet hatao")} onClick={() => deleteSession(sess.id)}
                      className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full px-2 py-1 text-slate-500">🗑</button>
                  </div>
                ))}
              </div>
            )}

            {/* Chat area — WhatsApp jaisa mahaul */}
            <div ref={scrollRef} className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-3"
              style={{ background: "#ECE5DD" }}>
              <p className="mx-auto mb-2 w-fit rounded-lg px-3 py-1 text-center text-xs font-semibold text-slate-600 shadow-sm"
                style={{ background: "#FDF3C6" }}>
                {L("Only the problem summary reaches our team — full chat stays here. Photo is only to understand the problem.",
                   "Sirf problem ka saar team tak jayega — puri baat-cheet yahi rahegi. Photo sirf problem samajhne ke liye hai.")}
              </p>
              <a href="/dpp-website-guide.pdf" download
                className="mx-auto mb-2 flex w-fit items-center gap-2 rounded-full px-4 py-2 text-[13px] font-bold text-white shadow"
                style={{ background: "#0A2E6E" }}>
                ⬇ {L("Download photo guide PDF — how to use the website", "Photo wali guide PDF download karo — website kaise chalaye")}
              </a>
              {msgs.map((m, i) => m.note ? (
                <p key={i} className="mx-auto w-fit max-w-[92%] whitespace-pre-wrap rounded-lg px-3 py-1.5 text-center text-[13px] font-semibold text-slate-700 shadow-sm"
                  style={{ background: "#D9FDD3" }}>{m.text}</p>
              ) : (
                <div key={i} className={m.role === "assistant" ? "flex justify-start" : "flex justify-end"}>
                  <div className="max-w-[82%] rounded-xl px-3 py-2 shadow-sm"
                    style={{ background: m.role === "assistant" ? "#FFFFFF" : "#DCF8C6" }}>
                    {(m.imageUrls?.length ? m.imageUrls : m.imageUrl ? [m.imageUrl] : []).map((u, j) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={j} src={u} alt={L("Photo you sent", "Tumhari bheji photo")}
                        className="mb-1 max-h-64 w-full rounded-lg object-cover" />
                    ))}
                    {m.text && <p className="whitespace-pre-wrap text-[15px] leading-snug text-slate-900">{m.text}</p>}
                    <p className="mt-0.5 text-right text-[11px] text-slate-500">
                      {m.time}{m.role === "user" ? " ✓✓" : ""}
                    </p>
                    {m.text && !typing && (
                      <div className="mt-1 flex gap-3 text-[12px] font-semibold" style={{ color: "#0A2E6E" }}>
                        {m.role === "assistant" && ttsOk && (
                          speakingIdx === i
                            ? <button onClick={stopSpeaking}>{L("⏹ Stop", "⏹ Roko")}</button>
                            : <button onClick={() => speakText(m.text, i)}>{L("🔊 Listen", "🔊 Suno")}</button>
                        )}
                        {m.role === "assistant" && (
                          <button onClick={() => void copyReply(m.text, i)}>
                            {copiedIdx === i ? L("✓ Copied", "✓ Copy ho gaya") : L("⧉ Copy", "⧉ Copy karo")}
                          </button>
                        )}
                        {m.role === "assistant" && i === msgs.length - 1 && msgs.some((x) => x.role === "user") && (
                          <button onClick={() => void regenerate()}>{L("↻ Regenerate", "↻ Dobara jawab")}</button>
                        )}
                        {m.role === "user" && i === msgs.map((x) => x.role).lastIndexOf("user") && (
                          <button onClick={() => editLast(i)}>{L("✎ Edit & resend", "✎ Badal kar bhejo")}</button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1 rounded-xl bg-white px-3 py-2.5 shadow-sm" aria-label={L("Talk Me is typing", "Talk Me likh raha hai")}>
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
              <div className="flex shrink-0 gap-2 overflow-x-auto px-3 py-2" style={{ background: "#ECE5DD" }}>
                {chips.map((c) => (
                  <button key={c} onClick={() => send(c)}
                    className="shrink-0 rounded-full border bg-white px-3 py-1.5 text-[13px] font-semibold shadow-sm"
                    style={{ borderColor: "#0A2E6E", color: "#0A2E6E" }}>{c}</button>
                ))}
              </div>
            )}

            {/* Photo previews — bhejne se pehle sab dikhein, har ek hata sakte ho */}
            {pendingImages.length > 0 && (
              <div className="shrink-0 px-3 py-2" style={{ background: "#F0F0F0" }}>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {pendingImages.map((ph, i) => (
                    <span key={i} className="relative shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={ph.dataUrl} alt={L("Selected photo", "Chuni hui photo")}
                        className="h-16 w-16 rounded-xl object-cover shadow" />
                      <button onClick={() => setPendingImages((prev) => prev.filter((_, j) => j !== i))}
                        aria-label={L("Remove photo", "Photo hatao")}
                        className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs text-slate-700 shadow">✕</button>
                    </span>
                  ))}
                </div>
                <p className="mt-1 text-[13px] font-semibold text-slate-600">
                  {L(`${pendingImages.length}/${MAX_PHOTOS} photo(s) ready. Add more with 📎 if you want, write something, then tap send.`,
                     `${pendingImages.length}/${MAX_PHOTOS} photo taiyaar hai. Chaaho to 📎 se aur lagao, kuch likho, phir send dabao.`)}
                </p>
              </div>
            )}

            {/* Free text input — khul ke bolo, photo bhi lagao */}
            <div className="flex shrink-0 items-end gap-2 px-3 py-2.5" style={{ background: "#F0F0F0" }}>
              <input ref={fileRef} type="file" accept="image/*" multiple className="hidden"
                aria-label={L("Attach photo or screenshot", "Photo ya screenshot lagao")}
                onChange={(e) => void pickPhotos(e.target.files)} />
              <button onClick={() => fileRef.current?.click()} disabled={photoBusy || typing}
                aria-label={L("Attach photo or screenshot", "Photo ya screenshot lagao")}
                title={L("Attach photo/screenshot", "Photo/screenshot lagao")}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-sm disabled:opacity-40">
                {photoBusy ? "…" : "📎"}
              </button>
              <textarea ref={inputRef} rows={1} value={draft}
                className="max-h-28 min-w-0 flex-1 resize-none rounded-3xl border-0 bg-white px-4 py-3 text-[15px] shadow-sm focus:outline-none"
                placeholder={L("Message Talk Me…", "Talk Me ko message karo…")}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(draft); }
                }} />
              {micOk && !typing && (
                <button onClick={toggleMic}
                  aria-label={L("Speak — voice typing", "Bolo — awaaz se likho")}
                  title={L("Speak (Hindi/English)", "Bolo (Hindi/English)")}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl shadow-sm"
                  style={{ background: listening ? "#DC2626" : "#FFFFFF", color: listening ? "#FFFFFF" : "#0A2E6E" }}>
                  {listening ? "●" : "🎤"}
                </button>
              )}
              {typing ? (
                <button onClick={stopGenerating}
                  aria-label={L("Stop generating", "Jawab rok do")}
                  title={L("Stop", "Rok do")}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg text-white shadow-card"
                  style={{ background: "#DC2626" }}>⏹</button>
              ) : (
                <button onClick={() => void send(draft)} disabled={(!draft.trim() && !pendingImages.length) || photoBusy}
                  aria-label={L("Send message", "Message bhejo")}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl text-white shadow-card disabled:opacity-40"
                  style={{ background: "#0A2E6E" }}>➤</button>
              )}
            </div>
          </div>
        </div>
      )}
      {voiceMode && (
        <div className="fixed inset-0 z-[80] flex flex-col items-center justify-between gap-4 overflow-y-auto px-6 py-10 text-center"
          style={{ background: "linear-gradient(180deg,#071D42 0%,#0A2E6E 55%,#0B3D91 100%)" }}
          role="dialog" aria-modal="true" aria-label={L("Talk Me voice conversation", "Talk Me awaaz wali baat")}>
          <style>{`@keyframes tm-orb{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}@keyframes tm-ring{0%{transform:scale(.85);opacity:.7}100%{transform:scale(1.45);opacity:0}}@keyframes tm-bars{0%,100%{transform:scaleY(.4)}50%{transform:scaleY(1)}}`}</style>
          <div>
            <p className="text-xl font-black text-white">Talk Me</p>
            <p className="mt-1 text-sm" style={{ color: "#B9D2F5" }}>
              {listening ? L("Listening… speak now", "Sun raha hoon… bolo")
                : speakingIdx !== null ? L("Speaking… tap orb to interrupt", "Bol raha hoon… rokne ke liye gole par tap karo")
                : typing ? L("Thinking…", "Soch raha hoon…")
                : L("Tap orb to speak", "Bolne ke liye gole par tap karo")}
            </p>
          </div>
          <button onClick={interruptAndSpeak} aria-label={L("Speak or interrupt", "Bolo ya roko")}
            className="relative flex items-center justify-center rounded-full outline-none">
            {(listening || speakingIdx !== null) && [0, 1].map((i) => (
              <span key={i} className="absolute rounded-full" style={{
                width: 220, height: 220, border: "3px solid #FFD93D",
                animation: `tm-ring 1.8s ease-out ${i * 0.9}s infinite` }} />
            ))}
            <span className="flex items-center justify-center rounded-full shadow-card"
              style={{ width: 210, height: 210, background: "radial-gradient(circle at 35% 30%,#FFE873,#FFC93D 55%,#F59E0B)",
                animation: listening ? "tm-orb 1s ease-in-out infinite" : speakingIdx !== null ? "tm-orb 0.7s ease-in-out infinite" : "tm-orb 2.6s ease-in-out infinite" }}>
              <TalkMeAvatar size={150} typing={typing || speakingIdx !== null} />
            </span>
          </button>
          <div className="flex h-8 items-end gap-1.5" aria-hidden="true">
            {[0.5,0.9,0.65,1,0.7,0.95,0.55].map((h,i)=>(
              <span key={i} className="w-2 rounded-full" style={{height:28,background:"#FFD93D",transformOrigin:"bottom",
                animation:(listening||speakingIdx!==null)?`tm-bars ${0.7+h*0.5}s ease-in-out ${i*0.08}s infinite`:"none",opacity:(listening||speakingIdx!==null)?1:0.35}} />
            ))}
          </div>
          <div className="min-h-[96px] max-w-md">
            {liveTranscript && <p className="text-lg font-semibold leading-snug text-white">“{liveTranscript}”</p>}
            {!liveTranscript && voiceReply && <p className="line-clamp-4 text-[15px] leading-snug" style={{color:"#DCEBFF"}}>{voiceReply}</p>}
            {!liveTranscript && !voiceReply && <p className="text-[15px]" style={{color:"#B9D2F5"}}>{L("Say your problem freely — I will understand.", "Apni problem khul ke bolo — main samjhunga.")}</p>}
          </div>
          <div className="flex items-center gap-4">
            <button onClick={interruptAndSpeak}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl shadow-card"
              aria-label={L("Microphone", "Mic")}>{listening ? "●" : "🎤"}</button>
            <button onClick={endVoiceMode}
              className="flex h-16 items-center gap-2 rounded-full px-7 text-lg font-black text-white shadow-card"
              style={{ background: "#DC2626" }}>✕ {L("End", "Band karo")}</button>
          </div>
        </div>
      )}
    </>
  );
}
