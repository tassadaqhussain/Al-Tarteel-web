import { Header } from '@/components/Header';
import { ContinueReadingPanel } from '@/components/homepage/ContinueReadingPanel';
import { ExploreQuran } from '@/components/homepage/ExploreQuran';
import { HomeFooter } from '@/components/homepage/HomeFooter';
import { HomeHero } from '@/components/homepage/HomeHero';
import { GuidedLearning, HomeTools, TopicLinks } from '@/components/homepage/HomeSections';
import { LanguageCards } from '@/components/homepage/LanguageCards';
import { Recitations } from '@/components/homepage/Recitations';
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
  const [{ ui }, verses] = await Promise.all([getUi(), preloadDailyAyahs()]);
  // Only the fields the rows render, so full biographies stay out of the page payload.
  const reciters = ['mishary-rashid-alafasy', 'abdul-basit-abdul-samad', 'abdul-rahman-al-sudais']
    .map((slug) => getReciterBySlug(slug))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .map(({ slug, audioSlug, name, shortBio }) => ({ slug, audioSlug, name, shortBio }));
  return (
    <div className={`qp-journey qp-home qp-serene qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-surface-app text-ink`}>
      <Header variant="home" />

      <main className="w-full flex-1">
        <HomeHero />
        {/* Renders only when there is real reading history on this device. */}
        <div className="qp-shell empty:hidden [&>section]:mx-auto [&>section]:mt-6 [&>section]:max-w-5xl">
          <ContinueReadingPanel className="min-h-[132px]" />
        </div>
        <ExploreQuran>
          <VerseOfTheDay preloaded={verses} className="w-full" />
        </ExploreQuran>
        <Recitations reciters={reciters} />
        <GuidedLearning ui={ui} />
        <TopicLinks ui={ui} />
        <HomeTools ui={ui} />
        <LanguageCards />
      </main>

      <HomeFooter />
      <MobileBottomNavigation />
    </div>
  );
}
