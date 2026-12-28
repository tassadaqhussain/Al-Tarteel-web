import { stripLocalePrefix } from '@/lib/i18n/app-locales';

/**
 * Pages where someone is in the middle of a task (a form, a calculation, a lesson,
 * memorization) or reading something they came for specifically. The floating email
 * prompt never opens on these.
 */
const TASK_ROUTES =
  /^\/(admin|login|register|forgot-password|reset-password|contact|feedback|search|settings|profile|hifz|reading-goal|tools|donate|privacy|terms)(\/|$)|^\/learning-plans\/[^/]+\/\d+\/?$/;

export function canPromptOn(pathname: string): boolean {
  const path = stripLocalePrefix(pathname);
  // The home page stays clear so visitors can start reading without an overlay.
  return path !== '/' && !TASK_ROUTES.test(path);
}
