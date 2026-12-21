// Hybrid refill khaali-jawab test (21 Dec 2026 Talk Me/system problem).
// Class 10 REAL NUMBER olympiad refill baar-baar fail: pehla Gemini
// model khaali JSON (sawal nahi) deta tha aur code wahi ruk jata tha,
// dusra model try hi nahi hota tha. Ab khaali/adhura jawab par agla
// model try hoga, aur fail ki wajah feedback message me jayegi.
// Run: node scripts/hybrid-refill-test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const route = fs.readFileSync(
  path.join(__dirname, '..', 'app', 'api', 'hybrid', 'route.ts'), 'utf8');
const page = fs.readFileSync(
  path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');

// geminiJson accept-shart le, khaali jawab par agla model try kare.
assert(route.includes('accept?: (parsed: unknown) => boolean'),
  'geminiJson me accept shart ho');
assert(route.includes('if (parsed && (!accept || accept(parsed))) return parsed;'),
  'khaali jawab accept na ho, loop aage badhe');
assert(route.includes('khaali/adhura jawab'),
  'khaali jawab log me dikhe');

// Sawal banane wali call: questions khaali ho to fail maano.
assert(route.includes('Array.isArray((p as { questions?: unknown[] })?.questions)'),
  'generation me questions ki shart ho');
// Check wali call: verdicts khaali ho to fail maano.
assert(route.includes('Array.isArray((p as { verdicts?: unknown[] })?.verdicts)'),
  'verify me verdicts ki shart ho');

// Fail feedback me wajah jaye, taaki agli baar bina andaze pata chale.
assert(page.includes('| Wajah: ${data?.ok ?'),
  'refill fail message me wajah ho');

// Band model fallback me na ho: gemini-2.5-flash naye users ke liye
// 404 deta hai (21 Dec live log), uski jagah gemini-3.6-flash hai.
const chat = fs.readFileSync(
  path.join(__dirname, '..', 'app', 'api', 'chat', 'route.ts'), 'utf8');
for (const src of [route, chat]) {
  assert(!src.includes('"gemini-2.5-flash",'), 'band 2.5-flash model list me na ho');
  assert(src.includes('"gemini-3.6-flash"'), '3.6-flash fallback ho');
}

// Saaf sawal wali shart + aakhri fallback + client timeout.
// 21 Dec: 3.6-flash ke sawal saaf-jaanch me gir gaye (made 0), aur
// server 130s leta tha jabki client 90s par kaat deta tha.
assert(route.includes('.questions.some((q) => cleanDraft(q))'),
  'kam se kam ek saaf sawal ho tabhi jawab maano');
assert(route.includes('"gemini-4-hydrogen"'), 'aakhri fallback model ho');
assert(page.includes('ctrl.abort(), 240000'),
  'client AI ko 240s de, 90s par na kaate');

console.log('hybrid-refill-test: sab pass');
