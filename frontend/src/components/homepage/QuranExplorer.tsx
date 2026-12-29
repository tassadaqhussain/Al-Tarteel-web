import { Bookmark, BookOpen, Headphones, History, Layers, Tag } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import type { UiDict } from '@/lib/i18n/ui/en';

/** One row of ways into the Quran; every entry is a real route. */
export function QuranExplorer({ ui }: { ui: UiDict }) {
  const h = ui.homeV3;
  const items = [
    { href: '/al-fatihah', label: h.readQuran, icon: BookOpen },
    { href: '/reciters', label: h.listen, icon: Headphones },
    { href: '/surahs-of-virtue', label: h.byTopic, icon: Tag },
    { href: '/juz', label: h.byJuz, icon: Layers },
    { href: '/surahs?sort=revelation', label: h.byRevelation, icon: History },
    { href: '/bookmarks', label: ui.journey.tabBookmarks, icon: Bookmark },
  ];
  return (
    <section aria-labelledby="explore-title" className="qp-shell pt-5">
      <div className="qp-panel flex flex-col gap-3 p-3 xl:flex-row xl:items-center">
        <h2 id="explore-title" className="qp-heading shrink-0 px-1 font-serif text-xl font-bold sm:text-2xl xl:me-6">
          {h.explore}
        </h2>
        <ul className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {items.map((item, i) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex h-full min-h-11 items-center justify-center gap-2 rounded-lg border px-2 text-center text-sm font-medium transition ${
                  i === 0
                    ? 'border-transparent bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[rgb(var(--qp-brand))]'
                    : 'border-line bg-surface text-ink hover:border-[var(--accent)] hover:text-[var(--accent)]'
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" aria-hidden />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
