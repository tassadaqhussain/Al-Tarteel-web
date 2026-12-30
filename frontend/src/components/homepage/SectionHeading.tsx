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
 * Compact centered section heading matching the QuranPilot reference:
 * pointed gold ogee arch finial centered directly above the serif title,
 * flanked by subtle horizontal tapered gold hairlines.
 */
export function OrnamentalSectionHeading({ id, title, subtitle }: OrnamentalProps) {
  return (
    <div className="mb-4 text-center sm:mb-5">
      <div className="mx-auto flex max-w-2xl flex-col items-center">
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 80 18"
          className="mb-0.5 h-4 w-[66px] text-[#B89A5F] dark:text-[#CAAD72]"
          fill="none"
        >
          <path
            d="M4 16 C20 16 30 10 40 2 C50 10 60 16 76 16"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <circle cx="40" cy="11.5" r="1.75" fill="currentColor" opacity="0.6" />
        </svg>

        <div className="flex w-full items-center justify-center gap-4 sm:gap-5">
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 bg-gradient-to-r from-transparent via-[#D8C5A0] to-[#B89A5F]/80 dark:via-[#3E5850] dark:to-[#CAAD72]/60 sm:block"
          />
          <h2
            id={id}
            className="qp-heading font-serif text-[1.5rem] font-bold leading-tight tracking-tight sm:text-[1.85rem]"
          >
            {title}
          </h2>
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 bg-gradient-to-l from-transparent via-[#D8C5A0] to-[#B89A5F]/80 dark:via-[#3E5850] dark:to-[#CAAD72]/60 sm:block"
          />
        </div>

        {subtitle ? (
          <p className="mx-auto mt-1 max-w-xl text-[13.5px] leading-relaxed text-[#52635F] dark:text-[#B4C4BF] sm:text-sm">
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}
