'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { emailApi, type AudienceFilters, type AudiencePage } from '@/lib/email-studio-api';
import { formatAdminDate } from '@/lib/admin-utils';
import { cn } from '@/lib/utils';
import { EmptyState, ErrorState, SkeletonRows, useSection } from '../ui';
import { Btn, CARD, Check, DeliveryStatus, FIELD, useDebounced } from './common';

export function FilterBar({ filters, onChange, languages }: { filters: AudienceFilters; onChange: (f: AudienceFilters) => void; languages: string[] }) {
  const [q, setQ] = useState(filters.q ?? '');
  const debounced = useDebounced(q, 350);
  const latest = useRef(filters);
  latest.current = filters;
  useEffect(() => {
    if (debounced !== (latest.current.q ?? '')) onChange({ ...latest.current, q: debounced || undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const set = (patch: Partial<AudienceFilters>) => onChange({ ...filters, ...patch });
  const toggle = (key: 'newOnly' | 'readers' | 'listeners' | 'hifz' | 'tajweed', text: string) => (
    <Check label={text} checked={Boolean(filters[key])} onChange={(v) => set({ [key]: v || undefined })} />
  );

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[12rem] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-ink-3" aria-hidden />
          <input aria-label="Search by name or email" placeholder="Search name or email" className={cn(FIELD, 'pl-8')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select aria-label="Activity" className={cn(FIELD, 'w-auto')} value={filters.activity ?? ''} onChange={(e) => set({ activity: (e.target.value || undefined) as AudienceFilters['activity'] })}>
          <option value="">Any activity</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select aria-label="Subscription" className={cn(FIELD, 'w-auto')} value={filters.subscription ?? ''} onChange={(e) => set({ subscription: (e.target.value || undefined) as AudienceFilters['subscription'] })}>
          <option value="">Any subscription</option>
          <option value="subscribed">Subscribed</option>
          <option value="unsubscribed">Unsubscribed</option>
          <option value="not_recorded">Not recorded</option>
          <option value="daily">Daily email subscribers</option>
        </select>
        <select aria-label="Language" className={cn(FIELD, 'w-auto')} value={filters.language ?? ''} onChange={(e) => set({ language: e.target.value || undefined })}>
          <option value="">Any language</option>
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {toggle('newOnly', 'New')}
        {toggle('readers', 'Readers')}
        {toggle('listeners', 'Listeners')}
        {toggle('hifz', 'Hifz')}
        {toggle('tajweed', 'Tajweed')}
        <label className="flex items-center gap-1 text-xs text-ink-3">
          Registered from
          <input type="date" className={cn(FIELD, 'h-8 w-36 text-xs')} value={filters.registeredFrom ?? ''} onChange={(e) => set({ registeredFrom: e.target.value || undefined })} />
        </label>
        <label className="flex items-center gap-1 text-xs text-ink-3">
          to
          <input type="date" className={cn(FIELD, 'h-8 w-36 text-xs')} value={filters.registeredTo ?? ''} onChange={(e) => set({ registeredTo: e.target.value || undefined })} />
        </label>
      </div>
    </div>
  );
}

const initials = (name: string | null, email: string) =>
  (name || email)
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export function RecipientDataTable({
  filters,
  onFilters,
  isSelected,
  onToggle,
  onSelectAll,
  selectionText,
  kind = 'marketing',
  refresh = 0,
}: {
  filters: AudienceFilters;
  onFilters: (f: AudienceFilters) => void;
  isSelected: (id: number) => boolean;
  onToggle: (ids: number[], selected: boolean) => void;
  onSelectAll?: (total: number) => void;
  selectionText: string;
  kind?: string;
  refresh?: number;
}) {
  const [page, setPage] = useState(1);
  const key = JSON.stringify(filters);
  useEffect(() => setPage(1), [key]);
  const { data, error, loading, reload } = useSection<AudiencePage>(() => emailApi.audience({ ...filters, page, limit: 25, kind }), [key, page, kind, refresh]);

  const ids = data?.rows.map((r) => r.id) ?? [];
  const pageSelected = ids.length > 0 && ids.every(isSelected);

  return (
    <div className={cn(CARD, 'min-w-0')}>
      <div className="border-b border-line p-3">
        <FilterBar filters={filters} onChange={onFilters} languages={data?.languages ?? []} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2 text-sm">
        <Check label="Select this page" checked={pageSelected} onChange={(v) => onToggle(ids, v)} disabled={!ids.length} />
        <span className="text-ink-3" aria-live="polite">
          {selectionText}
        </span>
        {onSelectAll && data && data.total > 0 ? (
          <Btn small variant="ghost" onClick={() => onSelectAll(data.total)}>
            Select all {data.total} matching, across all pages
          </Btn>
        ) : null}
      </div>

      {error && !data ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !data ? (
        <SkeletonRows rows={6} />
      ) : !data?.rows.length ? (
        <EmptyState title="No users match" description="Change the search or filters." />
      ) : (
        <>
          <div className="hidden overflow-x-auto xl:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink-3">
                  <th className="w-10 p-2">
                    <span className="sr-only">Selected</span>
                  </th>
                  <th className="p-2 font-medium">Name and email</th>
                  <th className="p-2 font-medium">Registered</th>
                  <th className="hidden p-2 font-medium 2xl:table-cell">Language</th>
                  <th className="p-2 font-medium">Last active</th>
                  <th className="p-2 font-medium">Subscription</th>
                  <th className="p-2 font-medium">Eligibility</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((r) => (
                  <tr key={r.id} className={cn('border-b border-line-subtle', isSelected(r.id) && 'bg-[rgb(var(--ad-green-soft))]')}>
                    <td className="p-2 text-center">
                      <input type="checkbox" className="h-4 w-4 accent-[rgb(var(--ad-green))]" aria-label={`Select ${r.email}`} checked={isSelected(r.id)} onChange={(e) => onToggle([r.id], e.target.checked)} />
                    </td>
                    <td className="p-2">
                      <span className="flex items-center gap-2">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-3 text-xs font-semibold text-ink-2" aria-hidden>
                          {initials(r.name, r.email)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-ink">{r.name || '—'}</span>
                          <span className="block truncate text-xs text-ink-3">{r.email}</span>
                        </span>
                      </span>
                    </td>
                    <td className="whitespace-nowrap p-2 text-ink-2">{formatAdminDate(r.registeredAt)}</td>
                    <td className="hidden p-2 text-ink-2 2xl:table-cell">{r.language ?? '—'}</td>
                    <td className="whitespace-nowrap p-2 text-ink-2">{r.lastActiveAt ? formatAdminDate(r.lastActiveAt) : '—'}</td>
                    <td className="p-2">
                      <DeliveryStatus status={r.subscription} />
                    </td>
                    <td className="p-2">
                      <DeliveryStatus status={r.eligibility} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="divide-y divide-line xl:hidden">
            {data.rows.map((r) => (
              <li key={r.id}>
                <label className={cn('flex gap-3 p-3', isSelected(r.id) && 'bg-[rgb(var(--ad-green-soft))]')}>
                  <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[rgb(var(--ad-green))]" checked={isSelected(r.id)} onChange={(e) => onToggle([r.id], e.target.checked)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{r.name || r.email}</span>
                    <span className="block truncate text-xs text-ink-3">{r.email}</span>
                    <span className="mt-1 block text-xs text-ink-3">
                      Joined {formatAdminDate(r.registeredAt)}
                      {r.lastActiveAt ? ` · active ${formatAdminDate(r.lastActiveAt)}` : ''}
                    </span>
                    <span className="mt-1 flex flex-wrap gap-1">
                      <DeliveryStatus status={r.subscription} />
                      <DeliveryStatus status={r.eligibility} />
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </>
      )}

      {data && data.pages > 1 ? (
        <div className="flex items-center justify-between gap-2 border-t border-line px-3 py-2 text-xs text-ink-3">
          <span>
            Page {data.page} of {data.pages} · {data.total} users
          </span>
          <span className="flex gap-1">
            <Btn small aria-label="Previous page" disabled={data.page <= 1} onClick={() => setPage(data.page - 1)}>
              <ChevronLeft aria-hidden />
            </Btn>
            <Btn small aria-label="Next page" disabled={data.page >= data.pages} onClick={() => setPage(data.page + 1)}>
              <ChevronRight aria-hidden />
            </Btn>
          </span>
        </div>
      ) : null}
    </div>
  );
}
