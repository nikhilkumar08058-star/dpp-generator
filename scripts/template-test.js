// Template test (Manish 20 Dec 2026): default logo, naam sahi roop me,
// badi line me sirf teacher ka Teaching chapter naam + DPP number —
// book chapter naam ("Knowing Our Numbers") kabhi nahi; teacher naam
// na ho to sirf "DPP N".
// Run: NODE_PATH=$PWD/node_modules node scripts/template-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const P = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));

// Class 6 case, teacher ne Teaching me "Number System" likha hai.
const opts = { instituteName: 'Study point akbarnagar', paperNumber: 1,
  chapterName: 'Number System', chapterNumber: 1, classNo: 6 };
assert.strictEqual(P.headerInstituteName(opts), 'Study Point Akbarnagar');
assert.strictEqual(P.footerName(opts), 'Study Point Akbarnagar');
assert.strictEqual(P.watermarkText(opts), 'Study Point Akbarnagar');
assert.ok(P.effectiveLogoUrl(opts).startsWith('data:image/png;base64,'));
const { prominent, small } = P.headerParts(
  'Class 6 Maths — Knowing Our Numbers (Basic)', false, opts);
assert.strictEqual(prominent, 'Number System · DPP 1');
assert.ok(!prominent.includes('Knowing Our Numbers'));
assert.ok(small.join(' · ').includes('DPP No. 1'));
assert.ok(small.join(' · ').includes('Class 6'));
// Level aur sawal-ginti paper par kabhi nahi (Manish 20 Dec).
assert.ok(!small.join(' · ').includes('Level'));
assert.ok(!small.join(' · ').includes('Basic'));
assert.ok(!small.join(' · ').includes('Questions'));

// Teacher ka Teaching chapter naam nahi (Home one-tap): sirf "DPP N",
// book naam title/chapterLabel se bhi nahi aayega.
assert.strictEqual(P.headerParts('Knowing Our Numbers', false,
  { paperNumber: 1, classNo: 6, chapterLabel: 'Knowing Our Numbers' }).prominent,
  'DPP 1');
assert.strictEqual(P.answerKeyHeading('Knowing Our Numbers',
  { paperNumber: 1, classNo: 6, chapterLabel: 'Knowing Our Numbers' }),
  'Answer Key · DPP No. 1 · Class 6');

// Naam khaali ho tab bhi default logo + sahi naam.
assert.ok(P.effectiveLogoUrl({}).startsWith('data:image/png;base64,'));
assert.strictEqual(P.headerInstituteName({}), 'Study Point Akbarnagar');

// Dusra institute: apna logo lage, Study Point logo zabardasti nahi.
assert.strictEqual(P.effectiveLogoUrl({ instituteName: 'ABC Coaching' }), undefined);
assert.strictEqual(P.effectiveLogoUrl({ instituteName: 'ABC Coaching', logoDataUrl: 'data:x' }), 'data:x');
assert.strictEqual(P.headerInstituteName({ instituteName: 'ABC Coaching' }), 'ABC Coaching');

// Chapter number record ho to wahi, Test par chapter number nahi.
assert.strictEqual(P.headerParts('t', false,
  { chapterName: 'Real Numbers', chapterNumber: 2, paperNumber: 55 }).prominent,
  'Real Numbers · DPP 2');
assert.ok(!P.headerParts('t', false,
  { paperType: 'test', chapterName: 'Real Numbers', paperNumber: 3 }).prominent.includes('DPP 3'));
assert.strictEqual(P.answerKeyHeading('t', opts),
  'Answer Key · DPP No. 1 · Number System DPP 1 · Class 6');

console.log('template-test: sab pass');
console.log('prominent:', prominent);
console.log('small:', small.join(' · '));
