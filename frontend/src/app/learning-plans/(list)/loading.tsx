import { LearningSurface } from '@/components/learning/LearningSurface';

/** Skeleton shaped like the plan grid: cover block, title lines, footer row. */
export default function Loading() {
  return (
    <LearningSurface className="min-h-screen">
      <div className="ql-shell pt-6" aria-busy="true">
        <div className="h-[170px] animate-pulse rounded-[14px] bg-[rgb(var(--qc-soft-gold))] sm:h-[220px]" />
        <div className="mt-5 h-12 animate-pulse rounded-lg bg-[rgb(var(--c-surface-2))]" />
        <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="ql-card overflow-hidden">
              <div className="h-[132px] animate-pulse bg-[rgb(var(--qc-soft-gold))]" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-24 animate-pulse rounded bg-[rgb(var(--c-surface-2))]" />
                <div className="h-5 w-4/5 animate-pulse rounded bg-[rgb(var(--c-surface-2))]" />
                <div className="h-4 w-full animate-pulse rounded bg-[rgb(var(--c-surface-2))]" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-[rgb(var(--c-surface-2))]" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </LearningSurface>
  );
}
