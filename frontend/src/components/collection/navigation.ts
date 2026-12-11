import { useCollectionView } from '@/stores/collectionStore';

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function scrollTo(el: HTMLElement) {
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
}

/**
 * Show a section and bring its header under the sticky chrome. In focused view
 * the section is unhidden by the state change, so scrolling waits a frame.
 */
export function goToSection(id: string) {
  useCollectionView.getState().setActiveSection(id);
  history.replaceState(null, '', `#${id}`);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (!el) return;
      scrollTo(el);
      el.focus({ preventScroll: true });
    }),
  );
}
