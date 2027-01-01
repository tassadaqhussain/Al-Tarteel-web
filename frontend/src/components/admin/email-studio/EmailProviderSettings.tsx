'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { RefreshCw, Save } from 'lucide-react';
import { emailApi, type SettingsData, type StudioSettings } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { ErrorState, SkeletonCard, useSection } from '../ui';
import { EmailStudioHeader } from './EmailStudioLayout';
import { SMTPConfigurationForm } from './SMTPConfigurationForm';
import { SuppressionList } from './SuppressionList';
import { Tabs } from './Tabs';
import { AREA, Btn, CARD, Check, errorText, Field, FIELD, label, NoticeBar, useUnsavedWarning, type Notice } from './common';

const TABS = [
  { id: 'providers', label: 'Providers' },
  { id: 'sender', label: 'Sender Identity' },
  { id: 'branding', label: 'Branding' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'domain', label: 'Domain Authentication' },
  { id: 'suppressions', label: 'Suppression List' },
  { id: 'tracking', label: 'Tracking' },
];

export function EmailProviderSettings() {
  const router = useRouter();
  const tab = useSearchParams().get('tab') ?? 'providers';
  const { data, error, reload } = useSection(() => emailApi.settings(), []);

  return (
    <>
      <EmailStudioHeader title="Email Settings" description="Provider, sender, branding and delivery rules." />
      <Tabs label="Settings sections" tabs={TABS} value={tab} onChange={(t) => router.replace(`/admin/email/settings?tab=${t}`)} />
      {tab === 'suppressions' ? (
        <SuppressionList />
      ) : error && !data ? (
        <div className={CARD}>
          <ErrorState error={error} onRetry={reload} />
        </div>
      ) : !data ? (
        <SkeletonCard lines={8} />
      ) : tab === 'providers' ? (
        <SMTPConfigurationForm data={data} onSaved={reload} />
      ) : tab === 'sender' ? (
        <Sender initial={data.studio.sender} />
      ) : tab === 'branding' ? (
        <Branding initial={data.studio.branding} />
      ) : tab === 'delivery' ? (
        <Delivery initial={data.studio.delivery} />
      ) : tab === 'domain' ? (
        <Domain initial={data.studio.domain} />
      ) : (
        <Tracking initial={data.studio.tracking} webhooks={data.webhooks} />
      )}
    </>
  );
}

/** Shared save behaviour for one settings section. */
function useForm<T extends object>(section: 'sender' | 'branding' | 'delivery' | 'tracking' | 'domain', initial: T) {
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  useUnsavedWarning(JSON.stringify(form) !== JSON.stringify(saved));
  const set = (patch: Partial<T>) => setForm((f) => ({ ...f, ...patch }));
  const submit = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await emailApi.saveSection(section, form);
      setSaved(form);
      setNotice({ tone: 'success', text: 'Saved.' });
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) });
    } finally {
      setBusy(false);
    }
  };
  return { form, set, busy, notice, setNotice, submit };
}

function Section({ state, children, intro }: { state: { busy: boolean; notice: Notice; setNotice: (n: Notice) => void; submit: () => Promise<void> }; children: React.ReactNode; intro: string }) {
  return (
    <form
      className={cn(CARD, 'max-w-3xl space-y-3 p-4')}
      onSubmit={(e) => {
        e.preventDefault();
        void state.submit();
      }}
    >
      <p className="text-sm text-ink-3">{intro}</p>
      <NoticeBar notice={state.notice} onClose={() => state.setNotice(null)} />
      {children}
      <Btn type="submit" variant="primary" busy={state.busy}>
        <Save aria-hidden /> Save
      </Btn>
    </form>
  );
}

function Sender({ initial }: { initial: StudioSettings['sender'] }) {
  const state = useForm('sender', initial);
  const { form, set } = state;
  const [allowed, setAllowed] = useState(initial.allowed.join('\n'));
  return (
    <Section state={state} intro="Defaults for new emails. A campaign can only use an address listed here or configured with your provider.">
      <Field label="Sender name">
        <input className={FIELD} value={form.name} onChange={(e) => set({ name: e.target.value })} />
      </Field>
      <Field label="Sender email">
        <input type="email" className={FIELD} value={form.email} onChange={(e) => set({ email: e.target.value })} />
      </Field>
      <Field label="Reply-to">
        <input type="email" className={FIELD} value={form.replyTo} onChange={(e) => set({ replyTo: e.target.value })} />
      </Field>
      <Field label="Other verified sender addresses" hint="One per line. Verify them with your provider first.">
        <textarea
          className={AREA}
          rows={4}
          value={allowed}
          onChange={(e) => {
            setAllowed(e.target.value);
            set({ allowed: e.target.value.split(/[\s,]+/).filter(Boolean) });
          }}
        />
      </Field>
    </Section>
  );
}

const SOCIAL = ['x', 'facebook', 'instagram', 'youtube', 'telegram', 'whatsapp'];

function Branding({ initial }: { initial: StudioSettings['branding'] }) {
  const state = useForm('branding', initial);
  const { form, set } = state;
  const text = (key: 'name' | 'tagline' | 'logoUrl' | 'websiteUrl' | 'contactEmail' | 'privacyUrl' | 'footerText', title: string, hint?: string) => (
    <Field label={title} hint={hint}>
      <input className={FIELD} value={form[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </Field>
  );
  const color = (key: 'headerColor' | 'ctaColor' | 'accentColor', title: string) => (
    <Field label={title}>
      <input type="color" className="h-9 w-16 cursor-pointer rounded-lg border border-line bg-surface p-1" value={form[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </Field>
  );
  return (
    <Section state={state} intro="Header and footer of branded emails. Applies to emails sent from now on; sent emails keep what they were sent with.">
      <div className="grid gap-3 sm:grid-cols-2">
        {text('name', 'Name')}
        {text('tagline', 'Tagline')}
        {text('logoUrl', 'Logo address (https)', 'Use a PNG; many mail apps block SVG.')}
        {text('websiteUrl', 'Website (https)')}
        {text('contactEmail', 'Contact email')}
        {text('privacyUrl', 'Privacy page (https)')}
      </div>
      <div className="flex flex-wrap gap-4">
        {color('headerColor', 'Header background')}
        {color('ctaColor', 'Buttons and links')}
        {color('accentColor', 'Accent')}
      </div>
      <Check label="Subtle geometric pattern under the header" checked={form.pattern} onChange={(pattern) => set({ pattern })} />
      <div className="grid gap-3 sm:grid-cols-2">
        {SOCIAL.map((key) => (
          <Field key={key} label={`${label(key)} link`}>
            <input type="url" className={FIELD} placeholder="https://" value={form.social[key] ?? ''} onChange={(e) => set({ social: { ...form.social, [key]: e.target.value } })} />
          </Field>
        ))}
      </div>
      {text('footerText', 'Footer note')}
    </Section>
  );
}

function Delivery({ initial }: { initial: StudioSettings['delivery'] }) {
  const state = useForm('delivery', initial);
  const { form, set } = state;
  const number = (key: Exclude<keyof StudioSettings['delivery'], 'requireConsent'>, title: string, max: number, hint?: string) => (
    <Field label={title} hint={hint}>
      <input type="number" className={FIELD} min={1} max={max} value={form[key]} onChange={(e) => set({ [key]: Number(e.target.value) })} />
    </Field>
  );
  return (
    <Section state={state} intro="Pacing and safety limits for the background sender.">
      <Check label="Only send marketing emails to users with explicit recorded consent" checked={form.requireConsent} onChange={(requireConsent) => set({ requireConsent })} />
      {form.requireConsent ? (
        <p className="text-sm text-ink-3">Turn this off to email all active registered users who have not unsubscribed or bounced. Unsubscribe links are always included.</p>
      ) : (
        <p className="text-sm text-ink-3">Active registered users who have not unsubscribed, bounced, or been blocked will receive marketing emails, with one-click unsubscribe links included.</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {number('ratePerMinute', 'Messages per minute', 600)}
        {number('batchSize', 'Batch size', 100)}
        {number('maxAttempts', 'Attempts per message', 8, 'Temporary failures retry with growing delays.')}
        {number('dailyLimit', 'Daily limit', 100000, 'Gmail allows about 500 a day.')}
        {number('maxRecipients', 'Largest single email', 50000, 'Protects against accidental bulk sends.')}
      </div>
    </Section>
  );
}

function Domain({ initial }: { initial: StudioSettings['domain'] }) {
  const state = useForm('domain', initial);
  const check = useSection(() => emailApi.domainCheck(), []);
  return (
    <div className="space-y-4">
      <Section state={state} intro="SPF, DKIM and DMARC are DNS records you add at your domain host. Your provider gives you their values.">
        <Field label="DKIM selector" hint="From your provider, e.g. google or resend. Needed to look up the DKIM record.">
          <input className={FIELD} value={state.form.dkimSelector} onChange={(e) => state.set({ dkimSelector: e.target.value })} />
        </Field>
      </Section>
      <div className={cn(CARD, 'max-w-3xl p-4')}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">Live DNS check{check.data?.domain ? `: ${check.data.domain}` : ''}</h2>
          <Btn small busy={check.loading} onClick={check.reload}>
            <RefreshCw aria-hidden /> Check again
          </Btn>
        </div>
        {check.error ? (
          <ErrorState error={check.error} onRetry={check.reload} />
        ) : !check.data?.domain ? (
          <p className="text-sm text-ink-3">Set a sender address first.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {check.data.records.map((r) => (
              <li key={r.type}>
                <span className={cn('font-medium', r.value ? 'text-success' : 'text-danger')}>
                  {r.type}: {r.value ? 'found' : 'not found'}
                </span>
                <span className="block break-all text-xs text-ink-3">{r.value ?? r.name}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Tracking({ initial, webhooks }: { initial: StudioSettings['tracking']; webhooks: SettingsData['webhooks'] }) {
  const state = useForm('tracking', initial);
  const { form, set } = state;
  return (
    <div className="space-y-4">
      <Section state={state} intro="Off by default. Tracking records only the first open and click time for each message, with no IP address or device details.">
        <Check label="Track opens (adds a tiny image)" checked={form.opens} onChange={(opens) => set({ opens })} />
        <Check label="Track clicks (links pass through your API)" checked={form.clicks} onChange={(clicks) => set({ clicks })} />
        <p className="text-xs text-ink-3">Mention tracking in your privacy policy before enabling it.</p>
      </Section>
      <div className={cn(CARD, 'max-w-3xl p-4 text-sm')}>
        <h2 className="mb-1 font-semibold text-ink">Delivery webhooks</h2>
        <p className="text-ink-3">
          {webhooks.configured ? 'A webhook secret is set.' : 'Not configured: set EMAIL_WEBHOOK_SECRET on the API server.'}
        </p>
        <p className="mt-2 break-all text-ink">
          <code>POST {webhooks.url}</code>
        </p>
        <p className="mt-2 text-xs text-ink-3">
          Sign each request with the headers X-QP-Timestamp (Unix seconds) and X-QP-Signature (sha256=HMAC of “timestamp.body”). Body:{' '}
          {'{"events":[{"type":"delivered|bounced|complaint","messageId":"…","email":"…"}]}'}. Provider formats need a small relay.
        </p>
      </div>
    </div>
  );
}
