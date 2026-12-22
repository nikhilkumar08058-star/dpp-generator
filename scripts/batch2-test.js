// Batch 2 fix test (22 Dec 2026 audit, Problem 2/3/4/5/6/7/8/9/10/11/
// 12/13/14/15/17/18/20 — sawal ki quality):
// 2) Adhoora sawal band. 3) Na-mumkin ganit band. 4) Do hisse to
// jawab dono ka. 5) Figure par jawab nahi. 6) English figure me
// Hindi naap nahi. 7) Ek DPP me pattern repeat nahi. 8) Basic aur
// Olympiad alag. 9) MCQ options tricky. 10) Class 3-9 bank gehra.
// 11) Level/MCQ hisaab exact. 12) Sub-topic bandish. 13) MJ 05=Class 5,
// MJ 07=Class 7. 14) Test marks vajan se. 15) History marks wapas.
// 17) Answer Key me marks/kul/session. 18) Generation tez.
// 20) Kharab bank record se Generate na ruke.
// Run: NODE_PATH=$PWD/node_modules node scripts/batch2-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const L = (...p) => require(path.join(__dirname, '..', 'lib', ...p));
const { generateQuestions } = L('generator.ts');
const { DEFAULT_CONFIG } = L('types.ts');
const Q = L('questionQuality.ts');
const F = L('figure.ts');
const M = L('marks.ts');
const P = L('pdf.ts');
const { baseClassOfCustomName } = L('customClasses.ts');
const { matchTeachingTopic } = L('getPlan.ts');
const { makeNumericDistractors, optionProblem } = L('mcqOptions.ts');
const { patternKey } = L('duplicates.ts');
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

// 2) Adhoora sawal reject
assert.ok(Q.questionQualityProblem({ textHi: 'त्रिज्या सेमी है, परिधि निकालिए।', answer: '44 सेमी' }),
  'number gayab sawal reject');
assert.ok(Q.questionQualityProblem({ textHi: 'एक आयत की लंबाई 12 सेमी और', answer: '20' }),
  'kata vaakya reject');
assert.ok(Q.questionQualityProblem({ textHi: 'मान निकालिए: undefined + 5 कितना होगा?', answer: '5' }),
  'placeholder reject');

// 3) Na-mumkin ganit reject
assert.ok(Q.questionQualityProblem({
  textHi: 'त्रिभुज की भुजाएँ 20 सेमी, 5 सेमी और 15 सेमी हैं। परिमाप निकालिए।', answer: '40 सेमी' }),
  'na-mumkin tribhuj (20,5,15) reject');
assert.ok(Q.questionQualityProblem({
  textHi: 'समकोण त्रिभुज का कर्ण 5 सेमी और एक भुजा 8 सेमी है। दूसरी भुजा निकालिए।', answer: 'NaN' }),
  'karn se badi bhuja reject');
assert.strictEqual(Q.questionQualityProblem({
  textHi: 'त्रिभुज की भुजाएँ 6 सेमी, 8 सेमी और 10 सेमी हैं। परिमाप निकालिए।', answer: '24 सेमी' }), null,
  'sahi tribhuj pass');

// 4) Do hisse to jawab dono ka
assert.ok(Q.questionQualityProblem({
  textHi: 'वर्ग की भुजा 9 सेमी है। क्षेत्रफल निकालिए। परिमाप भी निकालिए।', answer: '81 सेमी²' }),
  'do hisse ek jawab reject');
assert.strictEqual(Q.questionQualityProblem({
  textHi: 'वर्ग की भुजा 9 सेमी है। क्षेत्रफल निकालिए। परिमाप भी निकालिए।',
  answer: '81 सेमी², परिमाप 36 सेमी' }), null, 'do hisse dono jawab pass');

// 5) Figure par jawab na chhape
const stripped = Q.stripFigureAnswer({
  textHi: 'वर्ग की भुजा 9 सेमी है। क्षेत्रफल निकालिए।', answer: '81 सेमी²',
  figure: { kind: 'square', labels: ['A', 'B', 'C', 'D', '9 सेमी', '81 सेमी²'] } });
assert.ok(!JSON.stringify(stripped.figure).includes('81'), 'figure se jawab label hata');
const given = Q.stripFigureAnswer({
  textHi: 'वर्ग की भुजा 9 सेमी है। परिमाप निकालिए।', answer: '36 सेमी',
  figure: { kind: 'square', labels: ['A', 'B', 'C', 'D', '9 सेमी', '9 सेमी'] } });
assert.ok(JSON.stringify(given.figure).includes('9 सेमी'), 'diya gaya naap figure par rahe');

// 6) English figure me Hindi naap nahi
const enFig = F.figureSvg({ kind: 'rectangle', labels: ['A', 'B', 'C', 'D', '12 सेमी', '5 मीटर'] }, 'en');
assert.ok(!/[ऀ-ॿ]/.test(enFig), 'English figure me Hindi nahi');
assert.ok(enFig.includes('12 cm') && enFig.includes('5 metres'), 'English figure me cm/metres');
const hiFig = F.figureSvg({ kind: 'rectangle', labels: ['A', 'B', 'C', 'D', '12 सेमी', '5 मीटर'] }, 'hi');
assert.ok(hiFig.includes('सेमी'), 'Hindi figure me Hindi naap rahe');

// 9) MCQ options tricky, na-mumkin nahi
const d36 = makeNumericDistractors(36);
assert.ok(!(d36.includes(35) && d36.includes(37)), 'sirf +-1 wala set nahi');
assert.ok(d36.every((x) => x > 0), 'dhanatmak jawab ka option negative/zero nahi');
assert.ok(makeNumericDistractors(0.5).every((x) => x <= 1), 'prayikta option 1 se bada nahi');
assert.ok(optionProblem('3/0'), 'har shunya wala bhinn na-mumkin');
assert.ok(optionProblem('400°'), '400 degree kon na-mumkin');

// 13) MJ bandish
assert.strictEqual(baseClassOfCustomName('MJ 05'), 5);
assert.strictEqual(baseClassOfCustomName('MJ07'), 7);
assert.strictEqual(baseClassOfCustomName('Meri Class'), undefined);
const mj05 = matchTeachingTopic(101, 'Fractions', 'MJ 05');
assert.ok(!mj05 || mj05.chapter.classNo === 5, 'MJ 05 me sirf Class 5 chapter');
const mj07 = matchTeachingTopic(102, 'Fractions', 'MJ 07');
assert.ok(!mj07 || mj07.chapter.classNo === 7, 'MJ 07 me sirf Class 7 chapter');
const wrong = generateQuestions({ chapterIds: ['rd10-01'],
  config: { ...DEFAULT_CONFIG, classNo: 5, className: 'MJ 05', count: 10, mcqCount: 5 },
  bank: [], seed: 7 });
assert.ok(wrong.error && wrong.questions.length === 0, 'MJ 05 me Class 10 chapter par saaf galti');

// 20) Kharab bank record se Generate na ruke
const badBank = generateQuestions({ chapterIds: ['c5-01'],
  config: { ...DEFAULT_CONFIG, classNo: 5, count: 20, mcqCount: 10 },
  bank: [null, {}, { textHi: 42 }, { textHi: 'purana sawal', answer: null }],
  seed: 11 });
assert.ok(badBank.questions.filter((q) => q.status === 'approved').length >= 15,
  'kharab bank record ke saath bhi DPP bane');

// 7/8/10/11/18) Har class 30 sawal, pattern repeat nahi, level exact,
// Advance/Olympiad khaali nahi, generation tez.
const chapters = { 3: 'c3-05', 4: 'c4-05', 5: 'c5-05', 6: 'c6-rd12',
  7: 'c7-rd13', 8: 'c8-rd14', 9: 'c9-rd13', 10: 'rd10-08' };
const dist = { 1: 25, 2: 25, 3: 25, 4: 15, 5: 10 };
for (const [cls, ch] of Object.entries(chapters)) {
  const t0 = Date.now();
  const res = generateQuestions({ chapterIds: [ch],
    config: { ...DEFAULT_CONFIG, classNo: Number(cls), count: 30,
      mcqCount: 10, distribution: dist },
    bank: [], seed: 42 });
  const ms = Date.now() - t0;
  const qs = res.questions.filter((q) => q.status === 'approved');
  assert.ok(qs.length >= 28, `Class ${cls} ${ch}: ${qs.length}/30 sawal`);
  assert.strictEqual(qs.filter((q) => q.type === 'mcq').length, 10,
    `Class ${cls} MCQ hisaab exact`);
  const lv = {};
  qs.forEach((q) => { lv[q.difficulty] = (lv[q.difficulty] || 0) + 1; });
  assert.ok((lv[4] || 0) + (lv[5] || 0) >= 5,
    `Class ${cls} Advance/Olympiad khaali nahi (${JSON.stringify(lv)})`);
  const pats = new Set(qs.map((q) => patternKey(q.textHi)));
  assert.strictEqual(pats.size, qs.length, `Class ${cls} pattern repeat nahi`);
  assert.ok(qs.every((q) => Q.questionQualityOk(q)), `Class ${cls} quality bandish`);
  assert.ok(ms < 4000, `Class ${cls} generation tez (${ms}ms)`);
  console.log(`Class ${cls} ${ch}: ${qs.length}/30, MCQ 10, level ${JSON.stringify(lv)}, ${ms}ms`);
}

// 8) Basic seedha, Olympiad bhaari — asal farak
function levelDpp(difficulty) {
  const res = generateQuestions({ chapterIds: ['c7-rd13'],
    config: { ...DEFAULT_CONFIG, classNo: 7, count: 20, mcqCount: 0,
      distribution: { [difficulty]: 100 } },
    bank: [], seed: 5 });
  return res.questions.filter((q) => q.status === 'approved');
}
const basic = levelDpp(1), olympiad = levelDpp(5);
const avgLen = (qs) => qs.reduce((a, q) => a + q.textHi.length, 0) / Math.max(1, qs.length);
assert.ok(basic.length >= 15 && olympiad.length >= 15, 'Basic/Olympiad dono banein');
assert.ok(avgLen(olympiad) > avgLen(basic),
  `Olympiad sawal Basic se lambe/soch wale (${Math.round(avgLen(olympiad))} > ${Math.round(avgLen(basic))})`);

// 12) Sub-topic bandish: Ratios chapter me Identities sawal nahi
const trig = generateQuestions({ chapterIds: ['rd10-08'],
  config: { ...DEFAULT_CONFIG, classNo: 10, count: 20, mcqCount: 10 },
  bank: [], seed: 3 });
assert.ok(trig.questions.every((q) => !q.topicId
  || q.topicId.startsWith('rd10-08')), 'chapter ke bahar ka topic nahi');

// 14) Test marks vajan se: 5 wala bhaari, 2 wala halka, kul exact
const paper = [
  { id: 'm1', type: 'mcq', textHi: '2+2 कितना?', answer: '4', difficulty: 1 },
  { id: 's1', type: 'subjective', textHi: '5 + 3 निकालिए।', answer: '8', difficulty: 1, solutionHi: '8।' },
  { id: 's2', type: 'subjective', textHi: 'एक लंबे case में पहले क्षेत्रफल निकालिए, फिर खर्च निकालिए, फिर गलती पकड़िए और कारण भी लिखिए। आकृति में दिया गया है।', answer: '42', difficulty: 5, solutionHi: 'पहला चरण। दूसरा चरण। तीसरा चरण। चौथा चरण।', figure: { kind: 'rectangle', labels: [] } },
  { id: 's3', type: 'subjective', textHi: 'एक आयत की लंबाई 12 सेमी और चौड़ाई 5 सेमी है। क्षेत्रफल निकालिए।', answer: '60 सेमी²', difficulty: 3, solutionHi: '12 × 5 = 60।' },
];
const marked = M.assignTestMarks(paper, { two: 1, three: 1, five: 1 });
assert.strictEqual(marked.find((q) => q.id === 'm1').marks, 1, 'MCQ = 1 mark');
assert.strictEqual(marked.find((q) => q.id === 's2').marks, 5, 'lamba/mushkil = 5 marks');
assert.strictEqual(marked.find((q) => q.id === 's1').marks, 2, 'chhota/seedha = 2 marks');
assert.strictEqual(M.totalMarksOf(marked), 11, 'kul marks plan ke barabar');

// 15) History marks wapas: bank record me marks khoye hon
const historyQs = marked.map((q) => ({ ...q, marks: undefined }));
const restored = M.restoreTestMarks(historyQs,
  { paperType: 'test', testSubjectiveMarks: { two: 1, three: 1, five: 1 } });
assert.strictEqual(M.totalMarksOf(restored), 11, 'history kul marks sahi');
assert.strictEqual(restored.find((q) => q.id === 's2').marks, 5, 'history 5 marks wala wahi');

// 17) Answer Key me marks/kul/session
const heading = P.answerKeyHeading('Test', {
  paperType: 'test', paperNumber: 3, className: 'Class 7',
  sessionName: '2026-27', testMarks: 11, language: 'hi' });
assert.ok(heading.includes('Session: 2026-27'), `Answer Key session (${heading})`);
assert.ok(heading.includes('Maximum Marks: 11'), 'Answer Key kul marks');
const keyHtml = marked.map((q, i) =>
  P.questionHtml(q, i, true, { paperType: 'test', language: 'hi' })).join('');
assert.ok(keyHtml.includes('[5 marks]') && keyHtml.includes('[1 mark]'),
  'Answer Key har jawab ke saath marks');
// Plan record na ho, sirf kul marks ho: hisaab wapas bane, har jawab
// ke marks chhapein aur kul upar wale Maximum Marks se mile.
const noPlan = M.restoreTestMarks(historyQs,
  { paperType: 'test', testMarks: 11 });
assert.ok(noPlan.every((q) => q.marks), 'bina plan bhi har jawab ke marks');
assert.strictEqual(M.totalMarksOf(noPlan), 11, 'bina plan kul marks exact');
const gridHtml = P.answerKeyGridHtml(noPlan,
  P.answerKeyLayout(noPlan), false, true);
assert.ok((gridHtml.match(/\[(1 mark|2 marks|3 marks|5 marks)\]/g) || []).length
  === noPlan.length, 'Answer Key grid me har jawab ke saamne marks');
const dppGrid = P.answerKeyGridHtml(noPlan,
  P.answerKeyLayout(noPlan), false, false);
assert.ok(!/\[(1 mark|2 marks|3 marks|5 marks)\]/.test(dppGrid),
  'DPP Answer Key me marks nahi');
assert.ok(read('components/PrintPaper.tsx').includes('isTest && q.marks'),
  'screen Answer Key me bhi har jawab ke marks');

// 11/14) Page flow: slice ghuma kar bharna + AI ko marks
const page = read('app/page.tsx');
assert.ok(page.includes('deficits.push'), 'slice kami ghuma kar bharna page me');
assert.ok(page.includes('testMarksPlan:'), 'AI refill ko marks plan bhejna');
assert.ok(page.includes('restoreTestMarks'), 'history download marks wapas page me');
assert.ok(read('app/api/hybrid/route.ts').includes('5 marks वाला सवाल लंबा'),
  'AI prompt me marks hisaab');

console.log('batch2 test pass');
