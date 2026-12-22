// Phone layout test (Manish photo 22 Dec 2026 raat): Teaching page
// par "Geometry" naam "Geomet/ry" toot raha tha, chapter card ke
// button bahut bade the, neeche menu me Home/Teaching kata dikha,
// Talk Me neeche ke button dhak raha tha.
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

const css = read('app/globals.css');
const teaching = read('components/TeachingSection.tsx');
const page = read('app/page.tsx');
const talk = read('components/FeedbackAssistant.tsx');

// Naam ko pehle jagah, badge dusri line me ja sakte hain.
assert.ok(teaching.includes('max-w-full flex-[0_1_auto]'),
  'chapter naam apni asal chaudaai lega, badge dabayenge nahi');
assert.ok(teaching.includes('[word-break:normal]'), 'naam akshar beech me nahi tootega');
assert.ok(!teaching.includes('min-w-0 break-words text-lg font-bold'),
  'purana tang naam wala roop gaya');

// Button chhote chip, status teen ek kataar me.
assert.ok(css.includes('.chip { min-height: 40px'), 'chip button 40px');
assert.ok(css.includes('.input-compact { min-height: 40px'), 'chhota select box');
assert.ok(teaching.includes('grid grid-cols-3 gap-1.5'), 'status chip ek kataar me');
assert.ok(!teaching.includes('btn-ghost min-h-[48px] px-3 py-2'),
  'chapter card ke bade button gaye');
// Bade aam button ka niyam bana rahe (Batch C point 23).
assert.ok(css.includes('.btn { @apply inline-flex min-h-[48px]'), 'aam button 48px bana raha');

// Neeche menu: barabar hissa, naam kata nahi, safe jagah ke upar.
assert.ok(css.includes('.bottom-nav button { @apply flex min-w-0 flex-1'),
  'menu button barabar hissa lenge');
assert.ok(!css.includes('min-w-[56px] min-h-[52px]'), 'menu ki tang min-width gayi');
assert.ok(css.includes('env(safe-area-inset-bottom)'), 'menu gesture bar ke upar');
assert.ok(page.includes('<span>{t.id === "print" ? "Preview"'),
  'menu naam alag line me poora');

// Talk Me chhota, menu ke saaf upar.
assert.ok(talk.includes('bottom-[calc(68px+env(safe-area-inset-bottom))]'),
  'Talk Me menu ke upar');
assert.ok(talk.includes('h-11 w-11'), 'Talk Me phone par chhota');
assert.ok(!talk.includes('bottom-[76px]'), 'purani Talk Me jagah gayi');

// Version nishan naya — phone purana page pehchan lega.
assert.ok(read('lib/version.ts').includes('2026-12-22-phone-layout-saaf'),
  'version nishan naya');

console.log('Phone layout: naam poora, chip button, menu saaf, Talk Me upar — sab pass');
