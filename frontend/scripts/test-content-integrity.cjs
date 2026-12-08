/**
 * Automated Quran Content Integrity, Calendar Math, Transliteration, Freshness & Link Verification
 *
 * Validates:
 * 1. All 114 Surahs have consistent, valid ayah counts totaling 6,236 ayahs.
 * 2. Curated Daily Verses map validly across all 366 days of a leap year & TodaySection state is atomic.
 * 3. Featured Ayah ranges fall strictly within valid boundaries.
 * 4. Quran in a Year covers 1:1..114:6 across 46 weeks with valid multi-year lunar progression.
 * 5. Transliteration builder uses verified word-by-word tokens & sanitizes Buckwalter fallbacks.
 * 6. Article freshness labels never claim static guides are "New today".
 * 7. Dedicated Reciter profiles map to verified audio slugs & valid Surah numbers.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const root = path.resolve(__dirname, '../src');
const cache = new Map();

function load(file) {
  const candidates = [
    path.resolve(root, file),
    path.resolve(root, `${file}.ts`),
    path.resolve(root, `${file}.tsx`),
    path.resolve(root, file, 'index.ts'),
  ];
  const filename = candidates.find((c) => fs.existsSync(c));
  if (!filename) throw new Error(`Cannot resolve ${file}`);
  if (cache.has(filename)) return cache.get(filename).exports;
  if (filename.endsWith('.json')) {
    const parsed = JSON.parse(fs.readFileSync(filename, 'utf8'));
    cache.set(filename, { exports: parsed });
    return parsed;
  }
  const mod = { exports: {} };
  cache.set(filename, mod);
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  const localRequire = (name) => {
    if (name.startsWith('@/')) return load(name.slice(2));
    if (name.startsWith('./') || name.startsWith('../')) {
      return load(path.relative(root, path.resolve(path.dirname(filename), name)));
    }
    return require(name);
  };
  new Function('require', 'module', 'exports', output)(localRequire, mod, mod.exports);
  return mod.exports;
}

console.log('--- Running Quran Content Integrity & QA Regression Tests ---');

const { SURAH_AYAH_COUNTS } = load('lib/surah-pagination');
const { CURATED_DAILY_VERSES, getCuratedDailyVerse } = load('lib/daily-motivation/curated-ayah');
const { FEATURED_AYAH_RANGES, isFeaturedAyah } = load('lib/seo/ayah-policy');
const { getSurahMeta } = load('lib/surah-meta');
const {
  TOTAL_PROGRAM_WEEKS,
  getAllCalendarWeeks,
  getCurrentProgramWeek,
  getProgramYearPercent,
  weekReadingHref,
} = load('lib/quranic-calendar');
const { buildAyahTransliteration, formatFallbackTransliteration } = load('lib/word-data');
const { RECITERS_DIRECTORY } = load('lib/reciters-data');
const { t } = load('lib/i18n/messages');
const { getReaderUiStrings } = load('lib/i18n/reader-ui-strings');

// 1. Surah count and ayah count integrity
assert.equal(SURAH_AYAH_COUNTS.length, 114, 'Must have exactly 114 surahs');
const totalAyahs = SURAH_AYAH_COUNTS.reduce((sum, count) => sum + count, 0);
assert.equal(totalAyahs, 6236, 'Total ayahs in the Quran must equal 6236');

// 2. Curated Daily Verses across all 366 days of a leap year + atomic TodaySection guard
assert.ok(CURATED_DAILY_VERSES.length >= 10, 'Curated daily verses must have >= 10 entries');
for (const item of CURATED_DAILY_VERSES) {
  assert.ok(item.surah >= 1 && item.surah <= 114, `Invalid surah ${item.surah}`);
  const maxAyahs = SURAH_AYAH_COUNTS[item.surah - 1];
  assert.ok(item.ayah >= 1 && item.ayah <= maxAyahs, `Invalid ayah ${item.ayah} for surah ${item.surah}`);
  assert.ok(getSurahMeta(item.surah).nameSimple);
}
const seenDailyRefs = new Set();
const startLeap = Date.UTC(2028, 0, 1);
for (let d = 0; d < 366; d += 1) {
  const dt = new Date(startLeap + d * 86_400_000);
  const key = dt.toISOString().slice(0, 10);
  const v = getCuratedDailyVerse(key);
  assert.ok(v.surah >= 1 && v.surah <= 114);
  assert.ok(v.ayah >= 1 && v.ayah <= SURAH_AYAH_COUNTS[v.surah - 1]);
  seenDailyRefs.add(`${v.surah}:${v.ayah}`);
}
assert.equal(seenDailyRefs.size, CURATED_DAILY_VERSES.length, 'All curated daily verses rotate across the year');

const todaySectionSrc = fs.readFileSync(path.join(root, 'components/home/TodaySection.tsx'), 'utf8');
assert.ok(!todaySectionSrc.includes('of 50'), 'TodaySection must not hardcode "of 50" weeks');
assert.ok(!todaySectionSrc.includes('/ 50'), 'TodaySection must not divide week by 50');
assert.match(todaySectionSrc, /surah:\s*2,\s*ayah:\s*255/, 'Fallback state must atomically match 2:255');

// 3. Featured Ayah ranges integrity
for (const range of FEATURED_AYAH_RANGES) {
  assert.ok(range.surah >= 1 && range.surah <= 114);
  const maxAyahs = SURAH_AYAH_COUNTS[range.surah - 1];
  if (range.from !== undefined) assert.ok(range.from >= 1 && range.from <= maxAyahs);
  if (range.to !== undefined) assert.ok(range.to >= 1 && range.to <= maxAyahs);
  if (range.from !== undefined && range.to !== undefined) assert.ok(range.from <= range.to);
}
assert.ok(isFeaturedAyah(2, 255));
assert.ok(isFeaturedAyah(2, 285));
assert.ok(isFeaturedAyah(2, 286));

// 4. Quran in a Year 46-week contiguity & lunar cycle math
assert.equal(TOTAL_PROGRAM_WEEKS, 46);
const weeks = getAllCalendarWeeks();
assert.equal(weeks.length, 46, 'Quran in a Year must have 46 weeks');
assert.equal(weeks[0].start.surah, 1);
assert.equal(weeks[0].start.ayah, 1);
assert.equal(weeks[45].end.surah, 114);
assert.equal(weeks[45].end.ayah, 6);
assert.equal(weekReadingHref(weeks[0]), '/al-fatihah');
assert.equal(weekReadingHref(weeks[1]), '/al-baqarah#ayah-number-75');
assert.equal(getProgramYearPercent(1), 2);
assert.equal(getProgramYearPercent(23), 50);
assert.equal(getProgramYearPercent(46), 100);

// Week 46 must hold during Week 46 (2026-02-14) and Ramadan (2026-03-01), then reset to Week 1
assert.equal(getCurrentProgramWeek(new Date(2026, 1, 14)), 46, 'Mid-Week-46 must stay 46');
assert.equal(getCurrentProgramWeek(new Date(2026, 2, 1)), 46, 'Ramadan break must stay 46 (no negative modulo wrap)');
assert.equal(getCurrentProgramWeek(new Date(2026, 2, 20)), 1, 'Next Shawwal resets cleanly to Week 1');
for (let offset = 0; offset < 800; offset += 1) {
  const w = getCurrentProgramWeek(new Date(2025, 3, 4 + offset));
  assert.ok(Number.isInteger(w) && w >= 1 && w <= 46, `Out-of-range week ${w} at offset ${offset}`);
}

// 5. Transliteration formatting
assert.equal(
  buildAyahTransliteration(
    [{ transliteration: 'al-lahu' }, { transliteration: 'lā' }, { transliteration: 'ilāha' }],
    'Allahu la/ilaha',
  ),
  'al-lahu lā ilāha',
);
const sanitized = formatFallbackTransliteration('la ta/khuthuhu yashfaAAu linasrifaAAanhu');
assert.ok(!sanitized.includes('AA'), 'Fallback transliteration must not contain raw Buckwalter AA');
assert.ok(!sanitized.includes('/'), 'Fallback transliteration must not contain raw slash hamza');
assert.ok(sanitized.includes('lina') && sanitized.includes(' ʿanhu'), 'Glued vowel+AA must separate cleanly');

// 6. Misleading article freshness labels check
const forbiddenFreshness = new Set(['New today', 'Today', 'تازه امروز', 'نن نوی', 'آج نیا']);
for (const loc of ['en', 'ur', 'ps', 'fa']) {
  const val = t(loc, 'newToday');
  assert.ok(!forbiddenFreshness.has(val), `Locale ${loc} has misleading newToday label: ${val}`);
}
const articlesPageSrc = fs.readFileSync(path.join(root, 'app/articles/page.tsx'), 'utf8');
assert.ok(!articlesPageSrc.includes("? 'Today'"), '/articles must not label static articles "Today"');
assert.ok(!articlesPageSrc.includes('Fresh reading every day'), '/articles must not claim daily new publishing');
assert.ok(!articlesPageSrc.includes('Short daily articles'), '/articles meta description must be accurate');

const localeJsonDir = path.resolve(__dirname, 'i18n-locales');
for (const f of fs.readdirSync(localeJsonDir)) {
  if (!f.endsWith('.json')) continue;
  const parsed = JSON.parse(fs.readFileSync(path.join(localeJsonDir, f), 'utf8'));
  assert.ok(!forbiddenFreshness.has(parsed.newToday), `i18n-locales/${f} still has misleading newToday`);
}

// 7. Reciters directory & broken /surah/1-al-fatihah guard
assert.ok(RECITERS_DIRECTORY.length >= 8, 'Must have dedicated reciter profiles');
for (const rec of RECITERS_DIRECTORY) {
  assert.ok(rec.slug && rec.audioSlug && rec.name && rec.overview.length >= 2);
  for (const s of rec.featuredSurahs) {
    assert.ok(s.number >= 1 && s.number <= 114);
  }
}
const tajweedSrc = fs.readFileSync(path.join(root, 'app/tajweed/page.tsx'), 'utf8');
assert.ok(!tajweedSrc.includes('/surah/1-al-fatihah'), '/tajweed must not contain broken /surah/1-al-fatihah link');

const ayahViewSrc = fs.readFileSync(path.join(root, 'components/ayah/AyahPageView.tsx'), 'utf8');
assert.ok(!ayahViewSrc.includes('Translations of Surah '), 'AyahPageView must not duplicate AyahBlock translations');
assert.ok(!ayahViewSrc.includes('Context: Surah '), 'AyahPageView must not emit repetitive templated context boilerplate');

// 8. Reader UI localization & RTL support
const enReaderUi = getReaderUiStrings('en');
for (const loc of ['en', 'fa', 'ur', 'ps']) {
  const ui = getReaderUiStrings(loc);
  assert.ok(ui.settings.tabArabic && ui.settings.tabTranslation && ui.settings.tabWordByWord);
  assert.ok(ui.settings.previewTranslation && ui.settings.reset && ui.settings.done);
  assert.ok(ui.translationSheet.title && ui.reciterSheet.title && ui.toolbar.readerSettings);
  assert.ok(ui.chapterControls.listen && ui.verseMenu.menuAriaLabel);
  if (loc !== 'en') {
    assert.notEqual(ui.settings.tabArabic, enReaderUi.settings.tabArabic, `${loc} settings tabArabic must be localized`);
    assert.notEqual(ui.settings.previewTranslation, enReaderUi.settings.previewTranslation, `${loc} Bismillah preview must be localized`);
    assert.notEqual(ui.settings.reset, enReaderUi.settings.reset, `${loc} reset button must be localized`);
    assert.notEqual(ui.settings.done, enReaderUi.settings.done, `${loc} done button must be localized`);
  }
}
const readerSettingsSrc = fs.readFileSync(path.join(root, 'components/reader/ReaderSettingsSheet.tsx'), 'utf8');
assert.ok(!readerSettingsSrc.includes('Show Tajweed colours while reading'), 'ReaderSettingsSheet must not hardcode English labels');
assert.ok(!readerSettingsSrc.includes('In the Name of Allah—the Most Compassionate, Most Merciful.'), 'ReaderSettingsSheet must not hardcode English Bismillah preview');

console.log('✓ All 114 Surahs verified (6,236 total ayahs).');
console.log('✓ 366-day Ayah of the Day rotation & atomic state verified.');
console.log('✓ 46-week Quran in a Year progression & multi-year lunar wrap verified.');
console.log('✓ Verified word-by-word transliteration & Buckwalter sanitizer verified.');
console.log('✓ Article freshness labels, reciter profiles & deduplicated Ayah template verified.');
console.log('✓ Reader settings, sheets & toolbar localization verified across EN/FA/UR/PS.');
