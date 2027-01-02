# Google Search Console Setup & Monitoring Guide — QuranPilot

This guide covers verifying `quranpilot.com` in Google Search Console, submitting the sitemap index, inspecting multilingual URLs, and monitoring indexing and Core Web Vitals.

---

## Built-In Verification Support in QuranPilot

QuranPilot supports **two** Google Search Console verification methods out of the box:

1. **DNS TXT Verification (Recommended — verifies the whole Domain property including all subdomains and protocols):**
   - Add the `google-site-verification=...` TXT record provided by Search Console to your DNS provider for `quranpilot.com`.
2. **HTML `<meta>` Tag Verification (URL-prefix property fallback):**
   - Set either:
     - **Admin Console:** `/admin/site-settings` → **Google Site Verification** (stored in DB, read by `fetchPublicSiteConfig()`), **OR**
     - **Environment Variable:** `GOOGLE_SITE_VERIFICATION=<token>` (or `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<token>`) in production `.env`.
   - `frontend/src/app/layout.tsx` automatically renders `<meta name="google-site-verification" content="..." />` in `<head>` on every page.
   - Bing Webmaster Tools is identically supported via `BING_SITE_VERIFICATION` / Admin → Site Settings.

---

## Step-by-Step Setup

### 1. Add Domain Property
1. Open [Google Search Console](https://search.google.com/search-console).
2. Click **Add property** → select **Domain** (left card) → enter `quranpilot.com` (no `https://`, no `www`).
3. Click **Continue**.

### 2. Verify DNS Ownership
1. Copy the TXT record string (`google-site-verification=...`).
2. In your DNS host (Cloudflare, Route 53, Namecheap, etc.), create a `TXT` record on `@` (`quranpilot.com`) with that exact value and TTL `Auto` / `300`.
3. Wait 2–10 minutes for DNS propagation (`dig TXT quranpilot.com +short`), then click **Verify** in Search Console.
4. *(Optional backup)* Also add `https://quranpilot.com/` as a URL-prefix property using the HTML `<meta>` tag token configured in `/admin/site-settings` or `GOOGLE_SITE_VERIFICATION`.

### 3. Submit `sitemap.xml`
1. In the left navigation, open **Indexing → Sitemaps**.
2. Under **Add a new sitemap**, enter:
   ```
   https://quranpilot.com/sitemap.xml
   ```
3. Click **Submit**.
4. Confirm Google discovers the sitemap index and its 16 child sitemaps under `/sitemaps/*.xml`:
   - `core.xml`, `surahs.xml`, `content.xml`, `locales.xml`
   - `ayahs-en-1..3.xml`, `ayahs-ur-1..3.xml`, `ayahs-ps-1..3.xml`, `ayahs-fa-1..3.xml`
5. Verify status shows **Success** with zero XML parsing or HTTP errors. *(Do not submit individual child sitemaps manually unless debugging a specific shard.)*

### 4. Inspect Homepage
1. Open **URL Inspection** at the top bar and test:
   - `https://quranpilot.com/`
   - `https://quranpilot.com/ur`
   - `https://quranpilot.com/ps`
   - `https://quranpilot.com/fa`
2. Click **Test Live URL** → **View Tested Page** → **HTML** and **Screenshot**.
3. Confirm:
   - HTTP `200 OK`
   - Google-selected canonical matches user-declared canonical (`self`)
   - Mobile usability passes with zero viewport/overflow errors
   - Visible Arabic, Urdu, Pashto, and Persian text renders cleanly in the initial HTML.

### 5. Inspect Representative Surah & Key URLs
Inspect one representative URL per template type:
- English Surah: `https://quranpilot.com/al-mulk` and `https://quranpilot.com/ya-sin`
- Urdu Surah: `https://quranpilot.com/ur/ya-sin`
- Pashto Surah: `https://quranpilot.com/ps/al-fatihah`
- Persian Surah: `https://quranpilot.com/fa/al-mulk`
- Featured Ayah: `https://quranpilot.com/al-baqarah/255` and `https://quranpilot.com/ur/al-baqarah/255`
- Translation Hub: `https://quranpilot.com/quran-pashto-translation` and `https://quranpilot.com/quran-urdu-translation`
- Learning / Tools: `https://quranpilot.com/tajweed`, `https://quranpilot.com/tools/zakat-calculator`, `https://quranpilot.com/tools/inheritance-calculator`
- Verify non-indexable route stays excluded: `https://quranpilot.com/al-baqarah?page=2` (`noindex, follow`) and `https://quranpilot.com/fr` (`X-Robots-Tag: noindex, follow`).

### 6. Check Page Indexing
1. Open **Indexing → Pages**.
2. Review **Why pages aren't indexed**:
   - Expected exclusions: `Excluded by 'noindex' tag` for `?page=2+`, `/search`, `/login`, `/bookmarks`, `/my-quran`, `/hifz`, non-featured `/ps/*/*` and `/fa/*/*` ayahs, and the 17 interface-only locale prefixes (`/fr`, `/tr`, etc.).
   - Expected redirects: `Page with redirect` for legacy `/surah/{n}`, `/{n}`, `www.quranpilot.com`, and `http://`.
   - Investigate immediately if any canonical English/Urdu/Pashto/Persian Surah or hub appears under **Server error (5xx)**, **Not found (404)**, **Duplicate without user-selected canonical**, or **Crawled - currently not indexed** in bulk.

### 7. Review Performance Queries & Prioritize Striking-Distance Pages (Positions 8–30)
1. Open **Performance → Search results** and enable all 4 metrics: **Clicks**, **Impressions**, **Average CTR**, and **Average position**.
2. Filter by **Country** (`Pakistan`, `Afghanistan`, `India`, `United Kingdom`, `United States`, `Saudi Arabia`, `UAE`, `Iran`) and **Page** (`/`, `/ur`, `/ps`, `/fa`, `/ash-shams`, `/al-ala`, `/al-baqarah`, `/al-isra`, `/al-kahf`, `/ar-rahman`, `/surahs-to-read-on-friday`, `/quran-pashto-translation`, `/quran-urdu-translation`, `/tools/`).
3. **Prioritization workflow for pages with impressions and average positions 8–30 (Page 2 / bottom of Page 1):**
   - Export **Queries** and **Pages** for the last 28–90 days.
   - Filter rows where `Impressions >= 5` and `Position` is between **8 and 30** (or high impressions with `0` clicks at position 30–60, such as the current baseline queries `al shams` [19 imp], `قرآن كريم` [12 imp], `reading quran online` [10 imp], `surathul ahla` [7 imp], `surah al baqarah` [5 imp], `al isra` [5 imp], `surah for friday` [4 imp], `سورة الرحمن` [4 imp]).
   - For each striking-distance page:
     1. **Check query-to-title alignment:** Does `<title>` and `<h1>` naturally include the exact recognized Surah spelling / translation language the user searched (e.g., `Ash-Shams / Al-Shams`, `Surah Al-Kahf ... Friday`)?
     2. **Check snippet / meta description CTR:** Does the meta description clearly state verse count, verified Arabic script, translation language, and audio availability?
     3. **Strengthen internal links:** Link to the striking-distance page from related high-authority hubs (homepage, `/surahs`, topic collections like `/surahs-to-read-on-friday`, Juz pages, and adjacent Surahs).
     4. **Verify SSR content depth & speed:** Confirm via URL Inspection → Tested Page HTML that Arabic text, translation, and verified Surah overview render in initial HTML with fast TTFB and zero layout shift.
     5. **Re-measure 21–28 days after deploying changes** before making further edits (avoid thrashing titles weekly).

### 8. Monitor Core Web Vitals
1. Open **Experience → Core Web Vitals** (both Mobile and Desktop).
2. Targets at the 75th percentile (CrUX field data):
   - **LCP:** `<= 2.5s`
   - **INP:** `<= 200ms`
   - **CLS:** `<= 0.1`
3. Cross-check regressions against `frontend/scripts/seo-lighthouse.mjs` and `frontend/scripts/test-seo-comprehensive.mjs`.

*(Current reported 3-month baseline supplied by site owner: **13 clicks, 472 impressions, 2.8% CTR, average position 50, 237 queries**. Local GSC API credentials were not configured in this environment, so no additional GSC figures were fabricated.)*
