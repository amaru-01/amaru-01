// Public GitHub activity for the hero shell: one rib per week.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export interface Activity { asOf: string; days: Record<string, number> }

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

export function parseActivity(json: string): Activity {
  const fail = (why: string): never => { throw new Error(`assets/contribution-days.json: ${why}`); };
  let data: Partial<Activity> | null;
  try { data = JSON.parse(json); } catch { return fail('not valid JSON'); }
  const { asOf, days } = data ?? {};
  if (typeof asOf !== 'string' || !DATE.test(asOf)) return fail('asOf must be YYYY-MM-DD');
  if (!days || typeof days !== 'object') return fail('days must be an object');
  for (const [day, n] of Object.entries(days))
    if (!DATE.test(day) || !Number.isInteger(n) || n < 0) return fail(`bad entry for ${day}`);
  return { asOf, days };
}

/** Rolling 7-day totals ending at asOf, oldest first. */
export function weeklyTotals({ asOf, days }: Activity, weeks = 52): number[] {
  const end = Date.parse(asOf);
  const totals = new Array<number>(weeks).fill(0);
  for (const [day, n] of Object.entries(days)) {
    const age = Math.round((end - Date.parse(day)) / DAY_MS);
    if (age >= 0 && age < weeks * 7) totals[weeks - 1 - Math.floor(age / 7)] += n;
  }
  return totals;
}

/** Square root keeps quiet weeks visible beside busy ones. */
export const ribFraction = (week: number, max: number): number => (max > 0 ? Math.sqrt(week / max) : 0);

type Point = [number, number];
type Cubic = [Point, Point, Point, Point];

// The shell's outline, as drawn in Shell.astro.
const CREASE: Cubic = [[70, 250], [110, 470], [300, 640], [450, 610]];
const OUTER_TOP: Cubic = [[70, 250], [150, 90], [470, 40], [625, 190]];
const OUTER_BASE: Cubic = [[625, 190], [720, 285], [660, 470], [450, 610]];

function at([a, b, c, d]: Cubic, t: number): Point {
  const u = 1 - t;
  const mix = (i: 0 | 1) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i];
  return [mix(0), mix(1)];
}

export function ribPaths(count: number): string[] {
  const xy = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 1) / (count + 1);
    const from = at(CREASE, t);
    const to = t <= 0.5 ? at(OUTER_TOP, 2 * t) : at(OUTER_BASE, 2 * t - 1);
    const bow: Point = [(from[0] + to[0]) / 2 + 20, (from[1] + to[1]) / 2 - 30];
    return `M${xy(from)} Q${xy(bow)} ${xy(to)}`;
  });
}

// cwd is portfolio/ in dev, CI and Workers Builds (same assumption as code-projects.ts).
export async function getActivity(): Promise<Activity | null> {
  let text: string;
  try {
    text = await readFile(resolve(process.cwd(), '../assets/contribution-days.json'), 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
    console.warn('[activity] contribution-days.json not found; drawing ribs without data');
    return null;
  }
  return parseActivity(text);
}
