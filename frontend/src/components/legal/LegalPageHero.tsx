import { PageHeading } from '@/components/page/PageHeading';
import { Calendar, FileText } from 'lucide-react';

interface LegalPageHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  documentLabel: string;
  lastUpdated: string;
  effectiveDate?: string;
}

/**
 * Heading for legal & transparency pages: title, document label and dates.
 */
export function LegalPageHero({
  eyebrow,
  title,
  subtitle,
  documentLabel,
  lastUpdated,
  effectiveDate,
}: LegalPageHeroProps) {
  return (
    <div data-legal-no-print>
      <PageHeading titleId="legal-hero-heading" eyebrow={eyebrow} title={title} intro={subtitle}>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[rgb(var(--qp-gold-text))]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {documentLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Last updated: {lastUpdated}
          </span>
          {effectiveDate && <span className="inline-flex items-center gap-1.5">Effective: {effectiveDate}</span>}
        </div>
      </PageHeading>
    </div>
  );
}
