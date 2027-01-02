# QuranPilot Technical SEO Audit

**Audit Date:** January 1, 2027 (verified against codebase `HEAD` and current Google Search Central guidance)  
**Target Domain:** `https://quranpilot.com`  
**Verified Production Stack:** Next.js 16 (App Router), NestJS + Prisma (backend API), PostgreSQL, Redis, Docker, Nginx, Python TTS service (`services/tts`)  
**Primary Content Locales (Indexed):** English (`/`), Urdu (`/ur`), Pashto (`/ps`), Persian (`/fa`)  
**Additional Interface-Only Locales (`noindex, follow` via middleware rewrite):** 17 additional languages (`ar`, `bn`, `es`, `fr`, `hi`, `id`, `it`, `ms`, `nl`, `pt`, `ru`, `sq`, `sw`, `th`, `tr`, `vi`, `zh`)

---

## 0. Real Google Search Console Baseline (User-Provided, Last 3 Months)

- **Total clicks:** 13
- **Impressions:** 472
- **Average CTR:** 2.8%
- **Average position:** 50
- **Reported queries:** 237

| Observed Query | Impressions | Clicks | Mapped Canonical URL | Confirmed Gap Found in Audit |
| --- | --- | --- | --- | --- |
| `al shams` | 19 | 0 | `/ash-shams` | `Al-Shams` missing from `SURAH_ALT_SPELLINGS[91]`, no `surah-seo-overrides.ts` entry, no curated `surah-intros.ts` summary |
| `قرآن كريم` | 12 | 0 | `/`, `/ur`, `/ps`, `/fa` | Homepage language cards were `<button>` instead of crawlable `<a href>` links |
| `reading quran online` | 10 | 0 | `/` | Homepage meta description omitted multilingual & WBW intent; hero subtitle was generic |
| `surathul ahla` | 7 | 0 | `/al-ala` | Surah 87 lacked custom `surah-seo-overrides.ts` title/desc and curated `surah-intros.ts` summary |
| `surah al baqarah` | 5 | 0 | `/al-baqarah` | Surah 2 lacked custom `surah-seo-overrides.ts` entry despite high intent (286 verses, Ayatul Kursi) |
| `al isra` | 5 | 0 | `/al-isra` | Surah 17 lacked custom `surah-seo-overrides.ts` entry and curated `surah-intros.ts` summary |
| `surah for friday` | 4 | 0 | `/surahs-to-read-on-friday` & `/al-kahf` | Surah 18 title/description did not mention Friday reading or chapter number `(18)` |
| `سورة الرحمن` | 4 | 0 | `/ar-rahman` | Surah 55 EN title omitted chapter number `(55)` and `Ar-Rahman` spelling |
| `قرآن با ترجمه فارسی` | 1 | 1 | `/fa` | Strong 100% CTR baseline; hero eyebrow now surfaces exact Persian phrase visibly above the fold |

---

## 1. Google Guidance Verification Report

- **Date checked:** January 1, 2027
- **Primary sources checked:** Google Search Central documentation & Search Central changelog (`developers.google.com/search`)
- **Relevant current changes applied to this audit:**
  - **Sitelinks Search Box / `SearchAction` retired:** Google retired Sitelinks Search Box and removed its documentation. `WebSite.potentialAction` (`SearchAction`) is no longer supported for rich results.
  - **`FAQPage` rich results deprecated for general sites:** General-site `FAQPage` markup is deprecated for rich results (restricted to authoritative government/health sites). Keep visible Q&A HTML for users, omit deprecated `FAQPage` JSON-LD on editorial articles.
  - **Lower-use structured data types phased out:** Course Info, Special Announcement, Claim Review, and Learning Video reporting/features were phased out.
  - **XML Sitemaps `<lastmod>` hygiene:** `<lastmod>` must strictly follow W3C Datetime (ISO 8601 UTC) and reflect real substantive modification dates (omit rather than fabricate).
  - **Core Web Vitals:** Evaluated at p75 — `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1` (INP replaced FID).
- **Access limitations:** Local Google Search Console credentials (`/Users/jazzy/.gemini/config/gsc-credentials.json`) were not present in this environment; no Search Console metrics were fabricated. Live HTTP verification was executed against local production Next.js builds (`next start`).

---

## 2. Current Implementation Summary (Already Strong)

| Area | Current Implementation | Status |
| --- | --- | --- |
| Canonical Host & Redirects | `frontend/src/proxy.ts` enforces single-hop 301 `www → apex`, `http → https`, and legacy numeric `/surah/{n}`, `/{n}`, `/{n}/{ayah}` → canonical slug | **Verified / Strong** |
| Multilingual URL Architecture | Dedicated indexed routes for `/` (en), `/ur`, `/ps`, `/fa` with self-referencing canonicals, reciprocal `hreflang` (`en`, `ur`, `ps`, `fa`, `x-default`), `lang`/`dir` RTL support; 17 UI-only locales rewritten with `X-Robots-Tag: noindex, follow` | **Verified / Strong** |
| Surah SSR & Pagination | `frontend/src/app/surah/[number]/page.tsx` uses ISR (`force-static`, `revalidate = 3600`), renders H1, Arabic text, translation, breadcrumbs, prev/next surah links, surah intro, and marks `?page=2+` as `noindex, follow` without hreflang | **Verified / Strong** |
| Ayah Indexation Policy | `frontend/src/lib/seo/ayah-policy.ts` indexes all 6,236 ayahs in EN + UR (where translation + transliteration + audio exist) and featured high-intent ayahs (Ayatul Kursi `2:255`, `2:285-286`, `1:1-7`, `18:1-10`, `36:1`, `67:1`, `112-114`, etc.) in PS + FA; non-featured PS/FA ayahs stay `noindex, follow` | **Verified / Strong** |
| XML Sitemaps | `/sitemap.xml` sitemap index referencing 16 static child sitemaps under `/sitemaps/*.xml` (~13,185 canonical 200 URLs, all < 5,000 URLs/shard), DB-backed `<lastmod>` (zero fake dates), reciprocal `xhtml:link` hreflang | **Verified / Strong** |
| Robots.txt | `frontend/src/app/robots.ts` allows public crawling and search/answer bots, disallows `/admin`, `/api/`, `/donate/checkout`, `/*?returnUrl=`, keeps public `noindex` routes crawlable so Google observes `noindex`, blocks AI training crawlers by default, advertises `https://quranpilot.com/sitemap.xml` | **Verified / Strong** |
| Trust & Transparency | Dedicated `/about`, `/contact`, `/sources`, `/privacy`, `/terms` pages with explicit Uthmani/IndoPak script sources, translator attributions, reciter audio attribution (EveryAyah), and zero-synthetic-scripture policy | **Verified / Strong** |
| Nginx & Edge Caching | `deploy/nginx/quranpilot.conf.tpl` + `page-cache.conf` + `www-redirect.conf.snippet`: gzip enabled, 1y immutable `/_next/static/`, 10m anonymous public HTML cache (`qp_pages`) bypassing signed-in cookies, RSC headers, and private/admin/search/auth paths | **Verified / Strong (1 minor redirect fix applied)** |
| Verification Support | `frontend/src/app/layout.tsx` + `frontend/src/lib/site-config.ts` support configurable `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` via Admin → Site Settings or env vars | **Verified / Strong** |

---

## 3. Confirmed Problems & Gaps (With Code Evidence)

### P1 — High Priority

1. **Retired `SearchAction` Structured Data on Every Page**
   - **Location:** `frontend/src/lib/seo.ts` (`websiteJsonLd()`)
   - **Evidence:** `websiteJsonLd()` emitted `potentialAction: { "@type": "SearchAction", ... }` globally via `RootLayout`.
   - **Current Google guidance:** Google retired Sitelinks Search Box and `SearchAction` rich result documentation.
   - **Impact:** Emits deprecated schema site-wide on all 974+ routes.
   - **Fix (Implemented):** Removed `potentialAction` from `websiteJsonLd()`, retaining clean `WebSite` JSON-LD.
   - **Verification:** `frontend/scripts/test-seo-comprehensive.mjs` asserts `websiteJsonLd()` contains no `SearchAction`.

2. **Deprecated `FAQPage` Structured Data Across Articles, Surahs, Ayatul Kursi, About & Quran-in-a-Year**
   - **Location:** `frontend/src/app/articles/[slug]/page.tsx`, `frontend/src/components/surah/SurahAboutSection.tsx`, `frontend/src/components/about/AboutPageView.tsx`, `frontend/src/components/ayah/AyahPageView.tsx`, `frontend/src/app/quran-in-year/page.tsx`
   - **Evidence:** Emitted `faqJsonLd(...)` alongside valid primary schemas (`Article`, `WebPage`, `CreativeWork`, `AboutPage`, `Organization`, `BreadcrumbList`).
   - **Current Google guidance:** General-site `FAQPage` rich results are deprecated (restricted to authoritative government/health sites).
   - **Impact:** Emitted deprecated structured data across editorial, surah, about, and program pages.
   - **Fix (Implemented):** Removed `faqJsonLd` emissions from all 5 components/routes while keeping all visible Q&A HTML sections and valid primary JSON-LD intact.
   - **Verification:** Live SSR verification in `test-seo-comprehensive.mjs` confirms 0 `FAQPage` blocks across all 32 tested EN/UR/PS/FA routes.

3. **Homepage Meta Description Omitted Multilingual & Word-by-Word Intent**
   - **Location:** `frontend/src/lib/seo.ts` (`DEFAULT_DESCRIPTION`), `frontend/src/app/page.tsx`
   - **Evidence:** Previously read *"Read the Holy Quran online with Arabic Uthmani text, English translation, and verse-by-verse audio..."* without mentioning Urdu, Pashto, Persian, or word-by-word meanings.
   - **Impact:** Reduced relevance and CTR for target multilingual audiences (Pakistan, Afghanistan, global diaspora).
   - **Fix (Implemented):** Updated `DEFAULT_DESCRIPTION` to: *"Read and listen to the Quran online with verse-by-verse audio, word-by-word meanings and translations in English, Urdu, Pashto and Persian. Explore QuranPilot for free."*
   - **Verification:** Verified in `test-seo-comprehensive.mjs` and live `/` SSR HTML.

4. **Mixed-Language Title on `/quran-pashto-translation` Hub**
   - **Location:** `frontend/src/lib/i18n/translation-hubs.ts`
   - **Evidence:** `/quran-pashto-translation` had a Pashto-only `<title>` paired with an English URL slug, English `<h1>` (`Quran Pashto Translation`), and English meta description — creating a language mismatch for English-query searchers looking for *"Quran with Pashto translation"*.
   - **Impact:** Weakened title/query alignment for English-script Pashto queries (while `/ps` already serves pure Pashto queries).
   - **Fix (Implemented):** Updated title to `Quran Pashto Translation (قرآن پښتو ژباړه) – Read All 114 Surahs Online` and included word-by-word meanings in meta description.
   - **Verification:** Verified in `test-seo-comprehensive.mjs`.

5. **Localized Translation Intent Buried Below Fold on `/ur`, `/ps`, `/fa` Hubs**
   - **Location:** `frontend/src/lib/i18n/landing-copy.ts` (`CURATED_COPY`) + `frontend/src/components/homepage/HomeHero.tsx`
   - **Evidence:** Hero eyebrow on `/ur`, `/ps`, `/fa` showed generic "Daily Quran" while the explicit translation heading (`قرآن مجید اردو ترجمہ کے ساتھ`, `قرآن کریم د پښتو ژباړې سره`, `قرآن کریم با ترجمه فارسی`) was inside the collapsed `<details>` directory.
   - **Impact:** Primary localized intent phrase was absent above the fold in visible hero SSR HTML.
   - **Fix (Implemented):** Surfaced the exact localized Quran translation phrase in the hero eyebrow on `/ur`, `/ps`, and `/fa` while preserving the exact visual hero layout.
   - **Verification:** Live SSR HTML check across `/ur`, `/ps`, `/fa`.

### P2 — Medium Priority

6. **Priority GSC Surahs Missing Optimized Metadata, Spelling Variants & Curated Summaries**
   - **Location:** `frontend/src/lib/surah-meta.ts`, `frontend/src/lib/i18n/surah-seo-overrides.ts`, `frontend/src/lib/i18n/surah-intros.ts`
   - **Evidence:** Real GSC data showed 40+ impressions with 0 clicks on `al shams` (19), `surathul ahla` (7), `surah al baqarah` (5), `al isra` (5), `surah for friday` (4), and `سورة الرحمن` (4). `Al-Shams` was missing from `SURAH_ALT_SPELLINGS[91]`, and Surahs 2, 17, 87, and 91 lacked tailored titles/descriptions and (for 17, 87, 91) curated 4-locale summaries.
   - **Fix (Implemented):** Added `Al-Shams` / `Al Shams` to `SURAH_ALT_SPELLINGS[91]` + explicit slug aliases (`alshams`, `alala`, `alisra`, `baniisrail`), added 4-locale overrides for Surahs 2, 17, 18, 55, 87, and 91, and added verified 4-locale factual summaries for Surahs 17, 87, and 91.
   - **Verification:** Live SSR test confirms HTTP 200 on `/ash-shams`, `/al-ala`, `/al-baqarah`, `/al-isra`, `/ar-rahman`, `/al-kahf`, `/surahs-to-read-on-friday` and permanent redirect `/al-shams` → `/ash-shams`.

7. **Homepage Language Switcher Cards Used `<button>` Instead of Crawlable `<a href>` Links**
   - **Location:** `frontend/src/components/homepage/ReadInLanguage.tsx`
   - **Evidence:** The 4 primary language cards (`English`, `اردو`, `پښتو`, `فارسی`) rendered `<button>` elements instead of `<a href="/ur">` / `<a href="/ps">` / `<a href="/fa">`, reducing crawlable internal link equity from the homepage body to localized hubs.
   - **Fix (Implemented):** Converted the 4 cards to real `<a href={localePath(code, '/')} hrefLang={cfg.hreflang}>` anchors while preserving exact visual styling and client-side `applyUiLocale()` interaction.

8. **Backend Quran Ayah Read Endpoints Bypassed Redis Cache**
   - **Location:** `backend/src/quran/quran.service.ts` (`findAyahsBySurah`, `findAyahsByJuz`, `findOneAyah`)
   - **Evidence:** `findAllSurahs` and `findSurahByNumber` used Redis `CacheService`, but the three highest-traffic SSR endpoints (`findAyahsBySurah`, `findAyahsByJuz`, `findOneAyah`) ran multi-table Prisma joins on every request without Redis caching.
   - **Fix (Implemented):** Added safe Redis caching (`CACHE_TTL`, non-empty public Quran data only, deterministic sorted translation keys) to `findAyahsBySurah`, `findAyahsByJuz`, and `findOneAyah`.

9. **Nginx `/surah` Redirect Used `$host` Instead of Canonical `__DOMAIN__`**
   - **Location:** `deploy/nginx/quranpilot.conf.tpl`
   - **Evidence:** `location ~ ^/surah/?$` returned `301 https://$host/surahs;`, which could create a 2-hop redirect on `www` if deployed before `www-redirect.conf.snippet`.
   - **Fix (Implemented):** Changed to `return 301 https://__DOMAIN__/surahs;`.

10. **Homepage `<loc>` Trailing-Slash Mismatch in `/sitemaps/core.xml`**
   - **Location:** `frontend/src/lib/sitemap-data.ts` (`coreEntries()`)
   - **Evidence:** `coreEntries()` emitted `<loc>https://quranpilot.com</loc>` (`SITE_URL`) while its own `xhtml:link` alternates and the page's `<link rel="canonical">` emitted `https://quranpilot.com/` (`absoluteUrl('/')`).
   - **Impact:** Minor canonical URL string inconsistency between `<loc>` and `hreflang`/`canonical` on the homepage.
   - **Fix (Implemented):** Changed `url: SITE_URL` to `url: absoluteUrl('/')` so `<loc>` matches canonical and `xhtml:link` verbatim (`https://quranpilot.com/`).
   - **Verification:** Verified in `test-seo-comprehensive.mjs` (`13,185` canonical URLs validated).

7. **Consent-Default Configurability & Granular Product Analytics Events**
   - **Location:** `frontend/src/components/analytics/Analytics.tsx`, `frontend/src/lib/analytics.ts`
   - **Evidence:** `Analytics.tsx` hardcoded `analytics_storage: 'granted'` in Consent Mode v2 default; `analytics.ts` lacked dedicated privacy-safe helpers for `start_reading`, `change_translation`, `open_tajweed_lesson`, `use_calculator`, and `bookmark_verse`.
   - **Fix (Implemented):** Added `NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT=true` toggle for EEA/GDPR `'denied'` default and added privacy-safe event helpers that never transmit sensitive reading history or PII.
   - **Verification:** TypeScript + unit check.

8. **Automated Cross-Route Metadata Uniqueness & Live SSR Link Audit**
   - **Location:** `frontend/scripts/`
   - **Evidence:** Existing tests (`test-seo.cjs`, `check-hreflang.cjs`, `test-content-integrity.cjs`) verified redirects, pagination, and sitemaps well, but did not enforce global title/description uniqueness across all 114 Surahs × 4 locales (456 pages), 30 Juz, Reciters, Tajweed lessons, Articles, Tools, and Topics, nor validate JSON-LD absence of retired schemas.
   - **Fix (Implemented):** Added `frontend/scripts/test-seo-comprehensive.mjs` (`npm run test:seo-all`) covering static metadata uniqueness, canonical/hreflang reciprocity, sitemap XML validity, robots rules, JSON-LD hygiene, and optional live SSR HTTP + broken internal link checks.

### P3 — Low / Optional & Product Opportunities

9. **`/hifz` Is Currently `noindex, follow` (Client-Only Practice App)**
   - **Location:** `frontend/src/app/hifz/layout.tsx`, `frontend/src/app/hifz/page.tsx`
   - **Evidence:** `/hifz` is a `'use client'` interactive speech/typing memorization tracker marked `noIndex: true`.
   - **Recommendation:** Keep `/hifz` interactive practice tool `noindex` to avoid thin client-only indexing, OR later add a dedicated SSR editorial guide at `/articles/quran-memorization-hifz-guide` linking into `/hifz` once scholar-reviewed copy is prepared.
10. **Social Profiles `sameAs` in `Organization` JSON-LD**
   - **Location:** `frontend/src/lib/seo.ts` (`organizationJsonLd`)
   - **Recommendation:** Populate `NEXT_PUBLIC_SOCIAL_PROFILES` in production environment once official social channels are active.
11. **ESLint CLI Configuration (Pre-existing)**
   - **Location:** `frontend/package.json` (`"lint": "next lint"`)
   - **Evidence:** Next.js 16 removed the `next lint` CLI subcommand and the repository does not yet include an ESLint 9 `eslint.config.mjs` flat config file. TypeScript strict type checking (`npx tsc --noEmit`) and `prebuild` checks run cleanly.
12. **Local Backend Unavailable During Offline Build**
    - **Note:** During local offline builds without PostgreSQL running on `:4010`, DB-backed `<lastmod>` dates in sitemaps safely omit `<lastmod>` (never fabricating dates), and production builds with `API_URL` populated inject real DB timestamps.

---

## 4. Verification Methods

- **Static & Unit Suite:** `cd frontend && npm run test:seo-unit && npm run check:hreflang && npm run test:content-integrity && npm run test:seo-all`
- **Production Build & Types:** `cd frontend && npx tsc --noEmit && npm run build`
- **Live SSR Verification (JS disabled):** `CHECK_BASE_URL=http://127.0.0.1:3017 npm run test:seo-all` against `next start` verifying HTTP 200, `<title>`, `<meta name="description">`, `<link rel="canonical">`, reciprocal `hreflang`, `<html lang dir>`, `<h1`, Arabic script presence, JSON-LD parseability, and zero broken internal links across EN, UR, PS, and FA routes.
