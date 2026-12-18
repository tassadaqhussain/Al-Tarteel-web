'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { EmptyState, ErrorState, SkeletonRows, useSection } from '@/components/admin/ui';
import { usersApi, formatDate } from '@/lib/admin-users-api';
import { actionLabel } from './UserProfile';

/** Cross-user feed of administrative actions. Read from the audit log — nothing is inferred or sampled. */
export function UserActivityFeed() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useSection(() => usersApi.audit(undefined, page), [page]);
  const pages = data ? Math.max(1, Math.ceil(data.total / 50)) : 1;
  return (
    <div className="mx-auto max-w-[1100px] space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <nav aria-label="Breadcrumb" className="text-xs text-ink-3"><Link href="/admin" className="hover:text-ink">Admin</Link> / <Link href="/admin/users" className="hover:text-ink">Users</Link> / <span className="text-ink-2">User Activity</span></nav>
          <h1 className="mt-1 text-2xl font-semibold text-ink">User Activity</h1>
          <p className="mt-1 text-sm text-ink-3">Administrative actions on user accounts, newest first. Reading and learning activity for one person is on their profile.</p>
        </div>
        <button type="button" onClick={reload} className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink-2 hover:bg-surface-3"><RefreshCw className="h-4 w-4" aria-hidden />Refresh</button>
      </header>
      <section className="rounded-xl border border-line bg-surface">
        {loading && !data ? <div className="p-4"><SkeletonRows rows={8} /></div> : error && !data ? <ErrorState error={error} onRetry={reload} /> : !data || data.items.length === 0 ? <EmptyState title="No administrative actions yet" description="Actions such as suspensions, role changes and exports will appear here." /> : (
          <>
            <ul className="divide-y divide-line-subtle">
              {data.items.map((a) => (
                <li key={a.id} className="flex flex-wrap items-start justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{actionLabel(a.action)}{a.targetUserId ? <> · <Link href={`/admin/users/${a.targetUserId}`} className="text-brand hover:underline">user #{a.targetUserId}</Link></> : null}</p>
                    <p className="text-xs text-ink-3">by {a.actorEmail ?? 'unknown admin'}{a.reason ? ` — “${a.reason}”` : ''}</p>
                  </div>
                  <time dateTime={a.createdAt} className="shrink-0 text-xs text-ink-3">{formatDate(a.createdAt, true)}</time>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-line-subtle px-4 py-2.5 text-xs text-ink-3">
              <span>{data.total.toLocaleString()} entries</span>
              <div className="flex items-center gap-2"><span>Page {page} of {pages}</span>
                <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-line disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                <button type="button" aria-label="Next page" disabled={page >= pages} onClick={() => setPage(page + 1)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-line disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
