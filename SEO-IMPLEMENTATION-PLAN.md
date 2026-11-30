# QuranPilot — SEO, AEO & AI Search Implementation Plan

**Scope:** Complete technical, architectural, and content integrity execution across all 10 project phases.  
**Objective:** Establish QuranPilot as an authoritative, trusted, accessible, multilingual Quran platform discoverable across Google, Bing, ChatGPT Search, Perplexity, and Gemini.

---

## Phase Breakdown & Execution Matrix

```
┌────────────────────────────────────────────────────────────────────────┐
│ Phase 1: Comprehensive Audit ───► Phase 2: Quran Content Integrity     │
│                                           │                            │
│                                           ▼                            │
│ Phase 3: Technical SEO ─────────► Phase 4: Search Architecture         │
│                                           │                            │
│                                           ▼                            │
│ Phase 5: Multilingual SEO ──────► Phase 6: AI Search (AEO / GEO)       │
│                                           │                            │
│                                           ▼                            │
│ Phase 7: Structured Data ───────► Phase 8: Core Web Vitals             │
│                                           │                            │
│                                           ▼                            │
│ Phase 9: Analytics & Monitoring ─► Phase 10: Automated CI/CD QA        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Comprehensive SEO Audit
- **Priority:** P0 (Completed)
- **Actions:**
  1. Full crawl of the route hierarchy (`/`, `/[slug]`, `/[slug]/[ayah]`, `/juz/[number]`, `/articles/*`, `/learning-plans/*`, `/tajweed/*`, `/4-quls`, `/manzil`, etc.).
  2. Audit HTTP status codes: ensure 200 on all canonicals, 301 on legacy redirects, 404 on malformed routes.
  3. Validate canonical tags, meta robots, and reciprocal hreflang alternate maps.
  4. Document all findings in `SEO-AUDIT.md`.

---

## Phase 2: Quran Content Integrity
- **Priority:** P0 (Completed & Ongoing Safeguard)
- **Guiding Principles:**
  - **Zero Tolerance for Content Hallucinations:** Never generate, alter, or synthesize Quran text using AI models.
  - **Canonical Data Sources:** All Arabic text must originate from verified Uthmani script databases; all translations must cite licensed, accredited translators (e.g. Saheeh International, Bayan-ul-Quran).
- **Key Tasks:**
  1. **Investigate and Fix Ayah of the Day Mismatch:**
     - Fixed race condition in `TodaySection.tsx` where fallback text (2:255) conflicted with dynamic `initialRef` (2:286).
     - Standardized fallback state to 2:255 atomically, ensuring perfect text-reference correspondence.
     - Changed "Read in context" button from generic `/al-baqarah` to deep-linked `getAyahPath(ayah.surah, ayah.ayah)`.
  2. **Automated Content Integrity Tests:**
     - Integrated `scripts/test-arabic-numerals.mjs`, `scripts/test-tajweed-integrity.mjs`, and `scripts/check-hreflang.cjs`.

---

## Phase 3: Technical SEO Implementation
- **Priority:** P0 (Completed)
- **Key Tasks:**
  1. **Next.js Metadata API:** Implemented dynamic `generateMetadata` across surahs, ayahs, juz, articles, topics, and landing hubs.
  2. **Canonical URL Management:** Every indexable page declares its self-canonical; parameter URLs (`?page>=2`) enforce `noindex, follow` with self-canonical.
  3. **Permanent 301 Redirects:** Configured in `frontend/next.config.ts`:
     - `/articles/how-many-years-did-it-take-to-build` → `/articles/how-long-did-it-take-to-build-the-kaaba`
     - `/articles/when-was-islam-created-at-first` → `/articles/when-did-islam-begin`
     - Numeric `/surah/{n}` → canonical `/{slug}`
  4. **Utility Page Directives:** Enforced `noindex, follow` on `/hifz`, `/reading-goal`, `/search`, `/feedback`, `/profile`, `/settings`. Added missing canonical to `/hifz`.

---

## Phase 4: Quran Search Architecture
- **Priority:** P1 (Completed)
- **Coverage:**
  - All 114 Surahs with unique localized titles, descriptions, and intro sections.
  - Individual Ayah deep-link routes (`/{slug}/{ayah}`) with localized headings, snippets, and reciprocal language links.
  - All 30 Juz hubs (`/juz/{n}`) with para meta, ayah coverage spans, and Urdu editions (`/ur/juz/{n}`).
  - Specialized topic hubs matching high-intent searches:
    - `/4-quls` (Surahs 109, 112, 113, 114)
    - `/surahs-to-read-on-friday` (Surah Al-Kahf)
    - `/surahs-before-sleeping` (Surahs Al-Mulk & As-Sajdah)
    - `/manzil` (Seven daily reading stages)
    - `/short-surahs-for-prayer` (11 short chapters for Salah)
  - Educational sections: `/tajweed` (6 core rules), `/learning-plans`, `/quran-in-year`.

---

## Phase 5: Multilingual SEO (en, ur, ps, fa)
- **Priority:** P0 (Completed)
- **Key Tasks:**
  1. **Reciprocal Hreflang Clusters:**
     - `en` → `https://quranpilot.com/<path>`
     - `ur` → `https://quranpilot.com/ur/<path>`
     - `ps` → `https://quranpilot.com/ps/<path>`
     - `fa` → `https://quranpilot.com/fa/<path>`
     - `x-default` → English URL
  2. **Selective Clustering for Ayahs:** Ayahs non-indexed in Pashto/Farsi are strictly restricted to `en` + `ur` + `x-default`, preventing 404 or noindex hreflang references.
  3. **Multilingual Sitemaps:** `<xhtml:link rel="alternate" ...>` added to `surahs.xml`, `locales.xml`, `ayahs-*.xml`, and `content.xml`.
  4. **RTL and Lang Attributes:** Root layout dynamically emits `<html lang="ur" dir="rtl">` based on route prefix.

---

## Phase 6: AI Search Optimization (AEO / GEO)
- **Priority:** P1 (Completed)
- **Key Tasks:**
  1. **Robots.txt Differentiation:** Explicitly allow verified AI search crawlers (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Bingbot`, `Googlebot`).
  2. **Experimental Discovery (`llms.txt`):** Created `frontend/public/llms.txt` providing structured, concise documentation of QuranPilot's resources and APIs for LLM answer engines.
  3. **Authoritative Citation Architecture:** Formatted Quran references with exact chapter/verse citations and Hadith references from *Sahih al-Bukhari* and *Sahih Muslim*.
  4. **Editorial Integrity:** Established dedicated `/about` and `/contact` hubs detailing content provenance, methodology, and mistake reporting.

---

## Phase 7: Structured Data (Schema.org)
- **Priority:** P1 (Completed)
- **Implemented Schemas:**
  - `WebSite` with `SearchAction` (Sitelinks search box)
  - `Organization` with logo, description, and social profile links
  - `SoftwareApplication` declaring QuranPilot as a free Educational PWA
  - `CreativeWork` & `Book` for Surahs and Ayahs
  - `BreadcrumbList` on all hierarchical paths
  - `FAQPage` on article and topic landing pages
  - `Article` on editorial guides with author and publisher credentials
  - `Course` & `CourseInstance` on `/learning-plans/*`
  - `AudioObject` for recitation playback

---

## Phase 8: Performance & Core Web Vitals
- **Priority:** P1 (Completed & Verified)
- **Optimizations:**
  - **LCP Target (≤ 2.2s):** Font optimization with `display: 'swap'`, `preload: true` on primary UI font (`Figtree`) and Quranic font (`Amiri_Quran`); deferred non-critical web fonts.
  - **CLS Target (0.00):** Fixed-dimension containers, skeleton loaders for dynamic components, reserved header and footer spaces.
  - **INP Target (≤ 150ms):** Throttled reading progress observers, lazy-loaded audio drawers, client-side state isolation via Zustand.
  - **SSR / ISR Strategy:** `revalidate = 3600` and `generateStaticParams` for instantaneous edge responses.

---

## Phase 9: Analytics, Monitoring & IndexNow
- **Priority:** P1 (Configured)
- **Integrations:**
  - Google Search Console verification tag support via admin site config.
  - Bing Webmaster Tools verification support (`msvalidate.01`).
  - IndexNow integration script (`scripts/submit-indexnow.mjs`) for instantaneous change notification to Bing, Yandex, and IndexNow engines.
  - Privacy-friendly analytics support (Plausible / Umami / GA4) configurable from the Admin dashboard.

---

## Phase 10: Automated SEO QA & Regression Suite
- **Priority:** P0 (Implemented)
- **CI/CD Integration Scripts:**
  - `npm run check:hreflang`: Verifies reciprocal hreflang sets, sitemap consistency, and noindex boundaries.
  - `npm run test:tajweed`: Validates Tajweed rule metadata and audio integrity.
  - `npm run test:ayah-preview`: Validates ayah text and translation snippet formatting.
  - `node scripts/test-seo.cjs`: Validates pagination ranges, canonical URL consistency, and XML sitemaps.
  - `tsc --noEmit`: Verifies 100% type safety across all SEO components.
