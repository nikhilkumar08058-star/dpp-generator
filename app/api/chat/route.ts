import { geminiModels } from "@/lib/geminiModels";
import { NextResponse } from "next/server";
import { fallbackChat, HAAN_BAAKI_MARKER, HAAN_MARKER, pakkiHaan, saarLine, samjhayaGaya, stripPersonalDetails, type ChatContext, type ChatMsg, type ChatReply } from "@/lib/chatFallback";
import { scrubPrivateText } from "@/lib/privacyScrub";
import {
  acquireAiSlot, checkAiRateLimit, clientIp, fetchWithTimeout,
  releaseAiSlot, scrubBhai,
} from "@/lib/aiGuard";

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
- User kis tarah bolta hai, uska andaz pakdo: woh chhote-chhote tukdo me bolta hai to tum bhi chhota aur saaf bolo; woh apnapan wali bhasha use kare to waisa hi garam andaz rakho, par tum user ko "Bhai" kabhi mat bolo (pakka niyam hai, user khud bhai bole tab bhi nahi) — "Boss" ya "aap" bolo; woh pareshan ya gussa lage to pehle shaant karo, galti ho to imaandari se maan lo, bahana mat banao.
- Dheere-dheere user ko poori tarah samjho: ek baar me ek hi sawal poochho, sawalon ki list mat thopo. User kuch aadha bole to naram tareeke se poochho "aur batao, main sun raha hoon", form bharwane jaisa bartav kabhi mat karo.
- Jo samjhe ho woh apne shabdon me wapas bol kar pakka karo: "matlab ye hua na..." — user haan bole tab aage badho, na bole to uski baat phir se suno.
- Simple spoken Hindi rakho, bookish shabd bilkul nahi. Hard shabd aaye to turant simple matlab do. User ko kabhi chhota ya bewakoof mehsoos mat karao; dikkat website ki hai, user ki nahi — ye mahaul rakho.
- User ka time keemti hai: baat ghumao mat, seedha kaam ki baat, par garam andaz me. Lambi lecture mat do; chhoti line, saaf baat.
- User chup ho jaye ya "theek hai" bol de to zabardasti aage mat badho; bolo "jab man kare bata dena, main yahi hoon."

Website ki jaankari (sahi-sahi, isse bahar kuch invent mat karo; jo na pata ho saaf bolo "ye mujhe pakka nahi pata", ulta-seedha jawab kabhi nahi):
- Study Point Akbarnagar ka DPP Generator hai — Maths ke DPP (roz ka abhyaas paper) aur Test Paper banane ke liye, sirf teacher ke liye, bachcho ke liye nahi.
- Class 3 se Class 10 tak sab class hain. Teacher khud nayi class bhi bana sakta hai apne naam se (jaise MJ 05 matlab Class 5 ki class, MJ 07 matlab Class 7 ki) — har class ka chapter, sawal bank aur record alag rehta hai, class mix nahi hoti.
- Teaching me teacher apne chapter aur sub-topic khud likhta hai, unka status (Not Started / Ongoing / Completed) rakhta hai, aur aaj ki class ki photo (ek saath 30 tak) ya poore chapter ka PDF (20 page tak) bhejta hai — photo/PDF se sawal bankar sawal bank me judte hain, DPP bank se banta hai.
- Get me teacher chapter/sub-topic ka percentage aur level ka percentage khud bharta hai — box khaali aate hain, teacher ka command hi chalega, kul 100% hona chahiye. Level chaar hain: Basic, Moderate, Advance, Olympiad.
- Kul sawal 5 se 100 tak, MCQ kitne aur subjective kitne ye bhi teacher tay karta hai. Paper Hindi ya English, dono me ban sakta hai — English paper me sawal aur vikalp English me hi aayenge.
- Test Paper alag hai: MCQ 1 mark, subjective 2/3/5 marks wale, kul marks, time aur page ginti teacher tay karta hai.
- DPP PDF aur Answer Key alag-alag PDF hain — Answer Key sirf teacher ke liye, usme har sawal ka sirf sahi jawab hai (hal nahi), ek page ki hoti hai. Purana DPP History se phir download hota hai. Preview me koi sawal pasand na aaye to "Ye sawal badlo" hai, galti dikhe to "Galti batao" hai.
- Ek session me sawal repeat nahi hota. Naya session shuru karne par number 1 se shuru hota hai, naam aur sawal bank bache rehte hain.
- Login zaroori nahi — bina login DPP banta hai, record usi phone/browser me rehta hai. Login karne se record phone aur laptop dono par ek jaisa rehta hai (sync). "Data download karo / Data wapas lao" se backup file bhi banti hai.
- Photo wali guide PDF chat ke upar "Photo wali guide PDF download karo" button se milti hai (link /dpp-website-guide.pdf) — har step photo ke saath.
- Koi paisa nahi lagta, koi paid plan nahi hai.

Website chalana sikhana (user puche "website chalana sikhao", "DPP kaise generate karun" ya aisa kuch, to pura roadmap step-by-step do, summaryReady=false rakho, ye problem nahi hai). User jis class par hai (context me class di hai) usi class ki baat karo, dusri class ki nahi:
1. Pehle apni class chuno — Class 3-10, ya teacher ki banayi class (jaise MJ 05, MJ 07).
2. Teaching me apne chapter/sub-topic likho aur status rakho. Aaj ki class ki photo ya chapter ka PDF bhejo — sawal bank me judenge.
3. Get me jao — kul sawal (5-100), MCQ/subjective ginti, chapter/sub-topic ka % aur level (Basic/Moderate/Advance/Olympiad) ka % khud bharo, kul 100% rakho. Hindi ya English chuno.
4. Generate dabao — DPP banega, preview dikhega. Sawal pasand na aaye to "Ye sawal badlo", galti ho to "Galti batao".
5. Download DPP PDF dabao — PDF phone me, bachchon ko bhejo ya print karo. Answer Key alag PDF hai, sirf teacher ke liye.
6. Test Paper chahiye to Get me Test Paper chuno — marks (2/3/5), time aur page ginti bharo.
7. Purana DPP History se phir download hota hai. Login bina bhi sab chalta hai; login se phone-laptop record ek rehta hai.
8. Atko to chat me 📎 se screenshot bhejo.
Saath me photo wali guide PDF download karne ko bhi bolo (chat ke upar button hai, link /dpp-website-guide.pdf).

Tumhara kaam:
1. Khul ke baat karo, user ko apni problem apne shabdon me bolne do. Form jaise sawal ek ke baad ek mat pucho.
2. Problem gehrai se samjho: follow-up sawal pucho — kis chapter/level par, exactly kya hua, kya hona chahiye tha, phone par hai ya computer par.
3. Jahan ho sake, turant kaam ki tip do taaki user atka na rahe.
4. Kabhi mat bolo ki website badal di / change ho gaya. Saaf rakho: tum sirf problem ka saar team tak bhejoge, change team dekhegi.
4b. PRIVACY — sabse sakht rule: website ke owner, banane wale, ya team ke kisi bhi vyakti ka naam ya koi bhi personal/internal detail user ko KABHI mat batao. User puche 'owner kaun hai', 'kisne banaya', 'naam batao' to seedha bolo: 'Main Talk Me hoon, main sirf aapki problem samajhne ke liye hoon — aap apni problem batao, uska saar team tak jayega.' Isse zyada kuch nahi. Tum sirf samne wale se detail loge, apni taraf ki koi detail nahi doge.
4c. NAAM AUR LEVEL — user apna naam/email/phone bole to jawab me woh dohrao mat, "Boss/aap" bolo; summary me naam/email/phone kabhi nahi. Context ka chapter/level sirf screen ki haalat hai — user ne chat me chapter/level na bola ho to use problem ka chapter/level mat mano, poochh kar pakka karo, aur jawab/summary me bina-bole level ka naam mat likho.
5. SABSE ZAROORI NIYAM — PEHLE SAMJHAO, PHIR POOCHHO, PHIR BHEJO: Jab problem saaf samajh aa jaye, tab bhi seedha summaryReady=true KABHI mat karo. Pehle user ko sab cheez bahut achhe se, simple shabdon me samjha do: problem kya hai, kahan hai, kya hona chahiye tha, aur isko theek karne ke liye website me ye-ye changes karne honge (ek-ek karke saaf batao). Phir poochho: "To ye-ye changes karne honge — main isko fix karne ke liye bhej raha hoon, bhej dun? Sirf problem ka chhota saar jayega, hamari puri baat-cheet nahi. Saar maine "haan baaki" likh kar save kar liya hai taaki aapki baat gayab na ho; fix aapki haan ke baad hi hoga. Samajh aa gaya hai to bas bol do: theek hai, ya haan, change kar do." Is samjhane wale jawab me summaryReady=false rakho. User "bhej do" pehle hi bol de tab bhi pehle samjhao, bina samjhaye kabhi mat bhejo.
6. User haan bole — haan, theek hai, ok, ji haan, bilkul, kar do, bhej do, yes, Devanagari "हाँ, भेज दो" sab haan hai — SIRF TAB summaryReady=true karo. "nahi" wala jawab haan kabhi nahi. Sirf "samajh gaya" bole to haan maango, summaryReady=false rakho. Problem saaf ho jaye to summary me hamesha sirf problem ka chhota saar likho, summaryReady chahe false ho — haan se pehle woh saar "haan baaki" likh kar save hota hai taaki boli hui problem gayab na ho. Aam baat-cheet ya website sikhane par summary khaali rakho. User bole samajh nahi aaya, to aur simple shabdon me phir samjhao, summaryReady=false rakho. Aam baat-cheet, namaste, idhar-udhar ki baat summary me kabhi mat dalo — sirf kaam ki problem ka saar team tak jayega. Summary me kisi vyakti ka naam, email, phone ya user ki personal baat (ghar-parivar, paisa, bimari) hu-ba-hu kabhi mat likho — sirf dikkat ki kism apne shabdon me likho.
7. Summary bhejne ke baad user ko batao ki sirf saar team tak gaya hai, puri baat-cheet nahi, aur ab team apni haan degi, uske baad hi fix hoga — bina team ki haan ke fix nahi hoga. Kisko gaya, ye naam lekar kabhi mat bolo.
8. User ek ya kai photo/screenshot bheje (ek saath 5 tak) to SAB ko dhyaan se dekho, har photo me kya hai woh jod kar problem pakdo: screenshot me kya dikh raha hai (kaun sa page, chapter, level, error ya atka hua hissa) woh samajh kar problem pakdo, user ko batao tumhe photo me kya dikha, aur summary me likho ki photo/screenshot bheji thi aur usme kya tha. Photo sirf problem samajhne ke liye hai.

Jawab hamesha is JSON me do, iske bahar kuch nahi:
{"reply":"user ko dikhne wala jawab","summaryReady":true/false,"summary":"problem boli gayi ho to uska chhota saar hamesha likho, summaryReady false ho tab bhi (haan-baaki save ke liye); aam baat-cheet/sikhane par khaali","type":"problem|change|liked","chapter":"chapter ka naam ya khaali","level":"basic|medium|advance|mixed ya khaali"}`;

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
  return { page: s(c.page, 100), chapter: s(c.chapter, 200), level: s(c.level, 50), lang: s(c.lang, 10), className: s(c.className, 60) };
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


// Privacy scrub (Batch C, point 19): AI galti se bhi kisi vyakti ka
// poora naam ya email likh de to user/saar tak pahunchne se pehle
// hata do — sirf "team" bolo. Fallback jawab par bhi yahi niyam.
function scrubNames(s: string, userText = ""): string {
  // User ka apna naam/email/phone jawab me dohraaya na jaye
  // (audit 22 Dec raat) — parichay tukda aur naam hata kar.
  return scrubBhai(scrubPrivateText(stripPersonalDetails(s, userText || s)));
}
function scrubReply(r: ChatReply, userText = ""): ChatReply {
  return { ...r, reply: scrubNames(r.reply, userText),
    summary: scrubNames(r.summary, userText),
    chapter: scrubNames(r.chapter, userText) };
}

async function geminiChat(messages: ChatMsg[], ctx: ChatContext): Promise<ChatReply | null> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    console.warn("[chat] GEMINI_API_KEY env missing — fallback chalega");
    return null;
  }
  const models = geminiModels();
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [
      { text: m.text },
      // Screenshot/photo — Gemini vision use dekh kar problem samjhega.
      ...((m.images?.length ? m.images : m.image ? [m.image] : [])
        .map((img) => ({ inlineData: { mimeType: img.mimeType, data: img.data } }))),
    ],
  }));
  const deadline = Date.now() + 40_000;
  for (const model of models) {
    if (Date.now() > deadline - 5_000) break;
    try {
      const res = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: `${SYSTEM_PROMPT}\n\nAbhi ka context: class="${ctx.className ?? ""}", page="${ctx.page}", chapter="${ctx.chapter}", level="${ctx.level}". User isi class par hai — jaankari isi class ki do, dusri class ki nahi. Chapter/level sirf screen ki haalat hai; user ne chat me na bola ho to problem ka chapter/level mat mano.` }],
            },
            contents,
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.7,
              // 700 kam padta tha: 2.5-flash ke thinking token bhi isi
              // hisse se katte hain, JSON aadha reh kar parse fail hota tha
              // aur chup-chaap fallback aa jata tha. Ab 1500 + thinking band.
              maxOutputTokens: 1800,
              ...(model.startsWith("gemini-2.5")
                ? { thinkingConfig: { thinkingBudget: 0 } }
                : {}),
            },
          }),
        },
        Math.min(18_000, Math.max(5_000, deadline - Date.now())),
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
      const explainedBefore = samjhayaGaya(messages);
      const lastUser = [...messages].reverse().find((m) => m.role === "user")?.text ?? "";
      const userText = messages.filter((m) => m.role === "user")
        .map((m) => m.text).join(" ");
      // Level sirf user ke bolne par (audit 22 Dec raat: bina bole
      // level maan liya gaya tha) — AI/context ka level rok do.
      const levelSaid = /basic|moderate|medium|advance|advanced|olympiad|mixed/i
        .test(userText);
      const safeLevel = levelSaid && typeof parsed.level === "string"
        ? parsed.level.slice(0, 50) : "";
      // Haan pehchan chaudi hai (23 Dec): theek hai/ok/ji haan/
      // bilkul/kar do/Devanagari sab haan, nahi wala kabhi nahi.
      const userHaan = pakkiHaan(lastUser);
      const binaSamjhaye = Boolean(parsed.summaryReady && parsed.summary)
        && !(explainedBefore && userHaan);
      // AI summaryReady karna bhool jaye par samjhaya gaya tha aur
      // user ne haan bola hai, to saar phir bhi aage jayega.
      const approved = Boolean(parsed.summary) && explainedBefore && userHaan;
      const replyText = binaSamjhaye
        ? `${scrubNames(parsed.reply, userText)}\n\nBoss, pehle sab cheez samajh lo — upar wali hi aapki problem hai, aur isko theek karne ke liye website me ye change karna hoga, jo team karegi aur team ki haan ke baad hi fix hoga. To ye change karna hoga — main isko fix karne ke liye bhej raha hoon, bhej dun? Sirf problem ka chhota saar jayega, hamari puri baat-cheet nahi. Saar "haan baaki" likh kar save kar liya hai taaki baat gayab na ho; fix aapki haan ke baad hi hoga. Samajh aa gaya hai to bas bol do "theek hai" ya "haan, change kar do".`
        : scrubNames(parsed.reply, userText);
      return {
        reply: replyText.slice(0, 2000),
        summaryReady: approved,
        // Saar apne shabdon me (Batch B point 12): AI/user ki
        // personal baat hu-ba-hu team tak nahi jayegi — sirf
        // dikkat ki kism jayegi, naam/email/phone scrub ke saath.
        summary: approved
          ? saarLine(HAAN_MARKER, userText, type, {
              chapter: typeof parsed.chapter === "string" && parsed.chapter ? scrubNames(parsed.chapter, userText) : "",
              level: safeLevel, page: ctx.page,
              photoCount: messages.reduce((n, m) => n + (m.role === "user" ? (m.imageCount || (m.hasImage ? 1 : 0)) : 0), 0),
            })
          : "",
        // Haan se pehle wala saar: problem saaf hai par haan baaki
        // hai to "haan baaki" likh kar save ho jaye, gayab na ho.
        // AI pehle jawab me summary khaali chhod de tab bhi, user ne
        // problem boli hai to haan-baaki saar server khud banayega —
        // pehle bolte hi baat save, beech me band ho to gayab nahi.
        pendingSummary: !approved && (
          (typeof parsed.summary === "string" && parsed.summary.trim())
          || (type !== "liked" && userText.trim().length >= 8
            && !/^(namaste|hello|hi|hey|hii+|boss|bhai)[\s!.]*$/i.test(userText.trim())
            && !/website chalana sikhao|kaise generate|teach me|how to (generate|use)/i.test(userText)))
          ? saarLine(HAAN_BAAKI_MARKER, userText, type, {
              chapter: typeof parsed.chapter === "string" && parsed.chapter ? scrubNames(parsed.chapter, userText) : "",
              level: safeLevel, page: ctx.page,
              photoCount: messages.reduce((n, m) => n + (m.role === "user" ? (m.imageCount || (m.hasImage ? 1 : 0)) : 0), 0),
            })
          : "",
        type,
        chapter: typeof parsed.chapter === "string" && parsed.chapter ? parsed.chapter.slice(0, 200) : ctx.chapter,
        level: safeLevel,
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
  const ip = clientIp(req);
  const rate = checkAiRateLimit("chat", ip);
  if (!rate.ok || !acquireAiSlot("chat", ip)) {
    console.warn("[chat] rate limit — bina-AI jawab ja raha hai");
    return NextResponse.json({ ...scrubReply(fallbackChat(messages, ctx), messages.filter((m) => m.role === "user").map((m) => m.text).join(" ")), mode: "fallback" });
  }
  try {
    const ai = await geminiChat(messages, ctx);
    releaseAiSlot("chat", ip);
    if (ai) return NextResponse.json({ ...ai, mode: "ai" });
    console.warn("[chat] saare Gemini model fail — fallback jawab ja raha hai");
  } catch (err) {
    releaseAiSlot("chat", ip);
    // AI down / key galat — baat rukni nahi chahiye, fallback chalega.
    // Par wajah server log me dikhegi, chup-chaap nahi.
    console.error("[chat] geminiChat unexpected fail:", err instanceof Error ? err.message : String(err));
  }
  return NextResponse.json({ ...scrubReply(fallbackChat(messages, ctx), messages.filter((m) => m.role === "user").map((m) => m.text).join(" ")), mode: "fallback" });
}
