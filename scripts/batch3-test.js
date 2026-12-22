// Batch 3 fix test (22 Dec 2026 audit, Problem 19/29/33/35/36 +
// checker sakht + refill rata server par + slice kami dusre
// chapter se bharna band):
// 19) Har AI call samay-seema me, progress dikhe, fail ka asal karan.
// 33) Talk Me jaankari taaza (Class 3-10 + MJ), panel kata nahi,
//     "Bhai" nahi, pehle samjhaye haan par problem aage, privacy.
// 35) Bada English DPP anuvaad tukdo me. 36) Photo se poore sawal,
//     kami top-up se. 29) Bina login AI rate limit.
// Checker: na-mumkin vikalp / figure par jawab wala draft pass nahi,
// AI checker ko class/chapter/sub-topic/level/marks milein.
// Run: NODE_PATH=$PWD/node_modules node scripts/batch3-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const L = (...p) => require(path.join(__dirname, '..', 'lib', ...p));
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const G = L('aiGuard.ts');
const H = L('hybrid.ts');
const { fallbackChat } = L('chatFallback.ts');

// 19) Karan simple bhasha me, alag-alag
assert.strictEqual(G.aiReasonFromStatus(429), 'quota');
assert.strictEqual(G.aiReasonFromStatus(503), 'busy');
assert.ok(G.aiReasonText('quota', 'wa').includes('seema khatam'));
assert.ok(G.aiReasonText('timeout', 'wa').includes('der'));
assert.ok(G.aiReasonText('check_failed', 'wa').includes('jaanch'));

// 19) Samay-seema wala fetch sach me rukta hai
(async () => {
  const t0 = Date.now();
  let timedOut = false;
  try {
    await G.fetchWithTimeout('https://example.invalid/slow', {}, 300);
  } catch (e) { timedOut = G.isTimeoutError(e) || Date.now() - t0 < 5000; }
  assert.ok(timedOut && Date.now() - t0 < 5000, 'fetch samay-seema me ruke');

  // 29) Rate limit: seema ke baad roko, dusra IP chale
  const now = 1_700_000_000_000;
  const cfg = G.AI_RATE_LIMITS.hybrid;
  for (let i = 0; i < cfg.perIp; i++)
    assert.ok(G.checkAiRateLimit('hybrid', '1.2.3.4', now + i).ok);
  const over = G.checkAiRateLimit('hybrid', '1.2.3.4', now + cfg.perIp);
  assert.ok(!over.ok && over.retryAfterSec > 0, 'seema paar par roko + rukne ka samay');
  assert.ok(G.checkAiRateLimit('hybrid', '5.6.7.8', now).ok, 'dusra IP chale');
  // Ek saath chal rahe kaam ki seema
  for (let i = 0; i < G.AI_MAX_IN_FLIGHT_PER_IP; i++)
    assert.ok(G.acquireAiSlot('hybrid', '9.9.9.9'));
  assert.ok(!G.acquireAiSlot('hybrid', '9.9.9.9'), 'parallel AI kaam seema');
  G.releaseAiSlot('hybrid', '9.9.9.9');
  assert.ok(G.acquireAiSlot('hybrid', '9.9.9.9'), 'kaam khatam par jagah khaali');

  // 35) Anuvaad tukde: 40+ sawal ke 200 text chhote tukdo me, kram wahi
  const texts = Array.from({ length: 200 }, (_, i) => `sawal ${i} ` + 'x'.repeat(80));
  const chunks = G.chunkTexts(texts, 12, 3000);
  assert.ok(chunks.length >= 17, `tukde bane (${chunks.length})`);
  assert.ok(chunks.every((c) => c.length <= 12), 'har tukda chhota');
  assert.deepStrictEqual(chunks.flat(), texts, 'kram wahi, kuch khoya nahi');

  // 36) Kami hisaab: 24 me aadhe mile to kami level-wise saaf
  const want = { basic: 6, moderate: 6, advance: 6, olympiad: 6 };
  const short = G.levelShortfall(want, { basic: 6, moderate: 3, advance: 2, olympiad: 1 });
  assert.deepStrictEqual(short, { basic: 0, moderate: 3, advance: 4, olympiad: 5 });
  assert.strictEqual(G.shortfallTotal(short), 12);

  // Checker sakht (code jaanch): figure par jawab wala draft reject
  const figLeak = H.cleanDraft({ level: 'basic', type: 'solve', angle: 'direct',
    textHi: 'आकृति में वर्ग की भुजा 9 सेमी दिखाई गई है। वर्ग का क्षेत्रफल निकालिए।',
    textEn: '', answer: '81 सेमी²',
    solutionHi: 'क्षेत्रफल = 9 × 9 = 81 सेमी² होगा, यही सही जवाब है।',
    figure: { kind: 'square', labels: ['A', 'B', 'C', 'D', '9 सेमी', '81 सेमी²'] } });
  assert.strictEqual(figLeak, null, 'figure par jawab wala draft pass nahi');
  const figOk = H.cleanDraft({ level: 'basic', type: 'solve', angle: 'direct',
    textHi: 'आकृति में वर्ग की भुजा 9 सेमी दिखाई गई है। वर्ग का क्षेत्रफल निकालिए।',
    textEn: '', answer: '81 सेमी²',
    solutionHi: 'क्षेत्रफल = 9 × 9 = 81 सेमी² होगा, यही सही जवाब है।',
    figure: { kind: 'square', labels: ['A', 'B', 'C', 'D', '9 सेमी'] } });
  assert.ok(figOk && figOk.figure, 'saaf figure wala draft pass');
  // Na-mumkin vikalp wala draft reject
  const badOpt = H.cleanDraft({ level: 'basic', type: 'mcq', angle: 'direct',
    textHi: 'किसी त्रिभुज के दो कोण 50° और 60° हैं। तीसरा कोण कितना होगा, सही विकल्प चुनिए?',
    textEn: '', options: ['70°', '400°', '110°', '90°'], answer: '70°',
    solutionHi: 'तीसरा कोण = 180 − 50 − 60 = 70° होगा, यही सही जवाब है।' });
  assert.strictEqual(badOpt, null, 'na-mumkin vikalp wala draft pass nahi');
  // English roop me Hindi wala draft reject
  assert.strictEqual(H.cleanDraft({ level: 'basic', type: 'solve', angle: 'direct',
    textHi: 'दो संख्याओं का योग 50 है और अंतर 10 है। बड़ी संख्या ज्ञात कीजिए, कारण सहित।',
    textEn: 'दो संख्याओं का योग', answer: '30',
    solutionHi: 'बड़ी संख्या = (50 + 10) ÷ 2 = 30 होगी, यही सही जवाब है।' }), null,
    'textEn me Hindi wala draft reject');

  // Refill rata server par: digit-badla copy pool se pakda jaye
  const D = L('duplicates.ts');
  const bankText = 'दो संख्याओं का HCF 12 और LCM 360 है। यदि एक संख्या 60 है, तो दूसरी संख्या ज्ञात कीजिए।';
  const pool = [{ textHi: bankText, topicId: 'ai-server',
    fingerprint: D.fingerprint(bankText),
    structuralKey: D.structuralKey(bankText, 'ai-server') }];
  const rata = H.cleanDraft({ level: 'basic', type: 'solve', angle: 'direct',
    textHi: 'दो संख्याओं का HCF 15 और LCM 420 है। यदि एक संख्या 84 है, तो दूसरी संख्या ज्ञात कीजिए।',
    textEn: '', answer: '75',
    solutionHi: 'गुणनफल = 15 × 420 = 6300, दूसरी संख्या = 6300 ÷ 84 = 75 होगी।' });
  assert.ok(H.isRataOrDuplicate(rata, 'ai-server', pool),
    'digit-badla rata server pool se ruke');

  // 33) Talk Me bina-AI jaankari taaza: MJ 05 wale ko MJ 05 ki baat,
  // Class 10-only / Medium / Mixed wala purana jhooth nahi, Bhai nahi
  const ctx = { page: 'builder', chapter: '', level: '', lang: 'wa',
    className: 'MJ 05' };
  const road = fallbackChat([{ role: 'user', text: 'website chalana sikhao' }], ctx);
  assert.ok(road.reply.includes('MJ 05'), 'roadmap me user ki class');
  assert.ok(road.reply.includes('Class 3') && road.reply.includes('Class 10'),
    'roadmap me Class 3-10');
  assert.ok(road.reply.includes('Basic, Moderate, Advance, Olympiad'),
    'roadmap me chaar level sahi');
  assert.ok(!/Medium|Mixed|14 NCERT|14 chapter/.test(road.reply),
    'purani galat jaankari nahi');
  assert.ok(!/\bbhai\b/i.test(road.reply), 'Talk Me Bhai nahi bolta');
  assert.strictEqual(G.scrubBhai('Bhai, suno bhai'), 'Boss, suno Boss');
  // Pehle samjhaye, haan par hi problem aage
  const msgs = [{ role: 'user', text: 'DPP download atak raha hai, PDF nahi khul raha, bahut der se try kar raha hoon' }];
  let r = fallbackChat(msgs, ctx);
  assert.ok(!r.summaryReady, 'bina samjhaye summary nahi');
  msgs.push({ role: 'assistant', text: r.reply },
    { role: 'user', text: 'aur batao kya hua tha, Generate ke baad kuch nahi aaya' });
  r = fallbackChat(msgs, ctx);
  assert.ok(!r.summaryReady && r.reply.includes('fix karne ke liye bhej raha hoon'),
    'pehle samjhaye, bhej dun poochhe');
  msgs.push({ role: 'assistant', text: r.reply },
    { role: 'user', text: 'haan, change kar do' });
  r = fallbackChat(msgs, ctx);
  assert.ok(r.summaryReady, 'user haan bole tab problem aage');
  assert.ok(!/Manish|Ren/.test(r.reply + r.summary), 'privacy: naam kabhi nahi');

  // Source bandish: slice kami dusre chapter se bharna band
  const page = read('app/page.tsx');
  assert.ok(page.includes('deficits.push'), 'slice kami ka hisaab rahe');
  assert.ok(!page.includes('Kami ghuma kar bharo'), 'dusre hisse se bharna band');
  assert.ok(!page.includes('cand.seg'), 'dusra slice candidate band');
  assert.ok(page.includes('dusre chapter/sub-topic ke sawal kabhi nahi bhare jate'),
    'saaf galti me niyam bole');
  assert.ok(page.includes('runChunks(chunks.length') && page.includes('concurrency: 3'), 'anuvaad tukdo me saath-saath page par (Batch C point 20)');
  assert.ok(page.includes('onProgress'), 'photo/PDF progress page par');

  // Hybrid server bandish
  const route = read('app/api/hybrid/route.ts');
  for (const needle of ['fetchWithTimeout', 'checkAiRateLimit',
      'acquireAiSlot', 'levelShortfall', 'isRataOrDuplicate',
      'rata/duplicate draft server par roka', 'chunkTexts(texts, 12, 3000)',
      'shortfallTotal', 'attempt < 3']) {
    assert.ok(route.includes(needle), `hybrid route me ${needle}`);
  }
  // Checker ko class/chapter/sub-topic/level/marks
  for (const needle of ['ctx.classLabel', 'ctx.chapterName',
      'ctx.subTopicName', 'level: ${d.level}', 'testMarksPlan',
      'Figure par jawab chhapa hai', 'na-mumkin hai']) {
    assert.ok(route.includes(needle), `checker ko ${needle} mile`);
  }

  // Talk Me server bandish
  const chat = read('app/api/chat/route.ts');
  for (const needle of ['Class 3 se Class 10', 'MJ 05', 'MJ 07',
      'Basic, Moderate, Advance, Olympiad', '"Bhai" kabhi mat bolo',
      'scrubBhai', 'checkAiRateLimit', 'fetchWithTimeout', 'className']) {
    assert.ok(chat.includes(needle), `chat route me ${needle}`);
  }
  assert.ok(!chat.includes('14 NCERT chapter'), 'chat me purani jaankari nahi');
  assert.ok(!chat.includes('Basic, Medium, Advance, Mixed'),
    'chat me purane level nahi');

  // Panel kata nahi
  const panel = read('components/FeedbackAssistant.tsx');
  for (const needle of ['h-[100dvh]', 'min-h-0 flex-1', 'shrink-0',
      'safe-area-inset-bottom', 'classLabel']) {
    assert.ok(panel.includes(needle), `panel me ${needle}`);
  }

  // Baaki AI call samay-seema me
  for (const f of ['app/api/health/route.ts', 'lib/gemini.ts',
      'app/api/validate/route.ts']) {
    assert.ok(read(f).includes('fetchWithTimeout'), `${f} samay-seema me`);
  }
  assert.ok(!read('lib/gemini.ts').includes('Class 10 ke bachche'),
    'gemini prompt class hardcode nahi');

  console.log('batch3 test pass');
})().catch((e) => { console.error(e); process.exit(1); });
