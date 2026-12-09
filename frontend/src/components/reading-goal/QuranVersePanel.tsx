import Link from '@/components/i18n/LocaleLink';
import { ArrowRight } from 'lucide-react';
import { OrnamentalDivider } from '@/components/journey/IslamicPattern';
import type { UiDict } from '@/lib/i18n/ui/en';

/** Parchment panel for the existing verse (73:4). Text is passed in from the verified Quran dataset. */
export function QuranVersePanel({
  rj,
  arabic,
  translation,
}: {
  rj: UiDict['readingJourney'];
  arabic: string;
  translation: string;
}) {
  return (
    <section aria-labelledby="journey-verse" className="qp-parchment mt-10 p-5 text-center sm:p-7">
      <p id="journey-verse" className="qp-eyebrow">
        {rj.versePanelEyebrow}
      </p>
      <OrnamentalDivider className="mx-auto my-3 h-4 w-32" />
      <p lang="ar" dir="rtl" className="font-arabic text-[28px] leading-[2.1] text-ink sm:text-[34px]">
        {arabic}
      </p>
      <p className="mx-auto mt-2 max-w-xl text-[15px] italic leading-7 text-ink-2">{translation}</p>
      <p className="mt-2 text-xs font-medium text-[rgb(var(--qp-gold-text))]">{rj.verseRef}</p>
      <Link
        href="/al-muzzammil/4"
        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)] hover:opacity-90"
      >
        {rj.readVerse}
        <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
      </Link>
    </section>
  );
}
