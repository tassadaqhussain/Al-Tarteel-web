import { getSurahRevelationType } from '@/lib/i18n/surah-intros';
import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { fmt } from '@/lib/i18n/format';
import Link from '@/components/i18n/LocaleLink';
import { getUi } from '@/lib/i18n/ui/server';
import { surahUi } from '@/lib/i18n/ui/surah-ui';
import { notFound, permanentRedirect } from 'next/navigation';
import { quranApi } from '@/lib/api';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { ReadingTracker } from '@/components/reader/ReadingTracker';
import { DailyMotivationReader } from '@/components/daily/DailyMotivationReader';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { OrnamentalSurahBanner } from '@/components/reader/workspace/OrnamentalSurahBanner';
import { QuranReaderLayout, QuranReaderShell } from '@/components/reader/workspace/QuranReaderLayout';
import { QuranReaderToolbar } from '@/components/reader/workspace/QuranReaderToolbar';
import { ReaderBismillah } from '@/components/reader/ReaderBismillah';
import { SurahAyahFeed } from '@/components/reader/SurahAyahFeed';
import { SurahPaginationNav } from '@/components/reader/SurahPaginationNav';
import { SurahLearningPlans } from '@/components/learning/SurahLearningPlans';
import { SurahAboutSection } from '@/components/surah/SurahAboutSection';
import { FamousAyahsSection } from '@/components/surah/FamousAyahsSection';
import { SurahAyahIndex } from '@/components/surah/SurahAyahIndex';
import { getSurahMarkdownIntro } from '@/lib/seo/surah-markdown-intro';
import { ReportMistakeButton } from '@/components/ReportMistakeButton';
import { PinnedVersesBar } from '@/components/reader/PinnedVersesBar';
import { CompareVerseModal } from '@/components/reader/CompareVerseModal';
import { CleanTranslationUrl } from '@/components/reader/CleanTranslationUrl';
import { StudyPanel } from '@/components/reader/StudyPanel';
import { getSurahArabicName, getSurahMeta, getSurahPath, SURAH_MEANINGS } from '@/lib/surah-meta';
import { resolveTranslations } from '@/lib/translation-preference';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  CONTENT_LOCALES,
  DEFAULT_CONTENT_LOCALE,
  localeConfig,
  localePath,
  type ContentLocale,
} from '@/lib/i18n/content-locales';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { surahJsonLd, surahSeo } from '@/lib/seo';
import { getSurahLocalizedName } from '@/lib/i18n/surah-localized-names';
import { isTopicLocale, topicPath, topicsForSurah } from '@/lib/topics';
import { getRelatedSurahNumbers, getSurahIntro } from '@/lib/i18n/surah-intros';
import { getSurahInfo } from '@/content/surah-info';
import { cleanTranslationText } from '@/lib/clean-translation';
import { cn } from '@/lib/utils';
import {
  readerPage,
  needsPageRedirect,
  parsePositiveInteger,
  surahPageHref,
  getSurahAyahCount,
  surahSsrLimit,
  surahTotalPages,
  surahVerseRange,
} from '@/lib/surah-pagination';
import type { Surah } from '@/lib/api';

/** Used when the API is briefly unavailable — never treat a valid surah number as 404. */
function localSurahFallback(surahNumber: number): Surah {
  const meta = getSurahMeta(surahNumber);
  return {
    id: surahNumber,
    number: surahNumber,
    nameArabic: meta.nameArabic,
    nameSimple: meta.nameSimple,
    nameComplex: meta.nameSimple,
    revelationPlace: getSurahRevelationType(surahNumber) === 'madani' ? 'madinah' : 'makkah',
    revelationOrder: null,
    numberOfAyahs: getSurahAyahCount(surahNumber),
  };
}

interface Props {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ page?: string; trans?: string }>;
  /** Set by the locale-prefixed routes (/ur, /ps, /fa); root English omits it. */
  locale?: ContentLocale;
}

export const revalidate = 3600;

/** Prefer static/ISR HTML for crawlers; translation cookie is applied client-side. */
export const dynamic = 'force-static';

export async function generateStaticParams() {
  return Array.from({ length: 114 }, (_, i) => ({ number: String(i + 1) }));
}

export async function generateMetadata({ params, searchParams, locale }: Props) {
  const { number } = await params;
  const { page: pageStr } = await searchParams;
  const n = parsePositiveInteger(number);
  if (!n || n > 114) return {};
  const ayahCount = getSurahAyahCount(n);
  const page = readerPage(pageStr, surahTotalPages(ayahCount));
  const arabicName = getSurahArabicName(n);
  return surahSeo(n, {
    arabicName,
    ayahCount,
    page,
    locale: locale ?? DEFAULT_CONTENT_LOCALE,
  }).metadata;
}

export default async function SurahPage({ params, searchParams, locale }: Props) {
  const activeLocale = locale ?? DEFAULT_CONTENT_LOCALE;
  const { ui } = await getUi();
  const su = surahUi(activeLocale, ui);
  const { number } = await params;
  const { page: pageStr, trans } = await searchParams;
  const surahNumber = parsePositiveInteger(number);
  if (!surahNumber || surahNumber > 114) notFound();

  // Do not read cookies() here — it forces fully dynamic/private responses and
  // slows Google crawling. Default + ?trans= SSR; cookie preference via CleanTranslationUrl.
  const effectiveTranslations = resolveTranslations({
    cookieValue: undefined,
    queryTrans: trans,
    defaultSlug: localeConfig(activeLocale).translationSlug,
  });

  // Surah metadata (name, Arabic, verse count, Makki/Madani) is immutable and static;
  // avoiding a serial `quranApi.surah()` round-trip cuts cold SSR TTFB in half.
  const surah = localSurahFallback(surahNumber);

  const ayahCount = surah.numberOfAyahs || getSurahAyahCount(surahNumber);
  const page = readerPage(pageStr, surahTotalPages(ayahCount));
  const markdownIntro = page === 1 ? getSurahMarkdownIntro(surahNumber, activeLocale) : null;
  const limit = Math.max(1, surahSsrLimit(ayahCount, page));
  const totalPages = surahTotalPages(ayahCount);
  const range = surahVerseRange(page, ayahCount);
  const surahPath = localePath(activeLocale, getSurahPath(surahNumber));

  if (needsPageRedirect(pageStr, page)) {
    const target = surahPageHref(surahPath, page);
    permanentRedirect(trans ? `${target}${page > 1 ? '&' : '?'}trans=${encodeURIComponent(trans)}` : target);
  }

  const ayahs = await quranApi
    .ayahsBySurah(surahNumber, {
      page,
      limit,
      translations: effectiveTranslations,
      words: false,
    })
    .catch(() => []);

  // Prev/next come from static metadata (not the API) so the links are always in the server HTML.
  const prevSurah = surahNumber > 1 ? getSurahMeta(surahNumber - 1) : null;
  const nextSurah = surahNumber < 114 ? getSurahMeta(surahNumber + 1) : null;
  const prevSurahNumber = surahNumber > 1 ? surahNumber - 1 : null;
  const nextSurahNumber = surahNumber < 114 ? surahNumber + 1 : null;

  const arabicName = getSurahArabicName(surahNumber, surah.nameArabic);
  const initialAyahs = (Array.isArray(ayahs) ? ayahs : []).map(
    ({ words: _omitWords, ...rest }) => rest,
  );
  const firstAyah = initialAyahs.length > 0 ? initialAyahs[0].number : range.start;
  const translationCount = effectiveTranslations.split(',').filter(Boolean).length;
  const primaryTranslationSlug = effectiveTranslations.split(',')[0]?.trim() || '';
  const primaryTranslatorName =
    initialAyahs
      .flatMap((ayah) => ayah.translations ?? [])
      .find((t) => t.translatorSlug === primaryTranslationSlug && t.translatorName?.trim())
      ?.translatorName?.trim() ||
    initialAyahs[0]?.translations?.[0]?.translatorName?.trim() ||
    null;

  const crumbsCopy = su.breadcrumbs(surahNumber, surah.nameSimple);
  const toolbarMeta = su.toolbarMeta(initialAyahs[0]?.page || '610',
    initialAyahs[0]?.juz || '30',
    initialAyahs[0]?.hizb || '60',
  );

  const endOfChapter = (
    <div className="mt-8">
      <div className="text-center">
        <p className="font-arabic text-2xl text-ink" lang="ar" dir="rtl">{arabicName}</p>
        <p className="mt-1 text-xs text-ink-muted">{su.endOfSurah(surah.nameSimple, ayahCount, surahNumber)}</p>
      </div>

    </div>
  );

  // The root layout is English because it also serves the unprefixed site.
  // Scope the rendered reader to its actual content language for locale URLs;
  // this is present in the server HTML for crawlers and assistive technology.
  const baseIntro = getSurahIntro(surahNumber, activeLocale);
  // Labels follow the interface language; the summary text stays as written.
  const surahIntro =
    activeLocale === 'en'
      ? {
          ...baseIntro,
          heading: fmt(ui.surahUi.introHeading, { name: getSurahMeta(surahNumber).nameSimple }),
          revelationLabel:
            getSurahRevelationType(surahNumber) === 'madani' ? ui.surahUi.madaniSurah : ui.surahUi.makkiSurah,
          ayahsLabel: fmt(ui.surahUi.nVerses, { n: getSurahAyahCount(surahNumber) }),
          meaningLabel: baseIntro.meaningLabel
            ? fmt(ui.surahUi.meaningLabel, { meaning: surahMeaning(ui, surahNumber) })
            : undefined,
          juzLabelPrefix: ui.common.juz,
        }
      : baseIntro;
  // One related-Surah list: the curated entries (with their reasons) first, then the rest.
  const curated = getSurahInfo(surahNumber, activeLocale)?.relatedSurahs ?? [];
  const relatedSurahs = [
    ...curated,
    ...getRelatedSurahNumbers(surahNumber, 6)
      .filter((n) => !curated.some((rel) => rel.surahNumber === n))
      .map((n) => ({ surahNumber: n, reason: '' })),
  ];
  const localName = (n: number) =>
    activeLocale === 'en' ? getSurahMeta(n).nameSimple : getSurahLocalizedName(n, activeLocale);
  const firstVerse = initialAyahs[0];
  const defaultVerse = firstVerse
    ? {
        ayahId: firstVerse.id,
        surahNumber,
        ayahNumber: firstVerse.number,
        surahName: surah.nameSimple,
        textUthmani: firstVerse.textUthmani,
        translation: firstVerse.translations?.[0]?.text
          ? cleanTranslationText(firstVerse.translations[0].text)
          : undefined,
      }
    : null;
  const relatedTopics = isTopicLocale(activeLocale) ? topicsForSurah(surahNumber) : [];
  const contentLocale = localeConfig(activeLocale);

  return (
    <QuranReaderShell
      lang={activeLocale === 'en' ? undefined : contentLocale.hreflang}
      dir={activeLocale === 'en' ? undefined : contentLocale.dir}
    >
      <JsonLd
        data={surahJsonLd({
          number: surahNumber,
          name: surah.nameSimple,
          arabic: arabicName,
          meaning: SURAH_MEANINGS[surahNumber],
          ayahCount,
          path: surahPath,
          locale: activeLocale,
          description: surahIntro.summary,
        })}
      />
      <Header variant="home" />

      <PinnedVersesBar />
      <CompareVerseModal />
      <CleanTranslationUrl />

      <main className="flex-1 pb-8">
        <QuranReaderLayout
          surahNumber={surahNumber}
          contentLocale={activeLocale}
          currentJuz={surahIntro.juzNumbers}
          currentPage={initialAyahs[0]?.page ?? undefined}
          defaultVerse={defaultVerse}
          nextSurah={
            nextSurahNumber
              ? { number: nextSurahNumber, name: localName(nextSurahNumber), href: localePath(activeLocale, getSurahPath(nextSurahNumber)) }
              : null
          }
        >
        <QuranReaderToolbar
          surahNumber={surahNumber}
          surahName={localName(surahNumber)}
          effectiveTranslations={effectiveTranslations}
          primaryTranslatorName={primaryTranslatorName}
          breadcrumbs={
            <Breadcrumbs
              className="mb-0 px-1 [&_ol]:flex-nowrap [&_li]:whitespace-nowrap"
              items={[
                { name: crumbsCopy.home, path: localePath(activeLocale, '/') },
                { name: crumbsCopy.surahs, path: activeLocale === 'en' ? '/surahs' : localePath(activeLocale, '/') },
                { name: crumbsCopy.surah, path: surahPath },
                ...(page > 1
                  ? [{ name: `${range.start}–${range.end}`, path: `${surahPath}?page=${page}` }]
                  : []),
              ]}
            />
          }
        />

        <ReadingTracker
          surahNumber={surahNumber}
          surahName={surah.nameSimple}
          surahNameArabic={arabicName}
          firstAyahNumber={firstAyah}
        />

        <article>
        <OrnamentalSurahBanner
          surahNumber={surahNumber}
          facts={su.chapterMeta(surahNumber, ayahCount, surah.revelationPlace)}
          heading={su.heading({ surahNumber, englishName: surah.nameSimple, page, range })}
          meaning={activeLocale === 'en' && SURAH_MEANINGS[surahNumber] ? surahMeaning(ui, surahNumber) : null}
          arabicName={arabicName}
          juz={surahIntro.juzNumbers.map((n) => ({ number: n, label: `${surahIntro.juzLabelPrefix} ${n}` }))}
          position={initialAyahs[0]?.page ? `${toolbarMeta.page} · ${toolbarMeta.juzHizb}` : null}
          infoLabel={ui.surahUi.infoButton}
          infoHref="#about-surah-heading"
        />

        {/* Optional per-surah, per-locale editorial Markdown intro above verses (content/surah-intros/{locale}/{slug}.md) */}
        {markdownIntro ? (
          <section
            data-surah-markdown-intro
            aria-label={markdownIntro.heading || surahIntro.heading}
            className="qr-card qr-hide-focus mb-5 space-y-3 px-5 py-4 sm:px-6 sm:py-5"
          >
            <h2 className="font-serif text-lg font-bold text-ink">
              {markdownIntro.heading || surahIntro.heading}
            </h2>
            {markdownIntro.paragraphs.map((paragraph, idx) => (
              <p key={idx} className="text-sm leading-7 text-ink-2 sm:text-[15px]">
                {paragraph}
              </p>
            ))}
          </section>
        ) : null}

        {/* ── Bismillah ────────────────────────────────────────────────── */}
        {surahNumber !== 9 && surahNumber !== 1 && page === 1 && <ReaderBismillah locale={activeLocale} />}

        {page > 1 && (
          <div className="mb-6 flex justify-center">
            <Link
              href={surahPath}
              className="rounded border border-line bg-surface px-4 py-2 text-sm text-ink-3 hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {su.startFromBeginning()}
            </Link>
          </div>
        )}

        <section aria-label={fmt(ui.surahUi.versesAria, { start: range.start, end: range.end, name: surah.nameSimple })}>
          <SurahAyahFeed
            surahNumber={surahNumber}
            surahName={surah.nameSimple}
            initialAyahs={initialAyahs}
            initialPage={page}
            totalPages={totalPages}
            translations={effectiveTranslations}
            hasTranslations={translationCount > 0}
            locale={activeLocale}
            endOfChapter={endOfChapter}
          />
        </section>
        <StudyPanel />

        <div className="sr-only">
          <SurahPaginationNav
            path={surahPath}
            page={page}
            totalPages={totalPages}
            ayahCount={ayahCount}
            surahName={surah.nameSimple}
            locale={activeLocale}
          />
        </div>

        <nav
          aria-label={su.navAria()}
          className="mt-6 flex items-stretch justify-between gap-3"
        >
          {prevSurahNumber ? (
            <Link
              rel="prev"
              href={localePath(activeLocale, getSurahPath(prevSurahNumber))}
              className="flex flex-1 items-center gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm transition hover:border-[var(--accent)]"
            >
              <ChevronLeft className="h-4 w-4 shrink-0 text-ink-faint rtl:rotate-180" aria-hidden />
              <span>
                <span className="block text-xs text-ink-muted">{su.navLabel('previous')}</span>
                <span className="font-semibold text-ink">
                  {prevSurahNumber}.{' '}
                  {activeLocale === 'en' ? getSurahMeta(prevSurahNumber).nameSimple : getSurahLocalizedName(prevSurahNumber, activeLocale)}
                </span>
              </span>
            </Link>
          ) : <span className="flex-1" />}
          {nextSurahNumber ? (
            <Link
              rel="next"
              href={localePath(activeLocale, getSurahPath(nextSurahNumber))}
              className="flex flex-1 items-center justify-end gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-end text-sm transition hover:border-[var(--accent)]"
            >
              <span>
                <span className="block text-xs text-ink-muted">{su.navLabel('next')}</span>
                <span className="font-semibold text-ink">
                  {nextSurahNumber}.{' '}
                  {activeLocale === 'en' ? getSurahMeta(nextSurahNumber).nameSimple : getSurahLocalizedName(nextSurahNumber, activeLocale)}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-ink-faint rtl:rotate-180" aria-hidden />
            </Link>
          ) : <span className="flex-1" />}
        </nav>

        <div className="qr-hide-focus">
        <nav
          aria-label={
            activeLocale === 'fa'
              ? 'زبان‌های دیگر این سوره'
              : activeLocale === 'ps'
                ? 'د دې سورت نورې ژبې'
                : activeLocale === 'ur'
                  ? 'اس سورت کی دیگر زبانیں'
                  : ui.surahUi.otherLanguages
          }
          className="qr-hide-focus mt-4 flex flex-wrap items-center justify-center gap-1.5 text-xs"
        >
          {CONTENT_LOCALES.map((code) => {
            const cfg = localeConfig(code);
            const isCurrent = code === activeLocale;
            return (
              <Link
                key={code}
                href={localePath(code, getSurahPath(surahNumber))}
                hrefLang={cfg.hreflang}
                lang={cfg.hreflang}
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-8 items-center rounded-md border px-2.5 font-medium transition',
                  isCurrent
                    ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                    : 'border-line text-ink-3 hover:border-[var(--accent)] hover:text-[var(--accent)]',
                )}
              >
                {cfg.nativeName}
              </Link>
            );
          })}
        </nav>

        {/* Server-rendered localized intro block above the ayahs */}
        {page === 1 && (
          <section
            data-surah-intro
            aria-label={surahIntro.heading}
            className="qr-card qr-hide-focus mt-6 px-5 py-4"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-3">
              <span className="font-serif text-sm font-bold text-ink">{surahIntro.heading}</span>
              <span aria-hidden>·</span>
              <span>{surahIntro.revelationLabel}</span>
              <span aria-hidden>·</span>
              <span>{surahIntro.ayahsLabel}</span>
              {surahIntro.meaningLabel && (
                <>
                  <span aria-hidden>·</span>
                  <span>{surahIntro.meaningLabel}</span>
                </>
              )}
            </div>
            <p lang={activeLocale === 'en' ? 'en' : undefined} className="mt-2 text-sm leading-relaxed text-ink-2">{surahIntro.summary}</p>
          </section>
        )}

        <SurahAboutSection
          surahNumber={surahNumber}
          surahName={surah.nameSimple}
          locale={activeLocale}
        />

        <FamousAyahsSection surahNumber={surahNumber} locale={activeLocale} />

        <SurahAyahIndex
          surahNumber={surahNumber}
          ayahCount={ayahCount}
          surahName={surah.nameSimple}
          locale={activeLocale}
        />

        <nav
          aria-label={
            activeLocale === 'fa'
              ? 'سوره‌های مرتبط'
              : activeLocale === 'ps'
                ? 'اړوند سورتونه'
                : activeLocale === 'ur'
                  ? 'متعلقہ سورتیں'
                  : ui.surahUi.relatedAria
          }
          className="qr-card mt-6 p-5"
        >
          <h2 className="qp-heading font-serif text-lg font-bold">
            {activeLocale === 'fa'
              ? 'سوره‌های مرتبط و پربازدید'
              : activeLocale === 'ps'
                ? 'اړوند او مشهور سورتونه'
                : activeLocale === 'ur'
                  ? 'متعلقہ اور معروف سورتیں'
                  : ui.surahUi.relatedHeading}
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 2xl:grid-cols-3">
            {relatedSurahs.map(({ surahNumber: relNum, reason }) => (
              <li key={relNum}>
                <Link
                  href={localePath(activeLocale, getSurahPath(relNum))}
                  className="block h-full rounded-lg border border-line px-3 py-2 transition hover:border-[var(--accent)]"
                >
                  <span className="flex items-center justify-between gap-2 text-sm font-semibold text-ink">
                    <span className="truncate">
                      {relNum}. {localName(relNum)}
                    </span>
                    <span className="font-arabic text-base text-ink-3" dir="rtl" lang="ar">
                      {getSurahArabicName(relNum, getSurahMeta(relNum).nameArabic)}
                    </span>
                  </span>
                  {reason ? (
                    <span lang={activeLocale === 'en' ? 'en' : undefined} className="mt-1 block text-xs leading-5 text-ink-muted">
                      {reason}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {relatedTopics.length > 0 && isTopicLocale(activeLocale) ? (
          <nav
            aria-label={activeLocale === 'ur' ? 'متعلقہ موضوعات' : ui.surahUi.relatedTopics}
            className="qr-card mt-6 p-5"
          >
            <h2 className="qp-heading font-serif text-lg font-bold">
              {activeLocale === 'ur' ? 'متعلقہ موضوعات' : ui.surahUi.relatedTopics}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2 text-sm font-medium">
              {relatedTopics.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={topicPath(activeLocale, t.slug)}
                    className="rounded-lg border border-line px-3 py-1.5 text-ink transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {(activeLocale === 'en' && ui.topicLabels[t.slug]) || t.copy[activeLocale].label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <SurahLearningPlans
          surahNumber={surahNumber}
          surahName={surah.nameSimple}
          locale={activeLocale}
        />
        <div className="mt-6 flex justify-end">
          <ReportMistakeButton surahNumber={surahNumber} locale={activeLocale} />
        </div>
        </div>
        </article>
        </QuranReaderLayout>
      </main>

      <div className="qr-hide-focus">
        <SiteFooter />
      </div>
    </QuranReaderShell>
  );
}
