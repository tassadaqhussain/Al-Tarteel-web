'use client';

import Link from '@/components/i18n/LocaleLink';
import { SiteLogo } from '@/components/SiteLogo';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useT } from '@/lib/i18n';
import { IslamicPattern } from '@/components/journey/IslamicPattern';
import { CONTENT_LOCALES, isPrefixedLocale, localeConfig, localePath, type ContentLocale } from '@/lib/i18n/content-locales';
import { DONATE_ENABLED } from '@/lib/features';
import { cn } from '@/lib/utils';

/** Compact homepage footer. Keeps every resource link the previous footer had. */
export function HomeFooter() {
  const { t, locale } = useT();
  const ui = useUi();
  const j = ui.journey;
  const c = ui.chrome;
  const content: ContentLocale = isPrefixedLocale(locale) ? locale : 'en';

  const primary: Array<[string, string]> = [
    [localePath(content, '/about'), c.about],
    [localePath(content, '/contact'), c.contact],
    ['/privacy', c.privacy],
    ['/terms', c.terms],
    ['/sources', c.sourcesPolicy],
    ['/feedback', ui.homeV2.help],
    ...(DONATE_ENABLED ? ([['/donate', t('donate')]] as Array<[string, string]>) : []),
  ];
  const resources: Array<[string, string]> = [
    ['/surahs', t('navSurahs')],
    ['/juz', t('tabJuz')],
    ['/quran-in-year', t('quranInYear')],
    [localePath(content, '/search'), t('search')],
    ['/learning-plans', t('learn')],
    ['/tajweed', t('tajweed')],
    ['/hifz', t('hifz')],
    ['/reading-goal', j.menuReadingGoal],
    ['/tools', ui.tools.menuLabel],
    ['/reciters', c.reciters],
    ['/articles', t('navArticles')],
    ['/manzil', j.menuManzil],
    ['/4-quls', '4 Quls'],
  ];

  return (
    <footer
      data-site-footer
      className={cn(
        'qp-footer-deep relative w-full border-t-2 border-[rgb(var(--c-gold))]',
        // The global Ask AI control remains visible above the footer. Reserve
        // its height plus a gap so its tap target cannot cover Help or legal links.
        'pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] sm:pb-24',
      )}
    >
      <IslamicPattern
        size={40}
        className="text-[rgb(var(--c-gold))] opacity-30 [mask-image:radial-gradient(160px_circle_at_0_100%,black,transparent),radial-gradient(160px_circle_at_100%_100%,black,transparent)]"
      />
      <div className="qp-shell relative py-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Link href={localePath(content, '/')} className="qp-heading inline-flex min-h-11 items-center gap-2.5 font-serif text-lg font-bold">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white">
              <SiteLogo size={36} className="h-9 w-9" alt={c.logoAlt} />
            </span>
            QuranPilot
          </Link>
          <p className="text-sm text-ink-2 lg:me-auto lg:border-s lg:border-line lg:ps-5 lg:ms-2">{ui.homeV3.footerTagline}</p>
          <nav aria-label={c.footerNav}>
            <ul className="flex flex-wrap gap-x-6">
              {primary.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-11 items-center text-sm font-medium text-ink hover:text-[var(--accent)] hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <nav aria-label={j.footerResources} className="mt-3 border-t border-line pt-3">
          <ul className="flex flex-wrap gap-x-5">
            {resources.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="inline-flex min-h-9 items-center text-[13px] text-ink-2 hover:text-[var(--accent)] hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-3 flex flex-col gap-3 border-t border-line pt-3 md:flex-row md:items-center md:justify-between md:pe-28">
          <nav aria-label={c.translationLanguages}>
            <ul className="flex flex-wrap gap-x-4">
              {CONTENT_LOCALES.map((loc) => (
                <li key={loc}>
                  <Link href={localePath(loc, '/')} hrefLang={loc} lang={loc} className="inline-flex min-h-9 items-center text-[13px] text-ink-2 hover:text-[var(--accent)]">
                    {localeConfig(loc).nativeName}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="text-xs text-ink-muted">
            © {new Date().getFullYear()} QuranPilot. {t('footerRights')}
          </p>
        </div>
      </div>
    </footer>
  );
}
