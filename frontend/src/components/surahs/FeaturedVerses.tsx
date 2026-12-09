import Link from '@/components/i18n/LocaleLink';
import { ArrowRight } from 'lucide-react';
import { OrnamentalDivider } from '@/components/journey/IslamicPattern';
import { quranApi } from '@/lib/api';
import { cleanTranslationText } from '@/lib/clean-translation';
import type { UiDict } from '@/lib/i18n/ui/en';
import { getAyahPath, getSurahMeta } from '@/lib/surah-meta';
import { FeaturedVerseListen } from './FeaturedVerseListen';

const VERSES: [number, number][] = [
  [2, 255],
  [24, 35],
  [2, 285],
  [2, 286],
];

/** Parchment verse cards. Arabic and translation come only from the Quran API; on failure just the reference shows. */
export async function FeaturedVerses({ ui }: { ui: UiDict }) {
  const p = ui.surahsPage;
  const d = ui.surahDirectory;
  const names = d.verseNames as Record<string, string>;
  const rows = await Promise.all(
    VERSES.map(async ([surah, ayah]) => {
      const res = await quranApi.ayah(surah, ayah, { translations: 'en-sahih-international' }).catch(() => null);
      return {
        surah,
        ayah,
        arabic: res?.textUthmani ?? '',
        translation: res?.translations?.[0]?.text ? cleanTranslationText(res.translations[0].text) : '',
      };
    }),
  );

  return (
    <section id="featured-verses" aria-labelledby="featured-verses-title" className="mt-14 scroll-mt-24">
      <p className="qp-eyebrow">{p.featuredEyebrow}</p>
      <h2 id="featured-verses-title" className="mt-1 font-serif text-2xl font-bold text-ink sm:text-[1.75rem]">
        {d.featuredTitle}
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-7 text-ink-2">{d.featuredBody}</p>
      <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        {rows.map((v) => {
          const meta = getSurahMeta(v.surah);
          const title = names[`v${v.surah}_${v.ayah}`] ?? `${meta.nameSimple} ${v.surah}:${v.ayah}`;
          return (
            <li key={`${v.surah}:${v.ayah}`}>
              <article className="qp-parchment flex h-full flex-col p-5 sm:p-6">
                <h3 className="font-serif text-lg font-bold text-ink">{title}</h3>
                <p className="mt-0.5 text-xs font-medium text-[rgb(var(--qp-gold-text))]">
                  {meta.nameSimple} {v.surah}:{v.ayah}
                </p>
                <OrnamentalDivider className="mx-auto my-3 h-4 w-32" />
                {v.arabic ? (
                  <p dir="rtl" lang="ar" className="font-arabic text-[26px] leading-[2.1] text-ink sm:text-[30px]">
                    {v.arabic}
                  </p>
                ) : (
                  <p className="text-sm text-ink-3">{p.loadFailed}</p>
                )}
                {v.translation && <p className="mt-3 text-[15px] leading-7 text-ink-2">{v.translation}</p>}
                <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
                  <Link
                    href={getAyahPath(v.surah, v.ayah)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)] hover:opacity-90"
                  >
                    {p.readInContext}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
                  </Link>
                  <FeaturedVerseListen surah={v.surah} ayah={v.ayah} />
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
