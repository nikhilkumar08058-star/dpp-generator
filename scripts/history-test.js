// Session-history pool test: ek hi chapter ka DPP baar-baar, purana bank
// history me rehte hue. Har run me poore sawal banne chahiye (pool refuse
// nahi), pattern repeat lagbhag zero, direction rotation barkarar.
// Run: NODE_PATH=$PWD/node_modules node scripts/history-test.js [chapterId] [count] [runs]
require('sucrase/dist/register').registerTS();
const path = require('path');
const { generateQuestions } = require(path.join(__dirname, '..', 'lib', 'generator.ts'));
const chapterId = process.argv[2] || 'ch01';
const count = Number(process.argv[3] || 50);
const runs = Number(process.argv[4] || 2);
const dist = { 1: 30, 2: 0, 3: 50, 4: 20, 5: 0 }; // Medium
let bank = [], fail = 0;
for (let run = 1; run <= runs; run++) {
  const res = generateQuestions({ chapterIds: [chapterId],
    config: { count, includeMcq: false, layer: 'bihar_board', distribution: dist },
    bank, seed: 42 + run, allowNonCommonCore: true });
  const approved = res.questions.filter((q) => q.status === 'approved');
  const q = res.quality;
  console.log(`run${run}: approved ${approved.length}/${count}, insufficient=${res.insufficient}, ` +
    `alag pattern ${q.uniquePatterns}, repeat ratio ${(q.duplicatePatternRatio * 100).toFixed(1)}%, ` +
    `bank ${q.templateBankSize}, directions ${q.directionsUsed}, lagatar-same-direction ${q.adjacentSameDirection}, history ${bank.length}`);
  if (res.insufficient) fail++;
  bank = [...bank, ...approved];
}
process.exit(fail ? 1 : 0);
