import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { journeyFontVars } from '@/components/journey/fonts';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { ReadingGoalPage } from '@/components/reading-goal/ReadingGoalPage';
import { ReadingJourneyHero } from '@/components/reading-goal/ReadingJourneyHero';
import { quranApi } from '@/lib/api';
import { cleanTranslationText } from '@/lib/clean-translation';
import { getUi } from '@/lib/i18n/ui/server';

export const revalidate = 3600;

// Existing text of this page, used only if the Quran API cannot be reached.
const FALLBACK = {
  arabic: 'وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا',
  translation: 'And recite the Qur’an with measured recitation.',
};

export default async function ReadingGoalRoute() {
  const { ui } = await getUi();
  const res = await quranApi.ayah(73, 4, { translations: 'en-sahih-international' }).catch(() => null);
  const verse = {
    arabic: res?.textUthmani || FALLBACK.arabic,
    translation: res?.translations?.[0]?.text ? cleanTranslationText(res.translations[0].text) : FALLBACK.translation,
  };
  return (
    <div className={`qp-journey qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-surface-app`}>
      <Header />
      <ReadingJourneyHero rj={ui.readingJourney} />
      <ReadingGoalPage verse={verse} />
      <SiteFooter />
      <MobileBottomNavigation />
    </div>
  );
}
