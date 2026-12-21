# Competitor review (public pages, 2026-12-21)

Method: one public fetch of each site's Surah Ya-Sin page with a Googlebot user-agent, comparing title, description, H1, canonical, JSON-LD and page size. **Only pages that answered are analysed**; myislam.org and hamariweb.com returned a Cloudflare "Just a moment" challenge (403) and quran411.com did not respond, so nothing is claimed about them. No competitor text, translation or design was copied. Rankings of these sites were not measured.

| | Quran.com `/ya-sin` | IslamicFinder (redirected to `/quran/surah-al-faatiha/1/`) | QuranPilot `/ya-sin` |
|---|---|---|---|
| Title | "Surah Ya-Sin — Full Surah, Read, Listen and Study - Quran.com" | "Recite Surah Fatiha, Ayat 1 [1:1] - Al Quran \| IslamicFinder" (this fetch landed on a different page) | "Surah Yaseen (يس) – Read Full Arabic & Translation \| QuranPilot" (after this change) |
| Description | states verse count, "translation, tafsir and word-by-word meaning" | none found | verse count, Arabic name, alternate spellings |
| Canonical | named slug (`/ya-sin`) | not found in head | named slug |
| JSON-LD | Book, Chapter, BreadcrumbList, WebPage, WebSite, SearchAction, Organization | BreadcrumbList only | Book, CreativeWork, BreadcrumbList, FAQPage, WebPage, WebSite, SoftwareApplication, Organization |
| hreflang | none seen | present (8) | present (5) on QuranPilot |
| HTML size | ≈521 KB | ≈304 KB | ≈535 KB |
| Quran text in HTML | yes | yes | yes |

Observations that matter for QuranPilot:
- Quran.com ranks for head terms on authority and breadth (tafsir, word-by-word, 100+ translations). Competing on "surah yasin" head terms with equal content is unrealistic in 90 days.
- Their title leads with the Latin name and the actions "Read, Listen and Study"; ours now leads with the name plus Arabic and intent words.
- Quran.com declares `Chapter`/`Book` structured data; QuranPilot already has `Book` and `CreativeWork`.
- QuranPilot genuinely differs by offering **Urdu, Pashto and Persian** surah pages with their own indexed URLs (verified indexed for ya-sin and al-mulk), plus learning plans and Tajweed pages. This is the most defensible opportunity: localized queries have far fewer strong results. Do not assume that; check each query's results in Search Console and in an incognito search before investing.
- Gaps vs Quran.com: no tafsir, no word-by-word pages, 11 of 114 surahs with a verified introduction, heavier mobile experience.
- Performance of competitor pages was not measured.
