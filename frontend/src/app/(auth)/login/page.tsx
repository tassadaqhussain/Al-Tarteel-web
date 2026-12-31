'use client';
import { localizeHref } from '@/lib/i18n/localize-href';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';

import Link from '@/components/i18n/LocaleLink';
import { FormEvent, Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { SiteLogo } from '@/components/SiteLogo';
import { useAuthStore } from '@/stores/authStore';
import { ApiError } from '@/lib/api';
import { trackLogin } from '@/lib/analytics';
import { registerHref, sanitizeReturnUrl } from '@/lib/auth-redirect';
import { cn } from '@/lib/utils';
import { EmailCodeSignIn } from '@/components/auth/EmailCodeSignIn';

function LoginForm() {
  const ui = useUi();
  const au = ui.auth;
  const locale = useAppLocale();
  const english = locale === 'en';
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl = useMemo(
    () => sanitizeReturnUrl(searchParams.get('returnUrl')),
    [searchParams],
  );
  const login = useAuthStore((s) => s.login);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const status = useAuthStore((s) => s.status);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const resetOk = searchParams.get('reset') === '1';
  const [mode, setMode] = useState<'code' | 'password'>(returnUrl.startsWith('/admin') ? 'password' : 'code');

  useEffect(() => {
    if (status !== 'loading' && isAuthenticated) {
      router.replace(localizeHref(locale, returnUrl));
    }
  }, [status, isAuthenticated, returnUrl, router, locale]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password, remember);
      trackLogin('email');
      router.replace(localizeHref(locale, returnUrl));
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 429)) {
        setError(
          err.status === 429
            ? au.tooMany
            : au.invalidCredentials,
        );
      } else if (err instanceof Error) {
        setError((english && !(err instanceof ApiError && err.status >= 500) && err.message) || au.signInFailed);
      } else {
        setError(au.signInFailed);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-8 text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 font-serif text-2xl font-bold text-ink">
          <SiteLogo size={36} priority alt="" />
          QuranPilot
        </Link>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-ink">{au.welcomeBack}</h1>
        <p className="mt-2 text-sm text-ink-3">{au.signInIntro}</p>
      </div>

      {resetOk && (
        <p role="status" className="mb-4 rounded-xl bg-brand/10 px-3 py-2 text-center text-sm text-brand">
          {au.passwordUpdated}
        </p>
      )}

      {mode === 'code' ? (
        <EmailCodeSignIn
          onSignedIn={() => router.replace(localizeHref(locale, returnUrl))}
          onUsePassword={(typed) => {
            if (typed) setEmail(typed);
            setMode('password');
          }}
        />
      ) : (
      <>
      <form
        onSubmit={onSubmit}
        className="rounded-2xl border border-line bg-surface/90 p-6 shadow-sm backdrop-blur"
        noValidate
      >
        <label className="block text-sm font-medium text-ink-2" htmlFor="email">
          {au.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm outline-none ring-[var(--accent)] focus:ring-2"
        />

        <label className="mt-4 block text-sm font-medium text-ink-2" htmlFor="password">
          {au.password}
        </label>
        <div className="relative mt-1.5">
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 pr-11 text-sm outline-none ring-[var(--accent)] focus:ring-2"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-ink-muted hover:text-ink"
            aria-label={showPassword ? au.hidePassword : au.showPassword}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 text-sm">
          <label className="inline-flex items-center gap-2 text-ink-3">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="rounded border-line-strong text-[var(--accent)] focus:ring-[var(--accent)]"
            />
            {au.rememberMe}
          </label>
          <Link href="/forgot-password" rel="nofollow" className="font-medium text-[var(--accent)] hover:underline">
            {au.forgotLink}
          </Link>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-danger-surface px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={cn(
            'mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-4 py-3 text-sm font-bold text-brand-contrast transition hover:opacity-90',
            submitting && 'opacity-70',
          )}
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {au.signIn}
        </button>
      </form>
      <button
        type="button"
        onClick={() => setMode('code')}
        className="mt-3 min-h-11 w-full text-center text-sm font-medium text-[var(--accent)] hover:underline"
      >
        {au.useCode}
      </button>
      </>
      )}

      <p className="mt-6 text-center text-sm text-ink-3">
        {au.noAccount}{' '}
        <button
          type="button"
          onClick={() => router.push(localizeHref(locale, registerHref(returnUrl)))}
          className="font-semibold text-[var(--accent)] hover:underline"
        >
          {au.createAccount}
        </button>
      </p>
    </main>
  );
}

export default function LoginPage() {
  const loading = useUi().common.loading;
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-ink-muted">{loading}</div>}>
      <LoginForm />
    </Suspense>
  );
}
