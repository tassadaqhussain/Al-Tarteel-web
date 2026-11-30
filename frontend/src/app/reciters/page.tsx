import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Headphones, Mic, Play, Radio } from 'lucide-react';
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

export default function RecitersPage() {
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
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />
      <JsonLd data={structuredData} />

      <main lang="en" dir="ltr" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-12">
        <Breadcrumbs
          items={[
            { name: 'Home', path: '/' },
            { name: 'Quran Reciters', path: '/reciters' },
          ]}
        />

        <header className="mt-6 border-b border-line pb-8">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)]">
              <Headphones className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
                Audio Recitations &amp; Qaris
              </p>
              <h1 className="mt-1 font-serif text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                World-Renowned Quran Reciters
              </h1>
            </div>
          </div>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-2">
            The Holy Quran was revealed as a spoken recitation. Explore verified biographies,
            recitation styles, and complete 114-Surah audio recordings from history&apos;s most
            respected Qaris, synchronized with Uthmani Arabic script and translations on QuranPilot.
          </p>
        </header>

        {/* Recitation Styles Context Block */}
        <section
          aria-labelledby="styles-heading"
          className="mt-8 grid grid-cols-1 gap-6 rounded-2xl border border-line bg-surface p-6 sm:p-7 md:grid-cols-2"
        >
          <div>
            <h2 id="styles-heading" className="flex items-center gap-2 text-lg font-bold text-ink">
              <Mic className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              Murattal (مرتل) Recitation
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">
              A steady, calm, and measured recitation pacing focusing on clear Tajweed articulation
              and phonetic precision. Ideal for daily reading, listening while following the text,
              and memorization (Hifz) practice.
            </p>
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
              <Radio className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              Mujawwad (مجود) Recitation
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">
              A slower, contemplative vocal recitation designed for attentive listening and deep
              reflection, highlighting full Tajweed elongations and classical phrasing.
            </p>
          </div>
        </section>

        {/* Reciter Profiles */}
        <section aria-labelledby="reciters-list-heading" className="mt-10">
          <h2 id="reciters-list-heading" className="sr-only">
            Featured Reciters List
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {RECITERS_DIRECTORY.map((r) => (
              <article
                key={r.slug}
                className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-xs transition hover:border-[var(--accent)] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)]/10 font-serif text-lg font-bold text-[var(--accent)]">
                      {r.initials}
                    </span>
                    <div>
                      <h3 className="font-serif text-xl font-bold text-ink">
                        <Link href={`/reciters/${r.slug}`} className="hover:text-[var(--accent)]">
                          {r.name}
                        </Link>
                      </h3>
                      <p className="font-arabic text-base text-[var(--accent)]" dir="rtl" lang="ar">
                        {r.nameArabic}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded-md bg-surface-2 px-2.5 py-1 text-ink-2">
                      {r.origin}
                    </span>
                    <span className="rounded-md bg-surface-2 px-2.5 py-1 text-ink-2">
                      {r.style}
                    </span>
                    <span className="rounded-md bg-surface-2 px-2.5 py-1 text-ink-2">
                      {r.riwayah}
                    </span>
                  </div>

                  <p className="mt-3.5 text-sm leading-relaxed text-ink-2">{r.shortBio}</p>
                </div>

                <div className="mt-6 border-t border-line-subtle pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {r.featuredSurahs.slice(0, 4).map((s) => (
                      <Link
                        key={s.number}
                        href={getSurahPath(s.number)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-app px-2.5 py-1 text-xs font-semibold text-ink transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        <Play className="h-3 w-3 fill-current" aria-hidden />
                        {s.name}
                      </Link>
                    ))}
                  </div>
                  <Link
                    href={`/reciters/${r.slug}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)] hover:underline"
                  >
                    <span>View {r.name} profile &amp; all 114 Surahs</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Audio Player Integration CTA */}
        <section className="mt-12 rounded-3xl border border-white/10 bg-[#064E3B] p-8 text-white sm:p-10">
          <div className="max-w-2xl">
            <h2 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">
              Switch Reciters in Real Time
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100 sm:text-base">
              While reading any Surah on QuranPilot, open the audio bar to switch seamlessly between
              more than 30 Arabic reciters and spoken translations in English, Urdu, Pashto, and
              Persian without losing your verse position.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href="/surahs"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#064E3B] shadow-sm transition hover:bg-emerald-50"
              >
                Browse All 114 Surahs
              </Link>
              <Link
                href="/tajweed"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Study Tajweed Rules →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
