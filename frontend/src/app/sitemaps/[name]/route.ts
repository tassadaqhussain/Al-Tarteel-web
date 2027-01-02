import {
  activeSitemapNames,
  isSitemapName,
  sitemapEntriesWithDates,
} from '@/lib/sitemap-data';
import { renderUrlset, xmlResponse } from '@/lib/sitemap-xml';

/**
 * Child sitemaps at `/sitemaps/<name>.xml`, listed by `/sitemap.xml`:
 * - `/sitemaps/priority.xml` (homes, core pages, 114 surahs × 4 locales, 30 juz × 2 locales, collections/articles/reciters/tools, featured ayahs × 4 locales)
 * - `/sitemaps/ayahs-batch-*.xml` (config-driven batches from `src/seo/sitemap-batches.ts`, deduplicated against `priority.xml`)
 * Legacy shard paths (`core.xml`, `surahs.xml`, `ayahs-en-*.xml`, etc.) return HTTP 404.
 */
export const dynamic = 'force-static';
export const revalidate = 86400;

export function generateStaticParams() {
  return activeSitemapNames().map((name) => ({ name: `${name}.xml` }));
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ name: string }> },
): Promise<Response> {
  const { name: raw } = await context.params;
  const match = /^([a-z0-9-]+)\.xml$/.exec(raw);
  const name = match ? match[1] : '';
  if (!isSitemapName(name)) {
    return new Response('Not found', { status: 404 });
  }

  const entries = await sitemapEntriesWithDates(name);
  if (entries.length === 0) {
    return new Response('Not found', { status: 404 });
  }

  return xmlResponse(renderUrlset(entries));
}
