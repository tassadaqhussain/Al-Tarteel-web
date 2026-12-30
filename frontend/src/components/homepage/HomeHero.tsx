import { ArrowRight, BookOpen, Play } from 'lucide-react';
import Image from 'next/image';
import { SmartSearchBox } from '@/components/search/SmartSearchBox';
import Link from '@/components/i18n/LocaleLink';
import { IslamicPattern } from '@/components/journey/IslamicPattern';
import { getUi } from '@/lib/i18n/ui/server';

export async function HomeHero() {
  const { ui } = await getUi();
  const h = ui.homeV3;
  const button =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition sm:min-h-12 sm:px-6 sm:text-[15px]';

  return (
    <>
      <section
        aria-labelledby="home-hero-heading"
        className="relative isolate overflow-hidden bg-[#064536] text-[#F8F5EE] dark:bg-[#083328]"
      >
        {/* Right-side hero photography blended into deep forest emerald */}
        <div className="pointer-events-none absolute inset-y-0 end-0 -z-10 w-full opacity-35 md:w-[62%] md:opacity-95">
          <Image
            src="/images/quran-hero-v2.png"
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 62vw, 100vw"
            className="object-cover object-right rtl:-scale-x-100"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#064536] via-[#064536]/80 to-transparent dark:from-[#083328] dark:via-[#083328]/80 rtl:bg-gradient-to-l" />
        </div>

        <IslamicPattern
          size={48}
          className="-z-10 text-[#D8C49A] opacity-[0.07] [mask-image:radial-gradient(320px_circle_at_15%_30%,black,transparent)]"
        />

        <div className="qp-shell py-10 sm:py-14 lg:py-16">
          <div className="max-w-lg">
            <h1
              id="home-hero-heading"
              className="font-serif text-[2.25rem] font-bold leading-[1.1] tracking-tight text-[#F8F5EE] sm:text-5xl lg:text-[54px]"
            >
              {h.heroHeading}
            </h1>
            <p className="mt-3.5 max-w-md text-[15px] leading-relaxed text-[#F8F5EE]/85 sm:text-base">
              {h.heroSubtitle}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/al-fatihah"
                className={`${button} bg-[#D8C49A] text-[#172620] hover:bg-[#e5d5b3]`}
              >
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{ui.journey.startReading}</span>
                <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
              </Link>
              <Link
                href="/reciters"
                className={`${button} border border-[#F8F5EE]/35 bg-[#043C30]/60 text-[#F8F5EE] hover:border-[#D8C49A]`}
              >
                <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{h.listen}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Centered search bar below hero */}
      <div className="qp-shell pt-6 sm:pt-7">
        <div role="search" aria-label={ui.journey.searchAria} className="mx-auto max-w-2xl">
          <SmartSearchBox
            variant="pill"
            placeholder={ui.homeV2.searchPlaceholder}
            searchButtonLabel={ui.journey.searchButton}
          />
        </div>
      </div>
    </>
  );
}
