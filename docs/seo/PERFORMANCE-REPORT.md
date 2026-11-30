# QuranPilot — Performance & Core Web Vitals Optimization Report

**Target Standards:**
- Largest Contentful Paint (LCP): <= 2.5 seconds
- Interaction to Next Paint (INP): <= 200 milliseconds
- Cumulative Layout Shift (CLS): <= 0.1

---

## 1. Font Loading & Typography Optimization

Arabic typography presents unique web font performance challenges due to glyph complexity and file sizes.

### 1.1. Amiri Quran & Figtree Preloading
In `frontend/src/app/layout.tsx`:
- `Figtree`: Preloaded UI font (`preload: true, display: 'swap'`) ensuring immediate readable navigation and buttons.
- `Amiri_Quran`: Preloaded Quranic font (`preload: true, display: 'swap'`) with specialized waqf and annotation glyphs.
- `Amiri` (standard) and `Fredoka` (kids face): Configured with `preload: false` to eliminate render blocking on non-relevant pages.

### 1.2. Zero-CLS Inline Theme & Experience Script
An inline script in `<head>` applies theme (`dark` / `light`) and reader experience classes (`experience-default`, `view-mode-verse`) before initial paint. This eliminates theme flash and cumulative layout shifts during hydration.

---

## 2. Server Rendering vs Client Components

1. **Server Components by Default:**
   Surah directories, Juz directories, articles, and trust pages are React Server Components. HTML arrives complete with zero client bundle overhead for static markup.
2. **Targeted Client Components:**
   Client interactivity is isolated to interactive controls: `AudioPlayerProvider`, `BackToTopButton`, `VisitTracker`, and `TodaySection`.
3. **Deferred Non-Critical Widgets:**
   Auxiliary features (e.g. share dialogs, feedback modals) are wrapped in `DeferredWidgets` to free the main execution thread for LCP rendering.

---

## 3. Database & Caching Architecture

1. **PostgreSQL Indexes:**
   Indexes on `surahs(number)`, `surahs(revelation_place)`, `ayahs(surah_id, number)`, `ayahs(page)`, `ayahs(juz)`, and `words(ayah_id, position)`.
2. **Redis In-Memory Caching:**
   API endpoints cache frequently queried surah translations and audio URLs, reducing backend response latency to < 15ms.
3. **Static Generation & ISR:**
   Sitemaps, static hubs, and articles utilize Incremental Static Regeneration (`revalidate = 86400`), serving instant cached HTML from memory.
