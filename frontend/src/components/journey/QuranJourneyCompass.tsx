'use client';

import { useUi } from '@/components/i18n/LocaleProvider';
import { useHifzStore } from '@/stores/hifzStore';
import { todayDateKey } from '@/lib/hifz/compare';
import { fmt } from '@/lib/i18n/format';
import { starPoints } from './IslamicPattern';
import { useJourneyProgress } from './useJourney';

/**
 * Four-segment ring: reading, listening, reflection, memorization. Each segment fills
 * only from real stored activity today. The list beside it is the accessible
 * (and no-JS-colour) alternative to the ring.
 */
export function QuranJourneyCompass() {
  const j = useUi().journey;
  const p = useJourneyProgress();
  const hifzToday = useHifzStore((s) => s.days[todayDateKey()] ?? null);

  const segments = [
    { key: 'reading', label: j.compassReading, value: Math.min(1, p.ayahsRead / Math.max(1, p.target)) },
    { key: 'listening', label: j.compassListening, value: p.audioPlaying ? 1 : 0 },
    { key: 'reflection', label: j.compassReflection, value: p.notesToday > 0 ? 1 : 0 },
    {
      key: 'memorization',
      label: j.compassMemorization,
      value: hifzToday && hifzToday.attempts > 0 ? Math.max(0.1, Math.min(1, hifzToday.avgAccuracy / 100)) : 0,
    },
  ];
  const summary = segments.map((s) => `${s.label} ${Math.round(s.value * 100)}%`).join(', ');
  const any = segments.some((s) => s.value > 0);

  const r = 52;
  const C = 2 * Math.PI * r;
  const gap = 8;
  const seg = C / 4 - gap;

  return (
    <section aria-label={j.compassTitle} className="qp-card flex items-center gap-5 p-4">
      <div className="relative h-32 w-32 shrink-0" role="img" aria-label={fmt(j.compassAria, { summary })}>
        {!p.mounted ? (
          <div className="qp-skeleton h-full w-full rounded-full" />
        ) : (
          <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden focusable="false">
            {segments.map((s, i) => {
              const rot = -90 + i * 90 + (gap / C) * 180;
              return (
                <g key={s.key} transform={`rotate(${rot} 64 64)`}>
                  <circle cx="64" cy="64" r={r} fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-line-strong" strokeDasharray={`${seg} ${C}`} />
                  {s.value > 0 ? (
                    <circle
                      cx="64"
                      cy="64"
                      r={r}
                      fill="none"
                      strokeWidth="9"
                      strokeLinecap="round"
                      className="stroke-[rgb(var(--c-gold))]"
                      strokeDasharray={`${Math.max(2, seg * s.value)} ${C}`}
                    />
                  ) : null}
                </g>
              );
            })}
            <g transform="translate(38 38) scale(0.52)">
              <polygon points={starPoints(46, 34)} fill="rgb(var(--c-surface-2))" stroke="rgb(var(--c-gold))" strokeWidth="3" />
              <circle cx="50" cy="50" r="6" fill="rgb(var(--c-accent))" />
            </g>
          </svg>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="font-serif text-base font-bold text-ink">{j.compassTitle}</h2>
        {p.mounted && !any ? <p className="mt-1 text-xs leading-relaxed text-ink-muted">{j.compassEmpty}</p> : null}
        <ul className="mt-2 grid grid-cols-1 gap-y-1">
          {segments.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5 text-xs text-ink-2">
              <span
                aria-hidden
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: s.value > 0 ? 'rgb(var(--c-gold))' : 'rgb(var(--c-line-strong))' }}
              />
              <span className="truncate">{s.label}</span>
              <span className="ms-auto font-semibold tabular-nums text-ink">{p.mounted ? `${Math.round(s.value * 100)}%` : ''}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
