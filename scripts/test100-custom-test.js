// Test Paper 100 sawal — MJ 05, MJ 07 aur nayi custom class ka
// asal user rasta (Manish 22 Dec 2026): teacher chapter naam ->
// match -> Get ke level hisse -> paper. Sirf chapterId seedha dekar
// jaanch kaafi nahi thi; Basic Geometry ke Polygon/Circle sub-topic
// ka match hi nahi banta tha aur slice ruk jata tha.
// Run: NODE_PATH=$PWD/node_modules node scripts/test100-custom-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const L = (...p) => require(path.join(__dirname, '..', 'lib', ...p));
const G = L('generator.ts');
const GP = L('getPlan.ts');

const PRESETS = {
  basic: { 1: 70, 2: 30, 3: 0, 4: 0, 5: 0 },
  moderate: { 1: 30, 2: 0, 3: 50, 4: 20, 5: 0 },
  advance: { 1: 0, 2: 0, 3: 20, 4: 50, 5: 30 },
  olympiad: { 1: 0, 2: 0, 3: 20, 4: 40, 5: 40 },
};
const LEVELS = ['basic', 'moderate', 'advance', 'olympiad'];

// Get wala hisaab: chapter 100%, level 25-25-25-25, MCQ baant page jaisi.
function userPaper(cls, className, baseClass, chapterName, total, mcq, lang) {
  const m = GP.matchTeachingTopic(cls, chapterName, className, baseClass);
  assert.ok(m, `${className} "${chapterName}" match nahi mila`);
  const levelCounts = GP.allocate(total, [25, 25, 25, 25], true);
  const flat = LEVELS.map((k, i) => ({ key: k, count: levelCounts[i] }))
    .filter((f) => f.count > 0);
  const mcqAlloc = (mcq ? GP.allocate(mcq, flat.map((f) => (f.count / total) * 100))
    : flat.map(() => 0)).map((n, i) => Math.min(n, flat[i].count));
  let left = mcq - mcqAlloc.reduce((a, b) => a + b, 0);
  for (let r = 0; left > 0 && r < flat.length * 2; r++) {
    const i = r % flat.length;
    if (mcqAlloc[i] < flat[i].count) { mcqAlloc[i]++; left--; }
  }
  const fresh = [];
  flat.forEach((f, i) => {
    const res = G.generateQuestions({
      chapterIds: [m.chapter.id], bank: [], seed: 1234 + i,
      sameDppQuestions: fresh.map((q) => ({ textHi: q.textHi, figure: q.figure })),
      config: { count: f.count, mcqCount: mcqAlloc[i],
        includeMcq: mcqAlloc[i] > 0, language: lang, classNo: cls,
        className, baseClassNo: baseClass, distribution: PRESETS[f.key],
        paperType: 'test', testMinutes: 60,
        testSubjectiveMarks: { two: f.count - mcqAlloc[i], three: 0, five: 0 } },
    });
    assert.ok(!res.error, `${className} ${chapterName} ${f.key}: ${res.error}`);
    fresh.push(...res.questions.filter((q) => q.status === 'approved'));
  });
  const label = `${className} "${chapterName}" ${total}q MCQ${mcq} ${lang}`;
  assert.strictEqual(fresh.length, total, `${label}: ${fresh.length}/${total}`);
  assert.strictEqual(fresh.filter((q) => q.type === 'mcq').length, mcq,
    `${label}: MCQ ginti galat`);
  assert.strictEqual(new Set(fresh.map((q) => q.textHi)).size, total,
    `${label}: duplicate sawal`);
  if (lang === 'en')
    assert.ok(fresh.every((q) => !/[ऀ-ॿ]/.test(q.textEn || '')),
      `${label}: English me Hindi leak`);
  console.log(`ok ${label} -> ${m.chapter.id} ${m.chapter.nameEn}`);
}

// MJ 05 ke asal chapter, MJ 07 ke asal chapter, nayi custom class.
for (const [cls, name, bc, ch] of [
  [101, 'MJ 05', 5, 'Money'],
  [101, 'MJ 05', 5, 'Basic Geometry'],
  [101, 'MJ 05', 5, 'Symmetry'],
  [101, 'MJ 05', 5, 'Patterns'],
  [102, 'MJ 07', 7, 'Profit and Loss'],
  [102, 'MJ 07', 7, 'Comparing Quantity/Proportion'],
  [102, 'MJ 07', 7, 'Linear Equations'],
  [103, 'Evening Batch', 8, 'Percentage'],
  [104, 'Subah Batch', 5, 'Money'],
]) {
  userPaper(cls, name, bc, ch, 100, 100, 'hi');
  userPaper(cls, name, bc, ch, 75, 50, 'en');
  userPaper(cls, name, bc, ch, 100, 50, 'hi');
}

// Basic Geometry sub-topic baant: Angles / Polygon / Circle.
// Polygon aur Circle usi chapter ke hisse hain — match pakka mile,
// photo-sub ban kar paper na ruke.
{
  const m = GP.matchTeachingTopic(101, 'Basic Geometry', 'MJ 05', 5);
  for (const sub of ['Angles', 'Polygon', 'Circle']) {
    const sm = GP.matchTeachingSubTopic(m.chapter, sub);
    const cm = !sm
      ? GP.matchSubTopicAsChapter(101, m.chapter, sub, 'MJ 05', 5) : null;
    const topicId = sm?.topicId ?? cm?.topicId;
    assert.ok(topicId && !topicId.startsWith('photo-sub:'),
      `Basic Geometry sub "${sub}" ka match nahi bana`);
    console.log(`ok Basic Geometry sub "${sub}" -> ${cm?.chapter.id ?? m.chapter.id} ${topicId}`);
  }
}
console.log('test100-custom-test: PASS');
