'use client';

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import Link from 'next/link';
import * as Dialog from '@radix-ui/react-dialog';
import { CheckCircle2, Loader2, X, XCircle } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { emailApi, type CampaignStatus, type Meta } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';

export const FIELD =
  'h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-faint disabled:opacity-60';
export const AREA = 'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint';
export const CARD = 'rounded-xl border border-line bg-surface';

const VARIANTS = {
  primary: 'bg-[rgb(var(--ad-green))] text-white hover:bg-[rgb(var(--ad-green-hover))]',
  secondary: 'border border-line bg-surface text-ink-2 hover:bg-surface-3',
  ghost: 'text-ink-2 hover:bg-surface-3',
  danger: 'border border-line bg-surface text-danger hover:bg-surface-3',
};

export function buttonClass(variant: keyof typeof VARIANTS = 'secondary', small = false) {
  return cn(
    'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0',
    small ? 'h-8 px-2.5 text-xs' : 'h-9 px-3.5 text-sm',
    VARIANTS[variant],
  );
}

export function Btn({
  variant = 'secondary',
  small,
  busy,
  className,
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS; small?: boolean; busy?: boolean }) {
  return (
    <button type="button" {...props} disabled={disabled || busy} className={cn(buttonClass(variant, small), className)}>
      {busy ? <Loader2 className="animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

export function BtnLink({ href, variant = 'secondary', children, small }: { href: string; variant?: keyof typeof VARIANTS; children: ReactNode; small?: boolean }) {
  return (
    <Link href={href} className={buttonClass(variant, small)}>
      {children}
    </Link>
  );
}

export function Field({ label, hint, error, children, className }: { label: string; hint?: ReactNode; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1 block text-xs font-medium text-ink-2">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs text-danger">{error}</span> : hint ? <span className="mt-1 block text-xs text-ink-3">{hint}</span> : null}
    </label>
  );
}

export function Check({ label, checked, onChange, disabled }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-2">
      <input type="checkbox" className="h-4 w-4 accent-[rgb(var(--ad-green))]" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export type Notice = { tone: 'success' | 'error'; text: string } | null;

export const errorText = (err: unknown, fallback = 'Something went wrong. Please try again.') =>
  err instanceof ApiError ? err.message : fallback;

export function NoticeBar({ notice, onClose }: { notice: Notice; onClose?: () => void }) {
  if (!notice) return null;
  const Icon = notice.tone === 'success' ? CheckCircle2 : XCircle;
  return (
    <div
      role={notice.tone === 'error' ? 'alert' : 'status'}
      className={cn('mb-4 flex items-start gap-2 rounded-lg border bg-surface px-3 py-2 text-sm', notice.tone === 'success' ? 'border-success text-success' : 'border-danger text-danger')}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1 break-words">{notice.text}</span>
      {onClose ? (
        <button type="button" onClick={onClose} aria-label="Dismiss">
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}

const STATUS: Record<string, string> = {
  draft: 'bg-surface-3 text-ink-2',
  scheduled: 'text-warning',
  queued: 'text-warning',
  sending: 'text-warning',
  completed: 'text-success',
  accepted: 'text-success',
  delivered: 'text-success',
  subscribed: 'text-success',
  eligible: 'text-success',
  partially_failed: 'text-warning',
  failed: 'text-danger',
  bounced: 'text-danger',
  suppressed: 'text-danger',
  unsubscribed: 'text-danger',
  invalid: 'text-danger',
  cancelled: 'bg-surface-3 text-ink-3',
  not_recorded: 'bg-surface-3 text-ink-3',
  no_consent: 'bg-surface-3 text-ink-3',
};

export const label = (value: string) => {
  const text = value.replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export function DeliveryStatus({ status }: { status: CampaignStatus | string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line px-2 py-0.5 text-xs font-medium', STATUS[status] ?? 'text-ink-2')}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {status === 'no_consent' ? 'No consent' : status === 'accepted' ? 'Accepted' : label(status)}
    </span>
  );
}

export function CampaignProgress({ counts, total }: { counts: Record<string, number>; total: number }) {
  const good = (counts.accepted ?? 0) + (counts.delivered ?? 0);
  const bad = (counts.failed ?? 0) + (counts.bounced ?? 0);
  const skipped = (counts.cancelled ?? 0) + (counts.suppressed ?? 0);
  const waiting = (counts.queued ?? 0) + (counts.sending ?? 0);
  const all = Math.max(total, good + bad + skipped + waiting, 1);
  const done = good + bad + skipped;
  return (
    <div>
      <div className="flex h-2 overflow-hidden rounded-full bg-surface-3" role="progressbar" aria-valuemin={0} aria-valuemax={all} aria-valuenow={done} aria-label="Sending progress">
        <span className="bg-success" style={{ width: `${(good / all) * 100}%` }} />
        <span className="bg-danger" style={{ width: `${(bad / all) * 100}%` }} />
        <span className="bg-ink-faint" style={{ width: `${(skipped / all) * 100}%` }} />
      </div>
      <p className="mt-2 text-xs text-ink-3" aria-live="polite">
        {good} accepted · {bad} failed or bounced · {skipped} skipped · {waiting} waiting
      </p>
    </div>
  );
}

/** Centered dialog on desktop, bottom sheet on small screens. */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/40" />
        <Dialog.Content
          className={cn(
            'admin-root fixed inset-x-0 bottom-0 z-[81] flex max-h-[90dvh] flex-col rounded-t-xl border border-line bg-surface text-ink shadow-xl sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[calc(100%-2rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl',
            wide ? 'sm:max-w-3xl' : 'sm:max-w-md',
          )}
        >
          <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
            <div className="min-w-0">
              <Dialog.Title className="text-[16px] font-semibold">{title}</Dialog.Title>
              <Dialog.Description className={description ? 'mt-0.5 text-xs text-ink-3' : 'sr-only'}>{description ?? title}</Dialog.Description>
            </div>
            <Dialog.Close className="rounded-lg p-1.5 text-ink-3 hover:bg-surface-3" aria-label="Close">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>
          {children ? <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div> : null}
          {footer ? <div className="flex flex-wrap justify-end gap-2 border-t border-line px-4 py-3">{footer}</div> : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Rendered email in a sandboxed frame: no scripts, no navigation. */
export function EmailFrame({ html, className, title = 'Email preview' }: { html: string; className?: string; title?: string }) {
  return <iframe title={title} sandbox="" srcDoc={html} className={cn('w-full border-0 bg-white', className)} />;
}

export function DateRange({ from, to, onChange }: { from: string; to: string; onChange: (from: string, to: string) => void }) {
  const days = (n: number) => {
    const end = new Date();
    onChange(new Date(end.getTime() - (n - 1) * 86_400_000).toISOString().slice(0, 10), end.toISOString().slice(0, 10));
  };
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Date range">
      {[7, 30, 90].map((n) => (
        <Btn key={n} small variant="ghost" onClick={() => days(n)}>
          {n} days
        </Btn>
      ))}
      <input type="date" aria-label="From date" className={cn(FIELD, 'h-8 w-36 text-xs')} value={from} max={to} onChange={(e) => onChange(e.target.value, to)} />
      <input type="date" aria-label="To date" className={cn(FIELD, 'h-8 w-36 text-xs')} value={to} min={from} onChange={(e) => onChange(from, e.target.value)} />
    </div>
  );
}

export function useDateRange() {
  const [range, setRange] = useState(() => {
    const end = new Date();
    return { from: new Date(end.getTime() - 29 * 86_400_000).toISOString().slice(0, 10), to: end.toISOString().slice(0, 10) };
  });
  return { ...range, set: (from: string, to: string) => setRange({ from, to }) };
}

export const percent = (v: number | null | undefined) => (v == null ? 'Not available' : `${Math.round(v * 1000) / 10}%`);

let metaCache: Promise<Meta> | null = null;
export function useMeta() {
  const [meta, setMeta] = useState<Meta | null>(null);
  useEffect(() => {
    metaCache ??= emailApi.meta();
    metaCache.then(setMeta).catch(() => {
      metaCache = null;
    });
  }, []);
  return meta;
}

export function useDebounced<T>(value: T, ms = 500): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

/** Warns before leaving the page (reload, close or in-app link) while changes are unsaved. */
export function useUnsavedWarning(dirty: boolean) {
  const ref = useRef(dirty);
  ref.current = dirty;
  useEffect(() => {
    const unload = (e: BeforeUnloadEvent) => {
      if (ref.current) e.preventDefault();
    };
    const click = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest?.('a[href]');
      if (!ref.current || !link || link.getAttribute('target') === '_blank' || link.closest('[contenteditable]')) return;
      if (!window.confirm('You have unsaved changes. Leave this page?')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('beforeunload', unload);
      document.removeEventListener('click', click, true);
    };
  }, []);
}
