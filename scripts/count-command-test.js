// Sawal ginti command test (Manish 22 Dec 21:06): DPP me 5/10/15
// ka button bhi ho jaise 20/25/30 hai, sab classes ke liye, aur
// apna number likhne ka box 5-50 (DPP) / 5-100 (Test) chale.
// Box khaali khule — Ren kuch fix na kare.
// Run: NODE_PATH=$PWD/node_modules node scripts/count-command-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'app/page.tsx'), 'utf8');
const get = fs.readFileSync(path.join(root, 'components/GetPercentageSection.tsx'), 'utf8');

// Home aur Get dono jagah 5/10/15 button.
assert(page.includes('[5,10,15,20,25,30,32,40,50]'), 'Home par 5/10/15 button');
// 23 Dec raat: Test Paper me 75 ka button bhi (Manish order);
// DPP me maxCount 50 se 75/100 chhup jata hai.
assert(get.includes('[5, 10, 15, 20, 25, 30, 32, 40, 50, 75, 100]'), 'Get par 5/10/15 + Test 75 button');
// Apna number box: Home 5-50, Get 5-maxCount (DPP 50, Test 100).
assert(/min=\{5\} max=\{50\} value=\{homeCount \|\| ""\}/.test(page), 'Home apna number 5-50, khaali box');
assert(/min=\{5\} max=\{maxCount\} value=\{props.count \|\| ""\}/.test(get), 'Get apna number 5-maxCount, khaali box');
assert(get.includes('props.paperType === "test" ? 100 : 50'), 'DPP 50 tak, Test 100 tak');
// Ginti khaali se shuru — koi fix number chipka nahi.
assert(page.includes('const [homeCount, setHomeCount] = useState(0)'), 'count khaali khulta hai');

// Asal generation: har class ke pehle chapter se 5/10/15/20/25/30/50.
const { generateQuestions } = require(path.join(root, 'lib/generator.ts'));
const { ALL_CHAPTERS } = require(path.join(root, 'lib/syllabus.ts'));
const { DEFAULT_CONFIG } = require(path.join(root, 'lib/types.ts'));
let papers = 0;
for (let cls = 3; cls <= 10; cls++) {
  const ch = ALL_CHAPTERS.find((c) => c.classNo === cls);
  assert(ch, `Class ${cls} chapter`);
  for (const count of [5, 10, 15, 20, 25, 30, 50]) {
    const r = generateQuestions({ chapterIds: [ch.id], topicIds: [],
      config: { ...DEFAULT_CONFIG, count, mcqCount: Math.floor(count / 2) },
      bank: [], seed: cls * 100 + count });
    const ok = r.questions.filter((q) => q.status === 'approved');
    assert.strictEqual(ok.length, count,
      `Class ${cls} ${ch.nameEn} DPP ${count}: ${ok.length}/${count} bane`);
    papers++;
  }
}
console.log(`count-command-test: PASS (button 5/10/15 Home+Get, apna number 5-50/5-100, ${papers} paper exact)`);
