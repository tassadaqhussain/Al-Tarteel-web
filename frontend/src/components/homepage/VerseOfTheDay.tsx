'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { Bookmark, BookmarkCheck, Pause, Play, Share2 } from 'lucide-react';
import { usersApi } from '@/lib/api';
import { getCuratedDailyVerse } from '@/lib/daily-motivation/curated-ayah';
import { getAyahPath, getSurahArabicName, getSurahMeta } from '@/lib/surah-meta';
import { startSurahPlayback } from '@/lib/audio/playback';
import { useUi } from '@/components/i18n/LocaleProvider';
import { OrnamentalDivider } from '@/components/journey/IslamicPattern';
import { useAudioStore } from '@/stores/audioStore';
import { useBookmarksStore } from '@/stores/bookmarksStore';
import { useRequireAuth } from '@/components/auth/AuthProvider';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { IslamicOrnamentalFrame } from './IslamicOrnamentalFrame';
import { loadDailyAyah, TRANSLATION, type DailyAyah, type VerseRef } from './daily-ayah';

/** Long verses step down in size so the hero keeps its proportions. Text is never clipped. */
function arabicSize(length: number): string {
  if (length <= 120) return 'text-[1.875rem] sm:text-[2.25rem] xl:text-[2.75rem]';
  if (length <= 260) return 'text-[1.625rem] sm:text-[1.875rem] 2xl:text-[2.125rem]';
  return 'text-[1.375rem] sm:text-2xl';
}

/**
 * Verse of the Day. Arabic and translation always come from the canonical API
 * for a curated reference. If the API is unreachable only the reference and a
 * link to read it are shown, never a partial or typed-in verse.
 */
export function VerseOfTheDay({
  preloaded = [],
  className,
}: {
  /** Verses fetched by the server, the server's own day first. */
  preloaded?: Array<DailyAyah | null>;
  className?: string;
}) {
  const ui = useUi();
  const j = ui.journey;
  const t = ui.today;
  const h = ui.homeV2;
  // The server's day renders first; after mount the verse follows the visitor's local date.
  const first = preloaded[0] ?? null;
  const [ref, setRef] = useState<VerseRef | null>(first && { surah: first.surah, ayah: first.ayah });
  const [ayah, setAyah] = useState<DailyAyah | null>(first);
  // Stores read from this device must not change the server-rendered markup before hydration.
  const [mounted, setMounted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [shared, setShared] = useState(false);
  const requireAuth = useRequireAuth();
  const { add, remove, isBookmarked } = useBookmarksStore();
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const setPlaying = useAudioStore((s) => s.setPlaying);
  const track = useAudioStore((s) => s.playlist[s.currentIndex]);

  useEffect(() => {
    setMounted(true);
    const local = getCuratedDailyVerse();
    const ready = preloaded.find((v) => v?.surah === local.surah && v.ayah === local.ayah) ?? null;
    setRef(local);
    setAyah(ready);
    if (ready) return;
    let cancelled = false;
    loadDailyAyah(local)
      .then((res) => {
        if (cancelled) return;
        if (!res) return setFailed(true);
        setAyah(res);
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
    // Runs once: the preloaded verses are fixed for this page view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!shared) return;
    const id = setTimeout(() => setShared(false), 2000);
    return () => clearTimeout(id);
  }, [shared]);

  const meta = ref ? getSurahMeta(ref.surah) : null;
  const refLabel = ref && meta ? `${meta.nameSimple} ${ref.surah}:${ref.ayah}` : '';
  const bookmarked = mounted && ayah ? isBookmarked(ayah.id) : false;
  const isThisVerse = Boolean(ref && track && track.surahNumber === ref.surah && track.ayahNumber === ref.ayah);
  const playing = mounted && isThisVerse && isPlaying;

  const togglePlay = () => {
    if (!ref) return;
    if (playing) return setPlaying(false);
    const { playlist, currentIndex, currentTime, duration } = useAudioStore.getState();
    // Resume only a paused queue holding this verse alone; a surah queue would carry on past it.
    const alone = isThisVerse && playlist.every((t) => t.surahNumber === ref.surah && t.ayahNumber === ref.ayah);
    const finished = currentIndex === playlist.length - 1 && duration > 0 && currentTime >= duration - 0.3;
    if (alone && !finished) return setPlaying(true);
    void startSurahPlayback({ surahNumber: ref.surah, startAyah: ref.ayah, verseOnly: true, playing: true });
  };

  const toggleBookmark = useCallback(() => {
    if (!ayah || !ref || !meta) return;
    requireAuth(
      async () => {
        if (isBookmarked(ayah.id)) {
          remove(ayah.id);
          try {
            await usersApi.removeBookmark(ayah.id);
          } catch {
            /* local removal kept; server syncs on next sign-in */
          }
          return;
        }
        add({
          ayahId: ayah.id,
          surahNumber: ref.surah,
          surahName: meta.nameSimple,
          ayahNumber: ref.ayah,
          textUthmani: ayah.textUthmani,
          translation: ayah.translation || undefined,
          note: '',
          color: 'gold',
        });
        try {
          await usersApi.addBookmark(ayah.id);
        } catch {
          remove(ayah.id);
        }
      },
      { key: `bookmark:${ayah.id}` },
    );
  }, [ayah, ref, meta, add, remove, isBookmarked, requireAuth]);

  const share = async () => {
    if (!ayah) return;
    const text = `${ayah.textUthmani}\n\n${ayah.translation}\n— ${refLabel} (${TRANSLATION.name})`;
    if (navigator.share) {
      try {
        await navigator.share({ title: refLabel, text });
        return;
      } catch {
        /* fall through to clipboard */
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setShared(true);
    } catch {
      /* clipboard unavailable */
    }
  };

  const round =
    'flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-[var(--accent)] transition hover:border-[var(--accent)] disabled:opacity-50';

  return (
    <section aria-labelledby="verse-of-day-title" className={cn('min-w-0', className)}>
      <IslamicOrnamentalFrame className="h-full">
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
          <h2
            id="verse-of-day-title"
            className="rounded-full bg-[rgb(var(--qp-coral-soft))] px-3 py-1 text-xs font-semibold text-[rgb(var(--qp-coral-text))]"
          >
            {h.verseOfDay}
          </h2>
          {ref ? (
            <Link
              href={getAyahPath(ref.surah, ref.ayah)}
              title={t.readInContext}
              className="inline-flex min-h-8 items-center text-[13px] font-medium text-ink-2 underline-offset-4 hover:text-[var(--accent)] hover:underline"
            >
              {refLabel}
            </Link>
          ) : null}
        </div>

        <div className="flex min-h-[11rem] flex-1 flex-col items-center justify-center py-2 text-center">
          {ayah && ref && meta ? (
            <div className="w-full">
              <p
                className={cn('qp-heading font-arabic', arabicSize(ayah.textUthmani.length))}
                style={{ lineHeight: 1.95 }}
                dir="rtl"
                lang="ar"
                translate="no"
              >
                {ayah.textUthmani}
              </p>
              {ayah.translation ? (
                <p className="mx-auto mt-2 max-w-xl text-[15px] leading-relaxed text-ink" lang="en" dir="ltr">
                  {ayah.translation}
                </p>
              ) : null}
              <p className="mt-2 text-[13px] text-ink-muted">
                <span lang="en">{meta.nameSimple}</span>{' '}
                <span className="font-arabic text-base" lang="ar" dir="rtl">
                  {getSurahArabicName(ref.surah)}
                </span>
                {ayah.translation ? ` · ${fmt(h.translationCredit, { name: TRANSLATION.name })}` : ''}
              </p>
              <OrnamentalDivider className="mx-auto mt-2 w-32" />
            </div>
          ) : failed ? (
            <p className="text-sm text-ink-muted">{refLabel}</p>
          ) : (
            <div className="w-full space-y-3" aria-busy="true" aria-label={j.ayahLoading}>
              <div className="qp-skeleton mx-auto h-10 w-4/5" />
              <div className="qp-skeleton mx-auto h-4 w-3/4" />
              <div className="qp-skeleton mx-auto h-4 w-1/2" />
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!mounted || !ref}
            aria-pressed={playing}
            aria-label={playing ? h.pauseRecitation : h.playRecitation}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] transition hover:bg-[rgb(var(--qp-brand))]"
          >
            {playing ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5 translate-x-px" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={toggleBookmark}
            disabled={!mounted || !ayah}
            aria-pressed={bookmarked}
            aria-label={fmt(j.bookmarkAria, { ref: refLabel })}
            className={round}
          >
            {bookmarked ? <BookmarkCheck className="h-5 w-5" aria-hidden /> : <Bookmark className="h-5 w-5" aria-hidden />}
          </button>
          <button type="button" onClick={() => void share()} disabled={!mounted || !ayah} aria-label={t.share} className={round}>
            <Share2 className="h-5 w-5" aria-hidden />
          </button>
          <span role="status" className="sr-only">
            {shared ? t.copied : ''}
          </span>
          {shared ? <span aria-hidden className="text-xs font-medium text-ink-muted">{t.copied}</span> : null}
        </div>
      </IslamicOrnamentalFrame>
    </section>
  );
}
