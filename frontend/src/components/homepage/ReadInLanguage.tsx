import { BookOpen, Check } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { OrnamentalSectionHeading } from './SectionHeading';

const LANGUAGE_CARDS = [
  {
    href: '/quran-english-translation',
    native: 'English',
    sub: 'Saheeh International',
    active: true,
    dir: 'ltr' as const,
  },
  {
    href: '/quran-urdu-translation',
    native: 'اردو',
    sub: 'Urdu',
    active: false,
    dir: 'rtl' as const,
  },
  {
    href: '/quran-pashto-translation',
    native: 'پشتو',
    sub: 'Pashto',
    active: false,
    dir: 'rtl' as const,
  },
  {
    href: '/quran-persian-translation',
    native: 'فارسی',
    sub: 'Persian',
    active: false,
    dir: 'rtl' as const,
  },
] as const;

/**
 * "Read in your language" 4-card translation hub selector.
 */
export function ReadInLanguage() {
  return (
    <section aria-labelledby="read-language-heading" className="qp-shell py-8 pb-12 sm:py-10 sm:pb-14">
      <OrnamentalSectionHeading
        id="read-language-heading"
        title="Read in your language"
        subtitle="Access the Qur'an in multiple languages."
      />

      <ul className="mx-auto grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">
        {LANGUAGE_CARDS.map((lang) => (
          <li key={lang.href}>
            <Link
              href={lang.href}
              className={
                lang.active
                  ? 'relative flex min-h-[64px] items-center justify-center gap-2.5 rounded-xl border border-[#064536] bg-[#064536] px-4 py-3 text-[#F8F5EE] transition-opacity hover:opacity-95 dark:border-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--accent-contrast)]'
                  : 'qp-card-lift flex min-h-[64px] items-center justify-center gap-2.5 rounded-xl border border-line bg-surface px-4 py-3 text-ink transition-colors hover:border-[rgb(var(--c-gold))]'
              }
            >
              {lang.active && (
                <span
                  aria-hidden="true"
                  className="absolute -end-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#D8C49A] text-[#172620]"
                >
                  <Check className="h-3 w-3 stroke-[2.5]" />
                </span>
              )}
              <BookOpen
                className={
                  lang.active
                    ? 'h-4 w-4 shrink-0 text-[#D8C49A] dark:text-current'
                    : 'h-4 w-4 shrink-0 text-[rgb(var(--qp-gold-text))]'
                }
                aria-hidden="true"
              />
              <span className="text-center leading-tight">
                <span className="block text-sm font-bold" dir={lang.dir}>
                  {lang.native}
                </span>
                {!lang.active && (
                  <span className="mt-0.5 block text-[11px] text-ink-muted">{lang.sub}</span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
