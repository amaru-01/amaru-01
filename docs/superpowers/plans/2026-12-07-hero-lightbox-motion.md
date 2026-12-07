# Commit Shell, Photo Viewer and Editorial Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Draw the home hero from real GitHub activity, make the photo viewer fill the screen, and add editorial motion across the portfolio.

**Architecture:** The existing chart script also writes a daily-counts JSON that the Astro build reads and turns into SVG ribs. The viewer and all motion use CSS, `IntersectionObserver` and native view transitions on the current static site.

**Tech Stack:** Astro 6, plain CSS, TypeScript, `node:test`, Python 3.12 (`unittest`).

**Spec:** `docs/superpowers/specs/2026-12-07-hero-lightbox-motion-design.md`

## Global Constraints

- No new dependency. No new colours or fonts. No page layout changes beyond the spec.
- Timing: 150ms feedback, 300ms state changes, 600ms entrances, on the existing `var(--ease-out)`. Exits are faster than entrances. The hero draw keeps its own timing (Task 3).
- `prefers-reduced-motion: reduce` removes all movement and drawing. Short opacity fades may remain.
- Content is visible without JavaScript. Never hide anything in server-rendered CSS.
- Never invent or commit fake activity data.
- Work on branch `feat/commit-shell-motion`, created from `main` before Task 1. The first commit includes the spec and this plan.
- `npm` commands run in `portfolio/`. Local builds need `SANITY_PROJECT_ID=dmkwogcz` to show gallery images.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A year with few or no contributions: faint ribs, no `NaN`, no crash (Task 2 test).
2. Stale `asOf`, missing days, or days after `asOf`: counted as 0 or ignored (Task 2 test).
3. Long description on a short phone screen: the photo stays visible and the caption scrolls (Task 4 check).
4. Escape twice, or fast previous/next during a transition: viewer closes, page scrolls again, no leftover transition name (Task 5 check).
5. JavaScript off, or no view-transition support: all content visible and photos still open (Tasks 5 and 6 checks).

---

### Task 1: Daily activity file

**Files:**
- Modify: `scripts/generate_contribution_chart.py`
- Modify: `.github/workflows/contribution-chart.yml` (the `charts=` list)
- Create: `scripts/test_generate_contribution_chart.py`

**Interfaces:**
- Produces: `recent_days(days: dict[str, int], today: date) -> dict`, returning `{"asOf": "YYYY-MM-DD", "days": {...}}`; written to `assets/contribution-days.json`.

- [x] **Step 1: Write the failing test**

```python
import unittest
from datetime import date

from generate_contribution_chart import recent_days


class RecentDays(unittest.TestCase):
    def test_keeps_last_53_weeks_up_to_today(self):
        days = {"2025-01-01": 9, "2025-12-02": 1, "2026-12-07": 3, "2026-12-08": 5}
        out = recent_days(days, date(2026, 12, 7))
        self.assertEqual(out["asOf"], "2026-12-07")
        self.assertEqual(out["days"], {"2025-12-02": 1, "2026-12-07": 3})


if __name__ == "__main__":
    unittest.main()
```

(53 weeks is 371 days including today, so the first day kept is 2025-12-02.)

- [x] **Step 2: Run it and see it fail**

Run: `python -m unittest discover -s scripts -v`
Expected: `ImportError` for `recent_days`.

- [x] **Step 3: Implement `recent_days` and write the file**

In `main()`, use `datetime.now(LOCAL_TZ).date()` as `today` and write sorted, compact JSON to `Path("assets/contribution-days.json")`. In the workflow, add that path to `charts`.

- [x] **Step 4: Run the test again**

Expected: `OK`. Do not run the script itself locally (a personal token may count private work).

- [x] **Step 5: Commit**

`feat(chart): save daily contribution counts for the portfolio`

---

### Task 2: Activity reader and rib geometry

**Files:**
- Create: `portfolio/src/lib/activity.ts`, `portfolio/src/lib/activity.test.ts`

**Interfaces:**
- Consumes: the JSON shape from Task 1.
- Produces:
  - `interface Activity { asOf: string; days: Record<string, number> }`
  - `parseActivity(json: string): Activity` (throws on bad input)
  - `weeklyTotals(a: Activity, weeks?: number): number[]` (default 52, oldest first)
  - `ribFraction(week: number, max: number): number`
  - `ribPaths(count: number): string[]`
  - `getActivity(): Promise<Activity | null>`

- [x] **Step 1: Write the failing tests**

```ts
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
```

- [x] **Step 2: Run `npm test`**

Expected: FAIL, cannot find `./activity.ts`.

- [x] **Step 3: Implement the module**

- Import only `node:` modules, so `node --test --experimental-strip-types` can load it.
- Do date arithmetic in UTC from the `YYYY-MM-DD` strings.
- `getActivity` reads `resolve(process.cwd(), '../assets/contribution-days.json')`. On `ENOENT` it warns and returns `null`; any other error throws. Follow `code-projects.ts`.
- Rib `i` uses `t = (i + 1) / (count + 1)`. Start is the cubic `(70,250) (110,470) (300,640) (450,610)` at `t`. End is the outer edge at `t`: for `t <= .5`, cubic `(70,250) (150,90) (470,40) (625,190)` at `2t`; otherwise cubic `(625,190) (720,285) (660,470) (450,610)` at `2t - 1`. Control point is the midpoint plus `(20,-30)`. Format every number with `toFixed(1)`, as `M<x> <y> Q<x> <y> <x> <y>`.

- [x] **Step 4: Run `npm test`**

Expected: all pass, including the existing `featured` tests.

- [x] **Step 5: Commit**

`feat(portfolio): read contribution data and compute shell ribs`

---

### Task 3: Commit shell hero

**Files:**
- Modify: `portfolio/src/components/Shell.astro`
- Modify: `portfolio/src/styles/global.css` (dark-scheme shell tokens)
- Modify: `portfolio/DESIGN.md` (One Line Rule, Crease And Shell section)

**Interfaces:**
- Consumes: `getActivity`, `weeklyTotals`, `ribFraction`, `ribPaths` from Task 2.

- [ ] **Step 1: Draw the ribs**

- Draw 52 faint paths (`var(--shade-mid)`, low opacity) above the faces and below the crease.
- For each week with a fraction above 0, draw the same path again in `var(--ink)`, thinner than the 1.4px crease, with `pathLength="1"` and `stroke-dasharray="<f> 1"`.
- Use `vector-effect="non-scaling-stroke"` only if the dash lengths still follow `pathLength`; check in the browser.
- With no data: faint ribs only, no caption, and keep today's `aria-label`.
- With data: `aria-label="A paper shell ruled by 52 lines, one per week of public GitHub activity: N contributions."`
- Caption under the SVG, graphite label voice, exact text: `Each line is one week of my public GitHub work.`

- [ ] **Step 2: Lighten the dark face**

In the dark block set `--shell-hi: #2b2a26; --shell-lo: #24231f; --shell-edge: #1f1e1b;`. Light values stay.

- [ ] **Step 3: Add unfold and tilt**

- Ribs start at `.35s`, stagger `18ms` each, draw for `.5s`. Last one ends by `1.8s`. Gate on `.js` and `prefers-reduced-motion: no-preference`.
- Tilt the SVG with `perspective(1200px) rotateX() rotateY()`, at most `6deg`, 300ms transition, back to 0 on pointer leave. Only for `(hover: hover) and (pointer: fine)` without reduced motion.
- The long lead line must not show a gap at the top of the page when tilted. Extend it past the viewport if needed.
- Keep the scroll fold-deepening script as it is.

- [ ] **Step 4: Update `DESIGN.md`**

Add to the One Line Rule: "Ribs inside the shell illustration are the one exception; they stay thinner than the crease." Describe the ribs, unfold and tilt under Crease And Shell.

- [ ] **Step 5: Verify with throwaway data**

Write a temporary `assets/contribution-days.json` with mixed quiet and busy weeks. Run `npm run dev` and screenshot `/` at 375, 1024 and 1817x855, light and dark. Check reduced motion shows the settled state. Then delete the file, reload, and confirm faint ribs with no caption.

Expected: `git status` shows no `contribution-days.json`.

- [ ] **Step 6: Run `npm test && npx astro check && npm run build`, then commit**

`feat(portfolio): draw the hero shell from GitHub activity`

---

### Task 4: Photo viewer fills the screen

**Files:**
- Modify: `portfolio/src/components/Figure.astro`
- Modify: `portfolio/src/components/Lightbox.astro`

**Interfaces:**
- Produces: `data-lightbox-ratio` on each trigger (`imgRatio(image)`, the real ratio, not the 4:3 thumbnail crop); `data-orient="portrait" | "landscape"` and `--ratio` on the dialog.

- [ ] **Step 1: Pass the ratio and set orientation**

Portrait means ratio below 1. Square or unknown ratio is landscape.

- [ ] **Step 2: Restyle the viewer**

- Stage uses the full viewport width and height inside the dialog padding. Remove the `72rem` and `min(64vh, 40rem)` caps.
- Portrait and `min-width: 900px`: image left at height `calc(100dvh - 2.5rem)`, left-aligned caption in an `18rem` column.
- Otherwise: caption below, image takes the remaining height. Caption is capped at `30dvh` and scrolls.
- The image box uses `aspect-ratio: var(--ratio)` with `object-fit: contain`.
- `max-width: 640px`: previous and next sit in a row under the figure, and the image gets the full width.
- Close button never covers the image or the next button.

- [ ] **Step 3: Verify**

`npm run build && npm run preview`. At 1817x855 on `/photography/`, open the photo and evaluate `document.querySelector('[data-lightbox-image]').getBoundingClientRect().width`.
Expected: between 520 and 560 (was about 365).

Also check both `/design/` pieces, 375x667, and 667x375 with a long description typed into the caption via devtools: image visible, caption scrolls. Check arrows, Escape, backdrop click and focus return.

- [ ] **Step 4: Commit**

`fix(portfolio): let the photo viewer fill the screen`

---

### Task 5: View transitions (pages and viewer)

**Files:**
- Modify: `portfolio/src/styles/global.css`
- Modify: `portfolio/src/components/Lightbox.astro`

**Interfaces:**
- Consumes: the viewer layout from Task 4.

- [ ] **Step 1: Page cross-fade**

Inside `prefers-reduced-motion: no-preference`, add `@view-transition { navigation: auto; }`. Old root fades out in 150ms, new in 300ms. Give `.site-header` `view-transition-name: site-header` so it stays still.

- [ ] **Step 2: Thumbnail grows into the viewer**

- Only when `document.startViewTransition` exists and motion is allowed. Otherwise keep today's instant behaviour.
- Name the thumbnail `photo`, then move the name to the viewer image inside the callback. Never have two elements with that name at once.
- Show the thumbnail's `currentSrc` first and swap to the full image after `finished`, so the transition never waits on a 2400px download. A late swap must not overwrite a newer photo.
- Close (button, backdrop, and Escape through the `cancel` event) reverses into the current photo's thumbnail. If that thumbnail is off screen, name nothing.
- Cleanup of names and `overflow` lives in the `close` handler and `finished.finally`.
- Global styles: `::view-transition-old(photo), ::view-transition-new(photo) { height: 100%; object-fit: cover; }`. Open 300ms, close 200ms.
- Previous and next: `image.animate` opacity 0 to 1 over 150ms.

- [ ] **Step 3: Verify**

Check open and close in the browser. Press Escape twice quickly and hold the right arrow during open.
Expected: viewer closed or open consistently, `document.documentElement.style.overflow === ''` after close, no element left with `view-transition-name: photo`, no console errors. Then run `document.startViewTransition = undefined` in the console and confirm the viewer still works. With reduced motion emulated, nothing moves.

- [ ] **Step 4: Run `npx astro check && npm run build`, then commit**

`feat(portfolio): cross-fade pages and grow photos into the viewer`

---

### Task 6: Scroll reveals

**Files:**
- Create: `portfolio/src/scripts/reveal.ts`
- Modify: `portfolio/src/layouts/Base.astro`, `portfolio/src/styles/global.css`
- Modify: `portfolio/src/pages/index.astro` (band rule), `portfolio/src/components/Footer.astro` (fold), `portfolio/src/pages/computer-science/[slug].astro` (rule), `portfolio/src/components/Figure.astro`

**Interfaces:**
- Produces: `data-draw` on a rule's `<path pathLength="1">`; `data-unfold` on figure images. Script adds `.pending`, then `.in`.

- [ ] **Step 1: Write the script**

- Do nothing when reduced motion is on or `IntersectionObserver` is missing.
- Add `.pending` only to elements whose top is below `window.innerHeight` at load. Anything already visible stays untouched.
- When seen, add `.in` once and stop observing. Delay is `Math.min(i * 70, 200)` ms, where `i` is the index within the same observer batch.
- Remove both classes when the transition ends, so no clip stays behind.

- [ ] **Step 2: Style the two reveals**

- Draw: `stroke-dasharray: 1; stroke-dashoffset: 1` to `0` over 600ms.
- Unfold: `clip-path: ellipse(140% 0% at 50% 0%)` to `ellipse(140% 170% at 50% 0%)` over 600ms. Keep the existing hover opacity transition.
- `@media print` shows everything.

The page-heading arc already draws on load; leave it.

- [ ] **Step 3: Verify**

Scroll `/`, `/photography/`, `/design/` and one project page: each reveal plays once. Jump to the bottom with End, then scroll up: nothing stays blank. Load `/design/` in a context with `javaScriptEnabled: false` (`browser_run_code_unsafe`): all images and rules visible.

- [ ] **Step 4: Run `npx astro check && npm run build`, then commit**

`feat(portfolio): draw rules and unfold images on scroll`

---

### Task 7: Control feedback and final checks

**Files:**
- Modify: `portfolio/src/components/Arrow.astro`, `Header.astro`, `portfolio/src/styles/global.css`
- Modify: `portfolio/DESIGN.md` (new Motion section)

- [ ] **Step 1: Add the feedback**

- Arrow: on link hover or focus, the inner path moves 2px (right) or 1.5px diagonally (out) in 150ms. The circle stays still.
- Nav and title links: underline colour eases in over 150ms.
- Mobile menu: opens with an 8px slide and fade over 300ms. Closing stays instant.
- All movement sits inside `prefers-reduced-motion: no-preference`.

- [ ] **Step 2: Record motion in `DESIGN.md`**

The timings and the reduced-motion rule from Global Constraints, plus one line each for page fade, photo morph, rule draw, image unfold.

- [ ] **Step 3: Full verification**

Run: `python -m unittest discover -s scripts` (from the repo root), then `npm test && npx astro check && npm run build`.
Expected: all pass.

Run once from `portfolio/`: `C:/Users/Amaru/.claude/plugins/cache/impeccable/impeccable/4.10.0/skills/impeccable/scripts/impeccable detect --json --changed`. Fix real findings.

Screenshot `/`, `/photography/`, `/design/` at 375, 1024 and 1817x855, light and dark. Do one keyboard-only pass of the nav and viewer.

- [ ] **Step 4: Commit**

`feat(portfolio): add control feedback and record motion rules`

---

## After merge

Run the "Update contribution activity chart" workflow on `main` once, then confirm Cloudflare rebuilt and the hero shows the caption. Look at the real data: if the shell reads as empty, tell Paul before calling it done.
