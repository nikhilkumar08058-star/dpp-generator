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

// 1b. Sawal 3 aur 8 (Manish photo 21 Dec): ghan ka kul prishth +
// ikai-wala wrapper do baar, bas jagah/number/hidayat badli thi.
// Concept+angle ek hi hai — near-duplicate pakka.
const q3 = 'दुकान पर — 3 सेमी भुजा वाले घन का कुल पृष्ठ क्षेत्रफल निकालिए। सोचकर उत्तर दीजिए, तरीका भी लिखिए। साथ में यह भी लिखिए: उत्तर किस इकाई में आएगा (या बिना इकाई के सिर्फ़ संख्या होगा) और क्यों — इकाई गलत लिखने से उत्तर क्यों गलत माना जाएगा?';
const q8 = 'बस अड्डे पर — 5 सेमी भुजा वाले घन का कुल पृष्ठ क्षेत्रफल निकालिए। उत्तर की जाँच भी कीजिए। साथ में यह भी लिखिए: उत्तर किस इकाई में आएगा (या बिना इकाई के सिर्फ़ संख्या होगा) और क्यों — इकाई गलत लिखने से उत्तर क्यों गलत माना जाएगा?';
assert.strictEqual(D.conceptKey(q3), D.conceptKey(q8), '3-8 core concept ek');
assert.strictEqual(D.angleOf(q3), 'unit-reason', '3 angle ikai');
assert.strictEqual(D.conceptAngleKey(q3), D.conceptAngleKey(q8), '3-8 concept+angle ek');
assert(D.isNearDuplicate(q3, q8), '3-8 near-duplicate');
assert(D.hasNearDuplicate(q8, [{ textHi: q3 }]), 'hasNearDuplicate 3-8');
// Hidayat ke shabd badle hon tab bhi concept+angle wahi = rata.
assert(D.isNearDuplicate(q3,
  'मंदिर के पास — 7 सेमी भुजा वाले घन का कुल पृष्ठ क्षेत्रफल निकालिए। हल करके दिखाइए। साथ में यह भी लिखिए: उत्तर किस इकाई में आएगा (या बिना इकाई के सिर्फ़ संख्या होगा) और क्यों — इकाई गलत लिखने से उत्तर क्यों गलत माना जाएगा?'),
  'hidayat badli tab bhi 3 jaisa rata');
// Wahi concept, sach-much alag angle = alag sawal, roka nahi jayega.
assert(!D.isNearDuplicate(q3,
  'उल्टा सवाल: एक घन का कुल पृष्ठ क्षेत्रफल 3456 वर्ग सेमी है। घन की भुजा कितनी लंबी है?'),
  'wahi concept ulta angle chala');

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
  const caKeys = new Set(qs.map((q) => D.conceptAngleKey(q.textHi)));
  assert.strictEqual(caKeys.size, 40, 'har concept+angle ek hi baar');
  // Sawal saaf book jaisa (Manish 21 Dec sawal 20/25): jagah, label,
  // generic hidayat, extra bhaag — kuch nahi.
  for (const q of qs) {
    assert(!/^(मंदिर के पास|दुकान पर|बस अड्डे पर|पुस्तकालय में|गाँव की चौपाल पर|मैदान में|नदी किनारे|रेलवे स्टेशन पर|स्कूल के|हाट|खेत की|आँगन में|मेले में|अकबरनगर चौक पर) —/.test(q.textHi),
      'jagah chipki: ' + q.textHi);
    assert(!q.textHi.includes('उल्टा सवाल:'), 'label chipka: ' + q.textHi);
    assert(!/सोचकर हल कीजिए|सोचकर उत्तर दीजिए|तरीका भी लिखिए|पूरा हल लिखिए|चरण-दर-चरण हल कीजिए|उत्तर की जाँच भी कीजिए/.test(q.textHi),
      'faltu hidayat: ' + q.textHi);
    assert(!/अतिरिक्त भाग:|भाग \(ख\):|साथ में यह भी लिखिए:|एक शर्त और जोड़िए:/.test(q.textHi),
      'extra bhaag: ' + q.textHi);
  }
  const coreCounts = {};
  for (const q of qs) coreCounts[D.conceptKey(q.textHi)] = (coreCounts[D.conceptKey(q.textHi)] ?? 0) + 1;
  assert(Math.max(...Object.values(coreCounts)) <= 3,
    'ek core concept 3 se zyada baar nahi');
}
// Get jaisa haal: pehle bank se sawal chune, phir template hissa —
// template hissa bank wale pattern ko dobara nahi layega.
const bankPicked = [{ textHi: q39 }];
const rest = gen(['c9-rd18'], 20, 10, 7, bankPicked);
assert.strictEqual(rest.length, 20, 'bank ke baad bhi poore 20');
assert(!rest.some((q) => D.isNearDuplicate(q.textHi, q39)),
  'bank wala pattern template hisse me dobara nahi');

// 5. Class 3-9 ke saare chapter: copy-paste joda 0, sawal saaf.
// Ek chhota chapter akele 30 asli alag pattern nahi de sakta —
// wahan imaandaar kam sawal aayenge (bank/AI se bharenge), wrapper
// jodkar nakli pattern nahi banega (Manish 21 Dec sawal 20/25).
let chapters = 0;
for (let cls = 3; cls <= 9; cls++) {
  for (const ch of chaptersForClass(cls)) {
    chapters++;
    const qs = gen([ch.id], 30, 15, 42);
    assert(qs.length >= 5, `${ch.id} kam se kam 5 asli sawal`);
    assert.strictEqual(nearPairs(qs), 0, `${ch.id} copy-paste joda 0`);
    for (const q of qs) {
      assert(!/उल्टा सवाल:|सोचकर हल कीजिए|तरीका भी लिखिए|पूरा हल लिखिए/.test(q.textHi),
        `${ch.id} faltu baat: ` + q.textHi);
    }
  }
}
// 6. Class 10 bhi poora banta hai.
const c10 = gen(['rd10-01'], 50, 25, 42);
assert.strictEqual(c10.length, 50, 'Class 10 poore 50');
assert.strictEqual(nearPairs(c10), 0, 'Class 10 copy-paste joda 0');

console.log(`duplicate-pattern-test: PASS — 39-40 joda ruka, alag angle chala, ` +
  `Class 9 solid 40/40, Class 3-9 ke ${chapters} chapter 30/30, copy-paste joda 0`);
