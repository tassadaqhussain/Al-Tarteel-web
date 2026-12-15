'use client';

import { BookOpen, Calculator, GraduationCap, Headphones } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { cn } from '@/lib/utils';

export function QuickActions({ className }: { className?: string }) {
  const ui = useUi();
  const h = ui.homeV2;
  const items = [
    { href: '/surahs', icon: BookOpen, title: h.read, sub: h.readSub },
    { href: '/reciters', icon: Headphones, title: ui.journey.navListen, sub: h.listenSub },
    { href: '/learning-plans', icon: GraduationCap, title: ui.journey.navLearn, sub: h.learnSub },
    { href: '/tools', icon: Calculator, title: h.tools, sub: h.toolsSub },
  ];
  return (
    <nav aria-label={h.quickActions} className={cn('qp-panel overflow-hidden', className)}>
      <ul className="grid h-full grid-cols-4 divide-x divide-line rtl:divide-x-reverse">
        {items.map((it) => (
          <li key={it.href} className="min-w-0">
            <Link href={it.href} className="qp-row flex h-full min-h-28 flex-col items-center justify-center px-1.5 py-3 text-center">
              <it.icon className="h-7 w-7 text-[rgb(var(--qp-teal))]" strokeWidth={1.5} aria-hidden />
              <span className="qp-heading mt-2 text-sm font-semibold">{it.title}</span>
              <span className="line-clamp-2 text-xs leading-snug text-ink-muted">{it.sub}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
