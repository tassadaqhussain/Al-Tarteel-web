import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { ContinueLearning } from '@/components/learning/ContinueLearning';
import { LearningHero } from '@/components/learning/LearningHero';
import { LearningPlansBrowser } from '@/components/learning/LearningPlansBrowser';
import { LearningPlanCard } from '@/components/learning/LearningPlanCard';
import { LearningSurface } from '@/components/learning/LearningSurface';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { hasListingFilters, parsePlanQuery, planQueryString, runPlanQuery } from '@/lib/learning/catalog';
import { LEARNING_PLANS } from '@/lib/learning-plans';
import { getUi } from '@/lib/i18n/ui/server';
import { planText } from '@/lib/i18n/ui/plan-text';
import { absoluteUrl, buildPageMetadata } from '@/lib/seo';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const toParams = (sp: Record<string, string | string[] | undefined>) => ({
  get: (name: string) => {
    const v = sp[name];
    return Array.isArray(v) ? (v[0] ?? null) : (v ?? null);
  },
});

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const query = parsePlanQuery(toParams(await searchParams));
  const base = buildPageMetadata({
    title: 'Quran Learning Plans | QuranPilot',
    description:
      'Free guided Quran learning plans — short daily lessons to understand surahs, deepen reflection, and stay consistent with the Holy Quran.',
    // Filtered or sorted views are the same plans in another order: canonical stays the main page.
    path: hasListingFilters(query) || query.page === 1 ? '/learning-plans' : `/learning-plans${planQueryString({ ...query })}`,
    keywords: ['Quran learning', 'Quran study plan', 'learn Al-Fatihah', 'Islamic education'],
    noIndex: hasListingFilters(query),
  });
  return base;
}

export default async function LearningPlansPage({ searchParams }: Props) {
  const query = parsePlanQuery(toParams(await searchParams));
  const { ui } = await getUi();
  const lp = ui.learningPlans;
  // Server-side render of the requested page so every plan link is in the HTML.
  const initial = runPlanQuery(LEARNING_PLANS, query, { titleOf: (plan) => planText(ui, plan) });

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: lp.title,
    numberOfItems: LEARNING_PLANS.length,
    itemListElement: LEARNING_PLANS.map((plan, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: absoluteUrl(`/learning-plans/${plan.slug}`),
      name: plan.title,
    })),
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />
      <JsonLd data={itemList} />
      <LearningSurface className="flex-1">
        <main className="pb-[calc(var(--qp-bottom-nav,0px)+var(--audio-bar-height,0px)+2rem)]">
          <div className="ql-shell pt-4">
            <Breadcrumbs
              items={[
                { name: ui.common.home, path: '/' },
                { name: lp.breadcrumb, path: '/learning-plans' },
              ]}
              className="mb-0"
            />
          </div>
          <LearningHero label={ui.journey.navLearn} title={lp.title} intro={lp.intro} />
          <ContinueLearning />
          <Suspense
            fallback={
              <div className="ql-shell pt-5">
                <h2 className="sr-only">{lp.allPlans}</h2>
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                  {initial.items.map((plan) => (
                    <li key={plan.slug}>
                      <LearningPlanCard plan={plan} />
                    </li>
                  ))}
                </ul>
              </div>
            }
          >
            <LearningPlansBrowser />
          </Suspense>
        </main>
      </LearningSurface>
      <SiteFooter />
      <MobileBottomNavigation />
    </div>
  );
}
