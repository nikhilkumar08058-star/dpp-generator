// Chhota slice test (Manish 21 Dec 15:13): Class 9 cube-cuboid DPP
// 30 sawal me "Lateral surface area..." sub-topic ke Basic 10% ko 0
// sawal mil raha tha aur DPP ruk gaya. Ab bhara hua har chapter /
// sub-topic / level kam se kam 1 sawal payega, hisaab bade hisse se
// adjust hoga, total exact rahega.
// Run: NODE_PATH=$PWD/node_modules node scripts/small-slice-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const G = require(path.join(__dirname, '..', 'lib', 'getPlan.ts'));
const { generateQuestions } = require(path.join(__dirname, '..', 'lib', 'generator.ts'));
const { DEFAULT_CONFIG } = require(path.join(__dirname, '..', 'lib', 'types.ts'));

const sum = (a) => a.reduce((x, y) => x + y, 0);

// Wahi hisaab jo photo me ruka: sub-topic ko 6 sawal, Basic 10%.
assert.deepStrictEqual(G.allocate(6, [10, 30, 30, 30]), [0, 2, 2, 2], 'purana hisaab Basic ko 0 deta tha');
const basic10 = G.allocate(6, [10, 30, 30, 30], true);
assert.strictEqual(sum(basic10), 6);
assert(basic10[0] >= 1, `Basic 10% ko kam se kam 1 sawal: ${basic10}`);

// Chhota chapter / sub-topic slice bhi 0 nahi payega.
for (const [total, pcts] of [[30, [97, 1, 1, 1]], [30, [90, 5, 5]], [5, [60, 10, 10, 10, 10]], [100, [1, 1, 98]]]) {
  const out = G.allocate(total, pcts, true);
  assert.strictEqual(sum(out), total, `total exact ${total}: ${out}`);
  pcts.forEach((p, i) => assert(p === 0 || out[i] >= 1, `slice ${i} (${p}%) ko 0 mila: ${out}`));
}
// 0% wala hissa 0 hi rahega — teacher ne use chhoda hai.
assert.deepStrictEqual(G.allocate(30, [50, 50, 0, 0], true), [15, 15, 0, 0]);
// Andar ke bhare level jitne sawal sub-topic ko pakke (mins).
const nested = G.allocate(30, [80, 20], [4, 4]);
assert.strictEqual(sum(nested), 30);
assert(nested[1] >= 4, `chhote sub-topic ko andar ke 4 level jitne sawal: ${nested}`);
// Kul sawal kam-se-kam hisaab se kam hon to purana hisaab, total exact.
assert.strictEqual(sum(G.allocate(3, [10, 30, 30, 30], true)), 3);
// Bina minOne ke hisaab nahi badla (MCQ baant waisa hi).
assert.deepStrictEqual(G.allocate(6, [10, 30, 30, 30]), [0, 2, 2, 2]);

// Poora DPP: Class 9 cube-cuboid, 30 sawal, pehle sub-topic
// (Lateral surface area wala hissa) 20% aur usme Basic 10%.
const match = G.matchTeachingTopic(9, 'SURFACE AREA AND VOLUME OF CUBOID AND A CUBE');
assert(match && match.chapter.id === 'c9-rd18', 'Class 9 cube-cuboid chapter match');
const subPcts = [20, 30, 30, 20];
const subCounts = G.allocate(30, subPcts, subPcts.map(() => 4));
assert.strictEqual(sum(subCounts), 30);
const levelPcts = [[10, 30, 30, 30], [25, 25, 25, 25], [25, 25, 25, 25], [25, 25, 25, 25]];
let bank = [], made = 0, basicMade = 0;
subCounts.forEach((subCount, si) => {
  const levelCounts = G.allocate(subCount, levelPcts[si], true);
  assert.strictEqual(sum(levelCounts), subCount);
  levelCounts.forEach((count, li) => {
    assert(count >= 1, `sub ${si} level ${li} ko 0 sawal — DPP rukega`);
    const r = generateQuestions({ chapterIds: ['c9-rd18'],
      topicIds: [match.chapter.topics[si].id],
      config: { ...DEFAULT_CONFIG, count, mcqCount: Math.floor(count / 2) },
      bank, seed: 300 + si * 10 + li });
    const ok = r.questions.filter((q) => q.status === 'approved');
    assert.strictEqual(ok.length, count, `sub ${si} level ${li}: ${ok.length}/${count}`);
    bank = [...bank, ...ok]; made += ok.length;
    if (si === 0 && li === 0) basicMade = ok.length;
  });
});
assert.strictEqual(made, 30, `kul ${made}/30 sawal bane`);
assert(basicMade >= 1, 'Basic 10% slice ka sawal bana');
console.log(`small-slice-test: PASS (30 sawal, Basic 10% slice ko ${basicMade} sawal, subCounts ${subCounts})`);
