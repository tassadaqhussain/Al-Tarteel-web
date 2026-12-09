import { cn } from '@/lib/utils';
import { starPoints } from './IslamicPattern';

/**
 * Numbered eight-point-star medallion with a gold outline. Pass `arabic` to
 * show the surah name (from the verified surah-name table) beneath the number.
 */
export function SurahMedallion({
  number,
  arabic,
  size = 44,
  tone = 'gold',
  className,
}: {
  number: number;
  arabic?: string;
  size?: number;
  tone?: 'gold' | 'ivory';
  className?: string;
}) {
  const stroke = tone === 'ivory' ? 'rgb(var(--qp-gold-muted))' : 'rgb(var(--c-gold))';
  const fill = tone === 'ivory' ? 'rgb(255 255 255 / 0.06)' : 'rgb(var(--c-surface-2))';
  const text = tone === 'ivory' ? 'text-[#F8F5EE]' : 'text-[rgb(var(--qp-gold-text))]';
  return (
    <span
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden focusable="false">
        <polygon points={starPoints(47, 37)} fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
      <span
        className={cn('relative font-semibold tabular-nums leading-none', text)}
        style={{ fontSize: Math.max(11, size * 0.3) }}
      >
        {number}
      </span>
      {arabic ? <span className="sr-only">{arabic}</span> : null}
    </span>
  );
}
