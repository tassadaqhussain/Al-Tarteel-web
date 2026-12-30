import type { NextConfig } from 'next';
import { getSurahSlug } from './src/lib/surah-meta';

function applyBundleAnalyzer(config: NextConfig): NextConfig {
  if (process.env.ANALYZE !== 'true') return config;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const createBundleAnalyzer = require('@next/bundle-analyzer') as (opts: {
    enabled: boolean;
    openAnalyzer: boolean;
  }) => (cfg: NextConfig) => NextConfig;
  return createBundleAnalyzer({ enabled: true, openAnalyzer: false })(config);
}

const nextConfig: NextConfig = {
  agentRules: false,
  // Always render <title>, description and canonical inside <head> in the initial HTML.
  // By default Next streams metadata into <body> for user agents it does not list as
  // "HTML-limited bots" (including Googlebot) when a page is rendered on demand; crawlers and
  // tools that read raw HTML then see no title/canonical. Seen on production ayah pages.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [
      { source: '/surah', destination: '/surahs', statusCode: 301 },
      // Search engines still hold the pre-locale ayah sitemap names; those were the English files.
      ...[1, 2, 3].map((n) => ({
        source: `/sitemaps/ayahs-${n}.xml`,
        destination: `/sitemaps/ayahs-en-${n}.xml`,
        statusCode: 301 as const,
      })),
      {
        source: '/articles/how-many-years-did-it-take-to-build',
        destination: '/articles/how-long-did-it-take-to-build-the-kaaba',
        statusCode: 301,
      },
      {
        source: '/articles/when-was-islam-created-at-first',
        destination: '/articles/when-did-islam-begin',
        statusCode: 301,
      },
      ...Array.from({ length: 114 }, (_, index) => {
        const number = index + 1;
        return { source: `/surah/${number}`, destination: `/${getSurahSlug(number)}`, statusCode: 301 };
      }),
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/:key([A-Za-z0-9-]{8,128}).txt',
          destination: '/api/indexnow/key?key=:key',
        },
      ],
    };
  },
  output: 'standalone',
  reactStrictMode: true,
  env: {
    // Do not hardcode localhost — a production build with a blank env used to bake
    // http://localhost:4000 into the browser bundle. Prefer compose --env-file value;
    // empty lets the client fall back to same-origin /api/v1.
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || '',
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    qualities: [75, 90, 95],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      // The service worker must be revalidated so updates reach installed apps.
      {
        source: '/sw.js',
        headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }],
      },
      {
        source: '/images/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      // Production only: in `next dev` the chunk URLs are not hashed, so a year-long
      // immutable cache would keep serving stale scripts after every edit.
      ...(process.env.NODE_ENV === 'production'
        ? [
            {
              source: '/_next/static/:path*',
              headers: [
                { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
              ],
            },
          ]
        : []),
    ];
  },
};

export default applyBundleAnalyzer(nextConfig);
