/* Generates docs/seo/surah-keyword-map.csv from the real metadata generators (no invented search volumes).
 * Usage: node scripts/generate-surah-keyword-map.cjs [gsc1.json gsc2.json ...] */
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
  new Function('require', 'module', 'exports', output)((n) => (n.startsWith('@/') ? load(n.slice(2)) : require(n)), module, module.exports);
  return module.exports;
}
const seo = load('lib/seo');
const meta = load('lib/surah-meta');
const pag = load('lib/surah-pagination');
const names = load('lib/surah-search-names');

const gsc = new Map();
for (const f of process.argv.slice(2)) {
  for (const r of JSON.parse(fs.readFileSync(f, 'utf8')).rows) {
    const p = new URL(r.keys[1]).pathname;
    if (!/^\/[a-z0-9-]+$/.test(p)) continue;
    const g = gsc.get(p) ?? { imp: 0, clk: 0, w: 0, top: null };
    g.imp += r.impressions; g.clk += r.clicks; g.w += r.position * r.impressions;
    if (!g.top || r.impressions > g.top.imp) g.top = { q: r.keys[0], imp: r.impressions, pos: r.position };
    gsc.set(p, g);
  }
}
const esc = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const head = ['number', 'slug', 'canonical_url', 'english_name', 'arabic_name', 'alternate_spellings', 'primary_keyword', 'intent_modifiers_in_title_or_copy',
  'en_title', 'en_title_chars', 'en_description', 'ur_title', 'ps_title', 'fa_title', 'gsc_6m_impressions_lower_bound', 'gsc_6m_clicks', 'gsc_avg_position', 'gsc_top_query', 'gsc_top_query_position'];
const rows = [];
for (let n = 1; n <= 114; n++) {
  const count = pag.getSurahAyahCount(n);
  const slug = meta.getSurahSlug(n);
  const T = (m) => (typeof m.title === 'string' ? m.title : m.title.absolute || m.title.default);
  const en = seo.surahSeo(n, { ayahCount: count, locale: 'en' }).metadata;
  const t = (loc) => T(seo.surahSeo(n, { ayahCount: count, locale: loc }).metadata);
  const name = meta.SURAH_SIMPLE_NAMES[n];
  const alts = names.getSurahAltSpellings(n, name);
  const g = gsc.get(`/${slug}`);
  rows.push([n, slug, `https://quranpilot.com/${slug}`, name, meta.SURAH_ARABIC[n], alts.join(' | '),
    `surah ${name.toLowerCase().replace(/^(al|an|ar|as|ash|at|ad|adh|az)-/, '')}`,
    'arabic | translation | audio (observed in Search Console queries: "surah kahf arabic", "surah mulk arabic", "surah kahf translation")',
    T(en), T(en).length, en.description, t('ur'), t('ps'), t('fa'),
    g?.imp ?? 0, g?.clk ?? 0, g?.imp ? (g.w / g.imp).toFixed(1) : '', g?.top?.q ?? '', g?.top ? g.top.pos.toFixed(1) : '']);
}
const out = path.resolve(__dirname, '../../docs/seo/surah-keyword-map.csv');
fs.writeFileSync(out, [head.join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n') + '\n');
const long = rows.filter((r) => r[9] > 72);
console.log(`wrote ${out}: ${rows.length} surahs, titles >72 chars: ${long.length}`);
long.forEach((r) => console.log(' ', r[1], r[8], r[9]));
