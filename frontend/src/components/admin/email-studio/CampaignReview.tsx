'use client';

import { useState } from 'react';
import { CalendarClock, CheckCircle2, FlaskConical, Save, Send, XCircle } from 'lucide-react';
import { emailApi, type EmailCampaign } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { ErrorState, SkeletonCard, useSection } from '../ui';
import { AudienceSummary } from './AudienceSummary';
import { adminZone, inZone, ScheduleEmailDialog } from './ScheduleEmailDialog';
import { SendConfirmationDialog } from './SendConfirmationDialog';
import { Btn, CARD, EmailFrame, errorText, label, NoticeBar, type Notice } from './common';

export function CampaignReview({ campaign, onSent, onSaveDraft }: { campaign: EmailCampaign; onSent: (c: EmailCampaign) => void; onSaveDraft: () => void }) {
  const review = useSection(() => emailApi.review(campaign.id), [campaign.id, campaign.updatedAt]);
  const preview = useSection(() => emailApi.preview(campaign.id), [campaign.id, campaign.updatedAt]);
  const [confirm, setConfirm] = useState(false);
  const [schedule, setSchedule] = useState(false);
  const [busy, setBusy] = useState<'send' | 'test' | 'schedule' | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const data = review.data;

  const run = async (kind: 'send' | 'test' | 'schedule', fn: () => Promise<void>) => {
    setBusy(kind);
    setNotice(null);
    try {
      await fn();
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) });
      review.reload();
    } finally {
      setBusy(null);
      setConfirm(false);
      setSchedule(false);
    }
  };

  if (review.error && !data) {
    return (
      <div className={CARD}>
        <ErrorState error={review.error} onRetry={review.reload} />
      </div>
    );
  }
  if (!data) return <SkeletonCard lines={8} />;

  const facts: [string, string][] = [
    ['Campaign', campaign.name],
    ['Subject', campaign.subject || '—'],
    ['Preheader', campaign.preheader || '—'],
    ['Category', `${label(campaign.category)} (${data.kind})`],
    ['Language', new Intl.DisplayNames(['en'], { type: 'language' }).of(campaign.language) ?? campaign.language],
    ['From', `${campaign.senderName} <${campaign.senderEmail || 'default sender'}>`],
    ['Reply-to', campaign.replyTo || '—'],
    ['Template layout', label(campaign.design.layout)],
    ['Sending method', `SMTP (${label(data.provider)}), up to ${data.ratePerMinute} a minute`],
    ['Schedule', campaign.scheduledAt && campaign.status === 'scheduled' ? inZone(campaign.scheduledAt) : 'Not scheduled'],
    ['Timezone', adminZone()],
  ];

  return (
    <div className="space-y-4">
      <NoticeBar notice={notice} onClose={() => setNotice(null)} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <section className={cn(CARD, 'p-4')}>
            <h2 className="mb-2 text-sm font-semibold text-ink">Details</h2>
            <dl className="space-y-1 text-sm">
              {facts.map(([k, v]) => (
                <div key={k} className="flex gap-3">
                  <dt className="w-32 shrink-0 text-ink-3">{k}</dt>
                  <dd className="min-w-0 break-words text-ink" dir="auto">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className={cn(CARD, 'p-4')}>
            <h2 className="mb-2 text-sm font-semibold text-ink">Checklist</h2>
            <ul className="space-y-2">
              {data.checklist.map((c) => (
                <li key={c.key} className="flex gap-2 text-sm">
                  {c.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-label="Passed" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-label="Needs attention" />}
                  <span className="min-w-0">
                    <span className="font-medium text-ink">{c.label}</span>
                    <span className="block break-words text-xs text-ink-3">{c.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <AudienceSummary summary={data.summary} />
        </div>
        <section className={cn(CARD, 'p-3')}>
          <h2 className="mb-2 text-sm font-semibold text-ink">Preview</h2>
          {preview.data ? <EmailFrame html={preview.data.html} className="h-[640px] rounded-lg" /> : <SkeletonCard lines={10} />}
        </section>
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface px-4 py-3 sm:mx-0 sm:rounded-xl sm:border">
        <span className="mr-auto text-sm text-ink-3">{data.recipientCount} recipients</span>
        <Btn
          busy={busy === 'test'}
          onClick={() => void run('test', async () => setNotice({ tone: 'success', text: `Test sent to ${(await emailApi.sendTest(campaign.id)).to}.` }))}
        >
          <FlaskConical aria-hidden /> Send test to me
        </Btn>
        {campaign.status === 'draft' ? (
          <Btn onClick={onSaveDraft}>
            <Save aria-hidden /> Save draft
          </Btn>
        ) : null}
        <Btn disabled={!data.ready} onClick={() => setSchedule(true)}>
          <CalendarClock aria-hidden /> {campaign.status === 'scheduled' ? 'Reschedule' : 'Schedule'}
        </Btn>
        <Btn variant="primary" disabled={!data.ready} onClick={() => setConfirm(true)}>
          <Send aria-hidden /> Send now
        </Btn>
      </div>

      <SendConfirmationDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        busy={busy === 'send'}
        count={data.recipientCount}
        subject={campaign.subject}
        onConfirm={() => void run('send', async () => onSent(await emailApi.sendNow(campaign.id, data.recipientCount)))}
      />
      <ScheduleEmailDialog
        open={schedule}
        onClose={() => setSchedule(false)}
        busy={busy === 'schedule'}
        count={data.recipientCount}
        current={campaign.status === 'scheduled' ? campaign.scheduledAt : null}
        onSchedule={(at, zone) => void run('schedule', async () => onSent(await emailApi.schedule(campaign.id, at, zone, data.recipientCount)))}
      />
    </div>
  );
}
