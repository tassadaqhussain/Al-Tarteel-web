# QuranPilot — Production SEO Deployment Checklist

**Target:** `https://quranpilot.com`  
**Deployment Type:** Zero-Downtime Rolling Update (Docker Compose / Standalone Next.js)  
**Safety Notice:** Requires user approval prior to executing production builds or server restarts.

---

## 1. Pre-Deployment Verification (Staging / Build Stage)

- [x] **Type Safety Validation:** Run `cd frontend && npm run build` or `npm run tsc --noEmit` to verify 0 errors.
- [x] **Automated Hreflang Test:** Run `npm run check:hreflang` to ensure 100% reciprocal alternate tags.
- [x] **Tajweed & Content Test:** Run `npm run test:tajweed` and `node scripts/test-seo.cjs`.
- [x] **Redirect Validation:** Confirm 301 rules in `frontend/next.config.ts` for renamed article slugs:
  - `/articles/how-many-years-did-it-take-to-build` → `/articles/how-long-did-it-take-to-build-the-kaaba`
  - `/articles/when-was-islam-created-at-first` → `/articles/when-did-islam-begin`
- [x] **Canonical Check on `/hifz`:** Confirm `frontend/src/app/hifz/layout.tsx` emits `<link rel="canonical" href="https://quranpilot.com/hifz" />` and `noindex, follow`.
- [x] **Ayah of the Day Fix:** Confirm `TodaySection.tsx` has no race condition between 2:286 and 2:255.
- [x] **Draft Isolation:** Confirm expanded article drafts in `frontend/src/lib/articles-drafts/` are kept isolated for human review and not auto-published into production `ARTICLES`.
- [x] **Robots.txt & Discovery:** Confirm `frontend/public/llms.txt` is present and `robots.ts` allows verified AI search crawlers.

---

## 2. Deployment Procedure

1. **Git Commit & Pull:**
   - Commit verified changes with descriptive conventional commit messages.
   - Pull latest verified commit onto production runner.
2. **Docker Image Build:**
   ```bash
   docker compose -f docker-compose.prod.yml build web
   ```
3. **Container Rollout:**
   ```bash
   docker compose -f docker-compose.prod.yml up -d --no-deps web
   ```
4. **Nginx & Edge Cache Verification:**
   - Reload Nginx reverse proxy if header configurations changed:
     ```bash
     nginx -t && systemctl reload nginx
     ```

---

## 3. Post-Deployment Live Verification (Smoke Tests)

Execute the following live curl checks against production:

```bash
# 1. Verify 301 Permanent Redirect on old Kaaba article slug
curl -sI "https://quranpilot.com/articles/how-many-years-did-it-take-to-build" | grep -E "HTTP/|location:"
# Expected: HTTP/2 301 or 308 -> location: /articles/how-long-did-it-take-to-build-the-kaaba

# 2. Verify 301 Permanent Redirect on old Islam origin article slug
curl -sI "https://quranpilot.com/articles/when-was-islam-created-at-first" | grep -E "HTTP/|location:"
# Expected: HTTP/2 301 or 308 -> location: /articles/when-did-islam-begin

# 3. Verify /hifz canonical and noindex
curl -sL "https://quranpilot.com/hifz" | grep -E "canonical|robots"
# Expected: <link rel="canonical" href="https://quranpilot.com/hifz" /> and content="noindex, follow"

# 4. Verify llms.txt discovery file
curl -sI "https://quranpilot.com/llms.txt" | head -n 5
# Expected: HTTP/2 200

# 5. Verify robots.txt permits AI search bots
curl -sL "https://quranpilot.com/robots.txt" | grep -E "OAI-SearchBot|PerplexityBot|Bingbot"
# Expected: User-agent rules present

# 6. Verify Sitemap Index availability
curl -sI "https://quranpilot.com/sitemap.xml" | head -n 5
# Expected: HTTP/2 200
```

---

## 4. Search Engine Notification & IndexNow

1. **Submit Updated Sitemaps:**
   - Google Search Console: Submit `https://quranpilot.com/sitemap.xml`.
   - Bing Webmaster Tools: Submit `https://quranpilot.com/sitemap.xml`.
2. **Execute IndexNow Instant Push:**
   - Run `npm run indexnow:submit` to immediately notify Bing, Yandex, and Naver of updated article and surah endpoints.

---

## 5. Rollback & Emergency Plan

- **Trigger:** Any unexpected 500 spike, broken Quran Arabic text rendering, or critical redirect loops.
- **Rollback Steps:**
  1. Revert container to previous Docker tag:
     ```bash
     docker compose -f docker-compose.prod.yml rollback web
     ```
  2. If using git-based builds:
     ```bash
     git revert HEAD --no-edit && docker compose -f docker-compose.prod.yml up -d --build web
     ```
  3. Verify previous stable image health and notify stakeholders.
