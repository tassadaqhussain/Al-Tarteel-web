'use client';

import { useState } from 'react';
import { Ban, Trash2 } from 'lucide-react';
import { emailApi } from '@/lib/email-studio-api';
import { formatAdminDate } from '@/lib/admin-utils';
import { cn } from '@/lib/utils';
import { useConfirm } from '../overlays';
import { EmptyState, ErrorState, SkeletonRows, useSection } from '../ui';
import { Btn, CARD, errorText, FIELD, label, NoticeBar, useDebounced, type Notice } from './common';

export function SuppressionList() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebounced(q, 350);
  const { data, error, loading, reload } = useSection(() => emailApi.suppressions(search, page), [search, page]);
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('manual');
  const [notice, setNotice] = useState<Notice>(null);
  const { ask, dialog } = useConfirm();

  const act = async (fn: () => Promise<unknown>) => {
    setNotice(null);
    try {
      await fn();
      reload();
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) });
    }
  };

  return (
    <div className={cn(CARD, 'p-4')}>
      {dialog}
      <p className="mb-3 text-sm text-ink-3">Addresses here never receive marketing email. Bounced, complaint and manual blocks also stop service messages.</p>
      <NoticeBar notice={notice} onClose={() => setNotice(null)} />
      <form
        className="mb-3 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void act(async () => {
            await emailApi.suppress(email, reason);
            setEmail('');
          });
        }}
      >
        <input type="email" required aria-label="Email to suppress" placeholder="name@example.com" className={cn(FIELD, 'w-64 max-w-full')} value={email} onChange={(e) => setEmail(e.target.value)} />
        <select aria-label="Reason" className={cn(FIELD, 'w-auto')} value={reason} onChange={(e) => setReason(e.target.value)}>
          <option value="manual">Manual block</option>
          <option value="unsubscribed">Unsubscribed</option>
          <option value="bounced">Bounced</option>
          <option value="complaint">Complaint</option>
        </select>
        <Btn type="submit">
          <Ban aria-hidden /> Suppress
        </Btn>
        <input aria-label="Search suppressed addresses" placeholder="Search" className={cn(FIELD, 'w-48 sm:ml-auto')} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
      </form>
      {error && !data ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !data ? (
        <SkeletonRows />
      ) : !data?.items.length ? (
        <EmptyState title="No suppressed addresses" />
      ) : (
        <ul className="divide-y divide-line">
          {data.items.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-2 text-sm">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-ink">{s.email}</span>
                <span className="block text-xs text-ink-3">
                  {label(s.reason)} · {s.source ?? 'system'} · {formatAdminDate(s.createdAt)}
                </span>
              </span>
              <Btn
                small
                variant="ghost"
                aria-label={`Remove ${s.email} from suppression list`}
                onClick={async () => {
                  if (await ask({ title: 'Allow email again?', description: `${s.email} was suppressed (${s.reason}). Only remove it if they asked to receive email again.`, confirmLabel: 'Remove', destructive: true })) {
                    await act(() => emailApi.unsuppress(s.id));
                  }
                }}
              >
                <Trash2 aria-hidden />
              </Btn>
            </li>
          ))}
        </ul>
      )}
      {data && data.pages > 1 ? (
        <div className="mt-3 flex items-center justify-end gap-2 text-xs text-ink-3">
          Page {data.page} of {data.pages}
          <Btn small disabled={data.page <= 1} onClick={() => setPage(data.page - 1)}>Previous</Btn>
          <Btn small disabled={data.page >= data.pages} onClick={() => setPage(data.page + 1)}>Next</Btn>
        </div>
      ) : null}
    </div>
  );
}
