'use client';

import { useEffect, useRef } from 'react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { cn } from '@/lib/utils';
import { useCollectionView } from '@/stores/collectionStore';
import { useCollection } from './CollectionProvider';
import { scrollToSection } from './CollectionScrollSpy';
import { SurahSelectionCard, countLabel } from './SurahSelectionCard';

/**
 * One navigation model, three presentations:
 *  - cards: the selection grid under the hero
 *  - list: compact vertical list in the desktop sidebar
 *  - tabs: horizontally scrollable tabs for the mobile sticky toolbar
 */
export function CollectionSurahNavigation({ variant }: { variant: 'cards' | 'list' | 'tabs' }) {
  const c = useUi().collection;
  const { sections } = useCollection();
  const activeId = useCollectionView((s) => s.activeSection);
  const activeTab = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (variant !== 'tabs') return;
    const el = activeTab.current;
    const parent = el?.parentElement;
    if (el && parent) parent.scrollTo({ left: el.offsetLeft - parent.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [activeId, variant]);

  if (variant === 'cards') {
    return (
      <nav aria-label={c.surahNav}>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((s) => (
            <li key={s.id}>
              <SurahSelectionCard section={s} />
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToSection(id);
  };

  if (variant === 'tabs') {
    return (
      <nav aria-label={c.mobileNavAria}>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {sections.map((s) => {
            const active = s.id === activeId;
            return (
              <a
                key={s.id}
                ref={active ? activeTab : undefined}
                href={`#${s.id}`}
                onClick={go(s.id)}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition',
                  active
                    ? 'border-[var(--accent)] bg-surface-3 text-ink'
                    : 'border-line bg-surface text-ink-2',
                )}
              >
                <span className="text-xs text-ink-muted">{s.surah}</span>
                {s.name}
              </a>
            );
          })}
        </div>
      </nav>
    );
  }

  return (
    <nav aria-label={c.surahNav}>
      <ul className="space-y-1">
        {sections.map((s) => {
          const active = s.id === activeId;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={go(s.id)}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'flex min-h-10 items-center gap-2.5 rounded-md border-s-[3px] px-2.5 py-1.5 text-sm transition',
                  active
                    ? 'border-[var(--accent)] bg-surface-3 font-semibold text-ink'
                    : 'border-transparent text-ink-2 hover:bg-surface-2',
                )}
              >
                <span className="w-6 text-xs tabular-nums text-ink-muted">{s.surah}</span>
                <span className="min-w-0 flex-1 truncate">{s.name}</span>
                <span className="sr-only">{countLabel(c, s)}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
