'use client';

import { ArrowRight, PlayCircle } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import type { LearningPlan } from '@/lib/learning-plans';
import { planText } from '@/lib/i18n/ui/plan-text';
import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { getSurahMeta } from '@/lib/surah-meta';
import { useSettingsStore } from '@/stores/settingsStore';
import { fmt } from '@/lib/i18n/format';
import { SectionHeading } from './SectionHeading';
import { LessonArt } from './Ornaments';

function Card({ plan, index }: { plan: LearningPlan; index: number }) {
  const ui = useUi();
  const mounted = useMounted();
  const done = useSettingsStore((s) => s.learningProgress[plan.slug]?.length ?? 0);
  const meta = plan.surahNumber ? getSurahMeta(plan.surahNumber) : null;
  const text = planText(ui, plan);
  return (
    <li className="qp-panel qp-card-lift relative flex gap-3 p-3">
      <LessonArt variant={index} />
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="qp-heading font-serif text-lg font-bold leading-tight">
          <Link href={`/learning-plans/${plan.slug}`} className="after:absolute after:inset-0 after:rounded-[14px]" aria-label={text.title}>
            {meta ? <span lang="en">{meta.nameSimple}</span> : text.title}
          </Link>
        </h3>
        {plan.surahNumber ? <p className="text-sm font-medium text-ink">{surahMeaning(ui, plan.surahNumber) || meta?.meaning}</p> : null}
        <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink-2">{text.summary}</p>
        <p className="mt-auto flex items-center justify-between gap-2 pt-2 text-[13px] text-ink-2">
          <span className="inline-flex items-center gap-1.5">
            <PlayCircle className="h-4 w-4 text-[var(--accent)]" aria-hidden />
            {mounted && done > 0
              ? fmt(ui.journey.planProgress, { done: Math.min(done, plan.days), total: plan.days })
              : fmt(ui.journey.planLessons, { n: plan.days })}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
            {ui.homeV3.start}
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
          </span>
        </p>
      </div>
    </li>
  );
}

export function LearningCards({ plans }: { plans: LearningPlan[] }) {
  const ui = useUi();
  const h = ui.homeV3;
  return (
    <section aria-labelledby="plans-title" className="qp-shell pt-8">
      <SectionHeading id="plans-title" title={h.learnTitle} subtitle={h.learnSub} href="/learning-plans" action={ui.journey.viewAllPlans} />
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan, i) => (
          <Card key={plan.slug} plan={plan} index={i} />
        ))}
      </ul>
    </section>
  );
}
