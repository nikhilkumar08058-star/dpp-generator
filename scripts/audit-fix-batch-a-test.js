// Batch A figure fix test (Manish 22 Dec 2026 raat audit):
// 1. Mensuration/triangle/visualising/construction me figure 0
//    tha — ab aam DPP/Test me chauthai zaroorat-wale figure.
// 2. Bina PDF/bank naye chapter me bhi figure quota (naam se).
// 5. Class 9 Cone DPP 50 pura, Hindi-English dono, template se.
// 8. Class 5 Volume me ghadi/time leak band, cross-chapter rok.
// 6. DPP ka sawal Test me hu-ba-hu repeat nahi (aur ulta bhi).
// 12. Figure hatne par 'dikhaya gaya hai' tukda nahi bachta.
// Run: NODE_PATH=$PWD/node_modules node scripts/audit-fix-batch-a-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
const { generateQuestions, rng } = require(path.join(ROOT, 'lib/generator.ts'));
const { chaptersForClass } = require(path.join(ROOT, 'lib/classes.ts'));
const { CHAPTERS } = require(path.join(ROOT, 'lib/syllabus.ts'));
const F = require(path.join(ROOT, 'lib/figure.ts'));
const FT = require(path.join(ROOT, 'lib/figureTemplates.ts'));
const { stripFaltu } = require(path.join(ROOT, 'lib/duplicates.ts'));
const { stripFigureAnswer } = require(path.join(ROOT, 'lib/questionQuality.ts'));
const { currentSessionBank } = require(path.join(ROOT, 'lib/session.ts'));

const quota = (n) => Math.ceil(n / 4);
function gen(ch, count, lang, paper, seed = 42, topicIds, bank = []) {
  const out = generateQuestions({
    chapterIds: [ch.id], topicIds, bank, seed,
    config: { count, includeMcq: true, mcqCount: Math.floor(count / 2),
      language: lang, paperType: paper, classNo: ch.classNo,
      layer: 'bihar_board',
      distribution: { 1: 20, 2: 30, 3: 30, 4: 15, 5: 5 } },
  });
  return out.questions.filter((q) => q.status === 'approved');
}
const figCount = (qs) => qs.filter((q) => q.figure && F.figureNeeded(q)).length;
const find = (cls, re) => {
  const ch = chaptersForClass(cls).find((c) => re.test(c.nameEn));
  assert.ok(ch, `Class ${cls} chapter nahi mila: ${re}`);
  return ch;
};

// 1. Mensuration DPP (Class 7/8/9) figure ginti saboot.
const mensuration = [
  find(7, /mensuration – i$/i), find(7, /mensuration – ii/i),
  find(8, /mensuration – i/i), find(8, /mensuration – ii/i),
  find(8, /mensuration – iii/i),
  find(9, /cuboid and cube/i), find(9, /cylinder/i),
  find(9, /cone/i), find(9, /sphere/i),
  find(6, /^mensuration$/i), find(5, /area and perimeter/i),
  find(5, /volume/i),
];
for (const ch of mensuration) {
  for (const lang of ['hi', 'en']) {
    const qs = gen(ch, 20, lang, 'dpp');
    assert.strictEqual(qs.length, 20,
      `C${ch.classNo} ${ch.nameEn} ${lang} sawal kam: ${qs.length}/20`);
    assert.ok(figCount(qs) >= quota(20),
      `C${ch.classNo} ${ch.nameEn} ${lang} figure kam: ${figCount(qs)}/${quota(20)}`);
    console.log(`  C${ch.classNo} ${ch.nameEn} DPP20 ${lang}: figure ${figCount(qs)}/20`);
  }
  const test = gen(ch, 100, 'hi', 'test', 7);
  assert.strictEqual(test.length, 100,
    `C${ch.classNo} ${ch.nameEn} Test sawal kam: ${test.length}/100`);
  assert.ok(figCount(test) >= quota(100),
    `C${ch.classNo} ${ch.nameEn} Test figure kam: ${figCount(test)}/${quota(100)}`);
  console.log(`  C${ch.classNo} ${ch.nameEn} Test100: figure ${figCount(test)}/100`);
}

// Triangles Class 6/7/9, Visualising, Class 10 Constructions.
const geoChapters = [
  find(6, /^triangles$/i), find(7, /properties of triangles/i),
  find(9, /triangle and its angles/i), find(9, /congruent triangles/i),
  find(7, /visualising solid/i), find(8, /visualising shapes/i),
  find(6, /geometrical constructions/i), find(7, /^constructions$/i),
  find(9, /^constructions$/i),
  { ...CHAPTERS.find((c) => c.id === 'ch11'), classNo: 10 },
  { ...CHAPTERS.find((c) => c.id === 'ch06'), classNo: 10 },
];
for (const ch of geoChapters) {
  const qs = gen(ch, 20, 'hi', 'dpp');
  assert.strictEqual(qs.length, 20, `${ch.nameEn} sawal kam: ${qs.length}/20`);
  assert.ok(figCount(qs) >= quota(20),
    `${ch.nameEn} figure kam: ${figCount(qs)}/${quota(20)}`);
  console.log(`  C${ch.classNo} ${ch.nameEn} DPP20: figure ${figCount(qs)}/20`);
}

// Figure template sach me zaroorat-wale: naap figure par, jawab
// figure par nahi, SVG banta hai — generator wala rasta
// (stripFaltu + stripFigureAnswer + applyFigureRule) chalakar.
const tplSets = [
  ...FT.figureTemplatesFor('area', 't', 7, 'Mensuration – I', ''),
  ...FT.figureTemplatesFor('solid', 't', 9, 'Surface Area and Volume of a Right Circular Cone', ''),
  ...FT.figureTemplatesFor('solid', 't', 9, 'Surface Area and Volume of a Right Circular Cylinder', ''),
  ...FT.figureTemplatesFor('solid', 't', 9, 'Surface Area and Volume of a Sphere', ''),
  ...FT.figureTemplatesFor('solid', 't', 8, 'Mensuration – II (Volumes and Surface Areas of a Cuboid and a Cube)', ''),
  ...FT.figureTemplatesFor('triangle', 't', 9, 'Triangle and Its Angles', ''),
  ...FT.figureTemplatesFor('angle', 't', 7, 'Constructions', ''),
  ...FT.figureTemplatesFor('solid', 't', 7, 'Visualising Solid Shapes', ''),
  ...FT.class10FigureTemplates('ch11'),
  ...FT.class10FigureTemplates('ch13'),
];
assert.ok(tplSets.length >= 80, 'figure template kam: ' + tplSets.length);
for (const tpl of tplSets) {
  for (const seed of [1, 999, 4242]) {
    const d = tpl(rng(seed), 3);
    const cleaned = F.applyFigureRule(stripFigureAnswer(
      { ...d, textHi: stripFaltu(d.textHi) }));
    assert.ok(cleaned.figure && F.figureNeeded(cleaned),
      'figure zaroorat-wala nahi bacha: ' + d.textHi);
    assert.ok(F.figureSvg(cleaned.figure, 'en').includes('<svg'),
      'figure SVG nahi bana: ' + d.textHi);
    assert.ok(d.textEn && !/[ऀ-ॿ]/.test(d.textEn),
      'English roop nahi: ' + d.textHi);
  }
}
console.log('  figure template jaanch PASS:', tplSets.length, 'template');

// 2. Bina PDF/bank naya chapter: quota naam se lagega.
assert.strictEqual(FT.chapterNeedsFigure('Mensuration'), true);
assert.strictEqual(FT.chapterNeedsFigure('Surface Area and Volume of a Cone'), true);
assert.strictEqual(FT.chapterNeedsFigure('Constructions'), true);
assert.strictEqual(FT.chapterNeedsFigure('Visualising Solid Shapes'), true);
assert.strictEqual(FT.chapterNeedsFigure('Data Handling – IV (Probability)', 'Probability'), false);
assert.strictEqual(FT.chapterNeedsFigure('Symmetry and Patterns', 'Patterns'), false);
assert.strictEqual(FT.chapterNeedsFigure('Integers'), false);
const route = fs.readFileSync(path.join(ROOT, 'app/api/hybrid/route.ts'), 'utf8');
assert.ok(route.includes('chapterNeedsFigure(chapterName'),
  'hybrid route me bina-PDF figure quota nahi');
assert.ok(route.includes('figureQuotaOf(totalWant)'),
  'hybrid route me figure quota hisaab nahi');

// 5. Class 9 Cone DPP 50 pura Hindi-English, kai seed par.
const cone = find(9, /cone/i);
for (const lang of ['hi', 'en']) {
  for (const seed of [1, 7, 42, 777, 2026]) {
    const qs = gen(cone, 50, lang, 'dpp', seed);
    assert.strictEqual(qs.length, 50,
      `Cone DPP50 ${lang} seed ${seed}: ${qs.length}/50`);
    assert.ok(figCount(qs) >= quota(50),
      `Cone DPP50 ${lang} seed ${seed} figure kam: ${figCount(qs)}/${quota(50)}`);
  }
  console.log(`  Class 9 Cone DPP50 ${lang}: 50/50 (5 seed)`);
}
// Cone sub-topic slice me bhi figure quota.
for (const t of cone.topics) {
  const qs = gen(cone, 20, 'hi', 'dpp', 3, [t.id]);
  assert.strictEqual(qs.length, 20, `Cone ${t.nameEn} sawal kam`);
  assert.ok(figCount(qs) >= quota(20),
    `Cone ${t.nameEn} figure kam: ${figCount(qs)}/${quota(20)}`);
}

// 8. Class 5 Volume me ghadi/time nahi; cross-chapter rok.
const vol5 = find(5, /volume/i);
for (let seed = 1; seed <= 6; seed++) {
  const qs = gen(vol5, 30, 'hi', 'dpp', seed);
  assert.strictEqual(qs.length, 30);
  for (const q of qs)
    assert.ok(!/घड़ी|बजे|o'clock/i.test(q.textHi + ' ' + q.textEn),
      'Volume chapter me ghadi sawal ghusa: ' + q.textHi);
}
assert.strictEqual(FT.templateLeaksChapter(
  { textHi: 'घड़ी में 7:30 बजे हैं।', figure: { kind: 'clock', values: [7, 30] } },
  'Volume and Measurement'), true, 'ghadi leak nahi ruka');
assert.strictEqual(FT.templateLeaksChapter(
  { textHi: 'घड़ी की सुइयों के बीच कोण कितना है?' },
  'Shapes and Angles'), false, 'Angles chapter me ghadi galti se ruka');
assert.strictEqual(FT.templateLeaksChapter(
  { textHi: '50 रुपये में से 20 रुपये 25 पैसे घटाइए।' },
  'Mensuration'), true, 'paise leak nahi ruka');
assert.strictEqual(FT.templateLeaksChapter(
  { textHi: 'शंकु का आयतन निकालिए।', figure: { kind: 'cone', labels: ['7 सेमी'] } },
  'Surface Area and Volume of a Cuboid and Cube'), true,
  'shanku ghanabh chapter me ghusa');

// 6. DPP <-> Test hu-ba-hu repeat nahi; session hisaab dono ka.
const dpp = gen(cone, 30, 'hi', 'dpp', 5);
const test = gen(cone, 50, 'hi', 'test', 5, undefined, dpp);
const dppTexts = new Set(dpp.map((q) => q.textHi));
assert.strictEqual(test.filter((q) => dppTexts.has(q.textHi)).length, 0,
  'DPP ka sawal Test me hu-ba-hu repeat hua');
const dpp2 = gen(cone, 30, 'hi', 'dpp', 6, undefined, test);
const testTexts = new Set(test.map((q) => q.textHi));
assert.strictEqual(dpp2.filter((q) => testTexts.has(q.textHi)).length, 0,
  'Test ka sawal DPP me hu-ba-hu repeat hua');
const sessionBank = currentSessionBank(
  [{ id: 'q1', status: 'used', usedInDppIds: ['paper-test'] },
   { id: 'q2', status: 'used', usedInDppIds: ['paper-dpp'] },
   { id: 'q3', status: 'approved', usedInDppIds: [] }],
  [{ id: 'paper-test', config: { sessionId: 's1', paperType: 'test' } },
   { id: 'paper-dpp', config: { sessionId: 's1', paperType: 'dpp' } }],
  's1');
assert.deepStrictEqual(sessionBank.map((q) => q.id).sort(), ['q1', 'q2'],
  'session hisaab me DPP+Test dono ke sawal nahi');

// 12. Figure hatne par tukda nahi bachta.
const decorative = F.applyFigureRule({
  textHi: 'आकृति में एक आयत दिखाया गया है जिसकी लंबाई 12 सेमी और चौड़ाई 5 सेमी है। आयत का क्षेत्रफल कितना है?',
  textEn: 'A rectangle is shown in the figure with length 12 cm and breadth 5 cm. What is its area?',
  figure: { kind: 'rectangle', labels: ['A', 'B', 'C', 'D', '12 सेमी', '5 सेमी'] },
});
assert.strictEqual(decorative.figure, undefined, 'sajawat figure nahi hati');
assert.ok(!/दिखाया गया|आकृति/.test(decorative.textHi),
  'figure tukda bacha: ' + decorative.textHi);
assert.ok(!/shown in the figure/i.test(decorative.textEn),
  'English figure tukda bacha: ' + decorative.textEn);
assert.strictEqual(
  F.stripFigureWords('नीचे दी गई आकृति में एक शंकु दिखाया गया है।'),
  'एक शंकु है।');
assert.strictEqual(
  F.stripFigureWords('The figure below shows a cone.'),
  'A cone.');

console.log('Audit-fix Batch A test PASS');
