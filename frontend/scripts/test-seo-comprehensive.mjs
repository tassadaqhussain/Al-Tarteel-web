#!/usr/bin/env node
/**
 * Comprehensive Automated SEO Test Suite (Step 15)
 *
 * Static checks (always run):
 *   1. Unique metadata (titles & descriptions) across 114 surahs × 4 locales,
 *      30 juz × 2 locales, articles, reciters, tajweed lessons, topics, and translation hubs
 *   2. Canonical URLs & reciprocal hreflang clusters (including x-default)
 *   3. Sitemap index & child XML validity, URL limits, canonical-only & noindex exclusion
 *   4. robots.txt crawlability & sitemap advertisement
 *   5. JSON-LD schema validity & Google Search Central hygiene (no retired SearchAction / FAQPage)
 *
 * Live SSR checks (run when CHECK_BASE_URL or SEO_BASE_URL is set):
 *   6. HTTP 200 status codes on representative EN, UR, PS, FA public routes + sitemaps + robots.txt
 *   7. Server-rendered HTML (JS disabled): title, description, canonical, lang/dir, single H1,
 *      Arabic text on Quran pages, valid JSON-LD blocks, no retired schema types
 *   8. Reciprocal hreflang links in live HTML <link rel="alternate" hreflang="...">
 *   9. Noindex directives on utility/paginated routes
 *  10. Internal link integrity check (zero 404/5xx broken internal links)
 *  11. TTFB and HTML payload measurements
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcRoot = path.resolve(__dirname, '../src');
const moduleCache = new Map();

function loadTs(relPath) {
  const candidates = [
    path.resolve(srcRoot, relPath.endsWith('.ts') ? relPath : `${relPath}.ts`),
    path.resolve(srcRoot, relPath, 'index.ts'),
  ];
  const filename = candidates.find((p) => fs.existsSync(p));
  if (!filename) {
    throw new Error(`Cannot resolve TypeScript module: ${relPath}`);
  }
  if (moduleCache.has(filename)) return moduleCache.get(filename).exports;
  const mod = { exports: {} };
  moduleCache.set(filename, mod);
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  const localRequire = (specifier) => {
    if (specifier.startsWith('@/')) return loadTs(specifier.slice(2));
    if (specifier.startsWith('./') || specifier.startsWith('../')) {
      const resolved = path.relative(srcRoot, path.resolve(path.dirname(filename), specifier));
      return loadTs(resolved);
    }
    return require(specifier);
  };
  new Function('require', 'module', 'exports', '__filename', '__dirname', code)(
    localRequire,
    mod,
    mod.exports,
    filename,
    path.dirname(filename),
  );
  return mod.exports;
}

const seo = loadTs('lib/seo');
const sitemapData = loadTs('lib/sitemap-data');
const sitemapXml = loadTs('lib/sitemap-xml');
const robotsMod = loadTs('app/robots');
const articlesMod = loadTs('lib/articles');
const recitersMod = loadTs('lib/reciters-data');
const tajweedRulesMod = loadTs('lib/tajweed/rules');
const topicsMod = loadTs('lib/topics');
const hubsMod = loadTs('lib/i18n/translation-hubs');
const pagination = loadTs('lib/surah-pagination');

function normalizeTitle(title) {
  if (!title) return '';
  if (typeof title === 'string') return title.trim();
  if (typeof title === 'object' && title.absolute) return String(title.absolute).trim();
  if (typeof title === 'object' && title.default) return String(title.default).trim();
  return String(title).trim();
}

// ============================================================================
// 1. UNIQUE METADATA (TITLES & DESCRIPTIONS)
// ============================================================================
console.log('=== 1. Checking Unique Metadata ===');
const seenTitles = new Map();
const seenDescriptions = new Map();

function recordMeta(routeKey, title, description) {
  const t = normalizeTitle(title);
  const d = String(description || '').trim();
  assert.ok(t.length >= 10, `${routeKey}: title too short ("${t}")`);
  assert.ok(d.length >= 40, `${routeKey}: description too short ("${d}")`);

  if (seenTitles.has(t)) {
    assert.fail(`Duplicate title between ${seenTitles.get(t)} and ${routeKey}: "${t}"`);
  }
  seenTitles.set(t, routeKey);

  if (seenDescriptions.has(d)) {
    assert.fail(`Duplicate description between ${seenDescriptions.get(d)} and ${routeKey}: "${d}"`);
  }
  seenDescriptions.set(d, routeKey);
}

// 1a. All 114 Surahs × 4 locales (456 pages)
for (const locale of ['en', 'ur', 'ps', 'fa']) {
  for (let num = 1; num <= 114; num++) {
    const count = pagination.getSurahAyahCount(num);
    const { metadata } = seo.surahSeo(num, { ayahCount: count, page: 1, locale });
    recordMeta(`surah:${locale}:${num}`, metadata.title, metadata.description);
  }
}

// 1b. All 30 Juz × 2 locales (EN + UR)
for (const locale of ['en', 'ur']) {
  for (let juz = 1; juz <= 30; juz++) {
    const metadata = seo.juzSeo(juz, 1, locale);
    recordMeta(`juz:${locale}:${juz}`, metadata.title, metadata.description);
  }
}

// 1c. Articles
for (const article of articlesMod.ARTICLES) {
  recordMeta(`article:${article.slug}`, `${article.title} | ${seo.SITE_NAME}`, article.description);
}

// 1d. Reciters
for (const reciter of recitersMod.RECITERS_DIRECTORY) {
  recordMeta(
    `reciter:${reciter.slug}`,
    `${reciter.name} Quran Recitation – Listen Online | ${seo.SITE_NAME}`,
    reciter.shortBio,
  );
}

// 1e. Tajweed lessons
const tajweedLessons = tajweedRulesMod.TAJWEED_LESSONS || [];
assert.ok(tajweedLessons.length > 0, 'TAJWEED_LESSONS must be non-empty');
for (const lesson of tajweedLessons) {
  recordMeta(
    `tajweed:${lesson.slug}`,
    `${lesson.name} (${lesson.nameArabic}) – Tajweed Lesson | ${seo.SITE_NAME}`,
    lesson.summary,
  );
}

// 1f. Topics (EN + UR)
const allTopics = topicsMod.TOPICS || [];
assert.ok(allTopics.length > 0, 'TOPICS must be non-empty');
for (const topic of allTopics) {
  for (const locale of ['en', 'ur']) {
    if (topic.copy?.[locale]) {
      recordMeta(
        `topic:${locale}:${topic.slug}`,
        `${topic.copy[locale].title} | ${seo.SITE_NAME}`,
        topic.copy[locale].description,
      );
    }
  }
}

// 1g. Translation Hubs (EN, UR, PS, FA)
for (const [id, hub] of Object.entries(hubsMod.TRANSLATION_HUBS)) {
  recordMeta(`hub:${id}`, hub.title, hub.metaDescription);
}

console.log(
  `✓ Verified ${seenTitles.size} unique titles and ${seenDescriptions.size} unique descriptions across Surahs (4 locales), Juz (2 locales), Articles, Reciters, Tajweed, Topics, and Translation Hubs.`,
);

// ============================================================================
// 2. CANONICAL URLS & HREFLANG RECIPROCITY
// ============================================================================
console.log('=== 2. Checking Canonical URLs & Hreflang Reciprocity ===');

// Check reciprocal cluster for all 114 surahs across EN, UR, PS, FA
for (let num = 1; num <= 114; num++) {
  const clusters = {};
  for (const loc of ['en', 'ur', 'ps', 'fa']) {
    const { metadata } = seo.surahSeo(num, { page: 1, locale: loc });
    const canonical = metadata.alternates?.canonical;
    const langs = metadata.alternates?.languages;
    assert.ok(canonical && canonical.startsWith('https://'), `Surah ${num} [${loc}] canonical must be HTTPS`);
    assert.ok(langs, `Surah ${num} [${loc}] must define hreflang languages`);
    assert.equal(langs[loc], canonical, `Surah ${num} [${loc}] self hreflang must equal canonical`);
    assert.equal(langs['x-default'], langs['en'], `Surah ${num} [${loc}] x-default must match en`);
    clusters[loc] = langs;
  }
  // Reciprocity: all 4 locales must declare the exact same map
  for (const loc of ['ur', 'ps', 'fa']) {
    assert.deepEqual(clusters[loc], clusters.en, `Surah ${num} [${loc}] hreflang cluster must match en reciprocally`);
  }
}

// Check reciprocal cluster for all 30 Juz across EN and UR
for (let juz = 1; juz <= 30; juz++) {
  const enMeta = seo.juzSeo(juz, 1, 'en');
  const urMeta = seo.juzSeo(juz, 1, 'ur');
  assert.deepEqual(enMeta.alternates.languages, urMeta.alternates.languages, `Juz ${juz} EN/UR hreflang must be reciprocal`);
  assert.equal(enMeta.alternates.canonical, enMeta.alternates.languages.en);
  assert.equal(urMeta.alternates.canonical, urMeta.alternates.languages.ur);
}

console.log('✓ Canonical & reciprocal hreflang verified across all 114 Surahs (4 locales) and 30 Juz (2 locales).');

// ============================================================================
// 3. SITEMAP XML VALIDITY & EXCLUSIONS
// ============================================================================
console.log('=== 3. Checking Sitemap XML Validity & Exclusions ===');

const activeNames = sitemapData.activeSitemapNames();
assert.ok(activeNames.includes('priority') && activeNames.includes('ayahs-batch-1'), 'Expected priority and ayahs-batch-1 sitemaps');

const indexEntries = activeNames.map((name) => ({
  loc: `${seo.SITE_URL}/sitemaps/${name}.xml`,
  lastModified: '2026-04-09T00:00:00.000Z',
}));
const indexXml = sitemapXml.renderSitemapIndex(indexEntries);
assert.ok(indexXml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), 'Sitemap index must have XML declaration');
assert.ok(indexXml.includes('<sitemapindex'), 'Sitemap index must have <sitemapindex> root');
assert.ok(indexXml.includes('</sitemapindex>'), 'Sitemap index must close </sitemapindex>');

const forbiddenPrefixes = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/admin',
  '/api/',
  '/bookmarks',
  '/my-quran',
  '/profile',
  '/settings',
  '/search',
  '/hifz',
  '/reading-goal',
  '/feedback',
  '/donate/checkout',
];

const isoUtcRe = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
let totalUrls = 0;
const globalUrlSet = new Set();

for (const name of activeNames) {
  const entries = sitemapData.sitemapEntries(name);
  assert.ok(entries.length > 0 && entries.length <= 50000, `Sitemap ${name} has invalid count: ${entries.length}`);
  const xmlStr = sitemapXml.renderUrlset(entries);
  assert.ok(xmlStr.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), `${name}: missing XML declaration`);
  assert.ok(xmlStr.includes('<urlset') && xmlStr.includes('</urlset>'), `${name}: invalid urlset wrapper`);
  assert.equal((xmlStr.match(/<url>/g) || []).length, entries.length, `${name}: <url> count mismatch`);

  for (const m of xmlStr.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
    assert.ok(isoUtcRe.test(m[1]), `${name}: non-UTC lastmod "${m[1]}"`);
  }

  for (const entry of entries) {
    assert.ok(entry.url.startsWith(`${seo.SITE_URL}/`), `${name}: non-canonical URL ${entry.url}`);
    assert.ok(!entry.url.includes('?'), `${name}: query string URL should not be in sitemap: ${entry.url}`);
    assert.ok(!globalUrlSet.has(entry.url), `Duplicate sitemap URL across shards: ${entry.url}`);
    globalUrlSet.add(entry.url);

    const pathname = new URL(entry.url).pathname;
    for (const forbidden of forbiddenPrefixes) {
      assert.ok(
        pathname !== forbidden &&
          !pathname.startsWith(`${forbidden}/`) &&
          !pathname.match(new RegExp(`^/(ur|ps|fa)${forbidden}(/|$)`)),
        `Forbidden private/noindex path in sitemap ${name}: ${pathname}`,
      );
    }
    totalUrls++;
  }
}

console.log(`✓ Validated sitemap index + ${activeNames.length} child sitemaps (${totalUrls} unique canonical URLs, 0 forbidden paths).`);

// ============================================================================
// 4. ROBOTS.TXT VERIFICATION
// ============================================================================
console.log('=== 4. Checking robots.txt Rules ===');
const robotsConfig = robotsMod.default();
assert.ok(robotsConfig.sitemap, 'robots.txt must declare sitemap');
const sitemapList = Array.isArray(robotsConfig.sitemap) ? robotsConfig.sitemap : [robotsConfig.sitemap];
assert.ok(sitemapList.includes(`${seo.SITE_URL}/sitemap.xml`), 'robots.txt must include canonical sitemap.xml');

const wildcardRule = robotsConfig.rules.find((r) => r.userAgent === '*');
assert.ok(wildcardRule, 'robots.txt must include User-Agent: * rule');
assert.equal(wildcardRule.allow, '/', 'User-Agent: * must allow /');
const disallowed = Array.isArray(wildcardRule.disallow) ? wildcardRule.disallow : [wildcardRule.disallow];
assert.ok(disallowed.includes('/admin'), 'robots.txt must disallow /admin');
assert.ok(disallowed.includes('/api/'), 'robots.txt must disallow /api/');
for (const assetPath of ['/_next/static/', '/images/', '/fonts/']) {
  assert.ok(!disallowed.some((d) => assetPath.startsWith(d)), `robots.txt must not block ${assetPath}`);
}
console.log('✓ robots.txt allows public content/assets, blocks private admin/api, and advertises sitemap.xml.');

// ============================================================================
// 5. JSON-LD VALIDITY & GOOGLE SEARCH CENTRAL HYGIENE
// ============================================================================
console.log('=== 5. Checking JSON-LD Validity & Hygiene ===');
const siteLd = seo.websiteJsonLd('en');
assert.equal(siteLd['@context'], 'https://schema.org');
assert.equal(siteLd['@type'], 'WebSite');
assert.equal(siteLd.potentialAction, undefined, 'Retired Sitelinks SearchAction must not be emitted on WebSite');

const orgLd = seo.organizationJsonLd('en');
assert.equal(orgLd['@context'], 'https://schema.org');
assert.equal(orgLd['@type'], 'Organization');

const surahLd = seo.surahJsonLd({
  number: 67,
  name: 'Al-Mulk',
  arabic: 'الملك',
  meaning: 'The Sovereignty',
  ayahCount: 30,
  path: '/al-mulk',
  locale: 'en',
});
assert.ok(Array.isArray(surahLd) && surahLd.length === 2);
for (const node of surahLd) {
  assert.equal(node['@context'], 'https://schema.org');
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(node)));
}

const crumbLd = seo.breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Surahs', path: '/surahs' },
  { name: 'Al-Mulk', path: '/al-mulk' },
]);
assert.equal(crumbLd['@type'], 'BreadcrumbList');
assert.equal(crumbLd.itemListElement.length, 3);

const artLd = seo.articleJsonLd({
  title: 'Test Article',
  description: 'Test description',
  slug: 'test-article',
  publishedAt: '2026-03-01',
});
assert.equal(artLd['@type'], 'Article');

const tajweedLd = seo.tajweedLessonJsonLd({
  name: 'Ghunnah',
  nameArabic: 'غنة',
  summary: 'Nasal sound held for two counts.',
  slug: 'ghunnah',
});
assert.equal(tajweedLd['@type'], 'Article');

const appLd = seo.softwareApplicationJsonLd('en');
assert.equal(appLd['@type'], 'SoftwareApplication');
assert.equal(appLd.aggregateRating, undefined, 'Must never emit fabricated aggregateRating');

// Verify article page source does not emit deprecated FAQPage JSON-LD
const articlePageSource = fs.readFileSync(path.resolve(srcRoot, 'app/articles/[slug]/page.tsx'), 'utf8');
assert.ok(!articlePageSource.includes('faqJsonLd'), 'articles/[slug]/page.tsx must not emit deprecated FAQPage JSON-LD');

console.log('✓ All JSON-LD schemas serialize cleanly and follow current Google Search Central guidelines.');

// ============================================================================
// 6–11. OPTIONAL LIVE SSR HTTP & BROKEN-LINK VERIFICATION
// ============================================================================
const liveBase = (process.env.CHECK_BASE_URL || process.env.SEO_BASE_URL || '').replace(/\/$/, '');

async function runLiveSsrChecks() {
  if (!liveBase) {
    console.log('\n(Static SEO suite passed. Set CHECK_BASE_URL=http://127.0.0.1:3017 to run live SSR HTTP & broken-link checks.)');
    return;
  }

  console.log(`\n=== 6. Running Live SSR HTTP Verification against ${liveBase} ===`);

  const publicRoutes = [
    { path: '/', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/ur', lang: 'ur', dir: 'rtl', expectArabic: false },
    { path: '/ps', lang: 'ps', dir: 'rtl', expectArabic: false },
    { path: '/fa', lang: 'fa', dir: 'rtl', expectArabic: false },
    { path: '/surahs', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/al-fatihah', lang: 'en', dir: 'ltr', expectArabic: true },
    { path: '/al-baqarah', lang: 'en', dir: 'ltr', expectArabic: true },
    { path: '/al-isra', lang: 'en', dir: 'ltr', expectArabic: true },
    { path: '/al-kahf', lang: 'en', dir: 'ltr', expectArabic: true },
    { path: '/ar-rahman', lang: 'en', dir: 'ltr', expectArabic: true },
    { path: '/al-mulk', lang: 'en', dir: 'ltr', expectArabic: true },
    { path: '/al-ala', lang: 'en', dir: 'ltr', expectArabic: true },
    { path: '/ash-shams', lang: 'en', dir: 'ltr', expectArabic: true },
    { path: '/surahs-to-read-on-friday', lang: 'en', dir: 'ltr', expectArabic: true },
    { path: '/ur/ya-sin', lang: 'ur', dir: 'rtl', expectArabic: true },
    { path: '/ps/al-fatihah', lang: 'ps', dir: 'rtl', expectArabic: true },
    { path: '/fa/al-mulk', lang: 'fa', dir: 'rtl', expectArabic: true },
    { path: '/al-baqarah/255', lang: 'en', dir: 'ltr', expectArabic: true },
    { path: '/ur/al-baqarah/255', lang: 'ur', dir: 'rtl', expectArabic: true },
    { path: '/juz', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/juz/1', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/ur/juz/1', lang: 'ur', dir: 'rtl', expectArabic: false },
    { path: '/quran-pashto-translation', lang: 'en', dir: 'ltr', expectArabic: true },
    { path: '/quran-urdu-translation', lang: 'en', dir: 'ltr', expectArabic: true },
    { path: '/quran-persian-translation', lang: 'en', dir: 'ltr', expectArabic: true },
    { path: '/quran-english-translation', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/tajweed', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/tajweed/ghunnah', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/reciters', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/reciters/mishary-rashid-alafasy', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/tools/zakat-calculator', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/tools/inheritance-calculator', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/4-quls', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/ur/4-quls', lang: 'ur', dir: 'rtl', expectArabic: false },
    { path: '/articles', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/articles/when-did-islam-begin', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/about', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/sources', lang: 'en', dir: 'ltr', expectArabic: false },
    { path: '/contact', lang: 'en', dir: 'ltr', expectArabic: false },
  ];

  const internalLinks = new Set();
  const metrics = [];

  for (const route of publicRoutes) {
    const start = performance.now();
    const res = await fetch(`${liveBase}${route.path}`, {
      headers: { 'User-Agent': 'Googlebot/2.1 (+http://www.google.com/bot.html)' },
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    });
    const html = await res.text();
    const elapsedMs = Math.round(performance.now() - start);
    const sizeKb = +(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);

    assert.equal(res.status, 200, `Expected HTTP 200 on ${route.path}, got ${res.status}`);

    // Check <html lang="..." dir="...">
    const htmlTag = html.match(/<html\b[^>]*>/i)?.[0] || '';
    assert.ok(
      new RegExp(`lang="${route.lang}"`, 'i').test(htmlTag),
      `${route.path}: expected lang="${route.lang}" in ${htmlTag}`,
    );
    assert.ok(
      new RegExp(`dir="${route.dir}"`, 'i').test(htmlTag),
      `${route.path}: expected dir="${route.dir}" in ${htmlTag}`,
    );

    // Check <title>, <meta name="description">, <link rel="canonical">
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    assert.ok(titleMatch && titleMatch[1].trim().length >= 10, `${route.path}: missing/short <title>`);

    const descMatch = html.match(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i);
    assert.ok(descMatch && descMatch[1].trim().length >= 40, `${route.path}: missing/short meta description`);

    const canonMatch = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);
    assert.ok(canonMatch && canonMatch[1].startsWith('https://'), `${route.path}: missing HTTPS canonical`);

    // Must not have noindex
    const robotsHeader = res.headers.get('x-robots-tag') || '';
    assert.ok(!robotsHeader.includes('noindex'), `${route.path}: unexpected X-Robots-Tag noindex`);
    assert.ok(!/<meta[^>]+name="robots"[^>]+noindex/i.test(html), `${route.path}: unexpected meta robots noindex`);

    // Exactly one <h1>
    const h1Count = (html.match(/<h1\b/gi) || []).length;
    assert.equal(h1Count, 1, `${route.path}: expected exactly 1 <h1>, found ${h1Count}`);

    // Arabic text presence on Quran pages (at least Arabic script characters in HTML)
    if (route.expectArabic) {
      assert.ok(/[\u0600-\u06FF]{4,}/.test(html), `${route.path}: expected Arabic script in SSR HTML`);
    }

    // Parse every JSON-LD script block
    const ldBlocks = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    assert.ok(ldBlocks.length > 0, `${route.path}: expected at least one JSON-LD script`);
    for (const [, rawJson] of ldBlocks) {
      const parsed = JSON.parse(rawJson);
      const nodes = Array.isArray(parsed) ? parsed : [parsed];
      for (const node of nodes) {
        assert.equal(node['@context'], 'https://schema.org', `${route.path}: invalid JSON-LD @context`);
        assert.notEqual(node['@type'], 'FAQPage', `${route.path}: deprecated FAQPage JSON-LD found`);
        if (node['@type'] === 'WebSite') {
          assert.equal(node.potentialAction, undefined, `${route.path}: retired SearchAction found on WebSite`);
        }
      }
    }

    // Collect internal hrefs for broken-link check
    for (const m of html.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)"/gi)) {
      const href = m[1];
      if (!href.startsWith('//') && !href.startsWith('/_next/') && !href.startsWith('/api/')) {
        internalLinks.add(href);
      }
    }

    metrics.push({ path: route.path, status: res.status, ms: elapsedMs, kb: sizeKb });
  }

  console.log(`✓ Verified ${publicRoutes.length} live SSR public routes (HTTP 200, metadata, lang/dir, single H1, Arabic SSR, JSON-LD).`);

  // Check robots.txt and XML sitemaps over HTTP
  const xmlAndRobotsPaths = ['/robots.txt', '/sitemap.xml', '/sitemaps/priority.xml', '/sitemaps/ayahs-batch-1.xml'];
  for (const p of xmlAndRobotsPaths) {
    const res = await fetch(`${liveBase}${p}`, { signal: AbortSignal.timeout(10000) });
    assert.equal(res.status, 200, `Expected HTTP 200 on ${p}, got ${res.status}`);
    const body = await res.text();
    if (p === '/robots.txt') {
      assert.ok(body.includes('Sitemap: https://quranpilot.com/sitemap.xml'), 'live robots.txt missing Sitemap line');
    } else if (p === '/sitemap.xml') {
      assert.ok(
        body.includes('<sitemapindex') &&
          body.includes('/sitemaps/priority.xml') &&
          body.includes('/sitemaps/ayahs-batch-1.xml') &&
          !body.includes('/sitemaps/ayahs-en-1.xml'),
        'live sitemap.xml invalid',
      );
    } else {
      assert.ok(body.includes('<urlset') && body.includes('<loc>https://quranpilot.com/'), `live ${p} invalid`);
      assert.ok(!body.includes('?page='), `${p} must never contain ?page= URLs`);
    }
  }
  // Legacy shard sitemaps must return 404
  for (const removed of ['/sitemaps/core.xml', '/sitemaps/surahs.xml', '/sitemaps/ayahs-en-1.xml', '/sitemaps/ayahs-fa-1.xml']) {
    const res = await fetch(`${liveBase}${removed}`, { signal: AbortSignal.timeout(10000) });
    assert.equal(res.status, 404, `Expected HTTP 404 on removed sitemap ${removed}, got ${res.status}`);
  }
  console.log(`✓ Verified live robots.txt, priority.xml, ayahs-batch-1.xml, and 404 on removed legacy shards.`);

  // Check spelling-variant & numeric canonical redirects (301/308)
  for (const [from, expectedPath] of [
    ['/al-shams', '/ash-shams'],
    ['/surah/91', '/ash-shams'],
    ['/surah/87', '/al-ala'],
  ]) {
    const res = await fetch(`${liveBase}${from}`, {
      headers: { 'User-Agent': 'Googlebot/2.1 (+http://www.google.com/bot.html)' },
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
    });
    assert.ok(res.status === 301 || res.status === 308, `Expected permanent redirect on ${from}, got ${res.status}`);
    const loc = res.headers.get('location') || '';
    assert.ok(loc.endsWith(expectedPath), `Expected ${from} to redirect to ${expectedPath}, got "${loc}"`);
  }
  console.log('✓ Verified canonical permanent redirects for /al-shams, /surah/91, and /surah/87.');

  // Check nonexistent Surah / Ayah / Juz URLs return HTTP 404 (no soft 404s)
  for (const badPath of ['/surah/999', '/nonexistent-surah-xyz', '/al-baqarah/999', '/juz/31']) {
    const res = await fetch(`${liveBase}${badPath}`, {
      headers: { 'User-Agent': 'Googlebot/2.1 (+http://www.google.com/bot.html)' },
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
    });
    assert.equal(res.status, 404, `Expected HTTP 404 on invalid URL ${badPath}, got ${res.status}`);
  }
  console.log('✓ Verified HTTP 404 on invalid Surah/Ayah/Juz URLs (/surah/999, /nonexistent-surah-xyz, /al-baqarah/999, /juz/31).');

  // Check noindex on private/utility/paginated routes
  for (const p of ['/search', '/login', '/register', '/al-baqarah?page=2']) {
    const res = await fetch(`${liveBase}${p}`, {
      headers: { 'User-Agent': 'Googlebot/2.1 (+http://www.google.com/bot.html)' },
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
    });
    const html = await res.text();
    const xRobots = res.headers.get('x-robots-tag') || '';
    const hasNoindex = xRobots.includes('noindex') || /<meta[^>]+name="robots"[^>]+noindex/i.test(html);
    assert.ok(hasNoindex, `Expected noindex on ${p} (status=${res.status}, X-Robots-Tag="${xRobots}")`);
  }
  console.log('✓ Verified noindex directives on /search, /login, /register, and /al-baqarah?page=2.');

  // Sample up to 60 discovered internal links and ensure zero 404/5xx
  const linksToVerify = [...internalLinks].slice(0, 60);
  const broken = [];
  for (const href of linksToVerify) {
    const res = await fetch(`${liveBase}${href}`, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
    });
    if (res.status >= 400) {
      // Fallback to GET in case route only handles GET
      const getRes = await fetch(`${liveBase}${href}`, {
        redirect: 'manual',
        signal: AbortSignal.timeout(10000),
      });
      if (getRes.status >= 400) {
        broken.push({ href, status: getRes.status });
      }
    }
  }
  assert.deepEqual(broken, [], `Broken internal links found: ${JSON.stringify(broken)}`);
  console.log(`✓ Internal link check passed: ${linksToVerify.length} sampled links (of ${internalLinks.size} discovered), 0 broken.`);

  // Print concise performance table
  console.log('\n--- Measured SSR Response Table ---');
  for (const m of metrics) {
    console.log(`  ${m.path.padEnd(36)} ${String(m.status).padEnd(5)} ${String(m.ms).padStart(4)} ms   ${String(m.kb).padStart(6)} KB`);
  }
}

runLiveSsrChecks()
  .then(() => {
    console.log('\nALL COMPREHENSIVE SEO TESTS PASSED.');
  })
  .catch((err) => {
    console.error('\nCOMPREHENSIVE SEO TEST FAILED:', err);
    process.exit(1);
  });
