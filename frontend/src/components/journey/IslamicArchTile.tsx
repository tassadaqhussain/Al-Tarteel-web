import type { ReactNode } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { ARCH_PATH } from './IslamicPattern';

/** Arch-shaped quick action: SVG pointed arch with a gold outline, icon inside, label beneath. */
export function IslamicArchTile({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group flex min-h-[44px] flex-col items-center gap-2 rounded-lg text-center"
    >
      <span className="relative block aspect-[100/120] w-full max-w-[84px]">
        <svg viewBox="0 0 100 120" className="absolute inset-0 h-full w-full" aria-hidden focusable="false">
          <path
            d={ARCH_PATH}
            fill="rgb(var(--c-surface-2))"
            stroke="rgb(var(--c-gold))"
            strokeWidth="2.5"
            className="transition-colors group-hover:fill-[rgb(var(--c-surface-3))]"
          />
          <path
            d="M10 120 V56 C10 36 34 20 50 10 C66 20 90 36 90 56 V120"
            fill="none"
            stroke="rgb(var(--qp-gold-muted))"
            strokeWidth="1"
            opacity="0.7"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center pt-4 text-[var(--accent)]">{icon}</span>
      </span>
      <span className="text-[11px] font-semibold leading-tight text-ink sm:text-xs">{label}</span>
    </Link>
  );
}
