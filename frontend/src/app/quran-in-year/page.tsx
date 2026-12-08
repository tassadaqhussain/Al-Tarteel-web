import { fmt } from '@/lib/i18n/format';
import { getUi } from '@/lib/i18n/ui/server';
import Link from '@/components/i18n/LocaleLink';
import { BookOpen, Mail } from 'lucide-react';
import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { MyProgress } from '@/components/quran-in-year/MyProgress';
import { FaqSection } from '@/components/quran-in-year/FaqSection';
import {
  TOTAL_PROGRAM_WEEKS,
  formatVerseLabel,
  getCalendarWeek,
  getCurrentProgramWeek,
  getFaqItems,
  getReflectionPrompts,
  weekReadingHref,
} from '@/lib/quranic-calendar';
import { SITE_NAME, SITE_URL, absoluteUrl, buildPageMetadata, faqJsonLd } from '@/lib/seo';
import { getSurahPath } from '@/lib/surah-meta';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { QuranInYearSubscribe } from '@/components/quran-in-year/QuranInYearSubscribe';

export const revalidate = 3600;

export const metadata: Metadata = buildPageMetadata({
  title: 'Quran in a Year — Reading Schedule',
  description:
    'A weekly schedule to read and understand the entire Holy Quran from one Ramadan to the next. Track progress and stay consistent with QuranPilot.',
  path: '/quran-in-year',
  keywords: ['Quran in a year', 'Quran schedule', 'read Quran yearly', 'Ramadan Quran plan'],
});

export default async function QuranInYearPage() {
  const { ui } = await getUi();
  const qy = ui.quranInYear;
  const verseLabel = (ref: Parameters<typeof formatVerseLabel>[0]) =>
    fmt(qy.verseLabel, { name: ref.nameSimple, ayah: ref.ayah, ref: `${ref.surah}:${ref.ayah}` });
  const currentWeek = getCurrentProgramWeek();
  const week = getCalendarWeek(currentWeek) ?? getCalendarWeek(1)!;
  const prompts = getReflectionPrompts(week.week);
  const whatsappUrl = process.env.NEXT_PUBLIC_WHATSAPP_URL?.trim();
  const telegramUrl = process.env.NEXT_PUBLIC_TELEGRAM_URL?.trim();
  const pageUrl = absoluteUrl('/quran-in-year');
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Quran in a Year — 46-Week Reading Schedule',
      description:
        'A 46-week structured reading schedule to read and understand the entire Holy Quran from one Ramadan to the next.',
      url: pageUrl,
      inLanguage: 'en',
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
    },
    faqJsonLd(getFaqItems()),
  ];

  return (
    <div className="min-h-screen bg-surface text-ink">
      <Header />
      <JsonLd data={structuredData} />

      <main>
        <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
          <Breadcrumbs
            items={[
              { name: ui.common.home, path: '/' },
              { name: qy.crumb, path: '/quran-in-year' },
            ]}
          />
        </div>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line-subtle bg-surface-2">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          aria-hidden
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 40%, rgba(44,164,171,0.55), transparent 42%), radial-gradient(circle at 82% 30%, rgba(15,23,42,0.18), transparent 38%)',
          }}
        />
        {/* Faint Arabic watermark */}
        <p
          className="pointer-events-none absolute -right-8 top-6 select-none font-arabic text-[9rem] leading-none text-ink-faint/30 sm:right-16 sm:text-[12rem]"
          dir="rtl"
          aria-hidden
        >
          قران
        </p>

        <div className="relative mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-16">
          <div className="max-w-xl">
            <h1 className="font-serif text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              {qy.title}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-ink-3 sm:text-lg">
              {qy.intro}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#subscribe"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-brand-contrast shadow-sm transition hover:bg-[var(--accent)]/90"
              >
                <Mail className="h-4 w-4" />
                {qy.subscribe}
              </a>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/50 bg-surface px-5 py-2.5 text-sm font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/10"
                >
                  {qy.whatsapp}
                </a>
              )}
              {telegramUrl && (
                <a
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/50 bg-surface px-5 py-2.5 text-sm font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/10"
                >
                  {qy.telegram}
                </a>
              )}
            </div>
          </div>

          <div className="mx-auto w-44 shrink-0 overflow-hidden rounded-2xl bg-surface shadow-md sm:mx-0 sm:w-48">
            <div className="h-2 bg-[var(--accent)]" />
            <div className="px-4 py-8 text-center">
              <p className="text-lg font-medium text-ink-muted">{qy.week}</p>
              <p className="mt-1 text-6xl font-bold tabular-nums tracking-tight text-ink">
                {week.week}
              </p>
              <p className="mt-1 text-xs font-medium text-ink-muted">
                {fmt(qy.ofN, { n: TOTAL_PROGRAM_WEEKS })}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* This week's verses */}
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h2 className="text-2xl font-bold text-ink sm:text-3xl">{qy.thisWeek}</h2>
        <p className="mt-2 text-sm text-ink-3 sm:text-base">
          {qy.thisWeekHint}
        </p>

        <div className="mt-6 rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-3">
            <Link
              href={weekReadingHref(week)}
              className="inline-flex items-start gap-2 text-sm font-medium text-ink transition hover:text-[var(--accent)] sm:text-[15px]"
            >
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span>
                {week.start.surah}. {verseLabel(week.start)}
              </span>
            </Link>
            <span className="hidden text-ink-faint sm:inline">—</span>
            <Link
              href={getSurahPath(week.end.surah)}
              className="inline-flex items-start gap-2 text-sm font-medium text-ink transition hover:text-[var(--accent)] sm:text-[15px]"
            >
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span>
                {week.end.surah}. {verseLabel(week.end)}
              </span>
            </Link>
          </div>

          <div className="mt-8 border-t border-line-subtle pt-6">
            <p className="text-sm font-bold text-ink">
              {qy.reflectionHeading}
            </p>
            <ul lang="en" className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-2">
              {prompts.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <div className="mt-6">
              <Link
                href={weekReadingHref(week)}
                className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-brand-contrast transition hover:bg-[var(--accent)]/90"
              >
                {qy.startReading}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MyProgress currentWeek={week.week} />
      <section id="subscribe" className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <QuranInYearSubscribe />
      </section>
      <FaqSection />
      </main>

      <SiteFooter />
    </div>
  );
}
