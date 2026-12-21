// Teacher login sync test (Manish order 21 Dec 2026):
// bina login DPP khula, login par phone ka purana record server par,
// laptop par wahi record, dono taraf ka bank/topic bina khoye merge.
// Run: NODE_PATH=$PWD/node_modules node scripts/login-sync-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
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
const q = (id, status = 'approved', usedInDppIds = []) => ({
  id, status, usedInDppIds, textHi: `sawal ${id}`, answer: '1',
});

// Phone par purana saalo wala record; laptop khaali/naya.
const phone = fakeStorage({
  'dpp-generator-state-v1': state([q('phone-q', 'used', ['d1'])],
    [{ id: 'd1', title: 'DPP 1', questionIds: ['phone-q'], createdAt: '2026-12-20',
       config: { classNo: 10, sessionId: 'initial' } }]),
  'dpp-teaching-my-topics-v1': JSON.stringify({
    '10': [{ id: 't1', name: 'REAL NUMBER', status: 'ongoing',
      subs: [{ id: 's1', name: 'HCF LCM', status: 'ongoing' }] }],
  }),
  'dpp-session-v1': JSON.stringify({ id: 'initial', name: '2026-27' }),
  'dpp-custom-classes-v1': JSON.stringify({
    nextId: 102, classes: [{ id: 101, name: 'Olympiad Batch', createdAt: '' }],
  }),
  'dpp-hybrid-photo-records-v1': JSON.stringify([
    { id: 'p1', classNo: 10, chapterName: 'REAL NUMBER', subTopicName: '', photoPath: 'x.jpg' },
  ]),
  'dpp-teacher-settings': JSON.stringify({ qLang: 'hi', logoDataUrl: 'data:image/png;base64,abc', homeCount: 40 }),
});
const phoneSnap = S.collectSnapshot(phone, 1000);
assert(S.snapshotHasData(phoneSnap), 'phone record data wala hai');

// Fake server round-trip: JSON bankar gaya, laptop par parse+merge+apply.
const serverValue = JSON.stringify(phoneSnap);
const laptop = fakeStorage();
const laptopEmpty = S.collectSnapshot(laptop, 2000);
const downloaded = S.mergeSnapshots(laptopEmpty, S.parseSnapshot(serverValue));
S.applySnapshot(laptop, downloaded);
let laptopState = JSON.parse(laptop.getItem('dpp-generator-state-v1'));
assert.strictEqual(laptopState.bank[0].id, 'phone-q', 'phone ka bank laptop par aaya');
assert.strictEqual(JSON.parse(laptop.getItem('dpp-teaching-my-topics-v1'))['10'][0].name,
  'REAL NUMBER', 'Teaching chapter laptop par aaya');
assert.strictEqual(JSON.parse(laptop.getItem('dpp-custom-classes-v1')).classes[0].name,
  'Olympiad Batch', 'banayi class laptop par aayi');

// Laptop par naya sawal/topic, phone par bhi naya sawal — merge me dono bachein.
laptopState.bank.push(q('laptop-q'));
laptop.setItem('dpp-generator-state-v1', JSON.stringify(laptopState));
const laptopTeaching = JSON.parse(laptop.getItem('dpp-teaching-my-topics-v1'));
laptopTeaching['10'].push({ id: 't2', name: 'Polynomials', status: 'ongoing', subs: [] });
laptop.setItem('dpp-teaching-my-topics-v1', JSON.stringify(laptopTeaching));
const phoneState = JSON.parse(phone.getItem('dpp-generator-state-v1'));
phoneState.bank.push(q('phone-q2'));
phone.setItem('dpp-generator-state-v1', JSON.stringify(phoneState));
const merged = S.mergeSnapshots(
  S.collectSnapshot(phone, 3000),
  S.collectSnapshot(laptop, 4000),
);
const mergedState = JSON.parse(merged.keys['dpp-generator-state-v1']);
assert.deepStrictEqual(mergedState.bank.map((x) => x.id).sort(),
  ['laptop-q', 'phone-q', 'phone-q2'], 'dono device ke sawal bache');
const mergedTeaching = JSON.parse(merged.keys['dpp-teaching-my-topics-v1']);
assert.deepStrictEqual(mergedTeaching['10'].map((x) => x.name).sort(),
  ['Polynomials', 'REAL NUMBER'], 'dono device ke chapter bache');
assert.strictEqual(JSON.parse(merged.keys['dpp-teacher-settings']).logoDataUrl,
  'data:image/png;base64,abc', 'logo sync me bacha');

// Session reset naya ho to status/used-record purana wapas na aaye,
// par bank ke sawal aur Teaching naam bache rahen.
const beforeReset = S.collectSnapshot(phone, 5000);
const resetStorage = fakeStorage({
  ...phone.dump(),
  'dpp-generator-state-v1': state([q('phone-q', 'approved', [])],
    JSON.parse(phone.getItem('dpp-generator-state-v1')).dpps),
  'dpp-teaching-my-topics-v1': JSON.stringify({
    '10': [{ id: 't1', name: 'REAL NUMBER', status: 'not_started',
      subs: [{ id: 's1', name: 'HCF LCM', status: 'not_started' }] }],
  }),
  'dpp-session-v1': JSON.stringify({ id: 'session-new', name: '2027-28' }),
});
const afterReset = S.mergeSnapshots(beforeReset, S.collectSnapshot(resetStorage, 6000));
const resetState = JSON.parse(afterReset.keys['dpp-generator-state-v1']);
assert.strictEqual(resetState.bank.find((x) => x.id === 'phone-q').status, 'approved');
assert.deepStrictEqual(resetState.bank.find((x) => x.id === 'phone-q').usedInDppIds, [],
  'reset ke baad used record wapas nahi');
assert.strictEqual(JSON.parse(afterReset.keys['dpp-teaching-my-topics-v1'])['10'][0].status,
  'not_started', 'reset status bacha');
assert.strictEqual(JSON.parse(afterReset.keys['dpp-session-v1']).id, 'session-new');

// Hataayi cheez dusre device se wapas na aaye (tombstone).
const withTopic = S.collectSnapshot(phone, 7000);
const withoutTopicStorage = fakeStorage({ ...phone.dump(),
  'dpp-teaching-my-topics-v1': JSON.stringify({ '10': [] }) });
const withoutTopic = S.collectSnapshot(withoutTopicStorage, 8000,
  S.deletionsFromChange(withTopic, S.collectSnapshot(withoutTopicStorage, 8000)));
const deletionMerged = S.mergeSnapshots(withTopic, withoutTopic);
assert.strictEqual(JSON.parse(deletionMerged.keys['dpp-teaching-my-topics-v1'])['10'], undefined,
  'hataaya chapter sync par wapas nahi aaya');

// Custom class id takraye to dono class bachein, record id bhi badle.
const classA = fakeStorage({
  'dpp-custom-classes-v1': JSON.stringify({ nextId: 102,
    classes: [{ id: 101, name: 'Batch A', createdAt: '' }] }),
  'dpp-teaching-my-topics-v1': JSON.stringify({
    '101': [{ id: 'ta', name: 'Circle', status: 'ongoing', subs: [] }] }),
});
const classB = fakeStorage({
  'dpp-custom-classes-v1': JSON.stringify({ nextId: 102,
    classes: [{ id: 101, name: 'Batch B', createdAt: '' }] }),
  'dpp-teaching-my-topics-v1': JSON.stringify({
    '101': [{ id: 'tb', name: 'Triangle', status: 'ongoing', subs: [] }] }),
});
const classMerged = S.mergeSnapshots(
  S.collectSnapshot(classA, 9000), S.collectSnapshot(classB, 10000));
const mergedClasses = JSON.parse(classMerged.keys['dpp-custom-classes-v1']).classes;
assert.strictEqual(mergedClasses.length, 2, 'id takrane par dono class bachi');
assert.strictEqual(new Set(mergedClasses.map((c) => c.id)).size, 2, 'class id alag');
const classTeaching = JSON.parse(classMerged.keys['dpp-teaching-my-topics-v1']);
assert.strictEqual(Object.keys(classTeaching).length, 2, 'dono class ka Teaching alag bacha');

// Page/db niyam: login rok nahi, student option nahi, header wahi.
const page = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');
const db = fs.readFileSync(path.join(__dirname, '..', 'lib', 'db.ts'), 'utf8');
assert(page.includes('Teacher · Aniket Sir') || page.includes('Aniket Sir'),
  'header Teacher Aniket Sir waisa hi');
assert(page.includes('const access: "guest" | "pending" | "student" | "teacher" = "teacher";'),
  'bina login bhi teacher system khula');
assert(page.includes('Bina login bhi DPP chalega'), 'login rok nahi, saaf likha hai');
assert(!page.includes('authJoinCode') && !page.includes('join code daalo'),
  'student join-code option nahi');
assert(db.includes('teacher_sync_v1') && db.includes('app_settings'),
  'sync teacher-only server row me');
assert(db.includes('Ye teacher account nahi hai'), 'dusra account sync nahi karega');
assert(!/manishsir1221|nikhilkumar08058/.test(page), 'Manish ka email page par nahi');

console.log('login-sync-test: sab pass — phone record laptop par, merge me kuch khoya nahi, bina login DPP khula');
