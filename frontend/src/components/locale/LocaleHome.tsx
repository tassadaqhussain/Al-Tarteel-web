import { ChevronDown } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { Header } from '@/components/Header';
import { ContinueReadingPanel } from '@/components/homepage/ContinueReadingPanel';
import { ExploreByTopic } from '@/components/homepage/ExploreByTopic';
import { ExploreQuranSection } from '@/components/homepage/ExploreQuranSection';
import { FeaturedReciters } from '@/components/homepage/FeaturedReciters';
import { HomeFooter } from '@/components/homepage/HomeFooter';
import { HomeHero } from '@/components/homepage/HomeHero';
import { LearningCards } from '@/components/homepage/LearningCards';
import { PopularLinksSection } from '@/components/homepage/PopularLinksSection';
import { ReadInLanguage } from '@/components/homepage/ReadInLanguage';
import { ToolCards } from '@/components/homepage/ToolCards';
import { VerseOfTheDay } from '@/components/homepage/VerseOfTheDay';
import { preloadDailyAyahs } from '@/components/homepage/daily-ayah';
import { journeyFontVars } from '@/components/journey/fonts';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { JsonLd } from '@/components/seo/JsonLd';
import { getReciterBySlug } from '@/lib/reciters-data';
import { getSurahPath, SURAH_SIMPLE_NAMES } from '@/lib/surah-meta';
import { getSurahLocalizedName } from '@/lib/i18n/surah-localized-names';
import { absoluteUrl, SITE_NAME } from '@/lib/seo';
import {
  localeConfig,
  localePath,
  type PrefixedLocale,
} from '@/lib/i18n/content-locales';
import { hasJuzLocale, juzPath as buildJuzPath } from '@/lib/i18n/juz-copy';
import { LOCALE_LANDING } from '@/lib/i18n/locale-landing';
import { getUiDict } from '@/lib/i18n/ui/load';

/**
 * Localized landing hub at /ur, /ps, /fa — renders the exact same editorial
 * QuranPilot homepage layout as `/` in full RTL with localized copy, verified
 * localized Verse of the Day, recitations, guided learning, topics, tools,
 * and an unobtrusive collapsible directory preserving all 114 surah & 30 juz
 * links for SEO crawlers and deep navigation.
 */
export async function LocaleHome({ locale }: { locale: PrefixedLocale }) {
  const config = localeConfig(locale);
  const copy = LOCALE_LANDING[locale];
  const ui = getUiDict(locale);
  const homePath = localePath(locale, '/');

  const verses = await preloadDailyAyahs(locale);
  const reciters = ['mishary-rashid-alafasy', 'abdul-basit-abdul-samad', 'abdul-rahman-al-sudais']
    .map((slug) => getReciterBySlug(slug))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .map(({ slug, audioSlug, name, initials, origin, style }) => ({
      slug,
      audioSlug,
      name,
      initials,
      origin,
      style,
    }));

  const juzHeading =
    locale === 'fa'
      ? '۳۰ جزء قرآن کریم'
      : locale === 'ps'
        ? 'د قرآن کریم ۳۰ سپارې'
        : 'قرآن مجید کے 30 پارے';
  const juzPrefix = locale === 'fa' ? 'جزء' : locale === 'ps' ? 'سپاره' : 'پارہ';
  const directorySummary =
    locale === 'fa'
      ? 'فهرست کامل ۱۱۴ سوره و ۳۰ جزء قرآن کریم'
      : locale === 'ps'
        ? 'د ټولو ۱۱۴ سورتونو او ۳۰ سپارو بشپړ لړلیک'
        : 'تمام 114 سورتوں اور 30 پاروں کی مکمل فہرست';

  return (
    <div
      lang={config.hreflang}
      dir={config.dir}
      className={`qp-journey qp-home qp-serene qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-[#FAF8F2] text-[#102F2C] dark:bg-[#0D1A18] dark:text-[#F6F2E8]`}
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: copy.heading,
          description: copy.metaDescription,
          url: absoluteUrl(homePath),
          inLanguage: config.hreflang,
          isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: absoluteUrl('/') },
        }}
      />
      <Header variant="home" />

      <main className="w-full flex-1">
        <HomeHero locale={locale} />

        <div className="mx-auto w-full max-w-[1040px] px-4 empty:hidden sm:px-6 [&>section]:mt-4">
          <ContinueReadingPanel className="min-h-[116px]" />
        </div>

        <ExploreQuranSection
          locale={locale}
          verseOfTheDay={<VerseOfTheDay locale={locale} preloaded={verses} className="h-full w-full" />}
        />

        <FeaturedReciters locale={locale} reciters={reciters} />

        <LearningCards locale={locale} ui={ui} />

        <ExploreByTopic locale={locale} ui={ui} />

        <ToolCards locale={locale} ui={ui} />

        <PopularLinksSection locale={locale} />

        <ReadInLanguage locale={locale} />

        {/* Compact collapsible full index so crawlers & readers can reach all 114 surahs and 30 juz without cluttering the landing layout */}
        <section
          aria-labelledby="locale-directory-heading"
          className="mx-auto w-full max-w-[1040px] px-4 pb-8 sm:px-6"
        >
          <details className="group rounded-2xl border border-[#E2D9C8] bg-white/80 shadow-[0_1px_6px_rgba(16,47,44,0.03)] dark:border-[#264640] dark:bg-[#132522]/80">
            <summary
              id="locale-directory-heading"
              className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-serif text-sm font-bold text-[#102F2C] dark:text-[#F6F2E8] sm:text-[15px] [&::-webkit-details-marker]:hidden"
            >
              <span>{directorySummary}</span>
              <ChevronDown
                className="h-4 w-4 shrink-0 text-[#B89A5F] transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>

            <div className="space-y-6 border-t border-[#EFE8DA] px-5 py-5 dark:border-[#213E39]">
              <article className="space-y-2 text-sm leading-relaxed text-[#52635F] dark:text-[#B4C4BF]">
                <h2 className="font-serif text-base font-bold text-[#102F2C] dark:text-[#F6F2E8]">
                  {copy.heading}
                </h2>
                <p>{copy.intro}</p>
                {copy.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </article>

              <div>
                <h3 className="mb-3 font-serif text-sm font-bold text-[#102F2C] dark:text-[#F6F2E8]">
                  {copy.surahIndexHeading}
                </h3>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 114 }, (_, index) => {
                    const number = index + 1;
                    const localized = getSurahLocalizedName(number, locale);
                    const english = SURAH_SIMPLE_NAMES[number] || `Surah ${number}`;
                    return (
                      <li key={number}>
                        <Link
                          href={localePath(locale, getSurahPath(number))}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#E2D9C8] bg-[#FAF8F2]/60 px-3 py-2 text-xs transition hover:border-[#B89A5F] dark:border-[#264640] dark:bg-[#10211E]"
                        >
                          <span className="font-semibold text-[#102F2C] dark:text-[#F6F2E8]">
                            {number}. {localized}
                          </span>
                          <span className="text-[#52635F] dark:text-[#9CB0AA]" dir="ltr">
                            {english}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div>
                <h3 className="mb-3 font-serif text-sm font-bold text-[#102F2C] dark:text-[#F6F2E8]">
                  {juzHeading}
                </h3>
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
                  {Array.from({ length: 30 }, (_, index) => {
                    const juz = index + 1;
                    return (
                      <li key={juz}>
                        <Link
                          href={hasJuzLocale(locale) ? buildJuzPath(locale, juz) : buildJuzPath('en', juz)}
                          className="flex items-center justify-center rounded-lg border border-[#E2D9C8] bg-[#FAF8F2]/60 px-2.5 py-1.5 text-xs font-semibold text-[#102F2C] transition hover:border-[#B89A5F] dark:border-[#264640] dark:bg-[#10211E] dark:text-[#F6F2E8]"
                        >
                          {juzPrefix} {juz}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="text-xs text-[#52635F] dark:text-[#A5B8B2]">
                {locale === 'ur' ? (
                  <Link href="/quran-urdu-translation" className="font-semibold text-[#123F3B] underline dark:text-[#D8BE84]">
                    Quran Urdu translation hub
                  </Link>
                ) : locale === 'ps' ? (
                  <Link href="/quran-pashto-translation" className="font-semibold text-[#123F3B] underline dark:text-[#D8BE84]">
                    Quran Pashto translation hub
                  </Link>
                ) : (
                  <Link href="/quran-persian-translation" className="font-semibold text-[#123F3B] underline dark:text-[#D8BE84]">
                    صفحه ترجمه فارسی قرآن
                  </Link>
                )}
              </div>
            </div>
          </details>
        </section>
      </main>

      <HomeFooter />
      <MobileBottomNavigation />
    </div>
  );
}
