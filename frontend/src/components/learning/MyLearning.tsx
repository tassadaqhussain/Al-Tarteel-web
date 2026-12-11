'use client';

import { useId, useRef, useState } from 'react';
import { ArrowRight, BookmarkX } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import { planText } from '@/lib/i18n/ui/plan-text';
import { LEARNING_PLANS, type LearningPlan } from '@/lib/learning-plans';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/stores/settingsStore';
import { lessonTitle } from './labels';
import { LearningPlanCover } from './LearningPlanCover';
import { useLearningProgress } from './useLearningProgress';

type Tab = 'in-progress' | 'completed' | 'saved';

function Row({ plan, tab }: { plan: LearningPlan; tab: Tab }) {
  const ui = useUi();
  const lp = ui.learningPlans;
  const progress = useLearningProgress();
  const unsave = useSettingsStore((s) => s.toggleLearningSaved);
  const p = progress.of(plan);
  const completed = p.status === 'completed';
  const href = `/learning-plans/${plan.slug}/${completed ? 1 : p.currentDay}`;
  const label = completed ? lp.reviewPlan : p.status === 'in-progress' ? lp.continueBtn : lp.startPlan;

  return (
    <li className="ql-card flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:gap-4">
      <LearningPlanCover plan={plan} className="h-[96px] w-full shrink-0 rounded-lg sm:w-[150px]" />
      <div className="min-w-0 flex-1">
        <h3 className="ql-title font-serif text-base font-bold leading-snug text-[rgb(var(--qp-heading))] [overflow-wrap:anywhere]">
          <Link href={`/learning-plans/${plan.slug}`} className="hover:underline">
            {planText(ui, plan).title}
          </Link>
        </h3>
        {tab === 'in-progress' && <p className="ql-ui mt-0.5 text-[13px] text-ink-3">{lessonTitle(lp, plan, p.currentDay)}</p>}
        <div
          role="progressbar"
          aria-label={lp.progressLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={p.pct}
          aria-valuetext={fmt(lp.complete, { done: p.done, total: p.total })}
          className="ql-bar mt-2"
        >
          <span style={{ width: `${p.pct}%` }} />
        </div>
        <p className="ql-ui mt-1 text-xs text-ink-3">
          {fmt(lp.complete, { done: p.done, total: p.total })} · {fmt(lp.percentDone, { pct: p.pct })}
        </p>
      </div>
      <div className="flex items-center gap-2 sm:flex-col sm:items-stretch">
        <Link
          href={href}
          className="ql-ui inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#06483D] px-4 text-sm font-semibold text-[#FAF7F1] hover:opacity-90 dark:bg-[rgb(var(--qr-active))] dark:text-[rgb(var(--c-ink))] dark:ring-1 dark:ring-[var(--accent)]"
        >
          {label}
          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
        </Link>
        {tab === 'saved' && (
          <button type="button" onClick={() => unsave(plan.slug)} className="ql-ui inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium text-ink-2">
            <BookmarkX className="h-4 w-4" aria-hidden />
            {lp.removeSaved}
          </button>
        )}
      </div>
    </li>
  );
}

/** My Learning: In progress, Completed and Saved, from the one local progress store. */
export function MyLearning() {
  const ui = useUi();
  const lp = ui.learningPlans;
  const progress = useLearningProgress();
  const [tab, setTab] = useState<Tab>('in-progress');
  const base = useId();
  const refs = useRef<Record<Tab, HTMLButtonElement | null>>({ 'in-progress': null, completed: null, saved: null });

  const entries = LEARNING_PLANS.map((plan) => ({ plan, p: progress.of(plan) }));
  const groups: Record<Tab, LearningPlan[]> = {
    'in-progress': entries.filter((e) => e.p.status === 'in-progress').map((e) => e.plan),
    completed: entries.filter((e) => e.p.status === 'completed').map((e) => e.plan),
    saved: LEARNING_PLANS.filter((plan) => progress.saved.includes(plan.slug)),
  };
  const tabs: { id: Tab; label: string }[] = [
    { id: 'in-progress', label: lp.tabInProgress },
    { id: 'completed', label: lp.tabCompleted },
    { id: 'saved', label: lp.tabSaved },
  ];
  const empty: Record<Tab, { title: string; hint: string }> = {
    'in-progress': { title: lp.emptyInProgress, hint: lp.emptyInProgressHint },
    completed: { title: lp.emptyCompleted, hint: lp.emptyCompletedHint },
    saved: { title: lp.emptySaved, hint: lp.emptySavedHint },
  };

  const onKey = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
    const next = tabs[(index + step * dir + tabs.length) % tabs.length].id;
    setTab(next);
    refs.current[next]?.focus();
  };

  return (
    <div className="ql-shell pt-5">
      <div role="tablist" aria-label={lp.myLearning} className="ql-scroll">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            role="tab"
            id={`${base}-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`${base}-panel`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onKey(e, i)}
            className="ql-chip ql-ui"
            data-selected={tab === t.id}
            style={tab === t.id ? { background: 'var(--ql-sel-bg, #06483D)', color: '#FAF7F1', borderColor: '#06483D' } : undefined}
          >
            {t.label}
            <span className="ms-2 tabular-nums opacity-80">{progress.mounted ? groups[t.id].length : 0}</span>
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-${tab}`} className="mt-4">
        {!progress.mounted ? (
          <ul className="space-y-3" aria-hidden>
            {[0, 1].map((i) => (
              <li key={i} className="ql-card h-[120px] animate-pulse bg-[rgb(var(--c-surface-2))]" />
            ))}
          </ul>
        ) : groups[tab].length === 0 ? (
          <div className="ql-card flex flex-col items-center gap-2 px-6 py-12 text-center">
            <p className="ql-title font-serif text-lg font-bold text-[rgb(var(--qp-heading))]">{empty[tab].title}</p>
            <p className="ql-body max-w-md text-sm text-ink-3">{empty[tab].hint}</p>
            <Link href="/learning-plans" className={cn('ql-ui mt-2 inline-flex min-h-11 items-center rounded-lg bg-[#06483D] px-4 text-sm font-semibold text-[#FAF7F1] hover:opacity-90 dark:bg-[rgb(var(--qr-active))] dark:text-[rgb(var(--c-ink))]')}>
              {lp.browsePlans}
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {groups[tab].map((plan) => (
              <Row key={plan.slug} plan={plan} tab={tab} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
