import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCalendar, levelFor } from './grid.ts';

const activity = { asOf: '2026-12-14', days: { '2026-12-14': 8, '2026-12-13': 2, '2026-12-01': 4, '2020-01-01': 99 } };

test('levelFor splits the busiest day into quarters', () => {
  assert.deepEqual([0, 1, 2, 4, 6, 8].map((n) => levelFor(n, 8)), [0, 1, 1, 2, 3, 4]);
  assert.equal(levelFor(5, 0), 0);
});

test('calendar ends on asOf, starts on a Sunday and ignores days outside the window', () => {
  const cal = buildCalendar(activity);
  assert.equal(cal.cells[0].day, 0);
  assert.equal(cal.cells.at(-1)!.date, '2026-12-14');
  assert.equal(cal.cells.at(-1)!.week, cal.weeks - 1);
  assert.equal(cal.total, 14);
  assert.equal(cal.activeDays, 3);
  assert.equal(cal.cells.at(-1)!.level, 4);
});

test('a window with no activity is all level 0 and still has cells', () => {
  const cal = buildCalendar({ asOf: '2026-12-14', days: {} });
  assert.ok(cal.cells.length > 300);
  assert.ok(cal.cells.every((c) => c.level === 0));
});

test('month labels are spaced at least three weeks apart', () => {
  const { months } = buildCalendar(activity);
  for (let i = 1; i < months.length; i++) assert.ok(months[i].week - months[i - 1].week >= 3);
});
