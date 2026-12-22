// Test Paper 100 sawal test (Manish 22 Dec 2026): session ki
// shuruaat me ek hi chapter hoga, usi poore chapter par week ka
// bada test — 100 MCQ bhi, 50 MCQ + 25 subjective bhi, 50+50 bhi.
// Sab classes (3-10, MJ 05, MJ 07, nayi custom class), Hindi-English.
// DPP 50 tak hi rahega, uska rasta na bigde — woh bhi jaancho.
// Run: NODE_PATH=$PWD/node_modules node scripts/test100-test.js
// Saare chapter: ALL=1 NODE_PATH=$PWD/node_modules node scripts/test100-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const L = (...p) => require(path.join(__dirname, '..', 'lib', ...p));
const G = L('generator.ts');
const S = L('syllabus.ts');
const D = L('duplicates.ts');

const dist = { 1: 20, 2: 20, 3: 20, 4: 20, 5: 20 };
function gen(cls, chapterId, count, mcq, lang, paperType = 'test', extra = {}) {
  const subj = count - mcq;
  const t0 = Date.now();
  const res = G.generateQuestions({
    chapterIds: [chapterId], bank: [], seed: 42,
    config: {
      count, mcqCount: mcq, includeMcq: mcq > 0, language: lang,
      classNo: cls, distribution: dist, paperType,
      ...(paperType === 'test'
        ? { testSubjectiveMarks: { two: subj, three: 0, five: 0 },
            testMarks: mcq + subj * 2, testMinutes: 60 }
        : {}),
      ...extra,
    },
  });
  return { res, ap: res.questions.filter((q) => q.status === 'approved'),
    ms: Date.now() - t0 };
}

function checkPaper(label, ap, count, mcq, lang, chapterId) {
  assert.strictEqual(ap.length, count, `${label}: ${ap.length}/${count} sawal`);
  assert.strictEqual(ap.filter((q) => q.type === 'mcq').length, mcq,
    `${label}: MCQ ${ap.filter((q) => q.type === 'mcq').length}/${mcq}`);
  // Duplicate hu-ba-hu kabhi nahi.
  const texts = new Set(ap.map((q) => q.textHi));
  assert.strictEqual(texts.size, ap.length, `${label}: duplicate sawal`);
  // Ek pattern zyada se zyada do baar (bada test), teesri baar nahi.
  const pat = new Map();
  for (const q of ap) {
    const k = D.patternKey(q.textHi);
    pat.set(k, (pat.get(k) ?? 0) + 1);
  }
  const maxPat = Math.max(...pat.values());
  assert.ok(maxPat <= 2, `${label}: ek pattern ${maxPat} baar`);
  // Galat chapter ka sawal 0.
  assert.ok(ap.every((q) => q.chapterId === chapterId),
    `${label}: dusre chapter ka sawal ghusa`);
  if (lang === 'en')
    assert.ok(ap.every((q) => !/[\u0900-\u097f]/.test(q.textEn || '')),
      `${label}: English me Hindi leak`);
  return { uniquePatterns: pat.size, repeats: ap.length - pat.size };
}

// Namuna chapter: chhoti class, beech, 9, 10 (AP sabse kamzor tha),
// MJ 05, MJ 07, nayi custom class.
const samples = [
  [3, 'c3-06', {}], [3, 'c3-05', {}], [4, 'c4-03', {}], [5, 'c5-02', {}],
  [6, 'c6-rd04', {}], [7, 'c7-rd01', {}], [8, 'c8-rd24', {}],
  [9, 'c9-rd01', {}], [9, 'c9-rd25', {}], [9, 'c9-rd11', {}],
  [10, 'rd10-05', {}], [10, 'rd10-10', {}], [10, 'rd10-04', {}],
  [101, 'c5-01', { className: 'MJ 05', baseClassNo: 5 }],
  [102, 'c7-rd01', { className: 'MJ 07', baseClassNo: 7 }],
  [103, 'c8-rd01', { className: 'Evening Batch', baseClassNo: 8 }],
];
for (const [cls, chapterId, extra] of samples) {
  for (const [count, mcq] of [[100, 100], [75, 50], [100, 50]]) {
    for (const lang of ['hi', 'en']) {
      const { ap, ms } = gen(cls, chapterId, count, mcq, lang, 'test', extra);
      const info = checkPaper(`Class ${cls} ${chapterId} ${count}q/${mcq}mcq ${lang}`,
        ap, count, mcq, lang, chapterId);
      assert.ok(ms < 30000, `atakna band: ${chapterId} ${ms}ms`);
      console.log(`ok Class ${cls} ${chapterId} ${count} sawal MCQ ${mcq} ${lang}`
        + ` — alag pattern ${info.uniquePatterns}, dusri-baar ${info.repeats}, ${ms}ms`);
    }
  }
}

// Get wala asal rasta: level hisse alag-alag (Basic/Moderate/Advance/
// Olympiad 25-25), sameDpp jod kar — kul 100 MCQ ek chapter se.
const LEVEL_DIST = {
  basic: { 1: 70, 2: 30, 3: 0, 4: 0, 5: 0 },
  moderate: { 1: 30, 2: 0, 3: 50, 4: 20, 5: 0 },
  advance: { 1: 0, 2: 0, 3: 20, 4: 50, 5: 30 },
  olympiad: { 1: 0, 2: 0, 3: 20, 4: 40, 5: 40 },
};
for (const [cls, chapterId, extra] of [
  [9, 'c9-rd01', {}], [10, 'rd10-05', {}], [5, 'c5-02', {}],
  [102, 'c7-rd01', { className: 'MJ 07', baseClassNo: 7 }],
]) {
  for (const lang of ['hi', 'en']) {
    const fresh = [];
    for (const lv of Object.keys(LEVEL_DIST)) {
      const res = G.generateQuestions({
        chapterIds: [chapterId], bank: [], seed: 7,
        sameDppQuestions: fresh.map((q) => ({ textHi: q.textHi })),
        config: { count: 25, mcqCount: 25, includeMcq: true, language: lang,
          classNo: cls, distribution: LEVEL_DIST[lv], paperType: 'test',
          testMinutes: 60, ...extra },
      });
      fresh.push(...res.questions.filter((q) => q.status === 'approved'));
    }
    const info = checkPaper(`level-hisse Class ${cls} ${chapterId} ${lang}`,
      fresh, 100, 100, lang, chapterId);
    console.log(`ok level-hisse Class ${cls} ${chapterId} 100 MCQ ${lang}`
      + ` — alag pattern ${info.uniquePatterns}, dusri-baar ${info.repeats}`);
  }
}

// DPP na bigde: 30 aur 50 sawal, Hindi-English, pattern dohraav 0.
for (const [cls, chapterId, extra] of samples.slice(0, 8)) {
  for (const count of [30, 50]) {
    const mcq = Math.round(count * 0.3);
    const { ap } = gen(cls, chapterId, count, mcq, 'hi', 'dpp', extra);
    assert.strictEqual(ap.length, count, `DPP Class ${cls} ${chapterId} ${count}`);
    const pat = new Set(ap.map((q) => D.patternKey(q.textHi)));
    assert.strictEqual(pat.size, ap.length,
      `DPP me pattern dohraav band: Class ${cls} ${chapterId}`);
  }
}
console.log('ok DPP 30/50 purana rasta, pattern dohraav 0');

// Saare chapter (ALL=1): Class 3-10 har chapter ek akela 100 MCQ.
if (process.env.ALL === '1') {
  let ok = 0, tot = 0; const bad = [];
  for (const ch of S.ALL_CHAPTERS) {
    if (!ch.classNo) continue;
    // Class 10 teacher ka rasta RD chapter (rd10-*) hai; purane
    // Bihar chapter (ch01..) Get me aate hi nahi (chaptersOfClass).
    if (/^ch\d+$/.test(ch.id)) continue;
    tot++;
    const { ap } = gen(ch.classNo, ch.id, 100, 100, 'hi');
    if (ap.length === 100) ok++;
    else bad.push(`Class ${ch.classNo} ${ch.id} ${ch.nameEn}: ${ap.length}/100`);
  }
  console.log(`ALL chapter 100 MCQ: ${ok}/${tot}`);
  bad.forEach((b) => console.log('  kam:', b));
  assert.strictEqual(ok, tot, 'har chapter se 100 MCQ banna chahiye');
}
console.log('test100-test: PASS');
