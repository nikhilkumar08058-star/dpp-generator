// Session reset test (Manish criteria 20 Dec 2026):
// reset par numbering/record/status saaf, Teaching naam + bank bache,
// naya DPP number 1 se aur ongoing chapter ka naam sahi.
// Run: NODE_PATH=$PWD/node_modules node scripts/session-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const S = require(path.join(__dirname, '..', 'lib', 'session.ts'));

// Purana session: Class 10 ke 55 DPP (Real Numbers DPP 2 tak), 3 Test,
// Class 9 ka 1 DPP — numbering class-wise alag.
const mkDpp = (id, cls, type, num, chapterName, chapterNumber, sessionId) => ({
  id, title: `Class ${cls}`, type: 'mixed', chapterIds: [], topicIds: [],
  questionIds: [`q-${id}`], scheduledFor: '2026-12-20', published: false,
  createdAt: '2026-12-20',
  config: { count: 30, includeMcq: false, layer: 'bihar_board', distribution: {},
    classNo: cls, paperType: type, paperNumber: num, chapterName, chapterNumber,
    sessionId, sessionName: sessionId ? '2026-27' : undefined },
});
const oldDpps = [
  mkDpp('d54', 10, 'dpp', 54, 'Real Numbers', 1),
  mkDpp('d55', 10, 'dpp', 55, 'Real Numbers', 2),
  mkDpp('t3', 10, 'test', 3),
  mkDpp('d9', 9, 'dpp', 7, 'Number Systems', 7),
];
const bank = [
  { id: 'q-d55', status: 'used', usedInDppIds: ['d55'], textHi: 'purana sawal' },
  { id: 'q-photo', status: 'approved', usedInDppIds: [], textHi: 'photo wala sawal' },
  { id: 'q-bad', status: 'quarantined', usedInDppIds: [], textHi: 'kharab sawal' },
];
const teaching = {
  '10': [{ id: 'a', name: 'Real Numbers', status: 'completed',
    subs: [{ id: 'a1', name: 'Irrational Numbers', status: 'completed' },
           { id: 'a2', name: 'HCF and LCM', status: 'ongoing' }] },
         { id: 'b', name: 'Polynomials', status: 'ongoing', subs: [] }],
  '9': [{ id: 'c', name: 'Number Systems', status: 'ongoing',
    subs: [{ id: 'c1', name: 'Rational Numbers', status: 'completed' }] }],
};

// Pehle session me purana used sawal repeat-roka rahe.
let pool = S.currentSessionBank(bank, oldDpps, S.INITIAL_SESSION_ID);
assert(pool.some((q) => q.id === 'q-d55'), 'purana used sawal pehle session me roka rahe');
assert(oldDpps.every((d) => S.isCurrentSessionDpp(d, S.INITIAL_SESSION_ID)));

// RESET
const newId = S.newSessionId();
const state = S.resetStateForNewSession({
  progress: { t1: 'completed' }, bank, dpps: oldDpps,
  attempts: [{ id: 'x' }], students: [{ id: 's1' }], jobs: [{ id: 'j1' }],
});
const teachingAfter = S.resetTeachingStatuses(teaching);

// Bank bacha, used record saaf, kharab sawal ab bhi roka.
assert.strictEqual(state.bank.length, 3, 'bank ke sawal bache');
assert(state.bank.every((q) => q.usedInDppIds.length === 0), 'used record saaf');
assert.strictEqual(state.bank.find((q) => q.id === 'q-d55').status, 'approved');
assert.strictEqual(state.bank.find((q) => q.id === 'q-bad').status, 'quarantined');
pool = S.currentSessionBank(state.bank, state.dpps, newId);
assert(!pool.some((q) => q.id === 'q-d55'), 'naye session me purana sawal phir aa sakta hai');
assert(pool.some((q) => q.id === 'q-bad'), 'kharab sawal naye session me bhi roka rahe');
assert.deepStrictEqual(state.progress, {});
assert.deepStrictEqual(state.jobs, []);
assert.strictEqual(state.students.length, 1);

// Teaching naam bache, status saaf, saari class par.
assert.strictEqual(teachingAfter['10'][0].name, 'Real Numbers');
assert.strictEqual(teachingAfter['10'][0].status, 'not_started');
assert(teachingAfter['10'][0].subs.every((x) => x.status === 'not_started'));
assert.strictEqual(teachingAfter['10'][0].subs[0].name, 'Irrational Numbers');
assert.strictEqual(teachingAfter['9'][0].status, 'not_started');
assert.strictEqual(teachingAfter['9'][0].subs[0].name, 'Rational Numbers');

// Numbering: purane paper naye session me nahi gine jayenge -> 1 se.
// (page.tsx ka numberingFor yahi filter use karta hai)
const nextNumber = (dpps, cls, type, sessionId, chapterName) => {
  const same = dpps.filter((d) => S.isCurrentSessionDpp(d, sessionId)
    && d.config.classNo === cls && (d.config.paperType ?? 'dpp') === type);
  const paperNumber = Math.max(same.length, ...same.map((d) => d.config.paperNumber ?? 0)) + 1;
  if (type === 'test' || !chapterName) return { paperNumber };
  const sameChapter = same.filter((d) => d.config.chapterName === chapterName);
  return { paperNumber,
    chapterNumber: Math.max(sameChapter.length, ...sameChapter.map((d) => d.config.chapterNumber ?? 0)) + 1 };
};
assert.deepStrictEqual(nextNumber(state.dpps, 10, 'dpp', newId, 'Real Numbers'),
  { paperNumber: 1, chapterNumber: 1 }, 'reset ke baad DPP No. 1, Real Numbers DPP 1');
assert.deepStrictEqual(nextNumber(state.dpps, 10, 'test', newId), { paperNumber: 1 });
assert.deepStrictEqual(nextNumber(state.dpps, 9, 'dpp', newId, 'Number Systems'),
  { paperNumber: 1, chapterNumber: 1 });

// Naya session: teacher Polynomials Ongoing kare, DPP bane (No. 1),
// phir dusra DPP No. 2 / Polynomials DPP 2, aur uske sawal repeat-roka.
const newDpp = mkDpp('n1', 10, 'dpp', 1, 'Polynomials', 1, newId);
const dpps2 = [...state.dpps, newDpp];
assert.deepStrictEqual(nextNumber(dpps2, 10, 'dpp', newId, 'Polynomials'),
  { paperNumber: 2, chapterNumber: 2 });
const bank2 = [...state.bank,
  { id: 'q-n1', status: 'used', usedInDppIds: ['n1'], textHi: 'naya sawal' }];
pool = S.currentSessionBank(bank2, dpps2, newId);
assert(pool.some((q) => q.id === 'q-n1'), 'session ke andar sawal repeat nahi hoga');

console.log('session-test: sab pass — reset par number 1 se, naam/bank bache, status saaf, repeat niyam sahi');
