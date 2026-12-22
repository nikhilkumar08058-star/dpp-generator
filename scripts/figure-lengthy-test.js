// Figure + lengthy mixing test (Manish 21 Dec 2026):
// DPP me kuch figure based (asli figure paper par), kuch lengthy
// (example/case type), baaki normal — copy-paste/faltu 0.
// Run: NODE_PATH=$PWD/node_modules node scripts/figure-lengthy-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const G = require(path.join(__dirname, '..', 'lib', 'generator.ts'));
const F = require(path.join(__dirname, '..', 'lib', 'figure.ts'));
const P = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));
const H = require(path.join(__dirname, '..', 'lib', 'hybrid.ts'));
const D = require(path.join(__dirname, '..', 'lib', 'duplicates.ts'));

// Figure SVG har kind ka bane, label dikhe, ink kam (bhara rang nahi)
for (const kind of F.FIGURE_KINDS) {
  const svg = F.figureSvg({ kind, labels: ['O', '7 सेमी'], values: [1, 2, 3, 4] });
  assert(svg.startsWith('<svg') && svg.includes('</svg>'), `${kind} SVG bane`);
  assert(!/fill="#[0-9a-f]{6}"/i.test(svg.replace(/fill="#111"/g, '')),
    `${kind} me bhara rang nahi (ink kam)`);
}
assert(F.figureSvg({ kind: 'circle', labels: ['O', '7 सेमी'] }).includes('7 सेमी'),
  'circle par trijya label dikhe');
// Galat figure spec reject, saaf spec pass
assert.strictEqual(F.sanitizeFigure({ kind: 'photo' }), undefined);
assert.strictEqual(F.sanitizeFigure(null), undefined);
assert.deepStrictEqual(F.sanitizeFigure({ kind: 'circle', labels: ['O', '7 सेमी'] }),
  { kind: 'circle', labels: ['O', '7 सेमी'] });

// AI draft: figure + lengthy sawal bank me figure ke saath jude
const draft = H.cleanDraft({ level: 'moderate', type: 'solve', angle: 'direct',
  textHi: 'आकृति में केंद्र O वाले वृत्त की त्रिज्या 7 सेमी दिखाई गई है। वृत्त का व्यास और परिधि दोनों निकालिए (π = 22/7)। व्यास त्रिज्या का दोगुना क्यों होता है, आकृति देखकर समझाइए और बताइए कि त्रिज्या दोगुनी करने पर परिधि पर क्या असर पड़ेगा।',
  textEn: '', answer: '14 सेमी, 44 सेमी',
  solutionHi: 'व्यास = 2 × 7 = 14 सेमी। परिधि = 2 × (22/7) × 7 = 44 सेमी। त्रिज्या दोगुनी होने पर परिधि भी दोगुनी होगी।',
  figure: { kind: 'circle', labels: ['O', '7 सेमी'] } });
assert(draft && draft.figure && draft.figure.kind === 'circle', 'AI figure draft pass');
const meta = { classNo: 9, chapterId: 'x', topicId: 'y', chapterName: 'Circle',
  subTopicName: '', layer: 'bihar_board' };
const qFig = H.draftToQuestion(draft, meta, 0);
assert(qFig.figure && qFig.figure.kind === 'circle', 'bank sawal me figure bacha');
// Paper HTML me figure chhape — PDF me image ke roop me, kyunki
// html2canvas inline SVG khaali chhod deta tha (Manish 21 Dec
// photo: preview me figure, PDF me khaali jagah).
const html = P.questionHtml(qFig, 0, false, {});
assert(html.includes('<img src="data:image/svg+xml'), 'paper par figure image chhape');
assert(!html.includes('<svg'), 'paper par inline SVG nahi (PDF me gayab hota tha)');
const figSrc = /src="data:image\/svg\+xml;charset=utf-8,([^"]+)"/.exec(html);
assert(figSrc && decodeURIComponent(figSrc[1]).includes('<svg'),
  'figure image ke andar wahi SVG aakriti hai');
assert(html.includes('width:220px;height:150px'), 'figure naap pakka, page unchai sahi naape');

// DPP generation: geometry chapter me figure + lengthy pakke aayein
const cfg = (count, mcq) => ({ count, mcqCount: mcq, includeMcq: mcq > 0,
  language: 'hi', paperType: 'dpp', layer: 'bihar_board',
  distribution: { 1: 25, 2: 25, 3: 25, 4: 15, 5: 10 } });
function checkDpp(chapterIds, count, mcq, label, seed) {
  const res = G.generateQuestions({ chapterIds, config: cfg(count, mcq),
    bank: [], seed, allowNonCommonCore: true });
  const qs = res.questions.filter((q) => q.status === 'approved');
  const figs = qs.filter((q) => q.figure).length;
  const lens = qs.filter((q) => F.isLengthyText(q.textHi)).length;
  const pats = new Set(qs.map((q) => D.patternKey(q.textHi)));
  console.log(`${label}: ${qs.length}/${count} sawal, figure ${figs}, lengthy ${lens}, MCQ ${qs.filter((q) => q.type === 'mcq').length}`);
  assert.strictEqual(qs.length, count, `${label} poore sawal banein`);
  assert.strictEqual(pats.size, qs.length, `${label} copy-paste joda 0`);
  assert(!qs.some((q) => /मंदिर के पास|उल्टा सवाल:|सोचकर हल कीजिए|तरीका भी लिखिए/.test(q.textHi)),
    `${label} faltu baat 0`);
  return { qs, figs, lens };
}
// Class 10 geometry chapters
for (const [ch, label] of [['rd10-08', 'Class10 Circles'], ['rd10-07', 'Class10 Triangles'],
    ['rd10-13', 'Class10 Surface/Volume'], ['rd10-12', 'Class10 Areas Circles']]) {
  const { qs, figs, lens } = checkDpp([ch], 40, 20, label, 42);
  assert(qs.every((q) => !q.figure || F.figureNeeded(q)), `${label} bina-zaroorat figure 0 (${figs})`);
  assert(lens >= 4, `${label} lengthy sawal aayein (${lens})`);
}
// Class 10 non-geometry: lengthy aaye
{
  const { lens } = checkDpp(['rd10-01'], 40, 20, 'Class10 Real Numbers', 7);
  assert(lens >= 4, `Real Numbers lengthy aayein (${lens})`);
}
// Class 9 solid (Manish ka asal chapter) + Class 9 circle type chapter dhundho
const S = require(path.join(__dirname, '..', 'lib', 'syllabus.ts'));
const c9 = S.ALL_CHAPTERS.filter((c) => c.classNo === 9);
console.log('Class9 chapters:', c9.map((c) => `${c.id}:${c.nameEn}`).join(' | '));
for (const c of c9.filter((c) => /surface|volume/i.test(c.nameEn)).slice(0, 4)) {
  const { qs, figs, lens } = checkDpp([c.id], 40, 20, `Class9 ${c.nameEn}`, 99);
  assert(qs.every((q) => !q.figure || F.figureNeeded(q)), `Class9 ${c.nameEn} bina-zaroorat figure 0 (${figs})`);
  assert(lens >= 3, `Class9 ${c.nameEn} lengthy aayein (${lens})`);
}
console.log('figure-lengthy-test PASS');
