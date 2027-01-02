import fs from 'node:fs';
import path from 'node:path';
import type { ContentLocale } from '@/lib/i18n/content-locales';
import { getSurahSlug } from '@/lib/surah-meta';

export interface SurahMarkdownIntro {
  heading: string | null;
  paragraphs: string[];
  raw: string;
  wordCount: number;
}

const introCache = new Map<string, SurahMarkdownIntro | null>();

function resolveIntroDir(): string {
  // Supports running from `frontend/` (`next build` / `next start`) or repo root.
  const direct = path.join(process.cwd(), 'content', 'surah-intros');
  if (fs.existsSync(direct)) return direct;
  const nested = path.join(process.cwd(), 'frontend', 'content', 'surah-intros');
  if (fs.existsSync(nested)) return nested;
  return direct;
}

function parseMarkdownIntro(raw: string): SurahMarkdownIntro | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const lines = trimmed.split(/\r?\n/);
  let heading: string | null = null;
  const bodyLines: string[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (i === 0 && /^#{1,3}\s+/.test(line)) {
      heading = line.replace(/^#{1,3}\s+/, '').trim() || null;
      continue;
    }
    bodyLines.push(lines[i]);
  }

  const paragraphs = bodyLines
    .join('\n')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  if (paragraphs.length === 0) return null;
  const wordCount = paragraphs.join(' ').split(/\s+/).filter(Boolean).length;

  return { heading, paragraphs, raw: trimmed, wordCount };
}

/**
 * Loads an optional per-surah, per-locale editorial intro from
 * `content/surah-intros/{locale}/{slug}.md`.
 * Returns `null` when the file is missing or empty (never falls back to
 * English or machine-translated text).
 */
export function getSurahMarkdownIntro(
  surahNumber: number,
  locale: ContentLocale,
): SurahMarkdownIntro | null {
  const slug = getSurahSlug(surahNumber);
  const key = `${locale}:${slug}`;
  if (process.env.NODE_ENV === 'production' && introCache.has(key)) {
    return introCache.get(key) ?? null;
  }

  const filePath = path.join(resolveIntroDir(), locale, `${slug}.md`);
  let parsed: SurahMarkdownIntro | null = null;
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      parsed = parseMarkdownIntro(content);
    }
  } catch {
    parsed = null;
  }

  if (process.env.NODE_ENV === 'production') {
    introCache.set(key, parsed);
  }
  return parsed;
}
