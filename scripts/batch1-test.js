// Batch 1 fix test (22 Dec 2026 audit, Problem 1/41/42/43/21/16/38/44
// + chapter Not Started naya feature):
// 1) Galat/khaali chapter par dusre chapter ke sawal band, saaf galti.
// 2) PDF compress:true — halka PDF, print quality/Devanagari wahi.
// 3) Naya teacher: chapter na ho to Get me saaf rasta + button.
// 4) Class badalne par upar ka naam bhi badle.
// 5) Level % chhupa na rahe.
// 6) Answer Key-DPP jod pakka, key ke baad DPP button zinda.
// 7) Test Paper heading/time sahi (60 bhara to 60).
// 8) Chapter status me Not Started (purana data na toote).
// Run: NODE_PATH=$PWD/node_modules node scripts/batch1-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { generateQuestions } = require(path.join(__dirname, '..', 'lib', 'generator.ts'));
const { DEFAULT_CONFIG } = require(path.join(__dirname, '..', 'lib', 'types.ts'));
const P = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));
const { resetTeachingStatuses } = require(path.join(__dirname, '..', 'lib', 'session.ts'));
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const page = read('app/page.tsx');
const get = read('components/GetPercentageSection.tsx');
const teaching = read('components/TeachingSection.tsx');
const pdfSrc = read('lib/pdf.ts');
const route = read('app/api/generate/route.ts');
const gen = read('lib/generator.ts');

const cfg = { ...DEFAULT_CONFIG, count: 10 };
// 1) Khaali chapter: sawal ek bhi nahi, saaf galti.
let r = generateQuestions({ chapterIds: [], config: cfg, bank: [] });
assert.strictEqual(r.questions.length, 0, 'khaali chapter par sawal ban gaye');
assert.ok(r.error && /No chapter was chosen/.test(r.error), 'khaali chapter galti saaf nahi');
// Galat chapter id: dusre chapter ke sawal bilkul nahi.
r = generateQuestions({ chapterIds: ['galat-chapter-xyz'], config: cfg, bank: [] });
assert.strictEqual(r.questions.length, 0, 'galat chapter par dusre chapter ke sawal aaye');
assert.ok(/not found/.test(r.error), 'galat chapter galti saaf nahi');
// Ek sahi + ek galat: phir bhi DPP nahi (aadha sahi nahi chalega).
r = generateQuestions({ chapterIds: ['rd10-01', 'galat-xyz'], config: cfg, bank: [] });
assert.strictEqual(r.questions.length, 0, 'sahi+galat mix par DPP ban gaya');
// Galat sub-topic: poore chapter ke sawal nahi diye jayenge.
r = generateQuestions({ chapterIds: ['rd10-01'], topicIds: ['dusra-topic-xyz'], config: cfg, bank: [] });
assert.strictEqual(r.questions.length, 0, 'galat sub-topic par chapter ke sawal aaye');
assert.ok(/sub-topic was not found/.test(r.error), 'galat sub-topic galti saaf nahi');
// Sahi chapter: sawal banein, sab usi chapter ke.
r = generateQuestions({ chapterIds: ['rd10-01'], config: cfg, bank: [], seed: 42 });
const approved = r.questions.filter((q) => q.status === 'approved');
assert.ok(approved.length > 0, 'sahi chapter par sawal nahi bane');
assert.ok(approved.every((q) => q.chapterId === 'rd10-01'),
  'sahi chapter ke DPP me dusre chapter ka sawal ghusa');
assert.ok(!gen.includes('chapters = DPP_CHAPTERS'), 'purana saare-chapter fallback reh gaya');
// API darwaza: galat/khaali chapter par 400.
assert.ok(route.includes('status: 400'), 'API galat chapter par 400 nahi deta');
assert.ok(page.includes('fatal: true'), 'client galti par dobara try karega');
// Get: standard class me chapter na mile to Generate par saaf mana.
assert.ok(get.includes('cls < 101 && !r.match && !hasPhotoChapter'),
  'Get me galat chapter band nahi');
assert.ok(!get.includes('chapter-fallback:'), 'sub-topic chapter-fallback reh gaya');
assert.ok(!page.includes('chapterPool'), 'dusre sub-topic ke bank sawal wala rasta reh gaya');

// 2) PDF halka: compress:true pakka, PNG wahi (quality/Devanagari).
assert.ok(pdfSrc.includes('compress: true'), 'jsPDF compress:true nahi hai');
assert.ok(pdfSrc.includes('toDataURL("image/png")'), 'PNG hata diya — print quality badlegi');

// 3) Naya teacher pehla kadam.
assert.ok(get.includes('First step: add your chapter in Teaching'), 'pehla kadam saaf nahi');
assert.ok(get.includes('Go to Teaching — add chapter first'), 'Teaching button nahi');
assert.ok(get.includes('{topics.length > 0 && (<>'), 'chapter na ho to baaki form chhupa nahi');

// 4) Upar ka naam class ke saath badle.
assert.ok(page.includes('classNameOf(selClass ?? builderClass)'), 'heading class se bandha nahi');
assert.ok(!read('lib/i18n.ts').includes('Class 10 Maths"'), 'static Class 10 naam reh gaya');

// 5) Level % chhupa na rahe: % bharte hi khule, band par kul dikhe.
assert.ok(get.includes('if ((n ?? 0) > 0) setOpenIds'), 'chapter % par chapter khulta nahi');
assert.ok(get.includes('/ 100%') && get.includes('r.pct > 0 && ('), 'band chapter par level kul nahi dikhta');

// 6) Answer Key-DPP jod pakka.
assert.ok(page.includes('dppId: dpp?.id, answerKey'), 'flow me DPP pehchan nahi');
assert.ok(page.includes('downloadPdf(true, flowDpp)'), 'overlay key usi DPP ki nahi');
assert.ok(page.includes('downloadPdf(false, flowDpp)'), 'key ke baad wahi DPP nahi');
assert.ok(page.includes('setLiveUrl("prepared-dpp", url)'), 'taiyaar DPP link alag malkiyat me nahi');
assert.ok(!page.includes('if (flowUrlRef.current) URL.revokeObjectURL'),
  'purana link-marna wala code reh gaya — DPP button murda hoga');
assert.ok(page.includes('lastMade.questions.length !== lastMade.dpp.questionIds.length'),
  'adhoore record par key band nahi');

// 7) Test Paper heading/time: 60 bhara to 60 hi chhape.
const parts = P.headerParts('x', false,
  { paperType: 'test', paperNumber: 1, classNo: 10, testMarks: 80, testMinutes: 60 });
assert.strictEqual(parts.prominent, 'Test Paper', `heading galat: ${parts.prominent}`);
const header = P.headerHtml('x', false,
  { paperType: 'test', paperNumber: 1, classNo: 10, testMarks: 80, testMinutes: 60 });
assert.ok(header.includes('Time: 60 minutes'), '60 bhara, paper par 60 nahi chhapa');
assert.ok(header.includes('Maximum Marks: 80'), 'kul marks galat chhapa');
assert.ok(header.includes('Test Paper'), 'paper par Test Paper heading nahi');
// Number box scroll-guard har jagah (60 -> 59 wala bug).
for (const [name, src] of [['Get', get], ['page', page]]) {
  const inputs = src.match(/<input type="number"[^>]*?(?:\/>|>)/gs) || [];
  const unguarded = inputs.filter((t) => !t.includes('onWheel'));
  assert.strictEqual(unguarded.length, 0, `${name}: ${unguarded.length} number box bina scroll-guard`);
}

// 8) Chapter Not Started: teen option, purana data surakshit.
assert.ok(teaching.includes('type TopicStatus = "not_started" | "ongoing" | "completed"'),
  'chapter ke teen status nahi');
assert.ok(teaching.includes('not_started: { en: "Not Started"'), 'Not Started option nahi');
const reset = resetTeachingStatuses({
  '10': [{ id: 'a', name: 'Real Numbers', status: 'ongoing',
    subs: [{ id: 's', name: 'HCF', status: 'completed' }] }],
  '101': [{ id: 'b', name: 'Angles', status: 'not_started', subs: [] }],
});
assert.strictEqual(reset['10'][0].status, 'not_started');
assert.strictEqual(reset['10'][0].name, 'Real Numbers', 'reset me naam mit gaya');
assert.strictEqual(reset['101'][0].status, 'not_started', 'purana Not Started data toota');

console.log('batch1-test: sab pass — galat chapter band, PDF halka, pehla kadam saaf,');
console.log('  naam class ke saath, level % dikhta hai, key-DPP jod pakka,');
console.log('  Test Paper 60=60, chapter Not Started ready.');
