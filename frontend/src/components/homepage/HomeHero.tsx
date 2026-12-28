import { ArrowRight, BookOpen, Headphones } from 'lucide-react';
import { SmartSearchBox } from '@/components/search/SmartSearchBox';
import Link from '@/components/i18n/LocaleLink';
import { IslamicPattern } from '@/components/journey/IslamicPattern';
import { getUi } from '@/lib/i18n/ui/server';
import { MosqueSkyline } from './Ornaments';
import { VerseOfTheDay } from './VerseOfTheDay';
import { preloadDailyAyahs } from './daily-ayah';

export async function HomeHero() {
  const [{ ui }, verses] = await Promise.all([getUi(), preloadDailyAyahs()]);
  const h = ui.homeV3;
  const button = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg px-7 text-base font-semibold transition';
  return (
    <section aria-labelledby="home-hero-heading" className="relative isolate overflow-hidden border-b border-line">
      <IslamicPattern
        size={44}
        className="-z-10 text-[rgb(var(--c-gold))] opacity-30 [mask-image:radial-gradient(180px_circle_at_0_0,black,transparent),radial-gradient(180px_circle_at_100%_0,black,transparent)]"
      />
      <MosqueSkyline className="absolute bottom-0 start-0 -z-10 hidden h-28 w-[26rem] text-[rgb(var(--c-gold))] opacity-[0.14] sm:block" />
      <div className="qp-shell grid grid-cols-[minmax(0,1fr)] items-center gap-6 pt-6 lg:grid-cols-[minmax(0,52fr)_minmax(0,48fr)] lg:gap-10">
        <div className="min-w-0 lg:pb-16">
          {/* The visible headline is the brand line; the search phrase stays inside the same h1. */}
          <h1 id="home-hero-heading">
            <span className="mb-2 block text-sm font-semibold text-[rgb(var(--qp-gold-text))]">
              {ui.homeV2.heroTitle1} {ui.homeV2.heroTitle2}
            </span>
            <span className="qp-heading block font-serif text-[2.125rem] font-bold leading-[1.15] sm:text-5xl lg:text-[2.5rem] xl:text-[3rem] 2xl:text-[3.5rem]">
              {h.heroHeading}
            </span>
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-2 sm:text-lg">{h.heroSubtitle}</p>
          <div role="search" aria-label={ui.journey.searchAria} className="mt-5 lg:max-w-xl">
            <SmartSearchBox variant="pill" placeholder={ui.homeV2.searchPlaceholder} searchButtonLabel={ui.journey.searchButton} />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/al-fatihah" className={`${button} bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[rgb(var(--qp-brand))]`}>
              <BookOpen className="h-5 w-5" aria-hidden />
              {ui.journey.startReading}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
            </Link>
            <Link href="/reciters" className={`${button} border border-line-strong bg-surface text-ink hover:border-[var(--accent)] hover:text-[var(--accent)]`}>
              <Headphones className="h-5 w-5" aria-hidden />
              {h.listen}
            </Link>
          </div>
        </div>
        <VerseOfTheDay preloaded={verses} className="mx-auto w-full max-w-xl" />
      </div>
    </section>
  );
}
