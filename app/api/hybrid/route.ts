import { FIGURE_CATALOG_RULE } from "@/lib/figureCatalog";
import { NextResponse } from "next/server";
import { cleanDraft, gateMj05Figures, isMj05Class, isRataOrDuplicate, MJ05_AI_RULE, HYBRID_ANGLES, HYBRID_LEVELS, type AiDraft } from "@/lib/hybrid";
import { fingerprint, structuralKey } from "@/lib/duplicates";
import { geminiModels, noteGeminiFailure, noteGeminiSuccess } from "@/lib/geminiModels";
import {
  acquireAiSlotWait, aiReasonFromStatus, aiReasonText, checkAiRateLimit,
  chunkTexts, clientIp, fetchWithTimeout, isTimeoutError,
  levelShortfall, releaseAiSlot, shortfallTotal, type AiReason,
} from "@/lib/aiGuard";
import type { LevelKey } from "@/lib/getPlan";
import { figureQuotaOf, filterByScope, questionOutOfScope,
  resolveScope, scopeHasFigureConcept, scopeWithFamilies,
  specificConceptsIn } from "@/lib/sourceScope";
import { figureNeeded } from "@/lib/figure";
import { isPredeterminedTeacherEmail } from "@/lib/teacherSync";
import { chapterNeedsFigure } from "@/lib/figureTemplates";

// AI banana + check + 503 par dobara try — 2 minute se zyada lag sakta hai.
export const maxDuration = 300;

// Hybrid model server hissa (Manish order 20 Dec 2026):
// Teaching photo -> AI photo padhe -> sab level ke apne naye sawal banaye
// (book copy nahi, digit-badla rata nahi, har sawal ka angle alag) ->
// ALAG check pass me jawab verify ho -> tabhi sawal client bank me judein.
// Ek photo = 2 AI call (banana + check), halka Flash-Lite pehle —
// roz 5-6 DPP / 20 photo free seema ke andar. AI fail/limit ho to
// ok:false jayega; photo feedback se team tak pehle hi pahunchti hai aur
// DPP bank se banta rehta hai — user kabhi ruke nahi.

const IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_B64 = 2_800_000;

interface HybridBody {
  mode?: "photo" | "refill" | "pdf" | "translate";
  texts?: string[]; // translate: Hindi sawal/options ki list
  classNo?: number;
  className?: string; // teacher ki banayi class ka naam
  baseClassNo?: number; // custom class ka pakka level (teacher chunta hai)
  chapterName?: string;
  subTopicName?: string;
  note?: string;
  image?: { mimeType?: string; data?: string };
  images?: { mimeType?: string; data?: string }[]; // PDF ke page photo (batch)
  levels?: Partial<Record<LevelKey, number>>; // refill: kis level kitne
  needMcq?: number; // DPP ki kami bharna: bilkul itne MCQ chahiye
  needSubjective?: number; // DPP ki kami bharna: bilkul itne subjective
  referenceTexts?: string[]; // PDF/bank ke pattern reference sawal
  avoidTexts?: string[]; // bank ke maujooda sawal (rata/duplicate se bacho)
  subTopicNames?: string[]; // teacher ke sub-topic (poora chapter PDF)
  // Test Paper marks hisaab (Batch 2): AI ko pata ho kaun sa sawal
  // kitne marks ka hai — 5 wala lamba/mushkil, 2 wala chhota/seedha.
  testMarksPlan?: { two: number; three: number; five: number };
  // Source dayra pakka (CL03): page se nikli concept seema aur
  // figure type client record me save rehte hain, refill me
  // wahi seema yahan aati hai — checker bahar ka sawal fail kare.
  scopeConcepts?: string[];
  figureKinds?: string[];
  sourceHasFigure?: boolean;
  figureNeed?: number; // is batch me kam se kam itne figure sawal
}

function parseJson(text: string): unknown {
  let t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  const start = Math.min(...["{", "["].map((c) => { const i = t.indexOf(c); return i < 0 ? 1e9 : i; }));
  const end = Math.max(t.lastIndexOf("}"), t.lastIndexOf("]"));
  if (start < 1e9 && end > start) t = t.slice(start, end + 1);
  try { return JSON.parse(t); } catch { return null; }
}

// Har AI call samay-seema me (Batch 3, Problem 19): ek model zyada
// se zyada 75 second, poori koshish deadline ke andar. Fail ka asal
// karan (quota/bheed/timeout/bigda jawab) saath wapas jayega taaki
// user ko simple bhasha me sach pata chale.
interface GeminiResult { value: unknown; reason: AiReason }
async function geminiJson(prompt: string, image?: { mimeType: string; data: string } | { mimeType: string; data: string }[],
  maxTokens = 9000, accept?: (parsed: unknown) => boolean,
  deadlineMs = 150_000): Promise<GeminiResult> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) { console.warn("[hybrid] GEMINI_API_KEY missing"); return { value: null, reason: "no_key" }; }
  const deadline = Date.now() + deadlineMs;
  const models = geminiModels();
  const parts: Record<string, unknown>[] = [{ text: prompt }];
  for (const im of Array.isArray(image) ? image : image ? [image] : [])
    parts.push({ inlineData: { mimeType: im.mimeType, data: im.data } });
  let reason: AiReason = "bad_reply";
  // 503/429 asthayi hai — thoda ruk kar poori model list ek baar aur
  // try karo, par deadline ke andar hi, hamesha atakna band.
  for (let round = 0; round < 2; round++) {
    let transient = false;
    for (const model of models) {
      const remaining = deadline - Date.now();
      if (remaining < 5_000) return { value: null, reason: "timeout" };
    try {
      const res = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        { method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            contents: [{ role: "user", parts }],
            generationConfig: {
              responseMimeType: "application/json", temperature: 0.8,
              maxOutputTokens: maxTokens,
              ...(model.startsWith("gemini-2.5") ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
            },
          }) },
        Math.min(30_000, remaining));
      if (!res.ok) {
        reason = aiReasonFromStatus(res.status);
        // Atka/quota wala model kuch der peeche — har koshish
        // usi par samay na khaye (24 Dec, 121 sec wala case).
        noteGeminiFailure(model, res.status === 404 ? 60 * 60_000 : 10 * 60_000);
        // 429 = quota seema: ruk kar dobara try karne se quota
        // aur jalega, fayda nahi — agla model try karo, dusra
        // round sirf 503 (bheed) par (24 Dec).
        if (res.status === 503) transient = true;
        console.error(`[hybrid] Gemini ${model} HTTP ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`);
        continue;
      }
      const data = await res.json().catch(() => null);
      const text = (data?.candidates?.[0]?.content?.parts ?? [])
        .map((p: { text?: string }) => p?.text ?? "").join("");
      if (!text) { reason = "bad_reply"; console.error(`[hybrid] Gemini ${model} empty`); continue; }
      const parsed = parseJson(text);
      // Khaali/adhura JSON (sawal hi nahi) bhi fail hai — agla model try karo.
      if (parsed && (!accept || accept(parsed))) {
        noteGeminiSuccess(model);
        return { value: parsed, reason: "unknown" };
      }
      reason = "bad_reply";
      console.error(`[hybrid] Gemini ${model} ${parsed ? "khaali/adhura jawab" : "JSON parse fail"}`);
    } catch (err) {
      reason = isTimeoutError(err) ? "timeout" : "network";
      noteGeminiFailure(model);
      if (reason === "timeout" && Date.now() >= deadline - 5_000)
        return { value: null, reason };
      console.error(`[hybrid] Gemini ${model} fail:`, err instanceof Error ? err.message : String(err));
    }
    }
    if (!transient || round === 1) break;
    const wait = Math.min(6_000, Math.max(0, deadline - Date.now() - 20_000));
    if (wait < 2_000) break;
    console.error("[hybrid] sab model asthayi fail (503) — ruk kar dobara try");
    await new Promise((r) => setTimeout(r, wait));
  }
  return { value: null, reason };
}

const ANGLE_LIST = HYBRID_ANGLES.map((a) => `${a.key} (${a.hi})`).join(", ");

// Custom class ka level AI ko saaf mile: "Evening Batch (Class 8 level
// ke bachche)" — naam se andaza lagane par sawal galat level ke bante
// the aur checker sab fail kar deta tha (nayi class, 22 Dec).
function classLabelOf(body: HybridBody): string {
  const base = Number.isInteger(body.baseClassNo)
    && (body.baseClassNo as number) >= 3 && (body.baseClassNo as number) <= 12
    ? body.baseClassNo : undefined;
  const name = body.className?.trim();
  if (isMj05Class(name)) return "MJ 05 (Class 5 level ke bachche)";
  if (name && base) return `${name} (Class ${base} level ke bachche)`;
  if (name) return `${name} (teacher ki banayi class — chapter ke vishay par aam school level ke sawal)`;
  return `Class ${body.classNo ?? 10}`;
}

function makePrompt(body: HybridBody, want: Record<LevelKey, number>, extraNote = ""): string {
  const total = Object.values(want).reduce((a, b) => a + b, 0);
  const avoid = (body.avoidTexts ?? []).slice(0, 40)
    .map((t, i) => `${i + 1}. ${String(t).slice(0, 160)}`).join("\n");
  const reference = (body.referenceTexts ?? []).slice(0, 20)
    .map((t, i) => `${i + 1}. ${String(t).slice(0, 200)}`).join("\n");
  const marksNeed = body.testMarksPlan
    ? `\nTest Paper marks hisaab (पक्का): subjective में 2 marks के ${body.testMarksPlan.two}, 3 marks के ${body.testMarksPlan.three} और 5 marks के ${body.testMarksPlan.five} सवाल हैं। 5 marks वाला सवाल लंबा और मुश्किल बनाओ (दो-तीन चरण, case/figure वाला), 3 marks वाला बीच का, 2 marks वाला छोटा और सीधा। MCQ हमेशा 1 mark का है।`
    : "";
  const qualityNeed = `\nSawal quality (पक्की): अधूरा सवाल कभी नहीं — data वाला वाक्य पूरा हो, कोई number गायब न हो। नामुमकिन गणित कभी नहीं (जैसे 20, 5, 15 भुजाओं वाला त्रिभुज बन ही नहीं सकता)। दो हिस्से पूछो तो जवाब दोनों हिस्सों का दो। Figure पर जवाब मत छापो — figure पर सिर्फ दिया गया नाप हो। MCQ विकल्प tricky हों, सिर्फ ±1/±2 digit वाले नहीं, और नामुमकिन विकल्प बिल्कुल नहीं। गलत विकल्प जवाब के बहुत पास न हों — जवाब 15 या उससे बड़ा हो तो ±1 वाला विकल्प बिल्कुल नहीं, हर गलत विकल्प किसी आम गलती से बने ताकि अंदाज़े से काटना मुश्किल हो, पर सही जवाब एक ही हो और कोई विकल्प दोहराया न जाए। दो number वाले जवाब (जैसे x=2, y=3 या HCF/LCM) में सिर्फ पहला number बदल-बदल कर तीनों गलत विकल्प बिल्कुल मत बनाओ — हर गलत विकल्प अलग आम गलती से बने (एक में दूसरा हिस्सा गलत, एक में दोनों हिस्से गलत, एक आम हिसाब-गलती वाला), वरना सवाल reject होगा। एक ही जवाब दो रूप में विकल्प कभी नहीं — जैसे "6" और "06", "6.0" और "6", "1/2" और "2/4" दोनों सही हो जाएँगे, ऐसा MCQ reject होगा। Class 3-5 में ऋणात्मक संख्या बिल्कुल नहीं, Class 3 में दशमलव वाला सवाल/जवाब बिल्कुल नहीं। हर हिसाब सही लिखो — "12+5=18" जैसा गलत हिसाब सवाल या हल में आया तो सवाल reject होगा।`;
  const scopeNeed = body.scopeConcepts?.length
    ? `\nSource dayra (पक्का): इस PDF/page का concept दायरा सिर्फ इतना है — ${body.scopeConcepts.join(", ")}। इस दायरे से बाहर का concept वाला सवाल बिल्कुल मत बनाओ, चाहे वह उसी chapter के नाम से मिलता हो। Checker दायरे से बाहर का सवाल fail करेगा।`
    : "";
  const figureNeedLine = body.figureNeed
    ? `\nFigure hisaab (पक्का, code गिनेगा): इस batch में कम से कम ${body.figureNeed} सवाल source type की figure के साथ हों${body.figureKinds?.length ? ` (figure type: ${body.figureKinds.join(", ")})` : ""}। उन सवालों में नाप/जानकारी का कुछ हिस्सा figure पर रखो ताकि figure सच में ज़रूरी हो, सजावट वाली figure नहीं चलेगी।`
    : "";
  const typeNeed = body.needMcq != null || body.needSubjective != null
    ? `\nइस batch में बिल्कुल ${Math.max(0, body.needMcq ?? 0)} MCQ और ${Math.max(0, body.needSubjective ?? 0)} subjective सवाल बनाओ — DPP की कमी भरनी है, आधा-आधा वाला हिसाब इस batch पर नहीं चलेगा।`
    : "";
  // Prompt Devanagari me hai taaki sawal bhi Devanagari me banein
  // (Roman prompt par model Roman Hindi sawal de raha tha — live test).
  // MJ 05 me AI ko saaf mile ki bachcha Class 5 ka hai (Manish 21 Dec
  // raat) — dusri class ka naam pehle jaisa hu-ba-hu.
  const classLabel = classLabelOf(body);
  // Source-figure system sab classes ke liye (Manish 22 Dec latest).
  const figureRule = `18. Figure based सवाल — source जैसा figure, वैसा ही DPP में (Manish 21 Dec, पक्की): भेजे गए photo/PDF के page में जिस-जिस type की figure है, पहले उसका type पहचानो, और सवाल generate करते समय उसी type की आकृति नाप के साथ बनाओ — जैसा source में रहेगा, वैसा ही figure DPP के अंदर आएगा। जैसे page में चाँदा (protractor) से कोण नापने की figure है तो सवाल में चाँदे वाली ही आकृति आएगी, कोण की दूसरी भुजा सही degree के निशान पर होगी। figure सिर्फ वहीं बनाओ जहाँ सवाल figure के बिना बने ही ना — कोण नापना, आकृति में छुपा हिस्सा, graph/chart पढ़ना, जाल (net) या जुड़े ठोस की बनावट। जहाँ सारा data सवाल के text में है वहाँ figure बिल्कुल मत लगाओ, geometry में भी नहीं — जैसे घनाभ की विमाएँ 12, 10, 5 text में ही दे दीं तो घनाभ की आकृति सजावट है, वह reject होगी और text से "आकृति में" भी हटेगा। Source/PDF में figure type है तो उस type के सवाल सच में बनाओ: हर batch में कम से कम चौथाई सवाल उसी source type की figure के साथ हों, और उन सवालों में नाप का कुछ हिस्सा figure के labels पर रखो (text में सारा data मत दो), ताकि figure सच में ज़रूरी हो और DPP में source type दिखे। सवाल के text में आकृति का साफ ज़िक्र हो ("आकृति में...") और JSON में "figure" खाना दो: {"kind":"protractor","labels":["50°","O"],"values":[50]}। kind सिर्फ इनमें से हो: circle (वृत्त), triangle (त्रिभुज), right-triangle (समकोण त्रिभुज), rectangle (आयत), square (वर्ग), cube (घन), cuboid (घनाभ), cylinder (बेलन), cone (शंकु), sphere (गोला), graph, parallel-lines (समांतर रेखा), trapezium (समलंब), number-line (संख्या रेखा), bar-graph, protractor (चाँदा), angle (कोण), semicircle (अर्धवृत्त), clock (घड़ी), ruler (स्केल), set-square, compass (परकार), fraction-bar (भिन्न पट्टी), grid (जाली), hemisphere (अर्धगोला), frustum (शंकु-छिन्नक), pyramid (पिरामिड), prism (प्रिज़्म), net (घन/घनाभ का जाल), combined-solid (दो जुड़े ठोस), hollow-cylinder (खोखला बेलन/नली), l-shaped-solid (L-आकार के दो जुड़े घनाभाकार टुकड़े — labels क्रम से [लंबाई, खड़े टुकड़े की चौड़ाई, बीच की ऊँचाई, लेटे टुकड़े की गहराई, लेटे टुकड़े की ऊँचाई], आयतन = लंबाई × [खड़ी चौड़ाई×(बीच ऊँचाई+लेटी ऊँचाई) + लेटी गहराई×लेटी ऊँचाई], हिसाब खुद जाँच कर जवाब दो), stairs (सीढ़ी), tent (तंबू — नीचे बेलन, ऊपर शंकु), toy (खिलौना — अर्धगोला+बेलन), bucket (बाल्टी/छिन्नक), hollow-sphere (खोखला गोला), isosceles-triangle (समद्विबाहु त्रिभुज), equilateral-triangle (समबाहु त्रिभुज), circle-chord (वृत्त की जीवा — labels [जीवा का नाप, त्रिज्या का नाप]), circle-tangent (बाहरी बिंदु से स्पर्श रेखाएँ — labels [स्पर्श रेखा का नाप, त्रिज्या का नाप, कोण]), circle-angle (वृत्त में कोण/चक्रीय — labels [केंद्रीय कोण, परिधि कोण]), circle-sector (त्रिज्यखंड — labels [त्रिज्या का नाप, कोण]), parallelogram (समांतर चतुर्भुज — labels [A,B,C,D,आधार का नाप,ऊँचाई/भुजा का नाप]), rhombus (समचतुर्भुज), kite (पतंग-आकार), similar-triangles (दो समरूप त्रिभुज — labels [छोटी भुजा, बड़ी भुजा, छोटा आधार, बड़ा आधार]), height-distance (ऊँचाई-दूरी: मीनार/पेड़/नाव/पतंग — labels [ऊँचाई का नाप, दूरी का नाप, उन्नयन/अवनमन कोण, चीज़ का नाम], values [कोण degree]), coordinate-distance (निर्देशांक में दो बिंदुओं की दूरी — values [x1,y1,x2,y2]), symmetry-shape (सममिति रेखा वाली आकृति — values [रेखाओं की संख्या]), sphere-in-cylinder (बेलन के अंदर ठीक समाहित गोला, shading के साथ — labels [त्रिज्या का नाप]; बेलन की ऊँचाई = 2r, आयतन का अनुपात हिसाब से), hollow-hemisphere-bowl (खोखला अर्धगोलीय बर्तन/कटोरा — labels [अंदर की त्रिज्या r, बाहर की त्रिज्या R]; धातु का आयतन = ⅔π(R³−r³)), cylinder-hemisphere (टैंक/बर्तन: ऊपर बेलन, नीचे अर्धगोला — labels [त्रिज्या का नाप, बेलन की ऊँचाई h का नाप], नाप की बिंदु-रेखा और तीर के साथ; कुल आयतन = πr²h + ⅔πr³), cube-cylinder-cone (घन के अंदर बेलन, बेलन के अंदर शंकु — तीनों की ऊँचाई बराबर, labels [कोर का नाप, त्रिज्या का नाप]; कोर a हो तो त्रिज्या a/2), geometry-figure (कोई भी geometry आकृति हिस्सों से बनाओ — नीचे geo वाला तरीका), cone-hemisphere (ऊपर शंकु, नीचे अर्धगोला जुड़ा ठोस — labels [त्रिज्या का नाप, कुल ऊँचाई का नाप]; शंकु की ऊँचाई = कुल ऊँचाई − त्रिज्या, आयतन = ⅓πr²×शंकु ऊँचाई + ⅔πr³, हिसाब जाँच कर जवाब दो), hand-fan (हाथ पंखा — दो प्रकार के कागज़ के बराबर त्रिभुजाकार टुकड़े सिलकर बना, बारी-बारी दो shading — values [टुकड़ों की संख्या], labels [बराबर भुजा का नाप, आधार का नाप]; हर प्रकार का क्षेत्रफल = टुकड़ों की आधी संख्या × एक त्रिभुज का क्षेत्रफल, हीरोन सूत्र से हिसाब जाँच कर जवाब दो), composite-solid (नया जुड़ा ठोस — नीचे parts वाला तरीका), custom-outline (अनजान आकृति — नीचे points वाला तरीका)। Maths के सारे आम figure type पहले से तैयार हैं — Mensuration (घन, घनाभ, बेलन, शंकु, गोला, अर्धगोला, खोखला, बाल्टी, जाल, जुड़े ठोस, L-आकार, सीढ़ी, तंबू, खिलौना), Geometry (त्रिभुज के प्रकार, समांतर रेखा के कोण, वृत्त की जीवा/स्पर्श रेखा/वृत्त में कोण, समांतर चतुर्भुज, समचतुर्भुज, पतंग-आकार, समलंब, समरूप त्रिभुज), Trigonometry (समकोण त्रिभुज, ऊँचाई-दूरी मीनार/पेड़/नाव/पतंग), graph/निर्देशांक दूरी, चाँदा, घड़ी, स्केल, सममिति — source PDF/photo में जो figure दिखे, खुद पहचान कर वही kind चुनो, अध्यापक को हर figure अलग से बताना नहीं पड़ेगा। PDF के हर page की हर figure का type, उसके हिस्से और नाप/कोण ध्यान से पहचानो। labels में आकृति पर लिखने वाले नाम/नाप उसी क्रम में दो जो सवाल के number से मिलते हों — figure के नाप और सवाल के number एक ही हों, अलग-अलग बिल्कुल नहीं। "values" में: protractor/angle में कोण degree में [50], clock में [घंटा, मिनट], fraction-bar में [रंगा भाग, कुल भाग], grid में [खाने चौड़ाई में, खाने ऊँचाई में], graph/bar-graph में बिंदु/ऊँचाई के number। Source की figure का type list में न मिले तो भी सवाल रोको मत और गलत type की आकृति भी मत लगाओ — खुद पहचान कर वर्णन दो: (1) जुड़ा ठोस हो तो kind "composite-solid" रखो और "parts" में उसके हिस्से क्रम से दो, जैसे {"kind":"composite-solid","labels":["कुल ऊँचाई का नाप"],"parts":[{"kind":"hemisphere","labels":["7 सेमी"]},{"kind":"cylinder","labels":["7 सेमी","10 सेमी"]}],"description":"ऊपर अर्धगोला, नीचे बेलन"}।  (2) Geometry की कोई भी आकृति हो — चतुर्भुज के मध्यबिंदुओं से बना PQRS, वृत्त में व्यास के साथ चक्रीय चतुर्भुज, केंद्र O से जुड़े बिंदु और चाप, प्रतिवर्ती (reflex) कोण के साथ बढ़ाई गई रेखा, या कोई और — तो example-by-example type मत ढूँढो, आकृति को हिस्सों में तोड़कर kind "geometry-figure" रखो और "geo" खाने में वर्णन दो: बिंदु निर्देशांक 0-100 (y ऊपर की ओर) जैसे "A(15,15) B(85,15) C(72,85) D(18,85); mid P A B; mid Q B C; mid R C D; mid S D A; seg A-B; seg B-C; seg C-D; seg D-A; seg P-Q; seg Q-R; seg R-S; seg S-P"। हिस्से ये हैं: "seg A-B" रेखाखंड, "seg A-B dashed" टूटी रेखा, "arrow B-P" बढ़ाई गई रेखा तीर के साथ, "circle O r35" केंद्र O त्रिज्या 35 वाला वृत्त, "angle A O B 140°" कोण नाप के साथ, "reflex angle B O D 140°" प्रतिवर्ती कोण, "mid P A B" P, AB का मध्यबिंदु। वृत्त वाले उदाहरण: "O(50,50) A(15,50) B(85,50) C(68,82) D(28,78); circle O r35; seg A-B; seg A-D; seg D-C; seg C-B; seg A-C"। बिंदु वृत्त पर रखने हों तो केंद्र से दूरी त्रिज्या के बराबर रखो। (3) आकृति का आकार ही नया हो तो kind "custom-outline" रखो और "points" में आकृति के कोनों के बिंदु 0 से 100 के बीच क्रम से दो [x1,y1,x2,y2,...], labels में नाप दो और "description" में आकृति का साफ वर्णन लिखो। (4) वर्णन से भी सही आकृति बनना पक्का न हो तो figure खाना छोड़कर सवाल के text में आकृति का साफ वर्णन लिखो ताकि बिना figure भी सवाल समझ आए — सवाल कभी रुके नहीं। हर हाल में नाप का कुछ हिस्सा figure के labels पर रखो, सारा data text में मत दो, वरना figure सजावट मानकर हट जाएगी। Figure वाला सवाल भी साफ हो, फालतू बात नहीं (नियम 15)।`;
  return `तुम एक गणित अध्यापक के लिए DPP (रोज़ का अभ्यास) के सवाल बनाने वाले हो।
सबसे पहली और स्थायी (permanent) primary शर्त: पहले class समझो — ये paper ${classLabel} के बच्चे के लिए बन रहा है। हर सवाल उसी class के level पर बने: उसी class के concept पर IIT foundation / Olympiad / tricky सोच वाला सवाल, concept वही और हर सवाल का angle अलग। Class को देखते हुए सवाल student-friendly हो — बच्चे की सोच build up करनी है, डराना नहीं है। ऊपर की class का topic, भाषा या कठिनाई बिल्कुल नहीं, चाहे level advance/olympiad ही क्यों न हो।
${classLabel}, Chapter: "${body.chapterName ?? ""}"${body.subTopicName ? `, Sub-topic: "${body.subTopicName}"` : ""}।
${MJ05_AI_RULE}\n${body.mode === "photo" || body.mode === "pdf"
  ? "साथ में chapter के page/photo हैं — उन्हें ध्यान से पढ़ो: कौन सा concept, किस level तक पढ़ाया, सवाल का pattern कैसा है, page में chapter के example (हल किए हुए उदाहरण) कौन-कौन से हैं और exercise के सवाल कौन-कौन से हैं, हर example सवाल कितना लंबा है, और PDF में किस-किस TYPE के सवाल हैं — lengthy (लंबे case/कहानी वाले), figure based (आकृति वाले), tricky, या सीधे। Base/reference हमेशा यही PDF है: PDF में जिस-जिस type के सवाल हैं, उसी type के सवाल बनाओ (नियम 17)। उसी concept/pattern पर सवाल बनाओ, example/exercise वाली शर्त नीचे नियम 12 में है। PDF/page के दायरे से बाहर का सवाल बिल्कुल नहीं — page में जितना है वही आएगा, उससे आगे का topic/concept बिल्कुल नहीं, चाहे वह उसी chapter का अगला हिस्सा ही क्यों न हो।"
  : "इसी chapter/sub-topic के concept पर नए सवाल बनाओ। Chapter का नाम अध्यापक का अपना लिखा नाम हो सकता है — किताब के chapter नाम से अलग हो तो भी उसी विषय पर सवाल बनाओ, विषय बदलना बिल्कुल नहीं। Photo/PDF आया हो तो उसी pattern पर, न आया हो तो chapter नाम के विषय पर उसी class level के सवाल बनाओ। जो सवाल bank में पहले से हैं (नीचे avoid list) उन्हें दोबारा मत बनाओ। नियम 12 के हिसाब से बनाओ: Basic में exercise के बचे हुए सवाल हल्का modify करके ताकि पूरी exercise धीरे-धीरे एक बार cover हो जाए, Moderate में example जैसे सवाल (लंबाई example जैसी ही, concept हल्का change + angle change), Advance में exercise+example से बेहतर सवाल, Olympiad में exercise+example+Advance से बेहतर सवाल।"}
${body.note ? `अध्यापक का note: ${body.note}` : ""}
${!body.subTopicName && (body.subTopicNames ?? []).length ? `
ये पूरे chapter का PDF/photo है, एक sub-topic का नहीं। अध्यापक के sub-topic ये हैं:
${(body.subTopicNames ?? []).map((n, i) => `${i + 1}. ${n}`).join("\n")}
हर page/हिस्सा पढ़कर खुद पहचानो कि सवाल किस sub-topic का है। हर सवाल में "subTopic" में ऊपर की list से बिल्कुल वही नाम लिखो जिस sub-topic से सवाल बना है। सवाल उन सभी sub-topics में बाँटो जो page में दिखें — सारे सवाल एक ही sub-topic में मत डालो। जो हिस्सा किसी sub-topic से न मिले, उसके सवाल में "subTopic": "" लिखो।` : ""}

कुल ${total} सवाल बनाओ, level का हिसाब बिल्कुल ये:
- basic: ${want.basic} सवाल (exercise के सवाल हल्का change करके — नियम 12)
- moderate: ${want.moderate} सवाल (example के सवाल — लंबाई example जैसी ही, concept हल्का change + angle change — नियम 12)
- advance: ${want.advance} सवाल (exercise + example को ध्यान में रख कर उनसे बेहतर सवाल, पर उसी class के level में — नियम 12)
- olympiad: ${want.olympiad} सवाल (exercise + example + Advance तीनों को ध्यान में रख कर उनसे बेहतर, different Olympiad/IIT level सवाल, concept उसी class/chapter का ही — नियम 12)
हर level में आधे MCQ (4 विकल्प) और आधे subjective (solve-with-pen) रखो। ये सारी शर्तें subjective और MCQ दोनों पर एक जैसी लागू हैं।${typeNeed}${marksNeed}${qualityNeed}${scopeNeed}${figureNeedLine}
${reference ? `\nPDF/bank pattern reference — अध्यापक के दिए PDF से बने ये सवाल pattern की दिशा हैं। इनका type/pattern/level देखकर उसी दिशा में real different सवाल बनाओ (नियम 16-17), copy या सिर्फ digit बदला बिल्कुल नहीं। ये reference ही PDF का दायरा है — इन सवालों के concept से बाहर का कोई concept बिल्कुल नहीं आएगा, जितना PDF में है वही आएगा, आगे का topic बिल्कुल नहीं:\n${reference}` : ""}

सख्त नियम:
1. किताब/photo के सवाल COPY बिल्कुल नहीं। Concept वही, सवाल तुम्हारा अपना नया।
2. सिर्फ digit/number/नाम बदल कर वही सवाल दोबारा नहीं — ये रटा है, मना है। हर सवाल का ANGLE अलग हो।
3. Angle सिर्फ इनमें से चुनो, लगातार दो सवाल एक angle के न हों: ${ANGLE_LIST}।
4. भाषा: textHi सिर्फ देवनागरी अक्षर में आसान बोली वाली हिंदी — Roman Hindi बिल्कुल मना है, ऐसा सवाल reject हो जाएगा। किताबी शब्द नहीं (जैसे पुस्तक/उपग्रह नहीं)। textEn आसान English में वही सवाल — textEn खाली या Hindi में बिल्कुल नहीं, English paper में वही छपेगा। MCQ हो तो options के साथ optionsEn भी दो: वही चार विकल्प आसान English में, उसी क्रम में। answer के साथ answerEn भी दो: वही जवाब आसान English में (English Answer Key में वही छपेगा, Hindi जवाब वहाँ कभी नहीं जाएगा)। textEn में सवाल के सारे हिस्से हों — दूसरा हिस्सा (क्यों/दूसरा मान) English में गायब बिल्कुल नहीं, और टूटा वाक्य ("यह भी ?" जैसा) कभी नहीं। textEn पूरा सवाल हो, fragment बिल्कुल नहीं — "Volume of cube side 10 cm." जैसा अधूरा रूप कभी नहीं, "Find the volume of a cube with side 10 cm." जैसा पूरा वाक्य लिखो। answerEn भी पूरा सही English हो — "√2 irrational is" जैसा आधा-English टूटा जवाब कभी नहीं, "√2 is irrational" लिखो।
5. साफ format: कोई underline, bold निशान, LaTeX, $ या अजीब चिह्न नहीं। ये Maths का DPP है — सारे गणित के निशान बच्चों वाले रूप में लिखो: घात ऊपर छोटी (2⁵, x²), वर्गमूल √139, गुणा ×, भाग ÷, भिन्न सही रूप में (⁷⁄₈ जैसा)। Computer language बिल्कुल नहीं — 2^5, sqrt(), * गुणा, / वाला भिन्न कभी मत लिखो।
6. हर सवाल का एक ही पक्का जवाब हो। MCQ के 4 विकल्प अलग-अलग, जवाब उनमें से एक (answer में विकल्प का पूरा रूप लिखो, अक्षर नहीं)। विकल्प समझदारी वाले और मुमकिन हों — digit बदल-बदल कर अजीब विकल्प बिल्कुल नहीं। "12 और 12 के बीच", "22 और 12 के बीच" (उल्टा क्रम), HCF/LCM 0, ऋणात्मक लंबाई जैसा नामुमकिन विकल्प कभी नहीं। हर गलत विकल्प भी ऐसा हो जो बच्चा सच में सोच सकता है (पास की संख्या, आम गलती), भरने वाला विकल्प ("इनमें से कोई नहीं" आदि) नहीं।
7. solutionHi में छोटा साफ हल (2-4 line), जवाब तक का रास्ता, देवनागरी में। साथ में solutionEn भी दो: वही हल आसान English में (English Answer Key में वही छपेगा)।
8. सवाल किताब (RD Sharma) की तरह साफ और सीधा हो — जैसे किताब में होता है। Concept वही रहे, हर सवाल का angle अलग हो, और हर सवाल में एक छोटी सी trick छिपी रहे ताकि बच्चे की सोच धीरे-धीरे बने। Angle बदलना मतलब अजीबोगरीब तरीके से पूछना नहीं है।
9. बच्चा उसी class का है — सवाल उसके दिमाग के हिसाब से हो, student-friendly रहे। सवाल देखकर बच्चा डरे नहीं। भाषा आसान, एक सवाल में एक ही काम। लंबाई का balance रखो (नियम 14): सारे सवाल लंबे नहीं — कुछ लंबे, कुछ छोटे; Moderate में example जितना लंबा सवाल उतना ही लंबा रहेगा। घुमावदार या अजीब सवाल बिल्कुल नहीं।
10. कठिनाई धीरे-धीरे बढ़े — पहले आसान, फिर एक कदम कठिन, बच्चे को पता भी न चले कब high level आ गया। Paper ऐसा बिल्कुल न लगे जैसे ऊपर की class (जैसे Class 12) का paper दे दिया हो; level कितना भी ऊँचा हो, concept और भाषा उसी class की रहे।
11. Level का नाम सवाल के text में कभी मत लिखो — basic/moderate/advance/olympiad/enrichment/उन्नत जैसा कोई tag या शब्द सवाल में नहीं आएगा। Level सिर्फ JSON के "level" खाने में रहेगा, बच्चे को paper पर कभी नहीं दिखेगा।
12. Example/Exercise वाली शर्त (Manish 21 Dec, पक्की — subjective और MCQ दोनों पर एक जैसी): भेजे गए PDF/photo के page में chapter के example (हल किए हुए उदाहरण) और exercise के सवाल दोनों होते हैं। बच्चों को example और exercise दोनों बनवाना है, और exam में exercise वाला सवाल पूछा जाएगा। Level के हिसाब से बिल्कुल ऐसा करो:
   (क) BASIC = exercise के सवाल: exercise में जितने भी सवाल हैं, वे सब के सब एक बार हो जाने चाहिए — पहले वही exercise के सवाल हल्का सा change करके Basic में लाओ, ताकि पूरी exercise धीरे-धीरे एक बार cover हो जाए, कोई exercise सवाल छूटे नहीं और एक ही exercise सवाल दोबारा repeat न हो (नीचे avoid list में जो आ चुका है उसे छोड़कर बचे हुए लो)। हल्का change मतलब: concept और कठिनाई वही, पर संख्या/नाम/स्थिति/पूछने का छोटा रूप बदल दो; किताब का सवाल सीधा copy बिल्कुल नहीं, और सिर्फ digit बदलना भी काफी नहीं — छोटा सा रूप/स्थिति का बदलाव साथ रखो। जब पूरी exercise एक बार cover हो जाए और exercise के सवाल खत्म हो जाएँ, तो Basic में AI खुद उसी topic से नए angle वाले सवाल बनाए ताकि सोच build up होती रहे — वही exercise सवाल घुमा-फिरा कर repeat नहीं।
   (ख) MODERATE = example के सवाल: Moderate में example का ही सवाल लो, पर हल्का change करके — class में अध्यापक example कराएगा ही, DPP में बिल्कुल वही सवाल आएगा तो बच्चे को लगेगा ये तो किया हुआ है। बदलाव ऐसा हो: सवाल की लंबाई SAME रहे — example जितना लंबा है, Moderate सवाल भी उतना ही लंबा, भाषा भी उतनी ही लंबी (लंबे सवाल solve करने के लिए बच्चे का दिमाग तैयार होना चाहिए, सवाल छोटा मत करो); concept हल्का सा change रहे और angle भी change रहे, ताकि बच्चा सिर्फ concept पकड़ कर न बैठ जाए, उसे सोचना पड़े। Example सीधा copy बिल्कुल नहीं। सारे example इसी तरह Moderate में एक-एक करके आ जाएँ; example खत्म हो जाएँ तो Moderate में AI खुद example जैसी लंबाई और सोच वाले नए सवाल बनाए।
   (ग) ADVANCE = exercise + example से बेहतर: Advance में AI exercise और example दोनों को ध्यान में रख कर उनसे BEHTAR (बेहतर) सवाल खुद तैयार करे — concept वही, सोच एक कदम गहरी, छोटी trick छिपी हुई। Class का पूरा ध्यान रहे: इतना ज़्यादा advanced बिल्कुल नहीं कि class से बाहर हो जाए।
   (घ) OLYMPIAD = exercise + example + Advance से बेहतर: Olympiad में AI exercise, example और Advance level के सवाल — तीनों को ध्यान में रख कर उनसे BEHTAR और different Olympiad/IIT level का सवाल खुद बनाए, class के हिसाब से — उसी class के concept पर, ऊपर की class का topic/कठिनाई बिल्कुल नहीं।
   Page में example/exercise के सवाल न दिखें तो भी यही सोच रखो: Basic नींव वाला, Moderate example जैसी लंबाई और सोच वाला, Advance उससे बेहतर, Olympiad सबसे बेहतर — सारे उसी class के level में।
13. MCQ वाली शर्त (Manish 21 Dec, पक्की): हर MCQ सवाल TRICKY हो — सीधा कुछ भी नहीं पूछना है। सारा का सारा MCQ tricky होना चाहिए ताकि बच्चों को अभी से trick वाले सवाल की आदत पड़े। MCQ सवाल लंबा भी रह सकता है (example/exercise जैसी लंबाई, नियम 12 और 14 के हिसाब से)। लेकिन trick उसी level की हो — इतना ज़्यादा tricky बिल्कुल नहीं कि सवाल उसके level से बाहर हो जाए। Subjective पर भी नियम 12 की वही शर्तें लागू हैं।
15. साफ सवाल, कोई भटकाव नहीं (Manish 21 Dec, पक्की): सवाल में सिर्फ question की language हो और क्या निकालना है वही हो। भटकाने वाली फालतू बात बिल्कुल नहीं — न जगह-कहानी ("मंदिर के पास —", "दुकान पर —"), न "उल्टा सवाल:" जैसा label, न "सोचकर हल कीजिए / तरीका भी लिखिए / पूरा हल लिखिए" जैसी generic हिदायत, न extra भाग जोड़ना। Concept वही रहे, pattern real में change हो — जगह/label/हिदायत जोड़ना pattern change नहीं माना जाएगा। Level भी सच में उसी level का हो: basic सवाल को advance/olympiad मत बनाओ, और advance/olympiad में सच में उस level की सोच/trick हो, सिर्फ लंबी भाषा नहीं।
16. दिशा अध्यापक के दिए सवालों से (Manish 21 Dec, पक्की): अध्यापक खुद question bank, example और exercise दे रहा है — AI उन्हें देखकर IDEA ले कि किस type का सवाल generate होना चाहिए। उसी type, उसी level और उसी pattern के आस-पास रहकर real different सवाल बनाओ। Exercise/example/bank ही सवाल की दिशा है; उससे हटकर कुछ से कुछ बनाना कामचोरी है, बिल्कुल नहीं चलेगा। दिशा वही, सवाल नया — copy नहीं, सिर्फ digit बदला भी नहीं।
17. PDF base aur type mixing (Manish 21 Dec, पक्की): DPP market में standard लगना चाहिए — book वाले type के सवाल। Base/reference हमेशा अध्यापक का दिया PDF/question bank/example/exercise रहेगा। PDF में जिस-जिस type के सवाल हैं — lengthy, figure based, tricky, सीधे — AI उसी type के सवाल generate करे, और उसी base पर Advance और Olympiad level के सवाल भी तैयार करे। Mixing रखो: कुछ सवाल lengthy, कुछ figure based, कुछ tricky, बाकी सामान्य — सारे सवाल lengthy नहीं, और Advance/Olympiad सिर्फ figure/lengthy based भी नहीं, वे हर type के हो सकते हैं। PDF में figure based सवाल हैं तो उसी type की figure वाले सवाल बनाओ जहाँ सवाल को figure चाहिए — हर सवाल में figure ज़बरदस्ती नहीं। PDF में lengthy सवाल हैं तो lengthy सवाल भी दो। दो base हमेशा ध्यान में रहें: एक, syllabus के हिसाब से बच्चे के marks बेहतर हों ताकि coaching चले; दूसरा, बच्चे का दिमाग इतना build up हो कि आगे बड़े exam के लिए तैयार हो।
${figureRule}
${FIGURE_CATALOG_RULE}
20. हर type का सवाल (23 Dec, पक्की): PDF/photo में जिस-जिस type के सवाल हैं — पहचान, figure में नाम, अंतर लिखना, खाली जगह भरना, नापना, lengthy, tricky — हर type का कम से कम एक सवाल batch में आए। एक ही type के सवाल शब्द/अंक बदलकर बार-बार मत बनाओ (10 सवाल में एक type ज़्यादा से ज़्यादा 2 बार)। English सवाल की भाषा बिल्कुल साफ़ हो — "Find the look at the ruler", "Find the a line segment" जैसी गलती कभी नहीं। Hindi भी साफ़ हो। Figure में point scale के निशान पर dot के साथ हो, ऊपर-नीचे अलग नाम नहीं।
19. Lengthy सवाल (Manish 21 Dec, पक्की): हर batch में कुछ सवाल सच में lengthy हों — example/case type के, 4-6 line के, जिनमें बच्चा पूरी स्थिति पढ़कर सोचे। Moderate में example जितना लंबा सवाल उतना ही लंबा (नियम 12)। Lengthy का मतलब फालतू बात जोड़ना नहीं है (नियम 15) — लंबाई असली स्थिति/जानकारी से आए। बाकी सवाल सामान्य लंबाई के रहें, balance बना रहे (नियम 14)।
14. लंबाई का balance (Manish 21 Dec): सारे सवाल लंबे नहीं हो जाने चाहिए — कुछ लंबे, कुछ छोटे, ऐसा balance रखो कि paper बेकार न बढ़े। Target ऐसा समझो जैसे 40 सवाल 2 page में fit हो जाएँ, पर ये पक्की शर्त नहीं है — कभी 20 सवाल भी बन सकते हैं, कभी 100 MCQ भी। बस हर बार लंबाई का balance ध्यान में रहे: Moderate के example-जैसे लंबे सवाल अपनी जगह, बाकी सवाल उतने ही लंबे जितने ज़रूरी हों।
${avoid ? `\nये सवाल bank में पहले से हैं — इन जैसा (digit बदला भी) बिल्कुल मत बनाओ:\n${avoid}` : ""}

${extraNote}
जवाब सिर्फ इस JSON में दो, बाहर कुछ नहीं:
{"pattern":"page का concept दायरा (सिर्फ page में पढ़ाए concept के नाम, comma से) + figure type list (page में figure हो तो kind के नाम, न हो तो figure: none) — एक line में","questions":[{"level":"basic|moderate|advance|olympiad","type":"mcq|solve","angle":"angle key","textHi":"देवनागरी सवाल","textEn":"...","options":["...","...","...","..."],"optionsEn":["...","...","...","..."],"answer":"...","answerEn":"...","solutionHi":"देवनागरी हल","solutionEn":"English solution","subTopic":"sub-topic का नाम या खाली","figure":{"kind":"circle","labels":["O","7 सेमी"]}}]}
Subjective में options मत दो। Figure based सवाल में ही "figure" खाना दो, बाकी सवालों में figure मत दो।`;
}

// Checker sakht (Batch 3): AI checker ko class/chapter/sub-topic/
// level/marks sab batao, taaki woh level aur topic ki bandish bhi
// jaanch sake. Na-mumkin vikalp, galat jawab, figure par jawab —
// teeno fail. Code wali jaanch (cleanDraft + rata) isse pehle ho
// chuki hoti hai; ye dusri, soch wali jaanch hai.
interface CheckContext {
  classLabel: string; chapterName: string; subTopicName: string;
  testMarksPlan?: { two: number; three: number; five: number };
  // PDF dayra (CL03, Manish 22 Dec raat): reference sawal hi
  // seema hai — unke concept se bahar ka sawal checker fail kare.
  referenceTexts?: string[];
  scopeConcepts?: string[];
}
async function verifyDrafts(
  drafts: AiDraft[], ctx: CheckContext, deadline: number,
): Promise<{ passed: AiDraft[]; reason: AiReason }> {
  if (!drafts.length) return { passed: [], reason: "check_failed" };
  // Chhote batch me check — lambi list par model ka JSON bigadta tha
  // aur saare sawal ruk jate the (live test 20 Dec).
  // Batch saath-saath check (24 Dec): ek ke baad ek check me
  // har batch alag samay khata tha aur paper/photo atakta tha.
  const batches: AiDraft[][] = [];
  // Batch 12 ka (24 Dec): 6 wale batch me 24 sawal par 4 checker
  // AI call jalti thi — quota ki asal bheed yahin se banti thi.
  for (let i = 0; i < drafts.length; i += 12)
    batches.push(drafts.slice(i, i + 12));
  const results = await Promise.all(batches.map(async (batch) => {
    let reason: AiReason = "check_failed";
    const list = batch.map((d, j) =>
      `${j + 1}. [level: ${d.level}] [${d.type === "mcq" ? "MCQ, 1 mark" : "subjective"}] ${d.textHi}`
      + `${d.figure ? ` Figure: ${d.figure.kind} labels: ${(d.figure.labels ?? []).join(", ")}${d.figure.values?.length ? ` values: ${d.figure.values.join(", ")}` : ""}` : ""}`
      + `${d.options ? ` Vikalp: ${d.options.join(" | ")}` : ""}`
      + ` — Diya jawab: ${d.answer} — Diya hal: ${d.solutionHi.slice(0, 300)}`).join("\n");
    const marksLine = ctx.testMarksPlan
      ? `Test Paper marks hisaab: subjective me 2 marks ke ${ctx.testMarksPlan.two}, 3 marks ke ${ctx.testMarksPlan.three}, 5 marks ke ${ctx.testMarksPlan.five} sawal hain; MCQ 1 mark ka hai. 5 marks wala sawal lamba/mushkil (do-teen charan) hona chahiye, 2 marks wala chhota/seedha — isse ulta ho to fail karo.`
      : "Ye DPP hai, marks nahi hain.";
    const prompt = `Tum ek sakht Maths checker ho. Ye sawal ${ctx.classLabel} ke bachche ke liye hain, Chapter: "${ctx.chapterName}"${ctx.subTopicName ? `, Sub-topic: "${ctx.subTopicName}"` : ""}. Chapter ka naam teacher ka apna likha naam ho sakta hai (kitab se alag) — sawal usi vishay ka ho to sirf naam alag hone par fail mat karo. ${marksLine}
Har sawal ko KHUD hal karke dekho. Inme se ek bhi galti ho to sawal FAIL karo, daya bilkul nahi:
1. Diya jawab galat hai, ya hal jawab tak nahi pahunchta, ya do hisse poochhe par jawab ek hisse ka hai.
2. MCQ me ek se zyada vikalp sahi hai, ya sahi jawab vikalpo me hai hi nahi.
3. Koi vikalp na-mumkin hai — jaise "12 aur 12 ke beech", "22 aur 12 ke beech" ulta kram, HCF/LCM 0, rinatmak lambai/kshetrafal, prayikta 1 se zyada, 360 degree se bada kon, ya digit badal-badal kar banaya ajeeb vikalp.
4. Figure par jawab chhapa hai (figure ke label me wahi maan jo nikalna tha), ya figure ke naap sawal ke number se nahi milte, ya figure ka type sawal se alag hai.
5. Sawal is chapter/sub-topic se bahar ke concept ka hai, ya upar ki class ka topic/bhasha/kathinai hai.${ctx.referenceTexts?.length ? " Neeche PDF reference sawal diye hain — wahi PDF ka dayra hai. Jo sawal un reference ke concept se bahar ka hai (PDF me jitna hai usse aage ka topic), use FAIL karo, chahe woh chapter ke naam se milta ho." : ""}${ctx.scopeConcepts?.length ? ` Source concept dayra pakka hai: ${ctx.scopeConcepts.join(", ")}. Is dayre se bahar ke concept wala sawal FAIL karo.` : ""}
6. Level/tricky ka andaaz pasand na aaye to sirf is karan fail mat karo — jawab sahi, vishay sahi aur class level ke aas-paas ho to pass karo. Sirf tab fail karo jab sawal saaf taur par upar ki class ka ho.
7. Sawal adhoora hai (number/data gayab), na-mumkin ganit hai (jaise 20, 5, 15 bhujao wala tribhuj), ya computer wale nishan hain (2^5, sqrt(), * guna, / wala bhinn) — nishan bachcho wale roop me hon: power upar chhoti, √, ×, ÷.
8. Sawal ke text me level tag (basic/advance/olympiad/enrichment/unnat) hai. Chhoti faltu baat (jagah-kahani, generic hidayat) par fail mat karo.
Lengthy sawal (example/case type, 4-6 line) bilkul chalega — lambai ke karan kabhi fail mat karo.
${ctx.referenceTexts?.length ? `PDF reference sawal (yahi dayra hai):\n${ctx.referenceTexts.slice(0, 12).map((t, i) => `${i + 1}. ${String(t).slice(0, 200)}`).join("\n")}\n` : ""}Sawal:\n${list}\n
Jawab sirf is JSON me do, har sawal ke liye ek entry: {"verdicts":[{"n":1,"pass":true},{"n":2,"pass":false}]}`;
    const remaining = deadline - Date.now();
    if (remaining < 8_000) return { passed: [] as AiDraft[], reason: "timeout" as AiReason };
    const res = await geminiJson(prompt, undefined, 1500,
      (p) => Array.isArray(p) ? p.length > 0
        : Array.isArray((p as { verdicts?: unknown[] })?.verdicts)
          && ((p as { verdicts: unknown[] }).verdicts.length > 0),
      Math.min(90_000, remaining));
    const parsed = res.value as
      { verdicts?: Record<string, unknown>[] } | Record<string, unknown>[] | null;
    const verdicts = Array.isArray(parsed) ? parsed : parsed?.verdicts;
    if (!verdicts?.length) {
      console.error(`[hybrid] verify batch fail: ${res.reason}`);
      // is batch ke sawal bank me nahi, baaki batch chalega
      return { passed: [] as AiDraft[], reason: res.reason };
    }
    const pass = new Set(verdicts
      .filter((v) => v.pass === true || v.correct === true || v.ok === true)
      .map((v) => Number(v.n ?? v.index ?? v.q)));
    return { passed: batch.filter((_, j) => pass.has(j + 1)), reason };
  }));
  const passed = results.flatMap((r) => r.passed);
  const reason = results.find((r) => r.reason !== "check_failed")?.reason
    ?? "check_failed";
  return { passed, reason };
}

const failJson = (reason: AiReason, extra: Record<string, unknown> = {},
  status = 200) => NextResponse.json(
  { ok: false, reason, message: aiReasonText(reason, "wa"),
    messageEn: aiReasonText(reason, "en"), ...extra }, { status });


// Login wala tay teacher pakka karo (24 Dec): client token bhejta
// hai, server Supabase se email jaanchta hai — sirf tay teacher
// email ko zyada AI seema milegi, jhootha token kaam nahi karega.
// Jaanch ka jawab 5 minute yaad rakho, har mang par nayi jaanch
// ka kharch na ho. Token na ho/galat ho to bina-login seema.
const teacherTokenCache = new Map<string, number>();
async function isTeacherRequest(req: Request): Promise<boolean> {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!token || !url || !anon) return false;
  const cached = teacherTokenCache.get(token);
  if (cached && cached > Date.now()) return true;
  try {
    const res = await fetchWithTimeout(`${url}/auth/v1/user`,
      { headers: { apikey: anon, Authorization: `Bearer ${token}` } },
      5_000);
    if (!res.ok) return false;
    const user = await res.json().catch(() => null) as
      { email?: string } | null;
    if (!isPredeterminedTeacherEmail(user?.email)) return false;
    if (teacherTokenCache.size > 50) teacherTokenCache.clear();
    teacherTokenCache.set(token, Date.now() + 5 * 60_000);
    return true;
  } catch { return false; }
}

export async function POST(req: Request) {
  let body: HybridBody;
  try { body = await req.json() as HybridBody; } catch {
    return NextResponse.json({ ok: false, reason: "bad_json" });
  }
  // Bina login AI kharch ki seema (Problem 29): DPP bina login wala
  // design waisa hi, par AI mang par rate limit + ek saath chal rahe
  // kaam ki seema, taaki quota koi khaali na kar paye.
  const ip = clientIp(req);
  // Har kaam ka alag hissa (24 Dec): peeche wala refill teacher
  // ke photo/PDF ki seema kabhi nahi khayega — yahi har class
  // me "too many AI requests" ki asal wajah thi.
  const bucket = body.mode === "translate" ? "translate"
    : body.mode === "photo" ? "photo"
    : body.mode === "pdf" ? "pdf"
    : body.mode === "refill" ? "refill" : "hybrid";
  const teacher = await isTeacherRequest(req);
  const rate = checkAiRateLimit(bucket, ip, Date.now(), { teacher });
  if (!rate.ok)
    return failJson("rate_limited", { retryAfterSec: rate.retryAfterSec }, 429);
  // Bheed par turant fail nahi, kataar me ruk kar chalega.
  // Refill peeche ka kaam hai — ek hi chalega, teacher ka
  // photo/PDF aage rahega.
  const maxFlight = bucket === "refill" ? 1 : teacher ? 3 : 2;
  if (!await acquireAiSlotWait(bucket, ip, 45_000, maxFlight))
    return failJson("rate_limited", { retryAfterSec: 30 }, 429);
  try {
    return await handleHybrid(body);
  } finally {
    releaseAiSlot(bucket, ip);
  }
}

async function handleHybrid(body: HybridBody) {
  // Input ki seema pakki — bahut lambi list/note AI kharch badhati hai.
  body = { ...body,
    className: String(body.className ?? "").slice(0, 60) || undefined,
    chapterName: String(body.chapterName ?? "").slice(0, 200),
    subTopicName: String(body.subTopicName ?? "").slice(0, 200),
    note: String(body.note ?? "").slice(0, 500) || undefined,
    subTopicNames: (Array.isArray(body.subTopicNames) ? body.subTopicNames : [])
      .slice(0, 40).map((n) => String(n).slice(0, 120)),
    avoidTexts: (Array.isArray(body.avoidTexts) ? body.avoidTexts : [])
      .slice(0, 60).map((t) => String(t).slice(0, 500)),
    referenceTexts: (Array.isArray(body.referenceTexts) ? body.referenceTexts : [])
      .slice(0, 20).map((t) => String(t).slice(0, 500)),
    scopeConcepts: (Array.isArray(body.scopeConcepts) ? body.scopeConcepts : [])
      .slice(0, 40).map((t) => String(t).slice(0, 60)),
    figureKinds: (Array.isArray(body.figureKinds) ? body.figureKinds : [])
      .slice(0, 20).map((t) => String(t).slice(0, 60)),
    sourceHasFigure: Boolean(body.sourceHasFigure),
    figureNeed: Number.isFinite(body.figureNeed)
      ? Math.min(30, Math.max(0, Math.round(body.figureNeed as number)))
      : undefined,
  };
  // Purane History DPP ka English roop: anuvaad chhote tukdo me
  // (Problem 35) — bada DPP (40+ sawal) ek call me atakta tha.
  if (body.mode === "translate") {
    const texts = (Array.isArray(body.texts) ? body.texts : [])
      .map((t) => String(t ?? "").slice(0, 600)).filter((t) => t.trim())
      .slice(0, 240);
    if (!texts.length) return NextResponse.json({ ok: false, reason: "no_texts" });
    const out: string[] = [];
    for (const chunk of chunkTexts(texts, 12, 3000)) {
      const prompt = `Translate each Hindi maths question/option below into simple, correct English for a school DPP paper. Keep every number, symbol, name and maths sign exactly as it is. Do not add or remove anything. Output ONLY JSON: {"texts":["...","..."]} with exactly ${chunk.length} entries, in the same order. No Devanagari letters anywhere in the output.\n\n${chunk.map((t, i) => `${i + 1}. ${t}`).join("\n")}`;
      let got: string[] = [];
      let lastReason: AiReason = "bad_reply";
      for (let attempt = 0; attempt < 2 && !got.length; attempt++) {
        const res = await geminiJson(prompt, undefined, 4000,
          (p) => Array.isArray((p as { texts?: unknown[] })?.texts)
            && ((p as { texts: unknown[] }).texts.length === chunk.length),
          75_000);
        const parsed = res.value as { texts?: unknown[] } | null;
        const vals = (parsed?.texts ?? []).map((t) => String(t ?? "").trim());
        if (vals.length === chunk.length
            && vals.every((t) => t && !/[\u0900-\u097f]/.test(t))) got = vals;
        else lastReason = res.value ? "bad_reply" : res.reason;
      }
      if (!got.length) return failJson(lastReason);
      out.push(...got);
    }
    return NextResponse.json({ ok: true, texts: out });
  }
  const chapterName = String(body.chapterName ?? "").trim();
  if (!chapterName) return failJson("no_chapter");
  const classNo = Math.round(Number(body.classNo) || 0);
  if (!((classNo >= 3 && classNo <= 10) || (classNo >= 101 && classNo <= 999)))
    return NextResponse.json({ ok: false, reason: "bad_class",
      message: "class sahi nahi hai", messageEn: "class is not valid" });
  const image = body.image && IMAGE_MIMES.includes(body.image.mimeType ?? "")
    && typeof body.image.data === "string" && body.image.data.length <= MAX_IMAGE_B64
    && /^[A-Za-z0-9+/=]+$/.test(body.image.data)
    ? { mimeType: body.image.mimeType as string, data: body.image.data } : undefined;
  if (body.mode === "photo" && !image) return failJson("bad_photo");
  // PDF batch: ek baar me zyada se zyada 6 page photo, kul size seema me.
  const images = (Array.isArray(body.images) ? body.images : [])
    .filter((im) => IMAGE_MIMES.includes(im?.mimeType ?? "")
      && typeof im?.data === "string" && /^[A-Za-z0-9+/=]+$/.test(im.data))
    .slice(0, 6)
    .map((im) => ({ mimeType: im.mimeType as string, data: im.data as string }));
  if (body.mode === "pdf" && (!images.length
      || images.reduce((a, im) => a + im.data.length, 0) > 4_200_000))
    return failJson("bad_pdf");

  // Ek photo = sab level 6+6+6+6 = 24. Refill/PDF = jo level kam, utne hi.
  const want: Record<LevelKey, number> = body.mode === "refill" || body.mode === "pdf"
    ? { basic: 0, moderate: 0, advance: 0, olympiad: 0,
        ...Object.fromEntries(Object.entries(body.levels ?? {})
          .map(([k, v]) => [k, Math.min(12, Math.max(0, Math.round(Number(v) || 0)))])) }
    : { basic: 6, moderate: 6, advance: 6, olympiad: 6 };
  const totalWant = Object.values(want).reduce((a, b) => a + b, 0);
  if (!totalWant)
    return NextResponse.json({ ok: false, reason: "nothing_wanted" });

  const classLabel = classLabelOf(body);
  // Dayra har raste par pakka (Batch B, point 4/9): kami
  // bharne (deficit/last-resort) wala rasta PDF-backed na ho
  // to pehle scopeConcepts bhejta hi nahi tha, aur sirf
  // "Geometry" naam par dayra khaali reh jata tha — AI refill
  // sawal bina dayra-check paper me aa jata tha. Ab kram:
  // save kiya source dayra, phir chapter/sub-topic ka khaas
  // concept, phir reference/bank pattern ka concept, phir aam
  // chapter naam ka chauda dayra. Photo/PDF me page padhne ke
  // baad pattern se seema aur tang hogi (neeche).
  let scopeConcepts = resolveScope({
    saved: body.scopeConcepts,
    names: [chapterName, body.subTopicName, body.note,
      ...(body.subTopicNames ?? [])],
    referenceTexts: body.referenceTexts,
  });
  // Figure quota bina PDF/bank bhi (Batch A point 2): naya
  // chapter/class ho aur chapter khud figure wala ho
  // (mensuration, triangle, construction, solid...) to quota
  // chapter ke naam se hi lagega — pehle PDF/bank na hone par
  // quota 0 reh jata tha aur figure aata hi nahi tha.
  const figureTopic = chapterNeedsFigure(chapterName,
    String(body.subTopicName ?? ""))
    || (body.subTopicNames ?? []).some((n) =>
      chapterNeedsFigure(chapterName, n));
  let sourceHasFigure = Boolean(body.sourceHasFigure
    || body.figureKinds?.length
    // Symmetry/kon/scale jaisa dayra khud figure wala hai.
    || scopeHasFigureConcept(scopeConcepts)
    || figureTopic);
  let figureQuota = body.figureNeed
    ? body.figureNeed
    : (sourceHasFigure ? figureQuotaOf(totalWant) : 0);
  const checkCtx: CheckContext = { classLabel, chapterName,
    subTopicName: String(body.subTopicName ?? ""),
    testMarksPlan: body.testMarksPlan,
    referenceTexts: body.referenceTexts,
    scopeConcepts };
  // Poori mang ki samay-seema (Batch A, point 2): banana + jaanch
  // + top-up sab mila kar 165 second ke andar — nayi class ka
  // anjaan chapter 3 minute se zyada atkana band. Samay khatam
  // ho to imaandaar timeout karan ke saath ruko, atakna nahi.
  const deadline = Date.now() + 165_000;
  // Rata server par hi roko (Batch 3): bank ke sawal (avoid list) aur
  // is mang me pehle bane sawal — digit-badla copy checker tak bhi
  // nahi jayega, quota bhi bachega.
  const rataPool = (body.avoidTexts ?? []).map((textHi) => ({
    textHi, topicId: "ai-server",
    fingerprint: fingerprint(textHi),
    structuralKey: structuralKey(textHi, "ai-server") }));
  const desiredMcq = body.needMcq != null
    ? Math.min(totalWant, Math.max(0, Math.round(body.needMcq)))
    : Math.round(totalWant / 2);

  let verified: AiDraft[] = [];
  let madeCount = 0;
  let pattern = "";
  let lastReason: AiReason = "bad_reply";
  // Poore sawal (Problem 36): aadhe milne par rukna band. Kami jis
  // level/type me hai, sirf wahi dobara maango (top-up), zyada se
  // zyada 3 koshish, deadline ke andar.
  for (let attempt = 0; attempt < 4; attempt++) {
    const gotPerLevel: Partial<Record<LevelKey, number>> = {};
    for (const d of verified) gotPerLevel[d.level] = (gotPerLevel[d.level] ?? 0) + 1;
    const missing = levelShortfall(want, gotPerLevel);
    const missingTotal = shortfallTotal(missing);
    const mcqGot = verified.filter((q) => q.type === "mcq").length;
    const missingMcq = Math.max(0, Math.min(missingTotal, desiredMcq - mcqGot));
    // Figure hisaab code me pakka (CL03): source me figure ho to
    // batch me kam se kam chauthai figure sawal. Ginti poori ho
    // jaye par figure kam hon to figure top-up chalega — pehle
    // ye hisaab sirf prompt me tha, code jaanchta hi nahi tha.
    const figureGot = verified.filter((q) => q.figure && figureNeeded(q)).length;
    const missingFigure = Math.max(0, figureQuota - figureGot);
    const figureOnlyTopUp = attempt > 0 && !missingTotal && missingFigure > 0;
    if (!missingTotal && !missingFigure && attempt > 0) break;
    if (figureOnlyTopUp && attempt >= 3) break;
    if (Date.now() > deadline - 15_000) { lastReason = "timeout"; break; }
    // Figure top-up: kami wale figure sawal unhi level me maango
    // jahan bina-figure sawal badla ja sakta hai, kul ginti aur
    // MCQ hisaab bigde bina.
    const figureAskWant: Record<LevelKey, number> = {
      basic: 0, moderate: 0, advance: 0, olympiad: 0 };
    if (figureOnlyTopUp) {
      let left = missingFigure + 1;
      for (const lv of HYBRID_LEVELS) {
        const swappable = verified.filter((q) => q.level === lv
          && !(q.figure && figureNeeded(q))).length;
        const takeN = Math.min(left, swappable);
        figureAskWant[lv] = takeN; left -= takeN;
        if (!left) break;
      }
    }
    const askWant = attempt === 0 ? want
      : figureOnlyTopUp ? figureAskWant : missing;
    const askTotal = Object.values(askWant).reduce((a, b) => a + b, 0);
    const figureMcqWant = figureOnlyTopUp
      ? Math.min(askTotal, verified.filter((q) => q.type === "mcq"
          && !(q.figure && figureNeeded(q))).length)
      : missingMcq;
    const askBody: HybridBody = { ...body,
      scopeConcepts, figureNeed: Math.max(missingFigure,
        attempt === 0 ? figureQuota : 0) || undefined,
      needMcq: figureOnlyTopUp ? figureMcqWant
        : body.needMcq != null || attempt > 0 ? missingMcq : undefined,
      needSubjective: figureOnlyTopUp ? askTotal - figureMcqWant
        : body.needSubjective != null || attempt > 0
        ? missingTotal - missingMcq : undefined,
      avoidTexts: [...(body.avoidTexts ?? []),
        ...verified.map((q) => q.textHi)].slice(-60) };
    const extra = figureOnlyTopUp
      ? `\nFigure kami hai: batch me kam se kam ${figureQuota} figure sawal chahiye, abhi ${figureGot} hain. Is baar sirf source type ki figure wale sawal banao — har sawal me figure ho, naap ka kuch hissa figure par ho, sajawat wali figure bilkul nahi. Level hisaab: ${HYBRID_LEVELS.filter((lv) => askWant[lv] > 0).map((lv) => `${lv} ${askWant[lv]}`).join(", ")}।`
      : attempt === 0 ? "" :
      `\nपिछली बार कुछ सवाल check में रुक गए / कम बने। इस बार सिर्फ कमी वाले level के सवाल बनाओ: ${HYBRID_LEVELS.filter((lv) => askWant[lv] > 0).map((lv) => `${lv} ${askWant[lv]}`).join(", ")}। बिल्कुल ${missingMcq} MCQ (4 विकल्प, हर MCQ tricky, एक ही सही जवाब, नामुमकिन विकल्प बिल्कुल नहीं) और ${missingTotal - missingMcq} subjective बनाओ। सवाल साफ, उसी class/chapter/sub-topic के level के रखो, figure पर जवाब मत छापो, और पहले बने सवालों का digit बदला copy बिल्कुल मत बनाओ।`;
    const madeRes = await geminiJson(
      makePrompt(askBody, askWant, extra),
      body.mode === "pdf" ? images : image,
      Math.min(14000, 1500 + totalWant * 500), (p) => Array.isArray((p as { questions?: unknown[] })?.questions)
        && (p as { questions: unknown[] }).questions.some((q) => cleanDraft(q, body.baseClassNo ?? (body.classNo && body.classNo <= 10 ? body.classNo : undefined), scopeConcepts)),
      Math.max(20_000, deadline - Date.now() - 35_000));
    const made = madeRes.value as
      { pattern?: string; questions?: unknown[] } | null;
    if (!made?.questions?.length) {
      lastReason = madeRes.reason;
      console.error(`[hybrid] attempt ${attempt + 1}: banana fail (${lastReason})`);
      if (attempt === 0 && !verified.length
          && (lastReason === "quota" || lastReason === "no_key")) break;
      continue;
    }
    pattern = String(made.pattern ?? "").slice(0, 500) || pattern;
    const drafts = made.questions.map((q) => cleanDraft(q, body.baseClassNo ?? (body.classNo && body.classNo <= 10 ? body.classNo : undefined), scopeConcepts)).filter(Boolean) as AiDraft[];
    // Page padhne ke baad dayra aur pakka: pattern me AI ne
    // concept seema + figure type likha hai — wahi seema ab
    // checker ko milegi aur jawab ke saath client record me
    // save hogi, refill me bhi wahi chalegi (CL03).
    if (body.mode === "photo" || body.mode === "pdf") {
      // Pattern ka khaas concept hi asal tang dayra hai — aam
      // chapter naam (Geometry) ka chauda dayra use kholega
      // nahi, warna PDF ke bahar ka sawal phir ghus jayega.
      const fromPattern = specificConceptsIn([pattern,
        body.subTopicName, ...(body.subTopicNames ?? [])]);
      if (fromPattern.length)
        scopeConcepts = scopeWithFamilies([
          ...specificConceptsIn([body.subTopicName,
            ...(body.subTopicNames ?? [])]),
          ...fromPattern]);
      checkCtx.scopeConcepts = scopeConcepts;
      const patternFigure = /figure|आकृति|चित्र|graph|scale|स्केल|ruler|protractor|चाँदा|geometry-figure/i
        .test(pattern) && !/figure:\s*none/i.test(pattern);
      if (patternFigure || drafts.some((d) => d.figure)) {
        sourceHasFigure = true;
        if (!figureQuota) figureQuota = figureQuotaOf(totalWant);
      }
    }
    // Level ginti ka hisaab: kami se zyada aaye to kata, aur rata/
    // duplicate server par hi roka — checker tak sirf saaf sawal.
    const capped: AiDraft[] = [];
    const perLevel: Record<string, number> = {};
    for (const d of drafts) {
      // Dayra gate code me: dayre se bahar ka sawal checker tak
      // bhi nahi jayega (CL03 ke square-area/circle-radius
      // wale sawal yahin rukenge).
      if (questionOutOfScope(d, scopeConcepts)) {
        console.error("[hybrid] dayre se bahar draft roka");
        continue;
      }
      if (figureOnlyTopUp && !(d.figure && figureNeeded(d))) continue;
      perLevel[d.level] = (perLevel[d.level] ?? 0) + 1;
      const cap = figureOnlyTopUp ? (askWant[d.level] ?? 0)
        : (missing[d.level] ?? 0);
      if (perLevel[d.level] > cap) continue;
      if (isRataOrDuplicate(d, "ai-server", [...rataPool,
          ...verified.map((q) => ({ textHi: q.textHi, topicId: "ai-server",
            fingerprint: fingerprint(q.textHi),
            structuralKey: structuralKey(q.textHi, "ai-server") })),
          ...capped.map((q) => ({ textHi: q.textHi, topicId: "ai-server",
            fingerprint: fingerprint(q.textHi),
            structuralKey: structuralKey(q.textHi, "ai-server") }))])) {
        console.error("[hybrid] rata/duplicate draft server par roka");
        continue;
      }
      capped.push(d);
    }
    madeCount += capped.length;
    if (!capped.length) { lastReason = "check_failed"; continue; }
    const check = await verifyDrafts(capped, checkCtx, deadline);
    if (!check.passed.length) lastReason = check.reason;
    const seen = new Set(verified.map((q) => q.textHi));
    const passedFresh = check.passed.filter((q) => !seen.has(q.textHi)
      && !questionOutOfScope(q, scopeConcepts));
    if (figureOnlyTopUp) {
      // Figure sawal bina-figure sawal ki jagah aayega — wahi
      // level, wahi type (MCQ/subjective hisaab pakka rahe).
      for (const d of passedFresh) {
        if (!(d.figure && figureNeeded(d))) continue;
        const idx = verified.findIndex((q) => q.level === d.level
          && q.type === d.type && !(q.figure && figureNeeded(q)));
        if (idx >= 0) verified[idx] = d;
        else if (verified.length < totalWant) verified.push(d);
      }
    } else {
      verified = [...verified, ...passedFresh];
    }
    console.error(`[hybrid] attempt ${attempt + 1}: verified ${verified.length}/${totalWant}`);
  }
  // Aakhiri gate har raste par: dayre se bahar ka sawal jawab
  // me jayega hi nahi, chahe woh kisi bhi top-up/deficit raste
  // se aaya ho (Batch B, point 4). Ginti/shortfall bhi isi
  // aakhiri list par gine jayenge, purani ginti par nahi.
  const finalQuestions = filterByScope(
    gateMj05Figures(verified, body.className,
      body.mode === "photo" || body.mode === "pdf"),
    scopeConcepts);
  const gotPerLevel: Partial<Record<LevelKey, number>> = {};
  for (const d of finalQuestions) gotPerLevel[d.level] = (gotPerLevel[d.level] ?? 0) + 1;
  const shortfall = levelShortfall(want, gotPerLevel);
  if (!finalQuestions.length)
    return failJson(madeCount ? "check_failed" : lastReason,
      { made: madeCount, want: totalWant, pattern });
  return NextResponse.json({ ok: true, pattern, made: madeCount,
    scopeConcepts,
    figureKinds: [...new Set(finalQuestions
      .map((q) => q.figure?.kind).filter(Boolean))],
    sourceHasFigure,
    figureCount: finalQuestions.filter((q) => q.figure && figureNeeded(q)).length,
    figureQuota,
    want: totalWant, verified: finalQuestions.length, perLevel: gotPerLevel,
    shortfall, shortfallTotal: shortfallTotal(shortfall),
    ...(shortfallTotal(shortfall)
      ? { reason: lastReason, message: aiReasonText(lastReason, "wa"),
          messageEn: aiReasonText(lastReason, "en") } : {}),
    questions: finalQuestions });
}
