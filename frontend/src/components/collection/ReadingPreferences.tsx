'use client';

import { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { ReciterSheet } from '@/components/reader/ReciterSheet';
import { audioApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useAudioStore } from '@/stores/audioStore';
import { useSettingsStore, type FontSize } from '@/stores/settingsStore';
import { useCollection } from './CollectionProvider';
import { useCollectionAudio } from './useCollectionAudio';
import { MemorizationControls } from './MemorizationControls';
import { ReadingModeSelector } from './ReadingModeSelector';
import { useCollectionStore } from '@/stores/collectionStore';
import { SIZE_ORDER } from './typography';

const SPEEDS = [0.75, 1, 1.25, 1.5];

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line-subtle pt-4 first:border-0 first:pt-0">
      <h3 className="qp-eyebrow mb-2.5">{title}</h3>
      {children}
    </section>
  );
}

function Stepper({
  label,
  value,
  onChange,
  smaller,
  larger,
}: {
  label: string;
  value: FontSize;
  onChange: (v: FontSize) => void;
  smaller: string;
  larger: string;
}) {
  const i = SIZE_ORDER.indexOf(value);
  const step = 'flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink-2 hover:bg-surface-2 disabled:opacity-40';
  return (
    <div className="flex items-center justify-between gap-2" role="group" aria-label={label}>
      <span className="text-sm text-ink-2">{label}</span>
      <div className="flex items-center gap-1.5">
        <button type="button" aria-label={smaller} disabled={i <= 0} onClick={() => onChange(SIZE_ORDER[i - 1])} className={step}>
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <span className="w-6 text-center text-xs tabular-nums text-ink-muted" aria-live="polite">
          {i + 1}/4
        </span>
        <button type="button" aria-label={larger} disabled={i >= SIZE_ORDER.length - 1} onClick={() => onChange(SIZE_ORDER[i + 1])} className={step}>
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/** All reading settings. Rendered in the desktop sidebar and the mobile bottom sheet. */
export function ReadingPreferences() {
  const c = useUi().collection;
  const mounted = useMounted();
  const { languages, sections } = useCollection();
  const { changeRepeat, repeat } = useCollectionAudio();
  const mode = useCollectionStore((s) => s.mode);

  const fontSize = useSettingsStore((s) => s.fontSize);
  const setFontSize = useSettingsStore((s) => s.setFontSize);
  const trSize = useSettingsStore((s) => s.translationFontSize);
  const setTrSize = useSettingsStore((s) => s.setTranslationFontSize);
  const showTranslation = useSettingsStore((s) => s.showTranslation);
  const setShowTranslation = useSettingsStore((s) => s.setShowTranslation);
  const reciterSlug = useSettingsStore((s) => s.reciterSlug);
  const setReciterSlug = useSettingsStore((s) => s.setReciterSlug);
  const rate = useAudioStore((s) => s.playbackRate);
  const setRate = useAudioStore((s) => s.setPlaybackRate);

  const [sheet, setSheet] = useState(false);
  const [reciterName, setReciterName] = useState<string | null>(null);
  const activeSlug = mounted ? reciterSlug : null;

  useEffect(() => {
    let live = true;
    audioApi
      .reciters()
      .then((list) => {
        if (!live) return;
        const found = list.find((r) => r.slug === activeSlug) ?? list.find((r) => r.isDefault);
        setReciterName(found?.name ?? null);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [activeSlug]);

  const seg = (on: boolean) =>
    cn(
      'min-h-11 rounded-lg border px-2 text-xs font-medium transition',
      on ? 'border-[var(--accent)] bg-surface-3 text-ink' : 'border-line bg-surface text-ink-2 hover:bg-surface-2',
    );

  const repeats = [
    { id: 'off', label: c.repeatOff },
    { id: 'ayah', label: c.repeatAyah },
    { id: 'surah', label: c.repeatSurah },
    { id: 'collection', label: c.repeatCollection },
  ] as const;

  return (
    <div className="space-y-4">
      <Group title={c.mode}>
        <ReadingModeSelector />
      </Group>

      {mode === 'memorize' && (
        <Group title={c.memorization}>
          <MemorizationControls />
        </Group>
      )}

      <Group title={c.translationLanguage}>
        <div className="flex flex-wrap gap-1.5">
          {languages.map((l) =>
            l.href ? (
              <Link key={l.code} href={l.href} hrefLang={l.hreflang} prefetch={false} className={cn(seg(false), 'inline-flex items-center')}>
                {l.label}
              </Link>
            ) : (
              <span key={l.code} aria-current="true" className={cn(seg(true), 'inline-flex items-center')}>
                {l.label}
              </span>
            ),
          )}
        </div>
      </Group>

      <Group title={c.reciter}>
        <button
          type="button"
          onClick={() => setSheet(true)}
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 text-start text-sm text-ink hover:bg-surface-2"
        >
          <span className="truncate">{reciterName ?? c.defaultReciter}</span>
          <span className="shrink-0 text-xs font-semibold text-[var(--accent)]">{c.changeReciter}</span>
        </button>
        {sheet && (
          <ReciterSheet
            open={sheet}
            onOpenChange={setSheet}
            selectedSlug={activeSlug}
            onSelect={(slug) => {
              setReciterSlug(slug);
              useAudioStore.getState().setReciter(slug);
              // Rebuild the collection queue (not just one surah) with the new voice.
              if (useAudioStore.getState().playlist.length && sections.length) changeRepeat(repeat);
            }}
          />
        )}
      </Group>

      <Group title={c.settings}>
        <div className="space-y-2">
          <Stepper
            label={c.arabicSize}
            value={mounted ? fontSize : 'md'}
            onChange={setFontSize}
            smaller={c.sizeSmaller}
            larger={c.sizeLarger}
          />
          <Stepper
            label={c.translationSize}
            value={mounted ? trSize : 'md'}
            onChange={setTrSize}
            smaller={c.sizeSmaller}
            larger={c.sizeLarger}
          />
        </div>
      </Group>

      <Group title={c.display}>
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm text-ink-2">
          {c.showTranslation}
          <input
            type="checkbox"
            role="switch"
            checked={mounted ? showTranslation : true}
            onChange={(e) => setShowTranslation(e.target.checked)}
            className="h-5 w-5 accent-[var(--accent)]"
          />
        </label>
      </Group>

      <Group title={c.speed}>
        <div role="radiogroup" aria-label={c.speed} className="grid grid-cols-4 gap-1.5">
          {SPEEDS.map((s) => (
            <button key={s} type="button" role="radio" aria-checked={rate === s} onClick={() => setRate(s)} className={seg(rate === s)}>
              {s}×
            </button>
          ))}
        </div>
      </Group>

      <Group title={c.repeat}>
        <div role="radiogroup" aria-label={c.repeat} className="grid grid-cols-2 gap-1.5">
          {repeats.map((r) => (
            <button key={r.id} type="button" role="radio" aria-checked={repeat === r.id} onClick={() => changeRepeat(r.id)} className={seg(repeat === r.id)}>
              {r.label}
            </button>
          ))}
        </div>
      </Group>
    </div>
  );
}
