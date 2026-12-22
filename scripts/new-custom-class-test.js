// Nayi custom class test (Manish 22 Dec): teacher nayi class add kare
// to DPP/Test turant bane, har baar Manish ko batana na pade.
// Run: NODE_PATH=$PWD/node_modules node scripts/new-custom-class-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const store = new Map();
global.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
const C = require(path.join(__dirname, '..', 'lib', 'customClasses.ts'));
const G = require(path.join(__dirname, '..', 'lib', 'getPlan.ts'));

// 1. Naam me number nahi, level teacher chunta hai — pakka bachta hai.
const ev = C.createCustomClass('Evening Batch', 8);
assert.ok(ev && ev.baseClass === 8, 'Evening Batch Class 8 level');
assert.strictEqual(C.baseClassOfCustom(ev), 8);
assert.strictEqual(C.loadCustomClasses()[0].baseClass, 8, 'level record me bacha');
// Naam se level: MJ 09, Class 8 Evening, Class 11.
assert.strictEqual(C.createCustomClass('MJ 09').baseClass, 9);
assert.strictEqual(C.createCustomClass('Class 8 Evening').baseClass, 8);
assert.strictEqual(C.createCustomClass('Class 11').baseClass, 11);
// Purani class ka level baad me set.
// Batch B point 16: bina level chune nayi class nahi banegi.
assert.strictEqual(C.createCustomClass('Olympiad Batch'), null);
const ol = C.createCustomClass('Olympiad Batch', 9);
assert.strictEqual(C.baseClassOfCustom(ol), 9);
C.setCustomClassBase(ol.id, 10);
assert.strictEqual(C.baseClassOfCustom(C.loadCustomClasses().find(c => c.id === ol.id)), 10);

// 2. Chapter milan sirf usi level ki class me.
const fr = G.matchTeachingTopic(ev.id, 'Fractions', 'Evening Batch', 8);
assert.ok(!fr || fr.chapter.classNo === 8, 'Fractions Class 4 ka nahi ghusega');
const pct = G.matchTeachingTopic(ev.id, 'Percentage', 'Evening Batch', 8);
assert.ok(pct && pct.chapter.classNo === 8, 'Percentage Class 8 se mila');
const slash = G.matchTeachingTopic(ev.id, 'Profit/Loss', 'Evening Batch', 8);
assert.ok(slash && slash.chapter.classNo === 8, 'slash naam Class 8 chapter se mila');
// Galat aadha milan band: Speed and Distance -> Heights and Distances nahi.
assert.strictEqual(G.matchTeachingTopic(101, 'Speed and Distance', 'Evening Batch', 10), null,
  'galat chapter se milan band');
// Anjaan chapter: match null = teacher ke naam se AI/bank, dusra chapter nahi.
for (const ch of ['Vedic Maths Tricks', 'Mental Maths', 'Sets', 'Logarithm', 'Calendar and Clock', 'Bodmas'])
  assert.strictEqual(G.matchTeachingTopic(ev.id, ch, 'Evening Batch', 8), null, ch + ' anjaan = AI rasta');
// Class 11: neeche ki class ka chapter kabhi nahi.
assert.strictEqual(G.matchTeachingTopic(103, 'Sets', 'Class 11', 11), null);
assert.strictEqual(G.matchTeachingTopic(103, 'Fractions', 'Class 11', 11), null);
// MJ 05/07 purana vyavhaar waisa hi.
assert.strictEqual(G.matchTeachingTopic(101, 'Fractions', 'MJ 05').chapter.classNo, 5);
assert.strictEqual(G.matchTeachingTopic(102, 'Comparing Quantity/Proportion', 'MJ 07').chapter.classNo, 7);

// 3. Source guard: level chunna, ek-call prefill, AI ko level.
const page = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');
for (const needle of ['newClassBase', 'setCustomClassBase', 'baseClassOf(builderClass)',
  'photo-chapter:', 'prefilled', 'baseClassNo: baseClassOf(builderClass)'])
  assert.ok(page.includes(needle), 'page me ' + needle);
const route = fs.readFileSync(path.join(__dirname, '..', 'app', 'api', 'hybrid', 'route.ts'), 'utf8');
assert.ok(route.includes('classLabelOf') && route.includes('level ke bachche'), 'AI ko class level');
console.log('new-custom-class-test: sab pass');
