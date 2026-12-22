// History purana MJ 07 DPP English options (Manish photo 22 Dec 09:25):
// sawal 6 English, chaaro options lambe Hindi vaakya the. Karan:
// optionsEn khaali + shabd-anuvaad adhoora (ganana/sthan/rashi/sutra
// shabd hi nahi the) -> englishOptions null -> preview/PDF Hindi
// options par gir jata tha. Ab: vaakya-anuvaad, Hindi fallback band,
// History khulte/download par AI anuvaad record me save.
// Run: NODE_PATH=$PWD/node_modules node scripts/history-english-test.js
require('sucrase/dist/register').registerTS();
const path = require('path'); const fs = require('fs'); const assert = require('assert');
const M = require(path.join(__dirname, '..', 'lib', 'mcqOptions.ts'));
const { questionHtml, answerText } = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));
const DEVA = /[\u0900-\u097f]/;
const photoOptions = [
  'हानि की गणना में क्रय मूल्य के स्थान पर विक्रय मूल्य का भाग दिया है',
  'हानि की राशि गलत निकाली है',
  'प्रतिशत का सूत्र गलत लगाया है',
  'विक्रय मूल्य को क्रय मूल्य मान लिया है'];
const photoQ = { id: 'q6', type: 'mcq',
  textHi: 'एक विद्यार्थी ने हानि प्रतिशत निकाला। गलती कहाँ है?',
  textEn: 'A student calculated loss percentage on an article costing Rs 15000 and sold for Rs 13500 as (1500/13500) × 100 = 11.11%. Where is the mistake?',
  options: photoOptions, answer: photoOptions[0] };
const en = M.englishOptions(photoQ);
assert(en && en.length === 4 && en.every((o) => !DEVA.test(o)), 'photo options English: ' + en);
assert(en[0].includes('selling price instead of the cost price'), en[0]);
assert(M.questionEnglishReady(photoQ), 'photo sawal English-ready');
// Sab classes + History purana DPP: preview/PDF html me Hindi ek bhi nahi
for (const cls of [3, 5, 7, 10, 101, 102]) {
  const html = questionHtml(photoQ, 5, false, { language: 'en', classNo: cls });
  assert(!DEVA.test(html), `class ${cls} PDF me Hindi nahi: ${html.slice(0, 200)}`);
}
// Anuvaad na bane wala option: Hindi fallback kabhi nahi chhapega
const hardQ = { ...photoQ, options: ['कोई अजनबी शब्द समूह', '13', '14', '15'] };
assert(!M.questionEnglishReady(hardQ), 'hard sawal ready nahi');
const hardHtml = questionHtml(hardQ, 0, false, { language: 'en', classNo: 102 });
assert(!DEVA.test(hardHtml), 'hard PDF me Hindi fallback nahi');
// Hindi paper pehle jaisa
assert(DEVA.test(questionHtml(photoQ, 5, false, { language: 'hi' })), 'Hindi paper Hindi');
// Answer key English: subjective Hindi jawab bhi English/placeholder
assert(!DEVA.test(answerText({ type: 'solve', answer: 'हानि की राशि गलत निकाली है' }, true)));
// Page/API rasta bandha hai: History ensure + translate mode + record save
const page = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');
assert(page.includes('ensureEnglishQuestions'), 'page ensure hai');
assert(page.includes('mode: "translate"'), 'AI anuvaad bulata hai');
assert(page.includes('language: printDpp.config.language'), 'History preview DPP language');
const route = fs.readFileSync(path.join(__dirname, '..', 'app', 'api', 'hybrid', 'route.ts'), 'utf8');
assert(route.includes('body.mode === "translate"'), 'translate mode hai');
const print = fs.readFileSync(path.join(__dirname, '..', 'components', 'PrintPaper.tsx'), 'utf8');
assert(!print.includes('englishOptions(q) ?? q.options'), 'preview Hindi fallback band');
const pdf = fs.readFileSync(path.join(__dirname, '..', 'lib', 'pdf.ts'), 'utf8');
assert(!pdf.includes('englishOptions(q) ?? q.options'), 'PDF Hindi fallback band');
console.log('history-english-test: PASS');
