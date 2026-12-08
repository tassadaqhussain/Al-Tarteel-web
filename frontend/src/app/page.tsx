import { TOPICS, topicPath } from '@/lib/topics';
import Link from '@/components/i18n/LocaleLink';
import { Header } from '@/components/Header';
import { Hero } from '@/components/home/Hero';
import { PopularSurahsRow } from '@/components/home/PopularSurahsRow';
import { TodaySection } from '@/components/home/TodaySection';
import { FeaturedLearningPlans } from '@/components/home/FeaturedLearningPlans';
import { RecitersSection } from '@/components/home/RecitersSection';
import { StartLearning } from '@/components/home/StartLearning';
import { buildPageMetadata, DEFAULT_DESCRIPTION } from '@/lib/seo';
import { SiteFooter } from '@/components/SiteFooter';
import { SITE_SHELL } from '@/components/layout/MainContainer';
import { getSurahPath, SURAH_SIMPLE_NAMES } from '@/lib/surah-meta';
import { getUi } from '@/lib/i18n/ui/server';
import { RichText } from '@/components/i18n/RichText';
import { fmt } from '@/lib/i18n/format';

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
  const linkCls = 'font-medium text-[var(--accent)] hover:underline';
  return (
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />

      <main className="w-full flex-1">
        <Hero />
        <PopularSurahsRow />
        <TodaySection />
        <FeaturedLearningPlans />
        <RecitersSection />
        <StartLearning />

        <section
          aria-labelledby="about-quranpilot-heading"
          className="border-t border-line-subtle bg-surface/60 py-12"
        >
          <div className={`${SITE_SHELL} space-y-6`}>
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
    </div>
  );
}
