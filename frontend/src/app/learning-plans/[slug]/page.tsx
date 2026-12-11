import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BookOpen, ChevronRight } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { DailyAyahSubscribeCard } from '@/components/lead/DailyAyahSubscribe';
import { categoryLabel, lessonBlurb, lessonTitle } from '@/components/learning/labels';
import { LearningPlanCard } from '@/components/learning/LearningPlanCard';
import { LearningPlanCover } from '@/components/learning/LearningPlanCover';
import { LearningSurface } from '@/components/learning/LearningSurface';
import { LessonStatus, PlanPanel, PlanStickyBar } from '@/components/learning/PlanPanel';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { fmt } from '@/lib/i18n/format';
import { planLessonNote, planText } from '@/lib/i18n/ui/plan-text';
import { getUi } from '@/lib/i18n/ui/server';
import { planCategories } from '@/lib/learning/catalog';
import { LEARNING_PLANS, getLearningPlan, getPlanHref } from '@/lib/learning-plans';
import { buildPageMetadata, learningPlanJsonLd } from '@/lib/seo';
import { getSurahMeta, getSurahPath } from '@/lib/surah-meta';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return LEARNING_PLANS.map((plan) => ({ slug: plan.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const plan = getLearningPlan(slug);
  if (!plan) return { title: 'Learning Plan | QuranPilot' };
  return buildPageMetadata({
    title: `${plan.title} – Quran Learning Plan | QuranPilot`,
    description: plan.summary,
    path: `/learning-plans/${plan.slug}`,
    keywords: [plan.title, 'Quran learning plan', 'Quran study schedule', 'Islamic learning'],
    type: 'article',
  });
}

export default async function LearningPlanDetailPage({ params }: Props) {
  const { slug } = await params;
  const plan = getLearningPlan(slug);
  if (!plan) notFound();

  const { ui } = await getUi();
  const lp = ui.learningPlans;
  const pt = planText(ui, plan);
  const surah = plan.surahNumber ? getSurahMeta(plan.surahNumber) : null;
  const categories = planCategories(plan);

  // Related: plans on the same surah first, then plans that share a topic.
  const related = LEARNING_PLANS.filter((p) => p.slug !== plan.slug)
    .map((p) => ({
      p,
      score: (plan.surahNumber && p.surahNumber === plan.surahNumber ? 2 : 0) + planCategories(p).filter((c) => categories.includes(c) && c !== 'surah').length,
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.p);

  const days = Array.from({ length: plan.days }, (_, i) => i + 1);

  return (
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />
      <JsonLd data={learningPlanJsonLd({ title: plan.title, summary: plan.summary, slug: plan.slug, days: plan.days })} />
      <LearningSurface className="flex-1">
        <main className="ql-shell pb-[calc(var(--qp-bottom-nav,0px)+var(--audio-bar-height,0px)+5.5rem)] pt-4 lg:pb-12">
          <Breadcrumbs
            items={[
              { name: ui.common.home, path: '/' },
              { name: lp.breadcrumb, path: '/learning-plans' },
              { name: pt.title, path: `/learning-plans/${plan.slug}` },
            ]}
          />

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
            <div className="min-w-0">
              <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
                <LearningPlanCover
                  plan={plan}
                  priority
                  className="aspect-[400/150] w-full shrink-0 rounded-[14px] border border-line sm:w-[340px]"
                  sizes="(min-width: 640px) 340px, 100vw"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {categories.map((c) => (
                      <Link key={c} href={`/learning-plans?cat=${c}`} className="ql-ui inline-flex min-h-8 items-center rounded-full border border-line px-3 text-xs font-semibold text-[rgb(var(--qr-gold-text))] hover:border-[rgb(var(--qr-gold))]">
                        {categoryLabel(lp, c)}
                      </Link>
                    ))}
                    {plan.featured && <span className="ql-ui rounded-md bg-[rgb(var(--qc-soft-gold))] px-2 py-0.5 text-xs font-semibold text-[rgb(var(--qr-gold-text))]">{lp.featured}</span>}
                  </div>
                  <h1 className="ql-title mt-3 font-serif text-[26px] font-bold leading-tight text-[rgb(var(--qp-heading))] sm:text-[32px] [overflow-wrap:anywhere]">{pt.title}</h1>
                  <p className="ql-body ql-prose mt-3 text-ink-2">{pt.summary}</p>
                </div>
              </header>

              <section aria-labelledby="reading-title" className="mt-6">
                <h2 id="reading-title" className="sr-only">{lp.overview}</h2>
                <div className="flex flex-wrap gap-2">
                  <Link href={getPlanHref(plan)} className="ql-ui inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-[rgb(var(--qr-gold))]">
                    <BookOpen className="h-4 w-4" aria-hidden />
                    {surah ? fmt(lp.readSurah, { name: surah.nameSimple }) : lp.openRelated}
                  </Link>
                  {surah && (
                    <Link href={getSurahPath(plan.surahNumber!)} className="ql-ui inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-sm font-medium text-ink-2 hover:border-[rgb(var(--qr-gold))]">
                      {fmt(lp.fullReader, { name: surah.nameArabic })}
                    </Link>
                  )}
                </div>
              </section>

              <section aria-labelledby="curriculum-title" className="mt-8">
                <h2 id="curriculum-title" className="ql-title font-serif text-xl font-bold text-[rgb(var(--qp-heading))]">{lp.curriculum}</h2>
                <ol className="mt-3 divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
                  {days.map((day) => (
                    <li key={day}>
                      <Link
                        href={`/learning-plans/${plan.slug}/${day}`}
                        className="group flex min-h-[64px] items-center gap-3 px-4 py-3 hover:bg-[rgb(var(--qr-active))] sm:gap-4 sm:px-5"
                      >
                        <span className="ql-ui flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[rgb(var(--qr-gold)/0.7)] bg-[rgb(var(--qc-soft-gold))] text-sm font-semibold tabular-nums text-ink">
                          {day}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="ql-title block font-semibold text-ink [overflow-wrap:anywhere]">{lessonTitle(lp, plan, day)}</span>
                          <span className="ql-ui block text-[13px] text-ink-3">{lessonBlurb(lp, plan, day, planLessonNote(ui, plan, day))}</span>
                        </span>
                        <LessonStatus slug={plan.slug} days={plan.days} day={day} />
                        <span className="ql-ui hidden items-center gap-1 text-sm font-semibold text-[var(--accent)] sm:inline-flex">
                          {lp.open}
                          <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <div className="min-w-0">
              <PlanPanel plan={plan} />
            </div>
          </div>

          {related.length > 0 && (
            <section aria-labelledby="related-title" className="mt-10">
              <h2 id="related-title" className="ql-title font-serif text-xl font-bold text-[rgb(var(--qp-heading))]">{lp.related}</h2>
              <ul className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((p) => (
                  <li key={p.slug}>
                    <LearningPlanCard plan={p} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-10">
            <DailyAyahSubscribeCard source="learning_plan" />
          </div>
        </main>
        <PlanStickyBar plan={plan} />
      </LearningSurface>
      <SiteFooter />
      <MobileBottomNavigation />
    </div>
  );
}
