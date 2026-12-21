// Data backup test (Manish order 21 Dec 2026):
// ek tap me poora data ek file me, wahi file wapas chadha kar data
// laana, galat file par kuch na badalna, restore me kuch na mitna.
// Run: NODE_PATH=$PWD/node_modules node scripts/backup-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const B = require(path.join(__dirname, '..', 'lib', 'backup.ts'));
const S = require(path.join(__dirname, '..', 'lib', 'teacherSync.ts'));

const fakeStorage = (initial = {}) => {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => map.has(k) ? map.get(k) : null,
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    dump: () => Object.fromEntries(map),
  };
};
const state = (bank, dpps = []) => JSON.stringify({
  progress: {}, bank, dpps, attempts: [], students: [], jobs: [],
});
const q = (id) => ({ id, status: 'approved', usedInDppIds: [], textHi: `sawal ${id}`, answer: '1' });

// Teacher ka phone wala poora record.
const phone = fakeStorage({
  'dpp-generator-state-v1': state([q('q1'), q('q2')],
    [{ id: 'd1', title: 'DPP 1', questionIds: ['q1'], createdAt: '2026-12-20',
       config: { classNo: 10, sessionId: 'initial' } }]),
  'dpp-teaching-my-topics-v1': JSON.stringify({
    '10': [{ id: 't1', name: 'REAL NUMBER', status: 'ongoing',
      subs: [{ id: 's1', name: 'HCF LCM', status: 'ongoing' }] }],
    '9': [{ id: 't2', name: 'Heron', status: 'completed', subs: [] }],
  }),
  'dpp-get-percentage-v7': JSON.stringify({ byClass: { '10': [] }, split: { mcq: 20, subjective: 20 } }),
  'dpp-session-v1': JSON.stringify({ id: 'initial', name: '2026-27' }),
  'dpp-custom-classes-v1': JSON.stringify({
    nextId: 102, classes: [{ id: 101, name: 'Olympiad Batch', createdAt: '' }],
  }),
  'dpp-hybrid-photo-records-v1': JSON.stringify([
    { id: 'p1', classNo: 10, chapterName: 'REAL NUMBER', subTopicName: '', photoPath: 'x.jpg' },
  ]),
  'dpp-teacher-settings': JSON.stringify({ qLang: 'hi', instituteName: 'Study Point Akbarnagar', homeCount: 40 }),
});

// Download: ek file, sahi naam, summary sahi.
const backup = B.createBackup(phone, Date.UTC(2026, 11, 21));
const fileText = JSON.stringify(backup);
assert.strictEqual(B.backupFileName(Date.UTC(2026, 11, 21)),
  'study-point-dpp-backup-2026-12-21.json', 'file ka naam saaf');
assert.deepStrictEqual(B.backupSummary(backup.snapshot),
  { questions: 2, dpps: 1, chapters: 2, classes: 1 }, 'summary hisaab sahi');
const parsed = B.parseBackup(fileText);
assert(parsed, 'apni backup file pehchani gayi');
assert.strictEqual(parsed.exportedAt, '2026-12-21T00:00:00.000Z');

// Naya phone (khaali) par restore: poora data wapas.
const newPhone = fakeStorage();
const restored = B.restoreBackup(newPhone, parsed, S.collectSnapshot(newPhone, 1000), 2000);
assert.deepStrictEqual(B.backupSummary(restored),
  { questions: 2, dpps: 1, chapters: 2, classes: 1 }, 'naye phone par poora data');
assert.strictEqual(JSON.parse(newPhone.getItem('dpp-session-v1')).name, '2026-27',
  'session wapas aaya');
assert.strictEqual(JSON.parse(newPhone.getItem('dpp-teacher-settings')).homeCount, 40,
  'settings wapas aayi');
assert.strictEqual(JSON.parse(newPhone.getItem('dpp-hybrid-photo-records-v1'))[0].id, 'p1',
  'photo/PDF record wapas aaya');

// Device par extra naya kaam ho to restore me mite nahi, jud jaye.
const busy = fakeStorage({
  'dpp-generator-state-v1': state([q('q3')]),
  'dpp-teaching-my-topics-v1': JSON.stringify({
    '10': [{ id: 't9', name: 'Polynomials', status: 'ongoing', subs: [] }],
  }),
});
const merged = B.restoreBackup(busy, parsed, S.collectSnapshot(busy, 3000), 4000);
const mergedBank = JSON.parse(merged.keys['dpp-generator-state-v1']).bank.map((x) => x.id).sort();
assert.deepStrictEqual(mergedBank, ['q1', 'q2', 'q3'], 'restore me kuch mita nahi');
assert.strictEqual(B.backupSummary(merged).chapters, 3, 'dono taraf ke chapter bache');

// Device par hataayi cheez file me ho to restore par wapas aaye
// (deletion-nishan restore ko roke nahi).
const deleted = fakeStorage({ 'dpp-teaching-my-topics-v1': JSON.stringify({ '10': [] }) });
const deletedSnap = S.collectSnapshot(deleted, 5000,
  { topics: ['t1'], subs: ['s1'], classes: [], questions: [], dpps: [], photoRecords: [] });
const backAgain = B.restoreBackup(deleted, parsed, deletedSnap, 6000);
const names = JSON.parse(backAgain.keys['dpp-teaching-my-topics-v1'])['10'].map((t) => t.name);
assert(names.includes('REAL NUMBER'), 'hataaya chapter backup se wapas aaya');

// Galat/kharab file: null, kuch nahi badlega.
assert.strictEqual(B.parseBackup('ye json nahi hai'), null, 'kharab text roka');
assert.strictEqual(B.parseBackup(JSON.stringify({ app: 'dusra', kind: 'teacher-backup', version: 1, snapshot: backup.snapshot })), null,
  'dusri app ki file roki');
assert.strictEqual(B.parseBackup(JSON.stringify({ ...backup, version: 99 })), null,
  'galat version roka');
const brokenInner = JSON.parse(fileText);
brokenInner.snapshot.keys['dpp-generator-state-v1'] = '{toota hua';
assert.strictEqual(B.parseBackup(JSON.stringify(brokenInner)), null,
  'andar toota record roka');
assert.strictEqual(B.parseBackup('x'.repeat(B.BACKUP_MAX_BYTES + 1)), null,
  'bahut badi file roki');

// Page niyam: button header me, bina login bhi, login system waisa hi.
const page = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');
assert(page.includes('Data download karo'), 'download button hai');
assert(page.includes('Data wapas lao'), 'restore button hai');
assert(page.includes('kuch mitega nahi'), 'restore se pehle saaf bataya jata hai');
assert(page.includes('Bina login bhi DPP chalega'), 'bina login DPP waisa hi');
assert(page.includes('Teacher login'), 'login system waisa hi');
assert(!/manishsir1221|nikhilkumar08058/.test(page), 'Manish ka email page par nahi');

console.log('backup-test: sab pass — ek file me poora data, restore me kuch mita nahi, galat file roki gayi');
