// Figure source type + sawal 18 (Manish 22 Dec 2026 raat):
// 1) "आकृति में दर्शाए गए घनाभ... विमाएँ 12, 10, 5" — saara data
//    text me hai, figure sajawat hai. PDF mode/bank/History/PDF
//    har raste se figure hate, "आकृति में" bhi saaf ho.
// 2) PDF ke figure type (net/hemisphere/frustum/combined-solid
//    jaise mensuration type) pehchane jayein, SVG bane, aur bank
//    chayan me zaroorat-wale figure sawal ko jagah mile.
// Run: NODE_PATH=$PWD/node_modules node scripts/figure-source-type-test.js
require('sucrase/dist/register').registerTS();
const path = require('path'); const assert = require('assert');
const ROOT = process.cwd();
const F = require(path.join(ROOT, 'lib/figure.ts'));
const { gateMj05Figures } = require(path.join(ROOT, 'lib/hybrid.ts'));
const { questionHtml } = require(path.join(ROOT, 'lib/pdf.ts'));

const q18 = {
  id: 'q18', type: 'solve',
  textHi: 'आकृति में दर्शाए गए घनाभ का कुल पृष्ठीय क्षेत्रफल ज्ञात कीजिए जिसकी विमाएँ 12 सेमी, 10 सेमी और 5 सेमी है।',
  textEn: 'Find the total surface area of the cuboid shown in the figure whose dimensions are 12 cm, 10 cm and 5 cm.',
  answer: '340 वर्ग सेमी', solutionHi: '2(12×10+10×5+5×12)=340',
  figure: { kind: 'cuboid', labels: ['12 सेमी', '10 सेमी', '5 सेमी'] },
};
assert.strictEqual(F.figureNeeded(q18), false, 'sawal 18 figure nahi');
assert.strictEqual(F.figureNeeded(q18, true), false, 'PDF mode me bhi nahi');
const cleaned = F.applyFigureRule(q18, true);
assert.strictEqual(cleaned.figure, undefined);
assert.ok(!/आकृति/.test(cleaned.textHi), 'text saaf: ' + cleaned.textHi);
assert.ok(cleaned.textHi.startsWith('घनाभ का कुल'), cleaned.textHi);
assert.ok(!/figure/i.test(cleaned.textEn), cleaned.textEn);
assert.strictEqual(gateMj05Figures([q18], undefined, true)[0].figure, undefined,
  'PDF batch gate sajawat hataye');
// PDF aakhiri darwaza: purana bank/History sawal bhi saaf chhape.
const html = questionHtml(q18, 17, false, { language: 'hi' });
assert.ok(!html.includes('<img'), 'PDF me figure nahi');
assert.ok(!html.includes('आकृति'), 'PDF text saaf');

// Zaroorat wali source figure bache: naap sirf figure par.
const hidden = { textHi: 'आकृति में दर्शाए गए घनाभ का कुल पृष्ठीय क्षेत्रफल ज्ञात कीजिए।',
  textEn: 'Find the total surface area of the cuboid in the figure.',
  figure: { kind: 'cuboid', labels: ['12 सेमी', '10 सेमी', '5 सेमी'] } };
assert.ok(F.figureNeeded(hidden, true), 'chhupa naap = figure zaroorat');
assert.ok(questionHtml({ ...q18, ...hidden }, 0, false, { language: 'hi' }).includes('<img'));

// Naye mensuration type pehchan + SVG.
for (const [raw, kind] of [['net', 'net'], ['cuboid-net', 'net'], ['जाल', 'net'],
  ['hemisphere', 'hemisphere'], ['अर्धगोला', 'hemisphere'],
  ['frustum', 'frustum'], ['cone frustum', 'frustum'], ['छिन्नक', 'frustum'],
  ['combined solid', 'combined-solid'], ['joined-solids', 'combined-solid'],
  ['hollow cylinder', 'hollow-cylinder'], ['pyramid', 'pyramid'],
  ['prism', 'prism'], ['Cuboid Figure', 'cuboid']]) {
  const fig = F.sanitizeFigure({ kind: raw, labels: ['7 सेमी'] });
  assert.ok(fig && fig.kind === kind, raw + ' -> ' + (fig && fig.kind));
  assert.ok(F.figureSvg(fig).includes('<svg'), kind + ' svg');
}
// Net/combined-solid visual type: figure hamesha zaroorat wali.
assert.ok(F.figureNeeded({ textHi: 'जाल से घनाभ का पृष्ठीय क्षेत्रफल निकालिए।',
  figure: { kind: 'net', labels: ['12 सेमी'] } }));

// Bank chayan: figure sawal peeche na rahe, zyada se zyada 3 aage.
const pool = Array.from({ length: 20 }, (_, i) => ({
  textHi: 'साधारण सवाल ' + i + ' का मान ज्ञात कीजिए।' }));
pool.push({ textHi: hidden.textHi, figure: hidden.figure });
pool.push({ textHi: 'जाल देखकर क्षेत्रफल निकालिए।', figure: { kind: 'net', labels: ['9 सेमी'] } });
const ordered = F.prioritizeFigureQuestions(pool, 3);
assert.strictEqual(ordered.length, pool.length);
const figIdx = ordered.map((q, i) => q.figure ? i : -1).filter((i) => i >= 0);
assert.strictEqual(figIdx.length, 2);
assert.ok(Math.max(...figIdx) < 14, 'figure sawal aage bikhre: ' + figIdx);
console.log('figure-source-type-test PASS');
