// Hybrid model test (Manish order 20 Dec 2026):
// AI draft saaf ho, digit-badla rata/duplicate/bug-format reject ho,
// sab level ke sawal bank roop me banein, angle alag-alag rahein.
// Run: NODE_PATH=$PWD/node_modules node scripts/hybrid-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const H = require(path.join(__dirname, '..', 'lib', 'hybrid.ts'));
const D = require(path.join(__dirname, '..', 'lib', 'duplicates.ts'));

const meta = { classNo: 10, chapterId: 'rd10-01', topicId: 'photo-sub:hcf and lcm',
  chapterName: 'Real Numbers', subTopicName: 'HCF and LCM', layer: 'bihar_board' };
const good = { level: 'basic', type: 'solve', angle: 'direct',
  textHi: 'दो संख्याओं का HCF 12 और LCM 360 है। यदि एक संख्या 60 है, तो दूसरी संख्या ज्ञात कीजिए।',
  textEn: 'HCF of two numbers is 12 and LCM is 360. If one number is 60, find the other.',
  answer: '72', solutionHi: 'दोनों संख्याओं का गुणनफल = HCF × LCM = 12 × 360 = 4320। दूसरी संख्या = 4320 ÷ 60 = 72।' };

// Saaf draft pass, bank roop sahi
const d1 = H.cleanDraft(good);
assert(d1 && d1.level === 'basic', 'saaf draft pass hona chahiye');
const q1 = H.draftToQuestion(d1, meta, 0);
assert.strictEqual(q1.status, 'approved');
assert.strictEqual(q1.source, 'gemini');
assert.strictEqual(q1.hybridLevel, 'basic');
assert.strictEqual(q1.hybridChapterName, 'Real Numbers');

// Digit-badla rata reject (wahi sawal, number badle)
const rata = H.cleanDraft({ ...good,
  textHi: 'दो संख्याओं का HCF 15 और LCM 420 है। यदि एक संख्या 84 है, तो दूसरी संख्या ज्ञात कीजिए।',
  answer: '75' });
const pool = [{ textHi: q1.textHi, topicId: q1.topicId,
  fingerprint: q1.fingerprint, structuralKey: q1.structuralKey }];
assert.strictEqual(H.isRataOrDuplicate(rata, meta.topicId, pool), true,
  'digit-badla rata reject hona chahiye');

// Alag angle wala sawal pass
const ulta = H.cleanDraft({ level: 'advance', type: 'solve', angle: 'reverse',
  textHi: 'किसी संख्या को 18 से भाग देने पर शेषफल 7 बचता है। वही संख्या 9 से भाग देने पर शेषफल क्या होगा? कारण सहित बताइए।',
  textEn: '', answer: '7',
  solutionHi: 'संख्या = 18k + 7 = 9(2k) + 7, इसलिए 9 से भाग पर भी शेषफल 7 ही बचेगा क्योंकि 18, 9 का गुणज है।' });
assert.strictEqual(H.isRataOrDuplicate(ulta, meta.topicId, pool), false,
  'alag angle wala sawal pass hona chahiye');

// Bug/underline format reject
assert.strictEqual(H.cleanDraft({ ...good, textHi: good.textHi + ' __जवाब लिखो__' }), null);
assert.strictEqual(H.cleanDraft({ ...good, textHi: 'x $\\frac{1}{2}$ wala sawal yahan lamba text hai' }), null);

// MCQ: jawab akshar me aaye to option roop bane; galat vikalp reject
const mcq = H.cleanDraft({ level: 'olympiad', type: 'mcq', angle: 'statement',
  textHi: 'कथन: हर अभाज्य संख्या विषम होती है। सही विकल्प चुनिए और कारण सोचिए।',
  textEn: '', options: ['सही है', 'गलत है, 2 अभाज्य और सम है', 'कभी-कभी', 'कह नहीं सकते'],
  answer: '(b)', solutionHi: '2 अभाज्य संख्या है और सम भी है, इसलिए कथन गलत है। बाकी अभाज्य विषम होती हैं।' });
assert(mcq && mcq.answer === 'गलत है, 2 अभाज्य और सम है', 'MCQ akshar jawab option bane');
assert.strictEqual(H.cleanDraft({ ...mcq, options: ['a', 'a', 'b', 'c'] }), null,
  'dohra vikalp reject');

// Sab level difficulty alag, angle list poori
assert.deepStrictEqual(H.HYBRID_LEVELS, ['basic', 'moderate', 'advance', 'olympiad']);
assert.strictEqual(H.HYBRID_ANGLES.length, 10);
assert(H.HYBRID_DIFFICULTY.basic < H.HYBRID_DIFFICULTY.olympiad);

// Fingerprint/structural asal code se
assert.strictEqual(q1.fingerprint, D.fingerprint(q1.textHi));

assert.strictEqual(H.cleanDraft({ ...good,
  textHi: 'do sankhyaon ka HCF 12 hai aur LCM 360 hai, dusri sankhya pata karo jaldi' }), null,
  'Roman Hindi textHi reject');

// Poora chapter PDF: AI sub-topic pehchane, teacher ke naam se mile
const teacherSubs = ['INTRODUCTION', 'Divisibility', "Euclid's division lemma",
  'Finding HCF and LCM of positive integers'];
assert.strictEqual(H.resolveSubTopic('Divisibility', teacherSubs), 'Divisibility');
assert.strictEqual(H.resolveSubTopic('introduction', teacherSubs), 'INTRODUCTION');
assert.strictEqual(H.resolveSubTopic('HCF and LCM', teacherSubs),
  'Finding HCF and LCM of positive integers');
assert.strictEqual(H.resolveSubTopic('Trigonometry', teacherSubs), '',
  'na mile to chapter level, sawal khoye nahi');
assert.strictEqual(H.resolveSubTopic('', teacherSubs), '');
assert.strictEqual(H.resolveSubTopic(undefined, teacherSubs), '');
// cleanDraft subTopic bachaye rakhe
const withSub = H.cleanDraft({ ...good, subTopic: 'Divisibility' });
assert.strictEqual(withSub.subTopic, 'Divisibility');
// AI command naya (Manish 21 Dec): Basic=exercise, Moderate=example
// (lambai same, concept+angle halka change), Advance=exercise+example
// se behtar, Olympiad=teeno se behtar; MCQ har sawal tricky; lambai
// balance (40 sawal 2 page target, pakki shart nahi).
const fs = require('fs');
const route = fs.readFileSync(path.join(__dirname, '..', 'app', 'api', 'hybrid', 'route.ts'), 'utf8');
for (const needle of [
  'BASIC = exercise', 'MODERATE = example', 'लंबाई SAME',
  'concept हल्का सा change', 'angle भी change',
  'ADVANCE = exercise + example से बेहतर',
  'OLYMPIAD = exercise + example + Advance से बेहतर',
  'हर MCQ सवाल TRICKY', 'सीधा कुछ भी नहीं पूछना',
  '40 सवाल 2 page', 'पक्की शर्त नहीं',
  'subjective और MCQ दोनों पर एक जैसी',
  'पूरी exercise धीरे-धीरे एक बार cover',
]) assert.ok(route.includes(needle), `AI command me kami: ${needle}`);
assert.ok(!route.includes('BASIC और MODERATE level में पहले वही exercise'),
  'purana exercise Basic+Moderate command reh gaya');
console.log('hybrid-test: PASS');
