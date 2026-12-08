import type { ContentLocale } from '@/lib/i18n/content-locales';
import * as base from '@/lib/i18n/surah-ui-strings';
import { fmt } from '@/lib/i18n/format';
import type { UiDict } from './en';

type HeaderInput = Parameters<typeof base.surahPageHeading>[1];

/**
 * Surah-page interface copy. Urdu, Pashto and Persian keep their dedicated
 * wording in `surah-ui-strings`; every other locale (English included) reads
 * the dictionary, whose English values match the original strings exactly.
 */
export function surahUi(locale: ContentLocale, ui: UiDict) {
  const d = ui.surahUi;
  const own = locale !== 'en';
  const capitalize = (value: string) => `${value.charAt(0).toUpperCase()}${value.slice(1)}`;

  return {
    heading: (input: HeaderInput) =>
      own
        ? base.surahPageHeading(locale, input)
        : fmt(d.heading, {
            n: input.surahNumber,
            name: input.englishName,
            range:
              input.page > 1 && input.range
                ? fmt(d.rangeSuffix, { start: input.range.start, end: input.range.end })
                : '',
          }),
    subtitle: (englishName: string, surahNumber: number) =>
      own ? base.surahPageSubtitle(locale, englishName, surahNumber) : fmt(d.subtitle, { name: englishName }),
    pagination: () =>
      own
        ? base.paginationStrings(locale)
        : {
            previous: d.previous,
            next: d.next,
            versesOf: (start: number, end: number, total: number) => fmt(d.versesOf, { start, end, total }),
          },
    navLabel: (kind: 'previous' | 'next') =>
      own ? base.navSurahLabel(locale, kind) : kind === 'previous' ? d.previousSurah : d.nextSurah,
    navAria: () => (own ? base.surahNavAriaLabel(locale) : d.navAria),
    endOfSurah: (name: string, ayahCount: number, surahNumber: number) =>
      own ? base.endOfSurahLabel(locale, name, ayahCount, surahNumber) : fmt(d.endOfSurah, { name, count: ayahCount }),
    startFromBeginning: () => (own ? base.startFromBeginningLabel(locale) : d.startFromBeginning),
    chapterMeta: (surahNumber: number, ayahCount: number, revelationPlace?: string) => {
      if (own) return base.surahChapterMetaLabel(locale, surahNumber, ayahCount, revelationPlace);
      const rev = revelationPlace
        ? d.revelation[revelationPlace.toLowerCase()] || capitalize(revelationPlace)
        : null;
      return [fmt(d.surahN, { n: surahNumber }), rev, fmt(d.nVerses, { n: ayahCount })].filter(Boolean).join(' · ');
    },
    breadcrumbs: (surahNumber: number, englishName: string) =>
      own
        ? base.surahBreadcrumbsLabels(locale, surahNumber, englishName)
        : { home: d.crumbHome, surahs: d.crumbSurahs, surah: fmt(d.crumbSurah, { name: englishName }) },
    habitCard: () =>
      own ? base.surahHabitCardCopy(locale) : { heading: d.habitHeading, body: d.habitBody, cta: d.habitCta },
    verseDirectory: (surahNumber: number, englishName: string, ayahCount: number) =>
      own
        ? base.surahVerseDirectoryCopy(locale, surahNumber, englishName, ayahCount)
        : { label: fmt(d.directoryLabel, { name: englishName, count: ayahCount }), showAll: d.showAll, hide: d.hide },
    learningPlans: (surahNumber: number, englishName: string) =>
      own
        ? base.surahLearningPlansCopy(locale, surahNumber, englishName)
        : {
            heading: fmt(d.plansHeading, { name: englishName }),
            subtitle: d.plansSubtitle,
            browseAll: d.plansBrowseAll,
            daysLabel: (days: number) => fmt(d.plansDays, { n: days }),
          },
    toolbarMeta: (page: number | string, juz: number | string, hizb: number | string) =>
      own
        ? base.surahReaderToolbarMeta(locale, page, juz, hizb)
        : { page: fmt(d.toolbarPage, { page }), juzHizb: fmt(d.toolbarJuzHizb, { juz, hizb }) },
    reportMistake: () => (own ? base.reportMistakeLabel(locale) : d.reportMistake),
  };
}

export type SurahUi = ReturnType<typeof surahUi>;
