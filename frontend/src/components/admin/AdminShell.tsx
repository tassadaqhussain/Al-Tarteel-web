'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Bell,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  ExternalLink,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { adminApi, type AdminHealth } from '@/lib/api';
import { ADMIN_NAV, ADMIN_NAV_FLAT, isNavActive, type CountKey } from '@/lib/admin-nav';
import { usersApi } from '@/lib/admin-users-api';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/components/ThemeProvider';
import { StatusIndicator } from './ui';

const COLLAPSE_KEY = 'qp-admin-sidebar-collapsed';
const GROUPS_KEY = 'qp-admin-sidebar-groups-v2';

/** Full page load after sign-out so no admin data stays in memory. */
function useAdminLogout() {
  const logout = useAuthStore((s) => s.logout);
  return async () => {
    await logout();
    window.location.assign('/login');
  };
}

function Brand({ collapsed }: { collapsed?: boolean }) {
  return (
    <Link href="/admin" className="flex h-14 items-center gap-3 border-b border-white/10 px-4" aria-label="QuranPilot admin home">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[rgb(var(--ad-green))] text-xs font-bold text-white">QP</span>
      {!collapsed && (
        <span className="min-w-0">
          <span className="block text-sm font-semibold leading-tight text-white">QuranPilot</span>
          <span className="block text-[11px] leading-tight text-slate-400">Admin Console</span>
        </span>
      )}
    </Link>
  );
}


type NavCounts = Partial<Record<CountKey, number>>;

function Sidebar({
  pathname,
  collapsed,
  closedGroups,
  toggleGroup,
  onNavigate,
  admin,
  counts,
}: {
  counts: NavCounts;
  pathname: string;
  collapsed: boolean;
  closedGroups: Set<string>;
  toggleGroup: (id: string) => void;
  onNavigate?: () => void;
  admin: { name: string | null; email: string | null };
}) {
  const initials = (admin.name || admin.email || 'A').split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  const logOut = useAdminLogout();
  const view = useSearchParams().get('view');
  return (
    <div className="flex h-full flex-col bg-[rgb(var(--ad-sidebar))] text-slate-300">
      <Brand collapsed={collapsed} />
      <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Admin navigation">
        {ADMIN_NAV.map((group) => {
          const GroupIcon = group.icon;
          const groupActive = group.items.some((i) => isNavActive(i, pathname, view));
          const open = !closedGroups.has(group.id) || groupActive;
          if (collapsed) {
            const first = group.items[0];
            return (
              <Link key={group.id} href={first.href} onClick={onNavigate} title={group.label} aria-label={group.label} aria-current={groupActive ? 'page' : undefined}
                className={cn('group relative mb-1 flex h-9 items-center justify-center rounded-lg transition-colors', groupActive ? 'bg-[rgb(var(--ad-sidebar-active))] text-white' : 'hover:bg-white/5 hover:text-white')}>
                <GroupIcon className={cn('h-4 w-4', groupActive ? 'text-emerald-300' : 'text-slate-500 group-hover:text-slate-300')} aria-hidden />
              </Link>
            );
          }
          return (
            <div key={group.id} className="mb-1">
              {group.items.length === 1 ? (
                <Link href={group.items[0].href} onClick={onNavigate} aria-current={groupActive ? 'page' : undefined}
                  className={cn('flex h-9 items-center gap-3 rounded-lg px-3 text-[13px] font-medium', groupActive ? 'bg-[rgb(var(--ad-sidebar-active))] text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white')}>
                  <GroupIcon className={cn('h-4 w-4 shrink-0', groupActive ? 'text-emerald-300' : 'text-slate-500')} aria-hidden />
                  <span className="truncate">{group.items[0].label}</span>
                </Link>
              ) : (
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                aria-expanded={open}
                aria-controls={`nav-${group.id}`}
                className={cn('flex h-9 w-full items-center gap-3 rounded-lg px-3 text-left text-[13px] font-medium hover:bg-white/5 hover:text-white', groupActive ? 'text-white' : 'text-slate-300')}
              >
                <GroupIcon className={cn('h-4 w-4 shrink-0', groupActive ? 'text-emerald-300' : 'text-slate-500')} aria-hidden />
                <span className="flex-1 truncate">{group.label}</span>
                <ChevronDown className={cn('h-3.5 w-3.5 text-slate-500 transition-transform', !open && '-rotate-90')} aria-hidden />
              </button>
              )}
              {open && group.items.length > 1 && (
                <ul id={`nav-${group.id}`} className="ml-[18px] mt-0.5 space-y-0.5 border-l border-white/10 pl-2">
                  {group.items.map((item) => {
                    const active = isNavActive(item, pathname, view);
                    const n = item.count ? counts[item.count] : undefined;
                    return (
                      <li key={item.href + item.label}>
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          aria-current={active ? 'page' : undefined}
                          className={cn('flex h-8 items-center justify-between gap-2 rounded-md px-2.5 text-[13px] transition-colors', active ? 'bg-[rgb(var(--ad-sidebar-active))] font-medium text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white')}
                        >
                          <span className="truncate">{item.label}</span>
                          {n !== undefined && <span className={cn('rounded-full px-1.5 text-[11px] tabular-nums', active ? 'bg-white/15 text-white' : 'bg-white/5 text-slate-400')} aria-label={`${n} users`}>{n.toLocaleString()}</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-3">
        <div className={cn('flex items-center gap-3 rounded-lg bg-white/5 p-2', collapsed && 'justify-center')} title={collapsed ? admin.email ?? 'Administrator' : undefined}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[rgb(var(--ad-green))] text-xs font-semibold text-white">{initials}</span>
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold text-white">{admin.name || 'Administrator'}</span>
              <span className="block truncate text-[11px] text-slate-400">{admin.email || 'Signed in'}</span>
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => void logOut()}
          title={collapsed ? 'Log out' : undefined}
          aria-label={collapsed ? 'Log out' : undefined}
          className={cn('mt-2 flex h-9 w-full items-center gap-3 rounded-lg px-3 text-[13px] font-medium hover:bg-white/5 hover:text-white', collapsed && 'justify-center px-0')}
        >
          <LogOut className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />
          {!collapsed && 'Log out'}
        </button>
      </div>
    </div>
  );
}

function GlobalSearch() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return ADMIN_NAV_FLAT.filter((i) => `${i.label} ${i.keywords ?? ''}`.toLowerCase().includes(t)).slice(0, 6);
  }, [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="relative hidden w-full max-w-xs md:block">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && results[0]) { router.push(results[0].href); setQ(''); }
          if (e.key === 'Escape') { setQ(''); inputRef.current?.blur(); }
        }}
        placeholder="Search admin pages…  ⌘K"
        aria-label="Search admin pages"
        className="h-9 w-full rounded-lg border border-line bg-surface-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-faint"
      />
      {open && q.trim() && (
        <ul className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-lg border border-line bg-surface shadow-lg" role="listbox">
          {results.length === 0 ? (
            <li className="px-3 py-2 text-xs text-ink-3">No matching admin page</li>
          ) : (
            results.map((r) => (
              <li key={r.href + r.label} role="option" aria-selected={false}>
                <Link href={r.href} onClick={() => setQ('')} className="flex items-center gap-2 px-3 py-2 text-sm text-ink-2 hover:bg-surface-3">
                  <span className="min-w-0 flex-1 truncate">{r.label}</span><span className="truncate text-xs text-ink-3">{r.group}</span>
                </Link>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

/** Notifications are derived from real health checks — no fabricated alerts. */
function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [health, setHealth] = useState<AdminHealth | null>(null);
  const [failed, setFailed] = useState(false);
  const load = () => adminApi.dashboardHealth().then((h) => { setHealth(h); setFailed(false); }).catch(() => setFailed(true));
  useEffect(() => { void load(); }, []);
  const issues = health?.checks.filter((c) => c.state === 'degraded' || c.state === 'offline') ?? [];
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => { setOpen((o) => !o); void load(); }}
        aria-label={`Notifications${issues.length ? `, ${issues.length} alerts` : ''}`}
        aria-expanded={open}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-ink-2 hover:bg-surface-3"
      >
        <Bell className="h-[18px] w-[18px]" aria-hidden />
        {issues.length > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger" aria-hidden />}
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-50 w-80 rounded-xl border border-line bg-surface p-3 shadow-lg">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-3">System alerts</p>
          {failed ? (
            <p className="text-sm text-ink-3">Could not reach the health service.</p>
          ) : issues.length === 0 ? (
            <p className="text-sm text-ink-2">No active alerts. All monitored services look healthy.</p>
          ) : (
            <ul className="space-y-2">
              {issues.map((c) => (
                <li key={c.key} className="text-sm">
                  <StatusIndicator state={c.state} label={c.label} />
                  {c.detail ? <p className="mt-0.5 text-xs text-ink-3">{c.detail}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function ProfileMenu({ admin }: { admin: { name: string | null; email: string | null } }) {
  const [open, setOpen] = useState(false);
  const logOut = useAdminLogout();
  const initials = (admin.name || admin.email || 'A').split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Account menu" className="flex h-9 items-center gap-2 rounded-lg px-1.5 hover:bg-surface-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[rgb(var(--ad-green))] text-[11px] font-semibold text-white">{initials}</span>
        <ChevronDown className="hidden h-3.5 w-3.5 text-ink-3 sm:block" aria-hidden />
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-50 w-60 rounded-xl border border-line bg-surface p-1.5 shadow-lg" onClick={() => setOpen(false)}>
          <div className="border-b border-line-subtle px-3 py-2">
            <p className="truncate text-sm font-medium text-ink">{admin.name || 'Administrator'}</p>
            <p className="truncate text-xs text-ink-3">{admin.email}</p>
          </div>
          <Link href="/" className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-2 hover:bg-surface-3">
            <ExternalLink className="h-4 w-4" aria-hidden /> View public site
          </Link>
          <Link href="/admin/site-settings" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-2 hover:bg-surface-3">
            Site settings
          </Link>
          <button type="button" onClick={() => void logOut()} className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-line-subtle px-3 py-2 text-sm text-ink-2 hover:bg-surface-3">
            <LogOut className="h-4 w-4" aria-hidden /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { resolved, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [closedGroups, setClosedGroups] = useState<Set<string>>(new Set(ADMIN_NAV.filter((g) => !g.defaultOpen).map((g) => g.id)));
  const [admin, setAdmin] = useState<{ name: string | null; email: string | null }>({ name: null, email: null });

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === '1');
      const g = localStorage.getItem(GROUPS_KEY);
      if (g) setClosedGroups(new Set(JSON.parse(g) as string[]));
    } catch { /* storage unavailable */ }
    adminApi.me().then((r) => setAdmin({ name: r.name, email: r.email })).catch(() => {});
  }, []);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  // Live user counts for the Users section. Fails silently (e.g. role without users.view) and refreshes after user-area navigation.
  const [counts, setCounts] = useState<NavCounts>({});
  const inUsers = pathname.startsWith('/admin/users');
  useEffect(() => {
    let off = false;
    usersApi.stats().then((s) => { if (!off) setCounts({ total: s.total.value, active: s.active.value, new: s.new.value, inactive: s.inactive, suspended: s.suspended.value, hifz: s.hifzLearners }); }).catch(() => {});
    return () => { off = true; };
  }, [inUsers, pathname]);
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const toggleCollapsed = () => {
    setCollapsed((c) => { try { localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1'); } catch {} return !c; });
  };
  const toggleGroup = (id: string) => {
    setClosedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      try { localStorage.setItem(GROUPS_KEY, JSON.stringify([...next])); } catch {}
      return next;
    });
  };

  const current = ADMIN_NAV_FLAT.find((i) => isNavActive(i, pathname));

  return (
    <div className="admin-root min-h-screen bg-surface-app text-ink">
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm">
        Skip to content
      </a>
      <aside className={cn('fixed inset-y-0 left-0 z-40 hidden border-r border-white/5 transition-[width] duration-200 lg:block', collapsed ? 'w-[72px]' : 'w-[248px]')}>
        <Sidebar pathname={pathname} collapsed={collapsed} closedGroups={closedGroups} toggleGroup={toggleGroup} admin={admin} counts={counts} />
      </aside>

      {mobileOpen && <button type="button" className="fixed inset-0 z-40 bg-black/50 lg:hidden" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
      <aside className={cn('fixed inset-y-0 left-0 z-50 w-[280px] transition-transform duration-200 lg:hidden', mobileOpen ? 'translate-x-0' : '-translate-x-full')} aria-hidden={!mobileOpen}>
        <button type="button" onClick={() => setMobileOpen(false)} className="absolute right-2 top-3 z-10 rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
        <Sidebar pathname={pathname} collapsed={false} closedGroups={closedGroups} toggleGroup={toggleGroup} onNavigate={() => setMobileOpen(false)} admin={admin} counts={counts} />
      </aside>

      <div className={cn('transition-[padding] duration-200', collapsed ? 'lg:pl-[72px]' : 'lg:pl-[248px]')}>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-surface px-3 sm:px-6">
          <button type="button" onClick={() => setMobileOpen(true)} className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-2 hover:bg-surface-3 lg:hidden" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <button type="button" onClick={toggleCollapsed} className="hidden h-9 w-9 items-center justify-center rounded-lg text-ink-2 hover:bg-surface-3 lg:flex" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <ChevronsRight className="h-[18px] w-[18px]" /> : <ChevronsLeft className="h-[18px] w-[18px]" />}
          </button>
          <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm sm:flex">
            <Link href="/admin" className="text-ink-3 hover:text-ink">Admin</Link>
            {current && !current.exact && (<><span className="text-ink-faint">/</span><span className="truncate font-medium text-ink" aria-current="page">{current.label}</span></>)}
            {current?.exact && (<><span className="text-ink-faint">/</span><span className="font-medium text-ink" aria-current="page">Dashboard</span></>)}
          </nav>
          <div className="flex flex-1 justify-center px-2"><GlobalSearch /></div>
          <Link href="/" className="hidden h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-medium text-ink-2 hover:bg-surface-3 sm:inline-flex">
            <ExternalLink className="h-3.5 w-3.5" aria-hidden /> Public site
          </Link>
          <button type="button" onClick={() => setTheme(resolved === 'dark' ? 'light' : 'dark')} className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-2 hover:bg-surface-3" aria-label={resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            {resolved === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          <NotificationCenter />
          <ProfileMenu admin={admin} />
        </header>
        <main id="admin-main" className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-ink">{title}</h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-3">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function AdminCard({
  children,
  className,
  padding = true,
}: {
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-line bg-surface',
        padding && 'p-5',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function AdminStatCard({
  label,
  value,
  hint,
  icon: Icon,
  trend,
  accent = 'emerald',
}: {
  label: string;
  value: number | string;
  hint?: string;
  icon?: React.ComponentType<{ className?: string }>;
  trend?: string;
  accent?: 'emerald' | 'blue' | 'amber' | 'violet' | 'slate';
}) {
  const accentStyles: Record<NonNullable<typeof accent>, string> = {
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/40',
    blue: 'bg-slate-50 text-slate-700 border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    amber: 'bg-amber-50/70 text-amber-800 border-amber-200/70 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/40',
    violet: 'bg-slate-50 text-slate-700 border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    slate: 'bg-slate-50 text-slate-700 border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  return (
    <AdminCard className="transition-colors hover:border-slate-300 dark:hover:border-slate-700">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-3">{label}</p>
          <p className="mt-2 text-2xl font-bold tabular-nums tracking-tight text-ink dark:text-slate-50 sm:text-3xl">
            {value}
          </p>
          {hint ? <p className="mt-1.5 text-xs text-ink-3">{hint}</p> : null}
          {trend ? (
            <span className="mt-2 inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              {trend}
            </span>
          ) : null}
        </div>
        {Icon ? (
          <span
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
              accentStyles[accent],
            )}
          >
            <Icon className="h-4 w-4" aria-hidden />
          </span>
        ) : null}
      </div>
    </AdminCard>
  );
}

export function AdminEmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <AdminCard className="py-12 text-center">
      <p className="text-base font-semibold text-ink dark:text-slate-100">{title}</p>
      {description ? <p className="mx-auto mt-2 max-w-sm text-sm text-ink-3">{description}</p> : null}
    </AdminCard>
  );
}

export function AdminLoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <AdminCard className="flex items-center justify-center gap-2 py-16 text-sm text-ink-3">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
      {label}
    </AdminCard>
  );
}

export function AdminErrorBanner({ message }: { message: string }) {
  return (
    <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">
      {message}
    </div>
  );
}
