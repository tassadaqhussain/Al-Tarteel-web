'use client';

import { cn } from '@/lib/utils';

export function Tabs({ tabs, value, onChange, label }: { tabs: { id: string; label: string }[]; value: string; onChange: (id: string) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="mb-4 flex flex-wrap gap-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            'rounded-lg border px-3 py-1.5 text-sm font-medium',
            value === t.id ? 'border-[rgb(var(--ad-green))] bg-[rgb(var(--ad-green-soft))] text-ink' : 'border-line bg-surface text-ink-3',
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
