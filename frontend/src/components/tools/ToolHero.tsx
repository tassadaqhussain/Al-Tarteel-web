import Link from '@/components/i18n/LocaleLink';
import { ArrowRight } from 'lucide-react';
import { IslamicPattern } from '@/components/journey/IslamicPattern';
import { getAyahPath } from '@/lib/surah-meta';
import type { ToolVerse } from '@/lib/tools/verses';

/** Emerald page header: English + Arabic title, intro, and a Quran verse from the dataset. */
export function ToolHero({
  eyebrow,
  title,
  arabic,
  lead,
  verse,
  verseEyebrow,
  readLabel,
  translationBy,
}: {
  eyebrow: string;
  title: string;
  arabic?: string;
  lead: string;
  verse?: ToolVerse | null;
  verseEyebrow?: string;
  readLabel?: string;
  translationBy?: string;
}) {
  return (
    <section aria-labelledby="tool-heading" className="qp-emerald relative isolate overflow-hidden">
      <IslamicPattern className="-z-10 text-[rgb(var(--qp-gold-muted))] opacity-[0.07]" />
      <div className="mx-auto grid max-w-[1400px] items-center gap-6 px-4 py-7 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-10 lg:px-12 lg:py-9">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--qp-gold-muted))] rtl:tracking-normal rtl:normal-case">
            {eyebrow}
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 id="tool-heading" className="font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
              {title}
            </h1>
            {arabic ? (
              <span lang="ar" dir="rtl" className="font-arabic text-3xl leading-tight text-[rgb(var(--qp-gold-muted))] sm:text-4xl">
                {arabic}
              </span>
            ) : null}
          </div>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#D9E3DC] sm:text-[15px]">{lead}</p>
        </div>
        {verse ? (
          <figure className="rounded-xl border border-[rgb(var(--qp-gold-muted))]/40 bg-white/5 p-4 text-center sm:p-5">
            {verseEyebrow ? (
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[rgb(var(--qp-gold-muted))] rtl:tracking-normal rtl:normal-case">
                {verseEyebrow}
              </p>
            ) : null}
            <p lang="ar" dir="rtl" className="mt-2 font-arabic text-[24px] leading-[2.1] text-white sm:text-[28px]">
              {verse.arabic}
            </p>
            {verse.translation ? (
              <figcaption className="mt-1 text-sm italic leading-6 text-[#D9E3DC]">{verse.translation}</figcaption>
            ) : null}
            <p className="mt-2 text-xs font-medium text-[rgb(var(--qp-gold-muted))]">
              {verse.surahName} {verse.surah}:{verse.ayah}
              {translationBy ? <span className="text-[#D9E3DC]"> · {translationBy}</span> : null}
            </p>
            {readLabel ? (
              <Link
                href={getAyahPath(verse.surah, verse.ayah)}
                className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-white underline-offset-2 hover:underline"
              >
                {readLabel}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </Link>
            ) : null}
          </figure>
        ) : null}
      </div>
    </section>
  );
}
