// Class test (Manish 20 Dec 2026 18:13): Class 10 ka DPP banaya,
// paper par Class 6 chhap gaya. Jad: Home/Get/Teaching teeno ki class
// alag-alag chal rahi thi aur Teaching har reload par Class 6 par
// reset ho jata tha. Fix: ek hi teacher class teeno jagah sync,
// purane record me chapter ki class authoritative, Get me mixing guard.
// Run: NODE_PATH=$PWD/node_modules node scripts/class-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { execFileSync } = require('child_process');
const P = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));
const S = require(path.join(__dirname, '..', 'lib', 'syllabus.ts'));
const G = require(path.join(__dirname, '..', 'lib', 'getPlan.ts'));

// Chapter ki apni class sahi bandhi hai.
assert.strictEqual(S.chapterById('rd10-01').classNo, 10); // Real Numbers
assert.strictEqual(S.chapterById('c6-rd01').classNo, 6); // Knowing Our Numbers
// Get matching usi class ke andar rehta hai.
assert.strictEqual(G.matchTeachingTopic(10, 'Real Numbers').chapter.classNo, 10);
assert.strictEqual(G.matchTeachingTopic(6, 'Knowing Our Numbers').chapter.classNo, 6);

// Paper header + Answer Key: chuni class hi chhapegi.
for (const cls of [10, 6]) {
  const opts = { instituteName: 'Study Point Akbarnagar', paperNumber: 1,
    chapterName: cls === 10 ? 'Real Numbers' : 'Number System',
    chapterNumber: 1, classNo: cls };
  const { prominent, small } = P.headerParts('t', false, opts);
  assert.ok(small.join(' · ').includes(`Class ${cls}`), `header Class ${cls}`);
  assert.ok(!small.join(' · ').includes(`Class ${cls === 10 ? 6 : 10}`));
  assert.ok(P.answerKeyHeading('t', opts).endsWith(`Class ${cls}`),
    `answer key Class ${cls}`);
  console.log(`Class ${cls}:`, prominent, '|', small.join(' · '),
    '|', P.answerKeyHeading('t', opts));
}

// Source guard: teeno class state ek hi setter se sync, Teaching
// default Class 6 par reset nahi, purana record chapter-class se.
const page = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');
assert.ok(page.includes('const [progressClass, setProgressClass] = useState(10)'));
assert.ok(!page.includes('useState(6)'));
assert.ok((page.match(/setTeacherClass\(/g) || []).length >= 5,
  'Home/Get/Teaching/one-tap/saved sab sync');
assert.ok(page.includes('isCustomClassId(dpp.config.classNo ?? 0)'), 'custom class paper pehchan pehle');
// Batch 2 (Problem 13): MJ 05=Class 5, MJ 07=Class 7 pakka — naam me
// class number wali custom class me dusri class ka chapter band.
const generator = fs.readFileSync(
  path.join(__dirname, '..', 'lib', 'generator.ts'), 'utf8');
assert.ok(generator.includes('baseClassOfCustomName(config.className)')
  && page.includes('baseClassOf(builderClass)'),
  'MJ custom class me galat class chapter band');

// Class 10 sample PNG (Manish ko dikhane ke liye).
const opts10 = { instituteName: 'Study Point Akbarnagar', paperNumber: 1,
  chapterName: 'Real Numbers', chapterNumber: 1, classNo: 10,
  paperDate: '2026-12-20', sessionName: '2026-27' };
const { prominent, small } = P.headerParts('t', false, opts10);
const hm = P.headerMetrics(opts10);
const questions = [
  { t: '252 aur 594 ka HCF abhajya gunkhand vidhi se nikaalo.', o: null },
  { t: 'Siddh karo ki sqrt(3) ek aparimey sankhya hai.', o: null },
  { t: '6, 72 aur 120 ka LCM hai:', o: ['360', '720', '180', '240'] },
  { t: 'Do sankhyaon ka HCF 18 aur LCM 378 hai. Ek sankhya 54 hai, dusri nikaalo.', o: null },
  { t: '125/441 ka dashamlav prasaar shaant hoga ya nahi? Karan do.', o: null },
  { t: 'Sabse chhoti sankhya jo 35, 56 aur 91 se poori kat jaye:', o: ['3640', '1820', '7280', '910'] },
];
const tmp = fs.mkdtempSync('/tmp/class-test-');
fs.writeFileSync(path.join(tmp, 'data.json'), JSON.stringify(
  { hm, prominent, small: small.join(' · '), questions }));
const py = `
import json, sys
from PIL import Image, ImageDraw, ImageFont
d = json.load(open(sys.argv[1])); hm = d['hm']
W,H,PAD = 794,1123,52
img = Image.new('RGB',(W,H),'white')
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def font(sz,bold=False): return ImageFont.truetype(B if bold else R, int(round(sz)))
wm = Image.new('RGBA',(900,120),(0,0,0,0)); wd = ImageDraw.Draw(wm)
wd.text((450,60),'Study Point Akbarnagar',font=font(52,True),fill=(30,64,120,14),anchor='mm')
rot = wm.rotate(30,expand=True)
img.paste(rot,((W-rot.width)//2,(H-rot.height)//2),rot)
dr = ImageDraw.Draw(img,'RGBA')
y = PAD
name='Study Point Akbarnagar'; nf=font(hm['nameSize'],True)
nw = dr.textlength(name,font=nf); nx = (W-nw)/2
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
qf=font(17); qfb=font(17,True)
for i,q in enumerate(d['questions']):
    dr.text((PAD,y),f"{i+1}.",font=qfb,fill=(0,0,0))
    dr.text((PAD+28,y),q['t'],font=qf,fill=(0,0,0))
    y += 17*1.65
    if q['o']:
        dr.text((PAD+28,y),'   '.join(f"({chr(97+j)}) {o}" for j,o in enumerate(q['o'])),font=qf,fill=(0,0,0))
        y += 17*1.65 + 4
    y += 18
dr.text((W/2,H-36),'Study Point Akbarnagar',font=font(11),fill=(30,64,120,56),anchor='ma')
dr.text((W-PAD,H-36),'Page 1',font=font(11),fill=(30,64,120,56),anchor='ra')
img.save(sys.argv[2])
print('sample:', d['prominent'], '|', d['small'])
`;
fs.writeFileSync(path.join(tmp, 'render.py'), py);
const outDir = path.join(__dirname, '..', '..', 'your_files', 'dpp-template-sample');
fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, 'dpp-live-check-page1.png');
execFileSync('python3', [path.join(tmp, 'render.py'), path.join(tmp, 'data.json'), out],
  { stdio: 'inherit' });
console.log('class-test: sab pass, sample:', out);
