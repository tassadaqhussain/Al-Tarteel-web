import type { MetadataRoute } from 'next';
import { DEFAULT_DESCRIPTION, SITE_NAME } from '@/lib/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Quran Reader`,
    short_name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    id: '/',
    start_url: '/',
    scope: '/',
    categories: ['education', 'books'],
    display: 'standalone',
    background_color: '#f7f7f7',
    theme_color: '#0b1214',
    lang: 'en',
    icons: [
      {
        src: '/images/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/images/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/images/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      { name: 'Surahs', url: '/surahs', icons: [{ src: '/images/icon-192.png', sizes: '192x192' }] },
      { name: 'Listen', url: '/reciters', icons: [{ src: '/images/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
