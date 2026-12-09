import { Calendar, FileText } from 'lucide-react';

interface LegalPageHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  documentLabel: string;
  lastUpdated: string;
  effectiveDate?: string;
}

/**
 * Compact deep emerald hero banner for legal & transparency pages.
 * Features muted gold architectural arch + shield line artwork on desktop.
 */
export function LegalPageHero({
  eyebrow,
  title,
  subtitle,
  documentLabel,
  lastUpdated,
  effectiveDate,
}: LegalPageHeroProps) {
  return (
    <section
      aria-labelledby="legal-hero-heading"
      data-legal-no-print
      className="relative overflow-hidden rounded-xl border border-[#D8C49A]/30 bg-[#064536] px-6 py-7 text-[#F8F5EE] dark:border-[#C7AB72]/25 dark:bg-[#0A3E31] sm:px-8 sm:py-8 lg:min-h-[216px] lg:px-10"
    >
      <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D8C49A]">
            {eyebrow}
          </p>
          <h1
            id="legal-hero-heading"
            className="mt-2 font-serif text-2xl font-bold tracking-tight text-[#F8F5EE] sm:text-3xl lg:text-[34px] lg:leading-[1.18]"
          >
            {title}
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#F8F5EE]/85 sm:text-[15px]">
            {subtitle}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#D8C49A]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {documentLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Last updated: {lastUpdated}
            </span>
            {effectiveDate && (
              <span className="inline-flex items-center gap-1.5">
                Effective: {effectiveDate}
              </span>
            )}
          </div>
        </div>

        {/* Refined shield inside a subtle Islamic pointed arch — lightweight muted gold SVG */}
        <div
          data-legal-decorative
          aria-hidden="true"
          className="hidden shrink-0 items-center justify-center lg:flex"
        >
          <svg
            width="136"
            height="156"
            viewBox="0 0 136 156"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-[#D8C49A]"
          >
            {/* Outer pointed Islamic architectural arch */}
            <path
              d="M8 148V64C8 35.5 40 16 68 4C96 16 128 35.5 128 64V148H8Z"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.25"
            />
            {/* Inner arch line */}
            <path
              d="M17 148V66C17 41.5 44 24.5 68 13.5C92 24.5 119 41.5 119 66V148"
              stroke="currentColor"
              strokeOpacity="0.24"
              strokeWidth="1"
            />
            {/* Subtle top geometric star */}
            <circle cx="68" cy="28" r="2.2" fill="currentColor" fillOpacity="0.65" />
            {/* Refined shield emblem */}
            <path
              d="M68 46L44 56V79C44 96.5 54.2 111.5 68 118C81.8 111.5 92 96.5 92 79V56L68 46Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Checkmark inside shield */}
            <path
              d="M58.5 81L65 87.5L78 73.5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
