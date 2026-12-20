// Get Class 10 generate test (Manish 20 Dec 20:25): REAL NUMBER ke
// teacher-likhe sub-topic naam (Introduction, Divisibility, Euclid
// algorithm, airthmetic spelling...) match hon aur DPP bane — pehle
// 7 me se 5 naam match nahi hote the, Get yahin ruk jata tha.
// Run: NODE_PATH=$PWD/node_modules node scripts/get-generate-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const G = require(path.join(__dirname, '..', 'lib', 'getPlan.ts'));
const { generateQuestions } = require(path.join(__dirname, '..', 'lib', 'generator.ts'));
const { DEFAULT_CONFIG } = require(path.join(__dirname, '..', 'lib', 'types.ts'));

const subs = ['INTRODUCTION', 'Divisibility', "Euclid's division lemma",
  "Euclid's division algorithm", 'The fundamental theorem of airthmetic',
  'Some applications of the fundamental theorem of airthmetic',
  'Finding HCF and LCM of positive integers'];
const match = G.matchTeachingTopic(10, 'REAL NUMBER');
assert(match && match.chapter.id === 'rd10-01', 'REAL NUMBER chapter match');
for (const s of subs) {
  const m = G.matchTeachingSubTopic(match.chapter, s);
  assert(m && m.hasQuestions, `sub-topic match + sawal: ${s} -> ${JSON.stringify(m)}`);
  console.log(s, '=>', m.matchedName);
}

// Poora Get hisaab jaisa: kul 30, chapter 100%, sub-topic baant,
// Basic 50 / Moderate 50, MCQ 15 + Subjective 15.
const total = 30;
const subCounts = G.allocate(total, [15, 15, 15, 15, 15, 10, 15]);
assert.strictEqual(subCounts.reduce((a, b) => a + b, 0), total);
let bank = [], made = 0, mcqMade = 0;
subs.forEach((s, i) => {
  const m = G.matchTeachingSubTopic(match.chapter, s);
  const levelCounts = G.allocate(subCounts[i], [50, 50, 0, 0]);
  levelCounts.forEach((count, li) => {
    if (!count) return;
    const r = generateQuestions({ chapterIds: ['rd10-01'], topicIds: [m.topicId],
      config: { ...DEFAULT_CONFIG, count, mcqCount: Math.floor(count / 2),
        distribution: li === 0 ? { 1: 70, 2: 30, 3: 0, 4: 0, 5: 0 }
          : { 1: 0, 2: 40, 3: 60, 4: 0, 5: 0 } },
      bank, seed: 100 + i * 10 + li });
    const ok = r.questions.filter((q) => q.status === 'approved');
    assert.strictEqual(ok.length, count, `${s} level ${li}: ${ok.length}/${count}`);
    bank = [...bank, ...ok]; made += ok.length;
    mcqMade += ok.filter((q) => q.type === 'mcq').length;
  });
});
assert.strictEqual(made, total, `kul ${made}/${total} sawal bane`);
console.log(`get-generate-test: PASS (${made} sawal, MCQ ${mcqMade})`);
