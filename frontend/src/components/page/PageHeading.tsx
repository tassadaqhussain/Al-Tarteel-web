import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Pointed arch with an eight-point star, the ornament shared by every page heading. */
function Arch() {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 120 150"
      className="pointer-events-none absolute bottom-0 end-3 -z-10 h-[88%] max-h-44 w-auto text-[rgb(var(--c-gold))] opacity-25 sm:end-8 sm:opacity-40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <path d="M8 150V64C8 36 36 18 60 4c24 14 52 32 52 60v86" />
      <path d="M20 150V68c0-22 21-37 40-49 19 12 40 27 40 49v82" />
      <path d="M46 62h28v28H46Z M60 56l20 20-20 20-20-20Z" />
    </svg>
  );
}

/**
 * The page heading used across public pages: warm ivory band, gold border, serif
 * title. `aside` sits beside the text (artwork or a verse); `children` go under
 * the intro (actions, stats, dates).
 */
export function PageHeading({
  eyebrow,
  title,
  titleId = 'page-title',
  lang,
  dir,
  intro,
  aside,
  children,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  titleId?: string;
  lang?: string;
  dir?: 'auto' | 'ltr' | 'rtl';
  intro?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={titleId}
      className={cn('qp-band relative isolate overflow-hidden rounded-2xl border px-5 py-6 sm:px-8 sm:py-8', className)}
    >
      {!aside && <Arch />}
      <div className={cn(aside && 'grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10')}>
        <div className="min-w-0 max-w-3xl">
          {eyebrow ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--qp-gold-text))] rtl:normal-case rtl:tracking-normal">
              {eyebrow}
            </p>
          ) : null}
          <h1
            id={titleId}
            lang={lang}
            dir={dir}
            className="mt-2 font-serif text-3xl font-bold leading-tight tracking-tight text-[rgb(var(--qp-heading))] [overflow-wrap:anywhere] sm:text-4xl rtl:tracking-normal"
          >
            {title}
          </h1>
          {intro ? (
            <p dir={dir} className="mt-3 max-w-2xl text-sm leading-7 text-ink-2 sm:text-base">
              {intro}
            </p>
          ) : null}
          {children}
        </div>
        {aside}
      </div>
    </section>
  );
}
