# DPP Generator — Study Point Akbarnagar

**Main flow (Get DPP PDF):** Home par bada **"Get DPP PDF"** card hai —
1. Chapter/topic chuno, 2. Generate dabao, 3. **Download DPP PDF** (asli .pdf
file, print dialog nahi). Answer Key alag PDF hai (solution + aam galti).
Har chapter (15 chapter / 52 topic) me 4 DPP: **Basic** (70% basic + 30%
medium), **Medium** (30/50/20), **Advance** (20% medium + 80% advance),
**Mixed** (10+10+10, mile-jule). **Revision mix** default ON: 30 me se 24 is
chapter ke + 6 pichle chapters ke. Sawal aasan se mushkil; Medium/Advance/
Mixed me 3-5 soch wale sawal (ulta sawal, galti pakdo, pattern/logic, asli
zindagi, "kyon" saboot). **Weekly Test PDF** button bhi hai. **DPP History**
me pure saal ka record (chapter, level, date, count) aur purana PDF dobara
download. Dobara DPP banane par naye sawal, purana repeat kabhi nahi.
Paper par sirf STUDY POINT + AKBARNAGAR + "DPP — chapter" header hai;
marks/time/name nahi.

**Talk Me — tumhari problem samjhega (chatbot):** Website chalana bhi sikhata hai ("Website chalana sikhao / DPP kaise generate karun?" chip ya chat me pucho to pura roadmap), photo wali guide PDF chat ke upar button se (`/dpp-website-guide.pdf`, file `public/dpp-website-guide.pdf`). Neeche-dayein kone me gol
**"Talk Me"** chat button hai (character avatar + chat nishan + online dot;
phone par bottom-nav ke upar). Dabane par WhatsApp jaisi chat khulti hai —
koi form nahi, user khul ke apni problem apne shabdon me bolta hai, Study
Dost follow-up puch kar gehrai se samajhta hai aur turant tip bhi deta hai.
Chat me **📎 button se photo/screenshot bhi bhej sakte hain** (ChatGPT jaise;
max 5 MB, website use compress karke 1280px JPEG banati hai, preview dikhta
hai, hata bhi sakte hain). Gemini key ho to AI screenshot dekh kar problem
samajhta hai; key na ho to photo milne ki baat bol kar puchega ki screenshot
me kya dikh raha hai. Photo private Supabase Storage bucket
`feedback-images` me save hoti hai (guest sirf upload, teacher hi dekh sakta
hai) aur uska path summary me likha rehta hai — iske liye ek baar Supabase
SQL Editor me `supabase/feedback_images.sql` chalana hai. Photo sirf problem
samajhne ke liye hai. **Sirf problem ka
chhota saar (summary)** Supabase `feedback` table me save hokar Ren/Manish
tak jata hai — puri casual baat-cheet kabhi save nahi hoti. Logged-in
teacher ko **"Feedback received"** section me date/type/summary dikhta hai;
guest/student dusron ka feedback nahi dekh sakte. Assistant khud website
nahi badalta — change sirf Manish ki haan ke baad hota hai. Asli AI ke liye
Vercel env me `GEMINI_API_KEY` (server-only) dalte hi chat Gemini se chalne
lagta hai, code badalna nahi padta; key na ho to smart rule-based chat wahi
baat-cheet karta hai. Feedback save ke liye ek baar Supabase SQL Editor me
`supabase/feedback.sql` chalana hai (live par chal chuka hai).

**Language:** Website UI default **English** hai. Upar **"WhatsApp Hindi"** button
se Roman Hindi (jaise "DPP banao", "Bina login bhi chalega") me badal sakte hain,
phir "English" button se wapas. DPP ke sawal Hindi-medium hi rehte hain
(Class 10 Bihar Board) — sirf website ke label/button ki bhasha badli hai.

Class 10 गणित (Maths) के लिए DPP (रोज़ की practice) बनाने वाली website.
बिहार बोर्ड + NCERT, हिंदी माध्यम, उन्नत (Enrichment) सवाल अलग label के साथ.

**सबसे ज़रूरी बात:** login ज़रूरी नहीं है — link खोलते ही website सीधे
dashboard पर खुलती है और बिना login पूरी चलती है (DPP बनाना, छापना,
उत्तर कुंजी, अभ्यास — सब). ऊपर "Login (record बचाने के लिए)" button है;
login सिर्फ़ इसलिए है कि record हमेशा के लिए database में बचे और विद्यार्थी
अपने phone से जुड़ें. बिना login data उसी browser में रहता है (guest mode).
Supabase जुड़ा होने पर भी यही नियम है — login optional, दीवार नहीं.

---

## इसमें क्या-क्या है (Features)

- **शिक्षक / विद्यार्थी** — दो अलग भूमिका (role). विद्यार्थी को उत्तर कुंजी और
  सवाल बैंक नहीं दिखता.
- **पढ़ाई की प्रगति** — बिहार बोर्ड के 15 अध्याय, NCERT अध्याय संख्या साथ में.
  हर topic: शुरू नहीं / चल रहा है / पढ़ाकर ख़त्म / दोहराव / रुका हुआ.
  "पढ़ाकर ख़त्म" सिर्फ़ शिक्षक करेंगे — तारीख़ से अपने-आप नहीं होगा.
- **DPP बनाइए** — Topic / Revision / Mixed DPP, सवालों की संख्या (default 30),
  pen से solve वाले सवाल (MCQ default बंद, चाहें तो चालू करें),
  5 कठिनाई स्तर: नींव, बोर्ड स्तर, उन्नत, ओलंपियाड नींव, IIT नींव — बँटवारा (%) आप तय करें.
- **सवाल बैंक (हमेशा का record)** — हर सवाल की हालत: generated / approved /
  used / rejected / quarantined / archived. पुराना record कभी delete नहीं होता.
- **दोहराव रोक** — exact, structural और semantic (मतलब से मिलता-जुलता) —
  तीनों जाँच. एक बार इस्तेमाल सवाल दोबारा नहीं आएगा. सवाल कम पड़ें तो साफ़
  संदेश मिलेगा, चुपचाप repeat कभी नहीं.
- **जाँच के बाद ही मंज़ूरी** — syllabus, जवाब, पूरा हल, duplicate — सब जाँच
  पास हो तभी सवाल approved. गड़बड़ वाला सवाल quarantine में रुकेगा, शिक्षक फैसला करेंगे.
- **आगे का कार्यक्रम** — 7 दिन / 30 दिन / अपनी संख्या. Production में backend
  अपने-आप आगे के DPP तैयार रखेगा (buffer).
- **छापने वाला पेपर** — ऊपर सिर्फ़ STUDY POINT / AKBARNAGAR और "DPP — अध्याय".
  बड़ा font, साफ़ design. उत्तर कुंजी बिल्कुल अलग.
- **ऑनलाइन अभ्यास** — विद्यार्थी जवाब लिखकर तुरंत जाँच सकते हैं, सही हल दिखेगा.
- **परिणाम** — अध्याय-वार सही %, 40% से नीचे वाला अध्याय "कमज़ोर" mark होगा.
- **हिंदी पहले**, English बटन से भाषा बदल सकते हैं. Phone पर app की तरह
  install भी हो सकती है (PWA).

Design: Study Point poster वाले रंग — गहरा नीला + सुनहरा पीला.
रंग बदलने हों तो सिर्फ़ `lib/theme.ts` बदलिए. (असली board/logo की photo
आने पर वहीं से exact रंग मिलाएँगे.)

---

## अपने computer पर चलाना (जाँच के लिए)

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build जाँच
```

---

## असली website बनाना — कदम-दर-कदम (non-coder के लिए)

### कदम 1: Supabase account (database, free से शुरू)
1. https://supabase.com पर जाकर free account बनाइए (GitHub/Google से).
2. "New Project" दबाइए, नाम `dpp-generator` रखिए, मज़बूत password बनाकर
   **अपने पास सुरक्षित रखिए — किसी को chat में मत भेजिए.**
3. Project बनने के बाद बाईं तरफ़ **SQL Editor** खोलिए.
4. इस folder की `supabase/schema.sql` file का पूरा text copy करके वहाँ
   paste कीजिए और **Run** दबाइए. (इससे सारी table, सुरक्षा नियम (RLS)
   और pgvector duplicate जाँच बन जाएगी.)
5. फिर `supabase/seed.sql` का text paste करके Run कीजिए.
   (15 अध्याय और सारे topic भर जाएँगे.)
   **पुराने project पर** (जहाँ schema+seed पहले चल चुका है) सिर्फ़
   `supabase/schema_patch_auth.sql` एक बार Run कीजिए — इससे login पर
   profile/student record अपने-आप बनेगा और विद्यार्थी के जवाब की जाँच
   server पर होगी (उत्तर कुंजी विद्यार्थी के phone तक नहीं जाती).
6. **Project Settings → API** में जाइए. वहाँ से दो चीज़ें मिलेंगी:
   - Project URL
   - `anon` public key
   - `service_role` key — **यह सबसे गुप्त है, सिर्फ़ server पर रहेगी,
     कभी किसी को मत दीजिए, chat में बिल्कुल नहीं.**

### कदम 2: Website deploy (Vercel, free से शुरू)
1. https://vercel.com पर free account बनाइए.
2. इस code को GitHub पर डालकर Vercel से जोड़िए, या Vercel CLI से deploy कीजिए.
   (Netlify भी चलेगा — Next.js दोनों पर चलता है.)
3. Vercel project में **Settings → Environment Variables** में ये डालिए
   (`.env.example` देखिए):
   - `NEXT_PUBLIC_SUPABASE_URL` = Supabase Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon key
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role key (गुप्त)
   - `CRON_SECRET` = कोई लंबा गुप्त शब्द (अपने मन से)
   - `GEMINI_API_KEY` = चाहें तो (नीचे देखें), न हो तो भी website चलेगी
4. Deploy दबाइए. जो link मिलेगा वही website का पता है — वही विद्यार्थियों
   और client को भेजिए.

### कदम 3: शिक्षक और विद्यार्थी account (optional — record बचाने के लिए)
Website बिना login चलती है. Record हमेशा बचाना हो तो ऊपर
"Login (record बचाने के लिए)" दबाकर "नया खाता बनाइए" से खाता बनाइए.
Founder के email (patch file में लिखे) अपने-आप teacher बन जाते हैं;
बाकी सब student बनते हैं — किसी और को teacher बनाना हो तो SQL Editor में:
`update profiles set role='teacher' where id=(select id from auth.users where email='...');`
विद्यार्थी अपने phone से login करके प्रकाशित DPP हल करते हैं; हर विद्यार्थी
सिर्फ़ अपना परिणाम देखता है और उत्तर कुंजी उसे कभी नहीं दिखती (RLS सुरक्षा
+ server पर जवाब जाँच).

### कदम 4 (चाहें तो): Gemini से और सवाल
Google AI Studio से Gemini API key लेकर Vercel में `GEMINI_API_KEY` डालिए.
**बिना key के भी website पूरी चलती है** — अंदर बने हुए जाँचे-परखे सवाल
(template) से DPP बनता है. Gemini के सवाल भी वही जाँच पास करके ही आएँगे.
Key का खर्च Google के नियम से लगेगा — चालू करने से पहले दाम देख लीजिए,
बिना आपकी हाँ के कुछ चालू नहीं होगा.

### कदम 5 (चाहें तो): SymPy गणित जाँच service
`services/sympy_verify.py` एक छोटी Python service है जो जवाब की गणितीय
जाँच करती है. चलाकर उसका पता `SYMPY_SERVICE_URL` में डालिए.
न चलाएँ तो website के अंदर की जाँच काम करती रहेगी.

### कदम 6 (चाहें तो): अपने-आप आगे के DPP (cron)
Vercel Cron या Supabase pg_cron से रोज़ `/api/schedule` को बुलाइए
(`Authorization: Bearer <CRON_SECRET>` के साथ). आगे के 7/30 दिन के DPP
पहले से तैयार रहेंगे. सवाल कम पड़ें तो सूचना मिलेगी, repeat नहीं होगा.

---

## सुरक्षा के नियम (कभी न तोड़ें)

- कोई key/password chat, screenshot या code में मत डालिए. सिर्फ़ Vercel/
  Supabase के Environment Variables में.
- `service_role` key सिर्फ़ server पर. विद्यार्थी को कभी नहीं.
- असली विद्यार्थियों का data किसी बाहरी AI tool में मत डालिए.
- Production database में बदलाव/मिटाना सिर्फ़ आपकी स्पष्ट हाँ पर.

## ईमानदार सीमाएँ

- अंदर के template सवाल सही और अलग-अलग हैं, लेकिन सबसे कठिन हाथ के बने
  HOTS स्तर के लिए समय के साथ नए pattern / Gemini / शिक्षक के सवाल जोड़ने होंगे.
- Duplicate जाँच बहुत मज़बूत है, फिर भी दुनिया का कोई system हर
  "मतलब से एक जैसा" सवाल 100% नहीं पकड़ सकता — इसीलिए शक वाला सवाल
  quarantine में रुकता है, शिक्षक देखते हैं.
- 2027–28 का official BSEB syllabus अभी confirm नहीं है. जो topic सिर्फ़
  बिहार/पुरानी किताब में हैं (जैसे रचना, यूक्लिड) उन पर default में सवाल
  नहीं बनते — official syllabus आने पर चालू करेंगे.
- Demo mode का data उसी browser में रहता है; browser साफ़ करने से जा सकता है.
  असली record के लिए Supabase ज़रूरी है.

## Folder की जानकारी

| Folder/File | काम |
|---|---|
| `app/` | Website के page और API (`/api/generate`, `/api/validate`, `/api/schedule`, `/api/health`) |
| `lib/syllabus.ts` | 15 अध्याय, topic, NCERT mapping |
| `lib/generator.ts` | बिना key के सवाल बनाने वाला (जवाब code से हिसाब करके) |
| `lib/validation.ts` | मंज़ूरी से पहले की सारी जाँच |
| `lib/duplicates.ts` | duplicate पकड़ना (exact/structural/semantic) |
| `lib/gemini.ts` | Gemini जोड़ने की जगह (optional) |
| `lib/theme.ts` | रंग — बदलना हो तो सिर्फ़ यही file |
| `supabase/schema.sql` | Database table + सुरक्षा (RLS) + pgvector |
| `supabase/seed.sql` | अध्याय/topic भरना |
| `services/sympy_verify.py` | SymPy गणित जाँच (optional) |
| `docs/CAPABILITY_AND_RISKS.md` | क्या तैयार है, क्या बाकी है, जोखिम |
