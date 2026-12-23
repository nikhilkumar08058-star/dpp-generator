import { db } from "./db";
import { scrubPrivateText } from "./privacyScrub";

// Feedback: anyone (guest, no login) can send; only a logged-in teacher can
// read the list (RLS in supabase/feedback.sql). Feedback never changes the
// website by itself — it is stored for the team to see and approve work on.

export type FeedbackType = "liked" | "problem" | "change";

export interface FeedbackInput {
  name: string;
  type: FeedbackType;
  message: string;
  page: string;
  chapter: string;
  level: string;
}

export interface FeedbackRow extends FeedbackInput {
  id: string;
  created_at: string;
  user_agent: string;
}

const QUEUE_KEY = "dpp-feedback-queue";

// Privacy pakki (Batch C, point 19): khabar/saar me kisi ka poora
// naam ya email kabhi na jaye — bhejne se pehle yahin saaf karo.
const scrubInput = (input: FeedbackInput): FeedbackInput => ({
  ...input,
  name: scrubPrivateText(input.name),
  message: scrubPrivateText(input.message),
  chapter: scrubPrivateText(input.chapter),
});

/** Save one feedback to Supabase. Works guest with the publishable key. */
export async function submitFeedback(rawInput: FeedbackInput): Promise<void> {
  const input = scrubInput(rawInput);
  const sb = db();
  if (!sb) throw new Error("Supabase configured nahi hai");
  const { error } = await sb.from("feedback").insert({
    name: input.name.slice(0, 100),
    type: input.type,
    message: input.message.slice(0, 2000),
    page: input.page.slice(0, 100),
    chapter: input.chapter.slice(0, 200),
    level: input.level.slice(0, 50),
    user_agent: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 500) : "",
  });
  if (error) throw new Error(error.message);
}

/**
 * Chat me bheji photo/screenshot Supabase Storage bucket `feedback-images`
 * me save karo (private bucket — guest sirf upload, teacher hi dekh sakta hai;
 * setup supabase/feedback_images.sql me hai). Return: bucket ke andar ka path,
 * jo summary line me likha jata hai. Fail ho to error — caller summary phir
 * bhi save karta hai, text kabhi nahi khota.
 */
export async function uploadFeedbackImage(blob: Blob): Promise<string> {
  const sb = db();
  if (!sb) throw new Error("Supabase configured nahi hai");
  const rand = Math.random().toString(36).slice(2, 10);
  const path = `${new Date().toISOString().slice(0, 10)}/${Date.now()}-${rand}.jpg`;
  const { error } = await sb.storage.from("feedback-images")
    .upload(path, blob, { contentType: "image/jpeg", upsert: false });
  if (error) throw new Error(error.message);
  return path;
}

/**
 * Purani rakhi photo/PDF file hatao — sirf tab jab sawal-figure
 * pakka nikal chuka ho aur backup le liya gaya ho (Manish 23 Dec
 * 2026). Teacher login chahiye; policy supabase/feedback_images.sql
 * me hai. Nayi Teaching photo/PDF ab upload hi nahi hoti.
 */
export async function deleteFeedbackImages(paths: string[]): Promise<number> {
  const clean = paths.map((p) => p.replace(/^feedback-images\//, "").trim()).filter(Boolean);
  if (!clean.length) return 0;
  const sb = db();
  if (!sb) throw new Error("Supabase configured nahi hai");
  const { data, error } = await sb.storage.from("feedback-images").remove(clean);
  if (error) throw new Error(error.message);
  return data?.length ?? 0;
}

/** Teacher only — RLS returns rows only when is_teacher(). */
export async function listFeedback(): Promise<FeedbackRow[]> {
  const sb = db();
  if (!sb) return [];
  const { data, error } = await sb
    .from("feedback")
    .select("id, created_at, name, type, message, page, chapter, level, user_agent")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);
  return (data ?? []) as FeedbackRow[];
}

interface QueuedFeedback extends FeedbackInput { queuedAt?: string; attempts?: number }

/** Fallback when Supabase save fails: keep it in this browser, never lose it. */
export function queueFeedbackLocally(rawInput: FeedbackInput): void {
  const input = scrubInput(rawInput);
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    const queue: QueuedFeedback[] = raw ? JSON.parse(raw) : [];
    // Wahi saar dobara queue me na ghuse.
    if (queue.some((q) => q.message === input.message && q.type === input.type)) return;
    queue.push({ ...input, queuedAt: new Date().toISOString(), attempts: 0 });
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue.slice(-50)));
  } catch { /* storage full/blocked — copy text is still shown to the user */ }
}

let flushing = false;
/**
 * Queue me atka saar dobara bhejo (23 Dec 2026 fix: pehle queue sirf
 * likhi jati thi, padhi kabhi nahi — ek baar fail matlab saar hamesha
 * ke liye user ke phone me pada). App khulte hi, har kuch minute me
 * aur net wapas aate hi ye chalega. Jo pahunch gaya woh queue se
 * hat jayega, jo phir fail hua woh agle koshish ke liye rahega.
 * Return: kitne saar pahunch gaye.
 */
export async function flushFeedbackQueue(): Promise<number> {
  if (flushing || typeof localStorage === "undefined") return 0;
  flushing = true;
  let sent = 0;
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    const queue: QueuedFeedback[] = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(queue) || !queue.length) return 0;
    const bache: QueuedFeedback[] = [];
    for (const item of queue.slice(-50)) {
      try {
        await submitFeedback(item);
        sent++;
      } catch {
        bache.push({ ...item, attempts: (item.attempts ?? 0) + 1 });
      }
    }
    try {
      if (bache.length) localStorage.setItem(QUEUE_KEY, JSON.stringify(bache));
      else localStorage.removeItem(QUEUE_KEY);
    } catch { /* ignore */ }
    return sent;
  } catch {
    return sent;
  } finally {
    flushing = false;
  }
}

/** WhatsApp-style plain text the user can copy and send on WhatsApp. */
export function feedbackCopyText(rawInput: FeedbackInput): string {
  const input = scrubInput(rawInput);
  const typeLabel = { liked: "Kya achha laga", problem: "Problem hai", change: "Change chahiye" }[input.type];
  return [
    "DPP Website Feedback",
    input.name ? `Naam: ${input.name}` : null,
    `Type: ${typeLabel}`,
    `Baat: ${input.message}`,
    input.chapter ? `Chapter: ${input.chapter}` : null,
    input.level ? `Level: ${input.level}` : null,
    input.page ? `Page: ${input.page}` : null,
  ].filter(Boolean).join("\n");
}
