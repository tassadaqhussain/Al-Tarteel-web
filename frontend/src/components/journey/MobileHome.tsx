'use client';

import Link from '@/components/i18n/LocaleLink';
import { ArrowRight, BookOpen, Brain, GraduationCap, Headphones } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { getAyahPath } from '@/lib/surah-meta';
import { IslamicArchTile } from './IslamicArchTile';
import { QuranJourneyCompass } from './QuranJourneyCompass';
import { QuranSectionHeading } from './QuranSectionHeading';
import { useJourneyProgress } from './useJourney';

/** Phone-only greeting + journey compass. */
export function MobileWelcome() {
  const ui = useUi();
  const j = ui.journey;
  return (
    <section aria-label={j.greeting} className="px-4 pt-5 lg:hidden">
      <p className="font-serif text-2xl font-bold text-ink">{j.greeting}</p>
      <p className="mt-1 text-sm text-ink-2">{j.greetingSub}</p>
      <div className="mt-4">
        <QuranJourneyCompass />
      </div>
      <Link href="/tools" className="qp-card mt-3 flex min-h-12 items-center justify-between gap-3 px-4 text-sm font-semibold text-ink">
        <span>{ui.tools.shortcut}</span>
        <ArrowRight className="h-4 w-4 text-[var(--accent)] rtl:rotate-180" aria-hidden />
      </Link>
    </section>
  );
}

/** Four arch-shaped quick actions (phones only). */
export function MobileQuickActions() {
  const j = useUi().journey;
  const icon = 'h-6 w-6';
  return (
    <nav aria-label={j.exploreTitle} className="grid grid-cols-4 gap-2 lg:hidden">
      <IslamicArchTile href="/surahs" label={j.tileRead} icon={<BookOpen className={icon} strokeWidth={1.5} />} />
      <IslamicArchTile href="/reciters" label={j.tileListen} icon={<Headphones className={icon} strokeWidth={1.5} />} />
      <IslamicArchTile href="/hifz" label={j.tileMemorize} icon={<Brain className={icon} strokeWidth={1.5} />} />
      <IslamicArchTile href="/tajweed" label={j.tileTajweed} icon={<GraduationCap className={icon} strokeWidth={1.5} />} />
    </nav>
  );
}

/** Phone-only list of the latest real bookmarks. Renders nothing when there are none. */
export function MobileRecentBookmarks() {
  const j = useUi().journey;
  const p = useJourneyProgress();
  if (!p.mounted || p.recentBookmarks.length === 0) return null;
  return (
    <section aria-labelledby="recent-bookmarks-title" className="mx-auto w-full max-w-none px-4 pt-10 lg:hidden">
      <QuranSectionHeading id="recent-bookmarks-title" title={j.recentBookmarks} href="/my-quran" hrefLabel={j.seeAll} />
      <ul className="qp-card divide-y divide-line">
        {p.recentBookmarks.map((b) => (
          <li key={b.id}>
            <Link href={getAyahPath(b.surahNumber, b.ayahNumber)} className="flex min-h-12 items-center justify-between gap-3 px-4 py-2">
              <span className="text-sm font-semibold text-ink">{b.surahName}</span>
              <span className="text-xs text-ink-muted">
                {b.surahNumber}:{b.ayahNumber}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
