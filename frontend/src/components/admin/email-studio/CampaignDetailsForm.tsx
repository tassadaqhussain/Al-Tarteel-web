'use client';

import { useRef } from 'react';
import type { EmailCampaign } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { PersonalizationPicker } from './PersonalizationPicker';
import { CARD, Field, FIELD, label, useMeta } from './common';

export type Draft = Pick<
  EmailCampaign,
  'name' | 'subject' | 'preheader' | 'category' | 'language' | 'senderName' | 'senderEmail' | 'replyTo' | 'design' | 'audience'
>;

const sample = (text: string, vars: { name: string; sample: string }[]) =>
  text.replace(/\{\{\s*([a-z_]+)(\|[^{}]*)?\s*\}\}/gi, (whole, name: string) => vars.find((v) => v.name === name)?.sample ?? whole);

export function CampaignDetailsForm({ draft, onChange }: { draft: Draft; onChange: (patch: Partial<Draft>) => void }) {
  const meta = useMeta();
  const subjectRef = useRef<HTMLInputElement>(null);
  const insert = (token: string) => {
    const el = subjectRef.current;
    const at = el?.selectionStart ?? draft.subject.length;
    onChange({ subject: (draft.subject.slice(0, at) + token + draft.subject.slice(at)).slice(0, 200) });
  };
  const count = (value: string, ideal: number) => (
    <span className={value.length > ideal ? 'text-warning' : undefined}>
      {value.length} characters{value.length > ideal ? ` · over ${ideal}, may be cut off` : ''}
    </span>
  );
  const vars = meta?.variables ?? [];
  const subject = sample(draft.subject, vars) || 'Your subject';
  const preheader = sample(draft.preheader, vars) || 'Preview text appears here';

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className={cn(CARD, 'grid gap-3 p-4 sm:grid-cols-2')}>
        <Field label="Internal name" hint="Only you see this." className="sm:col-span-2">
          <input className={FIELD} maxLength={120} value={draft.name} onChange={(e) => onChange({ name: e.target.value })} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Subject" hint={count(draft.subject, 60)}>
            <input ref={subjectRef} className={FIELD} dir="auto" maxLength={200} value={draft.subject} onChange={(e) => onChange({ subject: e.target.value })} />
          </Field>
          <PersonalizationPicker onPick={insert} className="mt-1" />
        </div>
        <Field label="Preheader" hint={count(draft.preheader, 90)} className="sm:col-span-2">
          <input className={FIELD} dir="auto" maxLength={200} value={draft.preheader} onChange={(e) => onChange({ preheader: e.target.value })} />
        </Field>
        <Field label="Category" hint={draft.category === 'transactional' ? 'Service message to selected users.' : 'Marketing: consent and unsubscribe apply.'}>
          <select
            className={FIELD}
            value={draft.category}
            onChange={(e) =>
              onChange({
                category: e.target.value,
                ...(e.target.value === 'transactional' && draft.audience.mode !== 'selected' ? { audience: { mode: 'selected', userIds: [] } } : {}),
              })
            }
          >
            {(meta?.categories ?? [draft.category]).map((c) => (
              <option key={c} value={c}>
                {label(c)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Language">
          <select className={FIELD} value={draft.language} onChange={(e) => onChange({ language: e.target.value })}>
            {(meta?.languages ?? [draft.language]).map((l) => (
              <option key={l} value={l}>
                {new Intl.DisplayNames(['en'], { type: 'language' }).of(l)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Sender name">
          <input className={FIELD} maxLength={120} value={draft.senderName} onChange={(e) => onChange({ senderName: e.target.value })} />
        </Field>
        <Field label="Sender email" hint="Leave empty to use the default.">
          <input className={FIELD} type="email" value={draft.senderEmail} onChange={(e) => onChange({ senderEmail: e.target.value })} />
        </Field>
        <Field label="Reply-to" className="sm:col-span-2">
          <input className={FIELD} type="email" value={draft.replyTo} onChange={(e) => onChange({ replyTo: e.target.value })} />
        </Field>
      </div>

      <div className="space-y-3">
        <div className={cn(CARD, 'p-4')}>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-3">Desktop inbox</h2>
          <p className="truncate text-sm">
            <span className="font-semibold text-ink">{draft.senderName || 'QuranPilot'}</span>
          </p>
          <p dir="auto" className="truncate text-sm text-ink">{subject}</p>
          <p dir="auto" className="truncate text-xs text-ink-3">{preheader}</p>
        </div>
        <div className={cn(CARD, 'max-w-[260px] p-4')}>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-3">Phone</h2>
          <p className="truncate text-sm font-semibold text-ink">{draft.senderName || 'QuranPilot'}</p>
          <p dir="auto" className="truncate text-sm text-ink">{subject.slice(0, 40)}</p>
          <p dir="auto" className="line-clamp-2 text-xs text-ink-3">{preheader}</p>
        </div>
      </div>
    </div>
  );
}
