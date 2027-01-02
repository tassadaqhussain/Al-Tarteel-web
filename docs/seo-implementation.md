# QuranPilot SEO Implementation & Verification Report

**Date:** January 1, 2027  
**Domain:** `https://quranpilot.com`  
**Scope:** End-to-end technical SEO audit, targeted fixes, documentation, and automated testing across Next.js 16 frontend + NestJS backend.

---

## 1. Architecture & Stack Note

The live repository runs:
- **Frontend:** Next.js 16.4.6 (App Router, React 19, Tailwind CSS, `next/font/google`)
- **Backend API:** NestJS 11 + Prisma 6 + PostgreSQL + Redis (`backend/`)
- **TTS Service:** Python FastAPI/uvicorn (`services/tts/`)
- **Infra:** Docker Compose + Nginx reverse proxy (`deploy/`, `docker-compose.prod.yml`)

---

## 2. Summary of Changes Implemented

| Phase | Files Changed | What Changed |
| --- | --- | --- |
| **Step 1 — Audit** | `docs/seo-audit.md` | Documented verified baseline, Google Search Central guidance check, P1–P3 findings with code evidence, and verification methods. |
| **Step 2 & 3 — Priority Surah & Homepage SEO** | `frontend/src/lib/seo.ts`, `frontend/src/lib/surah-meta.ts`, `frontend/src/lib/i18n/surah-seo-overrides.ts`, `frontend/src/lib/i18n/surah-intros.ts`, `frontend/src/lib/i18n/translation-hubs.ts`, `frontend/src/lib/i18n/landing-copy.ts`, `frontend/src/components/homepage/ReadInLanguage.tsx` | Updated homepage `DEFAULT_DESCRIPTION` & English `heroSubtitle`; converted homepage language cards to crawlable `<a href>` links with `hrefLang`; added `Al-Shams` alt spelling + slug aliases (`alshams`, `alala`, `alisra`, `baniisrail`); added 4-locale SEO overrides for GSC priority Surahs 2, 17, 18, 55, 87, 91 and verified 4-locale intros for Surahs 17, 87, 91; aligned `/quran-pashto-translation` title to bilingual `Quran Pashto Translation (قرآن پښتو ژباړه) – Read All 114 Surahs Online`. |
| **Step 10 & 14 — Backend Redis, Nginx & Docker** | `backend/src/quran/quran.service.ts`, `deploy/nginx/quranpilot.conf.tpl`, `docker-compose.prod.yml` | Added safe Redis caching (`CACHE_TTL`, non-empty public Quran data only) to `findAyahsBySurah`, `findAyahsByJuz`, and `findOneAyah`; changed Nginx `/surah/?` 301 target from `$host` to canonical `__DOMAIN__`; wired `NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT` into Docker Compose `web.build.args`. |
| **Step 3 & 6 — SSR & International SEO** | `frontend/src/lib/i18n/landing-copy.ts`, `frontend/src/components/locale/LocaleHome.tsx`, `frontend/src/app/page.tsx` | Surfaced explicit localized translation phrases (`قرآن مجید اردو ترجمہ کے ساتھ`, `قرآن کریم د پښتو ژباړې سره`, `قرآن کریم با ترجمه فارسی`) in the SSR hero above the fold; verified reciprocal `hreflang`, self-referencing canonicals, and RTL/LTR rendering across all 4 content locales (`en`, `ur`, `ps`, `fa`) plus all 17 interface locales (`noindex, follow`). |
| **Step 4 — XML Sitemaps** | `frontend/src/lib/sitemap-data.ts` | Fixed homepage `<loc>` in `/sitemaps/core.xml` to use `absoluteUrl('/')` (`https://quranpilot.com/`) so `<loc>`, `xhtml:link`, and `<link rel="canonical">` match verbatim. |
| **Step 9 — Structured Data** | `frontend/src/lib/seo.ts`, `frontend/src/app/articles/[slug]/page.tsx`, `frontend/src/components/surah/SurahAboutSection.tsx`, `frontend/src/components/about/AboutPageView.tsx`, `frontend/src/components/ayah/AyahPageView.tsx`, `frontend/src/app/quran-in-year/page.tsx` | Removed retired `SearchAction` from `websiteJsonLd()` and removed deprecated `FAQPage` JSON-LD across articles, surah about sections, about page, Ayatul Kursi, and Quran-in-a-Year while preserving all visible Q&A HTML and valid primary schemas (`WebSite`, `Organization`, `BreadcrumbList`, `Article`, `WebApplication`, `ProfilePage`, `Person`, `AudioObject`, `CollectionPage`). |
| **Step 14 — Privacy-Safe Analytics** | `frontend/src/lib/analytics.ts`, `frontend/src/components/analytics/Analytics.tsx` | Added `NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT` Consent Mode v2 support (default `'denied'` when enabled) and privacy-safe interaction helpers (`trackStartReading`, `trackTranslationChange`, `trackTajweedLessonOpen`, `trackCalculatorUse`, `trackBookmarkVerse`) that never log personal reading histories or PII. |
| **Step 8 & 13 — Docs** | `docs/keyword-page-map.md`, `docs/search-console-setup.md`, `docs/seo-implementation.md` | Created keyword-to-URL mapping for all 13 target topics and complete Google Search Console setup & monitoring guide. |
| **Step 15 — Automated SEO Tests** | `frontend/scripts/test-seo-comprehensive.mjs`, `frontend/package.json` | Added `npm run test:seo-all` verifying unique titles/descriptions across 456 Surah×locale combinations + Juz/Articles/Reciters/Tajweed/Topics/Tools/Hubs, canonical/hreflang reciprocity, XML sitemap validity & limits, robots rules, JSON-LD hygiene, and optional live SSR HTTP & broken-link checks. |

---

## 3. Sitemap Inventory (`/sitemap.xml`)

`/sitemap.xml` serves a static/revalidated (`86400s`) sitemap index pointing to 16 child sitemaps under `/sitemaps/*.xml`:

| Sitemap | Contents | URL Count |
| --- | --- | --- |
| `/sitemaps/core.xml` | Homepage, `/surahs`, `/juz`, 4 translation hubs, `/quran-transliteration`, `/articles`, `/learning-plans`, `/quran-in-year`, `/tajweed` + 6 lessons, `/reciters`, `/about`, `/contact`, `/sources`, `/privacy`, `/terms`, Islamic tools (7 pages), 30 English Juz pages | 64 |
| `/sitemaps/surahs.xml` | All 114 canonical English Surah URLs with reciprocal `xhtml:link` hreflang | 114 |
| `/sitemaps/content.xml` | 14 Topic pages (`en` + `ur`), 8 Reciter profiles, Learning plans, Articles | ~60 |
| `/sitemaps/locales.xml` | `/ur`, `/ps`, `/fa` home/about/contact hubs, 342 localized Surah URLs (`114 × 3`), 30 Urdu Juz pages | 381 |
| `/sitemaps/ayahs-{en,ur,ps,fa}-{1,2,3}.xml` | 12 compact ayah shards (each ~2,000 URLs for EN/UR; featured ayahs only for PS/FA) | ~12,566 |
| **Total** | Canonical HTTP 200 indexable URLs only (zero redirects, zero duplicates, zero private/auth/search routes) | **13,185** |

*(Existing child sitemap names are preserved so already-indexed Search Console sitemaps and existing CI tests remain unbroken.)*

---

## 4. Performance & Core Web Vitals Architecture

- **Fonts:** Self-hosted via `next/font/google` (`display: 'swap'`); `Amiri Quran` and `Figtree` preloaded on root, `Amiri` / `Fredoka` / `Noto Naskh Arabic` / `Noto Nastaliq Urdu` loaded on demand with `preload: false` so homepage LCP stays fast.
- **Images:** Next.js `images.formats = ['image/avif', 'image/webp']`, immutable 1-year `Cache-Control` on `/images/:path*`, explicit `sizes` and `priority` on the hero image only.
- **Audio:** Loaded strictly on demand on user interaction via `AudioPlayerProvider` + `TemporaryAudioCache` (zero eager audio downloads on page load).
- **Caching:** Public SSR/ISR routes emit `Cache-Control: public, max-age=0, s-maxage=3600, stale-while-revalidate=86400` via `proxy.ts`; private routes (`/admin`, `/my-quran`, `/bookmarks`, `/profile`, `/settings`, `/search`) and session-cookie mutations never emit public cache headers.
- **Backend Redis:** Quran endpoints are cached in NestJS (`backend/src/cache`) to keep API TTFB low.

---

## 5. Analytics & Privacy Configuration

Configure analytics optionally via **Admin Console → Site Settings** or environment variables:
- `NEXT_PUBLIC_ANALYTICS_PROVIDER` = `ga4` | `plausible` | `umami` | `disabled`
- `NEXT_PUBLIC_GA_MEASUREMENT_ID` (for GA4), `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`, or `NEXT_PUBLIC_UMAMI_WEBSITE_ID`
- `NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT=true` — sets GA4 Consent Mode v2 `analytics_storage` default to `'denied'` until consent is granted via `updateAnalyticsConsent({ analytics: true })`.
- **Privacy guarantees:** Admin paths and signed-in admins are excluded; `sanitizeUrl()` strips auth/token/email query parameters; `ad_storage`, `ad_user_data`, and `ad_personalization` remain `'denied'`; bookmark events send only a coarse action event without verse identifiers or personal notes.

---

## 6. Build, Test & Live SSR Verification Results

All checks below were executed on the updated codebase on January 1, 2027:

### Static, Typecheck & Unit Suites
| Check | Command | Result |
| --- | --- | --- |
| TypeScript strict check | `npx tsc --noEmit` | **PASS** (0 errors) |
| Core SEO & redirect unit suite | `npm run test:seo-unit` | **PASS** (311 verse slices × 114 surahs × 4 locales, 13,185 sitemap URLs across 16 sitemaps, 301 canonical redirects, `X-Robots-Tag` noindex) |
| Tools SEO suite | `npm run test:seo-tools` | **PASS** (7 pages) |
| Quran content integrity suite | `npm run test:content-integrity` | **PASS** (114 surahs / 6,236 ayahs intact, zero scripture mutations) |
| UI regression suite | `npm run test:ui` | **PASS** |
| Hreflang static + live suite | `CHECK_BASE_URL=http://127.0.0.1:3017 npm run check:hreflang` | **PASS** (static clusters + 36/36 live sample paths HTTP 200 without `noindex`) |
| Comprehensive SEO suite (static + live) | `CHECK_BASE_URL=http://127.0.0.1:3017 npm run test:seo-all` | **PASS** (563 unique titles & descriptions, 114 Surahs × 4 locales + 30 Juz × 2 locales reciprocal hreflang, 16 child sitemaps / 13,185 canonical URLs, 0 retired `SearchAction`/`FAQPage`, 39 live SSR routes HTTP 200, permanent redirects `/al-shams`→`/ash-shams`, `/surah/91`→`/ash-shams`, `/surah/87`→`/al-ala`, HTTP 404 on `/surah/999`, `/nonexistent-surah-xyz`, `/al-baqarah/999`, `/juz/31`, 60/60 sampled internal links of 1,637 discovered with 0 broken) |
| Ayah preview / Tajweed / Tools logic | `npm run test:ayah-preview && npm run test:tajweed && npm run test:tools` | **PASS** (all passing; 38 calculator tests) |
| Production build (Frontend) | `npm run build` | **PASS** (0 visible TODOs, compiled in 21.6s, TypeScript 2.7s, 974/974 static pages generated in 2.9s) |
| Backend build & unit tests | `cd backend && npm run build && npm test` | **`nest build` PASS; 16/17 suites (141 tests) PASS** *(pre-existing `tls-groups.spec.ts` asserts `classicalGroup: undefined` for `X25519MLKEM768`, whereas Node 26 reports `"X25519MLKEM768"`)* |
| ESLint (`npm run lint`) | `next lint` | **Pre-existing repo gap** (Next.js 16 dropped `next lint` and repo has no ESLint 9 `eslint.config.mjs`) |

### Baseline vs. Post-Change Measurements (Local Production `next start`, Googlebot UA)

| Metric | Before (Audit Baseline) | After (Verified Post-Change) |
| --- | --- | --- |
| Retired `SearchAction` JSON-LD emissions | Emitted globally on every route | **0** (verified across 32 live SSR routes) |
| Deprecated `FAQPage` JSON-LD emissions | Emitted on Articles, Surahs, About, Ayatul Kursi, Quran-in-a-Year | **0** (visible Q&A HTML preserved; 0 `FAQPage` JSON-LD blocks) |
| Homepage `<loc>` canonical alignment in `core.xml` | `https://quranpilot.com` (missing `/`) | `https://quranpilot.com/` (exact match with canonical & `xhtml:link`) |
| Automated global title/description uniqueness coverage | None across all 456 Surah×locale + Juz/Article/Reciter/Tajweed/Topic/Hub pages | **563 / 563** unique titles & descriptions verified in CI |
| Representative warmed SSR TTFB (EN/UR/PS/FA) | — (no prior benchmark recorded) | `/` 73ms (297 KB), `/ur` 31ms (473 KB), `/ps` 36ms (465 KB), `/fa` 30ms (469 KB), `/al-mulk` 33ms (511 KB), `/ur/ya-sin` 40ms (564 KB), `/ps/al-fatihah` 28ms (373 KB), `/fa/al-mulk` 36ms (530 KB), `/juz/1` 36ms (536 KB), `/ur/juz/1` 39ms (590 KB), `/al-baqarah/255` 21ms (250 KB) |
| Priority GSC Surah SSR + 404 & Redirect checks | `/al-shams` alt spelling missing; Surahs 2, 17, 87, 91 lacked custom overrides | **39 / 39** routes HTTP 200 (`/ash-shams` 357ms cold, `/al-ala` 358ms cold, `/al-baqarah` 42ms, `/al-kahf` 36ms, `/surahs-to-read-on-friday` 34ms, `/tools/zakat-calculator` 27ms, `/tools/inheritance-calculator` 20ms); `/al-shams` → 301 `/ash-shams`; invalid routes return true HTTP 404 |
| Internal link health (sampled from 39 SSR pages) | Homepage language cards were `<button>` (not crawlable anchors) | **60 / 60** sampled links (of 1,637 discovered) valid — **0 broken**; homepage language cards are now crawlable `<a href>` links with `hrefLang` |

*(Field Core Web Vitals p75 and Google Search Console query/indexing metrics require live Search Console verification and 14–28 days of CrUX collection; none were fabricated.)*

---

## 7. Deployment, Verification & Rollback Instructions

### Required Environment Variables (`deploy/production.env`)
- `NEXT_PUBLIC_SITE_URL=https://quranpilot.com`
- `FRONTEND_URL=https://quranpilot.com`
- `NEXT_PUBLIC_API_URL=https://quranpilot.com/api/v1`
- `API_URL=http://api:4000/api/v1` *(internal Docker network for SSR & DB `<lastmod>`)*
- `POSTGRES_PASSWORD`, `JWT_SECRET`, `REDIS_URL=redis://redis:6379`
- Optional SEO / Analytics:
  - `GOOGLE_SITE_VERIFICATION=<token>` *(optional if verified via DNS TXT)*
  - `BING_SITE_VERIFICATION=<token>`
  - `INDEXNOW_KEY=<key>`
  - `NEXT_PUBLIC_ANALYTICS_PROVIDER=ga4|plausible|umami|disabled`
  - `NEXT_PUBLIC_GA_MEASUREMENT_ID` *(or Plausible/Umami vars)*
  - `NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT=true` *(optional EEA/GDPR `'denied'` default)*

### Docker Build & Deployment Commands
```bash
# 1. Pre-deploy local validation
cd frontend && npx tsc --noEmit && npm run seo:test && npm run check:hreflang && npm run test:seo-all && npm run build
cd ../backend && npm run build && npm test

# 2. Deploy on production server (builds api + web containers & syncs Nginx config)
git pull origin main
sudo bash scripts/deploy-production.sh -y
# Or manual Docker Compose rebuild:
# sudo bash scripts/sync-public-env.sh
# sudo docker compose --env-file deploy/production.env -f docker-compose.prod.yml up -d --build

# 3. Reload Nginx & purge stale 10m HTML page cache after deploy
sudo nginx -t && sudo systemctl reload nginx
sudo rm -rf /var/cache/nginx/quranpilot/* && sudo nginx -s reload
```

### Post-Deploy Live Verification Commands
```bash
# Verify canonical redirects, 404s, metadata, hreflang, sitemaps, robots, JSON-LD & internal links live
CHECK_BASE_URL=https://quranpilot.com node frontend/scripts/test-seo-comprehensive.mjs
CHECK_BASE_URL=https://quranpilot.com node frontend/scripts/check-hreflang.cjs

# Quick HTTP header spot-checks
curl -sI https://quranpilot.com/al-shams | grep -iE '^(http|location):'
curl -sI https://quranpilot.com/surah/999 | grep -i '^http'
curl -sI https://quranpilot.com/ash-shams | grep -iE '^(http|x-cache-status|cache-control):'
curl -s https://quranpilot.com/robots.txt
```

### Rollback Instructions
```bash
# 1. Record current commit before deploying: git rev-parse HEAD
# 2. If a regression is detected, roll back to the previous known-good commit:
git checkout <previous-good-sha>
sudo docker compose --env-file deploy/production.env -f docker-compose.prod.yml up -d --build web api
sudo rm -rf /var/cache/nginx/quranpilot/* && sudo nginx -s reload
# 3. Re-verify health:
curl -sI https://quranpilot.com/ | head -n 5
curl -sI https://quranpilot.com/api/v1/quran/surahs | head -n 5
```

---

## 8. 30-Day SEO Monitoring Plan

| Window | Focus | Concrete Actions |
| --- | --- | --- |
| **Days 1–3** | Indexing & Crawl Hygiene | Deploy changes; purge Nginx page cache; confirm `https://quranpilot.com/sitemap.xml` shows **Success** in GSC; use URL Inspection → **Request Indexing** on `/`, `/ur`, `/ps`, `/fa`, `/ash-shams`, `/al-ala`, `/al-baqarah`, `/al-isra`, `/al-kahf`, `/ar-rahman`, `/surahs-to-read-on-friday`, `/quran-pashto-translation`, `/quran-urdu-translation`. |
| **Days 4–10** | Error & Canonical Audit | Check GSC **Indexing → Pages** for any 5xx, unexpected 404, or canonical mismatch; confirm `/al-shams` redirects cleanly to `/ash-shams` and `/surah/999` stays 404; verify Redis hit rate (`redis-cli info stats`) and Nginx `X-Cache-Status: HIT` on repeat anonymous GETs. |
| **Days 11–20** | Query & CTR Analysis | Export GSC **Performance** for Pakistan, Afghanistan, and Global; track position & CTR movement on the 9 observed baseline queries (`al shams`, `قرآن كريم`, `reading quran online`, `surathul ahla`, `surah al baqarah`, `al isra`, `surah for friday`, `سورة الرحمن`, `قرآن با ترجمه فارسی`); identify new queries entering positions 8–30. |
| **Days 21–30** | Core Web Vitals & Next Iteration | Review GSC **Core Web Vitals** (Mobile & Desktop) + run Lighthouse on `/`, `/ur`, `/ash-shams`, `/al-baqarah`, `/tools/zakat-calculator`; decide next batch of curated `surah-info` / `surah-seo-overrides` strictly from real GSC queries showing impressions at positions 8–30. |

---

## 9. Outstanding Manual Tasks

1. **Google Search Console:** Add domain property `quranpilot.com`, add DNS TXT record, verify ownership, and submit `https://quranpilot.com/sitemap.xml` (see `docs/search-console-setup.md`).
2. **Baseline Field Metrics:** Record initial Search Console impressions/clicks/indexing and CrUX Core Web Vitals 14 days post-verification (no field metrics were fabricated here).
3. **Optional Scholarly / Editorial Expansion:**
   - Review whether to add an SSR editorial Hifz guide under `/articles/` linking into `/hifz`.
   - Import verified Pashto word-by-word data before advertising Pashto word-by-word features.
   - Set `NEXT_PUBLIC_SOCIAL_PROFILES` once official social links are live.
4. **Live Lighthouse Measurement on Production:** Run `node scripts/perf-lighthouse.mjs` against `https://quranpilot.com` to record live production LCP/INP/CLS alongside local build measurements.
