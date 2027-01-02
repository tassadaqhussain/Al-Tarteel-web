/* Run with node scripts/test-seo-tools.cjs (npm run test:seo-tools).
 * SEO guards for /tools: metadata, duplicate titles, canonicals, JSON-LD validity,
 * hreflang (none: English only), sitemap consistency, robots, llms.txt, analytics
 * privacy, server-rendered content. Set TOOLS_BASE_URL to also fetch live HTML (no-JS check). */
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
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText;
  const localRequire = (name) => (name.startsWith('@/') ? load(name.slice(2)) : require(name));
  new Function('require', 'module', 'exports', output)(localRequire, module, module.exports);
  return module.exports;
}
const tools = load('lib/seo/tools');
const sitemap = load('lib/sitemap-data');
const analytics = load('lib/seo/tools-analytics');
const SITE = 'https://quranpilot.com';
const pages = tools.TOOL_PAGE_LIST;

// 1. Metadata, uniqueness, canonical, no hreflang
const titles = new Set();
const descriptions = new Set();
for (const page of pages) {
  const meta = tools.toolMetadata(page.key);
  const title = typeof meta.title === 'string' ? meta.title : meta.title.absolute;
  assert.ok(title && title.length > 10, `${page.key}: title`);
  assert.ok(meta.description && meta.description.length > 50, `${page.key}: description`);
  assert.ok(!titles.has(title), `duplicate title: ${title}`);
  assert.ok(!descriptions.has(meta.description), `duplicate description: ${page.key}`);
  titles.add(title);
  descriptions.add(meta.description);
  assert.equal(meta.alternates.canonical, `${SITE}${page.path}`, `${page.key}: canonical`);
  assert.equal(meta.alternates.languages, undefined, `${page.key}: English-only pages must not emit hreflang`);
  assert.equal(meta.robots.index, true, `${page.key}: indexable`);
  assert.ok(!/review(ed)? by|fatwa-approved|authoritative/i.test(meta.description), `${page.key}: no authority claim`);
}
const priv = tools.toolPrivateMetadata('Result', '/tools/zakat-calculator');
assert.equal(priv.robots.index, false, 'private tool state must be noindex');

// 2. JSON-LD validity and forbidden claims
const FORBIDDEN = ['AggregateRating', 'Review', 'reviewedBy', 'Rating', 'Person'];
function walk(node, fn) {
  if (Array.isArray(node)) return node.forEach((n) => walk(n, fn));
  if (node && typeof node === 'object') { fn(node); Object.values(node).forEach((n) => walk(n, fn)); }
}
for (const page of pages) {
  const blocks = tools.toolJsonLd(page.key);
  const json = JSON.parse(JSON.stringify(blocks));
  assert.ok(json.length >= 2, `${page.key}: json-ld blocks`);
  const types = json.map((b) => b['@type']);
  assert.equal(types.filter((t) => t === 'BreadcrumbList').length, 1, `${page.key}: exactly one BreadcrumbList`);
  if (page.kind === 'calculator') assert.ok(types.includes('WebApplication'), `${page.key}: WebApplication`);
  if (page.kind === 'guide' || page.kind === 'methodology') assert.ok(types.includes('Article'));
  assert.ok(!types.includes('FAQPage'), `${page.key}: no FAQPage without visible Q&A`);
  for (const block of json) {
    assert.equal(block['@context'], 'https://schema.org');
    assert.ok(block['@type']);
    walk(block, (o) => {
      for (const f of FORBIDDEN) {
        assert.ok(o['@type'] !== f && !(f in o), `${page.key}: forbidden ${f}`);
      }
      for (const [k, v] of Object.entries(o)) {
        if (['url', 'item', 'mainEntityOfPage'].includes(k) && typeof v === 'string') {
          assert.ok(v.startsWith(`${SITE}`), `${page.key}: absolute canonical URL for ${k}`);
        }
      }
    });
    if (block['@type'] === 'BreadcrumbList') {
      block.itemListElement.forEach((it, i) => assert.equal(it.position, i + 1));
      assert.equal(block.itemListElement.at(-1).item, `${SITE}${page.path}`);
    }
    if (block['@type'] === 'Article') {
      assert.equal(block.author['@type'], 'Organization');
      assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(block.dateModified));
    }
  }
}

// 3. Sitemap consistency
const priority = sitemap.sitemapEntries('priority');
for (const page of pages) {
  const entries = priority.filter((e) => e.url === `${SITE}${page.path}`);
  assert.equal(entries.length, 1, `${page.key}: exactly one sitemap entry`);
  assert.equal(entries[0].alternates, undefined, `${page.key}: no sitemap hreflang`);
}
for (const name of sitemap.SITEMAP_NAMES) {
  for (const e of sitemap.sitemapEntries(name)) {
    if (!/\/tools(\/|$)/.test(e.url)) continue;
    assert.ok(pages.some((p) => `${SITE}${p.path}` === e.url), `unexpected tools URL in sitemap: ${e.url}`);
    assert.ok(!e.url.includes('?') && !e.url.includes('#'), `no parameter URLs: ${e.url}`);
    assert.ok(!/\/(ur|ps|fa)\/tools/.test(e.url), 'no localized tool URLs until translated');
  }
}

// 4. Every sitemap URL has a real route file (catches pages listed before they exist)
const missing = [];
for (const page of pages) {
  if (!fs.existsSync(path.join(root, 'app', ...page.path.split('/').filter(Boolean), 'page.tsx'))) missing.push(page.path);
}
if (missing.length) {
  if (process.env.TOOLS_ALLOW_MISSING_ROUTES === '1') console.warn(`WARN routes not yet created: ${missing.join(', ')}`);
  else assert.fail(`sitemap lists tool routes with no page.tsx: ${missing.join(', ')} (set TOOLS_ALLOW_MISSING_ROUTES=1 while the calculators are in progress)`);
}

// 5. Server-rendered content: content pages must not be client components
for (const page of pages) {
  const file = path.join(root, 'app', ...page.path.split('/').filter(Boolean), 'page.tsx');
  if (!fs.existsSync(file)) continue;
  const src = fs.readFileSync(file, 'utf8');
  assert.ok(!/^\s*['"]use client['"]/.test(src), `${page.path}: page must be a server component (content in HTML without JS)`);
  assert.ok(/toolMetadata\(|generateMetadata/.test(src), `${page.path}: sets metadata`);
}

// 6. robots.ts source: crawlers named, tools not disallowed, AI training blocked unless opted in
const robotsSrc = fs.readFileSync(path.join(root, 'app/robots.ts'), 'utf8');
for (const bot of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'PerplexityBot']) assert.ok(robotsSrc.includes(`'${bot}'`), bot);
const TRAINING_BOTS = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'];
const SEARCH_BOTS = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot'];
const robots = load('app/robots').default;
// A crawler obeys the groups that name it; `*` applies only when none does.
const groupsFor = (rules, bot) => {
  const named = rules.filter((r) => [r.userAgent].flat().includes(bot));
  return named.length ? named : rules.filter((r) => [r.userAgent].flat().includes('*'));
};
const blocked = (rules, bot) => groupsFor(rules, bot).some((r) => [r.disallow].flat().includes('/'));
const previousTraining = process.env.ALLOW_AI_TRAINING;
delete process.env.ALLOW_AI_TRAINING;
const byDefault = robots().rules;
for (const bot of TRAINING_BOTS) {
  assert.ok(blocked(byDefault, bot), `${bot} must be blocked by default`);
  assert.ok(!groupsFor(byDefault, bot).some((r) => r.allow), `${bot} must not also be allowed`);
}
for (const bot of SEARCH_BOTS) assert.ok(!blocked(byDefault, bot), `${bot} must stay allowed`);
process.env.ALLOW_AI_TRAINING = 'true';
for (const bot of TRAINING_BOTS) assert.ok(!blocked(robots().rules, bot), `${bot} allowed when opted in`);
if (previousTraining === undefined) delete process.env.ALLOW_AI_TRAINING;
else process.env.ALLOW_AI_TRAINING = previousTraining;
assert.ok(!/['"]\/tools/.test(robotsSrc), 'robots.txt must not disallow /tools');

// 6b. Locale-prefixed tool URLs (/ur/tools...) must not 404 (the language banner suggests them);
// they render the English page whose canonical stays the English URL.
assert.ok(/SHARED_SECTIONS = new Set\(\[[\s\S]*'tools'/.test(fs.readFileSync(path.join(root, 'proxy.ts'), 'utf8')), "proxy SHARED_SECTIONS must include 'tools'");

// 7. llms.txt lists the tools and carries the unreviewed caveat
async function checkLlms() {
  const llms = await (await load('app/llms.txt/route').GET()).text();
  for (const page of pages) assert.ok(llms.includes(`${SITE}${page.path})`), `llms.txt missing ${page.path}`);
  assert.ok(/not been reviewed by a qualified scholar/.test(llms));
}

// 8. Analytics privacy
assert.equal(analytics.buildToolEvent('calculator_complete', { tool: 'zakat-calculator', outcome: 'due' }).params.outcome, 'due');
const dirty = analytics.buildToolEvent('calculator_complete', {
  tool: 'zakat-calculator', amount: '12000', zakat: '300', heirs: 'wife,son', relation: 'father', outcome: '5000', note: 'a@b.com',
});
assert.deepEqual(dirty.params, { tool: 'zakat-calculator' }, 'unknown/valued params must be dropped');
assert.equal(analytics.buildToolEvent('amount_entered', {}), null);
const analyticsSrc = fs.readFileSync(path.join(root, 'lib/seo/tools-analytics.ts'), 'utf8');
assert.ok(!/location\.(href|search)/.test(analyticsSrc));

// 9. Optional live no-JS check
(async () => {
  await checkLlms();
  const base = process.env.TOOLS_BASE_URL;
  if (base) {
    for (const page of pages) {
      const res = await fetch(`${base}${page.path}`);
      assert.equal(res.status, 200, `${page.path}: status`);
      const html = await res.text();
      assert.ok(/<h1[^>]*>/.test(html), `${page.path}: server-rendered h1`);
      assert.ok(html.includes('application/ld+json'), `${page.path}: JSON-LD in HTML`);
      assert.ok(html.includes(`rel="canonical" href="${SITE}${page.path}"`) || html.includes(`href="${SITE}${page.path}" rel="canonical"`), `${page.path}: canonical in HTML`);
    }
    console.log(`live no-JS checks ok (${pages.length} pages)`);
  }
  console.log(`test-seo-tools: ok (${pages.length} pages)`);
})().catch((e) => { console.error(e); process.exit(1); });
