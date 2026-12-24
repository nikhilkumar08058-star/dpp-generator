// AI tez test (24 Dec 2026): atka model peeche, chalta model pehle,
// paper ka AI intezaar seema me, checker batch saath-saath.
require('sucrase/dist/register').registerTS();
const path = require('path'); const fs = require('fs'); const assert = require('assert');
const M = require(path.join(__dirname, '..', 'lib', 'geminiModels.ts'));
assert.strictEqual(M.geminiModels()[0], 'gemini-3.5-flash-lite',
  'chalta model (3.5) pehle hona chahiye');
M.noteGeminiFailure('gemini-3.5-flash-lite');
assert.notStrictEqual(M.geminiModels()[0], 'gemini-3.5-flash-lite',
  'atka model peeche jana chahiye');
assert(M.geminiModels().includes('gemini-3.5-flash-lite'),
  'atka model list se gayab nahi, sirf peeche');
M.noteGeminiSuccess('gemini-3.8-flash');
assert.strictEqual(M.geminiModels()[0], 'gemini-3.8-flash',
  'jo model chal gaya woh pehle yaad rahe');
const page = fs.readFileSync(path.join(__dirname,'..','app','page.tsx'),'utf8');
assert(page.includes('const aiDeadline = Date.now() + 90000'),
  'paper AI intezaar 90 second seema me');
assert(page.includes('budgetMs'), 'callHybrid budget seema le');
const hybrid = fs.readFileSync(path.join(__dirname,'..','app','api','hybrid','route.ts'),'utf8');
assert(hybrid.includes('Promise.all(batches.map'), 'checker batch saath-saath');
assert(hybrid.includes('noteGeminiFailure(model'), 'fail model cooldown me jaye');
assert(hybrid.includes('Math.min(30_000, remaining)'), 'ek model 30 sec se zyada na khaye');
console.log('ai-tez-test pass');
