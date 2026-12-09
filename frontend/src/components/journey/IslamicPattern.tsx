import { useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * Subtle eight-point geometric pattern (two interlaced squares, the "khatam").
 * Decorative only: always aria-hidden, drawn with currentColor so the parent
 * decides colour and opacity. Use sparingly (hero, one card corner, footer).
 */
export function IslamicPattern({
  className,
  size = 56,
  strokeWidth = 0.8,
}: {
  className?: string;
  size?: number;
  strokeWidth?: number;
}) {
  const id = useId();
  return (
    <svg
      aria-hidden
      focusable="false"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth={strokeWidth}>
            <rect x={size * 0.2} y={size * 0.2} width={size * 0.6} height={size * 0.6} />
            <rect
              x={size * 0.2}
              y={size * 0.2}
              width={size * 0.6}
              height={size * 0.6}
              transform={`rotate(45 ${size / 2} ${size / 2})`}
            />
            <circle cx={size / 2} cy={size / 2} r={size * 0.09} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Eight-point star outline path generator (centre 50,50 in a 100x100 box). */
export function starPoints(outer = 48, inner = 36, points = 8): string {
  const out: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    out.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return out.join(' ');
}

/** Pointed-arch silhouette in a 100x120 box (used for tiles, photo frames). */
export const ARCH_PATH = 'M2 120 V54 C2 30 30 12 50 0 C70 12 98 30 98 54 V120 Z';

/** Ornamental divider: hairlines either side of a small eight-point star. */
export function OrnamentalDivider({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('flex items-center gap-3 text-[rgb(var(--c-gold))]', className)}
    >
      <span className="h-px flex-1 bg-current opacity-40" />
      <svg width="14" height="14" viewBox="0 0 100 100" className="shrink-0">
        <polygon points={starPoints(48, 34)} fill="none" stroke="currentColor" strokeWidth="6" />
      </svg>
      <span className="h-px flex-1 bg-current opacity-40" />
    </div>
  );
}
