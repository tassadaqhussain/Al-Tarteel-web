import type { Metadata } from 'next';
import { absoluteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Hifz practice',
  description: 'Memorize the Quran ayah by ayah with speech or typing, and track daily accuracy.',
  alternates: {
    canonical: absoluteUrl('/hifz'),
  },
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
};

export default function HifzLayout({ children }: { children: React.ReactNode }) {
  return children;
}
