'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import type { Article } from '@/lib/articles';
import type { ReciterDirectoryEntry } from '@/lib/reciters-data';
import { QuranSectionHeading } from '@/components/journey/QuranSectionHeading';

const FeaturedReciters = dynamic(() => import('./FeaturedReciters').then((m) => m.FeaturedReciters));
const FeaturedArticleLayout = dynamic(() => import('@/components/journey/FeaturedArticleLayout').then((m) => m.FeaturedArticleLayout));
const QuranJourneyTimeline = dynamic(() => import('@/components/journey/QuranJourneyTimeline').then((m) => m.QuranJourneyTimeline));
const YearlyReadingProgress = dynamic(() => import('@/components/journey/YearlyReadingProgress').then((m) => m.YearlyReadingProgress));

type Previews = { articles: Article[]; reciters: ReciterDirectoryEntry[] };

/** Reciter data is non-critical to LCP and arrives from the cacheable preview endpoint. */
export function DeferredReciters() {
  const ui = useUi();
  const [reciters, setReciters] = useState<ReciterDirectoryEntry[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/home-previews')
      .then((response) => (response.ok ? response.json() : null))
      .then((data: Pick<Previews, 'reciters'> | null) => {
        if (!cancelled) setReciters(data?.reciters ?? null);
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  if (reciters) return <FeaturedReciters reciters={reciters} />;
  return (
    <section aria-labelledby="reciters-title" className="qp-panel flex min-w-0 flex-col overflow-hidden">
      <div className="flex min-h-[72px] items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <h2 id="reciters-title" className="qp-heading font-serif text-xl font-bold">{ui.chrome.reciters}</h2>
        <Link href="/reciters" className="qp-action text-[13px]">{ui.journey.exploreAllReciters}</Link>
      </div>
      <div className="qp-skeleton m-4 h-40" aria-hidden />
    </section>
  );
}

/** Defers below-the-fold enhancement until it approaches the viewport. */
export function HomeDeferredSections({ serverWeek }: { serverWeek: number }) {
  const ui = useUi();
  const j = ui.journey;
  const marker = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [previews, setPreviews] = useState<Previews | null>(null);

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

  useEffect(() => {
    if (!active || previews) return;
    let cancelled = false;
    fetch('/api/home-previews')
      .then((response) => (response.ok ? response.json() : null))
      .then((data: Previews | null) => { if (!cancelled) setPreviews(data); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [active, previews]);

  return (
    <div ref={marker}>
      <section aria-label={j.timelineTitle} className="qp-shell grid grid-cols-[minmax(0,1fr)] gap-5 pt-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {active ? <QuranJourneyTimeline /> : <div className="qp-card h-[360px]" aria-hidden />}
        {active ? <YearlyReadingProgress serverWeek={serverWeek} /> : <div className="qp-card h-[245px]" aria-hidden />}
      </section>
      <section aria-labelledby="articles-title" className="qp-shell pt-8">
        <QuranSectionHeading id="articles-title" eyebrow={j.articlesEyebrow} title={j.articlesTitle} href="/articles" hrefLabel={j.viewAllArticles} />
        {previews ? (
          <FeaturedArticleLayout articles={previews.articles} labels={{ featured: j.featured, minRead: j.minRead, readArticle: j.readArticle }} />
        ) : (
          <div className="qp-card flex min-h-32 items-center justify-center p-5 text-sm text-ink-muted">
            <Link href="/articles" className="qp-action">{j.viewAllArticles}</Link>
          </div>
        )}
      </section>
    </div>
  );
}
