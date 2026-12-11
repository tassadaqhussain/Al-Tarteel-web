'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Registers `public/sw.js` and keeps each visited page available offline. */
export function ServiceWorker() {
  const pathname = usePathname();
  // Development chunks are not hashed, so caching them would serve stale code.
  const enabled = process.env.NODE_ENV === 'production';

  useEffect(() => {
    if (!enabled || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !('serviceWorker' in navigator)) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    const url = window.location.href;
    // Wait until the page has settled so saving never competes with loading it.
    const timer = window.setTimeout(() => {
      navigator.serviceWorker.ready
        .then((registration) => registration.active?.postMessage({ type: 'save-page', url }))
        .catch(() => {});
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [enabled, pathname]);

  return null;
}
