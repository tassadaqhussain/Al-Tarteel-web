import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { fmt } from '@/lib/i18n/format';
import { getUi } from '@/lib/i18n/ui/server';
import Link from '@/components/i18n/LocaleLink';
import { notFound } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { quranApi } from '@/lib/api';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { AyahBlock } from '@/components/reader/AyahBlock';
import { CleanTranslationUrl } from '@/components/reader/CleanTranslationUrl';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { SurahLearningPlans } from '@/components/learning/SurahLearningPlans';
import { ReportMistakeButton } from '@/components/ReportMistakeButton';
import { cleanTranslationText } from '@/lib/clean-translation';
import { buildAyahTransliteration, fetchServerAyahWords } from '@/lib/word-data';
import {
  CONTENT_LOCALES,
  DEFAULT_CONTENT_LOCALE,
  localeConfig,
  localePath,
  type ContentLocale,
} from '@/lib/i18n/content-locales';
import { getSurahLocalizedName } from '@/lib/i18n/surah-localized-names';
import {
  FAMOUS_AYAHS,
  ayahJsonLd,
  ayahLabel,
  ayahSeo,
  isAyahPageIndexed,
  isFeaturedAyah,
} from '@/lib/seo';
import { getAyahTafsirExcerpt } from '@/lib/seo/tafsir-excerpt';
import { isAyahInBatch } from '@/seo/sitemap-batches';
import { truncateAtWord } from '@/lib/seo/ayah-snippet';
import { ayahIntro, ayahUi, ayahWord } from '@/lib/i18n/ayah-intros';
import { getSurahIntro, getSurahRevelationType } from '@/lib/i18n/surah-intros';
import { juzPath, hasJuzLocale } from '@/lib/i18n/juz-copy';
import { surahBreadcrumbsLabels } from '@/lib/i18n/surah-ui-strings';
import {
  getAyahPath,
  getSurahArabicName,
  getSurahMeta,
  getSurahPath,
  getSurahSlug,
} from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { resolveTranslations } from '@/lib/translation-preference';
import { READER_SHELL } from '@/components/layout/MainContainer';

export type AyahPageProps = {
  surahNumber: number;
  ayahNumber: number;
  searchParams: Promise<{ trans?: string }>;
  locale?: ContentLocale;
};

export const revalidate = 3600;
export const dynamic = 'force-static';

export function ayahStaticParams() {
  return FAMOUS_AYAHS.map(({ surah, ayah }) => ({
    slug: getSurahSlug(surah),
    ayah: String(ayah),
  }));
}

const AYATUL_KURSI_FAQS = [
  {
    question: 'Which surah and verse number is Ayatul Kursi?',
    answer:
      'Ayatul Kursi (The Verse of the Throne) is verse 255 of Surah Al-Baqarah (2:255), located near the beginning of Juz 3.',
  },
  {
    question: 'What is the virtue of Ayatul Kursi in authentic hadith?',
    answer:
      'In Sahih Muslim (810), the Prophet Muhammad ﷺ asked Ubayy ibn Ka\'b which verse in the Book of Allah is the greatest; Ubayy replied Ayatul Kursi, and the Prophet ﷺ affirmed his answer.',
  },
  {
    question: 'When is Ayatul Kursi commonly recited?',
    answer:
      'Authentic narrations mention reciting Ayatul Kursi before sleeping for protection through the night (Sahih al-Bukhari 2311), and it is widely recited after obligatory prayers and in morning and evening remembrances.',
  },
  {
    question: 'What is the main theme of Ayatul Kursi?',
    answer:
      'Ayatul Kursi affirms Allah\'s absolute oneness, eternal life (Al-Hayy), self-subsistence (Al-Qayyum), all-encompassing knowledge, and effortless sovereignty over the heavens and the earth.',
  },
];

function getRelatedAyahs(
  surahNumber: number,
  ayahNumber: number,
  ayahCount: number,
): Array<{ surah: number; ayah: number; label: string }> {
  const curated: Record<string, Array<{ surah: number; ayah: number; label: string }>> = {
    '2:255': [
      { surah: 2, ayah: 285, label: 'Al-Baqarah 2:285 (Amanar-Rasul)' },
      { surah: 2, ayah: 286, label: 'Al-Baqarah 2:286 (Closing Supplication)' },
      { surah: 3, ayah: 18, label: 'Ali \'Imran 3:18 (Shahada Verse)' },
      { surah: 24, ayah: 35, label: 'An-Nur 24:35 (Light Verse)' },
      { surah: 112, ayah: 1, label: 'Al-Ikhlas 112:1 (Pure Monotheism)' },
    ],
    '67:1': [
      { surah: 67, ayah: 2, label: 'Al-Mulk 67:2' },
      { surah: 67, ayah: 3, label: 'Al-Mulk 67:3' },
      { surah: 2, ayah: 255, label: 'Al-Baqarah 2:255 (Ayatul Kursi)' },
      { surah: 18, ayah: 1, label: 'Al-Kahf 18:1' },
    ],
  };

  const key = `${surahNumber}:${ayahNumber}`;
  if (curated[key]) return curated[key];

  const picks: Array<{ surah: number; ayah: number; label: string }> = [];
  const seen = new Set<string>([key]);
  const add = (s: number, a: number, customLabel?: string) => {
    const k = `${s}:${a}`;
    if (seen.has(k) || a < 1 || a > getSurahAyahCount(s)) return;
    seen.add(k);
    const m = getSurahMeta(s);
    picks.push({ surah: s, ayah: a, label: customLabel ?? `${m.nameSimple} ${s}:${a}` });
  };

  if (ayahNumber > 1) add(surahNumber, 1);
  if (ayahNumber + 1 <= ayahCount) add(surahNumber, ayahNumber + 1);
  if (ayahNumber + 2 <= ayahCount) add(surahNumber, ayahNumber + 2);
  add(2, 255, 'Ayatul Kursi (2:255)');
  add(1, 1, 'Al-Fatihah 1:1');
  add(112, 1, 'Al-Ikhlas 112:1');

  return picks.slice(0, 5);
}

function truncateText(text: string, maxLen = 220): string {
  const cleaned = cleanTranslationText(text).trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen).replace(/\s+\S*$/, '')}…`;
}

export async function renderAyahPage({
  surahNumber,
  ayahNumber,
  searchParams,
  locale,
}: AyahPageProps) {
  const activeLocale = locale ?? DEFAULT_CONTENT_LOCALE;
  const { trans } = await searchParams;

  const ayahCount = getSurahAyahCount(surahNumber);
  if (ayahNumber < 1 || ayahNumber > ayahCount) notFound();

  // Keep the reader payload scoped to the selected language. Extra
  // translations can be requested explicitly through the translation control.
  const defaultTranslations = localeConfig(activeLocale).translationSlug;

  const effectiveTranslations = resolveTranslations({
    cookieValue: undefined,
    queryTrans: trans,
    defaultSlug: defaultTranslations,
  });

  const prevRef =
    ayahNumber > 1
      ? { surah: surahNumber, ayah: ayahNumber - 1 }
      : surahNumber > 1
        ? { surah: surahNumber - 1, ayah: getSurahAyahCount(surahNumber - 1) }
        : null;
  const nextRef =
    ayahNumber < ayahCount
      ? { surah: surahNumber, ayah: ayahNumber + 1 }
      : surahNumber < 114
        ? { surah: surahNumber + 1, ayah: 1 }
        : null;

  const snippetTranslation = localeConfig(activeLocale).translationSlug;
  const translationQuery = effectiveTranslations.split(',').includes('transliteration')
    ? effectiveTranslations
    : `${effectiveTranslations},transliteration`;

  const [fetchedAyah, prevAyahData, nextAyahData, serverWords, tafsirExcerpt] = await Promise.all([
    quranApi
      .ayah(surahNumber, ayahNumber, { translations: translationQuery, words: false })
      .catch(() => null),
    prevRef
      ? quranApi
        .ayah(prevRef.surah, prevRef.ayah, { translations: snippetTranslation, words: false })
        .catch(() => null)
      : Promise.resolve(null),
    nextRef
      ? quranApi
        .ayah(nextRef.surah, nextRef.ayah, { translations: snippetTranslation, words: false })
        .catch(() => null)
      : Promise.resolve(null),
    fetchServerAyahWords(surahNumber, ayahNumber, activeLocale),
    getAyahTafsirExcerpt(surahNumber, ayahNumber, activeLocale),
  ]);

  const surah = fetchedAyah?.surah ?? null;
  const romanTransliteration = (fetchedAyah?.translations ?? []).find(
    (t) => t.translatorSlug === 'transliteration',
  )?.text;
  const requestedSlugs = new Set(effectiveTranslations.split(',').map((s) => s.trim()).filter(Boolean));
  const visibleTranslations = (fetchedAyah?.translations ?? []).filter(
    (t) => t.translatorSlug !== 'transliteration' || requestedSlugs.has('transliteration'),
  );

  // Never treat a valid surah:ayah pair as 404 if the API is temporarily unreachable.
  const baseAyah = fetchedAyah
    ? { ...fetchedAyah, translations: visibleTranslations }
    : {
        id: surahNumber * 1000 + ayahNumber,
        surahId: surahNumber,
        number: ayahNumber,
        numberInQuran: 0,
        ruku: 0,
        textArabic: '',
        textUthmani: '',
        textSimple: '',
        juz: 0,
        hizb: 0,
        page: 0,
        translations: [],
        words: [],
      };
  const ayah = {
    ...baseAyah,
    words: baseAyah.words?.length ? baseAyah.words : serverWords,
  };
  // Word data is already rendered by the server for crawlable word-by-word
  // content. Do not serialize every word into the interactive client reader;
  // it fetches the active locale's words only when that control is opened.
  const ayahForReader = { ...ayah, words: [] };

  // Soft timeout prevents an empty/slow tafsir lookup from stalling cold SSR TTFB.
  const tafsirs = fetchedAyah
    ? await quranApi
        .tafsir(ayah.id, undefined, { signal: AbortSignal.timeout(120) })
        .catch(() => [])
    : [];

  const meta = getSurahMeta(surahNumber, surah?.nameSimple);
  const arabicName = getSurahArabicName(surahNumber, surah?.nameArabic);
  const displayName =
    activeLocale === 'en' ? meta.nameSimple : getSurahLocalizedName(surahNumber, activeLocale);
  const ayahPath = localePath(activeLocale, getAyahPath(surahNumber, ayahNumber));
  const surahPath = localePath(activeLocale, getSurahPath(surahNumber));
  const isAyatulKursi = surahNumber === 2 && ayahNumber === 255;
  const revelationType = getSurahRevelationType(surahNumber);
  const revelationLabel = revelationType === 'makki' ? 'Makki' : 'Madani';

  const prevHref = prevRef ? localePath(activeLocale, getAyahPath(prevRef.surah, prevRef.ayah)) : null;
  const nextHref = nextRef ? localePath(activeLocale, getAyahPath(nextRef.surah, nextRef.ayah)) : null;
  const surahNm = (n: number) =>
    activeLocale === 'en' ? getSurahMeta(n).nameSimple : getSurahLocalizedName(n, activeLocale);
  const prevSurahMeta = prevRef ? { nameSimple: surahNm(prevRef.surah) } : null;
  const nextSurahMeta = nextRef ? { nameSimple: surahNm(nextRef.surah) } : null;

  const relatedAyahs = getRelatedAyahs(surahNumber, ayahNumber, ayahCount);
  // Word-by-word meaning: English uses `translation`; other languages only show a word when the
  // data really has a meaning in that language (`translations[locale]`). Nothing is machine-made.
  const wordMeaning = (w: NonNullable<typeof ayah.words>[number]): string | null =>
    activeLocale === 'en' ? w.translation || null : w.translations?.[activeLocale] || null;
  const wordsWithMeanings = (ayah.words ?? []).filter(
    (w) => w.textArabic && (activeLocale === 'en' ? w.translation || w.transliteration : wordMeaning(w)),
  );
  const fullTransliteration = buildAyahTransliteration(ayah.words ?? [], romanTransliteration);

  const primaryTranslation =
    (ayah.translations ?? []).find((t) => t.translatorSlug === snippetTranslation) ??
    (ayah.translations ?? [])[0];
  const pageSnippet = primaryTranslation?.text
    ? truncateAtWord(cleanTranslationText(primaryTranslation.text), 120)
    : undefined;
  const seo = ayahSeo(surahNumber, ayahNumber, {
    locale: activeLocale,
    translationSnippet: pageSnippet,
  });
  const manzilNum = 'manzil' in ayah && typeof ayah.manzil === 'number' ? ayah.manzil : null;
  const { ui: dict } = await getUi();
  const ap = dict.ayahPage;
  const en = activeLocale === 'en';
  const verseRef = `${meta.nameSimple} ${surahNumber}:${ayahNumber}`;
  const baseUi = ayahUi(activeLocale, {
    surahName: displayName,
    surahNumber,
    ayahNumber,
    ayahCount,
    juz: ayah.juz,
    page: ayah.page,
    ruku: ayah.ruku,
    manzil: manzilNum,
    revelation: revelationType,
  });
  const ui = en
    ? {
        ...baseUi,
        translitHeading: ap.translitAria,
        surrounding: ap.surrounding,
        related: ap.related,
        prev: ap.prev,
        next: ap.next,
        fullSurah: fmt(ap.fullSurah, { name: displayName }),
        juzLink: (n: number) => fmt(dict.common.juzN, { n }),
      }
    : baseUi;
  const surahContext = activeLocale === 'en' ? null : getSurahIntro(surahNumber, activeLocale).summary;
  const juzHref = ayah.juz
    ? juzPath(hasJuzLocale(activeLocale) ? activeLocale : 'en', ayah.juz)
    : null;
  const alternateLocales = CONTENT_LOCALES.filter(
    (loc) => loc !== activeLocale && isAyahPageIndexed(loc, surahNumber, ayahNumber),
  );
  const jsonLd = ayahJsonLd({
    surahNumber,
    ayahNumber,
    surahName: meta.nameSimple,
    path: getAyahPath(surahNumber, ayahNumber),
    locale: activeLocale,
    description: typeof seo.metadata.description === 'string' ? seo.metadata.description : undefined,
    pageName: seo.heading,
  });

  const structuredData = jsonLd;

  const featured = isFeaturedAyah(surahNumber, ayahNumber);
  const inBatch = isAyahInBatch(surahNumber, ayahNumber, activeLocale);
  const stepAyah = (s: number, a: number, delta: number): { surah: number; ayah: number } | null => {
    let curS = s;
    let curA = a + delta;
    while (curA < 1 && curS > 1) {
      curS -= 1;
      curA += getSurahAyahCount(curS);
    }
    while (curS <= 114 && curA > getSurahAyahCount(curS)) {
      curA -= getSurahAyahCount(curS);
      curS += 1;
    }
    if (curS < 1 || curS > 114 || curA < 1 || curA > getSurahAyahCount(curS)) return null;
    return { surah: curS, ayah: curA };
  };
  const batchNeighborRefs =
    inBatch || featured
      ? [-3, -2, -1, 1, 2, 3]
          .map((d) => stepAyah(surahNumber, ayahNumber, d))
          .filter((x): x is { surah: number; ayah: number } => Boolean(x))
      : [];
  const intro = featured ? ayahIntro(activeLocale, surahNumber, ayahNumber, seo.heading.includes(' — ') ? seo.heading.split(' — ')[0] : ayahLabel(activeLocale, surahNumber, ayahNumber)) : null;
  const crumbs = surahBreadcrumbsLabels(activeLocale, surahNumber, meta.nameSimple);

  return (
    <div className="flex min-h-screen flex-col bg-surface-app">
      <Header />
      <CleanTranslationUrl />
      <JsonLd data={structuredData} />
      <main
        lang={en ? undefined : localeConfig(activeLocale).hreflang}
        dir={en ? undefined : localeConfig(activeLocale).dir}
        className={`${READER_SHELL} flex-1 py-6 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] sm:py-8`}
      >
        <Breadcrumbs
          items={[
            { name: en ? dict.common.home : crumbs.home, path: localePath(activeLocale, '/') },
            { name: en ? ap.quran : crumbs.surahs, path: activeLocale === 'en' ? '/surahs' : localePath(activeLocale, '/') },
            { name: activeLocale === 'en' ? displayName : crumbs.surah, path: surahPath },
            { name: en ? fmt(ap.ayahN, { n: ayahNumber }) : `${ayahWord(activeLocale)} ${ayahNumber}`, path: ayahPath },
          ]}
        />

        <div className="mt-6 border-b border-line pb-6">
          <p className="font-arabic text-2xl font-bold text-ink sm:text-3xl" dir="rtl" lang="ar">
            {arabicName}
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">
            {seo.heading}
          </h1>
          {intro && !(isAyatulKursi && activeLocale === 'en') ? (
            <section aria-label={intro.heading} className="mt-3">
              <h2 className="sr-only">{intro.heading}</h2>
              <p className="text-sm leading-7 text-ink-2 sm:text-base">{intro.body}</p>
            </section>
          ) : null}
          <p className="mt-2 text-sm text-ink-muted">
            {activeLocale === 'en' ? (
              <>
                {fmt(ap.subline, {
                  name: meta.nameSimple,
                  meaning: surahMeaning(dict, surahNumber),
                  n: surahNumber,
                  ayah: ayahNumber,
                  count: ayahCount,
                  revelation: dict.surahUi.revelation[revelationType] || revelationLabel,
                })}
                {ayah.juz ? fmt(ap.sublineJuz, { n: ayah.juz }) : ''}
                {ayah.page ? fmt(ap.sublinePage, { n: ayah.page }) : ''}
                {ayah.ruku ? fmt(ap.sublineRuku, { n: ayah.ruku }) : ''}
                {manzilNum ? fmt(ap.sublineManzil, { n: manzilNum }) : ''}
              </>
            ) : (
              ui.positionText
            )}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
            <Link
              href={surahPath}
              className="rounded-lg border border-line bg-surface px-3 py-1.5 font-semibold text-brand transition hover:border-[var(--accent)]"
            >
              {ui.fullSurah}
            </Link>
            {juzHref && ayah.juz ? (
              <Link
                href={juzHref}
                className="rounded-lg border border-line bg-surface px-3 py-1.5 text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {ui.juzLink(ayah.juz)}
              </Link>
            ) : null}
            {prevHref ? (
              <Link
                href={prevHref}
                className="rounded-lg border border-line bg-surface px-3 py-1.5 text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {ui.prev}
              </Link>
            ) : null}
            {nextHref ? (
              <Link
                href={nextHref}
                className="rounded-lg border border-line bg-surface px-3 py-1.5 text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {ui.next}
              </Link>
            ) : null}
            <ReportMistakeButton surahNumber={surahNumber} ayahNumber={ayahNumber} />
          </div>
        </div>

        <div className="mt-8">
          <AyahBlock
            ayah={ayahForReader}
            surahNumber={surahNumber}
            surahName={meta.nameSimple}
            hasTranslations={Boolean(ayah.translations?.length)}
            locale={activeLocale}
          />
        </div>

        {fullTransliteration && (
          <section
            aria-label={ui.translitHeading}
            className="mt-6 rounded-xl border border-line bg-surface p-5"
          >
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
              {en ? fmt(ap.translitHeading, { ref: verseRef }) : ui.translitHeading}
            </h2>
            <p dir="ltr" lang="ar-Latn" className="mt-2 text-start text-sm leading-7 text-ink-2 sm:text-base">
              {fullTransliteration}
            </p>
          </section>
        )}

        {wordsWithMeanings.length > 0 && (
          <section
            aria-label={en ? fmt(ap.wordAria, { ref: verseRef }) : ui.wordHeading}
            className="mt-6 rounded-xl border border-line bg-surface p-5"
          >
            <h2 className="text-base font-bold text-ink">
              {en ? fmt(ap.wordHeading, { ref: verseRef }) : ui.wordHeading}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2" dir="rtl">
              {wordsWithMeanings.map((word) => (
                <div
                  key={word.id}
                  className="flex flex-col items-center rounded-lg border border-line-subtle bg-surface-2/50 px-3 py-2 text-center"
                >
                  <span className="font-arabic text-xl text-ink" lang="ar">
                    {word.textArabic}
                  </span>
                  {word.transliteration && (
                    <span className="mt-1 text-[11px] font-medium text-ink-muted" dir="ltr">
                      {word.transliteration}
                    </span>
                  )}
                  {wordMeaning(word) && (
                    <span className="mt-0.5 text-xs text-ink-2" dir={activeLocale === 'en' ? 'ltr' : 'rtl'}>
                      {wordMeaning(word)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {surahContext && (
          <section
            aria-label={ui.contextHeading}
            className="mt-6 space-y-2 rounded-xl border border-line bg-surface p-5 sm:p-6"
          >
            <h2 className="text-base font-bold text-ink">{ui.contextHeading}</h2>
            <p className="text-sm leading-7 text-ink-2">{surahContext}</p>
          </section>
        )}

        {isAyatulKursi && activeLocale === 'en' && (
          <section
            aria-label="About Ayatul Kursi"
            lang="en"
            dir="ltr"
            className="mt-6 space-y-4 rounded-xl border border-line bg-surface p-6"
          >
            <h2 className="text-lg font-bold text-ink">
              About Ayatul Kursi (Surah Al-Baqarah 2:255)
            </h2>
            <p className="text-sm leading-7 text-ink-2">
              Ayatul Kursi—the Verse of the Throne—is the 255th verse of Surah Al-Baqarah and is
              recognized in authentic prophetic tradition as the greatest verse in the Holy Quran
              (Sahih Muslim 810). It expresses the majesty of Allah through His eternal life
              (Al-Hayy), self-subsistence (Al-Qayyum), freedom from fatigue or sleep, all-encompassing
              knowledge, and complete sovereignty over the heavens and the earth.
            </p>
            <dl className="space-y-3 pt-2">
              {AYATUL_KURSI_FAQS.map((faq, idx) => (
                <div key={idx} className="rounded-lg border border-line-subtle bg-surface-2/40 p-4">
                  <dt className="text-sm font-semibold text-ink">{faq.question}</dt>
                  <dd className="mt-1 text-sm leading-6 text-ink-2">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {tafsirExcerpt && (
          <section
            data-tafsir-excerpt
            aria-label="Tafsir Excerpt"
            className="mt-6 space-y-2 rounded-xl border border-line bg-surface p-5 sm:p-6"
          >
            <h2 className="text-base font-bold text-ink">
              {activeLocale === 'ur'
                ? 'تفسیر کا خلاصہ'
                : activeLocale === 'fa'
                  ? 'گزیده تفسیر'
                  : activeLocale === 'ps'
                    ? 'د تفسیر لنډیز'
                    : 'Tafsir Excerpt'}
            </h2>
            <p className="whitespace-pre-line text-sm leading-7 text-ink-2">
              {tafsirExcerpt.excerpt}
            </p>
            <p className="pt-1 text-xs text-ink-muted">
              <span>{tafsirExcerpt.sourceName}</span>
              {tafsirExcerpt.author ? <span> — {tafsirExcerpt.author}</span> : null}
              <span> · </span>
              {tafsirExcerpt.licenseUrl ? (
                <a
                  href={tafsirExcerpt.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-ink"
                >
                  {tafsirExcerpt.license}
                </a>
              ) : (
                <span>{tafsirExcerpt.license}</span>
              )}
            </p>
          </section>
        )}

        {tafsirs.length > 0 && (
          <section
            aria-label={fmt(ap.tafsirAria, { ref: verseRef })}
            className="mt-6 space-y-4 rounded-xl border border-line bg-surface p-6"
          >
            <h2 className="text-lg font-bold text-ink">
              {fmt(ap.tafsirHeading, { ref: verseRef })}
            </h2>
            <div className="space-y-4">
              {tafsirs.slice(0, 2).map((item) => (
                <article key={item.id} className="rounded-lg border border-line/70 bg-surface-2/40 p-4">
                  <h3 className="text-sm font-semibold text-ink">{item.source.name}</h3>
                  {item.source.author && (
                    <p className="mt-0.5 text-xs text-ink-faint">{item.source.author}</p>
                  )}
                  <p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink-2">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Surrounding Verses (Previous & Next Ayah with Arabic + Translation snippets) */}
        {(prevRef || nextRef) && (
          <section
            aria-label={ap.surroundingAria}
            className="mt-6 space-y-3 rounded-xl border border-line bg-surface p-5 sm:p-6"
          >
            <h2 className="text-base font-bold text-ink">{ui.surrounding}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {prevRef && prevHref && prevSurahMeta ? (
                <div className="flex flex-col justify-between rounded-xl border border-line-subtle bg-surface-2/40 p-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      {en ? ap.previousAyah : ui.prev} · {prevSurahMeta.nameSimple} {prevRef.surah}:{prevRef.ayah}
                    </p>
                    {prevAyahData?.textUthmani ? (
                      <p
                        dir="rtl"
                        lang="ar"
                        className="mt-2 font-arabic text-lg leading-loose text-ink"
                      >
                        {prevAyahData.textUthmani}
                      </p>
                    ) : null}
                    {prevAyahData?.translations?.[0]?.text ? (
                      <p className="mt-1.5 text-xs leading-6 text-ink-2 sm:text-sm">
                        {truncateText(prevAyahData.translations[0].text)}
                      </p>
                    ) : (
                      <p className="mt-1.5 text-xs leading-6 text-ink-muted">
                        {fmt(ap.prevFallback, { name: prevSurahMeta.nameSimple, ayah: prevRef.ayah, ref: `${prevRef.surah}:${prevRef.ayah}` })}
                      </p>
                    )}
                  </div>
                  <Link
                    href={prevHref}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
                    {en ? fmt(ap.readRef, { name: prevSurahMeta.nameSimple, ref: `${prevRef.surah}:${prevRef.ayah}` }) : `${prevSurahMeta.nameSimple} ${prevRef.surah}:${prevRef.ayah}`}
                  </Link>
                </div>
              ) : (
                <div />
              )}

              {nextRef && nextHref && nextSurahMeta ? (
                <div className="flex flex-col justify-between rounded-xl border border-line-subtle bg-surface-2/40 p-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      {en ? ap.nextAyah : ui.next} · {nextSurahMeta.nameSimple} {nextRef.surah}:{nextRef.ayah}
                    </p>
                    {nextAyahData?.textUthmani ? (
                      <p
                        dir="rtl"
                        lang="ar"
                        className="mt-2 font-arabic text-lg leading-loose text-ink"
                      >
                        {nextAyahData.textUthmani}
                      </p>
                    ) : null}
                    {nextAyahData?.translations?.[0]?.text ? (
                      <p className="mt-1.5 text-xs leading-6 text-ink-2 sm:text-sm">
                        {truncateText(nextAyahData.translations[0].text)}
                      </p>
                    ) : (
                      <p className="mt-1.5 text-xs leading-6 text-ink-muted">
                        {fmt(ap.nextFallback, { name: nextSurahMeta.nameSimple, ayah: nextRef.ayah, ref: `${nextRef.surah}:${nextRef.ayah}` })}
                      </p>
                    )}
                  </div>
                  <Link
                    href={nextHref}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    {en ? fmt(ap.readRef, { name: nextSurahMeta.nameSimple, ref: `${nextRef.surah}:${nextRef.ayah}` }) : `${nextSurahMeta.nameSimple} ${nextRef.surah}:${nextRef.ayah}`}
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </div>
              ) : null}
            </div>
          </section>
        )}

        {batchNeighborRefs.length > 0 && (
          <nav
            aria-label={
              activeLocale === 'ur'
                ? 'قریبی آیات اور سورت/پارہ روابط'
                : activeLocale === 'fa'
                  ? 'آیات مجاور و پیوند سوره و جزء'
                  : activeLocale === 'ps'
                    ? 'نږدې آیتونه او د سورت/سپارې تړوني'
                    : 'Nearby ayahs, surah and juz'
            }
            className="mt-6 rounded-xl border border-line bg-surface p-5"
          >
            <h2 className="text-base font-bold text-ink">
              {activeLocale === 'ur'
                ? 'قریبی آیات پڑھیں'
                : activeLocale === 'fa'
                  ? 'مطالعه آیات مجاور'
                  : activeLocale === 'ps'
                    ? 'نږدې آیتونه ولولئ'
                    : 'Continue Reading Nearby Ayahs'}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {batchNeighborRefs.map((ref) => {
                const href = localePath(activeLocale, getAyahPath(ref.surah, ref.ayah));
                return (
                  <Link
                    key={`${ref.surah}:${ref.ayah}`}
                    href={href}
                    className="rounded-lg border border-line bg-surface-2/50 px-3 py-1.5 text-xs font-medium text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {ayahLabel(activeLocale, ref.surah, ref.ayah)} ({ref.surah}:{ref.ayah})
                  </Link>
                );
              })}
              <Link
                href={surahPath}
                className="rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition hover:border-[var(--accent)]"
              >
                {ui.fullSurah}
              </Link>
              {juzHref && ayah.juz ? (
                <Link
                  href={juzHref}
                  className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  {ui.juzLink(ayah.juz)}
                </Link>
              ) : null}
            </div>
          </nav>
        )}

        <section
          aria-label={ap.relatedAria}
          className="mt-6 rounded-xl border border-line bg-surface p-5"
        >
          <h2 className="text-base font-bold text-ink">{ui.related}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {relatedAyahs.map((rel) => (
              <Link
                key={`${rel.surah}:${rel.ayah}`}
                href={localePath(activeLocale, getAyahPath(rel.surah, rel.ayah))}
                className="rounded-lg border border-line bg-surface-2/50 px-3 py-1.5 text-xs font-medium text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {activeLocale === 'en' ? rel.label : `${ayahLabel(activeLocale, rel.surah, rel.ayah)} (${rel.surah}:${rel.ayah})`}
              </Link>
            ))}
          </div>
        </section>

        <SurahLearningPlans surahNumber={surahNumber} surahName={meta.nameSimple} />

        {alternateLocales.length > 0 && (
          <nav
            aria-label={ap.otherLangAria}
            className="mt-6 flex flex-wrap items-center gap-2 text-xs text-ink-muted"
          >
            <span className="font-medium text-ink-3">{ap.otherLang}</span>
            {alternateLocales.map((loc) => {
              const cfg = localeConfig(loc);
              return (
                <Link
                  key={loc}
                  href={localePath(loc, getAyahPath(surahNumber, ayahNumber))}
                  prefetch={false}
                  hrefLang={cfg.hreflang}
                  className="rounded border border-line bg-surface px-2.5 py-1 font-medium text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  {cfg.nativeName}
                </Link>
              );
            })}
          </nav>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
