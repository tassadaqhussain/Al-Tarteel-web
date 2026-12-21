import { overlayCopy } from '@/lib/i18n/ui/overlay';
import { getReaderUiStrings } from '@/lib/i18n/reader-ui-strings';
import { getUi } from '@/lib/i18n/ui/server';
import Link from '@/components/i18n/LocaleLink';
import { BookOpen, HelpCircle, Sparkles } from 'lucide-react';
import { JsonLd } from '@/components/seo/JsonLd';
import { faqJsonLd } from '@/lib/seo';
import { getSurahInfo } from '@/content/surah-info';
import { SURAH_ARABIC, SURAH_SIMPLE_NAMES } from '@/lib/surah-meta';
import { getSurahAltSpellings } from '@/lib/surah-search-names';
import { localeConfig, type ContentLocale } from '@/lib/i18n/content-locales';

interface Props {
  surahNumber: number;
  surahName: string;
  locale: ContentLocale;
}

const SECTION_LABELS: Record<
  ContentLocale,
  { aboutBadge: string; aboutPrefix: string; themes: string; virtues: string; faq: string }
> = {
  en: {
    aboutBadge: 'About this Surah',
    aboutPrefix: 'About Surah',
    themes: 'Main Themes',
    virtues: 'Authentic Virtues & Narrations',
    faq: 'Frequently Asked Questions',
  },
  ur: {
    aboutBadge: 'اس سورت کے بارے میں',
    aboutPrefix: 'تعارفِ سورہ',
    themes: 'بنیادی مضامین',
    virtues: 'مستند فضائل و روایات',
    faq: 'اکثر پوچھے جانے والے سوالات',
  },
  ps: {
    aboutBadge: 'د دې سورت په اړه',
    aboutPrefix: 'د سورت پېژندنه',
    themes: 'اصلي موضوعات',
    virtues: 'مستند فضائل',
    faq: 'مکرر پوښتنې',
  },
  fa: {
    aboutBadge: 'درباره این سوره',
    aboutPrefix: 'معرفی سوره',
    themes: 'مضامین اصلی',
    virtues: 'فضائل معتبر',
    faq: 'پرسش‌های متداول',
  },
};

export async function SurahAboutSection({ surahNumber, surahName, locale }: Props) {
  const { ui } = await getUi();
  const d = ui.surahUi;
  const own = locale !== 'en';
  const info = getSurahInfo(surahNumber, locale);
  if (!info) return null;

  const labels = own
    ? SECTION_LABELS[locale]
    : { aboutBadge: d.aboutBadge, aboutPrefix: d.aboutPrefix, themes: d.themes, virtues: d.virtues, faq: d.faq };
  const cfg = localeConfig(locale);
  const badges = (own ? getReaderUiStrings(locale) : overlayCopy(getReaderUiStrings('en'), ui.readerUi)).surahAbout;
  // Long-form surah info stays English under interface-only locales (fr, tr, …).
  const bodyLang = own ? undefined : 'en';
  return (
    <section
      lang={own ? cfg.hreflang : undefined}
      dir={own ? cfg.dir : undefined}
      aria-labelledby="about-surah-heading"
      className="qr-card mt-6 scroll-mt-32 space-y-6 p-5 sm:p-7"
    >
      {info.faqs.length > 0 && <JsonLd data={faqJsonLd(info.faqs, cfg.hreflang)} />}

      <header className="border-b border-line-subtle pb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          <BookOpen className="h-3.5 w-3.5" aria-hidden />
          <span>{labels.aboutBadge}</span>
        </div>
        <h2 id="about-surah-heading" className="mt-1.5 font-serif text-xl font-bold text-ink sm:text-2xl">
          {labels.aboutPrefix} {surahName}
        </h2>
        {locale === 'en' && (
          <p className="mt-1 text-sm text-ink-3">
            {SURAH_ARABIC[surahNumber] ? (
              <span lang="ar" dir="rtl" className="font-serif text-ink">
                {SURAH_ARABIC[surahNumber]}
              </span>
            ) : null}
            {getSurahAltSpellings(surahNumber, SURAH_SIMPLE_NAMES[surahNumber] ?? surahName).length > 0 && (
              <>
                {SURAH_ARABIC[surahNumber] ? ' · ' : ''}
                Also spelled {getSurahAltSpellings(surahNumber, SURAH_SIMPLE_NAMES[surahNumber] ?? surahName).slice(0, 4).join(', ')}
              </>
            )}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-3">
          <span className="rounded-md border border-line bg-surface-2 px-3 py-1 font-medium">
            {badges.surahBadge(info.revelationPeriod === 'Madani' ? badges.madani : badges.makki)}
          </span>
          <span className="rounded-md border border-line bg-surface-2 px-3 py-1 font-medium">
            {badges.versesBadge(info.verseCount)}
          </span>
          <span className="rounded-md border border-line bg-surface-2 px-3 py-1 font-medium">
            {badges.chapterOf114(info.surahNumber)}
          </span>
          {info.juzNumbers.map((juz) => (
            <Link
              key={juz}
              href={`/juz/${juz}`}
              className="rounded-md border border-line bg-surface-2 px-3 py-1 font-medium text-[var(--accent)] transition hover:border-[var(--accent)]"
            >
              {badges.juzBadge(juz)}
            </Link>
          ))}
        </div>
      </header>

      <div lang={bodyLang} className="space-y-3 text-sm leading-7 text-ink-2 sm:text-[15px]">
        {info.overview.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>

      {info.mainThemes.length > 0 && (
        <div>
          <h3 className="qp-heading font-serif text-lg font-bold">{labels.themes}</h3>
          <ul lang={bodyLang} className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-6 text-ink-2">
            {info.mainThemes.map((theme, idx) => (
              <li key={idx}>{theme}</li>
            ))}
          </ul>
        </div>
      )}

      {info.virtues.length > 0 && (
        <div className="rounded-xl border border-line-subtle bg-surface-2/60 p-4 sm:p-5">
          <h3 className="qp-heading flex items-center gap-2 font-serif text-lg font-bold">
            <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden />
            {labels.virtues}
          </h3>
          <ul lang={bodyLang} className="mt-3 space-y-2.5 text-sm leading-6 text-ink-2">
            {info.virtues.map((virtue, idx) => (
              <li key={idx}>
                {virtue.text}{' '}
                <span className="font-medium text-ink-muted">({virtue.source})</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {info.faqs.length > 0 && (
        <div className="border-t border-line-subtle pt-5">
          <h3 className="qp-heading flex items-center gap-2 font-serif text-lg font-bold">
            <HelpCircle className="h-4 w-4 text-[var(--accent)]" aria-hidden />
            {labels.faq}
          </h3>
          <dl lang={bodyLang} className="mt-3 space-y-3">
            {info.faqs.map((faq, idx) => (
              <div key={idx} className="rounded-xl border border-line-subtle bg-surface-2/40 p-4">
                <dt className="text-sm font-semibold text-ink">{faq.question}</dt>
                <dd className="mt-1.5 text-sm leading-6 text-ink-2">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {info.relatedResources.length > 0 && (
        <div className="border-t border-line-subtle pt-5">
          <h3 className="qp-heading font-serif text-base font-bold">{d.continueLearning}</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {info.relatedResources.map((res) => (
              <Link
                key={res.href}
                href={res.href}
                lang={bodyLang}
                className="rounded-md border border-line bg-surface-2/60 px-3.5 py-1.5 text-xs font-medium text-[var(--accent)] transition hover:border-[var(--accent)]"
              >
                {res.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
