import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { fmt } from '@/lib/i18n/format';
import { getUi } from '@/lib/i18n/ui/server';
import type { Metadata } from 'next';
import Link from '@/components/i18n/LocaleLink';
import { notFound } from 'next/navigation';
import { ArrowLeft, Headphones, Play } from 'lucide-react';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { ReciterSampleButton } from '@/components/reciters/ReciterSampleButton';
import { RECITERS_DIRECTORY, getReciterBySlug } from '@/lib/reciters-data';
import { SITE_NAME, SITE_URL, absoluteUrl, audioObjectJsonLd, buildPageMetadata } from '@/lib/seo';
import { getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';

type Props = { params: Promise<{ slug: string }> };

export const dynamic = 'force-static';
export const revalidate = 86400;

export function generateStaticParams() {
  return RECITERS_DIRECTORY.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const reciter = getReciterBySlug(slug);
  if (!reciter) return { title: 'Quran Reciter' };

  return buildPageMetadata({
    title: `${reciter.name} (${reciter.nameArabic}) — Quran Audio Recitation`,
    description: `Listen to ${reciter.name} (${reciter.style}, ${reciter.riwayah}) recite all 114 Surahs of the Holy Quran with Uthmani Arabic text and translations on ${SITE_NAME}.`,
    path: `/reciters/${reciter.slug}`,
    keywords: [
      reciter.name,
      reciter.nameArabic,
      `${reciter.name} Quran audio`,
      `${reciter.name} recitation`,
      reciter.style,
      reciter.riwayah,
    ],
  });
}

export default async function ReciterProfilePage({ params }: Props) {
  const { ui } = await getUi();
  const rc = ui.reciters;
  const { slug } = await params;
  const reciter = getReciterBySlug(slug);
  if (!reciter) notFound();

  const pageUrl = absoluteUrl(`/reciters/${reciter.slug}`);
  const sampleAudioUrl = `${SITE_URL}/api/v1/audio/files/${reciter.audioSlug}/001001.mp3`;
  const otherReciters = RECITERS_DIRECTORY.filter((r) => r.slug !== reciter.slug);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      name: `${reciter.name} — Quran Reciter Profile`,
      description: reciter.shortBio,
      url: pageUrl,
      inLanguage: 'en',
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
      mainEntity: {
        '@type': 'Person',
        '@id': `${pageUrl}#person`,
        name: reciter.name,
        alternateName: reciter.nameArabic,
        description: reciter.shortBio,
        jobTitle: 'Quran Reciter (Qari)',
        nationality: reciter.origin,
        url: pageUrl,
      },
    },
    audioObjectJsonLd({
      name: `Surah Al-Fatihah 1:1 recited by ${reciter.name}`,
      description: `Opening verse of Surah Al-Fatihah recited in ${reciter.style} (${reciter.riwayah}) by ${reciter.name}.`,
      reciterName: reciter.name,
      contentUrl: sampleAudioUrl,
    }),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />
      <JsonLd data={structuredData} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs
            items={[
              { name: ui.common.home, path: '/' },
              { name: rc.breadcrumb, path: '/reciters' },
              { name: reciter.name, path: `/reciters/${reciter.slug}` },
            ]}
          />
          <Link
            href="/reciters"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-3 transition hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            {rc.allReciters}
          </Link>
        </div>

        <header className="mt-6 rounded-3xl border border-line bg-surface p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)]/10 font-serif text-xl font-bold text-[var(--accent)]">
                {reciter.initials}
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
                  {fmt(rc.reciterOrigin, { origin: reciter.origin })}
                </p>
                <h1 className="mt-1 font-serif text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                  {reciter.name}
                </h1>
                <p className="mt-1 font-arabic text-2xl text-[var(--accent)]" dir="rtl" lang="ar">
                  {reciter.nameArabic}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                  <span className="rounded-md bg-surface-2 px-2.5 py-1 text-ink-2">
                    Style: {reciter.style}
                  </span>
                  <span className="rounded-md bg-surface-2 px-2.5 py-1 text-ink-2">
                    Riwayah: {reciter.riwayah}
                  </span>
                  {reciter.alternateAudioSlugs?.map((alt) => (
                    <span key={alt.slug} className="rounded-md bg-surface-2 px-2.5 py-1 text-ink-2">
                      {fmt(rc.alsoAvailable, { label: alt.label })}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <ReciterSampleButton
                audioSlug={reciter.audioSlug}
                reciterName={reciter.name}
                surahNumber={1}
                label={rc.playFatihah}
              />
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-line-subtle pt-5 text-sm leading-7 text-ink-2 sm:text-base">
            {reciter.overview.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </header>

        {/* Featured Surahs */}
        <section aria-labelledby="featured-recitations-heading" className="mt-10">
          <div className="flex items-center gap-2">
            <Headphones className="h-5 w-5 text-[var(--accent)]" aria-hidden />
            <h2 id="featured-recitations-heading" className="text-xl font-bold text-ink sm:text-2xl">
              {fmt(rc.recommendedTitle, { name: reciter.name })}
            </h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reciter.featuredSurahs.map((item) => {
              const meta = getSurahMeta(item.number);
              const href = getSurahPath(item.number);
              return (
                <Link
                  key={item.number}
                  href={href}
                  className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 transition hover:border-[var(--accent)] hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                        {fmt(rc.surahAyahs, { n: item.number, count: getSurahAyahCount(item.number) })}
                      </span>
                      <span className="font-arabic text-xl text-ink" dir="rtl" lang="ar">
                        {meta.nameArabic}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold text-ink group-hover:text-[var(--accent)]">
                      {fmt(rc.surahWithMeaning, { name: meta.nameSimple, meaning: surahMeaning(ui, item.number) })}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ink-2 sm:text-sm">{item.reason}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                    <Play className="h-3 w-3 fill-current" aria-hidden />
                    {rc.openInReader}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Complete 114 Surah Index */}
        <section aria-labelledby="all-surahs-heading" className="mt-12 rounded-2xl border border-line bg-surface p-6 sm:p-7">
          <h2 id="all-surahs-heading" className="text-lg font-bold text-ink sm:text-xl">
            {fmt(rc.allSurahsTitle, { name: reciter.name })}
          </h2>
          <p className="mt-1.5 text-sm text-ink-3">
            {fmt(rc.allSurahsBody, { name: reciter.name })}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: 114 }, (_, i) => i + 1).map((num) => {
              const m = getSurahMeta(num);
              return (
                <Link
                  key={num}
                  href={getSurahPath(num)}
                  className="truncate rounded-lg border border-line-subtle bg-surface-2/40 px-2.5 py-1.5 text-xs font-medium text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  {num}. {m.nameSimple}
                </Link>
              );
            })}
          </div>
        </section>

        {/* Other Reciters */}
        <section aria-labelledby="other-reciters-heading" className="mt-10">
          <h2 id="other-reciters-heading" className="text-lg font-bold text-ink">
            {rc.exploreOthers}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {otherReciters.map((other) => (
              <Link
                key={other.slug}
                href={`/reciters/${other.slug}`}
                className="rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {other.name}
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
