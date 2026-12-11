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

/** Mushaf mode: continuous Arabic with verse end markers. */
function MushafPage({ section, ayahs }: { section: CollectionSectionLite; ayahs: RowAyah[] }) {
  const fontSize = useSettingsStore((s) => s.fontSize);
  const highlight = useSettingsStore((s) => s.highlightActiveAyah);
  const current = useAudioStore((s) => {
    const cur = s.playlist[s.currentIndex];
    return cur && cur.surahNumber === section.surah ? cur.ayahNumber : null;
  });
  return (
    <p dir="rtl" lang="ar" data-size={fontSize} className="qc-arabic qc-card font-arabic px-4 py-5 text-justify text-ink sm:px-7">
      {ayahs.map((a) => (
        <span
          key={a.id}
          id={`ayah-${a.surah}-${a.number}`}
          data-surah={a.surah}
          data-ayah-number={a.number}
          className={cn('rounded', highlight && current === a.number && 'bg-[rgb(var(--qr-active))]')}
        >
          {a.textUthmani}{' '}
          <Link
            href={a.href}
            prefetch={false}
            aria-label={`${a.surah}:${a.number}`}
            className="mx-1 inline-block align-middle text-[0.55em] text-[rgb(var(--qr-gold-text))] no-underline"
          >
            ﴿{toArabicNumber(a.number)}﴾
          </Link>{' '}
        </span>
      ))}
    </p>
  );
}

export function SurahAyahList({ section, ayahs, locale }: { section: CollectionSectionLite; ayahs: RowAyah[]; locale: string }) {
  const mounted = useMounted();
  const mushaf = useCollectionStore((s) => s.mode === 'mushaf');

  if (mounted && mushaf) return <MushafPage section={section} ayahs={ayahs} />;

  return (
    <ol className="space-y-2">
      {ayahs.map((a) => (
        <AyahReadingRow key={a.id} section={section} ayah={a} locale={locale} />
      ))}
    </ol>
  );
}
