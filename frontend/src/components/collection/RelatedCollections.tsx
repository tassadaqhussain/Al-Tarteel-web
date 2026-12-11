import Link from '@/components/i18n/LocaleLink';
import { ArrowRight } from 'lucide-react';
import type { UiDict } from '@/lib/i18n/ui/en';
import { SurahNumberBadge } from '@/components/reader/workspace/ornaments';
import type { CollectionRelated } from './types';

/** Compact cards for sibling collections, generated from the topic registry. */
export function RelatedCollections({ c, items }: { c: UiDict['collection']; items: CollectionRelated[] }) {
  if (items.length === 0) return null;
  const desc = c.relatedDescriptions as Record<string, string>;
  return (
    <section aria-labelledby="related-collections" className="mt-10">
      <h2 id="related-collections" className="qc-anchor font-serif text-xl font-bold text-ink">
        {c.related}
      </h2>
      <ul className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {items.map((it) => {
          const counts = [
            it.surahCount === 1 ? c.surahCountOne : it.surahCount > 1 ? c.surahCount.replace('{n}', String(it.surahCount)) : null,
            it.ayahCount ? c.ayahCount.replace('{n}', String(it.ayahCount)) : null,
          ].filter(Boolean);
          return (
            <li key={it.slug}>
              <Link href={it.href} className="qc-card flex h-full gap-3 p-3 transition-colors hover:border-[rgb(var(--qr-gold))]">
                <SurahNumberBadge number={it.badge} />
                <span className="flex min-w-0 flex-col">
                  <span className="font-serif text-[15px] font-bold leading-snug text-ink">{it.label}</span>
                  {desc[it.slug] && <span className="mt-1 text-[13px] leading-5 text-ink-3">{desc[it.slug]}</span>}
                  {counts.length > 0 && <span className="mt-1 text-xs text-ink-muted">{counts.join(' · ')}</span>}
                  <span className="mt-auto inline-flex items-center gap-1 pt-2 text-xs font-semibold text-[var(--accent)]">
                    {c.openCollection}
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
