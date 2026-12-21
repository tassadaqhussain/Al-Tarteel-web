# 03 – Technical SEO

## Already in place (verified, not re-implemented)
Metadata API with `metadataBase`, per-page `generateMetadata`, self-referencing canonicals, 301 canonical-host/numeric-slug redirects, `generateStaticParams` for 114 surahs and 30 juz, ISR (`revalidate`), split sitemap index with reciprocal `xhtml:link` alternates, robots.txt per-bot policy, `noindex` via meta **and** `X-Robots-Tag` on private pages, real 404s for invalid surah/ayah/reciter, JSON-LD on templates (see 06).

## Changes in this pass
1. **Juz outage safety** (`src/components/juz/JuzPageView.tsx`): a failing API call used to be swallowed and rendered `notFound()`, which with ISR could cache a 404 for a valid sitemap URL and cause deindexing. Now at request time an API failure throws (5xx, ISR keeps the last good page); only an empty successful response is a 404. During `next build` the old behaviour is kept so builds without an API still succeed. *Not verified against a live API in this sandbox.*
2. **Public copy**: removed engineering wording ("server-rendered", "crawlable HTML", "not a client-side toggle") from translation hubs (`lib/i18n/translation-hubs.ts`, `lib/i18n/ui/en.ts`). Quran text and translations untouched.
3. **Tooling**: new `scripts/seo-crawl.mjs`, `seo-sitemap-check.mjs`, `seo-lighthouse.mjs` and npm scripts (see 09).

## Findings after the change (312-URL stratified crawl)
0 high/medium issues; 2 critical = `/juz/19`, `/ur/juz/13` return 404 **only because this sandbox has no API**. Re-run `npm run seo:crawl` in an environment with the backend.

## Known gaps
- Mobile lab performance is below the 95 target (see 07).
- No automated check yet that the production site's Nginx forwards `X-Robots-Tag`/compression headers; verify on the real host.
