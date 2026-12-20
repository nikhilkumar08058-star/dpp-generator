// Teaching choose-list order test (Manish 20 Dec 2026): photo/PDF
// bhejte samay ongoing chapter ka "(poora chapter)" + sub-topic pehle,
// baaki chapter neeche. Ongoing na ho to sabse haal ka chapter upar.
// Run: NODE_PATH=$PWD/node_modules node scripts/teaching-order-test.js
require('sucrase/dist/register').registerTS();
const path = require('path');
const assert = require('assert');
const { chooseGroups } = require(path.join(__dirname, '..', 'lib', 'teachingOrder.ts'));

const T = (name, status) => ({ name, status, subs: [] });
const names = (xs) => xs.map((x) => x.name);

// 1. Ongoing beech me ho tab bhi pehle aaye, baaki add-order me neeche.
let g = chooseGroups([
  T('REAL NUMBER', 'completed'),
  T('POLYNOMIAL', 'ongoing'),
  T('TRIANGLES', 'not_started'),
]);
assert.deepStrictEqual(names(g.first), ['POLYNOMIAL'], 'ongoing pehle');
assert.deepStrictEqual(names(g.rest), ['REAL NUMBER', 'TRIANGLES'], 'baaki neeche');
assert.strictEqual(g.firstIsOngoing, true);

// 2. Do ongoing hon to dono pehle, baaki neeche.
g = chooseGroups([T('A', 'ongoing'), T('B', 'completed'), T('C', 'ongoing')]);
assert.deepStrictEqual(names(g.first), ['A', 'C']);
assert.deepStrictEqual(names(g.rest), ['B']);

// 3. Ongoing koi na ho: sabse haal ka (aakhiri add) upar, baaki neeche.
g = chooseGroups([T('REAL NUMBER', 'completed'), T('POLYNOMIAL', 'not_started')]);
assert.deepStrictEqual(names(g.first), ['POLYNOMIAL'], 'haal ka chapter upar');
assert.deepStrictEqual(names(g.rest), ['REAL NUMBER']);
assert.strictEqual(g.firstIsOngoing, false);

// 4. Ek hi chapter, ongoing na ho — wahi upar, neeche khaali.
g = chooseGroups([T('REAL NUMBER', 'completed')]);
assert.deepStrictEqual(names(g.first), ['REAL NUMBER']);
assert.deepStrictEqual(g.rest, []);

// 5. Koi chapter nahi — dono khaali, list khaali hi rahegi (note dikhta hai).
g = chooseGroups([]);
assert.deepStrictEqual(g.first, []);
assert.deepStrictEqual(g.rest, []);

// 6. Koi chapter khoye/dohraaye nahi — kul sankhya wahi.
const all = [T('A', 'completed'), T('B', 'ongoing'), T('C', 'not_started'), T('D', 'completed')];
g = chooseGroups(all);
assert.strictEqual(g.first.length + g.rest.length, all.length, 'koi chapter khoya nahi');
assert.strictEqual(new Set([...g.first, ...g.rest].map((x) => x.name)).size, all.length, 'koi dohraaya nahi');

console.log('teaching-order-test: PASS');
