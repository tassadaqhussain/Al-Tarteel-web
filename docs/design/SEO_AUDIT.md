# SEO audit (read-only)

Per `CLAUDE.md` and `docs/SEO_INSTRUCTIONS.md`, SEO work defaults to audit only. **No titles, descriptions, canonicals, structured data or sitemaps were changed.**

Server HTML of 78 public routes from the production build; 63 indexable, 15 noindex.

| Check (indexable pages) | Result |
|---|---|
| Missing title | 0 |
| Missing meta description | 0 |
| Missing canonical | 0 |
| Missing `og:image` | 0 |
| No JSON-LD | 0 |
| Duplicate titles | 0 |
| Duplicate descriptions | 0 |
| Titles over 65 characters | 23 |
| Descriptions over 165 characters | 16 |

## Recommended, awaiting approval

Shorten these titles (likely to be truncated in results):

- `/al-fatihah/1 (76)`
- `/juz/30 (68)`
- `/reciters/mishary-rashid-alafasy (81)`
- `/learning-plans/seven-days-al-fatihah (93)`
- `/4-quls (95)`
- `/manzil (72)`
- `/short-surahs-for-prayer (83)`
- `/5-surahs (80)`
- `/surahs-before-sleeping (86)`
- `/quran-english-translation (67)`
- `/surahs-of-virtue (127)`
- `/surahs-to-read-on-friday (80)`
- `/quran-transliteration (73)`
- `/tools/inheritance-calculator (68)`
- `/tools/inheritance-calculator/guide (68)`
- `/sources (72)`
- `/ur (66)`
- `/ur/about (66)`
- `/ur/4-quls (84)`
- `/ur/5-surahs (85)`
- `/ur/short-surahs-for-prayer (77)`
- `/ur/surahs-before-sleeping (85)`
- `/ur/surahs-of-virtue (109)`

Shorten these descriptions:

- `/reciters (170)`
- `/juz/30 (181)`
- `/reciters/mishary-rashid-alafasy (166)`
- `/short-surahs-for-prayer (179)`
- `/surahs-before-sleeping (177)`
- `/surahs-of-virtue (205)`
- `/quran-transliteration (168)`
- `/tools/zakat-calculator/guide (182)`
- `/tools/zakat-calculator (181)`
- `/tools (166)`
- `/tools/zakat-calculator/methodology (176)`
- `/tools/inheritance-calculator (189)`
- `/tools/inheritance-calculator/guide (175)`
- `/ur/short-surahs-for-prayer (167)`
- `/ur/surahs-before-sleeping (173)`
- `/ur/surahs-of-virtue (177)`

## Side effects of UI fixes

- Five localized URLs that returned 404 now render the shared page. They are served as rewrites, so the existing rule sends `X-Robots-Tag: noindex, follow`.
- Privacy, Terms and Sources now have one `<h1>` in the HTML instead of two.
