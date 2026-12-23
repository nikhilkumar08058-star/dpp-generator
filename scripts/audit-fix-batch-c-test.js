// Audit fix Batch C test (22 Dec 2026 raat wali 20-problem list,
// point 10, 11, 7-hissa, 12): phone UI + Talk Me.
// Run: NODE_PATH=$PWD/node_modules node scripts/audit-fix-batch-c-test.js
require('sucrase/dist/register').registerTS();
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const { fallbackChat, stripPersonalDetails } =
  require(path.join(__dirname, '..', 'lib', 'chatFallback.ts'));

const page = read('app/page.tsx');
const teach = read('components/TeachingSection.tsx');
const talk = read('components/FeedbackAssistant.tsx');
const route = read('app/api/chat/route.ts');
const fallbackSrc = read('lib/chatFallback.ts');

// --- Point 10: Fix name box + History search box chauda ---
assert.ok(teach.includes('input w-full min-w-0 flex-[1_1_100%] sm:w-auto sm:flex-1'),
  'P10: Fix name box phone par poori chaudaai');
assert.ok(!teach.includes('<input className="input min-w-0 flex-1" value={renameAsk.draft}'),
  'P10: purana tang rename box gaya');
assert.ok(page.includes('w-full min-w-0 flex-[1_1_100%] font-semibold sm:w-auto sm:flex-1'),
  'P10: History khoj box phone par poori chaudaai');
assert.ok(page.includes('e.g. Real Numbers or DPP 3')
  && page.includes('jaise Real Numbers ya DPP 3'),
  'P10: khoj hint chhota, 320px par bhi poora dikhega');

// --- Point 11: Home Download-last button saaf-chhota ---
assert.ok(page.includes('mt-3 grid gap-2 sm:grid-cols-2'),
  'P11: pichla-paper button phone par ek-ek kataar');
assert.ok(!page.includes('btn-primary flex-1 py-3" disabled={Boolean(pdfBusy)} onClick={() => downloadPdf(false, homeLastDpp)}'),
  'P11: purana side-by-side bada button gaya');
assert.ok(page.includes('onClick={() => downloadPdf(false, homeLastDpp)}')
  && page.includes('onClick={() => downloadPdf(true, homeLastDpp)}'),
  'P11: kaam wahi — wahi downloadPdf, wahi paper');
assert.ok(page.includes('Download last DPP PDF')
  && page.includes('homeLastDpp.title'),
  'P11: kaam ka naam + paper title dono dikhte hain');

// --- Point 7 hissa: Answer Key vaada sach ---
for (const [name, src] of [['page', page], ['chatFallback', fallbackSrc], ['route', route]]) {
  assert.ok(!/common mistake|aam galti|hal ke saath|with solutions|solution \+/.test(src),
    `P7: ${name} me hal/aam-galti ka jhootha vaada nahi bacha`);
}
assert.ok(page.includes('only the correct answer for every question (no solution)'),
  'P7: screen par sach — sirf sahi jawab, hal nahi');
assert.ok(fallbackSrc.includes('sirf sahi jawab hai, hal nahi hai'),
  'P7: Talk Me fallback bhi sach bole');
assert.ok(route.includes('sirf sahi jawab hai (hal nahi)'),
  'P7: Talk Me AI prompt bhi sach bole');

// --- Point 12: Talk Me naam kata nahi ---
assert.ok(talk.includes('whitespace-nowrap text-[17px] font-black leading-tight text-white">Talk Me</p>'),
  'P12: header me "Talk Me" poora, kata nahi');
assert.ok(!talk.includes('truncate text-[15px] font-black text-white'),
  'P12: purana kata-naam header gaya');
assert.ok(talk.includes('flex-wrap items-center gap-x-2'),
  'P12: header button dusri kataar me ja sakte hain, naam nahi dabega');

// --- Point 12: scroll par card ka kona ---
assert.ok(talk.includes('pageScrolled') && talk.includes('window.scrollY > 60'),
  'P12: scroll par Talk Me chhota ho jata hai');
assert.ok(page.includes('pb-44 lg:pb-10'),
  'P12: page aakhir me jagah — aakhiri card Talk Me ke upar scroll hoga');
assert.ok(talk.includes('bottom-[calc(68px+env(safe-area-inset-bottom))]')
  && talk.includes('h-11 w-11'),
  'P12: Talk Me jagah/naap purane phone-layout niyam par hi hai');

// --- Point 12: preview purani line ---
assert.ok(page.includes('const pdfInfoOf = (d: Dpp)')
  && page.includes('PDF taiyaar hai — ${pdfInfoOf(dpp)}')
  && page.includes('PDF taiyaar hai — ${pdfInfoOf(printDpp)}'),
  'P12: PDF ban chuka ho to preview asal page/MB bole, purani line nahi');

// --- Point 12: Change-this-question list me poora sawal ---
assert.ok(!page.includes('flex-1 truncate text-sm'),
  'P12: kata-sawal truncate gaya');
assert.ok(!/mathPlain\(\(\(dpp\.config\.language[^)]*\)\.slice\(0, 90\)\)/.test(page),
  'P12: sawal 90 akshar par nahi kat-ta');
assert.ok(page.includes('min-w-0 break-words text-sm leading-snug'),
  'P12: poora sawal lapet kar dikhta hai');
assert.ok(page.includes('Change this question') && page.includes('Ye sawal badlo'),
  'P12: badlo button waisa hi hai');

// --- Point 12: naam dohrana + bina-bole level (asal vyavhaar) ---
const ctx = { page: 'home', chapter: 'Real Numbers', level: 'medium', lang: 'wa' };
const u = (text) => ({ role: 'user', text });
let r = fallbackChat([u(
  'Mera naam Aarav Sharma hai, email aarav@example.com hai, phone 9876543210. '
  + 'Real Numbers DPP ka download button dabane par PDF nahi aata, har baar '
  + 'atak jata hai, ye theek kar do please, bahut dikkat ho rahi hai.')], ctx);
assert.ok(!r.reply.includes('Aarav'), 'P12: jawab me user ka naam nahi dohraaya');
assert.ok(!r.reply.includes('aarav@example.com') && !r.reply.includes('9876543210'),
  'P12: jawab me email/phone nahi dohraaya');
assert.ok(!/email team|phone team/.test(r.reply),
  'P12: "email team hai" jaisi ajeeb line nahi');
assert.ok(!/level: medium/.test(r.reply) && r.level === '',
  'P12: bina bole level nahi maana (context medium tha, phir bhi nahi)');
assert.ok(r.reply.includes('chapter: Real Numbers'),
  'P12: user ka bola chapter sahi pakda');
assert.ok(r.reply.includes('fix karne ke liye bhej raha hoon'),
  'P12: pehle-samjhao niyam waisa hi hai');

// User level khud bole to pakda jaye.
r = fallbackChat([
  u('Basic level ke sawal bahut mushkil aa rahe hain Real Numbers me'),
  u('Har baar aisa hi hota hai, basic me bhi advance jaise sawal hain'),
], ctx);
assert.ok(r.level === 'basic' || r.reply.includes('level: basic'),
  'P12: user ka bola level pakda gaya');

// Kaam ki baat personal-strip me na kate.
assert.ok(stripPersonalDetails('phone par download nahi ho raha hai')
  .includes('phone par download'),
  'P12: "phone par download" wali kaam ki baat nahi kati');
assert.ok(!stripPersonalDetails('Mera naam Aarav Sharma hai, DPP nahi ban raha')
  .includes('Aarav'),
  'P12: parichay tukda saaf hata');

// Answer Key sawaal par sach jawab.
r = fallbackChat([u('Answer key me hal milta hai kya?')], ctx);
assert.ok(r.reply.includes('sirf sahi jawab hai, hal nahi hai'),
  'P7: Talk Me Answer Key par sach bole');

// Route guard: prompt niyam + server level/naam rok.
assert.ok(route.includes('4c. NAAM AUR LEVEL'), 'P12: AI prompt me naam/level niyam');
assert.ok(route.includes('const safeLevel = levelSaid'),
  'P12: server bina-bole level rokta hai');
assert.ok(route.includes('stripPersonalDetails(s, userText || s)'),
  'P12: server jawab se naam/email/phone saaf karta hai');
assert.ok(page.includes('level=""'),
  'P12: page Talk Me ko default level bhejta hi nahi');

console.log('audit-fix-batch-c-test: sab pass (P10 box chauda, P11 button chhota, '
  + 'P7 Answer Key sach, P12 Talk Me naam/naam-dohrana/level/scroll/preview/sawal)');
