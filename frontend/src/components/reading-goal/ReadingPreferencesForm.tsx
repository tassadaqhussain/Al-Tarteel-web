'use client';

import { useState } from 'react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { ReciterSheet } from '@/components/reader/ReciterSheet';
import { TranslationSheet } from '@/components/reader/TranslationSheet';
import { useSettingsStore, type FontSize, type PlanTime, type ReadingMode } from '@/stores/settingsStore';
import { cn } from '@/lib/utils';
import { prettySlug, validate, type PlanDraft } from './plan';
import { ReadingReminderSettings } from './ReadingReminderSettings';
import { ReadingScheduleSelector } from './ReadingScheduleSelector';

export type DisplayPrefs = { fontSize: FontSize; translationFontSize: FontSize; readingMode: ReadingMode; reciterSlug: string | null };

const SIZES: FontSize[] = ['sm', 'md', 'lg', 'xl'];

function Seg<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className="qp-eyebrow mb-2">{label}</p>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
        {options.map(([v, text]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={value === v}
            onClick={() => onChange(v)}
            className={cn(
              'min-h-11 rounded-lg border px-3.5 text-sm font-semibold transition',
              value === v ? 'border-[var(--accent)] bg-surface-3 text-ink' : 'border-line bg-surface text-ink-2 hover:bg-surface-2',
            )}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ReadingPreferencesForm({
  draft,
  onDraft,
  prefs,
  onPrefs,
}: {
  draft: PlanDraft;
  onDraft: (d: PlanDraft) => void;
  prefs: DisplayPrefs;
  onPrefs: (p: DisplayPrefs) => void;
}) {
  const rj = useUi().readingJourney;
  const translationSlugs = useSettingsStore((s) => s.translationSlugs);
  const [tOpen, setTOpen] = useState(false);
  const [rOpen, setROpen] = useState(false);
  const errors = validate(draft);
  const sizeOpts = SIZES.map((s) => [s, rj.sizes[s]] as [FontSize, string]);
  const times: [PlanTime, string][] = [
    ['fajr', rj.timeFajr],
    ['day', rj.timeDay],
    ['maghrib', rj.timeMaghrib],
    ['sleep', rj.timeSleep],
    ['custom', rj.timeCustom],
    ['anytime', rj.timeAnytime],
  ];
  const pick = 'min-h-11 rounded-lg border border-line-strong px-3.5 text-xs font-semibold text-[var(--accent)] hover:bg-surface-2';

  return (
    <div className="space-y-6">
      <section aria-labelledby="pref-time" className="qp-card space-y-4 p-4 sm:p-5">
        <h2 id="pref-time" className="font-serif text-lg font-bold text-ink">
          {rj.timeTitle}
        </h2>
        <Seg label={rj.timeTitle} value={draft.time} options={times} onChange={(time) => onDraft({ ...draft, time })} />
        {draft.time === 'custom' && (
          <div>
            <label htmlFor="custom-time" className="qp-eyebrow mb-2 block">
              {rj.customTimeLabel}
            </label>
            <input
              id="custom-time"
              type="time"
              value={draft.customTime}
              onChange={(e) => onDraft({ ...draft, customTime: e.target.value || '07:00' })}
              className="min-h-11 rounded-lg border border-line bg-surface px-3 text-sm text-ink"
            />
          </div>
        )}
        <div>
          <p className="qp-eyebrow mb-2">{rj.frequency}</p>
          <ReadingScheduleSelector days={draft.days} onChange={(days) => onDraft({ ...draft, days })} error={Boolean(errors.days)} />
        </div>
        <ReadingReminderSettings on={draft.reminder} onChange={(reminder) => onDraft({ ...draft, reminder })} />
      </section>

      <section aria-labelledby="pref-display" className="qp-card space-y-4 p-4 sm:p-5">
        <div>
          <h2 id="pref-display" className="font-serif text-lg font-bold text-ink">
            {rj.displayTitle}
          </h2>
          <p className="mt-1 text-xs text-ink-muted">{rj.displayNote}</p>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface px-3.5 py-2">
          <div className="min-w-0">
            <p className="qp-eyebrow">{rj.translation}</p>
            <p className="truncate text-sm font-semibold text-ink">{prettySlug(translationSlugs[0]) || rj.noTranslation}</p>
          </div>
          <button type="button" onClick={() => setTOpen(true)} className={pick}>
            {rj.change}
          </button>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface px-3.5 py-2">
          <div className="min-w-0">
            <p className="qp-eyebrow">{rj.reciter}</p>
            <p className="truncate text-sm font-semibold text-ink">{prettySlug(prefs.reciterSlug) || rj.defaultReciter}</p>
          </div>
          <button type="button" onClick={() => setROpen(true)} className={pick}>
            {rj.change}
          </button>
        </div>
        <Seg label={rj.arabicSize} value={prefs.fontSize} options={sizeOpts} onChange={(fontSize) => onPrefs({ ...prefs, fontSize })} />
        <Seg label={rj.translationSize} value={prefs.translationFontSize} options={sizeOpts} onChange={(translationFontSize) => onPrefs({ ...prefs, translationFontSize })} />
        <Seg
          label={rj.readingMode}
          value={prefs.readingMode}
          options={[
            ['paged', rj.modePaged],
            ['continuous', rj.modeContinuous],
          ]}
          onChange={(readingMode) => onPrefs({ ...prefs, readingMode })}
        />
      </section>

      {tOpen && <TranslationSheet open={tOpen} onOpenChange={setTOpen} />}
      {rOpen && (
        <ReciterSheet
          open={rOpen}
          onOpenChange={setROpen}
          selectedSlug={prefs.reciterSlug}
          onSelect={(reciterSlug) => {
            onPrefs({ ...prefs, reciterSlug });
            setROpen(false);
          }}
        />
      )}
    </div>
  );
}
