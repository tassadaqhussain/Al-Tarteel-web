'use client';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';

import Link from '@/components/i18n/LocaleLink';
import { FormEvent, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { SiteLogo } from '@/components/SiteLogo';
import { authApi, ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

export default function ForgotPasswordPage() {
  const au = useUi().auth;
  const english = useAppLocale() === 'en';
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setMessage((english && res.message) || au.forgotSent);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setError(au.tooManyShort);
      } else {
        setError(au.forgotFailed);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-8 text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 font-serif text-2xl font-bold text-ink">
          <SiteLogo size={36} priority alt="QuranPilot" />
          QuranPilot
        </Link>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-ink">{au.forgotTitle}</h1>
        <p className="mt-2 text-sm text-ink-3">
          {au.forgotIntro}
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="rounded-2xl border border-line bg-surface/90 p-6 shadow-sm backdrop-blur"
      >
        <label className="block text-sm font-medium text-ink-2" htmlFor="email">
          {au.email}
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none ring-[var(--accent)] focus:ring-2"
        />

        {message && (
          <p role="status" className="mt-4 rounded-xl bg-brand/10 px-3 py-2 text-sm text-brand">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-danger-surface px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={cn(
            'mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-bold text-brand-contrast hover:opacity-90',
            submitting && 'opacity-70',
          )}
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {au.sendReset}
        </button>
      </form>

      <p className="mt-6 text-center text-sm">
        <Link href="/login" rel="nofollow" className="font-semibold text-[var(--accent)] hover:underline">
          {au.backToSignIn}
        </Link>
      </p>
    </main>
  );
}
