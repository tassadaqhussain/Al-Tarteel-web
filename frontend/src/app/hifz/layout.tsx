import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Hifz practice',
  description: 'Memorize the Quran ayah by ayah with speech or typing, and track daily accuracy.',
  path: '/hifz',
  noIndex: true,
});

export default function HifzLayout({ children }: { children: React.ReactNode }) {
  return children;
}
