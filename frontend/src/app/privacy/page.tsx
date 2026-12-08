import { getUi } from '@/lib/i18n/ui/server';
import type { Metadata } from 'next';
import Link from '@/components/i18n/LocaleLink';
import { ShieldCheck, Lock, EyeOff, Server, Trash2, Mail } from 'lucide-react';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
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

  return (
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />
      <JsonLd data={[privacyJsonLd]} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 lg:py-12">
        <Breadcrumbs
          items={[
            { name: ui.common.home, path: '/' },
            { name: lg.crumb, path: '/privacy' },
          ]}
        />

        <header className="mt-6 border-b border-line pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
            {lg.eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {lg.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-2">
            {lg.intro}
          </p>
        </header>

        {locale !== 'en' && (
          <p className="mt-6 rounded-xl bg-surface-2 px-4 py-3 text-sm text-ink-muted">{ui.legal.englishOnly}</p>
        )}
        <div lang="en" className="mt-8 space-y-8 text-ink-2">
          {/* Section 1 */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <ShieldCheck className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              1. Local-First Reading Experience
            </h2>
            <p className="mt-3 text-sm leading-7 sm:text-[15px]">
              You can read all 114 surahs, listen to recitations, practice memorization (Hifz), and
              explore translations without creating an account. Your reading preferences—such as font
              size, light/dark theme, audio playback speed, and last-read verse position—are saved
              directly on your own device using browser localStorage. This information never leaves
              your device unless you explicitly sign in to synchronize across multiple devices.
            </p>
          </section>

          {/* Section 2 */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <Lock className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              2. Optional User Accounts & Sync
            </h2>
            <p className="mt-3 text-sm leading-7 sm:text-[15px]">
              If you choose to register an account, we collect only your email address and an
              encrypted password hash. This account exists solely to synchronize your personal bookmarks,
              reading progress, and custom reading goals across devices. We never sell, rent, or trade
              account information with third-party marketers or data brokers.
            </p>
          </section>

          {/* Section 3 */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <EyeOff className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              3. No Commercial Ad Trackers
            </h2>
            <p className="mt-3 text-sm leading-7 sm:text-[15px]">
              We do not embed third-party ad networks, surveillance trackers, or behavioural
              profiling scripts. We maintain essential, privacy-conscious performance logs (such as
              aggregated HTTP status codes and error rates) to ensure fast loading times and uptime.
            </p>
          </section>

          {/* Section 4 */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <Server className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              4. Audio & Content Delivery
            </h2>
            <p className="mt-3 text-sm leading-7 sm:text-[15px]">
              Recitations and translations are streamed from reputable content delivery networks and
              canonical repositories (including Quran.com and EveryAyah datasets). When playing
              audio, your device requests the respective MP3 segments via standard HTTPS requests.
            </p>
          </section>

          {/* Section 5 */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <Trash2 className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              5. Data Control & Deletion
            </h2>
            <p className="mt-3 text-sm leading-7 sm:text-[15px]">
              You have full control over your data. To clear reading preferences, you can clear your
              browser cache and local storage at any time. If you have created an account and wish to
              delete your data, you can do so in your Profile settings or by contacting us directly.
            </p>
          </section>

          {/* Section 6 */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <Mail className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              6. Contact Us Regarding Privacy
            </h2>
            <p className="mt-3 text-sm leading-7 sm:text-[15px]">
              If you have any questions about this Privacy Policy or how your data is handled, please
              reach out through our{' '}
              <Link href="/contact" className="font-semibold text-[var(--accent)] underline hover:opacity-80">
                Contact page
              </Link>{' '}
              or email us at{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-[var(--accent)] underline hover:opacity-80">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
            <p className="mt-3 text-xs text-ink-3">
              Last updated: November 2026. This policy applies to all visitors of https://quranpilot.com.
            </p>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
