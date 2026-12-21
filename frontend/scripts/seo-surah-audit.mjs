/**
 * Per-surah SEO audit: every surah x every content locale (en, ur, ps, fa).
 * Fetches pages as Googlebot would (plain GET, no JS) and writes one CSV row per page.
 *
 * Env: SEO_BASE_URL (default http://localhost:3107), SEO_SURAH_OUT (default seo-reports/surah-audit-114.csv),
 *      SEO_GSC_FILES (comma-separated Search Console JSON exports with dimensions [query,page]; optional),
 *      SEO_SURAH_CONCURRENCY (default 4)
 * Google index status is NOT inferred here: it must come from Search Console (see docs/seo/surah-indexing-report.md).
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const base = (process.env.SEO_BASE_URL || 'http://localhost:3107').replace(/\/$/, '');
const out = process.env.SEO_SURAH_OUT || 'seo-reports/surah-audit-114.csv';
const conc = Number(process.env.SEO_SURAH_CONCURRENCY ?? 4);
const LOCALES = ['en', 'ur', 'ps', 'fa'];
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' };
const dec = (s) => s?.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
const attr = (tag, n) => tag.match(new RegExp(`${n}=("([^"]*)"|'([^']*)')`, 'i'))?.slice(2).find(Boolean);

const sitemapIdx = await (await fetch(`${base}/sitemap.xml`, { headers: UA })).text();
const inSitemap = new Set();
for (const m of sitemapIdx.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const p = new URL(m[1]).pathname;
  const x = await (await fetch(`${base}${p}`, { headers: UA })).text();
  for (const l of x.matchAll(/<loc>([^<]+)<\/loc>/g)) inSitemap.add(new URL(l[1]).pathname);
}

// slugs + names come from the surahs sitemap/hub so the audit needs no app imports
const surahsSm = [...inSitemap].filter((p) => /^\/[a-z0-9-]+$/.test(p));
const meta = JSON.parse(readFileSync(new URL('./data/surah-slugs.json', import.meta.url), 'utf8'));

async function get(path) {
  const t0 = performance.now();
  const res = await fetch(`${base}${path}`, { redirect: 'manual', headers: UA, signal: AbortSignal.timeout(30000) });
  const ttfb = Math.round(performance.now() - t0);
  const html = res.status === 200 ? await res.text() : '';
  return { res, html, ms: Math.round(performance.now() - t0), ttfb };
}

const hubPaths = ['/', '/surahs', '/4-quls', '/5-surahs', '/surahs-of-virtue', '/surahs-to-read-on-friday', '/surahs-before-sleeping',
  '/short-surahs-for-prayer', '/quran-english-translation', '/quran-urdu-translation', '/quran-pashto-translation',
  '/quran-persian-translation', '/quran-transliteration', '/reciters', '/tajweed', '/learning-plans',
  ...Array.from({ length: 30 }, (_, i) => `/juz/${i + 1}`)];
const linksFrom = new Map(); // source path -> Set(target paths)
const hubOk = {};
async function crawlLinks(path) {
  const { res, html } = await get(path);
  hubOk[path] = res.status;
  const set = new Set();
  for (const m of html.matchAll(/<a\s[^>]*href="([^"#]+)"/gi)) {
    const h = m[1].replace(/^https:\/\/quranpilot\.com/, '').split('?')[0].replace(/\/$/, '') || '/';
    if (h.startsWith('/') && !h.startsWith('//')) set.add(h);
  }
  linksFrom.set(path, set);
  return { html };
}

const rows = [];
const jobs = [];
for (const s of meta) if (!process.env.SEO_ONLY || process.env.SEO_ONLY.split(',').includes(s.slug)) for (const loc of LOCALES) jobs.push({ s, loc, path: `${loc === 'en' ? '' : '/' + loc}/${s.slug}` });

let i = 0;
await Promise.all(Array.from({ length: conc }, async () => {
  while (i < jobs.length) {
    const { s, loc, path } = jobs[i++];
    const r = { number: s.number, slug: s.slug, name: s.name, arabic: s.arabic, locale: loc, url: `https://quranpilot.com${path}`, path };
    try {
      const { res, html, ttfb, ms } = await get(path);
      r.status = res.status; r.ttfb_ms = ttfb; r.total_ms = ms;
      r.x_robots = res.headers.get('x-robots-tag') || '';
      r.cache_control = res.headers.get('cache-control') || '';
      r.in_sitemap = inSitemap.has(path);
      if (res.status === 200) {
        const head = html.slice(0, html.indexOf('</head>'));
        r.title = dec(head.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim()) || '';
        const metas = [...head.matchAll(/<meta\s[^>]*>/gi)].map((m) => m[0]);
        const mv = (k) => dec(metas.map((t) => (attr(t, 'name') === k || attr(t, 'property') === k ? attr(t, 'content') : null)).find((v) => v != null)) || '';
        r.description = mv('description');
        r.meta_robots = mv('robots');
        const links = [...head.matchAll(/<link\s[^>]*>/gi)].map((m) => m[0]);
        r.canonical = links.map((t) => (attr(t, 'rel') === 'canonical' ? attr(t, 'href') : null)).find(Boolean) || '';
        r.hreflang_count = links.filter((t) => attr(t, 'rel') === 'alternate' && attr(t, 'hreflang')).length;
        r.html_lang = html.match(/<html[^>]*\slang="([^"]*)"/i)?.[1] || '';
        r.h1 = dec([...html.matchAll(/<h1[\s>]([\s\S]*?)<\/h1>/gi)].map((m) => m[1].replace(/<[^>]+>/g, '').trim()).join(' | ')) || '';
        r.h1_count = [...html.matchAll(/<h1[\s>]/gi)].length;
        r.ayah_markers = new Set([...html.matchAll(/id="ayah-number-(\d+)"/g)].map((m) => m[1])).size;
        r.arabic_chars = (html.match(/[\u0600-\u06FF]/g) || []).length;
        r.html_kb = Math.round(html.length / 1024);
        const types = [];
        let jsonldBad = 0;
        for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
          try {
            const j = JSON.parse(m[1]);
            for (const n of [].concat(j['@graph'] ?? j)) types.push([].concat(n['@type']).join('+'));
          } catch { jsonldBad++; }
        }
        r.jsonld_types = types.join(' ');
        r.jsonld_invalid = jsonldBad;
        r.noscript_free = true;
      }
    } catch (e) { r.status = 0; r.error = e.message; }
    rows.push(r);
  }
}));

for (let k = 0; k < hubPaths.length; k += conc)
  await Promise.all(hubPaths.slice(k, k + conc).map(crawlLinks));
for (const r of rows.filter((x) => x.locale === 'en')) linksFrom.set(r.path, linksFrom.get(r.path) ?? new Set());

// incoming hub links + BFS crawl depth from home over the fetched English graph
const incoming = new Map();
for (const [src, tgts] of linksFrom) for (const t of tgts) (incoming.get(t) ?? incoming.set(t, new Set()).get(t)).add(src);
const depth = new Map([['/', 0]]);
const q = ['/'];
while (q.length) {
  const cur = q.shift();
  for (const t of linksFrom.get(cur) ?? []) if (!depth.has(t)) { depth.set(t, depth.get(cur) + 1); q.push(t); }
}
// surah pages linking to each other count as incoming too (fetched in the loop above only for status; hubs cover depth)
const dupTitle = new Map();
for (const r of rows) if (r.title) dupTitle.set(r.title, (dupTitle.get(r.title) ?? 0) + 1);

// optional Search Console aggregation (lower bound: anonymised queries are not exported)
const gsc = new Map();
for (const f of (process.env.SEO_GSC_FILES || '').split(',').filter(Boolean)) {
  for (const row of JSON.parse(readFileSync(f, 'utf8')).rows) {
    const [query, page] = row.keys;
    const p = new URL(page).pathname;
    const g = gsc.get(p) ?? { imp: 0, clk: 0, wpos: 0, top: null };
    g.imp += row.impressions; g.clk += row.clicks; g.wpos += row.position * row.impressions;
    if (!g.top || row.impressions > g.top.imp) g.top = { q: query, imp: row.impressions, pos: row.position };
    gsc.set(p, g);
  }
}

for (const r of rows) {
  const issues = [];
  if (r.status !== 200) issues.push(`status ${r.status}`);
  else {
    if (!r.title) issues.push('no title');
    if (!r.description) issues.push('no description');
    if (r.canonical !== r.url) issues.push(`canonical ${r.canonical || 'missing'}`);
    if (/noindex/i.test(r.meta_robots + r.x_robots)) issues.push('noindex');
    if (r.h1_count !== 1) issues.push(`h1 x${r.h1_count}`);
    if (!r.in_sitemap) issues.push('not in sitemap');
    if (r.ayah_markers === 0 && r.arabic_chars < 300) issues.push('no server-rendered Quran text');
    if (dupTitle.get(r.title) > 1) issues.push('duplicate title');
    if (r.jsonld_invalid) issues.push('invalid JSON-LD');
    if (r.title && r.title.length > 70) issues.push(`long title ${r.title.length}`);
    if (!r.jsonld_types) issues.push('no JSON-LD');
  }
  r.title_len = r.title?.length ?? 0;
  r.incoming_hub_links = incoming.get(r.path)?.size ?? 0;
  r.crawl_depth = depth.get(r.path) ?? '';
  const g = gsc.get(r.path);
  r.gsc_impressions_6m = g?.imp ?? 0; r.gsc_clicks_6m = g?.clk ?? 0;
  r.gsc_avg_position = g?.imp ? +(g.wpos / g.imp).toFixed(1) : '';
  r.gsc_top_query = g?.top?.q ?? '';
  if (r.crawl_depth === '' || r.crawl_depth > 3) issues.push(`crawl depth ${r.crawl_depth || 'unreachable'}`);
  r.issues = issues.join('; ');
}
rows.sort((a, b) => a.number - b.number || LOCALES.indexOf(a.locale) - LOCALES.indexOf(b.locale));
const cols = ['number', 'slug', 'name', 'arabic', 'locale', 'url', 'status', 'ttfb_ms', 'total_ms', 'x_robots', 'meta_robots', 'in_sitemap',
  'title', 'title_len', 'description', 'h1', 'h1_count', 'canonical', 'html_lang', 'hreflang_count', 'ayah_markers', 'arabic_chars', 'html_kb',
  'jsonld_types', 'incoming_hub_links', 'crawl_depth', 'gsc_impressions_6m', 'gsc_clicks_6m', 'gsc_avg_position', 'gsc_top_query', 'issues'];
const esc = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n') + '\n');
const bad = rows.filter((r) => r.issues);
const kinds = {};
for (const r of bad) for (const i of r.issues.split('; ')) kinds[i.replace(/[0-9]+/g, '#')] = (kinds[i.replace(/[0-9]+/g, '#')] ?? 0) + 1;
console.log(JSON.stringify({ base, pages: rows.length, withIssues: bad.length, kinds, hubStatus: Object.fromEntries(Object.entries(hubOk).filter(([, v]) => v !== 200)) }, null, 1));
