import { BookOpen, Building2, MoonStar, Sprout } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { OrnamentalSectionHeading } from './SectionHeading';

const TOPICS = [
  { href: '/4-quls', label: '4 Quls', icon: BookOpen },
  { href: '/surahs-to-read-on-friday', label: 'Friday reading', icon: Building2 },
  { href: '/surahs-before-sleeping', label: 'Before sleep', icon: MoonStar },
  { href: '/short-surahs-for-prayer', label: 'Short surahs', icon: Sprout },
] as const;

/**
 * "Explore by topic" 4-pill horizontal row matching the landing page design.
 */
export function ExploreByTopic() {
  return (
    <section aria-labelledby="explore-topic-heading" className="qp-shell py-8 sm:py-10">
      <OrnamentalSectionHeading
        id="explore-topic-heading"
        title="Explore by topic"
        subtitle="Find relevant Qur'anic recitations for meaningful moments in your life."
      />

      <ul className="mx-auto grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">
        {TOPICS.map((topic) => {
          const Icon = topic.icon;
          return (
            <li key={topic.href}>
              <Link
                href={topic.href}
                className="qp-card-lift flex min-h-[54px] items-center justify-center gap-2.5 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink transition-colors hover:border-[rgb(var(--c-gold))]"
              >
                <Icon className="h-4 w-4 shrink-0 text-[rgb(var(--qp-gold-text))]" aria-hidden="true" />
                <span>{topic.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
