import { Header } from '@/components/Header';
import Link from '@/components/i18n/LocaleLink';
import { RichText } from '@/components/i18n/RichText';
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
import { TranslationHubs } from '@/components/surahs/TranslationHubs';
import { getUi } from '@/lib/i18n/ui/server';
import { getFeaturedLearningPlans } from '@/lib/learning-plans';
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

export default async function HomePage() {
  const { ui } = await getUi();
  const h = ui.home;
  const plans = getFeaturedLearningPlans(3);
  // Only the fields the cards render, so full biographies stay out of the page payload.
  const reciters = ['mishary-rashid-alafasy', 'abdul-rahman-al-sudais', 'abdul-basit-abdul-samad']
    .map((slug) => getReciterBySlug(slug))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .map(({ slug, audioSlug, name, nameArabic, initials, origin, style, shortBio }) => ({ slug, audioSlug, name, nameArabic, initials, origin, style, shortBio }));
  const linkCls = 'font-medium text-[var(--accent)] hover:underline';
  return (
    <div className={`qp-journey qp-home qp-serene qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-surface-app text-ink`}>
      <Header variant="home" />

      <main className="w-full flex-1">
        <HomeHero />
        {/* Renders only when there is real reading history on this device. */}
        <div className="qp-shell empty:hidden [&>section]:mt-6">
          <ContinueReadingPanel className="min-h-[132px]" />
        </div>
        <PopularSurahCards />
        <QuranExplorer />
        <LearningCards plans={plans} />
        <FeaturedReciters reciters={reciters} />
        <ToolCards ui={ui} />

        <section
          aria-labelledby="about-quranpilot-heading"
          className="border-t border-line bg-surface-2/50 py-8"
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
