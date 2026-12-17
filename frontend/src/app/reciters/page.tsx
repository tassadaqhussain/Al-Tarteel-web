import { fmt } from '@/lib/i18n/format';
import { getUi } from '@/lib/i18n/ui/server';
import type { Metadata } from 'next';
import Link from '@/components/i18n/LocaleLink';
import { ArrowRight, Mic, Play, Radio } from 'lucide-react';
import { IslamicPattern } from '@/components/journey/IslamicPattern';
import { journeyFontVars } from '@/components/journey/fonts';
import { ToolHero } from '@/components/tools/ToolHero';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { RECITERS_DIRECTORY } from '@/lib/reciters-data';
import { SITE_NAME, SITE_URL, absoluteUrl, buildPageMetadata } from '@/lib/seo';
import { getSurahPath } from '@/lib/surah-meta';

export const revalidate = 86400;

export const metadata: Metadata = buildPageMetadata({
  title: `Quran Reciters — Listen to World-Renowned Qaris | ${SITE_NAME}`,
  description:
    'Listen to world-renowned Quran reciters including Mishary Rashid Alafasy, Abdul Basit Abdul Samad, Abdul Rahman Al-Sudais, Mahmoud Khalil Al-Husary, and Yasser Al-Dosari.',
  path: '/reciters',
  keywords: [
    'Quran reciters',
    'listen Quran online',
    'Mishary Alafasy',
    'Abdul Basit',
    'Sudais Quran recitation',
    'Al-Husary',
    'Murattal vs Mujawwad',
    'Quran audio player',
  ],
});

export default async function RecitersPage() {
  const { ui } = await getUi();
  const rc = ui.reciters;
  const pageUrl = absoluteUrl('/reciters');

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Quran Reciters Directory – ${SITE_NAME}`,
      description:
        'Biographies, audio recordings, and recitation styles of world-renowned Holy Quran Qaris.',
      url: pageUrl,
      inLanguage: 'en',
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: `Featured Quran Reciters – ${SITE_NAME}`,
      url: pageUrl,
      numberOfItems: RECITERS_DIRECTORY.length,
      itemListElement: RECITERS_DIRECTORY.map((r, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: absoluteUrl(`/reciters/${r.slug}`),
        item: {
          '@type': 'Person',
          name: r.name,
          alternateName: r.nameArabic,
          description: r.shortBio,
          jobTitle: 'Quran Reciter (Qari)',
          nationality: r.origin,
          url: absoluteUrl(`/reciters/${r.slug}`),
        },
      })),
    },
  ];

  return (
    <div className={`qp-journey qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-surface-app text-ink`}>
      <Header />
      <JsonLd data={structuredData} />

      <ToolHero eyebrow={rc.eyebrow} title={rc.title} lead={rc.intro} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-14 pt-6 sm:px-6 lg:pb-16">
        <Breadcrumbs
          items={[
            { name: ui.common.home, path: '/' },
            { name: rc.breadcrumb, path: '/reciters' },
          ]}
        />

        {/* Recitation styles */}
        <section aria-labelledby="styles-heading" className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            { id: 'styles-heading', Icon: Mic, title: rc.murattalTitle, body: rc.murattalBody },
            { id: undefined, Icon: Radio, title: rc.mujawwadTitle, body: rc.mujawwadBody },
          ].map(({ id, Icon, title, body }) => (
            <div key={title} className="qp-parchment flex gap-4 p-5 sm:p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/10 text-[var(--accent)]">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <h2 id={id} className="font-serif text-lg font-bold text-ink">
                  {title}
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-ink-2">{body}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Reciter profiles */}
        <section aria-labelledby="reciters-list-heading" className="mt-10">
          <h2 id="reciters-list-heading" className="sr-only">
            {rc.listHeading}
          </h2>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
            {RECITERS_DIRECTORY.map((r) => (
              <article
                key={r.slug}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[rgb(var(--c-gold))]/60 hover:shadow-md"
              >
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex items-center gap-4">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[rgb(var(--qp-forest))] font-serif text-lg font-bold text-[#E9D9B0] ring-4 ring-[rgb(var(--qp-forest))]/10">
                      {r.initials}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-serif text-xl font-bold leading-snug text-ink">
                        <Link href={`/reciters/${r.slug}`} className="after:absolute after:inset-0 group-hover:text-[var(--accent)]">
                          {r.name}
                        </Link>
                      </h3>
                      <p className="font-arabic text-xl leading-snug text-[rgb(var(--qp-gold-text))]" dir="rtl" lang="ar">
                        {r.nameArabic}
                      </p>
                    </div>
                  </div>

                  <ul className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                    {[r.origin, r.style, r.riwayah].map((tag) => (
                      <li key={tag} className="rounded-full bg-surface-2 px-3 py-1 text-ink-2 ring-1 ring-inset ring-line">
                        {tag}
                      </li>
                    ))}
                  </ul>

                  <p dir="ltr" lang="en" className="mt-4 text-sm leading-6 text-ink-2 rtl:text-right">{r.shortBio}</p>
                </div>

                <div className="relative z-10 border-t border-line-subtle bg-surface-2/50 px-5 py-4 sm:px-6">
                  <div className="flex flex-wrap gap-2">
                    {r.featuredSurahs.slice(0, 4).map((s) => (
                      <Link
                        key={s.number}
                        href={getSurahPath(s.number)}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-ink transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        <Play className="h-3 w-3 fill-current rtl:-scale-x-100" aria-hidden />
                        {s.name}
                      </Link>
                    ))}
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent)]">
                    {fmt(rc.viewProfile, { name: r.name })}
                    <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Audio player CTA */}
        <section className="qp-emerald relative isolate mt-14 overflow-hidden rounded-3xl p-8 sm:p-12">
          <IslamicPattern className="-z-10 text-[rgb(var(--qp-gold-muted))] opacity-[0.08]" />
          <div className="max-w-2xl">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">{rc.switchTitle}</h2>
            <p className="mt-3 text-sm leading-7 text-[#D9E3DC] sm:text-base">{rc.switchBody}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/surahs"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[rgb(var(--qp-forest))] shadow-sm transition hover:bg-[#F4F0E7]"
              >
                {rc.browseSurahs}
              </Link>
              <Link
                href="/tajweed"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                {rc.studyTajweed}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
