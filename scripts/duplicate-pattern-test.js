// Copy-paste sawal jaanch (Manish 21 Dec 2026): photo me sawal 39 aur
// 40 ekdum copy-paste the — sirf jagah aur number badla tha. Niyam:
// ek pattern ek DPP me ek hi baar, dusra sawal alag angle/concept ka.
// Run: NODE_PATH=$PWD/node_modules node scripts/duplicate-pattern-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const D = require(path.join(__dirname, '..', 'lib', 'duplicates.ts'));
const { generateQuestions } = require(path.join(__dirname, '..', 'lib', 'generator.ts'));
const { isRataOrDuplicate } = require(path.join(__dirname, '..', 'lib', 'hybrid.ts'));
const { chaptersForClass } = require(path.join(__dirname, '..', 'lib', 'syllabus.ts'));

const q39 = 'पुस्तकालय में — 24 सेमी भुजा वाले घन का कुल पृष्ठ क्षेत्रफल निकालिए। उत्तर की जाँच भी कीजिए।';
const q40 = 'मंदिर के पास — 25 सेमी भुजा वाले घन का कुल पृष्ठ क्षेत्रफल निकालिए। उत्तर की जाँच भी कीजिए।';

// 1. 39-40 jaisa joda near-duplicate hai (jagah+number badla = rata).
assert.strictEqual(D.patternKey(q39), D.patternKey(q40), '39-40 pattern ek');
assert(D.isNearDuplicate(q39, q40), '39-40 near-duplicate');
assert(D.hasNearDuplicate(q40, [{ textHi: q39 }]), 'hasNearDuplicate 39-40');
// Naam badla bhi rata hai.
assert(D.isNearDuplicate(
  'राम के पास 24 सेमी भुजा वाले घन का कुल पृष्ठ क्षेत्रफल निकालिए।',
  'श्याम के पास 25 सेमी भुजा वाले घन का कुल पृष्ठ क्षेत्रफल निकालिए।'), 'naam badla rata');

// 2. Alag angle/concept wale sawal roke nahi jate.
const alag = [
  'उल्टा सवाल: एक घन का कुल पृष्ठ क्षेत्रफल 3456 वर्ग सेमी है। घन की भुजा कितनी लंबी है?',
  '24 सेमी भुजा वाले घन का आयतन निकालिए।',
  'घन की भुजा दोगुनी कर दी जाए तो कुल पृष्ठ क्षेत्रफल कितने गुना हो जाएगा? कारण सहित बताइए।',
  'कथन सही है या गलत: घन के सभी फलक बराबर होते हैं। कारण लिखिए।',
];
for (const t of alag)
  assert(!D.isNearDuplicate(q39, t), 'alag angle roka gaya: ' + t);

// 3. AI/hybrid bank me rata sawal dusre topicId par bhi nahi ghusega.
const pool = [{ id: 'b1', topicId: 'dusra-topic', textHi: q39,
  fingerprint: D.fingerprint(q39), structuralKey: D.structuralKey(q39, 'dusra-topic') }];
assert(isRataOrDuplicate({ textHi: q40 }, 'koi-aur', pool),
  'hybrid rata dusre topic par bhi ruka');
assert(!isRataOrDuplicate({ textHi: alag[0] }, 'koi-aur', pool),
  'hybrid alag angle chala');

// 4. Asli generation: Class 9 solid chapter, 40 sawal, 20 MCQ +
// 20 subjective, copy-paste joda zero — kai seed par.
const dist = { 1: 25, 2: 25, 3: 25, 4: 15, 5: 10 };
function gen(chapters, count, mcq, seed, sameDpp) {
  const res = generateQuestions({
    chapterIds: chapters,
    config: { count, mcqCount: mcq, includeMcq: mcq > 0, language: 'hi',
      paperType: 'dpp', layer: 'bihar_board', distribution: dist },
    bank: [], seed, allowNonCommonCore: true,
    sameDppQuestions: sameDpp ?? [],
  });
  return res.questions.filter((q) => q.status === 'approved');
}
function nearPairs(qs) {
  let n = 0;
  for (let i = 0; i < qs.length; i++)
    for (let j = i + 1; j < qs.length; j++)
      if (D.isNearDuplicate(qs[i].textHi, qs[j].textHi)) n++;
  return n;
}
for (const seed of [1, 7, 42]) {
  const qs = gen(['c9-rd18'], 40, 20, seed);
  assert.strictEqual(qs.length, 40, `c9-rd18 seed ${seed} poore 40`);
  assert.strictEqual(qs.filter((q) => q.type === 'mcq').length, 20, '20 MCQ');
  assert.strictEqual(nearPairs(qs), 0, `c9-rd18 seed ${seed} copy-paste joda 0`);
  const keys = new Set(qs.map((q) => D.patternKey(q.textHi)));
  assert.strictEqual(keys.size, 40, 'har pattern ek hi baar');
}
// Get jaisa haal: pehle bank se sawal chune, phir template hissa —
// template hissa bank wale pattern ko dobara nahi layega.
const bankPicked = [{ textHi: q39 }];
const rest = gen(['c9-rd18'], 20, 10, 7, bankPicked);
assert.strictEqual(rest.length, 20, 'bank ke baad bhi poore 20');
assert(!rest.some((q) => D.isNearDuplicate(q.textHi, q39)),
  'bank wala pattern template hisse me dobara nahi');

// 5. Class 3-9 ke saare chapter: 30 sawal poore, copy-paste joda 0.
let chapters = 0;
for (let cls = 3; cls <= 9; cls++) {
  for (const ch of chaptersForClass(cls)) {
    chapters++;
    const qs = gen([ch.id], 30, 15, 42);
    assert.strictEqual(qs.length, 30, `${ch.id} poore 30`);
    assert.strictEqual(qs.filter((q) => q.type === 'mcq').length, 15, `${ch.id} 15 MCQ`);
    assert.strictEqual(nearPairs(qs), 0, `${ch.id} copy-paste joda 0`);
  }
}
// 6. Class 10 bhi poora banta hai.
const c10 = gen(['rd10-01'], 50, 25, 42);
assert.strictEqual(c10.length, 50, 'Class 10 poore 50');
assert.strictEqual(nearPairs(c10), 0, 'Class 10 copy-paste joda 0');

console.log(`duplicate-pattern-test: PASS — 39-40 joda ruka, alag angle chala, ` +
  `Class 9 solid 40/40, Class 3-9 ke ${chapters} chapter 30/30, copy-paste joda 0`);
