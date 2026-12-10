'use client';

import Link from 'next/link';
import { emailApi, type Analytics } from '@/lib/email-studio-api';
import { formatAdminNumber } from '@/lib/admin-utils';
import { cn } from '@/lib/utils';
import { DataTable, type Column } from '../DataTable';
import { EmptyState, ErrorState, LineChart, SkeletonCard, useSection } from '../ui';
import { EmailStudioHeader } from './EmailStudioLayout';
import { CARD, DateRange, percent, useDateRange } from './common';

export function EmailAnalytics() {
  const range = useDateRange();
  const { data, error, loading, reload } = useSection(() => emailApi.analytics(range.from, range.to), [range.from, range.to]);
  const t = data?.totals;
  const confirmed = Boolean(data?.webhooks || t?.delivered);

  const cards: [string, string, string?][] = t && data
    ? [
        ['Sent', formatAdminNumber(t.sent), 'Attempted messages'],
        ['Accepted', formatAdminNumber(t.accepted), percent(t.acceptanceRate)],
        ['Delivered', confirmed ? formatAdminNumber(t.delivered) : 'Not available', confirmed ? percent(t.deliveryRate) : 'Needs webhooks'],
        ['Bounced', formatAdminNumber(t.bounced), data.webhooks ? undefined : 'Immediate rejections only'],
        ['Failed', formatAdminNumber(t.failed)],
        ['Open rate', percent(t.openRate), data.tracking.opens ? 'Approximate' : 'Tracking is off'],
        ['Click rate', percent(t.clickRate), data.tracking.clicks ? 'Approximate' : 'Tracking is off'],
        ['Unsubscribe rate', percent(t.unsubscribeRate)],
      ]
    : [];

  type Row = Analytics['campaigns'][number];
  const columns: Column<Row>[] = [
    { key: 'name', header: 'Campaign', primary: true, value: (r) => r.name, cell: (r) => <Link className="font-medium text-ink underline" href={`/admin/email/compose?id=${r.id}`}>{r.name}</Link> },
    { key: 'sent', header: 'Sent', align: 'right', value: (r) => r.sent, cell: (r) => r.sent },
    { key: 'accepted', header: 'Accepted', align: 'right', value: (r) => r.accepted, cell: (r) => r.accepted },
    { key: 'failed', header: 'Failed', align: 'right', value: (r) => r.failed + r.bounced, cell: (r) => r.failed + r.bounced },
    { key: 'open', header: 'Open rate', align: 'right', value: (r) => r.openRate, cell: (r) => percent(r.openRate) },
    { key: 'click', header: 'Click rate', align: 'right', value: (r) => r.clickRate, cell: (r) => percent(r.clickRate) },
    { key: 'unsub', header: 'Unsubscribe rate', align: 'right', value: (r) => r.unsubscribeRate, cell: (r) => percent(r.unsubscribeRate) },
  ];

  const series = data
    ? [
        { key: 'accepted', label: 'Accepted', color: 'rgb(var(--ad-green))' },
        { key: 'failed', label: 'Failed or bounced', color: '#C83C3C' },
        ...(data.tracking.opens ? [{ key: 'opened', label: 'Opened', color: '#B39A62' }] : []),
        ...(data.tracking.clicks ? [{ key: 'clicked', label: 'Clicked', color: '#64748B' }] : []),
      ].map((s) => ({ ...s, points: data.trend.map((d) => ({ day: d.day, value: d[s.key as 'accepted'] })) }))
    : [];

  return (
    <>
      <EmailStudioHeader title="Analytics" description="Measured from your own delivery log. Nothing is estimated." actions={<DateRange from={range.from} to={range.to} onChange={range.set} />} />
      {error && !data ? (
        <div className={CARD}>
          <ErrorState error={error} onRetry={reload} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {!data
              ? Array.from({ length: 8 }, (_, i) => <SkeletonCard key={i} />)
              : cards.map(([title, value, hint]) => (
                  <div key={title} className={cn(CARD, 'p-3')}>
                    <p className="text-xs text-ink-3">{title}</p>
                    <p className={cn('mt-1 font-semibold tabular-nums text-ink', value === 'Not available' ? 'text-sm' : 'text-xl')}>{value}</p>
                    {hint ? <p className="mt-0.5 text-xs text-ink-3">{hint}</p> : null}
                  </div>
                ))}
          </div>
          <section className={cn(CARD, 'mt-4 p-4')}>
            <h2 className="mb-2 text-sm font-semibold text-ink">Delivery trend</h2>
            {!data ? <SkeletonCard lines={6} /> : t?.sent ? <LineChart series={series} /> : <EmptyState title="Nothing sent in this period" />}
          </section>
          <section className="mt-4">
            <h2 className="mb-2 text-sm font-semibold text-ink">Campaign comparison</h2>
            <DataTable rows={data?.campaigns ?? []} columns={columns} rowKey={(r) => r.id} loading={loading} csvName="email-campaigns" empty={{ title: 'No campaigns in this period' }} />
          </section>
          <section className={cn(CARD, 'mt-4 p-4 text-sm text-ink-3')}>
            <h2 className="mb-1 font-semibold text-ink">How accurate is this?</h2>
            <ul className="list-disc space-y-1 ps-5">
              <li>Accepted means your SMTP server took the message, not that it reached the inbox.</li>
              <li>Opens rely on an image. Apple Mail Privacy Protection loads it automatically and other apps block it, so open rates can be far too high or too low.</li>
              <li>Security scanners may follow links, which can inflate clicks.</li>
              <li>Tracking is off unless you enable it under Email Settings → Tracking.</li>
            </ul>
          </section>
        </>
      )}
    </>
  );
}
