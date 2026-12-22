// Custom class test (Manish 20 Dec 2026 19:29): teacher khud naam likh
// kar nayi class banaye (Class 11 / Olympiad Batch), system us class ke
// liye poora ready — Teaching/Get/bank/numbering alag, paper par wahi
// naam, class hatane par sirf usi ka record mite.
// Run: NODE_PATH=$PWD/node_modules node scripts/custom-class-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');

// localStorage nakal (browser wala record)
const store = new Map();
global.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

const C = require(path.join(__dirname, '..', 'lib', 'customClasses.ts'));
const P = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));
const S = require(path.join(__dirname, '..', 'lib', 'session.ts'));
const H = require(path.join(__dirname, '..', 'lib', 'hybrid.ts'));

// 1. "Class 11" banao — andar alag pehchan, naam teacher ka likha.
const c11 = C.createCustomClass('  Class   11 ');
assert.ok(c11 && c11.id >= 101 && c11.name === 'Class 11', 'Class 11 bani');
assert.strictEqual(C.classDisplayName(c11.id, C.loadCustomClasses()), 'Class 11');
assert.strictEqual(C.classDisplayName(10, C.loadCustomClasses()), 'Class 10');
// Duplicate / purani class ka naam dobara nahi.
assert.strictEqual(C.createCustomClass('class 11'), null, 'duplicate roka');
assert.strictEqual(C.createCustomClass('Class 10'), null, 'Class 10 dobara nahi');
assert.strictEqual(C.createCustomClass(''), null, 'khaali naam nahi');
// Batch B point 16: bina level chune class nahi banegi.
assert.strictEqual(C.createCustomClass('Olympiad Batch'), null, 'bina level class nahi');
const batch = C.createCustomClass('Olympiad Batch', 10);
assert.ok(batch && batch.id !== c11.id, 'Olympiad Batch alag class');

// 2. Teaching record class-wise alag + session reset nayi class par bhi.
const teaching = {
  '10': [{ id: 'a', name: 'Real Numbers', status: 'ongoing',
    subs: [{ id: 'a1', name: 'HCF-LCM', status: 'ongoing' }] }],
  [String(c11.id)]: [{ id: 'b', name: 'Sets', status: 'ongoing',
    subs: [{ id: 'b1', name: 'Venn Diagram', status: 'completed' }] }],
};
const reset = S.resetTeachingStatuses(teaching);
assert.strictEqual(reset[String(c11.id)][0].name, 'Sets', 'reset par naam bacha');
assert.strictEqual(reset[String(c11.id)][0].status, 'not_started', 'reset par status saaf');
assert.strictEqual(reset[String(c11.id)][0].subs[0].status, 'not_started');
assert.strictEqual(reset['10'][0].name, 'Real Numbers', 'Class 10 naam bacha');

// 3. Paper par teacher ka class naam — header, Answer Key, Test meta.
for (const name of ['Class 11', 'Olympiad Batch']) {
  const opts = { instituteName: 'Study Point Akbarnagar', paperNumber: 1,
    chapterName: 'Sets', chapterNumber: 1, classNo: c11.id, className: name };
  const { prominent, small } = P.headerParts('t', false, opts);
  assert.ok(small.join(' · ').includes(name), `header me ${name}`);
  assert.ok(!small.join(' · ').includes(String(c11.id)), 'andar wala number paper par nahi');
  assert.ok(P.answerKeyHeading('t', opts).includes(name), `answer key me ${name}`);
  assert.strictEqual(P.paperClassName(opts), name);
  console.log(name, ':', prominent, '|', small.join(' · '), '|', P.answerKeyHeading('t', opts));
}
// Bina className purana vyavhaar waisa hi.
assert.strictEqual(P.paperClassName({ classNo: 10 }), 'Class 10');

// 4. Hybrid sawal bank me nayi class ke naam/pehchan ke saath jude.
const q = H.draftToQuestion(
  { level: 'basic', type: 'solve', angle: 'direct',
    textHi: 'समुच्चय A में 5 अवयव हैं, B में 3 अवयव हैं। दोनों में कोई उभयनिष्ठ अवयव नहीं है, तो A ∪ B में कितने अवयव होंगे?',
    textEn: '', answer: '8', solutionHi: '5 + 3 = 8 अवयव।' },
  { classNo: c11.id, className: 'Class 11', chapterId: 'photo-chapter:sets',
    topicId: 'photo-chapter-topic:sets', chapterName: 'Sets',
    subTopicName: '', layer: 'bihar_board' }, 0);
assert.strictEqual(q.hybridClassNo, c11.id);
assert.strictEqual(q.hybridClassName, 'Class 11');
H.savePhotoRecord({ id: 'r1', classNo: c11.id, className: 'Class 11',
  chapterName: 'Sets', subTopicName: '', chapterId: q.chapterId,
  topicId: q.topicId, note: '', photoPath: 'x.jpg', createdAt: '' });
H.savePhotoRecord({ id: 'r2', classNo: 10, chapterName: 'Real Numbers',
  subTopicName: '', chapterId: 'rd10-01', topicId: 't', note: '',
  photoPath: 'y.jpg', createdAt: '' });

// 5. Class hatao — sirf wahi class/record, number dobara istemal nahi.
H.removePhotoRecordsForClass(c11.id);
assert.deepStrictEqual(H.loadPhotoRecords().map((r) => r.id), ['r2'],
  'sirf Class 11 ka photo record mita');
const afterDelete = C.deleteCustomClass(c11.id);
assert.deepStrictEqual(afterDelete.map((c) => c.name), ['Olympiad Batch']);
const c11Again = C.createCustomClass('Class 11');
assert.ok(c11Again && c11Again.id !== c11.id,
  'hatayi class ka andar wala number dobara nahi mila');

// 6. Source guard: Home par option, Teaching/Get selector me nayi
// class, numbering className ke saath, hatane par record saaf.
const page = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');
for (const needle of ['Nayi class banao', 'makeCustomClass', 'removeCustomClass',
  'allClassOptions', 'classNameOf(builderClass)', 'removePhotoRecordsForClass'])
  assert.ok(page.includes(needle), `page me ${needle}`);
const get = fs.readFileSync(path.join(__dirname, '..', 'components', 'GetPercentageSection.tsx'), 'utf8');
assert.ok(get.includes('classOptions.map'), 'Get selector me saari class');
const teach = fs.readFileSync(path.join(__dirname, '..', 'components', 'TeachingSection.tsx'), 'utf8');
assert.ok(teach.includes('clsLabel'), 'Teaching me class naam');

console.log('custom-class-test: sab pass');
