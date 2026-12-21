// Header fit test (Manish 20 Dec 2026): page ginti set ho to header
// bhi apna space kam kare, naam BILKUL centre me rahe logo ke
// bawjud, paper bilkul utne page ka bane. Bina page set normal.
// Headless Chrome is VM par nahi chalta, isliye unchai ka hisaab
// headerMetrics + akshar-naap se lagaya hai (asal PDF phone browser
// me DOM naap kar wahi candidate/score chunta hai — lib/pdf.ts).
// Sample PNG LibreOffice se usi template layout par banta hai.
// Run: NODE_PATH=$PWD/node_modules node scripts/header-fit-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { execFileSync } = require('child_process');
const P = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));

const opts = { instituteName: 'Study point akbarnagar', paperNumber: 2,
  chapterName: 'Number System', chapterNumber: 2, classNo: 6,
  paperDate: '2026-12-20', sessionName: '2026-27' };
const questions = Array.from({ length: 30 }, (_, i) => i % 3 === 0
  ? { id: `q${i}`, type: 'mcq', textHi: `${1200 + i * 37} me saikde ank ka maan?`,
      options: ['200', '20', '2', '2000'], answer: '200' }
  : { id: `q${i}`, type: 'subjective', textHi: `${1500 + i * 41} ke ank ulta karo, antar batao.`,
      answer: 'x' });

const normal = P.headerMetrics(opts);
const shrunk = P.headerMetrics({ ...opts, headerScale: 0.55 });
assert.strictEqual(normal.scale, 1);
assert.ok(shrunk.logo < normal.logo && shrunk.nameSize < normal.nameSize
  && shrunk.prominentSize < normal.prominentSize && shrunk.smallSize < normal.smallSize
  && shrunk.ruleMarginBottom < normal.ruleMarginBottom && shrunk.gap < normal.gap);
assert.ok(shrunk.smallSize >= 11 && shrunk.prominentSize >= 12 && shrunk.nameSize >= 15);
// Naam centre: headerHtml grid 1fr/auto/1fr — logo ki chaudai ka
// hisaab dono taraf barabar, naam beech me hi rahega.
const html = P.headerHtml('t', false, opts);
assert.ok(html.includes('grid-template-columns:minmax(0,1fr) minmax(0,auto) minmax(0,1fr)'));
assert.ok(!/Level|Questions/.test(html));
// Naam kata nahi (Manish 20 Dec raat): ellipsis/overflow-hidden
// naam par kabhi nahi, descender ke liye line-height/padding kaafi.
assert.ok(!html.includes('text-overflow:ellipsis'));
assert.ok(html.includes('overflow:visible'));
assert.ok(normal.nameLineHeight >= 1.4 && normal.namePadBottom >= 6);
// Naam A4 content ke andar fit: dono taraf logo+gap chhod kar bhi
// andazaa chaudai jagah se kam, normal aur shrink dono par.
for (const m of [normal, shrunk]) {
  const avail = 690 - 2 * (m.logo + m.gap) - 12;
  const est = 'Study Point Akbarnagar'.length * (m.nameSize * 0.66 + 0.5);
  assert.ok(est <= avail, `naam fit: est ${est} <= avail ${avail}`);
}
// Lamba institute naam bhi kata nahi: font khud chhota ho jayega.
const longM = P.headerMetrics({ instituteName: 'Shri Ram Coaching Institute Akbarnagar Bhagalpur' });
const longAvail = 690 - 2 * (longM.logo + longM.gap) - 12;
assert.ok('Shri Ram Coaching Institute Akbarnagar Bhagalpur'.length
  * (longM.nameSize * 0.66 + 0.5) <= longAvail || longM.nameSize === 15);

const PAGE_H = 1123, PAD = 52, PAD_TOP = 20, FOOTER_SPACE = 40, limit = PAGE_H - PAD_TOP - FOOTER_SPACE;
const headerH = (hs) => { const m = P.headerMetrics({ ...opts, headerScale: hs });
  return Math.max(m.logo, m.nameSize * m.nameLineHeight + m.namePadTop + m.namePadBottom) + m.prominentMargin + m.prominentSize * 1.25
    + m.smallMargin + m.smallSize * 1.2 + m.ruleMarginTop + 1 + m.ruleMarginBottom; };
const qH = (q, font, lh, gap) => {
  const chars = Math.floor(690 / (font * 0.5));
  const lines = Math.max(1, Math.ceil((q.textHi.length + 4) / chars));
  return lines * font * lh + (q.type === 'mcq' ? font * lh + 4 : 0) + gap;
};
const tryLayout = (font, lh, gap, hs) => {
  const heights = questions.map((q) => qH(q, font, lh, gap));
  const pages = []; let cur = [], used = headerH(hs);
  heights.forEach((h, i) => {
    if (cur.length && used + h > limit) { pages.push(cur); cur = []; used = 0; }
    cur.push(i); used += h;
  });
  if (cur.length || !pages.length) pages.push(cur);
  let effective = 0;
  pages.forEach((pg, p) => {
    const contentH = (p === 0 ? headerH(hs) : 0) + pg.reduce((s, qi) => s + heights[qi], 0);
    effective += Math.max(1, Math.ceil((contentH + PAD_TOP + FOOTER_SPACE) / PAGE_H));
  });
  return { font, lh, gap, headerScale: hs, headerH: Math.round(headerH(hs)), effective, firstPageCount: pages[0].length };
};
const choose = (target) => {
  const cands = [];
  for (let font = 21; font >= 11; font -= 0.5) {
    const lh = font >= 17 ? 1.6 : font >= 14 ? 1.5 : 1.38;
    for (const gap of [60, 44, 34, 26, 20, 16, 12, 9, 6])
      for (const hs of [0.9, 0.8, 0.7, 0.6, 0.55]) cands.push(tryLayout(font, lh, gap, hs));
  }
  const exact = cands.filter((c) => c.effective === target);
  const score = (c) => Math.abs(c.font - 17) * 10 + Math.abs(c.gap - 18) * 0.3 + (1 - c.headerScale) * 6;
  exact.sort((a, b) => score(a) - score(b));
  return exact[0] || null;
};
const normalLayout = tryLayout(17, 1.65, 18, 1);
const one = choose(1), two = choose(2);
console.log(JSON.stringify({ headerNormalH: Math.round(headerH(1)), normalLayout, one, two }, null, 1));
assert.strictEqual(normalLayout.headerScale, 1);
for (const [label, chosen, target] of [['1 page', one, 1], ['2 page', two, 2]]) {
  assert.ok(chosen, `${label} exact fit`);
  assert.strictEqual(chosen.effective, target);
  assert.ok(chosen.headerScale < 1 && chosen.headerH < headerH(1), `${label} header shrink`);
}

// Sample PNG: 1 page set wala layout (header sikuda, naam centre).
// LibreOffice grid nahi samajhta, isliye sample PIL se usi naap par
// banta hai; asal PDF phone browser me grid se bilkul centre aayega.
const c = one;
const hm = P.headerMetrics({ ...opts, headerScale: c.headerScale });
const sampleData = { font: c.font, lh: c.lh, gap: c.gap, hm,
  prominent: 'Number System · DPP 2',
  small: 'DPP No. 2 · Class 6 · Subject: Maths · Session: 2026-27 · Date: 20-12-2026',
  questions: questions.slice(0, c.firstPageCount).map((q) => ({ t: q.textHi, o: q.options || null })) };
const tmp = fs.mkdtempSync('/tmp/header-fit-');
fs.writeFileSync(path.join(tmp, 'data.json'), JSON.stringify(sampleData));
const py = `
import json, sys
from PIL import Image, ImageDraw, ImageFont
d = json.load(open(sys.argv[1])); hm = d['hm']
W,H,PAD,PAD_TOP = 794,1123,52,20
img = Image.new('RGB',(W,H),'white'); dr = ImageDraw.Draw(img,'RGBA')
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def font(sz,bold=False): return ImageFont.truetype(B if bold else R, int(round(sz)))
# watermark ekdum halka, beech me tedha
wm = Image.new('RGBA',(900,120),(0,0,0,0)); wd = ImageDraw.Draw(wm)
wd.text((450,60),'Study Point Akbarnagar',font=font(52,True),fill=(30,64,120,14),anchor='mm')
img.paste(Image.alpha_composite(img.convert('RGBA'), Image.new('RGBA',(W,H),(0,0,0,0))).convert('RGB'),(0,0))
rot = wm.rotate(30,expand=True)
img.paste(rot,((W-rot.width)//2,(H-rot.height)//2),rot)
dr = ImageDraw.Draw(img,'RGBA')
y = PAD_TOP
name='Study Point Akbarnagar'; nf=font(hm['nameSize'],True)
nw = dr.textlength(name,font=nf); nx = (W-nw)/2  # naam BILKUL centre
logo = Image.open('/home/hatch/workspace/coaching/study-point-logo-cropped.png').convert('RGBA')
ls = int(round(hm['logo'])); logo = logo.resize((ls,ls))
alpha = logo.split()[3].point(lambda a:int(a*0.20)); logo.putalpha(alpha)
img.paste(logo,(int(nx-hm['gap']-ls),int(y)),logo)
dr.text((nx,y+2),name,font=nf,fill=(30,64,120))
y += max(ls, hm['nameSize']*1.3+4) + hm['prominentMargin']
dr.text((W/2,y),d['prominent'],font=font(hm['prominentSize'],True),fill=(30,58,95),anchor='ma')
y += hm['prominentSize']*1.25 + hm['smallMargin']
dr.text((W/2,y),d['small'],font=font(hm['smallSize']),fill=(51,65,85),anchor='ma')
y += hm['smallSize']*1.2 + hm['ruleMarginTop']
dr.line([(PAD,y),(W-PAD,y)],fill=(47,111,208,64),width=1)
y += 1 + hm['ruleMarginBottom']
qf=font(d['font']); qfb=font(d['font'],True)
for i,q in enumerate(d['questions']):
    dr.text((PAD,y),f"{i+1}.",font=qfb,fill=(0,0,0))
    dr.text((PAD+28,y),q['t'],font=qf,fill=(0,0,0))
    y += d['font']*d['lh']
    if q['o']:
        dr.text((PAD+28,y),'   '.join(f"({chr(97+j)}) {o}" for j,o in enumerate(q['o'])),font=qf,fill=(0,0,0))
        y += d['font']*d['lh'] + 4
    y += d['gap']
dr.text((W/2,H-34),'Study Point Akbarnagar',font=font(11),fill=(30,64,120,56),anchor='ma')
dr.text((W-PAD,H-34),'Page 1',font=font(11),fill=(30,64,120,56),anchor='ra')
img.save(sys.argv[2])
print('sample centre name x', nx, 'name width', nw, 'page centre', W/2)
`;
fs.writeFileSync(path.join(tmp, 'render.py'), py);
const out = path.join(__dirname, '..', '..', 'your_files', 'dpp-template-sample', 'dpp-live-check-page1.png');
fs.mkdirSync(path.dirname(out), { recursive: true });
execFileSync('python3', [path.join(tmp, 'render.py'), path.join(tmp, 'data.json'), out], { stdio: 'inherit' });
console.log('header-fit-test: sab pass; sample:', out);
