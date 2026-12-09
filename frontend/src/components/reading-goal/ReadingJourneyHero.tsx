import Image from 'next/image';
import { IslamicPattern } from '@/components/journey/IslamicPattern';
import type { UiDict } from '@/lib/i18n/ui/en';

export function ReadingJourneyHero({ rj }: { rj: UiDict['readingJourney'] }) {
  return (
    <section
      aria-labelledby="journey-heading"
      className="relative isolate overflow-hidden bg-[rgb(var(--qp-forest))] text-[#F8F5EE]"
    >
      <IslamicPattern className="-z-10 text-[rgb(var(--qp-gold-muted))] opacity-[0.07]" />
      <div className="mx-auto grid max-w-[1400px] items-center gap-4 px-4 py-6 sm:px-8 md:grid-cols-[minmax(0,1fr)_auto] lg:px-12 lg:py-7">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--qp-gold-muted))]">
            {rj.eyebrow}
          </p>
          <h1 id="journey-heading" className="mt-2 font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
            {rj.heading}
          </h1>
          <p className="mt-1 font-serif text-lg font-semibold text-[rgb(var(--qp-gold-muted))] sm:text-xl">
            {rj.subheading}
          </p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#D9E3DC] sm:text-[15px]">{rj.support}</p>
        </div>
        <div className="hidden md:block">
          <div className="qp-arch relative h-[170px] w-[140px] overflow-hidden border border-[rgb(var(--qp-gold-muted))]/70 p-1.5 lg:h-[190px] lg:w-[155px]">
            <div className="qp-arch relative h-full w-full overflow-hidden">
              <Image
                src="/images/quran-hero-v2.png"
                alt={rj.heroImageAlt}
                fill
                priority
                quality={75}
                sizes="155px"
                className="object-cover object-[78%_62%]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
