import Link from '@/components/i18n/LocaleLink';
import { getAyahPath } from '@/lib/surah-meta';
import type { ContentLocale } from '@/lib/i18n/content-locales';

const HEADING: Record<ContentLocale, string> = {
  en: 'All ayahs',
  ur: 'تمام آیات',
  ps: 'ټول آیتونه',
  fa: 'همه آیات',
};

/**
 * Plain numbered links to every ayah page of the surah. The reader is paginated, so verses past the
 * first page were only reachable through `?page=N`; this gives crawlers and readers one direct link each.
 * Ayah numbers only: no Quranic text or translation is generated here.
 */
export function SurahAyahIndex({
  surahNumber,
  ayahCount,
  surahName,
  locale,
}: {
  surahNumber: number;
  ayahCount: number;
  surahName: string;
  locale: ContentLocale;
}) {
  if (ayahCount < 1) return null;
  return (
    <nav aria-labelledby="surah-ayah-index" className="mx-auto mt-8 max-w-3xl px-4">
      <h2 id="surah-ayah-index" className="text-base font-semibold text-ink">
        {HEADING[locale] ?? HEADING.en} · {surahName}
      </h2>
      <ol className="mt-3 flex flex-wrap gap-1.5">
        {Array.from({ length: ayahCount }, (_, i) => i + 1).map((n) => (
          <li key={n}>
            <Link
              href={getAyahPath(surahNumber, n)}
              aria-label={`${surahName} ${surahNumber}:${n}`}
              className="inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-line px-2 text-sm text-ink-2 hover:border-[var(--accent)] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {n}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
