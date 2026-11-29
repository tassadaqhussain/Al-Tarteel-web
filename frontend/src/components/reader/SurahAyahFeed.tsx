'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { AyahBlock } from '@/components/reader/AyahBlock';
import { quranApi, type AyahWithRelations } from '@/lib/api';
import { useAudioStore } from '@/stores/audioStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useDailyMotivationStore } from '@/stores/dailyMotivationStore';
import { cn } from '@/lib/utils';

import { SURAH_PAGE_SIZE } from '@/lib/surah-pagination';
import { DEFAULT_TRANSLATION } from '@/lib/translation-preference';
import type { ContentLocale } from '@/lib/i18n/content-locales';

export { SURAH_PAGE_SIZE };

interface Props {
  surahNumber: number;
  surahName: string;
  initialAyahs: AyahWithRelations[];
  initialPage: number;
  totalPages: number;
  translations: string;
  hasTranslations: boolean;
  locale?: ContentLocale;
  endOfChapter?: ReactNode;
}

export function SurahAyahFeed({
  surahNumber,
  surahName,
  initialAyahs,
  initialPage,
  totalPages,
  translations,
  hasTranslations,
  locale = 'en',
  endOfChapter,
}: Props) {
  const [ayahs, setAyahs] = useState(initialAyahs);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const feedRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);
  const pageRef = useRef(page);
  const ayahsRef = useRef(ayahs);

  const hasMore = page < totalPages;
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const current = useAudioStore((s) => s.playlist[s.currentIndex] ?? null);
  const readerViewMode = useSettingsStore((s) => s.readerViewMode);
  const translationSlugs = useSettingsStore((s) => s.translationSlugs);
  const requestedTranslations =
    translationSlugs.length > 0 ? translationSlugs.join(',') : translations || DEFAULT_TRANSLATION;

  useEffect(() => {
    setAyahs(initialAyahs);
    setPage(initialPage);
    pageRef.current = initialPage;
    ayahsRef.current = initialAyahs;
    setError(null);
  }, [initialAyahs, initialPage, surahNumber, translations]);

  useEffect(() => {
    // The page is rendered statically with the DEFAULT translation so crawlers
    // get cacheable HTML; the reader's own selection lives in cookie + settings.
    // Refetch whenever the selection differs from what the server rendered —
    // checking only for missing text meant extra translations never loaded.
    const missing = initialAyahs.some((ayah) => !ayah.translations?.some((item) => item.text?.trim()));
    const ssrTranslations = translations || DEFAULT_TRANSLATION;
    const differsFromSsr = requestedTranslations !== ssrTranslations;
    if (!missing && !differsFromSsr) return;
    let cancelled = false;
    void quranApi
      .ayahsBySurah(surahNumber, {
        page: initialPage,
        limit: SURAH_PAGE_SIZE,
        translations: requestedTranslations,
        // Word data (including word-audio URLs) is fetched by AyahBlock only
        // when its word-by-word control is enabled.  It does not belong in the
        // initial reader payload.
        words: false,
      })
      .then((batch) => {
        if (cancelled || !Array.isArray(batch) || !batch.length) return;
        setAyahs((prev) => {
          if (prev.length > batch.length) {
            const byId = new Map(batch.map((ayah) => [ayah.id, ayah]));
            return prev.map((ayah) => byId.get(ayah.id) ?? ayah);
          }
          ayahsRef.current = batch;
          return batch;
        });
      })
      .catch(() => {
        /* keep SSR ayahs */
      });
    return () => {
      cancelled = true;
    };
  }, [initialAyahs, initialPage, requestedTranslations, surahNumber, translations]);

  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  useEffect(() => {
    ayahsRef.current = ayahs;
  }, [ayahs]);

  // Tell the auto-scroller when the recited ayah has been mounted (infinite load).
  useEffect(() => {
    const current = useAudioStore.getState().playlist[useAudioStore.getState().currentIndex] ?? null;
    if (!current || current.surahNumber !== surahNumber) return;
    if (!ayahs.some((ayah) => ayah.id === current.ayahId)) return;
    window.dispatchEvent(
      new CustomEvent('quranpilot:ayah-mounted', { detail: { ayahId: current.ayahId } }),
    );
  }, [ayahs, surahNumber]);

  const syncUrlPage = useCallback((nextPage: number) => {
    const params = new URLSearchParams(window.location.search);
    params.delete('trans');
    if (nextPage <= 1) params.delete('page');
    else params.set('page', String(nextPage));
    const qs = params.toString();
    const href = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    window.history.replaceState(window.history.state, '', href);
  }, []);

  const loadPage = useCallback(
    async (targetPage: number) => {
      if (loadingRef.current) return false;
      if (targetPage <= pageRef.current || targetPage > totalPages) return false;

      loadingRef.current = true;
      setLoading(true);
      setError(null);
      try {
        // Load sequentially so we don't leave gaps when audio jumps ahead.
        for (let p = pageRef.current + 1; p <= targetPage; p += 1) {
          const batch = await quranApi.ayahsBySurah(surahNumber, {
            page: p,
            limit: SURAH_PAGE_SIZE,
            translations: requestedTranslations,
            words: false,
          });
          const list = Array.isArray(batch) ? batch : [];
          setAyahs((prev) => {
            const seen = new Set(prev.map((ayah) => ayah.id));
            const merged = [...prev];
            for (const ayah of list) {
              if (!seen.has(ayah.id)) merged.push(ayah);
            }
            ayahsRef.current = merged;
            return merged;
          });
          pageRef.current = p;
          setPage(p);
          syncUrlPage(p);
        }
        return true;
      } catch {
        setError('Could not load more verses. Scroll again to retry.');
        return false;
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    [surahNumber, syncUrlPage, totalPages, requestedTranslations]
  );

  const loadNext = useCallback(() => {
    void loadPage(pageRef.current + 1);
  }, [loadPage]);

  // Infinite scroll sentinel + scroll fallback (handles PageDown / fast scroll / staying in view)
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) return;

    const checkAndLoad = () => {
      if (loadingRef.current || !sentinelRef.current) return;
      const rect = sentinelRef.current.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 800) {
        loadNext();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadNext();
      },
      { rootMargin: '800px 0px' }
    );
    observer.observe(node);
    window.addEventListener('scroll', checkAndLoad, { passive: true });
    checkAndLoad();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', checkAndLoad);
    };
  }, [hasMore, loadNext, ayahs.length]);

  // While reciting, keep loading pages until the spoken ayah is in the DOM.
  useEffect(() => {
    if (!isPlaying || !current || current.surahNumber !== surahNumber) return;
    if (ayahsRef.current.some((ayah) => ayah.id === current.ayahId)) return;
    const targetPage = Math.floor((current.ayahNumber - 1) / SURAH_PAGE_SIZE) + 1;
    if (targetPage > pageRef.current) void loadPage(targetPage);
  }, [current?.ayahId, current?.ayahNumber, current?.surahNumber, isPlaying, loadPage, surahNumber]);

  useEffect(() => {
    const onEnsure = (event: Event) => {
      const detail = (event as CustomEvent<{ surahNumber: number; ayahNumber: number }>).detail;
      if (!detail || detail.surahNumber !== surahNumber) return;
      const targetPage = Math.floor((detail.ayahNumber - 1) / SURAH_PAGE_SIZE) + 1;
      if (targetPage > pageRef.current) void loadPage(targetPage);
    };
    window.addEventListener('quranpilot:ensure-ayah', onEnsure);
    return () => window.removeEventListener('quranpilot:ensure-ayah', onEnsure);
  }, [loadPage, surahNumber]);

  // Credit unique visible ayahs toward today's reading goal (calm, no UI noise).
  useEffect(() => {
    const root = feedRef.current;
    if (!root) return;

    const recordAyahView = useDailyMotivationStore.getState().recordAyahView;
    const setLastRead = useSettingsStore.getState().setLastRead;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.45) continue;
          const el = entry.target as HTMLElement;
          const num = Number(el.dataset.ayahNumber);
          if (!Number.isFinite(num) || num < 1) continue;
          recordAyahView(surahNumber, num);
          setLastRead({
            surahNumber,
            surahName,
            ayahNumber: num,
            timestamp: Date.now(),
          });
        }
      },
      { threshold: [0.45], rootMargin: '-10% 0px -25% 0px' },
    );

    root.querySelectorAll<HTMLElement>('[data-ayah-number]').forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [ayahs, surahName, surahNumber]);

  return (
    <>
      <div
        ref={feedRef}
        className={cn(
          readerViewMode === 'verse' &&
            'space-y-3 sm:space-y-0 sm:[&>*:first-child]:rounded-t-2xl sm:[&>*:last-child]:rounded-b-2xl sm:rounded-2xl sm:border sm:border-line sm:bg-surface sm:divide-y sm:divide-line',
          readerViewMode === 'arabic' &&
            'arabic-mushaf-feed rounded-2xl border border-line bg-surface px-3 py-8 text-center sm:px-8 sm:py-10',
          readerViewMode === 'translation' &&
            'space-y-1 rounded-2xl border border-line bg-surface px-3 py-4 sm:px-6'
        )}
      >
        {ayahs.map((ayah) => (
          <AyahBlock
            key={ayah.id}
            ayah={ayah}
            surahNumber={surahNumber}
            surahName={surahName}
            hasTranslations={hasTranslations}
            locale={locale}
          />
        ))}
      </div>

      {hasMore && (
        <div ref={sentinelRef} className="flex flex-col items-center gap-2 py-10" aria-live="polite">
          {loading ? (
            <span className="inline-flex items-center gap-2 text-sm text-ink-muted">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading more verses…
            </span>
          ) : (
            <button
              type="button"
              onClick={loadNext}
              className="rounded-[4px] border border-line bg-surface px-4 py-2 text-sm text-ink-2 hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Load more verses
            </button>
          )}
          {error && <p className="text-sm text-danger">{error}</p>}
        </div>
      )}

      {!hasMore && endOfChapter}
    </>
  );
}
