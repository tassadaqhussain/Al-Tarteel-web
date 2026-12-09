'use client';

import { useEffect } from 'react';
import { useCollectionView } from '@/stores/collectionStore';

/** Marks the section nearest the top of the viewport as active. Renders nothing. */
export function CollectionScrollSpy() {
  const setActive = useCollectionView((s) => s.setActiveSection);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-collection-section]'));
    if (els.length === 0) return;
    setActive(els[0].id);
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top);
          else visible.delete(e.target.id);
        }
        if (visible.size === 0) return;
        const first = els.find((el) => visible.has(el.id));
        if (first) setActive(first.id);
      },
      { rootMargin: '-120px 0px -55% 0px', threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [setActive]);

  return null;
}

/** Smooth-scroll to a section, honouring reduced-motion, and update the hash. */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', `#${id}`);
  useCollectionView.getState().setActiveSection(id);
  el.focus({ preventScroll: true });
}
