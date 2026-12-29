import Image from 'next/image';
import { ArrowRight, BookOpen, Play } from 'lucide-react';
import { SmartSearchBox } from '@/components/search/SmartSearchBox';
import Link from '@/components/i18n/LocaleLink';
import { IslamicPattern } from '@/components/journey/IslamicPattern';
import { getUi } from '@/lib/i18n/ui/server';

/** Dark teal hero with the Quran on a rehal, and the universal search beneath it. */
export async function HomeHero() {
  const { ui } = await getUi();
  const h = ui.homeV3;
  const button = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl px-6 text-base font-semibold transition';
  return (
    <>
      <section aria-labelledby="home-hero-heading" className="relative isolate overflow-hidden bg-[#0C302D] text-[#FAF8F2]">
        <div className="relative h-52 sm:h-64 md:absolute md:inset-y-0 md:end-0 md:h-auto md:w-[68%]">
          <Image
            src="/images/quran-hero-v2.png"
            alt={ui.home.heroImageAlt}
            fill
            priority
            sizes="(min-width: 768px) 68vw, 100vw"
            className="object-cover object-[78%_60%] [filter:sepia(0.28)_saturate(1.15)_brightness(0.82)] rtl:-scale-x-100"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0C302D] via-transparent to-transparent md:bg-gradient-to-r md:from-[#0C302D] md:via-[#0C302D]/45 rtl:md:bg-gradient-to-l" />
        </div>
        <IslamicPattern size={44} className="-z-10 text-[#B89A5F] opacity-[0.14] [mask-image:radial-gradient(420px_circle_at_0_100%,black,transparent)]" />
        <div className="qp-shell relative pb-10 pt-4 md:py-16 lg:py-24">
          <div className="max-w-md">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D8BE86] rtl:normal-case rtl:tracking-normal">{h.dailyLabel}</p>
            {/* The search phrase stays inside the same h1 as the brand line. */}
            <h1 id="home-hero-heading" className="mt-3">
              <span className="block text-balance font-serif text-[2.6rem] font-bold leading-[1.08] sm:text-6xl">{h.heroHeading}</span>
              <span className="mt-3 block text-[13px] font-medium text-[#D8BE86]">
                {ui.homeV2.heroTitle1} {ui.homeV2.heroTitle2}
              </span>
            </h1>
            <span aria-hidden className="mt-4 block h-0.5 w-14 bg-[#B89A5F]" />
            <p className="mt-4 text-base leading-relaxed text-[#DCE6E2]">{h.heroSubtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/al-fatihah" className={`${button} bg-[#B89A5F] text-[#102F2C] hover:bg-[#C9AD74]`}>
                <BookOpen className="h-5 w-5" aria-hidden />
                {ui.journey.startReading}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </Link>
              <Link href="/reciters" className={`${button} border border-[#FAF8F2]/60 hover:bg-white/10`}>
                <Play className="h-5 w-5" aria-hidden />
                {h.listen}
              </Link>
            </div>
          </div>
        </div>
      </section>
      <div role="search" aria-label={ui.journey.searchAria} className="qp-shell pt-6">
        <SmartSearchBox variant="pill" className="mx-auto max-w-2xl" placeholder={ui.homeV2.searchPlaceholder} searchButtonLabel={ui.journey.searchButton} />
      </div>
    </>
  );
}
