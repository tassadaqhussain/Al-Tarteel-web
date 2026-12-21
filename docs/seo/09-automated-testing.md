# 09 – Automated testing
Commands (run from `frontend/`; crawl/sitemap/lighthouse need a running production server, `SEO_BASE_URL`, default `http://localhost:3107`):
| Command | What it does |
|---|---|
| `npm run seo:test` | unit + tools + content-integrity + UI regression suites (no server needed) |
| `npm run seo:crawl` | reads sitemap index, audits a stratified sample (`SEO_CRAWL_LIMIT`, 0 = all): status, title, description, canonical, H1, lang/dir, robots/X-Robots-Tag, OG/Twitter, JSON-LD parse, initial-HTML text, duplicates, hreflang reciprocity; writes `seo-reports/crawl.json` |
| `npm run seo:metadata` / `seo:schema` / `seo:links` | same crawl, failing only on the matching issue class (`SEO_FAIL_ON`) |
| `npm run seo:sitemap` | XML shape, https/host, duplicates, limits, status of a sample of listed URLs |
| `npm run seo:hreflang` | existing hreflang/sitemap-alternate check |
| `npm run seo:lighthouse` | Lighthouse 12.6.1 via `npx`, mobile + desktop, `SEO_LH_PAGES` |
| `npm run seo:audit` / `seo:full` | combinations |
Results on 2026-12-21 (this sandbox): seo:test pieces PASS; seo:sitemap 151/152 statuses OK (1 juz 404 = no API); seo:crawl 0 high/medium, 2 critical (juz, no API). `seo:report` (HTML/markdown report) is **not implemented**; `seo-reports/crawl.json` is the raw report. `test-seo-http.mjs` needs the API for ayah listings and failed here for that reason. Not implemented: JS-disabled and mobile-viewport Playwright tests, CI wiring of the crawl (it needs a seeded backend).
