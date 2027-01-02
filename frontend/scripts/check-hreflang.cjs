/* Run with node scripts/check-hreflang.cjs.
 * Verifies hreflang alternates and sitemap reciprocal links across all supported locales:
 * 1. Checks in-memory metadata generators (surahSeo, juzSeo, ayahSeo, topicMetadata, sitemaps)
 * 2. If a live server is running (CHECK_BASE_URL or SEO_BASE_URL), fetches sample URLs over HTTP.
 */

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
  const localRequire = (name) => (name.startsWith('@/') ? load(name.slice(2)) : require(name));
  new Function('require', 'module', 'exports', output)(localRequire, module, module.exports);
  return module.exports;
}

const seo = load('lib/seo');
const topics = load('lib/topics');
const sitemap = load('lib/sitemap-data');
const ayahPolicy = load('lib/seo/ayah-policy');

console.log('--- Checking Hreflang Alternates & Sitemap Integrity ---');

// 1. Homepage Alternates
const homeAlternates = seo.hreflangAlternates('/');
assert.ok(homeAlternates, 'Home alternates must exist');
assert.equal(homeAlternates['en'], `${seo.SITE_URL}/`);
assert.equal(homeAlternates['ur'], `${seo.SITE_URL}/ur`);
assert.equal(homeAlternates['ps'], `${seo.SITE_URL}/ps`);
assert.equal(homeAlternates['fa'], `${seo.SITE_URL}/fa`);
assert.equal(homeAlternates['x-default'], `${seo.SITE_URL}/`);
console.log('✓ Home hreflang alternates verified (en, ur, ps, fa, x-default)');

// 2. Surah Alternates across all locales (e.g. Al-Fatihah, Al-Baqarah, Al-Kahf, Yasin)
for (const surahNum of [1, 2, 18, 36, 114]) {
  for (const loc of ['en', 'ur', 'ps', 'fa']) {
    const s = seo.surahSeo(surahNum, { locale: loc, page: 1 });
    const langs = s.metadata.alternates && s.metadata.alternates.languages;
    assert.ok(langs, `Surah ${surahNum} [${loc}] must have language alternates`);
    assert.equal(langs['en'], `${seo.SITE_URL}/${s.path.replace(/^\//, '')}`);
    assert.equal(langs['ur'], `${seo.SITE_URL}/ur/${s.path.replace(/^\//, '')}`);
    assert.equal(langs['ps'], `${seo.SITE_URL}/ps/${s.path.replace(/^\//, '')}`);
    assert.equal(langs['fa'], `${seo.SITE_URL}/fa/${s.path.replace(/^\//, '')}`);
    assert.equal(langs['x-default'], `${seo.SITE_URL}/${s.path.replace(/^\//, '')}`);
    assert.equal(s.metadata.robots.index, true, `Surah ${surahNum} [${loc}] page 1 must be indexed`);
  }

  // Page 2 must be noindex, follow with NO language alternates
  const p2 = seo.surahSeo(surahNum, { locale: 'en', page: 2 });
  assert.equal(p2.metadata.robots.index, false, `Surah ${surahNum} page 2 must be noindex`);
  assert.equal(p2.metadata.alternates.languages, undefined, `Surah ${surahNum} page 2 must not have alternates`);
}
console.log('✓ Surah hreflang alternates verified across locales, with page 2 noindex rule');

// 3. Juz Alternates (en and ur only)
for (const juzNum of [1, 15, 30]) {
  for (const loc of ['en', 'ur']) {
    const j = seo.juzSeo(juzNum, 1, loc);
    const langs = j.alternates && j.alternates.languages;
    assert.ok(langs, `Juz ${juzNum} [${loc}] must have alternates`);
    assert.equal(langs['en'], `${seo.SITE_URL}/juz/${juzNum}`);
    assert.equal(langs['ur'], `${seo.SITE_URL}/ur/juz/${juzNum}`);
    assert.equal(langs['x-default'], `${seo.SITE_URL}/juz/${juzNum}`);
    assert.equal(langs['ps'], undefined, 'Juz must not claim Pashto version');
    assert.equal(langs['fa'], undefined, 'Juz must not claim Farsi version');
  }
}
console.log('✓ Juz hreflang alternates verified (en + ur reciprocal, ps/fa omitted)');

// 4. Ayah Alternates (Featured vs Regular)
// 4a. Featured ayah (2:255 Ayatul Kursi) -> all 4 locales indexable
for (const loc of ['en', 'ur', 'ps', 'fa']) {
  const a = seo.ayahSeo(2, 255, { locale: loc });
  const langs = a.metadata.alternates && a.metadata.alternates.languages;
  assert.ok(langs, `Ayah 2:255 [${loc}] must have alternates`);
  assert.equal(langs['en'], `${seo.SITE_URL}/al-baqarah/255`);
  assert.equal(langs['ur'], `${seo.SITE_URL}/ur/al-baqarah/255`);
  assert.equal(langs['ps'], `${seo.SITE_URL}/ps/al-baqarah/255`);
  assert.equal(langs['fa'], `${seo.SITE_URL}/fa/al-baqarah/255`);
  assert.equal(langs['x-default'], `${seo.SITE_URL}/al-baqarah/255`);
  assert.equal(a.metadata.robots.index, true);
}
console.log('✓ Featured ayah 2:255 hreflang verified across all 4 locales');

// 4b. Non-featured ayah (e.g. 12:24 Yusuf 24) -> en + ur indexable, ps + fa noindex with NO alternates
for (const loc of ['en', 'ur']) {
  const a = seo.ayahSeo(12, 24, { locale: loc });
  const langs = a.metadata.alternates && a.metadata.alternates.languages;
  assert.ok(langs, `Ayah 12:24 [${loc}] must have alternates`);
  assert.equal(langs['en'], `${seo.SITE_URL}/yusuf/24`);
  assert.equal(langs['ur'], `${seo.SITE_URL}/ur/yusuf/24`);
  assert.equal(langs['x-default'], `${seo.SITE_URL}/yusuf/24`);
  assert.equal(langs['ps'], undefined);
  assert.equal(langs['fa'], undefined);
  assert.equal(a.metadata.robots.index, true);
}
for (const loc of ['ps', 'fa']) {
  const a = seo.ayahSeo(12, 24, { locale: loc });
  assert.equal(a.metadata.robots.index, false, `Ayah 12:24 [${loc}] must be noindex`);
  assert.equal(a.metadata.alternates.languages, undefined, `Ayah 12:24 [${loc}] must have no alternates`);
}
console.log('✓ Non-featured ayah 12:24 verified: en+ur indexed & reciprocal, ps+fa noindex & no alternates');

// 5. Topic Collections (4-quls, manzil, etc. -> en + ur only)
for (const slug of ['4-quls', 'surahs-to-read-on-friday', 'manzil']) {
  const topic = topics.getTopic(slug);
  assert.ok(topic, `Topic ${slug} must exist`);
  for (const loc of ['en', 'ur']) {
    const meta = seo.buildPageMetadata({
      title: `${topic.copy[loc].title} | ${seo.SITE_NAME}`,
      description: topic.copy[loc].description,
      path: topics.topicPath(loc, topic.slug),
      locale: loc,
      type: 'article',
      hreflangLanguages: {
        en: seo.absoluteUrl(topics.topicPath('en', topic.slug)),
        ur: seo.absoluteUrl(topics.topicPath('ur', topic.slug)),
        'x-default': seo.absoluteUrl(topics.topicPath('en', topic.slug)),
      },
    });
    const langs = meta.alternates && meta.alternates.languages;
    assert.ok(langs, `Topic ${slug} [${loc}] must have alternates`);
    assert.equal(langs['en'], `${seo.SITE_URL}/${slug}`);
    assert.equal(langs['ur'], `${seo.SITE_URL}/ur/${slug}`);
    assert.equal(langs['x-default'], `${seo.SITE_URL}/${slug}`);
  }
}
console.log('✓ Topic collection hreflang verified (en + ur reciprocal)');

// 6. Non-translated Pages have NO non-existent alternates
const articleMeta = seo.buildPageMetadata({
  title: 'Sample Article',
  description: 'Test',
  path: '/articles/sample',
});
assert.equal(articleMeta.alternates.languages, undefined, 'Single-locale pages must not emit alternates');
console.log('✓ Non-translated single-locale pages omit alternates');

// 7. Sitemaps have reciprocal xhtml:link alternates
const priorityMap = sitemap.sitemapEntries('priority');
assert.ok(priorityMap.length > 500, 'priority sitemap must contain homes, surahs, juz, collections, and featured ayahs');
const sampleSurahEntries = priorityMap.filter((e) => e.url.endsWith('/al-fatihah') || e.url.endsWith('/al-baqarah'));
assert.ok(sampleSurahEntries.length >= 4);
for (const entry of sampleSurahEntries) {
  assert.ok(entry.alternates && entry.alternates.length === 5, 'Surah sitemap entry must have 5 alternates');
}

const batch1Map = sitemap.sitemapEntries('ayahs-batch-1');
assert.ok(batch1Map.length > 0, 'ayahs-batch-1 sitemap must be non-empty');
for (const entry of batch1Map.slice(0, 10)) {
  assert.ok(entry.alternates && entry.alternates.length === 3, 'Ordinary batch ayah entry must have en/ur/x-default alternates');
}
console.log(`✓ Sitemaps contain valid reciprocal xhtml:link alternates (priority=${priorityMap.length}, ayahs-batch-1=${batch1Map.length})`);

// 8. Optional Live HTTP Check
const liveBase = process.env.CHECK_BASE_URL || process.env.SEO_BASE_URL;
async function runLiveChecks() {
  if (!liveBase) {
    console.log('\n(Set CHECK_BASE_URL=http://localhost:3000 to test against live server)');
    return;
  }
  console.log(`\nRunning live HTTP checks against ${liveBase}...`);
  const samplePaths = [
    '/', '/ur', '/ps', '/fa',
    '/al-fatihah', '/ur/al-fatihah', '/ps/al-fatihah', '/fa/al-fatihah',
    '/al-baqarah', '/ur/al-baqarah', '/ps/al-baqarah', '/fa/al-baqarah',
    '/al-kahf', '/ur/al-kahf', '/ps/al-kahf', '/fa/al-kahf',
    '/juz/1', '/ur/juz/1', '/juz/30', '/ur/juz/30',
    '/al-baqarah/255', '/ur/al-baqarah/255', '/ps/al-baqarah/255', '/fa/al-baqarah/255',
    '/al-baqarah/1', '/ur/al-baqarah/1',
    '/4-quls', '/ur/4-quls',
    '/about', '/ur/about', '/ps/about', '/fa/about',
    '/contact', '/ur/contact', '/ps/contact', '/fa/contact',
  ];

  for (const p of samplePaths) {
    const res = await fetch(`${liveBase}${p}`, {
      headers: { 'User-Agent': 'Googlebot' },
      signal: AbortSignal.timeout(10000),
    });
    assert.equal(res.status, 200, `Expected 200 for ${p}`);
    const html = await res.text();
    assert.ok(!html.includes('content="noindex'), `Indexed page ${p} must not contain noindex`);
  }
  console.log(`✓ All ${samplePaths.length} live sample paths returned 200 without noindex`);
}

runLiveChecks().then(() => {
  console.log('\nAll hreflang and sitemap checks passed successfully!');
}).catch((err) => {
  console.error('\nError running live checks:', err);
  process.exit(1);
});
