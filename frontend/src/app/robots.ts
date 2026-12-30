import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { DONATE_ENABLED } from '@/lib/features';

export default function robots(): MetadataRoute.Robots {
  const commonDisallow = [
    '/admin',
    '/api/',
    '/dashboard',
    '/auth',
    ...(DONATE_ENABLED ? ['/donate/checkout'] : ['/donate']),
    '/*?returnUrl=',
  ];

  const rules: MetadataRoute.Robots['rules'] = [
    {
      userAgent: '*',
      allow: '/',
      disallow: commonDisallow,
    },
    // Explicitly allow search engines and AI search/answer crawlers
    {
      userAgent: [
        'Googlebot',
        'Bingbot',
        'OAI-SearchBot',
        'ChatGPT-User',
        'PerplexityBot',
        'Google-Extended',
        'ClaudeBot',
        'Claude-SearchBot',
        'Applebot-Extended',
      ],
      allow: '/',
      disallow: commonDisallow,
    },
  ];

  return {
    rules,
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
