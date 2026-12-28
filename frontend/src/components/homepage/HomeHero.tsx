import { ArrowRight, BookOpen, Play } from 'lucide-react';
import { SmartSearchBox } from '@/components/search/SmartSearchBox';
import Link from '@/components/i18n/LocaleLink';
import { IslamicPattern } from '@/components/journey/IslamicPattern';
import { getUi } from '@/lib/i18n/ui/server';
import Image from 'next/image';
import { Lantern } from './Lantern';
import { VerseOfTheDay } from './VerseOfTheDay';
import { preloadDailyAyahs } from './daily-ayah';

export async function HomeHero({ children }: { children: React.ReactNode }) {
  const [{ ui }, verses] = await Promise.all([getUi(), preloadDailyAyahs()]);
  const h = ui.homeV3;
  const button = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg px-7 text-base font-semibold transition';
  return (
    <>
      <section aria-labelledby="home-hero-heading" className="relative isolate overflow-hidden border-b border-line">
        <div className="absolute inset-y-0 end-0 -z-10 w-full opacity-25 md:w-[58%] md:opacity-100 dark:opacity-20 md:dark:opacity-60">
          <Image src="/images/quran-hero-v2.png" alt="" fill priority sizes="(min-width: 768px) 60vw, 100vw" className="object-cover object-right rtl:-scale-x-100" />
          <div className="absolute inset-0 -z-0 bg-gradient-to-r from-[rgb(var(--c-bg))] via-[rgb(var(--c-bg)/0.25)] to-transparent rtl:bg-gradient-to-l" />
          <Lantern className="absolute left-[24%] top-0 hidden h-[72%] lg:block rtl:left-auto rtl:right-[24%]" />
        </div>
        <IslamicPattern
          size={44}
          className="-z-10 text-[rgb(var(--c-gold))] opacity-50 [mask-image:radial-gradient(260px_circle_at_0_0,black,transparent)]"
        />
        <div className="qp-shell py-7 lg:py-9">
          <div className="max-w-xl">
            {/* The visible headline is the brand line; the search phrase stays inside the same h1. */}
            <h1 id="home-hero-heading">
              <span className="mb-2 block text-sm font-semibold text-[rgb(var(--qp-gold-text))]">
                {ui.homeV2.heroTitle1} {ui.homeV2.heroTitle2}
              </span>
              <span className="qp-heading block font-serif text-[2.125rem] font-bold leading-[1.15] sm:text-5xl">{h.heroHeading}</span>
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink-2 sm:text-lg">{h.heroSubtitle}</p>
            <div role="search" aria-label={ui.journey.searchAria} className="mt-4">
              <SmartSearchBox variant="pill" placeholder={ui.homeV2.searchPlaceholder} searchButtonLabel={ui.journey.searchButton} />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/al-fatihah" className={`${button} bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[rgb(var(--qp-brand))]`}>
                <BookOpen className="h-5 w-5" aria-hidden />
                {ui.journey.startReading}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </Link>
              <Link href="/reciters" className={`${button} border border-[var(--accent)] bg-surface text-[var(--accent)] hover:bg-surface-3`}>
                <Play className="h-5 w-5" aria-hidden />
                {h.listen}
              </Link>
            </div>
          </div>
        </div>
      </section>
      <div className="qp-shell grid grid-cols-[minmax(0,1fr)] items-stretch gap-5 pt-5 lg:grid-cols-[minmax(0,36fr)_minmax(0,64fr)]">
        <VerseOfTheDay preloaded={verses} className="w-full" />
        {children}
      </div>
    </>
  );
}
