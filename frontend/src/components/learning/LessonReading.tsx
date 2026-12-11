'use client';

import { useRouter } from 'next/navigation';
import { BookOpen, RotateCw, Search } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { ListenSurahButton } from '@/components/reader/workspace/ListenSurahButton';
import { fmt } from '@/lib/i18n/format';
import { getSurahMeta, getSurahPath } from '@/lib/surah-meta';

/** The verse could not be loaded: say so and offer a retry that re-runs the server render. */
export function VerseLoadError() {
  const lp = useUi().learningPlans;
  const router = useRouter();
  return (
    <div role="alert" className="ql-card flex flex-col items-start gap-3 p-4">
      <p className="ql-body text-sm text-ink-2">{lp.loadFailed}</p>
      <button type="button" onClick={() => router.refresh()} className="ql-ui inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold hover:border-[rgb(var(--qr-gold))]">
        <RotateCw className="h-4 w-4" aria-hidden />
        {lp.retry}
      </button>
    </div>
  );
}

/** Reading target for plans that cover a whole surah: real surah facts, listen and open. */
export function SurahReference({ surah, readHref }: { surah: number; readHref: string }) {
  const ui = useUi();
  const lp = ui.learningPlans;
  const meta = getSurahMeta(surah);
  return (
    <section aria-labelledby="ref-title" className="ql-card p-4 sm:p-5">
      <h2 id="ref-title" className="ql-title font-serif text-lg font-bold text-[rgb(var(--qp-heading))]">
        {lp.referencedReading}
      </h2>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-serif text-lg font-bold text-ink">{fmt(lp.surahName, { name: meta.nameSimple })}</span>
        <span lang="ar" dir="rtl" className="font-arabic text-2xl text-ink">
          {meta.nameArabic}
        </span>
      </p>
      {meta.meaning && <p className="ql-ui mt-1 text-sm text-ink-3">{meta.meaning}</p>}
      <p className="ql-body ql-prose mt-3 text-sm text-ink-2">{lp.surahPlanNote}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <ListenSurahButton surahNumber={surah} />
        <Link href={readHref} className="ql-ui inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold hover:border-[rgb(var(--qr-gold))]">
          <BookOpen className="h-4 w-4" aria-hidden />
          {fmt(lp.readSurah, { name: meta.nameSimple })}
        </Link>
        <Link href={getSurahPath(surah)} className="ql-ui inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-sm font-medium text-ink-2 hover:border-[rgb(var(--qr-gold))]">
          {fmt(lp.fullReader, { name: meta.nameArabic })}
        </Link>
      </div>
    </section>
  );
}

/** Reading target for theme plans: the Quran search for that theme. */
export function ThemeReference({ href }: { href: string }) {
  const lp = useUi().learningPlans;
  return (
    <section aria-labelledby="ref-title" className="ql-card p-4 sm:p-5">
      <h2 id="ref-title" className="ql-title font-serif text-lg font-bold text-[rgb(var(--qp-heading))]">
        {lp.referencedReading}
      </h2>
      <p className="ql-body ql-prose mt-2 text-sm text-ink-2">{lp.topicPlanNote}</p>
      <Link href={href} className="ql-ui mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold hover:border-[rgb(var(--qr-gold))]">
        <Search className="h-4 w-4" aria-hidden />
        {lp.searchVerses}
      </Link>
    </section>
  );
}
