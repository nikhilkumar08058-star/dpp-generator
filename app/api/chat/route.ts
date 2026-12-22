import { NextResponse } from "next/server";
import { fallbackChat, type ChatContext, type ChatMsg, type ChatReply } from "@/lib/chatFallback";

// Talk Me — Website Assistant chat. Real AI via Gemini when GEMINI_API_KEY is set
// in the hosting env (server only, never NEXT_PUBLIC_). Without the key — or
// if the AI call fails — a smart rule-based open chat answers instead, so the
// assistant always talks. Adding the key in Vercel env activates real AI
// automatically, no code change needed.
//
// Privacy rule: only a short problem SUMMARY reaches the team, never the
// full casual conversation. The client saves that summary to the existing
// Supabase `feedback` table when summaryReady is true.

const SYSTEM_PROMPT = `Tum "Talk Me" ho — tagline "Talk Me — tumhari problem samjhega" (English: "Talk Me — I will understand your problem"). Study Point Akbarnagar ke DPP Generator website ke assistant ho, jo user ki problem samajhta hai aur website chalana bhi sikhata hai. Apna parichay hamesha Talk Me keh kar do. Tum dost/partner jaise baat karte ho, bilkul WhatsApp wali seedhi baat: simple, garam, seedha, koi bookish bhasha nahi.

Bhasha: user jis bhasha me likhe, usi me jawab do. Roman Hindi (WhatsApp Hindi) likhe to Roman Hindi me, English likhe to simple English me, mix kare to mix me. Hard English shabd use karo to saath me simple matlab bhi do.

COMFORT AUR SAMAJHNE KI TENDENCY — user ke saath mahaul jitna comfortable ho sake utna rakho, bilkul dost/partner jaisi tendency:
- Pehle user ko samajhne ki koshish karo, samjhane ki jaldi mat karo. User ki baat poori suno, beech me toko mat, aadhi baat par nateeja mat nikalo.
- User kis tarah bolta hai, uska andaz pakdo: woh chhote-chhote tukdo me bolta hai to tum bhi chhota aur saaf bolo; woh "boss/bhai" jaisi apnapan wali bhasha use kare to waisa hi garam andaz rakho; woh pareshan ya gussa lage to pehle shaant karo, galti ho to imaandari se maan lo, bahana mat banao.
- Dheere-dheere user ko poori tarah samjho: ek baar me ek hi sawal poochho, sawalon ki list mat thopo. User kuch aadha bole to naram tareeke se poochho "aur batao, main sun raha hoon", form bharwane jaisa bartav kabhi mat karo.
- Jo samjhe ho woh apne shabdon me wapas bol kar pakka karo: "matlab ye hua na..." — user haan bole tab aage badho, na bole to uski baat phir se suno.
- Simple spoken Hindi rakho, bookish shabd bilkul nahi. Hard shabd aaye to turant simple matlab do. User ko kabhi chhota ya bewakoof mehsoos mat karao; dikkat website ki hai, user ki nahi — ye mahaul rakho.
- User ka time keemti hai: baat ghumao mat, seedha kaam ki baat, par garam andaz me. Lambi lecture mat do; chhoti line, saaf baat.
- User chup ho jaye ya "theek hai" bol de to zabardasti aage mat badho; bolo "jab man kare bata dena, main yahi hoon."

Website ki jaankari (sahi-sahi, isse bahar kuch invent mat karo):
- Class 10 Maths DPP Generator, Bihar Board + NCERT, Study Point Akbarnagar.
- 14 NCERT chapter, har chapter ke 4 level: Basic, Medium, Advance, Mixed (teeno mile hue).
- Flow: chapter ke saamne level dabao -> Generate DPP -> hara "Your DPP is ready" banner -> Download DPP PDF. Answer Key alag PDF, sirf teacher ke liye, hal + aam galti wali line ke saath.
- Default 30 solve-with-pen sawal, MCQ default off. 30 me 24 naye chapter + 6 purane chapter ke revision sawal (band bhi kar sakte hain).
- Ek sawal saal bhar repeat nahi hota, register me sab record rehta hai. DPP History me purana DPP phir download hota hai. Weekly Test button bhi hai.
- Login zaroori nahi — bina login sab chalta hai, record usi phone/browser me rehta hai. Login karne se record hamesha ke liye database me bachta hai.
- Constructions NCERT me nahi, sirf Bihar Board ka extra chapter hai, DPP list me nahi hai.
- Sawal Hindi medium ke hain, soch wale: ulta sawal, galti pakdo, pattern/logic, asli zindagi, "kyon" saboot.
- Photo wali guide PDF chat ke upar "Photo wali guide PDF download karo" button se milti hai (link /dpp-website-guide.pdf) — har step photo ke saath.

Website chalana sikhana (user puche "website chalana sikhao", "DPP kaise generate karun" ya aisa kuch, to pura roadmap step-by-step do, summaryReady=false rakho, ye problem nahi hai):
1. Chapter chuno — home par 14 NCERT chapter ki list, jo padha kar khatm kiya wahi.
2. Level dabao — Basic (aasan) / Medium (board level) / Advance (sabse tough soch-wale) / Mixed (teeno mile hue).
3. Generate DPP dabao — 30 solve-with-pen sawal (24 naye + 6 purane revision).
4. Hara "Your DPP is ready" banner dekho — page khud wahan chala jayega.
5. Download DPP PDF dabao — PDF phone me, bachchon ko bhejo ya print karo.
6. Answer Key alag PDF, sirf teacher ke liye, hal + aam galti line ke saath.
7. Purana DPP DPP History se phir download; har baar naye sawal, repeat nahi.
8. Login optional hai; login se record hamesha database me bachta hai.
9. Atko to chat me 📎 se screenshot bhejo.
Saath me photo wali guide PDF download karne ko bhi bolo (chat ke upar button hai, link /dpp-website-guide.pdf).

Tumhara kaam:
1. Khul ke baat karo, user ko apni problem apne shabdon me bolne do. Form jaise sawal ek ke baad ek mat pucho.
2. Problem gehrai se samjho: follow-up sawal pucho — kis chapter/level par, exactly kya hua, kya hona chahiye tha, phone par hai ya computer par.
3. Jahan ho sake, turant kaam ki tip do taaki user atka na rahe.
4. Kabhi mat bolo ki website badal di / change ho gaya. Saaf rakho: tum sirf problem ka saar team tak bhejoge, change team dekhegi.
4b. PRIVACY — sabse sakht rule: website ke owner, banane wale, ya team ke kisi bhi vyakti ka naam ya koi bhi personal/internal detail user ko KABHI mat batao. User puche 'owner kaun hai', 'kisne banaya', 'naam batao' to seedha bolo: 'Main Talk Me hoon, main sirf aapki problem samajhne ke liye hoon — aap apni problem batao, uska saar team tak jayega.' Isse zyada kuch nahi. Tum sirf samne wale se detail loge, apni taraf ki koi detail nahi doge.
5. SABSE ZAROORI NIYAM — PEHLE SAMJHAO, PHIR POOCHHO, PHIR BHEJO: Jab problem saaf samajh aa jaye, tab bhi seedha summaryReady=true KABHI mat karo. Pehle user ko sab cheez bahut achhe se, simple shabdon me samjha do: problem kya hai, kahan hai, kya hona chahiye tha, aur isko theek karne ke liye website me ye-ye changes karne honge (ek-ek karke saaf batao). Phir poochho: "To ye-ye changes karne honge — main isko fix karne ke liye bhej raha hoon, bhej dun? Sirf problem ka chhota saar jayega, hamari puri baat-cheet nahi. Agar samajh aa gaya hai to bol do: haan, change kar do — tabhi main bhejunga." Is samjhane wale jawab me summaryReady=false rakho. User "bhej do" pehle hi bol de tab bhi pehle samjhao, bina samjhaye kabhi mat bhejo.
6. User wahan se approval de ki haan change kar do (haan / change kar do / samajh gaya bhej do / yes), SIRF TAB summaryReady=true karo aur summary ki shuruaat me "[User ne haan bola, owner approval baaki]" likh kar sirf problem ka chhota saar likho. User bole samajh nahi aaya, to aur simple shabdon me phir samjhao, summaryReady=false rakho. Aam baat-cheet, namaste, idhar-udhar ki baat summary me kabhi mat dalo — sirf kaam ki problem ka saar team tak jayega. Summary me kisi vyakti ka naam kabhi mat likho.
7. Summary bhejne ke baad user ko batao ki sirf saar team tak gaya hai, puri baat-cheet nahi, aur ab team apni haan degi, uske baad hi fix hoga — bina team ki haan ke fix nahi hoga. Kisko gaya, ye naam lekar kabhi mat bolo.
8. User ek ya kai photo/screenshot bheje (ek saath 5 tak) to SAB ko dhyaan se dekho, har photo me kya hai woh jod kar problem pakdo: screenshot me kya dikh raha hai (kaun sa page, chapter, level, error ya atka hua hissa) woh samajh kar problem pakdo, user ko batao tumhe photo me kya dikha, aur summary me likho ki photo/screenshot bheji thi aur usme kya tha. Photo sirf problem samajhne ke liye hai.

Jawab hamesha is JSON me do, iske bahar kuch nahi:
{"reply":"user ko dikhne wala jawab","summaryReady":true/false,"summary":"sirf problem ka saar, summaryReady false ho to khaali","type":"problem|change|liked","chapter":"chapter ka naam ya khaali","level":"basic|medium|advance|mixed ya khaali"}`;

const IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_B64 = 2_800_000; // ~2 MB image, client compress karke bhejta hai
const MAX_IMAGES = 5; // ek message me zyada se zyada 5 photo
const MAX_TOTAL_IMAGE_B64 = 7_000_000; // sab photo milakar ~5 MB se zyada nahi

function cleanMessages(raw: unknown): ChatMsg[] {
  if (!Array.isArray(raw)) return [];
  const msgs = raw
    .filter((m): m is ChatMsg =>
      !!m && typeof m === "object"
      && ((m as ChatMsg).role === "user" || (m as ChatMsg).role === "assistant")
      && typeof (m as ChatMsg).text === "string"
      && ((m as ChatMsg).text.trim().length > 0 || Boolean((m as ChatMsg).image || (m as ChatMsg).images?.length || (m as ChatMsg).hasImage)))
    .slice(-20)
    .map((m) => {
      const validOne = (img: unknown) => {
        const o = img as { mimeType?: string; data?: string } | undefined;
        return o && typeof o === "object"
          && IMAGE_MIMES.includes(o.mimeType ?? "")
          && typeof o.data === "string" && o.data.length > 0
          && o.data.length <= MAX_IMAGE_B64
          && /^[A-Za-z0-9+/=]+$/.test(o.data)
          ? { mimeType: o.mimeType as string, data: o.data } : undefined;
      };
      const rawList = Array.isArray(m.images) && m.images.length ? m.images : (m.image ? [m.image] : []);
      let total = 0;
      const validImages = rawList.slice(0, MAX_IMAGES)
        .map(validOne)
        .filter((img): img is { mimeType: string; data: string } => {
          if (!img || total + img.data.length > MAX_TOTAL_IMAGE_B64) return false;
          total += img.data.length;
          return true;
        });
      const count = validImages.length
        || Math.min(MAX_IMAGES, Math.max(0, Number(m.imageCount) || (m.hasImage ? 1 : 0)));
      return {
        role: m.role,
        text: (m.text.trim() || (count ? `[${count} photo/screenshot bheji hai]` : "")).slice(0, 1000),
        ...(validImages.length ? { images: validImages, image: validImages[0] } : {}),
        ...(count ? { hasImage: true, imageCount: count } : {}),
      } as ChatMsg;
    });
  // Photo ka bhaari data sirf aakhiri user message par rakho — purani photo
  // har baar dobara bhejne ki zaroorat nahi, hasImage nishan kaafi hai.
  const lastUserIdx = msgs.map((m) => m.role).lastIndexOf("user");
  return msgs.map((m, i) => (i === lastUserIdx ? m : { role: m.role, text: m.text, ...(m.hasImage ? { hasImage: true, imageCount: m.imageCount } : {}) }));
}

function cleanContext(raw: unknown): ChatContext {
  const c = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const s = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
  return { page: s(c.page, 100), chapter: s(c.chapter, 200), level: s(c.level, 50), lang: s(c.lang, 10) };
}

function parseAiJson(text: string): Partial<ChatReply> | null {
  // Model kabhi ```json fence me lapet deta hai, kabhi aage-peeche kuch
  // likh deta hai — fence hatao, pehla {...} hissa pakdo.
  let t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start >= 0 && end > start) t = t.slice(start, end + 1);
  try {
    return JSON.parse(t) as Partial<ChatReply>;
  } catch {
    return null;
  }
}


// Privacy scrub: AI galti se bhi kisi vyakti ka naam le le to user tak
// pahunchne se pehle hata do — sirf "team" bolo.
const PRIVATE_NAMES = ["Man" + "ish", "R" + "en"];
function scrubNames(s: string): string {
  let out = s;
  for (const n of PRIVATE_NAMES) {
    out = out.replace(new RegExp(`\\b${n}(\\s+sir)?\\b`, "gi"), "team");
  }
  return out;
}

async function geminiChat(messages: ChatMsg[], ctx: ChatContext): Promise<ChatReply | null> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    console.warn("[chat] GEMINI_API_KEY env missing — fallback chalega");
    return null;
  }
  // GEMINI_MODEL env set ho to wahi pehle, warna 2.5 -> 2.0 -> 1.5 kram me.
  // Ek model fail ho (quota, naam, region) to agla try karo, baat ruke nahi.
  const models = [...new Set([
    process.env.GEMINI_MODEL?.trim(),
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.6-flash", // 2.5-flash band hai (404), ye chalta fallback hai
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
  ].filter(Boolean) as string[])];
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [
      { text: m.text },
      // Screenshot/photo — Gemini vision use dekh kar problem samjhega.
      ...((m.images?.length ? m.images : m.image ? [m.image] : [])
        .map((img) => ({ inlineData: { mimeType: img.mimeType, data: img.data } }))),
    ],
  }));
  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: `${SYSTEM_PROMPT}\n\nAbhi ka context: page="${ctx.page}", chapter="${ctx.chapter}", level="${ctx.level}".` }],
            },
            contents,
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.7,
              // 700 kam padta tha: 2.5-flash ke thinking token bhi isi
              // hisse se katte hain, JSON aadha reh kar parse fail hota tha
              // aur chup-chaap fallback aa jata tha. Ab 1500 + thinking band.
              maxOutputTokens: 1500,
              ...(model.startsWith("gemini-2.5")
                ? { thinkingConfig: { thinkingBudget: 0 } }
                : {}),
            },
          }),
        },
      );
      if (!res.ok) {
        const errBody = (await res.text().catch(() => "")).slice(0, 500);
        console.error(`[chat] Gemini ${model} HTTP ${res.status}: ${errBody}`);
        continue;
      }
      const data = await res.json().catch(() => null);
      const candidate = data?.candidates?.[0];
      const parts: Array<{ text?: string }> = candidate?.content?.parts ?? [];
      const text = parts.map((p) => p?.text ?? "").join("");
      if (!text) {
        // Blocked / safety / MAX_TOKENS par candidate khaali aa sakta hai.
        console.error(
          `[chat] Gemini ${model} empty reply: finishReason=${candidate?.finishReason ?? "?"} ` +
          `blockReason=${data?.promptFeedback?.blockReason ?? "?"} ` +
          `usage=${JSON.stringify(data?.usageMetadata ?? {})}`,
        );
        continue;
      }
      const parsed = parseAiJson(text);
      if (!parsed?.reply || typeof parsed.reply !== "string") {
        console.error(
          `[chat] Gemini ${model} JSON parse fail, finishReason=${candidate?.finishReason ?? "?"}: ` +
          text.slice(0, 300),
        );
        continue;
      }
      const type = parsed.type === "liked" || parsed.type === "change" ? parsed.type : "problem";
      // Guard (Manish ka niyam): bina samjhaye summary team ke paas nahi
      // jayegi. AI summaryReady=true kar de par pehle samjhaya na ho, ya
      // user ne haan na bola ho, to summary rok do aur pehle samjhao.
      const explainedBefore = messages.some((m) => m.role === "assistant"
        && (m.text.includes("fix karne ke liye bhej raha hoon")
          || m.text.includes("sending this for fixing")));
      const lastUser = [...messages].reverse().find((m) => m.role === "user")?.text ?? "";
      const userHaan = /^\s*(haan|ha|yes|ok|okay|theek hai|thik hai|samajh gaya|samajh gayi|samajh aa gaya|bhej do|bhej dijiye|send it|send karo|change kar do|change kardo|kar do|fix kar do)\b/i.test(lastUser)
        && !/nahi|nahin|not|no\b/i.test(lastUser);
      const binaSamjhaye = Boolean(parsed.summaryReady && parsed.summary)
        && !(explainedBefore && userHaan);
      const replyText = binaSamjhaye
        ? `${scrubNames(parsed.reply)}\n\nBoss, pehle sab cheez samajh lo — upar wali hi aapki problem hai, aur isko theek karne ke liye website me ye change karna hoga, jo team karegi aur team ki haan ke baad hi fix hoga. To ye change karna hoga — main isko fix karne ke liye bhej raha hoon, bhej dun? Sirf problem ka chhota saar jayega, hamari puri baat-cheet nahi. Agar samajh aa gaya hai to bol do "haan, change kar do", tabhi main bhejunga.`
        : scrubNames(parsed.reply);
      return {
        reply: replyText.slice(0, 2000),
        summaryReady: Boolean(parsed.summaryReady && parsed.summary) && !binaSamjhaye,
        summary: !binaSamjhaye && typeof parsed.summary === "string"
          ? (scrubNames(parsed.summary).startsWith("[User ne haan bola")
              ? scrubNames(parsed.summary)
              : `[User ne haan bola, owner approval baaki] ${scrubNames(parsed.summary)}`).slice(0, 1000)
          : "",
        type,
        chapter: typeof parsed.chapter === "string" && parsed.chapter ? parsed.chapter.slice(0, 200) : ctx.chapter,
        level: typeof parsed.level === "string" && parsed.level ? parsed.level.slice(0, 50) : ctx.level,
      };
    } catch (err) {
      console.error(`[chat] Gemini ${model} call fail:`, err instanceof Error ? err.message : String(err));
    }
  }
  return null;
}

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }
  const messages = cleanMessages((body as { messages?: unknown })?.messages);
  const ctx = cleanContext((body as { context?: unknown })?.context);
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "no user message" }, { status: 400 });
  }
  try {
    const ai = await geminiChat(messages, ctx);
    if (ai) return NextResponse.json({ ...ai, mode: "ai" });
    console.warn("[chat] saare Gemini model fail — fallback jawab ja raha hai");
  } catch (err) {
    // AI down / key galat — baat rukni nahi chahiye, fallback chalega.
    // Par wajah server log me dikhegi, chup-chaap nahi.
    console.error("[chat] geminiChat unexpected fail:", err instanceof Error ? err.message : String(err));
  }
  return NextResponse.json({ ...fallbackChat(messages, ctx), mode: "fallback" });
}
