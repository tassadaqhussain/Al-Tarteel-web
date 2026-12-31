import Image from 'next/image';
import { ArrowRight, BookOpen, GraduationCap, Layers } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import type { UiDict } from '@/lib/i18n/ui/en';
import type { AppLocale } from '@/lib/i18n/app-locales';
import { getLandingCopy } from '@/lib/i18n/landing-copy';
import { OrnamentalSectionHeading } from './SectionHeading';

/**
 * Verified Uthmani Basmalah (1:1) rendered on an illuminated parchment canvas
 * highlighting authentic Tajweed rules — zero synthetic AI Arabic glyphs.
 */
function TajweedManuscriptVisual() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F7EFE0] via-[#EFE3CB] to-[#E6D4B2] px-4 text-center dark:from-[#1B332E] dark:via-[#172B27] dark:to-[#122421]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-lg border border-[#B89A5F]/45"
      />
      <p
        dir="rtl"
        lang="ar"
        translate="no"
        className="relative z-10 font-arabic text-[1.5rem] leading-[1.95] text-[#1D2D2A] dark:text-[#FAF8F2] sm:text-[1.65rem]"
      >
        <span>بِسْمِ </span>
        <span className="text-[#123F3B] dark:text-[#70BEB0]">ٱللَّهِ </span>
        <span className="text-[#9E6B1E] dark:text-[#E5C17A]">ٱلرَّحْمَـٰنِ </span>
        <span className="text-[#1D5F8A] dark:text-[#86C5EB]">ٱلرَّحِيمِ</span>
      </p>
      <div className="relative z-10 mt-0.5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-wider text-[#6A5A3E] dark:text-[#C5B492]">
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#9E6B1E]" />
          Shamsiyah
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1D5F8A]" />
          Madd
        </span>
      </div>
    </div>
  );
}

export function LearningCards({
  ui,
  locale = 'en',
}: {
  ui: UiDict;
  locale?: AppLocale;
}) {
  const c = getLandingCopy(locale, ui);
  const items = [
    {
      href: '/learning-plans',
      title: c.learningCards.basicsTitle,
      sub: c.learningCards.basicsDesc,
      icon: BookOpen,
      image: '/images/learn-basics.jpg',
      alt: 'Sunlit stone Islamic archway framing a mosque dome',
    },
    {
      href: '/tajweed',
      title: c.learningCards.tajweedTitle,
      sub: c.learningCards.tajweedDesc,
      icon: GraduationCap,
      image: null,
      alt: 'Verified Uthmani Basmalah illustrating Tajweed rules',
    },
    {
      href: '/hifz',
      title: c.learningCards.hifzTitle,
      sub: c.learningCards.hifzDesc,
      icon: Layers,
      image: '/images/learn-memorization.jpg',
      alt: 'Closed ornate emerald and gold Qur’an next to wooden tasbih beads',
    },
  ];

  return (
    <section
      aria-labelledby="learn-title"
      className="mx-auto w-full max-w-[1040px] px-4 py-5 sm:px-6 sm:py-6"
    >
      <OrnamentalSectionHeading
        id="learn-title"
        title={c.learningTitle}
        subtitle={c.learningSubtitle}
      />

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2D9C8] bg-white shadow-[0_2px_10px_rgba(16,47,44,0.03)] transition hover:-translate-y-0.5 hover:border-[#B89A5F] hover:shadow-[0_8px_22px_rgba(16,47,44,0.06)] dark:border-[#264640] dark:bg-[#132522] dark:hover:border-[#B89A5F]/70"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F0E4] dark:bg-[#1A332E]">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <TajweedManuscriptVisual />
                )}
              </div>

              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F0E7D5] text-[#9A7B3E] dark:bg-[#233E39] dark:text-[#D8BE84]">
                    <item.icon className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                  </span>
                  <h3 className="qp-heading font-serif text-base font-bold leading-snug sm:text-[17px]">
                    {item.title}
                  </h3>
                </div>

                <div className="mt-2 flex flex-1 items-end justify-between gap-3">
                  <p className="text-[13px] leading-relaxed text-[#52635F] dark:text-[#A5B8B2]">
                    {item.sub}
                  </p>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#123F3B] transition-transform group-hover:translate-x-1 rtl:rotate-180 dark:text-[#D8BE84]"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
