# QuranPilot — Final Production SEO & QA Verification Report (`FINAL-SEO-AUDIT.md`)

**Target Production Origin:** `https://quranpilot.com`  
**Audit Date:** November 30, 2026  
**Role:** Senior Technical SEO & QA Engineer  
**Deployment Gate:** Local fixes verified in full production build (`next build` + `next start`). **Not deployed** — awaiting explicit owner approval per instructions (`push` to `main` triggers `.github/workflows/deploy-aws.yml`).

---

## 1. Executive Summary

| Verification Metric | Live Production Baseline (`https://quranpilot.com`) | Post-Fix Verified Build (`http://127.0.0.1:3119`) |
|---|---|---|
| **800-Page Internal Link Crawl (`2xx` / `3xx` / `4xx` / `5xx`)** | `799` `2xx` / `0` `3xx` / **`1` `4xx`** (`/surah/1-al-fatihah` from `/tajweed`) / `0` `5xx` | **`800` `2xx` / `0` `3xx` / `0` `4xx` / `0` `5xx`** (0 redirect chains, 0 auth query links) |
| **Route Template & Schema Audit (`audit-seo-templates.mjs`)** | `49/50` templates passed, `18/18` crawler UA checks passed | **`51/51` templates passed**, **`18/18` crawler UA checks passed**, `0` warnings |
| **Sitemap Index & Shard Validation (`validate-sitemaps.mjs`)** | `16` child sitemaps, `13,164` unique URLs, `60/60` sampled URLs passed | **`16` child sitemaps, `13,172` unique URLs**, `40/40` sampled URLs passed |
| **Orphan Page Audit (Core + Surahs + Content + Locales)** | `612` non-ayah URLs; reciter individual profile pages missing | **`620/620` non-ayah sitemap URLs reachable in ≤2 clicks (`0` orphans)** |
| **Unit, Content Integrity, Hreflang & Component Suites** | `6/7` scripts passed (`test-ayah-preview.mjs` & `test-seo-http.mjs` had stale assertions) | **`8/8` automated test suites passed (0 failures)** + `tsc --noEmit` (`0` errors) |
| **CI/CD Automated Regression Gate** | Missing (`deploy-aws.yml` deployed on push without running tests) | **Implemented** (`.github/workflows/seo-ci.yml` + `seo-gate` job in `deploy-aws.yml`) |

---

## 2. Task-by-Task Audit Findings, Root Causes & Implemented Fixes

### Task 1 — Fix Incorrect Article Freshness Labels
- **Confirmed Issues Found:**
  1. `frontend/src/app/articles/page.tsx` meta description still read `"Short daily articles on Quran..."` and `frontend/src/lib/sitemap-data.ts` advertised `/articles` with `changeFrequency: 'daily'` even though articles are static curated guides.
  2. All 21 source locale JSON files in `frontend/scripts/i18n-locales/*.json` still contained `"newToday": "New today"` (and localized equivalents `"تازه امروز"`, `"نن نوی"`, `"آج نیا"`, `"جديد اليوم"`), which would overwrite `messages.ts` whenever `generate-i18n-messages.py` ran.
  3. `frontend/src/app/articles/[slug]/page.tsx` emitted `<meta property="article:published_time">` without `<meta property="article:modified_time">`, leaving Open Graph out of sync with JSON-LD `dateModified`.
- **Fixes Implemented:**
  - Updated `frontend/src/app/articles/page.tsx` description to `"Curated articles and study guides on Quran, prayer, Islamic history, and faith foundations..."` and set `/articles` `changeFrequency` to `'monthly'` in `frontend/src/lib/sitemap-data.ts`.
  - Updated all 21 `frontend/scripts/i18n-locales/*.json` files so `newToday` maps to `"Featured"` (localized across all 21 languages).
  - Added `modifiedTime` support to `buildPageMetadata` in `frontend/src/lib/seo.ts` and passed `modifiedTime: article.updatedAt` in `frontend/src/app/articles/[slug]/page.tsx`.
  - Added regression assertions in `frontend/scripts/test-content-integrity.cjs` banning `"New today"`, `"Today"`, `"تازه امروز"`, `"نن نوی"`, and `"آج نیا"` across `messages.ts`, `i18n-locales/*.json`, and `articles/page.tsx`.

### Task 2 — Improve Transliteration Formatting Using Verified Source Data
- **Confirmed Issue Found on Live Production (`/al-baqarah/255`, `/yusuf/24`, etc.):**
  - `AyahPageView.tsx` called `quranApi.ayah(..., { words: false })` while the Postgres `words` table had `0` rows (word-level data is served from the verified Quran.com v4 corpus). Consequently, `wordTransliteration` was always empty on SSR and fell back to a legacy Tanzil DB string where line breaks had been stripped without spaces and Buckwalter tokens remained unformatted:
    - **Before (`/al-baqarah/255` live):** `Allahu la ilaha illahuwa alhayyu alqayyoomu la ta/khuthuhusinatun wala nawmun lahu ma fee assamawatiwama fee al-ardi man tha allatheeyashfaAAu AAindahu...`
    - **Before (`/yusuf/24` live):** `Walaqad hammat bihi wahamma biha lawlaan raa burhana rabbihi kathalika linasrifaAAanhu assoo-a walfahshaa innahumin AAibadina almukhlaseen`
- **Fixes Implemented (`frontend/src/lib/word-data.ts`, `frontend/src/components/ayah/AyahPageView.tsx`):**
  - Added `fetchServerAyahWords(surah, ayah, locale)` (24h cached Next.js fetch from the verified `api.quran.com/api/v4/verses/by_key` word dataset already used by `/reader-data/words`) plus `buildAyahTransliteration` and `formatFallbackTransliteration` (sanitizing `/` hamza and `AA` `ʿ` if offline).
  - **After (`/yusuf/24` verified local build):** `walaqad hammat bihi wahamma bihā lawlā an raā bur'hāna rabbihi kadhālika linaṣrifa ʿanhu l-sūa wal-faḥshāa innahu min ʿibādinā l-mukh'laṣīna` — plus **38 server-rendered Word-by-Word Meaning cards**!

### Task 3 — Remove Unnecessary Repetitive Content from Individual Ayah Pages
- **Confirmed Issue Found on Live Production:**
  - Every English Ayah page (`AyahPageView.tsx`) rendered:
    1. The exact same English (`Saheeh International`) and Urdu (`Bayan-ul-Quran`) translations **twice verbatim** (once inside `<AyahBlock>` and again inside `<section aria-label="Translations of Surah ...">`).
    2. Chapter number, surah meaning, verse count, revelation place (`"a Makkah surah"` grammar bug), Juz, and Mushaf page **three times** (header subline, `"Where this ayah sits"`, and `"Context: Surah X — Ayah Y"`).
    3. Identical generic boilerplate (`"On QuranPilot you can read Surah X Ayah Y in clear Uthmani Arabic script..."`) across thousands of ayah pages, plus duplicate `"About Ayatul Kursi"` headings on `2:255` and a fourth redundant bottom navigation strip (`Back to Surah X · Juz Y · Explore Learning Plans`).
    4. `"Read in other languages"` linked to `/ps/{surah}/{ayah}` and `/fa/{surah}/{ayah}` even on non-featured verses where PS/FA pages are `noindex`.
- **Fixes Implemented (`frontend/src/components/ayah/AyahPageView.tsx`):**
  - Removed the duplicate `Translations of Surah ...` card, the redundant `Where this ayah sits` card, the templated `Context: Surah ...` boilerplate block, and the duplicate bottom link strip (-114 net lines of repetitive template text).
  - Consolidated Chapter, Verse, Makki/Madani (fixing `"Makkah"` → `"Makki"` / `"Madani"`), Juz, Mushaf Page, Ruku, Manzil, and Surah/Juz/Prev/Next links into one clean header block.
  - Filtered `"Read in other languages"` strictly to `isAyahPageIndexed(loc, surahNumber, ayahNumber)`.
  - Desktop CLS on `/al-baqarah/255` dropped from **`0.112` → `0`**.

### Task 4 — Verify Quran in a Year Progress Calculations
- **Confirmed Issues Found:**
  1. `frontend/src/data/quranic-calendar.json`, `quranic-calendar.ts`, and `MyProgress.tsx` define a **46-week** Shawwal-to-Sha'ban program (`1:1` to `114:6`), whereas `TodaySection.tsx` hardcoded **`50`** (`Week {week.week} of 50` and `week.week / 50`, capping Week 46 at `92%` instead of `100%`) and `public/llms.txt` stated `"50-week"`.
  2. In `quranic-calendar.ts` (`getCurrentProgramWeek`), `last` is the start date of Week 46 (`2026-02-13`). For `2026-02-14` (`daysPast = 1`), `cycleOffset = Math.floor(1/7) - 5 = -5` wrapped via modulo `((-5 % 46) + 46) % 46 + 1 = 42`, jumping **backward from Week 46 to Week 42** mid-week and repeating Weeks 43–46 during Ramadan! Furthermore, subsequent cycles wrapped modulo `46` weeks (`322` days) instead of a `354`-day lunar year.
  3. `weekReadingHref(week)` linked only to `getSurahPath(week.start.surah)` without `#ayah-number-${week.start.ayah}` when a week starts mid-surah (e.g. Week 2 starts at `2:75`).
- **Fixes Implemented (`quranic-calendar.ts`, `TodaySection.tsx`, `quran-in-year/page.tsx`, `public/llms.txt`):**
  - Exported `TOTAL_PROGRAM_WEEKS = 46` and `getProgramYearPercent(weekNumber)` (`Week 1 -> 2%`, `Week 23 -> 50%`, `Week 46 -> 100%`).
  - Fixed `getCurrentProgramWeek` using UTC midnight dates, holding Week 46 through Week 46 + the Ramadan/Eid completion window (`35` days from Week 46 start) before wrapping cleanly on a `354`-day Hijri lunar cycle.
  - Updated `weekReadingHref` to append `#ayah-number-${week.start.ayah}` whenever `start.ayah > 1`.
  - Added `revalidate = 3600`, `WebPage` + `FAQPage` JSON-LD, and `<SiteFooter />` to `/quran-in-year`.

### Task 5 — Validate Ayah of the Day Rotation Across Dates & Cache States
- **Verification Result:** **PASSED** (`frontend/scripts/test-content-integrity.cjs`).
  - Tested `getCuratedDailyVerse(dateKey)` across all **366** days of leap year `2028-01-01`..`2028-12-31`: all 10 curated verses rotate deterministically, every `surah` (`1..114`) and `ayah` (`1..N`) is within canonical bounds, and `TodaySection.tsx` initializes atomically with `2:255` (Arabic + Saheeh International translation) and updates `surah`, `ayah`, `surahName`, `textUthmani`, and `translation` in a single `setAyah(...)` call after `quranApi.ayah(...)` resolves.

### Task 6 — Verify Dedicated Reciter Landing Pages & Crawlable Internal Links
- **Confirmed Gap Found:**
  - `/reciters` existed as an index page, but individual reciter landing pages (`/reciters/[slug]`) did not exist, and `RecitersSection.tsx` on the homepage linked to `/al-fatihah` instead of `/reciters` and had no profile links on reciter cards.
- **Fixes Implemented:**
  - Created `frontend/src/lib/reciters-data.ts`, `frontend/src/components/reciters/ReciterSampleButton.tsx`, and `frontend/src/app/reciters/[slug]/page.tsx` generating **8 dedicated SSG reciter landing pages** backed by verified audio slugs from `/api/v1/audio/reciters`:
    - `/reciters/mishary-rashid-alafasy` (`alafasy`)
    - `/reciters/abdul-rahman-al-sudais` (`sudais`)
    - `/reciters/abdul-basit-abdul-samad` (`abdul-basit-murattal`, `abdul-basit-mujawwad`, `warsh-abdul-basit`)
    - `/reciters/mahmoud-khalil-al-husary` (`husary`, `husary-mujawwad`, `husary-muallim`)
    - `/reciters/mohamed-siddiq-el-minshawi` (`minshawi-murattal`, `minshawi-mujawwad`)
    - `/reciters/yasser-al-dosari` (`dussary`)
    - `/reciters/maher-al-muaiqly` (`muaiqly`)
    - `/reciters/saad-al-ghamdi` (`ghamdi`)
  - Each page emits `ProfilePage` + `Person` + `AudioObject` + `BreadcrumbList` JSON-LD, interactive playback, and crawlable links to all 114 Surahs and sibling reciters.
  - Linked from homepage `RecitersSection.tsx`, `/reciters`, `SiteFooter.tsx`, and `/sitemaps/content.xml`.

### Task 7 — Validate Production `robots.txt`, `sitemap.xml`, Sitemap Indexes & `llms.txt`
- **Live Production Verification:**
  - `https://quranpilot.com/robots.txt` → `HTTP 200`, `text/plain`, explicitly allows `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`; blocks `/admin`, `/api/`, `/donate`, `/*?returnUrl=`; isolates training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `CCBot`) under `ALLOW_AI_TRAINING`; points to `Sitemap: https://quranpilot.com/sitemap.xml`.
  - `https://quranpilot.com/sitemap.xml` → `HTTP 200`, `application/xml; charset=utf-8`, lists 16 valid child sitemaps (`13,164` unique URLs live; `13,172` locally with the 8 new reciter profile URLs). Every shard is well under the 50,000-URL / 50 MB protocol limit (max shard: `2,189` URLs / `788.3 KB`).
  - **Shadowed Route Cleanup:** Removed duplicate `frontend/src/app/llms.txt/route.ts` (which collided with `frontend/public/llms.txt`) and empty `frontend/src/app/an-nas/`, and updated `frontend/public/llms.txt` with accurate 46-week schedule and `/reciters`, `/sources`, `/privacy`, `/terms` links.

### Tasks 8 & 9 — Validate Canonical URLs, Hreflang, JSON-LD & Search/AI Crawler Access
- **Confirmed Bug Fixed in Juz Pagination Redirects:**
  - `frontend/src/app/juz/[number]/page.tsx` had `export const dynamic = 'force-static'`, causing Next.js 16 to ignore invalid query params like `/juz/1?page=abc` (`HTTP 200` instead of redirecting to `/juz/1`). Removed `force-static` (matching `/ur/juz/[number]/page.tsx` and `/[slug]/page.tsx`, keeping `revalidate = 3600`), restoring `308` canonical redirects for `/juz/1?page=abc`, `/juz/1?page=02`, and `/juz/1?page=1`.
- **Template & Crawler Verification (`scripts/audit-seo-templates.mjs`):**
  - **51/51 public route templates** verified for HTTP 200, unique `<title>` and `<meta name="description">`, exact `<html lang>` and `dir`, single `<h1>`, self-referencing canonical, `noindex` on utility/paginated/non-featured PS+FA ayah routes, reciprocal `hreflang` + `x-default`, and valid JSON-LD (`0` parse errors, `0` warnings, `0` failures).
  - **18/18 crawler UA requests** (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot` across `/`, `/al-baqarah/255`, `/robots.txt`) returned `HTTP 200`.

### Tasks 10, 11 & 13 — Full SEO Crawl, Broken Link Fix, Verse/Pagination Validation & Duplicate/Orphan Audit
- **Confirmed Broken Link Found on Live Production Crawl (`scripts/crawl-site.mjs`):**
  - Crawling 800 live pages on `https://quranpilot.com` found **1 broken internal link**: `[404] /surah/1-al-fatihah (linked from /tajweed)` (`frontend/src/app/tajweed/page.tsx:44`).
- **Fixes Implemented:**
  - Updated `frontend/src/app/tajweed/page.tsx` to use `getSurahPath(1)` (`/al-fatihah`).
  - Added `/surah/{n}-{slug}` → `301` canonical redirect in `frontend/src/proxy.ts` so any external or cached link to `/surah/1-al-fatihah` redirects cleanly to `/al-fatihah`.
  - Wrapped `<h1>` inside `<main>` and added `<SiteFooter />` on `frontend/src/app/learning-plans/[slug]/page.tsx`.
  - Post-fix 800-page crawl against updated build: **`800/800` HTTP 200 (`0` `3xx`, `0` `4xx`, `0` `5xx`, `0` redirect chains)**.
  - Orphan check across all `620` non-ayah sitemap URLs (`core`, `surahs`, `content`, `locales`): **`620/620` reachable within ≤2 clicks (`0` orphans)**.
  - All `311` surah pagination slices across `114` Surahs (`6,236` verses) verified with zero skipped or repeated verses (`test-seo.cjs` + `test-seo-http.mjs`).

### Task 12 — Mobile & Desktop Core Web Vitals (Measured via Headless Lighthouse)

#### Live Production (`https://quranpilot.com` — Measured November 30, 2026)

| Route | Form Factor | Perf | A11y | Best Practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| `/` | Mobile | 86 | 100 | 96 | 100 | 3,038 ms | 94 ms | 0 |
| `/` | Desktop | 78 | 100 | 96 | 100 | 2,488 ms | 0 ms | 0 |
| `/al-mulk` | Mobile | 92 | 100 | 96 | 100 | 2,432 ms | 139 ms | 0 |
| `/al-mulk` | Desktop | 88 | 100 | 96 | 100 | 1,460 ms | 0 ms | 0.0065 |
| `/al-baqarah/255` | Mobile | 94 | 100 | 96 | 100 | 2,429 ms | 47 ms | 0 |
| `/al-baqarah/255` | Desktop | 86 | 97 | 96 | 100 | 1,434 ms | 0 ms | **0.112** |
| `/ur/al-mulk` | Mobile | 92 | 100 | 96 | 100 | 2,474 ms | 143 ms | 0 |
| `/ur/al-mulk` | Desktop | 78 | 100 | 96 | 100 | 1,889 ms | 0 ms | 0.0071 |
| `/articles/how-long-did-it-take-to-build-the-kaaba` | Mobile | 83 | 100 | 96 | 100 | 4,056 ms | 50 ms | 0 |
| `/articles/how-long-did-it-take-to-build-the-kaaba` | Desktop | 89 | 100 | 96 | 100 | 1,675 ms | 34 ms | 0 |

#### Updated Local Production Build (`http://127.0.0.1:3119` — Post-Deduplication & New Reciter Profile)

| Route | Form Factor | Perf | A11y | Best Practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| `/al-baqarah/255` | Mobile | **99** | **100** | 96 | **100** | 1,218 ms | 116 ms | **0** |
| `/al-baqarah/255` | Desktop | **100** | 97 | 96 | **100** | 330 ms | 0 ms | **0** (was `0.112`) |
| `/reciters/mishary-rashid-alafasy` | Mobile | **100** | **100** | 96 | **100** | 1,209 ms | 54 ms | **0** |
| `/reciters/mishary-rashid-alafasy` | Desktop | **100** | **100** | 96 | **100** | 332 ms | 0 ms | **0** |

### Task 12b (Source Attribution Accuracy)
- **Confirmed Attribution Mismatch Found & Fixed:**
  - `frontend/src/app/sources/page.tsx` and `frontend/src/app/terms/page.tsx` previously cited translators not present in the production database (`Tahir-ul-Qadri`, `Abdulhai`, `Hussain Ansariyan`).
  - Cross-checked against `https://quranpilot.com/api/v1/quran/translators` and `LOCALE_TEXT_TRANSLATION_SLUG`, and updated `/sources` and `/terms` to cite the exact verified translators served by QuranPilot: **Saheeh International** (`en-sahih-international`), **Bayan-ul-Quran** (`bayan-ul-quran`) & **Fateh Muhammad Jalandhry**, **Zakaria Abulsalam** (`ps-zakaria-abulsalam-118`) & **Rowwad Translation Center**, and **IslamHouse.com** (`fa-islamhouse-com-135`).
  - Added direct links from `/about` (`AboutPageView.tsx`) to `/privacy`, `/terms`, and `/sources`.

### Task 14 — Production vs. Local Delta (Pending Approval to Deploy)
- **Already Live on `https://quranpilot.com` (commit `42e417b`):**
  - Updated `robots.txt` with AI search crawlers, 16-shard `/sitemap.xml`, `/llms.txt`, `/reciters` hub, `/sources`, `/privacy`, `/terms`, 301 article slug redirects, reciprocal hreflang, and atomic Ayah of the Day state.
- **Implemented Locally & Verified — Awaiting Deployment Approval:**
  1. Verified Quran.com word-by-word transliteration + SSR Word-by-Word Meanings + removal of duplicate translations and triplicate boilerplate on all Ayah pages (`AyahPageView.tsx`, `word-data.ts`).
  2. 8 dedicated Reciter profile pages (`/reciters/[slug]`) + homepage `RecitersSection` crawlable links + sitemap entries (`13,172` total URLs).
  3. Fix for broken `[404] /surah/1-al-fatihah` link on `/tajweed` + `301` redirect in `proxy.ts`.
  4. Fix for `/juz/[number]` invalid `?page=` canonical redirects (`juz/[number]/page.tsx`).
  5. Fix for Quran in a Year `46`-week progress math (`TodaySection.tsx` `of 46`, lunar wrap fix in `quranic-calendar.ts`, `/quran-in-year` JSON-LD & footer).
  6. Accurate translator attributions on `/sources` and `/terms`, article `modifiedTime` Open Graph tag & locale JSON freshness cleanup, consolidated `public/llms.txt`.
  7. Search Console & Bing Webmaster env fallback (`site-config.ts`, `docker-compose.prod.yml`) + `/BingSiteAuth.xml` route.
  8. CI/CD automated SEO & Quran content integrity workflows (`.github/workflows/seo-ci.yml` + `seo-gate` in `deploy-aws.yml`).

### Task 15 — Google Search Console & Bing Webmaster Tools Verification Readiness
- **Google Search Console:** Already active on live production (`<meta name="google-site-verification" content="TGuzCmpxMvosCapIrFW6wGafa63sj2dzRl3G0Yo5d1I"/>` confirmed in live homepage HTML via `/api/v1/site/config`).
- **Bing Webmaster Tools:**
  - Fixed a bug where `BING_SITE_VERIFICATION` / `GOOGLE_SITE_VERIFICATION` in `deploy/production.env` were passed only to `web` in `docker-compose.prod.yml` while `frontend/src/lib/site-config.ts` never fell back to `process.env`.
  - Added server env fallbacks in `site-config.ts`, forwarded both env vars to `api` in `docker-compose.prod.yml`, and added `/BingSiteAuth.xml` (`frontend/src/app/BingSiteAuth.xml/route.ts`) supporting XML file verification alongside `<meta name="msvalidate.01">`.
  - **Action for Owner:** Enter the Bing verification token in `/admin/site-settings` (or `BING_SITE_VERIFICATION` in `deploy/production.env`) and submit `https://quranpilot.com/sitemap.xml` in both Google Search Console and Bing Webmaster Tools (or import directly from GSC into Bing Webmaster Tools).

### Task 16 — Automated SEO Regression Testing in CI/CD
- Added `.github/workflows/seo-ci.yml` running on every `push` and `pull_request` to `main`:
  - `npm run prebuild` (`check-no-visible-todos.mjs`)
  - `npx tsc --noEmit`
  - `npm run test:content-integrity` (6,236 ayahs, 366-day Ayah of the Day rotation, 46-week Quran-in-a-Year math, transliteration formatting, article freshness labels, deduplicated Ayah template)
  - `npm run check:hreflang` (34 reciprocal alternate & sitemap checks)
  - `npm run test:seo-unit` (311 surah slices, `noindex` rules, `13,172` sitemap URLs, 301 canonical redirects including `/surah/1-al-fatihah`)
  - `npm run test:tajweed`, `npm run test:ayah-preview`, `npm run test:reciter-tiles`
  - `npm run build` (full production Next.js build)
- Added a mandatory `seo-gate` job (`needs: [seo-gate]`) to `.github/workflows/deploy-aws.yml` so EC2 deployment automatically aborts if any Quran content integrity or SEO check fails.

---

## 3. Unresolved External Blockers (Require Owner Credentials / Console Access)

1. **Deployment Approval:** Per instructions, changes are staged locally and **not** pushed to `main` yet (pushing to `main` triggers automatic EC2 deployment). Reply **"approve deploy"** or **"push to main"** when ready to ship.
2. **Bing Webmaster Token & Sitemap Submission:** Requires owner login to Bing Webmaster Tools to copy the `msvalidate.01` token (or use "Import from Google Search Console") and submit `https://quranpilot.com/sitemap.xml`.
3. **IndexNow Production Secret (`INDEXNOW_KEY`):** Optional; set a random 32-char hex string in `deploy/production.env` (`INDEXNOW_KEY=...`) so post-deploy `submit-indexnow.mjs` automatically notifies Bing/Yandex on each release.
4. **Human Scholarly Review of Draft Long-Form Articles:** Expanded drafts in `frontend/src/lib/articles-drafts/` remain intentionally isolated from published `ARTICLES` until reviewed by a qualified Islamic scholar.
