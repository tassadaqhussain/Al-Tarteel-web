/**
 * Anonymous analytics for Islamic Tools.
 *
 * Only a fixed allow-list of enum values is ever sent. Amounts, currencies tied to
 * values, heirs, family relations, free text and URLs with inputs are never accepted:
 * `buildToolEvent` drops anything not on the allow-list, and a unit test enforces it.
 */
export const TOOL_EVENT_NAMES = [
  'tool_view',
  'calculator_start',
  'calculator_complete',
  'tool_guide_click',
] as const;
export type ToolEventName = (typeof TOOL_EVENT_NAMES)[number];

const ALLOWED_PARAMS: Record<string, readonly string[]> = {
  tool: ['zakat-calculator', 'inheritance-calculator', 'tools-hub'],
  // Coarse, non-personal outcome category only.
  outcome: ['complete', 'incomplete', 'below_threshold', 'due', 'error'],
  target: ['guide', 'methodology'],
};

export function buildToolEvent(
  name: ToolEventName,
  params: Record<string, string> = {},
): { name: ToolEventName; params: Record<string, string> } | null {
  if (!(TOOL_EVENT_NAMES as readonly string[]).includes(name)) return null;
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) {
    if (ALLOWED_PARAMS[k]?.includes(v)) clean[k] = v;
  }
  return { name, params: clean };
}

/** Fire-and-forget; no-ops without gtag (no consent / analytics disabled). */
export function trackToolEvent(name: ToolEventName, params: Record<string, string> = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  const event = buildToolEvent(name, params);
  if (!event) return;
  try {
    window.gtag('event', event.name, event.params);
  } catch {
    /* never break the page */
  }
}
