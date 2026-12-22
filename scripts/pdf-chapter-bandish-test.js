// PDF chapter bandish test (Manish 22 Dec 2026 raat, CL03):
// PDF lagaya, DPP me PDF se bahar ka sawal ban gaya. Niyam:
// teacher jis chapter/sub-topic me PDF/photo de, sawal sirf
// usi ke banein, PDF ke dayre se bahar ek bhi nahi — DPP aur
// Test Paper dono me, sab classes me.
// Run: NODE_PATH=$PWD/node_modules node scripts/pdf-chapter-bandish-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const B = require(path.join(__dirname, '..', 'lib', 'bankMatch.ts'));
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

const geo = { chapterId: 'c6-rd10', chapterName: 'Geometry' };
const qGeo = { chapterId: 'c6-rd10', topicId: 'c6-rd10-t1',
  hybridChapterName: 'Geometry', hybridSubTopicName: 'Line segments' };
const qOtherChapterLevel = { chapterId: 'photo-chapter:fractions',
  topicId: 'photo-chapter-topic:fractions',
  hybridChapterName: 'Fractions', hybridSubTopicName: '' };
const qOtherSameSub = { chapterId: 'c6-rd19', topicId: 'c6-rd19-t1',
  hybridChapterName: 'Geometrical Constructions',
  hybridSubTopicName: 'Line segments' };

// Poora chapter: usi chapter ka sawal haan, dusre chapter ka nahi —
// khaali sub-topic naam wala bhi nahi (purani ढीली shart wali galti).
assert.strictEqual(B.bankQuestionFitsSlice(qGeo, geo), true);
assert.strictEqual(B.bankQuestionFitsSlice(qOtherChapterLevel, geo), false);
assert.strictEqual(B.bankQuestionFitsSlice(qOtherSameSub, geo), false);

// Sub-topic chuna: sirf usi sub-topic ka, dusre sub-topic ka nahi.
const geoSub = { ...geo, subTopicId: 'c6-rd10-t1', subName: 'Line segments' };
assert.strictEqual(B.bankQuestionFitsSlice(qGeo, geoSub), true);
assert.strictEqual(B.bankQuestionFitsSlice(
  { ...qGeo, topicId: 'c6-rd10-t2', hybridSubTopicName: 'Parallel Lines' },
  geoSub), false);
assert.strictEqual(B.bankQuestionFitsSlice(qOtherSameSub, geoSub), false);

// Chapter naam akela sub-topic ("Patterns"): Symmetry bank sawal band.
const patterns = { chapterId: 'c5-11', chapterName: 'Patterns',
  subOnlyTopicId: 'c5-11-t2', subOnlyName: 'Patterns' };
assert.strictEqual(B.bankQuestionFitsSlice(
  { chapterId: 'c5-11', topicId: 'c5-11-t2',
    hybridChapterName: 'Patterns', hybridSubTopicName: 'Patterns' },
  patterns), true);
assert.strictEqual(B.bankQuestionFitsSlice(
  { chapterId: 'c5-11', topicId: 'c5-11-t1',
    hybridChapterName: 'Patterns', hybridSubTopicName: 'Symmetry' },
  patterns), false);

// Sub-topic khud chapter ho (Basic Geometry me Symmetry): bank
// sawal teacher chapter naam se juda hai, woh chalega.
assert.strictEqual(B.bankQuestionFitsSlice(
  { chapterId: 'c5-11', topicId: 'c5-11-t1',
    hybridChapterName: 'Basic Geometry', hybridSubTopicName: 'Symmetry' },
  { chapterId: 'c5-11', chapterName: 'Basic Geometry',
    subTopicId: 'c5-11-t1', subName: 'Symmetry' }), true);

// Page: PDF diya hissa template se nahi bharega, bank chunav pakka.
const page = read('app/page.tsx');
assert.ok(page.includes('bankQuestionFitsSlice(q, {'),
  'bank chunav pakki bandish se');
assert.ok(page.includes('if (need > 0 && !pdfBacked'),
  'PDF hisse me template band');
assert.ok(page.includes('if (missing > 0 && !deficit.pdfBacked'),
  'kami bharne me bhi PDF hisse me template band');
assert.ok(!page.includes('normName(sub?.subName ?? "")'),
  'purani dheeli shart gayi');

// Teaching: chapter chune bina PDF/photo nahi jayega.
const teaching = read('components/TeachingSection.tsx');
assert.strictEqual((teaching.match(/Chapter chune bina/g) ?? []).length, 2,
  'photo aur PDF dono par chapter chunav pakka');

// AI: PDF dayra prompt + checker dono me.
const route = read('app/api/hybrid/route.ts');
assert.ok(route.includes('PDF/page के दायरे से बाहर का सवाल बिल्कुल नहीं'),
  'PDF banane wale prompt me dayra pakka');
assert.ok(route.includes('wahi PDF ka dayra hai'),
  'checker reference dayre se bahar wala fail karega');
assert.ok(route.includes('referenceTexts: body.referenceTexts'),
  'checker ko reference milta hai');

console.log('PDF chapter bandish: dusre chapter/PDF-bahar sawal band — sab pass');
