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

// Preview download button se pehle aaye (download tab me).
const previewAt = page.indexOf('previewBlock(lastMade.dpp');
const downloadAt = page.indexOf('lastMade.fallbackUrl && !lastMade.pdfError');
assert(previewAt > 0 && downloadAt > previewAt, 'preview pehle, download baad me');

console.log('preview-test: PASS (preview pehle, galti-batao, sawal-badlo, History Dekho)');
