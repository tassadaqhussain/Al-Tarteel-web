# QuranPilot Keyword-to-Page Mapping

**Target Regions:** Worldwide, with initial priority on Pakistan, Afghanistan, and Urdu/Pashto/Persian-speaking audiences.  
**Policy:** Map each priority search intent to its strongest existing canonical URL. Avoid creating thin duplicate pages for minor keyword variants (per `docs/SEO_INSTRUCTIONS.md` §9).

---

## 1. Priority Keyword-to-URL Map

| # | Priority Topic / Search Intent | Target Locale / Region | Best Existing Canonical URL | Current Title / Content Fit | Action / Recommendation |
| --- | --- | --- | --- | --- | --- |
| 1 | **Quran with Pashto translation** (`قرآن پښتو ژباړه`, `Quran Pashto`) | English-script & Pashto (Afghanistan, KPK Pakistan) | `/quran-pashto-translation` (English URL hub) & `/ps` (Pure Pashto hub) | `/quran-pashto-translation` targets English-script queries + links all 114 `/ps/{slug}` chapters; `/ps` serves pure Pashto RTL queries with localized Verse of the Day & 114-surah index | **Optimized:** Updated `/quran-pashto-translation` title to bilingual `Quran Pashto Translation (قرآن پښتو ژباړه)` and surfaced Pashto translation intent in `/ps` hero eyebrow |
| 2 | **Quran with Urdu translation** (`قرآن اردو ترجمہ`, `Quran Urdu tarjuma`) | English-script & Urdu (Pakistan, India, diaspora) | `/quran-urdu-translation` (English URL hub) & `/ur` (Pure Urdu hub) | `/quran-urdu-translation` indexes all 114 Urdu surahs for Latin-script searches; `/ur` serves full RTL Urdu homepage + 30 Juz + localized topics | **Optimized:** Surfaced `قرآن مجید اردو ترجمہ کے ساتھ` visibly in `/ur` hero above the fold |
| 3 | **Quran word by word Urdu** (`قرآن لفظ بہ لفظ اردو`) | Urdu / Pakistan | `/ur` & `/ur/{surah-slug}` (e.g. `/ur/al-fatihah`, `/ur/al-baqarah`) + `/quran-urdu-translation` | Every Surah reader includes interactive verified word-by-word meanings with Urdu (`ur`) locale (`WORD_BY_WORD_LOCALES` defaults to `ur`) | **Use existing URLs:** Avoid thin duplicate WBW stub pages; highlight word-by-word Urdu clearly on `/quran-urdu-translation` & `/ur` prose |
| 4 | **Quran word by word Pashto** | Pashto / Afghanistan & Pakistan | `/ps` & `/ps/{surah-slug}` + `/quran-pashto-translation` | Note: Verified word-by-word dataset currently supports `en, ur, bn, id, tr, fa, hi` (`settingsStore.ts` `WORD_BY_WORD_LOCALES`); Pashto currently has full verse-level translation (`ps-zakaria-abulsalam-118`, Rowwad) and Pashto translation audio | **Accuracy Guardrail:** Do NOT claim Pashto word-by-word dataset exists until verified Pashto WBW data is imported; map Pashto verse translation queries to `/quran-pashto-translation` and `/ps` |
| 5 | **Read Quran online** | Global English | `/` (Homepage) & `/surahs` (114-Surah Directory) | `/` targets `QuranPilot – Read Quran Online with Translation & Audio`; `/surahs` provides full 114-chapter filterable directory | **Optimized:** Updated `/` meta description to include verse-by-verse audio, word-by-word meanings, and EN/UR/PS/FA translations |
| 6 | **Quran audio recitation** | Global | `/reciters` & `/reciters/{slug}` (8 verified reciters) | `/reciters` directory + dedicated SSG `ProfilePage` + `AudioObject` pages for Mishary Alafasy, Abdul Basit, Al-Sudais, Al-Husary, El-Minshawi, Al-Dosari, Al-Muaiqly, Al-Ghamdi | **Already Strong:** Preserve existing URLs and `ProfilePage` + `AudioObject` JSON-LD |
| 7 | **Surah Yaseen Urdu translation** (`سورہ یٰسین اردو ترجمہ`) | Pakistan / Urdu | `/ur/ya-sin` | Dedicated RTL Urdu Surah page with `popularSurahSeoOverride` (`سورہ یٰسین اردو ترجمہ کے ساتھ – تلاوت اور آڈیو`), Uthmani Arabic, Bayan-ul-Quran Urdu translation, audio, and reciprocal `hreflang` to `/ya-sin`, `/ps/ya-sin`, `/fa/ya-sin` | **Already Strong:** Verify indexing in Search Console |
| 8 | **Surah Al-Mulk with translation** | Global EN / UR / PS / FA | `/al-mulk` (`/ur/al-mulk`, `/ps/al-mulk`, `/fa/al-mulk`) | Dedicated Surah page with custom override (`Surah Al-Mulk (الملك) – Read Arabic, Listen & Translation`), 30 verses SSR, audio, plus linked from `/surahs-before-sleeping` | **Already Strong:** Verify indexing in Search Console |
| 9 | **Quran memorization practice** (`Hifz`) | Global | `/hifz` (interactive tool, currently `noindex`) & `/learning-plans` (indexable study plans) | `/hifz` is a client-side speech/typing practice app (`noIndex: true`); `/learning-plans` and `/learning-plans/{slug}` provide indexable structured plans | **Growth Opportunity:** Keep `/hifz` `noindex` while client-only, or create a substantive SSR editorial Hifz guide under `/articles/` linking to `/hifz` once scholar-reviewed |
| 10 | **Tajweed lessons for beginners** | Global | `/tajweed` & `/tajweed/{slug}` (`ghunnah`, `ikhfa`, `idgham`, `iqlab`, `qalqalah`, `madd`) | Full SSR Tajweed index + 6 lesson pages with verified Quran.com Tajweed markings, interactive practice, breadcrumbs, and `Article` JSON-LD | **Already Strong:** Ensure internal links from homepage Guided Learning and Surah pages stay intact |
| 11 | **IndoPak Quran online** (`15-line IndoPak mushaf`) | Pakistan, India, South Asia | `/surahs`, `/ur`, & any `/[slug]` reader (IndoPak script toggle in Display settings; imported via `backend/prisma/import-indopak.ts`) | Reader supports `uthmani`, `indopak`, and `simple` script modes; `/sources` documents IndoPak script support | **Growth Opportunity:** Only create a dedicated `/indopak-quran` hub if it renders real IndoPak-script SSR previews (not a duplicate English surah list) |
| 12 | **Zakat calculator** | Global / Pakistan / UK / US | `/tools/zakat-calculator` (+ `/guide`, `/methodology`) | Full SSR calculator with live gold/silver nisab API (`/api/tools/metal-prices`), verified Quran verse (`2:43`), `WebApplication` JSON-LD, guide & methodology pages | **Already Strong:** Included in `/sitemaps/core.xml` with real `TOOLS_MODIFIED` `<lastmod>` |
| 13 | **Islamic inheritance calculator** (`Mirath / Faraid`) | Global / Pakistan / Afghanistan | `/tools/inheritance-calculator` (+ `/guide`, `/methodology`) | Full SSR Faraid calculator with `awl`/`radd` handling, verified Quran verses, `WebApplication` JSON-LD, guide & methodology pages | **Already Strong:** Included in `/sitemaps/core.xml` with real `TOOLS_MODIFIED` `<lastmod>` |
| 14 | **Surah Al-Shams / Ash-Shams** (`al shams`: 19 GSC imp, 0 clicks) | Global EN / UR / PS / FA | `/ash-shams` (with 301 from `/al-shams`) | Dedicated Surah 91 page with custom bilingual title `Surah Ash-Shams / Al-Shams (91, الشمس)`, verified 4-locale intro, Uthmani Arabic, translations, and audio | **Optimized:** Added `Al-Shams` alt spelling + 301 alias, custom 4-locale SEO override, and curated 4-locale intro |
| 15 | **Surah Al-Baqarah** (`surah al baqarah`: 5 GSC imp, 0 clicks) | Global EN / UR / PS / FA | `/al-baqarah` (+ `/al-baqarah/255` Ayatul Kursi) | Full 286-verse chapter with `al-baqarah.json` scholarly info, Ayatul Kursi link, audio, and 4-locale overrides | **Optimized:** Added custom 4-locale SEO overrides highlighting 286 verses & Ayatul Kursi (2:255) |
| 16 | **Surah for Friday** (`surah for friday`: 4 GSC imp, 0 clicks) | Global EN / UR | `/surahs-to-read-on-friday` & `/al-kahf` | Dedicated Friday collection page + Surah Al-Kahf (18) full chapter page | **Optimized:** Updated `/al-kahf` title/desc to surface `(18, الكهف)` & Friday reading naturally |
| 17 | **Surah Al-A'la / Al-Isra / Ar-Rahman** (`surathul ahla` 7 imp, `al isra` 5 imp, `سورة الرحمن` 4 imp) | Global EN / UR / PS / FA | `/al-ala`, `/al-isra`, `/ar-rahman` | Dedicated chapter pages with Uthmani Arabic, translations, audio, breadcrumbs, and prev/next navigation | **Optimized:** Added 4-locale SEO overrides for 17, 55, 87 and curated 4-locale intros for 17 & 87 |
| 18 | **Quran with Persian translation** (`قرآن با ترجمه فارسی`: 1 GSC imp, 1 click) | Persian (Iran, Afghanistan, diaspora) | `/fa` & `/quran-persian-translation` | Full RTL Persian hub + 114 `/fa/{slug}` Surah pages + English-script Persian hub | **Optimized:** Surfaced `قرآن کریم با ترجمه فارسی` above the fold in `/fa` hero |
| 19 | **Surah Yasin audio translation** | Global EN / UR / PS / FA | `/ya-sin` (`/ur/ya-sin`, `/ps/ya-sin`, `/fa/ya-sin`) | Dedicated Surah 36 page with `Surah Yaseen (يس) – Read Online, Listen & Translation`, 83 verses SSR, audio, and localized variants | **Already Strong:** Verified HTTP 200 SSR & reciprocal hreflang |

---

## 2. Supporting High-Intent Collection & Hub URLs

- **4 Quls:** `/4-quls` & `/ur/4-quls`
- **5 Surahs (Panj Surah):** `/5-surahs` & `/ur/5-surahs`
- **Friday Reading (Surah Al-Kahf):** `/surahs-to-read-on-friday` & `/ur/surahs-to-read-on-friday`
- **Before Sleeping (Al-Mulk & As-Sajdah):** `/surahs-before-sleeping` & `/ur/surahs-before-sleeping`
- **Short Surahs for Prayer (Salah):** `/short-surahs-for-prayer` & `/ur/short-surahs-for-prayer`
- **Manzil (7 Stages):** `/manzil` & `/ur/manzil`
- **30 Juz (Para):** `/juz`, `/juz/1`..`/juz/30`, and `/ur/juz/1`..`/ur/juz/30`
- **Quran Transliteration:** `/quran-transliteration`
- **Persian Translation Hub:** `/quran-persian-translation` & `/fa`
- **Quran in a Year:** `/quran-in-year`
- **Articles:** `/articles` & `/articles/{slug}`
