// MJ 07 DPP asal check (Manish 22 Dec): teeno chapter naam match hon,
// Class 7 ke hi hon, Hindi/English dono ke sawal banein, atke nahi.
// Run: NODE_PATH=$PWD/node_modules node scripts/mj07-dpp-fix-test.js
require('sucrase/dist/register').registerTS();
const path = require('path'); const assert = require('assert'); const ROOT = process.cwd();
const { matchTeachingTopic } = require(path.join(ROOT, 'lib/getPlan.ts'));
const { generateQuestions } = require(path.join(ROOT, 'lib/generator.ts'));
const cases = [
  ['Profit and loss', 'Profit and Loss'],
  ['Comparing Quantity/Proportion', 'Ratio and Proportion'],
  ['Comparing Quantities', 'Ratio and Proportion'],
  ['Linear equations', 'Linear Equations in One Variable'],
];
for (const [name, want] of cases) {
  const m = matchTeachingTopic(102, name, 'MJ 07');
  assert.ok(m, name + ' match ho');
  assert.strictEqual(m.chapter.classNo, 7, name + ' Class 7 ka hi ho');
  assert.strictEqual(m.chapter.nameEn, want, name + ' -> ' + want);
  for (const lang of ['hi', 'en']) {
    const t = Date.now();
    const r = generateQuestions({ chapterIds: [m.chapter.id],
      config: { count: 20, mcqCount: 10, language: lang,
        distribution: { 1: 25, 2: 25, 3: 25, 4: 25, 5: 0 }, layer: 'bihar_board' },
      bank: [], allowNonCommonCore: true });
    const ok = r.questions.filter((q) => q.status === 'approved');
    assert.strictEqual(ok.length, 20, `${name} ${lang}: ${ok.length}/20`);
    assert.strictEqual(ok.filter((q) => q.type === 'mcq').length, 10, name + ' MCQ 10');
    assert.ok(ok.every((q) => q.textEn && q.textEn.trim()), name + ' English sawal khaali nahi');
    assert.ok(!ok.some((q) => /[\u0900-\u097F]/.test(q.textEn + ' ' + (q.optionsEn || []).join(' '))),
      name + ' English me Hindi leak nahi');
    console.log(`${name} ${lang}: 20/20, MCQ 10, ${Date.now() - t}ms`);
  }
}
console.log('MJ07 DPP fix test PASS');
