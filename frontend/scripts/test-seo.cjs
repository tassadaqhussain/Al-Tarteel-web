/* Run with node scripts/test-seo.cjs. Uses the project's TypeScript compiler so
 * production helpers (including @/ imports) run without a second build tool. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '../src');
const cache = new Map();
function load(file) {
  const filename = path.resolve(root, file.endsWith('.ts') ? file : `${file}.ts`);
  if (cache.has(filename)) return cache.get(filename).exports;
  const module = { exports: {} };
  cache.set(filename, module);
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const localRequire = (name) => name.startsWith('@/') ? load(name.slice(2)) : require(name);
  new Function('require', 'module', 'exports', output)(localRequire, module, module.exports);
  return module.exports;
}
const pagination = load('lib/surah-pagination');
const seo = load('lib/seo');
const routing = load('lib/i18n/locale-routing');
const sitemap = load('lib/sitemap-data');
const xml = load('lib/sitemap-xml');
let slices = 0;
for (let number = 1; number <= 114; number++) {
  const count = pagination.getSurahAyahCount(number);
  const verses = Array.from({ length: count }, (_, i) => i + 1);
  const collected = [];
  for (let page = 1; page <= pagination.surahTotalPages(count); page++) {
    const limit = pagination.surahSsrLimit(count, page);
    // Model the backend's actual skip/take contract, including partial last pages.
    const result = verses.slice((page - 1) * limit, page * limit);
    const range = pagination.surahVerseRange(page, count);
    assert.equal(result[0], range.start, `surah ${number}, page ${page}: start`);
    assert.equal(result.at(-1), range.end, `surah ${number}, page ${page}: end`);
    collected.push(...result);
    for (const locale of ['en', 'ur', 'ps', 'fa']) {
      const meta = seo.surahSeo(number, { ayahCount: count, page, locale }).metadata;
      assert.equal(meta.robots.index, page === 1, `surah ${number}, page ${page}: index`);
      assert.equal(meta.robots.googleBot.index, page === 1, `surah ${number}, page ${page}: googleBot.index`);
      assert.equal(meta.robots.follow, true, `surah ${number}, page ${page}: follow`);
      if (page === 1) {
        assert.equal(meta.alternates.canonical, meta.alternates.languages[locale]);
      } else {
        assert.equal(meta.alternates.languages, undefined, `page ${page} should not emit hreflang alternates`);
      }
      assert.equal(new URL(meta.alternates.canonical).search, page > 1 ? `?page=${page}` : '');
    }
    slices++;
  }
  assert.deepEqual(collected, verses, `surah ${number}: no skipped or repeated verses`);
}
for (const input of ['255junk', '2.5', '-1', '0', '287', '', '1e2', 'Infinity']) {
  assert.equal(pagination.parseAyahNumber(input, 2), null, input);
}
assert.equal(pagination.parseAyahNumber('0255', 2), 255);
assert.equal(pagination.parseAyahNumber('255', 2), 255);
for (const locale of ['ur', 'ps', 'fa']) {
  assert.equal(routing.pathForUiLocale('/surahs', locale), `/${locale}`);
  assert.equal(routing.pathForUiLocale('/al-baqarah/255', locale), `/${locale}/al-baqarah/255`);
  // Shared sections are served under the locale prefix (proxy.ts rewrites them onto the English route).
  assert.equal(routing.pathForUiLocale('/articles/understanding-surah-al-fatihah', locale), `/${locale}/articles/understanding-surah-al-fatihah`);
  assert.equal(routing.pathForUiLocale('/settings', locale), `/${locale}/settings`);
  assert.ok(!seo.ayahSeo(2, 255, { locale }).metadata.description.startsWith('Read '));
}
// Interface-only locales keep the same page under their prefix; English drops the prefix.
assert.equal(routing.pathForUiLocale('/articles/understanding-surah-al-fatihah', 'fr'), '/fr/articles/understanding-surah-al-fatihah');
assert.equal(routing.pathForUiLocale('/al-baqarah/255', 'tr'), '/tr/al-baqarah/255');
assert.equal(routing.pathForUiLocale('/fr/settings', 'en'), '/settings');
const activeNames = sitemap.activeSitemapNames();
assert.ok(activeNames.includes('priority') && activeNames.includes('ayahs-batch-1'));
assert.ok(!activeNames.includes('ayahs-en-1') && !activeNames.includes('core'));
const entries = activeNames.flatMap(sitemap.sitemapEntries);
assert.equal(new Set(entries.map((e) => e.url)).size, entries.length);
assert.ok(entries.some((e) => e.url === `${seo.SITE_URL}/al-baqarah/255`));
for (const name of activeNames) {
  const chunk = sitemap.sitemapEntries(name);
  assert.ok(chunk.length > 0 && chunk.length <= 5000, `${name}: ${chunk.length} URLs (must be 1..5000)`);
}
assert.equal(seo.isVersePageIndexed('en'), true);
assert.equal(seo.isVersePageIndexed('ur'), true);
assert.equal(seo.isVersePageIndexed('ps'), false);
assert.equal(seo.isVersePageIndexed('fa'), false);
for (const locale of ['ur', 'ps', 'fa']) {
  assert.ok(entries.some((e) => e.url === `${seo.SITE_URL}/${locale}/al-baqarah`));
  // 2:255 is a featured ayah, so it is in priority.xml for all locales
  assert.ok(entries.some((e) => e.url === `${seo.SITE_URL}/${locale}/al-baqarah/255`));
  // A non-featured ayah like 12:24 is NOT in priority.xml or ayahs-batch-1.xml
  assert.ok(!entries.some((e) => e.url === `${seo.SITE_URL}/${locale}/yusuf/24`));
}
// Ordinary non-batch ayah stays indexable in en/ur (not in sitemap, still index,follow)
assert.ok(!entries.some((e) => e.url === `${seo.SITE_URL}/yusuf/24`));
assert.equal(seo.ayahSeo(12, 24, { locale: 'en' }).metadata.robots.index, true);
assert.equal(seo.ayahSeo(12, 24, { locale: 'ur' }).metadata.robots.index, true);
const rendered = xml.renderUrlset(entries);
const isoUtcRe = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
for (const match of rendered.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
  assert.ok(isoUtcRe.test(match[1]), `Inconsistent lastmod format: ${match[1]}`);
}
assert.ok(
  xml
    .renderSitemapIndex([{ loc: 'https://example.com/sitemap.xml', lastModified: '2026-04-09T00:00:00.000Z' }])
    .includes('<lastmod>2026-04-09T00:00:00.000Z</lastmod>'),
);
assert.ok(xml.renderUrlset([{ url: 'https://example.com/?a=1&b=2', changeFrequency: 'monthly', priority: 1 }]).includes('?a=1&amp;b=2'));
assert.equal((rendered.match(/<url>/g) || []).length, entries.length);
// Verify hreflang alternates exist on priority and batch sitemaps
const priorityXml = xml.renderUrlset(sitemap.sitemapEntries('priority'));
assert.ok(priorityXml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
assert.ok(priorityXml.includes('hreflang="x-default"'));
console.log(`SEO checks passed: ${slices} verse slices across all 114 surahs, four locales, URL validation and ${entries.length} sitemap URLs across ${activeNames.length} sitemaps.`);

for (const value of ['abc', '2junk', '-1', '0', '1e2', '2.5', '', ['2', '3'], '9007199254740992']) {
  assert.equal(pagination.parsePositiveInteger(value), null);
  assert.equal(pagination.readerPage(value, 8), 1);
  assert.equal(pagination.needsPageRedirect(value, 1), true);
}
assert.equal(pagination.readerPage(undefined, 8), 1);
assert.equal(pagination.needsPageRedirect(undefined, 1), false);
assert.equal(pagination.readerPage('999', 8), 8);
assert.equal(pagination.needsPageRedirect('999', 8), true);
assert.equal(pagination.readerPage('02', 8), 2);
assert.equal(pagination.needsPageRedirect('02', 2), true);
assert.equal(pagination.needsPageRedirect('2', 2), false);
assert.equal(pagination.needsPageRedirect('1', 1), true);
const robots = load('app/robots').default();
const blocked = robots.rules[0].disallow;
for (const publicPath of ['/login', '/register', '/forgot-password', '/reset-password', '/profile', '/bookmarks', '/settings', '/my-quran', '/reading-goal', '/hifz', '/feedback', '/search']) {
  assert.ok(!blocked.some((prefix) => publicPath.startsWith(prefix)), `${publicPath}: crawler must see noindex`);
}
assert.ok(blocked.includes('/admin'));
assert.ok(blocked.includes('/api/'));
console.log('Pagination normalization and robots/noindex checks passed.');

const articleMeta = seo.buildPageMetadata({
  title: 'Understanding Surah Al-Fatihah',
  description: 'An introduction to the opening chapter.',
  path: '/articles/understanding-surah-al-fatihah',
  type: 'article',
  image: { path: '/images/article_2.png', alt: 'Understanding Surah Al-Fatihah' },
  publishedTime: '2026-04-09',
});
assert.equal(articleMeta.openGraph.type, 'article');
assert.equal(articleMeta.openGraph.publishedTime, '2026-04-09');
assert.equal(articleMeta.openGraph.images[0].url, `${seo.SITE_URL}/images/article_2.png`);
assert.equal(articleMeta.twitter.images[0], articleMeta.openGraph.images[0].url);
assert.equal(seo.buildPageMetadata({ title: 'Home', description: 'Home' }).openGraph.images[0].url, `${seo.SITE_URL}/opengraph-image`);
assert.equal(seo.ayahSeo(2, 255).heading, 'Ayatul Kursi (Verse of the Throne) — Al-Baqarah 2:255');
assert.ok(seo.ayahSeo(2, 255, { locale: 'ur' }).heading.startsWith('آیت الکرسی'));
for (const ayah of [285, 286]) {
  assert.ok(entries.some((e) => e.url === `${seo.SITE_URL}/al-baqarah/${ayah}`));
  // 2:285 and 2:286 are featured ayahs (Amanar-Rasul / last 2 ayahs of Baqarah), so they are indexed in all locales
  for (const locale of ['ur', 'ps', 'fa']) {
    assert.equal(seo.ayahSeo(2, ayah, { locale }).metadata.robots.index, true);
  }
}
// Non-featured ayah (e.g., 12:24) is noindex in ps and fa
assert.equal(seo.ayahSeo(12, 24, { locale: 'ps' }).metadata.robots.index, false);
assert.equal(seo.ayahSeo(12, 24, { locale: 'fa' }).metadata.robots.index, false);
console.log('Article previews, verse headings and featured verse sitemap checks passed.');


const { NextRequest } = require('next/server');
const { proxy } = load('proxy');
const { getSurahPath } = load('lib/surah-meta');
for (let number = 1; number <= 114; number++) {
  for (const zeros of ['0', '00', '000']) {
    const request = new NextRequest(`https://quranpilot.com/surah/${zeros}${number}?page=2&trans=en-sahih-international&utm_source=seo`);
    const response = proxy(request);
    assert.equal(response.status, 301);
    const destination = new URL(response.headers.get('location'));
    assert.equal(destination.pathname, getSurahPath(number));
    assert.equal(destination.search, request.nextUrl.search);
  }
}
assert.equal(proxy(new NextRequest('https://quranpilot.com/surah/02', { method: 'HEAD' })).status, 301);
// Common alternate numeric routes → 301 canonical slug
for (const [from, to] of [
  ['/surah', '/surahs'],
  ['/surah/', '/surahs'],
  ['/surah/67', '/al-mulk'],
  ['/surah/1-al-fatihah', '/al-fatihah'],
  ['/surah/2-al-baqarah', '/al-baqarah'],
  ['/67', '/al-mulk'],
  ['/2/255', '/al-baqarah/255'],
  ['/surah/2/255', '/al-baqarah/255'],
  ['/ur/67', '/ur/al-mulk'],
  ['/ur/2/255', '/ur/al-baqarah/255'],
]) {
  const res = proxy(new NextRequest(`https://quranpilot.com${from}`));
  assert.equal(res.status, 301, `${from} should 301`);
  assert.equal(new URL(res.headers.get('location')).pathname, to, `${from} → ${to}`);
}
// www → apex and http → https in a single hop (even combined with legacy path)
{
  const wwwRes = proxy(new NextRequest('https://www.quranpilot.com/surah/67?page=2', {
    headers: { host: 'www.quranpilot.com', 'x-forwarded-proto': 'https' },
  }));
  assert.equal(wwwRes.status, 301);
  assert.equal(wwwRes.headers.get('location'), 'https://quranpilot.com/al-mulk?page=2');

  const httpRes = proxy(new NextRequest('http://quranpilot.com/al-mulk', {
    headers: { host: 'quranpilot.com', 'x-forwarded-proto': 'http' },
  }));
  assert.equal(httpRes.status, 301);
  assert.equal(httpRes.headers.get('location'), 'https://quranpilot.com/al-mulk');
}
for (const path of ['/surah/0', '/surah/000', '/surah/0115', '/surah/02junk', '/al-baqarah']) {
  assert.equal(proxy(new NextRequest(`https://quranpilot.com${path}`)).headers.get('location'), null);
}
assert.equal(proxy(new NextRequest('https://quranpilot.com/surah/02', {
  method: 'POST', headers: { 'next-action': 'invalid' },
})).status, 400);
console.log('All 301 canonical host, www/http, and legacy/numeric surah+ayah redirects passed.');

// A loading.tsx above these routes streams a 200 before notFound() can run (soft 404).
{
  const fs = require('node:fs');
  const path = require('node:path');
  const app = path.join(__dirname, '..', 'src', 'app');
  for (const dir of ['', 'learning-plans', 'learning-plans/[slug]', 'learning-plans/[slug]/[day]']) {
    assert.ok(
      !fs.existsSync(path.join(app, dir, 'loading.tsx')),
      `app/${dir}/loading.tsx would make unknown learning plan URLs return 200; keep it inside a route group`,
    );
  }
  console.log('Learning plan soft-404 guard passed.');
}

// Utility and personal pages: X-Robots-Tag header, nofollow on auth links, absent from sitemaps.
{
  const noindexPaths = ['/login', '/register', '/search', '/bookmarks', '/settings', '/my-quran', '/reading-goal', '/feedback'];
  for (const p of noindexPaths) {
    for (const prefix of ['', '/ur', '/ps', '/fa']) {
      for (const query of ['', '?returnUrl=%2Fal-mulk', '?q=test']) {
        for (const method of ['GET', 'HEAD']) {
          const url = `https://quranpilot.com${prefix}${p}${query}`;
          assert.equal(proxy(new NextRequest(url, { method })).headers.get('x-robots-tag'), 'noindex, follow', `${method} ${url}`);
        }
      }
      assert.ok(!entries.some((e) => new URL(e.url).pathname === `${prefix}${p}`), `${prefix}${p} must not be in a sitemap`);
    }
  }
  for (const p of ['/', '/al-mulk', '/ur/ya-sin', '/al-baqarah/255', '/surahs']) {
    assert.equal(proxy(new NextRequest(`https://quranpilot.com${p}`)).headers.get('x-robots-tag'), null, `${p} must stay indexable`);
  }
  const { relForHref } = load('lib/auth-redirect');
  for (const href of ['/login', '/register', '/login?returnUrl=%2Fal-mulk', '/ur/register', '/register#top', 'https://quranpilot.com/login', 'https://www.quranpilot.com/register?x=1']) {
    assert.equal(relForHref(href), 'nofollow', href);
  }
  assert.equal(relForHref('/login', 'noopener nofollow'), 'noopener nofollow');
  for (const href of ['/', '/al-mulk', '/articles/login', '/login-help', 'https://example.com/login', '//example.com/login']) {
    assert.equal(relForHref(href), undefined, href);
  }
  console.log('Noindex headers, auth link nofollow and sitemap exclusion checks passed.');
}
