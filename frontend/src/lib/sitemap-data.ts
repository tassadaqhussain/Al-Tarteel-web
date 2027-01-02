import { ARTICLES } from '@/lib/articles';
import { LEARNING_PLANS } from '@/lib/learning-plans';
import { RECITERS_DIRECTORY } from '@/lib/reciters-data';
import { getSurahPath, getAyahPath } from '@/lib/surah-meta';
import { SITE_URL, absoluteUrl, isAyahPageIndexed } from '@/lib/seo';
import { JUZ_LOCALES } from '@/lib/i18n/juz-copy';
import { TOPICS, TOPIC_LOCALES, topicPath } from '@/lib/topics';
import { loadQuranDates, resolveDateKey } from '@/lib/content-lastmod';
import { featuredAyahList, isFeaturedAyah } from '@/lib/seo/ayah-policy';
import { TOOL_PAGE_LIST, TOOLS_MODIFIED } from '@/lib/seo/tools';
import {
  SITEMAP_BATCHES,
  expandBatchAyahs,
  getSitemapBatch,
} from '@/seo/sitemap-batches';
import {
  CONTENT_LOCALES,
  DEFAULT_CONTENT_LOCALE,
  PREFIXED_LOCALES,
  localeConfig,
  localePath,
  type ContentLocale,
} from '@/lib/i18n/content-locales';

/**
 * Normalize a date to ISO 8601 UTC, or return undefined. There is deliberately NO fallback date:
 * a URL without a reliable content-change date gets no `<lastmod>` (a made-up one is worse than none).
 */
export function normalizeLastmod(value?: string): string | undefined {
  if (!value) return undefined;
  const parsed = new Date(value.trim());
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}

export const SITEMAP_NAMES: readonly string[] = [
  'priority',
  ...SITEMAP_BATCHES.map((batch) => batch.id),
];

export type SitemapName = string;

export type ChangeFrequency =
  | 'always'
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'never';

export type SitemapAlternate = {
  hreflang: string;
  href: string;
};

export type SitemapEntry = {
  url: string;
  lastModified?: string;
  /** Resolved to a real `lastModified` from the Quran database (see content-lastmod.ts). */
  dateKey?: string;
  changeFrequency: ChangeFrequency;
  priority: number;
  alternates?: SitemapAlternate[];
};

export function sitemapPath(name: SitemapName): string {
  return `/sitemaps/${name}.xml`;
}

export function isSitemapName(value: string): value is SitemapName {
  return SITEMAP_NAMES.includes(value);
}

function buildAlternates(
  basePath: string,
  locales: readonly ContentLocale[] = CONTENT_LOCALES,
): SitemapAlternate[] | undefined {
  if (locales.length <= 1) return undefined;
  return [
    ...locales.map((loc) => ({
      hreflang: localeConfig(loc).hreflang,
      href: absoluteUrl(localePath(loc, basePath)),
    })),
    {
      hreflang: 'x-default',
      href: absoluteUrl(localePath(DEFAULT_CONTENT_LOCALE, basePath)),
    },
  ];
}

function dedupeEntries(entries: SitemapEntry[]): SitemapEntry[] {
  const seen = new Set<string>();
  const out: SitemapEntry[] = [];
  for (const entry of entries) {
    if (seen.has(entry.url)) continue;
    seen.add(entry.url);
    out.push(entry);
  }
  return out;
}

/** Core hubs, locale homes/about/contact, tajweed, and Islamic tools. */
function coreHubEntries(): SitemapEntry[] {
  const homeAlternates = buildAlternates('/');
  const aboutAlternates = buildAlternates('/about');
  const contactAlternates = buildAlternates('/contact');

  return [
    {
      url: absoluteUrl('/'),
      changeFrequency: 'weekly',
      priority: 1,
      alternates: homeAlternates,
    },
    ...PREFIXED_LOCALES.map((locale) => ({
      url: `${SITE_URL}${localePath(locale, '/')}`,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
      alternates: homeAlternates,
    })),
    { url: `${SITE_URL}/surahs`, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${SITE_URL}/juz`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/quran-english-translation`, changeFrequency: 'weekly', priority: 0.92 },
    { url: `${SITE_URL}/quran-urdu-translation`, changeFrequency: 'weekly', priority: 0.92 },
    { url: `${SITE_URL}/quran-pashto-translation`, changeFrequency: 'weekly', priority: 0.92 },
    { url: `${SITE_URL}/quran-persian-translation`, changeFrequency: 'weekly', priority: 0.92 },
    { url: `${SITE_URL}/quran-transliteration`, changeFrequency: 'weekly', priority: 0.88 },
    { url: `${SITE_URL}/articles`, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${SITE_URL}/learning-plans`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/quran-in-year`, changeFrequency: 'monthly', priority: 0.65 },
    { url: `${SITE_URL}/tajweed`, changeFrequency: 'monthly', priority: 0.6 },
    ...['ghunnah', 'ikhfa', 'idgham', 'iqlab', 'qalqalah', 'madd'].map((slug) => ({
      url: `${SITE_URL}/tajweed/${slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.55,
    })),
    { url: `${SITE_URL}/reciters`, changeFrequency: 'monthly', priority: 0.65 },
    {
      url: `${SITE_URL}/about`,
      changeFrequency: 'monthly',
      priority: 0.6,
      alternates: aboutAlternates,
    },
    ...PREFIXED_LOCALES.map((locale) => ({
      url: `${SITE_URL}${localePath(locale, '/about')}`,
      changeFrequency: 'monthly' as const,
      priority: 0.55,
      alternates: aboutAlternates,
    })),
    {
      url: `${SITE_URL}/contact`,
      changeFrequency: 'monthly',
      priority: 0.55,
      alternates: contactAlternates,
    },
    ...PREFIXED_LOCALES.map((locale) => ({
      url: `${SITE_URL}${localePath(locale, '/contact')}`,
      changeFrequency: 'monthly' as const,
      priority: 0.5,
      alternates: contactAlternates,
    })),
    { url: `${SITE_URL}/sources`, changeFrequency: 'monthly', priority: 0.6 },
    // Islamic Tools: English only, so no hreflang. Result/history URLs never belong here.
    ...TOOL_PAGE_LIST.map((page) => ({
      url: `${SITE_URL}${page.path}`,
      lastModified: normalizeLastmod(TOOLS_MODIFIED),
      changeFrequency: 'monthly' as const,
      priority: page.kind === 'calculator' ? 0.8 : page.kind === 'hub' ? 0.75 : 0.6,
    })),
    { url: `${SITE_URL}/privacy`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/terms`, changeFrequency: 'monthly', priority: 0.5 },
  ];
}

/** All 114 surahs across en, ur, ps, fa (456 URLs) with reciprocal hreflang alternates. */
function allSurahEntries(): SitemapEntry[] {
  return CONTENT_LOCALES.flatMap((locale) =>
    Array.from({ length: 114 }, (_, i) => {
      const number = i + 1;
      const basePath = getSurahPath(number);
      return {
        url: `${SITE_URL}${localePath(locale, basePath)}`,
        dateKey: `surah:${number}`,
        changeFrequency: 'monthly' as const,
        priority: locale === 'en' ? (number <= 10 ? 0.9 : 0.8) : number <= 10 ? 0.8 : 0.7,
        alternates: buildAlternates(basePath),
      };
    }),
  );
}

/** All 30 juz pages across en + ur (60 URLs) with reciprocal hreflang alternates. */
function allJuzEntries(): SitemapEntry[] {
  return JUZ_LOCALES.flatMap((locale) =>
    Array.from({ length: 30 }, (_, i) => {
      const juz = i + 1;
      const basePath = `/juz/${juz}`;
      return {
        url: `${SITE_URL}${localePath(locale, basePath)}`,
        dateKey: `juz:${juz}`,
        changeFrequency: 'monthly' as const,
        priority: locale === 'en' ? 0.7 : 0.65,
        alternates: buildAlternates(basePath, JUZ_LOCALES),
      };
    }),
  );
}

/** Content & collection pages (topics en+ur, reciters, learning plans, articles). */
function contentCollectionEntries(): SitemapEntry[] {
  return [
    ...TOPICS.flatMap((topic) =>
      TOPIC_LOCALES.map((locale) => ({
        url: `${SITE_URL}${topicPath(locale, topic.slug)}`,
        dateKey: `topic:${topic.slug}`,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
        alternates: buildAlternates(`/${topic.slug}`, TOPIC_LOCALES),
      })),
    ),
    ...RECITERS_DIRECTORY.map((reciter) => ({
      url: `${SITE_URL}/reciters/${reciter.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.65,
    })),
    ...LEARNING_PLANS.map((plan) => ({
      url: `${SITE_URL}/learning-plans/${plan.slug}`,
      changeFrequency: 'monthly' as const,
      priority: plan.featured ? 0.65 : 0.55,
    })),
    ...ARTICLES.map((article) => ({
      url: `${SITE_URL}/articles/${article.slug}`,
      lastModified: normalizeLastmod(article.updatedAt || article.publishedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}

/** Curated featured ayahs across en, ur, ps, fa with reciprocal hreflang alternates. */
function featuredAyahEntries(): SitemapEntry[] {
  const featured = featuredAyahList();
  return CONTENT_LOCALES.flatMap((locale) =>
    featured
      .filter(({ surah, ayah }) => isAyahPageIndexed(locale, surah, ayah))
      .map(({ surah, ayah }) => {
        const indexedLocales = CONTENT_LOCALES.filter((loc) =>
          isAyahPageIndexed(loc, surah, ayah),
        );
        const basePath = getAyahPath(surah, ayah);
        return {
          url: `${SITE_URL}${localePath(locale, basePath)}`,
          dateKey: `ayah:${surah}:${ayah}`,
          changeFrequency: 'monthly' as const,
          priority: 0.7,
          alternates: buildAlternates(basePath, indexedLocales),
        };
      }),
  );
}

/**
 * `/sitemaps/priority.xml`:
 * Homepage + locale homes & core pages, all 114 surahs (en/ur/fa/ps), all 30 juz (en/ur),
 * all content/collection pages, and curated featured ayahs (en/ur/fa/ps).
 */
function priorityEntries(): SitemapEntry[] {
  return dedupeEntries([
    ...coreHubEntries(),
    ...allSurahEntries(),
    ...allJuzEntries(),
    ...contentCollectionEntries(),
    ...featuredAyahEntries(),
  ]);
}

/**
 * Config-driven ayah batch sitemap (e.g. `/sitemaps/ayahs-batch-1.xml`).
 * Any URL already listed in `priority.xml` or an earlier batch is excluded so no
 * URL ever appears in two sitemaps.
 */
function batchAyahEntries(batchId: string): SitemapEntry[] {
  const batch = getSitemapBatch(batchId);
  if (!batch) return [];

  const taken = new Set<string>(priorityEntries().map((e) => e.url));
  for (const prev of SITEMAP_BATCHES) {
    if (prev.id === batchId) break;
    for (const locale of prev.locales) {
      for (const { surah, ayah } of expandBatchAyahs(prev)) {
        if (!isAyahPageIndexed(locale, surah, ayah)) continue;
        taken.add(`${SITE_URL}${localePath(locale, getAyahPath(surah, ayah))}`);
      }
    }
  }

  const out: SitemapEntry[] = [];
  const pairs = expandBatchAyahs(batch);
  for (const locale of batch.locales) {
    for (const { surah, ayah } of pairs) {
      if (!isAyahPageIndexed(locale, surah, ayah)) continue;
      const basePath = getAyahPath(surah, ayah);
      const url = `${SITE_URL}${localePath(locale, basePath)}`;
      if (taken.has(url)) continue;
      taken.add(url);
      const indexedLocales = CONTENT_LOCALES.filter((loc) =>
        isAyahPageIndexed(loc, surah, ayah),
      );
      out.push({
        url,
        dateKey: `ayah:${surah}:${ayah}`,
        changeFrequency: 'monthly',
        priority: isFeaturedAyah(surah, ayah) ? 0.7 : 0.6,
        alternates: buildAlternates(basePath, indexedLocales),
      });
    }
  }
  return out;
}

export function sitemapEntries(name: SitemapName): SitemapEntry[] {
  if (name === 'priority') return priorityEntries();
  return batchAyahEntries(name);
}

export function activeSitemapNames(): SitemapName[] {
  return SITEMAP_NAMES.filter((name) => sitemapEntries(name).length > 0);
}

/** Entries with real `lastModified` filled in from the Quran database. */
export async function sitemapEntriesWithDates(name: SitemapName): Promise<SitemapEntry[]> {
  const entries = sitemapEntries(name);
  if (!entries.some((e) => e.dateKey)) return entries;
  const dates = await loadQuranDates();
  return entries.map((entry) => {
    if (entry.lastModified || !entry.dateKey) return entry;
    const { dateKey, ...rest } = entry;
    const resolved = resolveDateKey(dates, dateKey);
    return resolved ? { ...rest, lastModified: resolved } : rest;
  });
}

/** Newest real lastmod among a sitemap's URLs, or undefined when none has one. */
export async function sitemapLastmod(name: SitemapName): Promise<string | undefined> {
  let newest: string | undefined;
  for (const entry of await sitemapEntriesWithDates(name)) {
    const lm = normalizeLastmod(entry.lastModified);
    if (lm && (!newest || lm > newest)) newest = lm;
  }
  return newest;
}
