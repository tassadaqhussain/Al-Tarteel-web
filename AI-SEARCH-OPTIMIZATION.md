# QuranPilot — AI Search Optimization (AEO / GEO Guide)

**Subject:** Optimizing Discovery Across Google AI Overviews, ChatGPT Search, Perplexity AI, Bing Copilot, and Gemini  
**Target:** https://quranpilot.com  

---

## 1. The Paradigm Shift: From Traditional SEO to AEO and GEO

Generative Engine Optimization (GEO) and Answer Engine Optimization (AEO) differ fundamentally from traditional keyword ranking:
- Traditional search engines index keywords and rank blue links based on PageRank and on-page signals.
- Generative AI engines (Perplexity, ChatGPT Search, Google AI Overviews) synthesize answers directly from trusted, highly structured, authoritative text fragments, and provide link citations.

To be cited as a primary source by AI engines, content must fulfill five criteria:
1. **Direct Factual Clarity:** Clear, concise declarative statements answering specific user questions.
2. **Authoritative Provenance:** Unquestionable source attribution (exact Quran Surah:Ayah numbers and canonical Hadith collections).
3. **Structured Data Alignment:** Clear Schema.org metadata (`CreativeWork`, `Book`, `FAQPage`, `Article`) matching visible page text.
4. **Server-Rendered HTML:** Clean semantic text accessible without running complex client-side JavaScript.
5. **Crawler Accessibility:** Unrestricted access for search and citation user-agents.

---

## 2. Crawler Differentiation in `robots.txt`

AI platforms operate two distinct classes of crawlers:
- **Search & Citation Crawlers:** Fetch live web pages in response to user queries to synthesize answers and generate link citations.
- **Bulk Training Crawlers:** Scrape mass corpora to pre-train foundation models without sending live referral traffic.

QuranPilot's configuration in `frontend/src/app/robots.ts` explicitly grants access to citation and search crawlers while protecting administrative and private user routes:

```typescript
export default function robots(): MetadataRoute.Robots {
  const commonDisallow = [
    '/admin',
    '/api/',
    ...(DONATE_ENABLED ? ['/donate/checkout'] : ['/donate']),
    '/*?returnUrl=',
  ];

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: commonDisallow,
      },
      // Explicitly allow verified AI search and answer citation engines
      {
        userAgent: ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Bingbot', 'Googlebot'],
        allow: '/',
        disallow: commonDisallow,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
```

### Supported AI Search Engines & Bots

| Engine | Search / Citation Bot | Training Bot | Policy on QuranPilot |
| :--- | :--- | :--- | :--- |
| **OpenAI / ChatGPT Search** | `OAI-SearchBot`, `ChatGPT-User` | `GPTBot` | **Allowed** for Search; Protected on Admin/API |
| **Perplexity AI** | `PerplexityBot` | `PerplexityBot` | **Allowed** for Live Web Synthesis |
| **Google Gemini & AI Overviews** | `Googlebot` | `Google-Extended` | **Allowed** for Search & Overviews |
| **Microsoft Copilot / Bing** | `Bingbot` | `Bingbot` | **Allowed** for Copilot Grounding |
| **Anthropic Claude** | `Claude-Web` | `ClaudeBot` | **Allowed** for Web Fetching |

---

## 3. The `llms.txt` Discovery Standard

An experimental standard, `llms.txt`, provides a clean, markdown-formatted directory designed specifically for consumption by Large Language Models. 

Deployed at `https://quranpilot.com/llms.txt`, it provides LLMs with an instant architectural overview of the platform:
- High-level platform purpose and language editions.
- Direct canonical links to all 114 Surahs and 30 Juz.
- Curated topic collections (`/4-quls`, `/surahs-to-read-on-friday`, `/manzil`).
- Tajweed and learning modules.
- Verification, methodology, and mistake reporting endpoints.

---

## 4. Citation and Content Architecture

To ensure AI models cite QuranPilot when answering Quranic queries:

### 1. Consistent Canonical Verse References
All verse discussions follow standard scholarly reference formats:
- Primary: `Surah [English Name] ([Surah Number]:[Ayah Number])`, e.g., `Surah Al-Baqarah (2:255)`.
- Arabic: `سورة [الاسم] آية [رقم]`, e.g., `سورة البقرة آية 255`.
- URLs: Canonical deep links directly to `https://quranpilot.com/al-baqarah/255`.

### 2. Scholarly Attribution & Hadith Verification
- Hadith citations are strictly limited to universally recognized canonical collections: *Sahih al-Bukhari* and *Sahih Muslim*, accompanied by book and hadith numbers.
- Any unverified or secondary narration is explicitly flagged with `<!-- TODO: verify reference -->` during editorial drafting and omitted from automated publishing.

### 3. Clear Q&A Answering Blocks
Articles and topic pages feature structured Q&A sections answering high-frequency queries in 2–3 concise sentences before elaborating. This structure allows answer engines to extract featured snippets with high confidence.

---

## 5. Structured Data for AI Grounding

JSON-LD metadata anchors the entity relationships in the Knowledge Graph:
- **`CreativeWork` + `Book`:** Connects each Surah and Ayah to its position within the Holy Quran.
- **`FAQPage`:** Maps verified questions and answers for direct inclusion in rich results and AI answers.
- **`SoftwareApplication`:** Identifies QuranPilot as a free, educational, multi-platform reading application.
- **`Article`:** Declares explicit `author`, `publisher`, `datePublished`, and `dateModified` fields.

---

## 6. Transparency, Ethics & Provenance

To meet Google's E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) criteria:
- **About Page (`/about`):** Details the exact textual provenance of the Arabic Mushaf, licensed translation attributions, and reciter licensing.
- **Contact Page (`/contact`):** Provides a direct form and email (`contact@quranpilot.com`) for reporting any typographical or audio discrepancies.
- **Strict Prohibition on AI Text Generation:** Quranic text is strictly delivered from verified, immutable source databases—never generated or paraphrased by AI models.
