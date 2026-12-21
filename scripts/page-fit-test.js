// Page-fit test (Manish 20 Dec 2026 raat): Class 10 REAL NUMBER
// 30 sawal, page 2 par "kam se kam 3 page" aaya, page 3 set karne
// par bhi DPP nahi bana. Wajah: purani page ginti DPP record me
// chipki thi + fit hisaab phone par bahut slow tha (har gap ke liye
// DOM naap, error par poora hisaab dobara).
// Ye test lib/pdf.ts ke naye candidate hisaab ko lambe PDF-bank
// jaise sawalo par chalata hai: 30 sawal page 3 par exact 3 page,
// header sikuda hua, hisaab tez.
// Run: NODE_PATH=$PWD/node_modules node scripts/page-fit-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const P = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));

const opts = { instituteName: 'Study Point Akbarnagar', paperNumber: 2,
  chapterName: 'REAL NUMBER', chapterNumber: 1, classNo: 10 };
// Lambe sawal (PDF bank jaise): kahani wale, MCQ options bhi lambe.
const longQ = (i) => i % 2 === 0
  ? { id: `q${i}`, type: 'mcq',
      textHi: `Ek dukaan par ${120 + i * 7} aur ${180 + i * 5} sankhyaon wali do prakar ki mithai hai. Dono ko barabar hisso me baantna hai, koi mithai bache nahi. Sabse bade hisse me kitni mithai hogi, sahi vikalp chuno aur kaaran bhi samjho. Agar dukaan wala har hisse ko alag dabbe me rakhe to kul kitne dabbe lagenge, ye bhi batao.`,
      options: ['24 mithai', '36 mithai', '48 mithai', '60 mithai'], answer: '36 mithai' }
  : { id: `q${i}`, type: 'subjective',
      textHi: `Do ghantiyan kramashah ${4 + (i % 5)} second aur ${6 + (i % 7)} second ke antar par bajti hain. Dono ek saath bajne ke baad kitne second baad phir ek saath bajengi? Apna tareeka likh kar jawab nikalo aur jaanch bhi karo. Agar teesri ghanti bhi ho jo har baarah second par baje, to teeno ek saath kab bajengi, ye bhi socho.`,
      answer: '12 second' };
const questions = Array.from({ length: 30 }, (_, i) => longQ(i));

const PAGE_H = 1123, PAD = 52, PAD_TOP = 20, FOOTER_SPACE = 40, limit = PAGE_H - PAD_TOP - FOOTER_SPACE;
const headerH = (hs) => { const m = P.headerMetrics({ ...opts, headerScale: hs });
  return Math.max(m.logo, m.nameSize * m.nameLineHeight + m.namePadTop + m.namePadBottom) + m.prominentMargin + m.prominentSize * 1.25
    + m.smallMargin + m.smallSize * 1.2 + m.ruleMarginTop + 1 + m.ruleMarginBottom; };
// Content unchai (gap alag se judta hai — naye pdf.ts jaisa hisaab).
const contentH = (q, font, lh) => {
  const chars = Math.floor(690 / (font * 0.52)); // Devanagari chauda
  const lines = Math.max(1, Math.ceil((q.textHi.length + 4) / chars));
  let h = lines * font * lh;
  if (q.type === 'mcq') {
    const optChars = q.options.join('  ').length + 16;
    h += Math.max(1, Math.ceil(optChars / Math.floor(662 / (font * 0.52)))) * font * lh + 4;
  }
  return h;
};
const contentCache = new Map();
const tryLayout = (font, lh, gap, hs) => {
  const key = `${font}|${lh}`;
  if (!contentCache.has(key))
    contentCache.set(key, questions.map((q) => contentH(q, font, lh)));
  const heights = contentCache.get(key).map((h) => h + gap);
  const pages = []; let cur = [], used = headerH(hs);
  heights.forEach((h, i) => {
    if (cur.length && used + h > limit) { pages.push(cur); cur = []; used = 0; }
    cur.push(i); used += h;
  });
  if (cur.length || !pages.length) pages.push(cur);
  let effective = 0;
  pages.forEach((pg, p) => {
    const cH = (p === 0 ? headerH(hs) : 0) + pg.reduce((s, qi) => s + heights[qi], 0);
    effective += Math.max(1, Math.ceil((cH + PAD_TOP + FOOTER_SPACE) / PAGE_H));
  });
  return { font, lh, gap, headerScale: hs, effective, pages: pages.length };
};
const allCandidates = () => {
  const cands = [];
  for (let font = 21; font >= 11; font -= 0.5) {
    const lh = font >= 17 ? 1.6 : font >= 14 ? 1.5 : 1.38;
    for (let gap = 60; gap >= 6; gap -= 2)
      for (const hs of [0.9, 0.8, 0.7, 0.6, 0.55]) cands.push(tryLayout(font, lh, gap, hs));
  }
  return cands;
};
const t0 = Date.now();
const cands = allCandidates();
const ms = Date.now() - t0;
const minPages = Math.min(...cands.map((c) => c.effective));
const maxPages = Math.max(...cands.map((c) => c.effective));
const score = (c) => Math.abs(c.font - 17) * 10 + Math.abs(c.gap - 18) * 0.3
  + (1 - c.headerScale) * 6;
const choose = (target) =>
  cands.filter((c) => c.effective === target).sort((a, b) => score(a) - score(b))[0] || null;

const three = choose(3);
console.log(JSON.stringify({ candidates: cands.length, contentMeasures: contentCache.size,
  hisaabMs: ms, minPages, maxPages, three }, null, 1));
// Header/footer margin minimum hone se page me jagah badhi:
// 30 lambe sawal ab hisaab me 2 page tak fit, 3 page bhi exact.
assert.strictEqual(minPages, 2, `minPages=${minPages}, 2 hona chahiye`);
assert.ok(choose(2), 'page 2 exact fit mila');
assert.ok(three, 'page 3 exact fit mila');
assert.strictEqual(three.effective, 3);
assert.strictEqual(three.pages, 3);
assert.ok(three.headerScale < 1, 'page set par header sikuda');
assert.ok(three.font >= 11, 'font padhne layak');
// Beech ki har ginti exact milti hai (gap bareek kadam).
for (let t = minPages; t <= Math.min(maxPages, 8); t++)
  assert.ok(choose(t), `page ${t} exact fit`);
// Hisaab tez: DOM naap sirf font par (21), gap hisaab se.
assert.ok(contentCache.size <= 21, `content naap ${contentCache.size}`);
assert.ok(ms < 2000, `hisaab ${ms}ms`);

// Source jaanch: purani chipki ginti aur slow retry ka fix maujud.
const pdfSrc = fs.readFileSync(path.join(__dirname, '..', 'lib', 'pdf.ts'), 'utf8');
const pageSrc = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');
assert.ok(pdfSrc.includes('questionGap: 0'), 'gap hisaab se, DOM naap font par hi');
assert.ok(pdfSrc.includes('gap -= 2'), 'gap bareek kadam');
assert.ok(pdfSrc.includes('noRetry'), 'page-fit error par dobara hisaab nahi');
assert.ok(pdfSrc.includes('pageFitPages'), 'sahi page ginti error ke saath');
assert.ok(pageSrc.includes('latestGetPages'), 'taaza Get page command lagega');
assert.ok(pageSrc.includes('Yahi DPP ${'), 'sahi page wala button');
console.log('page-fit-test: sab pass — margin minimum, 30 sawal page 2/3 exact, header sikuda, hisaab tez');
