import { NextResponse } from 'next/server';
import { getDailyFeaturedArticles } from '@/lib/articles';
import { getReciterBySlug } from '@/lib/reciters-data';

/**
 * Small, cacheable payload for homepage sections that are below the first
 * viewport. Keeping it out of the initial RSC response protects LCP without
 * moving any Quran reader content behind client-only data loading.
 */
export async function GET() {
  const reciters = ['mishary-rashid-alafasy', 'abdul-rahman-al-sudais', 'abdul-basit-abdul-samad']
    .map((slug) => getReciterBySlug(slug))
    .filter((reciter): reciter is NonNullable<typeof reciter> => Boolean(reciter));

  return NextResponse.json(
    {
      articles: getDailyFeaturedArticles(3),
      reciters,
    },
    { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } },
  );
}
