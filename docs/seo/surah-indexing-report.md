# Surah indexing and ranking: root-cause report (2026-12-21)

Scope: all 114 surahs x 4 content locales (en, ur, ps, fa) = 456 URLs, audited on **production** (`https://quranpilot.com`) with `npm run seo:surah-audit` (plain GET, Googlebot user-agent, no JavaScript). Per-page rows: [`surah-audit-114.csv`](surah-audit-114.csv). Search data: Google Search Console via the OpenSEO connector (property `sc-domain:quranpilot.com`, 2026-06-18 → 2026-12-18) and URL Inspection on 20 URLs.

## Short answer
The surah pages are **not blocked, not duplicated and not technically broken**. Search Console shows them as indexed (with exceptions below) but ranking around position 50–70, so they get impressions and no clicks. The causes are, in order of weight:
1. **Authority and competition** (a young domain competing with Quran.com and similar sites for head terms such as "surah kahf"). This cannot be fixed in code.
2. **A coverage gap:** some surah URLs are not in Google's index at all (below).
3. **Weak differentiation:** 103 of 114 surah pages have no verified introduction or Q&A, and titles lacked the words searchers add ("arabic").
4. Heavy pages (≈460 KB HTML, poor mobile lab performance), which makes crawling and ranking slightly harder but is not a blocker.

## 1. Automated audit results (456 pages, production)
| Check | en | ur | ps | fa |
|---|---|---|---|---|
| HTTP 200 for Googlebot UA | 114/114 | 114/114 | 114/114 | 114/114 |
| In a sitemap | 114 | 114 | 114 | 114 |
| Self-referencing canonical | 114 | 114 | 114 | 114 |
| noindex (meta or `X-Robots-Tag`) | 0 | 0 | 0 | 0 |
| Exactly one `<h1>` | 114 | 114 | 114 | 114 |
| Correct `<html lang>` | en | ur | ps | fa |
| Duplicate titles | 0 | 0 | 0 | 0 |
| JSON-LD present and parseable | 114 | 114 | 114 | 114 |
| hreflang tags (median) | 5 | 5 | 5 | 5 |
| Quran text in initial HTML | yes (≥3 ayah blocks on every page 1) | yes | yes | yes |
| TTFB median / p95 (from the sandbox) | 289 / 393 ms | 272 / 397 | 270 / 409 | 286 / 401 |
| HTML size median / max | 465 / 676 KB | 463 / 652 | 460 / 648 | 460 / 648 |
| Crawl depth from home | 6 at depth 1, 108 at depth 2 | all 2 | all 2 | all 2 |

The only audit findings were two English titles longer than 72 characters (Ya-Sin, Al-Waqiah). Both are fixed in this change.

Caveats: TTFB is from one network location and not a real-user metric. In the **first** run, five English pages (Quraysh, Al-Kafirun, Al-Ikhlas, Al-Falaq, An-Nas) came back without `<title>`, description and canonical in `<head>`; ten further fetches of the same URLs (three of them in later full audits) were all correct, so this was intermittent and could not be reproduced. It is unexplained and worth watching (see the maintenance step in the 90-day plan); the likeliest suspects are a stale ISR entry or a cold render.

## 2. What Google reports (URL Inspection, 20 URLs)
| URL | Google status |
|---|---|
| /al-kahf, /al-mulk, /ar-rahman, /ya-sin, /al-baqarah, /al-waqiah, /an-nur, /al-ikhlas, /an-nas, /surahs | indexed, Google canonical = declared canonical |
| /ur/ya-sin, /ur/al-mulk, /ps/ya-sin, /fa/ya-sin | indexed, own canonical (not folded into English) |
| **/al-fatihah** | **Discovered – currently not indexed** (listed in the sitemap, linked from `/` and `/surahs`) |
| **/an-naba, /at-tawbah** | **URL is unknown to Google** |
| /ya-sin/1 | Discovered – currently not indexed |
| /al-baqarah/255 | indexed |
| www.quranpilot.com/al-baqarah | "Page with redirect" (expected: 301 to the apex) |

Search performance (6 months, query-level data, a lower bound because Google anonymises rare queries): **95 of 114** English surah pages have at least one impression; **19 have none** (al-fatihah, at-tawbah, ar-rad, an-nur, as-sajdah, sad, az-zumar, qaf, adh-dhariyat, al-qamar, al-jumuah, al-muddaththir, an-naba, al-mutaffifin, at-tariq, al-ghashiyah, al-fajr, al-bayyinah, an-nasr). Total ≈3,500 impressions and **0 clicks** across all surah pages; median average position 60 (best 36). Only one Urdu surah page and no Pashto/Persian page has an impression. The top pages are al-kahf (≥447 impressions, pos 53), al-mulk (≥257, pos 50), maryam, an-nisa, ash-shams, al-falaq.

Queries show what searchers type: "surah kahf" (84), "surah mulk" (90), "surah al kahf", "surah kahf **arabic**", "surah mulk **arabic**", "surah kahf **translation**". They usually drop "Al-" and add "arabic" or "translation".

## 3. Exclusion reasons checked
| Reason | Finding |
|---|---|
| Crawled – currently not indexed | not seen in the 20 inspected URLs; the full Coverage report is not available through the API, so it is **not verified** site-wide |
| Discovered – currently not indexed | **yes**: /al-fatihah, /ya-sin/1 (and earlier /ya-sin/9 "unknown") |
| URL unknown to Google | **yes**: /an-naba, /at-tawbah (the 19 surahs without impressions are the likely set) |
| Duplicate without user-selected canonical / Google chose different canonical | none in the sample; every inspected URL has Google canonical = user canonical |
| Blocked by robots.txt | none; robots.txt allows all surah paths |
| Excluded by noindex | none on surah pages (only `?page=2+` pagination and private routes carry noindex, by design) |
| Soft 404 / server error / redirect error | none observed in audit or inspection |
| Alternate page with proper canonical | only the www and http variants (301 to apex), which is correct |
| Page rendering failure | none observed (rich-result test passes for breadcrumbs) |
Inspection reads Google's stored index state; it does not re-crawl. Status was **not** inferred from HTTP codes.

## 4. Duplicate-URL inventory (production, curl)
| Variant | Result |
|---|---|
| `/36`, `/surah/36` | 301 → `/ya-sin` |
| `/yaseen`, `/yasin`, `/Ya-Sin`, `/ya-sin/`, `/ya-sin?page=1` | 308 → `/ya-sin` |
| `/ur/yaseen`, `/yaseen/1` | 308 → `/ur/ya-sin`, `/ya-sin/1` |
| `/fatiha`, `/rahman`, `/ar-rehman`, `/mulk` | 308 → canonical slug |
| `/ya-sin?utm_source=x` | 200 with canonical `/ya-sin` (query stripped by canonical) |
| `/surah/yaseen`, `/quran/36`, `/reader?surah=36`, `/surah-yaseen` | 404 (these patterns never existed; no duplicate content) |
Strongest URL per surah = the existing `/{slug}` (e.g. `/ya-sin`), which is what Google indexed. No consolidation was needed beyond extending the spelling aliases below. English `www` URLs still show impressions because Google has not yet dropped them; the 301s are in place.

## 5. Changes made (this PR)
- **Titles for all 114 surahs** now include the Arabic name and the intent searchers use: e.g. `Surah Al-Mulk (الملك) – Read Arabic, Listen & Translation | QuranPilot`, `Surah Yaseen (يس) – Read Full Arabic & Translation | QuranPilot`, `Surah Rahman (الرحمن) – Arabic, Audio & Translation | QuranPilot`, default `Surah X (عربي) – Arabic, Translation & Audio | QuranPilot`. Never longer than 72 characters; Arabic dropped if it would not fit. Titles use plain Arabic (no tashkeel) so they match what people type. Full list: [`surah-keyword-map.csv`](surah-keyword-map.csv).
- **Descriptions** include verse count, Arabic name, meaning and "Also spelled …" (up to 3 real transliteration variants from `src/lib/surah-meta.ts`).
- **On-page**: the English "About this Surah" section shows the Arabic name and "Also spelled …" (only on surahs that already have verified content).
- **Spelling aliases** (`SURAH_ALT_SPELLINGS`, 114 surahs): `/noor`, `/tabarak`, `/kausar`, `/zilzal` etc. now 308-redirect to the canonical page; ambiguous spellings are dropped automatically and none collides with an existing route. No new landing pages were created.
- New tooling: `npm run seo:surah-audit`, `npm run seo:keyword-map`.
- No Quran text, translation, transliteration or attribution was touched.

## 6. Not done and why
- The **admin "Surah Ranking" dashboard** (item 9) is not built: it needs a server-side Search Console integration with OAuth/service-account credentials that the app does not have. Until then the CSV from `seo:surah-audit` merged with a Search Console export (`SEO_GSC_FILES`) provides the same table (impressions, clicks, position, top query) without the date-range/country/device filters.
- **Verified introductions/Q&A for the other 103 surahs**: the repo has verified content for only 11 surahs (`src/content/surah-info`). Generating the rest would be unverified religious content, so it was not done. Needs source-backed content from a qualified editor.
- Previous-position and position-change columns need two dated exports; only one range was available.
- Mobile Core Web Vitals and the 460 KB HTML payload (half is inlined hydration data) are the main technical drag; see `07-performance.md`.
