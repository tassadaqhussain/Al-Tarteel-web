import { LegalDocumentToolbar } from './LegalDocumentToolbar';
import { LegalSection } from './LegalSection';
import { LegalPrintStyles } from './LegalPrintStyles';
import type { LegalSectionConfig } from './types';

interface LegalDocumentProps {
  title: string;
  lastUpdated: string;
  effectiveDate?: string;
  canonicalPath: string;
  canonicalUrl: string;
  englishOnlyNotice?: string;
  sections: LegalSectionConfig[];
}

/**
 * Continuous editorial legal document container with white surface,
 * subtle horizontal dividers, editorial typography, and document toolbar.
 */
export function LegalDocument({
  title,
  lastUpdated,
  effectiveDate,
  canonicalPath,
  canonicalUrl,
  englishOnlyNotice,
  sections,
}: LegalDocumentProps) {
  return (
    <article
      data-legal-document
      lang="en"
      className="rounded-xl border border-line bg-surface px-5 py-7 sm:px-9 sm:py-10"
    >
      <LegalPrintStyles
        title={title}
        lastUpdated={lastUpdated}
        canonicalPath={canonicalPath}
      />

      <header data-legal-no-print className="pb-5">
        <h2 className="font-serif text-[28px] font-bold leading-tight tracking-tight text-ink sm:text-[34px]">
          {title}
        </h2>
        <p className="mt-2 text-xs text-ink-muted">
          Last updated: {lastUpdated}
          {effectiveDate ? ` · Effective: ${effectiveDate}` : ''}
        </p>
      </header>

      <LegalDocumentToolbar canonicalUrl={canonicalUrl} />

      {englishOnlyNotice && (
        <p
          data-legal-no-print
          className="mt-5 rounded-lg border border-line bg-surface-2 px-4 py-3 text-sm text-ink-2"
        >
          {englishOnlyNotice}
        </p>
      )}

      <div className="mt-4 divide-y divide-line">
        {sections.map((section) => (
          <LegalSection
            key={section.id}
            id={section.id}
            number={section.number}
            title={section.title}
          >
            {section.content}
          </LegalSection>
        ))}
      </div>
    </article>
  );
}
