// Mix + band-khula chapter test (Manish 21 Dec 2026).
// Teaching/Get chapter simta rahe, click par sub-topic khule; Get Mix on
// ho to sub-topic % hisaab bilkul na chale, sirf chapter % + level %,
// kul sawal ginti bilkul sahi.
// Run: NODE_PATH=$PWD/node_modules node scripts/mix-collapse-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const G = require(path.join(__dirname, '..', 'lib', 'getPlan.ts'));
const { generateQuestions } = require(path.join(__dirname, '..', 'lib', 'generator.ts'));
const { DEFAULT_CONFIG } = require(path.join(__dirname, '..', 'lib', 'types.ts'));

const teaching = fs.readFileSync(path.join(__dirname, '..', 'components', 'TeachingSection.tsx'), 'utf8');
const get = fs.readFileSync(path.join(__dirname, '..', 'components', 'GetPercentageSection.tsx'), 'utf8');
const page = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');

// Band-khula: dono jagah openIds, default band (khaali set).
for (const [name, src] of [['Teaching', teaching], ['Get', get]]) {
  assert(src.includes('useState<Set<string>>(new Set())'), `${name}: chapter default band`);
  assert(src.includes('aria-expanded={open}'), `${name}: click par khule`);
  assert(src.includes('{open && (<>'), `${name}: sub-topic sirf khulne par`);
}
// Naya Teaching chapter khula rahe sub-topic add karne ke liye.
assert(teaching.includes('setOpenIds((o) => new Set(o).add(newId))'), 'naya chapter khula');
// Mix: toggle, subMode band, segment me mix nishan, bank ghuma kar mix.
assert(get.includes('aria-pressed={r.mix}'), 'Mix button');
assert(get.includes('subMode: !entry.mix &&'), 'Mix on = sub-topic % hisaab band');
assert(get.includes('mix: r.mix || undefined'), 'segment me mix');
assert(page.includes('seg.mix && !sub'), 'bank sawal sub-topic ghuma kar mix');

// Mix hisaab: kul 50, chapter 30% + 70%, pehle chapter Mix level
// Basic 50/Advance 50 — sub-topic % bilkul nahi, ginti bilkul sahi.
const total = 50;
const chapterCounts = G.allocate(total, [30, 70]);
assert.deepStrictEqual(chapterCounts, [15, 35]);
const levelCounts = G.allocate(chapterCounts[0], [50, 0, 50, 0]);
assert.strictEqual(levelCounts.reduce((a, b) => a + b, 0), 15);

// Mix chapter se asal sawal: poora chapter, koi topicId bandish nahi.
let bank = [], made = 0;
levelCounts.forEach((count, li) => {
  if (!count) return;
  const r = generateQuestions({ chapterIds: ['rd10-01'],
    config: { ...DEFAULT_CONFIG, count, mcqCount: Math.floor(count / 2),
      distribution: li === 0 ? { 1: 70, 2: 30, 3: 0, 4: 0, 5: 0 }
        : { 1: 0, 2: 0, 3: 40, 4: 60, 5: 0 } },
    bank, seed: 700 + li });
  const ok = r.questions.filter((q) => q.status === 'approved');
  assert.strictEqual(ok.length, count, `mix level ${li}: ${ok.length}/${count}`);
  bank = [...bank, ...ok]; made += ok.length;
});
assert.strictEqual(made, 15);
const topicsUsed = new Set(bank.map((q) => q.topicId));
console.log(`mix-collapse-test: PASS (mix chapter 15 sawal, ${topicsUsed.size} sub-topic se mix)`);
