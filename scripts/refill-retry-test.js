// Hybrid refill retry test (Manish order 21 Dec 2026): AI bheed se
// fail ho to baar-baar try, samay badha-badha kar (1, 2, 4, 8, phir
// har 12 ghante), jab tak sawal ban na jayein. Safal par ginti saaf.
// Run: node scripts/refill-retry-test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const ts = require('typescript');

// Asli lib/refillRetry.ts ko chala kar test karo (sirf string nahi).
const src = fs.readFileSync(
  path.join(__dirname, '..', 'lib', 'refillRetry.ts'), 'utf8');
const js = ts.transpileModule(src, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const mod = { exports: {} };
new Function('module', 'exports', 'require', js)(mod, mod.exports, require);
const { refillBackoffMs, refillDue, refillFailPatch, refillSuccessPatch } = mod.exports;

const H = 3600 * 1000;
const t0 = 1_700_000_000_000;

// Badhta intezaar: 1, 2, 4, 8, phir har 12 ghante (cap, hamesha try).
assert.deepStrictEqual([1, 2, 3, 4, 5, 6, 20].map((f) => refillBackoffMs(f) / H),
  [1, 2, 4, 8, 12, 12, 12], 'backoff 1,2,4,8,12 cap ho');

// Fail patch: ginti badhe, agla try badhe hue samay par, due usi par.
let state = {};
const gaps = [];
let now = t0;
for (let i = 0; i < 6; i++) {
  state = { ...state, ...refillFailPatch(state, ['basic'], now) };
  gaps.push((state.refillNextTry.basic - now) / H);
  assert.strictEqual(state.refillFails.basic, i + 1, 'fail ginti badhe');
  assert(!refillDue(state, 'basic', state.refillNextTry.basic - 1),
    'samay se pehle try na ho');
  assert(refillDue(state, 'basic', state.refillNextTry.basic),
    'samay aate hi try due ho');
  now = state.refillNextTry.basic; // agla try wahi fail ho jaye
}
assert.deepStrictEqual(gaps, [1, 2, 4, 8, 12, 12],
  'lagatar fail par intezaar badhta rahe, kabhi hamesha ke liye na ruke');

// Dusra level fail hisaab se alag rahe.
state = { ...state, ...refillFailPatch(state, ['olympiad'], t0) };
assert.strictEqual(state.refillNextTry.olympiad, t0 + H, 'naya level 1 ghante se shuru');
assert.strictEqual(state.refillFails.basic, 6, 'basic ginti na mite');

// Safal: ginti saaf, poora bhara to 6 ghante, adhura to 1 ghante me phir.
let ok = { ...state, ...refillSuccessPatch(state, ['basic'], [], now) };
assert(!('basic' in ok.refillFails), 'safal par fail ginti saaf');
assert.strictEqual(ok.refillNextTry.basic, now + 6 * H, 'poora bhara to 6 ghante');
ok = { ...state, ...refillSuccessPatch(state, ['basic'], ['basic'], now) };
assert.strictEqual(ok.refillNextTry.basic, now + H, 'adhura bhara to 1 ghante me phir try');

// Purana record (nextTry nahi): pehle wala 6 ghante niyam, naya kabhi nahi atke.
assert(refillDue({}, 'basic', t0), 'naya record turant due');
assert(!refillDue({ lastRefillTry: { basic: t0 } }, 'basic', t0 + 5 * H),
  'purana record 6 ghante se pehle due nahi');
assert(refillDue({ lastRefillTry: { basic: t0 } }, 'basic', t0 + 6 * H + 1),
  'purana record 6 ghante baad due');

// Page me apne-aap retry check bandha ho: khulte hi + har 5 minute +
// screen par wapas aane par; fail/success patch page se lage.
const page = fs.readFileSync(
  path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');
assert(page.includes('setInterval(check, 5 * 60 * 1000)'),
  'har 5 minute apne-aap retry check ho');
assert(page.includes('visibilitychange'), 'screen par wapas aane par check ho');
assert(page.includes('markRefillFail(fresh.id, failLevels)'),
  'fail par badhta intezaar lage');
assert(page.includes('markRefillSuccess(fresh.id, okLevels, stillLow)'),
  'safal par ginti saaf ho');
assert(page.includes('refillDue(fresh, lv)'), 'due-check retry hisaab se ho');
// Purana 1-ghanta backdate wala hack gaya ho.
assert(!page.includes('Date.now() - 5 * 3600 * 1000'),
  'purana backdate hack na rahe');

// Login-sync merge me retry hisaab bache.
const sync = fs.readFileSync(
  path.join(__dirname, '..', 'lib', 'teacherSync.ts'), 'utf8');
assert(sync.includes('refillNextTry') && sync.includes('refillFails'),
  'sync merge me retry hisaab bache');

console.log('refill-retry-test: sab pass');
