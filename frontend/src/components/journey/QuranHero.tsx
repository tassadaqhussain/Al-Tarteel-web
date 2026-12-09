import Image from 'next/image';
import Link from '@/components/i18n/LocaleLink';
import { ArrowRight, Headphones } from 'lucide-react';
import { getUi } from '@/lib/i18n/ui/server';
import { RECITERS_DIRECTORY } from '@/lib/reciters-data';
import { LEARNING_PLANS } from '@/lib/learning-plans';
import { fmt } from '@/lib/i18n/format';
import { IslamicPattern } from './IslamicPattern';
import { QuranGlobalSearch } from './QuranGlobalSearch';

export async function QuranHero() {
  const { ui } = await getUi();
  const j = ui.journey;
  const stats = [
    { value: 114, label: j.statSurahs },
    { value: 30, label: j.statJuz },
    { value: RECITERS_DIRECTORY.length, label: j.statReciters },
    { value: LEARNING_PLANS.length, label: j.statPlans },
  ];

  return (
    <section
      aria-labelledby="journey-hero-heading"
      className="relative isolate overflow-hidden border-b border-line max-lg:border-0"
    >
      <IslamicPattern className="-z-10 text-[rgb(var(--c-gold))] opacity-[0.12] [mask-image:linear-gradient(to_left,black,transparent_70%)]" />
      <div className="mx-auto grid w-full max-w-none items-center gap-8 px-4 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-16 2xl:px-20">
        <div className="lg:col-span-7">
          <p className="qp-eyebrow max-lg:hidden">{j.eyebrow}</p>
          <h1
            id="journey-hero-heading"
            className="mt-3 font-serif max-lg:sr-only text-[2.25rem] font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]"
          >
            {j.heroLine1}
            <span className="block text-[var(--accent)]">{j.heroLine2}</span>
          </h1>
          <p className="mt-4 max-w-xl text-base max-lg:hidden leading-relaxed text-ink-2 sm:text-lg">{j.heroBody}</p>

          <div className="mt-6 flex flex-wrap gap-3 max-lg:hidden">
            <Link
              href="/surahs"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-contrast)] transition hover:opacity-90"
            >
              {j.startReading}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
            </Link>
            <Link
              href="/reciters"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-[rgb(var(--c-gold))] bg-surface px-6 text-sm font-semibold text-ink transition hover:bg-surface-2"
            >
              <Headphones className="h-4 w-4 text-[var(--accent)]" aria-hidden />
              {j.listenToQuran}
            </Link>
          </div>
          <p className="mt-4 text-sm max-lg:hidden">
            <Link href="/tools" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-[var(--accent)] hover:underline">
              {ui.tools.shortcut}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
            </Link>
          </p>

          <dl
            aria-label={j.featureStripAria}
            className="mt-7 grid max-w-xl grid-cols-4 max-lg:hidden divide-x divide-line rtl:divide-x-reverse border-y border-line py-3"
          >
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col px-2 text-center first:ps-0 last:pe-0 sm:px-4">
                <dt className="order-2 text-[11px] font-medium text-ink-muted sm:text-xs">{s.label}</dt>
                <dd className="order-1 font-serif text-xl font-bold text-ink sm:text-2xl">{fmt('{n}', { n: s.value })}</dd>
              </div>
            ))}
          </dl>

          <QuranGlobalSearch className="mt-7 max-w-2xl max-lg:hidden" />
        </div>

        <div className="relative hidden lg:col-span-5 lg:block">
          <div className="qp-arch relative mx-auto aspect-[4/5] w-full max-w-[460px] overflow-hidden border border-[rgb(var(--c-gold))]/70 bg-surface-2 p-1.5">
            <div className="qp-arch relative h-full w-full overflow-hidden">
              <Image
                src="/images/quran-hero-v2.png"
                alt={ui.home.heroImageAlt}
                fill
                priority
                fetchPriority="high"
                quality={75}
                sizes="(min-width: 1440px) 460px, 34vw"
                className="object-cover object-[78%_62%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--c-bg))]/40 via-transparent to-transparent" aria-hidden />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
