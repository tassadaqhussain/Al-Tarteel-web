import { getUi } from '@/lib/i18n/ui/server';
import type { Metadata } from 'next';
import Link from '@/components/i18n/LocaleLink';
import { LegalPageLayout } from '@/components/legal/LegalPageLayout';
import { DataControlActions } from '@/components/legal/DataControlActions';
import type { LegalDocumentConfig } from '@/components/legal/types';
import { SITE_NAME, SITE_URL, absoluteUrl, buildPageMetadata } from '@/lib/seo';
import { CONTACT_EMAIL } from '@/lib/site-contact';

export const revalidate = 86400;

export const metadata: Metadata = buildPageMetadata({
  title: `Privacy Policy | ${SITE_NAME}`,
  description:
    'Learn how QuranPilot protects user privacy, minimizes data collection, and stores reading preferences locally without invasive tracking or advertising.',
  path: '/privacy',
  keywords: ['QuranPilot privacy policy', 'privacy', 'no ads', 'data protection'],
});

export default async function PrivacyPage() {
  const { locale, ui } = await getUi();
  const lg = ui.legal.privacy;
  const pageUrl = absoluteUrl('/privacy');

  const privacyJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `Privacy Policy – ${SITE_NAME}`,
    description:
      'QuranPilot privacy policy. How we safeguard user privacy, minimize data, and store Quran reading preferences locally.',
    url: pageUrl,
    inLanguage: 'en',
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  const config: LegalDocumentConfig = {
    eyebrow: 'TRUST & TRANSPARENCY',
    heroTitle: 'Your privacy matters.',
    heroSubtitle: lg.intro,
    documentTitle: lg.title,
    documentLabel: 'Privacy Policy',
    lastUpdated: 'November 2026',
    canonicalPath: '/privacy',
    breadcrumbs: [
      { name: ui.common.home, path: '/' },
      { name: lg.crumb, path: '/privacy' },
    ],
    englishOnlyNotice: locale !== 'en' ? ui.legal.englishOnly : undefined,
    highlights: [
      {
        icon: 'local',
        title: 'Local-first reading experience',
        description:
          'Read all 114 surahs, listen to recitations, and save reading preferences on your own device without creating an account.',
      },
      {
        icon: 'no-ads',
        title: 'No commercial ad trackers',
        description:
          'We do not embed third-party ad networks, surveillance trackers, or behavioural profiling scripts.',
      },
      {
        icon: 'control',
        title: 'Your data, your control',
        description:
          'Clear your browser storage at any time, or manage your optional sync account in Profile settings or by contacting us.',
      },
    ],
    contactTitle: 'Privacy questions?',
    contactDescription:
      'If you have questions about this Privacy Policy or how your data is handled, contact us directly.',
    sections: [
      {
        id: 'local-first-reading-experience',
        number: 1,
        title: 'Local-First Reading Experience',
        content: (
          <p>
            You can read all 114 surahs, listen to recitations, practice memorization (Hifz), and
            explore translations without creating an account. Your reading preferences—such as font
            size, light/dark theme, audio playback speed, and last-read verse position—are saved
            directly on your own device using browser localStorage. This information never leaves
            your device unless you explicitly sign in to synchronize across multiple devices.
          </p>
        ),
      },
      {
        id: 'optional-user-accounts-sync',
        number: 2,
        title: 'Optional User Accounts & Sync',
        content: (
          <p>
            If you choose to register an account, we collect only your email address and an
            encrypted password hash. This account exists solely to synchronize your personal
            bookmarks, reading progress, and custom reading goals across devices. We never sell,
            rent, or trade account information with third-party marketers or data brokers.
          </p>
        ),
      },
      {
        id: 'no-commercial-ad-trackers',
        number: 3,
        title: 'No Commercial Ad Trackers',
        content: (
          <p>
            We do not embed third-party ad networks, surveillance trackers, or behavioural profiling
            scripts. We maintain essential, privacy-conscious performance logs (such as aggregated
            HTTP status codes and error rates) to ensure fast loading times and uptime.
          </p>
        ),
      },
      {
        id: 'audio-and-content-delivery',
        number: 4,
        title: 'Audio & Content Delivery',
        content: (
          <p>
            Recitations and translations are streamed from reputable content delivery networks and
            canonical repositories (including Quran.com and EveryAyah datasets). When playing audio,
            your device requests the respective MP3 segments via standard HTTPS requests.
          </p>
        ),
      },
      {
        id: 'data-control-and-deletion',
        number: 5,
        title: 'Data Control & Deletion',
        content: (
          <>
            <p>
              You have full control over your data. To clear reading preferences, you can clear your
              browser cache and local storage at any time. If you have created an account and wish
              to delete your data, you can do so in your Profile settings or by contacting us
              directly.
            </p>
            <DataControlActions />
          </>
        ),
      },
      {
        id: 'contact-us-regarding-privacy',
        number: 6,
        title: 'Contact Us Regarding Privacy',
        content: (
          <>
            <p>
              If you have any questions about this Privacy Policy or how your data is handled,
              please reach out through our{' '}
              <Link
                href="/contact"
                className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
              >
                Contact page
              </Link>{' '}
              or email us at{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
            <p className="text-xs text-ink-muted">
              Last updated: November 2026. This policy applies to all visitors of{' '}
              {SITE_URL}.
            </p>
          </>
        ),
      },
    ],
  };

  return <LegalPageLayout config={config} jsonLd={[privacyJsonLd]} />;
}
