import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanMistakes, topShared, rounds, options } from './mistakes.mjs';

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
  const m = (type) => ({ type, quote: 'a', fix: 'b' });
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
