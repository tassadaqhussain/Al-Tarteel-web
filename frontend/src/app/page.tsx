import { Header } from '@/components/Header';
import Link from '@/components/i18n/LocaleLink';
import { RichText } from '@/components/i18n/RichText';
import { ContinueReadingPanel } from '@/components/homepage/ContinueReadingPanel';
import { DailyReadingGoal } from '@/components/homepage/DailyReadingGoal';
import { FeaturedReciters } from '@/components/homepage/FeaturedReciters';
import { HomeDeferredSections } from '@/components/homepage/HomeDeferredSections';
import { HomeFooter } from '@/components/homepage/HomeFooter';
import { HomeHero } from '@/components/homepage/HomeHero';
import { IslamicToolsBar } from '@/components/homepage/IslamicToolsBar';
import { LearningPlansPreview } from '@/components/homepage/LearningPlansPreview';
import { QuickActions } from '@/components/homepage/QuickActions';
import { QuranExplorer, type RevelationEntry } from '@/components/homepage/QuranExplorer';
import { journeyFontVars } from '@/components/journey/fonts';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { quranApi } from '@/lib/api';
import { getDailyFeaturedArticles } from '@/lib/articles';
import { getReciterBySlug } from '@/lib/reciters-data';
import { TranslationHubs } from '@/components/surahs/TranslationHubs';
import { getUi } from '@/lib/i18n/ui/server';
import { getFeaturedLearningPlans } from '@/lib/learning-plans';
import { getCurrentProgramWeek } from '@/lib/quranic-calendar';
import { buildPageMetadata, DEFAULT_DESCRIPTION } from '@/lib/seo';
import { TOPICS, topicPath } from '@/lib/topics';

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

async function revelationPreview(): Promise<RevelationEntry[]> {
  const surahs = await quranApi.surahs().catch(() => []);
  if (!Array.isArray(surahs)) return [];
  return surahs
    .filter((s) => s.revelationOrder && s.revelationPlace)
    .sort((a, b) => a.revelationOrder! - b.revelationOrder!)
    .slice(0, 6)
    .map((s) => ({ number: s.number, place: s.revelationPlace }));
}

export default async function HomePage() {
  const [{ ui }, revelation] = await Promise.all([getUi(), revelationPreview()]);
  const h = ui.home;
  const plans = getFeaturedLearningPlans(3);
  // Only the fields the cards render, so full bios and article bodies stay out of the page payload.
  const reciters = ['mishary-rashid-alafasy', 'abdul-rahman-al-sudais', 'abdul-basit-abdul-samad']
    .map((slug) => getReciterBySlug(slug))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .map(({ slug, audioSlug, name, initials, origin, style }) => ({ slug, audioSlug, name, initials, origin, style }));
  const articles = getDailyFeaturedArticles(3)
    .map(({ slug, title, description, durationMinutes, category, image }) => ({ slug, title, description, durationMinutes, category, image }));
  const linkCls = 'font-medium text-[var(--accent)] hover:underline';
  return (
    <div className={`qp-journey qp-home qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-surface-app text-ink`}>
      <Header variant="home" />

      <main className="w-full flex-1">
        <HomeHero />

        <div className="qp-shell grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 min-[1200px]:grid-cols-[minmax(0,34fr)_minmax(0,26fr)_minmax(0,40fr)]">
          <ContinueReadingPanel />
          <DailyReadingGoal />
          <QuickActions className="md:col-span-2 min-[1200px]:col-span-1" />
        </div>

        <div className="qp-shell grid grid-cols-[minmax(0,1fr)] gap-5 pt-8 md:grid-cols-2 min-[1200px]:grid-cols-[minmax(0,46fr)_minmax(0,27fr)_minmax(0,27fr)]">
          <QuranExplorer revelation={revelation} className="md:col-span-2 min-[1200px]:col-span-1" />
          <LearningPlansPreview plans={plans} />
          <FeaturedReciters reciters={reciters} />
        </div>

        <div className="qp-shell pt-6">
          <IslamicToolsBar t={ui.tools} />
        </div>

        <HomeDeferredSections serverWeek={getCurrentProgramWeek()} articles={articles} />

        <section
          aria-labelledby="about-quranpilot-heading"
          className="mt-8 border-t border-line bg-surface-2/50 py-8"
        >
          <div className="qp-shell space-y-6">
            <div className="max-w-3xl space-y-3">
              <h2
                id="about-quranpilot-heading"
                className="font-serif qp-heading text-[1.375rem] font-bold sm:text-[1.625rem]"
              >
                {h.aboutTitle}
              </h2>
              <p className="text-sm leading-7 text-ink-2 sm:text-base">
                <RichText text={h.aboutP1} linkClassName={linkCls} />
              </p>
              <p className="text-sm leading-7 text-ink-2 sm:text-base">
                <RichText text={h.aboutP2} linkClassName={linkCls} />{' '}
                {h.aboutLanguages}{' '}
                <Link href="/ur" hrefLang="ur" className="font-medium text-[var(--accent)] hover:underline">
                  Urdu (اردو)
                </Link>
                ,{' '}
                <Link href="/ps" hrefLang="ps" className="font-medium text-[var(--accent)] hover:underline">
                  Pashto (پښتو)
                </Link>
                , {h.and}{' '}
                <Link href="/fa" hrefLang="fa" className="font-medium text-[var(--accent)] hover:underline">
                  Persian (فارسی)
                </Link>
                .
              </p>
            </div>

            <nav aria-label={h.popularTopicsAria} className="pt-2">
              <h2 className="text-sm font-bold text-ink">{h.popularTopics}</h2>
              <ul className="mt-2 flex flex-wrap gap-2 text-xs font-medium">
                {TOPICS.map((t) => (
                  <li key={t.slug}>
                    <Link
                      href={topicPath('en', t.slug)}
                      className="inline-flex min-h-8 items-center rounded-lg border border-line bg-surface px-3 py-1.5 text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      {ui.topicLabels[t.slug] || t.copy.en.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <TranslationHubs ui={ui} />

            <nav aria-label="Quran directories" className="grid gap-3 pt-2 sm:grid-cols-2">
              <Link
                href="/surahs"
                className="rounded-xl border border-line bg-surface p-4 transition hover:border-[var(--accent)] hover:bg-surface-2"
              >
                <span className="block text-sm font-bold text-ink">{h.allSurahsSummary}</span>
                <span className="mt-1 block text-xs leading-5 text-ink-muted">Browse every chapter, Arabic text, translation, and audio.</span>
              </Link>
              <Link
                href="/juz"
                className="rounded-xl border border-line bg-surface p-4 transition hover:border-[var(--accent)] hover:bg-surface-2"
              >
                <span className="block text-sm font-bold text-ink">{h.allJuzSummary}</span>
                <span className="mt-1 block text-xs leading-5 text-ink-muted">Read the Quran through its 30 traditional parts.</span>
              </Link>
            </nav>
          </div>
        </section>
      </main>

      <HomeFooter />
      <MobileBottomNavigation />
    </div>
  );
}
