// MJ 05 ke 4 point test (Manish 21 Dec raat, list dekh kar haan):
// 1 book ki language, 2 Class 5 ka level, 3 figure zabardasti nahi,
// 4 refill me figure type. Sirf MJ 05 — purani class me kuch nahi badla.
// Run: NODE_PATH=$PWD/node_modules node scripts/mj05-four-point-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const H = require(path.join(__dirname, '..', 'lib', 'hybrid.ts'));
const route = fs.readFileSync(
  path.join(__dirname, '..', 'app', 'api', 'hybrid', 'route.ts'), 'utf8');
const page = fs.readFileSync(
  path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');

// 1+2+3: MJ 05 niyam me teeno baatein saaf hon
const rule = H.MJ05_AI_RULE;
assert(rule.includes('Book ki language'), 'point 1: book ki language');
assert(rule.includes('Class 5 ka hai'), 'point 2: bachcha Class 5 ka');
assert(rule.includes('Advance aur Olympiad sab Class 5 ke hisaab se'),
  'point 2: Advance/Olympiad Class 5 ke hisaab se');
assert(rule.includes('Level dheere-dheere increase karne wala koi naya system nahi'),
  'point 2: level increase wala naya system nahi');
assert(rule.includes('Figure zabardasti nahi'), 'point 3: figure zabardasti nahi');
assert(rule.includes('Time and Work'), 'point 3: Time-Work me figure nahi');

// AI ko class label me saaf mile: MJ 05 (Class 5); niyam sirf MJ 05 par lage
assert(route.includes('"MJ 05 (Class 5)"'), 'AI ko MJ 05 (Class 5) label mile');
assert(route.includes('isMj05Class(body.className) ? `${MJ05_AI_RULE}'),
  'MJ05 niyam sirf MJ 05 class par lage');
assert(!route.includes('MJ05_AI_RULE}\n` : `'), 'niyam dusri class me na ghuse');

// 4: refill reference — MJ 05 me figure type jaye, dusri class me sirf text
const qs = [
  { textHi: 'आकृति में चाँदे से कोण नापिए।',
    figure: { kind: 'protractor', labels: ['50°', 'O'], values: [50] } },
  { textHi: 'राम ने 5 दिन में काम किया।' },
];
const mj = H.referenceTextsForRefill(qs, 'MJ 05');
assert(mj[0].includes('[Figure type: protractor'), 'refill me figure type jaye');
assert(mj[0].includes('50°') && mj[0].includes('values: 50'),
  'refill me figure naap/values jayein');
assert.strictEqual(mj[1], qs[1].textHi, 'bina figure wala sawal waisa hi');
for (const other of ['Class 6', 'Class 10', undefined]) {
  assert.deepStrictEqual(H.referenceTextsForRefill(qs, other),
    qs.map((q) => q.textHi), `purani class (${other}) me reference hu-ba-hu`);
}
// Dono refill raaste helper use karein; peeche wala refill sirf MJ 05 par
assert(page.includes('referenceTextsForRefill(chapterBank.slice(-20)'),
  'Get kami-bhar refill me figure type jaye');
assert(page.includes('isMj05Class(fresh.className) ? { referenceTexts:'),
  'peeche wala refill reference sirf MJ 05 par jaye');

// Purani class suraksha: naye figure type ab bhi MJ 05 ke bahar hatein
const gated = H.gateMj05Figures(
  [{ figure: { kind: 'protractor', values: [50] } },
   { figure: { kind: 'circle', labels: ['O'] } }], 'Class 10');
assert(!gated[0].figure && gated[1].figure,
  'purani class me chanda hata, purana figure raha');
assert(H.isMj05Class('MJ 05') && !H.isMj05Class('Class 5'),
  'MJ 05 pehchan sahi, aam Class 5 alag rahe');

console.log('mj05-four-point-test PASS');
