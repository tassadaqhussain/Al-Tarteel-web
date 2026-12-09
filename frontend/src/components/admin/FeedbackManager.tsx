'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, Star, Trash2 } from 'lucide-react';
import { adminApi, AdminFeedback, ApiError } from '@/lib/api';
import { FEEDBACK_CATEGORIES, formatAdminDate } from '@/lib/admin-utils';
import { AdminPageHeader } from './AdminShell';
import { DataTable, type Column } from './DataTable';
import { ConfirmDialog, Drawer } from './overlays';
import { cn } from '@/lib/utils';

const CATEGORY_COLORS: Record<string, string> = {
  bug: 'bg-danger-surface text-danger',
  idea: 'bg-info-surface text-info',
  hifz: 'bg-[rgb(var(--ad-green-soft))] text-brand',
  translation: 'bg-warning-surface text-warning',
  other: 'bg-surface-3 text-ink-2',
};

function Chip({ category }: { category: string }) {
  return <span className={cn('rounded-md px-2 py-0.5 text-xs font-medium capitalize', CATEGORY_COLORS[category] ?? CATEGORY_COLORS.other)}>{category}</span>;
}

export function FeedbackManager() {
  const [items, setItems] = useState<AdminFeedback[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminFeedback | null>(null);
  const [confirm, setConfirm] = useState<AdminFeedback[] | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listFeedback({ page, limit: 15, category: category || undefined });
      setItems(res.items);
      setPages(res.pages);
      setTotal(res.total);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [page, category]);

  useEffect(() => {
    void load();
  }, [load]);

  const remove = async (rows: AdminFeedback[]) => {
    try {
      for (const r of rows) await adminApi.deleteFeedback(r.id);
      setNotice(`Deleted ${rows.length} submission${rows.length === 1 ? '' : 's'}.`);
      setDetail(null);
      await load();
    } catch (err) {
      setNotice(err instanceof ApiError ? err.message : 'Delete failed.');
      throw err;
    }
  };

  const columns: Column<AdminFeedback>[] = [
    { key: 'author', header: 'From', primary: true, value: (r) => r.name || 'Anonymous', cell: (r) => <span className="font-medium text-ink">{r.name || 'Anonymous'}</span> },
    { key: 'category', header: 'Category', value: (r) => r.category, cell: (r) => <Chip category={r.category} /> },
    { key: 'rating', header: 'Rating', value: (r) => r.rating ?? '', cell: (r) => (r.rating != null ? <span className="inline-flex items-center gap-1 text-warning"><Star className="h-3.5 w-3.5 fill-current" aria-hidden />{r.rating}/5</span> : <span className="text-ink-faint">—</span>) },
    { key: 'message', header: 'Message', value: (r) => r.message, cell: (r) => <span className="line-clamp-2 max-w-md text-ink-2">{r.message}</span> },
    { key: 'email', header: 'Email', defaultHidden: true, value: (r) => r.email ?? '', cell: (r) => r.email ?? '—' },
    { key: 'page', header: 'Page', defaultHidden: true, value: (r) => r.pageUrl ?? '', cell: (r) => <span className="truncate">{r.pageUrl ?? '—'}</span> },
    { key: 'date', header: 'Received', value: (r) => r.createdAt, cell: (r) => <span className="whitespace-nowrap text-ink-3">{formatAdminDate(r.createdAt)}</span> },
  ];

  return (
    <>
      <AdminPageHeader
        title="Feedback"
        description="Review and manage public feedback submissions from the site."
        action={
          <button type="button" onClick={() => void load()} disabled={loading} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink-2 hover:bg-surface-3">
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} aria-hidden /> Refresh
          </button>
        }
      />
      {notice ? <p role="status" className="mb-4 rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm text-ink-2">{notice}</p> : null}

      <DataTable
        rows={items}
        columns={columns}
        rowKey={(r) => r.id}
        loading={loading}
        error={error}
        onRetry={load}
        searchable
        selectable
        csvName="feedback"
        empty={{ title: 'No feedback yet', description: 'Submissions from the public feedback form will appear here.' }}
        onRowClick={setDetail}
        toolbar={
          <>
            <label htmlFor="fb-cat" className="sr-only">Category</label>
            <select id="fb-cat" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="h-9 rounded-lg border border-line bg-surface px-3 text-sm">
              <option value="">All categories</option>
              {FEEDBACK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <span className="text-xs text-ink-3">{total} total</span>
          </>
        }
        bulkActions={(sel) => (
          <button type="button" onClick={() => setConfirm(sel)} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs font-medium text-danger hover:bg-danger-surface">
            <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
          </button>
        )}
        rowActions={(r) => (
          <button type="button" onClick={() => setConfirm([r])} aria-label={`Delete feedback from ${r.name || 'Anonymous'}`} className="rounded-lg p-1.5 text-ink-3 hover:bg-danger-surface hover:text-danger">
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      />

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-ink-3">
          <span>Page {page} of {pages}</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-line px-3 disabled:opacity-40"><ChevronLeft className="h-4 w-4" />Previous</button>
            <button type="button" disabled={page >= pages || loading} onClick={() => setPage((p) => p + 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-line px-3 disabled:opacity-40">Next<ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      <Drawer
        open={!!detail}
        onOpenChange={(o) => !o && setDetail(null)}
        title="Feedback details"
        description={detail ? formatAdminDate(detail.createdAt) : undefined}
        footer={detail ? (
          <button type="button" onClick={() => setConfirm([detail])} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium text-danger hover:bg-danger-surface"><Trash2 className="h-4 w-4" aria-hidden />Delete</button>
        ) : null}
      >
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Chip category={detail.category} />
              {detail.rating != null && <span className="inline-flex items-center gap-1 text-warning"><Star className="h-3.5 w-3.5 fill-current" aria-hidden />{detail.rating}/5</span>}
            </div>
            <div>
              <p className="font-medium text-ink">{detail.name || 'Anonymous'}</p>
              {detail.email && <a href={`mailto:${detail.email}`} className="text-xs text-brand hover:underline">{detail.email}</a>}
            </div>
            <p className="whitespace-pre-wrap leading-relaxed text-ink-2">{detail.message}</p>
            {detail.pageUrl && <p className="break-all text-xs text-ink-3">Source: {detail.pageUrl}</p>}
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={`Delete ${confirm?.length ?? 0} submission${confirm?.length === 1 ? '' : 's'}?`}
        description="This permanently removes the feedback and cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={() => remove(confirm ?? [])}
      />
    </>
  );
}
