import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { LearningHero } from '@/components/learning/LearningHero';
import { LearningSurface } from '@/components/learning/LearningSurface';
import { MyLearning } from '@/components/learning/MyLearning';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { getUi } from '@/lib/i18n/ui/server';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'My Learning | QuranPilot',
  description: 'Your Quran learning plans: in progress, completed and saved.',
  path: '/learning-plans/my-learning',
  // Personal progress: never indexed.
  noIndex: true,
});

export default async function MyLearningPage() {
  const { ui } = await getUi();
  const lp = ui.learningPlans;
  return (
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />
      <LearningSurface className="flex-1">
        <main className="pb-[calc(var(--qp-bottom-nav,0px)+var(--audio-bar-height,0px)+2rem)]">
          <div className="ql-shell pt-4">
            <Breadcrumbs
              withJsonLd={false}
              items={[
                { name: ui.common.home, path: '/' },
                { name: lp.breadcrumb, path: '/learning-plans' },
                { name: lp.myLearning, path: '/learning-plans/my-learning' },
              ]}
              className="mb-0"
            />
          </div>
          <LearningHero label={lp.breadcrumb} title={lp.myLearning} intro={lp.deviceNote} />
          <MyLearning />
        </main>
      </LearningSurface>
      <SiteFooter />
      <MobileBottomNavigation />
    </div>
  );
}
