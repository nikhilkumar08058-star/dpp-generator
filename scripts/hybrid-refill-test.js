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
assert(route.includes('if (parsed && (!accept || accept(parsed))) return { value: parsed'),
  'khaali jawab accept na ho, loop aage badhe (Batch 3: karan ke saath jawab)');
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
const models = fs.readFileSync(
  path.join(__dirname, '..', 'lib', 'geminiModels.ts'), 'utf8');
assert(!models.includes('"gemini-2.5-flash",'), 'band 2.5-flash model list me na ho');
assert(models.includes('"gemini-3.6-flash"'), '3.6-flash fallback ho');
assert(models.includes('"gemini-3.1-flash-lite"'), '3.1 flash-lite free fallback ho');
for (const src of [route, chat]) {
  assert(src.includes('geminiModels()'), 'model list ek hi jagah se aaye');
}

// Saaf sawal wali shart + aakhri fallback + client timeout.
// 21 Dec: 3.6-flash ke sawal saaf-jaanch me gir gaye (made 0), aur
// server 130s leta tha jabki client 90s par kaat deta tha.
assert(route.includes('.questions.some((q) => cleanDraft(q,'),
  'kam se kam ek saaf sawal ho tabhi jawab maano');
assert(models.includes('"gemini-4-hydrogen"'), 'hydrogen free fallback ho');
assert(page.includes('body.mode === "translate" ? 90000')
  && page.includes('175000') && page.includes('240000'),
  'client AI ko samay-seema de (refill 175s, photo/PDF 240s, anuvaad 90s)');

// Bank me sawal kam pad jayein to DPP rukega nahi (Manish 21 Dec):
// generate ke andar hi AI refill kami bharega, PDF/bank pattern
// reference ke saath, MCQ/subjective hisaab bilkul utna hi.
assert(page.includes('AI PDF pattern se naye sawal bana raha hai'),
  'kami par AI refill DPP ke andar chale');
assert(page.includes('needMcq: wantMcq, needSubjective: wantSubj'),
  'AI ko MCQ/subjective kami bilkul utni hi mile');
assert(page.includes('referenceTexts: referenceTextsForRefill(chapterBank.slice(-20)'),
  'PDF/bank pattern reference AI ko jaye (MJ 05 me figure type ke saath)');
assert(route.includes('needMcq?: number') && route.includes('referenceTexts?: string[]'),
  'route type-kami aur pattern reference le');
assert(route.includes('आधा-आधा वाला हिसाब इस batch पर नहीं चलेगा'),
  'prompt me type hisaab pakka ho');
// Get me bank-khaali chapter/sub-topic par rukawat nahi — AI bana lega.
const getSection = fs.readFileSync(
  path.join(__dirname, '..', 'components', 'GetPercentageSection.tsx'), 'utf8');
assert(!getSection.includes('so no DPP was made from another chapter'),
  'bank-khaali chapter par Get DPP na roke');
assert(!getSection.includes('so no DPP was made from another sub-topic'),
  'bank-khaali sub-topic par Get DPP na roke');
assert(getSection.includes('AI PDF pattern se naye sawal bana lega'),
  'teacher ko saaf dikhe AI sawal bana lega');

console.log('hybrid-refill-test: sab pass');
