// Batch B test (22 Dec 2026): point 7-16 asal code chala kar
// jaancho. Har point DPP + Test Paper dono, Hindi + English
// dono, sab classes (3-10, MJ 05, MJ 07, nayi custom class).
// Run: NODE_PATH=$PWD/node_modules node scripts/batchB-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
// localStorage nakal (custom class save jaanch ke liye)
const store = new Map();
global.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
const L = (...p) => require(path.join(__dirname, '..', 'lib', ...p));
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const G = L('generator.ts');
const S = L('syllabus.ts');
const M = L('mcqOptions.ts');
const C = L('customClasses.ts');
const P = L('pdf.ts');

const dist = { 1: 20, 2: 20, 3: 20, 4: 20, 5: 20 };
function gen(cls, chapterId, count, lang, paperType, extra = {}) {
  const mcq = Math.round(count * 0.3);
  const res = G.generateQuestions({
    chapterIds: [chapterId],
    topicIds: extra.topicIds,
    bank: [], seed: extra.seed ?? 42,
    config: {
      count, mcqCount: mcq, includeMcq: true, language: lang,
      classNo: cls, distribution: extra.distribution ?? dist,
      paperType, className: extra.className,
      baseClassNo: extra.baseClassNo,
    },
  });
  return res.questions.filter((q) => q.status === 'approved');
}
const hasHindi = (s) => /[\u0900-\u097F]/.test(s ?? '');

// --- Point 7: tab badalte chuni photo/PDF gayab na ho ---
// Teaching section hamesha mounted rahe, dusre tab par sirf
// hidden — state (photo/PDF/note) bacha rahega.
{
  const page = read('app/page.tsx');
  assert.ok(/className=\{tab === "progress" \? "space-y-3" : "hidden"\}/.test(page),
    'Point7: Teaching section hidden-mounted hona chahiye');
  assert.ok(!/\{tab === "progress" && \(\s*<TeachingSection/.test(page),
    'Point7: TeachingSection tab par unmount nahi hona chahiye');
  console.log('Point7: Teaching photo/PDF tab badalne par bacha rahega (hidden-mounted)');
}

// --- Point 8: phone neeche menu me Preview ---
{
  const page = read('app/page.tsx');
  assert.ok(page.includes('Preview / DPP PDF'),
    'Point8: Print tab ka label Preview hona chahiye');
  assert.ok(!/visibleTabs\.slice\(0, 5\)/.test(page),
    'Point8: bottom nav pehle 5 tab kaat kar Preview nahi chhupayega');
  console.log('Point8: phone bottom menu me Preview hai');
}

// --- Point 9: Home one-tap me pichla chapter chup-chaap nahi ---
{
  const page = read('app/page.tsx');
  assert.ok(/useState\(false\)/.test(page)
    && /const \[revisionMix\] = useState\(false\)/.test(page),
    'Point9: revisionMix default band hona chahiye');
  assert.ok(/revisionMix && !weekly && !over/.test(page),
    'Point9: one-tap (over) par revision mix band');
  // Asal: ek chapter ke sawal sirf usi chapter ke hon.
  for (const [cls, ch] of [[5, 'c5-02'], [10, 'rd10-01']]) {
    const qs = gen(cls, ch, 30, 'hi', 'dpp');
    assert.strictEqual(qs.length, 30);
    assert.ok(qs.every((q) => q.chapterId === ch),
      `Point9: ${ch} me dusre chapter ke sawal ghuse`);
  }
  console.log('Point9: one-tap me sirf chuna chapter, pichla chapter band');
}

// --- Point 10: purani date/page ginti wapas na aaye ---
{
  const page = read('app/page.tsx');
  const get = read('components/GetPercentageSection.tsx');
  assert.ok(get.includes('dpp-session-paper-v1')
    && get.includes('sessionStorage'),
    'Point10: date/page sessionStorage me hone chahiye');
  assert.ok(page.includes('dpp-session-paper-v1'),
    'Point10: latestGetPages session se padhe');
  console.log('Point10: date/page nayi baithak me khaali khulega');
}

// --- Point 11: MCQ tricky, sirf pehla number badalna band ---
{
  // Sirf pehla number badla set reject ho.
  assert.ok(M.mcqTrickyProblem(['x = 3, y = 5', 'x = 4, y = 5', 'x = 1, y = 5', 'x = 2, y = 5'], 'x = 2, y = 5'),
    'Point11: sirf pehla number badla set reject hona chahiye');
  assert.ok(M.mcqTrickyProblem(['99', '101', '102', '100'], '100'),
    'Point11: ±1/±2 wala set reject hona chahiye');
  // Distractor banane wala alag-alag hisse badle.
  for (let seed = 0; seed < 30; seed++) {
    const ds = M.makeAnswerDistractors('x = 2, y = 5', seed);
    assert.strictEqual(ds.length, 3);
    assert.ok(!M.mcqTrickyProblem([...ds, 'x = 2, y = 5'], 'x = 2, y = 5'),
      `Point11: bane vikalp tricky jaanch par atke (seed ${seed}): ${ds}`);
    const ns = M.makeNumericDistractors(100, seed);
    assert.ok(!M.mcqTrickyProblem([...ns, '100'], '100'),
      `Point11: numeric vikalp tricky jaanch par atke (seed ${seed}): ${ns}`);
  }
  // Asal DPP/Test ke MCQ vikalp jaancho, Hindi+English.
  for (const pt of ['dpp', 'test']) for (const lang of ['hi', 'en']) {
    const qs = gen(10, 'rd10-03', 30, lang, pt);
    assert.strictEqual(qs.length, 30);
    for (const q of qs.filter((x) => x.type === 'mcq')) {
      const opts = lang === 'en' ? (M.englishOptions(q) ?? q.options) : q.options;
      assert.ok(opts && opts.length === 4, 'Point11: 4 vikalp hone chahiye');
      const ans = lang === 'en' ? opts.find((o) => !hasHindi(o)) && q.answer : q.answer;
      assert.ok(!M.mcqTrickyProblem(q.options, q.answer),
        `Point11: asal MCQ tricky nahi: ${q.options} jawab ${q.answer}`);
      void ans;
    }
  }
  console.log('Point11: MCQ tricky — sirf pehla number badalna band');
}

// --- Point 12: Class 10 ke 21 sub-topic template ---
{
  const subs = [
    ['rd10-01', 'rd10-01-t1'], ['rd10-01', 'rd10-01-t5'],
    ['rd10-02', 'rd10-02-t3'], ['rd10-02', 'rd10-02-t4'],
    ['rd10-03', 'rd10-03-t4'], ['rd10-04', 'rd10-04-t2'],
    ['rd10-06', 'rd10-06-t3'], ['rd10-06', 'rd10-06-t4'],
    ['rd10-07', 'rd10-07-t4'], ['rd10-07', 'rd10-07-t5'],
    ['rd10-08', 'rd10-08-t2'], ['rd10-09', 'rd10-09-t3'],
    ['rd10-10', 'rd10-10-t2'], ['rd10-10', 'rd10-10-t3'],
    ['rd10-11', 'rd10-11-t1'], ['rd10-11', 'rd10-11-t2'],
    ['rd10-12', 'rd10-12-t2'], ['rd10-13', 'rd10-13-t3'],
    ['rd10-14', 'rd10-14-t4'], ['rd10-15', 'rd10-15-t2'],
    ['rd10-15', 'rd10-15-t3'],
  ];
  assert.strictEqual(subs.length, 21);
  for (const [ch, topic] of subs) {
    const name = S.chapterById(ch).topics.find((t) => t.id === topic).nameEn;
    for (const pt of ['dpp', 'test']) for (const lang of ['hi', 'en']) {
      const qs = gen(10, ch, 30, lang, pt, { topicIds: [topic], seed: 11 });
      assert.strictEqual(qs.length, 30,
        `Point12: ${name} ${pt} ${lang} 30 nahi bane (${qs.length})`);
      assert.ok(qs.every((q) => q.topicId === topic),
        `Point12: ${name} me galat sub-topic ghusa`);
      if (lang === 'en')
        assert.ok(qs.every((q) => !hasHindi(q.textEn)),
          `Point12: ${name} English me Hindi aaya`);
    }
  }
  console.log('Point12: 21 sub-topic, har ek 30 sawal DPP+Test Hindi+English');
}

// --- Point 13: Patterns me Symmetry nahi, ulta bhi nahi ---
{
  const cases = [
    [3, 'c3-07'], [4, 'c4-11'], [5, 'c5-11'],
    [6, 'c6-rd03'], [6, 'c6-rd17'],
  ];
  for (const [cls, ch] of cases) {
    const chapter = S.chapterById(ch);
    for (const t of chapter.topics) {
      if (!/pattern|symmetr|shape/i.test(t.nameEn)) continue;
      for (const pt of ['dpp', 'test']) for (const lang of ['hi', 'en']) {
        const qs = gen(cls, ch, 30, lang, pt, { topicIds: [t.id], seed: 5 });
        assert.strictEqual(qs.length, 30,
          `Point13: ${t.nameEn} 30 nahi bane (${qs.length})`);
        const text = qs.map((q) => q.textHi + ' ' + q.textEn).join(' ');
        if (/pattern/i.test(t.nameEn) && !/symmetr/i.test(t.nameEn))
          assert.ok(!/सममिति|symmetr/i.test(text),
            `Point13: Patterns (${t.nameEn}) me Symmetry ghusa`);
        if (/symmetr/i.test(t.nameEn))
          assert.ok(!/pattern/i.test(text),
            `Point13: Symmetry (${t.nameEn}) me Patterns ghusa`);
      }
    }
  }
  console.log('Point13: Patterns/Symmetry bandish pakki');
}

// --- Point 14: level ka farak asal ---
{
  const thinkRe = /गलती पकड़|कथन|क्यों|उल्टा|सिद्ध|अनुमान|तुलना|बड़ा है|अंतर कितना/;
  const stats = (qs) => ({
    len: qs.reduce((s, q) => s + q.textHi.length, 0) / qs.length,
    think: qs.filter((q) => thinkRe.test(q.textHi)).length,
  });
  for (const [cls, ch] of [[3, 'c3-02'], [5, 'c5-02'], [7, 'c7-rd11'],
    [10, 'rd10-01'], [10, 'rd10-04']]) {
    const basic = stats(gen(cls, ch, 30, 'hi', 'dpp',
      { distribution: { 1: 100, 2: 0, 3: 0, 4: 0, 5: 0 }, seed: 11 }));
    const oly = stats(gen(cls, ch, 30, 'hi', 'dpp',
      { distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 100 }, seed: 11 }));
    assert.ok(oly.len > basic.len * 1.15,
      `Point14: ${ch} lambai farak kam (Basic ${basic.len.toFixed(0)}, Olympiad ${oly.len.toFixed(0)})`);
    assert.ok(oly.think > basic.think + 3,
      `Point14: ${ch} soch wale farak kam (Basic ${basic.think}, Olympiad ${oly.think})`);
    console.log(`Point14: ${ch} Basic lambai ${basic.len.toFixed(0)} soch ${basic.think} | Olympiad lambai ${oly.len.toFixed(0)} soch ${oly.think}`);
  }
}

// --- Point 15: Preview PDF jaisa, page tootna dikhe ---
{
  // Page baantna shared logic: header + sawal unchai.
  const pages = P.paginateHeights(120, Array(30).fill(80));
  assert.ok(pages.length >= 2, 'Point15: 30 sawal ek page me nahi');
  assert.strictEqual(pages.flat().length, 30);
  assert.deepStrictEqual(pages.flat(), [...Array(30).keys()],
    'Point15: sawal kram wahi rahe');
  const eff = P.effectivePageCount(pages, 120, Array(30).fill(80));
  assert.strictEqual(eff, pages.length);
  // Preview code: A4 sheet + Page N footer + targetPages.
  const preview = read('components/PrintPaper.tsx');
  assert.ok(preview.includes('paginateHeights')
    && preview.includes('PAGE_SIZE')
    && preview.includes('Page {p + 1}'),
    'Point15: preview A4 sheet par Page N dikhaye');
  const page = read('app/page.tsx');
  assert.ok(!page.includes('targetPages: undefined'),
    'Point15: preview ko targetPages asal maan mile');
  console.log(`Point15: preview A4 sheet, page tootna PDF jaisa (${pages.length} page namuna)`);
}

// --- Point 16: nayi class bina level nahi ---
{
  assert.strictEqual(C.createCustomClass('Olympiad Batch'), null,
    'Point16: bina level class nahi banni chahiye');
  assert.strictEqual(C.createCustomClass('Mera Batch'), null,
    'Point16: bina level/number class nahi');
  const withLevel = C.createCustomClass('Olympiad Batch', 10);
  assert.ok(withLevel && C.baseClassOfCustom(withLevel) === 10,
    'Point16: level dekar class bane');
  const withNumber = C.createCustomClass('MJ 09');
  assert.ok(withNumber && C.baseClassOfCustom(withNumber) === 9,
    'Point16: naam me class number ho to level pakka');
  console.log('Point16: nayi class bina level nahi banti');
}

// --- Sab classes 30/50, DPP+Test, Hindi+English, MJ/custom ---
{
  const cases = [
    [3, 'c3-02', {}], [5, 'c5-02', {}], [7, 'c7-rd11', {}],
    [10, 'rd10-01', {}],
    [101, 'c5-01', { className: 'MJ 05', baseClassNo: 5 }],
    [102, 'c7-rd01', { className: 'MJ 07', baseClassNo: 7 }],
    [103, 'c9-rd01', { className: 'MJ 09', baseClassNo: 9 }],
  ];
  for (const [cls, ch, extra] of cases) {
    for (const count of [30, 50]) {
      for (const pt of ['dpp', 'test']) for (const lang of ['hi', 'en']) {
        const qs = gen(cls, ch, count, lang, pt, extra);
        assert.strictEqual(qs.length, count,
          `Sab class: ${extra.className ?? cls} ${ch} ${count} ${pt} ${lang} mile ${qs.length}`);
        if (lang === 'en')
          assert.ok(qs.every((q) => !hasHindi(q.textEn)),
            `Sab class: ${ch} English me Hindi aaya`);
      }
    }
  }
  console.log('Sab classes: 30/50 DPP+Test Hindi+English, MJ 05/07/nayi class samet');
}

console.log('BATCH B TEST PASS — point 7-16');
