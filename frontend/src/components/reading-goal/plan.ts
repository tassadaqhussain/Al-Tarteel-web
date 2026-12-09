import type { DailyGoalType } from '@/lib/daily-motivation/messages';
import type { PlanTime, PlanUnit, ReadingGoalId, ReadingPlanDetails } from '@/stores/settingsStore';

/** Verified Quran totals: 6,236 Ayahs, 604 Madinah Mushaf pages, 30 Juz. */
export const TOTAL_AYAHS = 6236;
export const TOTAL_PAGES = 604;
export const AYAHS_PER_JUZ = Math.ceil(TOTAL_AYAHS / 30);
export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export const LIMITS: Record<PlanUnit, { min: number; max: number }> = {
  minutes: { min: 1, max: 240 },
  ayahs: { min: 1, max: 1000 },
  pages: { min: 1, max: 60 },
};

export type PlanDraft = {
  id: ReadingGoalId;
  unit: PlanUnit;
  amount: number;
  days: number[];
  time: PlanTime;
  customTime: string;
  targetDate: string;
  reminder: boolean;
};

export function presetDraft(id: ReadingGoalId, base?: Partial<PlanDraft>): PlanDraft {
  const common = {
    days: base?.days ?? ALL_DAYS,
    time: base?.time ?? 'anytime',
    customTime: base?.customTime ?? '07:00',
    targetDate: '',
    reminder: base?.reminder ?? false,
  } as const;
  if (id === 'minutes-10') return { id, unit: 'minutes', amount: 10, ...common };
  if (id === 'days-30') return { id, unit: 'ayahs', amount: AYAHS_PER_JUZ, ...common, days: ALL_DAYS };
  if (id === 'year') return { id, unit: 'ayahs', amount: 0, ...common };
  return {
    id,
    unit: base?.unit ?? 'ayahs',
    amount: base?.amount ?? 10,
    ...common,
    targetDate: base?.targetDate ?? '',
  };
}

export function draftFromPlan(id: ReadingGoalId, plan?: ReadingPlanDetails): PlanDraft {
  const d = presetDraft(id, {
    days: plan?.days,
    time: plan?.time,
    customTime: plan?.customTime,
    unit: plan?.unit,
    amount: plan?.amount,
    targetDate: plan?.targetDate,
  });
  if (id === 'custom' && plan?.amount) return { ...d, amount: plan.amount, unit: plan.unit ?? d.unit, targetDate: plan.targetDate ?? '' };
  return d;
}

export function draftToPlan(d: PlanDraft, paused = false): ReadingPlanDetails {
  return {
    unit: d.id === 'year' ? undefined : d.unit,
    amount: d.id === 'year' ? undefined : d.amount,
    days: d.days,
    time: d.time,
    customTime: d.time === 'custom' ? d.customTime : undefined,
    targetDate: d.id === 'custom' && d.targetDate ? d.targetDate : undefined,
    paused,
  };
}

/** Maps a plan to the goal the homepage Daily Goal section and server already understand. */
export function draftToDailyGoal(d: PlanDraft): { goalType: DailyGoalType; goalValue: number } | null {
  if (d.id === 'year') return null;
  const goalType: DailyGoalType = d.unit === 'minutes' ? 'read_minutes' : d.unit === 'pages' ? 'read_page' : 'read_ayahs';
  return { goalType, goalValue: d.amount };
}

export type Errors = { amount?: { min: number; max: number }; days?: true; date?: true };

export function validate(d: PlanDraft, today = new Date()): Errors {
  const e: Errors = {};
  if (d.id === 'custom' || d.id === 'minutes-10') {
    const { min, max } = LIMITS[d.unit];
    if (!Number.isInteger(d.amount) || d.amount < min || d.amount > max) e.amount = { min, max };
  }
  if (d.days.length === 0) e.days = true;
  if (d.targetDate) {
    const t = new Date(`${d.targetDate}T23:59:59`);
    if (Number.isNaN(t.getTime()) || t.getTime() <= today.getTime()) e.date = true;
  }
  return e;
}

export const isValid = (e: Errors) => !e.amount && !e.days && !e.date;

const quranTotal = (unit: PlanUnit) => (unit === 'pages' ? TOTAL_PAGES : unit === 'ayahs' ? TOTAL_AYAHS : 0);

/** Completion date by walking real reading days. Minutes are never converted (no reliable reading speed). */
export function estimateCompletion(d: PlanDraft, from = new Date()): Date | null {
  if (d.id === 'year' || d.unit === 'minutes' || d.amount <= 0 || d.days.length === 0) return null;
  const needed = Math.ceil(quranTotal(d.unit) / d.amount);
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let count = 0;
  for (let i = 0; i < 4000; i++) {
    if (d.days.includes(cursor.getDay())) {
      count++;
      if (count >= needed) return cursor;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return null;
}

/** Amount per reading day needed to finish the Quran by the chosen date. */
export function requiredPerDay(d: PlanDraft, from = new Date()): number | null {
  if (!d.targetDate || d.unit === 'minutes' || d.days.length === 0) return null;
  const end = new Date(`${d.targetDate}T00:00:00`);
  if (Number.isNaN(end.getTime()) || end <= from) return null;
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let readingDays = 0;
  while (cursor <= end) {
    if (d.days.includes(cursor.getDay())) readingDays++;
    cursor.setDate(cursor.getDate() + 1);
  }
  return readingDays > 0 ? Math.ceil(quranTotal(d.unit) / readingDays) : null;
}

export const weeklyAmount = (d: PlanDraft) => d.amount * d.days.length;

/** time-of-day preference to the slots the existing reminder preference supports. */
export function reminderSlot(t: PlanTime): 'morning' | 'afternoon' | 'evening' | 'custom' | null {
  if (t === 'fajr') return 'morning';
  if (t === 'day') return 'afternoon';
  if (t === 'maghrib' || t === 'sleep') return 'evening';
  if (t === 'custom') return 'custom';
  return null;
}

export function prettySlug(slug: string | null | undefined): string {
  if (!slug) return '';
  const [lang, ...rest] = slug.split('-');
  const name = rest.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return name ? `${name} (${lang.toUpperCase()})` : slug;
}
