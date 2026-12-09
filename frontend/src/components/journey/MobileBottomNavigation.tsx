'use client';

import { useEffect, useRef } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { usePathname } from 'next/navigation';
import { BookOpen, GraduationCap, Headphones, Home, UserRound } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { URL_PREFIX_LOCALES } from '@/lib/i18n/app-locales';
import { ARCH_PATH } from './IslamicPattern';
import { cn } from '@/lib/utils';

const PREFIX_RE = new RegExp(`^/(${URL_PREFIX_LOCALES.join('|')})(?=/|$)`);

/**
 * Five-tab bottom navigation for phones, deep forest green with an arch behind the
 * active tab. Safe-area aware. Publishes its height as --qp-bottom-nav so the
 * mini-player and floating buttons sit above it.
 */
export function MobileBottomNavigation() {
  const j = useUi().journey;
  const pathname = usePathname() || '/';
  const path = pathname.replace(PREFIX_RE, '') || '/';
  const ref = useRef<HTMLElement | null>(null);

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
    { id: 'my', href: '/my-quran', label: j.navMyQuran, icon: UserRound, active: /^\/(my-quran|bookmarks|profile)(\/|$)/.test(path) },
  ];

  return (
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
                'relative flex min-h-[56px] flex-col items-center justify-end gap-0.5 pb-1.5 text-[11px] font-medium transition-colors',
                it.active ? 'text-[#F8F5EE]' : 'text-[#F8F5EE]/70 hover:text-[#F8F5EE]',
              )}
            >
              <span className="relative flex h-8 w-9 items-center justify-center">
                {it.active ? (
                  <svg viewBox="0 0 100 120" className="absolute inset-0 h-full w-full" aria-hidden focusable="false">
                    <path d={ARCH_PATH} fill="rgb(255 255 255 / 0.1)" stroke="rgb(var(--qp-gold-muted))" strokeWidth="5" />
                  </svg>
                ) : null}
                <it.icon className="relative h-5 w-5" strokeWidth={1.75} aria-hidden />
              </span>
              <span>{it.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
