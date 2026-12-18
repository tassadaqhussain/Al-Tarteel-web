'use client';
import { localizeHref } from '@/lib/i18n/localize-href';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';

import { FormEvent, Suspense, useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { useRouter } from 'next/navigation';
import { Bookmark, BookOpen, KeyRound, Loader2, LogOut, Mail, ShieldCheck } from 'lucide-react';
import { Header } from '@/components/Header';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { useAuthStore } from '@/stores/authStore';
import { authApi, ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

function ProfileContent() {
  const pf = useUi().profile;
  const locale = useAppLocale();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setSubmitting(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setMessage(pf.updated);
      await logout();
      router.replace(localizeHref(locale, '/login'));
    } catch (err) {
      if (err instanceof ApiError) setError((locale === 'en' && err.status < 500 && err.message) || pf.failed);
      else setError(pf.failed);
    } finally {
      setSubmitting(false);
    }
  };

  const initials = (user?.name || user?.email || 'U')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const input =
    'mt-1.5 w-full rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3 outline-none transition focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]';
  const tile =
    'group flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 text-sm font-semibold text-ink transition hover:border-[var(--accent)] hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]';
  const tileIcon = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-3 text-[var(--accent)]';

  return (
    <div className="min-h-screen bg-[var(--bg)] pb-16">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
        <section className="flex flex-wrap items-center gap-5 rounded-3xl border border-line bg-surface p-6 sm:p-8">
          <div
            aria-hidden
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-2xl font-bold text-brand-contrast"
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1 basis-48">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-2xl font-bold text-ink">{user?.name || pf.account}</h1>
              {user?.isAdmin && (
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-3 px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                  {pf.admin}
                </span>
              )}
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-3">
              <Mail className="h-4 w-4 shrink-0" aria-hidden />
              <span className="truncate">{user?.email}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push(localizeHref(locale, '/'));
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-danger/30 px-4 py-2.5 sm:w-auto text-sm font-medium text-danger transition hover:bg-danger-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            {pf.logOut}
          </button>
        </section>

        <nav aria-label={pf.account} className={cn('mt-5 grid gap-3', user?.isAdmin ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
          <Link href="/bookmarks" className={tile}>
            <span className={tileIcon}><Bookmark className="h-5 w-5" aria-hidden /></span>
            {pf.bookmarks}
          </Link>
          <Link href="/my-quran" className={tile}>
            <span className={tileIcon}><BookOpen className="h-5 w-5" aria-hidden /></span>
            {pf.myQuran}
          </Link>
          {user?.isAdmin && (
            <Link href="/admin" className={tile}>
              <span className={tileIcon}><ShieldCheck className="h-5 w-5" aria-hidden /></span>
              {pf.admin}
            </Link>
          )}
        </nav>

        <section aria-labelledby="password-heading" className="mt-5 rounded-3xl border border-line bg-surface p-6 sm:p-8">
          <h2 id="password-heading" className="flex items-center gap-2 text-base font-semibold text-ink">
            <KeyRound className="h-4 w-4 text-[var(--accent)]" aria-hidden />
            {pf.changePassword}
          </h2>
          <form onSubmit={onChangePassword} className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-ink-2">
              {pf.currentPassword}
              <input
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={input}
              />
            </label>
            <label className="block text-sm font-medium text-ink-2">
              {pf.newPassword}
              <input
                type="password"
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={input}
              />
            </label>
            <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-brand-contrast transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 disabled:opacity-70"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                {pf.updatePassword}
              </button>
              <div aria-live="polite" className="text-sm">
                {message && <p className="text-brand">{message}</p>}
                {error && <p role="alert" className="text-danger">{error}</p>}
              </div>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default function ProfilePage() {
  const loading = useUi().common.loading;
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-ink-muted">{loading}</div>}>
      <RequireAuth>
        <ProfileContent />
      </RequireAuth>
    </Suspense>
  );
}
