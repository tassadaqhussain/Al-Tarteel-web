import type { UiDict } from '@/lib/i18n/ui/en';
import { SurahMedallion } from '@/components/journey/SurahMedallion';
import { OrnamentalDivider } from '@/components/journey/IslamicPattern';
import { ReaderBismillah } from '@/components/reader/ReaderBismillah';
import Link from '@/components/i18n/LocaleLink';
import type { ContentLocale } from '@/lib/i18n/content-locales';
import { cleanTranslationText } from '@/lib/clean-translation';
import type { CollectionSection } from './types';
import { SurahAyahList } from './SurahAyahList';
import { SurahSectionActions } from './SurahSectionActions';
import type { RowAyah } from './AyahReadingRow';

/** Bismillah is shown only above a surah's first verse, never for Al-Fatihah (its ayah 1) or At-Tawbah. */
const showsBismillah = (s: CollectionSection) => s.from === 1 && s.surah !== 1 && s.surah !== 9;

/** Server-rendered surah block: ornamental header + the full verses (SEO-visible HTML). */
export function SurahReadingSection({
  c,
  section,
  locale,
  translationSlug,
}: {
  c: UiDict['collection'];
  section: CollectionSection;
  locale: ContentLocale;
  translationSlug: string;
}) {
  const rows: RowAyah[] = section.ayahs.map((a) => {
    const tr = a.translations?.find((t) => t.translatorSlug === translationSlug) ?? a.translations?.[0];
    return {
      id: a.id,
      surah: section.surah,
      surahName: section.name,
      number: a.number,
      textUthmani: a.textUthmani,
      translation: tr?.text ? cleanTranslationText(tr.text) : undefined,
      href: section.ayahHrefs[a.number],
    };
  });
  const lite = {
    id: section.id,
    surah: section.surah,
    from: section.from,
    to: section.to,
    count: section.count,
    partial: section.partial,
    name: section.name,
    arabicName: section.arabicName,
    href: section.href,
  };
  const countText = section.partial
    ? c.verseRange.replace('{from}', String(section.from)).replace('{to}', String(section.to))
    : section.count === 1
      ? c.ayahCountOne
      : c.ayahCount.replace('{n}', String(section.count));

  return (
    <section
      id={section.id}
      tabIndex={-1}
      data-collection-section
      aria-labelledby={`${section.id}-title`}
      className="scroll-mt-28 outline-none lg:scroll-mt-24"
    >
      <header className="overflow-hidden rounded-xl border border-line bg-surface-2">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-4 py-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <SurahMedallion number={section.surah} size={54} />
            <div className="min-w-0">
              <h2 id={`${section.id}-title`} className="font-serif text-xl font-bold leading-tight text-ink sm:text-2xl">
                <Link href={section.href} className="hover:underline">
                  {section.name}
                </Link>
              </h2>
              <p className="mt-1 text-sm text-ink-3">
                {section.meaning && <span>{section.meaning} · </span>}
                {countText}
                {section.caption && <span> · {section.caption}</span>}
              </p>
            </div>
          </div>
          <span lang="ar" dir="rtl" translate="no" className="font-arabic text-3xl leading-none text-ink sm:text-4xl">
            {section.arabicName}
          </span>
        </div>
        <OrnamentalDivider className="mx-auto h-4 w-40 text-[rgb(var(--c-gold))]" />
        <div className="px-4 pb-4 pt-3 sm:px-6">
          <SurahSectionActions section={lite} />
        </div>
      </header>

      {showsBismillah(section) && <ReaderBismillah locale={locale} />}

      {rows.length > 0 ? (
        <div className="mt-2">
          <SurahAyahList section={lite} ayahs={rows} locale={locale} />
        </div>
      ) : (
        <p className="mt-4 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-ink-3">{c.loadFailed}</p>
      )}
    </section>
  );
}
