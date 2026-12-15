# Design

Soft neumorphism with a dot-matrix voice. The page and every surface are the same colour; depth comes from a light and a dark shadow, so things look pressed out of, or into, one material. All values live in `src/styles/global.css` as tokens. Components use the tokens and never raw values.

## Theme

Follows the visitor's system setting (`prefers-color-scheme`); there is no toggle.

| Token | Light (Apple off-white) | Dark (near-black) | Notes |
|---|---|---|---|
| `--bg`, `--surface` | `#f5f5f7` | `#16161a` | Never `#000000` |
| `--surface-sunk` | `#ececf0` | `#101013` | Pressed-in areas |
| `--text` | `#1d1d1f` | `#f2f2f4` | 15.6:1 / 15.2:1 on `--bg` |
| `--text-muted` | `#55555c` | `#a3a3ac` | 6.9:1 / 7.2:1 |
| `--border` | `#8e8e98` | `#6c6c78` | Control edges, 3:1 or better |
| `--accent` | `#d71921` | `#d71921` | Fills; white text on it is 5.9:1 |
| `--accent-text` | `#c4161d` | `#ff6a70` | Accent used as text, 5.9:1 / 6.4:1 |
| `--shadow-light`, `--shadow-dark` | `#ffffff`, `#c9cad3` | `#202026`, `#0a0a0c` | The shadow pair |

The accent is a single Nothing-style red, used sparingly: the primary button, eyebrows, the brand dot, focus rings and the busiest contribution cells.

## Elevation, radius, space

- **Elevation** (the only shadows on the site): `--elev-1`, `--elev-2`, `--elev-3` lift; `--sunk-1`, `--sunk-2` press in. Rest = `elev-1/2`, hover = one step up, active = `sunk-1`.
- **Radius**: `--r-sm` 12px, `--r-md` 20px, `--r-lg` 28px, `--r-pill`.
- **Space**: `--s-1` to `--s-10`, a 4px base on an 8px rhythm (4, 8, 12, 16, 24, 32, 48, 64, 96, 128).
- **Layout**: `.wrap` max 76rem; breakpoints at 640, 768, 900 and 1024px; mobile first.
- **Motion**: `--t-fast` 140ms, `--t-base` 240ms, `--ease-out`. Entrance is `.rise`; cells in the contribution grid fade in. Everything is removed under `prefers-reduced-motion`.

## Type

- **Doto** (Variable, dot-matrix, SIL OFL 1.1) for headings, nav, buttons, eyebrows and numbers. Self-hosted through `@fontsource-variable/doto`; the licence is in the package. Used at 1rem and up only, because dot-matrix is hard to read small.
- **Inter** (Variable) for all running text, chips and captions. Body 16px, line height 1.65, measure 65ch.
- Classes: `.h-display`, `.h-title`, `.h-card`, `.eyebrow`, `.lead`.

## Components

`src/components/`: `Button` (primary and secondary), `Card` (raised, optionally a whole-card link), `Section` (eyebrow, title, lead), `PageHeading`, `ProjectCard`, `Header` (pill bar, "Let's talk" button, mobile menu), `Footer`, `Icon`, `Arrow`, `Figure` and `Lightbox` (photos), and the hero pieces below.

### Hero

Text on the left. The right-hand slot is `HeroMedia`: it shows the contribution calendar until `site.heroPhoto` is set in `src/lib/site.ts`, then shows that photo in the same sunk frame. `ContributionGrid` draws one cell per day for the last 53 weeks from `assets/contribution-days.json` (`lib/grid.ts`, tested), with levels in quarters of the busiest day.

## Accessibility

- Text contrast at least 4.5:1 in both themes; control edges at least 3:1. Neumorphic shape is never the only cue: buttons and cards also carry text, an edge or an icon.
- Visible 2px accent focus ring, skip link, 44px targets on buttons and nav, whole-card links with a single accessible name.
- Colour is never the only signal (the grid also states its totals in text; status is written out).
- Reduced motion disables entrances, smooth scroll, hover lifts and view transitions' extras.

## Rules

1. One elevation scale. No ad-hoc shadows.
2. One primary action per view.
3. No raw hex, px radii or one-off spacing in components.
4. Never invent content: no clients, quotes or numbers that the data does not hold.
