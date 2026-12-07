import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseActivity, weeklyTotals, ribFraction, ribPaths } from './activity.ts';

const a = { asOf: '2026-12-07', days: { '2026-12-07': 2, '2026-12-01': 3, '2026-11-30': 5, '2026-12-08': 100, '2020-01-01': 100 } };

test('buckets rolling 7-day weeks ending at asOf, oldest first', () => {
  const w = weeklyTotals(a);
  assert.equal(w.length, 52);
  assert.equal(w[51], 5); // 12-01..12-07
  assert.equal(w[50], 5); // 11-24..11-30
  assert.equal(w.reduce((s, n) => s + n, 0), 10); // future and ancient days ignored
});

test('empty year gives zeros and zero-length ribs', () => {
  const w = weeklyTotals({ asOf: '2026-12-07', days: {} });
  assert.ok(w.every((n) => n === 0));
  assert.equal(ribFraction(0, 0), 0);
});

test('ink length is the square root of the share of the busiest week', () => {
  assert.equal(ribFraction(4, 16), 0.5);
  assert.equal(ribFraction(16, 16), 1);
});

test('rejects malformed data', () => {
  for (const bad of ['nope', '{}', '{"asOf":"x","days":{}}', '{"asOf":"2026-12-07","days":{"2026-12-07":-1}}', '{"asOf":"2026-12-07","days":{"2026-12-07":"3"}}'])
    assert.throws(() => parseActivity(bad), /contribution-days\.json/);
});

test('ribs run from the crease to the outer edge', () => {
  assert.equal(ribPaths(52).length, 52);
  const [mid] = ribPaths(1);
  assert.match(mid, /^M218\.8 523\.8 Q/);
  assert.match(mid, / 625\.0 190\.0$/);
});
