'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, History, LayoutDashboard, LayoutTemplate, PenSquare, Settings, Users, Workflow } from 'lucide-react';
import { cn } from '@/lib/utils';

const VIEWS = [
  { href: '/admin/email', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/email/compose', label: 'Compose Email', icon: PenSquare },
  { href: '/admin/email/templates', label: 'Templates', icon: LayoutTemplate },
  { href: '/admin/email/audience', label: 'Audience', icon: Users },
  { href: '/admin/email/history', label: 'Email History', icon: History },
  { href: '/admin/email/automations', label: 'Automations', icon: Workflow },
  { href: '/admin/email/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/email/settings', label: 'Email Settings', icon: Settings },
];

export function EmailStudioLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);
  // On narrow screens the tabs scroll sideways; keep the current one in view.
  useEffect(() => {
    const bar = nav.current;
    const tab = bar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (bar && tab) bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
  }, [pathname]);
  return (
    <>
      <nav ref={nav} aria-label="Email Studio" className="relative -mx-4 mb-5 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
        <ul className="flex min-w-max gap-1">
          {VIEWS.map(({ href, label, icon: Icon }) => {
            const active = href === '/admin/email' ? pathname === href : pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex h-10 items-center gap-1.5 border-b-2 px-2.5 text-[13px] font-medium',
                    active ? 'border-[rgb(var(--ad-green))] text-ink' : 'border-transparent text-ink-3 hover:text-ink',
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {children}
    </>
  );
}

export function EmailStudioHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold leading-tight tracking-tight text-ink">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-ink-3">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
