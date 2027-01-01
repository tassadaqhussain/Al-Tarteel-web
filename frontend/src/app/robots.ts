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

  // AI training crawlers are blocked unless the site owner opts in at build time.
  // Search and answer crawlers are separate tokens and stay allowed.
  const allowAiTraining = process.env.ALLOW_AI_TRAINING === 'true';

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
        'Claude-SearchBot',
      ],
      allow: '/',
      disallow: commonDisallow,
    },
  ];

  if (!allowAiTraining) {
    rules.push({
      userAgent: ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'],
      disallow: ['/'],
    });
  }

  return {
    rules,
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
