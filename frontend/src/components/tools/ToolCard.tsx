import Link from '@/components/i18n/LocaleLink';
import { ArrowRight, Coins, Scale } from 'lucide-react';
import { IslamicPattern } from '@/components/journey/IslamicPattern';
import type { UiDict } from '@/lib/i18n/ui/en';
import { TOOLS, type ToolId } from '@/lib/tools/registry';
import { cn } from '@/lib/utils';

/** Same three brand cover treatments as the Learning Plans cards (that module is client-only, so they are repeated here). */
const COVERS = [
  { bg: 'bg-[#064536]', ink: 'text-[#F8F5EE]', pattern: 'text-[#D8C49A]' },
  { bg: 'bg-[#E5EDE5] dark:bg-[#20352C]', ink: 'text-[#064536] dark:text-[#F4F0E7]', pattern: 'text-[#075C46] dark:text-[#C7AB72]' },
  { bg: 'bg-[#F0E9DB] dark:bg-[#182923]', ink: 'text-[#82682E] dark:text-[#C7AB72]', pattern: 'text-[#B29454]' },
] as const;

const ICONS: Record<ToolId, typeof Coins> = { zakat: Coins, inheritance: Scale };

/** Whole-card link in the Learning Plans card style: cover with Arabic title, title, summary, action. */
export function ToolCard({ tool, t }: { tool: (typeof TOOLS)[number]; t: UiDict['tools'] }) {
  const copy = t.items[tool.id];
  const cover = COVERS[tool.cover % COVERS.length];
  const Icon = ICONS[tool.id];
  return (
    <article className="qp-card group relative flex flex-col overflow-hidden shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[rgb(var(--c-gold))]/60 hover:shadow-md">
      <div className={cn('relative flex h-40 items-center justify-center overflow-hidden sm:h-48', cover.bg)}>
        <IslamicPattern className={cn('opacity-25', cover.pattern)} size={56} />
        <div className="relative flex flex-col items-center gap-3">
          <span className={cn('flex h-11 w-11 items-center justify-center rounded-full border border-current/30 bg-white/10', cover.ink)}>
            <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
          </span>
          <span className={cn('font-arabic text-4xl leading-none sm:text-5xl', cover.ink)} dir="rtl" lang="ar">
            {copy.arabic}
          </span>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <p className="qp-eyebrow">{copy.meta}</p>
        <h3 className="mt-1.5 font-serif text-xl font-bold leading-snug text-ink sm:text-2xl">
          <Link href={tool.path} className="after:absolute after:inset-0 group-hover:text-[var(--accent)]">
            {copy.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm leading-6 text-ink-2">{copy.summary}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-[var(--accent)]">
          {copy.cta}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden />
        </span>
      </div>
    </article>
  );
}
