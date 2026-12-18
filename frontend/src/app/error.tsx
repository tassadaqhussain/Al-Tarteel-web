'use client';
import { useUi } from '@/components/i18n/LocaleProvider';

import { useEffect } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { RefreshCw } from 'lucide-react';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const er = useUi().errors;
  useEffect(() => {
    console.error('[QuranPilot ErrorBoundary]', error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />
      <main className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-brand">{er.eyebrow}</p>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-ink">
          {er.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          {er.body}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] transition hover:opacity-90"
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            {er.tryAgain}
          </button>
          <Link
            href="/"
            className="rounded-md border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink-2 transition hover:border-[var(--accent)]/40"
          >
            {er.home}
          </Link>
          <Link
            href="/surahs"
            className="rounded-md border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink-2 transition hover:border-[var(--accent)]/40"
          >
            {er.allSurahs}
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

