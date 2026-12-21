// Paper clean test (Manish 20 Dec 2026 raat, phone photo):
// 1) MCQ options saaf (a) (b) (c) (d) — pehle option par akela "("
//    aur letter gayab wala bigda roop kabhi nahi; AI/PDF bank option
//    me chipka "(a)"/"a)"/"(" bhi display par sudhre.
// 2) Sawal ke aage level tag ("[उन्नत/Enrichment]", "(उन्नत)",
//    "[Advance]"...) paper/preview/PDF me kabhi na dikhe — level
//    andar ki baat hai, bachcha darega.
// Run: NODE_PATH=$PWD/node_modules node scripts/paper-clean-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const P = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));

// Manish ke photo wala asal sawal jaisa.
const q = {
  id: 't1', type: 'mcq',
  textHi: '56 और 59 का अभाज्य गुणनखंड करके HCF और LCM दोनों निकालिए।',
  options: ['HCF 2, LCM 3304', 'HCF 3, LCM 3304', 'HCF 0, LCM 3304', 'HCF 1, LCM 3304'],
  answer: 'HCF 1, LCM 3304',
};
const html = P.questionHtml(q, 0, false, {});
for (const s of ['(a) HCF 2, LCM 3304', '(b) HCF 3, LCM 3304',
  '(c) HCF 0, LCM 3304', '(d) HCF 1, LCM 3304'])
  assert.ok(html.includes(s), `option sahi roop me nahi: ${s}\n${html}`);
assert.ok(!html.includes('( HCF'), 'akela khula bracket reh gaya');

// AI/PDF bank option me letter pehle se chipka ho to dohra na lage.
const q2 = { ...q, options: ['(a) HCF 2', 'b) HCF 3', '( HCF 0', 'd. HCF 1'] };
const html2 = P.questionHtml(q2, 0, false, {});
for (const s of ['(a) HCF 2', '(b) HCF 3', '(c) HCF 0', '(d) HCF 1'])
  assert.ok(html2.includes(s), `chipka letter sudhra nahi: ${s}\n${html2}`);
assert.ok(!html2.includes('(a) (a)') && !html2.includes('( ('),
  'dohra bracket/letter reh gaya');

// Level tag har roop me hate, sawal ka asal hissa bache.
const tagged = [
  '[उन्नत/Enrichment] संख्या 218 को 9 से भाग देने पर शेषफल निकालिए।',
  '(उन्नत) दो पासे एक साथ फेंके गए।',
  '[Enrichment] Remainder of 218 upon division by 9.',
  '[Advance] HCF निकालिए।',
  '[Olympiad] पैटर्न सोचिए।',
  '(Basic) 2 + 3 = ?',
];
for (const t of tagged) {
  const clean = P.cleanQuestionText(t);
  assert.ok(!/उन्नत|enrichment|advance|olympiad|basic/i.test(clean),
    `level tag reh gaya: ${clean}`);
  assert.ok(clean.length > 3, `sawal khaali ho gaya: ${t}`);
}
const q3 = { ...q, type: 'subjective', options: undefined,
  textHi: '[उन्नत/Enrichment] संख्या 218 को 9 से भाग देने पर शेषफल निकालिए।' };
const html3 = P.questionHtml(q3, 1, false, {});
assert.ok(!html3.includes('उन्नत') && !html3.includes('Enrichment'),
  'PDF sawal me level tag chhapa');
assert.ok(html3.includes('संख्या 218'), 'sawal ka asal hissa gayab');

// Bina tag wala sawal aur ganit wala bracket jaisa ka taisa rahe.
assert.strictEqual(P.cleanQuestionText('(x + 1)² का प्रसार कीजिए।'),
  '(x + 1)² का प्रसार कीजिए।');
assert.strictEqual(P.cleanOptionText('(x + 1)'), '(x + 1)');
assert.strictEqual(P.cleanOptionText('a² + b²'), 'a² + b²');

// Sawal 20 (Manish 21 Dec): jagah + label + faltu hidayat hate,
// asli sawal saaf book jaisa bache.
assert.strictEqual(
  P.cleanQuestionText('मंदिर के पास — उल्टा सवाल: एक घन का कुल पृष्ठ क्षेत्रफल 150 वर्ग सेमी है। घन की भुजा कितनी लंबी है? सोचकर हल कीजिए। सोचकर उत्तर दीजिए, तरीका भी लिखिए।'),
  'एक घन का कुल पृष्ठ क्षेत्रफल 150 वर्ग सेमी है। घन की भुजा कितनी लंबी है?');
assert.strictEqual(
  P.cleanQuestionText('दुकान पर — 3 सेमी भुजा वाले घन का कुल पृष्ठ क्षेत्रफल निकालिए। पूरा हल लिखिए।'),
  '3 सेमी भुजा वाले घन का कुल पृष्ठ क्षेत्रफल निकालिए।');

console.log('paper-clean-test: sab pass');
