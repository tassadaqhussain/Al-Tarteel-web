import { useId } from 'react';
import { ARCH_PATH, IslamicPattern } from '@/components/journey/IslamicPattern';
import { getSurahMeta } from '@/lib/surah-meta';
import { cn } from '@/lib/utils';

/** Arch frame (gold outline, inner rule, khatam pattern) in a 100×120 box. */
function ArchFrame({ detailed }: { detailed?: boolean }) {
  const id = useId();
  return (
    <svg
      viewBox="-1.5 -1.5 103 123"
      preserveAspectRatio="none"
      className="qpa-art absolute inset-0 h-full w-full"
      aria-hidden
      focusable="false"
    >
      <defs>
        <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="var(--qpa-gold)" strokeWidth="0.45">
            <rect x="3" y="3" width="8" height="8" />
            <rect x="3" y="3" width="8" height="8" transform="rotate(45 7 7)" />
          </g>
        </pattern>
      </defs>
      <path d={ARCH_PATH} fill="var(--qpa-deep)" />
      <path d={ARCH_PATH} fill={`url(#${id})`} opacity="0.1" />
      <path d={ARCH_PATH} fill="none" stroke="var(--qpa-gold)" strokeWidth={detailed ? 1.2 : 2.5} />
      {detailed ? (
        <path
          d={ARCH_PATH}
          fill="none"
          stroke="var(--qpa-gold-border)"
          strokeWidth="0.7"
          transform="translate(6 7) scale(0.88 0.9)"
        />
      ) : null}
    </svg>
  );
}

/** Compact badge: the surah number is live text over the SVG frame. */
export function SurahNumberBadge({ number, className }: { number: number; className?: string }) {
  return (
    <span className={cn('relative flex shrink-0 items-center justify-center', className)}>
      <ArchFrame />
      <span className="relative pt-[14%] text-sm font-semibold tabular-nums leading-none text-[var(--qpa-gold)]">
        {number}
      </span>
    </span>
  );
}

/** Large Now Playing artwork. Names come from the verified surah table. */
export function OrnamentalSurahArtwork({ number, className }: { number: number; className?: string }) {
  const meta = getSurahMeta(number);
  return (
    <div className={cn('relative flex aspect-[5/6] shrink-0 flex-col items-center justify-center', className)}>
      <ArchFrame detailed />
      <div className="relative flex w-full flex-col items-center px-[12%] pt-[18%] text-center">
        <p lang="ar" dir="rtl" className="font-arabic max-w-full text-4xl leading-[1.8] text-[var(--qpa-gold)]">
          {meta.nameArabic}
        </p>
        <p dir="ltr" className="font-serif max-w-full text-lg leading-snug text-[var(--qpa-text)]">
          {meta.nameSimple}
        </p>
        <p className="mt-2 text-sm font-semibold tabular-nums text-[var(--qpa-gold)]">{number}</p>
      </div>
    </div>
  );
}

const CORNERS = {
  'top-start': 'left-0 top-0 rtl:left-auto rtl:right-0',
  'top-end': 'right-0 top-0 rtl:left-0 rtl:right-auto',
  'bottom-start': 'bottom-0 left-0 rtl:left-auto rtl:right-0',
  'bottom-end': 'bottom-0 right-0 rtl:left-0 rtl:right-auto',
} as const;

const FADE: Record<keyof typeof CORNERS, string> = {
  'top-start': '[mask-image:radial-gradient(circle_at_0_0,#000_30%,transparent_72%)]',
  'top-end': '[mask-image:radial-gradient(circle_at_100%_0,#000_30%,transparent_72%)]',
  'bottom-start': '[mask-image:radial-gradient(circle_at_0_100%,#000_30%,transparent_72%)]',
  'bottom-end': '[mask-image:radial-gradient(circle_at_100%_100%,#000_30%,transparent_72%)]',
};

/** Faint geometry tucked into the corners; the middle stays clean. */
export function CornerOrnaments({
  corners,
  className = 'h-24 w-24',
}: {
  corners: (keyof typeof CORNERS)[];
  className?: string;
}) {
  return (
    <>
      {corners.map((corner) => (
        <span key={corner} aria-hidden className={cn('qpa-ornament', CORNERS[corner], FADE[corner], className)}>
          <IslamicPattern className="qpa-art" size={32} strokeWidth={1} />
        </span>
      ))}
    </>
  );
}
