'use client';

import { useState } from 'react';
import { Settings2 } from 'lucide-react';
import { emailApi, type Automation, type Schedule, type Template } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { Drawer } from '../overlays';
import { ErrorState, SkeletonCard, useSection } from '../ui';
import { EmailStudioHeader } from './EmailStudioLayout';
import { inZone } from './ScheduleEmailDialog';
import { Btn, CARD, errorText, Field, FIELD, label, NoticeBar, type Notice } from './common';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function Switch({ checked, onChange, name }: { checked: boolean; onChange: (v: boolean) => void; name: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`${checked ? 'Disable' : 'Enable'} ${name}`}
      onClick={() => onChange(!checked)}
      className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors', checked ? 'bg-[rgb(var(--ad-green))]' : 'bg-ink-faint')}
    >
      <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
    </button>
  );
}

export function EmailAutomationBuilder() {
  const { data, error, reload } = useSection(() => emailApi.automations(), []);
  const templates = useSection(() => emailApi.templates(), []);
  const [editing, setEditing] = useState<Automation | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  const toggle = async (a: Automation, enabled: boolean) => {
    setNotice(null);
    try {
      await emailApi.updateAutomation(a.key, { enabled });
      reload();
    } catch (err) {
      setNotice({ tone: 'error', text: `${a.name}: ${errorText(err)}` });
      setEditing(a);
    }
  };

  return (
    <>
      <EmailStudioHeader
        title="Automations"
        description="Emails that send themselves. They respect consent and suppression, never run twice for the same event, and start disabled."
      />
      <NoticeBar notice={notice} onClose={() => setNotice(null)} />
      {error && !data ? (
        <div className={CARD}>
          <ErrorState error={error} onRetry={reload} />
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {!data
            ? Array.from({ length: 6 }, (_, i) => <SkeletonCard key={i} />)
            : data.map((a) => (
                <article key={a.key} className={cn(CARD, 'p-4')}>
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <h2 className="text-sm font-semibold text-ink">{a.name}</h2>
                      <p className="text-xs text-ink-3">{a.trigger}</p>
                    </div>
                    <Switch name={a.name} checked={a.enabled} onChange={(v) => void toggle(a, v)} />
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                    <dt className="text-ink-3">Conditions</dt>
                    <dd className="text-ink">{a.audience}</dd>
                    <dt className="text-ink-3">Template</dt>
                    <dd className="truncate text-ink">{templates.data?.find((t) => t.id === a.templateId)?.name ?? 'Not set'}</dd>
                    <dt className="text-ink-3">At most</dt>
                    <dd className="text-ink">once every {a.frequencyDays} days per person</dd>
                    <dt className="text-ink-3">Last run</dt>
                    <dd className="text-ink">{a.lastRunAt ? inZone(a.lastRunAt) : 'Never'}</dd>
                  </dl>
                  <Btn small className="mt-3" onClick={() => setEditing(a)}>
                    <Settings2 aria-hidden /> Configure and history
                  </Btn>
                </article>
              ))}
        </div>
      )}
      <Drawer open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)} title={editing?.name ?? ''} description={editing?.trigger}>
        {editing ? (
          <AutomationForm
            key={editing.key}
            automation={editing}
            templates={templates.data ?? []}
            onSaved={() => {
              setEditing(null);
              setNotice({ tone: 'success', text: 'Automation saved.' });
              reload();
            }}
          />
        ) : null}
      </Drawer>
    </>
  );
}

function AutomationForm({ automation: a, templates, onSaved }: { automation: Automation; templates: Template[]; onSaved: () => void }) {
  const [form, setForm] = useState({
    enabled: a.enabled,
    templateId: a.templateId ?? undefined,
    delayHours: a.delayHours,
    frequencyDays: a.frequencyDays,
    inactiveDays: a.conditions.inactiveDays,
    schedule: a.schedule,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Notice>(null);
  const schedule = (patch: Schedule) => setForm((f) => ({ ...f, schedule: { ...f.schedule, ...patch } }));
  const number = (value: number | undefined, change: (n: number) => void, min: number, max: number) => (
    <input type="number" className={FIELD} min={min} max={max} value={value ?? 0} onChange={(e) => change(Number(e.target.value))} />
  );
  const date = (key: 'startDate' | 'endDate' | 'sendDate', text: string) => (
    <Field label={text}>
      <input type="date" className={FIELD} value={form.schedule[key] ?? ''} onChange={(e) => schedule({ [key]: e.target.value })} />
    </Field>
  );

  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try {
          await emailApi.updateAutomation(a.key, form);
          onSaved();
        } catch (err) {
          setError({ tone: 'error', text: errorText(err) });
        } finally {
          setBusy(false);
        }
      }}
    >
      <NoticeBar notice={error} />
      <p className="text-xs text-ink-3">
        {label(a.kind)} · {a.audience}
      </p>
      <div className="flex items-center justify-between rounded-lg border border-line p-3">
        <span className="text-sm text-ink">Enabled</span>
        <Switch name={a.name} checked={form.enabled} onChange={(enabled) => setForm({ ...form, enabled })} />
      </div>
      <Field label="Template">
        <select className={FIELD} value={form.templateId ?? ''} onChange={(e) => setForm({ ...form, templateId: Number(e.target.value) || undefined })}>
          <option value="">Choose a template…</option>
          {templates.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </Field>
      {a.cadence === 'event' ? <Field label="Delay after the event (hours)">{number(form.delayHours, (delayHours) => setForm({ ...form, delayHours }), 0, 720)}</Field> : null}
      <Field label="Frequency limit (days between emails to one person)">{number(form.frequencyDays, (frequencyDays) => setForm({ ...form, frequencyDays }), 1, 365)}</Field>
      {a.conditions.inactiveDays !== undefined ? (
        <Field label="Inactive for at least (days)">{number(form.inactiveDays, (inactiveDays) => setForm({ ...form, inactiveDays }), 1, 365)}</Field>
      ) : null}
      {a.cadence === 'weekly' ? (
        <Field label="Day of week (UTC)">
          <select className={FIELD} value={form.schedule.dayOfWeek ?? 1} onChange={(e) => schedule({ dayOfWeek: Number(e.target.value) })}>
            {DAYS.map((d, i) => (
              <option key={d} value={i}>{d}</option>
            ))}
          </select>
        </Field>
      ) : null}
      {a.cadence === 'monthly' ? <Field label="Day of month (UTC)">{number(form.schedule.dayOfMonth, (dayOfMonth) => schedule({ dayOfMonth }), 1, 28)}</Field> : null}
      {a.cadence === 'window' ? (
        <div className="grid grid-cols-2 gap-2">
          {date('startDate', 'First day')}
          {date('endDate', 'Last day')}
        </div>
      ) : null}
      {a.cadence === 'date' ? date('sendDate', 'Send on') : null}
      {a.cadence !== 'event' ? <Field label="Hour (UTC)">{number(form.schedule.hourUtc, (hourUtc) => schedule({ hourUtc }), 0, 23)}</Field> : null}
      <Btn type="submit" variant="primary" busy={busy}>Save automation</Btn>

      <div className="border-t border-line pt-3">
        <h3 className="mb-2 text-sm font-semibold text-ink">Run history</h3>
        {a.history.length ? (
          <ul className="space-y-1 text-xs text-ink-2">
            {a.history.map((r) => (
              <li key={r.id}>
                {inZone(r.createdAt)}: {r.queued} queued, {r.skipped} skipped of {r.matched}
                {r.error ? <span className="text-danger"> — {r.error}</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-ink-3">No runs yet.</p>
        )}
      </div>
    </form>
  );
}
