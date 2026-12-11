'use client';

import { ArrowRight, Check } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import { planText } from '@/lib/i18n/ui/plan-text';
import { planCategories } from '@/lib/learning/catalog';
import type { LearningPlan } from '@/lib/learning-plans';
import { categoryLabel } from './labels';
import { LearningPlanCover } from './LearningPlanCover';
import { useLearningProgress } from './useLearningProgress';

/**
 * One plan. The whole card is a single link (the title's link is stretched over
 * it), so there are no nested links or buttons.
 */
export function LearningPlanCard({ plan, priority = false }: { plan: LearningPlan; priority?: boolean }) {
  const ui = useUi();
  const lp = ui.learningPlans;
  const text = planText(ui, plan);
  const p = useLearningProgress().of(plan);
  const category = planCategories(plan)[0];

  return (
    <article className="ql-card ql-card-link group relative flex h-full flex-col overflow-hidden shadow-[0_1px_2px_rgb(16_40_63/0.05)] transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--accent)]">
      <div className="relative h-[132px] sm:h-[140px]">
        <LearningPlanCover plan={plan} priority={priority} className="h-full w-full" />
        {plan.featured && (
          <span className="ql-ui absolute start-3 top-3 rounded-md bg-[rgb(var(--qc-soft-gold))] px-2 py-0.5 text-[11px] font-semibold text-[rgb(var(--qr-gold-text))] ring-1 ring-[rgb(var(--qr-gold)/0.5)]">
            {lp.featured}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        {category && <p className="ql-ui text-xs font-semibold uppercase tracking-wide text-[rgb(var(--qr-gold-text))]">{categoryLabel(lp, category)}</p>}
        <h3 className="ql-title font-serif text-lg font-bold leading-snug text-[rgb(var(--qp-heading))] [overflow-wrap:anywhere]">
          <Link
            href={`/learning-plans/${plan.slug}`}
            className="outline-none after:absolute after:inset-0 after:content-['']"
          >
            {text.title}
          </Link>
        </h3>
        <p className="ql-body line-clamp-3 text-sm leading-6 text-ink-3">{text.summary}</p>

        <div className="mt-auto space-y-3 pt-1">
          {p.pct > 0 && (
            <div>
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
            </div>
          )}
          <div className="flex items-center justify-between gap-3">
            <p className="ql-ui flex flex-wrap items-center gap-x-2 text-[13px] text-ink-3">
              <span>{fmt(ui.common.days, { n: plan.days })}</span>
              <span aria-hidden>·</span>
              <span>{fmt(lp.lessons, { n: plan.days })}</span>
              {p.status === 'completed' ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
                  <Check className="h-3.5 w-3.5" aria-hidden />
                  {lp.progressDone}
                </span>
              ) : p.pct > 0 ? (
                <span className="font-semibold text-[var(--accent)]">{fmt(lp.complete, { done: p.done, total: p.total })}</span>
              ) : null}
            </p>
            <span className="ql-go" aria-hidden>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
