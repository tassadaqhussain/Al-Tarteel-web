# 90-day organic growth plan (no ranking promises)

Baseline (Search Console, 6 months to 2026-12-18): ≈3,500 impressions on surah pages, 0 clicks, median position 60, 19 surah pages without impressions, 3 of 20 inspected URLs not indexed/unknown. Success metrics to track: indexed surah URLs (target: all 114 en, tracked via URL Inspection sample), surah-page impressions, clicks, and average position for the queries below.

## Days 0–14: ship and request indexing
- Merge and deploy this branch (titles, descriptions, aliases, audit tooling).
- In Search Console request indexing for `/al-fatihah`, `/an-naba`, `/at-tawbah`, the other zero-impression surahs and `/surahs` (daily quota applies). Re-submit `sitemap.xml`. Use IndexNow (`npm run indexnow:submit`) for Bing.
- Check production after deploy: `SEO_BASE_URL=https://quranpilot.com npm run seo:surah-audit` (expect 0 issues) and watch for the intermittent missing-head anomaly.
- Fix `/surahs` title/intro for "quran surah list / names" (529 impressions, pos 64).

## Days 15–45: authority and content
- Legitimate backlinks: list the app in Islamic/educational directories, submit to Muslim app roundups, contact madrasas, mosques, Urdu/Pashto education blogs and Quran-learning channels offering the Urdu/Pashto reader; publish one useful, citable resource (e.g. a surah-by-surah reading guide with sources). No purchased or exchanged links.
- Commission verified introductions for the next 10 most-searched surahs (al-kahf, al-mulk, yaseen, rahman, waqiah already exist; next: maryam, an-nisa, ash-shams, al-asr, al-falaq, al-maun, abasa, al-buruj, al-muzzammil, at-takathur) from cited scholarly sources; place them below the reader.
- Re-run inspection on the 20-URL sample; record index coverage.

## Days 46–75: measure and iterate
- Compare 28-day Search Console data against baseline per surah (the CSV's GSC columns), classify: positions 5–30 (optimise content and links), high impressions / low CTR (rewrite title/description), zero impressions (indexing/links).
- Add contextual links from article/learning-plan pages to the matching surah pages (descriptive anchors) where relevant.
- Mobile performance sprint: analyse the shared client chunk (`ANALYZE=true`), cut the inlined hydration payload, re-measure Lighthouse and (when available) CrUX.

## Days 76–90: expand carefully
- Extend verified introductions to further surahs as sourced content becomes available.
- If Urdu/Pashto pages show impressions, add localized internal links and verified localized content; otherwise do not add pages.
- Review the 90-day results; decide on tafsir / word-by-word only if licensed, verified data exists.

## Do not
Buy backlinks, mass-generate pages or spelling-variant landing pages, hide text, or publish unverified religious claims.
