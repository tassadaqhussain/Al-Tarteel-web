/**
 * Reading-streak maths. Pure and timezone-agnostic: it works on `YYYY-MM-DD`
 * keys that were already produced in the user's own timezone (`localDateKey`).
 */

const DAY_MS = 86_400_000;

/** How many active days are kept. A year plus a margin is plenty for any streak display. */
export const MAX_ACTIVE_DAYS = 400;

function keyToDayNumber(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round(Date.UTC(y, (m || 1) - 1, d || 1) / DAY_MS);
}

/** Adds a date key to a sorted, de-duplicated, capped list of active days. */
export function addActiveDay(days: string[], key: string): string[] {
  if (days.includes(key)) return days;
  return [...days, key].sort().slice(-MAX_ACTIVE_DAYS);
}

export type StreakInfo = {
  /** Consecutive active days ending today (or yesterday, if today is still open). */
  current: number;
  /** Longest run found in the stored history. */
  best: number;
  /** True when today already counts toward the streak. */
  activeToday: boolean;
};

export function computeStreak(days: string[], today: string): StreakInfo {
  if (days.length === 0) return { current: 0, best: 0, activeToday: false };

  const nums = Array.from(new Set(days.map(keyToDayNumber))).sort((a, b) => a - b);
  const todayNum = keyToDayNumber(today);

  let best = 1;
  let run = 1;
  for (let i = 1; i < nums.length; i++) {
    run = nums[i] - nums[i - 1] === 1 ? run + 1 : 1;
    if (run > best) best = run;
  }

  const activeToday = nums[nums.length - 1] === todayNum;
  // A streak stays alive until the end of the day after the last active day.
  const last = nums[nums.length - 1];
  if (last !== todayNum && last !== todayNum - 1) return { current: 0, best, activeToday: false };

  let current = 1;
  for (let i = nums.length - 1; i > 0 && nums[i] - nums[i - 1] === 1; i--) current++;
  return { current, best, activeToday };
}
