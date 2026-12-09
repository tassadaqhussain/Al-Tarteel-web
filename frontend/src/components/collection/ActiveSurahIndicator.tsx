'use client';

import { useUi } from '@/components/i18n/LocaleProvider';
import { useCollectionView } from '@/stores/collectionStore';
import { useCollection } from './CollectionProvider';

export function ActiveSurahIndicator() {
  const c = useUi().collection;
  const { sections } = useCollection();
  const id = useCollectionView((s) => s.activeSection);
  const s = sections.find((x) => x.id === id) ?? sections[0];
  if (!s) return null;
  return (
    <div className="rounded-lg border border-[var(--accent)] bg-surface-3 px-3 py-2.5" aria-live="polite">
      <p className="text-[11px] uppercase tracking-wider text-ink-muted">{c.viewing}</p>
      <p className="mt-0.5 flex items-baseline justify-between gap-2">
        <span className="truncate text-sm font-semibold text-ink">
          {s.surah}. {s.name}
        </span>
        <span lang="ar" dir="rtl" translate="no" className="font-arabic text-lg leading-none text-ink">
          {s.arabicName}
        </span>
      </p>
    </div>
  );
}
