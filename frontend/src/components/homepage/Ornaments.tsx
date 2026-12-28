import { starPoints } from '@/components/journey/IslamicPattern';
import { cn } from '@/lib/utils';

/** Decorative artwork for the home page. All of it is aria-hidden and drawn in SVG. */

export function StarBadge({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <span className={cn('relative inline-flex h-11 w-11 shrink-0 items-center justify-center text-[rgb(var(--c-gold))]', className)}>
      <svg aria-hidden focusable="false" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <polygon points={starPoints(48, 39)} fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
        {children ? null : <polygon points={starPoints(24, 17)} fill="none" stroke="currentColor" strokeWidth="4" />}
      </svg>
      <span className="relative text-sm font-bold text-ink">{children}</span>
    </span>
  );
}

export function MosqueSkyline({ className }: { className?: string }) {
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 420 110" preserveAspectRatio="xMinYMax meet" className={cn('pointer-events-none', className)} fill="currentColor">
      <path d="M0 110V92c20-6 34-4 46 2V46l6-14 6 14v48h22V78c0-14 12-20 20-28 2-2 3-5 3-8 0 3 1 6 3 8 8 8 20 14 20 28v-6c0-22 24-32 38-44 3-3 5-7 5-12 0 5 2 9 5 12 14 12 38 22 38 44v6c0-14 12-20 20-28 2-2 3-5 3-8 0 3 1 6 3 8 8 8 20 14 20 28v16h22V46l6-14 6 14v48c30-12 66-8 101 16Z" />
    </svg>
  );
}

/** Three small scenes for the lesson cards: a mihrab, a closed mushaf, a garden arch. */
export function LessonArt({ variant }: { variant: number }) {
  const v = variant % 3;
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 96 112" className="h-28 w-24 shrink-0 rounded-xl">
      <rect width="96" height="112" fill={v === 1 ? '#e9dfc4' : '#eef0e4'} />
      {v === 0 && (
        <g>
          <path d="M14 112V52C14 34 34 26 48 12c14 14 34 22 34 40v60Z" fill="#14655f" />
          <path d="M22 112V55c0-13 15-20 26-32 11 12 26 19 26 32v57Z" fill="#f3efe0" />
          <path d="M30 112V88h36v24Zm4-24c0-10 8-14 14-20 6 6 14 10 14 20Z" fill="#1f7a63" />
          <path d="M48 60v8" stroke="#B89A5B" strokeWidth="2" />
        </g>
      )}
      {v === 1 && (
        <g transform="rotate(-6 48 56)">
          <rect x="20" y="16" width="56" height="80" rx="5" fill="#0f4f47" />
          <rect x="26" y="22" width="44" height="68" rx="2" fill="none" stroke="#d2b77c" strokeWidth="1.5" />
          <polygon points={starPoints(48, 36)} transform="translate(32 40) scale(0.32)" fill="none" stroke="#d2b77c" strokeWidth="6" />
        </g>
      )}
      {v === 2 && (
        <g>
          <path d="M12 112V48c0-22 22-34 36-38 14 4 36 16 36 38v64h-10V52c0-16-14-24-26-30-12 6-26 14-26 30v60Z" fill="#c9a96a" />
          <path d="M40 112c2-20 2-32 0-46M60 112c-1-16-1-26 1-38" stroke="#7a6134" strokeWidth="3" fill="none" />
          <path d="M40 66c-10-8-18-4-20 2 7-4 13-3 20-2Zm0 0c10-8 18-4 20 2-7-4-13-3-20-2Zm0 0c-4-12 2-18 8-18-6 5-7 11-8 18Zm21 8c-8-7-15-3-17 2 6-3 11-3 17-2Zm0 0c8-7 15-3 17 2-6-3-11-3-17-2Z" fill="#1f7a63" />
        </g>
      )}
    </svg>
  );
}
