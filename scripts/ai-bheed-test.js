// AI bheed test (24 Dec 2026, Manish screenshot): photo par
// "too many AI requests" har class me aaya. Asal wajah hamari
// apni seema thi — photo/PDF/refill sab ek hisse me gin rahe
// the. Ab: har kaam ka alag hissa, login wala tay teacher ko
// zyada seema (server token jaanch), bheed par kataar me intezaar,
// client apne-aap dobara try, checker batch bada (kam AI call),
// 429 par dusra round quota nahi jalayega.
// Run: NODE_PATH=$PWD/node_modules node scripts/ai-bheed-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs'); const path = require('path');
const assert = require('assert');
const G = require(path.join(__dirname, '..', 'lib', 'aiGuard.ts'));
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

(async () => {
  const now = 1_700_000_000_000;
  // Refill ki bheed photo ki seema na khaye (sab class, ek hi IP).
  for (let i = 0; i < G.AI_RATE_LIMITS.refill.perIp; i++)
    assert.ok(G.checkAiRateLimit('refill', '1.1.1.1', now + i).ok);
  assert.ok(!G.checkAiRateLimit('refill', '1.1.1.1', now + 99).ok,
    'refill seema paar par ruke');
  assert.ok(G.checkAiRateLimit('photo', '1.1.1.1', now).ok,
    'refill bharne par bhi photo chale');
  assert.ok(G.checkAiRateLimit('pdf', '1.1.1.1', now).ok,
    'refill bharne par bhi PDF chale');
  // Login wala tay teacher: bina-login seema se zyada photo chalenge.
  for (let i = 0; i < G.AI_RATE_LIMITS.photo.perIp; i++)
    assert.ok(G.checkAiRateLimit('photo', '2.2.2.2', now + i).ok);
  assert.ok(!G.checkAiRateLimit('photo', '2.2.2.2', now + 99).ok,
    'bina login seema sakht rahe');
  assert.ok(G.checkAiRateLimit('photo', '2.2.2.2', now, { teacher: true }).ok,
    'tay teacher ko zyada seema mile');
  // Bheed par kataar: jagah khaali hote hi kaam chale, fail nahi.
  assert.ok(G.acquireAiSlot('photo', '3.3.3.3', 1));
  const waiting = G.acquireAiSlotWait('photo', '3.3.3.3', 5000, 1);
  setTimeout(() => G.releaseAiSlot('photo', '3.3.3.3'), 300);
  assert.ok(await waiting, 'kataar me ruk kar jagah mile');
  G.releaseAiSlot('photo', '3.3.3.3');
  assert.ok(!await G.acquireAiSlotWait('photo', '4.4.4.4', 200, 0),
    'samay khatam ho tabhi mana ho');

  const route = read('app/api/hybrid/route.ts');
  assert.ok(route.includes('body.mode === "photo" ? "photo"'),
    'photo ka alag hissa');
  assert.ok(route.includes('body.mode === "refill" ? "refill"'),
    'refill ka alag hissa');
  assert.ok(route.includes('isPredeterminedTeacherEmail(user?.email)'),
    'server token se tay teacher jaanche');
  assert.ok(route.includes('acquireAiSlotWait'), 'bheed par kataar');
  assert.ok(route.includes('i += 12'), 'checker batch 12 — kam AI call');
  assert.ok(!route.includes('res.status === 503 || res.status === 429) transient'),
    '429 par dusra round quota na jalaye');
  const page = read('app/page.tsx');
  assert.ok(page.includes('Authorization: `Bearer ${session.accessToken}`'),
    'client login token bheje');
  assert.ok(page.includes('data?.reason !== "rate_limited"'),
    'bheed par apne-aap dobara try');
  assert.ok(read('lib/version.ts').includes('2026-12-24-ai-bheed-fix'),
    'naya version nishan');
  console.log('ai-bheed-test pass');
})().catch((e) => { console.error(e); process.exit(1); });
