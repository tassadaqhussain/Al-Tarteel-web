import { cn } from '@/lib/utils';

const POSITIONS = ['start-1 top-1', 'end-1 top-1 -scale-x-100', 'bottom-1 start-1 -scale-y-100', 'bottom-1 end-1 -scale-100'];

/** Gold lattice corners of the Verse of the Day card. */
export function CardCorners() {
  return (
    <>
      {POSITIONS.map((position) => (
        <svg key={position} aria-hidden focusable="false" viewBox="0 0 48 48" className={cn('pointer-events-none absolute h-11 w-11 text-[rgb(var(--c-gold))] rtl:-scale-x-100', position)} fill="none" stroke="currentColor">
          <path d="M1 46V14C1 6 6 1 14 1h32" strokeWidth="1.4" />
          <path d="M6 30l10-10L6 10m0 0h10l10 10 10-10M16 6v14h14M6 20h10v16" strokeWidth="0.6" opacity="0.6" />
        </svg>
      ))}
    </>
  );
}
