import { overlayCopy } from '@/lib/i18n/ui/overlay';
import { getUi } from '@/lib/i18n/ui/server';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { JsonLd } from '@/components/seo/JsonLd';
import { QuranCollectionPage } from '@/components/collection/QuranCollectionPage';
import type { CollectionLanguageLink, CollectionRelated, CollectionSection } from '@/components/collection/types';
import { quranApi, type AyahWithRelations } from '@/lib/api';
import { cleanTranslationText } from '@/lib/clean-translation';
import {
  DEFAULT_CONTENT_LOCALE,
  localeConfig,
  localePath,
} from '@/lib/i18n/content-locales';
import { getSurahLocalizedName } from '@/lib/i18n/surah-localized-names';
import { absoluteUrl, breadcrumbJsonLd, buildPageMetadata, SITE_NAME } from '@/lib/seo';
import { getAyahPath, getSurahArabicName, getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import {
  MANZILS,
  TOPICS,
  getTopic,
  manzilSpanLabel,
  topicPath,
  type TopicLocale,
} from '@/lib/topics';

export const TOPIC_UI = {
  en: {
    home: 'Home',
    topics: 'Topics',
    surahsHeading: 'Surahs on this page',
    readFull: (n: string) => `Read full Surah ${n}`,
    ayahLink: 'Open ayah',
    versesOf: (from: number, to: number) => (from === to ? `Verse ${from}` : `Verses ${from}–${to}`),
    manzilHeading: 'The seven manzils',
    manzilLabel: (n: number) => `Manzil ${n}`,
    openingVerse: 'Opening verse',
    related: 'More topics',
    otherLanguages: 'Read in other languages:',
    note: 'Arabic text and translation are shown as stored in the Quran database; nothing here is a religious ruling.',
  },
  ur: {
    home: 'ہوم',
    topics: 'موضوعات',
    surahsHeading: 'اس صفحے کی سورتیں',
    readFull: (n: string) => `پوری سورہ ${n} پڑھیں`,
    ayahLink: 'آیت کھولیں',
    versesOf: (from: number, to: number) => (from === to ? `آیت ${from}` : `آیات ${from}–${to}`),
    manzilHeading: 'سات منزلیں',
    manzilLabel: (n: number) => `منزل ${n}`,
    openingVerse: 'ابتدائی آیت',
    related: 'مزید موضوعات',
    otherLanguages: 'دیگر زبانوں میں پڑھیں:',
    note: 'عربی متن اور ترجمہ قرآنی ڈیٹا بیس کے مطابق دکھایا گیا ہے؛ اس صفحے میں کوئی فتویٰ یا شرعی حکم نہیں۔',
  },
} as const;

type Props = { params: Promise<{ slug: string }> };

export function topicMetadata(locale: TopicLocale, slug: string) {
  const topic = getTopic(slug);
  if (!topic) return {};
  const copy = topic.copy[locale];
  return buildPageMetadata({
    title: `${copy.title} | ${SITE_NAME}`,
    description: copy.description,
    path: topicPath(locale, topic.slug),
    locale,
    type: 'article',
    hreflangLanguages: {
      en: absoluteUrl(topicPath('en', topic.slug)),
      ur: absoluteUrl(topicPath('ur', topic.slug)),
      'x-default': absoluteUrl(topicPath(DEFAULT_CONTENT_LOCALE, topic.slug)),
    },
    keywords: [copy.label, copy.h1],
  });
}

async function loadInline(
  surah: number,
  from: number,
  to: number,
  translationSlug: string,
): Promise<AyahWithRelations[]> {
  const rows = await quranApi
    .ayahsBySurah(surah, { page: 1, limit: to, translations: translationSlug, words: false })
    .catch(() => [] as AyahWithRelations[]);
  return (Array.isArray(rows) ? rows : []).filter((a) => a.number >= from && a.number <= to);
}

export async function renderTopicPage(locale: TopicLocale, { params }: Props) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  const copy = topic.copy[locale];
  const { ui: dict } = await getUi();
  const ui = locale === 'en' ? overlayCopy<(typeof TOPIC_UI)['en']>(TOPIC_UI.en, dict.pageCopy.topic) : TOPIC_UI[locale];
  const cfg = localeConfig(locale);
  const path = topicPath(locale, topic.slug);
  const surahName = (n: number) =>
    locale === 'ur' ? getSurahLocalizedName(n, 'ur') : getSurahMeta(n).nameSimple;

  const sections = await Promise.all(
    topic.inline.map(async (entry) => {
      const count = getSurahAyahCount(entry.surah);
      const from = entry.from ?? 1;
      const to = Math.min(entry.to ?? count, count);
      return {
        ...entry,
        from,
        to,
        count,
        ayahs: await loadInline(entry.surah, from, to, cfg.translationSlug),
      };
    }),
  );

  const col = dict.collection;
  const revelation = new Map(
    (await quranApi.surahs().catch(() => [])).map((s) => [s.number, s.revelationPlace] as const),
  );
  const dupes = new Set<number>();
  const seen = new Set<number>();
  for (const e of topic.inline) (seen.has(e.surah) ? dupes : seen).add(e.surah);
  const collectionSections: CollectionSection[] = sections.map((sec, i) => {
    const ayahHrefs: Record<number, string> = {};
    for (const a of sec.ayahs) ayahHrefs[a.number] = localePath(locale, getAyahPath(sec.surah, a.number));
    return {
      id: dupes.has(sec.surah) ? `part-${i + 1}-surah-${sec.surah}` : `surah-${sec.surah}`,
      surah: sec.surah,
      from: sec.from,
      to: sec.to,
      count: sec.count,
      partial: sec.from !== 1 || sec.to !== sec.count || topic.slug === 'manzil',
      name: surahName(sec.surah),
      arabicName: getSurahArabicName(sec.surah),
      meaning: locale === 'en' ? getSurahMeta(sec.surah).meaning : '',
      caption: topic.slug === 'manzil' ? `${ui.manzilLabel(i + 1)} — ${ui.openingVerse}` : topic.inline[i]?.note?.[locale],
      revelation: revelation.get(sec.surah),
      href: localePath(locale, getSurahPath(sec.surah)),
      ayahs: sec.ayahs,
      ayahHrefs,
    };
  });

  const languages: CollectionLanguageLink[] = (['en', 'ur'] as const).map((l) => ({
    code: l,
    label: localeConfig(l).nativeName,
    href: l === locale ? '' : topicPath(l, topic.slug),
    hreflang: localeConfig(l).hreflang,
  }));

  const related: CollectionRelated[] = TOPICS.filter((t) => t.slug !== topic.slug).map((t) => {
    const whole = t.inline.every((e) => e.from === undefined && e.to === undefined);
    return {
      slug: t.slug,
      label: t.copy[locale].label,
      href: topicPath(locale, t.slug),
      badge: t.surahs[0] ?? t.inline.length,
      surahCount: t.surahs.length,
      ayahCount: whole ? t.inline.reduce((n, e) => n + getSurahAyahCount(e.surah), 0) : 0,
    };
  });

  const manzilIndex =
    topic.slug === 'manzil' ? (
      <section aria-labelledby="manzil-list">
        <h2 id="manzil-list" className="font-serif text-lg font-bold text-ink">
          {ui.manzilHeading}
        </h2>
        <ol className="mt-3 space-y-2">
          {MANZILS.map((m) => (
            <li key={m.n} className="rounded-lg border border-line bg-surface px-4 py-3 text-sm">
              <span className="font-semibold text-ink">{ui.manzilLabel(m.n)}</span>
              <span className="text-ink-2"> — {manzilSpanLabel(locale, m)}</span>
            </li>
          ))}
        </ol>
      </section>
    ) : null;

  return (
    <div lang={locale === 'en' ? undefined : cfg.hreflang} dir={locale === 'en' ? undefined : cfg.dir} className="flex min-h-screen flex-col bg-surface-app">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: copy.h1,
          description: copy.description,
          url: absoluteUrl(path),
          inLanguage: cfg.hreflang,
          isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: absoluteUrl('/') },
        }}
      />
      <Header />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: ui.home, path: localePath(locale, '/') },
          { name: copy.label, path },
        ])}
      />
      <main className="flex-1">
        <QuranCollectionPage
          c={col}
          slug={topic.slug}
          locale={locale}
          translationSlug={cfg.translationSlug}
          crumbs={[
            { name: ui.home, href: localePath(locale, '/') },
            { name: copy.label, href: path },
          ]}
          label={copy.label}
          title={copy.h1}
          description={copy.description}
          sections={collectionSections}
          related={related}
          languages={languages}
          intro={copy.intro}
          extra={manzilIndex}
          note={ui.note}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
