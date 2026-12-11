/*
 * QuranPilot service worker.
 * Pages are always fetched from the network first, so online readers never see
 * an old copy; saved copies are used only when the network is unavailable.
 */
const VERSION = 'v1';
const SHELL_CACHE = `qp-shell-${VERSION}`;
const PAGE_CACHE = `qp-pages-${VERSION}`;
const ASSET_CACHE = `qp-assets-${VERSION}`;
const OFFLINE_URL = '/offline.html';
const SHELL = [OFFLINE_URL, '/images/icon-192.png', '/images/icon-512.png'];
const MAX_PAGES = 60;
const MAX_ASSETS = 250;
const REFRESH_AFTER_MS = 24 * 60 * 60 * 1000;

// Account, admin and search pages are never saved.
const PRIVATE_ROOTS = new Set([
  'admin', 'api', 'bookmarks', 'donate', 'forgot-password', 'login', 'my-quran',
  'profile', 'register', 'reset-password', 'search', 'settings',
]);

function isSavablePage(url) {
  if (url.origin !== self.location.origin) return false;
  const segments = url.pathname.split('/').filter(Boolean);
  const root = segments[0] && segments[0].length === 2 ? segments[1] : segments[0];
  return !PRIVATE_ROOTS.has(root || '');
}

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((key) => cache.delete(key)));
}

async function put(cacheName, key, response, max) {
  const cache = await caches.open(cacheName);
  // Re-inserting moves the entry to the end, so the oldest are trimmed first.
  await cache.delete(key, { ignoreVary: true });
  await cache.put(key, response);
  await trim(cacheName, max);
}

function isHtml(response) {
  return response.ok && !response.redirected
    && (response.headers.get('content-type') || '').includes('text/html');
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const current = [SHELL_CACHE, PAGE_CACHE, ASSET_CACHE];
    const names = await caches.keys();
    await Promise.all(
      names.filter((name) => name.startsWith('qp-') && !current.includes(name)).map((name) => caches.delete(name)),
    );
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

async function handleNavigation(event, url) {
  try {
    const response = (await event.preloadResponse) || (await fetch(event.request));
    if (isSavablePage(url) && isHtml(response)) {
      event.waitUntil(put(PAGE_CACHE, url.href, response.clone(), MAX_PAGES));
    }
    return response;
  } catch {
    const saved = await caches.match(url.href, { cacheName: PAGE_CACHE, ignoreVary: true });
    return saved || (await caches.match(OFFLINE_URL)) || Response.error();
  }
}

async function handleAsset(event) {
  const saved = await caches.match(event.request, { ignoreVary: true });
  if (saved) return saved;
  const response = await fetch(event.request);
  if (response.ok) event.waitUntil(put(ASSET_CACHE, event.request, response.clone(), MAX_ASSETS));
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(event, url));
    return;
  }
  // Build files have hashed names and images are versioned by path.
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/images/')) {
    event.respondWith(handleAsset(event));
  }
});

// In-app navigation does not load a new document, so the app asks for the
// current page to be saved for offline reading.
self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'save-page') return;
  const url = new URL(event.data.url, self.location.origin);
  url.hash = '';
  if (!isSavablePage(url)) return;
  event.waitUntil((async () => {
    const saved = await caches.match(url.href, { cacheName: PAGE_CACHE, ignoreVary: true });
    const savedAt = saved ? Date.parse(saved.headers.get('date') || '') : NaN;
    if (Date.now() - savedAt < REFRESH_AFTER_MS) return;
    try {
      const response = await fetch(url.href, { headers: { Accept: 'text/html' } });
      if (isHtml(response)) await put(PAGE_CACHE, url.href, response, MAX_PAGES);
    } catch {
      /* Offline: keep whatever is already saved. */
    }
  })());
});
