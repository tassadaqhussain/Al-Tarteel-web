import type { ReactNode } from 'react';

/** Gold geometric corner, mirrored into all four corners. */
function Corner({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 64 64"
      className={`pointer-events-none absolute h-10 w-10 sm:h-14 sm:w-14 ${className}`}
      fill="none"
      stroke="rgb(var(--qr-gold))"
      strokeWidth="1"
      opacity="0.7"
    >
      <path d="M2 62V2h60" />
      <path d="M8 48V8h40" />
      <path d="M14 14h14v14H14zM21 11.1L30.9 21 21 30.9 11.1 21z" />
      <path d="M2 40l6-6M40 2l-6 6" />
    </svg>
  );
}

/** Pointed-arch skyline (arches, a dome and a minaret) drawn once per side. */
function Skyline({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 220 200"
      className={`pointer-events-none absolute bottom-0 hidden h-[88%] w-auto sm:block ${className}`}
      fill="none"
      stroke="rgb(var(--qr-gold))"
      strokeWidth="1.2"
    >
      <path d="M10 200V90Q10 50 50 20Q90 50 90 90V200" opacity="0.8" />
      <path d="M24 200V94Q24 62 50 40Q76 62 76 94V200" opacity="0.45" />
      <path d="M96 200V120Q96 96 128 70Q160 96 160 120V200" opacity="0.8" />
      <path d="M106 200V122Q106 104 128 86Q150 104 150 122V200" opacity="0.4" />
      <path d="M128 70V56" opacity="0.8" />
      <circle cx="128" cy="52" r="3.5" fill="rgb(var(--qr-gold))" stroke="none" opacity="0.8" />
      <path d="M170 200V70h14v130" opacity="0.7" />
      <path d="M167 70h20L177 44Z" opacity="0.7" />
      <path d="M177 44V32" opacity="0.7" />
      <path d="M0 200h220" opacity="0.5" />
    </svg>
  );
}

/** Warm ivory banner with gold corners and an architectural illustration on both sides. */
export function LearningHero({ label, title, intro, children }: { label: string; title: string; intro: string; children?: ReactNode }) {
  return (
    <section aria-labelledby="learning-title" className="ql-shell pt-3">
      <div className="relative isolate overflow-hidden rounded-[14px] border border-[rgb(var(--qr-gold)/0.6)] bg-[rgb(var(--qc-soft-gold))]">
        <Corner className="left-1.5 top-1.5" />
        <Corner className="bottom-1.5 left-1.5 -scale-y-100" />
        <Corner className="right-1.5 top-1.5 -scale-x-100" />
        <Corner className="bottom-1.5 right-1.5 -scale-100" />
        <Skyline className="left-6 opacity-60 lg:left-12" />
        <Skyline className="right-6 -scale-x-100 opacity-60 lg:right-12" />
        <div className="relative mx-auto flex min-h-[150px] max-w-2xl flex-col items-center justify-center px-3 py-3 text-center sm:min-h-[220px] sm:px-12 sm:py-8">
          <p className="ql-ui text-xs font-semibold uppercase tracking-[0.18em] text-[rgb(var(--qr-gold-text))]">{label}</p>
          <h1 id="learning-title" className="ql-title mt-1 font-serif text-[28px] font-bold leading-tight text-[rgb(var(--qp-heading))] sm:text-[40px]">
            {title}
          </h1>
          <p className="ql-body mt-1.5 max-w-xl text-[12.5px] leading-[1.2rem] text-ink-2 sm:mt-2 sm:text-base sm:leading-7">{intro}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
