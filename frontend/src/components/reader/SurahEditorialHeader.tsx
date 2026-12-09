import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';

export interface SurahHeaderNeighbour {
  href: string;
  /** Visible label, e.g. "2. Al-Baqarah". */
  label: string;
  /** Screen-reader / small caption, e.g. "Previous". */
  caption: string;
}

export interface SurahHeaderJuz {
  number: number;
  label: string;
}

interface Props {
  /** One line of verified facts: number, ayah count, revelation place. */
  eyebrow: string;
  /** The page's single h1, already localized. */
  heading: ReactNode;
  /** Translated name of the Surah, shown beside the heading when available. */
  meaning?: string | null;
  arabicName: string;
  juz: SurahHeaderJuz[];
  prev: SurahHeaderNeighbour | null;
  next: SurahHeaderNeighbour | null;
  infoLabel: string;
  /** Hash target of the Surah information section. */
  infoHref: string;
  /** Reading controls (listen, translation, reading view) placed under the name. */
  children?: ReactNode;
}

/** Hairline architectural arch + corner ornaments. Pure decoration: aria-hidden, no gradients. */
function ArchOrnament() {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 240 60"
      className="mx-auto h-10 w-40 text-[rgb(var(--c-gold))] sm:h-12 sm:w-48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 58V34C20 17 36 8 56 8c20 0 28 13 28 26" opacity=".55" />
      <path d="M220 58V34c0-17-16-26-36-26-20 0-28 13-28 26" opacity=".55" />
      <path d="M84 34c0-14 10-22 36-22s36 8 36 22" />
      <path d="M96 58V38c0-9 7-14 24-14s24 5 24 14v20" opacity=".8" />
      <circle cx="120" cy="6" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Corner({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 28 28"
      className={`pointer-events-none absolute h-6 w-6 text-[rgb(var(--c-gold))] opacity-70 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
    >
      <path d="M2 26V10C2 5.6 5.6 2 10 2h16" />
      <path d="M8 26V13c0-2.8 2.2-5 5-5h13" opacity=".5" />
    </svg>
  );
}

function NeighbourLink({
  neighbour,
  side,
}: {
  neighbour: SurahHeaderNeighbour | null;
  side: 'prev' | 'next';
}) {
  if (!neighbour) return <span className="min-h-11 min-w-11" aria-hidden />;
  const Icon = side === 'prev' ? ChevronLeft : ChevronRight;
  return (
    <Link
      href={neighbour.href}
      rel={side}
      aria-label={`${neighbour.caption}: ${neighbour.label}`}
      className="group inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-2 text-sm text-ink-3 transition hover:bg-[rgb(var(--c-surface-3))] hover:text-[var(--accent)]"
    >
      {side === 'prev' ? <Icon className="h-4 w-4 rtl:rotate-180" aria-hidden /> : null}
      <span className="hidden max-w-[9rem] truncate sm:inline">{neighbour.label}</span>
      {side === 'next' ? <Icon className="h-4 w-4 rtl:rotate-180" aria-hidden /> : null}
    </Link>
  );
}

/**
 * Compact editorial Surah header: ivory parchment, deep-emerald name, antique-gold details.
 * Scoped to `.qp-journey` so it uses the finalized QuranPilot tokens (and its dark variant)
 * without re-theming the reading canvas below it. All text is real data passed in by the page.
 */
export function SurahEditorialHeader({
  eyebrow,
  heading,
  meaning,
  arabicName,
  juz,
  prev,
  next,
  infoLabel,
  infoHref,
  children,
}: Props) {
  return (
    <header className="qp-journey qp-parchment relative mb-5 mt-4 px-3 pb-4 pt-3 sm:px-6 sm:pb-5">
      <Corner className="start-2 top-2" />
      <Corner className="end-2 top-2 -scale-x-100" />

      <div className="flex items-start justify-between gap-2">
        <NeighbourLink neighbour={prev} side="prev" />
        <div className="min-w-0 flex-1 text-center">
          <ArchOrnament />
          <p className="qp-eyebrow mt-1">{eyebrow}</p>
          <span
            className="font-arabic chapter-arabic-name mt-1 block text-4xl font-bold text-[rgb(var(--qp-forest))] sm:text-5xl"
            dir="rtl"
            lang="ar"
          >
            {arabicName}
          </span>
          <h1 className="mt-1 font-serif text-lg font-bold text-ink sm:text-xl">{heading}</h1>
          {meaning ? <p className="mt-0.5 text-sm text-ink-muted">{meaning}</p> : null}
        </div>
        <NeighbourLink neighbour={next} side="next" />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs">
        {juz.map((j) => (
          <Link
            key={j.number}
            href={`/juz/${j.number}`}
            className="inline-flex min-h-8 items-center rounded-full border border-line bg-surface px-3 font-medium text-[var(--accent)] hover:border-[var(--accent)]"
          >
            {j.label}
          </Link>
        ))}
        <a
          href={infoHref}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 font-medium text-ink-2 hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <Info className="h-3.5 w-3.5" aria-hidden />
          {infoLabel}
        </a>
      </div>

      {children ? <div className="mt-3 border-t border-line pt-3">{children}</div> : null}
    </header>
  );
}
