import type { ReactNode } from 'react';
import type { UiDict } from '@/lib/i18n/ui/en';
import type { ContentLocale } from '@/lib/i18n/content-locales';
import { journeyFontVars } from '@/components/journey/fonts';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { ActiveSurahIndicator } from './ActiveSurahIndicator';
import { CollectionAudioQueue } from './CollectionAudioQueue';
import { CollectionHero } from './CollectionHero';
import { CollectionProvider } from './CollectionProvider';
import { CollectionScrollSpy } from './CollectionScrollSpy';
import { CollectionSurahNavigation } from './CollectionSurahNavigation';
import { MobileReadingSettings } from './MobileReadingSettings';
import { ReadingModeSelector } from './ReadingModeSelector';
import { ReadingPreferences } from './ReadingPreferences';
import { RelatedCollections } from './RelatedCollections';
import { SurahReadingSection } from './SurahReadingSection';
import type { CollectionLanguageLink, CollectionRelated, CollectionSection } from './types';

/**
 * Reusable collection page. Everything is driven by data: any topic
 * (4 Quls, Manzil, Friday, sleep, short surahs…) renders through this.
 */
export function QuranCollectionPage({
  c,
  slug,
  locale,
  translationSlug,
  crumbs,
  title,
  description,
  sections,
  related,
  languages,
  intro,
  extra,
  note,
}: {
  c: UiDict['collection'];
  slug: string;
  locale: ContentLocale;
  translationSlug: string;
  crumbs: { name: string; href: string }[];
  title: string;
  description: string;
  sections: CollectionSection[];
  related: CollectionRelated[];
  languages: CollectionLanguageLink[];
  /** Server-rendered introduction (kept for SEO), shown below the reading area. */
  intro: string[];
  /** Page-specific extra block, e.g. the manzil index. */
  extra?: ReactNode;
  note: string;
}) {
  const lite = sections.map(({ ayahs: _ayahs, ayahHrefs: _h, meaning: _m, caption: _c, translationName: _t, ...rest }) => rest);
  const surahCount = new Set(sections.map((s) => s.surah)).size;
  const ayahTotal = sections.reduce((n, s) => n + (s.to - s.from + 1), 0);
  const partial = sections.some((s) => s.partial);

  return (
    <CollectionProvider slug={slug} locale={locale} sections={lite} languages={languages}>
      <div className={`qp-journey ${journeyFontVars}`}>
        <CollectionHero
          c={c}
          slug={slug}
          crumbs={crumbs}
          title={title}
          description={description}
          surahCount={surahCount}
          ayahCount={ayahTotal}
          partial={partial}
          calligraphy={sections[0]?.arabicName ?? ''}
          firstSectionId={sections[0]?.id ?? ''}
        />
        <CollectionScrollSpy />

        {/* Mobile: sticky tabs + reading toolbar. */}
        <div className="sticky top-16 z-30 border-b border-line bg-[var(--header-bg)] backdrop-blur lg:hidden">
          <div className="space-y-2 px-4 py-2">
            <CollectionSurahNavigation variant="tabs" />
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <ReadingModeSelector compact />
              </div>
              <MobileReadingSettings />
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[1400px] px-4 pb-[calc(var(--qp-bottom-nav,0px)+var(--audio-bar-height,0px)+2.5rem)] pt-6 sm:px-8 lg:px-12 lg:pt-8">
          <div className="hidden sm:block">
            <CollectionSurahNavigation variant="cards" />
          </div>

          <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:mt-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10">
            <aside
              aria-label={c.settings}
              className="hidden lg:sticky lg:top-20 lg:block lg:max-h-[calc(100dvh-6rem-var(--audio-bar-height,0px))] lg:self-start lg:overflow-y-auto lg:pe-1"
            >
              <div className="space-y-6 pb-6">
                <ActiveSurahIndicator />
                <div>
                  <h2 className="qp-eyebrow mb-2.5">{c.surahNavShort}</h2>
                  <CollectionSurahNavigation variant="list" />
                </div>
                <ReadingPreferences />
                <CollectionAudioQueue />
              </div>
            </aside>

            <div className="mx-auto w-full min-w-0 max-w-[880px] space-y-12">
              {extra}
              {sections.map((s) => (
                <SurahReadingSection key={s.id} c={c} section={s} locale={locale} translationSlug={translationSlug} />
              ))}
            </div>
          </div>

          <section aria-labelledby="about-collection" className="mt-14 max-w-3xl">
            <h2 id="about-collection" className="font-serif text-xl font-bold text-ink">
              {title}
            </h2>
            {intro.map((p) => (
              <p key={p.slice(0, 24)} className="mt-3 text-[15px] leading-7 text-ink-2">
                {p}
              </p>
            ))}
          </section>

          <RelatedCollections c={c} items={related} />

          <nav aria-label={c.otherLanguages} className="mt-8 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span className="font-medium text-ink-3">{c.otherLanguages}</span>
            {languages
              .filter((l) => l.href)
              .map((l) => (
                <a key={l.code} href={l.href} hrefLang={l.hreflang} className="rounded border border-line bg-surface px-2.5 py-1.5 font-medium text-ink-2 hover:border-[var(--accent)]">
                  {l.label}
                </a>
              ))}
          </nav>
          <p className="mt-5 text-xs text-ink-muted">{note}</p>
        </div>
      </div>
      <MobileBottomNavigation />
    </CollectionProvider>
  );
}
