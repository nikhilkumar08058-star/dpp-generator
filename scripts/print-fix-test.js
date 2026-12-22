// Print fix test (Manish 21 Dec 2026 printed photo):
// 1) Hindi medium me Roman Hindi/English shabd Devanagari me badle.
// 2) Header upar: page ka upar kinara chhota (PAD_TOP) — pdf.ts me.
// 3) Watermark/footer pakka halka rang, rgba ghis wala nahi.
// Run: NODE_PATH=$PWD/node_modules node scripts/print-fix-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const fs = require('fs');
const P = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));

// Photo wala asal sawal.
const photoQ = 'दुकान पर — 19 cm bhuja wale ghan ka kul prishth kshetraphal nikaaliye. पूरा हल लिखिए।';
const fixed = P.hindiPaperText(photoQ);
assert.strictEqual(fixed,
  'दुकान पर — 19 सेमी भुजा वाले घन का कुल पृष्ठ क्षेत्रफल निकालिए. पूरा हल लिखिए।');
assert.ok(!/[A-Za-z]/.test(fixed), `Roman reh gaya: ${fixed}`);

// Naam/ikayi waisi hi rahe.
assert.strictEqual(P.hindiPaperText('HCF और LCM निकालिए, sin x का मान'),
  'HCF और LCM निकालिए, sin x का मान');

// questionHtml Hindi me Roman na chhape.
const q = { id: 't', type: 'mcq', textHi: photoQ,
  options: ['2166', '2168'], answer: '2166' };
const html = P.questionHtml(q, 0, false, { language: 'hi' });
assert.ok(!/bhuja|kshetraphal|nikaaliye/.test(html), 'PDF me Roman chhapa');
assert.ok(html.includes('भुजा वाले घन'), 'Devanagari sawal gayab');

// Source jaanch: header upar + PNG + pakke halke rang.
const src = fs.readFileSync(path.join(__dirname, '..', 'lib', 'pdf.ts'), 'utf8');
assert.ok(src.includes('const PAD_TOP = 20'), 'header minimum upar kinara nahi');
assert.ok(src.includes('const PAD_BOTTOM = 20'), 'footer minimum neeche kinara nahi');
assert.ok(src.includes('const FOOTER_BOTTOM = 20'), 'footer printer-safe kinara nahi');
assert.strictEqual(P.PAPER_MARGINS.contentLimit, 1067, 'page me sawal ki jagah kam hai');
// Header sikuda (Manish 21 Dec): naam-chapter beech space minimum,
// header line upar, sawal zyada. Kul header unchai pehle ~129px thi.
const hm = P.headerMetrics({});
const headerH = Math.max(hm.logo, hm.nameSize * hm.nameLineHeight + hm.namePadTop + hm.namePadBottom)
  + hm.prominentMargin + hm.prominentSize * 1.25 + hm.smallMargin
  + hm.smallSize * 1.2 + hm.ruleMarginTop + 1 + hm.ruleMarginBottom;
assert.ok(headerH <= 100, `header abhi bhi bada hai: ${headerH}px`);
assert.ok(hm.prominentMargin === 0 && hm.namePadTop === 0, 'naam-chapter beech space kam nahi');
assert.ok(src.includes('const limit = PAGE_CONTENT_LIMIT'), 'sawal footer tak nahi bhare');
assert.ok(src.includes('image/png'), 'PDF PNG nahi — JPEG background aayega');
assert.ok(!src.includes('image/jpeg'), 'JPEG reh gaya');
assert.ok(src.includes('#8fa5c4'), 'footer pakka halka rang nahi');
// Watermark minimum halka + patla (Manish 21 Dec): weight 900 mota
// nahi, 400 patla; rang ekdum halka rgba, par dikhe.
assert.ok(src.includes('rgba(96,128,175,0.14)'), 'watermark minimum halka rang nahi');
assert.ok(src.includes('fontWeight: 400'), 'watermark thickness kam nahi');
assert.ok(!src.includes('font-weight:900') && !src.includes('#dde6f2'),
  'mota/bhaari watermark reh gaya');
const pp = fs.readFileSync(path.join(__dirname, '..', 'components', 'PrintPaper.tsx'), 'utf8');
assert.ok(pp.includes('WATERMARK_STYLE'), 'preview watermark wahi halka roop nahi');
// Preview A4 sheet par hai (Batch B point 15): margin PAGE_SIZE
// se aata hai, jo pdf.ts ke PAD_TOP/PAD_BOTTOM (20px) se banta hai.
assert.ok(pp.includes('PAGE_SIZE.padTop') && pp.includes('PAGE_SIZE.padBottom'),
  'preview margin PDF jaisa minimum nahi');
assert.ok(src.includes('padTop: PAD_TOP') && src.includes('padBottom: PAD_BOTTOM'),
  'PAGE_SIZE margin PDF wala nahi');
assert.ok(!src.includes('rgba(30,64,120,0.055)'), 'ghis wala watermark rang reh gaya');

console.log('print-fix-test: sab pass');
