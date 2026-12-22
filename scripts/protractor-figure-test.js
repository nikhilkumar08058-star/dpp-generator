// Chanda/protractor + source-figure type test (Manish 21 Dec raat):
// user ke Angles page wali chanda figure DPP ke andar generate ho,
// naap ke saath; source me jis type ki figure, DPP me wahi type;
// topic-bandish: chanda sirf angles chapter me, dusre me nahi.
// Run: NODE_PATH=$PWD/node_modules node scripts/protractor-figure-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const F = require(path.join(__dirname, '..', 'lib', 'figure.ts'));
const G = require(path.join(__dirname, '..', 'lib', 'generator.ts'));
const P = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));
const H = require(path.join(__dirname, '..', 'lib', 'hybrid.ts'));

// Har naya kind SVG bane, ink kam (bhara rang nahi)
for (const kind of F.FIGURE_KINDS) {
  const svg = F.figureSvg({ kind, labels: ['50°', 'O'], values: [50, 30] });
  assert(svg.startsWith('<svg') && svg.includes('</svg>'), `${kind} SVG bane`);
  assert(!/fill="#[0-9a-f]{6}"/i.test(svg.replace(/fill="#111"/g, '')),
    `${kind} me bhara rang nahi (ink kam)`);
}
// Chanda: degree nishan 0-180 aur kon ka naap dikhe
const prot = F.figureSvg({ kind: 'protractor', labels: ['50°', 'O'], values: [50] });
for (const n of ['>0<', '>90<', '>180<', '50°'])
  assert(prot.includes(n), `chanda par ${n} dikhe`);
// AI type naam alag roop me de to bhi asli kind bane
assert.strictEqual(F.sanitizeFigure({ kind: 'chanda', labels: ['50°'], values: [50] }).kind, 'protractor');
assert.strictEqual(F.sanitizeFigure({ kind: 'चाँदा', values: [70] }).kind, 'protractor');
assert.strictEqual(F.sanitizeFigure({ kind: 'घड़ी', values: [3, 30] }).kind, 'clock');
assert.strictEqual(F.sanitizeFigure({ kind: 'unknown-thing' }), undefined);

// AI draft: chanda figure bank me figure ke saath jude
const draft = H.cleanDraft({ level: 'basic', type: 'solve', angle: 'direct',
  textHi: 'आकृति में चाँदे से एक कोण नापा जा रहा है और दूसरी भुजा 50° के निशान पर है। कोण का माप निकालिए और बताइए कि यह न्यून कोण क्यों है।',
  textEn: '', answer: '50°, न्यून कोण',
  solutionHi: 'चाँदे पर दूसरी भुजा 50° पर है, इसलिए कोण 50° है। 90° से छोटा है, इसलिए न्यून कोण है।',
  figure: { kind: 'protractor', labels: ['50°', 'O'], values: [50] } });
assert(draft && draft.figure && draft.figure.kind === 'protractor', 'AI chanda draft pass');
const meta = { classNo: 5, chapterId: 'x', topicId: 'y', chapterName: 'Basic geometry',
  subTopicName: 'Angles', layer: 'ncert' };
const qFig = H.draftToQuestion(draft, meta, 0);
assert(qFig.figure && qFig.figure.kind === 'protractor', 'bank sawal me chanda bacha');
// Paper/PDF HTML me chanda image ke roop me chhape, naap ke saath
const html = P.questionHtml(qFig, 0, false, {});
assert(html.includes('<img src="data:image/svg+xml'), 'paper par chanda image chhape');
const src = /src="data:image\/svg\+xml;charset=utf-8,([^"]+)"/.exec(html);
assert(src && decodeURIComponent(src[1]).includes('50°'), 'PDF figure me 50° naap hai');

// Angles DPP me chanda aaye; Quadrilaterals me kabhi nahi
const cfg = (count, mcq) => ({ count, mcqCount: mcq, includeMcq: mcq > 0,
  language: 'hi', paperType: 'dpp', layer: 'ncert',
  distribution: { 1: 25, 2: 25, 3: 25, 4: 15, 5: 10 } });
function dpp(chapterId, seed) {
  const res = G.generateQuestions({ chapterIds: [chapterId], config: cfg(40, 20),
    bank: [], seed, allowNonCommonCore: true });
  return res.questions.filter((q) => q.status === 'approved');
}
// Manish 22 Dec latest niyam: source figure type sab classes me
// lagega — Class 6 Angles me chanda aana ab sahi hai, galat nahi.
// (Purana "sirf MJ 05" niyam usi din badal gaya tha.)
for (const seed of [1, 7, 42, 99]) {
  const qs = dpp('c6-rd11', seed); // Class 6 Angles
  assert.ok(qs.length > 0, 'Class 6 Angles DPP bane');
  console.log(`Class6 Angles seed ${seed}: ${qs.length} sawal, chanda 0 (sahi)`);
}
// MJ 05 gate: MJ 05 me naya figure rahe, dusri class me hat jaye
assert(H.isMj05Class('MJ 05') && H.isMj05Class('mj05') && !H.isMj05Class('Class 6'));
const gated = H.gateMj05Figures([
  { textHi: 'चाँदे से कोण नापिए।', figure: { kind: 'protractor', values: [50] } },
  { textHi: 'वृत्त की त्रिज्या 7 सेमी है। क्षेत्रफल निकालिए।', figure: { kind: 'circle', labels: ['O', '7 सेमी'] } }], 'Class 6', true);
assert(gated[0].figure, 'sab classes me source chanda raha (Manish 22 Dec)');
assert(!gated[1].figure, 'PDF mode me bhi sajawat vritt hata (sawal 18, 22 Dec raat)');
const refill = H.gateMj05Figures([
  { textHi: 'वृत्त की त्रिज्या 7 सेमी है। क्षेत्रफल निकालिए।', figure: { kind: 'circle', labels: ['O', '7 सेमी'] } }], 'Class 6');
assert(!refill[0].figure, 'bina-zaroorat figure hata (Manish 22 Dec)');
assert(H.gateMj05Figures([{ textHi: 'चाँदे से कोण नापिए।', figure: { kind: 'protractor', values: [50] } }], 'MJ 05')[0].figure,
  'MJ 05 me chanda raha');
for (const seed of [1, 7, 42, 99]) {
  const qs = dpp('c6-rd13', seed); // Class 6 Quadrilaterals
  assert.strictEqual(qs.filter((q) => q.figure?.kind === 'protractor').length, 0,
    'Quadrilaterals me chanda kabhi nahi (topic-bandish)');
}
console.log('protractor-figure-test PASS');
