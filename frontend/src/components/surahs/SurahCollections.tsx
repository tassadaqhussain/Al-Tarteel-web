import Link from '@/components/i18n/LocaleLink';
import { ArrowRight } from 'lucide-react';
import { IslamicPattern } from '@/components/journey/IslamicPattern';
import { fmt } from '@/lib/i18n/format';
import type { UiDict } from '@/lib/i18n/ui/en';
import { getSurahArabicName, getSurahMeta, getSurahPath } from '@/lib/surah-meta';
import { topicPath } from '@/lib/topics';
import { cn } from '@/lib/utils';
import type { CollectionLite } from './types';

const COVERS = [
  { bg: 'bg-[#064536]', ink: 'text-[#F8F5EE]', pattern: 'text-[#D8C49A]' },
  { bg: 'bg-[#E5EDE5] dark:bg-[#20352C]', ink: 'text-[#064536] dark:text-[#F4F0E7]', pattern: 'text-[#075C46] dark:text-[#C7AB72]' },
  { bg: 'bg-[#F0E9DB] dark:bg-[#182923]', ink: 'text-[#82682E] dark:text-[#C7AB72]', pattern: 'text-[#B29454]' },
] as const;

type Card = {
  key: string;
  title: string;
  description: string;
  numbers: number[];
  cover: number;
  coverSurah: number;
  href: string;
};

/** Editorial collection cards. Every existing collection list is kept as real surah links. */
export function SurahCollections({
  ui,
  collections,
}: {
  ui: UiDict;
  collections: CollectionLite[];
}) {
  const p = ui.surahsPage;
  const byId = Object.fromEntries(collections.map((c) => [c.id, c]));
  const topicHref: Record<string, string> = {
    friday: topicPath('en', 'surahs-to-read-on-friday'),
    night: topicPath('en', 'surahs-before-sleeping'),
    short: topicPath('en', 'short-surahs-for-prayer'),
  };
  const cards: Card[] = [
    { key: 'popular', ...pick(byId.popular), cover: 1, coverSurah: 1, href: '#popular' },
    { key: 'friday', ...pick(byId.friday), cover: 0, coverSurah: 18, href: topicHref.friday },
    { key: 'night', ...pick(byId.night), cover: 2, coverSurah: 67, href: topicHref.night },
    { key: 'short', ...pick(byId.short), cover: 1, coverSurah: 112, href: topicHref.short },
    {
      key: 'quls',
      title: p.quls.title,
      description: p.quls.description,
      numbers: [109, 112, 113, 114],
      cover: 0,
      coverSurah: 109,
      href: topicPath('en', '4-quls'),
    },
  ];

  return (
    <section aria-labelledby="surah-collections" className="mt-14">
      <p className="qp-eyebrow">{p.collectionsEyebrow}</p>
      <h2 id="surah-collections" className="mt-1 font-serif text-2xl font-bold text-ink sm:text-[1.75rem]">
        {p.collectionsTitle}
      </h2>
      <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        {cards.map((c) => {
          const cover = COVERS[c.cover];
          const shown = c.numbers.slice(0, 6);
          const rest = c.numbers.length - shown.length;
          return (
            <li key={c.key}>
              <article className="qp-card group flex h-full overflow-hidden transition hover:border-[rgb(var(--c-gold))]/60">
                <div className={cn('relative flex w-24 shrink-0 items-center justify-center overflow-hidden sm:w-32', cover.bg)}>
                  <IslamicPattern className={cn('opacity-25', cover.pattern)} size={40} />
                  <span lang="ar" dir="rtl" translate="no" className={cn('font-arabic relative text-2xl leading-none', cover.ink)}>
                    {getSurahArabicName(c.coverSurah)}
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                  <p className="qp-eyebrow">{fmt(p.surahsCount, { n: c.numbers.length })}</p>
                  <h3 className="mt-1 font-serif text-lg font-bold leading-snug text-ink">{c.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-6 text-ink-3">{c.description}</p>
                  <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">{p.includes}</p>
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {shown.map((n) => (
                      <li key={n}>
                        <Link
                          href={getSurahPath(n)}
                          className="inline-flex min-h-8 items-center rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-ink-2 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          {getSurahMeta(n).nameSimple}
                        </Link>
                      </li>
                    ))}
                    {rest > 0 && <li className="inline-flex min-h-8 items-center px-1 text-xs text-ink-muted">+{rest}</li>}
                  </ul>
                  <ExploreLink href={c.href}>
                    {p.exploreCollection}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
                  </ExploreLink>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ExploreLink({ href, children }: { href: string; children: React.ReactNode }) {
  const className = 'mt-4 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-[var(--accent)] hover:underline';
  // A tab on this page: a native anchor fires `hashchange`, which next/link does not.
  if (href.startsWith('#')) return <a href={href} className={className}>{children}</a>;
  return <Link href={href} className={className}>{children}</Link>;
}

function pick(c: CollectionLite | undefined) {
  return { title: c?.title ?? '', description: c?.description ?? '', numbers: c?.numbers ?? [] };
}
