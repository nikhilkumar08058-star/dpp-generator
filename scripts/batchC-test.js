// Batch C test (22 Dec 2026): point 17-24 asal code chala kar
// jaancho. Har point DPP + Test Paper dono, Hindi + English dono,
// sab classes (3-10, MJ 05, MJ 07, nayi custom class) ke niyam par.
// Run: NODE_PATH=$PWD/node_modules node scripts/batchC-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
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
const R = L('renameChapter.ts');
const H = L('historySearch.ts');
const PS = L('privacyScrub.ts');
const TC = L('translateChunks.ts');
const B = L('backup.ts');
const TS = L('teacherSync.ts');
const MK = L('marks.ts');
const FB = L('feedback.ts');

const dist = { 1: 20, 2: 20, 3: 20, 4: 20, 5: 20 };
function gen(cls, chapterId, count, lang, paperType, extra = {}) {
  const mcq = Math.round(count * 0.3);
  const res = G.generateQuestions({
    chapterIds: [chapterId], topicIds: extra.topicIds,
    bank: [], seed: extra.seed ?? 42,
    config: { count, mcqCount: mcq, includeMcq: true, language: lang,
      classNo: cls, distribution: dist, paperType,
      className: extra.className, baseClassNo: extra.baseClassNo },
  });
  return res.questions.filter((q) => q.status === 'approved');
}
const hasHindi = (s) => /[\u0900-\u097F]/.test(s ?? '');

// Purana rasta: sab classes DPP+Test Hindi+English exact count.
{
  const cases = [
    [3, 'c3-02', {}], [5, 'c5-02', {}], [7, 'c7-rd11', {}],
    [10, 'rd10-01', {}],
    [101, 'c5-02', { className: 'MJ 05', baseClassNo: 5 }],
    [102, 'c7-rd11', { className: 'MJ 07', baseClassNo: 7 }],
    [103, 'c6-rd03', { className: 'Evening Batch 6', baseClassNo: 6 }],
  ];
  for (const [cls, ch, extra] of cases)
    for (const pt of ['dpp', 'test']) for (const lang of ['hi', 'en']) {
      const qs = gen(cls, ch, 20, lang, pt, extra);
      assert.strictEqual(qs.length, 20,
        `Purana rasta: class ${cls} ${pt} ${lang} 20 nahi bane (${qs.length})`);
      if (lang === 'en')
        assert.ok(qs.every((q) => !hasHindi(q.textEn)),
          `Purana rasta: class ${cls} English me Hindi ghusa`);
    }
  console.log('Purana rasta: Class 3/5/7/10, MJ 05, MJ 07, nayi class — DPP+Test Hindi+English 20/20');
}

// --- Point 17: chapter naam sudharna ---
{
  const bank = [
    { id: 'q1', hybridClassNo: 101, hybridChapterName: 'Bhinn Galat',
      hybridSubTopicName: 'Jod', chapterId: 'photo-chapter:bhinn galat',
      topicId: 'photo-chapter-topic:bhinn galat' },
    { id: 'q2', hybridClassNo: 101, hybridChapterName: 'Bhinn Galat',
      hybridSubTopicName: 'Ghata', chapterId: 'photo-chapter:bhinn galat',
      topicId: 'photo-chapter-topic:bhinn galat' },
    { id: 'q3', hybridClassNo: 5, hybridChapterName: 'Bhinn Galat',
      hybridSubTopicName: 'Jod', chapterId: 'x', topicId: 'y' },
  ];
  const dpps = [
    { id: 'd1', title: 'DPP No. 4 · MJ 05 Maths — Bhinn Galat 100% (Teacher % plan)',
      chapterIds: ['photo-chapter:bhinn galat'], topicIds: [],
      questionIds: ['q1'], createdAt: '2026-12-20T10:00:00Z',
      config: { classNo: 101, paperType: 'dpp', paperNumber: 4,
        chapterName: 'Bhinn Galat', chapterNumber: 2 } },
    { id: 'd2', title: 'Test No. 1 · MJ 05 Maths — Bhinn Galat (Test Paper)',
      chapterIds: ['photo-chapter:bhinn galat'], topicIds: [],
      questionIds: ['q2'], createdAt: '2026-12-21T10:00:00Z',
      config: { classNo: 101, paperType: 'test', paperNumber: 1 } },
    { id: 'd3', title: 'DPP No. 1 · Class 5 — Bhinn Galat',
      chapterIds: ['c5-02'], topicIds: [], questionIds: ['q3'],
      createdAt: '2026-12-21T10:00:00Z',
      config: { classNo: 5, paperType: 'dpp', paperNumber: 1,
        chapterName: 'Bhinn Galat', chapterNumber: 1 } },
  ];
  const r = R.renameInState(bank, dpps, 101, 'Bhinn Galat', 'Fractions');
  assert.strictEqual(r.bankChanged, 2, 'Point17: MJ 05 bank ke 2 sawal badle');
  assert.strictEqual(r.bank[0].hybridChapterName, 'Fractions');
  assert.strictEqual(r.bank[0].chapterId, 'photo-chapter:fractions');
  assert.strictEqual(r.bank[2].hybridChapterName, 'Bhinn Galat',
    'Point17: dusri class ka wahi naam nahi chhua');
  assert.strictEqual(r.dpps[0].config.chapterName, 'Fractions');
  assert.strictEqual(r.dpps[0].config.chapterNumber, 2,
    'Point17: chapter number wahi raha');
  assert.strictEqual(r.dpps[0].config.paperNumber, 4);
  assert.ok(r.dpps[0].title.includes('Fractions')
    && !r.dpps[0].title.includes('Bhinn Galat'), 'Point17: History title naya naam');
  assert.ok(r.dpps[1].title.includes('Fractions'), 'Point17: Test Paper title bhi');
  assert.strictEqual(r.dpps[2].config.chapterName, 'Bhinn Galat',
    'Point17: dusri class ka record nahi chhua');
  // Numbering aage: naye naam se purane paper milen, agla number 3.
  const sameChapter = r.dpps.filter((d) => d.config.classNo === 101
    && d.config.chapterName === 'Fractions');
  const nextChapterNumber = Math.max(sameChapter.length,
    ...sameChapter.map((d) => d.config.chapterNumber ?? 0)) + 1;
  assert.strictEqual(nextChapterNumber, 3, 'Point17: numbering 1 se dobara nahi');
  // Sub-topic rename: sirf wahi sub-topic.
  const r2 = R.renameInState(r.bank, r.dpps, 101, 'Fractions', 'Fractions', 'Jod', 'Addition');
  assert.strictEqual(r2.bank[0].hybridSubTopicName, 'Addition');
  assert.strictEqual(r2.bank[1].hybridSubTopicName, 'Ghata');
  assert.strictEqual(r2.bank[2].hybridSubTopicName, 'Jod',
    'Point17: dusri class ka sub-topic nahi chhua');
  // Photo record rename.
  const recs = R.renameInPhotoRecords(
    [{ id: 'p1', classNo: 101, chapterName: 'Bhinn Galat', subTopicName: '',
       chapterId: 'photo-chapter:bhinn galat', topicId: 't' },
     { id: 'p2', classNo: 5, chapterName: 'Bhinn Galat', subTopicName: '',
       chapterId: 'x', topicId: 't' }],
    101, 'Bhinn Galat', 'Fractions');
  assert.strictEqual(recs[0].chapterName, 'Fractions');
  assert.strictEqual(recs[0].chapterId, 'photo-chapter:fractions');
  assert.strictEqual(recs[1].chapterName, 'Bhinn Galat');
  // Sync: rename ke baad dusre device se chapter dohra na aaye.
  const snap = (topics, at) => ({ version: 1, updatedAt: at, deletions: {},
    keys: { 'dpp-teaching-my-topics-v1': JSON.stringify({ '101': topics }) } });
  const merged = TS.mergeSnapshots(
    snap([{ id: 't1', name: 'Bhinn Galat', status: 'ongoing',
      subs: [{ id: 's1', name: 'Jod', status: 'ongoing' }] }], 1000),
    snap([{ id: 't1', name: 'Fractions', status: 'ongoing',
      subs: [{ id: 's1', name: 'Addition', status: 'ongoing' }] }], 2000));
  const topics = JSON.parse(merged.keys['dpp-teaching-my-topics-v1'])['101'];
  assert.strictEqual(topics.length, 1, 'Point17: sync me chapter dohra nahi');
  assert.strictEqual(topics[0].name, 'Fractions');
  assert.strictEqual(topics[0].subs.length, 1, 'Point17: sync me sub-topic dohra nahi');
  assert.strictEqual(topics[0].subs[0].name, 'Addition');
  // UI rasta hai.
  const teach = read('components/TeachingSection.tsx');
  assert.ok(teach.includes('Naam sudharo') && teach.includes('onRename'),
    'Point17: Teaching me naam sudharne ka button');
  console.log('Point17: naam sudhra — bank, DPP+Test record, numbering, sync sab surakshit');
}

// --- Point 18: History khoj ---
{
  const mk = (id, title, cfg, createdAt) => ({ id, title, chapterIds: [],
    topicIds: [], questionIds: ['q'], createdAt,
    scheduledFor: createdAt.slice(0, 10), config: cfg });
  const dpps = [
    mk('a', 'DPP No. 3 · Class 10 Maths — Real Numbers', { classNo: 10,
      paperType: 'dpp', paperNumber: 3, chapterName: 'Real Numbers',
      language: 'hi' }, '2026-12-20T09:00:00Z'),
    mk('b', 'Test No. 2 · MJ 05 Maths — Fractions (Test Paper)', { classNo: 101,
      className: 'MJ 05', paperType: 'test', paperNumber: 2,
      language: 'en', paperDate: '2026-12-25' }, '2026-12-22T09:00:00Z'),
    mk('c', 'DPP No. 4 · Class 10 Maths — Polynomials', { classNo: 10,
      paperType: 'dpp', paperNumber: 4, chapterName: 'Polynomials',
      language: 'en' }, '2026-12-22T11:00:00Z'),
  ];
  const ids = (list) => list.map((d) => d.id);
  assert.deepStrictEqual(ids(H.filterHistory(dpps, { query: 'real numbers' })), ['a']);
  assert.deepStrictEqual(ids(H.filterHistory(dpps, { query: 'Fractions' })), ['b']);
  assert.deepStrictEqual(ids(H.filterHistory(dpps, { query: '22 Dec 2026' })), ['b', 'c']);
  assert.deepStrictEqual(ids(H.filterHistory(dpps, { query: '2026-12-20' })), ['a']);
  assert.deepStrictEqual(ids(H.filterHistory(dpps, { query: 'DPP 3' })), ['a']);
  assert.deepStrictEqual(ids(H.filterHistory(dpps, { query: 'test paper' })), ['b']);
  assert.deepStrictEqual(ids(H.filterHistory(dpps, { type: 'test' })), ['b']);
  assert.deepStrictEqual(ids(H.filterHistory(dpps, { type: 'dpp' })), ['a', 'c']);
  assert.deepStrictEqual(ids(H.filterHistory(dpps, { date: '2026-12-22' })), ['b', 'c']);
  assert.deepStrictEqual(ids(H.filterHistory(dpps, { date: '2026-12-25' })), ['b'],
    'Point18: paper date se bhi mile');
  assert.deepStrictEqual(ids(H.filterHistory(dpps,
    { query: 'polynomials', type: 'test' })), [], 'Point18: khoj+type dono lagein');
  assert.deepStrictEqual(ids(H.filterHistory(dpps, {})), ['a', 'b', 'c']);
  const page = read('app/page.tsx');
  assert.ok(page.includes('historyQuery') && page.includes('filterHistory'),
    'Point18: History khoj screen par');
  console.log('Point18: chapter, date, DPP/Test, number — sabse khoj chali');
}

// --- Point 19: Talk Me privacy poori ---
{
  const dirty = 'Owner Manish Kumar Mandal hai, email manishsir1221@gmail.com '
    + 'aur studypointakbarnagar2023@gmail.com, Ren sir aur मनीष कुमार मंडल';
  const clean = PS.scrubPrivateText(dirty);
  assert.ok(!/Manish|Kumar|Mandal|@gmail|मनीष/.test(clean),
    `Point19: naam/email bacha: ${clean}`);
  assert.ok(!PS.hasPrivateText(clean), 'Point19: saaf text me private nahi');
  assert.ok(PS.hasPrivateText(dirty), 'Point19: ganda text pehchana');
  const copy = FB.feedbackCopyText({ name: 'Manish Kumar Mandal', type: 'problem',
    message: 'mera email x@y.com hai, Manish Kumar Mandal ko bolo',
    page: 'home', chapter: '', level: '' });
  assert.ok(!/Manish|Kumar|Mandal|x@y\.com/.test(copy),
    `Point19: copy text me naam/email: ${copy}`);
  const chat = read('app/api/chat/route.ts');
  assert.ok(chat.includes('scrubPrivateText') && chat.includes('scrubReply(fallbackChat'),
    'Point19: AI aur fallback dono jawab saaf');
  const fb = read('lib/feedback.ts');
  assert.ok(fb.includes('scrubInput'), 'Point19: saar bhejne se pehle saaf');
  console.log('Point19: poora naam aur email jawab/saar/copy — kahin nahi bacha');
}

// --- Point 20: bada anuvaad tez, aadha bache ---
(async () => {
  // Tez: 6 tukde, har 60ms, 3 saath — sequential 360ms se kam.
  const t0 = Date.now();
  const saved = [];
  const run = await TC.runChunks(6, async (i) => {
    await new Promise((r) => setTimeout(r, 60));
    return i === 5 ? null : [`t${i}`]; // aakhiri fail
  }, { concurrency: 3, onChunkDone: (i) => saved.push(i) });
  const took = Date.now() - t0;
  assert.ok(took < 300, `Point20: saath-saath tez nahi (${took}ms)`);
  assert.deepStrictEqual(run.failedIndexes, [5]);
  assert.strictEqual(run.doneCount, 5);
  assert.deepStrictEqual(saved.sort(), [0, 1, 2, 3, 4],
    'Point20: ho gaya hissa turant save hua');
  // Dobara try: sirf bacha tukda.
  const retry = await TC.runChunks(1, async () => ['t5'], { concurrency: 3 });
  assert.strictEqual(retry.doneCount, 1);
  const page = read('app/page.tsx');
  assert.ok(page.includes('runChunks(chunks.length')
    && page.includes('saveEnglishNow(touched)'),
    'Point20: page par tukde saath + turant save');
  console.log(`Point20: 6 tukde ${took}ms me, aakhiri fail par 5 save bache`);

  // --- Point 21: backup kharab file / aadha restore ---
  const fakeStorage = (initial = {}, failKeys = new Set()) => {
    const map = new Map(Object.entries(initial));
    return { map,
      getItem: (k) => map.has(k) ? map.get(k) : null,
      setItem: (k, v) => { if (failKeys.has(k)) throw new Error('full');
        map.set(k, String(v)); },
      removeItem: (k) => map.delete(k) };
  };
  const goodState = JSON.stringify({ progress: {}, bank: [{ id: 'q1' }],
    dpps: [], attempts: [], students: [], jobs: [] });
  const phone = fakeStorage({
    'dpp-generator-state-v1': goodState,
    'dpp-teaching-my-topics-v1': JSON.stringify({ '10': [{ id: 't1', name: 'Real Numbers' }] }),
    'dpp-session-v1': JSON.stringify({ id: 's1', name: '2026-27' }),
  });
  const backup = B.createBackup(phone, 1000);
  // Kharab session wali file: parse par hi ruke, device na chhue.
  const corrupt = JSON.parse(JSON.stringify(backup));
  corrupt.snapshot.keys['dpp-session-v1'] = JSON.stringify('garbage');
  assert.strictEqual(B.parseBackup(JSON.stringify(corrupt)), null,
    'Point21: kharab session file roki gayi');
  const corrupt2 = JSON.parse(JSON.stringify(backup));
  corrupt2.snapshot.keys['dpp-generator-state-v1'] = JSON.stringify(123);
  assert.strictEqual(B.parseBackup(JSON.stringify(corrupt2)), null,
    'Point21: kharab state file roki gayi');
  const corrupt3 = JSON.parse(JSON.stringify(backup));
  corrupt3.snapshot.keys['dpp-teaching-my-topics-v1'] = JSON.stringify([1, 2]);
  assert.strictEqual(B.parseBackup(JSON.stringify(corrupt3)), null,
    'Point21: kharab teaching file roki gayi');
  // Aadha restore fail: purana record wapas (rollback).
  const device = fakeStorage({
    'dpp-generator-state-v1': JSON.stringify({ progress: {}, bank: [{ id: 'old' }],
      dpps: [], attempts: [], students: [], jobs: [] }),
    'dpp-session-v1': JSON.stringify({ id: 'old-session', name: '' }),
  }, new Set(['dpp-teaching-my-topics-v1']));
  const parsed = B.parseBackup(JSON.stringify(backup));
  assert.ok(parsed, 'Point21: sahi file pehchani');
  let err = null;
  try {
    B.restoreBackup(device, parsed, TS.collectSnapshot(device, 500), 2000);
  } catch (e) { err = e; }
  assert.ok(err && err.rolledBack === true && !err.partialRestore,
    'Point21: aadha fail par rollback nishan');
  assert.strictEqual(JSON.parse(device.getItem('dpp-session-v1')).id, 'old-session',
    'Point21: session purana wala wapas');
  assert.strictEqual(JSON.parse(device.getItem('dpp-generator-state-v1')).bank[0].id,
    'old', 'Point21: bank purana wala wapas — kuch nahi badla sach me');
  // Rollback bhi fail: partialRestore saaf nishan.
  const device2 = fakeStorage({
    'dpp-generator-state-v1': goodState,
    'dpp-session-v1': JSON.stringify({ id: 'old-session', name: '' }),
  });
  const origSet = device2.setItem;
  let calls = 0;
  device2.setItem = (k, v) => { calls++;
    if (calls > 1) throw new Error('full'); origSet(k, v); };
  err = null;
  try {
    B.restoreBackup(device2, parsed, TS.collectSnapshot(device2, 500), 2000);
  } catch (e) { err = e; }
  assert.ok(err && err.partialRestore === true,
    'Point21: rollback fail par partial nishan — jhootha kuch-nahi-badla nahi');
  const page21 = read('app/page.tsx');
  assert.ok(page21.includes('partialRestore'),
    'Point21: screen par imaandaar message');
  console.log('Point21: kharab file ruki, aadha restore rollback, partial saaf bola');

  // --- Point 22: English me Roman Hindi nahi, sahi naam ---
  {
    const files = ['app/page.tsx', 'components/TeachingSection.tsx',
      'components/GetPercentageSection.tsx', 'components/FeedbackAssistant.tsx',
      'components/InstallApp.tsx', 'components/SessionSection.tsx'];
    const words = /\b(hai|hain|karo|nahi|banao|dabao|raha|gaya|gayi|sawal|chahiye|rakho|bharo|chuno|bhejo|dekho|milega|chalega|theek|thoda|intezaar|hissa|hisaab|kul|kam hai|zyada|pakka|khud|ban raha)\b/i;
    for (const f of files) {
      const src = read(f);
      for (const m of src.matchAll(/\bL\(/g)) {
        // Pehla argument (English) nikalo.
        let j = m.index + 2, depth = 0, cur = '', inS = null, esc = false;
        for (; j < src.length; j++) {
          const c = src[j];
          if (inS) { cur += c;
            if (esc) esc = false; else if (c === '\\') esc = true;
            else if (c === inS) inS = null; continue; }
          if (c === '"' || c === "'" || c === '`') { inS = c; cur += c; continue; }
          if ('([{'.includes(c)) depth++;
          if (')]}'.includes(c)) { if (!depth) break; depth--; }
          if (c === ',' && !depth) break;
          cur += c;
        }
        const en = cur.replace(/\$\{[^}]*\}/g, '');
        assert.ok(!words.test(en),
          `Point22: ${f} English me Roman Hindi: ${en.trim().slice(0, 100)}`);
      }
    }
    const page = read('app/page.tsx');
    assert.ok(page.includes('paperNameOf(genPaperType)'),
      'Point22: banner sahi naam bole');
    assert.ok(!page.includes('Building your DPP…'),
      'Point22: Test Paper par DPP ban raha hai nahi');
    assert.ok(page.includes('setGenPaperType(paperType)'),
      'Point22: Get se paper prakar banner tak');
    const get = read('components/GetPercentageSection.tsx');
    assert.ok(get.includes('const paperName = props.paperType'),
      'Point22: Get galti me sahi naam');
    console.log('Point22: English me Roman Hindi 0, Test Paper ka sahi naam har jagah');
  }

  // --- Point 23: phone header/button, takraav band ---
  {
    const css = read('app/globals.css');
    assert.ok(css.includes('.btn { @apply inline-flex min-h-[48px]'),
      'Point23: har button 48px bada');
    assert.ok(css.includes('.input { @apply min-h-[48px]'),
      'Point23: box bhi dabane/likhne layak');
    const page = read('app/page.tsx');
    assert.ok(page.includes('right-[84px]') && page.includes('lg:right-[104px]'),
      'Point23: taiyaar bar Talk Me se nahi takrayega');
    assert.ok(page.includes('flex-col items-start'),
      'Point23: phone header saaf stack');
    const install = read('components/InstallApp.tsx');
    assert.ok(install.includes('bottom-[160px]'),
      'Point23: banner Talk Me/bar ke upar');
    const talk = read('components/FeedbackAssistant.tsx');
    assert.ok(talk.includes('min-h-[44px] min-w-[44px]'),
      'Point23: Talk Me chhote button bhi bade');
    console.log('Point23: phone header saaf, button bade, takraav band');
  }

  // --- Point 24: dusra Test Paper pehle ke marks na badle ---
  {
    const qs = [
      { id: 'm1', type: 'mcq', textHi: 'x', marks: 1 },
      { id: 's1', type: 'solve', textHi: 'a'.repeat(200), marks: 2 },
      { id: 's2', type: 'solve', textHi: 'b'.repeat(400), marks: 3 },
      { id: 's3', type: 'solve', textHi: 'c'.repeat(600), marks: 5 },
    ];
    const cfg1 = { paperType: 'test', testMarks: 11,
      testSubjectiveMarks: { two: 1, three: 1, five: 1 },
      questionMarks: MK.questionMarksOf(qs) };
    // Dusra paper wahi sawal ulta marks dekar bank badal de.
    const bankAfter = qs.map((q) => ({ ...q,
      marks: q.id === 's1' ? 5 : q.id === 's3' ? 2 : q.marks }));
    const restored1 = MK.restoreTestMarks(bankAfter, cfg1);
    assert.deepStrictEqual(restored1.map((q) => q.marks), [1, 2, 3, 5],
      'Point24: pehla paper apne marks par pakka');
    assert.strictEqual(MK.totalMarksOf(restored1), 11);
    const cfg2 = { ...cfg1, questionMarks: MK.questionMarksOf(bankAfter) };
    const restored2 = MK.restoreTestMarks(qs, cfg2);
    assert.deepStrictEqual(restored2.map((q) => q.marks), [1, 5, 3, 2],
      'Point24: dusra paper bhi apne marks par');
    // DPP par marks nahi lagenge.
    assert.deepStrictEqual(
      MK.restoreTestMarks(qs, { paperType: 'dpp' }).map((q) => q.marks),
      [1, 2, 3, 5], 'Point24: DPP rasta waisa hi');
    const page = read('app/page.tsx');
    assert.ok(page.includes('questionMarks: paperType === "test"')
      && page.includes('questionMarks: effConfig.paperType === "test"'),
      'Point24: dono raste paper record me marks save karein');
    assert.ok(!page.includes('marksById'),
      'Point24: bank par marks chipkana band');
    console.log('Point24: har Test Paper ke marks usi ke record me pakke');
  }

  console.log('Batch C: saare point 17-24 pass');
})().catch((e) => { console.error(e); process.exit(1); });
