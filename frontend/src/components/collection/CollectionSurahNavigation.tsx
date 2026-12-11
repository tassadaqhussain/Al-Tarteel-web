'use client';

import { useEffect, useRef } from 'react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useCollectionView } from '@/stores/collectionStore';
import { useCollection } from './CollectionProvider';
import { SurahSelectionCard } from './SurahSelectionCard';

/** Surah cards under the hero: equal columns on desktop, scrollable on phones. */
export function CollectionSurahNavigation() {
  const c = useUi().collection;
  const { sections } = useCollection();
  const activeId = useCollectionView((s) => s.activeSection);
  const list = useRef<HTMLUListElement | null>(null);

  // Keep the selected card visible in the horizontal strip without moving the page.
  useEffect(() => {
    const ul = list.current;
    const el = ul?.querySelector<HTMLElement>('[aria-current="true"]')?.parentElement;
    if (!ul || !el || ul.scrollWidth <= ul.clientWidth) return;
    const delta = el.getBoundingClientRect().left - ul.getBoundingClientRect().left - (ul.clientWidth - el.clientWidth) / 2;
    ul.scrollBy({ left: delta });
  }, [activeId]);

  return (
    <nav aria-label={c.surahNav} className="qc-strip-bar py-2">
      <ul ref={list} className="qc-strip" data-fit={sections.length <= 6 ? 'true' : 'false'}>
        {sections.map((s) => (
          <li key={s.id}>
            <SurahSelectionCard section={s} />
          </li>
        ))}
      </ul>
    </nav>
  );
}
