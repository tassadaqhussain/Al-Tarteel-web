import { Calculator, ChevronRight, Scale } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { TOOLS, type ToolId } from '@/lib/tools/registry';
import type { UiDict } from '@/lib/i18n/ui/en';
import { SectionHeading } from './SectionHeading';

const ICONS: Record<ToolId, typeof Calculator> = { zakat: Calculator, inheritance: Scale };

export function ToolCards({ ui }: { ui: UiDict }) {
  const t = ui.tools;
  return (
    <section aria-labelledby="tools-title" className="flex min-w-0 flex-col">
      <SectionHeading id="tools-title" title={t.homeTitle} href="/tools" action={t.viewAll} />
      <ul className="grid gap-2">
        {TOOLS.map((tool) => {
          const Icon = ICONS[tool.id];
          return (
            <li key={tool.id}>
              <Link href={tool.path} className="qp-card-lift flex items-center gap-3 rounded-lg border border-line bg-surface p-3">
                <Icon className="h-9 w-9 shrink-0 text-[rgb(var(--qp-gold-text))]" strokeWidth={1.5} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="qp-heading block font-serif text-base font-bold">{t.items[tool.id].title}</span>
                  <span className="line-clamp-2 text-xs leading-snug text-ink-2">{t.items[tool.id].summary}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-ink-2 rtl:rotate-180" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
