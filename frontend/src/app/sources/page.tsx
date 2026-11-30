import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BookOpen,
  Headphones,
  CheckCircle2,
  FileCheck,
  ShieldCheck,
  AlertTriangle,
  UserCheck,
  Mail,
} from 'lucide-react';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { SITE_NAME, SITE_URL, absoluteUrl, buildPageMetadata } from '@/lib/seo';
import { CONTACT_EMAIL } from '@/lib/site-contact';

export const revalidate = 86400;

export const metadata: Metadata = buildPageMetadata({
  title: `Quran Data Sources, Editorial Policy & Religious Review | ${SITE_NAME}`,
  description:
    'Verified Quranic data sources, translation licenses, reciter audio attributions, editorial principles, content correction policy, and scholarly review processes.',
  path: '/sources',
  keywords: [
    'Quran data sources',
    'translation attribution',
    'editorial policy',
    'religious review',
    'correction policy',
    'Saheeh International',
  ],
});

export default function SourcesPage() {
  const pageUrl = absoluteUrl('/sources');

  const sourcesJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `Quran Sources & Editorial Policy – ${SITE_NAME}`,
    description:
      'Transparency regarding Quranic text sources, translations, audio recordings, scholarly review guidelines, and error reporting.',
    url: pageUrl,
    inLanguage: 'en',
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />
      <JsonLd data={[sourcesJsonLd]} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 lg:py-12">
        <Breadcrumbs
          items={[
            { name: 'Home', path: '/' },
            { name: 'Sources & Editorial Policy', path: '/sources' },
          ]}
        />

        <header className="mt-6 border-b border-line pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
            Factual Accountability & E-E-A-T
          </p>
          <h1 className="mt-2 font-serif text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Quran Data Sources & Editorial Policy
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-2">
            The Holy Quran is the literal word of Allah revealed to Prophet Muhammad (peace be upon
            him). At QuranPilot, we hold content accuracy and scholarly integrity as sacred
            responsibilities. This page outlines our data sources, translation licensing, editorial
            standards, and our policy regarding artificial intelligence and scholarly review.
          </p>
        </header>

        <div className="mt-8 space-y-8 text-ink-2">
          {/* Section 1: Arabic Text */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <BookOpen className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              1. Quranic Arabic Text & Diacritics
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-7 sm:text-[15px]">
              <p>
                Our Arabic script adheres strictly to the standard Uthmani text based on the Medina
                Mushaf (King Fahd Complex for the Printing of the Holy Quran).
              </p>
              <ul className="list-inside list-disc space-y-1.5 ps-2">
                <li>
                  <strong className="text-ink">Uthmani Script:</strong> Verified against Tanzil and
                  Quran.com canonical digital corpuses.
                </li>
                <li>
                  <strong className="text-ink">Indo-Pak Script:</strong> Formatted for readers
                  accustomed to South Asian Nastaliq/Indo-Pak script conventions.
                </li>
                <li>
                  <strong className="text-ink">Verse Counts & Divisions:</strong> 114 Surahs, 6,236
                  Ayahs, 30 Juz, 60 Hizb, and 7 Manzils conforming to the standard Kufic numbering.
                </li>
              </ul>
            </div>
          </section>

          {/* Section 2: Translations */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <FileCheck className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              2. Translations & Scholarly Attributions
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-7 sm:text-[15px]">
              <p>
                We do not write or alter translations. Every translation displayed on QuranPilot is
                drawn from established, widely recognized translations:
              </p>
              <ul className="list-inside list-disc space-y-1.5 ps-2">
                <li>
                  <strong className="text-ink">English:</strong> Saheeh International (
                  <code>en-sahih-international</code>), alongside M.A.S. Abdel Haleem, Taqi Usmani,
                  M. Pickthall, and A. Yusuf Ali.
                </li>
                <li>
                  <strong className="text-ink">Urdu:</strong> Bayan-ul-Quran (
                  <code>bayan-ul-quran</code>), Fateh Muhammad Jalandhry, Maulana Muhammad Junagarhi,
                  Tafheem-e-Qur&apos;an (Syed Abul A&apos;la Maududi), and Shaykh al-Hind Mahmud
                  al-Hasan (Tafsir-e-Usmani).
                </li>
                <li>
                  <strong className="text-ink">Pashto:</strong> Zakaria Abulsalam (
                  <code>ps-zakaria-abulsalam-118</code>) and Rowwad Translation Center (
                  <code>ps-pashto-translation-rowwad-translation-center-919</code>).
                </li>
                <li>
                  <strong className="text-ink">Persian (Farsi):</strong> IslamHouse.com Persian
                  translation (<code>fa-islamhouse-com-135</code>) and Hussein Taji Kal Dari, plus
                  spoken Persian translations by Naser Makarem Shirazi and Mohammad Mahdi Fooladvand.
                </li>
              </ul>
            </div>
          </section>

          {/* Section 3: Audio Reciters */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <Headphones className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              3. Audio Recitation Licensing
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-7 sm:text-[15px]">
              <p>
                Verse-by-verse audio recitations are delivered from accredited open-source audio
                initiatives (EveryAyah.com, Quranicaudio.com). Featured reciters include:
              </p>
              <ul className="list-inside list-disc space-y-1.5 ps-2">
                <li>Mishary Rashid Alafasy (Murattal / Hafs an Asim)</li>
                <li>Abdul Basit Abdul Samad (Murattal & Mujawwad)</li>
                <li>Mahmoud Khalil Al-Husary (Hafs an Asim)</li>
                <li>Saad Al-Ghamdi, Maher Al-Muaiqly, and Abu Bakr Al-Shatri</li>
              </ul>
            </div>
          </section>

          {/* Section 4: AI Policy */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <AlertTriangle className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              4. Strict AI Policy — Zero Synthetic Scripture
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-7 sm:text-[15px]">
              <p>
                <strong className="text-ink">We never generate, paraphrase, or modify Quranic Arabic text or translations using generative AI.</strong>{' '}
                Artificial intelligence models can hallucinate, omit diacritics, or distort meanings.
                Every Quranic verse, transliteration, and translation on QuranPilot is loaded from
                immutable, verified database records.
              </p>
              <p>
                AI search crawlers (such as Google AI Overviews, Perplexity, and ChatGPT Search) are
                encouraged to index and cite our structured pages so that seekers receive authentic,
                scholar-attributed answers to Islamic questions.
              </p>
            </div>
          </section>

          {/* Section 5: Religious Review & Scholarly Oversight */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <UserCheck className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              5. Religious Review & Hadith Verification
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-7 sm:text-[15px]">
              <p>
                Articles, Tajweed guides, and learning plans are reviewed against traditional Islamic
                sources:
              </p>
              <ul className="list-inside list-disc space-y-1.5 ps-2">
                <li>
                  <strong className="text-ink">Hadith References:</strong> Citing primary collections
                  (Sahih al-Bukhari, Sahih Muslim, Sunan Abi Dawud, Jami` at-Tirmidhi) with book and
                  hadith reference numbers.
                </li>
                <li>
                  <strong className="text-ink">Tafsir References:</strong> Tafsir Ibn Kathir, Tafsir
                  al-Jalalayn, and Tafsir al-Tabari.
                </li>
                <li>
                  <strong className="text-ink">No Unverified Rulings:</strong> QuranPilot avoids sectarian
                  disputes and does not issue legal fatwas.
                </li>
              </ul>
            </div>
          </section>

          {/* Section 6: Content Correction Policy */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <ShieldCheck className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              6. Content Correction Policy
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-7 sm:text-[15px]">
              <p>
                If you detect any error—whether a missing Tashkeel mark, an audio desynchronization, a
                typographical error, or an inaccurate translation snippet—please report it to us
                immediately.
              </p>
              <p>
                Report issues via our{' '}
                <Link href="/contact" className="font-semibold text-[var(--accent)] underline hover:opacity-80">
                  Contact Form
                </Link>{' '}
                or email{' '}
                <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-[var(--accent)] underline hover:opacity-80">
                  {CONTACT_EMAIL}
                </a>
                . Reports are treated with the utmost urgency, reviewed against canonical printed
                mushafs, and rectified with transparent change tracking.
              </p>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
