'use client';

import { useEffect } from 'react';
import { quranApi } from '@/lib/api';
import { cleanTranslationText } from '@/lib/clean-translation';
import { loadWordTimings } from '@/lib/loadWordTimings';
import { useMounted } from '@/components/journey/useJourney';
import { useAudioStore } from '@/stores/audioStore';
import { useCollectionStore, useCollectionView, type TranslationText } from '@/stores/collectionStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useCollection, useReadingView } from './CollectionProvider';


/**
 * Keeps the active surah in step with the URL hash, the scroll position and the
 * audio queue, and loads an alternative translation when one is chosen.
 * Renders nothing.
 */
export function CollectionSync() {
  const { slug, locale, sections, translationSlug } = useCollection();
  const view = useReadingView();
  const mounted = useMounted();
  const memorize = useCollectionStore((s) => s.mode === 'memorize');
  const chosen = useCollectionStore((s) => s.translation[locale]?.slug);

  // Start on the surah named by the hash (#surah-113 or #ayah-113-3), else the first.
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const ayah = /^ayah-(\d+)-\d+$/.exec(hash);
    const target = sections.find((s) => s.id === hash || (ayah && s.surah === Number(ayah[1])));
    useCollectionView.getState().setActiveSection((target ?? sections[0])?.id ?? null);
    if (!target) return;
    const t = window.setTimeout(() => document.getElementById(hash)?.scrollIntoView({ block: 'start' }), 120);
    return () => window.clearTimeout(t);
  }, [slug, sections]);

  // Continuous view: the section nearest the top is the active one.
  useEffect(() => {
    if (!mounted || view !== 'all' || memorize) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-collection-section]'));
    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        const first = els.find((el) => visible.has(el.id));
        if (first) useCollectionView.getState().setActiveSection(first.id);
      },
      { rootMargin: '-160px 0px -55% 0px', threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [mounted, view, memorize]);

  // Follow playback into the next surah and load its verified word timings.
  useEffect(() => {
    return useAudioStore.subscribe((state, prev) => {
      const cur = state.playlist[state.currentIndex];
      const before = prev.playlist[prev.currentIndex];
      if (!cur || cur.surahNumber === before?.surahNumber) return;
      const section = sections.find((s) => s.surah === cur.surahNumber);
      if (!section) return;
      if (state.reciterSlug) void loadWordTimings(cur.surahNumber, state.reciterSlug);
      if (useSettingsStore.getState().autoScroll) useCollectionView.getState().setActiveSection(section.id);
    });
  }, [sections]);

  useEffect(() => {
    if (!chosen || chosen === translationSlug) return;
    if (useCollectionView.getState().texts[chosen]) return;
    let live = true;
    Promise.all(
      sections.map((s) =>
        quranApi
          .ayahsBySurah(s.surah, { page: 1, limit: s.to, translations: chosen, words: false })
          .then((rows) => rows.map((a) => [s.surah, a] as const)),
      ),
    )
      .then((lists) => {
        if (!live) return;
        const out: Record<string, TranslationText> = {};
        for (const [surah, a] of lists.flat()) {
          const tr = a.translations?.find((t) => t.translatorSlug === chosen);
          if (tr?.text) out[`${surah}:${a.number}`] = { text: cleanTranslationText(tr.text), translator: tr.translatorName ?? '' };
        }
        useCollectionView.getState().addTexts(chosen, out);
      })
      // Keep showing the page's own translation (and its attribution) if the fetch fails.
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [chosen, translationSlug, sections]);

  return null;
}


