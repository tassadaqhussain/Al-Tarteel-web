'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { Bookmark, BookmarkCheck, Pause, Play, Share2 } from 'lucide-react';
import { usersApi } from '@/lib/api';
import { getCuratedDailyVerse } from '@/lib/daily-motivation/curated-ayah';
import { getAyahPath, getSurahArabicName, getSurahMeta } from '@/lib/surah-meta';
import { getSurahLocalizedName } from '@/lib/i18n/surah-localized-names';
import { isRtlAppLocale, type AppLocale } from '@/lib/i18n/app-locales';
import { isPrefixedLocale } from '@/lib/i18n/content-locales';
import { getLandingCopy } from '@/lib/i18n/landing-copy';
import { startSurahPlayback } from '@/lib/audio/playback';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { useAudioStore } from '@/stores/audioStore';
import { useBookmarksStore } from '@/stores/bookmarksStore';
import { useRequireAuth } from '@/components/auth/AuthProvider';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { loadDailyAyah, TRANSLATION, type DailyAyah, type VerseRef } from './daily-ayah';

function arabicSize(length: number): string {
  if (length <= 70) return 'text-[1.75rem] sm:text-[1.95rem]';
  if (length <= 140) return 'text-[1.45rem] sm:text-[1.65rem]';
  if (length <= 240) return 'text-[1.25rem] sm:text-[1.42rem]';
  return 'text-[1.125rem] sm:text-[1.25rem]';
}

function CornerArabesque({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 64 64"
      className={cn('pointer-events-none absolute h-12 w-12 text-[#B89A5F]/65 dark:text-[#CAAD72]/50', className)}
      fill="none"
    >
      <path d="M2 2 H48 C34 2 22 10 18 22 C14 34 10 42 2 48 V2 Z" fill="currentColor" opacity="0.08" />
      <path d="M4 4 H54 M4 4 V54" stroke="currentColor" strokeWidth="1.15" />
      <path d="M4 14 C16 14 26 22 26 32 C16 32 10 22 10 10 C22 10 32 16 32 26" stroke="currentColor" strokeWidth="1" />
      <path d="M12 4 C12 18 22 26 36 26 M4 12 C18 12 26 22 26 36" stroke="currentColor" strokeWidth="0.85" opacity="0.7" />
      <circle cx="13" cy="13" r="2.2" fill="currentColor" opacity="0.75" />
    </svg>
  );
}

/**
 * Ornate gold-framed Verse of the Day card.
 * Arabic and localized translation always come from the verified API across all 21 locales.
 */
export function VerseOfTheDay({
  preloaded = [],
  locale,
  className,
}: {
  preloaded?: Array<DailyAyah | null>;
  locale?: AppLocale;
  className?: string;
}) {
  const ctxLocale = useAppLocale();
  const activeLocale = locale ?? ctxLocale;
  const ui = useUi();
  const j = ui.journey;
  const t = ui.today;
  const h = ui.homeV2;
  const c = getLandingCopy(activeLocale, ui);

  const first = preloaded[0] ?? null;
  const [ref, setRef] = useState<VerseRef | null>(first && { surah: first.surah, ayah: first.ayah });
  const [ayah, setAyah] = useState<DailyAyah | null>(first);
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
    loadDailyAyah(local, activeLocale)
      .then((res) => {
        if (cancelled) return;
        if (!res) return setFailed(true);
        setAyah(res);
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLocale]);

  useEffect(() => {
    if (!shared) return;
    const id = setTimeout(() => setShared(false), 2000);
    return () => clearTimeout(id);
  }, [shared]);

  const meta = ref ? getSurahMeta(ref.surah) : null;
  const surahDisplay = ref && meta
    ? isPrefixedLocale(activeLocale)
      ? getSurahLocalizedName(ref.surah, activeLocale)
      : activeLocale === 'ar'
        ? getSurahArabicName(ref.surah, meta.nameArabic)
        : meta.nameSimple
    : '';
  const refLabel = ref && meta ? `${surahDisplay} (${ref.surah}:${ref.ayah})` : '';
  const bookmarked = mounted && ayah ? isBookmarked(ayah.id) : false;
  const isThisVerse = Boolean(ref && track && track.surahNumber === ref.surah && track.ayahNumber === ref.ayah);
  const playing = mounted && isThisVerse && isPlaying;

  const togglePlay = () => {
    if (!ref) return;
    if (playing) return setPlaying(false);
    const { playlist, currentIndex, currentTime, duration } = useAudioStore.getState();
    const alone = isThisVerse && playlist.every((tr) => tr.surahNumber === ref.surah && tr.ayahNumber === ref.ayah);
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
            /* local removal kept */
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
    const credit = ayah.translatorName || TRANSLATION.name;
    const body = ayah.translation
      ? `${ayah.textUthmani}\n\n${ayah.translation}\n— ${refLabel} (${credit})`
      : `${ayah.textUthmani}\n— ${refLabel}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: refLabel, text: body });
        return;
      } catch {
        /* fallback to clipboard */
      }
    }
    try {
      await navigator.clipboard.writeText(body);
      setShared(true);
    } catch {
      /* clipboard unavailable */
    }
  };

  const actionBtn =
    'inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2D9C8] bg-white text-[#123F3B] transition hover:border-[#B89A5F] hover:bg-[#FAF8F2] disabled:opacity-50 dark:border-[#2C4E48] dark:bg-[#19302C] dark:text-[#D8BE84]';

  const translationDir = isRtlAppLocale(activeLocale) ? 'rtl' : 'ltr';

  return (
    <section
      aria-label={c.verseOfDay}
      className={cn(
        'relative flex min-w-0 flex-1 flex-col rounded-2xl border border-[#C9B07B] bg-[#FFFDF8] p-2 shadow-[0_3px_18px_rgba(16,47,44,0.05)] dark:border-[#495B4A] dark:bg-[#122421]',
        className,
      )}
    >
      <div className="relative flex flex-1 flex-col items-center justify-between overflow-hidden rounded-[12px] border border-[#E2D5B7] bg-gradient-to-b from-[#FFFEFA] via-[#FAF6EC]/55 to-[#FFFDF8] px-5 py-5 text-center dark:border-[#2D4D46] dark:from-[#142825] dark:via-[#112320] dark:to-[#142825] sm:px-6">
        <CornerArabesque className="left-0.5 top-0.5" />
        <CornerArabesque className="right-0.5 top-0.5 -scale-x-100" />
        <CornerArabesque className="bottom-0.5 left-0.5 -scale-y-100" />
        <CornerArabesque className="bottom-0.5 right-0.5 -scale-x-100 -scale-y-100" />

        {/* Top open-book crest & title */}
        <div className="relative z-10 flex flex-col items-center">
          <svg aria-hidden="true" viewBox="0 0 44 24" className="mb-1 h-5 w-9 text-[#B89A5F]" fill="none">
            <path
              d="M6 19 C12 15 18 15 22 20 C26 15 32 15 38 19 V8 C32 5 26 5 22 10 C18 5 12 5 6 8 V19 Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M22 10 V20" stroke="currentColor" strokeWidth="1.35" />
            <circle cx="22" cy="4" r="1.8" fill="currentColor" opacity="0.85" />
          </svg>
          <h3 className="qp-heading font-serif text-base font-bold tracking-tight sm:text-[17px]">
            {c.verseOfDay}
          </h3>
        </div>

        {/* Verified Arabic verse + localized translation */}
        <div className="relative z-10 my-3 flex w-full flex-1 flex-col items-center justify-center">
          {ayah && ref && meta ? (
            <div className="w-full space-y-2.5">
              <p
                className={cn(
                  'font-arabic font-normal text-[#102F2C] dark:text-[#FAF8F2]',
                  arabicSize(ayah.textUthmani.length),
                )}
                style={{ lineHeight: 1.95 }}
                dir="rtl"
                lang="ar"
                translate="no"
              >
                {ayah.textUthmani}
              </p>

              {ayah.translation ? (
                <p
                  className={cn(
                    'mx-auto max-w-md text-[13.5px] leading-relaxed text-[#354945] dark:text-[#CEDAD6]',
                    activeLocale === 'ur'
                      ? 'tr-urdu text-sm'
                      : isRtlAppLocale(activeLocale)
                        ? 'tr-naskh text-sm'
                        : 'font-serif italic',
                  )}
                  lang={activeLocale}
                  dir={translationDir}
                >
                  {ayah.translation}
                </p>
              ) : null}

              <div className="flex items-center justify-center gap-2.5 pt-0.5" aria-hidden="true">
                <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C9B07B]" />
                <svg viewBox="0 0 18 18" className="h-3 w-3 text-[#B89A5F]" fill="currentColor">
                  <path d="M9 0.5 L11.2 5.4 L16.5 4.5 L13.6 9 L16.5 13.5 L11.2 12.6 L9 17.5 L6.8 12.6 L1.5 13.5 L4.4 9 L1.5 4.5 L6.8 5.4 Z" />
                </svg>
                <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#C9B07B]" />
              </div>

              <div>
                <Link
                  href={getAyahPath(ref.surah, ref.ayah)}
                  title={t.readInContext}
                  className="text-xs font-semibold text-[#102F2C] underline-offset-4 transition hover:text-[#123F3B] hover:underline dark:text-[#F0E7D5] sm:text-[13px]"
                >
                  {refLabel}
                </Link>
              </div>
            </div>
          ) : failed ? (
            <div className="space-y-1.5 py-3">
              <p className="text-sm text-[#52635F] dark:text-[#B4C4BF]">{refLabel || c.verseOfDay}</p>
              {ref ? (
                <Link
                  href={getAyahPath(ref.surah, ref.ayah)}
                  className="text-sm font-semibold text-[#123F3B] underline dark:text-[#D8BE84]"
                >
                  {c.readInQuran}
                </Link>
              ) : null}
            </div>
          ) : (
            <div className="w-full space-y-2.5 py-3" aria-busy="true" aria-label={j.ayahLoading}>
              <div className="qp-skeleton mx-auto h-8 w-4/5" />
              <div className="qp-skeleton mx-auto h-3.5 w-3/4" />
              <div className="qp-skeleton mx-auto h-3.5 w-1/2" />
            </div>
          )}
        </div>

        {/* Listen, Bookmark, Share controls */}
        <div className="relative z-10 flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!mounted || !ref}
            aria-pressed={playing}
            aria-label={playing ? h.pauseRecitation : h.playRecitation}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#123F3B] px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0C302D] disabled:opacity-50 dark:bg-[#1E5B55] dark:hover:bg-[#174A45]"
          >
            {playing ? (
              <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-px fill-current" aria-hidden="true" />
            )}
            <span>{playing ? c.pauseVerse : c.listenVerse}</span>
          </button>

          <button
            type="button"
            onClick={toggleBookmark}
            disabled={!mounted || !ayah}
            aria-pressed={bookmarked}
            aria-label={fmt(j.bookmarkAria, { ref: refLabel })}
            className={cn(actionBtn, bookmarked && 'border-[#B89A5F] bg-[#F0E7D5]/60 text-[#8A6A2C]')}
          >
            {bookmarked ? (
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Bookmark className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => void share()}
            disabled={!mounted || !ayah}
            aria-label={t.share}
            className={actionBtn}
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
          </button>

          <span role="status" className="sr-only">
            {shared ? t.copied : ''}
          </span>
          {shared ? (
            <span aria-hidden="true" className="text-xs font-medium text-[#123F3B] dark:text-[#D8BE84]">
              {t.copied}
            </span>
          ) : null}
        </div>
      </div>
    </section>
  );
}
