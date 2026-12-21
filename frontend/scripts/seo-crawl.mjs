/**
 * Bounded SEO crawler. Reads /sitemap.xml, fetches every child sitemap, then audits
 * a stratified sample (or all, SEO_CRAWL_LIMIT=0) of the listed URLs.
 *
 * Env: SEO_FAIL_ON (regex; only matching issues fail the run), SEO_BASE_URL (default http://localhost:3107), SEO_CRAWL_LIMIT (default 400),
 *      SEO_CRAWL_CONCURRENCY (default 6), SEO_CRAWL_OUT (default seo-reports/crawl.json)
 * Only the origin given in SEO_BASE_URL is fetched. Exit 1 on critical issues.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const base = (process.env.SEO_BASE_URL || 'http://localhost:3107').replace(/\/$/, '');
const limit = Number(process.env.SEO_CRAWL_LIMIT ?? 400);
const concurrency = Number(process.env.SEO_CRAWL_CONCURRENCY ?? 6);
const out = process.env.SEO_CRAWL_OUT || 'seo-reports/crawl.json';
const UA = { 'User-Agent': 'Googlebot' };

const get = async (url, init = {}) =>
  fetch(url, { redirect: 'manual', headers: UA, signal: AbortSignal.timeout(30000), ...init });
const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));
const attr = (tag, name) => tag.match(new RegExp(`${name}=("([^"]*)"|'([^']*)')`, 'i'))?.slice(2).find(Boolean);
const decode = (s) => s?.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

function analyse(url, status, html, headers) {
  const issues = [];
  const r = { url, status, issues };
  if (status !== 200) { issues.push({ sev: 'critical', msg: `status ${status}` }); return r; }
  const head = html.slice(0, html.indexOf('</head>') + 7) || html;
  r.title = decode(head.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim());
  const metas = [...head.matchAll(/<meta\s[^>]*>/gi)].map((m) => m[0]);
  const meta = (key) => decode(metas.map((t) => (attr(t, 'name') === key || attr(t, 'property') === key ? attr(t, 'content') : null)).find((v) => v != null));
  r.description = meta('description');
  r.robots = meta('robots');
  r.og = { title: meta('og:title'), image: meta('og:image') };
  r.twitter = meta('twitter:card');
  const links = [...head.matchAll(/<link\s[^>]*>/gi)].map((m) => m[0]);
  r.canonical = links.map((t) => (attr(t, 'rel') === 'canonical' ? attr(t, 'href') : null)).find(Boolean);
  r.hreflang = links.filter((t) => attr(t, 'rel') === 'alternate' && attr(t, 'hreflang')).map((t) => [attr(t, 'hreflang'), attr(t, 'href')]);
  r.lang = html.match(/<html[^>]*\slang="([^"]*)"/i)?.[1];
  r.dir = html.match(/<html[^>]*\sdir="([^"]*)"/i)?.[1];
  r.h1 = [...html.matchAll(/<h1[\s>][\s\S]*?<\/h1>/gi)].length;
  r.xRobots = headers.get('x-robots-tag') || undefined;
  r.jsonld = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => {
    try { return JSON.parse(m[1]); } catch { return null; }
  });
  r.textLength = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').length;
  r.internalLinks = [...html.matchAll(/<a\s[^>]*href="([^"#]+)"/gi)].map((m) => m[1]).filter((h) => h.startsWith('/') && !h.startsWith('//'));
  const noindex = /noindex/i.test(r.robots || '') || /noindex/i.test(r.xRobots || '');
  r.indexable = !noindex;
  const push = (sev, msg) => issues.push({ sev, msg });
  if (noindex) push('critical', 'noindex on a sitemap URL');
  if (!r.title) push('critical', 'missing title');
  if (!r.description) push('high', 'missing meta description');
  if (!r.canonical) push('critical', 'missing canonical');
  else if (new URL(r.canonical, base).pathname !== new URL(url).pathname && !noindex) push('high', `canonical differs: ${r.canonical}`);
  else if (!r.canonical.startsWith('https://')) push('high', `canonical not https: ${r.canonical}`);
  if (r.h1 !== 1) push('medium', `h1 count ${r.h1}`);
  if (!r.lang) push('high', 'missing html lang');
  if (r.jsonld.some((j) => j === null)) push('high', 'invalid JSON-LD');
  if (!r.jsonld.length) push('medium', 'no JSON-LD');
  if (!r.og.title || !r.og.image) push('medium', 'incomplete Open Graph');
  if (!r.twitter) push('low', 'missing twitter:card');
  const isAyah = /^\/(?:(?:ur|ps|fa)\/)?[a-z0-9-]+\/\d+$/.test(new URL(url).pathname);
  if (r.textLength < (isAyah ? 900 : 1500)) push('medium', `thin initial HTML text (${r.textLength} chars)`);
  return r;
}

const index = await (await get(`${base}/sitemap.xml`)).text();
const children = locs(index);
const urls = [];
const sitemapIssues = [];
for (const child of children) {
  const u = new URL(child);
  const res = await get(`${base}${u.pathname}`);
  const xml = await res.text();
  if (res.status !== 200 || !xml.startsWith('<?xml')) sitemapIssues.push(`${child}: status ${res.status}`);
  const l = locs(xml);
  if (l.length > 50000) sitemapIssues.push(`${child}: >50000 URLs`);
  for (const loc of l) {
    if (!loc.startsWith('https://')) sitemapIssues.push(`${loc}: not https`);
    urls.push({ sitemap: u.pathname, loc });
  }
}
const unique = [...new Set(urls.map((u) => u.loc))];
const dupes = urls.length - unique.length;

let sample = unique;
if (limit > 0 && unique.length > limit) {
  const step = unique.length / limit;
  sample = Array.from({ length: limit }, (_, i) => unique[Math.floor(i * step)]);
  // always include key templates
  for (const must of ['/', '/al-fatihah', '/al-baqarah', '/al-baqarah/255', '/ya-sin', '/al-kahf', '/al-mulk', '/ur/ya-sin', '/ps/al-fatihah', '/4-quls', '/5-surahs', '/reciters', '/tajweed', '/tools/zakat-calculator'])
    sample.push(`https://quranpilot.com${must === '/' ? '' : must}/`.replace(/\/$/, must === '/' ? '/' : ''));
  const seenPaths = new Set();
  sample = sample.filter((u) => { const k = new URL(u).pathname; if (seenPaths.has(k)) return false; seenPaths.add(k); return true; });
}

const results = [];
let cursor = 0;
await Promise.all(Array.from({ length: concurrency }, async () => {
  while (cursor < sample.length) {
    const loc = sample[cursor++];
    const path = new URL(loc).pathname + new URL(loc).search;
    const t0 = performance.now();
    try {
      const res = await get(`${base}${path}`);
      const html = res.status === 200 ? await res.text() : '';
      const r = analyse(`${base}${path}`, res.status, html, res.headers);
      if (process.env.SEO_SAVE_FAILURES && r.issues.some((i) => /missing title/.test(i.msg))) {
        mkdirSync('seo-reports/failures', { recursive: true });
        writeFileSync(`seo-reports/failures/${path.replace(/\W+/g, '_')}.html`, html);
        r.issues.push({ sev: 'info', msg: `raw HTML saved (${[...res.headers].map(([k, v]) => `${k}: ${v}`).filter((h) => /cache|age|via|x-/i.test(h)).join('; ')})` });
      }
      if (res.status >= 300 && res.status < 400) r.issues.push({ sev: 'critical', msg: `sitemap URL redirects to ${res.headers.get('location')}` });
      r.ms = Math.round(performance.now() - t0);
      results.push(r);
    } catch (e) {
      results.push({ url: `${base}${path}`, status: 0, issues: [{ sev: 'critical', msg: `fetch failed: ${e.message}` }] });
    }
  }
}));

// cross-page checks
const byTitle = new Map(), byDesc = new Map();
for (const r of results) {
  if (!r.indexable || !r.title) continue;
  (byTitle.get(r.title) ?? byTitle.set(r.title, []).get(r.title)).push(r);
  if (r.description) (byDesc.get(r.description) ?? byDesc.set(r.description, []).get(r.description)).push(r);
}
for (const [, list] of byTitle) if (list.length > 1) list.forEach((r) => r.issues.push({ sev: 'high', msg: `duplicate title (${list.length} pages)` }));
for (const [, list] of byDesc) if (list.length > 1) list.forEach((r) => r.issues.push({ sev: 'medium', msg: `duplicate description (${list.length} pages)` }));
const known = new Set(unique.map((u) => new URL(u).pathname));
const hreflangOf = new Map(results.map((r) => [new URL(r.url).pathname, (r.hreflang ?? []).map(([, h]) => new URL(h, base).pathname)]));
for (const r of results) {
  for (const [lang, href] of r.hreflang ?? []) {
    const p = new URL(href, base).pathname;
    const peerLinks = hreflangOf.get(p);
    if (peerLinks && !peerLinks.includes(new URL(r.url).pathname))
      r.issues.push({ sev: 'high', msg: `hreflang ${lang} -> ${p} not reciprocal` });
  }
  r.hreflang = undefined; r.internalLinks = r.internalLinks?.length;
}

const tally = { critical: 0, high: 0, medium: 0, low: 0 };
const byMsg = {};
for (const r of results) for (const i of r.issues) { tally[i.sev]++; byMsg[`${i.sev}: ${i.msg.replace(/\(.*?\)|[0-9]+/g, '#')}`] = (byMsg[`${i.sev}: ${i.msg.replace(/\(.*?\)|[0-9]+/g, '#')}`] || 0) + 1; }
const summary = {
  base, sitemaps: children.length, sitemapUrls: urls.length, uniqueUrls: unique.length, duplicateSitemapEntries: dupes,
  sitemapIssues, audited: results.length, issueTotals: tally, issueKinds: byMsg,
  medianMs: results.map((r) => r.ms).filter(Boolean).sort((a, b) => a - b)[Math.floor(results.length / 2)],
};
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ summary, results }, null, 1));
console.log(JSON.stringify(summary, null, 2));
const failOn = process.env.SEO_FAIL_ON ? new RegExp(process.env.SEO_FAIL_ON, 'i') : null;
const failing = failOn
  ? results.some((r) => r.issues.some((i) => failOn.test(i.msg) && i.sev !== 'low'))
  : tally.critical > 0;
process.exit(failing || sitemapIssues.length || dupes ? 1 : 0);
