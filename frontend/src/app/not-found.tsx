import { getUi } from '@/lib/i18n/ui/server';
import Link from '@/components/i18n/LocaleLink';
import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: { absolute: 'Page not found | QuranPilot' },
  robots: { index: false, follow: false },
};

export default async function NotFound() {
  const er = (await getUi()).ui.errors;
  return (
    <div data-no-subscribe-prompt className="flex min-h-screen flex-col bg-surface-app">
      <Header />
      <main className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand">404</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">{er.notFoundTitle}</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          {er.notFoundBody}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] hover:opacity-90"
          >
            {er.home}
          </Link>
          <Link
            href="/surahs"
            className="rounded-md border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink-2 hover:border-[var(--accent)]/40"
          >
            {er.allSurahs}
          </Link>
          <Link
            href="/search"
            className="rounded-md border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink-2 hover:border-[var(--accent)]/40"
          >
            {er.search}
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
