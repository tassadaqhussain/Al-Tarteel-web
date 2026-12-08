'use client';
import { fmt } from '@/lib/i18n/format';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';

import Image from 'next/image';
import Link from '@/components/i18n/LocaleLink';
import { ArrowRight } from 'lucide-react';
import {
  formatArticleDate,
  type Article,
} from '@/lib/articles';
import { cn } from '@/lib/utils';

interface Props {
  article: Article;
  /** Show a small badge (e.g. Featured) */
  badge?: string;
  className?: string;
  priority?: boolean;
}

export function ArticleCard({ article, badge, className, priority = false }: Props) {
  const locale = useAppLocale();
  const a = useUi().articles;
  return (
    <article
      className={cn(
        'group flex flex-col justify-between overflow-hidden rounded-3xl border border-line-subtle bg-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md',
        className,
      )}
    >
      <Link href={`/articles/${article.slug}`} className="relative block aspect-video w-full overflow-hidden bg-surface-3">
        <Image
          src={article.image}
          alt={article.title}
          fill
          sizes="(min-width: 1536px) 420px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          loading={priority ? 'eager' : 'lazy'}
          priority={priority}
        />
        {badge && (
          <span className="absolute left-3 top-3 rounded-full bg-emerald-800 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow">
            {badge}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand">
              {fmt(a.minRead, { n: article.durationMinutes })}
            </span>
            <span lang="en" className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
              {article.category}
            </span>
          </div>
          <h3 lang="en" className="mt-2 text-lg font-bold leading-snug text-ink transition group-hover:text-brand">
            <Link href={`/articles/${article.slug}`}>{article.title}</Link>
          </h3>
          <p lang="en" className="mt-2 line-clamp-3 text-xs leading-relaxed text-ink-muted">
            {article.description}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-line-subtle pt-4">
          <Link
            href={`/articles/${article.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:text-brand"
          >
            {a.readArticle}
            <span className="sr-only">: {article.title}</span>
            <ArrowRight className="h-3 w-3" aria-hidden />
          </Link>
          <time
            dateTime={article.publishedAt}
            className="text-[10px] font-medium text-ink-faint"
          >
            {formatArticleDate(article.publishedAt, locale)}
          </time>
        </div>
      </div>
    </article>
  );
}
