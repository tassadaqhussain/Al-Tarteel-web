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
import { getReciterBySlug } from '@/lib/reciters-data';
import { getUi } from '@/lib/i18n/ui/server';
import { buildPageMetadata, DEFAULT_DESCRIPTION } from '@/lib/seo';

export const revalidate = 3600;

export const metadata = buildPageMetadata({
  title: 'QuranPilot – Read Quran Online with Translation & Audio',
  description: DEFAULT_DESCRIPTION,
  path: '/',
  keywords: [
    'read Quran online',
    'Quran with translation',
    'listen to Quran',
    'Quran reader',
    'online mushaf',
  ],
  alternatePath: '/',
});

export default async function HomePage() {
  const { locale, ui } = await getUi();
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

  return (
    <div
      className={`qp-journey qp-home qp-serene qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-[#FAF8F2] text-[#102F2C] dark:bg-[#0D1A18] dark:text-[#F6F2E8]`}
    >
      <Header variant="home" />

      <main className="w-full flex-1">
        <HomeHero locale={locale} />

        {/* Renders only when there is real reading history on this device. */}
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
      </main>

      <HomeFooter />
      <MobileBottomNavigation />
    </div>
  );
}
