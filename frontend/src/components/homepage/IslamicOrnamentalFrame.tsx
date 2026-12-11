import { IslamicPattern } from '@/components/journey/IslamicPattern';
import { cn } from '@/lib/utils';

/** Symmetrical pointed-arch crown. Stretches horizontally; strokes keep 1px. */
const CROWN = 'M0.5 64 V54 C0.5 42 10 36 28 36 H168 C226 36 270 22 300 1 C330 22 374 36 432 36 H572 C590 36 599.5 42 599.5 54 V64';
const CROWN_INNER = 'M9 64 V55 C9 48 16 44 30 44 H170 C232 44 276 30 300 13 C324 30 368 44 430 44 H570 C584 44 591 48 591 55 V64';

/**
 * Ornamental frame for a featured verse. Purely decorative: the content is
 * ordinary HTML passed as children, never part of an image.
 */
export function IslamicOrnamentalFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('relative flex flex-col', className)}>
      <svg
        aria-hidden
        focusable="false"
        viewBox="0 0 600 64"
        preserveAspectRatio="none"
        className="block h-12 w-full shrink-0 sm:h-16"
      >
        <path d={`${CROWN} Z`} fill="rgb(var(--c-surface))" />
        <path d={CROWN} fill="none" stroke="rgb(var(--c-gold))" vectorEffect="non-scaling-stroke" />
        <path d={CROWN_INNER} fill="none" stroke="rgb(var(--c-gold) / 0.45)" vectorEffect="non-scaling-stroke" />
      </svg>

      <div className="relative -mt-px flex flex-1 flex-col rounded-b-[14px] border border-t-0 border-[rgb(var(--c-gold))] bg-surface">
        {(['start-[9px]', 'end-[9px]'] as const).map((side) => (
          <span
            key={side}
            aria-hidden
            className={cn('pointer-events-none absolute bottom-[9px] top-0 w-2.5 overflow-hidden sm:w-[22px]', side)}
          >
            <IslamicPattern size={22} strokeWidth={0.9} className="text-[rgb(var(--qp-teal))] opacity-50" />
          </span>
        ))}
        <div className="relative flex flex-1 flex-col px-7 pb-5 sm:px-12">{children}</div>
      </div>
    </div>
  );
}
