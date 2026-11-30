# QuranPilot — Advanced SEO & AI Search Implementation Plan

This implementation plan details the architectural roadmap, phase-by-phase execution, and rollback strategies executed to optimize https://quranpilot.com.

---

## Phase 1: Core Quran Content Integrity & Verse Synchronization
- **Objectives:** Ensure 100% data fidelity between verse references, Arabic Uthmani text, translations, and audio.
- **Actions:**
  1. Fix `TodaySection.tsx` fallback state and race conditions.
  2. Implement `test-content-integrity.cjs` to validate all 114 Surahs and 6,236 Ayahs.
  3. Guarantee zero AI-generated scripture.
- **Rollback Plan:** Revert `TodaySection.tsx` to commit `5778f87` if API fetching fails, retaining static 2:255 default.

---

## Phase 2: Technical SEO, Canonicals, and 301 Redirects
- **Objectives:** Clean URL structure, eliminate duplicate indexing, and preserve backlink equity.
- **Actions:**
  1. Configure 301 redirects in `frontend/next.config.ts` for renamed articles:
     - `/articles/how-many-years-did-it-take-to-build` → `/articles/how-long-did-it-take-to-build-the-kaaba`
     - `/articles/when-was-islam-created-at-first` → `/articles/when-did-islam-begin`
  2. Add self-canonical tag to `/hifz` layout.
  3. Enforce `noindex, follow` on `?page>=2` across all Surah and Juz routes.
- **Rollback Plan:** Revert redirects in `next.config.ts` and restart container.

---

## Phase 3: Multilingual SEO, Hreflang, and Sitemaps Architecture
- **Objectives:** Establish reciprocal cross-language authority across English, Urdu, Pashto, and Persian.
- **Actions:**
  1. Audit and standardize `buildAlternates` across `seo.ts` and `sitemap-data.ts`.
  2. Implement reciprocal hreflang sets for 114 Surahs and featured Ayahs across all 4 locales.
  3. Restrict Juz and topic hreflang sets to locales where translated content exists (`en`, `ur`).
  4. Ensure all sitemaps remain below 5,000 URLs per shard with accurate ISO UTC `<lastmod>`.
- **Rollback Plan:** Fast rollback via git branch restore; sitemap is dynamically generated and reflects code changes immediately upon ISR expiration.

---

## Phase 4: AEO, GEO, AI Crawler Integration, and Trust Architecture
- **Objectives:** Maximize visibility in AI search engines (ChatGPT Search, Perplexity, Gemini, Claude Search).
- **Actions:**
  1. Update `robots.ts` with explicit permissions for `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`.
  2. Separate AI training scrapers (`GPTBot`, `ClaudeBot`, `Google-Extended`) under configurable environment controls.
  3. Publish `/llms.txt` with markdown index of canonical Quran resources.
  4. Create dedicated trust pages: `/privacy`, `/terms`, `/sources` (including editorial policy, scholarly review, and correction guidelines).
- **Rollback Plan:** Static pages can be unlinked from footer if adjustments are requested.

---

## Phase 5: Structured Data Expansion
- **Objectives:** Enhance rich snippet eligibility and machine readability.
- **Actions:**
  1. Integrate `SoftwareApplication` and `AudioObject` schemas in `layout.tsx` and `seo.ts`.
  2. Validate `Organization`, `WebSite`, `WebPage`, `BreadcrumbList`, and `Article` markup.
  3. Ensure zero fabricated review/rating markup.
- **Rollback Plan:** Remove `softwareApplicationJsonLd()` from `layout.tsx`.

---

## Phase 6: Automated Testing & Verification
- **Objectives:** Establish zero-regression automated safety in CI/CD.
- **Actions:**
  1. `test:seo-unit`: Validates surah pagination slices, canonical redirects, robots directives, and sitemap generation.
  2. `check:hreflang`: Validates 34 reciprocal hreflang assertions across all locales.
  3. `test:content-integrity`: Validates all 114 Surahs and 6,236 Ayahs.
  4. Compile audit reports into `docs/seo/`.
