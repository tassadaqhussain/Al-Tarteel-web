import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Info } from 'lucide-react';
import { findModule } from '@/lib/admin-nav';
import { ModulePage } from '@/components/admin/ModulePage';

/**
 * Routes for admin modules under /admin/<group>/<slug>. Entries with a `resource` show live data from
 * the read-only content API. Static routes (users, email, reciters …) take precedence over this one.
 * Entries still flagged `placeholder` show no data on purpose: nothing here is estimated or sample content.
 */
export default async function AdminModuleRoute({ params }: { params: Promise<{ section: string; page: string }> }) {
  const { section, page } = await params;
  const found = findModule(section, page);
  if (!found) notFound();
  const { group, item } = found;
  return (
    <div className={item.resource ? 'space-y-5' : 'mx-auto max-w-3xl space-y-5'}>
      <header>
        <nav aria-label="Breadcrumb" className="text-xs text-ink-3"><Link href="/admin" className="hover:text-ink">Admin</Link> / {group.label} / <span className="text-ink-2">{item.label}</span></nav>
        <h1 className="mt-1 text-2xl font-semibold text-ink">{item.label}</h1>
      </header>
      {item.resource ? (
        <ModulePage resource={item.resource} label={item.label} />
      ) : (
        <section aria-label={`${item.label} status`} className="flex gap-3 rounded-xl border border-dashed border-line bg-surface p-5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-3" aria-hidden />
          <div className="text-sm">
            <h2 className="font-medium text-ink">Not available yet</h2>
            <p className="mt-1 text-ink-3">{item.reason ?? 'This module has not been built, or the platform does not collect the data it would need. No figures are shown here rather than showing placeholders or estimates.'}</p>
            <p className="mt-3"><Link href="/admin" className="text-brand underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">Back to the dashboard</Link></p>
          </div>
        </section>
      )}
    </div>
  );
}
