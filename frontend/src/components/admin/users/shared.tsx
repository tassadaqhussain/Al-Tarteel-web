'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AlertTriangle, CheckCircle2, Info, Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ApiError } from '@/lib/api';
import {
  usersApi, ROLE_LABEL,
  type Access, type AdminUserRow, type Engagement, type UserRole, type UserStatus,
} from '@/lib/admin-users-api';

/* ── Toasts ──────────────────────────────────────────────────────────── */

type Toast = { id: number; kind: 'success' | 'error'; text: string };
const ToastCtx = createContext<{ push: (kind: Toast['kind'], text: string) => void }>({ push: () => {} });
export const useToast = () => useContext(ToastCtx);

export function errorText(e: unknown) {
  return e instanceof ApiError || e instanceof Error ? e.message : 'Something went wrong';
}

const RANK: Record<UserRole, number> = { SUPER_ADMIN: 100, ADMIN: 80, CONTENT_MANAGER: 50, SUPPORT_AGENT: 40, ANALYST: 30, USER: 0 };
/** Mirrors the server rule for showing/hiding controls. The server remains the authority. */
export const canManage = (actor: UserRole, target: UserRole) => actor === 'SUPER_ADMIN' || RANK[actor] > RANK[target];

/* ── Session-wide context: current admin's access ────────────────────── */

type AccessState = { access: Access | null; loading: boolean; error: unknown };
const AccessCtx = createContext<AccessState>({ access: null, loading: true, error: null });
export const useAccess = () => useContext(AccessCtx);

export function UsersProviders({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);
  const push = useCallback((kind: Toast['kind'], text: string) => {
    const id = nextId.current++;
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 7000 : 4000);
  }, []);
  const [state, setState] = useState<AccessState>({ access: null, loading: true, error: null });
  useEffect(() => {
    usersApi.access().then((access) => setState({ access, loading: false, error: null })).catch((error) => setState({ access: null, loading: false, error }));
  }, []);
  const value = useMemo(() => ({ push }), [push]);
  return (
    <ToastCtx.Provider value={value}>
      <AccessCtx.Provider value={state}>
        {children}
        <div className="pointer-events-none fixed bottom-4 right-4 z-[90] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} role={t.kind === 'error' ? 'alert' : 'status'} className="pointer-events-auto flex items-start gap-2 rounded-lg border border-line bg-surface p-3 text-sm text-ink shadow-lg">
              {t.kind === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden />}
              <span className="min-w-0 flex-1 break-words">{t.text}</span>
              <button type="button" aria-label="Dismiss" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} className="rounded p-0.5 text-ink-3 hover:bg-surface-3"><X className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </div>
      </AccessCtx.Provider>
    </ToastCtx.Provider>
  );
}

/* ── Badges (account status, verification and engagement stay separate) ─ */

const pill = 'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium';
const TONES = {
  green: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
  gray: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  orange: 'bg-orange-50 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300',
  red: 'bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-300',
  amber: 'bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300',
  blue: 'bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300',
} as const;

const STATUS: Record<UserStatus, { label: string; tone: keyof typeof TONES }> = {
  ACTIVE: { label: 'Active', tone: 'green' },
  PENDING: { label: 'Pending verification', tone: 'amber' },
  SUSPENDED: { label: 'Suspended', tone: 'orange' },
  BLOCKED: { label: 'Blocked', tone: 'red' },
};
export function StatusBadge({ status }: { status: UserStatus }) {
  const s = STATUS[status];
  return <span className={cn(pill, TONES[s.tone])}><span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />{s.label}</span>;
}

export function EngagementBadge({ value }: { value: Engagement }) {
  const map = { active: ['Recently active', 'green'], inactive: ['Inactive', 'gray'], never: ['Never active', 'gray'] } as const;
  const [label, tone] = map[value];
  return <span className={cn(pill, TONES[tone])}>{label}</span>;
}

export function VerifiedBadge({ verified }: { verified: boolean }) {
  return verified ? (
    <span className={cn(pill, TONES.green)}><CheckCircle2 className="h-3 w-3" aria-hidden />Verified</span>
  ) : (
    <span className={cn(pill, TONES.gray)}><Info className="h-3 w-3" aria-hidden />Unverified</span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  const staff = role !== 'USER';
  return <span className={cn(pill, staff ? TONES.blue : TONES.gray)}>{ROLE_LABEL[role]}</span>;
}

export function Avatar({ user, size = 32 }: { user: Pick<AdminUserRow, 'name' | 'email' | 'id'>; size?: number }) {
  const label = user.name || user.email || `#${user.id}`;
  const initials = label.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || '?';
  return (
    <span aria-hidden style={{ width: size, height: size, fontSize: size * 0.38 }} className="flex shrink-0 items-center justify-center rounded-full bg-[rgb(var(--ad-green-soft))] font-semibold text-brand">
      {initials}
    </span>
  );
}

/* ── Confirmation dialog with a mandatory reason ─────────────────────── */

export type ReasonRequest = {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  destructive?: boolean;
  /** Minimum characters; 0 = no reason field. */
  reasonMin?: number;
  reasonLabel?: string;
  run: (reason: string) => Promise<unknown>;
};

export function ReasonDialog({ request, onClose }: { request: ReasonRequest | null; onClose: () => void }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { setReason(''); setError(null); setBusy(false); }, [request]);
  const min = request?.reasonMin ?? 0;
  const valid = reason.trim().length >= min;
  const submit = async () => {
    if (!request || !valid) return;
    setBusy(true);
    setError(null);
    try {
      await request.run(reason.trim());
      onClose();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog.Root open={!!request} onOpenChange={(o) => !o && !busy && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/40" />
        <Dialog.Content className="admin-root fixed left-1/2 top-1/2 z-[81] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-line bg-surface p-5 text-ink shadow-xl">
          <Dialog.Title className="text-[17px] font-semibold">{request?.title}</Dialog.Title>
          <Dialog.Description asChild><div className="mt-2 text-sm text-ink-3">{request?.description}</div></Dialog.Description>
          {min > 0 && (
            <div className="mt-4">
              <label htmlFor="reason" className="text-xs font-medium text-ink-2">{request?.reasonLabel ?? 'Reason'} <span className="text-ink-3">(required, recorded in the audit log)</span></label>
              <textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={500} autoFocus className="mt-1 w-full rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm" />
              <p className="mt-1 text-xs text-ink-3">{reason.trim().length}/{min} minimum characters</p>
            </div>
          )}
          {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800 dark:bg-red-950/50 dark:text-red-300">{error}</p>}
          <div className="mt-5 flex justify-end gap-2">
            <Dialog.Close disabled={busy} className="h-9 rounded-lg border border-line px-3 text-sm font-medium text-ink-2 hover:bg-surface-3">Cancel</Dialog.Close>
            <button type="button" onClick={submit} disabled={busy || !valid} className={cn('inline-flex h-9 items-center gap-2 rounded-lg px-4 text-sm font-medium text-white disabled:opacity-50', request?.destructive ? 'bg-danger hover:opacity-90' : 'bg-[rgb(var(--ad-green))] hover:bg-[rgb(var(--ad-green-hover))]')}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              {request?.confirmLabel}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
