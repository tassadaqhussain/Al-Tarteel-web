import Link from '@/components/i18n/LocaleLink';
import { Mail, MessageSquare, UserCog } from 'lucide-react';
import { CONTACT_EMAIL } from '@/lib/site-contact';

interface LegalContactPanelProps {
  variant?: 'sidebar' | 'footer';
  title?: string;
  description?: string;
  showAccountLink?: boolean;
}

/**
 * Compact privacy/legal support panel for sidebar and end-of-document placement.
 * Uses only the verified CONTACT_EMAIL from site-contact.ts.
 */
export function LegalContactPanel({
  variant = 'sidebar',
  title = 'Privacy questions?',
  description = 'Have questions about how your reading data or account is handled? Reach out directly.',
  showAccountLink = true,
}: LegalContactPanelProps) {
  if (variant === 'footer') {
    return (
      <aside
        data-legal-no-print
        aria-label={title}
        className="mt-6 rounded-xl border border-line bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <h2 className="font-serif text-lg font-bold text-ink">{title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">{description}</p>
            <p className="mt-2 text-xs text-ink-2">
              Email:{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold text-brand underline underline-offset-2 hover:opacity-80"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-contrast transition-opacity hover:opacity-90"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Contact support</span>
            </Link>
            {showAccountLink && (
              <Link
                href="/profile"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
              >
                <UserCog className="h-4 w-4" aria-hidden="true" />
                <span>Account settings</span>
              </Link>
            )}
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside
      data-legal-no-print
      aria-label={title}
      className="rounded-lg border border-line bg-surface-2/65 p-4"
    >
      <h2 className="font-serif text-sm font-bold text-ink">{title}</h2>
      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{description}</p>
      <div className="mt-3 space-y-2">
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="flex min-h-[38px] items-center gap-2 rounded-md border border-line bg-surface px-3 text-xs font-medium text-brand transition-colors hover:border-brand"
        >
          <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{CONTACT_EMAIL}</span>
        </a>
        <Link
          href="/contact"
          className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-md bg-brand px-3 text-xs font-semibold text-brand-contrast transition-opacity hover:opacity-90"
        >
          <MessageSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Contact support</span>
        </Link>
        {showAccountLink && (
          <Link
            href="/profile"
            className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink-2 transition-colors hover:border-brand hover:text-brand"
          >
            <UserCog className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Account settings</span>
          </Link>
        )}
      </div>
    </aside>
  );
}
