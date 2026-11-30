# QuranPilot — SEO Issues, Root Causes, and Priorities Matrix

This document tracks all audited technical SEO, content integrity, and AI search issues, categorized by priority and severity.

---

## Issue Priority Matrix

| Issue ID | Severity | Category | Status | Summary |
|---|---|---|---|---|
| **ISSUE-01** | Critical | Content Integrity | Verified & Fixed | Ayah of the Day reference mismatch (2:286 vs 2:255). |
| **ISSUE-02** | High | Multilingual SEO | Verified & Fixed | Missing and unreciprocal hreflang alternates across locales. |
| **ISSUE-03** | High | Indexing Control | Verified & Fixed | Inconsistent robots indexing on paginated surah URLs (`?page=N`). |
| **ISSUE-04** | High | Technical SEO | Verified & Fixed | Renamed article slugs returning potential 404s without 301 redirects. |
| **ISSUE-05** | High | AI Search / GEO | Verified & Fixed | Missing explicit crawler permissions for AI Search (Perplexity, OAI-SearchBot, Claude). |
| **ISSUE-06** | Medium | E-E-A-T & Trust | Verified & Fixed | Absence of dedicated `/privacy`, `/terms`, and `/sources` trust pages. |
| **ISSUE-07** | Medium | Structured Data | Verified & Fixed | Missing `SoftwareApplication` and `AudioObject` schemas in site layout. |
| **ISSUE-08** | Medium | Canonicalization | Verified & Fixed | Missing self-canonical on utility page `/hifz`. |
| **ISSUE-09** | Low | Sitemaps | Verified & Fixed | Need for explicit inclusion of core trust pages in `core` sitemap shard. |
| **ISSUE-10** | Low | AI Discovery | Verified & Fixed | Creation and maintenance of experimental `/llms.txt`. |

---

## Detailed Issue Specifications

### ISSUE-01: Ayah of the Day Reference and Text Mismatch
- **Issue ID:** `ISSUE-01`
- **Severity:** Critical (Content Integrity)
- **Affected URL:** `https://quranpilot.com/` (Homepage)
- **Affected Source File:** `frontend/src/components/home/TodaySection.tsx`
- **Current Behavior:** Before hydration or when API is delayed, the heading displays "Al-Baqarah 2:286" while the Arabic text and translation show Ayat al-Kursi (2:255).
- **Expected Behavior:** Surah name, verse number, Arabic Uthmani text, translation, and audio must always originate from the same verified Ayah record.
- **Root Cause:** Asynchronous state initialization initialized `surah: initialRef.surah` (2:286) while hardcoding fallback text to 2:255 before the API fetch finished.
- **Implemented Solution:** Synchronized the fallback initial state to 2:255 across all fields, and made the update handler update `surah`, `ayah`, `surahName`, `textUthmani`, and `translation` simultaneously in a single atomic React state call upon API response.
- **Test Results:** `test-content-integrity.cjs` passed; manual client inspection confirms zero mismatched frames.
- **Verification Status:** Verified & Fixed.

---

### ISSUE-02: Hreflang Alternates Missing and Non-Reciprocal
- **Issue ID:** `ISSUE-02`
- **Severity:** High (Multilingual SEO)
- **Affected URLs:** All Surah, Juz, and Featured Ayah URLs in `/`, `/ur`, `/ps`, `/fa`.
- **Affected Source Files:** `frontend/src/lib/seo.ts`, `frontend/src/lib/sitemap-data.ts`
- **Current Behavior:** Search engines crawled language variants as competing duplicate pages.
- **Expected Behavior:** Every indexable language alternate must output reciprocal `<link rel="alternate" hreflang="...">` tags including `x-default` (pointing to English) and matching `xhtml:link` entries in XML sitemaps.
- **Root Cause:** Next.js metadata generators omitted `alternates.languages` configurations for dynamic routes.
- **Implemented Solution:** Built `hreflangAlternates` helper in `seo.ts` and `buildAlternates` in `sitemap-data.ts`. Configured exact rules: full 4-language reciprocity for 114 Surahs and featured Ayahs; 2-language reciprocity (`en`, `ur`) for Juz and topics.
- **Test Results:** `check-hreflang.cjs` (34 sample assertions) passed 100%.
- **Verification Status:** Verified & Fixed.

---

### ISSUE-03: Inconsistent Robots Indexing on Paginated Routes
- **Issue ID:** `ISSUE-03`
- **Severity:** High (Crawl Budget & Duplicate Content)
- **Affected URLs:** `https://quranpilot.com/{surah}?page={N}` (e.g. `/sad?page=2`, `/al-kahf?page=2`)
- **Affected Source File:** `frontend/src/lib/seo.ts` (`surahSeo` and `juzSeo`)
- **Current Behavior:** Some `?page=2` pages were indexed, while others had `noindex`, diluting crawl budget.
- **Expected Behavior:** Uniform policy across all routes: `page >= 2` outputs `<meta name="robots" content="noindex, follow">`, self-canonical (`?page=N`), and is excluded from XML sitemaps.
- **Root Cause:** Different surah routes applied divergent parameters to `buildPageMetadata`.
- **Implemented Solution:** Centralized `noIndex: page > 1` and `alternatePath: page > 1 ? undefined : path` across `surahSeo` and `juzSeo`.
- **Test Results:** `test-seo.cjs` and `test-seo-http.mjs` confirm `noindex, follow` on all `?page=2` pages.
- **Verification Status:** Verified & Fixed.

---

### ISSUE-04: Article URL Renaming Without 301 Redirects
- **Issue ID:** `ISSUE-04`
- **Severity:** High (Broken Links / 404 Avoidance)
- **Affected URLs:**
  - `/articles/how-many-years-did-it-take-to-build`
  - `/articles/when-was-islam-created-at-first`
- **Affected Source Files:** `frontend/src/lib/articles.ts`, `frontend/next.config.ts`
- **Current Behavior:** Articles were renamed to target higher search volume keywords, risking 404s for external links.
- **Expected Behavior:** Permanent 301 redirects from legacy URLs to `/articles/how-long-did-it-take-to-build-the-kaaba` and `/articles/when-did-islam-begin`.
- **Root Cause:** Direct slug change without web server or Next.js redirect mapping.
- **Implemented Solution:** Added permanent redirects (`statusCode: 301`) in `frontend/next.config.ts`.
- **Test Results:** HTTP check confirms 308/301 status redirecting immediately to new slugs.
- **Verification Status:** Verified & Fixed.

---

### ISSUE-05: AI Search Bot Discovery and Crawler Disallowance
- **Issue ID:** `ISSUE-05`
- **Severity:** High (AEO & GEO Discovery)
- **Affected URL:** `https://quranpilot.com/robots.txt`
- **Affected Source File:** `frontend/src/app/robots.ts`
- **Current Behavior:** Generic `robots.txt` lacked explicit directives for search citation bots.
- **Expected Behavior:** Explicit allowance for search/citation bots (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `Googlebot`, `Bingbot`), while keeping training scrapers configurable.
- **Root Cause:** Default Next.js robots configuration.
- **Implemented Solution:** Added explicit allow rules in `robots.ts` and separated training scrapers under `ALLOW_AI_TRAINING`.
- **Test Results:** Validated via `test-seo.cjs` robots parser.
- **Verification Status:** Verified & Fixed.

---

### ISSUE-06: Missing Dedicated Trust & E-E-A-T Pages
- **Issue ID:** `ISSUE-06`
- **Severity:** Medium (E-E-A-T and Search Authority)
- **Affected URLs:** `/privacy`, `/terms`, `/sources`
- **Affected Source Files:** `frontend/src/app/privacy/page.tsx`, `frontend/src/app/terms/page.tsx`, `frontend/src/app/sources/page.tsx`, `frontend/src/components/SiteFooter.tsx`
- **Current Behavior:** Privacy, terms, and detailed editorial/licensing policies were only briefly mentioned in `/about`.
- **Expected Behavior:** Standalone, server-rendered, crawlable pages with Schema.org `WebPage` markup and clear footer links.
- **Root Cause:** Initial platform MVP focused on Quran reading interfaces.
- **Implemented Solution:** Implemented dedicated `/privacy`, `/terms`, and `/sources` pages, and integrated them into `SiteFooter` and `core` sitemap.
- **Test Results:** TypeScript builds cleanly; URLs return HTTP 200 with complete metadata.
- **Verification Status:** Verified & Fixed.
