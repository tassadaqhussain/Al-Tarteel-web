# Surah ranking strategy

Evidence base: `surah-indexing-report.md` and `surah-keyword-map.csv`. No search volumes or difficulty scores are used because none were measured; Search Console impressions are the only demand signal. Nothing here guarantees rankings.

## Principles
1. One canonical page per surah (`/{slug}`); spellings are handled by redirects and by natural mention in the title, description and the About section, never by extra pages.
2. Match intent words observed in real queries: "arabic", "translation", "audio/listen", "full".
3. Differentiate where the site is genuinely different: Urdu / Pashto / Persian pages, ayah-by-ayah pages, learning plans.
4. Never alter Quran text or invent religious content (SEO_INSTRUCTIONS §4).

## Priorities
| # | Action | Type | Evidence |
|---|---|---|---|
| 1 | Request indexing in Search Console for `/al-fatihah`, `/an-naba`, `/at-tawbah`, `/ya-sin/1` and the other 19 zero-impression surahs, then re-inspect after 7–14 days | manual | URL Inspection: discovered/unknown |
| 2 | Deploy the new titles/descriptions/aliases; re-measure after 4–6 weeks (titles take time to be re-crawled) | done in code | queries contain "arabic"/"translation" |
| 3 | Backlinks from real Muslim education, mosque, madrasa, Urdu/Pashto community and app-directory sites (earned, not bought) | off-site | zero authority is the main cause |
| 4 | Verified introductions for the 103 surahs without them, written from cited sources by a qualified editor; keep below the reader | content | pages have no unique text beyond the Quran |
| 5 | Push the Urdu/Pashto surah pages (own titles/descriptions exist) with Urdu-language community links | multilingual | only 1 ur and 0 ps/fa page has impressions |
| 6 | Reduce page payload and mobile TBT (see performance doc) | technical | 460 KB HTML, mobile Lighthouse 64–82 |
| 7 | Watch the intermittent "head missing" anomaly on the five short surahs; add an uptime check that fetches them with a bot UA | monitoring | seen once in 4 audits |

## Query opportunities from the data (positions as reported by Search Console)
- Positions 36–50 with demand: `surah al kahf`, `surah kahf arabic`, `surah mulk arabic` (38.8), `al mulk`, `quran al kahf`: the new Arabic-intent titles target exactly these.
- Page `/surahs` has 529 impressions (pos 64) for "quran surah list / names / chapters": improve its title and intro (see plan).
- Ayah-level: `/al-baqarah/255` is indexed; most other ayah pages are not. Do not expand ayah indexing until surah pages have clicks.
- High impressions, zero clicks: al-kahf, al-mulk, maryam, an-nisa, ash-shams, al-falaq (all page 4–6 positions, so CTR cannot move before ranking does).
