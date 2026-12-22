// Lambe dashamlav + tarika-sawal MCQ + ajeeb bade number test
// (Manish shikayat 22 Dec 2026):
// 1) Jawab/options/sawal me "5.555555555555555", "55.00000000000001",
//    "1.8518518518518516" jaise lambe dashamlav na chhapein —
//    zyada se zyada 2 ank, jawab+options ek saath saaf, gol ke
//    baad options dohraaye na jayein, sahi jawab ek hi ho.
// 2) "Tarika likhiye / karan likhiye / samjhaiye" wala sawal MCQ
//    me na aaye, subjective hi bane.
// 3) 1550 bachcho ki class jaise ajeeb bade number rukein.
// Run: NODE_PATH=$PWD/node_modules node scripts/decimal-mcq-quality-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const MT = require(path.join(__dirname, '..', 'lib', 'mathText.ts'));
const M = require(path.join(__dirname, '..', 'lib', 'mcqOptions.ts'));
const Q = require(path.join(__dirname, '..', 'lib', 'questionQuality.ts'));
const H = require(path.join(__dirname, '..', 'lib', 'hybrid.ts'));
const P = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));
const G = require(path.join(__dirname, '..', 'lib', 'generator.ts'));
const S = require(path.join(__dirname, '..', 'lib', 'syllabus.ts'));

const clean = MT.cleanDecimalNumbers;
const longDecimals = (s) => [...String(s ?? '').matchAll(/\d+\.\d{3,}/g)]
  .filter((m) => !String(s).startsWith('…', m.index + m[0].length))
  .map((m) => m[0]);

// --- 1. Dashamlav safai: diye gaye udaharan ---
assert.strictEqual(clean('5.555555555555555'), '5.56');
assert.strictEqual(clean('55.00000000000001'), '55');
assert.strictEqual(clean('1.8518518518518516'), '1.85');
assert.strictEqual(clean('π = 3.14159265358979'), 'π = 3.14');
assert.strictEqual(clean('5.50 रुपये'), '5.5 रुपये');
assert.strictEqual(clean('55.00 सेमी'), '55 सेमी');
assert.strictEqual(clean('-2.718281828'), '-2.72');
// Bhinn roop na toote, pattern dashamlav aur date na chhuuein,
// shunya ban jaane wala chhota maan sahi rahe.
assert.strictEqual(clean('π = 22/7'), 'π = 22/7');
assert.strictEqual(clean('0.1010010001…'), '0.1010010001…');
assert.strictEqual(clean('तारीख 22.12.2026'), 'तारीख 22.12.2026');
assert.strictEqual(clean('0.001'), '0.001');
assert.strictEqual(clean('क्षेत्रफल 123.456789 वर्ग सेमी'), 'क्षेत्रफल 123.46 वर्ग सेमी');
console.log('dashamlav udaharan: 5.555555555555555 ->', clean('5.555555555555555'),
  '| 55.00000000000001 ->', clean('55.00000000000001'),
  '| 1.8518518518518516 ->', clean('1.8518518518518516'),
  '| 3.14159265358979 ->', clean('3.14159265358979'));

// Display (preview/PDF/list) me bhi saaf, bhinn segment bana rahe.
assert.deepStrictEqual(longDecimals(MT.mathPlain('उत्तर 5.555555555555555 सेमी')), []);
assert.deepStrictEqual(longDecimals(MT.mathHtml('उत्तर 55.00000000000001')), []);
assert.ok(MT.mathSegments('22/7').some((s) => s.kind === 'fraction'
  && s.text === '22' && s.den === '7'), '22/7 bhinn roop bana rahe');

// Jawab+options ek saath saaf, sahi jawab ek hi baar.
const cleanedSet = M.cleanMcqDecimals(
  ['5.555555555555555 सेमी', '4.444444444444445 सेमी', '6.666666666666667 सेमी', '55.00000000000001 सेमी'],
  '5.555555555555555 सेमी');
assert.deepStrictEqual(cleanedSet, {
  options: ['5.56 सेमी', '4.44 सेमी', '6.67 सेमी', '55 सेमी'],
  answer: '5.56 सेमी',
});
assert.strictEqual(cleanedSet.options.filter((o) => o === cleanedSet.answer).length, 1);
// Gol ke baad do vikalp ek ho jayein to set reject.
assert.strictEqual(M.cleanMcqDecimals(['5.5555', '5.5556', '6', '7'], '5.5555'), null);
assert.ok(M.mcqOptionsProblem(['5.5555', '5.5556', '6', '7'], '5.5555'),
  'gol ke baad dohraaya vikalp reject ho');
assert.strictEqual(M.mcqOptionsProblem(cleanedSet.options, cleanedSet.answer), null);

// Vikalp banane wale bhi lambe dashamlav na banayein.
const numDis = M.makeNumericDistractors(5.555555555555555);
assert.strictEqual(numDis.length, 3, `3 vikalp banein: ${numDis}`);
assert.ok(numDis.every((x) => !longDecimals(x).length && x !== '5.56'),
  `vikalp saaf aur jawab se alag: ${numDis}`);
const ansDis = M.makeAnswerDistractors('1.8518518518518516 सेमी');
assert.strictEqual(ansDis.length, 3, `3 vikalp banein: ${ansDis}`);
assert.ok(ansDis.every((x) => !longDecimals(x).length && x !== '1.85 सेमी'),
  `vikalp saaf aur jawab se alag: ${ansDis}`);
console.log('vikalp: 5.56 ke liye', numDis.join(', '), '| 1.85 सेमी ke liye', ansDis.join(', '));

// AI draft: lambe dashamlav saaf hokar bank me jayein.
const aiDecimal = H.cleanDraft({ level: 'basic', type: 'mcq', angle: 'direct',
  textHi: 'एक रस्सी की लंबाई 5.555555555555555 मीटर है। उसे बराबर दो भागों में काटने पर एक भाग कितना होगा, मीटर में बताइए?',
  textEn: '', options: ['2.7777777777777777 मीटर', '5.555555555555555 मीटर', '1.8518518518518516 मीटर', '55.00000000000001 मीटर'],
  answer: '2.7777777777777777 मीटर',
  solutionHi: 'एक भाग = 5.555555555555555 ÷ 2 = 2.7777777777777777 मीटर, अर्थात लगभग 2.78 मीटर होगा।' });
assert.ok(aiDecimal, 'saaf hua AI draft pass ho');
assert.deepStrictEqual(longDecimals(
  `${aiDecimal.textHi} ${aiDecimal.answer} ${aiDecimal.solutionHi} ${aiDecimal.options.join(' ')}`), []);
assert.strictEqual(aiDecimal.options.filter((o) => o === aiDecimal.answer).length, 1);
console.log('AI draft saaf: jawab', aiDecimal.answer, '| vikalp', aiDecimal.options.join(', '));

// AI draft: gol ke baad dohraaya vikalp bank me na jaye.
assert.strictEqual(H.cleanDraft({ level: 'basic', type: 'mcq', angle: 'direct',
  textHi: 'एक संख्या का मान निकालकर बताइए कि नीचे दिए गए विकल्पों में से सही मान कौन-सा होगा?',
  textEn: '', options: ['5.5555', '5.5556', '6', '7'], answer: '5.5555',
  solutionHi: 'हिसाब करने पर मान 5.5555 आता है, इसलिए वही विकल्प सही माना जाएगा।' }), null);

// Purana bank: Answer Key ka jawab vikalp se mile (akshar mile).
const oldBankQ = { id: 'old1', type: 'mcq', textHi: 'रस्सी की लंबाई कितनी है, मीटर में बताइए?',
  textEn: '', options: ['2.78 मीटर', '5.56 मीटर', '1.85 मीटर', '55 मीटर'],
  answer: '5.555555555555555 मीटर' };
assert.strictEqual(P.answerText(oldBankQ), '(b)');

// --- 2. Tarika/karan/samjhaiye wala sawal MCQ me nahi ---
for (const t of [
  'HCF निकालिए। तरीका भी लिखिए।',
  'सही उत्तर निकालकर कारण लिखिए।',
  'सूत्र कहाँ से आया, एक पंक्ति में समझाइए।',
  'कारण सहित बताइए कि यह संख्या भाज्य क्यों है।',
  'पूरा हल लिखिए और उत्तर निकालिए।',
  'Explain why the two triangles are similar.',
  'Find the value and give the reason for each step.',
  'Show your working and write the answer.',
]) assert.ok(M.isSubjectiveOnlyQuestion(t), `subjective-only: ${t}`);
for (const t of [
  'त्रिज्या 7 सेमी वाले वृत्त का क्षेत्रफल कितना होगा?',
  'कक्षा में 45 बच्चे हैं, लड़कियाँ कितनी हैं?',
  'What is the value of x in the equation?',
]) assert.ok(!M.isSubjectiveOnlyQuestion(t), `aam sawal MCQ ban sakta hai: ${t}`);

// Purana bank tarika-MCQ MCQ hisse me nahi jayega.
assert.strictEqual(M.questionOptionsOk({ type: 'mcq',
  textHi: 'HCF निकालिए। तरीका भी लिखिए।', options: ['6', '5', '7', '8'], answer: '6' }), false);
assert.strictEqual(M.questionOptionsOk({ type: 'mcq',
  textHi: 'HCF कितना होगा, बताइए?', options: ['6', '5', '7', '8'], answer: '6' }), true);

// AI tarika-MCQ subjective ban jaye, vikalp hat jayein.
const aiTarika = H.cleanDraft({ level: 'basic', type: 'mcq', angle: 'direct',
  textHi: 'संख्याओं 48 और 60 का HCF निकालिए। अपना तरीका भी लिखिए और कारण समझाइए।',
  textEn: '', options: ['12', '10', '14', '16'], answer: '(a)',
  solutionHi: '48 और 60 के उभयनिष्ठ गुणनखंडों में सबसे बड़ा 12 है, इसलिए HCF बराबर 12 होगा।' });
assert.ok(aiTarika, 'tarika sawal subjective bankar pass ho');
assert.strictEqual(aiTarika.type, 'solve');
assert.strictEqual(aiTarika.options, undefined);
assert.strictEqual(aiTarika.answer, '12');
console.log('AI tarika sawal:', aiTarika.type, '| jawab', aiTarika.answer, '| vikalp', aiTarika.options);

// Purana DPP paper: tarika sawal par vikalp na chhapein, key me jawab.
const tarikaPaperQ = { id: 'old2', type: 'mcq',
  textHi: 'HCF निकालिए। तरीका भी लिखिए।', textEn: '',
  options: ['6', '5', '7', '8'], answer: '6', marks: 1 };
assert.ok(!P.questionHtml(tarikaPaperQ, 0, false, {}).includes('(a)'),
  'tarika sawal ke vikalp paper par na chhapein');
assert.strictEqual(P.answerText(tarikaPaperQ), '6');

// --- 3. Ajeeb bade number rukein, sahi baat na ruke ---
for (const t of [
  'एक कक्षा में 1550 बच्चे हैं, हर बच्चे को 2 पेंसिल चाहिए। कुल कितनी पेंसिल लगेंगी?',
  '1550 बच्चों की कक्षा में लड़कियाँ कितनी हैं?',
  'There are 1550 students in a class. How many pencils are needed?',
  'पिता की उम्र 150 वर्ष है। पुत्र की उम्र कितनी होगी?',
  'त्रिज्या 671 सेमी वाले वृत्त का क्षेत्रफल निकालिए।',
  'विद्यार्थी को 100 में से 150 अंक मिले। प्रतिशत कितना हुआ?',
  'कक्षा में 150% लड़कियाँ हैं। लड़कियों की संख्या कितनी है?',
  'साइकिल की चाल 500 किमी/घंटा है। दूरी कितनी तय होगी?',
  'लड़के की ऊँचाई 5 मीटर है। उसकी ऊँचाई सेमी में कितनी होगी?',
]) assert.ok(Q.absurdNumberProblem(t), `ajeeb bada number ruke: ${t}`);
for (const t of [
  'एक विद्यालय में 1550 विद्यार्थी हैं। कुल विद्यार्थी कितने हैं?',
  'तीन कक्षाओं में कुल 1550 विद्यार्थी हैं। औसत कितना होगा?',
  'एक कक्षा में 45 बच्चे हैं, हर बच्चे को 2 पेंसिल चाहिए।',
  'पिता की उम्र पुत्र की उम्र से 30 वर्ष अधिक है।',
  'पहाड़ की ऊँचाई 1500 मीटर है। ऊँचाई किमी में कितनी होगी?',
  'वस्तु पर 150% लाभ हुआ। विक्रय मूल्य कितना होगा?',
  'त्रिज्या 7 सेमी वाले वृत्त का क्षेत्रफल निकालिए (π = 22/7)।',
]) assert.strictEqual(Q.absurdNumberProblem(t), null, `sahi baat na ruke: ${t}`);
console.log('ajeeb number: 1550 bachcho ki class ->',
  Q.absurdNumberProblem('एक कक्षा में 1550 बच्चे हैं, हर बच्चे को 2 पेंसिल चाहिए।'));

// AI draft ajeeb number wala bank me na jaye.
assert.strictEqual(H.cleanDraft({ level: 'basic', type: 'solve', angle: 'real-life',
  textHi: 'एक कक्षा में 1550 बच्चे हैं, हर बच्चे को 2 पेंसिल चाहिए। कुल कितनी पेंसिल लगेंगी, बताइए?',
  textEn: '', answer: '3100',
  solutionHi: 'कुल पेंसिल = 1550 × 2 = 3100 पेंसिल लगेंगी, क्योंकि हर बच्चे को दो पेंसिल चाहिए।' }), null);

// --- Generator integration: MCQ DPP me tarika sawal nahi,
// lambe dashamlav nahi, ajeeb number nahi (sab chapter sample) ---
const dist = { 1: 30, 2: 0, 3: 50, 4: 20, 5: 0 };
let totalQ = 0, totalMcq = 0;
for (const ch of S.CHAPTERS.slice(0, 8)) {
  const res = G.generateQuestions({ chapterIds: [ch.id],
    config: { count: 20, includeMcq: true, mcqCount: 20,
      layer: 'bihar_board', distribution: dist },
    bank: [], seed: 42, allowNonCommonCore: true });
  const approved = res.questions.filter((q) => q.status === 'approved');
  totalQ += approved.length;
  for (const q of approved) {
    assert.deepStrictEqual(longDecimals(
      `${q.textHi} ${q.textEn} ${q.answer} ${q.solutionHi} ${(q.options ?? []).join(' ')}`), [],
      `lambe dashamlav na aayein: ${q.textHi} | ${q.answer} | ${q.options}`);
    assert.strictEqual(Q.absurdNumberProblem(q.textHi), null,
      `ajeeb number na aaye: ${q.textHi}`);
    if (q.type === 'mcq') {
      totalMcq++;
      assert.ok(!M.isSubjectiveOnlyQuestion(q.textHi, q.textEn),
        `tarika sawal MCQ me na aaye: ${q.textHi}`);
      assert.strictEqual(M.mcqOptionsProblem(q.options, q.answer), null,
        `vikalp saaf hon: ${q.options} | jawab ${q.answer}`);
      assert.strictEqual(q.options.filter((o) => o === q.answer).length, 1);
    }
  }
}
assert.ok(totalQ > 0 && totalMcq > 0, `generator sawal banein: ${totalQ}, MCQ ${totalMcq}`);
console.log(`generator sample: ${totalQ} sawal, ${totalMcq} MCQ — lambe dashamlav 0, tarika-MCQ 0, ajeeb number 0`);

// --- 4. Adhoora sawal: kya nikaalna hai poochha hi nahi (sawal 28) ---
const adhoora = 'दो बराबर घनों, जिनमें प्रत्येक की कोर 5 सेमी है, को आमने-सामने सटाकर एक घनाभ बनाया जाता है।';
assert.ok(Q.questionQualityProblem({ textHi: adhoora, answer: '250 वर्ग सेमी',
  solutionHi: 'कुल पृष्ठ क्षेत्रफल निकालने पर 250 वर्ग सेमी आता है।' }),
  'adhoora sawal rukna chahiye');
assert.strictEqual(Q.questionQualityProblem({
  textHi: adhoora + ' बने घनाभ का कुल पृष्ठ क्षेत्रफल निकालिए।',
  answer: '250 वर्ग सेमी',
  solutionHi: 'कुल पृष्ठ क्षेत्रफल निकालने पर 250 वर्ग सेमी आता है।' }), null,
  'poora sawal pass hona chahiye');
assert.ok(Q.questionQualityProblem({
  textHi: 'दो बराबर घनों को सटाकर घनाभ बनाया जाता है, उसका क्षेत्रफल निकालिए।',
  textEn: 'Two equal cubes of edge 5 cm each are joined face to face to form a cuboid.',
  answer: '250', solutionHi: 'कुल पृष्ठ क्षेत्रफल 250 वर्ग सेमी है।' }),
  'English adhoora sawal bhi rukna chahiye');
console.log('adhoora sawal (sawal 28 jaisa) ruka, poora sawal pass');

console.log('PASS decimal-mcq-quality-test');
