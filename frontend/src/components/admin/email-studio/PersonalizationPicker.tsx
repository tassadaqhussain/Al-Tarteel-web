'use client';

import { cn } from '@/lib/utils';
import { FIELD, useMeta } from './common';

/** Offers only the variables the server can fill from real data. */
export function PersonalizationPicker({ onPick, className }: { onPick: (token: string) => void; className?: string }) {
  const meta = useMeta();
  return (
    <select
      aria-label="Insert personalization variable"
      className={cn(FIELD, 'h-8 w-auto max-w-[11rem] text-xs', className)}
      value=""
      onChange={(e) => {
        const variable = meta?.variables.find((v) => v.name === e.target.value);
        if (!variable) return;
        // Links have no readable fallback; the server supplies a safe default URL.
        const useFallback = variable.fallback && !variable.name.endsWith('_url');
        onPick(useFallback ? `{{${variable.name}|${variable.fallback}}}` : `{{${variable.name}}}`);
      }}
    >
      <option value="">Insert variable…</option>
      {meta?.variables.map((v) => (
        <option key={v.name} value={v.name}>
          {v.label}
        </option>
      ))}
    </select>
  );
}
