# 02 – Route inventory (existing routes only)

## Public, indexable (in sitemaps)
| Group | Routes | Sitemap |
|---|---|---|
| Home | `/` | core (61 URLs total) |
| Hubs | `/surahs`, `/juz`, `/quran-{english,urdu,pashto,persian}-translation`, `/quran-transliteration`, `/articles`, `/learning-plans`, `/quran-in-year`, `/tajweed`, `/reciters` | core |
| Trust/legal | `/about`, `/contact`, `/sources`, `/privacy`, `/terms` | core |
| Tools | `/tools`, `/tools/{zakat,inheritance}-calculator` + `/guide`, `/methodology` | core |
| Juz | `/juz/1`–`/juz/30` | core |
| Tajweed | `/tajweed/{ghunnah,ikhfa,idgham,iqlab,qalqalah}` | core |
| Surahs | 114 × `/{slug}` (e.g. `/ya-sin`) | surahs (114) |
| Content | articles, curated lists (`/4-quls`, `/5-surahs`, `/short-surahs-for-prayer`, `/surahs-before-sleeping`, `/surahs-of-virtue`, `/surahs-to-read-on-friday`), reciters, learning plans | content (77) |
| Locales | `/ur`, `/ps`, `/fa` homes, about, contact, hubs, surahs, curated lists | locales (381) |
| Ayahs | `/{slug}/{n}`; per-locale policy in `lib/seo/ayah-policy.ts` | ayahs-en-1..3 (6,236), ayahs-ur-1..3, ayahs-ps-1..3 (11 each), ayahs-fa-1..3 (11 each) |

Total 13,185 URLs across 16 sitemaps.

## Public but noindex / excluded
`/search` (noindex, follow), `/donate*` (disallowed + noindex), `/feedback`.

## Private (noindex, not in sitemap)
`/login`, `/register`, `/forgot-password`, `/reset-password`, `/profile`, `/bookmarks`, `/settings`, `/my-quran`, `/reading-goal`, `/learning-plans/my-learning`, `/hifz` (user data), `/admin/**` (`noindex, nofollow`; authentication is enforced by the app/API, robots.txt is not used as access control).

## Redirects (existing)
`/surah` → `/surahs`; `/surah/{n}` → `/{slug}` (114, 301); two legacy article slugs; `?page=` normalization; `/juz/01` → `/juz/1`; canonical host and http/www handled in `proxy.ts`.

## Not present in the app (opportunities, not claimed anywhere)
Dedicated Tafsir pages, word-by-word pages, "Ayatul Kursi" landing page (the ayah `/al-baqarah/255` exists), 8-surahs list, prayer-learning section, Arabic (`/ar`) locale, per-reciter audio-sitemap, video content.
