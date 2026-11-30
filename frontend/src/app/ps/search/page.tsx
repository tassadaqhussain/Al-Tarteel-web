import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'په قرآن کې لټون',
  description: 'په QuranPilot کې په پښتو د قرآن لټون وکړئ.',
  path: '/ps/search',
  noIndex: true,
});

export { default } from '@/app/search/page';
