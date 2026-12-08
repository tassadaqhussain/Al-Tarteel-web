import { getUi } from '@/lib/i18n/ui/server';
import type { Metadata } from 'next';
import Link from '@/components/i18n/LocaleLink';
import { FileText, BookOpen, AlertCircle, Scale, ShieldAlert, Mail } from 'lucide-react';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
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

  return (
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />
      <JsonLd data={[termsJsonLd]} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 lg:py-12">
        <Breadcrumbs
          items={[
            { name: ui.common.home, path: '/' },
            { name: lg.crumb, path: '/terms' },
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
              <BookOpen className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              1. Permitted Personal & Educational Use
            </h2>
            <p className="mt-3 text-sm leading-7 sm:text-[15px]">
              QuranPilot is provided freely for personal, educational, and devotional purposes. You may
              read, listen, bookmark, and study the Quran through our tools. You agree not to use our
              services for any unlawful purpose, or in any manner that disrupts or impairs website
              availability for other readers.
            </p>
          </section>

          {/* Section 2 */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <Scale className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              2. Integrity of Quranic Scripture
            </h2>
            <p className="mt-3 text-sm leading-7 sm:text-[15px]">
              The Holy Quran is treated with the highest degree of reverence and accuracy. Users and
              developers utilizing our public interfaces must never alter, falsify, mistranslate, or
              misrepresent Quranic text, verse order, diacritics, or authorized translations. If you
              identify an error or typographical mistake, you are encouraged to report it immediately.
            </p>
          </section>

          {/* Section 3 */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <FileText className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              3. Content Licensing & Source Attribution
            </h2>
            <p className="mt-3 text-sm leading-7 sm:text-[15px]">
              The Arabic text conforms to the standard Uthmani script (Medina Mushaf). Translations
              (including Saheeh International in English, Bayan-ul-Quran and Fateh Muhammad Jalandhry
              in Urdu, Zakaria Abulsalam in Pashto, and IslamHouse.com in Persian) and audio
              recitations by renowned Qaris are reproduced with full attribution from respected open
              Quranic datasets. The QuranPilot interface, custom features, and layout are protected
              by applicable intellectual property rights.
            </p>
          </section>

          {/* Section 4 */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <AlertCircle className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              4. Religious Guidance Disclaimer
            </h2>
            <p className="mt-3 text-sm leading-7 sm:text-[15px]">
              QuranPilot provides translations, transliterations, Tafsir summaries, and educational
              reading tools. While we strive for scholarly fidelity, QuranPilot is not an Islamic
              legal authority (Dar al-Ifta). For formal religious rulings (fatawa) or specific legal
              determinations, please consult qualified Islamic scholars and authorized institutions.
            </p>
          </section>

          {/* Section 5 */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <ShieldAlert className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              5. Service Availability & Changes
            </h2>
            <p className="mt-3 text-sm leading-7 sm:text-[15px]">
              We continuously improve our platform and may update, modify, or temporarily suspend
              features for maintenance without prior notice. We strive to maintain continuous uptime
              and accessibility across all platforms.
            </p>
          </section>

          {/* Section 6 */}
          <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <Mail className="h-5 w-5 text-[var(--accent)]" aria-hidden />
              6. Contact & Legal Inquiries
            </h2>
            <p className="mt-3 text-sm leading-7 sm:text-[15px]">
              For inquiries regarding these Terms of Service, please visit our{' '}
              <Link href="/contact" className="font-semibold text-[var(--accent)] underline hover:opacity-80">
                Contact page
              </Link>{' '}
              or email{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-[var(--accent)] underline hover:opacity-80">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
            <p className="mt-3 text-xs text-ink-3">
              Last updated: November 2026. Applicable to https://quranpilot.com and related applications.
            </p>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
