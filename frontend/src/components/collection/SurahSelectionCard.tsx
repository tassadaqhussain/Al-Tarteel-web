'use client';

import { SurahNumberBadge } from '@/components/reader/workspace/ornaments';
import { useUi } from '@/components/i18n/LocaleProvider';
import { cn } from '@/lib/utils';
import { useCollectionView } from '@/stores/collectionStore';
import type { CollectionSectionLite } from './CollectionProvider';
import { goToSection } from './navigation';

export function countLabel(c: ReturnType<typeof useUi>['collection'], s: CollectionSectionLite) {
  if (s.partial && s.from !== s.to) return c.verseRange.replace('{from}', String(s.from)).replace('{to}', String(s.to));
  return s.partial || s.count === 1 ? c.ayahCountOne : c.ayahCount.replace('{n}', String(s.count));
}

/** Jump card for one surah; selected when it is the surah being read. */
export function SurahSelectionCard({ section }: { section: CollectionSectionLite }) {
  const c = useUi().collection;
  const active = useCollectionView((s) => s.activeSection === section.id);
  return (
    <a
      href={`#${section.id}`}
      aria-current={active ? 'true' : undefined}
      onClick={(e) => {
        e.preventDefault();
        goToSection(section.id);
      }}
      className={cn(
        'flex h-full min-h-[68px] items-center gap-3 rounded-[10px] border px-3 py-2 transition-colors',
        active
          ? 'border-[var(--accent)] bg-[rgb(var(--qr-active))]'
          : 'border-line bg-surface hover:border-[rgb(var(--qr-gold))]',
      )}
    >
      <SurahNumberBadge number={section.surah} />
      <span className="min-w-0 flex-1">
        <span className="qc-name block truncate text-sm font-semibold text-ink">{section.name}</span>
        <span className="block truncate text-xs text-ink-muted">
          {section.meaning && section.meaning !== section.name ? `${section.meaning} · ` : ''}
          {countLabel(c, section)}
        </span>
      </span>
      <span lang="ar" dir="rtl" translate="no" className="font-arabic hidden shrink-0 text-xl leading-none text-ink 2xl:block">
        {section.arabicName}
      </span>
    </a>
  );
}
