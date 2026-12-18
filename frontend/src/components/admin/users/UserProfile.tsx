'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Check, Copy, Info, Pencil, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EmptyState, ErrorState, LineChart, SkeletonBlock, useSection } from '@/components/admin/ui';
import { usersApi, can, formatDate, relativeTime, ROLE_LABEL, type AdminUserRow, type UserDetail } from '@/lib/admin-users-api';
import { ActionsMenu, useUserActions } from './UserActions';
import { UserFormDrawer } from './UserFormDrawer';
import { Avatar, canManage, EngagementBadge, RoleBadge, StatusBadge, useAccess, VerifiedBadge } from './shared';

const ACTION_LABELS: Record<string, string> = {
  'user.create': 'Account created', 'user.update': 'Profile updated', 'user.role_change': 'Role changed',
  'user.suspend': 'Account suspended', 'user.block': 'Account blocked', 'user.reactivate': 'Account reactivated',
  'user.revoke_sessions': 'Sessions revoked', 'user.delete': 'Account deleted', 'user.password_reset_link': 'Password reset link sent',
  'user.resend_verification': 'Verification email sent', 'user.export': 'Users exported',
  'bulk.suspend': 'Bulk suspend', 'bulk.reactivate': 'Bulk reactivate', 'bulk.revoke-sessions': 'Bulk revoke sessions',
  'bulk.change-role': 'Bulk role change', 'bulk.send-email': 'Bulk email',
};
export const actionLabel = (a: string) => ACTION_LABELS[a] ?? a;

type TabKey = 'overview' | 'quran' | 'audio' | 'hifz' | 'security' | 'feedback' | 'donations' | 'history';

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt className="text-xs text-ink-3">{label}</dt><dd className="mt-0.5 text-sm text-ink">{children}</dd></div>;
}
function Panel({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return <section className={cn('rounded-xl border border-line bg-surface p-4', className)}><h3 className="mb-3 text-sm font-semibold text-ink">{title}</h3>{children}</section>;
}
function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return <div className="rounded-lg border border-line-subtle bg-surface-2 p-3"><p className="text-xs text-ink-3">{label}</p><p className="mt-1 text-xl font-semibold tabular-nums text-ink">{value}</p>{hint && <p className="mt-0.5 text-xs text-ink-3">{hint}</p>}</div>;
}
function NotTracked({ title, note }: { title: string; note: string }) {
  return (
    <div className="flex gap-3 rounded-xl border border-dashed border-line bg-surface p-5">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-3" aria-hidden />
      <div><p className="text-sm font-medium text-ink">{title}</p><p className="mt-1 text-sm text-ink-3">{note}</p></div>
    </div>
  );
}

/* ── tabs ───────────────────────────────────────────────────────────── */

function QuranTab({ id }: { id: number }) {
  const { data, error, loading, reload } = useSection(() => usersApi.activity(id), [id]);
  if (loading && !data) return <SkeletonBlock className="h-48" />;
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;
  const q = data.quran;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Reading events" value={q.readingEvents.toLocaleString()} hint="Ayahs opened in the reader" />
        <Stat label="Surahs read" value={q.surahsRead} />
        <Stat label="Bookmarks" value={q.bookmarks} />
        <Stat label="Reading streak" value={`${q.streak} ${q.streak === 1 ? 'day' : 'days'}`} />
        <Stat label="Last read" value={q.lastRead ? `${q.lastRead.surah} ${q.lastRead.ayah}` : '—'} hint={q.lastRead ? relativeTime(q.lastRead.at) : undefined} />
      </div>
      <Panel title="Recent reading history">
        {q.history.length === 0 ? <EmptyState title="No reading history" description="This user has not read any ayahs while signed in." /> : (
          <ul className="divide-y divide-line-subtle text-sm">
            {q.history.map((h) => (
              <li key={h.id} className="flex items-center justify-between py-2"><span className="text-ink">{h.surah} <span className="text-ink-3">· ayah {h.ayah}</span></span><time dateTime={h.at} className="text-xs text-ink-3">{formatDate(h.at, true)}</time></li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

function AudioTab({ id }: { id: number }) {
  const { data, error, loading, reload } = useSection(() => usersApi.activity(id), [id]);
  if (loading && !data) return <SkeletonBlock className="h-24" />;
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  return <NotTracked title="Audio activity is not tracked" note={data?.audio.note ?? ''} />;
}

function HifzTab({ id }: { id: number }) {
  const { data, error, loading, reload } = useSection(() => usersApi.activity(id), [id]);
  if (loading && !data) return <SkeletonBlock className="h-48" />;
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;
  const h = data.hifz;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Memorized ayahs" value={h.memorizedAyahs} hint="Distinct ayahs recited correctly" />
        <Stat label="Completed surahs" value={h.completedSurahs.length} />
        <Stat label="Correct attempts" value={h.correct} />
        <Stat label="Incorrect attempts" value={h.incorrect} />
        <Stat label="Accuracy" value={h.accuracy === null ? '—' : `${h.accuracy}%`} hint={`${h.attempts} attempts`} />
      </div>
      <Panel title="Accuracy over time (last 30 practice days)">
        {h.daily.length < 2 ? <EmptyState title="Not enough data for a chart" description="At least two practice days are needed." /> : (
          <LineChart height={200} series={[{ key: 'acc', label: 'Average accuracy %', color: 'rgb(var(--c-accent))', points: h.daily.map((d) => ({ day: d.date, value: Math.round(d.avgAccuracy) })) }]} />
        )}
      </Panel>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Completed surahs">{h.completedSurahs.length ? <ul className="flex flex-wrap gap-1.5">{h.completedSurahs.map((s) => <li key={s.number} className="rounded-full bg-surface-3 px-2.5 py-1 text-xs text-ink-2">{s.number}. {s.name}</li>)}</ul> : <p className="text-sm text-ink-3">No surah fully memorized yet.</p>}</Panel>
        <Panel title="Current memorization target"><p className="text-sm text-ink-3">{h.targetNote}</p></Panel>
      </div>
    </div>
  );
}

function SecurityTab({ id, onRevoke }: { id: number; onRevoke: () => void }) {
  const { data, error, loading, reload } = useSection(() => usersApi.sessions(id), [id]);
  if (loading && !data) return <SkeletonBlock className="h-48" />;
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;
  return (
    <div className="space-y-4">
      <Panel title={`Active sessions (${data.active.length})`}>
        {data.active.length === 0 ? <p className="text-sm text-ink-3">No active sessions.</p> : (
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs text-ink-3"><tr><th className="py-1.5 pr-4 font-medium">Device</th><th className="pr-4 font-medium">Network (masked)</th><th className="pr-4 font-medium">Started</th><th className="font-medium">Expires</th></tr></thead>
            <tbody>{data.active.map((s) => <tr key={s.id} className="border-t border-line-subtle"><td className="py-2 pr-4 text-ink">{s.device}</td><td className="pr-4 text-ink-2">{s.ip ?? '—'}</td><td className="pr-4 text-ink-2">{formatDate(s.startedAt, true)}</td><td className="text-ink-2">{formatDate(s.expiresAt, true)}</td></tr>)}</tbody></table></div>
        )}
        {data.active.length > 0 && <button type="button" onClick={onRevoke} className="mt-3 h-9 rounded-lg border border-line px-3 text-sm font-medium text-ink-2 hover:bg-surface-3">Revoke all sessions…</button>}
      </Panel>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Authentication methods"><ul className="space-y-1 text-sm text-ink-2">{data.methods.map((m) => <li key={m}>{m}</li>)}</ul></Panel>
        <Panel title="Connected devices"><ul className="space-y-1 text-sm text-ink-2">{data.devices.length ? data.devices.map((d) => <li key={d}>{d}</li>) : <li className="text-ink-3">None recorded</li>}</ul></Panel>
      </div>
      <Panel title="Sign-in history (most recent 30 sessions)">
        {data.history.length === 0 ? <p className="text-sm text-ink-3">No sessions recorded.</p> : (
          <ul className="divide-y divide-line-subtle text-sm">{data.history.map((s) => <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span className="text-ink">{s.device} <span className="text-ink-3">· {s.ip ?? 'unknown network'}</span></span><span className="text-xs text-ink-3">{formatDate(s.at, true)}{s.revoked ? ' · ended' : ''}</span></li>)}</ul>
        )}
        <p className="mt-3 text-xs text-ink-3">A new entry is recorded each time a session starts or its token refreshes. IP addresses are partially masked and raw user-agent strings are never shown.</p>
      </Panel>
    </div>
  );
}

function FeedbackTab({ id }: { id: number }) {
  const { data, error, loading, reload } = useSection(() => usersApi.activity(id), [id]);
  if (loading && !data) return <SkeletonBlock className="h-32" />;
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;
  const items = data.feedback.items;
  const rated = items.filter((i) => i.rating);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Submissions" value={items.length} />
        <Stat label="Average rating" value={rated.length ? (rated.reduce((a, b) => a + (b.rating ?? 0), 0) / rated.length).toFixed(1) : '—'} hint={`${rated.length} rated`} />
        <Stat label="Suggestions" value={items.filter((i) => i.category === 'idea').length} />
        <Stat label="Bug reports" value={items.filter((i) => i.category === 'bug').length} />
      </div>
      <Panel title="Submitted feedback">
        {items.length === 0 ? <EmptyState title="No feedback submitted" /> : (
          <ul className="divide-y divide-line-subtle">{items.map((f) => (
            <li key={f.id} className="py-3"><div className="flex flex-wrap items-center gap-2 text-xs text-ink-3"><span className="rounded-full bg-surface-3 px-2 py-0.5 font-medium text-ink-2">{f.category}</span>{f.rating ? <span>{'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)} <span className="sr-only">{f.rating} of 5</span></span> : null}<time dateTime={f.createdAt}>{formatDate(f.createdAt, true)}</time></div><p className="mt-1 text-sm text-ink-2">{f.message}</p></li>
          ))}</ul>
        )}
        <p className="mt-3 text-xs text-ink-3">Feedback status (open / resolved) is not tracked. Manage submissions in <Link href="/admin/feedback" className="text-brand hover:underline">Feedback</Link>.</p>
      </Panel>
    </div>
  );
}

function DonationsTab({ id }: { id: number }) {
  const { data, loading } = useSection(() => usersApi.activity(id), [id]);
  if (loading && !data) return <SkeletonBlock className="h-24" />;
  return <NotTracked title="Donations are not linked to accounts" note={data?.donations.note ?? 'Donations are processed by Stripe and are not stored against user accounts, so no history, totals or transaction references are available here.'} />;
}

function HistoryTab({ id, refreshKey }: { id: number; refreshKey: number }) {
  const { data, error, loading, reload } = useSection(() => usersApi.audit(id), [id, refreshKey]);
  if (loading && !data) return <SkeletonBlock className="h-32" />;
  if (error && !data) return <ErrorState error={error} onRetry={reload} />;
  if (!data || data.items.length === 0) return <Panel title="Administrative history"><EmptyState title="No administrative actions recorded" /></Panel>;
  return (
    <Panel title="Administrative history">
      <ol className="space-y-0 divide-y divide-line-subtle">
        {data.items.map((a) => {
          const d = a.detail as { from?: unknown; to?: unknown } | null;
          const change = a.action === 'user.role_change' || a.action.startsWith('user.suspend') || a.action === 'user.block' || a.action === 'user.reactivate';
          return (
            <li key={a.id} className="py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2"><p className="text-sm font-medium text-ink">{actionLabel(a.action)}</p><time dateTime={a.createdAt} className="text-xs text-ink-3">{formatDate(a.createdAt, true)}</time></div>
              <p className="text-xs text-ink-3">by {a.actorEmail ?? 'unknown admin'}</p>
              {change && d?.from !== undefined && <p className="mt-1 text-xs text-ink-2">{String(d.from)} → {String(d.to)}</p>}
              {a.action === 'user.update' && d && <p className="mt-1 text-xs text-ink-2">Changed: {Object.keys(d).join(', ')}</p>}
              {a.reason && <p className="mt-1 text-sm text-ink-2">“{a.reason}”</p>}
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

function OverviewTab({ u }: { u: UserDetail }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="Personal information"><dl className="grid grid-cols-2 gap-4">
        <Fact label="Full name">{u.name || '—'}</Fact><Fact label="Email">{u.email ?? '—'}</Fact>
        <Fact label="Preferred language">{u.preferredLanguage ? u.preferredLanguage.toUpperCase() : 'Not set'}</Fact>
        <Fact label="Country">Not collected</Fact>
      </dl></Panel>
      <Panel title="Account information"><dl className="grid grid-cols-2 gap-4">
        <Fact label="User ID"><span className="font-mono">{u.id}</span></Fact><Fact label="Role"><RoleBadge role={u.effectiveRole} /></Fact>
        <Fact label="Account status"><StatusBadge status={u.status} /></Fact><Fact label="Engagement"><EngagementBadge value={u.engagement} /></Fact>
        <Fact label="Registered">{formatDate(u.createdAt, true)}</Fact><Fact label="Last active">{u.lastActiveAt ? formatDate(u.lastActiveAt, true) : 'Never'}</Fact>
        {u.statusReason && <div className="col-span-2"><Fact label="Status reason">{u.statusReason}</Fact></div>}
      </dl></Panel>
      <Panel title="Email verification"><dl className="grid grid-cols-2 gap-4">
        <Fact label="Status"><VerifiedBadge verified={u.emailVerified} /></Fact><Fact label="Verified on">{u.emailVerifiedAt ? formatDate(u.emailVerifiedAt, true) : '—'}</Fact>
      </dl></Panel>
      <Panel title="Authentication & preferences"><dl className="grid grid-cols-2 gap-4">
        <Fact label="Provider">{u.authProvider === 'password' ? 'Email & password' : 'Emailed sign-in code'}</Fact><Fact label="Active sessions">{u.activeSessions}</Fact>
        <Fact label="Theme">{u.theme}</Fact><Fact label="Bookmarks">{u.bookmarks}</Fact>
        <Fact label="Hifz">{u.hifz && u.hifz.attempts ? `${u.hifz.memorizedAyahs} ayahs · ${u.hifz.accuracy ?? 0}% accuracy` : 'Not started'}</Fact>
      </dl></Panel>
    </div>
  );
}

/* ── page ───────────────────────────────────────────────────────────── */

export function UserProfile({ id }: { id: number }) {
  const router = useRouter();
  const sp = useSearchParams();
  const { access } = useAccess();
  const { data: user, error, loading, reload } = useSection(() => usersApi.get(id), [id]);
  const [historyKey, setHistoryKey] = useState(0);
  const [drawer, setDrawer] = useState<{ open: boolean; focus?: 'role' }>({ open: false });
  const [copied, setCopied] = useState(false);
  const refresh = () => { reload(); setHistoryKey((k) => k + 1); };
  const actions = useUserActions({ onChanged: refresh, onEdit: (_u, focus) => setDrawer({ open: true, focus }) });

  const tabs: { key: TabKey; label: string; show: boolean }[] = [
    { key: 'overview', label: 'Overview', show: true },
    { key: 'quran', label: 'Quran Activity', show: can(access, 'users.view_activity') },
    { key: 'audio', label: 'Audio Activity', show: can(access, 'users.view_activity') },
    { key: 'hifz', label: 'Hifz Progress', show: can(access, 'users.view_activity') },
    { key: 'security', label: 'Security', show: can(access, 'users.view_security') },
    { key: 'feedback', label: 'Feedback', show: can(access, 'users.view_activity') },
    { key: 'donations', label: 'Donations', show: can(access, 'users.view_activity') },
    { key: 'history', label: 'Admin History', show: can(access, 'users.view_audit') },
  ];
  const visible = tabs.filter((t) => t.show);
  const requested = (sp.get('tab') as TabKey | null) ?? 'overview';
  const tab: TabKey = (visible.find((t) => t.key === requested) ?? visible[0]).key;
  const setTab = (k: TabKey) => router.replace(`/admin/users/${id}${k === 'overview' ? '' : `?tab=${k}`}`, { scroll: false });
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onKey = (e: React.KeyboardEvent) => {
    const i = visible.findIndex((t) => t.key === tab);
    const n = e.key === 'ArrowRight' ? (i + 1) % visible.length : e.key === 'ArrowLeft' ? (i - 1 + visible.length) % visible.length : e.key === 'Home' ? 0 : e.key === 'End' ? visible.length - 1 : -1;
    if (n < 0) return;
    e.preventDefault();
    setTab(visible[n].key);
    tabRefs.current[visible[n].key]?.focus();
  };
  useEffect(() => { document.title = user?.name ? `${user.name} | Users | Admin` : 'User | Admin'; }, [user?.name]);

  const row = user as AdminUserRow | null;
  const menuItems = row ? actions.items(row, { skipView: true }) : [];
  const revokeItem = menuItems.find((i) => i.key === 'revoke');
  const editable = !!row && !!access && can(access, 'users.edit') && (row.id === access.userId || canManage(access.role, row.effectiveRole));

  return (
    <div className="mx-auto max-w-[1100px] space-y-5">
      <nav aria-label="Breadcrumb" className="text-xs text-ink-3"><Link href="/admin" className="hover:text-ink">Admin</Link> / <Link href="/admin/users" className="hover:text-ink">Users</Link> / <span className="text-ink-2">{user?.name || `User #${id}`}</span></nav>
      {loading && !user ? <SkeletonBlock className="h-28" /> : error && !user ? (
        <div className="rounded-xl border border-line bg-surface"><ErrorState error={error} onRetry={reload} /><div className="pb-4 text-center"><Link href="/admin/users" className="inline-flex items-center gap-1 text-sm text-brand hover:underline"><ArrowLeft className="h-4 w-4" />Back to users</Link></div></div>
      ) : user ? (
        <>
          <header className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-line bg-surface p-4 sm:p-5">
            <div className="flex min-w-0 items-center gap-4">
              <Avatar user={user} size={56} />
              <div className="min-w-0">
                <h1 className="truncate text-xl font-semibold text-ink">{user.name || 'Unnamed user'}</h1>
                <p className="truncate text-sm text-ink-3">{user.email ?? 'No email'}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StatusBadge status={user.status} /><RoleBadge role={user.effectiveRole} /><VerifiedBadge verified={user.emailVerified} />
                  <button type="button" onClick={() => { void navigator.clipboard?.writeText(String(user.id)); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 font-mono text-xs text-ink-3 hover:bg-surface-3" aria-label={`Copy user ID ${user.id}`}>
                    #{user.id} {copied ? <Check className="h-3 w-3 text-success" aria-hidden /> : <Copy className="h-3 w-3" aria-hidden />}
                  </button>
                </div>
                <p className="mt-2 text-xs text-ink-3">Registered {formatDate(user.createdAt)} · Last active {user.lastActiveAt ? `${relativeTime(user.lastActiveAt)} (${formatDate(user.lastActiveAt, true)})` : 'never'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={refresh} aria-label="Refresh" className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-2 hover:bg-surface-3"><RefreshCw className="h-4 w-4" aria-hidden /></button>
              {editable && <button type="button" onClick={() => setDrawer({ open: true })} className="inline-flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-sm font-medium text-ink-2 hover:bg-surface-3"><Pencil className="h-4 w-4" aria-hidden />Edit</button>}
              {menuItems.length > 0 && <ActionsMenu user={user} items={menuItems} />}
            </div>
          </header>
          {user.status !== 'ACTIVE' && user.statusReason && user.status !== 'PENDING' && <p role="status" className="rounded-lg border border-line bg-surface px-4 py-2.5 text-sm text-ink-2"><strong className="text-ink">{user.status === 'BLOCKED' ? 'Blocked' : 'Suspended'}:</strong> {user.statusReason}</p>}

          <div role="tablist" aria-label="User sections" onKeyDown={onKey} className="flex gap-1 overflow-x-auto border-b border-line">
            {visible.map((t) => (
              <button key={t.key} ref={(el) => { tabRefs.current[t.key] = el; }} role="tab" id={`tab-${t.key}`} aria-selected={tab === t.key} aria-controls={`panel-${t.key}`} tabIndex={tab === t.key ? 0 : -1} onClick={() => setTab(t.key)}
                className={cn('-mb-px whitespace-nowrap border-b-2 px-3.5 py-2.5 text-sm font-medium', tab === t.key ? 'border-[rgb(var(--ad-green))] text-brand' : 'border-transparent text-ink-3 hover:text-ink')}>{t.label}</button>
            ))}
          </div>
          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0}>
            {tab === 'overview' && <OverviewTab u={user} />}
            {tab === 'quran' && <QuranTab id={id} />}
            {tab === 'audio' && <AudioTab id={id} />}
            {tab === 'hifz' && <HifzTab id={id} />}
            {tab === 'security' && <SecurityTab id={id} onRevoke={() => revokeItem && 'onSelect' in revokeItem && revokeItem.onSelect()} />}
            {tab === 'feedback' && <FeedbackTab id={id} />}
            {tab === 'donations' && <DonationsTab id={id} />}
            {tab === 'history' && <HistoryTab id={id} refreshKey={historyKey} />}
          </div>
          <p className="text-xs text-ink-3">Role: {ROLE_LABEL[user.effectiveRole]}. Only data that is collected and permitted for your role is shown.</p>
        </>
      ) : null}
      <UserFormDrawer open={drawer.open} user={row} focus={drawer.focus} onClose={() => setDrawer({ open: false })} onSaved={refresh} />
      {actions.dialog}
    </div>
  );
}
