import type { LearningPlan } from '@/lib/learning-plans';
import type { UiDict } from './en';

/** Learning plan title/summary in the interface language, falling back to English. */
export function planText(ui: UiDict, plan: LearningPlan): { title: string; summary: string } {
  const t = (ui.plans as Record<string, { title?: string; summary?: string } | undefined>)[plan.slug];
  return { title: t?.title || plan.title, summary: t?.summary || plan.summary };
}
