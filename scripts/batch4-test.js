// Batch 4 fix test (22 Dec 2026 audit, Problem 21-28, 30-32, 34,
// 37, 39, 40 + Install ek jagah + interface bhasha ek chunav):
// phone/data suraksha. Asal server wala hissa api-smoke-test.js me
// hai; ye test hisaab/record wale niyam asal code chala kar jaanchta
// hai aur page ke bandish-wale hisse pakke karta hai.
// Run: NODE_PATH=$PWD/node_modules node scripts/batch4-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const L = (...p) => require(path.join(__dirname, '..', 'lib', ...p));
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const S = L('teacherSync.ts');
const B = L('backup.ts');
const P = L('pdf.ts');
const { safeSetItem } = L('store.ts');

const fakeStorage = (initial = {}) => {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    dump: () => Object.fromEntries(map),
  };
};
const state = (bank, dpps = []) => JSON.stringify({
  progress: {}, bank, dpps, attempts: [], students: [], jobs: [],
});
const q = (id) => ({ id, status: 'approved', usedInDppIds: [], textHi: `sawal ${id}`, answer: '1' });

// 39) File naam me level nahi
for (const [title, key, type] of [
  ['Class 10 Maths — Real Numbers (Basic)', false, 'dpp'],
  ['DPP No. 3 · Class 6 Maths — Number System (Teacher % plan)', false, 'dpp'],
  ['Class 9 Maths — Polynomials (Olympiad/IIT)', true, 'test'],
  ['Class 5 Maths (Mixed)', false, 'dpp'],
]) {
  const name = P.dppPdfFilename(title, key, type);
  assert.ok(!/basic|medium|moderate|advance|mixed|olympiad|teacher/i.test(name),
    `file naam me level nahi: ${name}`);
  assert.ok(name.endsWith('.pdf'), name);
}
assert.ok(P.dppPdfFilename('Real Numbers', true, 'test').startsWith('Test-Paper-Answer-Key-'));
console.log('39 file naam saaf:', P.dppPdfFilename('Class 10 Maths — Real Numbers (Basic)'));

// 32) Save fail saaf pata chale
const fullStorage = { setItem() { throw new Error('QuotaExceededError'); } };
assert.strictEqual(safeSetItem(fullStorage, 'k', 'v'), false, 'save fail = false');
assert.strictEqual(safeSetItem(fakeStorage(), 'k', 'v'), true, 'save ok = true');

// 31) Undo ke baad deletion-nishan hate — sync wapas layi cheez na mitaye
const teaching = (topics) => JSON.stringify({ '10': topics });
const topic = { id: 't1', name: 'Real Numbers', status: 'ongoing',
  subs: [{ id: 's1', name: 'HCF LCM', status: 'ongoing' }] };
const withTopic = S.collectSnapshot(fakeStorage({
  'dpp-teaching-my-topics-v1': teaching([topic]),
  'dpp-generator-state-v1': state([q('q1')]),
}), 1000);
const withoutTopic = S.collectSnapshot(fakeStorage({
  'dpp-teaching-my-topics-v1': teaching([]),
  'dpp-generator-state-v1': state([q('q1')]),
}), 2000);
let deletions = S.deletionsFromChange(withTopic, withoutTopic);
assert.ok(deletions.topics.includes('t1'), 'mitaya chapter nishan me');
const undone = S.collectSnapshot(fakeStorage({
  'dpp-teaching-my-topics-v1': teaching([topic]),
  'dpp-generator-state-v1': state([q('q1')]),
}), 3000, deletions);
deletions = S.deletionsFromChange(withoutTopic, undone);
assert.ok(!deletions.topics.includes('t1'), 'undo ke baad nishan hata');
assert.ok(!deletions.subs.includes('s1'), 'undo ke baad sub-topic nishan hata');
const undoMerged = S.mergeSnapshots(
  { ...withoutTopic, deletions }, undone);
assert.strictEqual(
  JSON.parse(undoMerged.keys['dpp-teaching-my-topics-v1'])['10'][0].name,
  'Real Numbers', 'undo wala chapter sync me bacha');

// 31) Do device ke Get plan: alag chapter ka % ek dusre ko na mitaye
const planA = S.collectSnapshot(fakeStorage({
  'dpp-get-percentage-v7': JSON.stringify({ byClass: { '10': {
    t1: { pct: 60 }, t2: { pct: null } } }, split: { mcq: 10, subjective: 20 } }),
}), 1000);
const planB = S.collectSnapshot(fakeStorage({
  'dpp-get-percentage-v7': JSON.stringify({ byClass: { '10': {
    t2: { pct: 40 } } }, split: { mcq: 10, subjective: 20 } }),
}), 2000);
const planMerged = JSON.parse(
  S.mergeSnapshots(planA, planB).keys['dpp-get-percentage-v7']);
assert.strictEqual(planMerged.byClass['10'].t1.pct, 60, 'pehle device ka chapter % bacha');
assert.strictEqual(planMerged.byClass['10'].t2.pct, 40, 'dusre device ka chapter % bacha');

// 31/32) Aadha apply fail ho to galti upar jaye, "ho gaya" na bole
const halfFull = fakeStorage();
const realSet = halfFull.setItem;
halfFull.setItem = (k, v) => {
  if (k === 'dpp-teacher-settings') throw new Error('QuotaExceededError');
  realSet(k, v);
};
assert.throws(
  () => S.applySnapshot(halfFull, S.collectSnapshot(fakeStorage({
    'dpp-teacher-settings': JSON.stringify({ qLang: 'hi' }),
    'dpp-session-v1': JSON.stringify({ id: 's', name: '' }),
  }), 1000)),
  /save nahi hue/, 'aadha apply fail = saaf galti');

// 32) Purana backup numbering peeche na kare: abhi ka session bacha
const current = fakeStorage({
  'dpp-session-v1': JSON.stringify({ id: 'session-new', name: '2027-28' }),
  'dpp-generator-state-v1': state([q('q9')], [
    { id: 'd9', title: 'DPP No. 5', questionIds: ['q9'], createdAt: '2027-01-01',
      config: { classNo: 10, sessionId: 'session-new', paperNumber: 5 } }]),
});
const oldBackup = B.createBackup(fakeStorage({
  'dpp-session-v1': JSON.stringify({ id: 'session-old', name: '2026-27' }),
  'dpp-generator-state-v1': state([q('q1')], [
    { id: 'd1', title: 'DPP No. 2', questionIds: ['q1'], createdAt: '2026-12-01',
      config: { classNo: 10, sessionId: 'session-old', paperNumber: 2 } }]),
}), 1000);
const restored = B.restoreBackup(current, oldBackup,
  S.collectSnapshot(current, 2000), 3000);
assert.strictEqual(JSON.parse(restored.keys['dpp-session-v1']).id, 'session-new',
  'purana backup session ulta nahi karega');
const restoredDpps = JSON.parse(restored.keys['dpp-generator-state-v1']).dpps;
assert.strictEqual(restoredDpps.length, 2, 'dono paper record me');
assert.strictEqual(Math.max(...restoredDpps.map((d) => d.config.paperNumber)), 5,
  'numbering 5 se aage, peeche nahi');

// 24) Interface bhasha + paper type settings sync me bachein
const setA = S.collectSnapshot(fakeStorage({
  'dpp-teacher-settings': JSON.stringify({ uiLang: 'wa', paperType: 'test', qLang: 'hi' }),
}), 1000);
const setB = S.collectSnapshot(fakeStorage({
  'dpp-teacher-settings': JSON.stringify({ qLang: 'en' }),
}), 2000);
const setMerged = JSON.parse(S.mergeSnapshots(setA, setB).keys['dpp-teacher-settings']);
assert.strictEqual(setMerged.uiLang, 'wa', 'bhasha pasand sync me bachi');
assert.strictEqual(setMerged.paperType, 'test', 'paper type sync me bacha');

// --- Page/component bandish ---
const page = read('app/page.tsx');
const get = read('components/GetPercentageSection.tsx');
const teachingSrc = read('components/TeachingSection.tsx');
const install = read('components/InstallApp.tsx');
const printPaper = read('components/PrintPaper.tsx');

// 22) Home par Test Paper naam + Get me marks saamne
assert.ok(page.includes('Make Test Paper (marks + time)'), 'Home par Test Paper naam');
assert.ok(page.includes('test-marks-section'), 'Home se marks section tak rasta');
assert.ok(get.includes('id="test-marks-section"'), 'marks section pehchan');
assert.ok(get.includes('choosePaperType'), 'Test chunte hi marks saamne');
assert.ok(get.indexOf('2. What do you want to make?')
  < get.indexOf('3. Your Teaching chapters'), 'paper type chapter se pehle (kadam 2)');
assert.ok(get.indexOf('test-marks-section')
  < get.indexOf('3. Your Teaching chapters'), 'marks section upar, dhoondhna na pade');
// 21) Get chhota: date/page optional band hisse me, kadam number saaf
assert.ok(get.includes('5. Date / pages (only if you want'), 'date/page optional');
for (const step of ['1. Class', '4. How many questions?'])
  assert.ok(get.includes(step), `kadam saaf: ${step}`);
// Teacher-command: box khaali, MCQ=1 fixed
assert.ok(get.includes('MCQ is always 1 mark (fixed)'), 'MCQ=1 fixed');
assert.ok(get.includes('EMPTY_ENTRY'), 'box khaali khulein');

// 23) Back/refresh + bina poochhe refresh nahi
assert.ok(page.includes('popstate'), 'back button pichla page');
assert.ok(page.includes('#tab=${tab}&class=${cls}'), 'refresh par wahi page/class');
assert.ok(page.includes('beforeunload'), 'aadha kaam par chetaavni');
assert.ok(!install.includes('dpp-version-refreshed'), 'khud refresh band');
assert.ok(install.includes('Naya version taiyaar hai'), 'update banner');
assert.ok(teachingSrc.includes('dpp-teaching-draft-'), 'aadha likha naam bacha rahe');

// 24) Bhasha pasand yaad + ek chunav
assert.ok(page.includes('dpp-ui-lang-v1'), 'bhasha pasand save');
assert.ok(page.includes('Screen language'), 'screen bhasha ek chunav');
assert.ok(page.includes('aria-pressed={lang === "en"}'), 'chuna hua saaf dikhe');

// 25) Mitane par pakka poochho + undo
assert.ok(teachingSrc.includes('confirmDelete'), 'mitane se pehle pakka poochho');
assert.ok(teachingSrc.includes('Undo — bring it back'), 'undo mile');
assert.ok(teachingSrc.includes('Yes, remove it'), 'haan-naa saaf');

// 26) History pehchan + Answer Key saaf
assert.ok(page.includes('historyMetaOf'), 'history pehchan line');
assert.ok(page.includes('DPP / Test Paper History'), 'history naam saaf');
assert.ok(page.includes('Answer Key — teacher only'), 'answer key saaf chetaavni');
assert.ok(page.includes('historyFilter'), 'DPP/Test filter');

// 27) Preview page ginti sach, Page 1 jhooth nahi
assert.ok(!printPaper.includes('· Page 1'), 'preview me jhootha Page 1 nahi');
assert.ok(page.includes('Exact PDF page count will show'), 'page ginti sach bole');

// 28) Ek teacher pakka, dusra email data na bigade
assert.ok(page.includes('dpp-sync-owner-v1'), 'record malik pehchan');
assert.ok(page.includes('records were NOT mixed'), 'dusra account data na milaye');
const db = read('lib/db.ts');
assert.ok(db.includes('Ye teacher account nahi hai'), 'dusra account sync nahi');

// 30) Logout chetaavni + device band option
assert.ok(page.includes('record stays OPEN on this device'), 'logout chetaavni saaf');
assert.ok(page.includes('Logout + close record on this device'), 'device band option');
assert.ok(page.includes('record was NOT removed from this device'),
  'sync fail par device se record nahi mitega');

// 32) Save/backup fail imaandaar
assert.ok(page.includes('Record could not be saved on this device'), 'save fail saaf');
assert.ok(page.includes('Data file download started'), 'backup jhootha ho-gaya nahi');
assert.ok(page.includes('seeing it there is the real proof'), 'Downloads me dekhna saboot');
assert.ok(get.includes('could not be saved on this device'), 'Get save fail saaf');
assert.ok(teachingSrc.includes('could not be saved on this device'),
  'Teaching save fail saaf');

// 37) Password reset form dikhe
assert.ok(page.includes('type=recovery'), 'reset link pehchan');
assert.ok(page.includes('authMode === "recovery") && ('), 'recovery form session ke saath bhi dikhe');
assert.ok(page.indexOf('onTeacherAuthChange')
  < page.indexOf('await acceptTeacher(await db.currentTeacherSession())'),
  'khabar sunne wala pehle, session baad me');

// Install ek jagah
assert.strictEqual((page.match(/<InstallApp/g) || []).length, 1, 'install ek jagah');
assert.ok(!read('app/layout.tsx').includes('<InstallApp'), 'layout me dusra install nahi');

// 34) Asal smoke test maujood
const smoke = read('scripts/api-smoke-test.js');
assert.ok(smoke.includes("'start'"), 'smoke asal server chalaye');
assert.ok(smoke.includes('cls <= 10'), 'smoke Class 3-10');
assert.ok(smoke.includes('approved.length, COUNT'), 'smoke asal number jaanche');

console.log('batch4 test pass: 21-28, 30-32, 34, 37, 39, 40 + Install ek jagah + bhasha chunav');
