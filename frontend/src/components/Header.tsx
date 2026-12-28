'use client';

import { localizeHref } from '@/lib/i18n/localize-href';
import Link from '@/components/i18n/LocaleLink';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Globe, Menu, Search, BookOpen, Headphones, GraduationCap, LayoutGrid, Newspaper } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import { SiteLogo } from '@/components/SiteLogo';
import { LANGUAGES } from '@/lib/i18n/languages';
import { loginHref } from '@/lib/auth-redirect';
import { useT } from '@/lib/i18n';
import { journeyFontVars } from '@/components/journey/fonts';
import { isQuranReaderPath } from '@/lib/reader-path';
import { useUi } from '@/components/i18n/LocaleProvider';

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
const NavigationDrawer = dynamic(
  () => import('@/components/homepage/NavigationDrawer').then((m) => m.NavigationDrawer),
  { ssr: false },
);
const HeaderThemeIcon = dynamic(
  () => import('@/components/ThemeToggle').then((m) => m.ThemeToggle),
  { ssr: false, loading: () => <span className="block h-11 w-11" aria-hidden /> },
);

/** One header for the whole site. `home` only forces it to stay sticky on reader routes. */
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
  const [accountOpen, setAccountOpen] = useState(false);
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
    if (!accountOpen) return;
    const onClickOutside = () => {
      setAccountOpen(false);
    };
    window.addEventListener('click', onClickOutside);
    return () => window.removeEventListener('click', onClickOutside);
  }, [accountOpen]);

  useEffect(() => {
    setOpen(false);
    setNavigateOpen(false);
    setLanguageOpen(false);
    setSearchOpen(false);
    setAccountOpen(false);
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

  const accountControl = (
    <>
            {!authLoading && !isAuthenticated && (
              <button
                type="button"
                onClick={() => router.push(loginHref(pathname))}
                className="inline-flex h-11 items-center justify-center whitespace-nowrap rounded-full border border-[var(--accent)] px-3 text-sm font-medium text-[var(--accent)] transition hover:bg-surface-3 sm:px-4"
              >
                {t('signIn')}
              </button>
            )}
            {!authLoading && isAuthenticated && (
              <div className="relative">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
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
    { href: '/surahs', icon: BookOpen, label: ui.journey.navQuran },
    { href: '/reciters', icon: Headphones, label: ui.journey.navListen },
    { href: '/learning-plans', icon: GraduationCap, label: ui.journey.navLearn },
    { href: '/tools', icon: LayoutGrid, label: ui.homeV2.tools },
    { href: '/articles', icon: Newspaper, label: ui.journey.menuArticles },
  ];

  // The header carries its own token scope, so it looks the same on pages that
  // are not wrapped in `.qp-home`. Juz and ayah pages have their own sticky bar.
  const sticky = home || !isQuranReaderPath(pathname);
  const header = (
    <header
      className={cn(
        'qp-journey qp-home z-50 w-full border-b border-line bg-[var(--header-bg)]',
        journeyFontVars,
        sticky ? 'sticky top-0' : 'relative',
      )}
    >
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
                {home ? <item.icon className="me-1.5 h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden /> : null}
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
      {header}

      {mountedDrawers.navigate && (
        <NavigateQuranDrawer open={navigateOpen} onOpenChange={setNavigateOpen} />
      )}
      {mountedDrawers.language && (
        <LanguagePanel open={languageOpen} onOpenChange={setLanguageOpen} />
      )}
      {mountedDrawers.search && (
        <SearchDrawer open={searchOpen} onOpenChange={setSearchOpen} />
      )}
      {mountedDrawers.nav && (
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
    </>
  );
}

