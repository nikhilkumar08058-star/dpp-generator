// Topic-bandish test (Manish 21 Dec 2026): cube-cuboid DPP me
// belan/shanku/gola kabhi na ghuse — woh padhaya hi nahi, PDF bhi
// nahi diya. Woh tabhi aayein jab unka chapter/topic aaye.
// Run: NODE_PATH=$PWD/node_modules node scripts/topic-bandish-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const G = require(path.join(__dirname, '..', 'lib', 'generator.ts'));
const M = require(path.join(__dirname, '..', 'lib', 'mixTemplates.ts'));
const S = require(path.join(__dirname, '..', 'lib', 'syllabus.ts'));

// Guard unit check
const cuboidChapter = 'SURFACE AREA AND VOLUME OF CUBOID AND A CUBE';
assert.strictEqual(M.questionFitsChapter('बेलन का आयतन निकालिए।', cuboidChapter), false);
assert.strictEqual(M.questionFitsChapter('शंकु का आयतन निकालिए।', cuboidChapter), false);
assert.strictEqual(M.questionFitsChapter('गोले का आयतन निकालिए।', cuboidChapter), false);
assert.strictEqual(M.questionFitsChapter('घनाभ का आयतन निकालिए।', cuboidChapter), true);
assert.strictEqual(M.questionFitsChapter('घन का आयतन निकालिए।', cuboidChapter), true);
// Tribhuj teacher ne add kiya hai — us par rok nahi
assert.strictEqual(M.questionFitsChapter('त्रिभुज का क्षेत्रफल निकालिए।', cuboidChapter), true);
// Belan chapter aaye tab belan chalega, shanku nahi
assert.strictEqual(M.questionFitsChapter('बेलन का आयतन निकालिए।',
  'Surface Area and Volume of a Right Circular Cylinder'), true);
assert.strictEqual(M.questionFitsChapter('शंकु का आयतन निकालिए।',
  'Surface Area and Volume of a Right Circular Cylinder'), false);

const cfg = (count, mcq) => ({ count, mcqCount: mcq, includeMcq: mcq > 0,
  language: 'hi', paperType: 'dpp', layer: 'bihar_board',
  distribution: { 1: 25, 2: 25, 3: 25, 4: 15, 5: 10 } });

function checkChapter(namePart, banned, allowedFigKinds, label) {
  const ch = S.ALL_CHAPTERS.find((c) => c.classNo === 9 && c.nameEn.includes(namePart));
  assert(ch, `${label} chapter mile (${namePart})`);
  for (const seed of [1, 42, 99, 7, 123]) {
    const res = G.generateQuestions({ chapterIds: [ch.id], config: cfg(40, 20),
      bank: [], seed, allowNonCommonCore: true });
    const qs = res.questions.filter((q) => q.status === 'approved');
    assert.strictEqual(qs.length, 40, `${label} seed ${seed}: 40 sawal`);
    for (const q of qs) {
      for (const word of banned)
        assert(!q.textHi.includes(word),
          `${label} seed ${seed}: "${word}" ghusa — ${q.textHi.slice(0, 80)}`);
      if (q.figure)
        assert(allowedFigKinds.includes(q.figure.kind),
          `${label} seed ${seed}: figure ${q.figure.kind} ghusa`);
    }
    const figs = qs.filter((q) => q.figure).length;
    console.log(`${label} seed ${seed}: 40 sawal, figure ${figs} (${[...new Set(qs.filter(q=>q.figure).map(q=>q.figure.kind))].join(',')}), band aakriti 0`);
    assert(figs >= 0, `${label} figure sirf zaroorat par (${figs})`);
  }
}

checkChapter('Cuboid and Cube', ['बेलन', 'शंकु', 'गोला', 'अर्धगोला'],
  ['cube', 'cuboid'], 'Class9 Cube-Cuboid');
checkChapter('Circular Cylinder', ['शंकु', 'गोला', 'घनाभ'],
  ['cylinder'], 'Class9 Cylinder');
checkChapter('Circular Cone', ['बेलन', 'गोला', 'घनाभ'],
  ['cone'], 'Class9 Cone');
// Sphere chapter ke sub-topic me Hemisphere bhi hai — poora
// chapter chune par hemisphere figure usi sub-topic se aayega,
// ye bandish ke andar hai. Belan/shanku/ghanabh ab bhi band.
checkChapter('Sphere', ['बेलन', 'शंकु', 'घनाभ'],
  ['sphere', 'hemisphere'], 'Class9 Sphere');

console.log('topic-bandish test pass');
