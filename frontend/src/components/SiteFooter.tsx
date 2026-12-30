'use client';

import Link from '@/components/i18n/LocaleLink';
import { SiteLogo } from '@/components/SiteLogo';
import { useT } from '@/lib/i18n';
import { CONTENT_LOCALES, isPrefixedLocale, localeConfig, localePath, type ContentLocale } from '@/lib/i18n/content-locales';
import { DONATE_ENABLED } from '@/lib/features';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useAudioStore } from '@/stores/audioStore';
import { IslamicPattern } from '@/components/journey/IslamicPattern';
import { MosqueSkyline } from '@/components/homepage/Ornaments';

type Col = { title: string; links: Array<{ href: string; label: string; hrefLang?: string }> };

export function SiteFooter() {
  const { t, locale } = useT();
  const hasAudioBar = useAudioStore((s) => s.playlist.length > 0);
  const contentLocale: ContentLocale = isPrefixedLocale(locale) ? locale : 'en';
  const ui = useUi();
  const j = ui.journey;
  const c = ui.chrome;

  const columns: Col[] = [
    {
      title: j.footerResources,
      links: [
        { href: '/surahs', label: t('navSurahs') },
        { href: '/juz', label: t('tabJuz') },
        { href: '/quran-in-year', label: t('quranInYear') },
        { href: '/quran-english-translation', label: j.menuEnglish },
        { href: '/quran-urdu-translation', label: j.menuUrdu },
        { href: '/quran-pashto-translation', label: j.menuPashto },
        { href: '/quran-persian-translation', label: j.menuPersian },
        { href: localePath(contentLocale, '/search'), label: t('search') },
      ],
    },
    {
      title: j.footerLearning,
      links: [
        { href: '/learning-plans', label: t('learn') },
        { href: '/tajweed', label: t('tajweed') },
        { href: '/hifz', label: t('hifz') },
        { href: '/reading-goal', label: j.menuReadingGoal },
        { href: '/tools', label: ui.tools.menuLabel },
      ],
    },
    {
      title: j.footerExplore,
      links: [
        { href: '/reciters', label: c.reciters },
        { href: '/articles', label: t('navArticles') },
        { href: '/manzil', label: j.menuManzil },
        { href: '/4-quls', label: '4 Quls' },
      ],
    },
    {
      title: j.footerAbout,
      links: [
        { href: localePath(contentLocale, '/about'), label: c.about },
        { href: localePath(contentLocale, '/contact'), label: c.contact },
        { href: '/sources', label: c.sourcesPolicy },
      ],
    },
    {
      title: j.footerSupport,
      links: [
        { href: '/privacy', label: c.privacy },
        { href: '/terms', label: c.terms },
        { href: '/feedback', label: t('feedback') },
        ...(DONATE_ENABLED ? [{ href: '/donate', label: t('donate') }] : []),
      ],
    },
  ];

  return (
    <footer
      data-site-footer
      className={`relative isolate w-full overflow-hidden border-t-2 border-[#D8C49A]/45 bg-[#064536] text-[#F8F5EE] dark:bg-[#083328] ${
        hasAudioBar ? 'pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] sm:pb-24' : 'pb-[env(safe-area-inset-bottom,0px)]'
      }`}
    >
      <IslamicPattern
        className="-z-10 text-[#D8C49A] opacity-[0.07] [mask-image:linear-gradient(to_left,black,transparent_60%)] rtl:[mask-image:linear-gradient(to_right,black,transparent_60%)]"
        size={56}
      />
      <MosqueSkyline className="pointer-events-none absolute bottom-0 end-0 -z-10 hidden h-28 w-96 text-[#D8C49A] opacity-15 md:block" />
      <div className="mx-auto w-full max-w-none px-4 sm:px-8 lg:px-12 2xl:px-20">
        <div className="grid gap-10 py-10 lg:grid-cols-12 lg:py-14">
          <div className="lg:col-span-4">
            <Link href={localePath(contentLocale, '/')} className="inline-flex items-center gap-3 font-serif text-xl font-bold text-[#F8F5EE]">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#D8C49A]/40 bg-white">
                <SiteLogo size={30} className="h-7 w-7" alt={c.logoAlt} />
              </span>
              <span>QuranPilot</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#F8F5EE]/80">{j.footerTagline}</p>
          </div>

          <nav aria-label={c.footerNav} className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:col-span-8 lg:grid-cols-5">
            {columns.map((col) => (
              <div key={col.title}>
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#D8C49A]">{col.title}</h2>
                <ul className="mt-3 space-y-1">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="inline-flex min-h-9 items-center text-sm text-[#F8F5EE]/85 transition hover:text-white hover:underline"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-4 border-t border-[#D8C49A]/20 py-5 md:flex-row md:items-center md:justify-between md:pe-14">
          <nav aria-label={c.translationLanguages}>
            <h2 className="sr-only">{j.footerLanguages}</h2>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs sm:text-sm">
              {CONTENT_LOCALES.map((loc) => (
                <li key={loc}>
                  <Link
                    href={localePath(loc, '/')}
                    hrefLang={loc}
                    lang={loc}
                    className="inline-flex min-h-8 items-center text-[#F8F5EE]/75 transition hover:text-white"
                  >
                    {localeConfig(loc).nativeName}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="text-xs text-[#F8F5EE]/70">
            © {new Date().getFullYear()} QuranPilot. {t('footerRights')}
          </p>
        </div>
      </div>
    </footer>
  );
}
