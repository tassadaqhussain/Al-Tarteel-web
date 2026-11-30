# QuranPilot — Multilingual SEO & Hreflang Architecture Report

**Supported Locales:**
- English (`en`): Default, root prefix `/`
- Urdu (`ur`): Prefix `/ur/` (RTL)
- Pashto (`ps`): Prefix `/ps/` (RTL)
- Persian / Farsi (`fa`): Prefix `/fa/` (RTL)

---

## 1. Locale Routing & Directionality

### 1.1. Deterministic URL Routing
QuranPilot enforces deterministic URL prefixes for language versions. A URL prefix strictly defines the document language:
- `https://quranpilot.com/al-kahf` (English)
- `https://quranpilot.com/ur/al-kahf` (Urdu)
- `https://quranpilot.com/ps/al-kahf` (Pashto)
- `https://quranpilot.com/fa/al-kahf` (Persian)

Language is never swapped silently via cookies or client localStorage on canonical URLs, ensuring search crawlers always receive consistent HTML.

### 1.2. SSR HTML Attributes
In `frontend/src/app/layout.tsx`:
- Urdu, Pashto, and Persian render: `<html lang="{locale}" dir="rtl">`
- English renders: `<html lang="en" dir="ltr">`

---

## 2. Reciprocal Hreflang Architecture

### 2.1. Rule Specification
Every localized page outputs reciprocal hreflang tags matching the Google Search specifications:
1. Every version lists all available valid alternates plus itself.
2. `x-default` points to the default English URL.
3. Language variants that do not exist or are set to `noindex` are omitted from the alternate set.

### 2.2. Implementation Matrix

| Content Type | Available Locales | Reciprocal Set | x-default |
|---|---|---|---|
| **Homepage (`/`)** | `en`, `ur`, `ps`, `fa` | 4 locales + `x-default` | `https://quranpilot.com/` |
| **All 114 Surahs** | `en`, `ur`, `ps`, `fa` | 4 locales + `x-default` | `https://quranpilot.com/{surah}` |
| **Featured Ayahs (2:255, etc.)** | `en`, `ur`, `ps`, `fa` | 4 locales + `x-default` | `https://quranpilot.com/{surah}/{ayah}` |
| **Standard Ayahs (e.g. 12:24)** | `en`, `ur` | 2 locales (`en`, `ur`) + `x-default` | `https://quranpilot.com/{surah}/{ayah}` |
| **Juz Pages (`/juz/1`)** | `en`, `ur` | 2 locales (`en`, `ur`) + `x-default` | `https://quranpilot.com/juz/{n}` |
| **Topic Collections** | `en`, `ur` | 2 locales (`en`, `ur`) + `x-default` | `https://quranpilot.com/{topic}` |
| **Articles & Guides** | `en` only | No hreflang tags emitted | N/A |

---

## 3. Sitemap Multilingual Integration

XML sitemaps replicate the HTML `<head>` alternates using standard XML namespaces:
```xml
<url>
  <loc>https://quranpilot.com/al-fatihah</loc>
  <xhtml:link rel="alternate" hreflang="en" href="https://quranpilot.com/al-fatihah" />
  <xhtml:link rel="alternate" hreflang="ur" href="https://quranpilot.com/ur/al-fatihah" />
  <xhtml:link rel="alternate" hreflang="ps" href="https://quranpilot.com/ps/al-fatihah" />
  <xhtml:link rel="alternate" hreflang="fa" href="https://quranpilot.com/fa/al-fatihah" />
  <xhtml:link rel="alternate" hreflang="x-default" href="https://quranpilot.com/al-fatihah" />
</url>
```

---

## 4. Verification & Testing

Validated via `npm run check:hreflang`:
- 34 assertions checked across Surahs, Juz, Featured Ayahs, Non-Featured Ayahs, and Topics.
- Reciprocal match verified: 100% passed with zero circular or orphaned references.
