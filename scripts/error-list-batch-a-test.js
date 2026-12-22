// Error list Batch A (point 1-7) test — 22 Dec 2026 raat wali
// user-like jaanch ke baad. Har fix DPP aur Test Paper dono,
// sab classes (3-10, MJ 05, MJ 07, nayi custom), Hindi-English.
// Asal teacher rasta: chapter naam type karke, sub-topic baant
// kar, Mix on karke — DPP/Test Paper smooth bane, atakna nahi.
// Run: NODE_PATH=$PWD/node_modules node scripts/error-list-batch-a-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const L = (...p) => require(path.join(__dirname, '..', 'lib', ...p));
const G = L('generator.ts'), S = L('syllabus.ts'), P = L('getPlan.ts');
const PDF = L('pdf.ts'), Q = L('questionQuality.ts'), SY = L('teacherSync.ts');
const SUB = L('class10SubTemplates.ts');

const PRESETS = {
  basic: { 1: 70, 2: 30, 3: 0, 4: 0, 5: 0 },
  moderate: { 1: 30, 2: 0, 3: 50, 4: 20, 5: 0 },
  advance: { 1: 0, 2: 0, 3: 35, 4: 45, 5: 20 },
  olympiad: { 1: 0, 2: 0, 3: 0, 4: 25, 5: 75 },
};
const MIX = { 1: 20, 2: 20, 3: 20, 4: 20, 5: 20 };
function gen(chapterId, count, mcq, lang, paperType, extra = {}, topicIds) {
  const res = G.generateQuestions({
    chapterIds: [chapterId], topicIds, bank: [], seed: 42,
    config: { count, mcqCount: mcq, includeMcq: mcq > 0, language: lang,
      paperType, layer: 'bihar_board', distribution: MIX, ...extra },
  });
  return { res, ap: res.questions.filter((q) => q.status === 'approved') };
}
const DEVA = /[\u0900-\u097f]/;

// ---- Point 1: chapter naam akela sub-topic --------------------
for (const [cls, name, className, base, wantSub] of [
  [105, 'Patterns', 'MJ 05', 5, 'Patterns'],
  [105, 'Symmetry', 'MJ 05', 5, 'Symmetry'],
  [105, 'Pattern', 'MJ 05', 5, 'Patterns'],
  [4, 'Patterns', undefined, undefined, 'Patterns'],
  [3, 'Patterns', undefined, undefined, 'Patterns'],
  [3, 'Shapes', undefined, undefined, 'Shapes'],
]) {
  const m = P.matchChapterNameAsSubTopic(cls, name, className, base);
  assert(m, `P1 ${name} class ${cls}: bandish mile`);
  assert.strictEqual(m.matchedName, wantSub, `P1 ${name} -> ${wantSub}`);
  for (const [paperType, count, mcq] of [['dpp', 30, 15], ['test', 50, 50]]) {
    for (const lang of ['hi', 'en']) {
      const { ap } = gen(m.chapter.id, count, mcq, lang, paperType,
        { classNo: cls, className, baseClassNo: base }, [m.topicId]);
      assert.strictEqual(ap.length, count,
        `P1 ${name} ${paperType} ${lang}: ${ap.length}/${count} smooth bane`);
      assert(ap.every((q) => q.topicId === m.topicId),
        `P1 ${name} ${paperType} ${lang}: dusra sub-topic ghusa`);
    }
  }
  console.log(`P1 ${className || 'Class ' + cls} "${name}" akela: sirf ${wantSub}, DPP30+Test50 hi/en pakke`);
}
// Poora chapter naam = poora chapter, bandish nahi.
assert.strictEqual(P.matchChapterNameAsSubTopic(105, 'Symmetry and Patterns', 'MJ 05', 5), null);
assert.strictEqual(P.matchChapterNameAsSubTopic(6, 'Symmetry'), null);
assert.strictEqual(P.matchChapterNameAsSubTopic(10, 'Real Numbers'), null);
console.log('P1 poora chapter naam: bandish nahi, poora chapter chalega');

// ---- Point 2: DPP 50 tak, Test 100 ---------------------------
{
  const ch = S.RD10_CHAPTERS[0];
  const dpp = gen(ch.id, 100, 50, 'hi', 'dpp', { classNo: 10 });
  assert(dpp.ap.length <= 50, `P2 DPP 100 maanga to ${dpp.ap.length} bane, 50 se zyada nahi`);
  const test = gen(ch.id, 100, 100, 'hi', 'test', { classNo: 10 });
  assert.strictEqual(test.ap.length, 100, `P2 Test 100: ${test.ap.length}/100`);
  const get = fs.readFileSync(path.join(__dirname, '..', 'components', 'GetPercentageSection.tsx'), 'utf8');
  assert(get.includes('filter((n) => n <= maxCount)'), 'P2 DPP me 100 button nahi dikhega');
  assert(get.includes('props.paperType === "test" ? 100 : 50'), 'P2 maxCount paper se');
  console.log(`P2 DPP cap ${dpp.ap.length} (100 maanga tha), Test 100 pakka, DPP me 100 button band`);
}

// ---- Point 3: Class 10 ke 11 sub-topic -----------------------
{
  // Registry asal template se mile.
  const actual = new Set();
  for (const tpls of Object.values(SUB.CLASS10_SUB_TEMPLATES))
    for (const t of tpls) actual.add(t(G.rng(12345), 3).topicId);
  assert.deepStrictEqual([...S.RD10_SUB_TEMPLATE_TOPICS].sort(), [...actual].sort(),
    'P3 registry asal sub-template se mile');
  const eleven = [];
  for (const ch of S.RD10_CHAPTERS) for (const t of ch.topics)
    if (!(Object.values(ch.topicMap ?? {}).includes(t.id))) eleven.push([ch, t]);
  assert.strictEqual(eleven.length, 11, `P3 topicMap bina sub-topic ${eleven.length}`);
  for (const [ch, t] of eleven) {
    const sm = P.matchTeachingSubTopic(ch, t.nameEn);
    assert(sm && sm.hasQuestions, `P3 ${t.nameEn} hasQuestions`);
    for (const [paperType, count, mcq] of [['dpp', 30, 15], ['test', 50, 25]]) {
      for (const lang of ['hi', 'en']) {
        const { ap } = gen(ch.id, count, mcq, lang, paperType, { classNo: 10 }, [t.id]);
        assert.strictEqual(ap.length, count,
          `P3 ${ch.nameEn} — ${t.nameEn} akela ${paperType} ${lang}: ${ap.length}/${count}`);
        assert(ap.every((q) => q.topicId === t.id), `P3 ${t.nameEn}: dusra sub-topic ghusa`);
      }
    }
  }
  console.log('P3 11 sub-topic: akela DPP30 + Test50, hi/en, sab pakke');
  // Mix/poora chapter: har sub-topic dikhe (chup-chaap gayab nahi).
  for (const ch of S.RD10_CHAPTERS) {
    const { ap } = gen(ch.id, 50, 25, 'hi', 'dpp', { classNo: 10 });
    assert.strictEqual(ap.length, 50, `P3 Mix ${ch.nameEn}: ${ap.length}/50`);
    const topics = new Set(ap.map((q) => q.topicId));
    const missing = ch.topics.filter((t) => !topics.has(t.id));
    assert.strictEqual(missing.length, 0,
      `P3 Mix ${ch.nameEn}: gayab sub-topic ${missing.map((t) => t.nameEn)}`);
  }
  console.log('P3 Mix poora chapter: Class 10 ke 15 chapter, koi sub-topic gayab nahi');
}

// ---- Point 4: English Answer Key -----------------------------
{
  let papers = 0, badPapers = 0, total = 0, bad = 0;
  for (const ch of S.ALL_CHAPTERS) {
    if (ch.id.startsWith('ch')) continue;
    for (const paperType of ['dpp', 'test']) {
      const { ap } = gen(ch.id, 30, 15, 'en', paperType, { classNo: ch.classNo });
      assert.strictEqual(ap.length, 30, `P4 ${ch.nameEn} ${paperType} en smooth: ${ap.length}/30`);
      papers++; let pb = 0;
      for (const q of ap) {
        total++;
        const a = PDF.answerText(q, true);
        if (DEVA.test(a) || a.includes('being translated')) { bad++; pb++; }
        assert(q.answerEn && !DEVA.test(q.answerEn),
          `P4 ${ch.nameEn}: answerEn pakka ho (${q.answer})`);
      }
      if (pb) badPapers++;
    }
  }
  assert.strictEqual(bad, 0, `P4 English key Hindi jawab ${bad}`);
  console.log(`P4 English Answer Key: ${papers} paper, ${total} jawab, Hindi jawab 0 (pehle 882 me 648 paper kharab the)`);
}

// ---- Point 5: sync par chuni photo/PDF -----------------------
{
  const page = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');
  assert(!page.includes('key={sessionEpoch}'), 'P5 sync par section remount band');
  assert(page.includes('<TeachingSection syncEpoch={sessionEpoch}'), 'P5 Teaching syncEpoch prop');
  const teach = fs.readFileSync(path.join(__dirname, '..', 'components', 'TeachingSection.tsx'), 'utf8');
  assert(teach.includes('}, [syncEpoch]);'), 'P5 Teaching sirf record dobara padhe');
  // Photo record merge: ek chapter ki alag photo gayab na ho.
  const rec = (id, photoPath) => ({ id, classNo: 105, chapterName: 'Patterns',
    subTopicName: '', chapterId: 'c5-11', topicId: 'c5-11-t2', note: '',
    photoPath, createdAt: '2026-12-22' });
  const snap = (records, at) => ({ version: 1, updatedAt: at,
    keys: { 'dpp-hybrid-photo-records-v1': JSON.stringify(records) }, deletions: {} });
  const merged = SY.mergeSnapshots(
    snap([rec('p1', 'feedback-images/a.jpg')], 1000),
    snap([rec('p2', 'feedback-images/b.jpg')], 2000));
  const records = JSON.parse(merged.keys['dpp-hybrid-photo-records-v1']);
  assert.strictEqual(records.length, 2, `P5 dono photo record bachein (${records.length})`);
  console.log('P5 sync: remount band (chuni photo/PDF bachegi), photo record merge me dono bache');
}

// ---- Point 6: toota vaakya + English dusra hissa -------------
{
  for (const bad of ['यह भी ?', 'क्षेत्रफल कितना है और ?', 'मान निकालिए, यह भी।',
    'Also find this also ?', 'What is the area and ?'])
    assert(Q.incompleteProblem(`एक त्रिभुज का ${bad} निकालिए।`) || Q.incompleteProblem(bad),
      `P6 toota vaakya ruke: ${bad}`);
  assert(Q.englishMissingPartProblem(
    'गोले का आयतन निकालिए। त्रिज्या दोगुनी करने पर आयतन कितना होगा और क्यों?',
    'Sphere radius 7 cm. Volume.'));
  assert.strictEqual(Q.englishMissingPartProblem(
    'घनाभ का आयतन निकालिए। उसकी तिरछी ऊँचाई भी निकालिए।',
    'Cuboid volume and slant height.'), null);
  // Generation me English paper ka koi sawal dusra hissa khoye nahi.
  let checked = 0;
  for (const ch of S.ALL_CHAPTERS) {
    if (ch.id.startsWith('ch')) continue;
    const { ap } = gen(ch.id, 30, 15, 'en', 'dpp', { classNo: ch.classNo });
    assert.strictEqual(ap.length, 30, `P6 ${ch.nameEn} en DPP smooth ${ap.length}/30`);
    for (const q of ap) {
      checked++;
      assert(!/(भी|और|तथा|या)\s*\?/.test(q.textHi), `P6 toota vaakya: ${q.textHi}`);
      assert.strictEqual(Q.englishMissingPartProblem(q.textHi, q.textEn), null,
        `P6 English dusra hissa gayab: ${q.textEn} | ${q.textHi}`);
    }
  }
  console.log(`P6 toota vaakya band, English dusra hissa pakka (${checked} sawal jaanche)`);
}

// ---- Point 7: Olympiad Advance se halka nahi -----------------
{
  const score = (q) => q.textHi.length / 55
    + q.solutionHi.split(/[।\n]/).filter((x) => x.trim()).length * 0.7
    + (q.figure ? 1.5 : 0)
    + (/गलती पकड़|कथन की जाँच|अनुमान|कौन-सा मान बड़ा|उल्टा|सिद्ध|क्यों|दो विद्यार्थियों/.test(q.textHi) ? 3 : 0);
  const stats = {};
  for (const [lv, dist] of Object.entries(PRESETS)) {
    let n = 0, sc = 0, len = 0, think = 0;
    for (const ch of S.ALL_CHAPTERS) {
      if (ch.id.startsWith('ch')) continue;
      const res = G.generateQuestions({ chapterIds: [ch.id], bank: [], seed: 42,
        config: { count: 20, mcqCount: 10, includeMcq: true, language: 'hi',
          paperType: 'dpp', layer: 'bihar_board', distribution: dist, classNo: ch.classNo } });
      const ap = res.questions.filter((q) => q.status === 'approved');
      assert.strictEqual(ap.length, 20, `P7 ${lv} ${ch.nameEn} smooth ${ap.length}/20`);
      for (const q of ap) { n++; sc += score(q); len += q.textHi.length;
        if (/गलती|कथन|अनुमान|क्यों|सिद्ध|उल्टा|तुलना|कौन-सा/.test(q.textHi)) think++; }
    }
    stats[lv] = { score: sc / n, len: len / n, think: think / n };
    console.log(`P7 ${lv}: score ${stats[lv].score.toFixed(2)}, lambai ${Math.round(stats[lv].len)}, soch ${Math.round(stats[lv].think * 100)}%`);
  }
  assert(stats.basic.score < stats.moderate.score, 'P7 Basic < Moderate');
  assert(stats.moderate.score < stats.advance.score, 'P7 Moderate < Advance');
  assert(stats.olympiad.score > stats.advance.score + 0.15,
    `P7 Olympiad Advance se saaf bhaari (${stats.olympiad.score.toFixed(2)} vs ${stats.advance.score.toFixed(2)})`);
  assert(stats.olympiad.len > stats.advance.len, 'P7 Olympiad lambai zyada');
}

// ---- Smooth kasauti: asal teacher rasta har class ------------
{
  // Har class ka ek chapter naam type karke DPP30 + Test50 hi/en.
  const byClass = {};
  for (const ch of S.ALL_CHAPTERS) {
    if (ch.id.startsWith('ch') || byClass[ch.classNo]) continue;
    byClass[ch.classNo] = ch;
  }
  for (const [cls, ch] of Object.entries(byClass)) {
    const m = P.matchTeachingTopic(Number(cls), ch.nameEn);
    assert(m && m.chapter.id === ch.id, `smooth Class ${cls} naam match`);
    for (const [paperType, count, mcq] of [['dpp', 30, 15], ['test', 50, 25]]) {
      for (const lang of ['hi', 'en']) {
        const { ap } = gen(ch.id, count, mcq, lang, paperType, { classNo: Number(cls) });
        assert.strictEqual(ap.length, count,
          `smooth Class ${cls} ${ch.nameEn} ${paperType} ${lang}: ${ap.length}/${count}`);
      }
    }
  }
  console.log('Smooth: Class 3-10 naam type karke DPP30+Test50 hi/en, sab bane');
}
console.log('error-list Batch A test pass');
