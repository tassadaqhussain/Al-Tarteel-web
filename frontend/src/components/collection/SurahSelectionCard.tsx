'use client';

import { SurahMedallion } from '@/components/journey/SurahMedallion';
import { useUi } from '@/components/i18n/LocaleProvider';
import { cn } from '@/lib/utils';
import { useCollectionView } from '@/stores/collectionStore';
import type { CollectionSectionLite } from './CollectionProvider';
import { scrollToSection } from './CollectionScrollSpy';

export function countLabel(c: ReturnType<typeof useUi>['collection'], s: CollectionSectionLite) {
  if (s.partial) return c.verseRange.replace('{from}', String(s.from)).replace('{to}', String(s.to));
  return s.count === 1 ? c.ayahCountOne : c.ayahCount.replace('{n}', String(s.count));
}

/** Jump card for one surah; highlights when its section is the one in view. */
export function SurahSelectionCard({ section }: { section: CollectionSectionLite }) {
  const c = useUi().collection;
  const active = useCollectionView((s) => s.activeSection === section.id);
  return (
    <a
      href={`#${section.id}`}
      aria-current={active ? 'true' : undefined}
      aria-label={c.jumpTo.replace('{name}', section.name)}
      onClick={(e) => {
        e.preventDefault();
        scrollToSection(section.id);
      }}
      className={cn(
        'group flex min-h-[76px] items-center gap-3 rounded-lg border bg-surface px-3.5 py-3 transition',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]',
        active
          ? 'border-[var(--accent)] bg-surface-3'
          : 'border-line hover:border-[rgb(var(--c-gold))] hover:bg-surface-2/60',
      )}
    >
      <SurahMedallion number={section.surah} size={42} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-ink">{section.name}</span>
        <span className="block text-xs text-ink-muted">{countLabel(c, section)}</span>
      </span>
      <span lang="ar" dir="rtl" translate="no" className="font-arabic shrink-0 text-xl leading-none text-ink">
        {section.arabicName}
      </span>
    </a>
  );
}
