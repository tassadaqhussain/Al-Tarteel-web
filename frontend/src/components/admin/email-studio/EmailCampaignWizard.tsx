'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check as CheckIcon, Copy, Save } from 'lucide-react';
import { emailApi, type EmailCampaign } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { useConfirm } from '../overlays';
import { ErrorState, SkeletonCard, useSection } from '../ui';
import { AudienceSelector } from './AudienceSelector';
import { CampaignDetailsForm, type Draft } from './CampaignDetailsForm';
import { CampaignReview } from './CampaignReview';
import { EmailBuilder } from './EmailBuilder';
import { newBlock } from './EmailContentBlocks';
import { EmailStudioHeader } from './EmailStudioLayout';
import { inZone } from './ScheduleEmailDialog';
import { Btn, BtnLink, CampaignProgress, CARD, DeliveryStatus, EmailFrame, errorText, FIELD, NoticeBar, useUnsavedWarning, type Notice } from './common';

const STEPS = ['Details', 'Audience', 'Design', 'Review & Send'];
const KEYS: (keyof Draft)[] = ['name', 'subject', 'preheader', 'category', 'language', 'senderName', 'senderEmail', 'replyTo', 'design', 'audience'];

const pick = (c: EmailCampaign): Draft => Object.fromEntries(KEYS.map((k) => [k, c[k]])) as Draft;
const backupKey = (id: number | null) => `qp-email-draft-${id ?? 'new'}`;
const emailOk = (v: string) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const fresh = (): Draft => ({
  name: '',
  subject: '',
  preheader: '',
  category: 'newsletter',
  language: 'en',
  senderName: '',
  senderEmail: '',
  replyTo: '',
  design: { version: 1, layout: 'branded', contentWidth: 600, blocks: [newBlock('heading'), newBlock('paragraph'), newBlock('button')] },
  audience: { mode: 'all' },
});

export function EmailCampaignWizard() {
  const router = useRouter();
  const params = useSearchParams();
  const urlId = Number(params.get('id')) || null;
  const step = Math.min(3, Math.max(0, Number(params.get('step') ?? 1) - 1));

  const [campaign, setCampaign] = useState<EmailCampaign | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [save, setSave] = useState<'saved' | 'dirty' | 'saving' | 'error'>('saved');
  const [notice, setNotice] = useState<Notice>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [tick, setTick] = useState(0);
  const id = useRef<number | null>(null);
  const latest = useRef<Draft | null>(null);
  const edits = useRef(0);
  /** Changes when another draft is opened, so a late save cannot attach to it. */
  const opened = useRef(0);
  const saving = useRef<Promise<EmailCampaign | null> | null>(null);
  const templates = useSection(() => emailApi.templates(), []);
  const { ask, dialog } = useConfirm();
  useUnsavedWarning(save !== 'saved');

  const go = useCallback(
    (nextStep: number, campaignId = id.current) => {
      router.replace(`/admin/email/compose?${campaignId ? `id=${campaignId}&` : ''}step=${nextStep + 1}`, { scroll: false });
    },
    [router],
  );

  useEffect(() => {
    // Our own URL update after the first save must not reload over what is being typed.
    if (urlId && urlId === id.current && draft && !tick) return;
    id.current = urlId;
    opened.current++;
    let stored: Draft | null = null;
    try {
      stored = JSON.parse(localStorage.getItem(backupKey(urlId)) ?? 'null');
    } catch {
      /* storage unavailable */
    }
    const open = (server: Draft, c: EmailCampaign | null) => {
      const restore = stored && (!c || c.status === 'draft') && JSON.stringify(stored) !== JSON.stringify(server);
      const value = restore ? stored! : server;
      latest.current = value;
      setDraft(value);
      setCampaign(c);
      setSave(restore ? 'dirty' : 'saved');
      if (restore) {
        edits.current++;
        setNotice({ tone: 'success', text: 'Restored changes that had not reached the server.' });
      }
    };
    setLoadError(null);
    if (!urlId) {
      open(fresh(), null);
      return;
    }
    emailApi.campaign(urlId).then((c) => open(pick(c), c)).catch(setLoadError);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlId, tick]);

  /** Saves the latest draft; a failure keeps it in this browser. */
  const persist = useCallback(async (): Promise<EmailCampaign | null> => {
    if (saving.current) await saving.current;
    const work = (async () => {
      const value = latest.current;
      if (!value) return null;
      const version = edits.current;
      const session = opened.current;
      setSave('saving');
      try {
        // Half-typed addresses are left out so the rest of the draft still saves.
        const body = { ...value, name: value.name || 'Untitled email' } as Partial<Draft>;
        if (!emailOk(value.senderEmail)) delete body.senderEmail;
        if (!emailOk(value.replyTo)) delete body.replyTo;
        if (!id.current) {
          if (!body.senderName) delete body.senderName;
          if (!body.senderEmail) delete body.senderEmail;
          if (!body.replyTo) delete body.replyTo;
        }
        const saved = id.current ? await emailApi.updateCampaign(id.current, body) : await emailApi.createCampaign(body);
        if (session !== opened.current) return null;
        const created = !id.current;
        id.current = saved.id;
        setCampaign(saved);
        try {
          localStorage.removeItem(backupKey(created ? null : saved.id));
        } catch {
          /* storage unavailable */
        }
        if (created) {
          const filled = { ...latest.current!, senderName: latest.current!.senderName || saved.senderName, senderEmail: latest.current!.senderEmail || saved.senderEmail, replyTo: latest.current!.replyTo || saved.replyTo };
          latest.current = filled;
          setDraft(filled);
          window.history.replaceState(null, '', `/admin/email/compose?id=${saved.id}&step=${new URLSearchParams(window.location.search).get('step') ?? 1}`);
        }
        setSave(edits.current === version ? 'saved' : 'dirty');
        return saved;
      } catch (err) {
        if (session !== opened.current) return null;
        setSave('error');
        setNotice({ tone: 'error', text: `Not saved: ${errorText(err, 'network problem')}. Your work is kept in this browser.` });
        return null;
      }
    })();
    saving.current = work;
    return work;
  }, []);

  const editable = !campaign || campaign.status === 'draft';

  useEffect(() => {
    if (save !== 'dirty' || !editable) return;
    const t = setTimeout(() => void persist(), 1500);
    return () => clearTimeout(t);
  }, [save, draft, persist, editable]);

  const change = (patch: Partial<Draft>) => {
    if (!latest.current || !editable) return;
    const next = { ...latest.current, ...patch };
    latest.current = next;
    edits.current++;
    setDraft(next);
    setSave('dirty');
    try {
      localStorage.setItem(backupKey(id.current), JSON.stringify(next));
    } catch {
      /* storage full or unavailable */
    }
  };

  // Live progress while a campaign is going out.
  useEffect(() => {
    if (!campaign || !['queued', 'sending', 'scheduled'].includes(campaign.status)) return;
    const t = setInterval(() => {
      emailApi.campaign(campaign.id).then(setCampaign).catch(() => {});
    }, 5000);
    return () => clearInterval(t);
  }, [campaign]);

  const moveTo = async (next: number) => {
    if (editable && (save !== 'saved' || !id.current) && !(await persist())) return;
    setNotice(null);
    go(next);
  };

  const act = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) });
    }
  };

  if (loadError) {
    return (
      <div className={CARD}>
        <ErrorState error={loadError} onRetry={() => setTick((t) => t + 1)} />
      </div>
    );
  }
  if (!draft) return <SkeletonCard lines={10} />;

  if (campaign && !editable) {
    return (
      <>
        {dialog}
        <EmailStudioHeader
          title={campaign.name}
          description={campaign.subject}
          actions={
            <>
              <DeliveryStatus status={campaign.status} />
              <BtnLink href={`/admin/email/history?campaignId=${campaign.id}`}>Delivery history</BtnLink>
              <Btn onClick={() => void act(async () => {
                const copy = await emailApi.duplicateCampaign(campaign.id);
                setDraft(null);
                router.push(`/admin/email/compose?id=${copy.id}`);
              })}>
                <Copy aria-hidden /> Duplicate
              </Btn>
            </>
          }
        />
        <NoticeBar notice={notice} onClose={() => setNotice(null)} />
        {campaign.status === 'scheduled' ? (
          <>
            <div className={cn(CARD, 'mb-4 flex flex-wrap items-center gap-2 p-4')}>
              <p className="mr-auto text-sm text-ink">Scheduled for {campaign.scheduledAt ? inZone(campaign.scheduledAt) : '—'}</p>
              <Btn onClick={() => void act(async () => setCampaign(await emailApi.unschedule(campaign.id)))}>Unschedule and edit</Btn>
              <Btn variant="danger" onClick={async () => {
                if (await ask({ title: 'Cancel this email?', description: 'It will not be sent.', confirmLabel: 'Cancel email', destructive: true })) {
                  await act(async () => setCampaign(await emailApi.cancel(campaign.id)));
                }
              }}>
                Cancel email
              </Btn>
            </div>
            <CampaignReview campaign={campaign} onSent={setCampaign} onSaveDraft={() => {}} />
          </>
        ) : (
          <>
            <div className={cn(CARD, 'mb-4 p-4')}>
              <CampaignProgress counts={campaign.counts} total={campaign.recipientCount} />
              <div className="mt-3 flex flex-wrap gap-2">
                {['queued', 'sending'].includes(campaign.status) ? (
                  <Btn variant="danger" onClick={async () => {
                    if (await ask({ title: 'Stop sending?', description: 'Messages already accepted cannot be recalled.', confirmLabel: 'Stop sending', destructive: true })) {
                      await act(async () => setCampaign(await emailApi.cancel(campaign.id)));
                    }
                  }}>
                    Stop sending
                  </Btn>
                ) : null}
                {campaign.counts.failed ? (
                  <Btn onClick={() => void act(async () => {
                    const { queued } = await emailApi.retryCampaign(campaign.id);
                    setNotice({ tone: 'success', text: `${queued} failed messages queued again.` });
                    setCampaign(await emailApi.campaign(campaign.id));
                  })}>
                    Retry {campaign.counts.failed} failed
                  </Btn>
                ) : null}
              </div>
            </div>
            <SentPreview id={campaign.id} />
          </>
        )}
      </>
    );
  }

  const saveText = { saved: id.current ? 'Draft saved' : 'Not saved yet', dirty: 'Unsaved changes', saving: 'Saving…', error: 'Save failed' }[save];

  return (
    <>
      <EmailStudioHeader
        title="Compose Email"
        description={draft.name || 'New email'}
        actions={
          <>
            <span className={cn('text-xs', save === 'error' ? 'text-danger' : 'text-ink-3')} aria-live="polite">
              {saveText}
            </span>
            {save === 'error' ? <Btn small onClick={() => void persist()}>Retry save</Btn> : null}
            {!id.current ? (
              <select
                aria-label="Start from a template"
                className={cn(FIELD, 'w-auto')}
                value=""
                onChange={(e) => {
                  const t = templates.data?.find((x) => x.id === Number(e.target.value));
                  if (t) change({ name: t.name, subject: t.subject, preheader: t.preheader, category: t.category, language: t.language, design: t.design });
                }}
              >
                <option value="">Start from a template…</option>
                {templates.data?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            ) : null}
          </>
        }
      />
      <nav aria-label="Progress" className="mb-4">
        <ol className="flex gap-1 sm:gap-2">
          {STEPS.map((name, i) => (
            <li key={name} className="flex-1">
              <button
                type="button"
                aria-current={i === step ? 'step' : undefined}
                disabled={i > step && !id.current}
                onClick={() => void moveTo(i)}
                className={cn(
                  'flex w-full items-center justify-center gap-2 rounded-lg border px-2 py-2 text-sm disabled:opacity-50 sm:justify-start sm:px-3',
                  i === step ? 'border-[rgb(var(--ad-green))] bg-[rgb(var(--ad-green-soft))] font-semibold text-ink' : 'border-line bg-surface text-ink-3',
                )}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs">
                  {i < step ? <CheckIcon className="h-3 w-3" aria-label="Done" /> : i + 1}
                </span>
                <span className={cn('truncate', i !== step && 'sr-only sm:not-sr-only')}>{name}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <NoticeBar notice={notice} onClose={() => setNotice(null)} />

      {step === 0 ? <CampaignDetailsForm draft={draft} onChange={change} /> : null}
      {step === 1 ? <AudienceSelector value={draft.audience} category={draft.category} onChange={(audience) => change({ audience })} /> : null}
      {step === 2 ? (
        <EmailBuilder
          design={draft.design}
          onChange={(design) => change({ design })}
          subject={draft.subject}
          preheader={draft.preheader}
          language={draft.language}
          category={draft.category}
        />
      ) : null}
      {step === 3 ? (
        campaign && save === 'saved' ? (
          <CampaignReview campaign={campaign} onSent={setCampaign} onSaveDraft={() => router.push('/admin/email')} />
        ) : (
          <SkeletonCard lines={8} />
        )
      ) : null}

      {step < 3 ? (
        <div className="sticky bottom-0 z-20 -mx-4 mt-4 flex items-center gap-2 border-t border-line bg-surface px-4 py-3 sm:mx-0 sm:rounded-xl sm:border">
          <Btn disabled={step === 0} onClick={() => void moveTo(step - 1)}>
            <ArrowLeft aria-hidden /> Back
          </Btn>
          <span className="flex-1" />
          <Btn busy={save === 'saving'} onClick={() => void persist()}>
            <Save aria-hidden /> Save draft
          </Btn>
          <Btn variant="primary" onClick={() => void moveTo(step + 1)}>
            Next <ArrowRight aria-hidden />
          </Btn>
        </div>
      ) : (
        <div className="mt-3">
          <Btn onClick={() => void moveTo(2)}>
            <ArrowLeft aria-hidden /> Back to design
          </Btn>
        </div>
      )}
    </>
  );
}

/** What was actually sent keeps the branding it was sent with. */
function SentPreview({ id }: { id: number }) {
  const { data, error, reload } = useSection(async () => {
    const history = await emailApi.messages({ campaignId: id });
    const first = history.items.find((m) => m.kind !== 'test');
    return first ? emailApi.message(first.id) : null;
  }, [id]);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data?.previewHtml) return null;
  return (
    <div className={cn(CARD, 'p-3')}>
      <h2 className="mb-2 text-sm font-semibold text-ink">As sent to {data.email}</h2>
      <EmailFrame html={data.previewHtml} className="h-[640px] rounded-lg" />
    </div>
  );
}
