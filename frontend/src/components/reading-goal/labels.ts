import type { UiDict } from '@/lib/i18n/ui/en';
import type { PlanDraft } from './plan';

export function planName(rj: UiDict['readingJourney'], id: PlanDraft['id']) {
  return { 'minutes-10': rj.planHabit, 'days-30': rj.plan30, year: rj.planYear, custom: rj.planCustom }[id].title;
}

export function unitLabel(rj: UiDict['readingJourney'], unit: PlanDraft['unit']) {
  return unit === 'minutes' ? rj.unitShortMinutes : unit === 'pages' ? rj.unitShortPages : rj.unitShortAyahs;
}

export function timeLabel(rj: UiDict['readingJourney'], t: PlanDraft['time'], custom: string) {
  const map = {
    fajr: rj.timeFajr,
    day: rj.timeDay,
    maghrib: rj.timeMaghrib,
    sleep: rj.timeSleep,
    custom: `${rj.timeCustom} · ${custom}`,
    anytime: rj.timeAnytime,
  };
  return map[t];
}
