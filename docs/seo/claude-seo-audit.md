# Full SEO audit (claude-seo checklist), quranpilot.com, 2026-12-21

Performed inline: the plugin's bundled scripts were unavailable, so each category was checked by hand with live fetches, Search Console data (OpenSEO connector) and Lighthouse 12.6.1 against **production** (lab, one network location, not field data). No aggregate "health score" is given: part of the inputs (Google coverage report, field CWV, backlinks) was not available, so a number would be invented.

## Critical
None found. No site-wide noindex, robots block, redirect loop, broken canonical or server error. 456/456 surah URLs return 200, are indexable and canonical (see `surah-indexing-report.md`).

## High
1. **Index coverage gap.** `/al-fatihah` (discovered, not indexed); `/an-naba`, `/at-tawbah` (unknown to Google); 19 surah pages with zero impressions in six months. Action: request indexing, earn links (manual).
2. **Mobile responsiveness of the main thread.** Production Lighthouse mobile: `/` 86, `/ya-sin` 78, `/ur/ya-sin` **66** (TBT 1,099 ms), `/articles` 73 (LCP 4.7 s). Desktop 85–91. Cause is JavaScript execution/hydration of ≈460 KB HTML pages; the lab run is throttled, so treat as relative, not absolute. Needs a bundle/hydration pass.
3. **Authority.** Surah pages rank ≈ position 60 with 0 clicks in six months; Quran.com-class sites own the head terms.

## High (found on the post-deploy re-check): metadata streamed into `<body>`
`seo:crawl` on production found `<title>`, description, canonical and Open Graph tags **outside `<head>`** on ≈8% of sampled ayah pages (24/312 and 26/363 in two runs; surah pages showed it once earlier). The raw HTML (`SEO_SAVE_FAILURES=1`) shows the tags emitted at the end of the body (character ≈211,000 of 218,000). Re-fetching the same URL later returns them in `<head>`, so it affects **cold, on-demand renders** (typical for a crawler's first visit to a rarely-requested ayah page). Cause: Next.js 16 streams metadata for every user agent not matched by `htmlLimitedBots` (Googlebot is not in the default list). Google executes JavaScript so is probably unaffected, but any consumer of raw HTML sees no title/canonical.
Fix in this change: `htmlLimitedBots: /.*/` in `next.config.ts` (build verified to carry the option). **Not verified on production** (the local build prerenders these pages, so the cold path could not be reproduced). After deploy re-run `SEO_BASE_URL=https://quranpilot.com npm run seo:crawl`; expect 0 "missing title".

## Medium
4. **Security headers.** Production sends only `X-Frame-Options`. No `Strict-Transport-Security`, `X-Content-Type-Options` or `Referrer-Policy`. This PR adds the last two in `next.config.ts`. HSTS is **not** added automatically because it is hard to roll back once browsers cache it; recommend adding it at the Nginx/edge level after confirming every subdomain serves HTTPS (start with a short `max-age`, without `preload`).
5. **103 of 114 surah pages have no verified introduction/Q&A**, so supplementary text is thin (only editor-sourced content is acceptable).
6. **Compression** is gzip only; Brotli would shave bytes (Nginx config in `deploy/nginx/quranpilot.conf.tpl`).
7. **Intermittent missing `<head>` metadata** seen once on five short surahs; not reproducible in 13 later fetches. Add a bot-UA uptime check.

## Low / informational
8. `FAQPage` JSON-LD is emitted on surah pages. Google retired FAQ rich results for all sites on 2026-05-07 (per the skill's rules), so this has no SERP benefit; leave it, do not claim AI-citation benefit.
9. `/.well-known/security.txt` is missing (404).
10. Sitemap `lastmod` values are static per URL (e.g. surahs 2026-09-02): acceptable as long as they only change when content does.

## Passing
- Technical: HTTPS, 301 apex/www/http, canonical per locale, alias redirects, real 404s, noindex+X-Robots-Tag on private routes, robots.txt owner policy (search bots allowed, training bots blocked).
- Content/On-page: one H1, unique titles/descriptions (duplicates 0 across 456), server-rendered Quran text, alt text present.
- Schema: parses cleanly on every page; Breadcrumbs verified as valid rich result by Google.
- International: reciprocal hreflang, localized titles, own canonicals; ur/ps/fa surah pages indexed.
- AI/agent readiness: `llms.txt` present and accurate (treat as experimental), search crawlers allowed (OAI-SearchBot, PerplexityBot, Claude-SearchBot), training crawlers blocked per owner preference.
- Lighthouse production: Accessibility 100, Best Practices 100, SEO 100 on all 8 runs.
- CLS ≤ 0.022 everywhere.

## Priority plan
| When | Action | Verify | Leading indicator |
|---|---|---|---|
| Week 1 | Merge/deploy PR #46; request indexing for unknown/discovered surahs | URL Inspection after 7–14 days | indexed count in sample |
| Week 1 | Add Nginx HSTS (short max-age) + Brotli | `curl -I` shows header | Best-practices stays 100 |
| Weeks 2–4 | Bundle/hydration reduction (ANALYZE build, defer non-critical client code) | Lighthouse mobile TBT < 300 ms | mobile perf ≥ 90 |
| Weeks 2–8 | Earned backlinks; verified intros for top-10 surahs | Search Console impressions/position | positions 5–30 count |
| Monthly | `seo:surah-audit` + `seo:crawl` on production | 0 issues | zero-impression surahs falling |

Reproduce: `SEO_BASE_URL=https://quranpilot.com npm run seo:surah-audit`, `npm run seo:lighthouse`.
