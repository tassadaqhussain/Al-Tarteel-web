'use client';

import Link from '@/components/i18n/LocaleLink';
import { Check } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import { getSurahPath } from '@/lib/surah-meta';
import { cn } from '@/lib/utils';
import { useJourneyProgress, type StepState } from './useJourney';

type Step = { id: string; title: string; hint: string; href: string; state: StepState };

/** Vertical "My Reading Journey" timeline. States come only from stored activity. */
export function QuranJourneyTimeline({ className }: { className?: string }) {
  const j = useUi().journey;
  const p = useJourneyProgress();

  const readState: StepState =
    p.ayahsRead >= p.target ? 'completed' : p.ayahsRead > 0 ? 'in_progress' : 'not_started';
  const listenState: StepState = p.audioPlaying ? 'in_progress' : 'not_started';
  const tajweedState: StepState = p.tajweedToday ? 'completed' : 'not_started';
  const reflectState: StepState = p.notesToday > 0 ? 'completed' : 'not_started';

  const steps: Step[] = [
    {
      id: 'read',
      title: j.stepRead,
      hint: fmt(j.stepReadHint, { current: p.ayahsRead, goal: p.target }),
      href: p.lastRead ? `${getSurahPath(p.lastRead.surahNumber)}#ayah-number-${p.lastRead.ayahNumber}` : '/surahs',
      state: readState,
    },
    {
      id: 'listen',
      title: j.stepListen,
      hint: p.audioPlaying ? j.stepListenActive : j.stepListenHint,
      href: '/reciters',
      state: listenState,
    },
    {
      id: 'tajweed',
      title: j.stepTajweed,
      hint: p.tajweedToday ? j.stepTajweedDone : j.stepTajweedHint,
      href: '/tajweed',
      state: tajweedState,
    },
    {
      id: 'reflect',
      title: j.stepReflect,
      hint: p.notesToday > 0 ? fmt(j.stepReflectDone, { n: p.notesToday }) : j.stepReflectHint,
      href: '/my-quran',
      state: reflectState,
    },
  ];
  // The first untouched step is "up next" while nothing else is underway.
  if (!steps.some((s) => s.state === 'in_progress')) {
    const first = steps.find((s) => s.state === 'not_started');
    if (first) first.state = 'upcoming';
  }

  const label: Record<StepState, string> = {
    completed: j.stateCompleted,
    in_progress: j.stateInProgress,
    upcoming: j.stateUpcoming,
    not_started: j.stateNotStarted,
  };
  const empty = p.mounted && !steps.some((s) => s.state === 'completed' || s.state === 'in_progress');

  return (
    <section aria-labelledby="journey-timeline-title" className={cn('qp-card p-6', className)}>
      <p className="qp-eyebrow">{j.timelineSubtitle}</p>
      <h3 id="journey-timeline-title" className="mt-1 font-serif text-xl font-bold text-ink">
        {j.timelineTitle}
      </h3>

      {!p.mounted ? (
        <div className="mt-5 space-y-5" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="qp-skeleton h-12 w-full" />
          ))}
        </div>
      ) : (
        <ol className="mt-5">
          {steps.map((s, i) => (
            <li key={s.id} className="relative flex gap-4 pb-5 last:pb-0">
              {i < steps.length - 1 ? (
                <span
                  aria-hidden
                  className={cn(
                    'absolute start-[15px] top-8 h-[calc(100%-1.5rem)] w-px',
                    s.state === 'completed' ? 'bg-[var(--accent)]' : 'bg-line-strong',
                  )}
                />
              ) : null}
              <span
                aria-hidden
                className={cn(
                  'relative z-10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 bg-surface',
                  s.state === 'completed' && 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]',
                  s.state === 'in_progress' && 'border-[rgb(var(--c-gold))]',
                  s.state === 'upcoming' && 'border-[var(--accent)]',
                  s.state === 'not_started' && 'border-line-strong',
                )}
              >
                {s.state === 'completed' ? (
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                ) : s.state === 'in_progress' ? (
                  <span className="h-2.5 w-2.5 rounded-full bg-[rgb(var(--c-gold))]" />
                ) : null}
              </span>
              <Link
                href={s.href}
                className="group -my-1 min-h-11 min-w-0 flex-1 rounded-lg py-1 transition hover:bg-surface-2 focus-visible:bg-surface-2 sm:-mx-2 sm:px-2"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-ink group-hover:text-[var(--accent)]">{s.title}</span>
                  <span
                    className={cn(
                      'shrink-0 text-[11px] font-semibold',
                      s.state === 'completed' ? 'text-[var(--accent)]' : 'text-ink-muted',
                    )}
                  >
                    {label[s.state]}
                  </span>
                </span>
                <span className="mt-0.5 block text-xs text-ink-muted">{s.hint}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      {empty && !p.isAuthenticated ? (
        <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-ink-muted">{j.guestJourneyNote}</p>
      ) : null}
    </section>
  );
}
