import fs from 'node:fs';
import path from 'node:path';
import type { ContentLocale } from '@/lib/i18n/content-locales';

/**
 * Optional licensed tafsir excerpt rendered on single-ayah pages only when
 * populated by the site owner from a reuse-permitted source.
 *
 * File convention (opt-in, not seeded):
 *   `content/tafsir-excerpts/{locale}/{surah}-{ayah}.json`
 *
 * Example JSON:
 * {
 *   "sourceName": "Tafsir al-Jalalayn (Feras Hamza translation)",
 *   "author": "Jalal al-Din al-Mahalli & Jalal al-Din al-Suyuti",
 *   "license": "CC BY-NC-SA / Permission granted by Royal Aal al-Bayt Institute",
 *   "licenseUrl": "https://altafsir.com/...",
 *   "sourceUrl": "https://...",
 *   "excerpt": "..."
 * }
 */
export interface TafsirExcerpt {
  sourceName: string;
  author?: string;
  license: string;
  licenseUrl?: string;
  sourceUrl?: string;
  excerpt: string;
}

const excerptCache = new Map<string, TafsirExcerpt | null>();

function resolveExcerptDir(): string {
  const direct = path.join(process.cwd(), 'content', 'tafsir-excerpts');
  if (fs.existsSync(direct)) return direct;
  const nested = path.join(process.cwd(), 'frontend', 'content', 'tafsir-excerpts');
  if (fs.existsSync(nested)) return nested;
  return direct;
}

/**
 * Data hook for optional licensed tafsir excerpts on single-ayah pages.
 * Returns `null` unless a verified, attributed excerpt file exists for
 * `{locale}/{surah}-{ayah}.json`.
 */
export async function getAyahTafsirExcerpt(
  surahNumber: number,
  ayahNumber: number,
  locale: ContentLocale,
): Promise<TafsirExcerpt | null> {
  const key = `${locale}:${surahNumber}:${ayahNumber}`;
  if (process.env.NODE_ENV === 'production' && excerptCache.has(key)) {
    return excerptCache.get(key) ?? null;
  }

  const filePath = path.join(resolveExcerptDir(), locale, `${surahNumber}-${ayahNumber}.json`);
  let result: TafsirExcerpt | null = null;
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Partial<TafsirExcerpt>;
      if (
        typeof parsed.excerpt === 'string' &&
        parsed.excerpt.trim().length > 0 &&
        typeof parsed.sourceName === 'string' &&
        parsed.sourceName.trim().length > 0 &&
        typeof parsed.license === 'string' &&
        parsed.license.trim().length > 0
      ) {
        result = {
          sourceName: parsed.sourceName.trim(),
          author: parsed.author?.trim() || undefined,
          license: parsed.license.trim(),
          licenseUrl: parsed.licenseUrl?.trim() || undefined,
          sourceUrl: parsed.sourceUrl?.trim() || undefined,
          excerpt: parsed.excerpt.trim(),
        };
      }
    }
  } catch {
    result = null;
  }

  if (process.env.NODE_ENV === 'production') {
    excerptCache.set(key, result);
  }
  return result;
}
