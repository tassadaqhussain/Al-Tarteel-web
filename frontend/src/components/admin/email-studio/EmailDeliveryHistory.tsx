'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { RotateCcw } from 'lucide-react';
import { emailApi, type MessageRow } from '@/lib/email-studio-api';
import { formatAdminDate } from '@/lib/admin-utils';
import { cn } from '@/lib/utils';
import { DataTable, type Column } from '../DataTable';
import { Drawer } from '../overlays';
import { ErrorState, SkeletonCard, useSection } from '../ui';
import { EmailStudioHeader } from './EmailStudioLayout';
import { inZone } from './ScheduleEmailDialog';
import { Btn, CARD, DeliveryStatus, EmailFrame, errorText, FIELD, label, NoticeBar, useDebounced, type Notice } from './common';

const STATUSES = ['queued', 'sending', 'accepted', 'delivered', 'bounced', 'failed', 'suppressed', 'cancelled'];

export function EmailDeliveryHistory() {
  const initial = Number(useSearchParams().get('campaignId')) || undefined;
  const [filters, setFilters] = useState({ q: '', status: '', provider: '', campaignId: initial, from: '', to: '' });
  const [page, setPage] = useState(1);
  const query = useDebounced(JSON.stringify(filters), 300);
  useEffect(() => setPage(1), [query]);
  const { data, error, loading, reload } = useSection(() => emailApi.messages({ ...JSON.parse(query), page }), [query, page]);
  const [openId, setOpenId] = useState<number | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const set = (patch: Partial<typeof filters>) => setFilters((f) => ({ ...f, ...patch }));

  const retry = async (id: number) => {
    setNotice(null);
    try {
      await emailApi.retryMessage(id);
      setNotice({ tone: 'success', text: 'Message queued again.' });
      setOpenId(null);
      reload();
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) });
    }
  };

  const columns: Column<MessageRow>[] = [
    { key: 'campaign', header: 'Campaign', value: (r) => r.campaignName, cell: (r) => r.campaignName ?? (r.kind === 'test' ? 'Test' : 'Automation') },
    { key: 'recipient', header: 'Recipient', primary: true, value: (r) => r.email, cell: (r) => <span className="font-medium text-ink">{r.email}</span> },
    { key: 'subject', header: 'Subject', value: (r) => r.subject, cell: (r) => <span className="line-clamp-1 max-w-[200px]" dir="auto">{r.subject}</span> },
    { key: 'provider', header: 'Provider', value: (r) => r.provider, cell: (r) => (r.provider ? label(r.provider) : '—') },
    { key: 'status', header: 'Status', value: (r) => r.status, cell: (r) => <DeliveryStatus status={r.status} /> },
    { key: 'sent', header: 'Sent', value: (r) => r.sentAt, cell: (r) => <span className="whitespace-nowrap">{r.sentAt ? formatAdminDate(r.sentAt) : '—'}</span> },
    { key: 'delivered', header: 'Delivered', value: (r) => r.deliveredAt, cell: (r) => <span className="whitespace-nowrap">{r.deliveredAt ? formatAdminDate(r.deliveredAt) : '—'}</span> },
    { key: 'retries', header: 'Retries', align: 'right', value: (r) => r.attempts, cell: (r) => Math.max(0, r.attempts - 1) },
    { key: 'error', header: 'Error', value: (r) => r.lastError, cell: (r) => <span className="line-clamp-1 max-w-[180px] text-xs text-danger">{r.lastError ?? ''}</span> },
  ];

  return (
    <>
      <EmailStudioHeader
        title="Email History"
        description="Every message, one row per recipient. “Accepted” means your mail server took it; “Delivered” and later bounces need provider webhooks."
      />
      <NoticeBar notice={notice} onClose={() => setNotice(null)} />
      <div className={cn(CARD, 'mb-3 flex flex-wrap gap-2 p-3')}>
        <input aria-label="Search recipient or subject" placeholder="Search recipient or subject" className={cn(FIELD, 'min-w-[12rem] flex-1')} value={filters.q} onChange={(e) => set({ q: e.target.value })} />
        <select aria-label="Campaign" className={cn(FIELD, 'w-auto max-w-[14rem]')} value={filters.campaignId ?? ''} onChange={(e) => set({ campaignId: Number(e.target.value) || undefined })}>
          <option value="">All campaigns</option>
          {data?.campaigns.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select aria-label="Status" className={cn(FIELD, 'w-auto')} value={filters.status} onChange={(e) => set({ status: e.target.value })}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{label(s)}</option>
          ))}
        </select>
        <select aria-label="Provider" className={cn(FIELD, 'w-auto')} value={filters.provider} onChange={(e) => set({ provider: e.target.value })}>
          <option value="">All providers</option>
          {data?.providers.map((p) => (
            <option key={p} value={p}>{label(p)}</option>
          ))}
        </select>
        <input type="date" aria-label="From date" className={cn(FIELD, 'w-auto')} value={filters.from} onChange={(e) => set({ from: e.target.value })} />
        <input type="date" aria-label="To date" className={cn(FIELD, 'w-auto')} value={filters.to} onChange={(e) => set({ to: e.target.value })} />
      </div>
      <DataTable
        rows={data?.items ?? []}
        columns={columns}
        rowKey={(r) => r.id}
        loading={loading}
        error={error}
        onRetry={reload}
        onRowClick={(r) => setOpenId(r.id)}
        empty={{ title: 'No messages', description: 'Sent email will appear here.' }}
        pageSize={50}
        rowActions={(r) => (
          <span className="inline-flex gap-1">
            <Btn small variant="ghost" onClick={() => setOpenId(r.id)}>Details</Btn>
            {r.status === 'failed' ? (
              <Btn small aria-label={`Retry ${r.email}`} onClick={() => void retry(r.id)}>
                <RotateCcw aria-hidden /> Retry
              </Btn>
            ) : null}
          </span>
        )}
      />
      {data && data.pages > 1 ? (
        <div className="mt-2 flex items-center justify-end gap-2 text-xs text-ink-3">
          Page {data.page} of {data.pages} · {data.total} messages
          <Btn small disabled={data.page <= 1} onClick={() => setPage(data.page - 1)}>Previous</Btn>
          <Btn small disabled={data.page >= data.pages} onClick={() => setPage(data.page + 1)}>Next</Btn>
        </div>
      ) : null}
      <Drawer open={openId !== null} onOpenChange={(o) => !o && setOpenId(null)} title="Message details" width="max-w-xl">
        {openId !== null ? <Detail id={openId} onRetry={() => void retry(openId)} /> : null}
      </Drawer>
    </>
  );
}

function Detail({ id, onRetry }: { id: number; onRetry: () => void }) {
  const { data, error, reload } = useSection(() => emailApi.message(id), [id]);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data || data.id !== id) return <SkeletonCard lines={8} />;
  const when = (v: string | null) => (v ? inZone(v) : '—');
  const facts: [string, string][] = [
    ['Recipient', data.email],
    ['Subject', data.subject],
    ['Type', label(data.kind)],
    ['Provider', data.provider ? label(data.provider) : '—'],
    ['Message ID', data.providerId ?? '—'],
    ['Queued', when(data.createdAt)],
    ['Accepted', when(data.sentAt)],
    ['Delivered', when(data.deliveredAt)],
    ['Opened', when(data.openedAt)],
    ['Clicked', when(data.clickedAt)],
    ['Unsubscribed', when(data.unsubscribedAt)],
    ['Attempts', String(data.attempts)],
    ['Last error', data.lastError ?? '—'],
  ];
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <DeliveryStatus status={data.status} />
        {data.campaign ? (
          <Link className="text-sm underline" href={`/admin/email/compose?id=${data.campaign.id}`}>{data.campaign.name}</Link>
        ) : null}
        {data.status === 'failed' ? (
          <Btn small className="ml-auto" onClick={onRetry}>
            <RotateCcw aria-hidden /> Retry
          </Btn>
        ) : null}
      </div>
      <dl className="space-y-1 text-sm">
        {facts.map(([k, v]) => (
          <div key={k} className="flex gap-3">
            <dt className="w-28 shrink-0 text-ink-3">{k}</dt>
            <dd className="min-w-0 break-words text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      {data.previewHtml ? <EmailFrame html={data.previewHtml} className="h-[480px] rounded-lg border border-line" /> : null}
    </div>
  );
}
