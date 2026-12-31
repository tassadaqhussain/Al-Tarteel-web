import { ArrowRight, BookOpen, PlayCircle } from 'lucide-react';
import Image from 'next/image';
import { SmartSearchBox } from '@/components/search/SmartSearchBox';
import Link from '@/components/i18n/LocaleLink';
import type { AppLocale } from '@/lib/i18n/app-locales';
import { getLandingCopy } from '@/lib/i18n/landing-copy';
import { getUi } from '@/lib/i18n/ui/server';

export async function HomeHero({ locale }: { locale?: AppLocale }) {
  const { locale: reqLocale, ui } = await getUi();
  const activeLocale = locale ?? reqLocale;
  const c = getLandingCopy(activeLocale, ui);

  return (
    <>
      <section
        aria-labelledby="home-hero-heading"
        className="relative isolate w-full overflow-hidden bg-[#123F3B] text-[#FAF8F2]"
      >
        {/* Full-bleed cinematic photography (flips cleanly in RTL so open Quran stays opposite the text) */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <Image
            src="/images/home-hero-quran.jpg"
            alt="Open Holy Qur'an resting on a carved wooden rehal in warm golden sunlight"
            fill
            priority
            quality={90}
            sizes="100vw"
            className="object-cover object-[72%_center] rtl:-scale-x-100 sm:object-[66%_center] lg:object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0C302D]/95 via-[#123F3B]/78 to-[#123F3B]/15 rtl:bg-gradient-to-l md:from-[#0C302D]/95 md:via-[#123F3B]/68 md:to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#092421]/60 to-transparent"
          />
        </div>

        <div className="mx-auto w-full max-w-[1040px] px-4 py-11 sm:px-6 sm:py-14 lg:py-[72px]">
          <div className="max-w-[470px]">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D8BE84]">
              <span aria-hidden="true" className="h-px w-5 bg-[#B89A5F]" />
              <span>{c.eyebrow}</span>
            </p>

            <h1
              id="home-hero-heading"
              className="mt-3 font-serif text-[2.25rem] font-bold leading-[1.1] tracking-[-0.02em] text-[#FAF8F2] sm:text-[2.9rem] lg:text-[3.25rem]"
            >
              {c.heroTitleLine1}
              <br />
              {c.heroTitleLine2}
            </h1>

            <p className="mt-3.5 max-w-[410px] text-[15px] leading-relaxed text-[#D8E3DF] sm:text-base">
              {c.heroSubtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/al-fatihah"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#BA9A5A] to-[#9E7E42] px-5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(0,0,0,0.22)] ring-1 ring-inset ring-[#E5CE9A]/40 transition hover:from-[#C4A567] hover:to-[#A88749] sm:h-12 sm:px-6 sm:text-[15px]"
              >
                <BookOpen className="h-4 w-4 text-[#FFF8E7]" strokeWidth={1.9} aria-hidden="true" />
                <span>{c.startReading}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" strokeWidth={2} aria-hidden="true" />
              </Link>

              <Link
                href="/reciters"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#F0E7D5]/45 bg-[#0C302D]/65 px-5 text-sm font-semibold text-[#FAF8F2] backdrop-blur-sm transition hover:border-[#F0E7D5]/80 hover:bg-[#0C302D]/90 sm:h-12 sm:px-6 sm:text-[15px]"
              >
                <PlayCircle className="h-4 w-4 text-[#D8BE84]" strokeWidth={1.9} aria-hidden="true" />
                <span>{c.listen}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Prominent universal search bar directly beneath the hero */}
      <div className="mx-auto w-full max-w-[1040px] px-4 pb-1 pt-5 sm:px-6 sm:pt-6">
        <div role="search" aria-label={ui.journey.searchAria} className="mx-auto max-w-[680px]">
          <SmartSearchBox
            variant="landing"
            placeholder={c.searchPlaceholder}
            searchButtonLabel={ui.journey.searchButton}
          />
        </div>
      </div>
    </>
  );
}
