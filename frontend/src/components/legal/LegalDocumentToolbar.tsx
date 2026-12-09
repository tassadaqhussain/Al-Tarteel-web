'use client';

import { useState } from 'react';
import { Check, FileDown, Globe, Link2, Printer } from 'lucide-react';
import { LANGUAGES } from '@/lib/i18n/languages';
import { useAppLocale } from '@/components/i18n/LocaleProvider';

interface LegalDocumentToolbarProps {
  canonicalUrl: string;
}

/**
 * Compact document action toolbar: Print, Save as PDF (via browser print),
 * Copy policy link, and active language indicator.
 */
export function LegalDocumentToolbar({ canonicalUrl }: LegalDocumentToolbarProps) {
  const [copied, setCopied] = useState(false);
  const locale = useAppLocale();
  const currentLang = LANGUAGES.find((l) => l.code === locale)?.label ?? 'English';

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore clipboard errors */
    }
  };

  return (
    <div
      data-legal-no-print
      className="flex flex-wrap items-center justify-between gap-2 border-y border-line py-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink-2 transition-colors hover:border-brand hover:text-brand"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Print</span>
        </button>

        <button
          type="button"
          onClick={handlePrint}
          title="Opens your browser print dialog — choose 'Save as PDF'"
          className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink-2 transition-colors hover:border-brand hover:text-brand"
        >
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Save as PDF</span>
        </button>

        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink-2 transition-colors hover:border-brand hover:text-brand"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              <span className="text-brand">Link copied</span>
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy link</span>
            </>
          )}
        </button>
      </div>

      <div className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
        <Globe className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
        <span>
          Document: <strong className="font-medium text-ink">English</strong>
          {locale !== 'en' ? ` (UI: ${currentLang})` : ''}
        </span>
      </div>
    </div>
  );
}
