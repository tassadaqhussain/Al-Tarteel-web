import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'جستجو در قرآن',
  description: 'در QuranPilot قرآن را به فارسی جستجو کنید.',
  path: '/fa/search',
  noIndex: true,
});

export { default } from '@/app/search/page';
