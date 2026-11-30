import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { DONATE_ENABLED } from '@/lib/features';

export default function robots(): MetadataRoute.Robots {
  const commonDisallow = [
    '/admin',
    '/api/',
    ...(DONATE_ENABLED ? ['/donate/checkout'] : ['/donate']),
    '/*?returnUrl=',
  ];

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: commonDisallow,
      },
      // Explicitly allow AI search and citation crawlers to index public educational content
      {
        userAgent: ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Bingbot', 'Googlebot'],
        allow: '/',
        disallow: commonDisallow,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
