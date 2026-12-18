import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Info } from 'lucide-react';
import { findPlaceholder } from '@/lib/admin-nav';

/**
 * Routes for admin modules that are not built yet. Static routes (users, email, reciters …) take
 * precedence, so this only renders for entries flagged `placeholder` in admin-nav. It shows no data on
 * purpose: nothing here is estimated or sample content.
 */
export default async function AdminPlaceholderPage({ params }: { params: Promise<{ section: string; page: string }> }) {
  const { section, page } = await params;
  const found = findPlaceholder(section, page);
  if (!found) notFound();
  const { group, item } = found;
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <nav aria-label="Breadcrumb" className="text-xs text-ink-3"><Link href="/admin" className="hover:text-ink">Admin</Link> / {group.label} / <span className="text-ink-2">{item.label}</span></nav>
        <h1 className="mt-1 text-2xl font-semibold text-ink">{item.label}</h1>
      </header>
      <section className="flex gap-3 rounded-xl border border-dashed border-line bg-surface p-5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-3" aria-hidden />
        <div className="text-sm">
          <p className="font-medium text-ink">Not available yet</p>
          <p className="mt-1 text-ink-3">This module has not been built, or the platform does not collect the data it would need. No figures are shown here rather than showing placeholders or estimates.</p>
          <p className="mt-3"><Link href="/admin" className="text-brand hover:underline">Back to the dashboard</Link></p>
        </div>
      </section>
    </div>
  );
}
