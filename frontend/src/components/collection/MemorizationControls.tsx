'use client';

import { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { cn } from '@/lib/utils';
import { useCollectionStore } from '@/stores/collectionStore';
import { useCollection } from './CollectionProvider';
import { useCollectionAudio } from './useCollectionAudio';

const REPEATS = [1, 3, 5, 10];
const sel =
  'min-h-11 w-full rounded-lg border border-line bg-surface px-2.5 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]';

/** Range-repeat memorization sessions. Counts come only from stored user actions. */
export function MemorizationControls() {
  const c = useUi().collection;
  const mounted = useMounted();
  const { sections } = useCollection();
  const { run } = useCollectionAudio();
  const [sectionId, setSectionId] = useState(sections[0]?.id ?? '');
  const section = sections.find((s) => s.id === sectionId) ?? sections[0];
  const [from, setFrom] = useState(section?.from ?? 1);
  const [to, setTo] = useState(section?.to ?? 1);

  const repeatCount = useCollectionStore((s) => s.memoRepeatCount);
  const setRepeatCount = useCollectionStore((s) => s.setMemoRepeatCount);
  const hideArabic = useCollectionStore((s) => s.memoHideArabic);
  const hideTr = useCollectionStore((s) => s.memoHideTranslation);
  const setHideArabic = useCollectionStore((s) => s.setMemoHideArabic);
  const setHideTr = useCollectionStore((s) => s.setMemoHideTranslation);
  const complete = useCollectionStore((s) => s.completeMemoSession);
  const key = section ? `${section.surah}:${from}-${to}` : '';
  const done = useCollectionStore((s) => s.memoSessions[key] ?? 0);

  const numbers = useMemo(() => {
    if (!section) return [] as number[];
    return Array.from({ length: section.to - section.from + 1 }, (_, i) => section.from + i);
  }, [section]);

  if (!section) return null;

  const pickSection = (id: string) => {
    const next = sections.find((s) => s.id === id);
    if (!next) return;
    setSectionId(id);
    setFrom(next.from);
    setTo(next.to);
  };
  const setFromSafe = (n: number) => {
    setFrom(n);
    if (to < n) setTo(n);
  };
  const setToSafe = (n: number) => {
    setTo(n);
    if (from > n) setFrom(n);
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-medium text-ink-3">
        {c.memoSurah}
        <select className={cn(sel, 'mt-1')} value={section.id} onChange={(e) => pickSection(e.target.value)}>
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.surah}. {s.name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="block text-xs font-medium text-ink-3">
          {c.memoFrom}
          <select className={cn(sel, 'mt-1')} value={from} onChange={(e) => setFromSafe(Number(e.target.value))}>
            {numbers.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-medium text-ink-3">
          {c.memoTo}
          <select className={cn(sel, 'mt-1')} value={to} onChange={(e) => setToSafe(Number(e.target.value))}>
            {numbers.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block text-xs font-medium text-ink-3">
        {c.memoRepeat}
        <select className={cn(sel, 'mt-1')} value={mounted ? repeatCount : 3} onChange={(e) => setRepeatCount(Number(e.target.value))}>
          {REPEATS.map((n) => (
            <option key={n} value={n}>
              {c.memoTimes.replace('{n}', String(n))}
            </option>
          ))}
        </select>
      </label>
      <div className="space-y-1">
        <Toggle label={c.memoHideArabic} on={mounted && hideArabic} onChange={setHideArabic} />
        <Toggle label={c.memoHideTranslation} on={mounted && hideTr} onChange={setHideTr} />
      </div>
      <button
        type="button"
        onClick={() =>
          void run({ parts: [{ surah: section.surah, from, to }], repeatEach: repeatCount, loop: false })
        }
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)] hover:opacity-90"
      >
        <Play className="h-4 w-4" aria-hidden />
        {c.memoStart}
      </button>
      <button
        type="button"
        onClick={() => complete(key)}
        className="min-h-11 w-full rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink-2 hover:bg-surface-2"
      >
        {c.memoComplete}
      </button>
      <p className="text-xs text-ink-muted" aria-live="polite">
        {c.memoSessions.replace('{n}', String(mounted ? done : 0))}
      </p>
      <p className="text-[11px] text-ink-faint">{c.memoNote}</p>
    </div>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm text-ink-2">
      {label}
      <input
        type="checkbox"
        role="switch"
        checked={on}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 accent-[var(--accent)]"
      />
    </label>
  );
}
