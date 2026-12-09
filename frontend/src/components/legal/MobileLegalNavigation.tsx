'use client';

import { useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { ArrowLeft, ChevronDown, List } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TocSectionItem } from './LegalTableOfContents';

interface MobileLegalNavigationProps {
  sections: TocSectionItem[];
  backLabel?: string;
  backHref?: string;
}

/**
 * Compact mobile navigation bar with back link and collapsible section jump menu.
 * Enforces >= 44px touch targets and zero horizontal overflow.
 */
export function MobileLegalNavigation({
  sections,
  backLabel = 'Back to Home',
  backHref = '/',
}: MobileLegalNavigationProps) {
  const [open, setOpen] = useState(false);

  const handleJump = (id: string) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', `#${id}`);
    }
  };

  return (
    <div data-legal-no-print className="space-y-3 lg:hidden">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>

        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-legal-toc"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
        >
          <List className="h-4 w-4 text-brand" aria-hidden="true" />
          <span>Sections</span>
          <ChevronDown
            className={cn('h-4 w-4 text-ink-muted transition-transform', open && 'rotate-180')}
            aria-hidden="true"
          />
        </button>
      </div>

      {open && (
        <nav
          id="mobile-legal-toc"
          aria-label="Mobile table of contents"
          className="rounded-lg border border-line bg-surface p-2"
        >
          <ol className="divide-y divide-line-subtle">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleJump(section.id);
                  }}
                  className="flex min-h-[44px] items-center gap-3 rounded-md px-3 py-2 text-sm text-ink-2 transition-colors hover:bg-surface-3 hover:text-brand"
                >
                  <span className="font-serif text-xs font-bold text-brand">
                    {section.number}.
                  </span>
                  <span>{section.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </div>
  );
}
