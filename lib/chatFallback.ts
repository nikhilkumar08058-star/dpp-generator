// Smart rule-based open chat — used when GEMINI_API_KEY is not set (and as
// a safety net if the AI call fails). It talks freely like a dost/partner, asks a
// follow-up to understand the problem deeply, and only when the problem is
// clear does it produce a short SUMMARY. Only that summary is saved for
// the team — casual baat-cheet is never stored.

import type { FeedbackType } from "./feedback";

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
export interface ChatContext { page: string; chapter: string; level: string; lang: string }
export interface ChatReply {
  reply: string;
  summaryReady: boolean;
  summary: string;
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
  if (/advance|advanced/.test(t)) return "advance";
  if (/mixed|mix/.test(t)) return "mixed";
  if (/medium|board level/.test(t)) return "medium";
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
    ? "Ek tip abhi ke liye: Generate ke baad hara 'Your DPP is ready' banner aata hai, wahi Download DPP PDF button hai. WhatsApp ke andar download atke to link copy karke Chrome me kholo, wahan pakka chalega."
    : "Quick tip: after Generate, the green 'Your DPP is ready' banner has the Download DPP PDF button. If download sticks inside WhatsApp, copy the link and open it in Chrome.";
  if (/login|sign|account|password/.test(t)) return hi
    ? "Waise login ki zaroorat hi nahi hai — bina login website puri chalti hai, DPP bhi banta hai. Login sirf record hamesha bachane ke liye hai."
    : "By the way, login is not needed at all — everything works without it. Login only saves your record permanently.";
  if (/mushkil|hard|tough|kathin|difficult/.test(t)) return hi
    ? "Sawal zyada mushkil lage to Basic level try karo, board ke hisaab se Medium sahi rehta hai. Advance sabse tough hai, soch wale sawalon ke liye."
    : "If questions feel too hard, try Basic; Medium is board level. Advance is the toughest, for thinking questions.";
  if (/aasan|easy|halka|simple/.test(t)) return hi
    ? "Aur tough chahiye to Advance ya Mixed lo — unme ulta sawal, galti pakdo aur pattern wale soch-sawal zyada hain."
    : "For tougher practice, take Advance or Mixed — more reverse, find-the-mistake and pattern thinking questions.";
  if (/repeat|dobara|wahi sawal|same/.test(t)) return hi
    ? "Register me har sawal likha rehta hai, isliye wahi sawal saal bhar repeat nahi hona chahiye. Agar repeat dikha hai to ye pakadne wali baat hai."
    : "Every question is recorded in the register, so the same question should never repeat in the year. If you saw one, that is worth fixing.";
  if (/constructions|rachna|chapter nahi|missing/.test(t)) return hi
    ? "NCERT ke saare 14 chapter list me hain. Constructions sirf Bihar Board me hai, isliye DPP list me abhi nahi rakha."
    : "All 14 NCERT chapters are listed. Constructions is Bihar Board only, so it is not in the DPP list yet.";
  if (/generate|ban nahi|button|kaam nahi|chal nahi|atak/.test(t)) return hi
    ? "Tareeka ye hai: chapter ke saamne level (Basic/Medium/Advance/Mixed) dabao, phir Generate DPP. Ready banner aur Download button turant neeche aa jata hai."
    : "The flow is: tap a level (Basic/Medium/Advance/Mixed) beside the chapter, then Generate DPP. The ready banner and Download button appear right below.";
  if (/answer key|jawab|solution|hal/.test(t)) return hi
    ? "Answer Key alag PDF me milti hai, teacher ke liye — usme hal ke saath aam galti wali line bhi hai."
    : "The Answer Key is a separate PDF for the teacher, with solutions and a common-mistake line.";
  return "";
}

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
const userSamajhGaya = (t: string) =>
  /^\s*(haan|ha|yes|ok|okay|theek hai|thik hai|samajh gaya|samajh gayi|samajh aa gaya|bhej do|bhej dijiye|send it|send karo|change kar do|change kardo|kar do|fix kar do)\b/i.test(t)
  && !/nahi|nahin|not|no\b/i.test(t);
const userNahiSamjha = (t: string) =>
  /nahi samjha|nahin samjha|samajh nahi|samajh nahin|phir se samjha|dobara samjha|not understand|don't understand/i.test(t);


const wantsTeach = (t: string) =>
  /website chalana sikhao|chalana sikha|kaise (generate|bana|chalau|use)|dpp kaise|generate karun|generate karna|roadmap|guide|sikhao|teach me|how to (generate|use|make)/i.test(t);

function roadmapReply(hi: boolean): string {
  return hi
    ? ["Bilkul boss, pura roadmap deta hoon — DPP generate karna bahut aasan hai:",
       "1. Chapter chuno — home par Class 10 Maths ke 14 NCERT chapter ki list hai, jo chapter padha kar khatm kiya wahi chuno.",
       "2. Level dabao — chapter ke saamne Basic / Medium / Advance / Mixed button hain. Basic aasan, Medium board level, Advance sabse tough soch-wale, Mixed teeno mile hue.",
       "3. Generate DPP dabao — bada peela button. 30 solve-with-pen sawal banenge (24 naye chapter + 6 purane revision ke).",
       "4. Hara banner dekho — 'Your DPP is ready' aate hi samjho DPP ban gaya, page khud wahan chala jayega.",
       "5. Download DPP PDF dabao — PDF phone me download ho jayegi, bachchon ko bhejo ya print karo.",
       "6. Answer Key alag PDF hai — sirf teacher ke liye, usme hal + aam galti wali line hai. Bachchon ko mat dena.",
       "7. Purana DPP phir chahiye to DPP History se dobara download kar lo. Har baar naya DPP naye sawalon ka banta hai, repeat nahi hota.",
       "8. Login zaroori nahi — bina login sab chalta hai. Login karne se record hamesha ke liye database me bachta hai.",
       "9. Kahin atko to yahi chat me 📎 se screenshot bhej do, main dekh kar bata dunga.",
       "Photo wali guide PDF bhi hai — chat ke upar 'Photo wali guide PDF download karo' button se download kar lo, har step photo ke saath hai.",
       "Ab ek chapter chun kar try karo, jahan atko wahi bolo — main yahi hoon."].join("\n")
    : ["Of course boss, here is the full roadmap — generating a DPP is very easy:",
       "1. Choose a chapter — home lists all 14 Class 10 NCERT Maths chapters; pick the one you finished teaching.",
       "2. Tap a level — Basic / Medium / Advance / Mixed beside the chapter. Basic is easy, Medium is board level, Advance is toughest thinking questions, Mixed combines all three.",
       "3. Tap Generate DPP — the big yellow button. 30 solve-with-pen questions are made (24 current chapter + 6 revision).",
       "4. Look for the green banner — 'Your DPP is ready' means it is done; the page scrolls there itself.",
       "5. Tap Download DPP PDF — the PDF downloads to your phone; send it to students or print it.",
       "6. Answer Key is a separate PDF — teacher only, with solutions + common-mistake line. Do not give it to students.",
       "7. Need an old DPP again? Download it from DPP History. Every new DPP has new questions, never repeat.",
       "8. Login is optional — everything works without it. Login saves your record permanently in the database.",
       "9. Stuck anywhere? Send a screenshot here with 📎 and I will look and tell you.",
       "There is also a photo guide PDF — tap 'Download photo guide PDF' at the top of this chat; every step has a photo.",
       "Now pick one chapter and try; tell me where you get stuck — I am right here."].join("\n");
}

/** One open-chat turn. `messages` includes the latest user message last. */
export function fallbackChat(messages: ChatMsg[], ctx: ChatContext): ChatReply {
  const userMsgs = messages.filter((m) => m.role === "user");
  const last = userMsgs[userMsgs.length - 1]?.text ?? "";
  const allUserText = userMsgs.map((m) => m.text).join(" ");
  const hi = isRomanHindi(allUserText) || ctx.lang === "wa";
  const chapter = detectChapter(allUserText, ctx.chapter);
  const level = detectLevel(allUserText, ctx.level);
  const type = detectType(allUserText);
  const base = { summary: "", summaryReady: false, type, chapter, level };

  if (isGreetingOnly(last) && userMsgs.length === 1 && !userMsgs[0].hasImage && !userMsgs[0].image && !userMsgs[0].images?.length) {
    return { ...base, reply: hi
      ? "Namaste boss! Main Talk Me hoon — tumhari problem samjhega. Aaram se, khul ke batao, koi jaldi nahi hai — DPP banane me kahan atke, kya kami lagi, ya kya change chahiye? Jaise dost se WhatsApp par baat karte ho, waise hi bolo, main poori baat sununga."
      : "Hello! I am Talk Me — I will understand your problem. Talk freely — where did you get stuck making a DPP, what shortcoming did you feel, or what change do you want?" };
  }

  if (wantsTeach(last)) {
    return { ...base, reply: roadmapReply(hi) };
  }

  const substantive = userMsgs.filter((m) => !isGreetingOnly(m.text) || m.hasImage || m.image || m.images?.length);
  const photoBheji = userMsgs.some((m) => m.hasImage || m.image || m.images?.length);
  const lastMsg = userMsgs[userMsgs.length - 1];
  const photoCount = lastMsg?.images?.length || lastMsg?.imageCount || (lastMsg?.image || lastMsg?.hasImage ? 1 : 0);
  const lastHasPhoto = photoCount > 0;
  const enoughDetail = substantive.length >= 2 || wantsSend(last)
    || (substantive.length === 1 && last.trim().length >= 140);

  if (!enoughDetail) {
    // Photo aayi hai par AI key nahi — photo dekh nahi sakta, jhooth nahi
    // bolega. Acknowledge karke puchega screenshot me kya dikh raha hai.
    if (lastHasPhoto) {
      const tip = tipFor(last, hi);
      const ask = hi
        ? `${photoCount} photo mil gayi boss, dhanyavaad. Ek imaandaar baat — abhi mera AI dimag (Gemini key) laga nahi hai, isliye photo khud dekh nahi sakta. Tum bas bata do screenshot me kya dikh raha hai aur exactly kahan atke — chapter/level bhi bata dena. Photo record me save ho jayegi aur problem ka saar team tak bhej dunga.`
        : `${photoCount} photo(s) received, thank you. Honestly, my AI brain (Gemini key) is not connected yet, so I cannot see the photo myself. Just tell me what the screenshot shows and exactly where you got stuck — chapter/level too. The photo will be saved in the record and I will send the problem summary to our team.`;
      return { ...base, reply: [ask, tip].filter(Boolean).join("\n\n") };
    }
    const tip = tipFor(last, hi);
    const followUp = type === "liked"
      ? (hi ? "Sun kar achha laga! Ek baat aur batao — sabse zyada kya kaam aaya, aur koi ek cheez jo aur behtar ho sakti hai?"
            : "Glad to hear it! Tell me one more thing — what helped you most, and one thing that could still be better?")
      : (hi ? `Samajh raha hoon boss, aaram se batao, koi jaldi nahi. Matlab dikkat ye hai na — ${last.trim().slice(0,120)}? Thoda aur khul ke batao taaki main sahi pakad sakun — ye kis chapter/level par hua${chapter ? ` (abhi tum ${chapter}${level ? `, ${level}` : ""} par ho, wahi hai kya)` : ""}, aur exactly kya hua ya kya hona chahiye tha? Main sun raha hoon.`
            : `I am getting it. Tell me a little more so I catch it exactly — which chapter/level was it${chapter ? ` (you are on ${chapter}${level ? `, ${level}` : ""} — is that the one)` : ""}, and what exactly happened or what should have happened?`);
    return { ...base, reply: [tip, followUp].filter(Boolean).join("\n\n") };
  }

  // Niyam: pehle user ko samjhao, phir bolo fix karne ke liye bhej raha
  // hoon. User haan bole (samajh jaye) tabhi summary team ke paas jayegi.
  const explainedBefore = messages.some(
    (m) => m.role === "assistant"
      && (m.text.includes(EXPLAIN_MARKER) || m.text.includes("sending this for fixing")));
  const problemText = substantive
    .filter((m) => !userSamajhGaya(m.text) && !userNahiSamjha(m.text))
    .map((m) => m.text.trim()).join(" ").replace(/\s+/g, " ").slice(0, 400);
  if (!explainedBefore || userNahiSamjha(last) || !userSamajhGaya(last)) {
    const tip = tipFor(allUserText, hi);
    const explain = hi
      ? `Boss, aapki poori baat sun li, dhanyavaad. Pehle main aapko sab cheez aaram se, achhe se samjha deta hoon, phir aap faisla karna. Aapki problem ye hai: ${problemText}${chapter ? ` (chapter: ${chapter}${level ? `, level: ${level}` : ""})` : ""}. Isko theek karne ke liye website me ye change karna hoga: jo cheez galat ho rahi hai woh sahi ki jayegi, taaki aapko wahi mile jo aap chahte ho. Main khud website nahi badal sakta, ye change team karegi aur team ki haan ke baad hi fix hoga. To ye-ye changes karne honge — main isko ${EXPLAIN_MARKER}, bhej dun? Sirf problem ka chhota saar jayega, hamari puri baat-cheet nahi. Agar samajh aa gaya hai to bol do "haan, change kar do", tabhi main bhejunga. Kuch galat samjha hoon to woh bhi bata do.`
      : `Boss, first let me explain everything clearly. Your problem is: ${problemText}${chapter ? ` (chapter: ${chapter}${level ? `, level: ${level}` : ""})` : ""}. To fix this, this change will have to be made on the website: the thing going wrong will be corrected so you get what you want. I cannot change the website myself; the team will make this change, and the fix will happen only after the team's approval. So these changes will have to be made — I am sending this for fixing, shall I send it? Only a short summary will go, not our full chat. If you have understood, say "yes, make the change", only then will I send it. If I understood anything wrong, tell me.`;
    return { ...base, reply: [tip, explain].filter(Boolean).join("\n\n") };
  }

  // User samajh gaya aur haan bol diya — ab ONLY short summary team ke liye.
  const clean = problemText.slice(0, 600);
  const typeLabel = { liked: "Achha laga", problem: "Problem", change: "Change chahiye" }[type];
  const summary = `[User ne haan bola, owner approval baaki] [${typeLabel}] ${clean}`
    + (photoBheji ? ` | ${userMsgs.reduce((n,m)=>n+(m.images?.length||m.imageCount||(m.image||m.hasImage?1:0)),0)} photo/screenshot bheji thi` : "")
    + (chapter ? ` | Chapter: ${chapter}` : "")
    + (level ? ` | Level: ${level}` : "")
    + (ctx.page ? ` | Page: ${ctx.page}` : "");
  return {
    ...base, summaryReady: true, summary,
    reply: hi
      ? "Pakad liya boss, aapki haan mil gayi. Maine sirf problem ka saar team tak bhej diya hai — hamari puri baat-cheet nahi jayegi. Ab team apni haan degi, uske baad hi fix hoga. Aur kuch hai to khul ke bolo, main yahi hoon."
      : "Got it, and thank you for your approval. I have sent only a short summary of the problem to our team — our full conversation stays here. Now the team will give its approval, and only after that will the fix happen. Anything else, just say it freely.",
  };
}
