#!/usr/bin/env node
/**
 * Comprehensive Route-Template, Metadata, Canonical, Hreflang, JSON-LD, Orphan,
 * and Crawler User-Agent Audit for QuranPilot.
 *
 * Usage:
 *   node --dns-result-order=ipv4first scripts/audit-seo-templates.mjs [baseUrl]
 */

const baseUrl = (process.argv[2] || 'http://127.0.0.1:3000').replace(/\/$/, '');
const CANONICAL_ORIGIN = 'https://quranpilot.com';

const ROUTE_TEMPLATES = [
  { path: '/', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Home (EN)' },
  { path: '/ur', expectIndex: true, lang: 'ur', dir: 'rtl', label: 'Home (UR)' },
  { path: '/ps', expectIndex: true, lang: 'ps', dir: 'rtl', label: 'Home (PS)' },
  { path: '/fa', expectIndex: true, lang: 'fa', dir: 'rtl', label: 'Home (FA)' },
  { path: '/surahs', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Surahs Directory' },
  { path: '/al-fatihah', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Surah (EN)' },
  { path: '/al-baqarah', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Surah Paginated P1 (EN)' },
  { path: '/al-baqarah?page=2', expectIndex: false, lang: 'en', dir: 'ltr', label: 'Surah Paginated P2 (EN)' },
  { path: '/ur/al-kahf', expectIndex: true, lang: 'ur', dir: 'rtl', label: 'Surah (UR)' },
  { path: '/ps/al-kahf', expectIndex: true, lang: 'ps', dir: 'rtl', label: 'Surah (PS)' },
  { path: '/fa/al-kahf', expectIndex: true, lang: 'fa', dir: 'rtl', label: 'Surah (FA)' },
  { path: '/fa/al-baqarah?page=2', expectIndex: false, lang: 'fa', dir: 'rtl', label: 'Surah Paginated P2 (FA)' },
  { path: '/al-baqarah/255', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Featured Ayah (EN)' },
  { path: '/ur/al-baqarah/255', expectIndex: true, lang: 'ur', dir: 'rtl', label: 'Featured Ayah (UR)' },
  { path: '/ps/al-baqarah/255', expectIndex: true, lang: 'ps', dir: 'rtl', label: 'Featured Ayah (PS)' },
  { path: '/fa/al-baqarah/255', expectIndex: true, lang: 'fa', dir: 'rtl', label: 'Featured Ayah (FA)' },
  { path: '/yusuf/24', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Standard Ayah (EN)' },
  { path: '/ur/yusuf/24', expectIndex: true, lang: 'ur', dir: 'rtl', label: 'Standard Ayah (UR)' },
  { path: '/ps/yusuf/24', expectIndex: false, lang: 'ps', dir: 'rtl', label: 'Non-featured Ayah (PS noindex)' },
  { path: '/fa/yusuf/24', expectIndex: false, lang: 'fa', dir: 'rtl', label: 'Non-featured Ayah (FA noindex)' },
  { path: '/juz', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Juz Directory' },
  { path: '/juz/1', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Juz 1 (EN)' },
  { path: '/juz/1?page=2', expectIndex: false, lang: 'en', dir: 'ltr', label: 'Juz 1 Paginated P2' },
  { path: '/ur/juz/1', expectIndex: true, lang: 'ur', dir: 'rtl', label: 'Juz 1 (UR)' },
  { path: '/4-quls', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Topic Collection (EN)' },
  { path: '/ur/4-quls', expectIndex: true, lang: 'ur', dir: 'rtl', label: 'Topic Collection (UR)' },
  { path: '/quran-english-translation', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Translation Hub (EN)' },
  { path: '/quran-urdu-translation', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Translation Hub (UR)' },
  { path: '/quran-pashto-translation', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Translation Hub (PS)' },
  { path: '/articles', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Articles Hub' },
  { path: '/articles/when-did-islam-begin', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Article Detail' },
  { path: '/articles/how-long-did-it-take-to-build-the-kaaba', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Article Detail (Kaaba)' },
  { path: '/learning-plans', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Learning Plans Hub' },
  { path: '/learning-plans/seven-days-al-fatihah', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Learning Plan Detail' },
  { path: '/tajweed', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Tajweed Hub' },
  { path: '/tajweed/ghunnah', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Tajweed Lesson' },
  { path: '/quran-in-year', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Quran in a Year' },
  { path: '/reciters', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Reciters Hub' },
  { path: '/reciters/mishary-rashid-alafasy', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Reciter Profile' },
  { path: '/about', expectIndex: true, lang: 'en', dir: 'ltr', label: 'About (EN)' },
  { path: '/ur/about', expectIndex: true, lang: 'ur', dir: 'rtl', label: 'About (UR)' },
  { path: '/ps/about', expectIndex: true, lang: 'ps', dir: 'rtl', label: 'About (PS)' },
  { path: '/fa/about', expectIndex: true, lang: 'fa', dir: 'rtl', label: 'About (FA)' },
  { path: '/contact', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Contact (EN)' },
  { path: '/sources', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Sources & Editorial Policy' },
  { path: '/privacy', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Privacy Policy' },
  { path: '/terms', expectIndex: true, lang: 'en', dir: 'ltr', label: 'Terms of Service' },
  { path: '/hifz', expectIndex: false, lang: 'en', dir: 'ltr', label: 'Hifz Utility (noindex)' },
  { path: '/reading-goal', expectIndex: false, lang: 'en', dir: 'ltr', label: 'Reading Goal (noindex)' },
  { path: '/search', expectIndex: false, lang: 'en', dir: 'ltr', label: 'Search (noindex)' },
  { path: '/feedback', expectIndex: false, lang: 'en', dir: 'ltr', label: 'Feedback (noindex)' },
];

const CRAWLER_UAS = [
  { name: 'Googlebot', ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
  { name: 'Bingbot', ua: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)' },
  { name: 'OAI-SearchBot', ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot' },
  { name: 'ChatGPT-User', ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot' },
  { name: 'PerplexityBot', ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)' },
  { name: 'Claude-SearchBot', ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-SearchBot/1.0; +https://support.anthropic.com)' },
];

function parseHtmlMeta(html) {
  const htmlTag = (html.match(/<html\b[^>]*>/i) || [''])[0];
  const lang = (htmlTag.match(/\blang=["']([^"']+)["']/i) || [])[1] || null;
  const dir = (htmlTag.match(/\bdir=["']([^"']+)["']/i) || [])[1] || null;
  const title = ((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '').trim();
  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  const description = descMatch ? descMatch[1].trim() : '';
  const canonMatch =
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ||
    html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i);
  const canonical = canonMatch ? canonMatch[1].trim() : null;

  let isNoindex = false;
  for (const m of html.matchAll(/<meta[^>]+name=["'](?:robots|googlebot)["'][^>]*>/gi)) {
    const c = (m[0].match(/content=["']([^"']+)["']/i) || [])[1] || '';
    if (/\bnoindex\b/i.test(c)) isNoindex = true;
  }

  const h1Count = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].length;

  const hreflangs = {};
  for (const m of html.matchAll(/<link[^>]+rel=["']alternate["'][^>]*>/gi)) {
    const hl = (m[0].match(/hreflang=["']([^"']+)["']/i) || [])[1];
    const href = (m[0].match(/href=["']([^"']+)["']/i) || [])[1];
    if (hl && href) hreflangs[hl] = href;
  }

  const jsonLdBlocks = [];
  const jsonLdErrors = [];
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(m[1]);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) jsonLdBlocks.push(item);
    } catch (err) {
      jsonLdErrors.push(err.message);
    }
  }

  return { lang, dir, title, description, canonical, isNoindex, h1Count, hreflangs, jsonLdBlocks, jsonLdErrors };
}

async function main() {
  const failures = [];
  const warnings = [];
  const titles = new Map();
  const descriptions = new Map();

  console.log(`=== Auditing ${ROUTE_TEMPLATES.length} Route Templates against ${baseUrl} ===`);

  for (const route of ROUTE_TEMPLATES) {
    const url = `${baseUrl}${route.path}`;
    const expectedCanonical = route.path === '/' ? CANONICAL_ORIGIN : `${CANONICAL_ORIGIN}${route.path}`;
    const res = await fetch(url, { redirect: 'manual' });
    if (res.status !== 200) {
      failures.push(`${route.path} (${route.label}): HTTP ${res.status} (expected 200)`);
      continue;
    }
    const html = await res.text();
    const meta = parseHtmlMeta(html);

    if (!meta.title) failures.push(`${route.path}: missing <title>`);
    if (!meta.description) failures.push(`${route.path}: missing meta description`);
    if (meta.h1Count !== 1) warnings.push(`${route.path}: H1 count is ${meta.h1Count} (expected 1)`);
    if (meta.lang !== route.lang) warnings.push(`${route.path}: <html lang="${meta.lang}"> (expected "${route.lang}")`);
    if (meta.dir !== route.dir) warnings.push(`${route.path}: <html dir="${meta.dir}"> (expected "${route.dir}")`);

    if (route.expectIndex) {
      if (meta.isNoindex) failures.push(`${route.path}: unexpectedly marked noindex`);
      if (meta.canonical !== expectedCanonical) {
        failures.push(`${route.path}: canonical "${meta.canonical}" != expected "${expectedCanonical}"`);
      }
      if (titles.has(meta.title)) {
        failures.push(`Duplicate <title> between ${titles.get(meta.title)} and ${route.path}: "${meta.title}"`);
      } else {
        titles.set(meta.title, route.path);
      }
      if (descriptions.has(meta.description)) {
        failures.push(`Duplicate description between ${descriptions.get(meta.description)} and ${route.path}`);
      } else {
        descriptions.set(meta.description, route.path);
      }
    } else {
      if (!meta.isNoindex) failures.push(`${route.path}: expected noindex, got indexable`);
    }

    if (meta.jsonLdErrors.length > 0) {
      failures.push(`${route.path}: JSON-LD parse error: ${meta.jsonLdErrors.join('; ')}`);
    }
    if (meta.jsonLdBlocks.length === 0) {
      failures.push(`${route.path}: zero JSON-LD blocks emitted`);
    }

    // Check hreflang self-inclusion if alternates exist
    const hlEntries = Object.entries(meta.hreflangs);
    if (hlEntries.length > 0) {
      if (!meta.hreflangs['x-default']) {
        failures.push(`${route.path}: hreflang set missing x-default`);
      }
      if (!Object.values(meta.hreflangs).includes(expectedCanonical)) {
        failures.push(`${route.path}: hreflang set does not include self (${expectedCanonical})`);
      }
    }
  }

  console.log(`\n=== Verifying Crawler User-Agent Accessibility (${CRAWLER_UAS.length} bots × 3 critical paths) ===`);
  for (const bot of CRAWLER_UAS) {
    for (const p of ['/', '/al-baqarah/255', '/robots.txt']) {
      const res = await fetch(`${baseUrl}${p}`, {
        redirect: 'manual',
        headers: { 'User-Agent': bot.ua },
      });
      if (res.status !== 200) {
        failures.push(`Crawler ${bot.name} blocked or redirected on ${p}: HTTP ${res.status}`);
      }
    }
  }

  console.log(`\nTemplates audited: ${ROUTE_TEMPLATES.length}`);
  console.log(`Crawler UA checks: ${CRAWLER_UAS.length * 3}`);
  console.log(`Warnings: ${warnings.length}`);
  for (const w of warnings) console.log(`  WARN: ${w}`);
  console.log(`Failures: ${failures.length}`);
  for (const f of failures) console.error(`  FAIL: ${f}`);

  if (failures.length > 0) process.exit(1);
  console.log('\nALL TEMPLATE & CRAWLER CHECKS PASSED.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
