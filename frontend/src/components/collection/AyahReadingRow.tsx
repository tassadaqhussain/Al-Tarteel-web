'use client';

import { useEffect, useRef, useState } from 'react';
import { SurahMedallion } from '@/components/journey/SurahMedallion';
import { useMounted } from '@/components/journey/useJourney';
import { useUi } from '@/components/i18n/LocaleProvider';
import { loadReaderWords, type ReaderWord } from '@/lib/word-data';
import { cn } from '@/lib/utils';
import { useAudioStore } from '@/stores/audioStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { AyahActionToolbar, type ToolbarAyah } from './AyahActionToolbar';
import type { CollectionSectionLite } from './CollectionProvider';
import { useCollectionAudio } from './useCollectionAudio';
import { ARABIC_SIZE, TRANSLATION_SIZE } from './typography';

export type RowAyah = ToolbarAyah & { translationName?: string };

/** Word-by-word stacks from the verified word dataset; never invented. */
function WordByWord({ surah, ayah, fallback, locale }: { surah: number; ayah: number; fallback: string; locale: string }) {
  const c = useUi().collection;
  const [words, setWords] = useState<ReaderWord[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    loadReaderWords(surah, ayah, locale)
      .then((w) => live && setWords(w))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [surah, ayah, locale]);

  if (failed || (words && words.length === 0)) {
    return (
      <>
        <p dir="rtl" lang="ar" className="font-arabic">{fallback}</p>
        <p dir="ltr" className="mt-1 text-xs text-ink-muted">{c.wordByWordUnavailable}</p>
      </>
    );
  }
  if (!words) return <p dir="ltr" className="text-sm text-ink-muted">{c.wordByWordLoading}</p>;
  return (
    <ul dir="rtl" lang="ar" className="flex flex-wrap gap-x-5 gap-y-4">
      {words.map((w) => (
        <li key={w.id} className="flex flex-col items-center text-center">
          <span className="font-arabic">{w.textUthmani}</span>
          {w.translation && <span dir="ltr" lang={locale} className="mt-1 max-w-[9rem] font-sans text-xs leading-4 text-ink-3">{w.translation}</span>}
        </li>
      ))}
    </ul>
  );
}

/** One verse: medallion, large Arabic, translation directly below, quiet actions. */
export function AyahReadingRow({
  section,
  ayah,
  locale,
}: {
  section: CollectionSectionLite;
  ayah: RowAyah;
  locale: string;
}) {
  const c = useUi().collection;
  const mounted = useMounted();
  const mode = useCollectionStore((s) => s.mode);
  const hideArabic = useCollectionStore((s) => s.memoHideArabic);
  const hideTr = useCollectionStore((s) => s.memoHideTranslation);
  const fontSize = useSettingsStore((s) => s.fontSize);
  const trSize = useSettingsStore((s) => s.translationFontSize);
  const showTranslation = useSettingsStore((s) => s.showTranslation);
  const { playAyah } = useCollectionAudio();
  const isCurrent = useAudioStore((s) => {
    const cur = s.playlist[s.currentIndex];
    return !!cur && cur.surahNumber === ayah.surah && cur.ayahNumber === ayah.number;
  });
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const ref = useRef<HTMLLIElement | null>(null);
  const [revealA, setRevealA] = useState(false);
  const [revealT, setRevealT] = useState(false);

  const m = mounted ? mode : 'translation';
  const size = mounted ? fontSize : 'md';
  const tSize = mounted ? trSize : 'md';
  const memo = m === 'memorize';
  const arabicHidden = memo && mounted && hideArabic && !revealA;
  const trHidden = memo && mounted && hideTr && !revealT;
  const wantTranslation = ayah.translation && (mounted ? showTranslation : true);
  const playingThis = mounted && isCurrent && isPlaying;

  useEffect(() => {
    if (!playingThis || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    if (r.top > 120 && r.bottom < window.innerHeight - 120) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ref.current.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }, [playingThis]);

  return (
    <li
      ref={ref}
      id={`ayah-${ayah.surah}-${ayah.number}`}
      data-current={mounted && isCurrent ? 'true' : undefined}
      className={cn(
        'scroll-mt-40 border-t border-line-subtle px-1 py-6 first:border-t-0 sm:px-3 sm:py-7',
        'transition-colors duration-200',
        mounted && isCurrent && 'bg-[rgb(var(--c-accent)/0.08)]',
      )}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <SurahMedallion number={ayah.number} size={38} className="mt-1 hidden sm:inline-flex" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2 sm:hidden">
            <SurahMedallion number={ayah.number} size={32} />
          </div>

          {arabicHidden ? (
            <button
              type="button"
              onClick={() => setRevealA(true)}
              className="mt-2 w-full rounded-lg border border-dashed border-line px-4 py-6 text-center text-sm text-ink-muted hover:bg-surface-2 sm:mt-0"
            >
              {c.memoReveal}
            </button>
          ) : (
            <div
              dir="rtl"
              lang="ar"
              className={cn('font-arabic text-ink', ARABIC_SIZE[size], m === 'mushaf' ? 'text-center' : 'text-start')}
            >
              {m === 'wbw' ? (
                <WordByWord surah={ayah.surah} ayah={ayah.number} fallback={ayah.textUthmani} locale={locale} />
              ) : (
                ayah.textUthmani
              )}
            </div>
          )}

          {wantTranslation && m !== 'mushaf' &&
            (trHidden ? (
              <button
                type="button"
                onClick={() => setRevealT(true)}
                className="mt-3 w-full rounded-lg border border-dashed border-line px-4 py-3 text-center text-sm text-ink-muted hover:bg-surface-2"
              >
                {c.memoReveal}
              </button>
            ) : (
              <p className={cn('mt-3 text-ink-2', TRANSLATION_SIZE[tSize])}>{ayah.translation}</p>
            ))}

          <div className="mt-3 flex items-center justify-between gap-2">
            <AyahActionToolbar
              ayah={ayah}
              playing={playingThis}
              onPlay={() => void playAyah(section, ayah.number)}
            />
            <span className="text-xs tabular-nums text-ink-faint">
              {ayah.surah}:{ayah.number}
            </span>
          </div>
        </div>
      </div>
    </li>
  );
}
