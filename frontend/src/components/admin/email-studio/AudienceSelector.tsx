'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { emailApi, type AudienceFilters, type AudienceSpec, type AudienceSummaryData } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { useSection } from '../ui';
import { AudienceSummary } from './AudienceSummary';
import { RecipientDataTable } from './RecipientDataTable';
import { CARD, errorText, FIELD, useDebounced } from './common';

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
  }, [spec, category]);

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
      onChange({ mode: 'filter', filters, excludeIds: [...excluded] });
    }
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="min-w-0 space-y-3">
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
                : () => onChange(value.mode === 'selected' ? { mode: 'filter', filters: browse } : { ...value, excludeIds: [] })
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
    </div>
  );
}
