// English language test (Talk Me problem 22 Dec 2026 + Manish safai
// 22 Dec): English fix sirf naye/custom class (MJ 05 jaise, classNo
// 101+) me — wahan English paper me sirf English-ready sawal (text +
// options dono English). Purani classes (3-10) me purana bartav
// hu-ba-hu: English paper me options pehle jaise Hindi roop me.
// Run: NODE_PATH=$PWD/node_modules node scripts/english-language-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const M = require(path.join(__dirname, '..', 'lib', 'mcqOptions.ts'));
const H = require(path.join(__dirname, '..', 'lib', 'hybrid.ts'));
const { generateQuestions } = require(path.join(__dirname, '..', 'lib', 'generator.ts'));
const { DEFAULT_CONFIG } = require(path.join(__dirname, '..', 'lib', 'types.ts'));
const { questionHtml } = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));
const DEVA = /[\u0900-\u097f]/;

// Option anuvaad
assert.strictEqual(M.englishOptionText('32 मिनट बाद; 5 बार'), '32 minutes later; 5 times');
// Batch B point 7: aadha-English toota jawab nahi, poora English.
assert.strictEqual(M.englishOptionText('√19 अपरिमेय है'), '√19 is irrational');
assert.strictEqual(M.englishOptionText('27 और 28 के बीच, 28 के पास'),
  'between 27 and 28, closer to 28');
assert.strictEqual(M.englishOptionText('5 टोकरियाँ'), '5 baskets');
assert.strictEqual(M.englishOptionText('12 सेमी'), '12 cm');
assert.strictEqual(M.englishOptionText('कोई अजनबी शब्द'), null, 'ajnabee Hindi = null');
assert.strictEqual(M.englishOptionText('42'), '42');

// English-ready jaanch
assert(!M.questionEnglishReady({ type: 'solve', textEn: '' }), 'bina textEn ready nahi');
assert(!M.questionEnglishReady({ type: 'solve', textEn: 'दो संख्याओं का HCF ज्ञात कीजिए' }),
  'Hindi textEn ready nahi');
assert(M.questionEnglishReady({ type: 'solve', textEn: 'Find the HCF of two numbers.' }));
assert(M.questionEnglishReady({ type: 'mcq', textEn: 'Find the HCF.',
  options: ['12 सेमी', '13 सेमी', '14 सेमी', '15 सेमी'] }), 'anuvaad wale options ready');
assert(!M.questionEnglishReady({ type: 'mcq', textEn: 'Find the HCF.',
  options: ['कोई अजनबी', '13', '14', '15'] }), 'na-banne wala option ready nahi');
assert(M.questionEnglishReady({ type: 'mcq', textEn: 'Find the HCF.',
  options: ['कोई अजनबी', '13', '14', '15'],
  optionsEn: ['none of these', '13', '14', '15'] }), 'optionsEn ho to ready');

// AI draft: optionsEn saaf ho to bache, Hindi optionsEn hate
const base = { level: 'moderate', type: 'mcq', angle: 'direct',
  textHi: 'दो संख्याओं का HCF 12 और LCM 360 है। यदि एक संख्या 60 है, तो दूसरी संख्या ज्ञात कीजिए।',
  textEn: 'HCF of two numbers is 12 and LCM is 360. If one number is 60, find the other.',
  options: ['72', '60', '90', '120'], answer: '72',
  solutionHi: 'दोनों संख्याओं का गुणनफल = HCF × LCM = 12 × 360 = 4320। दूसरी संख्या = 4320 ÷ 60 = 72।' };
const d1 = H.cleanDraft({ ...base, optionsEn: ['72', '60', '90', '120'] });
assert(d1 && d1.optionsEn && d1.optionsEn.length === 4, 'optionsEn bacha rahe');
const d2 = H.cleanDraft({ ...base, optionsEn: ['बहत्तर', '60', '90', '120'] });
assert(d2 && !d2.optionsEn, 'Hindi optionsEn hat jaye');

// Naya/custom class (classNo 101, MJ 05 jaisa) English DPP: har
// sawal + option English
for (const seed of [1, 2, 3, 4, 5]) {
  const r = generateQuestions({ chapterIds: ['rd10-01'],
    config: { ...DEFAULT_CONFIG, count: 30, mcqCount: 15, language: 'en', classNo: 101,
      distribution: { 1: 0, 2: 40, 3: 60, 4: 0, 5: 0 } }, bank: [], seed });
  const qs = r.questions.filter((q) => q.status === 'approved');
  assert.strictEqual(qs.length, 30, `seed ${seed}: 30 sawal`);
  for (const q of qs) {
    assert(M.questionEnglishReady(q), `seed ${seed} English-ready: ${q.textHi.slice(0, 50)}`);
    const html = questionHtml(q, 0, false, { language: 'en', classNo: 101 });
    assert(!DEVA.test(html), `seed ${seed} PDF html me Hindi: ${html.slice(0, 160)}`);
  }
}

// Hindi paper pehle jaisa: Hindi text chhape
const rh = generateQuestions({ chapterIds: ['rd10-01'],
  config: { ...DEFAULT_CONFIG, count: 10, mcqCount: 5, language: 'hi' }, bank: [], seed: 3 });
const qh = rh.questions.find((q) => q.status === 'approved');
assert(DEVA.test(questionHtml(qh, 0, false, { language: 'hi' })), 'Hindi paper Hindi rahe');

console.log('english-language-test: sab pass');

// Gate pehchan: sab classes me fix (Manish 22 Dec latest)
assert.strictEqual(M.englishFixApplies(101), true, 'MJ 05/custom me fix');
assert.strictEqual(M.englishFixApplies(102), true, 'MJ 07 me fix');
assert.strictEqual(M.englishFixApplies(10), true, 'Class 10 me bhi fix');
assert.strictEqual(M.englishFixApplies(3), true, 'Class 3 me bhi fix');
assert.strictEqual(M.englishFixApplies(undefined), true, 'bina class bhi fix');

// Sab classes English paper: options English me chhapenge
const oldQ = { type: 'mcq', textHi: 'दो संख्याओं का HCF ज्ञात कीजिए।',
  textEn: 'Find the HCF of two numbers.',
  options: ['12 सेमी', '13 सेमी', '14 सेमी', '15 सेमी'], answer: '12 सेमी' };
for (const cls of [3, 7, 10, 101, 102]) {
  const html = questionHtml(oldQ, 0, false, { language: 'en', classNo: cls });
  assert(!DEVA.test(html), `Class ${cls} English paper me Hindi nahi`);
  assert(html.includes('12 cm'), `Class ${cls} me 12 cm`);
}
