import type { AudienceSummaryData } from '@/lib/email-studio-api';
import { cn } from '@/lib/utils';
import { CARD } from './common';

const ROWS: { key: keyof AudienceSummaryData; label: string }[] = [
  { key: 'matching', label: 'Matching' },
  { key: 'selected', label: 'Selected' },
  { key: 'excluded', label: 'Excluded by you' },
  { key: 'unsubscribed', label: 'Unsubscribed' },
  { key: 'suppressed', label: 'Bounced or blocked' },
  { key: 'noConsent', label: 'No recorded consent' },
  { key: 'invalid', label: 'Invalid address' },
];

export function AudienceSummary({ summary, error, className }: { summary: AudienceSummaryData | null; error?: string; className?: string }) {
  const blocked = Boolean(summary && summary.eligible === 0 && summary.noConsent > 0);

  return (
    <aside className={cn(CARD, 'p-4', className)} aria-live="polite">
      <h2 className="text-sm font-semibold text-ink">Audience summary</h2>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm lg:grid-cols-1">
        {ROWS.map((r) => (
          <div key={r.key} className="flex justify-between gap-3">
            <dt className="text-ink-3">{r.label}</dt>
            <dd className={cn('font-medium tabular-nums', r.key === 'noConsent' && (summary?.noConsent ?? 0) > 0 ? 'text-warning' : 'text-ink')}>
              {summary?.[r.key] ?? '–'}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 flex justify-between border-t border-line pt-3 text-sm">
        <span className="font-semibold text-ink">Will receive it</span>
        <span className={cn('text-lg font-semibold tabular-nums', blocked ? 'text-warning' : 'text-success')}>
          {summary?.eligible ?? '–'}
        </span>
      </p>
      {blocked ? (
        <p className="mt-1.5 text-xs text-warning">
          0 eligible because consent is required. Use the banner to allow registered users or record consent.
        </p>
      ) : null}
    </aside>
  );
}
