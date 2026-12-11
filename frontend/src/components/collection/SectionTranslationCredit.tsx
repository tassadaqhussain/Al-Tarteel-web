'use client';

import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { useCollectionStore, useCollectionView } from '@/stores/collectionStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useTranslationChoice } from './TranslationSwitcher';

/** Names the translator of the text actually on screen. */
export function SectionTranslationCredit({ surah, from, translator }: { surah: number; from: number; translator: string }) {
  const c = useUi().collection;
  const mounted = useMounted();
  const mushaf = useCollectionStore((s) => s.mode === 'mushaf');
  const show = useSettingsStore((s) => s.showTranslation);
  const choice = useTranslationChoice();
  const other = useCollectionView((s) => s.texts[choice.slug]?.[`${surah}:${from}`]?.translator);
  const name = other || translator;
  if (!name || (mounted && (mushaf || !show))) return null;
  return (
    <p className="mb-2 text-xs text-ink-muted">
      {c.translationCredit} <bdi>{name}</bdi>
    </p>
  );
}
