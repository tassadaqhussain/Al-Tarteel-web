import type { Metadata } from 'next';
import { quranApi, type Surah } from '@/lib/api';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { SITE_SHELL } from '@/components/layout/MainContainer';
import { SurahGrid } from '@/components/home/SurahGrid';
import { SURAH_ARABIC, SURAH_SIMPLE_NAMES } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { buildPageMetadata } from '@/lib/seo';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { SurahDirectorySections } from '@/components/seo/SurahDirectorySections';
import Link from '@/components/i18n/LocaleLink';
import { getUi } from '@/lib/i18n/ui/server';
import { BookOpen, Headphones, Languages } from 'lucide-react';
import { RichText } from '@/components/i18n/RichText';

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
  const surahs = await quranApi.surahs().catch(() => [] as Surah[]);
  const list = (Array.isArray(surahs) && surahs.length > 0 ? surahs : fallbackSurahs()).map((surah) => ({
    ...surah,
    numberOfAyahs: surah.numberOfAyahs || getSurahAyahCount(surah.number),
  }));

  return (
    <div className="min-h-screen bg-surface-2">
      <Header />
      <main className={`${SITE_SHELL} py-7`}>
        <Breadcrumbs items={[{ name: ui.common.home, path: '/' }, { name: s.breadcrumb, path: '/surahs' }]} />
        <header className="relative mt-5 overflow-hidden rounded border border-emerald-900/10 bg-surface-2 shadow-sm">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-950 via-emerald-700 to-amber-500" />
          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:p-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                {s.eyebrow}
              </p>
              <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl lg:text-6xl">
                {s.title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-8 text-ink-3">
                <RichText text={s.intro} linkClassName="font-bold text-brand hover:underline" />
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 lg:self-end">
              <div className="rounded bg-emerald-950 p-4 text-white shadow-lg shadow-emerald-950/10">
                <BookOpen className="h-5 w-5" aria-hidden />
                <p className="mt-4 text-2xl font-extrabold">114</p>
                <p className="text-xs font-semibold text-emerald-50/80">{s.statSurahs}</p>
              </div>
              <div className="rounded border border-warning/[0.18] bg-brand-gold/15 p-4 text-ink">
                <Languages className="h-5 w-5 text-warning" aria-hidden />
                <p className="mt-4 text-sm font-extrabold">{s.statMeaning}</p>
                <p className="text-xs font-semibold text-ink-muted">{s.statTranslations}</p>
              </div>
              <div className="rounded border border-line bg-surface p-4 text-ink">
                <Headphones className="h-5 w-5 text-brand" aria-hidden />
                <p className="mt-4 text-sm font-extrabold">{s.statAudio}</p>
                <p className="text-xs font-semibold text-ink-muted">{s.statVerseByVerse}</p>
              </div>
            </div>
          </div>
        </header>
        <SurahDirectorySections surahs={list} />
        <SurahGrid surahs={list} embedded sectionTitle={s.completeList} />

        <section
          aria-labelledby="surahs-guide-heading"
          className="mt-10 rounded-2xl border border-line bg-surface p-6 sm:p-8"
        >
          <h2 id="surahs-guide-heading" className="font-serif text-xl font-bold text-ink sm:text-2xl">
            {s.guideTitle}
          </h2>
          <div className="mt-3 space-y-3 text-sm leading-7 text-ink-2 sm:text-[15px]">
            <p>
              <RichText text={s.guideP1} linkClassName="font-medium text-[var(--accent)] hover:underline" />
            </p>
            <p>
              <RichText text={s.guideP2} linkClassName="font-medium text-[var(--accent)] hover:underline" />
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
