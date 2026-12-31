'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { Loader2, Mail } from 'lucide-react';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { ApiError, authApi } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { trackLogin } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { HumanCheck, HUMAN_CHECK_ENABLED } from './HumanCheck';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RESEND_SECONDS = 30;

interface Props {
  /** Called once the visitor is signed in. */
  onSignedIn: () => void;
  /** Lets the host page offer its password form instead. */
  onUsePassword?: (email: string) => void;
}

/** Passwordless sign-in: check the email, confirm human, email a code, sign in with it. */
export function EmailCodeSignIn({ onSignedIn, onUsePassword }: Props) {
  const au = useUi().auth;
  const english = useAppLocale() === 'en';
  const setUser = useAuthStore((s) => s.setUser);

  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [humanToken, setHumanToken] = useState<string | null>(null);
  const [humanReset, setHumanReset] = useState(0);
  const [cooldown, setCooldown] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);
  useEffect(() => {
    if (step === 'code') codeRef.current?.focus();
  }, [step]);

  const explain = (err: unknown): string => {
    if (err instanceof ApiError) {
      if (err.status === 429) return au.codeTooMany;
      if (english && err.message && err.status < 500) return err.message;
    }
    return au.codeFailed;
  };

  const sendCode = async (e?: FormEvent) => {
    e?.preventDefault();
    const value = email.trim().toLowerCase();
    if (!EMAIL_RE.test(value)) {
      setError(au.codeInvalidEmail);
      return;
    }
    if (HUMAN_CHECK_ENABLED && !humanToken) {
      setError(au.humanCheckNeeded);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await authApi.requestEmailCode({ email: value, humanToken: humanToken ?? undefined });
      setEmail(value);
      setStep('code');
      setCode('');
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      setError(explain(err));
    } finally {
      setBusy(false);
      // A Turnstile token is single use.
      setHumanToken(null);
      setHumanReset((n) => n + 1);
    }
  };

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setError(au.codeShape);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const session = await authApi.verifyEmailCode({ email, code });
      setUser(session.user);
      trackLogin('email');
      onSignedIn();
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401 ? au.codeWrong : explain(err));
      setBusy(false);
    }
  };

  const field =
    'mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm outline-none ring-[var(--accent)] focus:ring-2';

  return (
    <div className="rounded-2xl border border-line bg-surface/90 p-6 shadow-sm">
      {step === 'email' ? (
        <form onSubmit={sendCode} noValidate>
          <label className="block text-sm font-medium text-ink-2" htmlFor="code-email">
            {au.email}
          </label>
          <input
            id="code-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
            }}
            className={field}
          />
          <p className="mt-2 text-xs leading-5 text-ink-muted">{au.codeIntro}</p>
          <HumanCheck onToken={setHumanToken} resetKey={humanReset} />
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-danger-surface px-3 py-2 text-sm text-danger">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className={cn(
              'mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-4 py-3 text-sm font-bold text-brand-contrast transition hover:opacity-90',
              busy && 'opacity-70',
            )}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            {au.sendCode}
          </button>
        </form>
      ) : (
        <form onSubmit={verify} noValidate>
          <p role="status" className="text-sm text-ink-2">
            {au.codeSentTo.replace('{email}', email)}
          </p>
          <label className="mt-4 block text-sm font-medium text-ink-2" htmlFor="code-digits">
            {au.codeLabel}
          </label>
          <input
            id="code-digits"
            ref={codeRef}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="123456"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
              setError(null);
            }}
            className={cn(field, 'text-center text-xl font-semibold tracking-[0.5em]')}
            dir="ltr"
          />
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-danger-surface px-3 py-2 text-sm text-danger">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy || code.length !== 6}
            className={cn(
              'mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-4 py-3 text-sm font-bold text-brand-contrast transition hover:opacity-90',
              (busy || code.length !== 6) && 'opacity-70',
            )}
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {au.verifyCode}
          </button>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <button
              type="button"
              onClick={() => {
                setStep('email');
                setError(null);
              }}
              className="min-h-11 font-medium text-ink-3 hover:text-ink"
            >
              {au.differentEmail}
            </button>
            <button
              type="button"
              disabled={cooldown > 0 || busy}
              onClick={() => void sendCode()}
              className="min-h-11 font-medium text-[var(--accent)] hover:underline disabled:cursor-not-allowed disabled:text-ink-faint disabled:no-underline"
            >
              {cooldown > 0 ? au.resendIn.replace('{n}', String(cooldown)) : au.resendCode}
            </button>
          </div>
        </form>
      )}
      {onUsePassword && (
        <button
          type="button"
          onClick={() => onUsePassword(email.trim())}
          className="mt-3 min-h-11 w-full text-center text-sm font-medium text-ink-3 hover:text-ink"
        >
          {au.usePassword}
        </button>
      )}
    </div>
  );
}
