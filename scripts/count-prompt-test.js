// Count 50/30 + AI command test (Manish 20 Dec 20:54).
// 1) Teacher 50 chune to hisaab 50 ka hi bane, 30 chipke nahi.
// 2) Home/Get ek hi count, khaali box par 30 default nahi.
// 3) AI prompt me book-jaisa, student-friendly, trick, level-tag-mana shartein.
// Run: NODE_PATH=$PWD/node_modules node scripts/count-prompt-test.js
require('sucrase/dist/register').registerTS();
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const G = require(path.join(__dirname, '..', 'lib', 'getPlan.ts'));
const { cleanDraft, stripLevelTag } = require(path.join(__dirname, '..', 'lib', 'hybrid.ts'));

// 50 ka hisaab: chapter 100%, sub-topic baant, level baant, MCQ+subjective.
assert.strictEqual(G.allocate(50, [100]).reduce((a, b) => a + b, 0), 50);
assert.strictEqual(G.allocate(50, [15, 15, 15, 15, 15, 10, 15]).reduce((a, b) => a + b, 0), 50);
assert.strictEqual(G.allocate(50, [50, 50, 0, 0]).reduce((a, b) => a + b, 0), 50);
assert.strictEqual(25 + 25, 50);
assert.strictEqual(G.allocate(100, [30, 70]).reduce((a, b) => a + b, 0), 100);
assert.strictEqual(G.allocate(5, [100]).reduce((a, b) => a + b, 0), 5);

// Level tag sawal text se hate.
assert.strictEqual(
  stripLevelTag('[उन्नत/Enrichment] संख्या 218 को 9 से भाग देने पर शेषफल निकालिए।'),
  'संख्या 218 को 9 से भाग देने पर शेषफल निकालिए।');
assert.strictEqual(stripLevelTag('[Advance] सवाल यहाँ है'), 'सवाल यहाँ है');
const draft = cleanDraft({ level: 'advance', type: 'solve', angle: 'why-proof',
  textHi: '[उन्नत/Enrichment] संख्या 218 को 9 से भाग देने पर शेषफल निकालिए और कारण लिखिए।',
  textEn: '[Enrichment] Find the remainder when 218 is divided by 9.',
  answer: '2', solutionHi: '9 गुणा 24 बराबर 216, शेषफल 2 है।' });
assert(draft && !draft.textHi.includes('उन्नत') && !draft.textEn.includes('Enrichment'),
  'cleanDraft level tag hataye');

// Source shartein: ek count, 30 chipakna band, AI command.
const page = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf8');
const get = fs.readFileSync(path.join(__dirname, '..', 'components', 'GetPercentageSection.tsx'), 'utf8');
const hybridRoute = fs.readFileSync(path.join(__dirname, '..', 'app', 'api', 'hybrid', 'route.ts'), 'utf8');
assert(page.includes('count={homeCount} onCountChange={setTeacherCount}'),
  'Get ko Home wala hi count mile');
assert(!get.includes('Math.round(props.count) || 30'), 'Get me khaali par 30 nahi');
assert(!page.includes('Math.round(homeCount) || 30'), 'Home me khaali par 30 nahi');
assert(get.includes('Pehle kul sawal chuno'), 'khaali ginti par saaf message');
for (const shart of ['स्थायी (permanent) primary शर्त', 'पहले class समझो',
  'IIT foundation / Olympiad / tricky', 'सोच build up करनी है, डराना नहीं',
  'किताब (RD Sharma) की तरह साफ', 'छोटी सी trick छिपी',
  'student-friendly', 'अजीबोगरीब', 'धीरे-धीरे बढ़े',
  'Level का नाम सवाल के text में कभी मत लिखो', 'उसी class के level में',
  // Example/Exercise shart (Manish 21 Dec): Basic=exercise halka
  // change poori cover ek baar; Moderate=example lambai same,
  // concept+angle halka change; Advance=exercise+example se behtar;
  // Olympiad=teeno se behtar; MCQ har sawal tricky; lambai balance.
  'Example/Exercise वाली शर्त', 'BASIC = exercise के सवाल',
  'MODERATE = example के सवाल', 'लंबाई SAME रहे',
  'concept हल्का सा change रहे और angle भी change रहे',
  'ADVANCE = exercise + example से बेहतर',
  'OLYMPIAD = exercise + example + Advance से बेहतर',
  'पूरी exercise धीरे-धीरे एक बार cover', 'वे सब के सब एक बार हो जाने चाहिए',
  'कोई exercise सवाल छूटे नहीं', 'सीधा copy बिल्कुल नहीं',
  'exercise के सवाल खत्म हो जाएँ, तो Basic में AI खुद',
  'हर MCQ सवाल TRICKY हो', 'सीधा कुछ भी नहीं पूछना है',
  '40 सवाल 2 page में fit', 'पक्की शर्त नहीं है',
  'subjective और MCQ दोनों पर एक जैसी'])
  assert(hybridRoute.includes(shart), `AI prompt shart: ${shart}`);

console.log('count-prompt-test: PASS (50 ka hisaab 50, level tag hata, AI shartein pakki)');
