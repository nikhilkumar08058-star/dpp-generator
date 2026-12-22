// Har figure type system (Manish 22 Dec 2026 raat): teacher ko
// har figure ke liye baat na karni pade. Mensuration ke aam type
// taiyaar, naya type AI varnan (parts/points) se bane, sajawat
// figure hate, L-aakar (chitra 18.8 type) DPP me aaye.
// Run: NODE_PATH=$PWD/node_modules node scripts/figure-har-type-test.js
require('sucrase/dist/register').registerTS();
const path = require('path'); const assert = require('assert');
const ROOT = process.cwd();
const F = require(path.join(ROOT, 'lib/figure.ts'));
const { deepSkillTemplates } = require(path.join(ROOT, 'lib/deepTemplates.ts'));

// L-aakar pehchan: AI alag-alag naam de, sab ek kind.
for (const raw of ['l-shaped-solid', 'L shaped', 'l-shape', 'L-आकार',
  'joined cuboids', 'two-cuboids', 'दो घनाभाकार टुकड़े']) {
  const fig = F.sanitizeFigure({ kind: raw,
    labels: ['18 सेमी', '3 सेमी', '5 सेमी', '8 सेमी', '3 सेमी'] });
  assert.ok(fig && fig.kind === 'l-shaped-solid', raw + ' -> ' + (fig && fig.kind));
  const svg = F.figureSvg(fig);
  assert.ok(svg.includes('<svg') && svg.includes('18 सेमी')
    && svg.includes('>A<') && svg.includes('>F<'), 'L svg naap+falak');
  assert.ok(F.figureSvg(fig, 'en').includes('18 cm'), 'English naap cm');
  assert.ok(!/[\u0900-\u097f]/.test(F.figureSvg(fig, 'en')), 'English me Hindi 0');
}
// Naap figure par, text me nahi -> figure zaroorat wali.
const lq = { textHi: 'आकृति में दो घनाभाकार टुकड़ों से बनी L-आकार की ठोस आकृति दिखाई गई है। फलक ABCDEFA के सभी कोण समकोण हैं और नाप आकृति में दिए गए हैं। इस ठोस का आयतन ज्ञात कीजिए।',
  textEn: 'The figure shows an L-shaped solid. Measurements are given in the figure. Find its volume.',
  figure: { kind: 'l-shaped-solid',
    labels: ['18 सेमी', '3 सेमी', '5 सेमी', '8 सेमी', '3 सेमी'] } };
assert.ok(F.figureNeeded(lq), 'L figure zaroorat');
// Saara data text me -> sajawat, figure hate (niyam bana rahe).
const sajawat = { textHi: 'L-आकार के ठोस की लंबाई 18 सेमी, खड़ी चौड़ाई 3 सेमी, बीच ऊँचाई 5 सेमी, लेटी गहराई 8 सेमी और लेटी ऊँचाई 3 सेमी है। आयतन ज्ञात कीजिए।',
  textEn: 'L-shaped solid: length 18 cm, upright width 3 cm, middle height 5 cm, flat depth 8 cm, flat height 3 cm. Find volume.',
  figure: lq.figure };
assert.strictEqual(F.figureNeeded(sajawat), false, 'saara data text me = sajawat hate');
assert.strictEqual(F.applyFigureRule(sajawat).figure, undefined);

// Mensuration aam type sab pehchane + SVG bane.
for (const [raw, kind] of [['cube', 'cube'], ['cuboid', 'cuboid'],
  ['cylinder', 'cylinder'], ['cone', 'cone'], ['sphere', 'sphere'],
  ['hemisphere', 'hemisphere'], ['hollow cylinder', 'hollow-cylinder'],
  ['hollow sphere', 'hollow-sphere'], ['bucket', 'bucket'],
  ['बाल्टी', 'bucket'], ['frustum', 'frustum'], ['net', 'net'],
  ['combined solid', 'combined-solid'], ['stairs', 'stairs'],
  ['सीढ़ी', 'stairs'], ['tent', 'tent'], ['तंबू', 'tent'],
  ['toy', 'toy'], ['खिलौना', 'toy']]) {
  const fig = F.sanitizeFigure({ kind: raw, labels: ['7 सेमी', '10 सेमी', '4 सेमी'] });
  assert.ok(fig && fig.kind === kind, raw + ' -> ' + (fig && fig.kind));
  assert.ok(F.figureSvg(fig).includes('<svg'), kind + ' svg');
}

// Naya type: composite parts se aakriti.
const comp = F.sanitizeFigure({ kind: 'composite-solid',
  labels: ['17 सेमी'], description: 'ऊपर अर्धगोला, नीचे बेलन',
  parts: [{ kind: 'hemisphere', labels: ['7 सेमी'] },
    { kind: 'cylinder', labels: ['7 सेमी', '10 सेमी'] }] });
assert.ok(comp && comp.parts.length === 2, 'composite parts');
assert.ok(F.figureSvg(comp).includes('<svg'), 'composite svg');
assert.ok(F.figureNeeded({ textHi: 'आकृति में दिखाए गए खिलौने का आयतन ज्ञात कीजिए।',
  figure: comp }), 'composite naap figure par');
// Naya type: custom outline bindu se.
const cust = F.sanitizeFigure({ kind: 'custom-outline',
  labels: ['12 सेमी', '6 सेमी'], description: 'सीढ़ी जैसा आकार',
  points: [10, 90, 10, 50, 40, 50, 40, 20, 90, 20, 90, 90] });
assert.ok(cust && cust.points.length === 12, 'custom points');
assert.ok(F.figureSvg(cust).includes('<polygon'), 'custom svg');
// Galat varnan -> figure chhute, sawal ruke nahi.
assert.strictEqual(F.sanitizeFigure({ kind: 'custom-outline', points: [1, 2] }), undefined);
assert.strictEqual(F.sanitizeFigure({ kind: 'composite-solid', parts: [] }), undefined);
assert.strictEqual(F.sanitizeFigure({ kind: 'ajeeb-type' }), undefined);

// Template: solid pool me L-aakar sawal, hisaab pakka.
let lCount = 0;
for (const cls of [6, 7, 8, 9, 10]) {
  const tpls = deepSkillTemplates('solid', 't-solid', cls);
  for (let seed = 1; seed <= 400; seed++) {
    let x = seed * 7919;
    const rng = () => { x = (x * 48271) % 2147483647; return x / 2147483647; };
    for (const t of tpls) {
      const q = t(rng, 3);
      if (q.figure && q.figure.kind === 'l-shaped-solid') {
        lCount++;
        const [L, a, b, c, e] = q.figure.values;
        assert.strictEqual(Number(q.answer), L * (a * (b + e) + c * e),
          'L hisaab: ' + q.answer);
        assert.ok(F.figureNeeded(q), 'template L figure zaroorat');
        assert.ok(!/\d/.test(q.textHi.replace('ABCDEFA', '')),
          'naap text me nahi, figure par: ' + q.textHi);
      }
      if (q.figure && q.figure.kind === 'stairs') {
        const [w, h, dep] = q.figure.values;
        assert.strictEqual(Number(q.answer), w * dep * h * 6, 'seedhi hisaab');
      }
    }
  }
}
assert.ok(lCount > 0, 'L template pool me hai: ' + lCount);

// Bank chayan: L figure sawal peeche na rahe.
const pool = Array.from({ length: 20 }, (_, i) => ({
  textHi: 'साधारण सवाल ' + i + ' का मान ज्ञात कीजिए।' }));
pool.push(lq);
const ordered = F.prioritizeFigureQuestions(pool, 3);
const idx = ordered.findIndex((q) => q.figure);
assert.ok(idx >= 0 && idx < 14, 'L sawal aage aaya: ' + idx);
console.log('figure-har-type-test PASS, L template namune:', lCount);
