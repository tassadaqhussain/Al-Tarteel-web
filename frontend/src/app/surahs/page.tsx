import type { Metadata } from 'next';
import { quranApi, type Surah } from '@/lib/api';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { SURAH_ARABIC, SURAH_SIMPLE_NAMES } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { buildPageMetadata } from '@/lib/seo';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { getUi } from '@/lib/i18n/ui/server';
import { RichText } from '@/components/i18n/RichText';
import { journeyFontVars } from '@/components/journey/fonts';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { OrnamentalDivider } from '@/components/journey/IslamicPattern';
import { SurahsHero } from '@/components/surahs/SurahsHero';
import { SurahsContinueReading } from '@/components/surahs/SurahsContinueReading';
import { SurahsExplorer } from '@/components/surahs/SurahsExplorer';
import { SurahCollections } from '@/components/surahs/SurahCollections';
import { FeaturedVerses } from '@/components/surahs/FeaturedVerses';
import { TranslationHubs } from '@/components/surahs/TranslationHubs';
import type { CollectionLite } from '@/components/surahs/types';
import { SURAH_COLLECTIONS } from '@/lib/seo/surah-collections';

export const revalidate = 3600;

export const metadata: Metadata = buildPageMetadata({
  title: 'All 114 Surahs – Read Quran Online | QuranPilot',
  description:
    'Browse all 114 surahs of the Holy Quran. Open any chapter to read Arabic Uthmani text with English translation and verse-by-verse audio.',
  path: '/surahs',
  keywords: ['Quran surahs', '114 chapters', 'Quran index', 'list of surahs', 'read Quran online'],
});

function fallbackSurahs(): Surah[] {
  return Array.from({ length: 114 }, (_, i) => {
    const number = i + 1;
    return {
      id: number,
      number,
      nameArabic: SURAH_ARABIC[number] || '',
      nameSimple: SURAH_SIMPLE_NAMES[number] || `Surah ${number}`,
      nameComplex: null,
      revelationPlace: '',
      revelationOrder: null,
      numberOfAyahs: getSurahAyahCount(number),
    };
  });
}

export default async function SurahsPage() {
  const { ui } = await getUi();
  const s = ui.surahs;
  const [surahs, translators] = await Promise.all([
    quranApi.surahs().catch(() => [] as Surah[]),
    quranApi.translators().catch(() => []),
  ]);
  const list = (Array.isArray(surahs) && surahs.length > 0 ? surahs : fallbackSurahs()).map((surah) => ({
    number: surah.number,
    nameSimple: surah.nameSimple,
    nameArabic: surah.nameArabic,
    revelationPlace: surah.revelationPlace,
    revelationOrder: surah.revelationOrder,
    numberOfAyahs: surah.numberOfAyahs || getSurahAyahCount(surah.number),
  }));
  const translationCount = Array.isArray(translators) && translators.length > 0 ? translators.length : null;
  const localized = ui.surahDirectory.collections as Record<string, { title: string; description: string }>;
  const collections: CollectionLite[] = SURAH_COLLECTIONS.map((c) => ({
    id: c.id as CollectionLite['id'],
    title: localized[c.id]?.title ?? c.title,
    description: localized[c.id]?.description ?? c.description,
    numbers: c.numbers,
  }));

  return (
    <div className={`qp-journey qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-surface-app`}>
      <Header />
      <main className="mx-auto w-full max-w-none flex-1 px-4 pb-16 pt-5 sm:px-8 lg:px-12 lg:pt-6 2xl:px-20">
        <Breadcrumbs items={[{ name: ui.common.home, path: '/' }, { name: s.breadcrumb, path: '/surahs' }]} />
        <SurahsHero ui={ui} translationCount={translationCount} />
        <SurahsContinueReading />
        <SurahsExplorer surahs={list} collections={collections} featured={<FeaturedVerses ui={ui} />}
          allExtra={<SurahCollections ui={ui} collections={collections} />}
        />
        <TranslationHubs ui={ui} />

        <section aria-labelledby="surahs-guide-heading" className="mx-auto mt-14 max-w-3xl">
          <OrnamentalDivider className="mx-auto mb-6 h-4 w-48" />
          <p className="qp-eyebrow text-center">{ui.surahsPage.guideEyebrow}</p>
          <h2 id="surahs-guide-heading" className="mt-1 text-center font-serif text-2xl font-bold text-ink sm:text-[1.75rem]">
            {s.guideTitle}
          </h2>
          <div className="mt-5 space-y-4 text-[15px] leading-8 text-ink-2 sm:text-base">
            <p>
              <RichText text={s.guideP1} linkClassName="font-medium text-[var(--accent)] hover:underline" />
            </p>
            <p>
              <RichText text={s.guideP2} linkClassName="font-medium text-[var(--accent)] hover:underline" />
            </p>
          </div>
          <OrnamentalDivider className="mx-auto mt-8 h-4 w-48" />
        </section>
      </main>
      <SiteFooter />
      <MobileBottomNavigation />
    </div>
  );
}
