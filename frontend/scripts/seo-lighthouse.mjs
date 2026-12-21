/**
 * Lab Lighthouse run (mobile + desktop) against representative templates.
 * Requires a running production server (SEO_BASE_URL) and a Chrome binary
 * (CHROME_PATH, default /opt/pw-browsers/chromium or system chrome).
 * Lighthouse is fetched on demand through npx (not a project dependency).
 * Lab data only; it is not field/real-user Core Web Vitals.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
const base = (process.env.SEO_BASE_URL || 'http://localhost:3107').replace(/\/$/, '');
const pages = (process.env.SEO_LH_PAGES || '/,/al-fatihah,/al-baqarah,/ya-sin,/ur/ya-sin,/reciters,/tools/zakat-calculator').split(',');
const chrome = process.env.CHROME_PATH || '/opt/pw-browsers/chromium';
mkdirSync('seo-reports/lighthouse', { recursive: true });
const rows = [];
for (const form of ['mobile', 'desktop']) {
  for (const p of pages) {
    const file = `seo-reports/lighthouse/${form}-${p.replace(/\W+/g, '_') || 'home'}.json`;
    const args = ['--yes', 'lighthouse@12.6.1', `${base}${p}`, '--quiet', '--output=json', `--output-path=${file}`,
      '--only-categories=performance,accessibility,best-practices,seo',
      `--chrome-flags=--headless=new --no-sandbox`];
    if (form === 'desktop') args.push('--preset=desktop');
    try {
      execFileSync('npx', args, { env: { ...process.env, CHROME_PATH: chrome }, stdio: 'pipe', timeout: 300000 });
      const r = JSON.parse(readFileSync(file, 'utf8'));
      const c = r.categories, a = r.audits;
      rows.push({ form, page: p, perf: Math.round(c.performance.score * 100), a11y: Math.round(c.accessibility.score * 100),
        bp: Math.round(c['best-practices'].score * 100), seo: Math.round(c.seo.score * 100),
        lcp: Math.round(a['largest-contentful-paint'].numericValue), cls: +a['cumulative-layout-shift'].numericValue.toFixed(3),
        tbt: Math.round(a['total-blocking-time'].numericValue) });
    } catch (e) {
      rows.push({ form, page: p, error: String(e.message).split('\n')[0] });
    }
  }
}
console.table(rows);
const min = Number(process.env.SEO_LH_MIN_SEO || 0);
process.exit(min && rows.some((r) => r.seo !== undefined && r.seo < min) ? 1 : 0);
