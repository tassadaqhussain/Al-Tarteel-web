# QuranPilot — Production Deployment & Rollback Checklist

**Target Host:** Production Server (https://quranpilot.com)  
**Deployment Tooling:** Docker, Docker Compose, Nginx Reverse Proxy  

---

## 1. Pre-Deployment Quality Gates (Local / Staging)

- [x] Run TypeScript compiler check:
  ```bash
  cd frontend && npx tsc --noEmit
  ```
- [x] Run Quran Content Integrity tests:
  ```bash
  npm run test:content-integrity
  ```
- [x] Run Hreflang & Sitemap Reciprocity checks:
  ```bash
  npm run check:hreflang
  ```
- [x] Run SEO Unit and Pagination tests:
  ```bash
  npm run test:seo-unit
  ```
- [x] Verify Git status is clean and on `main`.

---

## 2. Production Deployment Sequence

1. **Pull Latest Changes on Production Host:**
   ```bash
   git checkout main
   git pull --rebase origin main
   ```
2. **Rebuild Frontend Container:**
   ```bash
   docker compose build web
   ```
3. **Restart Frontend Service with Zero Downtime:**
   ```bash
   docker compose up -d --no-deps web
   ```
4. **Reload Nginx Configuration (if updated):**
   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```

---

## 3. Post-Deployment Verification Checklist

- [ ] Verify `https://quranpilot.com/` returns HTTP 200 with matching Ayah of the Day.
- [ ] Verify `https://quranpilot.com/robots.txt` returns HTTP 200 and lists `OAI-SearchBot`, `PerplexityBot`, and `Claude-SearchBot`.
- [ ] Verify `https://quranpilot.com/sitemap.xml` returns valid XML sitemap index.
- [ ] Verify 301 redirects:
  ```bash
  curl -I https://quranpilot.com/articles/how-many-years-did-it-take-to-build
  # Expected: HTTP/2 301 or 308 -> https://quranpilot.com/articles/how-long-did-it-take-to-build-the-kaaba
  ```
- [ ] Verify Trust Pages return HTTP 200:
  - `https://quranpilot.com/privacy`
  - `https://quranpilot.com/terms`
  - `https://quranpilot.com/sources`
- [ ] Submit updated sitemap to IndexNow:
  ```bash
  npm run indexnow:submit
  ```

---

## 4. Rollback Strategy

If critical regressions or container failures occur:
1. **Revert Git to Previous Known-Good Commit:**
   ```bash
   git reset --hard 5778f87
   ```
2. **Rebuild and Restart Container:**
   ```bash
   docker compose build web && docker compose up -d --no-deps web
   ```
3. **Clear Redis Cache if Needed:**
   ```bash
   docker compose exec redis redis-cli FLUSHDB
   ```
