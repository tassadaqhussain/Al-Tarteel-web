'use client';

import { useEffect, useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { SurahNumberBadge } from '@/components/reader/workspace/ornaments';
import { loadReaderWords, type ReaderWord } from '@/lib/word-data';
import { cn } from '@/lib/utils';
import { useAudioStore } from '@/stores/audioStore';
import { useCollectionStore, useCollectionView } from '@/stores/collectionStore';
import { useSettingsStore, type FontSize } from '@/stores/settingsStore';
import { AyahActionToolbar, type ToolbarAyah } from './AyahActionToolbar';
import type { CollectionSectionLite } from './CollectionProvider';
import { Wave } from './CollectionQueue';
import { TranslationText } from './TranslationText';
import { useTranslationChoice } from './TranslationSwitcher';
import { DEFAULT_SIZE } from './typography';
import { useCollectionAudio } from './useCollectionAudio';

export type RowAyah = ToolbarAyah;

/**
 * Word-by-word stacks from the verified word dataset; never invented. A word is
 * highlighted only while the reciter's own timing data places it.
 */
function WordByWord({ surah, ayah, id, fallback, language, size }: { surah: number; ayah: number; id: number; fallback: string; language: string; size: FontSize }) {
  const c = useUi().collection;
  const [words, setWords] = useState<ReaderWord[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    setFailed(false);
    loadReaderWords(surah, ayah, language)
      .then((w) => live && setWords(w))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [surah, ayah, language]);

  const activeWord = useAudioStore((s) => {
    const cur = s.playlist[s.currentIndex];
    if (!cur || cur.ayahId !== id || (cur.trackKind ?? 'arabic') !== 'arabic' || s.timingsSurahNumber !== surah) return null;
    const ms = s.currentTime * 1000;
    return s.wordTimingsByAyah?.[ayah]?.find((w) => ms >= w.startMs && ms < w.endMs)?.position ?? null;
  });

  const plain = (
    <p lang="ar" dir="rtl" data-size={size} className="qc-arabic font-arabic text-ink">
      {fallback}
    </p>
  );
  if (failed || (words && words.length === 0)) {
    return (
      <>
        {plain}
        <p className="mt-1 text-xs text-ink-muted">{c.wordByWordUnavailable}</p>
      </>
    );
  }
  if (!words) {
    return (
      <>
        {plain}
        <p className="mt-1 text-xs text-ink-muted">{c.wordByWordLoading}</p>
      </>
    );
  }
  return (
    <ul dir="rtl" className="flex flex-wrap gap-x-4 gap-y-3">
      {words.map((w) => (
        <li key={w.id} className={cn('flex flex-col items-center rounded-lg px-1.5 text-center', activeWord === w.position && 'bg-[rgb(var(--qc-soft-gold))]')}>
          <span lang="ar" data-size={size} className="qc-arabic font-arabic text-ink">
            {w.textUthmani}
          </span>
          {w.translation && (
            <bdi className="max-w-[10rem] pb-1 text-[13px] leading-6 text-ink-3">{w.translation}</bdi>
          )}
        </li>
      ))}
    </ul>
  );
}

/** One verse: number and actions, large Arabic, translation underneath. */
export function AyahReadingRow({ section, ayah, locale }: { section: CollectionSectionLite; ayah: RowAyah; locale: string }) {
  const c = useUi().collection;
  const mounted = useMounted();
  const audio = useCollectionAudio(c.audioError);
  const mode = useCollectionStore((s) => s.mode);
  const hideArabic = useCollectionStore((s) => s.memoHideArabic);
  const hideTr = useCollectionStore((s) => s.memoHideTranslation);
  const fontSize = useSettingsStore((s) => s.fontSize);
  const trSize = useSettingsStore((s) => s.translationFontSize);
  const showTranslation = useSettingsStore((s) => s.showTranslation);
  const highlight = useSettingsStore((s) => s.highlightActiveAyah);
  const choice = useTranslationChoice();
  const other = useCollectionView((s) => s.texts[choice.slug]?.[`${ayah.surah}:${ayah.number}`]);
  const isCurrent = useAudioStore((s) => {
    const cur = s.playlist[s.currentIndex];
    return !!cur && cur.surahNumber === ayah.surah && cur.ayahNumber === ayah.number;
  });
  const playing = useAudioStore((s) => {
    const cur = s.playlist[s.currentIndex];
    return s.isPlaying && !!cur && cur.surahNumber === ayah.surah && cur.ayahNumber === ayah.number;
  });
  const [revealA, setRevealA] = useState(false);
  const [revealT, setRevealT] = useState(false);

  const m = mounted ? mode : 'translation';
  const size = mounted ? fontSize : DEFAULT_SIZE;
  const tSize = mounted ? trSize : DEFAULT_SIZE;
  const memo = m === 'memorize';
  const arabicHidden = memo && hideArabic && !revealA;
  const trHidden = memo && hideTr && !revealT;
  const text = other?.text ?? ayah.translation;
  const language = other ? choice.language : locale;
  const wantTranslation = Boolean(text) && (mounted ? showTranslation : true);
  const active = mounted && isCurrent && highlight;

  // Hidden verses start hidden again each time the option is switched on.
  useEffect(() => setRevealA(false), [hideArabic, mode]);
  useEffect(() => setRevealT(false), [hideTr, mode]);

  return (
    <li
      id={`ayah-${ayah.surah}-${ayah.number}`}
      data-surah={ayah.surah}
      data-ayah-number={ayah.number}
      aria-current={mounted && isCurrent ? 'true' : undefined}
      className={cn(
        'rounded-[10px] border px-3 py-3 transition-colors sm:px-5',
        active ? 'border-[var(--accent)] bg-[rgb(var(--qr-active))]' : 'border-line bg-surface',
      )}
    >
      <div className="flex items-center gap-2">
        <SurahNumberBadge number={ayah.number} />
        <AyahActionToolbar
          ayah={{ ...ayah, translation: text }}
          playing={mounted && playing}
          onPlay={() => void audio.playAyah(section, ayah.number)}
          onRepeat={() => void audio.repeatAyah(section, ayah.number)}
        />
        {mounted && playing && <Wave />}
        <Link
          href={ayah.href}
          prefetch={false}
          aria-label={`${c.openAyah} ${ayah.surah}:${ayah.number}`}
          className="ms-auto inline-flex min-h-9 items-center px-1 text-xs tabular-nums text-ink-faint hover:text-[var(--accent)] hover:underline"
        >
          <bdi dir="ltr">
            {ayah.surah}:{ayah.number}
          </bdi>
        </Link>
      </div>

      <div className="pt-1">
        {arabicHidden ? (
          <button
            type="button"
            onClick={() => setRevealA(true)}
            className="w-full rounded-lg border border-dashed border-line-strong px-4 py-6 text-center text-sm text-ink-muted hover:bg-surface-2"
          >
            {c.memoReveal}
          </button>
        ) : m === 'wbw' ? (
          <WordByWord surah={ayah.surah} ayah={ayah.number} id={ayah.id} fallback={ayah.textUthmani} language={other ? choice.language : locale} size={size} />
        ) : (
          <p dir="rtl" lang="ar" data-size={size} className="qc-arabic font-arabic text-right text-ink">
            {ayah.textUthmani}
          </p>
        )}

        {wantTranslation &&
          (trHidden ? (
            <button
              type="button"
              onClick={() => setRevealT(true)}
              className="mt-2 min-h-11 w-full rounded-lg border border-dashed border-line-strong px-4 py-3 text-center text-sm text-ink-muted hover:bg-surface-2"
            >
              {c.memoReveal}
            </button>
          ) : (
            <TranslationText text={text!} language={language} size={tSize} className="mt-1" />
          ))}
      </div>
    </li>
  );
}
