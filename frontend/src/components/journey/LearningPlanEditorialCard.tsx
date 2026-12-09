'use client';

import Link from '@/components/i18n/LocaleLink';
import { ArrowRight } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { planText } from '@/lib/i18n/ui/plan-text';
import { getSurahArabicName } from '@/lib/surah-meta';
import type { LearningPlan } from '@/lib/learning-plans';
import { useSettingsStore } from '@/stores/settingsStore';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { IslamicPattern } from './IslamicPattern';
import { useMounted } from './useJourney';

/** Three distinct cover treatments, all from the brand palette. */
const COVERS = [
  { bg: 'bg-[#064536]', ink: 'text-[#F8F5EE]', pattern: 'text-[#D8C49A]' },
  { bg: 'bg-[#E5EDE5] dark:bg-[#20352C]', ink: 'text-[#064536] dark:text-[#F4F0E7]', pattern: 'text-[#075C46] dark:text-[#C7AB72]' },
  { bg: 'bg-[#F0E9DB] dark:bg-[#182923]', ink: 'text-[#82682E] dark:text-[#C7AB72]', pattern: 'text-[#B29454]' },
] as const;

export function LearningPlanEditorialCard({ plan, index }: { plan: LearningPlan; index: number }) {
  const ui = useUi();
  const j = ui.journey;
  const mounted = useMounted();
  const doneDays = useSettingsStore((s) => s.learningProgress[plan.slug]?.length ?? 0);
  const cover = COVERS[index % COVERS.length];
  const text = planText(ui, plan);
  const arabic = plan.surahNumber ? getSurahArabicName(plan.surahNumber) : 'القرآن';
  const done = mounted ? Math.min(doneDays, plan.days) : 0;
  const pct = Math.round((done / Math.max(1, plan.days)) * 100);

  return (
    <article className="qp-card group relative flex overflow-hidden transition hover:border-[rgb(var(--c-gold))]/60">
      <div className={cn('relative flex w-28 shrink-0 items-center justify-center overflow-hidden sm:w-32', cover.bg)}>
        <IslamicPattern className={cn('opacity-25', cover.pattern)} size={40} />
        <span className={cn('relative font-arabic text-2xl leading-none [writing-mode:horizontal-tb]', cover.ink)} dir="rtl" lang="ar">
          {arabic}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <p className="qp-eyebrow">{fmt(ui.common.dayPlan, { n: plan.days })}</p>
        <h3 className="mt-1 font-serif text-base font-bold leading-snug text-ink sm:text-lg">
          <Link
            href={`/learning-plans/${plan.slug}`}
            className="after:absolute after:inset-0 group-hover:text-[var(--accent)]"
          >
            {text.title}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted sm:text-sm">{text.summary}</p>
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
            <span>{fmt(j.planLessons, { n: plan.days })}</span>
            <span aria-live="off">
              {done > 0 ? fmt(j.planProgress, { done, total: plan.days }) : j.planNotStarted}
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-label={text.title}
            className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-line"
          >
            <div className="qp-gold-bar h-full rounded-full" style={{ width: `${pct}%` }} />
          </div>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)]">
            {done > 0 ? j.planContinue : j.planStart}
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
          </span>
        </div>
      </div>
    </article>
  );
}
