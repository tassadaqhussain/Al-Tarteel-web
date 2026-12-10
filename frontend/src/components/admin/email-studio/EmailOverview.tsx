'use client';

import { useRouter } from 'next/navigation';
import {
  AlertTriangle, CalendarClock, Copy, Eye, FilePlus2, LayoutTemplate, MailCheck, PenSquare, Send, Server, Trash2, Upload,
  UserCheck, Users,
} from 'lucide-react';
import { emailApi, type CampaignRow } from '@/lib/email-studio-api';
import { formatAdminDate, formatAdminNumber } from '@/lib/admin-utils';
import { AdminStatCard } from '../AdminShell';
import { DataTable, type Column } from '../DataTable';
import { useConfirm } from '../overlays';
import { ErrorState, SkeletonCard, StatusIndicator, useSection } from '../ui';
import { EmailStudioHeader } from './EmailStudioLayout';
import { BtnLink, Btn, CARD, DateRange, DeliveryStatus, errorText, label, NoticeBar, percent, useDateRange, type Notice } from './common';
import { useState } from 'react';

const QUICK = [
  { href: '/admin/email/compose', label: 'Create email', icon: PenSquare },
  { href: '/admin/email/templates/new', label: 'Create template', icon: FilePlus2 },
  { href: '/admin/email/audience?tab=imports', label: 'Import recipients', icon: Upload },
  { href: '/admin/email/settings?tab=providers', label: 'Send test', icon: Send },
  { href: '/admin/email/compose', label: 'Schedule an email', icon: CalendarClock },
  { href: '/admin/email/settings?tab=providers', label: 'Configure provider', icon: Server },
];

export function EmailOverview() {
  const router = useRouter();
  const range = useDateRange();
  const { data, error, loading, reload } = useSection(() => emailApi.overview(range.from, range.to), [range.from, range.to]);
  const { ask, dialog } = useConfirm();
  const [notice, setNotice] = useState<Notice>(null);

  const act = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      reload();
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) });
    }
  };

  const columns: Column<CampaignRow>[] = [
    { key: 'name', header: 'Campaign', primary: true, value: (r) => r.name, cell: (r) => <span className="font-medium text-ink">{r.name}</span> },
    { key: 'subject', header: 'Subject', value: (r) => r.subject, cell: (r) => <span className="line-clamp-1 max-w-[220px]">{r.subject || '—'}</span> },
    { key: 'type', header: 'Type', value: (r) => r.category, cell: (r) => label(r.category) },
    { key: 'recipients', header: 'Recipients', align: 'right', value: (r) => r.recipientCount, cell: (r) => (r.startedAt ? r.recipientCount : '—') },
    { key: 'sent', header: 'Sent date', value: (r) => r.startedAt ?? '', cell: (r) => (r.startedAt ? formatAdminDate(r.startedAt) : r.scheduledAt ? `Due ${formatAdminDate(r.scheduledAt)}` : '—') },
    { key: 'status', header: 'Status', value: (r) => r.status, cell: (r) => <DeliveryStatus status={r.status} /> },
    { key: 'open', header: 'Open rate', align: 'right', cell: (r) => <span className="text-xs">{r.openRate == null ? '—' : percent(r.openRate)}</span> },
    { key: 'click', header: 'Click rate', align: 'right', cell: (r) => <span className="text-xs">{r.clickRate == null ? '—' : percent(r.clickRate)}</span> },
  ];

  const t = data?.totals;
  const smtp = data?.smtp;
  const failing = smtp?.lastErrorAt && (!smtp.lastSuccessAt || smtp.lastErrorAt > smtp.lastSuccessAt);

  return (
    <>
      {dialog}
      <EmailStudioHeader
        title="Email Studio"
        description="Create, personalize and deliver meaningful emails to your QuranPilot community."
        actions={
          <>
            <BtnLink href="/admin/email/compose" variant="primary">
              <PenSquare aria-hidden /> Create Email
            </BtnLink>
            <BtnLink href="/admin/email/templates">
              <LayoutTemplate aria-hidden /> Manage Templates
            </BtnLink>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <DateRange from={range.from} to={range.to} onChange={range.set} />
        {smtp ? (
          <StatusIndicator
            state={!smtp.configured ? 'offline' : failing ? 'degraded' : 'healthy'}
            label={!smtp.configured ? 'SMTP not configured' : failing ? 'SMTP: last send failed' : `SMTP ready (${smtp.source === 'env' ? 'environment' : label(smtp.provider)})`}
          />
        ) : null}
      </div>
      <NoticeBar notice={notice} onClose={() => setNotice(null)} />

      {error && !data ? (
        <div className={CARD}>
          <ErrorState error={error} onRetry={reload} />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-6">
          {!data || !t ? (
            Array.from({ length: 6 }, (_, i) => <SkeletonCard key={i} />)
          ) : (
            <>
              <AdminStatCard label="Registered users" value={formatAdminNumber(data.registeredUsers)} icon={Users} />
              <AdminStatCard label="Eligible recipients" value={formatAdminNumber(data.eligibleRecipients)} icon={UserCheck} accent="slate" hint={data.requireConsent ? 'With recorded consent' : 'Not blocked or opted out'} />
              <AdminStatCard label="Templates" value={data.templates} icon={LayoutTemplate} accent="slate" />
              <AdminStatCard label="Sent" value={formatAdminNumber(t.sent)} icon={Send} hint="In date range" />
              <AdminStatCard
                label={t.deliveryRate == null ? 'Accepted by server' : 'Delivery rate'}
                value={t.sent ? percent(t.deliveryRate ?? t.acceptanceRate) : '—'}
                icon={MailCheck}
                accent="slate"
                hint={t.deliveryRate == null ? 'Delivery needs provider webhooks' : 'Confirmed by webhooks'}
              />
              <AdminStatCard label="Failed" value={formatAdminNumber(t.failed + t.bounced)} icon={AlertTriangle} accent="amber" hint={`${t.bounced} bounced`} />
            </>
          )}
        </div>
      )}

      <section className="mt-6" aria-labelledby="quick-actions">
        <h2 id="quick-actions" className="mb-2 text-sm font-semibold text-ink">Quick actions</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
          {QUICK.map((q) => (
            <BtnLink key={q.label} href={q.href}>
              <q.icon aria-hidden /> {q.label}
            </BtnLink>
          ))}
        </div>
      </section>

      <section className="mt-6" aria-labelledby="recent">
        <h2 id="recent" className="mb-2 text-sm font-semibold text-ink">Recent campaigns</h2>
        <DataTable
          rows={data?.recent ?? []}
          columns={columns}
          rowKey={(r) => r.id}
          loading={loading}
          error={error}
          onRetry={reload}
          onRowClick={(r) => router.push(`/admin/email/compose?id=${r.id}`)}
          empty={{ title: 'No emails yet', description: 'Create your first email to see it here.' }}
          rowActions={(r) => (
            <span className="inline-flex gap-1">
              <Btn small variant="ghost" aria-label={`Open ${r.name}`} onClick={() => router.push(`/admin/email/compose?id=${r.id}`)}>
                <Eye aria-hidden />
              </Btn>
              <Btn
                small
                variant="ghost"
                aria-label={`Duplicate ${r.name}`}
                onClick={() => void act(async () => router.push(`/admin/email/compose?id=${(await emailApi.duplicateCampaign(r.id)).id}`))}
              >
                <Copy aria-hidden />
              </Btn>
              {!r.startedAt ? (
                <Btn
                  small
                  variant="ghost"
                  aria-label={`Delete ${r.name}`}
                  onClick={async () => {
                    if (await ask({ title: 'Delete email?', description: `"${r.name}" will be removed.` })) await act(() => emailApi.deleteCampaign(r.id));
                  }}
                >
                  <Trash2 aria-hidden />
                </Btn>
              ) : null}
            </span>
          )}
        />
      </section>
    </>
  );
}
