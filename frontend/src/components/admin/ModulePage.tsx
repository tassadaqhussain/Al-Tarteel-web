'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { adminApi, type AdminModuleColumn, type AdminModuleData } from '@/lib/api';
import { cn } from '@/lib/utils';
import { DataTable, type Column } from './DataTable';
import { useSection } from './ui';

type Row = AdminModuleData['rows'][number];

function statusClass(v: string) {
  const s = v.toLowerCase();
  if (s === 'complete' || s === 'approved' || s === 'success' || s === 'succeeded') return 'bg-success-surface text-success';
  if (s.startsWith('missing') || s === 'failed' || s === 'disabled') return 'bg-danger-surface text-danger';
  return 'bg-surface-3 text-ink-2';
}

function toColumn(c: AdminModuleColumn): Column<Row> {
  const text = (r: Row) => r[c.key];
  const base = { key: c.key, header: c.label, align: c.align, value: (r: Row) => text(r) };
  switch (c.kind) {
    case 'number':
      return { ...base, cell: (r) => (typeof r[c.key] === 'number' ? (r[c.key] as number).toLocaleString('en-US') : (r[c.key] ?? '–')) };
    case 'arabic':
      return {
        ...base,
        cell: (r) => (
          <span dir="rtl" lang="ar" title={String(r[c.key] ?? '')} className="block max-w-[28rem] truncate font-arabic text-base">
            {r[c.key]}
          </span>
        ),
      };
    case 'date':
      return { ...base, cell: (r) => (r[c.key] ? new Date(String(r[c.key])).toLocaleString() : '–') };
    case 'status':
      return {
        ...base,
        cell: (r) => (r[c.key] ? <span className={cn('inline-flex rounded-md px-2 py-0.5 text-xs font-medium', statusClass(String(r[c.key])))}>{r[c.key]}</span> : '–'),
      };
    default:
      return { ...base, cell: (r) => (r[c.key] === null || r[c.key] === '' ? '–' : r[c.key]) };
  }
}

/** Read-only module backed by `GET /admin/content/:resource` (server-side paging and search). */
export function ModulePage({ resource, label }: { resource: string; label: string }) {
  const [page, setPage] = useState(1);
  const [qInput, setQInput] = useState('');
  const [q, setQ] = useState('');
  const { data, error, loading, reload } = useSection(
    (signal) => adminApi.content(resource, { page, pageSize: 25, q: q || undefined }, signal),
    [resource, page, q],
  );

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const columns = (data?.columns ?? []).map(toColumn);

  return (
    <div className="space-y-5">
      {data && data.summary.length > 0 && (
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {data.summary.map((s) => (
            <div key={s.label} className="rounded-xl border border-line bg-surface p-4">
              <dt className="text-xs font-medium text-ink-3">{s.label}</dt>
              <dd className="mt-1 text-xl font-semibold text-ink">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <DataTable
        rows={data?.rows ?? []}
        columns={columns}
        rowKey={(r) => JSON.stringify(r)}
        loading={loading && !data}
        error={data ? undefined : error}
        onRetry={reload}
        empty={{ title: q ? `No ${label.toLowerCase()} match “${q}”` : `No ${label.toLowerCase()} stored yet` }}
        csvName={resource}
        toolbar={
          <form
            onSubmit={(e) => { e.preventDefault(); setPage(1); setQ(qInput.trim()); }}
            className="relative min-w-[200px] flex-1 sm:max-w-sm"
            role="search"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
            <input
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}…`}
              aria-label={`Search ${label}`}
              className="h-9 w-full rounded-lg border border-line bg-surface-2 pl-9 pr-3 text-sm"
            />
          </form>
        }
      />

      {data && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-3">
          <span>{data.total.toLocaleString('en-US')} {data.total === 1 ? 'row' : 'rows'}</span>
          {pages > 1 && (
            <div className="flex items-center gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface disabled:opacity-40">
                <ChevronLeft className="h-4 w-4" aria-hidden />
              </button>
              <span>Page {page} of {pages}</span>
              <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface disabled:opacity-40">
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          )}
        </div>
      )}
      {data?.note && <p className="text-xs text-ink-3">{data.note}</p>}
    </div>
  );
}
