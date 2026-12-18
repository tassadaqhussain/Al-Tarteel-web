# Arabic typography and Quran text

## Text integrity

`npm run test:quran-text -- <app url>` fetches all 311 server-rendered page slices and compares each ayah's Arabic text with `textUthmani` from the API (whitespace ignored, every letter and diacritic compared).

**Result on this branch: 6,236 of 6,236 ayahs match, 114 of 114 surahs, 0 differences.** Takes about 20 seconds.

This verifies the default Uthmani rendering against the application's own data source. It is not a scholarly review of that source, and it does not compare the IndoPak or Tajweed renderings.

No Quranic text, translation, numbering or data was modified by this work.

## Rendering findings

| Check | Before | After |
|---|---|---|
| Letter-spacing on Arabic-script interface text (ar, ur, ps, fa) | Present on most localized pages (up to 1.92px, and -0.75px on headings) | None on the 13 pages re-scanned |
| Vertically clipped Arabic-script text in `overflow: hidden` boxes | Truncated Urdu labels (e.g. 23px in a 16px box) | None on the pages re-scanned |
| Quran text itself: letter-spacing | None | None |
| `lang` / `dir` on ur, ps, fa routes | Correct | Correct |

## Not covered

Glyph-by-glyph review of waqf signs, sajdah and rub-el-hizb markers, Mushaf page layout against a printed Mushaf, and rendering on Windows or Android font stacks. These need a human reader.
