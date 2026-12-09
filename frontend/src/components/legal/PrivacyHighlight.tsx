import { EyeOff, HardDrive, SlidersHorizontal } from 'lucide-react';
import type { LegalHighlightItem } from './types';

interface PrivacyHighlightProps {
  items: LegalHighlightItem[];
}

const ICONS = {
  local: HardDrive,
  'no-ads': EyeOff,
  control: SlidersHorizontal,
} as const;

/**
 * Three compact horizontal privacy summary panels placed below the hero.
 * Uses outline icons, subtle borders, and white/dark-surface cards.
 */
export function PrivacyHighlight({ items }: PrivacyHighlightProps) {
  if (!items.length) return null;

  return (
    <section aria-label="Privacy highlights" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        return (
          <div
            key={item.title}
            className="flex items-start gap-3.5 rounded-lg border border-line bg-surface p-4 sm:p-5"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-surface-2 text-brand">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-ink">{item.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">{item.description}</p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
