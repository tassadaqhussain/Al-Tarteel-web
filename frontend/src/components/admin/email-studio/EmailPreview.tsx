'use client';

import { useEffect, useState } from 'react';
import { Maximize2, Monitor, Smartphone } from 'lucide-react';
import { emailApi, type EmailDesign, type Recipient, type Rendered } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { SkeletonBlock } from '../ui';
import { Btn, EmailFrame, errorText, FIELD, Modal, useDebounced } from './common';

export function EmailPreview({
  design,
  subject,
  preheader,
  language,
  category,
  className,
}: {
  design: EmailDesign;
  subject: string;
  preheader: string;
  language: string;
  category: string;
  className?: string;
}) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [full, setFull] = useState(false);
  const [userId, setUserId] = useState(0);
  const [people, setPeople] = useState<Recipient[]>([]);
  const [rendered, setRendered] = useState<Rendered | null>(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const input = useDebounced(JSON.stringify({ design, subject, preheader, language, category, userId: userId || undefined }), 600);

  useEffect(() => {
    emailApi.audience({ limit: 25 }).then((r) => setPeople(r.rows)).catch(() => {});
  }, []);

  useEffect(() => {
    let live = true;
    emailApi
      .render(JSON.parse(input))
      .then((r) => {
        if (!live) return;
        setRendered(r);
        setError('');
      })
      .catch((err) => live && setError(errorText(err)));
    return () => {
      live = false;
    };
  }, [input, retry]);

  const frame = (height: string) => (
    <div className="rounded-xl border border-line bg-surface-3 p-2">
      {rendered ? (
        <>
          <p className="mb-2 truncate px-1 text-xs text-ink-2">
            <span className="font-medium text-ink">Subject:</span> {rendered.subject || '(no subject)'}
          </p>
          <div className="mx-auto transition-[max-width]" style={{ maxWidth: device === 'mobile' ? 375 : '100%' }}>
            <EmailFrame html={rendered.html} className={cn('rounded-lg', height)} />
          </div>
        </>
      ) : (
        <SkeletonBlock className={height} />
      )}
    </div>
  );

  const toggle = (value: 'desktop' | 'mobile', Icon: typeof Monitor, text: string) => (
    <Btn small variant={device === value ? 'primary' : 'secondary'} aria-pressed={device === value} onClick={() => setDevice(value)}>
      <Icon aria-hidden /> {text}
    </Btn>
  );

  const controls = (
    <div className="mb-2 flex flex-wrap items-center gap-2">
      {toggle('desktop', Monitor, 'Desktop')}
      {toggle('mobile', Smartphone, 'Mobile')}
      <select aria-label="Preview as recipient" className={cn(FIELD, 'h-8 w-auto max-w-[14rem] text-xs')} value={userId} onChange={(e) => setUserId(Number(e.target.value))}>
        <option value={0}>Sample recipient</option>
        {people.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name || p.email}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className={className}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        {controls}
        <Btn small onClick={() => setFull(true)}>
          <Maximize2 aria-hidden /> Full screen
        </Btn>
      </div>
      {error ? (
        <p role="alert" className="mb-2 text-sm text-danger">
          {error}{' '}
          <button type="button" className="underline" onClick={() => setRetry((n) => n + 1)}>
            Retry
          </button>
        </p>
      ) : null}
      {frame('h-[560px]')}
      <Modal open={full} onClose={() => setFull(false)} title="Email preview" wide>
        {controls}
        {frame('h-[65dvh]')}
      </Modal>
    </div>
  );
}
