// Asal API smoke test (Batch 4, Problem 34/40): code-word wala test
// nahi — asal server (next start) chala kar DPP / Test Paper /
// Answer Key ka rasta jaancho, Class 3-10 ke ASAL number ke saath.
// Jo number print hoga wahi sach hai; kam sawal bane to test FAIL
// hoga, jhootha PASS kabhi nahi.
//
// Pehle build zaroori hai: npm run build
// Run: NODE_PATH=$PWD/node_modules node scripts/api-smoke-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
if (!fs.existsSync(path.join(ROOT, '.next', 'BUILD_ID'))) {
  console.error('FAIL: .next build nahi hai. Pehle `npm run build` karo, phir ye test chalao.');
  process.exit(1);
}

const { chaptersForClass, RD10_CHAPTERS } = require(path.join(ROOT, 'lib', 'syllabus.ts'));
const { assignTestMarks, totalMarksOf } = require(path.join(ROOT, 'lib', 'marks.ts'));
const { dppPdfFilename, answerKeyHeading } = require(path.join(ROOT, 'lib', 'pdf.ts'));
const { APP_VERSION } = require(path.join(ROOT, 'lib', 'version.ts'));

const PORT = Number(process.env.SMOKE_PORT || 3217);
const BASE = `http://127.0.0.1:${PORT}`;
const DIST = { 1: 30, 2: 20, 3: 30, 4: 20, 5: 0 };

async function waitForServer(proc, getLog) {
  const deadline = Date.now() + 90000;
  while (Date.now() < deadline) {
    if (proc.exitCode !== null)
      throw new Error(`server band ho gaya (code ${proc.exitCode}):\n${getLog()}`);
    try {
      const r = await fetch(`${BASE}/api/health`, { cache: 'no-store' });
      if (r.ok) return await r.json();
    } catch { /* abhi khul raha hai */ }
    await new Promise((res) => setTimeout(res, 1000));
  }
  throw new Error(`server 90 second me nahi khula:\n${getLog()}`);
}

async function generate(chapterId, count, mcqCount) {
  const r = await fetch(`${BASE}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chapterIds: [chapterId],
      config: { count, mcqCount, distribution: DIST, layer: 'bihar_board' },
      bank: [],
      allowNonCommonCore: true,
    }),
  });
  const data = await r.json().catch(() => null);
  assert.ok(r.ok && data, `/api/generate jawab sahi nahi (HTTP ${r.status})`);
  return data;
}

(async () => {
  const proc = spawn(
    process.execPath,
    [path.join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next'),
      'start', '-p', String(PORT), '-H', '127.0.0.1'],
    { cwd: ROOT, env: { ...process.env, PORT: String(PORT) },
      stdio: ['ignore', 'pipe', 'pipe'] },
  );
  let log = '';
  proc.stdout.on('data', (d) => { log = (log + d).slice(-4000); });
  proc.stderr.on('data', (d) => { log = (log + d).slice(-4000); });
  try {
    const health = await waitForServer(proc, () => log);
    assert.strictEqual(health.ok, true, 'health ok');
    assert.strictEqual(health.version, APP_VERSION,
      `server version ${health.version} != code version ${APP_VERSION} — purana build chal raha hai, dobara build karo`);
    console.log(`health: ok, version ${health.version}`);

    const home = await (await fetch(`${BASE}/`)).text();
    for (const needle of ['STUDY POINT', 'Test Paper', 'Install app', 'DPP'])
      assert.ok(home.includes(needle), `Home par "${needle}" dikhe`);
    console.log('home: STUDY POINT + Test Paper + Install app dikha');

    // Class 3-10: har class ke pehle chapter se asal DPP sawal.
    const COUNT = 10;
    let class10Questions = null;
    for (let cls = 3; cls <= 10; cls++) {
      const chapter = cls === 10 ? RD10_CHAPTERS[0] : chaptersForClass(cls)[0];
      assert.ok(chapter, `Class ${cls} ka chapter mila`);
      const data = await generate(chapter.id, COUNT, cls === 10 ? 4 : 0);
      const approved = (data.questions || []).filter((q) => q.status === 'approved');
      console.log(`Class ${cls} (${chapter.nameEn}): maange ${COUNT}, approved ${approved.length}, insufficient=${Boolean(data.insufficient)}`);
      assert.strictEqual(data.insufficient, false,
        `Class ${cls} insufficient bola — asal kami hai, PASS jhootha nahi hoga`);
      assert.strictEqual(approved.length, COUNT,
        `Class ${cls} me ${COUNT} ki jagah ${approved.length} sawal bane`);
      for (const q of approved) {
        assert.ok(q.textHi && q.textHi.trim(), `Class ${cls} sawal khaali`);
        assert.ok(q.answer && String(q.answer).trim(),
          `Class ${cls} sawal ka jawab khaali — Answer Key adhuri hogi`);
        assert.strictEqual(q.chapterId, chapter.id,
          `Class ${cls} me dusre chapter ka sawal ghusa`);
      }
      if (cls === 10) class10Questions = approved;
    }

    // Test Paper rasta: MCQ ginti asal, marks hisaab kul se mile.
    const mcqs = class10Questions.filter((q) => q.type === 'mcq');
    const subjective = class10Questions.filter((q) => q.type !== 'mcq');
    console.log(`Test Paper: kul ${class10Questions.length}, MCQ ${mcqs.length}, subjective ${subjective.length}`);
    assert.strictEqual(mcqs.length, 4, 'MCQ 4 maange the, utne hi banein');
    assert.strictEqual(subjective.length, 6, 'subjective 6 bachein');
    for (const q of mcqs)
      assert.ok(Array.isArray(q.options) && q.options.length === 4,
        'MCQ ke 4 option hon');
    const plan = { two: 2, three: 2, five: 2 }; // kul subjective 6
    const marked = assignTestMarks(class10Questions, plan);
    const expectedTotal = 4 * 1 + 2 * 2 + 2 * 3 + 2 * 5; // 24
    console.log(`Test marks: kul ${totalMarksOf(marked)}, hona chahiye ${expectedTotal}`);
    assert.strictEqual(totalMarksOf(marked), expectedTotal, 'kul marks hisaab sahi');
    assert.ok(marked.filter((q) => q.type === 'mcq').every((q) => q.marks === 1),
      'MCQ hamesha 1 number');

    // Answer Key rasta: har sawal ka jawab + pehchan + file naam saaf.
    const heading = answerKeyHeading('Class 10 Maths (Basic)', {
      paperType: 'test', paperNumber: 1, classNo: 10,
    });
    assert.ok(/answer key/i.test(heading), `Answer Key pehchan: ${heading}`);
    const keyFile = dppPdfFilename('Class 10 Maths — Real Numbers (Basic)', true, 'test');
    const dppFile = dppPdfFilename('Class 10 Maths — Real Numbers (Teacher % plan)', false, 'dpp');
    console.log(`file naam: ${dppFile} | ${keyFile}`);
    assert.ok(!/basic|teacher/i.test(keyFile + dppFile),
      'file naam me level nahi (Problem 39)');

    // Galat chapter par dusre chapter ke sawal band — asal server par.
    const bad = await fetch(`${BASE}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chapterIds: ['galat-chapter-xyz'],
        config: { count: 5, distribution: DIST }, bank: [] }),
    });
    const badData = await bad.json().catch(() => ({}));
    console.log(`galat chapter: HTTP ${bad.status}, sawal ${(badData.questions || []).length}`);
    assert.strictEqual(bad.status, 400, 'galat chapter par saaf galti');
    assert.strictEqual((badData.questions || []).length, 0,
      'galat chapter par dusre chapter ke sawal nahi');

    console.log('api-smoke-test PASS: asal server, Class 3-10 asal number, Test marks, Answer Key rasta');
  } finally {
    proc.kill('SIGTERM');
    setTimeout(() => { try { proc.kill('SIGKILL'); } catch { /* band hai */ } }, 3000).unref();
  }
})().catch((e) => { console.error('FAIL:', e.message || e); process.exit(1); });
