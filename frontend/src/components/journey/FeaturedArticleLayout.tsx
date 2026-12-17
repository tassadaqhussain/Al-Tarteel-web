import Image from 'next/image';
import Link from '@/components/i18n/LocaleLink';
import { ArrowRight } from 'lucide-react';
import type { Article } from '@/lib/articles';
import { fmt } from '@/lib/i18n/format';

type Labels = { featured: string; minRead: string; readArticle: string };

export type ArticlePreview = Pick<Article, 'slug' | 'title' | 'description' | 'durationMinutes' | 'category' | 'image'>;

/** Magazine layout: one large featured article, two stacked secondary articles. */
export function FeaturedArticleLayout({ articles, labels }: { articles: ArticlePreview[]; labels: Labels }) {
  const [lead, ...rest] = articles;
  if (!lead) return null;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-12">
      <article className="qp-card group relative overflow-hidden lg:col-span-7">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-3">
          <Image
            src={lead.image}
            alt={lead.title}
            fill
            sizes="(min-width: 1440px) 780px, (min-width: 1024px) 58vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <span className="absolute start-4 top-4 rounded bg-[rgb(var(--qp-forest))] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F8F5EE]">
            {labels.featured}
          </span>
        </div>
        <div className="p-5 sm:p-7">
          <p className="qp-eyebrow" lang="en">
            {lead.category} <span aria-hidden>·</span> {fmt(labels.minRead, { n: lead.durationMinutes })}
          </p>
          <h3 lang="en" className="mt-2 font-serif text-xl font-bold leading-snug text-ink sm:text-2xl">
            <Link href={`/articles/${lead.slug}`} className="after:absolute after:inset-0 group-hover:text-[var(--accent)]">
              {lead.title}
            </Link>
          </h3>
          <p lang="en" className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-2">
            {lead.description}
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent)]">
            {labels.readArticle}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
          </span>
        </div>
      </article>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:col-span-5">
        {rest.slice(0, 2).map((a) => (
          <article key={a.slug} className="qp-card group relative flex overflow-hidden">
            <div className="relative w-32 shrink-0 bg-surface-3 sm:w-44">
              <Image
                src={a.image}
                alt={a.title}
                fill
                sizes="(min-width: 1024px) 330px, (min-width: 640px) 44vw, 34vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center p-4 sm:p-5">
              <p className="qp-eyebrow" lang="en">
                {a.category} <span aria-hidden>·</span> {fmt(labels.minRead, { n: a.durationMinutes })}
              </p>
              <h3 lang="en" className="mt-1.5 font-serif text-base font-bold leading-snug text-ink sm:text-lg">
                <Link href={`/articles/${a.slug}`} className="after:absolute after:inset-0 group-hover:text-[var(--accent)]">
                  {a.title}
                </Link>
              </h3>
              <p lang="en" className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                {a.description}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
