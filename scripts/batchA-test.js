// Batch A test (22 Dec 2026): 6 point asal code chala kar jaancho.
// Har point DPP + Test Paper dono, Hindi + English dono, sab
// classes (3-10, MJ 05, MJ 07, nayi custom class) ke liye.
// Run: NODE_PATH=$PWD/node_modules node scripts/batchA-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const L = (...p) => require(path.join(__dirname, '..', 'lib', ...p));
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const G = L('generator.ts');
const S = L('syllabus.ts');
const Q = L('questionQuality.ts');
const M = L('mcqOptions.ts');
const A = L('aiGuard.ts');
const T = L('teacherSync.ts');
const C = L('customClasses.ts');
const H = L('hybrid.ts');

const dist = { 1: 20, 2: 20, 3: 20, 4: 20, 5: 20 };
function gen(cls, chapterId, count, lang, paperType, extra = {}) {
  const mcq = Math.round(count * 0.3);
  const subj = count - mcq;
  const t0 = Date.now();
  const res = G.generateQuestions({
    chapterIds: [chapterId], bank: [], seed: 42,
    config: {
      count, mcqCount: mcq, includeMcq: true, language: lang,
      classNo: cls, distribution: dist, paperType,
      ...(paperType === 'test'
        ? { testSubjectiveMarks: { two: subj - 10, three: 6, five: 4 },
            testMarks: mcq + (subj - 10) * 2 + 18 + 20, testMinutes: 60 }
        : {}),
      ...extra,
    },
  });
  return { res, ap: res.questions.filter((q) => q.status === 'approved'),
    mcq, ms: Date.now() - t0 };
}

// --- Point 1: 50 sawal ek chapter se, 30 wala rasta na bigde ---
// Class 3-9 ke har chapter me 50 (ek seed), DPP Hindi.
let chapters50 = 0, chaptersTotal = 0;
for (const ch of S.ALL_CHAPTERS) {
  if (!ch.classNo || ch.classNo > 9) continue;
  chaptersTotal++;
  const { ap } = gen(ch.classNo, ch.id, 50, 'hi', 'dpp');
  if (ap.length === 50) chapters50++;
  else console.log(`  kam: Class ${ch.classNo} ${ch.id} ${ch.nameEn} = ${ap.length}/50`);
}
console.log(`Point1: Class 3-9 chapters ${chapters50}/${chaptersTotal} me 50/50 sawal`);
assert.ok(chapters50 >= chaptersTotal - 3, 'lagbhag har chapter me 50 pure');
// DPP + Test Paper, Hindi + English, Class 3/5/7/9/10 + MJ/custom.
const samples = [
  [3, 'c3-01', {}], [5, 'c5-02', {}], [7, 'c7-rd01', {}],
  [9, 'c9-rd01', {}], [10, 'rd10-01', {}],
  [101, 'c5-01', { className: 'MJ 05', baseClassNo: 5 }],
  [102, 'c7-rd01', { className: 'MJ 07', baseClassNo: 7 }],
  [103, 'c8-rd01', { className: 'Evening Batch', baseClassNo: 8 }],
];
for (const [cls, chapterId, extra] of samples) {
  for (const paperType of ['dpp', 'test']) {
    for (const lang of ['hi', 'en']) {
      const { ap, mcq, ms } = gen(cls, chapterId, 50, lang, paperType, extra);
      assert.strictEqual(ap.length, 50,
        `Class ${cls} ${chapterId} ${paperType} ${lang}: ${ap.length}/50`);
      assert.strictEqual(ap.filter((q) => q.type === 'mcq').length, mcq,
        `MCQ ginti exact ${cls} ${paperType} ${lang}`);
      assert.ok(ms < 5000, `atakna band: ${cls} ${chapterId} ${ms}ms`);
      if (lang === 'en')
        assert.ok(ap.every((q) => !/[\u0900-\u097f]/.test(q.textEn || '')),
          `English me Hindi leak 0: ${cls} ${chapterId}`);
      if (paperType === 'test') {
        const marks = ap.reduce((s, q) => s + (q.marks || 0), 0);
        assert.strictEqual(marks, 15 + 25 * 2 + 18 + 20,
          `Test Paper marks exact: ${marks}`);
      }
      // Duplicate MCQ jawab (6/06 jaisa) kisi paper me nahi.
      for (const q of ap.filter((x) => x.type === 'mcq'))
        assert.strictEqual(M.mcqOptionsProblem(q.options, q.answer), null,
          `MCQ vikalp saaf: ${q.options}`);
    }
  }
  const { ap } = gen(cls, chapterId, 30, 'hi', 'dpp', extra);
  assert.strictEqual(ap.length, 30, `30 wala rasta: Class ${cls} ${chapterId}`);
}
console.log('Point1: DPP+Test, Hindi+English, MJ/custom samet 50/50, 30/30, tez');

// Galat chapter par DPP nahi bane (purana rasta).
const wrong = G.generateQuestions({ chapterIds: ['galat-chapter'], bank: [],
  config: { count: 10, mcqCount: 3, includeMcq: true, language: 'hi',
    classNo: 5, distribution: dist } });
assert.ok(wrong.error && wrong.questions.length === 0, 'galat chapter = DPP nahi');

// --- Point 2: duplicate jawab band, ginti exact, samay seema ---
assert.ok(M.mcqOptionsProblem(['6', '06', '7', '8'], '6'), '6/06 duplicate ruke');
assert.ok(M.mcqOptionsProblem(['6.0', '6', '7', '8'], '6'), '6.0/6 duplicate ruke');
assert.ok(M.mcqOptionsProblem(['1/2', '2/4', '1/3', '1/4'], '1/2'), '1/2=2/4 ruke');
assert.ok(M.mcqOptionsProblem(['6 सेमी', '6सेमी', '7 सेमी', '8 सेमी'], '6 सेमी'),
  'ikai roop duplicate ruke');
assert.strictEqual(M.mcqOptionsProblem(['6', '7', '8', '9'], '06'), null,
  'jawab 06 roop me ho to bhi sahi vikalp mile');
// AI draft me duplicate MCQ bank me nahi jayega.
const dupDraft = H.cleanDraft({ level: 'basic', type: 'mcq', angle: 'direct',
  textHi: '12 और 6 का अंतर कितना होगा, सही विकल्प चुनिए।',
  textEn: 'What is 12 minus 6?', options: ['6', '06', '7', '8'],
  answer: '6', solutionHi: '12 − 6 = 6 होता है।' }, 5);
assert.strictEqual(dupDraft, null, 'AI duplicate MCQ draft reject');
// Samay-seema code me pakki (3 minute se kam).
assert.ok(read('app/api/hybrid/route.ts').includes('165_000'),
  'AI poori mang 165 second seema');
assert.ok(read('app/page.tsx').includes('175000'), 'refill intezaar seema');
console.log('Point2: duplicate jawab band, ginti exact, samay-seema pakki');

// --- Point 3: ajeeb/galak level sawal band ---
for (const [cls, chapterId] of [[3, 'c3-05'], [3, 'c3-08'], [4, 'c4-11'], [5, 'c5-02']]) {
  for (const paperType of ['dpp', 'test']) {
    const { ap } = gen(cls, chapterId, 50, 'hi', paperType);
    for (const q of ap) {
      assert.strictEqual(Q.levelProblem({ ...q, classNo: cls }), null,
        `level bandish Class ${cls}: ${q.textHi} | ${q.answer}`);
    }
  }
}
assert.ok(Q.levelProblem({ textHi: 'संख्या -5 कितनी है?', answer: '-5', classNo: 3 }));
assert.ok(Q.levelProblem({ textHi: 'औसत कितना है?', answer: '15.25', classNo: 3 }));
assert.strictEqual(Q.levelProblem({ textHi: '-5 + 3 कितना है?', answer: '-2', classNo: 6 }), null,
  'Class 6 me purnank chalega');
assert.ok(Q.levelProblem({ textHi: '15 और 45 का HCF को 5 बराबर भागों में बाँटा जाए तो हर भाग कितना होगा?',
  answer: '3', classNo: 5 }), 'be-matlab wrapper ruke');
// AI draft Class 3 rinatmak reject, Class 6 wahi chalega.
const negDraft = { level: 'basic', type: 'solve', angle: 'direct',
  textHi: 'संख्या -5 में 8 जोड़ने पर कितना मिलेगा, निकालिए।',
  textEn: 'Add 8 to -5.', answer: '3', solutionHi: 'ऋणात्मक संख्या में जोड़ने पर -5 + 8 = 3 होता है।' };
assert.strictEqual(H.cleanDraft(negDraft, 3), null, 'Class3 AI rinatmak reject');
assert.ok(H.cleanDraft(negDraft, 6), 'Class6 AI purnank chalega');
console.log('Point3: Class 3 rinatmak/dashamlav band, be-matlab band, sab paper');

// --- Point 4: ek teacher niyam ---
assert.ok(T.isPredeterminedTeacherEmail('studypointakbarnagar2023@gmail.com'));
assert.ok(T.isPredeterminedTeacherEmail(' StudyPointAkbarnagar2023@Gmail.com '));
assert.ok(!T.isPredeterminedTeacherEmail('manishsir1221@gmail.com'));
assert.ok(!T.isPredeterminedTeacherEmail('koi@aur.com'));
assert.ok(read('lib/db.ts').includes('isPredeterminedTeacherEmail(user.email)'),
  'db teacher session sirf tay email');
assert.ok(read('app/page.tsx').includes('isPredeterminedTeacherEmail(email)'),
  'page login sirf tay email');
const sql = read('supabase/teacher_sync.sql');
assert.ok(sql.includes("auth.jwt() ->> 'email'"), 'SQL record policy email-bandish');
assert.ok(!sql.includes('lower(new.email) in ('), 'SQL trigger sirf ek email');
console.log('Point4: sirf ek tay teacher email, dusra record na dekhe-badle');

// --- Point 5: bina login AI quota seema, DPP bina login chale ---
assert.ok(A.AI_RATE_LIMITS.hybrid.perIp <= 24, 'hybrid seema pakki');
assert.ok(A.AI_MAX_IN_FLIGHT_PER_IP <= 2, 'ek saath AI kaam seema');
const ip = '1.2.3.4';
let lastOk = true;
for (let i = 0; i < A.AI_RATE_LIMITS.health.perIp + 2; i++)
  lastOk = A.checkAiRateLimit('health', ip).ok;
assert.strictEqual(lastOk, false, 'seema paar = roka gaya');
// x-forwarded-for ghumakar seema nahi todegi: x-real-ip pehle.
const req = { headers: new Headers({
  'x-real-ip': '9.9.9.9', 'x-forwarded-for': '1.1.1.1, 9.9.9.9' }) };
assert.strictEqual(A.clientIp(req), '9.9.9.9', 'IP pehchan ghumana band');
// Bina login template DPP/Test banta rahe (upar gen bina login hi hai).
console.log('Point5: AI quota seema pakki, bina login paper banta rahe');

// --- Point 6: checker galat jawab pass na kare ---
assert.ok(Q.arithmeticProblemInText('12+5=18'), '12+5=18 ruke');
assert.ok(Q.arithmeticProblemInText('योग = 12 + 5 = 18 रुपये।'), 'hal me galat hisaab ruke');
assert.strictEqual(Q.arithmeticProblemInText('12+5=17'), null, 'sahi hisaab chale');
assert.strictEqual(Q.arithmeticProblemInText('अनुपात 2:3 = 4:6 है'), null,
  'anupaat galti se na ruke');
assert.strictEqual(Q.arithmeticProblemInText('π = 22/7 लेकर परिधि निकालिए'), null,
  'pi wala sahi sawal na ruke');
assert.ok(Q.directArithmeticProblem('12 + 5 कितना होगा?', '18'), 'seedha galat jawab ruke');
assert.strictEqual(Q.directArithmeticProblem('12 + 5 कितना होगा?', '17'), null);
assert.ok(Q.questionQualityProblem({
  textHi: '12 और 5 का योग कितना होगा, निकालिए।', answer: '18',
  solutionHi: '12 + 5 = 18 होता है।', classNo: 5 }), 'poori quality jaanch galat roke');
// AI draft galat hisaab wala bank me nahi.
assert.strictEqual(H.cleanDraft({ level: 'basic', type: 'solve', angle: 'direct',
  textHi: '12 और 5 का योग कितना होगा, निकालिए।', textEn: 'Sum of 12 and 5?',
  answer: '18', solutionHi: '12 + 5 = 18 होता है।' }, 5), null,
  'AI galat jawab draft reject');
console.log('Point6: galat hisaab/jawab checker me ruke, sahi na ruke');

// Custom class pehchan: MJ 05/07 aur nayi class level.
assert.strictEqual(C.baseClassOfCustomName('MJ 05'), 5);
assert.strictEqual(C.baseClassOfCustomName('MJ 07'), 7);
assert.strictEqual(C.baseClassOfCustom({ id: 103, name: 'Evening Batch', baseClass: 8 }), 8);

console.log('Batch A test pass: 6 point, DPP+Test, Hindi+English, sab classes');
