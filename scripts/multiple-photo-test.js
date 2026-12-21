// Multiple photo test (Manish 21 Dec 2026): website ek baar me sirf
// ek photo le raha tha. Gallery single photo de to "Aur photo jodo"
// se ek-ek karke judti jayein — pehli photo kabhi hate nahi, ek
// batch me 30 tak, sab AI padh kar bank me jodein.
// Run: NODE_PATH=$PWD/node_modules node scripts/multiple-photo-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { MAX_PHOTOS, mergePhotoBatch } =
  require(path.join(__dirname, '..', 'lib', 'photoBatch.ts'));

// 1. Ek-ek karke jodna: har baar purani photo bache, nayi jude.
let batch = [];
for (let i = 1; i <= 5; i++) batch = mergePhotoBatch(batch, [`photo${i}`]).items;
assert.deepStrictEqual(batch, ['photo1', 'photo2', 'photo3', 'photo4', 'photo5'],
  'ek-ek karke 5 photo jud gayi, pehli hati nahi');

// 2. Ek saath bahut saari: 30 tak sab aa jayein.
const many = Array.from({ length: 30 }, (_, i) => `p${i + 1}`);
let r = mergePhotoBatch([], many);
assert.strictEqual(r.items.length, 30);
assert.strictEqual(r.dropped, 0);
assert.strictEqual(MAX_PHOTOS, 30);

// 3. Seema se zyada: pehli 30 rakho, baaki gin kar batao.
r = mergePhotoBatch(many.slice(0, 28), ['x1', 'x2', 'x3', 'x4']);
assert.strictEqual(r.items.length, 30);
assert.strictEqual(r.dropped, 2);
assert.strictEqual(r.items[0], 'p1', 'purani pehli photo bachi');

// 4. Teaching screen par rasta pakka hai: multiple input, "Aur photo
//    jodo" button append mode me, batch kind=photos AI raste par.
const src = fs.readFileSync(
  path.join(__dirname, '..', 'components', 'TeachingSection.tsx'), 'utf8');
assert.ok(/accept="image\/\*" multiple/.test(src), 'multiple photo input hai');
assert.ok(src.includes('Aur photo jodo'), '"Aur photo jodo" button hai');
assert.ok(src.includes('appendRef.current = true'), 'button append mode chalata hai');
assert.ok(src.includes('pickPhotos(e.target.files, appendRef.current)'),
  'chuni photo append hisaab se judti hai');
assert.ok(src.includes('mergePhotoBatch(existing, compressed)'),
  'purani + nayi photo merge hoti hai, replace nahi');
assert.ok(src.includes('kind: "photos"'), 'batch AI hybrid raste par jata hai');

console.log('multiple-photo-test: sab pass');
