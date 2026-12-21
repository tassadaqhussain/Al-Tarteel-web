# 01 – Baseline audit (2026-12-21)

All numbers were measured in this sandbox against a local production build (`next build --webpack`, `next start`) with **no backend/database running**. Lab data only; no real-user (CrUX) data was available.

## Verified stack (differs from the request)
- Frontend: Next.js ^16.5.1, React ^19.2.8, TypeScript, Tailwind 3 (`frontend/`).
- Backend: **NestJS + Prisma + PostgreSQL** (`backend/`), not FastAPI. Redis/Nginx/Docker are referenced in `docker-compose*.yml` and `deploy/`.
- CI: GitHub Actions (`.github/workflows/seo-ci.yml`, `deploy-aws.yml`), not Bitbucket.

## Baseline measurements (before this change)
| Check | Result |
|---|---|
| Production build | passes (≈66 s) |
| `tsc --noEmit` (src) | 0 errors |
| `test:seo-unit`, `test:seo-tools`, `test:ui`, `check:hreflang`, `test:content-integrity` | all pass |
| Sitemaps | 16 child sitemaps, 13,185 URLs, 0 duplicates, all https |
| Crawl, 313 sampled URLs (stratified) | 2 critical, 6 high, 24 medium |
| Private routes (`/login`, `/register`, `/profile`, `/bookmarks`, `/settings`, `/my-quran`, `/search?q=`) | `noindex, follow`; `/admin` `noindex, nofollow` |
| Invalid routes (`/al-baqarah/999`, `/surah/200`, `/reciters/x`, `/nope`) | real 404 |
| robots.txt | owner policy preserved (search bots allowed, training bots disallowed) |

Crawl findings: the 2 criticals are `/juz/N` returning 404 (see `03-technical-seo.md`); the rest were crawler false positives (duplicate `/` sample entry, non-reciprocal hreflang bug in the new script, over-strict thin-text threshold for single-verse pages) and were fixed in the script.

## Lighthouse 12.6.1 baseline (lab, local server, throttled)
| Page | Form | Perf | A11y | BP | SEO | LCP ms | CLS | TBT ms |
|---|---|---|---|---|---|---|---|---|
| / | mobile | 76 | 100 | 96 | 100 | 3307 | 0.001 | 615 |
| /al-fatihah | mobile | 82 | 100 | 96 | 100 | 3271 | 0.001 | 406 |
| /al-baqarah | mobile | 79 | 100 | 96 | 100 | 3388 | 0 | 483 |
| /ya-sin | mobile | 78 | 100 | 96 | 100 | 3302 | 0 | 550 |
| /ur/ya-sin | mobile | 64 | 100 | 96 | 100 | 4591 | 0.004 | 549 |
| / | desktop | 100 | 100 | 96 | 100 | 754 | 0 | 29 |
| /al-fatihah | desktop | 99 | 100 | 96 | 100 | 729 | 0 | 79 |
| /al-baqarah | desktop | 100 | 100 | 96 | 100 | 699 | 0.003 | 54 |
| /ya-sin | desktop | 100 | 100 | 96 | 100 | 732 | 0.003 | 57 |
| /ur/ya-sin | desktop | 99 | 100 | 96 | 100 | 923 | 0.006 | 38 |

Best-practices 96 is caused by console errors: `/api/v1/*` calls 404 / connection-refused because this sandbox serves no API. It must be re-measured in an environment with the API behind Nginx.
