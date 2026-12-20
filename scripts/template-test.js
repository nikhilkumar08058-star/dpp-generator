// Template live-fix test (Manish screenshot 20 Dec 2026, Class 6):
// logo default, chapter DPP number hamesha, naam sahi roop me.
// Run: NODE_PATH=$PWD/node_modules node scripts/template-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const P = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));

// Screenshot wala case: naam chhote akshar me, logo upload nahi,
// chapterNumber record nahi, DPP No. 1, Class 6, 42 sawal.
const opts = { instituteName: 'Study point akbarnagar', paperNumber: 1,
  chapterName: 'Knowing Our Numbers', classNo: 6, levelLabel: 'Basic',
  questionCount: 42 };
assert.strictEqual(P.headerInstituteName(opts), 'Study Point Akbarnagar');
assert.strictEqual(P.footerName(opts), 'Study Point Akbarnagar');
assert.strictEqual(P.watermarkText(opts), 'Study Point Akbarnagar');
assert.ok(P.effectiveLogoUrl(opts).startsWith('data:image/png;base64,'));
const { prominent, small } = P.headerParts('Class 6 Maths', false, opts);
assert.strictEqual(prominent, 'Knowing Our Numbers · DPP 1');
assert.ok(small.join(' · ').includes('DPP No. 1'));
assert.ok(small.join(' · ').includes('Class 6'));
assert.ok(small.join(' · ').includes('42 Questions'));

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
  'Answer Key · DPP No. 1 · Knowing Our Numbers DPP 1 · Class 6');

console.log('template-test: sab pass');
console.log('prominent:', prominent);
console.log('small:', small.join(' · '));
