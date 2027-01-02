import type { ContentLocale } from '@/lib/i18n/content-locales';
import { SURAH_AYAH_COUNTS } from '@/lib/surah-pagination';

export interface AyahRangeSpec {
  surah: number;
  /** Inclusive start ayah (defaults to 1). */
  from?: number;
  /** Inclusive end ayah (defaults to the surah's total verse count). */
  to?: number;
}

export interface SitemapBatchConfig {
  /** Child sitemap slug served at `/sitemaps/<id>.xml`, e.g. `ayahs-batch-1`. */
  id: string;
  /** Content locales included in this batch. */
  locales: readonly ContentLocale[];
  /** Surah / ayah ranges included in this batch. */
  ranges: readonly AyahRangeSpec[];
}

/**
 * Config-driven ayah sitemap batches.
 *
 * To roll out the next wave of single-ayah URLs for Google indexing, append a
 * new entry here (e.g. `{ id: 'ayahs-batch-2', locales: ['en', 'ur'], ranges: [...] }`).
 * `/sitemap.xml` and `/sitemaps/[name]` pick it up automatically, and any URL
 * already listed in `priority.xml` (such as featured ayahs) is deduplicated out
 * so no URL ever appears in two sitemaps.
 */
export const SITEMAP_BATCHES: readonly SitemapBatchConfig[] = [
  {
    id: 'ayahs-batch-1',
    locales: ['en', 'ur'],
    ranges: [
      { surah: 1 }, // Al-Fatihah
      { surah: 2, from: 285, to: 286 }, // Al-Baqarah 285–286
      { surah: 18 }, // Al-Kahf
      { surah: 36 }, // Ya-Sin
      { surah: 55 }, // Ar-Rahman
      { surah: 56 }, // Al-Waqiah
      { surah: 67 }, // Al-Mulk
      { surah: 109 }, // Al-Kafirun
      { surah: 112 }, // Al-Ikhlas
      { surah: 113 }, // Al-Falaq
      { surah: 114 }, // An-Nas
    ],
  },
];

export function getSitemapBatch(id: string): SitemapBatchConfig | undefined {
  return SITEMAP_BATCHES.find((b) => b.id === id);
}

/** Expand a batch's surah/ayah ranges into deduplicated `{ surah, ayah }` pairs. */
export function expandBatchAyahs(batch: SitemapBatchConfig): { surah: number; ayah: number }[] {
  const seen = new Set<string>();
  const out: { surah: number; ayah: number }[] = [];
  for (const r of batch.ranges) {
    const count = SURAH_AYAH_COUNTS[r.surah - 1] ?? 0;
    const start = Math.max(1, r.from ?? 1);
    const end = Math.min(r.to ?? count, count);
    for (let ayah = start; ayah <= end; ayah += 1) {
      const key = `${r.surah}:${ayah}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ surah: r.surah, ayah });
    }
  }
  return out;
}

/** True when a surah:ayah (and optional locale) belongs to any configured sitemap batch. */
export function isAyahInBatch(
  surah: number,
  ayah: number,
  locale?: ContentLocale,
): boolean {
  return SITEMAP_BATCHES.some((batch) => {
    if (locale && !batch.locales.includes(locale)) return false;
    return batch.ranges.some((r) => {
      if (r.surah !== surah) return false;
      const count = SURAH_AYAH_COUNTS[r.surah - 1] ?? 0;
      const start = Math.max(1, r.from ?? 1);
      const end = Math.min(r.to ?? count, count);
      return ayah >= start && ayah <= end;
    });
  });
}
