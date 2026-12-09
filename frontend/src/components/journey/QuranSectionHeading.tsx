import type { ReactNode } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { OrnamentalDivider } from './IslamicPattern';

export function QuranSectionHeading({
  id,
  eyebrow,
  title,
  href,
  hrefLabel,
  divider = false,
  className,
  action,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  href?: string;
  hrefLabel?: string;
  divider?: boolean;
  className?: string;
  action?: ReactNode;
}) {
  return (
    <div className={cn('mb-5 sm:mb-6', className)}>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow ? <p className="qp-eyebrow">{eyebrow}</p> : null}
          <h2
            id={id}
            className="mt-1 font-serif text-2xl font-bold leading-tight tracking-tight text-ink sm:text-[1.875rem]"
          >
            {title}
          </h2>
        </div>
        {action}
        {href && hrefLabel ? (
          <Link
            href={href}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            <span>{hrefLabel}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
          </Link>
        ) : null}
      </div>
      {divider ? <OrnamentalDivider className="mt-3 max-w-xs" /> : null}
    </div>
  );
}
