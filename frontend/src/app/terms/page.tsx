import { getUi } from '@/lib/i18n/ui/server';
import type { Metadata } from 'next';
import Link from '@/components/i18n/LocaleLink';
import { LegalPageLayout } from '@/components/legal/LegalPageLayout';
import type { LegalDocumentConfig } from '@/components/legal/types';
import { SITE_NAME, SITE_URL, absoluteUrl, buildPageMetadata } from '@/lib/seo';
import { CONTACT_EMAIL } from '@/lib/site-contact';

export const revalidate = 86400;

export const metadata: Metadata = buildPageMetadata({
  title: `Terms of Service | ${SITE_NAME}`,
  description:
    'Terms of Service for QuranPilot. Review acceptable use policies, Quranic text integrity guidelines, intellectual property, and service terms.',
  path: '/terms',
  keywords: ['QuranPilot terms of service', 'terms', 'acceptable use', 'Quran integrity'],
});

export default async function TermsPage() {
  const { locale, ui } = await getUi();
  const lg = ui.legal.terms;
  const pageUrl = absoluteUrl('/terms');

  const termsJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `Terms of Service – ${SITE_NAME}`,
    description: 'Terms of Service governing the use of QuranPilot and its educational resources.',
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
    documentLabel: 'Terms of Service',
    lastUpdated: 'November 2026',
    canonicalPath: '/terms',
    breadcrumbs: [
      { name: ui.common.home, path: '/' },
      { name: lg.crumb, path: '/terms' },
    ],
    englishOnlyNotice: locale !== 'en' ? ui.legal.englishOnly : undefined,
    contactTitle: 'Legal inquiries?',
    contactDescription:
      'Questions regarding these Terms of Service or acceptable use? Reach out to our team.',
    sections: [
      {
        id: 'permitted-personal-educational-use',
        number: 1,
        title: 'Permitted Personal & Educational Use',
        content: (
          <p>
            QuranPilot is provided freely for personal, educational, and devotional purposes. You
            may read, listen, bookmark, and study the Quran through our tools. You agree not to use
            our services for any unlawful purpose, or in any manner that disrupts or impairs website
            availability for other readers.
          </p>
        ),
      },
      {
        id: 'integrity-of-quranic-scripture',
        number: 2,
        title: 'Integrity of Quranic Scripture',
        content: (
          <p>
            The Holy Quran is treated with the highest degree of reverence and accuracy. Users and
            developers utilizing our public interfaces must never alter, falsify, mistranslate, or
            misrepresent Quranic text, verse order, diacritics, or authorized translations. If you
            identify an error or typographical mistake, you are encouraged to report it immediately.
          </p>
        ),
      },
      {
        id: 'content-licensing-source-attribution',
        number: 3,
        title: 'Content Licensing & Source Attribution',
        content: (
          <p>
            The Arabic text conforms to the standard Uthmani script (Medina Mushaf). Translations
            (including Saheeh International in English, Bayan-ul-Quran and Fateh Muhammad Jalandhry
            in Urdu, Zakaria Abulsalam in Pashto, and IslamHouse.com in Persian) and audio
            recitations by renowned Qaris are reproduced with full attribution from respected open
            Quranic datasets. The QuranPilot interface, custom features, and layout are protected by
            applicable intellectual property rights.
          </p>
        ),
      },
      {
        id: 'religious-guidance-disclaimer',
        number: 4,
        title: 'Religious Guidance Disclaimer',
        content: (
          <p>
            QuranPilot provides translations, transliterations, Tafsir summaries, and educational
            reading tools. While we strive for scholarly fidelity, QuranPilot is not an Islamic
            legal authority (Dar al-Ifta). For formal religious rulings (fatawa) or specific legal
            determinations, please consult qualified Islamic scholars and authorized institutions.
          </p>
        ),
      },
      {
        id: 'service-availability-and-changes',
        number: 5,
        title: 'Service Availability & Changes',
        content: (
          <p>
            We continuously improve our platform and may update, modify, or temporarily suspend
            features for maintenance without prior notice. We strive to maintain continuous uptime
            and accessibility across all platforms.
          </p>
        ),
      },
      {
        id: 'contact-and-legal-inquiries',
        number: 6,
        title: 'Contact & Legal Inquiries',
        content: (
          <>
            <p>
              For inquiries regarding these Terms of Service, please visit our{' '}
              <Link
                href="/contact"
                className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
              >
                Contact page
              </Link>{' '}
              or email{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
            <p className="text-xs text-ink-muted">
              Last updated: November 2026. Applicable to {SITE_URL} and related applications.
            </p>
          </>
        ),
      },
    ],
  };

  return <LegalPageLayout config={config} jsonLd={[termsJsonLd]} />;
}
