import { SITE_URL } from '@/lib/seo';

interface LegalPrintStylesProps {
  title: string;
  lastUpdated: string;
  canonicalPath: string;
}

/**
 * Print-only document masthead that appears when printing or saving as PDF.
 * Companion @media print rules live in globals.css under `.qp-legal`.
 */
export function LegalPrintStyles({ title, lastUpdated, canonicalPath }: LegalPrintStylesProps) {
  const fullUrl = `${SITE_URL}${canonicalPath}`;

  return (
    <div data-legal-print-only className="hidden border-b border-line pb-4 mb-6">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand">
        QuranPilot — Trust &amp; Transparency
      </p>
      <h1 className="mt-1 font-serif text-2xl font-bold text-ink">{title}</h1>
      <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-ink-muted">
        <span>Last updated: {lastUpdated}</span>
        <span>Source: {fullUrl}</span>
      </div>
    </div>
  );
}
