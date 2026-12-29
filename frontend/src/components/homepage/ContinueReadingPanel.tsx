'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { BookOpen } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useJourneyProgress } from '@/components/journey/useJourney';
import { trackContinueReadingClick } from '@/lib/analytics';
import { registerHref } from '@/lib/auth-redirect';
import { getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { getJuzNumber } from '@/lib/juz-meta';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';

export const PRIMARY_BUTTON =
  'inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--accent)] px-5 text-sm font-medium text-[var(--accent-contrast)] transition hover:bg-[rgb(var(--qp-brand))]';

/** Real last-read position, or a "Start reading" state. Nothing is invented. */
export function ContinueReadingPanel({ className }: { className?: string }) {
  const ui = useUi();
  const j = ui.journey;
  const router = useRouter();
  const { mounted, lastRead, isAuthenticated, authLoading } = useJourneyProgress();

  const surahNumber = lastRead?.surahNumber ?? 1;
  const meta = getSurahMeta(surahNumber, lastRead?.surahName);
  const total = getSurahAyahCount(surahNumber);
  const ayah = lastRead ? Math.min(Math.max(1, lastRead.ayahNumber), total) : 1;
  const href = lastRead ? `${getSurahPath(surahNumber)}#ayah-number-${ayah}` : getSurahPath(1);

  // Only genuine reading history earns a place on the page.
  if (!mounted || !lastRead) return null;

  return (
    <section aria-label={mounted && !lastRead ? j.startReading : j.continueReading} className={cn('qp-panel relative flex min-h-[184px] overflow-hidden', className)}>
      <div className="relative z-10 flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center gap-2.5">
          <span className="qp-icon-coral">
            <BookOpen className="h-[18px] w-[18px]" aria-hidden />
          </span>
          <p className="text-sm font-semibold text-ink-2">
            {mounted && !lastRead ? j.startReading : j.continueReading}
          </p>
        </div>

        {!mounted ? (
          <div className="mt-3 space-y-2" aria-busy="true">
            <div className="qp-skeleton h-6 w-32" />
            <div className="qp-skeleton h-4 w-40" />
            <div className="qp-skeleton h-11 w-36 rounded-full" />
          </div>
        ) : (
          <>
            <p className="qp-heading mt-2 font-serif text-xl font-bold" lang="en">
              {meta.nameSimple}
            </p>
            <p className="text-[13px] text-ink-muted">
              {fmt(ui.homeV2.verseN, { n: ayah })} · {fmt(ui.common.juzN, { n: getJuzNumber(surahNumber, ayah) })}
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-x-3 pt-3">
              <Link
                href={href}
                onClick={() => lastRead && trackContinueReadingClick(surahNumber, ayah)}
                className={PRIMARY_BUTTON}
              >
                {lastRead ? ui.homeV2.resumeReading : j.startReading}
              </Link>
              {!authLoading && !isAuthenticated && lastRead ? (
                <button type="button" onClick={() => router.push(registerHref('/my-quran'))} className="qp-action text-xs">
                  {j.createAccount}
                </button>
              ) : null}
            </div>
          </>
        )}
      </div>

      <div
        aria-hidden
        className="relative w-[34%] max-w-[190px] shrink-0 [mask-image:linear-gradient(to_right,transparent,black_45%)] rtl:[mask-image:linear-gradient(to_left,transparent,black_45%)] dark:opacity-70"
      >
        <Image
          src="/images/quran-hero-v2.png"
          alt=""
          fill
          sizes="(min-width: 1200px) 190px, (min-width: 768px) 34vw, 40vw"
          className="origin-[82%_68%] scale-[1.35] object-cover object-[86%_68%]"
        />
      </div>
    </section>
  );
}
