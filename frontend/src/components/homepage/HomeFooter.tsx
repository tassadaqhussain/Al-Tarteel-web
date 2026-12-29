'use client';

import Link from '@/components/i18n/LocaleLink';
import { SiteLogo } from '@/components/SiteLogo';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useT } from '@/lib/i18n';
import { CONTENT_LOCALES, isPrefixedLocale, localeConfig, localePath, type ContentLocale } from '@/lib/i18n/content-locales';
import { TOPICS, topicPath } from '@/lib/topics';
import { DONATE_ENABLED } from '@/lib/features';
import { cn } from '@/lib/utils';

/** Compact homepage footer. Keeps every resource link the previous footer had. */
export function HomeFooter() {
  const { t, locale } = useT();
  const ui = useUi();
  const j = ui.journey;
    const c = ui.chrome;
  const content: ContentLocale = isPrefixedLocale(locale) ? locale : 'en';

  const h = ui.homeV3;
  const topics = TOPICS.map((topic) => [topicPath('en', topic.slug), ui.topicLabels[topic.slug] || topic.copy.en.label] as [string, string]);
  const columns: Array<[string, Array<[string, string]>]> = [
    [h.quran, [
      ['/al-fatihah', h.readQuran], ['/surahs', t('navSurahs')], ['/juz', t('tabJuz')], ['/reciters', c.reciters],
      [localePath(content, '/search'), t('search')], ['/quran-in-year', t('quranInYear')],
    ]],
    [c.translationLanguages, [
      ['/quran-english-translation', j.menuEnglish],
      ['/quran-urdu-translation', j.menuUrdu],
      ['/quran-pashto-translation', j.menuPashto],
      ['/quran-persian-translation', j.menuPersian],
      ['/quran-transliteration', h.transliteration],
    ]],
    // Hub and collection pages have no card on the home page, so they stay linked here.
    [h.byTopic, topics],
    [t('learn'), [
      ['/learning-plans', h.quranBasics], ['/tajweed', t('tajweed')], ['/hifz', t('hifz')],
      ['/reading-goal', j.menuReadingGoal], ['/articles', t('navArticles')],
    ]],
    [ui.homeV2.tools, [
      ['/tools/zakat-calculator', ui.tools.items.zakat.title],
      ['/tools/inheritance-calculator', ui.tools.items.inheritance.title],
      ['/tools', ui.tools.viewAll],
    ]],
    [c.about, [
      [localePath(content, '/about'), c.about], [localePath(content, '/contact'), c.contact], ['/feedback', ui.homeV2.help],
      ['/sources', c.sourcesPolicy], ['/privacy', c.privacy], ['/terms', c.terms],
      ...(DONATE_ENABLED ? ([['/donate', t('donate')]] as Array<[string, string]>) : []),
    ]],
  ];

  return (
    <footer
      data-site-footer
      className={cn(
        'qp-footer-deep relative w-full border-t border-line',
        // The global Ask AI control remains visible above the footer. Reserve
        // its height plus a gap so its tap target cannot cover Help or legal links.
        'pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] sm:pb-24 lg:pb-2',
      )}
    >
      <div className="qp-shell relative py-8">
        <div className="grid gap-8">
          <div>
            <Link href={localePath(content, '/')} className="qp-heading inline-flex min-h-11 items-center gap-2.5 font-serif text-xl font-bold">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white">
                <SiteLogo size={36} className="h-9 w-9" alt={c.logoAlt} />
              </span>
              QuranPilot
            </Link>
            <p className="mt-2 text-sm text-ink-2">{h.footerTagline}</p>
          </div>
          <nav aria-label={c.footerNav} className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {columns.map(([title, links]) => (
              <div key={title}>
                <h2 className="qp-heading font-serif text-sm font-bold">{title}</h2>
                <ul className="mt-1">
                  {links.map(([href, label]) => (
                    <li key={href}>
                      <Link href={href} className="inline-flex min-h-8 items-center text-[13px] lg:min-h-6 text-ink-2 hover:text-[var(--accent)] hover:underline">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-line pt-3 md:flex-row md:items-center md:justify-between md:pe-28">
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
