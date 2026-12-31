// When each code project started, for the Newest/Oldest sort. Keyed by project slug (its case-study id,
// or its README title in kebab-case). Dates are the GitHub repo's created date:
//   gh api repos/amaru-01/<repo> --jq .created_at
// Pure module (no Astro imports) so it runs under `node --test`.

export const projectDates: Record<string, string> = {
  'm-pesa-statement-analyser': '2026-12-14T15:35:49Z',
  'jigsight': '2026-11-28T12:31:05Z',
  'chronicles-of-the-signal': '2026-10-30T15:36:59Z',
  'webar-real-estate-preview': '2026-10-30T09:32:58Z',
  'prescription-qr-app': '2026-10-18T11:22:18Z',
  'autolens-kenya': '2026-06-26T15:12:32Z',
  'supermarket-invoice-app': '2024-12-04T09:38:24Z',
  'rps-game-ai': '2024-11-10T13:04:02Z',
};

// UTC timestamps in one format, so comparing the text compares the dates.
// No date means the project was only just added to the README: treat it as newest.
const key = (p: { createdAt?: string }) => p.createdAt ?? '9999';

export function newestFirst<T extends { createdAt?: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => (key(a) < key(b) ? 1 : key(a) > key(b) ? -1 : 0));
}
