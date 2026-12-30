import Image from 'next/image';
import { ArrowRight, BookOpen, GraduationCap, Layers } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import type { UiDict } from '@/lib/i18n/ui/en';
import { OrnamentalSectionHeading } from './SectionHeading';

export function LearningCards({ ui }: { ui: UiDict }) {
  const h = ui.homeV3;
  const items = [
    {
      href: '/learning-plans',
      title: h.quranBasics,
      sub: h.basicsSub,
      icon: BookOpen,
      image: '/images/article_1.png',
    },
    {
      href: '/tajweed',
      title: h.tajweed,
      sub: h.tajweedSub,
      icon: GraduationCap,
      image: '/images/article_2.png',
    },
    {
      href: '/hifz',
      title: 'Memorization',
      sub: 'Practical guidance and tools to help you memorize the Qur’an.',
      icon: Layers,
      image: '/images/article_3.png',
    },
  ];

  return (
    <section aria-labelledby="learn-title" className="qp-shell py-8 sm:py-10">
      <OrnamentalSectionHeading
        id="learn-title"
        title="Guided learning"
        subtitle="Build a deeper connection with the Qur'an, step by step."
      />

      <ul className="mx-auto grid max-w-5xl grid-cols-1 gap-5 md:grid-cols-3">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="qp-card-lift group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface"
            >
              <div className="relative h-40 w-full overflow-hidden bg-surface-2">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <item.icon
                      className="h-4 w-4 shrink-0 text-[rgb(var(--qp-gold-text))]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <h3 className="qp-heading font-serif text-base font-bold leading-snug">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-ink-2">{item.sub}</p>
                </div>

                <div className="mt-3 flex justify-end text-ink-muted transition-colors group-hover:text-[var(--accent)]">
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
