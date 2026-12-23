// 23 Dec 2026 raat user-bankar check ki 9 pareshani ka test:
// 1. Chapter dayra: Basic Geometrical Concepts me perimeter/area
//    nahi, Circles (Class 10) me dusre chapter ke sawal nahi.
// 2. MCQ form option (3q + 1 type) bekaar na bane.
// 3. Test Paper count me 75 button, DPP me 75/100 nahi.
// 4. Header "Teacher · Aniket Sir" space ke saath.
// 5. Sticky banner text kate nahi (truncate nahi).
// 6. Alias: "Basic Geometrical Ideas" se chapter mile, galat na mile.
// 8. Talk Me haan-baaki save: chhoti problem par bhi, jawab se pehle.
// 9. Devanagari webfont load ho.
// 7. Palette PNG encoder sahi PNG de aur RGB se chhota ho.
// Run: NODE_PATH=$PWD/node_modules node scripts/dayra-23dec-raat-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
const L = (f) => require(path.join(ROOT, 'lib', f));
const G = L('generator.ts');
const M = L('mcqOptions.ts');
const F = L('figureTemplates.ts');
const { matchTeachingTopic } = L('getPlan.ts');

function gen(id, cls, type, count, mcq, lang) {
  return G.generateQuestions({
    chapterIds: [id], bank: [], seed: 7,
    config: { count, mcqCount: mcq, includeMcq: true, language: lang,
      classNo: cls, distribution: { 1: 20, 2: 20, 3: 20, 4: 20, 5: 20 },
      paperType: type, testSubjectiveMarks: 80, testMarks: 100,
      testMinutes: 180 },
  }).questions.filter((q) => q.status === 'approved');
}

// --- 1. Dayra bandish seedhi jaanch ---
const draft = (hi, en) => ({ topicId: 'x', textHi: hi, textEn: en,
  answer: '1', solutionHi: 'x' });
assert(F.templateLeaksChapter(
  draft('बगीचे का परिमाप कितना है?', 'What is the perimeter of the garden?'),
  'Basic Geometrical Concepts', 'Point, Line and Line Segment'),
  'Basic Concepts me perimeter rukna chahiye');
assert(!F.templateLeaksChapter(
  draft('रेखाखंड AB के सिरे कौन-से हैं?', 'Which are the ends of segment AB?'),
  'Basic Geometrical Concepts', 'Point, Line and Line Segment'),
  'Basic Concepts ka apna sawal nahi rukna chahiye');
assert(F.templateLeaksChapter(
  draft('त्रिज्यखंड का क्षेत्रफल कितना है?', 'What is the area of the sector?'),
  'Circles', 'Tangent to a Circle'),
  'Circles me sector area rukna chahiye');
assert(F.templateLeaksChapter(
  draft('स्पर्श रेखा की लंबाई कितनी है?', 'What is the length of the tangent?'),
  'Circles', 'Chord Properties'),
  'Class 9 Circles (chord sub-topic) me tangent rukna chahiye');
assert(!F.templateLeaksChapter(
  draft('स्पर्श रेखा की लंबाई कितनी है?', 'What is the length of the tangent?'),
  'Circles', 'Tangent to a Circle'),
  'Class 10 Circles (tangent sub-topic) me tangent chalna chahiye');

// Asal paper: Class 6 Basic Concepts DPP me dayre-bahar 0
let qs = gen('c6-rd10', 6, 'dpp', 30, 10, 'en');
assert.strictEqual(qs.length, 30, 'C6 Basic Concepts DPP 30 banna chahiye');
assert.strictEqual(qs.filter((q) =>
  /perimeter|area of|fencing|pattern|symmetry/i.test(q.textEn || '')).length, 0,
  'C6 Basic Concepts me perimeter/area/pattern/symmetry nahi aana chahiye');
qs = gen('c6-rd10', 6, 'dpp', 30, 10, 'hi');
assert.strictEqual(qs.filter((q) =>
  /परिमाप|क्षेत्रफल|बाड़|पैटर्न|सममिति/.test(q.textHi)).length, 0,
  'C6 Basic Concepts Hindi me bhi dayre-bahar nahi aana chahiye');
// Class 10 Circles me dusre chapter ke sawal 0
qs = gen('rd10-08', 10, 'dpp', 30, 10, 'en');
assert.strictEqual(qs.length, 30, 'C10 Circles DPP 30 banna chahiye');
assert.strictEqual(qs.filter((q) =>
  /HCF|similar triangles|coordinate|quadratic|trigonometry/i
    .test(q.textEn || '')).length, 0,
  'C10 Circles me HCF/similar/coordinate/quadratic/trig nahi aana chahiye');
// Ginti: kamzor chapter bhi DPP 50 / Test 100 (Hindi) dein
for (const [id, cls, naam] of [['c6-rd18', 6, 'Tools'], ['c9-rd16', 9, 'Circles9'],
  ['c6-rd13', 6, 'Quadrilaterals'], ['c6-rd10', 6, 'Basic Concepts']]) {
  assert.strictEqual(gen(id, cls, 'dpp', 50, 15, 'hi').length, 50,
    `${naam} DPP 50 Hindi banna chahiye`);
  assert.strictEqual(gen(id, cls, 'test', 100, 50, 'hi').length, 100,
    `${naam} Test 100 Hindi banna chahiye`);
}
console.log('ok 1 dayra bandish + ginti');

// --- 2. MCQ form option ---
assert(M.optionProblem('3q + 3'), '3q + 3 na-mumkin roop rukna chahiye');
assert(M.mcqOptionsProblem(['3q + 1', '3q + 3', '4q + 3', '4q + 1'], '3q + 1'),
  'bekaar form set rukna chahiye');
assert(M.mcqOptionsProblem(['5q + 2', '5q + 1', '4q', '3q'], '5q + 2'),
  'gunank badla set rukna chahiye');
for (const ans of ['3q + 1', '2q + 1', '2q', '5q + 2']) {
  const dis = M.makeAnswerDistractors(ans);
  for (const d of dis) {
    const a = Number(ans.match(/^(\d+)q/)[1]);
    assert(new RegExp(`^${a}q( \\+ \\d+)?$`).test(d),
      `${ans} ka vikalp usi gunank ka ho, mila: ${d}`);
    const b = d.match(/\+ (\d+)$/);
    assert(!b || Number(b[1]) < a, `${d} me shesh gunank se chhota ho`);
  }
}
qs = gen('rd10-01', 10, 'dpp', 30, 30, 'en');
assert.strictEqual(qs.filter((q) =>
  /\b\dq\b|\dq \+/.test((q.optionsEn || q.options || []).join(' '))).length, 0,
  'Real Numbers paper me bekaar form option nahi aana chahiye');
console.log('ok 2 MCQ form option');

// --- 3,4,5. File jaanch: 75 button, header space, banner wrap ---
const getSection = fs.readFileSync(
  path.join(ROOT, 'components', 'GetPercentageSection.tsx'), 'utf8');
assert(/\[5,\s*10,\s*15,\s*20,\s*25,\s*30,\s*32,\s*40,\s*50,\s*75,\s*100\]/
  .test(getSection), 'count button list me 75 hona chahiye');
assert(/filter\(\(n\) => n <= maxCount\)/.test(getSection),
  'DPP me maxCount se 75/100 chhupna chahiye');
const page = fs.readFileSync(path.join(ROOT, 'app', 'page.tsx'), 'utf8');
assert(page.includes('} · Aniket Sir`'), 'header me "Teacher · Aniket Sir" space ho');
assert(!/manish/i.test(page.split('Aniket Sir')[0].slice(-200)),
  'header ke paas Manish ka naam nahi');
assert(!/ready-bar[^"]*truncate/.test(page) && page.includes('break-words'),
  'sticky banner text katna nahi chahiye (wrap ho)');
console.log('ok 3,4,5 count button + header + banner');

// --- 6. Alias ---
let m = matchTeachingTopic(6, 'Basic Geometrical Ideas');
assert(m && /Basic Geometrical Concepts/i.test(m.chapter.nameEn),
  `"Basic Geometrical Ideas" Class 6 me milna chahiye, mila: ${m && m.chapter.nameEn}`);
m = matchTeachingTopic(6, 'Basic Geometrical Tools');
assert(m && /Tools/i.test(m.chapter.nameEn), 'Tools apna chapter mile');
m = matchTeachingTopic(7, 'Congruence of Triangles');
assert(m && /^Congruence$/i.test(m.chapter.nameEn),
  `"Congruence of Triangles" Class 7 me milna chahiye, mila: ${m && m.chapter.nameEn}`);
m = matchTeachingTopic(6, 'Perimeter and Area');
assert(m && /Mensuration/i.test(m.chapter.nameEn),
  `"Perimeter and Area" Class 6 Mensuration mile, mila: ${m && m.chapter.nameEn}`);
console.log('ok 6 alias');

// --- 8. Talk Me haan-baaki ---
const chat = fs.readFileSync(
  path.join(ROOT, 'app', 'api', 'chat', 'route.ts'), 'utf8');
assert(/userText\.trim\(\)\.length >= 8/.test(chat),
  'chhoti problem (8+ akshar) par bhi haan-baaki save ho');
assert(chat.includes('summaryReady false ho tab bhi') || chat.includes('summaryReady chahe false ho'),
  'prompt me summary hamesha likhne ka niyam ho');
const fb = fs.readFileSync(
  path.join(ROOT, 'components', 'FeedbackAssistant.tsx'), 'utf8');
const saveAt = fb.indexOf('saveSummary(reply)');
const streamAt = fb.indexOf('streamReply');
assert(saveAt > 0 && (streamAt < 0 || saveAt < streamAt),
  'saveSummary streaming se pehle chale');
console.log('ok 8 Talk Me haan-baaki');

// --- 9. Devanagari font ---
const layout = fs.readFileSync(path.join(ROOT, 'app', 'layout.tsx'), 'utf8');
assert(layout.includes('Noto+Sans+Devanagari'),
  'layout me Devanagari webfont load ho');
const pdfSrc = fs.readFileSync(path.join(ROOT, 'lib', 'pdf.ts'), 'utf8');
assert(pdfSrc.includes('document.fonts.load'),
  'PDF se pehle Devanagari font ka intezaar ho');
console.log('ok 9 Devanagari font');

// --- 7. Palette PNG encoder ---
(async () => {
  const { encodePalettePng } = L('pdf.ts');
  const w = 200, h = 280;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const x = i % w, y = Math.floor(i / w);
    const ink = (y % 20 < 3 && x > 10 && x < 190) || (x % 50 === 0);
    rgba[i * 4] = ink ? 20 : 255;
    rgba[i * 4 + 1] = ink ? 20 : 255;
    rgba[i * 4 + 2] = ink ? 60 : 255;
    rgba[i * 4 + 3] = 255;
  }
  const png = await encodePalettePng(rgba, w, h);
  assert(png && png.length > 8, 'palette PNG banna chahiye');
  assert.deepStrictEqual([...png.slice(0, 8)],
    [137, 80, 78, 71, 13, 10, 26, 10], 'PNG signature sahi ho');
  // IHDR color type 3 (palette)
  assert.strictEqual(png[25], 3, 'palette color type ho');
  assert(png.length < w * h, `palette PNG chhota ho, mila ${png.length} byte`);
  console.log(`ok 7 palette PNG (${png.length} byte, ${w}x${h})`);
  console.log('dayra-23dec-raat-test: PASS');
})().catch((e) => { console.error(e); process.exit(1); });
