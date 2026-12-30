import { ArrowRight } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';

interface Props {
  id: string;
  title: string;
  href?: string;
  action?: string;
}

export function SectionHeading({ id, title, href, action }: Props) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3">
      <h2 id={id} className="qp-heading font-serif text-xl font-bold sm:text-2xl">
        {title}
      </h2>
      {href ? (
        <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 text-[13px] font-semibold text-[var(--accent)] hover:underline">
          {action}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}

interface OrnamentalProps {
  id: string;
  title: string;
  subtitle?: string;
}

/**
 * Centered editorial section heading with subtle gold arch crest and hairlines.
 */
export function OrnamentalSectionHeading({ id, title, subtitle }: OrnamentalProps) {
  return (
    <div className="mb-6 text-center sm:mb-7">
      <div aria-hidden="true" className="mx-auto mb-3 flex max-w-md items-center justify-center gap-3 text-[rgb(var(--c-gold))]">
        <span className="h-px flex-1 bg-current opacity-35" />
        <svg width="26" height="14" viewBox="0 0 26 14" fill="none" className="shrink-0">
          <path
            d="M1 13C5 13 9 7 13 2C17 7 21 13 25 13"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>
        <span className="h-px flex-1 bg-current opacity-35" />
      </div>
      <h2 id={id} className="qp-heading font-serif text-2xl font-bold tracking-tight sm:text-[30px]">
        {title}
      </h2>
      {subtitle && (
        <p className="mx-auto mt-1.5 max-w-xl text-sm text-ink-2">{subtitle}</p>
      )}
    </div>
  );
}
