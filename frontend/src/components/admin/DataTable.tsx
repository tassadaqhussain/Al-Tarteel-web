'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Columns3, Download, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EmptyState, ErrorState, SkeletonRows } from './ui';

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Value used for sorting / CSV. Omit to make the column non-sortable and excluded from CSV. */
  value?: (row: T) => string | number | null | undefined;
  align?: 'right';
  defaultHidden?: boolean;
  /** Show as the card title on mobile. */
  primary?: boolean;
};

type Props<T> = {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string | number;
  loading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  empty?: { title: string; description?: string };
  /** Client-side search over `value()` of columns. Omit when the server filters. */
  searchable?: boolean;
  toolbar?: ReactNode;
  rowActions?: (row: T) => ReactNode;
  onRowClick?: (row: T) => void;
  selectable?: boolean;
  bulkActions?: (selected: T[], clear: () => void) => ReactNode;
  /** Client-side pagination size. Omit when the server paginates. */
  pageSize?: number;
  csvName?: string;
  dense?: boolean;
};

function csvCell(v: unknown) {
  return `"${String(v ?? '').replace(/"/g, '""')}"`;
}

export function DataTable<T>({
  rows, columns, rowKey, loading, error, onRetry, empty, searchable, toolbar, rowActions, onRowClick,
  selectable, bulkActions, pageSize, csvName, dense,
}: Props<T>) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set(columns.filter((c) => c.defaultHidden).map((c) => c.key)));
  const [colsOpen, setColsOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string | number>>(new Set());
  const [page, setPage] = useState(0);
  const [compact, setCompact] = useState(!!dense);

  const visible = columns.filter((c) => !hidden.has(c.key));

  const processed = useMemo(() => {
    let out = rows;
    const t = q.trim().toLowerCase();
    if (searchable && t) {
      out = out.filter((r) => columns.some((c) => String(c.value?.(r) ?? '').toLowerCase().includes(t)));
    }
    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      if (col?.value) {
        const f = col.value;
        out = [...out].sort((a, b) => {
          const x = f(a) ?? '';
          const y = f(b) ?? '';
          const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
          return sort.dir === 'asc' ? r : -r;
        });
      }
    }
    return out;
  }, [rows, q, sort, columns, searchable]);

  const pages = pageSize ? Math.max(1, Math.ceil(processed.length / pageSize)) : 1;
  const safePage = Math.min(page, pages - 1);
  const shown = pageSize ? processed.slice(safePage * pageSize, (safePage + 1) * pageSize) : processed;
  const selectedRows = rows.filter((r) => selected.has(rowKey(r)));
  const allOnPage = shown.length > 0 && shown.every((r) => selected.has(rowKey(r)));

  const exportCsv = () => {
    const cols = columns.filter((c) => c.value);
    const lines = [cols.map((c) => csvCell(c.header)).join(','), ...processed.map((r) => cols.map((c) => csvCell(c.value!(r))).join(','))];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' }));
    a.download = `${csvName ?? 'export'}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const toggleSort = (key: string) =>
    setSort((s) => (s?.key !== key ? { key, dir: 'asc' } : s.dir === 'asc' ? { key, dir: 'desc' } : null));

  const hasActions = !!rowActions;
  const primary = columns.find((c) => c.primary) ?? columns[0];

  return (
    <div className="rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center gap-2 border-b border-line-subtle p-3">
        {searchable && (
          <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search…" aria-label="Search table" className="h-9 w-full rounded-lg border border-line bg-surface-2 pl-9 pr-3 text-sm" />
          </div>
        )}
        {toolbar}
        <div className="ml-auto flex items-center gap-2">
          {selectable && selectedRows.length > 0 && bulkActions ? (
            <span className="flex items-center gap-2 text-xs text-ink-3">{selectedRows.length} selected {bulkActions(selectedRows, () => setSelected(new Set()))}</span>
          ) : null}
          <button type="button" onClick={() => setCompact((c) => !c)} className="h-9 rounded-lg border border-line px-3 text-xs font-medium text-ink-2 hover:bg-surface-3" aria-pressed={compact}>
            {compact ? 'Comfortable' : 'Compact'}
          </button>
          <div className="relative">
            <button type="button" onClick={() => setColsOpen((o) => !o)} aria-expanded={colsOpen} aria-label="Column visibility" className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-2 hover:bg-surface-3">
              <Columns3 className="h-4 w-4" />
            </button>
            {colsOpen && (
              <div className="absolute right-0 top-10 z-30 w-48 rounded-lg border border-line bg-surface p-2 shadow-lg">
                {columns.map((c) => (
                  <label key={c.key} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-surface-3">
                    <input type="checkbox" checked={!hidden.has(c.key)} onChange={() => setHidden((h) => { const n = new Set(h); if (n.has(c.key)) n.delete(c.key); else n.add(c.key); return n; })} />
                    {c.header}
                  </label>
                ))}
              </div>
            )}
          </div>
          {csvName && (
            <button type="button" onClick={exportCsv} disabled={processed.length === 0} aria-label="Export CSV" className="flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-medium text-ink-2 hover:bg-surface-3 disabled:opacity-50">
              <Download className="h-4 w-4" /> CSV
            </button>
          )}
        </div>
      </div>

      {loading && rows.length === 0 ? (
        <div className="p-4"><SkeletonRows rows={6} /></div>
      ) : error && rows.length === 0 ? (
        <ErrorState error={error} onRetry={onRetry} />
      ) : processed.length === 0 ? (
        <EmptyState title={q ? 'No matches' : empty?.title ?? 'Nothing here yet'} description={q ? 'Try a different search term.' : empty?.description} />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden max-h-[70vh] overflow-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 bg-surface-2 text-xs text-ink-3">
                <tr>
                  {selectable && (
                    <th className="w-10 px-3 py-2.5">
                      <input type="checkbox" aria-label="Select all on page" checked={allOnPage} onChange={() => setSelected((s) => { const n = new Set(s); shown.forEach((r) => (allOnPage ? n.delete(rowKey(r)) : n.add(rowKey(r)))); return n; })} />
                    </th>
                  )}
                  {visible.map((c) => {
                    const active = sort?.key === c.key;
                    return (
                      <th key={c.key} scope="col" aria-sort={active ? (sort!.dir === 'asc' ? 'ascending' : 'descending') : undefined} className={cn('px-4 py-2.5 font-medium', c.align === 'right' && 'text-right')}>
                        {c.value ? (
                          <button type="button" onClick={() => toggleSort(c.key)} className="inline-flex items-center gap-1 hover:text-ink">
                            {c.header}
                            {active ? (sort!.dir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />) : null}
                          </button>
                        ) : c.header}
                      </th>
                    );
                  })}
                  {hasActions && <th className="px-4 py-2.5"><span className="sr-only">Actions</span></th>}
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={rowKey(r)} onClick={onRowClick ? () => onRowClick(r) : undefined} className={cn('border-t border-line-subtle hover:bg-surface-2', onRowClick && 'cursor-pointer')}>
                    {selectable && (
                      <td className="px-3" onClick={(e) => e.stopPropagation()}>
                        <input type="checkbox" aria-label="Select row" checked={selected.has(rowKey(r))} onChange={() => setSelected((s) => { const n = new Set(s); const k = rowKey(r); if (n.has(k)) n.delete(k); else n.add(k); return n; })} />
                      </td>
                    )}
                    {visible.map((c) => (
                      <td key={c.key} className={cn('px-4', compact ? 'py-1.5' : 'py-3', c.align === 'right' && 'text-right tabular-nums')}>{c.cell(r)}</td>
                    ))}
                    {hasActions && <td className="px-4 text-right" onClick={(e) => e.stopPropagation()}>{rowActions!(r)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="divide-y divide-line-subtle md:hidden">
            {shown.map((r) => (
              <li key={rowKey(r)} className="space-y-2 p-4" onClick={onRowClick ? () => onRowClick(r) : undefined}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 font-medium text-ink">{primary.cell(r)}</div>
                  {hasActions && <div onClick={(e) => e.stopPropagation()}>{rowActions!(r)}</div>}
                </div>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                  {visible.filter((c) => c !== primary).map((c) => (
                    <div key={c.key}><dt className="text-ink-faint">{c.header}</dt><dd className="text-ink-2">{c.cell(r)}</dd></div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}

      {pageSize && processed.length > pageSize && (
        <div className="flex items-center justify-between border-t border-line-subtle px-4 py-2.5 text-xs text-ink-3">
          <span>{safePage * pageSize + 1}–{Math.min((safePage + 1) * pageSize, processed.length)} of {processed.length}</span>
          <div className="flex gap-1">
            <button type="button" aria-label="Previous page" disabled={safePage === 0} onClick={() => setPage(safePage - 1)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-line disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" aria-label="Next page" disabled={safePage >= pages - 1} onClick={() => setPage(safePage + 1)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-line disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
