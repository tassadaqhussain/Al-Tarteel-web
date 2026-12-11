'use client';

import { ArrowRight } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import { planText } from '@/lib/i18n/ui/plan-text';
import { LEARNING_PLANS } from '@/lib/learning-plans';
import { lessonTitle } from './labels';
import { LearningPlanCover } from './LearningPlanCover';
import { useLearningProgress } from './useLearningProgress';

/** Plans the learner has started and not finished. Renders nothing when there are none. */
export function ContinueLearning({ limit = 3 }: { limit?: number }) {
  const ui = useUi();
  const lp = ui.learningPlans;
  const progress = useLearningProgress();
  if (!progress.mounted) return null;

  const active = LEARNING_PLANS.map((plan) => ({ plan, p: progress.of(plan) }))
    .filter(({ p }) => p.status === 'in-progress')
    .slice(0, limit);
  if (active.length === 0) return null;

  return (
    <section aria-labelledby="continue-title" className="ql-shell pt-6">
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 id="continue-title" className="ql-title font-serif text-xl font-bold text-[rgb(var(--qp-heading))]">
          {lp.continueTitle}
        </h2>
        <Link href="/learning-plans/my-learning" className="ql-ui inline-flex min-h-11 items-center text-sm font-semibold text-[var(--accent)] hover:underline">
          {lp.myLearning}
        </Link>
      </div>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {active.map(({ plan, p }) => (
          <li key={plan.slug} className="ql-card flex gap-3 p-3">
            <LearningPlanCover plan={plan} className="hidden h-[84px] w-[110px] shrink-0 rounded-lg sm:block" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="min-w-0">
                <h3 className="ql-title line-clamp-2 font-serif text-[15px] font-bold leading-snug text-[rgb(var(--qp-heading))]">{planText(ui, plan).title}</h3>
                <p className="ql-ui mt-0.5 text-[13px] text-ink-3">{lessonTitle(lp, plan, p.currentDay)}</p>
              </div>
              <div
                role="progressbar"
                aria-label={lp.progressLabel}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={p.pct}
                aria-valuetext={fmt(lp.complete, { done: p.done, total: p.total })}
                className="ql-bar"
              >
                <span style={{ width: `${p.pct}%` }} />
              </div>
              <div className="flex items-center justify-between gap-2">
                <p className="ql-ui text-xs text-ink-3">
                  {fmt(lp.complete, { done: p.done, total: p.total })} · {fmt(lp.percentDone, { pct: p.pct })}
                </p>
                <Link
                  href={`/learning-plans/${plan.slug}/${p.currentDay}`}
                  className="ql-ui inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#06483D] px-3.5 text-sm font-semibold text-[#FAF7F1] hover:opacity-90 dark:bg-[rgb(var(--qr-active))] dark:text-[rgb(var(--c-ink))]"
                >
                  {lp.continueBtn}
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
