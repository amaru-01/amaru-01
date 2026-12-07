# Commit shell, larger photo viewer, editorial motion

## Intent

The right side of the home page should combine tech and art. Today it is a flat grey shell that reads as a blob, especially in the dark scheme. Photographs opened in the viewer look smaller than design work. The site should feel better animated.

The audience is unchanged (see `portfolio/PRODUCT.md`): hiring visitors who skim in under a minute, then design and photography clients.

## Goals

- The hero illustration is drawn from Paul's real public GitHub activity.
- A portrait photograph fills nearly the full viewport height in the viewer.
- Motion explains navigation, state and structure, site-wide.

## Non-goals

- No new colours, fonts, copy rewrite or page layout changes.
- No hover readout or tooltips on the hero ribs.
- No new dependency (no GSAP, no Three.js).

## Anti-goals

- Anything that delays a recruiter from reading the name or reaching the work.
- Invented activity data.
- Content that stays hidden when JavaScript fails.

## Approaches

**Hero**
- **Commit shell (picked).** Ruled-line shell, one rib per week of real activity. Says something true about Paul. Needs a small data pipeline.
- Math shell. Same look from pure geometry. No upkeep, but says less.
- Three.js paper. Most dramatic, large download, slow on phones.

**Motion**
- **Editorial (picked).** Native view transitions, CSS and a little JavaScript.
- Subtle. Cross-fades and hover only.
- Showpiece. GSAP pinning and cursor effects. Slows skimming.

**Photo viewer**
- **Fill the screen (picked).** Caption beside tall images, below wide ones.
- Image only with a caption toggle. Larger, but hides the text.

## 1. Commit shell

Files: `portfolio/src/components/Shell.astro`, new `portfolio/src/lib/activity.ts` with tests, `scripts/generate_contribution_chart.py`, `.github/workflows/contribution-chart.yml`.

**Data.** The chart script already collects daily counts. It will also write `assets/contribution-days.json` as `{"asOf": "YYYY-MM-DD", "days": {"YYYY-MM-DD": n}}`, limited to the last 53 weeks. The workflow commits it with the two SVGs. The Astro build reads it the same way it reads `../README.md`.

**Form.**
- Keep the current outline and the single heavier crease line that enters from the top of the page.
- 52 ribs span the sheet from the crease to the outer edge, oldest at the upper tip, newest at the base.
- Every rib is drawn faintly. An ink stroke runs over it from the crease outward, covering a fraction equal to `sqrt(week / busiest week)`. Square root keeps quiet weeks visible beside busy ones.
- The face is close to paper tone in both schemes, so the ribs carry the form instead of a grey fill.
- One graphite caption under the figure: "Each line is one week of my public GitHub work."
- The `aria-label` states the total for the 52 weeks.

**Motion.**
- The crease draws first (existing). Ribs then fan out from it, staggered, all done within 1.8s of load.
- With a fine pointer, the figure tilts at most 6 degrees toward the pointer and settles back on leave.
- The existing scroll behaviour (the fold deepens) stays.
- Reduced motion: final state, no tilt.

**Failure.** Missing JSON: warn, draw faint ribs only, no caption. Malformed JSON: fail the build, as the README parser does.

**Rule change.** `DESIGN.md` says the page line is never doubled. Add that ribs inside the shell illustration are allowed, thinner than the crease.

**Known risk.** All-time public activity is only a few hundred contributions, so many weeks may be quiet. The faint ribs keep the shape complete. Check with real data before merging.

## 2. Photo viewer

Files: `portfolio/src/components/Lightbox.astro`, `Figure.astro` (passes the image ratio).

- Portrait image, width 900px or more: image on the left at up to `100dvh - 2.5rem`, caption in an 18rem column on the right.
- Landscape image, or narrower screens: caption below, image takes the remaining height.
- Phones (640px and below): previous and next move under the image, so the image gets the full width.
- Layout is chosen from the known ratio before the image loads, so nothing jumps.
- Keyboard, focus return, Escape and backdrop close keep working.

Success: at 1817x855 the current portrait photo goes from about 365px wide to about 540px.

## 3. Editorial motion

| Moment | Behaviour |
|---|---|
| Page change | Cross-fade via `@view-transition { navigation: auto; }`. Header stays still. |
| Open and close photo | The thumbnail grows into the viewer and returns, via `document.startViewTransition`. |
| Previous and next photo | Short cross-fade. |
| Curved rules | Page heading, home band, project detail and footer lines draw once when seen. |
| Images below the fold | Unfold once with a curved clip edge. Short stagger within a row, total delay capped at 200ms. |
| Controls | Arrow markers nudge, underlines ease in, mobile menu slides open. |

Timing: 150ms for feedback, 300ms for state changes, 600ms for entrances, on the existing `--ease-out`. Exits are faster than entrances. Browsers without view transitions change instantly. Reduced motion removes all movement and drawing; short opacity fades may remain.

## Verification

- `npm test`, `npx astro check`, `npm run build`.
- Screenshots at 375, 1024 and 1817x855, light and dark.
- Reduced-motion pass and keyboard pass of the viewer.
- Build once with JavaScript disabled in the browser: all content visible.

## Left to the builder

- Rib stroke weights, exact easing within the timings above, tilt smoothing.
- Local testing uses a throwaway data file that is not committed. The real file appears when the workflow runs on `main`; trigger it manually after merge. A local personal token could count private work.
