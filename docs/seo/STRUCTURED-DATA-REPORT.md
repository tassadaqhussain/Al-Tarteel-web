# QuranPilot — Structured Data & Schema.org Implementation Report

**Standards:** Schema.org JSON-LD  
**Specification:** Google Search Central Structured Data Guidelines  

---

## 1. Implemented Schema.org Entities

| Entity Type | Location / Scope | Description |
|---|---|---|
| **WebSite** | Root Layout (`layout.tsx`) | Represents `QuranPilot` with `potentialAction: SearchAction` for sitelinks search box. |
| **Organization** | Root Layout (`layout.tsx`) | Represents the QuranPilot organization, logo, URL, and contact points. |
| **SoftwareApplication** | Root Layout (`layout.tsx`) | Describes the web/mobile Quran reader application, operating systems, and features. |
| **WebPage** | All Pages | Injected per route with localized `name`, `description`, `inLanguage`, and `isPartOf`. |
| **BreadcrumbList** | All Sub-Pages | Injected on Surahs, Juz, Ayahs, Articles, and Trust pages with absolute item URLs. |
| **CreativeWork / Chapter** | Surah & Ayah Pages | Represents individual Surahs and Ayahs as sacred chapters/verses of the Holy Quran. |
| **Article / BlogPosting**| Articles (`/articles/*`) | Attributes author, publisher, publication date, modified date, and featured image. |
| **AudioObject** | Reciter / Player Context | Describes recitation MP3s with encoding format, audio duration, and Qari name. |

---

## 2. Code Implementation Highlights

### 2.1. WebSite & SearchAction Schema
```json
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "QuranPilot",
  "url": "https://quranpilot.com",
  "potentialAction": {
    "@type": "SearchAction",
    "target": "https://quranpilot.com/search?q={search_term_string}",
    "query-input": "required name=search_term_string"
  }
}
```

### 2.2. SoftwareApplication Schema
```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "QuranPilot",
  "applicationCategory": "EducationalApplication",
  "operatingSystem": "Web, iOS, Android",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD"
  }
}
```

### 2.3. CreativeWork Schema for Ayah Pages
```json
{
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  "name": "Ayatul Kursi (Verse of the Throne) — Al-Baqarah 2:255",
  "inLanguage": "ar",
  "isPartOf": {
    "@type": "Book",
    "name": "The Holy Quran",
    "inLanguage": "ar"
  },
  "position": 255,
  "url": "https://quranpilot.com/al-baqarah/255"
}
```

---

## 3. Strict Compliance Guidelines

1. **No Fabricated Reviews:** QuranPilot does not emit synthetic `AggregateRating` or fabricated user reviews.
2. **Entity Consistency:** All schema URLs match their canonical representations.
3. **Validation:** All JSON-LD outputs pass Schema.org validation without syntax or hierarchy errors.
