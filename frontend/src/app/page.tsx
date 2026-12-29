import { Header } from '@/components/Header';
import { ContinueReadingPanel } from '@/components/homepage/ContinueReadingPanel';
import { FeaturedReciters } from '@/components/homepage/FeaturedReciters';
import { HomeFooter } from '@/components/homepage/HomeFooter';
import { HomeHero } from '@/components/homepage/HomeHero';
import { LearningCards } from '@/components/homepage/LearningCards';
import { PopularSurahCards } from '@/components/homepage/PopularSurahCards';
import { ToolCards } from '@/components/homepage/ToolCards';
import { QuranExplorer } from '@/components/homepage/QuranExplorer';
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
  const { ui } = await getUi();
  // Only the fields the cards render, so full biographies stay out of the page payload.
  const reciters = ['mishary-rashid-alafasy', 'abdul-rahman-al-sudais', 'saad-al-ghamdi']
    .map((slug) => getReciterBySlug(slug))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .map(({ slug, audioSlug, name, initials, origin, style }) => ({ slug, audioSlug, name, initials, origin, style }));
  return (
    <div className={`qp-journey qp-home qp-serene qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-surface-app text-ink`}>
      <Header variant="home" />

      <main className="w-full flex-1">
        <HomeHero>
          <PopularSurahCards className="min-w-0" />
        </HomeHero>
        {/* Renders only when there is real reading history on this device. */}
        <div className="qp-shell empty:hidden [&>section]:mt-5">
          <ContinueReadingPanel className="min-h-[132px]" />
        </div>
        <QuranExplorer ui={ui} />
        <div className="qp-shell grid grid-cols-1 gap-8 py-10 lg:grid-cols-3">
          <LearningCards ui={ui} />
          <FeaturedReciters reciters={reciters} />
          <ToolCards ui={ui} />
        </div>
      </main>

      <HomeFooter />
      <MobileBottomNavigation />
    </div>
  );
}
