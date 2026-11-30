'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Matches ScrollToCurrentAyah's sticky-chrome clearance. */
const HEADER_OFFSET = 130;
/** Verses hydrate/fetch client-side, so the anchor may not exist yet. */
const MAX_ATTEMPTS = 60;
const RETRY_MS = 150;

/**
 * Jump to the verse named in the URL hash (#ayah-number-255 or #ayah-2141).
 *
 * Search results, continue-reading resume, and shared links land on a paginated reader page
 * whose verses render on the client. This retries until the element appears (triggering page
 * loading if needed), then scrolls and briefly highlights it.
 */
export function ScrollToHashAyah() {
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    let highlightTimer = 0;
    let settleTimer1 = 0;
    let settleTimer2 = 0;

    const run = () => {
      const hash = typeof window !== 'undefined' ? window.location.hash : '';
      const match = /^#ayah-(?:number-)?(\d+)$/.exec(hash);
      if (!match) return;
      const id = hash.slice(1);
      let attempts = 0;

      // Ensure paginated feed loads the target verse if not yet loaded
      const ayahNum = parseInt(match[1], 10);
      if (Number.isFinite(ayahNum) && ayahNum > 0) {
        window.dispatchEvent(
          new CustomEvent('quranpilot:ensure-ayah', { detail: { ayahNumber: ayahNum } }),
        );
      }

      const attempt = () => {
        if (cancelled) return;
        const el = document.getElementById(id);
        if (!el) {
          if (attempts++ < MAX_ATTEMPTS) timer = window.setTimeout(attempt, RETRY_MS);
          return;
        }

        const block = (el.closest('[data-ayah-id]') as HTMLElement) || el;

        const jump = () => {
          if (cancelled) return;
          try {
            block.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } catch {
            const target = window.scrollY + block.getBoundingClientRect().top - HEADER_OFFSET;
            window.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
          }
        };

        // The App Router resets scroll on navigation, which can land after this
        // effect; assert once on the next frame and re-check after settling.
        requestAnimationFrame(jump);
        settleTimer1 = window.setTimeout(() => {
          if (cancelled) return;
          const rect = block.getBoundingClientRect();
          if (rect.top < 70 || rect.top > 250) {
            jump();
          }
        }, 300);

        settleTimer2 = window.setTimeout(() => {
          if (cancelled) return;
          const rect = block.getBoundingClientRect();
          if (rect.top < 70) {
            const target = window.scrollY + rect.top - HEADER_OFFSET;
            window.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
          }
        }, 700);

        block.classList.remove('ayah-hash-target');
        void block.offsetWidth; // force reflow for smooth re-trigger
        block.classList.add('ayah-hash-target');
        highlightTimer = window.setTimeout(
          () => block.classList.remove('ayah-hash-target'),
          2600,
        );
      };
      attempt();
    };

    run();
    window.addEventListener('hashchange', run);
    window.addEventListener('popstate', run);
    window.addEventListener('quranpilot:ayah-mounted', run);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.clearTimeout(highlightTimer);
      window.clearTimeout(settleTimer1);
      window.clearTimeout(settleTimer2);
      window.removeEventListener('hashchange', run);
      window.removeEventListener('popstate', run);
      window.removeEventListener('quranpilot:ayah-mounted', run);
    };
  }, [pathname]);

  return null;
}
