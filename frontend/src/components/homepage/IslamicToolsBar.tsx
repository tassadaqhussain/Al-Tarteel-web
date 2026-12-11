import { Calculator, Scale, Users, Wrench } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { TOOLS, type ToolId } from '@/lib/tools/registry';
import type { UiDict } from '@/lib/i18n/ui/en';

const ICONS: Record<ToolId, typeof Calculator> = { zakat: Calculator, inheritance: Users };

/** Compact utility bar. Only tools in the registry are listed, so no dead links. */
export function IslamicToolsBar({ t }: { t: UiDict['tools'] }) {
  const items = [
    ...TOOLS.map((tool) => ({ href: tool.path, label: t.items[tool.id].title, icon: ICONS[tool.id] })),
    { href: '/tools', label: t.viewAll, icon: Scale },
  ];
  return (
    <section aria-labelledby="tools-title" className="qp-panel flex flex-col overflow-hidden lg:flex-row lg:items-stretch">
      <div className="flex items-center gap-3 px-4 py-3 lg:px-5">
        <span className="qp-icon-coral qp-icon-teal">
          <Wrench className="h-[18px] w-[18px]" aria-hidden />
        </span>
        <h2 id="tools-title" className="qp-heading whitespace-nowrap font-serif text-xl font-bold">
          {t.homeTitle}
        </h2>
      </div>
      <ul className="grid flex-1 grid-cols-2 border-t border-line lg:flex lg:border-t-0">
        {items.map((it) => (
          <li key={it.href} className="border-b border-s border-line max-lg:[&:nth-child(odd)]:border-s-0 max-lg:[&:last-child:nth-child(odd)]:col-span-2 max-lg:last:border-b-0 lg:flex-1 lg:border-b-0">
            <Link href={it.href} className="qp-row flex h-full min-h-14 items-center justify-center gap-2.5 px-3 py-2 text-sm font-medium text-ink">
              <it.icon className="h-5 w-5 shrink-0 text-[rgb(var(--qp-teal))]" strokeWidth={1.5} aria-hidden />
              {it.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
