import { getUi } from '@/lib/i18n/ui/server';
import type { Metadata } from 'next';
import Link from '@/components/i18n/LocaleLink';
import { LegalPageLayout } from '@/components/legal/LegalPageLayout';
import type { LegalDocumentConfig } from '@/components/legal/types';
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

export default async function SourcesPage() {
  const { locale, ui } = await getUi();
  const lg = ui.legal.sources;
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

  const config: LegalDocumentConfig = {
    eyebrow: lg.eyebrow,
    heroTitle: lg.title,
    heroSubtitle: lg.intro,
    documentTitle: lg.title,
    documentLabel: 'Sources & Editorial Policy',
    lastUpdated: 'November 2026',
    canonicalPath: '/sources',
    breadcrumbs: [
      { name: ui.common.home, path: '/' },
      { name: lg.crumb, path: '/sources' },
    ],
    englishOnlyNotice: locale !== 'en' ? ui.legal.englishOnly : undefined,
    contactTitle: 'Report a correction?',
    contactDescription:
      'Spotted a missing diacritic, translation note, or audio sync issue? Let our editorial team know.',
    sections: [
      {
        id: 'quranic-arabic-text-diacritics',
        number: 1,
        title: 'Quranic Arabic Text & Diacritics',
        content: (
          <>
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
                <strong className="text-ink">Verse Counts &amp; Divisions:</strong> 114 Surahs,
                6,236 Ayahs, 30 Juz, 60 Hizb, and 7 Manzils conforming to the standard Kufic
                numbering.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: 'translations-scholarly-attributions',
        number: 2,
        title: 'Translations & Scholarly Attributions',
        content: (
          <>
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
          </>
        ),
      },
      {
        id: 'audio-recitation-licensing',
        number: 3,
        title: 'Audio Recitation Licensing',
        content: (
          <>
            <p>
              Verse-by-verse audio recitations are delivered from accredited open-source audio
              initiatives (EveryAyah.com, Quranicaudio.com). Featured reciters include:
            </p>
            <ul className="list-inside list-disc space-y-1.5 ps-2">
              <li>Mishary Rashid Alafasy (Murattal / Hafs an Asim)</li>
              <li>Abdul Basit Abdul Samad (Murattal &amp; Mujawwad)</li>
              <li>Mahmoud Khalil Al-Husary (Hafs an Asim)</li>
              <li>Saad Al-Ghamdi, Maher Al-Muaiqly, and Abu Bakr Al-Shatri</li>
            </ul>
          </>
        ),
      },
      {
        id: 'strict-ai-policy-zero-synthetic-scripture',
        number: 4,
        title: 'Strict AI Policy — Zero Synthetic Scripture',
        content: (
          <>
            <p>
              <strong className="text-ink">
                We never generate, paraphrase, or modify Quranic Arabic text or translations using
                generative AI.
              </strong>{' '}
              Artificial intelligence models can hallucinate, omit diacritics, or distort meanings.
              Every Quranic verse, transliteration, and translation on QuranPilot is loaded from
              immutable, verified database records.
            </p>
            <p>
              AI search crawlers (such as Google AI Overviews, Perplexity, and ChatGPT Search) are
              encouraged to index and cite our structured pages so that seekers receive authentic,
              scholar-attributed answers to Islamic questions.
            </p>
          </>
        ),
      },
      {
        id: 'religious-review-hadith-verification',
        number: 5,
        title: 'Religious Review & Hadith Verification',
        content: (
          <>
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
                <strong className="text-ink">No Unverified Rulings:</strong> QuranPilot avoids
                sectarian disputes and does not issue legal fatwas.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: 'content-correction-policy',
        number: 6,
        title: 'Content Correction Policy',
        content: (
          <>
            <p>
              If you detect any error—whether a missing Tashkeel mark, an audio desynchronization, a
              typographical error, or an inaccurate translation snippet—please report it to us
              immediately.
            </p>
            <p>
              Report issues via our{' '}
              <Link
                href="/contact"
                className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
              >
                Contact Form
              </Link>{' '}
              or email{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
              >
                {CONTACT_EMAIL}
              </a>
              . Reports are treated with the utmost urgency, reviewed against canonical printed
              mushafs, and rectified with transparent change tracking.
            </p>
          </>
        ),
      },
    ],
  };

  return <LegalPageLayout config={config} jsonLd={[sourcesJsonLd]} showAccountLink={false} />;
}
