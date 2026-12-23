// Error list Batch B (point 8-14) test — 22 Dec 2026 raat wali
// user-like jaanch ke baad. Har fix DPP aur Test Paper dono,
// sab classes (3-10, MJ 05, MJ 07, nayi custom), Hindi-English.
// Asal teacher rasta: chapter naam type karke, sub-topic/level
// baant kar — paper smooth bane, atakna/rukna/galti nahi.
// Run: NODE_PATH=$PWD/node_modules node scripts/error-list-batch-b-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const L = (...p) => require(path.join(__dirname, '..', 'lib', ...p));
const G = L('generator.ts'), S = L('syllabus.ts'), P = L('getPlan.ts');
const D = L('duplicates.ts'), CF = L('chatFallback.ts'), PS = L('privacyScrub.ts');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

const MIX = { 1: 20, 2: 20, 3: 20, 4: 20, 5: 20 };
const PRESETS = {
  basic: { 1: 70, 2: 30, 3: 0, 4: 0, 5: 0 },
  moderate: { 1: 30, 2: 0, 3: 50, 4: 20, 5: 0 },
  advance: { 1: 0, 2: 0, 3: 35, 4: 45, 5: 20 },
  olympiad: { 1: 0, 2: 0, 3: 0, 4: 25, 5: 75 },
};
function gen(chapterId, count, mcq, lang, paperType, extra = {}, topicIds, seed = 42, sameDppQuestions) {
  const t0 = Date.now();
  const res = G.generateQuestions({
    chapterIds: [chapterId], topicIds, bank: [], seed, sameDppQuestions,
    config: { count, mcqCount: mcq, includeMcq: mcq > 0, language: lang,
      paperType, layer: 'bihar_board', distribution: MIX, ...extra },
  });
  return { res, ap: res.questions.filter((q) => q.status === 'approved'),
    ms: Date.now() - t0 };
}
const patternStats = (ap) => {
  const m = new Map();
  for (const q of ap) m.set(D.patternKey(q.textHi), (m.get(D.patternKey(q.textHi)) || 0) + 1);
  const texts = ap.map((q) => q.textHi);
  return { distinct: m.size, max: Math.max(...m.values()),
    exactDup: texts.length - new Set(texts).size };
};

// Warmup: live server par template cache garam rehta hai.
gen('c9-rd20', 20, 10, 'hi', 'test', { classNo: 9 });

// ---- Point 8: chhote chapter Test 100 pattern dohraav kam ----
{
  for (const seed of [42, 7, 99, 123]) {
    const { ap } = gen('c9-rd20', 100, 100, 'hi', 'test', { classNo: 9 }, undefined, seed);
    assert.strictEqual(ap.length, 100, `P8 Cone Test100 seed ${seed}: ${ap.length}/100`);
    const st = patternStats(ap);
    assert(st.distinct >= 90, `P8 Cone alag pattern ${st.distinct}/100 (pehle 75-81)`);
    assert.strictEqual(st.exactDup, 0, 'P8 hu-ba-hu duplicate 0');
    assert(st.max <= 2, `P8 ek pattern zyada se zyada 2 baar (${st.max})`);
    console.log(`P8 Cone Test100 seed ${seed}: alag pattern ${st.distinct}/100, duplicate 0`);
  }
  for (const [id, cls, name] of [['c8-rd03', 8, 'Squares'], ['c8-rd04', 8, 'Cubes'],
      ['c9-rd21', 9, 'Sphere'], ['c9-rd11', 9, 'Coordinate']]) {
    const { ap } = gen(id, 100, 100, 'hi', 'test', { classNo: cls });
    const st = patternStats(ap);
    assert.strictEqual(ap.length, 100, `P8 ${name} Test100 smooth`);
    assert(st.distinct >= 80, `P8 ${name} alag pattern ${st.distinct}/100`);
    assert.strictEqual(st.exactDup, 0, `P8 ${name} duplicate 0`);
    console.log(`P8 ${name} Test100: alag pattern ${st.distinct}/100`);
  }
}

// ---- Point 9: pura-MCQ DPP 50 English exact, sab chapter ----
{
  let n = 0;
  for (const ch of S.ALL_CHAPTERS) {
    if (ch.id.startsWith('ch')) continue;
    const { ap } = gen(ch.id, 50, 50, 'en', 'dpp', { classNo: ch.classNo });
    assert.strictEqual(ap.length, 50,
      `P9 Class ${ch.classNo} ${ch.nameEn} pura-MCQ DPP50 en: ${ap.length}/50`);
    assert.strictEqual(ap.filter((q) => q.type === 'mcq').length, 50,
      `P9 ${ch.nameEn} saare MCQ`);
    n++;
  }
  console.log(`P9 pura-MCQ DPP50 English: ${n} chapter, sab exact 50 (pehle 44 chapter 41-47 par rukte the)`);
  // Hindi bhi, sabse kamzor chapter (Probability) + Cone.
  for (const [id, cls] of [['c7-rd25', 7], ['c8-rd26', 8], ['c9-rd25', 9], ['c9-rd20', 9]]) {
    for (const lang of ['hi', 'en']) {
      const { ap } = gen(id, 50, 50, lang, 'dpp', { classNo: cls });
      assert.strictEqual(ap.length, 50, `P9 ${id} ${lang} 50 exact`);
    }
  }
  console.log('P9 Probability/Cone DPP50 pura-MCQ hi/en exact');
  // Asal teacher rasta: level baant kar (5 hisse x 10), har hisse
  // pura-MCQ, pehle hisse ke sawal sameDpp me — kul 50 exact.
  for (const [id, cls] of [['c7-rd25', 7], ['c9-rd20', 9]]) {
    const made = [];
    for (const dist of Object.values(PRESETS).concat([MIX])) {
      const { ap } = gen(id, 10, 10, 'en', 'dpp',
        { classNo: cls, distribution: dist }, undefined, 100 + made.length,
        made.map((q) => ({ textHi: q.textHi })));
      assert.strictEqual(ap.length, 10, `P9 level-hissa ${id}: ${ap.length}/10`);
      made.push(...ap);
    }
    assert.strictEqual(made.length, 50, `P9 level baant kul 50 (${id})`);
    assert.strictEqual(patternStats(made).exactDup, 0, 'P9 hisso me duplicate 0');
  }
  console.log('P9 level baant kar pura-MCQ DPP50 English exact, duplicate 0');
}

// ---- Point 10: Test 100 tez (naap) ----
{
  for (const [id, cls, name, pehle] of [
      ['c9-rd20', 9, 'Cone', '7-11s'], ['c8-rd14', 8, 'Compound Interest', '13s'],
      ['c7-rd13', 7, 'Simple Interest', '13s']]) {
    const { ap, ms } = gen(id, 100, 100, 'hi', 'test', { classNo: cls });
    assert.strictEqual(ap.length, 100, `P10 ${name} Test100 smooth`);
    assert(ms < 6000, `P10 ${name} Test100 ${ms}ms (pehle ${pehle})`);
    console.log(`P10 ${name} Test100: ${ms}ms (pehle ${pehle}, node naap)`);
  }
}

// ---- Point 11: Answer Key preview jawab kate nahi ----
{
  const print = read('components/PrintPaper.tsx');
  assert(print.includes('answerKeyCandidates()') && print.includes('answerKeyGridHtml(questions, cand, en, isTest)'),
    'P11 preview PDF wala asal naap kare');
  assert(print.includes('akScale') && print.includes('transform: `scale(${akScale})`'),
    'P11 preview scale karke ek page me rakhe');
  const pdf = read('lib/pdf.ts');
  assert(pdf.includes('answerKeyLayout(questions: Question[], en = false, isTest = false)'),
    'P11 andaza English/Test marks ke saath');
  console.log('P11 Answer Key preview: asal DOM naap + scale (PDF jaisa), jawab katega nahi');
}

// ---- Point 12: Talk Me pakki haan + personal baat saar me nahi ----
{
  const ctx = { page: 'home', chapter: '', level: '', lang: 'wa' };
  const u = (text) => ({ role: 'user', text });
  const a = (text) => ({ role: 'assistant', text });
  const personal = 'Mere ghar me paisa ki dikkat hai, phone 9876543210 aur email mera@test.com hai. DPP download nahi ho raha, PDF atak jata hai';
  let msgs = [u(personal), u('Real Numbers chapter me har baar atak raha hai download')];
  let r = CF.fallbackChat(msgs, ctx);
  assert.strictEqual(r.summaryReady, false, 'P12 pehle samjhao');
  // 23 Dec niyam badla: theek hai/ok/ji haan/bilkul/kar do/
  // Devanagari sab haan hain; sirf samajh gaya haan nahi,
  // nahi wala jawab haan kabhi nahi. Haan se pehle saar
  // "haan baaki" likh kar save hota hai.
  assert(r.pendingSummary && r.pendingSummary.startsWith('[Haan baaki]'),
    'P12 haan se pehle saar haan-baaki save');
  for (const weak of ['samajh gaya']) {
    const rr = CF.fallbackChat([...msgs, a(r.reply), u(weak)], ctx);
    assert.strictEqual(rr.summaryReady, false, `P12 "${weak}" haan nahi`);
    assert(rr.pendingSummary && rr.pendingSummary.startsWith('[Haan baaki]'),
      'P12 samajh gaya par bhi saar save');
  }
  for (const haan of ['theek hai', 'ok', 'ji haan', 'bilkul', 'kar do', 'हाँ, भेज दो', 'ठीक है']) {
    const rr = CF.fallbackChat([...msgs, a(r.reply), u(haan)], ctx);
    assert.strictEqual(rr.summaryReady, true, `P12 "${haan}" haan hai`);
  }
  for (const naa of ['nahi', 'haan nahi', 'mat bhejo', 'नहीं']) {
    const rr = CF.fallbackChat([...msgs, a(r.reply), u(naa)], ctx);
    assert.strictEqual(rr.summaryReady, false, `P12 "${naa}" haan nahi`);
  }
  r = CF.fallbackChat([...msgs, a(r.reply), u('haan, change kar do')], ctx);
  assert.strictEqual(r.summaryReady, true, 'P12 pakki haan par summary jaye');
  assert(!/9876543210|mera@test|ghar me paisa/i.test(r.summary),
    `P12 personal baat saar me nahi: ${r.summary}`);
  assert(r.summary.includes('PDF download'), 'P12 saar me dikkat ki kism hai');
  assert(!PS.hasPrivateText(PS.scrubPrivateText('phone 9876543210 email a@b.com')),
    'P12 phone/email scrub pakka');
  const route = read('app/api/chat/route.ts');
  assert(route.includes('pakkiHaan(lastUser)'), 'P12 AI raste par bhi pakki haan');
  assert(route.includes('problemSaar('), 'P12 AI saar bhi category wala');
  console.log('P12 haan chaudi (theek hai/ok/Devanagari), nahi wala haan nahi, haan-baaki saar save; personal baat saar me 0');
}

// ---- Point 13: English mode Roman Hindi band, Test ko DPP nahi ----
{
  const get = read('components/GetPercentageSection.tsx');
  assert(get.includes('Building your ${paperName}'), 'P13 busy button paper naam bole');
  assert(!get.includes('Building your DPP'), 'P13 Test par DPP nahi');
  const genSrc = read('lib/generator.ts');
  assert(genSrc.includes('different patterns, repeat ratio'), 'P13 generator message English');
  const bad = G.generateQuestions({ chapterIds: ['galat-chapter'], bank: [], seed: 1,
    config: { count: 10, mcqCount: 5, includeMcq: true, language: 'en',
      paperType: 'test', layer: 'bihar_board', distribution: MIX, classNo: 9 } });
  assert(bad.error.includes('Test Paper was not made') && !bad.error.includes('DPP was'),
    `P13 galti me Test Paper naam: ${bad.error}`);
  const { res } = gen('c9-rd20', 30, 15, 'en', 'test', { classNo: 9 });
  assert(!/\b(alag|karo|nahi|sawal|banega|milega)\b/i.test(res.message),
    `P13 English message saaf: ${res.message}`);
  const print = read('components/PrintPaper.tsx');
  assert(print.includes('options.uiLang === "en"'), 'P13 preview note English mode me English');
  const page = read('app/page.tsx');
  assert(page.includes('Server is not replying'), 'P13 server galti English mode me English');
  console.log('P13 English mode Roman Hindi band, Test Paper ko kahin DPP nahi bola');
}

// ---- Point 14: phone menu Schedule/Results rasta ----
{
  const page = read('app/page.tsx');
  assert(page.includes('showMoreMenu') && page.includes('["schedule", "results"].includes(t.id)'),
    'P14 More menu me Schedule/Results');
  assert(page.includes('More — Schedule and Results'), 'P14 More button pehchan');
  assert(page.includes('"home", "progress", "builder", "print", "bank"'),
    'P14 Preview phone menu me barkarar');
  console.log('P14 phone menu: Home/Teaching/Get/Preview/Bank + More se Schedule/Results');
}

// ---- Smooth kasauti: har class + MJ/custom, DPP+Test hi/en ----
{
  const byClass = {};
  for (const ch of S.ALL_CHAPTERS) {
    if (ch.id.startsWith('ch') || byClass[ch.classNo]) continue;
    byClass[ch.classNo] = ch;
  }
  for (const [cls, ch] of Object.entries(byClass)) {
    const m = P.matchTeachingTopic(Number(cls), ch.nameEn);
    assert(m && m.chapter.id === ch.id, `smooth Class ${cls} naam match`);
    for (const [paperType, count, mcq] of [['dpp', 30, 15], ['test', 50, 25]]) {
      for (const lang of ['hi', 'en']) {
        const { ap } = gen(ch.id, count, mcq, lang, paperType, { classNo: Number(cls) });
        assert.strictEqual(ap.length, count,
          `smooth Class ${cls} ${ch.nameEn} ${paperType} ${lang}: ${ap.length}/${count}`);
      }
    }
  }
  for (const [cls, name, className, base] of [
      [105, 'Symmetry and Patterns', 'MJ 05', 5],
      [107, 'Fractions', 'MJ 07', 7],
      [109, 'Probability', 'XY 09', 9]]) {
    const m = P.matchTeachingTopic(cls, name, className, base);
    assert(m, `smooth ${className} "${name}" match`);
    for (const [paperType, count, mcq] of [['dpp', 50, 50], ['test', 100, 100]]) {
      for (const lang of ['hi', 'en']) {
        const { ap } = gen(m.chapter.id, count, mcq, lang, paperType,
          { classNo: cls, className, baseClassNo: base });
        assert.strictEqual(ap.length, count,
          `smooth ${className} ${name} ${paperType} ${lang}: ${ap.length}/${count}`);
      }
    }
    console.log(`Smooth ${className} "${name}": DPP50 pura-MCQ + Test100 hi/en exact`);
  }
  console.log('Smooth: Class 3-10 DPP30+Test50 hi/en sab bane');
}
console.log('error-list Batch B test pass');
