// Quality gate: har Class 10 chapter me N sawal, duplicate pattern ratio report.
// Run: NODE_PATH=$PWD/node_modules node scripts/quality-test.js [count]
require('sucrase/dist/register').registerTS();
const path = require('path');
const { generateQuestions } = require(path.join(__dirname, '..', 'lib', 'generator.ts'));
const { CHAPTERS } = require(path.join(__dirname, '..', 'lib', 'syllabus.ts'));
const count = Number(process.argv[2] || 50);
const dist = { 1: 30, 2: 0, 3: 50, 4: 20, 5: 0 };
let fail = 0;
for (const ch of CHAPTERS) {
  const t = Date.now();
  const res = generateQuestions({ chapterIds: [ch.id],
    config: { count, includeMcq: false, layer: 'bihar_board', distribution: dist },
    bank: [], seed: 42, allowNonCommonCore: true });
  const q = res.quality;
  console.log(`${ch.id} ${ch.nameEn}: approved ${q.approved}/${count}, alag pattern ${q.uniquePatterns}, repeat ${q.patternRepeats}, duplicatePatternRatio ${(q.duplicatePatternRatio*100).toFixed(1)}%, bank ${q.templateBankSize}, directions ${q.directionsUsed}, lagatar-same-direction ${q.adjacentSameDirection}, ${Date.now()-t}ms${res.insufficient ? ' INSUFFICIENT' : ''}`);
  if (res.insufficient) fail++;
}
process.exit(fail ? 1 : 0);
