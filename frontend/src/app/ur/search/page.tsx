import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'قرآن میں تلاش کریں',
  description: 'QuranPilot پر قرآن میں اردو تلاش کریں۔',
  path: '/ur/search',
  noIndex: true,
});

export { default } from '@/app/search/page';
