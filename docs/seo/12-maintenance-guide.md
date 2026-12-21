# 12 – Maintenance guide
Before each release: `npm run seo:test`, build, start, `npm run seo:sitemap`, `npm run seo:crawl`. Monthly: Lighthouse via `npm run seo:lighthouse`, Search Console coverage review. Never alter Quran text, translations or attributions for SEO (`docs/SEO_INSTRUCTIONS.md` §4). Keep sitemap `lastmod` truthful; add locale ayah URLs only through `lib/seo/ayah-policy.ts`.
