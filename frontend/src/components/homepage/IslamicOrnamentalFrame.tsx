import { IslamicPattern } from '@/components/journey/IslamicPattern';
import { cn } from '@/lib/utils';

/** Pointed mihrab arch. Stretches horizontally; strokes keep their width. */
const ARCH = 'M0.5 100 V76 C0.5 62 6 56 15 52 C16 38 32 30 55 24 C78 18 93 11 100 1 C107 11 122 18 145 24 C168 30 184 38 185 52 C194 56 199.5 62 199.5 76 V100';

/** Ornamental arch for a featured verse. Decorative only: the content is ordinary HTML. */
export function IslamicOrnamentalFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('relative flex flex-col', className)}>
      <svg aria-hidden focusable="false" viewBox="0 0 200 100" preserveAspectRatio="none" className="block h-24 w-full shrink-0 sm:h-32">
        <path d={`${ARCH} Z`} fill="rgb(var(--c-surface))" />
        <path d={ARCH} fill="none" stroke="rgb(var(--c-gold))" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      {/* Lantern hanging from the point of the arch. */}
      <svg aria-hidden focusable="false" viewBox="0 0 24 56" className="absolute left-1/2 top-3 h-14 w-6 sm:top-4 sm:h-20 sm:w-8 -translate-x-1/2 text-[rgb(var(--c-gold))]" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M12 0v14M6 22c0-6 12-6 12 0M5 22h14l-3 18H8L5 22Zm4 18v5h6v-5M12 45v7M12 27v8" />
      </svg>
      <div className="relative -mt-px flex flex-1 flex-col rounded-b-[14px] border-x border-b border-[rgb(var(--c-gold))] bg-surface">
        <IslamicPattern
          size={22}
          strokeWidth={0.9}
          className="text-[rgb(var(--c-gold))] opacity-25 [mask-image:linear-gradient(to_right,black,transparent_14%,transparent_86%,black)]"
        />
        <div className="relative flex flex-1 flex-col px-6 pb-5 sm:px-12">{children}</div>
      </div>
    </div>
  );
}
