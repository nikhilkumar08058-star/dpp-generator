// MCQ vikalp jaanch test (Manish shikayat 20 Dec 2026, sawal 37):
// √139 ke vikalp "12 aur 12 ke beech / 22 aur 12 ke beech" ban gaye the.
// Na-mumkin vikalp reject ho, samajhdari wale vikalp banein.
// Run: NODE_PATH=$PWD/node_modules node scripts/mcq-options-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const M = require(path.join(__dirname, '..', 'lib', 'mcqOptions.ts'));
const H = require(path.join(__dirname, '..', 'lib', 'hybrid.ts'));

// Sawal 37 wala asal kharab set reject
const bad37 = ['12 और 12 के बीच, 12 के पास', '22 और 12 के बीच, 12 के पास',
  '11 और 12 के बीच, 12 के पास', '10 और 12 के बीच, 12 के पास'];
assert(M.mcqOptionsProblem(bad37, '11 और 12 के बीच, 12 के पास'),
  'sawal 37 wala na-mumkin set reject hona chahiye');
assert(M.optionProblem('12 और 12 के बीच, 12 के पास'));
assert(M.optionProblem('22 और 12 के बीच, 12 के पास'));
assert.strictEqual(M.optionProblem('11 और 12 के बीच, 12 के पास'), null);
assert(M.optionProblem('11 और 12 के बीच, 13 के पास'), 'paas wali sankhya jode se bahar');
assert(M.optionProblem('HCF 0, LCM 3304'), 'HCF 0 na-mumkin');
assert(M.optionProblem('HCF = -2'));
assert(M.optionProblem('-5 सेमी'));
assert(M.optionProblem('इनमें से कोई नहीं'));
assert.strictEqual(M.optionProblem('कुल 12, अलग-अलग 3'), null);

// Jawab se bane vikalp samajhdari wale hon (sawal 37 ka jawab)
const ans = '11 और 12 के बीच, 12 के पास';
const dis = M.makeAnswerDistractors(ans);
assert.strictEqual(dis.length, 3, `3 vikalp banein, mile: ${dis}`);
assert.strictEqual(M.mcqOptionsProblem([ans, ...dis], ans), null,
  `bana set saaf ho: ${[ans, ...dis]}`);
assert(!dis.some((d) => /12 और 12|22 और/.test(d)), 'na-mumkin vikalp na bane');

// Aam jawab: HCF wala, 0 kabhi nahi
const hcfDis = M.makeAnswerDistractors('HCF 1, LCM 3304');
assert.strictEqual(hcfDis.length, 3);
assert(!hcfDis.some((d) => /HCF 0|HCF -/.test(d)), `HCF 0 wala vikalp na bane: ${hcfDis}`);
assert.strictEqual(M.mcqOptionsProblem(['HCF 1, LCM 3304', ...hcfDis], 'HCF 1, LCM 3304'), null);

// Shudh sankhya: dhanatmak jawab ka vikalp 0/rinatmak nahi
assert.deepStrictEqual(M.makeNumericDistractors(1).filter((x) => Number(x) <= 0), []);
assert.strictEqual(M.makeNumericDistractors(1).length, 3);
assert.strictEqual(M.makeNumericDistractors(12).length, 3);

// Dohraaya vikalp / jawab gayab reject
assert(M.mcqOptionsProblem(['5', '5', '6', '7'], '5'));
assert(M.mcqOptionsProblem(['5', '6', '7', '8'], '9'));

// AI draft: na-mumkin vikalp wala bank me nahi jayega
const aiBad = H.cleanDraft({ level: 'basic', type: 'mcq', angle: 'estimate',
  textHi: 'बिना कैलकुलेटर के अंदाज़ा लगाइए: √139 किन दो क्रमागत पूर्णांकों के बीच है और किसके ज़्यादा पास है?',
  textEn: '', options: bad37, answer: '11 और 12 के बीच, 12 के पास',
  solutionHi: '11² = 121 < 139 < 144 = 12², इसलिए √139, 11 और 12 के बीच है और 12 के पास है।' });
assert.strictEqual(aiBad, null, 'na-mumkin vikalp wala AI draft reject ho');
const aiGood = H.cleanDraft({ level: 'basic', type: 'mcq', angle: 'estimate',
  textHi: 'बिना कैलकुलेटर के अंदाज़ा लगाइए: √139 किन दो क्रमागत पूर्णांकों के बीच है और किसके ज़्यादा पास है?',
  textEn: '', options: [ans, ...dis], answer: ans,
  solutionHi: '11² = 121 < 139 < 144 = 12², इसलिए √139, 11 और 12 के बीच है और 12 के पास है।' });
assert(aiGood, 'saaf vikalp wala AI draft pass ho');

// Purana bank sawal DPP me jaane se ruke
assert.strictEqual(M.questionOptionsOk({ type: 'mcq', options: bad37, answer: ans }), false);
assert.strictEqual(M.questionOptionsOk({ type: 'mcq', options: [ans, ...dis], answer: ans }), true);
assert.strictEqual(M.questionOptionsOk({ type: 'solve', answer: ans }), true);

console.log('mcq-options-test pass:', [ans, ...dis].join(' | '));

// Power superscript (sawal 38): 2^5 preview/PDF dono me upar chhota 5
const P = require(path.join(__dirname, '..', 'lib', 'pdf.ts'));
const html = P.mathHtml('संख्या 194400 का अभाज्य गुणनखंडन 2^5 × 3^5 × 5^2 है');
assert(html.includes('2<sup style="font-size:0.72em;">5</sup>'), `power sup bane: ${html}`);
assert(html.includes('3<sup style="font-size:0.72em;">5</sup>'));
assert(html.includes('5<sup style="font-size:0.72em;">2</sup>'));
assert(!html.includes('^'), 'caret nishan paper par na dikhe');
assert(P.mathHtml('x^2 + 10^-3 + a^n').includes('<sup style="font-size:0.72em;">-3</sup>'));
const qHtml = P.questionHtml({ type: 'mcq', textHi: 'गुणनखंडन 2^5 × 3^5 है', textEn: '',
  options: ['कुल 12', 'कुल 13', 'कुल 11', 'कुल 24'], answer: 'कुल 12' }, 37, false, {});
assert(qHtml.includes('2<sup'), 'PDF sawal me power sup');
console.log('power-superscript pass:', html);

// Ganit nishan bachcho wale roop me, computer language kabhi nahi
const frac = P.mathHtml('भिन्न 7/80 का दशमलव प्रसार');
assert(frac.includes('border-bottom') && frac.includes('>7</span>') && frac.includes('>80</span>'), `bhinn upar-neeche: ${frac}`);
assert(!frac.includes('7/80'), 'slash wala bhinn na dikhe');
assert.strictEqual(P.mathPlain('2^5 * 3'), '2⁵ × 3');
assert.strictEqual(P.mathPlain('sqrt(139) aur sqrt 25'), '√139 aur √25');
assert(P.mathHtml('sqrt(x+1)').includes('√(x+1)'));
assert.strictEqual(P.mathPlain('x <= 5, y >= 2, a != b'), 'x ≤ 5, y ≥ 2, a ≠ b');
assert.strictEqual(P.mathPlain('7/80'), '7⁄80');
console.log('ganit-nishan pass:', P.mathPlain('2^5 × sqrt(139), bhinn 7/80, 3*4'));
