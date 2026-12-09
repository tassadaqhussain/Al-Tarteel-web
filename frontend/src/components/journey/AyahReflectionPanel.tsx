'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from '@/components/i18n/LocaleLink';
import { Bookmark, BookmarkCheck, Play, Share2 } from 'lucide-react';
import { quranApi, usersApi } from '@/lib/api';
import { cleanTranslationText } from '@/lib/clean-translation';
import { getCuratedDailyVerse } from '@/lib/daily-motivation/curated-ayah';
import { getAyahPath, getSurahArabicName, getSurahMeta } from '@/lib/surah-meta';
import { startSurahPlayback } from '@/lib/audio/playback';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useBookmarksStore } from '@/stores/bookmarksStore';
import { useRequireAuth } from '@/components/auth/AuthProvider';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { IslamicPattern } from './IslamicPattern';

type DailyAyah = {
  id: number;
  surah: number;
  ayah: number;
  textUthmani: string;
  translation: string;
};

/**
 * Ayah of the Day. The Arabic and translation always come from the canonical
 * API for a curated reference. If the API is unreachable we show only the
 * reference and a link to read it in context — never a partial or typed-in verse.
 */
export function AyahReflectionPanel({ className }: { className?: string }) {
  const ui = useUi();
  const j = ui.journey;
  const t = ui.today;
  const ref = getCuratedDailyVerse();
  const [ayah, setAyah] = useState<DailyAyah | null>(null);
  const [failed, setFailed] = useState(false);
  const [shared, setShared] = useState(false);
  const requireAuth = useRequireAuth();
  const { add, remove, isBookmarked } = useBookmarksStore();
  const meta = getSurahMeta(ref.surah);
  const refLabel = `${meta.nameSimple} ${ref.surah}:${ref.ayah}`;

  useEffect(() => {
    let cancelled = false;
    quranApi
      .ayah(ref.surah, ref.ayah, { translations: 'en-sahih-international' })
      .then((res) => {
        if (cancelled) return;
        if (!res?.textUthmani) {
          setFailed(true);
          return;
        }
        setAyah({
          id: res.id,
          surah: ref.surah,
          ayah: ref.ayah,
          textUthmani: res.textUthmani,
          translation: res.translations?.[0]?.text ? cleanTranslationText(res.translations[0].text) : '',
        });
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [ref.surah, ref.ayah]);

  useEffect(() => {
    if (!shared) return;
    const id = setTimeout(() => setShared(false), 2000);
    return () => clearTimeout(id);
  }, [shared]);

  const bookmarked = ayah ? isBookmarked(ayah.id) : false;
  const toggleBookmark = useCallback(() => {
    if (!ayah) return;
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
          surahNumber: ayah.surah,
          surahName: meta.nameSimple,
          ayahNumber: ayah.ayah,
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
  }, [ayah, add, remove, isBookmarked, requireAuth, meta.nameSimple]);

  const share = async () => {
    if (!ayah) return;
    const text = `${ayah.textUthmani}\n\n${ayah.translation}\n— ${refLabel}`;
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
      /* ignore */
    }
  };

  const btn =
    'inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 text-xs font-semibold text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]';

  return (
    <section
      aria-labelledby="ayah-of-day-title"
      className={cn('qp-parchment relative flex flex-col overflow-hidden p-5 sm:p-7', className)}
    >
      <IslamicPattern
        className="text-[rgb(var(--c-gold))] opacity-[0.12] [mask-image:linear-gradient(to_bottom,black,transparent_45%)]"
        size={52}
      />
      <div className="relative flex items-start gap-4">
        <div className="qp-arch relative h-24 w-[4.5rem] shrink-0 overflow-hidden border border-[rgb(var(--c-gold))]/70 sm:h-28 sm:w-20">
          <Image
            src="/images/quran-hero-v2.png"
            alt=""
            fill
            sizes="80px"
            className="object-cover object-[63%_48%]"
          />
        </div>
        <div className="min-w-0 pt-1">
          <p className="qp-eyebrow">{j.ayahOfDay}</p>
          <h3 id="ayah-of-day-title" className="mt-1 font-serif text-xl font-bold text-ink">
            {getSurahArabicName(ref.surah) ? (
              <>
                {meta.nameSimple}{' '}
                <span className="font-arabic text-lg font-normal" lang="ar" dir="rtl">
                  {getSurahArabicName(ref.surah)}
                </span>
              </>
            ) : (
              meta.nameSimple
            )}
          </h3>
          <p className="mt-0.5 text-xs font-semibold text-ink-muted">
            {ref.surah}:{ref.ayah}
          </p>
        </div>
      </div>

      <div className="relative mt-5 flex-1">
        {ayah ? (
          <>
            <p
              className="text-center font-arabic text-[1.75rem] leading-[2.2] text-ink sm:text-[2rem]"
              dir="rtl"
              lang="ar"
              translate="no"
            >
              {ayah.textUthmani}
            </p>
            {ayah.translation ? (
              <p className="mt-4 text-center text-sm leading-relaxed text-ink-2 sm:text-base" lang="en">
                {ayah.translation}
              </p>
            ) : null}
          </>
        ) : failed ? (
          <p className="py-6 text-center text-sm text-ink-muted">{refLabel}</p>
        ) : (
          <div className="space-y-3 py-2" aria-busy="true" aria-label={j.ayahLoading}>
            <div className="qp-skeleton mx-auto h-8 w-5/6" />
            <div className="qp-skeleton mx-auto h-8 w-2/3" />
            <div className="qp-skeleton mx-auto mt-4 h-4 w-full" />
            <div className="qp-skeleton mx-auto h-4 w-4/5" />
          </div>
        )}
      </div>

      <div className="relative mt-6 flex flex-wrap items-center gap-2 border-t border-line-strong pt-4">
        <Link
          href={getAyahPath(ref.surah, ref.ayah)}
          className="inline-flex min-h-11 items-center rounded-lg bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-contrast)] transition hover:opacity-90"
        >
          {t.readInContext}
        </Link>
        <button
          type="button"
          onClick={() => void startSurahPlayback({ surahNumber: ref.surah, startAyah: ref.ayah, playing: true })}
          className={btn}
        >
          <Play className="h-3.5 w-3.5" aria-hidden />
          {t.listen}
        </button>
        <button
          type="button"
          onClick={toggleBookmark}
          disabled={!ayah}
          aria-pressed={bookmarked}
          aria-label={fmt(j.bookmarkAria, { ref: refLabel })}
          className={cn(btn, 'disabled:opacity-50')}
        >
          {bookmarked ? <BookmarkCheck className="h-3.5 w-3.5" aria-hidden /> : <Bookmark className="h-3.5 w-3.5" aria-hidden />}
          {bookmarked ? j.bookmarked : j.bookmark}
        </button>
        <button type="button" onClick={() => void share()} disabled={!ayah} className={cn(btn, 'disabled:opacity-50')}>
          <Share2 className="h-3.5 w-3.5" aria-hidden />
          {shared ? t.copied : t.share}
        </button>
      </div>
    </section>
  );
}
