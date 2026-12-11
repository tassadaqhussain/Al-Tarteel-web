/**
 * Automatic daily rotation. Pure and dependency-free so it can be tested directly:
 * node frontend/scripts/test-daily-motivation.mjs
 */

export type MotivationEntry = { key: string; text: string };

export type MotivationConfig = {
  /** False hides the daily message on the site. */
  enabled: boolean;
  pinnedKey: string | null;
  /** YYYY-MM-DD, last day the pin applies. Null = until unpinned. */
  pinnedUntil: string | null;
  /** Approved, active admin messages for the viewer's language. */
  messages: { id: number; message: string }[];
};

export const AUTOMATIC_MOTIVATION: MotivationConfig = {
  enabled: true,
  pinnedKey: null,
  pinnedUntil: null,
  messages: [],
};

/** Days since 1970-01-01 for a YYYY-MM-DD key; consecutive dates give consecutive numbers. */
export function dayNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Math.floor(Date.UTC(y!, m! - 1, d!) / 86_400_000);
}

export function addDays(dateKey: string, days: number): string {
  return new Date((dayNumber(dateKey) + days) * 86_400_000).toISOString().slice(0, 10);
}

/**
 * The message for a date: the pinned one while the pin applies, otherwise the next in
 * list order each day. A pin that is not in this list (deactivated, or written in another
 * language) is ignored.
 */
export function pickDailyEntry(
  entries: MotivationEntry[],
  dateKey: string,
  config: Pick<MotivationConfig, 'enabled' | 'pinnedKey' | 'pinnedUntil'>,
): { entry: MotivationEntry; pinned: boolean } | null {
  if (!config.enabled || entries.length === 0) return null;
  if (config.pinnedKey && (!config.pinnedUntil || dateKey <= config.pinnedUntil)) {
    const pinned = entries.find((e) => e.key === config.pinnedKey);
    if (pinned) return { entry: pinned, pinned: true };
  }
  return { entry: entries[dayNumber(dateKey) % entries.length]!, pinned: false };
}
