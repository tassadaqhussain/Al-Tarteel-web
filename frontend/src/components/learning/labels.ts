import type { UiDict } from '@/lib/i18n/ui/en';
import { fmt } from '@/lib/i18n/format';
import type { CategoryId, DurationId, SortId, StatusId } from '@/lib/learning/catalog';
import type { LearningPlan } from '@/lib/learning-plans';
import { getSurahMeta } from '@/lib/surah-meta';

type Lp = UiDict['learningPlans'];

export function categoryLabel(lp: Lp, id: CategoryId): string {
  const map: Record<CategoryId, string> = {
    understanding: lp.catUnderstanding,
    surah: lp.catSurah,
    memorization: lp.catMemorization,
    spiritual: lp.catSpiritual,
    faith: lp.catFaith,
    character: lp.catCharacter,
    family: lp.catFamily,
    ramadan: lp.catRamadan,
    children: lp.catChildren,
  };
  return map[id];
}

export const sortLabel = (lp: Lp, id: SortId) =>
  ({ recommended: lp.sortRecommended, shortest: lp.sortShortest, longest: lp.sortLongest, alphabetical: lp.sortAlpha })[id];

export const statusLabel = (lp: Lp, id: StatusId) =>
  ({ 'not-started': lp.progressNotStarted, 'in-progress': lp.progressInProgress, completed: lp.progressDone })[id];

export function durationLabel(lp: Lp, id: DurationId): string {
  if (id === '30+') return fmt(lp.daysRange, { range: '30+' });
  return fmt(lp.daysRange, { range: id.replace('-', '–') });
}

/** Title of one lesson. Only Al-Fatihah's seven-day plan has a verse per day. */
export function lessonTitle(lp: Lp, plan: LearningPlan, day: number): string {
  if (plan.surahs) {
    const s = getSurahMeta(plan.surahs[day - 1]);
    return `${fmt(lp.dayN, { n: day })} · ${s.nameSimple}`;
  }
  if (plan.versePerDay && plan.surahNumber) {
    return fmt(lp.verseOf, { n: day, name: getSurahMeta(plan.surahNumber).nameSimple });
  }
  return fmt(lp.dayN, { n: day });
}

/** One-line description of a lesson, from the existing lesson wording. */
export function lessonBlurb(lp: Lp, plan: LearningPlan, day: number, note?: string): string {
  if (note) return note;
  return plan.surahNumber
    ? fmt(lp.reflectLesson, { surah: plan.surahNumber, day, total: plan.days })
    : fmt(lp.studyLesson, { day, total: plan.days });
}
