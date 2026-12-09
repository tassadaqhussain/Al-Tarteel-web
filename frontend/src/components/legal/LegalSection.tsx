import type { ReactNode } from 'react';

interface LegalSectionProps {
  id: string;
  number: number;
  title: string;
  children: ReactNode;
}

/**
 * Continuous editorial legal section with parchment number medallion,
 * dark emerald heading, and accessible anchor target.
 */
export function LegalSection({ id, number, title, children }: LegalSectionProps) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      data-legal-section
      aria-labelledby={headingId}
      className="scroll-mt-24 py-7 first:pt-2 last:pb-2 sm:py-8"
    >
      <div className="flex items-start gap-3.5">
        <span
          aria-hidden="true"
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded border border-line-strong bg-surface-2 font-serif text-xs font-bold text-brand"
        >
          {number}
        </span>
        <h2
          id={headingId}
          className="font-serif text-[21px] font-bold leading-snug tracking-tight text-brand dark:text-ink sm:text-[23px]"
        >
          {title}
        </h2>
      </div>

      <div className="mt-3.5 space-y-3.5 ps-0 text-[15px] leading-[1.78] text-ink-2 sm:ps-[42px] sm:text-[16px]">
        {children}
      </div>
    </section>
  );
}
