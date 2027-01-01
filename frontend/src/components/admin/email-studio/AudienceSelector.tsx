'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, UserCheck } from 'lucide-react';
import { emailApi, type AudienceFilters, type AudienceSpec, type AudienceSummaryData } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { useSection } from '../ui';
import { AudienceSummary } from './AudienceSummary';
import { RecipientDataTable } from './RecipientDataTable';
import { Btn, CARD, errorText, Field, FIELD, Modal, NoticeBar, useDebounced, type Notice } from './common';

type Choice = 'all' | 'selected' | 'segment' | 'filter' | 'import' | 'subscribers';

const CHOICES: { value: Choice; title: string; hint: string }[] = [
  { value: 'all', title: 'All eligible users', hint: 'Every registered user who may receive it.' },
  { value: 'selected', title: 'Selected users', hint: 'Pick people one by one.' },
  { value: 'segment', title: 'Saved segment', hint: 'A saved set of filters.' },
  { value: 'filter', title: 'Custom filters', hint: 'Everyone matching your filters.' },
  { value: 'import', title: 'Imported list', hint: 'Contacts you are authorized to email.' },
  { value: 'subscribers', title: 'Daily email subscribers', hint: 'Confirmed double opt-in addresses.' },
];

export function AudienceSelector({ value, onChange, category }: { value: AudienceSpec; onChange: (spec: AudienceSpec) => void; category: string }) {
  const transactional = category === 'transactional';
  const segments = useSection(() => emailApi.segments(), []);
  const imports = useSection(() => emailApi.imports(), []);
  const [summary, setSummary] = useState<AudienceSummaryData | null>(null);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [busyAllow, setBusyAllow] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);
  const [consentSource, setConsentSource] = useState('Registered QuranPilot members');
  const [busyConsent, setBusyConsent] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const spec = useDebounced(JSON.stringify(value), 300);

  useEffect(() => {
    let live = true;
    emailApi
      .resolve(JSON.parse(spec), category)
      .then((r) => {
        if (!live) return;
        setSummary(r.summary);
        setError('');
      })
      .catch((err) => {
        if (!live) return;
        setSummary(null);
        setError(errorText(err));
      });
    return () => {
      live = false;
    };
  }, [spec, category, refresh]);

  const choose = (mode: Choice) =>
    onChange({ mode, filters: mode === 'filter' ? value.filters ?? {} : undefined, userIds: mode === 'selected' ? value.userIds ?? [] : undefined });

  const excluded = new Set(value.excludeIds ?? []);
  const chosen = new Set(value.userIds ?? []);
  const byFilter = value.mode === 'filter' || value.mode === 'all';
  const filters: AudienceFilters = value.mode === 'filter' ? value.filters ?? {} : {};
  const [browse, setBrowse] = useState<AudienceFilters>({});

  const toggle = (ids: number[], on: boolean) => {
    if (value.mode === 'selected') {
      ids.forEach((id) => (on ? chosen.add(id) : chosen.delete(id)));
      onChange({ ...value, userIds: [...chosen] });
    } else {
      ids.forEach((id) => (on ? excluded.delete(id) : excluded.add(id)));
      onChange({ mode: value.mode === 'all' && excluded.size === 0 ? 'all' : 'filter', filters, excludeIds: [...excluded] });
    }
  };

  const allowRegisteredUsers = async () => {
    setBusyAllow(true);
    setNotice(null);
    try {
      const current = await emailApi.settings();
      await emailApi.saveSection('delivery', { ...current.studio.delivery, requireConsent: false });
      setRefresh((n) => n + 1);
      setNotice({
        tone: 'success',
        text: 'Updated delivery settings: active registered users who have not unsubscribed can now receive this email.',
      });
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) });
    } finally {
      setBusyAllow(false);
    }
  };

  const recordConsentForSelection = async () => {
    setBusyConsent(true);
    setNotice(null);
    try {
      const res =
        value.mode === 'selected'
          ? await emailApi.consent([...chosen], true, consentSource.trim())
          : await emailApi.consent([], true, consentSource.trim(), {
              allMatching: true,
              filters: value.mode === 'filter' ? filters : {},
              excludeIds: [...excluded],
            });
      setConsentOpen(false);
      setRefresh((n) => n + 1);
      setNotice({ tone: 'success', text: `Recorded consent for ${res.updated} users.` });
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) });
    } finally {
      setBusyConsent(false);
    }
  };

  const blockedByConsent = !transactional && (summary?.noConsent ?? 0) > 0;
  const canBulkConsent = value.mode === 'all' || value.mode === 'filter' || (value.mode === 'selected' && chosen.size > 0);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="min-w-0 space-y-3">
        <NoticeBar notice={notice} onClose={() => setNotice(null)} />

        <fieldset className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <legend className="sr-only">Who should receive this email?</legend>
          {CHOICES.map((c) => {
            const disabled = transactional && c.value !== 'selected';
            return (
              <label
                key={c.value}
                className={cn(
                  'flex cursor-pointer gap-2 rounded-xl border p-3',
                  value.mode === c.value ? 'border-[rgb(var(--ad-green))] bg-[rgb(var(--ad-green-soft))]' : 'border-line bg-surface',
                  disabled && 'cursor-not-allowed opacity-50',
                )}
              >
                <input type="radio" name="audience-mode" className="mt-0.5 accent-[rgb(var(--ad-green))]" checked={value.mode === c.value} disabled={disabled} onChange={() => choose(c.value)} />
                <span>
                  <span className="block text-sm font-medium text-ink">{c.title}</span>
                  <span className="block text-xs text-ink-3">{c.hint}</span>
                </span>
              </label>
            );
          })}
        </fieldset>
        {transactional ? <p className="text-sm text-warning">Transactional messages can only go to individually selected users.</p> : null}

        {blockedByConsent ? (
          <div className="rounded-xl border border-warning/40 bg-warning-surface/60 p-3.5 text-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-semibold text-ink">
                  {summary!.noConsent} selected {summary!.noConsent === 1 ? 'user has' : 'users have'} no recorded marketing consent
                </p>
                <p className="mt-0.5 text-xs text-ink-2">
                  Strict consent mode is currently enabled in{' '}
                  <Link href="/admin/email/settings?tab=delivery" className="underline">
                    Email Settings → Delivery
                  </Link>
                  . Unsubscribed, bounced, and blocked addresses are always excluded automatically.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Btn small variant="primary" busy={busyAllow} onClick={() => void allowRegisteredUsers()}>
                  <ShieldCheck aria-hidden /> Allow sending to registered users
                </Btn>
                {canBulkConsent ? (
                  <Btn small onClick={() => setConsentOpen(true)}>
                    <UserCheck aria-hidden /> Record consent ({summary!.selected})
                  </Btn>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {value.mode === 'segment' ? (
          <div className={cn(CARD, 'p-4')}>
            <select aria-label="Saved segment" className={FIELD} value={value.segmentId ?? ''} onChange={(e) => onChange({ mode: 'segment', segmentId: Number(e.target.value) || undefined })}>
              <option value="">Choose a segment…</option>
              {segments.data?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-ink-3">
              <Link className="underline" href="/admin/email/audience?tab=segments">
                Manage segments
              </Link>
            </p>
          </div>
        ) : null}
        {value.mode === 'import' ? (
          <div className={cn(CARD, 'p-4')}>
            <select aria-label="Imported list" className={FIELD} value={value.listId ?? ''} onChange={(e) => onChange({ mode: 'import', listId: Number(e.target.value) || undefined })}>
              <option value="">Choose a list…</option>
              {imports.data?.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.count})
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-ink-3">
              <Link className="underline" href="/admin/email/audience?tab=imports">
                Import a list
              </Link>
            </p>
          </div>
        ) : null}

        {value.mode === 'selected' || byFilter ? (
          <RecipientDataTable
            kind={transactional ? 'transactional' : 'marketing'}
            refresh={refresh}
            filters={value.mode === 'filter' ? filters : value.mode === 'selected' ? browse : {}}
            onFilters={(next) => {
              if (value.mode === 'selected') setBrowse(next);
              else onChange({ mode: 'filter', filters: next });
            }}
            isSelected={(id) => (value.mode === 'selected' ? chosen.has(id) : !excluded.has(id))}
            onToggle={toggle}
            onSelectAll={
              transactional
                ? undefined
                : () =>
                    onChange(
                      value.mode === 'selected'
                        ? { mode: Object.keys(browse).length ? 'filter' : 'all', filters: browse }
                        : { ...value, excludeIds: [] },
                    )
            }
            selectionText={
              value.mode === 'selected'
                ? `${chosen.size} selected`
                : excluded.size
                  ? `Everyone matching, except ${excluded.size}`
                  : 'Everyone matching is selected'
            }
          />
        ) : null}
      </div>

      <AudienceSummary summary={summary} error={error} className="lg:sticky lg:top-20" />

      <Modal
        open={consentOpen}
        onClose={() => setConsentOpen(false)}
        title={`Record marketing consent for ${summary?.selected ?? 0} users`}
        footer={
          <>
            <Btn onClick={() => setConsentOpen(false)}>Cancel</Btn>
            <Btn
              variant="primary"
              busy={busyConsent}
              disabled={consentSource.trim().length < 3}
              onClick={() => void recordConsentForSelection()}
            >
              Confirm
            </Btn>
          </>
        }
      >
        <Field label="Consent source" hint="Saved in the Email Studio audit log.">
          <input className={FIELD} maxLength={200} value={consentSource} onChange={(e) => setConsentSource(e.target.value)} />
        </Field>
      </Modal>
    </div>
  );
}
