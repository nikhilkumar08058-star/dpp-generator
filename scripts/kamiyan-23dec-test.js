// 13 kamiyan fix test (Manish 23 Dec 2026, CL03 DPP 3 asal case):
// kitab ke type gayab, galat English, scale point/ank, ek type
// dohraav, varg-aayat dayre bahar, page aadha khaali, sajawat
// figure, Talk Me/button, adhoore sawal, photo/PDF dikkat,
// level label, lambi English hidayat.
// Run: NODE_PATH=$PWD/node_modules node scripts/kamiyan-23dec-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
const G = require(path.join(ROOT, 'lib/basicGeometryFigure.ts'));
const D = require(path.join(ROOT, 'lib/duplicates.ts'));
const S = require(path.join(ROOT, 'lib/sourceScope.ts'));
const Q = require(path.join(ROOT, 'lib/questionQuality.ts'));
const F = require(path.join(ROOT, 'lib/figure.ts'));
const P = require(path.join(ROOT, 'lib/pdf.ts'));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// 1. Kitab ke saare type taiyaar: pehchan, naam, antar, khaali
//    jagah, scale naap.
const drafts = G.basicGeometryFigureDrafts();
const types = new Set(drafts.map((d) => d.typeKind));
for (const t of ['identify', 'name-segments', 'difference', 'fill-blank', 'scale-measure'])
  assert.ok(types.has(t), 'type gayab: ' + t);
for (const d of drafts) {
  assert.ok(!d.options.some((o) => /\bAA\b/.test(o)), 'AA vikalp: ' + d.textEn);
  assert.strictEqual(new Set(d.options).size, d.options.length, 'dohra vikalp: ' + d.textEn);
  assert.ok(d.options.includes(d.answer), 'jawab vikalp me nahi: ' + d.textEn);
  assert.strictEqual(Q.questionQualityOk({ ...d, classNo: 3 }), true,
    'taiyaar sawal quality fail: ' + d.textEn + ' / ' +
    Q.questionQualityProblem({ ...d, classNo: 3 }));
  // Antar/khaali-jagah me sajawat figure nahi.
  if (d.typeKind === 'difference' || d.typeKind === 'fill-blank')
    assert.ok(!d.figure, 'sajawat figure: ' + d.textEn);
}

// 2. Galat English saaf ho, na sudhre to ruke.
const bad = 'Find the look at the ruler in the figure. Find the a line segment starts at 1 cm and ends at 9 cm. What is its length?';
const cleaned = Q.completeEnglishQuestion(bad);
assert.ok(!/Find the look/i.test(cleaned), 'Find the look bacha: ' + cleaned);
assert.ok(!/the a line/i.test(cleaned), 'the a bacha: ' + cleaned);
assert.ok(/that starts at 1 cm/.test(cleaned), 'that starts nahi: ' + cleaned);
assert.strictEqual(Q.grammarProblem({ textHi: 'रेखाखंड का लंबाई कितनी है?' }) !== null, true,
  'Hindi ling galti nahi ruki');

// 3+4. Scale point nishan par, 0/10 ank saaf.
const spec = F.sanitizeFigure({ kind: 'ruler', labels: ['P(2cm)', 'Q(6cm)'] });
assert.deepStrictEqual(spec.labels.slice(0, 2), ['P', 'Q']);
assert.deepStrictEqual(spec.values, [10, 2, 6]);
const svg = F.figureSvg(spec, 'en');
assert.ok(!svg.includes('P(2cm)') && !svg.includes('Q(6cm)'), 'purana label chhapa');
assert.ok((svg.match(/<circle/g) || []).length >= 4, 'nishan par dot nahi');
assert.ok(svg.includes('>0</text>') && svg.includes('>10</text>'), '0/10 ank gayab');
assert.ok(svg.includes('x="30"'), 'scale kinare se chipka hai');

// 5. Type pehchan + seema.
assert.strictEqual(D.questionTypeOf({ textEn: 'Segment AB is on a scale. Find its length.', figure: { kind: 'ruler' } }), 'scale-measure');
assert.strictEqual(D.questionTypeOf({ textEn: 'What is the difference between a line and a ray?' }), 'difference');
assert.strictEqual(D.questionTypeOf({ textEn: 'Fill in the blank: A ray has ______ fixed end.' }), 'fill-blank');
assert.strictEqual(D.typeCapOf(10), 2);
assert.strictEqual(D.typeCapOf(30), 3);

// 6. Varg-aayat segment dayre se bahar; naam wala andar.
const dayra = S.sourceScopeOf(['Geometry', 'Point, Line, Line Segment and Ray',
  'Measuring Line Segments', 'Name the line segments in figures']);
assert.strictEqual(S.questionOutOfScope({
  textHi: 'दो बराबर वर्ग जोड़कर एक आयत बनाया गया है। आयत की लंबाई कितनी है?',
  textEn: 'Two equal squares are joined to form a rectangle. What is the length of the rectangle?',
}, dayra), true, 'jude varg-aayat sawal nahi ruka');
assert.strictEqual(S.questionOutOfScope({
  textHi: 'आकृति में बने वर्ग के सभी रेखाखंडों के नाम लिखिए।',
  textEn: 'Name all the line segments in the square in the figure.',
}, dayra), false, 'segment naam wala sawal galat ruka');

// 7. Page aadha khaali na rahe: balanced layout score.
const heights = Array.from({ length: 10 }, () => 150);
const pagesDefault = P.paginateHeights(120, heights.map((h) => h + 18));
const scoreDefault = P.balancedLayoutScore(pagesDefault, 120,
  heights.map((h) => h + 18), P.DEFAULT_LAYOUT);
let best = Infinity;
for (const layout of P.balancedLayoutCandidates()) {
  const qh = heights.map((h) => h * layout.font / 17 + layout.gap);
  const pages = P.paginateHeights(120, qh);
  if (pages.length <= pagesDefault.length)
    best = Math.min(best, P.balancedLayoutScore(pages, 120, qh, layout));
}
assert.ok(best <= scoreDefault, 'balanced layout default se bura');
// Sawal-figure ek block: questionHtml me break-inside avoid.
assert.ok(read('lib/pdf.ts').includes('break-inside:avoid'));

// 8. Sajawat figure hate, zaroorat wali rahe.
const decorative = F.applyFigureRule({
  textHi: 'एक घन की भुजा 5 सेमी है। उसका आयतन कितना है?',
  textEn: 'A cube has side 5 cm. What is its volume?',
  figure: { kind: 'cube', labels: ['5 सेमी'] },
});
assert.ok(!decorative.figure, 'sajawat figure nahi hati');
const needed = F.applyFigureRule({
  textHi: 'आकृति में स्केल पर रेखाखंड AB रखा है। उसकी लंबाई कितनी है?',
  textEn: 'Segment AB is on a scale. Find its length.',
  figure: { kind: 'ruler', labels: ['A', 'B'], values: [10, 0, 6] },
});
assert.ok(needed.figure, 'zaroorat wali figure hat gayi');

// 9+11+12+13. Screen wale sudhaar code me pakke.
const page = read('app/page.tsx');
assert.ok(!page.includes('` (${levelName})`'), 'title me level bacha');
assert.ok(page.includes('cleanPaperTitle'), 'purana title saaf nahi hota');
assert.ok(page.includes('Chapter ke saamne wala button dabao'), 'Home hidayat lambi hai');
const teaching = read('components/TeachingSection.tsx');
assert.ok(teaching.includes('1. Photo ya PDF chuno. 2. Chapter chuno. 3. Bhejo dabao. Bas.'),
  'Teaching 3-step hidayat nahi');
assert.ok(teaching.includes('askChapterFirst'), 'chapter laal box wala rasta nahi');
assert.ok(teaching.includes('photo wala button upar hai'), 'PDF bada par photo rasta nahi');
const talk = read('components/FeedbackAssistant.tsx');
assert.ok(talk.includes('Kahan atke? Bas bolo.'), 'Talk Me greet lamba hai');
assert.ok(talk.includes('h-10 w-10'), 'Talk Me button bada hai');
const fallback = read('lib/chatFallback.ts');
assert.ok(fallback.includes('Boss, bas itna hai'), 'Talk Me guide lamba hai');
assert.ok(!fallback.includes('full roadmap'), 'lambi English guide bachi');

console.log('kamiyan-23dec-test: SAB PASS');
