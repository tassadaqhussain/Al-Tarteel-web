import { SURAH_ALT_SPELLINGS } from '@/lib/surah-meta';

export { SURAH_ALT_SPELLINGS };

/** Variants that differ from the canonical name, de-duplicated case-insensitively. */
export function getSurahAltSpellings(number: number, canonicalName: string): string[] {
  const seen = new Set([canonicalName.toLowerCase().replace(/[^a-z0-9]/g, '')]);
  const out: string[] = [];
  for (const v of SURAH_ALT_SPELLINGS[number] ?? []) {
    const key = v.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(v);
  }
  return out;
}
