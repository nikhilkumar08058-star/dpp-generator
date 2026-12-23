// CL03 asal case test (Manish 22 Dec 2026 raat): teen page diye
// (Point/Line/Line Segment/Ray, Measuring Line Segments, Name
// line segments in figures), DPP me figure 0 aaya aur sawal 2
// (square area), 3 (circle radius), 10 (5 sides closed figure)
// dayre se bahar ghus gaye. 6 kaam ka saboot yahi test hai:
// bandish naam-antar par na toote, checker/refill ko dayra mile,
// figure hisaab code me, Class 3 figure type taiyaar, purana
// bank safai, asal teen-page pariksha.
// Run: NODE_PATH=$PWD/node_modules node scripts/cl03-dayra-figure-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
const S = require(path.join(ROOT, 'lib/sourceScope.ts'));
const B = require(path.join(ROOT, 'lib/bankMatch.ts'));
const F = require(path.join(ROOT, 'lib/figure.ts'));
const G = require(path.join(ROOT, 'lib/basicGeometryFigure.ts'));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// 1. Naam pehchan chhote antar par na toote.
assert.strictEqual(S.namesMatch('Line segment', 'Line segments'), true);
assert.strictEqual(S.namesMatch('Line segment', 'Measuring Line Segments'), true);
assert.strictEqual(S.namesMatch('Geometry', 'Basic Geometry'), true);
assert.strictEqual(S.namesMatch('Patterns', 'Symmetry'), false);
assert.strictEqual(S.subNamesMatch('Line segment', 'Line segments'), true);
assert.strictEqual(S.subNamesMatch('Patterns', 'Symmetry and Patterns'), false);
assert.strictEqual(B.bankQuestionFitsSlice(
  { chapterId: 'x', topicId: 'y', hybridChapterName: 'Geometry',
    hybridSubTopicName: 'Line segment' },
  { chapterId: 'photo-chapter:geometry', chapterName: 'Geometry',
    subTopicId: 'photo-sub:line-segments', subName: 'Line segments' }),
  true, 'ekvachan-bahuvachan par bank bandish tooti');

// 2. Teen page ka dayra: bahar ke teen sawal rukein, andar ke chalein.
const dayra = S.sourceScopeOf([
  'Geometry', 'Point, Line, Line Segment and Ray',
  'Measuring Line Segments', 'Name the different line segments in each of the following figures',
]);
assert.ok(dayra.includes('line-segment') && dayra.includes('scale-measure'),
  'dayra me segment/scale nahi: ' + dayra.join(','));
const bahar = [
  { textHi: 'एक वर्ग की भुजा 2 गुनी कर दी जाए तो क्षेत्रफल कितने गुना होगा?',
    textEn: 'Square side made 2 times. Area multiplier?' },
  { textHi: 'एक वृत्त का व्यास 30 सेमी है। त्रिज्या कितनी है?',
    textEn: 'Circle diameter 30 cm. Radius?' },
  { textHi: '5 भुजाओं वाली बंद आकृति का नाम क्या है?',
    textEn: 'Name of a closed figure with 5 sides?' },
];
for (const q of bahar)
  assert.strictEqual(S.questionOutOfScope(q, dayra), true,
    'dayre bahar sawal nahi ruka: ' + q.textEn);
const andar = [
  { textHi: 'आकृति में स्केल पर रेखाखंड AB रखा है। उसकी लंबाई कितनी है?',
    textEn: 'Segment AB is on a scale. Find its length.' },
  { textHi: 'आकृति में बने त्रिभुज के सभी रेखाखंडों के नाम लिखिए।',
    textEn: 'Name all the line segments in the triangle in the figure.' },
  { textHi: 'किरण और रेखाखंड में क्या अंतर है?',
    textEn: 'What is the difference between a ray and a line segment?' },
];
for (const q of andar)
  assert.strictEqual(S.questionOutOfScope(q, dayra), false,
    'dayre andar sawal galti se ruka: ' + q.textEn);

// 3. Figure hisaab code me: 10 sawal -> kam se kam 3 figure.
assert.strictEqual(S.figureQuotaOf(10), 3);
assert.strictEqual(S.figureQuotaOf(20), 5);
assert.strictEqual(S.figureQuotaOf(24), 6);

// 4. Class 3 Geometry figure type taiyaar, English roop ke saath.
const drafts = G.basicGeometryFigureDrafts();
assert.ok(drafts.length >= 18, 'figure draft kam: ' + drafts.length);
for (const d of drafts) {
  // Antar/khaali-jagah type bina figure ke hain (23 Dec) —
  // sajawat figure nahi lagegi. Baaki figure zaroorat wali ho.
  if (d.figure)
    assert.ok(F.figureNeeded(d), 'figure zaroorat wala nahi: ' + d.textEn);
  assert.ok(d.textEn && !/[\u0900-\u097f]/.test(d.textEn), 'English roop nahi');
  assert.ok(d.options.length === 4 && d.options.includes(d.answer),
    'vikalp/jawab mel nahi: ' + d.textEn);
  assert.ok(d.optionsEn.length === 4
    && d.optionsEn.every((o) => !/[\u0900-\u097f]/.test(o)),
    'English vikalp nahi: ' + d.textEn);
  assert.strictEqual(S.questionOutOfScope(d, dayra), false,
    'taiyaar figure sawal dayre bahar: ' + d.textEn);
  if (d.figure) {
    const svg = F.figureSvg(d.figure, 'en');
    assert.ok(svg && svg.includes('<svg'), 'figure bana nahi: ' + d.textEn);
  }
}
// Scale figure me segment sahi nishano par (2 se 9 = 7 cm).
const scale = drafts.find((d) => d.figure && d.figure.kind === 'ruler'
  && d.figure.values[1] === 2 && d.figure.values[2] === 9);
assert.ok(scale && scale.answerEn === '7 cm', 'scale naap jawab galat');

// 5. Generator: Class 3 Basic Geometry DPP me figure aaye,
// dayre bahar template sawal (area/radius/polygon) na aaye jab
// sawal figure type ke hon — kam se kam chauthai figure.
const { generateQuestions: generateDpp } = require(path.join(ROOT, 'lib/generator.ts'));
const { chaptersForClass } = require(path.join(ROOT, 'lib/classes.ts'));
const geoChapter = chaptersForClass(3)
  .find((c) => /basic geometry/i.test(c.nameEn));
assert.ok(geoChapter, 'Class 3 Basic Geometry chapter nahi mila');
let figureSeen = 0, totalSeen = 0;
for (let run = 0; run < 6; run++) {
  const out = generateDpp({
    chapterIds: [geoChapter.id],
    config: { count: 10, includeMcq: true, mcqCount: 5,
      language: run % 2 ? 'en' : 'hi', paperType: 'dpp',
      classNo: 3, layer: 'bihar_board',
      distribution: { 1: 50, 2: 50, 3: 0, 4: 0, 5: 0 } },
    bank: [],
  });
  const qs = (out.questions ?? []).filter((q) => q.status === 'approved');
  totalSeen += qs.length;
  figureSeen += qs.filter((q) => q.figure && F.figureNeeded(q)).length;
}
assert.ok(totalSeen >= 50, 'generator sawal kam: ' + totalSeen);
assert.ok(figureSeen >= 6, 'generator figure kam: ' + figureSeen + '/' + totalSeen);

// 6. Code bandish sab raste me lagi hai (string saboot).
const page = read('app/page.tsx');
for (const needle of [
  'recordMatchesChapter(r, builderClass',
  'questionOutOfScope(q, dayra)',
  'status: "quarantined" as QuestionStatus',
  'figureQuotaSlice',
  'basicGeometryFigureDrafts()',
  'scopeConcepts: dayra',
  'saveScopeFromResult(rec.id, result)',
]) assert.ok(page.includes(needle), 'page me nahi: ' + needle);
const route = read('app/api/hybrid/route.ts');
for (const needle of [
  'questionOutOfScope(d, scopeConcepts)',
  'figureOnlyTopUp',
  'scopeConcepts,',
  'figureQuota,',
  'checkCtx.scopeConcepts = scopeConcepts',
]) assert.ok(route.includes(needle), 'route me nahi: ' + needle);
const hybrid = read('lib/hybrid.ts');
assert.ok(hybrid.includes('scopeConcepts?: string[]'),
  'record me dayra save nahi');
assert.ok(hybrid.includes('saveRecordScope'), 'dayra save helper nahi');

console.log('CL03 dayra-figure test PASS — figure generator me',
  figureSeen + '/' + totalSeen);

// 7. MJ 05 Symmetry asal case: percentage diya, figure nahi aaya.
// Dayra symmetry ho to figure hisaab apne-aap, taiyaar figure
// sawal saaf type ke, ajeeb aakriti nahi.
const SY = require(path.join(ROOT, 'lib/symmetryFigure.ts'));
assert.strictEqual(S.scopeHasFigureConcept(['symmetry']), true);
const symDayra = S.sourceScopeOf(['Symmetry']);
const symDrafts = SY.symmetryFigureDrafts();
assert.ok(symDrafts.length >= 12, 'symmetry figure draft kam');
for (const d of symDrafts) {
  assert.ok(d.figure && F.figureNeeded(d), 'symmetry figure nahi: ' + d.textEn);
  assert.ok(d.options.includes(d.answer), 'symmetry jawab vikalp me nahi');
  assert.ok(d.optionsEn.every((o) => !/[\u0900-\u097f]/.test(o)),
    'symmetry English vikalp nahi');
  assert.strictEqual(S.questionOutOfScope(d, symDayra), false,
    'symmetry sawal dayre bahar: ' + d.textEn);
  assert.ok(F.figureSvg(d.figure, 'en').includes('<svg'),
    'symmetry figure bana nahi');
}
const page2 = read('app/page.tsx');
assert.ok(page2.includes('symmetryFigureDrafts()'), 'page me symmetry taiyaar nahi');
assert.ok(page2.includes('scopeHasFigureConcept(dayra)'),
  'figure hisaab concept se nahi lagta');
console.log('MJ05 Symmetry figure test PASS —', symDrafts.length, 'taiyaar figure sawal');
