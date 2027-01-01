'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Save, Send, Trash2, Upload, UserCheck, UserX } from 'lucide-react';
import { emailApi, type AudienceFilters } from '@/lib/email-studio-api';
import { formatAdminDate } from '@/lib/admin-utils';
import { cn } from '@/lib/utils';
import { useConfirm } from '../overlays';
import { EmptyState, ErrorState, SkeletonRows, useSection } from '../ui';
import { EmailStudioHeader } from './EmailStudioLayout';
import { RecipientDataTable } from './RecipientDataTable';
import { SuppressionList } from './SuppressionList';
import { Tabs } from './Tabs';
import { AREA, Btn, CARD, Check, errorText, Field, FIELD, Modal, NoticeBar, type Notice } from './common';

const TABS = [
  { id: 'people', label: 'People' },
  { id: 'segments', label: 'Saved segments' },
  { id: 'imports', label: 'Imported lists' },
  { id: 'suppressions', label: 'Suppression list' },
];

export function EmailAudience() {
  const router = useRouter();
  const tab = useSearchParams().get('tab') ?? 'people';
  return (
    <>
      <EmailStudioHeader title="Audience" description="Who you can email, with consent, segments and imported lists." />
      <Tabs label="Audience sections" tabs={TABS} value={tab} onChange={(t) => router.replace(`/admin/email/audience?tab=${t}`)} />
      {tab === 'segments' ? <Segments /> : tab === 'imports' ? <Imports /> : tab === 'suppressions' ? <SuppressionList /> : <People />}
    </>
  );
}

function People() {
  const router = useRouter();
  const [filters, setFilters] = useState<AudienceFilters>({});
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [allMatching, setAllMatching] = useState(false);
  const [allTotal, setAllTotal] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const [notice, setNotice] = useState<Notice>(null);
  const [consent, setConsent] = useState<boolean | null>(null);
  const [source, setSource] = useState('');
  const [segment, setSegment] = useState<string | null>(null);
  const selectedCount = allMatching ? allTotal : selected.size;

  const act = async (fn: () => Promise<string | void>) => {
    setNotice(null);
    try {
      const text = await fn();
      if (text) setNotice({ tone: 'success', text });
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) });
    }
  };

  return (
    <>
      <NoticeBar notice={notice} onClose={() => setNotice(null)} />
      <p className="mb-3 text-sm text-ink-3">Marketing email goes only to people with recorded consent (unless changed under Email Settings → Delivery). Record it only for people who actually agreed.</p>
      <div className="mb-3 flex flex-wrap gap-2">
        <Btn disabled={!selectedCount} onClick={() => { setSource('Registered QuranPilot members'); setConsent(true); }}>
          <UserCheck aria-hidden /> Record consent
        </Btn>
        <Btn disabled={!selectedCount} onClick={() => { setSource('Revoked by admin'); setConsent(false); }}>
          <UserX aria-hidden /> Revoke consent
        </Btn>
        <Btn
          disabled={!selectedCount}
          onClick={() =>
            void act(async () => {
              const audience = allMatching
                ? { mode: Object.keys(filters).length ? ('filter' as const) : ('all' as const), filters }
                : { mode: 'selected' as const, userIds: [...selected] };
              const c = await emailApi.createCampaign({ audience });
              router.push(`/admin/email/compose?id=${c.id}`);
            })
          }
        >
          <Send aria-hidden /> Email selected
        </Btn>
        <Btn className="sm:ml-auto" onClick={() => setSegment('')}>
          <Save aria-hidden /> Save filters as segment
        </Btn>
      </div>
      <RecipientDataTable
        filters={filters}
        onFilters={(next) => {
          setAllMatching(false);
          setSelected(new Set());
          setFilters(next);
        }}
        refresh={refresh}
        isSelected={(id) => allMatching || selected.has(id)}
        onToggle={(ids, on) => {
          setAllMatching(false);
          setSelected((current) => {
            const next = new Set(current);
            ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
            return next;
          });
        }}
        onSelectAll={(total) => {
          setAllMatching(true);
          setAllTotal(total);
        }}
        selectionText={allMatching ? `All ${allTotal} matching selected` : `${selected.size} selected`}
      />

      <Modal
        open={consent !== null}
        onClose={() => setConsent(null)}
        title={consent ? `Record consent for ${selectedCount}` : `Revoke consent for ${selectedCount}`}
        footer={
          <>
            <Btn onClick={() => setConsent(null)}>Cancel</Btn>
            <Btn
              variant="primary"
              disabled={source.trim().length < 3}
              onClick={() =>
                void act(async () => {
                  const { updated } = allMatching
                    ? await emailApi.consent([], Boolean(consent), source.trim(), { allMatching: true, filters })
                    : await emailApi.consent([...selected], Boolean(consent), source.trim());
                  setConsent(null);
                  setAllMatching(false);
                  setSelected(new Set());
                  setRefresh((n) => n + 1);
                  return `Updated ${updated} people.`;
                })
              }
            >
              Confirm
            </Btn>
          </>
        }
      >
        <Field label={consent ? 'How and when did they agree?' : 'Reason'} hint="Kept in the audit record.">
          <input className={FIELD} maxLength={200} value={source} onChange={(e) => setSource(e.target.value)} />
        </Field>
      </Modal>

      <Modal
        open={segment !== null}
        onClose={() => setSegment(null)}
        title="Save segment"
        description="Saves the current search and filters. Membership updates automatically."
        footer={
          <>
            <Btn onClick={() => setSegment(null)}>Cancel</Btn>
            <Btn
              variant="primary"
              disabled={(segment ?? '').trim().length < 2}
              onClick={() =>
                void act(async () => {
                  await emailApi.createSegment(segment!.trim(), filters);
                  setSegment(null);
                  return 'Segment saved.';
                })
              }
            >
              Save
            </Btn>
          </>
        }
      >
        <Field label="Segment name">
          <input className={FIELD} maxLength={80} value={segment ?? ''} onChange={(e) => setSegment(e.target.value)} />
        </Field>
      </Modal>
    </>
  );
}

function Segments() {
  const { data, error, loading, reload } = useSection(() => emailApi.segments(), []);
  const { ask, dialog } = useConfirm();
  const [notice, setNotice] = useState<Notice>(null);
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  return (
    <div className={cn(CARD, 'p-4')}>
      {dialog}
      <NoticeBar notice={notice} onClose={() => setNotice(null)} />
      {loading && !data ? (
        <SkeletonRows />
      ) : !data?.length ? (
        <EmptyState title="No saved segments" description="Filter people, then choose “Save filters as segment”." />
      ) : (
        <ul className="divide-y divide-line">
          {data.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-2 text-sm">
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-ink">{s.name}</span>
                <span className="block truncate text-xs text-ink-3">
                  {Object.entries(s.filters).map(([k, v]) => `${k}: ${v}`).join(' · ') || 'No filters'}
                </span>
              </span>
              <Btn
                small
                variant="ghost"
                aria-label={`Delete segment ${s.name}`}
                onClick={async () => {
                  if (!(await ask({ title: 'Delete segment?', description: s.name }))) return;
                  try {
                    await emailApi.deleteSegment(s.id);
                    reload();
                  } catch (err) {
                    setNotice({ tone: 'error', text: errorText(err) });
                  }
                }}
              >
                <Trash2 aria-hidden />
              </Btn>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Imports() {
  const { data, error, loading, reload } = useSection(() => emailApi.imports(), []);
  const { ask, dialog } = useConfirm();
  const [form, setForm] = useState({ name: '', consentNote: '', confirmed: false, rows: '' });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const submit = async () => {
    setBusy(true);
    setNotice(null);
    try {
      const r = await emailApi.importContacts(form);
      setNotice({ tone: 'success', text: `Imported ${r.count} contacts. Skipped ${r.invalid} invalid and ${r.duplicates} duplicates.` });
      setForm({ name: '', consentNote: '', confirmed: false, rows: '' });
      reload();
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      {dialog}
      <form
        className={cn(CARD, 'space-y-3 p-4')}
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <h2 className="text-sm font-semibold text-ink">Import recipients</h2>
        <NoticeBar notice={notice} onClose={() => setNotice(null)} />
        <Field label="List name">
          <input className={FIELD} required minLength={2} maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label="Where did permission come from?">
          <input className={FIELD} required minLength={8} maxLength={300} value={form.consentNote} onChange={(e) => setForm({ ...form, consentNote: e.target.value })} />
        </Field>
        <Field label="Contacts" hint="One per line: email, optional name. CSV text works.">
          <textarea className={cn(AREA, 'font-mono text-xs')} rows={8} required value={form.rows} onChange={(e) => setForm({ ...form, rows: e.target.value })} />
        </Field>
        <label className="block text-xs text-ink-3">
          Or choose a CSV file
          <input
            type="file"
            accept=".csv,.txt,text/csv,text/plain"
            className="mt-1 block text-xs"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void file.text().then((rows) => setForm((f) => ({ ...f, rows })));
            }}
          />
        </label>
        <Check label="These people agreed to receive email from QuranPilot." checked={form.confirmed} onChange={(confirmed) => setForm({ ...form, confirmed })} />
        <Btn type="submit" variant="primary" busy={busy} disabled={!form.confirmed}>
          <Upload aria-hidden /> Import
        </Btn>
      </form>
      <div className={cn(CARD, 'p-4')}>
        <h2 className="mb-2 text-sm font-semibold text-ink">Imported lists</h2>
        {error && !data ? (
          <ErrorState error={error} onRetry={reload} />
        ) : loading && !data ? (
          <SkeletonRows />
        ) : !data?.length ? (
          <EmptyState title="No imported lists" />
        ) : (
          <ul className="divide-y divide-line">
            {data.map((l) => (
              <li key={l.id} className="flex items-center gap-3 py-2 text-sm">
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-ink">{l.name} · {l.count}</span>
                  <span className="block text-xs text-ink-3">
                    {l.consentNote} · {l.authorizedBy} · {formatAdminDate(l.createdAt)}
                  </span>
                </span>
                <Btn
                  small
                  variant="ghost"
                  aria-label={`Delete list ${l.name}`}
                  onClick={async () => {
                    if (!(await ask({ title: 'Delete list?', description: l.name }))) return;
                    try {
                      await emailApi.deleteImport(l.id);
                      reload();
                    } catch (err) {
                      setNotice({ tone: 'error', text: errorText(err) });
                    }
                  }}
                >
                  <Trash2 aria-hidden />
                </Btn>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
