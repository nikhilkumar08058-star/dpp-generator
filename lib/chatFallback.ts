// Smart rule-based open chat — used when GEMINI_API_KEY is not set (and as
// a safety net if the AI call fails). It talks freely like a dost/partner, asks a
// follow-up to understand the problem deeply, and only when the problem is
// clear does it produce a short SUMMARY. Only that summary is saved for
// the team — casual baat-cheet is never stored.

import type { FeedbackType } from "./feedback";
import { scrubBhai } from "./aiGuard";
import { scrubPrivateText } from "./privacyScrub";

export interface ChatImage { mimeType: string; data: string } // base64, no data: prefix
export interface ChatMsg {
  role: "user" | "assistant"; text: string;
  /** Photo/screenshot attached (ChatGPT jaise). Server Gemini vision ko bhejta
   *  hai; fallback sirf hasImage dekh kar acknowledge karta hai. */
  image?: ChatImage;
  /** Ek saath bheji gayi kai photo (max 5) — Talk Me sab dekhta hai. */
  images?: ChatImage[];
  imageCount?: number;
  hasImage?: boolean;
}
export interface ChatContext { page: string; chapter: string; level: string; lang: string; className?: string }
export interface ChatReply {
  reply: string;
  summaryReady: boolean;
  summary: string;
  /** Haan se pehle save hone wala saar ("[Haan baaki] ...") — boli hui
   *  problem gayab na ho isliye team ke paas pehle hi save ho jata hai.
   *  Fix tabhi hoga jab user haan bole; ye sirf baat bachana hai. */
  pendingSummary?: string;
  type: FeedbackType;
  chapter: string;
  level: string;
}

const CHAPTERS = [
  "Real Numbers", "Polynomials", "Pair of Linear Equations", "Quadratic Equations",
  "Arithmetic Progressions", "Triangles", "Coordinate Geometry",
  "Introduction to Trigonometry", "Applications of Trigonometry", "Circles",
  "Areas Related to Circles", "Surface Areas and Volumes", "Statistics",
  "Probability", "Constructions",
];
const CHAPTER_HINTS: [RegExp, string][] = [
  [/real number|vastavik/i, "Real Numbers"],
  [/polynomial|bahupad/i, "Polynomials"],
  [/linear|rekhik/i, "Pair of Linear Equations"],
  [/quadratic|dwighat/i, "Quadratic Equations"],
  [/arithmetic progression|\bap\b|samantar/i, "Arithmetic Progressions"],
  [/triangle|tribhuj/i, "Triangles"],
  [/coordinate|nirdeshank/i, "Coordinate Geometry"],
  [/trigonometry|trikonmiti|height.*distance|unchai/i, "Introduction to Trigonometry"],
  [/circles? area|vritt.*kshetra/i, "Areas Related to Circles"],
  [/circles?|vritt/i, "Circles"],
  [/surface|volume|aayatan|kshetrafal/i, "Surface Areas and Volumes"],
  [/statistics|sankhyiki|mean|median|mode/i, "Statistics"],
  [/probability|prayikta/i, "Probability"],
  [/construction|rachna/i, "Constructions"],
];

function isRomanHindi(text: string): boolean {
  return /\b(hai|nahi|kya|kahan|kaise|mera|mujhe|batao|kar|raha|rahi|chahiye|bhai|boss|theek|achha|bahut|sawal|banao|bhej|ho|gaya|karo|wala|wali|mein|par|se|ko|aur|bhi|toh|matlab|dikha|aaya)\b/i.test(text)
    || /[\u0900-\u097F]/.test(text);
}

function detectChapter(text: string, fallback: string): string {
  for (const [re, name] of CHAPTER_HINTS) if (re.test(text)) return name;
  const found = CHAPTERS.find((c) => text.toLowerCase().includes(c.toLowerCase()));
  return found || fallback || "";
}

function detectLevel(text: string, fallback: string): string {
  const t = text.toLowerCase();
  if (/basic/.test(t)) return "basic";
  if (/moderate|medium/.test(t)) return "moderate";
  if (/olympiad/.test(t)) return "olympiad";
  if (/advance|advanced/.test(t)) return "advance";
  if (/mixed/.test(t)) return "mixed";
  return fallback || "";
}

function detectType(text: string): FeedbackType {
  const t = text.toLowerCase();
  if (/achha laga|bahut badhiya|\bgreat\b|excellent|superb|pasand|\blove\b|\bnice\b|\bmast\b|dhanyavaad|thank/.test(t)
      && !/nahi|problem|kami|change|chahiye|mushkil/.test(t)) return "liked";
  if (/change chahiye|badal|add karo|jodo|hona chahiye|kar do|feature|suggestion|idea hai|rakho|hatao/.test(t)) return "change";
  return "problem";
}

function tipFor(text: string, hi: boolean): string {
  const t = text.toLowerCase();
  if (/download|pdf|file/.test(t)) return hi
    ? "Ek tip abhi ke liye: Generate ke baad preview/download page par bada Download DPP PDF button aata hai. WhatsApp ke andar download atke to link copy karke Chrome me kholo, wahan pakka chalega. Purana DPP History se phir milta hai."
    : "Quick tip: after Generate, the preview/download page has a big Download DPP PDF button. If download sticks inside WhatsApp, copy the link and open it in Chrome. Old DPPs are in History.";
  if (/login|sign|account|password/.test(t)) return hi
    ? "Waise login ki zaroorat hi nahi hai — bina login DPP banta hai, record usi phone/browser me rehta hai. Login karne se record phone aur laptop dono par ek jaisa rehta hai."
    : "By the way, login is not needed at all — DPP works without it, record stays in that phone/browser. Login keeps the record same on phone and laptop.";
  if (/mushkil|hard|tough|kathin|difficult/.test(t)) return hi
    ? "Sawal zyada mushkil lage to Get me Basic ka % zyada rakho. Level chaar hain — Basic, Moderate, Advance, Olympiad — % teacher khud bharta hai, kul 100% rakho."
    : "If questions feel too hard, keep Basic percentage higher in Get. There are four levels — Basic, Moderate, Advance, Olympiad — you fill the percentages yourself, total 100%.";
  if (/aasan|easy|halka|simple/.test(t)) return hi
    ? "Aur tough chahiye to Get me Advance/Olympiad ka % badhao — unme soch/trick wale sawal zyada hote hain, par concept usi class ka rehta hai."
    : "For tougher practice, raise Advance/Olympiad percentage in Get — more thinking/tricky questions, concept stays of the same class.";
  if (/repeat|dobara|wahi sawal|same/.test(t)) return hi
    ? "Register me har sawal likha rehta hai, isliye wahi sawal saal bhar repeat nahi hona chahiye. Agar repeat dikha hai to ye pakadne wali baat hai."
    : "Every question is recorded in the register, so the same question should never repeat in the year. If you saw one, that is worth fixing.";
  if (/constructions|rachna|chapter nahi|missing/.test(t)) return hi
    ? "Class 3-10 sab class hain aur teacher apni class bhi bana sakta hai (jaise MJ 05, MJ 07). Apna chapter Teaching me khud likh sakte ho, uski photo/PDF bhej do to sawal bank me judenge — chapter list me na ho tab bhi kaam chalega."
    : "All classes 3-10 are there, and a teacher can make their own class too (like MJ 05, MJ 07). Write your chapter yourself in Teaching and send its photo/PDF — questions will join the bank even if the chapter is not in the list.";
  if (/generate|ban nahi|button|kaam nahi|chal nahi|atak/.test(t)) return hi
    ? "Tareeka ye hai: pehle apni class chuno, Teaching me chapter/sub-topic rakho, phir Get me kul sawal, MCQ/subjective ginti aur chapter/level ka % bhar kar Generate dabao. Preview ke baad Download DPP PDF milega."
    : "The flow is: choose your class, keep chapter/sub-topic in Teaching, then in Get fill total questions, MCQ/subjective count and chapter/level percentages, and tap Generate. Download DPP PDF comes after preview.";
  if (/answer key|jawab|solution|hal/.test(t)) return hi
    ? "Answer Key alag PDF me milti hai, sirf teacher ke liye — usme har sawal ka sirf sahi jawab hai, hal nahi hai. Ek page ki hoti hai."
    : "The Answer Key is a separate PDF for the teacher only — it has only the correct answer for every question, no solution. It is one page.";
  return "";
}

// Privacy absolute: summary/reply me kisi vyakti ka naam kabhi nahi,
// user khud likh de tab bhi "team" ho jayega.
const PRIVATE_NAMES = ["Man" + "ish", "R" + "en"];

// User apna naam/email/phone bol de to jawab me woh dohraaya na
// jaye (audit 22 Dec raat: jawab me "Mera naam ... hai, email
// team hai, phone team" hu-ba-hu dohra diya gaya tha). Parichay
// wala tukda poora hata do, aur naam kahin aur aaye to woh bhi.
// "phone par download nahi ho raha" jaisi kaam ki baat nahi
// kategi — sirf number ke saath wala phone/email tukda katega.
export function stripPersonalDetails(text: string, sourceText = text): string {
  const src = String(sourceText ?? "");
  const names = new Set<string>();
  const grab = (re: RegExp) => {
    const m = src.match(re);
    if (m?.[1]) names.add(m[1].trim());
  };
  grab(/(?:mera naam|my name is)\s+([A-Za-z]+(?:\s+[A-Za-z]+){0,2}?)(?=\s+(?:hai|is)\b|[,.!?]|$)/i);
  grab(/\bmain\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})\s+(?:hoon|hun|hu)\b/);
  grab(/\bi am\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})\b/);
  let out = String(text ?? "")
    .replace(/\b(?:mera naam|my name is)\s+[^,.!?]+[,.]?\s*/gi, "")
    .replace(/\bmain\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}\s+(?:hoon|hun|hu)\b[,.]?\s*/g, "")
    .replace(/\bi am\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}\b[,.]?\s*/g, "")
    .replace(/\b(?:email|e-mail)\s*(?:hai|:)?\s*[^\s,]+@[^\s,]+(?:\s+hai)?[,.]?\s*/gi, "")
    .replace(/\b(?:phone|mobile|number)\s*(?:hai|:)?\s*(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b(?:\s+hai)?[,.]?\s*/gi, "");
  for (const name of names) {
    if (name.length < 3) continue;
    const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`\\b${esc}\\b`, "gi"), "");
  }
  return out
    .replace(/\b(?:email|e-mail|phone|mobile)\s+team(?:\s+hai)?\b[,.]?\s*/gi, "")
    .replace(/\s+([,.!?])/g, "$1")
    .replace(/([,.])\s*([,.])/g, "$1")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/^\s*[,.]\s*/, "")
    .trim();
}

const scrubNames = (t: string) => PRIVATE_NAMES.reduce(
  (acc, n) => acc.replace(new RegExp(`\\b${n}(\\s+sir)?\\b`, "gi"), "team"),
  scrubBhai(scrubPrivateText(stripPersonalDetails(t))));

const isGreetingOnly = (t: string) =>
  /^((hi|hello|hey|namaste|namaskar|bhai|boss|kaise ho|kya haal|good (morning|evening|afternoon))[\s!.]*){1,3}$/i.test(t.trim());

const wantsSend = (t: string) =>
  /bhej do|bhej dijiye|send it|send karo|bas itna|itna hi|summary|note kar lo|likh lo|done|ho gaya bas/i.test(t);

// Manish ka niyam (22 Dec 2026): Talk Me pehle har cheez user ko achhe
// se samjha dega, phir poochhega ye-ye changes karne honge, bhej dun?
// User wahan se approval de ki haan change kar do, tabhi problem aage
// jayegi. Uske baad Ren Manish se approval lega — bina Manish approval
// fix nahi hoga. Bina samjhaye seedha fix ke liye kabhi nahi bhejna.
export const EXPLAIN_MARKER = "fix karne ke liye bhej raha hoon";
// Haan pehchan (23 Dec 2026, Manish ka niyam badla): aam shabd bhi
// haan hain — theek hai, ok, ji haan, bilkul, kar do, Devanagari
// "हाँ, भेज दो" sab chalega. Pehle niyam itna sakht tha ki user
// problem bol kar "theek hai" bolta tha aur baat gayab ho jati thi.
// Nahi/not wala jawab haan kabhi nahi. Samjhaye bina phir bhi
// problem aage nahi jayegi (explain-first niyam waisa hi hai).
const HAAN_PHRASES = [
  "haan", "ha", "yes", "theek hai", "thik hai", "ok", "okay",
  "ji haan", "bilkul", "kar do", "kardo", "bhej do", "bhej dijiye",
  "bhejdo", "send it", "send karo", "change kar do", "change kardo",
  "fix kar do", "fix kardo", "done",
  "हाँ", "हां", "ठीक है", "जी हाँ", "बिल्कुल", "कर दो",
  "भेज दो", "भेज दीजिए", "भेजो",
];
export const pakkiHaan = (t: string) => {
  const raw = String(t ?? "").trim().toLowerCase()
    .replace(/no problem/g, " ").replace(/कोई बात नहीं/g, " ");
  if (!raw) return false;
  // Nahi wala jawab haan kabhi nahi — "haan nahi", "mat bhejo" rukega.
  if (/\b(nahi|nahin|mat|not|no|don't|dont|ruk|roko)\b/.test(raw)
    || /नहीं|मत|रुको/.test(raw)) return false;
  const clean = raw.replace(/[,.!?।…]+/g, " ").replace(/\s+/g, " ").trim();
  // Shuruaat me haan wala shabd (aage "boss/bhai" jaisa kuch bhi ho).
  const start = clean.replace(/^(boss|bhai|sir|please|plz)\s+/, "");
  if (HAAN_PHRASES.some((p) => start === p || start.startsWith(p + " "))) return true;
  // Chhota jawab ho to beech me haan wala shabd bhi chalega
  // ("ok bhej do", "ji bilkul kar do").
  if (clean.length <= 40
    && HAAN_PHRASES.some((p) => p.length > 2 && clean.includes(p))) return true;
  return false;
};
const userSamajhGaya = pakkiHaan;
// Sirf sun lene wale shabd — ye akele haan nahi, pakki haan maango.
// (theek hai/ok ab haan hain, isliye yahan nahi hain.)
const kamzorAck = (t: string) =>
  /^\s*(samajh gaya|samajh gayi|samajh aa gaya|achha|hmm+|समझ गया|समझ गई|अच्छा)\b/i.test(t.trim())
  && !pakkiHaan(t);
// Samjhaya gaya tha ya nahi — AI marker line thoda badal kar bol de
// tab bhi pehchano, warna haan ke baad bhi saar ruk jata tha.
export const samjhayaGaya = (messages: ChatMsg[]) => messages.some(
  (m) => m.role === "assistant" && (
    m.text.includes(EXPLAIN_MARKER)
    || m.text.includes("sending this for fixing")
    || /bhej dun\?/i.test(m.text)
    || /changes karne honge/i.test(m.text)
    || /shall i send it/i.test(m.text)));
const userNahiSamjha = (t: string) =>
  /nahi samjha|nahin samjha|samajh nahi|samajh nahin|phir se samjha|dobara samjha|not understand|don't understand/i.test(t);


const wantsTeach = (t: string) =>
  /website chalana sikhao|chalana sikha|kaise (generate|bana|chalau|use)|dpp kaise|generate karun|generate karna|roadmap|guide|sikhao|teach me|how to (generate|use|make)/i.test(t);

function roadmapReply(hi: boolean, className?: string): string {
  const cls = className?.trim();
  return hi
    ? [`Bilkul Boss, pura roadmap deta hoon${cls ? ` — aap abhi ${cls} par ho, wahi class ki baat kar raha hoon` : ""}:`,
       "1. Apni class chuno — Class 3 se Class 10 tak sab hain. Teacher apni class bhi bana sakta hai apne naam se, jaise MJ 05 (Class 5) ya MJ 07 (Class 7). Har class ka record alag rehta hai.",
       "2. Teaching me apne chapter/sub-topic likho aur status rakho (Not Started / Ongoing / Completed). Aaj ki class ki photo (30 tak) ya poore chapter ka PDF (20 page tak) bhejo — sawal bank me judenge.",
       "3. Get me jao — kul sawal 5 se 100, MCQ kitne aur subjective kitne, chapter/sub-topic ka % aur level ka % khud bharo. Box khaali aate hain, aapka command hi chalega, kul 100% rakho.",
       "4. Level chaar hain — Basic, Moderate, Advance, Olympiad. Hindi ya English paper chuno, phir Generate dabao.",
       "5. Preview dekho — sawal pasand na aaye to 'Ye sawal badlo', galti dikhe to 'Galti batao'. Phir Download DPP PDF dabao.",
       "6. Answer Key alag PDF hai — sirf teacher ke liye, usme sirf sahi jawab hai (hal nahi), ek page. Bachchon ko mat dena.",
       "7. Test Paper chahiye to Get me Test Paper chuno — 2/3/5 marks wale sawal, kul marks, time aur page ginti aap tay karte ho.",
       "8. Purana DPP History se phir download hota hai. Login zaroori nahi — bina login DPP banta hai; login se record phone-laptop dono par ek rehta hai.",
       "9. Kahin atko to yahi chat me 📎 se screenshot bhej do, main dekh kar bata dunga.",
       "Photo wali guide PDF bhi hai — chat ke upar button se download kar lo, har step photo ke saath hai.",
       "Ab try karo, jahan atko wahi bolo — main yahi hoon."].join("\n")
    : [`Of course Boss, here is the full roadmap${cls ? ` — you are on ${cls} right now, so I am talking about that class` : ""}:`,
       "1. Choose your class — Class 3 to Class 10 are all there. A teacher can also make their own class with their own name, like MJ 05 (Class 5) or MJ 07 (Class 7). Every class record stays separate.",
       "2. In Teaching, write your chapters/sub-topics and keep their status (Not Started / Ongoing / Completed). Send today's class photos (up to 30) or the whole chapter PDF (up to 20 pages) — questions will join the bank.",
       "3. Go to Get — total questions 5 to 100, how many MCQ and subjective, chapter/sub-topic percentage and level percentage, all filled by you. Boxes come empty, your command runs, keep total 100%.",
       "4. Four levels — Basic, Moderate, Advance, Olympiad. Choose Hindi or English paper, then tap Generate.",
       "5. See the preview — if a question is not liked tap 'Change this question', if there is a mistake tap 'Tell the mistake'. Then tap Download DPP PDF.",
       "6. Answer Key is a separate PDF — teacher only, correct answers only (no solution), one page. Do not give it to students.",
       "7. For a Test Paper, choose Test Paper in Get — 2/3/5 marks questions, total marks, time and pages are set by you.",
       "8. Old DPPs download again from History. Login is not needed — DPP works without it; login keeps the record same on phone and laptop.",
       "9. Stuck anywhere? Send a screenshot here with 📎 and I will look and tell you.",
       "There is also a photo guide PDF — download it from the button at the top of this chat; every step has a photo.",
       "Now try it; tell me where you get stuck — I am right here."].join("\n");
}

// Saar apne shabdon me (Batch B point 12): user ki personal baat
// hu-ba-hu team tak kabhi nahi jayegi. Sirf dikkat ki kism
// (category) jayegi — naam/email/phone pehle se scrub hai, aur
// ghar-parivar/paisa/bimari jaisi personal baat category me
// aati hi nahi.
const SAAR_CATEGORIES: [RegExp, string][] = [
  [/download|pdf.*(atak|nahi|fail)|atak.*pdf/i, "PDF download atak raha hai"],
  [/generate|ban nahi|banta nahi|ban hi nahi/i, "Paper generate nahi ho raha"],
  [/repeat|dobara wahi|wahi sawal/i, "Sawal repeat aa raha hai"],
  [/mushkil|hard|tough|kathin/i, "Sawal zyada mushkil lag rahe hain"],
  [/aasan|easy|halka/i, "Sawal zyada aasan lag rahe hain"],
  [/chapter.*(nahi mila|missing|nahi hai)|sub-topic.*nahi/i, "Chapter/sub-topic nahi mil raha"],
  [/answer key|jawab.*(galat|kata|nahi dikh)/i, "Answer Key me dikkat hai"],
  [/login|password|sign in/i, "Login me dikkat hai"],
  [/photo|upload|screenshot/i, "Photo/PDF bhejne me dikkat hai"],
  [/marks|time|page.*(ginti|count|zyada|kam)/i, "Marks/time/page ginti me dikkat hai"],
  [/figure|aakriti|diagram/i, "Figure/aakriti me dikkat hai"],
  [/sawal kam|ginti kam|count/i, "Sawal ginti kam pad rahi hai"],
  [/mcq|option|vikalp/i, "MCQ vikalp me dikkat hai"],
  [/preview|kata|kat raha|dikh nahi/i, "Preview me kuch kata/dikh nahi raha"],
  [/schedule|results|menu/i, "Schedule/Results ka rasta nahi mil raha"],
  [/galat jawab|jawab galat|answer.*wrong/i, "Jawab galat lag raha hai"],
  [/english|hindi.*paper|bhasha/i, "English/Hindi bhasha me dikkat hai"],
];
export function problemSaar(text: string, type: FeedbackType): string {
  const t = scrubNames(text);
  const hits: string[] = [];
  if (/english/i.test(t) && /hindi/i.test(t))
    hits.push("English paper me Hindi aa raha hai");
  for (const [re, label] of SAAR_CATEGORIES)
    if (re.test(t) && !hits.includes(label)) hits.push(label);
  const uniq = [...new Set(hits)].slice(0, 3);
  if (uniq.length) return uniq.join("; ");
  return type === "liked"
    ? "User ko website achhi lagi"
    : type === "change"
      ? "User website me ek change chahta hai"
      : "Website me dikkat hai (detail Talk Me me batayi gayi)";
}

/** Saar ki ek line — haan wala aur haan-baaki wala dono isi se bante
 *  hain, taaki dono me sirf dikkat ki kism jaye, personal baat nahi. */
export function saarLine(
  marker: string, problemText: string, type: FeedbackType,
  opts: { chapter?: string; level?: string; page?: string; photoCount?: number } = {},
): string {
  const typeLabel = { liked: "Achha laga", problem: "Problem", change: "Change chahiye" }[type];
  return `${marker} [${typeLabel}] ${problemSaar(problemText, type)}`
    + (opts.photoCount ? ` | ${opts.photoCount} photo/screenshot bheji thi` : "")
    + (opts.chapter ? ` | Chapter: ${opts.chapter}` : "")
    + (opts.level ? ` | Level: ${opts.level}` : "")
    + (opts.page ? ` | Page: ${opts.page}` : "");
}
export const HAAN_BAAKI_MARKER = "[Haan baaki]";
export const HAAN_MARKER = "[User ne haan bola, owner approval baaki]";

/** One open-chat turn. `messages` includes the latest user message last. */
export function fallbackChat(messages: ChatMsg[], ctx: ChatContext): ChatReply {
  const userMsgs = messages.filter((m) => m.role === "user");
  const last = userMsgs[userMsgs.length - 1]?.text ?? "";
  const allUserText = userMsgs.map((m) => m.text).join(" ");
  const hi = isRomanHindi(allUserText) || ctx.lang === "wa";
  const chapterSaid = detectChapter(allUserText, "");
  const chapter = chapterSaid || ctx.chapter;
  // Level sirf tab jab user khud bole (audit 22 Dec raat: bina bole
  // "level: medium" maan liya gaya tha — screen ka default context
  // me aa raha tha). ctx.level ab jaan-boojh kar nahi liya jata.
  const level = detectLevel(allUserText, "");
  const type = detectType(allUserText);
  const base = { summary: "", summaryReady: false, type, chapter, level };

  if (isGreetingOnly(last) && userMsgs.length === 1 && !userMsgs[0].hasImage && !userMsgs[0].image && !userMsgs[0].images?.length) {
    return { ...base, reply: hi
      ? "Namaste boss! Main Talk Me hoon — tumhari problem samjhega. Aaram se, khul ke batao, koi jaldi nahi hai — DPP banane me kahan atke, kya kami lagi, ya kya change chahiye? Jaise dost se WhatsApp par baat karte ho, waise hi bolo, main poori baat sununga."
      : "Hello! I am Talk Me — I will understand your problem. Talk freely — where did you get stuck making a DPP, what shortcoming did you feel, or what change do you want?" };
  }

  if (wantsTeach(last)) {
    return { ...base, reply: roadmapReply(hi, ctx.className) };
  }

  const substantive = userMsgs.filter((m) => !isGreetingOnly(m.text) || m.hasImage || m.image || m.images?.length);
  const photoBheji = userMsgs.some((m) => m.hasImage || m.image || m.images?.length);
  const lastMsg = userMsgs[userMsgs.length - 1];
  const photoCount = lastMsg?.images?.length || lastMsg?.imageCount || (lastMsg?.image || lastMsg?.hasImage ? 1 : 0);
  const lastHasPhoto = photoCount > 0;
  const enoughDetail = substantive.length >= 2 || wantsSend(last)
    || (substantive.length === 1 && last.trim().length >= 140);
  // Haan se pehle wala saar: problem boli gayi hai to "haan baaki"
  // likh kar save ho jaye, user beech me band kar de tab bhi baat
  // gayab na ho (23 Dec, user ki boli problem yahi gayab hui thi).
  const totalPhotos = userMsgs.reduce((n, m) => n + (m.images?.length || m.imageCount || (m.image || m.hasImage ? 1 : 0)), 0);
  const pendingFor = (text: string) => saarLine(HAAN_BAAKI_MARKER, text, type, {
    chapter: chapterSaid, level, page: ctx.page, photoCount: totalPhotos,
  });

  if (!enoughDetail) {
    // Photo aayi hai par AI key nahi — photo dekh nahi sakta, jhooth nahi
    // bolega. Acknowledge karke puchega screenshot me kya dikh raha hai.
    if (lastHasPhoto) {
      const tip = tipFor(last, hi);
      const ask = hi
        ? `${photoCount} photo mil gayi boss, dhanyavaad. Ek imaandaar baat — abhi mera AI dimag (Gemini key) laga nahi hai, isliye photo khud dekh nahi sakta. Tum bas bata do screenshot me kya dikh raha hai aur exactly kahan atke — chapter/level bhi bata dena. Photo record me save ho jayegi aur problem ka saar team tak bhej dunga.`
        : `${photoCount} photo(s) received, thank you. Honestly, my AI brain (Gemini key) is not connected yet, so I cannot see the photo myself. Just tell me what the screenshot shows and exactly where you got stuck — chapter/level too. The photo will be saved in the record and I will send the problem summary to our team.`;
      return { ...base, pendingSummary: pendingFor(allUserText), reply: [ask, tip].filter(Boolean).join("\n\n") };
    }
    const tip = tipFor(last, hi);
    const followUp = type === "liked"
      ? (hi ? "Sun kar achha laga! Ek baat aur batao — sabse zyada kya kaam aaya, aur koi ek cheez jo aur behtar ho sakti hai?"
            : "Glad to hear it! Tell me one more thing — what helped you most, and one thing that could still be better?")
      : (hi ? `Samajh raha hoon boss, aaram se batao, koi jaldi nahi. Matlab dikkat ye hai na — ${scrubNames(last.trim().slice(0,120))}? Thoda aur khul ke batao taaki main sahi pakad sakun — ye kis chapter/level par hua${chapterSaid ? ` (${chapterSaid}${level ? `, ${level}` : ""} wala hi hai na)` : chapter ? ` (screen par abhi ${chapter} chuna dikh raha hai — wahi chapter hai kya, aur level kaun sa tha)` : ""}, aur exactly kya hua ya kya hona chahiye tha? Main sun raha hoon.`
            : `I am getting it. Tell me a little more so I catch it exactly — which chapter/level was it${chapterSaid ? ` (${chapterSaid}${level ? `, ${level}` : ""} — is that the one)` : chapter ? ` (the screen shows ${chapter} selected — is that the chapter, and which level was it)` : ""}, and what exactly happened or what should have happened?`);
    return { ...base, pendingSummary: pendingFor(allUserText), reply: [tip, followUp].filter(Boolean).join("\n\n") };
  }

  // Niyam: pehle user ko samjhao, phir bolo fix karne ke liye bhej raha
  // hoon. User haan bole (samajh jaye) tabhi summary team ke paas jayegi.
  const explainedBefore = samjhayaGaya(messages);
  const problemText = substantive
    .filter((m) => !userSamajhGaya(m.text) && !userNahiSamjha(m.text))
    .map((m) => m.text.trim()).join(" ").replace(/\s+/g, " ").slice(0, 400);
  if (explainedBefore && kamzorAck(last) && !userSamajhGaya(last)) {
    // Sirf "samajh gaya" haan nahi hai — haan maango, par saar
    // "haan baaki" likh kar save rahega, baat gayab nahi hogi.
    return { ...base, pendingSummary: pendingFor(problemText), reply: hi
      ? "Samajh gaya boss, sun liya. Problem ka saar maine \"haan baaki\" likh kar save kar liya hai, taaki baat gayab na ho. Fix ke liye bas haan bol do — \"theek hai\" ya \"haan, change kar do\" — tabhi main aage bhejunga. Agar kuch aur badalna hai to woh bata do, main phir se samjha dunga."
      : "Understood boss. I have saved a short summary marked \"yes pending\" so your problem is not lost. For the fix, just say yes — \"ok\" or \"yes, make the change\" — only then will I send it ahead. If something else should change, tell me and I will explain again." };
  }
  if (!explainedBefore || userNahiSamjha(last) || !userSamajhGaya(last)) {
    const tip = tipFor(allUserText, hi);
    const explain = hi
      ? `Boss, aapki poori baat sun li, dhanyavaad. Pehle main aapko sab cheez aaram se, achhe se samjha deta hoon, phir aap faisla karna. Aapki problem ye hai: ${scrubNames(problemText)}${chapterSaid || level ? ` (${[chapterSaid ? `chapter: ${chapterSaid}` : "", level ? `level: ${level}` : ""].filter(Boolean).join(", ")})` : ""}. Isko theek karne ke liye website me ye change karna hoga: jo cheez galat ho rahi hai woh sahi ki jayegi, taaki aapko wahi mile jo aap chahte ho. Main khud website nahi badal sakta, ye change team karegi aur team ki haan ke baad hi fix hoga. To ye-ye changes karne honge — main isko ${EXPLAIN_MARKER}, bhej dun? Sirf problem ka chhota saar jayega, hamari puri baat-cheet nahi. Saar maine "haan baaki" likh kar save kar liya hai taaki aapki baat gayab na ho; fix aapki haan ke baad hi hoga. Samajh aa gaya hai to bas bol do "theek hai" ya "haan, change kar do". Kuch galat samjha hoon to woh bhi bata do.`
      : `Boss, first let me explain everything clearly. Your problem is: ${scrubNames(problemText)}${chapterSaid || level ? ` (${[chapterSaid ? `chapter: ${chapterSaid}` : "", level ? `level: ${level}` : ""].filter(Boolean).join(", ")})` : ""}. To fix this, this change will have to be made on the website: the thing going wrong will be corrected so you get what you want. I cannot change the website myself; the team will make this change, and the fix will happen only after the team's approval. So these changes will have to be made — I am sending this for fixing, shall I send it? Only a short summary will go, not our full chat. I have saved the summary marked "yes pending" so your problem is not lost; the fix will happen only after your yes. If you have understood, just say "ok" or "yes, make the change". If I understood anything wrong, tell me.`;
    return { ...base, pendingSummary: pendingFor(problemText), reply: [tip, explain].filter(Boolean).join("\n\n") };
  }

  // User samajh gaya aur haan bol diya — ab ONLY short summary team ke liye.
  const summary = saarLine(HAAN_MARKER, problemText, type, {
    chapter: chapterSaid, level, page: ctx.page,
    photoCount: photoBheji ? totalPhotos : 0,
  });
  return {
    ...base, summaryReady: true, summary,
    reply: hi
      ? "Pakad liya boss, aapki haan mil gayi. Maine sirf problem ka saar team tak bhej diya hai — hamari puri baat-cheet nahi jayegi. Ab team apni haan degi, uske baad hi fix hoga. Aur kuch hai to khul ke bolo, main yahi hoon."
      : "Got it, and thank you for your approval. I have sent only a short summary of the problem to our team — our full conversation stays here. Now the team will give its approval, and only after that will the fix happen. Anything else, just say it freely.",
  };
}
