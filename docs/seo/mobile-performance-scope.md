# Mobile performance: scope and measurements (2026-12-21)

All numbers are lab measurements (Lighthouse 12.6.1, throttled mobile, one network location) from production unless stated. They are **not** real-user Core Web Vitals; CrUX/field data was not available.

## Where mobile time goes (`/ya-sin`, `/ur/ya-sin`)
| Item | Measurement | Notes |
|---|---|---|
| Script evaluation | 1.7–1.95 s main thread | dominant cost |
| Shared chunk `3794-*.js` | 245 KB, ≈1.0 s scripting | bundle analyzer: 99% `next` itself (app-router runtime); not app code, not reducible by us |
| `react-dom` chunk | 205 KB, 0.15–0.5 s | framework |
| Google tag | 0.4–0.5 s | already `lazyOnload`; counted only because Lighthouse waits for load |
| Style/layout | 0.47–1.1 s | DOM is only ≈1,300 elements, so `content-visibility` gave no measurable gain (tried and reverted) |
| HTML payload | ≈535 KB (≈460 KB median over 456 surah pages) | ≈240 KB of it is the inlined RSC "flight" data |
| Layout shift | CLS 0–0.022 | fine |

## What the flight data contains (`/ya-sin`, 25 ayahs)
- `initialAyahs` (props of the client `SurahAyahFeed`): ≈27.5 KB. By field: `textTajweed` 8.7 KB, `translations` 5.2 KB, `textIndopak` 2.0 KB, `textUthmani` 1.9 KB, `createdAt`+`updatedAt` 1.3 KB (never displayed).
- The rest is the server-component tree serialized a second time next to the HTML (links, class names, About section, related surahs, JSON-LD). This duplication is inherent to RSC.

## Candidate work, with realistic expected effect
| # | Change | Expected gain | Risk |
|---|---|---|---|
| 1 | Drop unused row fields (`createdAt`, `updatedAt`, `surahId`, …) before passing ayahs to the client | ≈1–2 KB; negligible | none |
| 2 | Send `textTajweed`/`textIndopak` only when the reader's script setting needs them (fetch on switch) | ≈10 KB of 240 KB flight (≈4%) | changes reader data flow; setting is client-side (zustand) so SSR cannot know it |
| 3 | Move below-the-fold server sections (About, related surahs, ayah index) behind lazy client-side hydration boundaries or `<Suspense>` streaming | small flight/hydration saving | must stay in initial HTML for crawlers; so only the *flight duplication* shrinks, not the HTML |
| 4 | Cut first-page ayah count for long surahs on mobile | lowers DOM and hydration | changes pagination/URL semantics and SEO text; not recommended without measuring |
| 5 | Re-measure with field data (CrUX via Search Console "Core Web Vitals" / PageSpeed Insights API) before further work | tells whether the lab gap is real for users | none |

## Recommendation
Items 1–3 together are unlikely to move mobile Lighthouse by more than a few points because the dominant cost is framework JavaScript that cannot be shrunk from app code. Do item 5 first: if real-user LCP/INP are already inside the "good" thresholds, further refactoring has poor value. If not, the structural option is a lighter reader shell (fewer client components per ayah, no per-word client state on first paint), which is a multi-day change affecting audio, word-by-word and bookmarks and needs its own test plan.
