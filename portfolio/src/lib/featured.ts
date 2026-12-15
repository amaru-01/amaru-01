// Featured code projects come from the "## Featured Projects" list in the repo's root README.md,
// so a project is featured in one place for both the GitHub profile and this site.
// Pure functions only (no Astro imports) so they run under `node --test`.

export interface FeaturedEntry {
  title: string;
  url?: string;
  summary: string;
  tech: string[];
}

export interface CaseStudy {
  id: string;
  title: string;
  summary: string;
  tech: string[];
  demo?: string;
  order: number;
}

export interface CodeProject<C extends CaseStudy = CaseStudy> {
  /** URL segment of the project's overview page: the case study id when there is one, else the title. */
  slug: string;
  title: string;
  summary: string;
  tech: string[];
  demo?: string;
  featured: boolean;
  caseStudy?: C;
}

const HEADING = /^##\s+Featured Projects\s*$/;
// - **[Title](url)** — summary   or   - **Title** — summary  (em dash, en dash or hyphen)
const BULLET = /^-\s+\*\*(?:\[(.+?)\]\((.+?)\)|(.+?))\*\*\s*[—–-]\s*(.+?)\s*$/;

/** Returns null when the README has no Featured Projects section; throws when the section has no readable entries. */
export function parseFeatured(readme: string): FeaturedEntry[] | null {
  const lines = readme.split(/\r?\n/);
  const start = lines.findIndex((l) => HEADING.test(l));
  if (start === -1) return null;

  const entries: FeaturedEntry[] = [];
  for (let i = start + 1; i < lines.length && !lines[i].startsWith('## '); i++) {
    const m = lines[i].match(BULLET);
    if (!m) {
      // A top-level bullet that doesn't parse is a typo; fail loudly rather than drop the project.
      if (/^[-*]\s/.test(lines[i])) {
        throw new Error(`README.md line ${i + 1}: can't read this Featured Projects entry. Expected: - **[Title](https://…)** — Summary.`);
      }
      continue;
    }
    const next = lines[i + 1] ?? '';
    const tech = /^\s+\S/.test(next) && next.includes('`') ? [...next.matchAll(/`([^`]+)`/g)].map((t) => t[1].trim()) : [];
    entries.push({ title: (m[1] ?? m[3]).trim(), url: m[2]?.trim(), summary: m[4], tech });
  }
  if (entries.length === 0) {
    throw new Error('README.md has a "## Featured Projects" section but no entry could be read. Expected lines like: - **[Title](https://…)** — Summary.');
  }
  return entries;
}

const normUrl = (u?: string) => u?.toLowerCase().replace(/^https?:\/\//, '').replace(/\/+$/, '');
export const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'project';
const normTitle = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, '');

/** README entries in README order (README wins on title, summary, tech and link); case studies the README doesn't list are left out. */
export function mergeProjects<C extends CaseStudy>(featured: FeaturedEntry[], cases: C[]): CodeProject<C>[] {
  const remaining = [...cases];
  const take = (pred: (c: C) => boolean) => {
    const i = remaining.findIndex(pred);
    return i === -1 ? undefined : remaining.splice(i, 1)[0];
  };

  // every project gets an overview page, so every project needs a unique slug
  const used = new Set<string>();
  const unique = (base: string) => {
    let slug = base, n = 2;
    while (used.has(slug)) slug = `${base}-${n++}`;
    used.add(slug);
    return slug;
  };

  const lead = featured.map((f): CodeProject<C> => {
    const url = normUrl(f.url);
    const caseStudy = (url ? take((c) => normUrl(c.demo) === url) : undefined) ?? take((c) => normTitle(c.title) === normTitle(f.title));
    return { slug: unique(caseStudy?.id ?? slugify(f.title)), title: f.title, summary: f.summary, tech: f.tech, demo: f.url ?? caseStudy?.demo, featured: true, caseStudy };
  });

  // The README decides what shows. Only when it lists nothing (missing file or section) do all case studies show.
  if (lead.length > 0) return lead;

  return remaining
    .sort((a, b) => a.order - b.order)
    .map((c): CodeProject<C> => ({ slug: unique(c.id), title: c.title, summary: c.summary, tech: c.tech, demo: c.demo, featured: false, caseStudy: c }));
}
