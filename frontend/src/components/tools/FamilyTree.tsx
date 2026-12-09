'use client';

import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { fracToString, type HeirShare } from '@/lib/tools/inheritance';
import { formatPercent } from '@/lib/tools/format';
import { cn } from '@/lib/utils';

const ROWS: { id: string; keys: string[] }[] = [
  { id: 'up', keys: ['grandfather', 'grandmother', 'father', 'mother'] },
  { id: 'side', keys: ['husband', 'wife', 'fullBrother', 'fullSister', 'paternalBrother', 'paternalSister', 'maternalBrother', 'maternalSister', 'otherRelatives'] },
  { id: 'down', keys: ['son', 'daughter', 'grandson', 'granddaughter'] },
];

/** Simple three-tier family tree: ascendants, the deceased with spouse and siblings, descendants. */
export function FamilyTree({ heirs }: { heirs: HeirShare[] }) {
  const ui = useUi();
  const t = ui.tools.inheritance;
  const locale = useAppLocale();
  const by = new Map(heirs.map((h) => [h.key as string, h]));

  const node = (h: HeirShare) => {
    const label = h.count === 1 ? t.heirs[h.key] : t.heirsPlural[h.key];
    const out = h.status !== 'inherits';
    return (
      <li
        key={h.key}
        className={cn(
          'min-w-[7.5rem] rounded-lg border px-3 py-2 text-center',
          out ? 'border-dashed border-line-strong bg-surface-2/60 text-ink-muted' : 'border-[rgb(var(--c-gold))]/60 bg-surface text-ink',
        )}
      >
        <p className="text-xs font-semibold">
          {label}
          {h.count > 1 ? <span dir="ltr"> ×{h.count}</span> : null}
        </p>
        <p className="mt-0.5 font-serif text-base font-bold" dir="ltr">
          {out ? '—' : fracToString(h.fraction!)}
        </p>
        <p className="text-[11px]">
          {out ? (h.status === 'excluded' ? t.statusExcluded : t.statusNothing) : formatPercent(locale, h.percent)}
        </p>
      </li>
    );
  };

  const present = ROWS.map((r) => ({ ...r, items: r.keys.map((k) => by.get(k)).filter((x): x is HeirShare => Boolean(x)) }));
  const connector = <div aria-hidden className="mx-auto h-5 w-px bg-line-strong" />;
  const deceased = (
    <li className="qp-emerald min-w-[7.5rem] rounded-lg px-4 py-3 text-center">
      <p className="text-xs font-semibold">{t.treeDeceased}</p>
    </li>
  );
  return (
    <div role="group" aria-label={t.treeAria} className="space-y-0">
      {present[0].items.length > 0 && (
        <>
          <ul className="flex flex-wrap justify-center gap-3">{present[0].items.map(node)}</ul>
          {connector}
        </>
      )}
      <ul className="flex flex-wrap items-center justify-center gap-3">
        {present[1].items.filter((h) => h.key === 'husband' || h.key === 'wife').map(node)}
        {deceased}
        {present[1].items.filter((h) => h.key !== 'husband' && h.key !== 'wife').map(node)}
      </ul>
      {present[2].items.length > 0 && (
        <>
          {connector}
          <ul className="flex flex-wrap justify-center gap-3">{present[2].items.map(node)}</ul>
        </>
      )}
    </div>
  );
}
