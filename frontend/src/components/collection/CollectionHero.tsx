import Image from 'next/image';
import Link from '@/components/i18n/LocaleLink';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import type { UiDict } from '@/lib/i18n/ui/en';
import { CollectionHeroActions } from './CollectionHeroActions';

type Crumb = { name: string; href: string };

/** Gold geometric corner: nested squares and a star, drawn once and mirrored. */
function GoldCorner({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 64 64"
      className={`pointer-events-none absolute h-12 w-12 sm:h-16 sm:w-16 ${className}`}
      fill="none"
      stroke="rgb(var(--qc-play-gold))"
      strokeWidth="1"
      opacity="0.55"
    >
      <path d="M2 62V2h60" />
      <path d="M8 48V8h40" />
      <path d="M14 14h14v14H14zM21 11.1L30.9 21 21 30.9 11.1 21z" />
      <path d="M2 40l6-6M40 2l-6 6" />
    </svg>
  );
}

/** Compact emerald banner: way back, title, tagline, real totals and actions. */
export function CollectionHero({
  c,
  slug,
  crumbs,
  title,
  surahCount,
  ayahCount,
  partial,
  firstSectionId,
}: {
  c: UiDict['collection'];
  slug: string;
  crumbs: Crumb[];
  title: string;
  surahCount: number;
  ayahCount: number;
  partial: boolean;
  firstSectionId: string;
}) {
  // The h1 keeps its full wording; only the part after the colon is set smaller.
  const colon = title.indexOf(':');
  const main = colon > 0 ? title.slice(0, colon) : title;
  const rest = colon > 0 ? title.slice(colon) : '';
  const tagline = (c.taglines as Record<string, string>)[slug] ?? c.heroSubtitle;
  const surahs = surahCount === 1 ? c.surahCountOne : c.surahCount.replace('{n}', String(surahCount));
  const ayahs = partial
    ? `${c.versesShownStat}: ${ayahCount}`
    : ayahCount === 1
      ? c.ayahCountOne
      : c.ayahCount.replace('{n}', String(ayahCount));

  return (
    <section aria-labelledby="collection-title" className="qc-shell pt-3">
      <div className="qc-hero relative isolate overflow-hidden rounded-[12px] border border-[rgb(var(--qr-gold)/0.6)] bg-[rgb(var(--qc-hero))] text-[#FAF7F1]">
        <div aria-hidden className="absolute inset-y-0 end-0 -z-10 w-[34%] opacity-60 sm:w-[35%] sm:opacity-100">
          <Image
            src="/images/quran-hero-v2.png"
            alt=""
            fill
            priority
            quality={75}
            sizes="(max-width: 640px) 34vw, 35vw"
            className="object-cover object-[70%_60%]"
          />
          <span className="absolute inset-0 bg-gradient-to-r from-[rgb(var(--qc-hero))] via-[rgb(var(--qc-hero)/0.45)] to-transparent rtl:bg-gradient-to-l" />
        </div>
        <GoldCorner className="left-1 top-1" />
        <GoldCorner className="bottom-1 left-1 -scale-y-100" />
        <GoldCorner className="right-1 top-1 -scale-x-100" />
        <GoldCorner className="bottom-1 right-1 -scale-100" />

        <div className="flex min-h-[230px] flex-col justify-center px-5 py-4 sm:px-10 sm:py-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#DCE7E1]">
            <Link href="/surahs#surah-collections" className="inline-flex min-h-8 items-center gap-1.5 font-semibold hover:text-white hover:underline">
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
              {c.backToCollections}
            </Link>
            <nav aria-label="Breadcrumb" className="hidden sm:block">
              <ol className="flex flex-wrap items-center gap-1">
                {crumbs.map((crumb, i) => {
                  const last = i === crumbs.length - 1;
                  return (
                    <li key={crumb.href} className="flex items-center gap-1">
                      {i > 0 && <ChevronRight className="h-3 w-3 shrink-0 rtl:rotate-180" aria-hidden />}
                      {last ? (
                        <span aria-current="page">{crumb.name}</span>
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
          </div>
          <h1 id="collection-title" className="qc-title mt-1 max-w-[74%] font-serif text-white sm:max-w-[64%]">
            <span className="block text-[28px] font-bold leading-tight sm:text-[34px] lg:text-[38px]">{main}</span>
            {rest && (
              <span className="block text-[13px] font-normal leading-6 text-[#DCE7E1] sm:text-sm">
                <span className="sr-only">: </span>
                {rest.slice(1).trim()}
              </span>
            )}
          </h1>
          <p className="mt-1 max-w-[74%] text-[15px] leading-6 text-[#FAF7F1] sm:max-w-[64%]">{tagline}</p>
          <p className="mt-1 text-[13px] font-semibold text-[rgb(var(--qc-play-gold))]">
            {surahs} · {ayahs}
          </p>
          <CollectionHeroActions slug={slug} firstSectionId={firstSectionId} labels={c} />
        </div>
      </div>
    </section>
  );
}
