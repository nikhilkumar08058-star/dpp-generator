// Audit fix Batch B test: bandish, dayra, Answer Key, sawal quality.
// 3. Panchbhuj/shatbhuj jaise Hindi polygon naam dayre se bahar rukein.
// 4. Kami wale aakhri raste (deficit/last-resort) par bhi dayra check.
// 7. Answer Key: Hindi jawab Hindi, English jawab English, hal+galti data.
// 9. Sirf "Geometry" naam par bhi dayra; bank naam-milan exact.
// 12. English fragment sawal poora bane, toota fragment ruke.
// Run: NODE_PATH=$PWD/node_modules node scripts/audit-fix-batch-b-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
const S = require(path.join(ROOT, 'lib/sourceScope.ts'));
const B = require(path.join(ROOT, 'lib/bankMatch.ts'));
const Q = require(path.join(ROOT, 'lib/questionQuality.ts'));
const M = require(path.join(ROOT, 'lib/mcqOptions.ts'));
const P = require(path.join(ROOT, 'lib/pdf.ts'));
const H = require(path.join(ROOT, 'lib/hybrid.ts'));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const DEVA = /[\u0900-\u097f]/;

// ---- 3. Hindi polygon naam bandish --------------------------------
const segmentDayra = S.sourceScopeOf([
  'Geometry', 'Point, Line, Line Segment and Ray',
  'Measuring Line Segments',
  'Name the different line segments in each of the following figures',
]);
for (const q of [
  { textHi: 'पंचभुज की कितनी भुजाएँ होती हैं?', textEn: '' },
  { textHi: 'षट्भुज का नाम लिखिए।', textEn: '' },
  { textHi: 'सप्तभुज और अष्टभुज में क्या अंतर है?', textEn: '' },
  { textHi: 'Panchbhuj ki kitni bhujaein hoti hain?', textEn: 'How many sides does a pentagon have?' },
  { textHi: '5 भुजाओं वाली बंद आकृति का नाम क्या है?', textEn: 'Name of a closed figure with 5 sides?' },
]) {
  assert.ok(S.conceptsIn([q.textHi, q.textEn]).includes('polygon-name'),
    'polygon concept nahi pakda: ' + q.textHi);
  assert.strictEqual(S.questionOutOfScope(q, segmentDayra), true,
    'dayre bahar polygon sawal nahi ruka: ' + q.textHi);
}
// Polygon wala dayra ho to wahi sawal andar hai.
const polygonDayra = S.sourceScopeOf(['बहुभुज', 'पंचभुज षट्भुज']);
assert.strictEqual(S.questionOutOfScope(
  { textHi: 'पंचभुज की कितनी भुजाएँ होती हैं?', textEn: '' }, polygonDayra),
  false, 'polygon dayre me panchbhuj galti se ruka');
assert.strictEqual(S.questionOutOfScope(
  { textHi: 'त्रिभुज के तीनों कोणों का योग कितना होता है?', textEn: '' },
  polygonDayra), false, 'polygon dayre me tribhuj galti se ruka');
// Polygon aakriti ke roop me + rekhakhand ginna dayre ke andar hai.
assert.strictEqual(S.questionOutOfScope(
  { textHi: 'आकृति में षट्भुज की भुजाएँ रेखाखंड हैं। कुल कितने रेखाखंड हैं?',
    textEn: 'The sides of the hexagon in the figure are line segments. How many line segments are there in all?' },
  segmentDayra), false, 'segment ginna wala hexagon sawal galti se ruka');
console.log('3. Hindi/Roman/English polygon naam bandish pakki');

// ---- 9. Aam chapter naam ka dayra + bank naam-milan exact ---------
const geoDayra = S.sourceScopeOf(['Geometry']);
assert.ok(geoDayra.length >= 10, 'Geometry dayra khaali: ' + geoDayra);
assert.strictEqual(S.questionOutOfScope(
  { textHi: 'एक वस्तु पर 20% लाभ हुआ। क्रय मूल्य निकालिए।',
    textEn: 'Profit is 20%. Find the cost price.' }, geoDayra),
  true, 'Geometry dayre me laabh sawal ghus gaya');
assert.strictEqual(S.questionOutOfScope(
  { textHi: 'त्रिभुज के कोण 50° और 60° हैं। तीसरा कोण निकालिए।',
    textEn: 'Triangle angles are 50 and 60 degrees. Find the third angle.' },
  geoDayra), false, 'Geometry dayre me tribhuj galti se ruka');
// Khaas naam ho to chauda dayra tang dayre ko khole nahi.
assert.ok(!segmentDayra.includes('polygon-name')
  && !segmentDayra.includes('area'),
  'Geometry+segment me chauda dayra ghus gaya: ' + segmentDayra);
// Bank naam-milan: aadha naam mile to dusra chapter fit nahi.
assert.strictEqual(B.bankQuestionFitsSlice(
  { chapterId: 'photo-chapter:basic-geometry', topicId: 't1',
    hybridChapterName: 'Basic Geometry', hybridSubTopicName: 'Line segment' },
  { chapterId: 'photo-chapter:geometry', chapterName: 'Geometry',
    subName: 'Line segment' }),
  false, 'Geometry slice me Basic Geometry bank sawal fit ho gaya');
assert.strictEqual(B.bankQuestionFitsSlice(
  { chapterId: 'photo-chapter:geometry', topicId: 't2',
    hybridChapterName: 'Geometry', hybridSubTopicName: 'Measuring Line Segments' },
  { chapterId: 'photo-chapter:geometry', chapterName: 'Geometry',
    subName: 'Line segment' }),
  false, 'Line segment slice me Measuring wala sub-topic fit ho gaya');
// Ekvachan-bahuvachan aur kitab id wala milan pehle jaisa chalega.
assert.strictEqual(B.bankQuestionFitsSlice(
  { chapterId: 'x', topicId: 'y', hybridChapterName: 'Geometry',
    hybridSubTopicName: 'Line segment' },
  { chapterId: 'photo-chapter:geometry', chapterName: 'Geometry',
    subTopicId: 'photo-sub:line-segments', subName: 'Line segments' }),
  true, 'ekvachan-bahuvachan par bank bandish tooti');
assert.strictEqual(B.bankQuestionFitsSlice(
  { chapterId: 'c6-rd10', topicId: 'c6-rd10-t1',
    hybridChapterName: 'Purana Naam', hybridSubTopicName: 'Purana Sub' },
  { chapterId: 'c6-rd10', chapterName: 'Geometry',
    subTopicId: 'c6-rd10-t1', subName: 'Line segments' }),
  true, 'kitab id wala bank sawal galti se ruka');
console.log('9. Geometry dayra pakka, bank naam-milan exact');

// ---- 4. Deficit/last-resort raste par dayra check ------------------
// PDF-backed na ho, scopeConcepts na aaye — tab bhi dayra bane.
const deficitDayra = S.resolveScope({
  saved: undefined, names: ['Geometry', 'Line segment'],
  referenceTexts: ['रेखाखंड AB की लंबाई स्केल से नापिए।'],
});
assert.ok(deficitDayra.includes('line-segment'),
  'deficit dayra me segment nahi: ' + deficitDayra);
assert.strictEqual(S.questionOutOfScope(
  { textHi: 'पंचभुज की कितनी भुजाएँ होती हैं?', textEn: '' }, deficitDayra),
  true, 'deficit dayre me polygon ghus gaya');
// Naam aam ho to reference pattern hi tang dayra hai.
const refDayra = S.resolveScope({
  names: ['Geometry'],
  referenceTexts: ['रेखाखंड AB की लंबाई स्केल से नापिए।'],
});
assert.ok(refDayra.includes('line-segment') && !refDayra.includes('area'),
  'reference dayra tang nahi: ' + refDayra);
// Save kiya dayra sabse upar — aam naam use khole nahi.
const savedDayra = S.resolveScope({
  saved: ['line-segment'], names: ['Geometry'] });
assert.ok(!savedDayra.includes('area') && !savedDayra.includes('polygon-name'),
  'save kiya dayra chauda ho gaya: ' + savedDayra);
// AI draft dayra gate cleanDraft me hi.
const cubeDraft = {
  level: 'basic', type: 'solve', angle: 'direct',
  textHi: 'एक घन की भुजा 10 सेमी है। उसका आयतन निकालिए।',
  textEn: 'Volume of cube side 10 cm.',
  answer: '1000 घन सेमी',
  solutionHi: 'आयतन = भुजा × भुजा × भुजा = 10 × 10 × 10 = 1000 घन सेमी।',
  solutionEn: 'Volume = side × side × side = 10 × 10 × 10 = 1000 cubic cm.',
};
assert.strictEqual(H.cleanDraft(cubeDraft, 5, segmentDayra), null,
  'dayre bahar AI draft cleanDraft se pass ho gaya');
const cubeOk = H.cleanDraft(cubeDraft, 5, geoDayra.concat('volume', 'cube-cuboid'));
assert.ok(cubeOk, 'dayre andar AI draft galti se ruka');
// Aakhiri gate helper.
assert.strictEqual(S.filterByScope([
  { textHi: 'पंचभुज की कितनी भुजाएँ होती हैं?' },
  { textHi: 'रेखाखंड AB की लंबाई कितनी है?' },
], segmentDayra).length, 1, 'filterByScope bahar wala nahi rokta');
// Route raste bandhe hain (string saboot).
const hybridRoute = read('app/api/hybrid/route.ts');
for (const needle of ['resolveScope({', 'referenceTexts: body.referenceTexts',
  'filterByScope(', 'scopeConcepts)'])
  assert.ok(hybridRoute.includes(needle), 'hybrid route me nahi: ' + needle);
const generateRoute = read('app/api/generate/route.ts');
for (const needle of ['resolveScope({', 'questionOutOfScope(base, aiScope)'])
  assert.ok(generateRoute.includes(needle), 'generate route me nahi: ' + needle);
console.log('4. Deficit samet har AI raste par dayra check pakka');

// ---- 7. Answer Key bhasha + hal/galti data -------------------------
assert.strictEqual(M.englishOptionText('√2 अपरिमेय है'), '√2 is irrational');
assert.strictEqual(M.repairEnglishAnswer('√2 irrational is'), '√2 is irrational');
assert.strictEqual(M.repairEnglishAnswer('The answer 5 is'), null,
  'toota English jawab pass ho gaya');
const irrQ = { id: 'q1', type: 'solve', topicId: 'ch01-irrational',
  textHi: 'सिद्ध कीजिए कि √2 अपरिमेय है।',
  textEn: 'Prove that √2 is irrational.',
  answer: '√2 अपरिमेय है', answerEn: '√2 irrational is',
  solutionHi: 'विरोधाभास से: मान लीजिए √2 = a/b सह-अभाज्य है, फिर दोनों a और b सम आते हैं, इसलिए √2 अपरिमेय है।',
  solutionEn: 'By contradiction: suppose √2 = a/b in lowest terms; then both a and b are even, so √2 is irrational.' };
assert.strictEqual(P.answerText(irrQ, true), '√2 is irrational',
  'English key me aadha-English jawab: ' + P.answerText(irrQ, true));
assert.strictEqual(P.answerText(
  { ...irrQ, answer: '√2 irrational is', answerEn: undefined }, false),
  '√2 अपरिमेय है', 'Hindi key me aadha-English jawab: '
  + P.answerText({ ...irrQ, answer: '√2 irrational is' }, false));
assert.ok(!DEVA.test(P.answerText(irrQ, true)), 'English key me Hindi');
const entriesHi = P.answerKeyEntries([irrQ], false, false);
const entriesEn = P.answerKeyEntries([irrQ], true, false);
assert.ok(entriesHi[0].solution.includes('विरोधाभास')
  && entriesHi[0].mistake.includes('आम गलती'),
  'Hindi hal/galti data taiyaar nahi');
assert.ok(entriesEn[0].solution.includes('contradiction')
  && entriesEn[0].mistake.includes('Common mistake')
  && !DEVA.test(entriesEn[0].solution + entriesEn[0].mistake),
  'English hal/galti data taiyaar nahi');
// Concept wali galti sab classes ke liye (topic list se bahar bhi).
const polyQ = { ...irrQ, id: 'q2', topicId: 'photo-sub:polygon',
  textHi: 'पंचभुज की कितनी भुजाएँ होती हैं?', answer: '5 भुजाएँ',
  answerEn: '5 sides', solutionHi: 'पंचभुज में पाँच भुजाएँ होती हैं।',
  solutionEn: 'A pentagon has five sides.' };
assert.ok(P.answerKeyEntries([polyQ], false)[0].mistake.includes('भुजाएँ गिन'),
  'concept wali aam galti nahi mili');
// Detail key ek page hisaab: chhota paper fit, 100 lambe nahi.
const ten = Array.from({ length: 10 }, (_, i) => ({ ...irrQ, id: 'q' + i }));
assert.strictEqual(P.answerKeyDetailFits(ten, false, false), true,
  '10 sawal detail key ek page fit nahi');
const hundred = Array.from({ length: 100 }, (_, i) => ({ ...irrQ, id: 'h' + i }));
assert.strictEqual(P.answerKeyDetailFits(hundred, false, false), false,
  '100 sawal detail key fit bol diya — imaandaar hisaab nahi');
// Plain key pehle jaisi (sirf jawab), detail key me hal+galti.
const plainHtml = P.answerKeyGridHtml(ten, P.answerKeyLayout(ten), false, false);
assert.ok(!plainHtml.includes('आम गलती'), 'plain key me galti ghus gayi');
const detailHtml = P.answerKeyGridHtml(ten,
  P.answerKeyLayout(ten, false, false, true), false, false, true);
assert.ok(detailHtml.includes('आम गलती') && detailHtml.includes('विरोधाभास'),
  'detail key me hal/galti nahi');
console.log('7. Answer Key bhasha pakki, hal+galti data taiyaar, ek page hisaab imaandaar');

// ---- 12. English fragment poora sawal ------------------------------
assert.strictEqual(Q.completeEnglishQuestion('Volume of cube side 10 cm.'),
  'Find the volume of a cube with side 10 cm.');
assert.strictEqual(Q.completeEnglishQuestion('Area of circle radius 7 cm.'),
  'Find the area of a circle with radius 7 cm.');
assert.strictEqual(
  Q.completeEnglishQuestion('Square side 12 cm. Lines of symmetry and perimeter.'),
  'A square has side 12 cm. Find the lines of symmetry and perimeter.');
assert.strictEqual(P.cleanQuestionText('Volume of cube side 10 cm.'),
  'Find the volume of a cube with side 10 cm.',
  'preview/PDF me fragment chhapega');
assert.strictEqual(cubeOk.textEn, 'Find the volume of a cube with side 10 cm.',
  'AI draft record me fragment reh gaya: ' + cubeOk.textEn);
assert.strictEqual(cubeOk.solutionEn,
  'Volume = side × side × side = 10 × 10 × 10 = 1000 cubic cm.',
  'AI draft ka English hal save nahi hua');
// Toota/data-gayab fragment quality gate par ruke.
assert.ok(Q.englishFragmentProblem('Volume of cube side cm.'),
  'number gayab fragment pass ho gaya');
assert.ok(Q.englishFragmentProblem('The cube is kept on the table.'),
  'sirf-data wala vaakya pass ho gaya');
assert.ok(Q.questionQualityProblem({
  textHi: 'एक घन की भुजा 10 सेमी है। उसका आयतन निकालिए।',
  textEn: 'The cube is kept on the table.',
  answer: '1000 घन सेमी',
  solutionHi: 'आयतन = 10 × 10 × 10 = 1000 घन सेमी।',
}), 'quality gate fragment nahi rokta');
// Poora English sawal waisa hi rahe.
assert.strictEqual(
  Q.completeEnglishQuestion('Find the area of a square with side 5 cm.'),
  'Find the area of a square with side 5 cm.');
console.log('12. English fragment poora sawal banta hai, toota rukta hai');

console.log('audit-fix-batch-b-test: PASS (3, 4, 7, 9, 12)');
