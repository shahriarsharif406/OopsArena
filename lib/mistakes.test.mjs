import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanMistakes, topShared, rounds, options, sanitize } from './mistakes.mjs';

test('drops invented quotes and non-changes', () => {
  const r = cleanMistakes('Yesterday I go to the market.', [
    { quote: 'I go', fix: 'I went' },
    { quote: 'she don’t', fix: "she doesn't" },
    { quote: 'market', fix: 'Market' },
    { quote: 'o to', fix: 'x' },
  ]);
  assert.deepEqual(r.map((m) => m.quote), ['I go']);
});

test('ranks by students, not repeats', () => {
  let n = 0;
  const m = (type) => ({ type, quote: `a${n++}`, fix: 'b' });
  const g = topShared([
    { student: 'A', mistakes: [m('Tense'), m('Article'), m('Article'), m('Article')] },
    { student: 'B', mistakes: [m('Tense')] },
  ]);
  assert.equal(g[0].type, 'Tense');
  assert.equal(g[0].count, 2);
  assert.equal(rounds(g).length, 5);
});

test('options are unique and include the fix', () => {
  const o = options({ quote: 'I go', fix: 'I went', trap: 'I went' }, 1);
  assert.equal(o.length, 2);
  assert.ok(o.includes('I went'));
});

test('sanitize trims and drops junk from the browser', () => {
  const r = sanitize([null, { quote: 'a', fix: 'a' }, { quote: 'I go', fix: 'I went', type: 'x'.repeat(99) }]);
  assert.equal(r.length, 1);
  assert.equal(r[0].type.length, 40);
});

test('the same sentence is asked only once', () => {
  const m = { type: 'Past tense', quote: 'I go', fix: 'I went' };
  assert.equal(rounds(topShared([{ student: 'A', mistakes: [m, m] }, { student: 'B', mistakes: [m] }])).length, 1);
});

import { said } from './mistakes.mjs';
test('said: accepts the fix, rejects the mistake', () => {
  assert.ok(said('Um, she does not like coffee.', "She doesn't like coffee"));
  assert.ok(said('I have 2 sisters', 'I have two sisters'));
  assert.ok(!said('yesterday i go to the market', 'Yesterday I went to the market'));
  assert.ok(!said('', ''));
});
