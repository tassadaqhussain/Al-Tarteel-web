'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, ListChecks, NotebookPen } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { journeyFontVars } from '@/components/journey/fonts';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { trackSelectContent } from '@/lib/analytics';
import { fmt } from '@/lib/i18n/format';
import { planLessonNote, planText } from '@/lib/i18n/ui/plan-text';
import type { LearningPlan } from '@/lib/learning-plans';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/stores/settingsStore';
import { lessonBlurb, lessonTitle } from './labels';
import { useLearningProgress } from './useLearningProgress';

function useLesson(plan: LearningPlan, day: number) {
  const progress = useLearningProgress();
  const toggle = useSettingsStore((s) => s.toggleLearningDay);
  const setLast = useSettingsStore((s) => s.setLearningLast);
  const completed = progress.progress[plan.slug] ?? [];
  const done = completed.includes(day);
  const p = progress.of(plan);

  // Opening a lesson only remembers the position; it never completes the day.
  useEffect(() => {
    setLast(plan.slug, day);
  }, [plan.slug, day, setLast]);

  return {
    mounted: progress.mounted,
    completed,
    done,
    p,
    toggle: () => {
      toggle(plan.slug, day);
      trackSelectContent('learning_plan_day', `${plan.slug}:${day}`, `Day ${day} of ${plan.title}`);
    },
  };
}

/** Lesson directory: used in the left column and in the phone drawer. */
function Directory({ plan, day, completed, onNavigate }: { plan: LearningPlan; day: number; completed: number[]; onNavigate?: () => void }) {
  const lp = useUi().learningPlans;
  return (
    <ol className="space-y-1">
      {Array.from({ length: plan.days }, (_, i) => i + 1).map((n) => {
        const isDone = completed.includes(n);
        const current = n === day;
        return (
          <li key={n}>
            <Link
              href={`/learning-plans/${plan.slug}/${n}`}
              onClick={onNavigate}
              aria-current={current ? 'page' : undefined}
              className={cn(
                'ql-ui flex min-h-11 items-center gap-3 rounded-lg px-2.5 py-1.5 text-sm transition-colors',
                current ? 'bg-[rgb(var(--qr-active))] font-semibold text-ink ring-1 ring-[var(--accent)]' : 'text-ink-2 hover:bg-surface-2',
              )}
            >
              <span
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums',
                  isDone ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]' : 'border-line-strong',
                )}
              >
                {isDone ? <Check className="h-3.5 w-3.5" aria-hidden /> : n}
              </span>
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{lessonTitle(lp, plan, n)}</span>
              <span className="sr-only">{isDone ? lp.progressDone : current ? lp.current : ''}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

function ProgressBar({ pct, done, total, label }: { pct: number; done: number; total: number; label: string }) {
  const lp = useUi().learningPlans;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-valuetext={fmt(lp.complete, { done, total })}
      className="ql-bar"
    >
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

function Notes({ plan, day }: { plan: LearningPlan; day: number }) {
  const lp = useUi().learningPlans;
  const mounted = useLearningProgress().mounted;
  const note = useSettingsStore((s) => s.learningNotes[`${plan.slug}:${day}`] ?? '');
  const setNote = useSettingsStore((s) => s.setLearningNote);
  const id = `note-${plan.slug}-${day}`;
  return (
    <section aria-labelledby={`${id}-h`} className="ql-card p-4">
      <h2 id={`${id}-h`} className="ql-title flex items-center gap-2 font-serif text-base font-bold text-[rgb(var(--qp-heading))]">
        <NotebookPen className="h-4 w-4 text-[rgb(var(--qr-gold-text))]" aria-hidden />
        {lp.notes}
      </h2>
      <label htmlFor={id} className="sr-only">
        {lp.notes}
      </label>
      <textarea
        id={id}
        key={`${plan.slug}:${day}:${mounted}`}
        defaultValue={mounted ? note : ''}
        onChange={(e) => setNote(plan.slug, day, e.target.value.slice(0, 4000))}
        placeholder={lp.notesPlaceholder}
        rows={5}
        className="ql-body mt-2 min-h-[120px] w-full resize-y rounded-lg border border-line bg-[rgb(var(--c-bg))] p-3 text-[15px] leading-7 text-ink"
      />
      <p className="ql-ui mt-1.5 text-xs text-ink-3">{lp.notesHint}</p>
    </section>
  );
}

/**
 * Distraction-free lesson frame: directory on the left (a drawer on phones),
 * the lesson in the middle, notes on the right, and Previous / Mark as complete /
 * Next pinned above the bottom navigation and the audio player.
 */
export function LessonWorkspace({ plan, day, children }: { plan: LearningPlan; day: number; children: ReactNode }) {
  const ui = useUi();
  const lp = ui.learningPlans;
  const lesson = useLesson(plan, day);
  const [drawer, setDrawer] = useState(false);
  const title = planText(ui, plan).title;
  const last = day >= plan.days;
  const planHref = `/learning-plans/${plan.slug}`;
  const nav =
    'ql-ui inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-sm font-semibold text-ink-2 hover:border-[rgb(var(--qr-gold))] sm:px-4';

  return (
    <div className="ql-shell pb-[calc(var(--qp-bottom-nav,0px)+var(--audio-bar-height,0px)+6rem)] pt-3 lg:pb-[calc(var(--audio-bar-height,0px)+6rem)]">
      {/* Phone bar */}
      <div className="sticky top-[var(--qr-top)] z-30 -mx-4 flex items-center gap-2 border-b border-line bg-[rgb(var(--c-bg))] px-4 py-2 sm:-mx-6 sm:px-6 lg:hidden">
        <Link href={planHref} aria-label={`${lp.backToPlan}: ${title}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line">
          <ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="ql-ui truncate text-sm font-semibold text-ink">{fmt(lp.lessonOf, { day, total: plan.days })}</p>
          <ProgressBar pct={lesson.p.pct} done={lesson.p.done} total={lesson.p.total} label={lp.yourProgress} />
        </div>
        <button type="button" onClick={() => setDrawer(true)} aria-haspopup="dialog" className="ql-ui inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-semibold">
          <ListChecks className="h-4 w-4" aria-hidden />
          {lp.lessonsList}
        </button>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_300px]">
        <aside aria-label={lp.lessonsList} className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100dvh-8rem)] overflow-y-auto rounded-[14px] border border-line bg-surface p-3">
            <Link href={planHref} className="ql-title block font-serif text-[15px] font-bold leading-snug text-[rgb(var(--qp-heading))] hover:underline [overflow-wrap:anywhere]">
              {title}
            </Link>
            <div className="mt-3">
              <ProgressBar pct={lesson.p.pct} done={lesson.p.done} total={lesson.p.total} label={lp.yourProgress} />
              <p className="ql-ui mt-1 text-xs text-ink-3">{fmt(lp.complete, { done: lesson.p.done, total: lesson.p.total })}</p>
            </div>
            <div className="mt-3 border-t border-line pt-3">
              <Directory plan={plan} day={day} completed={lesson.mounted ? lesson.completed : []} />
            </div>
          </div>
        </aside>

        <main id="lesson" className="min-w-0">
          <Link href={planHref} className="ql-ui hidden min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline lg:inline-flex">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
            {lp.backToPlan}
          </Link>
          <p className="ql-ui text-xs font-semibold uppercase tracking-wide text-[rgb(var(--qr-gold-text))]">{fmt(lp.lessonOf, { day, total: plan.days })}</p>
          <h1 className="ql-title mt-1 font-serif text-[26px] font-bold leading-tight text-[rgb(var(--qp-heading))] sm:text-3xl [overflow-wrap:anywhere]">
            {lessonTitle(lp, plan, day)}
          </h1>
          <p className="ql-ui mt-1 text-sm text-ink-3">{title}</p>
          <p className="ql-body ql-prose mt-3 text-ink-2">{lessonBlurb(lp, plan, day, planLessonNote(ui, plan, day))}</p>

          <div className="mt-6 space-y-6">
            {children}
            <div className="xl:hidden">
              <Notes plan={plan} day={day} />
            </div>
            {lesson.mounted && lesson.p.status === 'completed' && (
              <p role="status" className="ql-card ql-body flex items-center gap-2 p-4 text-sm font-semibold text-[var(--accent)]">
                <Check className="h-4 w-4" aria-hidden />
                {lp.planDone}
              </p>
            )}
          </div>
        </main>

        <aside aria-label={lp.notes} className="hidden xl:block">
          <div className="sticky top-24">
            <Notes plan={plan} day={day} />
          </div>
        </aside>
      </div>

      {/* Lesson navigation */}
      <nav
        aria-label={lp.lessonNav}
        className="fixed inset-x-0 z-40 border-t border-line bg-[rgb(var(--c-bg))] px-3 pb-[env(safe-area-inset-bottom)] pt-2"
        style={{ bottom: 'calc(var(--qp-bottom-nav,0px) + var(--audio-bar-height,0px))' }}
      >
        <div className="mx-auto flex max-w-[1440px] items-center gap-2 pb-2">
          {day > 1 ? (
            <Link href={`/learning-plans/${plan.slug}/${day - 1}`} rel="prev" className={nav}>
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
              <span className="hidden sm:inline">{lp.previous}</span>
              <span className="sr-only sm:hidden">{lp.previous}</span>
            </Link>
          ) : (
            <span className={cn(nav, 'pointer-events-none opacity-40')} aria-disabled="true">
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
              <span className="hidden sm:inline">{lp.previous}</span>
            </span>
          )}
          <button
            type="button"
            aria-pressed={lesson.done}
            onClick={lesson.toggle}
            className={cn(
              'ql-ui inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-[15px] font-semibold transition',
              lesson.done
                ? 'border border-[var(--accent)] bg-[rgb(var(--qr-active))] text-ink'
                : 'bg-[#06483D] text-[#FAF7F1] hover:opacity-90 dark:bg-[rgb(var(--qr-active))] dark:text-[rgb(var(--c-ink))] dark:ring-1 dark:ring-[var(--accent)]',
            )}
          >
            <Check className="h-4 w-4" aria-hidden />
            {lesson.done ? lp.markIncomplete : lp.markComplete}
          </button>
          {!last ? (
            <Link href={`/learning-plans/${plan.slug}/${day + 1}`} rel="next" className={nav}>
              <span className="hidden sm:inline">{lp.next}</span>
              <span className="sr-only sm:hidden">{lp.next}</span>
              <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
            </Link>
          ) : (
            <Link href={planHref} className={nav}>
              <span className="hidden sm:inline">{lp.backToPlan}</span>
              <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              <span className="sr-only sm:hidden">{lp.backToPlan}</span>
            </Link>
          )}
        </div>
      </nav>

      <Sheet open={drawer} onOpenChange={setDrawer}>
        <SheetContent side="left" className={cn('qp-journey qp-collection qp-learning overflow-y-auto px-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5', journeyFontVars)}>
          <SheetTitle className="font-serif text-lg font-bold text-ink">{title}</SheetTitle>
          <SheetDescription className="sr-only">{lp.lessonsList}</SheetDescription>
          <div className="mt-3">
            <Directory plan={plan} day={day} completed={lesson.mounted ? lesson.completed : []} onNavigate={() => setDrawer(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
