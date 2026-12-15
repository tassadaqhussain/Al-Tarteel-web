import { SmartSearchBox } from '@/components/search/SmartSearchBox';
import Link from '@/components/i18n/LocaleLink';
import { IslamicPattern } from '@/components/journey/IslamicPattern';
import { getUi } from '@/lib/i18n/ui/server';
import { PopularSurahLinks } from './PopularSurahLinks';
import { VerseOfTheDay } from './VerseOfTheDay';
import { preloadDailyAyahs } from './daily-ayah';

export async function HomeHero() {
  const [{ ui }, verses] = await Promise.all([getUi(), preloadDailyAyahs()]);
  const h = ui.homeV2;
  return (
    <section aria-labelledby="home-hero-heading" className="relative isolate">
      <IslamicPattern
        size={48}
        className="-z-10 text-[rgb(var(--c-gold))] opacity-[0.16] [mask-image:radial-gradient(260px_circle_at_0_0,black,transparent),radial-gradient(260px_circle_at_100%_100%,black,transparent)]"
      />
      <div className="qp-shell grid grid-cols-[minmax(0,1fr)] items-center gap-5 py-4 lg:py-5 lg:grid-cols-[minmax(0,46fr)_minmax(0,54fr)] lg:gap-10">
        <div className="min-w-0">
          <h1
            id="home-hero-heading"
            className="qp-heading font-serif text-[1.75rem] font-bold leading-[1.15] min-[360px]:text-[1.875rem] sm:text-[2.5rem] lg:text-[2.125rem] xl:text-[2.875rem] 2xl:text-[3.25rem]"
          >
            <span className="block">{h.heroTitle1}</span> <span className="block">{h.heroTitle2}</span>
          </h1>
          <span aria-hidden className="mt-4 block h-[3px] w-14 rounded-full bg-[rgb(var(--qp-coral))]" />
          <p className="mt-4 max-w-md text-[15px] max-lg:max-w-none leading-relaxed text-ink-2 sm:text-base">{h.heroBody}</p>
          <div role="search" aria-label={ui.journey.searchAria} className="mt-5 lg:max-w-xl">
            <SmartSearchBox variant="pill" placeholder={h.searchPlaceholder} searchButtonLabel={ui.journey.searchButton} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/al-fatihah"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)] transition hover:bg-[rgb(var(--qp-brand))]"
            >
              {ui.journey.startReading} Al-Fatihah
            </Link>
            <Link
              href="/surahs"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-line-strong bg-surface px-5 text-sm font-semibold text-ink transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {h.viewAllSurahs}
            </Link>
          </div>
          <PopularSurahLinks label={ui.journey.popularSurahs} />
        </div>
        <VerseOfTheDay preloaded={verses} />
      </div>
    </section>
  );
}
