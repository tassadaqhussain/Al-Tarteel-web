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
    <article className="qp-card group relative flex overflow-hidden transition hover:border-[rgb(var(--c-gold))]/60">
      <div className={cn('relative flex w-28 shrink-0 flex-col items-center justify-center gap-2 overflow-hidden sm:w-32', cover.bg)}>
        <IslamicPattern className={cn('opacity-25', cover.pattern)} size={40} />
        <Icon className={cn('relative h-5 w-5', cover.ink)} strokeWidth={1.5} aria-hidden />
        <span className={cn('relative font-arabic text-2xl leading-none', cover.ink)} dir="rtl" lang="ar">
          {copy.arabic}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <p className="qp-eyebrow">{copy.meta}</p>
        <h3 className="mt-1 font-serif text-base font-bold leading-snug text-ink sm:text-lg">
          <Link href={tool.path} className="after:absolute after:inset-0 group-hover:text-[var(--accent)]">
            {copy.title}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-ink-muted sm:text-sm">{copy.summary}</p>
        <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-bold text-[var(--accent)]">
          {copy.cta}
          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
        </span>
      </div>
    </article>
  );
}
