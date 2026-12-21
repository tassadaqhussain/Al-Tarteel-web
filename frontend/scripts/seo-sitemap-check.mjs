/** Validate sitemap XML, host, duplicates, protocol limits and URL status. SEO_BASE_URL defaults to local port 3107. */
import assert from 'node:assert/strict';
const base = (process.env.SEO_BASE_URL || 'http://localhost:3107').replace(/\/$/, '');
const sample = Number(process.env.SEO_SITEMAP_STATUS_SAMPLE ?? 150);
const fetchText = async (path) => {
  const res = await fetch(`${base}${path}`, { redirect: 'manual', signal: AbortSignal.timeout(30000) });
  return { status: res.status, type: res.headers.get('content-type') || '', text: await res.text() };
};
const locs = (x) => [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const errors = [];
const idx = await fetchText('/sitemap.xml');
if (idx.status !== 200 || !/xml/.test(idx.type) || !idx.text.includes('<sitemapindex')) errors.push('sitemap index invalid');
const all = [];
for (const child of locs(idx.text)) {
  const p = new URL(child).pathname;
  const { status, type, text } = await fetchText(p);
  if (status !== 200 || !/xml/.test(type)) errors.push(`${p}: status ${status} type ${type}`);
  if (!text.startsWith('<?xml') || !text.includes('<urlset')) errors.push(`${p}: not a urlset`);
  if (/&(?!amp;|lt;|gt;|quot;|apos;|#)/.test(text)) errors.push(`${p}: unescaped ampersand`);
  const l = locs(text);
  if (l.length > 50000 || Buffer.byteLength(text) > 50 * 1024 * 1024) errors.push(`${p}: exceeds protocol limits`);
  for (const u of l) {
    if (!u.startsWith('https://quranpilot.com/') && u !== 'https://quranpilot.com') errors.push(`${p}: off-origin ${u}`);
    if (/[?#]/.test(u) && !/\?page=\d+$/.test(u)) errors.push(`${p}: query/fragment ${u}`);
    all.push(u);
  }
}
const dupes = all.length - new Set(all).size;
if (dupes) errors.push(`${dupes} duplicate URLs across sitemaps`);
const step = Math.max(1, Math.floor(all.length / sample));
let checked = 0;
for (let i = 0; i < all.length; i += step) {
  const path = new URL(all[i]).pathname + new URL(all[i]).search;
  const res = await fetch(`${base}${path}`, { redirect: 'manual', signal: AbortSignal.timeout(30000) });
  await res.arrayBuffer();
  checked++;
  if (res.status !== 200) errors.push(`${path}: sitemap URL returns ${res.status}`);
}
console.log(`sitemaps=${locs(idx.text).length} urls=${all.length} duplicates=${dupes} statusChecked=${checked} errors=${errors.length}`);
errors.slice(0, 40).forEach((e) => console.log(' -', e));
assert.equal(errors.length, 0);
