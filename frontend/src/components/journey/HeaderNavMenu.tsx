'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { localizeHref } from '@/lib/i18n/localize-href';
import { useT } from '@/lib/i18n';
import { useUi } from '@/components/i18n/LocaleProvider';
import { URL_PREFIX_LOCALES } from '@/lib/i18n/app-locales';
import { cn } from '@/lib/utils';

type Item = { href: string; label: string };
type Entry = { id: string; label: string; href?: string; items?: Item[]; match: string[] };

const PREFIX_RE = new RegExp(`^/(${URL_PREFIX_LOCALES.join('|')})(?=/|$)`);

/**
 * Centre navigation: Read Quran / Listen / Memorize / Learn / Explore / Articles.
 * Grouped entries open a keyboard-accessible dropdown (Radix: arrow keys, Esc,
 * focus return); every item is a real link to an existing route.
 */
export function HeaderNavMenu() {
  const ui = useUi();
  const j = ui.journey;
  const { t, locale } = useT();
  const router = useRouter();
  const pathname = (usePathname() || '/').replace(PREFIX_RE, '') || '/';

  const entries: Entry[] = [
    {
      id: 'read',
      label: j.menuRead,
      match: ['/surahs', '/surah', '/juz', '/quran-in-year', '/quran-english', '/quran-urdu', '/quran-pashto', '/quran-persian', '/quran-transliteration'],
      items: [
        { href: '/surahs', label: j.menuAllSurahs },
        { href: '/juz', label: j.menuJuz },
        { href: '/quran-in-year', label: j.menuQuranInYear },
        { href: '/quran-english-translation', label: j.menuEnglish },
        { href: '/quran-urdu-translation', label: j.menuUrdu },
        { href: '/quran-pashto-translation', label: j.menuPashto },
        { href: '/quran-persian-translation', label: j.menuPersian },
        { href: '/quran-transliteration', label: j.menuTransliteration },
      ],
    },
    { id: 'listen', label: j.menuListen, href: '/reciters', match: ['/reciters'] },
    {
      id: 'memorize',
      label: j.menuMemorize,
      match: ['/hifz', '/manzil'],
      items: [
        { href: '/hifz', label: j.menuHifz },
        { href: '/manzil', label: j.menuManzil },
      ],
    },
    {
      id: 'learn',
      label: j.menuLearn,
      match: ['/learning-plans', '/tajweed', '/reading-goal', '/tools'],
      items: [
        { href: '/learning-plans', label: j.menuLearningPlans },
        { href: '/tajweed', label: j.menuTajweed },
        { href: '/reading-goal', label: j.menuReadingGoal },
        { href: '/tools', label: ui.tools.menuLabel },
      ],
    },
    {
      id: 'explore',
      label: j.menuExplore,
      match: ['/4-quls', '/surahs-to-read-on-friday', '/surahs-before-sleeping', '/short-surahs-for-prayer', '/search'],
      items: [
        { href: '/4-quls', label: '4 Quls' },
        { href: '/surahs-to-read-on-friday', label: 'Surahs to read on Friday' },
        { href: '/surahs-before-sleeping', label: 'Surahs before sleeping' },
        { href: '/short-surahs-for-prayer', label: 'Short surahs for prayer' },
        { href: '/search', label: t('search') },
      ],
    },
    { id: 'articles', label: j.menuArticles, href: '/articles', match: ['/articles'] },
  ];

  const isActive = (e: Entry) => e.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
  const trigger =
    'inline-flex min-h-10 items-center gap-1 whitespace-nowrap rounded-md px-3 text-sm font-semibold transition focus-visible:outline-2';

  return (
    <nav aria-label={ui.chrome.primaryNav} className="hidden items-center gap-0.5 xl:flex">
      {entries.map((e) =>
        e.items ? (
          <DropdownMenu.Root key={e.id} modal={false}>
            <DropdownMenu.Trigger
              className={cn(
                trigger,
                'data-[state=open]:bg-surface-3',
                isActive(e) ? 'text-[var(--accent)]' : 'text-ink-2 hover:bg-surface-3 hover:text-ink',
              )}
            >
              <span className={cn(isActive(e) && 'border-b-2 border-[rgb(var(--c-gold))] pb-0.5')}>{e.label}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="start"
                sideOffset={8}
                className="qp-journey z-[80] min-w-56 rounded-lg border border-line bg-surface-raised p-1.5 text-ink shadow-md"
              >
                {e.items.map((it) => (
                  <DropdownMenu.Item
                    key={it.href}
                    onSelect={() => router.push(localizeHref(locale, it.href))}
                    className="flex min-h-10 cursor-pointer items-center rounded-md px-3 text-sm font-medium text-ink-2 outline-none data-[highlighted]:bg-surface-3 data-[highlighted]:text-[var(--accent)]"
                  >
                    {it.label}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        ) : (
          <Link
            key={e.id}
            href={e.href!}
            aria-current={isActive(e) ? 'page' : undefined}
            className={cn(trigger, isActive(e) ? 'text-[var(--accent)]' : 'text-ink-2 hover:bg-surface-3 hover:text-ink')}
          >
            <span className={cn(isActive(e) && 'border-b-2 border-[rgb(var(--c-gold))] pb-0.5')}>{e.label}</span>
          </Link>
        ),
      )}
    </nav>
  );
}
