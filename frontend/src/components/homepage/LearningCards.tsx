import { BookOpenText, GraduationCap, SpellCheck } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import type { UiDict } from '@/lib/i18n/ui/en';
import { SectionHeading } from './SectionHeading';

export function LearningCards({ ui }: { ui: UiDict }) {
  const h = ui.homeV3;
  const items = [
    // The reader opens its Tafsir panel for #tafsir.
    { href: '/al-fatihah#tafsir', title: ui.reader.tabTafsir, sub: h.tafsirSub, icon: BookOpenText },
    { href: '/learning-plans', title: h.quranBasics, sub: h.basicsSub, icon: GraduationCap },
    { href: '/tajweed', title: h.tajweed, sub: h.tajweedSub, icon: SpellCheck },
  ];
  return (
    <section aria-labelledby="learn-title" className="flex min-w-0 flex-col">
      <SectionHeading id="learn-title" title={h.learnTitle} href="/learning-plans" action={h.viewAll} />
      <ul className="grid grid-cols-3 gap-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="qp-card-lift flex h-full flex-col items-center gap-2 rounded-lg border border-line bg-surface px-2 py-4 text-center">
              <item.icon className="h-8 w-8 text-[rgb(var(--qp-gold-text))]" strokeWidth={1.5} aria-hidden />
              <span className="qp-heading font-serif text-[15px] font-bold leading-snug">{item.title}</span>
              <span className="text-xs leading-snug text-ink-2">{item.sub}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
