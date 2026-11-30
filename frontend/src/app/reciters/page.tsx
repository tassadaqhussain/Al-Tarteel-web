import type { Metadata } from 'next';
import Link from 'next/link';
import { Headphones, Play, BookOpen, CheckCircle, Radio, Mic } from 'lucide-react';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { SITE_NAME, SITE_URL, absoluteUrl, buildPageMetadata } from '@/lib/seo';

export const revalidate = 86400;

export const metadata: Metadata = buildPageMetadata({
  title: `Quran Reciters — Listen to World-Renowned Qaris | ${SITE_NAME}`,
  description:
    'Listen to world-renowned Quran reciters including Mishary Rashid Alafasy, Abdul Basit Abdus Samad, Abdul Rahman Al-Sudais, and Yasser Al-Dosari in crystal-clear audio.',
  path: '/reciters',
  keywords: [
    'Quran reciters',
    'listen Quran online',
    'Mishary Alafasy',
    'Abdul Basit',
    'Sudais Quran recitation',
    'Murattal vs Mujawwad',
    'Quran audio player',
  ],
});

interface ReciterProfile {
  id: string;
  name: string;
  nameArabic: string;
  origin: string;
  style: string;
  riwayah: string;
  bio: string;
  initials: string;
  featuredSurahs: { name: string; path: string }[];
}

const RECITERS_DATA: ReciterProfile[] = [
  {
    id: 'alafasy',
    name: 'Mishary Rashid Alafasy',
    nameArabic: 'مشاري راشد العفاسي',
    origin: 'Kuwait',
    style: 'Murattal',
    riwayah: 'Hafs an Asim',
    bio: 'Imam, qari, and nasheed artist known worldwide for his melodious, resonant recitation and crystal-clear pronunciation of tajweed rules.',
    initials: 'MA',
    featuredSurahs: [
      { name: 'Al-Fatihah', path: '/al-fatihah' },
      { name: 'Al-Baqarah', path: '/al-baqarah' },
      { name: 'Yasin', path: '/ya-sin' },
      { name: 'Al-Mulk', path: '/al-mulk' },
    ],
  },
  {
    id: 'sudais',
    name: 'Abdul Rahman Al-Sudais',
    nameArabic: 'عبد الرحمن السدیس',
    origin: 'Saudi Arabia',
    style: 'Murattal',
    riwayah: 'Hafs an Asim',
    bio: 'Chief of the Presidency for the Affairs of the Two Holy Mosques and legendary Imam of the Grand Mosque (Masjid al-Haram) in Makkah.',
    initials: 'AS',
    featuredSurahs: [
      { name: 'Al-Fatihah', path: '/al-fatihah' },
      { name: 'Ar-Rahman', path: '/ar-rahman' },
      { name: 'Al-Kahf', path: '/al-kahf' },
      { name: 'Al-Waqiah', path: '/al-waqiah' },
    ],
  },
  {
    id: 'basit',
    name: 'Abdul Basit Abdus Samad',
    nameArabic: 'عبد الباسط عبد الصمد',
    origin: 'Egypt',
    style: 'Murattal & Mujawwad',
    riwayah: 'Hafs an Asim',
    bio: 'The "Golden Throat" of Egypt and one of the most revered Qaris of the 20th century, renowned for breath control and emotive pitch mastery.',
    initials: 'AB',
    featuredSurahs: [
      { name: 'Al-Fatihah', path: '/al-fatihah' },
      { name: 'Maryam', path: '/maryam' },
      { name: 'Yusuf', path: '/yusuf' },
      { name: 'An-Naba', path: '/an-naba' },
    ],
  },
  {
    id: 'dosari',
    name: 'Yasser Al-Dosari',
    nameArabic: 'ياسر الدوسري',
    origin: 'Saudi Arabia',
    style: 'Murattal',
    riwayah: 'Hafs an Asim',
    bio: 'Distinguished Imam at Masjid al-Haram and associate professor of Islamic law, recognized for moving, soulful vocal inflection.',
    initials: 'YD',
    featuredSurahs: [
      { name: 'Al-Kahf', path: '/al-kahf' },
      { name: 'Al-Mulk', path: '/al-mulk' },
      { name: 'Al-Insan', path: '/al-insan' },
      { name: 'Qaf', path: '/qaf' },
    ],
  },
  {
    id: 'husary',
    name: 'Mahmoud Khalil Al-Husary',
    nameArabic: 'محمود خليل الحصري',
    origin: 'Egypt',
    style: 'Murattal (Instructional Benchmark)',
    riwayah: 'Hafs an Asim',
    bio: 'Celebrated as the archetype of accurate Quranic phonetics. First reciter to record the complete Mushaf in Hafs, Warsh, and Qalun riwayahs.',
    initials: 'MH',
    featuredSurahs: [
      { name: 'Al-Fatihah', path: '/al-fatihah' },
      { name: 'Al-Baqarah', path: '/al-baqarah' },
      { name: 'Al-Ikhlas', path: '/al-ikhlas' },
      { name: 'An-Nas', path: '/an-nas' },
    ],
  },
];

export default function RecitersPage() {
  const pageUrl = absoluteUrl('/reciters');

  const recitersJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Quran Reciters Directory – ${SITE_NAME}`,
    description:
      'Biographies, audio recordings, and recitation styles of world-renowned Holy Quran Qaris.',
    url: pageUrl,
    numberOfItems: RECITERS_DATA.length,
    itemListElement: RECITERS_DATA.map((r, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Person',
        name: r.name,
        alternateName: r.nameArabic,
        description: r.bio,
        jobTitle: 'Quran Reciter (Qari)',
        nationality: r.origin,
      },
    })),
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />
      <JsonLd data={[recitersJsonLd]} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-12">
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
            The Holy Quran was revealed as a spoken recitation. Listen to verified verse-by-verse
            recitations from history&apos;s most respected Qaris, available across all 114 Surahs on
            QuranPilot with synchronized Uthmani script and translations.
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
              A steady, calm, and measured recitation pacing focusing on crystal-clear tajweed rules and
              phonetic precision. Ideal for daily reading, listening while following the text, and
              memorization practice.
            </p>
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
              <Radio className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              Mujawwad (مجود) Recitation
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">
              A melodious, slower, highly artistic vocal recitation designed for public assemblies and
              deep contemplation, utilizing traditional melodic maqamat to stir reflection in listeners.
            </p>
          </div>
        </section>

        {/* Reciter Profiles */}
        <section aria-labelledby="reciters-list-heading" className="mt-10">
          <h2 id="reciters-list-heading" className="sr-only">
            Featured Reciters List
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {RECITERS_DATA.map((r) => (
              <article
                key={r.id}
                className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-xs transition hover:border-[var(--accent)] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)]/10 font-serif text-lg font-bold text-[var(--accent)]">
                      {r.initials}
                    </span>
                    <div>
                      <h3 className="font-serif text-xl font-bold text-ink">{r.name}</h3>
                      <p className="font-amiri text-base text-[var(--accent)]" dir="rtl">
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

                  <p className="mt-3.5 text-sm leading-relaxed text-ink-2">{r.bio}</p>
                </div>

                <div className="mt-6 border-t border-line-subtle pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-3">
                    Popular Recitations:
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {r.featuredSurahs.map((s) => (
                      <Link
                        key={s.path}
                        href={s.path}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-app px-2.5 py-1 text-xs font-semibold text-ink transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        <Play className="h-3 w-3 fill-current" aria-hidden />
                        {s.name}
                      </Link>
                    ))}
                  </div>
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
              While reading any Surah on QuranPilot, click the audio player in the navigation bar to
              change reciters instantly. Choose between Mishary Alafasy, Abdul Rahman Al-Sudais, and
              Abdul Basit Abdus Samad without losing your place.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href="/surahs"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#064E3B] shadow-sm transition hover:bg-emerald-50"
              >
                Browse All 114 Surahs
              </Link>
              <Link
                href="/al-mulk"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Listen to Surah Al-Mulk →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
