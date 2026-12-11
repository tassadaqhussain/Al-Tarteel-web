'use client';

import type { ReactNode } from 'react';
import { useMounted } from '@/components/journey/useJourney';
import { useCollectionStore, useCollectionView } from '@/stores/collectionStore';
import { useReadingView } from './CollectionProvider';

/** In focused view only the surah being read is shown; the rest stay in the document. */
export function SectionSlot({ id, children }: { id: string; children: ReactNode }) {
  const view = useReadingView();
  const other = useCollectionView((s) => s.activeSection != null && s.activeSection !== id);
  const memorize = useCollectionStore((s) => s.mode === 'memorize');
  const mounted = useMounted();
  const focused = view === 'focus' || (mounted && memorize);
  return <div hidden={focused && other}>{children}</div>;
}
