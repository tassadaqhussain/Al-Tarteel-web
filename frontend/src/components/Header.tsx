'use client';

import { localizeHref } from '@/lib/i18n/localize-href';
import Link from '@/components/i18n/LocaleLink';
import { usePathname, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Globe,
  Menu,
  Search,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { useSettingsStore } from '@/stores/settingsStore';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import { POPULAR_SURAHS, getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { SiteLogo } from '@/components/SiteLogo';
import { LANGUAGES } from '@/lib/i18n/languages';
import { VoiceSearchButton } from '@/components/VoiceSearchButton';
import { loginHref } from '@/lib/auth-redirect';
import { useT } from '@/lib/i18n';
import { CHROME_SHELL } from '@/components/layout/MainContainer';
import { HeaderNavMenu } from '@/components/journey/HeaderNavMenu';
import { isQuranReaderPath } from '@/lib/reader-path';
import { useUi } from '@/components/i18n/LocaleProvider';
import { isPrefixedLocale, localePath } from '@/lib/i18n/content-locales';

const AgeModeSelector = dynamic(
  () => import('@/components/AgeModeSelector').then((m) => m.AgeModeSelector),
  { ssr: false },
);
const ThemeToggle = dynamic(
  () => import('@/components/ThemeToggle').then((m) => m.ThemeToggle),
  { ssr: false },
);
const NavigateQuranDrawer = dynamic(
  () => import('@/components/home/NavigateQuranDrawer').then((m) => m.NavigateQuranDrawer),
  { ssr: false },
);
const LanguagePanel = dynamic(
  () => import('@/components/LanguagePanel').then((m) => m.LanguagePanel),
  { ssr: false },
);
const SearchDrawer = dynamic(
  () => import('@/components/SearchDrawer').then((m) => m.SearchDrawer),
  { ssr: false },
);
const MobileNav = dynamic(
  () => import('@/components/MobileNav').then((m) => m.MobileNav),
  { ssr: false },
);
const NavigationDrawer = dynamic(
  () => import('@/components/homepage/NavigationDrawer').then((m) => m.NavigationDrawer),
  { ssr: false },
);
const HeaderThemeIcon = dynamic(
  () => import('@/components/ThemeToggle').then((m) => m.ThemeToggle),
  { ssr: false, loading: () => <span className="block h-11 w-11" aria-hidden /> },
);

type SpeechRecognitionCtor = new () => {
  lang: string;
  start: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
};

/** `home` is the compact homepage header; other routes keep the default one. */
export function Header({ variant = 'default' }: { variant?: 'default' | 'home' } = {}) {
  const home = variant === 'home';
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const pathname = usePathname();
  // The search page has its own search box; a second one in the header only confuses.
  const onSearchPage = /^(\/[a-z]{2})?\/search\/?$/.test(pathname || '');
  const router = useRouter();
  const { t, locale } = useT();
  const ui = useUi();
  const homeHref = localizeHref(locale, '/');
  const searchHref = (query?: string) => {
    const path = query ? `/search?q=${encodeURIComponent(query)}` : '/search';
    return localizeHref(locale, path);
  };
  const [open, setOpen] = useState(false);
  const [navigateOpen, setNavigateOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mountedDrawers, setMountedDrawers] = useState({
    nav: false,
    navigate: false,
    language: false,
    search: false,
  });
  useEffect(() => {
    if (open || navigateOpen || languageOpen || searchOpen) {
      setMountedDrawers((prev) => ({
        nav: prev.nav || open,
        navigate: prev.navigate || navigateOpen,
        language: prev.language || languageOpen,
        search: prev.search || searchOpen,
      }));
    }
  }, [open, navigateOpen, languageOpen, searchOpen]);
  const [popularOpen, setPopularOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [ageOpen, setAgeOpen] = useState(false);
  const displayButtonRef = useRef<HTMLButtonElement | null>(null);
  const displayMenuRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState('');
  const lastRead = useSettingsStore((s) => s.lastRead);
  const fontSize = useSettingsStore((s) => s.fontSize);
  const setFontSize = useSettingsStore((s) => s.setFontSize);
  const languageLabel = LANGUAGES.find((l) => l.code === locale)?.label ?? 'English';
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authLoading = useAuthStore((s) => s.isLoading);
  const logout = useAuthStore((s) => s.logout);
  const initials = (user?.name || user?.email || 'U')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    if (!accountOpen && !ageOpen) return;
    const onClickOutside = () => {
      setAccountOpen(false);
      setAgeOpen(false);
    };
    window.addEventListener('click', onClickOutside);
    return () => window.removeEventListener('click', onClickOutside);
  }, [accountOpen, ageOpen]);

  useEffect(() => {
    if (!ageOpen) return;
    const menu = displayMenuRef.current;
    const focusables = menu
      ? Array.from(
          menu.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        )
      : [];
    focusables[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setAgeOpen(false);
        displayButtonRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ageOpen]);

  useEffect(() => {
    setOpen(false);
    setPopularOpen(false);
    setNavigateOpen(false);
    setLanguageOpen(false);
    setSearchOpen(false);
    setAccountOpen(false);
    setAgeOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setNavigateOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isHome = (pathname || '/').replace(/^\/[a-z]{2}(?=\/|$)/, '') === '' || pathname === '/';

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      router.push(searchHref());
      return;
    }
    router.push(searchHref(q));
  };

  const startVoiceSearch = () => {
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      router.push(searchHref());
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript?.trim();
      if (spoken) {
        setQuery(spoken);
        router.push(searchHref(spoken));
      }
    };
    recognition.start();
  };

  const accountControl = (
    <>
            {!authLoading && !isAuthenticated && (
              <button
                type="button"
                onClick={() => router.push(loginHref(pathname))}
                className={`${home ? 'inline-flex h-11 whitespace-nowrap rounded-full border border-[var(--accent)] px-3 font-medium sm:px-4 text-[var(--accent)] hover:bg-surface-3' : 'hidden h-10 rounded-md border border-emerald-900/30 bg-surface px-4 font-bold text-brand hover:bg-emerald-900 hover:text-white sm:inline-flex'} items-center justify-center text-sm transition`}
              >
                {t('signIn')}
              </button>
            )}
            {!authLoading && isAuthenticated && (
              <div className={cn('relative', !home && 'hidden sm:block')}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAgeOpen(false);
                    setAccountOpen((v) => !v);
                  }}
                  className="flex h-10 items-center gap-2 rounded-md border border-line bg-surface px-1.5 pr-2.5 text-sm font-semibold text-ink transition hover:border-[var(--accent)]"
                  aria-label={t('accountMenu')}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-brand-contrast">
                    {initials}
                  </span>
                  <span className="hidden max-w-[6rem] truncate xl:inline">{user?.name || t('account')}</span>
                </button>
                {accountOpen && (
                  <div
                    className="end-0 absolute z-50 mt-2 w-56 rounded-2xl border border-line bg-surface p-2 shadow-xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link
                      href="/feedback"
                      className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-surface-2"
                      onClick={() => setAccountOpen(false)}
                    >
                      {t('feedback')}
                    </Link>
                    <Link
                      href="/my-quran"
                      className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-surface-2"
                      onClick={() => setAccountOpen(false)}
                    >
                      {t('myQuran')}
                    </Link>
                    <Link
                      href="/bookmarks"
                      className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-surface-2"
                      onClick={() => setAccountOpen(false)}
                    >
                      {t('bookmarks')}
                    </Link>
                    <Link
                      href="/profile"
                      className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-surface-2"
                      onClick={() => setAccountOpen(false)}
                    >
                      {t('profileAndSettings')}
                    </Link>
                    {user?.isAdmin && (
                      <Link
                        href="/admin"
                        className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-surface-2"
                        onClick={() => setAccountOpen(false)}
                      >
                        {ui.chrome.admin}
                      </Link>
                    )}
                    <button
                      type="button"
                      className="block w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-danger hover:bg-danger-surface"
                      onClick={async () => {
                        setAccountOpen(false);
                        await logout();
                        router.push('/');
                      }}
                    >
                      {t('logOut')}
                    </button>
                  </div>
                )}
              </div>
            )}
            {authLoading && (
              <div className="hidden h-9 w-20 animate-pulse rounded-md bg-surface-3 sm:block" aria-hidden />
            )}
    </>
  );

  const iconButton = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-2 transition hover:bg-surface-3';
  const homeNav = [
    { href: '/surahs', label: ui.journey.navQuran },
    { href: '/reciters', label: ui.journey.navListen },
    { href: '/learning-plans', label: ui.journey.navLearn },
    { href: '/tools', label: ui.homeV2.tools },
    { href: '/articles', label: ui.journey.menuArticles },
  ];

  const homeHeader = (
    <header className="sticky top-0 z-50 w-full border-b border-line bg-[var(--header-bg)]">
      <div className="qp-shell flex h-16 items-center gap-2 lg:grid lg:h-[68px] lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setOpen(true)}
            className={cn(iconButton, '-ms-2')}
            aria-label={t('openMenu')}
            aria-haspopup="dialog"
            aria-expanded={open}
          >
            <Menu className="h-6 w-6" strokeWidth={1.75} aria-hidden />
          </button>
          <Link href={homeHref} className="qp-heading flex min-h-11 min-w-0 items-center gap-1.5 font-serif text-[1.0625rem] font-bold sm:gap-2 sm:text-[1.375rem]">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg dark:bg-white sm:h-10 sm:w-10">
              <SiteLogo size={40} className="h-8 w-8 sm:h-9 sm:w-9" priority alt="" />
            </span>
            <span className="truncate max-[359px]:sr-only">QuranPilot</span>
          </Link>
        </div>

        <nav aria-label={ui.chrome.primaryNav} className="hidden items-center gap-1 lg:flex">
          {homeNav.map((item) => {
            const current =
              item.href === '/surahs'
                ? isQuranReaderPath(pathname) || pathname.endsWith('/surahs')
                : pathname.endsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center whitespace-nowrap border-b-2 px-3 text-base font-medium transition hover:text-[var(--accent)] xl:px-4',
                  current ? 'border-[rgb(var(--qp-brand))] text-[rgb(var(--qp-brand))]' : 'border-transparent text-ink',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center justify-end gap-0.5 sm:gap-1.5">
          {!onSearchPage && (
            <button type="button" onClick={() => setSearchOpen(true)} className={iconButton} aria-label={t('search')}>
              <Search className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </button>
          )}
          <button
            type="button"
            onClick={() => setLanguageOpen(true)}
            className="hidden h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2.5 text-ink-2 transition hover:bg-surface-3 sm:inline-flex"
            aria-label={`${t('language')}: ${languageLabel}`}
          >
            <Globe className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            <span className="hidden max-w-[5.5rem] truncate text-sm font-medium xl:inline">{languageLabel}</span>
          </button>
          <span className="hidden sm:block">
            <HeaderThemeIcon className="h-11 w-11 border-0 bg-transparent" />
          </span>
          {accountControl}
        </div>
      </div>
    </header>
  );

  return (
    <>
      {home ? homeHeader : (
      <header className={cn(
        'w-full border-b border-line bg-[var(--header-bg)] shadow-sm backdrop-blur-xl',
        'dark:shadow-none',
        // On reader routes the surah/juz sub-bar is sticky (z-40); keep site header
        // in normal flow with z-50 so its dropdowns layer above the sub-bar.
        pathname && isQuranReaderPath(pathname) ? 'relative z-50' : 'sticky top-0 z-50'
      )}>
        <div
          className={cn(
            CHROME_SHELL,
            'flex h-16 items-center justify-between gap-3',
            // Homepage design system: 1440px max width, 32–48px desktop padding.
            isHome && 'sm:px-8 lg:px-12',
          )}
        >
          <div className="flex min-w-0 items-center gap-5 xl:gap-7">
            <Link
              href={homeHref}
              className="flex shrink-0 items-center gap-2.5 font-serif text-[1.25rem] font-bold tracking-tight text-ink sm:text-[1.5rem]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-900/15 bg-brand-gold/10 shadow-sm">
                <SiteLogo size={30} className="h-7 w-7" priority alt="QuranPilot" />
              </span>
              <span className="truncate">QuranPilot</span>
            </Link>

            <HeaderNavMenu />
          </div>

          {!onSearchPage && (
            <form
              onSubmit={onSearch}
              className="hidden h-10 max-w-xs flex-1 items-center gap-1.5 rounded-md border border-line bg-surface-2 pl-3 pr-1.5 transition focus-within:border-[var(--accent)] focus-within:bg-surface md:flex xl:hidden 2xl:flex"
              role="search"
            >
              <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('search')}
                aria-label={t('search')}
                className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
              />
              <VoiceSearchButton className="h-8 w-8 shrink-0" />
            </form>
          )}

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {/* Mobile search icon */}
            {!onSearchPage && (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex h-11 w-11 items-center justify-center rounded-full text-ink-2 transition hover:bg-surface-3 md:hidden xl:flex 2xl:hidden"
                aria-label={t('search')}
              >
                <Search className="h-5 w-5" strokeWidth={1.75} />
              </button>
            )}

            {/* Unified Display dropdown: Theme + Age/Look Style + Arabic font size */}
            <div className="relative">
              <button
                ref={displayButtonRef}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAccountOpen(false);
                  setAgeOpen((v) => !v);
                }}
                className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-2.5 text-ink-2 transition hover:bg-surface-3 sm:h-10 sm:border sm:border-line sm:bg-surface sm:px-3"
                aria-label={ui.chrome.displaySettings}
                aria-expanded={ageOpen}
                aria-haspopup="dialog"
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} />
                <span className="hidden text-xs font-semibold sm:inline">{t('actDisplay')}</span>
              </button>
              {ageOpen && (
                <div
                  ref={displayMenuRef}
                  role="dialog"
                  aria-label={ui.chrome.displaySettings}
                  className="end-0 absolute z-50 mt-2 w-72 rounded-2xl border border-line bg-surface p-3.5 shadow-xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="mb-3">
                    <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                      {t('theme')}
                    </p>
                    <ThemeToggle variant="labeled" />
                  </div>
                  <div className="mb-3 border-t border-line-subtle pt-3">
                    <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                      {t('selectAgeStyle')}
                    </p>
                    <AgeModeSelector variant="dropdown" onSelect={() => setAgeOpen(false)} />
                  </div>
                  <div className="border-t border-line-subtle pt-3">
                    <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                      {ui.chrome.arabicFontSize}
                    </p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(['sm', 'md', 'lg', 'xl'] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setFontSize(sz)}
                          className={cn(
                            'rounded-lg border py-1.5 text-xs font-semibold uppercase transition',
                            fontSize === sz
                              ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                              : 'border-line text-ink-2 hover:bg-surface-2',
                          )}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setLanguageOpen(true)}
              className="hidden h-10 items-center justify-center gap-1.5 rounded-md px-2.5 text-ink-2 transition hover:bg-surface-3 sm:inline-flex"
              aria-label={t('language')}
            >
              <Globe className="h-4 w-4" strokeWidth={1.75} />
              <span className="hidden max-w-[5.5rem] truncate text-xs font-semibold xl:inline">{languageLabel}</span>
            </button>

            {accountControl}

            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-2 transition hover:bg-surface-3 xl:hidden"
              aria-label={t('openMenu')}
            >
              <Menu className="h-6 w-6" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>
      )}

      {mountedDrawers.navigate && (
        <NavigateQuranDrawer open={navigateOpen} onOpenChange={setNavigateOpen} />
      )}
      {mountedDrawers.language && (
        <LanguagePanel open={languageOpen} onOpenChange={setLanguageOpen} />
      )}
      {mountedDrawers.search && (
        <SearchDrawer open={searchOpen} onOpenChange={setSearchOpen} />
      )}
      {mountedDrawers.nav && home && (
        <NavigationDrawer
          open={open}
          onOpenChange={setOpen}
          onLanguageOpen={() => {
            setOpen(false);
            window.setTimeout(() => setLanguageOpen(true), 150);
          }}
          returnFocus={() => menuButtonRef.current?.focus()}
        />
      )}
      {mountedDrawers.nav && !home && (
        <MobileNav
          open={open}
          onOpenChange={setOpen}
          onLanguageOpen={() => {
            setOpen(false);
            window.setTimeout(() => setLanguageOpen(true), 150);
          }}
          pathname={pathname}
          lastRead={lastRead}
          isActive={isActive}
        />
      )}
    </>
  );
}

