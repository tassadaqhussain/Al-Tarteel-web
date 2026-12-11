'use client';

import { useEffect, useState } from 'react';
import { Check, Play } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { REPEAT_COUNTS, REPEAT_DELAYS } from '@/lib/audio/repeat';
import { cn } from '@/lib/utils';
import { useAudioStore } from '@/stores/audioStore';
import { useCollectionStore, useCollectionView } from '@/stores/collectionStore';
import { useCollection } from './CollectionProvider';
import { SwitchRow } from './CollectionReadingSettings';
import { useCollectionAudio } from './useCollectionAudio';

const field = 'mt-1 min-h-11 w-full rounded-lg border border-line bg-surface px-2.5 text-sm text-ink';
type Scope = 'ayah' | 'surah' | 'collection';

/** Memorize mode: choose a range, how it repeats, and what stays hidden. */
export function CollectionMemorization() {
  const mounted = useMounted();
  const on = useCollectionStore((s) => s.mode === 'memorize');
  if (!mounted || !on) return null;
  return <Panel />;
}

function Panel() {
  const c = useUi().collection;
  const { sections } = useCollection();
  const audio = useCollectionAudio(c.audioError);
  const activeId = useCollectionView((s) => s.activeSection);
  const section = sections.find((s) => s.id === activeId) ?? sections[0];
  const [from, setFrom] = useState(section.from);
  const [to, setTo] = useState(section.to);
  const [scope, setScope] = useState<Scope>('ayah');
  const [delay, setDelay] = useState<number>(0);

  useEffect(() => {
    setFrom(section.from);
    setTo(section.to);
  }, [section.id, section.from, section.to]);

  const count = useCollectionStore((s) => s.memoRepeatCount);
  const setCount = useCollectionStore((s) => s.setMemoRepeatCount);
  const hideArabic = useCollectionStore((s) => s.memoHideArabic);
  const hideTr = useCollectionStore((s) => s.memoHideTranslation);
  const setHideArabic = useCollectionStore((s) => s.setMemoHideArabic);
  const setHideTr = useCollectionStore((s) => s.setMemoHideTranslation);
  const complete = useCollectionStore((s) => s.completeMemoSession);
  const key = `${section.surah}:${from}-${to}`;
  const done = useCollectionStore((s) => s.memoSessions[key] ?? 0);

  // Real progress from the player: where it is and which repetition this is.
  const progress = useAudioStore((s) => {
    const cur = s.playlist[s.currentIndex];
    if (!cur || !s.repeatLoop || !cur.ayahNumber || !sections.some((x) => x.surah === cur.surahNumber)) return null;
    return `${cur.surahNumber}:${cur.ayahNumber}|${s.repeatDone + 1}|${s.repeatLoop.count}`;
  });
  const [ref, nth, of] = progress?.split('|') ?? [];

  const numbers = Array.from({ length: section.to - section.from + 1 }, (_, i) => section.from + i);

  const start = () =>
    void audio.run({
      parts:
        scope === 'collection'
          ? sections.map((s) => ({ surah: s.surah, from: s.from, to: s.to }))
          : [{ surah: section.surah, from, to }],
      repeatLoop: scope === 'ayah' ? { mode: 'ayah', count } : { mode: 'surah', count },
      repeatDelay: delay,
    });

  return (
    <section aria-label={c.memorization} className="qc-card mb-4 p-4">
      <h2 className="font-serif text-lg font-bold text-ink">{c.memorization}</h2>
      <div className="mt-2 grid grid-cols-2 gap-3 text-xs font-medium text-ink-3 sm:grid-cols-3">
        <label className="col-span-2 sm:col-span-1">
          {c.memoSurah}
          <select className={field} value={section.id} onChange={(e) => useCollectionView.getState().setActiveSection(e.target.value)}>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.surah}. {s.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {c.memoFrom}
          <select
            className={field}
            value={from}
            disabled={scope === 'collection'}
            onChange={(e) => {
              const n = Number(e.target.value);
              setFrom(n);
              if (to < n) setTo(n);
            }}
          >
            {numbers.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          {c.memoTo}
          <select
            className={field}
            value={to}
            disabled={scope === 'collection'}
            onChange={(e) => {
              const n = Number(e.target.value);
              setTo(n);
              if (from > n) setFrom(n);
            }}
          >
            {numbers.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          {c.repeat}
          <select className={field} value={scope} onChange={(e) => setScope(e.target.value as Scope)}>
            <option value="ayah">{c.repeatAyah}</option>
            <option value="surah">{c.repeatSurah}</option>
            <option value="collection">{c.repeatCollection}</option>
          </select>
        </label>
        <label>
          {c.repeatCount}
          <select className={field} value={count} onChange={(e) => setCount(Number(e.target.value))}>
            {REPEAT_COUNTS.map((n) => (
              <option key={n} value={n}>
                {n === 0 ? c.untilStopped : c.memoTimes.replace('{n}', String(n))}
              </option>
            ))}
          </select>
        </label>
        <label>
          {c.memoDelay}
          <select className={field} value={delay} onChange={(e) => setDelay(Number(e.target.value))}>
            {REPEAT_DELAYS.map((n) => (
              <option key={n} value={n}>
                {c.seconds.replace('{n}', String(n))}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-2 grid gap-x-8 sm:grid-cols-2">
        <SwitchRow label={c.memoHideArabic} checked={hideArabic} onChange={setHideArabic} />
        <SwitchRow label={c.memoHideTranslation} checked={hideTr} onChange={setHideTr} />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" onClick={start} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)]">
          <Play className="h-4 w-4" aria-hidden />
          {c.memoStart}
        </button>
        <button type="button" onClick={() => complete(key)} className={cn('inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink-2 hover:bg-surface-2')}>
          <Check className="h-4 w-4" aria-hidden />
          {c.memoComplete}
        </button>
        {progress && (
          <span role="status" className="text-sm font-medium text-ink">
            {c.memoProgress.replace('{ayah}', ref).replace('{n}', nth).replace('{total}', of === '0' ? '∞' : of)}
          </span>
        )}
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        {c.memoSessions.replace('{n}', String(done))} {c.memoNote}
      </p>
    </section>
  );
}
