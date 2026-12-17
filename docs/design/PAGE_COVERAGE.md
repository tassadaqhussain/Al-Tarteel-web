# Page coverage

Run: 17 December 2026, production build of branch `ui/ux-audit`, headless Chrome.

Legend: `[V]` automated checks run **and** screenshot reviewed by eye · `[x]` automated checks run, screenshots captured but not individually reviewed · `[B]` blocked, reason given.

Every non-blocked route was: loaded, screenshotted at 390 / 820 / 1440px, checked for console errors, scanned with axe (WCAG 2.2 AA rules) in light and dark, and crawled for internal links. "Overflow" is horizontal overflow measured at 19 sizes (320–2560px plus 844×390 and 932×430) on the baseline build, with the root `overflow-x: clip` disabled so it cannot hide failures.

Tablet screenshots were captured for every route; none are claimed as individually reviewed.

| Route | Status | Note | Desktop | Mobile | Overflow | RTL | axe light / dark |
|---|---|---|---|---|---|---|---|
| `/` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/surahs` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/al-fatihah` | [V] |  | reviewed | reviewed | pass | n/a | landmark-unique / landmark-unique |
| `/al-baqarah` | [x] |  | captured | captured | pass | n/a | landmark-unique / landmark-unique |
| `/al-fatihah/1` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/surah/1` | [x] | Redirects to `/al-fatihah` | captured | captured | pass | n/a | landmark-unique / landmark-unique |
| `/juz` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/juz/30` | [V] |  | reviewed | reviewed | pass | n/a | region / region |
| `/search` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/search?q=mercy` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/search?q=zzqqxxyy` | [V] |  | reviewed | captured | pass | n/a | clean / clean |
| `/reciters` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/reciters/mishary-rashid-alafasy` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/articles` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/articles/five-pillars-of-islam-explained` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/learning-plans` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/learning-plans/seven-days-al-fatihah` | [V] |  | reviewed | reviewed | pass | n/a | region / region |
| `/learning-plans/seven-days-al-fatihah/1` | [V] |  | reviewed | reviewed | pass | n/a | region, skip-link / region, skip-link |
| `/learning-plans/my-learning` | [V] |  | reviewed | captured | pass | n/a | clean / clean |
| `/tajweed` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/tajweed/ghunnah` | [V] |  | reviewed | captured | pass | n/a | clean / clean |
| `/hifz` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/hifz/1` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/reading-goal` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/quran-in-year` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/my-quran` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/bookmarks` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/profile` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/settings` | [V] |  | reviewed | reviewed | pass | n/a | region / region |
| `/4-quls` | [V] |  | reviewed | reviewed | pass | n/a | landmark-unique / landmark-unique |
| `/5-surahs` | [x] |  | captured | captured | pass | n/a | landmark-unique / landmark-unique |
| `/manzil` | [V] |  | reviewed | captured | pass | n/a | clean / clean |
| `/short-surahs-for-prayer` | [x] |  | captured | captured | pass | n/a | landmark-unique / landmark-unique |
| `/surahs-before-sleeping` | [x] |  | captured | captured | pass | n/a | clean / clean |
| `/surahs-of-virtue` | [x] |  | captured | captured | pass | n/a | clean / clean |
| `/surahs-to-read-on-friday` | [x] |  | captured | captured | pass | n/a | clean / clean |
| `/quran-english-translation` | [x] |  | captured | captured | pass | n/a | clean / clean |
| `/quran-urdu-translation` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/quran-pashto-translation` | [x] |  | captured | captured | pass | n/a | clean / clean |
| `/quran-persian-translation` | [x] |  | captured | captured | pass | n/a | clean / clean |
| `/quran-transliteration` | [V] |  | reviewed | captured | pass | n/a | clean / clean |
| `/tools` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/tools/zakat-calculator` | [V] |  | reviewed | reviewed | pass | n/a | landmark-unique / landmark-unique |
| `/tools/zakat-calculator/guide` | [V] |  | reviewed | captured | pass | n/a | clean / clean |
| `/tools/zakat-calculator/methodology` | [x] |  | captured | captured | pass | n/a | clean / clean |
| `/tools/inheritance-calculator` | [V] |  | reviewed | reviewed | pass | n/a | landmark-unique / landmark-unique |
| `/tools/inheritance-calculator/guide` | [x] |  | captured | captured | pass | n/a | clean / clean |
| `/tools/inheritance-calculator/methodology` | [x] |  | captured | captured | pass | n/a | clean / clean |
| `/about` | [V] |  | reviewed | captured | pass | n/a | clean / clean |
| `/contact` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/feedback` | [V] |  | reviewed | captured | pass | n/a | clean / clean |
| `/sources` | [V] |  | reviewed | captured | pass | n/a | clean / clean |
| `/privacy` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/terms` | [V] |  | reviewed | captured | pass | n/a | clean / clean |
| `/donate` | [B] | Returns 404 in the production build (see open items) | | | | | |
| `/donate/checkout` | [B] | Returns 404 in the production build (see open items) | | | | | |
| `/donate/success` | [B] | Returns 404 in the production build (see open items) | | | | | |
| `/login` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/register` | [V] |  | reviewed | captured | pass | n/a | clean / clean |
| `/forgot-password` | [V] |  | reviewed | captured | pass | n/a | clean / clean |
| `/reset-password` | [V] |  | reviewed | captured | pass | n/a | clean / clean |
| `/ur` | [V] |  | reviewed | reviewed | pass | yes | clean / clean |
| `/ur/about` | [V] |  | captured | reviewed | pass | yes | clean / clean |
| `/ur/contact` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/ur/search` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/ur/al-fatihah` | [V] |  | reviewed | reviewed | pass | yes | clean / clean |
| `/ur/al-fatihah/1` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/ur/4-quls` | [x] |  | captured | captured | pass | yes | landmark-unique / landmark-unique |
| `/ur/5-surahs` | [x] |  | captured | captured | pass | yes | landmark-unique / landmark-unique |
| `/ur/juz/30` | [x] |  | captured | captured | pass | yes | region / region |
| `/ur/manzil` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/ur/short-surahs-for-prayer` | [x] |  | captured | captured | pass | yes | landmark-unique / landmark-unique |
| `/ur/surahs-before-sleeping` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/ur/surahs-of-virtue` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/ur/surahs-to-read-on-friday` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/ps` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/ps/about` | [V] |  | reviewed | captured | pass | yes | clean / clean |
| `/ps/contact` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/ps/search` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/ps/al-fatihah` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/ps/al-fatihah/1` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/fa` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/fa/about` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/fa/contact` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/fa/search` | [V] |  | reviewed | captured | pass | yes | clean / clean |
| `/fa/al-fatihah` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/fa/al-fatihah/1` | [x] |  | captured | captured | pass | yes | clean / clean |
| `/this-page-does-not-exist` | [V] |  | reviewed | reviewed | pass | n/a | clean / clean |
| `/admin` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/campaigns` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/email` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/email/analytics` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/email/audience` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/email/automations` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/email/compose` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/email/history` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/email/settings` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/email/templates` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/email/templates/1` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/feedback` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/messages` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/reciters` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |
| `/admin/site-settings` | [B] | Requires sign-in; only the redirect to `/login` was verified | | | | | |

The `color-contrast` result on `/donate` in dark mode is a scan-timing artifact: the same page measures a dark header when rendered and inspected directly. The `skip-link` result on the lesson page was fixed after this run and re-checked.

## Resuming this work

Unchecked by this pass and the natural next items: signed-in screens, the admin panel, real iOS Safari and Android, screen-reader passes, and visual review of the `[x]` rows.
