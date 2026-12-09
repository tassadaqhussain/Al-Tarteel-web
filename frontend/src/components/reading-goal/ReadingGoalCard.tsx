import { Check, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Whole card is one radio: keyboard operable, sage fill and emerald border when selected. */
export function ReadingGoalCard({
  icon: Icon,
  category,
  title,
  description,
  target,
  selected,
  selectedLabel,
  onSelect,
}: {
  icon: LucideIcon;
  category: string;
  title: string;
  description: string;
  target: string;
  selected: boolean;
  selectedLabel: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        'group relative flex w-full flex-col gap-3 rounded-xl border p-4 text-start transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:p-5',
        selected
          ? 'border-[var(--accent)] bg-surface-3'
          : 'border-line bg-surface hover:border-[rgb(var(--c-gold))]/70',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            'flex h-11 w-11 items-center justify-center rounded-lg',
            selected ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'bg-surface-2 text-[var(--accent)]',
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </span>
        <span
          className={cn(
            'flex h-6 w-6 items-center justify-center rounded-full border',
            selected
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
              : 'border-line-strong text-transparent',
          )}
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
          <span className="sr-only">{selected ? selectedLabel : ''}</span>
        </span>
      </div>
      <div>
        <p className="qp-eyebrow">{category}</p>
        <p className="mt-1 font-serif text-lg font-bold leading-snug text-ink">{title}</p>
        <p className="mt-1.5 text-[13px] leading-6 text-ink-3">{description}</p>
      </div>
      <p
        className={cn(
          'mt-auto inline-flex w-fit rounded-md border px-2.5 py-1 text-xs font-semibold',
          selected
            ? 'border-[rgb(var(--c-gold))] text-[rgb(var(--qp-gold-text))]'
            : 'border-line text-ink-2',
        )}
      >
        {target}
      </p>
    </button>
  );
}
