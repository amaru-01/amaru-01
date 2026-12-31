import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newestFirst, projectDates } from './project-dates.ts';

test('sorts newest first, by time within the same day, without changing the input', () => {
  const list = [
    { t: 'old', createdAt: '2026-06-26T15:12:32Z' },
    { t: 'morning', createdAt: '2026-10-30T09:32:58Z' },
    { t: 'new', createdAt: '2026-12-14T15:35:49Z' },
    { t: 'afternoon', createdAt: '2026-10-30T15:36:59Z' },
  ];
  assert.deepEqual(newestFirst(list).map((p) => p.t), ['new', 'afternoon', 'morning', 'old']);
  assert.equal(list[0].t, 'old');
});

test('a project with no date yet counts as newest; undated projects keep their order', () => {
  const list = [{ t: 'dated', createdAt: '2026-12-14T15:35:49Z' }, { t: 'a' }, { t: 'b' }];
  assert.deepEqual(newestFirst(list).map((p) => p.t), ['a', 'b', 'dated']);
});

test('every recorded date is a UTC timestamp, so text order is date order', () => {
  for (const [slug, date] of Object.entries(projectDates)) {
    assert.match(date, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/, slug);
    assert.ok(!Number.isNaN(Date.parse(date)), slug);
  }
});

test('every Markdown case study has a date', () => {
  for (const id of ['chronicles-of-the-signal', 'prescription-qr-app', 'rps-game-ai', 'supermarket-invoice-app', 'webar-real-estate-preview']) {
    assert.ok(readFileSync(new URL(`../content/cs-projects/${id}.md`, import.meta.url), 'utf8'));
    assert.ok(projectDates[id], id);
  }
});
