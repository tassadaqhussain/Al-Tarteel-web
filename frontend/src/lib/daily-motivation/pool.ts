import { DAILY_MOTIVATION_POOL, type MotivationLocale } from './messages';
import type { MotivationConfig, MotivationEntry } from './rotation';

/** Rotation order: the built-in messages, then admin messages oldest first. */
export function buildDailyPool(
  locale: MotivationLocale,
  /** Interface-language wording of the built-in messages, keyed by id. */
  translated: Record<string, string>,
  adminMessages: MotivationConfig['messages'],
): MotivationEntry[] {
  return [
    ...DAILY_MOTIVATION_POOL.map((m) => ({
      key: m.id,
      text: (locale === 'en' && translated[m.id]) || m.text[locale] || m.text.en,
    })),
    ...adminMessages.map((m) => ({ key: `db:${m.id}`, text: m.message })),
  ];
}
