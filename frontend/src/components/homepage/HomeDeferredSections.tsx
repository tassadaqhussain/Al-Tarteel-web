'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { useUi } from '@/components/i18n/LocaleProvider';
import type { ArticlePreview } from '@/components/journey/FeaturedArticleLayout';
import { QuranSectionHeading } from '@/components/journey/QuranSectionHeading';

const FeaturedArticleLayout = dynamic(() => import('@/components/journey/FeaturedArticleLayout').then((m) => m.FeaturedArticleLayout));
const QuranJourneyTimeline = dynamic(() => import('@/components/journey/QuranJourneyTimeline').then((m) => m.QuranJourneyTimeline));
const YearlyReadingProgress = dynamic(() => import('@/components/journey/YearlyReadingProgress').then((m) => m.YearlyReadingProgress));

/** Defers below-the-fold enhancement until it approaches the viewport. */
export function HomeDeferredSections({ serverWeek, articles }: { serverWeek: number; articles: ArticlePreview[] }) {
  const ui = useUi();
  const j = ui.journey;
  const marker = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const node = marker.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setActive(true);
        observer.disconnect();
      }
    }, { rootMargin: '480px 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={marker}>
      <section aria-label={j.timelineTitle} className="qp-shell grid grid-cols-[minmax(0,1fr)] gap-5 pt-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {active ? <QuranJourneyTimeline /> : <div className="qp-card h-[360px]" aria-hidden />}
        {active ? <YearlyReadingProgress serverWeek={serverWeek} /> : <div className="qp-card h-[245px]" aria-hidden />}
      </section>
      <section aria-labelledby="articles-title" className="qp-shell pt-8">
        <QuranSectionHeading id="articles-title" eyebrow={j.articlesEyebrow} title={j.articlesTitle} href="/articles" hrefLabel={j.viewAllArticles} />
        <FeaturedArticleLayout articles={articles} labels={{ featured: j.featured, minRead: j.minRead, readArticle: j.readArticle }} />
      </section>
    </div>
  );
}
