# QuranPilot — Technical SEO Audit & Verification Report

**URL:** https://quranpilot.com  
**Audit Scope:** Technical SEO, Crawlability, Indexation, Redirects, and Canonicalization  

---

## 1. URL Architecture & Canonicalization

### 1.1. Apex Domain & Protocol Enforcement
All traffic is enforced to HTTPS and the apex domain (`https://quranpilot.com`). Requests to `http://` or `https://www.quranpilot.com` receive an immediate single-hop 301/308 redirect to the secure apex equivalent without redirect chaining.

### 1.2. Trailing Slash Consistency
Next.js is configured with `trailingSlash: false`. Internal links, sitemaps, and canonical tags consistently omit trailing slashes (except the root domain `/`).

### 1.3. Query Parameter Handling & Pagination
- The canonical tag on `?page=N` URLs reflects the exact page (`https://quranpilot.com/al-baqarah?page=2`).
- To prevent thin-content duplicate indexing while preserving crawl pathways to later verses, all `?page>=2` URLs render:
  ```html
  <meta name="robots" content="noindex, follow" />
  ```
- Sitemaps strictly index page 1, while page 1 links to subsequent pages via standard crawlable `<a href="...">` pagination buttons.

---

## 2. Server-Side Rendering (SSR) & Initial Response

All core Quranic content—including Surah metadata, Arabic Uthmani text, translations, transliterations, and breadcrumbs—is rendered server-side in the initial HTML response. Search engine crawlers (Googlebot, Bingbot, PerplexityBot) do not require client-side JavaScript execution to read and index Quranic verses.

---

## 3. Metadata Generation & Heading Hierarchy

### 3.1. Title & Meta Description Architecture
- Titles are generated dynamically using Next.js Metadata API:
  - English: `Surah {Name} ({Arabic}) – Translation, Transliteration & Audio | QuranPilot`
  - Urdu: `سورہ {Name} اردو ترجمہ اور تلاوت کے ساتھ | QuranPilot`
  - Pashto: `د سورت {Name} پښتو ژباړه او تلاوت | QuranPilot`
  - Persian: `سوره {Name} با ترجمه فارسی و صوت | QuranPilot`
- Every page contains exactly one `<h1>` heading matching the intent and primary search keyword of the page.

### 3.2. Open Graph & Social Sharing
Every public page outputs validated Open Graph and Twitter Card tags:
- `og:site_name`: `QuranPilot`
- `og:type`: `website` (or `article` for articles and reading plans)
- `og:image`: Dynamic 1200x630 branded preview cards with high-contrast typography.
- `twitter:card`: `summary_large_image`

---

## 4. Redirect Management & 404 Resilience

### 4.1. Permanent 301 Redirects
Configured in `frontend/next.config.ts`:
- `/articles/how-many-years-did-it-take-to-build` → `/articles/how-long-did-it-take-to-build-the-kaaba` (301)
- `/articles/when-was-islam-created-at-first` → `/articles/when-did-islam-begin` (301)
- Legacy zero-padded numeric paths: `/surah/02` → `/al-baqarah` (301)

### 4.2. Soft 404 Prevention
Invalid surah IDs (e.g. `/surah/0`, `/surah/115`, `/juz/31`, `/al-baqarah/999`) return true HTTP 404 responses with a server-rendered `not-found.tsx` component, preventing soft 404 indexing.
