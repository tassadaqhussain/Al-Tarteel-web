import { ArrowRight, Calculator, Scale } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { TOOLS, type ToolId } from '@/lib/tools/registry';
import type { UiDict } from '@/lib/i18n/ui/en';
import { SectionHeading } from './SectionHeading';

const ICONS: Record<ToolId, typeof Calculator> = { zakat: Calculator, inheritance: Scale };

export function ToolCards({ ui }: { ui: UiDict }) {
  const t = ui.tools;
  return (
    <section aria-labelledby="tools-title" className="qp-shell py-8">
      <SectionHeading id="tools-title" title={t.homeTitle} subtitle={ui.homeV3.toolsSub} href="/tools" action={t.viewAll} />
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {TOOLS.map((tool) => {
          const Icon = ICONS[tool.id];
          return (
            <li key={tool.id}>
              <Link href={tool.path} className="qp-panel qp-card-lift flex h-full items-center gap-4 p-4 sm:p-5">
                <span className="qp-icon-teal flex h-16 w-16 shrink-0 items-center justify-center rounded-xl">
                  <Icon className="h-8 w-8" strokeWidth={1.5} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="qp-heading block font-serif text-lg font-bold">{t.items[tool.id].title}</span>
                  <span className="block text-sm text-ink-2">{t.items[tool.id].summary}</span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 text-[var(--accent)] rtl:rotate-180" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
