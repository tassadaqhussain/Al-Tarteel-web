'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowDown, ArrowUp, ArrowUpDown, Check, ChevronLeft, ChevronRight, Columns3, Copy, Download, Loader2, Plus,
  RefreshCw, Search, SlidersHorizontal, UserCheck, UserPlus, Users, UserX, X, type LucideIcon,
} from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { cn } from '@/lib/utils';
import { EmptyState, ErrorState, Sparkline } from '@/components/admin/ui';
import { APP_LOCALES } from '@/lib/i18n/app-locales';
import {
  usersApi, can, formatDate, relativeTime, ROLE_LABEL, ROLES, FILTER_KEYS,
  type AdminUserRow, type Filters, type UserList, type UserRole, type UserStats,
} from '@/lib/admin-users-api';
import { ActionsMenu, useUserActions } from './UserActions';
import { UserFormDrawer } from './UserFormDrawer';
import {
  Avatar, EngagementBadge, errorText, ReasonDialog, RoleBadge, StatusBadge, useAccess, useToast, VerifiedBadge, type ReasonRequest,
} from './shared';

const PAGE_SIZES = [10, 25, 50, 100];
const COLS_KEY = 'qp-admin-users-columns';
const DAY = 86_400_000;

type ColKey = 'id' | 'role' | 'status' | 'verified' | 'registered' | 'lastActive' | 'reading' | 'hifz';
const COLUMN_DEFS: { key: ColKey; label: string; sort?: string; defaultOn: boolean }[] = [
  { key: 'id', label: 'User ID', defaultOn: true },
  { key: 'role', label: 'Role', sort: 'role', defaultOn: true },
  { key: 'status', label: 'Account status', sort: 'status', defaultOn: true },
  { key: 'verified', label: 'Email', defaultOn: true },
  { key: 'registered', label: 'Registered', sort: 'createdAt', defaultOn: true },
  { key: 'lastActive', label: 'Last active', sort: 'lastActiveAt', defaultOn: true },
  { key: 'reading', label: 'Reading events', defaultOn: false },
  { key: 'hifz', label: 'Hifz progress', defaultOn: true },
];

/** Sidebar shortcuts. They only seed the filters; once a filter is edited the explicit URL values win. */
export function viewFilters(view: string | null): Filters {
  const iso = (d: number) => new Date(Date.now() - d * DAY).toISOString().slice(0, 10);
  switch (view) {
    case 'active': return { status: 'active', engagement: 'active' };
    case 'new': return { createdFrom: iso(30), sort: 'createdAt', order: 'desc' };
    case 'inactive': return { status: 'active', engagement: 'inactive' };
    case 'admins': return { role: 'SUPER_ADMIN,ADMIN' };
    case 'suspended': return { status: 'suspended' };
    case 'hifz': return { hifz: 'enrolled' };
    default: return {};
  }
}

function readFilters(sp: URLSearchParams): Filters {
  const f: Filters = {};
  FILTER_KEYS.forEach((k) => { const v = sp.get(k); if (v) f[k] = v; });
  return f;
}

const select = 'h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-ink';

/* ── Summary card ───────────────────────────────────────────────────── */

function Delta({ cur, prev, label }: { cur: number; prev: number; label: string }) {
  if (prev === 0) return <span className="text-xs text-ink-3">{cur > 0 ? 'No prior-period data' : 'No change'}</span>;
  const pct = ((cur - prev) / prev) * 100;
  const up = pct >= 0;
  return (
    <span className={cn('text-xs font-medium tabular-nums', up ? 'text-success' : 'text-danger')}>
      {up ? '▲' : '▼'} {Math.abs(pct).toFixed(1)}%<span className="ml-1 font-normal text-ink-3">{label}</span>
    </span>
  );
}

function StatCard({ title, icon: Icon, value, delta, caption, spark, tooltip, selected, onClick }: {
  title: string; icon: LucideIcon; value: number | null; delta?: React.ReactNode; caption?: string; spark?: number[] | null; tooltip: string; selected: boolean; onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} title={tooltip} className={cn('rounded-xl border bg-surface p-4 text-left transition-colors hover:border-line-strong focus-visible:ring-2 focus-visible:ring-brand', selected ? 'border-[rgb(var(--ad-green))] ring-1 ring-[rgb(var(--ad-green))]' : 'border-line')}>
      <div className="flex items-center gap-2 text-xs font-medium text-ink-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[rgb(var(--ad-green-soft))] text-brand"><Icon className="h-4 w-4" aria-hidden /></span>
        {title}
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[28px] font-semibold leading-none tabular-nums text-ink">{value === null ? '—' : value.toLocaleString()}</p>
          <div className="mt-2 min-h-4">{delta}</div>
          {caption && <p className="mt-1 text-xs leading-snug text-ink-3">{caption}</p>}
        </div>
        {spark && spark.some((v) => v > 0) ? <Sparkline values={spark} className="h-9 w-24 shrink-0" /> : null}
      </div>
    </button>
  );
}

function CopyId({ id }: { id: number }) {
  const [done, setDone] = useState(false);
  return (
    <span className="inline-flex items-center gap-1 font-mono text-xs text-ink-3">
      #{id}
      <button type="button" aria-label={`Copy user ID ${id}`} onClick={() => { void navigator.clipboard?.writeText(String(id)); setDone(true); setTimeout(() => setDone(false), 1500); }} className="rounded p-1 hover:bg-surface-3">
        {done ? <Check className="h-3 w-3 text-success" aria-hidden /> : <Copy className="h-3 w-3" aria-hidden />}
      </button>
    </span>
  );
}

/* ── Bulk dialogs with extra inputs ─────────────────────────────────── */

function BulkInputDialog({ kind, ids, grantable, onClose, onDone }: { kind: 'email' | 'role' | null; ids: number[]; grantable: UserRole[]; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [role, setRole] = useState<UserRole>('USER');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { setSubject(''); setMessage(''); setReason(''); setError(null); }, [kind]);
  const valid = kind === 'email' ? subject.trim().length > 2 && message.trim().length > 4 : reason.trim().length >= 5;
  const submit = async () => {
    setBusy(true); setError(null);
    try {
      const r = kind === 'email' ? await usersApi.bulk({ action: 'send-email', ids, subject: subject.trim(), message: message.trim() }) : await usersApi.bulk({ action: 'change-role', ids, role, reason: reason.trim() });
      toast.push(r.failed.length ? 'error' : 'success', `${r.succeeded} of ${r.requested} succeeded${r.failed.length ? ` — ${r.failed[0].error}` : ''}`);
      onDone(); onClose();
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  const input = 'mt-1 w-full rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm';
  return (
    <Dialog.Root open={!!kind} onOpenChange={(o) => !o && !busy && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/40" />
        <Dialog.Content className="admin-root fixed left-1/2 top-1/2 z-[81] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-line bg-surface p-5 text-ink shadow-xl">
          <Dialog.Title className="text-[17px] font-semibold">{kind === 'email' ? `Email ${ids.length} users` : `Change role for ${ids.length} users`}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-ink-3">{kind === 'email' ? 'Sent individually from your configured mail account. Blocked accounts are skipped.' : 'Sessions are revoked so the new role applies immediately. Accounts you cannot manage are skipped.'}</Dialog.Description>
          <div className="mt-4 space-y-3">
            {kind === 'email' ? (
              <>
                <div><label htmlFor="b-sub" className="text-xs font-medium text-ink-2">Subject</label><input id="b-sub" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={200} className={input} /></div>
                <div><label htmlFor="b-msg" className="text-xs font-medium text-ink-2">Message (plain text)</label><textarea id="b-msg" value={message} onChange={(e) => setMessage(e.target.value)} rows={6} maxLength={5000} className={input} /></div>
              </>
            ) : (
              <>
                <div><label htmlFor="b-role" className="text-xs font-medium text-ink-2">New role</label>
                  <select id="b-role" value={role} onChange={(e) => setRole(e.target.value as UserRole)} className={cn(input, 'h-10 py-0')}>{ROLES.filter((r) => grantable.includes(r)).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></div>
                <div><label htmlFor="b-reason" className="text-xs font-medium text-ink-2">Reason <span className="text-ink-3">(required, audit-logged)</span></label><textarea id="b-reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={2} maxLength={500} className={input} /></div>
              </>
            )}
          </div>
          {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800 dark:bg-red-950/50 dark:text-red-300">{error}</p>}
          <div className="mt-5 flex justify-end gap-2">
            <Dialog.Close disabled={busy} className="h-9 rounded-lg border border-line px-3 text-sm font-medium text-ink-2 hover:bg-surface-3">Cancel</Dialog.Close>
            <button type="button" onClick={submit} disabled={busy || !valid} className="inline-flex h-9 items-center gap-2 rounded-lg bg-[rgb(var(--ad-green))] px-4 text-sm font-medium text-white hover:bg-[rgb(var(--ad-green-hover))] disabled:opacity-50">
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}{kind === 'email' ? 'Send email' : 'Change role'}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* ── Page ───────────────────────────────────────────────────────────── */

export function UsersManager() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const toast = useToast();
  const { access, error: accessError } = useAccess();
  const view = sp.get('view');

  // Effective filters: preset from `view`, overridden by anything explicit in the URL.
  const explicit = useMemo(() => readFilters(new URLSearchParams(sp.toString())), [sp]);
  const filters = useMemo<Filters>(() => ({ ...viewFilters(view), ...explicit }), [view, explicit]);
  const limit = PAGE_SIZES.includes(Number(filters.limit)) ? Number(filters.limit) : 25;

  const setFilters = useCallback((patch: Filters, opts: { resetPage?: boolean } = { resetPage: true }) => {
    const next = new URLSearchParams(sp.toString());
    // Editing any filter detaches from the preset so it can be changed or removed freely.
    if (view) { next.delete('view'); Object.entries(viewFilters(view)).forEach(([k, v]) => { if (!next.has(k)) next.set(k, v!); }); }
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (opts.resetPage) next.delete('page');
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [sp, view, router, pathname]);

  /* data */
  const [data, setData] = useState<UserList | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [statsError, setStatsError] = useState(false);
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  const key = JSON.stringify(filters);

  useEffect(() => {
    const ctl = new AbortController();
    setLoading(true);
    usersApi.list(filters, ctl.signal)
      .then((d) => { if (!ctl.signal.aborted) { setData(d); setError(null); } })
      .catch((e) => { if (!ctl.signal.aborted) setError(e); })
      .finally(() => { if (!ctl.signal.aborted) setLoading(false); });
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);

  useEffect(() => {
    usersApi.stats().then((s) => { setStats(s); setStatsError(false); }).catch(() => setStatsError(true));
  }, [tick]);

  /* debounced search */
  const [q, setQ] = useState(filters.q ?? '');
  const lastQ = useRef(filters.q ?? '');
  useEffect(() => { if ((filters.q ?? '') !== lastQ.current) { lastQ.current = filters.q ?? ''; setQ(filters.q ?? ''); } }, [filters.q]);
  useEffect(() => {
    if (q.trim() === (filters.q ?? '')) return;
    const t = setTimeout(() => { lastQ.current = q.trim(); setFilters({ q: q.trim() }); }, 350);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  /* columns */
  const [hidden, setHidden] = useState<Set<ColKey>>(new Set(COLUMN_DEFS.filter((c) => !c.defaultOn).map((c) => c.key)));
  useEffect(() => { try { const s = localStorage.getItem(COLS_KEY); if (s) setHidden(new Set(JSON.parse(s) as ColKey[])); } catch {} }, []);
  const toggleCol = (k: ColKey) => setHidden((h) => { const n = new Set(h); if (n.has(k)) n.delete(k); else n.add(k); try { localStorage.setItem(COLS_KEY, JSON.stringify([...n])); } catch {} return n; });
  const show = (k: ColKey) => !hidden.has(k);
  const [colsOpen, setColsOpen] = useState(false);
  const [advOpen, setAdvOpen] = useState(false);

  /* selection + drawer + actions */
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [drawer, setDrawer] = useState<{ open: boolean; user: AdminUserRow | null; focus?: 'role' }>({ open: false, user: null });
  const actions = useUserActions({ onChanged: reload, onEdit: (u, focus) => setDrawer({ open: true, user: u, focus }) });
  const [bulkInput, setBulkInput] = useState<'email' | 'role' | null>(null);
  const [bulkRequest, setBulkRequest] = useState<ReasonRequest | null>(null);
  useEffect(() => { setSelected(new Set()); }, [key]);

  const rows = data?.items ?? [];
  const allOnPage = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const toggleAll = () => setSelected((s) => { const n = new Set(s); rows.forEach((r) => (allOnPage ? n.delete(r.id) : n.add(r.id))); return n; });
  const toggleOne = (id: number) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const sort = filters.sort ?? 'createdAt';
  const order = filters.order === 'asc' ? 'asc' : 'desc';
  const onSort = (field: string) => setFilters({ sort: field, order: sort === field && order === 'desc' ? 'asc' : 'desc' });
  const sortIcon = (field?: string) => !field ? null : sort !== field ? <ArrowUpDown className="h-3 w-3 opacity-40" aria-hidden /> : order === 'asc' ? <ArrowUp className="h-3 w-3" aria-hidden /> : <ArrowDown className="h-3 w-3" aria-hidden />;

  const activeFilterCount = FILTER_KEYS.filter((k) => !['sort', 'order', 'page', 'limit'].includes(k) && filters[k]).length;
  const clear = () => router.replace(pathname, { scroll: false });
  const [exporting, setExporting] = useState(false);
  const doExport = async (f: Filters) => {
    setExporting(true);
    try { await usersApi.exportCsv(f); toast.push('success', 'Export downloaded'); } catch (e) { toast.push('error', errorText(e)); } finally { setExporting(false); }
  };
  const ids = [...selected];
  const bulkReason = (action: 'suspend' | 'reactivate' | 'revoke-sessions', title: string, verb: string, reasonMin: number, destructive = false) =>
    setBulkRequest({
      title, confirmLabel: verb, reasonMin, destructive,
      description: <>{ids.length} selected user{ids.length === 1 ? '' : 's'}. Accounts you are not allowed to manage (including your own) are skipped and reported.</>,
      run: async (reason) => {
        const r = await usersApi.bulk({ action, ids, reason: reason || undefined });
        toast.push(r.failed.length ? 'error' : 'success', `${r.succeeded} of ${r.requested} succeeded${r.failed.length ? ` — ${r.failed[0].error}` : ''}`);
        setSelected(new Set()); reload();
      },
    });

  const canCreate = can(access, 'users.create');
  const cardSel = {
    total: activeFilterCount === 0,
    active: filters.engagement === 'active',
    new: !!filters.createdFrom && !filters.status && !filters.engagement,
    suspended: filters.status === 'suspended',
  };
  const iso30 = new Date(Date.now() - 30 * DAY).toISOString().slice(0, 10);

  if (accessError) return <ErrorState error={accessError} />;

  return (
    <div className="mx-auto max-w-[1400px] space-y-5">
      {/* header */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <nav aria-label="Breadcrumb" className="text-xs text-ink-3"><Link href="/admin" className="hover:text-ink">Admin</Link> <span aria-hidden>/</span> <span className="text-ink-2">Users</span></nav>
          <h1 className="mt-1 text-2xl font-semibold text-ink">User Management</h1>
          <p className="mt-1 text-sm text-ink-3">Manage user accounts, permissions, and engagement.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {can(access, 'users.export') && (
            <button type="button" onClick={() => void doExport(filters)} disabled={exporting} className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink-2 hover:bg-surface-3 disabled:opacity-60">
              {exporting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />}Export CSV
            </button>
          )}
          <button type="button" onClick={reload} aria-label="Refresh" className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink-2 hover:bg-surface-3">
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} aria-hidden />Refresh
          </button>
          {canCreate && (
            <button type="button" onClick={() => setDrawer({ open: true, user: null })} className="inline-flex h-9 items-center gap-2 rounded-lg bg-[rgb(var(--ad-green))] px-3.5 text-sm font-medium text-white hover:bg-[rgb(var(--ad-green-hover))]">
              <Plus className="h-4 w-4" aria-hidden />Add User
            </button>
          )}
        </div>
      </header>

      {/* summary cards */}
      <section aria-label="Summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats ? (
          <>
            <StatCard title="Total Registered Users" icon={Users} value={stats.total.value} spark={stats.total.spark} tooltip="All non-deleted accounts" selected={cardSel.total} onClick={clear}
              delta={<Delta cur={stats.total.value} prev={stats.total.previous} label="vs 30 days ago" />}
              caption={`${stats.unverified.toLocaleString()} unverified · ${stats.pending.toLocaleString()} pending invitation`} />
            <StatCard title="Active Users" icon={UserCheck} value={stats.active.value} tooltip={stats.definitions.active} selected={cardSel.active} onClick={() => setFilters({ status: 'active', engagement: 'active', createdFrom: '', createdTo: '' })}
              delta={<span className="text-xs text-ink-3">Last {stats.activeWindowDays} days</span>}
              caption="Status Active and signed in recently. History is not stored, so no trend." />
            <StatCard title="New Users" icon={UserPlus} value={stats.new.value} spark={stats.new.spark} tooltip={stats.definitions.new} selected={cardSel.new} onClick={() => setFilters({ createdFrom: iso30, status: '', engagement: '', sort: 'createdAt', order: 'desc' })}
              delta={<Delta cur={stats.new.value} prev={stats.new.previous} label="vs previous 30 days" />} caption="Registered in the last 30 days" />
            <StatCard title="Suspended Users" icon={UserX} value={stats.suspended.value} tooltip={stats.definitions.suspended} selected={cardSel.suspended} onClick={() => setFilters({ status: 'suspended', engagement: '' })}
              delta={<span className="text-xs text-ink-3">{stats.suspended.changedLast30Days} restricted in last 30 days</span>}
              caption={`${stats.suspended.blocked.toLocaleString()} blocked accounts counted separately`} />
          </>
        ) : statsError ? (
          <div className="sm:col-span-2 xl:col-span-4 rounded-xl border border-line bg-surface"><ErrorState error={new Error('Summary statistics could not be loaded.')} onRetry={reload} className="py-6" /></div>
        ) : (
          Array.from({ length: 4 }, (_, i) => <div key={i} className="h-[132px] animate-pulse rounded-xl border border-line bg-surface" aria-hidden />)
        )}
      </section>

      {/* table card */}
      <section className="rounded-xl border border-line bg-surface">
        {/* toolbar */}
        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line-subtle p-3">
          <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or user ID" aria-label="Search users by name, email or user ID" className="h-9 w-full rounded-lg border border-line bg-surface-2 pl-9 pr-8 text-sm text-ink" />
            {q && <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-3 hover:bg-surface-3"><X className="h-3.5 w-3.5" /></button>}
          </div>
          <select aria-label="Account status" value={filters.status ?? ''} onChange={(e) => setFilters({ status: e.target.value, engagement: filters.status === 'active' && e.target.value !== 'active' ? '' : filters.engagement })} className={select}>
            <option value="">All statuses</option><option value="active">Active</option><option value="pending">Pending verification</option><option value="suspended">Suspended</option><option value="blocked">Blocked</option>
          </select>
          <select aria-label="Role" value={filters.role ?? ''} onChange={(e) => setFilters({ role: e.target.value })} className={select}>
            <option value="">All roles</option>{ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </select>
          <select aria-label="Email verification" value={filters.emailVerified ?? ''} onChange={(e) => setFilters({ emailVerified: e.target.value })} className={select}>
            <option value="">Any verification</option><option value="true">Verified</option><option value="false">Unverified</option>
          </select>
          <select aria-label="Hifz enrollment" value={filters.hifz ?? ''} onChange={(e) => setFilters({ hifz: e.target.value })} className={select}>
            <option value="">Any Hifz status</option><option value="enrolled">Hifz learners</option><option value="none">No Hifz activity</option>
          </select>
          <button type="button" onClick={() => setAdvOpen((o) => !o)} aria-expanded={advOpen} className={cn('inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium hover:bg-surface-3', advOpen ? 'border-[rgb(var(--ad-green))] text-brand' : 'border-line text-ink-2')}>
            <SlidersHorizontal className="h-4 w-4" aria-hidden />Advanced
          </button>
          {activeFilterCount > 0 && <button type="button" onClick={clear} className="h-9 rounded-lg px-2.5 text-sm font-medium text-brand hover:bg-surface-3">Clear filters ({activeFilterCount})</button>}
          <div className="relative ml-auto">
            <button type="button" onClick={() => setColsOpen((o) => !o)} aria-expanded={colsOpen} aria-label="Column visibility" className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-2 hover:bg-surface-3"><Columns3 className="h-4 w-4" /></button>
            {colsOpen && (
              <div className="absolute right-0 top-10 z-30 w-52 rounded-lg border border-line bg-surface p-2 shadow-lg" onKeyDown={(e) => e.key === 'Escape' && setColsOpen(false)}>
                <p className="px-2 pb-1 text-xs font-medium text-ink-3">Visible columns</p>
                {COLUMN_DEFS.map((c) => (
                  <label key={c.key} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-surface-3"><input type="checkbox" checked={show(c.key)} onChange={() => toggleCol(c.key)} />{c.label}</label>
                ))}
              </div>
            )}
          </div>
        </div>

        {advOpen && (
          <div className="grid gap-3 border-b border-line-subtle bg-surface-2 p-3 sm:grid-cols-2 lg:grid-cols-4">
            {([['createdFrom', 'Registered from'], ['createdTo', 'Registered to'], ['lastActiveFrom', 'Last active from'], ['lastActiveTo', 'Last active to']] as const).map(([k, l]) => (
              <label key={k} className="text-xs font-medium text-ink-2">{l}<input type="date" value={filters[k] ?? ''} onChange={(e) => setFilters({ [k]: e.target.value })} className={cn(select, 'mt-1 w-full')} /></label>
            ))}
            <label className="text-xs font-medium text-ink-2">Authentication provider
              <select value={filters.authProvider ?? ''} onChange={(e) => setFilters({ authProvider: e.target.value })} className={cn(select, 'mt-1 w-full')}><option value="">Any</option><option value="password">Email &amp; password</option><option value="email_code">Emailed sign-in code only</option></select></label>
            <label className="text-xs font-medium text-ink-2">Engagement
              <select value={filters.engagement ?? ''} onChange={(e) => setFilters({ engagement: e.target.value })} className={cn(select, 'mt-1 w-full')}><option value="">Any</option><option value="active">Recently active (30 days)</option><option value="inactive">Inactive</option></select></label>
            <label className="text-xs font-medium text-ink-2">Preferred language
              <select value={filters.language ?? ''} onChange={(e) => setFilters({ language: e.target.value })} className={cn(select, 'mt-1 w-full')}><option value="">Any</option>{APP_LOCALES.map((l) => <option key={l} value={l}>{l.toUpperCase()}</option>)}</select></label>
            <p className="text-xs leading-snug text-ink-3 sm:col-span-2 lg:col-span-1">Country and platform filters are unavailable: the platform does not collect either for accounts.</p>
          </div>
        )}

        {/* bulk bar */}
        {selected.size > 0 && (
          <div role="region" aria-label="Bulk actions" className="flex flex-wrap items-center gap-2 border-b border-line-subtle bg-[rgb(var(--ad-green-soft))] px-3 py-2 text-sm">
            <span className="font-medium text-ink">{selected.size} selected</span>
            <span className="mx-1 h-4 w-px bg-line" aria-hidden />
            {can(access, 'users.export') && <button type="button" onClick={() => void doExport({ ids: ids.join(',') })} className="h-8 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink-2 hover:bg-surface-3">Export selected</button>}
            {can(access, 'users.send_email') && <button type="button" onClick={() => setBulkInput('email')} className="h-8 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink-2 hover:bg-surface-3">Send email</button>}
            {can(access, 'users.manage_roles') && <button type="button" onClick={() => setBulkInput('role')} className="h-8 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink-2 hover:bg-surface-3">Change role</button>}
            {can(access, 'users.suspend') && <button type="button" onClick={() => bulkReason('suspend', `Suspend ${ids.length} accounts`, 'Suspend accounts', 5, true)} className="h-8 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink-2 hover:bg-surface-3">Suspend</button>}
            {can(access, 'users.suspend') && <button type="button" onClick={() => bulkReason('reactivate', `Reactivate ${ids.length} accounts`, 'Reactivate accounts', 0)} className="h-8 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink-2 hover:bg-surface-3">Reactivate</button>}
            {can(access, 'users.revoke_sessions') && <button type="button" onClick={() => bulkReason('revoke-sessions', `Revoke sessions for ${ids.length} users`, 'Revoke sessions', 5)} className="h-8 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink-2 hover:bg-surface-3">Revoke sessions</button>}
            <button type="button" onClick={() => setSelected(new Set())} className="ml-auto h-8 rounded-lg px-2.5 text-xs font-medium text-ink-3 hover:bg-surface-3">Clear selection</button>
          </div>
        )}

        {/* body */}
        {loading && !data ? (
          <div className="space-y-2 p-4" aria-busy="true" aria-label="Loading users">{Array.from({ length: 8 }, (_, i) => <div key={i} className="h-11 animate-pulse rounded-lg bg-surface-3" />)}</div>
        ) : error && !data ? (
          <ErrorState error={error} onRetry={reload} />
        ) : rows.length === 0 ? (
          <div className="py-6">
            <EmptyState title={activeFilterCount ? 'No users match these filters' : 'No users yet'} description={activeFilterCount ? 'Try removing a filter or searching for something else.' : 'Registered accounts will appear here.'} />
            {activeFilterCount > 0 && <div className="flex justify-center"><button type="button" onClick={clear} className="h-9 rounded-lg border border-line px-3 text-sm font-medium text-ink-2 hover:bg-surface-3">Clear filters</button></div>}
          </div>
        ) : (
          <div className={cn(loading && 'opacity-60 transition-opacity')} aria-busy={loading}>
            {error ? <div className="border-b border-line-subtle"><ErrorState error={error} onRetry={reload} className="py-3" /></div> : null}
            <div className="hidden max-h-[68vh] overflow-auto md:block">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Users</caption>
                <thead className="sticky top-0 z-10 bg-surface-2 text-xs text-ink-3">
                  <tr>
                    <th scope="col" className="w-10 px-3 py-2.5"><input type="checkbox" aria-label="Select all users on this page" checked={allOnPage} onChange={toggleAll} /></th>
                    <th scope="col" aria-sort={sort === 'name' ? (order === 'asc' ? 'ascending' : 'descending') : undefined} className="px-3 py-2.5 font-medium"><button type="button" onClick={() => onSort('name')} className="inline-flex items-center gap-1 hover:text-ink">User {sortIcon('name')}</button></th>
                    {COLUMN_DEFS.filter((c) => show(c.key)).map((c) => (
                      <th key={c.key} scope="col" aria-sort={c.sort && sort === c.sort ? (order === 'asc' ? 'ascending' : 'descending') : undefined} className="whitespace-nowrap px-3 py-2.5 font-medium">
                        {c.sort ? <button type="button" onClick={() => onSort(c.sort!)} className="inline-flex items-center gap-1 hover:text-ink">{c.label} {sortIcon(c.sort)}</button> : c.label}
                      </th>
                    ))}
                    <th scope="col" className="w-12 px-3 py-2.5"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((u) => (
                    <tr key={u.id} className={cn('border-t border-line-subtle hover:bg-surface-2', selected.has(u.id) && 'bg-[rgb(var(--ad-green-soft))]/50')}>
                      <td className="px-3"><input type="checkbox" aria-label={`Select ${u.name || u.email || `user ${u.id}`}`} checked={selected.has(u.id)} onChange={() => toggleOne(u.id)} /></td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-3">
                          <Avatar user={u} />
                          <div className="min-w-0">
                            <Link href={`/admin/users/${u.id}`} className="block truncate font-medium text-ink hover:text-brand hover:underline">{u.name || <span className="text-ink-3">Unnamed user</span>}</Link>
                            <span className="block max-w-[240px] truncate text-xs text-ink-3">{u.email ?? 'No email'}</span>
                          </div>
                        </div>
                      </td>
                      {show('id') && <td className="px-3"><CopyId id={u.id} /></td>}
                      {show('role') && <td className="px-3"><RoleBadge role={u.effectiveRole} /></td>}
                      {show('status') && <td className="px-3"><StatusBadge status={u.status} /></td>}
                      {show('verified') && <td className="px-3"><VerifiedBadge verified={u.emailVerified} /></td>}
                      {show('registered') && <td className="whitespace-nowrap px-3 text-ink-2">{formatDate(u.createdAt)}</td>}
                      {show('lastActive') && <td className="whitespace-nowrap px-3"><span className="block text-ink-2" title={u.lastActiveAt ? formatDate(u.lastActiveAt, true) : undefined}>{relativeTime(u.lastActiveAt)}</span><span className="mt-0.5 block"><EngagementBadge value={u.engagement} /></span></td>}
                      {show('reading') && <td className="px-3 tabular-nums text-ink-2">{u.readingEvents.toLocaleString()}</td>}
                      {show('hifz') && <td className="whitespace-nowrap px-3 text-ink-2">{u.hifz && u.hifz.attempts > 0 ? <><span className="tabular-nums">{u.hifz.memorizedAyahs}</span> ayahs<span className="block text-xs text-ink-3">{u.hifz.accuracy ?? 0}% accuracy · {u.hifz.attempts} attempts</span></> : <span className="text-ink-3">Not started</span>}</td>}
                      <td className="px-2 text-right"><ActionsMenu user={u} items={actions.items(u)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* mobile cards */}
            <ul className="divide-y divide-line-subtle md:hidden">
              {rows.map((u) => (
                <li key={u.id} className="space-y-2 p-4">
                  <div className="flex items-start gap-3">
                    <input type="checkbox" className="mt-2.5" aria-label={`Select ${u.name || u.email || `user ${u.id}`}`} checked={selected.has(u.id)} onChange={() => toggleOne(u.id)} />
                    <Avatar user={u} size={36} />
                    <div className="min-w-0 flex-1">
                      <Link href={`/admin/users/${u.id}`} className="block truncate font-medium text-ink">{u.name || 'Unnamed user'}</Link>
                      <span className="block truncate text-xs text-ink-3">{u.email ?? 'No email'}</span>
                    </div>
                    <ActionsMenu user={u} items={actions.items(u)} />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pl-[3.75rem]"><StatusBadge status={u.status} /><RoleBadge role={u.effectiveRole} /><VerifiedBadge verified={u.emailVerified} /></div>
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-1 pl-[3.75rem] text-xs">
                    <div><dt className="text-ink-faint">Registered</dt><dd className="text-ink-2">{formatDate(u.createdAt)}</dd></div>
                    <div><dt className="text-ink-faint">Last active</dt><dd className="text-ink-2">{relativeTime(u.lastActiveAt)}</dd></div>
                    <div><dt className="text-ink-faint">Reading events</dt><dd className="text-ink-2">{u.readingEvents.toLocaleString()}</dd></div>
                    <div><dt className="text-ink-faint">Hifz</dt><dd className="text-ink-2">{u.hifz && u.hifz.attempts > 0 ? `${u.hifz.memorizedAyahs} ayahs · ${u.hifz.accuracy ?? 0}%` : 'Not started'}</dd></div>
                  </dl>
                </li>
              ))}
            </ul>

            {/* pagination */}
            {data && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-subtle px-4 py-2.5 text-xs text-ink-3">
                <span>{((data.page - 1) * data.limit + 1).toLocaleString()}–{Math.min(data.page * data.limit, data.total).toLocaleString()} of {data.total.toLocaleString()}</span>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5">Rows per page
                    <select value={limit} onChange={(e) => setFilters({ limit: e.target.value })} className={cn(select, 'h-8 px-2 text-xs')}>{PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}</select>
                  </label>
                  <span className="tabular-nums">Page {data.page} of {data.pages}</span>
                  <div className="flex gap-1">
                    <button type="button" aria-label="Previous page" disabled={data.page <= 1} onClick={() => setFilters({ page: String(data.page - 1) }, { resetPage: false })} className="flex h-8 w-8 items-center justify-center rounded-lg border border-line disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                    <button type="button" aria-label="Next page" disabled={data.page >= data.pages} onClick={() => setFilters({ page: String(data.page + 1) }, { resetPage: false })} className="flex h-8 w-8 items-center justify-center rounded-lg border border-line disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <UserFormDrawer open={drawer.open} user={drawer.user} focus={drawer.focus} onClose={() => setDrawer((d) => ({ ...d, open: false }))} onSaved={reload} />
      {actions.dialog}
      <BulkInputDialog kind={bulkInput} ids={ids} grantable={access?.grantableRoles ?? []} onClose={() => setBulkInput(null)} onDone={() => { setSelected(new Set()); reload(); }} />
      <ReasonDialog request={bulkRequest} onClose={() => setBulkRequest(null)} />
    </div>
  );
}

