'use client';

import Link from '@/components/i18n/LocaleLink';
import { useRouter } from 'next/navigation';
import { ArrowRight, BookOpen } from 'lucide-react';
import { getSurahArabicName, getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { surahMeaning } from '@/lib/i18n/ui/surah-meaning';
import { useUi } from '@/components/i18n/LocaleProvider';
import { trackContinueReadingClick } from '@/lib/analytics';
import { registerHref } from '@/lib/auth-redirect';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { IslamicPattern } from './IslamicPattern';
import { SurahMedallion } from './SurahMedallion';
import { useJourneyProgress } from './useJourney';

function timeAgo(
  ts: number,
  h: { justNow: string; minutesAgo: string; hoursAgo: string; daysAgo: string },
): string {
  const sec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (sec < 60) return h.justNow;
  const min = Math.floor(sec / 60);
  if (min < 60) return fmt(h.minutesAgo, { n: min });
  const hr = Math.floor(min / 60);
  if (hr < 24) return fmt(h.hoursAgo, { n: hr });
  return fmt(h.daysAgo, { n: Math.floor(hr / 24) });
}

/** Deep-emerald "continue reading" card. Real last-read position, or a gentle first step. */
export function ContinueReadingCard({ className }: { className?: string }) {
  const ui = useUi();
  const j = ui.journey;
  const router = useRouter();
  const { mounted, lastRead, isAuthenticated, authLoading } = useJourneyProgress();

  const shell = cn(
    'qp-emerald relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-xl border border-[rgb(var(--c-gold))]/40 p-6',
    className,
  );

  if (!mounted) {
    return (
      <div className={shell} aria-busy="true">
        <div className="space-y-3">
          <div className="qp-skeleton h-3 w-28 opacity-30" />
          <div className="qp-skeleton h-8 w-48 opacity-30" />
          <div className="qp-skeleton h-3 w-36 opacity-30" />
        </div>
        <div className="qp-skeleton h-12 w-full opacity-30" />
      </div>
    );
  }

  const surahNumber = lastRead?.surahNumber ?? 1;
  const meta = getSurahMeta(surahNumber, lastRead?.surahName);
  const arabic = getSurahArabicName(surahNumber, lastRead?.surahNameArabic || meta.nameArabic);
  const total = getSurahAyahCount(surahNumber);
  const ayah = lastRead ? Math.min(Math.max(1, lastRead.ayahNumber), total) : 1;
  const pct = Math.min(100, Math.max(0, Math.round((ayah / Math.max(1, total)) * 100)));
  const meaning = surahMeaning(ui, surahNumber) || meta.meaning;
  const href = lastRead
    ? `${getSurahPath(surahNumber)}#ayah-number-${ayah}`
    : getSurahPath(1);

  return (
    <article className={shell} aria-label={lastRead ? j.continueReading : j.beginTitle}>
      <IslamicPattern
        className="text-[rgb(var(--qp-gold-muted))] opacity-[0.16] [mask-image:radial-gradient(circle_at_100%_100%,black,transparent_62%)] rtl:[mask-image:radial-gradient(circle_at_0%_100%,black,transparent_62%)]"
        size={48}
      />
      <div className="relative">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[rgb(var(--qp-gold-muted))]">
          {lastRead ? j.continueReading : j.beginTitle}
        </p>
        <div className="mt-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-serif text-2xl font-bold leading-tight sm:text-[1.75rem]">{meta.nameSimple}</h3>
            {meaning ? <p className="mt-1 text-sm text-[#F8F5EE]/80">{meaning}</p> : null}
            {lastRead ? (
              <p className="mt-3 text-sm text-[#F8F5EE]/90">
                {fmt(j.ayahOf, { current: ayah, total })}
                <span className="mx-1.5 opacity-50" aria-hidden>·</span>
                <span className="opacity-80">
                  {fmt(j.lastReadAgo, { time: timeAgo(lastRead.timestamp, ui.hero) })}
                </span>
              </p>
            ) : (
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#F8F5EE]/85">{j.beginBody}</p>
            )}
          </div>
          <div className="flex shrink-0 flex-col items-center gap-1.5">
            <SurahMedallion number={surahNumber} size={60} tone="ivory" />
            <span className="font-arabic text-xl leading-none" dir="rtl" lang="ar">
              {arabic}
            </span>
          </div>
        </div>
      </div>

      <div className="relative mt-6">
        {lastRead ? (
          <div
            role="progressbar"
            aria-label={fmt(j.progressAria, { pct })}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-white/15"
          >
            <div className="qp-gold-bar h-full rounded-full" style={{ width: `${pct}%` }} />
          </div>
        ) : null}
        <Link
          href={href}
          onClick={() => lastRead && trackContinueReadingClick(surahNumber, ayah)}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#F8F5EE] px-5 text-sm font-semibold text-[#064536] transition hover:bg-white"
        >
          {lastRead ? null : <BookOpen className="h-4 w-4" aria-hidden />}
          <span>{lastRead ? j.resume : j.startReading}</span>
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
        </Link>
        {!authLoading && !isAuthenticated ? (
          <button
            type="button"
            onClick={() => router.push(registerHref('/my-quran'))}
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center text-center text-xs font-medium text-[rgb(var(--qp-gold-muted))] underline-offset-4 hover:underline"
          >
            {j.saveProgress}
          </button>
        ) : null}
      </div>
    </article>
  );
}
