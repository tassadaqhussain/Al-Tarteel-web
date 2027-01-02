import NextLink from 'next/link';
import {
  CONTENT_LOCALES,
  localeConfig,
  localePath,
  type ContentLocale,
} from '@/lib/i18n/content-locales';
import { OrnamentalSectionHeading } from './SectionHeading';

type PopularCopy = {
  heading: string;
  subtitle: string;
  hubsLabel: string;
  items: ReadonlyArray<{ path: string; label: string }>;
};

const POPULAR_COPY: Record<ContentLocale, PopularCopy> = {
  en: {
    heading: 'Popular Quran Readings',
    subtitle: 'Direct links to widely read surahs, collections, Ayatul Kursi, and Juz Amma.',
    hubsLabel: 'Browse Quran in other languages:',
    items: [
      { path: '/al-kahf', label: 'Surah Al-Kahf' },
      { path: '/ya-sin', label: 'Surah Ya-Sin' },
      { path: '/al-mulk', label: 'Surah Al-Mulk' },
      { path: '/ar-rahman', label: 'Surah Ar-Rahman' },
      { path: '/al-waqiah', label: 'Surah Al-Waqiah' },
      { path: '/4-quls', label: '4 Quls' },
      { path: '/manzil', label: 'Manzil' },
      { path: '/surahs-before-sleeping', label: 'Surahs Before Sleeping' },
      { path: '/al-baqarah/255', label: 'Ayatul Kursi (2:255)' },
      { path: '/juz/30', label: 'Juz 30 (Juz Amma)' },
    ],
  },
  ur: {
    heading: 'مقبول قرآنی سورتیں اور مجموعے',
    subtitle: 'کثرت سے پڑھی جانے والی سورتیں، چار قل، منزل، آیت الکرسی اور پارہ عمّ۔',
    hubsLabel: 'دیگر زبانوں میں قرآن مجید:',
    items: [
      { path: '/al-kahf', label: 'سورہ الکہف' },
      { path: '/ya-sin', label: 'سورہ یٰسین' },
      { path: '/al-mulk', label: 'سورہ الملک' },
      { path: '/ar-rahman', label: 'سورہ الرحمٰن' },
      { path: '/al-waqiah', label: 'سورہ الواقعہ' },
      { path: '/4-quls', label: 'چار قل' },
      { path: '/manzil', label: 'منزل' },
      { path: '/surahs-before-sleeping', label: 'سونے سے پہلے کی سورتیں' },
      { path: '/al-baqarah/255', label: 'آیت الکرسی (2:255)' },
      { path: '/juz/30', label: 'پارہ 30 (عمّ)' },
    ],
  },
  fa: {
    heading: 'سوره‌ها و بخش‌های پربازدید قرآن',
    subtitle: 'دسترسی مستقیم به سوره‌های پرخواننده، چهار قل، منزل، آیة‌الکرسی و جزء ۳۰.',
    hubsLabel: 'قرآن کریم به زبان‌های دیگر:',
    items: [
      { path: '/al-kahf', label: 'سوره کهف' },
      { path: '/ya-sin', label: 'سوره یس' },
      { path: '/al-mulk', label: 'سوره ملک' },
      { path: '/ar-rahman', label: 'سوره الرحمن' },
      { path: '/al-waqiah', label: 'سوره واقعه' },
      { path: '/4-quls', label: 'چهار قل' },
      { path: '/manzil', label: 'منزل' },
      { path: '/surahs-before-sleeping', label: 'سوره‌های پیش از خواب' },
      { path: '/al-baqarah/255', label: 'آیة‌الکرسی (۲:۲۵۵)' },
      { path: '/juz/30', label: 'جزء ۳۰ (عمّ)' },
    ],
  },
  ps: {
    heading: 'مشهور قرآني سورتونه او ټولګې',
    subtitle: 'زیات لوستل کېدونکو سورتونو، څلور قل، منزل، آیت الکرسي او ۳۰مې سپارې ته نیغ لاسرسی.',
    hubsLabel: 'قرآن کریم په نورو ژبو کې:',
    items: [
      { path: '/al-kahf', label: 'سورت الکهف' },
      { path: '/ya-sin', label: 'سورت یس' },
      { path: '/al-mulk', label: 'سورت الملک' },
      { path: '/ar-rahman', label: 'سورت الرحمن' },
      { path: '/al-waqiah', label: 'سورت الواقعه' },
      { path: '/4-quls', label: 'څلور قل' },
      { path: '/manzil', label: 'منزل' },
      { path: '/surahs-before-sleeping', label: 'تر خوب مخکې سورتونه' },
      { path: '/al-baqarah/255', label: 'آیت الکرسي (۲:۲۵۵)' },
      { path: '/juz/30', label: '۳۰مه سپاره (عمّ)' },
    ],
  },
};

/**
 * Server-rendered crawlable `<a href>` Popular section for the root homepage and
 * `/ur`, `/fa`, `/ps` locale hubs. Concentrates internal link equity onto priority
 * surahs, collections, Ayatul Kursi, Juz 30, and language hubs.
 */
export function PopularLinksSection({ locale = 'en' }: { locale?: string }) {
  const activeLocale: ContentLocale =
    locale === 'ur' || locale === 'fa' || locale === 'ps' ? locale : 'en';
  const copy = POPULAR_COPY[activeLocale];
  const otherLocales = CONTENT_LOCALES.filter((loc) => loc !== activeLocale);

  return (
    <section
      aria-labelledby="popular-readings-heading"
      className="mx-auto w-full max-w-[1040px] px-4 py-5 sm:px-6 sm:py-6"
    >
      <OrnamentalSectionHeading
        id="popular-readings-heading"
        title={copy.heading}
        subtitle={copy.subtitle}
      />

      <nav aria-label={copy.heading}>
        <ul className="flex flex-wrap justify-center gap-2.5">
          {copy.items.map((item) => {
            const href = localePath(activeLocale, item.path);
            return (
              <li key={item.path}>
                <NextLink
                  href={href}
                  className="inline-flex min-h-10 items-center rounded-xl border border-[#E2D9C8] bg-white px-4 py-2 text-sm font-semibold text-[#102F2C] shadow-[0_1px_4px_rgba(16,47,44,0.03)] transition hover:border-[#B89A5F] hover:bg-[#FFFDF8] dark:border-[#264640] dark:bg-[#132522] dark:text-[#F6F2E8] dark:hover:border-[#B89A5F]/70"
                >
                  {item.label}
                </NextLink>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#52635F] dark:text-[#9CB0AA]">
          <span>{copy.hubsLabel}</span>
          {otherLocales.map((loc) => {
            const cfg = localeConfig(loc);
            return (
              <NextLink
                key={loc}
                href={localePath(loc, '/')}
                hrefLang={cfg.hreflang}
                lang={cfg.hreflang}
                dir={cfg.dir}
                className="inline-flex items-center rounded-lg border border-[#E2D9C8] bg-white/80 px-2.5 py-1 font-semibold text-[#123F3B] transition hover:border-[#B89A5F] dark:border-[#264640] dark:bg-[#132522] dark:text-[#D8BE84]"
              >
                {cfg.nativeName}
              </NextLink>
            );
          })}
        </div>
      </nav>
    </section>
  );
}
