import type { UiDict } from '@/lib/i18n/ui/en';
import type { ContentLocale } from '@/lib/i18n/content-locales';
import { cleanTranslationText } from '@/lib/clean-translation';
import { BismillahDivider } from './BismillahDivider';
import type { CollectionSectionLite } from './CollectionProvider';
import { OrnamentalSurahHeader } from './OrnamentalSurahHeader';
import { SectionSlot } from './SectionSlot';
import { SectionTranslationCredit } from './SectionTranslationCredit';
import { SurahAyahList } from './SurahAyahList';
import type { CollectionSection } from './types';
import type { RowAyah } from './AyahReadingRow';

/** Bismillah is shown only above a surah's first verse, never for Al-Fatihah (its ayah 1) or At-Tawbah. */
const showsBismillah = (s: CollectionSection) => s.from === 1 && s.surah !== 1 && s.surah !== 9;

/** Server-rendered surah block: every verse is in the HTML in every reading view. */
export function SurahReadingSection({
  c,
  section,
  lite,
  locale,
  translationSlug,
}: {
  c: UiDict['collection'];
  section: CollectionSection;
  lite: CollectionSectionLite;
  locale: ContentLocale;
  translationSlug: string;
}) {
  let translator = '';
  const rows: RowAyah[] = section.ayahs.map((a) => {
    const tr = a.translations?.find((t) => t.translatorSlug === translationSlug) ?? a.translations?.[0];
    translator ||= tr?.translatorName ?? '';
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

  return (
    <SectionSlot id={section.id}>
      <section id={section.id} tabIndex={-1} data-collection-section aria-labelledby={`${section.id}-title`} className="qc-anchor outline-none">
        <OrnamentalSurahHeader c={c} section={lite} caption={section.caption} revelation={section.revelation} />
        {showsBismillah(section) ? <BismillahDivider locale={locale} /> : <div className="h-3" />}
        {rows.length > 0 ? (
          <>
            <SectionTranslationCredit surah={section.surah} from={section.from} translator={translator} />
            <SurahAyahList section={lite} ayahs={rows} locale={locale} />
          </>
        ) : (
          <p className="qc-card px-4 py-3 text-sm text-ink-3">{c.loadFailed}</p>
        )}
      </section>
    </SectionSlot>
  );
}
