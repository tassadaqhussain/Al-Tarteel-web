import { BookOpen, Compass, Landmark, MoonStar, Sprout } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import type { AppLocale } from '@/lib/i18n/app-locales';
import type { UiDict } from '@/lib/i18n/ui/en';
import { getLandingCopy } from '@/lib/i18n/landing-copy';
import { OrnamentalSectionHeading } from './SectionHeading';

export function ExploreByTopic({
  ui,
  locale = 'en',
}: {
  ui: UiDict;
  locale?: AppLocale;
}) {
  const c = getLandingCopy(locale, ui);

  const items = [
    { href: '/4-quls', label: c.topicLabels.fourQuls, icon: BookOpen },
    { href: '/surahs-to-read-on-friday', label: c.topicLabels.friday, icon: Landmark },
    { href: '/surahs-before-sleeping', label: c.topicLabels.beforeSleep, icon: MoonStar },
    { href: '/short-surahs-for-prayer', label: c.topicLabels.shortSurahs, icon: Sprout },
    { href: '/manzil', label: c.topicLabels.manzil, icon: Compass },
  ] as const;

  return (
    <section
      aria-labelledby="explore-topic-heading"
      className="mx-auto w-full max-w-[1040px] px-4 py-5 sm:px-6 sm:py-6"
    >
      <OrnamentalSectionHeading
        id="explore-topic-heading"
        title={c.topicsTitle}
        subtitle={c.topicsSubtitle}
      />

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((topic) => {
          const Icon = topic.icon;
          return (
            <li key={topic.href} className="last:col-span-2 sm:last:col-span-1">
              <Link
                href={topic.href}
                className="group flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl border border-[#E2D9C8] bg-white px-4 py-2.5 text-sm font-semibold text-[#102F2C] shadow-[0_1px_4px_rgba(16,47,44,0.03)] transition hover:border-[#B89A5F] hover:bg-[#FFFDF8] dark:border-[#264640] dark:bg-[#132522] dark:text-[#F6F2E8] dark:hover:border-[#B89A5F]/70"
              >
                <Icon
                  className="h-[18px] w-[18px] shrink-0 text-[#B89A5F] transition group-hover:scale-105 dark:text-[#D8BE84]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span className="truncate">{topic.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
