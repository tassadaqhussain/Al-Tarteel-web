import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { CollectionProvider, type CollectionSectionLite } from '@/components/collection/CollectionProvider';
import { CollectionSync } from '@/components/collection/CollectionSync';
import { SectionTranslationCredit } from '@/components/collection/SectionTranslationCredit';
import { SurahAyahList } from '@/components/collection/SurahAyahList';
import type { RowAyah } from '@/components/collection/AyahReadingRow';
import { LearningSurface } from '@/components/learning/LearningSurface';
import { LessonWorkspace } from '@/components/learning/LessonWorkspace';
import { SurahReference, ThemeReference, VerseLoadError } from '@/components/learning/LessonReading';
import { quranApi } from '@/lib/api';
import { cleanTranslationText } from '@/lib/clean-translation';
import { isContentLocale, localeConfig, localePath, DEFAULT_CONTENT_LOCALE } from '@/lib/i18n/content-locales';
import { getUi } from '@/lib/i18n/ui/server';
import { getLearningPlan, getPlanHref } from '@/lib/learning-plans';
import { buildPageMetadata } from '@/lib/seo';
import { getAyahPath, getSurahArabicName, getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';

type Props = { params: Promise<{ slug: string; day: string }> };

function parseDay(raw: string, days: number): number | null {
  if (!/^\d{1,3}$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 1 && n <= days ? n : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, day } = await params;
  const plan = getLearningPlan(slug);
  const n = plan ? parseDay(day, plan.days) : null;
  if (!plan || !n) return { title: 'Learning plan | QuranPilot', robots: { index: false, follow: false } };
  // Lessons are a personal study surface (position, completion, private notes): kept out of the index.
  return {
    ...buildPageMetadata({
      title: `Day ${n} – ${plan.title} | QuranPilot`,
      description: plan.summary,
      path: `/learning-plans/${plan.slug}/${n}`,
      noIndex: true,
    }),
  };
}

export default async function LessonPage({ params }: Props) {
  const { slug, day: rawDay } = await params;
  const plan = getLearningPlan(slug);
  if (!plan) notFound();
  const day = parseDay(rawDay, plan.days);
  if (!day) notFound();

  const { ui, locale } = await getUi();
  const contentLocale = isContentLocale(locale) ? locale : DEFAULT_CONTENT_LOCALE;
  const cfg = localeConfig(contentLocale);

  let reading: React.ReactNode;
  if (plan.versePerDay && plan.surahNumber) {
    const surah = plan.surahNumber;
    const meta = getSurahMeta(surah);
    const ayahs = await quranApi
      .ayahsBySurah(surah, { page: 1, limit: day, translations: cfg.translationSlug, words: false })
      .then((rows) => (Array.isArray(rows) ? rows.filter((a) => a.number === day) : []))
      .catch(() => []);
    const count = getSurahAyahCount(surah);
    const section: CollectionSectionLite = {
      id: `surah-${surah}`,
      surah,
      from: day,
      to: day,
      count,
      partial: true,
      name: meta.nameSimple,
      arabicName: getSurahArabicName(surah),
      meaning: meta.meaning,
      href: localePath(contentLocale, getSurahPath(surah)),
    };
    let translator = '';
    const rows: RowAyah[] = ayahs.map((a) => {
      const tr = a.translations?.find((t) => t.translatorSlug === cfg.translationSlug) ?? a.translations?.[0];
      translator ||= tr?.translatorName ?? '';
      return {
        id: a.id,
        surah,
        surahName: meta.nameSimple,
        number: a.number,
        textUthmani: a.textUthmani,
        translation: tr?.text ? cleanTranslationText(tr.text) : undefined,
        href: localePath(contentLocale, getAyahPath(surah, a.number)),
      };
    });
    reading =
      rows.length > 0 ? (
        // Same reader pieces as the collection pages: Arabic, translation, listen, tafsir, bookmark, open ayah.
        <CollectionProvider slug={`learning-${plan.slug}`} locale={contentLocale} sections={[section]} translationSlug={cfg.translationSlug}>
          <CollectionSync />
          <section aria-labelledby="ref-title">
            <h2 id="ref-title" className="ql-title mb-2 font-serif text-lg font-bold text-[rgb(var(--qp-heading))]">
              {ui.learningPlans.referencedReading}
            </h2>
            <SectionTranslationCredit surah={surah} from={day} translator={translator} />
            <SurahAyahList section={section} ayahs={rows} locale={contentLocale} />
          </section>
        </CollectionProvider>
      ) : (
        <VerseLoadError />
      );
  } else if (plan.surahs) {
    reading = <SurahReference surah={plan.surahs[day - 1]} readHref={getSurahPath(plan.surahs[day - 1])} />;
  } else if (plan.surahNumber) {
    reading = <SurahReference surah={plan.surahNumber} readHref={getPlanHref(plan)} />;
  } else {
    reading = <ThemeReference href={getPlanHref(plan)} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />
      <LearningSurface className="flex-1">
        <LessonWorkspace plan={plan} day={day}>
          {reading}
        </LessonWorkspace>
      </LearningSurface>
      <SiteFooter />
      <MobileBottomNavigation />
    </div>
  );
}
