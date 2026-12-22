// Bhinn + lambe options saaf chhapna (Manish photo 22 Dec 2026,
// sawal 6 aur sawal 13 — ek sawal ki galti nahi, jahan bhinn/lambe
// options aaye wahan thi): bhinn ki line ank ko na kaate, lambe
// options ek ke neeche ek, chhote options ek line me. Sab classes,
// Hindi-English dono — paper sirf PrintPaper (preview) aur
// questionHtml/mathHtml (PDF) se banta hai, dono yahi niyam.
// Run: NODE_PATH=$PWD/node_modules node scripts/bhinn-options-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const L = (...p) => require(path.join(__dirname, '..', 'lib', ...p));
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const P = L('pdf.ts');
const M = L('mathText.ts');
const { optionsStacked } = L('mcqOptions.ts');

// 1) Bhinn: line ke upar-neeche pakki jagah, ank kata na lage.
const frac = M.mathHtml('1500/13500');
assert.ok(frac.includes('padding:0 5px 3px'), 'bhinn upar ank ke neeche jagah');
assert.ok(frac.includes('padding:2px 5px 0'), 'bhinn neeche ank ke upar jagah');
assert.ok(frac.includes('inline-flex'), 'bhinn column roop');
assert.ok(frac.includes('>1500<') && frac.includes('>13500<'), 'dono ank saaf');

// 2) Lambe options stacked, chhote ek line me.
assert.strictEqual(optionsStacked([
  'divided by the selling price instead of the cost price',
  'calculated the amount of loss wrongly',
  'applied the percentage formula wrongly',
  'took the selling price as the cost price',
]), true, 'lambe English options ek ke neeche ek');
assert.strictEqual(optionsStacked(['7', '8', '6', '9']), false, 'chhote number ek line');
assert.strictEqual(optionsStacked(['20 percent', '25 percent', '10 percent', '15 percent']), false);
assert.strictEqual(optionsStacked([
  'हानि की गणना में क्रय मूल्य के स्थान पर विक्रय मूल्य का भाग दिया है',
  'हानि की राशि गलत निकाली है', 'प्रतिशत का सूत्र गलत लगाया है',
  'विक्रय मूल्य को क्रय मूल्य मान लिया है',
]), true, 'lambe Hindi options bhi ek ke neeche ek');

// 3) PDF questionHtml: photo wala sawal 6 jaisa sawal.
const q6 = {
  id: 'q6', type: 'mcq', status: 'approved', usedInDppIds: [],
  textHi: 'एक विद्यार्थी ने हानि प्रतिशत (1500/13500) × 100 = 11.11% निकाला। गलती कहाँ है?',
  textEn: 'A student calculated loss percentage on Rs 13500 as (1500/13500) × 100 = 11.11%. Where is the mistake?',
  options: [
    'हानि की गणना में क्रय मूल्य के स्थान पर विक्रय मूल्य का भाग दिया है',
    'हानि की राशि गलत निकाली है',
    'प्रतिशत का सूत्र गलत लगाया है',
    'विक्रय मूल्य को क्रय मूल्य मान लिया है',
  ],
  answer: 'हानि की गणना में क्रय मूल्य के स्थान पर विक्रय मूल्य का भाग दिया है',
};
for (const lang of ['en', 'hi']) {
  const html = P.questionHtml(q6, 5, false, { language: lang });
  const blocks = (html.match(/text-indent:-34px/g) || []).length;
  assert.strictEqual(blocks, 4, `${lang}: chaaro option apni line par`);
  assert.ok(html.includes('padding:0 5px 3px'), `${lang}: bhinn saaf`);
  assert.ok(!html.includes('margin-right:28px'), `${lang}: lambe option ek line me nahi behte`);
}
// Chhote options pehle jaise ek line me.
const qSmall = { ...q6, textEn: 'If 2x + 3 = 11 and 3y - 2 = 10, what is x + y?',
  textHi: 'यदि 2x + 3 = 11 और 3y - 2 = 10, तो x + y कितना है?',
  options: ['7', '8', '6', '9'], answer: '8' };
const smallHtml = P.questionHtml(qSmall, 4, false, { language: 'en' });
assert.ok(smallHtml.includes('margin-right:28px'), 'chhote options ek line me');
assert.ok(!smallHtml.includes('text-indent:-34px'), 'chhote options stacked nahi');

// 4) Preview (PrintPaper) bhi wahi niyam — code pakka.
const pp = read('components/PrintPaper.tsx');
assert.ok(pp.includes('optionsStacked(opts)'), 'preview lambe options stacked');
assert.ok(pp.includes('padding: "0 5px 3px"'), 'preview bhinn saaf');
assert.ok(pp.includes('textIndent: -34'), 'preview hanging indent');

console.log('bhinn-options-test: PASS');
