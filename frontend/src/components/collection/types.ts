import type { AyahWithRelations } from '@/lib/api';

/** One surah (or surah range) of a collection, with everything the UI needs. */
export type CollectionSection = {
  /** DOM id / stable key, e.g. `surah-109` or `part-3-surah-10`. */
  id: string;
  surah: number;
  from: number;
  to: number;
  /** Total ayahs in the whole surah. */
  count: number;
  /** True when only part of the surah is shown (Friday, Manzil). */
  partial: boolean;
  name: string;
  arabicName: string;
  meaning: string;
  /** Optional sub-label, e.g. "Manzil 3 — Opening verse". */
  caption?: string;
  /** 'makkah' | 'madinah' from the surah table, when it loaded. */
  revelation?: string;
  /** Link to the full surah page (locale-prefixed). */
  href: string;
  ayahs: AyahWithRelations[];
  /** Ayah page href by ayah number. */
  ayahHrefs: Record<number, string>;
};

export type CollectionRelated = {
  slug: string;
  label: string;
  href: string;
  /** Number shown in the card's badge. */
  badge: number;
  surahCount: number;
  /** 0 when the collection shows excerpts. */
  ayahCount: number;
};

export type CollectionLanguageLink = { code: string; label: string; href: string; hreflang: string };
