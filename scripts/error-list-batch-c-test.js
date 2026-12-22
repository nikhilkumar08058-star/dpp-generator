// Error list Batch C (point 15-20) test — 22 Dec 2026 raat wali
// user-like jaanch ke baad. Har fix DPP aur Test Paper dono,
// sab classes (3-10, MJ 05, MJ 07, nayi custom), Hindi-English.
// Asal teacher rasta: paper smooth bane, atakna/rukna/galti nahi.
// Run: NODE_PATH=$PWD/node_modules node scripts/error-list-batch-c-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const store = new Map();
global.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
const L = (...p) => require(path.join(__dirname, '..', 'lib', ...p));
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const G = L('generator.ts'), S = L('syllabus.ts');
const DC = L('dayCommand.ts'), RN = L('renameChapter.ts');
const B = L('backup.ts'), TS = L('teacherSync.ts');
const F = L('figure.ts'), M = L('mcqOptions.ts'), V = L('version.ts');

const MIX = { 1: 20, 2: 20, 3: 20, 4: 20, 5: 20 };
function gen(cls, chapterId, count, mcq, lang, paperType, extra = {}, seed = 42) {
  const res = G.generateQuestions({
    chapterIds: [chapterId], bank: [], seed,
    config: { count, mcqCount: mcq, includeMcq: mcq > 0, language: lang,
      classNo: cls, distribution: MIX, paperType, ...extra },
  });
  return res.questions.filter((q) => q.status === 'approved');
}
const hasHindi = (s) => /[ऀ-ॿ]/.test(s ?? '');

// Purana rasta: sab class DPP+Test Hindi+English exact, atakna nahi.
{
  const cases = [
    [3, 'c3-02', {}], [4, 'c4-02', {}], [5, 'c5-02', {}],
    [6, 'c6-rd03', {}], [7, 'c7-rd11', {}], [8, 'c8-rd03', {}],
    [9, 'c9-rd20', {}], [10, 'rd10-01', {}],
    [101, 'c5-02', { className: 'MJ 05', baseClassNo: 5 }],
    [102, 'c7-rd11', { className: 'MJ 07', baseClassNo: 7 }],
    [103, 'c6-rd03', { className: 'Evening Batch 6', baseClassNo: 6 }],
  ];
  for (const [cls, ch, extra] of cases)
    for (const pt of ['dpp', 'test']) for (const lang of ['hi', 'en']) {
      const qs = gen(cls, ch, 20, 10, lang, pt, extra);
      assert.strictEqual(qs.length, 20,
        `Purana rasta class ${cls} ${pt} ${lang}: ${qs.length}/20`);
      if (lang === 'en')
        assert.ok(qs.every((q) => !hasHindi(q.textEn)),
          `Purana rasta class ${cls} English me Hindi ghusa`);
    }
  console.log('Purana rasta: Class 3-10, MJ 05, MJ 07, nayi class — DPP+Test Hindi+English 20/20');
}

// ---- Point 15: naya din khaali, usi din bhara bacha rahe ----
{
  const today = DC.localDayKey(new Date(2026, 11, 22, 23, 59));
  assert.strictEqual(today, '2026-12-22');
  assert.ok(DC.isTodayStamp('2026-12-22', new Date(2026, 11, 22, 0, 1)),
    'P15 usi din ka bhara chalega');
  assert.ok(!DC.isTodayStamp('2026-12-22', new Date(2026, 11, 23, 0, 1)),
    'P15 kal ka bhara agle din nahi lagega');
  assert.ok(!DC.isTodayStamp(undefined), 'P15 bina nishan purana record khaali');
  assert.ok(!DC.isTodayStamp('garbage'), 'P15 kharab nishan khaali');
  // Sync: kal ka % aaj ke plan ko na bigade, aaj ka hi bache.
  const snap = (plan, at) => ({ version: 1, updatedAt: at, deletions: {},
    keys: { 'dpp-get-percentage-v7': JSON.stringify(plan) } });
  const kal = snap({ day: '2026-12-21', byClass: { '10': { t1: { pct: 100 } } },
    split: { mcq: 20, subjective: 0 } }, 2000);
  const aaj = snap({ day: '2026-12-22', byClass: { '10': { t2: { pct: 100 } } },
    split: { mcq: 10, subjective: 10 } }, 1000);
  for (const merged of [TS.mergeSnapshots(kal, aaj), TS.mergeSnapshots(aaj, kal)]) {
    const plan = JSON.parse(merged.keys['dpp-get-percentage-v7']);
    assert.strictEqual(plan.day, '2026-12-22', 'P15 sync me aaj ka din jeeta');
    assert.ok(plan.byClass['10'].t2 && !plan.byClass['10'].t1,
      'P15 kal ka chapter % sync se wapas nahi aaya');
  }
  // Usi din do device ka % judta rahe (purana niyam na toote).
  const aaj2 = snap({ day: '2026-12-22', byClass: { '10': { t3: { pct: 50 } } },
    split: { mcq: 10, subjective: 10 } }, 3000);
  const sameDay = JSON.parse(TS.mergeSnapshots(aaj, aaj2)
    .keys['dpp-get-percentage-v7']);
  assert.ok(sameDay.byClass['10'].t2 && sameDay.byClass['10'].t3,
    'P15 usi din do device ka % juda raha');
  // Screen rasta: Get me din-nishan + din badalne par khaali,
  // Home ginti par bhi wahi niyam.
  const get = read('components/GetPercentageSection.tsx');
  assert.ok(get.includes('isTodayStamp(x.day)')
    && get.includes('isTodayStamp(x?.day)')
    && get.includes('day: dayRef.current')
    && get.includes('setInterval(checkDay')
    && get.includes('setPaperDate("")') && get.includes('setPlan({})'),
    'P15 Get me din-nishan aur din-badlav par khaali box');
  const page = read('app/page.tsx');
  assert.ok(page.includes('dpp-session-command-day-v1')
    && page.includes('commandDayRef'),
    'P15 Home ginti bhi din ke saath khaali');
  console.log('P15 naya din khaali box, usi din bhara bacha, kal ka % sync se wapas nahi');
}

// ---- Point 16: naam sudhre to photo-chapter sahi bank me ----
{
  const bank = [
    // Aam photo sawal: class + naam + photo pehchan.
    { id: 'q1', hybridClassNo: 101, hybridChapterName: 'Bhinn Galat',
      hybridSubTopicName: 'Jod', chapterId: 'photo-chapter:bhinn galat',
      topicId: 'photo-sub:jod' },
    // Purana adhoora record: sirf photo pehchan, class/naam nahi.
    { id: 'q2', chapterId: 'photo-chapter:bhinn galat',
      topicId: 'photo-chapter-topic:bhinn galat' },
    // Dusri class ka wahi naam — bilkul nahi chhuega.
    { id: 'q3', hybridClassNo: 5, hybridChapterName: 'Bhinn Galat',
      hybridSubTopicName: 'Jod', chapterId: 'photo-chapter:bhinn galat',
      topicId: 'photo-sub:jod' },
    // Kitab chapter par photo sawal (chapterId syllabus wala).
    { id: 'q4', hybridClassNo: 101, hybridChapterName: 'Bhinn Galat',
      hybridSubTopicName: 'Ghata', chapterId: 'c5-02', topicId: 'c5-02-t1' },
  ];
  const dpps = [
    { id: 'd1', title: 'DPP No. 4 · MJ 05 Maths — Bhinn Galat',
      chapterIds: ['photo-chapter:bhinn galat'], topicIds: ['photo-sub:jod'],
      questionIds: ['q1'], createdAt: '2026-12-20T10:00:00Z',
      config: { classNo: 101, paperType: 'dpp', paperNumber: 4,
        chapterName: 'Bhinn Galat', chapterNumber: 2 } },
    { id: 'd2', title: 'Test No. 1 · Class 5 — Bhinn Galat',
      chapterIds: ['photo-chapter:bhinn galat'], topicIds: [],
      questionIds: ['q3'], createdAt: '2026-12-20T10:00:00Z',
      config: { classNo: 5, paperType: 'test', paperNumber: 1 } },
  ];
  const r = RN.renameInState(bank, dpps, 101, 'Bhinn Galat', 'Fractions');
  assert.strictEqual(r.bank[0].hybridChapterName, 'Fractions');
  assert.strictEqual(r.bank[0].chapterId, 'photo-chapter:fractions');
  assert.strictEqual(r.bank[1].hybridChapterName, 'Fractions',
    'P16 adhoora photo record bhi naye naam ke bank me gaya');
  assert.strictEqual(r.bank[1].hybridClassNo, 101);
  assert.strictEqual(r.bank[1].chapterId, 'photo-chapter:fractions');
  assert.strictEqual(r.bank[1].topicId, 'photo-chapter-topic:fractions');
  assert.strictEqual(r.bank[2].hybridChapterName, 'Bhinn Galat',
    'P16 dusri class ka wahi naam nahi chhua');
  assert.strictEqual(r.bank[3].hybridChapterName, 'Fractions');
  assert.strictEqual(r.bank[3].chapterId, 'c5-02', 'P16 kitab pehchan waisi rahi');
  assert.ok(r.dpps[0].title.includes('Fractions')
    && r.dpps[0].chapterIds[0] === 'photo-chapter:fractions'
    && r.dpps[0].config.chapterNumber === 2, 'P16 DPP record + numbering surakshit');
  assert.ok(r.dpps[1].title.includes('Bhinn Galat'), 'P16 dusri class ka paper nahi chhua');
  // Sub-topic naam: photo-sub pehchan bhi badle.
  const r2 = RN.renameInState(r.bank, r.dpps, 101, 'Fractions', 'Fractions',
    'Jod', 'Addition');
  assert.strictEqual(r2.bank[0].hybridSubTopicName, 'Addition');
  assert.strictEqual(r2.bank[0].topicId, 'photo-sub:addition',
    'P16 photo-sub pehchan naye naam ki');
  assert.strictEqual(r2.bank[2].hybridSubTopicName, 'Jod',
    'P16 dusri class ka sub-topic nahi chhua');
  assert.strictEqual(r2.dpps[0].topicIds[0], 'photo-sub:addition');
  // Photo refill record: adhoora wala bhi.
  const recs = RN.renameInPhotoRecords([
    { id: 'p1', classNo: 101, chapterName: '', subTopicName: 'Jod',
      chapterId: 'photo-chapter:bhinn galat', topicId: 'photo-sub:jod' },
    { id: 'p2', classNo: 5, chapterName: 'Bhinn Galat', subTopicName: 'Jod',
      chapterId: 'photo-chapter:bhinn galat', topicId: 'photo-sub:jod' },
  ], 101, 'Bhinn Galat', 'Fractions');
  assert.strictEqual(recs[0].chapterName, 'Fractions');
  assert.strictEqual(recs[0].chapterId, 'photo-chapter:fractions');
  assert.strictEqual(recs[1].chapterName, 'Bhinn Galat');
  // Beech me chalta photo kaam: purana naam naye bank me jaye.
  store.clear();
  RN.recordRename(101, 'Bhinn Galat', 'Fractions');
  RN.recordRename(101, 'Fractions', 'Fractions', 'Jod', 'Addition');
  assert.strictEqual(RN.resolveRenamedChapter(101, 'Bhinn Galat'), 'Fractions',
    'P16 chalta photo kaam naye naam ke bank me');
  assert.strictEqual(RN.resolveRenamedChapter(5, 'Bhinn Galat'), 'Bhinn Galat',
    'P16 dusri class ka naam yaad se nahi badla');
  assert.strictEqual(RN.resolveRenamedSub(101, 'Bhinn Galat', 'Jod'), 'Addition');
  RN.recordRename(101, 'Fractions', 'Bhinn Sahi');
  assert.strictEqual(RN.resolveRenamedChapter(101, 'Bhinn Galat'), 'Bhinn Sahi',
    'P16 ek ke baad ek badlav seedha sabse naye naam par');
  const page = read('app/page.tsx');
  assert.ok(page.includes('recordRename(cls') && page.includes('resolveRenamedChapter(cls, rawChapterName)'),
    'P16 page par badlav-yaad aur bank-daaltay samay sudhaar');
  console.log('P16 photo-chapter, adhoora record, sub-topic, chalta photo kaam — sab sahi bank me');
}

// ---- Point 17: bada backup na ruke ----
{
  const fakeStorage = (quota = Infinity) => {
    const m = new Map();
    return { map: m,
      getItem: (k) => (m.has(k) ? m.get(k) : null),
      setItem: (k, v) => { if (String(v).length > quota) throw new Error('quota');
        m.set(k, String(v)); },
      removeItem: (k) => m.delete(k) };
  };
  // 25 MB se bada asal backup (purani seema par rukta tha).
  const bigText = 'सवाल '.repeat(6_000_000); // ~27 MB se zyada
  const src = fakeStorage();
  src.setItem('dpp-generator-state-v1', JSON.stringify({
    bank: [{ id: 'q1', textHi: bigText, answer: '5', status: 'approved',
      validation: { passed: true, checks: [{ name: 'x', detail: bigText.slice(0, 1000) }] } }],
    dpps: [], progress: {} }));
  src.setItem('dpp-session-v1', JSON.stringify({ id: 's1', name: '' }));
  const backup = B.createBackup(src, Date.now());
  const fileText = JSON.stringify(backup);
  assert.ok(fileText.length > 25 * 1024 * 1024,
    `P17 test file sach me 25MB se badi hai (${Math.round(fileText.length / 1048576)}MB)`);
  const parsed = B.parseBackup(fileText);
  assert.ok(parsed, 'P17 25MB se bada backup ruka nahi');
  const dst = fakeStorage();
  const merged = B.restoreBackup(dst, parsed,
    TS.collectSnapshot(dst, Date.now()));
  assert.strictEqual(B.backupSummary(merged).questions, 1,
    'P17 bada backup wapas aaya');
  // Jagah kam: poora na samaaye to halka roop, sawal bacha rahe.
  const stateRaw = JSON.stringify({ bank: [
    { id: 'q1', textHi: 'सवाल एक', answer: '5', status: 'approved',
      validation: { passed: true, checks: [{ name: 'x', detail: 'd'.repeat(5000) }] } }],
    dpps: [], attempts: [{ id: 'a1' }], progress: {} });
  const smallBackup = { app: B.BACKUP_APP, kind: B.BACKUP_KIND,
    version: B.BACKUP_VERSION, exportedAt: '',
    snapshot: { version: 1, updatedAt: 1, deletions: {},
      keys: { 'dpp-generator-state-v1': stateRaw,
        'dpp-session-v1': JSON.stringify({ id: 's1' }) } } };
  const tight = fakeStorage(2000); // poora state isse bada, halka sama jayega
  const out = B.restoreBackup(tight, smallBackup,
    TS.collectSnapshot(fakeStorage(), Date.now()));
  assert.ok(out, 'P17 jagah kam par halka roop chala');
  const savedState = JSON.parse(tight.map.get('dpp-generator-state-v1'));
  assert.strictEqual(savedState.bank.length, 1, 'P17 halke roop me sawal bacha');
  assert.deepStrictEqual(savedState.bank[0].validation.checks, [],
    'P17 sirf jaanch detail hati, asal data nahi');
  const page = read('app/page.tsx');
  assert.ok(page.includes('file.slice(at, at + CHUNK)')
    && page.includes('Backup file padh raha hoon'),
    'P17 badi file tukdo me, progress ke saath');
  assert.ok(page.includes('512 / Math.max(img.width'),
    'P17 logo chhota save hota hai, backup phoolta nahi');
  console.log('P17 25MB+ backup wapas aaya, jagah kam par halka roop, file tukdo me padhti hai');
}

// ---- Point 18: version + RD Sharma ----
{
  // Version nishan har naye roop par badalta hai (phone-layout fix
  // 22 Dec raat ke baad '2026-12-22-phone-layout-saaf') — jaanch ye
  // hai ki nishan date se shuru ho aur label usi se bane.
  assert.ok(/^2026-12-22-/.test(V.APP_VERSION), 'P18 version nishan 22 Dec ka');
  assert.strictEqual(V.APP_VERSION_LABEL, '22 Dec 2026');
  const page = read('app/page.tsx');
  assert.ok(!page.includes('RS Aggarwal'), 'P18 RS Aggarwal kahin nahi');
  assert.ok(page.includes('RD Sharma-level pattern')
    && page.includes('RD Sharma level ke pattern'), 'P18 RD Sharma dono bhasha me');
  assert.ok(!page.includes('Version 20 Dec'), 'P18 purana Version 20 Dec gaya');
  assert.ok(page.includes('Version ${APP_VERSION_LABEL}'),
    'P18 neeche wala version nishan se khud banta hai');
  console.log('P18 Version 22 Dec 2026, RS Aggarwal ki jagah RD Sharma');
}

// ---- Point 19: figure zaroorat par, bina-zaroorat 0, thodi badhi ----
{
  // Sajawat: saara data text me, label bhi wahi — figure hate.
  const deco = { textHi: 'एक त्रिभुज का आधार 10 सेमी और ऊँचाई 6 सेमी है। क्षेत्रफल निकालिए।',
    textEn: 'A triangle has base 10 cm and height 6 cm. Find its area.',
    figure: { kind: 'triangle', labels: ['A', 'B', 'C', '', '', '10 सेमी'] } };
  assert.ok(!F.figureNeeded(deco), 'P19 sajawat figure nahi bachegi');
  assert.strictEqual(F.applyFigureRule(deco).figure, undefined);
  // Label me chhupa data: naap sirf figure par — figure bache.
  const hidden = { textHi: 'आकृति में दिए गए त्रिभुज का क्षेत्रफल निकालिए।',
    textEn: 'Find the area of the triangle in the figure.',
    figure: { kind: 'triangle', labels: ['A', 'B', 'C', '8 सेमी', '', '12 सेमी'] } };
  assert.ok(F.figureNeeded(hidden), 'P19 figure me chhupa data = zaroorat');
  // Source photo/PDF se bana sawal ho tab bhi sajawat figure
  // nahi bachegi (Manish 22 Dec raat, sawal 18); zaroorat wali
  // source figure (hidden data) type ke saath bachegi.
  assert.strictEqual(F.figureNeeded(deco, true), false,
    'P19 source sajawat figure nahi bachegi');
  assert.strictEqual(F.applyFigureRule(hidden, true).figure.kind, 'triangle');
  const { gateMj05Figures } = L('hybrid.ts');
  const gated = gateMj05Figures([{ ...hidden }], 'MJ 05', true);
  assert.strictEqual(gated[0].figure.kind, 'triangle',
    'P19 source photo figure type bana raha');
  const gatedDeco = gateMj05Figures([{ ...deco }], 'MJ 05', true);
  assert.strictEqual(gatedDeco[0].figure, undefined,
    'P19 PDF mode sajawat figure hati');
  const gatedAi = gateMj05Figures([{ ...deco }], 'MJ 05', false);
  assert.strictEqual(gatedAi[0].figure, undefined,
    'P19 AI ki sajawat figure hati');
  // Asal generation: figure badha, par har figure zaroorat wali,
  // aur bina-figure chapter (algebra) me figure 0.
  let tot = 0, fig = 0;
  for (const ch of S.ALL_CHAPTERS) {
    if (ch.id.startsWith('ch')) continue;
    for (const pt of ['dpp', 'test']) {
      const qs = gen(ch.classNo, ch.id, 20, 10, 'hi', pt);
      assert.strictEqual(qs.length, 20, `P19 ${ch.nameEn} ${pt} exact`);
      for (const q of qs) {
        tot++;
        if (q.figure) { fig++;
          assert.ok(F.figureNeeded(q),
            `P19 bina-zaroorat figure ghusa: ${ch.nameEn} ${q.textHi.slice(0, 60)}`);
        }
      }
    }
  }
  const pct = (100 * fig / tot).toFixed(2);
  assert.ok(fig / tot > 0.025, `P19 figure ${pct}% — 1.4% se thoda badha`);
  assert.ok(fig / tot < 0.08, `P19 figure ${pct}% — zabardasti nahi hua`);
  const algebra = gen(10, 'rd10-01', 30, 15, 'hi', 'dpp');
  assert.strictEqual(algebra.filter((q) => q.figure).length, 0,
    'P19 bina-zaroorat chapter me figure 0');
  console.log(`P19 figure ${fig}/${tot} = ${pct}% (pehle ~1.4%), har figure zaroorat wali, Real Numbers me 0`);
}

// ---- Point 20: galat vikalp bahut paas na hon ----
{
  for (const n of [15, 16, 20, 36, 50, 99, 100, 250, 1000, -40])
    for (let seed = 0; seed < 20; seed++) {
      const ds = M.makeNumericDistractors(n, seed).map(Number);
      assert.strictEqual(ds.length, 3, `P20 ${n} ke 3 vikalp`);
      assert.strictEqual(new Set(ds).size, 3, `P20 ${n} duplicate vikalp nahi`);
      assert.ok(!ds.includes(n), `P20 ${n} sahi jawab dohraaya nahi`);
      assert.ok(ds.every((d) => Math.abs(d - n) > 1),
        `P20 ${n} ka vikalp ±1 par hai: ${ds}`);
      if (Math.abs(n) >= 100)
        assert.ok(ds.every((d) => Math.abs(d - n) > Math.max(2, Math.abs(n) * 0.01)),
          `P20 ${n} ka vikalp 1% ke andar chipka hai: ${ds}`);
      assert.ok(!M.mcqTrickyProblem([...ds.map(String), String(n)], String(n)),
        `P20 ${n} ka set tricky jaanch pass kare`);
    }
  // Chhota jawab: ginati wali aam galti (±1) chalegi, set saaf rahe.
  for (const n of [3, 5, 9, 12]) {
    const ds = M.makeNumericDistractors(n, 7);
    assert.strictEqual(ds.length, 3);
    assert.strictEqual(new Set(ds).size, 3);
  }
  assert.ok(M.mcqTrickyProblem(['99', '101', '60', '100'], '100'),
    'P20 do vikalp ±1 par = bahut paas, ruka');
  assert.ok(M.mcqTrickyProblem(['98', '102', '103', '100'], '100'),
    'P20 teeno 5% ke andar chipke = ruka');
  assert.ok(!M.mcqTrickyProblem(['90', '110', '75', '100'], '100'),
    'P20 aam-galti wala set chala');
  assert.ok(M.mcqOptionsProblem(['6', '06', '7', '8'], '6'),
    'P20 duplicate roop wala vikalp ruka');
  assert.ok(M.mcqOptionsProblem(['6', '6', '7', '8'], '6'),
    'P20 sahi jawab do baar ruka');
  // Asal generation sab classes: duplicate 0, sahi jawab ek hi,
  // bade jawab par ±1 vikalp nahi.
  let mcq = 0, close1 = 0;
  for (const ch of S.ALL_CHAPTERS) {
    if (ch.id.startsWith('ch')) continue;
    for (const pt of ['dpp', 'test']) for (const lang of ['hi', 'en']) {
      const qs = gen(ch.classNo, ch.id, 20, 20, lang, pt);
      assert.strictEqual(qs.length, 20, `P20 ${ch.nameEn} ${pt} ${lang} pura-MCQ exact`);
      for (const q of qs) {
        mcq++;
        const norm = (x) => M.normalizeOption(x);
        assert.strictEqual(new Set(q.options.map(norm)).size, 4,
          `P20 duplicate vikalp: ${q.options}`);
        assert.strictEqual(q.options.filter((o) => norm(o) === norm(q.answer)).length, 1,
          `P20 sahi jawab ek hi: ${q.options} jawab ${q.answer}`);
        const a = [...q.answer.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
        if (a.length === 1 && Math.abs(a[0]) >= 15) {
          const ds = q.options.filter((o) => norm(o) !== norm(q.answer))
            .map((o) => [...o.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0])))
            .filter((d) => d.length === 1).map((d) => Math.abs(d[0] - a[0]));
          if (ds.some((d) => d <= 1)) close1++;
          assert.ok(ds.every((d) => d > 1),
            `P20 bade jawab ${q.answer} par ±1 vikalp: ${q.options}`);
        }
      }
    }
  }
  console.log(`P20 ${mcq} MCQ jaanche — duplicate 0, sahi jawab ek hi, bade jawab par ±1 vikalp ${close1}`);
}

console.log('Error list Batch C (15-20) test PASS');
