import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { DONATE_ENABLED } from '@/lib/features';

export default function robots(): MetadataRoute.Robots {
  const commonDisallow = [
    '/admin',
    '/api/',
    // Personal progress, account and authentication screens are not public
    // resources and should not consume crawl budget.
    '/my-quran',
    '/bookmarks',
    '/settings',
    '/profile',
    '/hifz',
    '/reading-goal',
    '/feedback',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    ...(DONATE_ENABLED ? ['/donate/checkout'] : ['/donate']),
    '/*?returnUrl=',
  ];

  // Tool pages stay crawlable. Private/personal result states use <meta robots noindex> on crawlable
  // URLs (disallow would hide the noindex), and the tools never put inputs in query strings.
  // ChatGPT-User and Perplexity-User are user-initiated fetchers that may not honour robots.txt.
  const allowAiTraining = process.env.ALLOW_AI_TRAINING === 'true';

  const rules: MetadataRoute.Robots['rules'] = [
    {
      userAgent: '*',
      allow: '/',
      disallow: commonDisallow,
    },
    // Explicitly allow legitimate search & answer engine citation crawlers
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

  // Distinguish AI training scrapers from search indexers (configurable via ALLOW_AI_TRAINING)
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
