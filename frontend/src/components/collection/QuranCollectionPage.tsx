import type { ReactNode } from 'react';
import type { UiDict } from '@/lib/i18n/ui/en';
import type { ContentLocale } from '@/lib/i18n/content-locales';
import { journeyFontVars } from '@/components/journey/fonts';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { CollectionHero } from './CollectionHero';
import { CollectionInformation } from './CollectionInformation';
import { CollectionMemorization } from './CollectionMemorization';
import { CollectionPager } from './CollectionPager';
import { CollectionProvider, type CollectionSectionLite } from './CollectionProvider';
import { CollectionSurahNavigation } from './CollectionSurahNavigation';
import { CollectionSync } from './CollectionSync';
import { CollectionSurface, QuranCollectionLayout } from './QuranCollectionLayout';
import { RelatedCollections } from './RelatedCollections';
import { SurahReadingSection } from './SurahReadingSection';
import type { CollectionLanguageLink, CollectionRelated, CollectionSection } from './types';
import { AyahIconSprite } from './AyahIcons';
import './collection.css';

/**
 * Reusable Quran collection reader. Everything is driven by data: any topic
 * (4 Quls, five surahs, Manzil, short surahs…) renders through this.
 */
export function QuranCollectionPage({
  c,
  slug,
  locale,
  translationSlug,
  crumbs,
  label,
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
  /** Short collection name, e.g. "4 Quls". */
  label: string;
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
  const lite: CollectionSectionLite[] = sections.map((s) => ({
    id: s.id,
    surah: s.surah,
    from: s.from,
    to: s.to,
    count: s.count,
    partial: s.partial,
    name: s.name,
    arabicName: s.arabicName,
    meaning: s.meaning,
    href: s.href,
  }));
  const surahCount = new Set(sections.map((s) => s.surah)).size;
  const ayahTotal = sections.reduce((n, s) => n + (s.to - s.from + 1), 0);
  const partial = sections.some((s) => s.partial);

  return (
    <CollectionProvider slug={slug} locale={locale} sections={lite} translationSlug={translationSlug}>
      <CollectionSurface className={`qp-journey qp-collection ${journeyFontVars}`}>
        <AyahIconSprite />
        <CollectionHero
          c={c}
          slug={slug}
          crumbs={crumbs}
          title={title}
          surahCount={surahCount}
          ayahCount={ayahTotal}
          partial={partial}
          firstSectionId={sections[0]?.id ?? ''}
        />
        <CollectionSync />

        <div className="qc-shell pb-[calc(var(--qp-bottom-nav,0px)+var(--audio-bar-height,0px)+2.5rem)]">
          <CollectionSurahNavigation />

          <QuranCollectionLayout aside={<CollectionInformation c={c} name={label} text={intro[0] ?? description} />}>
            {extra}
            <CollectionMemorization />
            <div className="space-y-8">
              {sections.map((s, i) => (
                <SurahReadingSection key={s.id} c={c} section={s} lite={lite[i]} locale={locale} translationSlug={translationSlug} />
              ))}
            </div>
            <CollectionPager hasRelated={related.length > 0} />
          </QuranCollectionLayout>

          <section aria-labelledby="about-collection-title" id="about-collection" className="qc-anchor mt-10 max-w-3xl">
            <h2 id="about-collection-title" className="font-serif text-xl font-bold text-ink">
              {c.aboutTitle.replace('{name}', label)}
            </h2>
            <p className="mt-3 text-[15px] leading-7 text-ink-2">{description}</p>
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
                <a key={l.code} href={l.href} hrefLang={l.hreflang} className="inline-flex min-h-11 items-center rounded border border-line bg-surface px-3 font-medium text-ink-2 hover:border-[var(--accent)]">
                  {l.label}
                </a>
              ))}
          </nav>
          <p className="mt-4 text-xs text-ink-muted">{note}</p>
        </div>
      </CollectionSurface>
      <MobileBottomNavigation />
    </CollectionProvider>
  );
}
