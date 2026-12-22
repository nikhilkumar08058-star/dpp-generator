// Application error + MJ 07 English options (Manish 22 Dec 2026):
// 1) MJ 07 (custom) English DPP ke options English me — Profit-Loss
//    wale Hindi shabd bhi anuvaad hon, ek bhi Hindi option na bache.
// 2) Paper ki class custom class hi rahe, book chapter ki purani
//    class (Profit and loss = Class 7) use na badle.
// 3) Error page hai jo khud taaza khulta hai, record nahi mitta.
// 4) Kharab record shape page crash na kare.
// Run: NODE_PATH=$PWD/node_modules node scripts/app-error-english-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const M = require(path.join(__dirname, '..', 'lib', 'mcqOptions.ts'));
const DEVA = /[\u0900-\u097f]/;

// Profit-Loss options English banein
for (const [hi, en] of [
  ['20 प्रतिशत लाभ', '20 percent profit'],
  ['15 प्रतिशत हानि', '15 percent loss'],
  ['क्रय मूल्य 500 रुपये', 'cost price 500 rupees'],
  ['विक्रय मूल्य 600 रुपये', 'selling price 600 rupees'],
  ['10 प्रतिशत छूट', '10 percent discount'],
  ['साधारण ब्याज 240 रुपये', 'simple interest 240 rupees'],
]) assert.strictEqual(M.englishOptionText(hi), en, hi);

const q = { type: 'mcq', textEn: 'Find the profit percent.',
  options: ['20 प्रतिशत लाभ', '15 प्रतिशत हानि', '10 प्रतिशत लाभ', '5 प्रतिशत हानि'] };
assert(M.questionEnglishReady(q), 'MJ07 profit-loss sawal English-ready');
const enOpts = M.englishOptions(q);
assert(enOpts && enOpts.every((o) => !DEVA.test(o)), 'ek bhi Hindi option nahi: ' + enOpts);

// Custom class pehchan paper me pehle (page.tsx ka niyam)
const page = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');
assert(page.includes('isCustomClassId(dpp.config.classNo ?? 0)'),
  'metaForDpp custom class pehle rakhe');
assert(M.englishFixApplies(102) && M.englishFixApplies(101), 'MJ05/MJ07 fix lage');
assert(M.englishFixApplies(7) && M.englishFixApplies(10) && M.englishFixApplies(3), 'sab classes me English fix');

// Error page: khud taaza khule, localStorage na mitaye
const err = fs.readFileSync(path.join(__dirname, '..', 'app', 'error.tsx'), 'utf8');
assert(err.includes('window.location.reload()'), 'error page khud taaza khule');
assert(!err.includes('localStorage.removeItem') && !err.includes('localStorage.clear'),
  'record kabhi na mite');

// Kharab record shape crash na kare
global.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; },
  setItem(k, v) { this._d[k] = v; }, removeItem(k) { delete this._d[k]; } };
const store = require(path.join(__dirname, '..', 'lib', 'store.ts'));
localStorage.setItem('dpp-generator-state-v1', JSON.stringify({
  progress: [], bank: [{ id: 'q1' }, null, 'x'],
  dpps: [{ id: 'd1' }, null], attempts: {}, students: null, jobs: 'x' }));
const st = store.loadState();
assert(Array.isArray(st.bank) && st.bank.length === 1, 'bank saaf shape');
assert(Array.isArray(st.dpps) && st.dpps[0].questionIds.length === 0, 'dpp saaf shape');
assert(Array.isArray(st.attempts) && Array.isArray(st.students), 'baaki saaf shape');

console.log('app-error-english-test: PASS');

// Generate sab classes me: custom MJ05/MJ07 chapter match + English DPP
const { matchTeachingTopic } = require(path.join(__dirname, '..', 'lib', 'getPlan.ts'));
const { generateQuestions } = require(path.join(__dirname, '..', 'lib', 'generator.ts'));
const { DEFAULT_CONFIG } = require(path.join(__dirname, '..', 'lib', 'types.ts'));
for (const [cls, name] of [[102, 'Profit and loss'], [101, 'Angles'],
  [101, 'Basic geometry'], [7, 'Profit and loss'], [10, 'Real Numbers'], [5, 'Shapes and Angles']]) {
  const m = matchTeachingTopic(cls, name);
  assert(m, `class ${cls} ${name} match mile`);
  const r = generateQuestions({ chapterIds: [m.chapter.id],
    config: { ...DEFAULT_CONFIG, count: 10, mcqCount: 5, language: 'en', classNo: cls },
    bank: [], seed: 7 });
  const ok = r.questions.filter((x) => x.status === 'approved');
  assert.strictEqual(ok.length, 10, `class ${cls} ${name} 10 sawal bane`);
  assert(ok.every((x) => !DEVA.test(x.textEn || '')), `class ${cls} sawal English`);
  assert(ok.filter((x) => x.type === 'mcq')
    .every((x) => x.optionsEn && x.optionsEn.every((o) => !DEVA.test(o))),
    `class ${cls} options English, Hindi ek bhi nahi`);
}
console.log('generate-all-classes: PASS');
