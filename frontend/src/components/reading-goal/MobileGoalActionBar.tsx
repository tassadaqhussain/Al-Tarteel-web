import { ArrowRight } from 'lucide-react';

/** Fixed above the bottom navigation on phones; the page reserves matching space. */
export function MobileGoalActionBar({
  summary,
  label,
  disabled,
  onClick,
}: {
  summary: string;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <div data-mobile-action-bar className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] z-30 border-t border-line bg-[var(--header-bg)] px-4 py-2.5 backdrop-blur lg:hidden">
      <div className="flex items-center gap-3">
        <p className="min-w-0 flex-1 truncate text-xs font-semibold text-ink-2">{summary}</p>
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)] disabled:opacity-50"
        >
          {label}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
        </button>
      </div>
    </div>
  );
}
