import { useId } from 'react';
import { cn } from '@/lib/utils';

/** Gold eight-point medallion used for Surah and Ayah numbers. */
export function SurahNumberBadge({ number, className }: { number: number; className?: string }) {
  return (
    <span className={cn('relative inline-flex h-10 w-10 shrink-0 items-center justify-center', className)}>
      <svg aria-hidden focusable="false" viewBox="0 0 40 40" className="absolute inset-0 h-full w-full">
        <path
          d="M20 1.5l5.4 5.1 7.5-.1-.1 7.5 5.7 6-5.7 6 .1 7.5-7.5-.1-5.4 5.1-5.4-5.1-7.5.1.1-7.5-5.7-6 5.7-6-.1-7.5 7.5.1z"
          fill="rgb(var(--qr-badge,var(--c-surface-2)))"
          stroke="rgb(var(--qr-gold,var(--c-gold)))"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="20" r="11.5" fill="none" stroke="rgb(var(--qr-gold,var(--c-gold)))" strokeWidth="0.6" opacity="0.6" />
      </svg>
      <bdi dir="ltr" className="relative text-[11px] font-semibold tabular-nums text-ink">
        {number}
      </bdi>
    </span>
  );
}

/** Turquoise star-and-cross tile, clipped to a pointed arch. */
function MosaicWing({ id, className }: { id: string; className: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 120 240"
      preserveAspectRatio="xMinYMid slice"
      className={cn('pointer-events-none absolute inset-y-0 h-full', className)}
    >
      <defs>
        <pattern id={id} width="30" height="30" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="rgb(var(--qr-teal))" strokeWidth="0.8">
            <path d="M15 3l3.5 8.5L27 15l-8.5 3.5L15 27l-3.5-8.5L3 15l8.5-3.5z" />
            <path d="M6.5 6.5h17v17h-17z" opacity="0.55" />
            <path d="M0 15h3M27 15h3M15 0v3M15 27v3" />
          </g>
        </pattern>
      </defs>
      <path d="M0 0H60C60 52 70 82 112 120C70 158 60 188 60 240H0Z" fill={`url(#${id})`} opacity="0.3" />
      <g fill="none" stroke="rgb(var(--qr-gold,var(--c-gold)))">
        <path d="M60 0C60 52 70 82 112 120C70 158 60 188 60 240" strokeWidth="1.3" />
        <path d="M52 0C52 54 62 86 100 120C62 154 52 186 52 240" strokeWidth="0.7" opacity="0.6" />
      </g>
    </svg>
  );
}

function Corner({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 32 32"
      className={cn('pointer-events-none absolute h-7 w-7', className)}
      fill="none"
      stroke="rgb(var(--qr-gold,var(--c-gold)))"
      strokeWidth="1.1"
    >
      <path d="M1 31V9a8 8 0 0 1 8-8h22" />
      <path d="M6 24V12a6 6 0 0 1 6-6h12" opacity="0.55" />
      <path d="M12 8l4 4-4 4-4-4z" fill="rgb(var(--qr-gold,var(--c-gold)))" opacity="0.35" />
    </svg>
  );
}

/**
 * Symmetrical gold frame with mosaic wings around an ivory centre. Decoration
 * only: no text or imagery is baked into it, so one frame serves all 114 Surahs.
 */
export function IslamicOrnamentalFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const id = useId().replace(/:/g, '');
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[10px] border border-[rgb(var(--qr-gold,var(--c-gold)))] bg-surface',
        className,
      )}
    >
      <MosaicWing id={`qr-l-${id}`} className="left-0 w-14 opacity-70 sm:w-28 sm:opacity-100 2xl:w-36" />
      <MosaicWing id={`qr-r-${id}`} className="right-0 w-14 -scale-x-100 opacity-70 sm:w-28 sm:opacity-100 2xl:w-36" />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-[5px] rounded-[7px] border border-[rgb(var(--qr-gold)/0.45)]"
      />
      <Corner className="left-2 top-2" />
      <Corner className="right-2 top-2 -scale-x-100" />
      <Corner className="bottom-2 left-2 -scale-y-100" />
      <Corner className="bottom-2 right-2 -scale-100" />
      <div className="relative">{children}</div>
    </div>
  );
}
