'use client';

import Link from '@/components/i18n/LocaleLink';
import { ArrowRight, Calendar } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useSettingsStore } from '@/stores/settingsStore';
import {
  TOTAL_PROGRAM_WEEKS,
  formatVerseLabel,
  getCalendarWeek,
  getCurrentProgramWeek,
  getProgramYearPercent,
  weekReadingHref,
} from '@/lib/quranic-calendar';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { useMounted } from './useJourney';

export function YearlyReadingProgress({
  serverWeek,
  className,
}: {
  /** Week the server rendered; hydration must start from the same number. */
  serverWeek: number;
  className?: string;
}) {
  const ui = useUi();
  const j = ui.journey;
  const mounted = useMounted();
  const savedTracking = useSettingsStore((s) => s.quranYearTracking);
  const completed = useSettingsStore((s) => s.quranYearCompletedWeeks);

  // Device-only values (local date, saved setting) apply once mounted.
  const tracking = mounted && savedTracking;
  const week = getCalendarWeek(mounted ? getCurrentProgramWeek() : serverWeek) ?? getCalendarWeek(1)!;
  const done = tracking ? completed.length : 0;
  const pct = tracking
    ? Math.round((done / TOTAL_PROGRAM_WEEKS) * 100)
    : getProgramYearPercent(week.week);

  return (
    <section aria-label={j.yearTitle} className={cn('qp-card p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="qp-eyebrow">{j.yearTitle}</p>
        <Calendar className="h-4 w-4 text-ink-muted" aria-hidden />
      </div>
      <p className="mt-2 font-serif text-xl font-bold text-ink">
        {fmt(ui.today.weekOf, { week: week.week, total: TOTAL_PROGRAM_WEEKS })}
      </p>
      {mounted ? (
        <>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-label={j.yearTitle}
            className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-line"
          >
            <div className="qp-gold-bar h-full rounded-full" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-xs text-ink-muted">
            {tracking
              ? fmt(j.yearTracked, { done, total: TOTAL_PROGRAM_WEEKS })
              : j.yearNotTracking}
          </p>
        </>
      ) : (
        <div className="qp-skeleton mt-3 h-10 w-full" aria-busy="true" />
      )}
      <p className="mt-3 text-sm text-ink-2">
        <span className="text-xs font-semibold text-ink-muted">{j.yearThisWeek}: </span>
        {formatVerseLabel(week.start)} → {formatVerseLabel(week.end)}
      </p>
      <Link
        href={tracking ? weekReadingHref(week) : '/quran-in-year'}
        className="mt-4 inline-flex min-h-11 w-full items-center justify-between rounded-lg bg-[var(--accent)]/10 px-3.5 text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
      >
        <span>{tracking ? ui.today.startWeekReading : j.yearTrackCta}</span>
        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
      </Link>
    </section>
  );
}
