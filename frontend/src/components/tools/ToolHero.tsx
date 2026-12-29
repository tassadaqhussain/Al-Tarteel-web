import Link from '@/components/i18n/LocaleLink';
import { ArrowRight } from 'lucide-react';
import { PageHeading } from '@/components/page/PageHeading';
import { getAyahPath } from '@/lib/surah-meta';
import type { ToolVerse } from '@/lib/tools/verses';

/** Page header: English + Arabic title, intro, and a Quran verse from the dataset. */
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
    <div className="mx-auto w-full max-w-[1400px] px-4 pt-4 sm:px-8 lg:px-12">
      <PageHeading
        titleId="tool-heading"
        eyebrow={eyebrow}
        title={title}
        intro={lead}
        aside={verse ? (
          <figure className="rounded-xl border border-[rgb(var(--c-gold))]/40 bg-surface lg:w-[28rem] p-4 text-center sm:p-5">
            {verseEyebrow ? (
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[rgb(var(--qp-gold-text))] rtl:tracking-normal rtl:normal-case">
                {verseEyebrow}
              </p>
            ) : null}
            <p lang="ar" dir="rtl" className="mt-2 font-arabic text-[24px] leading-[2.1] text-ink sm:text-[28px]">
              {verse.arabic}
            </p>
            {verse.translation ? (
              <figcaption className="mt-1 text-sm italic leading-6 text-ink-2">{verse.translation}</figcaption>
            ) : null}
            <p className="mt-2 text-xs font-medium text-[rgb(var(--qp-gold-text))]">
              {verse.surahName} {verse.surah}:{verse.ayah}
              {translationBy ? <span className="text-ink-2"> · {translationBy}</span> : null}
            </p>
            {readLabel ? (
              <Link
                href={getAyahPath(verse.surah, verse.ayah)}
                className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink underline-offset-2 hover:underline"
              >
                {readLabel}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </Link>
            ) : null}
          </figure>
        ) : undefined}
      >
        {arabic ? (
          <p lang="ar" dir="rtl" className="mt-2 font-arabic text-3xl leading-tight text-[rgb(var(--qp-gold-text))] w-fit">
            {arabic}
          </p>
        ) : null}
      </PageHeading>
    </div>
  );
}
