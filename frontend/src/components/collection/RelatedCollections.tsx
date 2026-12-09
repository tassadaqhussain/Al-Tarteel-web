import Link from '@/components/i18n/LocaleLink';
import { ArrowRight } from 'lucide-react';
import type { UiDict } from '@/lib/i18n/ui/en';
import { starPoints } from '@/components/journey/IslamicPattern';
import { getSurahArabicName } from '@/lib/surah-meta';
import type { CollectionRelated } from './types';

/** Editorial cards for sibling collections, generated from the topic registry. */
export function RelatedCollections({ c, items }: { c: UiDict['collection']; items: CollectionRelated[] }) {
  if (items.length === 0) return null;
  const desc = c.relatedDescriptions as Record<string, string>;
  return (
    <section aria-labelledby="related-collections" className="mt-14">
      <h2 id="related-collections" className="font-serif text-xl font-bold text-ink sm:text-2xl">
        {c.related}
      </h2>
      <p className="mt-1 text-sm text-ink-3">{c.relatedLead}</p>
      <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => (
          <li key={it.slug}>
            <Link
              href={it.href}
              className="group flex h-full gap-4 rounded-lg border border-line bg-surface p-4 transition hover:border-[rgb(var(--c-gold))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span className="relative flex h-12 w-12 shrink-0 items-center justify-center" aria-hidden>
                <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" focusable="false">
                  <polygon points={starPoints(47, 37)} fill="rgb(var(--c-surface-3))" stroke="rgb(var(--c-gold))" strokeWidth="2.5" strokeLinejoin="round" />
                </svg>
                <span lang="ar" dir="rtl" translate="no" className="font-arabic relative text-base leading-none text-ink">
                  {it.surahs[0] ? getSurahArabicName(it.surahs[0]).split(' ').pop() : ''}
                </span>
              </span>
              <span className="min-w-0">
                <span className="block font-serif text-[15px] font-bold leading-snug text-ink">{it.label}</span>
                {desc[it.slug] && <span className="mt-1 block text-[13px] leading-5 text-ink-3">{desc[it.slug]}</span>}
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">
                  {c.openCollection}
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
