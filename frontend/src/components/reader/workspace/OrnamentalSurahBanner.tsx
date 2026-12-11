import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { IslamicOrnamentalFrame } from './ornaments';
import { ListenSurahButton } from './ListenSurahButton';

interface Props {
  surahNumber: number;
  /** One line of verified facts: number, revelation place, ayah count. */
  facts: string;
  /** The page's single h1, already localized. */
  heading: ReactNode;
  meaning?: string | null;
  arabicName: string;
  juz: { number: number; label: string }[];
  /** Mushaf page / juz / hizb of the first verse shown, when known. */
  position?: string | null;
  infoLabel: string;
  infoHref: string;
}

/** The reader's signature Surah introduction. Server-rendered; all text is passed-in data. */
export function OrnamentalSurahBanner({
  surahNumber,
  facts,
  heading,
  meaning,
  arabicName,
  juz,
  position,
  infoLabel,
  infoHref,
}: Props) {
  return (
    <header className="mb-4">
      <IslamicOrnamentalFrame>
        <div className="flex min-h-[220px] flex-col items-center justify-center px-8 py-5 text-center sm:px-24 lg:min-h-[240px]">
          <span className="font-arabic chapter-arabic-name block text-4xl text-[rgb(var(--qr-emerald))] lg:text-5xl" dir="rtl" lang="ar">
            {arabicName}
          </span>
          <h1 className="qp-heading mt-1 font-serif text-xl font-bold sm:text-2xl">{heading}</h1>
          {meaning ? <p className="mt-0.5 text-sm text-ink-3">{meaning}</p> : null}
          <p className="mt-1.5 text-[13px] font-medium text-[rgb(var(--qr-gold-text))]">{facts}</p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-x-3 text-xs text-ink-muted">
            {juz.map((j) => (
              <Link key={j.number} href={`/juz/${j.number}`} className="inline-flex min-h-7 items-center underline-offset-4 hover:text-[var(--accent)] hover:underline">
                {j.label}
              </Link>
            ))}
            {position ? <span>{position}</span> : null}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <ListenSurahButton surahNumber={surahNumber} />
            <a
              href={infoHref}
              className="qr-hide-focus inline-flex min-h-11 items-center gap-2 rounded-lg border border-[rgb(var(--qr-gold)/0.7)] bg-surface px-4 text-sm font-medium text-ink hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Info className="h-4 w-4" aria-hidden />
              {infoLabel}
            </a>
          </div>
        </div>
      </IslamicOrnamentalFrame>
    </header>
  );
}
