// MCQ pehle, subjective baad me order test (Manish 21 Dec 2026).
// Class 9, 40 sawal aadha-aadha banaya to dono mix ho gaye the —
// DPP mode me order wala niyam hi nahi tha, sirf Test Paper me tha.
// Run: NODE_PATH=$PWD/node_modules node scripts/mcq-order-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { mcqFirst, rotateDirections } = require(path.join(__dirname, '..', 'lib', 'direction.ts'));
const page = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');

// Get jaisa haal: level hisso me sawal bane, har hisse me MCQ+subjective,
// hisse judne par order mix — phir rotateDirections bhi ghumata hai.
const parts = [];
for (let lv = 0; lv < 4; lv++)
  for (let i = 0; i < 10; i++)
    parts.push({ id: `lv${lv}-${i}`, type: i < 5 ? 'mcq' : 'subjective',
      difficulty: lv + 1, direction: ['direct', 'reverse', 'pattern'][i % 3] });
assert.strictEqual(parts.filter((q) => q.type === 'mcq').length, 20);
const rotated = rotateDirections(parts);
const ordered = mcqFirst(rotated);
assert.strictEqual(ordered.length, 40, 'kul 40 sawal');
assert(ordered.slice(0, 20).every((q) => q.type === 'mcq'), 'pehle 20 saare MCQ');
assert(ordered.slice(20).every((q) => q.type !== 'mcq'), 'baad ke 20 saare subjective');
// Andar ka order waisa hi (level/direction rotation nahi toota).
assert.deepStrictEqual(ordered.filter((q) => q.type === 'mcq').map((q) => q.id),
  rotated.filter((q) => q.type === 'mcq').map((q) => q.id), 'MCQ andar order wahi');
assert.deepStrictEqual(ordered.filter((q) => q.type !== 'mcq').map((q) => q.id),
  rotated.filter((q) => q.type !== 'mcq').map((q) => q.id), 'subjective andar order wahi');
// Pura MCQ / pura subjective par koi farak nahi.
assert.strictEqual(mcqFirst(parts.filter((q) => q.type === 'mcq')).length, 20);
assert.strictEqual(mcqFirst(parts.filter((q) => q.type !== 'mcq')).length, 20);

// Dono raaste par order lagta hai: Get DPP aur Home DPP.
assert(page.includes('mcqFirst(rotated)'), 'Get DPP order');
assert(page.includes('const approvedSorted = mcqFirst('), 'Home DPP order');
console.log('mcq-order-test: PASS — pehle 20 MCQ, baad me 20 subjective, kul 40');
