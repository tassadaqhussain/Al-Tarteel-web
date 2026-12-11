'use client';

import type { ReactNode } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { REPEAT_COUNTS } from '@/lib/audio/repeat';
import { cn } from '@/lib/utils';
import { PLAYBACK_RATES, useAudioStore } from '@/stores/audioStore';
import { useCollectionView, type CollectionRepeat } from '@/stores/collectionStore';
import { useSettingsStore, type FontSize } from '@/stores/settingsStore';
import { useCollection } from './CollectionProvider';
import { ReadingModeSelector } from './ReadingModeSelector';
import { ReciterButton } from './ReciterButton';
import { TranslationSwitcher } from './TranslationSwitcher';
import { DEFAULT_SIZE, SIZE_ORDER } from './typography';
import { useCollectionAudio } from './useCollectionAudio';

const field = 'min-h-11 w-full rounded-lg border border-line bg-surface px-2.5 text-sm text-ink';

export function SettingGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line-subtle pt-3 first:border-0 first:pt-0">
      <h3 className="mb-2 text-xs font-semibold text-[rgb(var(--qr-gold-text))]">{title}</h3>
      {children}
    </section>
  );
}

export function SwitchRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm text-ink-2">
      {label}
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 shrink-0 accent-[var(--accent)]"
      />
    </label>
  );
}

function SizeControl({ label, value, onChange }: { label: string; value: FontSize; onChange: (v: FontSize) => void }) {
  const c = useUi().collection;
  const i = Math.max(0, SIZE_ORDER.indexOf(value));
  const step =
    'flex h-11 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-2 hover:bg-surface-2 disabled:opacity-40';
  return (
    <div>
      <p className="text-sm text-ink-2">{label}</p>
      <div className="flex items-center gap-1.5">
        <button type="button" aria-label={`${label}: ${c.sizeSmaller}`} disabled={i === 0} onClick={() => onChange(SIZE_ORDER[i - 1])} className={step}>
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <input
          type="range"
          min={0}
          max={SIZE_ORDER.length - 1}
          step={1}
          value={i}
          aria-label={label}
          aria-valuetext={`${i + 1} / ${SIZE_ORDER.length}`}
          onChange={(e) => onChange(SIZE_ORDER[Number(e.target.value)])}
          className="h-11 min-w-0 flex-1 accent-[var(--accent)]"
        />
        <button type="button" aria-label={`${label}: ${c.sizeLarger}`} disabled={i === SIZE_ORDER.length - 1} onClick={() => onChange(SIZE_ORDER[i + 1])} className={step}>
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/** Effective repeat mode: what the shared player is doing, else the chosen preference. */
export function useRepeatMode(): { mode: CollectionRepeat; count: number } {
  const { sections } = useCollection();
  const stored = useCollectionView((s) => s.repeat);
  const storedCount = useCollectionView((s) => s.repeatCount);
  const live = useAudioStore((s) => {
    const cur = s.playlist[s.currentIndex];
    if (!cur || !sections.some((x) => x.surah === cur.surahNumber)) return null;
    const loop = s.repeatLoop;
    if (loop?.mode === 'ayah') return `ayah:${loop.count}`;
    if (!loop && !s.continuous) return 'off:0';
    if (loop?.mode === 'range') return 'surah:' + loop.count;
    const single = s.playlist.every((t) => t.surahNumber === cur.surahNumber);
    return `${single && sections.length > 1 ? 'surah' : 'collection'}:${loop?.count ?? 0}`;
  });
  if (!live) return { mode: stored, count: storedCount };
  const [mode, count] = live.split(':');
  return { mode: mode as CollectionRepeat, count: mode === 'off' ? storedCount : Number(count) };
}

/** All reading settings, used by the desktop sidebar and the phone sheet. */
export function CollectionReadingSettings() {
  const c = useUi().collection;
  const mounted = useMounted();
  const audio = useCollectionAudio(c.audioError);
  const s = useSettingsStore();
  const rate = useAudioStore((a) => a.playbackRate);
  const setRate = useAudioStore((a) => a.setPlaybackRate);
  const repeat = useRepeatMode();

  const arabicSize = mounted ? s.fontSize : DEFAULT_SIZE;
  const trSize = mounted ? s.translationFontSize : DEFAULT_SIZE;
  const repeats: { id: CollectionRepeat; label: string }[] = [
    { id: 'off', label: c.repeatOff },
    { id: 'ayah', label: c.repeatAyah },
    { id: 'surah', label: c.repeatSurah },
    { id: 'collection', label: c.repeatCollection },
  ];

  return (
    <div className="space-y-3">
      <SettingGroup title={c.mode}>
        <ReadingModeSelector />
      </SettingGroup>

      <SettingGroup title={c.translationLanguage}>
        <TranslationSwitcher />
      </SettingGroup>

      <SettingGroup title={c.reciter}>
        <ReciterButton />
      </SettingGroup>

      <SettingGroup title={c.textSize}>
        <SizeControl label={c.arabicSize} value={arabicSize} onChange={s.setFontSize} />
        <SizeControl label={c.translationSize} value={trSize} onChange={s.setTranslationFontSize} />
        <button
          type="button"
          disabled={arabicSize === DEFAULT_SIZE && trSize === DEFAULT_SIZE}
          onClick={() => {
            s.setFontSize(DEFAULT_SIZE);
            s.setTranslationFontSize(DEFAULT_SIZE);
          }}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[var(--accent)] disabled:text-ink-faint"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden />
          {c.resetSize}
        </button>
      </SettingGroup>

      <SettingGroup title={c.speed}>
        <select aria-label={c.speed} className={field} value={rate} onChange={(e) => setRate(Number(e.target.value))}>
          {PLAYBACK_RATES.map((r) => (
            <option key={r} value={r}>
              {r}×
            </option>
          ))}
        </select>
      </SettingGroup>

      <SettingGroup title={c.repeat}>
        <div role="radiogroup" aria-label={c.repeat} className="grid grid-cols-2 gap-1.5">
          {repeats.map((r) => (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={repeat.mode === r.id}
              onClick={() => audio.setRepeat(r.id)}
              className={cn(
                'min-h-11 rounded-lg border px-1.5 text-xs font-medium transition-colors',
                repeat.mode === r.id ? 'border-[var(--accent)] bg-[rgb(var(--qr-active))] text-ink' : 'border-line bg-surface text-ink-2 hover:bg-surface-2',
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
        {repeat.mode !== 'off' && (
          <label className="mt-2 block text-xs text-ink-muted">
            {c.repeatCount}
            <select className={cn(field, 'mt-1')} value={repeat.count} onChange={(e) => audio.setRepeat(repeat.mode, Number(e.target.value))}>
              {REPEAT_COUNTS.map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? c.untilStopped : c.memoTimes.replace('{n}', String(n))}
                </option>
              ))}
            </select>
          </label>
        )}
      </SettingGroup>

      <SettingGroup title={c.display}>
        <SwitchRow label={c.showTranslation} checked={mounted ? s.showTranslation : true} onChange={s.setShowTranslation} />
        <SwitchRow label={c.autoScroll} checked={mounted ? s.autoScroll : true} onChange={s.setAutoScroll} />
        <SwitchRow label={c.highlightAyah} checked={mounted ? s.highlightActiveAyah : true} onChange={s.setHighlightActiveAyah} />
        <SwitchRow label={c.sepia} checked={mounted && s.readerSurface === 'sepia'} onChange={(v) => s.setReaderSurface(v ? 'sepia' : 'default')} />
      </SettingGroup>
    </div>
  );
}
