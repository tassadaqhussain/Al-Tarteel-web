# QuranPilot — AI Search Optimization (AEO & GEO) Report

**Target AI Search Platforms:**
- Google AI Overviews & AI Mode
- ChatGPT Search (OpenAI)
- Perplexity AI
- Bing Copilot
- Claude Search & Anthropic

---

## 1. Answer Engine Optimization (AEO) Strategy

Modern search users increasingly query complete religious, linguistic, and practical questions rather than single keywords (e.g., *"What is the meaning of Ayat al-Kursi?"*, *"Which surah should I read on Friday?"*).

QuranPilot optimizes for direct answers through:
1. **Concise Direct Answers:** Summary paragraphs positioned directly under `<h1>` headings providing immediate factual definitions.
2. **Standard Verse Formats:** Clear, unambiguous citations (e.g. `Quran 2:255`, `Surah Al-Baqarah [2:255]`) that LLMs can parse and link reliably.
3. **Structured Q&A Sections:** Relevant frequently asked questions with `FAQPage` schema on popular search targets (Surah Yasin, Al-Mulk, Al-Kahf, Ar-Rahman, Ayat al-Kursi).

---

## 2. Generative Engine Optimization (GEO) Architecture

To maximize citation frequency in generative search summaries, QuranPilot implements:
1. **Factual Attribution:** All translations attribute the translator (e.g. Saheeh International, Fateh Muhammad Jalandhry).
2. **Classical Hadith References:** Citations specify primary collections (Sahih al-Bukhari, Sahih Muslim) with book and hadith numbers.
3. **E-E-A-T Infrastructure:**
   - Dedicated [About QuranPilot](https://quranpilot.com/about) documenting mission and maintainers.
   - Dedicated [Quran Data Sources & Editorial Policy](https://quranpilot.com/sources) establishing scholarly review standards and forbidding synthetic scripture.
   - Transparent [Privacy Policy](https://quranpilot.com/privacy) and [Terms of Service](https://quranpilot.com/terms).
   - Responsive [Contact Form](https://quranpilot.com/contact) for error reporting.

---

## 3. Crawler Accessibility & Policy Matrix

In `frontend/src/app/robots.ts`:

| Crawler / Bot | Type | Policy | Reason |
|---|---|---|---|
| **Googlebot** | Web Search | `Allow: /` | Primary traditional search engine. |
| **Bingbot** | Web Search | `Allow: /` | Powering Bing and Copilot search results. |
| **OAI-SearchBot** | AI Search | `Allow: /` | OpenAI's search crawler for ChatGPT Search answers. |
| **ChatGPT-User** | AI Search | `Allow: /` | Real-time browsing when user requests web lookup in ChatGPT. |
| **PerplexityBot** | AI Search | `Allow: /` | Perplexity AI real-time search and citation engine. |
| **Claude-SearchBot**| AI Search | `Allow: /` | Anthropic's search crawler for Claude citations. |
| **GPTBot** | AI Training | Configurable | Bulk LLM training scraper (`ALLOW_AI_TRAINING`). |
| **ClaudeBot** | AI Training | Configurable | Bulk LLM training scraper (`ALLOW_AI_TRAINING`). |
| **Google-Extended**| AI Training | Configurable | Google Gemini training scraper (`ALLOW_AI_TRAINING`). |

---

## 4. Discovery Resource: `/llms.txt`

Implemented at `frontend/public/llms.txt` following standard AI discovery conventions. It provides a lightweight, markdown-formatted directory of the platform's canonical endpoints, surah directory, translations, and citation policies for automated LLM agents.
