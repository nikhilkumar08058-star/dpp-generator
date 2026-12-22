// AI jaanch test (22 Dec 2026): health ?ai=1 model ki asal galti
// dikhaye, key kabhi na dikhaye, ek model chal jaye to ruk jaye.
const fs = require('fs'); const path = require('path'); const assert = require('assert');
const health = fs.readFileSync(path.join(__dirname,'..','app','api','health','route.ts'),'utf8');
const models = fs.readFileSync(path.join(__dirname,'..','lib','geminiModels.ts'),'utf8');
assert(health.includes('searchParams.get("ai") === "1"'), 'ai jaanch sirf maangne par chale');
assert(health.includes('saafGalti'), 'galti saaf karke dikhe');
assert(!health.includes('key=${'), 'key URL me na jaye');
assert(health.includes('if (text) break'), 'ek model chal jaye to limit na kharch ho');
assert(models.includes('"gemini-3.5-flash-lite"') && models.includes('"gemini-helium"'), 'free model list ho');
console.log('ai-health-test pass');
