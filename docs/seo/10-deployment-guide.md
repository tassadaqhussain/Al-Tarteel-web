# 10 – Deployment and rollback
No deployment was performed. The change set is frontend-only (juz error handling, public copy, scripts, docs) with no migrations or env vars. Deploy through the existing `deploy-aws.yml`. After deploy: `SEO_BASE_URL=https://quranpilot.com npm run seo:sitemap && npm run seo:crawl`, then request indexing for key URLs in Search Console. Rollback = revert the commit.
