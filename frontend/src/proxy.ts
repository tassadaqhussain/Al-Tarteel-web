import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getAyahPath, getSurahPath } from '@/lib/surah-meta';
import { parseAyahNumber } from '@/lib/surah-pagination';
import { SESSION_COOKIES, SESSION_HINT_COOKIE } from '@/lib/session-hint';
import {
  DEDICATED_ROUTE_LOCALES,
  isUrlPrefixLocale,
  type AppLocale,
} from '@/lib/i18n/app-locales';

import { getTopic, TOPIC_LOCALES } from '@/lib/topics';

const MIN_SERVER_ACTION_ID_LENGTH = 40;
const CANONICAL_HOST = 'quranpilot.com';
const WWW_HOST = 'www.quranpilot.com';
const PRIVATE_ROUTE_ROOTS = new Set([
  'admin',
  'api',
  'bookmarks',
  'donate',
  'forgot-password',
  'login',
  'my-quran',
  'profile',
  'register',
  'reset-password',
  'settings',
]);

/** Utility and personal pages that send `X-Robots-Tag` on top of their meta robots tag. */
const NOINDEX_ROUTES = new Set([
  'login',
  'register',
  'search',
  'bookmarks',
  'settings',
  'my-quran',
  'reading-goal',
  'feedback',
]);

function isNoindexRoute(pathname: string): boolean {
  const segments = pathname.split('/').filter(Boolean);
  if (isUrlPrefixLocale(segments[0])) segments.shift();
  return segments.length === 1 && NOINDEX_ROUTES.has(segments[0]);
}

function isCacheablePublicPage(pathname: string): boolean {
  const segments = pathname.split('/').filter(Boolean);
  const root = isUrlPrefixLocale(segments[0]) ? segments[1] : segments[0];
  // Search result pages are high-cardinality and intentionally noindex; cache
  // the durable public content, not arbitrary queries.
  return !PRIVATE_ROUTE_ROOTS.has(root || '') && root !== 'search';
}

function canonicalOriginRedirect(request: NextRequest, pathname: string): NextResponse {
  const search = request.nextUrl.search || '';
  return NextResponse.redirect(`https://${CANONICAL_HOST}${pathname}${search}`, 301);
}

function redirectPath(request: NextRequest, targetPathname: string): NextResponse {
  const search = request.nextUrl.search || '';
  return NextResponse.redirect(new URL(`${targetPathname}${search}`, request.nextUrl.origin), 301);
}

function resolveNumericRedirect(pathname: string): string | null {
  if (pathname === '/surah' || pathname === '/surah/') {
    return '/surahs';
  }

  const localeMatch = /^\/([a-z]{2})(\/.*)$/.exec(pathname);
  const hasLocale = !!localeMatch && isUrlPrefixLocale(localeMatch[1]);
  const localePrefix = hasLocale ? `/${localeMatch![1]}` : '';
  const rest = hasLocale ? localeMatch![2] : pathname;

  // /surah/{n}, /surah/{n}-{slug}, or /surah/{n}/{ayah} (including zero-padded)
  const surahMatch = /^\/surah\/(\d+)(?:-[a-z0-9-]+)?(?:\/(\d+))?$/i.exec(rest);
  if (surahMatch) {
    const surahNum = Number(surahMatch[1]);
    if (Number.isInteger(surahNum) && surahNum >= 1 && surahNum <= 114) {
      if (surahMatch[2] !== undefined) {
        const ayahNum = parseAyahNumber(surahMatch[2], surahNum);
        if (ayahNum) return `${localePrefix}${getAyahPath(surahNum, ayahNum)}`;
      } else {
        return `${localePrefix}${getSurahPath(surahNum)}`;
      }
    }
    return null;
  }

  // /{n} or /{n}/{ayah} (including zero-padded)
  const numericMatch = /^\/(\d+)(?:\/(\d+))?$/.exec(rest);
  if (numericMatch) {
    const surahNum = Number(numericMatch[1]);
    if (Number.isInteger(surahNum) && surahNum >= 1 && surahNum <= 114) {
      if (numericMatch[2] !== undefined) {
        const ayahNum = parseAyahNumber(numericMatch[2], surahNum);
        if (ayahNum) return `${localePrefix}${getAyahPath(surahNum, ayahNum)}`;
      } else {
        return `${localePrefix}${getSurahPath(surahNum)}`;
      }
    }
  }

  return null;
}

/**
 * Sections that only exist as English routes. Under a locale prefix they are
 * served by rewriting onto the English route; the locale travels in
 * `x-qp-locale` so the page renders its interface in that language.
 */
const SHARED_SECTIONS = new Set([
  'surahs',
  'surah',
  'juz',
  'bookmarks',
  'settings',
  'profile',
  'my-quran',
  'donate',
  'sources',
  'privacy',
  'terms',
  'reciters',
  'feedback',
  'articles',
  // Tools are English-only content; /ur/tools etc. render the English page (canonical stays English).
  'tools',
  'hifz',
  'tajweed',
  'learning-plans',
  'quran-in-year',
  'quran-english-translation',
  'quran-urdu-translation',
  'quran-pashto-translation',
  'quran-persian-translation',
  'quran-transliteration',
  'reading-goal',
  'login',
  'register',
  'forgot-password',
  'reset-password',
]);

/** Routes `app/ur`, `app/ps` and `app/fa` build themselves. */
function hasDedicatedRoute(locale: AppLocale, rest: string): boolean {
  if (!(DEDICATED_ROUTE_LOCALES as readonly string[]).includes(locale)) return false;
  const first = rest.split('/').filter(Boolean)[0];
  if (!first) return true; // locale home
  const segments = rest.split('/').filter(Boolean);
  // Urdu has its own juz pages but no juz index; the index renders the shared route.
  if (locale === 'ur' && first === 'juz') return segments.length > 1;
  // Topic collections are hand-built only for TOPIC_LOCALES; other languages get the shared page.
  if (segments.length === 1 && getTopic(first) && !(TOPIC_LOCALES as readonly string[]).includes(locale)) return false;
  return !SHARED_SECTIONS.has(first);
}

/** English route to render for a localized URL, or null when a dedicated route exists. */
function localizedRewriteTarget(locale: AppLocale, pathname: string): string | null {
  const rest = pathname.slice(locale.length + 1) || '/';
  if (hasDedicatedRoute(locale, rest)) return null;
  const first = rest.split('/').filter(Boolean)[0];
  if (first === 'admin' || first === 'api' || (first && isUrlPrefixLocale(first))) return null;
  return rest;
}

/** Keeps the readable signed-in flag in step with the HttpOnly session cookies. */
function syncSessionHint(request: NextRequest, response: NextResponse) {
  const signedIn = SESSION_COOKIES.some((name) => request.cookies.has(name));
  if (signedIn === request.cookies.has(SESSION_HINT_COOKIE)) return;
  if (signedIn) {
    response.cookies.set(SESSION_HINT_COOKIE, '1', {
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30,
    });
  } else {
    response.cookies.delete(SESSION_HINT_COOKIE);
  }
  // A response that sets a per-visitor cookie must not be reused for anyone else.
  response.headers.set('Cache-Control', 'private, no-store');
}

export function proxy(request: NextRequest) {
  if (request.method === 'POST') {
    const actionId = request.headers.get('next-action');
    if (actionId && actionId.length < MIN_SERVER_ACTION_ID_LENGTH) {
      return new NextResponse(null, { status: 400 });
    }
  }

  const { pathname } = request.nextUrl;

  if (request.method === 'GET' || request.method === 'HEAD') {
    // 1. Single-hop canonical host + HTTPS enforcement (www → apex, http → https).
    const rawHost = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
      .split(',')[0]
      .trim()
      .toLowerCase()
      .replace(/:\d+$/, '');
    const proto = (request.headers.get('x-forwarded-proto') || request.nextUrl.protocol.replace(/:$/, ''))
      .split(',')[0]
      .trim()
      .toLowerCase();

    const canonicalTargetPath = resolveNumericRedirect(pathname) ?? pathname;
    if (rawHost === WWW_HOST || (rawHost === CANONICAL_HOST && proto === 'http')) {
      return canonicalOriginRedirect(request, canonicalTargetPath);
    }

    // 2. Numeric and legacy /surah/{n}, /{n}, /{n}/{ayah}, /surah/{n}/{ayah} → canonical slug (301).
    if (canonicalTargetPath !== pathname) {
      return redirectPath(request, canonicalTargetPath);
    }
  }

  const firstSeg = pathname.split('/').filter(Boolean)[0];
  const routeLocale: AppLocale = isUrlPrefixLocale(firstSeg) ? firstSeg : 'en';
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-qp-locale', routeLocale);

  const rewriteTarget = routeLocale === 'en' ? null : localizedRewriteTarget(routeLocale, pathname);
  const response = rewriteTarget
    ? NextResponse.rewrite(new URL(`${rewriteTarget}${request.nextUrl.search}`, request.url), {
        request: { headers: requestHeaders },
      })
    : NextResponse.next({
        request: { headers: requestHeaders },
      });

  // Rewrites are interface-only translations of an English page: keep them out of the
  // index until each locale has its own metadata, hreflang and sitemap entries.
  if (rewriteTarget || isNoindexRoute(pathname)) {
    response.headers.set('X-Robots-Tag', 'noindex, follow');
  }

  if ((request.method === 'GET' || request.method === 'HEAD') && isCacheablePublicPage(pathname)) {
    response.headers.set(
      'Cache-Control',
      'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    );
  }

  syncSessionHint(request, response);

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|manifest\\.webmanifest|sw\\.js|offline\\.html|robots\\.txt|sitemap\\.xml|sitemaps/|api/).*)',
  ],
};
