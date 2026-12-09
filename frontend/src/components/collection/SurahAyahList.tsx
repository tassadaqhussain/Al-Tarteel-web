'use client';

import Link from '@/components/i18n/LocaleLink';
import { useMounted } from '@/components/journey/useJourney';
import { toArabicNumber } from '@/lib/arabic-number';
import { cn } from '@/lib/utils';
import { useCollectionStore } from '@/stores/collectionStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useAudioStore } from '@/stores/audioStore';
import { AyahReadingRow, type RowAyah } from './AyahReadingRow';
import type { CollectionSectionLite } from './CollectionProvider';
import { ARABIC_SIZE } from './typography';

/** Verses of one section. Mushaf mode flows them as continuous Arabic with end markers. */
export function SurahAyahList({
  section,
  ayahs,
  locale,
}: {
  section: CollectionSectionLite;
  ayahs: RowAyah[];
  locale: string;
}) {
  const mounted = useMounted();
  const mode = useCollectionStore((s) => s.mode);
  const fontSize = useSettingsStore((s) => s.fontSize);
  const cur = useAudioStore((s) => s.playlist[s.currentIndex] ?? null);

  if (mounted && mode === 'mushaf') {
    return (
      <p dir="rtl" lang="ar" className={cn('font-arabic px-1 py-6 text-justify text-ink sm:px-4', ARABIC_SIZE[fontSize])}>
        {ayahs.map((a) => {
          const on = cur?.surahNumber === a.surah && cur.ayahNumber === a.number;
          return (
            <span key={a.id} id={`ayah-${a.surah}-${a.number}`} className={cn('scroll-mt-40 rounded', on && 'bg-[rgb(var(--c-accent)/0.12)]')}>
              {a.textUthmani}{' '}
              <Link
                href={a.href}
                prefetch={false}
                aria-label={`${a.surah}:${a.number}`}
                className="mx-1 inline-block align-middle text-[0.55em] text-[rgb(var(--qp-gold-text))] no-underline"
              >
                ﴿{toArabicNumber(a.number)}﴾
              </Link>{' '}
            </span>
          );
        })}
      </p>
    );
  }

  return (
    <ol>
      {ayahs.map((a) => (
        <AyahReadingRow key={a.id} section={section} ayah={a} locale={locale} />
      ))}
    </ol>
  );
}
