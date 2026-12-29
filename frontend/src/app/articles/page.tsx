import { PageHeading } from '@/components/page/PageHeading';
import { fmt } from '@/lib/i18n/format';
import { getUi } from '@/lib/i18n/ui/server';
import type { Metadata } from 'next';
import Link from '@/components/i18n/LocaleLink';
import { BookOpen } from 'lucide-react';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { ArticleCard } from '@/components/articles/ArticleCard';
import { getArticlesSorted, getDailyFeaturedArticles } from '@/lib/articles';
import { buildPageMetadata } from '@/lib/seo';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';

export const metadata: Metadata = buildPageMetadata({
  title: 'Articles — Quran & Islam Basics',
  description:
    'Curated articles and study guides on Quran, prayer, Islamic history, and faith foundations—written for beginners and lifelong learners.',
  path: '/articles',
  keywords: [
    'Islam articles',
    'Quran basics',
    'learn Islam',
    'Islamic education',
    'Quran reading tips',
  ],
});

export default async function ArticlesPage() {
  const { ui } = await getUi();
  const a = ui.articles;
  const articles = getArticlesSorted();
  const todays = new Set(getDailyFeaturedArticles(3).map((a) => a.slug));

  return (
    <div className="flex min-h-screen flex-col bg-surface-app text-ink">
      <Header />

      <main className="mx-auto w-full max-w-none flex-1 px-4 py-10 sm:px-6 md:px-8 lg:px-12 lg:py-14 xl:px-16 2xl:px-20">
        <Breadcrumbs items={[{ name: ui.common.home, path: '/' }, { name: a.crumb, path: '/articles' }]} />
        <PageHeading className="mb-10 mt-4" title={a.title} intro={a.intro}>
          <p className="mt-3 text-sm font-medium text-brand">{fmt(a.count, { n: articles.length })}</p>
        </PageHeading>

        <h2 className="sr-only">{a.crumb}</h2>
        <div lang="en" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, index) => (
            <ArticleCard
              key={article.slug}
              article={article}
              badge={todays.has(article.slug) ? a.featured : undefined}
              priority={index === 0}
            />
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/learning-plans"
            className="text-sm font-semibold text-brand hover:text-brand"
          >
            {a.plansLink}
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
