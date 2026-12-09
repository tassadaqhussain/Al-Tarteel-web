import { TOPICS, topicPath } from '@/lib/topics';
import Link from '@/components/i18n/LocaleLink';
import { Header } from '@/components/Header';
import { QuranHero } from '@/components/journey/QuranHero';
import { JourneyDashboard } from '@/components/journey/JourneyDashboard';
import { AyahReflectionPanel } from '@/components/journey/AyahReflectionPanel';
import { QuranExploreTabs } from '@/components/journey/QuranExploreTabs';
import { LearningPlanEditorialCard } from '@/components/journey/LearningPlanEditorialCard';
import { ReciterAudioCard } from '@/components/journey/ReciterAudioCard';
import { FeaturedArticleLayout } from '@/components/journey/FeaturedArticleLayout';
import { QuranSectionHeading } from '@/components/journey/QuranSectionHeading';
import { ToolCard } from '@/components/tools/ToolCard';
import { TOOLS } from '@/lib/tools/registry';
import { MobileWelcome, MobileRecentBookmarks } from '@/components/journey/MobileHome';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { journeyFontVars } from '@/components/journey/fonts';
import { getFeaturedLearningPlans } from '@/lib/learning-plans';
import { getReciterBySlug } from '@/lib/reciters-data';
import { getDailyFeaturedArticles } from '@/lib/articles';
import { buildPageMetadata, DEFAULT_DESCRIPTION } from '@/lib/seo';
import { SiteFooter } from '@/components/SiteFooter';
import { getSurahPath, SURAH_SIMPLE_NAMES } from '@/lib/surah-meta';
import { getUi } from '@/lib/i18n/ui/server';
import { RichText } from '@/components/i18n/RichText';
import { fmt } from '@/lib/i18n/format';

export const revalidate = 3600;

/** Shared section rhythm: max 1440px, 32-48px desktop padding, 40-56px between sections. */
const SECTION = 'mx-auto w-full max-w-none px-4 pt-10 sm:px-8 lg:px-12 lg:pt-14 2xl:px-20';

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
  const h = ui.home;
  const j = ui.journey;
  const plans = getFeaturedLearningPlans(6);
  const reciters = ['mishary-rashid-alafasy', 'abdul-rahman-al-sudais', 'abdul-basit-abdul-samad', 'yasser-al-dosari']
    .map((slug) => getReciterBySlug(slug))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
  const articles = getDailyFeaturedArticles(3);
  const linkCls = 'font-medium text-[var(--accent)] hover:underline';
  return (
    <div className={`qp-journey qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-surface-app text-ink`}>
      <Header />

      <main className="w-full flex-1">
        <MobileWelcome />
        <QuranHero />

        <section aria-label={j.timelineTitle} className={`${SECTION} pt-4 lg:pt-12`}>
          <JourneyDashboard />
        </section>

        <section className={SECTION}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-12">
            <AyahReflectionPanel className="lg:col-span-5" />
            <QuranExploreTabs className="lg:col-span-7" />
          </div>
        </section>

        <section aria-labelledby="plans-title" className={SECTION}>
          <QuranSectionHeading
            id="plans-title"
            eyebrow={j.plansEyebrow}
            title={j.plansTitle}
            href="/learning-plans"
            hrefLabel={j.viewAllPlans}
          />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan, i) => (
              <LearningPlanEditorialCard key={plan.slug} plan={plan} index={i} />
            ))}
          </div>
        </section>

        <section aria-labelledby="reciters-title" className={SECTION}>
          <QuranSectionHeading
            id="reciters-title"
            eyebrow={j.recitersEyebrow}
            title={j.recitersTitle}
            href="/reciters"
            hrefLabel={j.exploreAllReciters}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reciters.map((r) => (
              <ReciterAudioCard key={r.slug} reciter={r} />
            ))}
          </div>
        </section>

        <MobileRecentBookmarks />

        <section aria-labelledby="tools-title" className={SECTION}>
          <QuranSectionHeading
            id="tools-title"
            eyebrow={ui.tools.homeEyebrow}
            title={ui.tools.homeTitle}
            href="/tools"
            hrefLabel={ui.tools.viewAll}
          />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3">
            {TOOLS.map((tool) => (
              <ToolCard key={tool.id} tool={tool} t={ui.tools} />
            ))}
          </div>
        </section>

        <section aria-labelledby="articles-title" className={SECTION}>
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
          className="mt-14 border-t border-line bg-surface-2/50 py-12"
        >
          <div className="mx-auto w-full max-w-none space-y-6 px-4 sm:px-8 lg:px-12 2xl:px-20">
            <div className="max-w-3xl space-y-3">
              <h2
                id="about-quranpilot-heading"
                className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl"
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
                </nav>
              </details>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <MobileBottomNavigation />
    </div>
  );
}
