'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { ContentLocale } from '@/lib/i18n/content-locales';
import type { CollectionLanguageLink } from './types';

export type CollectionSectionLite = {
  id: string;
  surah: number;
  from: number;
  to: number;
  count: number;
  partial: boolean;
  name: string;
  arabicName: string;
  href: string;
};

type Ctx = {
  slug: string;
  locale: ContentLocale;
  sections: CollectionSectionLite[];
  languages: CollectionLanguageLink[];
};

const CollectionContext = createContext<Ctx | null>(null);

export function CollectionProvider({
  slug,
  locale,
  sections,
  languages,
  children,
}: Ctx & { children: ReactNode }) {
  const value = useMemo(() => ({ slug, locale, sections, languages }), [slug, locale, sections, languages]);
  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>;
}

export function useCollection(): Ctx {
  const ctx = useContext(CollectionContext);
  if (!ctx) throw new Error('useCollection must be used inside <CollectionProvider>');
  return ctx;
}
