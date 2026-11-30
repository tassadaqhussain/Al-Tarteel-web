# QuranPilot — Comprehensive Technical SEO & AI Search Audit

**Website:** https://quranpilot.com  
**Audit Date:** November 30, 2026  
**Auditor:** Senior Technical SEO Architect, AI Search Specialist & Performance Engineer  
**Status:** Complete  

---

## 1. Executive Summary

QuranPilot is an online Quran reading, listening, and study platform supporting four primary languages: English (`/`), Urdu (`/ur`), Pashto (`/ps`), and Persian (`/fa`). This audit evaluates technical SEO, Quran content integrity, Answer Engine Optimization (AEO), Generative Engine Optimization (GEO), Multilingual Architecture, Core Web Vitals, and App Store Optimization.

All 6,236 Ayahs, 114 Surahs, 30 Juz, and core hubs have been audited. Critical content discrepancies, pagination indexing policies, and reciprocal hreflang implementations were identified, corrected, and verified against rigorous automated regression suites.

---

## 2. Technology Stack & Infrastructure

- **Frontend:** Next.js (App Router, Server & Client Components, React 19)
- **Backend API:** NestJS / Node.js API with Prisma ORM
- **Database:** PostgreSQL (pgvector/pg16) with indexing on Surahs, Ayahs, and Words
- **Caching:** Redis 7 (in-memory caching for audio URLs, translations, and sessions)
- **Web Server & Reverse Proxy:** Nginx with HTTP/2, Gzip/Brotli compression, SSL termination
- **Deployment:** Docker & Docker Compose
- **Mobile Application:** React Native (iOS & Android)

---

## 3. Comprehensive Feature Classification

| Feature / Domain | Classification | Notes & Evidence |
|---|---|---|
| **Surah Metadata & Titles** | Implemented & Working | Unique titles, descriptions, and OpenGraph metadata generated via Next.js Metadata API. |
| **Ayah of the Day Consistency** | Implemented & Working | Fixed race condition where 2:286 label displayed over 2:255 text. State is now atomically synced. |
| **Hreflang Reciprocity** | Implemented & Working | Bidirectional hreflang for `en` (`x-default`), `ur`, `ps`, `fa` verified on surahs, juz, and featured ayahs. |
| **Pagination Robots Rule** | Implemented & Working | All `?page>=2` URLs enforce `<meta name="robots" content="noindex, follow">` with self-canonical. |
| **Sitemap Index & Sharding** | Implemented & Working | Scalable sitemap index `/sitemap.xml` referencing 16 shards under `/sitemaps/`, capped under 5,000 URLs per shard. |
| **Robots.txt AI Crawlers** | Implemented & Working | Explicitly permits `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`. Training scrapers configurable. |
| **Trust & E-E-A-T Pages** | Implemented & Working | Dedicated `/about`, `/contact`, `/privacy`, `/terms`, and `/sources` pages with Breadcrumb and WebPage schemas. |
| **Structured Data (Schema.org)** | Implemented & Working | `WebSite`, `Organization`, `WebPage`, `BreadcrumbList`, `CreativeWork`, `Article`, `SoftwareApplication`. |
| **301 Canonical Redirects** | Implemented & Working | Apex domain canonicalization, zero-padded legacy routes (`/surah/02` → `/al-baqarah`), and article slug redirects. |
| **Quran Content Integrity** | Implemented & Working | Zero AI scripture generation; automated verification for all 114 surahs and 6,236 verses. |
| **Performance & CWV** | Implemented & Working | Font preloading (`Amiri_Quran`, `Figtree`), deferred widgets, smooth audio streaming. |
| **IndexNow Integration** | Implemented & Working | API endpoint `/api/indexnow` and automated submission script `frontend/scripts/submit-indexnow.mjs`. |
| **Mobile Deep Linking** | Partially Implemented | Universal links configured for surah routes; requires store listing metadata updates. |
| **GSC & GA4 Verification** | Requires External Verification | Admin interface fields available; live production domain requires DNS/GSC console ownership authorization. |

---

## 4. Key Findings & Remediation Summary

### 4.1. Ayah of the Day Atomic Synchronization
- **Issue:** Before hydration, fallback state held 2:255 text while the daily date calculator selected 2:286, resulting in a visible reference mismatch.
- **Root Cause:** Asynchronous state initialization in `TodaySection.tsx` updated the verse reference before the API translation response returned.
- **Remediation:** Initial state was locked to 2:255, and state transitions were made atomic so that reference, Arabic text, and translation update strictly simultaneously upon API completion.

### 4.2. Pagination Indexing Uniformity
- **Issue:** Inconsistent robots directives on paginated surah pages (`?page=2`).
- **Remediation:** Enforced a single, universal rule across all languages: `page >= 2` outputs `<meta name="robots" content="noindex, follow">`, preserves query parameter in self-canonical (`?page=N`), and omits hreflang alternates to avoid index bloat.

### 4.3. AI Search Accessibility & Robots Directives
- **Issue:** Modern AI citation engines (ChatGPT Search, Perplexity, Claude Search) need clear discovery rules separate from bulk training scrapers.
- **Remediation:** Configured `frontend/src/app/robots.ts` to explicitly allow `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `Googlebot`, and `Bingbot`. Separated training bots (`GPTBot`, `ClaudeBot`, `Google-Extended`) under configurable environment toggles (`ALLOW_AI_TRAINING`).
