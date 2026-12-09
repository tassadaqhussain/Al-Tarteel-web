'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TocSectionItem {
  id: string;
  number: number;
  title: string;
}

interface LegalTableOfContentsProps {
  sections: TocSectionItem[];
  heading?: string;
}

/**
 * Sticky table of contents with scroll-spy, URL hash sync, keyboard navigation,
 * and per-section link copy functionality.
 */
export function LegalTableOfContents({
  sections,
  heading = 'On this page',
}: LegalTableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (sections.length === 0) return;

    const hash = window.location.hash.replace(/^#/, '');
    if (hash && sections.some((s) => s.id === hash)) {
      setActiveId(hash);
    }

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    // Active = last section whose top has passed the sticky header line.
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = 140;
      let current = elements[0].id;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
        else break;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActiveId(atBottom ? elements[elements.length - 1].id : current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();

    const onHashChange = () => {
      const next = window.location.hash.replace(/^#/, '');
      if (next && sections.some((s) => s.id === next)) {
        setActiveId(next);
      }
    };
    window.addEventListener('hashchange', onHashChange);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [sections]);

  const handleSelect = useCallback((e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.history.replaceState(null, '', `#${id}`);
    setActiveId(id);
  }, []);

  const handleCopyLink = useCallback(async (id: string) => {
    try {
      const url = `${window.location.origin}${window.location.pathname}#${id}`;
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      /* clipboard may be blocked in restricted contexts */
    }
  }, []);

  return (
    <nav
      aria-label="Table of contents"
      className="rounded-lg border border-line bg-surface p-4"
    >
      <p className="px-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted">
        {heading}
      </p>
      <ol className="mt-3 space-y-1">
        {sections.map((section) => {
          const isActive = activeId === section.id;
          const isCopied = copiedId === section.id;

          return (
            <li key={section.id} className="group flex items-center gap-1">
              <a
                href={`#${section.id}`}
                onClick={(e) => handleSelect(e, section.id)}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'flex min-h-[38px] flex-1 items-start gap-2 rounded-e-md border-s-2 px-2.5 py-2 text-[13px] leading-snug transition-colors',
                  isActive
                    ? 'border-brand bg-surface-3 font-semibold text-brand dark:text-ink'
                    : 'border-transparent text-ink-muted hover:bg-surface-2/60 hover:text-ink',
                )}
              >
                <span className="mt-px shrink-0 font-serif text-[12px] font-bold opacity-75">
                  {section.number}.
                </span>
                <span className="min-w-0 break-words">{section.title}</span>
              </a>
              <button
                type="button"
                onClick={() => void handleCopyLink(section.id)}
                aria-label={`Copy link to section ${section.number}: ${section.title}`}
                title="Copy section link"
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded text-ink-muted transition-opacity hover:bg-surface-2 hover:text-brand focus-visible:opacity-100',
                  isCopied ? 'opacity-100 text-brand' : 'opacity-0 group-hover:opacity-100',
                )}
              >
                {isCopied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
