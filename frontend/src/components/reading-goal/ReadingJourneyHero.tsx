import Image from 'next/image';
import { PageHeading } from '@/components/page/PageHeading';
import type { UiDict } from '@/lib/i18n/ui/en';

export function ReadingJourneyHero({ rj }: { rj: UiDict['readingJourney'] }) {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pt-4 sm:px-8 lg:px-12">
      <PageHeading
        titleId="journey-heading"
        eyebrow={rj.eyebrow}
        title={rj.heading}
        intro={rj.support}
        aside={
        <div className="hidden md:block">
          <div className="qp-arch relative h-[170px] w-[140px] overflow-hidden border border-[rgb(var(--qp-gold-muted))]/70 p-1.5 lg:h-[190px] lg:w-[155px]">
            <div className="qp-arch relative h-full w-full overflow-hidden">
              <Image
                src="/images/quran-hero-v2.png"
                alt={rj.heroImageAlt}
                fill
                priority
                quality={75}
                sizes="340px"
                className="object-cover object-[78%_62%]"
              />
            </div>
          </div>
        </div>
        }
      >
        <p className="mt-2 font-serif text-lg font-semibold text-[rgb(var(--qp-gold-text))] sm:text-xl">{rj.subheading}</p>
      </PageHeading>
    </div>
  );
}
