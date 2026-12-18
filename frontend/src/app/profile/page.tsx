'use client';
import { localizeHref } from '@/lib/i18n/localize-href';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';

import { FormEvent, Suspense, useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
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

  return (
    <div className="min-h-screen bg-[var(--bg)] pb-16">
      <Header />
      <main className="mx-auto max-w-lg px-4 py-10">
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)] text-lg font-bold text-brand-contrast">
            {initials}
          </div>
          <div>
            <h1 className="text-xl font-bold text-ink">{user?.name || pf.account}</h1>
            <p className="text-sm text-ink-3">{user?.email}</p>
          </div>
        </div>

        <section className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="text-sm font-semibold text-ink">{pf.changePassword}</h2>
          <form onSubmit={onChangePassword} className="mt-4 space-y-3">
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder={pf.currentPassword}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none ring-[var(--accent)] focus:ring-2"
            />
            <input
              type="password"
              required
              autoComplete="new-password"
              placeholder={pf.newPassword}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none ring-[var(--accent)] focus:ring-2"
            />
            {message && <p className="text-sm text-brand">{message}</p>}
            {error && <p className="text-sm text-danger">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className={cn(
                'inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-brand-contrast',
                submitting && 'opacity-70',
              )}
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {pf.updatePassword}
            </button>
          </form>
        </section>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/bookmarks" className="rounded-md border border-line px-4 py-2 text-sm font-medium hover:border-[var(--accent)]">
            {pf.bookmarks}
          </Link>
          <Link href="/my-quran" className="rounded-md border border-line px-4 py-2 text-sm font-medium hover:border-[var(--accent)]">
            {pf.myQuran}
          </Link>
          {user?.isAdmin && (
            <Link href="/admin" className="rounded-md border border-line px-4 py-2 text-sm font-medium hover:border-[var(--accent)]">
              {pf.admin}
            </Link>
          )}
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push(localizeHref(locale, '/'));
            }}
            className="rounded-md border border-danger/30 px-4 py-2 text-sm font-medium text-danger hover:bg-danger-surface"
          >
            {pf.logOut}
          </button>
        </div>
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
