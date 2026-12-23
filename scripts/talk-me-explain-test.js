// Talk Me explain-first test (Manish ka niyam 22 Dec 2026): Talk Me pehle
// har cheez user ko samjha dega, phir bolega main isko fix karne ke liye
// bhej raha hoon. User samajh jaye (haan bole) tabhi problem team ke paas
// jayegi. Bina samjhaye seedha fix ke liye kabhi nahi.
// Run: NODE_PATH=$PWD/node_modules node scripts/talk-me-explain-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const { fallbackChat, pakkiHaan } = require(path.join(__dirname, '..', 'lib', 'chatFallback.ts'));
const fs = require('fs');

const ctx = { page: 'home', chapter: '', level: '', lang: 'wa' };
const u = (text) => ({ role: 'user', text });
const a = (text) => ({ role: 'assistant', text });

// 1. Problem saaf ho jaye tab bhi pehle samjhao, summary mat bhejo
let msgs = [
  u('Real Numbers me English chuna par DPP Hindi me aa gaya'),
  u('Download page par bhi Hindi hi dikh raha hai, English hona chahiye tha'),
];
let r = fallbackChat(msgs, ctx);
assert.strictEqual(r.summaryReady, false, 'bina samjhaye summary nahi jayegi');
assert(r.reply.includes('fix karne ke liye bhej raha hoon'), 'fix bhejne ki baat boli');
assert(r.reply.includes('ye-ye changes karne honge'), 'changes bata kar poochha');
assert(r.reply.includes('bhej dun?'), 'bhej dun poochha');
assert(r.reply.includes('haan, change kar do'), 'approval maanga');
assert(r.reply.includes('English chuna par DPP Hindi'), 'problem samjha kar batayi');

// 2. User haan bole tabhi summary jayegi
msgs = [...msgs, a(r.reply), u('haan, change kar do')];
r = fallbackChat(msgs, ctx);
assert.strictEqual(r.summaryReady, true, 'haan ke baad summary jayegi');
assert(r.summary.includes('English paper me Hindi'), 'summary me problem ki kism hai (hu-ba-hu baat nahi, Batch B point 12)');
assert(r.summary.startsWith('[User ne haan bola, owner approval baaki]'), 'owner approval baaki nishan');

// 3. User bole samajh nahi aaya to phir samjhao, summary nahi
msgs = [
  u('Real Numbers me English chuna par DPP Hindi me aa gaya'),
  u('Download page par bhi Hindi hi dikh raha hai'),
  a('Boss, pehle samjha deta hoon. Ab main isko fix karne ke liye bhej raha hoon. Samajh aa gaya to haan bol do.'),
  u('nahi samjha, phir se samjhao'),
];
r = fallbackChat(msgs, ctx);
assert.strictEqual(r.summaryReady, false, 'nahi samjha to summary nahi');
assert(r.reply.includes('fix karne ke liye bhej raha hoon'), 'phir samjhaya');

// 4. User pehle hi bhej do bole tab bhi pehle samjhao
msgs = [u('bhej do, DPP download nahi ho raha hai Real Numbers me, PDF atak jata hai har baar')];
r = fallbackChat(msgs, ctx);
assert.strictEqual(r.summaryReady, false, 'bhej do par bhi pehle samjhao');

// 5. AI prompt me niyam pakka likha hai, privacy waisa hi
const route = fs.readFileSync(path.join(__dirname, '..', 'app', 'api', 'chat', 'route.ts'), 'utf8');
assert(route.includes('PEHLE SAMJHAO, PHIR POOCHHO, PHIR BHEJO'), 'prompt me niyam hai');
assert(route.includes('bina samjhaye kabhi mat bhejo'), 'prompt me sakhti hai');
assert(route.includes('binaSamjhaye'), 'server guard hai');
assert(route.includes('PRIVACY'), 'privacy niyam waisa hi');

// 6. Comfort tendency: prompt me dost-jaisa andaz, fallback garam
assert(route.includes('COMFORT AUR SAMAJHNE KI TENDENCY'), 'prompt me comfort tendency hai');
assert(route.includes('ek baar me ek hi sawal'), 'ek sawal wala niyam');
assert(route.includes('matlab ye hua na'), 'wapas bol kar pakka karna');
r = fallbackChat([u('namaste boss')], ctx);
assert(r.reply.includes('koi jaldi nahi'), 'greeting me comfort hai');
r = fallbackChat([u('DPP download atak raha hai')], ctx);
assert(r.reply.includes('sun raha hoon'), 'follow-up me sunne ki baat hai');
assert.strictEqual(r.summaryReady, false, 'comfort me bhi bina samjhaye summary nahi');

// 7. Haan pehchan chaudi (23 Dec): aam shabd + Devanagari haan,
//    nahi wala jawab haan kabhi nahi
for (const h of ['haan','theek hai','ok','ji haan','bilkul','kar do','ok bhej do','हाँ, भेज दो','ठीक है','बिल्कुल'])
  assert.strictEqual(pakkiHaan(h), true, `"${h}" haan hai`);
for (const n of ['nahi','haan nahi','mat bhejo','नहीं','samajh gaya',''])
  assert.strictEqual(pakkiHaan(n), false, `"${n}" haan nahi`);

// 8. Haan se pehle saar "haan baaki" save, haan par pakka saar
msgs = [u('DPP download nahi ho raha, PDF atak jata hai'),
        u('Real Numbers me har baar atak raha hai')];
r = fallbackChat(msgs, ctx);
assert.strictEqual(r.summaryReady, false, 'samjhane par summaryReady false');
assert(r.pendingSummary && r.pendingSummary.startsWith('[Haan baaki]'), 'haan-baaki saar save');
r = fallbackChat([...msgs, a(r.reply), u('theek hai')], ctx);
assert.strictEqual(r.summaryReady, true, 'theek hai = haan, saar aage');
r = fallbackChat([...msgs, a('changes karne honge — bhej dun?'), u('हाँ, भेज दो')], ctx);
assert.strictEqual(r.summaryReady, true, 'Devanagari haan + badla marker bhi chalega');

// 9. Queue dobara bhejne wala rasta code me hai
const fb = fs.readFileSync(path.join(__dirname, '..', 'lib', 'feedback.ts'), 'utf8');
assert(fb.includes('flushFeedbackQueue'), 'queue flush hai');
const asst = fs.readFileSync(path.join(__dirname, '..', 'components', 'FeedbackAssistant.tsx'), 'utf8');
assert(asst.includes('flushFeedbackQueue()'), 'app khulte hi queue flush');
assert(asst.includes('pendingSummary'), 'haan-baaki saar save hota hai');

console.log('talk-me-explain-test: sab pass');
