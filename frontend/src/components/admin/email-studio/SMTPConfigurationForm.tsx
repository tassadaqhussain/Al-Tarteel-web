'use client';

import { useState } from 'react';
import { FlaskConical, PlugZap, Save } from 'lucide-react';
import { emailApi, type SettingsData } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { inZone } from './ScheduleEmailDialog';
import { Btn, CARD, Check, errorText, Field, FIELD, NoticeBar, useUnsavedWarning, type Notice } from './common';

export function SMTPConfigurationForm({ data, onSaved }: { data: SettingsData; onSaved: () => void }) {
  const { smtp, providers, studio } = data;
  const initial = {
    provider: smtp.provider || 'custom',
    host: smtp.host,
    port: smtp.port || 587,
    secure: smtp.secure,
    username: smtp.username,
    password: '',
    fromAddress: smtp.fromAddress,
    notifyEmail: smtp.notifyEmail,
  };
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState<'save' | 'verify' | 'test' | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  useUnsavedWarning(dirty);
  const preset = providers.find((p) => p.id === form.provider);
  const status = studio.status;
  const moved = form.host !== smtp.host || form.username !== smtp.username;

  const run = async (kind: 'save' | 'verify' | 'test', fn: () => Promise<string>) => {
    setBusy(kind);
    setNotice(null);
    try {
      setNotice({ tone: 'success', text: await fn() });
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) });
    } finally {
      setBusy(null);
      onSaved();
    }
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
      <form
        className={cn(CARD, 'space-y-3 p-4')}
        onSubmit={(e) => {
          e.preventDefault();
          void run('save', async () => {
            await emailApi.saveSmtp(form);
            setForm((f) => ({ ...f, password: '' }));
            return 'Settings saved.';
          });
        }}
      >
        <NoticeBar notice={notice} onClose={() => setNotice(null)} />
        <Field label="Provider" hint={preset?.hint}>
          <select
            className={FIELD}
            value={form.provider}
            onChange={(e) => {
              const p = providers.find((x) => x.id === e.target.value)!;
              setForm((f) => ({ ...f, provider: p.id, ...(p.host ? { host: p.host, port: p.port, secure: p.secure } : {}) }));
            }}
          >
            {providers.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </Field>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px]">
          <Field label="SMTP host">
            <input className={FIELD} required value={form.host} onChange={(e) => setForm({ ...form, host: e.target.value.trim() })} />
          </Field>
          <Field label="Port">
            <input type="number" className={FIELD} required min={1} max={65535} value={form.port} onChange={(e) => setForm({ ...form, port: Number(e.target.value) })} />
          </Field>
        </div>
        <Check label="Implicit TLS (port 465). Otherwise STARTTLS is required." checked={form.secure} onChange={(secure) => setForm({ ...form, secure })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Username">
            <input className={FIELD} required autoComplete="off" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          </Field>
          <Field label="Password" hint={moved ? 'Enter it again after changing the host or username.' : smtp.passwordSet ? 'Saved. Leave blank to keep it.' : undefined}>
            <input
              type="password"
              className={FIELD}
              autoComplete="new-password"
              placeholder={smtp.passwordSet ? '••••••••' : ''}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </Field>
          <Field label="Default From address" hint="For example: QuranPilot <hello@yourdomain.com>">
            <input className={FIELD} value={form.fromAddress} onChange={(e) => setForm({ ...form, fromAddress: e.target.value })} />
          </Field>
          <Field label="Feedback notification email">
            <input type="email" className={FIELD} value={form.notifyEmail} onChange={(e) => setForm({ ...form, notifyEmail: e.target.value })} />
          </Field>
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn type="submit" variant="primary" busy={busy === 'save'}>
            <Save aria-hidden /> Save
          </Btn>
          <Btn
            busy={busy === 'verify'}
            disabled={dirty}
            onClick={() =>
              void run('verify', async () => {
                const r = await emailApi.verifySmtp();
                if (!r.ok) throw new Error(r.error);
                return 'Connection and sign-in succeeded.';
              })
            }
          >
            <PlugZap aria-hidden /> Test connection
          </Btn>
          <Btn busy={busy === 'test'} disabled={dirty} onClick={() => void run('test', async () => `Test email sent to ${(await emailApi.testSmtp()).to}.`)}>
            <FlaskConical aria-hidden /> Send test to me
          </Btn>
        </div>
        {dirty ? <p className="text-xs text-ink-3">Save before testing.</p> : null}
      </form>
      <div className={cn(CARD, 'p-4 text-sm')}>
        <h2 className="mb-2 font-semibold text-ink">Status</h2>
        <dl className="space-y-2">
          {(
            [
              ['Configuration', smtp.configured ? (smtp.source === 'env' ? 'From environment variables' : 'Saved here') : 'Not configured'],
              ['Last connection test', status.lastVerifiedAt ? inZone(status.lastVerifiedAt) : 'Never'],
              ['Last successful send', status.lastSuccessAt ? inZone(status.lastSuccessAt) : 'Never'],
              ['Last error', status.lastError ? `${status.lastError}${status.lastErrorAt ? ` (${inZone(status.lastErrorAt)})` : ''}` : 'None'],
              ['Password encryption', data.encryption ? 'Dedicated data key' : 'Key derived from server secret'],
            ] as const
          ).map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-ink-3">{k}</dt>
              <dd className="break-words text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
