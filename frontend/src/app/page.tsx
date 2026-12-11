import { Header } from '@/components/Header';
import Link from '@/components/i18n/LocaleLink';
import { RichText } from '@/components/i18n/RichText';
import { ContinueReadingPanel } from '@/components/homepage/ContinueReadingPanel';
import { DailyReadingGoal } from '@/components/homepage/DailyReadingGoal';
import { FeaturedReciters } from '@/components/homepage/FeaturedReciters';
import { HomeFooter } from '@/components/homepage/HomeFooter';
import { HomeHero } from '@/components/homepage/HomeHero';
import { IslamicToolsBar } from '@/components/homepage/IslamicToolsBar';
import { LearningPlansPreview } from '@/components/homepage/LearningPlansPreview';
import { QuickActions } from '@/components/homepage/QuickActions';
import { QuranExplorer, type RevelationEntry } from '@/components/homepage/QuranExplorer';
import { FeaturedArticleLayout } from '@/components/journey/FeaturedArticleLayout';
import { journeyFontVars } from '@/components/journey/fonts';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { QuranJourneyTimeline } from '@/components/journey/QuranJourneyTimeline';
import { QuranSectionHeading } from '@/components/journey/QuranSectionHeading';
import { YearlyReadingProgress } from '@/components/journey/YearlyReadingProgress';
import { quranApi } from '@/lib/api';
import { getDailyFeaturedArticles } from '@/lib/articles';
import { fmt } from '@/lib/i18n/format';
import { getUi } from '@/lib/i18n/ui/server';
import { getFeaturedLearningPlans } from '@/lib/learning-plans';
import { getCurrentProgramWeek } from '@/lib/quranic-calendar';
import { getReciterBySlug } from '@/lib/reciters-data';
import { buildPageMetadata, DEFAULT_DESCRIPTION } from '@/lib/seo';
import { getAyahPath, getSurahPath, SURAH_SIMPLE_NAMES } from '@/lib/surah-meta';
import { TOPICS, topicPath } from '@/lib/topics';

export const revalidate = 3600;

/** Widely recited references; only links are shown, verse text lives on the ayah page. */
const POPULAR_VERSES: Array<[number, number]> = [[18, 1], [36, 1], [55, 1], [59, 22], [67, 1], [112, 1], [113, 1]];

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
  const j = ui.journey;
  const plans = getFeaturedLearningPlans(3);
  const reciters = ['mishary-rashid-alafasy', 'abdul-rahman-al-sudais', 'abdul-basit-abdul-samad']
    .map((slug) => getReciterBySlug(slug))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
  const articles = getDailyFeaturedArticles(3);
  const linkCls = 'font-medium text-[var(--accent)] hover:underline';
  return (
    <div className={`qp-journey qp-home qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-surface-app text-ink`}>
      <Header variant="home" />

      <main className="w-full flex-1">
        <HomeHero />

        <div className="qp-shell grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 lg:grid-cols-[minmax(0,34fr)_minmax(0,26fr)_minmax(0,40fr)]">
          <ContinueReadingPanel />
          <DailyReadingGoal />
          <QuickActions className="md:col-span-2 lg:col-span-1" />
        </div>

        <div className="qp-shell grid grid-cols-[minmax(0,1fr)] gap-5 pt-8 md:grid-cols-2 lg:grid-cols-[minmax(0,46fr)_minmax(0,27fr)_minmax(0,27fr)]">
          <QuranExplorer revelation={revelation} className="md:col-span-2 lg:col-span-1" />
          <LearningPlansPreview plans={plans} />
          <FeaturedReciters reciters={reciters} />
        </div>

        <div className="qp-shell pt-6">
          <IslamicToolsBar t={ui.tools} />
        </div>

        <section aria-label={j.timelineTitle} className="qp-shell grid grid-cols-[minmax(0,1fr)] gap-5 pt-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <QuranJourneyTimeline />
          <YearlyReadingProgress serverWeek={getCurrentProgramWeek()} />
        </section>

        <section aria-labelledby="articles-title" className="qp-shell pt-8">
          <QuranSectionHeading
            id="articles-title"
            eyebrow={j.articlesEyebrow}
            title={j.articlesTitle}
            href="/articles"
            hrefLabel={j.viewAllArticles}
          />
          <FeaturedArticleLayout
            articles={articles}
            labels={{ featured: j.featured, minRead: j.minRead, readArticle: j.readArticle }}
          />
        </section>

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
                      className="rounded-lg border border-line bg-surface px-3 py-1.5 text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      {ui.topicLabels[t.slug] || t.copy.en.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="grid gap-4 pt-2 sm:grid-cols-2">
              <details className="rounded-xl border border-line bg-surface p-4">
                <summary className="cursor-pointer text-sm font-bold text-ink">
                  {h.allSurahsSummary}
                </summary>
                <nav aria-label={h.allSurahsAria} className="mt-3 flex flex-wrap gap-1.5 text-xs">
                  {Array.from({ length: 114 }, (_, i) => {
                    const num = i + 1;
                    return (
                      <Link
                        key={num}
                        href={getSurahPath(num)}
                        prefetch={false}
                        className="rounded-md border border-line px-2 py-1 text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        {num}. {SURAH_SIMPLE_NAMES[num]}
                      </Link>
                    );
                  })}
                </nav>
              </details>

              <details className="rounded-xl border border-line bg-surface p-4">
                <summary className="cursor-pointer text-sm font-bold text-ink">
                  {h.allJuzSummary}
                </summary>
                <nav aria-label={h.allJuzAria} className="mt-3 flex flex-wrap gap-1.5 text-xs">
                  {Array.from({ length: 30 }, (_, i) => {
                    const juz = i + 1;
                    return (
                      <Link
                        key={juz}
                        href={`/juz/${juz}`}
                        prefetch={false}
                        className="rounded-md border border-line px-2.5 py-1 text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        {fmt(ui.common.juzN, { n: juz })}
                      </Link>
                    );
                  })}
                  <Link
                    href="/al-baqarah/255"
                    className="rounded-md border border-[var(--accent)]/40 px-2.5 py-1 font-medium text-[var(--accent)] hover:border-[var(--accent)]"
                  >
                    {h.ayatulKursi}
                  </Link>
                  <Link
                    href="/al-baqarah/285"
                    className="rounded-md border border-[var(--accent)]/40 px-2.5 py-1 font-medium text-[var(--accent)] hover:border-[var(--accent)]"
                  >
                    Al-Baqarah 2:285
                  </Link>
                  <Link
                    href="/al-baqarah/286"
                    className="rounded-md border border-[var(--accent)]/40 px-2.5 py-1 font-medium text-[var(--accent)] hover:border-[var(--accent)]"
                  >
                    Al-Baqarah 2:286
                  </Link>
                  {POPULAR_VERSES.map(([surah, ayah]) => (
                    <Link
                      key={`${surah}:${ayah}`}
                      href={getAyahPath(surah, ayah)}
                      prefetch={false}
                      className="rounded-md border border-[var(--accent)]/40 px-2.5 py-1 font-medium text-[var(--accent)] hover:border-[var(--accent)]"
                    >
                      <span lang="en">{SURAH_SIMPLE_NAMES[surah]}</span> {surah}:{ayah}
                    </Link>
                  ))}
                </nav>
              </details>
            </div>
          </div>
        </section>
      </main>

      <HomeFooter />
      <MobileBottomNavigation />
    </div>
  );
}
