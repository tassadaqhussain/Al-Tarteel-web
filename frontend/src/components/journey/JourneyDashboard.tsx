import { ContinueReadingCard } from './ContinueReadingCard';
import { QuranJourneyTimeline } from './QuranJourneyTimeline';
import { DailyGoalCard } from './DailyGoalCard';
import { YearlyReadingProgress } from './YearlyReadingProgress';
import { MobileQuickActions } from './MobileHome';

/**
 * Asymmetric three-column journey dashboard: continue reading | reading journey |
 * daily goal + Quran in a Year. On phones the order is continue, quick actions, goal, journey.
 */
export function JourneyDashboard() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-6">
      <div className="order-1 lg:order-none">
        <ContinueReadingCard className="h-full" />
      </div>
      <div className="order-2 lg:hidden">
        <MobileQuickActions />
      </div>
      <div className="order-4 lg:order-none">
        <QuranJourneyTimeline className="h-full" />
      </div>
      <div className="order-3 grid gap-4 lg:order-none lg:grid-rows-[auto_1fr] lg:gap-6">
        <DailyGoalCard />
        <YearlyReadingProgress />
      </div>
    </div>
  );
}
