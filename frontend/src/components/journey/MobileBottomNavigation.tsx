'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from '@/components/i18n/LocaleLink';
import { usePathname } from 'next/navigation';
import { BookOpen, GraduationCap, Headphones, Home, Menu } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { URL_PREFIX_LOCALES } from '@/lib/i18n/app-locales';
import { cn } from '@/lib/utils';

const NavigationDrawer = dynamic(() => import('@/components/homepage/NavigationDrawer').then((m) => m.NavigationDrawer), { ssr: false });
const LanguagePanel = dynamic(() => import('@/components/LanguagePanel').then((m) => m.LanguagePanel), { ssr: false });

const PREFIX_RE = new RegExp(`^/(${URL_PREFIX_LOCALES.join('|')})(?=/|$)`);

/**
 * Five-tab bottom navigation for phones, deep forest green with a highlight behind the
 * active tab's icon and label. Safe-area aware. Publishes its height as --qp-bottom-nav so the
 * mini-player and floating buttons sit above it.
 */
export function MobileBottomNavigation() {
  const j = useUi().journey;
  const pathname = usePathname() || '/';
  const path = pathname.replace(PREFIX_RE, '') || '/';
  const ref = useRef<HTMLElement | null>(null);
  const moreRef = useRef<HTMLButtonElement | null>(null);
  const [menu, setMenu] = useState<'closed' | 'open'>('closed');
  const [menuUsed, setMenuUsed] = useState(false);
  const [language, setLanguage] = useState(false);
  const more = useUi().homeV3.more;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const publish = () => {
      const visible = getComputedStyle(el).display !== 'none';
      root.style.setProperty('--qp-bottom-nav', visible ? `${el.offsetHeight}px` : '0px');
      root.style.setProperty('--qp-player-safe', visible ? '0px' : 'env(safe-area-inset-bottom,0px)');
    };
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(el);
    window.addEventListener('resize', publish);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', publish);
      root.style.removeProperty('--qp-bottom-nav');
      root.style.removeProperty('--qp-player-safe');
    };
  }, []);

  const items = [
    { id: 'home', href: '/', label: j.navHome, icon: Home, active: path === '/' },
    { id: 'quran', href: '/surahs', label: j.navQuran, icon: BookOpen, active: /^\/(surahs|surah|juz)(\/|$)/.test(path) },
    { id: 'listen', href: '/reciters', label: j.navListen, icon: Headphones, active: path.startsWith('/reciters') },
    { id: 'learn', href: '/learning-plans', label: j.navLearn, icon: GraduationCap, active: /^\/(learning-plans|tajweed|hifz)(\/|$)/.test(path) },
  ];

  return (
    <>
    <nav
      ref={ref}
      aria-label={j.mobileNavAria}
      className="qp-bottom-nav qp-journey fixed inset-x-0 bottom-0 z-[70] border-t border-[rgb(var(--qp-gold-muted))]/25 bg-[rgb(var(--qp-forest))] pb-[env(safe-area-inset-bottom,0px)] text-[#F8F5EE] lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {items.map((it) => (
          <li key={it.id}>
            <Link
              href={it.href}
              aria-current={it.active ? 'page' : undefined}
              className={cn(
                'relative flex min-h-[56px] flex-col items-center justify-end gap-0.5 pb-1.5 text-xs font-medium transition-colors',
                it.active ? 'text-[#F8F5EE]' : 'text-[#F8F5EE]/70 hover:text-[#F8F5EE]',
              )}
            >
              {it.active ? (
                <span
                  aria-hidden
                  className="absolute inset-1 rounded-xl border border-[rgb(var(--qp-gold-muted))]/60 bg-white/10"
                />
              ) : null}
              <span className="relative flex h-7 items-center justify-center">
                <it.icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </span>
              <span className="relative max-w-full truncate px-1.5 pb-0.5">{it.label}</span>
            </Link>
          </li>
        ))}
        <li>
          <button
            ref={moreRef}
            type="button"
            onClick={() => { setMenuUsed(true); setMenu('open'); }}
            aria-haspopup="dialog"
            aria-expanded={menu === 'open'}
            className={cn(
              'flex min-h-[56px] w-full flex-col items-center justify-end gap-0.5 pb-1.5 text-xs font-medium',
              /^\/(my-quran|bookmarks|profile|settings)(\/|$)/.test(path) ? 'text-[#F8F5EE]' : 'text-[#F8F5EE]/70',
            )}
          >
            <span className="flex h-7 items-center justify-center"><Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden /></span>
            <span className="max-w-full truncate px-1.5 pb-0.5">{more}</span>
          </button>
        </li>
      </ul>
    </nav>
    {menuUsed ? (
      <NavigationDrawer
        open={menu === 'open'}
        onOpenChange={(o) => setMenu(o ? 'open' : 'closed')}
        onLanguageOpen={() => { setMenu('closed'); window.setTimeout(() => setLanguage(true), 150); }}
        returnFocus={() => moreRef.current?.focus()}
      />
    ) : null}
    {language ? <LanguagePanel open={language} onOpenChange={setLanguage} /> : null}
    </>
  );
}
