import Link from '@/components/i18n/LocaleLink';
import { ChevronRight } from 'lucide-react';
import type { UiDict } from '@/lib/i18n/ui/en';
import { IslamicPattern, ARCH_PATH } from '@/components/journey/IslamicPattern';
import { CollectionHeroActions } from './CollectionHeroActions';

type Crumb = { name: string; href: string };

/** Compact emerald banner: breadcrumb, title, description, real totals, actions. */
export function CollectionHero({
  c,
  slug,
  crumbs,
  title,
  description,
  surahCount,
  ayahCount,
  partial,
  calligraphy,
  firstSectionId,
}: {
  c: UiDict['collection'];
  slug: string;
  crumbs: Crumb[];
  title: string;
  description: string;
  surahCount: number;
  ayahCount: number;
  partial: boolean;
  /** Verified Arabic surah name from the surah table, shown as quiet decoration. */
  calligraphy: string;
  firstSectionId: string;
}) {
  return (
    <section
      aria-labelledby="collection-title"
      className="relative overflow-hidden bg-[rgb(var(--qp-forest))] text-[#F8F5EE]"
    >
      <IslamicPattern className="text-[rgb(var(--qp-gold-muted))] opacity-[0.07]" />
      <div className="relative mx-auto grid w-full max-w-[1400px] items-center gap-6 px-4 py-7 sm:px-8 md:grid-cols-[minmax(0,1fr)_auto] lg:px-12 lg:py-9">
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="text-xs text-[#D9E3DC]">
            <ol className="flex flex-wrap items-center gap-1">
              {crumbs.map((crumb, i) => {
                const last = i === crumbs.length - 1;
                return (
                  <li key={crumb.href} className="flex items-center gap-1">
                    {i > 0 && <ChevronRight className="h-3 w-3 shrink-0 rtl:rotate-180" aria-hidden />}
                    {last ? (
                      <span aria-current="page" className="font-medium text-white">
                        {crumb.name}
                      </span>
                    ) : (
                      <Link href={crumb.href} className="hover:text-white hover:underline">
                        {crumb.name}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--qp-gold-muted))]">
            {c.eyebrow}
          </p>
          <h1
            id="collection-title"
            className="mt-2 max-w-3xl font-serif text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-[2.125rem]"
          >
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#D9E3DC] sm:text-[15px]">{description}</p>
          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-2">
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#C5D3CA]">{c.surahsStat}</dt>
              <dd className="font-serif text-xl font-bold text-white">{surahCount}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#C5D3CA]">
                {partial ? c.versesShownStat : c.ayahsStat}
              </dt>
              <dd className="font-serif text-xl font-bold text-white">{ayahCount}</dd>
            </div>
          </dl>
          <CollectionHeroActions slug={slug} firstSectionId={firstSectionId} labels={c} />
        </div>

        {/* Quiet arch with verified calligraphy: decorative only. */}
        <div aria-hidden className="relative hidden h-40 w-32 shrink-0 md:block lg:h-44 lg:w-36">
          <svg viewBox="0 0 100 120" className="absolute inset-0 h-full w-full" focusable="false">
            <path d={ARCH_PATH} fill="rgb(255 255 255 / 0.05)" stroke="rgb(var(--qp-gold-muted))" strokeWidth="1.2" />
            <path
              d="M12 120 V58 C12 38 34 24 50 14 C66 24 88 38 88 58 V120"
              fill="none"
              stroke="rgb(var(--qp-gold-muted))"
              strokeOpacity="0.45"
              strokeWidth="0.8"
            />
          </svg>
          <span
            lang="ar"
            dir="rtl"
            translate="no"
            className="font-arabic absolute inset-x-0 bottom-9 text-center text-[26px] leading-none text-[rgb(var(--qp-gold-muted))] lg:text-[30px]"
          >
            {calligraphy}
          </span>
        </div>
      </div>
    </section>
  );
}
