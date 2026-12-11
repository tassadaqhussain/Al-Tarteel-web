'use client';

import { useRouter } from 'next/navigation';
import { Globe, X } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { SiteLogo } from '@/components/SiteLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { AgeModeSelector } from '@/components/AgeModeSelector';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useT } from '@/lib/i18n';
import { loginHref, registerHref } from '@/lib/auth-redirect';
import { DONATE_ENABLED } from '@/lib/features';
import { LANGUAGES } from '@/lib/i18n/languages';
import { journeyFontVars } from '@/components/journey/fonts';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { cn } from '@/lib/utils';

/** Homepage navigation drawer: every module, grouped, plus display preferences. */
export function NavigationDrawer({
  open,
  onOpenChange,
  onLanguageOpen,
  returnFocus,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onLanguageOpen: () => void;
  returnFocus: () => void;
}) {
  const ui = useUi();
  const j = ui.journey;
  const { t, locale } = useT();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const logout = useAuthStore((s) => s.logout);
  const fontSize = useSettingsStore((s) => s.fontSize);
  const setFontSize = useSettingsStore((s) => s.setFontSize);
  const rtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';
  const close = () => onOpenChange(false);

  const groups: Array<{ title: string; links: Array<[string, string]> }> = [
    {
      title: j.menuRead,
      links: [
        ['/surahs', j.menuAllSurahs],
        ['/juz', j.menuJuz],
        ['/quran-in-year', j.menuQuranInYear],
        ['/quran-english-translation', j.menuEnglish],
        ['/quran-urdu-translation', j.menuUrdu],
        ['/quran-pashto-translation', j.menuPashto],
        ['/quran-persian-translation', j.menuPersian],
        ['/quran-transliteration', j.menuTransliteration],
        ['/search', t('search')],
      ],
    },
    {
      title: j.menuListen,
      links: [['/reciters', j.menuReciters]],
    },
    {
      title: j.menuLearn,
      links: [
        ['/learning-plans', j.menuLearningPlans],
        ['/tajweed', j.menuTajweed],
        ['/hifz', j.menuHifz],
        ['/reading-goal', j.menuReadingGoal],
        ['/articles', j.menuArticles],
      ],
    },
    {
      title: j.menuExplore,
      links: [
        ['/manzil', j.menuManzil],
        ['/4-quls', '4 Quls'],
        ['/surahs-to-read-on-friday', 'Surahs to read on Friday'],
        ['/surahs-before-sleeping', 'Surahs before sleeping'],
        ['/short-surahs-for-prayer', 'Short surahs for prayer'],
      ],
    },
    {
      title: ui.tools.menuLabel,
      links: [
        ['/tools/zakat-calculator', ui.tools.menuZakat],
        ['/tools/inheritance-calculator', ui.tools.menuInheritance],
        ['/tools', ui.tools.viewAll],
      ],
    },
    {
      title: t('account'),
      links: [
        ['/my-quran', t('myQuran')],
        ['/bookmarks', t('bookmarks')],
        ['/settings', t('settings')],
        ...(isAuthenticated ? ([['/profile', t('profile')]] as Array<[string, string]>) : []),
        ['/feedback', t('feedback')],
        ...(DONATE_ENABLED ? ([['/donate', t('donate')]] as Array<[string, string]>) : []),
        ...(user?.isAdmin ? ([['/admin', ui.chrome.admin]] as Array<[string, string]>) : []),
      ],
    },
  ];

  const button =
    'flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-line-strong px-4 text-sm font-medium text-ink transition hover:border-[var(--accent)] hover:text-[var(--accent)]';

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={rtl ? 'right' : 'left'}
        showClose={false}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          returnFocus();
        }}
        aria-describedby={undefined}
        className={cn('qp-journey qp-home w-[min(100vw,360px)] max-w-none gap-0 bg-surface p-0 sm:max-w-[360px]', journeyFontVars)}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
          <SheetTitle className="qp-heading flex items-center gap-2.5 font-serif text-xl font-bold">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white">
              <SiteLogo size={30} className="h-7 w-7" alt="" />
            </span>
            QuranPilot
          </SheetTitle>
          <button
            type="button"
            onClick={close}
            aria-label={ui.common.close}
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink-2 hover:bg-surface-3"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6">
          <nav aria-label={t('mainNavigation')}>
            {groups.map((g) => (
              <div key={g.title} className="border-b border-line py-3">
                <p className="px-2 pb-1 text-[13px] font-semibold text-[rgb(var(--qp-coral-text))]">{g.title}</p>
                <ul>
                  {g.links.map(([href, label]) => (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={close}
                        className="qp-row flex min-h-11 items-center rounded-lg px-2 text-[15px] font-medium text-ink"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="space-y-3 pt-4">
            {isAuthenticated ? (
              <button
                type="button"
                className={button}
                onClick={async () => {
                  close();
                  await logout();
                  router.push('/');
                }}
              >
                {t('logOut')}
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className={button} onClick={() => { close(); router.push(loginHref('/')); }}>
                  {t('signIn')}
                </button>
                <button type="button" className={button} onClick={() => { close(); router.push(registerHref('/')); }}>
                  {t('createAccount')}
                </button>
              </div>
            )}
            <button type="button" className={button} onClick={onLanguageOpen}>
              <Globe className="h-4 w-4" aria-hidden />
              {LANGUAGES.find((l) => l.code === locale)?.label ?? 'English'}
            </button>
            <ThemeToggle variant="labeled" className="rounded-full text-sm" />
            <div>
              <p className="mb-1.5 text-[13px] font-semibold text-ink-2">{ui.chrome.arabicFontSize}</p>
              <div className="grid grid-cols-4 gap-2">
                {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={fontSize === size}
                    onClick={() => setFontSize(size)}
                    className={cn(button, 'px-0 uppercase', fontSize === size && 'border-[var(--accent)] bg-surface-3 text-[var(--accent)]')}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-[13px] font-semibold text-ink-2">{t('chooseProfile')}</p>
              <AgeModeSelector variant="list" onSelect={close} />
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
