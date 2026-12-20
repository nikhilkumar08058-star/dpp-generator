// Preview + galti-batao + sawal-badlo test (Manish 20 Dec).
// Download se pehle preview, History se Dekho, galti feedback se team tak,
// sawal badlo par number wahi. Run: node scripts/preview-test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const page = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');

for (const s of [
  'Pehle DPP dekho — theek lage tab download karo',
  'previewBlock(lastMade.dpp, lastMade.questions, true)',
  'previewBlock(printDpp, printQuestions, false)',
  'Ye sawal badlo',
  'Galti batao — team sudhar degi',
  'Teacher (DPP galti)',
  'galti-report',
  'DPP dekho',
  'replaceQuestionInDpp',
  'sendGaltiReport',
]) assert(page.includes(s), `preview hissa: ${s}`);

// Download button preview ke upar bhi aur neeche bhi (Manish 20 Dec
// raat: lamba preview scroll karke button nahi mil raha tha/download
// click par nahi ho raha tha). PDF preview khulte hi peeche taiyaar
// hota hai, button seedha download link banta hai.
const previewAt = page.indexOf('previewBlock(lastMade.dpp');
const firstBtn = page.indexOf('lastMade.fallbackUrl && !lastMade.pdfError');
const lastBtn = page.lastIndexOf('lastMade.fallbackUrl && !lastMade.pdfError');
assert(firstBtn > 0 && firstBtn < previewAt && lastBtn > previewAt,
  'download button preview ke upar aur neeche dono');
assert(page.includes('pdfPrepareKeyRef') && page.includes('PDF taiyaar ho raha hai'),
  'PDF peeche taiyaar hone ka hissa hai');

console.log('preview-test: PASS (preview + upar/neeche download, PDF taiyaar, galti-batao, sawal-badlo)');
