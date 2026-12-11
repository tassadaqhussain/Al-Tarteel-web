'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { ContentLocale } from '@/lib/i18n/content-locales';
import { useMounted } from '@/components/journey/useJourney';
import { useCollectionStore, type CollectionView } from '@/stores/collectionStore';

export type CollectionSectionLite = {
  id: string;
  surah: number;
  from: number;
  to: number;
  count: number;
  partial: boolean;
  name: string;
  arabicName: string;
  meaning: string;
  href: string;
};

type Ctx = {
  slug: string;
  locale: ContentLocale;
  sections: CollectionSectionLite[];
  /** Translation rendered by the server for this page. */
  translationSlug: string;
};

const CollectionContext = createContext<Ctx | null>(null);

export function CollectionProvider({
  slug,
  locale,
  sections,
  translationSlug,
  children,
}: Ctx & { children: ReactNode }) {
  const value = useMemo(() => ({ slug, locale, sections, translationSlug }), [slug, locale, sections, translationSlug]);
  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>;
}

export function useCollection(): Ctx {
  const ctx = useContext(CollectionContext);
  if (!ctx) throw new Error('useCollection must be used inside <CollectionProvider>');
  return ctx;
}

/** Collections that show excerpts (manzil, Friday) read best as one page. */
export function defaultViewFor(sections: CollectionSectionLite[]): CollectionView {
  return sections.length > 1 && sections.every((s) => !s.partial) ? 'focus' : 'all';
}

/** The server always renders every section; focused view only applies after hydration. */
export function useReadingView(): CollectionView {
  const { slug, sections } = useCollection();
  const mounted = useMounted();
  const stored = useCollectionStore((s) => s.view[slug]);
  if (!mounted) return 'all';
  return stored ?? defaultViewFor(sections);
}
