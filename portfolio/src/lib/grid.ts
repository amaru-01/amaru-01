// A GitHub-style contribution calendar from the same daily data the old shell used.
// Pure functions only (no Astro imports) so they run under `node --test`.
import type { Activity } from './activity.ts';

const DAY_MS = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export interface Cell { week: number; day: number; date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }
export interface Calendar {
  weeks: number;
  cells: Cell[];
  months: { week: number; label: string }[];
  total: number;
  activeDays: number;
}

/** Level 0 is a quiet day; 1 to 4 split the busiest day into quarters. */
export function levelFor(count: number, max: number): Cell['level'] {
  if (count <= 0 || max <= 0) return 0;
  const r = count / max;
  return r > 0.75 ? 4 : r > 0.5 ? 3 : r > 0.25 ? 2 : 1;
}

/** `weeks` columns of Sunday-to-Saturday days, the last column holding `asOf`. Days after `asOf` are left out. */
export function buildCalendar({ asOf, days }: Activity, weeks = 53): Calendar {
  const end = Date.parse(asOf);
  const endDow = new Date(end).getUTCDay();
  const start = end - endDow * DAY_MS - (weeks - 1) * 7 * DAY_MS; // Sunday of the first column
  const visible: [string, number][] = [];
  for (let i = 0; i < weeks * 7; i++) {
    const t = start + i * DAY_MS;
    if (t > end) break;
    visible.push([iso(t), days[iso(t)] ?? 0]);
  }
  const max = Math.max(0, ...visible.map(([, n]) => n));
  const cells = visible.map(([date, count], i): Cell => ({
    week: Math.floor(i / 7), day: i % 7, date, count, level: levelFor(count, max),
  }));
  const months: Calendar['months'] = [];
  let last = -1;
  for (const c of cells) {
    if (c.day !== 0) continue;
    const m = Number(c.date.slice(5, 7));
    if (m !== last) {
      last = m;
      months.push({ week: c.week, label: new Date(Date.parse(c.date)).toLocaleString('en', { month: 'short', timeZone: 'UTC' }) });
    }
  }
  // a month label squeezed against the next would overlap, so drop the first when it is too close
  if (months.length > 1 && months[1].week - months[0].week < 3) months.shift();
  return {
    weeks,
    cells,
    months,
    total: cells.reduce((s, c) => s + c.count, 0),
    activeDays: cells.filter((c) => c.count > 0).length,
  };
}
