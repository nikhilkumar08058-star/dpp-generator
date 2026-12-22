// Maths figure poora system (Manish 22 Dec 2026 raat): geometry,
// trigonometry, mensuration ke saare aam type taiyaar, PDF figure
// AI khud pehchane, naya type varnan se bane, sajawat hate.
// Run: NODE_PATH=$PWD/node_modules node scripts/figure-maths-poora-test.js
require('sucrase/dist/register').registerTS();
const path = require('path'); const assert = require('assert');
const fs = require('fs');
const ROOT = process.cwd();
const F = require(path.join(ROOT, 'lib/figure.ts'));
const { deepSkillTemplates } = require(path.join(ROOT, 'lib/deepTemplates.ts'));

// Geometry/trig type pehchan: AI/book ke alag naam -> ek kind.
for (const [raw, kind] of [
  ['isosceles triangle','isosceles-triangle'],['समद्विबाहु त्रिभुज','isosceles-triangle'],
  ['equilateral','equilateral-triangle'],['समबाहु','equilateral-triangle'],
  ['chord','circle-chord'],['जीवा','circle-chord'],
  ['tangent','circle-tangent'],['स्पर्श रेखा','circle-tangent'],
  ['inscribed angle','circle-angle'],['चक्रीय चतुर्भुज','circle-angle'],
  ['sector','circle-sector'],['त्रिज्यखंड','circle-sector'],
  ['parallelogram','parallelogram'],['समांतर चतुर्भुज','parallelogram'],
  ['rhombus','rhombus'],['समचतुर्भुज','rhombus'],
  ['kite','kite'],['पतंग आकार','kite'],
  ['similar triangles','similar-triangles'],['समरूप त्रिभुज','similar-triangles'],
  ['tower','height-distance'],['मीनार','height-distance'],
  ['angle of elevation','height-distance'],['उन्नयन कोण','height-distance'],
  ['नाव','height-distance'],['पेड़','height-distance'],
  ['distance formula','coordinate-distance'],['दूरी सूत्र','coordinate-distance'],
  ['symmetry','symmetry-shape'],['सममिति रेखा','symmetry-shape'],
  ['hand fan','hand-fan'],['हाथ पंखा','hand-fan'],['पंखा','hand-fan'],
  ['cone on hemisphere','cone-hemisphere'],['शंकु अर्धगोला','cone-hemisphere'],
  ['midpoint quadrilateral','geometry-figure'],['reflex angle','geometry-figure'],
  ['sphere inside cylinder','sphere-in-cylinder'],['कटोरा','hollow-hemisphere-bowl'],
  ['tank','cylinder-hemisphere'],['टंकी','cylinder-hemisphere'],
  ['nested solids','cube-cylinder-cone'],['घन-बेलन-शंकु','cube-cylinder-cone'],
]) {
  const fig = F.sanitizeFigure({ kind: raw,
    labels: ['7 सेमी','10 सेमी','45°','मीनार'],
    values: [1,2,4,6],
    geo: 'A(15,15) B(85,15) C(50,85); seg A-B; seg B-C; seg C-A' });
  assert.ok(fig && fig.kind === kind, raw + ' -> ' + (fig && fig.kind));
  const svg = F.figureSvg(fig);
  assert.ok(svg.includes('<svg') && svg.length > 300, kind + ' svg');
  assert.ok(!/[ऀ-ॿ]/.test(F.figureSvg(fig, 'en')), kind + ' English me Hindi 0');
}
// Zaroorat wali geometry figure rahe, sajawat hate.
const tangentQ = { textHi: 'आकृति में बाहरी बिंदु P से स्पर्श रेखा PA खींची गई है। नाप आकृति में दिए गए हैं। PA ज्ञात कीजिए।',
  figure: { kind: 'circle-tangent', labels: ['?','5 सेमी','','13 सेमी'] } };
assert.ok(F.figureNeeded(tangentQ), 'sparsh figure zaroorat');
const sajawat = { textHi: 'समांतर चतुर्भुज का आधार 12 सेमी और ऊँचाई 5 सेमी है। क्षेत्रफल ज्ञात कीजिए।',
  textEn: 'Parallelogram base 12 cm, height 5 cm. Find area.',
  figure: { kind: 'parallelogram', labels: ['A','B','C','D','12 सेमी','5 सेमी'] } };
assert.strictEqual(F.figureNeeded(sajawat), false, 'saara data text me = sajawat hate');

// Template sawal: geometry/trig figure DPP pool me aaye, jawab pakka.
let seed = 42; const r = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const want = { triangle: ['isosceles-triangle','equilateral-triangle','similar-triangles','height-distance'],
  circle: ['circle-chord','circle-tangent','circle-angle','circle-sector'],
  angle: ['parallelogram','rhombus','kite'],
  coord: ['coordinate-distance'], symmetry: ['symmetry-shape'],
  area: ['hand-fan'], solid: ['cone-hemisphere','sphere-in-cylinder','hollow-hemisphere-bowl','cylinder-hemisphere','cube-cylinder-cone'] };
// geometry-figure template angle/circle me aaye (neeche alag jaanch)
for (const [skill, kinds] of Object.entries(want)) {
  const tpls = deepSkillTemplates(skill, 't', 10);
  const seen = new Set();
  for (let i = 0; i < 400; i++) for (const t of tpls) {
    const d = t(r, 2);
    if (d.figure && kinds.includes(d.figure.kind)) {
      seen.add(d.figure.kind);
      assert.ok(F.figureNeeded(d), skill + ' ' + d.figure.kind + ' figure zaroorat: ' + d.textHi);
      assert.ok(d.answer && d.solutionHi.length > 10, 'jawab/hal');
    }
  }
  for (const k of kinds) assert.ok(seen.has(k), skill + ' me ' + k + ' template aaye');
}
// AI prompt me geometry/trig kind list pakki.
const route = fs.readFileSync(path.join(ROOT, 'app/api/hybrid/route.ts'), 'utf8');
for (const k of ['circle-chord','circle-tangent','circle-angle','parallelogram',
  'rhombus','kite','similar-triangles','height-distance',
  'coordinate-distance','symmetry-shape','isosceles-triangle','hand-fan','cone-hemisphere','geometry-figure','sphere-in-cylinder','hollow-hemisphere-bowl','cylinder-hemisphere','cube-cylinder-cone'])
  assert.ok(route.includes(k), 'prompt me ' + k);
assert.ok(route.includes('कम से कम चौथाई'), 'batch me chauthai source figure');
// Aam geometry niyam: chaaro example figure hisso se banein.
for (const geo of [
  'A(14,14) B(88,14) C(72,86) D(16,86); mid P A B; mid Q B C; mid R C D; mid S D A; seg A-B; seg B-C; seg C-D; seg D-A; seg P-Q; seg Q-R; seg R-S; seg S-P',
  'O(50,46) A(14,46) B(86,46) C(68,80) D(28,76); circle O r36; seg A-B; seg A-D; seg D-C; seg C-B; seg A-C',
  'O(50,48) A(18,22) B(50,86) C(82,22) D(50,10); circle O r38; seg A-B; seg B-C; seg O-A; seg O-B; seg O-C',
  'O(50,54) A(50,92) B(17,62) C(38,18) D(83,62) P(88,4); circle O r34; seg A-B; seg A-D; seg B-O; seg D-O; seg B-C; seg C-D; arrow C-P; reflex angle B O D 140°',
]) {
  const fig = F.sanitizeFigure({ kind: 'geometry-figure', geo });
  assert.ok(fig, 'geo parse: ' + geo.slice(0, 40));
  const svg = F.figureSvg(fig);
  assert.ok(svg.includes('<svg') && svg.includes('>A<'), 'geo svg bindu naam');
  assert.ok(F.figureNeeded({ textHi: 'आकृति में दिखाए गए चतुर्भुज का कोण ज्ञात कीजिए।', figure: fig }), 'geo figure zaroorat');
}
assert.strictEqual(F.sanitizeFigure({ kind: 'geometry-figure', geo: 'seg A-B' }), undefined, 'galat geo reject');
assert.strictEqual(F.sanitizeFigure({ kind: 'geometry-figure', geo: 'A(10,10) B(200,10); seg A-B' }), undefined, 'bahar bindu reject');
console.log('figure-maths-poora-test PASS');
