import { ArrowRight, Calculator, Scale } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import type { UiDict } from '@/lib/i18n/ui/en';
import type { AppLocale } from '@/lib/i18n/app-locales';
import { getLandingCopy } from '@/lib/i18n/landing-copy';
import { OrnamentalSectionHeading } from './SectionHeading';

export function ToolCards({
  ui,
  locale = 'en',
}: {
  ui: UiDict;
  locale?: AppLocale;
}) {
  const c = getLandingCopy(locale, ui);

  const items = [
    {
      href: '/tools/zakat-calculator',
      title: c.zakatTitle,
      description: c.zakatDesc,
      icon: Calculator,
    },
    {
      href: '/tools/inheritance-calculator',
      title: c.inheritanceTitle,
      description: c.inheritanceDesc,
      icon: Scale,
    },
  ] as const;

  return (
    <section
      aria-labelledby="tools-title"
      className="mx-auto w-full max-w-[1040px] px-4 py-5 sm:px-6 sm:py-6"
    >
      <OrnamentalSectionHeading
        id="tools-title"
        title={c.toolsTitle}
        subtitle={c.toolsSubtitle}
      />

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((tool) => {
          const Icon = tool.icon;
          return (
            <li key={tool.href}>
              <Link
                href={tool.href}
                className="group flex h-full items-center gap-4 rounded-2xl border border-[#E2D9C8] bg-white p-5 shadow-[0_2px_8px_rgba(16,47,44,0.03)] transition hover:border-[#B89A5F] hover:shadow-[0_6px_18px_rgba(16,47,44,0.06)] dark:border-[#264640] dark:bg-[#132522] dark:hover:border-[#B89A5F]/70"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E2D9C8] bg-[#FAF8F2] text-[#A68443] transition group-hover:border-[#B89A5F] group-hover:bg-[#F0E7D5] dark:border-[#2C4E48] dark:bg-[#19302C] dark:text-[#D8BE84]">
                  <Icon className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="qp-heading block font-serif text-base font-bold sm:text-[17px]">
                    {tool.title}
                  </span>
                  <span className="mt-1 block text-[13px] leading-relaxed text-[#52635F] dark:text-[#A5B8B2]">
                    {tool.description}
                  </span>
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#123F3B] transition-transform group-hover:translate-x-1 rtl:rotate-180 dark:text-[#D8BE84]"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
