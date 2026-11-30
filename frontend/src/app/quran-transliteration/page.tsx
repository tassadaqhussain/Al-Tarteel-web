import Link from 'next/link';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { SITE_NAME, absoluteUrl, buildPageMetadata } from '@/lib/seo';
import { getSurahArabicName, getSurahMeaning, getSurahPath, SURAH_SIMPLE_NAMES } from '@/lib/surah-meta';

const POPULAR_SURAHS = [1, 2, 18, 36, 55, 67, 112, 113, 114];

export const revalidate = 3600;

export const metadata = buildPageMetadata({
  title: 'Quran Transliteration – Read Arabic Pronunciation in English',
  description:
    'Read Quran transliteration alongside Arabic text and English translation. Open popular surahs with verse-by-verse audio, word meanings, and clear pronunciation support.',
  path: '/quran-transliteration',
  keywords: [
    'Quran transliteration',
    'Quran transliteration English',
    'read Quran transliteration',
    'Arabic Quran pronunciation',
  ],
});

export default function QuranTransliterationPage() {
  const path = '/quran-transliteration';

  return (
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Quran Transliteration',
          description: 'Popular Quran surahs with Arabic text, transliteration, English translation, and audio.',
          url: absoluteUrl(path),
          inLanguage: 'en',
          isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: absoluteUrl('/') },
        }}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:py-12">
        <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Quran Transliteration', path }]} />

        <article className="mt-5 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Quran reading support</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Quran Transliteration: Read Arabic Pronunciation in English
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-2">
            Transliteration writes the sound of Arabic Quran words with Latin letters. It can help a reader begin
            following pronunciation while learning Arabic script. Use it alongside the Arabic text, translation,
            and audio—not as a replacement for learning to read the Quran in Arabic.
          </p>
          <p className="mt-4 leading-relaxed text-ink-2">
            On QuranPilot, open a surah to read the Arabic text with English translation, listen verse by verse,
            and enable word-by-word support. The popular surahs below are a practical place to begin.
          </p>
        </article>

        <section aria-labelledby="popular-transliteration-surahs" className="mt-10">
          <h2 id="popular-transliteration-surahs" className="text-xl font-bold text-ink sm:text-2xl">
            Popular surahs with transliteration support
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {POPULAR_SURAHS.map((number) => (
              <li key={number}>
                <Link
                  href={getSurahPath(number)}
                  className="block rounded-xl border border-line bg-surface p-4 transition hover:border-brand/40 hover:bg-surface-2"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span>
                      <span className="text-sm font-bold text-ink">
                        {number}. {SURAH_SIMPLE_NAMES[number]}
                      </span>
                      <span className="mt-1 block text-xs text-ink-muted">{getSurahMeaning(number)}</span>
                    </span>
                    <span lang="ar" dir="rtl" className="font-arabic text-lg text-ink-2">
                      {getSurahArabicName(number)}
                    </span>
                  </span>
                  <span className="mt-3 block text-xs font-semibold text-brand">Open Arabic, translation &amp; audio →</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="next-steps" className="mt-10 rounded-xl border border-line bg-surface p-5 sm:p-6">
          <h2 id="next-steps" className="text-lg font-bold text-ink">Keep learning</h2>
          <p className="mt-2 text-sm leading-6 text-ink-2">
            Explore the complete Quran by chapter, practise pronunciation with Tajweed lessons, or follow a guided
            learning plan at your own pace.
          </p>
          <nav aria-label="Quran learning resources" className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
            <Link href="/surahs" className="text-brand hover:underline">All 114 surahs</Link>
            <Link href="/tajweed" className="text-brand hover:underline">Learn Tajweed</Link>
            <Link href="/learning-plans" className="text-brand hover:underline">Quran learning plans</Link>
            <Link href="/quran-english-translation" className="text-brand hover:underline">English translation</Link>
          </nav>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
