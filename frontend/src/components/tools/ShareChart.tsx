'use client';

import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { fracToString, type HeirShare } from '@/lib/tools/inheritance';
import { formatPercent } from '@/lib/tools/format';

const COLORS = [
  'rgb(var(--c-accent))',
  'rgb(var(--c-gold))',
  'rgb(var(--qp-forest))',
  'rgb(var(--qp-gold-muted))',
  'rgb(var(--c-ink-muted))',
  'rgb(var(--c-line-strong))',
];

/** Single stacked bar plus a legend. Each segment is also named in the legend (never colour-only). */
export function ShareChart({ heirs }: { heirs: HeirShare[] }) {
  const t = useUi().tools.inheritance;
  const locale = useAppLocale();
  const parts = heirs.filter((h) => h.status === 'inherits' && h.percent > 0);
  const label = (h: HeirShare) => (h.count === 1 ? t.heirs[h.key] : t.heirsPlural[h.key]);
  return (
    <figure>
      <div
        role="img"
        aria-label={`${t.chartAria}: ${parts.map((h) => `${label(h)} ${formatPercent(locale, h.percent)}`).join(', ')}`}
        className="flex h-6 w-full overflow-hidden rounded-full border border-line bg-surface-3"
      >
        {parts.map((h, i) => (
          <span
            key={h.key}
            style={{ width: `${h.percent}%`, backgroundColor: COLORS[i % COLORS.length] }}
            className="h-full border-e border-surface first:rounded-s-full last:rounded-e-full last:border-e-0"
          />
        ))}
      </div>
      <figcaption>
        <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
          {parts.map((h, i) => (
            <li key={h.key} className="flex items-center gap-2 text-sm text-ink-2">
              <span aria-hidden className="h-3 w-3 shrink-0 rounded-sm border border-line" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
              <span className="min-w-0 flex-1 truncate">{label(h)}</span>
              <span className="font-semibold text-ink" dir="ltr">
                {fracToString(h.fraction!)} · {formatPercent(locale, h.percent)}
              </span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
