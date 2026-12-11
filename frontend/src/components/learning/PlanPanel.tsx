'use client';

import { Bookmark, BookmarkCheck, CalendarDays, Layers, Tag } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import { trackStartPlan } from '@/lib/analytics';
import { planCategories, planProgress } from '@/lib/learning/catalog';
import type { LearningPlan } from '@/lib/learning-plans';
import { useSettingsStore } from '@/stores/settingsStore';
import { categoryLabel, statusLabel } from './labels';
import { useLearningProgress } from './useLearningProgress';

function useActions(plan: LearningPlan) {
  const ui = useUi();
  const lp = ui.learningPlans;
  const progress = useLearningProgress();
  const p = progress.of(plan);
  const saved = progress.saved.includes(plan.slug);
  const toggleSaved = useSettingsStore((s) => s.toggleLearningSaved);
  const label = p.status === 'completed' ? lp.reviewPlan : p.status === 'in-progress' ? lp.continueBtn : lp.startPlan;
  const day = p.status === 'completed' ? 1 : p.currentDay;
  return { ui, lp, p, saved, toggleSaved, label, href: `/learning-plans/${plan.slug}/${day}`, onStart: () => p.status === 'not-started' && trackStartPlan(plan.slug, plan.title) };
}

const primary =
  'ql-ui inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#06483D] px-5 text-[15px] font-semibold text-[#FAF7F1] transition hover:opacity-90 dark:bg-[rgb(var(--qr-active))] dark:text-[rgb(var(--c-ink))] dark:ring-1 dark:ring-[var(--accent)]';

/** Sticky details panel: duration, lessons, topic, real progress and the Start / Continue action. */
export function PlanPanel({ plan }: { plan: LearningPlan }) {
  const { ui, lp, p, saved, toggleSaved, label, href, onStart } = useActions(plan);
  const category = planCategories(plan)[0];

  return (
    <aside aria-label={lp.planDetails} className="ql-card p-5 lg:sticky lg:top-24">
      <dl className="space-y-3 text-sm">
        <div className="flex items-center gap-3">
          <CalendarDays className="h-4 w-4 shrink-0 text-[rgb(var(--qr-gold-text))]" aria-hidden />
          <dt className="ql-ui text-ink-3">{lp.factsDuration}</dt>
          <dd className="ql-ui ms-auto font-semibold text-ink">{fmt(ui.common.days, { n: plan.days })}</dd>
        </div>
        <div className="flex items-center gap-3">
          <Layers className="h-4 w-4 shrink-0 text-[rgb(var(--qr-gold-text))]" aria-hidden />
          <dt className="ql-ui text-ink-3">{lp.factsLessons}</dt>
          <dd className="ql-ui ms-auto font-semibold text-ink">{plan.days}</dd>
        </div>
        {category && (
          <div className="flex items-center gap-3">
            <Tag className="h-4 w-4 shrink-0 text-[rgb(var(--qr-gold-text))]" aria-hidden />
            <dt className="ql-ui text-ink-3">{lp.factsTopic}</dt>
            <dd className="ql-ui ms-auto text-end font-semibold text-ink">{categoryLabel(lp, category)}</dd>
          </div>
        )}
      </dl>

      <div className="mt-5 border-t border-line pt-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="ql-ui text-sm font-semibold text-ink">{lp.yourProgress}</h2>
          <span className="ql-ui text-xs font-semibold text-[var(--accent)]">{statusLabel(lp, p.status)}</span>
        </div>
        <div
          role="progressbar"
          aria-label={lp.yourProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={p.pct}
          aria-valuetext={fmt(lp.complete, { done: p.done, total: p.total })}
          className="ql-bar mt-2"
        >
          <span style={{ width: `${p.pct}%` }} />
        </div>
        <p className="ql-ui mt-1.5 text-xs text-ink-3">
          {fmt(lp.complete, { done: p.done, total: p.total })} · {fmt(lp.percentDone, { pct: p.pct })}
        </p>
      </div>

      <div className="mt-5 hidden space-y-2 lg:block">
        <Link href={href} onClick={onStart} className={primary}>
          {label}
        </Link>
        <button
          type="button"
          aria-pressed={saved}
          onClick={() => toggleSaved(plan.slug)}
          className="ql-ui inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-line text-sm font-semibold text-ink-2 hover:border-[rgb(var(--qr-gold))]"
        >
          {saved ? <BookmarkCheck className="h-4 w-4" aria-hidden /> : <Bookmark className="h-4 w-4" aria-hidden />}
          {saved ? lp.savedPlan : lp.savePlan}
        </button>
      </div>
    </aside>
  );
}

/** Phones: the Start / Continue action stays pinned above the bottom navigation. */
export function PlanStickyBar({ plan }: { plan: LearningPlan }) {
  const { lp, saved, toggleSaved, label, href, onStart } = useActions(plan);
  return (
    <div className="fixed inset-x-0 z-40 flex gap-2 border-t border-line bg-[rgb(var(--c-bg))] px-3 py-2 lg:hidden" style={{ bottom: 'calc(var(--qp-bottom-nav,0px) + var(--audio-bar-height,0px))' }}>
      <button
        type="button"
        aria-pressed={saved}
        aria-label={saved ? lp.savedPlan : lp.savePlan}
        onClick={() => toggleSaved(plan.slug)}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-line text-ink-2"
      >
        {saved ? <BookmarkCheck className="h-5 w-5" aria-hidden /> : <Bookmark className="h-5 w-5" aria-hidden />}
      </button>
      <Link href={href} onClick={onStart} className={primary}>
        {label}
      </Link>
    </div>
  );
}

/** Completion mark for one curriculum row; empty until the stored progress has loaded. */
export function LessonStatus({ slug, days, day }: { slug: string; days: number; day: number }) {
  const lp = useUi().learningPlans;
  const progress = useLearningProgress();
  const done = progress.progress[slug]?.includes(day) ?? false;
  const p = planProgress({ slug, days }, progress.progress, progress.last);
  const current = !done && p.currentDay === day && p.status === 'in-progress';
  if (!progress.mounted) return null;
  if (done) return <span className="ql-ui inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">✓ {lp.progressDone}</span>;
  if (current) return <span className="ql-ui text-xs font-semibold text-[rgb(var(--qr-gold-text))]">{lp.current}</span>;
  return null;
}
