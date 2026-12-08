import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { fmt } from '@/lib/i18n/format';
import { getUi } from '@/lib/i18n/ui/server';
import Link from '@/components/i18n/LocaleLink';
import type { Surah } from '@/lib/api';
import {
  getSurahArabicName,
  getSurahMeaning,
  getSurahPath,
  getAyahPath,
  SURAH_SIMPLE_NAMES,
} from '@/lib/surah-meta';
import { ayahSeo } from '@/lib/seo';
import { SURAH_COLLECTIONS } from '@/lib/seo/surah-collections';

const JUZ_START_SURAHS = [
  1, 2, 2, 3, 4, 4, 5, 6, 7, 8, 9, 11, 12, 15, 17, 18, 21, 23, 25, 27, 29, 33, 36, 39, 41, 46, 51, 58, 67, 78,
];

function surahMeta(number: number, surahs: Surah[]) {
  const row = surahs.find((s) => s.number === number);
  const name = row?.nameSimple || SURAH_SIMPLE_NAMES[number] || `Surah ${number}`;
  const ayahs = row?.numberOfAyahs;
  const meaning = getSurahMeaning(number);
  return { name, ayahs, meaning, arabic: getSurahArabicName(number) };
}

function SurahLinkList({
  numbers,
  surahs,
  versesLabel,
  meaningOf,
}: {
  numbers: number[];
  surahs: Surah[];
  versesLabel: string;
  meaningOf: (n: number) => string;
}) {
  return (
    <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {numbers.map((number) => {
        const meta = { ...surahMeta(number, surahs), meaning: meaningOf(number) };
        return (
          <li key={number}>
            <Link
              href={getSurahPath(number)}
              className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2.5 text-sm hover:border-brand/30 hover:bg-surface-2"
            >
              <span className="min-w-0">
                <span className="font-semibold text-ink">
                  {number}. {meta.name}
                </span>
                {meta.meaning ? (
                  <span className="mt-0.5 block truncate text-xs text-ink-muted">{meta.meaning}</span>
                ) : null}
                {meta.ayahs ? (
                  <span className="mt-0.5 block text-xs text-ink-faint">{fmt(versesLabel, { n: meta.ayahs })}</span>
                ) : null}
              </span>
              <span className="shrink-0 text-base text-ink-3">{meta.arabic}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export async function SurahDirectorySections({ surahs }: { surahs: Surah[] }) {
  const { ui } = await getUi();
  const d = ui.surahDirectory;
  const verseName = (surah: number, ayah: number) =>
    (d.verseNames as Record<string, string>)[`v${surah}_${ayah}`];
  return (
    <div className="mt-8 space-y-10">
      <section aria-labelledby="featured-verses">
        <h2 id="featured-verses" className="text-xl font-bold text-ink sm:text-2xl">
          {d.featuredTitle}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-2 sm:text-base">
          {d.featuredBody}
        </p>
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {[[2, 255], [24, 35], [2, 285], [2, 286]].map(([surah, ayah]) => (
            <li key={`${surah}:${ayah}`}>
              <Link
                href={getAyahPath(surah, ayah)}
                className="block rounded-lg border border-line bg-surface px-3 py-3 text-sm font-semibold text-ink hover:border-brand/30 hover:bg-surface-2"
              >
                {verseName(surah, ayah) ? `${verseName(surah, ayah)} — ${surahMeta(surah, surahs).name} ${surah}:${ayah}` : ayahSeo(surah, ayah).heading}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {SURAH_COLLECTIONS.map((collection) => (
        <section key={collection.id} aria-labelledby={`collection-${collection.id}`}>
          <h2 id={`collection-${collection.id}`} className="text-xl font-bold text-ink sm:text-2xl">
            {(d.collections as Record<string, { title: string; description: string }>)[collection.id]?.title ?? collection.title}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-2 sm:text-base">
            {(d.collections as Record<string, { title: string; description: string }>)[collection.id]?.description ?? collection.description}
          </p>
          <SurahLinkList numbers={collection.numbers} surahs={surahs} versesLabel={ui.common.verses} meaningOf={(n) => surahMeaning(ui, n)} />
        </section>
      ))}

      <section aria-labelledby="collection-juz">
        <h2 id="collection-juz" className="text-xl font-bold text-ink sm:text-2xl">
          {d.byJuzTitle}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-2 sm:text-base">
          {d.byJuzBody}
        </p>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {JUZ_START_SURAHS.map((startSurah, index) => {
            const juz = index + 1;
            const meta = surahMeta(startSurah, surahs);
            return (
              <li key={juz}>
                <Link
                  href={`/juz/${juz}`}
                  className="block rounded-lg border border-line bg-surface px-3 py-2.5 text-sm hover:border-brand/30 hover:bg-surface-2"
                >
                  <span className="font-semibold text-ink">{fmt(ui.common.juzN, { n: juz })}</span>
                  <span className="mt-0.5 block truncate text-xs text-ink-muted">
                    {fmt(d.startsWith, { name: meta.name })}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="translation-hubs" className="rounded-xl border border-emerald-900/10 bg-emerald-50/40 p-5 sm:p-6">
        <h2 id="translation-hubs" className="text-xl font-bold text-ink">
          {d.translationsTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">
          {d.translationsBody}
        </p>
        <ul className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
          <li>
            <Link href="/quran-english-translation" className="text-brand hover:underline">
              {d.englishHub}
            </Link>
          </li>
          <li>
            <Link href="/quran-urdu-translation" hrefLang="ur" className="text-brand hover:underline">
              {d.urduHub}
            </Link>
          </li>
          <li>
            <Link href="/quran-pashto-translation" hrefLang="ps" className="text-brand hover:underline">
              {d.pashtoHub}
            </Link>
          </li>
          <li>
            <Link href="/quran-persian-translation" hrefLang="fa" className="text-brand hover:underline">
              {d.persianHub}
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
