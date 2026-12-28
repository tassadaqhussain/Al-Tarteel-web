'use client';

import { BookOpen, ChevronRight, GraduationCap, Lightbulb, Sprout } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import type { LearningPlan } from '@/lib/learning-plans';
import { planText } from '@/lib/i18n/ui/plan-text';
import { getSurahMeta } from '@/lib/surah-meta';
import { useSettingsStore } from '@/stores/settingsStore';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { ColumnHeading } from './ColumnHeading';

const ICONS = [BookOpen, Lightbulb, Sprout];

function LearningPlanListItem({ plan, index }: { plan: LearningPlan; index: number }) {
  const ui = useUi();
  const mounted = useMounted();
  const done = useSettingsStore((s) => s.learningProgress[plan.slug]?.length ?? 0);
  const Icon = ICONS[index % ICONS.length];
  const title = planText(ui, plan).title;
  return (
    <li className="flex flex-1">
      <Link href={`/learning-plans/${plan.slug}`} className="qp-row flex min-h-[84px] w-full items-center gap-3 px-4 py-3">
        <span className="qp-icon-coral h-11 w-11">
          <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="qp-heading line-clamp-2 text-sm font-semibold leading-snug">{title}</span>
          <span className="mt-0.5 block text-xs text-ink-muted">
            {fmt(ui.journey.planLessons, { n: plan.days })}
            {plan.surahNumber ? <span lang="en"> · {getSurahMeta(plan.surahNumber).nameSimple}</span> : null}
          </span>
          {mounted && done > 0 ? (
            <span className="block text-xs font-medium text-[var(--accent)]">
              {fmt(ui.journey.planProgress, { done: Math.min(done, plan.days), total: plan.days })}
            </span>
          ) : null}
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-ink-faint rtl:rotate-180" aria-hidden />
      </Link>
    </li>
  );
}

export function LearningPlansPreview({ plans, className }: { plans: LearningPlan[]; className?: string }) {
  const j = useUi().journey;
  return (
    <section aria-labelledby="plans-title" className={cn('qp-panel flex min-w-0 flex-col overflow-hidden', className)}>
      <ColumnHeading
        id="plans-title"
        title={j.plansTitle}
        icon={<GraduationCap className="h-[18px] w-[18px]" aria-hidden />}
        href="/learning-plans"
        action={j.viewAllPlans}
      />
      <ul className="grid flex-1 divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0 md:rtl:divide-x-reverse">
        {plans.map((plan, i) => (
          <LearningPlanListItem key={plan.slug} plan={plan} index={i} />
        ))}
      </ul>
    </section>
  );
}
