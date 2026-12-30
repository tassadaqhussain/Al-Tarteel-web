import { ArrowRight, Calculator, Scale } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { TOOLS, type ToolId } from '@/lib/tools/registry';
import type { UiDict } from '@/lib/i18n/ui/en';
import { OrnamentalSectionHeading } from './SectionHeading';

const ICONS: Record<ToolId, typeof Calculator> = { zakat: Calculator, inheritance: Scale };

export function ToolCards({ ui }: { ui: UiDict }) {
  const t = ui.tools;
  return (
    <section aria-labelledby="tools-title" className="qp-shell py-8 sm:py-10">
      <OrnamentalSectionHeading
        id="tools-title"
        title="Islamic tools"
        subtitle="Practical, Shariah-aligned tools for your everyday life."
      />

      <ul className="mx-auto grid max-w-4xl grid-cols-1 gap-4 md:grid-cols-2">
        {TOOLS.map((tool) => {
          const Icon = ICONS[tool.id];
          return (
            <li key={tool.id}>
              <Link
                href={tool.path}
                className="qp-card-lift group flex h-full items-center gap-4 rounded-xl border border-line bg-surface p-5"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-2 text-[rgb(var(--qp-gold-text))]">
                  <Icon className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="qp-heading block font-serif text-base font-bold">
                    {t.items[tool.id].title}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-ink-2">
                    {t.items[tool.id].summary}
                  </span>
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)] rtl:rotate-180"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
