# Product

## Platform

web

## Users

- **Primary: people hiring developers.** Recruiters, hiring managers and tech leads skimming in under a minute, on a laptop or a phone from a LinkedIn or CV link. They decide whether Paul can build real software and is worth an interview.
- **Secondary: design and photography clients.** They want range and taste; the full photography work lives on T.C.O.A Photography.

## Purpose

Personal portfolio of Mwangi Paul Kimaru ("Amaru"), a University of Nairobi Computer Science graduate in Nairobi, Kenya. It proves engineering first (full-stack web and mobile, AI integration, data) and shows visual craft as range. Success: a visitor reaches a concrete project, its proof (demo, source, screenshot) and a way to contact him within seconds.

## Direction (revamp)

A tactile, soft-neumorphic interface with a dot-matrix typographic voice, near-black in dark mode and Apple-style off-white in light mode, following the visitor's system setting. The site itself is the proof of the engineering-plus-design combination. Rejected: glassmorphism, gradient text, blurred colour blobs.

## Pages and sections

- **Home**: nav with a "Let's talk" button; hero (text left, contribution calendar right, a swappable slot for a photo); stats strip; the three newest projects with a Newest/Oldest sort; services; contact call-to-action; footer.
- **Code**: all projects as cards; **case notes** per project with problem, role, stack, status and screenshot.
- **Design** and **Photography**: Sanity-backed galleries with a photo viewer; **About**; **Contact**; **404**.

## Operating context

- Static Astro 6 and Tailwind 4, deployed to Cloudflare Workers static assets.
- Code projects are Markdown in `src/content/cs-projects/`; the README's Featured Projects list decides which ones show, and `src/lib/project-dates.ts` holds each one's date for the Newest/Oldest sort (a project with no date sorts as newest). 2D, 3D and photography come from Sanity, rebuilt on publish.
- The hero calendar reads `assets/contribution-days.json`, refreshed daily by `contribution-chart.yml`.
- Project screenshots are taken from each project's own repository README and credited on the card (`coverRepo` in the case study front matter).

## Constraints

- Keep the content pipeline, light and dark support, keyboard and screen-reader access, reduced-motion support and SEO metadata.
- Phone number and referees are never published. Company projects are not listed without employer permission.
- **Do not fabricate** testimonials, clients, metrics or employers. There is no testimonials section or newsletter until real content exists. Stats are derived (project count, public contributions) or optional (`site.buildingSince` shows years building when set).
- Honest empty states: a section without work is hidden, never shown as a placeholder.

## Open items

Photo for the hero slot (`site.heroPhoto`), CV file (`site.cvUrl`), start year for the "years building" stat (`site.buildingSince`), screenshots for JigSight, FundiSwift and VeriDose (their repos' READMEs have none), custom domain.
